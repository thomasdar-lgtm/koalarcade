# Fabrique app/codes/<console>.js : les codes de triche de l'appli Android, relus par la TV (une page locale ne peut lire que des scripts).
import base64, gzip, os, re, sys, unicodedata, json
A = sys.argv[1]; S = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'app/codes'); os.makedirs(S, exist_ok=True)
def cle(n):
    n = re.sub(r'\s*[(\[].*', '', n.split('|', 1)[-1]); m = re.match(r'^(.*?), (The|A|An|Les?|La|Der|Die|Das)\b(.*)$', n)
    if m: n = m[1] + m[3]
    n = re.sub('[\u0300-\u036f]+', '', unicodedata.normalize('NFD', n)).lower(); return re.sub('[^a-z0-9]+', '', re.sub('^(the|les?|la) ', '', n))
fr = open(A + '/codes/francais.txt', encoding='utf8').read()
for c in ('gb', 'gbc', 'gba', 'nes', 'snes'):
    som = dict(l.split('\t', 1) for l in open(f'{A}/codes/{c}.txt', encoding='utf8').read().splitlines() if '\t' in l)
    blocs = '\n'.join(gzip.open(f'{A}/codes/{c}-{n}.bin', 'rt', encoding='utf8').read().rstrip('\n') for n in sorted(set(som.values()), key=int))
    connus = set(som) | {l[1:] for l in fr.splitlines() if l.startswith('=')}
    noms = [l for x in ([c, 'gbc' if c == 'gb' else 'gb'] if c in ('gb', 'gbc') else [c]) for l in open(f'{A}/{x}.txt', encoding='utf8').read().splitlines() if len(l) > 9 and l[0] == 'C' and re.match('[0-9A-F]{8}$', l[1:9]) and cle(l[9:]) in connus]
    z = gzip.compress(json.dumps({'fr': fr, 'blocs': blocs, 'noms': '\n'.join(noms)}, ensure_ascii=False, separators=(',', ':')).encode(), 9, mtime=0)
    open(f'{S}/{c}.js', 'w').write(f'window.codes_{c}="{base64.b64encode(z).decode()}";'); print(c, len(som), 'jeux,', len(noms), 'empreintes,', len(z) // 1024, 'Ko')
