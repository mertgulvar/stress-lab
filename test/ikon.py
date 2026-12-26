"""Raftaki küçük resimler: her oyuncağın gerçek görüntüsü. ikon.py [ad parçası...]"""
import sys,io,json,subprocess;sys.path.insert(0,'test')
from lib import page
from PIL import Image
import os;os.makedirs('public/ikon',exist_ok=True)
p,b,g,e=page(480,320,url='http://127.0.0.1:5199/lab2.html?o=liste.x')
ING=os.environ.get('DIL')=='en'
L=g.evaluate("import('/src/oda/liste.ts').then(m=>[...m.ODALAR.flatMap(o=>o.liste.map(t=>[o.id+'-'+t.id])),...m.OYUNLAR.map(o=>['mini-'+o.id])].flat())")
EY={'harf':'w,2600','silindir':'w,300;d,.5,.5;w,2600','sifon':'w,1800','karadelik':'w,700','carkifelek':'w,500','tahta2':'w,900','hiztopu2':'w,900','duvar2':'w,900','dart2':'w,500;c,.5,.3;w,600','manken':'w,900','torba':'w,900','hiztopu':'w,900','duvar':'w,1600','tahta':'w,700','dart':'w,300;c,.44,.3;w,500;c,.57,.55;w,400','sansur':'w,300;d,.12,.52;m,.85,.52,12;u','kumyazi':'w,300;a,yazi,Geçti;w,300','mektup':'w,500;c,.52,.72;w,2600','cizkir':'w,500;d,.38,.25;m,.62,.65,8;u;d,.62,.25;m,.38,.65,8;u;a,mod,kir;c,.5,.42;w,350;c,.42,.36;w,260','misir':'a,ates,1;k,3.3','damga':'w,700;c,.5,.42;w,700;c,.5,.68;w,600','golf':'k,.8;d,.5,.5;m,.4,.6,5','boru':'k,1.2','top':'d,.42,.5;k,.35','agli':'d,.42,.5;k,.6','boncuklu':'d,.5,.45;k,.3','hamur':'d,.42,.5;k,.5;u;k,.2;d,.5,.4;m,.7,.2;k,.2','corek':'d,.45,.5;k,.4','su':'d,.42,.5;k,.6;u;k,.1','jole':'d,.42,.5;k,.6;u;k,.12','mochi':'a,mod,cek;d,.5,.4;m,.74,.2;k,.3','unbalon':'a,mod,parmak;d,.5,.42;k,.6;u;k,.1','donut':'d,.42,.5;k,.3','bulut':'a,mod,parmak;d,.5,.42;k,.6','sunger':'d,.42,.5;k,.7','slime':'d,.65,.5;m,.8,.4,10;k,.3','miknatis':'d,.6,.5;m,.75,.35,10;k,.8','kinetik':'a,kalip,yildiz;d,.3,.5;u;a,kalip,kalp;d,.7,.5;u;a,alet,tirmik;d,.05,.92;m,.95,.9,20;u;k,.2','boncuk':'k,1.2','popit':'d,.35,.4;m,.65,.45,20;m,.4,.7,20;u;k,.3','tikirti':'d,.7,.5;k,.3','yay':'d,.5,.55;m,.7,.8,8;k,.2','lastik':'d,.2,.62;m,.07,.8,8;k,.1','jel':'d,.3,.5;m,.7,.35,20;w,200;m,.4,.8,20;w,500','boya':'d,.2,.3;m,.8,.35,20;u;d,.3,.8;m,.7,.2,20;u;d,.2,.6;m,.85,.7,20;u;d,.6,.9;m,.5,.1,20;u;w,300','sivi':'d,.5,.5;w,350','dalga':'d,.5,.5;w,350','renkli':'d,.5,.05;k,13','cizim':'d,.55,.5;m,.62,.3,20;m,.66,.55,20;m,.72,.4,20;u','bezelye':'d,.4,.5;k,.4','uckol':'k,.1','demet':'k,2.2','subalon':'d,.5,.45;w,30','sabun':'w,300','havai':'a,final,1;k,3.2','joletop':'k,1.2','hedef':'d,.5,.35;u;w,260','kopuk':'d,.4,.5;m,.65,.55,10;u;w,300','dev':'d,.5,.4;k,1','atis':'t;t;t;w,300','yirt':'d,.55,.08;m,.5,.6,25;w,60','gazete':'d,.55,.08;m,.5,.6,25;w,60','ogut':'d,.5,.2;m,.5,.45,10;k,1','yapis':'d,.6,.5;m,.5,.75,12;w,60','savur':'d,.35,.6;k,.6;m,.4,.4,3;u;d,.65,.6;k,.6;u;k,.22','ucak':'t;k,.9','karton':'k,1','nefes':'k,3','yildiz':'d,.3,.4;m,.7,.35,20;u','saat':'d,.5,.5;u;k,9','lav':'k,24','ruzgar':'k,1','cam':'k,9;d,.3,.5;m,.7,.55,20;u;w,300','yagmur':'k,1','birles':'t;k,.5;t;k,.5;t;k,.5;t;k,.5;t;k,.5;t;k,.5;t;k,.5;t;k,.8','diz':'k,.92;t;k,1.8;t;k,1.9;t;k,1.8;t;k,1.8;t;k,.3','esle':'k,1.2;d,.5,.5;u;w,120','meyve':'k,1.4;t;w,200','hafiza':'k,1;c,.3,.4;c,.6,.6;w,500','balonlar':'k,.6;d,.5,.5;u;w,120','seri':'k,.6','renkler':'k,1','malzeme':'k,1','kir':'w,2200','kutu':'w,2600','kule':'w,2600','dagin':'w,2600'}
YOL={'ozel-harf':'soz3.harf','ozel-silindir':'soz3.silindir','ozel-sifon':'soz4.sifon','ozel-karadelik':'soz4.karadelik','ozel-carkifelek':'soz4.carkifelek','ozel-tahta2':'salon2.tahta2','ozel-dart2':'salon2.dart2','ozel-hiztopu2':'salon.hiztopu2','ozel-duvar2':'salon.duvar2','ozel-manken':'salon.manken','ozel-torba':'salon.torba','ozel-hiztopu':'salon.hiztopu','ozel-duvar':'salon.duvar','ozel-tahta':'salon2.tahta','ozel-dart':'salon2.dart','ozel-sansur':'ozel4.sansur','ozel-kumyazi':'ozel5.kumyazi','ozel-mektup':'ozel2.mektup','ozel-cizkir':'ozel2.cizkir','patlat-misir':'yeni.misir','kagit-damga':'yeni.damga','mini-golf':'yeni.golf','mini-boru':'yeni.boru','mini-kutu':'oyun.dunya.kutu','mini-kir':'oyun.dunya.kir','mini-kule':'oyun.dunya.kule','mini-dagin':'oyun.dunya.dagin','mini-renkler':'oyun.ayir.renk','mini-malzeme':'oyun.ayir.malzeme','mini-tugla':'oyun.tuglalar','mini-basket':'kagit.atis','mini-popit':'iki.popit.mini','mini-slime':'slime.slime.hedef','mincik-slime':'slime.slime.slime','mincik-miknatis':'slime.slime.miknatis','mincik-kinetik':'kum.kinetik','mincik-popit':'iki.popit.','patlat-popit':'iki.popit.','mincik-tikirti':'mekanik.tikirti','mincik-kup':'mekanik.kup','mincik-sonsuz':'mekanik.sonsuz','mincik-jel':'su.su.jel','mincik-boya':'su.su.boya','mincik-sivi':'su.su.dalga','sakin-dalga':'su.su.dalga','mincik-renkli':'kum.tane.renkli','sakin-saat':'kum.tane.saat','patlat-balon':'patlat.balon.serbest','patlat-demet':'patlat.balon.demet','patlat-patpat':'iki.patpat','kagit-yirt':'kagit.yirt.','kagit-gazete':'kagit.yirt.gazete','sakin-deniz':'sakin.golge.deniz','sakin-somine':'sakin.golge.somine','sakin-renk':'sakin.golge.renk'}
IKI='boncuk yay lastik cizim bezelye'.split()
def yol(k):
    if k in YOL:return YOL[k]
    r,t=k.split('-',1)
    if r=='mincik':return 'iki.'+t if t in IKI else 'sik.sik.'+t
    if r=='cark':return 'cark.cark.'+t
    if r=='mini':return 'oyun.'+t
    return r+'.'+t
b.close();p.stop();S=sys.argv[1:];env=dict(os.environ)
for k in L:
    if S and not any(x in k for x in S):continue
    t=k.split('-',1)[1];ey=EY.get(t,'w,300')
    if k=='mini-basket':ey='t;k,.5'
    if k=='mini-slime':ey='k,.5'
    if k=='mini-tugla':ey='k,2'
    if k=='patlat-balon':ey='k,1.5;d,.5,.4;u;w,70'
    if k.startswith('cark'):ey='k,.1'
    EN1={'Pazartesi':'Monday','Olmaz':'No way','Geçti':'It passed','Dün söylediklerin aklımdan çıkmadı. Bunu burada bırakıyorum.':'What you said yesterday stayed with me. I am leaving it here.'}
    ce=lambda t:(lambda q:[q:=q.replace(a,b) for a,b in EN1.items()][-1])(t) if ING else t
    r=subprocess.run(['python3','test/gor.py',yol(k),'/tmp/ik.png',ce('w,300;'+ey+';w,120;s'),'480','320',ce(json.dumps({'yazi':'Dün söylediklerin aklımdan çıkmadı. Bunu burada bırakıyorum.'} if k=='ozel-mektup' else {'yazi':'Pazartesi'} if k in('ozel-manken','ozel-torba') else {'yazi':'Olmaz'} if k in('ozel-harf','ozel-silindir') else {'zorluk':0} if k.startswith('mini') else {'hedef':'pota'} if k=='kagit-atis' else {'bicim':'kalp'} if k=='patlat-popit' else {},ensure_ascii=False))],capture_output=True,text=True)
    if not os.path.exists('/tmp/ik.png') or 'hata []' not in r.stdout: print(k,r.stdout[-200:],r.stderr[-300:]);
    try: os.makedirs('public/ikon/en',exist_ok=True);Image.open('/tmp/ik.png').convert('RGB').resize((240,160),Image.LANCZOS).save(f"public/ikon/{'en/' if ING else ''}{k}.webp",quality=80);os.remove('/tmp/ik.png')
    except Exception as x: print(k,x)
print(len(L),'tamam')
