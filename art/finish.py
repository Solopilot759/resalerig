"""Turns raw renders into web images: soft contact shadow only, trimmed, saved as WebP."""
import pathlib, numpy as np
from PIL import Image, ImageFilter
HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "src/assets/images"; OUT.mkdir(parents=True, exist_ok=True)
for name in ["hero", "pair", "stack", "worth", "peek"]:
    a = np.asarray(Image.open(HERE / f"{name}.png").convert("RGBA")).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3] / 255
    shadow = (rgb.max(axis=2) < 6) & (al < 0.97)
    base = np.percentile(al[shadow], 50) if shadow.any() else 0
    soft = np.clip((al - base - 0.015) / (1 - base), 0, 1)
    h, w = al.shape
    yy, xx = np.mgrid[0:h, 0:w]
    edge = np.minimum.reduce([xx / (w * .24), (w - 1 - xx) / (w * .24), yy / (h * .2), (h - 1 - yy) / (h * .2)])
    soft *= np.clip(edge, 0, 1)
    # Keep shadows close to the objects, so no boxy haze shows on light backgrounds.
    solid = Image.fromarray(np.where(~shadow & (al > 0.5), 255, 0).astype(np.uint8))
    near = np.asarray(solid.filter(ImageFilter.GaussianBlur(w * 0.035))).astype(np.float32) / 255
    near = np.clip(near * 2.6, 0, 1)
    soft *= near * near * (3 - 2 * near)
    a[..., 3] = np.where(shadow, soft, al) * 255
    im = Image.fromarray(a.astype(np.uint8), "RGBA")
    box = im.getchannel("A").point(lambda v: 255 if v > 3 else 0).getbbox()
    pad = 12
    im = im.crop((max(box[0]-pad,0), max(box[1]-pad,0), min(box[2]+pad,w), min(box[3]+pad,h)))
    im.save(OUT / f"{name}.webp", quality=88, method=6)
    print(name, im.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")
