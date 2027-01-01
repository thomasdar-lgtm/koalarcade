const conv=v=>Array.isArray(v)?new $ArrayList(v.map(conv)):v&&typeof v==='object'?(()=>{const m=new $HashMap();for(const k in v)m.put(k,conv(v[k]));return m})():v;
return{TABLES,Field,Ball,FlipperElement,BumperElement,DropTargetGroupElement,RolloverGroupElement,WallElement,SpinnerElement,SensorElement,FORMES:[Shape$Line,Shape$Arc,Shape$Circle],
 creer(n,dire,son,temps){const f=new Field().$c$3(temps||(()=>Date.now()),(k,p)=>dire(k,p||[]),son);f.resetForLayoutMap$1(conv(TABLES[n]));return f}};
