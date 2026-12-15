// Plan as a message: a planned piece done in one sitting with its date picked says "Sitting on"
// and the date, never "First sitting"; a piece of two or more sittings keeps "First sitting".
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 300) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready()); await wait(1200);
  const t = (await p.evaluate(() => JSON.parse(JSON.stringify(window.__ink.state().tattoos))))[0];
  const set = async (w) => { await p.evaluate(([id, w]) => { const st = window.__ink.state(); for (const q of st.tattoos) q.status = 'existing'; const x = st.tattoos.find((q) => q.id === id); x.status = 'planned'; x.hidden = false; x.width = w; x.sittings = { start: '2027-03-06' }; window.__ink.commitTest(); }, [t.id, w]); await wait(600); };
  const line = async () => (await p.evaluate(() => window.__ink.planMessage())).split('\n')[2];
  await set(0.02);
  assert.equal((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions, 1, 'small piece is one sitting');
  let l = await line();
  assert.match(l, /one sitting\. Sitting on Sat, Mar 6\./, 'one sitting: ' + l);
  assert.doesNotMatch(l, /First sitting/, 'no first sitting for one: ' + l);
  await set(0.3);
  assert.ok((await p.evaluate((id) => window.__ink.estimate(id), t.id)).sessions >= 2, 'big piece needs two or more');
  l = await line();
  assert.match(l, /sittings\. First sitting Sat, Mar 6\./, 'several: ' + l);
  console.log('plan message for one sitting and several: ok');
}
