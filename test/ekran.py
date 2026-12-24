"""ekran.py gen yuk cikti yol [yol...]  -> her yolun gorüntüsü. yol: hash ya da hash+js"""
import sys;sys.path.insert(0,'test')
from lib import page
w,h,c=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
p,b,g,e=page(w,h,url='http://127.0.0.1:5199/',**({'has_touch':True,'is_mobile':True} if w<700 else {}))
g.wait_for_timeout(1500)
for i,y in enumerate(sys.argv[4:]):
    k,_,js=y.partition('+');g.evaluate("k=>{location.hash=k}",k);g.wait_for_timeout(2200)
    if js:g.evaluate(js);g.wait_for_timeout(900)
    ov=g.evaluate("[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('button,input,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.width<43.5||r.height<43.5)&&e.type!='range'&&e.type!='checkbox'}).map(e=>(e.className+'|'+(e.ariaLabel||e.textContent)).slice(0,40)).slice(0,6)]")
    g.screenshot(path=f'{c}{i}.jpg',type='jpeg',quality=80);print(i,y[:30],ov)
print('hata',e[:8]);b.close();p.stop()
