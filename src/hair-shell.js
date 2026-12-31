// Short hair with some volume: a thin shell over the scalp, drawn from the body's own mesh. Each
// vertex moves out along its normal by how far it sits inside the hairline (the body's 'hair'
// attribute, from hair.js), so the shell grows from nothing at the hairline to its full depth on
// top. It always draws whatever geometry the body has (standing or posed), so it follows every
// shape and pose without a mesh of its own. Strands are shaded in the fragment shader.
import { hangStrands } from './bend.js';
export function createHairShell({ THREE, body }) {
  const U = { uThick: { value: 0.012 }, uHairCol: { value: new THREE.Color('#3b2a1f') } };
  const mat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.62, metalness: 0, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#3b2a1f'), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float hair;\nuniform float uThick;\nvarying float vHairS;\nvarying vec3 vPosS;\nvarying vec3 vNorS;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  vHairS = hair; vec3 nn = normalize(objectNormal);
  // full depth a little inside the hairline, more on top of the head than at the sides
  float th = uThick * smoothstep(-0.002, 0.016, hair) * (0.7 + 0.5 * max(0.0, nn.y));
  transformed += nn * th; vPosS = transformed; vNorS = nn;`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform vec3 uHairCol;
varying float vHairS;
varying vec3 vPosS;
varying vec3 vNorS;
float hsHash(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float hsNoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.0-2.0*f);
 return mix(mix(mix(hsHash(i),hsHash(i+vec3(1,0,0)),f.x),mix(hsHash(i+vec3(0,1,0)),hsHash(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(hsHash(i+vec3(0,0,1)),hsHash(i+vec3(1,0,1)),f.x),mix(hsHash(i+vec3(0,1,1)),hsHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float hsStrands;
// strands lie along the way the hair falls: forward on top, down at the sides and back
float hsField(vec3 p, vec3 n) {
  vec3 flow = mix(vec3(0.0, -1.0, -0.25), vec3(0.0, 0.25, 1.0), smoothstep(0.35, 0.9, n.y));
  flow = normalize(flow - n * dot(flow, n) + vec3(1e-4));
  vec3 across = normalize(cross(n, flow));
  float a = dot(p, flow), c = dot(p, across);
  return hsNoise(vec3(c * 2400.0, a * 140.0, 0.5)) * 0.55 + hsNoise(vec3(c * 5200.0, a * 300.0, 3.5)) * 0.3 + hsNoise(vec3(c * 600.0, a * 60.0, 7.5)) * 0.15;
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    // a ragged edge at the hairline, where the shell is thin and the painted hair below shows
    float edge = vHairS + (hsNoise(vPosS * 900.0) * 0.6 + hsNoise(vPosS * 260.0) * 0.4 - 0.5) * 0.004;
    if (edge < 0.0015) discard;
    hsStrands = hsField(vPosS, normalize(vNorS));
    float clump = hsNoise(vPosS * 160.0);
    diffuseColor.rgb = uHairCol * (0.55 + 0.75 * hsStrands) * (0.85 + 0.3 * clump);
  }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  {
    float hb = hsStrands * 0.00025;
    vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
    vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
    float det = dot(sx, r1) * faceDirection;
    vec3 grad = sign(det) * (dFdx(hb) * r1 + dFdy(hb) * r2);
    normal = normalize(abs(det) * normal - grad);
  }`);
  };
  const mesh = new THREE.Mesh(body.geometry, mat);
  // always the body's current geometry: the posed body is swapped in only while it draws
  Object.defineProperty(mesh, 'geometry', { get: () => body.geometry, set: () => {}, configurable: true });
  mesh.raycast = () => {}; mesh.visible = false; mesh.renderOrder = 1; mesh.userData.notBody = true;
  body.add(mesh);
  return {
    mesh,
    // would showing this style take a build (most of a second for long hair)?
    slow(style) { const key = body.geometry.userData[fkey]; return styles.includes(style) && !!key && !kept.has(key + '|' + style); },
    set(style, colour) {
      mesh.visible = style === 'crop' || style === 'medium' || style === 'long';
      U.uThick.value = style === 'crop' ? 0.012 : 0.0035; // under strands, only a thin dark base
      if (colour) { U.uHairCol.value.set(colour); mat.sheenColor.set(colour).lerp(new THREE.Color('#ffffff'), 0.35); }
    },
  };
}

// Medium and Long hair: strands from hair-strands.js over a thin base. Built on the rest body when
// the style is first shown or the head's shape changes; in a pose it follows the skull as one
// piece (the head barely bends), read from four skull vertices each time it draws. Long hair's
// ends follow the upper chest instead, blended by each vertex's follow weight. When the head
// moves against the chest (a bow, a tilt, a turn), that blend alone would squash the hair
// between the chin and the chest or stretch it thin down the back, so in a still pose each
// strand is laid again from its root keeping every segment's length (hangs, see bend.js).
export function createHairStrands({ THREE, body, build, skullMove, onChange = () => {}, field = 'hair', styles = ['medium', 'long'], moving = () => false }) {
  // moving(): a motion is playing, so the quick blend in the shader keeps up frame by frame
  const fkey = field + 'Key';
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x3b2a1f, roughness: 0.55, metalness: 0, sheen: 0.3, sheenRoughness: 0.4, sheenColor: new THREE.Color('#5a4535'), side: THREE.DoubleSide, vertexColors: true });
  // both sides of a ribbon light as the outside of the hair (three.js would light the back side
  // as if it faced into the head, which shows as dark spikes)
  const uRel = { value: new THREE.Matrix4() }, uBent = { value: 0 }, uCol = { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRel = uRel; sh.uniforms.uCol = uCol; sh.uniforms.uBent = uBent;
    // follow: 0 moves with the skull, 1 with the chest (uRel takes the skull's move to the chest's).
    // uCol: the neck's base and top, the head's middle, and the two radii (neck, jaw). Where a pose
    // brings a strand further into the neck or jaw than it sat at rest, it is pushed back out.
    sh.vertexShader = `attribute float follow; attribute vec3 bent;
uniform mat4 uRel; uniform vec3 uCol[4]; uniform float uBent;
vec4 capsule( vec3 p, vec3 a, vec3 b, float r ) {
  vec3 ab = b - a; float t = clamp( dot( p - a, ab ) / max( dot( ab, ab ), 1e-8 ), 0.0, 1.0 );
  vec3 d = p - ( a + ab * t ); float l = length( d );
  return vec4( l > 1e-6 ? d / l : vec3( 0.0, 0.0, 1.0 ), r - l );
}
vec4 inside( vec3 p, vec3 nb ) {
  vec4 n = capsule( p, nb, uCol[1], uCol[3].x ), j = capsule( p, uCol[1], uCol[2], uCol[3].y );
  return n.w > j.w ? n : j;
}
` + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize( mix( vec3( normal ), mat3( uRel ) * vec3( normal ), follow ) );')
      .replace('#include <begin_vertex>', `vec3 transformed = mix( vec3( position ), ( uRel * vec4( position, 1.0 ) ).xyz, follow );
if ( uBent > 0.5 ) transformed = bent;
else if ( follow > 0.0 ) {
  float was = max( inside( position, uCol[0] ).w, 0.0 );
  vec4 now = inside( transformed, ( uRel * vec4( uCol[0], 1.0 ) ).xyz );
  transformed += now.xyz * max( now.w - was, 0.0 );
}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;');
  };
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
  mesh.raycast = () => {}; mesh.visible = false; mesh.renderOrder = 2; mesh.userData.notBody = true; mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  body.add(mesh);
  let builtFor = null, anchors = null, restCopy = null, chest = null, chestRest = null, want = null, hang = null, bentFor = '';
  const mS = new THREE.Matrix4(), mC = new THREE.Matrix4();
  let timer = 0, tucked = false, near = null;
  const NEAR = 0.025, nkey = (x, y, z) => Math.floor(x / NEAR) + ',' + Math.floor(y / NEAR) + ',' + Math.floor(z / NEAR);
  const keyFor = () => body.geometry.userData[fkey] + '|' + want;
  // The last two builds are kept, so going back and forth between Medium and Long while choosing
  // is instant after the first time (long hair takes most of a second to grow). A shape change
  // makes a new key, so an old body's hair is never shown.
  const kept = new Map();
  function keep(k, e) {
    kept.delete(k); kept.set(k, e);
    while (kept.size > 2) { const [old, o] = kept.entries().next().value; kept.delete(old); if (o.g !== mesh.geometry) o.g.dispose(); }
  }
  function show(e) {
    hang = e.hang; uBent.value = 0; bentFor = '';
    if (mesh.geometry !== e.g && ![...kept.values()].some((o) => o.g === mesh.geometry)) mesh.geometry.dispose();
    mesh.geometry = e.g; mesh.userData.strands = e.strands;
    anchors = e.anchors; restCopy = e.restCopy; chest = e.chest; chestRest = e.chestRest;
    if (e.k) { uCol.value[0].fromArray(e.k.nb); uCol.value[1].fromArray(e.k.nt); uCol.value[2].fromArray(e.k.c); uCol.value[3].set(e.k.rn, e.k.rh, 0); }
    else uCol.value[3].set(0, 0, 0);
    near = e.near; mesh.visible = !tucked; onChange();
  }
  // Let every build go (geometry on the GPU and in memory, 20 MB or more for long hair) once no
  // strand style has been wanted for a while: kept builds otherwise stayed for as long as the page
  // was open after hair went to Bald, Short or None. The wait keeps a quick switch while choosing
  // instant; showing strands again after that grows them again, the same as the first time.
  const LET_GO_MS = 20000;
  let letGo = 0;
  function release() {
    letGo = 0; clearTimeout(timer); if (want) return;
    for (const o of kept.values()) if (o.g) o.g.dispose();
    kept.clear();
    if (mesh.geometry.attributes.position) { mesh.geometry.dispose(); mesh.geometry = new THREE.BufferGeometry(); }
    delete mesh.userData.strands; mesh.visible = false;
    builtFor = null; anchors = null; restCopy = null; chest = null; chestRest = null; hang = null; bentFor = ''; near = null; uBent.value = 0;
  }
  function rebuild() {
    const geo = body.geometry.userData.plain || body.geometry, key = geo.userData[fkey];
    if (!want || !key || keyFor() === builtFor || !geo.attributes[field]) return;
    const had = kept.get(keyFor());
    if (had) { builtFor = keyFor(); keep(builtFor, had); if (had.g) show(had); else mesh.visible = false; return; }
    const R = geo.attributes.rest ? geo.attributes.rest.array : geo.attributes.position.array;
    const s = build(R, geo.attributes.normal.array, geo.index.array, geo.attributes[field].array, want);
    builtFor = keyFor(); if (!s) { keep(builtFor, { g: null }); mesh.visible = false; return; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(s.position, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(s.normal, 3));
    const col = new Float32Array(s.shade.length * 3); for (let i = 0; i < s.shade.length; i++) col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = s.shade[i];
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('follow', new THREE.BufferAttribute(s.follow || new Float32Array(s.shade.length), 1));
    g.setIndex(new THREE.BufferAttribute(s.index, 1));
    const hg = s.follow && s.segs && s.collide ? { per: (s.segs + 1) * 2, strands: s.strands, rest: s.position, follow: s.follow, collide: s.collide } : null;
    if (hg) g.setAttribute('bent', new THREE.BufferAttribute(new Float32Array(s.position.length), 3));
    const grab = (list) => Float32Array.from(list.flatMap((v) => [R[v * 3], R[v * 3 + 1], R[v * 3 + 2]]));
    const ch = s.chest || null;
    // where the hair hangs, in cells, for telling whether it covers a spot on the body
    const nr = new Set(); for (let i = 0; i < s.position.length; i += 6) nr.add(nkey(s.position[i], s.position[i + 1], s.position[i + 2]));
    const e = { g, hang: hg, strands: s.strands, anchors: s.anchors, restCopy: grab(s.anchors), chest: ch, chestRest: ch ? grab(ch) : null, k: s.collide || null, near: nr };
    keep(builtFor, e); show(e);
  }
  mesh.onBeforeRender = () => {
    // in a pose the body's geometry is the posed one while it draws
    const geo = body.geometry;
    uRel.value.identity();
    if (!geo.attributes.rest || !anchors) { mesh.matrix.identity(); }
    else {
      const P = geo.attributes.position.array, grab = (list) => Float32Array.from(list.flatMap((v) => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]));
      mesh.matrix.fromArray(skullMove(restCopy, grab(anchors), [0, 1, 2, 3]));
      if (chest) { mC.fromArray(skullMove(chestRest, grab(chest), [0, 1, 2, 3])); uRel.value.copy(mS.copy(mesh.matrix).invert()).multiply(mC); }
    }
    // a still pose that moves the head against the chest: lay each strand again from its root
    const e = uRel.value.elements, moved = hang && e.some((x, i) => Math.abs(x - (i % 5 === 0 ? 1 : 0)) > 2e-3);
    if (!moved || moving()) { uBent.value = 0; bentFor = ''; }
    else {
      const k = e.map((x) => x.toFixed(5)).join(',');
      if (k !== bentFor) { const a = mesh.geometry.attributes.bent; hangStrands(hang, e, a.array); a.needsUpdate = true; bentFor = k; }
      uBent.value = 1;
    }
    mesh.matrixWorld.multiplyMatrices(body.matrixWorld, mesh.matrix);
  };
  return {
    mesh,
    // would showing this style take a build (most of a second for long hair)?
    slow(style) { const key = body.geometry.userData[fkey]; return styles.includes(style) && !!key && !kept.has(key + '|' + style); },
    set(style, colour) {
      want = styles.includes(style) ? style : null; mesh.visible = !!want && !!anchors && builtFor === keyFor() && !tucked;
      if (colour) { mat.color.set(colour); mat.sheenColor.set(colour).lerp(new THREE.Color('#ffffff'), 0.15); }
      if (want) { clearTimeout(letGo); letGo = 0; rebuild(); }
      else if (!letGo && (kept.size || anchors)) letGo = setTimeout(release, LET_GO_MS);
    },
    // a shape change: while a slider moves, wait until it settles (long hair takes a moment to grow)
    update() { if (!want) return; clearTimeout(timer); if (!anchors) rebuild(); else timer = setTimeout(rebuild, 250); },
    // does the hair hang over this spot (standing positions)? Each neighbouring cell counts.
    covers(pos) {
      if (!want || !near || !pos) return false;
      const g = pos.map((x) => Math.floor(x / NEAR));
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) if (near.has((g[0] + a) + ',' + (g[1] + b) + ',' + (g[2] + e))) return true;
      return false;
    },
    // moved aside while a tattoo under it is being worked on; returns whether that changed
    tuck(on) {
      on = !!on; if (on === tucked) return false;
      tucked = on; mesh.visible = !!want && !!anchors && builtFor === keyFor() && !tucked; onChange(); return true;
    },
    get tucked() { return tucked; },
    // for tests: how far the first root sits from each skull anchor, at rest and as last drawn
    probe(posed) {
      const g = mesh.geometry; if (!anchors || !g.attributes.position) return null;
      const a = g.attributes.position.array, root = new THREE.Vector3((a[0] + a[3]) / 2, (a[1] + a[4]) / 2, (a[2] + a[5]) / 2);
      const now = root.clone().applyMatrix4(mesh.matrix), P = posed ? posed.attributes.position.array : null;
      return anchors.map((v, i) => {
        const rest = new THREE.Vector3(restCopy[i * 3], restCopy[i * 3 + 1], restCopy[i * 3 + 2]).distanceTo(root);
        const drawn = P ? new THREE.Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]).distanceTo(now) : null;
        return [rest, drawn];
      });
    },
  };
}
