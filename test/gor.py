"""Tek oyuncağı aç, eylemleri yap, kareleri yan yana koy. gor.py dosya.ad[.arg] cikti 'eylemler' [w h] [ayar-json]"""
import sys,io,urllib.parse;sys.path.insert(0,'test')
from lib import page
from PIL import Image
o,out,ey=sys.argv[1:4];w,h=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (760,560);a=sys.argv[6] if len(sys.argv)>6 else '{}'
p,b,g,e=page(w,h,url=f'http://127.0.0.1:5199/lab2.html?o={o}{'&dil=en' if __import__('os').environ.get('DIL')=='en' else ''}&a={urllib.parse.quote(a)}')
for _ in range(60):
    if g.evaluate("!!(window.kol&&kol.current)"):break
    g.wait_for_timeout(100)
g.wait_for_timeout(500);im=[]
for k in ey.split(';'):
    q=k.split(',')
    if q[0]=='s': im.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
    elif q[0]=='w': g.wait_for_timeout(int(q[1]))
    elif q[0]=='d': g.mouse.move(float(q[1])*w,float(q[2])*h);g.mouse.down()
    elif q[0]=='m': g.mouse.move(float(q[1])*w,float(q[2])*h,steps=int(q[3]) if len(q)>3 else 6)
    elif q[0]=='u': g.mouse.up()
    elif q[0]=='c': g.mouse.click(float(q[1])*w,float(q[2])*h)
    elif q[0]=='a': g.evaluate("([i,v])=>kol.current.t.ayar(i,v)",[q[1],q[2]])
    elif q[0]=='k': print('ms/adım',g.evaluate("s=>{const t=kol.current.t,h=t.hz||120,n=Math.round(s*h);const a=performance.now();for(let i=0;i<n;i++)t.step(1/h);return +((performance.now()-a)/n).toFixed(2)}",float(q[1])));g.wait_for_timeout(260)
    elif q[0]=='y': g.evaluate("([i,n,d])=>{const t=kol.current.t,h=t.hz||120;for(let k=0;k<n;k++){t.ayar(i);for(let q=0;q<d*h;q++)t.step(1/h)}}",[q[1],int(q[2]),float(q[3])]);g.wait_for_timeout(260)
    elif q[0]=='t': g.evaluate("kol.current.t.tus(' ',true)")
    elif q[0]=='j': print(g.evaluate(k[2:]))
print('fps',g.evaluate("kol.current&&Math.round(kol.current.o.fps)"),'hata',e[:4])
n=len(im);s=Image.new('RGB',(w*n,h))
for i,x in enumerate(im): s.paste(x,(i*w,0))
if n*w>2000: s=s.resize((2000,int(h*2000/(n*w))))
s.save(out,quality=88);b.close();p.stop()
