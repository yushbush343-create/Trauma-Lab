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
  let steps, draw, interactions=0, strokes=0;
  const effects=[], LIST=[], seg={};
  const candidates = (x,y,r) => {const d=Math.hypot(x-tx,y-ty);return d<=r?[{seg,x:tx,y:ty,d}]:[];};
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
    cut(o,a,l,b){ numeric([a,l,b]); interactions++; },
    push(o,a,b,f){ numeric([a,b,f]); interactions++; },
    hurtAt(o,fn){ interactions++; fn({}); },
    spark(x,y,c,n){ numeric([x,y,n,...c]); },
    puff(x,y,c,n){ numeric([x,y,n,...c]); },
  };
  const window={BL_MELEE:{E:{pain(){},ignite(){},fear(){}}}};
  vm.runInNewContext(src,{window,emitSound(){}});
  window.BL_INSTALL_POWERS2(api);
  const c = {beginPath(){},moveTo(...a){numeric(a)},lineTo(...a){numeric(a)},stroke(){strokes++}};
  return { LIST,effects,stats:()=>({interactions,strokes}), tick(dt){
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
    const s=f.stats(); assert.ok(s.strokes>0,p.n+' draws');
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
