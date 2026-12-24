import sys,io;sys.path.insert(0,'test')
from lib import page
from PIL import Image
p,b,g,e=page(620,430);g.wait_for_function('window.ready',timeout=20000);rows=[]
S=lambda:Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((465,322))
J=g.evaluate
def new(ids,t):
    J('''([ids,t])=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.fx.duvar=[];W.ptr.down=false;W.setTool(t);window.ES=ids.map((id,i)=>W.spawn(BYID.get(id),(i-(ids.length-1)/2)*230));run(1.3)}''',[ids,t])
def at(i,fx=.5,fy=.5): return J('([i,a,c])=>{const b=ES[i].body.bounds;return W.toS(b.min.x+(b.max.x-b.min.x)*a,b.min.y+(b.max.y-b.min.y)*c)}',[i,fx,fy])
def dn(x,y): J('([x,y])=>{W.down(x,y);run(1/60)}',[x,y])
def mv(x,y): J('([x,y])=>{W.move(x,y);run(1/60)}',[x,y])
def up(): J('W.up()')
def run(t): J('t=>run(t)',t)
def row(f): r=[];f(r);rows.append(r)
def a(r): new(['portakal'],'sikistirici');x,y=at(0);dn(x,y);run(.12);r.append(S());run(.5);r.append(S());run(1.5);r.append(S());up();run(.8);r.append(S())
def s(r):
    new(['roket','kupa'],'sapan');x,y=at(0);dn(x,y)
    for i in range(12): mv(x-i*9,y+i*3)
    r.append(S());up();run(.25);r.append(S());run(.45);r.append(S());run(1);r.append(S())
def t(r): new(['tabak','bardak','koli'],'top');x,y=at(1);dn(x,y);run(.3);r.append(S());run(.6);r.append(S());x,y=at(2) ;mv(x,y);run(.8);r.append(S());up();run(1);r.append(S())
def bo(r):
    new(['tabak','koli'],'boya')
    for k in range(3):
        x,y=at(k%2,.3,.4);dn(x,y)
        for i in range(26): mv(x+i*3-10,y+(i%7)*8-20)
        up()
    r.append(S());J("W.setTool('cekic')")
    for i in range(3): x,y=at(0) if J('W.ents.includes(ES[0])') else (0,0);dn(x,y);up();run(.3)
    run(1);r.append(S());r.append(S());r.append(S())
def yo(r):
    new(['kil','jole'],'yogur');x,y=at(0);dn(x,y)
    for i in range(50): mv(x+(i%16)*3-24,y+(i%11)*4-20)
    r.append(S());up();x,y=at(1);dn(x,y)
    for i in range(40): mv(x+(i%16)*4-30,y+(i%11)*4-20)
    r.append(S());up();run(.1);r.append(S());run(1);r.append(S())
def yi(r):
    new(['gazete'],'yirtma');x,y=at(0,.8,.4);dn(x,y)
    for i in range(6): mv(x+i*4,y)
    r.append(S())
    for i in range(20): mv(x+24+i*4,y)
    r.append(S());up();x,y=at(0,.2,.5) if J('W.ents.includes(ES[0])') else (260,250);dn(x,y)
    for i in range(24): mv(x-i*4,y-i)
    r.append(S());up();run(1.4);r.append(S())
def ig(r): new(['subalonu','plajtopu'],'igne');run(2);x,y=at(0);r.append(S());dn(x,y);up();run(.07);r.append(S());x,y=at(1);run(.5);x,y=at(1);dn(x,y);up();run(.5);r.append(S());run(2.4);r.append(S())
def pa(r):
    new(['patpat'],'el');x,y=at(0,.06,.3);dn(x,y)
    for i in range(16): mv(x+i*7,y+i*2)
    r.append(S());up();new(['rulo'],'el');x,y=at(0);dn(x,y)
    for i in range(16): mv(x-i*7,y-i*8)
    for i in range(5): mv(x-110+i*40,y-120+i*8)
    up();run(.4);r.append(S());run(1);r.append(S());new(['ucak'],'sapan');x,y=at(0);dn(x,y)
    for i in range(14): mv(x-i*8,y+i*3)
    up();run(.35);r.append(S())
def ka(r): new(['pinyata','karkure'],'cekic');r.append(S());new(['robot','topac','saat'],'cekic');r.append(S());run(1);r.append(S());new(['vantilator','kurmali'],'cekic');r.append(S())
for f in (a,s,t,bo,yo,yi,ig,pa,ka): row(f)
im=Image.new('RGB',(465*4,322*len(rows)))
for j,r in enumerate(rows):
    for i,q in enumerate(r): im.paste(q,(i*465,j*322))
im.save('/tmp/ar.png');print(e[:4]);b.close();p.stop()
