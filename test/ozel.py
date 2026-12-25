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
# canavar atölyesi ve canavarlı oyunlar
DK=lambda:g.evaluate("[__oda.o.w,__oda.o.h]")
ac('ozel','Canavarını');yaz('Lakap','Bay Pazartesi');yaz('Ne deyip','Bu iş akşama biter mi?')
for b in ['Kıvırcık','Kemik','Pala','Gömlek']:bas(b)
g.wait_for_timeout(900);cek('atolye');bas('Rastgele');g.wait_for_timeout(500);R=g.evaluate("JSON.parse(localStorage['stresslab.v1']).ozel?.canavar");cek('rastgele');sonuc('canavar saklandı',bool(R) and R.get('ad')=='Bay Pazartesi',R)
ac('ozel','Yumrukla');g.wait_for_timeout(1300);X=m()
for a in ['Domates','Gıdıkla','Yumruk']:
    bas(a)
    if a=='Gıdıkla':
        g.mouse.move(*X(.42,.5));g.mouse.down()
        for i in range(14):g.mouse.move(*X(.42+.16*(i%2),.5+.01*i),steps=4)
        g.mouse.up()
    else:
        for i in range(3):g.mouse.click(*X(.46+.04*i,.55));g.wait_for_timeout(330)
cek('dov')
for i in range(26):
    g.mouse.click(*X(.47+.03*(i%3),.6));g.wait_for_timeout(170)
g.wait_for_timeout(1200);sonuc('canavar sustu',S('sustu')>=1,S('sustu'))
import math
ac('ozel','Dart');X=m()
for i in range(6):g.mouse.click(*X(.44+.024*i,.36+.03*(i%3)));g.wait_for_timeout(380)
cek('dart');sonuc('canavarlı dart',S('dart')>=5,S('dart'));bas('Dertlerim');yaz('Dertlerini','trafik, alarm, fatura, kira, patron maili');q=DK();rr=min(q[0]*.43,q[1]*.31);yy=.42 if tel else .38
for t in range(4):
    for k in range(5):
        a=k/5*6.283-1.571;g.mouse.click(*X(.5+math.cos(a)*rr*.6/q[0],yy+math.sin(a)*rr*.6/q[1]));g.wait_for_timeout(300)
g.wait_for_timeout(500);cek('dart2');sonuc('dertler düştü',S('dartbitti')>=1)
ac('ozel','Kum torbası');X=m()
for i in range(25):g.mouse.click(*X(.5+.06*((i%3)-1),.42));g.wait_for_timeout(60)
cek('torba')
ac('ozel','Suya');g.locator('canvas.tuval').focus()
for i in range(3):g.keyboard.press('Space');g.wait_for_timeout(700);cek('su') if i==0 else 0;g.wait_for_timeout(3300)
sonuc('suya düştü',S('islat')>=2,S('islat'))
ac('ozel','Sapanla');X=m();x0,y0=X(.4,.55);g.mouse.move(x0,y0);g.mouse.down();g.mouse.move(x0-110,y0+45,steps=6);cek('sapan');g.mouse.up();g.wait_for_timeout(1000);g.mouse.click(x0,y0);cek('ucus')
for _ in range(50):
    if S('mancinik'):break
    g.wait_for_timeout(500)
cek('indi');sonuc('sapan bitti',S('mancinik')>=1,g.locator('.olc').first.inner_text())
ac('ozel','Çıkanı');g.locator('canvas.tuval').focus()
for i in range(22):g.keyboard.press('Space');g.wait_for_timeout(330)
cek('cikan');sonuc('çıkanı vur',S('kostebek')>=5,S('kostebek'))
# sözler
ac('ozel','Sözünü');yaz('Sözü yaz','Olmaz öyle şey');g.wait_for_timeout(1300);cek('harf');g.locator('canvas.tuval').focus()
for i in range(26):g.keyboard.press('Space');g.wait_for_timeout(110)
cek('harf2');g.wait_for_timeout(1200);sonuc('harfler bitti',S('harf')>=12,S('harf'))
ac('ozel','Silindirle');yaz('Sözü yaz','Hemen yap');X=m();g.mouse.move(*X(.5,.5));g.mouse.down();g.wait_for_timeout(3500);cek('silindir')
for _ in range(30):
    if S('silindir')>=8:break
    g.wait_for_timeout(500)
g.wait_for_timeout(1500);cek('silindir2');g.mouse.up();sonuc('silindir ezdi',S('silindir')>=8,S('silindir'))
ac('ozel','Sifonu');yaz('Dertlerini','kira, trafik, sınav');g.wait_for_timeout(1000);bas('Sifonu çek');g.wait_for_timeout(1000);cek('sifon');g.wait_for_timeout(4500);cek('sifon2');sonuc('sifon',S('sifon')>=3,S('sifon'))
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
g.reload();g.wait_for_timeout(1500);ac('ozel','Yumrukla');g.wait_for_timeout(1500);g.locator('.altk button').filter(has_text='Ne deyip').click();sonuc('söz hatırlandı',g.locator('.yz input').input_value()=='Bu iş akşama biter mi?')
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
