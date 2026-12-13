import assert from 'node:assert/strict';
// Sketch on a body patch uses the app's own colours (dark or light), not a fixed dark panel.
export default async function(p){
  const wait=(n=400)=>new Promise(r=>setTimeout(r,n));
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const look=sel=>p.evaluate(sel=>{
    const probe=document.createElement('div');document.body.appendChild(probe);
    const tok=v=>{probe.style.background='';probe.style.background=`var(${v})`;return getComputedStyle(probe).backgroundColor;};
    const want={bg:tok('--surface-solid'),btn:tok('--fill-strong')};
    probe.style.background='';probe.style.color='var(--text)';want.text=getComputedStyle(probe).color;probe.remove();
    const root=document.querySelector(sel),cs=getComputedStyle(root);
    const btn=[...root.querySelectorAll('button')].find(b=>b.getAttribute('aria-pressed')!=='true'&&!b.disabled);
    return {want,bg:cs.backgroundColor,text:cs.color,btn:getComputedStyle(btn).backgroundColor};
  },sel);
  const check=(name,l)=>{
    assert.equal(l.bg,l.want.bg,name+' uses the app background');
    assert.equal(l.text,l.want.text,name+' uses the app text colour');
    assert.equal(l.btn,l.want.btn,name+' buttons use the app button fill');
  };
  await p.click('#shareBtn');await p.click('#cSketch');await p.waitForSelector('.patch-chooser');await wait();
  check('the chooser',await look('.patch-chooser'));
  await p.click('[data-area=view]');await p.waitForSelector('.patch-exchange');await wait();
  check('the guide screen',await look('.patch-exchange'));
  await p.click('[data-draw-here]');await p.waitForSelector('.flat-patch-draw canvas');await wait();
  const fl=await look('.flat-patch-draw');check('the drawing screen',fl);
  const light=await p.evaluate(()=>matchMedia('(prefers-color-scheme: light)').matches);
  const lum=c=>{const m=c.match(/\d+/g).map(Number);return (m[0]+m[1]+m[2])/3;};
  if(light)assert(lum(fl.bg)>180,'light theme gives a light drawing screen');else assert(lum(fl.bg)<80,'dark theme gives a dark drawing screen');
  await p.click('.flat-patch-draw [data-cancel]');await wait();
  assert.deepEqual(errors,[],'no page errors');
  console.log('PASS sketch on a body patch uses the app colours ('+(light?'light':'dark')+')');
}
