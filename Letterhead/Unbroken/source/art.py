"""Unbroken letterhead artwork. Run: uv run --with pillow python art.py  (needs Google Chrome)
Makes the full-page backgrounds (page 1 + continuation pages) and the footer icons."""
import base64, io, os, subprocess, tempfile
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
H = os.path.dirname(os.path.abspath(__file__)); OUT = H + "/assets"
IMG = os.path.join(H, "../../../DESIGNS/Unbroken Podcast/Images")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
BLACK, RED = "#121212", "#C9060D"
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

light, r1 = uri("white.png", 1300)
dark, _ = uri("dark.png", 700)
mark, r3 = uri("../../../Unbroken Pod/Media Kit/assets/mark.png", 497, BLACK)

# Plain black band with the logo (Joseph removed the large red bubble, 26 Dec).
head = f'''<rect width="{W}" height="146" fill="{BLACK}"/>
<image href="{light}" x="75" y="24" width="222" height="{222*r1:.1f}"/>'''
foot = f'<rect y="{HT-20}" width="{W}" height="20" fill="{BLACK}"/><rect x="0" y="{HT-20}" width="75" height="20" fill="{RED}"/>'
wm = f'<image href="{mark}" x="400" y="575" width="520" height="{520*r3:.1f}" opacity=".04"/>'
cont = f'<rect width="{W}" height="20" fill="{BLACK}"/><rect width="75" height="20" fill="{RED}"/><image href="{dark}" x="75" y="44" width="112" height="{112*r1:.1f}"/>'
svg = lambda b: f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{HT}" viewBox="0 0 {W} {HT}">{b}</svg>'
shot(svg(wm + head + foot), OUT + "/page1.png", W, HT)
shot(svg(wm + cont + foot), OUT + "/page2.png", W, HT)

ICON = {
 "insta": '<rect x="6" y="6" width="12" height="12" rx="3.4"/><circle cx="12" cy="12" r="2.8"/><circle cx="15.3" cy="8.7" r=".5" fill="#fff"/>',
 "play": '<rect x="5" y="7" width="14" height="10" rx="3"/><path d="M10.6 9.8v4.4l3.8-2.2z" fill="#fff"/>',
 "pin": '<path d="M12 18.6c-3-3.3-4.6-5.6-4.6-7.9a4.6 4.6 0 019.2 0c0 2.3-1.6 4.6-4.6 7.9z"/><circle cx="12" cy="10.7" r="1.5"/>',
}
for k, v in ICON.items():
    shot(f'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="{BLACK}"/><g fill="none" stroke="#fff" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round">{v}</g></svg>', f"{OUT}/{k}.png", 24, 24, 8)
