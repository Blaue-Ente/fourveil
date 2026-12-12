import { Island, creature, THREE } from './island.js?v=10';
import { words, worlds, foods, friends, foes } from './words.js?v=10';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], REPO = 'Blaue-Ente/fourveil';
let lang = localStorage.getItem('lang') === 'bg' ? 'bg' : 'en', W = () => words[lang];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };

// ---- sound: small blocky noises, made here, off until asked for
let ac = null, loud = false;
function knock(f, d = .09, type = 'triangle', g = .12) { if (!loud) return; ac ??= new AudioContext(); const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .5, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v).connect(ac.destination); o.start(); o.stop(t + d); }
const chime = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => knock(f, .6, 'sine', .07), i * 90));
$('#sound').onclick = () => { loud = !loud; $('#sound').setAttribute('aria-pressed', loud); $('#sound').dataset.t = loud ? 'soundOn' : 'soundOff'; say(); knock(440); };

// ---- words
let hint = ['hint0'];
function say() {
  document.documentElement.lang = lang; $$('[data-t]').forEach(e => { const w = W()[e.dataset.t]; if (typeof w === 'string') e.textContent = w; });
  $('#lang').textContent = lang === 'en' ? 'БГ' : 'EN'; $('#lang').lang = lang === 'en' ? 'bg' : 'en';
  showHint(); drawWorlds(); sun(); lists(); card(); news();
}
$('#lang').onclick = () => { lang = lang === 'en' ? 'bg' : 'en'; localStorage.setItem('lang', lang); say(); };
function showHint(...h) {
  if (h.length) hint = h; const [k, v] = hint, w = W()[k], p = $('#hint'); p.textContent = typeof w === 'function' ? w(k === 'hintDig' ? v : W()['w' + v]) : w; p.append(' ');
  p.append(el('button', { className: 'go', textContent: W().deeper, onclick: () => island?.digDeeper() }));
}
addEventListener('scroll', () => $('.top').classList.toggle('away', scrollY > 60), { passive: true });

// ---- the island
let island = null, models = null; const been = new Set([0]);
const tabs = $$('#worldTabs button');
function atWorld(w) { document.body.dataset.world = w; been.add(w); tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === w)); }
tabs.forEach((b, i) => b.onclick = () => { island ? island.go(i) : atWorld(i); showHint('hintNew', i); });
fetch('data/models.json').then(r => r.json()).then(m => {
  models = m; stage();
  try {
    island = new Island($('#island'), m, {
      dig: n => { knock(150 + Math.random() * 90); if (!island.won) showHint('hintDig', n); }, found: w => { chime(); showHint('hintFound', (w + 1) % 4); },
      enter: () => chime(), world: w => { const all = been.size === 4; atWorld(w); showHint(...(been.size === 4 && !all || all && w === 0 ? ['hintAll'] : ['hintNew', w])); } });
    window.island = island;
  } catch (e) { $('#island').remove(); $('.digBar p').remove(); $('.hero').style.backgroundImage = 'url(img/w0-art.webp)'; $('.hero').style.backgroundSize = 'cover'; }
});

// ---- the worlds, painted and real
function drawWorlds() {
  $('#worldList').replaceChildren(...worlds.map((w, i) => {
    const t = w[lang], box = el('div', { className: 'cmp' }, el('img', { src: `img/w${i}.webp`, alt: t.h + ': ' + W().ingame, loading: 'lazy' }), el('img', { src: `img/w${i}-art.webp`, alt: t.h + ': ' + W().painted, className: 'art', loading: 'lazy' }), el('i'), el('span', { className: 'l', textContent: W().painted }), el('span', { className: 'r', textContent: W().ingame }));
    const line = el('input', { type: 'range', min: 0, max: 100, value: 50, oninput: () => box.style.setProperty('--x', line.value + '%') }); line.setAttribute('aria-label', W().drag); box.append(line);
    const s = el('article', { className: 'world' }, box, el('div', { className: 'wText' }, el('div', {}, el('h3', { textContent: t.h }), el('p', { textContent: t.p })), el('ul', {}, ...t.l.map(x => el('li', { textContent: x }))))); s.dataset.world = i; return s;
  }));
}

// ---- the day
const hour = $('#hour'), two = n => String(n).padStart(2, '0');
function sun() { const h = +hour.value; $('#clock').textContent = two(h) + ':00'; $('#sunImg').src = `img/hour/${two(h)}.webp`; $('#hourSays').textContent = W().hours.filter(x => x[0] <= h).pop()[1]; }
hour.oninput = sun; new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); for (let h = 0; h < 24; h++) new Image().src = `img/hour/${two(h)}.webp`; } }, { rootMargin: '800px' }).observe($('#hours'));

// ---- the creatures
let chosen = ['animal', 0], trust = 0, told = '';
const L = (a, i) => a[lang === 'en' ? i : i + 2];
function lists() {
  const make = (id, kind, all, name) => $(id).replaceChildren(el('h3', { textContent: name }), ...all.map((a, i) => { const b = el('button', { textContent: L(a, kind === 'animal' ? 3 : 2), onclick: () => { chosen = [kind, i]; trust = 0; told = ''; lists(); card(); show(); knock(330); } }); b.setAttribute('aria-pressed', chosen[0] === kind && chosen[1] === i); return b; }));
  make('#friends', 'animal', friends, W().friends); make('#foes', 'enemy', foes, W().foes);
}
function card() {
  const c = $('#card'), [kind, i] = chosen, a = (kind === 'animal' ? friends : foes)[i], name = L(a, kind === 'animal' ? 3 : 2), out = [el('h3', { textContent: name })], where = W()['w' + a[kind === 'animal' ? 2 : 1]];
  if (kind === 'enemy') out.push(el('p', { textContent: L(a, 3) }), el('p', { textContent: W().lives + ': ' + where }));
  else {
    const done = trust >= 100; out.push(el('p', { textContent: done ? W().tamed(name) + ' ' + (lang === 'en' ? 'It ' + L(a, 4) : L(a, 4)[0].toUpperCase() + L(a, 4).slice(1)) + '.' : told || (a[1] ? W().offer : W().special[a[0]]) }));
    if (a[1]) {
      out.push(el('div', { className: 'trust', role: 'img', ariaLabel: trust + ' / 100' }, el('b', { style: `width:${trust}%` })));
      if (done) out.push(el('div', { className: 'foods' }, el('button', { textContent: W().again, onclick: () => { trust = 0; told = ''; card(); } })));
      else { const pick = [...new Set([a[1], ...Object.keys(foods).filter((f, k) => (k + i) % 2 === 0)])].slice(0, 4).sort(); out.push(el('div', { className: 'foods' }, ...pick.map(f => el('button', { textContent: foods[f][lang === 'en' ? 0 : 1], onclick: () => feed(f === a[1]) })))); }
    } else out.push(el('p', { textContent: (lang === 'en' ? 'As a friend it ' : 'Като приятел ') + L(a, 4) + '.' }));
    out.push(el('p', { textContent: W().lives + ': ' + where }));
  }
  c.replaceChildren(...out);
}
function feed(good) { trust = Math.min(100, trust + (good ? 34 : 5)); told = good ? W().loves : W().not; jump = good ? 1 : .35; if (trust >= 100) { chime(); jump = 1.6; } else knock(good ? 520 : 200); card(); }
let show = () => {}, jump = 0;
function stage() {
  const cv = $('#stage'); let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch { return; } r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 60), sun = new THREE.DirectionalLight(0xfff2dd, 3); sun.position.set(3, 6, 4); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); s.add(sun, new THREE.HemisphereLight(0xe8f2ff, 0x6b5a48, 1.7));
  const ground = new THREE.Mesh(new THREE.CircleGeometry(3, 40), new THREE.ShadowMaterial({ opacity: .28 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; s.add(ground);
  let body = null, yaw = -.6, drag = null, seen = false, size = 1;
  show = () => { if (body) s.remove(body); const [k, i] = chosen, parts = models[k + ':' + (k === 'animal' ? friends : foes)[i][0]]; body = creature(parts); if (!body) return; s.add(body); const b = new THREE.Box3().setFromObject(body), v = b.getSize(new THREE.Vector3()); size = Math.max(v.y, v.x * .8, v.z * .8); body.userData.mid = v.y / 2; }; show();
  cv.onpointerdown = e => { drag = e.clientX; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (drag !== null) { yaw += (e.clientX - drag) * .01; drag = e.clientX; } }; cv.onpointerup = cv.onpointercancel = () => { drag = null; };
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(cv); const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; let last = 0;
  r.setAnimationLoop(t => { const dt = Math.min(.05, (t - last) / 1000); last = t; if (!seen || !body) return; const w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * r.getPixelRatio())) r.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, body.userData.mid + size * 1.1, size * 3.1); cam.lookAt(0, body.userData.mid, 0); cam.updateProjectionMatrix();
    if (drag === null && !calm) yaw += dt * .35; jump = Math.max(0, jump - dt * 1.4); body.rotation.y = yaw; body.position.y = calm ? 0 : Math.abs(Math.sin(jump * 9)) * jump * size * .35; r.render(s, cam); });
}

// ---- the newest version: asked of GitHub, so the page is never behind the game
let releases = null;
const day = d => new Date(d).toLocaleDateString(lang === 'en' ? 'en-GB' : 'bg-BG', { day: 'numeric', month: 'long', year: 'numeric' });
function news() {
  const box = $('#releases'); if (!releases?.length) { box.replaceChildren(el('p', { textContent: W().soon })); return; }
  const n = releases[0], zip = n.assets.find(a => /setup\.exe$/i.test(a.name)) || n.assets.find(a => /windows.*\.zip$/i.test(a.name)), bare = n.assets.find(a => /\.zip$/i.test(a.name));
  if (bare && bare !== zip) { $('#zip').href = bare.browser_download_url; $('#zip').hidden = false; }
  if (zip) for (const [a, i] of [['#download', '#dlInfo'], ['#download2', '#dlInfo2']]) { $(a).href = zip.browser_download_url; $(i).removeAttribute('data-t'); $(i).textContent = W().ver(n.tag_name.replace(/^v/, ''), day(n.published_at), Math.round(zip.size / 1048576)); }
  box.replaceChildren(...releases.slice(0, 6).map(r => {
    const part = (r.body || '').split(/^##\s*БГ\s*$/m), lines = (lang === 'bg' && part[1] ? part[1] : part[0]).split('\n').filter(l => /^\s*[-*]\s/.test(l)).map(l => l.replace(/^\s*[-*]\s+/, '').replace(/\*\*/g, ''));
    return el('article', { className: 'rel' }, el('time', { textContent: day(r.published_at), dateTime: r.published_at }), el('div', {}, el('h3', { textContent: r.name || r.tag_name }), el('ul', {}, ...lines.map(l => el('li', { textContent: l })))));
  }));
}
const from = (u, o) => fetch(u, o).then(r => r.ok ? r.json() : Promise.reject(r.status));
from('data/releases.json').then(d => { releases ??= d; news(); }).catch(() => {});
from(`https://api.github.com/repos/${REPO}/releases?per_page=6`, { headers: { Accept: 'application/vnd.github+json' } }).then(d => { const ok = d.filter(r => !r.draft && !r.prerelease); if (ok.length) { releases = ok; news(); } }).catch(() => {});
say();
