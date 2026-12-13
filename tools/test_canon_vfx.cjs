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
