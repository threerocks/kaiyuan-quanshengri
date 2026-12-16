// 第三幕：大明宫含元殿，元正大朝会
import * as THREE from 'three';
import { rng, G, smooth, V } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { hall, gatehouse, rail, steps, roof, wallSeg } from '../kit/arch.js';
import { trees, mist, drum, sign, glows, smoke, R4 } from '../kit/props.js';
import { Crowds, OFF, HUC, pk } from './common.js';
import { terrain } from './city.js';
import { fillQuarter, quarter } from './common.js';
const ST = '#8fa3a0'; // 青石
/** 坡道：分段实心砌体 + 青石栏 */
function ramp(b, pts, w) { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; const dx = c[0] - a[0], dz = c[2] - a[2], L = Math.hypot(dx, dz); const ux = dx / L, uz = dz / L, sx = -uz * w / 2, sz = ux * w / 2; const e = w / 2 * (i ? 1 : 0), f = w / 2; const A = [a[0] - ux * e, a[1], a[2] - uz * e], D = [c[0] + ux * f, c[1], c[2] + uz * f]; const p = (q, s, y) => [q[0] + sx * s, y ?? q[1], q[2] + sz * s]; b.quad('pave', p(A, 1), p(D, 1), p(D, -1), p(A, -1), '#b3a894'); b.quad('brick', p(A, 1, 0), p(D, 1, 0), p(D, 1), p(A, 1), P.brick); b.quad('brick', p(D, -1, 0), p(A, -1, 0), p(A, -1), p(D, -1), P.brick); b.quad('brick', p(D, 1, 0), p(D, -1, 0), p(D, -1), p(D, 1), P.brick); rail(b, [p(a, .96), p(c, .96)], { k: 'stone', col: ST, h: 1.15, cap: '#a9b8b4', post: 2.4 }); rail(b, [p(a, -.96), p(c, -.96)], { k: 'stone', col: ST, h: 1.15, cap: '#a9b8b4', post: 2.4 }); } }
function terrace(b, W, D, zc, y0, y1, chi) { b.box('brick', 0, y0, zc, W, y1 - y0, D, '#a89a86', { ct: '#a7553c', tx: (y1 - y0) * .12, tz: (y1 - y0) * .12 }); const x = W / 2 - .5 - (y1 - y0) * .12, z = D / 2 - .5 - (y1 - y0) * .12; const o = { k: 'stone', col: ST, h: 1.1, cap: chi ? '#b9c6c0' : '#d9c8b8', post: 2.2, panel: '#7f9490' }; rail(b, [[-x, y1, zc + z], [x, y1, zc + z]], o); for (const s of [1, -1]) rail(b, [[s * x, y1, zc - z], [s * x, y1, zc + z]], o); b.box('stone', 0, y1 - .22, zc, W - (y1 - y0) * .2, .24, D - (y1 - y0) * .2, ST, { ct: '#a7553c' }); if (chi) for (let i = 0; i <= W / 4.4; i++) { const X = -x + i * 2 * x / Math.round(W / 4.4); if (X > x + .1) break; b.box('stone', X, y1 - .34, zc + z + 1.0, .34, .34, 1.1, ST, { tz: .1 }); b.sph('stone', X, y1 - .12, zc + z + 1.62, .24, .24, .34, ST, 7); } }
export default {
  id: 'hanyuan', name: '含元殿', title: '含元殿', sub: '大明宫正殿 · 元正大朝会', near: .6, far: 60000,
  env: { sun: [128, 24], sunC: '#ffe6c0', sunI: 4.4, hemiS: '#b4cbe8', hemiG: '#a08868', hemi: .75, env: .8, top: '#1f559c', mid: '#8fbcdc', hor: '#e8e6d8', glow: '#ffe0a8', haze: .9, cloud: .5, cloudC: '#ffffff', cloudLit: .6, fogC: '#d3d9da', fogD: .00062, fogH: 60, fogS: 30, fogSun: '#fff0cf', fogA: .5, exp: .86, bloom: .28, ray: .35, sat: 1.14, con: .36 },
  build(S) { S.gy = 0.03;
    const r = rng(77), b = new B(), T = 14.94; S.T = T;
    b.box('ground', 0, -.6, 330, 900, .6, 720, '#b9a07a'); b.box('grass', 0, -.7, -300, 2200, .6, 700, '#5f7038'); b.box('pave', 0, -.55, 330, 735, .58, 560, '#bba98c'); b.box('pave', 0, -.5, 330, 26, .56, 560, '#cfc4ae'); for (const s of [1, -1]) b.box('stone', s * 13.2, -.5, 330, .5, .6, 560, '#a39a88');
    // 三层大台（第一层高 9 米，二、三层各 1.5 米，阶基至 14.94 米）
    terrace(b, 120, 78, 2, 0, 9, 1); terrace(b, 104, 64, 0, 9, 10.5, 0); terrace(b, 90, 54, -1, 10.5, 12, 0); b.box('brick', 0, 12, 0, 76.7, T - 12, 42.6, P.brick, { ct: '#a7553c', tx: .25, tz: .25 }); { const x = 37.6, z = 20.6, o = { k: 'stone', col: ST, h: 1.1, cap: '#b9c6c0', post: 2.2, panel: '#7f9490' }; rail(b, [[-x, T, z], [-4, T, z]], o); rail(b, [[4, T, z], [x, T, z]], o); for (const s of [1, -1]) rail(b, [[s * x, T, -z], [s * x, T, z]], o); steps(b, 0, 12, 21.2, 7, T - 12, 5.2, 16, 0, 'stone', ST); steps(b, 0, 9, 25.8, 8, 3, 5.4, 16, 0, 'stone', ST); }
    // 殿身：副阶周匝，重檐四阿。面阔十一间（每间 5.3 米）
    const bays = [4.41, ...Array(11).fill(5.3), 4.41]; hall(b, { y: T, bays, deps: [4.41, 4.85, 4.85, 4.85, 4.85, 4.41], H: 5.29, R: .3, dou: 2, eave: 3.5, noBase: 1, hero: true, lift: 1.1, front: (i) => i === 0 || i === 12 ? 'win' : i > 2 && i < 10 ? 'door' : 'win', k: .3, riseK: .44, chi: false, ridge: 20 });
    hall(b, { y: T, bays: Array(11).fill(5.3), deps: [4.85, 4.85, 4.85, 4.85], H: 10.9, R: .36, dou: 4, eave: 4.8, noBase: 1, hero: true, lift: 1.5, front: 'wall', k: .3, riseK: .47, rk: 1.25 });
    // 飞廊、钟鼓楼、翔鸾栖凤两阁
    for (const s of [1, -1]) {
      b.box('brick', s * 70, 0, -4, 46, 12, 22, P.brick, { ct: P.pave, tz: .9 }); hall(b, { x: s * 49, y: 12, z: -6, bays: Array(6).fill(3.4), deps: [3, 3], H: 3.9, R: .2, dou: 1, eave: 1.9, type: 'gable', plat: .4, ext: .6, front: 'none', hollow: false, open: true, steps: false, trim: P.green });
      hall(b, { x: s * 72, y: 12, z: -4, bays: Array(5).fill(4.2), deps: [5, 5, 5].map((v) => v * .9), H: 4.4, R: .26, dou: 2, eave: 2.8, type: 'hip', plat: .9, ext: 1, steps: false, hero: true, ridge: 7, lift: .9 }); hall(b, { x: s * 72, y: 12 + 8.2, z: -4, bays: [4.2, 4.2, 4.2], deps: [4.4, 4.4], H: 3.9, R: .24, dou: 2, eave: 2.8, type: 'xie', noBase: 1, hero: true, lift: .9, front: 'win' });
      b.box('brick', s * 80, 0, 25, 9, 12, 38, P.brick, { ct: P.pave, tx: .9 }); hall(b, { x: s * 80, y: 12, z: 22, ry: Math.PI / 2, bays: Array(7).fill(3.6), deps: [3, 3], H: 3.9, R: .2, dou: 1, eave: 1.9, type: 'gable', plat: .4, ext: .6, open: true, hollow: false, steps: false, trim: P.green });
      // 三重阙：母阙与两子阙
      const X = s * 82, Z = 52; b.box('brick', X, 0, Z, 21, T, 17, P.brick, { ct: P.pave, tx: 1.7, tz: 1.7 }); b.box('brick', X + s * 12.5, 0, Z, 10, T - 2.4, 13, P.brick, { ct: P.pave, tx: 1.4, tz: 1.4 }); b.box('brick', X + s * 19, 0, Z, 9, T - 4.8, 11, P.brick, { ct: P.pave, tx: 1.2, tz: 1.2 });
      rail(b, [[X - 8.6, T, Z + 6.3], [X + 8.6, T, Z + 6.3]], { panel: '#2f7355' }); for (const q of [1, -1]) rail(b, [[X + q * 8.6, T, Z - 6.3], [X + q * 8.6, T, Z + 6.3]], { panel: '#2f7355' });
      hall(b, { x: X, y: T, z: Z, bays: [3.3, 5, 3.3], deps: [4.2, 4.2], H: 4.3, R: .26, dou: 2, eave: 2.7, type: 'hip', plat: .5, ext: .7, steps: false, hero: true, ridge: 4, lift: .9, chi: false, front: 'win' }); hall(b, { x: X, y: T + 7.6, z: Z, bays: [3.1, 4.4, 3.1], deps: [3.4, 3.4], H: 3.8, R: .24, dou: 3, eave: 2.9, type: 'xie', noBase: 1, hero: true, lift: 1, front: 'win' });
      hall(b, { x: X + s * 12.9, y: T - 2.4, z: Z, bays: [4.6], deps: [3.6, 3.6], H: 3.7, R: .22, dou: 2, eave: 2.2, type: 'xie', plat: .4, ext: .5, steps: false, lift: .8, hero: true }); hall(b, { x: X + s * 19.4, y: T - 4.8, z: Z, bays: [3.8], deps: [3, 3], H: 3.2, R: .2, dou: 2, eave: 1.9, type: 'xie', plat: .4, ext: .5, steps: false, lift: .7, hero: true });
      // 龙尾道：七转
      const q = s; ramp(b, [[q * 62, 0, 118], [q * 62, 3.0, 98], [q * 50, 3.9, 98], [q * 50, 5.6, 82], [q * 62, 6.4, 82], [q * 62, 7.8, 66], [q * 48, 8.4, 66], [q * 48, 9, 44]], 8); steps(b, q * 44, 9, 27, 7, 3, 6, 16, 0, 'stone', ST);
      // 朝堂、宫墙
      hall(b, { x: s * 190, z: 96, bays: Array(13).fill(4.6), deps: [4.4, 4.4, 4.4], H: 4.6, dou: 1, eave: 2.6, plat: 1, type: 'xie', lift: .8 }); b.box('plaster', s * 367, 0, 320, 3, 6.5, 640, '#c9a98a', { ct: P.tile, tx: .4 }); b.box('plaster', s * 235, 0, -8, 270, 8, 3, '#c9a98a', { ct: P.tile, tz: .4 }); hall(b, { x: s * 150, z: -8, y: 0, bays: [4.4, 5, 4.4], deps: [4, 4], H: 5.2, dou: 1, eave: 2.4, type: 'gable', plat: .3, front: 'none', back: 'none', steps: false });
      drum(b, s * 40, 0, 72, 1.5, 2.2, 0.3 * s); }
    // 丹凤门
    b.push(0, 0, 612); gatehouse(b, { W: 74.5, D: 33, H: 11, n: 5, gw: 9, pw: 3, gh: 8.4 }); hall(b, { y: 11, bays: Array(13).fill(4.6), deps: [4.6, 4.6, 4.6, 4.6], H: 5.2, R: .3, dou: 2, eave: 3.8, plat: .7, ext: 1.2, steps: false, lift: 1.1, back: 'same' }); for (const s of [1, -1]) wallSeg(b, s > 0 ? 36 : -380, s > 0 ? 380 : -36, 0, 8, 9); b.pop();
    // 丹陛上的御座与扇
    b.box('red', 0, T, 18, 4.6, .45, 3.4, P.red); b.box('cloth', 0, T + .45, 18, 4.3, .04, 3.2, '#c98a2c'); b.box('gold', 0, T + .45, 17, 1.5, .55, .8, '#d8a63c');
    // 宫悬：编钟、编磬，四面
    const rack = (x, z, ry, k) => { b.push(x, 0, z, ry); for (const s of [1, -1]) { b.box('red', s * 1.5, 0, 0, .16, 2.5, .16, P.red); b.box('gold', s * 1.5, 0, 0, .7, .28, .7, '#d8a63c', { tx: .12, tz: .12 }); b.sph('glaze', s * 1.5, 2.64, 0, .13, .2, .13, '#2f7355', 6); } for (const y of [2.35, 1.45]) { b.box('red', 0, y, 0, 3.3, .18, .14, P.redD); for (let i = 0; i < 8; i++) k ? b.lathe('gold', -1.3 + i * .37, y - .44, 0, [[.15, 0], [.14, .24], [.09, .4], [.03, .46]], '#b8893a', 8) : b.box('stone', -1.3 + i * .37, y - .4, 0, .24, .34, .05, '#5f8a7c', { tx: .05 }); } b.pop(); };
    for (let i = 0; i < 6; i++) for (const s of [1, -1]) rack(s * 18.5, 168 + i * 4.4, Math.PI / 2, i % 2); for (let i = 0; i < 6; i++) rack(-15 + i * 6, 196, 0, i % 2); for (const s of [1, -1]) for (const z of [163, 197]) drum(b, s * 23, 0, z, 1.1, 1.7, 0);
    // 五辂：玉、金、象、革、木
    const lu = ['#4f8f72', '#d8a63c', '#efe6d2', '#8a2c1c', '#5c3a24']; const horses = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * 15, z = 222; b.push(x, 0, z, 0); for (const s of [1, -1]) { const ring = []; for (let k = 0; k <= 18; k++) { const a = k / 18 * 6.283; ring.push([s * 1.35, .95 + Math.cos(a) * .92, Math.sin(a) * .92]); } for (let k = 0; k < 18; k++) b.beam('red', [ring[k], ring[k + 1]], .12, .12, lu[i]); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; b.beam('red', [[s * 1.35, .95, 0], [s * 1.35, .95 + Math.cos(a) * .9, Math.sin(a) * .9]], .05, .05, lu[i]); } } b.box('red', 0, 1.15, 0, 2.3, .25, 3, lu[i]); rail(b, [[-1.1, 1.4, 1.4], [-1.1, 1.4, -1.4], [1.1, 1.4, -1.4], [1.1, 1.4, 1.4]], { h: .9, col: lu[i], post: 1 }); for (const s of [1, -1]) for (const q of [1, -1]) b.cyl('red', s * 1, 1.4, q * 1.2, .06, .06, 2.4, lu[i], 6); b.lathe('cloth', 0, 3.8, 0, [[2.1, 0], [2, .18], [1.2, .7], [.2, 1], [.1, 1.4]], ['#3a5d94', '#b8322a', '#d8a63c', '#2f7355', '#7a3a52'][i], 16); b.sph('gold', 0, 5.3, 0, .16, .2, .16, '#e0ac3e', 7); b.beam('red', [[0, 1.0, -1.5], [0, 1.2, -5.2]], .14, .14, lu[i]); b.pop(); for (let k = 0; k < 4; k++) horses.push({ x: x + (k - 1.5) * 1.05, z: z - 4.1, ry: Math.PI, c1: ['#e9e2d4', '#7a4a2c', '#e9e2d4', '#3a2c24', '#7a4a2c'][i], c2: lu[i], ph: r(), fq: 1 }); }
    // 庭燎
    const fire = []; for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const x = s * 16, z = 62 + i * 24; b.lathe('plain', x, 0, z, [[.5, 0], [.16, .3], [.14, 1], [.62, 1.4], [.66, 1.6]], '#4a3a2a', 10); fire.push([x, 2.1, z, 2.4, '#ff8a30'], [x, 1.8, z, 1.3, '#ffc060']); }
    S.add(b.mesh()); S.add(glows(fire, { i: 1.5 })); S.add(smoke(fire.filter((_, i) => i % 2).map((f) => [f[0], 2.4, f[2]]), { s: .9, rise: 7, a: .1 }));
    const pl = sign('含元殿', 1.7, { bg: '#18324a', fg: '#e8c25a', h: 150, fs: 128 }); pl.position.set(0, T + 10.0, 9.98 + .35); pl.rotation.x = .12; S.add(pl);
    // ---------- 人 ----------
    const cr = new Crowds(S); const rob = ['#d9a83a', '#b23a2a', '#2c2a2c', '#e6e0d2', '#3f6f96', '#b8402e', '#d9a83a', '#b23a2a', '#2c2a2c', '#e6e0d2', '#3f6f96', '#b8402e']; const tip = ['#b8322a', '#d8a63c', '#4c7a5c', '#e8e2d2', '#3f8a5a', '#8a5a34', '#58a07a', '#b8322a', '#8a6a4a', '#6a4a34', '#efeade', '#3f7a52']; const six = ['#b8322a', '#3f6f96', '#2c2a2c', '#8a8f6a', '#efeade', '#d9a83a'];
    // 黄麾仗：左右厢各十二部，部十二行，行十人 —— 共 2880 人
    let n = 0; for (const s of [1, -1]) for (let p = 0; p < 12; p++) { const cx = s * (74 + (p % 3) * 19), cz = 76 + ((p / 3) | 0) * 29; for (let q = 0; q < 12; q++) for (let k = 0; k < 10; k++) { const t = q === 1 ? 'guard:banner' : [3, 7, 11].includes(q) ? 'shield' : q === 0 || q === 4 || q === 8 ? 'guard:ji' : [5, 9].includes(q) ? 'guard:none' : 'guard:ji'; cr.put(t, { x: cx + (k - 4.5) * 1.5, z: cz + (q - 5.5) * 2, ry: -s * Math.PI / 2 * .0 + Math.PI, c1: rob[q], c2: q === 0 ? six[p % 6] : q === 1 ? ['#b8322a', '#3f6f96', '#e8e2d2', '#d9a83a', '#2c2a2c'][k % 5] : tip[q], ph: r(), s: .98 + r() * .05, fq: 1 }); n++; } }
    this.n = n;
    // 诸卫旗队：黄、赤、白、青、黑
    for (const s of [1, -1]) for (let i = 0; i < 44; i++) cr.put('guard:flag', { x: s * 47, z: 60 + i * 3.6, ry: Math.PI / 2 * -s, c1: ['#d9a83a', '#b23a2a', '#e6e0d2', '#3f6f96', '#2c2a2c'][(i / 9) | 0], c2: ['#d9a83a', '#b8322a', '#f0ebdd', '#2f6a96', '#2c2a2c'][(i / 9) | 0], ph: r(), s: 1.05 });
    // 百官朝服陪位（绛纱单衣）
    for (const s of [1, -1]) for (let i = 0; i < 13; i++) for (let k = 0; k < 34; k++) cr.put('official', { x: s * (5.2 + i * 1.7 + (r() - .5) * .12), z: 64 + k * 2.4, ry: Math.PI, c1: ['#b2281f', '#a8241c', '#bb3326'][(r() * 3) | 0], c2: '#efe6d2', md: 2, am: 1, ph: r(), s: .97 + r() * .07 });
    // 蕃客，携方物
    for (const s of [1, -1]) for (let i = 0; i < 12; i++) for (let k = 0; k < 5; k++) { const t = k === 0 ? 'huOffer' : pk(r, ['hu2', 'hu', 'hu2', 'huOffer', 'manFold', 'kun']); cr.put(t, { x: s * (4.6 + i * 1.15), z: 149 + k * 2.1, ry: Math.PI, c1: pk(r, HUC), c2: pk(r, ['#e9dfc8', '#b8894a', '#c8402f', '#3a6b5a']), md: 2, am: .9, ph: r() }); }
    for (const a of horses) cr.put('horse', a); for (let i = 0; i < 6; i++) for (const s of [1, -1]) cr.put(i % 2 ? 'drummer' : 'flute', { x: s * 20.4, z: 169 + i * 4.4, ry: -s * Math.PI / 2, c1: '#b8322a', c2: '#e8c25a', md: i % 2 ? 5 : 0, fq: 3, ph: r() });
    // 殿上：皇帝衮冕临轩，扇与供奉仗
    const em = { x: 0, y: T + .49, z: 18.5, ry: 0, c1: '#26282f', c2: '#b8322a', s: 1.06, ph: .2 }; cr.put('emperor', em); for (const s of [1, -1]) { for (let i = 0; i < 10; i++) for (let k = 0; k < 2; k++) cr.put('fan', { x: s * (3.4 + i * 1.3), y: T, z: 17.2 + k * 1.5, ry: 0, c1: '#a8241c', c2: i % 2 ? '#c8402f' : '#2f7355', ph: r() }); for (let i = 0; i < 12; i++) cr.put('guard:ji', { x: s * (18 + i * 1.5), y: T, z: 18.6, ry: 0, c1: '#d9a83a', c2: '#b8322a', ph: r() }); for (let i = 0; i < 20; i++) cr.put('guard:ji', { x: s * (6 + i * 2.6), y: 9, z: 37.4, ry: 0, c1: rob[i % 5], c2: tip[i % 5], ph: r() }); for (let i = 0; i < 5; i++) cr.put('official', { x: s * (2 + i * 1.3), y: 12, z: 24.4, ry: Math.PI, c1: '#b2281f', md: 2, ph: r() }); }
    cr.done({ guard: {}, });
    const py = []; for (const s of [1, -1]) for (let i = 0; i < 26; i++) py.push({ x: s * (150 + r() * 190), z: 130 + r() * 420, s: .9 + r() * .5 }); S.add(trees('pine', py, { seed: 3 })); const bk = []; for (let i = 0; i < 70; i++) bk.push({ x: (r() - .5) * 600, z: -60 - r() * 200, s: 1 + r() * .6 }); S.add(trees('pine', bk, { seed: 4 })); hallsBehind(S); { const m = terrain(); m.position.z = 1200; m.position.y = 60; m.scale.y = 1.15; S.add(m); const far = fillQuarter(r, -900, 720, 900, 2400, 34, 34, .1); quarter(S, r, far, { near: () => false, cast: false }); const ft = []; for (let i = 0; i < 160; i++) ft.push({ x: (r() - .5) * 1500, z: 660 + r() * 900, s: 1 + r() * .8 }); S.add(trees('huai', ft, { seed: 9, dense: 5, cast: false })); const gd = new B(); gd.box('field', 0, -1.2, -1500, 9000, .6, 4200, '#6d7038'); gd.box('ground', 0, -.9, 2600, 9000, .5, 4000, '#b09a74'); S.add(gd.mesh()); } S.add(mist({ w: 1600, d: 900, y: 3, n: 2, gap: 4, a: .2, sc: 1 / 170, z: 320, col: '#f3e6d0' }));
    S.onUpdate((t) => { const w = (a) => smooth(a, a + 1.1, t) * (1 - smooth(a + 2.2, a + 3.4, t)); G.uBow.value = 1.02 * Math.max(w(19), w(28.4), w(32.6)); });
  },
  shots: [
    { d: 9.5, p: [[0, 1.9, 199], [0, 2.6, 176], [0, 15, 148]], l: [[0, 21, 0], [0, 22, 0], [0, 20, 0]], f: [36, 44], sh: 170, sc: .7, e: 'soft' },
    { d: 8, p: [[-38, 2.0, 190], [-38, 2.3, 152]], l: [[-60, 2.6, 130], [-8, 9, 40]], f: [38, 42], sh: 60, sc: .5, ap: .3, fo: 24, e: 'lin' },
    { d: 9, p: [[58, 7, 128], [40, 20, 88], [14, 27, 70]], l: [[34, 12, 40], [12, 20, 10], [0, 23, 0]], f: [44, 42], sh: 95, sc: .8, e: 'io' },
    { d: 9.5, p: [[-2.6, 18.3, 14.7], [-.9, 19.4, 14.7]], l: [[1.2, 12, 60], [0, 9, 80]], f: [48, 52], sh: 120, sc: .75, e: 'soft', near: .3 },
    { d: 8, p: [[-7, 41, -16], [0, 58, -13]], l: [[0, 29, 60], [0, 3, 160]], f: [46, 52], sh: 200, sc: .55, e: 'io', near: 1 },
  ],
  caps: [
    { t: 1.4, d: 7.6, q: '九天閶闔開宮殿/萬國衣冠拜冕旒', s: '王維《和賈舍人早朝大明宮之作》' },
    { t: 9.8, d: 7.4, q: '黃麾仗，左右廂各十二部/部十二行，行十人', s: '《新唐書·儀衛志》' },
    { t: 17.8, d: 8.4, q: '左翔鸞而右棲鳳/翹兩闕而為翼', s: '李華《含元殿賦》', left: 1 },
    { t: 27.2, d: 8.6, q: '今所在者，有七十餘蕃', s: '《唐六典》卷四' },
  ],
  facts: [
    { k: '殿基有多高', q: '階上高於平地四十餘尺，南去丹鳳門四百餘步，東西廣五百步。', s: '《唐六典》卷七注', v: '发掘实测殿面高出南面平地 14.94 米，模型照此。丹凤门设在殿南 612 米处，殿庭宽 735 米。', n: '四库本《长安志》作“四十余步”，与地形不合，应是脱字。' },
    { k: '大殿的开间和进深', s: '含元殿复原研究报告《再论含元殿的形制》（“丝路遗产”公众号转载）', v: '殿身十一间，每间 5.3 米；副阶周匝，通面阔 67.03 米、通进深 28.22 米。重檐四阿顶，青掍瓦，绿琉璃剪边和鸱尾，白墙朱柱。模型逐项照做。' },
    { k: '龙尾道', q: '含元殿前龍尾道，詰屈七轉，由丹鳳北望，宛如龍尾下垂。', s: '《贾氏谈录》；《长安志》称“殿左右有砌道盘上”', v: '殿前左右各一条，各分七段转折上行，青石栏杆。', n: '早年发掘曾认为殿正南有三条直道，1995—1996 年的发掘修正了这个看法。每一段的准确走向仍是推想。' },
    { k: '黄麾仗的颜色', q: '第一行，長戟，六色氅……黃地雲花襖、冒。第二行，儀鍠，五色幡，赤地雲花襖、冒。', s: '《新唐书》卷二十三上', v: '十二行依次是黄、赤、黑、白、青、赤、黄、赤、黑、白、青、赤。片中 2880 名仪卫逐行配色，队列位置是推想。' },
    { k: '百官穿什么', q: '皇帝袞冕臨軒，展宮縣之樂，陳歷代寶玉、輿輅，備黃麾仗。二王後及百官、朝集使、皇親、諸親並朝服陪位。', s: '《唐六典》卷四', v: '大朝会穿朝服，所以片中百官是一色绛纱单衣、进贤冠，不是平日按品级分紫绯绿青的常服；衣内衬白纱中单，系绛色蔽膝，手执笏板。庭中另陈编钟编磬和五辂。' },
    { k: '殿庭里的火盆', q: '設以庭燎，天烘地赫。', s: '李华《含元殿赋》', v: '御道两侧设庭燎。' },
  ],
};
function hallsBehind(S) { const b = new B(); for (const z of [-300, -600]) { hall(b, { z, y: 10, bays: Array(11).fill(5.6), deps: [5, 5, 5, 5], H: 6, dou: 2, eave: 3.8, plat: 3, lift: 1.1 }); for (const s of [1, -1]) hall(b, { x: s * 90, z, y: 10, bays: Array(7).fill(4.6), deps: [4.4, 4.4], H: 4.4, dou: 1, eave: 2.4, plat: 1, type: 'xie' }); } b.box('grass', 0, 0, -450, 700, 10, 860, '#77824a', { tz: 30, tx: 30 }); S.add(b.mesh()); }
