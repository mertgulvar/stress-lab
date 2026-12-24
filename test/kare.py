"""Temas anının çevresindeki 8 kare: 2 önce, temas, 5 sonra."""
import sys,io;sys.path.insert(0,'test')
from lib import page
from PIL import Image,ImageDraw
p,b,g,e=page(520,440);g.wait_for_function('window.ready',timeout=20000);ids=['tabak','bardak','klavye'];im=Image.new('RGB',(8*300,len(ids)*2*254))
S=lambda:Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((300,254))
row=0
for id in ids:
  for son in (0,1):
    g.evaluate('''([id,son])=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.setTool('cekic');window.E=W.spawn(BYID.get(id),0);run(1.4);const b=E.body.bounds;window.P=W.toS((b.min.x+b.max.x)/2-20,b.min.y+(b.max.y-b.min.y)*.4);W.move(...P);if(son)while(E.hp>1.2){W.down(...P);W.up();run(.6)}run(.5)}''',[id,son])
    for k in range(8):
        if k==2: g.evaluate('()=>{W.down(...P);W.up();W.advance(1/60);W.draw()}')
        else: g.evaluate('()=>{W.advance(1/60);W.draw()}')
        s=S();d=ImageDraw.Draw(s);d.text((6,6),f"{'son' if son else 'ilk'} {k-2:+d}",fill='white');im.paste(s,(k*300,row*254))
    row+=1
im.save('/tmp/kare.png');b.close();p.stop()
