const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = () => fs.readFileSync(path.join(__dirname,'blafflictions.js'),'utf8');
function fixture(kind='head'){
  let step,draw, fills=0,strokes=0;
  const LIST=[], FX=[], events=[], works=[];
  const bd={},seg={kind,connected:true},tap={bd,seg,x:7,y:-100,t:.5},rig={x:7,y:-100,ax:2,ay:-110,bx:12,by:-90,r:8,nodes:[{x:6,y:-112},{x:10,y:-89}]};
  const window={};
  const c={beginPath(){},closePath(){},moveTo(...x){numeric(x);},lineTo(...x){numeric(x);},quadraticCurveTo(...x){numeric(x);},
    bezierCurveTo(...x){numeric(x);},ellipse(...x){numeric(x);},fill(){fills++;},stroke(){strokes++;},
    save(){},restore(){},translate(...x){numeric(x);},rotate(...x){numeric(x);},fillRect(...x){numeric(x);fills++;},
    createRadialGradient(...x){numeric(x);return{addColorStop(){}};}};
  function numeric(xs){for(const v of xs)assert.ok(Number.isFinite(v));}
  vm.runInNewContext(source(),{window,matchMedia:()=>({matches:false})});
  window.BL_INSTALL_AFFLICTIONS({
    LIST,mkFx(s,d){step=s;draw=d;return FX;},
    targets:(x,y)=>Math.hypot(x-7,y+100)<40?[tap]:[],
    rig:()=>seg.gone?null:rig,
    damage:(o,mode,n)=>{ works.push([mode,n]); if(mode==='burst')o.seg.gone=true;return true; },
    report:s=>events.push(s),sound(){}
  });
  return {LIST,FX,events,works,seg, frames(n){for(let j=0;j<n;j++){for(let i=FX.length-1;i>=0;i--){const q=FX[i];q.age+=.032;if(step(q,.032)||q.age>q.dur)FX.splice(i,1);}for(const q of FX)draw(c,q);}},draws:()=>fills+strokes};
}
const id=(f,k)=>f.LIST.find(p=>p.id==='aff_'+k);
test('register five distinct original powers with readable effect labels',()=>{
 const f=fixture(); assert.equal(f.LIST.length,5); assert.equal(new Set(f.LIST.map(p=>p.id)).size,5);
 assert.ok(f.LIST.every(p=>p.hint.includes('Tap')&&p.desc&&p.icon));
});
test('poison is progressive/internal and off-body taps do not damage',()=>{
 const f=fixture('chest'); id(f,'gutterbloom').cast(7,-100);f.frames(8);assert.equal(f.works.length,0);
 f.frames(32);assert.ok(f.works.length>=2&&f.works.every(([k])=>k==='poison'));
 id(f,'gutterbloom').cast(7,-100);assert.equal(f.FX.length,1,'recasts do not multiply poison');
 const m=fixture(); id(m,'gutterbloom').cast(507,-100);m.frames(70);assert.equal(m.works.length,0);assert.match(m.events[0],/no target/i);
});
test('venom targets limbs and stays active after injection',()=>{
 const f=fixture('farm');id(f,'widowglass').cast(7,-100);f.frames(21);assert.ok(f.works.some(([k])=>k==='inject'));assert.ok(f.works.some(([k])=>k==='venom'));assert.equal(f.FX.length,1);
 const m=fixture('chest');id(m,'widowglass').cast(7,-100);m.frames(40);assert.equal(m.works.length,0);
});
test('head burst is delayed, one-shot, and never executes on a torso tap',()=>{
 const f=fixture();id(f,'pressure_crown').cast(7,-100);f.frames(14);assert.equal(f.works.length,0);assert.ok(f.draws()>60);
 f.frames(65);assert.deepEqual(f.works.map(a=>a[0]),['burst']);assert.equal(f.seg.gone,true);
 const m=fixture('chest');id(m,'pressure_crown').cast(7,-100);m.frames(50);assert.equal(m.works.length,0);
});
test('fracture and heat use separate damage functions with authored motion',()=>{
 for(const [name,mode] of [['marrow_lattice','fracture'],['kiln_brand','burn']]){
  const f=fixture('shin');id(f,name).cast(7,-100);f.frames(65);
  assert.ok(f.works.some(([k])=>k===mode));assert.ok(f.draws()>80);f.frames(200);assert.equal(f.FX.length,0);
 }
});
test('effect storage is bounded and stale body pointers do not damage',()=>{
 const f=fixture();for(let i=0;i<200;i++)id(f,'pressure_crown').cast(7+i*91,-100);assert.ok(f.FX.length<=24);
 const m=fixture();id(m,'pressure_crown').cast(7,-100);m.seg.gone=true;m.frames(60);assert.equal(m.works.length,0);
});

test('compiled Android payload is the same as the reviewed power source',()=>{
 const html=fs.readFileSync(path.join(__dirname,'../app/src/main/assets/index.html'),'utf8');
 assert.ok(html.includes('<script id="blAfflictions">\n'+source().trimEnd()+'\n</script>'));
});
