// Unit contract for Pack 2 effects. Native anatomy/build checks are separate.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const window = {};
vm.runInNewContext(fs.readFileSync(__dirname+'/blsignatures.js','utf8'),{window});
const signatures=window.BL_SIGNATURES, {data,draw,hit}=signatures;
assert.equal(Object.keys(data).length,40);
assert.equal(new Set(Object.values(data).map(d=>d.material)).size,40);
const expected={
  atomic:['scorch','cauterize','release'],metal:['pull','metalClamp','bruise'],
  wing:['lift','airSlam'],brass:['rewind','timeEcho'],thread:['pull','threadBind'],
  frost:['shardWounds','break','freeze','frostbite']
};
const sustained={transmute_grid:14,silent_decree:14,force_brake:14,magnet_yoke:14,borrowed_name:14,clockwork_hour:14,bargain_thread:14,glass_dragon:14};
let strokes=0,depth=0;
const points=[],gradient={addColorStop(){}};
const ctx={
  save(){depth++},restore(){depth--},createLinearGradient(...nums){check(nums);return gradient;},
  beginPath(){},closePath(){},stroke(){strokes++},fill(){strokes++},
  moveTo(...nums){check(nums);points.push(nums)},lineTo(...nums){check(nums)},
  ellipse(...nums){check(nums)},fillRect(...nums){check(nums);strokes++},
  fillText(str,...nums){check(nums);strokes++},scale(...nums){check(nums)},translate(...nums){check(nums)},rotate(...nums){check(nums)}
};
function check(nums){assert.ok(nums.every(Number.isFinite));}
for(const [key,d] of Object.entries(data)){
  const body={},seg={},o={bd:body,seg,x:111,y:-113};
  const k={}, ops=[];
  assert.equal(d.duration,sustained[key]||0,key);
  assert.equal(d.extended,Boolean(sustained[key]),key);
  assert.ok(d.aftermath>=1.4&&d.aftermath<=7.2,key);
  assert.ok(d.ref.includes(':')&&d.effect.length>20,key);
  if(expected[d.material])assert.deepEqual(Array.from(d.ops,([mode])=>mode),expected[d.material],key);
  assert.equal(hit({damage(){return false}},key,k,o),false,key);
  assert.equal(k.hit,undefined,'failed hits cannot draw wounds');
  assert.ok(hit({damage(target,mode,value,state){assert.equal(target,o);assert.equal(state,k);assert.ok(value>0);ops.push(mode);return true}},key,k,o));
  assert.equal(k.signatureTarget,o);
  assert.equal(ops.length,d.ops.length);
  assert.equal(hit({damage(){assert.fail('duplicate hit')}} ,key,k,{bd:body,seg:{},x:0,y:0}),false);
  assert.ok(hit({damage(){return true}},key,k,{bd:{},seg,x:0,y:0}));
  let before=strokes;
  draw(ctx,key,{x:95,y:-93,age:.39,contact:.43});
  assert.ok(strokes>before,'authored windup: '+key);
  before=strokes;
  draw(ctx,key,{x:95,y:-93,age:.58,contact:.43,hit:o,target:o});
  assert.ok(strokes>before,'contact frame: '+key);
  before=strokes;
  draw(ctx,key,{x:95,y:-93,age:5,contact:.43});
  assert.equal(strokes,before,'no status visuals on a whiff: '+key);
  if(d.duration){
    before=strokes;points.length=0;
    draw(ctx,key,{x:95,y:-93,age:d.duration-.10,contact:.43,hit:o,target:{x:290,y:-392}});
    assert.ok(strokes>before,'status still visible near 14-second expiry: '+key);
    assert.ok(points.some(([x,y])=>Math.abs(x-290)<70&&Math.abs(y+392)<75),'follow target: '+key);
  }
  before=strokes;
  draw(ctx,key,{x:95,y:-93,age:d.duration+d.aftermath+2,contact:.43,hit:o});
  assert.equal(strokes,before,'effect expires: '+key);
  assert.equal(depth,0,'canvas save/restore: '+key);
}
console.log('40 Pack 2 moves: unique materials, confirmed contact, finite Canvas, 8 sustained states, 6 native-op contracts');

{
 const a={bd:{},seg:{},x:120,y:-100},b={bd:{},seg:{},x:250,y:-100},k={contact:.4},api={damage:()=>true};
 assert.ok(hit(api,'silent_decree',k,a,.4));assert.ok(hit(api,'silent_decree',k,b,3));
 assert.equal(k.signatureContacts.size,2);
 assert.equal(k.signatureContacts.get(a.bd).hit.age,.4);assert.equal(k.signatureContacts.get(b.bd).hit.age,3);
 const contacts=Array.from(k.signatureContacts.values());points.length=0;
 draw(ctx,'silent_decree',{x:0,y:-100,age:13,contact:.4,contacts});
 assert.ok(points.some(([x])=>Math.abs(x-120)<45)&&points.some(([x])=>Math.abs(x-250)<45),'both contacts persist');
 points.length=0;draw(ctx,'silent_decree',{x:0,y:-100,age:16,contact:.4,contacts});
 assert.ok(!points.some(([x])=>Math.abs(x-120)<45)&&points.some(([x])=>Math.abs(x-250)<45),'independent contact expiry');
 points.length=0;draw(ctx,'silent_decree',{x:0,y:-100,age:13,contact:.4,contacts:[contacts[0]]});
 assert.ok(!points.some(([x])=>Math.abs(x-250)<45),'removed target not drawn');
}

{
 const bd={},seg={},o={bd,seg,x:0,y:-40},p=kind=>({kind,o,age:1,dur:10});
 const wet=p('drenched'),ice=p('frostbite'),hold=p('hold'),other={...p('frostbite'),o:{...o,seg:{}}};
 const a=[wet,ice,hold,other],e=signatures.elementReaction;
 assert.equal(e([],o,'shock').gain,1);
 assert.equal(e(a,o,'shock').kind,'conduct');assert.equal(wet.dur,10);
 assert.equal(e(a,o,'heat').kind,'steam');assert.equal(wet.dur,wet.age);assert.equal(ice.dur,ice.age);
 assert.equal(hold.dur,10);assert.equal(other.dur,10);assert.equal(e(a,o,'heat').kind,null);
 const fresh=p('drenched');assert.equal(e([fresh],o,'cold').kind,'rime');assert.equal(fresh.dur,fresh.age);
 assert.equal(e([fresh],o,'cold').gain,1);
 assert.equal(e([{...p('drenched'),o:{...o,bd:{}}}],o,'shock').kind,null);
 for(const key of ['conduct','steam','thaw','rime']){
   const before=strokes;signatures.drawReaction(ctx,key,0,-40,.35,1.4);assert.ok(strokes>before,key);assert.equal(depth,0);
 }
}

function releaseCheck(fx,assert){
 const colors=[],g={addColorStop(){}},state={};
 const c=new Proxy(state,{get(o,p){if(p==='stroke')return ()=>colors.push(o.strokeStyle);if(p==='fill')return ()=>colors.push(o.fillStyle);return (...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));if(p==='createLinearGradient')return g;};},set(o,p,v){o[p]=v;return true;}});
 for(const [key,d] of Object.entries(fx.data)){
   assert.ok(d.aftermath>0);
   if(!d.duration)continue;
   const hit={x:0,y:-90,age:.4},target={x:80,y:-90};
   colors.length=0;fx.draw(c,key,{x:0,y:-90,age:14.1,contact:.4,hit,target});
   assert.ok(colors.includes('#e9dcc1'),key+' release material cue');
   colors.length=0;fx.draw(c,key,{x:0,y:-90,age:4,contact:.4,hit,target});
   assert.ok(!colors.includes('#e9dcc1'),key+' release cue only near expiry');
   colors.length=0;fx.draw(c,key,{x:0,y:-90,age:14.1,contact:.4});
   assert.ok(colors.length===0,key+' no phantom release');
 }
}
releaseCheck(signatures,assert);

// All-power contact-art contract: geometry differs, is deterministic, bounded and contact-gated.
function testAllSignatureDetails(fx,assert){
 const captures=[];
 for(const [key,d] of Object.entries(fx.data)){
   const out=[],g={addColorStop(){}},state={};let depth=0;
   const c=new Proxy(state,{get(o,p){return (...v)=>{for(const n of v)if(typeof n==='number')assert.ok(Number.isFinite(n),key);if(p==='save')depth++;if(p==='restore')depth--;out.push([p,...v]);if(p==='createLinearGradient')return g;};},set(o,p,v){if(typeof v==='number')assert.ok(Number.isFinite(v),key);return true;}});
   assert.equal(fx.drawDetail(c,key,15,-70,.28,d.radius),true,key);
   assert.ok(out.length>8&&out.length<600,key);assert.equal(depth,0,key);
   const trace=JSON.stringify(out);captures.push(trace);out.length=0;
   fx.drawDetail(c,key,15,-70,.28,d.radius);assert.equal(JSON.stringify(out),trace,key+' deterministic');
   out.length=0;assert.equal(fx.drawDetail(c,key,15,-70,1.46,d.radius),false,key);assert.equal(out.length,0,key);
   fx.draw(c,key,{x:15,y:-70,age:1.9,contact:1.62});assert.equal(out.length,0,key+' missed cast');
 }
 assert.equal(new Set(captures).size,40,'distinct geometry, not color swaps');
}
testAllSignatureDetails(signatures,assert);

{
 const s=signatures.nativeProfiles;
 assert.equal(s.silent_decree.holdMode,'command');assert.equal(s.borrowed_name.holdMode,'name');
 assert.equal(s.eight_gates.beats.length,7);assert.equal(s.hex_notes.beats.length,2);
 assert.ok(s.kaiju_crown.heat[1]<s.foxfire_parade.heat[1]);
 assert.ok(data.bell_of_tides.ops.some(([k,n])=>k==='drenched'&&n===5.5));
 assert.ok(data.savepoint.ops.some(([k,n])=>k==='seal'&&n===.24));
 for(const k of ['silent_decree','borrowed_name'])assert.deepEqual(Array.from(data[k].ops,([op,n])=>[op,n]),[['hold',14]]);
}

{
 const S=signatures,body={},seg={},o={bd:body,seg,x:0,y:0},records=[];
 const hold=S.enqueueStatus(records,{o,key:'force_brake',kind:'hold',dur:14,pose:[[0,0]]},4);
 for(let i=0;i<12;i++)S.enqueueStatus(records,{o,kind:'reaction',dur:.7},4);
 assert.ok(records.includes(hold),'cosmetic records cannot evict sustained control');
 assert.ok(records.length<=4);
 hold.age=9;
 S.refreshControl(hold,o,14,{pose:[[30,-50]],holdMode:'stasis'});
 assert.equal(hold.age,0);assert.equal(hold.dur,14);assert.equal(hold.pose[0][0],30);
 const rel=S.enqueueStatus(records,{o,key:'force_brake',kind:'release',dur:14.12,next:14.04,dir:1,n:120},4);
 rel.age=5;S.refreshControl(rel,o,14.12,{next:14.04,dir:-1,n:190});
 assert.equal(rel.age,0);assert.equal(rel.next,14.04);assert.equal(rel.dir,-1);assert.equal(rel.n,190);
 const k={hold:99,wetCold:3},seen=[];
 S.hit({damage(o,mode,n,state){seen.push([state.hold,state.wetCold]);return true;}},'savepoint',k,o);
 assert.ok(seen.every(([h,w])=>h===undefined&&w===undefined),'per-contact scratch state cleared');
 const saturated=[];for(let i=0;i<4;i++)S.enqueueStatus(saturated,{o,kind:'hold',dur:14},4);
 assert.equal(S.enqueueStatus(saturated,{o,kind:'reaction',dur:.7},4),null);
 assert.equal(saturated.length,4);
}

function checkSignatureAftermath(fx,assert){
 const keys=Object.keys(fx.data),shapes=[];
 for(const key of keys){
  const trace=[],state={};let depth=0;
  const c=new Proxy(state,{get(_,p){return (...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),key);if(p==='save')depth++;if(p==='restore')depth--;if(p==='moveTo'||p==='lineTo')trace.push([p,...args]);};},set(){return true;}});
  const duration=fx.data[key].aftermath;
  assert.ok(duration>0,key);assert.equal(fx.drawAftermath(c,key,{x:20,y:-90},duration*.6),true,key);
  assert.ok(trace.length>1&&trace.length<150,key);assert.equal(depth,0,key);
  const full=trace.length;shapes.push(JSON.stringify(trace));trace.length=0;
  fx.drawAftermath(c,key,{x:20,y:-90},duration*.6,true);assert.ok(trace.length<=full,key+' lite');
  trace.length=0;assert.equal(fx.drawAftermath(c,key,null,.4),false);assert.equal(fx.drawAftermath(c,key,{x:20,y:-90},duration),false);assert.equal(trace.length,0);
 }
 assert.equal(new Set(shapes).size,40,'unique actual path geometry');
}
checkSignatureAftermath(signatures,assert);

{
 const S=signatures;
 assert.equal(Object.keys(S.finisherTimings).length,15);
 for(const [key,ops] of Object.entries(S.finisherTimings))for(const [op,delay] of Object.entries(ops)){
  assert.ok(data[key].ops.some(([k])=>k===op),key);
  const o={bd:{},seg:{},x:12,y:-90},state={key,x:0,y:-90,dir:-1},r=S.planFinisher(o,op,20,state);
  assert.equal(r.next,delay);assert.equal(r.age,0);
  assert.equal(S.planFinisher(o,op,20,{...state,finisherNow:true}),null);
  const calls=[];const damage=(...v)=>calls.push(v);
  assert.equal(S.executeFinisher(r,()=>o,damage),false);
  r.age=delay;o.x=66;assert.equal(S.executeFinisher(r,()=>o,damage),true);
  S.executeFinisher(r,()=>o,damage);assert.equal(calls.length,1);assert.equal(calls[0][0].x,66);assert.equal(calls[0][3].finisherNow,true);
 }
 const r=S.planFinisher({},'lift',20,{key:'eight_gates'});r.age=r.next;
 assert.equal(S.executeFinisher(r,()=>null,()=>{throw Error('removed body')}),true);
 assert.equal(S.planFinisher({},'release',20,{key:'force_brake',hold:14}),null);
}

{
 const S=signatures,shapes=new Set();
 for(const [key,d] of Object.entries(S.data)){
  const commands=[],state={},grad={addColorStop(){}};
  let depth=0;
  const c=new Proxy(state,{get(_,p){return (...args)=>{
    for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),key);
    if(p==='save')depth++;if(p==='restore')depth--;
    if(p==='createLinearGradient')return grad;
    if(['moveTo','lineTo','ellipse','fillRect'].includes(p))commands.push([p,...args]);
  };},set(){return true;}});
  const t=d.duration?3:Math.min(.6,d.aftermath*.35),point={x:20,y:-90};
  assert.equal(S.drawSourceResidue(c,key,point,t,false),true,key);
  assert.equal(depth,0,key);assert.ok(commands.length>=3&&commands.length<500,key);
  const full=commands.length,trace=JSON.stringify(commands);shapes.add(trace);
  commands.length=0;S.drawSourceResidue(c,key,point,t,true);
  assert.ok(commands.length<=full,key+' lite');
  commands.length=0;S.drawSourceResidue(c,key,{x:100,y:-90},t,false);
  assert.notEqual(JSON.stringify(commands),trace,key+' follows target');
  commands.length=0;assert.equal(S.drawSourceResidue(c,key,null,t,false),false);
  assert.equal(S.drawSourceResidue(c,key,point,d.duration+d.aftermath,false),false);
  assert.equal(commands.length,0,key+' no expired or missing residue');
 }
 assert.equal(shapes.size,40,'source-specific material silhouettes');
}
