"""Yeni odaların hepsi arasında 5 dakika gezer: bellek, düğüm, bağlam ve hata. URL=... verilebilir"""
import sys,os,random,time;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(900,640,url=os.environ.get('URL','http://127.0.0.1:4173/'));random.seed(5);g.wait_for_timeout(1500)
g.evaluate("location.hash='ozel'");g.wait_for_timeout(1200);t0=time.time();S=float(sys.argv[1]) if len(sys.argv)>1 else 300;say=0;son=0;O=['ozel','cark','patlat','kagit','sakin','mini','yaris']
def bak():
    g.evaluate("window.gc&&gc()");g.wait_for_timeout(100);print(round(time.time()-t0),'sn  geçiş',say,g.evaluate("[Math.round(performance.memory.usedJSHeapSize/1e6)+' MB',document.querySelectorAll('*').length+' düğüm',document.querySelectorAll('canvas').length+' tuval']"),'hata',len(e),flush=True)
bak()
while time.time()-t0<S:
    o=random.choice(O);g.evaluate("k=>{location.hash=k}",o);g.wait_for_timeout(500)
    for _ in range(3):
        k=g.locator('.oyk' if o in('mini','yaris') else '.kutucuk');n=k.count()
        if not n:break
        k.nth(random.randrange(n)).evaluate("e=>e.click()");g.wait_for_timeout(500);say+=1
        if g.locator('.tan .ana-dug').count():g.locator('.tan .ana-dug').evaluate('e=>e.click()');g.wait_for_timeout(300)
        m=g.locator('.masa').bounding_box()
        for _ in range(4):
            x=lambda:m['x']+m['width']*random.uniform(.2,.8);y=lambda:m['y']+m['height']*random.uniform(.25,.75)
            g.mouse.move(x(),y());g.mouse.down();g.mouse.move(x(),y(),steps=6);g.wait_for_timeout(120);g.mouse.up()
        if o in('mini','yaris') and g.locator('.oy-b button').count():g.locator('.oy-b button').first.evaluate("e=>e.click()");g.wait_for_timeout(200)
    if time.time()-son>50:son=time.time();bak()
bak();print(e[:5]);b.close();p.stop()
