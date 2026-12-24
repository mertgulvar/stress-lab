"""Yük ve dayanıklılık: 10 eşya + yüzlerce parça, sonra hızlandırılmış 5 dakika."""
import sys;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(1000,700);g.set_default_timeout(0);g.wait_for_function('window.ready',timeout=20000)
r=g.evaluate('''async()=>{const out={};const T=['cekic','tokmak','kesici','pres','el','lastik','sikistirici','sapan','top','boya','yogur','yirtma','igne'];const R=W.rng;
 const play=(sec)=>{let hold=0;for(let i=0;i<sec*60;i++){if(i%18===0){if(W.ptr.down)W.up();if(i%240===0)W.setTool(T[R.i(0,12)]);if(W.items().filter(e=>!e.broken).length<4)W.spawn(ITEMS[R.i(0,99)]);if(W.items().length>9)W.sweep(W.items()[0]);const q=W.ents.filter(e=>!e.leaving);const e=R.pick(q);const [x,y]=W.toS(e.body.position.x,e.body.position.y);W.down(x,y)}else if(W.ptr.down){const [x,y]=W.toS(W.ptr.x+R.r(-30,30),W.ptr.y+R.r(-30,26));W.move(x,y)}W.advance(1/60)}};
 // yük
 for(let k=0;k<4;k++){for(const id of ['tabak','bardak','klavye','bardak']){const e=W.spawn(BYID.get(id));for(let i=0;i<70;i++)W.advance(1/60);W.damage(e,99,[0,0],[0,1],1.4);for(let i=0;i<20;i++)W.advance(1/60)}}
 for(let i=0;i<10;i++)W.spawn(ITEMS[i*9+3]);for(let i=0;i<40;i++)W.advance(1/60);
 let t=performance.now();for(let i=0;i<240;i++)W.advance(1/60);out.fizikMs=(performance.now()-t)/240;t=performance.now();for(let i=0;i<60;i++){W.advance(1/60);W.draw()}out.fizikVeCizimMs=(performance.now()-t)/60;out.varlik=W.ents.length;out.parca=W.pieces().length;out.ucgen=W.gl.tris;out.cagri=W.gl.calls;
 out.dk=[];for(let m=0;m<6;m++){const t=performance.now();play(60);log.length=0;await new Promise(r=>setTimeout(r,30));if(window.gc)gc();const E=W.ents.filter(e=>!isFinite(e.body.position.x)||e.body.position.y>60&&!e.leaving);out.dk.push({ms:+((performance.now()-t)/3600).toFixed(2),varlik:W.ents.length,govde:W.engine.world.bodies.length,doku:W.gl.texs.size,dokuMB:Math.round(W.dokuMB),mb:+(performance.memory.usedJSHeapSize/1e6).toFixed(1),bozuk:E.length})}
 return out}''')
for k,v in r.items():
    if k=='dk':
        for q in v: print(q)
    else: print(k,v)
print('hata',e[:5]);b.close();p.stop()
