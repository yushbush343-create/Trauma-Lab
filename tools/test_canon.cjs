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

test('control and domain casts last 30+ seconds; acid is a distinct operation',()=>{
 const w=world();
 for(const n of ['Sand Coffin','Slave Arrow','Malevolent Shrine','Unlimited Void','Ice Ball','Bloodbending']){
  w.LIST.find(p=>p.n===n).cast(0,-110);
  const q=w.FX.at(-1);assert.ok(q.dur-q.at>=31.9,n);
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
