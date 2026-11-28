# Renders the (fictional, unbranded) artwork shown on the laptop screens.
import base64, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
def font(p):
    return base64.b64encode((root / "node_modules/@fontsource-variable" / p).read_bytes()).decode()
inter = font("inter/files/inter-latin-wght-normal.woff2")
ext = font("inter/files/inter-latin-ext-wght-normal.woff2")
bars = "".join(f'<i style="height:{h}%"></i>' for h in [34,42,39,55,50,63,60,72,69,81,77,92])
def page(title, price, sub):
    return f"""<style>
@font-face{{font-family:I;src:url(data:font/woff2;base64,{inter})}}
@font-face{{font-family:I;src:url(data:font/woff2;base64,{ext});unicode-range:U+0100-02FF,U+20A0-20CF}}
*{{box-sizing:border-box;margin:0}}
body{{width:1600px;height:1040px;background:linear-gradient(135deg,#0c1b30,#10304a 55%,#0b4a3b);font-family:I;color:#fff;padding:90px 100px}}
h1{{font-size:46px;font-weight:500;color:#a9bdd3}}
b{{display:block;font-size:178px;letter-spacing:-6px;margin:26px 0 8px;font-weight:700}}
p{{font-size:40px;color:#6fe0b0}}
.r{{height:14px;background:#ffffff22;border-radius:9px;margin:56px 0 70px;position:relative}}
.r:after{{content:"";position:absolute;left:18%;right:22%;top:0;bottom:0;background:#35c98d;border-radius:9px}}
.c{{display:flex;align-items:flex-end;gap:30px;height:270px}}
.c i{{flex:1;background:linear-gradient(#58dda6,#1b7f62);border-radius:10px 10px 0 0}}
</style><h1>{title}</h1><b>{price}</b><p>{sub}</p><div class="r"></div><div class="c">{bars}</div>"""
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width":1600,"height":1040})
    for name, args in {"a":("Estimated resale value","₦412,000","Range ₦379,000 to ₦445,000"),
                       "b":("Estimated resale value","₦685,000","Range ₦630,000 to ₦740,000")}.items():
        pg.set_content(page(*args)); pg.wait_for_timeout(400); pg.screenshot(path=str(root/f"art/screen_{name}.png"))
    b.close()
