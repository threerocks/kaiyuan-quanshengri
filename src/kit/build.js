// 几何累加器：按材质分桶，最后各合成一个网格
import * as THREE from 'three';
import { mat, C } from '../engine.js';

export const PAL = { // 用色依据见 docs/考据.md
  red: '#94301f', redD: '#6f2317', white: '#e2d8c4', tile: '#3d4246', green: '#2f7355', lattice: '#3f7560', gold: '#d8a63c', stone: '#bdb5a5', brick: '#8f887c', earth: '#b78f62', wood: '#6f4a30', yellow: '#dcb14a', black: '#25211e', ochre: '#b5522a', dark: '#1a1512', blue: '#2c5a86', pave: '#a89f90',
};
const MATS = {
  red: { kind: 'wood', roughness: .55 }, plaster: { kind: 'plaster', roughness: .92 }, tile: { kind: 'tile', roughness: .5 }, tileg: { kind: 'tileg', roughness: .42 }, glaze: { kind: 'plain', roughness: .25 }, brick: { kind: 'brick', roughness: .9 },
  earth: { kind: 'earth', roughness: .97 }, pave: { kind: 'pave', roughness: .85 }, stone: { kind: 'stone', roughness: .8 }, gold: { kind: 'plain', roughness: .3, metalness: .85 }, plain: { kind: 'plain', roughness: .8 },
  cloth: { kind: 'cloth', roughness: .9, side: THREE.DoubleSide }, ground: { kind: 'ground', roughness: .97 }, road: { kind: 'road', roughness: .97 }, roadz: { kind: 'road', ax: 1, roughness: .97 }, grass: { kind: 'grass', roughness: 1 }, field: { kind: 'field', roughness: 1 },
  glow: { kind: 'plain', roughness: 1, emissive: '#ffb45a', emissiveIntensity: 0 }, silver: { kind: 'plain', roughness: .22, metalness: .9 },
};
export const getMat = (k) => mat({ name: k, ...MATS[k] });
const tv = new THREE.Vector3(), tn = new THREE.Vector3();
class Bucket { constructor() { this.p = []; this.n = []; this.c = []; this.i = []; } }
export class B {
  constructor() { this.b = {}; this.m = new THREE.Matrix4(); this.st = []; this.cc = {}; }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.st.push(this.m.clone()); const t = new THREE.Matrix4().makeRotationY(ry); t.setPosition(x, y, z); if (s !== 1) t.scale(tv.set(s, s, s)); this.m.multiply(t); this._n(); return this; }
  mul(m) { this.st.push(this.m.clone()); this.m.multiply(m); this._n(); return this; }
  pop() { this.m = this.st.pop(); this._n(); return this; }
  _n() { this.nm = new THREE.Matrix3().getNormalMatrix(this.m); }
  col(h) { return this.cc[h] || (this.cc[h] = C(h)); }
  bk(k) { return this.b[k] || (this.b[k] = new Bucket()); }
  v(b, x, y, z, nx, ny, nz, c) { tv.set(x, y, z).applyMatrix4(this.m); b.p.push(tv.x, tv.y, tv.z); tn.set(nx, ny, nz); if (this.nm) tn.applyMatrix3(this.nm); if (tn.lengthSq() < 1e-12) tn.set(0, 1, 0); tn.normalize(); b.n.push(tn.x, tn.y, tn.z); b.c.push(c.r, c.g, c.b); return b.p.length / 3 - 1; }
  quad(k, a, b, c, d, col, n) { // 逆时针
    const bk = this.bk(k); const cl = this.col(col); if (!n) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]]; n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; }
    const i = this.v(bk, ...a, ...n, cl); this.v(bk, ...b, ...n, cl); this.v(bk, ...c, ...n, cl); this.v(bk, ...d, ...n, cl); bk.i.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  tri(k, a, b, c, col) { const bk = this.bk(k), cl = this.col(col); const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const i = this.v(bk, ...a, ...n, cl); this.v(bk, ...b, ...n, cl); this.v(bk, ...c, ...n, cl); bk.i.push(i, i + 1, i + 2); }
  /** 盒：x,z 居中，y 为底；tx/tz 为顶面内收 */
  box(k, x, y, z, w, h, d, col, o = {}) {
    const X = w / 2, Z = d / 2, tx = X - (o.tx || 0), tz = Z - (o.tz || 0); if (o.ry || o.rx || o.rz) { const e = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)); e.setPosition(x, y, z); this.mul(e); x = y = z = 0; if (o.mid) y = -h / 2; }
    const a = [x - X, y, z + Z], b = [x + X, y, z + Z], c = [x + X, y, z - Z], e = [x - X, y, z - Z], A = [x - tx, y + h, z + tz], BB = [x + tx, y + h, z + tz], CC = [x + tx, y + h, z - tz], E = [x - tx, y + h, z - tz];
    this.quad(k, a, b, BB, A, col); this.quad(k, b, c, CC, BB, col); this.quad(k, c, e, E, CC, o.cb || col); this.quad(k, e, a, A, E, col); this.quad(k, A, BB, CC, E, o.ct || col); if (!o.nb) this.quad(k, e, c, b, a, col);
    if (o.ry || o.rx || o.rz) this.pop();
  }
  /** 圆柱/锥 */
  cyl(k, x, y, z, r0, r1, h, col, n = 10, o = {}) {
    const bk = this.bk(k), cl = this.col(col), s = []; const sl = (r0 - r1) / h; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); s.push(this.v(bk, x + c * r0, y, z + q * r0, c, sl, q, cl)); this.v(bk, x + c * r1, y + h, z + q * r1, c, sl, q, cl); }
    for (let i = 0; i < n; i++) { const a = s[i], b = s[i + 1]; bk.i.push(a, a + 1, b, b, a + 1, b + 1); }
    if (!o.open) { const t = this.v(bk, x, y + h, z, 0, 1, 0, cl); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; this.v(bk, x + Math.cos(a) * r1, y + h, z + Math.sin(a) * r1, 0, 1, 0, cl); } for (let i = 0; i < n; i++) bk.i.push(t, t + i + 2, t + i + 1); }
  }
  /** 旋转体 pts=[[r,y],...] */
  lathe(k, x, y, z, pts, col, n = 14) {
    if (n >= 18) { // 近景：母线插值 + 平滑法线
      const P2 = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let j = 0; j < 5; j++) { const t = j / 5, t2 = t * t, t3 = t2 * t; const f = (q) => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3); P2.push([Math.max(.001, f(0)), f(1)]); } } P2.push(pts[pts.length - 1]);
      const bk = this.bk(k), cl = this.col(col), b0 = bk.p.length / 3, m = P2.length; P2.forEach(([r, yy], i) => { const a = P2[Math.max(0, i - 1)], c = P2[Math.min(m - 1, i + 1)]; const dr = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dr, dy) || 1; for (let j = 0; j <= n; j++) { const q = j / n * Math.PI * 2, C1 = Math.cos(q), S1 = Math.sin(q); this.v(bk, x + C1 * r, y + yy, z + S1 * r, C1 * dy / l, -dr / l, S1 * dy / l, cl); } }); for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = b0 + i * (n + 1) + j, c = a + n + 1; bk.i.push(a, c, a + 1, a + 1, c, c + 1); } const [r, yy] = P2[m - 1]; const t = this.v(bk, x, y + yy - Math.min(.06, r * .5), z, 0, 1, 0, cl); for (let j = 0; j <= n; j++) { const q = j / n * Math.PI * 2; this.v(bk, x + Math.cos(q) * r, y + yy, z + Math.sin(q) * r, 0, 1, 0, cl); } for (let j = 0; j < n; j++) bk.i.push(t, t + j + 2, t + j + 1); return; } for (let i = 0; i < pts.length - 1; i++) { const [r0, y0] = pts[i], [r1, y1] = pts[i + 1]; this.cyl(k, x, y + y0, z, Math.max(r0, .001), Math.max(r1, .001), Math.max(1e-4, y1 - y0), col, n, { open: i < pts.length - 2 }); } }
  sph(k, x, y, z, rx, ry, rz, col, n = 10) {
    const bk = this.bk(k), cl = this.col(col), m = Math.max(5, n * .7 | 0), b0 = bk.p.length / 3; for (let j = 0; j <= m; j++) { const t = j / m * Math.PI, st = Math.sin(t), ct = Math.cos(t); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a) * st, s = Math.sin(a) * st; this.v(bk, x + c * rx, y + ct * ry, z + s * rz, c / rx, ct / ry, s / rz, cl); } }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = b0 + j * (n + 1) + i, b = a + n + 1; bk.i.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  /** 沿折线的梁（截面 w×h，底面贴路径） */
  beam(k, pts, w, h, col, o = {}) { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dz), l = Math.hypot(L, dy) || 1; let sx = dz, sz = -dx; const sl = Math.hypot(sx, sz) || 1; if (L < 1e-5) { sx = 1; sz = 0; } else { sx /= sl; sz /= sl; } const W = w / 2; const ux = -dx * dy / (l * (L || 1)), uy = L / l, uz = -dz * dy / (l * (L || 1)); const U = L < 1e-5 ? [0, 0, 1] : [ux, uy, uz]; const P = (q, s, t) => [q[0] + sx * W * s + U[0] * h * t, q[1] + U[1] * h * t, q[2] + sz * W * s + U[2] * h * t];
    this.quad(k, P(a, 1, 0), P(b, 1, 0), P(b, 1, 1), P(a, 1, 1), col); this.quad(k, P(b, -1, 0), P(a, -1, 0), P(a, -1, 1), P(b, -1, 1), col); this.quad(k, P(a, 1, 1), P(b, 1, 1), P(b, -1, 1), P(a, -1, 1), o.ct || col); this.quad(k, P(b, 1, 0), P(a, 1, 0), P(a, -1, 0), P(b, -1, 0), col);
    if (i === 0) this.quad(k, P(a, -1, 0), P(a, 1, 0), P(a, 1, 1), P(a, -1, 1), o.ce || col); if (i === pts.length - 2) this.quad(k, P(b, 1, 0), P(b, -1, 0), P(b, -1, 1), P(b, 1, 1), o.ce || col); } }
  geos() { const out = {}; for (const k in this.b) { const b = this.b[k]; if (!b.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); g.setIndex(b.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(b.i, 1) : new THREE.Uint16BufferAttribute(b.i, 1)); out[k] = g; } return out; }
  mesh(o = {}) { const g = new THREE.Group(); const gs = this.geos(); for (const k in gs) { const m = new THREE.Mesh(gs[k], o.mats?.[k] || getMat(k)); m.castShadow = o.cast !== false && !['ground', 'road', 'roadz', 'grass', 'field'].includes(k); m.receiveShadow = true; m.name = k; g.add(m); } return g; }
  /** 把整组做成实例 */
  inst(list, o = {}) { const g = new THREE.Group(), gs = this.geos(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(); for (const k in gs) { const m = new THREE.InstancedMesh(gs[k], o.mats?.[k] || getMat(k), list.length); list.forEach((a, i) => { e.set(0, a.ry || 0, 0); q.setFromEuler(e); const sc = a.s || 1; s.set(a.sx || sc, a.sy || sc, a.sz || sc); p.set(a.x, a.y || 0, a.z); m.setMatrixAt(i, M.compose(p, q, s)); if (a.c && !(o.fix || []).includes(k)) m.setColorAt(i, C(a.c)); }); m.castShadow = o.cast !== false; m.receiveShadow = true; m.frustumCulled = false; g.add(m); } return g; }
}
