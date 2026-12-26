"""Gerçek arayüzde bütün odalar, oyuncaklar, düğmeler ve oyunlar. gez.py [tel] [oda...]"""
import sys,io,json,time,os;sys.path.insert(0,'test')
from lib import page
from PIL import Image,ImageStat,ImageChops
tel='tel' in sys.argv;S=[a for a in sys.argv[1:] if a!='tel'];w,h=(390,844) if tel else (1280,800)
import os
p,b,g,e=page(w,h,url=os.environ.get('URL','http://127.0.0.1:5199/'),**({'has_touch':True,'is_mobile':True} if tel else {}))
g.wait_for_timeout(1500);rap=[];sorun=[]
os.makedirs('/tmp/gez',exist_ok=True);no=[0]
def cek(sakla=''):
    b=g.screenshot(type='jpeg',quality=80);im=Image.open(io.BytesIO(b))
    if sakla:no[0]+=1;im.resize((300,300*h//w)).save(f"/tmp/gez/{'t' if tel else 'm'}-{sakla.split('/')[0]}-{no[0]:02d}.jpg",quality=85)
    return im.convert('L').resize((130,130*h//w))
def salla():
    if not g.locator('.masa').count(): print('MASA YOK',g.evaluate('location.hash+document.body.innerText.slice(0,200)'),e[-3:],flush=True);return
    m=g.locator('.masa').bounding_box()
    if not m:return
    X=lambda x:m['x']+m['width']*x;Y=lambda y:m['y']+m['height']*y
    g.mouse.move(X(.5),Y(.45));g.mouse.down();g.wait_for_timeout(120);g.mouse.move(X(.68),Y(.3),steps=5);g.mouse.up();g.mouse.click(X(.35),Y(.5));g.mouse.click(X(.6),Y(.6))
def bak(ad,once):
    s=cek();sd=ImageStat.Stat(s).stddev[0];df=ImageStat.Stat(ImageChops.difference(once,s)).mean[0]
    ov=g.evaluate("document.documentElement.scrollWidth-innerWidth");hata=g.locator('.hata').count()
    kucuk=g.evaluate("[...document.querySelectorAll('button,summary')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.width<43.5||r.height<43.5)}).length")
    r=dict(ad=ad,cesit=round(sd,1),degisim=round(df,2),tasma=ov,kucuk=kucuk,konsol=len(e));rap.append(r)
    if sd<4 or df<.05 or ov>0 or hata or kucuk or len(e)>bak.n: sorun.append(r|{'mesaj':e[bak.n:][:2]});print('!!',sorun[-1],flush=True);bak.n=len(e)
bak.n=0
for oda in ['ozel','cark','patlat','kagit','sakin']:
    if S and oda not in S:continue
    g.evaluate("k=>{location.hash=k}",oda);g.wait_for_timeout(1300);n=g.locator('.kutucuk').count()
    for i in range(n):
        k=g.locator('.kutucuk').nth(i);k.click();g.wait_for_timeout(500);ad=oda+'/'+k.inner_text();once=cek(oda);salla()
        d=g.locator('.altk button');m=d.count()
        for j in range(m):
            try:
                q=g.evaluate("j=>{const b=document.querySelectorAll('.altk button')[j];if(!b)return'yok';b.scrollIntoView({block:'nearest',inline:'center'});const r=b.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!b.contains(t))return'ustu kapali '+(t&&t.className);b.click();return''}",j)
                g.wait_for_timeout(40)
                if q and q!='yok':raise Exception(q)
            except Exception as x: sorun.append({'ad':ad,'dugme':j,'x':str(x)[:160]});print('!!',sorun[-1],flush=True)
            if g.locator('.yz input,.yz textarea').count(): g.locator('.yz input,.yz textarea').fill('Bugün yeter');g.locator('.yz button').click()
        salla();g.wait_for_timeout(350);cek(oda+'/s');bak(ad+f' ({m} düğme)',once)
for sy in('mini','yaris'):
    if S and sy not in S:continue
    g.evaluate("location.hash='"+sy+"'");g.wait_for_timeout(900);n=g.locator('.oyk').count()
    for i in range(n):
        k=g.locator('.oyk').nth(i);ad=sy+'/'+k.locator('b').inner_text();print(ad,flush=True);k.click();g.wait_for_timeout(500);g.locator('.tan .ana-dug').count() and g.locator('.tan .ana-dug').click();g.wait_for_timeout(700);once=cek(sy);salla();g.wait_for_timeout(500);salla()
        z=g.locator('.oy-b .uclu button')
        for j in range(z.count()):z.nth(j).click()
        g.wait_for_timeout(500);bak(ad+f' ({z.count()} zorluk)',once);g.locator('.oy-b button').first.click();g.wait_for_timeout(350)
        if not g.locator('.oyk').count(): print('GERİ DÖNMEDİ',ad);g.evaluate("location.hash='ana'");g.wait_for_timeout(500);g.evaluate("location.hash='"+sy+"'");g.wait_for_timeout(700)
json.dump(rap,open(f'/tmp/gez-{"tel" if tel else "mas"}{"-".join(S)}.json','w'),ensure_ascii=False)
print(len(rap),'ekran',len(sorun),'sorun',e[:6]);b.close();p.stop()
