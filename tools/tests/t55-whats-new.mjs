// New to try: a small button with a count of untried features opens a list with how to try each
// one and a Show me that opens the right panel and rings the exact control. Ticks are kept on
// this device, a feature ticks itself when it is used, and the button goes away once
// everything is tried (the Plan menu still opens the list).
import assert from 'node:assert/strict';
import { NEW_FEATURES as ALL } from '../../src/whats-new.js';
// the test build has no email sender, so features that need it are not listed
const NEW_FEATURES = ALL.filter((f) => !f.needs);
export default async function(p){
 const wait=(n=300)=>new Promise(r=>setTimeout(r,n));
 const ready=async()=>{await p.waitForFunction(()=>window.__ink&&window.__ink.ready());await wait(1000);};
 await ready();
 const N=NEW_FEATURES.length;
 // how many are untried, from the button's label; the badge itself counts only what has not been seen in the list yet
 const count=()=>p.$eval('#newBtn',e=>+e.getAttribute('aria-label').match(/(\d+) not tried/)[1]);
 const badge=()=>p.$eval('#newCount',e=>e.hidden?0:+e.textContent);
 const btn=await p.$eval('#newBtn',e=>{const r=e.getBoundingClientRect();return {h:r.height,hidden:e.hidden};});
 assert.equal(btn.hidden,false,'button shows');assert.ok(btn.h>=44,'button big enough');assert.equal(await count(),N,'every feature untried at first');
 const open=async()=>{if(await p.$eval('#newPop',e=>e.hidden)){await p.$eval('#newBtn',e=>e.click());await wait(200);}};
 assert.equal(await badge(),Math.min(N,8),'on a first visit the badge counts only the newest few');
 await open();
 assert.equal(await badge(),0,'looking at the list clears the badge');
 assert.equal(await p.$$eval('#newList .newrow',a=>a.length),N,'one row each');
 const rowSizes=await p.$$eval('#newList .newrow button',a=>a.map(b=>b.getBoundingClientRect().height));assert.ok(rowSizes.every(h=>h>=44),'row buttons big enough '+JSON.stringify(rowSizes));
 // manual tick and untick
 await p.$eval('#newList .newrow[data-feature="pan"] .tick',e=>e.click());await wait(100);
 assert.equal(await count(),N-1,'ticked');assert.equal(await p.$eval('#newList .newrow:last-child',e=>e.dataset.feature),'pan','tried ones go to the bottom');
 assert.equal(await p.$eval('#newList .newrow[data-feature="pan"]',e=>e.classList.contains('done')),true);
 await p.$eval('#newList .newrow[data-feature="pan"] .tick',e=>e.click());await wait(100);assert.equal(await count(),N,'unticked');
 // Show me for every feature rings the control that does it (what its panel shows of it: a box taller than its panel shows from its top)
 const accountOn=await p.$eval('#accountBtn',e=>!e.hidden);
 const expect={collarbones:['#fitGroups ink-slider[aria-label=Collarbones]','#bodyPop'],shelfCounts:['#openProjects','#planMenu'],lineUp:['#openPlacement','#planMenu'],bodyPins:['#openBodyTools','#planMenu'],fittedName:['#openPhotoFit','#planMenu'],artLibrary:['#openArtworkLibrary','#planMenu'],sleeveSheet:['#pmSleeveSend','#pcMenu'],picsLight:[null],cleanupLight:['#bCleanup'],bigLight:['#ldList','#layersDock'],plainNames:['#ldList','#layersDock'],legReach:[null],sleeveCanvas:['#pmSleeveSend','#pcMenu'],paste:['#pasteArt','#layersDock'],whichVersion:['#checkVersion','#planMenu'],escSteps:[null],showTall:['#sitBox','#editorAdvanced'],findLands:['#findQ','#findPop'],shopFits:['#cShop','#share'],atShop:['#cShop','#share'],healedLook:['#healedRow','#agePop'],layersBack:['#pm3dBack','#pcMenu'],moreFolds:['#editorAdvanced details.fold[data-fold=check] > summary','#editorAdvanced'],dailyBackups:['#rcList','#recover'],fastPicks:['#rMuscle','#bodyPop'],findTool:['#findQ','#findPop'],nameRoom:['#name'],measureFits:['#measureMeBtn','#bodyPop'],photoTurns:['#onPhotoBtn','#lookMenu'],paintBarLow:['#drawSkin','#layersDock'],fileNames:['#cView','#share'],drawSkin:['#drawSkin','#layersDock'],photoLayers:['#onPhotoBtn','#lookMenu'],bodyPhotos:['#bodyPhotoBtn','#bodyPop'],onPhoto:['#onPhotoBtn','#lookMenu'],dblFull:['#dblFull','#planMenu'],sheetNames:['#cSheet','#share'],flatFiles:['#cSheet','#share'],sizesBent:['#cLabels','#share'],tryOnBent:['#bTryOn','#editorAdvanced'],barFits:['#shareBtn'],warpInk:['#warpMode','#warpBar'],posedShape:['#rWeight','#bodyPop'],bentJoint:['#poseList [data-pose=guard]','#posePop'],accountFix:accountOn?['#accountBtn']:[null],panelTidy:['#sheet .sliders','#sheet'],picsKept:['#cRecover','#share'],lostPics:['#cRecover','#share'],findSaves:['#cRecover','#share'],tapsThrough:['#cObjBaked','#share'],bodyScan:['#scanBtn','#bodyPop'],measureMe:['#measureMeBtn','#bodyPop'], numberPad:['.mval[data-m=upperArmSize]','#bodyPop'], relaxedArms:['#poseList [data-pose=relaxedSides]','#posePop'],elbowDetail:['#poseList [data-pose=relaxedSides]','#posePop'],statusSwitch:['#statusSeg'],trimInk:['#bCleanup'],bodyInches:['.mval[data-m=upperArmSize]','#bodyPop'],bodyTypeIn:['.mval[data-m=upperArmSize]','#bodyPop'],bodyGirth:['.mval[data-m=foreArmSize]','#bodyPop'],heightExact:['#hText','#bodyPop'],layersOnly:['#ldAdds','#layersDock'],sheetColumn:['#sheet'],layersReveal:['#ldList','#layersDock'],lockEdit:['#bLock'],viewLock:['#viewLock'],selfEyes:['#selfBtn','#lookMenu'],selfSeen:['#selfBtn','#lookMenu'],selfMirror:['#selfBtn','#lookMenu'],blendModes:['#lkModes .lk-modes[aria-label=Darker]','#inkLook'],inkColours:['#lkSliders','#inkLook'],straightArms:['#poseList [data-pose=straightDown]','#posePop'],layersDock:['#layersDock','#layersDock'],hideKinds:['#ldView','#layersDock'],layerViews:['#ldView','#layersDock'],layerSelect:['#ldSelect','#layersDock'],areaFolders:['#ldAreas','#layersDock'],folderOpen:['#ldList','#layersDock'],tapUndo:['#undo'],layerSwipe:['#ldList','#layersDock'],layerMerge:['#ldList','#layersDock'],layerReorder:['#ldList','#layersDock'],cleanup:['#bCleanup'],wrapTurn:['#hSize'],wrapResize:['#hSize'],wrapGrab:[null],wrapQuick:['#openWrap','#planMenu'],layersSheet:['#openLayers','#planMenu'],layers3d:['#pm3dLayers','#pcMenu'],layouts:['#openPlanning','#planMenu'],bodySections:['#bodyPop .sec','#bodyPop'],plainBody:['#plainBody','#bodyPop'],paintChip:[null],layout:['#top .toolbar'],mirror:['#cMirror','#share'],bodyChange:['#cBodyChange','#share'],sleeve:['#cSleeve','#share'],history:['#undo'],distance:['#cDistance','#share'],stretch:['#stretchRow','#editorAdvanced'],bodyHair:['#bodyHairRow','#bodyPop'],ownCopy:accountOn?['#acctTogether']:[null],pointAt:accountOn?['#acctTogether']:[null],followView:accountOn?['#acctTogether']:[null],hereNow:accountOn?['#acctTogether']:[null],flash:['#add'],sharp:['#bInkCheck','#editorAdvanced'],planStencils:['#bStencil','#editorAdvanced'],spotCompare:['#spotChoices [data-spot="forearm-front"]','#spotPop'],planCal:[null],undoWords:[null],labels:['#cLabels','#share'],exactNumbers:['#bDraft','#preciseBox'],centre:['#snapLabel','#preciseBox'],message:['#cMessage','#share'],keys:[null],like:['#likeLine','#editorAdvanced'],sitWear:['#sitWear','#editorAdvanced'],covered:['#roomCover','#roomBar'],reads:['#readRow','#editorAdvanced'],trip:['#sitAway','#editorAdvanced'],straight:['#lineRow','#editorAdvanced'],wear:['#wearLine','#editorAdvanced'],shows:['#showsLine','#editorAdvanced'],even:['#bOtherSide','#editorAdvanced'],sittings:['#sitBox','#editorAdvanced'],versions:['#bProcreate','#sheet'],note:['#noteBox','#editorAdvanced'],made:['#bOnSkin','#sheet'],room:['#roomBtn','#lookMenu'],roomFit:['#bRoom','#editorAdvanced'],where:['#whereLine','#editorAdvanced'],estimate:['#estRow','#editorAdvanced'],account:accountOn?['#accountBtn']:[null],together:accountOn?['#acctInvite']:[null],answer:accountOn?['#accountBtn']:[null],pins:['#pinsBtn','#lookMenu'],cover:['#gap','#sheet'],pain:['#painBtn','#lookMenu'],approval:['#cApprove','#share'],inkCheck:['#bInkCheck','#editorAdvanced'],sizesSheet:['#cSizes','#share'],tape:['#tapeBtn','#lookMenu'],stencil:['#bStencil','#editorAdvanced'],paintLayers:['#pm3dBack','#pcMenu'],beard:['#beardRow','#bodyPop'],hairLong:['#hairRow [data-hair="long"]','#bodyPop'],hairMedium:['#hairRow [data-hair="medium"]','#bodyPop'],photoInk:['#bodyPhotoBtn','#bodyPop'],hairPhoto:['#hairPhotoBtn','#bodyPop'],eyes:['#eyeCols','#bodyPop'],posesSheet:['#cPoses','#share'],agingSheet:['#cAging','#share'],hair:['#hairRow','#bodyPop'],compareShot:['#cCompare','#share'],gap:['#gap','#sheet'],skinDetail:['#faceBtn','#bodyPop'],face:['#faceBtn','#bodyPop'],bodyPhoto:['#bodyPhotoBtn','#bodyPop'],definition:['#rMuscle','#bodyPop'],spots:['#bSpots','#editorAdvanced'],tryOn:['#bTryOn','#editorAdvanced'],skinTone:['#skinOwnBtn','#bodyPop'],light:['#lightBtn','#lookMenu'],drawNew:['#drawNew'],otherSide:['#bOtherSide','#editorAdvanced'],duplicate:['#bDup','#sheet'],quickArrange:['#sheet .editor-arrange','#sheet'],realSize:['#bRealSize','#editorAdvanced'],handles:['#hSize'],palette:['#cSwatches','#share'],editProcreate:['#bProcreate'],pan:[null],pinReplies:['#pinsBtn','#lookMenu'],pinFind:['#pinsBtn','#lookMenu'],commentInvite:accountOn?['#acctInvite']:[null],changes:accountOn?['#acctChanges']:[null],glance:accountOn?['#acctGlance']:[null],prefsSync:accountOn?['#acctTogether']:[null],refs:['#openRefs','#planMenu'],measuredWrap:['#openWrap','#planMenu'],wrapTouch:['#openWrap','#planMenu']};
 for(const f of NEW_FEATURES){
  await open();
  await p.$eval(`#newList .newrow[data-feature="${f.id}"] .btn:not(.tick)`,e=>e.click());await wait(900);
  assert.equal(await p.$eval('#newPop',e=>e.hidden),true,`${f.id}: list gets out of the way`);
  const tip=await p.$eval('#pointTip',e=>({hidden:e.hidden,text:e.textContent}));assert.equal(tip.hidden,false,`${f.id}: tip shows`);assert.ok(tip.text.length>10);
  let [target,panel]=expect[f.show];
  // trim to the ink points at its own button when this tattoo has empty space round its ink, and at Clean up otherwise
  if(f.show==='areaFolders'&&await p.$eval('#ldAreas',e=>e.hidden))target='#ldList';
  if(f.show==='folderOpen'&&await p.$('#ldList .ld-gname'))target='#ldList .ld-gname';
  if(f.show==='trimInk')target=await p.$eval('#trimRow',e=>e.hidden)?'#bCleanup':'#bTrimInk';
  if(target){
   // the first look at a spot can take a moment on a slow machine: wait for the ring to arrive
   await p.waitForFunction(sel=>{const seen=n=>{const r=n.getBoundingClientRect();let l=r.left,t=r.top,rt=r.right,bt=r.bottom;for(let q=n.parentElement;q&&q!==document.body;q=q.parentElement){const o=getComputedStyle(q).overflowY;if(o!=='auto'&&o!=='scroll'&&o!=='hidden')continue;const k=q.getBoundingClientRect();l=Math.max(l,k.left);t=Math.max(t,k.top);rt=Math.min(rt,k.right);bt=Math.min(bt,k.bottom);}return {left:l,top:t,right:rt,bottom:bt,width:rt-l};};const n=document.querySelector(sel),c=document.querySelector('#pointRing');if(!n||c.hidden)return false;const a=seen(n),b=c.getBoundingClientRect();return a.width>0&&a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom&&a.top>=0&&a.bottom<=innerHeight;},{timeout:15000},target).catch(()=>{});
   const m=await p.evaluate(sel=>{const seen=n=>{const r=n.getBoundingClientRect();let l=r.left,t=r.top,rt=r.right,bt=r.bottom;for(let q=n.parentElement;q&&q!==document.body;q=q.parentElement){const o=getComputedStyle(q).overflowY;if(o!=='auto'&&o!=='scroll'&&o!=='hidden')continue;const k=q.getBoundingClientRect();l=Math.max(l,k.left);t=Math.max(t,k.top);rt=Math.min(rt,k.right);bt=Math.min(bt,k.bottom);}return {left:l,top:t,right:rt,bottom:bt,width:rt-l};};const n=document.querySelector(sel),c=document.querySelector('#pointRing');if(!n||c.hidden)return null;const a=seen(n),b=c.getBoundingClientRect();return {inside:a.left>=b.left&&a.right<=b.right&&a.top>=b.top&&a.bottom<=b.bottom,onScreen:a.top>=0&&a.bottom<=innerHeight&&a.left>=0&&a.right<=innerWidth,w:a.width};},target);
   assert.ok(m&&m.inside&&m.onScreen&&m.w>0,`${f.id}: ring around ${target} on screen: ${JSON.stringify(m)}`);
   if(panel){const shown=await p.$eval(panel,e=>e.tagName==='DETAILS'?e.open:!e.hidden);assert.ok(shown,`${f.id}: ${panel} is open`);}
  } else assert.equal(await p.$eval('#pointRing',e=>e.hidden),true,`${f.id}: no ring, just the tip`);
  // a touch anywhere puts the pointer away
  await p.evaluate(()=>document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})));await wait(100);
  assert.equal(await p.$eval('#pointTip',e=>e.hidden),true,`${f.id}: touch dismisses`);
  await p.keyboard.press('Escape');await wait(200);
 }
 // the Escape that closes each panel is itself a use of Escape puts tools away, so that one may tick: untick it
 if(await p.evaluate(()=>{try{return JSON.parse(localStorage.getItem('ia-tried')||'[]').includes('escSteps');}catch{return false;}})){await open();await p.$eval('#newList .newrow[data-feature="escSteps"] .tick',e=>e.click());await wait(100);await p.keyboard.press('Escape');await wait(200);}
 assert.equal(await count(),N,'Show me alone does not tick');
 // using a feature ticks it: the Light, and a two-finger pan
 await p.click('#lookBtn');await wait(100);await p.click('#lightBtn');await wait(100);await p.click('[data-light="warm"]');await wait(100);await p.click('[data-light="studio"]');await p.keyboard.press('Escape');await wait(150);
 assert.equal(await count(),N-1,'trying the Light ticks it');
 await p.evaluate(()=>{const c=document.querySelector('#stage canvas'),ev=(t,id,x,y)=>c.dispatchEvent(new PointerEvent(t,{pointerId:id,pointerType:'touch',clientX:x,clientY:y,bubbles:true,buttons:t==='pointerup'?0:1}));
  ev('pointerdown',1,60,700);ev('pointerdown',2,160,700);for(let i=1;i<=6;i++){ev('pointermove',1,60+i*12,700-i*4);ev('pointermove',2,160+i*12,700-i*4);}ev('pointerup',1,132,676);ev('pointerup',2,232,676);});await wait(200);
 assert.equal(await count(),N-2,'a two-finger move ticks pan');
 // kept on this device
 await p.reload();await ready();assert.equal(await count(),N-2,'ticks kept after reopening');
 await open();assert.deepEqual(await p.$$eval('#newList .newrow.done',a=>a.map(e=>e.dataset.feature).sort()),['light','pan']);
 // tick the rest: the button goes, the Plan menu still opens the list
 for(const f of NEW_FEATURES)await p.$eval(`#newList .newrow[data-feature="${f.id}"] .tick[aria-checked="false"]`,e=>e.click()).catch(()=>{});
 await wait(150);assert.equal(await p.$eval('#newBtn',e=>e.hidden),true,'button goes once all are tried');
 await p.keyboard.press('Escape');await wait(100);
 await p.click('#planBtn').catch(async()=>{await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Plan');b&&b.click();});});await wait(200);
 await p.$eval('#openNew',e=>e.click());await wait(200);assert.equal(await p.$eval('#newPop',e=>e.hidden),false,'Plan menu opens the list');assert.equal(await p.$eval('#planMenu',e=>e.hidden),true);
 console.log(`PASS t55 new to try: ${N} features, every Show me rings its control, ticks kept and auto-ticked`);
}
