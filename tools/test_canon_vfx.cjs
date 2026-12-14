const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
function load(){
 const window={};vm.runInNewContext(read('tools/blcanonfx.js'),{window});
 return window.BL_CANON_FX;
}
const keys=[...read('tools/blcanon.js').matchAll(/^    \['([^']+)'/gm)].map(m=>m[1]);
test('all 21 have individually authored contact material and do not add damage to control moves',()=>{
 const fx=load();assert.deepEqual(Object.keys(fx.materials).sort(),keys.sort());
 for(const k of ['sand_coffin','shambles','slave_arrow','unlimited_void','ice_ball','bloodbending'])assert.equal(fx.materials[k].harm,false);
 for(const k of ['hollow_purple','chidori','malevolent_shrine','destructo_disc','force_lightning'])assert.equal(fx.materials[k].harm,true);
});
test('each effect paints valid, differentiated material at windup, contact and recovery',()=>{
 const sig=[];const fx=load();
 for(const key of keys){
  const results=[];let geometry=0;
  const gradient={addColorStop(){}};const c=new Proxy({},{
   get(_,p){return (...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),key+' '+p);
    if(['lineTo','bezierCurveTo','ellipse','fillRect'].includes(p))geometry++;results.push([p,...args].join(':'));
    if(p==='createRadialGradient'||p==='createLinearGradient')return gradient;};},set(_,p,v){if(typeof v==='number')assert.ok(Number.isFinite(v));results.push(p+':'+v);return true;}
  });
  for(const age of [.18,.42,.61,.78,.98,1.20,1.5])fx.draw(c,{key,age,x:0,y:-110,at:.58,dur:2.8,landed:age>.58,firstHit:.58,
   hit:{x:12,y:-103},track:{x:13,y:-102,top:-168,bottom:-6,bodyX:12,bones:[[-4,-143,5,-103,14],[3,-104,8,-69,13],[8,-69,9,-10,6]]},marks:[{x:12,y:-103,t:.6}],other:{x:45,y:-120}});
  assert.ok(geometry>24,key);sig.push(results.join('~'));
 }
 assert.equal(new Set(sig).size,21);
});
test('Android bundle includes the renderer and native damage path',()=>{
 const html=read('app/src/main/assets/index.html'),fx=read('tools/blcanonfx.js');
 assert.ok(html.includes('<script id="blCanonFx">\n'+fx.trimEnd()+'\n</script>'));
 assert.ok(read('tools/blpowers.js').includes('canonRecoil'));
});

test('Acid Spit renders a separate material contact on every confirmed target',()=>{
 const ellipses=[],g={addColorStop(){}},c=new Proxy({},{get(_,p){return (...v)=>{if(p==='ellipse')ellipses.push(v);if(p==='createRadialGradient'||p==='createLinearGradient')return g;};},set(){return true;}});
 const q={key:'acid_spit',x:0,y:-110,age:1,at:.48,dur:32.48,landed:true,contacts:[{x:100,y:-100},{x:230,y:-110}]};
 load().draw(c,q);
 for(const p of q.contacts)assert.ok(ellipses.some(v=>v[0]===p.x&&v[1]===p.y));
});

function stageCheck(fx,assert){
 function sample(key,elapsed,landed=true,lite=false){
  const fills=[],strokes=[],g={addColorStop(){}},state={};
  const c=new Proxy(state,{get(o,p){if(p==='fill')return ()=>fills.push(o.fillStyle);if(p==='stroke')return ()=>strokes.push(o.strokeStyle);return (...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n));if(p==='createLinearGradient'||p==='createRadialGradient')return g;};},set(o,p,v){o[p]=v;return true;}});
  fx.draw(c,{key,x:0,y:-90,at:.5,age:.5+elapsed,firstHit:.5,dur:14.5,landed,lite,track:{x:0,y:-90,bodyX:0,width:12,top:-160,bottom:-8,bones:[[0,-150,0,-90,14],[0,-90,0,-40,12],[0,-40,8,-8,8]]}});
  return {fills,strokes};
 }
 for(const lite of [false,true]){
  const sand=sample('sand_coffin',4,true,lite),release=sample('sand_coffin',13.6,true,lite);
  assert.ok(sand.strokes.includes('#67462f'),'settled sand has compression seams');
  assert.ok(!release.strokes.includes('#67462f'),'compression seams disappear during release');
  assert.ok(release.fills.includes('#bd925e'),'sand breaks into falling chunks before expiry');
  assert.ok(!sample('sand_coffin',.1,false,lite).strokes.includes('#67462f'),'miss has no compression state');
  assert.ok(sample('slave_arrow',4,true,lite).strokes.includes('#49434d'),'stone has material fissures');
  assert.ok(sample('slave_arrow',13.6,true,lite).fills.includes('#b8b1b1'),'stone sheds falling flakes before expiry');
  assert.ok(!sample('slave_arrow',.1,false,lite).strokes.includes('#49434d'),'miss has no fissures');
 }
}
test('Sand Coffin and Slave Arrow evolve through hold and release',()=>stageCheck(load(),assert));

test('domain boundary follows native radius, with distinct occupant cues and no stale target art',()=>{
 const fx=load();
 function sample(key,age,contacts){
  const lines=[],fills=[],points=[],state={},gradient={addColorStop(){}};
  const c=new Proxy(state,{get(o,p){if(p==='stroke')return ()=>lines.push(o.strokeStyle);if(p==='fill')return ()=>fills.push(o.fillStyle);if(p==='lineTo'||p==='moveTo')return (...v)=>points.push([o.strokeStyle,...v]);return (...v)=>{for(const n of v)if(typeof n==='number')assert.ok(Number.isFinite(n));if(p==='createRadialGradient'||p==='createLinearGradient')return gradient;};},set(o,p,v){o[p]=v;return true;}});
  fx.draw(c,{key,age,x:0,y:-110,at:.5,dur:14.5,r:100,landed:true,hit:{x:500,y:-110},domainContacts:contacts,marks:[]});
  return {lines,fills,points};
 }
 for(const key of ['unlimited_void','malevolent_shrine']){
  const full=sample(key,4,[{x:20,y:-110,top:-160,bodyX:20},{x:-35,y:-100,top:-150,bodyX:-35}]);
  const empty=sample(key,4,[]),closing=sample(key,14.1,[]);
  const cue=key==='unlimited_void'?'#d6f7ff':'#f6a28e';
  const boundary=key==='unlimited_void'?'#a59dff':'#da6577';
  assert.ok(full.lines.includes(cue),key);assert.ok(!empty.lines.includes(cue),key);
  assert.ok(empty.lines.includes(boundary),key+' empty domain has visible boundary');
  assert.ok(empty.points.every(([,x,y])=>Math.abs(x)<180&&Number.isFinite(y)),key+' no ghost at stale hit');
  assert.ok(closing.lines.includes('#e9d7f0'),key+' domain collapse');
 }
});

test('all 21 canon moves have individual bounded contact detail, with no effect on a miss',()=>{
 const fx=load(),captures=[];
 for(const key of keys){
   const out=[],state={},g={addColorStop(){}},v={x:10,y:-90,bodyX:10,top:-130};let depth=0;
   const c=new Proxy(state,{get(o,p){return (...a)=>{for(const n of a)if(typeof n==='number')assert.ok(Number.isFinite(n),key);if(p==='save')depth++;if(p==='restore')depth--;out.push([p,...a]);if(p==='createRadialGradient'||p==='createLinearGradient')return g;};},set(o,p,v){if(typeof v==='number')assert.ok(Number.isFinite(v),key);return true;}});
   const q={key,age:.78,at:.5,firstHit:.5,dur:14.5,landed:true,hit:v,track:v,other:{x:50,y:-90},contacts:[v],domainContacts:[v]};
   assert.equal(fx.drawDetail(c,q),true,key);assert.equal(depth,0,key);
   assert.ok(out.length>4&&out.length<600,key);const trace=JSON.stringify(out);captures.push(trace);out.length=0;
   fx.drawDetail(c,q);assert.equal(JSON.stringify(out),trace,key+' deterministic');out.length=0;
   assert.equal(fx.drawDetail(c,{...q,landed:false}),false,key);assert.equal(out.length,0,key);
 }
 assert.equal(new Set(captures).size,21,'distinct geometry, not color swaps');
});

function checkCanonAftermath(fx,assert){
 const keys=Object.keys(fx.materials),shapes=[];
 for(const key of keys){
  const trace=[],state={};let depth=0;
  const c=new Proxy(state,{get(_,p){return (...args)=>{for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),key);if(p==='save')depth++;if(p==='restore')depth--;if(p==='moveTo'||p==='lineTo')trace.push([p,...args]);};},set(){return true;}});
  const duration=fx.aftermathDuration(key);
  assert.ok(duration>0,key);assert.equal(fx.drawAftermath(c,key,{x:20,y:-90},duration*.6),true,key);
  assert.ok(trace.length>1&&trace.length<150,key);assert.equal(depth,0,key);
  const full=trace.length;shapes.push(JSON.stringify(trace));trace.length=0;
  fx.drawAftermath(c,key,{x:20,y:-90},duration*.6,true);assert.ok(trace.length<=full,key+' lite');
  trace.length=0;assert.equal(fx.drawAftermath(c,key,null,.4),false);assert.equal(fx.drawAftermath(c,key,{x:20,y:-90},duration),false);assert.equal(trace.length,0);
 }
 assert.equal(new Set(shapes).size,21,'unique actual path geometry');
}
test('all 21 late-stage aftermath geometries are distinct, finite, bounded and expire',()=>checkCanonAftermath(load(),assert));

function traceCast(key,age,lite,extra={}){
 const lines=[],ellipses=[],gradients=[],g={addColorStop(){}};
 const c=new Proxy({}, {get(_,k){return (...args)=>{
   if(k==='moveTo'||k==='lineTo')lines.push(args);
   if(k==='ellipse')ellipses.push(args);
   if(k==='createLinearGradient'||k==='createRadialGradient'){gradients.push(args);return g;}
 };},set(){return true;}});
 load().draw(c,{key,age,lite,x:0,y:-100,dur:1.84,at:.26,...extra});
 return {lines,ellipses,gradients};
}
test('ROOM stops at the second-pick radius and the barrage reaches its last live target on both quality modes',()=>{
 for(const lite of [false,true]){
  const room=traceCast('shambles',1,lite,{r:112,pick:{}});
  assert.equal(Math.max(...room.lines.map(([x])=>x)),112);
  const track={x:57,y:-86},last=.26+11*.097;
  const beat=traceCast('gum_gum_gatling',last,lite,{track,landed:true,firstHit:.26});
  assert.ok(beat.gradients.some(([x,y,x2,y2])=>x>35&&x<55&&x===x2&&y2-y>24),'last fist follows the moving target');
  assert.equal(traceCast('gum_gum_gatling',1.78,lite).gradients.length,0);
 }
});
test('Emerald Splash continues through its final pulse and clears the flight path on recovery',()=>{
 for(const lite of [false,true]){
  const sample=age=>traceCast('emerald_splash',age,lite,{at:.44,dur:1.76});
  assert.ok(sample(1.42).lines.some(([x])=>Math.abs(x)<12),'last wave crosses the aim point');
  assert.equal(sample(1.75).lines.length,0,'no frozen projectiles');
 }
});

test('all 21 source residues have independent material geometry, follow live contact and expire',()=>{
 const fx=load(),traces=new Set();
 for(const key of keys){
  const commands=[],g={addColorStop(){}};
  let depth=0;
  const c=new Proxy({},{get(_,k){return (...args)=>{
    for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),key);
    if(k==='save')depth++;if(k==='restore')depth--;
    if(['moveTo','lineTo','ellipse','bezierCurveTo','fillRect'].includes(k))commands.push([k,...args]);
    if(k==='createLinearGradient'||k==='createRadialGradient')return g;
  };},set(){return true;}});
  const life=fx.aftermathDuration(key),point={x:20,y:-100};
  assert.equal(fx.drawSourceResidue(c,key,point,life*.32,false),true,key);
  assert.equal(depth,0,key);assert.ok(commands.length>=3&&commands.length<160,key);
  const trace=JSON.stringify(commands),n=commands.length;traces.add(trace);commands.length=0;
  fx.drawSourceResidue(c,key,point,life*.32,true);
  assert.ok(commands.length<=n,key+' lite');commands.length=0;
  fx.drawSourceResidue(c,key,{x:90,y:-100},life*.32,false);
  assert.notEqual(JSON.stringify(commands),trace,key+' follows target');commands.length=0;
  assert.equal(fx.drawSourceResidue(c,key,null,.1,false),false);
  assert.equal(fx.drawSourceResidue(c,key,point,life,false),false);
  assert.equal(commands.length,0,key+' expired/missing');
 }
 assert.equal(traces.size,21);
});
