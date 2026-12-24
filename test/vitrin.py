"""100 eşyanın sağlam ve kırık hali. python3 test/vitrin.py [ilk] [son] [dosya]"""
import sys,io,glob;sys.path.insert(0,'test')
from lib import page
from PIL import Image,ImageDraw,ImageFont
a=int(sys.argv[1]) if len(sys.argv)>1 else 1;z=int(sys.argv[2]) if len(sys.argv)>2 else 100;out=sys.argv[3] if len(sys.argv)>3 else 'kanit/100-esya-saglam-kirik.png'
p,b,g,e=page(470,400);g.wait_for_function('window.ready',timeout=20000);ids=g.evaluate('ITEMS.map(d=>[d.id,d.ad])')
W,H=235,200;C=5;n=z-a+1;R=(n+C-1)//C
im=Image.new('RGB',(W*2*C,(H+24)*R),'#17191d');d=ImageDraw.Draw(im);f=ImageFont.truetype(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True)[0],14)
S=lambda:Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((W,H))
for k,(id,ad) in enumerate(ids[a-1:z]):
    try:
        g.evaluate('''id=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.isik=0;W.timers=[];W.setTool('cekic');W.ptr.on=false;window.E=W.spawn(BYID.get(id),0);run(1.4)}''',id);s1=S()
        g.evaluate('''()=>{let n=0;while(E.hp>0&&!E.def.kirilmaz&&n++<16){const b=E.body.bounds;W.down(...W.toS((b.min.x+b.max.x)/2+(n%2?14:-14),b.min.y+(b.max.y-b.min.y)*.4));W.up();run(.35)}if(E.def.kirilmaz){W.setTool('pres');W.down(...W.toS(E.body.position.x,-300));run(.9)}else{W.ptr.on=false;run(1.1)}}''');s2=S();g.evaluate('W.up()')
    except Exception as x: print(id,str(x)[:300]);continue
    x=(k%C)*2*W;y=(k//C)*(H+24);im.paste(s1,(x,y+24));im.paste(s2,(x+W,y+24));d.text((x+8,y+4),f'{a+k}. {ad}',fill='#f3f0ea',font=f)
im.save(out);print(e[:6]);b.close();p.stop()
