"""Yarışma raf resimleri: yarisikon.py [ad...]"""
import sys,io,os,json,urllib.parse;sys.path.insert(0,'test')
from playwright.sync_api import sync_playwright
from lib import ARGS
from PIL import Image
R={'bardak':(2,.95),'takip':(9,1.2),'refleks':(1,1.8),'renk':(1,.4),'kasa':(1,.35),'saniye':(1,'c,1.3'),'olcu':(2,'.1,k,.6'),'sira':(8,.85),'sayilar':(6,.9),'kactane':(9,.7),'farkli':(4,.8),'ip':(5,.3),'golge':(3,.5)}
p=sync_playwright().start();b=p.chromium.launch(args=ARGS)
for ad in sys.argv[1:] or R:
    L,an=R[ad]
    for en in ([0,1] if ad=='renk' else [0]):
        c=b.new_context(viewport={'width':780,'height':520});g=c.new_page();d='yaris3' if ad in('bardak','takip') else 'yaris'
        # tekrar aynı resim çıksın: rastgelelik sabit
        g.add_init_script("Date.now=()=>1700000000000;Math.random=()=>.37")
        g.goto(f"http://127.0.0.1:5199/lab2.html?kapak=1&o={d}.{ad}&a={urllib.parse.quote(json.dumps({'bolum':L}))}{'&dil=en' if en else ''}");g.wait_for_function("window.kol&&kol.current",timeout=30000);g.wait_for_timeout(600)
        g.evaluate("(()=>{const t=kol.current.t;t.__s=t.step.bind(t);t.step=()=>{}})()")
        for k in str(an).split(','):
            if k=='c':g.mouse.click(390,260)
            elif k=='k':g.mouse.move(250,265);g.mouse.down();g.mouse.move(540,300,steps=5);g.mouse.up()
            else:g.evaluate("s=>{const t=kol.current.t;for(let i=0;i<s*120;i++)t.__s(1/120)}",float(k))
        g.wait_for_timeout(200);im=Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((480,320),Image.LANCZOS);os.makedirs('public/ikon/en',exist_ok=True);im.save(f"public/ikon/{'en/' if en else ''}yaris-{ad}.webp",quality=80);c.close()
b.close();p.stop()
