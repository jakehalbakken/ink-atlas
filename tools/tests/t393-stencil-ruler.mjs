// The size the stencil sheet says is the size a ruler reads on the printed lines (2026-12-30): a picture with
// empty space around its art used to be said at the whole picture's size, on paper and in the warnings.
// Here the art is known: a solid 2.0 x 1.5 in block in a 5 x 4 in picture. The words, the slider, the PDF's own
// black dots and the skin the block covers on the body must all agree, the empty space is explained in plain words, and a
// piece only too big because it is tilted offers Straighten it.
import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n)),near=(a,b,e,m)=>assert.ok(Math.abs(a-b)<=e,`${m}: ${a} and ${b}`);
 await p.setViewport({width:1180,height:820,deviceScaleFactor:1});await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(900);
 const ready=async()=>{await wait(80);await p.waitForFunction(()=>{const s=window.__ink.sheet()&&window.__ink.sheet().state();return s&&s.ready&&!s.tracing;},{timeout:60000});};
 const say=()=>p.$eval('#ssSay',e=>e.textContent),val=()=>p.$eval('#ssSizeVal',e=>e.textContent),nums=s=>s.match(/([\d.]+) × ([\d.]+) in/).slice(1).map(Number);
 const id=await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=1000;c.height=800;const g=c.getContext('2d');g.fillStyle='#111';g.fillRect(300,200,400,300);
  const k=window.__ink.putImage(c.toDataURL());await window.__ink.loadImage(k);const s=window.__ink.state(),t=s.tattoos[0];Object.assign(t,{img:k,aspect:1.25,name:'Box',width:5*2.54/100*175/s.heightCm,imageTopDown:true,flip:false,rot:0,locked:false});window.__ink.commitTest();return t.id;});
 await p.evaluate(id=>window.__ink.openSheet(id),id);await p.waitForFunction(()=>window.__ink.sheet()&&window.__ink.sheet().isOpen,{timeout:20000});await ready();
 // what it says
 assert.deepEqual(nums(await say()),[2,1.5],'the words say the lines');assert.deepEqual(nums(await val()),[2,1.5],'the slider says the lines');assert.match(await say(),/panel says 5\.0 × 4\.0 in because it counts the empty space/);
 // what comes out of the printer, counted in the file's own dots
 const printed=async()=>{const s=await p.evaluate(async()=>{const u=new Uint8Array(await window.__lastSheet.pdf.arrayBuffer());let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s);});
  const b=Buffer.from(s,'base64'),t=b.toString('latin1'),k=t.indexOf('/Subtype /Image'),W=+t.slice(k).match(/\/Width (\d+)/)[1],H=+t.slice(k).match(/\/Height (\d+)/)[1],a=t.indexOf('stream\n',k)+7,d=inflateSync(b.subarray(a,a+ +t.slice(k).match(/\/Length (\d+)/)[1]));
  let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[y*W+x]<128){const X=x/W*8.5,Y=y/H*11;if(X<2.4&&Y>8.6)continue;x0=Math.min(x0,X);x1=Math.max(x1,X+8.5/W);y0=Math.min(y0,Y);y1=Math.max(y1,Y+11/H);}return [x1-x0,y1-y0];};
 let q=await printed();near(q[0],2,0.02,'2 in across on paper');near(q[1],1.5,0.02,'1.5 in down on paper');
 // and on the body: the block covers 2 x 1.5 in of skin
 const skin=await p.evaluate(async id=>{document.querySelector('#ssLook [data-k=art]').click();const o=window.__ink.inkOnSkin(id),k=window.__ink.state().heightCm/175*100/2.54;document.querySelector('#ssLook [data-k=stencil]').click();return o.area*k*k;},id);near(skin,3,0.12,'square inches of skin');
 // a bigger size: words, slider and paper go up together
 await p.evaluate(id=>{const t=window.__ink.state().tattoos.find(t=>t.id===id);t.width*=2;window.__ink.commitTest();},id);await ready();
 assert.deepEqual(nums(await say()),[4,3]);assert.deepEqual(nums(await val()),[4,3]);q=await printed();near(q[0],4,0.02,'4 in across');near(q[1],3,0.02,'3 in down');
 // turned on its side it is still said as it stands on the body
 await p.evaluate(()=>document.querySelector('#ssTurn').click());await ready();assert.deepEqual(nums(await val()),[4,3]);q=await printed();near(q[0],3,0.02,'on its side');near(q[1],4,0.02,'on its side');
 // past the paper: the need is the lines too, the same number the slider says
 await p.evaluate(id=>{const t=window.__ink.state().tattoos.find(t=>t.id===id);t.width*=3;window.__ink.commitTest();},id);await ready();
 assert.match(await say(),/too big for one sheet/);assert.deepEqual(nums(await say()),[12,9]);assert.deepEqual(nums(await val()),[12,9]);
 // 10 x 7.5 in fits on its side but not tilted: said, and one tap puts it straight
 await p.evaluate(id=>{const t=window.__ink.state().tattoos.find(t=>t.id===id);t.width*=10/12;window.__ink.commitTest();},id);await ready();
 await p.evaluate(()=>document.querySelector('#ssCenter').click());await ready();assert.match(await say(),/fits/);
 await p.focus('#ssCanvas');for(let i=0;i<12;i++)await p.keyboard.press(']');await ready();assert.match(await say(),/at this angle/);await p.evaluate(()=>document.querySelector('#ssSay .btn').click());await ready();assert.match(await say(),/fits/);assert.deepEqual(nums(await val()),[10,7.5]);
 console.log('PASS t393 the size it says is the size a ruler reads: words, slider, printed dots, skin on the body, turned, too big, tilted');
}
