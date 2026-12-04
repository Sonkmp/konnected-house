# Crops Derrick's photos to the exact slide frames used in carousel.html.
# Run from the DA folder: python3 "Carousel Design/crop_photos.py"
from PIL import Image, ImageOps

SRC = 'Photos/DA images - All/'
OUT = 'Carousel Design/img/'
SCALE = 2  # crops at 2x the slide frame so the 2x export stays sharp
FULL, TOP, TALL = (1080, 1440), (1080, 600), (1080, 720)
NAVY = (14, 27, 51)

# out name: (source file, frame, focus x, focus y) — focus is the point kept in view, 0..1
SHOTS = {
    'c1-s1': ('Flashpoint-9381.jpg', FULL, .45, .30),
    'c1-s2': ('Flashpoint-9323.jpg', TOP,  .50, .45),
    'c1-s3': ('Flashpoint-2939.jpg', TOP,  .55, .33),
    'c1-s4': ('IMG_9152.jpg',        TOP,  .50, .28),
    'c1-s5': ('Flashpoint-2912.jpg', TOP,  .50, .24),
    'c1-s6': ('Flashpoint-2990.jpg', TOP,  .50, .33),
    'c1-s7': ('Flashpoint-0281.jpg', FULL, .55, .20),
    'c2-s1': ('DSC05556.JPG',        FULL, .50, .40),
    'c2-s2': ('Flashpoint-3119.jpg', TALL, .50, .33),
    'c2-s3': ('Flashpoint-3092.jpg', TALL, .50, .45),
    'c2-s4': ('Flashpoint-0092.jpg', TALL, .45, .45),
    'c2-s5': ('Flashpoint-3001.jpg', FULL, .50, .10),
}

def crop(im, size, fx, fy):
    W, H = size[0] * SCALE, size[1] * SCALE
    s = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = min(max(round(im.width * fx - W / 2), 0), im.width - W)
    y = min(max(round(im.height * fy - H / 2), 0), im.height - H)
    return im.crop((x, y, x + W, y + H))

for name, (src, size, fx, fy) in SHOTS.items():
    im = ImageOps.exif_transpose(Image.open(SRC + src)).convert('RGB')
    crop(im, size, fx, fy).save(f'{OUT}{name}.jpg', quality=95)

# logo: full white lockup, plus the DA mark alone in white and navy
logo = Image.open('Logos/da logo 1.png').convert('RGBA')
logo = logo.crop(logo.getbbox())
full = logo.copy(); full.thumbnail((1200, 1200), Image.LANCZOS); full.save(OUT + 'da-logo-white.png')
mark = logo.crop((0, 0, logo.width, 4060)); mark = mark.crop(mark.getbbox())
mark.thumbnail((480, 480), Image.LANCZOS); mark.save(OUT + 'da-mark-white.png')
navy = Image.new('RGBA', mark.size, NAVY + (255,)); navy.putalpha(mark.split()[3]); navy.save(OUT + 'da-mark-navy.png')
