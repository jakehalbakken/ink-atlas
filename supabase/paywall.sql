-- The paid plan: run this once in the Supabase project, after setup.sql (SQL Editor, New query, Run).
-- Safe to run again. Running it charges nobody and changes nothing for anyone: the free limit is
-- only applied once plan_switch(true) has been run, and plan_switch(false) lifts it again at once.
--
-- What it makes:
--   plans           one row per person who ever started paying, written only by the server function
--                   (supabase/functions/plan) from what Stripe says. Nobody signed in can write or read it.
--   plan_gifts      the emails with full access and nothing to pay (testers).
--   plan_settings   one row: whether the free limit is applied, how many projects are free, and
--                   whether payments are real.
--   plan_private    what the server function keeps for itself. Nobody signed in can read it.
--   my_plan()       what the app asks: does the person signed in have full access, and why.
--
-- The rules that keep work safe, whatever someone's plan is:
--   Opening, changing, renaming, removing and backing up a project someone already has is never
--   refused here. Only three things are, and only without full access: adding another project of
--   their own, making a new link (shares) and making a new invite. Links and invites that already
--   went out keep working, and people who join someone else's project never need a plan.

create table if not exists public.plan_settings (
  one boolean primary key default true check (one),
  enforce boolean not null default false,
  free_projects integer not null default 1 check (free_projects >= 1),
  -- a project changed on two devices is kept twice; those second copies are allowed past the limit
  safety_copies integer not null default 5 check (safety_copies >= 0),
  live boolean not null default false     -- false: pretend payments only, for the people in plan_pretend()
);
alter table public.plan_settings add column if not exists live boolean not null default false;
insert into public.plan_settings (one) values (true) on conflict (one) do nothing;

create table if not exists public.plans (
  user_id uuid primary key references auth.users (id) on delete cascade,
  customer_id text unique,
  subscription_id text,
  status text,
  every text check (every is null or every in ('month', 'year')),
  amount integer,
  currency text,
  period_end timestamptz,
  ends_at timestamptz,          -- set once it is cancelled: the day it stops
  as_of timestamptz,            -- when Stripe was asked, so an older answer never replaces a newer one
  updated_at timestamptz not null default now()
);

create table if not exists public.plan_gifts (
  email text primary key check (email = lower(trim(email)) and email like '%_@_%'),
  user_id uuid unique references auth.users (id) on delete set null,  -- set at first use, and only that account from then on
  until timestamptz,            -- null: no end
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now()
);

create table if not exists public.plan_private (k text primary key, v text not null);

alter table public.plan_settings enable row level security;
alter table public.plans enable row level security;
alter table public.plan_gifts enable row level security;
alter table public.plan_private enable row level security;
-- no policies on purpose: signed in or not, nobody reaches these tables except through my_plan()
revoke all on public.plan_settings, public.plans, public.plan_gifts, public.plan_private from anon, authenticated;
grant select, insert, update, delete on public.plan_settings, public.plans, public.plan_gifts, public.plan_private to service_role;

-- Who has full access ---------------------------------------------------------
-- Paid: Stripe says active, trying, or late (it is still retrying the card; when it gives up it
-- says cancelled or unpaid). Three days past the end of the period are allowed for news from
-- Stripe that is late to arrive, except when the person cancelled: then it stops on the day.
create or replace function public.plan_paid(p public.plans) returns boolean
language sql stable set search_path = public as $$
  select coalesce(p.status in ('active', 'trialing', 'past_due')
    and (p.ends_at is null or p.ends_at > now())
    and p.period_end is not null and p.period_end + interval '3 days' > now(), false);
$$;
create or replace function public.plan_gifted(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.plan_gifts g where (g.until is null or g.until > now())
    and (g.user_id = uid or (g.user_id is null and g.email = (select lower(u.email) from auth.users u where u.id = uid))));
$$;
create or replace function public.plan_full(uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select not coalesce((select s.enforce from public.plan_settings s), false)
    or coalesce((select public.plan_paid(p) from public.plans p where p.user_id = uid), false)
    or public.plan_gifted(uid);
$$;

-- What the app reads. why: 'off' (the limit is not applied), 'gift', 'paid', or null for free.
create or replace function public.my_plan() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); p public.plans; g public.plan_gifts; paid boolean; on_ boolean; mail text;
begin
  select enforce into on_ from public.plan_settings;
  if me is null then return jsonb_build_object('full', not coalesce(on_, false), 'why', case when coalesce(on_, false) then null else 'off' end); end if;
  select lower(u.email) into mail from auth.users u where u.id = me;
  -- the first account to use a gift keeps it, so changing an email address never moves it to someone else
  update public.plan_gifts set user_id = me where user_id is null and email = mail
    and not exists (select 1 from public.plan_gifts x where x.user_id = me);
  select * into g from public.plan_gifts x where x.user_id = me and (x.until is null or x.until > now());
  select * into p from public.plans x where x.user_id = me;
  paid := public.plan_paid(p);
  return jsonb_build_object(
    'full', public.plan_full(me),
    'why', case when paid then 'paid' when g.email is not null then 'gift' when not coalesce(on_, false) then 'off' end,
    'until', case when paid then null else g.until end,
    'status', p.status, 'every', p.every, 'amount', p.amount, 'currency', p.currency,
    'period_end', p.period_end, 'ends_at', p.ends_at,
    'late', coalesce(p.status = 'past_due', false),
    -- the period ended and nothing newer came from Stripe: the app asks the server function to look
    'stale', coalesce(p.status in ('active', 'trialing', 'past_due') and p.ends_at is null and p.period_end < now(), false),
    'free_projects', (select free_projects from public.plan_settings));
end $$;

-- The free limit --------------------------------------------------------------
-- safety_of: this is the second copy of a project that was changed on two devices at once.
alter table public.projects add column if not exists safety_of uuid;

create or replace function public.projects_plan_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); s public.plan_settings; n integer;
begin
  if me is null then return new; end if;                              -- the server itself
  if tg_op = 'UPDATE' and not (old.archived and not new.archived) then return new; end if;  -- saving is always allowed
  if new.archived or public.plan_full(me) then return new; end if;
  perform pg_advisory_xact_lock(hashtextextended('plan:' || me::text, 0));  -- two at once are counted one after the other
  select * into s from public.plan_settings;
  if tg_op = 'INSERT' and new.safety_of is not null
     and exists (select 1 from public.projects p where p.id = new.safety_of and p.owner = me) then
    select count(*) into n from public.projects p where p.owner = me and not p.archived and p.safety_of is not null;
    if n < s.safety_copies then return new; end if;
  end if;
  select count(*) into n from public.projects p where p.owner = me and not p.archived and p.id <> new.id;
  if n >= s.free_projects then raise exception 'PLAN_NEEDED projects' using errcode = 'PT402'; end if;
  return new;
end $$;
drop trigger if exists projects_plan_guard on public.projects;
create trigger projects_plan_guard before insert or update of archived on public.projects for each row execute function public.projects_plan_guard();

create or replace function public.sharing_plan_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or public.plan_full(auth.uid()) then return new; end if;
  raise exception 'PLAN_NEEDED share' using errcode = 'PT402';
end $$;
drop trigger if exists shares_plan_guard on public.shares;
create trigger shares_plan_guard before insert on public.shares for each row execute function public.sharing_plan_guard();
drop trigger if exists invites_plan_guard on public.invites;
create trigger invites_plan_guard before insert on public.invites for each row execute function public.sharing_plan_guard();

-- Deleting an account removes its row here, and nobody may go on being charged for an account that
-- is gone: while a subscription would still renew, the delete is refused until it is cancelled
-- (the server function's "cancel" with now: true does that in one step).
create or replace function public.plans_gone() returns trigger
language plpgsql set search_path = public as $$
begin
  if old.subscription_id is not null and old.ends_at is null and old.status in ('active', 'trialing', 'past_due', 'unpaid', 'paused') then
    raise exception 'PLAN_RENEWS cancel the plan first' using errcode = 'PT409';
  end if;
  return old;
end $$;
drop trigger if exists plans_gone on public.plans;
create trigger plans_gone before delete on public.plans for each row execute function public.plans_gone();

-- For the server function only -------------------------------------------------
create or replace function public.plan_link(p_user uuid, p_customer text) returns text
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  insert into public.plans (user_id, customer_id) values (p_user, p_customer)
    on conflict (user_id) do update set customer_id = coalesce(public.plans.customer_id, excluded.customer_id)
    returning customer_id into c;
  return c;
end $$;
-- What Stripe said about a customer at p_as_of. An answer older than the one kept is dropped.
create or replace function public.plan_record(p_customer text, p_as_of timestamptz, p_subscription text, p_status text,
  p_every text, p_amount integer, p_currency text, p_period_end timestamptz, p_ends_at timestamptz) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.plans set subscription_id = p_subscription, status = p_status, every = p_every, amount = p_amount,
      currency = p_currency, period_end = p_period_end, ends_at = p_ends_at, as_of = p_as_of, updated_at = now()
    where customer_id = p_customer and (as_of is null or as_of <= p_as_of);
  return found;
end $$;

-- For you, in the SQL Editor --------------------------------------------------
--   select public.plan_give('friend@example.com');                      full access, no end, nothing to pay
--   select public.plan_give('friend@example.com', now() + '90 days');   the same, for 90 days
--   select public.plan_take('friend@example.com');                      back to free (their work stays)
--   select public.plan_give_everyone();                                 everyone who has an account today
--   select public.plan_switch(true);                                    start applying the free limit
--   select public.plan_switch(false);                                   everything is open to everyone again
--   select public.plan_pretend('me@example.com');                       who can try a pretend payment (commas between several)
--   select public.plan_live(true);                                      real payments from now on; pretend ones are forgotten
create or replace function public.plan_give(p_email text, p_until timestamptz default null, p_note text default null) returns text
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email)); uid uuid;
begin
  select id into uid from auth.users where lower(email) = e;
  if uid is not null then delete from public.plan_gifts where user_id = uid and email <> e; end if;
  insert into public.plan_gifts (email, user_id, until, note) values (e, uid, p_until, p_note)
    on conflict (email) do update set until = excluded.until, note = coalesce(excluded.note, public.plan_gifts.note), user_id = coalesce(public.plan_gifts.user_id, excluded.user_id);
  return e || case when uid is null then ' gets full access as soon as they make an account with this email.' else ' has full access.' end;
end $$;
create or replace function public.plan_take(p_email text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(p_email)); n integer;
begin
  delete from public.plan_gifts where email = e or user_id = (select id from auth.users where lower(email) = e);
  get diagnostics n = row_count;
  return case when n > 0 then e || ' is on the free plan now. Their projects stay.' else e || ' had no free access to take away.' end;
end $$;
create or replace function public.plan_give_everyone(p_until timestamptz default null) returns integer
language plpgsql security definer set search_path = public as $$
declare r record; n integer := 0;
begin
  for r in select email from auth.users where email is not null loop perform public.plan_give(r.email, p_until, 'had an account before the plan started'); n := n + 1; end loop;
  return n;
end $$;
create or replace function public.plan_switch(p_on boolean) returns text
language plpgsql security definer set search_path = public as $$
begin
  update public.plan_settings set enforce = coalesce(p_on, false) where one;
  return case when p_on then 'The free limit is on.' else 'The free limit is off. Everyone has everything.' end;
end $$;

create or replace function public.plan_pretend(p_emails text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := lower(regexp_replace(coalesce(p_emails, ''), '\s', '', 'g'));
begin
  insert into public.plan_private (k, v) values ('pretend', e) on conflict (k) do update set v = excluded.v;
  return case when e = '' then 'Nobody can open the pretend payment page.' else e || ' can open the pretend payment page.' end;
end $$;
-- A customer of the pretend kind means nothing to the real one, so those rows go when real payments
-- start. It can't be turned back while anyone's real plan is still going.
create or replace function public.plan_live(p_on boolean) returns text
language plpgsql security definer set search_path = public as $$
declare was boolean; now_ boolean := coalesce(p_on, false);
begin
  select live into was from public.plan_settings for update;
  if was = now_ then return case when was then 'Payments are already real.' else 'Payments are already pretend.' end; end if;
  if was and exists (select 1 from public.plans p where public.plan_paid(p) or p.status in ('unpaid', 'paused')) then
    raise exception 'People are paying, so payments stay real. plan_switch(false) opens everything to everyone instead.';
  end if;
  update public.plans set subscription_id = null, status = null where true;
  delete from public.plans where true;
  update public.plan_settings set live = now_ where one;
  return case when now_ then 'Payments are real from now on.' else 'Payments are pretend from now on.' end;
end $$;

revoke all on function public.plan_pretend(text), public.plan_live(boolean), public.plan_paid(public.plans), public.plan_gifted(uuid), public.plan_full(uuid), public.my_plan(),
  public.plan_link(uuid, text), public.plan_record(text, timestamptz, text, text, text, integer, text, timestamptz, timestamptz),
  public.plan_give(text, timestamptz, text), public.plan_take(text), public.plan_give_everyone(timestamptz), public.plan_switch(boolean),
  public.projects_plan_guard(), public.sharing_plan_guard(), public.plans_gone() from public, anon, authenticated;
grant execute on function public.my_plan() to anon, authenticated;
grant execute on function public.plan_link(uuid, text), public.plan_record(text, timestamptz, text, text, text, integer, text, timestamptz, timestamptz), public.plan_full(uuid) to service_role;
