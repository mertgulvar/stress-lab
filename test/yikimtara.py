"""Yıkım Odası: 100 eşya, sırayla her araçla. Havada asılı kalan, yerin altına düşen, kendi kendine yükselen, NaN olan var mı?"""
import sys;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(1300,700,url='http://127.0.0.1:5199/#yikim');g.wait_for_function('window.__lab',timeout=20000);g.wait_for_timeout(1200)
r=g.evaluate("""async()=>{const w=__lab,{ITEMS}=await import('/src/catalog/items.ts');w.manual=true;w.draw=()=>{};const S=n=>{for(let i=0;i<n;i++)w.advance(1/60)},out=[];const A=['cekic','tokmak','pres','lastik','testere','top','sapan','sikistirici','kesici','matkap','lav','balyoz'].filter(a=>{try{w.setTool(a);return w.tool===a}catch{return false}});
const kot=(ad,q)=>{for(const x of w.ents){const b=x.body,p=b.position;if(x.leaving)continue;if(!isFinite(p.x+p.y+b.angle))out.push(ad+' NaN '+q);else if(p.y>60)out.push(ad+' yerin altında '+Math.round(p.y)+' '+q);else if(p.x<w.L-300||p.x>w.R+300)out.push(ad+' kenardan kaçmış '+q)}};
let i=0;for(const d of ITEMS){w.up();for(const x of [...w.ents])w.sweep(x);S(50);w.setTool('cekic');const x=w.spawn(d,0);S(200);const asili=()=>w.ents.filter(q=>!q.leaving&&q.body.bounds.max.y<-26&&Math.hypot(q.body.velocity.x,q.body.velocity.y)<.25&&!w.ents.some(z=>z!==q&&!z.leaving&&z.body.bounds.min.y<q.body.bounds.max.y+14&&z.body.bounds.max.y>q.body.bounds.max.y&&z.body.bounds.max.x>q.body.bounds.min.x-6&&z.body.bounds.min.x<q.body.bounds.max.x+6));
 if(!d.davranis&&asili().length)out.push(d.id+' iner inmez havada '+asili().map(q=>Math.round(q.body.bounds.max.y)));kot(d.id,'inince');
 const a=A[i++%A.length];w.setTool(a);for(let k=0;k<4;k++){const b=(w.items()[0]??x).body.position,[X,Y]=w.toS(b.x+k*8-12,b.y);w.down(X,Y,false);S(a==='pres'||a==='sikistirici'?70:18);w.move(X+30,Y+6,false);S(6);w.up();S(26)}
 w.setTool('cekic');S(260);kot(d.id,a);const h=asili();if(!d.davranis&&h.length)out.push(d.id+' '+a+' sonrası havada '+h.map(q=>(q.piece?'parça ':'')+Math.round(q.body.bounds.max.y)+'/'+Math.round(Math.sqrt(q.area))));
 const y0=new Map(w.ents.map(q=>[q,q.body.position.y]));S(120);if(!d.davranis)for(const q of w.ents)if(!q.leaving&&y0.has(q)&&y0.get(q)-q.body.position.y>14)out.push(d.id+' '+a+' kendi kendine yükseldi '+Math.round(y0.get(q)-q.body.position.y)+(q.piece?' parça':''))}
return [A,ITEMS.length,out]}""")
print(r[0],r[1]);print('\n'.join(r[2]) or 'TEMİZ');print(e[:3]);b.close();p.stop()
