// Stencil sheet (Share > Stencil sheet, and Stencil sheet on Stencil for your artist): the tattoo's stencil on
// the printer's paper at the size it has on the body, beside the live body with the same lines on the
// skin. Moved and turned with a finger, more added with none on top of another, a piece too big said and
// split over sheets, mirrored for the skin, the size slider changes both as one undo step, the PDF is
// the paper's exact size with the ink where the screen shows it, the size check corrects the printer,
// 44 pt and on screen both ways round, and closing leaves the project, the ink and the layout as they were.
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n));
 await p.setViewport({width:1180,height:820,deviceScaleFactor:1});
 await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(900);
 await p.evaluate(()=>{Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});window.saved={};const old=URL.createObjectURL;URL.createObjectURL=function(blob){if(blob.name)window.saved[blob.askedAs||blob.name]=blob.arrayBuffer();return old.call(this,blob);};});
 const S=()=>p.evaluate(()=>window.__ink.sheet().state());
 const ready=async()=>{await wait(80);await p.waitForFunction(()=>{const s=window.__ink.sheet()&&window.__ink.sheet().state();return s&&s.ready&&!s.tracing;},{timeout:60000});};
 const say=()=>p.$eval('#ssSay',e=>e.textContent);const tap=async s=>{await p.$eval(s,e=>e.click());await wait(120);};
 const near=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m}: ${a} and ${b}`);
 const all=await p.evaluate(()=>window.__ink.state().tattoos.map(t=>({...t}))),[sun,sprig]=all;
 const cm=await p.evaluate(()=>window.__ink.state().heightCm);
 const real=t=>({w:t.width*1000*cm/175,h:t.width*1000*cm/175/t.aspect});
 // from Share, on the picked tattoo
 await (await p.$$('#ldList .ld-tat'))[1].click();await wait(300);const picked=await p.evaluate(()=>window.__ink.selected()),pick=all.find(t=>t.id===picked);
 // an off-centre mark, so mirroring and turning can be told: the sprig with its right half gone below
 const before=await p.evaluate(()=>JSON.stringify(window.__ink.state()));
 const texBefore=await p.evaluate(()=>window.__ink.inkCaps());
 await tap('#shareBtn');assert.ok(await p.$eval('#cStencilSheet',e=>e.getBoundingClientRect().height>=44));await tap('#cStencilSheet');
 await p.waitForFunction(()=>window.__ink.sheet()&&window.__ink.sheet().isOpen,{timeout:20000});await ready();
 assert.equal(await p.$eval('#share',e=>e.hidden),true,'Share steps aside');
 let s=await S();assert.equal(s.items[0].id,picked,'the picked tattoo is on it');const it=s.items[0],R=real(pick);near(it.w,R.w,0.05,'as wide as on the body');near(it.h,R.h,0.05,'as tall as on the body');
 near(it.box.x+it.box.w/2,215.9/2,0.1,'in the middle');assert.match(await say(),/fits at real size/);assert.match(await say(),/flipped/);
 // the PDF: one Letter page, the ink where the screen says, at the right size
 const pdfInk=async(buf,n=1)=>{const b=Buffer.from(buf),t=b.toString('latin1');const boxes=[...t.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(m=>[+m[1],+m[2]]),out=[];let at=0;for(let i=0;i<n;i++){const k=t.indexOf('/Subtype /Image',at),W=+t.slice(k).match(/\/Width (\d+)/)[1],H=+t.slice(k).match(/\/Height (\d+)/)[1],a=t.indexOf('stream\n',k)+7,len=+t.slice(k).match(/\/Length (\d+)/)[1],d=inflateSync(b.subarray(a,a+len));at=a+len;assert.equal(d.length,W*H);out.push({W,H,d});}return {boxes,out};};
 const inkBox=(im,PW,PH,skip)=>{let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<im.H;y++)for(let x=0;x<im.W;x++)if(im.d[y*im.W+x]<128){const X=x/im.W*PW,Y=y/im.H*PH;if(skip&&skip(X,Y))continue;x0=Math.min(x0,X);y0=Math.min(y0,Y);x1=Math.max(x1,X);y1=Math.max(y1,Y);}return {x:x0,y:y0,w:x1-x0,h:y1-y0};};
 const file=async(re)=>{await p.waitForFunction(r=>Object.keys(window.saved).some(k=>new RegExp(r).test(k)),{timeout:20000},re);const b=await p.evaluate(async r=>{const k=Object.keys(window.saved).find(k=>new RegExp(r).test(k));const u=new Uint8Array(await window.saved[k]);delete window.saved[k];let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);},re);return Buffer.from(b,'base64');};
 await tap('#ssPrint');let f=await pdfInk(await file('stencil-sheet\\.pdf$'));near(f.boxes[0][0],612,0.05,'Letter wide');near(f.boxes[0][1],792,0.05,'Letter tall');
 const rulerAt=(X,Y)=>(X<60&&Y>220);let b=inkBox(f.out[0],215.9,279.4,rulerAt);near(b.w,it.box.w,0.4,'prints as wide as the tattoo');near(b.h,it.box.h,0.4,'prints as tall');near(b.x,it.box.x,0.4,'where the screen shows it');near(b.y,it.box.y,0.4,'where the screen shows it');
 const rl=inkBox(f.out[0],215.9,279.4,(X,Y)=>!rulerAt(X,Y));near(rl.w,50.8,0.2,'the ruler is 2 in across');near(rl.h,50.8,0.2,'and 2 in down');
 assert.ok(f.out[0].d.every(v=>v===0||v===255),'only black and white');
 // the picture carries its print size
 await tap('#ssPicture');const png=await file('stencil-sheet\\.png$');near(png.readUInt32BE(16)/(png.readUInt32BE(41)*0.0254),8.5,0.01,'picture is 8.5 in wide');
 // drag it with a finger on the paper, and turn it by its dot
 const at=()=>p.evaluate(()=>{const q=window.__ink.sheet();return q.screenOf(q.state().sel);});
 const cam=await p.evaluate(()=>JSON.stringify(window.__ink.cam()));
 let c=await at();await p.mouse.move(c.x,c.y);await p.mouse.down();await p.mouse.move(c.x+30,c.y-60,{steps:5});await p.mouse.move(c.x+60,c.y-90,{steps:3});await p.mouse.up();
 let n=await at();near(n.x-c.x,60,1.5,'follows the finger across');near(n.y-c.y,-90,1.5,'and up');{const a=JSON.parse(cam),b=await p.evaluate(()=>window.__ink.cam());a.forEach((v,i)=>near(b[i],v,0.03,'the body view stays'));}
 c=n;await p.mouse.move(c.dot[0],c.dot[1]);await p.mouse.down();await p.mouse.move(c.x+80,c.y-60,{steps:4});await p.mouse.move(c.x+90,c.y+1,{steps:5});await p.mouse.up();assert.equal(Math.round((await S()).items[0].deg),90,'turned a quarter by hand, caught on square');
 // past the edge is said, with one tap to put it right
 c=await at();await p.mouse.move(c.x,c.y);await p.mouse.down();await p.mouse.move(c.x+400,c.y,{steps:6});await p.mouse.up();await wait(100);assert.match(await say(),/cut off/);assert.ok(await p.$eval('#ssSay',e=>e.classList.contains('off')));
 await tap('#ssSay .btn');assert.doesNotMatch(await say(),/cut off/);
 // keys on the paper move the paper's piece and never the tattoo
 await p.focus('#ssCanvas');const x0=(await S()).items[0].x;await p.keyboard.press('ArrowLeft');near((await S()).items[0].x,x0-1,1e-6,'1 mm a press');await p.keyboard.press('Delete');assert.equal((await S()).items.length,1,'the last one stays');
 assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'none of that touched the project');
 // the same lines show on the skin, and Tattoo puts the artwork back
 assert.ok(await p.evaluate(()=>window.__ink.sheetLook()),'stencil on the body');await tap('#ssLook [data-k=art]');assert.ok(!(await p.evaluate(()=>window.__ink.sheetLook())));await tap('#ssLook [data-k=stencil]');
 // another copy and the other tattoo: none on top of another, all inside
 for(const i of [0,1]){await tap('#ssMore');await p.evaluate(i=>document.querySelectorAll('#ssAdd .btn')[i].click(),i);await wait(200);await ready();}
 s=await S();assert.equal(s.items.length,3);const inside=q=>q.x>=s.area.x-0.06&&q.y>=s.area.y-0.06&&q.x+q.w<=s.area.x+s.area.w+0.06&&q.y+q.h<=s.area.y+s.area.h+0.06;for(let i=0;i<3;i++){assert.ok(inside(s.items[i].box),'inside '+i);for(let j=0;j<i;j++){const a=s.items[i].box,d=s.items[j].box;assert.ok(a.x>=d.x+d.w||d.x>=a.x+a.w||a.y>=d.y+d.h||d.y>=a.y+a.h,'apart '+i+' '+j);}}
 assert.match(await say(),/All 3 fit/);await tap('#ssOff');assert.equal((await S()).items.length,2);
 await tap('#ssDone');assert.equal(await p.evaluate(()=>JSON.stringify(window.__ink.state())),before,'project unchanged');await wait(300);
 assert.deepEqual(await p.evaluate(()=>window.__ink.inkCaps()),texBefore,'the ink on the body is back');assert.equal(await p.$eval('#layersDock',e=>getComputedStyle(e).display!=='none'),true,'Layers is back');
 // mirrored: a stencil with ink only at its left comes out at the right, and plain with it off
 const mark=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=600;c.height=300;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(20,20,560,16);g.fillRect(20,20,16,260);g.fillRect(20,264,560,16);g.fillRect(60,80,12,140);g.fillRect(90,80,12,140);const k=window.__ink.putImage(c.toDataURL());const t=window.__ink.state().tattoos[0];t.img=k;t.aspect=2;t.width=0.1;t.imageTopDown=true;t.flip=false;return window.__ink.loadImage(k).then(()=>{window.__ink.commitTest();return t.id;});});
 const side=async()=>{const q=await pdfInk(await file('stencil-sheet\\.pdf$')),m=q.out[0],st=(await S()).items[0].box;let l=0,r=0;for(let y=0;y<m.H;y++)for(let x=0;x<m.W;x++)if(m.d[y*m.W+x]<128){const X=x/m.W*215.9,Y=y/m.H*279.4;if(Y<st.y||Y>st.y+st.h)continue;if(X<st.x+st.w/2)l++;else r++;}return [l,r];};
 await p.evaluate(id=>window.__ink.openSheet(id),mark);await ready();await tap('#ssPrint');let lr=await side();assert.ok(lr[1]>lr[0]*1.2,'flipped for the skin: '+lr);
 await p.evaluate(()=>{document.querySelector('#ssSetup').open=true;document.querySelector('#ssMirror').click();});await ready();await tap('#ssPrint');lr=await side();assert.ok(lr[0]>lr[1]*1.2,'as drawn: '+lr);await p.$eval('#ssMirror',e=>e.click());await ready();
 // size: the slider changes the body and the paper together, one undo step
 const w0=(await S()).items[0].w,undo0=await p.evaluate(()=>window.__ink.mem().undo);
 await p.$eval('#ssSide',e=>{e.scrollTop=0;});const sl=await p.$eval('#ssSize',e=>{const r=e.getBoundingClientRect();return [r.left,r.top+r.height/2,r.width];}),vv=await p.$eval('#ssSize',e=>(e.value-e.min)/(e.max-e.min));
 await p.mouse.move(sl[0]+13+(sl[2]-26)*vv,sl[1]);await p.mouse.down();await p.mouse.move(sl[0]+13+(sl[2]-26)*(vv+0.08),sl[1],{steps:5});await p.mouse.up();await ready();
 s=await S();const tw=await p.evaluate(id=>window.__ink.state().tattoos.find(t=>t.id===id).width,mark);assert.ok(s.items[0].w>w0*1.15,'bigger on paper');near(s.items[0].w,tw*1000*cm/175,0.05,'the same as on the body');assert.equal(await p.evaluate(()=>window.__ink.mem().undo),undo0+1,'one undo step');
 await p.$eval('#undo',e=>e.click());await ready();near((await S()).items[0].w,w0,0.01,'Undo puts both back');
 // too big: said, never shrunk, split at real size with every page the paper's size
 await p.evaluate(id=>{window.__ink.state().tattoos.find(t=>t.id===id).width=0.42;window.__ink.commitTest();},mark);await ready();assert.match(await say(),/too big for one sheet/);assert.match(await p.$eval('#ssSay .btn',e=>e.textContent),/Print on 2 sheets/);
 await tap('#ssSay .btn');await ready();assert.match(await p.$eval('#ssPrint',e=>e.textContent),/Print 2 sheets/);assert.equal(await p.$eval('#ssPages',e=>e.hidden),false);await tap('#ssPrint');f=await pdfInk(await file('stencil-sheet\\.pdf$'),2);assert.equal(f.boxes.length,2,'two pages');assert.ok(f.out.every(m=>m.d.some(v=>v<128)));await tap('#ssNext');assert.match(await p.$eval('#ssPageNo',e=>e.textContent),/2 of 2/);await tap('#ssSay .btn');assert.equal(await p.$eval('#ssPages',e=>e.hidden),true);
 await p.evaluate(id=>{window.__ink.state().tattoos.find(t=>t.id===id).width=0.1;window.__ink.commitTest();},mark);await ready();await tap('#ssCenter');await ready();
 // the size check: a printer that comes out 2% small is sent everything 2% bigger, about the middle
 await p.$eval('#ssCheck',e=>{e.open=true;});await tap('#ssCheckPrint');const chk=await pdfInk(await file('size-check\\.pdf$'));near(chk.boxes[0][0],612,0.05,'check is Letter');
 const type=async(sel,keys)=>{await tap(sel);for(const k of keys)await p.click(`#sheetPad [data-key="${k}"]`);await p.click('#sheetPad .np-done');await wait(200);};
 await type('#ssGotX',['6','.','8','6']);await type('#ssGotY',['7','.','8','4']);await ready();s=await S();near(s.setup.cal.letter.kx,7/6.86,2e-4,'across');near(s.setup.cal.letter.ky,8/7.84,2e-4,'down');assert.match(await p.$eval('#ssCheckSay',e=>e.textContent),/corrected/);
 await tap('#ssPrint');f=await pdfInk(await file('stencil-sheet\\.pdf$'));b=inkBox(f.out[0],215.9,279.4,(X,Y)=>Y>210);near(b.w*6.86/7,s.items[0].box.w,0.4,'comes out of that printer at real size');
 await type('#ssGotX',['5']);assert.match(await p.$eval('#toast',e=>e.textContent),/shrinking the page/);near((await S()).setup.cal.letter.kx,7/6.86,2e-4,'a wild number changes nothing');
 // kept on this device: closed and opened again
 await tap('#ssPaperSeg [data-k=a4]');await ready();assert.equal((await S()).setup.cal.a4,undefined,'the correction belongs to the paper it was made on');await tap('#ssDone');await p.evaluate(id=>window.__ink.openSheet(id),mark);await ready();assert.equal((await S()).setup.paper,'a4');await tap('#ssPrint');f=await pdfInk(await file('stencil-sheet\\.pdf$'));near(f.boxes[0][0],595.28,0.05,'A4 wide');near(f.boxes[0][1],841.89,0.05,'A4 tall');
 await tap('#ssPaperSeg [data-k=small]');await ready();assert.match(await say(),/It fits|turned/);await tap('#ssPaperSeg [data-k=letter]');await ready();
 assert.ok(await p.evaluate(()=>!('stencilSheet' in window.__ink.state())&&!JSON.stringify(window.__ink.state()).includes('mirror":')),'nothing of it in the project');
 // real size on screen shows the printer's own dots
 await tap('#ssView [data-k=real]');await wait(700);s=await S();near(s.T.s,(await p.evaluate(()=>+localStorage.getItem('ia-screen-ppi')||96))/25.4,0.01,'an inch is an inch');await tap('#ssView [data-k=fit]');
 // every control 44 pt and inside the screen, both ways round and on a phone; the body keeps its room
 for(const [w,h] of [[1180,820],[1366,1024],[820,1180],[744,1133],[1133,744],[390,844]]){
  await p.setViewport({width:w,height:h,deviceScaleFactor:1});await wait(900);await p.waitForFunction(()=>{const r=document.querySelector('#stencilSheet').getBoundingClientRect();return r.right<=innerWidth+1&&r.right>=innerWidth-1&&r.bottom<=innerHeight+1&&window.__ink.settled();},{timeout:20000}).catch(()=>0);for(const d of ['#ssSetup','#ssCheck','#ssHow'])await p.$eval(d,e=>{e.open=true;});await wait(100);
  const bad=await p.evaluate(()=>{const out=[],r=document.querySelector('#stencilSheet').getBoundingClientRect();if(r.right>innerWidth+1||r.bottom>innerHeight+1||r.left<-1)out.push('panel '+JSON.stringify(r));for(const n of document.querySelectorAll('#stencilSheet button,#stencilSheet summary,#stencilSheet label.line,#stencilSheet ink-slider')){const b=n.getBoundingClientRect();if(!b.width)continue;if(b.height<43.5||b.width<43.5)out.push((n.id||n.textContent)+' '+b.width+'x'+b.height);if(b.left<r.left-0.5||b.right>r.right+0.5)out.push((n.id||n.textContent)+' sticks out');if(n.matches('button')&&n.scrollWidth>n.clientWidth+1&&!n.closest('#ssAdd'))out.push((n.id||n.textContent)+' words cut');}for(const id of ['#ssPrint','#ssDone']){const b=document.querySelector(id).getBoundingClientRect();if(b.bottom>innerHeight||b.top<0)out.push(id+' off screen');}const c=document.querySelector('#ssPaper').getBoundingClientRect();if(c.width<200||c.height<200)out.push('paper small '+c.width+'x'+c.height);return out;});
  assert.deepEqual(bad,[],`${w}x${h}: ${bad}`);
  if(w>700){const at=id=>{const t=window.__ink.state().tattoos.find(t=>t.id===id),r=document.querySelector('#stencilSheet').getBoundingClientRect(),s=window.__ink.screenOfPos(t.pos);return {x:s.x,y:s.y,l:r.left,t:r.top,w:innerWidth};};let q;for(let i=0;i<60;i++){q=await p.evaluate(at,mark);if(q.l>100?q.x<q.l:q.y<q.t)break;await wait(250);}assert.ok(q.l>100?q.x<q.l:q.y<q.t,`${w}x${h}: the tattoo shows beside the sheet ${JSON.stringify(q)}`);}
 }
 await p.setViewport({width:1180,height:820,deviceScaleFactor:1});await wait(700);
 // Escape puts it away; opening another panel does too; Stencil for your artist leads here
 await p.keyboard.press('Escape');await wait(200);assert.equal(await p.evaluate(()=>window.__ink.sheet().isOpen),false,'Escape closes it');
 await p.evaluate(id=>window.__ink.openSheet(id),mark);await ready();await tap('#bodyBtn');assert.equal(await p.evaluate(()=>window.__ink.sheet().isOpen),false,'Body takes its place');assert.equal(await p.$eval('#bodyPop',e=>e.hidden),false);await tap('#bodyBtn');
 await p.evaluate(()=>{document.querySelector('#editorAdvanced').open=true;});await tap('#bStencil');await tap('#stSheet');await p.waitForFunction(()=>window.__ink.sheet().isOpen);assert.equal(await p.$eval('#stencil',e=>e.hidden),true);
 // removing the tattoo while it is open leaves an empty sheet, not an error
 await ready();await p.evaluate(id=>{const st=window.__ink.state();st.tattoos=st.tattoos.filter(t=>t.id!==id);window.__ink.commitTest();},mark);await wait(300);assert.match(await say(),/Nothing is on the sheet/);assert.equal(await p.$eval('#ssPrint',e=>e.disabled),true);await tap('#ssDone');
 console.log('PASS t392 stencil sheet: real size on paper and body, exact PDF, mirrored, drag, turn, add, cut off said, split, size check, undo, sizes of screen, nothing left behind');
}
