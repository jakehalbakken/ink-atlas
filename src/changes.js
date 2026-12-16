// What changed in a shared project since this person last looked: the project as it was then
// (before) against the project now (after). Pure; the app turns each line into a tap that
// shows the tattoo or the comment. Comments and answers say who; other changes don't, since a
// save only knows who saved last, not who made each change.
//
// opts.me: this person's name, so their own comments and answers are left out.
// opts.inches(width): a tattoo's width in inches, for "made bigger (3.1 to 3.6 in)".

import { mentionsMe } from './mention.js';

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const list = (s, k) => (s && Array.isArray(s[k]) ? s[k].filter((x) => x && typeof x === 'object' && typeof x.id === 'string') : []);
const byId = (xs) => new Map(xs.map((x) => [x.id, x]));
const quote = (s, n = 60) => { const t = String(s || '').trim().replace(/\s+/g, ' '); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
const nameOf = (t) => '"' + quote(t.name || 'Tattoo', 40) + '"';
const BODY = ['figure', 'muscle', 'weight', 'fit', 'heightCm', 'genitals'];

// "3.1 to 3.6": one decimal under ten inches, whole inches from there, and a second decimal when
// the two would otherwise read the same, so a small change never says "3.1 to 3.1" (QA batch 175)
export function sizePair(a, b) {
  const one = (v) => (v < 9.95 ? v.toFixed(1) : String(Math.round(v)));
  let x = one(a), y = one(b);
  if (x === y) { x = a.toFixed(2); y = b.toFixed(2); }
  return `${x} to ${y}`;
}

export function changesBetween(before, after, opts = {}) {
  const out = [], me = opts.me || '', inch = opts.inches;
  if (!before || !after) return out;
  const B = byId(list(before, 'tattoos')), A = list(after, 'tattoos');
  // folders: a tattoo moved into or out of a folder, or a folder renamed, was never mentioned (QA batch 165)
  const GB = byId(list(before, 'groups')), GA = byId(list(after, 'groups'));
  const folderOf = (g, id) => '"' + quote((g.get(id) || {}).name || 'Folder', 40) + '"';
  const filed = A.filter((t) => B.has(t.id) && (B.get(t.id).group || '') !== (t.group || ''));
  const oneByOne = filed.length <= 2;
  for (const t of A) {
    const o = B.get(t.id);
    if (!o) { out.push({ kind: 'added', text: `Added ${nameOf(t)}`, tattooId: t.id }); continue; }
    const what = [];
    if ((o.name || '') !== (t.name || '')) out.push({ kind: 'renamed', text: `Renamed ${nameOf(o)} to ${nameOf(t)}`, tattooId: t.id });
    // going back to an earlier design read as a new drawing; say which version it is (QA batch 166)
    const backTo = t.vName && t.vName !== o.vName && (Array.isArray(o.versions) ? o.versions : []).some((v) => v && v.name === t.vName);
    if (o.img !== t.img) what.push(backTo ? `switched to its earlier design "${quote(t.vName, 20)}"` : 'changed the artwork');
    const moved = Array.isArray(o.pos) && Array.isArray(t.pos) ? Math.hypot(o.pos[0] - t.pos[0], o.pos[1] - t.pos[1], o.pos[2] - t.pos[2]) : 0;
    if (moved > 0.004) what.push('moved it');
    if (Math.abs((t.width || 0) - (o.width || 0)) > 0.02 * (o.width || 0.1)) {
      const big = t.width > o.width;
      what.push((big ? 'made it bigger' : 'made it smaller') + (inch ? ` (${sizePair(inch(o.width), inch(t.width))} in)` : ''));
    }
    if (Math.abs((t.rot || 0) - (o.rot || 0)) > 0.035) what.push('turned it');
    if (['wrap', 'bend', 'taper'].some((k) => Math.abs((t[k] || 0) - (o[k] || 0)) > 0.02)) what.push('changed how it wraps');
    if (!!t.flip !== !!o.flip) what.push('mirrored it');
    // bend and warp, blend and colour, and ink strength were changes nobody heard about (QA batch 162)
    if (!same(t.warp || null, o.warp || null)) what.push(t.warp ? (o.warp ? 'changed how it is bent' : 'bent it') : 'took the bend out');
    if ((t.blend || '') !== (o.blend || '') || !same(t.adjust || null, o.adjust || null)) what.push('changed its blend or colour');
    if (Math.abs((t.opacity ?? 0.92) - (o.opacity ?? 0.92)) > 0.02) what.push((t.opacity ?? 0.92) > (o.opacity ?? 0.92) ? 'made the ink stronger' : 'made the ink fainter');
    // the artist note, the sitting dates and who did it were changes nobody heard about either (QA batch 163)
    if ((t.note || '') !== (o.note || '')) what.push(t.note ? (o.note ? 'changed the note for the artist' : 'added a note for the artist') : 'took off the note for the artist');
    if (!same((t.sittings || {}).start || null, (o.sittings || {}).start || null) || !same((t.sittings || {}).gap || null, (o.sittings || {}).gap || null)) what.push((t.sittings || {}).start ? 'changed the sitting dates' : 'took off the sitting dates');
    if (!same(t.made || null, o.made || null)) what.push('changed who did it');
    if ((t.status === 'existing') !== (o.status === 'existing')) what.push(t.status === 'existing' ? 'marked it as already on you' : 'marked it as planned');
    if (!!t.hidden !== !!o.hidden) what.push(t.hidden ? 'hid it' : 'showed it again');
    // a lock on its own was left out; marking it on your skin locks it too, so that line says enough (QA batch 164)
    if (!!t.locked !== !!o.locked && (t.status === 'existing') === (o.status === 'existing')) what.push(t.locked ? 'locked it in place' : 'unlocked it');
    if (oneByOne && (o.group || '') !== (t.group || '')) what.push(t.group ? `put it in the folder ${folderOf(GA, t.group)}` : 'took it out of its folder');
    if (what.length) out.push({ kind: 'edited', text: `${nameOf(t)}: ${what.join(', ')}`, tattooId: t.id });
    const r = t.review, ro = o.review;
    if (r && !same(r, ro) && (r.by || '') !== me) {
      out.push(r.verdict === 'approved'
        ? { kind: 'answer', text: `${r.by || 'Someone'} said yes to ${nameOf(t)}`, tattooId: t.id }
        : { kind: 'answer', text: `${r.by || 'Someone'} asked for a change on ${nameOf(t)}` + (r.note ? `: "${quote(r.note)}"` : ''), tattooId: t.id });
    }
  }
  const Aid = new Set(A.map((t) => t.id));
  for (const [id, o] of B) if (!Aid.has(id)) out.push({ kind: 'removed', text: `Removed ${nameOf(o)}` });
  if (!oneByOne) out.push({ kind: 'folders', text: `Moved ${filed.length} tattoos between folders` });
  for (const [id, g] of GA) { const o = GB.get(id); if (o && (o.name || '') !== (g.name || '')) out.push({ kind: 'folders', text: `Renamed the folder ${folderOf(GB, id)} to ${folderOf(GA, id)}` }); }
  // the order of the layers (which one is drawn over which) changed with no line (QA batch 165)
  const kept = (xs, has) => xs.map((t) => t.id).filter((id) => has(id));
  if (!same(kept(list(before, 'tattoos'), (id) => Aid.has(id)), kept(A, (id) => B.has(id)))) out.push({ kind: 'order', text: 'Changed the order of the layers' });

  const BN = byId(list(before, 'notes'));
  for (const n of list(after, 'notes')) {
    if (BN.has(n.id) || (n.by || '') === me) continue;
    const at = mentionsMe(n.text, me);
    out.push({ kind: 'comment', text: `${n.by || 'Someone'} ${n.suggest ? 'suggested a new spot' : at ? 'mentioned you' : 'commented'}: "${quote(n.text)}"`, noteId: n.id, pinned: !!n.pin, ...(at ? { mention: true } : {}) });
  }
  for (const n of list(after, 'notes')) {
    const o = BN.get(n.id); if (!o) continue;
    const had = new Set((Array.isArray(o.replies) ? o.replies : []).map((r) => r && r.id));
    for (const r of Array.isArray(n.replies) ? n.replies : []) {
      if (!r || had.has(r.id) || (r.by || '') === me) continue;
      const at = mentionsMe(r.text, me);
      out.push({ kind: 'reply', text: at ? `${r.by || 'Someone'} mentioned you on "${quote(n.text, 30)}": "${quote(r.text)}"` : `${r.by || 'Someone'} replied to "${quote(n.text, 30)}": "${quote(r.text)}"`, noteId: n.id, pinned: !!n.pin, ...(at ? { mention: true } : {}) });
    }
    const hadR = new Set((Array.isArray(o.reacts) ? o.reacts : []).map((r) => r && r.id));
    for (const r of Array.isArray(n.reacts) ? n.reacts : []) {
      if (!r || hadR.has(r.id) || (r.by || '') === me) continue;
      out.push({ kind: 'react', text: `${r.by || 'Someone'} reacted ${r.e} to "${quote(n.text, 40)}"`, noteId: n.id, pinned: !!n.pin });
    }
    if (!!n.done !== !!o.done) {
      const who = n.done ? n.done.by : '';
      if (!n.done || who !== me) out.push({ kind: 'resolved', text: n.done ? `${who || 'Someone'} marked "${quote(n.text, 40)}" resolved` : `Reopened "${quote(n.text, 40)}"`, noteId: n.id, pinned: !!n.pin });
    }
  }
  // a comment someone deleted just vanished from the list with no word (QA batch 166)
  const AN = new Set(list(after, 'notes').map((n) => n.id));
  for (const [id, n] of BN) if (!AN.has(id)) out.push({ kind: 'deleted', text: `Deleted the comment "${quote(n.text, 40)}"` });
  const BR = byId(list(before, 'refs'));
  const newRefs = list(after, 'refs').filter((r) => !BR.has(r.id) && (r.by || '') !== me);
  if (newRefs.length) {
    const who = [...new Set(newRefs.map((r) => r.by || 'Someone'))].join(' and ');
    out.push({ kind: 'refs', text: `${who} added ${newRefs.length === 1 ? 'a reference picture' : newRefs.length + ' reference pictures'}`, refId: newRefs[0].id });
  }
  // reference pictures taken off the board were never mentioned (QA batch 166)
  const AR = new Set(list(after, 'refs').map((r) => r.id)), goneRefs = [...BR.keys()].filter((id) => !AR.has(id)).length;
  if (goneRefs) out.push({ kind: 'refs', text: `Took off ${goneRefs === 1 ? 'a reference picture' : goneRefs + ' reference pictures'}` });
  // a note on the whole plan in a brought-in answer was never mentioned (QA batch 167)
  const askOf = (s) => new Map((s && Array.isArray(s.asks) ? s.asks : []).filter((a) => a && typeof a.ref === 'string').map((a) => [a.ref, a]));
  const BA = askOf(before);
  for (const [ref, a] of askOf(after)) {
    const r = a.reply, o = (BA.get(ref) || {}).reply;
    if (r && r.note && (r.by || '') !== me && !(o && o.note === r.note && (o.by || '') === (r.by || ''))) out.push({ kind: 'answer', text: `${r.by || 'Someone'} wrote about the whole plan: "${quote(r.note)}"` });
  }
  if (BODY.some((k) => !same(before[k], after[k]))) out.push({ kind: 'body', text: 'Changed the body shape' });
  const pb = before.paint && before.paint.img, pa = after.paint && after.paint.img; // paint brought back from Procreate (QA batch 163)
  if ((pb || '') !== (pa || '')) out.push({ kind: 'paint', text: pa ? (pb ? 'Changed the paint on the body' : 'Added paint on the body') : 'Took the paint off the body' });
  // measured wraps planned from tape measurements were never mentioned (QA batch 164)
  const BG = byId(list(before, 'regions')), AG = list(after, 'regions'), wrapName = (r) => '"' + quote(r.name || 'Measured wrap', 40) + '"';
  for (const r of AG) {
    const o = BG.get(r.id);
    if (!o) { out.push({ kind: 'wrap', text: `Added the measured wrap ${wrapName(r)}` }); continue; }
    const w = [];
    if (!same(o.levels || null, r.levels || null)) w.push('changed its measurements');
    if (!same(o.art || null, r.art || null)) w.push('changed its design');
    if (w.length) out.push({ kind: 'wrap', text: `Measured wrap ${wrapName(r)}: ${w.join(', ')}` });
  }
  const AGid = new Set(AG.map((r) => r.id));
  for (const [id, o] of BG) if (!AGid.has(id)) out.push({ kind: 'wrap', text: `Removed the measured wrap ${wrapName(o)}` });
  if (before.skin !== after.skin || (before.skinHex || '') !== (after.skinHex || '')) out.push({ kind: 'skin', text: 'Changed the skin tone' });
  // mentions of this person come first
  return [...out.filter((c) => c.mention), ...out.filter((c) => !c.mention)];
}
