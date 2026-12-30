import json,urllib.request,time,sys
from playwright.sync_api import sync_playwright
W=lambda u:urllib.request.urlopen('http://127.0.0.1:5067'+u,timeout=60).read().decode()
with sync_playwright() as p:
    c=p.chromium.launch_persistent_context('/tmp/tvprofil',viewport={'width':1920,'height':1080},args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']); pg=c.new_page(); L=[]
    pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print('console',m.text[:300]) if m.type=='error' else None)
    pg.route('**/dbgkoalatv/**',lambda r:(L.append(r.request.post_data),r.fulfill(status=200,body='{}')))
    pg.add_init_script("window.ESSAI_BASE='http://127.0.0.1:5055?ns=koala';window.fp={id:'DualSense',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};window.on=false;navigator.getGamepads=()=>window.on?[window.fp]:[];")
    U='file:///home/claude/tv3d/appli/app/index.html'; E=lambda:pg.evaluate('essai.etat()')
    def att(f,n=90,q=''):
        for i in range(n*2):
            try:
                if f(): return True
            except Exception as e: pass
            pg.wait_for_timeout(500)
        print('!! JAMAIS',q,E()); return False
    V=lambda n:pg.screenshot(path='/tmp/v_%s.png'%n,timeout=120000); K=lambda k,ms=700:(pg.keyboard.press(k),pg.wait_for_timeout(ms))
    pg.goto(U); att(lambda:pg.is_visible('#videT'),q='vide'); V('vide'); K('Enter'); att(lambda:len(pg.inner_text('#code'))==9 and '·' not in pg.inner_text('#code'),q='code'); V('code'); code=pg.inner_text('#code'); print('relier',W('/relier?c='+code))
    att(lambda:pg.is_visible('#recu'),30,'réception'); V('recu'); att(lambda:E()['rangs']>0 and not pg.is_visible('#recu'),120,'fini'); print(E()); print(W('/journal')[-160:]); pg.wait_for_timeout(6000); pg.evaluate('essai.fige()'); V('accueil')
    print('code effacé de la base :', (json.loads(W('/base')) or {}).get('tv'))
    # partie sur la NES : on joue, pause, on quitte
    for _ in range(9):
        if E()['choisi']=='Nova the Squirrel': break
        K('ArrowDown'); 
        for _ in range(2):
            if E()['choisi']!='Nova the Squirrel': K('ArrowRight')
        if E()['choisi']!='Nova the Squirrel': K('ArrowLeft'); 
    print('choisi',E()['choisi']); K('Enter',200); att(lambda:E()['jeu'],120,'jeu'); pg.wait_for_timeout(5000); V('jeu'); K('Escape',1000); V('pause'); print(E()); K('ArrowDown',300); K('Enter',300); att(lambda:not E()['jeu'] and not pg.is_visible('#jeu'),60,'sortie'); pg.wait_for_timeout(3000); print(E()); pg.evaluate('essai.fige()'); V('apres')
    # sauvegarde de cartouche simulée, envoi, puis version plus récente du téléphone
    print('envoi',pg.evaluate("(async()=>{await essai.S.ecrire('parties','AAAA0004',{m:{pile:new Uint8Array(32768).fill(7),'1':new Uint8Array([1,2,3])},t:1767000000000});return essai.N.envoyer('AAAA0004')})()"),pg.evaluate("essai.N.envoyer('AAAA0004')"))
    print('distantes',pg.evaluate("essai.N.distantes().then(l=>l.map(x=>[x.k,x.v,x.d]))"))
    print('à jour',pg.evaluate("essai.N.recevoir('AAAA0004')")); print('réinstallée, reçoit',pg.evaluate("(async()=>{const S=essai.S;await S.effacer('parties','AAAA0004');await S.effacer('synchro','AAAA0004');const r=await essai.N.recevoir('AAAA0004');const p=await S.lire('parties','AAAA0004');return [r,p.m.pile.length,p.m.pile[5],Array.from(p.m['1']),p.t]})()"))
    print('conflit',pg.evaluate("(async()=>{const S=essai.S;await S.ecrire('parties','AAAA0004',{m:{pile:new Uint8Array(8).fill(9)},t:5});await S.effacer('synchro','AAAA0004');const a=await essai.N.recevoir('AAAA0004'),b=await essai.N.envoyer('AAAA0004');const c=await essai.N.trancher('AAAA0004',true);return [!!a.conflit,!!b.conflit,c,(await essai.N.distantes()).map(x=>x.v)]})()"))
    b=json.loads(W('/base'))['sauvegardes']; s=list(b.values())[0]; print('blocs restants',len(s['b']),'fiches',len(s['i'])); json.dump({'i':s['i'],'b':s['b'],**json.loads(W('/cle'))},open('/tmp/base.json','w'))
    # rouvrir : tout est resté ; un nouvel envoi ne recopie rien
    pg.goto('about:blank'); pg.goto(U); att(lambda:E()['rangs']>0,60,'rouverte'); print('rouverte',E()); print('offre',W('/offre')); pg.wait_for_timeout(1500); att(lambda:'à jour' in pg.inner_text('#msg'),40,'à jour'); print(pg.inner_text('#msg'))
    # options et retrait
    pg.evaluate('on=true'); pg.evaluate('fp.buttons[2].pressed=true'); pg.wait_for_timeout(600); pg.evaluate('fp.buttons[2].pressed=false'); pg.wait_for_timeout(500); V('options'); print(E()['feuille'],[x for x in pg.inner_text('#fC').split('\n')])
    n=len(E()['jeux']); K('ArrowDown',300); K('Enter',500); print(E()['feuille']); K('ArrowDown',300); K('Enter',2500); print('retiré',n,'->',len(E()['jeux'])); print(W('/offre')); pg.wait_for_timeout(8000); print('après envoi',len(E()['jeux']))
    pg.wait_for_timeout(2000); print('\n'.join(json.loads(L[-1])['l'])); print([x for l in L for x in json.loads(l)['l'] if 'ERREUR' in x or 'REJET' in x][:5])
