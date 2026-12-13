// Affliction Protocol: original Canvas art based on recognizable fictional moves.
// All timings and damage values belong to the fictional Sandbox simulation.
window.BL_INSTALL_AFFLICTIONS = function installAfflictions(api){
  'use strict';
  const {LIST,mkFx,targets,rig,damage,report,sound}=api, tau=2*Math.PI;
  const colors={
    ink:[16,11,25],paper:[255,244,222],violet:[132,54,201],violetLit:[226,158,253],
    blackPlum:[44,21,66],purple:[163,87,209],silver:[214,225,226],
    iris:[253,224,218],red:[182,43,48],darkRed:[67,15,28],
    ice:[106,204,243],iceLight:[226,250,255],blue:[31,98,157],
    fire:[250,97,46],gold:[255,188,62],ash:[87,62,59]
  };
  const L=new Set(['uarm','farm','hand','thigh','shin','foot']);
  const fractureLimb=new Set(['uarm','farm','thigh','shin']);
  const limbKey=s=>String(s.side)+(['uarm','farm','hand'].includes(s.kind)?':arm':':leg');
  const defs=[
    {id:'gutterbloom',name:'Gutterbloom',effect:'Spreading poison',target:'body',ref:'Magellan’s Poison Hydra',at:.57,dur:6.7,interval:.42,
      icon:'M3 19c5-7 2-9 0-13m9 14V5m9 14c-5-7-2-9 0-13M2 6h3m5-1h4m5 1h3'},
    {id:'widowglass',name:'Widowglass',effect:'Limb-paralyzing venom',target:'limb',ref:'Sasori’s poisoned needles',at:.32,dur:4.85,interval:.24,
      icon:'M4 19 19 4m-9 15L22 7M2 13 14 1m-2 5h5'},
    {id:'pressure_crown',name:'Pressure Crown',effect:'Head-burst finisher',target:'head',ref:'Victoria Neuman’s head pop',at:.78,dur:1.72,interval:10,
      icon:'M5 11c4-6 10-6 14 0-4 6-10 6-14 0m7-2v4m6 4 3 2M3 3l3 3m12 0 3-3'},
    {id:'marrow_lattice',name:'Marrow Lattice',effect:'Freezes and fractures a limb',target:'limb',ref:'Sub-Zero’s freeze-and-shatter attacks',at:1.04,dur:2.15,interval:10,
      icon:'M12 2v20M4 7l16 10M4 17 20 7m-8 0 5 5-5 5-5-5z'},
    {id:'kiln_brand',name:'Kiln Brand',effect:'Escalating local burn',target:'body',ref:'Roy Mustang’s ignition snap',at:.34,dur:2.9,interval:.38,
      icon:'M12 3c4 4 1 6 6 7 6 4 2 11-5 11S3 17 6 12c0 3 3 3 3 0 2-3 3-6 3-9z'}
  ];
  const cap=(x,lo=0,hi=1)=>Math.max(lo,Math.min(x,hi));
  const mix=(a,b,t)=>a+(b-a)*t, ease=t=>1-(1-cap(t))**3;
  const rgba=(k,a=1)=>'rgba('+colors[k].join(',')+','+cap(a)+')';
  const seed=(n)=>{const x=Math.sin(n*148.532+3.14)*16319.718;return x-Math.floor(x);};
  const polar=(x,y,r,a)=>[x+Math.cos(a)*r,y+Math.sin(a)*r];
  function path(c,p,closed){c.beginPath();for(let i=0;i<p.length;i++)c[i?'lineTo':'moveTo'](...p[i]);if(closed)c.closePath();}
  function poly(c,p,k,a){path(c,p,true);c.fillStyle=rgba(k,a);c.fill();}
  function ink(c,p,k,a,w){path(c,p,false);c.strokeStyle=rgba(k,a);c.lineWidth=w;c.stroke();}
  function dot(c,x,y,rx,ry,k,a,angle=0){
    c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),angle,0,tau);c.fillStyle=rgba(k,a);c.fill();
  }
  function blend(c,x,y,r,k,a){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(k,a));g.addColorStop(.52,rgba(k,a*.36));g.addColorStop(1,rgba(k,0));
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function splinters(c,q,t,n,palette,speed,dy){
    for(let i=0;i<n;i++){
      const h=seed(q.seed+i), ang=i*tau/n+h*.44;
      const d=t*(speed*(.39+h*.92)), x=q.hit.x+Math.cos(ang)*d, y=q.hit.y+Math.sin(ang)*d+t*t*dy;
      if(y>2)continue;
      const w=(2+4*h)*Math.max(.20,1-t);
      poly(c,[polar(x,y,w*2,ang+t*2),polar(x,y,w,ang+2.1),polar(x,y,w*.6,ang-2.1)],palette[i%palette.length],Math.max(0,1-t*1.37)*(.65+h*.35));
    }
  }
  function hydra(c,q){
    const p=q.pose,a=q.age,inflow=ease(a/.56),out=cap((q.dur-a)/.54);
    const organ=p.nodes?.length?p.nodes:[p];
    if(a<1.38){
      // Three solid liquid-dragon heads rise from a shared pool. Eyes and mouths are cut into each head.
      const rise=ease(a/.53),join=ease((a-.46)/.46),opacity=cap(a*7)*cap((1.42-a)*2.8);
      dot(c,p.x,p.y+22,44*rise+3,8+rise*4,'blackPlum',.61*opacity);
      for(const i of [-1,0,1]){
        const tx=p.x+i*43*rise*(1-.8*join), ty=p.y-28-(i===0?43:17)*rise+42*join+Math.sin(a*7+i)*5;
        const cy=Math.max(-172,ty);
        const bx=p.x+i*12,by=p.y+27,c1x=bx+i*49-4*Math.sin(a*9),c1y=p.y+6,c2x=tx-i*32+6*Math.sin(a*8+i),c2y=cy+29;
        c.beginPath();c.moveTo(bx,by);c.bezierCurveTo(c1x,c1y,c2x,c2y,tx,cy);
        c.lineWidth=i===0?17:13;c.strokeStyle=rgba('blackPlum',opacity);c.stroke();
        c.lineWidth=i===0?10:8;c.strokeStyle=rgba('violet',opacity);c.stroke();
        c.beginPath();c.moveTo(bx-1,by-4);c.bezierCurveTo(c1x-2,c1y-5,c2x-3,c2y,tx-3,cy-1);
        c.lineWidth=1.7;c.strokeStyle=rgba('violetLit',opacity*.65);c.stroke();
        for(let j=0;j<5;j++){
          const g=seed(j+13*i),fall=(a*(1.55+(j%2)*.30)+g)%1;
          dot(c,tx+(g-.5)*23+Math.sin(fall*3.5+i)*5,cy+10+fall*41,1.2+g*1.5,2.0+g*2.5,j%2?'violet':'blackPlum',opacity*(1-fall),g*.5);
        }
        c.save();c.translate(tx,cy);c.rotate(i*.30+.09*Math.sin(a*8));
        const face=[[-16,3],[-15,-6],[-22,-15],[-9,-11],[-5,-18],[2,-12],[14,-10],[21,-2],[14,9],[-5,12],[-13,8]];
        poly(c,face,'blackPlum',opacity);poly(c,[[-16,1],[-8,-11],[3,-10],[15,-7],[19,-2],[9,2],[-3,1]],'violet',opacity);
        ink(c,[[-13,2],[-7,-7],[2,-8],[13,-6]],'violetLit',opacity*.70,1.15);
        poly(c,[[-10,6],[-3,8],[6,8],[12,4],[5,10],[-5,12]],'purple',opacity*.61);
        poly(c,[[3,-5],[13,-5],[8,-1],[4,-1]],'violetLit',opacity);
        ink(c,[[-1,5],[8,5],[17,1]],'ink',opacity,2.5);
        for(let j=0;j<3;j++)poly(c,[[1+j*4,4],[2+j*4,8],[4+j*4,4]],'paper',opacity*.76);
        c.restore();
      }
    }
    if(a<q.def.at)return;
    for(let i=0;i<organ.length;i++){
      const n=organ[i],len=Math.hypot(n.x-p.x,n.y-p.y),k=cap((a-.24-i*.09)/1.1);
      if(k<=0)continue;
      const pts=[];
      for(let j=0;j<=8;j++){const u=j*k/8;pts.push([mix(p.x,n.x,u)+Math.sin(j*2.4+i)*Math.min(5,len*.16)*Math.sin(u*Math.PI),mix(p.y,n.y,u)]);}
      ink(c,pts,'blackPlum',.56*out,4);ink(c,pts,'purple',.83*out,1.65);
      const z=pts[Math.floor((a*14+i*3)%pts.length)];dot(c,...z,2,1.7,'violetLit',.84*out);
      if(k>.86)dot(c,n.x,n.y,7+2*Math.sin(a*11+i),4,'violet',.26*out,Math.sin(i)*.6);
    }
    blend(c,p.x,p.y,24,'violet',.38*inflow*out);
    if(q.flash>0)dot(c,p.x,p.y,3+q.flash*7,3+q.flash*6,'violetLit',q.flash*.66);
  }
  function venom(c,q){
    const p=q.pose,a=q.age,edge=cap((q.dur-a)/.40);
    if(a<.87){
      const build=ease(a/.20),travel=ease((a-.08)/.27),f=cap((.9-a)*3.5);
      for(let i=0;i<7;i++){
        const s=i-3, y=p.y+s*3.5+(1-travel)*s*5, x=p.x-108+i*3+109*travel;
        ink(c,[[x-39*build,y-s*2],[x-10,y]],'purple',f*.43,1.8);
        poly(c,[[x+6,y],[x-7,y+1.7],[x-11,y],[x-7,y-1.7]],'silver',f);
        if(s)poly(c,[[x-10,y],[x-15,y+s*.56],[x-8,y+s*.26]],'violetLit',f*.49);
      }
    }
    if(a<.32)return;
    const angle=Math.atan2(p.by-p.ay,p.bx-p.ax),len=Math.max(12,Math.hypot(p.bx-p.ax,p.by-p.ay));
    c.save();c.translate(p.x,p.y);c.rotate(angle);
    const u=ease((a-.32)/1.3), w=(p.r||8)*.64;
    for(let i=-1;i<=1;i++){
      const pts=[];
      for(let k=0;k<=9;k++){const s=(k/9-.5)*len*.94*u;pts.push([s,Math.sin(k*1.8+i+a*1.7)*w*.52+i*w*.51]);}
      ink(c,pts,'blackPlum',edge*.82,3.2);ink(c,pts,'violetLit',edge*(.43+q.flash*.45),.9);
      for(let j=1;j<4;j++){const n=pts[j*2];dot(c,n[0],n[1],1.7,1.15,'purple',edge*.78);}
    }
    dot(c,0,0,6,3.5,'blackPlum',edge*.66);
    dot(c,-2,0,1.25,1.25,'violetLit',edge);dot(c,2,0,1.25,1.25,'violetLit',edge);
    c.restore();
  }
  function crown(c,q){
    const p=q.pose,a=q.age;
    if(!q.hit){
      const t=ease(a/q.def.at),alpha=cap(a*9);
      // Almost silent build-up. The bright eye-level marks squeeze inward before the snap.
      const d=14*(1-t)+4;
      for(const m of [-1,1]){
        poly(c,[[p.x+m*(d+18),p.y-4],[p.x+m*(d+4),p.y-1],[p.x+m*d,p.y+1],[p.x+m*(d+8),p.y+2]],'darkRed',alpha*.62);
        ink(c,[[p.x+m*(d+10),p.y-1],[p.x+m*d,p.y]],'iris',alpha*(.35+.52*t),1.4);
      }
      dot(c,p.x+2,p.y,2.1+t*1.3,.9+t*.36,'iris',alpha*.93);
      if(a>.52){blend(c,p.x,p.y,20,'red',.47*alpha);dot(c,p.x,p.y,7+t*3,4+t*2,'darkRed',.35);}
      return;
    }
    const t=a-q.def.at, f=cap(1-t/1.03);
    if(t<.23){
      const x=q.hit.x,y=q.hit.y,r=12+40*ease(t/.22);
      blend(c,x,y,r,'red',.68*f);
      for(let i=0;i<13;i++){
        const g=i*tau/13,r0=r*(.58+seed(i)*.15);
        poly(c,[polar(x,y,r0,g-.07),polar(x,y,r,g),polar(x,y,r0*.88,g+.15)],i%4?'red':'iris',f*.87);
      }
    }
    splinters(c,q,t,18,['red','darkRed','iris','darkRed'],83,94);
  }
  function lattice(c,q){
    const p=q.pose,a=q.age,reach=ease(a/.73);
    if(q.hit){splinters(c,q,a-q.def.at,24,['ice','iceLight','blue'],91,57);return;}
    const angle=Math.atan2(p.by-p.ay,p.bx-p.ax),w=(p.r||8)*1.42,l=Math.max(18,Math.hypot(p.bx-p.ax,p.by-p.ay)+11);
    c.save();c.translate(p.x,p.y);c.rotate(angle);
    const body=[[-l*.52*reach,-w*.61],[-l*.28*reach,-w], [l*.18*reach,-w*.83],[l*.55*reach,-w*.34],
      [l*.49*reach,w*.66],[l*.02,w],[-l*.38*reach,w*.82]];
    poly(c,body,'blue',reach*.64);
    poly(c,[body[0],body[1],body[2],[0,w*.34]],'ice',reach*.78);
    poly(c,[[0,w*.34],body[2],body[3],body[4],body[5]],'iceLight',reach*.52);
    ink(c,[...body,body[0]],'iceLight',reach*.88,1.1);
    for(const d of [-1,1]){
      const k=reach*(a>.72?1:.7);
      poly(c,[[d*l*.12,-w*.21],[d*l*.27,-w*.57],[d*l*.47,-w*1.45*k],[d*l*.49,w*.27]],'ice',.89*k);
      ink(c,[[d*l*.47,-w*1.45*k],[d*l*.27,-w*.57],[d*l*.12,-w*.21]],'iceLight',k,1);
    }
    if(a>.55){
      const t=ease((a-.55)/.43);
      ink(c,[[-l*.19,-w*.92],[-l*.04,-w*.22],[-l*.14,w*.03],[l*.12,w*.87*t]],'ink',t*.89,2.2);
      ink(c,[[-l*.18,-w*.90],[-l*.03,-w*.22],[-l*.13,w*.02],[l*.12,w*.84*t]],'iceLight',t*.9,1);
    }
    c.restore();
  }
  function kiln(c,q){
    const p=q.pose,a=q.age, t=a-q.def.at;
    if(t<0){
      const u=ease(a/q.def.at);ink(c,[[p.x-54*(1-u),p.y+3],[p.x-32*(1-u),p.y-2],[p.x,p.y]],'gold',u*.9,1.25);
      poly(c,[[p.x,p.y-6*u],[p.x+7*u,p.y],[p.x,p.y+4*u],[p.x-4*u,p.y]],'paper',u);return;
    }
    const f=cap(1-t/(q.dur-q.def.at)), hot=Math.exp(-t*2.0);
    const baseY=Math.min(0,p.y+13);
    blend(c,p.x,p.y,28+32*hot,'fire',f*.43);
    for(let i=0;i<7;i++){
      const x=p.x+(i-3)*5.3,len=(26+70*hot)*(i%3+1)/3, w=(5+hot*9)*(1-i*.044);
      const s=Math.sin(a*18+i*2),v=Math.sin(a*22+i);
      c.beginPath();c.moveTo(x-w,baseY);
      c.bezierCurveTo(x-w*1.9,baseY-len*.18,x+w*.77,baseY-len*.5,x-w*.19+s*8,baseY-len);
      c.bezierCurveTo(x+w*1.15+v*6,baseY-len*.76,x+w*1.73,baseY-len*.58,x+w*.85,baseY-len*.45);
      c.quadraticCurveTo(x+w*1.7,baseY-len*.19,x+w,baseY);
      c.closePath(); c.fillStyle=rgba(i%3===0?'gold':'fire',f*(.57+hot*.42));c.fill();
      if(i%2===1){
        c.beginPath();c.moveTo(x-w*.54,baseY);
        c.quadraticCurveTo(x-w*.64,baseY-len*.24,x+w*.36+v*3,baseY-len*.63);
        c.bezierCurveTo(x+w*.74,baseY-len*.48,x+w*.16,baseY-len*.27,x+w*.42,baseY);
        c.closePath();c.fillStyle=rgba(i%3===1?'paper':'gold',f*(.37+hot*.59));c.fill();
      }
    }
    for(let i=0;i<4;i++){
      const u=(t*.66+i*.23)%1;
      dot(c,p.x+Math.sin(a*3+i)*7,baseY-42-u*28,5+u*6,3.4+u*5,'ash',f*(1-u)*.37,Math.sin(i+a));
    }
    for(let i=0;i<14;i++){
      const h=seed(q.seed+i), u=(t*(1.1+i%3*.19)+h)%1;
      dot(c,p.x+(h-.5)*(21+u*37),baseY-u*(43+h*34),1+h*1.9,1+h*2.3,i%3?'gold':'ash',f*(1-u)*.83);
    }
  }
  const arts=[hydra,venom,crown,lattice,kiln];
  const FX=mkFx((q,dt)=>{
    if(dt<=0)return;
    const d=q.def,pose=rig(q.o);
    if(pose)q.pose=pose;
    else if(!q.hit)return true;
    q.flash=Math.max(0,q.flash-dt*3.5);
    if(q.age<d.at && d.id==='marrow_lattice')damage(q.o,'freeze',dt);
    if(q.age<q.next)return;
    q.next+=d.interval;
    if(d.id==='gutterbloom'){
      if(!damage(q.o,'poison',Math.min(1,q.age/3.3)))return true;
    }else if(d.id==='widowglass'){
      if(!q.landed)damage(q.o,'inject',1);
      if(!damage(q.o,'venom',1))return true;
    }else if(d.id==='pressure_crown'||d.id==='marrow_lattice'){
      if(!damage(q.o,d.id==='pressure_crown'?'burst':'fracture',1))return true;
      q.hit={x:q.pose.x,y:q.pose.y};
    }else if(!damage(q.o,'burn',q.landed?4.5:7))return true;
    q.flash=1;
    if(!q.landed){
      report(d.name+' · '+d.effect.toLowerCase());
      sound(d.id==='pressure_crown'?'crunch':d.id==='marrow_lattice'?'crunch':d.id==='kiln_brand'?'boom':d.id==='widowglass'?'slice':'splash',.62);
    }
    q.landed=true;
  },(c,q)=>{
    if(!q.pose)return;
    c.save();c.lineJoin='round';c.lineCap='round';
    arts[q.index](c,q);
    c.restore();
  });
  for(const [index,d] of [...defs.entries()].reverse()){
    LIST.unshift({id:'aff_'+d.id,n:d.name,response:d.effect,
      icon:'<path d="'+d.icon+'"/>',desc:d.effect+' · '+d.ref,
      hint:d.effect+' · Tap '+(d.target==='limb'?'a limb':d.target==='head'?'the head':'the dummy')+' in Side view',
      cast(x,y){
        if(!Number.isFinite(x)||!Number.isFinite(y))return;
        const near=targets(x,y,d.target==='body'?27:15);
        const o=near.find(o=>o.seg.connected!==false&&(d.target==='body'||(d.target==='head'?o.seg.kind==='head':(d.id==='marrow_lattice'?fractureLimb:L).has(o.seg.kind))));
        if(!o){report(d.name+' · no target (tap '+(d.target==='body'?'the dummy':d.target==='head'?'the head':'a limb')+')');return;}
        if(FX.some(q=>q.def===d&&q.o.bd===o.bd&&(d.target!=='limb'||limbKey(q.o.seg)===limbKey(o.seg))))return;
        const p=rig(o);if(!p)return;
        if(FX.length>=24)FX.shift();
        FX.push({o,index,def:d,pose:p,age:0,dur:d.dur,next:d.at,seed:x*.038+y*.04+index*37,flash:0});
        sound(d.id==='pressure_crown'?'tick':d.id==='kiln_brand'?'tick':'whoosh',.23);
      }
    });
  }
};
