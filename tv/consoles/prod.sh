cd /home/claude/tv3d/essai
for CONSOLE in gbc gb; do export CONSOLE; G=/tmp/g/$CONSOLE; mkdir -p $G/{b,m,bd,md}
c(){ PASSE=$1 python3 -W ignore cinep.py "${@:2}"; }
for p in base masque socle; do [ -f $G/s_$p.png ] || c $p $G/s_$p.png etagere 1920 120; done
unset DEMI HAUT; c coins $G/coins.json film 1600 4 0 101; DEMI=1 c coins $G/coinsd.json film 1600 4 0 100
H=$(seq -s, 13 35),$(seq -s, 78 100); N=$(seq -s, 0 12),$(seq -s, 36 77); HD=$(seq -s, 13 34),$(seq -s, 78 99); ND=$(seq -s, 0 12),$(seq -s, 35 77)
HAUT=1 c base $G/b/%03d.png film 1600 24 0 0 $H; c base $G/b/%03d.png film 1600 24 0 0 $N; HAUT=1 c masque $G/m/%03d.png film 800 24 0 0 $H; c masque $G/m/%03d.png film 800 24 0 0 $N
export DEMI=1; HAUT=1 c base $G/bd/%03d.png film 1600 24 0 0 $HD; c base $G/bd/%03d.png film 1600 24 0 0 $ND; HAUT=1 c masque $G/md/%03d.png film 800 24 0 0 $HD; c masque $G/md/%03d.png film 800 24 0 0 $ND; unset DEMI
echo FINI $CONSOLE; touch $G/fini; done
