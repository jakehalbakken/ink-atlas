// Report a problem: the device in plain words, and a mail with those facts and nothing else (src/report.js)
import assert from 'node:assert/strict';
import { deviceWords, reportFacts, reportMail, linkReportMail, REPORT_TO } from '../../src/report.js';
const UA = {
  chromePad: 'Mozilla/5.0 (iPad; CPU OS 18_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.103 Mobile/15E148 Safari/604.1',
  safariPad: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.2 Safari/605.1.15',
  phone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_6_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Mobile/15E148 Safari/604.1',
  droid: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
  win: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
};
assert.deepEqual(deviceWords(UA.chromePad, 5), { device: 'iPad, iPadOS 18.2', browser: 'Chrome 131.0' });
assert.deepEqual(deviceWords(UA.safariPad, 5), { device: 'iPad', browser: 'Safari 18.2' });
assert.deepEqual(deviceWords(UA.safariPad, 0), { device: 'Mac', browser: 'Safari 18.2' });
assert.deepEqual(deviceWords(UA.phone, 5), { device: 'iPhone, iOS 17.6', browser: 'Safari 17.6' });
assert.deepEqual(deviceWords(UA.droid, 5), { device: 'Android phone, Android 14', browser: 'Chrome 130.0' });
assert.deepEqual(deviceWords(UA.win, 0), { device: 'Windows computer', browser: 'Edge 130.0' });
assert.deepEqual(deviceWords('', 0), { device: 'Not known', browser: 'Not known' });
const f = reportFacts({ built: 'Dec 24, 9:00 AM', host: 'inkitthrough.com', ua: UA.chromePad, touch: 5, w: 1180, h: 820, dpr: 2, home: true, online: true });
assert.deepEqual(f.map((x) => x[0]), ['Version', 'Device', 'Browser', 'Screen', 'Internet']);
const m = reportMail('The plus & "paste"\nwent away?', f), u = new URL(m.href);
assert.equal(u.protocol, 'mailto:'); assert.equal(u.pathname, REPORT_TO);
const q = new URLSearchParams(u.search.replace(/\+/g, '%2B')); assert.equal(q.get('subject'), 'A problem in Ink It Through');
assert.equal(q.get('body').replace(/\r\n/g, '\n'), m.body); assert.match(m.body, /^The plus & "paste"\nwent away\?\n/); assert.match(m.body, /Version: Dec 24, 9:00 AM at inkitthrough\.com\nDevice: iPad, iPadOS 18\.2\n/);
assert.match(reportMail('', f).body, /^What I was doing:/); assert.ok(reportMail('x'.repeat(9000), f).href.length < 2200, 'short enough for a mail link');
const l = linkReportMail('https://inkitthrough.com/?share=abc_DEF-123'); assert.ok(l.body.includes('\nhttps://inkitthrough.com/?share=abc_DEF-123\n')); assert.equal(new URLSearchParams(new URL(l.href).search).get('body').replace(/\r\n/g, '\n'), l.body);
console.log('PASS report-unit');
