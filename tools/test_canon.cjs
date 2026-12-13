const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const NAMES=['Amaterasu','Wind Style: Rasen-Shuriken','Chidori','Sand Coffin','Planetary Devastation','Gum-Gum Gatling','Shambles','Slave Arrow','Destructo Disc','Special Beam Cannon','Spirit Bomb','Hollow Purple','Dismantle','Malevolent Shrine','Unlimited Void','Star Finger','Emerald Splash','Ice Ball','Bloodbending','Force Lightning'];
function world(){
 const window={},LIST=[],FX=[],actions=[],messages=[];
 const dummy={bd:{},seg:{kind:'chest'},x:0,y:-110,t:.5},prop={prop:{},x:54,y:-110};
 let step,draw;
 const numeric=(...xs)=>xs.forEach(n=>{if(typeof n==='number')assert.ok(Number.isFinite(n));});
 let draws=0;
 const ctx=new Proxy({}, {get(_,p){return (...a)=>{numeric(...a);if(p==='stroke'||p==='fill'||p==='ellipse'||p==='fillText')draws++};},set(){return true;}});
 vm.runInNewContext(read('tools/blcanon.js'),{window});
 window.BL_INSTALL_CANON({
  LIST,mkFx(s,d){step=s;draw=d;return FX;},
  targets(x,y,r){return Math.hypot(x,y+110)<=r?[dummy]:[];},
  findPick(x){return x<26?dummy:prop;},pose:o=>o,
  action(o,k,n,fx){actions.push([k,n,fx.key]);return true;},
  swap(a,b){if(a===b)return false;actions.push(['swap']);return true;},
  gravity(){actions.push(['gravity']);},report:m=>messages.push(m),sound(){},floor:()=>0
 });
 return {LIST,FX,actions,messages,draws:()=>draws,advance(n){for(let j=0;j<n;j++){for(let i=FX.length-1;i>=0;i--){const q=FX[i];q.age+=.025;if(step(q,.025)===true||q.age>q.dur)FX.splice(i,1);}for(const q of FX)draw(ctx,q);}}};
}
test('lists all 20 real names and keeps their IDs separate',()=>{const w=world();assert.deepEqual(w.LIST.map(a=>a.n),NAMES);assert.ok(w.LIST.every(a=>a.id.startsWith('canon_')&&a.icon&&a.desc&&a.hint));});
test('all 20 cast, paint a recognizable effect, and run a native operation',()=>{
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
