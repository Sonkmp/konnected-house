"""KMP letterhead artwork. Run: uv run --with pillow python art.py  (needs Google Chrome)
Makes the full-page backgrounds (page 1 + continuation pages) and the footer icons."""
import base64, io, os, subprocess, tempfile
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
H = os.path.dirname(os.path.abspath(__file__)); OUT = H + "/assets"
IMG = os.path.join(H, "../../../DESIGNS/KMP/Images")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
NAVY, INK, TEAL, SKY = "#27274D", "#0A0D24", "#2385A8", "#4CA4C6"
W, HT, S = 794, 1123, 3   # A4 at 96dpi, rendered x3

def uri(name, width, tint=None):
    im = Image.open(f"{IMG}/{name}").convert("RGBA")
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
    if tint:
        a = im.getchannel("A"); im = Image.new("RGBA", im.size, tint); im.putalpha(a)
    r = im.height / im.width
    im = im.resize((width, round(width * r)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, "PNG")
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode(), r

def shot(svg, out, w, h, s=S):
    with tempfile.TemporaryDirectory() as t:
        open(t + "/a.html", "w").write(f"<style>*{{margin:0}}svg{{display:block}}</style>{svg}")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={t}/p",
            "--default-background-color=00000000", f"--force-device-scale-factor={s}", f"--window-size={max(w,500)},{max(h,500)}",
            f"--screenshot={t}/o.png", f"file://{t}/a.html"], check=True, capture_output=True)
        Image.open(t + "/o.png").crop((0, 0, w * s, h * s)).save(out, optimize=True)

def tab(x, h, slant=62, r=26):
    """Band from the left edge whose right end slants in and rounds off at the bottom."""
    import math
    L = math.hypot(slant, h); ux, uy = slant / L, h / L
    bx = x - slant
    return f"M-5 -5H{x + 5*slant/h:.1f}L{x} 0L{bx + ux*r:.1f} {h - uy*r:.1f}Q{bx} {h} {bx - r:.1f} {h}H-5Z"

white, r1 = uri("Group 59.png", 1300)
dark, _ = uri("Group 59.png", 700, NAVY)
mark, r3 = uri("kmp logomark.png", 1500, NAVY)
head = f'''<rect width="{W}" height="46" fill="{SKY}"/>
<path d="{tab(612,92)}" fill="{TEAL}"/><path d="{tab(548,134,90,30)}" fill="{NAVY}"/>
<image href="{white}" x="75" y="37" width="300" height="{300*r1:.1f}"/>'''
foot = f'''<g transform="translate({W} {HT}) rotate(180)"><rect width="{W}" height="14" fill="{SKY}"/>
<path d="{tab(384,24,17,8)}" fill="{TEAL}"/><path d="{tab(350,34,23,10)}" fill="{NAVY}"/></g>'''
wm = f'<image href="{mark}" x="392" y="640" width="520" height="{520*r3:.1f}" opacity=".04"/>'
cont = f'''<rect width="{W}" height="14" fill="{SKY}"/><path d="{tab(384,24,17,8)}" fill="{TEAL}"/><path d="{tab(350,34,23,10)}" fill="{NAVY}"/>
<image href="{dark}" x="75" y="58" width="150" height="{150*r1:.1f}"/>'''
svg = lambda b: f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{HT}" viewBox="0 0 {W} {HT}">{b}</svg>'
shot(svg(wm + head + foot), OUT + "/page1.png", W, HT)
shot(svg(wm + cont + foot), OUT + "/page2.png", W, HT)

ICON = {
 "mail": '<rect x="5.5" y="7.5" width="13" height="9.5" rx="1.4"/><path d="M6 8.5l6 4.6 6-4.6"/>',
 "play": '<rect x="5" y="7" width="14" height="10" rx="3"/><path d="M10.6 9.8v4.4l3.8-2.2z" fill="#fff"/>',
 "pin": '<path d="M12 18.6c-3-3.3-4.6-5.6-4.6-7.9a4.6 4.6 0 019.2 0c0 2.3-1.6 4.6-4.6 7.9z"/><circle cx="12" cy="10.7" r="1.5"/>',
}
for k, v in ICON.items():
    shot(f'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="{NAVY}"/><g fill="none" stroke="#fff" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">{v}</g></svg>', f"{OUT}/{k}.png", 24, 24, 8)
