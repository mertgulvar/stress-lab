"""Yarışma sayfası ve kupa: kupa.py [tel] [en]  Kupayı botla oynar, ekranları /tmp/kupa.jpg'ye dizer."""
import sys,io,os;sys.path.insert(0,'test')
from lib import page
from PIL import Image
tel='tel' in sys.argv;en='en' in sys.argv;w,h=(390,844) if tel else (1400,820);U=os.environ.get('URL','http://127.0.0.1:5197/')
p,b,g,e=page(w,h,url=U,locale='en-US' if en else 'tr-TR',**({'has_touch':True,'is_mobile':True} if tel else {}));R=[];S=(300,649) if tel else (700,410)
def cek():R.append(Image.open(io.BytesIO(g.screenshot(type='jpeg',quality=85))).resize(S))
g.wait_for_timeout(1200);g.evaluate("document.querySelector('#kart-yaris')?.scrollIntoView({block:'center'})");g.wait_for_timeout(900);cek()
g.evaluate("location.hash='yaris'");g.wait_for_timeout(1500);cek();g.locator('.kupk').click();g.wait_for_timeout(900);cek();g.locator('.kup-i .ana-dug').click();g.wait_for_timeout(600);cek()
for t in range(4):
    g.locator('.kup-i .ana-dug').click();g.wait_for_timeout(1500);ad=g.locator('.oy-b h1').inner_text();n=0;hed=int(os.environ.get('N','6'))
    g.evaluate("(()=>{const t=__oda.t;t.__s=t.step.bind(t);})()")
    for i in range(700):
        if g.locator('.ktb').count():break
        r=g.evaluate("""([hed])=>{const t=__oda.t,B=t.B,k=t.ic.bak();if(B.bit)return null;for(let i=0;i<14;i++){t.__s(1/120)
          const c=t.ic.bak();if(c.fark&&c.fark()<.06&&B.puan<hed)return ['m'];if(c.d==='bas'&&c.t0>.18)return ['m']}
          const c=t.ic.bak();if(c.k&&c.k.bek>0)return null;if(B.puan>=hed)return c.yan?['y',...c.yan()]:['m'];if(c.hazir===false||c.fark||c.esik)return null;if(c.gc!==undefined){if(c.d==='hazir')return ['m'];return c.gc>=c.hdf-.06?['m']:null}
          if(c.dene){const [x,y]=c.mer(),r=c.R();let en=1e9,s=0;for(let i=-60;i<60;i++){const o=c.dene([x-r*2,y+i/60*r],[x+r*2,y+i/60*r]),h=Math.min(c.hdf,100-c.hdf);if(Math.abs(o-h)<en){en=Math.abs(o-h);s=i}}return ['k',x-r*1.1,y+s/60*r,x+r*1.1]}
          return c.yer?['y',...c.yer()]:null}""",[hed])
        if not r:g.wait_for_timeout(8);continue
        q=g.locator('.masa canvas.tuval').bounding_box()
        if not q:break
        if i<3 or not n:cek() if n==0 else None;n+=1
        if r[0]=='m':g.mouse.click(q['x']+q['width']/2,q['y']+q['height']/2)
        elif r[0]=='k':g.mouse.move(q['x']+r[1],q['y']+r[2]);g.mouse.down();g.mouse.move(q['x']+r[3],q['y']+r[2],steps=4);g.mouse.up()
        else:g.mouse.click(q['x']+r[1],q['y']+r[2])
        n+=1;g.wait_for_timeout(12)
    g.wait_for_timeout(1700);cek();print(ad,g.locator('.kup-i h2').inner_text(),'|',' '.join(g.locator('.ktb').inner_text().split('\n')) if g.locator('.ktb').count() else 'TABLO YOK',flush=True)
    g.locator('.kup-i .ana-dug').click();g.wait_for_timeout(700)
    if g.locator('.ksd').count():break
    cek()
g.wait_for_timeout(900);cek();print(g.locator('.kup-i').inner_text().replace('\n',' | '),e[:4])
n=1960//S[0];im=Image.new('RGB',(n*(S[0]+4),-(-len(R)//n)*(S[1]+4)))
for i,q in enumerate(R):im.paste(q,(i%n*(S[0]+4),i//n*(S[1]+4)))
im.save('/tmp/kupa.jpg',quality=85);b.close();p.stop()
