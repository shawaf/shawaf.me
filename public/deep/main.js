// Look closer: input, words, sound and secrets around the engine.
import { createEngine, G, THREE } from './engine.js';
import { buildWorlds } from './worlds.js';
import { I, IMG } from './icons.js';
import { APPS, APPS_AR, READS, EMAIL, LINKS, WORLDS, LAMPS, LAUGH, CV, SKILLS, UI } from './content.js';

const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = 7, mod = (a, n) => ((a % n) + n) % n;
const CVURL = 'https://www.shawaf.me/resume.pdf';
let store = {}; try { store = JSON.parse(localStorage.getItem('look-closer') || '{}') } catch { }
const save = () => { try { localStorage.setItem('look-closer', JSON.stringify(store)) } catch { } };
store.found ||= []; let ar = store.lang ? store.lang === 'ar' : false; const L = p => p[ar ? 1 : 0], T = (k, o = {}) => L(UI[k]).replace(/\{(\w+)\}/g, (_, x) => o[x]);
const icon = k => IMG[k] ? `<img src="${IMG[k]}" alt="" width="64" height="64">` : `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${I[k][0]}"/>${I[k][1]}</svg>`;

// [ink, wash behind the words] for each world on laps 1 to 4
const TONE = [
  [['#fff', '#2f45ff'], ['#fff', '#dd3a1e'], ['#fff', '#007a58'], ['#1a1400', '#ffc800']],
  [['#fff', '#6b1f4e'], ['#fff', '#081133'], ['#fff', '#2a0f38'], ['#fff', '#04241f']],
  [['#3a1606', '#ffdf96'], ['#fff', '#140a40'], ['#fff', '#4a120c'], ['#fff', '#0a2c38']],
  [['#fff', '#020a0e'], ['#fff', '#120208'], ['#fff', '#0a0420'], ['#fff', '#0c0a02']],
  [['#1a1712', '#f6f3ea'], ['#fff', '#0c0c14'], ['#4a0f28', '#ffdbe6'], ['#0a2a4a', '#d8eeff']],
  [['#fff', '#4a0a14'], ['#fff', '#03140f'], ['#fff', '#0b0b2e'], ['#fff', '#241300']],
  [['#fff', '#0a1040'], ['#fff', '#1a0420'], ['#fff', '#01181a'], ['#fff', '#16100a']],
];

/* ---------- words for each world ---------- */
const cairoTime = () => new Intl.DateTimeFormat(ar ? 'ar-EG' : 'en-GB', { hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo' }).format(new Date());
const extra = (w, again) => {
  if (w === 4) return `<button class="line" data-short="apps">${ar ? 'شوفهم كقايمة' : 'See them as a list'}</button>`;
  if (w === 5) return again ? `<ul class="reads">${READS.map(r => `<li><a href="${r[2]}" target="_blank" rel="noopener" dir="ltr">${esc(r[0])}</a></li>`).join('')}</ul>`
    : `<ul class="lamps">${LAMPS.map((l, i) => `<li data-l="${i}"><button><b>${L(l)[0]}</b><span>${L(l)[1]}</span></button></li>`).join('')}</ul>`;
  if (w === 6) return `<div class="mail"><a href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a><button data-copy>${T('copy')}</button></div><p class="links">${LINKS.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}<a href="${CVURL}" target="_blank" rel="noopener">${T('cv')}</a></p>
    <form id="ask"><input id="q" maxlength="300" autocomplete="off" placeholder="${T('ask')}" aria-label="${T('ask')}"><button>${T('send')}</button></form><p class="ans" aria-live="polite"></p><p class="time">${T('time', { t: cairoTime() })}</p>`;
  return '';
};
const tone = i => { if (tone.i === i) return; tone.i = i; const [ink, wash] = TONE[mod(i, N)][mod(Math.floor(i / N), 4)], r = document.documentElement.style; r.setProperty('--ink', ink); r.setProperty('--wash', wash); };
const say = $('#say'); let shown = '';
function words(i) {
  const w = mod(i, N), lap = Math.floor(i / N), again = lap > 0, key = i + (ar ? 'a' : 'e'); if (key === shown) return; shown = key;
  const [h, p] = L(WORLDS[w][again ? 'again' : 'first']);
  say.innerHTML = `<${w ? 'h2' : 'h1'}>${h}</${w ? 'h2' : 'h1'}><p>${p}</p>${extra(w, again)}`; say.dataset.w = w; $('#wash').dataset.w = w;
  document.querySelectorAll('#dots button').forEach((b, j) => b.setAttribute('aria-current', j === w ? 'true' : 'false')); $('#lap').textContent = lap > 0 ? T('lap', { n: lap + 1 }) : ''; if (lap > (store.lap || 0)) { store.lap = lap; save() }
  try { history.replaceState(null, '', w || lap ? '#' + WORLDS[w].k : location.pathname + location.search) } catch { }
  if (w === 5 && eng) { const ws = eng.worlds[5]; say.querySelectorAll('.lamps li').forEach((li, j) => li.classList.toggle('on', !!ws.lamps[j].userData.want)); }
}

/* ---------- short version ---------- */
const dlg = $('#sheet');
function open(html, cls = '') { dlg.className = cls; dlg.innerHTML = `<button class="x" aria-label="${T('close')}">×</button>${html}`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
const appHTML = (a, big) => { const x = ar ? APPS_AR[a.k] : [a.t, a.d]; const ls = [...(a.u ? [[a.L ? T('site') : T('open') + ' ' + a.n, a.u]] : []), ...(a.L || [])];
  return `<article class="${big ? 'app big' : 'app'}">${icon(a.k)}<div><h3>${esc(a.n)}</h3><p class="t">${esc(x[0])}</p>${big ? '</div><div class="full">' : ''}<p>${esc(x[1])}</p>${big ? `<p class="m" dir="ltr">${a.m.map(esc).join('<br>')}</p>` : ''}<p class="go">${ls.map(l => `<a href="${esc(l[1])}" target="_blank" rel="noopener">${esc(l[0])}</a>`).join('')}</p></div></article>`; };
const plain = () => `<h2>${ar ? 'محمد الشواف' : 'Mohamed Elshawaf'}</h2><p class="lead">${T('role')}. ${ar ? 'القاهرة.' : 'Cairo.'}</p>
  <p class="go"><a href="mailto:${EMAIL}" dir="ltr">${EMAIL}</a><button data-copy>${T('copy')}</button><a href="${CVURL}" target="_blank" rel="noopener">${T('cv')}</a>${LINKS.map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</p>
  <h2 id="s-exp">${T('exp')}</h2><dl dir="ltr">${CV.map(c => `<dt>${c[0]}</dt><dd><b>${c[1]}</b><br>${c[2]}</dd>`).join('')}</dl>
  <h2 id="s-apps">${T('apps')}</h2><div class="grid">${APPS.map(a => appHTML(a)).join('')}</div>
  <h2>${T('work')}</h2><div class="two">${LAMPS.map(l => `<p><b>${L(l)[0]}.</b> ${L(l)[1]}</p>`).join('')}</div>
  <h2>${T('skills')}</h2><p dir="ltr">${SKILLS}</p>
  <h2>${T('read')}</h2><ul dir="ltr">${READS.map(r => `<li><a href="${r[2]}" target="_blank" rel="noopener">${esc(r[0])}</a>, ${r[1]}</li>`).join('')}</ul>`;
const short = at => { open(plain(), 'plain'); if (at) $('#s-' + at)?.scrollIntoView(); };
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (b) { try { await navigator.clipboard.writeText(EMAIL); b.textContent = T('copied'); setTimeout(() => b.textContent = T('copy'), 1800) } catch { const r = document.createRange(); r.selectNodeContents(b.parentElement.querySelector('[href^=mailto]')); getSelection().removeAllRanges(); getSelection().addRange(r) } }
  const s = e.target.closest('[data-short]'); if (s) short(s.dataset.short);
  const l = e.target.closest('.lamps button'); if (l && eng) { const i = +l.parentElement.dataset.l, w = eng.worlds[5]; w.tap(null, now, { userData: { lamp: i } }); }
});

/* ---------- sound: a chord that keeps falling and never lands ---------- */
let AC, voices, noiseG, master, soundOn = false;
const ROOT = [0, 5, 2, -3, 7, -5, 3];
function sound(on) {
  soundOn = on; $('#snd').setAttribute('aria-pressed', on);
  if (on && !AC) {
    try { AC = new (window.AudioContext || window.webkitAudioContext)() } catch { return } master = AC.createGain(); master.gain.value = 0; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1500; master.connect(lp); lp.connect(AC.destination);
    voices = [...Array(8)].map((_, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = i % 3 ? 'sine' : 'triangle'; g.gain.value = 0; o.connect(g); g.connect(master); o.start(); return { o, g } });
    const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0, l = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 6 } const n = AC.createBufferSource(); n.buffer = b; n.loop = true; noiseG = AC.createGain(); noiseG.gain.value = 0; n.connect(noiseG); noiseG.connect(master); n.start();
  }
  AC?.resume(); master?.gain.setTargetAtTime(on ? .5 : 0, AC.currentTime, .5);
}
function hum(s, v) {
  if (!soundOn || !AC) return; const t = AC.currentTime;
  voices.forEach((x, i) => { const oct = mod(i * .875 - s / N * 3.5, 7), f = 40 * 2 ** oct * (i % 2 ? 1.498 : 1); x.o.frequency.setTargetAtTime(f, t, .08); x.g.gain.setTargetAtTime(.13 * Math.exp(-((oct - 2.4) ** 2) / 2.2), t, .15) }); noiseG.gain.setTargetAtTime(Math.min(.5, Math.abs(v) * .45), t, .12);
}
function pluck(n = 0, vol = .2) { if (!soundOn || !AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.value = 330 * 2 ** ((ROOT[mod(eng.i, N)] + [0, 3, 7, 10, 12, 15, 19][mod(n, 7)]) / 12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.4); o.connect(g); g.connect(master); o.start(); o.stop(t + 1.5) }

/* ---------- the fall ---------- */
let eng = null, s = 0, to = 0, vel = 0, anchor = 0, idle = 0, held = false, now = 0, px = 0, py = 0, xr = false;
const go = d => { anchor = to = Math.round(to) + d; if (calm) { jump() } };
const jump = () => { const c = $('#gl'); c.style.opacity = 0; setTimeout(() => { s = to; vel = 0; c.style.opacity = 1 }, 180) };
const settle = () => { const d = to - anchor; to = Math.abs(d) < .07 ? anchor : anchor + Math.sign(d) * Math.max(1, Math.round(Math.abs(d))); anchor = to; if (calm) jump(); };
const push = d => { if (calm) { if (!idle && Math.abs(d) > .01) { to = anchor + Math.sign(d); idle = .35; } return } to = Math.max(s - 1.3, Math.min(s + 1.3, to + d)); idle = .16; };
const nearest = w => { const b = Math.round(to), c = mod(b, N); let d = w - c; if (d < 0) d += N; return b + d };
const travel = w => { // far jumps skip ahead so the fall stays short
  let i = nearest(w); if (i === Math.round(to)) return; if (i - s > 1.5) { s = i - 1; } anchor = to = i; if (calm) jump(); };

const cv = $('#gl'); let drag = null;
addEventListener('wheel', e => { if (dlg.open || e.ctrlKey) return; push(Math.max(-90, Math.min(90, e.deltaY * (e.deltaMode ? 30 : 1))) * .0021); }, { passive: true });
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, ly: e.clientY, m: 0, t: e.pointerType }; try { cv.setPointerCapture(e.pointerId) } catch { } });
cv.addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; if (!drag) return hover(e); drag.m = Math.max(drag.m, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); if (drag.m > 8) { push((drag.ly - e.clientY) / innerHeight * 1.9); idle = 9; } drag.ly = e.clientY; });
const up = e => { if (!drag) return; const d = drag; drag = null; if (d.m > 8) { idle = 0; settle(); if (d.t !== 'mouse') px = py = 0; } else if (e.type === 'pointerup') tap(e); };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
let typed = ''; addEventListener('keydown', e => {
  if (dlg.open || e.target.matches?.('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return; const onB = e.target.matches?.('button,a');
  if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key) || (e.key === ' ' && !onB)) { e.preventDefault(); if (!e.repeat) go(1) } else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); if (!e.repeat) go(-1) }
  if (e.key.length === 1) { typed = (typed + e.key.toLowerCase()).slice(-4); if (typed === 'sudo') xray(!xr) }
});
const dive = $('#dive'); let ht; const rel = () => { clearTimeout(ht); if (held) { held = false; settle() } };
dive.addEventListener('pointerdown', () => { ht = setTimeout(() => { held = !calm }, 260) }); dive.addEventListener('pointerup', () => { if (held) { dive.dataset.skip = 1; rel() } else clearTimeout(ht) }); dive.addEventListener('pointerleave', rel); dive.addEventListener('pointercancel', rel); dive.addEventListener('contextmenu', e => e.preventDefault());
dive.addEventListener('click', () => { if (dive.dataset.skip) { delete dive.dataset.skip; return } go(1) });

const ndc = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2] };
const calmHere = () => Math.abs(eng.k) < .16;
function hover(e) {
  if (!eng || e.pointerType !== 'mouse') return; const { w, hit } = eng.pick(...ndc(e)); const o = hit?.object, u = o?.userData || {};
  const hot = u.glasses || calmHere() && (u.dive || u.mo || u.app !== undefined || u.jump || u.lamp !== undefined || u.phone || u.boat); cv.style.cursor = hot ? 'pointer' : '';
  eng.worlds[4].hovered = w.key === 'apps' && u.app !== undefined ? u.app : -1; if (hit && w.hover && calmHere()) w.hover(hit.point, now, o);
}
function tap(e) {
  if (!eng) return; const { w, hit } = eng.pick(...ndc(e)); if (!hit) return; const o = hit.object, u = o.userData;
  if (u.glasses) return find(w); if (!calmHere()) return; if (u.dive) { pluck(6); return go(1) } if (u.jump) { pluck(4); return travel(u.jump) }
  if (u.app !== undefined) { pluck(u.app); eng.worlds[4].hovered = u.app; return open(appHTML(APPS[u.app], true), 'card') }
  if (u.mo) { w.wave(now); pluck(taps); return bubble(L(LAUGH[taps++ % LAUGH.length])) }
  pluck(Math.floor(Math.random() * 7), .12); w.tap(hit.point, now, o);
}
dlg.addEventListener('close', () => { if (eng) eng.worlds[4].hovered = -1 });
let taps = 0, bt; const bubble = m => { const b = $('#bubble'); b.textContent = m; b.classList.add('on'); clearTimeout(bt); bt = setTimeout(() => b.classList.remove('on'), 2600) };
const toast = (h, ms = 5200) => { const b = $('#toast'); b.innerHTML = h; b.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => b.classList.remove('on'), ms) };

/* ---------- the seven spare pairs ---------- */
function pocket() { const n = store.found.length; $('#pocket').innerHTML = n ? WORLDS.map(w => `<i class="${store.found.includes(w.k) ? 'on' : ''}"></i>`).join('') : ''; $('#wear').hidden = n < N; $('#wear').textContent = T(xr ? 'off2' : 'wear'); }
function find(w) { if (!store.found.includes(w.key)) store.found.push(w.key); save(); [0, 2, 4, 6].forEach((n, i) => setTimeout(() => pluck(n, .22), i * 90)); w.glasses.userData.gone = now; const n = N - store.found.length; toast(`<b>${T('found')}</b> ${n ? T('left', { n }) : T('all')}`); pocket(); }
function xray(on) { xr = on; eng.setX(on); document.documentElement.classList.toggle('xray', on); pocket(); if (on) setTimeout(() => toast(T('xray', { t: eng.R.info.render.triangles.toLocaleString() }), 8000), 300); }
$('#wear').onclick = () => xray(!xr);

/* ---------- ask ---------- */
const hist = []; document.addEventListener('submit', async e => {
  if (e.target.id !== 'ask') return; e.preventDefault(); const q = $('#q').value.trim(), out = say.querySelector('.ans'); if (!q) return; const b = e.target.querySelector('button'); b.disabled = true; out.textContent = '…'; let a = '';
  try { const c = new AbortController(), x = setTimeout(() => c.abort(), 45000), r = await fetch('/api/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q, lang: ar ? 'ar' : 'en', history: hist.slice(-6) }), signal: c.signal }); clearTimeout(x); const j = await r.json(); if (r.ok && j.answer) { a = j.answer; hist.push({ q, a }); $('#q').value = '' } else if (r.status === 429) a = T('busy'); else if (r.status === 402) a = T('done') } catch { }
  out.textContent = a || T('off'); b.disabled = false;
});

/* ---------- language and chrome ---------- */
function chrome() {
  const h = document.documentElement; h.lang = ar ? 'ar' : 'en'; h.dir = ar ? 'rtl' : 'ltr'; if (eng) eng.view.dir = ar ? -1 : 1;
  $('#me').textContent = ar ? 'محمد الشواف' : 'Mohamed Elshawaf'; $('#short').textContent = T('short'); $('#lang').textContent = T('lang'); $('#lang').setAttribute('aria-label', ar ? 'English' : 'العربية'); $('#snd').setAttribute('aria-label', T('sound')); $('#snd').title = T('sound'); dive.querySelector('span').textContent = T('closer'); dive.title = T('hold'); $('#hint').textContent = T('hint');
  $('#dots').innerHTML = WORLDS.map((w, i) => `<button aria-label="${L(w.n)}"><span>${L(w.n)}</span></button>`).join(''); $('#dots').querySelectorAll('button').forEach((b, i) => b.onclick = () => travel(i)); shown = ''; words(Math.round(s)); pocket();
}
$('#lang').onclick = () => { ar = !ar; store.lang = ar ? 'ar' : 'en'; save(); chrome() }; $('#snd').onclick = () => sound(!soundOn); $('#short').onclick = () => short(); $('#me').onclick = () => travel(0);

/* ---------- start ---------- */
const load = src => new Promise((r, j) => { const i = new Image(); i.onload = () => { const t = new THREE.Texture(i); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.anisotropy = 8; t.generateMipmaps = true; t.needsUpdate = true; r(t) }; i.onerror = j; i.src = src });
async function start() {
  const h = WORLDS.findIndex(w => '#' + w.k === location.hash); if (h > 0) s = to = anchor = h; else if (store.lap) s = to = anchor = N * ((store.lap - 1) % 3 + 1); chrome(); // finished a lap before: start in the changed world
  try {
    const [body, arm] = await Promise.all([load('av/body.webp'), load('av/arm.webp'), document.fonts.load('400 100px Lalezar', 'SHAWAF'), document.fonts.load('400 100px Lalezar', 'الشواف'), document.fonts.load('600 40px Alexandria', 'Aa')].map(p => p.catch ? p : p));
    const ws = buildWorlds({ body, arm }); eng = createEngine(cv, ws);
  } catch (e) { console.error(e); document.documentElement.classList.add('nogl'); open(`<p>${T('nogl')}</p>` + plain(), 'plain'); return }
  const V = eng.view; V.dpr = Math.min(devicePixelRatio || 1, 1.75); V.dir = ar ? -1 : 1; eng.resize(); addEventListener('resize', () => eng.resize());
  eng.worlds[5].onLamp = (i, on) => say.querySelector(`.lamps [data-l="${i}"]`)?.classList.toggle('on', !!on);
  eng.worlds.forEach(w => { if (store.found.includes(w.key)) w.glasses.visible = false, w.glasses.userData.hid = 1 });
  const s0 = s; let last = performance.now(), slow = 0, fr = 0; const lens = new THREE.Vector3();
  const step = (dt, n) => {
    now = n; if (held) { to += dt * .62; idle = 0 } if (idle > 0 && !drag) { idle -= dt; if (idle <= 0) { idle = 0; settle() } }
    if (!calm) { const w = 2.5, a = w * w * (to - s) - 2 * w * vel; vel += a * dt; s += vel * dt; if (Math.abs(to - s) < .0004 && Math.abs(vel) < .0004) { s = to; vel = 0 } }
    V.px += (px * (calm ? 0 : 1) * (V.tall ? 0 : 1) - V.px) * Math.min(1, dt * 4); V.py += (py * (calm ? 0 : 1) * (V.tall ? 0 : 1) - V.py) * Math.min(1, dt * 4);
    eng.worlds.forEach(w => { const u = w.glasses.userData; if (u.gone !== undefined && !u.hid) { const q = (n - u.gone) / .5; w.glasses.scale.multiplyScalar(.86); if (q > 1) { u.hid = 1; w.glasses.visible = false } } if (w.dirty) { w.dirty = false; eng.dropThumbs() } });
    const i = Math.round(s), k = Math.abs(s - i); if (Math.abs(s - s0) > .6) document.documentElement.classList.add('went'); eng.worlds[0].lens2.value = eng.thumb(4 + Math.round(s / N) * N);
    eng.render(s, calm ? 4 : n, dt);
    const o = calm ? 1 : Math.max(0, Math.min(1, (.17 - k) / .1)); tone(i); if (o > 0) words(i); say.style.opacity = o; say.style.transform = calm ? '' : `scale(${1 + (s - i) * 1.6})`; say.inert = o < .5; document.documentElement.style.setProperty('--w', o); hum(s, vel);
    if (mod(i, N) === 0) { const r = eng.worlds[0].rig; lens.set(3.2, 6.6, .1).applyMatrix4(r.matrixWorld).project(eng.cam); $('#bubble').style.transform = `translate(${(lens.x * .5 + .5) * V.w}px,${(.5 - lens.y * .5) * V.h}px)` } else $('#bubble').classList.remove('on');
  };
  const loop = t => { const dt = Math.min(.05, (t - last) / 1000), raw = t - last; last = t; step(dt, t / 1000); if (++fr > 40 && raw < 200) { slow = slow * .95 + raw * .05; if (slow > 26 && V.dpr > .8) { V.dpr *= .82; eng.resize(); slow = 0; fr = 0 } } window.__deep.raf = requestAnimationFrame(loop) };
  window.__deep = { eng, step, set: v => { s = to = anchor = v; vel = 0 }, get s() { return s }, stop() { cancelAnimationFrame(this.raf) }, find: k => find(eng.worlds[k]), xray, pose(x, y) { V.px = px = x; V.py = py = y } };
  step(.016, performance.now() / 1000); document.documentElement.classList.add('ready');
  addEventListener('hashchange', () => { const j = WORLDS.findIndex(w => '#' + w.k === location.hash); if (j >= 0) travel(j) });
  window.__deep.raf = requestAnimationFrame(loop);
}
start();
