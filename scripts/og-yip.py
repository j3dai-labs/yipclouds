"""Link-preview card (1200x630) and icons for yipclouds.com.
Run: python3 scripts/og-yip.py -> public/og/yipclouds.jpg, favicon.ico, apple-touch-icon.png, icon-192/512.png"""
import io, subprocess
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

ROOT = __file__.rsplit("/scripts/", 1)[0]
NAVY, BLUE, PINK, LAV = (42, 41, 71), (181, 221, 254), (238, 112, 193), (151, 124, 181)

def font(name, size, wght):
    t = TTFont(f"{ROOT}/public/fonts/{name}.woff2"); t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0)
    f = ImageFont.truetype(b, size)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f

# OG card
W, H, S = 1200, 630, 2
im = Image.new("RGB", (W * S, H * S), NAVY)
glow = Image.new("RGB", im.size, NAVY); g = ImageDraw.Draw(glow)
for r in range(520, 0, -8):
    a = 1 - r / 520
    g.ellipse((W * S * .86 - r * S, H * S * .3 - r * S, W * S * .86 + r * S, H * S * .3 + r * S), fill=tuple(int(NAVY[i] + (LAV[i] - NAVY[i]) * a * .45) for i in range(3)))
im = glow
portrait = Image.open(f"{ROOT}/public/images/yip-thy-diep-ta-portrait.webp").convert("RGB")
ps = 400 * S
portrait = portrait.resize((ps, ps), Image.LANCZOS)
mask = Image.new("L", (ps, ps), 0); ImageDraw.Draw(mask).ellipse((0, 0, ps, ps), fill=255)
px, py = 730 * S, 115 * S
im.paste(portrait, (px, py), mask)
d = ImageDraw.Draw(im, "RGBA")
d.ellipse((px - 14 * S, py - 14 * S, px + ps + 14 * S, py + ps + 14 * S), outline=(*BLUE, 110), width=S)
serif = font("cormorant-garamond-latin-variable", 92 * S, 600)
serif_i = font("cormorant-garamond-latin-italic-variable", 40 * S, 500)
sans_b = font("roboto-latin-variable", 17 * S, 700)
sans = font("roboto-latin-variable", 23 * S, 400)
x = 80 * S
d.text((x, 118 * S), "CO-FOUNDER AND CEO, J3D.AI", font=sans_b, fill=BLUE)
d.rectangle((x, 152 * S, x + 61 * S, 156 * S), fill=LAV)
d.text((x, 190 * S), "Yip Thy Diep", font=serif, fill="white")
d.text((x, 280 * S), "Ta", font=serif, fill="white")
d.text((x, 405 * S), "Making peace more profitable than war.", font=serif_i, fill=BLUE)
d.rectangle((x, 478 * S, x + 34 * S, 480 * S), fill=PINK)
d.text((x, 500 * S), "J3D.AI · House of Collaboration · yipclouds.com", font=sans, fill=(255, 255, 255, 215))
im.resize((W, H), Image.LANCZOS).save(f"{ROOT}/public/og/yipclouds.jpg", quality=86, optimize=True)

# Icons: italic Y in a ring on navy
def icon(size):
    S2 = 4; n = size * S2
    ic = Image.new("RGBA", (n, n), (0, 0, 0, 0)); d = ImageDraw.Draw(ic)
    d.rounded_rectangle((0, 0, n - 1, n - 1), radius=int(n * .22), fill=NAVY)
    m = n * .125; d.ellipse((m, m, n - m, n - m), outline=BLUE, width=max(S2, int(n * .035)))
    f = font("cormorant-garamond-latin-italic-variable", int(n * .6), 600)
    d.text((n / 2, n / 2 + n * .02), "Y", font=f, fill=BLUE, anchor="mm")
    return ic.resize((size, size), Image.LANCZOS)
icon(180).convert("RGB").save(f"{ROOT}/public/apple-touch-icon.png")
icon(192).save(f"{ROOT}/public/icon-192.png"); icon(512).save(f"{ROOT}/public/icon-512.png")
icon(64).save(f"{ROOT}/public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
print("og + icons written")
