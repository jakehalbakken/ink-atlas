// What an undo or redo step changed, in a few plain words for a toast: "moving Rose",
// "adding 2 tattoos", "the body shape". Pure: compares two saved states (before and after the
// step). Returns '' when nothing it can name changed.
// numbers to 9 decimal places: re-reading a tattoo's place can change its last decimal, which is no change
const steady = (k, v) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e6 ? Math.round(v * 1e9) / 1e9 || 0 : v);
const same = (a, b) => JSON.stringify(a, steady) === JSON.stringify(b, steady);
// one tattoo's change, the most telling field first
const FIELDS = [
  ['pos', 'moving'], ['width', 'resizing'], ['rot', 'turning'], ['img', 'the artwork of'], ['versions', 'the artwork of'],
  ['wrap', 'the wrap on'], ['bend', 'the wrap on'], ['taper', 'the wrap on'], ['warp', 'the shape of'], ['flip', 'mirroring'], ['imageTopDown', 'flipping'], ['opacity', 'the ink strength of'], ['blend', 'the blend mode of'], ['adjust', 'the colours of'],
  ['status', null], ['hidden', null], ['locked', null], ['name', 'renaming'], ['group', null], ['note', 'the note on'], ['sittings', 'the sittings for'],
  ['made', 'the artist details of'], ['review', 'the answer on'],
];
// folders by id, before and after the step, for their names
let folderBefore = new Map(), folderAfter = new Map();
const folders = (st) => new Map((Array.isArray(st && st.groups) ? st.groups : []).filter((g) => g && g.id).map((g) => [g.id, g]));
function oneTattoo(a, b) {
  const name = b.name || a.name || 'the tattoo';
  // new artwork keeps its ink on the same skin, so trimming or cleaning up also slides and sizes it;
  // the artwork is the step, not a move (QA batch 168)
  if (!same(a.img, b.img)) return `the artwork of ${name}`;
  for (const [k, word] of FIELDS) {
    if (same(a[k], b[k])) continue;
    if (k === 'status') return b.status === 'existing' ? `marking ${name} as on your skin` : `marking ${name} as planned`;
    if (k === 'hidden') return `${b.hidden ? 'hiding' : 'showing'} ${name}`;
    if (k === 'locked') return `${b.locked ? 'locking' : 'unlocking'} ${name}`;
    if (k === 'name') return `renaming ${a.name || 'the tattoo'}`;
    if (k === 'group') {
      const g = b.group && (folderAfter.get(b.group) || folderBefore.get(b.group)), was = a.group && (folderBefore.get(a.group) || folderAfter.get(a.group));
      return b.group ? `putting ${name} in ${g && g.name ? g.name : 'a folder'}` : `taking ${name} out of ${was && was.name ? was.name : 'its folder'}`;
    }
    return `${word} ${name}`;
  }
  return same(a, b) ? '' : `the change to ${name}`;
}
export function changeWords(before, after) {
  if (!before || !after) return '';
  folderBefore = folders(before); folderAfter = folders(after);
  const A = new Map((before.tattoos || []).map((t) => [t.id, t])), B = new Map((after.tattoos || []).map((t) => [t.id, t]));
  const added = [...B.keys()].filter((id) => !A.has(id)), removed = [...A.keys()].filter((id) => !B.has(id));
  const changed = [...B.keys()].filter((id) => A.has(id) && !same(A.get(id), B.get(id)));
  if (added.length && !removed.length) return added.length === 1 ? `adding ${B.get(added[0]).name || 'a tattoo'}` : `adding ${added.length} tattoos`;
  // Merge: the others go and the lowest keeps the flattened picture under its own name
  if (removed.length && !added.length && changed.length === 1 && !same(A.get(changed[0]).img, B.get(changed[0]).img)) return `merging ${removed.length + 1} tattoos into ${B.get(changed[0]).name || 'one'}`;
  if (removed.length && !added.length) return removed.length === 1 ? `removing ${A.get(removed[0]).name || 'a tattoo'}` : `removing ${removed.length} tattoos`;
  if (added.length || removed.length) return 'the change to the tattoos';
  // a body change re-pins every tattoo to the same skin, so it moves them all; the body is the step
  const body = (k) => !same(before[k], after[k]);
  if (['fit', 'muscle', 'weight', 'figure', 'genitals', 'measured'].some(body)) return 'the body shape';
  if (body('heightCm')) return 'the height';
  if (changed.length === 1) return oneTattoo(A.get(changed[0]), B.get(changed[0]));
  if (changed.length > 1) {
    // all of them moved or changed the same way, like a layout switch or a group move
    const kinds = new Set(changed.map((id) => oneTattoo(A.get(id), B.get(id)).split(' ')[0]));
    const k = kinds.size === 1 ? [...kinds][0] : '';
    if ([...kinds].every((x) => x === 'putting' || x === 'taking')) return 'the folders';
    // a cleanup or a trim changes every linked copy's artwork at once (QA batch 168)
    if (changed.every((id) => !same(A.get(id).img, B.get(id).img))) return `the artwork of ${changed.length} tattoos`;
    // marking several on your skin or planned, and saying yes to several at once (QA batch 169)
    if (k === 'marking') {
      const on = changed.every((id) => B.get(id).status === 'existing'), off = changed.every((id) => B.get(id).status !== 'existing');
      if (on || off) return `marking ${changed.length} tattoos as ${on ? 'on your skin' : 'planned'}`;
    }
    if (changed.every((id) => oneTattoo(A.get(id), B.get(id)).startsWith('the answer on '))) return `the answers on ${changed.length} tattoos`;
    return ['moving', 'resizing', 'turning', 'hiding', 'showing', 'locking', 'unlocking', 'mirroring', 'flipping'].includes(k) ? `${k} ${changed.length} tattoos` : `changes to ${changed.length} tattoos`;
  }
  if (!same([...A.keys()], [...B.keys()])) return 'reordering the tattoos';
  const diff = (k) => !same(before[k], after[k]);
  if (['fit', 'muscle', 'weight', 'figure', 'genitals', 'measured'].some(diff)) return 'the body shape';
  if (diff('heightCm')) return 'the height';
  if (['skin', 'skinHex'].some(diff)) return 'the skin tone';
  if (diff('paint')) return 'the paint';
  if (diff('notes')) return 'the comments';
  if (diff('refs')) return 'the reference pictures';
  if (['drawings', 'sketchPatch'].some(diff)) return 'the drawing';
  if (diff('unplacedTattoos')) return 'the unplaced tattoos';
  if (diff('artworks')) return 'the artwork library';
  if (diff('projectName')) return 'renaming the project';
  if (diff('regions')) return 'the measured wrap';
  if (diff('layouts')) return 'the saved layouts';
  if (diff('checkpoints')) return 'the checkpoints';
  if (diff('artworkBoards')) return 'the artwork boards';
  if (diff('views')) return 'the saved views';
  if (diff('groups')) {
    const was = [...folderBefore.values()], now = [...folderAfter.values()];
    const renamed = was.length === now.length && was.every((g, i) => now[i].id === g.id) ? was.filter((g, i) => g.name !== now[i].name) : [];
    return renamed.length === 1 && renamed[0].name ? `renaming ${renamed[0].name}` : 'the folders';
  }
  return same(before, after) ? '' : 'the last change';
}
// The toast for an undo (or a redo) of that step.
export function undoToast(words, redo = false) {
  return words ? `${redo ? 'Redid' : 'Undid'} ${words}.` : redo ? 'Redone.' : 'Undone.';
}

// The steps Undo can go back through, newest first: [{ steps, words }] where steps is how many
// undos reach the state before that change. stack: saved states oldest first (JSON strings);
// now: the current state. At most `max` rows; a step whose change has no name says 'A change'.
export function historyList(stack, now, max = 15) {
  const out = [];
  let after = typeof now === 'string' ? JSON.parse(now) : now;
  for (let i = stack.length - 1, steps = 1; i >= 0 && out.length < max; i--, steps++) {
    let before; try { before = JSON.parse(stack[i]); } catch { break; }
    let w = ''; try { w = changeWords(before, after); } catch { w = ''; }
    out.push({ steps, words: w ? w[0].toUpperCase() + w.slice(1) : 'A change' });
    after = before;
  }
  return out;
}
