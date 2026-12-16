# 离线烘焙人物：MakeHuman 基础网格（CC0）-> 头、手、骨架、面部贴图
# 用法：python tools/bake/human.py <素材目录> <中间文件目录>   （需要 numpy、pillow）
import sys, json, os, numpy as np
from PIL import Image, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True); os.makedirs("assets/face", exist_ok=True)
v, f, fg, g = [], [], [], ""
for l in open(f"{SRC}/base.obj"):
    p = l.split()
    if not p: continue
    if p[0] == "v": v.append([float(x) for x in p[1:4]])
    elif p[0] == "g": g = p[1]
    elif p[0] == "f": f.append([int(x.split("/")[0]) - 1 for x in p[1:]]); fg.append(g)
V0 = np.array(v); sk = json.load(open(f"{SRC}/default.mhskel")); W = json.load(open(f"{SRC}/default_weights.mhw"))["weights"]
cache = {}
def tgt(n):
    if n not in cache:
        d = np.zeros_like(V0)
        for l in open(f"{SRC}/t/{n}.target"):
            p = l.split()
            if len(p) == 4 and p[0][0] != "#": d[int(p[0])] = [float(x) for x in p[1:]]
        cache[n] = d
    return cache[n]
M = "macrodetails/universal-%s-averagemuscle-averageweight"; LR = lambda n, w: {f"eyes/l-{n}": w, f"eyes/r-{n}": w}; CK = lambda n, w: {f"cheek/l-{n}": w, f"cheek/r-{n}": w}
LID = lambda w, r="asian": {f"expression/units/{r}/eye-left-closure": w, f"expression/units/{r}/eye-right-closure": w}
EYE = {**LID(.17), **LR("eye-height2-decr", .55), **LR("eye-corner2-up", .6), **LR("eye-epicanthus-in", .5)}
CH = {
 "f_rich": {"asian-female-young": 1, M % "female-young": 1, "head/head-round": .55, "head/head-fat-incr": .55, **CK("cheek-volume-incr", .6), "neck/neck-double-incr": .35, "mouth/mouth-scale-horiz-decr": .6, "mouth/mouth-scale-vert-decr": .95, "mouth/mouth-lowerlip-volume-incr": .3, "nose/nose-scale-horiz-decr": .4, **EYE},
 "f_slim": {"asian-female-young": 1, M % "female-young": 1, "head/head-oval": .6, "mouth/mouth-scale-horiz-decr": .5, "mouth/mouth-scale-vert-decr": .8, "nose/nose-scale-horiz-decr": .5, "mouth/mouth-lowerlip-volume-incr": .3, **EYE, **LR("eye-height2-decr", .3)},
 "f_hu": {"caucasian-female-young": .75, "asian-female-young": .25, M % "female-young": 1, "head/head-oval": .5, **LID(.12, "caucasian"), "nose/nose-hump-incr": .25, "mouth/mouth-scale-horiz-decr": .3, **LR("eye-corner2-up", .4)},
 "f_old": {**LID(.17), "asian-female-old": .65, "asian-female-young": .35, M % "female-old": .6, M % "female-young": .4, "head/head-round": .4, **CK("cheek-volume-incr", .3)},
 "m_young": {**LID(.15), "asian-male-young": 1, M % "male-young": 1, "head/head-oval": .3, **LR("eye-height2-decr", .4), **LR("eye-epicanthus-in", .4)},
 "m_mid": {**LID(.17), "asian-male-young": .55, "asian-male-old": .45, M % "male-young": .6, M % "male-old": .4, "head/head-round": .45, "head/head-fat-incr": .5, **CK("cheek-volume-incr", .4), "neck/neck-double-incr": .4, **LR("eye-height2-decr", .4)},
 "m_old": {**LID(.22), "asian-male-old": 1, M % "male-old": 1, **CK("cheek-bones-incr", .5), "head/head-oval": .4},
 "m_hu": {**LID(.14, "caucasian"), "caucasian-male-young": .55, "caucasian-male-old": .45, M % "male-young": .6, M % "male-old": .4, "nose/nose-hump-incr": .7, "nose/nose-scale-depth-incr": .6, "nose/nose-scale-vert-incr": .3, **CK("cheek-bones-incr", .5)},
 "m_guard": {**LID(.15), "asian-male-young": 1, M % "male-young": 1, "head/head-square": .6, "chin/chin-width-incr": .5, "chin/chin-prominent-incr": .4, **CK("cheek-bones-incr", .4), **LR("eye-height2-decr", .3)},
 "child": {**LID(.12), "asian-female-child": 1, M % "female-child": 1, "head/head-round": .5, **CK("cheek-volume-incr", .6), **LR("eye-height2-decr", .2)},
}
def morph(d):
    o = V0.copy()
    for k, w in d.items(): o += tgt(k if "/" in k else "macrodetails/" + k) * w
    return o
jp = lambda P, n: P[sk["joints"][n]].mean(0); hd = lambda P, b: jp(P, sk["bones"][b]["head"]); tl = lambda P, b: jp(P, sk["bones"][b]["tail"])
# ---------- 标准骨架（米） ----------
std = morph({"asian-male-young": .6, "asian-female-young": .4, M % "male-young": .6, M % "female-young": .4}); body = [i for i, x in enumerate(fg) if x == "body"]; bv = np.unique([a for i in body for a in f[i]]); y0, y1 = std[bv][:, 1].min(), std[bv][:, 1].max(); SC = 1.66 / (y1 - y0)
toM = lambda P: np.stack([P[:, 0] * SC, (P[:, 1] - y0) * SC, P[:, 2] * SC], 1)
B = [("hips", -1, "spine05"), ("spine", 0, "spine03"), ("chest", 1, "spine02"), ("neck", 2, "neck01"), ("head", 3, "head"), ("clavL", 2, "clavicle.L"), ("armL", 5, "upperarm01.L"), ("foreL", 6, "lowerarm01.L"), ("handL", 7, "wrist.L"), ("clavR", 2, "clavicle.R"), ("armR", 9, "upperarm01.R"), ("foreR", 10, "lowerarm01.R"), ("handR", 11, "wrist.R"), ("thighL", 0, "upperleg01.L"), ("shinL", 13, "lowerleg01.L"), ("footL", 14, "foot.L"), ("thighR", 0, "upperleg01.R"), ("shinR", 16, "lowerleg01.R"), ("footR", 17, "foot.R")]
joints = [((hd(std, b) - [0, y0, 0]) * SC).round(4).tolist() for _, _, b in B]; ends = {"handL": ((hd(std, "finger3-1.L") - [0, y0, 0]) * SC).round(4).tolist(), "handR": ((hd(std, "finger3-1.R") - [0, y0, 0]) * SC).round(4).tolist(), "top": float((y1 - y0) * SC)}
def red(b): # 原骨骼 -> 精简骨骼
    while True:
        if b in ("head", "neck03") or b.startswith(("jaw", "special", "levator", "oculi", "orbic", "oris", "risor", "tempor", "tongue", "eye")): return 4
        if b.startswith("neck"): return 3
        if b.startswith(("spine01", "spine02", "breast", "clavicle", "shoulder")): return 2
        if b.startswith(("wrist", "finger", "metacarpal")): return 8 if b.endswith("L") else 12
        if b.startswith("lowerarm"): return 7 if b.endswith("L") else 11
        if b.startswith("upperarm"): return 6 if b.endswith("L") else 10
        b = sk["bones"][b]["parent"]
        if b is None: return 0
WR = np.zeros((len(V0), 19)); FW = {}
for b, l in W.items():
    if b not in sk["bones"]: continue
    for i, w in l: WR[i, red(b)] += w
    FW[b] = l
WR /= np.maximum(WR.sum(1, keepdims=True), 1e-6)
# ---------- 头 ----------
NY = 4.2; hq = [f[i] for i in body if V0[f[i]][:, 1].mean() > NY and abs(V0[f[i]][:, 0].mean()) < 1.6]; eq = [f[i] for i, x in enumerate(fg) if x in ("helper-l-eye", "helper-r-eye")]
hv = np.unique([a for q in hq for a in q]); ev = np.unique([a for q in eq for a in q]); allv = np.concatenate([hv, ev]); rm = {a: i for i, a in enumerate(allv)}; tri = []
for q in hq + eq: q = [rm[a] for a in q]; tri.append([q[0], q[1], q[2]]); (len(q) > 3) and tri.append([q[0], q[2], q[3]])
tri = np.array(tri); nh = len(hv)
names = list(CH); heads = []; ctrs = []
for n in names:
    P = morph(CH[n]); s = SC; Pm = np.stack([P[:, 0] * s, P[:, 1] * s, P[:, 2] * s], 1); j = hd(P, "neck01") * s; k = 1.08 if n == "child" else 1.0
    if n == "child": # 儿童头按成人颈关节对齐，整体比例在运行时缩放
        hsz = np.ptp((P[hv] * s)[:, 1]); ref = np.ptp((std[hv] * s)[:, 1]); k = ref / hsz * 1.16
    Q = (Pm[allv] - j) * k + np.array(joints[3]); heads.append(Q); ctrs.append([((hd(P, e) * s - j) * k + joints[3]).tolist() for e in ("eye.L", "eye.R")])
heads = np.array(heads); hw = WR[allv].copy(); hw[nh:] = 0; hw[nh:, 4] = 1
# 颈部改成随高度过渡，避免衣领处撕裂
def top2(w): i = np.argsort(-w, 1)[:, :2]; a = np.take_along_axis(w, i, 1); a /= a.sum(1, keepdims=True); return i.astype(np.uint8), a
hi, ha = top2(hw)
def palm(P, sd): n = np.cross(hd(P, f"finger2-1.{sd}") - hd(P, f"wrist.{sd}"), hd(P, f"finger5-1.{sd}") - hd(P, f"wrist.{sd}")); n *= 1 if sd == "L" else -1; return (n / np.linalg.norm(n)).round(4).tolist()
# ---------- 手（三种手形） ----------
def rot(ax, a): ax = ax / np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def hand(P, sd, ang, th):
    pn = np.cross(hd(P, f"finger2-1.{sd}") - hd(P, f"wrist.{sd}"), hd(P, f"finger5-1.{sd}") - hd(P, f"wrist.{sd}")); pn *= 1 if sd == "L" else -1; pn /= np.linalg.norm(pn); T = {}
    for b in sk["bones"]: T[b] = np.eye(4)
    order = [f"finger{a}-{c}.{sd}" for a in range(1, 6) for c in (1, 2, 3)]
    for b in order:
        a, c = int(b[6]), int(b[8]); par = T[f"finger{a}-{c-1}.{sd}"] if c > 1 else np.eye(4); h, t = hd(P, b), tl(P, b); d = t - h; ax = np.cross(d, pn); an = (th if a == 1 else ang)[c - 1] * (1 + (a - 3) * .08); 
        adj = np.eye(3)
        if c == 1:  # 并指：把各指根部方向转向中指，拇指收向食指
            pj = lambda q: (lambda w: w / np.linalg.norm(w))(q - pn * (q @ pn)); mid = pj(tl(P, f"finger3-1.{sd}") - hd(P, f"finger3-1.{sd}")); e = pj(d); g_ = np.arctan2(np.cross(e, mid) @ pn, e @ mid); adj = rot(pn, g_ * {1: .5, 2: .72, 3: 0, 4: .75, 5: .78}[a])
        ax = -ax  # pn 指向手背，屈指要朝掌心
        if a == 1: md = tl(P, f"finger3-1.{sd}") - hd(P, f"finger3-1.{sd}"); ax = ax * .8 + pn * np.sign(np.cross(d, md) @ pn) * .45 * np.linalg.norm(d)
        R = np.eye(4); R[:3, :3] = rot(ax, np.radians(an)) @ adj; A = np.eye(4); A[:3, 3] = h; C = np.eye(4); C[:3, 3] = -h; T[b] = par @ A @ R @ C
    o = np.zeros((len(P), 3)); sw = np.zeros(len(P)); Ph = np.c_[P, np.ones(len(P))]
    for b, l in FW.items():
        if not b.endswith("." + sd) or not b.startswith(("finger", "metacarpal", "wrist", "lowerarm")): continue
        i = np.array([x[0] for x in l]); w = np.array([x[1] for x in l]); o[i] += (Ph[i] @ T[b].T)[:, :3] * w[:, None]; sw[i] += w
    ok = sw > 1e-4; o[ok] /= sw[ok][:, None]; o[~ok] = P[~ok]; return o
hands = {}; hp = np.mean([std], 0)
for sd, bi in (("L", 8), ("R", 12)):
    q = [f[i] for i in body if WR[f[i], bi].mean() > .35]; hv2 = np.unique([a for x in q for a in x]); r2 = {a: i for i, a in enumerate(hv2)}; t = []
    for x in q: x = [r2[a] for a in x]; t += [[x[0], x[1], x[2]], [x[0], x[2], x[3]]]
    sh = [toM(hand(hp, sd, a, b))[hv2] for a, b in (((19, 30, 20), (12, 16, 14)), ((62, 82, 48), (30, 34, 34)), ((3, 6, 5), (2, 4, 4)))]
    c = np.array(joints[bi]); sh = [(x - c) * 1.04 + c for x in sh]; hands[sd] = dict(tri=np.array(t), pos=np.array(sh))
print("head", nh, "eye", len(ev), "tri", len(tri), "hand", [len(h["pos"][0]) for h in hands.values()])
# ---------- 面部贴图：按三维位置绘制 ----------
N = 1024; TH = np.radians(118); YB, YT = float(heads[4][:nh, 1].min()), float(heads[4][:nh, 1].max())
def uvs(Q):
    c = np.array([0, 0, Q[:nh, 2].min() * .45 + Q[:nh, 2].max() * .55 - .03]); a = np.arctan2(Q[:, 0], Q[:, 2] - c[2]); lo, hi_ = Q[:nh, 1].min(), Q[:nh, 1].max(); return np.stack([np.clip(a / (2 * TH) + .5, .002, .998), np.clip((Q[:, 1] - lo) / (hi_ - lo), .002, .998)], 1)
rng = np.random.default_rng(3)
def fb(n, oct_, seed):
    r = np.random.default_rng(seed); o = np.zeros((n, n)); a = 1; t = 0
    for k in oct_: im = Image.fromarray((r.random((k, k)) * 255).astype(np.uint8)).resize((n, n), Image.BICUBIC); o += np.asarray(im) / 255 * a; t += a; a *= .6
    return o / t
def raster(uv, tris, attr):
    pos = np.full((N, N, attr.shape[1]), np.nan)
    for t in tris:
        p = uv[t] * N
        if np.ptp(p[:, 0]) > N * .4: continue
        x0, y0_ = np.floor(p.min(0)).astype(int); x1, y1_ = np.ceil(p.max(0)).astype(int); x0, y0_ = max(x0, 0), max(y0_, 0); x1, y1_ = min(x1, N - 1), min(y1_, N - 1)
        if x1 < x0 or y1_ < y0_: continue
        X, Y = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0_, y1_ + 1) + .5); d = (p[1, 1] - p[2, 1]) * (p[0, 0] - p[2, 0]) + (p[2, 0] - p[1, 0]) * (p[0, 1] - p[2, 1])
        if abs(d) < 1e-9: continue
        a = ((p[1, 1] - p[2, 1]) * (X - p[2, 0]) + (p[2, 0] - p[1, 0]) * (Y - p[2, 1])) / d; b = ((p[2, 1] - p[0, 1]) * (X - p[2, 0]) + (p[0, 0] - p[2, 0]) * (Y - p[2, 1])) / d; c = 1 - a - b; m = (a >= -.02) & (b >= -.02) & (c >= -.02)
        q = a[..., None] * attr[t[0]] + b[..., None] * attr[t[1]] + c[..., None] * attr[t[2]]; sub = pos[y0_:y1_ + 1, x0:x1 + 1]; zo = np.where(np.isnan(sub[..., 2]), -9, np.hypot(sub[..., 0], sub[..., 2] - .0)); zn = np.hypot(q[..., 0], q[..., 2]); m &= zn > zo; sub[m] = q[m]
    return pos
ul = np.linalg.norm(tgt("mouth/mouth-upperlip-volume-incr"), axis=1)[hv]; ll = np.linalg.norm(tgt("mouth/mouth-lowerlip-volume-incr"), axis=1)[hv]; lip = np.clip(np.maximum(ul / ul.max(), ll / ll.max()) * 2.2, 0, 1)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); mix = lambda a, b, k: a * (1 - k[..., None]) + np.array(b) * k[..., None]
SK = {"f_rich": (.93, .78, .69), "f_slim": (.90, .73, .62), "f_hu": (.92, .75, .65), "f_old": (.80, .62, .51), "m_young": (.80, .60, .47), "m_mid": (.78, .58, .45), "m_old": (.72, .53, .41), "m_hu": (.74, .52, .39), "m_guard": (.70, .49, .36), "child": (.90, .70, .58)}
def paint(k, n):
    Q = heads[k]; uv = uvs(Q); A = np.c_[Q[:nh], lip]; pos = raster(uv[:nh], tri[(tri < nh).all(1)], A); hole = np.isnan(pos[..., 0])
    for _ in range(40): # 填缝
        if not hole.any(): break
        for ax, sft in ((0, 1), (0, -1), (1, 1), (1, -1)): r = np.roll(pos, sft, ax); m = np.isnan(pos[..., 0]) & ~np.isnan(r[..., 0]); pos[m] = r[m]
        hole = np.isnan(pos[..., 0])
    pos = np.nan_to_num(pos); x, y, z, L = [pos[..., i] for i in range(4)]; el = np.array(ctrs[k][0]); er = np.array(ctrs[k][1]); ex, ey, ez = el; ax = np.abs(x); fem = n[0] == "f"; old = "old" in n; kid = n == "child"; hu = "hu" in n
    lipm = L > .5; my = y[lipm].mean() if lipm.any() else ey - .062; mzc = z[lipm].mean(); fr = sm(.0, .05, z - (ez - .05)); s1, s2, s3 = fb(N, (4, 9, 17), k), fb(N, (40, 90, 180), k + 20), rng.random((N, N))
    c = np.ones((N, N, 3)) * np.array(SK[n]); c *= (.95 + .1 * s1)[..., None]; c *= (.955 + .09 * s2)[..., None]; c = mix(c, np.array(SK[n]) * [1.02, .84, .78], .35 * np.exp(-((ax - .042) / .024) ** 2 - ((y - (ey - .036)) / .024) ** 2) * fr)  # 面颊血色
    ny = (ey + my) / 2 - .006; c = mix(c, np.array(SK[n]) * [1.0, .80, .72], (.3 if fem else .42) * np.exp(-(ax / .019) ** 2 - ((y - ny) / .017) ** 2) * fr)  # 鼻尖
    ed = np.hypot((ax - ex) / 1.25, y - ey); c = mix(c, np.array(SK[n]) * [.80, .66, .62], (.42 if not old else .62) * np.exp(-(ed / .0165) ** 2) * fr)  # 眼窝
    if old: # 皱纹
        w = np.exp(-((np.abs(np.sin((y - ey) * 330 + s1 * 5))) / .22) ** 2) * sm(ey + .035, ey + .05, y) * fr * .35; w += np.exp(-((ax - .021 - (ny - y) * .62) / .0022) ** 2) * sm(my - .006, my + .004, y) * sm(ny + .012, ny - .002, y) * fr * .5; c = mix(c, np.array(SK[n]) * .62, np.clip(w, 0, 1))
    lc = np.array([.66, .11, .12]) if fem and not old else np.array([.80, .42, .36]) if kid else np.array(SK[n]) * [.90, .60, .56]
    lm = sm(.55, .9, L) * (.9 if fem and not old else .7); 
    if fem and not old: lm *= sm(.0245, .018, ax + np.abs(y - my) * .9)  # 樱桃小口
    c = mix(c, lc, lm); c = mix(c, lc * .42, sm(.0013, .0003, np.abs(y - my - .0004)) * sm(.3, .6, L) * .75)
    # 眉
    hairc = np.array([.60, .58, .55]) if n == "m_old" else np.array([.20, .13, .09]) if hu else np.array([.07, .055, .05]); u = (ax - .012) / .046; by = ey + (.0215 if fem else .0185) + (.0075 if fem else .0052) * np.sin(np.clip(u, 0, 1) * 2.5) - (.002 if fem else .003) * u; th = (.0021 + .0016 * np.sin(np.clip(u, 0, 1) * 3.1)) * (1 if fem else 1.75) * (1.25 if hu and not fem else 1); hs = .62 + .38 * np.sin((ax * 2100 + (y - by) * 1500 * (1.2 - u)) + s2 * 9); b = sm(1.25, .55, np.abs(y - by) / th) * sm(-.06, .1, u) * sm(1.06, .86, u) * fr; c = mix(c, hairc, np.clip(b * (hs * (.95 if not fem else 1.1)), 0, 1) * (.55 if kid else .92))
    # 眼线
    ln = np.exp(-((ed - .0118) / .0021) ** 2) * sm(-.004, .003, y - ey) + .35 * np.exp(-((ed - .0118) / .0016) ** 2) * sm(.002, -.004, y - ey); c = mix(c, [.09, .06, .05], np.clip(ln * (1.0 if fem else .6), 0, 1) * fr * .85)
    if fem and not old: # 胭脂、花钿、斜红、面靥
        rg = np.exp(-((ax - .041) / .0185) ** 2 - ((y - (ey - .027)) / .019) ** 2) * fr; c = mix(c, [.90, .38, .34], rg * (.5 if n == "f_rich" else .34)); hy = ey + .043
        def petal(cx, cy, rr, m): a = np.arctan2(y - cy, x - cx); r = np.hypot(x - cx, y - cy); return sm(1.1, .85, r / (rr * (.62 + .38 * np.abs(np.cos(a * m / 2)))))
        c = mix(c, [.78, .10, .10], petal(0, hy, .0078 if n != "f_slim" else .0062, 5 if n != "f_slim" else 4) * fr); c = mix(c, [.95, .76, .30], sm(.0019, .0012, np.hypot(x, y - hy)) * fr)
        if n == "f_rich":
            c = mix(c, [.80, .13, .12], sm(.0019, .0012, np.hypot(ax - .0235, y - my - .0015)) * fr); sh = np.abs(ax - .0595 - .004 * np.cos((y - ey) * 130)); c = mix(c, [.80, .16, .15], sm(.0017, .0009, sh) * sm(.014, .011, np.abs(y - ey + .001)) * .8 * (z > ez - .055))
    elif not fem and not kid: # 须
        jaw = sm(my + .024, my - .002, y) * sm(my - .075, my - .03, y + .02) * sm(ez - .085, ez - .04, z); st = np.clip(jaw * (.25 if n in ("m_young", "m_guard") else .5) * (.55 + .6 * s2), 0, 1) * (1 - sm(.3, .6, L)); c = mix(c, hairc * .9 + .06, st * .6)
        if n in ("m_mid", "m_hu", "m_old", "m_guard"): mu = sm(.0052, .0018, np.abs(y - (my + .0098) + .16 * np.clip(ax - .007, 0, 1))) * sm(.034, .025, ax) * sm(.0012, .004, ax); c = mix(c, hairc, np.clip(mu * (.7 + .4 * np.sin(ax * 2600 + y * 900)), 0, 1) * fr * .95)
    # 发际
    hl = ey + (.062 if fem else .066) - .26 * np.clip(ax - .035, 0, 1) ** 1.0 * .55; h = np.clip(sm(-.003, .004, y - hl + .004 * (s2 - .5)) + sm(ez - .075, ez - .085, z) * sm(my - .01, my + .02, y), 0, 1); sb = sm(.0, .004, ax - .066) * sm(ey - .03, ey - .005, y) * .8; c = mix(c, hairc * .9, np.clip(np.maximum(h, sb), 0, 1) * .96)
    c *= (.985 + .03 * s3)[..., None]; im = np.clip(c, 0, 1)
    # 眼球贴图放在左下角 128×128
    E_ = 128; Y, X = np.mgrid[0:E_, 0:E_]; r = np.hypot(X - 63.5, Y - 63.5) / 64; r = np.where(r < .8, np.hypot(X - 63.5, Y - 57.5) / 64, r); e = np.ones((E_, E_, 3)) * [.80, .77, .73]; e = mix(e, [.80, .52, .46], sm(.72, 1., r) * .6); ic = np.array([.30, .34, .22]) if n == "f_hu" else np.array([.30, .20, .10]) if hu else np.array([.17, .09, .05]); a = np.arctan2(Y - 57.5, X - 63.5); ir = sm(.60, .565, r); e = mix(e, ic * 1.0, ir); e = mix(e, ic * 1.9, ir * sm(.2, .4, r) * (.5 + .5 * np.sin(a * 23)) * .5); e = mix(e, ic * .25, np.exp(-((r - .57) / .045) ** 2) * .85); e = mix(e, [.012, .01, .01], sm(.205, .175, r)); e = mix(e, [1, 1, 1], sm(.075, .04, np.hypot(X - 73, Y - 70) / 64) * .9); im[:E_, :E_] = e
    Image.fromarray((np.clip(im[::-1], 0, 1) * 255).astype(np.uint8)).save(f"assets/face/{k}.webp", quality=86, method=6); MOUTH.append([float(my), float(mzc)]); return uv
MOUTH = []
UV = [paint(k, n) for k, n in enumerate(names)]; UV = np.array(UV); er_ = .0118
for k in range(len(names)): # 眼球 UV
    for e, c in enumerate(ctrs[k]): s = np.where((np.abs(heads[k][nh:, 0] - c[0]) < .02))[0] + nh; rr = np.ptp(heads[k][s][:, 1]) / 2; UV[k][s] = .0625 + np.stack([heads[k][s][:, 0] - heads[k][s][:, 0].mean(), heads[k][s][:, 1] - heads[k][s][:, 1].mean()], 1) / rr * .0615
json.dump(dict(names=names, bones=[(a, b) for a, b, _ in B], joints=joints, ends=ends, palm=[palm(std, 'L'), palm(std, 'R')], nh=nh, eyes=ctrs, mouth=MOUTH), open(f"{OUT}/meta.json", "w"))
np.savez(f"{OUT}/raw.npz", x=1); heads.astype("<f4").tofile(f"{OUT}/heads.f32"); UV.astype("<f4").tofile(f"{OUT}/uv.f32"); tri.astype("<u4").tofile(f"{OUT}/tri.u32"); hi.tofile(f"{OUT}/hi.u8"); ha.astype("<f4").tofile(f"{OUT}/ha.f32")
for s in "LR": hands[s]["pos"].astype("<f4").tofile(f"{OUT}/hand{s}.f32"); hands[s]["tri"].astype("<u4").tofile(f"{OUT}/hand{s}.u32")
print(joints)
