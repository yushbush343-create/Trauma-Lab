// Original fiction-inspired powers. Art is drawn natively; no borrowed assets.
window.BL_INSTALL_POWERS2 = function installPowers2(api) {
  'use strict';
  const { LIST, mkFx, sweep, segsNear, cut, react, locate, report, relieve, hurtAt, signatureDamage, sigPose, environment, lite, impactFeedback, secondaryContact } = api;
  const signatures = signatureDamage ? window.BL_SIGNATURES : null;
  const E = window.BL_MELEE.E, TAU = Math.PI * 2;
  const palettes = [[103,226,255],[255,174,75],[216,138,255],[120,249,155],[255,109,143],[255,224,121],[148,166,255],[227,248,255]];
  const rgba = (c,a) => 'rgba('+c.join(',')+','+Math.max(0,Math.min(1,a))+')';
  const nrm = (x,y) => { const d=Math.hypot(x,y)||1; return [x/d,y/d]; };
  const polar = (x,y,r,a) => [x+r*Math.cos(a),y+r*Math.sin(a)];
  const curve = (n, f) => Array.from({length:n+1},(_,i)=>f(i/n));
  const lerp = (a,b,t) => a+(b-a)*t;
  const outline = (c,points) => { c.beginPath(); for(let i=0;i<points.length;i++) c[i?'lineTo':'moveTo'](...points[i]); };
  const glyph = (x,y,r,s,ang,star) => curve(s,p=>polar(x,y,r*(star && Math.round(p*s)%2 ? .44 : 1),p*TAU+ang));
  const point = (q,t) => { const p=Math.max(0,Math.min(1,t))*(q.pts.length-1), i=Math.min(q.pts.length-2,Math.floor(p)); return [lerp(q.pts[i][0],q.pts[i+1][0],p-i),lerp(q.pts[i][1],q.pts[i+1][1],p-i)]; };
  const ivory=[255,243,216], inkDark=[19,20,27];
  const shape=(c,pts,color,alpha)=>{outline(c,pts);c.closePath();c.fillStyle=rgba(color,alpha);c.fill();};
  const lineArt=(c,pts,color,a,w)=>{outline(c,pts);c.lineWidth=w;c.strokeStyle=rgba(color,a);c.stroke();};
  const oval=(c,x,y,w,h,color,a,angle=0)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,w),Math.max(.1,h),angle,0,TAU);c.fillStyle=rgba(color,a);c.fill();};
  const block=(c,x,y,w,h,color,a)=>{c.fillStyle=rgba(color,a);c.fillRect(x,y,w,h);};
  function piano(c,x,y,t,a,col){
    c.save();c.translate(x,y);c.rotate(-.18*(1-t)+.05);
    shape(c,[[-24,-17],[14,-18],[28,-9],[25,7],[-25,7],[-28,-4]],inkDark,a);
    shape(c,[[-23,-17],[12,-19],[27,-10],[-27,-7]],col,a);
    block(c,-26,-6,51,11,[98,55,48],a); block(c,-24,1,49,5,col,a);
    for(let i=0;i<9;i++)block(c,-23+i*5.25,-3,4.4,5,ivory,a);
    for(let i=0;i<8;i++)if(i%3!==1)block(c,-20+i*5.25,-4,2,3,inkDark,a);
    block(c,-19,6,4,9,col,a);block(c,15,6,4,9,col,a);
    for(let i=0;i<5;i++)lineArt(c,[[-23+i*11,-21],[-25+i*11,-34-i%3*5]],col,a*.72,1.4);
    c.restore();
  }
  function impact(c,q){
    const u=Math.min(1,q.age/.36), r=8+31*(1-(1-u)**3), col=q.spec.color, a=(1-u)**1.4;
    c.save();c.translate(q.x,q.y);c.rotate(q.a);
    if(q.spec.mode==='soft'){
      oval(c,0,0,r*.62,r*.7,col,a*.17);
      lineArt(c,[[-5,0],[5,0]],ivory,a,1.8);lineArt(c,[[0,-5],[0,5]],ivory,a,1.8);
    }else{
      for(let i=0;i<7;i++){
        const ang=(i-3)*.44,u1=r*(.34+i%2*.18),u2=r*(.81+i%3*.12);
        shape(c,[polar(0,0,u1,ang-.11),polar(0,0,u2,ang),polar(0,0,u1,ang+.09)],i%3?col:ivory,a);
      }
      shape(c,glyph(0,0,8*(1-u)+1,8,.3,true),ivory,a*.83);
    }
    c.restore();
  }
  function traceHero(c,q,t,a,x,y,dx,dy){
    const k=q.spec.key,col=q.spec.color;
    if(!['ember_forms','rubber_receipt','kitchen_comet','ornithopter_wake','paper_constellation',
      'moon_rabbit','elastic_rebound','shadow_relay','thunder_caption','wizard_return','inversion_lane',
      'panel_break','redline_vault','orbit_fist','bargain_thread','pixel_stack'].includes(k))return;
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    const w=q.width,z=Math.sin(t*26);
    if(k==='ember_forms'){
      for(let i=0;i<6;i++){
        const v=(i-2)*4.7, l=19+i%3*7;
        const curl=curve(12,p=>[-l*p,v+Math.sin(p*Math.PI)*((i%3)-1)*13+z*4*p]);
        shape(c,[[13,0],[4,v+6],...curl,[-5,v-7],[4,v-5]],i%3===0?[216,47,36]:i%3===1?[255,126,41]:[255,219,98],a*(.90-i*.065));
        if(i<4)shape(c,[[5,v],[-13,v+3],[-21,z*3+v],[-8,v-1]],ivory,a*.47);
      }
    }else if(k==='kitchen_comet'){
      oval(c,-5,0,12,7,[98,47,46],a);oval(c,-5,-1,10,6,col,a);oval(c,-2,-3,5,2,ivory,a*.7);
      shape(c,[[3,-3],[14,-5],[15,-2],[4,1]],col,a);
    }else if(k==='ornithopter_wake'){
      const flap=9+5*z;
      for(const d of [-1,1]){shape(c,[[9,0],[4,d*flap],[-24,d*(flap+13)],[-16,d*4],[-5,d*2]],col,a*.8);
        lineArt(c,[[-24,d*(flap+13)],[-5,d*2],[9,0]],ivory,a*.58,1);}
      shape(c,[[15,0],[2,3],[-14,2],[-14,-2],[2,-3]],ivory,a);
    }else if(k==='paper_constellation'||k==='moon_rabbit'){
      if(k==='moon_rabbit'){
        const cres=curve(12,p=>polar(-5,0,13,-1.03+p*4.98));
        shape(c,[...cres,...curve(8,p=>polar(-1,0,9,3.97-p*5.05))],ivory,a*.86);
      }else{
        shape(c,[[11,0],[-11,-8],[-7,1],[-10,7]],ivory,a);
        shape(c,[[11,0],[-7,1],[-10,7]],col,a);
        lineArt(c,[[-26,6],[-17,4],[-11,-8]],col,a*.56,1);
      }
    }else if(k==='elastic_rebound'||k==='rubber_receipt'||k==='bargain_thread'){
      const spiral=curve(17,p=>[-26+p*37,Math.sin(p*TAU*2+t*18)*(k==='bargain_thread'?2:5)*Math.sin(p*Math.PI)]);
      lineArt(c,spiral,inkDark,a*.84,w+4);lineArt(c,spiral,col,a,w+1);
      for(let i=4;i<17;i+=4)lineArt(c,[spiral[i],spiral[i+1]],ivory,a*.8,1.1);
    }else if(k==='thunder_caption'||k==='wizard_return'||k==='inversion_lane'){
      const arrow=k==='inversion_lane'?-1:1;
      for(let i=0;i<3;i++)shape(c,[[arrow*(10-i*7),0],[arrow*(-3-i*7),7+i*2],[arrow*(1-i*7),0],[arrow*(-3-i*7),-7-i*2]],i?col:ivory,a*(.89-i*.21));
    }else if(k==='pixel_stack'){
      const pieces=[[[0,1],[1,1],[1,0],[2,0]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1]]];
      const n=Math.round(q.delay/.1)%pieces.length,shade=[[255,69,75],[76,125,248],[255,208,61]][n];
      c.rotate(Math.PI/2);
      for(const [i,j] of pieces[n]){
        const px=i*9-13,py=j*9-9;
        block(c,px,py,9,9,inkDark,a);block(c,px+1,py+1,7,7,shade,a);
        block(c,px+2,py+1,6,1,ivory,a*.78);block(c,px+1,py+2,1,5,ivory,a*.40);
      }
    }else if(k==='orbit_fist'){
      for(let i=0;i<4;i++){block(c,1+i*2,-8+i*4,9,3,col,a);block(c,5+i*2,-8+i*4,4,1,ivory,a);}
      shape(c,[[4,-8],[-8,-6],[-12,-1],[-9,6],[8,6]],col,a*.68);
    }else if(k==='panel_break'){
      for(let i=0;i<4;i++){const d=i%2?1:-1,j=i>1?1:-1;lineArt(c,[[d*(w+4),j*(5+w)],[d*(w+8),j*(5+w)],[d*(w+8),j*(2+w)]],ivory,a,1.3);}
    }else{
      const off=k==='shadow_relay'?1:0;
      for(let i=0;i<4;i++)shape(c,[[9-i*7,z*2],[0-i*8,-6],[-9-i*7,-1],[-2-i*8,5]],off?inkDark:col,a*(.83-i*.14));
      lineArt(c,[[6,0],[-6,2],[-18,-2]],col,a*.82,2);
    }
    c.restore();
  }
  function fieldHero(c,q,t,a,r){
    const k=q.spec.key,col=q.spec.color, x=q.x,y=q.y;
    if(k==='clockwork_hour'||k==='roulette_mark'){
      oval(c,x,y,r*.80,r*.80,inkDark,a*.67);
      for(let i=0;i<12;i++){
        const j=i*TAU/12+(k==='roulette_mark'?t*2:0);
        lineArt(c,[polar(x,y,r*(i%3?.61:.54),j),polar(x,y,r*.79,j)],i%3?col:ivory,a*.85,i%3?1.4:2.6);
      }
      for(const [m,w] of [[.44,2],[.61,1]])lineArt(c,[[x,y],polar(x,y,r*m,t*8*w-1)],ivory,a*.85,w);
      return true;
    }
    if(k==='foxfire_parade'||k==='borrowed_name'||k==='silent_decree'){
      const m=r*.62;
      if(k==='foxfire_parade'){
        const pts=[[-.86,-1.04],[-.26,-.58],[.31,-.58],[.84,-1.03],[.71,.17],[.41,.43],[.02,.84],[-.38,.42],[-.75,.18]].map(([u,v])=>[x+m*u,y+m*v+3*Math.sin(t*8)]);
        shape(c,pts,col,a*.91);
        for(const d of [-1,1])shape(c,[[x+d*m*.14,y+m*.04],[x+d*m*.57,y-m*.12],[x+d*m*.43,y+m*.15]],inkDark,a);
        oval(c,x,y+m*.46,2.4,1.6,ivory,a);
      }else{
        const pts=glyph(x,y,m, k==='borrowed_name'?4:3,-Math.PI/2);
        shape(c,pts,inkDark,a*.66);lineArt(c,pts,col,a*.88,2);
        for(let i=0;i<3;i++)lineArt(c,[[x-m*(.3-i*.055),y-5+i*5],[x+m*(.3-i*.055),y-5+i*5]],ivory,a,.9);
      }
      return true;
    }
    if(k==='eight_gates'){
      const t0=Math.min(1,t/q.life),rise=10+30*t0;
      for(let j=0;j<9;j++){
        const n=j-4,d=(.2+.11*(j%4))*r, wobble=Math.sin(j*2.4+t*17)*r*.24;
        shape(c,[[x+n*r*.23-d,y+r*.19],[x+n*r*.25+wobble,y-rise*(.55+j%3*.22)],[x+n*r*.23+d,y-r*.12]],j%3===0?[255,170,144]:[156+j*9,21+j*3,31],a*(.5+j%3*.11));
      }
      lineArt(c,curve(15,p=>[x+(p*2-1)*r,y+Math.sin(p*Math.PI)*r*.34]),[255,103,83],a*.85,2.4);
      return true;
    }
    if(k==='hex_notes'||k==='magnet_yoke'){
      for(let i=0;i<(k==='magnet_yoke'?2:3);i++){
        const cx=x+(i-1)*r*.17, d=r*(.46+i*.19);
        const pts=glyph(cx,y,d,k==='hex_notes'?6:4,Math.PI/4+t*.65);
        if(i===0)shape(c,pts,col,a*.31);
        lineArt(c,pts,i%2?ivory:col,a*(.83-i*.15),i===0?2.7:1.2);
      }
      if(k==='magnet_yoke'){block(c,x-r*.23,y-1,r*.46,2,ivory,a);if(q.delay>0)block(c,x-1,y-r*.23,2,r*.46,ivory,a);}
      return true;
    }
    if(k==='bell_of_tides'||(k==='force_brake'&&q.wave)){
      for(let i=0;i<4;i++){
        const d=r*(.57+i*.14);
        lineArt(c,curve(11,p=>[x+(p*2-1)*d,y+(i-1.5)*r*.13+Math.sin(p*TAU+t*9+i)*d*.19]),i%2?ivory:col,a*(.8-i*.13),2.7-i*.37);
      }
      return true;
    }
    return false;
  }
  function traceArt(c,q,t,a){
    const s=q.spec,col=s.color,head=Math.min(1,t/q.travel),tail=Math.max(0,head-q.tail);
    const pts=curve(Math.min(22,Math.max(3,Math.ceil((head-tail)*30))),p=>point(q,lerp(tail,head,p)));
    const tip=pts[pts.length-1], back=pts[pts.length-2], [dx,dy]=nrm(tip[0]-back[0],tip[1]-back[1]);
    const [x,y]=tip, w=q.width, fast=s.key==='meteor_palm'||s.key==='kaiju_crown'||s.key==='rail_dash';
    const bands=pts.map(([px,py],i)=>{
      const [xx,yy]=pts[Math.min(pts.length-1,i+1)], [ax,ay]=pts[Math.max(0,i-1)];
      const [vx,vy]=nrm(xx-ax,yy-ay), taper=Math.sin(Math.PI*.89*i/(pts.length-1));
      return [px,py,-vy,vx,Math.max(.5,w*taper*(fast?2.05:1.04))];
    });
    for(const [size,color,opacity] of [[1.6,col,.24],[1,col,.87],[.4,ivory,.95]]){
      if(!fast&&size===1.6)continue;
      shape(c,[...bands.map(([px,py,u,v,r])=>[px+u*r*size,py+v*r*size]),
        ...[...bands].reverse().map(([px,py,u,v,r])=>[px-u*r*size,py-v*r*size])],color,a*opacity);
    }
    if(s.key==='pocket_piano'&&w>=8&&head<.99){piano(c,x,y,head,a,col);return;}
    if(s.key==='meteor_palm'&&w>8){
      const length=Math.hypot(x-pts[0][0],y-pts[0][1]),p1=pts[0],f=Math.min(1,head*5);
      for(let j=0;j<9;j++){
        const k=j-4,off=k*w*.46,stretch=.22+(j%4)*.14,glow=j%3===0?ivory:col;
        const px=p1[0]+dx*length*stretch,py=p1[1]+dy*length*stretch;
        lineArt(c,[[px-dy*off,py+dx*off],[x-dy*off*.58,y+dx*off*.58]],glow,a*(.25+.10*(j%3)),1.1+(j%3)*.65);
      }
      oval(c,x-dx*3,y-dy*3,w*1.35*f,w*1.05*f,col,a*.79,Math.atan2(dy,dx));
      oval(c,x+dx*2,y+dy*2,w*.93*f,w*.71*f,ivory,a*.95,Math.atan2(dy,dx));
      return;
    }
    traceHero(c,q,t,a,x,y,dx,dy);
    if(s.style===4 && s.key==='hex_notes'){
      for(let i=0;i<4;i++){const off=(i+.4)*w*.86;block(c,x-dx*off-dy*(i%2?4:-4)-3,y-dy*off+dx*(i%2?4:-4)-3,6,6,i%2?col:ivory,a);}
    }else if(s.key==='glass_dragon'&&w>3){
      const angle=Math.atan2(dy,dx), r=7+w, p=(len,ang)=>polar(x,y,len,angle+ang);
      shape(c,[p(r,0),p(r*.82,.68),p(r*.4,2.55),p(r*1.21,2.85),p(r*.87,Math.PI),p(r*1.21,-2.85),p(r*.4,-2.55),p(r*.82,-.68)],col,a);
      oval(c,...p(r*.5,-.4),2,1.2,inkDark,a);
      for(let i=2;i<bands.length;i+=3){const [bx,by,u,v,d]=bands[i];shape(c,[[bx,by],[bx+u*d*1.9,by+v*d*1.9],[bx-dx*5,by-dy*5]],ivory,a*.75);}
    }else if(s.style===6||s.style===7){
      for(let i=2;i<pts.length;i+=4){const [px,py]=pts[i];shape(c,glyph(px,py,3+w*.33,4,t+i,true),i%3?col:ivory,a*.82);}
    }else{
      const len=fast?22:7+w, ang=Math.atan2(dy,dx);
      shape(c,[polar(x,y,len*.5,ang),polar(x,y,w*1.45,ang+1.42),polar(x,y,len,ang+Math.PI),polar(x,y,w*1.45,ang-1.42)],ivory,a*.94);
      for(let i=0;i<3;i++){
        const side=i%2?1:-1, d=w*(1.7+i*.44);
        lineArt(c,[[x-dx*(len+i*5)-dy*side*d,y-dy*(len+i*5)+dx*side*d],
          [x-dx*2-dy*side*d,y-dy*2+dx*side*d]],col,a*.38,fast?1.7:1.0);
      }
    }
  }
  const dotPortal=(c,x,y,col,a)=>oval(c,x,y,1.35,2.2,col,a*.78);
  function fieldArt(c,q,t,a){
    const {spec:s,x,y}=q,col=s.color, u=Math.min(1,t/q.life);
    const r=Math.max(3,q.r*(q.wave?Math.min(1,u*1.1):(.68+.32*Math.min(1,u*5))));
    const k=s.key, rot=t*q.spin;
    if(fieldHero(c,q,t,a,r))return;
    if(k==='folding_sky'||k==='mirror_hall'||k==='prism_construct'||k==='transmute_grid'){
      for(let i=0;i<5;i++){
        const n=i*TAU/5+rot*.4, d=r*(1-.27*u);
        shape(c,[polar(x,y,r,n-.36),polar(x,y,d*.39,n-.24),polar(x,y,d*.62,n+.21),polar(x,y,r*1.04,n+.3)],col,a*(i%2?.55:.78));
        lineArt(c,[polar(x,y,d*.38,n-.24),polar(x,y,d*.62,n+.21),polar(x,y,r*1.04,n+.3)],ivory,a*.63,1.3);
      }
      return;
    }
    if(k==='pocket_piano'&&q.delay===0){
      for(let i=0;i<4;i++){const side=i%2?1:-1, j=i>1?1:-1;
        lineArt(c,[[x+side*r*.9,y+j*r*.49],[x+side*r*.9,y+j*r*.71],[x+side*r*.66,y+j*r*.71]],col,a*.74,2);}
      return;
    }
    if(k==='painted_tunnel'){
      const w=r*.73,h=r*.78;
      const arch=curve(18,u=>[x+w*Math.cos(Math.PI+Math.PI*u),y-h*.19+h*Math.sin(Math.PI+Math.PI*u)]);
      const opening=[[x-w,y+h*.68],...arch,[x+w,y+h*.68]];
      shape(c,opening,inkDark,a*.94);
      lineArt(c,[[x-w,y+h*.64],...arch,[x+w,y+h*.64]],[207,183,145],a*.86,3.2);
      for(let i=1;i<8;i++){const j=i*Math.PI/8;lineArt(c,[[x+Math.cos(j)*w,y-h*.19-Math.sin(j)*h],
        [x+Math.cos(j)*(w+6),y-h*.19-Math.sin(j)*(h+6)]],[221,195,154],a*.82,1.15);}
      for(let i=0;i<3;i++)lineArt(c,[[x-w*.9,y+h*.66+i*2.7],[x+w*.91,y+h*.63+i*2.7]],i%2?col:ivory,a*(.66-i*.13),1.25);
      return;
    }
    if(k.includes('portal')||k.includes('tunnel')||k.includes('gate')){
      oval(c,x,y,r*.71,r,inkDark,a*.82);oval(c,x,y,r*.45,r*.8,col,a*.2);
      if(k==='portal_pinch'){
        const flames=curve(36,p=>[x+Math.cos(p*TAU)*r*.55*(1+.08*Math.sin(p*TAU*7+t*8)), y+Math.sin(p*TAU)*r]);
        lineArt(c,flames,col,a*.96,3.8);lineArt(c,flames,ivory,a*.55,.85);
        for(let i=0;i<7;i++){const j=rot+i*TAU/7;const px=x+Math.cos(j)*r*.62,py=y+Math.sin(j)*r*1.13;dotPortal(c,px,py,col,a);}
        return;
      }
      for(let i=0;i<4;i++){const a0=rot+i*TAU/4,v=curve(7,j=>[x+Math.cos(a0+j*.96)*r*.74,y+Math.sin(a0+j*.96)*r]);
        lineArt(c,v,i%2?col:ivory,a*(i%2?.84:.57),3);}
      return;
    }
    if(s.style===3||s.style===4){
      for(let i=0;i<7;i++){
        const a0=i*TAU/7, [px,py]=polar(x,y,r,a0),d=(1-u)*6+2;
        block(c,px-d/2,py-d/2,d,d,i%2?ivory:col,a);
      }
      if(k==='comic_mute'){shape(c,[[x-r*.25,y+r*.16],[x-r*.16,y+r*.8],[x+r*.17,y+r*.26]],ivory,a);oval(c,x,y,r*.58,r*.34,ivory,a);}
      else if(k==='savepoint'){lineArt(c,glyph(x,y,r*.58,4,Math.PI/4),col,a*.7,2);block(c,x-r*.21,y-1,r*.42,2,ivory,a);block(c,x-1,y-r*.21,2,r*.42,ivory,a);}
      else lineArt(c,glyph(x,y,r*.46,Math.max(4,Math.abs(q.sides)),Math.PI/4),col,a*.7,1.6);
      return;
    }
    const sides=Math.abs(q.sides);
    for(let i=0;i<6;i++){
      const t0=rot*.47+i*TAU/6,d=r*(i%2?.94:1);
      const pts=curve(5,p=>polar(x,y,d,t0+p*(.63+(i%2)*.18)));
      lineArt(c,pts,col,a*.8,q.wave?4*(1-u)+.8:2.1);
      if(!q.wave||i%2===0)shape(c,[polar(x,y,d*.76,t0+.38),polar(x,y,d*1.08,t0+.13),polar(x,y,d*.99,t0+.5)],i%2?col:ivory,a*.68);
    }
    if(!q.wave && sides>2&&s.style!==0) lineArt(c,glyph(x,y,r*.43,sides,-rot*.5,q.sides<0),col,a*.49,1.3);
    if(s.key==='meteor_palm'){
      const b=r*(.26+.48*Math.min(1,t*3.4));oval(c,x,y,b*1.7,b*1.7,col,a*.21);
      oval(c,x,y,b,b,col,a*.88);oval(c,x,y,b*.62,b*.62,ivory,a*.96);
      for(let j=0;j<7;j++){const g=j*TAU/7+t*2;shape(c,[polar(x,y,b*.92,g-.12),polar(x,y,b*(2.2+j%2*.2),g),polar(x,y,b*.98,g+.14)],ivory,a*.83);}
    }
  }
  function draw(c,q){
    if(q.controller){
      if(signatures){
        const contacts=Array.from(q.spec.castState.signatureContacts?.values()||[],v=>({hit:v.hit,target:locate?locate(v.target):v.target})).filter(v=>v.target);
        signatures.draw(c,q.spec.key,{x:q.x,y:q.y,age:q.age,contact:q.contact,contacts,lite:lite?.()});
      }
      return;
    }
    if( q.age<(q.delay||0))return;
    c.save();
    c.lineCap='round';c.lineJoin='round';
    if(q.impact)impact(c,q);
    else if(q.tether && q.tip){
      const a=Math.max(0,1-q.age/q.dur), {x,y}=q, {x:u,y:v}=q.tip;
      const path=curve(9,p=>[lerp(x,u,p),lerp(y,v,p)+Math.sin(p*TAU+q.age*27)*Math.sin(p*Math.PI)*5]);
      lineArt(c,path,q.spec.color,a*.55,3.5);lineArt(c,path,ivory,a*.8,1.1);
    }
    else if(!q.tether){
      const t=q.age-q.delay,a=Math.max(0,1-t/q.life)**.72;
      if(signatures?.data[q.spec.key]){
        // Keep collision cues faint and cheap on mobile. The controller draws the authored move.
        if(q.pts && t<q.travel+.16){
          const end=Math.min(1,t/q.travel),start=Math.max(0,end-q.tail);
          lineArt(c,curve(6,p=>point(q,lerp(start,end,p))),q.spec.color,.11*a,Math.min(2,q.width));
        }else if(!q.pts && q.wave){
          const r=Math.max(1,q.r*Math.min(1,t/q.life));
          lineArt(c,curve(15,p=>polar(q.x,q.y,r,p*TAU)),q.spec.color,.17*a,1.5);
        }
      }else if(q.pts)traceArt(c,q,t,a);else fieldArt(c,q,t,a);
    }
    c.restore();
  }
  const labels={push:'Knockback',pull:'Pull',lift:'Launch',drop:'Slam',slide:'Side throw',
    spin:'Spin',edge:'Slice',glow:'Burn',dread:'Flinch',soft:'Pain relief'};
  const strength={push:2.7,pull:2.1,lift:3,drop:3.3,slide:2.9,spin:2.4,edge:1.8,glow:1.7,dread:1.3};
  const directTimes=[
    .51,.28,.47,.19,.26, .65,.17,.53,.41,.28, .42,.34,.55,.21,.69,
    .24,.48,.61,.29,.62, .25,.16,.51,.68,.50, .22,.45,.25,.32,.27,
    .31,.31,.39,.36,.47, .44,.45,.46,.32,.48];
  function hit(spec,o,dx,dy,scale=1,primary=false,age=spec.contact) {
    const {castState:k,mode}=spec, body=o.bd || o.seg;
    if(mode==='soft'&&k.main!=='soft')return;
    if(signatures?.data[spec.key]){
      if(!primary && mode!==k.main)return;
      if(!signatures.hit({damage:signatureDamage},spec.key,k,o,age))return;
      k.confirmed.add(body);
      secondaryContact?.(spec.key,o);
      report(spec.name+' · '+signatures.data[spec.key].effect.toLowerCase());
      const op=signatures.data[spec.key].ops[0][0];
      if(impactFeedback)impactFeedback(spec.key,o,locate?.(o)||o);
      else sound(op==='burn'||op==='detonate'?'boom':op==='crosscut'||op==='slice'?'slice':op==='hold'||op==='relief'?'whoosh':'thud',.56);
      return;
    }
    let modes=k.affected.get(body);
    if(!modes){modes=new Set();k.affected.set(body,modes);}
    if(modes.has(mode)&&(!primary||k.confirmed.has(body)))return;
    modes.add(mode);
    let [a,b]=nrm(dx,dy); o.nm=spec.name;
    if(!a&&!b){a=k.x>=0?1:-1;b=0;}
    if(mode==='pull') {a=-a;b=-b;}
    if(mode==='pull' && primary && locate){
      const anchor=k.anchor||k;
      addFx({spec, tether:o, x:anchor.x, y:anchor.y, dur:.48, next:0});
      scale*=.51;
    }
    if(mode==='lift') {a*=.32;b=-1;}
    if(mode==='drop') {a*=.08;b=1;}
    if(mode==='spin') [a,b]=[-b||.32,a*.55-.37];
    if(mode==='slide') {a=Math.sign(a)||1;b=-.12;}
    if(mode==='push' && Math.abs(b)<.3) b=-.25;
    if(mode==='edge') cut(o,Math.atan2(b,a),3.8,.82);
    if(mode==='glow') hurtAt(o,h=>{E.pain(h,16);E.ignite(h,.65);});
    if(mode==='dread') hurtAt(o,h=>{E.fear(h,5);E.pain(h,4);});
    if(mode==='soft') relieve(o,18);
    else react(o,a,b,Math.max(mode==='dread'?52:95,spec.force*strength[mode])*scale,mode);
    if(primary || !k.aim || k.aim.bd!==o.bd){
      if(!k.confirmed.size)report(spec.name+' · '+labels[mode].toLowerCase());
      if(!k.confirmed.has(body))sound(mode==='drop'?'thud':mode==='edge'?'slice':mode==='soft'?'whoosh':'thud',mode==='drop'?.82:.55);
      k.confirmed.add(body);
    }
    addFx({spec,x:o.x,y:o.y,a:Math.atan2(b,a),impact:true,dur:.36});
  }
  const FX=mkFx((q,dt)=>{
    if(dt<=0 || q.age<(q.delay||0)) return;
    if(q.impact)return;
    if(q.tether){
      const o=locate(q.tether);
      if(!o || Math.hypot(o.x-q.x,o.y-q.y)>72)return true;
      q.tip=o;
      if(q.age>=q.next){
        q.next+=.082;
        const d=Math.hypot(o.x-q.x,o.y-q.y);
        const [u,v]=nrm(q.x-o.x,q.y-o.y);
        react(o,u,v,d>4?Math.min(100,d*5):0,'drag');
      }
      return;
    }
    if(q.controller){
      const k=q.spec.castState;
      if(signatures&&q.age>=q.contact&&!k.environmentDone){k.environmentContact=(k.environmentContact||0)+(environment?.(k,q.age-q.contact)||0);if(!window.BL_POWER_STAGES?.[k.key]?.length||k.environmentStage===undefined)k.environmentDone=true;}
      if(k.aim && !k.direct && q.age>=q.contact){
        k.direct=true;
        const live=locate?(locate(k.aim)||null):k.aim;
        if(live && Math.hypot(live.x-k.x,live.y-k.y)<=40){
          const dx=live.x-k.x, dy=live.y-k.y;
          const mode=q.spec.mode, center=Math.hypot(dx,dy)<3;
          const directDirection=mode==='push'||mode==='slide';
          if(mode==='pull'&&Math.hypot(dx,dy)<12)k.anchor={x:k.x-22,y:k.y-5};
          const anchor=k.anchor||k;
          const alongX=mode==='pull'?live.x-anchor.x:directDirection?k.dir:center?0:dx;
          const alongY=mode==='pull'?live.y-anchor.y:directDirection?-.20:center?1:dy;
          hit(q.spec,live,alongX,alongY,1,true,q.age);
        }
      }
      if(signatures?.data[q.spec.key]){
        const d=signatures.data[q.spec.key],stages=window.BL_POWER_STAGES?.[q.spec.key];let end=Math.max(1.70,q.resolveEnd,q.contact+(stages?.at(-1)?.[0]||0)+.08);
        for(const v of k.signatureContacts?.values()||[])end=Math.max(end,v.hit.age+d.duration+d.aftermath+.06);
        q.dur=end;
      }
      if(!q.summary&&q.age>=(q.resolveEnd??q.dur)-.05){q.summary=true;if(!k.confirmed.size)report(q.spec.name+(k.environmentContact?' · environment affected':' · no contact'));}
      return;
    }
    const t=q.age-q.delay;
    if(q.pts){
      const end=Math.min(1,t/q.travel), start=q.progress;
      if(end>start){
        const subdivisions=Math.max(1,Math.ceil((end-start)*(q.pts.length-1)));
        for(let j=0;j<subdivisions;j++){
          let a=point(q,lerp(start,end,j/subdivisions)), b=point(q,lerp(start,end,(j+1)/subdivisions));
          for(const o of sweep(a[0],a[1],b[0],b[1],q.r,q.seen)){
            if(q.seen.has(o.seg)||reserved(q.spec,o))continue;
            q.seen.add(o.seg); hit(q.spec,o,b[0]-a[0],b[1]-a[1],1,false,q.age);
          }
        }
        q.progress=end;
      }
    }else if(t>=q.next){
      q.next+=q.interval;
      const u=Math.min(1,t/q.life), rad=q.wave?Math.max(5,q.r*u):q.r;
      for(const o of segsNear(q.x,q.y,rad)){
        if(reserved(q.spec,o) || q.wave && q.seen.has(o.seg)) continue;
        if(q.wave) q.seen.add(o.seg);
        hit(q.spec,o,o.x-q.x,o.y-q.y,q.wave || q.interval>q.life?1:.34,false,q.age);
      }

    }
  },(c,q)=>draw(c,q));
  function reserved(s,o){
    const k=s.castState;
    return k.aim && k.aim.bd===o.bd && !k.direct;
  }
  function addFx(q){if(FX.length>=64) FX.shift(); FX.push({age:0,...q});}
  function trace(s,pts,{delay=0,travel=.34,keep=.35,r=8,width=3,tail=.42}={}){
    addFx({spec:s,pts,delay,travel,r,width,tail,life:travel+keep,dur:delay+travel+keep,progress:0,seen:new Set()});
  }
  function field(s,x,y,r,{delay=0,life=.65,wave=false,interval=wave?.05:2,sides=0,spin=2}={}){
    addFx({spec:s,x,y,r,delay,life,interval,sides,spin,wave,next:0,dur:delay+life,seen:new Set()});
  }
  const line=(s,x,y,xx,yy,o)=>trace(s,[[x,y],[xx,yy]],o);
  const curveCast=(s,n,f,o)=>trace(s,curve(n,f),o);
  const tint=(s,mode,force=s.force)=>({...s,mode,force});
  const sound=(key='whoosh',vol=.36)=>{try{emitSound(key,vol);}catch(_){}};
  const catalog=[];
  function power(id,name,palette,mode,force,hint,cast){
    const i=catalog.length;
    catalog.push({id:'p2_'+id,key:id,style:Math.floor(i/5),name,color:palettes[palette],mode,force,hint,cast,contact:directTimes[i]});
  }

  // Anime action: charge, spacing, feints and readable wind-ups.
  power('meteor_palm','Meteor Palm',0,'push',96,'Dragon Ball: charge a blue-white sphere, then release a wide beam.',(s,x,y)=>{
    field(tint(s,'soft'),x-113,y,37,{life:.59,sides:-10}); line(s,x-121,y,x+132,y,{delay:.36,travel:.31,width:13,r:17,tail:.80,keep:.25});
  });
  power('eight_gates','Eight-Step Vault',4,'lift',44,'Naruto: eight rising hits wrapped in red vapor.',(s,x,y)=>{
    for(let i=0;i<8;i++)field(s,x+(i-3.5)*9,y+(3.5-i)*13,19+i*1.65,{delay:i*.065,life:.43,sides:4,spin:5});
  });
  power('folding_sky','Folding Sky',2,'pull',78,'Two crooked seams fold the space between them inward.',(s,x,y)=>{
    for(const d of [-1,1])curveCast(s,22,t=>[x+d*(94*(1-t)+4),y-80+160*t+Math.sin(t*TAU)*16],{travel:.62,width:4}); field(s,x,y,49,{delay:.49,life:.75,interval:.19,sides:4});
  });
  power('shadow_relay','Shadow Relay',6,'push',56,'Three feints arrive at the same point from different angles.',(s,x,y)=>{
    [[-96,62],[99,35],[-62,-82]].forEach(([a,b],i)=>line(s,x+a,y+b,x-a*.35,y-b*.35,{delay:i*.18,travel:.23,tail:.25,width:4}));
  });
  power('ember_forms','Ember Forms',1,'glow',31,'Demon Slayer: a fire crescent and a delayed flaming return slash.',(s,x,y)=>{
    curveCast(s,18,t=>[x+200*(t-.5),y+56*Math.sin(t*Math.PI)],{travel:.47,width:8,tail:.56}); curveCast(s,18,t=>[x-160*(t-.5),y-36*Math.sin(t*TAU)],{delay:.45,travel:.26,width:6,tail:.57});
  });
  // Manga: panel geometry, strange rules and stylized movement.
  power('panel_break','Panel Break',7,'edge',48,'A rectangular panel closes into an X-shaped splice.',(s,x,y)=>{
    trace(tint(s,'push',20),[[x-66,y-46],[x+66,y-46],[x+66,y+46],[x-66,y+46],[x-66,y-46]],{travel:.54});
    for(const d of [-1,1])line(s,x-65,y+d*45,x+65,y-d*45,{delay:.54,travel:.23,width:4});
  });
  power('roulette_mark','Roulette Mark',2,'spin',64,'A clock hand sweeps around a rotating four-point seal.',(s,x,y)=>{
    field(s,x,y,52,{life:1.2,interval:.32,sides:-8,spin:5}); curveCast(s,22,t=>polar(x,y,58,t*TAU*1.25),{travel:.83,delay:.11});
  });
  power('transmute_grid','Transmute Grid',5,'drop',55,'A grid draws itself in rows before firing along its columns.',(s,x,y)=>{
    for(let i=-1;i<=1;i++){line(tint(s,'slide',25),x-66,y+i*28,x+66,y+i*28,{delay:(i+1)*.09});line(s,x+i*34,y-68,x+i*34,y+62,{delay:.36+(i+1)*.09,travel:.25});}
  });
  power('orbit_fist','Orbit Fist',4,'push',76,'A curved strike circles twice and then breaks outward.',(s,x,y)=>{
    curveCast(s,32,t=>polar(x,y,lerp(68,16,t),t*TAU*2),{travel:.78,r:10}); line(s,x,y,x+123,y-19,{delay:.76,width:5});
  });
  power('silent_decree','Silent Decree',6,'dread',14,'Three staggered marks spread a brief panic pulse.',(s,x,y)=>{
    for(let i=0;i<3;i++)field(s,x+(i-1)*47,y+(i===1?-26:0),34,{delay:i*.26,life:1.07,interval:.29,sides:3,spin:-3});
  });
  // Film: wizard duels, space opera, practical stunts and monster spectacle.
  power('force_brake','Force Brake',0,'pull',75,'A soft outer push reverses into a tight inward pull.',(s,x,y)=>{
    field(tint(s,'push',36),x,y,78,{life:.48,wave:true}); field(s,x,y,48,{delay:.36,life:1.02,interval:.19,sides:5});
  });
  power('mirror_hall','Mirror Hall',6,'slide',45,'Four walls deflect a beam in a zigzag through the room.',(s,x,y)=>{
    trace(s,[[x-126,y-58],[x-40,y+62],[x+38,y-62],[x+105,y+56],[x+134,y+13]],{travel:.72,width:4,tail:.28});
    for(const d of [-1,1])field(tint(s,'soft'),x+d*39,y-d*52,14,{life:.78,sides:4});
  });
  power('kaiju_crown','Kaiju Crown',0,'glow',71,'A towering beam rakes down into a spreading ground surge.',(s,x,y)=>{
    line(s,x-29,y-170,x+15,y+50,{delay:.2,travel:.47,width:9,r:15}); field(tint(s,'push',74),x+15,y+50,90,{delay:.65,life:.52,wave:true});
  });
  power('wizard_return','Wizard Return',4,'push',62,'Two crossing spell bolts curve back to their starting sides.',(s,x,y)=>{
    for(const d of [-1,1])curveCast(s,25,t=>[x+d*110*Math.cos(t*TAU),y+(d*32+9)*Math.sin(t*TAU*2)],{travel:.84,width:3});
  });
  power('inversion_lane','Inversion Lane',7,'pull',67,'A strike visually retracts from its end back to its source.',(s,x,y)=>{
    line(tint(s,'soft'),x-136,y,x+136,y,{travel:.28,width:1.5,tail:.85});
    line(s,x+136,y,x-136,y,{delay:.45,travel:.55,width:5,tail:.6});
  });
  // Cartoons: elastic motion, props, impossible drops and comic timing.
  power('painted_tunnel','Painted Tunnel',4,'pull',67,'Looney Tunes: a painted black arch draws in and throws out the dummy.',(s,x,y)=>{
    field(s,x-37,y,39,{life:1.14,interval:.22,sides:0}); field(tint(s,'push',84),x+55,y,53,{delay:.68,life:.66,wave:true}); line(tint(s,'soft'),x-37,y,x+55,y,{delay:.66});
  });
  power('rubber_receipt','Rubber Receipt',5,'spin',52,'A rubber ribbon ricochets in tightening zigzags.',(s,x,y)=>{
    trace(s,[[x-132,y-63],[x-72,y+53],[x-14,y-43],[x+42,y+31],[x+86,y-20],[x+115,y+12]],{travel:.93,width:4,tail:.22});
  });
  power('pocket_piano','Pocket Piano',1,'drop',97,'A falling block plays a spreading row of key strikes.',(s,x,y)=>{
    field(tint(s,'soft'),x,y-38,37,{life:.44,sides:4});line(s,x,y-170,x,y+3,{delay:.35,travel:.27,width:9,r:14});
    for(let i=-3;i<=3;i++)field(tint(s,'lift',42),x+i*18,y+6,16,{delay:.62+Math.abs(i)*.08,life:.42,sides:4});
  });
  power('kitchen_comet','Kitchen Comet',3,'slide',64,'Three springy arcs bounce across the tap point.',(s,x,y)=>{
    for(let i=0;i<3;i++)curveCast(s,17,t=>[x-125+i*67+84*t,y-Math.sin(t*Math.PI)*(61-i*15)],{delay:i*.21,travel:.29,width:5,r:9});
  });
  power('comic_mute','Comic Mute',5,'dread',9,'A chain of pop-art bubbles closes in with tiny harmless-looking jolts.',(s,x,y)=>{
    for(let i=0;i<5;i++){const a=i*TAU/5; field(s,x+54*Math.cos(a),y+39*Math.sin(a),23,{delay:i*.11,life:.48,sides:-10,spin:-4});}
    field(tint(s,'push',30),x,y,37,{delay:.59,life:.44,wave:true});
  });
  // Games: movement tech, bullet-hell lines, rhythm lanes and puzzle geometry.
  power('portal_pinch','Portal Pinch',0,'slide',81,'Portal: blue and orange doors fire alternating lanes.',(s,x,y)=>{
    const blue={...s,color:[71,160,254]}, orange={...s,color:[255,139,38]};
    field(tint(blue,'soft'),x-89,y,29,{life:1.05,sides:0,spin:1.7});
    field(tint(orange,'soft'),x+89,y,29,{life:1.05,sides:0,spin:-1.7});
    for(let i=0;i<4;i++){
      const d=i%2?1:-1;
      line(d>0?orange:blue,x+d*89,y+(i<2?-13:13),x-d*89,y+(i<2?-13:13),{delay:i*.19+.13,travel:.22,width:4,tail:.26});
    }
  });
  power('savepoint','Savepoint Pulse',5,'soft',0,'A checkpoint briefly eases pain, then lifts nearby limbs clear.',(s,x,y)=>{
    field(s,x,y,55,{life:1.65,interval:.28,sides:4,spin:0}); field(tint(s,'lift',26),x,y,75,{delay:1.15,life:.48,wave:true});
  });
  power('rail_dash','Rail Dash',6,'push',91,'A preview line snaps into a single fast rail dash.',(s,x,y)=>{
    line(tint(s,'soft'),x-154,y+9,x+154,y-9,{travel:.42,width:1,tail:.82});line(s,x-154,y+9,x+154,y-9,{delay:.43,travel:.17,width:6,tail:.3,r:13});
  });
  power('hex_notes','Hex Notes',2,'lift',53,'Six rhythm notes land in pairs, with a final center beat.',(s,x,y)=>{
    for(let i=0;i<6;i++){const a=i*TAU/6;field(s,x+61*Math.cos(a),y+50*Math.sin(a),21,{delay:Math.floor(i/2)*.21,life:.52,sides:6});} field(s,x,y,41,{delay:.68,life:.46,sides:6});
  });
  power('pixel_stack','Pixel Stack',3,'drop',63,'Tetris: colored blocks fall and sweep the completed row.',(s,x,y)=>{
    for(const [i,h] of [[-1,48],[1,75],[0,106]])line(s,x+33*i,y-h,x+33*i,y+26,{delay:(i+1)*.1,travel:.41,width:6,r:12});line(tint(s,'slide',47),x-55,y+26,x+64,y+26,{delay:.66,travel:.24});
  });
  // Comics: kinetic spectacle and powers with trade-offs.
  power('redline_vault','Redline Vault',4,'lift',68,'A speed trail vaults over the target and doubles back low.',(s,x,y)=>{
    curveCast(s,26,t=>[x-120+252*t,y-74*Math.sin(t*Math.PI)],{travel:.39,width:3});curveCast(tint(s,'slide',62),20,t=>[x+120-248*t,y+36*Math.sin(t*Math.PI)],{delay:.35,travel:.3,width:3});
  });
  power('prism_construct','Prism Construct',3,'push',70,'A rotating construct grows three spokes out of its central shield.',(s,x,y)=>{
    field(tint(s,'pull',29),x,y,52,{life:.81,interval:.22,sides:7,spin:3});for(let i=0;i<3;i++){const a=i*TAU/3-.3;line(s,x,y,...polar(x,y,112,a),{delay:.43+i*.12,travel:.32,width:5});}
  });
  power('magnet_yoke','Magnet Yoke',4,'pull',62,'Two staggered poles drag nearby limbs in opposite directions.',(s,x,y)=>{
    field(s,x-52,y-20,50,{life:1.35,interval:.18,sides:4,spin:1});field(s,x+52,y+20,50,{delay:.36,life:1.35,interval:.18,sides:4,spin:-1});
  });
  power('elastic_rebound','Elastic Rebound',1,'push',68,'A wide elastic arc reverses at its far end.',(s,x,y)=>{
    for(let i=0;i<2;i++)curveCast(s,25,t=>[x+105*(i?-1:1)*(2*t-1),y+Math.sin(Math.PI*t)*(i?-33:49)],{delay:i*.53,travel:.58,width:4,tail:.57});
  });
  power('thunder_caption','Thunder Caption',5,'drop',65,'Jagged bursts appear diagonally, then a caption-shaped frame slams down.',(s,x,y)=>{
    for(let i=0;i<4;i++)field(s,x+(i-1.5)*31,y+(i-1.5)*20,26,{delay:i*.11,life:.5,sides:-12,spin:0});trace(s,[[x-80,y-35],[x+80,y-35],[x+72,y+43],[x-63,y+43],[x-80,y-35]],{delay:.48,width:3});
  });
  // Novels and speculative fiction.
  power('ornithopter_wake','Ornithopter Wake',5,'slide',51,'Two wings split into rippled wakes that meet again.',(s,x,y)=>{
    for(const d of [-1,1])curveCast(s,30,t=>[x+235*(t-.5),y+d*(36+10*Math.sin(t*TAU*3))*Math.sin(t*Math.PI)],{travel:.93,width:3,tail:.3});
  });
  power('borrowed_name','Borrowed Name',6,'dread',18,'A small call mark creates three larger answering seals.',(s,x,y)=>{
    field(s,x,y,19,{life:.7,interval:.22,sides:5});for(let i=0;i<3;i++){const [a,b]=polar(x,y,73,i*TAU/3);field(s,a,b,34,{delay:.28+i*.12,life:1.14,interval:.32,sides:5,spin:-2});}
  });
  power('clockwork_hour','Clockwork Hour',1,'spin',63,'A pair of clock hands rotate at different speeds.',(s,x,y)=>{
    for(const [r,travel,turn] of [[47,.79,1.35],[80,1.28,-.82]])curveCast(s,29,t=>polar(x,y,r*t,turn*t*TAU),{travel,width:3});
  });
  power('farshore_gate','Farshore Gate',0,'pull',62,'Two tilted tide lines converge in a diamond-shaped gate.',(s,x,y)=>{
    for(const d of [-1,1])trace(s,[[x-112,y+51*d],[x-46,y+29*d],[x,y],[x+55,y-30*d],[x+115,y-51*d]],{travel:.61,delay:d>0?.17:0,width:4});field(s,x,y,47,{delay:.67,life:.78,interval:.22,sides:4});
  });
  power('paper_constellation','Paper Constellation',7,'push',51,'Five bright corners lace into a star before the star pulses outward.',(s,x,y)=>{
    const p=curve(5,t=>polar(x,y,63,-Math.PI/2+t*TAU*2));trace(s,p,{travel:.95,tail:.67});field(s,x,y,103,{delay:.96,life:.67,wave:true});
  });
  // Myth and folklore: signs, supernatural bargains and creature weather.
  power('foxfire_parade','Foxfire Parade',0,'glow',28,'Five drifting lantern trails cross in a weaving parade.',(s,x,y)=>{
    for(let i=0;i<5;i++)curveCast(s,21,t=>[x-96+196*t,y+Math.sin(t*TAU+i*1.18)*(15+i*4)+(i-2)*10],{delay:i*.14,travel:.73,width:2.5});
  });
  power('moon_rabbit','Moon Rabbit Leap',7,'lift',77,'Three high moonlit leaps throw a final rising crescent.',(s,x,y)=>{
    for(let i=0;i<3;i++)curveCast(s,17,t=>[x-94+i*61+t*82,y-Math.sin(t*Math.PI)*(30+i*19)],{delay:i*.23,travel:.35,width:4}); field(s,x+57,y,54,{delay:.71,life:.53,wave:true});
  });
  power('bell_of_tides','Bell of Tides',6,'spin',57,'Staggered tidal circles spread from two opposite bell strikes.',(s,x,y)=>{
    field(s,x-37,y,96,{life:.86,wave:true,spin:0});field(tint(s,'pull',55),x+37,y-14,74,{delay:.44,life:.94,wave:true,spin:0});
  });
  power('bargain_thread','Bargain Thread',4,'pull',53,'A stitched ring draws closed and snaps at three points.',(s,x,y)=>{
    curveCast(s,30,t=>polar(x,y,lerp(82,23,t),t*TAU*1.6),{travel:1.07,width:2.5,tail:.34}); for(let i=0;i<3;i++){const [a,b]=polar(x,y,31,i*TAU/3);field(tint(s,'push',45),a,b,25,{delay:1.03+i*.1,life:.4,sides:3});}
  });
  power('glass_dragon','Glass Dragon',3,'edge',50,'A serpent-shaped trail uncoils, then sheds three crystal shards.',(s,x,y)=>{
    curveCast(s,35,t=>[x-132+t*264,y+Math.sin(t*TAU*1.7)*57*Math.sin(t*Math.PI)],{travel:.92,width:5,tail:.52}); for(let i=0;i<3;i++){const a=(i-1)*.58;line(s,x+39,y,...polar(x+39,y,95,a),{delay:.78+i*.09,travel:.25,width:2.2});}
  });
  const glyphs=[
    'M3 13l7-5-2 4h12l-8 5 2-4z','M4 5h16v14H4zm2 12 12-10','M4 20 11 4l2 9 7 2z',
    'M4 9h16v7H4zm3 7v4m10-4v4M7 10v3m3-3v3m4-3v3m3-3v3','M4 7h6v6H4zm10 0h6v6h-6zM8 14h8v6H8z',
    'M11 3 4 14h7l-1 7 10-12h-8z','M12 3l3 6 6 3-6 3-3 6-3-6-6-3 6-3z','M4 15q3-9 8-2t8-4l-2 8-4 3'];
  for(const s of catalog){
    const sig = signatures?.data[s.key];
    const response=sig?.effect || (labels[s.mode] + (s.key==='savepoint'?' + lift':s.key==='force_brake'?' after a push':''));
    const icon='<path d="'+glyphs[s.style]+'"/>';
    LIST.push({id:s.id,n:s.name,icon,response,desc:sig?sig.ref+' · '+response:response+' · '+s.hint,
      hint:sig?(response+' · Tap the dummy'):response+' · Tap the dummy in Side view',cast(x,y){
      if(!Number.isFinite(x)||!Number.isFinite(y)) return;
      const k={x,y,key:s.key,name:s.name,dir:s.key==='inversion_lane'?-1:1,contact:s.contact,aim:segsNear(x,y,24)[0],main:s.mode,affected:new Map(),confirmed:new Set()};
      if(signatures && k.aim && sigPose && ['inversion_lane','clockwork_hour'].includes(s.key))k.sigPose=sigPose(k.aim);
      const spec={...s,castState:k};
      const start=FX.length;
      s.cast(spec,x,y);
      const end=FX.slice(Math.max(0,start-12)).reduce((m,q)=>q.spec.castState===k?Math.max(m,q.dur):m,s.contact+.4);
      addFx({spec,controller:true,x,y,contact:s.contact,resolveEnd:end+.13,dur:Math.max(end+.13,signatures?1.70:0,sig?s.contact+sig.duration+sig.aftermath+1:0)});
      sound(s.style===3?'tick':'whoosh',.28);
    }});
  }
};
