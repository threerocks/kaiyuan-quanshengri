// 唐代建筑构件：比例参照佛光寺东大殿、大明宫含元殿复原研究
import { PAL as P } from './build.js';
import { clamp } from '../engine.js';

const sum = (a) => a.reduce((x, y) => x + y, 0);
export const axes = (bays) => { const W = sum(bays); let x = -W / 2; const r = [x]; for (const b of bays) r.push(x += b); return r; };

/** 屋面。type: hip 四阿 | xie 歇山 | gable 悬山。W,D 为檐口半宽/半深 */
export function roof(b, o) {
  const { W, D, y, rise, type = 'hip', lift = 0, tile = P.tile, trim = P.green, hero = false, wall = { x: W * .85, z: D * .7 }, seg = hero ? 9 : 5, pitch = .4, under = true, raf = hero } = o;
  const rh = type === 'hip' ? (o.ridge ?? Math.max(W - D, W * .25)) : W; // 正脊半长
  const inset = type === 'xie' ? (o.inset ?? D * .52) : 0; const gx = W - inset; // 歇山山面位置
  const h = (t) => rise * (.66 * t + .34 * t * t);
  const q = Math.min(W, D) * .95; const lf = (x, z) => lift * Math.pow(clamp((Math.abs(x) - (W - q)) / q) * clamp((Math.abs(z) - (D - q)) / q), 1.7);
  const yF = (x, z) => y + h(clamp(1 - Math.abs(z) / D)) + (type === 'gable' ? 0 : lf(x, z));
  const sideT = type === 'hip' ? (W - rh) : inset; const hs = (d) => type === 'hip' ? h(clamp(d / sideT)) : h(clamp(d / D));
  const yS = (x, z) => y + hs(W - Math.abs(x)) + lf(x, z);
  const TK = hero ? 'tileg' : 'tile'; const bk = b.bk(TK), ct = b.col(tile), cg = b.col(trim);
  // 一片坡：f(u, t) -> [x,y,z]，u 为沿檐方向
  const slope = (half, tmaxOf, at, sgn) => {
    if (hero) {
      const n = Math.floor(half * 2 / pitch), p = half * 2 / n, r = p * .3; const prof = [[-.5, 0, 0], [-.3, 0, -.9], [-.2, .75, -.6], [0, 1, 0], [.2, .75, .6], [.3, 0, .9], [.5, 0, 0]];
      for (let i = 0; i < n; i++) { const uc = -half + (i + .5) * p; const tm = tmaxOf(uc); if (tm < .02) continue; const N = Math.max(2, Math.ceil(seg * tm)); const base = bk.p.length / 3; const edge = i < 2 || i > n - 3;
        for (let j = 0; j <= N; j++) { const t = tm * j / N; const [x0, y0, z0, nx, ny, nz] = at(uc, t); const cl = (j === 0 || edge) ? cg : ct; for (const [du, dh, ln] of prof) { const [x, yy, z] = at(uc + du * p, t, 1); b.v(bk, x, yy + dh * r, z, nx + ln * (at.side ? 0 : 1), ny, nz + ln * (at.side ? 1 : 0), dh > .5 ? cl : cl === cg ? cg : ct); } }
        for (let j = 0; j < N; j++) for (let k = 0; k < 6; k++) { const a = base + j * 7 + k, c = a + 7; if (sgn > 0) bk.i.push(a, a + 1, c, c, a + 1, c + 1); else bk.i.push(a, c, a + 1, a + 1, c, c + 1); }
        // 瓦当
        const [ex, ey, ez, nx, , nz] = at(uc, 0); const dl = Math.hypot(nx, nz) || 1; const ox = nx / dl * .03, oz = nz / dl * .03; const rr = r * 1.05; const c0 = b.v(bk, ex + ox, ey + r * .2, ez + oz, nx, 0, nz, cg); for (let k = 0; k <= 7; k++) { const a = k / 7 * 6.283; const du = Math.cos(a) * rr, dy = Math.sin(a) * rr; b.v(bk, ex + ox + (at.side ? 0 : du), ey + r * .2 + dy, ez + oz + (at.side ? du : 0), nx, 0, nz, cg); } for (let k = 0; k < 7; k++) { const A = c0 + 1 + k; if (sgn > 0) bk.i.push(c0, A, A + 1); else bk.i.push(c0, A + 1, A); } }
    } else {
      const n = Math.max(6, Math.min(26, half * 2 / 1.6 | 0)); const base = bk.p.length / 3; for (let i = 0; i <= n; i++) { const u0 = -half + i / n * half * 2; for (let j = 0; j <= seg; j++) { const t = j / seg; const u = Math.sign(u0) * Math.min(Math.abs(u0), at.lim ? at.lim(t) : 1e9); const [x, yy, z, nx, ny, nz] = at(u, t); b.v(bk, x, yy, z, nx, ny, nz, j === 0 ? cg : ct); } }
      for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) { const a = base + i * (seg + 1) + j, c = a + seg + 1; if (sgn > 0) bk.i.push(a, c, a + 1, a + 1, c, c + 1); else bk.i.push(a, a + 1, c, c, a + 1, c + 1); }
    }
  };
  for (const s of [1, -1]) {
    const tf = type === 'hip' ? (x) => Math.abs(x) <= rh ? 1 : clamp((W - Math.abs(x)) / (W - rh)) : type === 'xie' ? (x) => Math.abs(x) <= gx ? 1 : clamp((W - Math.abs(x)) / D) : () => 1;
    const at = (x, t) => { const z = s * D * (1 - t); const dy = rise * (.66 + .68 * t) / D; return [x, yF(x, z), z, 0, 1, s * dy]; }; at.lim = type === 'hip' ? (t) => W - (W - rh) * t : type === 'xie' ? (t) => Math.max(gx, W - D * t) : null; slope(W, tf, at, s);
    if (type !== 'gable') {
      const ts = (z) => type === 'hip' ? clamp(1 - Math.abs(z) / D) : Math.min(1, clamp((D - Math.abs(z)) / inset)); const dep = type === 'hip' ? W - rh : inset;
      const at2 = (z, t) => { const x = s * (W - dep * t); const dy = (type === 'hip' ? rise * (.66 + .68 * t) / dep : rise * .7 / D); return [x, yS(x, z), z, s * dy, 1, 0]; }; at2.side = 1; at2.lim = (t) => type === 'hip' ? D * (1 - t) : D - inset * t; slope(D, ts, at2, -s);
    }
  }
  if (type === 'xie') for (const s of [1, -1]) { // 山花
    const zz = D - inset, y0 = y + h(inset / D); const n = 6; for (let i = 0; i < n; i++) { const z0 = -zz + i / n * 2 * zz, z1 = -zz + (i + 1) / n * 2 * zz; const x = s * (gx - .45); const a = [x, y0 - .1, z0], c = [x, y0 - .1, z1], d = [x, yF(0, z1) - .12, z1], e = [x, yF(0, z0) - .12, z0]; s > 0 ? b.quad('red', c, a, e, d, P.red) : b.quad('red', a, c, d, e, P.red); }
    for (const q of [1, -1]) { const pts = []; for (let i = 0; i <= 5; i++) { const z = q * zz * (1 - i / 5) * 1.06; pts.push([s * (gx + .02), yF(0, z) - .42, z]); } b.beam('red', pts, .14, .42, P.redD); b.box('gold', s * (gx + .05), y + rise - 1.1, 0, .1, .7, .3, P.gold); } }
  // 檐口与檐底
  const th = hero ? .16 : .12; const edge = (pts, nx, nz) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; b.quad('red', [a[0], a[1] - th * 1.8, a[2]], [c[0], c[1] - th * 1.8, c[2]], [c[0], c[1] + .02, c[2]], [a[0], a[1] + .02, a[2]], P.redD, [nx, 0, nz]); } };
  const NE = hero ? 26 : 12; const lx = (i) => -W + i / NE * 2 * W, lz = (i) => -D + i / NE * 2 * D; const E1 = [], E2 = [], E3 = [], E4 = []; for (let i = 0; i <= NE; i++) { E1.push([lx(i), yF(lx(i), D), D - .04]); E2.push([-lx(i), yF(lx(i), D), -D + .04]); E3.push([W - .04, type === 'gable' ? yF(W, -lz(i)) : yS(W, -lz(i)), -lz(i)]); E4.push([-W + .04, type === 'gable' ? yF(W, lz(i)) : yS(W, lz(i)), lz(i)]); }
  edge(E1, 0, 1); edge(E2, 0, -1); edge(E3, 1, 0); edge(E4, -1, 0);
  if (under) { const wx = wall.x, wz = wall.z; const U = (A, ins) => { for (let i = 0; i < NE; i++) { const a = A[i], c = A[i + 1], a2 = ins(a), c2 = ins(c); b.quad('red', c.map((v, j) => j === 1 ? v - th * 1.7 : v), a.map((v, j) => j === 1 ? v - th * 1.7 : v), a2, c2, '#8a5a3a'); } };
    const yi = (x, z) => y + (type === 'gable' || Math.abs(x) < wx + .01 && Math.abs(z) >= wz - .01 ? h(1 - Math.abs(z) / D) : hs(W - Math.abs(x))) - .3;
    U(E1, ([x]) => { const X = clamp(x, -wx, wx); return [X, y + h(1 - wz / D) - .3, wz]; }); U(E2, ([x]) => { const X = clamp(x, -wx, wx); return [X, y + h(1 - wz / D) - .3, -wz]; });
    if (type !== 'gable') { const hy = y + h(1 - wz / D) - .3; U(E3, ([, , z]) => [wx, hy, clamp(z, -wz, wz)]); U(E4, ([, , z]) => [-wx, hy, clamp(z, -wz, wz)]); }
    if (raf) { const st = .42, hy = y + h(1 - wz / D) - .42; const R = (x0, z0, x1, z1, y1) => { b.beam('red', [[x0, hy, z0], [x1, y1 - .42, z1]], .13, .13, P.red, { ce: P.yellow }); }; for (let x = -W + .3; x < W - .2; x += st) { const X = clamp(x, -wx, wx); for (const s of [1, -1]) R(X, s * wz, x, s * (D - .1), yF(x, D)); } if (type !== 'gable') for (let z = -D + .3; z < D - .2; z += st) { const Z = clamp(z, -wz, wz); for (const s of [1, -1]) R(s * wx, Z, s * (W - .1), z, yS(W, z)); } } }
  // 脊
  const rk = o.rk ?? clamp(D / 14, .45, 1.15); const rc = hero ? '#4a5054' : tile; const ry0 = y + rise - .05; const rx = type === 'hip' ? rh : type === 'xie' ? gx : W; const top = []; for (let i = 0; i <= 8; i++) { const x = -rx + i / 8 * 2 * rx; top.push([x, ry0 + Math.pow(Math.abs(x) / rx, 3) * rk * .35, 0]); }
  b.beam('glaze', top, rk * .5, rk * .85, rc, { ct: trim }); if (o.chi !== false) { chiwei(b, -rx + rk * .2, ry0 + rk * .3, 0, rk * 1.9, 0, trim); chiwei(b, rx - rk * .2, ry0 + rk * .3, 0, rk * 1.9, Math.PI, trim); }
  if (type !== 'gable') for (const sx of [1, -1]) for (const sz of [1, -1]) { const pts = []; const N = 8; for (let i = 0; i <= N; i++) { const t = i / N * .96; let x, z; if (type === 'hip') { x = rh + (W - rh) * t; z = D * t; } else { const d = inset * (1 - t); x = W - d; z = D - d; } pts.push([sx * x, (type === 'hip' ? yF(x, z) : yS(x, z)) + .02, sz * z]); } b.beam('glaze', pts, rk * .36, rk * .46, rc, { ct: trim, ce: trim }); const e = pts[N]; b.box('glaze', e[0], e[1], e[2], rk * .4, rk * .75, rk * .4, trim, { tx: rk * .1, tz: rk * .1 });
    if (type === 'xie') { const p2 = []; for (let i = 0; i <= 5; i++) { const z = (D - inset) * (i / 5) * 1.02; p2.push([sx * (gx - .12), yF(0, z) + .02, sz * z]); } b.beam('glaze', p2, rk * .36, rk * .46, rc, { ct: trim, ce: trim }); } }
  if (type === 'gable') for (const sx of [1, -1]) for (const sz of [1, -1]) { const p2 = []; for (let i = 0; i <= 4; i++) { const z = D * i / 4 * .98; p2.push([sx * (W - .2), yF(0, z) + .01, sz * z]); } b.beam('glaze', p2, rk * .3, rk * .3, rc); }
}
/** 鸱尾：内弯、背鳍（非后世吞脊龙吻） */
export function chiwei(b, x, y, z, s, ry, col = P.green) {
  b.push(x, y, z, ry); const n = 9, t = s * .24; const out = [], inn = []; for (let i = 0; i <= n; i++) { const u = i / n; const a = -0.15 + u * 1.75; out.push([-s * .30 - Math.sin(a) * s * .18 + u * u * s * .42, u * s * 1.12]); inn.push([s * .3 - Math.pow(u, .7) * s * .42 + u * u * s * .55, u * s * .98 + u * u * .1 * s]); }
  for (let i = 0; i < n; i++) { const w = t * (1 - i / n * .62), w2 = t * (1 - (i + 1) / n * .62); const a = out[i], c = out[i + 1], d = inn[i + 1], e = inn[i]; for (const q of [1, -1]) { const A = [a[0], a[1], q * w], Bb = [c[0], c[1], q * w2], Cc = [d[0], d[1], q * w2], D = [e[0], e[1], q * w]; q > 0 ? b.quad('glaze', A, D, Cc, Bb, col) : b.quad('glaze', A, Bb, Cc, D, col); } b.quad('glaze', [a[0], a[1], -w], [a[0], a[1], w], [c[0], c[1], w2], [c[0], c[1], -w2], col); b.quad('glaze', [e[0], e[1], w], [e[0], e[1], -w], [d[0], d[1], -w2], [d[0], d[1], w2], col); if (i > 0) b.box('glaze', (a[0] + c[0]) / 2 - .02 * s, a[1], 0, s * .05, s * .07, w * 2.3, col); }
  b.pop();
}
/** 斗拱一朵；dir 为出挑方向（ry），n 为出跳数 */
function dougong(b, x, y, z, ry, n, k, corner = 0) {
  b.push(x, y, z, ry); const c = P.ochre, e = P.yellow; b.box('red', 0, 0, 0, k * 1.5, k * .9, k * 1.5, c, { tx: -k * .18, tz: -k * .18 }); const st = k * 1.55, ju = k * 2.2;
  for (let i = 0; i < n; i++) { const yy = k * .9 + i * st; const L = ju * (i + 1) + k * .5; b.box('red', 0, yy, L / 2 - k * .7, k * .68, k, L + k * 1.4, c); b.box('red', 0, yy + .03, L + k * .02, k * .6, k * .9, .03, e); const zo = ju * (i + 1); b.box('red', 0, yy + k * 1., zo, k, k * .55, k, c, { tx: -k * .12, tz: -k * .12 });
    const gl = k * (3.4 + (i % 2) * 1.4); if (!corner) { b.box('red', 0, yy, i * ju, gl, k * .95, k * .6, c); for (const q of [-1, 0, 1]) b.box('red', q * gl * .42, yy + k * .95, i * ju, k * .9, k * .55, k * .9, c, { tx: -k * .1, tz: -k * .1 }); } }
  const yy = k * .9 + n * st; if (!corner) b.box('red', 0, yy - k * .1, n * ju, k * 4.6, k * .9, k * .6, c); b.pop();
}
function renzi(b, x, y, z, ry, h, w) { b.push(x, y, z, ry); for (const q of [1, -1]) b.beam('red', [[q * w, 0, 0], [q * w * .55, h * .42, 0], [0, h * .82, 0]], .16, h * .2, P.ochre); b.box('red', 0, h * .8, 0, .34, h * .2, .3, P.ochre); b.pop(); }
/** 勾栏（木或石） */
export function rail(b, pts, o = {}) { const { h = 1.1, col = P.red, post = 2.2, k = 'red', cap = P.gold } = o; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], c = pts[i + 1]; const L = Math.hypot(c[0] - a[0], c[2] - a[2]), n = Math.max(1, Math.round(L / post)); const at = (t, y) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t + y, a[2] + (c[2] - a[2]) * t]; b.beam(k, [at(0, h * .86), at(1, h * .86)], .13, .13, col); b.beam(k, [at(0, h * .56), at(1, h * .56)], .09, .09, col); b.beam(k, [at(0, .06), at(1, .06)], .12, .14, col); for (let j = 0; j <= n; j++) { const p = at(j / n, 0); b.box(k, p[0], p[1], p[2], .17, h * 1.06, .17, col); if (cap) b.sph('gold', p[0], p[1] + h * 1.14, p[2], .12, .14, .12, cap, 6); if (j < n) { for (const f of [.33, .66]) { const q = at((j + f) / n, 0); b.box(k, q[0], q[1] + .1, q[2], .07, h * .78, .07, col); } if (o.panel) { const p1 = at((j + .06) / n, .2), p2 = at((j + .94) / n, .2); b.beam('plain', [p1, p2], .04, h * .34, o.panel); } } } } }
export function steps(b, x, y, z, w, h, run, n, ry = 0, k = 'stone', col = P.stone) { b.push(x, y, z, ry); for (let i = 0; i < n; i++) b.box(k, 0, 0, run * (1 - (i + .5) / n), w, h * (i + 1) / n, run / n + .01, col); for (const s of [1, -1]) b.beam(k, [[s * (w / 2 + .25), 0, run + .1], [s * (w / 2 + .25), h, 0]], .5, .22, col); b.pop(); }

/** 殿堂。前檐朝 +z。bays 面阔，deps 进深 */
export function hall(b, o) {
  const { x = 0, y = 0, z = 0, ry = 0, bays, deps, H = 4.5, R = .3, dou = 2, eave = 3, type = 'hip', plat = 1, ext = 2.4, hero = false, front = 'door', back = 'wall', tile, trim, riseK = .46, lift = .7, noBase, open = false, pl = 'brick', k = H * .062 } = o;
  b.push(x, y, z, ry); const xs = axes(bays), zs = axes(deps), W = -xs[0], D = -zs[0];
  if (!noBase) { b.box(pl, 0, 0, 0, (W + ext) * 2, plat, (D + ext) * 2, pl === 'brick' ? P.brick : P.stone, { ct: P.pave }); b.box('stone', 0, plat - .16, 0, (W + ext) * 2 + .12, .18, (D + ext) * 2 + .12, P.stone); if (o.steps !== false) { const sw = bays[(bays.length / 2) | 0] * .8; for (const sx of o.stepX || [0]) steps(b, sx, 0, D + ext, sw, plat, plat * 1.7, Math.max(3, Math.round(plat / .18))); } }
  const y0 = noBase ? 0 : plat; const per = []; const nx = xs.length, nz = zs.length; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const ed = i === 0 || j === 0 || i === nx - 1 || j === nz - 1; if (!ed && !open) continue; if (!ed && o.hollow !== false) continue; const cx = xs[i], cz = zs[j]; const up = H * .012 * Math.abs(i - (nx - 1) / 2); b.cyl('red', cx, y0, cz, R, R * .92, H + up, P.red, hero ? 14 : 8, { open: 1 }); b.cyl('stone', cx, y0, cz, R * 1.9, R * 1.35, .14, P.stone, hero ? 14 : 8); if (ed) per.push([cx, cz, i, j]); }
  const yt = y0 + H; const bm = H * .07; b.box('red', 0, yt - bm * 1.1, D, W * 2, bm, R * .9, P.red); b.box('red', 0, yt - bm * 1.1, -D, W * 2, bm, R * .9, P.red); for (const s of [1, -1]) b.box('red', s * W, yt - bm * 1.1, 0, R * .9, bm, D * 2, P.red);
  // 斗拱层
  const dh = k * (.9 + 1.55 * dou) + k * .9; if (dou > 0) { for (const [cx, cz, i, j] of per) { const cr = (i === 0 || i === nx - 1) && (j === 0 || j === nz - 1); if (cr) { const a = Math.atan2(Math.sign(cx), Math.sign(cz)); dougong(b, cx, yt, cz, a, dou, k * 1.15, 1); dougong(b, cx, yt, cz, cz > 0 ? 0 : Math.PI, dou, k); dougong(b, cx, yt, cz, cx > 0 ? Math.PI / 2 : -Math.PI / 2, dou, k); } else dougong(b, cx, yt, cz, j === nz - 1 ? 0 : j === 0 ? Math.PI : i === 0 ? -Math.PI / 2 : Math.PI / 2, dou, k); } }
  const ov = eave, DD = D + ov, WW = W + ov, rs = DD * riseK; const out = Math.min(ov * .9, dou * k * 2.2 + k), tp = (ov - out) / DD; const ye = yt + dh + .22 + (hero ? .16 : .04) - rs * (.66 * tp + .34 * tp * tp); const tw = ov / DD, wh = Math.max(.1, ye + rs * (.66 * tw + .34 * tw * tw) - yt - .2); b.box('plaster', 0, yt, D - .06, W * 2, wh, .1, P.white); b.box('plaster', 0, yt, -D + .06, W * 2, wh, .1, P.white); for (const s of [1, -1]) b.box('plaster', s * (W - .06), yt, 0, .1, wh, D * 2, P.white);
  if (dou > 0) { for (let i = 0; i < nx - 1; i++) { const cx = (xs[i] + xs[i + 1]) / 2, w = (xs[i + 1] - xs[i]) * .24; renzi(b, cx, yt, D + .02, 0, k * 2.6, w); renzi(b, cx, yt, -D - .02, 0, k * 2.6, w); } for (let j = 0; j < nz - 1; j++) { const cz = (zs[j] + zs[j + 1]) / 2, w = (zs[j + 1] - zs[j]) * .24; renzi(b, W + .02, yt, cz, Math.PI / 2, k * 2.6, w); renzi(b, -W - .02, yt, cz, Math.PI / 2, k * 2.6, w); } b.box('red', 0, yt + dh * .62, D, W * 2, bm * .7, .2, P.red); b.box('red', 0, yt + dh * .62, -D, W * 2, bm * .7, .2, P.red); for (const s of [1, -1]) b.box('red', s * W, yt + dh * .62, 0, .2, bm * .7, D * 2, P.red); }
  // 墙门窗
  const bay = (x0, x1, zz, f, knd) => { const w = x1 - x0 - R * 1.6, cx = (x0 + x1) / 2, hh = H - bm * 1.1; b.push(cx, y0, zz, f > 0 ? 0 : Math.PI); panel(b, w, hh, knd, hero); b.pop(); };
  if (!open) { const nb = bays.length; for (let i = 0; i < nb; i++) { const c = Math.abs(i - (nb - 1) / 2); const f = front === 'door' ? (c <= (nb > 5 ? nb / 2 - 2.4 : nb > 1 ? .6 : 0) ? 'door' : c > nb / 2 - .8 && nb > 5 ? 'wall' : 'win') : front; bay(xs[i], xs[i + 1], D, 1, typeof front === 'function' ? front(i) : f); bay(xs[i], xs[i + 1], -D, -1, back === 'same' ? f : back); }
    for (const s of [1, -1]) for (let j = 0; j < deps.length; j++) { b.push(s * W, y0, (zs[j] + zs[j + 1]) / 2, s * Math.PI / 2); panel(b, deps[j] - R * 1.6, H - bm * 1.1, o.side || 'wall', hero); b.pop(); } b.box('plain', 0, y0 + .02, 0, W * 1.96, .02, D * 1.96, P.dark); }
   if (o.roof !== false) { roof(b, { W: type === 'gable' ? W + (o.gx ?? .9) : WW, D: DD, y: ye, rise: rs, type, lift, tile, trim, hero, wall: { x: type === 'gable' ? W + (o.gx ?? .9) : W, z: D }, ridge: o.ridge, inset: o.inset, rk: o.rk, chi: o.chi }); }
  b.pop(); return { W, D, yt, ye, top: ye + (D + eave) * riseK, y0 };
}
/** 一间的围护：door 板门金钉 | win 直棂窗 | wall 白壁 | none */
export function panel(b, w, h, kind, hero) {
  if (kind === 'none') return; const t = .12;
  if (kind === 'wall') { b.box('plaster', 0, 0, -.05, w + .3, h, t * 1.6, P.white); b.box('plain', 0, 0, .06, w + .3, .18, .02, P.red); return; }
  b.box('red', 0, 0, 0, w, .22, t * 2, P.redD); b.box('red', 0, h - .2, 0, w, .22, t * 1.6, P.red);
  if (kind === 'door') { const dh = h * .86; const dw = Math.min(w * .84, dh * 1.1); b.box('plaster', 0, dh, -.03, w, h - dh, t, P.white); for (const s of [1, -1]) { b.box('plaster', s * (dw / 2 + (w - dw) / 4), .2, -.03, (w - dw) / 2, dh, t, P.white); b.box('red', s * (dw / 2 + .06), 0, 0, .16, dh, t * 1.8, P.red); b.box('red', s * dw / 4, .2, 0, dw / 2 - .04, dh - .25, .08, '#98301e'); if (hero || dw > 2) for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) b.sph('gold', s * (dw / 4) + (c - 2) * dw * .085, .5 + r * (dh - .9) / 4, .05, .055, .055, .04, P.gold, 5); } b.box('red', 0, dh, 0, dw + .3, .2, t * 1.8, P.red); }
  if (kind === 'win') { const sill = h * .34, top = h * .86; b.box('plaster', 0, .2, -.03, w, sill - .2, t, P.white); b.box('plaster', 0, top, -.03, w, h - top, t, P.white); const ww = w * .84; for (const s of [1, -1]) { b.box('plaster', s * (ww / 2 + (w - ww) / 4), sill, -.03, (w - ww) / 2, top - sill, t, P.white); b.box('red', s * ww / 2, sill, 0, .13, top - sill, t * 1.6, P.red); } b.box('red', 0, sill - .06, 0, ww + .2, .14, t * 1.7, P.red); b.box('red', 0, top - .06, 0, ww + .2, .14, t * 1.7, P.red); b.box('plain', 0, sill, -.07, ww, top - sill, .02, '#1c1713'); const n = Math.max(5, Math.round(ww / .17)); for (let i = 0; i < n; i++) b.box('red', -ww / 2 + (i + .5) * ww / n, sill, .01, .075, top - sill, .07, P.lattice); }
}
/** 城门墩台：过梁式梯形门道。n 道，门道宽 gw，隔墙 pw */
export function gatehouse(b, o) {
  const { W, D, H, n, gw, pw, gh = H * .62, k = 'brick', col = P.brick, batter = .06 } = o; const tot = n * gw + (n - 1) * pw; const side = (W - tot) / 2; const ins = H * batter; const ov = { tx: ins, tz: ins };
  const xs = []; let x = -tot / 2; for (let i = 0; i < n; i++) { xs.push(x + gw / 2); x += gw + pw; } const cut = gw * .2, yb = gh * .74; // 梯形顶
  const F = (z, s) => { const zt = (y) => z - s * ins * y / H; const q = (x0, y0, x1, y1, x2, y2, x3, y3, kk = k, cc = col) => { const p = [[x0, y0, zt(y0)], [x1, y1, zt(y1)], [x2, y2, zt(y2)], [x3, y3, zt(y3)]]; s > 0 ? b.quad(kk, ...p, cc) : b.quad(kk, p[1], p[0], p[3], p[2], cc); }; const xo = (y) => W / 2 - ins * y / H;
    q(-xo(0), 0, -tot / 2, 0, -tot / 2, gh, -xo(gh), gh); q(tot / 2, 0, xo(0), 0, xo(gh), gh, tot / 2, gh); q(-xo(gh), gh, xo(gh), gh, xo(H), H, -xo(H), H); for (let i = 0; i < n; i++) { const c = xs[i]; if (i < n - 1) q(c + gw / 2, 0, c + gw / 2 + pw, 0, c + gw / 2 + pw, gh, c + gw / 2, gh); const T3 = (a, bb, cc2) => { const p = [a, bb, cc2].map(([x, y]) => [x, y, zt(y)]); s > 0 ? b.tri(k, p[0], p[1], p[2], col) : b.tri(k, p[0], p[2], p[1], col); }; T3([c - gw / 2, yb], [c - gw / 2 + cut, gh], [c - gw / 2, gh]); T3([c + gw / 2, yb], [c + gw / 2, gh], [c + gw / 2 - cut, gh]); } };
  F(D / 2, 1); F(-D / 2, -1); for (const s of [1, -1]) { const X = s * W / 2, p = [[X, 0, s * D / 2], [X, 0, -s * D / 2], [X - s * ins, H, -s * (D / 2 - ins)], [X - s * ins, H, s * (D / 2 - ins)]]; b.quad(k, ...p, col); } b.quad('pave', [-W / 2 + ins, H, D / 2 - ins], [W / 2 - ins, H, D / 2 - ins], [W / 2 - ins, H, -D / 2 + ins], [-W / 2 + ins, H, -D / 2 + ins], P.pave);
  for (const c of xs) { const z = D / 2; for (const s of [1, -1]) { const X = c + s * gw / 2; const p = [[X, 0, -s * z], [X, 0, s * z], [X, yb, s * z], [X, yb, -s * z]]; b.quad('plaster', ...p, '#cdbfa6'); const p2 = [[X, yb, -s * z], [X, yb, s * z], [X - s * cut, gh, s * z], [X - s * cut, gh, -s * z]]; b.quad('red', ...p2, P.redD); for (let j = 0; j < 15; j++) b.box('red', X - s * .12, 0, -z + .6 + j * (D - 1.2) / 14, .3, yb, .34, P.red); } b.quad('red', [c - gw / 2 + cut, gh, z], [c - gw / 2 + cut, gh, -z], [c + gw / 2 - cut, gh, -z], [c + gw / 2 - cut, gh, z], P.redD); for (let j = 0; j < 15; j++) b.box('red', c, gh - .3, -z + .6 + j * (D - 1.2) / 14, gw - cut * 2, .3, .34, P.red); b.box('stone', c, 0, 0, gw, .06, D, P.stone);
    if (o.leaf !== false) for (const s of [1, -1]) b.box('red', c + s * (gw / 2 - .45), 0, 0, .14, yb, gw * .46, '#98301e'); }
  return { xs, H, gh };
}
/** 夯土城墙段（沿 x） */
export function wallSeg(b, x0, x1, z, h, th, o = {}) { const L = x1 - x0; b.box(o.k || 'earth', (x0 + x1) / 2, 0, z, L, h, th, o.col || P.earth, { tz: th * .18 }); if (o.cap !== false) { b.box('brick', (x0 + x1) / 2, h, z + (th / 2 - th * .18) - .2, L, .9, .4, P.brick); b.box('brick', (x0 + x1) / 2, h, z - (th / 2 - th * .18) + .2, L, .9, .4, P.brick); } }
/** 坊墙：夯土墙身覆瓦 */
export function wardWall(b, x0, z0, x1, z1, h = 2.9) { const L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0); b.push((x0 + x1) / 2, 0, (z0 + z1) / 2, ry); b.box('plaster', 0, 0, 0, L, h, .9, '#d3bd98', { tz: .1 }); for (const s of [1, -1]) { const a = [-L / 2, h - .05, s * .85], c = [L / 2, h - .05, s * .85], d = [L / 2, h + .5, 0], e = [-L / 2, h + .5, 0]; s > 0 ? b.quad('tile', a, c, d, e, P.tile) : b.quad('tile', c, a, e, d, P.tile); } b.box('glaze', 0, h + .42, 0, L, .2, .3, P.tile); b.pop(); }
/** 普通民居：悬山、白壁、直棂窗 */
export function house(b, x, z, w, d, ry = 0, o = {}) { const n = Math.max(1, Math.round(w / 3.4)); return hall(b, { x, y: o.y || 0, z, ry, bays: Array(n).fill(w / n), deps: [d / 2, d / 2], H: o.H || 3, R: .14, dou: o.dou ?? 0, eave: o.eave || 1.1, type: o.type || 'gable', plat: o.plat ?? .35, ext: .8, trim: o.trim || P.tile, front: o.front || 'door', riseK: .5, rk: .38, chi: false, steps: false, k: .14, ...o }); }
