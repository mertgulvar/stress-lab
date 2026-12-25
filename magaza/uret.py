import sys;sys.path.insert(0,'test')
from lib import page
from PIL import Image
import io,shutil,glob
p,b,g,e=page(1024,1024,url='http://127.0.0.1:5199/magaza/simge.html');g.wait_for_function("document.title=='tamam'")
im=Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((1024,1024));im.save('magaza/simge-1024.png');im.save(glob.glob('ios/App/App/Assets.xcassets/AppIcon.appiconset/*.png')[0])
g.set_viewport_size({'width':1366,'height':1366});g.goto('http://127.0.0.1:5199/');g.wait_for_timeout(1500)
g.set_content("<style>body{margin:0;height:100vh;background:#17191d;display:grid;place-items:center}</style><div style='font:900 74px \"Anybody Variable\";color:#f3f0ea;display:flex;align-items:baseline;gap:8px'>STRESS LAB<i style='width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#ffd9b0 0 6%,#ff8a2b 30%,#e65300)'></i></div>")
print(e);b.close();p.stop()
