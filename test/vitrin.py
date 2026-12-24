"""12 eşyanın sağlam ve kırılmış hali tek görselde."""
import sys,io;sys.path.insert(0,'test')
from lib import page
from PIL import Image,ImageDraw,ImageFont
import glob
p,b,g,e=page(560,470);g.wait_for_function('window.ready',timeout=20000);ids=g.evaluate('ITEMS.map(d=>[d.id,d.ad])');w,h=400,336
im=Image.new('RGB',(w*6,(h+34)*4),'#17191d');d=ImageDraw.Draw(im);f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],17)
S=lambda:Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((w,h))
for i,(id,ad) in enumerate(ids):
    g.evaluate('''id=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.setTool('cekic');W.ptr.on=false;window.E=W.spawn(BYID.get(id),0);run(1.4)}''',id);a=S()
    g.evaluate('''()=>{let n=0;while(E.hp>0&&n++<20){const b=E.body.bounds;W.down(...W.toS((b.min.x+b.max.x)/2+(n%2?16:-16),b.min.y+(b.max.y-b.min.y)*.4));W.up();run(.35)}W.ptr.on=false;run(1.6)}''');c=S()
    x=(i%3)*2*w;y=(i//3)*(h+34);im.paste(a,(x,y+34));im.paste(c,(x+w,y+34));d.text((x+12,y+8),ad,fill='#f3f0ea',font=f)
im.save('kanit/12-esya-saglam-kirik.png');print(e[:3]);b.close();p.stop()
