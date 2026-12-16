// The plan as a message: every planned tattoo in a few plain lines, to paste into a text or an
// email to the artist. Pure: the app hands over each piece's words already worked out.

// planned: [{ name, size, where, time, first, one, note }] (any of the words may be ''; one: done in one sitting); onMe: names of
// the ones already on the body with where they are ([{ name, where }]). Returns the message.
export function planMessage(planned, onMe = []) {
  if (!planned.length) return '';
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim().replace(/[.\s]+$/, '');
  const head = planned.length === 1 ? 'My tattoo plan:' : `My tattoo plan, ${planned.length} pieces:`;
  const lines = planned.map((p, i) => {
    const bits = [clean(p.size), clean(p.where) && lowerFirst(clean(p.where))].filter(Boolean).join(', ');
    let line = stop(`${planned.length > 1 ? i + 1 + '. ' : ''}${clean(p.name) || 'Tattoo'}${bits ? ': ' + bits : ''}`);
    if (clean(p.time)) line += ` ${stop(clean(p.time))}`;
    if (clean(p.first)) line += ` ${p.one ? 'Sitting on' : 'First sitting'} ${clean(p.first)}.`; // one sitting has no first (QA batch 158)
    if (clean(p.note)) line += ` Note: ${stop(clean(p.note))}`;
    return line;
  });
  const out = [head, '', ...lines];
  if (onMe.length) out.push('', 'Already on me: ' + onMe.map((o) => clean(o.where) ? `${clean(o.name) || 'a tattoo'} (${lowerFirst(clean(o.where))})` : clean(o.name) || 'a tattoo').join(', ') + '.');
  return out.join('\n');
}
// a sentence that already ends in ? or ! keeps it rather than gaining a full stop (QA batch 170)
function stop(s) { return /[?!]['")\u2019\u201d]*$/.test(s) ? s : s + '.'; }
function lowerFirst(s) { return /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; }
