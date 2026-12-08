import sys, os
from PIL import Image
for c in sys.argv[1:]:
    out=[c]
    for f in ('figma/%s.png'%c, 'out/%s.proto.png'%c):
        if not os.path.exists(f): out.append('-'); continue
        im=Image.open(f).convert('RGB'); s=im.width/390.0; y0=y1=-1
        for y in range(165,260):
            hit=0
            for x in range(330,366):
                r,g,b=im.getpixel((min(im.width-1,round(x*s)),min(im.height-1,round(y*s))))
                if (b>150 and r<60) or (r<110 and g<110 and b<110): hit+=1
            if hit>8:
                if y0<0: y0=y
                y1=y
            elif y0>=0: break
        out.append('%d-%d'%(y0,y1))
    print('  '.join(out))
