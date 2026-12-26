"""Kural testi: kural.py [oyun,oyun] [kim=iyi,kotu,bos] [L=1,5,10] [tekrar=1] [pc]  Her oyun: iyi oynayan geçer mi, kötü oynayan yanar mı, sonsuza kadar sürer mi?"""
import sys;sys.path.insert(0,'test')
from lib import page
A=[a for a in sys.argv[1:]];K=dict(a.split('=') for a in A if '=' in a);ad=[a for a in A if '=' not in a and a!='pc'];w,h=(900,620) if 'pc' in A else (390,640)
HEP='balonlar birles sirala kutu esle kir golf meyve kule diz boru tugla seri hafiza tahta dart hiztopu duvar atis pota kutukule'.split()
YAR='bardak takip farkli kactane saniye refleks sira renk sayilar olcu ip golge kasa'.split()
ids=YAR if ad==['yaris'] else ad[0].split(',') if ad else HEP;kim=K.get('kim','iyi,kotu').split(',');Ls=[int(x) for x in K.get('L','1,7,13,20').split(',')];n=int(K.get('tekrar','1'))
p,b,g,e=page(w,h,url='http://127.0.0.1:5199/lab2.html?o=oyun.diz');g.wait_for_timeout(1200);g.evaluate("()=>{window.requestAnimationFrame=()=>0}")
s=open('test/kural.js').read();g.add_script_tag(type='module',content=s);[g.wait_for_timeout(100) for _ in range(100) if not g.evaluate('!!window.kos')];kotu=0
for i in ids:
    for k in kim:
        for L in Ls:
            r=[g.evaluate('a=>kos(...a)',[i,(K['duzen'] if 'duzen' in K else L),k,100+q*7+L,w,h,float(K.get('sn','400'))]) for q in range(n)];gec=sum(x['sonuc']=='gecti' for x in r);bit=sum(x['sonuc']=='BİTMEDİ' for x in r);iyi=(True if 'duzen' in K else gec>0 if k=='iyi' else gec<n) and not (bit and k!='bos')
            kotu+=not iyi;print('OK ' if iyi else '!! ',f'{i:9s} {k:4s} L{L!s:<2} geçti {gec}/{n}',' | '.join(f"{x['sonuc'][:5]} {x['toplam'] if 'duzen' in K else str(x['puan'])+'/'+str(x['hedef'])} {x['T']}sn"+(f" can{x['can']}" if x['can']>=0 else '')+(f" hak{x['hak']}" if x['hak']>=0 else '')+(f" kalan{x['kalan']}" if x['kalan']>0 else '')+(' '+x['neden'] if x['neden'] else '') for x in r[:4]),flush=True)
print('SORUN',kotu,'konsol',len(e),e[:4]);b.close();p.stop()
