// Order-independent, local elemental combinations. All active data lives in mkFx.
window.BL_FUSION=(()=>{
  'use strict';
  const lifetime=8,reach=56,tau=2*Math.PI;
  // The same elemental silhouette is used in the tool icon and its moving field.
  const elements=[
    ['fire','Cinder Bloom','#ff7141','Ignites a patch', 'burn',10,'hot',[-8,7,-8,0,-4,-6,-3,0,2,-11,8,1,6,8,0,10]],
    ['water','Tidal Pulse','#51bbff','Soaks and destabilizes','drenched',6,'wet',[-10,6,-6,0,-2,-6,5,-8,10,-4,4,-4,2,1,6,5,10,6,5,9,-5,9]],
    ['wind','Cyclone','#96f8e4','Lifts nearby bodies','lift',136,null,[-11,-6,6,-9,10,-5,6,-2,-6,0,8,1,3,5,-2,10,0,4,-7,3,-9,-2,5,-5]],
    ['earth','Fault Rise','#d8a572','Crushes downward','crush',18,null,[-10,8,-8,-1,-4,-7,4,-9,10,-2,7,8,0,10]],
    ['spark','Arc Flash','#c9aeff','Delivers an electric jolt','shock',1.1,'charged',[1,-11,9,-11,3,-2,9,-2,-6,11,-2,2,-9,2]],
    ['ice','Rime Crown','#9feaff','Causes progressive frostbite','frostbite',7,'frozen',[0,-11,6,-2,3,8,0,11,-5,7,-7,-1]],
    ['vine','Briar Coil','#8ee36a','Binds the contacted limb','threadBind',14,null,[-9,8,-8,-2,-2,-8,10,-10,7,3,2,7,-4,8,3,-3]],
    ['sun','Solar Flare','#ffdc60','Leaves a lingering scorch','scorch',5,'hot',[0,-11,3,-4,10,-6,5,0,10,7,3,4,0,11,-3,4,-10,7,-5,0,-10,-6,-3,-4]],
    ['metal','Iron Tide','#acc2d9','Grips a limb and draws metal','metalClamp',14,'magnet',[-9,-9,-3,-9,-3,3,3,3,3,-9,9,-9,9,4,4,10,-4,10,-9,4]],
    ['sand','Dune Break','#efbf74','Drives a sideways surge','release',103,null,[-11,7,-4,-2,0,-9,5,0,11,7,3,5,-2,8]],
    ['lava','Magma Vent','#ff4733','Erupts in a hot burst','detonate',19,'hot',[-11,9,-5,-2,-2,0,0,-11,3,0,6,-3,11,9,1,6]],
    ['mist','Veil Mist','#b2d9f1','Slows movement','slow',4,'wet',[-11,3,-8,-2,-4,-2,-1,-8,5,-7,7,-2,11,1,8,5,0,4,-7,7]],
    ['crystal','Prism Shard','#edabff','Sends out cutting facets','slice',8,null,[-10,-3,-5,-9,6,-9,10,-3,0,10,-5,2]],
    ['gravity','Gravity Well','#9988ff','Pulls inward','pull',159,null,[-10,-3,-4,-10,5,-9,10,-2,7,7,0,10,-6,6,-6,-1,0,-5,4,0,0,3,1,0,-2,1,0,6,6,3,6,-4,-2,-6]],
    ['sound','Resonance','#ff9bd8','Sends bodies bouncing back','rebound',110,null,[-11,0,-7,-3,-4,3,0,-11,4,3,7,-3,11,0,7,2,4,9,0,-2,-4,9,-7,2]],
    ['life','Verdant Spring','#7af2b4','Eases pain','relief',32,null,[-3,-10,3,-10,3,-3,10,-3,10,3,3,3,3,10,-3,10,-3,3,-10,3,-10,-3,-3,-3]],
    ['void','Null Eclipse','#a478f6','Reverses motion','reverse',.76,null,[5,-10,0,-6,-2,1,2,7,9,7,4,11,-5,9,-10,2,-8,-6,-2,-10]],
    ['frost','Glacier Seal','#5eeaff','Freezes the struck limb','freeze',14,'frozen',[-9,-6,-3,-3,0,-11,3,-3,9,-6,6,0,10,6,3,4,0,11,-3,4,-10,6,-6,0]],
    ['ash','Ashfall','#e6a68f','Staggers with a blunt impact','bruise',16,null,[-9,-5,-2,-2,3,-10,9,-6,5,1,1,9,-5,6]],
    ['storm','Storm Column','#768dff','Lifts and slams down','airSlam',22,'charged',[-11,-4,-6,-9,2,-10,10,-5,8,0,4,-2,-3,10,-1,1,-7,5,-4,-3]]
  ].map(([key,name,color,desc,mode,n,surface,points],i)=>({key,name,color,desc,mode,n,surface,points,i,id:'fusion_'+key}));
  const pair=(a,b)=>[a,b].sort().join('+');
  const recipes=new Map([
    ['fire','water','Steam Burst','lift',172],
    ['wind','fire','Fire Tornado','scorch',6],
    ['earth','water','Quicksand','slow',6],
    ['water','spark','Chain Surge','release',145],
    ['wind','ice','Whiteout','freeze',14],
    ['vine','water','Wild Growth','relief',38],
    ['sun','vine','Sun Garden','seal',.35],
    ['metal','spark','Magnetic Storm','pull',193],
    ['sand','fire','Glass Cyclone','slice',12],
    ['lava','water','Obsidian Cage','hold',14],
    ['mist','sun','Rainbow Spring','relief',47],
    ['crystal','sound','Shatterwave','release',184],
    ['gravity','void','Singularity','crush',24],
    ['life','water','Healing Rain','seal',.2],
    ['frost','storm','Hail Hammer','bruise',19],
    ['ash','wind','Cinder Gale','release',166],
    ['earth','lava','Caldera','lift',182],
    ['ice','crystal','Glacial Spires','lift',125],
    ['mist','void','Phantom Fog','hold',14],
    ['sound','storm','Thunderclap','detonate',20]
  ].map(([a,b,name,mode,n])=>[pair(a,b),{name,mode,n}]));
  const clamp=v=>Math.max(0,Math.min(1,v));
  function glyph(c,e,x,y,size,angle,alpha){
    const co=Math.cos(angle)*size/11,si=Math.sin(angle)*size/11;
    c.beginPath();
    for(let i=0;i<e.points.length;i+=2){
      const u=e.points[i],v=e.points[i+1];
      c[i?'lineTo':'moveTo'](x+co*u-si*v,y+si*u+co*v);
    }
    c.closePath();c.globalAlpha=alpha;c.fillStyle=e.color;c.fill();
    c.strokeStyle='#f5fcff';c.lineWidth=.8;c.stroke();
  }
  // Named reactions have a third motion layer. It has no separate damage timer.
  function reaction(c,q,lite,alpha){
    const {x,y,r,age:t,recipe,parts}=q;
    const u=1-alpha,n=lite?6:12;
    const stroke=(points,col,width)=>{
      c.beginPath();
      points.forEach(([dx,dy],i)=>c[i?'lineTo':'moveTo'](x+dx,y+dy));
      c.strokeStyle=col;c.lineWidth=width;c.globalAlpha=alpha*.9;c.stroke();
    };
    const path=(count,point)=>Array.from({length:count+1},(_,i)=>point(i/count));
    const polar=(a,d)=>[Math.cos(a)*d,Math.sin(a)*d];
    for(let i=0;i<n;i++){
      const v=i/n,g=v*tau,k=(v+t*.94)%1,col=parts[i%2].color,dx=(v-.5)*r*1.65;
      switch(recipe.name){
        case 'Steam Burst':case 'Phantom Fog':
          c.beginPath();c.globalAlpha=alpha*(1-k)*.49;c.fillStyle=recipe.name==='Steam Burst'?'#f2fbff':'#c394ff';
          c.ellipse(x+dx*.75+Math.sin(k*6+i)*13,y+28-k*(recipe.name==='Steam Burst'?120:65),12+20*k,13+9*k,0,0,tau);c.fill();break;
        case 'Fire Tornado':case 'Cinder Gale':
          stroke(path(14,z=>[Math.cos(z*4+t*9+g)*(19+z*55),40-128*z+v*31]),col,recipe.name==='Fire Tornado'?4:1.3);break;
        case 'Quicksand':case 'Singularity':
          stroke(path(13,z=>{
            const [px,py]=polar(g+t*4+z*3,r*(1-z)*alpha);
            return [px,recipe.name==='Quicksand'?34+py*.28:py];
          }),col,2.7);break;
        case 'Chain Surge':case 'Magnetic Storm':case 'Thunderclap':
          stroke([[0,0],polar(g+.22,r*.31),polar(g-.11,r*.46),polar(g+.18,r*.71),polar(g,r)],i%2?col:'#fff9dd',recipe.name==='Thunderclap'?3:1.6);break;
        case 'Whiteout':case 'Hail Hammer':case 'Healing Rain':
          stroke([[dx+18,r*(2*k-1)-30],[dx,r*(2*k-1)]],col,recipe.name==='Hail Hammer'?6:2);
          if(recipe.name==='Healing Rain')glyph(c,parts[1],x+dx,y+26-k*57,6,0,alpha*(1-k));break;
        case 'Wild Growth':case 'Sun Garden':
          stroke(path(12,z=>[dx*z+7*Math.sin(7*z+i),43-z*(65+Math.sin(i)*28)*Math.min(1,t*4)]),'#98ef94',3);
          glyph(c,parts[1],x+dx,y-24-Math.sin(i)*28,8,g,alpha);break;
        case 'Glass Cyclone':case 'Shatterwave':{
          const a=g+(recipe.name==='Glass Cyclone'?t*6:0);
          stroke([polar(a-.09,r*u),polar(a,r*u+26),polar(a+.09,r*u)],col,3);break;}
        case 'Obsidian Cage':case 'Glacial Spires':case 'Caldera':{
          const peak=48-Math.min(1,t*5)*(97+31*Math.cos(g*3));
          stroke([[dx-9,48],[dx,peak],[dx+10,48]],recipe.name==='Obsidian Cage'?'#483c63':col,6);
          stroke([[dx,peak],[dx+10,48]],'#fff4e2',1);break;}
        case 'Rainbow Spring':
          if(i<6)stroke(path(22,z=>[Math.cos(z*Math.PI)*(r-6*i),23-Math.sin(z*Math.PI)*(r-6*i)]),['#ff838d','#ffbd70','#ffed8f','#9cf2a8','#8cdfff','#ce94ff'][i],4);break;
      }
    }
  }
  function draw(c,q,lite){
    const {x,y,age:t,parts,r,dur}=q,mixed=parts.length===2;
    const fade=clamp((dur-t)*3),burst=clamp(1-t/1.35),u=1-burst**3;
    const arc=(radius,start,end,color,width,opacity)=>{
      c.beginPath();c.arc(x,y,radius,start,end);c.strokeStyle=color;c.lineWidth=width;c.globalAlpha=opacity*fade;c.stroke();
    };
    if(!mixed){
      // One turn of the outer arc represents the remaining time to combine.
      arc(reach,0,tau,parts[0].color,1,.32);
      arc(reach,-tau/4,tau*(1-t/dur-.25),parts[0].color,2,.86);
      glyph(c,parts[0],x,y-32,8,0,fade);
    }
    if(!burst)return;
    c.lineJoin='round';c.lineCap='round';
    for(const [j,e] of parts.entries()){
      const sign=j?-1:1,n=lite?6:10;
      const phase=sign*t*2+j*Math.PI;
      const glow=c.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,e.color);glow.addColorStop(1,'transparent');
      c.globalAlpha=.44*burst;c.fillStyle=glow;c.fillRect(x-r,y-r,2*r,2*r);
      for(let i=0;i<n;i++){
        const g=tau*(i+j*.5)/n,dist=r*(.25+.75*u),h=dist*Math.sin(g),w=dist*Math.cos(g);
        let dx=w,dy=h,angle=g+Math.PI/2;
        switch(e.key){
          case 'fire':case 'lava':case 'ash':
            dx=w*.75;dy=(e.key==='ash'?-1:1)*(1-2*u)*r*.8+h*.34;angle=.21*Math.sin(i+t*8);break;
          case 'water':case 'sand':case 'mist':
            dx=(i/(n-1)-.5)*r*2;dy=Math.sin(g+t*6)*r*.23+(e.key==='mist'?-t*24:14);angle=0;break;
          case 'wind':case 'storm':case 'gravity':case 'void':{
            const k=g+phase*2,rad=e.key==='gravity'||e.key==='void'?r*(1-u):r*(.3+.65*i/n);
            dx=Math.cos(k)*rad;dy=Math.sin(k)*rad*.58+(i/n-.5)*r;angle=k;break;}
          case 'earth':case 'ice':case 'vine':case 'frost':
            dx=(i/(n-1)-.5)*r*1.55;dy=28-u*r*(.6+.5*Math.sin(i*4));angle=dx*.009;break;
          case 'spark':case 'sound':case 'metal':case 'crystal':case 'life':case 'sun':
            angle+=phase;break;
        }
        c.globalAlpha=burst*.74;c.strokeStyle=e.color;c.lineWidth=e.key==='vine'?4:1.7;
        c.beginPath();c.moveTo(x+dx*.22,y+dy*.22);
        if(e.key==='spark'||e.key==='storm'){
          c.lineTo(x+dx*.58+11,y+dy*.43);c.lineTo(x+dx*.53-9,y+dy*.69);
        }
        c.lineTo(x+dx,y+dy);c.stroke();
        glyph(c,e,x+dx,y+dy,8+7*burst,angle,burst);
      }
      arc(r*u,phase,phase+(mixed?Math.PI:tau),e.color,2+burst*2,burst);
      if(mixed)glyph(c,e,x+Math.cos(phase)*22,y+Math.sin(phase)*22,17,0,burst);
    }
    if(q.recipe){
      reaction(c,q,lite,burst);
      arc(r*clamp(t*1.8),0,tau,'#ffffff',2,burst);
      c.globalAlpha=burst;c.fillStyle='#ffffff';c.textAlign='center';c.font='bold 10px sans-serif';
      c.fillText(q.name,x,y-r*.65);
    }
  }
  function install({LIST,mkFx,targets,apply,world,report,sound,lite}){
    const fields=mkFx((q,dt)=>{
      if(!(dt>0)||q.done)return;
      q.done=true;
      const seen=new Set();
      for(const o of targets(q.x,q.y,q.r)){
        if(!o.bd||!o.seg?.connected||o.seg.gone||seen.has(o.bd))continue;
        const k={key:q.key,name:q.name,x:q.x,y:q.y,dir:o.x<q.x?-1:1};
        let hit=false;
        for(const effect of q.effects)if(apply(o,effect.mode,effect.n,k))hit=true;
        if(hit)seen.add(o.bd);
        if(seen.size>=6)break;
      }
      world(q);
      sound(q.recipe?'boom':q.parts.length===2?'crunch':'whoosh');
      report(q.name+(q.parts.length===1?' · Add another Fusion power inside the ring':' · Fusion'));
    },(c,q)=>draw(c,q,lite()));
    for(const e of elements){
      const suggestions=elements.filter(other=>recipes.has(pair(e.key,other.key)))
        .map(other=>other.name+' → '+recipes.get(pair(e.key,other.key)).name);
      const path=e.points.map(v=>v+12).join(' ');
      LIST.push({id:e.id,n:e.name,icon:'<path d="M'+path+'Z"/>',
        desc:e.desc+'. Mix with '+suggestions.join(' · ')+'.',
        hint:'Tap in Side view, then use a different Fusion power inside the ring within 8s.',
        cast(x,y){
          if(!Number.isFinite(x)||!Number.isFinite(y))return;
          let best=null,dist=reach;
          for(const f of fields){
            if(f.parts.length!==1||f.age>=lifetime)continue;
            const d=Math.hypot(x-f.x,y-f.y);
            if(d<=dist){best=f;dist=d;}
          }
          if(best)fields.splice(fields.indexOf(best),1);
          const parts=best&&best.parts[0]!==e?[best.parts[0],e].sort((a,b)=>a.i-b.i):[e];
          const mixed=parts.length===2,recipe=mixed?recipes.get(pair(parts[0].key,parts[1].key)):null;
          const name=recipe?.name||parts.map(v=>v.name).join(' + ');
          const effects=recipe?[...parts,recipe]:parts;
          if(fields.length>=18)fields.shift();
          fields.push({key:parts.map(v=>v.id).join('_'),parts,effects,recipe,name,x,y,age:0,
            dur:mixed?1.35:lifetime,r:recipe?94:mixed?76:reach});
        }});
    }
  }
  function affectProps(q,props,coat,damage,material){
    for(const p of props){
      if(!p||p.dead||p.fixed||p.hidden||p.type==='pool'||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
      const dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);
      if(d>q.r)continue;
      const force=(1-.7*d/q.r)*(q.recipe?1.25:1);
      let vx=0,vy=0;
      for(const e of q.parts){
        if(e.surface==='magnet'&&material(p)!=='metal')continue;
        if(e.surface)coat({prop:p,kind:e.surface,age:0,dur:e.key==='metal'?14:5,next:.8,x:q.x,y:q.y,name:q.name});
        const dir=dx<0?-1:1;
        if(e.key==='metal'||e.key==='gravity'){vx-=dx*1.6;vy-=dy*1.6;}
        else if(e.key==='wind'||e.key==='storm'||e.key==='lava')vy-=119;
        else if(e.key==='earth'||e.key==='ash')vy+=87;
        else if(e.key==='void'){vx-=(p.vx||0)*1.7;vy-=(p.vy||0)*1.7;}
        else if(e.key!=='life'&&e.key!=='mist'){vx+=dir*55;vy-=18;}
      }
      p.vx=Math.max(-320,Math.min(320,(p.vx||0)+vx*force));
      p.vy=Math.max(-340,Math.min(280,(p.vy||0)+vy*force));
      const op=q.parts.some(e=>e.key==='crystal')?'shear':q.parts.some(e=>e.surface==='hot')?'heat':
        q.parts.some(e=>e.surface==='charged')?'shock':q.parts.some(e=>e.key==='earth'||e.key==='sound')?'impact':null;
      if(op)damage({...q,op},p,.56*force);
    }
  }
  return {elements,ids:elements.map(e=>e.id),recipes,install,affectProps};
})();
