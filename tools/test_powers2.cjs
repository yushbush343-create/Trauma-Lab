// Run from repository root: node --test tools/test_powers2.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname,'..');
const read = name => fs.readFileSync(path.join(root,name),'utf8');
const src = read('tools/blpowers2.js');
const original = read('tools/blpowers.js');
const bundled = read('app/src/main/assets/index.html');

function fixture(tx=0,ty=0) {
  let steps, draw, interactions=0, strokes=0, fills=0;
  const reactions=[], outcomes=[], relief=[];
  const effects=[], LIST=[], seg={}, bd={};
  const candidates = (x,y,r) => {const d=Math.hypot(x-tx,y-ty);return d<=r?[{bd,seg,x:tx,y:ty,d}]:[];};
  const numeric = xs => xs.forEach(n=>assert.ok(Number.isFinite(n),'finite effect input'));
  const api = {
    LIST,
    mkFx(step,paint){ steps=step; draw=paint; return effects; },
    sweep(x,y,xx,yy,r,seen){
      numeric([x,y,xx,yy,r]); if(seen.has(seg))return [];
      const a=xx-x,b=yy-y,u=Math.max(0,Math.min(1,((tx-x)*a+(ty-y)*b)/(a*a+b*b||1)));
      return candidates(x+a*u,y+b*u,r);
    },
    segsNear:candidates,
    react(o,x,y,speed,mode){ numeric([x,y,speed]); reactions.push({x,y,speed,mode}); interactions++; },
    report(message){ outcomes.push(message); },
    locate(o){return o;},
    relieve(o,amount){relief.push(amount);interactions++;},
    cut(o,a,l,b){ numeric([a,l,b]); interactions++; },
    push(o,a,b,f){ numeric([a,b,f]); interactions++; },
    hurtAt(o,fn){ interactions++; fn({}); },
    spark(x,y,c,n){ numeric([x,y,n,...c]); },
    puff(x,y,c,n){ numeric([x,y,n,...c]); },
  };
  const window={BL_MELEE:{E:{pain(){},ignite(){},fear(){}}}};
  vm.runInNewContext(src,{window,emitSound(){}});
  window.BL_INSTALL_POWERS2(api);
  const c = {beginPath(){},closePath(){},save(){},restore(){},setLineDash(){},translate(...a){numeric(a)},
    rotate(...a){numeric(a)},moveTo(...a){numeric(a)},lineTo(...a){numeric(a)},arc(...a){numeric(a)},
    ellipse(...a){numeric(a)},fillRect(...a){numeric(a);fills++},fill(){fills++},stroke(){strokes++}};
  return { LIST,effects,stats:()=>({interactions,strokes,fills,reactions,outcomes,relief}), tick(dt){
    for(let i=effects.length-1;i>=0;i--){const q=effects[i];q.age=(q.age||0)+dt;steps(q,dt);if(q.age>q.dur)effects.splice(i,1);}
    for(const q of effects) draw(c,q);
  }};
}

test('registers exactly 40 original entries without overriding pack one',()=>{
  const {LIST}=fixture();
  assert.equal(LIST.length,40);
  assert.equal(new Set(LIST.map(p=>p.id)).size,40);
  assert.equal(new Set(LIST.map(p=>p.n)).size,40);
  assert.ok(LIST.every(p=>/^p2_[a-z_]+$/.test(p.id)&&p.icon&&p.desc&&p.hint));
  const ids = new Set([...original.matchAll(/id: '([^']+)'/g)].map(m=>m[1]));
  assert.ok(LIST.every(p=>!ids.has(p.id)));
  assert.ok(original.includes('window.BL_INSTALL_POWERS2({'));
  assert.ok(bundled.includes('<script id="blPowers2">\n'+src.trimEnd()+'\n'));
});

for(const [i,entry] of fixture().LIST.entries()) test(entry.n+': draws, interacts and expires',()=>{
    const f=fixture(), p=f.LIST[i];
    p.cast(0,0); for(let n=0;n<160;n++) f.tick(.031);
    const s=f.stats(); assert.ok((s.strokes+s.fills)>0,p.n+' draws');
    const offsets=[[-28,0],[28,0],[0,-28],[0,28],[-48,-22],[48,22],[-65,0],[65,0],[0,-54],[0,54]];
    const hits=s.interactions || offsets.some(([x,y])=>{const g=fixture(x,y);g.LIST[i].cast(0,0);for(let n=0;n<104;n++)g.tick(.05);return g.stats().interactions>0;});
    assert.ok(hits,p.n+' responds inside its nearby effect footprint');
    assert.equal(f.effects.length,0,p.n+' expires');
    p.cast(420,-110); for(let n=0;n<110;n++) f.tick(.05);
    assert.equal(f.effects.length,0,p.n+' expires away from the target');
});

test('invalid inputs do not create effects; rapid taps stay bounded and can reset',()=>{
  const f=fixture(); for(const p of f.LIST) p.cast(NaN,0); assert.equal(f.effects.length,0);
  for(let i=0;i<120;i++) f.LIST[i%40].cast(i%19,-i%21);
  assert.ok(f.effects.length<=64);
  f.effects.length=0; f.tick(.05); assert.equal(f.effects.length,0);
});

test('all 40 powers describe their effect and respond when tapped on the dummy', ()=>{
  for (const [i, item] of fixture().LIST.entries()){
    assert.ok(item.response, item.n + ' describes a dummy response');
    const f=fixture(), p=f.LIST[i]; p.cast(0,0);
    for(let n=0;n<95;n++) f.tick(.022);
    assert.ok(f.stats().reactions.length || f.stats().interactions, item.n+' acts directly on the tapped dummy');
    assert.ok(f.stats().outcomes.some(m=>m.startsWith(item.n+' · ')), item.n+' confirms contact');
  }
});
test('core mechanics are distinct and an actual miss does not move the dummy',()=>{
  for(const [id,mode,axis,sign] of [
    ['meteor_palm','push','x',1],['pocket_piano','drop','y',1],
    ['eight_gates','lift','y',-1],['folding_sky','pull','x',-1]
  ]){
    const f=fixture(id==='folding_sky'?11:0,0);
    f.LIST.find(p=>p.id==='p2_'+id).cast(0,0);
    for(let n=0;n<100;n++) f.tick(.02);
    assert.ok(f.stats().reactions.some(r=>r.mode===mode&&r[axis]*sign>.05&&r.speed>=(id==='folding_sky'?70:80)),id+' makes the correct body motion');
  }
  const m=fixture(550,-400);m.LIST[0].cast(0,0);
  for(let n=0;n<130;n++)m.tick(.02);
  assert.equal(m.stats().reactions.length,0);
  assert.equal(m.stats().interactions,0);
  assert.ok(m.stats().outcomes.some(s=>s.endsWith('no contact')));
});
test('signature effects render solid silhouettes, not only strokes',()=>{
  for(const id of ['meteor_palm','pocket_piano','folding_sky','glass_dragon','pixel_stack']){
    const f=fixture();f.LIST.find(p=>p.id==='p2_'+id).cast(0,0);
    for(let n=0;n<65;n++) f.tick(.02);
    assert.ok(f.stats().fills>14,id+' renders filled art');
  }
});

test('a centered pull still grabs the dummy; a checkpoint relieves pain',()=>{
  const f=fixture(); f.LIST.find(p=>p.id==='p2_bargain_thread').cast(0,0);
  for(let n=0;n<72;n++)f.tick(.02);
  assert.ok(f.stats().reactions.some(r=>r.mode==='pull'&&r.x<-.5));
  assert.ok(f.stats().reactions.some(r=>r.mode==='drag'&&r.x<-.5));
  const m=fixture();m.LIST.find(p=>p.id==='p2_savepoint').cast(0,0);
  for(let n=0;n<40;n++)m.tick(.02);
  assert.equal(m.stats().relief[0],18);
});

test('signature native world contact is wired into controller, once per cast even without a dummy',()=>{
 const window={BL_MELEE:{E:{pain(){},ignite(){},fear(){}}}},LIST=[],FX=[];let step,count=0;
 vm.runInNewContext(read('tools/blsignatures.js'),{window});vm.runInNewContext(src,{window,emitSound(){}});
 window.BL_INSTALL_POWERS2({LIST,mkFx(s){step=s;return FX;},sweep:()=>[],segsNear:()=>[],signatureDamage:()=>false,environment:k=>{count++;assert.equal(k.key,'meteor_palm');return 1;},report(){},locate:o=>o});
 LIST.find(p=>p.id==='p2_meteor_palm').cast(0,-80);
 const q=FX.find(q=>q.controller);for(let i=0;i<55;i++){q.age+=.025;step(q,.025);}
 assert.equal(count,1);assert.equal(q.spec.castState.environmentContact,1);assert.equal(q.spec.castState.confirmed.size,0);
});

test('signature secondary callback is emitted only after accepted body contact',()=>{
 for(const reject of [true,false]){
  const window={BL_MELEE:{E:{pain(){},ignite(){},fear(){}}}},LIST=[],FX=[],calls=[];let step;
  const a={bd:{},seg:{},x:0,y:-80,d:0};
  vm.runInNewContext(read('tools/blsignatures.js'),{window});vm.runInNewContext(src,{window,emitSound(){}});
  window.BL_INSTALL_POWERS2({LIST,mkFx(s){step=s;return FX},sweep:()=>[],segsNear:()=>[a],signatureDamage:()=>!reject,locate:o=>o,report(){},secondaryContact:(key,o)=>calls.push([key,o])});
  LIST.find(p=>p.id==='p2_meteor_palm').cast(0,-80);
  const q=FX.find(q=>q.controller);for(let i=0;i<55;i++){q.age+=.025;step(q,.025);}
  assert.equal(calls.length,reject?0:1);
 }
});

test('Elementals submenu includes only explicitly classified power IDs, no duplicate tools',()=>{
 const window={};vm.runInNewContext(original.slice(0,original.indexOf('// Bloody Lab powers pack:')),{window});
 const e=window.BL_ELEMENTALS;assert.ok(e);
 assert.equal(e.sections()[0][0],'All Powers');assert.equal(e.sections()[1][0],'Elementals');
 assert.equal(e.isTab('power','Elementals'),true);assert.equal(e.isTab('med','Elementals'),false);
 const ids=["fireball","geyser","firewhip","p2_ember_forms","p2_foxfire_parade","canon_amaterasu","tidal","hail","icewall","freeze","p2_bell_of_tides","p2_glass_dragon","canon_ice_ball","windcutter","whirl","suffocate","p2_ornithopter_wake","canon_rasenshuriken","sandstorm","stalagmite","boulder","p2_transmute_grid","canon_sand_coffin","canon_slave_arrow","lightning","p2_thunder_caption","canon_chidori","canon_force_lightning","vines","thornburst","spores","bloom","solar","p2_meteor_palm","p2_kaiju_crown","p2_magnet_yoke","canon_acid_spit","acid"],toolMap=Object.fromEntries(ids.map(id=>[id,{id,cat:'power'}]));
 for(const id of ['p2_silent_decree','p2_savepoint','canon_shambles','canon_unlimited_void','timestop','anvil'])toolMap[id]={id,cat:'power'};
 toolMap.knife={id:'knife',cat:'melee'};
 const result=e.collect(toolMap).flatMap(v=>v[1]);assert.equal(result.length,ids.length);assert.equal(new Set(result).size,ids.length);
 for(const id of ids)assert.ok(e.contains(toolMap[id]),id);
 for(const id of ['p2_silent_decree','p2_savepoint','canon_shambles','canon_unlimited_void','timestop','anvil','knife'])assert.ok(!e.contains(toolMap[id]),id);
 assert.equal(e.contains({id:'lightning',cat:'med'}),false);
 delete toolMap.lightning;assert.ok(!e.collect(toolMap).flatMap(v=>v[1]).includes('lightning'));
 assert.ok(bundled.includes('SECS.power=window.BL_ELEMENTALS.sections()'));
 assert.ok(bundled.includes('_0x464f96=window.BL_ELEMENTALS.collect(TOOL,SECNOW[_0x1069dd]);return;'));
 assert.ok(bundled.includes('window.BL_ELEMENTALS.contains(_0x584ad9,SECNOW[_0x1069dd])'));
 assert.ok(bundled.includes('window.BL_ELEMENTALS.contains(_0x597664,SECNOW[_0x1069dd])'));
});

function sharedLoopFixture(){
 const start=original.indexOf('  function stepAll(dt) {'),end=original.indexOf('  // an effect list:',start);
 assert.ok(start>=0&&end>start);
 let steps=0,errors=0,depth=0,observed;
 const sandbox={STEPS:[()=>steps++],DRAWS:[c=>{c.globalCompositeOperation='screen';throw Error('fixture');},c=>{observed=c.globalCompositeOperation;}],TM:[{t:0,f:()=>steps++}],PF:[],gravStep(){},fails:0,err:()=>errors++};
 const stack=[],c={globalCompositeOperation:'source-over',save(){depth++;stack.push(this.globalCompositeOperation)},restore(){depth--;this.globalCompositeOperation=stack.pop()}};
 vm.createContext(sandbox);vm.runInContext(original.slice(start,end),sandbox);
 return {sandbox,c,stats:()=>({steps,errors,depth,observed})};
}
test('shared power loop does not advance callbacks or timers while paused or on invalid delta',()=>{
 const f=sharedLoopFixture();for(const dt of [0,0,-1,NaN])f.sandbox.stepAll(dt);
 assert.equal(f.stats().steps,0);assert.equal(f.sandbox.TM.length,1);
 f.sandbox.stepAll(.016);assert.equal(f.stats().steps,2);assert.equal(f.sandbox.TM.length,0);
});
test('throwing power renderer does not leak the wrapper canvas state to later effects',()=>{
 const f=sharedLoopFixture();f.sandbox.drawAll(f.c);assert.equal(f.stats().errors,1);
 assert.equal(f.stats().observed,'source-over');assert.equal(f.stats().depth,0);assert.equal(f.c.globalCompositeOperation,'source-over');
});

function overlapFixture(){
 const start=original.indexOf('  function stepAll(dt) {'),end=original.indexOf('  const fade =',start);
 assert.ok(start>=0&&end>start);
 const errors=[],stack=[],seen=[],PF=[],OPT={quality:'low'};
 const sandbox={STEPS:[],DRAWS:[],PF,TM:[],OPT,gravStep(){},mk:()=>[],err:e=>errors.push(e),fails:0,rgba:()=>'',TAU:Math.PI*2};
 const c={globalAlpha:1,globalCompositeOperation:'source-over',
  save(){stack.push([this.globalAlpha,this.globalCompositeOperation]);},
  restore(){[this.globalAlpha,this.globalCompositeOperation]=stack.pop();},beginPath(){},arc(){},fill(){}};
 vm.createContext(sandbox);vm.runInContext(original.slice(start,end),sandbox);
 const emit=(from,to)=>{for(let i=from;i<to;i++)PF.push({id:i,t:0,life:5,vx:0,vy:0,x:0,y:0,g:0,r:1,col:[0,0,0]});};
 return {sandbox,c,errors,stack,seen,PF,OPT,emit};
}
test('overlapping power effects isolate opacity and survive a failed sibling draw',()=>{
 const f=overlapFixture(),L=f.sandbox.mkFx(()=>{},(c,q)=>{
  f.seen.push([q.id,c.globalAlpha]);c.globalAlpha=.2;if(q.id===2)throw Error('test');
 });
 L.push({id:1,dur:2},{id:2,dur:2},{id:3,dur:2});f.sandbox.drawAll(f.c);
 assert.deepEqual(f.seen,[[1,1],[2,1],[3,1]]);
 assert.equal(f.errors.length,1);assert.equal(f.stack.length,0);assert.equal(f.c.globalAlpha,1);
 assert.equal(L.length,3,'cosmetic isolation does not remove gameplay effects');
});
test('shared particle reduction is off by default and changes live only when explicitly enabled',()=>{
 const f=overlapFixture();f.OPT.perf='weak';f.emit(0,1200);f.sandbox.stepAll(.01);
 assert.equal(f.PF.length,1200,'low/weak alone must not enable the new reduction');
 f.OPT.powerParticleOpt=true;f.OPT.quality='high';f.OPT.perf='custom';f.sandbox.drawAll(f.c);
 assert.equal(f.PF.length,300);assert.equal(f.PF[0].id,900);
 f.emit(1200,2000);f.sandbox.stepAll(.01);assert.equal(f.PF.length,300);
 f.OPT.powerParticleOpt=false;f.emit(2000,2800);f.sandbox.drawAll(f.c);
 assert.equal(f.PF.length,1100,'disabling restores original direct emitter behavior');
});
test('native power particle switch defaults off, persists and resets with existing settings',()=>{
 const a=bundled.indexOf('const OPT_DEF='),b=bundled.indexOf(';let OPT=Object.assign',a);
 const i=bundled.indexOf('const OPTUI='),j=bundled.indexOf(';let OPTTAB=',i);
 assert.ok(a>=0&&b>a&&i>=0&&j>i);
 const box={_14x_0x5df1b6:x=>x};
 vm.createContext(box);vm.runInContext(bundled.slice(a,b)+';'+bundled.slice(i,j)+';this.defaults=OPT_DEF;this.rows=OPTUI;',box);
 assert.equal(box.defaults.powerParticleOpt,false);
 const rows=box.rows.filter(r=>r[0]==='powerParticleOpt');assert.equal(rows.length,1);
 assert.equal(rows[0].length,3,'native boolean switch');assert.equal(rows[0][1],'Power particle optimization');
 const k=bundled.indexOf('function applyOpt(_0x284556){'),l=bundled.indexOf('const _0x8bcdbc=',k);
 assert.ok(k>=0&&l>k);
 let stored;box.OPT={...box.defaults,powerParticleOpt:true};box.saveOpt=()=>{stored=JSON.stringify(box.OPT);};
 vm.runInContext(bundled.slice(k,l)+"throw Error('unrelated options mutated');}",box);
 box.applyOpt('powerParticleOpt');assert.equal(JSON.parse(stored).powerParticleOpt,true);
 box.OPT={...box.defaults,...JSON.parse(stored)};assert.equal(box.OPT.powerParticleOpt,true);
 box.OPT={...box.defaults};assert.equal(box.OPT.powerParticleOpt,false);
});

// Fusion is loaded after the menu script in the Android bundle.
function fusionLab(){
 const window={};
 vm.runInNewContext(original.slice(0,original.indexOf('// Bloody Lab powers pack:')),{window});
 vm.runInNewContext(read('tools/blfusion.js'),{window});
 const LIST=[],fields=[],actions=[],log=[],props=[],surfaces=[],bodies=[];
 let step,draw,low=false;
 const F=window.BL_FUSION;
 F.install({LIST,mkFx(s,d){step=s;draw=d;return fields;},
   targets:(x,y,r)=>bodies.filter(o=>Math.hypot(x-o.x,y-o.y)<=r),
   apply(o,m,n,k){actions.push([m,n,k.key]);return !o.reject;},
   world:q=>F.affectProps(q,props,s=>surfaces.push(s.kind),()=>{},p=>p.mat),
   sound(){},report:s=>log.push(s),lite:()=>low});
 function tick(dt=.02){
  for(let i=fields.length-1;i>=0;i--){
   const f=fields[i];f.age+=dt;
   if(step(f,dt)||f.age>f.dur)fields.splice(i,1);
  }
 }
 function render(lite){
  low=lite;let count=0;
  const c=new Proxy({}, {get(_,p){return (...args)=>{
    for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),p);
    if(p==='fill')count++;
    if(p==='createRadialGradient')return {addColorStop(){}};
  };},set(_,p,v){if(typeof v==='number')assert.ok(Number.isFinite(v),p);return true;}});
  for(const f of fields)draw(c,f);
  return count;
 }
 function cast(key,x=0,y=-90){LIST.find(p=>p.id==='fusion_'+key).cast(x,y);}
 return {window,F,LIST,fields,actions,log,props,surfaces,bodies,tick,render,cast};
}
test('Fusion registers 20 selectable powers, icons and working recipe hints in the actual Elementals filter',()=>{
 const {window,F,LIST}=fusionLab();
 assert.equal(LIST.length,20);assert.equal(new Set(LIST.map(v=>v.icon)).size,20);
 const tools=Object.fromEntries(LIST.map(p=>[p.id,{...p,cat:'power'}]));
 assert.equal(window.BL_ELEMENTALS.collect(tools)[0][1].length,20);
 assert.equal(F.recipes.size,20);
 assert.ok(LIST.every(p=>p.desc.includes('Mix with')&&p.hint.includes('8s')));
 assert.ok(bundled.includes('<script id="blFusion">\n'+read('tools/blfusion.js').trimEnd()+'\n</script>'));
 assert.ok(bundled.includes('LIST,mkFx,targets:segsNear,apply:sig'));
});
test('190 distinct pairings work in both orders with one dispatch per body, and render at both quality levels',()=>{
 const w=fusionLab(),bd={},seg={connected:true};
 w.bodies.push({bd,seg,x:0,y:-90},{bd,seg:{connected:true},x:2,y:-90},{bd:{},seg,x:140,y:-90});
 const unique=new Set();let specials=0;
 for(const [i,a] of w.F.elements.entries()){
  w.cast(a.key);w.tick();assert.equal(w.actions.length,1);
  assert.ok(w.render(true)>0);w.fields.length=w.actions.length=0;
  for(const b of w.F.elements.slice(i+1)){
   const results=[];
   for(const [one,two] of [[a,b],[b,a]]){
    w.cast(one.key);w.tick();w.tick(3);w.actions.length=0;
    w.cast(two.key);w.tick();w.tick(.3);
    assert.equal(w.fields.length,1);
    const q=w.fields[0];unique.add(q.name);
    if(q.recipe)specials++;
    assert.equal(w.actions.length,q.recipe?3:2);
    assert.deepEqual(w.actions.slice(0,2).map(v=>v[0]),[a.mode,b.mode]);
    assert.ok(w.render(false)>=w.render(true)&&w.render(true)>0);
    results.push(JSON.stringify(w.actions));
    w.tick(1.5);assert.equal(w.fields.length,0);w.actions.length=0;
   }
   assert.equal(results[0],results[1]);
  }
 }
 assert.equal(unique.size,190);assert.equal(specials,40);
});
test('Fusion handles misses, paused casts, repeat, range boundary, nearest field, expiry and reset',()=>{
 const w=fusionLab();
 w.cast('water');w.tick(0);assert.equal(w.log.length,0);
 w.tick();w.cast('water');assert.equal(w.fields.length,1);
 w.cast('fire',57);assert.equal(w.fields.length,2);
 w.cast('wind',54);assert.equal(w.fields[1].name,'Fire Tornado');
 w.cast('spark',-56);assert.equal(w.fields[1].name,'Chain Surge');
 w.tick();assert.equal(w.actions.length,0);
 w.fields.length=0;w.cast('earth');w.tick(8);w.cast('water');w.tick();
 assert.equal(w.fields.at(-1).parts.length,1);
 w.fields.length=0;w.cast('fire');assert.equal(w.fields[0].parts.length,1);
 for(let i=0;i<60;i++)w.cast('life',i*80);
 assert.equal(w.fields.length,18);w.tick(9);assert.equal(w.fields.length,0);
});
test('Fusion surface effects respect material, distance and fixed props',()=>{
 const w=fusionLab(),p={x:5,y:-90,mat:'metal'};
 w.props.push(p,{...p,fixed:true},{...p,x:180},{...p,mat:'wood'});
 w.cast('metal');w.tick();assert.deepEqual(w.surfaces,['magnet']);assert.ok(p.vx<0);
 w.cast('spark');w.tick();
 assert.deepEqual(w.surfaces,['magnet','charged','magnet','charged']);
 assert.equal(w.props[1].vx,undefined);assert.equal(w.props[2].vx,undefined);
});

test('native Signature adapter accepts every Fusion and Fiction operation and preserves healing and control clocks',()=>{
 const {F,window}=fusionLab();
 vm.runInNewContext(read('tools/blsignatures.js'),{window});
 const V={pain:70},SIGFX=[],seg={a:0,b:0,connected:true,len:12,ra:5,kind:'chest',wounds:[{type:'cut',bleed:1}]};
 const o={seg,bd:{},x:1,y:-60,t:.5},noop=()=>{};
 const ctx={window,V,SIGFX,ROOM:250,TOP:-200,P:[{x:1,y:-60,px:0,py:-61}],segs:[seg],T:1,motorSignature:new Map(),
   inBody:(_,fn)=>fn(),sigAlive:()=>true,locate:o=>o,nativeProfile:()=>({}),toLocal:()=>({s:3,w:0}),
   clampv:(x,a,b)=>Math.max(a,Math.min(b,x)),react:noop,say:noop,cut:noop,hurt:noop,addWound:noop,
   zOf:()=>0,burnHit:noop,driveStun:noop};
 const start=original.indexOf('    const limitRecord=q=>window.BL_SIGNATURES.enqueueStatus'),end=original.indexOf('    const secondaryFX=',start);
 assert.ok(start>0&&end>start);
 vm.runInNewContext(original.slice(start,end),ctx);
 const fiction=fictionLab().F.moves.flatMap(d=>d.actions.map(([mode,n])=>({mode,n})));
 for(const effect of [...F.elements,...F.recipes.values(),...fiction]){
  SIGFX.length=0;
  const k={key:'fusion_test',dir:1,x:0,y:-60};
  assert.equal(ctx.signatureDamage(o,effect.mode,effect.n,k),true,effect.mode);
  if(['hold','freeze','metalClamp','threadBind'].includes(effect.mode))assert.ok(SIGFX.some(r=>r.kind===(effect.mode==='freeze'?'slow':effect.mode)&&r.dur===effect.n),effect.mode+' '+effect.n);
 }
 assert.equal(V.pain,0);assert.ok(seg.wounds[0].bleed<1);
});

function fictionLab(){
 const window={},LIST=[],casts=[],calls=[],subjects=[],props=[],surfaces=[],damage=[];
 vm.runInNewContext(original.slice(0,original.indexOf('// Bloody Lab powers pack:')),{window});
 vm.runInNewContext(read('tools/blfiction.js'),{window});
 const F=window.BL_FICTION;let step,draw,low;
 vm.runInNewContext(read('tools/blcanon.js'),{window});
 const recovery=[],shakes=[],events=[],aims=[];
 F.install({LIST,mkFx(s,d){step=s;draw=d;return casts;},
  secondary(key,o,spec){events.push(key);window.BL_POWER_SECONDARY_ADD(recovery,key,o,48,spec);},
  impact:n=>shakes.push(n),
  targets:(x,y,r)=>subjects.filter(o=>Math.hypot(x-o.x,y-o.y)<=r),
  apply(o,mode,n,k){if(o.reject)return false;calls.push([mode,n,k.key]);aims.push({o,mode,x:k.x,y:k.y});return true;},
  pose:o=>o.removed?null:o,world:q=>F.affectProps(q,props,(p,b)=>damage.push(p.op),s=>surfaces.push(s.kind)),
  sound(){},report(){},lite:()=>low});
 function tick(dt){
  for(let i=casts.length-1;i>=0;i--){
   const q=casts[i];q.age+=dt;
   if(step(q,dt)||q.age>q.dur)casts.splice(i,1);
  }
 }
 function paint(lite){
  low=lite;const trace=[];let saved=0;
  const c=new Proxy({},{get(_,op){return (...args)=>{
   if(op==='save')saved++;
   if(op==='restore')assert.ok(--saved>=0);
   for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),op);
   if(op==='ellipse')assert.ok(args[2]>=0&&args[3]>=0);
   if(op==='createRadialGradient')return {addColorStop(){}};
   trace.push([op,...args]);
  };},set(_,prop,v){if(typeof v==='number')assert.ok(Number.isFinite(v),prop);return true;}});
  for(const q of casts)draw(c,q);
  assert.equal(saved,0);return JSON.stringify(trace);
 }
 function cast(key){LIST.find(d=>d.id==='fiction_'+key).cast(0,-90);}
 function body(x=0,y=-90){const o={x,y,bd:{},seg:{connected:true},bones:[[x,y,x,y+16,11]]};subjects.push(o);return o;}
 return {F,LIST,casts,subjects,calls,recovery,events,shakes,aims,window,props,surfaces,damage,menu:window.BL_ELEMENTALS,tick,paint,cast,body};
}
test('Fiction tabs isolate all 50 registrations and the generated bundle passes the active section',()=>{
 const {F,LIST,menu}=fictionLab(),tools=Object.fromEntries(LIST.map(o=>[o.id,{...o,cat:'power'}]));
 assert.equal(LIST.length,50);assert.equal(new Set(LIST.map(o=>o.n)).size,50);
 assert.equal(new Set(LIST.map(o=>o.icon)).size,50);
 for(const [group,n] of [['Anime',20],['Games',20],['Comics',10]]){
  assert.ok(menu.sections().find(([title])=>title===group));assert.ok(menu.isTab('power',group));
  const ids=menu.collect(tools,group).flatMap(row=>row[1]);assert.equal(ids.length,n);
  assert.ok(ids.every(id=>F.byId.get(id).group===group));
 }
 assert.equal(menu.collect(tools).flatMap(row=>row[1]).length,F.elements.size);
 for(const name of ['_0x3a03ae','_0x3d5782'])assert.ok(bundled.includes('BL_ELEMENTALS.contains(TOOL[tool],'+name+')'));
 assert.ok(bundled.includes('<script id="blFiction">\n'+read('tools/blfiction.js').trimEnd()+'\n</script>'));
});
test('50 moves respect contact times, segment deduplication, native pulses, misses and release',()=>{
 const l=fictionLab(),traces=new Set();
 for(const d of l.F.moves){
  const ring=d.key==='veigar',o=l.body(ring?92:0);
  l.subjects.push({...o,seg:{connected:true}});
  l.cast(d.key);l.tick(0);l.tick(d.at-.01);assert.equal(l.calls.length,0,d.name);
  const windup=l.paint(false);l.tick(.01);
  assert.equal(l.calls.length,d.actions.length,d.name);
  const hit=l.paint(false);assert.ok(hit.length>50,d.name);
  const lite=l.paint(true);assert.ok(lite.length>50,d.name);traces.add(windup+hit);
  for(let i=0;i<Math.max(26,Math.ceil(d.pulses.at(-1)*10)+1);i++)l.tick(.1);
  assert.equal(l.calls.length,d.actions.length*d.pulses.length+(d.key==='kennen'?1:0),d.name);
  if(d.control){assert.ok(Math.abs(l.casts[0].dur-d.at-14)<1e-5);l.paint(true);}
  l.tick(15);assert.equal(l.casts.length,0,d.name);
  l.subjects.length=l.calls.length=0;l.body(500);
  l.cast(d.key);l.tick(d.at+.03);l.tick(d.pulses[d.pulses.length-1]+1.2+(d.key==='hole'?.5:0));
  assert.equal(l.calls.length,0,d.name);
  if(!ring)assert.equal(l.casts.length,0,d.name);
  l.casts.length=l.subjects.length=0;
 }
 assert.equal(traces.size,50);
});
test('perimeter only, late entrants, lane width, utility, props, rejected controls and reset',()=>{
 const l=fictionLab(),b=l.body();
 l.cast('veigar');l.tick(.6);assert.equal(l.calls.length,0);
 b.x=91;l.tick(1);assert.equal(l.calls[0][0],'hold');assert.ok(l.calls[0][1]<14);
 l.casts.length=l.calls.length=0;b.x=130;b.y=-78;
 l.cast('death');l.tick(.32);assert.equal(l.calls.length,0);
 l.cast('optic');l.tick(.32);assert.deepEqual(l.calls.map(v=>v[0]),['release','bruise']);
 l.casts.length=l.calls.length=0;b.x=0;b.y=-90;
 l.props.push({x:13,y:-90},{x:14,y:-90,fixed:true});
 l.cast('wish');l.tick(.5);assert.deepEqual(l.calls.map(v=>v[0]),['relief','seal']);assert.equal(l.damage.length,0);
 l.cast('push');l.tick(.4);assert.ok(l.props[0].vx>0);assert.equal(l.props[1].vx,undefined);
 l.cast('path');l.tick(.6);assert.deepEqual(l.surfaces,['frozen']);
 l.casts.length=0;b.reject=true;l.cast('web');l.tick(.4);assert.equal(l.casts[0].marks.size,0);l.tick(1);assert.equal(l.casts.length,0);
 b.reject=false;l.cast('web');l.tick(.4);l.cast('web');l.tick(.4);assert.equal(l.casts.filter(q=>q.marks.size).length,1);
 l.casts.length=l.calls.length=0;for(let i=0;i<70;i++)l.cast('final');
 assert.equal(l.casts.length,32);l.casts.length=0;l.tick(2);assert.equal(l.calls.length,0);
});

test('all 50 recovery profiles have distinct traces and dispatch at most one response per body per cast',()=>{
 const l=fictionLab(),traces=new Set(),kinds=new Set();
 for(const d of l.F.moves){
  const o=l.body(d.key==='veigar'?92:0);
  l.cast(d.key);l.tick(d.at+.01);l.tick(.15);
  traces.add(l.paint(false));l.paint(true);
  for(let i=0;i<24;i++)l.tick(.1);
  assert.equal(l.events.length,d.response?1:0,d.name);
  assert.equal(l.recovery.length,d.response?1:0,d.name);
  if(d.response){
   const r=l.recovery[0];kinds.add(r.kind);
   const state={V:{rise:1},local:[0],feet:[0],points:[{x:0,y:0,px:-1,py:-1}],motor(){}};
   r.age=.12;
   const run=l.window.BL_POWER_SECONDARY_STEP;
   assert.equal(run(r,state,3,.02),false);
   assert.equal(r.tick,1);
   l.cast(d.key);l.tick(d.at+.01);
   assert.equal(l.recovery.length,1,'refresh '+d.name);
   r.age=r.dur;assert.equal(run(r,state,9,.02),true);
  }
  if(['wish','warp','bamf','pull','web','veigar'].includes(d.key)){
    assert.equal(l.shakes.length,0,d.name);assert.equal(l.events.length,0,d.name);
  }
  l.casts.length=l.subjects.length=l.events.length=l.recovery.length=l.shakes.length=0;
  o.reject=true;l.subjects.push(o);l.cast(d.key);l.tick(d.at+.1);
  assert.equal(l.events.length+l.shakes.length,0,d.name);
  l.casts.length=l.subjects.length=0;
 }
 assert.equal(kinds.size,9);assert.equal(traces.size,50);
});
test('opposing vortex spin and prop debris respect the contact radius, cap and expiry',()=>{
 for(const key of ['hole','blue']){
  const l=fictionLab(),p={x:55,y:-90,vx:0,vy:0,av:0,R:8};
  const fixed={...p,fixed:true},far={...p,x:290};
  l.props.push(p,fixed,far,...Array.from({length:24},()=>({...p})));
  l.cast(key);l.tick(.55);
  assert.ok(p.vx<0);assert.equal(Math.sign(p.vy),key==='blue'?-1:1);
  assert.equal(fixed.av,0);assert.equal(far.av,0);
  assert.equal(l.casts[0].propMarks.length,12);l.paint(false);
  l.props.length=0;l.tick(.6);assert.equal(l.casts[0].propMarks.length,0);
 }
});
test('hot residue follows the current subject, expires on removal and does not grow on a miss',()=>{
 const l=fictionLab(),o=l.body();
 l.cast('nova');l.tick(.95);l.tick(2.2);
 const previous=l.paint(false);o.x=85; l.tick(.02);
 assert.equal(l.casts[0].marks.get(o.bd).point.x,85);
 assert.notEqual(previous,l.paint(false));o.removed=true;l.tick(.02);assert.equal(l.casts.length,0);
 l.subjects.length=0;l.cast('nova');l.tick(1);l.tick(1.3);assert.equal(l.casts.length,0);
});

test('source choreography covers every Fiction move and updated native material effects remain contact-gated',()=>{
 const l=fictionLab(),src=read('tools/blfiction.js');
 const section=src.slice(src.indexOf('function signatureContact('),src.indexOf('// Marks are only created'));
 for(const d of l.F.moves)assert.ok(section.includes("case '"+d.key+"':"),d.name);
 for(const key of ['path','anivia','inferno']){
   const d=l.F.byId.get('fiction_'+key),o=l.body();
   l.cast(key);l.tick(d.at+.01);
   const expected={path:'frostbite',anivia:'bruise',inferno:'burn'}[key];
   assert.ok(l.calls.some(a=>a[0]===expected),key);
   l.paint(false);l.paint(true);
   l.casts.length=l.subjects.length=l.calls.length=0;
   o.reject=true;l.subjects.push(o);l.cast(key);l.tick(d.at+.01);
   assert.equal(l.calls.length,0,key+' rejected contact');
   l.casts.length=l.subjects.length=0;
 }
 assert.equal(l.F.byId.get('fiction_final').h,56);
 assert.equal(l.F.byId.get('fiction_galick').h,38);
});

test('Hellzone converges in one volley; Flash Frost chills its flight lane and stuns only at detonation',()=>{
 const l=fictionLab(),d=l.F.byId.get('fiction_hellzone');
 assert.equal(d.pulses.length,1);const o=l.body();l.cast('hellzone');l.tick(d.at-.01);assert.equal(l.calls.length,0);
 l.tick(.02);assert.deepEqual(l.calls.map(a=>a[0]),['detonate']);l.tick(.5);assert.equal(l.calls.length,1);
 l.casts.length=l.calls.length=l.subjects.length=0;
 const pass=l.body(-120),center=l.body(0),off=l.body(-120,-145),a=l.F.byId.get('fiction_anivia');
 l.cast('anivia');l.tick(.31);
 assert.deepEqual(l.calls.map(v=>v[0]),['slow','bruise']);assert.ok(l.casts[0].flightSeen.has(pass.bd));
 assert.ok(!l.casts[0].flightSeen.has(center.bd)&&!l.casts[0].flightSeen.has(off.bd));
 l.tick(a.at-.31+.01);
 assert.equal(l.calls.filter(v=>v[0]==='hold').length,1);
 assert.equal(l.calls.find(v=>v[0]==='hold')[1],1.1);l.paint(false);l.paint(true);
});
test('Black Hole restrains while pulling for a 14-second channel; outside bodies are not trapped',()=>{
 const l=fictionLab(),d=l.F.byId.get('fiction_hole'),near=l.body(45),far=l.body(140);
 assert.equal(d.pulses.length,28);assert.equal(d.pulses.at(-1)+.5,14);
 l.cast('hole');l.tick(d.at+.01);assert.ok(l.calls.some(v=>v[0]==='hold'&&v[1]===.5));
 assert.ok(l.casts[0].marks.has(near.bd));assert.ok(!l.casts[0].marks.has(far.bd));
 for(let i=0;i<26;i++)l.tick(.5);
 assert.equal(l.calls.filter(v=>v[0]==='hold').length,27);
 l.paint(true);l.tick(.5);assert.equal(l.calls.filter(v=>v[0]==='hold').length,28);
 l.tick(3);assert.equal(l.casts.length,0);
 assert.ok(read('tools/blpowers.js').includes("mode==='vortex'"));
});
test('precision masks retain a needle beam, a triangular strike and a tapering breath cone',()=>{
 const l=fictionLab(),F=l.F;
 function hit(key,x,y){l.casts.length=l.calls.length=l.subjects.length=0;l.body(x,y-90);l.cast(key);l.tick(F.byId.get('fiction_'+key).at+.01);return l.calls.length>0;}
 assert.ok(hit('final',205,50));assert.ok(!hit('final',205,60));
 assert.ok(hit('death',140,6));assert.ok(!hit('death',140,9));
 assert.ok(hit('tri',0,-45));assert.ok(!hit('tri',55,-45));assert.ok(hit('tri',48,45));
 assert.ok(!hit('breath',-95,20));assert.ok(hit('breath',90,40));assert.ok(!hit('breath',90,52));
});

test('Kennen stuns only on the third accepted pulse per body, including late entrants',()=>{
 const l=fictionLab(),a=l.body(),late=l.body(140),reject=l.body(15);reject.reject=true;
 const d=l.F.byId.get('fiction_kennen');
 l.cast('kennen');l.tick(d.at+.01);assert.equal(l.calls.filter(v=>v[0]==='hold').length,0);
 l.tick(.32);assert.equal(l.calls.filter(v=>v[0]==='hold').length,0);
 late.x=40;l.tick(.32);assert.equal(l.calls.filter(v=>v[0]==='hold').length,1);
 assert.equal(l.aims.filter(v=>v.mode==='hold')[0].o,a);
 l.tick(.32);assert.equal(l.calls.filter(v=>v[0]==='hold').length,1);
 l.tick(.32);assert.deepEqual(l.aims.filter(v=>v.mode==='hold').map(v=>v.o),[a,late]);
 assert.ok(l.calls.filter(v=>v[0]==='hold').every(v=>v[1]===1.25));
 assert.equal(l.casts[0].stormStacks.get(reject.bd),undefined);
 l.paint(false);l.paint(true);
});
test('Nevermove roots before drawing the caught body toward its visible emitter',()=>{
 const l=fictionLab(),a=l.body(15),b=l.body(100),d=l.F.byId.get('fiction_swain');
 l.cast('swain');l.tick(d.at-.01);assert.equal(l.calls.length,0);
 l.tick(.02);assert.deepEqual(l.calls.map(v=>v[0]),['threadBind','pull']);
 assert.equal(l.calls[0][1],14);assert.equal(l.aims[1].x,-158);
 assert.ok(l.aims.every(v=>v.o===a));assert.ok(!l.casts[0].marks.has(b.bd));
 l.paint(false);l.paint(true);
});

test('elemental source silhouettes have matching attack masks and material-specific prop effects',()=>{
 const l=fictionLab(),F=l.F;
 const fist=F.byId.get('fiction_fist'),emperor=F.byId.get('fiction_emperor'),dragon=F.byId.get('fiction_dragon');
 assert.equal(fist.w,124);assert.equal(fist.h,52);assert.equal(emperor.w,142);assert.equal(dragon.w,96);
 function run(key,x,y){
   const q=fictionLab(),d=q.F.byId.get('fiction_'+key),o=q.body(x,y-90);
   q.cast(key);q.tick(d.at+.01);q.paint(false);q.paint(true);return q.calls;
 }
 assert.ok(run('fist',110,35).some(v=>v[0]==='burn'));
 assert.equal(run('fist',110,55).length,0);
 assert.ok(run('emperor',130,0).some(v=>v[0]==='scorch'));assert.equal(run('emperor',145,0).length,0);
 assert.ok(run('dragon',80,10).some(v=>v[0]==='drenched'));assert.equal(run('dragon',95,45).length,0);
 assert.ok(run('shriek',30,-45).some(v=>v[0]==='lift'));
 assert.equal(run('shriek',40,88).length,0);
 assert.equal(run('vision',100,16).length,0);assert.ok(run('vision',100,5).some(v=>v[0]==='burn'));
 for(const key of ['dragon','fist','emperor','age','path','optic','vision']){
   const q=fictionLab(),d=q.F.byId.get('fiction_'+key);
   const p={x:25,y:-90,R:5,vx:0,vy:0,av:0},far={...p,x:999};q.props.push(p,far);
   q.cast(key);q.tick(d.at+.01);q.paint(true);
   assert.equal(far.vx,0);assert.ok(!far.dead);
   if(key==='dragon'){assert.deepEqual(q.surfaces,['wet']);assert.ok(p.vx>0&&p.vy<0);}
   if(key==='fist'||key==='emperor'||key==='vision')assert.deepEqual(q.surfaces,['hot']);
   if(key==='age'||key==='path'){assert.deepEqual(q.surfaces,['frozen']);assert.ok(q.damage.includes('cold'));}
   if(key==='optic'){assert.deepEqual(q.surfaces,[]);assert.ok(q.damage.includes('impact'));}
 }
});
test('Abyss Shriek retains four independent upward pulses and misses after a body leaves its arc',()=>{
 const l=fictionLab(),d=l.F.byId.get('fiction_shriek'),a=l.body(15,-110);
 l.cast('shriek');l.tick(d.at+.01);assert.equal(l.calls.length,2);l.paint(false);
 l.tick(.13);assert.equal(l.calls.length,4);
 a.x=140;l.tick(.13);assert.equal(l.calls.length,4);
 a.x=15;l.tick(.13);assert.equal(l.calls.length,6);l.paint(true);
});
