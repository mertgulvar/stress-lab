"""Eşyaya yazı ve video kaydı: gerçek düğmelerle."""
import sys,io,base64;sys.path.insert(0,'test')
from lib import page
tel='tel' in sys.argv;w,h=(390,844) if tel else (1280,800);n='t' if tel else 'm'
p,b,g,e=page(w,h,url='http://127.0.0.1:5199/#yikim',**({'has_touch':True,'is_mobile':True} if tel else {}));g.wait_for_timeout(5000)
g.evaluate("()=>{const o=URL.createObjectURL;URL.createObjectURL=b=>{window.__b=b;return o.call(URL,b)}}")
g.locator('.ust-sag button[aria-label="Eşyanın üstüne yaz"]' if tel else '.dugme-s button[aria-label="Eşyanın üstüne yaz"]').click();g.wait_for_timeout(500);g.screenshot(path=f'/tmp/k-{n}0.jpg',type='jpeg')
g.locator('.ustyaz input[maxlength]').fill('Pazartesi toplantısı');g.locator('.ustyaz button[aria-pressed]').click();g.wait_for_timeout(700);g.screenshot(path=f'/tmp/k-{n}1.jpg',type='jpeg')
k=('.ust-sag ' if tel else '.dugme-s ')+'.kyt';g.locator(k).click();g.wait_for_timeout(600)
q=g.evaluate("()=>{const w=__lab,e=w.items()[0],r=w.cv.getBoundingClientRect(),s=w.toS(e.body.position.x,e.body.position.y);return[s[0]+r.left,s[1]+r.top]}")
for i in range(3):g.mouse.move(*q);g.mouse.down();g.wait_for_timeout(700);g.mouse.up();g.wait_for_timeout(500);i==1 and g.screenshot(path=f'/tmp/k-{n}2.jpg',type='jpeg')
g.locator(k).click();g.locator('.onz video').wait_for(timeout=8000);g.wait_for_timeout(1200);g.screenshot(path=f'/tmp/k-{n}3.jpg',type='jpeg')
d=g.evaluate("async()=>{const b=window.__b,a=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return[b.type,btoa(s)]}")
open(f'/tmp/k-{n}.'+('mp4' if 'mp4' in d[0] else 'webm'),'wb').write(base64.b64decode(d[1]));print(d[0],len(d[1])//1365,'KB',e[:5]);b.close();p.stop()
