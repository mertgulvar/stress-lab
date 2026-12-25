"""Yayın sürümünde gerçek tıklamalarla: 13 araç, arama, rastgele, öneri."""
import sys,random;sys.path.insert(0,'test')
from lib import page
tel='tel' in sys.argv;kw=dict(device_scale_factor=2,has_touch=True,is_mobile=True) if tel else {}
p,b,g,e=page(*((390,844) if tel else (1360,800)),url='http://127.0.0.1:4173/',**kw);random.seed(3)
g.wait_for_timeout(1500)
son=[]
for i in range(8):
    g.evaluate("location.hash='ana'");g.wait_for_timeout(500);g.click('.yazi .oner');g.wait_for_timeout(1700);son.append(g.evaluate("(document.querySelector('.soz,.ipu')||document.querySelector('.oda p')).textContent"))
print('öneriler',len(set(son)),'/',len(son))
g.evaluate("location.hash='yikim'");g.wait_for_timeout(2200);c=g.locator('.sahne').bounding_box()
for t in range(13):
    g.locator('.araclar button').nth(t).click();
    g.locator('.cam.ust-sag button:visible, .dugme-s button:visible').nth(0).click();g.wait_for_timeout(700)
    q=g.evaluate("()=>{const w=__lab,i=w.items().filter(e=>!e.broken).pop();return i?w.toS(i.body.position.x,i.body.position.y):null}")
    if q:
        x,y=c['x']+q[0],c['y']+q[1];g.mouse.move(x,y);g.mouse.down()
        for k in range(10): g.mouse.move(x-k*6,y+k*2);g.wait_for_timeout(16)
        g.wait_for_timeout(250);g.mouse.up()
    g.wait_for_timeout(200)
print(g.evaluate("()=>({arac:__lab.tool,esya:__lab.items().length,parca:__lab.pieces().length,tasan:document.documentElement.scrollWidth-innerWidth,kucuk:[...document.querySelectorAll('button,input,a')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.width<43.5||r.height<43.5)&&b.type!='checkbox'}).map(b=>b.className+'|'+(b.getAttribute('aria-label')||b.textContent).slice(0,20)+' '+Math.round(b.getBoundingClientRect().width)+'x'+Math.round(b.getBoundingClientRect().height))})"));print('hata',e[:5]);g.screenshot(path='/tmp/oy'+('t' if tel else 'm')+'.jpg',type='jpeg');b.close();p.stop()
