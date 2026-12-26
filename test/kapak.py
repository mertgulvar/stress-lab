"""Paylaşım görselleri (1200x630) ve uygulama simgeleri. kapak.py"""
import sys;sys.path.insert(0,'test')
from lib import page
import base64
f=lambda p:base64.b64encode(open(p,'rb').read()).decode()
A=f('node_modules/@fontsource-variable/anybody/files/anybody-latin-standard-normal.woff2');AX=f('node_modules/@fontsource-variable/anybody/files/anybody-latin-ext-standard-normal.woff2')
for dil,loc,alt in(('tr','tr-TR','100 eşya, 81 oyuncak, 18 mini oyun'),('en','en-US','100 items, 81 toys, 18 mini games')):
    p,b,g,e=page(1200,796,url='http://127.0.0.1:5199/?dil='+dil,locale=loc);g.wait_for_timeout(1500)
    g.evaluate("""alt=>{document.querySelectorAll('main button').forEach(b=>b.style.visibility='hidden');const H=document.querySelector('h1');H.style.cssText+=';max-width:none;font-size:80px';H.nextElementSibling&&(H.nextElementSibling.style.cssText+=';max-width:none;white-space:nowrap');const d=document.createElement('div');d.style.cssText='position:fixed;left:60px;top:616px;z-index:60;color:#fff;font:900 38px "Anybody Variable";letter-spacing:-.01em;display:flex;align-items:baseline;gap:5px';d.innerHTML='STRESS LAB<i style="width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffb067,#ff7a12 55%,#c94f00)"></i>';document.body.append(d)}""",alt)
    print(dil,g.evaluate("(()=>{const c=document.querySelector('canvas').getBoundingClientRect(),t=document.querySelector('h1').getBoundingClientRect();return[c.top,c.bottom,t.top,t.bottom]})()"),e[:2])
    g.screenshot(path=f'/tmp/kapak-{dil}.png',clip=dict(x=0,y=62,width=1200,height=630));b.close();p.stop()
