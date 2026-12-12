// Plain words on two full screens (QA batch 126). Line up with your photos and Pins and drawing on the
// body closed with a button reading "Cancel / close", and the photo screen's weight slider read
// "Build / weight" while Body calls the same slider Weight. Its screen reader name also read
// "Line up with your photos fitting". Now the buttons read Cancel and the slider Weight.
import assert from 'node:assert/strict';
export default async function (p) {
  const wait = (n = 600) => new Promise((r) => setTimeout(r, n));
  await p.waitForFunction(() => window.__ink && window.__ink.ready(), { timeout: 30000 }); await wait(1200);
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  const noSlash = (t) => !/ \/ /.test(t);
  // Line up with your photos
  await p.click('#projectsBtn'); await wait(300); await p.click('#openPhotoFit'); await wait(900);
  const fit = await p.evaluate(() => {
    const h = document.querySelector('#ink-photo-fit');
    return {
      close: h.querySelector('[data-close]').textContent.trim(),
      weight: h.querySelector('[data-param=weight]').getAttribute('aria-label'),
      weightText: h.querySelector('[data-param=weight]').closest('label').firstChild.textContent.trim(),
      name: h.getAttribute('aria-label'),
      buttons: [...h.querySelectorAll('button')].map((b) => b.textContent.trim()),
    };
  });
  assert.equal(fit.close, 'Cancel', 'Line up with your photos closes with Cancel: ' + fit.close);
  assert.equal(fit.weight, 'Weight', 'the weight slider is called Weight, as in Body: ' + fit.weight);
  assert.equal(fit.weightText, 'Weight', 'the weight slider shows Weight: ' + fit.weightText);
  assert.equal(fit.name, 'Line up with your photos', 'the screen reader name is the screen title: ' + fit.name);
  assert.ok(fit.buttons.every(noSlash), 'no button reads with a slash: ' + fit.buttons.join(' | '));
  await p.click('#ink-photo-fit [data-close]'); await wait(600);
  assert.equal(await p.evaluate(() => !!document.querySelector('#ink-photo-fit')), false, 'Cancel closes it');
  // Pins and drawing on the body
  await p.click('#projectsBtn'); await wait(300); await p.click('#openBodyTools'); await wait(1200);
  const pins = await p.evaluate(() => {
    const h = document.querySelector('#ink-body-tools');
    return { close: h.querySelector('[data-close]').textContent.trim(), buttons: [...h.querySelectorAll('button')].map((b) => b.textContent.trim()) };
  });
  assert.equal(pins.close, 'Cancel', 'Pins and drawing closes with Cancel: ' + pins.close);
  assert.ok(pins.buttons.every(noSlash), 'no button reads with a slash: ' + pins.buttons.join(' | '));
  await p.click('#ink-body-tools [data-close]'); await wait(600);
  assert.equal(await p.evaluate(() => !!document.querySelector('#ink-body-tools')), false, 'Cancel closes it');
  assert.deepEqual(errors, [], 'no page errors');
  console.log('PASS t308 the two full screens close with Cancel and the weight slider reads Weight');
}
