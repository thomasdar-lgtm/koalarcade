/* Tables et règles de Vector Pinball, (c) 2010-2026 Brian Nenninger, licence GNU GPL v3
   https://github.com/dozingcat/Vector-Pinball - voir flipper-pro/LICENCE.txt
   Code Java d'origine traduit automatiquement en JavaScript (outils/flipper-pro), janvier 2027. */
const VP=(function(){
// ---- petite bibliothèque Java ----
class $Obj{$c$0(){return this}}
class $Enum extends $Obj{static values$0(){return this.$vals}static valueOf$1(n){return this[n]}name(){return this.$n}ordinal(){return this.$o}toString(){return this.$n}}
const $en=(e,n,o)=>{e.$n=n;e.$o=o;return e},$st=(C,n,f)=>{let v,ok=false;Object.defineProperty(C,n,{configurable:true,get(){if(!ok){ok=true;v=f()}return v},set(x){ok=true;v=x}})};
const $impl=(C,I)=>{(C.$i=C.hasOwnProperty('$i')?C.$i:[]).push(I);for(const k of Object.getOwnPropertyNames(I.prototype))if(k!=='constructor'&&k!=='$c$0'&&!(k in C.prototype))C.prototype[k]=I.prototype[k]};
const $is=(o,I)=>{if(o==null)return false;for(let c=o.constructor;c&&c!==Object;c=Object.getPrototypeOf(c))if(c===I||c.hasOwnProperty('$i')&&c.$i.some(x=>x===I||x.prototype instanceof I))return true;return false};
const $isj=(o,n)=>n==='Number'?typeof o==='number':n==='String'?typeof o==='string':n==='Boolean'?typeof o==='boolean':n==='Map'?o instanceof $HashMap:n==='List'||n==='Collection'?o instanceof $ArrayList:false;
const $fi=(x,n)=>typeof x==='function'?x:x[n].bind(x),$eq=(a,b)=>a===b||(a!=null&&b!=null&&typeof a.equals$1==='function'&&a.equals$1(b)),$cmp=(a,b)=>a!=null&&a.compareTo$1?a.compareTo$1(b):a<b?-1:a>b?1:0,$str=o=>String(o),$hash=o=>0;
const $arr=(d,v)=>{const a=new Array(d[0]);if(d.length>1)for(let i=0;i<d[0];i++)a[i]=$arr(d.slice(1),v);else a.fill(v);return a};
const $S={length:s=>s.length,startsWith:(s,a)=>s.startsWith(a),indexOf:(s,a)=>s.indexOf(a),substring:(s,a,b)=>s.substring(a,b),charAt:(s,i)=>s[i],isEmpty:s=>!s.length,contains:(s,a)=>s.includes(a)};
const $tc=c=>typeof c==='function'?c:c&&c.compare?((a,b)=>c.compare(a,b)):$cmp;
class $ArrayList{constructor(x){this.a=x&&typeof x!=='number'?[...x]:[]}[Symbol.iterator](){return this.a[Symbol.iterator]()}get(i){if(i<0||i>=this.a.length)throw Error('indice '+i);return this.a[i]}set(i,v){const o=this.a[i];this.a[i]=v;return o}size(){return this.a.length}isEmpty(){return!this.a.length}add(i,v){if(arguments.length>1)this.a.splice(i,0,v);else this.a.push(i);return true}addAll(c){this.a.push(...c);return true}clear(){this.a.length=0}contains(v){return this.indexOf(v)>=0}containsAll(c){for(const v of c)if(!this.contains(v))return false;return true}indexOf(v){return this.a.findIndex(x=>$eq(x,v))}remove(v){const i=this.indexOf(v);if(i>=0)this.a.splice(i,1);return i>=0}removeAt(i){return this.a.splice(i,1)[0]}removeAll(c){const s=new $ArrayList(c);this.a=this.a.filter(x=>!s.contains(x));return true}subList(a,b){const l=new $ArrayList();l.a=this.a.slice(a,b);return l}toArray(){return[...this.a]}ensureCapacity(){}sort(c){this.a.sort($tc(c))}}
class $HashSet{constructor(c){this.s=new Set(c||[])}[Symbol.iterator](){return this.s[Symbol.iterator]()}add(v){const h=this.s.has(v);this.s.add(v);return!h}addAll(c){for(const v of c)this.s.add(v);return true}contains(v){return this.s.has(v)}containsAll(c){for(const v of c)if(!this.s.has(v))return false;return true}remove(v){return this.s.delete(v)}removeAll(c){for(const v of c)this.s.delete(v)}size(){return this.s.size}isEmpty(){return!this.s.size}clear(){this.s.clear()}}
class $HashMap{constructor(m){this.m=new Map(m?m.m:[])}get(k){const v=this.m.get(k);return v===undefined?null:v}put(k,v){this.m.set(k,v);return null}containsKey(k){return this.m.has(k)}containsValue(v){for(const x of this.m.values())if($eq(x,v))return true;return false}keySet(){return new $HashSet(this.m.keys())}values(){return new $ArrayList(this.m.values())}size(){return this.m.size}isEmpty(){return!this.m.size}clear(){this.m.clear()}remove(k){const v=this.get(k);this.m.delete(k);return v}merge(k,v,f){this.m.set(k,this.m.has(k)?$fi(f,'apply')(this.m.get(k),v):v)}computeIfAbsent(k,f){if(!this.m.has(k))this.m.set(k,f(k));return this.m.get(k)}getOrDefault(k,d){return this.m.has(k)?this.m.get(k):d}}
const $LinkedHashMap=$HashMap,$WeakHashMap=$HashMap,$LinkedHashSet=$HashSet;
class $PriorityQueue{constructor(){this.a=[]}add(v){let i=this.a.length;while(i>0&&$cmp(this.a[i-1],v)>0)i--;this.a.splice(i,0,v)}peek(){return this.a.length?this.a[0]:null}poll(){return this.a.shift()||null}clear(){this.a=[]}}
class $Random{nextInt(n){return Math.floor(Math.random()*n)}nextFloat(){return Math.random()}nextDouble(){return Math.random()}nextBoolean(){return Math.random()<.5}}
const $L=(...a)=>new $ArrayList(a),$Collections={emptyList:()=>$L(),unmodifiableList:l=>l,singletonList:v=>$L(v),sort:(l,c)=>l.sort(c),reverse:l=>{l.a.reverse()},shuffle:l=>{const a=l.a;for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}},reverseOrder:()=>(a,b)=>$cmp(b,a),frequency:(l,v)=>[...l].filter(x=>$eq(x,v)).length};
const $Arrays={asList:(...a)=>a.length===1&&Array.isArray(a[0])?new $ArrayList(a[0]):new $ArrayList(a),fill:(a,v)=>{a.fill(v)}},$Set={of:(...a)=>new $HashSet(a)},$List={of:$L},$Boolean={TRUE:true,FALSE:false};
const $Math=Object.create(null);for(const k of['sin','cos','atan2','atan','abs','max','min','hypot','ceil','floor','acos','sqrt','pow','PI','round'])$Math[k]=Math[k];$Math.signum=Math.sign;$Math.toRadians=d=>d*Math.PI/180;$Math.toDegrees=r=>r*180/Math.PI;
const $MathUtils={sin:Math.sin,cos:Math.cos},$TimeUnit={MILLISECONDS:{toNanos:n=>n*1e6},SECONDS:{toNanos:n=>n*1e9}},$Integer={sum:(a,b)=>a+b,parseInt:s=>parseInt(s,10)},$Float={parseFloat:s=>parseFloat(s)},$Double=$Float&&{parseDouble:s=>parseFloat(s)},$Character={getNumericValue:c=>parseInt(c,36)},$String={valueOf:v=>String(v),format:(f,...a)=>{let i=0;return f.replace(/%[,.\d]*[dsf]/g,()=>a[i++])}};
const $Comparator={comparingInt:f=>{const c=(a,b)=>f(a)-f(b);c.thenComparingInt=g=>(a,b)=>f(a)-f(b)||g(a)-g(b);return c}};
class $Exc extends Error{}const $RuntimeException=$Exc,$IllegalArgumentException=$Exc,$UnsupportedOperationException=$Exc,$DecimalFormat=class{format(v){return String(v)}};
let $reg={};const $Class={forName:n=>({getConstructor:()=>({newInstance:()=>new $reg[n.split('.').pop()]().$c$0()})})};
// ---- physique : mêmes appels que Box2D (libGDX), moteur planck.js ----
const $pl=planck;
class $Vector2{constructor(x=0,y=0){if(typeof x==='object'){this.x=x.x;this.y=x.y}else{this.x=x;this.y=y}}set(x,y){if(typeof x==='object'){this.x=x.x;this.y=x.y}else{this.x=x;this.y=y}return this}len(){return Math.hypot(this.x,this.y)}len2(){return this.x*this.x+this.y*this.y}dst2(x,y){if(typeof x==='object'){y=x.y;x=x.x}return(this.x-x)**2+(this.y-y)**2}dst(x,y){return Math.sqrt(this.dst2(x,y))}cpy(){return new $Vector2(this.x,this.y)}add(x,y){if(typeof x==='object'){this.x+=x.x;this.y+=x.y}else{this.x+=x;this.y+=y}return this}sub(v){this.x-=v.x;this.y-=v.y;return this}scl(f){this.x*=f;this.y*=f;return this}nor(){const l=this.len();return l?this.scl(1/l):this}}
$Vector2.Zero=new $Vector2(0,0);const $V=v=>new $Vector2(v.x,v.y),$p=v=>$pl.Vec2(v.x,v.y);
class $Shape{getRadius(){return this.r}setRadius(r){this.r=r}dispose(){}}class $CircleShape extends $Shape{mk(){return $pl.Circle(this.r)}}class $PolygonShape extends $Shape{setAsBox(a,b,c,d){this.b=[a,b,c,d]}mk(){return $pl.Box(this.b[0],this.b[1],$p(this.b[2]),this.b[3])}}
class $FixtureDef{constructor(){this.density=0;this.friction=.2;this.restitution=0;this.isSensor=false}}class $BodyDef{constructor(){this.position=new $Vector2();this.type='static';this.allowSleep=true;this.angle=0}}$BodyDef.BodyType={StaticBody:'static',KinematicBody:'kinematic',DynamicBody:'dynamic'};const $BodyType=$BodyDef.BodyType;
class $Fixture{constructor(f,b,s){this.f=f;this.b=b;this.s=s}getBody(){return this.b}getShape(){return this.s}setDensity(d){this.f.setDensity(d)}setSensor(s){this.f.setSensor(s)}setRestitution(r){this.f.setRestitution(r)}}
class $Body{constructor(b,w){this.b=b;this.w=w;this.fx=[]}getPosition(){return $V(this.b.getPosition())}getLinearVelocity(){return $V(this.b.getLinearVelocity())}getWorldCenter(){return $V(this.b.getWorldCenter())}getAngle(){return this.b.getAngle()}getAngularVelocity(){return this.b.getAngularVelocity()}setAngularVelocity(a){this.b.setAngularVelocity(a)}setLinearVelocity(x,y){this.b.setLinearVelocity(typeof x==='object'?$p(x):$pl.Vec2(x,y))}applyLinearImpulse(a,b,c,d,e){if(typeof a==='object')this.b.applyLinearImpulse($p(a),$p(b),c);else this.b.applyLinearImpulse($pl.Vec2(a,b),$pl.Vec2(c,d),e)}setTransform(x,y,a){if(typeof x==='object')this.b.setTransform($p(x),y);else this.b.setTransform($pl.Vec2(x,y),a)}setActive(v){this.b.setActive(v)}isActive(){return this.b.isActive()}setBullet(v){this.b.setBullet(v)}setType(t){if(t==='dynamic')this.b.setDynamic();else this.b.setStatic()}resetMassData(){this.b.resetMassData()}getFixtureList(){return{get:i=>this.fx[i],size:this.fx.length}}createFixture(d){const f=this.b.createFixture({shape:d.shape.mk(),density:d.density,friction:d.friction,restitution:d.restitution,isSensor:d.isSensor}),g=new $Fixture(f,this,d.shape);f.$g=g;this.fx.push(g);return g}getWorld(){return this.w}getMass(){return this.b.getMass()}setGravityScale(s){this.b.setGravityScale(s);this.b.setAwake(true)}getGravityScale(){return this.b.getGravityScale()}}
class $RevoluteJointDef{constructor(){this.motorSpeed=0}initialize(a,b,c){this.a=a;this.b=b;this.c=c}}class $RevoluteJoint{constructor(j){this.j=j}getMotorSpeed(){return this.j.getMotorSpeed()}setMotorSpeed(s){this.j.setMotorSpeed(s)}getJointAngle(){return this.j.getJointAngle()}}
class $World{constructor(g,s){this.w=new $pl.World({gravity:$p(g),allowSleep:s})}step(d,v,p){this.w.step(d,v,p)}createBody(d){const b=this.w.createBody({type:d.type,position:$p(d.position),angle:d.angle,allowSleep:d.allowSleep});return new $Body(b,this)}createJoint(d){return new $RevoluteJoint(this.w.createJoint($pl.RevoluteJoint({enableLimit:d.enableLimit,enableMotor:d.enableMotor,lowerAngle:d.lowerAngle,upperAngle:d.upperAngle,maxMotorTorque:d.maxMotorTorque,motorSpeed:d.motorSpeed},d.a.b,d.b.b,$p(d.c))))}setGravity(g){this.w.setGravity($p(g))}destroyBody(b){this.w.destroyBody(b.b)}setContactListener(l){const c=k=>({getFixtureA:()=>k.getFixtureA().$g,getFixtureB:()=>k.getFixtureB().$g});this.w.on('begin-contact',k=>l.beginContact$1(c(k)));this.w.on('end-contact',k=>l.endContact$1(c(k)))}}

class FieldElement extends $Obj{constructor(){super();this.parameters=null;this.box2dWorld=null;this.elementID=null;this.layer=0;this.initialColor=null;this.newColor=null;this.inactiveLayerColor=null;this.layerColorFraction=0;this.flashCounter=0;this.score=0;}
$c$0(){0;
return this;}
static createFromParameters$3(params,collection,worlds){if(!params.containsKey(FieldElement.CLASS_PROPERTY)){throw new $IllegalArgumentException("class not specified for element: "+params);
}let elementClass=null;
let className=params.get(FieldElement.CLASS_PROPERTY);
if($S.indexOf(className,".")===-1){className="com.dozingcatsoftware.vectorpinball.elements."+className;
}try{elementClass=$Class.forName(className);
}catch(e){throw new $RuntimeException(e);
}let self;
try{self=elementClass.getConstructor().newInstance();
}catch(e){throw new $RuntimeException(e);
}let layer=(params.containsKey(FieldElement.LAYER_PROPERTY)?Math.trunc((params.get(FieldElement.LAYER_PROPERTY))):0);
self.initialize$3(params,collection,worlds.existingOrNewWorldForLayer$1(layer));
return self;
}
initialize$3(params,collection,world){this.parameters=params;
this.box2dWorld=world;
this.elementID=(params.containsKey(FieldElement.ID_PROPERTY)?params.get(FieldElement.ID_PROPERTY):"");
if(params.containsKey(FieldElement.COLOR_PROPERTY)){this.initialColor=Color.fromList$1(params.get(FieldElement.COLOR_PROPERTY));
}if(params.containsKey(FieldElement.INACTIVE_LAYER_COLOR_PROPERTY)){this.inactiveLayerColor=Color.fromList$1(params.get(FieldElement.INACTIVE_LAYER_COLOR_PROPERTY));
}if(params.containsKey(FieldElement.SCORE_PROPERTY)){this.score=Math.trunc((params.get(FieldElement.SCORE_PROPERTY)));
}if(params.containsKey(FieldElement.LAYER_PROPERTY)){this.layer=Math.trunc((params.get(FieldElement.LAYER_PROPERTY)));
}this.finishCreateElement$2(params,collection);
this.createBodies$1(world);
}
shouldCallTick$0(){return (this.inactiveLayerColor!=null);
}
tick$2(field,nanos){if(this.flashCounter>0){this.flashCounter=$Math.max(this.flashCounter-nanos,0);
}if(this.inactiveLayerColor!=null){let increment=nanos/2.5E8;
if(field.hasBallAtLayer$1(this.getLayer$0())){this.layerColorFraction=$Math.min(this.layerColorFraction+increment,1.0);
} else {this.layerColorFraction=$Math.max(this.layerColorFraction-increment,0.0);
}}}
flippersActivated$2(field,flippers){}
flashForNanos$1(nanos){this.flashCounter=nanos;
}
handleCollision$3(ball,bodyHit,field){}
getElementId$0(){return this.elementID;
}
getLayer$0(){return this.layer;
}
getRawParameterValueForKey$1(key){return this.parameters.get(key);
}
getFloatParameterValueForKey$1(key){return MathUtils.asFloat$1(this.parameters.get(key));
}
getIntParameterValueForKey$1(key){let num=this.parameters.get(key);
return Math.trunc(num);
}
getFloatArrayParameterValueForKey$1(key){let list=this.parameters.get(key);
let result=$arr([list.size()],0);
for(let i=0;i<list.size();i++){result[i]=MathUtils.asFloat$1(list.get(i));
}return result;
}
getBooleanParameterValueForKey$1(key){let value=this.parameters.get(key);
return ($eq($Boolean.TRUE,value)||(($isj(value,'Number'))&&((value))!==0));
}
getScore$0(){return this.score;
}
setScore$1(newScore){this.score=newScore;
}
setNewColor$1(value){this.newColor=value;
}
currentColor$1(defaultColor){let baseColor=((this.newColor!=null)?this.newColor:((this.initialColor!=null)?this.initialColor:defaultColor));
return this.colorApplyingLayerOrFlash$2(baseColor,this.inactiveLayerColor);
}
colorApplyingLayerOrFlash$2(baseColor,nonCurrentLayerColor){if(nonCurrentLayerColor!=null&&this.layerColorFraction<1){return Color.blend$3(nonCurrentLayerColor,baseColor,this.layerColorFraction);
}return ((this.flashCounter>0)?Color.inverse$1(baseColor):baseColor);
}
}
$st(FieldElement,'CLASS_PROPERTY',()=>"class");
$st(FieldElement,'ID_PROPERTY',()=>"id");
$st(FieldElement,'SCORE_PROPERTY',()=>"score");
$st(FieldElement,'COLOR_PROPERTY',()=>"color");
$st(FieldElement,'LAYER_PROPERTY',()=>"layer");
$st(FieldElement,'INACTIVE_LAYER_COLOR_PROPERTY',()=>"inactiveLayerColor");
$st(FieldElement,'DEFAULT_WALL_COLOR',()=>Color.fromRGB$3(64,64,160));
class FlipperElement extends FieldElement{constructor(){super();this.flipperBody=null;this.flipperBodySet=null;this.anchorBody=null;this.joint=null;this.jointDef=null;this.flipperLength=0;this.upspeed=0;this.downspeed=0;this.flipperDownAngle=0;this.flipperUpAngle=0;this.cx=0;this.cy=0;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let pos=params.get(FlipperElement.POSITION_PROPERTY);
this.cx=MathUtils.asFloat$1(pos.get(0));
this.cy=MathUtils.asFloat$1(pos.get(1));
this.flipperLength=MathUtils.asFloat$1(params.get(FlipperElement.LENGTH_PROPERTY));
this.upspeed=MathUtils.asFloat$1(params.get(FlipperElement.UP_SPEED_PROPERTY));
this.downspeed=MathUtils.asFloat$1(params.get(FlipperElement.DOWN_SPEED_PROPERTY));
let minAngle=MathUtils.toRadiansF$1(MathUtils.asFloat$1(params.get(FlipperElement.MIN_ANGLE_PROPERTY)));
let maxAngle=MathUtils.toRadiansF$1(MathUtils.asFloat$1(params.get(FlipperElement.MAX_ANGLE_PROPERTY)));
this.flipperDownAngle=(this.isReversed$0()?-minAngle:minAngle);
this.flipperUpAngle=(this.isReversed$0()?-maxAngle:maxAngle);
}
createBodies$1(world){this.anchorBody=Box2DFactory.createCircle$5(world,this.cx,this.cy,0.05,true);
let ext=(this.isReversed$0()?0.05:-0.05);
let startX=(this.cx+ext*$Math.cos(this.flipperDownAngle));
let endX=(this.cx+this.flipperLength*$Math.cos(this.flipperDownAngle));
let startY=(this.cy+ext*$Math.sin(this.flipperDownAngle));
let endY=(this.cy+this.flipperLength*$Math.sin(this.flipperDownAngle));
let midX=(startX+endX)/2;
let midY=(startY+endY)/2;
let flipperBodyLength=$Math.abs(this.flipperLength)+$Math.abs(ext);
this.flipperBody=Box2DFactory.createWall$6(world,midX-flipperBodyLength/2,midY-0.12,midX+flipperBodyLength/2,midY+0.12,this.flipperDownAngle);
this.flipperBody.setType($BodyType.DynamicBody);
this.flipperBody.setBullet(true);
this.flipperBody.getFixtureList().get(0).setDensity(5.0);
this.jointDef=new $RevoluteJointDef();
this.jointDef.initialize(this.anchorBody,this.flipperBody,new $Vector2(this.cx,this.cy));
this.jointDef.enableLimit=true;
this.jointDef.enableMotor=true;
if(this.isReversed$0()){this.jointDef.lowerAngle=this.flipperUpAngle-this.flipperDownAngle;
this.jointDef.upperAngle=0;
} else {this.jointDef.lowerAngle=0;
this.jointDef.upperAngle=this.flipperUpAngle-this.flipperDownAngle;
}this.jointDef.maxMotorTorque=1000.0;
this.joint=world.createJoint(this.jointDef);
this.flipperBodySet=$Collections.singletonList(this.flipperBody);
this.setEffectiveMotorSpeed$1(-this.downspeed);
}
isReversed$0(){return (this.flipperLength<0);
}
isLeftFlipper$0(){return !this.isReversed$0();
}
isRightFlipper$0(){return this.isReversed$0();
}
getEffectiveMotorSpeed$0(){let speed=this.joint.getMotorSpeed();
return ((this.isReversed$0())?-speed:speed);
}
setEffectiveMotorSpeed$1(speed){if(this.isReversed$0())speed=-speed;
this.joint.setMotorSpeed(speed);
}
getBodies$0(){return this.flipperBodySet;
}
shouldCallTick$0(){return true;
}
tick$2(field,nanos){super.tick$2(field,nanos);
if(this.getEffectiveMotorSpeed$0()>0.5){let topAngle=((this.isReversed$0())?this.jointDef.lowerAngle:this.jointDef.upperAngle);
if($Math.abs(topAngle-this.joint.getJointAngle())<0.05){this.setEffectiveMotorSpeed$1(0.5);
}}}
isFlipperEngaged$0(){return this.getEffectiveMotorSpeed$0()>0;
}
setFlipperEngaged$1(active){if(active!==this.isFlipperEngaged$0()){let speed=((active)?this.upspeed:-this.downspeed);
this.setEffectiveMotorSpeed$1(speed);
}}
draw$2(field,renderer){let position=this.anchorBody.getPosition();
let jointAngle=MathUtils.clamp$3(this.joint.getJointAngle(),this.jointDef.lowerAngle,this.jointDef.upperAngle);
let actualAngle=this.flipperDownAngle+jointAngle;
let x1=position.x;
let y1=position.y;
let x2=position.x+this.flipperLength*$Math.cos(actualAngle);
let y2=position.y+this.flipperLength*$Math.sin(actualAngle);
renderer.drawLine$5_float_float_float_float_int(x1,y1,x2,y2,this.currentColor$1(FlipperElement.DEFAULT_COLOR));
}
}
$st(FlipperElement,'POSITION_PROPERTY',()=>"position");
$st(FlipperElement,'LENGTH_PROPERTY',()=>"length");
$st(FlipperElement,'MIN_ANGLE_PROPERTY',()=>"minangle");
$st(FlipperElement,'MAX_ANGLE_PROPERTY',()=>"maxangle");
$st(FlipperElement,'UP_SPEED_PROPERTY',()=>"upspeed");
$st(FlipperElement,'DOWN_SPEED_PROPERTY',()=>"downspeed");
$st(FlipperElement,'DEFAULT_COLOR',()=>Color.fromRGB$3(0,255,0));
class DropTargetGroupElement extends FieldElement{constructor(){super();this.allBodies=new $ArrayList();this.positions=null;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let positionList=this.getRawParameterValueForKey$1(DropTargetGroupElement.POSITIONS_PROPERTY);
if(positionList!=null&&!positionList.isEmpty()){this.positions=$arr([positionList.size()],null);
for(let i=0;i<positionList.size();i++){let coords=positionList.get(i);
this.positions[i]=[MathUtils.asFloat$1(coords.get(0)),MathUtils.asFloat$1(coords.get(1)),MathUtils.asFloat$1(coords.get(2)),MathUtils.asFloat$1(coords.get(3))];
}} else {let wallStart=this.getFloatArrayParameterValueForKey$1(DropTargetGroupElement.WALL_START_PROPERTY);
let wallEnd=this.getFloatArrayParameterValueForKey$1(DropTargetGroupElement.WALL_END_PROPERTY);
let gapFromWall=this.getFloatParameterValueForKey$1(DropTargetGroupElement.GAP_FROM_WALL_PROPERTY);
let startDistanceAlongWall=this.getFloatParameterValueForKey$1(DropTargetGroupElement.START_DISTANCE_ALONG_WALL_PROPERTY);
let targetWidth=this.getFloatParameterValueForKey$1(DropTargetGroupElement.TARGET_WIDTH_PROPERTY);
let gapBetweenTargets=this.getFloatParameterValueForKey$1(DropTargetGroupElement.GAP_BETWEEN_TARGETS_PROPERTY);
let numTargets=this.getIntParameterValueForKey$1(DropTargetGroupElement.NUM_TARGETS_PROPERTY);
this.positions=$arr([numTargets],null);
let wallAngle=$Math.atan2(wallEnd[1]-wallStart[1],wallEnd[0]-wallStart[0]);
let perpToWallAngle=wallAngle+MathUtils.TAU/4;
for(let i=0;i<numTargets;i++){let alongWallStart=startDistanceAlongWall+i*(targetWidth+gapBetweenTargets);
let alongWallEnd=alongWallStart+targetWidth;
let gapX=gapFromWall*$Math.cos(perpToWallAngle);
let gapY=gapFromWall*$Math.sin(perpToWallAngle);
let x1=(wallStart[0]+(alongWallStart*$Math.cos(wallAngle))+gapX);
let y1=(wallStart[1]+(alongWallStart*$Math.sin(wallAngle))+gapY);
let x2=(wallStart[0]+(alongWallEnd*$Math.cos(wallAngle))+gapX);
let y2=(wallStart[1]+(alongWallEnd*$Math.sin(wallAngle))+gapY);
this.positions[i]=[x1,y1,x2,y2];
}}}
createBodies$1(world){for(const parray of this.positions){let restitution=0.0;
let wallBody=Box2DFactory.createThinWall$6(world,parray[0],parray[1],parray[2],parray[3],restitution);
this.allBodies.add(wallBody);
}}
getBodies$0(){return this.allBodies;
}
allTargetsHit$0(){let bsize=this.allBodies.size();
for(let i=0;i<bsize;i++){if(this.allBodies.get(i).isActive())return false;
}return true;
}
handleCollision$3(ball,bodyHit,field){bodyHit.setActive(false);
if(this.allTargetsHit$0()){field.getDelegate$0().allDropTargetsInGroupHit$3(field,this,ball);
let restoreTime=MathUtils.asFloat$1(this.parameters.get(DropTargetGroupElement.RESET_DELAY_PROPERTY));
if(restoreTime>0){field.scheduleAction$2(Math.trunc((restoreTime*1000)),((...a)=>this.makeAllTargetsVisible$0(...a)));
}}}
makeAllTargetsVisible$0(){let bsize=this.allBodies.size();
for(let i=0;i<bsize;i++){this.allBodies.get(i).setActive(true);
}}
draw$2(field,renderer){let color=this.currentColor$1(DropTargetGroupElement.DEFAULT_COLOR);
let bsize=this.allBodies.size();
for(let i=0;i<bsize;i++){let body=this.allBodies.get(i);
if(body.isActive()){let parray=this.positions[i];
renderer.drawLine$5_float_float_float_float_int(parray[0],parray[1],parray[2],parray[3],color);
}}}
}
$st(DropTargetGroupElement,'POSITIONS_PROPERTY',()=>"positions");
$st(DropTargetGroupElement,'WALL_START_PROPERTY',()=>"wallStart");
$st(DropTargetGroupElement,'WALL_END_PROPERTY',()=>"wallEnd");
$st(DropTargetGroupElement,'GAP_FROM_WALL_PROPERTY',()=>"gapFromWall");
$st(DropTargetGroupElement,'START_DISTANCE_ALONG_WALL_PROPERTY',()=>"startDistanceAlongWall");
$st(DropTargetGroupElement,'TARGET_WIDTH_PROPERTY',()=>"targetWidth");
$st(DropTargetGroupElement,'GAP_BETWEEN_TARGETS_PROPERTY',()=>"gapBetweenTargets");
$st(DropTargetGroupElement,'RESET_DELAY_PROPERTY',()=>"reset");
$st(DropTargetGroupElement,'NUM_TARGETS_PROPERTY',()=>"numTargets");
$st(DropTargetGroupElement,'DEFAULT_COLOR',()=>Color.fromRGB$3(0,255,0));
class Box2DFactory extends $Obj{constructor(){super();}
$c$0(){0;
return this;}
static createCircle$5(world,x,y,radius,isStatic){let sd=new $CircleShape();
sd.setRadius(radius);
let fdef=new $FixtureDef();
fdef.shape=sd;
fdef.density=1.0;
fdef.friction=0.3;
fdef.restitution=0.6;
let bd=new $BodyDef();
bd.allowSleep=true;
bd.position.set(x,y);
let body=world.createBody(bd);
body.createFixture(fdef);
if(isStatic){body.setType($BodyType.StaticBody);
} else {body.setType($BodyType.DynamicBody);
}return body;
}
static createWall$6(world,xmin,ymin,xmax,ymax,angle){return Box2DFactory.createWall$8(world,xmin,ymin,xmax,ymax,angle,0.0,Box2DFactory.DEFAULT_WALL_FRICTION);
}
static createWall$7(world,xmin,ymin,xmax,ymax,angle,restitution){return Box2DFactory.createWall$8(world,xmin,ymin,xmax,ymax,angle,restitution,Box2DFactory.DEFAULT_WALL_FRICTION);
}
static createWall$8(world,xmin,ymin,xmax,ymax,angle,restitution,friction){let cx=(xmin+xmax)/2;
let cy=(ymin+ymax)/2;
let hx=$Math.abs((xmax-xmin)/2);
let hy=$Math.abs((ymax-ymin)/2);
let wallshape=new $PolygonShape();
wallshape.setAsBox(hx,hy,new $Vector2(0.0,0.0),0.0);
let fdef=new $FixtureDef();
fdef.shape=wallshape;
fdef.density=1.0;
if(restitution>0)fdef.restitution=restitution;
fdef.friction=friction;
let bd=new $BodyDef();
bd.position.set(cx,cy);
let wall=world.createBody(bd);
wall.createFixture(fdef);
wall.setType($BodyType.StaticBody);
wall.setTransform(cx,cy,angle);
return wall;
}
static createThinWall$6(world,x1,y1,x2,y2,restitution){return Box2DFactory.createThinWall$7(world,x1,y1,x2,y2,restitution,Box2DFactory.DEFAULT_WALL_FRICTION);
}
static createThinWall$7(world,x1,y1,x2,y2,restitution,friction){let cx=(x1+x2)/2;
let cy=(y1+y2)/2;
let angle=$Math.atan2(y2-y1,x2-x1);
let mag=$Math.hypot(y2-y1,x2-x1);
return Box2DFactory.createWall$8(world,cx-mag/2,cy-0.05,cx+mag/2,cy+0.05,angle,restitution,friction);
}
}
$st(Box2DFactory,'DEFAULT_WALL_FRICTION',()=>0.2);
class SensorElement extends FieldElement{constructor(){super();this.xmin=0;this.ymin=0;this.xmax=0;this.ymax=0;this.layerTo=null;this.layerFrom=null;this.recordBallTimes=false;this.ballEntryTimestamps=null;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let rectPos=params.get(SensorElement.RECT_PROPERTY);
this.xmin=$Math.min(MathUtils.asFloat$1(rectPos.get(0)),MathUtils.asFloat$1(rectPos.get(2)));
this.ymin=$Math.min(MathUtils.asFloat$1(rectPos.get(1)),MathUtils.asFloat$1(rectPos.get(3)));
this.xmax=$Math.max(MathUtils.asFloat$1(rectPos.get(0)),MathUtils.asFloat$1(rectPos.get(2)));
this.ymax=$Math.max(MathUtils.asFloat$1(rectPos.get(1)),MathUtils.asFloat$1(rectPos.get(3)));
this.layerFrom=params.get(SensorElement.BALL_LAYER_FROM_PROPERTY);
this.layerTo=params.get(SensorElement.BALL_LAYER_TO_PROPERTY);
this.recordBallTimes=$eq($Boolean.TRUE,params.get(SensorElement.RECORD_BALL_TIMES_PROPERTY));
if(this.recordBallTimes){this.ballEntryTimestamps=new $WeakHashMap();
}}
createBodies$1(world){}
shouldCallTick$0(){return true;
}
ballInRange$1(ball){let bpos=ball.getPosition$0();
if(bpos.x<this.xmin||bpos.x>this.xmax||bpos.y<this.ymin||bpos.y>this.ymax){return false;
}if(this.layerFrom!=null&&Math.trunc(this.layerFrom)!==ball.getLayer$0()){return false;
}return true;
}
tick$2(field,nanos){let balls=field.getBalls$0();
for(let i=0;i<balls.size();i++){let ball=balls.get(i);
if(this.ballInRange$1(ball)){if(this.layerTo!=null){ball.moveToLayer$1(Math.trunc(this.layerTo));
}if(this.recordBallTimes&&!this.ballEntryTimestamps.containsKey(ball)){this.ballEntryTimestamps.put(ball,field.getGameTimeNanos$0());
}field.getDelegate$0().ballInSensorRange$3(field,this,ball);
ball.setMostRecentSensorId$1(this.getElementId$0());
} else {if(this.recordBallTimes){this.ballEntryTimestamps.remove(ball);
}}}}
getBodies$0(){return $Collections.emptyList();
}
draw$2(field,renderer){}
ballEntryTimeNanos$1(ball){return (this.ballEntryTimestamps!=null?this.ballEntryTimestamps.get(ball):null);
}
}
$st(SensorElement,'RECT_PROPERTY',()=>"rect");
$st(SensorElement,'BALL_LAYER_TO_PROPERTY',()=>"ballLayer");
$st(SensorElement,'BALL_LAYER_FROM_PROPERTY',()=>"ballLayerFrom");
$st(SensorElement,'RECORD_BALL_TIMES_PROPERTY',()=>"recordBallTimes");
class WallPathElement extends FieldElement{constructor(){super();this.wallBodies=new $ArrayList();this.xEndpoints=null;this.yEndpoints=null;this.restitution=0;this.friction=0;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let positions=params.get(WallPathElement.POSITIONS_PROPERTY);
let geometry=WallPathGeometry.fromPositions$2(positions,this.getBooleanParameterValueForKey$1(WallPathElement.CLOSED_PROPERTY));
this.xEndpoints=geometry.xPointsAsFloats$0();
this.yEndpoints=geometry.yPointsAsFloats$0();
this.restitution=MathUtils.asFloat$1(params.get(WallPathElement.RESTITUTION_PROPERTY));
this.friction=MathUtils.asFloat$2(params.get(WallPathElement.FRICTION_PROPERTY),Box2DFactory.DEFAULT_WALL_FRICTION);
}
createBodies$1(world){if(this.getBooleanParameterValueForKey$1(WallPathElement.IGNORE_BALL_PROPERTY)){return ;
}for(let i=1;i<this.xEndpoints.length;i++){let wall=Box2DFactory.createThinWall$7(world,this.xEndpoints[i-1],this.yEndpoints[i-1],this.xEndpoints[i],this.yEndpoints[i],this.restitution,this.friction);
this.wallBodies.add(wall);
}}
getBodies$0(){return this.wallBodies;
}
draw$2(field,renderer){let color=this.currentColor$1(FieldElement.DEFAULT_WALL_COLOR);
renderer.drawLinePath$3_floatA_floatA_int(this.xEndpoints,this.yEndpoints,color);
}
}
$st(WallPathElement,'POSITIONS_PROPERTY',()=>"positions");
$st(WallPathElement,'CLOSED_PROPERTY',()=>"closed");
$st(WallPathElement,'IGNORE_BALL_PROPERTY',()=>"ignoreBall");
$st(WallPathElement,'RESTITUTION_PROPERTY',()=>"restitution");
$st(WallPathElement,'FRICTION_PROPERTY',()=>"friction");
class WallArcElement extends FieldElement{constructor(){super();this.wallBodies=new $ArrayList();this.centerX=0;this.centerY=0;this.radiusX=0;this.radiusY=0;this.startAngle=0;this.endAngle=0;this.restitution=0;this.friction=0;this.xEndpoints=null;this.yEndpoints=null;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let centerPos=params.get(WallArcElement.CENTER_PROPERTY);
this.centerX=MathUtils.asFloat$1(centerPos.get(0));
this.centerY=MathUtils.asFloat$1(centerPos.get(1));
if(params.containsKey(WallArcElement.RADIUS_PROPERTY)){this.radiusX=this.radiusY=MathUtils.asFloat$1(params.get(WallArcElement.RADIUS_PROPERTY));
} else {this.radiusX=MathUtils.asFloat$1(params.get(WallArcElement.X_RADIUS_PROPERTY));
this.radiusY=MathUtils.asFloat$1(params.get(WallArcElement.Y_RADIUS_PROPERTY));
}let segments=params.get(WallArcElement.NUM_SEGMENTS_PROPERTY);
let numsegments=((segments!=null)?Math.trunc(segments):5);
this.startAngle=MathUtils.toRadiansF$1(MathUtils.asFloat$1(params.get(WallArcElement.MIN_ANGLE_PROPERTY)));
this.endAngle=MathUtils.toRadiansF$1(MathUtils.asFloat$1(params.get(WallArcElement.MAX_ANGLE_PROPERTY)));
this.restitution=MathUtils.asFloat$1(params.get(WallArcElement.RESTITUTION_PROPERTY));
this.friction=MathUtils.asFloat$2(params.get(WallArcElement.FRICTION_PROPERTY),Box2DFactory.DEFAULT_WALL_FRICTION);
let diff=this.endAngle-this.startAngle;
this.xEndpoints=$arr([numsegments+1],0);
this.yEndpoints=$arr([numsegments+1],0);
for(let i=0;i<=numsegments;i++){let angle=this.startAngle+i*diff/numsegments;
this.xEndpoints[i]=this.centerX+this.radiusX*$Math.cos(angle);
this.yEndpoints[i]=this.centerY+this.radiusY*$Math.sin(angle);
}}
createBodies$1(world){if(this.getBooleanParameterValueForKey$1(WallArcElement.IGNORE_BALL_PROPERTY)){return ;
}for(let i=1;i<this.xEndpoints.length;i++){let wall=Box2DFactory.createThinWall$7(world,this.xEndpoints[i-1],this.yEndpoints[i-1],this.xEndpoints[i],this.yEndpoints[i],this.restitution,this.friction);
this.wallBodies.add(wall);
}}
getBodies$0(){return this.wallBodies;
}
draw$2(field,renderer){let color=this.currentColor$1(FieldElement.DEFAULT_WALL_COLOR);
if(renderer.canDrawArc$0()){renderer.drawArc$7_float_float_float_float_float_float_int(this.centerX,this.centerY,this.radiusX,this.radiusY,this.startAngle,this.endAngle,color);
} else {renderer.drawLinePath$3_floatA_floatA_int(this.xEndpoints,this.yEndpoints,color);
}}
}
$st(WallArcElement,'CENTER_PROPERTY',()=>"center");
$st(WallArcElement,'RADIUS_PROPERTY',()=>"radius");
$st(WallArcElement,'X_RADIUS_PROPERTY',()=>"xradius");
$st(WallArcElement,'Y_RADIUS_PROPERTY',()=>"yradius");
$st(WallArcElement,'NUM_SEGMENTS_PROPERTY',()=>"segments");
$st(WallArcElement,'MIN_ANGLE_PROPERTY',()=>"minangle");
$st(WallArcElement,'MAX_ANGLE_PROPERTY',()=>"maxangle");
$st(WallArcElement,'IGNORE_BALL_PROPERTY',()=>"ignoreBall");
$st(WallArcElement,'RESTITUTION_PROPERTY',()=>"restitution");
$st(WallArcElement,'FRICTION_PROPERTY',()=>"friction");
class BumperElement extends FieldElement{constructor(){super();this.bumperBody=null;this.bumperBodySet=null;this.radius=0;this.outerRadius=0;this.cx=0;this.cy=0;this.kick=0;this.outerColor=0;this.newOuterColor=null;this.inactiveLayerOuterColor=null;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let pos=params.get(BumperElement.POSITION_PROPERTY);
this.radius=MathUtils.asFloat$1(params.get(BumperElement.RADIUS_PROPERTY));
this.outerRadius=MathUtils.asFloat$1(params.get(BumperElement.OUTER_RADIUS_PROPERTY));
this.cx=MathUtils.asFloat$1(pos.get(0));
this.cy=MathUtils.asFloat$1(pos.get(1));
this.kick=MathUtils.asFloat$1(params.get(BumperElement.KICK_PROPERTY));
this.outerColor=(params.containsKey(BumperElement.OUTER_COLOR_PROPERTY)?Color.fromList$1(params.get(BumperElement.OUTER_COLOR_PROPERTY)):BumperElement.DEFAULT_OUTER_COLOR);
if(params.containsKey(BumperElement.INACTIVE_LAYER_OUTER_COLOR_PROPERTY)){this.inactiveLayerOuterColor=Color.fromList$1(params.get(BumperElement.INACTIVE_LAYER_OUTER_COLOR_PROPERTY));
}}
createBodies$1(world){if(this.radius>0){this.bumperBody=Box2DFactory.createCircle$5(world,this.cx,this.cy,this.radius,true);
this.bumperBodySet=$Collections.singletonList(this.bumperBody);
} else {this.bumperBodySet=$Collections.emptyList();
}}
getBodies$0(){return this.bumperBodySet;
}
shouldCallTick$0(){return true;
}
impulseForBall$1(ball){if(this.kick<=0.01)return null;
let ballpos=ball.getPosition$0();
let thisPos=this.bumperBody.getPosition();
let ix=ballpos.x-thisPos.x;
let iy=ballpos.y-thisPos.y;
let mag=$Math.hypot(ix,iy);
let scale=this.kick/mag;
return new $Vector2(ix*scale,iy*scale);
}
handleCollision$3(ball,bodyHit,field){let impulse=this.impulseForBall$1(ball);
if(impulse!=null){ball.applyLinearImpulse$1(impulse);
this.flashForNanos$1(100000000);
}}
getCenter$0(){return new $Vector2(this.cx,this.cy);
}
setCenter$2(cx,cy){this.cx=cx;
this.cy=cy;
if(this.bumperBody!=null){this.bumperBody.setTransform(cx,cy,this.bumperBody.getAngle());
}}
setNewOuterColor$1(color){this.newOuterColor=color;
}
draw$2(field,renderer){if(this.outerRadius>0){let baseOuterColor=(this.newOuterColor!=null?this.newOuterColor:this.outerColor);
let currentOuterColor=this.colorApplyingLayerOrFlash$2(baseOuterColor,this.inactiveLayerOuterColor);
renderer.fillCircle$4_float_float_float_int(this.cx,this.cy,this.outerRadius,currentOuterColor);
}if(this.radius>0){let currentInnerColor=this.currentColor$1(BumperElement.DEFAULT_COLOR);
renderer.fillCircle$4_float_float_float_int(this.cx,this.cy,this.radius,currentInnerColor);
}}
}
$st(BumperElement,'POSITION_PROPERTY',()=>"position");
$st(BumperElement,'RADIUS_PROPERTY',()=>"radius");
$st(BumperElement,'KICK_PROPERTY',()=>"kick");
$st(BumperElement,'OUTER_RADIUS_PROPERTY',()=>"outerRadius");
$st(BumperElement,'OUTER_COLOR_PROPERTY',()=>"outerColor");
$st(BumperElement,'INACTIVE_LAYER_OUTER_COLOR_PROPERTY',()=>"inactiveLayerOuterColor");
$st(BumperElement,'DEFAULT_COLOR',()=>Color.fromRGB$3(0,0,255));
$st(BumperElement,'DEFAULT_OUTER_COLOR',()=>Color.fromRGBA$4(0,0,255,128));
class WallElement extends FieldElement{constructor(){super();this.wallBody=null;this.bodySet=null;this.x1=0;this.y1=0;this.x2=0;this.y2=0;this.kick=0;this.length=0;this.killBall=false;this.retractWhenHit=false;this.restitution=0;this.friction=0;this.disabled=false;this.ignoreBall=false;this.visible=true;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let pos=params.get(WallElement.POSITION_PROPERTY);
this.x1=MathUtils.asFloat$1(pos.get(0));
this.y1=MathUtils.asFloat$1(pos.get(1));
this.x2=MathUtils.asFloat$1(pos.get(2));
this.y2=MathUtils.asFloat$1(pos.get(3));
this.length=$Math.hypot(this.x2-this.x1,this.y2-this.y1);
this.restitution=MathUtils.asFloat$1(params.get(WallElement.RESTITUTION_PROPERTY));
this.friction=MathUtils.asFloat$2(params.get(WallElement.FRICTION_PROPERTY),Box2DFactory.DEFAULT_WALL_FRICTION);
this.kick=MathUtils.asFloat$1(params.get(WallElement.KICK_PROPERTY));
this.killBall=($eq($Boolean.TRUE,params.get(WallElement.KILL_PROPERTY)));
this.retractWhenHit=($eq($Boolean.TRUE,params.get(WallElement.RETRACT_WHEN_HIT_PROPERTY)));
this.disabled=$eq($Boolean.TRUE,params.get(WallElement.DISABLED_PROPERTY));
this.ignoreBall=$eq($Boolean.TRUE,params.get(WallElement.IGNORE_BALL_PROPERTY));
}
createBodies$1(world){if(this.ignoreBall){this.bodySet=$Collections.emptyList();
return ;
}this.wallBody=Box2DFactory.createThinWall$7(world,this.x1,this.y1,this.x2,this.y2,this.restitution,this.friction);
this.bodySet=$Collections.singletonList(this.wallBody);
if(this.disabled){this.setRetracted$1(true);
}}
isRetracted$0(){return this.wallBody!=null&&!this.wallBody.isActive();
}
setRetracted$1(retracted){if(retracted!==this.isRetracted$0()){this.wallBody.setActive(!retracted);
}}
setVisible$1(visible){this.visible=visible;
}
getBodies$0(){return this.bodySet;
}
shouldCallTick$0(){return (super.shouldCallTick$0()||this.kick>0.01);
}
impulseForBall$1(ball){if(this.kick<=0.01)return null;
let ix=this.y2-this.y1;
let iy=this.x1-this.x2;
let mag=$Math.hypot(ix,iy);
let scale=this.kick/mag;
ix*=scale;
iy*=scale;
let ballpos=ball.getPosition$0();
let diffx=ballpos.x-this.x1;
let diffy=ballpos.y-this.y1;
let dotprod=diffx*ix+diffy*iy;
if(dotprod<0){ix=-ix;
iy=-iy;
}return new $Vector2(ix,iy);
}
handleCollision$3(ball,bodyHit,field){if(this.retractWhenHit){this.setRetracted$1(true);
}if(this.killBall){field.removeBall$1(ball);
} else {let impulse=this.impulseForBall$1(ball);
if(impulse!=null){ball.applyLinearImpulse$1(impulse);
this.flashForNanos$1(100000000);
}}}
setStartAndDirection$4(x1,y1,x2,y2){this.setStartAndAngle$3(x1,y1,$Math.atan2(y2-y1,x2-x1));
}
setStartAndAngle$3(x1,y1,angle){this.x1=x1;
this.y1=y1;
this.x2=x1+(this.length*$Math.cos(angle));
this.y2=y1+(this.length*$Math.sin(angle));
this.wallBody.setTransform((x1+this.x2)/2.0,(y1+this.y2)/2.0,angle);
}
draw$2(field,renderer){if(!this.visible||this.isRetracted$0())return ;
renderer.drawLine$5_float_float_float_float_int(this.x1,this.y1,this.x2,this.y2,this.currentColor$1(FieldElement.DEFAULT_WALL_COLOR));
}
}
$st(WallElement,'POSITION_PROPERTY',()=>"position");
$st(WallElement,'RESTITUTION_PROPERTY',()=>"restitution");
$st(WallElement,'FRICTION_PROPERTY',()=>"friction");
$st(WallElement,'KICK_PROPERTY',()=>"kick");
$st(WallElement,'KILL_PROPERTY',()=>"kill");
$st(WallElement,'RETRACT_WHEN_HIT_PROPERTY',()=>"retractWhenHit");
$st(WallElement,'IGNORE_BALL_PROPERTY',()=>"ignoreBall");
$st(WallElement,'DISABLED_PROPERTY',()=>"disabled");
class WallPathGeometry$PointList extends $Obj{constructor(){super();this.xs=new $ArrayList();this.ys=new $ArrayList();}
$c$0(){0;
return this;}
add$2(x,y){let last=this.xs.size()-1;
if(last>=0&&$Math.hypot(x-this.xs.get(last),y-this.ys.get(last))<WallPathGeometry.MIN_POINT_DISTANCE){return ;
}this.xs.add(x);
this.ys.add(y);
}
xArray$0(){return WallPathGeometry$PointList.toArray$1(this.xs);
}
yArray$0(){return WallPathGeometry$PointList.toArray$1(this.ys);
}
static toArray$1(values){let result=$arr([values.size()],0);
for(let i=0;i<result.length;i++){result[i]=values.get(i);
}return result;
}
}
class WallPathGeometry extends $Obj{constructor(){super();this.xs=null;this.ys=null;this.hasCurves=false;}
$c$3(xs,ys,hasCurves){0;
this.xs=xs;
this.ys=ys;
this.hasCurves=hasCurves;
return this;}
numPoints$0(){return this.xs.length;
}
getX$1(index){return this.xs[index];
}
getY$1(index){return this.ys[index];
}
hasCurves$0(){return this.hasCurves;
}
xPointsAsFloats$0(){return WallPathGeometry.toFloats$1(this.xs);
}
yPointsAsFloats$0(){return WallPathGeometry.toFloats$1(this.ys);
}
static toFloats$1(values){let result=$arr([values.length],0);
for(let i=0;i<values.length;i++){result[i]=values[i];
}return result;
}
static curveDistanceBefore$1(position){return ((position.size()>2)?MathUtils.asDouble$1(position.get(2)):0);
}
static curveDistanceAfter$1(position){if(position.size()>3)return MathUtils.asDouble$1(position.get(3));
return ((position.size()>2)?MathUtils.asDouble$1(position.get(2)):0);
}
static fromPositions$1(positions){return WallPathGeometry.fromPositions$2(positions,false);
}
static fromPositions$2(positions,closed){let n=positions.size();
let px=$arr([n],0);
let py=$arr([n],0);
let distBefore=$arr([n],0);
let distAfter=$arr([n],0);
for(let i=0;i<n;i++){let pos=positions.get(i);
px[i]=MathUtils.asDouble$1(pos.get(0));
py[i]=MathUtils.asDouble$1(pos.get(1));
}if(closed&&n>1&&$Math.hypot(px[n-1]-px[0],py[n-1]-py[0])<WallPathGeometry.MIN_POINT_DISTANCE){n--;
}closed=closed&&n>=3;
for(let i=0;i<n;i++){if(closed||(i>0&&i<n-1)){let pos=positions.get(i);
distBefore[i]=$Math.max(0,WallPathGeometry.curveDistanceBefore$1(pos));
distAfter[i]=$Math.max(0,WallPathGeometry.curveDistanceAfter$1(pos));
}}let numSegments=(closed?n:n-1);
for(let i=0;i<numSegments;i++){let next=(i+1)%n;
let length=$Math.hypot(px[next]-px[i],py[next]-py[i]);
let total=distAfter[i]+distBefore[next];
if(total>length){let scale=length/total;
distAfter[i]*=scale;
distBefore[next]*=scale;
}}let points=new WallPathGeometry$PointList().$c$0();
let hasCurves=false;
for(let i=0;i<n;i++){let isCorner=closed||(i>0&&i<n-1);
let prev=(i+n-1)%n;
let next=(i+1)%n;
if(isCorner&&WallPathGeometry.addCurve$9(points,px[prev],py[prev],px[i],py[i],px[next],py[next],distBefore[i],distAfter[i])){hasCurves=true;
} else {points.add$2(px[i],py[i]);
}}if(closed){points.add$2(points.xs.get(0),points.ys.get(0));
}return new WallPathGeometry().$c$3(points.xArray$0(),points.yArray$0(),hasCurves);
}
static addCurve$9(points,x0,y0,cx,cy,x2,y2,distBefore,distAfter){if(distBefore<=0||distAfter<=0)return false;
let inLength=$Math.hypot(cx-x0,cy-y0);
let outLength=$Math.hypot(x2-cx,y2-cy);
if(inLength===0||outLength===0)return false;
let inX=(cx-x0)/inLength;
let inY=(cy-y0)/inLength;
let outX=(x2-cx)/outLength;
let outY=(y2-cy)/outLength;
let cosTurn=$Math.max(-1,$Math.min(1,inX*outX+inY*outY));
let turnAngle=$Math.acos(cosTurn);
if(turnAngle<WallPathGeometry.MIN_TURN_ANGLE)return false;
let startX=cx-inX*distBefore;
let startY=cy-inY*distBefore;
let endX=cx+outX*distAfter;
let endY=cy+outY*distAfter;
let weight=$Math.cos(turnAngle/2);
let numSegments=$Math.max(2,Math.trunc($Math.ceil($Math.toDegrees(turnAngle)/WallPathGeometry.DEGREES_PER_SEGMENT)));
let aX=cx-startX;
let aY=cy-startY;
let bX=endX-cx;
let bY=endY-cy;
let orientation=$Math.signum(aX*bY-aY*bX);
for(let i=0;i<=numSegments;i++){let t=((i===0)?0:((i===numSegments)?1:WallPathGeometry.tForTangentAngle$7(aX,aY,bX,bY,weight,orientation,turnAngle*i/numSegments)));
let b0=(1-t)*(1-t);
let b1=2*t*(1-t)*weight;
let b2=t*t;
let denom=b0+b1+b2;
points.add$2((b0*startX+b1*cx+b2*endX)/denom,(b0*startY+b1*cy+b2*endY)/denom);
}return true;
}
static tForTangentAngle$7(aX,aY,bX,bY,weight,orientation,targetAngle){let aLength=$Math.hypot(aX,aY);
let uX=aX/aLength;
let uY=aY/aLength;
let lo=0;
let hi=1;
for(let iter=0;iter<50;iter++){let t=(lo+hi)/2;
let c0=weight*(1-t)*(1-t);
let c1=t*(1-t);
let c2=weight*t*t;
let dX=c0*aX+c1*(aX+bX)+c2*bX;
let dY=c0*aY+c1*(aY+bY)+c2*bY;
let angle=$Math.atan2(orientation*(uX*dY-uY*dX),uX*dX+uY*dY);
if(angle<targetAngle){lo=t;
} else {hi=t;
}}return (lo+hi)/2;
}
}
$st(WallPathGeometry,'DEGREES_PER_SEGMENT',()=>5);
$st(WallPathGeometry,'MIN_TURN_ANGLE',()=>1.0E-4);
$st(WallPathGeometry,'MIN_POINT_DISTANCE',()=>1.0E-5);
class FieldElementCollection extends $Obj{constructor(){super();this.allElements=new $ArrayList();this.elementsById=new $HashMap();this.flipperElements=new $ArrayList();this.leftFlipperElements=new $ArrayList();this.rightFlipperElements=new $ArrayList();this.variables=new $HashMap();}
$c$0(){0;
return this;}
addElement$1(element){this.allElements.add(element);
if(element.getElementId$0()!=null){this.elementsById.put(element.getElementId$0(),element);
}if((element instanceof FlipperElement)){let flipper=element;
this.flipperElements.add(flipper);
((flipper.isLeftFlipper$0()?this.leftFlipperElements:this.rightFlipperElements)).add(flipper);
}}
setVariable$2(key,value){this.variables.put(key,value);
}
getAllElements$0(){return this.allElements;
}
getFlipperElements$0(){return this.flipperElements;
}
getLeftFlipperElements$0(){return this.leftFlipperElements;
}
getRightFlipperElements$0(){return this.rightFlipperElements;
}
getElementForId$1(id){return this.elementsById.get(id);
}
getVariable$1(key){if(!this.variables.containsKey(key)){throw new $IllegalArgumentException("Variable not set: "+key);
}return this.variables.get(key);
}
getVariableOrDefault$2(key,defaultValue){return ((this.variables.containsKey(key))?this.variables.get(key):defaultValue);
}
}
class SpinnerElement$Status extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(SpinnerElement$Status,'INACTIVE',()=>$en(new SpinnerElement$Status().$c$0(),'INACTIVE',0));
$st(SpinnerElement$Status,'ACTIVE_VISIBLE',()=>$en(new SpinnerElement$Status().$c$0(),'ACTIVE_VISIBLE',1));
$st(SpinnerElement$Status,'ACTIVE_INVISIBLE',()=>$en(new SpinnerElement$Status().$c$0(),'ACTIVE_INVISIBLE',2));
$st(SpinnerElement$Status,'$vals',()=>[SpinnerElement$Status.INACTIVE,SpinnerElement$Status.ACTIVE_VISIBLE,SpinnerElement$Status.ACTIVE_INVISIBLE]);
class SpinnerElement extends FieldElement{constructor(){super();this.cx=0;this.cy=0;this.radius=0;this.minActivationSpeed=0;this.baseCyclesPerSecond=0;this.minCyclesPerSecond=0;this.currentCyclesPerSecond=0;this.speedDecayRate=0;this.status=SpinnerElement$Status.INACTIVE;this.nanosToNextCycle=0;this.nanosSinceLastScoreAnimation=0;}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){let pos=params.get(SpinnerElement.CENTER_PROPERTY);
this.radius=MathUtils.asFloat$1(params.get(SpinnerElement.RADIUS_PROPERTY));
this.cx=MathUtils.asFloat$1(pos.get(0));
this.cy=MathUtils.asFloat$1(pos.get(1));
this.minActivationSpeed=MathUtils.asFloat$2(params.get(SpinnerElement.MIN_ACTIVATION_SPEED_PROPERTY),4.0);
this.baseCyclesPerSecond=MathUtils.asFloat$2(params.get(SpinnerElement.BASE_CYCLES_PER_SECOND_PROPERTY),8.0);
this.minCyclesPerSecond=MathUtils.asFloat$2(params.get(SpinnerElement.MIN_CYCLES_PER_SECOND_PROPERTY),1.5);
this.speedDecayRate=MathUtils.asFloat$2(params.get(SpinnerElement.SPEED_DECAY_RATE_PROPERTY),0.9);
}
createBodies$1(world){}
getBodies$0(){return $Collections.emptyList();
}
draw$2(field,renderer){if(this.status===SpinnerElement$Status.ACTIVE_VISIBLE){renderer.fillCircle$4_float_float_float_int(this.cx,this.cy,this.radius,this.currentColor$1(SpinnerElement.DEFAULT_COLOR));
}}
ballInActivationRange$1(field){let balls=field.getBalls$0();
for(let i=0;i<balls.size();i++){let b=balls.get(i);
let bpos=b.getPosition$0();
let dist2=(bpos.x-this.cx)*(bpos.x-this.cx)+(bpos.y-this.cy)*(bpos.y-this.cy);
if(dist2<=this.radius*this.radius){let ballSpeed=b.getLinearVelocity$0().len();
if(ballSpeed>=this.minActivationSpeed){return b;
}}}return null;
}
startSpinnerForBall$1(b){;let ballSpeed=b.getLinearVelocity$0().len();
this.currentCyclesPerSecond=(ballSpeed/this.minActivationSpeed)*this.baseCyclesPerSecond;
this.nanosToNextCycle=Math.trunc((1000000000/this.currentCyclesPerSecond));
this.nanosSinceLastScoreAnimation=SpinnerElement.MIN_NANOS_BETWEEN_SCORE_ANIMATIONS;
this.status=SpinnerElement$Status.ACTIVE_INVISIBLE;
}
shouldCallTick$0(){return true;
}
tick$2(field,nanos){if(this.status===SpinnerElement$Status.INACTIVE){let b=this.ballInActivationRange$1(field);
if(b!=null){this.startSpinnerForBall$1(b);
field.getDelegate$0().spinnerActivated$3(field,this,b);
}} else {this.nanosToNextCycle-=nanos;
this.nanosSinceLastScoreAnimation+=nanos;
if(this.nanosToNextCycle<=0){this.status=((this.status===SpinnerElement$Status.ACTIVE_VISIBLE)?SpinnerElement$Status.ACTIVE_INVISIBLE:SpinnerElement$Status.ACTIVE_VISIBLE);
if(this.nanosSinceLastScoreAnimation>=SpinnerElement.MIN_NANOS_BETWEEN_SCORE_ANIMATIONS){field.addScoreWithAnimation$3(this.score,this.cx,this.cy);
this.nanosSinceLastScoreAnimation=0;
} else {field.addScore$1(this.score);
}this.currentCyclesPerSecond*=this.speedDecayRate;
this.nanosToNextCycle=Math.trunc((1000000000/this.currentCyclesPerSecond));
if(this.status===SpinnerElement$Status.ACTIVE_INVISIBLE&&this.currentCyclesPerSecond<this.minCyclesPerSecond){this.status=SpinnerElement$Status.INACTIVE;
}}}}
}
$st(SpinnerElement,'CENTER_PROPERTY',()=>"position");
$st(SpinnerElement,'RADIUS_PROPERTY',()=>"radius");
$st(SpinnerElement,'MIN_ACTIVATION_SPEED_PROPERTY',()=>"minActivationSpeed");
$st(SpinnerElement,'BASE_CYCLES_PER_SECOND_PROPERTY',()=>"baseCyclesPerSecond");
$st(SpinnerElement,'MIN_CYCLES_PER_SECOND_PROPERTY',()=>"minCyclesPerSecond");
$st(SpinnerElement,'SPEED_DECAY_RATE_PROPERTY',()=>"speedDecayRate");
$st(SpinnerElement,'MIN_NANOS_BETWEEN_SCORE_ANIMATIONS',()=>250000000);
$st(SpinnerElement,'DEFAULT_COLOR',()=>Color.fromRGB$3(224,224,224));
class RolloverGroupElement$Rollover extends $Obj{constructor(){super();this.position=null;this.radius=0;this.radiusSquared=0;this.color=null;this.score=0;this.resetDelay=0;}
$c$0(){0;
return this;}
}
class RolloverGroupElement extends FieldElement{constructor(){super();this.cycleOnFlipper=false;this.canToggleOff=false;this.ignoreBall=false;this.defaultRadius=0;this.defaultResetDelay=0;this.rollovers=new $ArrayList();this.activeRollovers=new $ArrayList();this.rolloversHitOnPreviousTick=new $ArrayList();this.isVisible=true;this.rolloversHitByBall=new $ArrayList();this.allHitRollovers=new $ArrayList();this.newActiveRollovers=new $ArrayList();}
$c$0(){super.$c$0();
return this;}
finishCreateElement$2(params,collection){this.canToggleOff=$eq($Boolean.TRUE,params.get(RolloverGroupElement.TOGGLE_OFF_PROPERTY));
this.cycleOnFlipper=$eq($Boolean.TRUE,params.get(RolloverGroupElement.CYCLE_ON_FLIPPER_PROPERTY));
this.ignoreBall=$eq($Boolean.TRUE,params.get(RolloverGroupElement.IGNORE_BALL_PROPERTY));
this.defaultRadius=MathUtils.asFloat$1(params.get(RolloverGroupElement.RADIUS_PROPERTY));
this.defaultResetDelay=MathUtils.asFloat$1(params.get(RolloverGroupElement.RESET_DELAY_PROPERTY));
let rolloverMaps=params.get(RolloverGroupElement.ROLLOVERS_PROPERTY);
for(const rmap of rolloverMaps){let rollover=new RolloverGroupElement$Rollover().$c$0();
this.rollovers.add(rollover);
let pos=rmap.get(RolloverGroupElement.POSITION_PROPERTY);
rollover.position=new $Vector2(MathUtils.asFloat$1(pos.get(0)),MathUtils.asFloat$1(pos.get(1)));
rollover.radius=((rmap.containsKey(RolloverGroupElement.RADIUS_PROPERTY))?MathUtils.asFloat$1(rmap.get(RolloverGroupElement.RADIUS_PROPERTY)):this.defaultRadius);
rollover.color=((rmap.containsKey(RolloverGroupElement.COLOR_PROPERTY))?Color.fromList$1(rmap.get(RolloverGroupElement.COLOR_PROPERTY)):null);
rollover.score=((rmap.containsKey(RolloverGroupElement.SCORE_PROPERTY))?Math.trunc((rmap.get(RolloverGroupElement.SCORE_PROPERTY))):this.score);
rollover.resetDelay=((rmap.containsKey(RolloverGroupElement.RESET_DELAY_PROPERTY))?MathUtils.asFloat$1(rmap.get(RolloverGroupElement.RESET_DELAY_PROPERTY)):this.defaultResetDelay);
rollover.radiusSquared=rollover.radius*rollover.radius;
}}
createBodies$1(world){}
getBodies$0(){return $Collections.emptyList();
}
getRolloversHitByBall$2(ball,hitRollovers){hitRollovers.clear();
if(ball.getLayer$0()!==this.getLayer$0()){return ;
}let rsize=this.rollovers.size();
for(let i=0;i<rsize;i++){let rollover=this.rollovers.get(i);
let position=ball.getPosition$0();
let xdiff=position.x-rollover.position.x;
let ydiff=position.y-rollover.position.y;
let distanceSquared=xdiff*xdiff+ydiff*ydiff;
if(distanceSquared<=rollover.radiusSquared){hitRollovers.add(rollover);
}}}
allRolloversActive$0(){return this.activeRollovers.size()===this.rollovers.size();
}
activateFirstUnactivatedRollover$0(){let rsize=this.rollovers.size();
for(let i=0;i<rsize;i++){let rollover=this.rollovers.get(i);
if(!this.activeRollovers.contains(rollover)){this.activeRollovers.add(rollover);
break;
}}}
numberOfRollovers$0(){return this.rollovers.size();
}
isRolloverActiveAtIndex$1(index){return this.activeRollovers.contains(this.rollovers.get(index));
}
setRolloverActiveAtIndex$2(index,active){let r=this.rollovers.get(index);
if(active){if(!this.activeRollovers.contains(r))this.activeRollovers.add(r);
} else {this.activeRollovers.remove(r);
}}
getRolloverCenterAtIndex$1(index){return this.rollovers.get(index).position;
}
setRolloverCenterAtIndex$3(index,x,y){let r=this.rollovers.get(index);
r.position.x=x;
r.position.y=y;
}
getRolloverRadiusAtIndex$1(index){return this.rollovers.get(index).radius;
}
setRolloverRadiusAtIndex$2(index,radius){let r=this.rollovers.get(index);
r.radius=radius;
r.radiusSquared=radius*radius;
}
setRolloverColorAtIndex$2(index,color){this.rollovers.get(index).color=color;
}
shouldCallTick$0(){return true;
}
tick$2(field,nanos){super.tick$2(field,nanos);
if(this.ignoreBall)return ;
let allActivePrevious=this.allRolloversActive$0();
this.allHitRollovers.clear();
let balls=field.getBalls$0();
for(let i=0;i<balls.size();i++){let ball=balls.get(i);
this.getRolloversHitByBall$2(ball,this.rolloversHitByBall);
for(let j=0;j<this.rolloversHitByBall.size();j++){let r=this.rolloversHitByBall.get(j);
if(this.allHitRollovers.contains(r)){continue;
}this.allHitRollovers.add(r);
if(this.rolloversHitOnPreviousTick.contains(r)){continue;
}if(!this.activeRollovers.contains(r)){this.activeRollovers.add(r);
if(r.score!==0){field.addScoreWithAnimation$2(r.score,ball.getPosition$0());
}field.getAudioPlayer$0().playRollover$0();
if(r.resetDelay>0){field.scheduleAction$2(Math.trunc((r.resetDelay*1000)),(()=>(this.activeRollovers.remove(r))));
}if(!allActivePrevious&&this.allRolloversActive$0()){field.getDelegate$0().allRolloversInGroupActivated$3(field,this,ball);
}} else if(this.canToggleOff){this.activeRollovers.remove(r);
if(r.score!==0){field.addScoreWithAnimation$2(r.score,ball.getPosition$0());
}field.getAudioPlayer$0().playRollover$0();
}}}this.rolloversHitOnPreviousTick.clear();
this.rolloversHitOnPreviousTick.addAll(this.allHitRollovers);
}
flippersActivated$2(field,flippers){if(this.cycleOnFlipper){let hasRightFlipper=false;
for(let i=0;!hasRightFlipper&&i<flippers.size();i++){hasRightFlipper=flippers.get(i).isRightFlipper$0();
}this.cycleRollovers$1(hasRightFlipper);
}}
cycleRollovers$1(toRight){this.newActiveRollovers.clear();
for(let i=0;i<this.rollovers.size();i++){let prevIndex=((toRight)?(((i===0)?this.rollovers.size()-1:i-1)):(((i===this.rollovers.size()-1)?0:i+1)));
if(this.activeRollovers.contains(this.rollovers.get(prevIndex))){this.newActiveRollovers.add(this.rollovers.get(i));
}}this.activeRollovers.clear();
this.activeRollovers.addAll(this.newActiveRollovers);
}
setAllRolloversActivated$1(active){this.activeRollovers.clear();
if(active){this.activeRollovers.addAll(this.rollovers);
}}
getIgnoreBall$0(){return this.ignoreBall;
}
setIgnoreBall$1(ignore){this.ignoreBall=ignore;
}
getVisible$0(){return this.isVisible;
}
setVisible$1(visible){this.isVisible=visible;
}
draw$2(field,renderer){if(!this.isVisible)return ;
let groupColor=this.currentColor$1(RolloverGroupElement.DEFAULT_COLOR);
let numRollovers=this.rollovers.size();
for(let i=0;i<numRollovers;i++){let r=this.rollovers.get(i);
if(!this.activeRollovers.contains(r)){let color=((r.color!=null)?r.color:groupColor);
renderer.frameCircle$4_float_float_float_int(r.position.x,r.position.y,r.radius,color);
}}let numActive=this.activeRollovers.size();
for(let i=0;i<numActive;i++){let r=this.activeRollovers.get(i);
let color=((r.color!=null)?r.color:groupColor);
renderer.fillCircle$4_float_float_float_int(r.position.x,r.position.y,r.radius,color);
}}
}
$st(RolloverGroupElement,'TOGGLE_OFF_PROPERTY',()=>"toggleOff");
$st(RolloverGroupElement,'CYCLE_ON_FLIPPER_PROPERTY',()=>"cycleOnFlipper");
$st(RolloverGroupElement,'IGNORE_BALL_PROPERTY',()=>"ignoreBall");
$st(RolloverGroupElement,'RADIUS_PROPERTY',()=>"radius");
$st(RolloverGroupElement,'RESET_DELAY_PROPERTY',()=>"reset");
$st(RolloverGroupElement,'ROLLOVERS_PROPERTY',()=>"rollovers");
$st(RolloverGroupElement,'POSITION_PROPERTY',()=>"position");
$st(RolloverGroupElement,'COLOR_PROPERTY',()=>"color");
$st(RolloverGroupElement,'SCORE_PROPERTY',()=>"score");
$st(RolloverGroupElement,'DEFAULT_COLOR',()=>Color.fromRGB$3(0,255,0));
class Field$Delegate extends $Obj{constructor(){super();}
prepareForThumbnail$1(field){}
}
class Field$ScheduledAction extends $Obj{constructor(){super();this.actionTimeNanos=null;this.action=null;}
$c$0(){0;
return this;}
compareTo$1(another){return $cmp(this.actionTimeNanos,another.actionTimeNanos);
}
}
class Field extends $Obj{constructor(){super();this.layout=null;this.worlds=null;this.balls=null;this.shapes=null;this.scoreAnimations=null;this.bodyToFieldElement=null;this.fieldElementsByID=null;this.fieldElementsArray=null;this.fieldElementsToTick=null;this.RAND=new $Random();this.gameTimeNanos=0;this.scheduledActions=null;this.gameSpeedMultiplier=1.0;this.delegate=null;this.gameState=new GameState().$c$0();this.gameMessage=null;this.lastBallPositionsX=$arr([10],0);this.lastBallPositionsY=$arr([10],0);this.numLastBallPositions=0;this.nanosSinceBallMoved=-1;this.usedMercyBall=false;this.ballStartGameTimeNanos=null;this.multiballStartGameTimeNanos=null;this.lastBallLaunchGameTimeNanos=null;this.lostBallWallTimeMillis=null;this.lastMultiplerIncrementGameTimeNanos=null;this.zoomNanos=0;this.zoomCenter=null;this.milliTimeFn=null;this.audioPlayer=null;this.stringResolver=null;this.showBallTrails=false;this.showScoreAnimations=false;this.elementsInDrawOrder=new $ArrayList();this.drawOrdering=$Comparator.comparingInt(((o,...a)=>o.getLayer$0(...a))).thenComparingInt(((...a)=>Field.drawOrderRank$1(...a)));this.activatedFlippers=new $ArrayList();this.contactedBalls=new $ArrayList();this.contactedFixtures=new $ArrayList();}
$c$3(milliTimeFn,sr,player){0;
this.milliTimeFn=milliTimeFn;
this.stringResolver=sr;
this.audioPlayer=player;
return this;}
resolveString$2(key,...params){return $fi(this.stringResolver,'resolveString$2')(key,params);
}
resetForLayoutMap$2(layoutMap,delegateFn){this.worlds=new WorldLayers().$c$1(this);
this.layout=new FieldLayout().$c$2(layoutMap,this.worlds);
this.worlds.setGravity$1(new $Vector2(0.0,-this.layout.getGravity$0()));
this.balls=new $ArrayList();
this.shapes=new $ArrayList();
this.scoreAnimations=new $ArrayList();
this.scheduledActions=new $PriorityQueue();
this.gameTimeNanos=0;
this.bodyToFieldElement=new $HashMap();
this.fieldElementsByID=new $HashMap();
let tickElements=new $ArrayList();
for(const element of this.layout.getFieldElements$0()){if(element.getElementId$0()!=null){this.fieldElementsByID.put(element.getElementId$0(),element);
}for(const body of element.getBodies$0()){this.bodyToFieldElement.put(body,element);
}if(element.shouldCallTick$0()){tickElements.add(element);
}}this.fieldElementsToTick=tickElements.toArray($arr([0],null));
this.fieldElementsArray=this.layout.getFieldElements$0().toArray($arr([0],null));
this.delegate=$fi(delegateFn,'apply')(this);
}
resetForLayoutMap$1(layoutMap){this.resetForLayoutMap$2(layoutMap,((...a)=>Field.createDelegateFromLayoutClass$1(...a)));
}
static createDelegateFromLayoutClass$1(field){let delegateClass=field.layout.getDelegateClassName$0();
if(delegateClass!=null){if($S.indexOf(delegateClass,".")===-1){delegateClass="com.dozingcatsoftware.vectorpinball.fields."+delegateClass;
}try{return $Class.forName(delegateClass).getConstructor().newInstance();
}catch(ex){throw new $RuntimeException(ex);
}} else {return new BaseFieldDelegate().$c$0();
}}
_startGame$1(unlimitedBalls){this.ballStartGameTimeNanos=null;
this.multiballStartGameTimeNanos=null;
this.lostBallWallTimeMillis=null;
this.lastBallLaunchGameTimeNanos=null;
this.lastMultiplerIncrementGameTimeNanos=null;
this.usedMercyBall=false;
this.gameState.setTotalBalls$1(this.layout.getNumberOfBalls$0());
this.gameState.setUnlimitedBalls$1(unlimitedBalls);
this.gameState.startNewGame$0();
this.getDelegate$0().gameStarted$1(this);
}
startGame$0(){this._startGame$1(false);
}
startGameWithUnlimitedBalls$0(){this._startGame$1(true);
}
getFieldElementById$1(elementID){return this.fieldElementsByID.get(elementID);
}
tick$2(nanos,iters){let dt=(nanos/1.0E9)/iters;
for(let i=0;i<iters;i++){this.clearBallContacts$0();
this.worlds.step$3(dt,10,10);
this.processBallContacts$0();
}this.gameTimeNanos+=nanos;
this.processElementTicks$1(nanos);
this.processScheduledActions$0();
this.processGameMessages$0();
this.processZoom$1(nanos);
this.checkForStuckBall$1(nanos);
this.updateScoreAnimations$0();
this.getDelegate$0().tick$2(this,nanos);
}
processElementTicks$1(nanos){for(const elem of this.fieldElementsToTick){elem.tick$2(this,nanos);
}for(const ball of this.balls){ball.tick$2(this,nanos);
}}
processScheduledActions$0(){while(true){let nextAction=this.scheduledActions.peek();
if(nextAction!=null&&this.gameTimeNanos>=nextAction.actionTimeNanos){this.scheduledActions.poll();
$fi(nextAction.action,'run')();
} else {break;
}}}
updateScoreAnimations$0(){for(let i=this.scoreAnimations.size()-1;i>=0;i--){let animation=this.scoreAnimations.get(i);
animation.updateAnimation$1(this.gameTimeNanos);
if(animation.isExpired$0()){this.scoreAnimations.removeAt(i);
}}}
getScoreAnimationColor$1(score){if(score>=10000){return -65408;
} else if(score>2000){return -49152;
} else if(score>500){return -256;
} else {return -8323200;
}}
setShapes$1(shapes){this.shapes.clear();
this.shapes.ensureCapacity(shapes.size());
this.shapes.addAll(shapes);
}
addScoreAnimation$4(points,x,y,color){let animationLayer=1000;
let animation=new ScoreAnimation().$c$8(points,x,y,this.gameTimeNanos,animationLayer,color,0.1,this.getWidth$0()-0.1);
this.scoreAnimations.add(animation);
}
createBall$2(x,y){let ball=Ball.create$7(this.worlds,0,x,y,this.layout.getBallRadius$0(),this.layout.getBallColor$0(),this.layout.getSecondaryBallColor$0());
this.balls.add(ball);
return ball;
}
playBallLaunchSound$0(){this.audioPlayer.playBall$0();
}
scheduleAction$2(intervalMillis,action){let sa=new Field$ScheduledAction().$c$0();
sa.actionTimeNanos=this.gameTimeNanos+$TimeUnit.MILLISECONDS.toNanos(intervalMillis);
;sa.action=action;
this.scheduledActions.add(sa);
}
launchBall$0(){let position=this.layout.getLaunchPosition$0();
let velocity=this.layout.getLaunchVelocity$0();
let ball=this.createBall$2(position.get(0),position.get(1));
ball.getBody$0().setLinearVelocity(new $Vector2(velocity.get(0),velocity.get(1)));
this.playBallLaunchSound$0();
this.updateBallLaunchTimes$0();
return ball;
}
updateBallLaunchTimes$0(){this.lostBallWallTimeMillis=null;
this.lastBallLaunchGameTimeNanos=this.gameTimeNanos;
if(this.balls.size()>1){if(this.multiballStartGameTimeNanos==null){this.multiballStartGameTimeNanos=this.gameTimeNanos;
}} else {this.ballStartGameTimeNanos=this.gameTimeNanos;
}}
launchBallIfNeeded$0(){let numRemoved=this.removeDeadBalls$0();
if(this.getBalls$0().size()===0||numRemoved>0){this.launchBall$0();
return true;
}return false;
}
shouldLaunchMercyBall$0(){let t=this.ballStartGameTimeNanos;
return (!this.usedMercyBall&&this.gameTimeNanos-t<=this.layout.getMercyBallDurationNanos$0());
}
launchMercyBall$0(){this.usedMercyBall=true;
let msg=$fi(this.stringResolver,'resolveString$2')("ball_saved_message");
this.showGameMessage$3(msg,1500,true);
this.launchBall$0();
}
shouldRestoreLostBallInMultiball$0(){return this.multiballStartGameTimeNanos!=null&&this.gameTimeNanos-this.multiballStartGameTimeNanos<=this.layout.getMultiballSaverDurationNanos$0();
}
restoreLostBallInMultiball$0(){if(this.gameTimeNanos-this.lastBallLaunchGameTimeNanos<1000){return ;
}let msg=$fi(this.stringResolver,'resolveString$2')("ball_saved_message");
this.showGameMessage$3(msg,1000,true);
this.launchBall$0();
}
removeBall$1(ball){this.removeBallWithoutBallLoss$1(ball);
if(this.balls.isEmpty()){if(this.shouldLaunchMercyBall$0()){this.launchMercyBall$0();
} else {this.doBallLost$0();
}} else {if(this.shouldRestoreLostBallInMultiball$0()){this.restoreLostBallInMultiball$0();
}}}
removeBallWithoutBallLoss$1(ball){ball.destroySelf$0();
this.balls.remove(ball);
}
shouldPreserveLastMultiplierIncrease$0(){let t=this.lastMultiplerIncrementGameTimeNanos;
return t!=null&&this.gameTimeNanos-t<=this.layout.getPreserveMultiplierIncreaseDurationNanos$0();
}
doBallLost$0(){this.lostBallWallTimeMillis=$fi(this.milliTimeFn,'getAsLong')();
this.usedMercyBall=false;
let hasExtraBall=(this.gameState.getExtraBalls$0()>0);
let preserveMultIncrease=this.shouldPreserveLastMultiplierIncrease$0();
if(preserveMultIncrease){this.gameState.setScoreMultiplier$1(this.gameState.getScoreMultiplier$0()-1);
}this.gameState.doNextBall$0();
if(preserveMultIncrease){this.gameState.incrementScoreMultiplier$0();
}this.lastMultiplerIncrementGameTimeNanos=null;
let msg=null;
if(hasExtraBall){msg=this.resolveString$2("shoot_again_message");
} else if(this.gameState.isGameInProgress$0()){msg=this.resolveString$2("ball_number_message",this.gameState.getBallNumber$0());
}if(msg!=null){let msg2=msg;
this.scheduleAction$2(1500,(()=>(this.showGameMessage$3(msg2,1500,false))));
} else {this.endGame$0();
}this.getDelegate$0().ballLost$1(this);
}
ballLostWithinMillis$1(millis){return this.lostBallWallTimeMillis!=null&&$fi(this.milliTimeFn,'getAsLong')()-this.lostBallWallTimeMillis<=millis;
}
hasActiveElements$0(){if(this.gameTimeNanos<500)return true;
if(this.getDelegate$0().isFieldActive$1(this))return true;
return this.getBalls$0().size()>0||this.zoomNanos>0;
}
removeDeadBalls$0(){let deadRect=this.layout.getLaunchDeadZone$0();
if(deadRect==null)return 0;
let deadBalls=null;
for(let i=0;i<this.balls.size();i++){let ball=this.balls.get(i);
let bpos=ball.getPosition$0();
if(bpos.x>deadRect.get(0)&&bpos.y>deadRect.get(1)&&bpos.x<deadRect.get(2)&&bpos.y<deadRect.get(3)){if(deadBalls==null){deadBalls=new $ArrayList();
}deadBalls.add(ball);
}}if(deadBalls!=null){for(const b of deadBalls){this.removeBallWithoutBallLoss$1(b);
}return deadBalls.size();
}return 0;
}
static drawOrderRank$1(obj){if((obj instanceof BumperElement)){return 4;
}if((obj instanceof FieldElement)){return 2;
}if((obj instanceof Ball)){return 3;
}return 1;
}
draw$1(renderer){this.elementsInDrawOrder.clear();
this.elementsInDrawOrder.addAll($Arrays.asList(this.getFieldElementsArray$0()));
this.elementsInDrawOrder.addAll(this.balls);
this.elementsInDrawOrder.addAll(this.shapes);
if(this.showScoreAnimations){this.elementsInDrawOrder.addAll(this.scoreAnimations);
}$Collections.sort(this.elementsInDrawOrder,this.drawOrdering);
for(let i=0;i<this.elementsInDrawOrder.size();i++){this.elementsInDrawOrder.get(i).draw$2(this,renderer);
}}
setFlippersEngaged$2(flippers,engaged){this.activatedFlippers.clear();
let allFlippersPreviouslyActive=true;
let fsize=flippers.size();
for(let i=0;i<fsize;i++){let flipper=flippers.get(i);
if(!flipper.isFlipperEngaged$0()){allFlippersPreviouslyActive=false;
if(engaged){this.activatedFlippers.add(flipper);
}}flipper.setFlipperEngaged$1(engaged);
}if(engaged&&!allFlippersPreviouslyActive){this.audioPlayer.playFlipper$0();
for(const element of this.getFieldElementsArray$0()){element.flippersActivated$2(this,this.activatedFlippers);
}this.getDelegate$0().flippersActivated$2(this,this.activatedFlippers);
}}
setAllFlippersEngaged$1(engaged){this.setFlippersEngaged$2(this.getFlipperElements$0(),engaged);
}
setLeftFlippersEngaged$1(engaged){this.setFlippersEngaged$2(this.layout.getLeftFlipperElements$0(),engaged);
}
setRightFlippersEngaged$1(engaged){this.setFlippersEngaged$2(this.layout.getRightFlipperElements$0(),engaged);
}
endGame$0(){this.audioPlayer.playStart$0();
for(const ball of this.getBalls$0()){ball.destroySelf$0();
}this.balls.clear();
this.getGameState$0().setGameInProgress$1(false);
this.showGameMessage$2(this.resolveString$2("game_over_message"),2500);
this.getDelegate$0().gameEnded$1(this);
}
clearBallContacts$0(){this.contactedBalls.clear();
this.contactedFixtures.clear();
}
processBallContacts$0(){for(let i=0;i<this.contactedBalls.size();i++){let ball=this.contactedBalls.get(i);
let f=this.contactedFixtures.get(i);
let element=this.bodyToFieldElement.get(f.getBody());
if(element!=null){element.handleCollision$3(ball,f.getBody(),this);
if(this.delegate!=null){this.delegate.processCollision$4(this,element,f.getBody(),ball);
}if(element.getScore$0()!==0){this.addScoreWithAnimation$2(element.getScore$0(),ball.getPosition$0());
this.audioPlayer.playScore$0();
}}}}
addScoreWithAnimation$2(basePoints,position){this.addScoreWithAnimation$3(basePoints,position.x,position.y);
}
addScoreWithAnimation$3(basePoints,x,y){let addedPoints=this.gameState.addScore$1(basePoints);
let scoreColor=this.getScoreAnimationColor$1(addedPoints);
this.addScoreAnimation$4(addedPoints,x,y,scoreColor);
}
ballWithBody$1(body){for(let i=0;i<this.balls.size();i++){let ball=this.balls.get(i);
if(ball.getBody$0()===body){return ball;
}}return null;
}
beginContact$1(contact){}
endContact$1(contact){let fixture=null;
let ball=this.ballWithBody$1(contact.getFixtureA().getBody());
if(ball!=null){fixture=contact.getFixtureB();
} else {ball=this.ballWithBody$1(contact.getFixtureB().getBody());
if(ball!=null){fixture=contact.getFixtureA();
}}if(ball!=null){this.contactedBalls.add(ball);
this.contactedFixtures.add(fixture);
}}
postSolve$2(arg0,arg1){}
preSolve$2(arg0,arg1){}
showGameMessage$3(text,durationMillis,playSound){if(playSound)this.audioPlayer.playMessage$0();
this.gameMessage=new GameMessage().$c$0();
this.gameMessage.text=text;
this.gameMessage.durationMillis=durationMillis;
this.gameMessage.creationTimeMillis=$fi(this.milliTimeFn,'getAsLong')();
}
showGameMessage$2(text,durationMillis){this.showGameMessage$3(text,durationMillis,true);
}
processGameMessages$0(){if(this.gameMessage!=null){let messageEndTime=this.gameMessage.creationTimeMillis+this.gameMessage.durationMillis;
if($fi(this.milliTimeFn,'getAsLong')()>messageEndTime){this.gameMessage=null;
}}}
canBeZoomedIn$0(){return this.balls.size()===1;
}
zoomRatio$0(){return (1.0*this.zoomNanos/Field.ZOOM_DURATION_NANOS);
}
zoomCenterPoint$0(){return ((this.zoomCenter!=null)?this.zoomCenter:new $Vector2(this.getLaunchPosition$0().get(0),this.getLaunchPosition$0().get(1)));
}
processZoom$1(nanos){this.zoomNanos=(this.canBeZoomedIn$0()?$Math.min(Field.ZOOM_DURATION_NANOS,this.zoomNanos+nanos):$Math.max(0,this.zoomNanos-nanos));
this.zoomCenter=((this.balls.size()>=1)?this.balls.get(0).getPosition$0():this.zoomCenter);
}
areBallsPossiblyStuck$0(){let numBalls=this.balls.size();
if(numBalls===0||numBalls!==this.numLastBallPositions){return false;
}for(let i=0;i<numBalls;i++){let b=this.balls.get(i);
if(b.getLinearVelocity$0().len2()>0.01||b.getPosition$0().dst2(this.lastBallPositionsX[i],this.lastBallPositionsY[i])>0.01){return false;
}}return true;
}
checkForStuckBall$1(nanos){let maybeStuck=this.areBallsPossiblyStuck$0();
let numBalls=this.balls.size();
this.numLastBallPositions=this.balls.size();
for(let i=0;i<numBalls;i++){let pos=this.balls.get(i).getPosition$0();
this.lastBallPositionsX[i]=pos.x;
this.lastBallPositionsY[i]=pos.y;
}if(!maybeStuck){this.nanosSinceBallMoved=0;
return ;
}let flippers=this.getFlipperElements$0();
for(let i=0;i<flippers.size();i++){if(flippers.get(i).isFlipperEngaged$0()){return ;
}}this.nanosSinceBallMoved+=nanos;
if(this.nanosSinceBallMoved>Field.STUCK_BALL_NANOS){this.showGameMessage$2($fi(this.stringResolver,'resolveString$2')("bump_message"),1000);
for(let i=0;i<numBalls;i++){let impulse=new $Vector2((this.RAND.nextBoolean()?1.0:-1.0),1.5);
this.balls.get(i).applyLinearImpulse$1(impulse);
}this.nanosSinceBallMoved=0;
}}
addExtraBall$0(){this.gameState.addExtraBall$0();
}
hasBallAtLayer$1(layer){for(let i=0;i<this.balls.size();i++){if(this.balls.get(i).getLayer$0()===layer){return true;
}}return false;
}
getDebugMessage$0(){return null;
}
addScore$1(s){this.gameState.addScore$1(s);
}
getScore$0(){return this.gameState.getScore$0();
}
getScoreMultiplier$0(){return this.gameState.getScoreMultiplier$0();
}
setScoreMultiplier$1(multiplier){this.gameState.setScoreMultiplier$1(multiplier);
}
incrementAndDisplayScoreMultiplier$1(durationMillis){this.lastMultiplerIncrementGameTimeNanos=this.gameTimeNanos;
this.gameState.incrementScoreMultiplier$0();
let msg=this.resolveString$2("multiplier_message",Math.trunc(this.gameState.getScoreMultiplier$0()));
this.showGameMessage$2(msg,durationMillis);
}
getWidth$0(){return this.layout.getWidth$0();
}
getHeight$0(){return this.layout.getHeight$0();
}
getBalls$0(){return this.balls;
}
getLaunchPosition$0(){return this.layout.getLaunchPosition$0();
}
getFlipperElements$0(){return this.layout.getFlipperElements$0();
}
getFieldElements$0(){return this.layout.getFieldElements$0();
}
getFieldElementsArray$0(){return this.fieldElementsArray;
}
getGameMessage$0(){return this.gameMessage;
}
getGameState$0(){return this.gameState;
}
getGameTimeNanos$0(){return this.gameTimeNanos;
}
setGameSpeedMultiplier$1(value){this.gameSpeedMultiplier=value;
}
getTargetTimeRatio$0(){return this.gameSpeedMultiplier*this.layout.getTargetTimeRatio$0();
}
getDelegate$0(){return this.delegate;
}
getScriptText$0(){return this.layout.getScriptText$0();
}
getValueWithKey$1(key){return this.layout.getValueWithKey$1(key);
}
getAudioPlayer$0(){return this.audioPlayer;
}
ballTrailsEnabled$0(){return this.showBallTrails;
}
setBallTrailsEnabled$1(enabled){this.showBallTrails=enabled;
}
scoreAnimationsEnabled$0(){return this.showScoreAnimations;
}
setScoreAnimationsEnabled$1(enabled){this.showScoreAnimations=enabled;
}
}
$st(Field,'STUCK_BALL_NANOS',()=>10000000000);
$st(Field,'ZOOM_DURATION_NANOS',()=>1000000000);
class Shape$FillType extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Shape$FillType,'OUTLINE',()=>$en(new Shape$FillType().$c$0(),'OUTLINE',0));
$st(Shape$FillType,'SOLID',()=>$en(new Shape$FillType().$c$0(),'SOLID',1));
$st(Shape$FillType,'$vals',()=>[Shape$FillType.OUTLINE,Shape$FillType.SOLID]);
class Shape extends $Obj{constructor(){super();this.layer=0;this.color=0;this.inactiveLayerColor=null;}
$c$0(){0;
return this;}
static f32$1(d){return d;
}
getLayer$0(){return this.layer;
}
colorToDraw$1(field){if(this.inactiveLayerColor==null){return this.color;
}return ((field.hasBallAtLayer$1(this.getLayer$0()))?this.color:this.inactiveLayerColor);
}
}
class Shape$Line extends Shape{constructor(){super();this.x1=0;this.y1=0;this.x2=0;this.y2=0;}
$c$0(){super.$c$0();
return this;}
static create$7(x1,y1,x2,y2,layer,color,inactiveLayerColor){let self=new Shape$Line().$c$0();
self.layer=layer;
self.color=color;
self.inactiveLayerColor=inactiveLayerColor;
self.x1=x1;
self.y1=y1;
self.x2=x2;
self.y2=y2;
return self;
}
draw$2(field,renderer){renderer.drawLine$5_float_float_float_float_int(Shape.f32$1(this.x1),Shape.f32$1(this.y1),Shape.f32$1(this.x2),Shape.f32$1(this.y2),this.colorToDraw$1(field));
}
}
class Shape$Arc extends Shape{constructor(){super();this.cx=0;this.cy=0;this.xRadius=0;this.yRadius=0;this.startAngle=0;this.endAngle=0;this.xEndpoints=null;this.yEndpoints=null;}
$c$0(){super.$c$0();
return this;}
static create$9(cx,cy,xRadius,yRadius,startAngleDegrees,endAngleDegrees,layer,color,inactiveLayerColor){let self=new Shape$Arc().$c$0();
self.layer=layer;
self.color=color;
self.inactiveLayerColor=inactiveLayerColor;
self.cx=cx;
self.cy=cy;
self.xRadius=xRadius;
self.yRadius=yRadius;
self.startAngle=$Math.toRadians(startAngleDegrees);
self.endAngle=$Math.toRadians(endAngleDegrees);
let numSegments=$Math.max(4,Math.trunc($Math.ceil(16*$Math.abs(self.endAngle-self.startAngle)/(2*$Math.PI))));
self.xEndpoints=$arr([numSegments+1],0);
self.yEndpoints=$arr([numSegments+1],0);
for(let i=0;i<=numSegments;i++){let angle=self.startAngle+i*(self.endAngle-self.startAngle)/numSegments;
self.xEndpoints[i]=Shape.f32$1(cx+xRadius*$Math.cos(angle));
self.yEndpoints[i]=Shape.f32$1(cy+yRadius*$Math.sin(angle));
}return self;
}
draw$2(field,renderer){let color=this.colorToDraw$1(field);
if(renderer.canDrawArc$0()){renderer.drawArc$7_float_float_float_float_float_float_int(Shape.f32$1(this.cx),Shape.f32$1(this.cy),Shape.f32$1(this.xRadius),Shape.f32$1(this.yRadius),Shape.f32$1(this.startAngle),Shape.f32$1(this.endAngle),color);
} else {renderer.drawLinePath$3_floatA_floatA_int(this.xEndpoints,this.yEndpoints,color);
}}
}
class Shape$Circle extends Shape{constructor(){super();this.fill=null;this.cx=0;this.cy=0;this.radius=0;}
$c$0(){super.$c$0();
return this;}
static create$7(cx,cy,radius,fill,layer,color,inactiveLayerColor){let self=new Shape$Circle().$c$0();
self.layer=layer;
self.color=color;
self.inactiveLayerColor=inactiveLayerColor;
self.fill=fill;
self.cx=cx;
self.cy=cy;
self.radius=radius;
return self;
}
draw$2(field,renderer){if(this.fill===Shape$FillType.OUTLINE){renderer.frameCircle$4_float_float_float_int(Shape.f32$1(this.cx),Shape.f32$1(this.cy),Shape.f32$1(this.radius),this.colorToDraw$1(field));
} else {renderer.fillCircle$4_float_float_float_int(Shape.f32$1(this.cx),Shape.f32$1(this.cy),Shape.f32$1(this.radius),this.colorToDraw$1(field));
}}
}
class BaseFieldDelegate extends $Obj{constructor(){super();}
$c$0(){0;
return this;}
allDropTargetsInGroupHit$3(field,targetGroup,ball){}
allRolloversInGroupActivated$3(field,rolloverGroup,ball){}
flippersActivated$2(field,flippers){}
spinnerActivated$3(field,spinner,ball){}
processCollision$4(field,element,hitBody,ball){}
gameStarted$1(field){}
ballLost$1(field){}
gameEnded$1(field){}
tick$2(field,nanos){}
ballInSensorRange$3(field,sensor,ball){}
isFieldActive$1(field){return false;
}
}
class WorldLayers extends $Obj{constructor(){super();this.gravity=$Vector2.Zero;this.contactListener=null;this.worldsByLayer=new $HashMap();this.layerWorlds=$Collections.emptyList();}
$c$1(listener){0;
this.contactListener=listener;
return this;}
_rebuildArrays$0(){let levelValues=new $ArrayList(this.worldsByLayer.keySet());
$Collections.sort(levelValues);
let worlds=new $ArrayList();
for(const lv of levelValues){worlds.add(this.worldsByLayer.get(lv));
}this.layerWorlds=$Collections.unmodifiableList(worlds);
}
existingWorldForLayer$1(layer){return this.worldsByLayer.get(layer);
}
existingOrNewWorldForLayer$1(layer){let w=this.existingWorldForLayer$1(layer);
if(w==null){w=new $World(this.gravity,false);
w.setContactListener(this.contactListener);
this.worldsByLayer.put(layer,w);
this._rebuildArrays$0();
}return w;
}
setGravity$1(gravity){this.gravity=gravity.cpy();
for(let i=0;i<this.layerWorlds.size();i++){this.layerWorlds.get(i).setGravity(this.gravity);
}}
step$3(dt,velIters,posIters){let n=this.layerWorlds.size();
for(let i=0;i<n;i++){this.layerWorlds.get(i).step(dt,velIters,posIters);
}}
}
class Ball$PreviousPosition extends $Obj{constructor(){super();this.nanos=0;this.x=0;this.y=0;}
$c$0(){0;
return this;}
}
class Ball extends $Obj{constructor(){super();this.worlds=null;this.layer=0;this.body=null;this.primaryColor=0;this.secondaryColor=0;this.mostRecentSensorId=null;this.previousPositions=$arr([20],null);this.previousPositionHeadIndex=-1;}
$c$5(worlds,layer,body,primaryColor,secondaryColor){0;
this.worlds=worlds;
this.layer=layer;
this.body=body;
this.primaryColor=primaryColor;
this.secondaryColor=secondaryColor;
for(let i=0;i<this.previousPositions.length;i++){this.previousPositions[i]=new Ball$PreviousPosition().$c$0();
this.previousPositions[i].nanos=-1;
}return this;}
static create$7(worlds,layer,x,y,radius,primaryColor,secondaryColor){let body=Ball.createBody$4(worlds.existingWorldForLayer$1(layer),x,y,radius);
return new Ball().$c$5(worlds,layer,body,primaryColor,secondaryColor);
}
static createBody$4(world,x,y,radius){let ballBody=Box2DFactory.createCircle$5(world,x,y,radius,false);
ballBody.setBullet(true);
ballBody.getFixtureList().get(0).setDensity((0.5*0.5)/(radius*radius));
ballBody.resetMassData();
return ballBody;
}
tick$2(field,nanos){if(this.previousPositionHeadIndex===-1){this.previousPositionHeadIndex=0;
} else {this.previousPositionHeadIndex=(this.previousPositionHeadIndex+1)%this.previousPositions.length;
}let pp=this.previousPositions[this.previousPositionHeadIndex];
let pos=this.getPosition$0();
pp.nanos=field.getGameTimeNanos$0();
pp.x=pos.x;
pp.y=pos.y;
}
draw$2(field,renderer){if(field.ballTrailsEnabled$0()){this.drawTrails$2(field,renderer);
}let center=this.getPosition$0();
let radius=this.getRadius$0();
renderer.fillCircle$4_float_float_float_int(center.x,center.y,radius,this.primaryColor);
let angle=this.body.getAngle();
let smallCenterX=center.x+(radius/2)*$MathUtils.cos(angle);
let smallCenterY=center.y+(radius/2)*$MathUtils.sin(angle);
renderer.fillCircle$4_float_float_float_int(smallCenterX,smallCenterY,radius/4,this.secondaryColor);
}
drawTrails$2(field,renderer){let maxTrailImages=25;
let nanosPerTrailImage=12000000;
let center=this.getPosition$0();
let numTrailsDrawn=0;
let prevX=center.x;
let prevY=center.y;
let now=field.getGameTimeNanos$0();
let prevDiffNanos=0;
let nextTrailBoundary=nanosPerTrailImage;
for(let i=0;i<this.previousPositions.length&&numTrailsDrawn<maxTrailImages;i++){let pi=this.previousPositionHeadIndex-i;
if(pi<0){pi+=this.previousPositions.length;
}let pp=this.previousPositions[pi];
if(pp.nanos<=0){break;
}let diffNanos=now-pp.nanos;
while(diffNanos>nextTrailBoundary&&numTrailsDrawn<maxTrailImages){let positionFraction=((nextTrailBoundary-prevDiffNanos))/(diffNanos-prevDiffNanos);
let x=prevX+positionFraction*(pp.x-prevX);
let y=prevY+positionFraction*(pp.y-prevY);
let sizeFraction=1.0-(numTrailsDrawn/maxTrailImages);
let radius=this.getRadius$0()*sizeFraction;
let color=Color.blend$3(Color.withAlpha$2(this.primaryColor,0),this.primaryColor,sizeFraction*0.3);
renderer.fillCircle$4_float_float_float_int(x,y,radius,color);
numTrailsDrawn+=1;
nextTrailBoundary+=nanosPerTrailImage;
}prevDiffNanos=diffNanos;
prevX=pp.x;
prevY=pp.y;
}}
getLayer$0(){return this.layer;
}
getPosition$0(){return this.body.getPosition();
}
getLinearVelocity$0(){return this.body.getLinearVelocity();
}
applyLinearImpulse$1(impulse){this.body.applyLinearImpulse(impulse,this.body.getWorldCenter(),true);
}
getBody$0(){return this.body;
}
getRadius$0(){let shape=this.body.getFixtureList().get(0).getShape();
return shape.getRadius();
}
getPrimaryColor$0(){return this.primaryColor;
}
setPrimaryColor$1(primaryColor){this.primaryColor=primaryColor;
}
getSecondaryColor$0(){return this.secondaryColor;
}
setSecondaryColor$1(secondaryColor){this.secondaryColor=secondaryColor;
}
getMostRecentSensorId$0(){return this.mostRecentSensorId;
}
setMostRecentSensorId$1(sensorId){this.mostRecentSensorId=sensorId;
}
moveToLayer$1(newLayer){if(this.layer===newLayer){return ;
}let oldBody=this.body;
this.body=this.copyBodyToWorld$1(this.worlds.existingOrNewWorldForLayer$1(newLayer));
this.layer=newLayer;
oldBody.getWorld().destroyBody(oldBody);
}
copyBodyToWorld$1(world){let position=this.body.getPosition();
let newBody=Ball.createBody$4(world,position.x,position.y,this.getRadius$0());
newBody.setTransform(position.x,position.y,this.body.getAngle());
newBody.setLinearVelocity(this.body.getLinearVelocity());
newBody.setAngularVelocity(this.body.getAngularVelocity());
return newBody;
}
destroySelf$0(){this.getBody$0().getWorld().destroyBody(this.getBody$0());
}
}
class GameState$MultiplierBehavior extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(GameState$MultiplierBehavior,'REMOVE',()=>$en(new GameState$MultiplierBehavior().$c$0(),'REMOVE',0));
$st(GameState$MultiplierBehavior,'HOLD',()=>$en(new GameState$MultiplierBehavior().$c$0(),'HOLD',1));
$st(GameState$MultiplierBehavior,'ROUND_HALF_DOWN',()=>$en(new GameState$MultiplierBehavior().$c$0(),'ROUND_HALF_DOWN',2));
$st(GameState$MultiplierBehavior,'$vals',()=>[GameState$MultiplierBehavior.REMOVE,GameState$MultiplierBehavior.HOLD,GameState$MultiplierBehavior.ROUND_HALF_DOWN]);
class GameState extends $Obj{constructor(){super();this.gameInProgress=false;this.paused=true;this.ballNumber=0;this.extraBalls=0;this.totalBalls=3;this.unlimitedBalls=false;this.score=0;this.scoreMultiplier=0;this.multiplierBehavior=null;}
$c$0(){0;
return this;}
startNewGame$0(){this.score=0;
this.ballNumber=1;
this.scoreMultiplier=1;
this.multiplierBehavior=GameState$MultiplierBehavior.ROUND_HALF_DOWN;
this.gameInProgress=true;
this.paused=false;
}
doNextBall$0(){switch(this.multiplierBehavior){case GameState$MultiplierBehavior.REMOVE:this.scoreMultiplier=1;
;break;
;case GameState$MultiplierBehavior.HOLD:break;
;case GameState$MultiplierBehavior.ROUND_HALF_DOWN:this.scoreMultiplier=$Math.max(1,$Math.floor(this.scoreMultiplier/2));
;break;
;}if(this.extraBalls>0){--this.extraBalls;
} else if(this.unlimitedBalls||this.ballNumber<this.totalBalls){++this.ballNumber;
} else {this.gameInProgress=false;
}}
addScore$1(points){let pointsToAdd=$Math.round(points*this.scoreMultiplier);
this.score+=pointsToAdd;
return pointsToAdd;
}
addExtraBall$0(){++this.extraBalls;
}
incrementScoreMultiplier$0(){this.scoreMultiplier+=1;
}
isGameInProgress$0(){return this.gameInProgress;
}
isGameRunning$0(){return this.gameInProgress&&!this.paused;
}
setGameInProgress$1(value){this.gameInProgress=value;
}
isPaused$0(){return this.paused;
}
setPaused$1(value){this.paused=value;
}
getBallNumber$0(){return this.ballNumber;
}
setBallNumber$1(ballNumber){this.ballNumber=ballNumber;
}
getExtraBalls$0(){return this.extraBalls;
}
setExtraBalls$1(extraBalls){this.extraBalls=extraBalls;
}
getTotalBalls$0(){return this.totalBalls;
}
setTotalBalls$1(totalBalls){this.totalBalls=totalBalls;
}
hasUnlimitedBalls$0(){return this.unlimitedBalls;
}
setUnlimitedBalls$1(unlimited){this.unlimitedBalls=unlimited;
}
getScore$0(){return this.score;
}
setScore$1(score){this.score=score;
}
getScoreMultiplier$0(){return this.scoreMultiplier;
}
setScoreMultiplier$1(scoreMultiplier){this.scoreMultiplier=scoreMultiplier;
}
getMultiplierBehavior$0(){return this.multiplierBehavior;
}
setMultiplierBehavior$1(behavior){this.multiplierBehavior=behavior;
}
}
class Color extends $Obj{constructor(){super();}
$c$0(){0;
return this;}
static fromRGB$3(r,g,b){return Color.fromRGBA$4(r,g,b,255);
}
static fromRGBA$4(r,g,b,a){return (a<<24)|(r<<16)|(g<<8)|b;
}
static fromList$1(rgb){if(rgb.size()===3){return Color.fromRGB$3(Math.trunc(rgb.get(0)),Math.trunc(rgb.get(1)),Math.trunc(rgb.get(2)));
} else if(rgb.size()===4){return Color.fromRGBA$4(Math.trunc(rgb.get(0)),Math.trunc(rgb.get(1)),Math.trunc(rgb.get(2)),Math.trunc(rgb.get(3)));
} else {throw new $IllegalArgumentException("Invalid color size: "+rgb.size());
}}
static getRed$1(color){return (color>>16)&255;
}
static getGreen$1(color){return (color>>8)&255;
}
static getBlue$1(color){return color&255;
}
static getAlpha$1(color){return (color>>24)&255;
}
static inverse$1(color){return Color.withAlpha$2(~color,Color.getAlpha$1(color));
}
static withAlpha$2(color,a){return (color&16777215)|(a<<24);
}
static blend$3(start,end,fraction){if(fraction<=0){return start;
}if(fraction>=1){return end;
}return Color.fromRGBA$4(Math.trunc((Color.getRed$1(start)+(Color.getRed$1(end)-Color.getRed$1(start))*fraction)),Math.trunc((Color.getGreen$1(start)+(Color.getGreen$1(end)-Color.getGreen$1(start))*fraction)),Math.trunc((Color.getBlue$1(start)+(Color.getBlue$1(end)-Color.getBlue$1(start))*fraction)),Math.trunc((Color.getAlpha$1(start)+(Color.getAlpha$1(end)-Color.getAlpha$1(start))*fraction)));
}
static toARGB$1(color){return color;
}
static toAGBR$1(color){let blue=(color&255)<<16;
let red=(color>>16)&255;
return (color&-16711936)|blue|red;
}
static toRGBA$1(color){let alpha=(color>>24)&255;
return (color<<8)|alpha;
}
}
class AudioPlayer$NoOpPlayer extends $Obj{constructor(){super();}
static getInstance$0(){return AudioPlayer$NoOpPlayer.INSTANCE;
}
$c$0(){0;
return this;}
playStart$0(){}
playBall$0(){}
playFlipper$0(){}
playScore$0(){}
playMessage$0(){}
playRollover$0(){}
}
$st(AudioPlayer$NoOpPlayer,'INSTANCE',()=>new AudioPlayer$NoOpPlayer().$c$0());
class AudioPlayer extends $Obj{constructor(){super();}
}
class IDrawable extends $Obj{constructor(){super();}
}
class GameMessage extends $Obj{constructor(){super();this.text=null;this.durationMillis=0;this.creationTimeMillis=0;}
$c$0(){0;
return this;}
}
class FieldLayout extends $Obj{constructor(){super();this.RAND=new $Random();this.allParameters=null;this.fieldElements=null;this.width=0;this.height=0;this.gravity=0;this.numberOfBalls=0;this.ballRadius=0;this.ballColor=0;this.secondaryBallColor=0;this.targetTimeRatio=0;this.mercyBallDurationMillis=0;this.multiballSaverDurationMillis=0;this.preserveMultiplierIncreaseDurationMillis=0;this.launchPosition=null;this.launchVelocity=null;this.launchVelocityRandomDelta=null;this.launchDeadZoneRect=null;}
$c$2(layoutMap,worlds){0;
this.width=MathUtils.asFloat$2(layoutMap.get(FieldLayout.WIDTH_PROPERTY),20.0);
this.height=MathUtils.asFloat$2(layoutMap.get(FieldLayout.HEIGHT_PROPERTY),30.0);
this.gravity=MathUtils.asFloat$2(layoutMap.get(FieldLayout.GRAVITY_PROPERTY),4.0);
this.targetTimeRatio=MathUtils.asFloat$1(layoutMap.get(FieldLayout.TARGET_TIME_RATIO_PROPERTY));
this.mercyBallDurationMillis=MathUtils.asInt$2(layoutMap.get(FieldLayout.MERCY_BALL_DURATION_PROPERTY),20000);
this.multiballSaverDurationMillis=MathUtils.asInt$2(layoutMap.get(FieldLayout.MULTIBALL_SAVER_DURATION_PROPERTY),30000);
this.preserveMultiplierIncreaseDurationMillis=MathUtils.asInt$2(layoutMap.get(FieldLayout.PRESERVE_MULTIPLIER_INCREASE_DURATION_PROPERTY),7500);
this.numberOfBalls=MathUtils.asInt$2(layoutMap.get(FieldLayout.NUM_BALLS_PROPERTY),3);
this.ballRadius=MathUtils.asFloat$2(layoutMap.get(FieldLayout.BALL_RADIUS_PROPERTY),0.5);
this.ballColor=this.colorFromMap$3(layoutMap,FieldLayout.BALL_COLOR_PROPERTY,FieldLayout.DEFAULT_BALL_COLOR);
this.secondaryBallColor=this.colorFromMap$3(layoutMap,FieldLayout.SECONDARY_BALL_COLOR_PROPERTY,FieldLayout.DEFAULT_SECONDARY_BALL_COLOR);
this.launchPosition=MathUtils.asFloatList$1(FieldLayout.listForKey$2(layoutMap,FieldLayout.LAUNCH_POSITION_PROPERTY));
this.launchVelocity=MathUtils.asFloatList$1(FieldLayout.listForKey$2(layoutMap,FieldLayout.LAUNCH_VELOCITY_PROPERTY));
this.launchVelocityRandomDelta=MathUtils.asFloatList$1(FieldLayout.listForKey$2(layoutMap,FieldLayout.LAUNCH_RANDOM_VELOCITY_PROPERTY));
this.launchDeadZoneRect=MathUtils.asFloatList$1(FieldLayout.listForKey$2(layoutMap,FieldLayout.LAUNCH_DEAD_ZONE_PROPERTY));
this.allParameters=layoutMap;
this.fieldElements=this.createFieldElements$2(layoutMap,worlds);
return this;}
static listForKey$2(map,key){if(map.containsKey(key))return map.get(key);
return $Collections.emptyList();
}
createFieldElements$2(layoutMap,worlds){let elements=new FieldElementCollection().$c$0();
let variables=layoutMap.get(FieldLayout.VARIABLES_PROPERTY);
if(variables!=null){for(const varname of variables.keySet()){elements.setVariable$2(varname,variables.get(varname));
}}for(const obj of FieldLayout.listForKey$2(layoutMap,FieldLayout.ELEMENTS_PROPERTY)){if(!($isj(obj,'Map')))continue;
let params=obj;
elements.addElement$1(FieldElement.createFromParameters$3(params,elements,worlds));
}return elements;
}
colorFromMap$3(map,key,defaultColor){let value=map.get(key);
return ((value!=null)?Color.fromList$1(value):defaultColor);
}
getFieldElements$0(){return this.fieldElements.getAllElements$0();
}
getFlipperElements$0(){return this.fieldElements.getFlipperElements$0();
}
getLeftFlipperElements$0(){return this.fieldElements.getLeftFlipperElements$0();
}
getRightFlipperElements$0(){return this.fieldElements.getRightFlipperElements$0();
}
getBallRadius$0(){return this.ballRadius;
}
getBallColor$0(){return this.ballColor;
}
getSecondaryBallColor$0(){return this.secondaryBallColor;
}
getNumberOfBalls$0(){return this.numberOfBalls;
}
getMercyBallDurationNanos$0(){return this.mercyBallDurationMillis*1000000;
}
getMultiballSaverDurationNanos$0(){return this.multiballSaverDurationMillis*1000000;
}
getPreserveMultiplierIncreaseDurationNanos$0(){return this.preserveMultiplierIncreaseDurationMillis*1000000;
}
getLaunchPosition$0(){return this.launchPosition;
}
getLaunchDeadZone$0(){return this.launchDeadZoneRect;
}
getLaunchVelocity$0(){let vx=this.launchVelocity.get(0);
let vy=this.launchVelocity.get(1);
if(this.launchVelocityRandomDelta.size()>=2){if(this.launchVelocityRandomDelta.get(0)>0){vx+=this.launchVelocityRandomDelta.get(0)*this.RAND.nextFloat();
}if(this.launchVelocityRandomDelta.get(1)>0){vy+=this.launchVelocityRandomDelta.get(1)*this.RAND.nextFloat();
}}return $Arrays.asList(vx,vy);
}
getWidth$0(){return this.width;
}
getHeight$0(){return this.height;
}
getTargetTimeRatio$0(){return this.targetTimeRatio;
}
getGravity$0(){return this.gravity;
}
getDelegateClassName$0(){return this.allParameters.get(FieldLayout.DELEGATE_PROPERTY);
}
getScriptText$0(){return this.allParameters.get(FieldLayout.SCRIPT_PROPERTY);
}
getValueWithKey$1(key){return this.fieldElements.getVariable$1(key);
}
}
$st(FieldLayout,'WIDTH_PROPERTY',()=>"width");
$st(FieldLayout,'HEIGHT_PROPERTY',()=>"height");
$st(FieldLayout,'DELEGATE_PROPERTY',()=>"delegate");
$st(FieldLayout,'TARGET_TIME_RATIO_PROPERTY',()=>"targetTimeRatio");
$st(FieldLayout,'GRAVITY_PROPERTY',()=>"gravity");
$st(FieldLayout,'NUM_BALLS_PROPERTY',()=>"numballs");
$st(FieldLayout,'BALL_RADIUS_PROPERTY',()=>"ballradius");
$st(FieldLayout,'BALL_COLOR_PROPERTY',()=>"ballcolor");
$st(FieldLayout,'SECONDARY_BALL_COLOR_PROPERTY',()=>"secondaryBallColor");
$st(FieldLayout,'LAUNCH_POSITION_PROPERTY',()=>"launchPosition");
$st(FieldLayout,'LAUNCH_VELOCITY_PROPERTY',()=>"launchVelocity");
$st(FieldLayout,'LAUNCH_RANDOM_VELOCITY_PROPERTY',()=>"launchVelocityRandomDelta");
$st(FieldLayout,'LAUNCH_DEAD_ZONE_PROPERTY',()=>"launchDeadZone");
$st(FieldLayout,'MERCY_BALL_DURATION_PROPERTY',()=>"mercyBallDuration");
$st(FieldLayout,'MULTIBALL_SAVER_DURATION_PROPERTY',()=>"multiballSaverDuration");
$st(FieldLayout,'PRESERVE_MULTIPLIER_INCREASE_DURATION_PROPERTY',()=>"preserveMultiplierIncreaseDuration");
$st(FieldLayout,'SCRIPT_PROPERTY',()=>"script");
$st(FieldLayout,'VARIABLES_PROPERTY',()=>"variables");
$st(FieldLayout,'ELEMENTS_PROPERTY',()=>"elements");
$st(FieldLayout,'DEFAULT_BALL_COLOR',()=>Color.fromRGB$3(255,0,0));
$st(FieldLayout,'DEFAULT_SECONDARY_BALL_COLOR',()=>Color.fromRGB$3(176,176,176));
class ScoreAnimation extends $Obj{constructor(){super();this.score=0;this.startX=0;this.startY=0;this.minX=null;this.maxX=null;this.startTimeNanos=0;this.durationNanos=0;this.layer=0;this.baseColor=0;this.digitShapes=null;this.expired=false;}
$c$8(score,x,y,currentTimeNanos,layer,color,minX,maxX){0;
this.score=score;
this.startX=x;
this.startY=y;
this.startTimeNanos=currentTimeNanos;
this.durationNanos=ScoreAnimation.DEFAULT_DURATION_NANOS;
this.layer=layer;
this.baseColor=color;
this.minX=minX;
this.maxX=maxX;
this.digitShapes=new $ArrayList();
this.createDigitShapes$3(this.startY,this.baseColor,1.0);
return this;}
createDigitShapes$3(currentY,currentColor,scale){this.digitShapes.clear();
let scoreText=$String.valueOf(this.score);
let totalWidth=scale*(($S.length(scoreText)-1)*ScoreAnimation.DIGIT_SPACING+ScoreAnimation.DIGIT_WIDTH);
let startX=this.startX-totalWidth/2;
if(startX<this.minX){startX=this.minX;
} else if(startX+totalWidth>this.maxX){startX=this.maxX-totalWidth;
}for(let i=0;i<$S.length(scoreText);i++){let digit=$Character.getNumericValue($S.charAt(scoreText,i));
let digitX=startX+((i*ScoreAnimation.DIGIT_SPACING+ScoreAnimation.DIGIT_WIDTH/2)*scale);
this.digitShapes.addAll(DigitShapes.createDigit$7(digit,digitX,currentY,ScoreAnimation.DIGIT_WIDTH*scale,ScoreAnimation.DIGIT_HEIGHT*scale,this.layer,currentColor));
}}
updateAnimation$1(currentTimeNanos){if(currentTimeNanos>=this.startTimeNanos+this.durationNanos){this.expired=true;
return ;
}let progress=(currentTimeNanos-this.startTimeNanos)/this.durationNanos;
let currentY=this.startY+(ScoreAnimation.FLOAT_DISTANCE*progress);
let scale=1-0.5*progress;
let alpha=(progress<0.5?1.0:(1.0-(progress-0.5)*2.0));
let currentColor=this.applyAlpha$2(this.baseColor,alpha);
this.createDigitShapes$3(currentY,currentColor,scale);
}
applyAlpha$2(color,alpha){let a=$Math.round(255*$Math.max(0.0,$Math.min(1.0,alpha)));
return Color.withAlpha$2(color,a);
}
isExpired$0(){return this.expired;
}
draw$2(field,renderer){for(const shape of this.digitShapes){shape.draw$2(field,renderer);
}}
getLayer$0(){return this.layer;
}
}
$st(ScoreAnimation,'DEFAULT_DURATION_NANOS',()=>2000000000);
$st(ScoreAnimation,'FLOAT_DISTANCE',()=>3.0);
$st(ScoreAnimation,'DIGIT_WIDTH',()=>0.45);
$st(ScoreAnimation,'DIGIT_HEIGHT',()=>0.75);
$st(ScoreAnimation,'DIGIT_SPACING',()=>0.675);
class DigitShapes$Seg extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(DigitShapes$Seg,'Top',()=>$en(new DigitShapes$Seg().$c$0(),'Top',0));
$st(DigitShapes$Seg,'UpperLeft',()=>$en(new DigitShapes$Seg().$c$0(),'UpperLeft',1));
$st(DigitShapes$Seg,'UpperRight',()=>$en(new DigitShapes$Seg().$c$0(),'UpperRight',2));
$st(DigitShapes$Seg,'Middle',()=>$en(new DigitShapes$Seg().$c$0(),'Middle',3));
$st(DigitShapes$Seg,'LowerLeft',()=>$en(new DigitShapes$Seg().$c$0(),'LowerLeft',4));
$st(DigitShapes$Seg,'LowerRight',()=>$en(new DigitShapes$Seg().$c$0(),'LowerRight',5));
$st(DigitShapes$Seg,'Bottom',()=>$en(new DigitShapes$Seg().$c$0(),'Bottom',6));
$st(DigitShapes$Seg,'$vals',()=>[DigitShapes$Seg.Top,DigitShapes$Seg.UpperLeft,DigitShapes$Seg.UpperRight,DigitShapes$Seg.Middle,DigitShapes$Seg.LowerLeft,DigitShapes$Seg.LowerRight,DigitShapes$Seg.Bottom]);
class DigitShapes extends $Obj{constructor(){super();}
$c$0(){0;
return this;}
static createDigit$7(digit,centerX,centerY,width,height,layer,color){let shapes=new $ArrayList();
if(digit<0||digit>9){return shapes;
}let segmentWidth=width*0.7;
let segmentHeight=height*0.4;
let segments=DigitShapes.DIGIT_SEGMENTS[digit];
if(segments.contains(DigitShapes$Seg.Top)){shapes.add(DigitShapes.createHorizontalSegment$5(centerX,centerY+height/2,segmentWidth,layer,color));
}if(segments.contains(DigitShapes$Seg.UpperRight)){shapes.add(DigitShapes.createVerticalSegment$5(centerX+width/2,centerY+height/4,segmentHeight,layer,color));
}if(segments.contains(DigitShapes$Seg.LowerRight)){shapes.add(DigitShapes.createVerticalSegment$5(centerX+width/2,centerY-height/4,segmentHeight,layer,color));
}if(segments.contains(DigitShapes$Seg.Bottom)){shapes.add(DigitShapes.createHorizontalSegment$5(centerX,centerY-height/2,segmentWidth,layer,color));
}if(segments.contains(DigitShapes$Seg.LowerLeft)){shapes.add(DigitShapes.createVerticalSegment$5(centerX-width/2,centerY-height/4,segmentHeight,layer,color));
}if(segments.contains(DigitShapes$Seg.UpperLeft)){shapes.add(DigitShapes.createVerticalSegment$5(centerX-width/2,centerY+height/4,segmentHeight,layer,color));
}if(segments.contains(DigitShapes$Seg.Middle)){shapes.add(DigitShapes.createHorizontalSegment$5(centerX,centerY,segmentWidth,layer,color));
}return shapes;
}
static createHorizontalSegment$5(centerX,centerY,segmentWidth,layer,color){return Shape$Line.create$7(centerX-segmentWidth/2,centerY,centerX+segmentWidth/2,centerY,layer,color,null);
}
static createVerticalSegment$5(centerX,centerY,segmentHeight,layer,color){return Shape$Line.create$7(centerX,centerY-segmentHeight/2,centerX,centerY+segmentHeight/2,layer,color,null);
}
}
$st(DigitShapes,'DIGIT_SEGMENTS',()=>[$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperLeft,DigitShapes$Seg.UpperRight,DigitShapes$Seg.LowerLeft,DigitShapes$Seg.LowerRight,DigitShapes$Seg.Bottom),$Set.of(DigitShapes$Seg.UpperRight,DigitShapes$Seg.LowerRight),$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperRight,DigitShapes$Seg.Middle,DigitShapes$Seg.LowerLeft,DigitShapes$Seg.Bottom),$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperRight,DigitShapes$Seg.Middle,DigitShapes$Seg.LowerRight,DigitShapes$Seg.Bottom),$Set.of(DigitShapes$Seg.UpperLeft,DigitShapes$Seg.UpperRight,DigitShapes$Seg.Middle,DigitShapes$Seg.LowerRight),$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperLeft,DigitShapes$Seg.Middle,DigitShapes$Seg.LowerRight,DigitShapes$Seg.Bottom),$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperLeft,DigitShapes$Seg.Middle,DigitShapes$Seg.LowerLeft,DigitShapes$Seg.LowerRight,DigitShapes$Seg.Bottom),$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperRight,DigitShapes$Seg.LowerRight),$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperLeft,DigitShapes$Seg.UpperRight,DigitShapes$Seg.Middle,DigitShapes$Seg.LowerLeft,DigitShapes$Seg.LowerRight,DigitShapes$Seg.Bottom),$Set.of(DigitShapes$Seg.Top,DigitShapes$Seg.UpperLeft,DigitShapes$Seg.Middle,DigitShapes$Seg.UpperRight,DigitShapes$Seg.LowerRight,DigitShapes$Seg.Bottom)]);
class IStringResolver extends $Obj{constructor(){super();}
}
class IFieldRenderer$FloatOnlyRenderer extends $Obj{constructor(){super();}
drawLine$5(x1,y1,x2,y2,color){throw new $UnsupportedOperationException("double arguments not supported");
}
drawLinePath$3(xEndpoints,yEndpoints,color){throw new $UnsupportedOperationException("double arguments not supported");
}
fillCircle$4(cx,cy,radius,color){throw new $UnsupportedOperationException("double arguments not supported");
}
frameCircle$4(cx,cy,radius,color){throw new $UnsupportedOperationException("double arguments not supported");
}
drawArc$7(cx,cy,xRadius,yRadius,startAngle,sweepAngle,color){throw new $UnsupportedOperationException("double arguments not supported");
}
}
class IFieldRenderer extends $Obj{constructor(){super();}
canDrawArc$0(){return false;
}
drawArc$7_float_float_float_float_float_float_int(cx,cy,xRadius,yRadius,startAngle,sweepAngle,color){}
drawArc$7_double_double_double_double_double_double_int(cx,cy,xRadius,yRadius,startAngle,sweepAngle,color){}
}
class MathUtils extends $Obj{constructor(){super();}
$c$0(){0;
return this;}
static asFloat$2(obj,defvalue){if($isj(obj,'Number'))return ((obj));
if($isj(obj,'String')){try{return $Float.parseFloat(obj);
}catch(ex){}}return defvalue;
}
static asFloat$1(obj){return MathUtils.asFloat$2(obj,0);
}
static asFloatList$1(values){if(values==null)return null;
let converted=new $ArrayList();
for(let i=0;i<values.size();i++){converted.add(MathUtils.asFloat$1(values.get(i)));
}return converted;
}
static asDouble$2(obj,defvalue){if($isj(obj,'Number'))return ((obj));
if($isj(obj,'String')){try{return $Double.parseDouble(obj);
}catch(ex){}}return defvalue;
}
static asDouble$1(obj){return MathUtils.asDouble$2(obj,0);
}
static asDoubleList$1(values){if(values==null)return null;
let converted=new $ArrayList();
for(let i=0;i<values.size();i++){converted.add(MathUtils.asDouble$1(values.get(i)));
}return converted;
}
static asInt$2(obj,defvalue){if($isj(obj,'Number'))return Math.trunc((obj));
if($isj(obj,'String')){try{return $Integer.parseInt(obj);
}catch(ex){}}return defvalue;
}
static asInt$1(obj){return MathUtils.asInt$2(obj,0);
}
static toRadiansF$1(degrees){return $Math.toRadians(degrees);
}
static clamp$3(x,min,max){if(x<min)return min;
if(x>max)return max;
return x;
}
}
$st(MathUtils,'TAU',()=>2*$Math.PI);
class Field3Delegate$MultiballStatus extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field3Delegate$MultiballStatus,'PENDING',()=>$en(new Field3Delegate$MultiballStatus().$c$0(),'PENDING',0));
$st(Field3Delegate$MultiballStatus,'ACTIVE',()=>$en(new Field3Delegate$MultiballStatus().$c$0(),'ACTIVE',1));
$st(Field3Delegate$MultiballStatus,'INACTIVE',()=>$en(new Field3Delegate$MultiballStatus().$c$0(),'INACTIVE',2));
$st(Field3Delegate$MultiballStatus,'$vals',()=>[Field3Delegate$MultiballStatus.PENDING,Field3Delegate$MultiballStatus.ACTIVE,Field3Delegate$MultiballStatus.INACTIVE]);
class Field3Delegate extends BaseFieldDelegate{constructor(){super();this.baseBumperBonusDurationNanos=0;this.bumperBonusDurationNanos=0;this.bumperBonusActive=false;this.bumperBonusNanosElapsed=0;this.bumperElements=null;this.baseBumperBonusMultiplier=0;this.bumperBonusMultiplier=0;this.bumperBonusMultiplierIncrement=1;this.bumperBonusDurationIncrement=$TimeUnit.SECONDS.toNanos(1);this.upperTargetGroupCompleted=0;this.lowerTargetGroupCompleted=0;this.bumperEnergy=0;this.maxBumperEnergy=0;this.maxUpperTargetGroupCompleted=0;this.maxLowerTargetGroupCompleted=0;this.multiballStatus=Field3Delegate$MultiballStatus.INACTIVE;this.multiballFlashValues=$arr([3],0);this.multiballFlashIncrements=$arr([3],0);}
$c$0(){super.$c$0();
return this;}
static colorForTemperatureRatio$1(ratio){let len=Field3Delegate.TEMPERATURE_COLORS.length;
if(ratio<=0)return Field3Delegate.TEMPERATURE_COLORS[0];
if(ratio>=1)return Field3Delegate.TEMPERATURE_COLORS[len-1];
return Field3Delegate.TEMPERATURE_COLORS[$Math.round((len-1)*ratio)];
}
resetState$1(field){this.maxBumperEnergy=200;
this.maxUpperTargetGroupCompleted=2;
this.maxLowerTargetGroupCompleted=5;
this.baseBumperBonusDurationNanos=$TimeUnit.SECONDS.toNanos(15);
this.baseBumperBonusMultiplier=5;
this.resetBumperBonuses$1(field);
let bumpers=new $ArrayList();
for(const element of field.getFieldElements$0()){if((element instanceof BumperElement)){bumpers.add(element);
}}this.bumperElements=bumpers.toArray($arr([0],null));
}
resetBumperBonuses$1(field){this.bumperBonusDurationNanos=this.baseBumperBonusDurationNanos;
this.bumperBonusMultiplier=this.baseBumperBonusMultiplier;
this.bumperEnergy=0;
this.upperTargetGroupCompleted=0;
this.lowerTargetGroupCompleted=0;
field.getFieldElementById$1("UpperTargetIndicator").setNewColor$1(null);
field.getFieldElementById$1("LowerTargetIndicator").setNewColor$1(null);
field.getFieldElementById$1("BumperIndicator").setNewColor$1(null);
this.setMultiballRolloverActive$2(field,false);
}
restoreLeftBallSaver$1(field){(field.getFieldElementById$1("BallSaver-left")).setRetracted$1(false);
}
restoreRightBallSaver$1(field){(field.getFieldElementById$1("BallSaver-right")).setRetracted$1(false);
}
setColorForBumpers$1(color){for(const bumper of this.bumperElements){bumper.setNewColor$1(color);
bumper.setNewOuterColor$1((color==null?null:Color.withAlpha$2(color,128)));
}}
allRolloversInGroupActivated$3(field,rolloverGroup,ball){let id=rolloverGroup.getElementId$0();
if($eq("LeftRampRollover",id)||$eq("RightRampRollover",id)){this.startBumperBonus$0();
if(this.multiballStatus===Field3Delegate$MultiballStatus.INACTIVE&&this.isMultiballRolloverActive$1(field)){this.startMultiball$1(field);
}if(this.multiballStatus===Field3Delegate$MultiballStatus.ACTIVE){field.addScore$1(rolloverGroup.getScore$0());
}} else {rolloverGroup.setAllRolloversActivated$1(false);
field.incrementAndDisplayScoreMultiplier$1(1500);
}}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq("DropTargetLeftSave",id)){this.restoreLeftBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
} else if($eq("DropTargetRightSave",id)){this.restoreRightBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
} else if($eq("LowerMultiballTargets",id)){if(this.lowerTargetGroupCompleted<this.maxLowerTargetGroupCompleted){this.bumperBonusDurationNanos+=this.bumperBonusDurationIncrement;
++this.lowerTargetGroupCompleted;
let ratio=(this.lowerTargetGroupCompleted)/this.maxLowerTargetGroupCompleted;
field.getFieldElementById$1("LowerTargetIndicator").setNewColor$1(Field3Delegate.colorForTemperatureRatio$1(ratio));
this.checkForEnableMultiball$1(field);
}} else if($eq("UpperMultiballTargets",id)){if(this.upperTargetGroupCompleted<this.maxUpperTargetGroupCompleted){this.bumperBonusMultiplier+=this.bumperBonusMultiplierIncrement;
++this.upperTargetGroupCompleted;
let ratio=(this.upperTargetGroupCompleted)/this.maxUpperTargetGroupCompleted;
field.getFieldElementById$1("UpperTargetIndicator").setNewColor$1(Field3Delegate.colorForTemperatureRatio$1(ratio));
this.checkForEnableMultiball$1(field);
}}}
tick$2(field,nanos){if(this.bumperBonusActive){this.bumperBonusNanosElapsed+=nanos;
if(this.bumperBonusNanosElapsed>=this.bumperBonusDurationNanos){this.endBumperBonus$0();
} else {let fractionElapsed=(this.bumperBonusNanosElapsed)/this.bumperBonusDurationNanos;
let color=Field3Delegate.colorForTemperatureRatio$1(1-fractionElapsed);
this.setColorForBumpers$1(color);
}}if(this.multiballStatus===Field3Delegate$MultiballStatus.ACTIVE){if(field.getBalls$0().size()<=1){this.resetBumperBonuses$1(field);
this.multiballStatus=Field3Delegate$MultiballStatus.INACTIVE;
} else {this.tickMultiballFlashers$2(field,nanos);
}}}
startBumperBonus$0(){this.bumperBonusActive=true;
this.bumperBonusNanosElapsed=0;
}
endBumperBonus$0(){this.bumperBonusActive=false;
this.setColorForBumpers$1(null);
}
processCollision$4(field,element,hitBody,ball){if((element instanceof BumperElement)){let extraEnergy=0;
let bumperScore=Field3Delegate.BASE_BUMPER_SCORE;
if(this.bumperBonusActive){let fractionRemaining=1-((this.bumperBonusNanosElapsed)/this.bumperBonusDurationNanos);
extraEnergy=fractionRemaining*this.bumperBonusMultiplier;
let bonusScore=$Math.round(Field3Delegate.BASE_BUMPER_SCORE*extraEnergy/10)*10;
bumperScore+=bonusScore;
}field.addScoreWithAnimation$2(bumperScore,ball.getPosition$0());
field.getAudioPlayer$0().playScore$0();
this.bumperEnergy=$Math.min(this.bumperEnergy+1+extraEnergy,this.maxBumperEnergy);
let ratio=(this.bumperEnergy)/this.maxBumperEnergy;
field.getFieldElementById$1("BumperIndicator").setNewColor$1(Field3Delegate.colorForTemperatureRatio$1(ratio));
this.checkForEnableMultiball$1(field);
}}
setLaunchBarrierEnabled$2(field,enabled){let barrier=field.getFieldElementById$1("LaunchBarrier");
barrier.setRetracted$1(!enabled);
}
ballInSensorRange$3(field,sensor,ball){if($eq("LaunchBarrierSensor",sensor.getElementId$0())){this.setLaunchBarrierEnabled$2(field,true);
} else if($eq("LaunchBarrierRetract",sensor.getElementId$0())){this.setLaunchBarrierEnabled$2(field,false);
}}
gameStarted$1(field){this.setLaunchBarrierEnabled$2(field,false);
this.resetState$1(field);
this.multiballStatus=Field3Delegate$MultiballStatus.INACTIVE;
}
ballLost$1(field){this.setLaunchBarrierEnabled$2(field,false);
this.endBumperBonus$0();
if(this.multiballStatus===Field3Delegate$MultiballStatus.ACTIVE){this.resetBumperBonuses$1(field);
this.multiballStatus=Field3Delegate$MultiballStatus.INACTIVE;
}}
checkForEnableMultiball$1(field){if(this.bumperEnergy>=this.maxBumperEnergy&&this.upperTargetGroupCompleted>=this.maxUpperTargetGroupCompleted&&this.lowerTargetGroupCompleted>=this.maxLowerTargetGroupCompleted){this.setMultiballRolloverActive$2(field,true);
}}
isMultiballRolloverActive$1(field){return this.multiballStatus===Field3Delegate$MultiballStatus.INACTIVE&&(field.getFieldElementById$1("BumperIndicator")).isRolloverActiveAtIndex$1(0);
}
setMultiballRolloverActive$2(field,ready){(field.getFieldElementById$1("BumperIndicator")).setAllRolloversActivated$1(ready);
}
startMultiball$1(field){field.showGameMessage$2(field.resolveString$2("multiball_started_message"),2000);
this.multiballStatus=Field3Delegate$MultiballStatus.PENDING;
this.restoreLeftBallSaver$1(field);
this.restoreRightBallSaver$1(field);
let launchBall=(()=>{if(field.getBalls$0().size()<3)field.launchBall$0();
if(this.multiballStatus!==Field3Delegate$MultiballStatus.ACTIVE){this.multiballStatus=Field3Delegate$MultiballStatus.ACTIVE;
this.initializeMultiballFlashers$0();
}});
field.scheduleAction$2(1000,launchBall);
field.scheduleAction$2(3500,launchBall);
this.bumperBonusMultiplier+=this.bumperBonusMultiplierIncrement;
this.bumperBonusDurationNanos+=this.bumperBonusDurationIncrement;
}
initializeMultiballFlashers$0(){for(let i=0;i<3;i++){this.multiballFlashValues[i]=0;
this.multiballFlashIncrements[i]=0.2+0.3*Field3Delegate.RAND.nextDouble();
}}
colorForMultiballFlasher$1(index){return Field3Delegate.colorForTemperatureRatio$1($Math.abs(this.multiballFlashValues[index]-1));
}
tickMultiballFlashers$2(field,nanos){let seconds=nanos/1.0E9;
for(let i=0;i<3;i++){let nextVal=this.multiballFlashValues[i]+(seconds*this.multiballFlashIncrements[i]);
if(nextVal>2)nextVal-=2;
this.multiballFlashValues[i]=nextVal;
}field.getFieldElementById$1("UpperTargetIndicator").setNewColor$1(this.colorForMultiballFlasher$1(0));
field.getFieldElementById$1("LowerTargetIndicator").setNewColor$1(this.colorForMultiballFlasher$1(1));
field.getFieldElementById$1("BumperIndicator").setNewColor$1(this.colorForMultiballFlasher$1(2));
}
}
$st(Field3Delegate,'BASE_BUMPER_SCORE',()=>500);
$st(Field3Delegate,'TEMPERATURE_COLORS',()=>[Color.fromRGB$3(0,0,255),Color.fromRGB$3(0,16,255),Color.fromRGB$3(0,32,255),Color.fromRGB$3(0,48,255),Color.fromRGB$3(0,64,255),Color.fromRGB$3(0,80,255),Color.fromRGB$3(0,96,255),Color.fromRGB$3(0,112,255),Color.fromRGB$3(0,128,255),Color.fromRGB$3(0,144,255),Color.fromRGB$3(0,160,255),Color.fromRGB$3(0,176,255),Color.fromRGB$3(0,192,255),Color.fromRGB$3(0,208,255),Color.fromRGB$3(0,224,255),Color.fromRGB$3(0,240,255),Color.fromRGB$3(0,255,240),Color.fromRGB$3(0,255,208),Color.fromRGB$3(0,255,176),Color.fromRGB$3(0,255,144),Color.fromRGB$3(0,255,112),Color.fromRGB$3(0,255,80),Color.fromRGB$3(0,255,48),Color.fromRGB$3(0,255,16),Color.fromRGB$3(16,255,0),Color.fromRGB$3(48,255,0),Color.fromRGB$3(80,255,0),Color.fromRGB$3(112,255,0),Color.fromRGB$3(144,255,0),Color.fromRGB$3(176,255,0),Color.fromRGB$3(208,255,0),Color.fromRGB$3(240,255,0),Color.fromRGB$3(255,240,0),Color.fromRGB$3(255,228,0),Color.fromRGB$3(255,216,0),Color.fromRGB$3(255,204,0),Color.fromRGB$3(255,192,0),Color.fromRGB$3(255,180,0),Color.fromRGB$3(255,168,0),Color.fromRGB$3(255,156,0),Color.fromRGB$3(255,144,0),Color.fromRGB$3(255,132,0),Color.fromRGB$3(255,120,0),Color.fromRGB$3(255,108,0),Color.fromRGB$3(255,96,0),Color.fromRGB$3(255,84,0),Color.fromRGB$3(255,72,0),Color.fromRGB$3(255,60,0),Color.fromRGB$3(255,48,0),Color.fromRGB$3(255,36,0),Color.fromRGB$3(255,24,0),Color.fromRGB$3(255,12,0),Color.fromRGB$3(255,0,0)]);
$st(Field3Delegate,'RAND',()=>new $Random());
class Field1Delegate extends BaseFieldDelegate{constructor(){super();}
$c$0(){super.$c$0();
return this;}
allRolloversInGroupActivated$3(field,rolloverGroup,ball){rolloverGroup.setAllRolloversActivated$1(false);
field.incrementAndDisplayScoreMultiplier$1(1500);
if($eq("RampRollovers",rolloverGroup.getElementId$0())){let extraBallRollovers=field.getFieldElementById$1("ExtraBallRollovers");
if(extraBallRollovers.allRolloversActive$0()){extraBallRollovers.setAllRolloversActivated$1(false);
this.startMultiball$1(field);
}}}
restoreLeftBallSaver$1(field){(field.getFieldElementById$1("BallSaver-left")).setRetracted$1(false);
}
restoreRightBallSaver$1(field){(field.getFieldElementById$1("BallSaver-right")).setRetracted$1(false);
}
startMultiball$1(field){field.showGameMessage$2(field.resolveString$2("multiball_started_message"),2000);
this.restoreLeftBallSaver$1(field);
this.restoreRightBallSaver$1(field);
let launchBall=(()=>{if(field.getBalls$0().size()<3)field.launchBall$0();
});
field.scheduleAction$2(1000,launchBall);
field.scheduleAction$2(3500,launchBall);
}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq("DropTargetLeftSave",id)){this.restoreLeftBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
} else if($eq("DropTargetRightSave",id)){this.restoreRightBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
}let extraBallRollovers=field.getFieldElementById$1("ExtraBallRollovers");
if(extraBallRollovers!=null&&!extraBallRollovers.allRolloversActive$0()){extraBallRollovers.activateFirstUnactivatedRollover$0();
if(extraBallRollovers.allRolloversActive$0()){field.showGameMessage$2(field.resolveString$2("shoot_ramp_multiball_message"),1500);
}}}
setLaunchBarrierEnabled$2(field,enabled){let barrier=field.getFieldElementById$1("LaunchBarrier");
barrier.setRetracted$1(!enabled);
}
ballInSensorRange$3(field,sensor,ball){if($eq("LaunchBarrierSensor",sensor.getElementId$0())){this.setLaunchBarrierEnabled$2(field,true);
} else if($eq("LaunchBarrierRetract",sensor.getElementId$0())){this.setLaunchBarrierEnabled$2(field,false);
}}
gameStarted$1(field){this.setLaunchBarrierEnabled$2(field,false);
}
ballLost$1(field){this.setLaunchBarrierEnabled$2(field,false);
}
}
class Field8Delegate extends BaseFieldDelegate{constructor(){super();this.launchGate=null;this.rightGate=null;this.leftGate=null;this.laneRollovers=null;this.bonusCollectSaucer=null;this.leftOutlane=null;this.rightOutlane=null;this.rightBankInserts=null;this.eightBallInsert=null;this.bonusInserts=null;this.bonusMultiplierInserts=null;this.leftOrbitValueInserts=null;this.eightBallValueInserts=null;this.rightBankTargets=null;this.eightBallTarget=null;this.inlineTargets=null;this.leftOrbitSpinner=null;this.leftFlipper=null;this.rightFlipper=null;this.ballsCollected=0;this.racksCompleted=0;this.bonusMultiplier=0;this.eightBallValue=0;this.rightBankCompleted=false;this.bonusCollectLit=false;this.skillShotActive=false;}
$c$0(){super.$c$0();
return this;}
insertCommas$1(number){let df=new $DecimalFormat("#,###");
return df.format(number);
}
handleRightBankTargets$0(){for(let i=0;i<7;i++){if(!this.rightBankTargets.getBodies$0().get(i).isActive()){this.rightBankInserts.setRolloverActiveAtIndex$2(6-i,false);
this.bonusInserts.setRolloverActiveAtIndex$2(6-i,true);
}}}
increaseMultiplier$0(){if(this.bonusMultiplier!==5){this.bonusMultiplier+=1;
}}
countBallsCollected$0(){let numActive=0;
let n=this.bonusInserts.numberOfRollovers$0();
for(let i=0;i<n;i++){if(this.bonusInserts.isRolloverActiveAtIndex$1(i)){numActive+=1;
}}return numActive;
}
collectRack$1(field){this.bonusInserts.setAllRolloversActivated$1(true);
this.rightBankInserts.setAllRolloversActivated$1(false);
let targetsDown=0;
for(let i=0;i<7;i++){if(this.rightBankTargets.getBodies$0().get(i).isActive()){targetsDown+=1;
this.rightBankTargets.getBodies$0().get(i).setActive(false);
}}field.addScore$1(3000*targetsDown);
field.addScore$1(this.eightBallValue);
this.skillShotActive=false;
this.bonusCollectLit=true;
this.rightBankCompleted=true;
this.bonusCollectSaucer.setVisible$1(true);
this.racksCompleted+=1;
}
rightBankLightShow$1(field){let timer=500;
for(let i=0;i<7;i++){let index=i;
field.scheduleAction$2(timer+(100*i),(()=>(this.rightBankInserts.setRolloverActiveAtIndex$2(index,true))));
}field.scheduleAction$2(1200,(()=>(this.rightBankTargets.makeAllTargetsVisible$0())));
}
initFieldElements$1(field){this.launchGate=field.getFieldElementById$1("LaunchGate");
this.rightGate=field.getFieldElementById$1("RightGate");
this.leftGate=field.getFieldElementById$1("LeftGate");
this.laneRollovers=field.getFieldElementById$1("LaneRollovers");
this.bonusCollectSaucer=field.getFieldElementById$1("BonusCollectSaucer");
this.leftOutlane=field.getFieldElementById$1("LeftOutlane");
this.rightOutlane=field.getFieldElementById$1("RightOutlane");
this.rightBankInserts=field.getFieldElementById$1("RightBankInserts");
this.eightBallInsert=field.getFieldElementById$1("EightBallInsert");
this.bonusInserts=field.getFieldElementById$1("BonusInserts");
this.bonusMultiplierInserts=field.getFieldElementById$1("BonusMultiplierInserts");
this.leftOrbitValueInserts=field.getFieldElementById$1("LeftOrbitValueInserts");
this.eightBallValueInserts=field.getFieldElementById$1("EightBallValueInserts");
this.rightBankTargets=field.getFieldElementById$1("RightBankTargets");
this.eightBallTarget=field.getFieldElementById$1("EightBallTarget");
this.inlineTargets=field.getFieldElementById$1("InlineTargets");
this.leftOrbitSpinner=field.getFieldElementById$1("LeftOrbitSpinner");
this.leftFlipper=field.getFieldElementById$1("LeftFlipper");
this.rightFlipper=field.getFieldElementById$1("RightFlipper");
}
resetGameVariables$1(firstBall){if(firstBall){this.racksCompleted=0;
}this.ballsCollected=0;
this.bonusMultiplier=1;
this.eightBallValue=20000;
this.rightBankCompleted=false;
this.bonusCollectLit=false;
this.skillShotActive=false;
}
resetElements$2(field,firstBall){if(this.rightBankCompleted||firstBall){this.bonusInserts.setAllRolloversActivated$1(false);
this.rightBankCompleted=false;
this.rightBankLightShow$1(field);
}this.laneRollovers.setAllRolloversActivated$1(false);
this.bonusCollectSaucer.setAllRolloversActivated$1(false);
this.bonusCollectSaucer.setVisible$1(false);
this.leftOutlane.setVisible$1(false);
this.rightOutlane.setVisible$1(false);
this.eightBallInsert.setAllRolloversActivated$1(false);
this.bonusMultiplierInserts.setAllRolloversActivated$1(false);
this.leftOrbitValueInserts.setAllRolloversActivated$1(false);
this.leftOrbitValueInserts.activateFirstUnactivatedRollover$0();
this.eightBallValueInserts.setAllRolloversActivated$1(false);
this.eightBallValueInserts.activateFirstUnactivatedRollover$0();
this.eightBallTarget.makeAllTargetsVisible$0();
this.inlineTargets.makeAllTargetsVisible$0();
this.leftOrbitSpinner.setScore$1(500);
}
gameStarted$1(field){this.initFieldElements$1(field);
this.resetElements$2(field,true);
this.resetGameVariables$1(true);
}
isFieldActive$1(field){return true;
}
ballLost$1(field){this.ballsCollected=this.countBallsCollected$0();
let bonusTotal=((this.racksCompleted*56000)+(this.ballsCollected*7000))*this.bonusMultiplier;
field.addScore$1(bonusTotal);
field.showGameMessage$2("Bonus: "+this.insertCommas$1(bonusTotal),3000);
this.resetElements$2(field,false);
this.resetGameVariables$1(false);
}
processCollision$4(field,element,hitBody,ball){let id=element.getElementId$0();
if($eq(id,"RightBankTargets")){this.handleRightBankTargets$0();
} else if($eq(id,"InlineTargets")){this.increaseMultiplier$0();
this.bonusMultiplierInserts.activateFirstUnactivatedRollover$0();
}}
allRolloversInGroupActivated$3(field,rolloverGroup,ball){let id=rolloverGroup.getElementId$0();
switch(id){case "LaneRollovers":field.showGameMessage$2("Lanes Completed",3000);
;this.laneRollovers.setAllRolloversActivated$1(false);
;if(this.leftOrbitSpinner.getScore$0()<1500){this.leftOrbitSpinner.setScore$1(this.leftOrbitSpinner.getScore$0()+500);
this.leftOrbitValueInserts.activateFirstUnactivatedRollover$0();
this.eightBallValue+=20000;
this.eightBallValueInserts.activateFirstUnactivatedRollover$0();
};break;
;case "BonusCollectSaucer":this.bonusCollectLit=false;
;this.ballsCollected=this.countBallsCollected$0();
;let bonusTotal=((this.racksCompleted*56000)+(this.ballsCollected*7000))*this.bonusMultiplier;field.addScore$1(bonusTotal);
;field.showGameMessage$2("Bonus Collected: "+this.insertCommas$1(bonusTotal),3000);
;break;
;case "LeftOutlane":case "RightOutlane":field.showGameMessage$2("Scratch!",3000);
;break;
;}}
spinnerActivated$3(field,spinner,ball){if($eq("LeftOrbitSpinner",spinner.getElementId$0())){this.leftGate.setRetracted$1(true);
field.scheduleAction$2(2000,(()=>(this.leftGate.setRetracted$1(false))));
}}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq(id,"EightBallTarget")){if(this.rightBankCompleted){this.collectRack$1(field);
field.showGameMessage$2("Bonus Collect Lit",3000);
} else if(this.skillShotActive){this.collectRack$1(field);
field.showGameMessage$2("Breakshot!",3000);
} else {this.eightBallTarget.makeAllTargetsVisible$0();
field.addScoreWithAnimation$2(this.eightBallValue,ball.getPosition$0());
field.showGameMessage$2("Corner Pocket: "+this.insertCommas$1(this.eightBallValue),3000);
}} else if($eq(id,"RightBankTargets")&&!this.rightBankCompleted){this.rightBankCompleted=true;
this.eightBallInsert.setRolloverActiveAtIndex$2(0,true);
field.showGameMessage$2("Shoot the Eight Ball!",3000);
}}
ballInSensorRange$3(field,sensor,ball){let id=sensor.getElementId$0();
switch(id){case "LaunchGateRetract":this.launchGate.setRetracted$1(true);
;field.scheduleAction$2(1000,(()=>(this.launchGate.setRetracted$1(false))));
;if(this.leftFlipper.isFlipperEngaged$0()){this.skillShotActive=true;
this.leftGate.setRetracted$1(true);
field.scheduleAction$2(2000,(()=>(this.leftGate.setRetracted$1(false))));
};break;
;case "RightGateRetract":this.rightGate.setRetracted$1(true);
;field.scheduleAction$2(1000,(()=>(this.rightGate.setRetracted$1(false))));
;break;
;case "EndSkillShot":this.skillShotActive=false;
;break;
;}}
}
class Stars$StarCatalog extends $Obj{constructor(){super();this.decRadians=null;this.raRadians=null;this.x=null;this.y=null;this.z=null;this.magnitude=null;}
$c$0(){0;
return this;}
size$0(){return this.x.length;
}
}
class Stars$Constellation extends $Obj{constructor(){super();this.name=null;this.starIndices=null;this.centerRaRadians=0;this.centerDecRadians=0;this.angularRadius=0;this.segments=null;this.segmentsByIndex=new $HashMap();}
$c$0(){0;
return this;}
static withSegments$3(catalog,name,...segments){;let self=new Stars$Constellation().$c$0();
self.name=name;
self.segments=segments;
let starIndices=new $HashSet();
for(let i=0;i<segments.length;i+=2){let a=segments[i];
let b=segments[i+1];
let minIndex=$Math.min(a,b);
if(!self.segmentsByIndex.containsKey(minIndex)){self.segmentsByIndex.put(minIndex,new $HashSet());
}self.segmentsByIndex.get(minIndex).add($Math.max(a,b));
starIndices.add(a);
starIndices.add(b);
}let minRa=catalog.raRadians[segments[0]];
let maxRa=minRa;
let minDec=catalog.decRadians[segments[0]];
let maxDec=minDec;
let sumRa=0;
let sumDec=0;
for(const index of starIndices){let ra=catalog.raRadians[index];
let dec=catalog.decRadians[index];
sumRa+=ra;
sumDec+=dec;
minRa=$Math.min(minRa,ra);
maxRa=$Math.max(maxRa,ra);
minDec=$Math.min(minDec,dec);
maxDec=$Math.max(maxDec,dec);
}let avgRa=sumRa/starIndices.size();
let avgDec=sumDec/starIndices.size();
let maxDist=0;
for(const index of starIndices){let ra=catalog.raRadians[index];
let dec=catalog.decRadians[index];
let dist=Stars.greatCircleDistance$4(ra,dec,avgRa,avgDec);
maxDist=$Math.max(maxDist,dist);
}self.centerRaRadians=avgRa;
self.centerDecRadians=avgDec;
self.angularRadius=maxDist;
self.starIndices=starIndices;
return self;
}
}
class Stars extends $Obj{constructor(){super();}
$c$0(){0;
return this;}
static greatCircleDistance$4(ra1,dec1,ra2,dec2){return $Math.acos($Math.sin(dec1)*$Math.sin(dec2)+$Math.cos(dec1)*$Math.cos(dec2)*$Math.cos(ra1-ra2));
}
static makeCatalog$1(starData){let cat=new Stars$StarCatalog().$c$0();
;let numStars=Math.trunc(starData.length/3);
cat.decRadians=$arr([numStars],0);
cat.raRadians=$arr([numStars],0);
cat.x=$arr([numStars],0);
cat.y=$arr([numStars],0);
cat.z=$arr([numStars],0);
cat.magnitude=$arr([numStars],0);
for(let i=0;i<numStars;i++){let offset=3*i;
let rho=$Math.toRadians(starData[offset]);
let theta=$Math.toRadians(starData[offset+1]);
cat.decRadians[i]=rho;
cat.raRadians[i]=theta;
cat.x[i]=$Math.cos(rho)*$Math.cos(theta);
cat.y[i]=-$Math.cos(rho)*$Math.sin(theta);
cat.z[i]=$Math.sin(rho);
cat.magnitude[i]=starData[offset+2];
}return cat;
}
}
$st(Stars,'CATALOG',()=>Stars.makeCatalog$1(StarData.STAR_DATA));
$st(Stars,'CONSTELLATIONS',()=>$Arrays.asList(Stars$Constellation.withSegments$3(Stars.CATALOG,"Canis Major",0,785,580,785,566,580,566,785,0,47,0,37,47,494,461,494,23,461,23,37,37,90),Stars$Constellation.withSegments$3(Stars.CATALOG,"Gemini",17,555,317,555,401,555,401,817,326,817,45,817,298,555,298,320,248,320,298,519,43,519,187,817,187,601,146,187),Stars$Constellation.withSegments$3(Stars.CATALOG,"Leo",22,281,50,281,50,269,269,454,167,454,167,167,281,167,167,737,737,879,454,879,50,97,63,97,63,241,97,241,241,281,241,516,516,548),Stars$Constellation.withSegments$3(Stars.CATALOG,"Orion",5,247,74,247,58,31,29,31,29,74,7,26,7,31,7,253,26,74,26,253,7,594,594,823,809,823,823,1053,809,1053,26,212,212,351,351,365,212,768,768,1052,551,1052),Stars$Constellation.withSegments$3(Stars.CATALOG,"Sagittarius",53,240,101,240,53,205,101,205,35,101,35,117,35,168,117,168,35,190,205,117,134,205,117,134,134,432),Stars$Constellation.withSegments$3(Stars.CATALOG,"Ursa Major",36,82,82,86,36,233,86,233,233,33,33,73,38,73,36,348,82,402,348,402,245,348,245,402,86,357,283,357,283,743,176,357,176,188,188,273,204,402,204,315,200,315)));
class Field5Delegate$BallColor extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field5Delegate$BallColor,'BLUE',()=>$en(new Field5Delegate$BallColor().$c$0(),'BLUE',0));
$st(Field5Delegate$BallColor,'RED',()=>$en(new Field5Delegate$BallColor().$c$0(),'RED',1));
$st(Field5Delegate$BallColor,'YELLOW',()=>$en(new Field5Delegate$BallColor().$c$0(),'YELLOW',2));
$st(Field5Delegate$BallColor,'GREEN',()=>$en(new Field5Delegate$BallColor().$c$0(),'GREEN',3));
$st(Field5Delegate$BallColor,'$vals',()=>[Field5Delegate$BallColor.BLUE,Field5Delegate$BallColor.RED,Field5Delegate$BallColor.YELLOW,Field5Delegate$BallColor.GREEN]);
class Field5Delegate$MultiballStatus extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field5Delegate$MultiballStatus,'NOT_READY',()=>$en(new Field5Delegate$MultiballStatus().$c$0(),'NOT_READY',0));
$st(Field5Delegate$MultiballStatus,'READY',()=>$en(new Field5Delegate$MultiballStatus().$c$0(),'READY',1));
$st(Field5Delegate$MultiballStatus,'STARTING',()=>$en(new Field5Delegate$MultiballStatus().$c$0(),'STARTING',2));
$st(Field5Delegate$MultiballStatus,'ACTIVE',()=>$en(new Field5Delegate$MultiballStatus().$c$0(),'ACTIVE',3));
$st(Field5Delegate$MultiballStatus,'$vals',()=>[Field5Delegate$MultiballStatus.NOT_READY,Field5Delegate$MultiballStatus.READY,Field5Delegate$MultiballStatus.STARTING,Field5Delegate$MultiballStatus.ACTIVE]);
class Field5Delegate extends BaseFieldDelegate{constructor(){super();this.centerRolloversByColor=null;this.centerLinesByColor=null;this.launchBarrier=null;this.rampBonuses=null;this.extraBallBarriers=null;this.extraBallRollover=null;this.triangleRotationSpeedMultiplier=1;this.triangleRotationBaseSpeed=1.0;this.triangleRotationAngle=0;this.triangleCenterX=10.0;this.triangleCenterY=18.86;this.triangleRadius=$Math.sqrt(3.0)*2/3;this.triangleWalls=null;this.triangleCenterRollover=null;this.previousSensorIds=null;this.multiballStatus=null;this.multiballJackpotCount=0;}
$c$0(){super.$c$0();
return this;}
static buildBallColorMap$4(blueVal,redVal,yellowVal,greenVal){let map=new $HashMap();
map.put(Field5Delegate$BallColor.BLUE,blueVal);
map.put(Field5Delegate$BallColor.RED,redVal);
map.put(Field5Delegate$BallColor.YELLOW,yellowVal);
map.put(Field5Delegate$BallColor.GREEN,greenVal);
return map;
}
static setBallColor$2(ball,color){ball.setPrimaryColor$1(Field5Delegate.BALL_PRIMARY_COLORS.get(color));
ball.setSecondaryColor$1(Field5Delegate.BALL_SECONDARY_COLORS.get(color));
}
getBallColor$1(ball){let primaryColor=ball.getPrimaryColor$0();
for(const ballColor of Field5Delegate.BALL_COLOR_VALUES){if(primaryColor===Field5Delegate.BALL_PRIMARY_COLORS.get(ballColor)){return ballColor;
}}return null;
}
hasBallWithColor$2(field,ballColor){let balls=field.getBalls$0();
for(let i=0;i<balls.size();i++){if(ballColor===this.getBallColor$1(balls.get(i))){return true;
}}return false;
}
unusedBallColor$1(field){for(const ballColor of Field5Delegate.BALL_COLOR_VALUES){if(!this.hasBallWithColor$2(field,ballColor)){return ballColor;
}}return null;
}
allRolloversActiveForColor$1(ballColor){let rollovers=this.centerRolloversByColor.get(ballColor);
for(let i=0;i<rollovers.size();i++){if(!rollovers.get(i).allRolloversActive$0()){return false;
}}return true;
}
updateCenterRollovers$1(field){for(const ballColor of Field5Delegate.BALL_COLOR_VALUES){let hasColor=this.hasBallWithColor$2(field,ballColor)||Field5Delegate.IGNORE_BALL_COLOR;
let rollovers=this.centerRolloversByColor.get(ballColor);
for(let i=0;i<rollovers.size();i++){let ro=rollovers.get(i);
ro.setIgnoreBall$1(!hasColor);
if(hasColor){ro.setVisible$1(true);
ro.setNewColor$1(Field5Delegate.WALL_COLORS.get(ballColor));
} else {let active=ro.allRolloversActive$0();
ro.setVisible$1(active);
if(active){ro.setNewColor$1(Field5Delegate.DISABLED_ROLLOVER_COLORS.get(ballColor));
}}}}}
updateCenterLines$2(field,ball){let allLinesVisible=true;
for(const ballColor of Field5Delegate.BALL_COLOR_VALUES){let rollovers=this.centerRolloversByColor.get(ballColor);
let lines=this.centerLinesByColor.get(ballColor);
for(let i=0;i<rollovers.size();i++){let r1=rollovers.get(i);
let r2=rollovers.get((i===rollovers.size()-1?0:i+1));
let lineVisible=r1.allRolloversActive$0()&&r2.allRolloversActive$0();
lines.get(i).setVisible$1(lineVisible);
allLinesVisible=allLinesVisible&&lineVisible;
}}if(allLinesVisible){if(this.multiballStatus===Field5Delegate$MultiballStatus.ACTIVE){this.multiballJackpotCount+=1;
let msg=(this.multiballJackpotCount>1?field.resolveString$2("jackpot_received_with_multiplier_message",this.multiballJackpotCount):field.resolveString$2("jackpot_received_message"));
field.showGameMessage$2(msg,3000);
field.addScoreWithAnimation$2(Field5Delegate.JACKPOT_BASE_SCORE*this.multiballJackpotCount,ball.getPosition$0());
this.resetCenter$1(field);
} else if(this.multiballStatus===Field5Delegate$MultiballStatus.NOT_READY){field.showGameMessage$2(field.resolveString$2("shoot_pyramid_message"),3000);
this.multiballStatus=Field5Delegate$MultiballStatus.READY;
}}}
checkForRamp$4(field,ball,sensorId,ballColor){if($eq(sensorId,this.previousSensorIds.get(ball))){if(!this.hasBallWithColor$2(field,ballColor)&&!this.allRolloversActiveForColor$1(ballColor)){Field5Delegate.setBallColor$2(ball,ballColor);
this.updateCenterRollovers$1(field);
}let percentMultiplier=100+this.rampBonuses.get(ballColor);
if(field.getBalls$0().size()>1){percentMultiplier*=2;
}let score=(Math.trunc(Field5Delegate.RAMP_BASE_SCORE/100))*percentMultiplier;
field.addScoreWithAnimation$2(score,ball.getPosition$0());
field.getAudioPlayer$0().playRollover$0();
}}
resetCenter$1(field){for(const ballColor of Field5Delegate.BALL_COLOR_VALUES){let rollovers=this.centerRolloversByColor.get(ballColor);
for(let i=0;i<rollovers.size();i++){rollovers.get(i).setRolloverActiveAtIndex$2(0,false);
}}this.updateCenterRollovers$1(field);
this.updateCenterLines$2(field,null);
}
incrementRampBonus$3(field,ballColor,messageKey){this.rampBonuses.put(ballColor,this.rampBonuses.get(ballColor)+10);
let msg=field.resolveString$2(messageKey,this.rampBonuses.get(ballColor));
field.showGameMessage$2(msg,1500);
}
restoreLeftBallSaver$1(field){(field.getFieldElementById$1("BallSaver-left")).setRetracted$1(false);
}
restoreRightBallSaver$1(field){(field.getFieldElementById$1("BallSaver-right")).setRetracted$1(false);
}
startMultiball$1(field){for(let i=0;i<this.triangleWalls.size();i++){this.triangleWalls.get(i).setRetracted$1(false);
}this.triangleRotationSpeedMultiplier=-2.0;
this.resetCenter$1(field);
field.removeBallWithoutBallLoss$1(field.getBalls$0().get(0));
this.restoreLeftBallSaver$1(field);
this.restoreRightBallSaver$1(field);
let doLaunch=(()=>{let ball=field.launchBall$0();
Field5Delegate.setBallColor$2(ball,this.unusedBallColor$1(field));
this.updateCenterRollovers$1(field);
});
this.multiballStatus=Field5Delegate$MultiballStatus.STARTING;
this.multiballJackpotCount=0;
field.scheduleAction$2(1000,doLaunch);
field.scheduleAction$2(4000,doLaunch);
field.scheduleAction$2(7000,doLaunch);
field.scheduleAction$2(10000,(()=>{$fi(doLaunch,'run')();
this.multiballStatus=Field5Delegate$MultiballStatus.ACTIVE;
}));
}
endMultiball$1(field){this.triangleRotationSpeedMultiplier=1.0;
this.triangleCenterRollover.setRolloverActiveAtIndex$2(0,false);
this.resetCenter$1(field);
this.multiballStatus=Field5Delegate$MultiballStatus.NOT_READY;
}
doExtraBall$1(field){field.addExtraBall$0();
field.showGameMessage$2(field.resolveString$2("extra_ball_received_message"),3000);
}
resetExtraBallIfNeeded$0(){if(this.extraBallRollover.allRolloversActive$0()){this.extraBallRollover.setRolloverActiveAtIndex$2(0,false);
for(let i=0;i<this.extraBallBarriers.size();i++){this.extraBallBarriers.get(i).setRetracted$1(false);
}}}
gameStarted$1(field){this.launchBarrier=field.getFieldElementById$1("LaunchBarrier");
this.triangleRotationAngle=Field5Delegate.TAU/4;
this.triangleWalls=$Arrays.asList(field.getFieldElementById$1("TriangleWall1"),field.getFieldElementById$1("TriangleWall2"),field.getFieldElementById$1("TriangleWall3"));
this.triangleCenterRollover=field.getFieldElementById$1("TriangleCenter");
this.previousSensorIds=new $HashMap();
this.centerRolloversByColor=Field5Delegate.buildBallColorMap$4($Arrays.asList(field.getFieldElementById$1("CenterRollover_Blue_1"),field.getFieldElementById$1("CenterRollover_Blue_2"),field.getFieldElementById$1("CenterRollover_Blue_3")),$Arrays.asList(field.getFieldElementById$1("CenterRollover_Red_1"),field.getFieldElementById$1("CenterRollover_Red_2"),field.getFieldElementById$1("CenterRollover_Red_3")),$Arrays.asList(field.getFieldElementById$1("CenterRollover_Yellow_1"),field.getFieldElementById$1("CenterRollover_Yellow_2"),field.getFieldElementById$1("CenterRollover_Yellow_3")),$Arrays.asList(field.getFieldElementById$1("CenterRollover_Green_1"),field.getFieldElementById$1("CenterRollover_Green_2"),field.getFieldElementById$1("CenterRollover_Green_3")));
this.centerLinesByColor=Field5Delegate.buildBallColorMap$4($Arrays.asList(field.getFieldElementById$1("CenterLine_Blue_1_2"),field.getFieldElementById$1("CenterLine_Blue_2_3"),field.getFieldElementById$1("CenterLine_Blue_3_1")),$Arrays.asList(field.getFieldElementById$1("CenterLine_Red_1_2"),field.getFieldElementById$1("CenterLine_Red_2_3"),field.getFieldElementById$1("CenterLine_Red_3_1")),$Arrays.asList(field.getFieldElementById$1("CenterLine_Yellow_1_2"),field.getFieldElementById$1("CenterLine_Yellow_2_3"),field.getFieldElementById$1("CenterLine_Yellow_3_1")),$Arrays.asList(field.getFieldElementById$1("CenterLine_Green_1_2"),field.getFieldElementById$1("CenterLine_Green_2_3"),field.getFieldElementById$1("CenterLine_Green_3_1")));
this.rampBonuses=Field5Delegate.buildBallColorMap$4(0,0,0,0);
this.extraBallRollover=field.getFieldElementById$1("ExtraBallRollover");
this.extraBallBarriers=$Arrays.asList(field.getFieldElementById$1("ExtraBallBarrier_Blue"),field.getFieldElementById$1("ExtraBallBarrier_Red"),field.getFieldElementById$1("ExtraBallBarrier_Yellow"),field.getFieldElementById$1("ExtraBallBarrier_Green"));
this.updateCenterRollovers$1(field);
this.updateCenterLines$2(field,null);
this.multiballStatus=Field5Delegate$MultiballStatus.NOT_READY;
}
ballLost$1(field){this.updateCenterRollovers$1(field);
this.previousSensorIds.clear();
}
ballInSensorRange$3(field,sensor,ball){let sensorId=sensor.getElementId$0();
if($eq("LaunchBarrierSensor",sensorId)){this.launchBarrier.setRetracted$1(false);
} else if($eq("LaunchBarrierRetract",sensorId)){this.launchBarrier.setRetracted$1(true);
} else if($eq("RampSensor_OuterLeftTop",sensorId)){this.checkForRamp$4(field,ball,"RampSensor_OuterRightTop",Field5Delegate$BallColor.GREEN);
} else if($eq("RampSensor_OuterRightTop",sensorId)){this.checkForRamp$4(field,ball,"RampSensor_OuterLeftTop",Field5Delegate$BallColor.BLUE);
} else if($eq("RampSensor_LeftTop",sensorId)){this.checkForRamp$4(field,ball,"RampSensor_LeftMiddle",Field5Delegate$BallColor.RED);
} else if($eq("RampSensor_RightTop",sensorId)){this.checkForRamp$4(field,ball,"RampSensor_RightMiddle",Field5Delegate$BallColor.YELLOW);
} else if($eq("Sensor_ExtraBallExit",sensorId)){this.resetExtraBallIfNeeded$0();
}this.previousSensorIds.put(ball,sensorId);
}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq("DropTargetLeftSave",id)){this.restoreLeftBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
} else if($eq("DropTargetRightSave",id)){this.restoreRightBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
} else if($eq("DropTargets_BlueRamp",id)){this.incrementRampBonus$3(field,Field5Delegate$BallColor.BLUE,"blue_ramp_bonus_message");
} else if($eq("DropTargets_RedRamp",id)){this.incrementRampBonus$3(field,Field5Delegate$BallColor.RED,"red_ramp_bonus_message");
} else if($eq("DropTargets_YellowRamp",id)){this.incrementRampBonus$3(field,Field5Delegate$BallColor.YELLOW,"yellow_ramp_bonus_message");
} else if($eq("DropTargets_GreenRamp",id)){this.incrementRampBonus$3(field,Field5Delegate$BallColor.GREEN,"green_ramp_bonus_message");
}}
allRolloversInGroupActivated$3(field,rollovers,ball){let id=rollovers.getElementId$0();
if($eq("FlipperRollovers",id)){field.incrementAndDisplayScoreMultiplier$1(1500);
rollovers.setAllRolloversActivated$1(false);
} else if(rollovers===this.triangleCenterRollover){if(this.multiballStatus===Field5Delegate$MultiballStatus.READY){this.startMultiball$1(field);
}} else if(rollovers===this.extraBallRollover){this.doExtraBall$1(field);
}this.updateCenterLines$2(field,ball);
}
processCollision$4(field,element,bodyHit,ball){if(this.multiballStatus===Field5Delegate$MultiballStatus.READY){if(this.triangleWalls.contains(element)){(element).setRetracted$1(true);
}}}
isFieldActive$1(field){return true;
}
tick$2(field,nanos){if(this.triangleWalls!=null&&this.triangleRotationSpeedMultiplier!==0){this.triangleRotationAngle+=this.triangleRotationSpeedMultiplier*this.triangleRotationBaseSpeed*(nanos/1.0E9);
if(this.triangleRotationAngle<0)this.triangleRotationAngle+=Field5Delegate.TAU;
if(this.triangleRotationAngle>=Field5Delegate.TAU)this.triangleRotationAngle-=Field5Delegate.TAU;
let a0=this.triangleRotationAngle;
let a1=this.triangleRotationAngle+Field5Delegate.TAU/3;
let a2=this.triangleRotationAngle-Field5Delegate.TAU/3;
let x0=(this.triangleCenterX+this.triangleRadius*$Math.cos(a0));
let y0=(this.triangleCenterY+this.triangleRadius*$Math.sin(a0));
let x1=(this.triangleCenterX+this.triangleRadius*$Math.cos(a1));
let y1=(this.triangleCenterY+this.triangleRadius*$Math.sin(a1));
let x2=(this.triangleCenterX+this.triangleRadius*$Math.cos(a2));
let y2=(this.triangleCenterY+this.triangleRadius*$Math.sin(a2));
this.triangleWalls.get(0).setStartAndDirection$4(x0,y0,x1,y1);
this.triangleWalls.get(1).setStartAndDirection$4(x1,y1,x2,y2);
this.triangleWalls.get(2).setStartAndDirection$4(x2,y2,x0,y0);
}if(field.getBalls$0().size()<=1&&this.multiballStatus===Field5Delegate$MultiballStatus.ACTIVE){this.endMultiball$1(field);
}}
}
$st(Field5Delegate,'BALL_COLOR_VALUES',()=>Field5Delegate$BallColor.values$0());
$st(Field5Delegate,'TAU',()=>2*$Math.PI);
$st(Field5Delegate,'IGNORE_BALL_COLOR',()=>false);
$st(Field5Delegate,'JACKPOT_BASE_SCORE',()=>50000);
$st(Field5Delegate,'RAMP_BASE_SCORE',()=>5000);
$st(Field5Delegate,'BALL_PRIMARY_COLORS',()=>Field5Delegate.buildBallColorMap$4(Color.fromRGB$3(102,136,238),Color.fromRGB$3(238,136,136),Color.fromRGB$3(204,204,119),Color.fromRGB$3(119,221,119)));
$st(Field5Delegate,'BALL_SECONDARY_COLORS',()=>Field5Delegate.buildBallColorMap$4(Color.fromRGB$3(68,102,204),Color.fromRGB$3(204,102,102),Color.fromRGB$3(170,170,85),Color.fromRGB$3(85,187,85)));
$st(Field5Delegate,'WALL_COLORS',()=>Field5Delegate.buildBallColorMap$4(Color.fromRGB$3(0,102,255),Color.fromRGB$3(204,0,0),Color.fromRGB$3(204,204,0),Color.fromRGB$3(0,204,0)));
$st(Field5Delegate,'DISABLED_ROLLOVER_COLORS',()=>Field5Delegate.buildBallColorMap$4(Color.fromRGB$3(0,51,102),Color.fromRGB$3(102,0,0),Color.fromRGB$3(102,102,0),Color.fromRGB$3(0,102,0)));
class Field7Delegate$StarMode extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field7Delegate$StarMode,'WANDERING',()=>$en(new Field7Delegate$StarMode().$c$0(),'WANDERING',0));
$st(Field7Delegate$StarMode,'CONSTELLATION',()=>$en(new Field7Delegate$StarMode().$c$0(),'CONSTELLATION',1));
$st(Field7Delegate$StarMode,'$vals',()=>[Field7Delegate$StarMode.WANDERING,Field7Delegate$StarMode.CONSTELLATION]);
class Field7Delegate$ProjectionTarget extends $Obj{constructor(){super();this.rightAscension=0;this.declination=0;this.angularRadius=0;}
$c$0(){0;
return this;}
}
class Field7Delegate$Star2DProjection extends $Obj{constructor(){super();this.size=0;this.capacity=Field7Delegate.CATALOG.size$0();this.x=$arr([this.capacity],0);this.y=$arr([this.capacity],0);this.magnitude=$arr([this.capacity],0);this.indices=$arr([this.capacity],0);this.starIndexToProjIndex=$arr([this.capacity],0);}
$c$0(){0;
return this;}
size$0(){return this.size;
}
clear$0(){this.size=0;
$Arrays.fill(this.starIndexToProjIndex,-1);
}
add$4(xx,yy,mag,index){this.x[this.size]=xx;
this.y[this.size]=yy;
this.magnitude[this.size]=mag;
this.indices[this.size]=index;
this.starIndexToProjIndex[index]=this.size;
this.size+=1;
}
}
class Field7Delegate$StarState extends $Obj{constructor(){super();this.activatedStars=new $HashSet();this.lockedConstellations=new $ArrayList();this.currentConstellation=null;this.currentTarget=new Field7Delegate$ProjectionTarget().$c$0();this.projection=new Field7Delegate$Star2DProjection().$c$0();this.mode=Field7Delegate$StarMode.WANDERING;this.wanderNanos=0;this.wanderPeriodNanos=Field7Delegate.billions$1(40);this.animateFromTarget=new Field7Delegate$ProjectionTarget().$c$0();this.animateToTarget=new Field7Delegate$ProjectionTarget().$c$0();this.animationDurationNanos=Field7Delegate.billions$1(10);this.animationElapsedNanos=-1;}
$c$0(){0;
return this;}
updateWanderingProjection$1(nanos){this.wanderNanos=(this.wanderNanos+nanos)%this.wanderPeriodNanos;
this.currentTarget.rightAscension=Field7Delegate.TAU*(1-(1.0*this.wanderNanos/this.wanderPeriodNanos));
this.currentTarget.declination=0;
this.currentTarget.angularRadius=0.4;
}
updateAnimationProjection$1(nanos){this.animationElapsedNanos+=nanos;
let src=this.animateFromTarget;
let dst=this.animateToTarget;
let frac=$Math.min(1.0,1.0*this.animationElapsedNanos/this.animationDurationNanos);
this.currentTarget.rightAscension=Field7Delegate.interp$3(src.rightAscension,dst.rightAscension,frac);
this.currentTarget.declination=Field7Delegate.interp$3(src.declination,dst.declination,frac);
this.currentTarget.angularRadius=Field7Delegate.interp$3(src.angularRadius,dst.angularRadius,frac);
if(this.animationElapsedNanos>=this.animationDurationNanos){this.animationElapsedNanos=-1;
}}
updateConstellationProjection$0(){let dst=this.currentConstellation;
this.currentTarget.rightAscension=dst.centerRaRadians;
this.currentTarget.declination=dst.centerDecRadians;
this.currentTarget.angularRadius=Field7Delegate$StarState.CONSTELLATION_RADIUS_MULTIPLIER*dst.angularRadius;
}
tick$1(nanos){if(this.animationElapsedNanos>=0){this.updateAnimationProjection$1(nanos);
} else if(this.mode===Field7Delegate$StarMode.WANDERING){this.updateWanderingProjection$1(nanos);
} else if(this.currentConstellation!=null){this.updateConstellationProjection$0();
}Field7Delegate$StarState.projectVisibleStars$3(Field7Delegate.CATALOG,this.currentTarget,this.projection);
}
allStarsInConstellationActive$1(c){return this.activatedStars.containsAll(c.starIndices);
}
allStarsInCurrentConstellationActive$0(){return this.currentConstellation!=null&&this.allStarsInConstellationActive$1(this.currentConstellation);
}
enterWanderingMode$0(){if(this.mode!==Field7Delegate$StarMode.WANDERING){this.animateToStartPosition$0();
this.mode=Field7Delegate$StarMode.WANDERING;
this.wanderNanos=0;
}}
resetAndWander$0(){this.activatedStars.clear();
this.lockedConstellations.clear();
this.enterWanderingMode$0();
}
lockCurrentConstellation$0(){this.lockedConstellations.add(this.currentConstellation);
}
allConstellationsLocked$0(){return this.lockedConstellations.containsAll(Field7Delegate.CONSTELLATIONS);
}
activateStarsInActiveConstellationNearPoint$2(x,y){let newActivations=0;
if(this.currentConstellation!=null&&(x*x+y*y<1)){for(const starIndex of this.currentConstellation.starIndices){let pi=this.projection.starIndexToProjIndex[starIndex];
if(pi>=0){let px=this.projection.x[pi]/this.currentTarget.angularRadius;
let py=this.projection.y[pi]/this.currentTarget.angularRadius;
let dist2=(x-px)*(x-px)+(y-py)*(y-py);
if(dist2<0.1*0.1){if(!this.activatedStars.contains(starIndex)){this.activatedStars.add(starIndex);
newActivations+=1;
}}}}}return newActivations;
}
animateToConstellation$1(c){this.currentConstellation=c;
this.animateFromTarget.rightAscension=this.currentTarget.rightAscension;
this.animateFromTarget.declination=this.currentTarget.declination;
this.animateFromTarget.angularRadius=this.currentTarget.angularRadius;
this.animateToTarget.rightAscension=c.centerRaRadians;
this.animateToTarget.declination=c.centerDecRadians;
this.animateToTarget.angularRadius=Field7Delegate$StarState.CONSTELLATION_RADIUS_MULTIPLIER*c.angularRadius;
if(this.animateFromTarget.rightAscension>c.centerRaRadians+Field7Delegate.TAU/2){this.animateFromTarget.rightAscension-=Field7Delegate.TAU;
} else if(this.animateFromTarget.rightAscension<c.centerRaRadians-Field7Delegate.TAU/2){this.animateFromTarget.rightAscension+=Field7Delegate.TAU;
}this.animationElapsedNanos=0;
}
animateToStartPosition$0(){this.currentConstellation=null;
this.animateFromTarget.rightAscension=this.currentTarget.rightAscension;
this.animateFromTarget.declination=this.currentTarget.declination;
this.animateFromTarget.angularRadius=this.currentTarget.angularRadius;
this.animateToTarget.rightAscension=0;
this.animateToTarget.declination=0;
this.animateToTarget.angularRadius=0.4;
this.animationElapsedNanos=0;
}
switchToRandomUnlockedConstellation$0(){let candidates=new $ArrayList();
for(const c of Field7Delegate.CONSTELLATIONS){if(c!==this.currentConstellation&&!this.lockedConstellations.contains(c)){candidates.add(c);
}}if(candidates.isEmpty()){return false;
}let dst=candidates.get(Field7Delegate.RAND.nextInt(candidates.size()));
this.animateToConstellation$1(dst);
this.mode=Field7Delegate$StarMode.CONSTELLATION;
return true;
}
static projectVisibleStars$3(catalog,target,projection){projection.clear$0();
let rad2=target.angularRadius*target.angularRadius;
let catSize=catalog.size$0();
let sinRa=$Math.sin(target.rightAscension);
let cosRa=$Math.cos(target.rightAscension);
let sinDec=$Math.sin(target.declination);
let cosDec=$Math.cos(target.declination);
for(let i=0;i<catSize;i++){let x=catalog.x[i];
let y=catalog.y[i];
let z=catalog.z[i];
let x1=x*cosRa-y*sinRa;
let y1=x*sinRa+y*cosRa;
let z1=z;
let x2=x1*cosDec+z1*sinDec;
let y2=y1;
let z2=-x1*sinDec+z1*cosDec;
let yzOffsetSq=y2*y2+z2*z2;
if(x2>0&&yzOffsetSq<rad2){projection.add$4(y2,z2,catalog.magnitude[i],i);
}}}
}
$st(Field7Delegate$StarState,'CONSTELLATION_RADIUS_MULTIPLIER',()=>1.2);
class Field7Delegate$MultiballStatus extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field7Delegate$MultiballStatus,'INACTIVE',()=>$en(new Field7Delegate$MultiballStatus().$c$0(),'INACTIVE',0));
$st(Field7Delegate$MultiballStatus,'STARTING',()=>$en(new Field7Delegate$MultiballStatus().$c$0(),'STARTING',1));
$st(Field7Delegate$MultiballStatus,'ACTIVE',()=>$en(new Field7Delegate$MultiballStatus().$c$0(),'ACTIVE',2));
$st(Field7Delegate$MultiballStatus,'$vals',()=>[Field7Delegate$MultiballStatus.INACTIVE,Field7Delegate$MultiballStatus.STARTING,Field7Delegate$MultiballStatus.ACTIVE]);
class Field7Delegate extends BaseFieldDelegate{constructor(){super();this.starState=new Field7Delegate$StarState().$c$0();this.multiballStatus=null;this.numBallsLocked=0;this.starViewCenter=null;this.starViewRadius=0;this.lockRollovers=null;this.leftLoopGuide=null;this.rightLoopGuide=null;this.lockAndJackpotGuide=null;this.loopGuideColor=Color.fromRGB$3(0,170,102);this.lockGuideColor=Color.fromRGB$3(204,204,0);this.jackpotGuideColor=Color.fromRGB$3(170,0,0);this.guideTickCounter=0;this.guideTickMax=Field7Delegate.billions$1(5);this.rampScore=0;this.ballSaverLeft=null;this.ballSaverRight=null;}
$c$0(){super.$c$0();
return this;}
static billions$1(n){return 1000000000*n;
}
static interp$3(start,end,fraction){return start+fraction*(end-start);
}
isFieldActive$1(field){return true;
}
gameStarted$1(field){this.starState=new Field7Delegate$StarState().$c$0();
this.multiballStatus=Field7Delegate$MultiballStatus.INACTIVE;
this.numBallsLocked=0;
this.rampScore=Field7Delegate.BASE_RAMP_SCORE;
}
prepareForThumbnail$1(field){this.initFieldElements$1(field);
let constellation=Field7Delegate.CONSTELLATIONS.get(0);
for(const c of Field7Delegate.CONSTELLATIONS){if($eq("Orion",c.name)){constellation=c;
break;
}}this.starState.currentConstellation=constellation;
this.starState.mode=Field7Delegate$StarMode.CONSTELLATION;
this.starState.activatedStars.addAll(constellation.starIndices);
this.starState.tick$1(0);
field.setShapes$1(this.shapesFromProjection$0());
}
tick$2(field,nanos){if(this.starViewCenter==null){this.initFieldElements$1(field);
}this.starState.tick$1(nanos);
this.updateActivatedStars$1(field);
this.updateBallLockRollovers$1(field);
this.updateGuides$2(field,nanos);
field.setShapes$1(this.shapesFromProjection$0());
if(this.multiballStatus===Field7Delegate$MultiballStatus.ACTIVE&&field.getBalls$0().size()<=1){this.multiballStatus=Field7Delegate$MultiballStatus.INACTIVE;
this.starState.resetAndWander$0();
}}
allRolloversInGroupActivated$3(field,rolloverGroup,ball){let id=rolloverGroup.getElementId$0();
if($eq("FlipperRollovers",id)||$eq("TopRollovers",id)){rolloverGroup.setAllRolloversActivated$1(false);
field.incrementAndDisplayScoreMultiplier$1(1500);
} else if(this.lockRollovers.contains(rolloverGroup)){this.numBallsLocked++;
if(this.numBallsLocked===this.lockRollovers.size()){this.startMultiball$1(field);
} else {field.removeBallWithoutBallLoss$1(ball);
let msg=field.resolveString$2("ball_locked_message",this.numBallsLocked);
field.showGameMessage$2(msg,3000);
}this.starState.lockCurrentConstellation$0();
this.starState.enterWanderingMode$0();
}}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq("DropTargetLeftSave",id)){this.ballSaverLeft.setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
} else if($eq("DropTargetRightSave",id)){this.ballSaverRight.setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
} else if($eq("MiniFieldTopTargets",id)||$eq("MiniFieldLeftTargets",id)){this.rampScore+=Field7Delegate.RAMP_SCORE_INCREMENT;
field.showGameMessage$2(field.resolveString$2("ramp_bonus_increased_message"),1500);
}}
ballInSensorRange$3(field,sensor,ball){let id=sensor.getElementId$0();
let prevId=ball.getMostRecentSensorId$0();
if($eq("LaunchBarrierSensor",id)){this.setLaunchBarrierEnabled$2(field,true);
} else if($eq("LaunchBarrierRetract",id)){this.setLaunchBarrierEnabled$2(field,false);
} else if($eq("LeftFlipperDropSensor",id)||$eq("RightFlipperDropSensor",id)){ball.getBody$0().setLinearVelocity(0,0);
} else if($eq("MiniTableOrBallLockSensor",id)){let toLayer=Field7Delegate.MINITABLE_LAYER;
if(this.multiballStatus===Field7Delegate$MultiballStatus.INACTIVE&&this.starState.allStarsInCurrentConstellationActive$0()){toLayer=Field7Delegate.BALL_LOCK_LAYER;
}ball.moveToLayer$1(toLayer);
} else if($eq("LeftLoopDetector",id)&&!$eq(id,prevId)){this.handleLoop$2(field,ball);
} else if($eq("RightLoopDetector",id)&&!$eq(id,prevId)){this.handleLoop$2(field,ball);
} else if($eq("MiniFieldDetector",id)){if(this.starState.allConstellationsLocked$0()){this.doJackpot$2(field,ball);
}} else if(($eq("InnerOrbitLeftTrigger",id)&&$eq("InnerOrbitRightTrigger",prevId))||($eq("InnerOrbitRightTrigger",id)&&$eq("InnerOrbitLeftTrigger",prevId))){field.addScoreWithAnimation$2(this.rampScore,ball.getPosition$0());
}}
initFieldElements$1(field){let boundary=field.getFieldElementById$1("StarViewBoundary");
this.starViewCenter=boundary.getRolloverCenterAtIndex$1(0);
this.starViewRadius=boundary.getRolloverRadiusAtIndex$1(0);
this.lockRollovers=$Arrays.asList(field.getFieldElementById$1("BallLockRollover1"),field.getFieldElementById$1("BallLockRollover2"),field.getFieldElementById$1("BallLockRollover3"));
this.leftLoopGuide=field.getFieldElementById$1("LeftLoopGuide");
this.rightLoopGuide=field.getFieldElementById$1("RightLoopGuide");
this.lockAndJackpotGuide=field.getFieldElementById$1("LockAndJackpotGuide");
this.ballSaverLeft=field.getFieldElementById$1("BallSaver-left");
this.ballSaverRight=field.getFieldElementById$1("BallSaver-right");
}
handleLoop$2(field,ball){field.addScoreWithAnimation$2(this.rampScore,ball.getPosition$0());
if(!this.starState.allStarsInCurrentConstellationActive$0()){if(this.starState.switchToRandomUnlockedConstellation$0()){field.showGameMessage$2(this.starState.currentConstellation.name,3000);
}}}
setLaunchBarrierEnabled$2(field,enabled){let barrier=field.getFieldElementById$1("LaunchBarrier");
barrier.setRetracted$1(!enabled);
}
updateActivatedStars$1(field){let balls=field.getBalls$0();
let numNewStars=0;
let ballOverNewStar=null;
for(let i=0;i<balls.size();i++){let ball=balls.get(i);
if(ball.getLayer$0()!==0){continue;
}let bx=(ball.getPosition$0().x-this.starViewCenter.x)/this.starViewRadius;
let by=(ball.getPosition$0().y-this.starViewCenter.y)/this.starViewRadius;
let newStarsForBall=this.starState.activateStarsInActiveConstellationNearPoint$2(bx,by);
if(newStarsForBall>0){numNewStars+=newStarsForBall;
ballOverNewStar=ball;
}}if(numNewStars>0){field.addScoreWithAnimation$2(numNewStars*Field7Delegate.STAR_SCORE,ballOverNewStar.getPosition$0());
if(this.starState.allStarsInCurrentConstellationActive$0()){if(this.multiballStatus===Field7Delegate$MultiballStatus.INACTIVE){let key=(this.numBallsLocked===2?"multiball_ready_message":"ball_lock_ready_message");
field.showGameMessage$2(field.resolveString$2(key),2000);
} else {this.starState.lockCurrentConstellation$0();
let msg=(this.starState.allConstellationsLocked$0()?field.resolveString$2("shoot_ramp_jackpot_message"):field.resolveString$2("constellation_complete_message",this.starState.currentConstellation.name));
field.showGameMessage$2(msg,2000);
this.starState.enterWanderingMode$0();
}}}}
updateBallLockRollovers$1(field){for(let i=0;i<this.lockRollovers.size();i++){let activated=(this.numBallsLocked>i);
let enabled=(this.multiballStatus===Field7Delegate$MultiballStatus.INACTIVE&&this.numBallsLocked===i);
let rollover=this.lockRollovers.get(i);
rollover.setAllRolloversActivated$1(activated);
rollover.setIgnoreBall$1(!enabled);
}}
guideColorAlpha$0(){let angle=Field7Delegate.TAU*this.guideTickCounter/this.guideTickMax;
let frac=(1+$Math.sin(angle))/2;
return Math.trunc((75+180*frac));
}
updateGuides$2(field,nanos){this.guideTickCounter=(this.guideTickCounter+nanos)%this.guideTickMax;
let loopAlpha=0;
let lockAlpha=0;
let lockBaseColor=this.lockGuideColor;
if(field.getGameState$0().isGameInProgress$0()){if(this.multiballStatus===Field7Delegate$MultiballStatus.ACTIVE&&this.starState.allConstellationsLocked$0()){lockBaseColor=this.jackpotGuideColor;
lockAlpha=this.guideColorAlpha$0();
} else if(this.multiballStatus===Field7Delegate$MultiballStatus.INACTIVE&&this.starState.allStarsInCurrentConstellationActive$0()){lockAlpha=this.guideColorAlpha$0();
} else if(this.starState.mode===Field7Delegate$StarMode.WANDERING){loopAlpha=this.guideColorAlpha$0();
}}let loopColor=Color.withAlpha$2(this.loopGuideColor,loopAlpha);
this.leftLoopGuide.setNewColor$1(loopColor);
this.rightLoopGuide.setNewColor$1(loopColor);
let lockColor=Color.withAlpha$2(lockBaseColor,lockAlpha);
this.lockAndJackpotGuide.setNewColor$1(lockColor);
}
launchBallForMultiball$2(field,existingBall){let ball=existingBall;
if(ball==null){let center=this.lockRollovers.get(this.numBallsLocked-1).getRolloverCenterAtIndex$1(0);
ball=field.createBall$2(center.x,center.y);
}ball.moveToLayer$1(Field7Delegate.BALL_LOCK_LAYER);
ball.getBody$0().setLinearVelocity(0,-(5.0+Field7Delegate.RAND.nextFloat()));
field.playBallLaunchSound$0();
field.updateBallLaunchTimes$0();
this.numBallsLocked--;
}
startMultiball$1(field){let ball=field.getBalls$0().get(0);
let bb=ball.getBody$0();
let lastLock=this.lockRollovers.get(this.lockRollovers.size()-1);
let center=lastLock.getRolloverCenterAtIndex$1(0);
bb.setTransform(center.x,center.y,bb.getAngle());
bb.setLinearVelocity(0,0);
bb.setAngularVelocity(0);
let origGravity=bb.getGravityScale();
bb.setGravityScale(0);
field.showGameMessage$2(field.resolveString$2("multiball_started_message"),3000);
this.multiballStatus=Field7Delegate$MultiballStatus.STARTING;
this.ballSaverLeft.setRetracted$1(false);
this.ballSaverRight.setRetracted$1(false);
field.scheduleAction$2(1000,(()=>{bb.setGravityScale(origGravity);
this.launchBallForMultiball$2(field,ball);
}));
field.scheduleAction$2(3500,(()=>(this.launchBallForMultiball$2(field,null))));
field.scheduleAction$2(6000,(()=>{this.launchBallForMultiball$2(field,null);
this.multiballStatus=Field7Delegate$MultiballStatus.ACTIVE;
}));
}
doJackpot$2(field,ball){field.showGameMessage$2(field.resolveString$2("jackpot_received_message"),3000);
field.addScoreWithAnimation$2(Field7Delegate.JACKPOT_SCORE,ball.getPosition$0());
this.starState.resetAndWander$0();
}
starColorForIndex$1(starIndex){let isActive=this.starState.activatedStars.contains(starIndex);
let isInActiveConstellation=this.starState.currentConstellation!=null&&this.starState.currentConstellation.starIndices.contains(starIndex);
if(isInActiveConstellation){return (isActive?Field7Delegate.ACTIVE_STAR_ACTIVE_CONSTELLATION_COLOR:Field7Delegate.INACTIVE_STAR_ACTIVE_CONSTELLATION_COLOR);
} else {return (isActive?Field7Delegate.ACTIVE_STAR_INACTIVE_CONSTELLATION_COLOR:Field7Delegate.INACTIVE_STAR_INACTIVE_CONSTELLATION_COLOR);
}}
shapesFromProjection$0(){let proj=this.starState.projection;
let centerX=this.starViewCenter.x;
let centerY=this.starViewCenter.y;
let distScale=this.starViewRadius/this.starState.currentTarget.angularRadius;
let baseRadius=this.starViewRadius*0.015;
let shapes=new $ArrayList();
for(let i=0;i<proj.size$0();i++){let cx=centerX+proj.x[i]*distScale;
let cy=centerY+proj.y[i]*distScale;
let mag=proj.magnitude[i];
let alpha=((mag<=0)?255:$Math.max(0,Math.trunc((255-30*mag))));
let baseColor=this.starColorForIndex$1(proj.indices[i]);
let color=Color.withAlpha$2(baseColor,alpha);
let rmul=((mag<=0)?1.5:((mag>=4)?0.75:1.0));
shapes.add(Shape$Circle.create$7(cx,cy,rmul*baseRadius,Shape$FillType.SOLID,0,color,null));
}$Collections.reverse(shapes);
for(const c of Field7Delegate.CONSTELLATIONS){for(const starIndex of c.starIndices){if(this.starState.activatedStars.contains((starIndex))){let endpoints=c.segmentsByIndex.get(starIndex);
if(endpoints!=null){for(const endIndex of endpoints){if(this.starState.activatedStars.contains(endIndex)){let pi1=proj.starIndexToProjIndex[starIndex];
let pi2=proj.starIndexToProjIndex[endIndex];
if(pi1<0||pi2<0){continue;
}let x1=centerX+proj.x[pi1]*distScale;
let y1=centerY+proj.y[pi1]*distScale;
let x2=centerX+proj.x[pi2]*distScale;
let y2=centerY+proj.y[pi2]*distScale;
shapes.add(Shape$Line.create$7(x1,y1,x2,y2,0,Field7Delegate.CONSTELLATION_LINE_COLOR,null));
}}}}}}return shapes;
}
}
$st(Field7Delegate,'TAU',()=>2*$Math.PI);
$st(Field7Delegate,'RAND',()=>new $Random());
$st(Field7Delegate,'CONSTELLATIONS',()=>Stars.CONSTELLATIONS);
$st(Field7Delegate,'CATALOG',()=>Stars.CATALOG);
$st(Field7Delegate,'BALL_LOCK_LAYER',()=>4);
$st(Field7Delegate,'MINITABLE_LAYER',()=>1);
$st(Field7Delegate,'STAR_SCORE',()=>500);
$st(Field7Delegate,'JACKPOT_SCORE',()=>100000);
$st(Field7Delegate,'BASE_RAMP_SCORE',()=>5000);
$st(Field7Delegate,'RAMP_SCORE_INCREMENT',()=>1000);
$st(Field7Delegate,'ACTIVE_STAR_ACTIVE_CONSTELLATION_COLOR',()=>Color.fromRGB$3(240,240,0));
$st(Field7Delegate,'INACTIVE_STAR_ACTIVE_CONSTELLATION_COLOR',()=>Color.fromRGB$3(0,240,0));
$st(Field7Delegate,'ACTIVE_STAR_INACTIVE_CONSTELLATION_COLOR',()=>Color.fromRGB$3(192,192,0));
$st(Field7Delegate,'INACTIVE_STAR_INACTIVE_CONSTELLATION_COLOR',()=>Color.fromRGB$3(240,240,240));
$st(Field7Delegate,'CONSTELLATION_LINE_COLOR',()=>Color.fromRGBA$4(240,240,240,192));
class Field4Delegate extends BaseFieldDelegate{constructor(){super();this.launchBarrier=null;this.topBlocker=null;this.rightKicker=null;this.multiballKickers=null;this.lockedBallRollovers=null;this.lockedBallKickers=null;this.inMultiball=false;this.isMultiballStarting=false;this.bumperMultiplierIncrease=1;this.multiballStatusRollovers=null;this.ballsLocked=0;this.jackpot=0;this.baseJackpot=25;this.jackpotIncrease=5;}
$c$0(){super.$c$0();
return this;}
allStatusRolloversActiveForIndex$1(index){for(const rollovers of this.multiballStatusRollovers.values()){if(!rollovers.isRolloverActiveAtIndex$1(index))return false;
}return true;
}
setAllMultiballStatusRolloversActive$1(active){for(const rollovers of this.multiballStatusRollovers.values()){rollovers.setRolloverActiveAtIndex$2(0,active);
rollovers.setRolloverActiveAtIndex$2(1,active);
rollovers.setRolloverActiveAtIndex$2(2,active);
}}
setIgnoreBallForMultiballStatusRollovers$1(ignoreBall){for(const rollovers of this.multiballStatusRollovers.values()){rollovers.setIgnoreBall$1(ignoreBall);
}}
restoreLeftBallSaver$1(field){(field.getFieldElementById$1("BallSaver-left")).setRetracted$1(false);
}
restoreRightBallSaver$1(field){(field.getFieldElementById$1("BallSaver-right")).setRetracted$1(false);
}
clearMultiballStatus$0(){this.setAllMultiballStatusRolloversActive$1(false);
this.setIgnoreBallForMultiballStatusRollovers$1(true);
this.ballsLocked=0;
this.inMultiball=false;
this.isMultiballStarting=false;
}
increaseExtraBumperMultiplier$2(field,percent){this.bumperMultiplierIncrease+=percent;
let msg=field.resolveString$2("bumper_multiplier_message",this.bumperMultiplierIncrease);
field.showGameMessage$2(msg,1500);
}
startMultiball$1(field){field.showGameMessage$2(field.resolveString$2("multiball_started_message"),3000);
this.restoreLeftBallSaver$1(field);
this.restoreRightBallSaver$1(field);
this.lockedBallRollovers.get(2).setIgnoreBall$1(true);
this.lockedBallRollovers.get(2).setVisible$1(false);
this.ballsLocked=3;
this.inMultiball=true;
this.isMultiballStarting=true;
this.setAllMultiballStatusRolloversActive$1(false);
this.setIgnoreBallForMultiballStatusRollovers$1(false);
this.jackpot=this.baseJackpot;
field.scheduleAction$2(1000,(()=>{this.lockedBallKickers.get(1).setRetracted$1(true);
this.lockedBallKickers.get(2).setRetracted$1(true);
this.lockedBallRollovers.get(1).setIgnoreBall$1(true);
this.lockedBallRollovers.get(1).setVisible$1(false);
if(field.getBalls$0().size()<3){field.launchBall$0();
}}));
field.scheduleAction$2(3500,(()=>{this.isMultiballStarting=false;
this.lockedBallRollovers.get(0).setIgnoreBall$1(true);
this.lockedBallRollovers.get(0).setVisible$1(false);
if(field.getBalls$0().size()<3){field.launchBall$0();
}}));
}
doJackpot$1(field){field.addScore$1(this.jackpot*1000);
field.showGameMessage$2(field.resolveString$2("jackpot_received_message"),3000);
let multiplier=field.getScoreMultiplier$0();
let newMultiplierPercent=Math.trunc((multiplier*(100+this.jackpot)));
field.setScoreMultiplier$1(newMultiplierPercent/100.0);
this.jackpot+=this.jackpotIncrease;
this.setAllMultiballStatusRolloversActive$1(false);
}
gameStarted$1(field){this.launchBarrier=field.getFieldElementById$1("LaunchBarrier");
this.topBlocker=field.getFieldElementById$1("TopRampBlocker");
this.rightKicker=field.getFieldElementById$1("RightRampKicker");
this.multiballKickers=$Arrays.asList(field.getFieldElementById$1("MultiballKicker1"),field.getFieldElementById$1("MultiballKicker2"),field.getFieldElementById$1("MultiballKicker3"));
this.lockedBallRollovers=$Arrays.asList(field.getFieldElementById$1("LockedBallRollover1"),field.getFieldElementById$1("LockedBallRollover2"),field.getFieldElementById$1("LockedBallRollover3"));
for(const rollover of this.lockedBallRollovers){rollover.setRolloverActiveAtIndex$2(0,false);
rollover.setVisible$1(false);
rollover.setIgnoreBall$1(true);
}this.lockedBallKickers=$Arrays.asList(field.getFieldElementById$1("LockedBallKicker1"),field.getFieldElementById$1("LockedBallKicker2"),field.getFieldElementById$1("LockedBallKicker3"));
this.lockedBallKickers.get(1).setRetracted$1(true);
this.lockedBallKickers.get(2).setRetracted$1(true);
this.multiballStatusRollovers=new $HashMap();
for(const suffix of Field4Delegate.COLOR_SUFFIXES){this.multiballStatusRollovers.put(suffix,field.getFieldElementById$1("Rollovers."+suffix));
}this.clearMultiballStatus$0();
this.launchBarrier.setRetracted$1(true);
this.rightKicker.setRetracted$1(true);
}
ballLost$1(field){this.launchBarrier.setRetracted$1(false);
this.bumperMultiplierIncrease=1;
}
ballInSensorRange$3(field,sensor,ball){let id=sensor.getElementId$0();
if($eq("LaunchBarrierRetract",id)){this.launchBarrier.setRetracted$1(true);
} else if($eq("TopRampSensor",id)){this.launchBarrier.setRetracted$1(false);
this.topBlocker.setRetracted$1(true);
this.rightKicker.setRetracted$1(false);
} else if($eq("RightRampSensor",id)){this.topBlocker.setRetracted$1(false);
this.rightKicker.setRetracted$1(true);
} else if($eq("AfterRampKickerSensor",id)){this.topBlocker.setRetracted$1(false);
this.rightKicker.setRetracted$1(false);
}}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq("DropTargetLeftSave",id)){this.restoreLeftBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
} else if($eq("DropTargetRightSave",id)){this.restoreRightBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
} else if($eq("DropTargetTop",id)){this.increaseExtraBumperMultiplier$2(field,1);
}}
processCollision$4(field,element,hitBody,ball){let id=element.getElementId$0();
if(id!=null&&$S.startsWith(id,"Bumper.")){let suffix=$S.substring(id,7);
let multiplier=$Math.round(field.getScoreMultiplier$0()*100);
multiplier+=this.bumperMultiplierIncrease;
field.setScoreMultiplier$1(multiplier/100.0);
if(this.ballsLocked<3){let statusRollovers=this.multiballStatusRollovers.get(suffix);
statusRollovers.setRolloverActiveAtIndex$2(this.ballsLocked,true);
if(this.allStatusRolloversActiveForIndex$1(this.ballsLocked)){let lockedBallRollover=this.lockedBallRollovers.get(this.ballsLocked);
if(lockedBallRollover.getIgnoreBall$0()){lockedBallRollover.setIgnoreBall$1(false);
lockedBallRollover.setVisible$1(true);
lockedBallRollover.setRolloverActiveAtIndex$2(0,false);
let msg=((this.ballsLocked===2)?field.resolveString$2("multiball_ready_message"):field.resolveString$2("ball_lock_ready_message"));
field.showGameMessage$2(msg,3000);
}}}}}
allRolloversInGroupActivated$3(field,rollovers,ball){if(rollovers===this.lockedBallRollovers.get(0)){field.removeBallWithoutBallLoss$1(field.getBalls$0().get(0));
this.lockedBallKickers.get(1).setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("ball_locked_message",1),3000);
this.ballsLocked=1;
} else if(rollovers===this.lockedBallRollovers.get(1)){field.removeBallWithoutBallLoss$1(field.getBalls$0().get(0));
this.lockedBallKickers.get(2).setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("ball_locked_message",2),3000);
this.ballsLocked=2;
} else if(rollovers===this.lockedBallRollovers.get(2)){this.startMultiball$1(field);
} else if(this.inMultiball&&this.multiballStatusRollovers.containsValue(rollovers)){let isJackpot=true;
for(const statusRollovers of this.multiballStatusRollovers.values()){if(!statusRollovers.allRolloversActive$0()){isJackpot=false;
break;
}}if(isJackpot)this.doJackpot$1(field);
} else if($eq("FlipperRollovers",rollovers.getElementId$0())){this.increaseExtraBumperMultiplier$2(field,2);
rollovers.setAllRolloversActivated$1(false);
}}
tick$2(field,nanos){if(this.inMultiball&&!this.isMultiballStarting&&field.getBalls$0().size()<=1){this.clearMultiballStatus$0();
}}
}
$st(Field4Delegate,'COLOR_SUFFIXES',()=>$Arrays.asList("Blue","Cyan","Green","Yellow","Red","Magenta"));
class Field9Delegate$Card extends $Obj{constructor(){super();this.rank=0;this.suit=null;}
$c$2(rank,suit){0;
this.rank=rank;
this.suit=suit;
return this;}
equals$1(o){if(this===o)return true;
if(!((o instanceof Field9Delegate$Card)))return false;
let other=o;
return this.rank===other.rank&&$eq(this.suit,other.suit);
}
hashCode$0(){return 31*this.rank+$hash(this.suit);
}
toString$0(){return this.rank+this.suit;
}
}
class Field9Delegate$MultiballStatus extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field9Delegate$MultiballStatus,'INACTIVE',()=>$en(new Field9Delegate$MultiballStatus().$c$0(),'INACTIVE',0));
$st(Field9Delegate$MultiballStatus,'STARTING',()=>$en(new Field9Delegate$MultiballStatus().$c$0(),'STARTING',1));
$st(Field9Delegate$MultiballStatus,'ACTIVE',()=>$en(new Field9Delegate$MultiballStatus().$c$0(),'ACTIVE',2));
$st(Field9Delegate$MultiballStatus,'$vals',()=>[Field9Delegate$MultiballStatus.INACTIVE,Field9Delegate$MultiballStatus.STARTING,Field9Delegate$MultiballStatus.ACTIVE]);
class Field9Delegate$HandResult extends $Obj{constructor(){super();this.name=null;this.bonus=0;this.multiball=false;}
$c$3(name,bonus,multiball){0;
this.name=name;
this.bonus=bonus;
this.multiball=multiball;
return this;}
}
class Field9Delegate extends BaseFieldDelegate{constructor(){super();this.random=new $Random();this.hand=new $ArrayList();this.handBonus=0;this.multiballStatus=Field9Delegate$MultiballStatus.INACTIVE;this.leftRampCard=null;this.rightRampCard=null;this.launchBarrier=null;}
$c$0(){super.$c$0();
return this;}
static buildAllCards$0(){let cards=new $ArrayList();
for(const rank of Field9Delegate.ALL_RANKS){for(const suit of Field9Delegate.ALL_SUITS){cards.add(new Field9Delegate$Card().$c$2(rank,suit));
}}return $Collections.unmodifiableList(cards);
}
drawRandomCards$2(n,usedCards){let deck=new $ArrayList(Field9Delegate.ALL_CARDS);
$Collections.shuffle(deck,this.random);
deck.removeAll(usedCards);
return new $ArrayList(deck.subList(0,n));
}
drawRandomCard$1(usedCards){return this.drawRandomCards$2(1,usedCards).get(0);
}
static bestRankForStraight$1(unsortedRanks){let ranks=new $ArrayList(unsortedRanks);
ranks.sort($Collections.reverseOrder());
if(new $LinkedHashSet(ranks).size()<ranks.size()){return null;
}if(ranks.size()===1){let r=ranks.get(0);
return (r>=11?r-1:r+1);
}let allWheelOrAce=true;
for(const r of ranks){if(!(r===14||r<=5)){allWheelOrAce=false;
break;
}}if(ranks.contains(14)&&allWheelOrAce){for(const candidate of [14,5,4,3,2]){if(!ranks.contains(candidate))return candidate;
}}let max=ranks.get(0);
let min=ranks.get(ranks.size()-1);
let diff=max-min;
if(diff>4){return null;
}if(diff===ranks.size()-1){return (max===14?min-1:max+1);
} else {for(let v=max;v>=min;v--){if(!ranks.contains(v))return v;
}return null;
}}
static groupSizesToRanks$1(ranks){let groupSizes=new $LinkedHashMap();
for(const r of new $LinkedHashSet(ranks)){let size=$Collections.frequency(ranks,r);
groupSizes.computeIfAbsent(size,((k)=>(new $ArrayList()))).add(r);
}return groupSizes;
}
static ranksDescending$1(h){let ranks=new $ArrayList();
for(const c of h)ranks.add(c.rank);
ranks.sort($Collections.reverseOrder());
return ranks;
}
static firstSuitOtherThan$2(suits,exclude){for(const s of suits){if(!$eq(s,exclude))return s;
}return null;
}
static suitsOfRank$2(h,rank){let out=new $ArrayList();
for(const c of h){if(c.rank===rank)out.add(c.suit);
}return out;
}
static allSameSuit$1(h){let suit=h.get(0).suit;
for(const c of h){if(!$eq(c.suit,suit))return false;
}return true;
}
static minus$2(base,remove){let result=new $ArrayList(base);
result.removeAll(remove);
return result;
}
drawLuckyCards$1(h){let left=null;
let right=null;
let randSuits=new $ArrayList(Field9Delegate.ALL_SUITS);
$Collections.shuffle(randSuits,this.random);
let handRanks=Field9Delegate.ranksDescending$1(h);
if(h.size()===1){left=new Field9Delegate$Card().$c$2(h.get(0).rank,Field9Delegate.firstSuitOtherThan$2(randSuits,h.get(0).suit));
let rightRank=(h.get(0).rank>10?h.get(0).rank-1:h.get(0).rank+1);
right=new Field9Delegate$Card().$c$2(rightRank,h.get(0).suit);
} else if(h.size()===2){let remainingSuits=Field9Delegate.minus$2(randSuits,Field9Delegate.suitsOf$1(h));
if(h.get(0).rank===h.get(1).rank){left=new Field9Delegate$Card().$c$2(handRanks.get(0),remainingSuits.get(0));
right=new Field9Delegate$Card().$c$2(handRanks.get(0),remainingSuits.get(1));
} else {left=new Field9Delegate$Card().$c$2(handRanks.get(0),remainingSuits.get(0));
let straightRank=Field9Delegate.bestRankForStraight$1(handRanks);
right=((straightRank!=null)?new Field9Delegate$Card().$c$2(straightRank,h.get(0).suit):new Field9Delegate$Card().$c$2(handRanks.get(1),remainingSuits.get(1)));
}} else if(h.size()===3){let groups=Field9Delegate.groupSizesToRanks$1(handRanks);
if(groups.get(3)!=null){let remainingSuit=Field9Delegate.minus$2(randSuits,Field9Delegate.suitsOf$1(h)).get(0);
left=right=new Field9Delegate$Card().$c$2(h.get(0).rank,remainingSuit);
} else if(groups.get(2)!=null){let remainingSuits=Field9Delegate.minus$2(randSuits,Field9Delegate.suitsOfRank$2(h,groups.get(2).get(0)));
left=new Field9Delegate$Card().$c$2(groups.get(2).get(0),remainingSuits.get(0));
right=new Field9Delegate$Card().$c$2(groups.get(2).get(0),remainingSuits.get(1));
} else {let remainingSuits=Field9Delegate.minus$2(randSuits,Field9Delegate.suitsOfRank$2(h,groups.get(1).get(0)));
let straightRank=Field9Delegate.bestRankForStraight$1(handRanks);
left=new Field9Delegate$Card().$c$2(groups.get(1).get(0),remainingSuits.get(0));
right=((straightRank!=null)?new Field9Delegate$Card().$c$2(straightRank,h.get(0).suit):new Field9Delegate$Card().$c$2(groups.get(1).get(0),remainingSuits.get(1)));
}} else if(h.size()===4){let groups=Field9Delegate.groupSizesToRanks$1(handRanks);
if(groups.get(4)!=null){let r=(h.get(0).rank===14?13:14);
left=new Field9Delegate$Card().$c$2(r,randSuits.get(0));
right=new Field9Delegate$Card().$c$2(r,randSuits.get(1));
} else if(groups.get(3)!=null){let remainingSuit=Field9Delegate.minus$2(randSuits,Field9Delegate.suitsOf$1(h)).get(0);
left=right=new Field9Delegate$Card().$c$2(groups.get(3).get(0),remainingSuit);
} else if(groups.get(2)!=null){let remainingSuits=Field9Delegate.minus$2(randSuits,Field9Delegate.suitsOfRank$2(h,groups.get(2).get(0)));
left=new Field9Delegate$Card().$c$2(groups.get(2).get(0),remainingSuits.get(0));
right=new Field9Delegate$Card().$c$2(groups.get(2).get(0),remainingSuits.get(1));
} else {let remainingSuits=Field9Delegate.minus$2(randSuits,Field9Delegate.suitsOfRank$2(h,groups.get(1).get(0)));
let straightRank=Field9Delegate.bestRankForStraight$1(handRanks);
if(straightRank!=null){left=new Field9Delegate$Card().$c$2(straightRank,h.get(0).suit);
if(straightRank>handRanks.get(0)){let bottom=(handRanks.get(handRanks.size()-1)===2?14:handRanks.get(handRanks.size()-1)-1);
right=new Field9Delegate$Card().$c$2(bottom,h.get(0).suit);
} else {right=new Field9Delegate$Card().$c$2(straightRank,h.get(0).suit);
}} else if(Field9Delegate.allSameSuit$1(h)){let remainingRanks=Field9Delegate.minus$2(Field9Delegate.ALL_RANKS,handRanks);
remainingRanks.sort($Collections.reverseOrder());
left=new Field9Delegate$Card().$c$2(remainingRanks.get(0),h.get(0).suit);
right=new Field9Delegate$Card().$c$2(remainingRanks.get(1),h.get(0).suit);
} else {left=new Field9Delegate$Card().$c$2(groups.get(1).get(0),remainingSuits.get(0));
right=new Field9Delegate$Card().$c$2(groups.get(1).get(0),remainingSuits.get(1));
}}}return [left,right];
}
static suitsOf$1(h){let suits=new $ArrayList();
for(const c of h)suits.add(c.suit);
return suits;
}
evaluateHand$0(){let counts=new $HashMap();
for(const c of this.hand){counts.merge(c.rank,1,((...a)=>$Integer.sum(...a)));
}let groups=new $ArrayList(counts.values());
groups.sort($Collections.reverseOrder());
let isFlush=Field9Delegate.allSameSuit$1(this.hand);
let ranks=new $ArrayList();
for(const c of this.hand)ranks.add(c.rank);
$Collections.sort(ranks);
let isStraight=groups.get(0)===1&&(ranks.get(0)+4===ranks.get(4)||$eq(ranks,$Arrays.asList(2,3,4,5,14)));
if(isFlush&&$eq(ranks,$Arrays.asList(10,11,12,13,14))){return new Field9Delegate$HandResult().$c$3("Royal Flush",100000,true);
}if(isStraight&&isFlush)return new Field9Delegate$HandResult().$c$3("Straight Flush",75000,true);
if(groups.get(0)===4)return new Field9Delegate$HandResult().$c$3("Four of a Kind",60000,true);
if(groups.get(0)===3&&groups.get(1)===2)return new Field9Delegate$HandResult().$c$3("Full House",50000,true);
if(isFlush)return new Field9Delegate$HandResult().$c$3("Flush",40000,true);
if(isStraight)return new Field9Delegate$HandResult().$c$3("Straight",35000,true);
if(groups.get(0)===3)return new Field9Delegate$HandResult().$c$3("Three of a Kind",30000,true);
if(groups.get(0)===2&&groups.get(1)===2)return new Field9Delegate$HandResult().$c$3("Two Pair",20000,false);
if(groups.get(0)===2)return new Field9Delegate$HandResult().$c$3("Pair",10000,false);
return new Field9Delegate$HandResult().$c$3("High Card",5000,false);
}
addSuitShapes$6(shapes,suit,gx,gy,s,color){if($eq(suit,"H")){shapes.add(Shape$Arc.create$9(gx-0.23*s,gy+0.17*s,0.25*s,0.25*s,0,180,0,color,null));
shapes.add(Shape$Arc.create$9(gx+0.23*s,gy+0.17*s,0.25*s,0.25*s,0,180,0,color,null));
shapes.add(Shape$Line.create$7(gx-0.48*s,gy+0.13*s,gx,gy-0.5*s,0,color,null));
shapes.add(Shape$Line.create$7(gx+0.48*s,gy+0.13*s,gx,gy-0.5*s,0,color,null));
} else if($eq(suit,"D")){shapes.add(Shape$Line.create$7(gx,gy+0.5*s,gx+0.36*s,gy,0,color,null));
shapes.add(Shape$Line.create$7(gx+0.36*s,gy,gx,gy-0.5*s,0,color,null));
shapes.add(Shape$Line.create$7(gx,gy-0.5*s,gx-0.36*s,gy,0,color,null));
shapes.add(Shape$Line.create$7(gx-0.36*s,gy,gx,gy+0.5*s,0,color,null));
} else if($eq(suit,"C")){shapes.add(Shape$Circle.create$7(gx,gy+0.26*s,0.21*s,Shape$FillType.SOLID,0,color,null));
shapes.add(Shape$Circle.create$7(gx-0.23*s,gy-0.06*s,0.21*s,Shape$FillType.SOLID,0,color,null));
shapes.add(Shape$Circle.create$7(gx+0.23*s,gy-0.06*s,0.21*s,Shape$FillType.SOLID,0,color,null));
shapes.add(Shape$Line.create$7(gx,gy-0.1*s,gx,gy-0.5*s,0,color,null));
} else {shapes.add(Shape$Line.create$7(gx,gy+0.5*s,gx-0.4*s,gy-0.08*s,0,color,null));
shapes.add(Shape$Line.create$7(gx,gy+0.5*s,gx+0.4*s,gy-0.08*s,0,color,null));
shapes.add(Shape$Arc.create$9(gx-0.2*s,gy-0.14*s,0.2*s,0.2*s,180,360,0,color,null));
shapes.add(Shape$Arc.create$9(gx+0.2*s,gy-0.14*s,0.2*s,0.2*s,180,360,0,color,null));
shapes.add(Shape$Line.create$7(gx,gy-0.16*s,gx,gy-0.5*s,0,color,null));
}}
addCardShapes$5(shapes,cx,cy,w,card){let hw=0.5*w;
let hh=0.7*w;
let border=((card!=null)?Color.fromRGB$3(210,210,220):Color.fromRGB$3(70,70,85));
shapes.add(Shape$Line.create$7(cx-hw,cy-hh,cx-hw,cy+hh,0,border,null));
shapes.add(Shape$Line.create$7(cx-hw,cy+hh,cx+hw,cy+hh,0,border,null));
shapes.add(Shape$Line.create$7(cx+hw,cy+hh,cx+hw,cy-hh,0,border,null));
shapes.add(Shape$Line.create$7(cx+hw,cy-hh,cx-hw,cy-hh,0,border,null));
if(card!=null){let color=Field9Delegate.SUIT_COLORS.get(card.suit);
let ds=0.42*w;
let dy=cy+0.27*w;
for(const name of Field9Delegate.RANK_SEGMENTS.get(card.rank)){let u=Field9Delegate.SEGMENTS.get(name);
shapes.add(Shape$Line.create$7(cx+u[0]*ds,dy+u[1]*ds,cx+u[2]*ds,dy+u[3]*ds,0,color,null));
}this.addSuitShapes$6(shapes,card.suit,cx,cy-0.38*w,0.55*w,color);
}}
rebuildShapes$1(field){let shapes=new $ArrayList();
if(this.leftRampCard!=null){this.addCardShapes$5(shapes,Field9Delegate.LEFT_RAMP_CARD_POS[0],Field9Delegate.LEFT_RAMP_CARD_POS[1],Field9Delegate.LEFT_RAMP_CARD_SIZE,this.leftRampCard);
}if(this.rightRampCard!=null){this.addCardShapes$5(shapes,Field9Delegate.RIGHT_RAMP_CARD_POS[0],Field9Delegate.RIGHT_RAMP_CARD_POS[1],Field9Delegate.RIGHT_RAMP_CARD_SIZE,this.rightRampCard);
}for(let i=0;i<5;i++){this.addCardShapes$5(shapes,Field9Delegate.HAND_CARD_XS[i],Field9Delegate.HAND_CARD_Y,Field9Delegate.HAND_CARD_SIZE,((i<this.hand.size())?this.hand.get(i):null));
}field.setShapes$1(shapes);
}
startMultiball$1(field){this.multiballStatus=Field9Delegate$MultiballStatus.STARTING;
let launchBall=(()=>{if(field.getBalls$0().size()<3)field.launchBall$0();
});
field.scheduleAction$2(1000,launchBall);
field.scheduleAction$2(3500,(()=>{$fi(launchBall,'run')();
this.multiballStatus=Field9Delegate$MultiballStatus.ACTIVE;
}));
}
scoreMultiballJackpot$2(field,ball){let jackpot=this.handBonus+this.evaluateHand$0().bonus;
field.addScoreWithAnimation$2(jackpot,ball.getPosition$0());
field.showGameMessage$2(field.resolveString$2("jackpot_received_message"),1500);
}
clearMultiballStatus$1(field){this.multiballStatus=Field9Delegate$MultiballStatus.INACTIVE;
this.hand.clear();
let cards=this.drawRandomCards$2(2,$Collections.emptyList());
this.leftRampCard=cards.get(0);
this.rightRampCard=cards.get(1);
this.rebuildShapes$1(field);
}
collectCard$3(field,ball,card){this.hand.add(card);
if(this.hand.size()<5){field.showGameMessage$2(Field9Delegate.RANK_NAMES.get(card.rank)+" of "+Field9Delegate.SUIT_NAMES.get(card.suit),1500);
field.addScoreWithAnimation$2(Field9Delegate.CARD_COLLECT_SCORE,ball.getPosition$0());
if(card.equals$1(this.leftRampCard)){let used=new $ArrayList(this.hand);
used.add(this.rightRampCard);
this.leftRampCard=this.drawRandomCard$1(used);
}if(card.equals$1(this.rightRampCard)){let used=new $ArrayList(this.hand);
used.add(this.leftRampCard);
this.rightRampCard=this.drawRandomCard$1(used);
}} else {let result=this.evaluateHand$0();
let jackpot=result.bonus+this.handBonus;
field.addScoreWithAnimation$2(jackpot,ball.getPosition$0());
field.showGameMessage$2(field.resolveString$2("poker_hand_scored_message",result.name,jackpot),2500);
if(result.multiball){this.startMultiball$1(field);
this.leftRampCard=this.rightRampCard=null;
} else {this.hand.clear();
let cards=this.drawRandomCards$2(2,$Collections.emptyList());
this.leftRampCard=cards.get(0);
this.rightRampCard=cards.get(1);
}}this.rebuildShapes$1(field);
}
handleLeftRamp$2(field,ball){if(this.multiballStatus===Field9Delegate$MultiballStatus.INACTIVE){this.collectCard$3(field,ball,this.leftRampCard);
} else {this.scoreMultiballJackpot$2(field,ball);
}}
handleRightRamp$2(field,ball){if(this.multiballStatus===Field9Delegate$MultiballStatus.INACTIVE){this.collectCard$3(field,ball,this.rightRampCard);
} else {this.scoreMultiballJackpot$2(field,ball);
}}
handleCenterRamp$2(field,ball){if(this.multiballStatus===Field9Delegate$MultiballStatus.INACTIVE){if(this.hand.isEmpty()){this.hand.add(this.leftRampCard);
}let lucky=this.drawLuckyCards$1(this.hand);
this.leftRampCard=lucky[0];
this.rightRampCard=lucky[1];
field.showGameMessage$2(field.resolveString$2("lucky_draw_message"),2500);
field.addScoreWithAnimation$2(Field9Delegate.CENTER_RAMP_SCORE,ball.getPosition$0());
this.rebuildShapes$1(field);
} else {this.scoreMultiballJackpot$2(field,ball);
}}
gameStarted$1(field){this.launchBarrier=field.getFieldElementById$1("LaunchBarrier");
this.launchBarrier.setRetracted$1(true);
this.hand.clear();
this.handBonus=0;
this.multiballStatus=Field9Delegate$MultiballStatus.INACTIVE;
let cards=this.drawRandomCards$2(2,$Collections.emptyList());
this.leftRampCard=cards.get(0);
this.rightRampCard=cards.get(1);
this.rebuildShapes$1(field);
}
ballLost$1(field){this.launchBarrier.setRetracted$1(false);
}
prepareForThumbnail$1(field){this.leftRampCard=new Field9Delegate$Card().$c$2(14,"S");
this.rightRampCard=new Field9Delegate$Card().$c$2(9,"H");
this.hand.clear();
this.hand.add(new Field9Delegate$Card().$c$2(14,"C"));
this.hand.add(new Field9Delegate$Card().$c$2(8,"D"));
this.hand.add(new Field9Delegate$Card().$c$2(7,"H"));
this.rebuildShapes$1(field);
}
ballInSensorRange$3(field,sensor,ball){let sensorId=sensor.getElementId$0();
let prevSensorId=ball.getMostRecentSensorId$0();
if($eq("LaunchBarrierSensor",sensorId)){this.launchBarrier.setRetracted$1(false);
} else if($eq("LaunchBarrierRetract",sensorId)){this.launchBarrier.setRetracted$1(true);
} else if($eq("LeftRampSensor_Trigger",sensorId)&&$eq("LeftRampSensor_Enter",prevSensorId)){this.handleLeftRamp$2(field,ball);
} else if($eq("RightRampSensor_Trigger",sensorId)&&$eq("RightRampSensor_Enter",prevSensorId)){this.handleRightRamp$2(field,ball);
} else if($eq("CenterRampSensor_Trigger",sensorId)&&$eq("CenterRampSensor_Enter",prevSensorId)){this.handleCenterRamp$2(field,ball);
} else if(sensorId!=null&&$S.startsWith(sensorId,"RampDropSensor")){if(ball.getLayer$0()!==0&&ball.getLinearVelocity$0().len()<0.05){ball.moveToLayer$1(0);
}}}
processCollision$4(field,element,hitBody,ball){let id=element.getElementId$0();
if($S.startsWith(id,"RampEndCap")){let v=ball.getLinearVelocity$0();
ball.getBody$0().setLinearVelocity(v.x*0.2,v.y*0.2);
return ;
}if($eq("LeftCycleTargets",id)){if(this.leftRampCard!=null&&!(element).allTargetsHit$0()){let used=new $ArrayList(this.hand);
used.add(this.leftRampCard);
used.add(this.rightRampCard);
this.leftRampCard=this.drawRandomCard$1(used);
}this.rebuildShapes$1(field);
} else if($eq("RightCycleTargets",id)){if(this.rightRampCard!=null&&!(element).allTargetsHit$0()){let used=new $ArrayList(this.hand);
used.add(this.leftRampCard);
used.add(this.rightRampCard);
this.rightRampCard=this.drawRandomCard$1(used);
}this.rebuildShapes$1(field);
}}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq("DropTargetLeftSave",id)){let saver=field.getFieldElementById$1("BallSaver-left");
saver.setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
} else if($eq("DropTargetRightSave",id)){let saver=field.getFieldElementById$1("BallSaver-right");
saver.setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
} else if($eq("LeftCycleTargets",id)){if(this.hand.size()>0&&this.hand.size()<5){this.leftRampCard=this.drawLuckyCards$1(this.hand)[0];
this.rebuildShapes$1(field);
field.showGameMessage$2(field.resolveString$2("lucky_card_message"),2000);
}} else if($eq("RightCycleTargets",id)){if(this.hand.size()>0&&this.hand.size()<5){this.rightRampCard=this.drawLuckyCards$1(this.hand)[1];
this.rebuildShapes$1(field);
field.showGameMessage$2(field.resolveString$2("lucky_card_message"),2000);
}}}
allRolloversInGroupActivated$3(field,rolloverGroup,ball){if($eq("FlipperRollovers",rolloverGroup.getElementId$0())){rolloverGroup.setAllRolloversActivated$1(false);
field.incrementAndDisplayScoreMultiplier$1(1500);
} else if($eq("TopRollovers",rolloverGroup.getElementId$0())){rolloverGroup.setAllRolloversActivated$1(false);
this.handBonus+=1000;
field.showGameMessage$2(field.resolveString$2("hand_bonus_increased_message"),1500);
}}
tick$2(field,nanos){if(this.multiballStatus===Field9Delegate$MultiballStatus.ACTIVE&&field.getBalls$0().size()<=1){this.clearMultiballStatus$1(field);
}}
}
$st(Field9Delegate,'ALL_RANKS',()=>$Collections.unmodifiableList($Arrays.asList(2,3,4,5,6,7,8,9,10,11,12,13,14)));
$st(Field9Delegate,'ALL_SUITS',()=>$Collections.unmodifiableList($Arrays.asList("S","H","D","C")));
$st(Field9Delegate,'ALL_CARDS',()=>Field9Delegate.buildAllCards$0());
$st(Field9Delegate,'SUIT_COLORS',()=>new $HashMap());
$st(Field9Delegate,'SUIT_NAMES',()=>new $HashMap());
$st(Field9Delegate,'RANK_NAMES',()=>new $HashMap());
$st(Field9Delegate,'SEGMENTS',()=>new $HashMap());
$st(Field9Delegate,'RANK_SEGMENTS',()=>new $HashMap());
$st(Field9Delegate,'HAND_CARD_XS',()=>[5.9,7.65,9.4,11.15,12.9]);
$st(Field9Delegate,'HAND_CARD_Y',()=>11);
$st(Field9Delegate,'HAND_CARD_SIZE',()=>1.5);
$st(Field9Delegate,'LEFT_RAMP_CARD_POS',()=>[2.8,17.5]);
$st(Field9Delegate,'LEFT_RAMP_CARD_SIZE',()=>1.6);
$st(Field9Delegate,'RIGHT_RAMP_CARD_POS',()=>[16.5,16.6]);
$st(Field9Delegate,'RIGHT_RAMP_CARD_SIZE',()=>1.6);
$st(Field9Delegate,'CARD_COLLECT_SCORE',()=>2500);
$st(Field9Delegate,'CENTER_RAMP_SCORE',()=>2500);
class StarData extends $Obj{constructor(){super();}
$c$0(){0;
return this;}
}
$st(StarData,'STAR_DATA',()=>[-16.71,101.25,-1.43,-52.7,96.0,-0.62,19.19,213.9,-0.1,-60.84,219.9,0.01,38.78,279.3,0.03,-8.2,78.6,0.18,5.23,114.9,0.38,7.41,88.8,0.45,-57.24,24.45,0.45,-60.37,210.9,0.61,46.0,79.2,0.71,8.87,297.75,0.77,-63.1,186.6,0.77,16.51,69.0,0.85,46.01,79.2,0.96,-11.16,201.3,0.98,-26.43,247.35,1.06,28.03,116.4,1.14,-29.62,344.4,1.16,45.28,310.35,1.25,-59.69,192.0,1.25,-60.84,219.9,1.34,11.97,152.1,1.36,-28.97,104.7,1.5,-57.11,187.8,1.59,-37.1,263.4,1.62,6.35,81.3,1.64,28.61,81.6,1.65,-69.72,138.3,1.67,-1.2,84.0,1.69,-46.96,332.1,1.74,-1.94,85.2,1.74,-47.34,122.4,1.75,55.96,193.5,1.76,49.86,51.15,1.79,-34.38,276.0,1.79,61.75,165.9,1.81,-26.39,107.1,1.83,49.31,206.85,1.85,-59.51,125.7,1.86,-43.0,264.3,1.86,44.95,89.85,1.9,-69.03,252.15,1.91,16.4,99.45,1.93,-56.73,306.45,1.94,31.89,113.7,1.94,89.26,37.95,1.97,-17.96,95.7,1.98,-8.66,141.9,1.99,23.46,31.8,2.0,19.84,154.95,2.01,-54.71,131.25,2.02,-17.99,10.95,2.04,-26.3,283.8,2.05,35.62,17.4,2.05,-36.37,211.65,2.06,29.09,2.1,2.07,-46.88,340.65,2.07,-9.67,87.0,2.07,74.16,222.75,2.07,12.56,263.7,2.08,40.96,47.1,2.09,42.33,30.9,2.1,14.57,177.3,2.14,60.72,14.25,2.15,-48.96,190.35,2.2,-59.28,139.2,2.21,-40.0,120.9,2.21,26.71,233.7,2.22,40.26,305.55,2.23,-43.43,136.95,2.23,51.49,269.1,2.24,56.54,10.2,2.24,54.93,201.0,2.25,-0.3,82.95,2.25,59.15,2.25,2.27,-53.47,204.9,2.29,-34.29,252.6,2.29,-22.62,240.15,2.29,-47.39,220.5,2.3,-42.16,218.85,2.33,27.07,221.25,2.35,56.38,165.45,2.37,9.88,326.1,2.38,-39.03,265.65,2.39,-42.31,6.6,2.4,53.69,178.5,2.41,62.59,319.65,2.44,28.08,345.9,2.44,33.97,311.55,2.45,-29.3,111.0,2.45,-55.01,140.55,2.47,15.21,346.2,2.49,-10.57,249.3,2.54,4.09,45.6,2.54,-47.29,208.95,2.55,-19.81,241.35,2.56,20.52,168.6,2.56,-17.82,83.25,2.58,-17.54,183.9,2.58,-50.72,182.1,2.58,-29.88,285.6,2.6,-9.38,229.2,2.61,20.81,28.65,2.64,6.43,236.1,2.64,37.21,90.0,2.65,-34.07,84.9,2.65,-23.4,188.55,2.65,60.24,21.45,2.66,-43.13,224.7,2.68,18.4,208.65,2.68,33.17,74.25,2.69,-69.14,189.3,2.69,-49.42,161.7,2.69,-37.3,262.65,2.7,-37.1,109.35,2.71,10.61,296.55,2.72,-29.83,275.25,2.72,-3.69,243.6,2.73,61.51,246.0,2.74,-64.39,160.8,2.74,-36.71,200.1,2.75,-16.04,222.75,2.75,-5.91,83.85,2.75,4.57,265.8,2.76,21.49,247.5,2.78,14.39,258.6,2.78,-5.09,76.95,2.79,52.3,262.65,2.79,-58.75,183.75,2.79,-41.17,233.85,2.8,-77.26,6.45,2.8,-20.76,82.05,2.81,-28.22,249.0,2.82,-25.42,277.05,2.82,-24.3,121.95,2.83,15.18,3.3,2.83,31.88,58.5,2.84,-63.43,238.8,2.84,-55.53,261.3,2.84,-49.88,262.95,2.84,10.96,195.6,2.85,24.11,56.85,2.85,31.89,113.7,2.85,45.13,296.25,2.86,-61.57,29.7,2.86,22.51,95.7,2.87,-68.68,229.8,2.87,-16.13,326.7,2.87,-60.26,334.65,2.87,-21.02,287.4,2.88,-40.3,44.55,2.88,-26.11,239.7,2.89,38.32,193.95,2.89,8.29,111.75,2.89,-5.57,322.95,2.9,-25.59,245.25,2.9,40.01,59.4,2.9,53.51,46.2,2.91,31.6,250.35,2.91,-65.07,146.85,2.92,30.22,340.8,2.93,-50.61,102.45,2.94,-16.52,187.5,2.94,-0.32,331.5,2.95,-13.51,59.55,2.97,21.14,84.45,2.97,23.77,146.4,2.97,-30.42,271.5,2.98,-23.17,199.8,2.99,13.86,286.35,2.99,-40.13,266.85,2.99,34.99,32.4,3.0,-37.36,328.5,3.0,71.83,230.25,3.0,-38.05,252.9,3.0,44.5,167.4,3.0,47.79,55.8,3.01,-15.73,257.55,3.02,-23.83,105.75,3.02,-30.06,95.1,3.02,-22.62,182.55,3.02,43.82,75.45,3.03,38.31,217.95,3.04,-68.11,191.55,3.04,-14.78,305.25,3.05,27.96,292.65,3.05,25.13,100.95,3.06,41.5,155.55,3.06,67.66,288.15,3.07,-36.76,274.35,3.1,-63.02,174.0,3.11,5.95,133.8,3.11,-47.29,309.45,3.11,-16.19,162.45,3.11,-55.99,254.7,3.12,-35.77,87.75,3.12,-42.1,224.85,3.13,24.84,258.75,3.14,34.39,140.25,3.14,48.04,134.85,3.14,36.81,258.75,3.16,-57.03,142.8,3.16,65.71,257.25,3.17,51.68,143.25,3.17,-26.99,281.4,3.17,-43.2,99.45,3.17,41.23,76.65,3.18,-22.37,76.35,3.19,-37.04,267.45,3.19,-64.97,220.65,3.19,9.38,254.4,3.19,6.96,72.45,3.19,77.63,354.9,3.21,30.23,318.3,3.21,-40.65,230.4,3.22,70.56,322.2,3.23,-0.82,302.85,3.24,-4.69,244.65,3.24,-43.3,112.35,3.25,-25.28,226.05,3.25,32.69,284.7,3.25,-2.9,275.4,3.26,-74.24,56.85,3.26,-15.82,343.65,3.27,-26.68,211.65,3.27,-25.0,260.55,3.27,30.86,9.9,3.27,-61.94,102.0,3.27,-70.04,153.45,3.29,58.97,231.3,3.29,-16.21,78.3,3.29,-55.05,68.55,3.3,57.03,183.9,3.3,-61.69,157.95,3.3,22.51,93.75,3.31,-56.38,261.3,3.31,38.84,46.35,3.32,-46.72,16.5,3.32,-9.77,269.7,3.32,-27.67,286.8,3.32,15.43,168.6,3.33,-43.24,258.0,3.33,-62.47,63.6,3.33,-24.86,117.3,3.34,60.72,127.5,3.35,63.67,28.65,3.35,-2.4,81.15,3.35,12.9,101.25,3.36,3.11,291.3,3.36,-0.6,203.7,3.37,-44.69,230.7,3.37,6.42,131.7,3.38,9.93,83.85,3.39,3.4,193.95,3.39,-61.33,154.2,3.39,58.2,332.7,3.39,15.87,67.2,3.4,-15.73,257.55,3.4,-41.69,207.45,3.41,-43.32,22.05,3.41,-52.1,228.0,3.41,12.49,60.15,3.41,10.83,340.35,3.41,29.58,28.2,3.42,-66.2,311.25,3.42,27.72,266.55,3.42,-38.4,240.0,3.42,-58.97,137.7,3.43,23.42,154.2,3.43,-4.88,286.5,3.43,61.84,311.25,3.43,-10.18,17.1,3.45,42.91,154.2,3.45,57.82,12.3,3.45,-52.98,119.25,3.46,33.32,228.9,3.46,-1.45,190.35,3.46,-42.47,207.45,3.47,38.92,250.65,3.48,-51.32,342.15,3.48,16.76,151.8,3.48,24.6,342.45,3.48,33.09,169.65,3.49,-27.93,105.45,3.49,40.39,225.45,3.49,-15.94,25.95,3.49,-45.97,276.75,3.49,66.2,342.45,3.5,-32.51,102.45,3.5,19.49,299.7,3.51,-21.11,284.4,3.52,-1.45,190.35,3.52,33.36,282.45,3.52,-54.57,149.25,3.52,9.89,145.35,3.52,-9.77,55.8,3.53,19.18,67.2,3.53,21.98,110.1,3.53,6.2,332.55,3.53,9.19,124.2,3.53,-15.4,264.45,3.54,-3.43,237.45,3.54,-31.86,173.25,3.54,-14.82,86.7,3.55,-33.8,64.5,3.55,-46.06,214.8,3.55,-8.82,4.8,3.56,-38.02,253.05,3.56,-51.51,34.2,3.56,3.24,40.8,3.56,-14.78,169.8,3.56,-66.18,302.1,3.56,-36.26,230.4,3.57,30.37,217.95,3.57,47.16,135.9,3.57,72.73,275.25,3.57,24.4,116.1,3.57,-12.54,304.5,3.58,-22.45,86.1,3.58,16.54,109.5,3.58,48.63,24.45,3.59,-6.84,79.35,3.59,-60.4,185.4,3.59,-60.68,262.8,3.6,-52.92,130.05,3.6,33.96,103.2,3.6,-8.18,21.0,3.6,-28.14,234.3,3.6,-64.72,266.4,3.61,-71.55,195.6,3.61,-12.35,152.7,3.61,9.03,51.15,3.61,27.26,42.45,3.61,1.77,177.6,3.61,24.05,57.3,3.62,15.35,22.8,3.62,-37.97,116.25,3.62,-42.36,253.65,3.62,42.33,345.45,3.62,-66.73,176.4,3.63,14.6,309.45,3.64,15.42,236.55,3.65,-50.09,271.65,3.65,-0.02,337.2,3.65,15.63,64.95,3.65,29.11,231.9,3.66,-29.78,234.6,3.66,63.06,142.95,3.67,64.38,211.05,3.67,-58.45,313.65,3.67,5.61,72.75,3.68,-21.17,347.4,3.68,-33.19,130.95,3.68,-16.66,325.05,3.68,18.53,296.85,3.68,41.08,75.6,3.69,47.78,176.55,3.69,-62.51,146.25,3.69,53.9,9.3,3.69,-21.76,49.95,3.7,29.25,269.4,3.7,3.28,349.35,3.7,-51.61,28.95,3.7,4.48,237.75,3.71,2.44,73.5,3.71,-40.58,118.05,3.71,24.11,56.25,3.72,6.41,298.8,3.72,54.28,89.85,3.72,-14.17,89.1,3.72,43.93,316.2,3.72,9.56,271.8,3.73,56.87,268.35,3.73,-7.58,343.2,3.73,9.73,51.75,3.73,1.89,221.55,3.73,-9.46,53.25,3.73,19.15,245.55,3.74,-10.33,27.9,3.74,-47.1,136.05,3.75,-77.39,325.35,3.75,2.71,267.0,3.75,-62.49,83.4,3.76,-20.88,87.9,3.76,-66.14,126.45,3.76,-7.03,97.2,3.76,50.28,337.8,3.76,25.35,331.8,3.76,51.73,292.5,3.76,-2.6,84.75,3.77,55.9,42.6,3.77,-59.04,252.45,3.77,-21.74,286.2,3.77,42.58,56.25,3.77,-22.41,321.6,3.77,-46.65,130.2,3.77,15.91,309.9,3.77,17.54,65.7,3.77,13.73,220.35,3.78,-58.85,163.35,3.78,27.8,111.45,3.78,59.04,147.75,3.78,-9.5,311.85,3.78,-70.5,107.25,3.78,34.22,163.35,3.79,44.86,47.4,3.79,46.74,303.45,3.8,10.54,233.7,3.8,-26.8,114.75,3.8,53.37,289.35,3.8,-30.56,68.85,3.81,-58.74,156.9,3.81,26.3,235.65,3.81,46.46,354.45,3.82,38.04,318.75,3.82,46.01,264.9,3.82,1.98,247.8,3.82,2.76,30.45,3.82,69.33,172.8,3.82,36.8,139.65,3.82,-16.84,156.45,3.83,-79.04,222.0,3.83,-42.1,209.55,3.83,15.96,67.2,3.84,32.29,56.1,3.84,-48.23,159.3,3.84,-1.39,335.4,3.84,9.31,158.25,3.84,28.76,271.95,3.84,-72.13,188.1,3.84,-60.64,133.8,3.84,-21.06,273.45,3.84,70.27,297.0,3.84,21.77,275.85,3.85,69.79,188.4,3.85,-33.44,95.55,3.85,-8.24,278.85,3.85,-42.29,63.45,3.85,-64.81,56.1,3.85,-42.12,153.75,3.85,15.66,239.1,3.85,-51.07,86.85,3.85,-48.54,189.45,3.85,-35.47,82.8,3.86,-63.69,243.9,3.86,38.5,14.25,3.86,37.25,269.1,3.86,-44.8,209.7,3.87,-29.21,239.25,3.87,24.37,56.4,3.87,-46.04,131.55,3.87,1.01,298.05,3.87,19.29,28.35,3.88,26.01,148.2,3.88,-5.66,220.8,3.88,-45.25,347.55,3.88,-48.74,228.0,3.88,-45.75,2.4,3.88,-0.67,184.95,3.89,-78.9,248.4,3.89,-24.18,103.5,3.89,2.32,138.6,3.89,-8.9,44.1,3.89,35.08,299.1,3.89,-39.41,202.8,3.9,-14.79,233.85,3.9,-1.14,144.9,3.9,-54.49,170.25,3.9,46.31,244.95,3.91,-3.91,126.45,3.91,-50.23,187.05,3.91,-14.3,69.6,3.91,5.99,60.75,3.91,-47.05,226.35,3.91,30.93,255.0,3.92,5.25,318.9,3.92,-72.61,115.5,3.93,-58.98,167.1,3.93,52.76,43.5,3.93,-49.07,22.8,3.93,-17.85,290.4,3.93,-3.35,69.15,3.93,2.93,270.15,3.93,-20.67,241.65,3.93,18.15,131.1,3.94,-43.68,6.6,3.94,-28.95,115.95,3.94,41.17,314.25,3.94,-55.25,17.1,3.94,-9.55,115.35,3.94,54.92,201.0,3.95,-28.99,48.0,3.95,72.42,30.9,3.95,-19.26,99.15,3.96,-40.62,291.0,3.96,-62.32,137.85,3.96,47.71,303.9,3.96,-44.46,290.7,3.96,23.57,341.7,3.96,-42.82,89.85,3.96,47.71,62.1,3.96,-20.1,350.7,3.96,-72.91,300.15,3.97,-52.37,182.85,3.97,-34.02,66.0,3.97,-43.5,337.35,3.97,39.15,87.9,3.97,-35.31,130.05,3.97,-67.96,109.2,3.97,-33.63,237.75,3.97,45.59,323.55,3.98,35.79,59.7,3.98,-58.24,349.35,3.99,-21.08,30.0,3.99,-6.27,93.75,3.99,10.53,171.0,4.0,-19.46,243.0,4.0,-74.03,156.15,4.0,20.57,106.05,4.01,54.99,201.3,4.01,50.69,25.95,4.01,-37.79,220.5,4.01,-66.4,135.6,4.01,-26.77,108.75,4.01,58.56,240.45,4.01,30.37,307.35,4.01,-71.43,280.8,4.01,-3.25,71.4,4.01,-50.16,244.95,4.02,-5.74,285.45,4.02,-24.73,182.1,4.02,15.07,284.85,4.02,-27.71,132.6,4.02,-57.18,193.65,4.03,28.76,131.7,4.03,60.44,75.9,4.03,33.85,34.35,4.03,6.86,359.85,4.03,11.3,308.25,4.03,6.53,176.4,4.04,-0.12,338.85,4.04,-6.84,63.0,4.04,49.61,47.25,4.05,-13.59,342.45,4.05,15.8,207.3,4.05,-49.43,219.45,4.05,-37.89,215.1,4.05,6.03,170.25,4.05,-17.68,171.15,4.06,-64.0,184.65,4.06,13.51,74.1,4.06,-67.96,184.35,4.06,-35.17,220.95,4.06,-42.65,131.1,4.06,26.9,114.0,4.06,51.85,216.3,4.06,-53.16,254.85,4.06,58.42,337.35,4.07,-76.92,124.65,4.07,-58.8,229.35,4.07,-45.28,227.25,4.07,19.8,320.55,4.08,-23.62,45.6,4.08,-68.66,35.4,4.08,-59.23,143.55,4.08,-12.04,103.5,4.08,0.33,39.9,4.08,-6.0,214.05,4.08,-18.3,165.0,4.08,43.95,283.8,4.08,-17.23,316.5,4.08,24.27,11.85,4.08,41.41,24.15,4.09,18.14,237.15,4.09,9.29,84.3,4.09,-49.07,277.2,4.1,-46.37,117.3,4.1,-39.34,287.55,4.1,-78.61,158.85,4.11,-15.63,105.9,4.11,-42.99,129.45,4.11,-37.9,287.4,4.11,-52.75,345.15,4.11,41.78,135.15,4.11,-39.86,40.2,4.11,-61.18,176.7,4.11,-66.32,234.15,4.11,-14.85,147.9,4.11,-40.47,142.65,4.12,48.41,63.75,4.12,-43.75,337.5,4.12,-26.92,312.9,4.12,-41.87,298.8,4.12,9.65,90.6,4.12,-68.27,39.9,4.12,-81.38,341.55,4.13,-16.73,238.5,4.13,-7.81,81.0,4.13,8.73,181.35,4.13,49.23,41.1,4.13,20.21,97.2,4.13,-25.27,311.55,4.13,5.63,355.05,4.13,23.95,56.55,4.14,5.7,129.45,4.14,37.75,334.05,4.14,12.94,52.65,4.14,31.36,233.25,4.14,26.88,239.4,4.14,25.65,326.1,4.14,37.15,260.85,4.15,-0.49,108.0,4.15,44.33,355.05,4.15,-64.61,181.65,4.15,23.26,91.05,4.16,-36.2,57.3,4.17,-24.18,261.6,4.17,62.93,8.25,4.17,-7.78,334.2,4.17,31.78,112.35,4.18,46.09,214.05,4.18,-10.27,213.15,4.18,-35.26,249.15,4.18,-27.04,340.2,4.18,20.55,281.4,4.19,57.04,333.75,4.19,12.17,341.7,4.19,-34.45,207.3,4.19,-22.88,119.25,4.2,5.95,82.65,4.2,-32.54,343.95,4.2,36.71,156.9,4.2,42.44,248.55,4.2,2.5,271.35,4.21,82.04,251.55,4.21,59.94,52.2,4.21,22.29,66.3,4.21,62.99,307.35,4.21,-36.8,241.65,4.22,-65.37,321.6,4.22,-18.46,246.75,4.22,-48.1,118.35,4.22,-64.88,4.95,4.22,-23.25,56.7,4.22,38.32,42.6,4.22,-62.19,283.05,4.22,71.34,275.25,4.22,39.39,319.35,4.22,-4.75,281.85,4.22,30.72,311.4,4.22,36.9,283.65,4.22,-6.05,348.6,4.22,-9.09,348.9,4.22,49.31,326.7,4.23,-33.04,206.4,4.23,44.93,242.25,4.23,1.54,210.45,4.23,28.88,115.8,4.23,58.78,325.95,4.23,-77.52,250.8,4.23,-12.88,265.35,4.24,-47.7,36.75,4.24,-13.86,41.1,4.24,-79.31,184.65,4.24,-34.7,247.8,4.24,86.26,17.25,4.24,50.35,61.65,4.25,-8.75,77.25,4.25,43.19,125.7,4.25,61.12,326.4,4.25,10.16,68.85,4.25,-51.49,64.05,4.25,41.26,69.15,4.25,75.7,216.9,4.25,-40.18,193.35,4.26,47.24,17.4,4.26,27.88,198.0,4.26,64.63,330.9,4.26,-21.63,53.4,4.26,66.34,73.5,4.26,-43.07,49.95,4.26,21.6,270.45,4.26,11.86,134.55,4.26,-38.63,264.15,4.26,9.16,26.4,4.26,6.38,352.05,4.27,10.11,41.25,4.27,8.89,63.9,4.27,7.89,15.75,4.27,41.36,188.4,4.27,12.51,69.6,4.27,-44.8,290.85,4.27,-47.88,229.65,4.27,22.96,70.5,4.27,16.12,311.7,4.27,-49.91,196.8,4.27,56.57,303.3,4.28,0.4,54.15,4.28,-31.07,156.75,4.28,81.33,144.3,4.28,22.81,66.6,4.28,-43.52,346.65,4.28,33.18,332.55,4.28,-29.87,261.9,4.28,-16.83,320.55,4.28,77.79,235.95,4.29,-13.87,331.65,4.29,-16.61,247.8,4.29,-33.91,178.2,4.29,43.27,354.6,4.29,-32.35,337.95,4.29,-13.18,79.95,4.29,-55.6,159.9,4.29,-16.2,187.95,4.3,-29.36,14.7,4.3,-63.79,177.45,4.3,3.4,130.8,4.3,-56.39,215.1,4.3,17.93,66.3,4.3,8.46,37.05,4.3,45.94,90.0,4.3,-0.82,174.3,4.3,-37.62,57.15,4.3,-12.51,304.35,4.3,24.47,56.25,4.3,24.75,163.95,4.3,-83.67,216.75,4.31,-20.87,241.8,4.31,-59.76,130.2,4.31,-1.11,309.6,4.31,37.38,231.15,4.31,-13.55,131.55,4.32,-19.67,70.05,4.32,-12.85,260.25,4.32,-63.31,180.75,4.32,29.5,93.9,4.32,22.97,142.95,4.32,-32.99,207.9,4.32,48.19,54.15,4.32,-43.58,222.9,4.32,18.59,83.1,4.32,8.93,112.05,4.33,31.54,169.5,4.33,-63.67,272.1,4.33,-45.38,216.6,4.33,36.06,274.95,4.33,-48.94,193.35,4.33,-77.48,125.1,4.34,-23.42,97.95,4.34,-65.74,86.25,4.34,29.31,9.6,4.34,17.35,326.1,4.34,-45.6,210.45,4.34,4.14,261.6,4.34,-57.54,139.05,4.34,33.72,9.15,4.34,18.18,281.7,4.34,-49.36,144.15,4.34,-42.57,234.45,4.34,37.61,281.25,4.34,55.15,17.7,4.34,47.71,337.35,4.34,38.13,289.05,4.35,-33.03,326.25,4.35,-61.49,275.85,4.35,-30.15,229.5,4.35,-52.98,98.7,4.35,8.9,72.6,4.35,28.27,186.75,4.35,19.73,47.85,4.35,86.59,263.1,4.35,-68.62,121.95,4.35,5.84,132.15,4.35,58.42,104.25,4.35,-35.28,89.4,4.36,-41.18,211.5,4.36,-1.29,294.15,4.36,-62.96,7.95,4.36,48.0,52.65,4.36,-12.94,78.3,4.36,22.08,61.2,4.36,-2.98,122.1,4.36,8.85,33.3,4.36,-57.46,10.8,4.36,-17.05,104.1,4.36,-5.45,73.2,4.36,-24.95,109.65,4.37,-42.23,165.0,4.37,-6.01,0.45,4.37,-35.14,94.2,4.37,20.81,272.25,4.37,-35.28,300.0,4.37,77.71,302.25,4.38,-37.82,353.25,4.38,-20.64,351.45,4.38,-5.54,197.55,4.38,65.53,57.45,4.39,10.17,253.5,4.39,2.33,120.6,4.39,-46.3,28.35,4.39,17.48,295.2,4.39,9.49,83.7,4.39,2.09,225.75,4.39,18.01,295.05,4.39,10.0,151.95,4.39,4.59,96.0,4.39,-25.94,117.0,4.4,-54.99,329.55,4.4,20.28,88.65,4.4,-67.23,284.25,4.4,-19.25,122.25,4.4,23.42,14.25,4.4,34.9,319.5,4.41,26.11,262.65,4.41,-53.62,102.45,4.41,-39.51,215.7,4.41,30.25,107.85,4.41,-9.18,349.5,4.41,75.39,346.95,4.41,-32.53,349.65,4.41,-21.11,260.25,4.41,30.19,269.7,4.41,14.77,91.95,4.42,-40.35,123.45,4.42,-44.64,108.45,4.42,1.31,270.45,4.42,52.23,335.85,4.42,23.4,351.3,4.42,-18.24,99.45,4.42,20.18,165.6,4.42,-27.96,222.6,4.42,-26.35,108.6,4.42,32.19,306.0,4.43,-5.03,312.0,4.43,-27.71,300.6,4.43,15.07,310.8,4.43,53.75,74.25,4.43,-7.64,63.75,4.43,7.35,236.55,4.43,-12.1,56.55,4.43,39.15,288.45,4.43,24.67,292.2,4.44,-50.46,218.1,4.44,7.59,12.15,4.44,-59.3,64.05,4.44,59.01,94.95,4.44,-39.62,122.85,4.44,-41.86,70.2,4.44,-18.93,3.6,4.44,-41.25,135.0,4.45,5.49,25.35,4.45,-57.56,158.85,4.45,-32.41,42.3,4.45,-36.66,124.65,4.45,3.34,129.75,4.45,-80.54,161.4,4.45,-11.87,78.0,4.45,-3.65,169.2,4.45,-21.47,248.1,4.45,7.38,293.55,4.45,-22.3,113.55,4.45,14.21,93.0,4.45,73.36,288.9,4.45,-2.95,58.5,4.46,-47.55,246.75,4.46,29.74,218.7,4.46,-18.57,41.25,4.46,-50.66,181.95,4.46,2.86,78.3,4.46,67.4,37.2,4.46,29.05,50.1,4.47,-49.24,119.55,4.47,-72.6,136.35,4.47,7.33,98.25,4.47,-39.54,331.5,4.47,1.71,74.7,4.47,-32.58,97.05,4.47,-45.17,177.75,4.47,26.18,141.15,4.47,52.05,143.7,4.47,35.24,151.8,4.48,-0.37,151.95,4.48,15.62,66.6,4.48,51.6,137.25,4.48,-22.83,167.85,4.48,50.22,294.15,4.48,-46.76,108.15,4.48,2.41,102.0,4.48,-14.54,355.65,4.48,-20.04,246.0,4.48,-62.16,60.15,4.48,-23.74,346.65,4.48,48.28,11.25,4.48,-59.32,230.85,4.48,3.82,345.9,4.48,-29.77,68.4,4.49,-65.58,360.0,4.49,-25.01,316.8,4.49,-4.35,224.25,4.49,13.23,100.95,4.49,70.91,30.45,4.49,-38.86,118.2,4.49,1.78,355.5,4.49,16.42,220.2,4.49,-56.17,87.45,4.5,-11.37,317.4,4.5,-32.99,332.1,4.5,4.12,84.75,4.5,44.28,340.2,4.5,17.46,206.85,4.5,27.81,303.9,4.5,-32.88,343.2,4.5,-21.81,322.2,4.5,-56.04,155.25,4.5,-53.45,319.95,4.5,-56.77,131.7,4.5,20.22,177.0,4.5,39.71,333.45,4.5,30.09,17.85,4.51,-51.92,310.95,4.51,-61.33,144.9,4.51,-35.95,142.35,4.51,57.58,311.4,4.51,36.79,4.65,4.51,19.67,235.35,4.51,-19.47,324.3,4.51,57.5,358.65,4.51,39.18,87.3,4.51,-64.97,336.9,4.51,67.87,300.75,4.51,-13.37,214.8,4.52,23.64,322.5,4.52,49.41,348.15,4.52,29.25,42.0,4.52,26.95,226.05,4.52,-15.96,290.4,4.52,-64.54,201.0,4.52,-45.95,272.85,4.52,-60.99,200.7,4.52,43.12,337.65,4.52,51.79,213.3,4.53,-34.97,114.3,4.53,-3.07,90.0,4.53,-27.83,266.85,4.53,-62.97,7.95,4.53,-5.09,261.6,4.53,41.08,12.45,4.53,36.49,311.85,4.53,-1.18,142.95,4.54,36.4,143.55,4.54,-27.17,299.25,4.54,-19.79,228.0,4.54,-22.96,98.7,4.54,-36.86,230.85,4.54,33.37,79.5,4.54,12.76,352.35,4.54,9.41,346.8,4.54,-35.48,76.05,4.55,54.06,148.05,4.55,76.98,105.0,4.55,46.54,335.25,4.55,-44.96,234.0,4.55,-24.17,245.1,4.55,49.48,336.15,4.55,58.88,52.5,4.55,-17.34,0.9,4.55,-28.46,271.95,4.55,71.31,325.5,4.55,12.01,112.5,4.55,-46.51,263.85,4.56,23.1,168.75,4.56,-61.4,59.7,4.56,35.06,42.9,4.56,27.61,88.35,4.56,47.65,316.65,4.56,38.45,136.65,4.56,-45.22,216.6,4.56,69.83,143.55,4.56,-40.5,287.1,4.57,14.03,246.3,4.57,24.08,298.35,4.57,22.65,283.65,4.57,-40.27,54.3,4.57,-23.45,246.45,4.57,-46.55,147.9,4.58,-4.84,83.85,4.58,-27.93,243.15,4.58,-8.12,264.45,4.58,27.1,313.05,4.58,-59.92,198.0,4.58,23.74,350.1,4.58,64.72,207.9,4.58,72.15,265.5,4.58,-60.57,160.95,4.58,-37.31,55.65,4.59,-46.09,10.35,4.59,26.07,237.45,4.59,-55.03,154.95,4.59,-60.32,168.15,4.59,-28.13,357.3,4.59,-24.88,294.15,4.59,-25.33,238.35,4.59,39.61,281.1,4.59,71.33,57.6,4.59,64.33,130.05,4.59,3.1,81.75,4.59,-37.14,164.25,4.6,-13.06,151.35,4.6,16.96,221.25,4.6,65.71,290.1,4.6,50.3,64.5,4.6,-2.77,142.35,4.6,-38.73,231.3,4.6,-10.06,233.55,4.61,-5.71,1.35,4.61,-18.4,120.0,4.61,42.45,238.2,4.61,38.68,4.2,4.61,39.61,47.85,4.61,3.19,28.35,4.61,49.21,111.75,4.61,35.25,308.55,4.61,-42.31,278.4,4.62,-7.3,82.95,4.62,21.59,75.75,4.62,59.18,14.1,4.62,-54.26,173.7,4.62,-59.15,193.65,4.62,4.2,284.1,4.62,-56.49,191.55,4.62,7.34,166.2,4.62,-62.42,166.65,4.62,-8.37,246.9,4.62,-25.86,136.95,4.62,-3.69,270.15,4.62,-37.41,138.9,4.62,-24.02,60.0,4.62,65.93,224.4,4.63,21.34,44.85,4.63,-62.28,277.8,4.63,-7.23,130.95,4.63,-28.41,115.95,4.63,-39.99,189.9,4.63,54.68,205.2,4.63,-49.61,118.2,4.63,-25.75,237.75,4.63,59.39,282.75,4.63,25.14,359.4,4.63,-57.77,240.9,4.63,-44.66,235.35,4.64,51.55,339.3,4.64,10.15,73.65,4.64,20.14,91.05,4.64,8.73,271.8,4.64,36.64,234.9,4.64,14.67,308.85,4.64,0.34,291.6,4.64,-24.61,58.5,4.64,-51.43,206.7,4.64,-10.78,252.45,4.64,37.29,259.35,4.64,50.05,346.05,4.64,-36.73,109.65,4.65,-28.37,113.85,4.65,14.84,68.4,4.65,-63.09,88.5,4.65,-30.96,112.65,4.65,-40.47,142.65,4.65,6.61,180.15,4.65,27.71,40.8,4.65,-49.23,240.75,4.65,-57.64,156.9,4.65,15.4,76.2,4.65,-70.54,136.35,4.66,-8.0,189.75,4.66,-27.88,109.2,4.66,-20.14,103.95,4.66,-8.93,275.85,4.66,9.9,100.2,4.66,-34.41,234.9,4.66,-29.58,271.2,4.66,43.19,163.5,4.66,-48.81,190.65,4.66,-27.04,274.5,4.66,21.47,130.8,4.66,27.75,300.3,4.66,21.03,17.85,4.66,40.48,63.75,4.67,16.75,270.0,4.67,39.67,281.1,4.67,-32.26,315.3,4.67,63.51,137.7,4.67,-14.57,277.35,4.67,17.65,123.0,4.67,-10.69,27.45,4.67,15.92,69.75,4.67,49.51,52.35,4.67,-14.94,91.5,4.67,24.58,18.45,4.67,39.66,44.7,4.68,-78.7,245.1,4.68,59.23,23.55,4.68,-29.3,31.05,4.68,-52.72,134.1,4.68,4.65,144.6,4.68,-67.65,28.8,4.68,-6.26,202.95,4.68,-18.83,340.95,4.68,-7.85,324.45,4.68,31.98,159.75,4.68,30.15,294.9,4.68,8.04,150.0,4.68,69.67,293.1,4.68,49.02,203.55,4.68,-1.39,120.3,4.69,-56.78,330.75,4.69,-42.62,353.7,4.69,-47.08,117.15,4.69,-59.18,159.75,4.69,14.71,66.6,4.69,51.19,325.5,4.69,-60.98,191.4,4.69,-25.36,114.6,4.69,-20.91,353.25,4.7,-26.3,298.95,4.7,-9.05,280.5,4.7,10.13,317.55,4.7,-21.24,80.1,4.7,-9.8,174.15,4.7,84.35,343.65,4.7,19.1,222.9,4.7,-42.36,253.5,4.7,-34.74,175.05,4.7,-1.09,82.5,4.71,-28.83,140.85,4.71,8.46,298.5,4.71,-32.17,319.5,4.71,40.1,79.8,4.71,-57.47,76.35,4.71,-18.35,176.25,4.71,-63.69,209.4,4.71,14.25,73.2,4.71,8.91,45.0,4.71,-25.97,140.4,4.71,-48.46,196.5,4.71,32.19,83.25,4.71,-62.94,52.35,4.71,-0.45,259.2,4.72,33.8,156.45,4.72,-45.17,241.65,4.72,46.04,240.75,4.72,17.79,185.25,4.72,37.31,87.75,4.72,40.57,199.35,4.72,40.43,158.25,4.72,-63.17,181.05,4.72,-22.34,141.9,4.72,-54.97,92.55,4.72,-18.87,325.65,4.72,-0.38,80.4,4.72,-71.99,157.65,4.72,68.13,21.45,4.72,-12.93,122.85,4.72,-2.48,165.45,4.73,36.49,242.25,4.73,-8.98,313.2,4.73,50.28,36.45,4.73,-42.99,122.85,4.73,65.65,49.95,4.74,-5.08,52.65,4.74,20.98,237.75,4.74,-47.32,130.35,4.74,-45.49,354.45,4.74,27.26,19.8,4.74,-15.24,37.95,4.74,-53.44,212.55,4.74,54.52,7.95,4.74,-42.89,39.9,4.74,34.45,292.95,4.74,13.18,103.65,4.74,47.52,315.0,4.74,67.63,135.6,4.74,-18.31,199.65,4.74,-42.09,285.75,4.74,-23.82,270.0,4.74,-2.16,330.9,4.74,-31.93,208.35,4.75,51.37,214.05,4.75,-48.27,108.6,4.75,-60.58,308.85,4.75,68.11,349.65,4.75,-19.68,235.5,4.75,-34.71,235.65,4.75,-15.97,201.9,4.75,-66.81,177.0,4.75,62.08,324.45,4.76,-67.77,260.55,4.76,1.86,88.05,4.76,34.44,207.9,4.76,-75.07,42.6,4.76,25.47,346.8,4.76,-61.3,122.25,4.76,21.39,289.05,4.76,-30.33,119.4,4.76,17.41,194.7,4.76,38.19,169.8,4.76,-21.0,42.75,4.76,-58.46,215.7,4.76,-23.59,145.35,4.76,-48.8,7.8,4.76,51.56,186.0,4.76,-64.47,160.5,4.76,69.32,94.65,4.76,57.05,278.1,4.77,-10.61,11.1,4.77,-49.42,265.05,4.77,-12.76,305.1,4.77,56.71,46.35,4.77,-3.0,172.65,4.77,-37.94,300.9,4.77,-11.97,139.95,4.77,38.03,304.5,4.77,-9.54,193.65,4.77,8.04,101.85,4.77,83.15,341.85,4.77,-45.19,215.25,4.78,-35.9,123.3,4.78,-40.09,267.6,4.78,-12.54,75.0,4.78,63.35,56.55,4.78,-1.14,13.2,4.78,-64.87,281.4,4.78,4.7,336.9,4.78,-77.07,0.45,4.78,28.74,326.1,4.78,37.86,32.1,4.78,-27.75,215.7,4.78,51.51,122.1,4.78,25.85,185.7,4.78,16.19,67.65,4.78,-6.0,83.7,4.78,-17.81,307.2,4.78,5.47,199.35,4.78,-23.96,262.8,4.78,28.33,335.4,4.78,72.34,332.4,4.79,-25.12,247.5,4.79,-62.4,140.25,4.79,-48.49,125.7,4.79,35.66,237.75,4.79,25.59,303.75,4.79,-31.7,267.3,4.79,20.21,3.6,4.79,-67.89,198.75,4.79,-41.35,333.9,4.79,36.7,73.2,4.79,23.6,29.55,4.79,4.37,270.0,4.79,-9.56,140.1,4.8,50.51,10.5,4.8,-28.61,244.5,4.8,-40.81,320.25,4.8,-7.17,75.3,4.8,46.5,65.4,4.8,29.31,340.5,4.8,46.82,303.3,4.8,25.01,225.6,4.8,27.62,196.8,4.8,42.49,99.9,4.8,1.38,336.3,4.8,31.54,169.5,4.8,26.53,220.8,4.8,35.51,214.5,4.8,68.76,264.3,4.8,22.63,188.7,4.8,17.44,66.0,4.8,-8.82,48.9,4.8,77.55,212.25,4.8,-7.21,84.75,4.8,44.39,313.35,4.8,-63.96,161.1,4.8,33.1,259.35,4.8,19.47,154.95,4.81,39.62,143.7,4.81,-20.54,276.3,4.81,-63.57,120.15,4.81,-10.86,171.15,4.81,-67.19,78.45,4.81,21.2,309.6,4.81,46.11,312.3,4.81,15.6,77.4,4.81,-34.89,79.35,4.81,25.95,89.55,4.81,-47.39,29.25,4.82,71.3,283.65,4.82,12.21,335.4,4.82,-51.45,186.6,4.82,49.02,349.5,4.82,61.12,13.2,4.82,38.48,78.3,4.82,65.56,276.45,4.82,-20.22,103.35,4.82,-10.68,337.65,4.82,-17.82,355.5,4.82,3.37,49.8,4.82,-14.15,99.75,4.82,22.8,240.6,4.82,1.03,245.55,4.82,-41.65,155.55,4.82,36.29,204.3,4.82,-4.22,255.3,4.82,45.98,252.3,4.82,-14.52,113.4,4.82,-67.62,41.4,4.83,41.88,247.2,4.83,-39.66,107.25,4.83,-5.85,284.25,4.83,-37.11,284.7,4.83,-23.32,109.2,4.83,54.02,139.05,4.83,58.97,13.8,4.83,-44.5,228.15,4.83,45.41,21.9,4.83,-49.53,195.9,4.83,-33.05,125.4,4.83,25.09,212.55,4.83,-2.23,217.05,4.83,-34.12,256.2,4.83,-53.11,130.65,4.83,26.66,281.55,4.83,44.23,33.3,4.84,55.98,157.65,4.84,-53.5,341.4,4.84,9.26,63.45,4.84,64.59,250.2,4.84,3.62,165.15,4.84,-58.01,128.85,4.84,-41.41,340.8,4.84,-11.37,241.05,4.84,67.13,137.55,4.84,-26.2,299.7,4.84,11.49,248.1,4.84,6.14,22.5,4.84,16.31,214.95,4.84,16.53,85.35,4.84,-38.31,114.9,4.84,8.26,176.25,4.84,59.42,346.65,4.84,56.78,251.25,4.85,-63.61,229.35,4.85,3.38,275.25,4.85,-51.81,152.25,4.85,74.39,48.0,4.85,-23.02,112.5,4.85,34.22,49.65,4.85,-37.8,198.0,4.85,-44.34,269.25,4.85,-52.94,284.55,4.85,-22.51,49.65,4.86,-66.78,199.35,4.86,-35.64,281.1,4.86,5.06,331.35,4.86,55.17,263.1,4.86,8.45,215.85,4.86,-33.01,7.05,4.86,48.93,249.75,4.86,-29.56,129.9,4.86,-25.26,288.9,4.86,-44.05,248.55,4.86,-22.74,283.5,4.86,59.44,101.55,4.86,8.16,220.35,4.86,75.71,158.7,4.86,-61.53,309.45,4.86,30.89,245.55,4.86,-21.68,265.8,4.87,-15.94,130.5,4.87,45.53,20.55,4.87,-27.41,159.3,4.87,-19.76,296.55,4.87,34.22,34.2,4.87,5.59,39.0,4.87,-45.18,108.3,4.87,21.04,48.75,4.87,-27.68,133.95,4.87,-25.93,148.5,4.87,-37.06,286.65,4.87,-10.26,63.6,4.87,-64.38,161.7,4.87,38.53,323.7,4.87,-8.28,280.95,4.88,-24.56,109.65,4.88,30.79,195.0,4.88,-3.56,359.7,4.88,-78.22,179.85,4.88,-41.72,269.4,4.88,-48.1,293.85,4.88,-18.95,289.35,4.88,21.94,81.9,4.88,10.24,190.5,4.88,58.65,356.7,4.88,24.57,87.3,4.88,-33.8,88.35,4.88,-12.29,36.45,4.88,55.75,359.7,4.88,-15.47,2.85,4.89,-65.21,177.9,4.89,12.65,87.45,4.89,1.85,81.15,4.89,58.55,352.5,4.89,65.13,253.95,4.89,-13.38,159.45,4.89,18.51,116.55,4.89,39.05,339.75,4.89,-81.01,214.5,4.89,-33.78,312.45,4.89,37.35,296.1,4.89,21.25,193.35,4.89,34.58,114.75,4.89,55.18,263.1,4.89,12.74,256.35,4.89,-53.72,157.8,4.89,37.49,72.45,4.89,45.09,104.4,4.9,-40.5,176.7,4.9,1.47,85.65,4.9,-46.23,312.3,4.9,-14.6,21.45,4.9,-19.8,241.35,4.9,22.61,297.75,4.9,50.97,12.15,4.9,-34.0,192.6,4.9,-38.6,240.9,4.9,-2.55,309.15,4.91,-31.52,228.6,4.91,-70.08,247.05,4.91,-59.69,190.5,4.91,-2.89,307.35,4.91,-8.52,225.3,4.91,-0.04,67.95,4.91,8.82,343.8,4.91,37.18,203.7,4.91,-61.98,338.25,4.91,-2.94,94.95,4.91,39.32,107.85,4.91,-20.05,75.3,4.91,-16.88,159.6,4.91,-4.24,107.55,4.91,52.44,298.95,4.91,27.27,186.6,4.92,-22.53,29.1,4.92,-49.58,105.9,4.92,-43.42,271.65,4.92,21.26,207.45,4.92,-59.1,198.6,4.92,82.41,112.8,4.92,-16.48,91.2,4.92,50.71,283.35,4.92,49.29,96.15,4.92,-45.91,277.95,4.92,3.66,203.55,4.92,25.27,311.25,4.92,-10.6,90.45,4.92,21.96,275.1,4.92,40.19,40.5,4.92,-38.57,138.9,4.92,-35.19,221.25,4.92,-32.55,332.55,4.92,-10.32,231.0,4.92,23.95,184.05,4.93,-29.26,173.1,4.93,-10.06,243.0,4.93,-7.03,294.15,4.93,-2.3,222.75,4.93,-52.53,113.85,4.93,-52.88,301.8,4.93,58.71,115.8,4.93,-41.99,62.7,4.93,-23.92,145.5,4.93,20.58,64.35,4.93,36.81,303.6,4.93,-62.09,175.2,4.93,27.54,192.9,4.93,24.87,226.8,4.93,29.36,355.95,4.93,-3.68,120.0,4.93,-59.23,134.25,4.93,36.84,302.4,4.93,37.89,74.85,4.93,-16.3,212.7,4.93,34.37,311.85,4.93,56.37,195.15,4.93,-7.73,349.2,4.93,34.57,65.1,4.93,-19.01,148.65,4.94,32.15,285.0,4.94,40.15,198.45,4.94,15.2,303.6,4.94,35.18,44.7,4.94]);
class Field6Delegate$MultiballStatus extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field6Delegate$MultiballStatus,'INACTIVE',()=>$en(new Field6Delegate$MultiballStatus().$c$0(),'INACTIVE',0));
$st(Field6Delegate$MultiballStatus,'STARTING',()=>$en(new Field6Delegate$MultiballStatus().$c$0(),'STARTING',1));
$st(Field6Delegate$MultiballStatus,'ACTIVE',()=>$en(new Field6Delegate$MultiballStatus().$c$0(),'ACTIVE',2));
$st(Field6Delegate$MultiballStatus,'$vals',()=>[Field6Delegate$MultiballStatus.INACTIVE,Field6Delegate$MultiballStatus.STARTING,Field6Delegate$MultiballStatus.ACTIVE]);
class Field6Delegate$PlanetStatus extends $Enum{constructor(){super();}
$c$0(){0;
return this;}
}
$st(Field6Delegate$PlanetStatus,'OFF',()=>$en(new Field6Delegate$PlanetStatus().$c$0(),'OFF',0));
$st(Field6Delegate$PlanetStatus,'IN_PROGRESS',()=>$en(new Field6Delegate$PlanetStatus().$c$0(),'IN_PROGRESS',1));
$st(Field6Delegate$PlanetStatus,'ON',()=>$en(new Field6Delegate$PlanetStatus().$c$0(),'ON',2));
$st(Field6Delegate$PlanetStatus,'$vals',()=>[Field6Delegate$PlanetStatus.OFF,Field6Delegate$PlanetStatus.IN_PROGRESS,Field6Delegate$PlanetStatus.ON]);
class Field6Delegate$Planet extends $Obj{constructor(){super();this.element=null;this.color=0;this.radius=0;this.angle=0;this.angularVelocity=0;this.status=null;}
$c$0(){0;
return this;}
}
class Field6Delegate extends BaseFieldDelegate{constructor(){super();this.sunGravityForce=8.0;this.planetGravityForce=15.0;this.gravityDepthSquared=2.0*2.0;this.gravityRangeSquared=8.0*8.0;this.rampBonusDurationNanos=12000000000;this.rampBonusNanosRemaining=0;this.rampBonusMultiplier=1;this.rampScore=2500;this.planet1TargetsScore=5000;this.planet2RolloversScore=5000;this.planetActivatedScore=5000;this.multiballJackpotScore=100000;this.multiballStatus=Field6Delegate$MultiballStatus.INACTIVE;this.multiballJackpotMultiplier=1;this.planetColors=$Arrays.asList(Color.fromRGB$3(255,153,0),Color.fromRGB$3(0,153,255),Color.fromRGB$3(170,0,0),Color.fromRGB$3(0,170,102),Color.fromRGB$3(170,34,204));this.ballColors=$Arrays.asList(Color.fromRGB$3(255,187,68),Color.fromRGB$3(102,187,255),Color.fromRGB$3(221,68,68),Color.fromRGB$3(119,221,170),Color.fromRGB$3(204,136,238));this.ballSecondaryColors=$Arrays.asList(Color.fromRGB$3(221,153,34),Color.fromRGB$3(68,153,221),Color.fromRGB$3(187,34,34),Color.fromRGB$3(85,187,136),Color.fromRGB$3(170,102,204));this.planets=null;this.inProgressPlanetPhase=0;this.launchBarrier=null;this.orbits=null;this.sun=null;this.gravityImpulse=new $Vector2();}
$c$0(){super.$c$0();
return this;}
startMultiball$1(field){(field.getFieldElementById$1("BallSaver-left")).setRetracted$1(false);
(field.getFieldElementById$1("BallSaver-right")).setRetracted$1(false);
for(const p of this.planets){p.status=Field6Delegate$PlanetStatus.OFF;
}this.multiballStatus=Field6Delegate$MultiballStatus.STARTING;
this.multiballJackpotMultiplier=1;
field.showGameMessage$2(field.resolveString$2("multiball_started_message"),4000);
field.scheduleAction$2(1000,((...a)=>field.launchBall$0(...a)));
field.scheduleAction$2(4000,(()=>{field.launchBall$0();
this.multiballStatus=Field6Delegate$MultiballStatus.ACTIVE;
}));
}
endMultiball$1(field){this.multiballStatus=Field6Delegate$MultiballStatus.INACTIVE;
for(const p of this.planets){p.status=Field6Delegate$PlanetStatus.OFF;
}}
allPlanetsOn$0(){for(const p of this.planets){if(p.status!==Field6Delegate$PlanetStatus.ON){return false;
}}return true;
}
activatePlanetIfMatch$3(field,ball,planetIndex){if(this.planets[planetIndex].status===Field6Delegate$PlanetStatus.ON){return ;
}let ballColorIndex=this.ballColors.indexOf(ball.getPrimaryColor$0());
if(ballColorIndex===planetIndex){this.planets[planetIndex].status=Field6Delegate$PlanetStatus.ON;
let totalPoints=this.planetActivatedScore;
if(this.allPlanetsOn$0()){if(this.multiballStatus===Field6Delegate$MultiballStatus.INACTIVE){this.startMultiball$1(field);
} else {let msg=(this.multiballJackpotMultiplier>1?field.resolveString$2("jackpot_received_with_multiplier_message",this.multiballJackpotMultiplier):field.resolveString$2("jackpot_received_message"));
field.showGameMessage$2(msg,2000);
totalPoints+=this.multiballJackpotScore*this.multiballJackpotMultiplier;
this.multiballJackpotMultiplier+=1;
for(const p of this.planets){p.status=Field6Delegate$PlanetStatus.OFF;
}}} else {let msg=field.resolveString$2("planet_activated_message",planetIndex+1);
field.showGameMessage$2(msg,1500);
}field.addScoreWithAnimation$2(totalPoints,ball.getPosition$0());
}}
checkRamp$5(field,ball,prevSensorId,points,planetIndex){if($eq(prevSensorId,ball.getMostRecentSensorId$0())){if(this.rampBonusMultiplier>1){let msg=field.resolveString$2("ramp_bonus_message",this.rampBonusMultiplier);
field.showGameMessage$2(msg,1000);
}this.rampBonusNanosRemaining=this.rampBonusDurationNanos;
field.addScoreWithAnimation$2(points*this.rampBonusMultiplier,ball.getPosition$0());
this.rampBonusMultiplier+=1;
if(planetIndex!=null){this.activatePlanetIfMatch$3(field,ball,planetIndex);
}}}
anyBallHasColorForPlanetIndex$2(field,planetIndex){let color=this.ballColors.get(planetIndex);
let balls=field.getBalls$0();
for(let i=0;i<balls.size();i++){if(balls.get(i).getPrimaryColor$0()===color){return true;
}}return false;
}
updatePlanetStatus$2(field,nanos){this.inProgressPlanetPhase+=Field6Delegate.TAU*(nanos/4.0E9);
while(this.inProgressPlanetPhase>Field6Delegate.TAU){this.inProgressPlanetPhase-=Field6Delegate.TAU;
}for(let i=0;i<this.planets.length;i++){let p=this.planets[i];
if(p.status!==Field6Delegate$PlanetStatus.ON){p.status=(this.anyBallHasColorForPlanetIndex$2(field,i)?Field6Delegate$PlanetStatus.IN_PROGRESS:Field6Delegate$PlanetStatus.OFF);
}p.element.setAllRolloversActivated$1(p.status!==Field6Delegate$PlanetStatus.OFF);
let phase=((p.status===Field6Delegate$PlanetStatus.IN_PROGRESS)?(1+$Math.sin(this.inProgressPlanetPhase))*0.35:0);
p.element.setRolloverColorAtIndex$2(0,Color.blend$3(p.color,Field6Delegate.BLACK,phase));
}}
initializePlanets$1(field){this.sun=field.getFieldElementById$1("Sun");
this.sun.setAllRolloversActivated$1(true);
this.orbits=field.getFieldElementById$1("Orbits");
let numPlanets=this.orbits.numberOfRollovers$0();
this.planets=$arr([numPlanets],null);
let rand=new $Random();
for(let i=0;i<numPlanets;i++){let p=new Field6Delegate$Planet().$c$0();
this.planets[i]=p;
p.element=field.getFieldElementById$1("Planet"+(i+1));
p.radius=p.element.getRolloverRadiusAtIndex$1(0);
p.color=this.planetColors.get(i);
p.angle=rand.nextDouble()*Field6Delegate.TAU;
p.angularVelocity=(0.9+0.2*rand.nextDouble())/(i+1);
p.status=Field6Delegate$PlanetStatus.OFF;
}}
gameStarted$1(field){this.launchBarrier=field.getFieldElementById$1("LaunchBarrier");
this.launchBarrier.setRetracted$1(true);
this.initializePlanets$1(field);
}
isFieldActive$1(field){return true;
}
ballLost$1(field){this.launchBarrier.setRetracted$1(false);
}
ballInSensorRange$3(field,sensor,ball){let sensorId=sensor.getElementId$0();
if($eq("LaunchBarrierSensor",sensorId)){this.launchBarrier.setRetracted$1(false);
} else if($eq("LaunchBarrierRetract",sensorId)){this.launchBarrier.setRetracted$1(true);
} else if($eq("LeftLoopDetector_Trigger",sensorId)){this.checkRamp$5(field,ball,"LeftLoopDetector_Enter",this.rampScore,3);
} else if($eq("RightLoopDetector_Trigger",sensorId)){this.checkRamp$5(field,ball,"RightLoopDetector_Enter",this.rampScore,2);
} else if($eq("OrbitDetector_Left",sensorId)){this.checkRamp$5(field,ball,"OrbitDetector_Right",this.rampScore,4);
} else if($eq("OrbitDetector_Right",sensorId)){this.checkRamp$5(field,ball,"OrbitDetector_Left",this.rampScore,4);
}}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let id=targetGroup.getElementId$0();
if($eq("DropTargetLeftSave",id)){(field.getFieldElementById$1("BallSaver-left")).setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
} else if($eq("DropTargetRightSave",id)){(field.getFieldElementById$1("BallSaver-right")).setRetracted$1(false);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
} else if($eq("Planet1Targets",id)){field.addScoreWithAnimation$2(this.planet1TargetsScore,ball.getPosition$0());
this.activatePlanetIfMatch$3(field,ball,0);
}}
allRolloversInGroupActivated$3(field,group,ball){let id=group.getElementId$0();
if($eq("FlipperRollovers",id)){group.setAllRolloversActivated$1(false);
field.incrementAndDisplayScoreMultiplier$1(1500);
} else if($eq("Planet2Rollovers",id)){group.setAllRolloversActivated$1(false);
field.addScoreWithAnimation$2(this.planet2RolloversScore,ball.getPosition$0());
this.activatePlanetIfMatch$3(field,ball,1);
} else {let planetIndex=-1;
for(let i=0;i<this.planets.length;i++){if(group===this.planets[i].element){planetIndex=i;
break;
}}if(planetIndex>=0){ball.setPrimaryColor$1(this.ballColors.get(planetIndex));
ball.setSecondaryColor$1(this.ballSecondaryColors.get(planetIndex));
}}}
tick$2(field,nanos){if(this.planets==null){this.initializePlanets$1(field);
}let gameInProgress=field.getGameState$0().isGameInProgress$0();
if(gameInProgress&&field.getBalls$0().size()<=1&&this.multiballStatus===Field6Delegate$MultiballStatus.ACTIVE){this.endMultiball$1(field);
}this.updatePlanetStatus$2(field,nanos);
if(this.rampBonusNanosRemaining>0){this.rampBonusNanosRemaining-=nanos;
}if(this.rampBonusNanosRemaining<=0){this.rampBonusMultiplier=1;
}let dt=nanos/1.0E9;
for(let i=0;i<this.planets.length;i++){let p=this.planets[i];
p.angle+=dt*p.angularVelocity;
while(p.angle>Field6Delegate.TAU){p.angle-=Field6Delegate.TAU;
}while(p.angle<0){p.angle+=Field6Delegate.TAU;
}let orbitCenter=this.orbits.getRolloverCenterAtIndex$1(i);
let orbitRadius=this.orbits.getRolloverRadiusAtIndex$1(i);
let px=orbitCenter.x+orbitRadius*$Math.cos(p.angle);
let py=orbitCenter.y+orbitRadius*$Math.sin(p.angle);
p.element.setRolloverCenterAtIndex$3(0,px,py);
}if(gameInProgress){let balls=field.getBalls$0();
for(let i=0;i<balls.size();i++){let ball=balls.get(i);
let ballPos=ball.getPosition$0();
let sunPos=this.sun.getRolloverCenterAtIndex$1(0);
let sdx=sunPos.x-ballPos.x;
let sdy=sunPos.y-ballPos.y;
let sunDistSq=sdx*sdx+sdy*sdy;
if(sunDistSq<=this.gravityRangeSquared){let sunAngle=$Math.atan2(sdy,sdx);
let sunForce=this.sunGravityForce/(this.gravityDepthSquared+sunDistSq);
this.gravityImpulse.x=(dt*sunForce*$Math.cos(sunAngle));
this.gravityImpulse.y=(dt*sunForce*$Math.sin(sunAngle));
for(const planet of this.planets){let planetPos=planet.element.getRolloverCenterAtIndex$1(0);
let mass=$Math.pow(planet.radius,3);
let pdx=planetPos.x-ballPos.x;
let pdy=planetPos.y-ballPos.y;
let planetDistSq=pdx*pdx+pdy*pdy;
let planetAngle=$Math.atan2(pdy,pdx);
let planetForce=this.planetGravityForce*mass/(this.gravityDepthSquared+planetDistSq);
this.gravityImpulse.x+=(dt*planetForce*$Math.cos(planetAngle));
this.gravityImpulse.y+=(dt*planetForce*$Math.sin(planetAngle));
}ball.applyLinearImpulse$1(this.gravityImpulse);
}}}}
}
$st(Field6Delegate,'TAU',()=>2*$Math.PI);
$st(Field6Delegate,'BLACK',()=>Color.fromRGB$3(0,0,0));
class Field2Delegate$RotatingGroup extends $Obj{constructor(){super();this.elementIDs=null;this.centerX=0;this.centerY=0;this.radius=0;this.rotationSpeed=0;this.startAngle=0;this.currentAngle=0;this.angleIncrement=0;}
$c$6(ids,cx,cy,radius,startAngle,speed){0;
this.elementIDs=ids;
this.centerX=cx;
this.centerY=cy;
this.radius=radius;
this.rotationSpeed=speed;
this.startAngle=this.currentAngle=startAngle;
this.angleIncrement=Field2Delegate.TAU/ids.length;
return this;}
static create$5(field,ids,cx,cy,speed){let element=field.getFieldElementById$1(ids[0]);
let position=element.getCenter$0();
let radius=$Math.hypot(position.x-cx,position.y-cy);
let angle=$Math.atan2(position.y-cy,position.x-cx);
return new Field2Delegate$RotatingGroup().$c$6(ids,cx,cy,radius,angle,speed);
}
applyRotation$2(field,dt){this.currentAngle+=dt*this.rotationSpeed;
if(this.currentAngle>Field2Delegate.TAU)this.currentAngle-=Field2Delegate.TAU;
if(this.currentAngle<0)this.currentAngle+=Field2Delegate.TAU;
for(let i=0;i<this.elementIDs.length;i++){let angle=this.currentAngle+this.angleIncrement*i;
let element=field.getFieldElementById$1(this.elementIDs[i]);
let x=this.centerX+this.radius*$Math.cos(angle);
let y=this.centerY+this.radius*$Math.sin(angle);
element.setCenter$2(x,y);
}}
}
class Field2Delegate extends BaseFieldDelegate{constructor(){super();this.rotatingGroups=null;}
$c$0(){super.$c$0();
return this;}
createRotatingGroup$4(field,centerID,ids,speed){let centerElement=field.getFieldElementById$1(centerID);
let centerPosition=centerElement.getBodies$0().get(0).getPosition();
return Field2Delegate$RotatingGroup.create$5(field,ids,centerPosition.x,centerPosition.y,speed);
}
setupRotatingGroups$1(field){let b1Speed=((field.getValueWithKey$1("RotatingBumper1Speed")));
let b2Speed=((field.getValueWithKey$1("RotatingBumper2Speed")));
let b2cx=((field.getValueWithKey$1("RotatingBumper2CenterX")));
let b2cy=((field.getValueWithKey$1("RotatingBumper2CenterY")));
let group1Ids=["RotatingBumper1A","RotatingBumper1B","RotatingBumper1C","RotatingBumper1D"];
this.rotatingGroups=[this.createRotatingGroup$4(field,"CenterBumper1",group1Ids,b1Speed),Field2Delegate$RotatingGroup.create$5(field,["RotatingBumper2A","RotatingBumper2B"],b2cx,b2cy,b2Speed)];
}
tick$2(field,nanos){if(this.rotatingGroups==null){this.setupRotatingGroups$1(field);
}let seconds=nanos/1.0E9;
for(const rotatingGroup of this.rotatingGroups){rotatingGroup.applyRotation$2(field,seconds);
}}
restoreLeftBallSaver$1(field){(field.getFieldElementById$1("BallSaver-left")).setRetracted$1(false);
}
restoreRightBallSaver$1(field){(field.getFieldElementById$1("BallSaver-right")).setRetracted$1(false);
}
startMultiball$1(field){field.showGameMessage$2(field.resolveString$2("multiball_started_message"),2000);
this.restoreLeftBallSaver$1(field);
this.restoreRightBallSaver$1(field);
let launchBall=(()=>{if(field.getBalls$0().size()<3)field.launchBall$0();
});
field.scheduleAction$2(1000,launchBall);
field.scheduleAction$2(3500,launchBall);
}
isFieldActive$1(field){return true;
}
allRolloversInGroupActivated$3(field,rolloverGroup,ball){rolloverGroup.setAllRolloversActivated$1(false);
field.incrementAndDisplayScoreMultiplier$1(1500);
}
processCollision$4(field,element,hitBody,ball){let elementID=element.getElementId$0();
if($eq("CenterBumper1",elementID)){let multiballRollovers=field.getFieldElementById$1("ExtraBallRollovers");
if(multiballRollovers.allRolloversActive$0()){this.startMultiball$1(field);
multiballRollovers.setAllRolloversActivated$1(false);
}}}
allDropTargetsInGroupHit$3(field,targetGroup,ball){let startRolloverIndex=-1;
let id=targetGroup.getElementId$0();
if($eq("DropTargetLeft",id)){this.restoreLeftBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("left_save_enabled_message"),1500);
startRolloverIndex=0;
} else if($eq("DropTargetRight",id)){this.restoreRightBallSaver$1(field);
field.showGameMessage$2(field.resolveString$2("right_save_enabled_message"),1500);
startRolloverIndex=2;
} else if($eq("DropTargetTopLeft",id)){startRolloverIndex=1;
}if(startRolloverIndex>=0){let multiballRollovers=field.getFieldElementById$1("ExtraBallRollovers");
let numRollovers=multiballRollovers.numberOfRollovers$0();
while(startRolloverIndex<numRollovers){if(!multiballRollovers.isRolloverActiveAtIndex$1(startRolloverIndex)){multiballRollovers.setRolloverActiveAtIndex$2(startRolloverIndex,true);
if(multiballRollovers.allRolloversActive$0()){field.showGameMessage$2(field.resolveString$2("shoot_red_bumper_message"),1500);
}break;
} else {startRolloverIndex+=3;
}}}}
setLaunchBarrierEnabled$2(field,enabled){let barrier=field.getFieldElementById$1("LaunchBarrier");
barrier.setRetracted$1(!enabled);
}
ballInSensorRange$3(field,sensor,ball){let sensorID=sensor.getElementId$0();
if($eq("LaunchBarrierSensor",sensorID)){this.setLaunchBarrierEnabled$2(field,true);
} else if($eq("LaunchBarrierRetract",sensorID)){this.setLaunchBarrierEnabled$2(field,false);
}}
gameStarted$1(field){this.setLaunchBarrierEnabled$2(field,false);
}
ballLost$1(field){this.setLaunchBarrierEnabled$2(field,false);
}
}
$st(Field2Delegate,'TAU',()=>2*$Math.PI);

$reg={AudioPlayer,Ball,BaseFieldDelegate,Box2DFactory,BumperElement,Color,DigitShapes,DropTargetGroupElement,Field,Field1Delegate,Field2Delegate,Field3Delegate,Field4Delegate,Field5Delegate,Field6Delegate,Field7Delegate,Field8Delegate,Field9Delegate,FieldElement,FieldElementCollection,FieldLayout,FlipperElement,GameMessage,GameState,IDrawable,IFieldRenderer,IStringResolver,MathUtils,RolloverGroupElement,ScoreAnimation,SensorElement,Shape,SpinnerElement,StarData,Stars,WallArcElement,WallElement,WallPathElement,WallPathGeometry,WorldLayers};
$impl(FieldElement,IDrawable);
$impl(Shape,IDrawable);
$impl(BaseFieldDelegate,Field$Delegate);
$impl(Ball,IDrawable);
$impl(AudioPlayer$NoOpPlayer,AudioPlayer);
$impl(ScoreAnimation,IDrawable);
$impl(IFieldRenderer$FloatOnlyRenderer,IFieldRenderer);
(()=>{Field9Delegate.SUIT_COLORS.put("H",Color.fromRGB$3(235,60,70));
Field9Delegate.SUIT_COLORS.put("D",Color.fromRGB$3(90,140,255));
Field9Delegate.SUIT_COLORS.put("C",Color.fromRGB$3(80,210,100));
Field9Delegate.SUIT_COLORS.put("S",Color.fromRGB$3(225,225,235));
Field9Delegate.SUIT_NAMES.put("H","Hearts");
Field9Delegate.SUIT_NAMES.put("D","Diamonds");
Field9Delegate.SUIT_NAMES.put("C","Clubs");
Field9Delegate.SUIT_NAMES.put("S","Spades");
for(let r=2;r<=10;r++)Field9Delegate.RANK_NAMES.put(r,$String.valueOf(r));
Field9Delegate.RANK_NAMES.put(11,"Jack");
Field9Delegate.RANK_NAMES.put(12,"Queen");
Field9Delegate.RANK_NAMES.put(13,"King");
Field9Delegate.RANK_NAMES.put(14,"Ace");
})();
(()=>{Field9Delegate.SEGMENTS.put("a",[-0.44,0.8,0.44,0.8]);
Field9Delegate.SEGMENTS.put("b",[0.5,0.74,0.5,0.06]);
Field9Delegate.SEGMENTS.put("c",[0.5,-0.06,0.5,-0.74]);
Field9Delegate.SEGMENTS.put("d",[-0.44,-0.8,0.44,-0.8]);
Field9Delegate.SEGMENTS.put("e",[-0.5,-0.74,-0.5,-0.06]);
Field9Delegate.SEGMENTS.put("f",[-0.5,0.06,-0.5,0.74]);
Field9Delegate.SEGMENTS.put("g1",[-0.44,0,-0.06,0]);
Field9Delegate.SEGMENTS.put("g2",[0.06,0,0.44,0]);
Field9Delegate.SEGMENTS.put("i",[0,0.74,0,0.06]);
Field9Delegate.SEGMENTS.put("j",[0.4,0.7,0.1,0.1]);
Field9Delegate.SEGMENTS.put("l",[0,-0.74,0,-0.06]);
Field9Delegate.SEGMENTS.put("m",[0.4,-0.7,0.1,-0.1]);
})();
(()=>{Field9Delegate.RANK_SEGMENTS.put(2,["a","b","g1","g2","e","d"]);
Field9Delegate.RANK_SEGMENTS.put(3,["a","b","g1","g2","c","d"]);
Field9Delegate.RANK_SEGMENTS.put(4,["f","g1","g2","b","c"]);
Field9Delegate.RANK_SEGMENTS.put(5,["a","f","g1","g2","c","d"]);
Field9Delegate.RANK_SEGMENTS.put(6,["a","f","g1","g2","c","d","e"]);
Field9Delegate.RANK_SEGMENTS.put(7,["a","b","c"]);
Field9Delegate.RANK_SEGMENTS.put(8,["a","b","c","d","e","f","g1","g2"]);
Field9Delegate.RANK_SEGMENTS.put(9,["a","b","c","d","f","g1","g2"]);
Field9Delegate.RANK_SEGMENTS.put(10,["a","i","l"]);
Field9Delegate.RANK_SEGMENTS.put(11,["b","c","d","e"]);
Field9Delegate.RANK_SEGMENTS.put(12,["a","b","c","d","e","f","m"]);
Field9Delegate.RANK_SEGMENTS.put(13,["f","e","g1","j","m"]);
Field9Delegate.RANK_SEGMENTS.put(14,["a","b","c","e","f","g1","g2"]);
})();

const TABLES={"1":{"delegate":"Field1Delegate","ballcolor":[192,192,224],"ballradius":"0.5","elements":[{"class":"WallElement","position":["18.7","0.1","18.7","23"]},{"class":"WallElement","position":["19.9","0.1","19.9","23"]},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"0","segments":30,"xradius":"9.9","yradius":"7"},{"center":["10","23"],"class":"WallArcElement","maxangle":"54.5","minangle":"0","segments":12,"xradius":"8.7","yradius":"5.6"},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"110","segments":12,"xradius":"8.1","yradius":"5.6"},{"center":["6.246","23"],"class":"WallArcElement","maxangle":"225","minangle":"180","xradius":"6.146","yradius":"7.778"},{"center":["6.246","23"],"class":"WallArcElement","maxangle":"225","minangle":"180","xradius":"4.346","yradius":"5.978"},{"class":"WallElement","color":[0,0,0],"kill":true,"position":["0.1","0.1","18.7","0.1"]},{"class":"WallElement","position":["18.7","0.1","19.9","0.1"]},{"class":"WallElement","position":["0.1","4","6","1"]},{"class":"WallElement","position":["18.7","4","12.7","1"]},{"class":"WallElement","name":"left border","position":["0.1","4","0.1","10"]},{"center":["3.1","10"],"class":"WallArcElement","maxangle":"180","minangle":"120","segments":8,"xradius":"3.0","yradius":"3.0"},{"class":"WallElement","position":["1.6","12.6","1.9","17.5"]},{"class":"WallElement","position":["1.45","8.5","1.45","4.8"]},{"class":"WallElement","position":["17.35","8.5","17.35","4.8"]},{"center":["15.7","10"],"class":"WallArcElement","maxangle":"60","minangle":"0","segments":8,"xradius":"3.0","yradius":"3.0"},{"class":"WallPathElement","positions":[["17.2","12.6"],["17","15"],["14.8","21.4"],["15.05","24.5"],["15.05","27.53"]]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","position":["15.05","27.53","15.75","28.74"]},{"class":"SensorElement","id":"LaunchBarrierSensor","rect":["14.05","27.53","15.05","29"]},{"class":"SensorElement","id":"LaunchBarrierRetract","rect":["16.0","26.5","17.0","28.5"]},{"class":"WallElement","position":["1.45","4.8","6.25","2.3"]},{"class":"WallElement","position":["17.35","4.8","12.45","2.3"]},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":"6.0","position":["0.15","5.0","1.35","5.0"],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":"6.0","position":["17.45","5.0","18.65","5.0"],"retractWhenHit":true},{"class":"WallElement","position":["9.0","26.5","9.0","27.8"]},{"class":"WallElement","position":["10.5","26.5","10.5","27.8"]},{"class":"WallElement","position":["12.0","26.5","12.0","27.8"]},{"class":"WallElement","position":["13.5","26.5","13.5","27.8"]},{"class":"DropTargetGroupElement","color":[0,255,0],"id":"DropTargetRightSave","positions":[["16.778","15.026","16.44","15.968"],["16.372","16.156","16.034","17.097"],["15.966","17.285","15.628","18.226"],["15.56","18.414","15.222","19.355"]],"reset":"2.0","score":500},{"class":"DropTargetGroupElement","color":[0,255,0],"id":"DropTargetLeftSave","positions":[["1.807","12.708","1.868","13.706"],["1.88","13.905","1.941","14.903"],["1.954","15.103","2.015","16.101"],["2.027","16.301","2.088","17.299"]],"reset":"2.0","score":500},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["3.2","8.77","5.7","4.43"],"score":100},{"class":"WallElement","position":["2.95","9.2","3.2","8.77"]},{"class":"WallElement","position":["5.95","4","5.7","4.43"]},{"class":"WallElement","position":["2.95","9.2","2.95","5.8"]},{"class":"WallElement","position":["2.95","5.8","5.95","4"]},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["15.6","8.77","13.1","4.43"],"score":100},{"class":"WallElement","position":["15.85","9.2","15.6","8.77"]},{"class":"WallElement","position":["12.85","4","13.1","4.43"]},{"class":"WallElement","position":["15.85","9.2","15.85","5.8"]},{"class":"WallElement","position":["15.85","5.8","12.85","4"]},{"class":"WallElement","position":["9.0","27.8","7.23","28.262"]},{"class":"WallElement","position":["9.0","26.5","5.95","25.6"]},{"class":"WallElement","position":["5.95","25.6","5.95","27.85"]},{"class":"DropTargetGroupElement","color":[0,255,255],"id":"DropTargetTop","positions":[["8.625","26.181","7.762","25.926"],["7.282","25.785","6.419","25.53"],["5.75","26.1","5.75","27.1"]],"reset":"2.0","score":500},{"class":"BumperElement","color":[0,0,224],"kick":"3","outerRadius":"1.3","position":["9.5","18"],"radius":"0.85","score":500},{"class":"BumperElement","color":[0,0,224],"kick":"3","outerRadius":"1.3","position":[12.3,21.2],"radius":"0.85","score":500},{"class":"BumperElement","color":[0,0,224],"kick":"3","outerRadius":"1.3","position":["6.5","20.5"],"radius":"0.85","score":500},{"class":"BumperElement","color":[192,0,192],"kick":"2.5","outerColor":[192,0,192,128],"outerRadius":"1.1","position":["4.5","23.5"],"radius":"0.7","score":1000},{"class":"RolloverGroupElement","id":"RampRollovers","radius":"0.5","reset":"5","rollovers":[{"color":[255,0,0],"position":["1.7","19.5"],"score":2000},{"color":[0,255,0],"position":["1.0","23.0"],"score":3000},{"color":[0,0,255],"position":["3.1","27.0"],"score":5000},{"color":[255,255,255],"position":["6.3","28.7"],"score":10000}],"score":500},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":"0.4","rollovers":[{"position":["0.775","7.0"]},{"position":["2.2","7.0"]},{"position":["16.6","7.0"]},{"position":["18.025","7.0"]}],"score":500},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"TopRollovers","radius":"0.45","rollovers":[{"position":["9.75","27.2"]},{"position":["11.25","27.2"]},{"position":["12.75","27.2"]},{"position":["14.25","27.2"]}],"score":500},{"class":"RolloverGroupElement","id":"ExtraBallRollovers","ignoreBall":true,"radius":"0.5","rollovers":[{"color":[224,0,0],"position":["9.4","13"]},{"color":[224,224,0],"position":["12.0","11.5"]},{"color":[0,224,0],"position":["12.0","8.5"]},{"color":[0,224,224],"position":["9.4","7"]},{"color":[0,0,224],"position":["6.8","8.5"]},{"color":[224,0,224],"position":["6.8","11.5"]},{"color":[224,224,224],"position":["9.4","10"],"radius":"1.5"}]},{"class":"FlipperElement","downspeed":"3","length":"2.5","maxangle":"20","minangle":"-20","position":["6.35","2.2"],"upspeed":"7"},{"class":"FlipperElement","downspeed":"3","length":"-2.5","maxangle":"20","minangle":"-20","position":["12.35","2.2"],"upspeed":"7"}],"gravity":"4","height":"30","launchDeadZone":["18.8","0","20","1.4"],"launchPosition":["19.3","3.0"],"launchVelocity":["0","15.4"],"launchVelocityRandomDelta":["0","0.6"],"name":"Classic","numballs":3,"targetTimeRatio":"2.3","version":1,"width":"20"},"2":{"ballcolor":[192,192,224],"ballradius":0.5,"delegate":"Field2Delegate","elements":[{"class":"WallElement","position":[18.7,0.1,18.7,20]},{"class":"WallElement","position":[19.9,0.1,19.9,20]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","position":[10,29.9,10,28.7]},{"class":"SensorElement","id":"LaunchBarrierSensor","rect":[9,28.2,9.5,29.9]},{"class":"SensorElement","id":"LaunchBarrierRetract","rect":[10.1,28.7,11,29.9]},{"center":[10,20],"class":"WallArcElement","maxangle":90,"minangle":0,"radius":8.7,"segments":20},{"center":[10,20],"class":"WallArcElement","maxangle":90,"minangle":0,"radius":9.9,"segments":20},{"center":[10,25],"class":"WallArcElement","maxangle":180,"minangle":90,"segments":20,"xradius":9.9,"yradius":4.9},{"class":"WallPathElement","positions":[[3.45,23],[1.45,24]]},{"class":"WallPathElement","positions":[[10,28.7],[10,24],[8,23]]},{"class":"BumperElement","color":[224,224,32],"kick":2.5,"outerColor":[224,224,32,128],"outerRadius":"0.8","position":[3.2,26],"radius":0.5,"score":1000},{"class":"BumperElement","color":[224,224,32],"kick":2.5,"outerColor":[224,224,32,128],"outerRadius":"0.8","position":[7.2,27],"radius":0.5,"score":1000},{"class":"DropTargetGroupElement","color":[0,255,0],"id":"DropTargetTopLeft","positions":[[9.8,28.2,9.8,27.2],[9.8,26.9,9.8,25.9],[9.8,25.6,9.8,24.6]],"reset":2.0,"score":1000},{"class":"BumperElement","color":[32,224,224],"kick":4,"outerColor":[32,224,224,128],"outerRadius":"1.15","position":[5.725,19.5],"radius":"0.75","score":500},{"class":"BumperElement","color":[224,32,32],"id":"CenterBumper1","kick":4,"outerColor":[224,32,32,128],"outerRadius":"0.8","position":[14,22],"radius":0.5,"score":1000},{"class":"BumperElement","id":"RotatingBumper1A","kick":3,"outerRadius":"1.15","position":[14,19.6],"radius":"0.75","score":500},{"class":"BumperElement","id":"RotatingBumper1B","kick":3,"outerRadius":"1.15","position":[11.6,22],"radius":0.75,"score":500},{"class":"BumperElement","id":"RotatingBumper1C","kick":3,"outerRadius":"1.15","position":[14,24.4],"radius":0.75,"score":500},{"class":"BumperElement","id":"RotatingBumper1D","kick":3,"outerRadius":"1.15","position":[16.4,22],"radius":0.75,"score":500},{"class":"BumperElement","color":[224,32,224],"id":"RotatingBumper2A","kick":3,"outerColor":[224,32,224,128],"outerRadius":"1","position":[6.35,13],"radius":0.66,"score":500},{"class":"BumperElement","color":[224,32,224],"id":"RotatingBumper2B","kick":3,"outerColor":[224,32,224,128],"outerRadius":"1","position":[12.37,13.020000000000001],"radius":0.66,"score":500},{"class":"WallElement","color":[0,0,255],"kick":3.5,"position":[3.2,8.77,5.7,4.43],"score":100},{"class":"WallElement","position":[2.95,9.2,3.2,8.77]},{"class":"WallElement","position":[5.95,4,5.7,4.43]},{"class":"WallElement","position":[2.95,9.2,2.95,5.8]},{"class":"WallElement","position":[2.95,5.8,5.95,4]},{"class":"WallElement","color":[0,0,255],"kick":3.5,"position":[15.6,8.77,13.1,4.43],"score":100},{"class":"WallElement","position":[15.85,9.2,15.6,8.77]},{"class":"WallElement","position":[12.85,4,13.1,4.43]},{"class":"WallElement","position":[15.85,9.2,15.85,5.8]},{"class":"WallElement","position":[15.85,5.8,12.85,4]},{"class":"WallElement","color":[0,0,0],"kill":true,"position":[0.1,0.1,18.7,0.1]},{"class":"WallElement","position":[18.7,0.1,19.9,0.1]},{"class":"WallElement","position":[0.1,4,6,1]},{"class":"WallElement","position":[18.7,4,12.7,1]},{"class":"WallElement","name":"left border","position":[0.1,4,0.1,10]},{"center":[3.1,10],"class":"WallArcElement","maxangle":180,"minangle":125,"segments":8,"xradius":3.0,"yradius":3.0},{"class":"WallElement","position":[1.379,12.457,1.379,18]},{"class":"WallElement","color":[128,32,32],"disabled":true,"id":"LeftTubeBarrier","position":[1.379,18,0.1,21.5]},{"class":"WallElement","color":[32,224,224],"kick":5,"position":[0.1,13,1.378,13],"score":1000},{"class":"SensorElement","id":"LeftTubeSensor","rect":[0.1,14,1.378,15]},{"class":"WallElement","position":[0.1,25,0.1,10]},{"class":"DropTargetGroupElement","color":[0,255,0],"id":"DropTargetLeft","positions":[[1.579,12.8,1.579,13.8],[1.579,14.0,1.579,15.0],[1.579,15.2,1.579,16.2],[1.579,16.4,1.579,17.4]],"reset":2.0,"score":500},{"class":"WallElement","position":[1.45,8.5,1.45,4.8]},{"class":"WallElement","position":[17.35,8.5,17.35,4.8]},{"center":[15.7,10],"class":"WallArcElement","maxangle":67,"minangle":0,"segments":8,"xradius":3.0,"yradius":3.0},{"class":"WallElement","position":[16.872,12.762,18.7,20]},{"class":"DropTargetGroupElement","color":[0,255,0],"id":"DropTargetRight","positions":[[16.777,13.611,17.046,14.678],[17.144,15.065,17.414,16.132],[17.512,16.52,17.781,17.586],[17.879,17.974,18.148,19.041]],"reset":2.0,"score":500},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":6.0,"position":[0.15,5.0,1.35,5.0],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":6.0,"position":[17.45,5.0,18.65,5.0],"retractWhenHit":true},{"class":"WallElement","position":[1.45,4.8,6.25,2.3]},{"class":"WallElement","position":[17.35,4.8,12.45,2.3]},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":0.4,"rollovers":[{"position":[0.775,7.0]},{"position":[2.2,7.0]},{"position":[16.6,7.0]},{"position":[18.025,7.0]}],"score":500},{"class":"RolloverGroupElement","id":"ExtraBallRollovers","ignoreBall":true,"radius":0.4,"rollovers":[{"color":[224,0,0],"position":[8.15,11.8]},{"color":[0,224,0],"position":[9.35,11.8]},{"color":[0,0,224],"position":[10.55,11.8]},{"color":[224,0,0],"position":[8.15,13]},{"color":[0,224,0],"position":[9.35,13]},{"color":[0,0,224],"position":[10.55,13]},{"color":[224,0,0],"position":[8.15,14.2]},{"color":[0,224,0],"position":[9.35,14.2]},{"color":[0,0,224],"position":[10.55,14.2]}]},{"class":"FlipperElement","downspeed":3,"length":2.5,"maxangle":20,"minangle":-20,"position":[6.35,2.2],"upspeed":7},{"class":"FlipperElement","downspeed":3,"length":-2.5,"maxangle":20,"minangle":-20,"position":[12.35,2.2],"upspeed":7},{"class":"FlipperElement","downspeed":3,"length":1.65,"maxangle":20,"minangle":-22.5,"position":[3.55,22.9],"upspeed":9},{"class":"FlipperElement","downspeed":3,"length":-1.65,"maxangle":20,"minangle":-25,"position":[7.9,22.9],"upspeed":9}],"gravity":4.0,"height":30,"launchDeadZone":["18.8","0","20","1.4"],"launchPosition":["19.3","3.0"],"launchVelocity":["0","16.0"],"launchVelocityRandomDelta":["0","0.6"],"name":"Round and Round","numballs":3,"targetTimeRatio":2.25,"variables":{"RotatingBumper1Speed":0.75,"RotatingBumper2CenterX":9.35,"RotatingBumper2CenterY":13,"RotatingBumper2Speed":-0.5},"version":1,"width":20},"3":{"ballcolor":[192,192,224],"ballradius":0.5,"delegate":"Field3Delegate","elements":[{"class":"WallElement","position":[18.7,0.1,18.7,25.4]},{"class":"WallElement","position":[19.9,0.1,19.9,25.4]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","position":[16.4,29.9,16.4,28.5]},{"class":"SensorElement","id":"LaunchBarrierSensor","rect":[15.3,28.2,16.3,29.9]},{"class":"SensorElement","id":"LaunchBarrierRetract","rect":[18.8,22.0,19.8,25.0]},{"class":"WallElement","position":[15.9,28.1,16.4,28.5]},{"class":"WallElement","position":[12.9,28.1,12.9,26.8]},{"class":"WallElement","position":[14.4,28.1,14.4,26.8]},{"class":"WallElement","position":[15.9,28.1,15.9,26.8]},{"center":[16.4,25.4],"class":"WallArcElement","maxangle":90,"minangle":0,"segments":20,"xradius":3.5,"yradius":4.5},{"center":[16.4,25.4],"class":"WallArcElement","maxangle":90,"minangle":0,"segments":20,"xradius":2.3,"yradius":3.1},{"class":"WallPathElement","positions":[[16.4,29.9],[9.6,29.9],[11.4,28.1],[11.4,26.8],[5.3,25.7]]},{"class":"DropTargetGroupElement","color":[0,255,255],"gapBetweenTargets":0.2,"gapFromWall":-0.2,"id":"UpperMultiballTargets","numTargets":5,"reset":2.0,"score":500,"startDistanceAlongWall":0.1,"targetWidth":1.0,"wallEnd":[11.4,26.8],"wallStart":[5.3,25.7]},{"center":[2.7,25.0],"class":"WallArcElement","maxangle":180,"minangle":10,"segments":20,"xradius":2.6,"yradius":4.0},{"class":"WallElement","position":[0.1,25.0,0.1,22.0]},{"center":[12.1,22.0],"class":"WallArcElement","maxangle":210,"minangle":180,"radius":12.0,"segments":10},{"center":[2.7,25.3],"class":"WallArcElement","maxangle":359.9,"minangle":0,"radius":1.0,"segments":40},{"center":[16.9,25.3],"class":"WallArcElement","maxangle":208,"minangle":180,"segments":15,"xradius":15.2,"yradius":16.5},{"class":"RolloverGroupElement","id":"LeftRampRollover","radius":0.5,"reset":3,"rollovers":[{"color":[255,0,0],"position":[0.9,25.3],"score":5000}],"score":5000},{"class":"WallPathElement","positions":[[3.7,25.3],[5.152,21.428],[4.965,21.358],[5.913,18.83],[3.479,17.5545]]},{"class":"DropTargetGroupElement","color":[0,255,255],"gapBetweenTargets":0.3,"gapFromWall":-0.2,"id":"LowerMultiballTargets","numTargets":2,"reset":2.0,"score":500,"startDistanceAlongWall":0.1,"targetWidth":1.1,"wallEnd":[5.913,18.83],"wallStart":[3.479,17.5545]},{"center":[15.9,22.0],"class":"WallArcElement","maxangle":90,"minangle":0,"segments":10,"xradius":2.8,"yradius":4.8},{"center":[10.0,21.0],"class":"WallArcElement","maxangle":0,"minangle":-30,"radius":8.7,"segments":10},{"center":[2.2,21.8],"class":"WallArcElement","maxangle":24,"minangle":0,"segments":10,"xradius":15.0,"yradius":8.0},{"center":[2.2,21.8],"class":"WallArcElement","maxangle":0,"minangle":-24,"segments":10,"xradius":15.0,"yradius":10.0},{"class":"RolloverGroupElement","id":"RightRampRollover","radius":0.5,"reset":3,"rollovers":[{"color":[255,0,0],"position":[17.95,21.8],"score":10000}],"score":10000},{"center":[3.1,10],"class":"WallArcElement","maxangle":180,"minangle":125,"segments":8,"xradius":3.0,"yradius":3.0},{"class":"WallElement","position":[1.379,12.457,1.708,16.0]},{"class":"DropTargetGroupElement","gapBetweenTargets":0.2,"gapFromWall":-0.2,"id":"DropTargetLeftSave","numTargets":3,"reset":2.0,"score":500,"startDistanceAlongWall":0.2,"targetWidth":0.9,"wallEnd":[1.708,16.0],"wallStart":[1.379,12.457]},{"center":[15.7,10],"class":"WallArcElement","maxangle":67,"minangle":0,"segments":8,"xradius":3.0,"yradius":3.0},{"class":"WallElement","position":[16.872,12.762,17.534,16.65]},{"class":"DropTargetGroupElement","gapBetweenTargets":0.2,"gapFromWall":0.2,"id":"DropTargetRightSave","numTargets":3,"reset":2.0,"score":500,"startDistanceAlongWall":0.2,"targetWidth":1.0,"wallEnd":[17.534,16.65],"wallStart":[16.872,12.762]},{"class":"BumperElement","color":[0,0,224],"kick":3,"outerRadius":"1.15","position":[10.5,23.7],"radius":0.75,"score":0},{"class":"BumperElement","color":[0,0,224],"kick":3,"outerRadius":"1.15","position":[14.5,21.8],"radius":0.75,"score":0},{"class":"BumperElement","color":[0,0,224],"kick":3,"outerRadius":"1.15","position":[11.6,19.5],"radius":0.75,"score":0},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"TopRollovers","radius":0.45,"rollovers":[{"position":[12.15,27.45]},{"position":[13.65,27.45]},{"position":[15.15,27.45]}],"score":500},{"class":"RolloverGroupElement","color":[0,0,255],"id":"UpperTargetIndicator","ignoreBall":true,"radius":2.1,"rollovers":[{"position":[9.4,10]}]},{"class":"RolloverGroupElement","color":[0,0,255],"id":"LowerTargetIndicator","ignoreBall":true,"radius":1.4,"rollovers":[{"position":[9.4,10]}]},{"class":"RolloverGroupElement","color":[0,0,255],"id":"BumperIndicator","ignoreBall":true,"radius":0.7,"rollovers":[{"position":[9.4,10]}]},{"class":"WallElement","color":[0,0,255],"kick":3.5,"position":[3.2,8.77,5.7,4.43],"score":100},{"class":"WallElement","position":[2.95,9.2,3.2,8.77]},{"class":"WallElement","position":[5.95,4,5.7,4.43]},{"class":"WallElement","position":[2.95,9.2,2.95,5.8]},{"class":"WallElement","position":[2.95,5.8,5.95,4]},{"class":"WallElement","color":[0,0,255],"kick":3.5,"position":[15.6,8.77,13.1,4.43],"score":100},{"class":"WallElement","position":[15.85,9.2,15.6,8.77]},{"class":"WallElement","position":[12.85,4,13.1,4.43]},{"class":"WallElement","position":[15.85,9.2,15.85,5.8]},{"class":"WallElement","position":[15.85,5.8,12.85,4]},{"class":"WallElement","color":[0,0,0],"kill":true,"position":[0.1,0.1,18.7,0.1]},{"class":"WallElement","position":[18.7,0.1,19.9,0.1]},{"class":"WallElement","position":[0.1,4,6,1]},{"class":"WallElement","position":[18.7,4,12.7,1]},{"class":"WallElement","name":"left border","position":[0.1,4,0.1,10]},{"class":"WallElement","position":[1.45,8.5,1.45,4.8]},{"class":"WallElement","position":[17.35,8.5,17.35,4.8]},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":6.0,"position":[0.15,5.0,1.35,5.0],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":6.0,"position":[17.45,5.0,18.65,5.0],"retractWhenHit":true},{"class":"WallElement","position":[1.45,4.8,6.25,2.3]},{"class":"WallElement","position":[17.35,4.8,12.45,2.3]},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":0.4,"rollovers":[{"position":[0.775,7.0]},{"position":[2.2,7.0]},{"position":[16.6,7.0]},{"position":[18.025,7.0]}],"score":500},{"class":"FlipperElement","downspeed":3,"length":2.5,"maxangle":20,"minangle":-20,"position":[6.35,2.2],"upspeed":7},{"class":"FlipperElement","downspeed":3,"length":-2.5,"maxangle":20,"minangle":-20,"position":[12.35,2.2],"upspeed":7},{"class":"FlipperElement","downspeed":3,"length":2.5,"maxangle":-25,"minangle":-69.444,"position":[5.222,21.241],"upspeed":9}],"gravity":4.0,"height":30,"launchDeadZone":["18.8","0","20","1.4"],"launchPosition":["19.3","3.0"],"launchVelocity":["0","16.0"],"launchVelocityRandomDelta":["0","0.6"],"name":"Ringmaster","numballs":3,"targetTimeRatio":2.25,"variables":{},"version":1,"width":20},"4":{"delegate":"Field4Delegate","ballcolor":[192,192,224],"ballradius":"0.48","elements":[{"class":"WallElement","position":["18.7","0.1","18.7","23"]},{"class":"WallElement","position":["19.9","0.1","19.9","23"]},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"0","segments":30,"xradius":"9.9","yradius":"7"},{"center":["10","23"],"class":"WallArcElement","maxangle":"54.5","minangle":"0","segments":12,"xradius":"8.7","yradius":"5.6"},{"class":"WallElement","color":[0,0,0],"kill":true,"position":["0.1","0.1","18.7","0.1"]},{"class":"WallElement","position":["18.7","0.1","19.9","0.1"]},{"class":"WallElement","position":["0.1","4","6","1"]},{"class":"WallElement","position":["18.7","4","12.7","1"]},{"class":"WallElement","name":"left border","position":["0.1","4","0.1","9.28"]},{"class":"WallElement","position":["1.45","8.5","1.45","4.8"]},{"class":"WallElement","position":["17.35","8.5","17.35","4.8"]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","position":[15.09,27.59,15.629999999999999,28.68]},{"class":"SensorElement","id":"TopRampSensor","rect":[14.07,27.630000000000003,15.07,29.1]},{"class":"SensorElement","id":"LaunchBarrierRetract","rect":["16.0","26.5","17.0","28.5"]},{"class":"WallElement","position":["1.45","4.8","6.25","2.3"]},{"class":"WallElement","position":["17.35","4.8","12.45","2.3"]},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":"5.0","position":["0.15","5.0","1.35","5.0"],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":"5.0","position":["17.45","5.0","18.65","5.0"],"retractWhenHit":true},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["3.2","8.77","5.7","4.43"],"score":100},{"class":"WallElement","position":["2.95","9.2","3.2","8.77"]},{"class":"WallElement","position":["5.95","4","5.7","4.43"]},{"class":"WallElement","position":["2.95","9.2","2.95","5.8"]},{"class":"WallElement","position":["2.95","5.8","5.95","4"]},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["15.6","8.77","13.1","4.43"],"score":100},{"class":"WallElement","position":["15.85","9.2","15.6","8.77"]},{"class":"WallElement","position":["12.85","4","13.1","4.43"]},{"class":"WallElement","position":["15.85","9.2","15.85","5.8"]},{"class":"WallElement","position":["15.85","5.8","12.85","4"]},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":"0.4","rollovers":[{"position":["0.775","7.0"]},{"position":["2.2","7.0"]},{"position":["16.6","7.0"]},{"position":["18.025","7.0"]}],"score":500,"toggleOff":false},{"class":"FlipperElement","downspeed":"3","length":"2.5","maxangle":"20","minangle":"-20","position":["6.35","2.2"],"upspeed":"7"},{"class":"FlipperElement","downspeed":"3","length":"-2.5","maxangle":"20","minangle":"-20","position":["12.35","2.2"],"upspeed":"7"},{"center":["10","23"],"class":"WallArcElement","maxangle":"90","minangle":"65","xradius":"8.7","yradius":"5.6"},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"90","segments":15,"xradius":"8","yradius":"5.6"},{"center":["10","23"],"class":"WallArcElement","maxangle":"200","minangle":"180","xradius":"8","yradius":"5"},{"center":["10","23"],"class":"WallArcElement","maxangle":"200","minangle":"180","xradius":"9.9","yradius":"8"},{"class":"WallElement","position":[1.4,18.640000000000004,"0.7","20.26"]},{"class":"FlipperElement","downspeed":"3","length":"2.3","maxangle":"-18","minangle":"-68","position":[1.446666666666668,18.353333333333328],"upspeed":"7"},{"class":"WallPathElement","positions":[[1.4,18.64],[1.0199999999999998,18.48],[2.0,16.12]]},{"center":["3.1","9.28"],"class":"WallArcElement","maxangle":"180","minangle":"120","segments":15,"xradius":"3","yradius":"4"},{"class":"WallElement","position":["1.61","12.76","2.0","16.12"]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.3","gapFromWall":"0.2","id":"DropTargetLeftSave","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.3","targetWidth":"0.75","wallEnd":["1.61","12.76"],"wallStart":["2.0","16.12"]},{"class":"BumperElement","color":[221,0,0],"id":"Bumper.Red","kick":"1.0","outerColor":[221,0,0,128],"outerRadius":"0.75","position":[10.373333333333335,24.046666666666667],"radius":"0.45","score":500},{"center":["10","23"],"class":"WallArcElement","maxangle":"90","minangle":"0","segments":15,"xradius":"6.5","yradius":"4.2"},{"center":[10.04,23.040000000000003],"class":"WallArcElement","maxangle":"0","minangle":"-60","segments":15,"xradius":"8.7","yradius":"5.5"},{"class":"WallElement","color":[221,221,221],"id":"RightRampKicker","ignoreBall":false,"kick":"4","position":["15.0933","25.6933",16.0133,26.96]},{"class":"WallElement","position":["17.2","12.76","17.2","17.4"]},{"class":"BumperElement","color":[221,221,0],"id":"Bumper.Yellow","kick":"1.0","outerColor":[221,221,0,128],"outerRadius":"0.675","position":[3.4600333333333353,24.513333333333335],"radius":"0.4","score":1000},{"class":"BumperElement","color":[221,0,221],"id":"Bumper.Magenta","kick":"1.0","outerColor":[221,0,221,128],"outerRadius":"0.675","position":[6.446666666666666,25.67333333333334],"radius":"0.4","score":1000},{"class":"BumperElement","color":[0,0,221],"id":"Bumper.Blue","kick":"1.0","outerColor":[0,0,221,128],"outerRadius":"0.75","position":[12.72666666666667,22.466666666666665],"radius":"0.45","score":500},{"class":"BumperElement","color":[0,221,221],"id":"Bumper.Cyan","kick":"1.0","outerColor":[0,221,221,128],"outerRadius":"0.675","position":[5.633299999999998,23.40666666666666],"radius":"0.4","score":1000},{"class":"BumperElement","color":[0,221,0],"id":"Bumper.Green","kick":"1.0","outerColor":[0,221,0,128],"outerRadius":"0.75","position":[12.940000000000007,24.813333333333325],"radius":"0.45","score":500},{"center":["10","25.7"],"class":"WallArcElement","maxangle":"175","minangle":"90","radius":"1.5","segments":10},{"class":"WallElement","position":[8.120000000000001,23.140000000000004,8.5,25.82]},{"center":[6.6800000000000015,23.520000000000003],"class":"WallArcElement","maxangle":"-15","minangle":"-75","radius":"1.5","segments":8},{"class":"WallElement","position":[3.6000000000000005,20.799999999999997,7.08,22.08]},{"center":["15.7","9.28"],"class":"WallArcElement","maxangle":"60","minangle":"0","xradius":"3","yradius":"4"},{"class":"WallElement","color":[221,221,221],"id":"LockedBallKicker1","kick":"6","position":["18.68","13.2","17.22","13.2"],"score":1000},{"center":["17.2","18.03"],"class":"WallArcElement","maxangle":"130","minangle":"0","radius":"1.5","segments":15},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.25","gapFromWall":"0.2","id":"DropTargetRightSave","numTargets":4,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.3","targetWidth":"0.8","wallEnd":["17.2","13"],"wallStart":["17.2","12.76"]},{"class":"DropTargetGroupElement","color":[0,224,224],"gapBetweenTargets":"0.3","gapFromWall":"-0.2","id":"DropTargetTop","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.3","targetWidth":"1.0","wallEnd":["7.08","22.08"],"wallStart":["3.6","20.8"]},{"class":"SensorElement","id":"RightRampSensor","rect":[15.779999999999998,25.26,16.779999999999998,26.26]},{"class":"SensorElement","id":"TopRampSensor","rect":[13.059999999999999,28.34,14.059999999999999,29.34]},{"class":"WallElement","color":[221,221,221],"id":"TopRampBlocker","position":["15.04","27.56","13.64","28.08"]},{"class":"SensorElement","id":"AfterRampKickerSensor","rect":[13.8,26.5,14.8,27.5]},{"center":["10","23"],"class":"WallArcElement","maxangle":"0","minangle":"-70","segments":10,"xradius":"6.5","yradius":"3.0"},{"class":"WallElement","position":[12.320000000000002,17.559999999999995,"14.38","18.27"]},{"class":"RolloverGroupElement","color":[0,0,221],"id":"Rollovers.Blue","ignoreBall":true,"radius":"0.4","rollovers":[{"position":["6.24","11"]},{"position":["6.24","12.3"]},{"position":["6.24","13.6"]}],"score":500,"toggleOff":false},{"class":"RolloverGroupElement","color":[0,221,0],"id":"Rollovers.Green","ignoreBall":true,"radius":"0.4","rollovers":[{"position":["8.84","11"]},{"position":["8.84","12.3"]},{"position":["8.84","13.6"]}],"score":500,"toggleOff":false},{"class":"RolloverGroupElement","color":[221,0,0],"id":"Rollovers.Red","ignoreBall":true,"radius":"0.4","rollovers":[{"position":["11.44","11"]},{"position":["11.44","12.3"]},{"position":["11.44","13.6"]}],"score":500,"toggleOff":false},{"class":"RolloverGroupElement","color":[0,221,221],"id":"Rollovers.Cyan","ignoreBall":true,"radius":"0.4","rollovers":[{"position":["7.54","11"]},{"position":["7.54","12.3"]},{"position":["7.54","13.6"]}],"score":500,"toggleOff":false},{"class":"RolloverGroupElement","color":[221,221,0],"id":"Rollovers.Yellow","ignoreBall":true,"radius":"0.4","rollovers":[{"position":["10.14","11"]},{"position":["10.14","12.3"]},{"position":["10.14","13.6"]}],"score":500,"toggleOff":false},{"class":"RolloverGroupElement","color":[221,0,221],"id":"Rollovers.Magenta","ignoreBall":true,"radius":"0.4","rollovers":[{"position":["12.74","11"]},{"position":["12.74","12.3"]},{"position":["12.74","13.6"]}],"score":500,"toggleOff":false},{"class":"RolloverGroupElement","color":[204,204,238],"id":"LockedBallRollover1","ignoreBall":true,"radius":"0.48","rollovers":[{"position":["17.95","13.9"]}]},{"class":"RolloverGroupElement","color":[204,204,238],"id":"LockedBallRollover2","ignoreBall":true,"radius":"0.48","rollovers":[{"position":["17.95","15.3"]}]},{"class":"RolloverGroupElement","color":[204,204,238],"id":"LockedBallRollover3","ignoreBall":true,"radius":"0.48","rollovers":[{"position":["17.95","16.7"]}]},{"class":"WallElement","color":[221,221,221],"id":"LockedBallKicker2","kick":"5.75","position":["17.22","14.6","18.68","14.6"],"score":1000},{"class":"WallElement","color":[221,221,221],"id":"LockedBallKicker3","kick":"5.5","position":["17.22","16.0","18.68","16.0"],"score":1000}],"gravity":"4","height":"30","launchDeadZone":["18.8","0","20","1.4"],"launchPosition":["19.3","3.0"],"launchVelocity":["0","16"],"launchVelocityRandomDelta":["0","0.6"],"name":"Compound Interest","numballs":3,"targetTimeRatio":"2.3","version":1,"width":"20"},"5":{"delegate":"Field5Delegate","ballcolor":[192,192,224],"ballradius":"0.4","elements":[{"class":"WallElement","position":["18.9","0.1","18.9","10.72"]},{"class":"WallElement","position":["19.9","0.1","19.9","10.72"]},{"class":"WallElement","color":[0,0,0],"kill":true,"position":["0.1","0","18.7","0"]},{"class":"WallElement","position":["18.9","0.1","19.9","0.1"]},{"class":"WallElement","position":["0.1","4","6","1"]},{"class":"WallElement","position":["18.9","4","12.9","1"]},{"class":"WallElement","name":"left border","position":["0.1","4","0.1","10"]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","position":["18.32","13.20","18.64","14.76"]},{"class":"SensorElement","id":"LaunchBarrierSensor","rect":["17.25","13.0","18.25","15.5"]},{"class":"SensorElement","id":"LaunchBarrierRetract","rect":["19.0","9.7","19.8","11.7"]},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":"6.0","position":["0.15","4.8","1.15","4.8"],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":"6.0","position":["17.85","4.8","18.85","4.8"],"retractWhenHit":true},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["3.63","7.56","5.45","4.04"],"score":100},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["15.37","7.56","13.29","4.28"],"score":100},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":"0.32","rollovers":[{"position":["0.65","6"]},{"position":["1.75","6"]},{"position":["2.85","6"]},{"position":["16.15","6"]},{"position":["17.25","6"]},{"position":["18.35","6"]}],"score":500},{"class":"FlipperElement","downspeed":"3","length":"2.0","maxangle":"20","minangle":"-20","position":["6.88","1.7"],"upspeed":"8"},{"class":"FlipperElement","downspeed":"3","length":"-2.0","maxangle":"20","minangle":"-20","position":["11.7","1.7"],"upspeed":"8"},{"class":"WallPathElement","positions":[["1.2","7.7"],["1.2","4.6"],["6.78","1.8"]]},{"class":"WallPathElement","positions":[["3.63","7.56"],["3.4","8"],["3.4","4.9"],["5.68","3.6"],["5.45","4.04"]]},{"class":"WallElement","position":["2.3","5.3","2.3","6.7"]},{"class":"WallPathElement","positions":[["17.8","7.7"],["17.8","4.6"],["11.8","1.8"]]},{"class":"WallElement","position":["16.7","5.3","16.7","6.7"]},{"class":"WallPathElement","positions":[["15.37","7.56"],["15.6","8"],["15.6","4.9"],["13.06","3.84"],["13.29","4.28"]]},{"class":"BumperElement","color":[0,102,255],"kick":"1.0","outerColor":[0,102,255,128],"outerRadius":"0.8","position":["8.56","25"],"radius":"0.5","score":500},{"class":"BumperElement","color":[204,0,0],"kick":"1.0","outerColor":[204,0,0,128],"outerRadius":"0.8","position":["10","23"],"radius":"0.5","score":500},{"class":"BumperElement","color":[0,204,0],"kick":"1.0","outerColor":[0,204,0,128],"outerRadius":"0.8","position":["11.44","25"],"radius":"0.5","score":500},{"center":["1.6","10"],"class":"WallArcElement","maxangle":"180","minangle":"110","segments":10,"xradius":"1.5","yradius":"3"},{"center":["16.9","10.72"],"class":"WallArcElement","maxangle":"45","minangle":"0","segments":15,"xradius":"2","yradius":"3.5"},{"center":["16.9","10.72"],"class":"WallArcElement","maxangle":"54.5","minangle":"0","segments":20,"xradius":"3","yradius":"5"},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"0","segments":40,"xradius":"9.9","yradius":"6.9"},{"center":["7","23"],"class":"WallArcElement","maxangle":"215","minangle":"180","segments":15,"xradius":"6.9","yradius":"8"},{"class":"WallElement","position":["1.34","14.68","1.34","18.4"]},{"center":["13","23"],"class":"WallArcElement","maxangle":"0","minangle":"-35","segments":15,"xradius":"6.9","yradius":"8"},{"class":"WallElement","position":["18.64","14.8","18.64","18.4"]},{"class":"WallElement","position":["3.06","19.88","4.22","20.7"]},{"class":"WallElement","position":["6.75","21.58","8.5","21.58"]},{"class":"WallElement","position":["11.5","21.58","13.25","21.58"]},{"class":"WallElement","position":["16.94","19.88","15.78","20.7"]},{"center":[10.020000000000003,23.0],"class":"WallArcElement","maxangle":"180","minangle":"0","segments":30,"xradius":"8.6","yradius":"5.6"},{"center":["7","23"],"class":"WallArcElement","maxangle":"225","minangle":"180","segments":10,"xradius":"5.6","yradius":"4.4"},{"center":["13","23"],"class":"WallArcElement","maxangle":"0","minangle":"-45","segments":10,"xradius":"5.6","yradius":"4.4"},{"center":["7.5","23"],"class":"WallArcElement","maxangle":"215","minangle":"180","segments":15,"xradius":"4","yradius":"4"},{"center":["8.5","23"],"class":"WallArcElement","maxangle":"180","minangle":"110","segments":20,"xradius":"5","yradius":"5.5"},{"center":["11.5","23"],"class":"WallArcElement","maxangle":"70","minangle":"0","segments":20,"xradius":"5","yradius":"5.5"},{"center":["12.5","23"],"class":"WallArcElement","maxangle":"0","minangle":"-35","segments":15,"xradius":"4","yradius":"4"},{"center":["6.75","24"],"class":"WallArcElement","maxangle":"270","minangle":"135","segments":20,"xradius":"1.25","yradius":"2.42"},{"class":"WallElement","color":[0,0,255],"kick":"1","position":[8.520000000000001,21.580000000000002,5.880000000000001,25.700000000000003]},{"center":["13.25","24"],"class":"WallArcElement","maxangle":"45","minangle":"-90","segments":20,"xradius":"1.25","yradius":"2.42"},{"class":"WallElement","color":[0,0,255],"kick":"1","position":["11.48","21.58","14.12","25.7"]},{"class":"DropTargetGroupElement","color":[0,102,255],"gapBetweenTargets":"0.1","gapFromWall":"-0.15","id":"DropTargets_BlueRamp","numTargets":2,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.06","targetWidth":"0.6","wallEnd":["4.22","20.7"],"wallStart":["3.06","19.88"]},{"class":"DropTargetGroupElement","color":[204,0,0],"gapBetweenTargets":"0.1","gapFromWall":"0.15","id":"DropTargets_RedRamp","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.02","targetWidth":"0.5","wallEnd":["6.75","21.58"],"wallStart":["8.5","21.58"]},{"class":"DropTargetGroupElement","color":[204,204,0],"gapBetweenTargets":"0.1","gapFromWall":"-0.15","id":"DropTargets_YellowRamp","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.02","targetWidth":"0.5","wallEnd":["13.25","21.58"],"wallStart":["11.5","21.58"]},{"class":"DropTargetGroupElement","color":[0,204,0],"gapBetweenTargets":"0.1","gapFromWall":"0.15","id":"DropTargets_GreenRamp","numTargets":2,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.06","targetWidth":"0.6","wallEnd":["15.78","20.7"],"wallStart":["16.94","19.88"]},{"center":[2.5,14.759999999999998],"class":"WallArcElement","maxangle":"234","minangle":"180","xradius":"2.4","yradius":"2.4"},{"class":"WallElement","color":[170,170,170],"id":"TriangleWall1","kick":"3","position":["10","20","9","18.3"],"score":100},{"class":"WallElement","color":[170,170,170],"id":"TriangleWall3","kick":"3","position":["11","18.3","10","20"],"score":100},{"class":"WallElement","color":[170,170,170],"id":"TriangleWall2","kick":"3","position":["9","18.3","11","18.3"],"score":100},{"class":"RolloverGroupElement","color":[170,170,170],"id":"TriangleCenter","radius":"0.4","rollovers":[{"position":[10.0,18.86]}],"score":5000},{"class":"RolloverGroupElement","color":[102,102,102],"ignoreBall":true,"radius":"3.5","rollovers":[{"position":["9.29","11.5"]}]},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Blue_1","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["12.67","12.41"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Green_1","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["11.76","13.97"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Yellow_1","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["10.20","14.88"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Red_1","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["8.38","14.88"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Blue_2","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["6.82","13.97"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Green_2","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["5.91","12.41"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Yellow_2","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["5.91","10.59"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Red_2","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["6.82","9.03"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Blue_3","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["8.38","8.12"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Green_3","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["10.20","8.12"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Yellow_3","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["11.76","9.03"]}],"score":1000},{"class":"RolloverGroupElement","color":[0,0,0,0],"id":"CenterRollover_Red_3","ignoreBall":true,"radius":"0.35","rollovers":[{"position":["12.67","10.59"]}],"score":1000},{"class":"WallElement","color":[204,0,0],"id":"CenterLine_Red_3_1","ignoreBall":true,"position":["8.38","14.88","12.67","10.59"]},{"class":"WallElement","color":[204,0,0],"id":"CenterLine_Red_2_3","ignoreBall":true,"position":["12.67","10.59","6.82","9.03"]},{"class":"WallElement","color":[204,0,0],"id":"CenterLine_Red_1_2","ignoreBall":true,"position":["6.82","9.03","8.38","14.88"]},{"class":"WallElement","color":[204,204,0],"id":"CenterLine_Yellow_3_1","ignoreBall":true,"position":["10.20","14.88","11.76","9.03"]},{"class":"WallElement","color":[204,204,0],"id":"CenterLine_Yellow_2_3","ignoreBall":true,"position":["11.76","9.03","5.91","10.59"]},{"class":"WallElement","color":[204,204,0],"id":"CenterLine_Yellow_1_2","ignoreBall":true,"position":["5.91","10.59","10.20","14.88"]},{"class":"WallElement","color":[0,102,255],"id":"CenterLine_Blue_1_2","ignoreBall":true,"position":["6.82","13.97","12.67","12.41"]},{"class":"WallElement","color":[0,102,255],"id":"CenterLine_Blue_3_1","ignoreBall":true,"position":["12.67","12.41","8.38","8.12"]},{"class":"WallElement","color":[0,102,255],"id":"CenterLine_Blue_2_3","ignoreBall":true,"position":["8.38","8.12","6.82","13.97"]},{"class":"WallElement","color":[0,204,0],"id":"CenterLine_Green_3_1","ignoreBall":true,"position":["11.76","13.97","10.20","8.12"]},{"class":"WallElement","color":[0,204,0],"id":"CenterLine_Green_2_3","ignoreBall":true,"position":["10.20","8.12","5.91","12.41"]},{"class":"WallElement","color":[0,204,0],"id":"CenterLine_Green_1_2","ignoreBall":true,"position":["5.91","12.41","11.76","13.97"]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.3","gapFromWall":"-0.2","id":"DropTargetRightSave","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.5","targetWidth":"0.7","wallEnd":["18.64","14.8"],"wallStart":["18.64","18.4"]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.3","gapFromWall":"0.2","id":"DropTargetLeftSave","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.5","targetWidth":"0.7","wallEnd":["1.34","14.68"],"wallStart":["1.34","18.4"]},{"class":"SensorElement","id":"RampSensor_OuterLeftTop","rect":["7.0","28.5","8.0","29.5"]},{"class":"SensorElement","id":"RampSensor_OuterRightTop","rect":["12","28.5","13","29.5"]},{"class":"SensorElement","id":"RampSensor_LeftMiddle","rect":["4.5","25.2","5.5","26.2"]},{"class":"SensorElement","id":"RampSensor_RightMiddle","rect":["14.5","26.2","15.5","25.2"]},{"class":"SensorElement","id":"RampSensor_LeftTop","rect":["6.0","25.7","7.0","27.7"]},{"class":"SensorElement","id":"RampSensor_RightTop","rect":["13","25.7","14","27.7"]},{"class":"BumperElement","color":[204,204,0],"kick":"1.0","outerColor":[204,204,0,128],"outerRadius":"0.8","position":["10","27"],"radius":"0.5","score":500},{"class":"SensorElement","id":"RampSensor_LeftBottom","rect":["3.7","21.9","5.4","23.9"]},{"class":"SensorElement","id":"RampSensor_RightBottom","rect":["14.6","21.9","16.3","23.9"]},{"class":"SensorElement","id":"RampSensor_OuterLeftBottom","rect":["0.2","22.5","1.3","23.5"]},{"class":"SensorElement","id":"RampSensor_OuterRightBottom","rect":["18.7","22.5","19.8","23.5"]},{"class":"WallElement","position":["0.1","14.76","0.1","23"]},{"class":"WallElement","color":[0,102,255],"id":"ExtraBallBarrier_Blue","kick":"2","position":["0.1","15","1.34","15"],"retractWhenHit":true,"score":1000},{"class":"RolloverGroupElement","color":[170,170,170],"id":"ExtraBallRollover","radius":"0.4","rollovers":[{"position":["0.72","17.9"]}]},{"class":"WallElement","color":[204,0,0],"id":"ExtraBallBarrier_Red","kick":"2","position":["0.1","15.7","1.34","15.7"],"retractWhenHit":true,"score":1000},{"class":"WallElement","color":[204,204,0],"id":"ExtraBallBarrier_Yellow","kick":"2","position":["0.1","16.4","1.34","16.4"],"retractWhenHit":true,"score":1000},{"class":"WallElement","color":[0,204,0],"id":"ExtraBallBarrier_Green","kick":"2","position":["0.1","17.1","1.34","17.1"],"retractWhenHit":true,"score":1000},{"class":"SensorElement","id":"Sensor_ExtraBallExit","rect":["1.4","12.5","3.4","14.64"]}],"gravity":"3.6","height":"30","launchDeadZone":["19","0","20","1.4"],"launchPosition":["19.4","3.0"],"launchVelocity":["0","20.99"],"launchVelocityRandomDelta":["0","0.01"],"name":"Eye of Horus","numballs":3,"targetTimeRatio":"2.3","version":1,"width":"20"},"6":{"delegate":"Field6Delegate","ballcolor":[192,192,224],"ballradius":"0.5","elements":[{"class":"WallElement","position":["18.7","0.1","18.7","10"]},{"class":"WallElement","position":["19.9","0.1","19.9","10.2"]},{"center":["14","10"],"class":"WallArcElement","maxangle":"35","minangle":"0","segments":12,"xradius":"4.7","yradius":"4"},{"class":"WallElement","color":[0,0,0],"kill":true,"position":["0.1","0.1","18.7","0.1"]},{"class":"WallElement","position":["18.7","0.1","19.9","0.1"]},{"class":"WallElement","position":["0.1","4","6","1"]},{"class":"WallElement","position":["18.7","4","12.7","1"]},{"class":"WallElement","name":"left border","position":["0.1","4","0.1","11"]},{"class":"WallElement","position":["1.45","8.5","1.45","4.8"]},{"class":"WallElement","position":["17.35","8.5","17.35","4.8"]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","kick":"0.2","position":[17.87,12.290000000000001,18.830000000000002,13.12]},{"class":"SensorElement","id":"LaunchBarrierSensor","rect":[17.349999999999998,12.950000000000003,18.349999999999998,14.420000000000002]},{"class":"SensorElement","id":"LaunchBarrierRetract","rect":[18.799999999999997,7.820000000000002,19.799999999999997,9.820000000000002]},{"class":"WallElement","position":["1.45","4.8","6.25","2.3"]},{"class":"WallElement","position":["17.35","4.8","12.45","2.3"]},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":"6.0","position":["0.15","5.0","1.35","5.0"],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":"6.0","position":["17.45","5.0","18.65","5.0"],"retractWhenHit":true},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["3.2","8.77","5.7","4.43"],"score":100},{"class":"WallElement","position":["2.95","9.2","3.2","8.77"]},{"class":"WallElement","position":["5.95","4","5.7","4.43"]},{"class":"WallElement","position":["2.95","9.2","2.95","5.8"]},{"class":"WallElement","position":["2.95","5.8","5.95","4"]},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["15.6","8.77","13.1","4.43"],"score":100},{"class":"WallElement","position":["15.85","9.2","15.6","8.77"]},{"class":"WallElement","position":["12.85","4","13.1","4.43"]},{"class":"WallElement","position":["15.85","9.2","15.85","5.8"]},{"class":"WallElement","position":["15.85","5.8","12.85","4"]},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":"0.4","rollovers":[{"position":["0.775","7.0"]},{"position":["2.2","7.0"]},{"position":["16.6","7.0"]},{"position":["18.025","7.0"]}],"score":500},{"class":"FlipperElement","downspeed":"3","length":"2.5","maxangle":"20","minangle":"-20","position":["6.35","2.2"],"upspeed":"7.7"},{"class":"FlipperElement","downspeed":"3","length":"-2.5","maxangle":"20","minangle":"-20","position":["12.35","2.2"],"upspeed":"7.7"},{"class":"RolloverGroupElement","color":[255,221,0],"id":"Sun","radius":"1","rollovers":[{"position":["9.4","15"]}]},{"class":"RolloverGroupElement","cycleOnFlipper":false,"id":"Orbits","ignoreBall":true,"radius":"0.5","rollovers":[{"color":[255,153,0,102],"position":["9.4","15"],"radius":"2"},{"color":[0,153,255,102],"position":["9.4","15"],"radius":"3.2"},{"color":[170,0,0,102],"position":["9.4","15"],"radius":"4.4"},{"color":[0,170,102,102],"position":["9.4","15"],"radius":"5.6"},{"color":[170,34,204,102],"position":["9.4","15"],"radius":"6.8"}]},{"center":["14","10.2"],"class":"WallArcElement","maxangle":"35","minangle":"0","segments":12,"xradius":"5.9","yradius":"5.2"},{"ballLayer":0,"class":"SensorElement","id":"ToLayer0","rect":[15.840000000000002,7.74,17.34,8.74]},{"center":["10","24.9"],"class":"WallArcElement","layer":0,"maxangle":"180","minangle":"0","segments":39,"xradius":"9.9","yradius":"5"},{"ballLayer":0,"class":"SensorElement","rect":[1.42,7.640000000000001,2.92,8.64]},{"class":"BumperElement","color":[0,153,255],"kick":"1.0","outerColor":[0,153,255,128],"outerRadius":"0.6","position":["14.08","23.74"],"radius":"0.35","score":500},{"class":"BumperElement","color":[0,153,255],"kick":"1.0","outerColor":[0,153,255,128],"outerRadius":"0.6","position":["16.04","23.7"],"radius":"0.35","score":500},{"class":"BumperElement","color":[0,153,255],"kick":"1.0","outerColor":[0,153,255,128],"outerRadius":"0.6","position":[14.840000000000002,22.06],"radius":"0.35","score":500},{"center":["15.2","23.8"],"class":"WallArcElement","color":[170,0,0],"inactiveLayerColor":[136,136,136,102],"layer":3,"maxangle":"180","minangle":"0","segments":20,"xradius":"2.9","yradius":"3.4"},{"center":["14.9","24.6"],"class":"WallArcElement","color":[170,0,0],"inactiveLayerColor":[136,136,136,102],"layer":3,"maxangle":"180","minangle":"0","segments":20,"xradius":"4.5","yradius":"4.3"},{"class":"WallElement","position":["18.83","13.18","18.44","19.94"]},{"class":"WallPathElement","color":[170,0,0],"inactiveLayerColor":[136,136,136,68],"layer":3,"positions":[["15.85","7.5"],["15.85","9.2"],["18.1","23.8"]]},{"class":"WallPathElement","color":[170,0,0],"inactiveLayerColor":[136,136,136,68],"layer":3,"positions":[["17.35","7.5"],["17.35","8.5"],["19.4","24.6"]]},{"center":["15.2","23.8"],"class":"WallArcElement","color":[170,0,0],"layer":0,"maxangle":"180","minangle":"152","segments":10,"xradius":"2.9","yradius":"3.4"},{"center":["14.9","24.6"],"class":"WallArcElement","color":[170,0,0],"maxangle":"180","minangle":"138","segments":30,"xradius":"4.5","yradius":"4.3"},{"ballLayer":0,"class":"SensorElement","rect":[10.399999999999999,23.68,12.2,24.68]},{"ballLayer":3,"class":"SensorElement","rect":[10.580000000000002,24.779999999999998,12.380000000000003,25.599999999999998]},{"center":["10","24.9"],"class":"WallArcElement","color":[170,34,204],"inactiveLayerColor":[0,0,0,0],"layer":2,"maxangle":"180","minangle":"0","segments":39,"xradius":"9.9","yradius":"5"},{"center":["14.9","24.9"],"class":"WallArcElement","maxangle":"360","minangle":"315","xradius":"5","yradius":"7"},{"center":["14.9","24.9"],"class":"WallArcElement","color":[170,34,204],"maxangle":"350","minangle":"320","xradius":"3.3","yradius":"4.3"},{"center":["10","24.9"],"class":"WallArcElement","color":[170,34,204],"inactiveLayerColor":[136,136,136,68],"layer":2,"maxangle":"180","minangle":"0","segments":30,"xradius":"8.2","yradius":"3.5"},{"ballLayer":0,"ballLayerFrom":2,"class":"SensorElement","rect":["0.6","22","2.2","22.68"]},{"center":["14.9","24.9"],"class":"WallArcElement","color":[170,34,204],"layer":2,"maxangle":"360","minangle":"315","xradius":"5","yradius":"7"},{"center":["14.9","24.9"],"class":"WallArcElement","color":[170,34,204],"inactiveLayerColor":[136,136,136,102],"layer":2,"maxangle":"360","minangle":"320","xradius":"3.3","yradius":"4.3"},{"ballLayer":2,"ballLayerFrom":0,"class":"SensorElement","rect":[18.12,23.14,19.720000000000002,23.94]},{"ballLayer":0,"ballLayerFrom":2,"class":"SensorElement","rect":["17.7","22","19.5","22.8"]},{"class":"WallElement","color":[68,68,170,136],"position":["16.86","26.5",18.06,27.78]},{"center":["4.4","24.6"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[136,136,136,102],"layer":1,"maxangle":"180","minangle":"0","segments":20,"xradius":"4","yradius":"4"},{"class":"WallElement","color":[68,68,170,136],"position":["12.66","26.5","11.56","27.48"]},{"center":["4.2","23.8"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[136,136,136,102],"layer":1,"maxangle":"180","minangle":"0","segments":20,"xradius":"2.4","yradius":"3"},{"class":"WallPathElement","color":[0,170,102],"inactiveLayerColor":[136,136,136,102],"layer":1,"positions":[["2.95","7.5"],["2.95","9.2"],["1.8","23.8"]]},{"class":"WallPathElement","color":[0,170,102],"inactiveLayerColor":[136,136,136,102],"layer":1,"positions":[["1.45","7.5"],["1.45","8.5"],["0.4","24.6"]]},{"center":["4.2","23.8"],"class":"WallArcElement","color":[0,170,102],"maxangle":"35","minangle":"0","xradius":"2.4","yradius":"3"},{"center":["4.4","24.6"],"class":"WallArcElement","color":[0,170,102],"maxangle":"35","minangle":"0","segments":20,"xradius":"4","yradius":"4"},{"ballLayer":0,"class":"SensorElement","rect":[6.639999999999999,23.98,8.299999999999999,24.98]},{"ballLayer":1,"class":"SensorElement","rect":[6.379999999999999,25.02,8.18,25.819999999999997]},{"center":["5.1","24.9"],"class":"WallArcElement","color":[170,34,204],"layer":2,"maxangle":"225","minangle":"180","segments":20,"xradius":"5","yradius":"7"},{"center":["5.1","24.9"],"class":"WallArcElement","maxangle":"225","minangle":"180","segments":20,"xradius":"5","yradius":"7"},{"center":["5.1","24.9"],"class":"WallArcElement","color":[170,34,204],"inactiveLayerColor":[136,136,136,102],"layer":2,"maxangle":"225","minangle":"180","segments":20,"xradius":"3.3","yradius":"4.3"},{"center":["5.1","24.9"],"class":"WallArcElement","color":[170,34,204],"maxangle":"225","minangle":"190","segments":20,"xradius":"3.3","yradius":"4.3"},{"ballLayer":2,"ballLayerFrom":0,"class":"SensorElement","rect":[0.3000000000000001,22.9,1.8,23.7]},{"center":["4.1","11"],"class":"WallArcElement","maxangle":"180","minangle":"140","segments":12,"xradius":"4","yradius":"4"},{"class":"WallElement","position":[1.029999999999999,13.57,1.5599999999999996,19.94]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.2","gapFromWall":"-0.2","id":"DropTargetLeftSave","numTargets":4,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"1","targetWidth":"1","wallEnd":["1.56","19.94"],"wallStart":["1.03","13.57"]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.2","gapFromWall":"0.2","id":"DropTargetRightSave","numTargets":4,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"1","targetWidth":"1","wallEnd":["18.44","19.94"],"wallStart":["18.84","13.22"]},{"ballLayerFrom":1,"class":"SensorElement","id":"LeftLoopDetector_Trigger","rect":["3.1","26","3.9","28.6"]},{"ballLayerFrom":1,"class":"SensorElement","id":"LeftLoopDetector_Enter","rect":["4.6","26","5.4","28.6"]},{"ballLayerFrom":3,"class":"SensorElement","id":"RightLoopDetector_Enter","rect":["13.8","26.6","14.6","29"]},{"ballLayerFrom":3,"class":"SensorElement","id":"RightLoopDetector_Trigger","rect":["15.5","26.6","16.3","29"]},{"ballLayerFrom":2,"class":"SensorElement","id":"OrbitDetector_Left","rect":["8.5","28","9.5","30"]},{"ballLayerFrom":2,"class":"SensorElement","id":"OrbitDetector_Right","rect":["10.5","28","11.5","30"]},{"center":["13.4","24.6"],"class":"WallArcElement","maxangle":"180","minangle":"90","segments":20,"xradius":"5","yradius":"5"},{"class":"WallElement","color":[68,68,170,136],"position":[12.660000000000002,25.5,12.660000000000002,26.5]},{"class":"RolloverGroupElement","color":[0,153,255],"cycleOnFlipper":true,"id":"Planet2Rollovers","radius":"0.35","rollovers":[{"position":["13.36","26"]},{"position":["14.76","26"]},{"position":["16.16","26"]}],"score":1000},{"class":"WallElement","position":["14.06","25.5","14.06","26.5"]},{"class":"WallElement","position":["15.46","25.5","15.46","26.5"]},{"class":"WallElement","position":["16.86","25.5","16.86","26.5"]},{"class":"WallElement","position":[18.139999999999997,24.119999999999997,"16.86","25.5"]},{"class":"WallElement","color":[68,68,170,136],"position":[1.8599999999999999,24.24,0.8199999999999998,26.759999999999998]},{"class":"WallElement","color":[68,68,170,136],"position":["5.94","28.3","6.17","25.52"]},{"class":"DropTargetGroupElement","color":[255,153,0],"gapBetweenTargets":"0.3","gapFromWall":"-0.2","id":"Planet1Targets","numTargets":3,"positions":[],"reset":"2","score":1000,"startDistanceAlongWall":"0.9","targetWidth":"1","wallEnd":["5.94","28.3"],"wallStart":["0.8","26.78"]},{"class":"WallElement","color":[68,68,170,136],"position":["0.8","26.78","5.94","28.3"]},{"class":"BumperElement","color":[255,153,0],"kick":"1.2","outerColor":[255,153,0,128],"outerRadius":"0.72","position":[4.16,24.34],"radius":"0.45","score":1000},{"class":"RolloverGroupElement","color":[255,153,0],"id":"Planet1","ignoreBall":false,"radius":"0.27","rollovers":[{"position":["9.4","13"]}]},{"class":"RolloverGroupElement","color":[0,153,255],"id":"Planet2","ignoreBall":false,"radius":"0.35","rollovers":[{"position":["9.4","11.8"]}]},{"class":"RolloverGroupElement","color":[170,0,0],"id":"Planet3","ignoreBall":false,"radius":"0.31","rollovers":[{"position":["9.4","10.6"]}]},{"class":"RolloverGroupElement","color":[0,170,102],"id":"Planet4","ignoreBall":false,"radius":"0.5","rollovers":[{"position":["9.4","9.4"]}]},{"class":"RolloverGroupElement","color":[170,34,204],"id":"Planet5","ignoreBall":false,"radius":"0.4","rollovers":[{"position":["9.4","8.2"]}]}],"gravity":"4","height":"30","launchDeadZone":["18.8","0","20","1.4"],"launchPosition":["19.3","3.0"],"launchVelocity":["0","22"],"launchVelocityRandomDelta":["0","0.1"],"name":"Orbiters","numballs":3,"targetTimeRatio":"2.3","version":1,"width":"20"},"7":{"ballcolor":[192,192,224],"ballradius":"0.49","delegate":"Field7Delegate","elements":[{"class":"WallElement","position":["18.7","0.1","18.7","12.5"]},{"class":"WallElement","position":["19.9","0.1","19.9","12.5"]},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"0","segments":40,"xradius":"9.9","yradius":"7"},{"center":["10","12.5"],"class":"WallArcElement","maxangle":"30","minangle":"0","segments":12,"xradius":"8.7","yradius":"4.2"},{"class":"WallElement","color":[0,0,0],"kill":true,"position":["0.1","0.1","18.7","0.1"]},{"class":"WallElement","position":["18.7","0.1","19.9","0.1"]},{"class":"WallElement","position":["0.1","4","6","1"]},{"class":"WallElement","position":["18.7","4","12.7","1"]},{"class":"WallElement","name":"left border","position":["0.1","4","0.1","11.8"]},{"class":"WallElement","position":["1.45","8.5","1.45","4.8"]},{"class":"WallElement","position":["17.35","8.5","17.35","4.8"]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","position":[17.540000000000006,14.609999999999992,18.09,15.809999999999999]},{"class":"SensorElement","id":"LaunchBarrierSensor","rect":[16.590000000000003,15.090000000000003,17.590000000000003,16.560000000000002]},{"class":"SensorElement","id":"LaunchBarrierRetract","rect":[17.939999999999998,13.310000000000002,18.939999999999998,15.31]},{"class":"WallElement","position":["1.45","4.8","6.25","2.3"]},{"class":"WallElement","position":["17.35","4.8","12.45","2.3"]},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":"6.0","position":["0.15","5.0","1.35","5.0"],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":"6.0","position":["17.45","5.0","18.65","5.0"],"retractWhenHit":true},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["3.2","8.77","5.7","4.43"],"score":100},{"class":"WallElement","position":["2.95","9.2","3.2","8.77"]},{"class":"WallElement","position":["5.95","4","5.7","4.43"]},{"class":"WallElement","position":["2.95","9.2","2.95","5.8"]},{"class":"WallElement","position":["2.95","5.8","5.95","4"]},{"class":"WallElement","color":[0,0,255],"kick":"3.5","position":["15.6","8.77","13.1","4.43"],"score":100},{"class":"WallElement","position":["15.85","9.2","15.6","8.77"]},{"class":"WallElement","position":["12.85","4","13.1","4.43"]},{"class":"WallElement","position":["15.85","9.2","15.85","5.8"]},{"class":"WallElement","position":["15.85","5.8","12.85","4"]},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":"0.4","rollovers":[{"position":["0.775","7"]},{"position":["2.2","7"]},{"position":["16.6","7"]},{"position":["18.025","7"]}],"score":500},{"class":"FlipperElement","downspeed":"3","length":"2.5","maxangle":"20","minangle":"-22","position":["6.35","2.2"],"upspeed":"7"},{"class":"FlipperElement","downspeed":"3","length":"-2.5","maxangle":"20","minangle":"-22","position":["12.35","2.2"],"upspeed":"7"},{"class":"RolloverGroupElement","color":[170,170,170],"id":"StarViewBoundary","ignoreBall":true,"radius":"0.5","rollovers":[{"position":["9.4","13"],"radius":"5"}]},{"class":"BumperElement","kick":"1.0","outerRadius":"0.6","position":["9.32","23"],"radius":"0.34","score":500},{"class":"FlipperElement","downspeed":"3","inactiveLayerColor":[0,255,0,34],"layer":1,"length":"1.75","maxangle":"20","minangle":"-20","position":["1.45","21.5"],"upspeed":"7"},{"class":"FlipperElement","downspeed":"3","inactiveLayerColor":[0,255,0,34],"layer":1,"length":"-1.75","maxangle":"20","minangle":"-20","position":["6.2","21.5"],"upspeed":"7"},{"center":["10","12.5"],"class":"WallArcElement","maxangle":"35","minangle":"0","segments":15,"xradius":"9.9","yradius":"5.8"},{"center":["10","23"],"class":"WallArcElement","maxangle":"0","minangle":"-35","segments":20,"xradius":"9.9","yradius":"12.5"},{"ballLayer":0,"class":"SensorElement","rect":["17.6","18.96","19.3","19.96"]},{"ballLayerFrom":0,"class":"SensorElement","id":"MiniTableOrBallLockSensor","rect":[18.099999999999998,20.900000000000002,19.599999999999998,22.16]},{"center":["10","23"],"class":"WallArcElement","color":[170,0,0],"inactiveLayerColor":[170,0,0,68],"layer":1,"maxangle":"0","minangle":"-35","segments":20,"xradius":"9.9","yradius":"12.5"},{"center":["10","23"],"class":"WallArcElement","color":[170,0,0],"inactiveLayerColor":[170,0,0,34],"layer":1,"maxangle":"108","minangle":"0","segments":30,"xradius":"8","yradius":"5.4"},{"center":["10","23"],"class":"WallArcElement","color":[170,0,0],"inactiveLayerColor":[170,0,0,34],"layer":1,"maxangle":"105","minangle":"0","segments":30,"xradius":"9.9","yradius":"7"},{"class":"WallPathElement","color":[170,0,0],"inactiveLayerColor":[170,0,0,34],"layer":1,"positions":[[2.076666666666666,18.473333333333333],[7.52,20.6766],[7.52,28.13]]},{"ballLayer":0,"ballLayerFrom":2,"class":"SensorElement","id":"LeftFlipperDropSensor","rect":["1.6","7","2.8","8.5"]},{"class":"WallPathElement","color":[170,0,0],"inactiveLayerColor":[255,0,0,34],"layer":1,"positions":[["0.1","23"],["0.1","27.87"],["2","29.77"],["7.52","29.77"]]},{"center":["8.8","11.8"],"class":"WallArcElement","maxangle":"180","minangle":"140","segments":12,"xradius":"8.7","yradius":"5.6"},{"class":"BumperElement","kick":"1.0","outerRadius":"0.6","position":["11.01","23.5"],"radius":"0.34","score":500},{"class":"BumperElement","kick":"1.0","outerRadius":"0.6","position":["9.8","24.65"],"radius":"0.34","score":500},{"class":"WallElement","position":["7.9","26.2","7.9","27.2"]},{"class":"WallElement","position":["9.3","26.2","9.3","27.2"]},{"class":"WallElement","position":["10.7","26.2","10.7","27.2"]},{"class":"WallElement","position":["12.1","26.2","12.1","27.2"]},{"ballLayer":0,"ballLayerFrom":1,"class":"SensorElement","rect":[1.0300000000000002,16.84,2.5300000000000002,18.34]},{"class":"WallElement","position":["7.9","27.2",6.886666666666667,27.959966666666666]},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"113","segments":20,"xradius":"8","yradius":"5.4"},{"center":["10","23"],"class":"WallArcElement","maxangle":"215","minangle":"180","segments":15,"xradius":"8","yradius":"9"},{"center":["10","23"],"class":"WallArcElement","maxangle":"217.5","minangle":"180","segments":20,"xradius":"9.9","yradius":"12.5"},{"center":["10","23"],"class":"WallArcElement","maxangle":"215","minangle":"180","segments":12,"xradius":"6","yradius":"7"},{"class":"WallElement","position":["4","23","2","23"]},{"ballLayer":0,"ballLayerFrom":2,"class":"SensorElement","rect":["2.9","19","4.3","20.4"]},{"ballLayer":2,"ballLayerFrom":0,"class":"SensorElement","rect":["2.2","21.4","3.9","22.8"]},{"center":["10","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":2,"maxangle":"215","minangle":"180","segments":15,"xradius":"8","yradius":"9"},{"center":["10","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":2,"maxangle":"215","minangle":"180","segments":12,"xradius":"6","yradius":"7"},{"center":["10","23"],"class":"WallArcElement","maxangle":"180","minangle":"130","xradius":"8","yradius":"5.4"},{"center":["5.5","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":2,"maxangle":"180","minangle":"-45","segments":50,"xradius":"3.5","yradius":"6"},{"center":["5.7","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":2,"maxangle":"180","minangle":"-55","segments":40,"xradius":"1.7","yradius":"4"},{"class":"WallPathElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":2,"positions":[["2.95","6.08"],["2.95","9.2"],["7.97","18.74"]]},{"class":"WallPathElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":2,"positions":[[1.45,6.0],[1.45,9.2],[6.68,19.72]]},{"class":"RolloverGroupElement","color":[0,238,238],"cycleOnFlipper":true,"id":"TopRollovers","radius":"0.35","rollovers":[{"position":["8.6","26.7"]},{"position":["10","26.7"]},{"position":["11.4","26.7"]}],"score":1000},{"class":"WallElement","position":["12.1","27.2","14.22","29.32"]},{"ballLayerFrom":1,"class":"SensorElement","id":"MiniFieldDetector","rect":["8.3","28.4","9.5","29.8"]},{"center":["10","23"],"class":"WallArcElement","maxangle":"0","minangle":"-35","segments":15,"xradius":"8","yradius":"9"},{"center":["10","23"],"class":"WallArcElement","color":[170,0,0],"inactiveLayerColor":[170,0,0,34],"layer":1,"maxangle":"0","minangle":"-35","segments":15,"xradius":"8","yradius":"9"},{"center":["10","23"],"class":"WallArcElement","maxangle":"0","minangle":"-35","segments":12,"xradius":"6","yradius":"7"},{"center":["10","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":3,"maxangle":"0","minangle":"-35","segments":12,"xradius":"6","yradius":"7"},{"center":["10","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":3,"maxangle":"0","minangle":"-35","segments":15,"xradius":"8","yradius":"9"},{"ballLayer":0,"class":"SensorElement","rect":["15.7","19","17.1","20.4"]},{"ballLayer":3,"class":"SensorElement","rect":["16.1","21.5","17.8","22.8"]},{"center":["14.3","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":3,"maxangle":"235","minangle":"0","segments":40,"xradius":"1.7","yradius":"4"},{"center":["14.5","23"],"class":"WallArcElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":3,"maxangle":"220","minangle":"0","segments":50,"xradius":"3.5","yradius":"6"},{"class":"WallPathElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":3,"positions":[[15.85,6.0],[15.85,9.2],[11.816666666666666,19.139999999999997]]},{"class":"WallPathElement","color":[0,170,102],"inactiveLayerColor":[0,170,102,34],"layer":3,"positions":[[17.34,6.0667],[17.3533,9.24],[13.33,19.72]]},{"ballLayer":0,"ballLayerFrom":3,"class":"SensorElement","id":"RightFlipperDropSensor","rect":["16","7","17.2","8.5"]},{"class":"WallElement","position":["13.28","24.44","11.3","20.9"]},{"center":["7.9","23"],"class":"WallArcElement","maxangle":"180","minangle":"90","segments":12,"xradius":"3.9","yradius":"3.2"},{"class":"WallElement","position":["6.63","19.78","8.7","20.9"]},{"center":["12.1","23"],"class":"WallArcElement","maxangle":"90","minangle":"0","segments":15,"xradius":"3.9","yradius":"3.2"},{"center":["10","23"],"class":"WallArcElement","maxangle":"220","minangle":"180","segments":15,"xradius":"4.4","yradius":"5"},{"center":["10","23"],"class":"WallArcElement","maxangle":"0","minangle":"-40","segments":15,"xradius":"4.4","yradius":"5"},{"class":"WallElement","position":["13.37","19.78","11.3","20.9"]},{"class":"WallElement","position":["8.7","20.9","6.72","24.44"]},{"center":["7.1","23"],"class":"WallArcElement","maxangle":"180","minangle":"105","radius":"1.5","segments":10},{"center":["12.9","23"],"class":"WallArcElement","maxangle":"75","minangle":"0","radius":"1.5","segments":10},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.12","gapFromWall":"-0.15","id":"DropTargetLeftSave","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.05","targetWidth":"0.65","wallEnd":["8.7","20.9"],"wallStart":["6.63","19.78"]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.12","gapFromWall":"0.15","id":"DropTargetRightSave","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.05","targetWidth":"0.65","wallEnd":["11.3","20.9"],"wallStart":["13.37","19.78"]},{"class":"BumperElement","color":[204,51,139],"inactiveLayerColor":[204,51,139,34],"inactiveLayerOuterColor":[204,51,139,17],"kick":"1.0","layer":1,"outerColor":[204,51,139,128],"outerRadius":"0.6","position":[2.4866666666666672,27.07666666666667],"radius":"0.34","score":1000},{"class":"BumperElement","color":[204,51,139],"inactiveLayerColor":[204,51,139,34],"inactiveLayerOuterColor":[204,51,139,17],"kick":"1.0","layer":1,"outerColor":[204,51,139,128],"outerRadius":"0.6","position":[5.116700000000001,27.363366666666664],"radius":"0.34","score":1000},{"class":"BumperElement","color":[204,51,139],"inactiveLayerColor":[204,51,139,34],"inactiveLayerOuterColor":[204,51,139,17],"kick":"1.0","layer":1,"outerColor":[204,51,139,128],"outerRadius":"0.6","position":[3.9633000000000003,25.240033333333333],"radius":"0.34","score":1000},{"class":"WallElement","color":[119,119,221],"inactiveLayerColor":[119,119,221,34],"layer":1,"position":["1.35","21.6","0.15","22"]},{"class":"WallElement","color":[119,119,221],"inactiveLayerColor":[119,119,221,34],"layer":1,"position":["6.3","21.6","7.5","22"]},{"class":"DropTargetGroupElement","color":[170,51,204],"gapBetweenTargets":"0.12","gapFromWall":"-0.15","id":"MiniFieldLeftTargets","inactiveLayerColor":[170,51,204,34],"layer":1,"numTargets":3,"positions":[],"reset":"2","score":1000,"startDistanceAlongWall":"0.2","targetWidth":"0.7","wallEnd":["2","29.77"],"wallStart":["0.1","27.87"]},{"center":["10","23"],"class":"WallArcElement","color":[170,0,0],"inactiveLayerColor":[170,0,0,34],"layer":1,"maxangle":"210","minangle":"180","segments":20,"xradius":"9.9","yradius":"12.5"},{"class":"DropTargetGroupElement","color":[170,51,204],"gapBetweenTargets":"0.15","gapFromWall":"-0.15","id":"MiniFieldTopTargets","inactiveLayerColor":[170,51,204,34],"layer":1,"numTargets":5,"positions":[],"reset":"2","score":1000,"startDistanceAlongWall":"0.4","targetWidth":"0.7","wallEnd":["3","29.77"],"wallStart":["2","29.77"]},{"ballLayerFrom":2,"class":"SensorElement","id":"LeftLoopDetector","rect":["6.0","26.3","7.0","28.8"]},{"ballLayerFrom":3,"class":"SensorElement","id":"RightLoopDetector","rect":["13","26.3","14","28.8"]},{"class":"WallPathElement","color":[204,204,0],"inactiveLayerColor":[204,204,0,34],"layer":4,"positions":[["17.85","21.29"],["18.4","26"],["18.4","29.5"],["19.9","29.5"],["19.9","23"]]},{"center":["10","23"],"class":"WallArcElement","color":[204,204,0],"inactiveLayerColor":[0,0,0,0],"layer":4,"maxangle":"-8","minangle":"-35","segments":15,"xradius":"8","yradius":"9"},{"center":["10","23"],"class":"WallArcElement","color":[204,204,0],"inactiveLayerColor":[0,0,0,0],"layer":4,"maxangle":"0","minangle":"-35","segments":20,"xradius":"9.9","yradius":"12.5"},{"class":"RolloverGroupElement","color":[204,204,238],"id":"BallLockRollover1","inactiveLayerColor":[204,204,238,34],"layer":4,"radius":"0.49","rollovers":[{"position":["19.15","28.8"]}]},{"class":"RolloverGroupElement","color":[204,204,238],"id":"BallLockRollover2","ignoreBall":true,"inactiveLayerColor":[204,204,238,34],"layer":4,"radius":"0.49","rollovers":[{"position":["19.15","27.6"]}]},{"class":"RolloverGroupElement","color":[204,204,238],"id":"BallLockRollover3","ignoreBall":true,"inactiveLayerColor":[204,204,238,34],"layer":4,"radius":"0.49","rollovers":[{"position":["19.15","26.4"]}]},{"class":"WallPathElement","color":[0,170,102,0],"id":"LeftLoopGuide","ignoreBall":true,"positions":[["4.25","17.74"],["3.70","18.70"],["3.70","19.39"],["4.30","19.05"],["4.85","18.09"],["4.25","17.74"]]},{"class":"WallPathElement","color":[0,170,102,0],"id":"RightLoopGuide","ignoreBall":true,"positions":[["15.75","17.74"],["16.30","18.70"],["16.30","19.39"],["15.70","19.05"],["15.15","18.09"],["15.75","17.74"]]},{"class":"WallPathElement","color":[0,0,0,0],"id":"LockAndJackpotGuide","ignoreBall":true,"positions":[["16.74","16.86"],["17.35","17.90"],["18.10","18.26"],["18.17","17.42"],["17.56","16.38"],["16.74","16.86"]]},{"ballLayerFrom":0,"class":"SensorElement","id":"InnerOrbitLeftTrigger","rect":["5.7","24.5","6.7","25.7"]},{"ballLayerFrom":0,"class":"SensorElement","id":"InnerOrbitRightTrigger","rect":["13.3","24.5","14.3","25.7"]},{"class":"SensorElement","id":"InnerOrbitLeftEntry","rect":["4.2","22","5.5","23.5"]},{"ballLayerFrom":0,"class":"SensorElement","id":"InnerOrbitRightEntry","rect":["14.5","22","15.8","23.5"]},{"ballLayerFrom":0,"class":"SensorElement","id":"InnerOrbitBottomExit","rect":["6.8","23.8","13.2","24.8"]}],"gravity":"4","height":"30","launchDeadZone":["18.8","0","20","1.4"],"launchPosition":["19.3","3.0"],"launchVelocity":["0","15.4"],"launchVelocityRandomDelta":["0","0.6"],"name":"Ad Astra","numballs":3,"targetTimeRatio":"2.3","version":1,"width":"20"},"8":{"ballcolor":[192,192,224],"ballradius":"0.4","delegate":"Field8Delegate","elements":[{"class":"WallElement","position":[16.7,0.1,16.7,22.24]},{"class":"WallElement","position":[17.9,0.1,17.9,23]},{"center":[8,23],"class":"WallArcElement","maxangle":"120","minangle":"0","segments":30,"xradius":"9.9","yradius":"6.5"},{"center":[8,22.24],"class":"WallArcElement","maxangle":"70","minangle":"0","segments":12,"xradius":"8.7","yradius":"6.1"},{"class":"WallElement","color":[0,0,0],"kill":true,"position":[0.14,0.1,16.7,0.1]},{"class":"WallElement","position":[16.7,0.1,17.9,0.1]},{"class":"WallElement","position":[0.52,3.36,5.88,0.8]},{"class":"WallElement","position":[16.14,3.36,10.82,0.8]},{"class":"WallElement","name":"left border","position":[0.14,4,0.14,23.36]},{"class":"WallElement","position":[1.5,8.35,1.5,5.3]},{"class":"WallElement","position":[15.16,8.35,15.16,5.3]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchGate","kick":"1","position":[10.97,28.01,11.23,29.1]},{"class":"SensorElement","id":"LaunchGateRetract","rect":[11.44,27.58,12.44,29.58]},{"class":"WallElement","position":[2.07,4.44,5.09,2.9]},{"class":"WallElement","position":[14.59,4.44,11.57,2.9]},{"class":"WallElement","color":[0,0,255],"kick":"2","position":[3.62,8.37,5.24,4.87],"score":100},{"class":"WallElement","position":[3.09,8.16,3.07,5.37]},{"class":"WallElement","position":[3.07,5.37,4.93,4.48]},{"class":"WallElement","color":[0,0,255],"kick":"4","position":[13.06,8.37,11.42,4.87],"score":100},{"class":"WallElement","position":[13.59,8.16,13.61,5.37]},{"class":"WallElement","position":[13.59,5.37,11.73,4.48]},{"class":"FlipperElement","downspeed":"5","id":"LeftFlipper","layer":0,"length":"2.55","maxangle":"15","minangle":"-28","position":[5.19,2.75],"upspeed":"8"},{"class":"FlipperElement","downspeed":"5","id":"RightFlipper","layer":0,"length":"-2.55","maxangle":"15","minangle":"-28","position":[11.47,2.75],"upspeed":"8"},{"class":"WallElement","color":[128,128,128],"id":"LeftGate","kick":"1","position":[3.82,27.28,2.9,28.52]},{"center":[13.28,8.16],"class":"WallArcElement","maxangle":"135","minangle":"0","radius":"0.3","segments":24},{"center":[11.62,4.72],"class":"WallArcElement","maxangle":"290","minangle":"145","radius":"0.25","segments":24},{"center":[3.4,8.16],"class":"WallArcElement","maxangle":"180","minangle":"45","radius":"0.3"},{"center":[5.04,4.72],"class":"WallArcElement","maxangle":"-110","minangle":"35","radius":"0.25"},{"center":[5.14,23.18],"class":"WallArcElement","maxangle":"180","minangle":"115","segments":64,"xradius":"5","yradius":"6"},{"class":"WallElement","position":[0.22,19.92,0.14,23.2]},{"center":[4.72,19.96],"class":"WallArcElement","maxangle":"230","minangle":"180","segments":24,"xradius":"4.5","yradius":"9"},{"class":"FlipperElement","downspeed":"5","length":"2.5","maxangle":"-20","minangle":"-60","position":[1.8,12.88],"upspeed":"6"},{"center":[4.86,22.56],"class":"WallArcElement","maxangle":"198","minangle":"110","segments":24,"xradius":"3","yradius":"5"},{"class":"WallElement","position":[2.42,18.04,2,21]},{"center":[2.71,18.08],"class":"WallArcElement","maxangle":"-180","minangle":"20","radius":"0.3","segments":24},{"class":"WallElement","position":[2.99,18.2,2.54,21.48]},{"center":[3.7,22.36],"class":"WallArcElement","maxangle":"195","minangle":"100","segments":24,"xradius":"1.2","yradius":"3.5"},{"center":[5.54,22.2],"class":"WallArcElement","maxangle":"210","minangle":"130","segments":24,"xradius":"1.5","yradius":"4"},{"class":"WallElement","position":[4.58,19.02,4.24,20.2]},{"class":"WallElement","position":[4.58,25.28,3.5,25.8]},{"class":"DropTargetGroupElement","color":[192,50,33],"gapFromWall":0.2,"id":"SpecialTarget","numTargets":1,"positions":[],"reset":"2","score":50000,"startDistanceAlongWall":0.25,"targetWidth":"0.75","wallEnd":[3.5,25.8],"wallStart":[4.58,25.28]},{"center":[1.8,11.05],"class":"WallArcElement","maxangle":"140","minangle":"90","segments":24,"xradius":"0.3","yradius":"2"},{"center":[2.08,12.36],"class":"WallArcElement","maxangle":"220","minangle":"180","radius":"0.5","segments":24},{"class":"WallElement","position":[2.94,10.6,1.7,12.04]},{"center":[2,10.42],"class":"WallArcElement","maxangle":"-55","minangle":"20","xradius":"1","yradius":"0.5"},{"class":"WallElement","position":[0.62,9.4,2.58,10.02]},{"center":[0.7,8.8],"class":"WallArcElement","maxangle":"160","minangle":"100","radius":"0.6"},{"center":[0.9,4],"class":"WallArcElement","maxangle":"240","minangle":"180","radius":"0.75"},{"center":[15.76,4],"class":"WallArcElement","maxangle":"-60","minangle":"0","radius":"0.75"},{"class":"WallElement","position":[16.51,4,16.51,9]},{"center":[16.01,9],"class":"WallArcElement","maxangle":"60","minangle":"0","radius":"0.5","segments":24},{"class":"WallElement","position":[16.26,9.44,14.98,10.2]},{"center":[15.36,10.53],"class":"WallArcElement","maxangle":"220","minangle":"140","radius":"0.5"},{"class":"WallElement","position":[15.5,11.54,14.98,10.84]},{"center":[15.14,11.88],"class":"WallArcElement","maxangle":"-45","minangle":"12","radius":"0.5"},{"class":"WallElement","position":[15.62,12,14.51,18]},{"class":"DropTargetGroupElement","color":[255,255,255],"gapBetweenTargets":"0.2","gapFromWall":0.288603,"id":"RightBankTargets","numTargets":7,"positions":[],"reset":"0","score":2000,"startDistanceAlongWall":0.179303,"targetWidth":"0.65","wallEnd":[14.5,18],"wallStart":[15.62,12]},{"center":[14.98,18.28],"class":"WallArcElement","maxangle":"200","minangle":"120","xradius":"0.5","yradius":"0.8"},{"class":"WallElement","position":[14.72,18.96,15.32,19.76]},{"center":[12.86,22.04],"class":"WallArcElement","maxangle":"55","minangle":"-35","segments":24,"xradius":"3","yradius":"4"},{"class":"WallElement","position":[10.94,27.84,14.58,25.32]},{"center":[10.98,27.9],"class":"WallArcElement","maxangle":"260","minangle":"90","radius":"0.07","segments":12},{"class":"WallElement","position":[5.32,19.02,5.46,20.42]},{"center":[4.94,19.16],"class":"WallArcElement","maxangle":"340","minangle":"200","radius":"0.4","segments":24},{"center":[5.68,21.72],"class":"WallArcElement","maxangle":"260","minangle":"108","radius":"1.3","segments":24},{"class":"BumperElement","color":[227,154,59],"kick":"2","outerColor":[237,191,130],"outerRadius":"1","position":[5.48,21.72],"radius":"0.8","score":100},{"class":"BumperElement","color":[227,154,59],"kick":"2","outerColor":[237,191,130],"outerRadius":"1","position":[9.34,21.72],"radius":"0.8","score":100},{"class":"BumperElement","color":[227,154,59],"kick":"2","outerColor":[237,191,130],"outerRadius":"1","position":[7.41,18.8],"radius":"0.8","score":100},{"class":"WallElement","position":[5.29,22.97,5.29,25.84]},{"class":"WallElement","position":[6.38,24.34,6.38,25.84]},{"class":"WallElement","position":[7.18,24.34,7.18,25.84]},{"center":[6.78,25.84],"class":"WallArcElement","maxangle":"180","minangle":"0","radius":"0.4","segments":24},{"center":[6.78,24.34],"class":"WallArcElement","maxangle":"-180","minangle":"0","radius":"0.4","segments":24},{"class":"WallElement","position":[8.27,24.34,8.27,25.84]},{"center":[8.67,24.34],"class":"WallArcElement","maxangle":"330","minangle":"180","radius":"0.4","segments":24},{"center":[8.67,25.84],"class":"WallArcElement","maxangle":"180","minangle":"110","radius":"0.4","segments":24},{"class":"WallElement","kick":"0.5","position":[5.22,26,3.82,27.26]},{"center":[5.09,25.84],"class":"WallArcElement","maxangle":"50","minangle":"0","radius":"0.2","segments":24},{"center":[9.38,23.78],"class":"WallArcElement","maxangle":"135","minangle":"80","radius":"0.5"},{"class":"WallElement","kick":"1","position":[11.72,23.5,9.48,24.28]},{"class":"WallElement","kick":"1","position":[12.7,21.38,12,23.26]},{"class":"DropTargetGroupElement","color":[255,255,255],"gapFromWall":0.066408,"id":"EightBallTarget","numTargets":1,"positions":[],"reset":"0","startDistanceAlongWall":-0.294092,"targetWidth":"0.75","wallEnd":[14.06,23.24],"wallStart":[14.78,23.48]},{"center":[12.34,22.36],"class":"WallArcElement","maxangle":"65","minangle":"-60","segments":24,"xradius":"1.6","yradius":"2.6"},{"class":"WallElement","position":[13,24.72,9.88,26.76]},{"class":"WallElement","color":[128,128,128],"id":"RightGate","kick":"1","position":[10.94,27.84,9.88,26.76]},{"class":"WallElement","position":[12.62,20.36,12.7,20.72]},{"center":[11.66,23.16],"class":"WallArcElement","maxangle":"80","minangle":"20","radius":"0.35","segments":24},{"center":[12.64,21.04],"class":"WallArcElement","maxangle":"-50","minangle":"65","segments":24,"xradius":"0.1","yradius":"0.4"},{"center":[12.92,20.32],"class":"WallArcElement","maxangle":"325","minangle":"160","radius":"0.3","segments":24},{"class":"WallElement","kick":"0.5","position":[8.52,26.21,9.88,26.76]},{"class":"RolloverGroupElement","color":[83,145,126],"cycleOnFlipper":true,"id":"LaneRollovers","ignoreBall":false,"radius":"0.45","reset":"0","rollovers":[{"position":[2.26,7]},{"position":[5.84,25.42]},{"position":[7.73,25.42]},{"position":[14.4,7]}],"score":3000},{"class":"RolloverGroupElement","id":"RightBankInserts","ignoreBall":true,"radius":"0.3","rollovers":[{"color":[227,154,59],"position":[13.2,17.06]},{"color":[57,147,221],"position":[13.35,16.21]},{"color":[192,50,33],"position":[13.5,15.36]},{"color":[74,37,69],"position":[13.65,14.51]},{"color":[237,191,130],"position":[13.8,13.66]},{"color":[83,145,126],"position":[13.95,12.81]},{"color":[192,50,33],"position":[14.1,11.96]}]},{"class":"BumperElement","color":[255,255,255],"kick":"0.5","position":[1.6,8.35],"radius":"0.1"},{"class":"BumperElement","color":[255,255,255],"kick":"0.5","position":[15.06,8.35],"radius":"0.1"},{"class":"RolloverGroupElement","color":[255,255,255],"id":"BonusInserts","ignoreBall":true,"radius":"0.35","rollovers":[{"position":[8.06,5.3]},{"position":[6.95,6.1]},{"position":[9.25,6.2]},{"position":[7.45,7.3]},{"position":[8.85,7.9]},{"position":[10.3,8.1]},{"position":[5.95,8.6]},{"position":[7.8,9]}]},{"class":"RolloverGroupElement","id":"EightBallValueInserts","ignoreBall":true,"radius":"0.3","rollovers":[{"position":[13.18,18.54]},{"position":[13.86,19.28]},{"position":[14.36,20.18]}]},{"class":"RolloverGroupElement","id":"BonusMultiplierInserts","ignoreBall":true,"layer":-1,"radius":"0.35","rollovers":[{"color":[83,145,126],"position":[6.66,3.2]},{"color":[227,154,59],"position":[7.76,2.5]},{"color":[74,37,69],"position":[8.86,2.5]},{"color":[255,255,255],"position":[9.96,3.2]}]},{"class":"RolloverGroupElement","color":[227,154,59],"id":"LeftOrbitValueInserts","ignoreBall":true,"radius":"0.3","rollovers":[{"position":[2.08,15.54]},{"position":[1.77,16.47]},{"position":[1.47,17.47]}]},{"class":"SpinnerElement","id":"LeftOrbitSpinner","position":[1.26,19.19],"radius":"0.7","color":[255,255,255],"score":500},{"center":[8.06,5.52],"class":"WallArcElement","color":[227,154,59],"ignoreBall":true,"layer":-1,"maxangle":"360","minangle":"0","radius":"0.8","segments":24},{"center":[6.82,5.96],"class":"WallArcElement","color":[57,147,221],"ignoreBall":true,"layer":-2,"maxangle":"305","minangle":"15","radius":"0.8","segments":24},{"center":[9.58,6.2],"class":"WallArcElement","color":[192,50,33],"ignoreBall":true,"layer":-2,"maxangle":"360","minangle":"0","radius":"0.8","segments":24},{"center":[7.58,7.24],"class":"WallArcElement","color":[74,37,69],"ignoreBall":true,"layer":-3,"maxangle":"215","minangle":"-100","radius":"0.8","segments":24},{"center":[8.82,7.64],"class":"WallArcElement","color":[237,191,130],"ignoreBall":true,"layer":-4,"maxangle":"161","minangle":"-125","radius":"0.8","segments":24},{"center":[10.54,7.88],"class":"WallArcElement","color":[83,145,126],"ignoreBall":true,"layer":-1,"maxangle":"360","minangle":"0","radius":"0.8","segments":24},{"center":[6.1,8.24],"class":"WallArcElement","color":[192,50,33],"ignoreBall":true,"layer":-1,"maxangle":"360","minangle":"0","radius":"0.8","segments":360},{"center":[7.8,8.9],"class":"WallArcElement","ignoreBall":true,"layer":-5,"maxangle":"360","minangle":"0","radius":"0.8","segments":24},{"class":"RolloverGroupElement","color":[255,255,255],"id":"EightBallInsert","ignoreBall":true,"radius":"0.3","rollovers":[{"position":[14.9,22.6]}]},{"class":"RolloverGroupElement","color":[192,50,33],"id":"BonusCollectSaucer","radius":"0.5","rollovers":[{"position":[12.47,25.9]}]},{"center":[2.5,5.34],"class":"WallArcElement","maxangle":"245","minangle":"180","radius":"1","segments":24},{"center":[14.16,5.34],"class":"WallArcElement","maxangle":"-65","minangle":"0","radius":"1"},{"class":"SensorElement","id":"EndSkillShot","rect":[5.24,4.5,11.42,5.5]},{"class":"DropTargetGroupElement","color":[255,255,255],"id":"InlineTargets","positions":[[3.5,18.5,4.25,18.65],[3.25,19.75,4,19.9],[3,21,3.75,21.15],[2.75,22.25,3.5,22.4]],"score":5000},{"class":"SensorElement","id":"RightGateRetract","rect":[10.5,26.2,11.8,27.2]},{"class":"RolloverGroupElement","id":"LeftOutlane","radius":"0.5","reset":"1","rollovers":[{"position":[0.8,7]}]},{"class":"RolloverGroupElement","id":"RightOutlane","radius":"0.5","reset":"1","rollovers":[{"position":[15.8,7]}]},{"class":"WallElement","color":[128,128,128],"ignoreBall":true,"position":[0.28,19.04,2.24,19.34]}],"gravity":"4.5","height":"30","launchDeadZone":["16.8","0","18","1.4"],"launchPosition":["17.3","3.0"],"launchVelocity":["0","20"],"launchVelocityRandomDelta":["0","0.1"],"name":"Pool Party","numballs":3,"targetTimeRatio":"2.3","version":1,"width":"18"},"9":{"delegate":"Field9Delegate","ballcolor":[240,240,240],"ballradius":0.5,"elements":[{"class":"WallElement","position":["18.7","0.1","18.7","25"]},{"class":"WallElement","position":["19.9","0.1","19.9","25"]},{"center":["17","25"],"class":"WallArcElement","maxangle":"90","minangle":"0","segments":40,"xradius":"1.7","yradius":"3.5"},{"class":"WallElement","color":[0,0,0],"kill":true,"position":[0.1,0.1,18.7,0.1]},{"class":"WallElement","position":[18.7,0.1,19.9,0.1]},{"class":"WallElement","position":[0.1,4,6,1]},{"class":"WallElement","position":[18.7,4,12.7,1]},{"class":"WallElement","name":"left border","position":["0.1","4","0.1","9.8"]},{"class":"WallElement","color":[128,128,128],"disabled":true,"id":"LaunchBarrier","position":["17","28.5","17","29.9"]},{"ballLayerFrom":0,"class":"SensorElement","id":"LaunchBarrierSensor","rect":[15.668464,28.601042,16.906473,29.714028]},{"ballLayerFrom":0,"class":"SensorElement","id":"LaunchBarrierRetract","rect":[17.141955,28.59252,17.999149,29.711885]},{"class":"WallElement","position":[1.45,8.5,1.45,4.8]},{"class":"WallElement","position":[17.35,8.5,17.35,4.8]},{"class":"WallElement","position":[1.45,4.8,6.25,2.3]},{"class":"WallElement","position":[17.35,4.8,12.45,2.3]},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-left","kick":6,"position":[0.15,5,1.35,5],"retractWhenHit":true},{"class":"WallElement","color":[0,255,0],"id":"BallSaver-right","kick":6,"position":[17.45,5,18.65,5],"retractWhenHit":true},{"class":"WallElement","color":[200,60,80],"kick":3.5,"position":[3.2,8.77,5.7,4.43],"score":100},{"class":"WallElement","position":[2.95,9.2,3.2,8.77]},{"class":"WallElement","position":[5.95,4,5.7,4.43]},{"class":"WallElement","position":[2.95,9.2,2.95,5.8]},{"class":"WallElement","position":[2.95,5.8,5.95,4]},{"class":"WallElement","color":[200,60,80],"kick":3.5,"position":[15.6,8.77,13.1,4.43],"score":100},{"class":"WallElement","position":[15.85,9.2,15.6,8.77]},{"class":"WallElement","position":[12.85,4,13.1,4.43]},{"class":"WallElement","position":[15.85,9.2,15.85,5.8]},{"class":"WallElement","position":[15.85,5.8,12.85,4]},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"FlipperRollovers","radius":0.4,"rollovers":[{"position":[0.775,7]},{"position":[2.2,7]},{"position":[16.6,7]},{"position":[18.025,7]}],"score":500},{"class":"BumperElement","color":[220,60,60],"id":"Chip0","kick":2.5,"outerColor":[220,60,60,128],"outerRadius":"0.5","position":["16.6","25.3"],"radius":"0.35","score":100},{"class":"BumperElement","color":[60,220,60],"id":"Chip1","kick":2.5,"outerColor":[60,220,60,128],"outerRadius":"0.5","position":["14.2","25.2"],"radius":"0.35","score":100},{"class":"BumperElement","color":[70,100,230],"id":"Chip2","kick":2.5,"outerColor":[70,100,230,128],"outerRadius":"0.5","position":["15.5","23.4"],"radius":"0.35","score":100},{"class":"FlipperElement","downspeed":3,"length":2.5,"maxangle":20,"minangle":-20,"position":[6.35,2.2],"upspeed":7},{"class":"FlipperElement","downspeed":3,"length":-2.5,"maxangle":20,"minangle":-20,"position":[12.35,2.2],"upspeed":7},{"center":["17","25"],"class":"WallArcElement","maxangle":"90","minangle":"0","segments":30,"xradius":"2.9","yradius":"4.9"},{"ballLayerFrom":3,"class":"SensorElement","id":"RampDropSensor3","rect":[1.7222,7.939899,2.7222,8.939899]},{"class":"FlipperElement","downspeed":"3","length":"-2","maxangle":"-10","minangle":"-65","position":["17.575","20.175"],"upspeed":"7"},{"center":["2.6","9.8"],"class":"WallArcElement","maxangle":"180","minangle":"120","xradius":"2.5","yradius":"3"},{"ballLayerFrom":2,"class":"SensorElement","id":"RampDropSensor2","rect":[16.099351,7.97332,17.099351,8.97332]},{"class":"WallElement","position":["1.35","12.4","1.9","15.52"]},{"center":["10","23"],"class":"WallArcElement","friction":"0","maxangle":"205","minangle":"180","segments":60,"xradius":"8.3","yradius":"9"},{"center":["10","23"],"class":"WallArcElement","friction":"0","maxangle":"215","minangle":"180","segments":30,"xradius":"9.9","yradius":"13"},{"class":"RolloverGroupElement","color":[0,224,224],"cycleOnFlipper":true,"id":"TopRollovers","radius":"0.4","rollovers":[{"position":["13.525","27.6"]},{"position":["14.925","27.6"]},{"position":["16.325","27.6"]}],"score":500},{"class":"WallElement","position":[17.585015,20.282545,"18.7","23.3129"]},{"class":"WallElement","position":["12.1","29.9","17","29.9"]},{"class":"WallElement","position":["17","27","17","28.5"]},{"class":"WallElement","position":["15.6","27","15.6","28.3"]},{"class":"WallElement","position":["14.2","27","14.2","28.3"]},{"class":"WallElement","position":["15.95","21.3","12.7","22.3"]},{"class":"WallPathElement","positions":[["12.1","29.9"],["12.1","29"],["12.8","28.3"],["12.8","27"],["12.1","26.3"],["12.1","23"]]},{"center":["12.8","23"],"class":"WallArcElement","maxangle":"260","minangle":"180","radius":"0.7","segments":10},{"center":["17","25.3"],"class":"WallArcElement","maxangle":"90","minangle":"0","radius":"1.7","segments":12},{"center":["10","23"],"class":"WallArcElement","color":[255,0,0],"friction":"0","inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"200","minangle":"180","segments":30,"xradius":"9.9","yradius":"13"},{"center":["10","23"],"class":"WallArcElement","color":[255,0,0],"friction":"0","inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"205","minangle":"180","segments":60,"xradius":"8.3","yradius":"9"},{"ballLayer":0,"ballLayerFrom":2,"class":"SensorElement","rect":[16.684277,15.732239,17.660296,18.160115]},{"ballLayer":1,"ballLayerFrom":0,"class":"SensorElement","rect":[0.26181,21.325279,1.621587,22.635983]},{"center":[10,23],"class":"WallArcElement","color":[255,0,0],"friction":"0","inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"180","minangle":"90","segments":60,"xradius":"8.3","yradius":"5.5"},{"center":["10","23"],"class":"WallArcElement","color":[255,0,0],"friction":"0","inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"180","minangle":"90","segments":30,"xradius":"9.9","yradius":"6.9"},{"center":[10,23],"class":"WallArcElement","color":[255,0,0],"friction":"0.1","inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"90","minangle":"0","segments":60,"xradius":"6.8","yradius":"5.5"},{"center":["10","23"],"class":"WallArcElement","color":[255,0,0],"friction":"0.1","inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"90","minangle":"0","segments":30,"xradius":"8.1","yradius":"6.9"},{"center":["17.45","23"],"class":"WallArcElement","color":[255,0,0],"friction":"1","id":"RampEndCap_Top","inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"360","minangle":"180","radius":"0.65","segments":12},{"center":["13","21.5"],"class":"WallArcElement","color":[255,255,0],"friction":"0","inactiveLayerColor":[255,255,0,64],"layer":2,"maxangle":"90","minangle":"-51","segments":32,"xradius":"6.8","yradius":"8.3"},{"ballLayerFrom":1,"class":"SensorElement","id":"RampDropSensor1","rect":[16.963751,22.510596,17.924561,23.451289]},{"center":["16.2","9.8"],"class":"WallArcElement","maxangle":"60","minangle":"0","xradius":"2.5","yradius":"3"},{"center":["13","21.5"],"class":"WallArcElement","color":[255,255,0],"friction":"0","inactiveLayerColor":[255,255,0,64],"layer":2,"maxangle":"0","minangle":"-40","segments":30,"xradius":"5.3","yradius":"5."},{"ballLayer":2,"ballLayerFrom":0,"class":"SensorElement","rect":[17.731879,17.088532,18.660296,19.183195]},{"ballLayer":0,"ballLayerFrom":1,"class":"SensorElement","rect":[0.619005,19.040209,1.999639,20.301839]},{"center":["13","25.5"],"class":"WallArcElement","color":[255,255,0],"friction":"0","inactiveLayerColor":[255,255,0,64],"layer":2,"maxangle":"206","minangle":"90","segments":20,"xradius":"4.1","yradius":"4.3"},{"center":["13","25.5"],"class":"WallArcElement","color":[255,255,0],"friction":"0","inactiveLayerColor":[255,255,0,64],"layer":2,"maxangle":"206","minangle":"90","segments":20,"xradius":"2.8","yradius":"2.8"},{"class":"WallPathElement","color":[255,255,0],"friction":"0","inactiveLayerColor":[255,255,0,64],"layer":2,"positions":[["9.32","23.5929"],["15.95","10.7263","0.7275"],["15.95","8.5"]]},{"class":"WallPathElement","color":[255,255,0],"friction":"0","inactiveLayerColor":[255,255,0,64],"layer":2,"positions":[["10.49","24.25"],["17.25","11.2331","0.7325"],["17.25","8.5"]]},{"center":["17.45","23"],"class":"WallArcElement","color":[255,0,0],"ignoreBall":true,"inactiveLayerColor":[255,0,0,64],"layer":1,"maxangle":"180","minangle":"0","radius":"0.65","segments":12},{"center":["13","21.5"],"class":"WallArcElement","color":[255,255,0],"friction":"0","inactiveLayerColor":[255,255,0,64],"layer":2,"maxangle":"90","minangle":"0","segments":30,"xradius":"5.3","yradius":"6.8"},{"class":"WallElement","position":["17.45","12.4","17.28","15.05"]},{"center":["13","21.5"],"class":"WallArcElement","friction":"0","maxangle":"-34","minangle":"-51","segments":32,"xradius":"6.8","yradius":"8.3"},{"ballLayer":2,"ballLayerFrom":0,"class":"SensorElement","rect":[17.732059,16.374324,18.303462,17.088532]},{"center":["13","21.5"],"class":"WallArcElement","friction":"0","maxangle":"6","minangle":"-40","segments":30,"xradius":"5.3","yradius":"5."},{"class":"WallPathElement","friction":"0","positions":[["8.2","23.15"],["4.1","24.9"]]},{"class":"WallElement","friction":"0.2","position":["0.1","23","1.7","23"]},{"class":"WallPathElement","positions":[["3.95","20.175"],["7.6","21.65"],["6.1","22.65"]]},{"ballLayerFrom":1,"class":"SensorElement","id":"LeftRampSensor_Trigger","rect":[10.804749,28.532255,11.93046,29.733051]},{"ballLayerFrom":2,"class":"SensorElement","id":"RightRampSensor_Trigger","rect":["11.1913","28.267","12.3921","29.4427"]},{"center":["16.6","8.5"],"class":"WallArcElement","color":[255,255,0],"ignoreBall":true,"inactiveLayerColor":[255,255,0,64],"layer":2,"maxangle":"180","minangle":"0","radius":"0.65","segments":12},{"center":["16.6","8.5"],"class":"WallArcElement","color":[255,255,0],"friction":"1","id":"RampEndCap_Right","inactiveLayerColor":[255,255,0,64],"layer":2,"maxangle":"360","minangle":"180","radius":"0.65","segments":12},{"center":["10","23"],"class":"WallArcElement","friction":"0","maxangle":"205","minangle":"180","segments":60,"xradius":"6.7","yradius":"6.7"},{"center":["10","23"],"class":"WallArcElement","friction":"0","maxangle":"180","minangle":"152","segments":60,"xradius":"6.7","yradius":"4"},{"class":"SpinnerElement","color":[255,255,255],"position":[2.85254,20.666035],"radius":"0.5","score":100},{"center":["10","23"],"class":"WallArcElement","friction":"0","maxangle":"180","minangle":"90","segments":60,"xradius":"8.3","yradius":"5.5"},{"class":"WallElement","color":[0,255,255],"friction":"0","inactiveLayerColor":[0,255,255,64],"layer":3,"position":["8.2","23.15","6.85","23.72"]},{"class":"WallElement","color":[0,255,255],"friction":"0","inactiveLayerColor":[0,255,255,64],"layer":3,"position":["7.6","21.65","6.1","22.65"]},{"center":["2.2","8.5"],"class":"WallArcElement","color":[0,255,255],"friction":"1","id":"RampEndCap_Left","inactiveLayerColor":[0,255,255,64],"layer":3,"maxangle":"360","minangle":"180","radius":"0.65","segments":12},{"ballLayer":0,"ballLayerFrom":3,"class":"SensorElement","rect":[6.934047,21.9822,7.908987,23.331666]},{"ballLayer":3,"ballLayerFrom":0,"class":"SensorElement","rect":[5.82131,22.489943,6.846907,23.941024]},{"center":["2.2","8.5"],"class":"WallArcElement","color":[0,255,255],"ignoreBall":true,"inactiveLayerColor":[0,255,255,64],"layer":3,"maxangle":"180","minangle":"0","radius":"0.65","segments":12},{"class":"BumperElement","color":[220,60,60],"kick":"1.0","outerColor":[220,60,60,128],"outerRadius":"0.7","position":[7.46468,26.356512],"radius":"0.5","score":250},{"class":"BumperElement","color":[70,100,230],"kick":"1.0","outerColor":[70,100,230,128],"outerRadius":"0.7","position":[10.232892,27.084989],"radius":"0.5","score":250},{"class":"BumperElement","color":[60,220,60],"kick":"1.0","outerColor":[60,220,60,128],"outerRadius":"0.7","position":["9.8","24.6"],"radius":"0.5","score":250},{"center":["7.6","25.25"],"class":"WallArcElement","color":[0,255,255],"friction":"0","inactiveLayerColor":[0,255,255,64],"layer":3,"maxangle":"240","minangle":"0","radius":"3","segments":32},{"center":["7.6","25.25"],"class":"WallArcElement","color":[0,255,255],"friction":"0","inactiveLayerColor":[0,255,255,64],"layer":3,"maxangle":"245","minangle":"0","radius":"1.7","segments":32},{"class":"WallPathElement","color":[0,255,255],"friction":"0","inactiveLayerColor":[0,255,255,64],"layer":3,"positions":[["9.3","25.25"],["9.3","22.022","0.9839"],["1.55","11.4781","0.9839"],["1.55","8.5"]]},{"class":"WallPathElement","color":[0,255,255],"friction":"0","inactiveLayerColor":[0,255,255,64],"layer":3,"positions":[["10.6","25.25"],["10.6","21.5198","0.9839"],["2.85","10.9759","0.9839"],["2.85","8.5"]]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.2","gapFromWall":"-0.2","id":"LeftCycleTargets","numTargets":4,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.25","targetWidth":"0.7","wallEnd":["7.6","21.65"],"wallStart":["3.95","20.175"]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.2","gapFromWall":"0.2","id":"RightCycleTargets","numTargets":4,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.15","targetWidth":"0.7","wallEnd":["12.7","22.3"],"wallStart":["15.95","21.3"]},{"class":"WallElement","color":[255,255,255,128],"ignoreBall":true,"position":[2.09919,20.404858,3.605263,20.947368]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.2","gapFromWall":"-0.2","id":"DropTargetLeftSave","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.2","targetWidth":"0.75","wallEnd":["1.9","15.52"],"wallStart":["1.35","12.4"]},{"class":"DropTargetGroupElement","gapBetweenTargets":"0.15","gapFromWall":"0.2","id":"DropTargetRightSave","numTargets":3,"positions":[],"reset":"2","score":500,"startDistanceAlongWall":"0.15","targetWidth":"0.65","wallEnd":["17.28","15.05"],"wallStart":["17.45","12.4"]},{"ballLayerFrom":3,"class":"SensorElement","id":"CenterRampSensor_Trigger","rect":[8.098272,26.817681,9.1754,27.921311]},{"center":["10","23"],"class":"WallArcElement","friction":"0.1","maxangle":"90","minangle":"66","segments":60,"xradius":"6.8","yradius":"5.5"},{"ballLayerFrom":1,"class":"SensorElement","id":"LeftRampSensor_Enter","rect":[7.806774,28.493794,8.932485,29.69459]},{"ballLayerFrom":3,"class":"SensorElement","id":"CenterRampSensor_Enter","rect":[6.047632,26.803483,7.124832,27.907183]},{"ballLayerFrom":2,"class":"SensorElement","id":"RightRampSensor_Enter","rect":["13.9018","28.2528","15.1026","29.4285"]}],"gravity":4,"height":30,"launchDeadZone":["18.8","0","20","1.4"],"launchPosition":[19.3,3],"launchVelocity":["0","16"],"launchVelocityRandomDelta":["0","0.6"],"name":"Royal Flush","numballs":3,"targetTimeRatio":2.3,"version":1,"width":20}};
const conv=v=>Array.isArray(v)?new $ArrayList(v.map(conv)):v&&typeof v==='object'?(()=>{const m=new $HashMap();for(const k in v)m.put(k,conv(v[k]));return m})():v;
return{TABLES,Field,Ball,FlipperElement,BumperElement,DropTargetGroupElement,RolloverGroupElement,WallElement,SpinnerElement,SensorElement,FORMES:[Shape$Line,Shape$Arc,Shape$Circle],
 creer(n,dire,son,temps){const f=new Field().$c$3(temps||(()=>Date.now()),(k,p)=>dire(k,p||[]),son);f.resetForLayoutMap$1(conv(TABLES[n]));return f}};

})();
