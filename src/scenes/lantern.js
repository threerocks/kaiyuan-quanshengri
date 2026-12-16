// 第九幕：安福门外灯轮，上元夜
import * as THREE from 'three';
import { rng, G, smooth, V, C, mat } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { hall, gatehouse, wallSeg, wardWall } from '../kit/arch.js';
import { trees, glows, SILK, petals } from '../kit/props.js';
import { Crowds, stand, quarter, fillQuarter, MEN, SKIRT, BOD, OFF, HUC, pk } from './common.js';
export const WHEEL_H = 59; // 二十丈
export function wheel(N = 50000, r = rng(9)) { // 五万盏
  const g = new THREE.Group(), parts = []; const b0 = new B(); b0.lathe('gold', 0, 0, 0, [[4.2, 0], [3.6, 1.2], [1.6, 2.2], [1.2, 4]], '#b8893a', 24); for (let i = 0; i < 16; i++) b0.cyl('cloth', 0, 3.6 + i * 3.2, 0, 1.15 - i * .05, 1.1 - i * .05, 3.2, SILK[i % SILK.length], 14); b0.lathe('gold', 0, 54.6, 0, [[.9, 0], [1.5, .9], [.6, 1.7], [.9, 2.3], [.3, 3.2], [.04, 4.4]], '#e8b84a', 20); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; b0.beam('plain', [[Math.cos(a) * 1, 52, Math.sin(a) * 1], [Math.cos(a) * 30, 0, Math.sin(a) * 30]], .05, .05, '#8a6a4a'); } g.add(b0.mesh());
  const L = 13; const R = []; let tot = 0; for (let i = 0; i < L; i++) { const t = i / (L - 1); const rad = (17.5 * Math.pow(1 - t, .72) + 2.2) * (1 + .1 * Math.sin(i * 1.9)); R.push(rad); tot += rad * rad + 12; } let left = N; const cols = ['#ffae42', '#ffc56a', '#ff8f3a', '#ffd58a', '#ff6f3a', '#ffe2a8'];
  for (let i = 0; i < L; i++) { const y = 8.5 + i * 3.6, rad = R[i]; const b = new B(); const ring = (q, yy, w, h, c, k = 'cloth') => { const pts = []; const m = Math.max(16, q * 3 | 0); for (let j = 0; j <= m; j++) { const a = j / m * 6.2832; pts.push([Math.cos(a) * q, yy, Math.sin(a) * q]); } b.beam(k, pts, w, h, c); }; ring(rad, y, .34, .9, SILK[i % SILK.length]); ring(rad, y + .9, .42, .14, '#e0ac3e', 'gold'); ring(rad, y - .12, .42, .14, '#e0ac3e', 'gold'); ring(rad * .66, y + .2, .2, .3, '#b8322a'); ring(rad * .34, y + .4, .2, .3, '#d8a63c'); const sp = Math.max(8, Math.round(rad * 1.5)); for (let j = 0; j < sp; j++) { const a = j / sp * 6.2832, c = Math.cos(a), s = Math.sin(a); b.beam('red', [[c * .9, y + .5, s * .9], [c * rad, y + .2, s * rad]], .14, .16, '#a02c1c'); b.quad('cloth', [c * rad - s * .28, y - 1.7, s * rad + c * .28], [c * rad + s * .28, y - 1.7, s * rad - c * .28], [c * rad + s * .28, y - .1, s * rad - c * .28], [c * rad - s * .28, y - .1, s * rad + c * .28], SILK[(i + j) % SILK.length]); }
    const n = i === L - 1 ? left : Math.round(N * (rad * rad + 12) / tot); left -= n; const p = []; for (let j = 0; j < n; j++) { const q = r(); const a = r() * 6.2832; let rr, yy; if (q < .34) { rr = rad + .25; yy = y - .2 + Math.floor(r() * 4) * .42; const st = Math.round(a / (.34 / rad)) * (.34 / rad); p.push([Math.cos(st) * rr, yy, Math.sin(st) * rr, .42, pk(r, cols)]); continue; } if (q < .6) { const k = Math.floor(r() * sp) / sp * 6.2832; rr = 1 + r() * (rad - 1); p.push([Math.cos(k) * rr, y + .05 + (r() < .5 ? .5 : 0), Math.sin(k) * rr, .36, pk(r, cols)]); continue; } if (q < .86) { const k = Math.floor(r() * sp) / sp * 6.2832; p.push([Math.cos(k) * (rad + .1), y - .3 - r() * 1.6, Math.sin(k) * (rad + .1), .36, pk(r, cols)]); continue; } rr = rad * (r() < .5 ? .66 : .34); p.push([Math.cos(a) * rr, y + .3 + r() * .5, Math.sin(a) * rr, .36, pk(r, cols)]); } const gp = glows(p, { i: .2 }); const w = new THREE.Group(); w.add(b.mesh({ cast: i % 2 === 0 }), gp); g.add(w); parts.push({ w, gp, i, dir: i % 2 ? 1 : -1 }); }
  g.userData = { parts }; return g;
}
export default {
  id: 'lantern', name: '上元灯轮', title: '上元灯轮', sub: '安福门外 · 正月十五夜', near: .4, far: 9000,
  env: { sun: [150, -20], lightDir: [138, 44], sunC: '#9fb6ff', sunI: .75, hemiS: '#33447e', hemiG: '#5a3a22', hemi: .55, env: .5, top: '#060a1e', mid: '#111c42', hor: '#2c2f5a', glow: '#000000', haze: 0, cloud: .35, cloudC: '#48507c', cloudLit: 0, stars: 1.5, moon: 1, moonP: [138, 40], disc: 0, fogC: '#2c2648', fogD: .0016, fogH: 45, fogS: 25, fogSun: '#2c2648', fogA: 0, exp: .92, bloom: .42, bth: 1.0, brad: .6, ray: 0, sat: 1.12, con: .3, vig: .5, night: 1, ao: .7 },
  build(S) { S.gy = 0.03;
    const r = rng(909), b = new B(); b.box('ground', 0, -.6, 0, 900, .6, 900, '#a88a64'); b.box('pave', 0, -.55, 20, 150, .58, 150, '#a8967c');
    b.push(0, 0, -62); gatehouse(b, { W: 42, D: 18, H: 10.5, n: 3, gw: 5.4, pw: 3 }); hall(b, { y: 10.5, bays: [4.4, 4.6, 4.6, 5, 4.6, 4.6, 4.4], deps: [4, 4.2, 4], H: 4.8, R: .3, dou: 3, eave: 3.6, hero: true, plat: .5, ext: .9, steps: false, lift: 1.2, front: (i) => i % 2 ? 'door' : 'win' }); for (const s of [1, -1]) wallSeg(b, s > 0 ? 20 : -330, s > 0 ? 330 : -20, 0, 9, 8, { k: 'plaster', col: '#b08a6c' }); b.pop();
    for (const s of [1, -1]) wardWall(b, s * 78, -50, s * 78, 200, 3); wardWall(b, -78, 130, 78, 130, 3); S.add(b.mesh()); const W = wheel(); S.add(W); const pt = W.userData.parts;
    // 百枝灯树两株（高八十尺）
    for (const s of [1, -1]) { const t = new B(), gl = []; t.cyl('gold', 0, 0, 0, .5, .12, 23.6, '#a8782e', 12); for (let i = 0; i < 100; i++) { const u = i / 100, a = i * 2.4, y = 3 + u * 20, q = 6.2 * Math.pow(1 - u, .8) + .6; const c = Math.cos(a), z = Math.sin(a); t.beam('gold', [[0, y - .6, 0], [c * q * .6, y - .1, z * q * .6], [c * q, y + .5, z * q]], .08, .08, '#b8893a'); for (let k = 0; k < 4; k++) gl.push([s * 52 + c * q * (1 - k * .16), y + .62 - k * .12, -20 + z * q * (1 - k * .16), .75, '#ffb84e']); } const m = t.mesh(); m.position.set(s * 52, 0, -20); S.add(m); S.add(glows(gl, { i: .9 })); }
    quarter(S, r, [...fillQuarter(r, -240, -50, -82, 220, 21, 20), ...fillQuarter(r, 82, -50, 240, 220, 21, 20), ...fillQuarter(r, -78, 134, 78, 260, 21, 20)], { near: (q) => Math.abs(q.x) < 110 && q.z < 160 }); S.add(trees('huai', Array.from({ length: 70 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * 73, z: -40 + (i >> 1) * 5.2, s: .75 + r() * .3 })), { seed: 15, tint: '#b8a890' }));
    // 灯下踏歌：长安、万年少女妇千余人，分环携手
    const rings = []; let dn = 0; [21, 24.2, 27.4, 31, 34.8, 38.8].forEach((R, k) => { const g = new THREE.Group(), c = new Crowds({ add: (m) => g.add(m) }); const n = Math.round(6.2832 * R / 1.07); for (let i = 0; i < n; i++) { const a = i / n * 6.2832; c.put(pk(r, ['dancer', 'dancer', 'lady3', 'lady']), { x: Math.cos(a) * R, z: Math.sin(a) * R, ry: Math.atan2(-Math.cos(a), -Math.sin(a)) + (k % 2 ? .5 : -.5), c1: pk(r, SKIRT), c2: pk(r, BOD), md: k % 2 ? 14 : 4, fq: 3.3, am: .62, ph: (i % 2) * .02, s: .96 + r() * .06 }); dn++; } c.done(); S.add(g); rings.push([g, k % 2 ? -1 : 1, R]); }); this.dancers = dn;
    const cr = new Crowds(S); stand(cr, r, 1300, () => { const a = r() * 6.2832, q = 43.5 + Math.pow(r(), 1.4) * 30; const x = Math.cos(a) * q * 1.05, z = Math.sin(a) * q + 4; return { x, z, ry: Math.atan2(-x, -z) + (r() - .5) * .5, md: r() < .3 ? 9 : 0, fq: 3.3, am: .6 }; }, { mix: [.46, .46, .08] }); for (let i = -9; i <= 9; i++) cr.put(i % 2 ? 'lady' : 'guard:flag', { x: i * 1.9, y: 11.2, z: -54.6, ry: 0, c1: i % 2 ? pk(r, SKIRT) : '#8a2c1c', c2: i % 2 ? pk(r, BOD) : '#d8a63c', ph: r() }); cr.put('emperor', { x: 0, y: 11.2, z: -54.2, ry: 0, c1: '#c98a2a', s: 1.1 }); cr.done();
    const gl = []; for (let i = 0; i < 260; i++) { const s = i % 2 ? 1 : -1; gl.push([s * (84 + r() * 150), 2.3, -44 + r() * 250, 2, '#ff9c3a']); } for (let i = -8; i <= 8; i++) gl.push([i * 2.5, 14.8, -53.6, 2.2, '#ffa84a']); for (let i = 0; i < 320; i++) { const a = r() * 6.2832, q = 44 + r() * 30; gl.push([Math.cos(a) * q * 1.05, 1.25 + r() * .4, Math.sin(a) * q + 4, .8, pk(r, ['#ff8a2e', '#ffb454', '#ff6a3a'])]); } S.add(glows(gl, { i: 1 })); const lt = []; for (const [y, i, c] of [[12, 1250, '#ff9a42'], [28, 1900, '#ffa850'], [46, 1200, '#ffb866']]) { const p = new THREE.PointLight(c, i, 190, 1.75); p.position.set(0, y, 0); S.add(p); lt.push([p, i]); } const fr = new THREE.PointLight('#ff9a4c', 260, 90, 1.5); fr.position.set(6, 10, 52); S.add(fr);
    S.onUpdate((t) => { for (const { w, gp, i, dir } of pt) { w.rotation.y = dir * t * (.1 + i * .006) + i; const on = smooth(.4 + i * .34, 1.6 + i * .34, t); gp.material.uniforms.uOn.value = on; } const all = smooth(.4, 6, t); for (const [p, i] of lt) p.intensity = i * all * (.94 + .06 * Math.sin(t * 7)); for (const [g, d, R] of rings) g.rotation.y = d * t * .42 / R; });
  },
  shots: [
    { d: 10, p: [[7, 1.9, 62], [4, 2.6, 52]], l: [[0, 14, 0], [0, 27, 0]], f: [52, 62], sh: 70, sc: .6, e: 'soft' },
    { d: 8, p: [[40.6, 2.0, 18], [33.6, 1.9, 29]], l: [[28, 1.9, 10], [22, 2.1, 17]], f: [40, 38], sh: 30, ap: .14, fo: 9, e: 'lin' },
    { d: 9, p: [[-52, 14, 48], [-20, 34, 66], [26, 46, 62]], l: [[0, 20, 0], [0, 27, 0], [0, 29, 0]], f: [46, 50], sh: 80, sc: .8, e: 'soft' },
    { d: 8, p: [[0, 33.5, -84], [0, 42, -104]], l: [[0, 24, 0], [0, 22, 10]], f: [46, 52], sh: 110, sc: .7, e: 'io' },
  ],
  caps: [
    { t: 2.2, d: 7.6, q: '於京師安福門外作燈輪，高二十丈/衣以錦綺，飾以金玉/燃五萬盞燈，簇之如花樹', s: '張鷟《朝野僉載》卷三' },
    { t: 10.4, d: 7.2, q: '妙簡長安、萬年少女婦千餘人/於燈輪下踏歌三日夜', s: '《朝野僉載》卷三' },
    { t: 18.4, d: 8.4, q: '火樹銀花合，星橋鐵鎖開/暗塵隨馬去，明月逐人來', s: '蘇味道《正月十五夜》', left: 1 },
    { t: 27.6, d: 6.8, q: '歡樂之極/未始有之', s: '《朝野僉載》卷三' },
  ],
  facts: [
    { k: '灯轮', q: '睿宗先天二年正月十五、十六夜，於京師安福門外作燈輪，高二十丈，衣以錦綺，飾以金玉，燃五萬盞燈，簇之如花樹。', s: '张鷟《朝野佥载》卷三', v: '灯轮高 59 米（二十丈，一尺约 0.295 米）。灯共 50000 盏，逐盏生成，分在十三层转轮上。', n: '层层转轮的样子参考莫高窟第 220 窟北壁药师经变中的灯轮；层数和转动方式是推想。这件事发生在 713 年，同年十二月改元开元。' },
    { k: '踏歌的人', q: '妙簡長安、萬年少女婦千余人，衣服、花釵、媚子亦稱是，於燈輪下踏歌三日夜。', s: '同上', v: '六圈舞者共一千余人。' },
    { k: '百枝灯树', q: '韓國夫人置百枝燈樹，高八十尺，豎之高山。上元夜點之，百里皆見。', s: '《开元天宝遗事》卷四', v: '灯轮两侧各立一株百枝灯树，高 23.6 米。', n: '这是另一年、另一处的灯，放在这里是本片的合并。' },
    { k: '没有出现的东西', s: '本片说明', v: '文献中没有见到这一夜放烟花或孔明灯的记载，所以片中没有。' },
  ],
};
