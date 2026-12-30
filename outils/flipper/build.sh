cd /home/claude/fq && cat core.js rules.js view.js | grep -v "^if(typeof module" > ../koalarcade/flipper.js && node --check ../koalarcade/flipper.js && echo BUILD-OK
