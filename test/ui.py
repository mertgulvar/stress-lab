import sys,time;sys.path.insert(0,'test')
from lib import page
ph='tel' in sys.argv
kw=dict(device_scale_factor=2,has_touch=True,is_mobile=True) if ph else {}
p,b,g,e=page(*( (390,844) if ph else (1360,800)),url='about:blank',**kw)
n=[0]
def S(t): g.screenshot(path=f'/tmp/u{n[0]}.jpg',type='jpeg',quality=80);n[0]+=1
g.goto('http://127.0.0.1:4173/',wait_until='commit');g.wait_for_selector('.ilk',timeout=5000);S('ilk')
g.wait_for_function('window.__lab&&__lab.ents.length');S('v0');g.wait_for_timeout(350);S('v1');g.wait_for_timeout(1500);S('v2')
g.evaluate("document.querySelector('.odalar').scrollIntoView()");g.wait_for_timeout(900);S('kart')
g.evaluate("scrollTo(0,0)");g.wait_for_timeout(200)
g.click('.ana-dug',no_wait_after=True);g.wait_for_timeout(120);S('gec');g.wait_for_timeout(250);S('gec2');g.wait_for_timeout(2500);S('oda')
print(g.evaluate('''()=>({fps:__lab.fps,q:__lab.q,ents:__lab.ents.map(e=>e.def.id),over:document.documentElement.scrollWidth-innerWidth,alan:document.querySelector('.alan').getBoundingClientRect().height/innerHeight})'''))
print(e[:6]);b.close();p.stop()
