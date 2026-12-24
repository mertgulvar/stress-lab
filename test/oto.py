"""12 eşya x 6 araç otomatik test. Çıktı: test/rapor.json"""
import sys,json;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(1100,700);g.set_default_timeout(0);g.wait_for_function('window.ready',timeout=20000)
r=g.evaluate('''async()=>{
 const clean=()=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];W.fx.stains=[];W.ptr.down=false;W.timers=[]};
 const adv=s=>{for(let i=0;i<s*60;i++)W.advance(1/60)};
 const mid=e=>{const b=e.body.bounds;return [(b.min.x+b.max.x)/2,b.min.y+(b.max.y-b.min.y)*.42]};
 const tap=(x,y)=>{W.down(...W.toS(x,y));W.up()};
 const out={esya:{},arac:{},firlat:{},tekrar:{},adsiz:0};
 for(const d of ITEMS){const R=out.esya[d.id]={};const hits=[];let ok=true,snd=0;
  for(let t=0;t<4;t++){clean();W.setTool('cekic');const E=W.spawn(d,0);adv(1.4);
   R.geldi=['asili','yoyo'].includes(d.davranis)||d.sek>.5||d.davranis==='topac'||d.davranis==='yuru'?E.body.position.y<0&&E.body.position.y>W.top-60:Math.max(E.body.bounds.max.y,...E.kids.map(k=>k.e.body.bounds.max.y))>-4&&Math.abs(E.body.angle)<.2&&(d.kirilmaz||E.hp===E.hpMax);if(!R.geldi)ok=false;
   const s0=W.sig(E);let mx=0;log.length=0;let n=0;while((d.kirilmaz?n<3:E.hp>0)&&n<20){const [x,y]=mid(E);tap(x+(n%2?14:-14),y);n++;if(E.lat)mx=Math.max(mx,E.lat.d.reduce((a,b)=>a+Math.abs(b),0));adv(.45);if(n===1){R.degisti=W.sig(E)!==s0||mx>5||!W.ents.includes(E);snd=log.filter(q=>['hit','crack'].includes(q[0])).length}}
   hits.push(n);R.kirildi=log.some(q=>q[0]==='break')||n===1;R.parca=W.pieces().length}
  R.ses=snd>0;R.hedef=d.dayanim;R.ort=+(hits.reduce((a,b)=>a+b)/hits.length).toFixed(2);R.min=Math.min(...hits);R.max=Math.max(...hits);R.kirildi=d.kirilmaz?true:R.kirildi;R.gecti=ok&&R.degisti&&R.ses&&R.kirildi;}
 // araçlar: hiçbiri sessiz kalmasın
 for(const t of ['cekic','tokmak','lastik','pres','kesici','el','sikistirici','sapan','top','boya','yogur','yirtma','igne'])for(const d of ITEMS){clean();W.setTool(t);const E=W.spawn(d,0);adv(1.4);log.length=0;const [x,y]=mid(E),s0=W.sig(E),px=E.body.position.x,b=E.body.bounds;let moved=0;
  if(t==='kesici'){W.down(...W.toS(b.min.x-40,y));for(let i=1;i<=24;i++){W.move(...W.toS(b.min.x-40+(b.max.x-b.min.x+80)*i/24,y+i*.4));adv(1/60)}W.up()}
  else if(t==='sapan'){W.down(...W.toS(x,y));for(let i=1;i<=14;i++){W.move(...W.toS(x-i*8,y-i*2));adv(1/60)}W.up();adv(.1);moved=Math.hypot(E.body.position.x-px,1)}
  else if(['yogur','yirtma','boya','top','sikistirici'].includes(t)){W.down(...W.toS(x,y));for(let i=1;i<=40;i++){W.move(...W.toS(t==='top'||t==='boya'||t==='sikistirici'?x:x+i*3,y));adv(1/60)}W.up()}
  else if(t==='pres'){W.down(...W.toS(x,-300));adv(1.5);W.up()}
  else if(t==='el'){W.down(...W.toS(x,y));for(let i=1;i<=14;i++){W.move(...W.toS(x+i*10,y-i*9));adv(1/60)}W.up();adv(.05);moved=Math.hypot(E.body.position.x-px,1)}
  else tap(x,y);
  adv(.4);(out.arac[t]??={})[d.id]={ses:log.length>0,tepki:W.sig(E)!==s0||E.own||(E.lat&&E.lat.awake>0)||!W.ents.includes(E)||moved>5||W.fx.ps.length>0||Math.abs(E.body.position.x-px)>.5}}
 // yere fırlat
 for(const d of ITEMS){clean();W.setTool('el');const E=W.spawn(d,0);adv(1.4);const [x,y]=mid(E);W.down(...W.toS(x,y));for(let i=1;i<=24;i++){W.move(...W.toS(x,y-i*12));adv(1/60)}for(let i=1;i<=5;i++){W.move(...W.toS(x+i*6,y-288+i*44));adv(1/60)}W.up();const h0=E.hp;adv(1.2);out.firlat[d.id]=E.hp<=0||!W.ents.includes(E)?'kirildi':E.hp<h0?'hasar':'saglam'}
 // aynı eşya iki kez aynı kırılmasın
 for(const d of ITEMS.filter(q=>q.son==='shatter'&&!q.kirilmaz)){const S=new Set;for(let k=0;k<5;k++){clean();W.setTool('cekic');const E=W.spawn(d,0);adv(1.4);let n=0;while(E.hp>0&&n++<20){tap(...mid(E));adv(.3)}adv(.1);S.add(JSON.stringify(E.cells?.map(c=>Math.round(c.length*7+c[0][0]*3+c[1][1]*5))))}out.tekrar[d.id]=S.size}
 return out}''')
json.dump(r,open('test/rapor.json','w'),ensure_ascii=False,indent=1)
print('GEÇEN',sum(v['gecti'] for v in r['esya'].values()),'/',len(r['esya']))
kal=[k for k,v in r['esya'].items() if not v['gecti']]
print('kalan:',{k:r['esya'][k] for k in kal})
print('darbe sapması >%25:',{k:(v['hedef'],v['ort']) for k,v in r['esya'].items() if v['hedef']<1e8 and abs(v['ort']-v['hedef'])>max(.6,v['hedef']*.25)})
if '-v' in sys.argv:
  for k,v in r['esya'].items(): print(f"{k:9} hedef {v['hedef']} ort {v['ort']} ({v['min']}-{v['max']}) parca {v['parca']} {'OK' if v['gecti'] else v}")
print('sessiz/tepkisiz:',[(t,i,x) for t,m in r['arac'].items() for i,x in m.items() if not(x['ses'] and x['tepki'])]);print('aynı kırılan:',{k:v for k,v in r['tekrar'].items() if v<5});print('hata',e[:5]);b.close();p.stop()
