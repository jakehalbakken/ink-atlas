import assert from 'node:assert/strict';
import {planTattooAlignment,planImageMirror,planBodySymmetry} from '../../src/placement-tools.js';
const a={id:'a',name:'A',pos:[.2,.9,0],normal:[0,0,1],width:.1,aspect:2,rot:0,status:'planned',flip:false},b={...structuredClone(a),id:'b',name:'B',pos:[0,1,0],width:.2,locked:true,status:'existing'},ts=[a,b],original=structuredClone(ts),project=(p,n)=>({pos:p,normal:n});
const align=mode=>planTattooAlignment(ts,'a','b',{mode,gap:.01},project).updates[0];
assert.equal(align('centerX').pos[0],0);assert.equal(align('centerX').pos[1],.9);assert.equal(align('centerY').pos[1],1);assert.ok(Math.abs(align('spaceRight').pos[0]-.16)<1e-12);assert.ok(Math.abs(align('left').pos[0]+.05)<1e-12);assert.equal(align('left').width,.1);
const mirror=planImageMirror(ts,'a');assert.equal(mirror.updates[0].flip,true);assert.deepEqual(mirror.updates[0].pos,a.pos);assert.equal(mirror.additions.length,0);
const sym=planBodySymmetry(ts,'a',project,'copy');assert.equal(sym.updates.length,0);assert.equal(sym.additions[0].pos[0],-.2);assert.equal(sym.additions[0].flip,false);assert.equal(sym.additions[0].id,'copy');assert.deepEqual(ts,original);
assert.throws(()=>planTattooAlignment(ts,'b','a',{},project));assert.throws(()=>planBodySymmetry(ts,'b',project,'copy'));assert.throws(()=>planTattooAlignment(ts,'a','b',{},()=>null));assert.throws(()=>planBodySymmetry(ts,'a',()=>({pos:[.2,.9,0],normal:[0,0,1]}),'copy'));assert.throws(()=>planBodySymmetry([{...a,pos:[0,.9,0]}],'a',project,'copy'));
{const marked=planBodySymmetry([{...a,review:{verdict:'approved',by:'Liv',note:''},fromLayer:'l:1'}],'a',project,'m').additions[0];assert.equal(marked.review,undefined,'the copy needs its own approval');assert.equal(marked.fromLayer,undefined,'and is its own Procreate layer');}
const rotated=planBodySymmetry([{...a,rot:.3}],'a',project,'rotated').additions[0];assert.ok(Math.abs(rotated.rot+.3)<1e-12);
// across a curve (a 12 cm round arm or chest): the line-up walks along the skin instead of being refused for leaving it (QA batch 94)
{const R=.12,on=(deg,y)=>{const a=deg*Math.PI/180;return {pos:[R*Math.sin(a),y,R*Math.cos(a)],normal:[Math.sin(a),0,Math.cos(a)]};};
 const cyl=(p)=>{const h=Math.hypot(p[0],p[2]);return {pos:[p[0]/h*R,p[1],p[2]/h*R],normal:[p[0]/h,0,p[2]/h]};};
 const m={...structuredClone(a),...on(40,.95),width:.05,aspect:1},r={...structuredClone(b),...on(0,1),width:.06,aspect:1},cs=[m,r];
 const go=mode=>planTattooAlignment(cs,'a','b',{mode,gap:.01},cyl).updates[0];
 const cx=go('centerX');assert.ok(Math.abs(cx.pos[0])<1e-3,'centered across the curve: '+cx.pos[0]);assert.ok(Math.abs(Math.hypot(cx.pos[0],cx.pos[2])-R)<1e-9,'still on the skin');assert.ok(Math.abs(cx.pos[1]-.95)<1e-9,'height kept');
 const sl=go('spaceLeft');assert.ok(sl.pos[0]<0,'past the reference on the other side');
 const cb=go('centerBoth');assert.ok(Math.abs(cb.pos[0])<1e-3&&Math.abs(cb.pos[1]-1)<1e-3);
 const again=planTattooAlignment([{...m,...cx},r],'a','b',{mode:'centerX'},cyl).updates[0];assert.ok(Math.hypot(...again.pos.map((v,i)=>v-cx.pos[i]))<2e-4,'a second line-up finds nothing to do');
}
console.log('PASS center/edge/gap alignment, mirror vs symmetry distinction, protected original/reference, projection failures, centerline guard, reflection rotation and line-ups across a curve');
