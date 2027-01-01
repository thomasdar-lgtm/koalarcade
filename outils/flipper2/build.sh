cd /home/claude/gp && cat core.js rules.js view.js | grep -v "^if(typeof module" > ../koalarcade/flipper2.js && node --check ../koalarcade/flipper2.js && echo BUILD2-OK
