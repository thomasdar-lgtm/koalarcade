cd /home/claude/fr; rm -f crops.json done.txt
for m in base on ramp; do python3 scene.py $m 1.2 80 >>log.txt 2>&1; echo $m >>done.txt; done
for m in depth depth_open; do python3 scene.py $m 1.2 1 >>log.txt 2>&1; echo $m >>done.txt; done
for m in croc3 croc2 croc1 hit flip0 flip1 flip2 flip3 flip4 flip5 flip6 plun0 plun1 plun2 plun3 plun4 plun5 spin0 spin1 spin2 spin3 spin4 spin5 spin6 spin7; do python3 scene.py $m 1.2 64 >>log.txt 2>&1; echo $m >>done.txt; done; echo FIN >>done.txt
