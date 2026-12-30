// Where the garment files are (made by tools/clothes/bake.mjs). Each is fetched the first time it is worn.
const FILES = import.meta.glob('./garments/*.bin', { query: '?url', import: 'default', eager: true });
export async function loadGarment(name, figure) {
  const url = FILES[`./garments/${name}-${figure}.bin`]; if (!url) throw new Error('No such garment');
  const r = await fetch(url); if (!r.ok) throw new Error('The clothes did not load');
  return r.arrayBuffer();
}
// the little picture of a garment in one of its colors, for the Clothes panel
const PICTURES = import.meta.glob('./garments/*.webp', { eager: true, query: '?url&no-inline', import: 'default' });
export const garmentPicture = (name, colour) => PICTURES[`./garments/${name}-${colour}.webp`] || '';
