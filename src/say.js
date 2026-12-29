// What a screen reader says for the 3D body, in plain words (2026-12-28). Pure words, no DOM.
const n = (t) => String(t || '').trim() || 'Tattoo';
// list: [{ name, place }], what shows on the body now
export function bodyWords(list) {
  if (!list.length) return '3D body with no tattoos showing. Add tattoo is in Layers.';
  const some = list.slice(0, 8).map((t) => n(t.name) + (t.place ? ', ' + t.place.toLowerCase() : '')), more = list.length - some.length;
  return `3D body with ${list.length} tattoo${list.length === 1 ? '' : 's'}: ${some.join('; ')}${more ? `; and ${more} more` : ''}. Pick one in Layers, then Try other spots and Nudge under More controls move it.`;
}
// One tattoo after it was picked or changed. size: the sheet's own line ("≈ 4.5 × 4.5 in  ·  12 × 12 cm")
export function pieceWords({ name, line, size, turn, picked }) {
  const inches = /([\d.]+) × ([\d.]+) in/.exec(size || ''), t = ((Math.round(turn || 0) + 180) % 360 + 360) % 360 - 180;
  const end = (s) => (/[.!?]$/.test(s) ? s : s + '.');
  return [n(name) + (picked ? ' picked.' : '.'), line ? end(String(line).trim()) : '', inches ? `${inches[1]} by ${inches[2]} inches.` : '', t ? `Turned ${Math.abs(t)} degrees ${t > 0 ? 'left' : 'right'}.` : ''].filter(Boolean).join(' ');
}
