import * as THREE from 'three';
import { rng, C } from '../engine.js';
import { B, PAL as P } from '../kit/build.js';
import { house, hall, wardWall, axes, roof } from '../kit/arch.js';
import { People } from '../kit/people.js';
import { unit } from './city.js';
export const MEN = ['#e9e1cf', '#e3d9c2', '#cdb98e', '#a98f62', '#b08b55', '#6f6252', '#7d7466', '#9a6a43', '#5a6b78', '#d8c8a0', '#4c4238'];
export const SKIRT = ['#c8402f', '#d9682f', '#a12f52', '#3f7f5a', '#e0a83c', '#5a6fa5', '#d06a8a', '#b8322a', '#7a4a8a', '#e88c4a'];
export const BOD = ['#f3e6cf', '#f1d3c2', '#cfe0d0', '#e9d9a8', '#f6f0e4', '#d9b8c6', '#b9d0dd'];
export const OFF = { 3: '#5b2a6b', 4: '#9c1f22', 5: '#c8452f', 6: '#2c5a3a', 7: '#5f8f4c', 8: '#2b4a6e', 9: '#5b84a6' }; // 上元元年八月制：紫、深绯、浅绯、深绿、浅绿、深青、浅青
export const HUC = ['#a8472c', '#3a6b5a', '#c98a3a', '#7a3a52', '#4a6288', '#b8a070', '#8a2f2a'];
export const pk = (r, a) => a[(r() * a.length) | 0];
export class Crowds { // 汇总同一原型，减少绘制次数
  constructor(S) { this.S = S; this.gy = S.gy || 0; this.m = new Map(); this.avoid = []; this.out = []; }
  put(k, a) { if (!a.sp && !a.keep) for (const q of this.avoid) if (Math.hypot(a.x - q[0], a.z - q[1]) < q[2]) return a; if (this.gy && !a.y) a.y = this.gy; if (!this.m.has(k)) this.m.set(k, []); this.m.get(k).push(a); return a; }
  show(v) { for (const c of this.out) c.visible = v; }
  done() { // 骑手拆成马与人两组，步调一致
    const M = new Map(), add = (k, a) => { if (!M.has(k)) M.set(k, []); M.get(k).push(a); }; const CT = { rider: ['#6a3a20', '#8a5a34', '#3a2a20', '#54301c'], riderW: ['#d9d0bf', '#cfc2a8'], riderL: ['#4a2e20', '#b08a5a', '#8a5230'] };
    for (const [k, l] of this.m) for (const a of l) { if (CT[k]) { const ph = a.ph ?? Math.random(); const h = CT[k][Math.floor(ph * 97) % CT[k].length]; add(k === 'rider' ? (Math.floor(ph * 53) % 2 ? 'horse' : 'horseP') : 'horse', { ...a, ph, c1: h, c2: a.c2 }); add(k === 'riderL' ? 'riderF' : 'riderM', { ...a, ph, y: (a.y || 0) + .62 * (a.s || 1) }); } else if (k === 'elephant') { add(k, a); add('seated', { x: a.x - .0, y: (a.y || 0) + 2.95, z: a.z, ry: a.ry, s: 1, c1: '#c8402f', c2: a.c2, ph: .3 }); } else add(k, a); }
    for (const [k, l] of M) { const c = new People(k, l); this.S.add(c); this.out.push(c); } }
}
const W = { fq: 4.6, md: 1 };
/** 行人流：沿 ry 方向在长 L 的线段上循环行走 */
export function stream(cr, r, n, o) { const { x0, x1, z, L, axis = 'z', mix = [.5, .3, .1, .1] } = o; for (let i = 0; i < n; i++) { const a = x0 + r() * (x1 - x0), back = o.oneway ? 0 : r() < .5; const ry = (axis === 'z' ? (back ? 0 : Math.PI) : (back ? Math.PI / 2 : -Math.PI / 2)) + (o.ry || 0); const p = axis === 'z' ? { x: a, z } : { x: o.x || 0, z: a }; const q = r(); const s = .95 + r() * .12; const b = { ...p, y: o.y || 0, ry, s, ph: r(), L, sp: .86 + r() * .34, ...W, am: .8 + r() * .3 };
    if (q < mix[0]) cr.put(r() < .75 ? 'man' : 'porter', { ...b, c1: pk(r, MEN), c2: pk(r, SKIRT) }); else if (q < mix[0] + mix[1]) cr.put(pk(r, ['lady', 'lady2', 'lady3']), { ...b, s: s * .95, sp: b.sp * .78, c1: pk(r, SKIRT), c2: pk(r, BOD) }); else if (q < mix[0] + mix[1] + mix[2]) cr.put('hu', { ...b, c1: pk(r, HUC), c2: pk(r, ['#e9dfc8', '#b8894a', '#6b4326']) }); else cr.put(r() < .5 ? 'jar' : 'manFold', { ...b, c1: pk(r, MEN), c2: '#e9dfc8' }); } }
export function stand(cr, r, n, f, o = {}) { for (let i = 0; i < n; i++) { const p = f(i, r); const q = r(), mix = o.mix || [.5, .38, .12]; const b = { y: 0, s: .94 + r() * .12, ph: r(), fq: 1 + r(), md: r() < .4 ? 9 : 0, ...p }; if (q < mix[0]) cr.put(r() < .6 ? 'man' : 'manFold', { ...b, c1: pk(r, MEN), c2: '#e9dfc8' }); else if (q < mix[0] + mix[1]) cr.put(pk(r, ['lady', 'lady2', 'lady3']), { ...b, s: b.s * .95, c1: pk(r, SKIRT), c2: pk(r, BOD) }); else cr.put(r() < .6 ? 'hu' : 'hu2', { ...b, c1: pk(r, HUC), c2: pk(r, ['#e9dfc8', '#b8894a']) }); } }
/** 坊内民居片区（背景），实例化 */
export function quarter(S, r, list, o = {}) { const b = new B(); house(b, 0, 0, 12, 7.5, 0, { H: 3.1 }); const b2 = new B(); house(b2, 0, 0, 16, 9, 0, { H: 3.6, dou: 1, type: 'xie', lift: .5 }); const a = [], c = [], lo = []; const near = o.near || (() => true); for (const q of list) near(q) ? (q.big ? c : a).push(q) : lo.push({ x: q.x, z: q.z, ry: q.ry, sx: 13.8 * (q.s || 1), sy: 5.4 * (q.s || 1), sz: 9.6 * (q.s || 1) }); if (lo.length) S.add(unit(0).inst(lo, o)); if (a.length) S.add(b.inst(a, o)); if (c.length) S.add(b2.inst(c, o)); }
export function fillQuarter(r, x0, z0, x1, z1, gx = 22, gz = 21, big = .15) { const l = []; for (let x = x0 + gx / 2; x < x1; x += gx) for (let z = z0 + gz / 2; z < z1; z += gz) { const s = .92 + r() * .25; l.push({ x: x + (r() - .5) * 3, z: z - 4, s, big: r() < big }); if (r() < .7) l.push({ x: x - 8.5, z: z + 5, ry: Math.PI / 2, s: .72 }); if (r() < .6) l.push({ x: x + 8.5, z: z + 5, ry: Math.PI / 2, s: .72 }); } return l; }
/** 坊门 */
export function wardGate(b, x, z, ry) { hall(b, { x, z, ry, bays: [3.4, 4.4, 3.4], deps: [2.6, 2.6], H: 4.4, R: .2, dou: 1, eave: 1.7, type: 'gable', plat: .25, ext: .6, front: (i) => i === 1 ? 'none' : 'wall', back: 'same', steps: false, k: .2 }); }
