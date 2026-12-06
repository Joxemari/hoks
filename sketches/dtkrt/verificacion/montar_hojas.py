import json,sys
from PIL import Image, ImageDraw, ImageFont
src=sys.argv[1]; out=sys.argv[2]
import os; os.makedirs(out,exist_ok=True)
meta=json.load(open(src+'/meta.json'))
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',20)
T=450; P=14; L=34
for s in range(20):
    im=Image.new('RGB',(4*T+5*P,3*(T+L)+4*P),'#fbfbfa'); d=ImageDraw.Draw(im)
    for k in range(12):
        m=meta[s*12+k]; t=Image.open(f"{src}/{m['i']:03d}_{m['seed']}.png").convert('RGB').resize((T,T),Image.LANCZOS)
        x=P+(k%4)*(T+P); y=P+(k//4)*(T+L+P)
        im.paste(t,(x,y)); d.text((x,y+T+6),f"{m['i']+1:03d} · seed {m['seed']} · {m['cols']}x{m['rows']}",fill='#0a0a0a',font=f)
    im.save(f"{out}/DTKRT hoja {s+1:02d}.png")
