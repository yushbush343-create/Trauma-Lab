// Canon Powers art pass. Original material studies, rendered entirely in the lab canvas.
window.BL_CANON_FX = (() => {
  'use strict';
  const mats={
    amaterasu:['#ff9280','#ba3348','#1a0c22',true,'ash'],
    rasenshuriken:['#ecffff','#69d9ff','#225a84',true,'wind'],
    chidori:['#f4feff','#529dff','#212565',true,'electric'],
    sand_coffin:['#fff0c0','#c58b47','#392229',false,'sand'],
    planetary_devastation:['#ffc370','#bc6059','#343241',true,'stone'],
    gum_gum_gatling:['#ffe3b1','#e78c54','#64232a',true,'blunt'],
    shambles:['#e7ffff','#59bddf','#0a263a',false,'field'],
    slave_arrow:['#fff0f0','#f35595','#582044',false,'hearts'],
    destructo_disc:['#fff8c4','#ffc43e','#713818',true,'slash'],
    special_beam_cannon:['#fffbe6','#d89bff','#44226c',true,'pierce'],
    spirit_bomb:['#ffffef','#6de1ff','#244ba4',true,'blast'],
    hollow_purple:['#ffedff','#a969ff','#45266e',true,'voidBlast'],
    dismantle:['#fff6ed','#f07778','#451724',true,'slash'],
    malevolent_shrine:['#ffdec8','#cc4058','#460f27',true,'shrine'],
    unlimited_void:['#e4feff','#9b92ff','#171139',false,'field'],
    star_finger:['#fff4cf','#d68df9','#503372',true,'pierce'],
    emerald_splash:['#e0fff2','#42e9a0','#174d52',true,'glass'],
    ice_ball:['#e2ffff','#70bdfb','#245a9a',false,'ice'],
    bloodbending:['#ffcdc0','#a74150','#3e2030',false,'bind'],
    force_lightning:['#f8fdff','#949dff','#323782',true,'electric'],
    acid_spit:['#eaff91','#8fd344','#263629',true,'acid']
  };
  const materials=Object.freeze(Object.fromEntries(Object.entries(mats).map(([id,[hot,mid,dark,harm,kind]])=>[id,{hot,mid,dark,harm,kind}])));
  const PI=Math.PI,TAU=2*PI;
  const C=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
  const lerp=(a,b,u)=>a+(b-a)*u;
  const E=x=>1-(1-C(x))**3,S=x=>C(x)**2*(3-2*C(x));
  const pr=n=>{const v=Math.sin(n*24.799+13.4)*12749.153;return v-Math.floor(v)};
  const p=(x,y,r,a,s=1)=>[x+Math.cos(a)*r,y+Math.sin(a)*r*s];
  const pts=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
  const rgba=(h,a)=>'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+C(a)+')';
  function path(c,arr,closed){c.beginPath();for(let i=0;i<arr.length;i++) c[i?'lineTo':'moveTo'](...arr[i]);if(closed)c.closePath();}
  function fill(c,arr,k,a=1){if(arr.length<3)return;path(c,arr,true);c.globalAlpha=C(a);c.fillStyle=k;c.fill();}
  function ink(c,arr,k,w=1,a=1){if(arr.length<2)return;path(c,arr);c.globalAlpha=C(a);c.strokeStyle=k;c.lineWidth=Math.max(.1,w);c.stroke();}
  function oval(c,x,y,rx,ry,k,a=1,g=0){
    c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),g,0,TAU);c.globalAlpha=C(a);c.fillStyle=k;c.fill();
  }
  function box(c,x,y,w,h,k,a=1){c.globalAlpha=C(a);c.fillStyle=k;c.fillRect(x,y,w,h);}
  function rot(c,x,y,a,f){c.save();c.translate(x,y);c.rotate(a);f();c.restore();}
  function linear(c,x,y,xx,yy,stops){const g=c.createLinearGradient(x,y,xx,yy);for(const [t,k] of stops)g.addColorStop(t,k);return g;}
  function radial(c,x,y,r,stops,dx=0,dy=0){const g=c.createRadialGradient(x+dx,y+dy,0,x,y,Math.max(.15,r));for(const [t,k] of stops)g.addColorStop(t,k);return g;}
  function light(c,x,y,r,k,a,stretch=1){
    if(a<.01)return;
    c.save();c.translate(x,y);c.scale(1,stretch);
    const g=radial(c,0,0,r,[[0,rgba(k,.60)],[.16,rgba(k,.35)],[.57,rgba(k,.12)],[1,rgba(k,0)]]);
    box(c,-r,-r,2*r,2*r,g,a);c.restore();
  }
  function rim(c,x,y,r,k,w,a,sy=1,t0=0,t1=TAU){ink(c,pts(27,u=>p(x,y,r,lerp(t0,t1,u),sy)),k,w,a);}
  function ovalBand(c,x,y,r,k,w,a,t,sy=.55){for(let j=0;j<5;j++) rim(c,x,y,r*(.91+j*.033),k,w*(j===2?1:.46),a*(1-j*.14),sy,t+j*.14,TAU+t-j*.10);}
  function streak(c,ax,ay,bx,by,w,m,a,seed=0){
    const vx=bx-ax,vy=by-ay,d=Math.hypot(vx,vy)||1,nx=-vy/d,ny=vx/d;
    const tp=pts(12,(u,i)=>[lerp(ax,bx,u)+nx*Math.sin(u*PI)*Math.sin(i*1.9+seed)*w*.14,lerp(ay,by,u)+ny*Math.sin(u*PI)*Math.sin(i*1.9+seed)*w*.14]);
    const hull=[...tp.map(([x,y],i)=>[x+nx*w*(.20+.62*Math.sin((i/12)*PI)),y+ny*w*(.20+.62*Math.sin((i/12)*PI))]),...tp.map(([x,y],i)=>[x-nx*w*(.10+.44*Math.sin((i/12)*PI)),y-ny*w*(.10+.44*Math.sin((i/12)*PI))]).reverse()];
    fill(c,hull,m.mid,a*.70);ink(c,tp,m.dark,w*.90,a*.55);ink(c,tp,m.hot,w*.38,a*.94);
  }
  function star(c,x,y,r,k,a,t=0,n=6){
    fill(c,pts(n*2,(u,i)=>p(x,y,r*(i%2?.16:1),u*TAU+t)),k,a);
  }
  function cluster(c,x,y,t,sz,m,a,kind,q){
    if(a<.005||t<0||t>.83)return;
    const u=t/.83, num=q?.lite?8:kind==='blast'?23:15;
    const floor=q?.floorY??0;
    for(let i=0;i<num;i++){
      const th=i*TAU/num+pr(i+72)*.53,r=sz*(.42+pr(i+17)*1.03),d=r*(.13+1.12*E(u));
      const cx=x+d*Math.cos(th),cy=y+d*Math.sin(th)*.70+26*u*u;
      if(cy>floor+9)continue;
      const l=(2+sz*.105*pr(i+12))*(1-u*.66),w=l*(kind==='ash'?.64:.27);
      if(kind==='ash'||kind==='sand'){
        oval(c,cx,cy,l,w,m.mid,a*(1-u)*.69,th);oval(c,cx,cy,l*.48,w*.49,m.hot,a*(1-u)*.54,th);
      }else{
        const g=th+u*1.5;
        fill(c,[p(cx,cy,l,g),p(cx,cy,w,g+1.55),p(cx,cy,l*.54,g+PI),p(cx,cy,w*.73,g-1.44)],i%4?m.mid:m.hot,a*(1-u));
        if(i%3===0)ink(c,[[cx,cy],p(cx,cy,l,g)],m.hot,.82,a*(1-u)*.92);
      }
    }
  }
  function arcBolt(c,x,y,tx,ty,w,m,a,s){
    const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)||1;
    const pp=pts(13,(u,i)=>{const o=(pr(i+s)*2-1)*15*Math.sin(u*PI);return [x+u*dx-dy/d*o,y+u*dy+dx/d*o];});
    ink(c,pp,m.dark,w*6.0,a*.33);ink(c,pp,m.mid,w*2.55,a*.68);ink(c,pp,m.hot,w,a);
    for(let i=3;i<12;i+=4){const [a0,b0]=pp[i],g=pr(i+s*3)*TAU,l=12+pr(i+s)*12;
      ink(c,[[a0,b0],p(a0,b0,l*.5,g+.47),p(a0,b0,l,g-.3)],m.mid,w*.47,a*.86);
    }
  }
  function smoke(c,x,y,r,t,k,a,n=7){
    for(let i=0;i<n;i++){
      const v=(t*(.37+.064*(i%3))+pr(i))%1,g=pr(i+42)*TAU;
      const xp=x+Math.cos(g)*r*(.25+.82*v),yp=y+Math.sin(g)*r*.40-v*27,w=3+r*(.2+.18*pr(i+10))*v;
      oval(c,xp,yp,w,w*.65,k,a*Math.sin(v*PI),g*.68);
    }
  }
  function crystal(c,x,y,n,m,a,g=0){
    rot(c,x,y,g,()=>{
      const s=n;
      const o=[[.02*s,-s],[-.61*s,-.14*s],[-.45*s,.53*s],[.14*s,.98*s],[.72*s,.17*s],[.43*s,-.53*s]];
      const shade=linear(c,-s,0,s,0,[[0,m.dark],[.47,m.mid],[.63,m.hot],[1,m.mid]]);
      fill(c,o,shade,a);fill(c,[o[0],o[2],o[4],o[5]],m.hot,a*.31);
      ink(c,[o[0],o[1],o[2],o[3],o[4],o[5],o[0],o[3]],m.hot,.90,a*.77);
    });
  }
  function globe(c,x,y,r,m,t,a,ex=1){
    const b=radial(c,x,y,r,[[0,m.hot],[.26,m.hot],[.51,m.mid],[.83,m.dark],[1,rgba(m.dark,.06)]],-r*.22,-r*.27);
    light(c,x,y,r*2.5,m.mid,a*.68,.78);oval(c,x,y,r,r*ex,b,a);
    rim(c,x,y,r*.83,m.hot,1.15,a*.62,ex,t,t+PI*.84);rim(c,x,y,r*.65,m.mid,1.45,a,ex,-t,-t+PI*.42);
    for(let i=0;i<7;i++){const g=i*TAU/7+t,rr=r*(.4+pr(i+7)*.49);oval(c,...p(x,y,rr,g,ex),1.3,1,m.hot,a*.61);}
  }
  function slash(c,x,y,width,tilt,m,a){
    const spine=pts(19,u=>[x+(u-.5)*width,y+(u-.5)*tilt+Math.sin(u*PI)*6]);
    const tail=[...spine].reverse().map(([px,py],idx)=>[px,py-6*Math.sin(idx*PI/19)]);
    const g=linear(c,x-width*.5,y,x+width*.5,y,[[0,rgba(m.mid,0)],[.23,m.mid],[.49,m.hot],[.77,m.mid],[1,rgba(m.mid,0)]]);
    fill(c,[...spine,...tail],g,a);ink(c,spine,m.hot,.96,a*.88);
  }
  function fist(c,x,y,r,m,a,fingers=0){
    const g=linear(c,x,y-r,x,y+r,[[0,m.hot],[.30,m.mid],[.76,m.dark],[1,m.mid]]);
    fill(c,[[x-r*1.24,y+r*.33],[x-r*.87,y-r*.10],[x-r*.58,y-r*.64],[x+r*.53,y-r*.69],[x+r,y-r*.47],[x+r*.98,y+r*.44],[x+r*.54,y+r*.69],[x-r*.52,y+r*.71]],g,a);
    ink(c,[[x-r*.58,y-r*.64],[x+r*.53,y-r*.69],[x+r,y-r*.47]],m.hot,.9,a*.87);
    for(let j=-1;j<=1;j++)ink(c,[[x+r*.63,y+j*r*.29],[x+r*.8,y+j*r*.22],[x+r*.94,y+j*r*.26]],m.dark,1.02,a*.78);
    if(fingers)for(let j=0;j<2;j++)streak(c,x+r*.36,y+(j-.5)*5,x+r+fingers,y+(j-.64)*5-1,2.3,m,a,j);
  }
  function heart(c,x,y,r,m,a){
    const arr=pts(28,s=>{const a=s*TAU;return [x+r*.06*16*Math.sin(a)**3,y-r*.060*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];});
    fill(c,arr,linear(c,x,y-r,x,y+r,[[0,m.hot],[.39,m.mid],[1,m.dark]]),a);
    ink(c,arr,m.hot,.8,a*.85);
  }
  function rigGlaze(c,h,m,a,t,kind){
    if(!h?.bones?.length){oval(c,h?.x||0,h?.y||0,9,17,m.mid,a);return;}
    for(let i=0;i<h.bones.length;i++){
      const [ax,ay,bx,by,w]=h.bones[i],dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d,g=Math.atan2(dy,dx);
      const offset=w*.43;
      if(kind==='ice'){
        ink(c,[[ax,ay],[bx,by]],m.dark,w+5,a*.51);
        ink(c,[[ax,ay],[bx,by]],m.mid,w+2,a*.86);
        ink(c,[[ax+nx*offset,ay+ny*offset],[bx+nx*offset,by+ny*offset]],m.hot,.91,a*.87);
        if(i%2===0)crystal(c,lerp(ax,bx,.54),lerp(ay,by,.54),w*.65+3,m,a*.88,g-PI*.47);
      }else{
        ink(c,[[ax,ay],[bx,by]],m.dark,w+2,a*.35);ink(c,[[ax,ay],[bx,by]],m.mid,w,a*.89);
        ink(c,[[ax+nx*offset*.68,ay+ny*offset*.68],[bx+nx*offset*.68,by+ny*offset*.68]],m.hot,.85,a*.69);
        if(i%2===0)ink(c,[[ax,ay],[lerp(ax,bx,.47)+nx*2,lerp(ay,by,.47)+ny*2],[bx,by]],m.dark,1,a*.76);
      }
    }
  }
  function domainEdge(c,q,m,b,pre){
    const r=q.r??(q.key==='unlimited_void'?100:127),x=q.x,y=q.y,t=q.age;
    const close=S((t-q.dur+.85)/.85),radius=Math.max(.1,r*pre);
    const color=q.key==='unlimited_void'?'#a59dff':'#da6577';
    // Circular side-view boundary reflects the actual Euclidean target range.
    rim(c,x,y,radius,color,1.1,b*.53,1);
    for(let i=0;i<(q.lite?8:12);i++){
      const g=i*TAU/(q.lite?8:12),a=g+t*.045;
      ink(c,[p(x,y,radius*.95,a),p(x,y,radius,a)],m.hot,1,b*.72);
      if(close>0)ink(c,[p(x,y,radius*(1-close*.75),g),p(x,y,radius*(1-close*.75)+5,g+.07)],'#e9d7f0',1.2,b*close);
    }
    return close;
  }
  // A second material layer, keyed to the actual move, with no additional gameplay hits.
  function drawDetail(c,q){
    const m=materials[q.key];if(!m||q.cancelled||q.superseded||!q.landed)return false;
    const t=q.age,age=Math.max(0,t-(q.firstHit??q.at)),domain=q.key==='malevolent_shrine'||q.key==='unlimited_void';
    if(domain){
      const a=C((q.dur-t)*4);
      c.save();
      for(const v of (q.domainContacts||[]).slice(0,4)){
        if(q.key==='malevolent_shrine'){
          for(let j=0;j<2;j++){const g=t*1.7+j*PI;ink(c,[p(v.x,v.y,13,g-.3),p(v.x,v.y,23,g),p(v.x,v.y,13,g+.3)],m.mid,1.1,a*.68);}
        }else{
          const xx=v.bodyX??v.x,yy=(v.top??v.y-18)+8;
          for(let j=0;j<3;j++){const z=(t*.8+j/3)%1;rim(c,xx,yy,5+z*11,m.hot,.7,a*(1-z)*.7,.65,j*2+t*.4,j*2+t*.4+.85);}
        }
      }
      c.restore();return true;
    }
    if(age>=1.35)return false;
    // Acid may land on a surface without a body. Environmental hits are drawn at real prop marks.
    const contacts=q.key==='acid_spit'?(q.contacts||[]):q.key==='shambles'?[q.hit,q.other].filter(Boolean):[q.track||q.hit].filter(Boolean);
    if(!contacts.length)return false;
    const u=C(age/1.35),a=(1-u)*C(age*18+.18),d=12*u,drop=24*u*u;
    c.save();c.lineCap='round';c.lineJoin='round';
    for(const v of contacts.slice(0,4)){
      const x=v.x,y=v.y;
      const L=(v,k=m.hot,w=1,alpha=1)=>ink(c,v.map(([xx,yy])=>[x+xx,y+yy]),k,w,a*alpha);
      const P=(v,k=m.mid,alpha=1)=>fill(c,v.map(([xx,yy])=>[x+xx,y+yy]),k,a*alpha);
      const D=(xx,yy,r,k=m.mid,alpha=1,sy=1)=>oval(c,x+xx,y+yy,r,r*sy,k,a*alpha);
      switch(q.key){
        case 'amaterasu': // Black flame tongues peeling upward.
          for(let i=0;i<4;i++){const xx=(i-1.5)*6,yy=-d-i%2*4;P([[xx-4,yy+7],[xx-6,yy-3],[xx+1,yy-13],[xx+4,yy-2],[xx+3,yy+7]],'#160a16');L([[xx-4,yy+7],[xx-6,yy-3],[xx+1,yy-13]],m.mid,.85);}break;
        case 'rasenshuriken': // Tiny curved wind-cut trails.
          for(let i=0;i<5;i++){const g=i*TAU/5+t*5;L(pts(10,z=>p(0,0,8+z*(14+d),g+z*.9)),m.hot,.9);}break;
        case 'chidori': // Narrow branching contact discharge.
          for(let i=0;i<4;i++){const g=i*TAU/4;L([p(0,0,2,g),p(0,0,8,g+.3),p(0,0,14,g-.2),p(0,0,21+d,g)],i%2?m.mid:m.hot,1.3);}break;
        case 'sand_coffin': // Granular bands compact downward.
          for(let i=0;i<6;i++){const xx=(i-2.5)*5;D(xx,7+drop*.4,1.8,m.hot,.8,.6);L([[xx-2,-4],[xx+1,2],[xx,7+drop*.4]],m.dark,.8);}break;
        case 'planetary_devastation': // Curved inward-flowing pebble paths.
          for(let i=0;i<4;i++){const g=i*TAU/4+t;L(pts(12,z=>p(0,0,24-z*16,g+z*.9)),m.mid,1.1);const [xx,yy]=p(0,0,20-d,g);P([[xx-3,yy],[xx+1,yy-3],[xx+3,yy+2]],m.dark);}break;
        case 'gum_gum_gatling': // Distinct knuckle compression beats.
          for(let i=0;i<4;i++){const xx=(i%2?1:-1)*(5+d*.5),yy=(i-1.5)*6;D(xx,yy,4,m.mid,.8,.68);L([[xx-2,yy-2],[xx+2,yy-2]],m.hot,1.2);}break;
        case 'shambles': // Swap endpoint aperture corners.
          for(let i=0;i<4;i++){const g=i*PI*.5+t*.9;L([p(0,0,9+d,g-.26),p(0,0,13+d,g),p(0,0,9+d,g+.26)],m.hot,1.3);}break;
        case 'slave_arrow': // Stone facets spread around the touched point.
          for(let i=0;i<4;i++){const g=i*PI*.5,[xx,yy]=p(0,0,6+d*.2,g);P([[xx-3,yy-4],[xx+3,yy-2],[xx+4,yy+4],[xx-2,yy+3]],'#77717a',.9);L([[xx-3,yy-4],[xx+3,yy-2]],'#e3dedb',.8);}break;
        case 'destructo_disc': // Thin rotating tangent arc.
          L(pts(16,z=>[Math.cos(z*PI*1.25-.3+t*5)*(18+d),Math.sin(z*PI*1.25-.3+t*5)*5]),m.hot,1.4);L([[-20,-1],[22+d,1]],m.mid,.8);break;
        case 'special_beam_cannon': // Twin helical beam exit wake.
          for(const k of [-1,1])L(pts(18,z=>[(z-.5)*(44+d),k*Math.sin(z*TAU*1.7-t*10)*5]),k>0?m.hot:m.mid,1.3);break;
        case 'spirit_bomb': // Radially displaced blast fragments.
          for(let i=0;i<6;i++){const g=i*TAU/6;L([p(0,0,8+d,g),p(0,0,18+d*2,g)],m.hot,1.7);const [xx,yy]=p(0,0,23+d,g);D(xx,yy,1.6,m.mid);}break;
        case 'hollow_purple': // Opposing attraction/repulsion wakes.
          for(const k of [-1,1])L(pts(14,z=>[k*(5+z*(24+d)),Math.sin(z*PI)*k*10]),k<0?'#729cff':'#f67b9d',1.7);L([[-20,0],[24+d,0]],m.hot,1.1);break;
        case 'dismantle': // Brief, nearly invisible cut edge only.
          L([[-10,-7],[0,0],[11,8]],m.hot,.6,.55);break;
        case 'star_finger': // Two parallel narrow contact traces.
          for(const k of [-1,1]){L([[-18,k*3],[4,k*2],[10+d*.4,k*2]],m.hot,1.15);D(5,k*2,1.5,m.mid);}break;
        case 'emerald_splash': // Angular green shard scatter.
          for(let i=0;i<5;i++){const g=i*TAU/5,[xx,yy]=p(0,0,8+d,g);P([[xx-3,yy],[xx,yy-6],[xx+4,yy],[xx,yy+4]],m.mid);L([[xx,yy-6],[xx+4,yy],[xx,yy+4]],m.hot,.8);}break;
        case 'ice_ball': // Crystalline frost branches spread over contact.
          for(let i=0;i<6;i++){const g=i*TAU/6;L([[0,0],p(0,0,8+d*.5,g),p(0,0,13+d,g)],m.hot,1.15);L([p(0,0,8,g),p(0,0,12,g+.32)],m.mid,.9);}break;
        case 'bloodbending': // Non-injuring inward joint-tension lines.
          for(let i=0;i<4;i++){const g=i*PI*.5;L([p(0,0,18,g-.24),p(0,0,8,g),p(0,0,18,g+.24)],m.mid,1.0);}break;
        case 'force_lightning': // Repeated forked electrical wake.
          for(let i=0;i<3;i++){const yy=(i-1)*7;L([[-18-d,yy],[-6,yy+4],[0,yy-2],[11+d,yy]],m.hot,1.1);L([[0,yy-2],[6,yy-8]],m.mid,.8);}break;
        case 'acid_spit': // Viscous descending droplets, no flame.
          for(let i=0;i<4;i++){const xx=(i-1.5)*5,yy=4+drop+i%2*3;L([[xx,-4],[xx+1,2],[xx,yy]],m.mid,1.9);D(xx,yy,2,m.hot,.9,1.65);}break;
        default:c.restore();return false;
      }
    }
    c.restore();return true;
  }
  const aftermathPaths=Object.freeze({"amaterasu":[3.2,"rise",[[[-13,8],[-16,-3],[-8,-12],[-6,2]],[[0,8],[-2,-5],[5,-15],[8,-2]],[[9,8],[13,-2],[12,-9]]]],"rasenshuriken":[1.5,"spin",[[[-12,-2],[-9,-8],[0,-12],[5,-10]],[[4,-11],[12,-5],[11,5],[7,9]],[[5,10],[-4,12],[-12,6]]]],"chidori":[1.6,"spread",[[[-13,-6],[-5,-3],[0,0],[6,-7],[13,-9]],[[-8,9],[-3,2],[0,0],[4,6],[10,9]]]],"sand_coffin":[1.5,"fall",[[[-15,-6],[-8,-8],[-5,-1],[-12,2],[-15,-6]],[[4,-7],[13,-4],[10,4],[3,2],[4,-7]],[[-8,8],[-3,11],[4,9],[12,11]]]],"planetary_devastation":[1.8,"spin",[[[-15,-3],[-10,-10],[-2,-13]],[[9,-9],[15,-2],[10,7]],[[4,12],[-6,10],[-12,4]]]],"gum_gum_gatling":[1.2,"spread",[[[-13,-7],[-8,-9],[-4,-5],[-6,-1]],[[1,-3],[6,-5],[10,-1],[8,3]],[[-4,5],[1,5],[4,9],[0,11]]]],"shambles":[1.4,"spread",[[[-11,-12],[-15,-6],[-15,5],[-10,11]],[[11,-12],[15,-6],[15,5],[10,11]],[[-5,0],[5,0]]]],"slave_arrow":[1.8,"fall",[[[-12,-9],[-3,-12],[-4,-3],[-12,0],[-12,-9]],[[3,-7],[12,-10],[15,-1],[7,3],[3,-7]],[[-3,4],[5,6],[0,12],[-3,4]]]],"destructo_disc":[1.35,"spin",[[[-16,2],[-7,-3],[7,-4],[16,-2]],[[-13,6],[0,4],[13,2]]]],"special_beam_cannon":[1.8,"back",[[[-16,-4],[-10,1],[-4,-4],[2,1],[8,-4],[15,1]],[[-16,4],[-10,-1],[-4,4],[2,-1],[8,4],[15,-1]]]],"spirit_bomb":[2,"spread",[[[-4,-4],[-10,-10],[-15,-13]],[[4,-4],[10,-10],[15,-13]],[[-5,4],[-11,8],[-16,11]],[[5,4],[11,8],[16,11]]]],"hollow_purple":[1.7,"collapse",[[[-15,-8],[-8,-5],[-3,0],[-8,5],[-15,8]],[[15,-8],[8,-5],[3,0],[8,5],[15,8]],[[-3,-1],[3,1]]]],"dismantle":[0.85,"spread",[[[-12,-8],[-3,-2],[7,5],[12,8]]]],"malevolent_shrine":[0.7,"spread",[[[-13,-9],[-5,-3],[5,4],[11,7]],[[-9,10],[-2,3],[7,-5],[13,-10]]]],"unlimited_void":[1.5,"collapse",[[[-12,-5],[-12,-11],[-5,-11]],[[12,-5],[12,-11],[5,-11]],[[-9,4],[-2,0],[5,4],[10,0]]]],"star_finger":[1.2,"back",[[[-16,-3],[-4,-3],[7,-3]],[[-16,3],[-4,3],[7,3]],[[8,-5],[11,-3],[8,-1]],[[8,1],[11,3],[8,5]]]],"emerald_splash":[1.6,"fall",[[[-12,-8],[-7,-13],[-2,-5],[-7,0],[-12,-8]],[[5,-7],[11,-11],[15,-3],[9,2],[5,-7]],[[-3,6],[3,3],[6,10],[0,13],[-3,6]]]],"ice_ball":[2.4,"fall",[[[0,-13],[0,12]],[[-12,-7],[12,7]],[[-12,7],[12,-7]],[[-4,-9],[0,-5],[4,-9]],[[-4,9],[0,5],[4,9]]]],"bloodbending":[1.4,"collapse",[[[-15,-7],[-8,-4],[-3,0],[-8,4],[-15,7]],[[15,-7],[8,-4],[3,0],[8,4],[15,7]]]],"force_lightning":[1.8,"wave",[[[-15,-6],[-9,1],[-4,-5],[2,3],[8,-3],[15,1]],[[-12,6],[-5,2],[1,9],[8,4]]]],"acid_spit":[2.5,"fall",[[[-12,-8],[-10,-1],[-11,8]],[[0,-9],[2,0],[0,12]],[[11,-6],[9,1],[11,7]]]]});
  const aftermathDuration=key=>aftermathPaths[key]?.[0]||0;
  // Hand-authored late-stage silhouettes, transformed without any gameplay writes.

  // Distinct, readable source-material silhouettes at confirmed live contacts.
  // These are cosmetic aftermath; the native effect clock is not extended.
  function drawSourceResidue(c,key,point,age,lite=false){
    const m=materials[key],life=aftermathDuration(key);
    if(!m||!point||![point.x,point.y,age].every(Number.isFinite)||age<0||age>=life)return false;
    const {x,y}=point,u=age/life,a=(1-u)*C(age*8+.3),n=lite?3:5;
    const L=(v,k=m.hot,w=2,alpha=1)=>ink(c,v.map(([X,Y])=>[x+X,Math.min(0,y+Y)]),k,w,a*alpha);
    const P=(v,k=m.mid,alpha=1)=>fill(c,v.map(([X,Y])=>[x+X,Math.min(0,y+Y)]),k,a*alpha);
    const D=(X,Y,r,k=m.mid,alpha=1,sy=1)=>oval(c,x+X,Math.min(0,y+Y),r,r*sy,k,a*alpha);
    const R=(X,Y,r,k=m.hot,w=2,alpha=1,sy=1,t0=0,span=TAU)=>L(pts(14,v=>p(X,Y,r,t0+span*v,sy)),k,w,alpha);
    c.save();c.lineJoin='round';c.lineCap='round';
    try{
      switch(key){
        case 'amaterasu':
          for(let j=0;j<n;j++){const xx=(j-(n-1)/2)*10,h=32+pr(j)*19;P([[xx-6,12],[xx-10,0],[xx-2,-h],[xx+5,-h*.46],[xx+7,8]],'#110815',.98);L([[xx-6,12],[xx-10,0],[xx-2,-h]],'#a53b4b',1.5);D(xx+4,-h-8*u,1.5,m.dark,.9);}break;
        case 'rasenshuriken':
          for(let j=0;j<n;j++){const g=j*TAU/n+age*8;L(pts(12,v=>p(0,0,12+v*(27+u*12),g+v*1.7)),m.mid,4,.75);L(pts(12,v=>p(0,0,12+v*(27+u*12),g+v*1.7)),m.hot,1.2);}break;
        case 'chidori':
          for(let j=0;j<n;j++){const g=j*TAU/n,z=[p(0,0,3,g),p(0,0,13,g+.21),p(0,0,25,g-.18),p(0,0,37,g+.11)];L(z,m.mid,5,.65);L(z,m.hot,1.6);L([z[1],p(0,0,25,g+.6)],m.hot,.9);}break;
        case 'sand_coffin':
          for(let j=0;j<n;j++){const xx=(j-(n-1)/2)*13,yy=-12+u*u*35;P([[xx-7,yy],[xx-4,yy-9],[xx+5,yy-5],[xx+7,yy+4]],m.mid,.92);L([[xx-4,yy-9],[xx+5,yy-5],[xx+7,yy+4]],m.hot,1.1);D(xx,yy+12,2,m.dark,.7,.6);}break;
        case 'planetary_devastation':
          for(let j=0;j<n;j++){const g=j*TAU/n+age*3,[xx,yy]=p(0,0,19+u*32,g,.72);P([[xx-6,yy-2],[xx-3,yy-7],[xx+6,yy-4],[xx+4,yy+5]],m.dark,.9);L([[xx-3,yy-7],[xx+6,yy-4],[xx+4,yy+5]],m.hot,1.2);L(pts(8,v=>p(0,0,(19+u*32)*(1+.24*v),g-v*.8,.72)),m.mid,1.4);}break;
        case 'gum_gum_gatling':
          for(let j=0;j<n;j++){const xx=(j%2?1:-1)*(14+j*5),yy=(j-2)*9;P([[xx-9,yy-5],[xx-3,yy-9],[xx+7,yy-8],[xx+10,yy+2],[xx+1,yy+7],[xx-9,yy+5]],m.mid,.75);L([[xx-3,yy-7],[xx-1,yy+2],[xx+3,yy-7],[xx+5,yy+2]],m.hot,1.3);L([[xx-22,yy],[xx-10,yy]],m.dark,3);}break;
        case 'shambles':
          for(const s of [-1,1]){L([[s*30,-24],[s*18,-24],[s*18,24],[s*30,24]],m.hot,2);L([[s*13,-14],[s*6,0],[s*13,14]],m.mid,2);}
          L([[-16,0],[16,0]],m.hot,1.2,.5);break;
        case 'slave_arrow':
          for(let j=0;j<n;j++){const xx=(j-2)*13,yy=-11+u*u*33+j%2*9;P([[xx-7,yy-5],[xx+1,yy-10],[xx+8,yy-3],[xx+5,yy+7],[xx-5,yy+6]],'#77717a',.92);L([[xx-7,yy-5],[xx+1,yy-10],[xx+8,yy-3]],'#e0dcd7',1.3);L([[xx+1,yy-10],[xx,yy],[xx-5,yy+6]],'#49434d',1.2);}break;
        case 'destructo_disc':
          R(0,0,29+12*u,m.mid,5,.75,.20,-.65+age*4,4.7);R(0,0,29+12*u,m.hot,1.6,1,.20,-.65+age*4,4.7);L([[-34,2],[0,-2],[38,2]],m.hot,.9);break;
        case 'special_beam_cannon':
          for(const s of [-1,1]){L(pts(20,v=>[-47+94*v,s*Math.sin(v*TAU*2-age*12)*(9+7*v)]),m.mid,4,.8);L(pts(20,v=>[-47+94*v,s*Math.sin(v*TAU*2-age*12)*(9+7*v)]),m.hot,1.2);}L([[-48,0],[48,0]],m.hot,2,.86);break;
        case 'spirit_bomb':
          for(let j=0;j<n;j++){const g=j*TAU/n;P([p(0,0,18+u*24,g-.22),p(0,0,47+u*43,g),p(0,0,18+u*24,g+.22)],m.mid,.66);L([p(0,0,12+u*26,g),p(0,0,47+u*43,g)],m.hot,1.5);}
          D(0,0,16*(1-u)+1,m.hot,.78);break;
        case 'hollow_purple':
          for(const s of [-1,1]){L(pts(16,v=>[s*(9+54*v),s*20*Math.sin(v*PI+age*2)]),s<0?'#468dff':'#f85a8d',4,.68);L(pts(16,v=>[s*(9+54*v),s*20*Math.sin(v*PI+age*2)]),m.hot,1.3);}
          R(0,0,19+u*11,m.mid,3,.8);L([[-23,0],[23,0]],m.hot,1.5);break;
        case 'dismantle':
          // Keep the signature nearly invisible: thin interrupted cuts, never a projectile.
          L([[-24,-14],[-8,-4],[1,1]],m.hot,.75,.45);L([[5,3],[20,12]],m.hot,.6,.40);break;
        case 'malevolent_shrine':
          for(let j=0;j<3;j++){const g=j*PI/3+age*2;L([p(0,0,30,g+PI),p(0,0,5,g+.7),p(0,0,30,g)],m.dark,4,.8);L([p(0,0,30,g+PI),p(0,0,5,g+.7),p(0,0,30,g)],m.mid,1.4);}break;
        case 'unlimited_void':
          // Sensory overload: many little convergent signal brackets, no physical impact.
          for(let j=0;j<n;j++){const g=j*TAU/n;L([p(0,0,25,g-.2),p(0,0,15,g-.2),p(0,0,15,g+.2),p(0,0,25,g+.2)],m.hot,1.3);D(...p(0,0,9+u*10,g),1.3,m.mid,.85);}break;
        case 'star_finger':
          for(const s of [-1,1]){const yy=s*5;L([[-38,yy],[-9,yy],[14+u*10,yy]],m.mid,3.5);L([[-34,yy],[14+u*10,yy]],m.hot,.9);L([[12,yy-3],[18+u*10,yy],[12,yy+3]],m.hot,1.2);}break;
        case 'emerald_splash':
          for(let j=0;j<n;j++){const g=j*TAU/n,[xx,yy]=p(0,0,13+u*32,g);P([[xx-5,yy],[xx,yy-10],[xx+6,yy],[xx,yy+8]],m.mid,.92);P([[xx-5,yy],[xx,yy-10],[xx,yy+8]],m.dark,.75);L([[xx,yy-10],[xx+6,yy],[xx,yy+8]],m.hot,1.2);}break;
        case 'ice_ball':
          for(let j=0;j<n;j++){const g=j*TAU/n,rr=18+u*10;P([p(0,0,7,g-.45),p(0,0,rr,g),p(0,0,7,g+.45)],m.mid,.64);L([[0,0],p(0,0,rr,g)],m.hot,1.8);L([p(0,0,rr*.6,g),p(0,0,rr*.8,g+.32)],m.hot,1.1);}break;
        case 'bloodbending':
          for(let j=0;j<4;j++){const g=j*PI/2;L([p(0,0,33,g-.26),p(0,0,12,g),p(0,0,33,g+.26)],m.mid,2.2);L([p(0,0,19,g),p(0,0,5,g)],m.hot,1.2);}break;
        case 'force_lightning':
          for(let j=0;j<n;j++){const yy=(j-2)*10,z=[[-31,yy],[-13,yy+7],[0,yy-5],[21,yy+3]];L(z,m.mid,4,.7);L(z,m.hot,1.2);L([z[2],[10,yy-14]],m.hot,1);}break;
        case 'acid_spit':
          // Viscous material tracks and drops rather than flame or sparks.
          for(let j=0;j<n;j++){const xx=(j-2)*9,dy=12+u*24;L(pts(8,v=>[xx+3*Math.sin(v*PI+j),-13+v*dy]),m.dark,6,.9);L(pts(8,v=>[xx+3*Math.sin(v*PI+j),-13+v*dy]),m.mid,3.2);D(xx,dy-13,2.5,m.hot,.9,1.65);}
          break;
      }
    }finally{c.restore();}
    return true;
  }

  function drawAftermath(c,key,point,age,lite=false){
    const entry=aftermathPaths[key];if(!entry||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||!Number.isFinite(age))return false;
    const [life,motion,paths]=entry;
    if(age<0||age>=life)return false;
    const u=age/life,a=(1-u)*Math.min(1,.25+age*8),r=1;
    const m=materials[key],colors=[m.mid,m.hot];
    const n=lite?Math.min(2,paths.length):paths.length;
    c.save();c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<n;i++){
      const path=paths[i],side=i%2?1:-1,g=motion==='spin'?u*1.8:0,co=Math.cos(g),si=Math.sin(g);
      const pts=path.map(([x,y])=>{
        let px=x,py=y;
        if(motion==='rise'){px+=Math.sin(u*3+i)*u*4;py-=u*(13+i*3);}
        if(motion==='fall'){px+=side*u*4;py+=u*u*(12+i*4);}
        if(motion==='spread'){px*=1+u*.7;py*=1+u*.3;}
        if(motion==='collapse'){px*=1-u*.72;py*=1-u*.45;}
        if(motion==='back'){px-=u*(11+i*3);py+=side*u*3;}
        if(motion==='wave'){py+=Math.sin(x*.22+u*9+i)*(1-u)*3;}
        return [point.x+(px*co-py*si)*r,Math.min(0,point.y+(px*si+py*co)*r)];
      });
      ink(c,pts,colors[0],1.8,a*.48);ink(c,pts,colors[1],.75,a*.86);
    }
    c.restore();
    drawSourceResidue(c,key,point,age,lite);
    return true;
  }
  function draw(c,q){
    const m=materials[q.key];if(!m||q.superseded||q.cancelled)return false;
    const {x,y,age:t,at,dur,key}=q,h=q.track||q.hit;
    const hx=h?.x??x,hy=h?.y??y, impact=q.landed === true;
    const elapsed=impact?Math.max(0,t-(q.firstHit??at)):0;
    const b=C(t*9)*(Number.isFinite(dur)?C((dur-t)*3.37):1), pre=S(t/at), u=E(elapsed/.6);
    const floor=q.floorY??0, f=(q.lite?.72:1);
    c.save();c.lineCap='round';c.lineJoin='round';c.globalCompositeOperation='source-over';
    // World-local response: pooled light, dust or smoke never replace pose/deformation.
    if(impact&&m.harm&&key!=='dismantle'&&key!=='malevolent_shrine'){
      const sz=key==='spirit_bomb'||key==='hollow_purple'?88:key==='force_lightning'?53:38;
      const oy=Math.min(floor,hy+Math.min(70,Math.max(12,(floor-hy)*.72)));
      light(c,hx,oy,sz,m.mid,b*Math.max(.06,.55*(1-u)),.22);
    }
    switch(key){
      case 'amaterasu': {
        const s=impact?1.80+.16*Math.sin(t*6):.53*pre;
        const y0=hy+12, x0=hx;
        light(c,x0,hy,55,'#ae2841',b*.42*s,.86);
        smoke(c,x0,hy-12,27,t,'#0e0b15',b*.53*s,8);
        for(let i=0;i<(q.lite?8:12);i++){
          const px=x0+(i/(q.lite?7:11)-.5)*54+(pr(i+5)-.5)*9,py=y0+(i%3-1)*7,ht=(15+pr(i+97)*34)*s,w=5+pr(i+32)*6;
          const k=Math.sin(t*9+i*2.8),n=Math.sin(t*13+i*.73);
          const grad=linear(c,px,py,px,py-ht,[[0,'#190b16'],[.46,'#0d0913'],[.79,'#1f0b21'],[1,'#301020']]);
          c.beginPath();c.moveTo(px-w,py);c.bezierCurveTo(px-w*1.81,py-ht*.20,px+w*.52,py-ht*.61,px+k*8,py-ht);
          c.bezierCurveTo(px+w*1.3+n*5,py-ht*.73,px+w*1.7,py-ht*.38,px+w*.88,py);
          c.closePath();c.globalAlpha=b*.93;c.fillStyle=grad;c.fill();
          ink(c,pts(7,v=>[px+lerp(-w,k*8,v)+Math.sin(v*PI)*n*4,py-v*ht]),m.mid,.82,b*s*.58);
          if(i%3===0){const tv=(t*.91+pr(i+6))%1;oval(c,px+k*tv*13,py-ht-tv*17,1.3,.82,m.hot,b*(1-tv)*.74);}
        }
        if(impact)cluster(c,hx,hy,elapsed,29,m,b*.72,'ash',q);break;}
      case 'rasenshuriken': {
        const a=S(t/at),px=lerp(x-130,x,a),py=y-10*Math.sin(a*PI);
        if(!impact||elapsed<.16){
          for(let j=2;j>=0;j--)rot(c,px-j*4,py+j*1.2,t*21-j*.58,()=>{
            const opacity=b*(j?.26/j:1);
            for(let i=0;i<4;i++){const g=i*TAU/4;
              const f0=pts(13,(v,j0)=>p(0,0,lerp(13,89,v),g+Math.sin(v*PI)*.32-v*.26));
              const f1=pts(13,v=>p(0,0,lerp(89,13,v),g-.26+Math.sin(v*PI)*.33+v*.44));
              fill(c,[...f0,...f1],linear(c,-32,-21,30,12,[[0,m.dark],[.42,m.mid],[1,m.hot]]),opacity);
              ink(c,f0,m.hot,1.2,opacity*.9);
            }
          });
          globe(c,px,py,15,m,t,b);
        }
        if(impact){const r=15+85*u;light(c,hx,hy,r*1.25,m.mid,b*(1-u*.83),.85);
          for(let i=0;i<(q.lite?7:12);i++)rim(c,hx,hy,r*(.36+i%4*.19),i%2?m.mid:m.hot,1.1+i%3,b*(1-elapsed/1.23),.76,i*.54+t*9,i*.54+t*9+.95);
          cluster(c,hx,hy,elapsed,r,m,b,'wind',q);}
        break;}
      case 'chidori': {
        const dash=S((t-at*.30)/(at*.70)),px=lerp(x-157,hx,dash),py=lerp(y,hy,dash);
        if(dash>.05&&t<at+.32)for(let i=-1;i<=1;i++){
          const tail=97*dash*(1-S((t-at)/.32));
          streak(c,px-tail,py+i*15,px,py+i*4,3,m,b*.82,i);
        }
        light(c,px,py,50,m.mid,b*.62,.75);fist(c,px-13,py+3,11,{...m,hot:'#ffe0bf',mid:'#c48368',dark:'#4c2e3a'},b);
        const r=12+17*pre;
        for(let i=0;i<(q.lite?5:9);i++){const [ex,ey]=p(px,py,r*(1.7+pr(i)*1.3),i*TAU/(q.lite?5:9)+t*3.7);
          arcBolt(c,px,py,ex,ey,1.1+(i%3)*.33,m,b*.87,i*19+Math.floor(t*19));}
        globe(c,px,py,r,m,t,b);
        if(impact){streak(c,hx-35,hy+5,hx+28*u,hy-13*u,11*(1-u)+2,m,b*(1-u));cluster(c,hx,hy,elapsed,42,m,b,'electric',q);}
        break;}
      case 'sand_coffin': {
        const px=h?.bodyX??x,bot=Math.min(floor,h?.bottom??y+61),top=h?.top??Math.max(-178,y-36);
        const settle=impact?E(elapsed/1.1):0,release=impact?S((t-dur+.85)/.85):0;
        const coat=lerp(lerp(bot,top,E(t/at)),bot,release*.92),hw=(h?.width??11)+19-4*settle+5*release;
        if(settle<1)for(const side of [-1,1]){
          const tide=pts(18,v=>[px+side*hw*(.79+2.6*(1-v)**2+.21*Math.sin(v*9+t*8)),lerp(bot,coat,v)]);
          ink(c,tide,m.dark,13,b*(1-settle));ink(c,tide,m.mid,9,b*(1-settle));
          ink(c,tide,m.hot,1.4,b*(1-settle));
        }
        oval(c,px,bot+1,hw*1.7,5,'#241a21',b*.64);
        const shell=linear(c,px-hw,coat,px+hw,bot,[[0,'#52332e'],[.31,m.mid],[.51,'#f2bf74'],[.79,'#95714d'],[1,m.dark]]);
        fill(c,[[px-hw*.77,bot],[px-hw,coat+11],[px-hw*.38,coat-4],[px+hw*.4,coat-5],[px+hw*.94,coat+10],[px+hw*.71,bot]],shell,b);
        for(let i=0;i<9;i++){const yy=lerp(coat+5,bot,i/9),dd=hw*(.88-i*.028);
          ink(c,pts(11,v=>[px+(v*2-1)*dd,yy+3*Math.sin(v*TAU+i)+2*v]),i%3===0?m.dark:m.hot,i%3===0?1.7:.89,b*(i%3===0?.79:.54));}
        for(let i=0;i<(elapsed>1?(q.lite?4:8):(q.lite?12:23));i++){const d=pr(i+49),s0=(t*.67+pr(i))%1,ang=t*4+i*TAU/23;
          const [xx,yy]=p(px,lerp(coat,bot,s0),hw*(.86+d*.36),ang,.18);oval(c,xx,yy,1.2+d*1.8,.50+pr(i+9)*.58,m.hot,b*.66,ang);}
        if(impact&&settle>.85&&release===0){
          for(let i=0;i<5;i++){const yy=lerp(coat+8,bot-3,(i+1)/6);
            ink(c,pts(8,v=>[px+(v*2-1)*hw*.83,yy+Math.sin(v*PI*2+i)*2]),'#67462f',1.3,b*.76);}
        }
        if(release>0)for(let i=0;i<(q.lite?7:14);i++){
          const xx=px+(pr(i+45)-.5)*hw*3.6*release,yy=Math.min(bot,lerp(top,bot,pr(i+7))+release*release*85),sz=2+pr(i+2)*4;
          fill(c,[[xx-sz,yy],[xx+sz*.2,yy-sz],[xx+sz,yy+sz*.6],[xx-sz*.4,yy+sz]],'#bd925e',b*(1-release*.6));
        }
        if(impact&&elapsed<1.1)smoke(c,px,Math.min(bot,coat+12),33,t,m.mid,b*.31*(1-elapsed/1.1),7);break;}
      case 'planetary_devastation': {
        const px=x,py=y-53, r=12+51*E(t/2.1)+15*u;
        light(c,px,py,r*2.7,m.dark,b*.81,.9);
        for(let i=0;i<(q.lite?13:23);i++){const theta=i*TAU/23+t*(.85+.16*(i%3)),d=r+(91+pr(i+19)*43)*(1-E(t/2.5)),[xx,yy]=p(px,py,d,theta,.74);
          const sz=(3+pr(i+17)*11);
          rot(c,xx,yy,theta+t*.72,()=>{const stone=[[-sz*.9,.3*sz],[-.71*sz,-.51*sz],[-.15*sz,-.87*sz],[.72*sz,-.46*sz],[sz,.19*sz],[.21*sz,.74*sz]];
            fill(c,stone,'#493e41',b);fill(c,[stone[0],stone[1],stone[2],stone[3]],'#9d836b',b*.94);
            fill(c,[stone[0],stone[3],stone[4],stone[5]],'#6a5553',b);ink(c,[stone[1],stone[2],stone[3]],m.hot,.75,b*.65);});
        }
        globe(c,px,py,r*.78,{hot:'#f9a67b',mid:'#66434a',dark:'#120c1c'},t,b*.94);
        // The following arcs are tied to actual movable props; decorative rocks remain separate.
        for(const z of (q.worldMarks||[]).slice(0,q.lite?6:12)){
          if(z.prop?.dead)continue;
          const xx=z.prop?.x??z.x,yy=z.prop?.y??z.y;
          if(q.worldPhase==='release'){
            ink(c,[[xx,yy-z.r-9],[xx,yy+z.r]],m.hot,1.1,b*.62);
          }else{
            const th=Math.atan2(yy-py,xx-px),d=Math.hypot(xx-px,yy-py);
            rim(c,px,py,d,m.hot,.85,b*.43,1,th-.48,th+.14);
            ink(c,[[xx,yy],[lerp(xx,px,.17),lerp(yy,py,.17)]],m.mid,1.2,b*.68);
          }
        }
        for(let i=0;i<3;i++)rim(c,px,py,r*(1.08+i*.25),i%2?m.hot:m.mid,1.0,b*.51,.64,t*1.9+i,t*1.9+i+TAU*.72);break;}
      case 'gum_gum_gatling': {
        // Keep every strike on low quality. Only the arm highlights are optional.
        const beats=window.BL_CANON_NATIVE?.[key]||{limit:12,interval:.097};
        for(let i=0;i<beats.limit;i++){
          const d=t-(q.firstHit??at)-i*beats.interval;
          if(d<-.25||d>.21)continue;
          const z=d<0?S(1+d/.25):1-S(d/.21),side=i%2?1:-1;
          const ax=x-161,ay=y+side*(19+pr(i)*26),r=11+5*z;
          const xx=lerp(ax,hx-r,z),yy=lerp(ay,hy+(i%3-1)*6,z);
          const arm=pts(13,v=>[lerp(ax,xx,v),lerp(ay,yy,v)+Math.sin(v*PI)*side*(17-12*z)]);
          ink(c,arm,m.dark,19,b*z);ink(c,arm,m.mid,14,b*z);
          if(!q.lite)ink(c,arm,m.hot,2,b*z*.72);
          fist(c,xx,yy,r,m,b*z);
        }
        if(impact)cluster(c,hx,hy,elapsed,35,m,b,'blunt',q);break;}
      case 'shambles': {
        const r=(q.r??112)*E(t/at);
        oval(c,x,y,r,r,radial(c,x,y,r,[[0,rgba(m.mid,0)],[.8,rgba(m.mid,.08)],[1,rgba(m.hot,.36)]]),b);
        for(const sy of [.23,.52])rim(c,x,y,r,m.hot,.92,b*.47,sy);
        for(const sign of [-1,1]){
          const meridian=pts(26,v=>[x+sign*r*.52*Math.sin(v*PI),y+r*Math.cos(v*PI)]);
          ink(c,meridian,m.mid,1,b*.62);
        }
        light(c,x,y,r,m.mid,b*.39,.91);
        rim(c,x,y,r,m.mid,5,b*.23,1);rim(c,x,y,r,m.hot,1.2,b*.78,1);ovalBand(c,x,y,r*.90,m.mid,1.4,b*.41,t,1);
        for(let i=0;i<13;i++){const g=i*TAU/13+t*.34;ink(c,[p(x,y,r*.92,g),p(x,y,r,g)],m.hot,i%3?1:2.1,b*.86);}
        if(q.other){const o=q.other, swapAge=Math.max(0,elapsed);
          for(let j=0;j<5;j++){const pp=pts(22,v=>[lerp(x,o.x,v),lerp(y,o.y,v)+Math.sin(v*PI)*Math.sin(j+v*7+t*5)*11]);ink(c,pp,j%2?m.hot:m.mid,j%2?1:2.2,b*(1-u*.62));}
          for(const [xx,yy] of [[x,y],[o.x,o.y]]){star(c,xx,yy,13+29*u,m.hot,b*(1-u)*.95,t);for(let j=0;j<5;j++)rim(c,xx,yy,8+10*j+6*u,m.mid,1.1,b*(1-u)*.77,.55);cluster(c,xx,yy,swapAge,26,m,b,'field',q);}
        }break;}
      case 'slave_arrow': {
        if(t<.55){
          const px=x-141,r=12+23*pre;
          light(c,px,y,r*2,m.mid,b*.54,.8);heart(c,px,y,r,m,b);
          ink(c,[[px-r*.58,y-r*.47],[px-r-11*pre,y],[px-r*.53,y+r*.58]],m.hot,1.65,b*.84);
        }
        for(let i=0;i<(q.lite?6:10);i++){
          const k=S((t-i*.023)/(at-Math.floor((q.lite?6:10)/2)*.023));if(k<=0||t>at+.42)continue;
          const sx=x-141+141*k,sy=y+(i-(q.lite?3:5))*9*k;
          streak(c,sx-31,sy-(sy-y)*.21,sx,sy,2.05,m,b,i);heart(c,sx,sy,6+i%2*1.7,m,b);
        }
        if(impact){
          const form=E(elapsed/.65),shed=S((t-dur+.9)/.9);
          rigGlaze(c,h,{hot:'#dcd9d5',mid:'#797482',dark:'#35313a'},b*.91*form*(1-shed*.86),t,'stone');
          for(const [i,bone] of (h?.bones||[]).slice(0,q.lite?8:16).entries()){
            const [ax,ay,bx,by,w]=bone,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
            const xx=lerp(ax,bx,.4),yy=lerp(ay,by,.4),sz=Math.max(2,w*.36);
            if(form>.5)ink(c,[[xx-nx*sz,yy-ny*sz],[xx+dx/len*sz*.4,yy+dy/len*sz*.4],[xx+nx*sz,yy+ny*sz]],'#49434d',.85,b*form*(1-shed));
            if(shed>0){const px=xx+nx*(i%2?-1:1)*shed*14,py=Math.min(floor,yy+shed*shed*42);
              fill(c,[[px-sz,py],[px,py-sz],[px+sz*.7,py+sz*.6]],'#b8b1b1',b*(1-shed*.65));}
          }
          cluster(c,hx,hy,elapsed,28,m,b*.65,'hearts',q);
        }
        break;}
      case 'destructo_disc': {
        const a=S((t-.22)/.59),px=x-103+235*a,py=y-12+12*a,r=26+48*pre;
        light(c,px,py,r*1.75,m.mid,b*.61,.48);
        const pg=radial(c,px,py,r,[[0,m.hot],[.32,m.mid],[.61,m.hot],[.74,m.mid],[1,rgba(m.mid,0)]]);
        oval(c,px,py,r*1.13,r*.22,pg,b*.95,-.09);ovalBand(c,px,py,r,m.hot,1.8,b*.88,-t*5,.19);
        for(let i=0;i<12;i++){const g=t*24+i*TAU/12,[xx,yy]=p(px,py,r,g,.28);ink(c,[[xx-15,yy+Math.sin(g)*5],[xx,yy]],i%2?m.mid:m.hot,1.2,b*.87);}
        if(impact){slash(c,hx,hy,54+37*u,13,m,b*(1-u));cluster(c,hx,hy,elapsed,36,m,b,'glass',q);}
        break;}
      case 'special_beam_cannon': {
        const sx=x-104,dx=S((t-at*.64)/.39),ex=sx+251*dx;
        if(dx<.56){globe(c,sx,y,5+10*pre,m,t,b);rim(c,sx,y,12+17*pre,m.mid,1.4,b*.75,.71,t*6,t*6+5.1);}
        if(dx>.01){
          light(c,lerp(sx,ex,.60),y,65,m.mid,b*.38,.38);
          streak(c,sx,y,ex,y,18,m,b,2);ink(c,[[sx,y],[ex,y]],'#fffdd8',4.5,b);
          for(const phase of [0,PI]){
            const z=pts(42,i=>[lerp(sx,ex,i),y+Math.sin(i*20-t*23+phase)*(13+10*i)*Math.sin(i*PI)]);
            ink(c,z,m.mid,3.4,b*.83);ink(c,z,m.hot,1.07,b*.91);
          }
        }
        if(impact){star(c,hx,hy,12+35*u,m.hot,b*(1-u),t,7);cluster(c,hx+5,hy,elapsed,39,m,b,'pierce',q);}
        break;}
      case 'spirit_bomb': {
        const py=lerp(Math.max(-230,y-154),y,S((t-.61)/.38)),r=18+64*pre;
        if(!impact||elapsed<.20){globe(c,x,py,r,m,t,b*(1-u*.68));
          for(let j=0;j<(q.lite?10:18);j++){
            const g=j*TAU/18+t*.75,rr=r*(1.2+pr(j+8)*.84),q0=p(x,py,rr,g,.86),q1=p(x,py,r*.92,g+t*.7,.91);
            streak(c,...q0,...q1,1.55,m,b*.72,j);
          }
        }
        if(impact||q.worldContact){
          const u=impact?E(elapsed/.6):E((t-at)/.6);
          light(c,x,y,32+100*u,m.mid,b*(1-u)*.89,.72);star(c,x,y,16+107*u,m.hot,b*(1-u)*.94,.54,9);
          for(let j=0;j<4;j++)rim(c,x,y,13+102*u+4*j,j%2?m.mid:m.hot,1.9,b*(1-u*.68),.62);
          cluster(c,x,y,impact?elapsed:Math.max(0,t-at),72,m,b,'blast',q);
          for(const z of (q.worldMarks||[]).slice(0,q.lite?6:12)){
            const f=C(1-(t-z.t)*1.8),g=Math.atan2(z.y-y,z.x-x);
            ink(c,[p(z.x,z.y,z.r*.6,g),p(z.x,z.y,z.r+20*(1-f),g)],m.hot,2,b*f);
            rim(c,z.x,z.y,z.r+9*(1-f),m.mid,1.2,b*f,.64);
          }
        }break;}
      case 'hollow_purple': {
        const g=window.BL_PURPLE_GEOMETRY||{start:-132,end:150,radius:76};
        const k=S(t/.46),sx=x+g.start,d=48*(1-k),travel=S((t-.46)/.61),px=lerp(sx,x+g.end,travel);
        const blue={hot:'#e5ffff',mid:'#1e7bff',dark:'#2941a9'},red={hot:'#fff0ec',mid:'#ed4c62',dark:'#772051'};
        if(t<.46){
          globe(c,sx-d,y-8*Math.sin(k*PI),13+k*8,blue,t,b);
          globe(c,sx+d,y+8*Math.sin(k*PI),13+k*8,red,-t,b);
          for(let j=0;j<3;j++)rim(c,sx,y,18+d+j*7,j%2?blue.mid:red.mid,2,b*.85,.84,j+t*7,j+t*7+2.2);
          if(k>.45)light(c,sx,y,46*k,m.mid,b*k,.95);
        }else{
          // Expanding white-violet core, bounded pressure wake and counter-rotating filaments.
          const r=g.radius,fade=1-S((t-1.14)/.7),alpha=b*fade;
          // The outer violet pressure shell is deliberately brighter and larger than its damaging core.
          light(c,px,y,r*2.05,'#8432ec',alpha*.85,1);
          for(let j=0;j<(q.lite?3:6);j++)rim(c,px,y,r*(1.12+j*.09),'#cf8cff',2.7-j*.22,alpha*(.64-j*.065),.87+j*.035,t*(j%2?6:-5)+j,t*(j%2?6:-5)+j+PI*1.19);
          const tail=Math.min(156,Math.max(0,px-sx));
          const ribbon=pts(18,v=>[px-tail*v,y-r*(.89-.68*v)*Math.sin(v*PI*.81+.65)]);
          const lower=pts(18,v=>[px-tail*(1-v),y+r*(.89-.68*(1-v))*Math.sin((1-v)*PI*.81+.65)]);
          fill(c,[...ribbon,...lower],linear(c,px-tail,y,px,y,[[0,rgba(m.dark,0)],[.48,'#41207f'],[1,'#d58dff']]),alpha*.77);
          light(c,px,y,r*1.63,'#9445ff',alpha*.8,1);
          const core=radial(c,px, y,r,[[0,'#ffffff'],[.24,'#fff2ff'],[.48,'#e6a2ff'],[.73,'#a347f4'],[.91,'#552081'],[1,'#230b3b']],-r*.13,-r*.15);
          oval(c,px,y,r,r,core,alpha);
          rim(c,px,y,r*.98,'#d6a1ff',2.3,alpha*.95);
          for(let j=0;j<(q.lite?4:8);j++){
            const phase=t*(j%2?7:-8)+j*TAU/8,rr=r*(.83+j%3*.11);
            const filament=pts(16,(v,i)=>p(px,y,rr*(1+.06*Math.sin(i*1.7+t*18+j)),phase+v*PI*.9,.86+j%2*.18));
            ink(c,filament,j%2?'#bd63ff':'#f0d0ff',j%3===0?2.7:1.2,alpha*.87);
          }
          for(let j=0;j<(q.lite?3:6);j++){
            const yy=y+(j-(q.lite?1:2.5))*r*.28;
            const pp=pts(12,v=>[px-tail*(1-v),yy+Math.sin(v*PI*2+t*10+j)*r*.11]);
            ink(c,pp,j%2?'#f2c6ff':'#873bf3',j%2?1.5:3.1,alpha*.78);
          }
        }
        if(impact){light(c,hx,hy,110*u+25,m.mid,b*(1-u)*.92,.85);cluster(c,hx,hy,elapsed,94,m,b,'blast',q);}
        for(const z of (q.worldMarks||[]).slice(0,q.lite?6:12)){
          const f=C(1-(t-z.t)*1.7);
          slash(c,z.x,z.y,z.r+22*(1-f),6,m,b*f);
          streak(c,z.x-12,z.y,z.x+28+22*(1-f),z.y,2.2,m,b*f,3);
        }
        break;}
      case 'dismantle': {
        if(impact){
          const z=1-S(elapsed/.18),off=57*u;
          slash(c,hx,hy,98+off,48,{dark:'#340d1d',mid:'#ba4e5a',hot:'#fff1dc'},b*z);
          slash(c,hx+3,hy+2,42+off,70,m,b*z*.64);
          cluster(c,hx,hy,elapsed,31,m,b,'slash',q);
        }else{ink(c,[[x-24*(1-pre),y+1],[x-11*(1-pre),y-3]],m.hot,.65,b*.26);}
        break;}
      case 'malevolent_shrine': {
        const close=domainEdge(c,q,m,b,pre),rise=pre*(1-close*.86);
        const cx=x-33,base=Math.min(floor,y+95),ry=base-119*rise,w=87*rise+4;
        for(const side of [-1,1]){
          const col=cx+side*w*.56;
          box(c,col-5,ry+8,10,base-ry,'#290c18',b);
          box(c,col-3,ry+8,2,base-ry,m.mid,b*.84);
          const horn=pts(15,v=>[cx+side*w*(.43+.5*v),ry+18-43*rise*v*v]);
          fill(c,[...horn,[cx+side*w*.71,ry+17]],'#f0c49d',b*.89);
        }
        oval(c,cx,base,77*pre,8,'#250911',b*.88);light(c,cx,ry+26,72,m.mid,b*.58,.87);
        const wood=linear(c,cx-w,ry,cx+w,ry+59,[[0,'#2e101b'],[.46,'#7f2942'],[.65,'#32141f'],[1,'#140d19']]);
        fill(c,[[cx-w*.47,ry+7],[cx+w*.51,ry+7],[cx+w*.42,base],[cx-w*.42,base]],wood,b);
        for(let i=-3;i<=3;i++)box(c,cx+i*w*.143-1,ry+12,2,Math.max(3,base-ry-12),i%2?'#180b15':'#9f5261',b*.53);
        for(let j=3;j>=0;j--){
          const xx=cx+j*1.5,yy=ry-2+j*12,r=w*(1-j*.111);
          const roof=pts(20,v=>[xx+(v*2-1)*r,yy-Math.sin(v*PI)*(15-j*1.2)+3*Math.sin(v*TAU)]);
          fill(c,[...roof,...[...roof].reverse().map(([x0,y0],i)=>[x0,y0+6.2*Math.sin(i*PI/20)])],wood,b);
          ink(c,roof,m.mid,2.2,b*.94);
          for(let k=1;k<20;k+=2){const [a0,b0]=roof[k];ink(c,[[a0,b0],[a0+1,b0+4]],m.hot,.64,b*.52);}
          oval(c,xx,yy-12+j*.7,2.2,2.2,m.hot,b*.79);
        }
        const mw=w*.33,my=ry+64*rise;oval(c,cx,my,mw,14, '#160a12',b);
        for(let i=0;i<11;i++){const xx=cx-mw+i*2*mw/10,yy=my-8+3*pr(i);
          fill(c,[[xx-1.9,yy],[xx+1.7,yy-1],[xx+.2,yy+7+pr(i+1)*3]],m.hot,b*.88);}
        // Actual cut streaks are drawn from q.marks below. Only active occupants get pressure cues.
        for(const v of (q.domainContacts||[]).slice(0,4)){
          for(let j=0;j<3;j++){const g=t*2.8+j*TAU/3;
            ink(c,[p(v.x,v.y,24,g-.22),p(v.x,v.y,18,g),p(v.x,v.y,24,g+.22)],'#f6a28e',.8,b*(1-close)*.55);}
        }break;}
      case 'unlimited_void': {
        const close=domainEdge(c,q,m,b,pre),r=Math.max(2,(q.r??100)*pre*(1-close*.88));
        light(c,x,y,r*1.10,m.mid,b*.44,.81);
        oval(c,x,y,r,r,radial(c,x,y,r,[[0,'#09091b'],[.38,'#10102a'],[.76,'#29274a'],[1,'#090512']]),b*.78);
        for(let j=0;j<(q.lite?25:47);j++){
          const g=j*2.4+t*.25,rr=r*(.29+.65*pr(j)),[px,py]=p(x,y,rr,g,.64);
          oval(c,px,py,1.0+pr(j+11)*1.7,.7+pr(j+17)*1.1,j%4?m.hot:m.mid,b*(.37+.56*pr(j+3)));
          if(j%8===0)star(c,px,py,2.7+pr(j)*2,m.hot,b*.66,t,4);
        }
        for(let j=0;j<6;j++)rim(c,x,y,r*(.33+j*.102),j%2?m.mid:m.hot,1+j*.12,b*(.19+j*.06),.64,t*.12+j,t*.12+j+4.37);
        for(let i=0;i<(q.lite?19:37);i++){
          const g=i*2.4+t*.11,phase=(pr(i)+t*.68)%1,rr=r*(.93-.55*phase);
          ink(c,[p(x,y,rr,g),p(x,y,rr-r*.18*phase,g+.022)],i%3?m.hot:m.mid,1.2,b*Math.sin(phase*PI)*.71);
        }
        oval(c,x,y,r*.36,r*.36,'#050312',b*.86);
        rim(c,x,y,r*.36,m.hot,1.7,b*.92);
        rim(c,x,y,r*.65,m.hot,2,b*.8,.13,t*.4,t*.4+PI);
        // Sensory overload is not petrification: narrow signal fragments converge near each live head.
        for(const v of (q.domainContacts||[]).slice(0,4)){
          const xx=v.bodyX??v.x,yy=(v.top??v.y-18)+8;
          for(let j=0;j<(q.lite?4:7);j++){
            const g=j*TAU/(q.lite?4:7)+t*.65,z=(t*1.65+j*.19)%1,rr=9+z*14;
            ink(c,[p(xx,yy,rr,g),p(xx,yy,rr-4,g+.19)],'#d6f7ff',.8,b*(1-close)*(1-z*.65));
          }
        }break;}
      case 'star_finger': {
        const px=x-124+10*pre,len=2+100*S((t-at*.55)/(at*.45))*(1-S((t-at-.08)/.28));
        for(let j=3;j>=0;j--)fist(c,px-j*7,y+j*.78,12,m,b*(j?.28/j:1),Math.max(0,len-j*7));
        if(impact){star(c,hx,hy,9+25*u,m.hot,b*(1-u),t,7);cluster(c,hx,hy,elapsed,40,m,b,'pierce',q);}
        break;}
      case 'emerald_splash': {
        const volley=window.BL_CANON_NATIVE?.[key]||{limit:8,interval:.14};
        for(let i=0;i<volley.limit;i++){
          const d=t-(q.firstHit??at)-i*volley.interval;
          if(d<-.38||d>.26)continue;
          const a=b*C((d+.38)*10)*C((.26-d)*6),spread=(d+.38)/.38;
          for(const lane of q.lite?[0,-1,1]:[0,-1,1,-2,2]){
            const xx=hx+394*d,yy=hy+lane*14*spread+Math.sin(i*2)*6;
            streak(c,xx-32,yy-lane*3,xx,yy,2.3,m,a*.78,i);
            crystal(c,xx,yy,lane?7:11,m,a,PI*.5+lane*.11+d*2);
          }
        }
        if(impact)cluster(c,hx,hy,elapsed,47,m,b,'glass',q);break;}
      case 'ice_ball': {
        const d=S((t-.12)/.47),px=x-143+143*d;
        if(!impact||elapsed<.17){
          globe(c,px,y,20+10*pre,m,t,b);for(let i=0;i<9;i++){const th=t*5.8+i*TAU/9,[xx,yy]=p(px,y,23+i%3*2,th,.88);crystal(c,xx,yy,3+i%3*1.4,m,b,th);}
          for(let i=0;i<(q.lite?7:13);i++){const v=(t*4+pr(i+20))%1,spread=(i-(q.lite?3:6))*2.5;crystal(c,px-10-v*47,y+spread*v+Math.sin(i+t*8)*2,1.5+pr(i)*2.4,m,b*(1-v)*.83,i+t);}
          smoke(c,px-23,y,33,t,m.mid,b*.23,7);
        }
        if(impact){
          const f0=C(elapsed*8),thaw=C((t-dur+.8)/.8);light(c,hx,hy,62,m.mid,b*.39*(1-thaw),.7);rigGlaze(c,h,m,b*f0*(1-thaw*.6),t,'ice');
          if(thaw>0)for(let j=0;j<6;j++){const v=(t*2+j*.17)%1;oval(c,hx+(j-2.5)*5,Math.min(floor,hy+v*28),.8,2.2,m.hot,b*thaw*(1-v));}
          for(let i=0;i<12;i++){const px=hx+(pr(i)-.5)*36,py=lerp(h?.top??hy-28,h?.bottom??hy+32,pr(i+8));star(c,px,py,1+(Math.sin(t*6+i)*.5+.5)*3,m.hot,b*.67,t+i,4);}
          cluster(c,hx,hy,elapsed,40,m,b,'ice',q);
          for(const bone of (h?.bones||[]).slice(0,q.lite?8:16)){
            const [ax,ay,bx,by,w]=bone,dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy)||1;
            for(let j=1;j<=3;j++){const v=j/4,xx=lerp(ax,bx,v),yy=lerp(ay,by,v),size=Math.min(9,w*.32+elapsed*.14),nx=-dy/len,ny=dx/len;
              ink(c,[[xx-nx*size,yy-ny*size],[xx+dx/len*size*.5,yy+dy/len*size*.5],[xx+nx*size,yy+ny*size]],m.hot,.72,b*f0*.8);}
          }
        }break;}
      case 'bloodbending': {
        const px=x-48,py=Math.max(-176,y-70);
        light(c,px,py,27,m.hot,b*.40,.81);oval(c,px,py,13,13,'#f1d8d1',b*.51);oval(c,px+5,py-2,11,11,'#202132',b*.91);
        if(h){
          const joints=h.joints||[];
          for(const [ax,ay,bx,by] of (h.bones||[]).slice(0,q.lite?8:16)){
            const v=(t*.96+pr(12))%1;
            ink(c,[[lerp(ax,bx,v),lerp(ay,by,v)],[lerp(ax,bx,v*.67),lerp(ay,by,v*.67)]],m.hot,1.3,b*Math.sin(v*PI)*.65);
          }
          for(let i=0;i<joints.length;i++){
            const [jx,jy]=joints[i],z=4+Math.sin(t*10+i)*1.9;
            rim(c,jx,jy,z,m.mid,1.2,b*.91,.70);ink(c,pts(14,v=>[lerp(hx,jx,v)+Math.sin(v*PI)*Math.sin(t*8+i+v*6)*7,lerp(hy,jy,v)]),m.hot,.76,b*.68);
          }
        }else for(let i=0;i<6;i++)rim(c,x,y,8+i*3,m.mid,1.12,b*.68,.62,t+i,t+i+.52);
        break;}
      case 'acid_spit': {
        const launch=S((t-at*.14)/(at*.86)),sx=x-118,px=lerp(sx,x,launch),py=y-25*Math.sin(launch*PI);
        if(t<at+.22){
          const trail=pts(17,v=>Math.max(0,launch-(1-v)*.43));
          const q0=trail.map(z=>[lerp(sx,x,z),y-25*Math.sin(z*PI)]);
          for(let i=0;i<16;i+=q.lite?4:2){
            const [xx,yy]=q0[i],fall=(1-i/16)**2*pre;
            oval(c,xx,yy+fall*(10+pr(i)*27),1.7,2.9,m.hot,b*.81);
          }
          ink(c,q0,m.dark,16,b*.89);ink(c,q0,m.mid,9,b*.95);ink(c,q0,m.hot,1.8,b*.92);globe(c,px,py,8+4*pre,m,t,b);
        }
        if(q.pool){
          const xx=q.pool.x, yy=q.pool.y, r=15+31*E((t-at)/.75);
          light(c,xx,yy-1,r*1.8,m.mid,b*.51,.15);
          oval(c,xx,yy,r,3+r*.095,m.dark,b*.94);
          oval(c,xx+2,yy-1,r*.83,2+r*.053,m.mid,b*.88);
          rim(c,xx,yy-1,r*.77,m.hot,1.1,b*.68,.12);
          for(let j=0;j<(q.lite?7:12);j++){
            const phase=(t*(.59+j%3*.12)+pr(j))%1,bb=1+5.1*phase,d=(pr(j+8)-.5)*r*1.72;
            if(phase<.79){
              oval(c,xx+d,yy-1-phase*18,bb,bb*.89,m.dark,b*(1-phase)*.77);
              rim(c,xx+d,yy-1-phase*18,bb,m.hot,.68,b*(1-phase)*.86,.91,-2.9,.60);
            }
          }
          smoke(c,xx,yy-6,r*.72,t,m.mid,b*.32,7);
        }
        if(q.surface){
          const z=q.surface,s=C(1-(t-z.t)*1.8)*b,r=z.r;
          light(c,z.x,z.y,r*2,m.mid,s*.62,.62);
          for(let j=0;j<8;j++){
            const d=(pr(j+24)-.5)*r*2,f0=(t*.8+pr(j))%1,py=z.y-r*.24-f0*24;
            oval(c,z.x+d,py,1.2+f0*2.2,.9+f0*1.74,m.mid,s*(1-f0));
            rim(c,z.x+d,py,1.25+f0*2.25,m.hot,.66,s*(1-f0),.76,-2.4,.22);
          }
        }
        for(const body of (q.contacts||[])){
          const xx=body.x,yy=body.y;
          const r=11+10*E(elapsed/2.2);
          const crust=radial(c,xx,yy,r,[[0,'#151927'],[.25,'#3d2d25'],[.47,'#5b5c29'],[.84,m.mid],[1,rgba(m.mid,0)]]);
          oval(c,xx,yy,r,r*.71,crust,b*.84,.40);
          const p0=pts(13,v=>[xx+Math.sin(v*PI*3+t*5)*2,yy+12*v]);
          ink(c,p0,m.mid,2.2,b*.82);
          // Thin material rivulets follow each actual contact, rather than a cast-centred glow.
          for(let j=0;j<3;j++){
            const u0=(t*.58+pr(j+28))%1,dx=(j-1)*r*.42,dy=7+u0*18;
            const drip=pts(9,v=>[xx+dx+Math.sin(v*PI*2+j)*2,yy+v*dy]);
            ink(c,drip,m.dark,3.1,b*.62);ink(c,drip,m.mid,1.35,b*.9);oval(c,xx+dx,yy+dy,1.4,2.3,m.hot,b*.76);
          }
          for(let j=0;j<6;j++){const z=(t*.76+pr(j+3))%1,[px,py]=p(xx,yy-z*14,r*(.65+z*.51),pr(j)*TAU,.48);
            oval(c,px,py,1+z*2.6,1+z*2.1,m.hot,b*(1-z)*.92);}
          cluster(c,xx,yy,elapsed,34,m,b*.94,'ash',q);
        }break;}
      case 'force_lightning': {
        const px=x-154;
        fist(c,px-12,y-11,10,{hot:'#ddafac',mid:'#72505c',dark:'#1a1541'},b);
        fist(c,px-17,y+12,9,{hot:'#c5b1df',mid:'#655780',dark:'#1c1843'},b);
        light(c,hx,hy,68,m.mid,b*.61,.61);
        for(let i=0;i<(q.lite?6:10);i++){
          const j=i%2?1:-1, ex=lerp(px,hx+(pr(i+8)-.5)*24,pre),ey=lerp(y+j*11,hy+(i/(q.lite?5:9)-.5)*54+j*5,pre);
          arcBolt(c,px+j*4,y+j*11,ex,ey,i%3===0?1.5:1.04,m,b*.89,i*17+Math.floor(t*25));
        }
        if(impact){star(c,hx,hy,9+(Math.sin(t*14)*.5+.5)*6,m.hot,b*.86,t,6);smoke(c,hx,hy-6,26,t,m.dark,b*.37,8);cluster(c,hx,hy,elapsed,42,m,b,'electric',q);}
        break;}
    }
    drawDetail(c,q);
    // Render at most the last two real gameplay contacts; never invent a hit on a miss.
    if(m.harm && q.marks?.length){
      for(const hit of q.marks.slice(-2)){
        const a=t-hit.t, scale=(1-C(a/.23))*b;
        if(a<0||scale<.015)continue;
        if(['slash','pierce','shrine'].includes(m.kind))slash(c,hit.x,hit.y,12+E(a/.2)*26,18,m,scale*.85);
        else {star(c,hit.x,hit.y,5+17*E(a/.22),m.hot,scale*.94,hit.t*3,6);light(c,hit.x,hit.y,18,m.mid,scale*.62,.71);}
      }
    }
    c.restore();return true;
  }
  return Object.freeze({materials,draw,drawDetail,drawAftermath,drawSourceResidue,aftermathDuration});
})();
