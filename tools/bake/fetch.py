# 下载 MakeHuman CC0 素材：python tools/bake/fetch.py <素材目录>
import os, re, sys, urllib.request
D = sys.argv[1]; R = "https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/"; s = open("tools/bake/human.py", encoding="utf8").read()
def get(u, p):
    if not os.path.exists(p) or not os.path.getsize(p): os.makedirs(os.path.dirname(p), exist_ok=True); urllib.request.urlretrieve(R + u, p)
for u in ("3dobjs/base.obj", "rigs/default.mhskel", "rigs/default_weights.mhw"): get(u, f"{D}/{os.path.basename(u)}")
n = set(re.findall(r'"((?:head|neck|mouth|nose|chin)/[\w-]+)"', s)) | {f"macrodetails/{x}" for x in re.findall(r'"((?:asian|caucasian)-[\w-]+)"', s)} | {f"macrodetails/universal-{x}-averagemuscle-averageweight" for x in re.findall(r'M % "([\w-]+)"', s)}
for x in re.findall(r'LR\("([\w-]+)"', s): n |= {f"eyes/l-{x}", f"eyes/r-{x}"}
for x in re.findall(r'CK\("([\w-]+)"', s): n |= {f"cheek/l-{x}", f"cheek/r-{x}"}
for r in ("asian", "caucasian"): n |= {f"expression/units/{r}/eye-{a}-closure" for a in ("left", "right")}
for x in sorted(n): get(f"targets/{x}.target", f"{D}/t/{x}.target")
print(len(n), "个变形文件")
