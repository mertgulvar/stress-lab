import sys;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(560,480);g.wait_for_function('window.ready',timeout=20000)
print(g.evaluate('''()=>{W.setTool('pres');window.E=W.spawn(BYID.get('domates'),0);run(1.2);W.down(...W.toS(0,-300));run(3);W.up();run(2);return W.ents.map(e=>[e.parts.map(p=>p.def.id+(p.hidden?'-':'')).join(),Math.round(e.body.position.x),Math.round(e.body.position.y),Math.round(e.body.bounds.min.y),Math.round(e.body.bounds.max.y),e.depth.toFixed(2),e.piece,e.body.isSleeping,e.body.collisionFilter.mask])}'''));print(e);b.close();p.stop()
