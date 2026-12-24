import sys;sys.path.insert(0,'test')
from lib import page
from PIL import Image
import io
p,b,g,e=page(560,480)
g.wait_for_function('window.ready',timeout=20000)
ids=sys.argv[1].split(',');tool=sys.argv[2] if len(sys.argv)>2 else 'cekic'
rows=[]
for id in ids:
    n=g.evaluate('''([id,tool])=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.setTool(tool);window.E0=W.spawn(BYID.get(id),0);run(1.2);log.length=0;return E0.hpMax}''',[id,tool])
    shots=[]
    def shot(): shots.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((373,320)))
    hit='''k=>{const e=E0,b=e.body.bounds;const x=(b.min.x+b.max.x)/2+(k%2?1:-1)*(b.max.x-b.min.x)*.2,y=b.min.y+(b.max.y-b.min.y)*(k%3==0?.3:.45);const s=W.toS(x,y);W.down(...s);W.up()}'''
    k=0
    while k<12:
        g.evaluate(hit,k);k+=1
        g.evaluate('()=>{W.advance(1/60);W.draw()}')
        if k==1: shot()
        dead=g.evaluate('()=>E0.hp<=0')
        if dead:
            g.evaluate('()=>{for(let i=0;i<4;i++)W.advance(1/60);W.draw()}');shot()
            g.evaluate('()=>{for(let i=0;i<9;i++)W.advance(1/60);W.draw()}');shot();g.evaluate('()=>run(3.2)');shot();break
        g.evaluate('()=>run(.5)')
        if k==1 or k==max(2,int(n)//2): shot()
    print(id,'hits',k,'of',n,'pieces',g.evaluate('()=>W.pieces().length'));rows.append(shots)
W=max(len(r) for r in rows);im=Image.new('RGB',(373*W,320*len(rows)))
for j,r in enumerate(rows):
    for i,s in enumerate(r): im.paste(s,(i*373,j*320))
im.save('/tmp/h.png');print(e[:5]);b.close();p.stop()
