// 第二幕：明德门与朱雀大街
import * as THREE from 'three';
import { rng } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { hall, gatehouse, wallSeg, wardWall, rail, steps } from '../kit/arch.js';
import { trees, mist, banner, petals, birds } from '../kit/props.js';
import { Crowds, clearWay, stream, stand, quarter, fillQuarter, wardGate, MEN, SKIRT, BOD, OFF, HUC, pk } from './common.js';
export default {
  id: 'gate', name: '明德门', title: '明德门', sub: '京师正南门 · 清晨', near: .5, far: 12000,
  env: { sun: [108, 15], sunC: '#ffd09a', sunI: 4.4, hemiS: '#a9c0e0', hemiG: '#9a8060', hemi: .7, env: .75, top: '#2f6198', mid: '#9dbfd2', hor: '#f3dcb4', glow: '#ffc27a', haze: 1.1, cloud: .55, cloudC: '#fff1dc', cloudLit: .7, fogC: '#d5cdbd', fogD: .00075, fogH: 70, fogS: 20, fogSun: '#ffd9a0', fogA: .7, exp: .9, bloom: .3, ray: .55, sat: 1.1, con: .34 },
  build(S) { S.gy = 0.055;
    const r = rng(31), b = new B(); const gw = 5, pw = 2.9, H = 10.6;
    b.box('ground', 0, -.6, 900, 3000, .6, 1800, '#9c9a5c'); b.box('road', 0, -.55, 620, 60, .6, 1240, '#cfb287'); b.box('ground', 0, -.6, -1500, 900, .6, 3000, '#c2a67c'); b.box('road', 0, -.55, -2750, 129, .62, 5490, '#d0b388');
    // 墩台、城楼
    const g = gatehouse(b, { W: 55.5, D: 17.5, H, n: 5, gw, pw, gh: 6.9 }); for (const s of [1, -1]) wallSeg(b, s > 0 ? 27 : -560, s > 0 ? 560 : -27, 0, 5.3, 11);
    for (const s of [1, -1]) { b.push(s * 40, 0, -10.5, 0); b.box('brick', 0, 0, 0, .1, .1, .1, P.brick); for (let i = 0; i < 20; i++) b.box('brick', s * (13 - i * 1.3), 0, 0, 1.31, H * (1 - Math.abs(0)) * (i + 1) / 20, 5, P.brick); b.pop(); }
    const top = hall(b, { y: H, bays: [4.1, 4.4, 4.4, 4.4, 4.6, 5, 4.6, 4.4, 4.4, 4.4, 4.1], deps: [3.9, 4, 3.9], H: 4.9, R: .3, dou: 3, eave: 3.5, type: 'hip', plat: .7, ext: .9, hero: true, steps: false, lift: 1, trim: P.green, back: 'same' });
    const ry = H + .02; const rx = 26.6, rz = 8.0; rail(b, [[-rx, ry, rz], [rx, ry, rz]], { panel: '#2f7355' }); rail(b, [[-rx, ry, -rz], [rx, ry, -rz]], { panel: '#2f7355' }); for (const s of [1, -1]) rail(b, [[s * rx, ry, -rz], [s * rx, ry, rz]], { panel: '#2f7355' });
    for (let i = 0; i < 5; i++) { b.box('stone', g.xs[i], -.02, 0, gw - .2, .08, 22, '#b3a992'); }
    // 朱雀大街：两侧水沟、坊墙、坊门
    for (const s of [1, -1]) { b.box('plain', s * 60.5, -.2, -1500, 3.3, .24, 2960, '#4d4436'); for (const q of [-1.8, 1.8]) b.box('brick', s * 60.5 + q, -.1, -1500, .3, .32, 2960, '#a59a84'); for (let k = 0; k < 4; k++) { const z0 = -70 - k * 566, z1 = z0 - 518, zc = (z0 + z1) / 2; const X = s * 70; wardWall(b, X, z0, X, zc + 6, 3); wardWall(b, X, zc - 6, X, z1, 3); wardWall(b, X, z0, s * 330, z0, 3); wardWall(b, X, z1, s * 330, z1, 3); wardGate(b, X, zc, s > 0 ? -Math.PI / 2 : Math.PI / 2); b.box('road', s * 200, -.5, zc, 260, .56, 16, '#cdb288'); b.box('stone', s * 60.5, 0, zc, 5, .25, 9, P.stone); b.box('road', 0, -.5, z1 - 24, 900, .57, 44, '#cdb288'); b.box('stone', s * 60.5, 0, z1 - 24, 5, .25, 16, P.stone); } }
    // 远处朱雀门
    b.push(0, 0, -5300); gatehouse(b, { W: 60, D: 20, H: 12, n: 5, gw: 6, pw: 3, leaf: false }); hall(b, { y: 12, bays: Array(11).fill(5), deps: [4.5, 4.5, 4.5], H: 6, dou: 1, eave: 4, plat: .6, steps: false }); b.box('earth', 0, 0, 0, 2800, 9, 12, P.earth); b.pop();
    S.add(b.mesh()); const qs = []; for (const s of [1, -1]) for (let k = 0; k < 4; k++) { const z0 = -78 - k * 566; const a = s > 0 ? 76 : -330, c = s > 0 ? 330 : -76; const l = fillQuarter(r, a, z0 - 502, c, z0, 30, 26, .12); qs.push(...l.filter(() => r() < (k < 2 ? .5 : .9)).filter((q) => Math.abs(q.z - (z0 - 251)) > 14)); } quarter(S, r, qs, { near: (q) => q.z > -420 && Math.abs(q.x) < 150 });
    const hu = []; for (const s of [1, -1]) for (let z = -40; z > -2400; z -= 9.5) { if (Math.abs(((-z - 70) % 566) - 259) < 8) continue; hu.push({ x: s * (55 + r()), z: z + r() * 2, s: .9 + r() * .35, c: pk(r, ['#ffffff', '#eef2d8', '#e2e8c4']) }); if (z > -900) hu.push({ x: s * (80 + r() * 200), z, s: .7 + r() * .5 }); } for (let i = 0; i < 110; i++) { const x = (r() < .5 ? -1 : 1) * (42 + r() * 240); hu.push({ x, z: 26 + r() * 420, s: .7 + r() * .6 }); } S.add(trees('huai', hu, { seed: 1 }));
    // 旌旗
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) { const m = banner(i % 2 ? '唐' : '', .9, 3.4, { bg: i % 2 ? '#a82a1c' : '#d8a63c', fg: '#f6e6b8', border: '#f0d79a' }); m.position.set(s * (27.6 + i * 9), 10.6, 4.4); S.add(m); }
    { const fb = new B(); for (const s of [1, -1]) for (let i = 0; i < 4; i++) fb.cyl('red', s * (27.6 + i * 9), 5.2, 4.2, .06, .04, 5.9, P.redD, 6); S.add(fb.mesh()); }
    // 人流：车马走两端门道，行人走次外侧，正中一门不开放
    const cr = new Crowds(S); const gx = g.xs; const mv = { md: 1, fq: 3.4, L: 520 };
    for (const [x, ry0] of [[gx[0], Math.PI], [gx[4], Math.PI]]) for (let i = 0; i < 13; i++) { const ph = i / 13 + r() * .02; const k = i % 13; const o = { x: x + (r() - .5) * 1, z: -60, ry: ry0, ph, sp: 1.15, ...mv }; if (k % 4 === 0) cr.put('oxcart', { ...o, am: .8, fq: 3, c1: pk(r, ['#8a9a7a', '#b8894a', '#7a8fa0']), c2: '#c9b48a' }); else if (k % 4 === 2) cr.put('camel', { ...o, am: .9, fq: 2.6, c1: pk(r, SKIRT), c2: pk(r, ['#b8322a', '#2f6f5e', '#3a5d94']) }); else cr.put(k % 3 ? 'rider' : 'riderW', { ...o, am: .7, c1: pk(r, [OFF[4], OFF[6], OFF[8], OFF[5], '#e9e1cf']), c2: pk(r, ['#2f7355', '#b8322a', '#3a5d94']) }); if (k % 4 === 2) cr.put('hu', { ...o, x: o.x + 1.3, ph: ph + .004, fq: 4.4, c1: pk(r, HUC), c2: '#e9dfc8' }); }
    stream(cr, r, 150, { x0: gx[1] - 1.9, x1: gx[1] + 1.9, z: -40, L: 420 }); stream(cr, r, 150, { x0: gx[3] - 1.9, x1: gx[3] + 1.9, z: -40, L: 420 });
    stream(cr, r, 110, { x0: -24, x1: 24, z: 210, L: 340 }); stream(cr, r, 240, { x0: -52, x1: -24, z: -600, L: 1150 }); stream(cr, r, 240, { x0: 24, x1: 52, z: -600, L: 1150 }); stream(cr, r, 70, { x0: -14, x1: 14, z: -620, L: 1080, mix: [.6, .2, .1, .1] });
    for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, bk = r() < .5; cr.put(i % 5 === 0 ? 'oxcart' : i % 7 === 0 ? 'riderL' : i % 3 ? 'rider' : 'riderW', { x: s * (10 + r() * 12), z: -620, ry: bk ? 0 : Math.PI, ph: r(), L: 1100, sp: i % 5 === 0 ? 1.1 : 1.9 + r(), md: 1, fq: i % 5 === 0 ? 3 : 5, am: .8, c1: i % 7 === 0 ? pk(r, SKIRT) : pk(r, [OFF[3], OFF[4], OFF[5], OFF[6], OFF[7], OFF[8], '#e9e1cf', '#cdb98e']), c2: i % 7 === 0 ? pk(r, BOD) : pk(r, ['#2f7355', '#b8322a', '#3a5d94', '#c98a3a']) }); }
    for (let i = 0; i < 5; i++) for (const s of [1, -1]) cr.put('guard:ji', { x: gx[i] + s * 3.0, z: 10.2, ry: 0, c1: '#b8322a', c2: ['#b8322a', '#efe6d2', '#2b4a6e'][i % 3], ph: r() }); for (let i = -6; i <= 6; i++) cr.put('guard:flag', { x: i * 4.1, y: H + .7, z: 7.0, ry: 0, s: .98, c1: '#8a2c1c', c2: pk(r, ['#d8a63c', '#b8322a', '#2b4a6e']), ph: r() });
    stream(cr, r, 150, { x0: -51, x1: -42.4, z: -190, L: 190, mix: [.46, .36, .1, .08] }); stream(cr, r, 70, { x0: -38.4, x1: -33, z: -190, L: 190 }); for (let i = 0; i < 10; i++) cr.put(['oxcart', 'rider', 'riderL', 'riderW', 'rider'][i % 5], { x: -29 - (i % 2) * 2.6, z: -190, ry: i % 2 ? 0 : Math.PI, ph: i / 10 + r() * .04, L: 200, sp: i % 5 ? 1.5 : 1, md: 1, fq: i % 5 ? 4.4 : 3, am: .7, c1: i % 5 === 2 ? pk(r, SKIRT) : pk(r, [OFF[4], OFF[6], OFF[8], '#e9e1cf']), c2: pk(r, ['#2f7355', '#b8322a', '#3a5d94']) }); stand(cr, r, 60, () => ({ x: -(44 + r() * 8), z: -110 - r() * 130, ry: r() * 6.28 }));
    // 城门外的横街：行人、骑马的、驼队、牛车都在走
    stream(cr, r, 60, { axis: 'x', x: -10, x0: 12.5, x1: 17, L: 240 }); stream(cr, r, 70, { axis: 'x', x: -10, x0: 18, x1: 25, L: 260 }); stream(cr, r, 54, { axis: 'x', x: -10, x0: 27, x1: 33.5, L: 260 });
    for (let i = 0; i < 8; i++) { const o = { x: -6, z: 26, ry: -Math.PI / 2, ph: .30 + i * .0145, L: 280, sp: 1.02, md: 1 }; cr.put('camel', { ...o, c1: pk(r, SKIRT), c2: pk(r, ['#b8322a', '#2f6f5e', '#3a5d94', '#c98a2c']) }); if (i % 3 === 0) cr.put('hu', { ...o, z: 27.4, ph: o.ph + .005, c1: pk(r, HUC), c2: '#e9dfc8' }); }
    for (let i = 0; i < 9; i++) cr.put(i % 3 === 1 ? 'oxcart' : i % 2 ? 'rider' : 'riderW', { x: -6, z: i % 3 === 1 ? 21.5 : 19.6 + (i % 2) * 3.4, ry: i % 2 ? Math.PI / 2 : -Math.PI / 2, ph: i / 9 + r() * .05, L: 280, sp: i % 3 === 1 ? 1.0 : 1.7, md: 1, c1: pk(r, [OFF[4], OFF[6], OFF[8], '#e9e1cf']), c2: pk(r, ['#2f7355', '#b8322a', '#3a5d94']) });
    for (let i = 0; i < 9; i++) { const x = (i % 2 ? 1 : -1) * (21 + r() * 12), z = 11.6 + r() * 1.2, a = r() * 6.28; for (const s of [1, -1]) stand(cr, r, 1, () => ({ x: x + Math.sin(a) * .5 * s, z: z + Math.cos(a) * .5 * s, ry: a + (s > 0 ? Math.PI : 0), md: 9 })); } clearWay(S, [cr]); cr.done(); S.add(birds([[-66, 38, 26, 24, 34, 8, .42], [-120, 46, -260, 70, 40, 9, .5]])); S.add(mist({ w: 1400, d: 2600, y: 3.5, n: 2, gap: 5, a: .28, sc: 1 / 160, z: -700, col: '#f4dfc0' }));
  },
  shots: [
    { d: 9, p: [[-33, 1.5, 48], [-24, 1.75, 38.5]], l: [[-14, 5.5, 10], [-9, 10.5, 0]], f: [46, 52], sh: 62, ap: .12, fo: 24, e: 'soft' },
    { d: 8, p: [[27, 2.4, 56], [17, 9, 54], [6, 21, 57]], l: [[4, 9.5, 0], [1, 11, 0], [0, 11.5, -6]], f: [50, 46], sh: 70, e: 'io' },
    { d: 10, p: [[0, 33, 46], [0, 34, 4], [0, 13, -80], [2, 6, -150]], l: [[0, 14, -40], [0, 6, -200], [0, 4, -400], [0, 7, -500]], f: [46, 44], sh: 110, sc: .5, e: 'soft' },
    { d: 9, p: [[-37, 2.3, -104], [-40.5, 2.1, -136]], l: [[-50, 2.6, -170], [-52, 2.7, -205]], f: [42, 40], sh: 46, sc: .5, ap: .2, fo: 22, e: 'lin' },
  ],
  caps: [
    { t: 1.4, d: 7, q: '南面三門/中曰明德', s: '《唐六典》卷七' },
    { t: 17.6, d: 8.8, q: '當皇城南面朱雀門/有南北大街曰朱雀門街/東西廣百步', s: '《長安志》卷七' },
    { t: 27.2, d: 8, q: '是時中國盛強/閭閻相望，桑麻翳野', s: '《資治通鑑》卷二百一十六', left: 1 },
  ],
  facts: [
    { k: '五个门道', s: '1972—1973 年中国社会科学院考古研究所发掘（据龚国强《有关隋唐长安城城门的几个问题》转述）', v: '墩台东西 55.5 米、南北 17.5 米；五个门道各宽 5 米，隔墙厚近 3 米；门道两壁立排叉柱，每侧 15 根，顶部是木构过梁。模型逐项照做。', n: '墩台高度没有实测，模型取 10.6 米，是推想。' },
    { k: '城楼十一间', s: '傅熹年《唐长安明德门原状的探讨》，《考古》1977 年第 6 期（据转述）', v: '城楼面阔十一间、进深三间，单层四阿顶。', n: '杨鸿勋另有“正殿加夹屋”的复原方案，本片取傅说。' },
    { k: '车马走哪个门道', s: '安家瑶对发掘车辙的说明（《文汇报》2018 年 6 月）', v: '车辙集中在最外侧两个门道。片中车马走两端，行人走次外侧，正中一道空着。', n: '“正中一道专供皇帝”是学者的推断，没有文献明文。' },
    { k: '朱雀大街有多宽', q: '東西廣百步。', s: '《长安志》卷七', v: '百步约合 147 米。早年钻探为 150—155 米，后来在明德门附近推测为 129.32 米，2023 年小雁塔附近的新发掘推算约 127 米（不含路沟）。模型取 129 米。' },
    { k: '商队从哪里进城', s: '《资治通鉴》卷二一六称“自安远门西尽唐境凡万二千里”', v: '西来商队多走西北面的开远门（安远门）。片中明德门前以牛车、骑马的贡使为主，只放少量骆驼。' },
  ],
};
