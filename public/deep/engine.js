// Look closer: the endless-zoom engine.
// Every world is a separate scene. Each has one "portal": a flat shape through which the
// next world is really rendered, live, with a matching camera. When the camera touches the
// portal we simply start drawing the next world, so the fall never cuts.
// World space rule: you always enter at (0,0,0) looking down -z, and nothing sits at z > 0.
import * as THREE from './three.module.min.js';
export { THREE };

export const G = { uT: { value: 0 }, uPx: { value: 600 }, uX: { value: 0 } };   // shared by every material
const V = (h) => { const c = parseInt(h.slice(1), 16); return new THREE.Vector3((c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); };
export const rgb = V;

const COMMON = `
uniform float uT,uX,uMix,uDark; uniform vec3 uR0,uR1,uR2,uSky0,uSky1,uSky2,uSun; uniform vec2 uFog;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec3 skyc(float y){return y<0.?uSky0:mix(mix(uSky0,uSky1,smoothstep(0.,.22,y)),uSky2,smoothstep(.12,.8,y));}
vec3 grade(vec3 c){float l=dot(c,vec3(.3,.55,.15));vec3 r=l<.5?mix(uR0,uR1,l*2.):mix(uR1,uR2,l*2.-1.);
  c=mix(c,r,uMix);
  c=mix(c,mix(vec3(.02,.09,.42),vec3(.86,.95,1.),smoothstep(.0,1.,l)),uX);
  return c+(h21(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022;}
`;

export function makeWorld(o) {
  const scene = new THREE.Scene();
  const s = o.sky;
  const u = {
    uT: G.uT, uX: G.uX, uMix: { value: 0 }, uDark: { value: 0 },
    uR0: { value: V('#000000') }, uR1: { value: V('#888888') }, uR2: { value: V('#ffffff') },
    uSky0: { value: V(s[0]) }, uSky1: { value: V(s[1]) }, uSky2: { value: V(s[2]) },
    uSun: { value: new THREE.Vector3(...(o.sun || [.5, .6, .6])).normalize() },
    uFog: { value: new THREE.Vector2(...(o.fog || [40, 260])) },
  };
  const W = { scene, u, uPx: G.uPx, W: o.W, rest: o.rest, restTall: o.restTall || {}, ramps: o.ramps, mats: [], picks: [], key: o.key, update() {}, tap() {} };

  // The house material: two-tone light, height-aware fog, one optional snippet of surface code.
  W.mat = (m = {}) => {
    const un = { ...u, uC: { value: V(m.color || '#ffffff') }, uS: { value: V(m.shade || m.color || '#888888') }, ...(m.uniforms || {}) };
    const mt = new THREE.ShaderMaterial({
      uniforms: un, transparent: !!m.transparent, depthWrite: m.depthWrite ?? !m.transparent, side: m.side ?? THREE.FrontSide,
      blending: m.add ? THREE.AdditiveBlending : THREE.NormalBlending,
      vertexShader: `varying vec3 vN,vW,vL,vC; varying vec2 vUv; uniform float uT; ${m.vhead || ''}
      void main(){ vec3 p=position; vec3 n=normal; vUv=uv; vL=position; vC=vec3(1.);
        #ifdef USE_INSTANCING
        mat4 M=modelMatrix*instanceMatrix;
        #else
        mat4 M=modelMatrix;
        #endif
        #ifdef USE_INSTANCING_COLOR
        vC=instanceColor;
        #endif
        ${m.vert || ''}
        vec4 w=M*vec4(p,1.); ${m.vertW || ''} vW=w.xyz; vN=normalize(mat3(M)*n); gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `${COMMON} uniform vec3 uC,uS; varying vec3 vN,vW,vL,vC; varying vec2 vUv; ${m.head || ''}
      void main(){ vec3 N=normalize(vN); if(!gl_FrontFacing)N=-N; vec3 c=uC*vC, s=uS*vC; float a=1.,lit=1.,fogk=1.; vec3 glow=vec3(0.);
        { ${m.frag || ''} }
        float d=dot(N,uSun); float k=${m.flat ? '1.' : 'smoothstep(-.12,.22,d)*.82+.18*clamp(d,0.,1.)'};
        c=mix(s,c,k*lit)+glow;
        ${m.post || ''}
        float f=smoothstep(uFog.x,uFog.y,-vW.z)*fogk*${m.nofog ? '0.' : '1.'};
        c=mix(c,skyc(max(0.,vW.y/150.)),f);
        gl_FragColor=vec4(grade(c),a); }`,
    });
    mt.userData.noWire = !!m.noWire; W.mats.push(mt); return mt;
  };
  W.add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); me.frustumCulled = false; parent.add(me); return me; };

  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 32), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: `varying vec3 vD; void main(){vD=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
    fragmentShader: `${COMMON} varying vec3 vD; void main(){vec3 d=normalize(vD); vec3 c=skyc(d.y); ${o.skyFrag || ''} gl_FragColor=vec4(grade(c),1.);}`,
  }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  // The way down.
  W.setPortal = (geo, p) => {
    const pos = geo.attributes.position, uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / p.w / 2 + .5; uv[i * 2 + 1] = pos.getY(i) / p.h / 2 + .5; }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const m = new THREE.ShaderMaterial({
      uniforms: { ...u, uMap: { value: null }, uUv: { value: new THREE.Vector2(1, 1) }, uGlass: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D uMap; uniform vec2 uUv; uniform float uGlass; varying vec2 vUv;
      void main(){ vec3 c=texture2D(uMap,vUv*uUv).rgb; float e=smoothstep(.0,.02,abs(fract((vUv.x*.8+vUv.y*.45)*1.)-.62)-.045);
        c=mix(c,c*vec3(.72,.76,.9),uGlass*.6*smoothstep(.2,1.,vUv.y)); c+=uGlass*.16*(1.-e); gl_FragColor=vec4(c,1.);
      }`,
    });
    const me = new THREE.Mesh(geo, m); me.position.set(p.x, p.y, p.z); me.frustumCulled = false; me.userData.dive = true;
    scene.add(me); W.picks.push(me); W.portal = { dm: 1.6, glass: 0, ...p, mesh: me }; return me;
  };
  return W;
}

const herm = (a, b, ma, mb, q) => { const q2 = q * q, q3 = q2 * q; return a * (2 * q3 - 3 * q2 + 1) + ma * (q3 - 2 * q2 + q) + b * (3 * q2 - 2 * q3) + mb * (q3 - q2); };
const mod = (a, n) => ((a % n) + n) % n;

export function createEngine(canvas, worlds) {
  const N = worlds.length;
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.autoClear = true; R.outputColorSpace = THREE.LinearSRGBColorSpace;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const RTM = small ? 900 : 1500;
  const rt = new THREE.WebGLRenderTarget(RTM, RTM, { samples: 4, generateMipmaps: false });
  const cams = [0, 1, 2, 3].map(() => { const c = new THREE.PerspectiveCamera(45, 1, .05, 900); c.matrixAutoUpdate = true; return c; });
  const view = { w: 1, h: 1, dpr: 1, tall: false, px: 0, py: 0, aspect: 1, dir: 1 };
  const thumbs = new Map();

  const lapOf = i => Math.floor(i / N);
  const variant = i => mod(lapOf(i), 4);
  const setVar = i => {
    const w = worlds[mod(i, N)], v = variant(i), r = v ? w.ramps[v - 1] : null;
    w.u.uMix.value = r ? (r[3] ?? .9) : 0;
    if (r) { w.u.uR0.value.copy(V(r[0])); w.u.uR1.value.copy(V(r[1])); w.u.uR2.value.copy(V(r[2])); }
    w.tint?.(v); return w;
  };
  const restOf = w => view.tall ? { ...w.rest, ...w.restTall } : w.rest;

  function pose(i, k, cam) {                       // k in [-.5,.5]: 0 is the resting view of world i
    const w = worlds[mod(i, N)], r = restOf(w), P = w.portal;
    const b = Math.cos(Math.PI * k) ** 2;
    let x, y, z;
    if (k < 0) { const q = (k + .5) * 2; x = herm(0, r.x || 0, 0, 0, q); y = herm(0, r.y || 0, 0, 0, q); z = herm(0, r.z, -3 * w.W, 0, q); }
    else { const q = k * 2; x = herm(r.x || 0, P.x, 0, 0, q); y = herm(r.y || 0, P.y, 0, 0, q); z = herm(r.z, P.z, 0, -3 * P.w, q); }
    const sway = r.sway ?? 1;
    cam.position.set(x + view.px * 1.1 * b * sway, y - view.py * .6 * b * sway, z);
    cam.rotation.set((r.pitch || 0) * b - view.py * .035, -view.px * .05, 0, 'YXZ');
    cam.fov = view.tall ? 60 : 45; cam.aspect = view.aspect; cam.near = Math.max(.02, Math.min(.5, (z - P.z) * .2)); cam.far = 900;
    cam.updateProjectionMatrix();
    const sx = (view.tall ? 0 : (r.sx ?? .3) * view.dir) * b, sy = (view.tall ? (r.sy ?? .26) : (r.syw || 0)) * b;
    cam.projectionMatrix.elements[8] = -sx; cam.projectionMatrix.elements[9] = -sy;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    cam.userData = { sx, sy };
    cam.updateMatrixWorld(true);
  }
  const scale = i => worlds[mod(i + 1, N)].W / worlds[mod(i, N)].portal.w;

  function drawTo(i, cam, target, level, vw, vh) {
    const w = worlds[mod(i, N)], P = w.portal, d = cam.position.z - P.z, pm = P.mesh.material.uniforms;
    const ox = cam.position.x - P.x, oy = cam.position.y - P.y;
    if (level === 0) {                             // portal swallows the screen: draw the next world straight away
      const tv = 1 / cam.projectionMatrix.elements[5], th = tv * view.aspect;
      const t = Math.hypot(th * (1 + Math.abs(cam.userData.sx)), tv * (1 + Math.abs(cam.userData.sy))) + .12;
      if ((.7 * Math.min(P.w, P.h) - Math.hypot(ox, oy)) / Math.max(d, 1e-4) > t) {
        const k = scale(i), n = cams[3]; n.position.set(ox * k, oy * k, d * k); n.rotation.copy(cam.rotation);
        n.projectionMatrix.copy(cam.projectionMatrix); const e = n.projectionMatrix.elements, nr = Math.max(.05, Math.min(.5, d * k * .8 + .05)), f = 900;
        e[10] = -(f + nr) / (f - nr); e[14] = -2 * f * nr / (f - nr); n.projectionMatrixInverse.copy(n.projectionMatrix).invert(); n.updateMatrixWorld(true); n.userData = cam.userData;
        return drawTo(i + 1, n, target, 1.5, vw, vh);
      }
    }
    const px = P.h / Math.max(d, .01) * cam.projectionMatrix.elements[5] * vh;
    if (level < 1 && px > 70) {
      const dd = Math.min(d, P.dm * P.w), f = dd / d, k = scale(i), n = cams[1], X = ox * f * k, Y = oy * f * k, Z = dd * k;
      const A = P.w * k, B = P.h * k, nr = Math.max(.05, Z * .85), q = nr / Z;
      n.position.set(X, Y, Z); n.rotation.set(0, 0, 0); n.updateMatrixWorld(true);
      n.projectionMatrix.makePerspective((-A - X) * q, (A - X) * q, (B - Y) * q, (-B - Y) * q, nr, 900);
      n.projectionMatrixInverse.copy(n.projectionMatrix).invert(); n.userData = { sx: 0, sy: 0 };
      const H = Math.min(RTM * Math.min(1, P.h / P.w), Math.max(128, px * 1.15)) | 0, Wd = Math.min(RTM, H * P.w / P.h) | 0;
      drawTo(i + 1, n, rt, 1, Wd, H);
      pm.uMap.value = rt.texture; pm.uUv.value.set(Wd / RTM, H / RTM);
    } else if (level < 3) { pm.uMap.value = thumb(i + 1, P); pm.uUv.value.set(1, 1); }
    pm.uGlass.value = P.glass * Math.min(1, Math.max(0, (d / P.w - 1.2) / 6));
    setVar(i);
    if (target) { target.viewport.set(0, 0, vw, vh); target.scissor.set(0, 0, vw, vh); target.scissorTest = true; }
    R.setRenderTarget(target);
    G.uPx.value = cam.projectionMatrix.elements[5] * vh * .5;
    R.render(w.scene, cam);
  }
  function thumb(i, P) {                            // small still used for portals inside portals
    const key = mod(i, N) + ':' + variant(i);
    if (thumbs.has(key)) return thumbs.get(key).texture;
    const S = 320, t = new THREE.WebGLRenderTarget(S, S, { samples: 4 }); thumbs.set(key, t);
    const pw = worlds[mod(i - 1, N)].portal, k = worlds[mod(i, N)].W / pw.w, n = new THREE.PerspectiveCamera();
    const Z = pw.dm * pw.w * k, A = pw.w * k, B = pw.h * k, nr = Z * .85, q = nr / Z;
    n.position.set(0, 0, Z); n.updateMatrixWorld(true); n.projectionMatrix.makePerspective(-A * q, A * q, B * q, -B * q, nr, 900); n.userData = { sx: 0, sy: 0 };
    const next = worlds[mod(i, N)].portal.mesh.material.uniforms; const keep = next.uMap.value;
    const c = worlds[mod(i + 1, N)].thumbFlat; next.uMap.value = c;
    drawTo(i, n, t, 3, S, S); next.uMap.value = keep; return t.texture;
  }

  const E = {
    THREE, R, view, worlds, N, variant, lapOf, thumbs,
    resize() {
      view.w = canvas.clientWidth || innerWidth; view.h = canvas.clientHeight || innerHeight; view.aspect = view.w / view.h; view.tall = view.aspect < 1.1;
      R.setPixelRatio(view.dpr); R.setSize(view.w, view.h, false); worlds.forEach(w => w.layout && w.layout(view));
    },
    render(s, t, dt) {
      G.uT.value = t; const i = Math.round(s), k = s - i;
      worlds.forEach((w, j) => { const near = Math.min(mod(j - i, N), mod(i - j, N)); if (near < 2 || !w._up) { w.update(t, dt, i); w._up = 1; } });
      pose(i, k, cams[0]); E.cam = cams[0]; E.i = i; E.k = k;
      drawTo(i, cams[0], null, 0, view.w * view.dpr, view.h * view.dpr);
    },
    pick(nx, ny) {
      const rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(nx, ny), E.cam);
      const w = worlds[mod(E.i, N)]; const hit = rc.intersectObjects(w.picks.filter(o => o.visible), true)[0];
      return { w, hit, ray: rc.ray };
    },
    setX(on) { G.uX.value = on ? 1 : 0; worlds.forEach(w => w.mats.forEach(m => { if (!m.userData.noWire) m.wireframe = on; })); thumbs.forEach(t => t.dispose()); thumbs.clear(); },
    thumb: i => thumb(i),
    dropThumbs() { thumbs.forEach(t => t.dispose()); thumbs.clear(); },
  };
  return E;
}
