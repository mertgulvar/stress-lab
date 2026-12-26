"""Biten oyuncak kendiliğinden yenileniyor mu? Hepsini sonuna kadar bitirir, dokunmadan bekler."""
import sys;sys.path.insert(0,'test');SEC=sys.argv[1:];sys.argv=['x','ozel'];src=open('test/serit.py').read().split("L=g.locator(")[0];import os
os.environ.setdefault('URL','http://127.0.0.1:5197/');exec(src)
def k(n):g.evaluate('n=>__kare(n)',n)
def cek():
    g.evaluate('window.__ciz=1;__kare(1);window.__ciz=0');return Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=80))).resize((620,310))
def ac(oda,ad):
    g.evaluate('__el(false)');g.evaluate("k=>{location.hash=k}",oda);g.wait_for_timeout(900);g.locator('.kutucuk').filter(has_text=ad).first.click();g.wait_for_timeout(900)
    g.evaluate("(()=>{__el(true);const t=__oda.t,c=t.ciz;t.ciz=(a,b)=>{if(!window.__atla)c.call(t,a,b)}})()");k(150);m=g.locator('.masa canvas.tuval').bounding_box();return lambda x,y:(m['x']+m['width']*x,m['y']+m['height']*y)
def dug(t):g.evaluate("t=>[...document.querySelectorAll('.altk button')].find(b=>b.innerText.trim()===t).click()",t);g.wait_for_timeout(60)
def izgara(X,n=1,bekle=4):
    for _ in range(n):
        for y in range(9):
            for x in range(17):g.mouse.move(*X(.1+x*.05,.14+y*.085));g.mouse.down();k(1);g.mouse.up();k(bekle)
Sy=lambda:g.evaluate("[...document.querySelectorAll('.ust .cam,.bilgi,.masa .cam')].map(e=>e.innerText.replace(/\\n/g,' ')).join(' | ').slice(0,150)")
R=[]
def bit(ad,sn=6):
    k(30);a=cek();s=Sy();k(int(sn*60));b=cek();R.append((ad,a,b));print(ad,'\n   bitti :',s,'\n   sonra :',Sy(),flush=True)
def dene(ad,f):
    if SEC and not any(x in ad for x in SEC):return
    try:f()
    except Exception as x:print('!!',ad,str(x)[:200],flush=True)
def f1():
    X=ac('ozel','Sözünü kır')
    for _ in range(60):g.evaluate("__oda.t.tus(' ',true)");k(16)
    # 21 harf x 2 vuruş; son harften sonra dokunma
    bit('sözünü kır')
def f2():
    X=ac('ozel','Silindirle');g.mouse.move(*X(.5,.5));g.mouse.down()
    for _ in range(80):
        k(30)
        if 'Dümdüz' in Sy() or g.locator('.ipu').filter(has_text='Dümdüz').count():break
    g.mouse.up();bit('silindir',7)
def f3():
    X=ac('ozel','Sifonu')
    dug('Sifonu çek');k(330);bit('sifon',7)
def f4():
    ac('ozel','Kara delik');dug('Hepsini yut')
    for _ in range(10):k(20);g.wait_for_timeout(200)
    k(60);bit('kara delik',7)
def f5():
    X=ac('ozel','Mesajı');dug('Saçmalat');k(20);izgara(X,1,1);bit('mesaj',7)
def f6():
    X=ac('ozel','Çiz ve');dug('Kır')
    for _ in range(6):izgara(X,1,2)
    bit('çiz ve kır',7)
def f7():
    X=ac('ozel','Dart kapışması')
    for i in range(3):
        g.mouse.click(*X(.5,.45));k(3)
        if i==1:dug('Dertleri yazın');g.locator('.yz input,.yz textarea').fill('a,b,c,d');g.locator('.yz button').click();k(5)
    for i in range(24):g.mouse.move(*X(.5,.4));g.mouse.down();k(2);g.mouse.up();k(70)
    bit('dart kapışması',1)
for a,f in [('sözünü',f1),('silindir',f2),('sifon',f3),('kara',f4),('mesaj',f5),('çiz',f6),('dart',f7)]:dene(a,f)
im=Image.new('RGB',(1246*2,313*((len(R)+1)//2)))
for i,(ad,a,b) in enumerate(R):im.paste(a,(i%2*1246,i//2*313));im.paste(b,(i%2*1246+622,i//2*313))
im.save('/tmp/yenile.jpg',quality=85);print(e)
