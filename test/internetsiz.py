"""İnternetsiz test: siteyi bir kez açar, ağı ve sunucuyu keser, yeniden açıp bütün odaları ve oyunları dolaşır."""
import sys,subprocess,time,os
from playwright.sync_api import sync_playwright
sys.path.insert(0,'test');import lib
P=4321;s=subprocess.Popen([sys.executable,'-m','http.server',str(P),'--bind','127.0.0.1','-d','dist'],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL);time.sleep(1)
p,b,g,e=lib.page(390,844,url=f'http://127.0.0.1:{P}/',has_touch=True,is_mobile=True);c=g.context
t=time.time()
while time.time()-t<60 and g.evaluate("async()=>{const r=await navigator.serviceWorker.getRegistration();return !(r&&r.active&&navigator.serviceWorker.controller)}"):g.wait_for_timeout(300)
print('indi',round(time.time()-t,1),'sn',g.evaluate("async()=>{const k=await caches.keys();return [k,(await (await caches.open(k[0])).keys()).length]}"))
g.evaluate("location.hash='ayarlar'");g.wait_for_timeout(900);print(g.locator('.tlf').inner_text()[:160]);g.screenshot(path='/tmp/ayar.png')
s.kill();s.wait();c.set_offline(True);kotu=[];g.on('requestfailed',lambda r:kotu.append(r.url));e.clear()
g.goto(f'http://127.0.0.1:{P}/');g.wait_for_timeout(2500);print('ana',g.locator('h1').first.inner_text().replace('\n',' '));g.screenshot(path='/tmp/cev.png')
n=0
for o in ('yikim','ozel','cark','patlat','kagit','sakin','favoriler','ozet','ayarlar'):
    g.evaluate("k=>{location.hash=k}",o);g.wait_for_timeout(1500);k=g.locator('.kutucuk').count()
    for i in range(k):g.locator('.kutucuk').nth(i).click();g.wait_for_timeout(700);n+=1;h=g.locator('.masa canvas').count();h or print('!! boş',o,i)
for sy,d in (('mini','Seviye'),('mini','Rekor'),('yaris','Seviye'),('yaris','Rekor')):
    for i in range(14 if sy=='mini' else 13):
        g.evaluate("location.hash='ana'");g.wait_for_timeout(200);g.evaluate("location.hash='"+sy+"'");g.wait_for_timeout(500)
        if not i:g.locator('.duzen button').filter(has_text=d).click()
        g.locator('.oyk').nth(i).click();g.wait_for_timeout(500)
        if sy=='yaris':g.locator('.tan .ana-dug').click()
        g.wait_for_timeout(700);n+=1;u=g.locator('.hdf').count();u or print('!! oyun açılmadı',d,i)
bz=g.evaluate("[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)")
g.goto(f'http://127.0.0.1:{P}/en/');g.wait_for_timeout(2500);print('en',g.evaluate("document.documentElement.lang"),g.locator('h1').first.inner_text().replace('\n',' '))
print('gezilen',n,'inmeyen',kotu[:5],len(kotu),'bozuk resim',bz,'konsol',len(e),e[:4]);b.close();p.stop()
