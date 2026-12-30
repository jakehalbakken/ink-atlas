// The fabrics: colour, thread, ribbing, seams and stitching, drawn in the material from the flat
// pattern (metres), so they lie the way they do on a real garment and add nothing to the mesh.
import { clothArt } from './cloth-art.js';
const NOISE = `
float cHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float cNoise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);return mix(mix(cHash(i),cHash(i+vec2(1,0)),f.x),mix(cHash(i+vec2(0,1)),cHash(i+vec2(1,1)),f.x),f.y);}
float cFbm(vec2 p){float a=.5,s=0.0;for(int i=0;i<4;i++){s+=a*cNoise(p);p=p*2.03+17.7;a*=.5;}return s;}
vec3 clothBump(vec3 surf_pos,vec3 surf_norm,vec2 dHdxy,float faceDirection){
 vec3 sx=dFdx(surf_pos),sy=dFdy(surf_pos),r1=cross(sy,surf_norm),r2=cross(surf_norm,sx);
 float det=dot(sx,r1)*faceDirection;vec3 g=sign(det)*(dHdxy.x*r1+dHdxy.y*r2);g*=min(1.0,.9*abs(det)/max(length(g),1e-12));return normalize(abs(det)*surf_norm-g);}
`;
const KIND = { jersey: 0, denim: 1, fleece: 2, lycra: 3, twill: 4 };
const LOOK = {
  jersey: { rough: 1, sheen: 0.14, sheenRough: 0.9, spec: 0.25 }, denim: { rough: 0.95, sheen: 0.06, sheenRough: 0.8, spec: 0.3 }, fleece: { rough: 1, sheen: 0.3, sheenRough: 0.95, spec: 0.15 }, lycra: { rough: 0.62, sheen: 0.15, sheenRough: 0.5, spec: 0.6 }, twill: { rough: 0.95, sheen: 0.08, sheenRough: 0.8, spec: 0.3 },
};
// height of the cloth's surface (metres), and what it does to the colour
const SURFACE = `
uniform float uKind; uniform float uHeather; uniform vec3 uThread; uniform float uStitch; uniform float uWear; uniform sampler2D uArt; uniform float uFade;
vec3 clothTint; float clothInk;
float cLine(float d,float at,float w){return 1.0-smoothstep(w*.5,w,abs(d-at));}
float clothHeight(vec2 q, vec4 info, vec2 art, float px){
 float hem=info.x, seam=info.y, rib=info.z, h=0.0;
 float fine=1.0-smoothstep(.00010,.00026,px), mid=1.0-smoothstep(.0011,.0035,px), ribs=1.0-smoothstep(.0005,.0011,px);
 clothTint=vec3(1.0); clothInk=0.0;
 if(rib>.5){
  float r=abs(fract(q.x/.0032)-.5)*2.0; h+=.0007*smoothstep(.15,.85,r)*ribs; clothTint*=mix(.97,.84+.22*smoothstep(.1,.7,r),ribs);
 }else if(uKind<.5||uKind>2.5&&uKind<3.5){ // knit: columns of small loops
  float c=abs(fract(q.x/.0011)-.5)*2.0, l=sin(q.y/.0011*6.2832+c*2.4); h+=.00007*(c+.5*l)*fine;
  clothTint*=1.0+.035*(cFbm(q*55.0)-.5);
 }else if(uKind<1.5||uKind>3.5){ // twill
  float d=fract((q.x+q.y*1.7)/.0016); h+=.00008*abs(d-.5)*2.0*fine; float slub=cNoise(vec2(q.x*900.0,q.y*26.0));
  clothTint*=1.0+(uKind<1.5?.20:.05)*(slub-.5)*(1.0-smoothstep(.0003,.0014,px))+.08*(cFbm(q*vec2(60.0,14.0))-.5);
 }else{ // brushed fleece
  h+=.00012*(cNoise(q*1500.0)-.5)*fine; clothTint*=1.0+.05*(cFbm(q*40.0)-.5);
 }
 clothTint*=1.0+uHeather*.32*(cNoise(q*vec2(420.0,1500.0))-.5)*(1.0-smoothstep(.0002,.0008,px))+uHeather*.12*(cNoise(q*vec2(160.0,520.0))-.5);
 // seams: a narrow valley, the fabric puckering a little beside it, a turned edge next to it
 float wob=cNoise(q*170.0);
 h-=.0006*(1.0-smoothstep(.0,.0024,seam)); h+=.0004*(1.0-smoothstep(.003,.011,seam))*mid;
 h+=.00045*(wob-.5)*(1.0-smoothstep(.003,.016,seam))*mid; clothTint*=1.0-.32*(1.0-smoothstep(.0,.0018,seam));
 if(uWear>.5&&art.x>0.0){
  vec4 a=texture2D(uArt,art); h+=(a.g-.502)*.0034; clothInk=a.r; clothTint*=1.0-.5*max(0.0,.42-a.g);
  float w=(a.b-.502); clothTint*=1.0+uFade*w*3.2;
 }
 if(rib<.5){
  // a folded hem with its rows of stitching
  float fold=uStitch>1.5?.0125:.021; h+=.0007*(1.0-smoothstep(fold-.0012,fold+.0006,hem))*mid; clothTint*=1.0-.10*cLine(hem,fold,.0012);
  h+=.0005*(wob-.5)*(1.0-smoothstep(fold*.6,fold*1.5,hem))*mid;
  float run=q.x+q.y; float dash=smoothstep(.18,.3,abs(fract(run/.0032)-.5));
  float st=max(cLine(hem,fold-.0022,.00055),uStitch>1.5?0.0:cLine(hem,fold-.0082,.00055));
  
  st*=dash*(1.0-smoothstep(.0003,.0009,px)); float haze=(uStitch>1.5?.30:.05)*cLine(hem,fold-.0022,.0016)*smoothstep(.0003,.0009,px);
  h+=.00014*st; clothInk=max(clothInk,max(st,haze));
 }
 return h;
}
`;
export function createFabric({ THREE, look, g, colour, lift }) {
  const L = LOOK[look.fabric], u = { uKind: { value: KIND[look.fabric] }, uHeather: { value: 0 }, uThread: { value: new THREE.Color() }, uStitch: { value: look.fabric === 'denim' ? 2 : 1 }, uWear: { value: look.art ? 1 : 0 }, uArt: { value: null }, uFade: { value: 1 }, uLift: { value: lift } };
  let art = null;
  if (look.art) { art = clothArt(g, look.fabric); const t = new THREE.CanvasTexture(art.canvas); t.flipY = false; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; u.uArt.value = t; }
  const material = new THREE.MeshPhysicalMaterial({ roughness: L.rough, metalness: 0, sheen: L.sheen, sheenRoughness: L.sheenRough, specularIntensity: L.spec, side: THREE.DoubleSide });
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cuv;\nattribute vec4 cinfo;\nattribute float cshade;\nattribute vec2 cart;\nvarying vec2 vCart;\nvarying vec2 vCuv;\nvarying vec4 vCinfo;\nvarying float vCshade;\nuniform float uLift;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCuv = cuv; vCinfo = cinfo; vCshade = cshade; vCart = cart;')
      // all of it drawn as if a few millimetres nearer, so an edge never sinks into the skin and a
      // top stays over a bottom; its inside a little further back, so a fold pressed into another never shows through
      .replace('#include <project_vertex>', '#include <project_vertex>\n{ float cf = dot(normalize(normalMatrix * objectNormal), normalize(-mvPosition.xyz)); vec4 cq = projectionMatrix * vec4(mvPosition.xyz * (1.0 - (uLift - .014 * smoothstep(0.0, -.3, cf)) / max(length(mvPosition.xyz), .02)), 1.0); gl_Position.z = cq.z / cq.w * gl_Position.w; }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vCuv;\nvarying vec4 vCinfo;\nvarying float vCshade;\nvarying vec2 vCart;\n' + NOISE + SURFACE)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat cpx = length(fwidth(vCuv)) * .7;\nfloat clothH = clothHeight(vCuv, vCinfo, vCart, cpx);\ndiffuseColor.rgb *= clothTint; diffuseColor.rgb = mix(diffuseColor.rgb, uThread, clothInk);\ndiffuseColor.rgb *= gl_FrontFacing ? vCshade : .5 * vCshade;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (gl_FrontFacing) { vec2 dH = vec2(dFdx(clothH), dFdy(clothH)) * smoothstep(.12, .45, abs(dot(normalize(normal), normalize(vViewPosition)))); normal = clothBump(-vViewPosition, normal, dH, faceDirection); }');
  };
  material.customProgramCacheKey = () => 'ink-fabric';
  const set = (c) => { material.color.setHex(c.hex); u.uFade.value = c.fade ?? 1; const l = material.color.getHSL({}).l; material.sheenColor.copy(material.color).lerp(new THREE.Color(0xffffff), 0.5).multiplyScalar(l < 0.1 ? 0.5 : 1); u.uHeather.value = c.heather || 0; u.uThread.value.copy(material.color); if (look.fabric === 'denim') u.uThread.value.setHex(c.thread ?? 0xb98a4e); else u.uThread.value.multiplyScalar(l < 0.12 ? 1.6 : 0.82); };
  set(colour);
  // the cloth's depth alone, nearer still where it faces you and most where it turns away
  const mask = new THREE.ShaderMaterial({ side: THREE.DoubleSide, colorWrite: false, uniforms: { uLift: { value: lift + 0.004 } },
    vertexShader: 'uniform float uLift; void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; float cf = dot(normalize(normalMatrix * normal), normalize(-mvPosition.xyz)); vec4 cq = projectionMatrix * vec4(mvPosition.xyz * (1.0 - uLift * smoothstep(-.4, -.15, cf) * (1.0 + 2.2 * smoothstep(.5, .1, cf)) / max(length(mvPosition.xyz), .02)), 1.0); gl_Position.z = cq.z / cq.w * gl_Position.w; }', fragmentShader: 'void main(){ gl_FragColor = vec4(1.0); }' });
  return { material, mask, setColour: set, artAt: (v, x, y, pan) => { if (!art) return; const [dx, dy] = art.at[pan]; v[0] = (x + dx) * art.scale; v[1] = (y + dy) * art.scale; }, dispose: () => { if (u.uArt.value) u.uArt.value.dispose(); material.dispose(); mask.dispose(); } };
}
