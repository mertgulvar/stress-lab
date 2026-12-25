import sys,os
from playwright.sync_api import sync_playwright
ARGS=['--js-flags=--expose-gc','--enable-precise-memory-info','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']
def page(w=1200,h=760,url='http://127.0.0.1:5199/lab.html',**k):
    p=sync_playwright().start();b=p.chromium.launch(args=ARGS);k.setdefault('locale','tr-TR');c=b.new_context(viewport={'width':w,'height':h},**k);g=c.new_page();errs=[]
    g.on('console',lambda m:errs.append(m.text) if m.type in('error','warning') and 'GPU stall' not in m.text and 'GL Driver' not in m.text else None);g.on('pageerror',lambda e:errs.append('PE '+str(e)+(e.stack or '')[:600]));g.goto(url);return p,b,g,errs
