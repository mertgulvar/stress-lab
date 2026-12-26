"""Film şeridi: her oyuncağı hırpala, bekle, bak. serit.py oda|mini [tel] [id...]  (URL=... )
Saat elle ilerler: rAF ve performance.now sahte, 1 kare = 1/60 sn."""
import sys,io,os;sys.path.insert(0,'test')
from playwright.sync_api import sync_playwright
from lib import ARGS
from PIL import Image,ImageDraw,ImageFont
tel='tel' in sys.argv;A=[a for a in sys.argv[1:] if a!='tel'];oda=A[0];ids=A[1:];w,h=(390,844) if tel else (1240,620)
SAAT="""(()=>{let t=performance.now(),q=new Map(),n=0,el=false;const ger=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>{q.set(++n,f);return n};window.cancelAnimationFrame=i=>q.delete(i);performance.now=()=>t;
window.__kare=k=>{for(let i=0;i<k;i++){window.__atla=el&&!window.__ciz;t+=1000/60;const z=[...q.values()];q.clear();for(const f of z)f(t)}};window.__el=v=>{el=v};const s=()=>{if(!el)window.__kare(1);ger(s)};ger(s)})()"""
p=sync_playwright().start();b=p.chromium.launch(args=ARGS);c=b.new_context(viewport={'width':w,'height':h},locale='tr-TR',service_workers='block',**({'has_touch':True,'is_mobile':True} if tel else {}));c.add_init_script(SAAT);g=c.new_page();e=[]
g.on('console',lambda m:e.append(m.text[:200]) if m.type=='error' else None);g.on('pageerror',lambda x:e.append('PE '+str(x)[:300]))
U=os.environ.get('URL','http://127.0.0.1:5198/');g.goto(U+'#'+oda);g.wait_for_timeout(1500)
L=g.locator('.oyk' if oda=='mini' else '.kutucuk');adlar=[L.nth(i).inner_text().split('\n')[0] for i in range(L.count())]
W=300 if not tel else 170;H=W*h//w;F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',14);sat=[]
def k(n):g.evaluate('n=>__kare(n)',n)
def bir(ad,i):
    if oda=='mini':
        g.evaluate("location.hash='ana'");g.wait_for_timeout(250);g.evaluate("location.hash='mini'");g.wait_for_timeout(400)
    L.nth(i).click();g.wait_for_timeout(700);g.evaluate("(()=>{__el(true);const t=__oda.t,c=t.ciz;if(!(t.ic&&t.ic.bak&&'haz' in (t.ic.bak()||{})))t.ciz=(a,b)=>{if(!window.__atla)c.call(t,a,b)}})()");r=[]
    def cek(et):
        g.evaluate('window.__ciz=1;__kare(1);window.__ciz=0')
        im=Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=80))).resize((W,H));ImageDraw.Draw(im).text((4,H-19),et,fill='#fff',font=F,stroke_width=2,stroke_fill='#000');r.append(im)
    m=g.locator('.masa').bounding_box();P=lambda x,y:(m['x']+m['width']*x,m['y']+m['height']*y)
    k(90);cek(ad)
    for a,(x,y) in enumerate([(.5,.5),(.4,.4),(.6,.6),(.3,.6),(.7,.35),(.5,.75),(.2,.5),(.8,.55),(.5,.25),(.45,.55)]):g.mouse.move(*P(x,y));g.mouse.down();k(5);g.mouse.up();k(9)
    cek('10 dokunuş')
    for (x,y,X,Y) in [(.5,.6,.7,.25),(.3,.35,.75,.6),(.5,.8,.4,.2)]:
        g.mouse.move(*P(x,y));g.mouse.down();k(20)
        for s in range(12):g.mouse.move(*P(x+(X-x)*s/11,y+(Y-y)*s/11));k(2)
        g.mouse.up();k(25)
    cek('sürükle')
    g.mouse.move(*P(.5,.5));g.mouse.down();k(150);cek('basılı');g.mouse.up()
    d=g.evaluate("[...document.querySelectorAll('.altk button')].map(b=>b.innerText.trim())")
    n=0
    for j,t in enumerate(d):
        if not t or len(t)<2:continue
        for _ in range(8):g.evaluate("j=>document.querySelectorAll('.altk button')[j]?.click()",j);k(8)
        g.wait_for_timeout(30)
        if g.locator('.yz').count():g.keyboard.press('Escape');g.wait_for_timeout(60)
        if n<3:cek('8x '+t[:16]);n+=1
    k(330);cek('5 sn sonra')
    for a in range(40):
        x,y=.12+.76*((a*7)%11)/10,.12+.76*((a*5)%9)/8;g.mouse.move(*P(x,y));g.mouse.down();k(2);g.mouse.up();k(3)
    cek('40 dokunuş');k(540);cek('9 sn sonra');g.evaluate('__el(false)');return r
os.makedirs('/tmp/serit',exist_ok=True);no=0
def yaz():
    global sat,no
    if not sat:return
    n=max(len(r) for r in sat);im=Image.new('RGB',(n*(W+3),len(sat)*(H+3)))
    for y,r in enumerate(sat):
        for x,q in enumerate(r):im.paste(q,(x*(W+3),y*(H+3)))
    f=f"/tmp/serit/{oda}{'-tel' if tel else ''}-{no}.jpg";im.save(f,quality=85);print(f,flush=True);no+=1;sat=[]
for i,ad in enumerate(adlar):
    if ids and not any(q.lower() in ad.lower() for q in ids):continue
    ne=len(e)
    try:sat.append(bir(ad,i))
    except Exception as x:print('!!',ad,str(x)[:300],flush=True);g.evaluate('__el(false)')
    if len(e)>ne:print('KONSOL',ad,e[ne:][:3],flush=True)
    if len(sat)==6:yaz()
yaz();b.close();p.stop()
