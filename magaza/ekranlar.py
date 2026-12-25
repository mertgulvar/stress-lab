"""Mağaza görselleri: 1320x2868, hepsi oyunun gerçek ekranından. Dev sunucusu 5199'da açık olmalı."""
import sys,io,base64,glob
from playwright.sync_api import sync_playwright
from PIL import Image
U='http://127.0.0.1:5199/';S=[
 ('yikim','Kır, dağıt, rahatla','100 eşya, 12 araç','#e65300','#fff'),
 ('yaz','Derdini yaz, üstüne vur','İstersen videosunu çek, paylaş','#22252d','#fff'),
 ('mincik','Sık, yoğur, çekiştir','28 mıncıklama oyuncağı','#5a2bc4','#fff'),
 ('patlat','Patlat, konfeti yağsın','Balon, köpük, havai fişek','#1650d8','#fff'),
 ('kagit','Buruştur, basket at','Çöp kovası ya da pota','#e3c48c','#2b1f0a'),
 ('sakin','Nefes al, yavaşla','Sakin sahneler ve 10 müzik','#0a5557','#fff'),
 ('mini','18 mini oyun','Kaybetmek yok, süre baskısı yok','#12307e','#fff')]
K=sys.argv[1:]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=b.new_context(viewport={'width':440,'height':860},device_scale_factor=3,has_touch=True,is_mobile=True,locale='tr-TR');g=c.new_page();g.set_default_timeout(60000)
    f=b.new_context(viewport={'width':440,'height':956},device_scale_factor=3).new_page()
    w=g.wait_for_timeout
    def git(h):g.goto(U+'?t='+h+'#'+h);w(4500)
    def masa(x,y):
        m=g.locator('.masa').bounding_box();return m['x']+m['width']*x,m['y']+m['height']*y
    def vur(n=1,ms=650):
        for _ in range(n):
            q=g.evaluate("()=>{const w=__lab,e=w.items()[0];if(!e)return null;const r=w.cv.getBoundingClientRect(),s=w.toS(e.body.position.x,e.body.position.y);return[s[0]+r.left,s[1]+r.top]}")
            if not q:return
            g.mouse.move(*q);g.mouse.down();w(ms);g.mouse.up();w(120)
    def yaz(t):
        g.locator('.ust-sag [aria-label="Eşyanın üstüne yaz"]').click();g.locator('.ustyaz input[maxlength]').fill(t);g.locator('.ustyaz [aria-pressed]').click();w(500)
    for i,(k,a,alt,r,y) in enumerate(S,1):
        if K and k not in K:continue
        if k=='yikim':
            git('yikim');g.evaluate("()=>{const w=__lab;w.clear()}");w(1200)
            g.evaluate("()=>{const w=__lab;import('/src/catalog/items.ts').then(m=>{w.spawn(m.BYID.get('klavye'));})}");w(1800);vur(4,700);w(300)
            g.evaluate("()=>{const w=__lab;import('/src/catalog/items.ts').then(m=>{w.spawn(m.BYID.get('tabak'))})}");w(1500);vur(3,700)
        if k=='yaz':git('yikim');yaz('Pazartesi toplantısı');vur(1,120);w(700)
        if k=='mincik':
            git('mincik');g.locator('.kutucuk',has_text='Slime').first.click();w(6500);g.mouse.move(*masa(.5,.5));g.mouse.down();g.mouse.move(*masa(.72,.28),steps=14);w(500)
        if k=='patlat':
            git('patlat');g.evaluate("()=>{const o=__oda.t;o.ayar('kalabalik',1);o.ayar('sayi',1)}");g.locator('.altk input[type=range]').evaluate("e=>{const f=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;f.call(e,e.max);e.dispatchEvent(new Event('input',{bubbles:true}))}");w(6000);
            for q in((.3,.4),(.62,.33)):g.mouse.click(*masa(*q));w(60)
            w(240)
        if k=='kagit':
            git('kagit');g.locator('.altk button',has_text='Basket potası').click();g.locator('.altk button',has_text='Hazır top').click();w(1200)
            for v in(-900,-1000,-950,-1100,-1000):
                g.evaluate("v=>{const t=__oda.t,m=__oda.o,p={id:9,x:m.w/2,y:m.h*.45,px:0,py:0,x0:m.w/2,y0:m.h*.7,vx:0,vy:v,t:performance.now(),fare:false};t.bas({...p,y:p.y0});t.birak(p)}",v);w(2300 if v!=-1000 else 1900)
            g.evaluate("()=>{const t=__oda.t,m=__oda.o,p={id:9,x:m.w/2,y:m.h*.45,px:0,py:0,x0:m.w/2,y0:m.h*.7,vx:0,vy:-1000,t:performance.now(),fare:false};t.bas({...p,y:p.y0});t.birak(p)}");w(420)
        if k=='sakin':git('sakin');g.locator('.kutucuk',has_text='Deniz').click();w(6500)
        if k=='mini':git('mini');w(1500)
        im=g.screenshot(type='jpeg',quality=94)
        if k in('mincik',):g.mouse.up()
        u=base64.b64encode(im).decode();ft=lambda n:base64.b64encode(open(glob.glob(f'node_modules/@fontsource-variable/{n}')[0],'rb').read()).decode()
        f.set_content(f"""<style>@font-face{{font-family:A;src:url(data:font/woff2;base64,{ft('anybody/files/anybody-latin-ext-standard-normal.woff2')});font-weight:100 900;font-stretch:50% 150%;unicode-range:U+0100-02BA}}@font-face{{font-family:A;src:url(data:font/woff2;base64,{ft('anybody/files/anybody-latin-standard-normal.woff2')});font-weight:100 900;font-stretch:50% 150%;unicode-range:U+0000-00FF,U+0131}}
@font-face{{font-family:O;src:url(data:font/woff2;base64,{ft('onest/files/onest-latin-ext-wght-normal.woff2')});font-weight:100 900;unicode-range:U+0100-02BA}}@font-face{{font-family:O;src:url(data:font/woff2;base64,{ft('onest/files/onest-latin-wght-normal.woff2')});font-weight:100 900;unicode-range:U+0000-00FF,U+0131}}
body{{margin:0;height:956px;overflow:hidden;background:{r};color:{y};text-align:center}}h1{{font:900 40px/1.02 A;letter-spacing:-.01em;margin:44px 20px 0;height:82px;display:grid;place-items:center;text-wrap:balance}}p{{font:600 19px O;margin:12px 0 0;opacity:.92}}img{{display:block;width:372px;margin:26px auto 0;border-radius:40px;box-shadow:0 0 0 7px #0c0d10,0 22px 50px rgba(0,0,0,.45)}}</style><h1>{a}</h1><p>{alt}</p><img src='data:image/jpeg;base64,{u}'>""")
        f.evaluate("document.fonts.ready");f.wait_for_timeout(500);x=Image.open(io.BytesIO(f.screenshot())).convert('RGB');assert x.size==(1320,2868);x.save(f'magaza/ekran/{i}-{k}.jpg',quality=93,subsampling=0);print(k,flush=True)
    # açılış resmi
    f.set_viewport_size({'width':911,'height':911});f.evaluate("()=>{document.body.style.cssText='background:#17191d;height:911px;display:grid;place-items:center;margin:0';document.body.innerHTML=\"<div style='font:900 52px A;color:#f3f0ea;display:flex;align-items:baseline;gap:6px'>STRESS LAB<i style='width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#ffd9b0 0 6%,#ff8a2b 30%,#e65300)'></i></div>\"}");f.wait_for_timeout(300)
    x=Image.open(io.BytesIO(f.screenshot())).convert('RGB').resize((2732,2732))
    for q in glob.glob('ios/App/App/Assets.xcassets/Splash.imageset/*.png'):x.save(q)
    x.resize((500,500)).save('/tmp/splash.jpg');b.close()
