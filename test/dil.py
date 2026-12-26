"""İngilizce arayüzü baştan sona gez: kalan Türkçe metin, taşan/kırpılan yazı, konsol hatası. dil.py [tel]"""
import sys,os,re;sys.path.insert(0,'test')
from lib import page
tel='tel' in sys.argv;w,h=(390,844) if tel else (1280,800);U=os.environ.get('URL','http://127.0.0.1:4173/')
p,b,g,e=page(w,h,url=U,locale='en-US',**({'has_touch':True,'is_mobile':True} if tel else {}))
T=set()
for f in('en-1','en-2','en-3'):
    for l in open(f'dil/{f}.txt'):
        if ' ¦ ' in l:
            a,c=l.rstrip('\n').split(' ¦ ',1);a=re.sub(r'^(birim|[a-z0-9]+\.tsx?):','',a).strip()
            if a!=c.strip():T.add(a)
    
EN={l.rstrip('\n').split(' ¦ ',1)[1].strip() for f in('en-1','en-2','en-3') for l in open(f'dil/{f}.txt') if ' ¦ ' in l}
T-=EN;bad={};kes={};os.makedirs('/tmp/dil',exist_ok=True)
JS="""()=>{const o=[],k=[];const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const n=w.currentNode,s=n.data.trim(),p=n.parentElement;if(!s||/SCRIPT|STYLE/.test(p.tagName)||p.closest('[lang=tr]'))continue;o.push(s);const r=p.getBoundingClientRect();if(r.width&&p.scrollWidth>p.clientWidth+1&&getComputedStyle(p).overflowX!='visible'&&getComputedStyle(p).display!='inline'&&!p.closest('.altk,.raf'))k.push(s+' ['+p.className+' '+p.scrollWidth+'>'+p.clientWidth+']')}
for(const x of document.querySelectorAll('[aria-label],[title],[placeholder],[alt]'))if(!x.closest('[lang=tr]'))for(const a of['aria-label','title','placeholder','alt']){const v=x.getAttribute(a);if(v)o.push(v)}
if(document.documentElement.scrollWidth>innerWidth)k.push('SAYFA TASIYOR '+document.documentElement.scrollWidth);return[o,k]}"""
TRK=re.compile('[çğışöüÇĞİŞÖÜâ]')
def bak(yer,cek=None):
    o,k=g.evaluate(JS)
    for s in o:
        if (TRK.search(s) or s in T) and s not in bad:bad[s]=yer
    for s in k:kes.setdefault(s,yer)
    if cek:g.screenshot(path=f"/tmp/dil/{'t' if tel else 'm'}-{cek}.jpg",type='jpeg',quality=78)
g.wait_for_timeout(2200);print('lang',g.evaluate('document.documentElement.lang+" "+globalThis.__EN+" "+document.title'));bak('ana','ana')
for y in(800,1600,2400,3400):g.evaluate('y=>scrollTo(0,y)',y);g.wait_for_timeout(250);bak('ana',f'ana{y}')
for y in['yikim','favoriler','ozet','ayarlar','mini']:
    g.evaluate('k=>{location.hash=k}',y);g.wait_for_timeout(1700);bak(y,y)
g.evaluate("location.hash='ana'");g.wait_for_timeout(500);g.locator('.mzk').click();g.wait_for_timeout(300);bak('muzik','muzik');g.keyboard.press('Escape');g.locator('.dahad button').first.evaluate('b=>b.click()');g.wait_for_timeout(300);bak('daha','daha');g.keyboard.press('Escape')
for y in['ozel','cark','patlat','kagit','sakin']:
    g.evaluate('k=>{location.hash=k}',y);g.wait_for_timeout(1300);n=g.locator('.kutucuk').count()
    for i in range(n):
        g.locator('.kutucuk').nth(i).evaluate('b=>b.click()');g.wait_for_timeout(650);bak(f'{y}/{i}',f'{y}-{i:02d}')
        m=g.locator('.altk button').count()
        for j in range(m):
            g.evaluate("j=>document.querySelectorAll('.altk button')[j]?.click()",j);g.wait_for_timeout(60)
            if g.locator('.yz').count():bak(f'{y}/{i}/yaz');g.evaluate("()=>{const i=document.querySelector('.yz input,.yz textarea');i.focus()}");g.locator('.yz input,.yz textarea').fill('Enough, today');g.locator('.yz button').first.click();g.wait_for_timeout(80)
        bak(f'{y}/{i}*')
for sy in('mini','yaris'):
    g.evaluate("k=>{location.hash=k}",sy);g.wait_for_timeout(900);bak(sy,sy);n=g.locator('.oyk').count();print(sy,n)
    for i in range(n):
        g.evaluate("()=>{location.hash='ana'}");g.wait_for_timeout(250);g.evaluate("k=>{location.hash=k}",sy);g.wait_for_timeout(600);g.locator('.oyk').nth(i).evaluate('b=>b.click()');g.wait_for_timeout(700);bak(f'{sy}/{i}',f'{sy}-{i:02d}')
        if g.locator('.tan .ana-dug').count():g.locator('.tan .ana-dug').evaluate('b=>b.click()');g.wait_for_timeout(900);bak(f'{sy}/{i}*',f'{sy}-{i:02d}b')
g.evaluate("()=>{location.hash='ana'}");g.wait_for_timeout(300);g.evaluate("()=>{location.hash='yaris'}");g.wait_for_timeout(700);g.locator('.kupk').evaluate('b=>b.click()');g.wait_for_timeout(900);bak('kupa','kupa')
g.evaluate("location.hash='yikim'");g.wait_for_timeout(1200)
for i in range(g.locator('summary').count()):g.locator('summary').nth(i).evaluate('b=>b.click()');g.wait_for_timeout(200);bak('yikim+')
print('TÜRKÇE KALAN',len(bad));[print('  ',v,'|',k[:110]) for k,v in bad.items()];print('KIRPILAN',len(kes));[print('  ',v,'|',k[:130]) for k,v in kes.items()];print('konsol',len(e),e[:5]);b.close();p.stop()
