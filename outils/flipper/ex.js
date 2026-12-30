const KJ=require('./core.js');function sim(setup,n=300){const c={};for(let k=0;k<n;k++){let r=null;const T=KJ.create((e,b,x)=>{if(!r&&(e==='inlane'||e==='outlane'||e==='drain'))r=e+(typeof x==='number'?x:'')});const b=setup(T);for(let i=0;i<1600&&!r;i++){T.tick(1/200);if(!r&&b.y>835&&b.x>135&&b.x<330)r=b.x<196?'batteurG':b.x>268?'batteurD':'milieu'}c[r]=(c[r]||0)+1}return JSON.stringify(c)}
const R=(a,b)=>a+Math.random()*(b-a);
console.log('orbite G descend',sim(T=>T.add(R(24,42),350,R(-30,30),R(150,1000))));
console.log('orbite D descend',sim(T=>T.add(R(422,441),350,R(-30,30),R(150,1000))));
for(const h of['grotte','croco','arbre'])console.log('éjection',h,sim(T=>{const b=T.add(0,0,0,0);T.hold(b,h,.01);return b}));
for(const h of['liane','cascade'])console.log('rampe',h,sim(T=>{const b=T.add(0,0,0,0);b.ramp={id:h,s:50,v:1500};return b}));
console.log('gueule fermée',sim(T=>T.add(R(205,260),470,R(-250,250),-1600)));
console.log('lancer',sim(T=>{const b=T.add(476,940,0,0,{lane:true});T.launch(b,R(1400,1870));return b}));
