// QA batch 119: project names on the shelf, Procreate palette and layer names, a pending
// Procreate edit, saved artwork names and the comment search keep an emoji whole when cut.
import { shelfCopyName } from '../../src/shelf.js';
import { swatchesJson } from '../../src/swatches.js';
import { documentLayers } from '../../src/procreate-file.js';
import { readPending } from '../../src/procreate-edit.js';
import { changeArtworkBoards } from '../../src/artwork-boards.js';

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok', m); };
const whole = (s) => typeof s === 'string' && !/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/.test(s);

const long = (n, tail) => 'a'.repeat(n) + tail;

// shelf copy name: base 75 a's + emoji, then " copy" cut
const copy = shelfCopyName(new Set(), long(74, '🌵 ankle'));
ok(whole(copy) && copy.endsWith(' copy') && copy.length <= 80, 'shelf copy name keeps emoji whole: ' + JSON.stringify(copy.slice(-12)));
const copy2 = shelfCopyName(new Set([copy]), long(74, '🌵 ankle'));
ok(whole(copy2) && copy2.endsWith(' copy 2'), 'numbered shelf copy keeps emoji whole');
ok(shelfCopyName(new Set(), 'Sleeve') === 'Sleeve copy', 'plain shelf name unchanged');

// Procreate palette name
const pal = swatchesJson(long(59, '🌿 leaves'), ['#000000'])[0].name;
ok(whole(pal) && pal.length <= 60, 'palette name keeps emoji whole');
ok(swatchesJson('Ink', ['#000000'])[0].name === 'Ink', 'plain palette name unchanged');

// Procreate layer names
const doc = { layers: [{ UUID: 'u1', name: long(59, '🌹 rose') }, { UUID: 'u2', name: 'Lines' }] };
const ls = documentLayers(doc).layers;
ok(whole(ls[0].name) && ls[0].name.length <= 60, 'Procreate layer name keeps emoji whole');
ok(ls[1].name === 'Lines', 'plain layer name unchanged');

// pending Procreate edit
const mem = { v: null, getItem() { return this.v; } };
mem.v = JSON.stringify({ tattooId: 't1', name: long(99, '🐍 snake'), at: 1 });
const p = readPending(mem);
ok(p && whole(p.name) && p.name.length <= 100, 'pending edit name keeps emoji whole');
mem.v = JSON.stringify({ tattooId: 't1', name: 'Rose', at: 1 });
ok(readPending(mem).name === 'Rose', 'plain pending name unchanged');

// saved artwork entry name on a board
let boards = changeArtworkBoards([], { type: 'create', id: 'b1', name: 'Flash' });
boards = changeArtworkBoards(boards, { type: 'add', boardId: 'b1', entryId: 'e1', entry: { name: long(79, '🦋 wing'), sourceKey: 's', outputKey: 'o' } });
const en = boards[0].entries.e1.name;
ok(whole(en) && en.length <= 80, 'saved artwork name keeps emoji whole');

if (fails) { console.log(fails, 'failed'); process.exit(1); }
console.log('all ok');
