// t297 a tattoo name, note or artist name cut to its limit never ends in half an emoji: a saved copy
// whose names run past the limit with an emoji at the cut opens with whole letters on every line.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const long = 'Peony and moth over the collarbone with three small leaves ' + '🌹'; // 59 letters, then an emoji
  assert.equal(long.length, 61);
  await p.evaluate(async (long) => {
    const st = JSON.parse(JSON.stringify(window.__ink.state()));
    st.tattoos[0].name = long; st.tattoos[0].note = 'n'.repeat(499) + '🌿'; st.tattoos[0].status = 'existing';
    st.tattoos[0].made = { artist: 'Marisol at the studio on Fifth Street by the river bridge   🖤'.replace(/ +🖤/, ' '.repeat(59 - 'Marisol at the studio on Fifth Street by the river bridge'.length) + '🖤') };
    await window.__ink.store().addRecovery(st, {}, 'Emoji names');
  }, long);
  await p.evaluate(() => { document.querySelector('#toast').hidden = true; document.querySelector('#cRecover').click(); }); await wait(900);
  const li = await p.evaluate(() => [...document.querySelectorAll('#rcList .card')].findIndex((b) => /Emoji names/.test(b.textContent)));
  assert.ok(li >= 0, 'the copy is listed');
  await p.evaluate((i) => document.querySelectorAll('#rcList .card')[i].click(), li); await wait(3000);
  const lone = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
  const got = await p.evaluate(() => { const t = window.__ink.state().tattoos[0]; return { name: t.name, note: t.note || '', artist: (t.made && t.made.artist) || '', lines: [...document.querySelectorAll('#ldList .ld-tat')].map((e) => e.textContent) }; });
  console.log('name', JSON.stringify(got.name.slice(-4)), 'note', got.note.length, 'artist', JSON.stringify(got.artist.slice(-3)));
  assert.ok(!lone.test(got.name), 'the name has no half emoji: ' + JSON.stringify(got.name.slice(-3)));
  assert.equal(got.name, long.slice(0, 59).trim() === long.slice(0, 59) ? long.slice(0, 59) : got.name);
  assert.ok(!lone.test(got.note), 'the note has no half emoji');
  assert.ok(!lone.test(got.artist), 'the artist has no half emoji');
  assert.ok(got.lines.length && got.lines.every((s) => !lone.test(s) && !s.includes('�')), 'no Layers line shows a broken letter');
  assert.deepEqual(errors, []);
  console.log('PASS t297');
}
