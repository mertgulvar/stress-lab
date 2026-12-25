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
# canavar
ac('ozel','Sinir');yaz('Ne deyip','Bu iş akşama biter mi?');yaz('Adını','Pazartesi');g.wait_for_timeout(1300);cek('canavar');X=m()
for a in ['Domates','Gıdıkla','Yumruk']:
    bas(a)
    if a=='Gıdıkla':
        g.mouse.move(*X(.42,.5));g.mouse.down()
        for i in range(14):g.mouse.move(*X(.42+.16*(i%2),.5+.01*i),steps=4)
        cek('gidik');g.mouse.up()
    else:
        for i in range(3):g.mouse.click(*X(.46+.04*i,.55));g.wait_for_timeout(330)
        cek(a)
bas('Ağzını bantla');g.wait_for_timeout(900);cek('bant');bas('Ağzını bantla')
for i in range(26):
    g.mouse.click(*X(.47+.03*(i%3),.6));g.wait_for_timeout(170)
g.wait_for_timeout(1200);cek('sustu');sonuc('canavar sustu',S('sustu')>=1,S('sustu'))
# torba
ac('ozel','Kum torbası');yaz('Üstüne','Bitmeyen işler');X=m()
for i in range(110):
    g.mouse.click(*X(.5+.06*((i%3)-1),.42));g.wait_for_timeout(60)
    if i==20:cek('torba')
cek('torba2');sonuc('torba yumruk',S('yumruk')>=70,S('yumruk'))
# dart
ac('ozel','Dart');yaz('Dertlerini','trafik, alarm, fatura, kira, patron maili');X=m();cek('dart')
import math
for t in range(5):
    for k in range(5):
        a=k/5*6.283-1.571;q=g.evaluate("[__oda.o.w,__oda.o.h]");R=min(q[0]*.43,q[1]*.33)
        g.mouse.click(*X(.5+math.cos(a)*R*.6/q[0],.43+math.sin(a)*R*.6/q[1]));g.wait_for_timeout(300)
    if t==1:
        cek('dart2');g.mouse.move(*X(.5,.86));g.mouse.down();g.mouse.move(*X(.51,.6),steps=4);g.mouse.up();g.wait_for_timeout(500)
g.wait_for_timeout(500);cek('dart3');sonuc('dart bitti',S('dartbitti')>=1,S('dart'),S('dartbitti'))
# mektup
for d in ['Yak','Uçur','Toz et']:
    ac('ozel','Gitmeyen');yaz('Yaz','Dün söylediklerin aklımdan çıkmadı.\nSesimi çıkarmadım ama kırıldım.');bas(d);bas('Hepsi gitsin');g.wait_for_timeout(1300);cek(d);o=S('mektup')
    for _ in range(24):
        if S('mektup')>o:break
        g.wait_for_timeout(500)
    sonuc('mektup '+d,S('mektup')>=o and S('mektup')>0,S('mektup'))
g.wait_for_timeout(400);sonuc('mektup kaydedilmedi','kırıldım' not in g.evaluate("localStorage['stresslab.v1']"))
# çiz ve kır
ac('ozel','Çiz ve');X=m();g.mouse.move(*X(.4,.35));g.mouse.down();g.mouse.move(*X(.6,.55),steps=8);g.mouse.up();bas('Kır')
for i in range(40):
    g.mouse.click(*X(.36+.28*((i*7)%10)/10,.25+.42*((i*3)%7)/7));g.wait_for_timeout(140)
    if i==6:cek('kir')
g.wait_for_timeout(2500);cek('kir2');sonuc('çiz ve kır bitti',S('cizkir')>=1)
# fotoğraf
im=Image.new('RGB',(900,1400));px=im.load()
for y in range(1400):
    for x in range(0,900):px[x,y]=(40+y//8,120,220-y//8) if (x//90+y//90)%2 else (240,200,120)
im.save('/tmp/foto.jpg');ac('ozel','Kendi');g.locator('.dosya input').set_input_files('/tmp/foto.jpg');g.wait_for_timeout(2200);cek('foto');bas('Yağmur');g.wait_for_timeout(1500);cek('foto2')
open('/tmp/bozuk.jpg','w').write('resim degil');g.locator('.dosya input').set_input_files('/tmp/bozuk.jpg');g.wait_for_timeout(600);sonuc('bozuk dosya uyarısı','açılamadı' in g.locator('.dosya').inner_text())
# kalıcılık
g.reload();g.wait_for_timeout(1500);ac('ozel','Sinir');g.wait_for_timeout(1500);g.locator('.altk button').filter(has_text='Ne deyip').click();sonuc('canavarın sözü hatırlandı',g.locator('.yz input').input_value()=='Bu iş akşama biter mi?')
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
