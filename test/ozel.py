"""Sana Özel ve yeni oyunları gerçekten sonuna kadar oyna. ozel.py [tel]"""
import sys;sys.path.insert(0,'test')
from lib import page
import os
from PIL import Image
tel='tel' in sys.argv;w,h=(390,844) if tel else (1280,800)
p,b,g,e=page(w,h,url=os.environ.get('URL','http://127.0.0.1:5199/'),**({'has_touch':True,'is_mobile':True} if tel else {}))
g.wait_for_timeout(1500);no=[0]
def cek(a):no[0]+=1;g.screenshot(path=f"/tmp/oz{'t' if tel else 'm'}{no[0]:02d}.jpg",type='jpeg',quality=80)
def ac(oda,ad):
    g.evaluate("k=>{location.hash='ana'}",0);g.wait_for_timeout(500);g.evaluate("k=>{location.hash=k}",oda);g.wait_for_timeout(1100)
    g.locator('.oyk,.kutucuk').filter(has_text=ad).first.click();g.wait_for_timeout(1100)
def m():
    q=g.locator('.masa canvas.tuval').bounding_box();return lambda x,y:(q['x']+q['width']*x,q['y']+q['height']*y)
def yaz(dug,metin):
    g.locator('.altk button').filter(has_text=dug).click();g.locator('.yz input,.yz textarea').fill(metin);g.locator('.yz button').click();g.wait_for_timeout(300)
def bas(t):g.evaluate("t=>{[...document.querySelectorAll('.altk button,.oy-a button')].find(b=>b.innerText.trim()===t).click()}",t);g.wait_for_timeout(150)
S=lambda k:g.evaluate("k=>JSON.parse(localStorage['stresslab.v1']||'{}').sayac?.[k]??0",k)
def sonuc(ad,ok,*x):print(('OK  ' if ok else '!!  ')+ad,*x,flush=True)
# dövüş salonu
DK=lambda:g.evaluate("[__oda.o.w,__oda.o.h]")
import math
ac('ozel','Antrenman');yaz('Üstüne yaz','Pazartesi sabahı');X=m();n0=S('yumruk')
for i in range(12):g.mouse.click(*X(.46+.04*(i%3),.4+.05*(i%4)));g.wait_for_timeout(260)
cek('manken');sonuc('mankene vuruldu',S('yumruk')-n0>=8,S('yumruk')-n0);bas('Üstüne yaz') if False else None
R=g.evaluate("JSON.parse(localStorage['stresslab.v1']).ozel?.manken");sonuc('yazı saklandı',bool(R) and R.get('yazi')=='Pazartesi sabahı',R)
ac('ozel','Kum torbası');yaz('Üstüne yaz','Bitmeyen işler');X=m();n0=S('yumruk')
for i in range(20):g.mouse.click(*X(.5+.05*((i%3)-1),.45));g.wait_for_timeout(200)
cek('torba');sonuc('torbaya vuruldu',S('yumruk')-n0>=14,S('yumruk')-n0)
ac('ozel','Tahta kır');yaz('Tahtaya yaz','Son teslim');X=m()
g.mouse.move(*X(.5,.4));g.mouse.down();g.wait_for_timeout(60);g.mouse.up();g.wait_for_timeout(1500);a=S('tahtakir');cek('tahta1');sonuc('hafif vuruş az kırar',1<=a<=2,a)
g.mouse.down();g.wait_for_timeout(3600);cek('guc');g.mouse.up();g.wait_for_timeout(1200);cek('tahta2');sonuc('tam güç hepsini kırar',S('tahtakir')==5,S('tahtakir'));g.wait_for_timeout(3500);cek('tahta3')
ac('ozel','Hız topu');g.locator('canvas.tuval').focus()
for i in range(12):g.keyboard.press('Space');g.wait_for_timeout(330)
cek('hiztopu');sonuc('hız topu',S('hiztopu')>=11,S('hiztopu'))
ac('ozel','Işıklı duvar');g.locator('canvas.tuval').focus()
for i in range(16):g.keyboard.press('Space');g.wait_for_timeout(900)
cek('duvar');sonuc('ışıklı duvar',S('isikduvar')>=2,S('isikduvar'))
ac('ozel','Dart');yaz('Dertlerini','trafik, alarm, fatura, kira, sınav');q=DK();X=m();cek('dart')
P=lambda x,y:g.evaluate("([x,y])=>{const c=document.querySelector('.masa canvas.tuval');return [x,y]}",[x,y])
k=max(1,.8/(q[0]/q[1]));bir=q[1]/(2*3.91*k*math.tan(math.radians(16.5)));ka=.34 if tel else .2
for t in range(4):
    for i in range(5):
        a=i/5*6.283-1.571;g.mouse.click(*X(.5+math.cos(a)*.55*bir/q[0],.5+(-ka*bir+math.sin(a)*.55*bir)/q[1]));g.wait_for_timeout(330)
g.wait_for_timeout(500);cek('dart2');sonuc('dertler düştü',S('dartbitti')>=1,S('dart'))
# sözler
ac('ozel','Sözünü');yaz('Sözü yaz','Olmaz öyle şey');g.wait_for_timeout(1300);cek('harf');g.locator('canvas.tuval').focus()
for i in range(60):
    if S('harf')>=12:break
    g.keyboard.press('Space');g.wait_for_timeout(300)
cek('harf2');g.wait_for_timeout(1200);sonuc('harfler bitti',S('harf')>=12,S('harf'))
ac('ozel','Silindirle');yaz('Sözü yaz','Hemen yap');X=m();g.mouse.move(*X(.5,.5));g.mouse.down();g.wait_for_timeout(3500);cek('silindir')
for _ in range(120):
    if S('silindir')>=8:break
    g.wait_for_timeout(500)
g.wait_for_timeout(1500);cek('silindir2');g.mouse.up();sonuc('silindir ezdi',S('silindir')>=8,S('silindir'))
ac('ozel','Sifonu');yaz('Dertlerini','kira, trafik, sınav');g.wait_for_timeout(1000);bas('Sifonu çek');g.wait_for_timeout(1000);cek('sifon');[g.wait_for_timeout(500) for _ in range(50) if S('sifon')<3];cek('sifon2');sonuc('sifon',S('sifon')>=3,S('sifon'))
ac('ozel','Kara delik');yaz('Dertlerini','kira, trafik, sınav, gürültü');bas('Hepsini yut');g.wait_for_timeout(900);cek('delik');g.wait_for_timeout(3000);cek('delik2');sonuc('kara delik',S('karadelik')>=4,S('karadelik'))
ac('ozel','Mesajı');yaz('Mesajı yaz','Neden cevap vermedin bana hemen dön');X=m()
for y in range(20,84,3):
    g.mouse.move(*X(.03,y/100));g.mouse.down();g.mouse.move(*X(.97,y/100),steps=16);g.mouse.up()
g.wait_for_timeout(500);cek('karala');sonuc('karalandı',S('sansur')>=1);sonuc('mesaj kaydedilmedi','cevap vermedin' not in g.evaluate("localStorage['stresslab.v1']"));bas('Saçmalat');g.mouse.click(*X(.3,.45));g.mouse.click(*X(.5,.5));g.wait_for_timeout(500);cek('sacma')
for d in ['Yak','Uçur','Toz et']:
    ac('ozel','Gitmeyen');o=S('mektup');yaz('Yaz','Dün söylediklerin aklımdan çıkmadı.\nSesimi çıkarmadım ama kırıldım.');bas(d);bas('Hepsi gitsin')
    for _ in range(40):
        if S('mektup')>o:break
        g.wait_for_timeout(500)
    sonuc('mektup '+d,S('mektup')>o)
g.wait_for_timeout(400);sonuc('mektup kaydedilmedi','kırıldım' not in g.evaluate("localStorage['stresslab.v1']"))
ac('ozel','Çiz ve');X=m();g.mouse.move(*X(.4,.35));g.mouse.down();g.mouse.move(*X(.6,.55),steps=8);g.mouse.up();bas('Kır')
for i in range(40):
    if S('cizkir'):break
    g.mouse.click(*X(.36+.28*((i*7)%10)/10,.25+.42*((i*3)%7)/7));g.wait_for_timeout(140)
g.wait_for_timeout(2500);sonuc('çiz ve kır',S('cizkir')>=1)
ac('ozel','Kuma');X=m();yaz('Yazdır','Geçti');g.wait_for_timeout(300);cek('kum');bas('Dalga gelsin');g.wait_for_timeout(6500);cek('kum2');sonuc('dalga sildi',S('kumyazi')>=1);g.mouse.move(*X(.3,.5));g.mouse.down();g.mouse.move(*X(.7,.6),steps=20);g.mouse.up();cek('kum3')
ac('ozel','Karar');yaz('Seçeneklerini','uyu, film izle, yürü, çay koy');bas('Çevir')
for _ in range(40):
    if S('karar'):break
    g.wait_for_timeout(500)
g.wait_for_timeout(500);cek('karar');sonuc('karar verdi',S('karar')>=1)
# fotoğraf: bir kez aç, hepsinde görünsün
im=Image.new('RGB',(900,1200));px=im.load()
for y in range(1200):
    for x in range(900):px[x,y]=(40+y//8,120,220-y//8) if (x//90+y//90)%2 else (240,200,120)
im.save('/tmp/foto.jpg');ac('ozel','yapbozu');g.locator('.dosya input').set_input_files('/tmp/foto.jpg');g.wait_for_timeout(1200);bas('Az');g.wait_for_timeout(500);cek('yapboz')
P=g.evaluate("()=>1");n=0
bas('Orta')
for ad in ['Buğulu','Kar küresi','Kaleydoskop','Göl']:
    ac('ozel',ad);X=m();g.wait_for_timeout(700);sonuc(ad+' fotoğrafı hatırlıyor','değiştir' in g.locator('.dosya').inner_text())
    g.mouse.move(*X(.2,.35));g.mouse.down();g.mouse.move(*X(.8,.45),steps=14);g.mouse.move(*X(.3,.6),steps=14);g.mouse.up();g.wait_for_timeout(300);cek(ad)
open('/tmp/bozuk.jpg','w').write('resim degil');g.locator('.dosya input').set_input_files('/tmp/bozuk.jpg');g.wait_for_timeout(600);sonuc('bozuk dosya uyarısı','Açılamadı' in g.locator('.dosya').inner_text())
sonuc('fotoğraf kaydedilmedi',len(g.evaluate("localStorage['stresslab.v1']"))<9000,len(g.evaluate("localStorage['stresslab.v1']")))
g.reload();g.wait_for_timeout(1500);ac('ozel','Antrenman');g.wait_for_timeout(1500);g.locator('.altk button').filter(has_text='Üstüne yaz').click();sonuc('yazı hatırlandı',g.locator('.yz input').input_value()=='Pazartesi sabahı')
if 'hepsi' not in sys.argv:
    print('konsol',len(e),e[:5]);p.stop();sys.exit()
# yeni oyuncaklar
ac('patlat','Patlamış');bas('Ocağı yak');g.wait_for_timeout(4200);cek('misir');g.wait_for_timeout(5000);cek('misir2');sonuc('mısır',S('misir')>25,S('misir'),'ateş kapandı' if g.locator('.altk [aria-pressed=false]').count() else 'ateş açık')
ac('kagit','Damgala');X=m()
for i in range(9):g.mouse.click(*X(.42+.06*(i%3),.4+.08*(i%3)));g.wait_for_timeout(520)
cek('damga');sonuc('damga',S('damga')>=8,S('damga'))
ac('mini','Mini golf');X=m();g.mouse.click(*X(.5,.5))
for i in range(60):
    g.mouse.move(*X(.5,.4));g.mouse.down();a=i*.37;g.mouse.move(*X(.5+.12*math.sin(a*2),.4+.16),steps=3);g.mouse.up();g.wait_for_timeout(420)
    if i==3:cek('golf')
    if S('delik'):break
cek('golf2');sonuc('golf delik',S('delik')>=1,i)
ac('mini','Boruları');X=m();cek('boru')
for i in range(30):g.mouse.click(*X(.15+.7*((i*3)%8)/8,.25+.6*((i*5)%7)/7))
g.wait_for_timeout(400);cek('boru2')
ac('mini','Sırayla');cek('sira')
print('konsol',len(e),e[:5]);b.close();p.stop()
