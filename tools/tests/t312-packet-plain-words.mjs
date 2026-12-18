// Batch 130: the artist packet (Share > For your artist > packet) reads in everyday words.
// Before: "A discussion reference, not a stencil or measurement guarantee", "Untouched source",
// "This file is self-contained. Artwork and notes are embedded locally; it makes no external requests",
// "Front-axis (X/Y)" and "mark-only projection" on pins and drawings.
import assert from 'node:assert/strict';
import { makeArtistPacket } from '../../src/artist-packet.js';
const jargon = /self-contained|embedded locally|external requests|discussion reference|untouched source|projection|axis|occlusion|synchroni[sz]ed|neutral body|surface point|artist reference|unavailable|retained|curved-surface/i;
const textOf = html => html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
export default async function (p) {
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.evaluate(() => { Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => false }); const old = URL.createObjectURL; URL.createObjectURL = function (blob) { window.packetPromise = blob.text(); return old.call(this, blob); }; });
  await p.click('#shareBtn'); await p.click('#cPacket');
  await p.evaluate(() => { HTMLAnchorElement.prototype.click = () => {}; });
  await p.locator('#reviewSend').click();
  await new Promise(r => setTimeout(r, 600));
  const html = await p.evaluate(() => window.packetPromise);
  assert(html && html.includes('<!doctype html>'), 'packet made');
  const text = textOf(html);
  for (const s of ['for your artist', 'A guide to talk over, not a stencil', 'Check the final artwork, size and spot with your artist', 'Everything is inside this one file', 'use Print in your browser'])
    assert(text.includes(s), 'packet says: ' + s);
  assert(text.includes('Original pictures are left out.'), 'says plainly that originals are off by default');
  const bad = text.match(jargon); assert(!bad, 'no jargon in the packet: ' + (bad && bad[0]));
  // Pins and drawings section, built straight from the same maker with one pin and one drawing.
  const bodySurface = { positions: [-.2, 0, 0, .2, 0, 0, 0, 1.75, 0], index: [0, 1, 2] };
  const a = { triangle: 0, barycentric: [.2, .3, .5] }, b = { triangle: 0, barycentric: [.1, .2, .7] }, off = { triangle: 9, barycentric: [1, 0, 0] };
  const marks = makeArtistPacket({ bodySurface, notes: [{ id: 'n', text: 'Start here', anchor: a }, { id: 'm', text: 'Lost', anchor: off }], drawings: [{ id: 'd', anchors: [a, b] }] });
  const mt = textOf(marks);
  for (const s of ['From the front', 'From the side', 'points on the skin', 'A drawing to talk over, not tattoo artwork', 'not stencils or measurements', 'Check the side and the spot on the body itself', 'This mark could not be drawn on this body. It is still saved.'])
    assert(mt.includes(s), 'marks say: ' + s);
  assert(!/mark-only projection|Front-axis|Side-axis/.test(marks), 'no axis labels left in the drawings');
  const bad2 = mt.match(jargon); assert(!bad2, 'no jargon in pins and drawings: ' + (bad2 && bad2[0]));
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t312 the artist packet reads in everyday words');
}
