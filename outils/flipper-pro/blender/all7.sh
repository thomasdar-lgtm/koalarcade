cd /home/claude/b3; rm -f fait.txt
for m in base tg L1 L2 L3 L4 L1t flip0 flip1 flip2 flip3 haut on; do python3 scene7.py $m 1.1 72 >> log.txt 2>&1; echo $m >> fait.txt; done; echo FIN >> fait.txt
