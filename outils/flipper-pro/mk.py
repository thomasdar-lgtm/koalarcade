import re,json
o=open('out.js').read();names=sorted(set(re.findall(r'^class (\w+?) extends',o,re.M))-{''})
names=[n for n in names if '$' not in n]
T={i:json.load(open(f'/tmp/vp/shared-assets/tables/table{i}.json')) for i in range(1,10)}
api=open('api.js').read()
js="/* Tables et règles de Vector Pinball, (c) 2010-2026 Brian Nenninger, licence GNU GPL v3\n   https://github.com/dozingcat/Vector-Pinball - voir flipper-pro/LICENCE.txt\n   Code Java d'origine traduit automatiquement en JavaScript (outils/flipper-pro), janvier 2027. */\nconst VP=(function(){\n"+open('rt.js').read()+"\n"+o.replace('//POST\n',"$reg={"+','.join(names)+"};\n")+"\nconst TABLES="+json.dumps(T,separators=(',',':'),ensure_ascii=False)+";\n"+api+"\n})();\nif(typeof module!=='undefined')module.exports=VP;\n"
open('moteur.js','w').write(js);print(len(js)//1024,'Ko')
