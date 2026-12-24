import sys;sys.path.insert(0,'test')
from lib import page
tel='tel' in sys.argv; kw=dict(device_scale_factor=2,has_touch=True,is_mobile=True) if tel else {}
p,b,g,e=page(*((390,844) if tel else (1360,800)),url='http://127.0.0.1:4173/#yikim',**kw)
g.wait_for_function('window.__lab&&__lab.items().length>0',timeout=20000);g.wait_for_timeout(1500)
c=g.locator('.sahne').bounding_box()
def at(i=0): return g.evaluate('i=>{const w=__lab,e=w.items()[i];const s=w.toS(e.body.position.x,e.body.position.y-20);return s}',i)
x,y=at();g.mouse.move(c['x']+x,c['y']+y);g.mouse.down();g.mouse.up();g.wait_for_timeout(700)
g.screenshot(path='/tmp/o0.jpg',type='jpeg');
if tel:
    g.click('.dolap-ac');g.wait_for_timeout(500);g.screenshot(path='/tmp/o1.jpg',type='jpeg');g.fill('#esya-ara','sunger');g.wait_for_timeout(200);print(g.locator('.esya').count());g.click('.esya');
else:
    g.fill('#esya-ara','domat');print(g.locator('.esya').count());g.click('.esya');g.fill('#esya-ara','');g.wait_for_timeout(300);g.click('.esya:has-text("sandalye")');g.wait_for_timeout(1400);g.click('.araclar button:nth-child(3)');x,y=at(1);g.mouse.move(c['x']+x,c['y']+y);g.mouse.down();g.mouse.up();g.wait_for_timeout(500);g.screenshot(path='/tmp/o1.jpg',type='jpeg')
g.wait_for_timeout(900);g.evaluate("document.documentElement.dataset.x=1");g.screenshot(path='/tmp/o2.jpg',type='jpeg')
g.evaluate("location.hash='ayarlar'");g.wait_for_timeout(900);g.screenshot(path='/tmp/o3.jpg',type='jpeg')
g.click('button[role=radio]:has-text("Aydınlık")');g.evaluate("location.hash='ana'");g.wait_for_timeout(2600);g.screenshot(path='/tmp/o4.jpg',type='jpeg')
g.evaluate("location.hash='yikim'");g.wait_for_timeout(2300);g.screenshot(path='/tmp/o5.jpg',type='jpeg');print(e[:5]);b.close();p.stop()
