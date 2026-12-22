import { THREE, makeWorld, rgb } from './engine.js';
import { I, IMG } from './icons.js';
import { APPS } from './content.js';

const { Vector3, Vector2, Matrix4, Color, Shape, Path } = THREE;
let seed = 7; const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = (seed - 1) / 2147483646; return b === undefined ? r * a : a + r * (b - a); };
const TAU = Math.PI * 2;

/* ---------- helpers ---------- */
const smoothLoop = (pts, n = 10) => new THREE.CatmullRomCurve3(pts.map(p => new Vector3(p[0], p[1], 0)), true, 'centripetal').getPoints(pts.length * n);
const shapeOf = pts => { const s = new Shape(); pts.forEach((p, i) => i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)); return s; };
const ring = (pts, w) => {                       // a flat outline of constant width around a loop
  const v = [], n = pts.length;
  const nor = pts.map((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n], d = new Vector2(b.y - a.y, a.x - b.x).normalize(); return d; });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = pts[i], b = pts[j], na = nor[i], nb = nor[j]; const A = [a.x, a.y, 0], B = [b.x, b.y, 0], C = [a.x + na.x * w, a.y + na.y * w, 0], D = [b.x + nb.x * w, b.y + nb.y * w, 0]; v.push(...A, ...C, ...B, ...B, ...C, ...D); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
};
const rrect = (w, h, r, S = Shape) => { const s = new S(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
const uvRect = (g, w, h) => { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = p.getX(i) / w + .5; u[i * 2 + 1] = p.getY(i) / h + .5; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g; };
// a pointed Cairene arch: straight jambs, then two arcs meeting in a point
const archPts = (r, spring, top, n = 14) => { const p = []; p.push([-r, 0], [-r, spring]); for (let i = 1; i <= n; i++) { const t = i / n, a = t * 1.32; p.push([-r + (r * 1.62) * (1 - Math.cos(a * .95)) * .62 * (1 / (.62 * 1.62 * (1 - Math.cos(1.32 * .95)))), spring + top * Math.sin(t * Math.PI / 2) ** .92]); } const m = p.slice(0, -1).reverse().map(q => [-q[0], q[1]]); return [...p, ...m].map(q => new Vector2(q[0], q[1])); };
const flat = hex => { const c = rgb(hex), t = new THREE.DataTexture(new Uint8Array([c.x * 255, c.y * 255, c.z * 255, 255]), 1, 1); t.needsUpdate = true; return t; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t; };
const TEXFRAG = 'vec4 t=texture2D(uMap,vUv); c=t.rgb; s=t.rgb; a=t.a; if(a<.02)discard;';
const text = (W, str, size, color, font, o = {}) => {
  const m = document.createElement('canvas').getContext('2d'), f = `${font} `.replace('SIZE', '160px'); m.font = f; const w = Math.ceil(m.measureText(str).width) + 40, h = 230;
  const map = canvasTex(w, h, (c) => { c.font = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(str, w / 2, h / 2 + 8); });
  return new THREE.Mesh(new THREE.PlaneGeometry(size * w / 160, size * h / 160), W.mat({ flat: true, transparent: true, uniforms: { uMap: { value: map } }, head: 'uniform sampler2D uMap;', frag: 'vec4 t=texture2D(uMap,vUv); c=t.rgb/max(t.a,.01); s=c; a=t.a*' + (o.alpha || '1.') + ';', noWire: true, side: THREE.DoubleSide, ...o }));
};
const inst = (W, geo, mat, n, fn) => { const m = new THREE.InstancedMesh(geo, mat, n), d = new THREE.Object3D(), c = new Color(); for (let i = 0; i < n; i++) { d.position.set(0, 0, 0); d.rotation.set(0, 0, 0); d.scale.set(1, 1, 1); c.setRGB(1, 1, 1); fn(d, i, c); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c); } m.frustumCulled = false; W.scene.add(m); return m; };
const setC = (c, h) => { const v = rgb(h); c.setRGB(v.x, v.y, v.z, THREE.LinearSRGBColorSpace); };

// The thing worth finding: one small pair of his glasses, hidden in every world.
function hideGlasses(W, x, y, z, s = 1, rx = 0, ry = 0, rz = 0, color = '#0b0b10') {
  const g = new THREE.Group(), m = W.mat({ color, shade: color, noWire: true, frag: 'glow+=vec3(.55)*pow(max(0.,dot(N,normalize(vec3(.2,.8,.7)))),12.);' });
  const lens = smoothLoop([[-.62, .1], [-.5, .42], [0, .48], [.52, .42], [.62, .12], [.45, -.3], [.05, -.46], [-.42, -.34]], 5).map(p => new Vector3(p.x, p.y, 0));
  for (const k of [-1, 1]) {
    const c = new THREE.CatmullRomCurve3(lens.map(p => new Vector3(p.x * k, p.y, 0)), true); W.add(new THREE.TubeGeometry(c, 40, .1, 6, true), m, k * .8, 0, 0, g);
    W.add(new THREE.ShapeGeometry(shapeOf(lens.map(p => new Vector2(p.x * k, p.y)))), W.mat({ color: '#2f45ff', flat: true, side: THREE.DoubleSide, noWire: true, frag: 'c=mix(uC,vec3(.75,.85,1.),smoothstep(-.5,.5,vL.y+vL.x*.4)); c+=.35*smoothstep(.95,1.,sin(uT*1.7+vL.x*2.));' }), k * .8, 0, 0, g);
    const arm = W.add(new THREE.BoxGeometry(.08, .13, 1.5), m, k * 1.44, .2, -.75, g); arm.rotation.y = k * .04;
  }
  W.add(new THREE.BoxGeometry(.3, .1, .1), m, 0, .2, 0, g);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1.9, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false })); g.add(hit);
  g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.set(rx, ry, rz); W.scene.add(g); g.userData.glasses = true; hit.userData.glasses = true;
  W.picks.push(hit); W.glasses = g; g.userData.base = [x, y, z]; return g;
}

/* ================= 0 · the face ================= */
function face(tex) {
  const W = makeWorld({ key: 'face', W: 6, sky: ['#2f45ff', '#2f45ff', '#2438e6'], sun: [.3, .5, .8], fog: [900, 999], rest: { x: 0, y: 0, z: -7, sx: .3, syw: 0 }, restTall: { z: -6, x: .9, sy: .2 },
    ramps: [['#150a2e', '#ff5a36', '#ffe3b8', .0], ['#02231f', '#00b27a', '#eafff0', .0], ['#1a1a1a', '#ffd400', '#fffbe0', .0]],
    skyFrag: 'float q=length(d.xy/max(.2,-d.z)-vec2(0.,-.02)); float w=fract(q*3.2-uT*.045); c+=vec3(.05,.07,.1)*smoothstep(.0,.04,w)*smoothstep(1.,.2,w)*smoothstep(1.6,.2,q);' });
  const S = 16, Z = -31, px = S / 1254, X = x => (x - 627) * px, Y = y => (627 - y) * px;
  const rig = new THREE.Group(); rig.position.set(0, -.6, Z); W.scene.add(rig); W.rig = rig;
  const inv = { value: new Matrix4() };
  // backdrop recolours each lap, while he stays himself
  const LAP = [['#2f45ff', '#2438e6', '#6d80ff'], ['#dd3a1e', '#c22a12', '#ff7a4f'], ['#007a58', '#006548', '#22b186'], ['#ffc800', '#f2a900', '#ffe066']].map(a => a.map(rgb));
  const disc = W.mat({ color: '#6d80ff', flat: true, frag: 'float r=length(vL.xy)/8.4; c=mix(uC*1.08,uC*.82,smoothstep(.0,1.05,length(vL.xy-vec2(-2.,3.))/10.)); ' });
  W.add(new THREE.CircleGeometry(8.4, 96), disc, 0, 0, -1.2, rig);
  const name = text(W, 'الشوّاف', 15, '#ffffff', '400 SIZE Lalezar', { alpha: '.15' });
  name.position.set(1, 5, -7); name.renderOrder = 1; rig.add(name);
  const clip = { head: 'uniform sampler2D uMap; varying vec3 vR;', vhead: 'uniform mat4 uInv; varying vec3 vR;', vertW: 'vR=(uInv*w).xyz;' };
  const fragMo = 'vec4 t=texture2D(uMap,vUv); c=t.rgb/max(t.a,.01); s=c; a=t.a; float cr=length(vR.xy); if(vR.y<-.3) a*=1.-smoothstep(7.94,8.0,cr); if(a<.01)discard;';
  const body = W.add(new THREE.PlaneGeometry(S, S), W.mat({ flat: true, transparent: true, noWire: true, uniforms: { uMap: { value: tex.body }, uInv: inv }, ...clip, frag: fragMo }), 0, 0, 0, rig); body.renderOrder = 3;
  const aw = .3517 * S, ah = aw * 580 / 441, piv = [.204, .888], arm = new THREE.Group();
  arm.position.set(-S / 2 + .0997 * S + piv[0] * aw, S / 2 - .311 * S - piv[1] * ah, .02); rig.add(arm);
  const armM = W.add(new THREE.PlaneGeometry(aw, ah), W.mat({ flat: true, transparent: true, noWire: true, uniforms: { uMap: { value: tex.arm }, uInv: inv }, ...clip, frag: fragMo }), (.5 - piv[0]) * aw, (piv[1] - .5) * ah, 0, arm); armM.renderOrder = 4;
  const hit = new THREE.Mesh(new THREE.CircleGeometry(6.5, 20), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })); hit.position.set(.6, .4, .02); hit.userData.mo = true; rig.add(hit); W.picks.push(hit);

  const L = [[700, 284], [722, 278], [750, 279], [780, 287], [806, 300], [822, 315], [827, 334], [822, 352], [808, 373], [794, 387], [776, 397], [758, 398], [735, 395], [712, 385], [698, 372], [689, 350], [686, 328], [689, 303]];
  const L2 = [[906, 338], [922, 330], [945, 329], [975, 335], [1002, 347], [1017, 362], [1021, 380], [1015, 400], [1004, 421], [988, 437], [965, 443], [940, 440], [917, 428], [902, 412], [894, 390], [892, 370], [896, 352]];
  const cx = 756.5, cy = 338, pts = smoothLoop(L.map(p => [(p[0] - cx) * px * 1.03, -(p[1] - cy) * px * 1.03])).map(p => new Vector2(p.x, p.y));
  const ink = W.mat({ color: '#08080c', flat: true, noWire: true });
  W.setPortal(new THREE.ShapeGeometry(shapeOf(pts)), { x: X(cx), y: Y(cy) - .6, z: Z + .06, w: 70.5 * px * 1.03, h: 60 * px * 1.03, dm: 1.9, glass: 1 }); W.portal.mesh.renderOrder = 5;
  const rm = W.add(ring(pts, .075), ink, X(cx), Y(cy), .065, rig); rm.renderOrder = 6;
  // the other lens looks somewhere else entirely
  const c2 = [956.5, 386], p2 = smoothLoop(L2.map(p => [(p[0] - c2[0]) * px * 1.03, -(p[1] - c2[1]) * px * 1.03])).map(p => new Vector2(p.x, p.y));
  W.lens2 = { value: null };
  const m2 = W.add(uvRect(new THREE.ShapeGeometry(shapeOf(p2)), 1.9, 1.9), W.mat({ flat: true, noWire: true, uniforms: { uMap: W.lens2 }, head: 'uniform sampler2D uMap;', frag: 'c=texture2D(uMap,vUv).rgb; c=mix(c,c*vec3(.72,.76,.9),.6*smoothstep(.2,1.,vUv.y)); float e=smoothstep(.0,.02,abs(vUv.x*.8+vUv.y*.45-.62)-.045); c+=.16*(1.-e); s=c;' }), X(c2[0]), Y(c2[1]), .06, rig);
  m2.renderOrder = 5; m2.userData.jump = 4; W.picks.push(m2); const r2 = W.add(ring(p2, .06), ink, X(c2[0]), Y(c2[1]), .065, rig); r2.renderOrder = 6;
  hideGlasses(W, 8.9, -6.6, Z - 2.4, .8, 0, -.5, -.6);
  W.portal.mesh.position.set(X(cx), Y(cy) - .6, Z + .06);
  let wave = -9; W.wave = t => { wave = t; }; W.talk = 0;
  W.layout = v => { name.scale.setScalar(v.tall ? .5 : 1); name.position.y = v.tall ? 9.8 : 5; W.glasses.position.set(v.tall ? 6.3 : 8.9, v.tall ? 6.7 : -6.6, Z - 2.4); W.glasses.scale.setScalar(v.tall ? .62 : .8); };
  W.tint = v => { const l = LAP[v]; W.u.uSky0.value.copy(l[0]); W.u.uSky1.value.copy(l[0]); W.u.uSky2.value.copy(l[1]); disc.uniforms.uC.value.copy(l[2]); };
  let auto = 0;
  W.update = (t, dt, i) => {
    if (t - auto > 9) { auto = t; wave = t; }
    const a = t - wave, w = a < 2.4 ? Math.sin(a * 9) * .16 * Math.min(1, a * 3) * Math.min(1, (2.4 - a) * 2) - .04 : 0; arm.rotation.z = w + Math.sin(t * 1.1) * .025;
    inv.value.copy(rig.matrixWorld).invert();
        name.scale.y = name.scale.x * (1 + .012 * Math.sin(t * 1.3));
    W.glasses.rotation.z = -.6 + Math.sin(t * 1.4) * .12;
  };
  W.thumbFlat = flat('#ff8a4c'); return W;
}

/* ================= 1 · Cairo ================= */
function cairo() {
  const W = makeWorld({ key: 'cairo', W: 5, sky: ['#ffb35c', '#ff7a45', '#b8326b'], sun: [-.35, .45, -.35], fog: [60, 250], rest: { x: 0, y: 1.5, z: -10, pitch: -.02, sx: .34 }, restTall: { z: -7, y: 0, sy: .3 },
    skyFrag: 'c=mix(c,vec3(1.,.55,.25),.35*exp(-18.*d.y*d.y));',
    ramps: [['#050a24', '#1f3f8f', '#ffd98a', .93], ['#1c0b2b', '#c2286f', '#ffd9c2', .9], ['#04211c', '#138a72', '#f7ffd9', .9]] });
  const gy = -12, S = W.scene;
  W.add(new THREE.CircleGeometry(38, 90), W.mat({ color: '#ffe7a8', flat: true, nofog: true, frag: 'c=mix(vec3(1.,.93,.7),vec3(1.,.72,.38),smoothstep(-34.,30.,-vL.y));' }), 6, 16, -330);
  const stone = W.mat({ color: '#ffb469', shade: '#8c2f5a', side: THREE.DoubleSide, frag: 'float r=fract(vW.y*.5); c*=.94+.06*step(.12,r);' });
  for (const [x, z, h] of [[-42, -235, 42], [34, -262, 52], [82, -240, 26], [-92, -262, 34]]) { const p = W.add(new THREE.ConeGeometry(h * .92, h, 4, 1), stone, x, gy + h / 2 - 2, z); p.rotation.y = Math.PI / 4 + .12; }
  // the Nile
  W.add(new THREE.PlaneGeometry(700, 58).rotateX(-Math.PI / 2), W.mat({ color: '#ff9a5a', flat: true, frag: 'float b=vn(vec2(vW.x*.12,vW.z*1.1+uT*.5)); c=mix(vec3(.62,.2,.42),vec3(1.,.64,.36),smoothstep(.38,.62,b+exp(-pow((vW.x-6.)*.035,2.))*.3-.06)); c=mix(c,vec3(1.,.93,.7),step(.66,b+exp(-pow((vW.x-6.)*.06,2.))*.22)); fogk=.4;' }), 0, gy + .1, -172);
  W.add(new THREE.PlaneGeometry(700, 170).rotateX(-Math.PI / 2), W.mat({ color: '#a13c5e', shade: '#7a2752' }), 0, gy, -85);
  // the city: every window is computed, and a tap sends the lights outwards
  W.pulse = { value: new THREE.Vector4(0, 0, 0, -99) };
  const wall = W.mat({ color: '#ffffff', shade: '#6b2a58', uniforms: { uP: W.pulse }, head: 'uniform vec4 uP;', frag: `
    s=vC*vec3(.46,.2,.42); vec2 g=abs(N.z)>.5?vW.xy:vec2(vW.z,vW.y);
    if(abs(N.y)<.5){ vec2 cs=vec2(1.5,1.9); vec2 id=floor(g/cs), q=fract(g/cs)-.5; float aa=fwidth(g.x)*.9;
      float wn=(1.-smoothstep(.2-aa,.2+aa,abs(q.x)))*(1.-smoothstep(.28-aa,.28+aa,abs(q.y-.02)));
      float r=h21(id+floor(vW.z*.13)*7.); float wave=distance(vW.xz,uP.xy)-(uT-uP.w)*26.; float on=step(.7,r+.02*sin(uT*.7+r*60.)); float hitk=smoothstep(3.,0.,abs(wave))*step(uT-uP.w,7.); on=max(on,hitk);
      c=mix(c,c*vec3(.38,.2,.34),wn*.85); s=mix(s,s*.55,wn); glow+=wn*on*(vec3(1.,.78,.4)*(.75+hitk)-c*.4);
      float ac=step(.86,h21(id+3.7))*step(abs(q.x-.12),.16)*step(abs(q.y+.38),.07); c=mix(c,vec3(1.,.9,.8),ac); }
    else { c*=1.06; }
    float ao=smoothstep(${gy.toFixed(1)},${(gy + 9).toFixed(1)},vW.y); c*=mix(.62,1.,ao); s*=mix(.7,1.,ao);` });
  const tones = ['#ff9d62', '#f7845a', '#ffb87d', '#e8705c', '#ffc794', '#d9604f', '#f9a27a'], roofs = [];
  const B = []; for (let i = 0; i < 300; i++) { const z = -14 - rnd(1) ** .8 * 122, side = rnd() < .5 ? -1 : 1, lane = 4.6 + Math.max(0, 52 + z) * .1; const x = side * (lane + rnd(1) ** 1.3 * (26 + -z * .75)); const near = -z < 36, h = near ? rnd(3, 7.5) + Math.min(6, Math.abs(x) * .3) : rnd(5, 13) + (Math.abs(x) > 20 ? rnd(8) : 0); B.push([x, z, rnd(3.4, 7), h, rnd(3.4, 7)]); }
  // a few low roofs down the middle so there is always something to skim over
  for (let i = 0; i < 26; i++) B.push([rnd(-9, 9), -26 - i * 3.6, rnd(3.5, 6), rnd(2.5, 5.2), rnd(3, 4.4)]);
  const bx = new THREE.BoxGeometry(1, 1, 1);
  const city = inst(W, bx, wall, B.length, (d, i, c) => { const [x, z, w, h, dp] = B[i]; d.position.set(x, gy + h / 2, z); d.scale.set(w, h, dp); setC(c, tones[i % tones.length]); roofs.push([x, gy + h, z, w, dp]); }); city.userData.city = true; W.picks.push(city);
  const plain = W.mat({ color: '#ffffff', shade: '#ffffff', frag: 's=vC*vec3(.46,.22,.42);' });
  const R1 = roofs.filter(() => rnd() < .8);
  inst(W, bx, plain, R1.length, (d, i, c) => { const r = R1[i]; d.position.set(r[0] + rnd(-.25, .25) * r[3], r[1] + .55, r[2] + rnd(-.25, .25) * r[4]); d.scale.set(rnd(.9, 1.8), 1.1, rnd(.9, 1.6)); setC(c, tones[(i * 3) % 7]); });
  const dish = new THREE.SphereGeometry(.62, 14, 6, 0, TAU, 0, 1.05); dish.rotateX(-1.1);
  inst(W, dish, W.mat({ color: '#fff0dc', shade: '#a8587a', side: THREE.DoubleSide }), 240, (d, i) => { const r = R1[i % R1.length]; d.position.set(r[0] + rnd(-.42, .42) * r[3], r[1] + .75, r[2] + rnd(.1, .45) * r[4]); d.rotation.set(0, rnd(-.4, .2), 0); d.scale.setScalar(rnd(.7, 1.15)); });
  inst(W, new THREE.CylinderGeometry(.5, .5, 1.3, 14), W.mat({ color: '#ffe9d0', shade: '#a8587a' }), 90, (d, i) => { const r = R1[(i * 5) % R1.length]; d.position.set(r[0] - .28 * r[3], r[1] + .65, r[2] - .1 * r[4]); });
  // mosque
  const pale = W.mat({ color: '#ffe2b8', shade: '#a14a6c', frag: 'float r=step(.5,fract(vW.y*.8)); c=mix(c,vec3(.95,.55,.38),r*.55); s*=mix(1.,.86,r);' }), domeM = W.mat({ color: '#ffd9a0', shade: '#8c3a66', frag: 'float a=atan(vL.x,vL.z); c*=.9+.1*smoothstep(-.2,.2,sin(a*18.+vL.y*3.)); ' });
  const mosque = new THREE.Group(); mosque.position.set(17, gy, -58); S.add(mosque);
  W.add(new THREE.BoxGeometry(12, 11, 10), pale, 0, 5.5, 0, mosque); W.add(new THREE.CylinderGeometry(3.7, 3.7, 2.4, 24), pale, 0, 12, 0, mosque);
  W.add(new THREE.LatheGeometry([[3.8, 0], [4.15, 1.2], [3.9, 2.8], [2.8, 4.6], [1.2, 6], [0, 6.8]].map(p => new Vector2(...p)), 36), domeM, 0, 13.1, 0, mosque); W.add(new THREE.CylinderGeometry(.06, .06, 2.4), pale, 0, 20.6, 0, mosque); W.add(new THREE.TorusGeometry(.5, .1, 6, 20, 4.6), pale, 0, 22, 0, mosque).rotation.z = 1.9;
  for (const [mx, mz, h] of [[-7.4, 3, 1], [7.4, -2, 1.16]]) { const g = new THREE.Group(); g.position.set(mx, 0, mz); g.scale.y = h; mosque.add(g); W.add(new THREE.BoxGeometry(2.1, 14, 2.1), pale, 0, 7, 0, g); W.add(new THREE.CylinderGeometry(1.75, 1.3, .8, 8), pale, 0, 14.3, 0, g); W.add(new THREE.CylinderGeometry(.85, .85, 5.6, 8), pale, 0, 17.4, 0, g); W.add(new THREE.CylinderGeometry(1.3, .9, .6, 8), pale, 0, 20.3, 0, g); W.add(new THREE.CylinderGeometry(.45, .45, 1.8, 8), pale, 0, 21.4, 0, g); W.add(new THREE.SphereGeometry(.75, 14, 10), pale, 0, 22.8, 0, g); W.add(new THREE.ConeGeometry(.16, 1.4, 6), pale, 0, 24, 0, g); }
  // Cairo Tower
  const tw = new THREE.Group(); tw.position.set(-30, gy, -118); S.add(tw);
  W.add(new THREE.LatheGeometry([[2.7, 0], [2.1, 12], [1.9, 30], [2.2, 36], [3.5, 40], [3.5, 41], [2.4, 41.4], [2.2, 44], [.5, 44.4], [.22, 52], [0, 54]].map(p => new Vector2(...p)), 28), W.mat({ color: '#ffd2a0', shade: '#93406a', frag: 'float a=atan(vL.x,vL.z)*2.55; float y=vL.y*.42; vec2 q=abs(fract(vec2(a+y,a-y))-.5); float h=smoothstep(.2,.26,min(q.x,q.y))*step(vL.y,37.); c=mix(c,vec3(.5,.18,.36),h*.7); s=mix(s,vec3(.35,.12,.32),h*.7);' }), 0, 0, 0, tw);
  // the building with the open window
  const hero = new THREE.Group(); hero.position.set(0, 0, -62); S.add(hero);
  const hw = 9.5, hh = 21, fc = new Shape([[-hw / 2, gy], [hw / 2, gy], [hw / 2, gy + hh], [-hw / 2, gy + hh]].map(p => new Vector2(...p))), ap = archPts(1.5, 2.9, 1.9);
  const wy = 1.2, hole = new Path(ap.map(p => new Vector2(p.x, p.y + wy - 2.4))); fc.holes.push(hole);
  const hf = W.mat({ color: '#ffc58a', shade: '#8f3a60', head: '', frag: `vec2 g=vL.xy; vec2 cs=vec2(3.1,3.55); vec2 id=floor((g+vec2(1.55,${(2.8 - wy).toFixed(2)}))/cs), q=fract((g+vec2(1.55,${(2.8 - wy).toFixed(2)}))/cs)-.5; bool ctr=abs(id.x)<.5&&g.y>${(wy - 3).toFixed(1)}&&g.y<${(wy + 3.4).toFixed(1)};
    if(N.z>.5&&!ctr&&g.y<${(gy + hh - 1.6).toFixed(1)}){ float ar=q.y>.12?length(vec2(q.x,(q.y-.12)*.95)):abs(q.x); float w=(1.-smoothstep(.26,.275,ar))*step(-.32,q.y); float lat=step(.5,fract((q.x+q.y)*9.))*.5+step(.5,fract((q.x-q.y)*9.))*.5; c=mix(c,vec3(.5,.17,.33)+lat*vec3(.16,.06,.05),w); s=mix(s,vec3(.34,.1,.28),w); float o=step(.62,h21(id+9.)); glow+=w*o*vec3(.6,.38,.12)*(1.-lat*.6); }
    float bd=step(.88,fract(g.y/3.55)); c*=1.-.1*bd;` });
  W.add(new THREE.ExtrudeGeometry(fc, { depth: 6, bevelEnabled: false }), hf, 0, 0, -6, hero);
  W.add(new THREE.BoxGeometry(hw + 1, .7, 7), pale, 0, gy + hh + .3, -3, hero);
  const trim = W.add(ring(ap.map(p => new Vector2(p.x, p.y)).reverse(), .34), W.mat({ color: '#fff1d8', shade: '#c97a86', side: THREE.DoubleSide, flat: true }), 0, wy - 2.4, .05, hero);
  W.add(new THREE.BoxGeometry(4.6, .28, 1.6), pale, 0, wy - 2.55, .8, hero);
  inst(W, new THREE.CylinderGeometry(.05, .05, 1, 6), W.mat({ color: '#5a1f42', shade: '#3a1233' }), 15, (d, i) => d.position.set(-2.1 + i * .3, wy - 1.95, -62 + 1.5)); W.add(new THREE.BoxGeometry(4.6, .1, .1), W.mat({ color: '#5a1f42', shade: '#3a1233' }), 0, wy - 1.42, 1.5, hero);
  const pg = new THREE.ShapeGeometry(shapeOf(ap.map(p => new Vector2(p.x, p.y - 2.4)))); W.setPortal(pg, { x: 0, y: wy, z: -62.1, w: 1.5, h: 2.4, dm: 1.5 });
  // washing line, feluccas, pigeons, kites
  const cloth = ['#ffffff', '#2f45ff', '#ffe066', '#ff4b6e', '#ffffff', '#38b6a5'];
  inst(W, new THREE.PlaneGeometry(.85, 1.15, 4, 4), W.mat({ color: '#fff', shade: '#d9a0b8', side: THREE.DoubleSide, vert: 'p.z+=sin(uT*2.+p.x*3.+instanceMatrix[3][0]*2.)*.14*(.6-p.y);', frag: 's=vC*vec3(.75,.5,.68);' }), 6, (d, i, c) => { d.position.set(-9.2 + i * 1.05, -2.7 - Math.sin((i + .5) / 6 * Math.PI) * .28, -31); setC(c, cloth[i]); });
  W.add(new THREE.CylinderGeometry(.025, .025, 7.4), W.mat({ color: '#4a1838' }), -6.6, -2.15, -31).rotation.z = Math.PI / 2;
  const sail = new Shape(); sail.moveTo(0, 0); sail.quadraticCurveTo(3.4, 4, 1.2, 12); sail.quadraticCurveTo(-2.5, 6, -5, 1); sail.lineTo(0, 0); const boats = [];
  for (const [x, z, k] of [[-24, -158, 1], [38, -170, 1.2], [-70, -180, 1.3]]) { const g = new THREE.Group(); g.position.set(x, gy + .5, z); g.scale.setScalar(k); S.add(g); W.add(new THREE.ShapeGeometry(sail), W.mat({ color: '#fff3df', flat: true, side: THREE.DoubleSide }), 0, 1, 0, g); const h = W.add(new THREE.SphereGeometry(1, 12, 6, 0, TAU, Math.PI / 2, Math.PI / 2), W.mat({ color: '#7a2450', shade: '#4a1540' }), -1, 1, 0, g); h.scale.set(5, 1.1, 1.4); boats.push(g); }
  const bird = new THREE.BufferGeometry(); bird.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .42, 0, 0, -.1, .95, .3, -.22, 0, 0, .42, -.95, .3, -.22, 0, 0, -.1], 3)); bird.computeVertexNormals(); const F = [...Array(46)].map(() => [rnd(5, 11), rnd(TAU), rnd(-2, 2), rnd(.8, 1.2)]);
  const flock = inst(W, bird, W.mat({ color: '#fff4e4', shade: '#fff4e4', flat: true, side: THREE.DoubleSide, vert: 'p.y*=sin(uT*11.+instanceMatrix[3][1]*9.)*1.6;' }), 46, () => {}), dm = new THREE.Object3D();
  for (const [x, y, z, c] of [[-7.5, 9.5, -48, '#2f45ff'], [21, 19, -92, '#ffe066']]) { const k = W.add(new THREE.CircleGeometry(1.5, 6), W.mat({ color: c, flat: true, side: THREE.DoubleSide, frag: 'if(abs(sin(atan(vL.y,vL.x)*3.))<.12)c=vec3(1.);' }), x, y, z); k.userData.k = [x, y]; (W.kites ||= []).push(k); }
  { const r = roofs.filter(q => q[2] < -34 && q[2] > -58 && q[0] > 5 && q[0] < 14).sort((a, b) => b[1] - a[1])[0] || roofs[0]; hideGlasses(W, r[0], r[1] + .32, r[2] + r[4] * .32, .6, -.25, -.4, .1); }
  W.tap = (p, t) => { W.pulse.value.set(p.x, p.z, 0, t); };
  W.update = t => { boats.forEach((b, i) => { b.position.x += Math.sin(t * .1 + i) * .01; b.rotation.z = Math.sin(t * .8 + i) * .03; });
    F.forEach((f, i) => { const a = f[1] + t * .55 * f[3], cx = 13 + Math.sin(t * .13) * 6; dm.position.set(cx + Math.cos(a) * f[0], 13 + f[2] + Math.sin(a * 2) * 1.2, -66 + Math.sin(a) * f[0]); dm.rotation.set(0, -a, .35); dm.scale.setScalar(.62); dm.updateMatrix(); flock.setMatrixAt(i, dm.matrix); }); flock.instanceMatrix.needsUpdate = true;
    W.kites.forEach((k, i) => { k.position.x = k.userData.k[0] + Math.sin(t * .7 + i) * 1.4; k.position.y = k.userData.k[1] + Math.cos(t * .9 + i * 2) * 1; k.rotation.z = Math.sin(t * .8 + i) * .4; }); };
  W.thumbFlat = flat('#2bb3b1'); return W;
}

/* ================= 2 · the desert ================= */
const DN = (x, z) => { const a = Math.sin(x * .045 + z * .02) * 3.2 + Math.sin(x * .021 - z * .037 + 1.7) * 4.4; const r = 1 - Math.abs(Math.sin(x * .03 + z * .055 + Math.sin(z * .03) * 1.3)); const cl = Math.exp(-((x / 13) ** 2)); return (a * .7 + r * r * 5.5) * (1 - cl * .85) - 1 - cl * 1.2; };
function desert() {
  const W = makeWorld({ key: 'desert', W: 5, sky: ['#ffe9b0', '#7fd6cf', '#0e8f9c'], sun: [-.62, .5, .35], fog: [80, 330], rest: { x: 0, y: .8, z: -9, sx: .32 }, restTall: { z: -7, sy: .3 },
    ramps: [['#0a0630', '#6a3fd0', '#ffd0e4', .92], ['#2b0a0a', '#e2512c', '#fff0c8', .9], ['#08222b', '#3e9fb0', '#ffffff', .9]] });
  const gy = -6, S = W.scene, geo = new THREE.PlaneGeometry(420, 340, 210, 210).rotateX(-Math.PI / 2); geo.translate(0, 0, -168); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, gy + DN(p.getX(i), p.getZ(i))); geo.computeVertexNormals();
  const sand = W.add(geo, W.mat({ color: '#ffd36b', shade: '#e07a3c', frag: 'float r=sin((vW.x*.7+vW.z*1.6+vn(vW.xz*.25)*5.)*1.6); float nr=smoothstep(70.,10.,-vW.z); c*=1.+.05*r*nr; s*=1.+.04*r*nr; N=normalize(N+vec3(r*.05*nr,0.,0.));', post: 'c=mix(c,vec3(1.,.93,.7),.35*smoothstep(.75,1.,d));' }), 0, 0, 0);
  W.add(new THREE.CircleGeometry(13, 60), W.mat({ color: '#fffbe8', flat: true, nofog: true }), -74, 74, -330);
  const apps = [['Sellup', '#ff4b6e', -8, -47, -.24], ['Hakeem', '#1fa2ff', 17, -56, .2], ['Gitex', '#7b3ff2', -15.5, -64, -.18], ['Abshar', '#0b8a4a', 9.2, -39, .24, 1.12], ['Humenz', '#ff8a1f', -24, -82, -.14], ['Arafat', '#13203f', 25, -80, .15], ['Dorak', '#e7b400', -6.5, -88, -.05]];
  const bodyM = W.mat({ color: '#2a2433', shade: '#120d1d', frag: 'glow+=vec3(.25)*pow(max(0.,1.-abs(dot(N,vec3(0.,0.,1.)))),3.);' });
  W.phones = [];
  const phone = (n, col, x, z, ry, k = 1) => {
    const g = new THREE.Group(), w = 5 * k, h = 10.4 * k; g.position.set(x, gy + DN(x, z) + h * .36, z); g.rotation.set(-.06, -ry, ry * .35); S.add(g);
    const bg = new THREE.ExtrudeGeometry(rrect(w, h, .8 * k), { depth: .5 * k, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 3, curveSegments: 8 }); W.add(bg, bodyM, 0, 0, -.6 * k, g);
    const map = canvasTex(480, 1000, (c, a, b) => { c.fillStyle = '#fffaf0'; c.fillRect(0, 0, a, b); c.fillStyle = col; c.fillRect(0, 0, a, 430); c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(400, 90, 190, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '400 116px Lalezar'; c.textAlign = 'center'; c.fillText(n, a / 2, 270); c.fillStyle = 'rgba(255,255,255,.9)'; c.font = '600 32px Alexandria'; for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#efe6d3' : col; c.globalAlpha = i % 2 ? 1 : .9; c.beginPath(); c.roundRect(40, 480 + i * 128, 92, 92, 26); c.fill(); c.globalAlpha = 1; c.fillStyle = '#d9ccb4'; c.beginPath(); c.roundRect(160, 496 + i * 128, 270 - i * 30, 22, 11); c.fill(); c.fillStyle = '#ebe1cc'; c.beginPath(); c.roundRect(160, 536 + i * 128, 180 + i * 16, 18, 9); c.fill(); } });
    const on = { value: 1 }, scr = W.add(uvRect(new THREE.ShapeGeometry(rrect(w * .93, h * .965, .66 * k)), w * .93, h * .965), W.mat({ flat: true, noWire: true, uniforms: { uMap: { value: map }, uOn: on }, head: 'uniform sampler2D uMap; uniform float uOn;', frag: 'c=texture2D(uMap,vUv).rgb; c+=.1*smoothstep(.02,.0,abs(vUv.x*.5+vUv.y-.8-.2*sin(uT*.3)));' + 'c=mix(c,vec3(1.),uOn*.0);s=c;' }), 0, 0, .12 * k, g);
    g.userData = { y: g.position.y, hop: -9, n }; scr.userData.phone = g; W.picks.push(scr); W.phones.push(g);
    const sh = W.add(new THREE.PlaneGeometry(w * 1.05, 16 * k).rotateX(-Math.PI / 2), W.mat({ color: '#b8521f', transparent: true, flat: true, frag: 'a=.5*smoothstep(1.,.2,vUv.y)*smoothstep(0.,.08,vUv.x)*smoothstep(1.,.92,vUv.x);' }), x + 5.2 * k, gy + DN(x + 6, z - 5) + .5, z - 6 * k); sh.rotation.y = -.85; return g;
  }; apps.forEach(a => phone(...a));
  // the way down is a phone too
  const g = new THREE.Group(); g.position.set(0, 1.1, -56); S.add(g); const pw = 2.1, ph = 4.2;
  const frame = rrect(pw * 2 + .5, ph * 2 + .5, .95); frame.holes.push(rrect(pw * 2, ph * 2, .7, Path)); W.add(new THREE.ExtrudeGeometry(frame, { depth: .8, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 3, curveSegments: 10 }), bodyM, 0, 0, -.8, g);
  W.setPortal(new THREE.ShapeGeometry(rrect(pw * 2, ph * 2, .7), 10), { x: 0, y: 1.1, z: -56.1, w: pw, h: ph, dm: 2 }); W.add(new THREE.CapsuleGeometry(.12, .7, 4, 8).rotateZ(Math.PI / 2), W.mat({ color: '#050508', flat: true }), 0, ph - .42, .02, g);
  // ten million: a river of downloads rising out of Abshar
  const n = 5200, ps = new Float32Array(n * 3), sd = new Float32Array(n); for (let i = 0; i < n; i++) { ps[i * 3] = rnd(-1, 1); ps[i * 3 + 1] = rnd(); ps[i * 3 + 2] = rnd(-1, 1); sd[i] = rnd(); } const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(ps, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(sd, 1));
  const pts = new THREE.Points(pg, pointsMat(W, `float q=fract(aS+uT*.022); float r=.6+q*q*34.; float an=aS*91.+q*3.+uT*.05; vec3 o=vec3(9.2,1.,-39.)+vec3(-q*62.+p.x*r*.22,q*q*4.+sin(q*5.+uT*.2)*3.+q*26.+p.z*r*.16,-q*70.+cos(an)*r*.14); sz=.17+.12*aS; k=smoothstep(0.,.04,q)*smoothstep(1.,.7,q); w=vec4(o,1.);`, 'c=vec3(1.,1.,.94);')); pts.frustumCulled = false; S.add(pts);
  // caravan on the far ridge
  const cam = new Shape(); [[0, 0], [.1, 1.5], [0, 2.1], [.5, 2.6], [1.1, 3.5], [1.7, 2.7], [2.5, 2.5], [2.9, 3], [3.3, 3.9], [4, 3.95], [4.1, 3.6], [3.6, 3.5], [3.3, 2.4], [2.7, 1.7], [2.6, 0], [2.35, 0], [2.3, 1.4], [.6, 1.4], [.25, 0]].forEach((q, i) => i ? cam.lineTo(...q) : cam.moveTo(...q)); const cg = new THREE.ShapeGeometry(cam), cm = W.mat({ color: '#8c3f2e', flat: true, side: THREE.DoubleSide }); W.car = [...Array(5)].map((_, i) => { const c = W.add(cg, cm, 0, 0, -128); c.scale.setScalar(1.35 - i * .06); return c; });
  apron(W, gy + DN(0, -1) - .1, '#f0b35a');
  hideGlasses(W, -4.7, gy + DN(-4.7, -21) + .45, -21, .6, -.5, .5, .16);
  W.tap = (pt, t, o) => { if (o?.userData.phone) o.userData.phone.userData.hop = t; };
  W.update = t => { W.phones.forEach((g, i) => { const a = t - g.userData.hop; const j = a < 1.5 ? Math.sin(a / 1.5 * Math.PI) : 0; g.position.y = g.userData.y + j * 3.4 + Math.sin(t * .6 + i) * .06; g.rotation.y = -apps[i][4] + (a < 1.5 ? (1 - Math.cos(a / 1.5 * Math.PI)) * Math.PI : 0); });
    W.car.forEach((c, i) => { const x = ((t * .7 + 40 - i * 7.5) % 150) - 60; c.position.set(x, gy + DN(x + 2, -128) - .1 + Math.abs(Math.sin(t * 2 + i)) * .1, -128); }); };
  W.thumbFlat = flat('#04141a'); return W;
}
function pointsMat(W, vert, frag, uniforms = {}, head = '', o = {}) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...W.u, uPx: W.uPx, ...uniforms }, transparent: true, depthWrite: false, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: `attribute float aS; uniform float uT,uPx; varying float vK,vS; varying vec3 vP; ${head} void main(){ vec3 p=position; vec4 w; float sz=.2,k=1.; ${vert} vK=k; vS=aS; vP=w.xyz; vec4 mv=viewMatrix*w; gl_PointSize=min(90.,max(sz*uPx/max(.1,-mv.z),1.1)); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uT,uX,uMix; uniform vec3 uR0,uR1,uR2; varying float vK,vS; varying vec3 vP; ${head} void main(){ float r=length(gl_PointCoord-.5); if(r>.5)discard; vec3 c=vec3(1.); float a=smoothstep(.5,.3,r); ${frag} float l=dot(c,vec3(.3,.55,.15)); c=mix(c,l<.5?mix(uR0,uR1,l*2.):mix(uR1,uR2,l*2.-1.),uMix); gl_FragColor=vec4(c,a*vK); }` }); return m;
}

/* ================= 3 · inside the sound ================= */
function sound() {
  const W = makeWorld({ key: 'sound', W: 4, sky: ['#020a0e', '#031a20', '#020a0e'], sun: [0, .6, .8], fog: [500, 900], rest: { x: 0, y: 0, z: -7, sx: .3 }, restTall: { z: -4.4, sy: .26 },
    ramps: [['#120208', '#d1224f', '#ffe3d0', .92], ['#0a0420', '#6a4bff', '#e9e2ff', .92], ['#0c0a02', '#e0a800', '#fff8d8', .92]] });
  const S = W.scene, C = new Vector3(0, -1, -38), n = 52000, ps = new Float32Array(n * 3), sd = new Float32Array(n), kd = new Float32Array(n);
  const noise = (x, y, z) => Math.sin(x * 1.7 + y * 2.1) * Math.cos(z * 1.9 - x) * .5 + Math.sin(y * 3.7 - z * 2.3 + x * 2.9) * .25;
  for (let i = 0; i < n; i++) {
    let x, y, z, k; const r = i / n;
    if (r < .42) { const u = rnd(-1, 1), a = rnd(TAU), q = Math.sqrt(1 - u * u); const d = 8.6 + noise(q * Math.cos(a) * 2, u * 2, q * Math.sin(a) * 2) * 1.8; const lay = rnd() < .6 ? 1 : rnd(.5, 1); x = q * Math.cos(a) * d * 1.28 * lay; y = u * d * .8 * lay + x * .1; z = q * Math.sin(a) * d * .9 * lay; k = lay > .98 ? 1 : .55; }             // the organ
    else if (r < .82) { const line = Math.floor(rnd(-32, 33)) / 32, dep = rnd() ** .7, a = line * .78, R = 5 + dep * 25; x = Math.sin(a) * R; y = 17 - Math.cos(a) * R; z = Math.floor(rnd(-3, 4)) * 3.2 + rnd(-.1, .1); k = .25 + .2 * Math.max(0, noise(x * .4, y * .4, z)); }       // scan lines
    else { const t = rnd(), b = Math.floor(rnd(5)), a = b * 1.256 + t * 2.4; const R = 1.9 + t * 7.4; x = Math.cos(a) * R * 1.15 + rnd(-.16, .16); y = Math.sin(a) * R * .72 + rnd(-.16, .16); z = 1 + Math.sin(a * 2) * 2 * t + rnd(-.2, .2); k = 2; }  // vessels
    ps[i * 3] = x + C.x; ps[i * 3 + 1] = y + C.y; ps[i * 3 + 2] = z + C.z; sd[i] = rnd(); kd[i] = k;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(ps, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sd, 1)); g.setAttribute('aK', new THREE.BufferAttribute(kd, 1));
  W.ping = { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, -38, -99)) };
  const hd = 'uniform vec4 uPing[3]; varying float vG;';
  const mat = pointsMat(W, `vec3 c0=vec3(0.,-1.,-38.); vec3 q=p-c0; float br=1.+.025*sin(uT*1.1); if(aK>.5){q*=br;} float an=atan(q.x,18.-q.y); float sw=.78*sin(uT*.55); float beam=smoothstep(.12,0.,abs(an-sw)); float trail=smoothstep(.9,0.,abs(an-sw))*.35;
    q+=.12*sin(uT*.8+aS*40.+q.yzx); float gl=0.; for(int i=0;i<3;i++){ float age=uT-uPing[i].w; float dd=distance(p.xy,uPing[i].xy); float ringy=smoothstep(1.5,0.,abs(dd-age*11.))*smoothstep(3.4,.2,age); gl+=ringy; q.z+=ringy*2.2; }
    float flow=aK>1.5?smoothstep(.75,1.,sin(length(q.xy)*2.2-uT*4.+aS)):0.; vG=gl; w=vec4(q+c0,1.); sz=(aK>1.5?.1:aK>.9?.085:.06)*(1.+gl*1.2+beam*.6)+flow*.07; k=(aK>1.5?.5:aK>.5?.36*aK:.16)+beam*.75+trail*.5*step(.5,aK)+gl*.8+flow*.5; float cd=length(q.xy); k*=smoothstep(1.55,2.1,cd);`.replace('attribute', ''),
    'vec3 lo=vec3(.12,.62,.72),hi=vec3(.86,1.,1.); c=mix(lo,hi,clamp(vK,0.,1.)); c=mix(c,vec3(1.,.42,.3),clamp(vG,0.,1.)*.8);', { uPing: W.ping }, hd, { add: true });
  mat.vertexShader = 'attribute float aK;' + mat.vertexShader; const pt = new THREE.Points(g, mat); pt.frustumCulled = false; S.add(pt);
  // depth ruler and scan edge, like the real screen
  const ln = []; for (let i = 0; i <= 24; i++) { const y = 12 - i * 1.1; ln.push(17.5, y, -38, 17.5 + (i % 5 ? .4 : .95), y, -38); } for (const sgn of [-1, 1]) for (const R of [[5, 30]]) ln.push(sgn * Math.sin(.8) * R[0], 16 - Math.cos(.8) * R[0], -38, sgn * Math.sin(.8) * R[1], 16 - Math.cos(.8) * R[1], -38); for (let i = 0; i < 40; i++) { const a = -.8 + i * .04, b = a + .04; ln.push(Math.sin(a) * 5, 16 - Math.cos(a) * 5, -38, Math.sin(b) * 5, 16 - Math.cos(b) * 5, -38, Math.sin(a) * 30, 16 - Math.cos(a) * 30, -38, Math.sin(b) * 30, 16 - Math.cos(b) * 30, -38); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(ln, 3)); const lines = new THREE.LineSegments(lg, W.mat({ color: '#2f98a8', flat: true, transparent: true, frag: 'a=.6;' })); lines.frustumCulled = false; S.add(lines);
  const rings = [0, 1, 2].map(i => { const m = W.add(new THREE.RingGeometry(1.62, 1.7, 80), W.mat({ color: '#ffffff', flat: true, transparent: true, add: true, uniforms: { uA: { value: 0 } }, head: 'uniform float uA;', frag: 'a=uA;' }), 0, -1, -37.9); return m; });
  W.setPortal(new THREE.CircleGeometry(1.6, 72), { x: 0, y: -1, z: -38, w: 1.6, h: 1.6, dm: 2 });
  const hit = new THREE.Mesh(new THREE.PlaneGeometry(90, 70), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })); hit.position.set(0, 0, -38.2); S.add(hit); W.picks.push(hit);
  hideGlasses(W, 9.6, -7.6, -34, .62, .1, -.4, .2, '#1b5d68');
  let pi = 0; W.tap = (p, t) => { W.ping.value[pi++ % 3].set(p.x, p.y, -38, t); };
  W.hover = (p, t) => { if (t - (W._h || 0) > .5) { W._h = t; W.tap(p, t); } };
  W.update = t => { rings.forEach((r, i) => { const q = (t * .28 + i / 3) % 1; r.scale.setScalar(1 + q * 5); r.material.uniforms.uA.value = (1 - q) ** 2 * .7; }); };
  W.thumbFlat = flat('#f6f3ea'); return W;
}

/* ================= 4 · the apps ================= */
function orbit() {
  const W = makeWorld({ key: 'apps', W: 5, sky: ['#f6f3ea', '#fbf9f3', '#efeadd'], sun: [-.4, .7, .6], fog: [600, 900], rest: { x: 0, y: -.3, z: -5.4, sx: .27 }, restTall: { z: -5, sy: .36 },
    ramps: [['#06060c', '#23233a', '#0d0d16', .0], ['#3a0d1f', '#ff8fb0', '#ffe1ea', .0], ['#0a2a4a', '#6fc3ff', '#dff2ff', .0]] });
  const S = W.scene, Z = -32, bgs = [['#f6f3ea', '#fbf9f3', '#efeadd'], ['#0c0c14', '#12121e', '#0c0c14'], ['#ffc9d9', '#ffdbe6', '#ffb7cc'], ['#bfe3ff', '#d8eeff', '#a9d6fb']].map(a => a.map(rgb)), inkC = ['#1a1712', '#ffffff', '#5a1230', '#0c2f52'].map(rgb);
  const inkU = { value: inkC[0].clone() };
  // three tilted orbits
  const O = [{ x: 5.7, y: 4.35, tx: 3.05, ty: 3.7, n: 5, v: .07 }, { x: 9.5, y: 7.8, tx: 5.45, ty: 6.7, n: 9, v: -.045 }];
  O.forEach(o => { const l = W.add(new THREE.TorusGeometry(1, .0035, 6, 220), W.mat({ color: '#1a1712', flat: true, uniforms: { uI: inkU }, head: 'uniform vec3 uI;', transparent: true, frag: 'c=uI; a=.32;' }), 0, 0, Z); o.line = l; });
  const tile = new THREE.ExtrudeGeometry(rrect(2, 2, .5), { depth: .34, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 4, curveSegments: 10 }), facE = uvRect(new THREE.ShapeGeometry(rrect(2.06, 2.06, .52), 10), 2.06, 2.06); W.tiles = [];
  APPS.forEach((a, i) => {
    const g = new THREE.Group(); S.add(g); const u = { value: flat(I[a.k] ? I[a.k][0] : '#222222') }, side = { value: rgb('#222222') };
    W.add(tile, W.mat({ color: '#ffffff', shade: '#888888', uniforms: { uE: side }, head: 'uniform vec3 uE;', frag: 'c=mix(uE,vec3(1.),.12); s=uE*.5;' }), 0, 0, -.41, g);
    const f = W.add(facE, W.mat({ flat: true, noWire: true, uniforms: { uMap: u }, head: 'uniform sampler2D uMap;', frag: 'c=texture2D(uMap,vUv).rgb; c+=.16*smoothstep(.35,.0,abs(vUv.x*.6+vUv.y-1.15-.0)); s=c;' }), 0, 0, .05, g);
    f.userData.app = i; W.picks.push(f); const im = new Image(); im.onload = () => { const t = canvasTex(256, 256, c => { c.fillStyle = I[a.k] ? I[a.k][0] : '#101014'; c.fillRect(0, 0, 256, 256); c.drawImage(im, 0, 0, 256, 256); const d = c.getImageData(12, 128, 1, 1).data; side.value.set(d[0] / 255, d[1] / 255, d[2] / 255); }); u.value = t; W.dirty = true; };
    im.src = IMG[a.k] || 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 100 100"><rect width="100" height="100" fill="${I[a.k][0]}"/>${I[a.k][1]}</svg>`);
    const lb = text(W, a.n, .52, '#ffffff', '600 SIZE Alexandria', { frag: 'vec4 t=texture2D(uMap,vUv); c=uI; s=c; a=t.a;', head: 'uniform sampler2D uMap; uniform vec3 uI;' }); lb.material.uniforms.uI = inkU; lb.position.set(0, -1.62, .1); g.add(lb); g.userData = { i, hov: 0, lb }; W.tiles.push(g);
  });
  // ink dust
  const n = 900, ps = new Float32Array(n * 3), sd = new Float32Array(n); for (let i = 0; i < n; i++) { ps[i * 3] = rnd(-60, 60); ps[i * 3 + 1] = rnd(-40, 40); ps[i * 3 + 2] = rnd(-110, -40); sd[i] = rnd(); } const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(ps, 3)); pg.setAttribute('aS', new THREE.BufferAttribute(sd, 1)); const pt = new THREE.Points(pg, pointsMat(W, 'w=vec4(p,1.); sz=.06+.16*aS*aS;', 'c=uI; a*=.55;', { uI: inkU }, 'uniform vec3 uI;')); pt.frustumCulled = false; S.add(pt);
  // the empty slot in the middle
  const fr = rrect(3.5, 3.5, .95); fr.holes.push(rrect(3, 3, .75, Path)); W.core = W.add(new THREE.ExtrudeGeometry(fr, { depth: .5, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 4, curveSegments: 12 }), W.mat({ color: '#ff3d2e', shade: '#9c1010' }), 0, 0, Z - .4);
  W.setPortal(new THREE.ShapeGeometry(rrect(3, 3, .75), 12), { x: 0, y: 0, z: Z, w: 1.5, h: 1.5, dm: 1.5 });
  hideGlasses(W, 0, 0, Z, .5); W.hovered = -1; W.wide = 1; W.layout = v => { W.tall = v.tall; W.wide = Math.max(1, Math.min(1.9, v.aspect / .5)); };
  W.tint = v => { const b = bgs[v]; W.u.uSky0.value.copy(b[0]); W.u.uSky1.value.copy(b[1]); W.u.uSky2.value.copy(b[2]); inkU.value.copy(inkC[v]); };
  W.update = (t, dt, i) => {
        let k = 0; O.forEach((o, oi) => {
      const rx = W.tall ? o.tx * W.wide : o.x, ry = W.tall ? o.ty * (1 - (W.wide - 1) * .17) : o.y, rz = W.tall ? 0 : -.1; o.line.scale.set(rx, ry, 1); o.line.rotation.z = rz;
      o.ph = (o.ph ?? oi * 1.1) + dt * o.v * (W.hovered >= 0 ? .12 : 1);
      for (let j = 0; j < o.n; j++, k++) { const g = W.tiles[k]; if (!g) continue; const a = o.ph + j / o.n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry, ud = g.userData; ud.hov += ((W.hovered === k ? 1 : 0) - ud.hov) * Math.min(1, dt * 9); const dz = -Math.sin(a) * 1.4;
        g.position.set(x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz), Z + dz + ud.hov * 2.4 + .3); g.rotation.set(Math.sin(t * .7 + k) * .1 * (1 - ud.hov), Math.sin(t * .5 + k * 2) * .28 * (1 - ud.hov), 0); g.scale.setScalar((W.tall ? .84 : 1) * (1 + ud.hov * .25)); }
    });
    const a = t * .16 + 2, R = W.tall ? 7.2 : 15; W.glasses.position.set(Math.cos(a) * R * (W.tall ? .75 : 1), Math.sin(a) * (W.tall ? 9 : 6.6), Z - 3); W.glasses.rotation.set(t * .5, t * .7, 0);
  };
  W.thumbFlat = flat('#d8261c'); return W;
}

/* ================= 5 · the arcade ================= */
function arcade() {
  const W = makeWorld({ key: 'arcade', W: 4, sky: ['#5c0d14', '#4a0a14', '#2e0610'], sun: [-.45, .55, .75], fog: [16, 118], rest: { x: 0, y: .2, z: -6, sx: .28 }, restTall: { z: -4.2, sy: .42 },
    ramps: [['#03140f', '#0b7f63', '#e9ffe2', .93], ['#0b0b2e', '#3a46d6', '#dfe6ff', .93], ['#241300', '#c98500', '#fff5d2', .93]] });
  const S = W.scene, gy = -3.6, r = 3.1, sp = 3.4, tp = 3.5, ap = archPts(r, sp, tp);
  const wall = new Shape([[-16, 0], [16, 0], [16, 13], [-16, 13]].map(p => new Vector2(...p))); wall.holes.push(new Path(ap));
  const ab = W.mat({ color: '#e0301f', shade: '#8a1018', frag: `vec2 q=vL.xy; float an=atan(q.y-${sp.toFixed(2)},q.x); float rr=length(vec2(q.x,(q.y-${sp.toFixed(2)})*.93)); float str; float up=step(${sp.toFixed(2)},q.y);
    if(up>.5&&rr<${(r + 1.75).toFixed(2)}) str=step(.5,fract(an/3.14159*10.5+.25)); else str=step(.5,fract(q.y*.62+.02));
    vec3 cr=vec3(1.,.86,.72); c=mix(c,cr,str); s=mix(s,vec3(.74,.36,.32),str); float ed=smoothstep(.05,.0,abs(rr-${(r + 1.75).toFixed(2)}))*up; c=mix(c,vec3(.45,.05,.08),ed); float dz=vW.z; c*=mix(.55,1.,smoothstep(0.,7.,q.y)); ` , head: '' });
  const ag = new THREE.ExtrudeGeometry(wall, { depth: 1.5, bevelEnabled: false }); const n = 11; for (let i = 0; i < n; i++) W.add(ag, ab, 0, gy, -13 - i * 7.6);
  W.lampU = { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) };
  W.add(new THREE.PlaneGeometry(34, 120).rotateX(-Math.PI / 2), W.mat({ color: '#c4281d', shade: '#c4281d', flat: true, uniforms: { uL: W.lampU }, head: 'uniform vec4 uL[4]; float star(vec2 p,float a){float s=max(abs(p.x),abs(p.y));float d=(abs(p.x)+abs(p.y))*.7071;return min(s,d)-a;}', frag: `vec2 g=vW.xz/2.2; vec2 q=fract(g)-.5; float aa=fwidth(g.x)+fwidth(g.y)*.5; float k=star(q,.33); vec3 a1=vec3(.98,.82,.66),a2=vec3(.42,.04,.09),a3=vec3(.82,.16,.12); c=mix(a1,a3,smoothstep(-aa,aa,k)); c=mix(c,a2,smoothstep(aa+.03,.02,abs(k)))*1.; c=mix(c,a2,1.-smoothstep(.12-aa,.12+aa,length(q))); c*=.62; for(int i=0;i<4;i++){float dd=distance(vW.xz,uL[i].xz); c+=c*uL[i].w*2.2*exp(-dd*dd*.045)*vec3(1.2,.95,.6);} s=c;` }), 0, gy, -55);
  W.add(new THREE.PlaneGeometry(34, 120).rotateX(Math.PI / 2), W.mat({ color: '#5c0d14', flat: true }), 0, gy + 13, -55);
  W.lamps = []; const lm = [[-1.55, 2.5, -17.2], [1.6, 2.2, -24.8], [-1.7, 1.9, -32.4], [1.7, 1.75, -40]];
  lm.forEach(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, gy + 11, z + 3.2); S.add(g); const L = gy + 11 - y, on = { value: 0 }; W.add(new THREE.CylinderGeometry(.025, .025, L), W.mat({ color: '#2a0408', flat: true }), 0, -L / 2, 0, g);
    const b = W.add(new THREE.LatheGeometry([[0, .95], [.12, .9], [.16, .6], [.42, .38], [.62, 0], [.46, -.45], [.24, -.62], [.3, -.8], [0, -.95]].map(p => new Vector2(...p)), 8), W.mat({ color: '#f2b04a', shade: '#8a3a12', uniforms: { uOn: on }, head: 'uniform float uOn;', noWire: true, frag: 'float a=atan(vL.x,vL.z)*8./6.2832; vec2 q=vec2(fract(a)-.5,fract(vL.y*2.6)-.5); float h=smoothstep(.36,.28,abs(q.x)+abs(q.y)*.9)*step(abs(vL.y),.5); vec3 li=vec3(1.,.86,.5); c=mix(c,mix(vec3(.3,.05,.06),li*1.3,uOn),h); s=mix(s,mix(vec3(.2,.03,.05),li*1.2,uOn),h);' }), 0, -L - .8, 0, g); b.userData.lamp = i;
    const hl = W.add(new THREE.PlaneGeometry(9, 9), W.mat({ color: '#ffcf80', flat: true, transparent: true, add: true, nofog: true, uniforms: { uOn: on }, head: 'uniform float uOn;', noWire: true, frag: 'float r=length(vUv-.5)*2.; a=uOn*(.55*pow(max(0.,1.-r),3.)+.08*max(0.,1.-r));' }), 0, -L - .8, .1, g); const hit = new THREE.Mesh(new THREE.SphereGeometry(1.25, 8, 6), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })); hit.position.set(0, -L - .8, 0); hit.userData.lamp = i; g.add(hit); W.picks.push(hit);
    g.userData = { on, want: 0, kick: -9 }; W.lampU.value[i].set(x, 0, z + 3.2, 0); W.lamps.push(g); });
  const pr = 2.2, pp = archPts(pr, 4.1, 3.1).map(p => new Vector2(p.x, p.y - 3.6)); W.setPortal(new THREE.ShapeGeometry(shapeOf(pp)), { x: 0, y: 0, z: -96, w: pr, h: 3.6, dm: 2.2 });
  const ew = new Shape([[-16, 0], [16, 0], [16, 13], [-16, 13]].map(p => new Vector2(...p))); ew.holes.push(new Path(pp.map(p => new Vector2(p.x, p.y + 3.6)))); W.add(new THREE.ShapeGeometry(ew), ab, 0, gy, -95.9);
  // light pouring in from the lake
  W.add(new THREE.PlaneGeometry(9, 46).rotateX(-Math.PI / 2), W.mat({ color: '#5a78ff', flat: true, transparent: true, add: true, nofog: true, frag: 'a=.55*pow(1.-vUv.y,0.)*smoothstep(0.,1.,vUv.y)*smoothstep(.5,.15,abs(vUv.x-.5));' }), 0, gy + .03, -73);
  const mo = 260, mp = new Float32Array(mo * 3), ms = new Float32Array(mo); for (let i = 0; i < mo; i++) { mp[i * 3] = rnd(-5, 5); mp[i * 3 + 1] = rnd(-3, 6); mp[i * 3 + 2] = rnd(-90, -9); ms[i] = rnd(); } const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('aS', new THREE.BufferAttribute(ms, 1)); const mt = new THREE.Points(mg, pointsMat(W, 'p+=vec3(sin(uT*.2+aS*30.),sin(uT*.13+aS*50.)*.8,0.); w=vec4(p,1.); sz=.05+.05*aS; k=.4+.4*sin(uT+aS*40.);', 'c=vec3(1.,.85,.6);', {}, '', { add: true })); mt.frustumCulled = false; S.add(mt);
  apron(W, gy, '#7d1a14');
  hideGlasses(W, 2.35, gy + .32, -14.3, .42, -.25, -.7, 0);
  W.light = (i, on = 1) => { W.lamps[i].userData.want = on; }; W.tap = (p, t, o) => { const i = o?.userData.lamp; if (i !== undefined) { const u = W.lamps[i].userData; u.want = u.want ? 0 : 1; u.kick = t; W.onLamp?.(i, u.want); } };
  W.update = (t, dt) => { W.lamps.forEach((g, i) => { const u = g.userData, a = t - u.kick; g.rotation.z = Math.sin(t * .9 + i * 1.7) * .02 + (a < 5 ? Math.sin(a * 4) * .13 * Math.exp(-a * .8) : 0); u.on.value += (u.want - u.on.value) * Math.min(1, dt * 5); W.lampU.value[i].w = u.on.value * (.92 + .08 * Math.sin(t * 9 + i)); }); };
  W.thumbFlat = flat('#101a5e'); return W;
}

/* ================= 6 · the lake ================= */
function lake() {
  const W = makeWorld({ key: 'lake', W: 6, sky: ['#2b4aa8', '#152a78', '#070b2e'], sun: [0, .6, -.6], fog: [70, 330], rest: { x: 0, y: 0, z: -8, sx: .3, pitch: 0 }, restTall: { z: -7, sy: .44 },
    skyFrag: 'vec2 q=vec2(atan(d.x,-d.z),d.y)*70.; vec2 id=floor(q); float st=h21(id); vec2 o=vec2(h21(id+4.),h21(id+9.))*.6+.2; c+=step(.955,st)*smoothstep(.13,.02,length(fract(q)-o))*step(.02,d.y)*(.55+.45*sin(uT*(1.+st*3.)+st*90.)); c+=vec3(.12,.18,.45)*exp(-9.*length(d.xy/max(.1,-d.z)-vec2(.0,.115))); c+=vec3(.05,.08,.18)*smoothstep(.55,.8,vn(vec2(q.x*.045+q.y*.05,q.y*.09)))*smoothstep(.0,.4,d.y);',
    ramps: [['#1a0420', '#c93a63', '#ffe6c4', .9], ['#01181a', '#0a8c8c', '#e6fff6', .9], ['#16100a', '#b08a4a', '#fffbe9', .88]] });
  const S = W.scene, gy = -5.2, mz = -84, my = 8.6, mr = 6.2;
  W.halo = W.mat({ color: '#8ea2ff', flat: true, transparent: true, add: true, nofog: true, noWire: true, uniforms: { uM: W.moonC = { value: rgb('#5b70ff') } }, head: 'uniform vec3 uM;', frag: `c=mix(uM,vec3(1.),.2); s=c; float r=length(vL.xy)/${mr}; a=.6*exp(-max(0.,r-1.)*3.2)*step(1.,r)*smoothstep(3.4,1.6,r); a+=.16*smoothstep(.03,.0,abs(r-1.55-.03*sin(uT*.6)))+.09*smoothstep(.03,.0,abs(r-2.2-.05*sin(uT*.5)));` });
  W.add(new THREE.PlaneGeometry(50, 50), W.halo, 0, my, mz - .2);
  W.setPortal(new THREE.CircleGeometry(mr, 120), { x: 0, y: my, z: mz, w: mr, h: mr, dm: 5.4 });
  W.rip = { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, -99)) };
  const water = W.add(new THREE.PlaneGeometry(600, 330, 1, 1).rotateX(-Math.PI / 2), W.mat({ color: '#0a1550', flat: true, uniforms: { uM: W.moonC, uRp: W.rip }, head: 'uniform vec3 uM; uniform vec4 uRp[4];', frag: `
    float z=-vW.z; float rp=0.; for(int i=0;i<4;i++){float age=uT-uRp[i].w; float dd=distance(vW.xz,uRp[i].xy); rp+=sin(dd*3.2-age*9.)*smoothstep(2.6,0.,abs(dd-age*4.))*exp(-age*.8)*step(0.,age);}
    float n=vn(vec2(vW.x*.16+uT*.12,z*.85-uT*.25))*.6+vn(vec2(vW.x*.42-uT*.15,z*2.1+uT*.3))*.4+rp*.32;
    float wd=2.2+z*.062; float col=smoothstep(wd*1.25,wd*.2,abs(vW.x+(n-.5)*(3.+z*.03))); float band=smoothstep(.43,.5,n+col*.16-.06);
    c=mix(vec3(.02,.04,.2),vec3(.13,.25,.62),smoothstep(10.,130.,z)); c=mix(c,vec3(.2,.34,.78),smoothstep(.56,.66,n)*.35); c=mix(c,mix(uM,vec3(.86,.9,1.),smoothstep(.6,.76,n)),col*band*.92*smoothstep(100.,60.,z)); c+=abs(rp)*.25; s=c; fogk=.55;` }), 0, gy, -165); water.userData.water = true; W.picks.push(water);
  // far bank with palms
  const bank = new Shape(); bank.moveTo(-260, -6); for (let x = -260; x <= 260; x += 4) bank.lineTo(x, 2.2 + Math.sin(x * .05) * 1.5 + Math.sin(x * .13 + 1) * .8 + Math.abs(x) * .025); bank.lineTo(260, -6); const bm = W.mat({ color: '#0b1448', flat: true, side: THREE.DoubleSide, nofog: true, frag: 'c=mix(vec3(.05,.09,.33),vec3(.1,.17,.5),smoothstep(-6.,4.,vL.y));' }); W.add(new THREE.ShapeGeometry(bank), bm, 0, gy, -205);
  const palm = new THREE.Group(), pmt = W.mat({ color: '#060b30', shade: '#04071f', side: THREE.DoubleSide, flat: true, fog: false });
  const mkPalm = (x, y, z, h, lean) => { const g = new THREE.Group(); g.position.set(x, y, z); S.add(g); const cv = new THREE.QuadraticBezierCurve3(new Vector3(0, 0, 0), new Vector3(lean * .2, h * .5, 0), new Vector3(lean, h, 0)); W.add(new THREE.TubeGeometry(cv, 14, h * .022, 6), pmt, 0, 0, 0, g); const c = new THREE.Group(); c.position.set(lean, h, 0); g.add(c); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + rnd(.3), L = h * rnd(.38, .5), f = new Shape(); f.moveTo(0, 0); f.quadraticCurveTo(L * .5, L * .42, L, -L * .28); f.quadraticCurveTo(L * .5, L * .2, 0, -.02 * h); const m = W.add(new THREE.ShapeGeometry(f, 8), pmt, 0, 0, 0, c); m.rotation.y = a * .5; m.rotation.z = (i / 10 - .5) * 1.1; if (i % 2) m.scale.x = -1; } c.userData.p = rnd(6); (W.crowns ||= []).push(c); return g; };
  for (const a of [[-19, gy - 1, -46, 17, 2.4], [-24.5, gy - 1, -52, 13, -2], [31, gy - 1, -58, 19, -3]]) mkPalm(...a); for (let i = 0; i < 16; i++) { const x = rnd(-150, 150); if (Math.abs(x) > 18) mkPalm(x, gy + 1.5, -200, rnd(9, 15), rnd(-2, 2)); }
  // the boat with a lamp
  const boat = new THREE.Group(); boat.position.set(9.5, gy, -36); S.add(boat); W.boat = boat; const hull = new Shape(); hull.moveTo(-3, 1); hull.quadraticCurveTo(-2.4, -.35, 0, -.35); hull.quadraticCurveTo(2.6, -.35, 3.5, 1.4); hull.quadraticCurveTo(1.4, .72, -3, 1); W.add(new THREE.ExtrudeGeometry(hull, { depth: 1, bevelEnabled: true, bevelSize: .15, bevelThickness: .3, bevelSegments: 3 }), W.mat({ color: '#e0523a', shade: '#5a1530', frag: 'c=mix(c,vec3(1.,.9,.75),step(.55,vL.y-.12*vL.x)*.9); s=mix(s,vec3(.5,.4,.55),step(.55,vL.y-.12*vL.x)*.9);' }), 0, 0, -.5, boat);
  W.add(new THREE.CylinderGeometry(.06, .08, 9), W.mat({ color: '#caa27a', shade: '#4a2a40' }), .2, 5, 0, boat); const sl = new Shape(); sl.moveTo(.2, 1.6); sl.quadraticCurveTo(4.6, 4, 2.2, 10.4); sl.quadraticCurveTo(-1, 5.4, -3.4, 2.2); sl.quadraticCurveTo(-1.2, 1.5, .2, 1.6); W.add(new THREE.ShapeGeometry(sl, 16), W.mat({ color: '#f3efff', flat: true, side: THREE.DoubleSide, frag: 'c=mix(vec3(.5,.56,.95),vec3(.97,.95,1.),smoothstep(-2.,3.6,vL.x+vL.y*.15)); c*=.94+.06*step(.07,fract(vL.y*.55-vL.x*.2));' }), 0, 0, .12, boat);
  W.add(new THREE.SphereGeometry(.3, 14, 10), W.mat({ color: '#ffd98a', flat: true }), -2.6, 1.8, .4, boat); W.add(new THREE.PlaneGeometry(6, 6), W.mat({ color: '#ffb75a', flat: true, transparent: true, add: true, nofog: true, noWire: true, frag: 'a=.8*pow(max(0.,1.-length(vUv-.5)*2.),2.6);' }), -2.6, 1.8, .6, boat);
  const bh = new THREE.Mesh(new THREE.BoxGeometry(8, 11, 2), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })); bh.position.y = 5; bh.userData.boat = true; boat.add(bh); W.picks.push(bh);
  // reeds up close, and fireflies
  inst(W, new THREE.ConeGeometry(.07, 1, 4).translate(0, .5, 0), W.mat({ color: '#050a2c', flat: true, vert: 'p.x+=sin(uT*.9+instanceMatrix[3][0])*.12*p.y;' }), 90, (d, i) => { const sd = i % 2 ? 1 : -1; d.position.set(sd * rnd(7.5, 15), gy - .3, rnd(-24, -16)); d.scale.set(1, rnd(1.6, 5), 1); d.rotation.z = rnd(-.16, .16); });
  const fn = 90, fp = new Float32Array(fn * 3), fs = new Float32Array(fn); for (let i = 0; i < fn; i++) { fp[i * 3] = rnd(-24, 24); fp[i * 3 + 1] = rnd(gy + .5, 3); fp[i * 3 + 2] = rnd(-60, -14); fs[i] = rnd(); } const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('aS', new THREE.BufferAttribute(fs, 1)); const ff = new THREE.Points(fg, pointsMat(W, 'p+=vec3(sin(uT*.3+aS*30.)*1.6,sin(uT*.4+aS*50.)*.8,0.); w=vec4(p,1.); sz=.24; k=pow(max(0.,sin(uT*.9+aS*40.)),3.);', 'c=vec3(1.,.88,.5); a=pow(1.-r*2.,2.);', {}, '', { add: true })); ff.frustumCulled = false; S.add(ff);
  apron(W, gy, '#050a33');
  hideGlasses(W, -7.6, gy + .25, -25, .75, -.5, .4, .12);
  let ri = 0, sail = -9; W.tap = (p, t, o) => { if (o?.userData.boat) sail = t; W.rip.value[ri++ % 4].set(p.x, p.z, 0, t); }; W.hover = (p, t, o) => { if (o?.userData.water && t - (W._h || 0) > .45) { W._h = t; W.rip.value[ri++ % 4].set(p.x, p.z, 0, t); } };
  const MC = ['#5b70ff', '#ff7a55', '#3ccf9a', '#ffd23d'].map(rgb); W.tint = v => W.moonC.value.copy(MC[(v + 1) % 4]);
  W.update = (t, dt, i) => { boat.position.y = gy + Math.sin(t * .9) * .16; boat.rotation.z = Math.sin(t * .7) * .035; const a = t - sail; boat.position.x = 9.5 + (a < 14 ? Math.sin(a / 14 * Math.PI) * 9 : 0) + Math.sin(t * .17) * .8; W.glasses.position.y = gy + .3 + Math.sin(t * 1.1) * .12; W.glasses.rotation.z = .12 + Math.sin(t * .8) * .08; W.crowns.forEach(c => c.rotation.z = Math.sin(t * .5 + c.userData.p) * .04); };
  W.thumbFlat = flat('#2f45ff'); return W;
}

// below the ground line, right at the doorway, so tall portals never show sky under the floor
const apron = (W, y, color) => W.add(new THREE.PlaneGeometry(200, 40), W.mat({ color, flat: true, nofog: true }), 0, y - 20, -.4);

export function buildWorlds(tex, G) {
  const mk = [face, cairo, desert, sound, orbit, arcade, lake];
  // point clouds need the pixel scale uniform before their world is built
  return mk.map(f => { const w = f(tex); return w; });
}
