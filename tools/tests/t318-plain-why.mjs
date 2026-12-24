import assert from 'node:assert/strict';
// When a tool can't open because part of the app didn't load (the internet dropped right after an
// update, say), the message says so in everyday words and what to do, never the browser's own
// "Failed to fetch dynamically imported module: https://..." line, and the project is unchanged.
export default async function(p){
  const wait=(n=500)=>new Promise(r=>setTimeout(r,n));
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.waitForFunction(()=>window.__ink&&window.__ink.ready(),{timeout:30000});await wait(1200);
  const blocked=/\/assets\/(body-notes|placement-draft|placement-tools|artwork-library|body-tools)[-.]/;
  // the installed app keeps its parts in the service worker's cache; go past it so the page has to
  // fetch them, the way it does right after an update
  await p.setBypassServiceWorker(true);
  await p.setRequestInterception(true);
  let refused=0;
  p.on('request',r=>{if(blocked.test(r.url())){refused++;r.abort('internetdisconnected');}else r.continue();});
  const before=await p.evaluate(()=>JSON.stringify(window.__ink.state().tattoos.map(t=>[t.id,t.pos])));
  const jargon=/dynamically|imported module|module script|https?:|\.js\b|TypeError|undefined|identity|:\s*$/i;
  const tryTool=async(sel,name,pre)=>{
    await p.evaluate(()=>{const t=document.querySelector('#toast');t.textContent='';t.hidden=true;});
    if(pre)await pre();
    await p.evaluate(s=>document.querySelector(s).click(),sel);
    await p.waitForFunction(()=>{const t=document.querySelector('#toast');return !t.hidden&&/Could not/.test(t.textContent);},{timeout:15000});
    const text=await p.$eval('#toast',e=>e.textContent);
    assert.ok(text.startsWith('Could not open '+name+'. '),`${sel} names the tool it could not open: ${text}`);
    assert.ok(/Ink It Through was updated while it was open\. Reload to use this\.$|Part of the app didn.t load\. Check the internet, or close the app and open it again\.$/.test(text.replace(/Reload$/,'')),`${sel} says what happened and what to do: ${text}`);
    assert.equal(await p.$eval('#toast button',b=>b.textContent).catch(()=>null),'Reload',`${sel} offers Reload`);
    assert.ok(!jargon.test(text.replace(/Undo|Show me/g,'')),`${sel} has no code words: ${text}`);
    assert.equal(await p.$('.placement-draft'),null,`${sel} opened nothing half made`);
  };
  await tryTool('#openNotes','Artist notes');
  await tryTool('#openArtworkLibrary','the Artwork library');
  await tryTool('#openPlacement','Line up tattoos');
  await tryTool('#openBodyTools','Pins and drawing');
  await tryTool('#bDraft','Try exact numbers',async()=>{await p.click('#ldList .ld-tat');await wait(600);});
  assert.ok(refused>=5,`the parts were really kept from loading (${refused})`);
  const after=await p.evaluate(()=>JSON.stringify(window.__ink.state().tattoos.map(t=>[t.id,t.pos])));
  assert.equal(after,before,'the project is unchanged');
  await p.setRequestInterception(false);await p.setBypassServiceWorker(false);
  assert.deepEqual(errors.filter(e=>!/dynamically imported|module script|Failed to fetch/i.test(e)),[],'no page errors');
  console.log('t318: tools that cannot load say why in plain words');
}
