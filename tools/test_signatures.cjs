const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const load=()=>{const window={};vm.runInNewContext(read('tools/blsignatures.js'),{window});return window.BL_SIGNATURES;};
const keys=[...read('tools/blpowers2.js').matchAll(/^  power\('([^']+)'/gm)].map(a=>a[1]);
test('all 40 existing powers have a named fiction move, a distinct gameplay consequence and authored artwork',()=>{
 const S=load();assert.equal(keys.length,40);assert.deepEqual([...Object.keys(S.data)].sort(),[...keys].sort());
 for(const k of keys){const p=S.data[k];assert.ok(p.ref.includes(':')&&p.effect.length>10&&p.ops.length,p.ref);}
 assert.equal(new Set(keys.map(k=>S.data[k].effect)).size,40);
 assert.equal(new Set(keys.map(k=>S.data[k].ref)).size,40);
});
test('all 40 draw recognizably different finite geometry across wind-up, impact and aftermath',()=>{
 const S=load(), checks=[];
 for(const k of keys){
  let n=0,filled=0; const rec=[];
  const c=new Proxy({}, {get(_,p){return (...a)=>{for(const v of a)if(typeof v==='number')assert.ok(Number.isFinite(v),k+' '+p);if(p==='fill'||p==='fillRect')filled++;if(p==='stroke'||p==='fill'||p==='fillRect'||p==='ellipse'||p==='lineTo'||p==='bezierCurveTo')++n;rec.push([p,...a].map(v=>typeof v==='number'?Math.round(v*100):v).join('|'));};},set(){return true;}});
  for(const age of [.08,.27,.51,.72,.99,1.27,1.55])S.draw(c,k,{x:16,y:-100,age,contact:.51,hit:age>.51?{x:21,y:-104}:null});
  assert.ok(n>=35&&filled>=2,k+' has full signature art');checks.push(rec.join(' '));
 }
 assert.equal(new Set(checks).size,40);
});
test('all signature consequence programs execute once per impacted body and use the real adapter',()=>{
 const S=load();const bodies=[{},{}];
 for(const key of keys){
  const k={x:0,y:-75,contact:.5},a={bd:bodies[0],seg:{},x:1,y:-76},b={bd:bodies[1],seg:{},x:2,y:-72},calls=[];
  const api={damage(...args){calls.push(args);return true;}};
  assert.equal(S.hit(api,key,k,a),true);const first=calls.length;assert.ok(first>=1);
  assert.equal(S.hit(api,key,k,a),false);assert.equal(calls.length,first);
  assert.equal(S.hit(api,key,k,b),true);assert.equal(calls.length,2*first);
 }
 assert.match(read('tools/blpowers.js'),/signatureDamage/);
 const html=read('app/src/main/assets/index.html');
 assert.ok(html.includes('<script id="blSignatures">\n'+read('tools/blsignatures.js').trimEnd()+'\n</script>'));
});

function signatureFrame(key,lite,age,offset=0){
 const calls=[],c=new Proxy({}, {get(_,k){return (...args)=>calls.push([k,...args]);},set(){return true;}});
 const times=read('tools/blpowers2.js').match(/const directTimes=\[([^\]]+)/)[1].split(',').map(Number);
 const contact=times[keys.indexOf(key)];
 load().draw(c,key,{x:offset,y:-90,age:age??contact,contact,lite});
 return calls;
}
test('lightning, breath and rail dash reach the aim point at the scheduled contact',()=>{
 for(const lite of [true,false])for(const key of ['thunder_caption','kaiju_crown','rail_dash']){
  const at=signatureFrame(key,lite);
  assert.ok(at.some(([op,x,y])=>op==='lineTo'&&Math.hypot(x,y+90)<.001),key);
 }
});
test('portal pair, frost cone and charged beam keep full size across both quality modes',()=>{
 for(const lite of [true,false]){
  const portals=signatureFrame('portal_pinch',lite).filter(([op,x,y,r,ry])=>op==='ellipse'&&ry>=65);
  assert.equal(portals.length,2);
  assert.ok(signatureFrame('glass_dragon',lite).some(([op,x,y])=>op==='lineTo'&&Math.abs(x)<1&&Math.abs(y+90)<1));
  assert.ok(signatureFrame('meteor_palm',lite).some(([op,x,y,r])=>op==='ellipse'&&x<=-140&&r>=35));
 }
});

test('all 40 Signature moves balance canvas transforms and stay finite at native timings',()=>{
 const S=load(),times=read('tools/blpowers2.js').match(/const directTimes=\[([^\]]+)/)[1].split(',').map(Number);
 assert.equal(times.length,keys.length);
 let depth=0;
 const c=new Proxy({}, {get(_,op){return (...args)=>{
  if(op==='save')depth++;
  if(op==='restore')assert.ok(--depth>=0);
  for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),op);
  if(op==='createLinearGradient')return {addColorStop(){}};
 };},set(_,prop,v){if(typeof v==='number')assert.ok(Number.isFinite(v),prop);return true;}});
 for(const [i,key] of keys.entries())for(const lite of [true,false]){
  const contact=times[i];
  for(const age of [contact*.44,contact,contact+.23,contact+.6,1.67,2.4,contact+13.9]){
   for(const x of [-205,0,205]){
    const hit={x,y:-90,age:contact};
    S.draw(c,key,{x,y:-90,contact,age,lite,contacts:age<contact?[]:[{hit,target:{x:x+14,y:-73}}]});
    assert.equal(depth,0,key);
   }
  }
 }
});
