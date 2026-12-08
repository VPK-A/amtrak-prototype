# rows.py CODE y0 y1 [x0 x1] : ink row-runs (dark text/controls) in figma vs proto, side by side
import sys
from PIL import Image
code=sys.argv[1]; y0=int(sys.argv[2]); y1=int(sys.argv[3]); x0=int(sys.argv[4]) if len(sys.argv)>4 else 24; x1=int(sys.argv[5]) if len(sys.argv)>5 else 366
def runs(path):
    im=Image.open(path).convert('L'); w,h=im.size
    if w!=390: im=im.resize((390,round(h*390/w))); 
    px=im.load(); out=[]; s=None
    for y in range(y0,min(y1,im.size[1])):
        ink=sum(1 for x in range(x0,x1) if px[x,y]<150)
        if ink>0 and s is None: s=y
        if ink==0 and s is not None: out.append((s,y-1)); s=None
    if s is not None: out.append((s,y1-1))
    return out
a=runs('figma/%s.png'%code); b=runs('out/%s.proto.png'%code)
for i in range(max(len(a),len(b))):
    fa=a[i] if i<len(a) else None; pb=b[i] if i<len(b) else None
    d='' if not(fa and pb) else 'd=%+d h%+d'%(pb[0]-fa[0],(pb[1]-pb[0])-(fa[1]-fa[0]))
    print('%-12s %-12s %s'%(fa,pb,d))
