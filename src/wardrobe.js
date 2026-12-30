// What there is to wear: the fabric, how it hangs and its colours. The shapes themselves are the
// sewing patterns in tools/clothes/patterns.mjs. The first colour of each is the one it starts in.
const C = (id, label, hex, o = {}) => Object.freeze({ id, label, hex, ...o });
const white = C('white', 'White', 0xeeece6), black = C('black', 'Black', 0x232326), gray = C('gray', 'Gray', 0x9a9b9d, { heather: 1 }), navy = C('navy', 'Navy', 0x28324a), olive = C('olive', 'Olive', 0x5d6148), clay = C('clay', 'Clay', 0xa3563f), sand = C('sand', 'Sand', 0xc9b89c);
export const WARDROBE = Object.freeze({
  top: {
    tee: { fabric: 'jersey', colours: [white, black, gray, navy, olive, clay] },
  },
  bottom: {
    pants: { fabric: 'denim', cloth: { bend: 0.3 }, colours: [C('indigo', 'Indigo', 0x2f4466), C('light', 'Light wash', 0x7f9cba), C('black', 'Black', 0x2a2b2e), C('ecru', 'Ecru', 0xd8cfbd)] },
  },
});
void sand;
