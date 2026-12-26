"""Üst üste binen kutu ve düğmeler, iki dilde. ust.py genişlik dil"""
import sys,os;sys.path.insert(0,'test')
from lib import page
w=int(sys.argv[1]);d=sys.argv[2];h=800 if w>700 else 740
p,b,g,e=page(w,h,url=os.environ.get('URL','http://127.0.0.1:4173/'),locale='en-US' if d=='en' else 'tr-TR',**({'has_touch':True,'is_mobile':True} if w<700 else {}));g.wait_for_timeout(1200)
JS="""()=>{const r=[...document.querySelectorAll('.masa .cam,.masa button,.masa .altk,.ust button,.ust .marka,.oyun .cam,.oy-u>*,.sahne~*')].filter(x=>x.checkVisibility&&x.checkVisibility({opacityProperty:true})).map(x=>[x,x.getBoundingClientRect()]).filter(([x,q])=>q.width>4&&q.height>4&&q.left>=-2&&q.right<=innerWidth+2),o=[];for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){const[a,p]=r[i],[c,q]=r[j];if(a.contains(c)||c.contains(a)||a.closest('.altk')&&c.closest('.altk'))continue;const x=Math.min(p.right,q.right)-Math.max(p.left,q.left),y=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(x>3&&y>3)o.push(a.innerText.slice(0,30).replace(/\\n/g,'/')+' ['+a.className+'] x '+c.innerText.slice(0,30).replace(/\\n/g,'/')+' ['+c.className+']')}if(document.documentElement.scrollWidth>innerWidth)o.push('taşma');return o}"""
s={}
def bak(y):
    for q in g.evaluate(JS):s.setdefault(q,y)
bak('ana')
for y in['yikim','ozel','cark','patlat','kagit','sakin']:
    g.evaluate('k=>{location.hash=k}',y);g.wait_for_timeout(1200);bak(y)
    for i in range(g.locator('.kutucuk').count()):
        g.locator('.kutucuk').nth(i).evaluate('b=>b.click()');g.wait_for_timeout(330);bak(f'{y}/{i}')
for sy in('mini','yaris'):
    g.evaluate("k=>{location.hash=k}",sy);g.wait_for_timeout(900);bak(sy);n=g.locator('.oyk').count()
    for i in range(n):
        g.evaluate("()=>{location.hash='ana'}");g.wait_for_timeout(200);g.evaluate("k=>{location.hash=k}",sy);g.wait_for_timeout(500);g.locator('.oyk').nth(i).evaluate('b=>b.click()');g.wait_for_timeout(600);bak(f'{sy}/{i}')
        if g.locator('.tan .ana-dug').count():g.locator('.tan .ana-dug').evaluate('b=>b.click()');g.wait_for_timeout(700);bak(f'{sy}/{i}*')
print(w,d,len(s),'konsol',len(e));[print('  ',v,'|',k) for k,v in s.items()];b.close();p.stop()
