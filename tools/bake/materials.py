# 下载 Poly Haven 的 CC0 材质，压成“细节层”（除以均值，只留起伏）：python tools/bake/materials.py <缓存目录>
import io, json, os, sys, urllib.request
import numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]; os.makedirs(D, exist_ok=True); os.makedirs("assets/mat", exist_ok=True)
L = ["dirt_floor", "painted_plaster_wall", "grey_plaster_02", "large_grey_tiles", "fine_grained_wood", "leafy_grass", "rough_linen"]
def get(u, p):
    if not os.path.exists(p):
        open(p, "wb").write(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=90).read())
    return p
for i, n in enumerate(L):
    j = json.load(open(get(f"https://api.polyhaven.com/files/{n}", f"{D}/{n}.json")))
    a = np.asarray(Image.open(get(j["Diffuse"]["1k"]["jpg"]["url"], f"{D}/{n}_d.jpg")).convert("RGB").resize((1024, 1024))).astype(float) / 255
    a = a ** 2.2; t = np.tile(a, (3, 3, 1)); im = Image.fromarray((np.clip(t, 0, 1) ** .5 * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(180)); h = a.shape[0]
    lo = (np.asarray(im).astype(float) / 255) ** 2; lo = lo[h:2 * h, h:2 * h]; r = a / np.maximum(lo, .004); lum = r @ [.3, .59, .11]; r = lum[..., None] * .55 + r * .45
    k = 1.0 if n != "leafy_grass" else .8; r = 1 + (r - r.mean((0, 1))) * k
    Image.fromarray((np.clip(r / 2, 0, 1) * 255).astype(np.uint8)).save(f"assets/mat/d{i}.webp", quality=72, method=6)
    Image.open(get(j["nor_gl"]["1k"]["jpg"]["url"], f"{D}/{n}_n.jpg")).convert("RGB").resize((1024, 1024)).save(f"assets/mat/n{i}.webp", quality=74, method=6); print(n, os.path.getsize(f"assets/mat/d{i}.webp"), os.path.getsize(f"assets/mat/n{i}.webp"))
