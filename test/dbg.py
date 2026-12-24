import sys;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(1300,740,device_scale_factor=2);g.wait_for_function('window.ready',timeout=20000)
print(g.evaluate('''()=>{const o=[];for(const d of ITEMS){const a=W.art(d);o.push([d.id,a.cv.width,a.cv.height,+(a.cv.width*a.cv.height*4/1e6).toFixed(1)])}o.sort((a,b)=>b[3]-a[3]);return JSON.stringify([o.slice(0,12),o.reduce((s,q)=>s+q[3],0),W.dokuMB])}'''),e);b.close();p.stop()
