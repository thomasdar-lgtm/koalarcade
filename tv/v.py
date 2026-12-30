import sys,time
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page(viewport={'width':1920,'height':1080}); pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print(m.type,m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None)
    pg.goto('file:///home/claude/tv3d/app/index.html'); pg.wait_for_timeout(5000); pg.evaluate('essai.manette(true)')
    def v(n): t=time.time(); pg.evaluate('essai.fige()'); pg.screenshot(path='rendu/v%d.png'%n,timeout=120000)
    v(1); pg.evaluate("essai.aller('b');for(let i=0;i<3;i++)essai.aller('d')"); v(2)
    pg.evaluate("for(let i=0;i<3;i++)essai.aller('b')"); v(3)
