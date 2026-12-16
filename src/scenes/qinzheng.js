// 第八幕：勤政务本楼前，千秋节大酺
import * as THREE from 'three';
import { rng, G, smooth, V } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { hall, rail, wardWall } from '../kit/arch.js';
import { trees, drum, sign, glows, banner, textTex } from '../kit/props.js';
import { Crowds, stand, quarter, fillQuarter, MEN, SKIRT, BOD, OFF, HUC, pk } from './common.js';
import { People } from '../kit/people.js';
export default {
  id: 'qinzheng', name: '勤政楼', title: '勤政楼', sub: '八月五日 · 千秋节', near: .4, far: 8000, envPow: 1.1,
  env: { sun: [272, 9], sunC: '#ffb066', sunI: 4.2, hemiS: '#9aaee0', hemiG: '#a07a58', hemi: .8, env: .7, top: '#24508e', mid: '#9aa6be', hor: '#f7c27e', glow: '#ffb25e', haze: 1.3, cloud: .62, cloudC: '#ffd2a4', cloudLit: 1.1, fogC: '#cfae90', fogD: .0013, fogH: 45, fogS: 20, fogSun: '#ffbe78', fogA: .75, exp: 1.0, bloom: .4, ray: .45, sat: 1.15, con: .34, night: .2 },
  env2: { sun: [278, 1.6], sunC: '#ff8848', sunI: 2.6, hemiS: '#7386cc', hemi: .8, env: .62, top: '#16275c', mid: '#6f6a9c', hor: '#f0935a', glow: '#ff8a44', cloudC: '#e8907a', fogC: '#8f7480', fogSun: '#ff9a5a', exp: 1.12, bloom: .6, night: 1 },
  build(S) { S.gy = 0.03;
    const r = rng(808), b = new B(); b.box('ground', 0, -.6, 0, 900, .6, 900, '#bfa277'); b.box('pave', 0, -.55, 34, 120, .58, 96, '#bda98a');
    // 兴庆宫南墙与勤政务本楼（26.5×19 米，五间三进），西为花萼相辉楼
    for (const s of [1, -1]) b.box('plaster', s * 156, 0, -14, 280, 7.5, 4, '#c79f80', { ct: P.tile, tz: .4 }); b.box('brick', 0, 0, -16, 33, 8, 25, P.brick, { ct: P.pave, tx: .6, tz: .6 }); rail(b, [[-15.6, 8, -4.4], [15.6, 8, -4.4]], { panel: '#2f7355' }); for (const s of [1, -1]) rail(b, [[s * 15.6, 8, -27.6], [s * 15.6, 8, -4.4]], { panel: '#2f7355' });
    const bays = [5, 5.3, 5.9, 5.3, 5]; hall(b, { y: 8, z: -16, bays, deps: [6.1, 6.8, 6.1], H: 4.9, R: .33, dou: 2, eave: 3.4, hero: true, plat: .4, ext: 1, steps: false, lift: 1.1, chi: false, ridge: 8 }); b.box('red', 0, 17.0, -16, 29, .3, 21.4, P.red, { ct: '#6f4a30' }); rail(b, [[-14.3, 17.3, -5.5], [14.3, 17.3, -5.5]], { h: 1 }); for (const s of [1, -1]) rail(b, [[s * 14.3, 17.3, -26.5], [s * 14.3, 17.3, -5.5]], { h: 1 }); hall(b, { y: 17.3, z: -16, bays: [4.6, 5, 5.6, 5, 4.6], deps: [5.4, 6, 5.4], H: 4.6, R: .3, dou: 3, eave: 3.9, hero: true, noBase: 1, type: 'xie', lift: 1.4, front: (i) => i > 0 && i < 4 ? 'none' : 'win' });
    b.push(-96, 0, -26, 0); b.box('brick', 0, 0, 0, 30, 7, 30, P.brick, { ct: P.pave, tx: .6, tz: .6 }); hall(b, { y: 7, bays: Array(5).fill(5), deps: Array(5).fill(4.6), H: 4.6, R: .3, dou: 2, eave: 3.2, plat: .4, ext: .6, steps: false, hero: true, chi: false, ridge: 6, lift: 1 }); hall(b, { y: 15, bays: Array(5).fill(4.4), deps: Array(5).fill(4), H: 4.2, R: .28, dou: 2, eave: 3, noBase: 1, chi: false, ridge: 5, front: 'win', hero: true, lift: 1 }); hall(b, { y: 22.4, bays: Array(3).fill(5.2), deps: Array(3).fill(4.8), H: 4, R: .26, dou: 3, eave: 3.4, noBase: 1, type: 'xie', front: 'win', hero: true, lift: 1.3 }); b.pop();
    // 楼上垂帘、御座
    for (const x of [-5, 0, 5]) { b.quad('cloth', [x - 2.3, 20.3, -7.7], [x + 2.3, 20.3, -7.7], [x + 2.3, 21.6, -7.7], [x - 2.3, 21.6, -7.7], '#d8a63c'); } 
    // 太常大鼓，藻绘如锦
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) drum(b, s * (20 + i * 4.2), 0, 1 + i * 1.6, 1.35, 1.9, s * .5, { c: ['#a52c1c', '#2f7355', '#c98a2c', '#2b4a6e', '#8f2f52'][i] });
    // 三层板床
    const BX = -15, BZ = 27; for (let i = 0; i < 3; i++) { const w = 5.6 - i * 1.3, h = .78; b.box('red', BX, i * h + h - .16, BZ, w, .16, w * .8, '#8a2c1c', { ct: '#c9a24a' }); for (const sx of [1, -1]) for (const sz of [1, -1]) b.box('red', BX + sx * (w / 2 - .15), i * h, BZ + sz * (w * .4 - .15), .16, h, .16, P.red); b.box('gold', BX, i * h + h - .2, BZ + w * .4 + .02, w, .12, .04, '#d8a63c'); }
    // 绳伎：长绳两端属地，埋鹿卢系之，内立柱起绳
    const RZ = 14, RX0 = 8, RX1 = 40, RH = 9; for (const x of [RX0 + 5, RX1 - 5]) { for (const s of [1, -1]) b.beam('red', [[x, 0, RZ + s * 2.2], [x, RH + .4, RZ + s * .12]], .2, .2, P.red); b.box('gold', x, RH + .35, RZ, .4, .3, .5, '#d8a63c'); } for (const [x, s] of [[RX0 - 3, -1], [RX1 + 3, 1]]) { b.cyl('red', x, 0, RZ - .7, .12, .12, 1, P.wood, 8); b.cyl('red', x, 0, RZ + .7, .12, .12, 1, P.wood, 8); b.beam('red', [[x, .7, RZ - .8], [x, .7, RZ + .8]], .34, .34, '#8a5a30'); b.beam('plain', [[x, .9, RZ], [s < 0 ? RX0 + 5 : RX1 - 5, RH + .62, RZ]], .05, .05, '#e0cfa0'); } b.beam('plain', [[RX0 + 5, RH + .62, RZ], [(RX0 + RX1) / 2, RH + .5, RZ], [RX1 - 5, RH + .62, RZ]], .05, .05, '#e0cfa0');
    wardWall(b, -300, 92, 300, 92, 3); S.add(b.mesh()); const pl = sign('勤政务本', 1.35, { bg: '#18324a', fg: '#e8c25a', h: 150, fs: 126 }); pl.position.set(0, 24.2, -16 + 10.4); pl.rotation.x = .14; S.add(pl);
    quarter(S, r, fillQuarter(r, -260, 98, 260, 300, 21, 20), { near: (q) => q.z < 130 && Math.abs(q.x) < 80 }); S.add(trees('huai', Array.from({ length: 90 }, (_, i) => ({ x: i < 44 ? -220 + i * 10 : (r() - .5) * 500, z: i < 44 ? 84 : -50 - r() * 160, s: .8 + r() * .5 })), { seed: 14 })); for (let i = -7; i <= 7; i++) { if (Math.abs(i) < 1) continue; const f = banner('', .8, 3, { bg: ['#b8322a', '#d8a63c', '#2f7355', '#2b4a6e'][(i + 8) % 4] }); f.position.set(i * 2.2, 16.6, -4.2); S.add(f); }
    // ---------- 人与兽 ----------
    const cr = new Crowds(S); const HX = 0, HZ = 24; // 舞马三十匹，分左右部
    let n = 0; const hs = []; for (const s of [1, -1]) for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { if (n >= 29) break; hs.push({ x: HX + s * (3.2 + i * 2.7) * (s < 0 ? .92 : 1), z: HZ - 4 + j * 5.2 + (i % 2) * 1.2 }); n++; } const near = (a) => Math.hypot(a.x - BX, a.z - BZ) < 6.5; const coat = ['#f0eadc', '#f0eadc', '#8a4a28', '#c98a52', '#4a3226', '#e2d2b4']; const hh = hs.map((a) => near(a) ? { x: a.x - 1, z: 41 + r() * 3 } : a); for (const a of hh) cr.put('dhorse', { ...a, ry: 0 + (a.x > 0 ? -.35 : .35), c1: pk(r, coat), c2: pk(r, ['#b8322a', '#2f6a8a', '#8f2f52', '#c98a2c', '#2f7355']), md: 6, fq: 2.6, am: .85, ph: ((a.x > 0 ? 0 : .5) + (a.z | 0) * .02) % 1, s: 1.04 }); cr.put('rearhorse', { x: BX, y: 2.34, z: BZ, ry: .5, c1: '#f4eee0', c2: '#b8322a', md: 6, fq: 2.6, am: 1, ph: .1, s: 1.08 }); this.horses = hh.length + 1;
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; cr.put(['pipa', 'flute', 'waist', 'flute'][i % 4], { x: BX + Math.cos(a) * 4.7, z: BZ + Math.sin(a) * 4.4, ry: Math.atan2(-Math.cos(a), -Math.sin(a)), c1: '#e6d08a', c2: '#e8c25a', md: i % 4 === 2 ? 5 : 0, fq: 2.6, ph: r() }); } // 淡黄衫、文玉带
    // 宫女数百人，自帷中击雷鼓
    const db = new B(); for (let i = 0; i < 15; i++) for (let j = 0; j < 8; j++) for (const s of [1]) { const x = -56 + i * 2.5, z = 46 + j * 2.6; db.lathe('glaze', x, .5, z - .62, [[.3, 0], [.42, .18], [.42, .34], [.3, .52]], (i + j) % 2 ? '#b8322a' : '#2f7355', 10); db.cyl('plain', x, 1.02, z - .62, .3, .3, .02, '#eadbb6', 10); db.box('red', x, 0, z - .62, .5, .5, .5, P.redD); cr.put('drummerF', { x, z, ry: Math.PI, c1: ['#c8402f', '#e0a83c', '#3f7f5a'][j % 3], c2: '#f3e6cf', md: 5, fq: 5.2, ph: (i + j) % 2 * .5 }); } S.add(db.mesh());
    // 大象入场，或拜或舞
    for (const [x, z, ry, ph] of [[30, 48, 2.7, 0], [37, 41, 2.9, .4], [44, 50, 2.6, .7]]) cr.put('elephant', { x, z, ry, c1: '#c8402f', c2: pk(r, ['#b8322a', '#2f6a8a', '#8f2f52']), md: 1, fq: 1.5, am: .5, ph, s: 1 });
    // 绳上三人
    for (const [x, sp, ph] of [[17, .35, 0], [24, -.3, .4], [31, .3, .8]]) cr.put('acro', { x, y: RH + .62, z: RZ, ry: Math.PI / 2, c1: pk(r, ['#d8408a', '#e0a83c', '#3f9a7a']), c2: '#f0e0b0', md: 1, fq: 2, am: .35, ph: ((((.4 - (S.def.t0 + 100) * .12) % 6) + 6) % 6) / 6 + ph * 0, sp: .12, L: 6 }); cr.put('acro', { x: 22, y: RH + .62, z: RZ, ry: Math.PI / 2, c1: '#c8402f', md: 0, ph: .2 }); cr.put('acro', { x: 22, y: RH + .62 + 1.52, z: RZ, ry: Math.PI / 2, c1: '#e0a83c', md: 0, ph: .2, s: .86 });
    // 金吾仗、百官、蕃酋、观者
    for (let i = 0; i < 40; i++) for (const s of [1, -1]) cr.put(i % 4 ? 'guard:ji' : 'guard:flag', { x: s * 61, z: -6 + i * 2.2, ry: -s * Math.PI / 2, c1: '#b23a2a', c2: pk(r, ['#d8a63c', '#b8322a', '#2b4a6e']), ph: r() }); for (const s of [1, -1]) for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) cr.put(i > 8 ? 'hu2' : 'manFold', { x: s * (18.5 + i * 1.5), z: -8.5 + j * 1.4, ry: 0, c1: i > 8 ? pk(r, HUC) : [OFF[3], OFF[4], OFF[5]][j], c2: '#e9dfc8', ph: r() }); stand(cr, r, 900, () => { const s = r(); return { x: (r() - .5) * 116, z: 69 + s * 18, ry: Math.PI + (r() - .5) * .5, md: r() < .35 ? 9 : 0, fq: 4 + r() * 3, am: .8 }; }, { mix: [.5, .42, .08] });
    cr.put('emperor', { x: 0, y: 17.35, z: -6.3, ry: 0, c1: '#c98a2a', s: 1.08, ph: .3 }); for (const s of [1, -1]) { for (let i = 0; i < 5; i++) cr.put(i % 2 ? 'lady' : 'lady3', { x: s * (1.5 + i * 1.2), y: 17.35, z: -6.2, ry: 0, c1: SKIRT[i], c2: BOD[i], ph: r() }); cr.put('fan', { x: s * .95, y: 17.35, z: -7.2, ry: 0, c1: '#a8241c', c2: '#c8402f' }); for (let i = 0; i < 9; i++) cr.put('guard:ji', { x: s * (3 + i * 1.45), y: 8.02, z: -4.9, ry: 0, c1: '#d9a83a', c2: '#b8322a', ph: r() }); } cr.done();
    // 王大娘戴百尺竿：竿上木山，小儿持绛节
    const PX = 11, PZ = 34, PH = 29.5; const pg = new THREE.Group(); pg.position.set(PX, 1.78, PZ); const pb = new B(); pb.cyl('red', 0, 0, 0, .085, .05, PH, '#b8322a', 8); for (let i = 0; i < 12; i++) pb.cyl('gold', 0, i * 2.4 + 1, 0, .1, .1, .14, '#d8a63c', 8); for (const [x, y, z, s] of [[0, 0, 0, 1.2], [.9, -.25, .2, .8], [-.9, -.2, -.1, .85], [.2, -.3, .8, .7], [-.2, -.3, -.8, .7]]) { pb.lathe('glaze', x, PH + y, z, [[s * .75, 0], [s * .62, s * .5], [s * .28, s * 1.2], [.02, s * 1.8]], ['#3f7f6a', '#2f6a5e', '#4a8f78'][(x * 10 + 20 | 0) % 3], 8); } pb.box('gold', 0, PH + 1.5, 0, .5, .3, .4, '#d8a63c'); pb.cyl('red', 0, PH - .3, 0, 1.6, 1.6, .12, '#8a2c1c', 16); pg.add(pb.mesh()); for (let i = 0; i < 3; i++) { const a = i * 2.1; const c = new People('acro', [{ x: Math.cos(a) * 1.3, y: PH - .18, z: Math.sin(a) * 1.3, ry: -a + 1.57, s: .62, c1: ['#d8408a', '#e0a83c', '#c8402f'][i], c2: '#f0e0b0', md: 9, fq: 3, am: .6, ph: i * .3 }]); pg.add(c); } S.add(pg); S.add(new People('wang', [{ x: PX, z: PZ, ry: 0, s: 1.08, c1: '#b85a28', c2: '#e8c25a', ph: .4 }])); S.onUpdate((t) => { pg.rotation.set(Math.sin(t * .8) * .011, 0, Math.sin(t * 1.1 + 1) * .011); });
    // 掌灯
    const gl = []; for (let i = -6; i <= 6; i++) for (const [y, z] of [[12.2, -3.9], [21.2, -5.1]]) gl.push([i * 2.3, y, z, 2, '#ffa040']); for (let i = 0; i < 40; i++) gl.push([(i % 2 ? 1 : -1) * 59.8, 2.9, -4 + i * 1.7, 1.6, '#ff9c3a']); for (let i = 0; i < 160; i++) gl.push([(r() - .5) * 420, 2.4, 98 + r() * 190, 1.8, '#ff9c3a']); const gp = S.add(glows(gl, { i: 1.2 })); const pls = []; for (const [x, y, z, i] of [[0, 14, 6, 420], [0, 24, 4, 300], [-30, 6, 10, 240], [30, 6, 12, 240], [-15, 7, 33, 200], [10, 7, 42, 200]]) { const p = new THREE.PointLight('#ffa050', 0, 60, 1.7); p.position.set(x, y, z); S.add(p); pls.push([p, i]); } S.onUpdate(() => { const n = G.uNight.value, on = smooth(.22, .8, n); gp.material.uniforms.uOn.value = on; for (const [p, i] of pls) p.intensity = i * on * .55; });
  },
  shots: [
    { d: 9, p: [[-25, 2.1, 72], [-20, 4.5, 68], [-9, 13, 60]], l: [[-2, 13, 0], [0, 13, 0], [0, 12, 0]], f: [52, 46], sh: 85, sc: .6, e: 'soft' },
    { d: 9.5, p: [[-6.5, 1.7, 35.5], [-9, 1.9, 34.6], [-12.4, 2.2, 35.4]], l: [[-15, 2.6, 27], [-15, 3.1, 27], [-15, 3.2, 27]], f: [42, 40], sh: 22, ap: .2, e: 'soft' },
    { d: 8.5, p: [[4, 1.9, 63], [1, 13, 58], [-1, 25, 49]], l: [[14, 12, 30], [14, 18, 31], [12, 30, 34]], f: [54, 40], sh: 60, sc: .7, e: 'soft' },
    { d: 8.5, p: [[-16, 2.2, 44.4], [-20, 4.6, 41.5]], l: [[-30, 1.1, 50], [-38, 1, 54]], f: [40, 42], sh: 34, sc: .7, ap: .12, e: 'soft' },
    { d: 8.5, p: [[-5.5, 19.5, -7.35], [-2.4, 19.9, -7.2]], l: [[4, 8, 30], [2, 5, 44]], f: [54, 56], sh: 85, sc: .6, e: 'io', near: .3 },
  ],
  caps: [
    { t: 1.4, d: 7.2, q: '若宴設酺會，即御勤政樓', s: '《舊唐書·音樂志》' },
    { t: 9.4, d: 8.8, q: '引蹀馬三十匹，為傾杯樂曲/奮首鼓尾，縱橫應節/又施三層板床，乘馬而上', s: '《舊唐書·音樂志》' },
    { t: 18.9, d: 7.8, q: '樓前百戲競爭新/唯有長竿妙入神', s: '劉晏詠王大娘戴竿，《明皇雜錄》', left: 1 },
    { t: 27.4, d: 7.6, q: '又令宮女數百人/自帷出擊雷鼓', s: '《舊唐書·音樂志》' },
  ],
  facts: [
    { k: '千秋节', q: '百僚表請以每年八月五日為千秋節，王公已下獻鏡及承露囊，天下諸州咸令宴樂，休暇三日，仍編為令，從之。', s: '《旧唐书》卷八，开元十七年', v: '本幕设在千秋节。' },
    { k: '勤政务本楼', s: '陕西省地方志与省图书馆所载兴庆宫发掘资料（一号遗址）', v: '遗址东西 26.5 米、南北 19 米，面阔五间、进深三间，模型照此。文献记楼为二层。', n: '楼的高度、台座和屋顶是推想。花萼相辉楼层数没有确证，片中作三层。' },
    { k: '舞马', q: '即內閑廄引蹀馬三十匹，為《傾杯樂曲》，奮首鼓尾，縱橫應節。又施三層板床，乘馬而上，抃轉如飛。', s: '《旧唐书》卷二十八', v: '舞马共三十匹，其中一匹在三层板床上。' },
    { k: '马和乐工的装束', q: '衣以文繡，絡以金銀，飾其鬃鬣，間雜珠玉……樂工數人立左右前後，皆衣淡黃衫，文玉帶。', s: '《明皇杂录》别录', v: '马披彩障，鬃饰珠玉；板床四周的乐工穿淡黄衫。', n: '马鬃剪成三撮的“三花”样式，取自唐代石刻和绘画，不见于这段文字。' },
    { k: '王大娘戴竿', q: '教坊有王大娘者，善戴百尺竿，竿上施木山，狀瀛洲、方丈，令小兒持絳節出入於其間，歌舞不輟。', s: '《明皇杂录》卷上', v: '竿高 29.5 米（百尺），竿顶木山上有三名小儿。' },
    { k: '走绳', q: '先引長繩，兩端屬地，埋鹿盧以繫之。鹿盧內數丈立柱以起繩，繩之直如絃……或蹋肩蹈頂至三四重。', s: '《封氏闻见记》卷六“绳妓”，开元二十四年八月五日御楼设', v: '长绳两头系在地面的鹿卢上，内侧立柱把绳撑起，绳上有人行走、叠立。' },
    { k: '宫女击鼓、大象入场', q: '又令宮女數百人自帷出擊雷鼓……又五坊使引大象入場，或拜或舞，動容鼓振，中於音律。', s: '《旧唐书》卷二十八', v: '击鼓宫女 120 人，大象三头。', n: '宫女人数少于原文的“数百”，是画面取舍。' },
  ],
};
