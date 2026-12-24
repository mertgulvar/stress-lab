import sys;sys.path.insert(0,'test')
from lib import page
from PIL import Image
import io
p,b,g,e=page(560,480);g.wait_for_function('window.ready',timeout=20000);rows=[]
S=lambda:Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((330,283))
def new(ids,tool): g.evaluate('''([ids,tool])=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.ptr.down=false;W.setTool(tool);window.ES=ids.map((id,i)=>W.spawn(BYID.get(id),(i-(ids.length-1)/2)*200));run(1.2)}''',[ids,tool])
def dn(x,y): g.evaluate('([x,y])=>{const s=W.toS(x,y);W.down(...s)}',[x,y])
def mv(x,y): g.evaluate('([x,y])=>{const s=W.toS(x,y);W.move(...s);W.advance(1/60)}',[x,y])
up=lambda:g.evaluate('W.up()')
run=lambda t:g.evaluate('t=>run(t)',t)
for id in ['sunger','jole','koli','tost','tabak','domates']:
    new([id],'pres');r=[];dn(0,-300);run(.25);r.append(S());run(.35);r.append(S());run(1.2);r.append(S());run(1.5);r.append(S());up();run(.25);r.append(S());run(2);r.append(S());rows.append(r)
for id in ['jole','yastik','koli','tabak']:
    new([id],'kesici');r=[];dn(-130,-150)
    for i in range(14): mv(-130+i*20,-130+i*8); 
    r.append(S());up();run(.12);r.append(S());run(.5);r.append(S())
    dn(-20,-200)
    for i in range(14): mv(-20+i*3,-200+i*16)
    up();run(.15);r.append(S());run(1.5);r.append(S());rows.append(r)
# firlat
new(['tabak','bardak'],'el');r=[];dn(-100,-90);
for i in range(20): mv(-100-i*2,-90-i*6)
r.append(S())
for i in range(5): mv(-140+i*34,-210+i*18)
up();run(.05);r.append(S());run(.12);r.append(S());run(.1);r.append(S());run(1.5);r.append(S());rows.append(r)
print(g.evaluate('()=>W.pieces().length'),e[:4])
im=Image.new('RGB',(330*6,283*len(rows)))
for j,r in enumerate(rows):
    for i,s in enumerate(r): im.paste(s,(i*330,j*283))
im.save('/tmp/p.png');b.close();p.stop()
