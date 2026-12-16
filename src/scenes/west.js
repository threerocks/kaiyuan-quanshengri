// 第四幕：西市，日午
import * as THREE from 'three';
import { rng, G, smooth } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { hall, rail, steps, wardWall } from '../kit/arch.js';
import { shop, sign, banner } from '../kit/market.js';
import { rug, trees, stall, drum, goodsOn, bales, barrels, smoke, petals, SILK, R4 } from '../kit/props.js';
import { Ribbon } from '../kit/people.js';
import { Crowds, clearWay, stream, stand, quarter, fillQuarter, MEN, SKIRT, BOD, HUC, OFF, pk } from './common.js';
const NAMES = [['绢行', 'silk'], ['衣肆', 'silk'], ['张家楼', 'food'], ['寄附铺', 'silver'], ['秤行', 'silver'], ['窦家店', 'spice'], ['柜坊', 'silver'], ['鞦辔行', 'silk'], ['', 'pot'], ['', 'fruit'], ['', 'spice'], ['', 'pot'], ['', 'silk'], ['', 'silver'], ['', 'cake']];
export default {
  id: 'west', name: '西市', title: '西市', sub: '日午击鼓，众以会', near: .25, far: 5000,
  env: { sun: [196, 56], sunC: '#fff1d8', sunI: 4.3, hemiS: '#b8d0ea', hemiG: '#b08f66', hemi: .95, env: .85, top: '#2a68ad', mid: '#86b8dc', hor: '#e6e8dc', glow: '#fff0c8', haze: .7, cloud: .55, cloudC: '#ffffff', fogC: '#dcdccf', fogD: .0016, fogH: 40, fogS: 25, fogSun: '#fff0d0', fogA: .4, exp: .84, bloom: .26, ray: 0, sat: 1.16, con: .34 },
  build(S) { S.gy = 0.055;
    const r = rng(404), b = new B(); b.box('ground', 0, -.6, 0, 900, .6, 900, '#c2a67c'); b.box('road', 0, -.55, 0, 620, .6, 16, '#cdb087'); b.box('roadz', 0, -.54, 0, 16, .6, 620, '#cdb087');
    // 井字街：街宽 16 米，两侧水沟（木构护壁），过沟石板
    for (const s of [1, -1]) for (const [a, c] of [[-300, -9], [9, 300]]) { const L = c - a, m = (a + c) / 2; b.box('plain', m, -.2, s * 8.9, L, .23, .9, '#3f3a2e'); for (const q of [-.5, .5]) b.box('red', m, -.1, s * 8.9 + q, L, .2, .1, '#6a4a30'); b.box('plain', s * 8.9, -.2, m, .9, .23, L, '#3f3a2e'); for (const q of [-.5, .5]) b.box('red', s * 8.9 + q, -.1, m, .1, .2, L, '#6a4a30'); }
    // 临街店铺：面阔 4–10 米（一至三间），进深三米余
    let k = 0; const place = (ax, side, t, w) => { const [nm, kd] = NAMES[k % NAMES.length]; k++; const two = kd === 'food' || (k % 6 === 2); const near = Math.abs(t) < 90; const o = { w, kind: kd, name: nm, r, two, lite: !near, flag: kd === 'food' ? '酒' : kd === 'wine' ? '新酒' : null }; const d = 12.2; if (ax === 'x') shop(b, S, { ...o, x: t, z: side * d, ry: side > 0 ? Math.PI : 0 }); else shop(b, S, { ...o, x: side * d, z: t, ry: side > 0 ? -Math.PI / 2 : Math.PI / 2 }); b.box('stone', ax === 'x' ? t : side * 8.9, 0, ax === 'x' ? side * 8.9 : t, ax === 'x' ? 2.4 : 1.6, .14, ax === 'x' ? 1.6 : 2.4, P.stone); };
    for (const ax of ['x', 'z']) for (const side of [1, -1]) for (const dr of [1, -1]) { let t = 16; while (t < (ax === 'x' ? 190 : 150)) { const w = 4 + r() * 6; if (!(ax === 'x' && side < 0 && dr > 0 && t < 40)) place(ax, side, dr * (t + w / 2), w); t += w + .7 + r() * .8; } }
    // 胡姬酒肆（街北，正对胡旋毯）
    shop(b, S, { x: 28, z: -12.6, ry: 0, w: 13, kind: 'wine', name: '胡姬酒肆', r, two: true, flag: '酒', fbg: '#b8322a', dep: 4.4 });
    // 市署与市鼓
    b.box('brick', -22, 0, 36, 13, 4.2, 10, P.brick, { ct: P.pave, tx: .5, tz: .5 }); hall(b, { x: -22, y: 4.2, z: 36, bays: [3.2, 3.8, 3.2], deps: [3.4, 3.4], H: 3.6, R: .2, dou: 2, eave: 2, type: 'xie', plat: .2, ext: .4, open: true, hollow: true, front: 'none', back: 'none', side: 'none', steps: false, lift: .8, hero: true }); rail(b, [[-27.6, 4.2, 31.7], [-16.4, 4.2, 31.7]], { panel: '#2f7355' }); drum(b, -22, 4.4, 35.4, 1.15, 1.7, Math.PI / 2);
    // 摊贩
    const kinds = ['fruit', 'pot', 'silk', 'spice', 'cake', 'silver', 'flower', 'pot', 'fruit']; for (let i = 0; i < 36; i++) { const ax = i % 3 ? 'x' : 'z', s = i % 2 ? 1 : -1, t = (18 + (i * 7.3) % 110) * (i % 4 < 2 ? 1 : -1); if (ax === 'x' && s < 0 && (t > 10 && t < 44 || t > -42 && t < -26)) continue; if (ax === 'x') stall(b, t, s * 6.6, s > 0 ? Math.PI : 0, { cloth: pk(r, ['#c9b68c', '#b59a6a', '#d6c8a4', '#5b6d7c', '#8f6a44', '#9a5238']), goods: kinds[i % 9], r, w: 2.6 }); else stall(b, s * 6.6, t, s > 0 ? -Math.PI / 2 : Math.PI / 2, { cloth: pk(r, ['#c9b68c', '#b59a6a', '#d6c8a4', '#5b6d7c', '#8f6a44', '#9a5238']), goods: kinds[i % 9], r, w: 2.6 }); }
    // 近景陈货（特写）
    b.box('red', -34, 0, -6.2, 5.4, .78, 1.5, '#6d3a22'); b.push(-34, 0, -6.2); b.box('cloth', 0, .78, 0, 5.5, .03, 1.6, '#7a2230'); goodsOn(b, 1.9, 1.2, .81, 'silver', r, 28); b.push(-1.85, 0, 0); goodsOn(b, 1.5, 1.2, .81, 'silk', r, 20); b.pop(); b.push(1.85, 0, 0); goodsOn(b, 1.5, 1.2, .81, 'pot', r, 26); b.pop(); b.pop();
    bales(b, 52, 0, 5.4, 5, 2, 1.6, ['#e6d8b8', '#cdbb94', '#b8a070'], r); bales(b, -60, 0, 5.6, 4, 2, 1.2, SILK, r); for (const x of [-12, 44, -48, 70]) barrels(b, x, 6.2, 6, r);
    // 胡旋毯与乐坐
    const CX = 27, CZ = -3.2; S.C = [CX, CZ]; S.add(rug(2.75, CX, .075, CZ));
    S.add(b.mesh());
    const qs = []; for (const [a, c] of [[-190, -17], [17, 190]]) for (const [e, f] of [[-190, -17], [17, 190]]) qs.push(...fillQuarter(r, a, e, c, f, 17, 15, .12)); quarter(S, r, qs.filter((q) => !(Math.abs(q.x + 22) < 16 && Math.abs(q.z - 36) < 16)), { near: (q) => Math.hypot(q.x, q.z) < 70 }); const wl = new B(); for (const s of [1, -1]) { wardWall(wl, -300, s * 300, 300, s * 300, 3.4); wardWall(wl, s * 300, -300, s * 300, 300, 3.4); } S.add(wl.mesh());
    const tr = []; for (let i = 0; i < 70; i++) { const x = (r() - .5) * 360, z = (r() - .5) * 360; if (Math.abs(x) < 17 || Math.abs(z) < 17) continue; tr.push({ x, z, s: .6 + r() * .4 }); } S.add(trees('huai', tr, { seed: 5 })); S.add(smoke([[-40, 4, -15], [38, 5, 15], [12, 4, -40], [-70, 5, 14], [66, 5, -15]], { s: .7, rise: 8, a: .1 }));
    // ---------- 人 ----------
    const cr = new Crowds(S), c2 = new Crowds(S); cr.avoid = [[-34, -5, 4.6], [27, 2.5, 3.4], [23, 2.4, 2.6], [31, 3, 2.6], [27, -3.2, 3]]; const m = [.42, .26, .24, .08]; for (const [x0, x1, n] of [[-5.2, -1.5, 110], [-1.5, 1.8, 90], [1.8, 5.2, 110]]) { stream(c2, r, n, { axis: 'x', x: 0, x0, x1, z: 0, L: 300, mix: m }); stream(cr, r, n * .6 | 0, { axis: 'z', x0, x1, z: 0, L: 260, mix: m }); }
    for (const s of [1, -1]) stand(cr, r, 110, () => { const t = (r() - .5) * 220; return { x: t, z: s * (4.7 + r() * 1.4), ry: s > 0 ? 0 + (r() - .5) : Math.PI + (r() - .5) }; }, { mix: [.42, .34, .24] }); for (const s of [1, -1]) stand(cr, r, 60, () => ({ x: s * (4.8 + r() * 1.4), z: (r() - .5) * 180, ry: s > 0 ? Math.PI / 2 + (r() - .5) : -Math.PI / 2 + (r() - .5) })); // 店主
    for (const s of [1, -1]) stand(cr, r, 60, () => ({ x: (r() - .5) * 220, y: .33, z: s * (11.7 + r()), ry: s > 0 ? Math.PI : 0 }), { mix: [.6, .2, .2] });
    for (let i = 0; i < 9; i++) { const o = { x: 0, z: 3.3, ry: Math.PI / 2, ph: i * .017 + .42, L: 300, sp: 1, md: 1 }; c2.put('camel', { ...o, fq: 2.6, am: .9, c1: pk(r, SKIRT), c2: pk(r, ['#b8322a', '#2f6f5e', '#3a5d94', '#c98a2c']) }); if (i % 2 === 0) c2.put('hu', { ...o, z: 4.6, ph: o.ph + .006, fq: 4.2, am: .9, c1: pk(r, HUC), c2: '#e9dfc8' }); } for (let i = 0; i < 6; i++) c2.put(i % 2 ? 'rider' : 'riderW', { x: 0, z: -2.2, ry: -Math.PI / 2, ph: i / 6, L: 300, sp: 1.7, md: 1, fq: 4.4, am: .7, c1: pk(r, [OFF[4], OFF[6], '#e9e1cf', OFF[8]]), c2: pk(r, ['#2f7355', '#b8322a']) });
    const rib = []; S.onUpdate(() => rib.forEach((q) => q.tick(G.uTime.value)));
    // 胡旋：二人，绯袄、绿绫浑裆袴、赤皮靴；乐：笛二、正鼓一、和鼓一、铜钹一
    for (const s of [1, -1]) { const ph = 1 - ((S.def.t0 + 124) / 10) % 1, o = { x: CX + s * 1.2, y: .092, z: CZ, ry: s * .12 }; cr.put('huxuan', { ...o, keep: 1, c1: s > 0 ? '#cf3a2a' : '#c23350', c2: '#d8a63c', md: s > 0 ? 3 : 13, fq: .62832, ph }); rib.push(S.add(new Ribbon({ ...o, clip: s > 0 ? 'huxuan' : 'huxuanB', ph, c: s > 0 ? '#e6b45c' : '#7fc3b4' }))); } const mu = [['flute', 0], ['flute', 0], ['waist', 5], ['waist', 5], ['pipa', 0]]; mu.forEach(([t, md], i) => cr.put(t, { keep: 1, x: CX - 3.4 + i * 1.7, y: 0, z: CZ - 4.2, ry: 0, c1: '#c8452f', c2: '#e8c25a', md, fq: 5.2, ph: i * .2 }));
    for (let i = 0; i < 96; i++) { const a = 2.45 + i / 96 * 4.5, q = 3.9 + (i % 3) * .75 + r() * .2; const x = CX + Math.cos(a) * q, z = CZ + Math.sin(a) * q * .95; if (z < -8.2 || z > 4) continue; stand(cr, r, 1, () => ({ x, z, ry: Math.atan2(CX - x, CZ - z), md: i % 9 === 0 ? 9 : i % 3 ? 15 : 0, fq: i % 9 && i % 3 ? 12.566 : 5.2, ph: i % 3 ? r() * .12 : r(), am: .5 })); } for (let i = 0; i < 5; i++) cr.put(i % 2 ? 'lady' : 'man', { x: 23.5 + i * 2.2, y: 3.72, z: -9.0, ry: 0, md: i % 2 ? 15 : 9, fq: i % 2 ? 12.566 : 3, c1: i % 2 ? pk(r, SKIRT) : pk(r, MEN), c2: pk(r, BOD), ph: r() });
    cr.put('drummer', { x: -22, y: 4.42, z: 33.4, ry: 0, c1: '#b23a2a', c2: '#e8c25a', md: 5, fq: 6.2, ph: 0, s: 1.04 }); for (const s of [1, -1]) cr.put('guard:ji', { x: -22 + s * 4.6, y: 4.3, z: 32.6, ry: Math.PI, c1: '#6b5a3a', c2: '#d8a63c', ph: r() }); clearWay(S, [c2, cr]); cr.done(); c2.done(); S.onUpdate((t, dt, L) => c2.show(L.j < 2 || L.j > 5));
  },
  shots: [
    { d: 7, p: [[-17.2, 6.3, 28.0], [-15.75, 6.5, 25.7]], l: [[-21.6, 6.2, 34.6], [-20.6, 5.9, 32.6]], f: [37, 43], sh: 26, ap: .25, e: 'soft' },
    { d: 10, p: [[-74, 2.7, .6], [-36, 2.5, -.4]], l: [[-50, 2.5, 0], [-8, 2.6, .6]], f: [48, 44], sh: 46, sc: .5, e: 'lin' },
    { d: 7, p: [[-36.8, 1.62, -4.4], [-32.0, 1.5, -4.3]], l: [[-35.0, .86, -6.2], [-32.6, .86, -6.3]], f: [38, 36], sh: 12, ap: .4, e: 'soft', aoR: .35 },
    { d: 3.2, p: [[30.6, 1.75, 2.9], [28.9, 1.6, 2.7]], l: [[27.1, 1.3, -3.3], [27, 1.2, -3.3]], f: [42, 40], sh: 18, ap: .2, e: 'lin' },
    { d: 3.8, p: [[25.2, .8, .35], [28.6, 1.0, .3]], l: [[26.9, 1.2, -3.3], [27.1, 1.25, -3.3]], f: [48, 44], sh: 14, ap: .2, e: 'soft' },
    { d: 3.0, p: [[24.4, 1.6, 1.4], [25.2, 2.5, 2.8]], l: [[27, 1.15, -3.3], [27, 1.0, -3.3]], f: [44, 44], sh: 18, ap: .16, e: 'soft' },
    { d: 8, p: [[18, 8, 12], [4, 30, 58]], l: [[-10, 4, 0], [-4, 0, -20]], f: [46, 48], sh: 110, sc: .8, e: 'io' },
  ],
  caps: [
    { t: 1.0, d: 6, q: '凡市以日午，擊鼓三百聲/而眾以會', s: '《唐六典》卷二十', left: 0 },
    { t: 7.6, d: 8.8, q: '市內貨財二百二十行/四面立邸/四方珍奇，皆所積集', s: '《長安志》卷八記東市，西市制同' },
    { t: 24.4, d: 9, q: '弦鼓一聲雙袖舉/迴雪飄颻轉蓬舞', s: '白居易《胡旋女》' },
    { t: 34.4, d: 7, q: '落花踏盡遊何處/笑入胡姬酒肆中', s: '李白《少年行》', left: 1 },
  ],
  facts: [
    { k: '开市与闭市', q: '凡市以日午，擊鼓三百聲而眾以會；日入前七刻，擊鉦三百聲而眾以散。', s: '《唐六典》卷二十“京都诸市令”', v: '开场就是市鼓。', n: '鼓设在台上，是推想。' },
    { k: '街和店有多大', s: '何岁利《唐长安城西市考古新发现与相关研究》（中国社会科学院考古研究所）', v: '市内四街各宽 16 米，成井字形；街两侧有水沟，早期沟壁用木板护壁；临街店铺面阔 4—10 米（一至三间），进深 3 米余。模型照这组数字排店，水沟也做了木护壁。' },
    { k: '招牌上的店名', s: '徐松《唐两京城坊考》卷四“西市”条引《任氏传》《逸史》《乾子》《会昌解颐录》《霍小玉传》', v: '衣肆、鞦辔行、秤行、窦家店、食店张家楼、寄附铺、柜坊，都见于唐人记载。', n: '各店的准确位置不可考，案上的绢帛、瓷器、金银器按唐代常见的器类设计。没有店名的铺子不挂牌。“胡姬酒肆”取自李白诗，不是店名实录。' },
    { k: '胡旋舞穿什么', q: '舞二人，緋襖，錦領袖，綠綾渾襠袴，赤皮靴……舞急轉如風，俗謂之胡旋。樂用笛二，正鼓一，和鼓一，銅拔一。', s: '《旧唐书》卷二十九“康国乐”', v: '两名舞者照此着装。乐工为笛二、鼓二。', n: '片中多放了一面琵琶，是为画面添的。' },
    { k: '物价', q: '兩京米斗不至二十文，麵三十二文，絹一疋二百一十二文。', s: '《通典》卷七', v: '这是开元十三年以后的物价。' },
  ],
};
