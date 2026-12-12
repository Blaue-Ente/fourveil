// The island of the first screen: real block pictures of the game, dug with the mouse.
// Deep inside lies the veil to the next world.
import * as THREE from '../lib/three.module.js';

const N = 17, H = 22, MID = 8;
const T = { grassTop: 0, grassSide: 1, dirt: 2, stone: 3, sand: 4, water: 5, logSide: 6, logTop: 7, leaves: 8, birchSide: 11, birchTop: 12, birchLeaves: 13,
  coal: 19, iron: 20, gold: 21, diamond: 22, tall: 25, red: 26, yellow: 27, torch: 31, chestTop: 34, chestSide: 35, chestFront: 36, berry: 37, mushroom: 38,
  skyTop: 43, skySide: 44, skyStone: 45, cloud: 46, cloudOre: 47, skyBush: 48, ancient: 49, veil: 50, deep: 60, mossTop: 61, mossSide: 62, stem: 63,
  tower: 85, tile: 86, echo: 90 };
// id: [side, top, bottom, flags]
const B = {
  1: [T.grassSide, T.grassTop, T.dirt], 2: [T.dirt, T.dirt, T.dirt], 3: [T.stone, T.stone, T.stone], 4: [T.sand, T.sand, T.sand], 5: [T.water, T.water, T.water, 'w'],
  6: [T.logSide, T.logTop, T.logTop], 7: [T.leaves, T.leaves, T.leaves], 8: [T.birchSide, T.birchTop, T.birchTop], 9: [T.birchLeaves, T.birchLeaves, T.birchLeaves],
  10: [T.coal, T.coal, T.coal], 11: [T.iron, T.iron, T.iron], 12: [T.gold, T.gold, T.gold], 13: [T.diamond, T.diamond, T.diamond],
  14: [T.tall, 0, 0, 'x'], 15: [T.red, 0, 0, 'x'], 16: [T.yellow, 0, 0, 'x'], 17: [T.chestFront, T.chestTop, T.chestSide], 18: [T.berry, 0, 0, 'x'], 19: [T.mushroom, 0, 0, 'x'],
  20: [T.skySide, T.skyTop, T.dirt], 21: [T.skyStone, T.skyStone, T.skyStone], 22: [T.cloud, T.cloud, T.cloud], 23: [T.cloudOre, T.cloudOre, T.cloudOre], 24: [T.skyBush, 0, 0, 'x'],
  25: [T.ancient, T.ancient, T.ancient], 26: [T.veil, T.veil, T.veil, 'g'],
  30: [T.deep, T.deep, T.deep], 31: [T.mossSide, T.mossTop, T.deep], 32: [T.stem, T.stem, T.stem], 33: ['cap', 'cap', 'cap', 'g'], 34: ['glass', 'glass', 'glass', 'g'], 35: ['lava', 'lava', 'lava', 'g'],
  36: ['root', 0, 0, 'x'],
  40: [T.tower, T.tower, T.tower], 41: [T.tile, T.tile, T.tile], 42: ['lamp', 'lamp', 'lamp', 'g'], 43: [T.echo, T.echo, T.echo],
};

const rand = seed => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9E3779B9 | 0) >>> 0) / 4294967296;

function shape(r, top, thick, rough) {
  const out = [];
  for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
    const dx = x - MID, dz = z - MID, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
    const edge = 7.2 + Math.sin(a * 3 + rough) * 0.8 + Math.cos(a * 5 - rough) * 0.5;
    if (d > edge) continue;
    const hill = Math.round(Math.max(0, 1.7 * Math.cos((dx + 2.5) * 0.42) * Math.cos((dz + 3) * 0.4)));
    const y1 = top + hill, y0 = Math.round(top - thick * Math.pow(1 - d / (edge + 0.6), 0.7) - r() * 1.4);
    out.push([x, z, Math.min(y0, top), y1, d]);
  }
  return out;
}

function tree(set, x, y, z, log, leaf, tall, r) {
  for (let i = 0; i < tall; i++) set(x, y + i, z, log);
  for (let dy = -2; dy <= 1; dy++) { const w = dy < 0 ? 2 : 1;
    for (let dx = -w; dx <= w; dx++) for (let dz = -w; dz <= w; dz++) {
      if (Math.abs(dx) === w && Math.abs(dz) === w && (dy >= 0 || r() < 0.6)) continue;
      set(x + dx, y + tall + dy, z + dz, leaf, true);
    } }
}

const build = [
  // The Earth
  (set, r) => {
    for (const [x, z, y0, y1, d] of shape(r, 10, 8, 1)) {
      const pond = Math.hypot(x - 12, z - 11.5) < 2.3;
      for (let y = y0; y <= y1; y++) {
        const deep = y1 - y, q = r();
        set(x, y, z, deep === 0 ? (pond ? 5 : Math.hypot(x - 12, z - 11.5) < 3.5 ? 4 : 1) : deep < 3 ? (pond && deep < 2 ? 4 : 2) : q < .05 ? 10 : q < .09 ? 11 : q < .11 && y < 6 ? 12 : q < .13 && y < 5 ? 13 : 3);
      }
      if (!pond && d < 6.4 && Math.hypot(x - 12, z - 11.5) > 3.5 && r() < .2) set(x, y1 + 1, z, [14, 14, 15, 16, 18][r() * 5 | 0]);
    }
    tree(set, 4, 12, 5, 6, 7, 5, r); tree(set, 11, 11, 3, 8, 9, 5, r); set(7, 11, 12, 17);
  },
  // The Sky
  (set, r) => {
    for (const [x, z, y0, y1, d] of shape(r, 11, 7, 2.4)) {
      for (let y = y0; y <= y1; y++) { const deep = y1 - y, q = r(); set(x, y, z, deep === 0 ? 20 : deep < 2 ? 2 : q < .1 ? 23 : 21); }
      if (d < 6 && r() < .12) set(x, y1 + 1, z, 24);
    }
    for (const [cx, cy, cz, w] of [[1, 8, 13, 3], [14, 7, 2, 3], [14, 10, 14, 2]]) for (let dx = -w; dx <= w; dx++) for (let dz = -2; dz <= 2; dz++) if (Math.abs(dx) / w + Math.abs(dz) / 2 < 1.5) set(cx + dx, cy, cz + dz, 22, true);
    for (let i = 0; i < 6; i++) { set(5, 12 + i, 5, 25); set(11, 12 + i, 5, 25); }
    for (let x = 5; x <= 11; x++) set(x, 17, 5, 25);
  },
  // The Underworld
  (set, r) => {
    for (const [x, z, y0, y1, d] of shape(r, 9, 8, 4)) {
      const lava = Math.hypot(x - 11.5, z - 11) < 2.1;
      for (let y = y0; y <= y1; y++) { const deep = y1 - y, q = r(); set(x, y, z, deep === 0 ? (lava ? 35 : 31) : q < .07 ? 34 : q < .1 ? 13 : 30); }
      if (!lava && d < 6.2 && r() < .16) set(x, y1 + 1, z, 36);
    }
    for (const [x, z, t, w] of [[4, 5, 6, 3], [11, 4, 4, 2], [5, 12, 3, 2]]) {
      for (let i = 1; i <= t; i++) set(x, 9 + i, z, 32);
      for (let dx = -w; dx <= w; dx++) for (let dz = -w; dz <= w; dz++) if (dx * dx + dz * dz <= w * w + .6) { set(x + dx, 10 + t, z + dz, 33, true); if (dx * dx + dz * dz <= (w - 1) ** 2) set(x + dx, 11 + t, z + dz, 33, true); }
    }
  },
  // The Ancient Tower
  (set, r) => {
    for (let y = 2; y < 21; y++) for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) {
      const d = Math.hypot(x - MID, z - MID), broken = y > 15 && (x + z * .6) > 34 - y + r() * 3;
      if (d > 6.6 || broken) continue;
      const floor = y % 6 === 2, wall = d > 5.4, open = !floor && y % 6 > 2 && y % 6 < 5 + 1 && (Math.abs(x - MID) < 2 || Math.abs(z - MID) < 2);
      if (y < 4) set(x, y, z, 40);
      else if (wall && !open) set(x, y, z, y % 6 === 1 ? 43 : 40);
      else if (floor && d < 6) set(x, y, z, 41);
      else if (y % 6 === 1 && d < 1.2) set(x, y, z, 42);
    }
    for (let y = 4; y < 8; y++) set(8, y, 8, 40);
  },
];
const VEIL = [[8, 6, 8], [8, 7, 8], [8, 5, 8], [8, 5, 8]];
const LIGHT = [
  { sun: 0xfff1d2, power: 3.0, fill: 0xbfe0ff, ground: 0x6b5a3c, fp: 1.5 },
  { sun: 0xffffff, power: 3.2, fill: 0xe6f1ff, ground: 0x9fb4d8, fp: 1.9 },
  { sun: 0x7fd8cf, power: 0.9, fill: 0x28556a, ground: 0x7a2c16, fp: 1.5 },
  { sun: 0xffd9a0, power: 2.4, fill: 0xb7a8d8, ground: 0x4a3c58, fp: 1.3 },
];

export class Island {
  constructor(canvas, models, on) {
    this.canvas = canvas; this.on = on; this.models = models; this.world = 0; this.dug = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(32, 1, 1, 200);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.position.set(14, 26, 12); this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 }); this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.normalBias = 0.05;
    this.fill = new THREE.HemisphereLight(0xffffff, 0x444444, 1.5); this.scene.add(this.sun, this.fill);
    this.veilLight = new THREE.PointLight(0x9a7bff, 0, 14, 1.6); this.root.add(this.veilLight);
    const tex = this.tex = new THREE.TextureLoader().load('img/atlas.png', () => this.load(0));
    tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide });
    this.glow = new THREE.MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: 0.4, side: THREE.DoubleSide });
    this.waterMat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, opacity: 0.78, depthWrite: false });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.gmesh = new THREE.Mesh(new THREE.BufferGeometry(), this.glow); this.wmesh = new THREE.Mesh(new THREE.BufferGeometry(), this.waterMat);
    this.root.add(this.mesh, this.gmesh, this.wmesh);
    this.box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01)), new THREE.LineBasicMaterial({ color: 0xffffff })); this.box.visible = false; this.root.add(this.box);
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(1.5, .55, 16, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xb9a0ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, alphaMap: fade() })); this.root.add(this.beam);
    this.bits = []; this.yaw = 0.7; this.pitch = 0.42; this.spin = 0; this.drop = 1; this.ray = new THREE.Raycaster(); this.pt = new THREE.Vector2(9, 9);
    this.listen(); new ResizeObserver(() => this.size()).observe(canvas); this.size();
    this.seen = true; new IntersectionObserver(e => { this.seen = e[0].isIntersecting; }).observe(canvas);
    let last = performance.now(); r.setAnimationLoop(t => { const raw = Math.max(0, (t - last) / 1000), dt = Math.min(.12, raw); last = t; this.rise = 1 - Math.exp(-4 * Math.min(1, raw)); if (this.seen) this.tick(dt, t / 1000); });
  }
  key(x, y, z) { return x + N * (z + N * y); }
  at(x, y, z) { return x < 0 || z < 0 || y < 0 || x >= N || z >= N || y >= H ? 0 : this.b[this.key(x, y, z)]; }
  load(w) {
    this.world = w; this.b = new Uint8Array(N * N * H); this.won = false; const r = rand(77 + w * 13);
    build[w]((x, y, z, id, soft) => { if (x < 0 || z < 0 || y < 0 || x >= N || z >= N || y >= H) return; const k = this.key(x, y, z); if (soft && this.b[k]) return; this.b[k] = id; }, r);
    const v = VEIL[w]; this.b[this.key(...v)] = 26; this.veil = v; this.veilLight.position.set(v[0] - MID, v[1] + .5, v[2] - MID);
    const L = LIGHT[w]; this.sun.color.set(L.sun); this.sun.intensity = L.power; this.fill.color.set(L.fill); this.fill.groundColor.set(L.ground); this.fill.intensity = L.fp;
    this.geometry(); this.pets(w); this.drop = this.calm ? 0 : 1;
  }
  go(w) { if (w === this.world && !this.leaving) return; if (this.calm) { this.load(w); this.on.world(w); return; } this.leaving = { to: w, t: 0 }; }
  tile(t) { return typeof t === 'string' ? Island.named[t] ?? 0 : t; }
  geometry() {
    const bags = { n: [], g: [], w: [] }; for (const k in bags) bags[k] = { p: [], u: [], c: [], i: [], nn: [] };
    const face = (g, pts, t, n, shade) => {
      const i = g.p.length / 3, u = (t % 16) / 16, v = 1 - (Math.floor(t / 16) + 1) / 16, e = .0008, s = 1 / 16;
      pts.forEach((q, k) => { g.p.push(q[0] - MID - .5, q[1], q[2] - MID - .5); g.nn.push(...n); g.u.push(...[[u + e, v + e], [u + s - e, v + e], [u + s - e, v + s - e], [u + e, v + s - e]][k]); const a = shade[k]; g.c.push(a, a, a); });
      g.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
    };
    const full = id => id && !(B[id][3] === 'x' || B[id][3] === 'w');
    const F = [[[1, 0, 0], [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]]], [[0, 1, 0], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]]];
    for (let y = 0; y < H; y++) for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) {
      const id = this.b[this.key(x, y, z)]; if (!id) continue; const d = B[id];
      if (d[3] === 'x') { for (const [a, b, c, e] of [[.15, .15, .85, .85], [.85, .15, .15, .85]]) face(bags.g, [[x + a, y, z + b], [x + c, y, z + e], [x + c, y + .9, z + e], [x + a, y + .9, z + b]], this.tile(d[0]), [0, 1, 0], [.72, .72, .95, .95]); continue; }
      const g = d[3] === 'g' ? bags.g : d[3] === 'w' ? bags.w : bags.n;
      for (const [n, pts] of F) {
        const o = this.at(x + n[0], y + n[1], z + n[2]); if (full(o) || (o === id && d[3] === 'w')) continue;
        const t = this.tile(n[1] > 0 ? d[1] : n[1] < 0 ? d[2] : d[0]);
        const shade = pts.map(q => { if (d[3]) return 1; let dark = 0; const s = q.map((v, k) => n[k] ? n[k] : v * 2 - 1), ax = [0, 1, 2].filter(k => !n[k]);
          const a = [x, y, z].map((v, k) => v + n[k]), b = a.slice(), c = a.slice(); b[ax[0]] += s[ax[0]]; c[ax[1]] += s[ax[1]]; const e = b.slice(); e[ax[1]] += s[ax[1]];
          if (full(this.at(...b))) dark++; if (full(this.at(...c))) dark++; if (full(this.at(...e))) dark++; return 1 - dark * .17; });
        face(g, pts.map(q => [x + q[0], y + (d[3] === 'w' && q[1] ? .88 : q[1]), z + q[2]]), t, n, shade);
      }
    }
    for (const [m, g] of [[this.mesh, bags.n], [this.gmesh, bags.g], [this.wmesh, bags.w]]) {
      m.geometry.dispose(); const q = m.geometry = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(g.nn, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); q.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); q.setIndex(g.i);
    }
    const v = this.veil; this.bare = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].some(d => !full(this.at(v[0] + d[0], v[1] + d[1], v[2] + d[2]))) && this.dug > 0;
    if (this.bare && !this.won) { this.won = true; this.open(); this.on.found(this.world); }
  }
  open() { // the ground falls away around the veil, so it can be seen and reached
    const v = this.veil; for (let y = v[1]; y < H; y++) { const w = 1.3 + (y - v[1]) * .75; for (let x = 0; x < N; x++) for (let z = 0; z < N; z++) if ((y > v[1] || x !== v[0] || z !== v[2]) && Math.hypot(x - v[0], z - v[2]) < Math.min(w, this.world === 3 ? 2 : 4.2)) { const id = this.at(x, y, z); if (id && B[id][3] !== 'w') { this.b[this.key(x, y, z)] = 0; if (Math.random() < .3) this.burst([x, y, z], id, 2); } } }
    this.geometry(); this.beam.position.set(v[0] - MID, v[1] + 8, v[2] - MID);
  }
  top(x, z) { for (let y = H - 1; y >= 0; y--) { const id = this.at(x, y, z); if (id && B[id][3] !== 'x') return y + 1; } return 0; }
  pets(w) {
    if (this.pet) this.root.remove(this.pet.o); this.pet = null;
    const name = ['Fox', 'CloudLamb', 'GlowMole', 'MechOwl'][w], o = this.models && creature(this.models['animal:' + name], 1.5); if (!o) return;
    this.pet = { o, x: 10, z: 8, tx: 10, tz: 8, wait: 1, y: this.top(10, 8) }; this.root.add(o);
  }
  pick() {
    this.ray.setFromCamera(this.pt, this.cam); const o = this.ray.ray.origin.clone(), d = this.ray.ray.direction.clone(); this.root.worldToLocal(o); d.applyQuaternion(this.root.quaternion.clone().invert());
    o.x += MID + .5; o.z += MID + .5; let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z); const s = [Math.sign(d.x), Math.sign(d.y), Math.sign(d.z)], inv = [1 / Math.abs(d.x), 1 / Math.abs(d.y), 1 / Math.abs(d.z)];
    const t = [(s[0] > 0 ? x + 1 - o.x : o.x - x) * inv[0], (s[1] > 0 ? y + 1 - o.y : o.y - y) * inv[1], (s[2] > 0 ? z + 1 - o.z : o.z - z) * inv[2]];
    for (let i = 0; i < 260; i++) { if (this.at(x, y, z)) return [x, y, z]; const k = t[0] < t[1] ? (t[0] < t[2] ? 0 : 2) : (t[1] < t[2] ? 1 : 2); t[k] += inv[k]; if (k === 0) x += s[0]; else if (k === 1) y += s[1]; else z += s[2]; }
    return null;
  }
  dig(p) {
    const id = this.at(...p); if (id === 26) { this.on.enter((this.world + 1) % 4); this.go((this.world + 1) % 4); return; }
    this.b[this.key(...p)] = 0; if (this.at(p[0], p[1] + 1, p[2]) && B[this.at(p[0], p[1] + 1, p[2])][3] === 'x') this.b[this.key(p[0], p[1] + 1, p[2])] = 0;
    this.dug++; this.geometry(); this.on.dig(this.dug, id);
    this.burst(p, id, 9);
  }
  burst(p, id, n) {
    const t = this.tile(B[id][0]), g = new THREE.BoxGeometry(.22, .22, .22), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, ((t % 16) + .3 + uv.getX(i) * .25) / 16, 1 - (Math.floor(t / 16) + .6 - uv.getY(i) * .25) / 16);
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3));
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, B[id][3] === 'g' ? this.glow : this.mat); m.position.set(p[0] - MID + Math.random() - .5, p[1] + Math.random(), p[2] - MID + Math.random() - .5); this.root.add(m); this.bits.push({ m, v: new THREE.Vector3(Math.random() * 4 - 2, 2 + Math.random() * 3, Math.random() * 4 - 2), t: 1 }); }
  }
  digDeeper() { // for the keyboard and for the button: the next block on the way to the veil
    const v = this.veil; for (let y = H - 1; y >= v[1]; y--) if (this.at(v[0], y, v[2])) { this.dig([v[0], y, v[2]]); return; }
  }
  listen() {
    const c = this.canvas; let down = null;
    const place = e => { const r = c.getBoundingClientRect(); this.pt.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); this.over = e.pointerType !== 'touch'; };
    c.addEventListener('pointerdown', e => { place(e); down = { x: e.clientX, y: e.clientY, moved: false }; });
    addEventListener('pointermove', e => { if (e.target === c) place(e); if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.abs(dx) + Math.abs(dy) > 6) down.moved = true; if (down.moved) { this.yaw -= (e.movementX || 0) * .008; this.pitch = Math.max(.12, Math.min(1.1, this.pitch + (e.pointerType === 'touch' ? 0 : (e.movementY || 0) * .005))); this.spin = 0; } });
    addEventListener('pointerup', e => { if (down && !down.moved && e.target === c && !this.leaving) { place(e); const p = this.pick(); if (p) this.dig(p); } down = null; }); addEventListener('pointercancel', () => { down = null; });
    c.addEventListener('pointerleave', () => { this.over = false; });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.digDeeper(); } if (e.key === 'ArrowLeft') this.yaw -= .2; if (e.key === 'ArrowRight') this.yaw += .2; });
  }
  size() { const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.wide = w / h > 1.15; this.cam.updateProjectionMatrix(); }
  tick(dt, t) {
    if (!this.b) return;
    if (!this.calm) this.yaw += dt * .06;
    if (this.leaving) { const l = this.leaving; l.t += dt * 1.6; if (l.t >= 1) { this.leaving = null; this.load(l.to); this.on.world(l.to); } }
    this.drop -= this.drop * this.rise;
    const away = this.leaving ? this.leaving.t ** 2 : 0;
    const low = this.world === 3; this.root.position.set(0, (low ? -12.2 : -10) + Math.sin(t * .6) * (this.calm ? 0 : .22) - this.drop * 26 + away * 26, 0); this.root.scale.setScalar((low ? .84 : 1) * (1 - away * .35));
    const dist = this.wide ? 47 : 78, cx = Math.sin(this.yaw) * Math.cos(this.pitch), cz = Math.cos(this.yaw) * Math.cos(this.pitch);
    this.cam.position.set(cx * dist, Math.sin(this.pitch) * dist, cz * dist); this.cam.lookAt(0, 0, 0);
    const shift = this.wide ? -.21 : 0, up = this.wide ? 0 : -.085, w = this.canvas.width, h = this.canvas.height; this.cam.setViewOffset(w, h, w * shift, h * up, w, h);
    this.sun.position.set(14, 26, 12).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw * .9);
    this.veilLight.intensity = this.won ? 60 + Math.sin(t * 3) * 20 : 0; this.beam.material.opacity += ((this.won ? .55 + Math.sin(t * 2.4) * .1 : 0) - this.beam.material.opacity) * Math.min(1, dt * 5);
    const p = this.over && !this.leaving ? this.pick() : null; this.box.visible = !!p; if (p) this.box.position.set(p[0] - MID, p[1] + .5, p[2] - MID); this.canvas.style.cursor = p ? 'pointer' : 'grab';
    this.bits = this.bits.filter(b => { b.t -= dt; b.v.y -= 14 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.x += dt * 6; b.m.scale.setScalar(Math.max(.01, b.t)); if (b.t > 0) return true; this.root.remove(b.m); return false; });
    const a = this.pet; if (a) {
      const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
      if (d < .08) { a.wait -= dt; if (a.wait < 0) { const nx = 8 + Math.round(Math.random() * 8 - 4), nz = 8 + Math.round(Math.random() * 8 - 4); if (Math.abs(this.top(nx, nz) - this.top(Math.round(a.x), Math.round(a.z))) <= 1 && this.at(nx, this.top(nx, nz) - 1, nz) !== 5 && this.at(nx, this.top(nx, nz) - 1, nz) !== 35) { a.tx = nx; a.tz = nz; } a.wait = 1 + Math.random() * 3; } }
      else { a.x += dx / d * dt * 1.6; a.z += dz / d * dt * 1.6; a.o.rotation.y = Math.atan2(dx, dz); }
      const g = this.top(Math.round(a.x), Math.round(a.z)); a.y += (g - a.y) * Math.min(1, dt * 10); a.o.position.set(a.x - MID, a.y + (d > .08 && !this.calm ? Math.abs(Math.sin(t * 9)) * .12 : 0), a.z - MID); a.o.visible = g > 0;
    }
    this.r.render(this.scene, this.cam);
  }
}
function fade() { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); return new THREE.CanvasTexture(c); }
Island.named = { cap: 70, root: 71, glass: 72, lava: 73, lamp: 80 };

/** A creature of the game from its own boxes: [x,y,z, sx,sy,sz, qx,qy,qz,qw, r,g,b]. */
export function creature(parts, scale = 1) {
  if (!parts) return null; const o = new THREE.Group(), box = new THREE.BoxGeometry(1, 1, 1), low = Math.min(...parts.map(p => p[1] - p[4] / 2));
  parts.forEach((p, i) => {
    const glow = Math.max(p[10], p[11], p[12]) > 1, c = new THREE.Color().setRGB(Math.min(1, p[10]), Math.min(1, p[11]), Math.min(1, p[12]), THREE.SRGBColorSpace);
    const m = new THREE.Mesh(box, new (glow ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ color: c, polygonOffset: true, polygonOffsetFactor: -i * .6, polygonOffsetUnits: -i * 2 })); m.position.set(p[0], p[1] - low, p[2]); m.scale.set(p[3], p[4], p[5]); m.quaternion.set(p[6], p[7], p[8], p[9]); m.castShadow = true; o.add(m);
  });
  o.scale.setScalar(scale); return o;
}
export { THREE };
