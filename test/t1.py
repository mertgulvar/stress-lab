import sys;sys.path.insert(0,'test')
from lib import page
p,b,g,e=page(1500,1500)
try:
    g.wait_for_function('window.ready',timeout=15000)
    g.evaluate('''()=>{const ids=ITEMS.map(d=>d.id);ids.forEach((id,i)=>{const e=W.spawn(BYID.get(id),-420+(i%4)*280,{y:-60-Math.floor(i/4)*0});});}''')
except Exception as x: print(x)
print(e); 
g.evaluate('''()=>{for(const e of [...W.ents])W.kill(e,false)}''')
for i,ids in enumerate([['tabak','bardak','kap','tost'],['klavye','yastik','sandalye','araba'],['koli','domates','sunger','jole']]):
    g.evaluate('''ids=>{for(const e of [...W.ents])W.kill(e,false);W.s;ids.forEach((id,i)=>W.spawn(BYID.get(id),W.L+130+i*((W.R-W.L-200)/3.2)));run(2.2)}''',ids)
    g.locator('canvas').screenshot(path=f'/tmp/s{i}.png',clip=None) if 0 else g.screenshot(path=f'/tmp/s{i}.png',clip={'x':0,'y':800,'width':1500,'height':700})
print(e);b.close();p.stop()
