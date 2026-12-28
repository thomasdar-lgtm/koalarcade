"""Traduit en français les descriptions des codes. Ce qui n'est pas compris reste tel quel, en anglais."""
import re
# Phrases entières
P={k.strip():v.strip() for k,v in (l.split('=',1) for l in '''
invincibility=Invincible
invincible=Invincible
invulnerability=Invincible
invulnerable=Invincible
untouchable=Intouchable
hit anywhere=Toucher de n'importe où
enable code (must be on)=Code maître (à activer avec les autres)
enable code=Code maître (à activer avec les autres)
must be on=Code maître (à activer avec les autres)
master code=Code maître (à activer avec les autres)
master code (must be on)=Code maître (à activer avec les autres)
(m) must be on=Code maître (à activer avec les autres)
(m)=Code maître (à activer avec les autres)
anti dma=Code technique (à activer avec les autres)
jump in midair=Sauter en plein vol
jump in mid-air=Sauter en plein vol
multi-jump=Sauter en plein vol
multi jump=Sauter en plein vol
infinite jumps=Sauter en plein vol
no random battles=Pas de combats aléatoires
no random battle=Pas de combats aléatoires
no random encounters=Pas de combats aléatoires
no random enemy encounters=Pas de combats aléatoires
walk through walls=Traverser les murs
walk thru walls=Traverser les murs
walk anywhere=Marcher partout
walk through anything=Traverser les murs
walk through walls & npcs=Traverser les murs et les personnages
walk through enemies=Traverser les ennemis
walk thru enemies=Traverser les ennemis
moon jump=Saut lunaire
moon jump (hold a)=Saut lunaire (garder A)
super jump=Super saut
mega jump=Méga saut
mega-jump=Méga saut
jump higher=Sauter plus haut
high jump=Sauter plus haut
higher jump=Sauter plus haut
stop timer=Chrono arrêté
freeze timer=Chrono arrêté
timer frozen=Chrono arrêté
freeze time=Temps arrêté
time frozen=Temps arrêté
timer never decreases=Chrono arrêté
timer doesn't count down=Chrono arrêté
no timer=Sans chrono
disable timer=Sans chrono
faster timer=Chrono plus rapide
slower timer=Chrono plus lent
skip intro screens=Passer l'introduction
skip intro screen=Passer l'introduction
skip intro=Passer l'introduction
one hit kills=Ennemis battus en un coup
one hit kill=Ennemis battus en un coup
1 hit kills=Ennemis battus en un coup
1-hit kills=Ennemis battus en un coup
one-hit kills=Ennemis battus en un coup
stage select=Choix du niveau
level select=Choix du niveau
world select=Choix du monde
debug menu=Menu de test
debug mode=Mode de test
debug mode enabled=Mode de test (menu des programmeurs)
enable debug mode=Mode de test
sound test=Test des sons
no enemies=Pas d'ennemis
get items from anywhere=Ramasser les objets de loin
quick level gain=Montée de niveau rapide
quick level up=Montée de niveau rapide
max exp gain after battle=Expérience maximale après un combat
medium exp gain after battle=Expérience moyenne après un combat
mini exp gain after battle=Un peu d'expérience après un combat
max exp after battle=Expérience maximale après un combat
max money after battle=Argent maximal après un combat
max gold after battle=Or maximal après un combat
gain extra exp=Plus d'expérience
always running=Toujours courir
always run=Toujours courir
always win=Toujours gagner
win every battle=Gagner tous les combats
always critical hits=Toujours des coups critiques
always critical hit=Toujours des coups critiques
rapid fire=Tir rapide
auto fire=Tir automatique
autofire=Tir automatique
turbo fire=Tir rapide
never die=Ne jamais mourir
never lose lives=Ne jamais perdre de vie
don't lose life=Ne pas perdre de vie
take no damage=Aucun dégât
no damage=Aucun dégât
no damage taken=Aucun dégât
never take damage=Aucun dégât
don't take damage=Aucun dégât
take less damage=Moins de dégâts
take more damage=Plus de dégâts
infinite lives (both players)=Vies à l'infini (les deux joueurs)
start with only 1 life=Commencer avec 1 vie
no lives after continue=Aucune vie après avoir continué
always have fire=Toujours avoir le feu
have all badges=Tous les badges
all badges=Tous les badges
have all items=Tous les objets
all items=Tous les objets
have all weapons=Toutes les armes
all weapons=Toutes les armes
have all keys=Toutes les clés
all levels unlocked=Tous les niveaux ouverts
unlock all levels=Ouvrir tous les niveaux
unlock all stages=Ouvrir tous les niveaux
all levels open=Tous les niveaux ouverts
all levels complete=Tous les niveaux terminés
all levels completed=Tous les niveaux terminés
all characters unlocked=Tous les personnages débloqués
unlock all characters=Débloquer tous les personnages
seen all pokémon on pokédex=Pokédex : tous vus
complete pokedex=Pokédex complet
complete pokédex=Pokédex complet
enable national dex [press select]=Pokédex national (appuyer sur Select)
capture other trainer's pokemon=Capturer les Pokémon des dresseurs
skip trainer battles=Éviter les combats de dresseurs
slow motion=Au ralenti
blink longer after taking damage=Rester protégé plus longtemps après un coup
always have map=Toujours avoir la carte
have map=Avoir la carte
have compass=Avoir la boussole
turn 1-up=Le tour suivant
fly anywhere=Voler partout
float on air=Flotter dans les airs
hero is invisible=Héros invisible
low gravity=Faible gravité
no gravity=Sans gravité
max stats=Statistiques au maximum
max all stats=Toutes les statistiques au maximum
all stats max=Toutes les statistiques au maximum
have everything=Tout avoir
no music=Sans musique
play as luigi=Jouer Luigi
infinite everything=Tout à l'infini
always turbo=Toujours en turbo
no sound=Sans son
end level by pressing start then select=Finir le niveau avec Start puis Select
press start to complete level=Start termine le niveau
press select to complete level=Select termine le niveau
press start to end level=Start termine le niveau
almost infinite energy=Énergie presque à l'infini
almost invincible=Presque invincible
totally invincible=Totalement invincible
alternate invincibility=Invincible (autre code)
invincible against enemies=Invincible face aux ennemis
can't be hit=Intouchable
enemies can't touch you=Intouchable
super speed=Super vitesse
walk on air=Marcher dans les airs
jump midair=Sauter en plein vol
slow down timer=Chrono plus lent
speed up timer=Chrono plus rapide
timer runs slower=Chrono plus lent
timer runs faster=Chrono plus rapide
no status effects=Aucun effet de statut
no ailments=Aucun effet de statut
enemies die automatically=Les ennemis meurent tout seuls
1 hit kills bosses=Boss battus en un coup
one hit kills bosses=Boss battus en un coup
start with lots of lives=Commencer avec beaucoup de vies
infinte lives=Vies à l'infini
quick score gain=Le score monte vite
quick exp gain=Expérience rapide
quick money gain=Argent rapide
automatically beat levels=Niveaux gagnés automatiquement
press start to complete current level=Start termine le niveau
protect status=Statut protégé
never miss & have more criticals=Ne jamais rater, plus de coups critiques
infinite hp enemy=PV à l'infini pour l'ennemi
move at bicycle speed anywhere=Aller partout à la vitesse du vélo
ghost mode/walk through walls=Mode fantôme (traverser les murs)
buy anything=Tout acheter
everything is free=Tout est gratuit
everything in shop is free=Tout est gratuit en magasin
everything costs 0=Tout est gratuit
have all moves=Tous les coups
always full health=Santé toujours pleine
always full energy=Énergie toujours pleine
lightning=Foudre
fire=Feu
ice=Glace
cold=Froid
physical=Physique
black=Noir
white=Blanc
red=Rouge
blue=Bleu
green=Vert
infinite safari balls=Safari Balls à l'infini
infinite casino coins=Jetons du casino à l'infini
infinite time [safari zone]=Temps illimité au Parc Safari
'''.strip().split('\n'))}
# Noms : singulier=pluriel (sans genre à accorder)
N={}
for l in '''
life|lives=vie|vies
health=santé
hp|hps=PV
mp=PM
pp=PP
tp=PT
sp=PS
ap=PA
hit points=points de vie
hit point=point de vie
health points=points de vie
magic points=points de magie
skill points=points de compétence
ability points=points de capacité
bonus points=points bonus
stat points=points de statistiques
point|points=point|points
energy=énergie
life energy=énergie
time=temps
timer=chrono
clock=horloge
money=argent
cash=argent
gold=or
gil=gils
gp=PO
g=or
zenny=zennys
bells=clochettes
rupee|rupees=rubis|rubis
ruby|rubies=rubis|rubis
gem|gems=gemme|gemmes
diamond|diamonds=diamant|diamants
crystal|crystals=cristal|cristaux
jewel|jewels=joyau|joyaux
coin|coins=pièce|pièces
credit|credits=crédit|crédits
continue|continues=continue|continues
ammo=munitions
ammunition=munitions
bullet|bullets=balle|balles
bomb|bombs=bombe|bombes
smart bombs=bombes intelligentes
super bomb|super bombs=super bombe|super bombes
grenade|grenades=grenade|grenades
missile|missiles=missile|missiles
super missile|super missiles=super missile|super missiles
power bomb|power bombs=super bombe|super bombes
rocket|rockets=roquette|roquettes
torpedo|torpedoes=torpille|torpilles
arrow|arrows=flèche|flèches
shuriken|shurikens=shuriken|shurikens
knife|knives=couteau|couteaux
dagger|daggers=dague|dagues
axe|axes=hache|haches
sword|swords=épée|épées
shield|shields=bouclier|boucliers
armor=armure
armour=armure
helmet=casque
weapon|weapons=arme|armes
special weapon|special weapons=arme spéciale|armes spéciales
sub weapon|sub weapons=arme secondaire|armes secondaires
sub-weapon|sub-weapons=arme secondaire|armes secondaires
item|items=objet|objets
key item|key items=objet rare|objets rares
key|keys=clé|clés
small key|small keys=petite clé|petites clés
boss key|boss keys=clé de boss|clés de boss
heart|hearts=cœur|cœurs
heart container|heart containers=réceptacle de cœur|réceptacles de cœur
star|stars=étoile|étoiles
ring|rings=anneau|anneaux
banana|bananas=banane|bananes
balloon|balloons=ballon|ballons
barrel|barrels=tonneau|tonneaux
potion|potions=potion|potions
magic potion|magic potions=potion magique|potions magiques
herb|herbs=herbe|herbes
spell|spells=sort|sorts
magic=magie
mana=mana
power=puissance
fire power=puissance de feu
firepower=puissance de feu
strength=force
str=force
attack=attaque
atk=attaque
attack power=puissance d'attaque
defense=défense
defence=défense
def=défense
speed=vitesse
spd=vitesse
agility=agilité
agl=agilité
luck=chance
lck=chance
intelligence=intelligence
int=intelligence
wisdom=sagesse
vitality=vitalité
vit=vitalité
stamina=endurance
dexterity=dextérité
dex=dextérité
accuracy=précision
evade=esquive
evasion=esquive
charisma=charisme
experience=expérience
exp=expérience
xp=expérience
experience points=points d'expérience
exp points=points d'expérience
score=score
high score=meilleur score
fuel=carburant
gas=carburant
oxygen=oxygène
air=air
food=nourriture
rice=riz
water=eau
wood=bois
stone=pierre
iron=fer
population=population
soldier|soldiers=soldat|soldats
troops=troupes
nitro=nitro
nitros=nitros
turbo=turbo
turbos=turbos
boost=turbo
level|levels=niveau|niveaux
stage|stages=niveau|niveaux
world|worlds=monde|mondes
round|rounds=manche|manches
area=zone
zone=zone
mission|missions=mission|missions
chapter=chapitre
floor=étage
character|characters=personnage|personnages
player=joueur
weapon type=type d'arme
music=musique
color=couleur
size=taille
time left=temps restant
play time=temps de jeu
bonus time=temps bonus
special|specials=attaque spéciale|attaques spéciales
special moves=attaques spéciales
special attacks=attaques spéciales
special meter=jauge spéciale
super meter=jauge super
power meter=jauge de puissance
power bar=jauge de puissance
rage=rage
ball|balls=balle|balles
ticket|tickets=ticket|tickets
badge|badges=badge|badges
map|maps=carte|cartes
card|cards=carte|cartes
seed|seeds=graine|graines
seeds=graines
nuts=noix
magic powder=poudre magique
rocs feather=plume de Roc
mushroom|mushrooms=champignon|champignons
feather|feathers=plume|plumes
egg|eggs=œuf|œufs
flower|flowers=fleur|fleurs
shell|shells=carapace|carapaces
jump|jumps=saut|sauts
shot|shots=tir|tirs
move|moves=coup|coups
turn|turns=tour|tours
hit|hits=coup|coups
enemy|enemies=ennemi|ennemis
boss|bosses=boss|boss
second|seconds=seconde|secondes
minute|minutes=minute|minutes
ability|abilities=capacité|capacités
skill|skills=compétence|compétences
powerup|powerups=bonus|bonus
power-up|power-ups=bonus|bonus
bonus|bonuses=bonus|bonus
warp|warps=téléporteur|téléporteurs
goal|goals=but|buts
time-outs|timeouts=temps morts|temps morts
fouls=fautes
damage=dégâts
knockback=recul
recoil=recul
stat|stats=statistique|statistiques
status=état
equipment=équipement
friendship=amitié
happiness=bonheur
animal|animals=animal|animaux
puzzle pieces=pièces de puzzle
honeycombs=rayons de miel
fireballs=boules de feu
fireball=boule de feu
flying time=temps de vol
flight=vol
'''.strip().split('\n'):
    a,b=l.split('=');a=a.split('|');b=b.split('|')
    for i,x in enumerate(a):N[x]=b[min(i,len(b)-1)]
    if len(a)==1 and len(b)==1:pass
ORD={'1st':'1er','2nd':'2e','3rd':'3e'}
def cap(s):return s[:1].upper()+s[1:]
def nom(x,strict=False):
    """un groupe nominal : traduit s'il est connu, sinon laissé (nom propre d'un objet du jeu)"""
    x=x.strip();b=x.lower()
    if b in N:return N[b]
    m=re.fullmatch(r"(all|every) (.+)",b)
    if m and m[2] in N:return 'tout ('+N[m[2]]+')'
    m=re.fullmatch(r"(.+?) (?:and|&) (.+)",x,re.I)
    if m and m[1].lower() in N and m[2].lower() in N:return N[m[1].lower()]+' et '+N[m[2].lower()]
    m=re.fullmatch(r"(.+?)/(.+)",x)
    if m and m[1].lower() in N and m[2].lower() in N:return N[m[1].lower()]+'/'+N[m[2].lower()]
    m=re.fullmatch(r"(max|maximum|current) (.+)",b)
    if m and m[2] in N:return N[m[2]]+(' actuels' if m[1]=='current' and m[2] in('hp','mp') else ' max' if m[1]!='current' else ' (actuel)')
    if strict:return None
    # Un groupe de mots courants mal compris serait pire qu'en anglais : on ne garde que les noms sans mot de liaison.
    if re.search(r"\b(when|after|if|until|with|you|your|instead|for|from|is|are|to|in|on|of|the|gives|get|but|only|per|by|while|at|as|or|not|be|except|can|will)\b",b) or len(x)>34:return None
    return x
SUF=[(r"[\s,-]*\(?\b(?:p1|player 1|1p|player one)\)?$",' (joueur 1)'),(r"[\s,-]*\(?\b(?:p2|player 2|2p|player two)\)?$",' (joueur 2)'),(r"[\s,-]*\(?\bboth players\)?$",' (les deux joueurs)')]
PRE=[(r"^\(?(?:p1|player 1)\)?[\s:-]+",' (joueur 1)'),(r"^\(?(?:p2|player 2)\)?[\s:-]+",' (joueur 2)'),(r"^both players have ",' (les deux joueurs)')]
def G(p):return re.compile(p+'$',re.I)
def plur(n):return n
R=[
 (G(r"(?:infinite|unlimited|inf\.?|have infinite) (.+)"),lambda m:(lambda x:x and x+" à l'infini")(nom(m[1]))),
 (G(r"(.+?) (?:never (?:decreases?|runs? out|goes down))"),lambda m:(lambda x:x and x+" à l'infini")(nom(m[1],True))),
 (G(r"(?:max|maximum) (.+)"),lambda m:(lambda x:x and x+" au maximum")(nom(m[1]))),
 (G(r"(?:have )?(?:max|maximum) (.+)"),lambda m:(lambda x:x and x+" au maximum")(nom(m[1]))),
 (G(r"(\d[\d,.]*) (max|maximum|current) (hp|mp)"),lambda m:f"{m[1]} {N[m[3].lower()]}"+(' actuels' if m[2].lower()=='current' else ' max')),
 (G(r"start(?:s)?(?: game)? with (\d[\d/,]*|double|half|no|max|full|infinite|\d+ of each) ?(.*)"),lambda m:commence(m)),
 (G(r"start(?:s)?(?: game)? (?:on|at|from|in) (level|stage|world|round|area|zone|mission|chapter|floor) ([\w-]+)"),lambda m:f"Commencer au {N[m[1].lower()]} {m[2]}" if m[1].lower() in('level','stage','world','chapter') else f"Commencer : {N[m[1].lower()]} {m[2]}"),
 (G(r"start(?:s)?(?: game)? with (?:the |an? )?(.+)"),lambda m:(lambda x:x and "Commencer avec : "+x)(nom(m[1]))),
 (G(r"(\d[\d,]*) (.+)"),lambda m:(lambda x:x and f"{m[1]} {x}")(nom(m[2],True))),
 (G(r"always (?:have|has) (?:the |an? )?(.+)"),lambda m:(lambda x:x and "Toujours avoir : "+x)(nom(m[1]))),
 (G(r"(?:have |has )all (?:the )?(.+)"),lambda m:(lambda x:x and "Tout avoir : "+x)(nom(m[1]))),
 (G(r"(?:have|has) (?:the |an? )?(.+)"),lambda m:(lambda x:x and "Avoir : "+x)(nom(m[1]))),
 (G(r"all (.+)"),lambda m:(lambda x:x and "Tout : "+x)(nom(m[1],True))),
 (G(r"(.+?) modifier"),lambda m:(lambda x:x and "Modifier : "+x)(nom(m[1]))),
 (G(r"(?:unlock|enable) (.+)"),lambda m:(lambda x:x and "Débloquer : "+x)(nom(m[1]))),
 (G(r"(level|stage|world|round|area|zone|mission) (\d[\w-]*)"),lambda m:cap(N[m[1].lower()])+' '+m[2]),
 (G(r"(?:both players |players? )?start(?:s)? with (\d+) (?:life|lives)(?: each)?"),lambda m:f"Commencer avec {m[1]} vie"+("s" if m[1]!="1" else "")),
 (G(r"(\d+) (?:life|lives) after (?:a )?continu(?:e|ing)"),lambda m:f"{m[1]} vie"+("s" if m[1]!="1" else "")+" après avoir continué"),
 (G(r"continue with (\d+) (?:life|lives)"),lambda m:f"Continuer avec {m[1]} vie"+("s" if m[1]!="1" else "")),
 (G(r"item modifier slot (\d+)"),lambda m:"Modifier : objet de l'emplacement "+m[1]),
 (G(r"item quantity slot (\d+)"),lambda m:"Quantité, emplacement "+m[1]),
 (G(r"(item|character|enemy|card|weapon|player|unit) (\d+)"),lambda m:cap(N.get(m[1].lower(),"unité"))+" "+m[2]),
 (G(r"slot (\d+)"),lambda m:"Emplacement "+m[1]),
 (G(r"item slot (\d+)"),lambda m:"Emplacement d'objet "+m[1]),
 (G(r"(1st|2nd|3rd|\dth) (.+)"),lambda m:(lambda x:x and f"{ORD.get(m[1].lower(),m[1][0]+'e')} {x}")(nom(m[2],True))),
 (G(r"no (.+)"),lambda m:(lambda x:x and "Sans "+x)(nom(m[1],True))),
 (G(r"(.+?) (?:costs? nothing|is free|are free)"),lambda m:(lambda x:x and x+" : gratuit")(nom(m[1]))),
 (G(r"play as (.+)"),lambda m:(lambda x:x and "Jouer : "+x)(nom(m[1]))),
 (G(r"always (.+)"),lambda m:(lambda x:x and "Toujours : "+x)(nom(m[1],True))),
 (G(r"full (.+)"),lambda m:(lambda x:x and x+" au maximum")(nom(m[1],True))),
 (G(r"(?:quick|fast) (.+)"),lambda m:(lambda x:x and x+" : rapide")(nom(m[1],True))),
]
def commence(m):
    q,x=m[1].lower(),m[2].strip()
    if q=='no':y=nom(x,True);return y and 'Commencer sans '+y
    y=nom(x,True) if x else ''
    if x and not y:
        k=re.fullmatch(r"(.+?) instead of (\d+)",x,re.I);z=k and nom(k[1],True)
        if z:return f"Commencer avec {q} {z} au lieu de {k[2]}"
        y=nom(x)
        if not y:return None
    t={'double':'double','half':'moitié','max':'maximum','full':'maximum','infinite':"à l'infini"}.get(q)
    if t:return f"Commencer avec {y} : {t}" if y else None
    return f"Commencer avec {q} {y}".strip()
SAUT={'high':'Sauter plus haut','higher':'Sauter plus haut','super':'Super saut','mega':'Méga saut','moon':'Saut lunaire'}
def simple(x):
    b=x.lower().strip(' .')
    if b in P:return P[b]
    if b in N:return cap(N[b])
    for r,f in R:
        m=r.match(x.strip())
        if m:
            y=f(m)
            if y:return cap(y)
    m=re.fullmatch(r"(high|higher|super|mega|moon)[ -]jump (.+)",x.strip(),re.I)
    if m and len(m[2])<20:return f"{SAUT[m[1].lower()]} ({m[2]})"
    # « Mario Unlimited HP » : un personnage puis un effet
    m=re.fullmatch(r"([A-Z][\w'.-]*(?: [A-Z][\w'.-]*)?) ((?:infinite|unlimited|max|maximum) .+)",x.strip(),re.I)
    if m and m[1].split()[0].lower() not in('start','have','always','press','hold','starts','both','no'):
        y=simple(m[2])
        if y:return f"{m[1]} : {y}"
    return None
def traduire(x):
    x=re.sub(r'\s+',' ',x).strip()
    y=simple(x)
    if y:return y
    for r,s in SUF:
        z=re.sub(r,'',x,flags=re.I)
        if z!=x and z:
            y=simple(z);
            if y:return y+s
    for r,s in PRE:
        z=re.sub(r,'',x,flags=re.I)
        if z!=x and z:
            y=simple(z) or simple('have '+z if 'both' in r else z)
            if y:return y+s
    m=re.fullmatch(r"(.+?) ?[-–:] (.+)",x)      # « Mario - Infinite Lives »
    if m:
        y=simple(m[2])
        if y:
            g=simple(m[1]) if m[1].lower() in P or m[1].lower() in N else m[1]
            return f"{g} : {y[:1].lower()+y[1:] if y[:2]!='PV' and y[:2]!='PM' else y}"
    m=re.fullmatch(r"(.+?) ?[(\[](.+)[)\]]",x)  # précision entre parenthèses, laissée telle quelle si elle n'est pas comprise
    if m:
        y=simple(m[1])
        if y:return f"{y} ({(simple(m[2]) or m[2])})"
    return None
if __name__=='__main__':
    import sys,collections,random
    from lire import *
    D=collections.Counter()
    for s in SYS:
        for f,l,_ in lire(sys.argv[1],s):
            for d,c in l:D[d]+=1
    ok=sum(n for d,n in D.items() if traduire(d));print(f'{ok} sur {sum(D.values())} descriptions traduites')
    random.seed(4);L=list(D)
    for d in random.sample(L,45):print(' ',d,'->',traduire(d))
    print('NON TRADUITES');low=collections.Counter()
    for d,n in D.items():
        if not traduire(d):low[d.lower()]+=n
    print([x for x in low.most_common(140)])
