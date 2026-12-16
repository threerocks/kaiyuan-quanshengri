// 第六幕：广运潭，天宝二年。《旧唐书·韦坚传》逐句还原
import * as THREE from 'three';
import { rng, G, C, mat } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { hall, rail } from '../kit/arch.js';
import { trees, water, boat, bales, goodsOn, textTex, SILK, drum, mist, banner } from '../kit/props.js';
import { Crowds, stand, MEN, SKIRT, BOD, OFF, HUC, pk } from './common.js';
const tusks = (b, x, z, r) => { for (let i = 0; i < 9; i++) { const X = x - .9 + (i % 5) * .42, Y = .5 + (i > 4 ? .2 : 0); b.beam('plain', [[X, Y, z - .9], [X + .05, Y + .12, z - .2], [X + .04, Y + .42, z + .55], [X, Y + .8, z + .95]], .13, .13, '#f1e8d4'); } };
// 各郡船：牌、货物，次序与名目全依原文
const FLEET = [
  ['廣陵郡', (b, r) => { b.push(0, .45, 2.6); goodsOn(b, 2.6, 2.6, .5, 'silk', r); b.box('red', 0, 0, 0, 2.7, .5, 2.6, '#7a4226'); b.pop(); for (let i = 0; i < 6; i++) { b.push(-1 + i * .4, 1.0, 4.7, 0); b.mul(new THREE.Matrix4().makeRotationX(1.15)); b.cyl('gold', 0, 0, 0, .19, .19, .03, '#c9a24a', 16); b.pop(); b.pop(); } for (let i = 0; i < 5; i++) b.lathe('gold', -1 + i * .5, .46, 5.6, [[.14, 0], [.22, .2], [.12, .4], [.17, .5]], '#b5823a', 10); }],
  ['丹陽郡', (b, r) => bales(b, 0, .45, 3.4, 2.7, 4.6, 1.5, ['#f3ecd8', '#e6dcc0', '#d9e4dc', '#efe0d4'], r)],
  ['晉陵郡', (b, r) => bales(b, 0, .45, 3.4, 2.7, 4.6, 1.4, ['#b8322a', '#d98a2c', '#8f2f52', '#e0b54a'], r)],
  ['會稽郡', (b, r) => { bales(b, 0, .45, 4.5, 2.7, 2.2, 1.4, ['#c8402f', '#a12f2a', '#d9624a', '#eadfc4'], r); for (let i = 0; i < 8; i++) b.lathe('gold', -1 + (i % 4) * .65, .46, 1.6 + (i > 3 ? .8 : 0), [[.2, 0], [.3, .3], [.2, .55], [.26, .66]], '#b07c38', 10); }],
  ['南海郡', (b, r) => { tusks(b, .1, 4.6, r); for (let i = 0; i < 7; i++) b.beam('plain', [[-1.1 + i * .36, .5 + (i % 2) * .2, 1.2], [-1.1 + i * .36, .5 + (i % 2) * .2, 3.1]], .26, .24, '#3d2a1e'); for (let i = 0; i < 4; i++) { b.lathe('glaze', -1 + i * .66, .46, 5.9, [[.16, 0], [.24, .2], [.2, .3]], '#7a5a2a', 10); b.sph('silver', -1 + i * .66, .8, 5.9, .17, .1, .17, '#f4f0ea', 8); } }],
  ['豫章郡', (b, r) => { b.box('red', 0, .45, 3.4, 2.8, .3, 4.6, '#8a6a42'); for (let j = 0; j < 4; j++) { b.push(0, 0, 1.7 + j * 1.15); goodsOn(b, 2.7, .9, .75, 'pot', r); b.pop(); } }],
  ['宣城郡', (b, r) => { for (let i = 0; i < 16; i++) b.sph('glaze', -1 + (i % 4) * .6 + r() * .2, .62 + (i > 10 ? .25 : 0), 1.4 + ((i / 4) | 0) * .5, .3, .24, .28, ['#3f8f8a', '#2f7a8a', '#4fa08a'][i % 3], 5); bales(b, 0, .45, 4.8, 2.6, 2, 1.1, ['#f6f0e0', '#efe6cf'], r); }],
  ['始安郡', (b, r) => { bales(b, 0, .45, 2.4, 2.6, 2, 1.2, ['#b7b07a', '#a59c62'], r); for (let i = 0; i < 12; i++) b.lathe('glaze', -1.05 + (i % 4) * .7, .46, 4.1 + ((i / 4) | 0) * .75, [[.16, 0], [.26, .25], [.14, .5]], ['#2f7a5a', '#3f9a72', '#256048'][i % 3], 9); }],
  ['吳郡', (b, r) => { bales(b, 0, .45, 2.6, 2.7, 3, 1.7, ['#e9e0c8', '#ded2b4'], r); bales(b, 0, .45, 5.2, 2.5, 1.4, 1, ['#f4eddc', '#cfe0d8'], r); }],
];
export default {
  id: 'canal', name: '广运潭', title: '广运潭', sub: '天宝二年 · 望春楼下', near: .5, far: 9000,
  env: { sun: [222, 30], sunC: '#ffe6ba', sunI: 4.2, hemiS: '#b9d0ea', hemiG: '#8f8a60', hemi: .8, env: .85, top: '#2b66a6', mid: '#8ebcd8', hor: '#ecdfc0', glow: '#ffdca0', haze: 1, cloud: .6, cloudC: '#fffaf0', fogC: '#d8d6c6', fogD: .0011, fogH: 60, fogS: 25, fogSun: '#ffe6b4', fogA: .55, exp: .86, bloom: .3, bth: 1.15, ray: .3, sat: 1.14, con: .34 },
  build(S) {
    const r = rng(606), b = new B(); // 潭：东西向，望春楼在西端，面东
    const bank = (s) => { for (let i = 0; i < 6; i++) b.box('grass', 260, -2 + i * .55, s * (62 + i * 4.4 + 200), 1100, 1.6, 400, i % 2 ? '#7f8a48' : '#8a8f50'); }; bank(1); bank(-1); b.box('brick', -100, -2, 0, 12, 5.2, 150, P.brick, { ct: P.pave }); b.box('ground', -360, -.6, 0, 520, 3, 900, '#b7a072'); b.box('grass', 1400, -2, 0, 1300, 1.5, 1400, '#7f8a48');
    // 望春楼：高台二层
    b.push(-118, 2.4, 0, Math.PI / 2); b.box('brick', 0, 0, 0, 40, 8, 24, P.brick, { ct: P.pave, tx: .8, tz: .8 }); rail(b, [[-19, 8, 11], [19, 8, 11]], { panel: '#2f7355' }); for (const s of [1, -1]) rail(b, [[s * 19, 8, -11], [s * 19, 8, 11]], { panel: '#2f7355' }); hall(b, { y: 8, bays: [4, 4.4, 4.4, 4.8, 4.4, 4.4, 4], deps: [4.2, 4.6, 4.2], H: 4.9, R: .3, dou: 2, eave: 3.2, hero: true, plat: .5, ext: .8, steps: false, lift: 1.1, chi: false, ridge: 9 }); b.box('red', 0, 8 + 8.9, 0, 27, .3, 15, P.red, { ct: '#6f4a30' }); rail(b, [[-13.3, 17.2, 7.3], [13.3, 17.2, 7.3]], { h: 1 }); for (const s of [1, -1]) rail(b, [[s * 13.3, 17.2, -7.3], [s * 13.3, 17.2, 7.3]], { h: 1 }); hall(b, { y: 17.2, bays: [4.2, 4.4, 4.8, 4.4, 4.2], deps: [3.8, 4, 3.8], H: 4.4, R: .28, dou: 3, eave: 3.5, hero: true, noBase: 1, type: 'xie', lift: 1.2, front: (i) => i > 0 && i < 4 ? 'none' : 'win' }); b.pop();
    for (const s of [1, -1]) { b.box('plaster', -122, 2.4, s * 230, 3, 6, 400, '#c9a98a', { ct: P.tile }); } S.add(b.mesh());
    S.add(trees('willow', Array.from({ length: 90 }, (_, i) => ({ x: -80 + (i >> 1) * 22 + r() * 6, y: 1.2, z: (i % 2 ? 1 : -1) * (96 + r() * 26), s: .9 + r() * .4 })), { seed: 7 })); S.add(trees('huai', Array.from({ length: 120 }, () => ({ x: -260 + r() * 900, y: 1, z: (r() < .5 ? 1 : -1) * (128 + r() * 200), s: .8 + r() * .7 })), { seed: 8, dense: 7 }));
    const wg = new THREE.PlaneGeometry(1260, 132); wg.rotateX(0); const w = water(wg, { deep: '#2f5248', rip: .42 }); w.rotation.x = -Math.PI / 2; w.position.set(530, 0, 0); S.add(w);
    // 船队
    const fl = new THREE.Group(); S.add(fl); const T = FLEET.map(([n, g]) => { const q = new B(); boat(q, { r, goods: (b2) => { g(b2, r); bales(b2, 0, .45, -.4, 2.4, 1.0, .9, ['#e6dcc2', '#d8cbaa'], r); } }); for (const s of [1, -1]) q.cyl('red', 0, .4, 7.0 + s * .62, .04, .04, 2.6, P.wood, 6); return [n, q, []]; }); const pos = []; let k = 0;
    for (let row = 0; row < 26; row++) for (let c = 0; c < 9; c++) { if (row < 2 && c > 2 && c < 6) continue; const x = 40 + row * 23 + (r() - .5) * 4 + (c % 2) * 5, z = (c - 4) * 11.6 + (r() - .5) * 2.4; const p = { x, z, y: -.05 + r() * .08, ry: -Math.PI / 2 + (r() - .5) * .09 }; T[c === 6 ? [8, 0, 4, 5, 3, 6, 7, 1, 2][row % 9] : (c * 2 + row * 4) % 9][2].push(p); pos.push(p); k++; } this.boats = k + 3;
    for (const [n, q, l] of T) { fl.add(q.inst(l)); const tx = textTex(n, { vert: true, bg: '#f0e2c0', fg: '#2a1a10', border: '#8a2c1c', w: 128, fs: 100, font: 'LXGW WenKai TC' }); const h = 2.1, g = new THREE.PlaneGeometry(h * tx.image.width / tx.image.height, h); const m = new THREE.InstancedMesh(g, mat({ uniq: n, txt: 1, map: tx, vertexColors: false, side: THREE.DoubleSide }), l.length); const M = new THREE.Matrix4(), o = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(0, 2.2, 7.0); l.forEach((p, i) => { M.makeRotationY(p.ry); M.setPosition(p.x, p.y, p.z); m.setMatrixAt(i, M.multiply(o)); }); m.frustumCulled = false; m.castShadow = true; fl.add(m); }
    // 第一船与和歌之船
    const ld = new B(); for (const [x, z, L, W] of [[26, 0, 24, 6.4], [38, 12, 20, 5.2], [38, -12, 20, 5.2]]) { ld.push(x, 0, z, -Math.PI / 2); boat(ld, { L, W, mast: 0, cabin: false, r, hull: '#8f3a26' }); for (const s of [1, -1]) for (let i = 0; i < 5; i++) ld.box('cloth', s * (W / 2 + .03), .1, -L * .32 + i * L * .16, .05, .55, L * .14, i % 2 ? '#d8a63c' : '#2f7355'); if (L > 22) { drum(ld, -1.8, .5, -8, .7, 1.1, .5); drum(ld, 1.8, .5, -8, .7, 1.1, -.5); } ld.pop(); } fl.add(ld.mesh());
    const bn = banner('得寶歌', .9, 3.1, { bg: '#b8322a', font: 'LXGW WenKai TC' }); bn.position.set(36.4, 6.2, 0); bn.rotation.y = Math.PI / 2; fl.add(bn); const bp = new B(); bp.cyl('red', 36.4, .4, 0.5, .07, .05, 6, P.redD, 6); fl.add(bp.mesh());
    const cr = new Crowds({ add: (c) => fl.add(c) }); const W2 = -Math.PI / 2; // 朝西，面楼
    cr.put('lead', { x: 16.6, y: 1.0, z: 0, ry: W2, c1: '#3f8a52', c2: '#d8843a', md: 4, fq: 3.2, am: .45, ph: .1, s: 1.06 }); let q = 0; const sing = (x, y, z) => { cr.put(q % 3 === 0 ? 'lady' : q % 3 === 1 ? 'lady2' : 'lady3', { x, y, z, ry: W2, c1: pk(r, SKIRT), c2: pk(r, BOD), md: 9, fq: 3.2, am: .4, ph: 0 }); q++; }; for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) sing(19.6 + i * 1.3, .47, (j - 1.5) * 1.15); for (const s of [1, -1]) for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) sing(31.6 + i * 1.3, .47, s * 12 + (j - 1) * 1.15);
    for (let i = 0; i < 3; i++) for (const s of [1, -1]) cr.put(['flute', 'pipa', 'waist'][i], { x: 33.2 + i * 1.1, y: .5, z: s * 2.4, ry: W2, c1: '#c8452f', c2: '#e8c25a', md: i === 2 ? 5 : 0, fq: 3.2, ph: r() });
    for (const p of pos) { const c = Math.cos(p.ry), s = Math.sin(p.ry); for (const [lx, lz] of [[1.1, -6.2], [-1.1, 6.1], [1.2, .2]]) if (r() < .85) cr.put('boatman', { x: p.x + lx * c + lz * s, y: lz < -5 || lz > 5 ? .8 : .45, z: p.z - lx * s + lz * c, ry: p.ry + (r() - .5) * .5, c1: pk(r, ['#e9e1cf', '#cdb98e', '#b9a77a', '#dcd2b8']), ph: r() }); } cr.done();
    // 岸上观者山积、楼上君臣
    const c3 = new Crowds(S); for (const s of [1, -1]) stand(c3, r, 1250, () => { const t = (r() * 6) | 0; return { x: -84 + Math.pow(r(), 1.5) * 420, y: -.4 + t * .55, z: s * (63.5 + t * 4.4 + r() * 4), ry: s > 0 ? Math.PI + (r() - .5) * .8 : (r() - .5) * .8, md: r() < .3 ? 9 : 0, fq: 4 + r() * 2, am: .7 }; }, { mix: [.5, .42, .08] });
    c3.put('emperor', { x: -110.5, y: 19.65 + .0, z: 0, ry: Math.PI / 2, c1: '#8a2420', s: 1.06, ph: .3 }); for (const s of [1, -1]) { for (let i = 0; i < 4; i++) c3.put('fan', { x: -112, y: 19.65, z: s * (1.6 + i * 1.1), ry: Math.PI / 2, c1: '#a8241c', c2: i % 2 ? '#c8402f' : '#2f7355', ph: r() }); for (let i = 0; i < 12; i++) c3.put(i % 2 ? 'lady' : 'manFold', { x: -106 + (r() - .5), y: 10.9, z: s * (2 + i * 1.3), ry: Math.PI / 2, c1: i % 2 ? pk(r, SKIRT) : pk(r, [OFF[3], OFF[4], OFF[5], OFF[6]]), c2: pk(r, BOD), ph: r() }); for (let i = 0; i < 24; i++) c3.put('guard:flag', { x: -95.5, y: 3.2, z: s * (4 + i * 2.9), ry: Math.PI / 2, c1: '#8a2c1c', c2: pk(r, ['#d8a63c', '#b8322a', '#2b4a6e']), ph: r() }); } c3.put('manFold', { x: -92, y: 3.2, z: 0, ry: -Math.PI / 2, c1: OFF[3], md: 2, am: .6 }); c3.done();
    S.add(mist({ w: 1300, d: 300, y: 2.4, n: 2, gap: 3, a: .22, sc: 1 / 120, x: 500, col: '#f4ead0' })); S.onUpdate((t) => { fl.position.x = -t * .62 + 4; fl.position.y = Math.sin(t * .9) * .04; });
  },
  shots: [
    { d: 9, p: [[53, 4.4, 25], [24, 3.2, 19]], l: [[14, 4.5, -2], [-14, 7, 0]], f: [40, 44], sh: 70, sc: .6, e: 'soft' },
    { d: 8, p: [[6, 3.1, 7.4], [2.8, 2.6, 4.6]], l: [[14, 2.2, 0], [13, 2.1, -.3]], f: [44, 40], sh: 26, ap: .25, e: 'soft' },
    { d: 9.5, p: [[48, 3.5, 31.2], [100, 3.5, 31.2]], l: [[50, 1.0, 23], [102, 1.0, 23]], f: [50, 50], sh: 30, ap: .12, fo: 8.5, e: 'lin' },
    { d: 10, p: [[-111.7, 21.7, 3.4], [-106.5, 23, 5.5], [-94, 39, 9]], l: [[-60, 13, 0], [30, 4, 0], [120, 0, 0]], f: [46, 44], sh: 150, sc: .6, e: 'io' },
  ],
  caps: [
    { t: 1.4, d: 7.4, q: '堅預於東京、汴、宋取小斛底船三二百隻/置於潭側，其船皆署牌表之', s: '《舊唐書·韋堅傳》' },
    { t: 9.4, d: 7.2, q: '潭裏船車鬧/揚州銅器多', s: '《得寶歌》，見《舊唐書·韋堅傳》' },
    { t: 17.6, d: 8.6, q: '廣陵郡船：錦、鏡、銅器、海味/南海郡船：玳瑁、真珠、象牙、沈香/豫章郡船：名瓷、酒器、茶釜、茶鐺', s: '《舊唐書·韋堅傳》' },
    { t: 27.4, d: 8.6, q: '連檣彌亙數里/觀者山積', s: '《舊唐書·韋堅傳》' },
  ],
  facts: [
    { k: '哪一年、在哪里', q: '於長安城東九里長樂坡下、滻水之上架苑牆，東面有望春樓，樓下穿廣運潭以通舟楫，二年而成。', s: '《旧唐书》卷一百五《韦坚传》', v: '望春楼放在潭的西端，面向东面的来船。', n: '楼的形制没有记载，按唐代高台楼阁推想。水面大小也是推想。' },
    { k: '有多少条船', q: '取小斛底船三二百隻置於潭側。', s: '同上', v: '片中共有两百多条平底漕船，在三二百只的范围内。' },
    { k: '船上装什么', q: '若廣陵郡船，即於栿背上堆積廣陵所出錦、鏡、銅器、海味；丹陽郡船，即京口綾衫段；晉陵郡船，即折造官端綾繡；會稽郡船，即銅器、羅、吳綾、絳紗；南海郡船，即玳瑁、真珠、象牙、沈香；豫章郡船，即名瓷、酒器、茶釜、茶鐺、茶碗；宣城郡船，即空青石、紙筆、黃連；始安郡船，即蕉葛、蚺蛇膽、翡翠。船中皆有米，吳郡即三破糯米、方丈綾。凡數十郡。', s: '同上', v: '九种船，九块牌，货物按名目分别建模。每条船另放米袋。' },
    { k: '船夫的穿戴', q: '駕船人皆大笠子、寬袖衫、芒屨，如吳、楚之制。', s: '同上', v: '船夫戴大斗笠，穿宽袖短衫和草鞋。' },
    { k: '领唱的人', q: '白衣缺胯綠衫，錦半臂，偏袒膊，紅羅抹額，於第一船作號頭唱之。和者婦人一百人，皆鮮服靚妝，齊聲接影，鼓笛胡部以應之。', s: '同上', v: '绿衫、锦半臂、红抹额的领唱者站在第一船头；和歌女子正好一百人，分在三条船上；另有鼓、笛、琵琶。', n: '原文“偏袒膊”（露一臂），片中没有表现。' },
  ],
};
