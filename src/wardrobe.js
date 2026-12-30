// What there is to wear: the fabric, how it hangs and its colors. The shapes themselves are the
// sewing patterns in tools/clothes/patterns.mjs. The first color of each is the one it starts in.
const C = (id, label, hex, o = {}) => Object.freeze({ id, label, hex, ...o });
const white = C('white', 'White', 0xe9e7e2), black = C('black', 'Black', 0x26262a), gray = C('gray', 'Gray', 0x8f9194, { heather: 1 }), navy = C('navy', 'Navy', 0x2a3450), olive = C('olive', 'Olive', 0x5c6047), clay = C('clay', 'Clay', 0x9c4f3b), sand = C('sand', 'Sand', 0xc4b295), oat = C('oat', 'Oat', 0xd6cdbd, { heather: 0.35 }), sage = C('sage', 'Sage', 0x8b9883);
export const WARDROBE = Object.freeze({
  top: {
    bra: { fabric: 'lycra', gap: 0.0052, cloth: { bend: 0.2, fall: 1e-5 }, colours: [black, gray, white, sage, clay] },
    tank: { fabric: 'jersey', colours: [black, white, gray, navy, olive] },
    tee: { fabric: 'jersey', colours: [white, black, gray, navy, olive, clay] },
    long: { fabric: 'jersey', colours: [navy, white, black, gray, olive, sand] },
    crew: { fabric: 'fleece', gap: 0.007, cloth: { bend: 0.3 }, colours: [gray, black, oat, navy, sage, clay] },
  },
  bottom: {
    swim: { fabric: 'lycra', gap: 0.003, cling: 0.5, cloth: { bend: 0.2, fall: 1e-5, stiff: 0.5 }, colours: [black, gray, navy, white] },
    shorts: { fabric: 'twill', art: true, cloth: { bend: 0.25 }, colours: [sand, black, navy, olive, gray] },
    leggings: { fabric: 'lycra', gap: 0.003, cling: 0.5, cloth: { bend: 0.2, fall: 1e-5, stiff: 0.5 }, colours: [black, gray, navy, sage] },
    pants: { fabric: 'denim', art: true, cloth: { bend: 0.3 }, colours: [C('indigo', 'Indigo', 0x2c3850), C('light', 'Light wash', 0x7d98b4, { fade: 0.6 }), C('black', 'Black', 0x2b2c30, { thread: 0x3c3d42, fade: 0.7 }), C('ecru', 'Ecru', 0xd3c9b5, { thread: 0xb9a888, fade: 0.1 })] },
    joggers: { fabric: 'fleece', art: true, cloth: { bend: 0.25 }, colours: [gray, black, navy, oat, olive] },
  },
});
