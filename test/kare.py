"""Kareyi tam anında yakala: kare.py modul.fn out.jpg 'sn:eylem;...' w h ayar-json. eylem: b,x,y (bas) | f (kare al) | w (yalnız ilerle)"""
import sys,io,json,base64,urllib.parse;sys.path.insert(0,'test')
from lib import page
from PIL import Image
o,out,ey=sys.argv[1:4];w,h=(int(sys.argv[4]),int(sys.argv[5])) if len(sys.argv)>5 else (760,560);a=sys.argv[6] if len(sys.argv)>6 else '{}'
p,b,g,e=page(w,h,url=f'http://127.0.0.1:5199/lab2.html?o={o}&a={urllib.parse.quote(a)}')
for _ in range(100):
    if g.evaluate("!!(window.kol&&kol.current)"):break
    g.wait_for_timeout(100)
g.wait_for_timeout(900);im=[]
r=g.evaluate("""([ey,w,h])=>{window.requestAnimationFrame=()=>0;const t=kol.current.t,H=t.hz||120,out=[];const c=document.querySelector('canvas');for(const s of ey.split(';')){const [sn,q]=s.split(':'),[k,x,y]=q.split(',');for(let i=0;i<Math.round(+sn*H);i++)t.step(1/H);const P={id:1,x:+x*w,y:+y*h,x0:+x*w,y0:+y*h,vx:0,vy:0,d:0,t:0,yol:0};if(k==='b'){t.bas(P);t.birak&&t.birak(P)}if(k==='d')t.bas(P);if(k==='u')t.birak(P);if(k==='f'){t.ciz(1,1/60);out.push(c.toDataURL('image/jpeg',.92))}}return out}""",[ey,w,h])
im=[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB').resize((w,h)) for x in r]
print('hata',e[:4]);n=len(im);s=Image.new('RGB',(w*n,h))
for i,x in enumerate(im): s.paste(x,(i*w,0))
s.save(out,quality=90);b.close();p.stop()
