# 按源码里实际出现的字裁剪字体。用法：python tools/subset.py（需要 fonttools、brotli，首次运行会下载原字体）
import glob, os, subprocess, sys, tempfile, urllib.request
from fontTools.ttLib import TTFont

BASE = "https://raw.githubusercontent.com/google/fonts/main/ofl/"
FONTS = [("mashanzheng/MaShanZheng-Regular.ttf", "msz.woff2", None),
         ("lxgwwenkaitc/LXGWWenKaiTC-Regular.ttf", "wenkai.woff2", None),
         ("notoserifsc/NotoSerifSC%5Bwght%5D.ttf", "song.woff2", "wght=500")]
tmp = os.path.join(tempfile.gettempdir(), "kaiyuan-fonts"); os.makedirs(tmp, exist_ok=True)
ch = set("".join(open(f, encoding="utf8").read() for f in glob.glob("src/**/*.*", recursive=True) + ["assets/voice/nar.json"])) | set(map(chr, range(32, 127)))
txt = os.path.join(tmp, "chars.txt"); open(txt, "w", encoding="utf8").write("".join(sorted(ch)))
for path, out, axis in FONTS:
    src = os.path.join(tmp, os.path.basename(path).replace("%5B", "[").replace("%5D", "]"))
    if not os.path.exists(src): urllib.request.urlretrieve(BASE + path, src)
    if axis:
        inst = os.path.join(tmp, "instance.ttf")
        if not os.path.exists(inst): subprocess.run([sys.executable, "-m", "fontTools.varLib.instancer", src, axis, "-o", inst], check=True)
        src = inst
    cm = TTFont(src).getBestCmap(); print(out, "缺字:", "".join(sorted(c for c in ch if ord(c) > 0x2E80 and ord(c) not in cm))[:80])
    subprocess.run([sys.executable, "-m", "fontTools.subset", src, f"--text-file={txt}", "--flavor=woff2", "--layout-features=*", f"--output-file=assets/{out}"], check=True)
