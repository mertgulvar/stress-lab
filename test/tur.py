"""Oyun ekranlarını çeker ve taşma/çakışma arar. tur.py [tel]"""
import sys,os;sys.path.insert(0,'test')
from lib import page
from PIL import Image
tel='tel' in sys.argv;en='en' in sys.argv;w,h=(390,844) if tel else (1280,800);U=os.environ.get('URL','http://127.0.0.1:5199/')
p,b,g,e=page(w,h,url=U,locale='en-US' if en else 'tr-TR',**({'has_touch':True,'is_mobile':True} if tel else {}))
g.wait_for_timeout(1500);im=[]
if en:g.evaluate("localStorage['stresslab.dil']='en'")
if 'rekor' in sys.argv:g.add_init_script("if(!localStorage.tur){localStorage.tur=1;localStorage['stresslab.v1']=JSON.stringify({giris:3,duzen:'rekor',rekor:{'mini/birles':412,'mini/diz':31}})}");g.reload();g.wait_for_timeout(1500)
K=os.environ.get('K','').split(',') if os.environ.get('K') else None
L=[('mini',i) for i in range(14) if 'mini' in sys.argv or len([a for a in sys.argv[1:] if a not in('tel','en','rekor')])==0]+[('ozel',a) for a in ('hiztopu','duvar','tahta','dart')]+[('kagit','atis')]
CAK="""()=>{const q=[...document.querySelectorAll('.masa .ustk>*,.masa .ust-ipu,.masa .dip>*,.oy-b>*')].map(e=>[e.className+' '+e.innerText.slice(0,18).replace(/\\n/g,' '),e.getBoundingClientRect(),e]).filter(q=>q[1].width);const r=[];for(let i=0;i<q.length;i++){const a=q[i][1];if(a.left<-1||a.right>innerWidth+1&&!q[i][2].closest('.altk,.dip'))r.push('TAŞTI '+q[i][0]);for(let j=i+1;j<q.length;j++){const c=q[j][1];if(q[i][2].contains(q[j][2]))continue;if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>2&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>2)r.push(q[i][0]+' × '+q[j][0])}}for(const e of document.querySelectorAll('.bsec button,.sonuc button,.duzen button')){const a=e.getBoundingClientRect();if(a.width<43.5||a.height<43.5)r.push('KÜÇÜK '+e.className)}return r}"""
def cek(a):g.screenshot(path='/tmp/_t.jpg',type='jpeg',quality=82);im.append(Image.open('/tmp/_t.jpg').copy())
for k,i in [q for q in L if not K or str(q[1]) in K]:
    g.evaluate("location.hash='ana'");g.wait_for_timeout(350);g.evaluate("k=>{location.hash=k}",k);g.wait_for_timeout(800)
    if k=='mini':
        if i==0:cek('liste')
        q=g.locator('.oyk').nth(i);ad=q.locator('b').inner_text();q.click()
    else:
        q=g.locator(f'.kutucuk:has(img[src*="{k}-{i}.webp"])');ad=q.inner_text();q.click()
    g.wait_for_timeout(1700);c=g.evaluate(CAK);cek(ad);print('!!' if c else 'OK',ad,c,flush=True)
g.evaluate("__oda.t.B.yan('Kap taştı')") ;g.wait_for_timeout(1500);print('yandı',g.evaluate(CAK));cek('y')
g.locator('.sonuc .ana-dug').click();g.wait_for_timeout(600);g.evaluate("__oda.t.B.rekor?(__oda.t.B.arti(3),__oda.t.B.yan('Kap taştı')):__oda.t.B.olc(__oda.t.B.hedef)");g.wait_for_timeout(1800);cek('g');g.locator('.sonuc .ana-dug').click();g.wait_for_timeout(900);print('bölüm',g.evaluate("[__oda.t.B.L,JSON.parse(localStorage['stresslab.v1']).bolum]"))
s=.5 if tel else .42;W,H=int(w*s),int(h*s);N=9 if tel else 4
for n in range(0,len(im),N*(2 if tel else 3)):
    z=im[n:n+N*(2 if tel else 3)];r=-(-len(z)//N);o=Image.new('RGB',(W*N,H*r))
    for j,x in enumerate(z):o.paste(x.resize((W,H)),(j%N*W,j//N*H))
    o.save(f"/tmp/tur{'t' if tel else 'm'}{n//(N*(2 if tel else 3))}.jpg",quality=86)
print('konsol',len(e),e[:4]);b.close();p.stop()
