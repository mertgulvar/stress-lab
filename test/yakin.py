import sys,io;sys.path.insert(0,'test')
from lib import page
from PIL import Image
p,b,g,e=page(520,400);g.wait_for_function('window.ready',timeout=20000);ids=sys.argv[1].split(',');rows=[]
S=lambda:Image.open(io.BytesIO(g.screenshot())).convert('RGB').crop((0,110,520,400))
for id in ids:
    g.evaluate('''id=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.isik=0;W.setTool('cekic');W.ptr.on=false;window.E=W.spawn(BYID.get(id),0);run(1.4)}''',id);r=[S()]
    hit='''()=>{const b=E.body.bounds;window.n=(window.n||0)+1;W.down(...W.toS((b.min.x+b.max.x)/2+(n%2?14:-14),b.min.y+(b.max.y-b.min.y)*.4));W.up();W.ptr.on=false;run(.4)}'''
    k=0
    while g.evaluate('E.hp>0&&!E.def.kirilmaz') and k<12:
        g.evaluate(hit);k+=1
        if k==max(1,g.evaluate('Math.round(E.hpMax/2)')): r.append(S())
    g.evaluate('run(.15)');r.append(S());g.evaluate('run(1.3)');r.append(S());rows.append(r)
im=Image.new('RGB',(520*4,290*len(rows)))
for j,r in enumerate(rows):
    for i,s in enumerate(r): im.paste(s,(i*520,j*290))
im.save('/tmp/yk.png');print(e[:4]);b.close();p.stop()
