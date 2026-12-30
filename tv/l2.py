from playwright.sync_api import sync_playwright
import os,shutil
shutil.rmtree('rendu/g',ignore_errors=True); os.makedirs('rendu/g')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']); pg=b.new_page(viewport={'width':1920,'height':1080}); pg.on('pageerror',lambda e:print('ERR',e)); pg.route('**/*firebase*/**',lambda r:r.fulfill(status=200,body='{}')); pg.goto('file:///home/claude/tv3d/app/index.html'); pg.wait_for_timeout(6000)
    pg.evaluate("window.requestAnimationFrame=()=>0;essai.manette(true);essai.fige()"); k=0
    def ph(n=1,d=1/30):
        global k
    ordre=[(12,'d'),(12,'d'),(12,'b'),(12,'d'),(12,'d'),(12,'b'),(12,'b'),(24,'b')]
    def im():
        global k; pg.screenshot(path='rendu/g/%03d.jpg'%k,type='jpeg',quality=93); k+=1
    for _ in range(10): pg.evaluate('essai.image(1/30)'); im()
    for n,d in ordre:
        pg.evaluate("essai.aller('%s');essai.manette(true)"%d); print(k,d)
        for _ in range(n): pg.evaluate('essai.image(1/30)'); im()
    print(k,'lancement'); pg.evaluate('essai.lancer()')
    for i in range(89): pg.evaluate('essai.temps(%f)'%((i+1)/30)); im()
    for n,(t,s) in enumerate(((1.2,'g'),(1.95,'g'))): pass
