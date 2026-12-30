from playwright.sync_api import sync_playwright
import os,shutil
shutil.rmtree('rendu/f',ignore_errors=True); os.makedirs('rendu/f')
S={12:'d',26:'d',40:'d',58:'b',76:'d',84:'d',92:'d',100:'d',108:'d',128:'b',150:'b',172:'b',194:'d',208:'d'}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page(viewport={'width':1920,'height':1080}); pg.goto('file:///home/claude/tv3d/app/index.html'); pg.wait_for_timeout(4000); pg.evaluate("window.requestAnimationFrame=()=>0;essai.manette(true);essai.fige()")
    for i in range(230):
        if i in S: pg.evaluate("essai.aller('%s')"%S[i])
        pg.evaluate('essai.manette(true);essai.image(1/30)'); pg.screenshot(path='rendu/f/%03d.jpg'%i,type='jpeg',quality=93)
