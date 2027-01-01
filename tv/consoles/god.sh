cd /home/claude/tv3d/essai
export DEMI=1
A=$(seq -s, 0 12),$(seq -s, 31 50); H=$(seq -s, 13 30); B=$(seq -s, 51 83); P=$(seq -s, 84 99)
PASSE=coins python3 -W ignore cine2.py /tmp/g/coinsd.json film 1600 4 0 100
b(){ PASSE=base python3 -W ignore cine2.py /tmp/g/bd/%03d.png film 1600 24 0 100 $1; }
m(){ PASSE=masque python3 -W ignore cine2.py /tmp/g/md/%03d.png film 800 24 0 100 $1; }
HAUT=1 b $H; b $A; HAUT=1 m $H; m $A; echo ARRIVEE
b $B; HAUT=1 b $P; m $B; HAUT=1 m $P; echo FINI
