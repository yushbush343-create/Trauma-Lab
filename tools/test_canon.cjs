const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const NAMES=['Amaterasu','Wind Style: Rasen-Shuriken','Chidori','Sand Coffin','Planetary Devastation','Gum-Gum Gatling','Shambles','Slave Arrow','Destructo Disc','Special Beam Cannon','Spirit Bomb','Hollow Purple','Dismantle','Malevolent Shrine','Unlimited Void','Star Finger','Emerald Splash','Ice Ball','Bloodbending','Force Lightning','Acid Spit'];
function world({reject=false,surface=false}={}){
 const window={},LIST=[],FX=[],actions=[],messages=[];
 const dummy={bd:{},seg:{kind:'chest'},x:0,y:-110,t:.5},prop={prop:{},x:54,y:-110},subjects=[dummy];
 let step,draw;
 const numeric=(...xs)=>xs.forEach(n=>{if(typeof n==='number')assert.ok(Number.isFinite(n));});
 let draws=0;const gradient={addColorStop(){}};
 const ctx=new Proxy({}, {get(_,p){return (...a)=>{numeric(...a);if(p==='stroke'||p==='fill'||p==='ellipse'||p==='fillText')draws++;if(p==='createRadialGradient'||p==='createLinearGradient')return gradient;};},set(){return true;}});
 vm.runInNewContext(read('tools/blcanonfx.js'),{window});
 vm.runInNewContext(read('tools/blcanon.js'),{window});
 window.BL_INSTALL_CANON({
  LIST,mkFx(s,d){step=s;draw=d;return FX;},
  targets(x,y,r){return subjects.filter(o=>!o.removed&&Math.hypot(x-o.x,y-o.y)<=r);},
  findPick(x){return x<26?dummy:prop;},pose:o=>o.removed?null:o,
  action(o,k,n,fx){actions.push([k,n,fx.key]);return !reject;},
  swap(a,b){if(a===b)return false;actions.push(['swap']);return true;},
  gravity(){actions.push(['gravity']);},corrodeWorld(){actions.push(['acid-surface']);return surface;},report:m=>messages.push(m),sound(){},floor:()=>0
 });
 return {LIST,FX,actions,messages,subjects,draws:()=>draws,advance(n){for(let j=0;j<n;j++){for(let i=FX.length-1;i>=0;i--){const q=FX[i];q.age+=.025;if(step(q,.025)===true||q.age>q.dur)FX.splice(i,1);}for(const q of FX)draw(ctx,q);}}};
}
test('lists all 21 real names and keeps their IDs separate',()=>{const w=world();assert.deepEqual(w.LIST.map(a=>a.n),NAMES);assert.ok(w.LIST.every(a=>a.id.startsWith('canon_')&&a.icon&&a.desc&&a.hint));});
test('all 21 cast, paint a recognizable effect, and run a native operation',()=>{
 for(let i=0;i<NAMES.length;i++){const w=world(),p=w.LIST[i];p.cast(0,-110);if(p.n==='Shambles')p.cast(54,-110);
  w.advance(85);assert.ok(w.actions.length>0,p.n+' mechanically works');assert.ok(w.draws()>45,p.n+' draws');}
});
test('Amaterasu persists, the shrine repeatedly cuts, and Shambles requires two picks',()=>{
 const a=world();a.LIST[0].cast(0,-110);a.advance(360);assert.ok(a.FX.some(q=>q.key==='amaterasu'));assert.ok(a.actions.filter(q=>q[0]==='blackfire').length>9);
 const b=world();b.LIST.find(q=>q.n==='Malevolent Shrine').cast(0,-110);b.advance(165);assert.ok(b.actions.filter(q=>q[0]==='shrine').length>=8);
 const c=world();c.LIST.find(q=>q.n==='Shambles').cast(0,-110);c.advance(30);assert.ok(!c.actions.length);c.LIST.find(q=>q.n==='Shambles').cast(54,-110);c.advance(26);assert.ok(c.actions.some(a=>a[0]==='swap'));
});
test('small cast misses do not injure the dummy and rapid casts stay bounded',()=>{
 const w=world();w.LIST[0].cast(500,-110);w.advance(100);assert.ok(!w.actions.length);
 for(let i=0;i<200;i++)w.LIST[i%20].cast(1+i*4,-110);assert.ok(w.FX.length<=40);
});
test('checked source is present in Android payload',()=>{
 assert.ok(read('app/src/main/assets/index.html').includes('<script id="blCanon">\n'+read('tools/blcanon.js').trimEnd()+'\n</script>'));
});

test('control and domain casts target 14 seconds; acid is a distinct operation',()=>{
 const w=world();
 for(const n of ['Sand Coffin','Slave Arrow','Malevolent Shrine','Unlimited Void','Ice Ball','Bloodbending']){
  w.LIST.find(p=>p.n===n).cast(0,-110);
  const q=w.FX.at(-1);assert.ok(Math.abs(q.dur-q.at-14)<1e-8,n);assert.equal(q.controlSeconds,14,n);
 }
 const a=world();
 a.LIST.find(p=>p.n==='Acid Spit').cast(0,-110);
 a.advance(77);
 assert.ok(a.actions.filter(p=>p[0]==='acid').length>=3);
 assert.ok(a.actions.filter(p=>p[0]==='acid-surface').length>=3);
 assert.ok(a.FX[0].pool&&a.FX[0].pool.y<1);
});

test('extended controls do not secretly re-arm their timers',()=>{
 const w=world();
 for(const n of ['Sand Coffin','Ice Ball','Slave Arrow','Unlimited Void'])w.LIST.find(p=>p.n===n).cast(0,-110);
 w.advance(950);
 for(const k of ['sand','ice','stone','void'])assert.equal(w.actions.filter(p=>p[0]===k).length,1,k);
});

test('missed and rejected extended controls expire without a false hit',()=>{
 const w=world();w.LIST.find(p=>p.n==='Sand Coffin').cast(500,-110);w.advance(80);assert.equal(w.FX.length,0);
 const a=world({reject:true});a.LIST.find(p=>p.n==='Ice Ball').cast(0,-110);a.advance(32);assert.ok(!a.FX[0]?.hit);a.advance(48);assert.equal(a.FX.length,0);
});
test('acid draws each confirmed live contact and surface-only acid does not create body marks',()=>{
 const a=world();const second={bd:{},seg:{kind:'chest'},x:10,y:-110};a.subjects.push(second);
 a.LIST.find(p=>p.n==='Acid Spit').cast(0,-110);a.advance(40);
 assert.equal(a.FX[0].contacts.length,2);second.x=80;a.advance(4);assert.ok(a.FX[0].contacts.some(p=>p.x===80));second.removed=true;a.advance(4);assert.equal(a.FX[0].contacts.length,1);
 const b=world({reject:true,surface:true});b.LIST.find(p=>p.n==='Acid Spit').cast(0,-110);b.advance(40);assert.ok(b.FX[0].landed);assert.equal(b.FX[0].contacts.length,0);assert.ok(!b.FX[0].track);
});
test('domain drops departed targets from active contact list',()=>{
 const a=world();a.LIST.find(p=>p.n==='Malevolent Shrine').cast(0,-110);a.advance(40);const n=a.actions.length;
 a.subjects[0].x=500;a.advance(40);assert.equal(a.actions.length,n);assert.equal(a.FX[0].locked.length,0);
});

test('native environment effects distinguish gravity, radial blasts, and horizontal sweeps',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const apply=window.BL_CANON_WORLD,p=(x,y)=>({x,y,vx:0,vy:0,av:0,R:8});
 const q=(op,age=1)=>({op,x:0,y:-100,at:.5,age,dur:4.2,r:82});
 const a=p(80,-151),f={...p(30,-151),fixed:true},g=q('gravity');
 assert.equal(apply(g,[a,f]),1);assert.ok(a.vx<0&&a.vy!==0);assert.equal(f.vx,0);
 g.age=3.9;apply(g,[a]);assert.ok(a.vy>0);const vy=a.vy;apply(g,[a]);assert.equal(a.vy,vy);
 const left=p(-20,-100),right=p(20,-100),far=p(180,-100),s=q('spirit');
 assert.equal(apply(s,[left,right,far]),2);assert.ok(left.vx<0&&right.vx>0);assert.equal(far.vx,0);
 const v=right.vx;apply(s,[right]);assert.equal(right.vx,v);
 const lane=p(75,-100),outside=p(0,-205);assert.equal(apply(q('purple'),[lane,outside]),1);assert.ok(lane.vx>0);assert.equal(outside.vx,0);
 const many=Array.from({length:35},(_,i)=>p(i-17,-100)),m=q('spirit');assert.equal(apply(m,many),35);assert.ok(m.worldMarks.length<=12);
});
test('environment-only impact does not require an anatomical target',()=>{
 const window={},LIST=[],FX=[];let step,calls=0;
 vm.runInNewContext(read('tools/blcanon.js'),{window});
 window.BL_INSTALL_CANON({LIST,mkFx(s){step=s;return FX},targets:()=>[],pose:o=>o,action:()=>false,gravity(){},
 worldImpact(q){calls++;return window.BL_CANON_WORLD(q,[{x:10,y:-100,R:8}]);},report(){},sound(){},floor:()=>0});
 LIST.find(p=>p.id==='canon_spirit_bomb').cast(0,-100);
 for(let i=0;i<80;i++){const q=FX[0];q.age+=.025;step(q,.025);}
 assert.equal(calls,1);assert.ok(FX[0].worldContact);assert.equal(FX[0].worldMarks.length,1);assert.ok(!FX[0].landed);
});

test('direct control clocks start at a confirmed late hit, and recast refreshes',()=>{
 const w=world(),p=w.LIST.find(p=>p.n==='Sand Coffin'),o=w.subjects[0];
 o.x=500;p.cast(0,-110);w.advance(20);o.x=0;w.advance(7);
 const q=w.FX[0];assert.ok(q.landed);assert.ok(q.firstHit>q.at);assert.ok(Math.abs(q.dur-q.firstHit-14)<1e-8);
 w.advance(100);p.cast(0,-110);w.advance(30);assert.equal(w.FX.filter(q=>q.landed&&!q.superseded).length,1);
 o.removed=true;w.advance(2);assert.equal(w.FX.length,0);
});
test('Unlimited Void releases departing targets and admits re-entry until field expiry',()=>{
 const w=world();w.LIST.find(p=>p.n==='Unlimited Void').cast(0,-110);w.advance(40);
 const q=w.FX[0];assert.equal(q.controlled.size,1);
 w.subjects[0].x=500;w.advance(20);assert.equal(q.controlled.size,0);
 w.subjects[0].x=0;w.advance(20);assert.equal(w.actions.filter(a=>a[0]==='void').length,2);
 w.advance(600);assert.equal(w.FX.length,0);
});

test('prop structural health is material-specific, cumulative and independent of dummy contact',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const p=(type,x=12,y=-80)=>({type,x,y,R:8,hp:100,vx:0,vy:0,av:0});
 const q=(op,age=1)=>({op,x:0,y:-80,at:.5,age,dur:4.2,r:82});
 const damage=(q,p,s)=>{const r=window.BL_CANON_PROP_DAMAGE(p,q.op,s);if(r?.broken)p.dead=true;return r};
 const glass=p('beaker'),wood=p('crate'),steel=p('cabinet');
 window.BL_CANON_WORLD(q('spirit'),[glass,wood,steel],damage);
 assert.ok(glass.dead);assert.ok(wood.hp<100&&!wood.dead);assert.ok(steel.hp>wood.hp);
 window.BL_CANON_WORLD(q('purple'),[wood,steel],damage);assert.ok(wood.dead);assert.ok(steel.hp<100);
 const fixed={...p('crate'),fixed:true},pool=p('pool'),unknown=p('custom'),gas=p('gascyl');
 window.BL_CANON_WORLD(q('purple'),[fixed,pool,unknown,gas],damage);
 assert.ok([fixed,pool,unknown,gas].every(o=>o.hp===100));
 const chair=p('chair',40,-131),g=q('gravity');
 window.BL_CANON_WORLD(g,[chair],damage);assert.equal(chair.hp,100);
 g.age=3.9;window.BL_CANON_WORLD(g,[chair],damage);const hp=chair.hp;assert.ok(hp<100);
 window.BL_CANON_WORLD(g,[chair],damage);assert.equal(chair.hp,hp);
 const acid=p('lowbox');for(let i=0;i<9;i++)assert.equal(window.BL_CANON_PROP_DAMAGE(acid,'acid').amount,11);
 assert.equal(window.BL_CANON_PROP_DAMAGE(acid,'acid').broken,true);
});

test('domain contact visuals track all confirmed occupants every frame and never keep a departed body',()=>{
 for(const name of ['Unlimited Void','Malevolent Shrine']){
  const w=world(),other={bd:{},seg:{kind:'chest'},x:20,y:-110};w.subjects.push(other);
  w.LIST.find(p=>p.n===name).cast(0,-110);w.advance(40);
  const q=w.FX[0];assert.equal(q.domainContacts.length,2,name);
  other.x=40;w.advance(1);assert.ok(q.domainContacts.some(p=>p.x===40),name);
  w.subjects[0].x=500;w.advance(1);assert.equal(q.domainContacts.length,1,name);
  other.removed=true;w.advance(1);assert.equal(q.domainContacts.length,0,name);assert.equal(q.track,null,name);
  assert.ok(q.landed,name+' historical hit retained for reporting');w.advance(600);assert.equal(w.FX.length,0);
  const rejected=world({reject:true});rejected.LIST.find(p=>p.n===name).cast(0,-110);rejected.advance(40);
  assert.equal(rejected.FX[0].domainContacts.length,0,name+' rejected contacts');
 }
});

test('all canon moves have explicit native cadence and per-target budgets; area one-shots do not repeat on the same body',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const profiles=window.BL_CANON_NATIVE;assert.equal(Object.keys(profiles).length,21);
 for(const p of Object.values(profiles)){assert.ok(p.interval>0);assert.ok(p.limit===null||Number.isInteger(p.limit)&&p.limit>0);}
 for(const name of ['Spirit Bomb','Hollow Purple']){
  const w=world(),p=w.LIST.find(p=>p.n===name);p.cast(0,-110);w.advance(46);
  const second={bd:{},seg:{kind:'chest'},x:10,y:-110};w.subjects.push(second);w.advance(50);
  const acts=w.actions.filter(a=>a[2]===p.id.slice(6));assert.equal(acts.length,2,name);assert.ok(acts.every(a=>a[1]===0),name);
 }
});

test('whole-catalog environmental policies are explicit and apply differentiated native prop effects',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const P=window.BL_POWER_WORLD_POLICIES,apply=window.BL_POWER_WORLD,step=window.BL_POWER_SURFACE_STEP;
 assert.equal(Object.keys(P).length,61);
 const prop=(type,x=12,y=-80)=>({type,x,y,R:8,hp:100,vx:0,vy:0,av:0});
 const cast=key=>({key,x:0,y:-80,age:1,at:.5,dur:15});
 const damage=(q,p,s)=>window.BL_CANON_PROP_DAMAGE(p,q.op,s);
 for(const key of Object.keys(P)){
  const q=cast(key),p=prop('crate'),fixed={...prop('cabinet'),fixed:true},far=prop('crate',600,-80),hidden={...prop('crate'),hidden:true};
  let surfaces=0;const hit=apply(q,[p,fixed,far,hidden],damage,()=>surfaces++);
  assert.equal(fixed.hp,100,key);assert.equal(fixed.vx,0,key);assert.equal(far.hp,100,key);assert.equal(far.vx,0,key);assert.equal(hidden.hp,100,key);
  if(!Array.isArray(P[key])){assert.equal(hit,0,key);assert.equal(p.hp,100,key);assert.equal(surfaces,0,key);}
  const before=p.hp;assert.equal(apply(q,[p],damage,()=>{}),0,key+' repeat');assert.equal(p.hp,before,key);
 }
 const wood=prop('crate'),steel=prop('cabinet'),glass=prop('beaker'),records=[];
 apply(cast('meteor_palm'),[wood,steel,glass],damage,r=>records.push(r));
 assert.ok(wood.hp<steel.hp);assert.equal(records.length,3);
 const a=prop('cabinet',48,-80),b=prop('crate',48,-80),mag=[];
 assert.equal(apply(cast('magnet_yoke'),[a,b],damage,r=>mag.push(r)),1);assert.ok(a.vx<0);assert.equal(b.vx,0);assert.equal(mag[0].dur,14);
 const ice=prop('crate'),r=[];apply(cast('glass_dragon'),[ice],damage,s=>r.push(s));ice.vx=100;ice.vy=80;
 assert.equal(step(r[0],.1),false);assert.ok(ice.vx<100&&ice.vy<80);r[0].age=14;assert.equal(step(r[0],.1),true);
 const wet=prop('crate'),w=[];apply(cast('bell_of_tides'),[wet],damage,s=>w.push(s));assert.equal(wet.hp,100);assert.equal(w[0].kind,'wet');
 const dead=prop('crate');dead.dead=true;assert.equal(step({...w[0],prop:dead},.1),true);
});

test('native environmental callback runs once per canonical cast independent of a body',()=>{
 const window={},LIST=[],FX=[];let step,count=0;
 vm.runInNewContext(read('tools/blcanon.js'),{window});
 window.BL_INSTALL_CANON({LIST,mkFx(s){step=s;return FX},targets:()=>[],pose:o=>o,action:()=>false,gravity(){},
 environment(q){count++;return window.BL_POWER_WORLD(q,[{type:'crate',x:10,y:-100,R:8,vx:0,vy:0}]);},report(){},sound(){},floor:()=>0});
 LIST.find(p=>p.id==='canon_chidori').cast(0,-100);
 for(let i=0;i<40;i++){const q=FX[0];q.age+=.025;step(q,.025);}
 assert.equal(count,1);assert.ok(FX[0].environmentContact);assert.ok(!FX[0].landed);
});

test('all 61 power stage policies are bounded, and live stages use their own timing without replay',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const schedules=window.BL_POWER_STAGES,policies=window.BL_POWER_WORLD_POLICIES;
 assert.equal(Object.keys(schedules).length,61);
 for(const [key,seq] of Object.entries(schedules)){
  assert.equal(seq.length>0,Array.isArray(policies[key]),key);
  if(seq.length){assert.ok(Math.abs(seq.reduce((s,v)=>s+v[1],0)-1)<1e-8,key);assert.ok(seq.every((v,i)=>v[0]>=0&&v[1]>0&&(!i||v[0]>seq[i-1][0])),key);}
 }
 const q={key:'bell_of_tides',x:0,y:-80,name:'Bell',age:0,at:0},p={type:'crate',x:12,y:-80,R:8,vx:0,vy:0},coats=[];
 const tick=t=>window.BL_POWER_WORLD_ADVANCE(q,t,[p],null,r=>coats.push(r));
 assert.equal(tick(-.1),0);assert.equal(tick(0),1);const forward=p.vx;assert.ok(forward>0);assert.equal(tick(.1),0);
 assert.equal(tick(.24),1);assert.ok(p.vx<forward);assert.equal(coats.length,1);assert.equal(tick(10),0);
 const b={key:'malevolent_shrine',x:0,y:-80},prop={type:'cabinet',x:0,y:-80,R:8,vx:0,vy:0};
 let hits=0;const step=t=>window.BL_POWER_WORLD_ADVANCE(b,t,[prop],()=>hits++);
 step(0);assert.equal(hits,1);step(13.1);assert.equal(hits,14);step(14);assert.equal(hits,14);
});

test('surface combinations produce native reactions with bounded records and material-local state',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const add=window.BL_POWER_SURFACE_ADD,step=window.BL_POWER_SURFACE_STEP;
 const a={type:'crate',x:0,y:-20,vx:0,vy:0},b={type:'cabinet',x:0,y:-20,vx:0,vy:0},list=[];
 const make=(prop,kind,dur=6)=>({prop,kind,dur,age:0,next:.8,x:0,y:-20});
 add(list,make(a,'wet'));add(list,make(b,'wet'));add(list,make(a,'hot'));
 assert.ok(!list.some(q=>q.prop===a&&q.kind==='wet'));assert.ok(list.some(q=>q.prop===a&&q.kind==='steam'));assert.ok(list.some(q=>q.prop===b&&q.kind==='wet'));
 add(list,make(b,'charged'));const charge=list.find(q=>q.prop===b&&q.kind==='conductive');assert.ok(charge);
 let damage=0;charge.age=.24;step(charge,.025,()=>damage++);step(charge,.025,()=>damage++);assert.equal(damage,1);
 add(list,make(a,'frozen',14));add(list,make(a,'hot'));assert.ok(list.some(q=>q.prop===a&&q.kind==='thaw'));assert.ok(list.some(q=>q.prop===a&&q.kind==='wet'));assert.ok(!list.some(q=>q.prop===a&&q.kind==='frozen'));
 add(list,make(a,'frozen',14));assert.ok(list.some(q=>q.prop===a&&q.kind==='rime'));assert.ok(!list.some(q=>q.prop===a&&q.kind==='wet'));
 const frost=list.find(q=>q.prop===a&&q.kind==='frozen');assert.equal(frost.dur,14);
 for(let i=0;i<90;i++)add(list,make({x:0,y:0},'steam',1),16);assert.ok(list.length<=16);
});

test('confirmed native contacts create independent recovery records without extending the control clock',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const add=window.BL_CANON_RECOVERY_ADD,point=window.BL_CANON_RECOVERY_POINT,list=[],a={bd:{},x:0,y:-90},b={bd:{},x:10,y:-90};
 const cast={key:'sand_coffin',op:'sand',age:.5,dur:14.5,controlSeconds:14};
 const r=add(list,cast,a,1.5);assert.equal(r.delay,14);assert.equal(cast.dur,14.5);
 assert.equal(add(list,cast,a,1.5),r);assert.ok(add(list,cast,b,1.5)!==r);assert.equal(list.length,2);
 a.x=80;assert.equal(point(r,o=>o).x,80);assert.equal(point(r,()=>null),null);
 cast.superseded=true;assert.equal(point(r,o=>o),null);
 const q={key:'unlimited_void',op:'void',age:3,dur:14.6,x:0,y:-90,r:100};
 const v=add(list,q,a,1.5);assert.ok(Math.abs(v.delay-11.6)<1e-8);a.x=500;assert.equal(point(v,o=>o),null);
 q.age=q.dur;q.cancelled=true;a.x=30;assert.ok(point(v,o=>o));
 for(let i=0;i<100;i++)add(list,{key:'chidori',op:'chidori',age:0},{bd:{}},1.6,8);
 assert.equal(list.length,8);
});
test('recovery callback fires only for confirmed native hits, including both swap endpoints',()=>{
 for(const rejected of [true,false]){
  const window={},LIST=[],FX=[],events=[];let step;
  const a={bd:{},seg:{},x:0,y:-90},b={prop:{},x:40,y:-90};
  vm.runInNewContext(read('tools/blcanon.js'),{window});
  window.BL_INSTALL_CANON({LIST,mkFx(s){step=s;return FX},targets:()=>[a],pose:o=>o,findPick:x=>x<20?a:b,swap:()=>!rejected,action:()=>!rejected,afterContact:(q,o)=>events.push([q.key,o]),report(){},sound(){},floor:()=>0});
  LIST.find(p=>p.id==='canon_chidori').cast(0,-90);for(let i=0;i<30;i++){FX[0].age+=.025;step(FX[0],.025);}
  assert.equal(events.length,rejected?0:1);
  LIST.find(p=>p.id==='canon_shambles').cast(0,-90);LIST.find(p=>p.id==='canon_shambles').cast(40,-90);
  assert.equal(events.length,rejected?0:3);
 }
});

test('61 native feedback profiles are bounded and contact-local',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const f=window.BL_POWER_FEEDBACK,add=window.BL_POWER_FEEDBACK_ADD,draw=window.BL_POWER_FEEDBACK_DRAW;
 assert.equal(Object.keys(f).length,61);
 for(const [key,p] of Object.entries(f)){
  const records=[],o={bd:{},x:12,y:-90},r=add(records,key,o,o,0);
  assert.ok(r,key);assert.equal(add(records,key,o,o,p[3]*.5),null,key);
  const other={bd:{},x:20,y:-90};assert.ok(add(records,key,other,other,p[3]*.5),key);
  r.age=.08;let depth=0,n=0;const c=new Proxy({},{get(_,prop){return (...xs)=>{if(prop==='save')depth++;if(prop==='restore')depth--;for(const v of xs)if(typeof v==='number')assert.ok(Number.isFinite(v),key);n++;};},set(){return true;}});
  assert.equal(draw(c,r,false),true);assert.ok(n>4&&n<100);assert.equal(depth,0);r.age=r.dur;assert.equal(draw(c,r,false),false);
 }
 for(const key of ['silent_decree','borrowed_name','savepoint','unlimited_void','shambles','sand_coffin','slave_arrow','bloodbending','ice_ball'])assert.equal(f[key][2],0,key);
 const list=[];for(let i=0;i<100;i++)add(list,'chidori',{bd:{}},{x:0,y:0},i,8);assert.equal(list.length,8);
});
test('native feedback callback fires for all accepted barrage strikes and never on rejection',()=>{
 for(const reject of [false,true]){
  const window={},LIST=[],FX=[],hits=[];let step;const a={bd:{},seg:{},x:0,y:-110};
  vm.runInNewContext(read('tools/blcanon.js'),{window});
  window.BL_INSTALL_CANON({LIST,mkFx(s){step=s;return FX},targets:()=>[a],pose:o=>o,action:()=>!reject,impactFeedback:(q,o,p,tick)=>hits.push(tick),report(){},sound(){},floor:()=>0});
  LIST.find(p=>p.id==='canon_gum_gum_gatling').cast(0,-110);
  for(let i=0;i<70;i++){FX[0].age+=.025;step(FX[0],.025);}
  assert.equal(hits.length,reject?0:12);assert.ok(hits.every((v,i)=>v===i));
 }
});

test('61 secondary policies are explicit, nonstacking and affect real simulated body state',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const P=window.BL_POWER_SECONDARY,add=window.BL_POWER_SECONDARY_ADD,step=window.BL_POWER_SECONDARY_STEP;
 assert.equal(Object.keys(P).length,61);
 for(const [key,v] of Object.entries(P)){
  const list=[],o={bd:{},seg:{}},q=add(list,key,o);
  if(!v){assert.equal(q,null,key);continue;}
  assert.ok(q&&q.dur>0&&q.dur<=5.5,key);
  const other={bd:{},seg:{}};
  assert.equal(add(list,key,o),q,key);assert.equal(list.length,1);
  assert.ok(add(list,key,other)!==q);assert.equal(list.length,2);
  const body={V:{pain:0,rise:1,fear:0,flinch:0},points:[{x:0,y:-6,px:-1,py:-6},{x:8,y:-10,px:7,py:-9}],local:[0],feet:[0],motor:()=>{}};
  q.age=.12;assert.equal(step(q,body,1,.025),false);
  assert.ok(body.V.pain>0||body.V.rise<1||body.V.flinch>0||body.points[0].px!==-1||body.points[0].py!==-6,key);
  const before=JSON.stringify(body);q.age=q.dur;assert.equal(step(q,body,2,.025),true);assert.equal(JSON.stringify(body),before,key);
 }
 for(const key of ['silent_decree','borrowed_name','savepoint','comic_mute','force_brake','sand_coffin','slave_arrow','unlimited_void','ice_ball','bloodbending','acid_spit','shambles'])assert.equal(P[key],null,key);
 const list=[],o={bd:{},seg:{}},s=add(list,'chidori',o),b={V:{rise:1,pain:0},points:[{x:0,y:-8,px:0,py:-8}],local:[0],feet:[],motor:()=>{}};
 s.age=.1;step(s,b,1,.025);const first=JSON.stringify(b);step(s,b,1.01,.025);assert.equal(JSON.stringify(b),first);
 const cap=[];for(let i=0;i<80;i++)add(cap,'meteor_palm',{bd:{},seg:{}},8);assert.equal(cap.length,8);
});
test('secondary callback fires once per accepted native body contact, not rejected hits or repeated ticks',()=>{
 for(const reject of [false,true]){
  const window={},LIST=[],FX=[],calls=[];let step;
  const a={bd:{},seg:{},x:0,y:-110};vm.runInNewContext(read('tools/blcanon.js'),{window});
  window.BL_INSTALL_CANON({LIST,mkFx(s){step=s;return FX},targets:()=>[a],pose:o=>o,action:()=>!reject,secondaryContact:(q,o)=>calls.push([q.key,o]),report(){},sound(){},floor:()=>0});
  LIST.find(p=>p.id==='canon_gum_gum_gatling').cast(0,-110);for(let i=0;i<70;i++){FX[0].age+=.025;step(FX[0],.025);}
  assert.equal(calls.length,reject?0:1);
 }
});


test('large Hollow Purple keeps its physical core on both graphics quality modes and matches the world-space corridor',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});vm.runInNewContext(read('tools/blcanonfx.js'),{window});
 const radii=[],gradient={addColorStop(){}};const ctx=new Proxy({}, {get(_,k){return (...args)=>{if(k==='ellipse')radii.push(args[2]);if(k==='createRadialGradient'||k==='createLinearGradient')return gradient;};},set(){return true;}});
 for(const lite of [false,true]){radii.length=0;window.BL_CANON_FX.draw(ctx,{key:'hollow_purple',x:0,y:-100,age:.66,at:.66,dur:1.88,lite});assert.ok(Math.max(...radii)>=74);}
 const p=(x,y)=>({x,y,R:8,vx:0,vy:0});const near=p(115,-155),above=p(0,-205),beyond=p(245,-100);window.BL_CANON_WORLD({op:'purple',x:0,y:-100,age:.66,r:76},[near,above,beyond]);assert.ok(near.vx>0);assert.equal(above.vx,0);assert.equal(beyond.vx,0);
 const w=world();w.subjects[0].x=115;w.subjects[0].y=-155;w.subjects.push({bd:{},seg:{},x:0,y:-205});w.LIST.find(p=>p.id==='canon_hollow_purple').cast(0,-100);w.advance(60);assert.equal(w.actions.filter(a=>a[0]==='purple').length,1);
});

test('Shambles sends the actual swap limit to the renderer and accepts its boundary',()=>{
 const w=world(),p=w.LIST.find(p=>p.n==='Shambles');
 p.cast(0,-110);assert.equal(w.FX[0].r,112);
 p.cast(112.01,-110);assert.equal(w.actions.length,0);
 p.cast(112,-110);assert.deepEqual(w.actions,[['swap']]);
});

test('source-specific recovery responses have distinct real state outcomes and expire cleanly',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const P=window.BL_POWER_SECONDARY,A=window.BL_POWER_SECONDARY_ADD,S=window.BL_POWER_SECONDARY_STEP;
 const pairs={meteor_palm:'jetBurn',eight_gates:'gateExhaustion',folding_sky:'spatialCrush',shadow_relay:'cloneStagger',ember_forms:'flameTrail',panel_break:'crescentShear',roulette_mark:'blastRebound',mirror_hall:'mirrorDisorientation',kaiju_crown:'atomicHeat',inversion_lane:'reverseInertia',portal_pinch:'portalVertigo',bell_of_tides:'tidalSlip',rasenshuriken:'windShear',hollow_purple:'voidWake',force_lightning:'arcSpasm'};
 const traces=new Set();
 for(const [key,kind] of Object.entries(pairs)){
  assert.equal(P[key][0],kind,key);
  const o={bd:{},seg:{}},list=[],q=A(list,key,o);
  const motors=[],b={V:{rise:1,pain:0,flinch:0,fear:0},points:[{x:0,y:-10,px:-1,py:-9},{x:8,y:-7,px:7,py:-7}],local:[0,1],feet:[1],motor:(...n)=>motors.push(n)};
  q.age=.12;assert.equal(S(q,b,2,.02),false);
  const now=JSON.stringify([b.V,b.points,motors]);traces.add(now);
  assert.equal(A(list,key,o),q);assert.equal(list.length,1);
  q.age=q.dur;assert.equal(S(q,b,3,.02),true);assert.equal(JSON.stringify([b.V,b.points,motors]),now);
 }
 assert.equal(traces.size,Object.keys(pairs).length);
});

test('all Canon damaging secondary policies are individual and every native response has a visible cue',()=>{
 const window={};vm.runInNewContext(read('tools/blcanon.js'),{window});
 const P=window.BL_POWER_SECONDARY,A=window.BL_POWER_SECONDARY_ADD,S=window.BL_POWER_SECONDARY_STEP;
 const keys=['amaterasu','rasenshuriken','chidori','planetary_devastation','gum_gum_gatling','destructo_disc','special_beam_cannon','spirit_bomb','hollow_purple','dismantle','star_finger','emerald_splash','force_lightning'];
 assert.equal(new Set(keys.map(k=>P[k][0])).size,keys.length);
 const traces=new Set();
 for(const key of keys){
  const o={bd:{},seg:{}},list=[],q=A(list,key,o),motors=[],b={V:{pain:0,rise:1,flinch:0,fear:0},points:[{x:0,y:-10,px:-1,py:-9},{x:8,y:-7,px:7,py:-7}],local:[0,1],feet:[1],motor:(...n)=>motors.push(n)};
  q.age=.12;assert.equal(S(q,b,2,.02),false);traces.add(JSON.stringify([b.V,b.points,motors]));
  const prior=JSON.stringify([b.V,b.points,motors]);q.age=q.dur;assert.equal(S(q,b,3,.02),true);
  assert.equal(JSON.stringify([b.V,b.points,motors]),prior);
 }
 assert.equal(traces.size,keys.length);
 for(const v of Object.values(P))if(v)assert.match(window.BL_POWER_SECONDARY_COLOR(v[0]),/^#[0-9a-f]{6}$/i);
 assert.equal(window.BL_POWER_SECONDARY_COLOR('unknown'),'#d6cbdc');
 assert.ok(read('tools/blpowers.js').includes('window.BL_POWER_SECONDARY_COLOR(q.kind)'));
});
