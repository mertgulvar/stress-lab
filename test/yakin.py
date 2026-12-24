import sys;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(1000,620,device_scale_factor=2);g.wait_for_function('window.ready',timeout=20000)
g.evaluate('''()=>{const s=['tost','kap','sandalye','araba'];s.forEach((id,i)=>{window[id]=W.spawn(BYID.get(id),W.L+130+i*230)});run(1.4);W.setTool('cekic');for(const E of [tost,tost,tost,kap,kap,sandalye,sandalye,araba,araba]){const b=E.body.bounds;W.down(...W.toS((b.min.x+b.max.x)/2+20,b.min.y+40));W.up();run(.5)};W.leave();W.ptr.on=false;run(1)}''');g.screenshot(path='/tmp/y0.jpg',type='jpeg')
g.evaluate('''()=>{for(const e of [...W.ents])W.kill(e,false);W.fx.ps=[];const s=['tabak','bardak','jole','yastik','domates'];s.forEach((id,i)=>{window[id]=W.spawn(BYID.get(id),W.L+110+i*190)});run(1.4);for(const E of [tabak,bardak,jole,yastik,domates]){W.damage(E,99,[10,-20],[0,1],1.2);run(.35)};run(2.5)}''');g.screenshot(path='/tmp/y1.jpg',type='jpeg');b.close();p.stop()
