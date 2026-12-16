// 第五幕：坊间街市（崇仁坊一带），午后到黄昏
import * as THREE from 'three';
import { rng, G, smooth, C, mat } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { hall, wardWall, rail } from '../kit/arch.js';
import { shop, oven, flowers, banner, sign } from '../kit/market.js';
import { trees, stall, drum, smoke, glows, petals, barrels, bales, SILK, lanternPost } from '../kit/props.js';
import { Crowds, clearWay, stream, stand, quarter, fillQuarter, wardGate, MEN, SKIRT, BOD, HUC, OFF, pk } from './common.js';
const L = [['茶', 'tea', '茶'], ['南赵家', 'music', null], ['', 'cake', '胡饼'], ['', 'wine', '酒'], ['', 'silk', null], ['', 'fruit', null], ['', 'food', '酒'], ['', 'pot', null], ['', 'spice', null], ['', 'tea', '茶'], ['', 'silver', null], ['', 'wine', '新酒']];
export default {
  id: 'street', name: '坊间街市', title: '坊间街市', sub: '崇仁坊 · 午后至掌灯', near: .25, far: 5000, envPow: 3.2,
  env: { sun: [238, 36], sunC: '#ffe2b0', sunI: 4.5, hemiS: '#b6cbe6', hemiG: '#b08f66', hemi: .85, env: .8, top: '#2c66a8', mid: '#8fb8d4', hor: '#f0e2c0', glow: '#ffdca0', haze: 1, cloud: .5, cloudC: '#fff8ea', fogC: '#dccfb4', fogD: .0019, fogH: 35, fogS: 18, fogSun: '#ffe2ac', fogA: .6, exp: .86, bloom: .3, ray: .3, sat: 1.15, con: .34, night: 0 },
  env2: { sun: [262, 5], sunC: '#ff9a50', sunI: 2.6, hemiS: '#8f9fd0', hemi: .7, env: .55, top: '#24386e', mid: '#9a7f9c', hor: '#f6a868', glow: '#ff9a4a', cloudC: '#ffb98a', fogC: '#c08f78', fogSun: '#ffa860', exp: .98, bloom: .5, night: 1 },
  build(S) { S.gy = 0.052;
    const r = rng(505), b = new B(); b.box('ground', 0, -.6, 0, 700, .6, 700, '#c2a67c'); b.box('roadz', 0, -.55, -60, 15, .6, 220, '#cfb287'); b.box('road', 0, -.55, 108, 640, .62, 70, '#d0b388');
    // 坊内街：两侧店铺
    let k = 0; for (const s of [1, -1]) { let z = 44; while (z > -150) { const w = 5 + r() * 5; const [nm, kd, fl] = L[(k * 5 + (s > 0 ? 0 : 3)) % L.length]; k++; shop(b, S, { x: s * 11.2, z: z - w / 2, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, w, kind: kd, name: nm, r, two: kd === 'food' || (kd === 'wine' && r() < .6) || k % 7 === 0, flag: fl, lite: z < -70, lamp: 1 }); z -= w + .9 + r() * .8; } }
    wardGate(b, 0, 58, 0); for (const s of [1, -1]) { wardWall(b, s * 5.6, 58, s * 300, 58, 3); } wardWall(b, -300, 158, 300, 158, 3); b.box('plain', 0, -.18, 71, 600, .2, 3, '#4d4436'); b.box('stone', 0, 0, 71, 12, .22, 4.6, P.stone);
    // 胡饼炉、茶摊、卖花、杂摊
    oven(b, -5.0, 20, Math.PI / 2, r); oven(b, 5.2, -22, -Math.PI / 2, r); flowers(b, 5.0, 33, -Math.PI / 2, r, 5.4); flowers(b, -5.2, -8, Math.PI / 2, r, 4.6); for (const [x, z, g] of [[5.4, 12, 'fruit'], [-5.4, 6, 'pot'], [5.4, 2, 'cake'], [-5.4, -22, 'fruit'], [5.4, -38, 'silk'], [-5.4, -44, 'spice'], [5.4, -60, 'fruit'], [-5.4, -66, 'pot'], [-5.4, 40, 'fruit']]) stall(b, x, z, x > 0 ? -Math.PI / 2 : Math.PI / 2, { cloth: pk(r, ['#c9b68c', '#b59a6a', '#d6c8a4', '#5b6d7c', '#8f6a44', '#9a5238']), goods: g, r, w: 2.5 }); barrels(b, -6.2, 31, 6, r);
    // 斗鸡圈
    const KX = 0.4, KZ = -2.5; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; b.box('red', KX + Math.cos(a) * 1.5, 0, KZ + Math.sin(a) * 1.5, .06, .42, .3, '#a5804e', { ry: -a }); } b.cyl('plain', KX, .005, KZ, 1.46, 1.46, .02, '#d9bd8c', 26);
    // 拔河：大旗为界，震鼓
    const TZ = 104; b.cyl('red', 0, 0, TZ - 2.2, .09, .06, 7.6, P.redD, 8); for (const x of [-8, 8]) drum(b, x, 0, TZ - 9, 1.2, 1.8, Math.PI / 2 + (x > 0 ? .5 : -.5));
    S.add(b.mesh()); const fl = banner('界', 1.5, 3.6, { bg: '#b8322a', fg: '#f6e6b8' }); fl.position.set(.85, 7.4, TZ - 2.2); S.add(fl);
    const rb = new B(); rb.cyl('plain', 0, 0, 0, .075, .075, 132, '#c9a668', 8, {}); const rope = rb.mesh(); rope.rotation.z = Math.PI / 2; rope.position.set(66, 1.02, TZ); const rp = new THREE.Group(); rp.add(rope); const kn = new B(); kn.sph('cloth', 0, 1.02, TZ, .2, .26, .2, '#d8281c', 8); kn.quad('cloth', [-.16, .3, TZ], [.16, .3, TZ], [.1, 1, TZ], [-.1, 1, TZ], '#d8281c'); const sm = new B(); for (const s of [1, -1]) for (let i = 0; i < 52; i++) for (const q of [1, -1]) { const x = s * (4.4 + i * 1.12); sm.beam('plain', [[x - s * .7, 1.02, TZ + q * .08], [x, 1.2, TZ + q * .52]], .03, .03, '#b8955a'); } rp.add(kn.mesh(), sm.mesh()); S.add(rp); S.onUpdate((t) => { const T = G.uTime.value - 100; rp.position.x = Math.sin(T * 1.25) * .16 + Math.sin(T * .43) * .24; });
    // 民居、树
    const qs = [...fillQuarter(r, -140, -150, -17, 52, 19, 17, .14), ...fillQuarter(r, 17, -150, 140, 52, 19, 17, .14)]; quarter(S, r, qs, { near: (q) => Math.abs(q.x) < 46 && q.z > -70 }); quarter(S, r, fillQuarter(r, -200, 166, 200, 300, 20, 19), { near: () => false }); const tr = []; for (const s of [1, -1]) for (let z = 50; z > -150; z -= 17) tr.push({ x: s * 7.4, z: z + r() * 3, s: .55 + r() * .15 }); for (let x = -260; x < 260; x += 11) { tr.push({ x, z: 76, s: .95 + r() * .25 }, { x: x + 4, z: 141, s: .95 + r() * .25 }); } for (let i = 0; i < 60; i++) tr.push({ x: (r() < .5 ? -1 : 1) * (24 + r() * 110), z: 44 - r() * 180, s: .6 + r() * .4 }); S.add(trees('huai', tr.filter((t) => !(Math.abs(t.x) < 5 && t.z > 60)), { seed: 6 }));
    S.add(smoke([[-5, 1.2, 20], [5.2, 1.2, -22], [-13, 5, 8], [13, 5, -14], [-12, 5, -50], [12, 5, 28]], { s: .55, rise: 5.5, a: .2 })); S.add(petals(260, [16, 7, 90], { c: [0, 0, -8], col: '#f4c9d2', size: .035 }));
    // 掌灯：灯火逐盏亮起
    const lp = new B(), gl = []; for (const s of [1, -1]) for (let z = 46; z > -150; z -= 4.6) { const x = s * 8.2, y = 2.85; lp.beam('plain', [[x, 3.2, z], [x, y + .2, z]], .02, .02, '#3a2a1a'); lp.sph('glow', x, y, z, .17, .21, .17, '#ffd9a0', 8); gl.push([x, y, z, 2.6, '#ff9c3a']); gl.push([s * 10.4, 2.1, z + 1.6, 4, '#ff8a2e']); } for (let i = 0; i < 240; i++) gl.push([(r() < .5 ? -1 : 1) * (22 + r() * 110), 2.2, 44 - r() * 190, 1.5, '#ff9c3a']); for (const x of [-5, 5.2]) gl.push([x, 1.15, x < 0 ? 20 : -22, 1.8, '#ff6a1e']); const gm = mat({ uniq: 'lantern', emissive: '#ffab52', emissiveIntensity: 0 }); S.add(lp.mesh({ mats: { glow: gm }, cast: false })); const gp = S.add(glows(gl, { i: 1.1 })); const pls = []; for (const z of [34, 10, -14, -40]) { const p = new THREE.PointLight('#ff9a48', 0, 26, 1.6); p.position.set(0, 4.2, z); S.add(p); pls.push(p); } S.onUpdate(() => { const n = G.uNight.value; const on = smooth(.12, .6, n); gp.material.uniforms.uOn.value = on; gm.emissiveIntensity = on * 2.6; for (const p of pls) p.intensity = on * 150; });
    // ---------- 人 ----------
    // 行人按镜头分组，每组只走自己那段时间，走不到街段尽头
    const cr = new Crowds(S), T0 = S.def.t0, G4 = [[[0], [0, 10.1], 1, 0], [[0, 1, 2], [0, 23.1], 0, 1], [[3, 4], [22.9, 41.7], 1, 1], [[5], [41.3, 52.2], 1, 1]].map(([on, win, near, far]) => ({ on, win, near, far, c: new Crowds(S) })); cr.avoid = [[-2.6, 17.3, 1.4], [-3.6, 17.9, 1.1], [2.2, 33.6, 1.5], [3.1, 33, .9], [1.9, 1.6, 1.3], [1.1, .2, .9], [5, 33, 2.5], [5, 31, 1.6], [5, 35, 1.6], [-5.2, -8, 2.4]]; const mx = [.44, .36, .12, .08]; for (const [x0, x1, n] of [[-4.2, -1.6, 70], [-1.6, 1.6, 50], [1.6, 4.2, 70]]) for (const q of G4) { if (q.near) stream(q.c, r, n * .8 | 0, { x0, x1, z: 31, L: 48, mix: mx, win: q.win, T0 }); if (q.far) stream(q.c, r, n, { x0, x1, z: -70, L: 120, mix: mx, win: q.win, T0 }); }
    stand(cr, r, 90, () => { const s = r() < .5 ? 1 : -1; return { x: s * (4 + r() * 1.0), z: 46 - r() * 170, ry: s > 0 ? Math.PI / 2 : -Math.PI / 2 }; }, { mix: [.45, .45, .1] }); stand(cr, r, 70, () => { const s = r() < .5 ? 1 : -1; return { x: s * (10.6 + r() * 1.4), y: .33, z: 44 - r() * 170, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2 }; }, { mix: [.6, .34, .06] });
    cr.put('seller', { x: -3.7, z: 21.4, ry: -Math.PI / 2, c1: '#e9e1cf', ph: .2 }); cr.put('man', { x: -5.9, z: 19, ry: Math.PI / 2, c1: '#9a6a43', md: 5, fq: 3, ph: .1 }); for (let i = 0; i < 6; i++) cr.put(i % 2 ? 'lady' : 'man', { x: -3.4 + r() * .9, z: 18 + i * .9, ry: -Math.PI / 2 + (r() - .5) * .6, c1: i % 2 ? pk(r, SKIRT) : pk(r, MEN), c2: pk(r, BOD), ph: r() }); for (let i = 0; i < 7; i++) cr.put(i % 3 ? 'lady' : 'manFold', { x: 2.9 + r() * .5, z: 30.6 + i * .85, ry: Math.PI / 2 + (r() - .5) * .7, c1: i % 3 ? pk(r, SKIRT) : pk(r, MEN), c2: pk(r, BOD), ph: r() });
    for (const [x, z, ry, t, c] of [[3.3, 30.3, 1.4, 'lady', '#c8402f'], [3.05, 29.6, 1.2, 'lady3', '#e0a83c'], [3.35, 35.9, 1.8, 'lady2', '#5a6fa5'], [3.1, 36.7, 1.9, 'man', '#e9e1cf'], [6.95, 31.9, -1.57, 'man', '#9a6a43'], [6.9, 34.3, -1.57, 'lady', '#3f7f5a']]) cr.put(t, { keep: 1, x, z, ry, c1: c, c2: '#f3e6cf', ph: r() });
    // 斗鸡与围观
    cr.put('cock', { x: KX - .34, z: KZ, ry: Math.PI / 2, c1: '#b8542a', c2: '#1f3a34', md: 8, fq: 5.2, ph: 0, s: 1.15 }); cr.put('cock', { x: KX + .34, z: KZ, ry: -Math.PI / 2, c1: '#e8e0cc', c2: '#8a2c1c', md: 8, fq: 5.2, ph: .5, s: 1.15 }); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 * 2, q = 2.1 + (i >= 20 ? .75 : 0) + r() * .2; const x = KX + Math.cos(a) * q, z = KZ + Math.sin(a) * q; const kid = i < 20 && i % 4 === 0; if (a % 6.283 > .75 && a % 6.283 < 1.75) continue; cr.put(kid ? 'kid' : i % 5 === 2 ? 'cheer' : i % 3 === 0 ? pk(r, ['lady', 'lady2', 'lady3']) : 'man', { x, z, ry: Math.atan2(KX - x, KZ - z), s: kid ? .66 : .96 + r() * .08, c1: kid ? pk(r, ['#d8702c', '#3f7f5a', '#c8402f']) : i % 3 === 0 ? pk(r, SKIRT) : pk(r, MEN), c2: pk(r, BOD), md: i % 5 === 2 || kid ? 9 : 0, fq: 5 + r() * 2, ph: r(), am: .8 }); }
    for (const q of G4) if (q.near) for (let i = 0; i < 9; i++) q.c.put('kid', { win: q.win, seg: [28, 44, 'z', T0], lane: [-3, 3, 'z'], x: -1 + r() * 3, z: 28, ry: i % 2 ? 0 : Math.PI, s: .58 + r() * .14, c1: pk(r, ['#d8702c', '#3f7f5a', '#c8402f', '#3a5d94']), sp: 2.1, L: 44, ph: r(), md: 1, fq: 8, am: 1.2 });
    for (let i = 0; i < 4; i++) cr.put(i % 2 ? 'rider' : 'riderL', { x: i % 2 ? .6 : -.9, z: -20, ry: i % 2 ? 0 : Math.PI, L: 150, ph: i / 4 + .1, sp: 1.3, md: 1, fq: 3.8, am: .6, c1: i % 2 ? OFF[6] : '#c8402f', c2: i % 2 ? '#2f7355' : '#f1d3c2' }); cr.put('oxcart', { x: 1, z: -50, ry: 0, L: 170, ph: .447, sp: .9, md: 1, fq: 3, am: .7, c1: '#8a9a7a', c2: '#c9b48a' });
    // 拔河：两朋各约百人
    for (const s of [1, -1]) { for (let i = 0; i < 52; i++) for (const q of [1, -1]) cr.put('puller', { x: s * (4.6 + i * 1.12), z: TZ + q * .55, ry: -s * Math.PI / 2, rx: -.36 - r() * .08, c1: s > 0 ? pk(r, ['#c8402f', '#b8322a', '#d8702c']) : pk(r, ['#3a5d94', '#2f6f8e', '#4a6288']), c2: '#fff', md: 7, am: s > 0 ? 1 : -1, ph: r(), s: .97 + r() * .07 }); for (let i = 0; i < 2; i++) cr.put('drummer', { x: s * 8 + (i ? 1.5 : -1.5) * .55, z: TZ - 7.2, ry: Math.PI, c1: '#b23a2a', md: 5, fq: 7, ph: i * .5 }); }
    for (let i = 0; i < 300; i++) { const far = i % 2; const x = (r() - .5) * 112, z = far ? TZ - 12.5 - r() * 5 : TZ + 6.5 + r() * 5.5; if (far && Math.abs(Math.abs(x) - 8) < 3) continue; if (!far && x > -27 && x < -9) continue; const q = r(); const t = q < .22 ? 'cheer' : q < .52 ? 'man' : q < .84 ? 'lady' : q < .93 ? 'hu2' : 'kid'; cr.put(t, { x, z, ry: far ? 0 + (r() - .5) * .5 : Math.PI + (r() - .5) * .5, c1: t === 'lady' ? pk(r, SKIRT) : t === 'hu2' ? pk(r, HUC) : t === 'kid' ? '#d8702c' : pk(r, MEN), c2: pk(r, BOD), md: r() < .5 ? 9 : 0, fq: 5 + r() * 3, am: .8, ph: r(), s: t === 'kid' ? .66 : .95 + r() * .1 }); } stream(cr, r, 90, { axis: 'x', x: 0, x0: 122, x1: 138, z: 0, L: 360 }); clearWay(S, [cr, ...G4.map((q) => q.c)]); cr.done(); G4.forEach((q) => q.c.done()); S.onUpdate((t, dt, L) => G4.forEach((q) => q.c.show(q.on.includes(L.j))));
  },
  shots: [
    { d: 10, p: [[-.4, 2.35, 50], [.3, 2.1, 27]], l: [[0, 2.4, 30], [-1, 1.9, 8]], f: [46, 42], sh: 34, sc: .45, e: 'lin' },
    { d: 6.5, p: [[-2.5, 1.75, 16.4], [-3.1, 1.55, 17.3]], l: [[-5.0, .92, 18.9], [-5.1, .86, 18.9]], f: [44, 40], sh: 10, ap: .25, e: 'soft', aoR: .4, exp: 1.55 },
    { d: 6.5, p: [[1.9, 1.9, 34.6], [2.3, 1.75, 32.8]], l: [[5, .85, 33], [5, .8, 32.8]], f: [46, 42], sh: 11, ap: .3, e: 'soft', aoR: .4, exp: 1.3 },
    { d: 7.5, p: [[2.6, 2.5, 1.7], [1.2, 2.1, 1.0]], l: [[.4, .45, -2.5], [.4, .4, -2.5]], f: [44, 38], sh: 12, ap: .2, e: 'soft', aoR: .4, exp: 1.2 },
    { d: 11, p: [[-30, 3.1, 117.5], [-12, 2.6, 110.2], [-4, 3.6, 113]], l: [[-8, 1.5, 104], [0, 1.2, 104], [14, 1.4, 103.6]], f: [44, 42], sh: 46, sc: .7, e: 'soft' },
    { d: 10.5, p: [[0, 3.0, 42], [0, 7, 49], [0, 13, 56]], l: [[0, 2.8, 0], [0, 3.2, -10], [0, 2, -30]], f: [42, 48], sh: 60, sc: .6, e: 'io' },
  ],
  caps: [
    { t: 1.2, d: 8.6, q: '工賈輻湊，遂傾兩市/晝夜喧呼，燈火不絕/京中諸坊，莫之與比', s: '《長安志》卷八“崇仁坊”' },
    { t: 10.2, d: 6, q: '胡麻餅樣學京都/面脆油香新出爐', s: '白居易《寄胡餅與楊萬州》' },
    { t: 16.7, d: 6, q: '共道牡丹時/相隨買花去', s: '白居易《買花》' },
    { t: 23.2, d: 7, q: '上之好之，民風尤甚/都中男女，以弄雞為事', s: '陳鴻《東城老父傳》', left: 1 },
    { t: 31, d: 9.8, q: '大絙之中，立大旗為界/震鼓叫噪，使相牽引', s: '封演《封氏聞見記》卷六' },
    { t: 41.8, d: 9.4, q: '憶昔開元全盛日/稻米流脂粟米白/公私倉廩俱豐實', s: '杜甫《憶昔》' },
  ],
  facts: [
    { k: '崇仁坊为什么热闹', q: '選人京城無第宅者，多停憩此。因是工賈輻湊，遂傾兩市，晝夜喧呼，燈火不絕，京中諸坊，莫之與比。', s: '《长安志》卷八', v: '坊内街道两侧排开店铺，天黑后掌灯。', n: '这条记载没有注明年份，坊内夜市的兴盛可能偏中唐以后。本片把它作为唐代街市的样貌来表现。' },
    { k: '乐器铺南赵家', s: '《唐两京城坊考》卷三引《乐府杂录》', v: '崇仁坊南赵家以修造琵琶闻名，坊中多造乐器。街上挂“南赵家”招牌的店陈列琵琶和琴。' },
    { k: '茶铺', q: '城市多開店鋪，煎茶賣之，不問道俗，投錢取飲。', s: '《封氏闻见记》卷六', v: '记的是开元以后饮茶风气传到京城的情形。街上设茶铺。' },
    { k: '卖牡丹', q: '上張幄幕庇，旁織巴籬護。水灑復泥封，移來色如故。', s: '白居易《买花》', v: '花摊照诗中所写，上有布幕，旁有竹篱，花根带泥。', n: '诗写于中唐，意在讽喻“一丛深色花，十户中人赋”。' },
    { k: '拔河', q: '今民則以大麻絙，長四五十丈，兩頭分繫小索數百條，掛於胸前。分二朋，兩向齊挽。', s: '《封氏闻见记》卷六', v: '绳长 132 米（四五十丈约合 118—147 米），两队共 208 人，每人胸前一条小索，绳中立大旗，旁有大鼓。', n: '书中说拔河多在正月望日、清明举行；放在坊门外的大街，是本片的安排。' },
    { k: '斗鸡', q: '諸王世家、外戚家、貴主家、侯家，傾帑破產，市雞以償雞值，都中男女以弄雞為事，貧者弄假雞。', s: '《东城老父传》', v: '街心设斗鸡圈。', n: '原文带有批评的意思。' },
    { k: '为什么街上没有走索', q: '自胡寇覆蕩，伶倫分散，外方始有此妓。', s: '《封氏闻见记》卷六“绳妓”', v: '安史之乱以前，走索只在宫廷表演，所以本片把它放在勤政楼一幕。' },
  ],
};
