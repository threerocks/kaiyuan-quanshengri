"""把讲解各段拼成一条音轨，并算出分句字幕的时间。
用法：python tools/voice.py 段落目录（内含 seg.json：每段 wav 路径、有效起止采样、逐词时间）
输出：assets/voice/nar.mp3、assets/voice/nar.json"""
import json, sys, re, os, subprocess, difflib, numpy as np, soundfile as sf
from pypinyin import lazy_pinyin
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L = json.load(open(f"{root}/tools/narration.json")); D = {d["i"]: d for d in json.load(open(sys.argv[1] + "/seg.json"))}; SR = 24000; GAP = .25
CN = "零一二三四五六七八九"
def four(n):
    r, z = "", False
    for k in (3, 2, 1, 0):
        d = n // 10 ** k % 10
        if d: r += ("零" if z and r else "") + CN[d] + ["", "十", "百", "千"][k]; z = False
        else: z = True
    return r
def num(m): n = int(m.group()); s = (four(n // 10000) + "万" if n >= 10000 else "") + four(n % 10000) or "零"; return s[1:] if s.startswith("一十") else s
han = lambda t: re.sub(r"[^一-鿿]", "", re.sub(r"\d+", num, t))
def lines(x):  # 分句：整句优先；超过 20 字就在逗号处均匀断开；相邻短句合并
    out = []
    for st in re.findall(r"[^。！？]+[。！？]?", x):
        cl = re.findall(r"[^，：；]+[，：；]?", st); best = None
        for m in range(1 << (len(cl) - 1)):
            ls = [cl[0]]
            for q, c in enumerate(cl[1:]): ls = ls + [c] if m >> q & 1 else ls[:-1] + [ls[-1] + c]
            cost = sum(max(0, len(l) - 20) ** 2 * 50 for l in ls) + len(ls) * 60 + sum((len(l) - len(st) / len(ls)) ** 2 for l in ls)
            if best is None or cost < best[0]: best = (cost, ls)
        out += best[1]
    r = []
    for l in out:
        if r and len(r[-1]) + len(l) <= 17: r[-1] += l
        else: r.append(l)
    return r
pcm, o, res = [], 0.0, []
for i, n in enumerate(L):
    d = D[i]; x, sr = sf.read(d["f"]); x = x if x.ndim == 1 else x.mean(1); assert sr == SR; x = x[d["b"]:d["e"]].copy(); fr = np.sqrt((x[:len(x) // 480 * 480].reshape(-1, 480) ** 2).mean(1)); act = fr[fr > fr.max() * .12]; x *= 10 ** (-20 / 20) / np.sqrt((act ** 2).mean()) ; k = int(.012 * SR); x[:k] *= np.linspace(0, 1, k); k = int(.06 * SR); x[-k:] *= np.linspace(1, 0, k)
    b = d["b"] / SR; ht = []
    for w, a, e in d["words"]:
        h = han(w); ht += [(c, a - b + (e - a) * j / len(h)) for j, c in enumerate(h)]
    A = lazy_pinyin(han(n["x"])); B = lazy_pinyin("".join(c for c, _ in ht)); T = [None] * len(A)
    for m in difflib.SequenceMatcher(None, A, B, autojunk=False).get_matching_blocks():
        for q in range(m.size): T[m.a + q] = ht[m.b + q][1]
    ix = [q for q, t in enumerate(T) if t is not None]; T = np.interp(np.arange(len(A)), ix, [T[q] for q in ix]); cs, p = [], 0
    for l in lines(n["x"]): cs.append([round(float(max(0, T[min(p, len(T) - 1)] - .06)) if p else 0, 2), l.rstrip("，。：；")]); p += len(han(l))
    res.append({"s": n["s"], "t": n["t"], "o": round(o, 3), "d": round(len(x) / SR, 3), "c": cs}); pcm += [x, np.zeros(int(GAP * SR))]; o += len(x) / SR + int(GAP * SR) / SR
tmp = sys.argv[1] + "/nar.wav"; sf.write(tmp, np.concatenate(pcm), SR); os.makedirs(f"{root}/assets/voice", exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "highpass=f=70,equalizer=f=240:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1:g=1.5,acompressor=threshold=-22dB:ratio=2.2:attack=8:release=120:makeup=1.6,alimiter=limit=0.84:level=false", "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "64k", f"{root}/assets/voice/nar.mp3"], check=True)
json.dump(res, open(f"{root}/assets/voice/nar.json", "w"), ensure_ascii=False, separators=(",", ":"))
for r in res: print(r["s"], r["t"], r["d"], r["c"])
print("总长", round(o, 1), "秒", os.path.getsize(f"{root}/assets/voice/nar.mp3") // 1024, "KB")
