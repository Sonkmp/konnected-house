import sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
NAVY=(0,43,91); GREEN=(70,192,1); GREEN2=(59,161,1); SKY=(165,230,254)
full=Image.open(f"{src}/2.png").convert("RGBA")
bb=full.getchannel("A").point(lambda a:255 if a>8 else 0).getbbox()
logo=full.crop(bb); logo.save(f"{out}/logo.png"); print("logo",logo.size)
# icon = left square portion of the full logo
icon=logo.crop((0,0,376,logo.size[1]))
ib=icon.getchannel("A").point(lambda a:255 if a>8 else 0).getbbox(); icon=icon.crop(ib); print("icon",icon.size)
# watermark: navy icon at low opacity
a=icon.getchannel("A")
# only keep the navy pixels (drop any green), flatten to navy tint
wm=Image.new("RGBA",icon.size,NAVY+(0,)); wm.putalpha(a.point(lambda v:int(v*0.035)))
wm=wm.resize((1400,int(1400*icon.size[1]/icon.size[0])),Image.LANCZOS); wm.save(f"{out}/watermark.png")
W=2550  # 8.5in @300dpi
# top edge strip: navy with green segment at right, sky hairline
top=Image.new("RGB",(W,36),NAVY); d=ImageDraw.Draw(top)
d.rectangle((int(W*0.72),0,W,36),fill=GREEN)
top.save(f"{out}/top.png")
# footer band: navy with green + sky accents on top edge
fb=Image.new("RGB",(W,165),NAVY); d=ImageDraw.Draw(fb)
d.rectangle((0,0,int(W*0.28),9),fill=GREEN); d.rectangle((int(W*0.28),0,int(W*0.36),9),fill=SKY)
fb.save(f"{out}/footer.png")
# reverse logo (green icon + white wordmark) for dark masthead
rev=Image.open(f"{src}/3.png").convert("RGBA")
rb=rev.getchannel("A").point(lambda a:255 if a>8 else 0).getbbox(); rev=rev.crop(rb); rev.save(f"{out}/logo_rev.png"); print("rev",rev.size)
mh=Image.new("RGB",(W,450),NAVY); d=ImageDraw.Draw(mh)   # 1.5in masthead
d.rectangle((0,438,int(W*0.72),450),fill=GREEN); d.rectangle((int(W*0.72),438,W,450),fill=SKY)
mh.save(f"{out}/masthead.png")
