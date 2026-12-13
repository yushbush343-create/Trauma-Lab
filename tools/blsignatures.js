// Scene studies for every original Pack 2 move. All art is rendered from original geometry.
window.BL_SIGNATURES = (() => {
  'use strict';
  const records=[
    ['meteor_palm','Dragon Ball: Kamehameha','Launches and scorches the body',[['burn',5],['release',165]]],
    ['eight_gates','Naruto: Eight Inner Gates','Eight-hit launch with blunt trauma',[['barrage',36],['lift',96]]],
    ['folding_sky','Jujutsu Kaisen: Thin Ice Breaker','Folds the target inward and bruises on impact',[['pull',78],['bruise',18]]],
    ['shadow_relay','Naruto: Shadow Clone assault','Three impacts rattle the struck limb',[['barrage',30],['lock',.49]]],
    ['ember_forms','Demon Slayer: Rengoku’s Flame Tiger','Tiger-shaped flame slash leaves a deep burn',[['burn',12],['slice',2.5]]],
    ['panel_break','Bleach: black Getsuga Tenshō','Twin cuts open on the panel break',[['crosscut',5.4]]],
    ['roulette_mark','JoJo: Killer Queen’s coin trap','A delayed contact blast bruises and knocks down',[['detonate',32]]],
    ['transmute_grid','Fullmetal Alchemist: stone transmutation','Stone pillars pin and crush the target',[['lock',1.2],['crush',26]]],
    ['orbit_fist','JoJo: Star Platinum’s punch barrage','Rapid fists build up concentrated blunt damage',[['barrage',46]]],
    ['silent_decree','Jujutsu Kaisen: Inumaki’s “Don’t Move”','Stops movement briefly without cutting the target',[['hold',1.25]]],
    ['force_brake','Star Wars: Kylo Ren’s Force stasis','Suspends the body, then releases it backward',[['hold',.77],['release',145]]],
    ['mirror_hall','Doctor Strange: Mirror Dimension','Refraction flips momentum and staggers the body',[['reverse',1],['lock',.49]]],
    ['kaiju_crown','Godzilla: atomic breath','Sustained beam deals heavy localized burns',[['burn',16],['crush',19]]],
    ['wizard_return','Harry Potter: Priori Incantatem','Linked spell pulses jolt and singe on contact',[['shock',.65],['burn',5.5]]],
    ['inversion_lane','Tenet: inverted bullet return','Reverses velocity toward the moment of contact',[['reverse',1.65],['rewind',1]]],
    ['painted_tunnel','Looney Tunes: Wile E. Coyote’s painted tunnel','Drops the body at the exit and bruises it',[['blink',92],['bruise',14]]],
    ['rubber_receipt','The Mask: rubber-hose deformation','Elastic recoil rebounds the dummy twice',[['rebound',105]]],
    ['pocket_piano','Looney Tunes: falling piano gag','The piano crushes and can fracture the struck limb',[['crush',42],['break',1]]],
    ['kitchen_comet','Tom and Jerry: frying-pan ricochet','Bouncing pan lands multiple blunt strikes',[['barrage',41],['lock',.32]]],
    ['comic_mute','Looney Tunes: Wile E. Coyote’s placard gag','The deadpan beat silences the target’s movement',[['hold',.82],['relief',3]]],
    ['portal_pinch','Portal: linked blue and orange portals','Warps the dummy and redirects its momentum',[['blink',122],['release',172]]],
    ['savepoint','Undertale: golden SAVE point','Eases pain and slows minor existing bleeding',[['relief',25],['seal',.46]]],
    ['rail_dash','Mega Man X: dash afterimage','A high-speed pass launches the body along the rail',[['release',165],['bruise',11]]],
    ['hex_notes','Hi-Fi Rush: rhythm hit','Three beat hits make the limbs stutter in sequence',[['beat',23],['lock',.55]]],
    ['pixel_stack','Tetris: Tetrimino line clear','Stacked blocks crush, then sweep along the floor',[['crush',30],['release',96]]],
    ['redline_vault','The Flash: Speed Force sprint','Lightning passes knock the target off its feet',[['lift',145],['shock',.50]]],
    ['prism_construct','Green Lantern: hard-light fist and cage','A solid construct traps the dummy before the punch',[['hold',.75],['release',112]]],
    ['magnet_yoke','X-Men: Magneto’s metal restraint','Pulls and briefly immobilizes the struck limb',[['pull',118],['lock',.85]]],
    ['elastic_rebound','Fantastic Four: Mister Fantastic’s stretch punch','The elastic fist hits on its way out and back',[['rebound',130],['bruise',13]]],
    ['thunder_caption','Shazam!: magic lightning','A lightning strike causes electrical stun and burns',[['shock',1.75],['burn',7]]],
    ['ornithopter_wake','Dune: dragonfly-wing ornithopter','The wing wake lifts and shoves the dummy sideways',[['lift',106],['release',87]]],
    ['borrowed_name','Earthsea: true-name magic','Binds the named body in place for a beat',[['hold',1.54],['relief',6]]],
    ['clockwork_hour','The Time Machine: brass-dial time travel','Stutters movement and pulls the dummy back a step',[['slow',1.48],['rewind',.74]]],
    ['farshore_gate','Earthsea: the Dry Land’s stone boundary','Moves the target beyond the wall with a brief stagger',[['blink',105],['lock',.74]]],
    ['paper_constellation','The Paper Magician: animated paper folds','Paper flock leaves a fan of shallow cuts',[['crosscut',2.4],['slice',2.1]]],
    ['foxfire_parade','Kitsune folklore: floating foxfire','Blue foxfire sticks and causes small repeated burns',[['scorch',7.5]]],
    ['moon_rabbit','Moon Rabbit folklore: lunar pestle and mortar','The pestle sends the dummy upward with a bruise',[['lift',178],['bruise',16]]],
    ['bell_of_tides','Ryūjin folklore: the tide jewels','Two opposing surges sweep and roll the dummy',[['rebound',144],['crush',13]]],
    ['bargain_thread','Rumpelstiltskin: straw spun into gold','Gold wraps and binds the struck limb',[['lock',1.60],['pull',84]]],
    ['glass_dragon','Warcraft: Sindragosa’s frost breath','Crystal shards lock and fracture exposed limbs',[['freeze',1.3],['break',1],['slice',3.6]]]
  ];
  const data=Object.freeze(Object.fromEntries(records.map(([key,ref,effect,ops])=>[key,{ref,effect,ops}])));
  const tau=Math.PI*2, pi=Math.PI, max=Math.max, min=Math.min;
  const clamp=(x,a=0,b=1)=>max(a,min(x,b)), lerp=(l,r,t)=>l+(r-l)*t, smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const ink='#17141e', ivory='#fff3d6', white='#f6fbff', pale='#bac5da';
  const blue='#367bea', cyan='#77e7ff', indigo='#463eb0', violet='#bb74fb', plum='#6c349c', inkPurple='#251c42';
  const green='#50d582', lime='#c8f674', mint='#80ffe3', warm='#ffbe57', orange='#ff792e', red='#be293b', rose='#ff8173';
  const steel='#9ba5ba', rust='#a86943', gold='#f2ca73', skin='#dc9065', black='#191517';
  const rnd=n=>{const w=Math.sin(n*24.315+7.17)*21792.49;return w-Math.floor(w);};
  const pc=(x,y,r,t)=>[x+Math.cos(t)*r,y+Math.sin(t)*r];
  const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const line=(c,p,k,w=1,a=1)=>{if(p.length<2)return;c.beginPath();p.forEach((v,i)=>c[i?'lineTo':'moveTo'](...v));c.globalAlpha=clamp(a);c.strokeStyle=k;c.lineWidth=w;c.stroke();};
  const shape=(c,p,k,a=1)=>{if(p.length<3)return;c.beginPath();p.forEach((v,i)=>c[i?'lineTo':'moveTo'](...v));c.closePath();c.globalAlpha=clamp(a);c.fillStyle=k;c.fill();};
  const disk=(c,x,y,r,k,a=1,s=1,ang=0)=>{c.beginPath();c.ellipse(x,y,max(.12,r),max(.12,r*s),ang,0,tau);c.globalAlpha=clamp(a);c.fillStyle=k;c.fill();};
  const rim=(c,x,y,r,k,w=2,a=1,s=1,phase=0)=>{
    line(c,curve(28,p=>[x+Math.cos(p*tau+phase)*r,y+Math.sin(p*tau+phase)*r*s]),k,w,a);
  };
  const box=(c,x,y,w,h,k,a=1)=>{c.globalAlpha=clamp(a);c.fillStyle=k;c.fillRect(x,y,w,h);};
  const star=(c,x,y,r,k,a=1,n=4,ang=0)=>shape(c,curve(n*2,p=>pc(x,y,r*(Math.round(p*n*2)%2?.31:1),ang+p*tau)),k,a);
  const orb=(c,x,y,r,k,a)=>{disk(c,x,y,r*1.46,k,a*.18);disk(c,x,y,r,k,a*.78);disk(c,x,y,r*.61,ivory,a);};
  const txt=(c,s,x,y,k,px,a=1)=>{c.globalAlpha=clamp(a);c.font='700 '+px+'px sans-serif';c.fillStyle=k;c.fillText(s,x,y);};
  const bolt=(c,x,y,tx,ty,k,w,a,seed=0)=>{
    const dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy)||1;
    const points=curve(10,p=>{const h=(rnd(Math.round(p*10)+seed)*2-1)*11*Math.sin(pi*p);return [x+p*dx-h*dy/d,y+p*dy+h*dx/d];});
    line(c,points,k,w*2.7,a*.28);line(c,points,k,w,a);line(c,points,white,max(.58,w*.33),a*.84);
  };
  const wing=(c,x,y,span,phi,k,a,sgn=1)=>{
    shape(c,[[x,y],[x-span*.37,y+sgn*phi*.5],[x-span,y+sgn*phi],[x-span*.72,y+sgn*(phi*.45+5)],[x-span*.26,y+sgn*3]],k,a);
    line(c,[[x-span,y+sgn*phi],[x-span*.28,y+sgn*3],[x,y]],white,1,a*.68);
  };
  function gate(c,x,y,r,k,a,t){
    disk(c,x,y,r,ink,.87*a,1.43);
    const p=curve(36,u=>{const th=u*tau,d=r*(1+.06*Math.sin(th*7+t*9));return [x+d*Math.cos(th),y+d*1.43*Math.sin(th)];});
    line(c,p,k,4.6,a);line(c,p,white,.85,a*.76);
    for(let i=0;i<8;i++){const th=i*tau/8+t;disk(c,x+Math.cos(th)*r*1.16,y+Math.sin(th)*r*1.58,1.35,k,a*.75);}
  }
  function smoke(c,x,y,r,n,t,k,a){for(let i=0;i<n;i++){const th=i*tau/n+t*.55;disk(c,x+Math.cos(th)*r*.88,y+Math.sin(th)*r*.45,2+r*(.19+.12*rnd(i)),k,a*(.55+rnd(i+11)*.36),.66);}}
  function hatching(c,x,y,w,h,k,a){for(let i=0;i<10;i++)line(c,[[x+i*w/10,y],[x+i*w/10-w*.22,y+h]],k,.85,a);}
  function markers(c,x,y,r,k,a,t=0){for(let i=0;i<10;i++){const g=i*tau/10+t;line(c,[pc(x,y,r*.82,g),pc(x,y,r,g)],k,i%2?1:1.9,a);}}
  function claws(c,x,y,r,k,a,t=0){for(let i=0;i<3;i++)line(c,curve(11,p=>[x+r*(p-.5),y+(i-1)*7+Math.sin(p*pi+t)*7]),k,1.7,a);}
  function block(c,x,y,size,k,a){box(c,x,y,size,size,ink,a);box(c,x+1,y+1,size-2,size-2,k,a);box(c,x+2,y+1,size-3,1,ivory,a*.69);box(c,x+1,y+2,1,size-3,ivory,a*.32);}
  function fist(c,x,y,r,k,a,dir=1){
    shape(c,[[x-dir*r,y+r*.53],[x-dir*r*.67,y-r*.08],[x-dir*r*.33,y-r*.63],[x+dir*r*.63,y-r*.66],
      [x+dir*r,y-r*.44],[x+dir*r,y+r*.43],[x+dir*r*.66,y+r*.59],[x-dir*r*.43,y+r*.72]],k,a);
    for(let i=-1;i<=1;i++)line(c,[[x+dir*r*.63,y+i*r*.33],[x+dir*r*.93,y+i*r*.32]],ink,max(.75,r*.08),a*.71);
    line(c,[[x-dir*r*.34,y-r*.57],[x+dir*r*.55,y-r*.61]],white,1,a*.74);
  }
  function person(c,x,y,sc,k,a,t){
    disk(c,x,y-23*sc,4.9*sc,k,a);
    const pose=Math.sin(t*14)*sc*10;
    shape(c,[[x-4*sc,y-20*sc],[x+4*sc,y-20*sc],[x+6*sc,y-6*sc],[x+2*sc,y+7*sc],[x-5*sc,y+5*sc]],k,a);
    line(c,[[x-1*sc,y-14*sc],[x-9*sc+pose*.58,y-6*sc],[x+pose*.64-11*sc,y+1*sc]],k,3.6*sc,a);
    line(c,[[x+2*sc,y+4*sc],[x+pose,y+14*sc],[x-pose*.3,y+20*sc]],k,4.2*sc,a);
    line(c,[[x-3*sc,y+4*sc],[x-pose,y+13*sc],[x+pose*.4,y+20*sc]],k,3.9*sc,a*.78);
  }
  function from(c,x,y,ang,f){c.save();c.translate(x,y);c.rotate(ang);f();c.restore();}
  function noise(c,x,y,r,k,a,t,n=9){for(let i=0;i<n;i++){const th=i*tau/n+rnd(i)*.19, d=r*(.46+rnd(i+3)*.55);const p=pc(x,y,d,th);disk(c,...p,1+rnd(i+3)*2,k,a*(.42+rnd(i)*.47),.6,th+t);}}
  function swirl(c,x,y,r,k,w,a,t,turn=1){line(c,curve(27,u=>pc(x,y,r*(.23+.77*u),u*tau*turn+t)),k,w,a);}
  function wave(c,x,y,w,h,k,a,t,lw=2){line(c,curve(30,u=>[x+(u*2-1)*w,y+Math.sin(u*tau+t)*h]),k,lw,a);}
  const draw=(c,key,q)=>{
    const {x,y,age:t}=q,d=data[key];if(!d||t<0||t>1.68)return;const h=q.hit;
    const I=clamp((t-q.contact)*2.45),pre=smooth(t/max(.15,q.contact)), env=clamp(t*13)*clamp((1.68-t)*2.75);
    const hx=h?h.x:x,hy=h?h.y:y, a=env, after=I, p=pre;
    c.save();c.lineJoin='round';c.lineCap='round';
    switch(key){
      case 'meteor_palm': {
        const sx=x-105,b=headProgress(t,q.contact),ex=lerp(sx,x+110,b),r=5+17*p;
        orb(c,sx,y,r,cyan,a*(1-after*.81));markers(c,sx,y,r*2.15,white,a*.59,t*.9);
        if(b>.04){const end=ex-sx,w=24*(1-after*.53);shape(c,[[sx,y-9],[sx+end*.3,y-w],[ex,y-w*.5],[ex+17,y],[ex,y+w*.5],[sx+end*.3,y+w],[sx,y+9]],blue,a*.78);
          shape(c,[[sx,y-4],[sx+end*.38,y-w*.57],[ex+8,y],[sx+end*.38,y+w*.57],[sx,y+4]],cyan,a);
          line(c,[[sx,y],[ex+12,y]],white,8*(1-after*.55),a);for(let i=-3;i<=3;i++)line(c,[[sx+13+i*2,y+i*7],[ex-i*i*3,y+i*4]],white,1,a*.56);}
        break;}
      case 'eight_gates': {
        for(let i=0;i<8;i++){
          const age=t-i*.065;if(age<0||age>.54)continue;const z=clamp(age/.54),px=x+(i-4)*10,py=y+(3.5-i)*13;
          for(let j=0;j<5;j++)shape(c,[[px+(j-2)*6-8,py+11],[px+(j-2)*6+Math.sin(t*23+j)*6,py-15-z*26],[px+(j-2)*6+5,py+5]],j%2?red:rose,a*(1-z)*.78);
          line(c,curve(11,u=>[px+(u-.5)*(43+z*28),py+10*Math.sin(u*pi)]),ivory,2,a*(1-z));
        }break;}
      case 'folding_sky': {
        for(const n of [-1,1])for(let j=0;j<3;j++){
          const cx=x+n*(59-45*p)+n*j*9, cy=y+(j-1)*18, sz=25+j*4;
          const shard=[[cx-n*sz,cy-sz*.8],[cx+n*sz,cy-sz*.38],[cx+n*sz*.9,cy+sz*.54],[cx-n*sz*.88,cy+sz*.69]];
          shape(c,shard,j%2?cyan:white,a*(.13+j*.08));line(c,[...shard,shard[0]],white,1.6,a*.68);
          line(c,[shard[0],shard[2],shard[1]],pale,1,a*.86);
        }if(after)star(c,hx,hy,36*after,ivory,a*(1-after),6);break;}
      case 'shadow_relay': {
        for(let i=0;i<3;i++){
          const u=smooth((t-i*.14)/.39),n=i===1?1:-1,ax=x+n*(99+i*14)*(1-u),ay=y+(i-1)*26; if(t<i*.14)continue;
          smoke(c,ax+n*11,ay+9,13+u*10,5,t,white,a*(1-u)*.46);
          person(c,ax,ay,.77,n===1?plum:inkPurple,a*(1-u*.39),t+i*.5);
          if(u>.18)fist(c,ax-n*9,ay-8,9,rose,a*.83,-n);
        }break;}
      case 'ember_forms': {
        const vx=x-72+132*p,vy=y+11-33*Math.sin(p*pi);
        for(let j=0;j<8;j++){
          const v=(j-4),u=j/8,z=curve(16,k=>[vx-k*(50+j*3),vy+v*2.5+Math.sin(k*pi)*(j-3)*6]);
          shape(c,[[vx+10,vy],[vx-5,vy+v*5],...z,[vx-21,vy+v*1.6]],j%3===0?red:j%3===1?orange:warm,a*(.81-u*.24));
        }
        shape(c,[[vx-8,vy-16],[vx+1,vy-11],[vx+7,vy-23],[vx+15,vy-9],[vx+29,vy-4],[vx+20,vy+7],[vx-5,vy+10]],warm,a*.9);
        shape(c,[[vx+11,vy-5],[vx+19,vy-6],[vx+16,vy-2]],white,a);
        claws(c,vx+16,vy,12,red,a,t*2);break;}
      case 'panel_break': {
        const w=61,ht=38;
        box(c,x-w-4,y-ht-4,2*w+8,2*ht+8,white,a*.35);line(c,[[x-w,y-ht],[x+w,y-ht],[x+w,y+ht],[x-w,y+ht],[x-w,y-ht]],ink,3,a);
        hatching(c,x-w+6,y-ht+5,29,20,ink,a*.82);hatching(c,x+w-35,y+ht-24,25,20,ink,a*.66);
        for(const s of [-1,1])shape(c,[[x-w,y-s*ht],[x-11,y-6*s],[x+w,y+ht*s],[x+7,y+11*s]],after?.25<after?red:ink:ink,a*(.44+.56*p));
        if(p>.55)line(c,[[x-w,y-ht],[x+w,y+ht]],white,1.15,a);break;}
      case 'roulette_mark': {
        const px=x-58+55*p,py=y-38-27*Math.sin(p*pi);
        disk(c,px,py,14,gold,a,.77,.29);rim(c,px,py,10,ivory,1.2,a*.83,.76);txt(c,'✦',px-4,py+4,ink,10,a*.9);
        for(let i=0;i<7;i++)disk(c,px+8*Math.sin(i*tau/7+t),py+6*Math.cos(i*tau/7+t),.9,ivory,a);
        if(after){star(c,hx,hy,13+36*after,orange,a*(1-after*.62),7,.23);star(c,hx,hy,11+19*after,ivory,a*(1-after),5);noise(c,hx,hy,38*after,red,a*(1-after),t);}
        break;}
      case 'transmute_grid': {
        rim(c,x,y+47,61,cyan,1.6,a*.89,.26);rim(c,x,y+47,45,white,1,a*.77,.23);markers(c,x,y+41,54,cyan,a*.52,t*.08);
        for(let i=-2;i<=2;i++){
          const v=smooth((t-(i+2)*.066)/.46),cx=x+i*24,h0=v*(30+(i%2===0?24:0)),b=min(0,y+54);
          shape(c,[[cx-10,b],[cx-10,b-h0],[cx+3,b-h0-7],[cx+13,b-h0],[cx+13,b]],rust,a*.95);
          shape(c,[[cx+2,b],[cx+3,b-h0-7],[cx+13,b-h0],[cx+13,b]],ink,a*.72);
          line(c,[[cx-9,b-h0],[cx+3,b-h0-7],[cx+12,b-h0]],gold,1.6,a*.88);
          if(v>.45)bolt(c,cx-8,b-3,cx+10,b-h0,cyan,.9,a*.43,i);
        }break;}
      case 'orbit_fist': {
        for(let i=0;i<7;i++){
          const z=(t*2.6+i*.14)%1,r=15+56*(1-z),ang=i*.69+t*9,px=x+Math.cos(ang)*r,py=y+Math.sin(ang)*r*.68;
          fist(c,px,py,7+5*z,i%3===0?indigo:violet,a*(.53+z*.41),Math.cos(ang)>0?-1:1);
          line(c,[pc(px,py,21,ang+.1),[px,py]],plum,1.3,a*.77);
        }star(c,hx,hy,18*(.5+after),ivory,a*(1-after*.67),6);break;}
      case 'silent_decree': {
        const px=x-61*(1-p),r=10+64*p;
        shape(c,[[px-11,y+1],[px-3,y-7],[px+11,y-4],[px+15,y],[px+9,y+6],[px-5,y+7]],inkPurple,a);
        line(c,[[px-7,y],[px+12,y]],ivory,1.7,a);
        for(let i=0;i<3;i++){const rr=8+r*.42+i*13;rim(c,x,y,rr,violet,2.7-i*.55,a*(.8-i*.16),.6,t);}
        if(h){for(const n of [-1,1])line(c,[[hx+n*16,hy-24],[hx+n*10,hy-24],[hx+n*10,hy+18],[hx+n*16,hy+18]],white,2,a*.88);}
        break;}
      case 'force_brake': {
        const q0=smooth((t-q.contact-.77)/.34),px=x-69+46*p+112*q0;
        bolt(c,px-42,y,px,y,rose,2.9,a,2);narrowBubble(c,x,y,25+19*p,pale,a);
        for(let i=0;i<11;i++){const g=i*tau/11+after*2;const z=pc(x,y,(24+26*after)*(.9+rnd(i)*.37),g);disk(c,...z,1.4,steel,a*.76);}
        if(after)line(c,curve(12,u=>[hx-41*after*u,hy+Math.sin(u*pi)*9]),white,1.5,a*.86);break;}
      case 'mirror_hall': {
        for(let i=0;i<6;i++){
          const k=i-2.5,w=21+i%2*6,px=x+k*(18+17*(1-p)),py=y+Math.sin(t*4+i)*18;
          const ps=[[px-w,py-35],[px+w,py-25],[px+w*.75,py+31],[px-w,py+24]];
          shape(c,ps,i%2?blue:plum,a*.28);line(c,[...ps,ps[0],ps[2]],white,1.25,a*.85);
          person(c,px,py+.5,.44,pale,a*.34,t+i);
        }bolt(c,x-86,y-31,x+87,y+23,violet,1.8,a*.82,4);break;}
      case 'kaiju_crown': {
        for(let i=0;i<6;i++){
          const cx=x-78+i*9,cy=y-69+i*4,r=7+i*.9;
          shape(c,[[cx-r,cy+7],[cx-1,cy-r-7],[cx+r,cy+4],[cx+3,cy+9]],i%2?blue:cyan,a*clamp(p*2-i*.11));
        }
        const q0=headProgress(t,q.contact);if(q0>.03){
          const bx=x-38+68*q0,by=y-53+89*q0;
          line(c,[[x-39,y-59],[bx,by]],blue,25*(1-after*.4),a*.76);line(c,[[x-39,y-59],[bx,by]],cyan,14,a);line(c,[[x-39,y-59],[bx,by]],white,5,a);
          smoke(c,bx,by+12,24+after*26,7,t,blue,a*.5);noise(c,bx,by,13+after*35,cyan,a*.83,t);
        }break;}
      case 'wizard_return': {
        for(const dir of [-1,1]){
          const u=clamp(t*.95),col=dir>0?gold:rose;
          const pts=curve(24,k=>[x+dir*(102-k*u*160),y+Math.sin(k*tau*1.7+t*8+dir)*19*k]);
          line(c,pts,col,5,a*.36);line(c,pts,col,2.7,a);line(c,pts,ivory,.85,a*.91);orb(c,...pts[pts.length-1],4.2,col,a);
        }if(p>.69)star(c,hx,hy,9+19*after,gold,a*.88,9,t);break;}
      case 'inversion_lane': {
        for(let i=0;i<12;i++){
          const f=(i+1)/12,px=x+(f-.48)*154*(1-after*.86),py=y+(rnd(i)*2-1)*39*(1-after*.7);
          shape(c,[[px-3,py-1],[px+3,py-3],[px+2,py+3]],steel,a*(.5+rnd(i)*.46));
          line(c,[[px,py],[px+(f-.52)*19,py+2]],pale,1,a*.7);
        }
        for(let i=0;i<4;i++)shape(c,[[x+43-i*28,y],[x+55-i*28,y-6],[x+52-i*28,y],[x+55-i*28,y+6]],white,a*.72);break;}
      case 'painted_tunnel': {
        for(const side of [-1,1]){
          const px=x+side*65,w=24,b=y+23,cy=y-6,arch=curve(18,u=>[px+w*Math.cos(pi+u*pi),cy+36*Math.sin(pi+u*pi)]);
          shape(c,[[px-w,b],...arch,[px+w,b]],ink,a*.98);line(c,[[px-w,b],...arch,[px+w,b]],gold,3,a*.93);
          for(let i=0;i<8;i++){const ang=pi+i*pi/7;line(c,[[px+Math.cos(ang)*w,cy+Math.sin(ang)*36],[px+Math.cos(ang)*(w+7),cy+Math.sin(ang)*43]],ivory,1.2,a*.76);}
          if(after)smoke(c,px+side*14,b-7,19*after+7,7,t,ivory,a*(1-after)*.78);
        }break;}
      case 'rubber_receipt': {
        const ribbon=curve(32,u=>[x-95+190*u,y+Math.sin(u*3.4*pi+t*9)*29*Math.sin(u*pi)]);
        line(c,ribbon,ink,12,a*.9);line(c,ribbon,warm,8.6,a);line(c,ribbon,ivory,2.1,a*.8);
        for(let i=5;i<28;i+=5){const z=ribbon[i];line(c,[[z[0]-2,z[1]-6],[z[0]+2,z[1]+6]],red,1.7,a*.72);}
        if(after)smoke(c,hx,hy,23*after,7,t,gold,a*(1-after));break;}
      case 'pocket_piano': {
        const py=y-112+112*p,wide=31,side=Math.sin(t*6)*.08;
        if(t<q.contact+.24)from(c,x,py,side,()=>{
          shape(c,[[-wide,-21],[18,-25],[33,-14],[31,0],[-29,0],[-34,-9]],ink,a);
          shape(c,[[-wide,-20],[19,-24],[33,-14],[-30,-10]],rust,a);box(c,-29,-9,59,14,gold,a);
          for(let i=0;i<10;i++){box(c,-28+i*5.7,-6,4.7,7,ivory,a);if(i%3!==1)box(c,-25+i*5.7,-7,2,4,ink,a);}
          box(c,-22,4,4,11,rust,a);box(c,23,4,4,11,rust,a);
        });
        if(after){rim(c,hx,hy+5,14+62*after,gold,2.6,a*(1-after),.24);noise(c,hx,hy,36*after+6,ivory,a*(1-after),t,13);}
        break;}
      case 'kitchen_comet': {
        for(let i=0;i<3;i++){
          const z=clamp((t-i*.18)/.38);if(t<i*.18)continue;
          const px=x-70+i*33+55*z,py=y-Math.sin(z*pi)*(44-i*9)+i*5;
          from(c,px,py,t*8+i,()=>{disk(c,-3,0,14,ink,a,.57);rim(c,-3,0,12,steel,2,a,.57);line(c,[[8,0],[24,0]],steel,4,a);line(c,[[10,-1],[22,-1]],ivory,1,a);});
          if(z>.78)star(c,px,py,12,ivory,a*(1-z+.28),5);
        }break;}
      case 'comic_mute': {
        for(let i=0;i<3;i++){
          const px=x+(i-1)*40,py=y-16+13*Math.sin(t*5+i);
          disk(c,px,py,18,ink,a,.64);disk(c,px,py,15.6,ivory,a,.64);
          shape(c,[[px-4,py+5],[px-8,py+22],[px+7,py+6]],ivory,a);
          txt(c,'...',px-8,py+3,black,13,a);
        }
        if(after)line(c,[[hx-21,hy+5],[hx+18,hy-14]],red,2,a*.8);break;}
      case 'portal_pinch': {
        const w=16+8*p;
        gate(c,x-85,y,w,blue,a,t);gate(c,x+85,y,w,orange,a,-t);
        const v=headProgress(t,q.contact);
        if(h||v>.2){line(c,[[x-80,y-6],[x+81,y-6]],pale,1.2,a*.48);person(c,x-83+v*166,y, .48,v>.50?orange:blue,a*.84,t);}
        break;}
      case 'savepoint': {
        const r=13+17*p+3*Math.sin(t*8);
        star(c,x,y,r,gold,a*.42,4);star(c,x,y,r*.70,warm,a,4);star(c,x,y,r*.45,ivory,a,4);
        for(let i=0;i<9;i++){const g=i*tau/9+t*.67, p0=pc(x,y,r*1.5,g);box(c,p0[0]-1,p0[1]-1,2,2,gold,a*.76);}
        if(after){box(c,hx-6,hy+25,12,2,lime,a*.94);box(c,hx-1,hy+20,2,12,lime,a*.94);rim(c,hx,hy+25,12+after*27,lime,1.4,a*(1-after),.3);}break;}
      case 'rail_dash': {
        const px=lerp(x-114,x+126,headProgress(t,q.contact));
        for(let i=0;i<4;i++){const s=4-i;line(c,[[px-46-s*14,y+i*3],[px+9,y+i*3]],i%2?white:cyan,2-i*.3,a*.82);}
        for(let i=0;i<4;i++)person(c,px-i*13,y-2,.41,i===0?blue:cyan,a*(.84-i*.17),t+i*.2);
        shape(c,[[px+22,y],[px,y-13],[px+6,y],[px,y+13]],white,a*.93);break;}
      case 'hex_notes': {
        for(let i=0;i<6;i++){
          const px=x+(i-2.5)*18,py=y+Math.sin(t*6+i)*21,ph=sinBeat(t-i*.09),r=8+ph*9,col=i%2?violet:warm;
          const hex=curve(6,u=>pc(px,py,r,u*tau));shape(c,hex,col,a*.27);line(c,hex,col,2.1,a);
          disk(c,px-1,py+4,2.9,white,a,.69);line(c,[[px+1,py+3],[px+1,py-7],[px+7,py-4]],white,1.5,a);
        }break;}
      case 'pixel_stack': {
        const pieces=[[[0,1],[1,1],[1,0],[2,0]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1]]];
        for(let i=0;i<3;i++){const z=smooth((t-i*.071)/.51),cx=x+(i-1)*34-12,cy=y-89+z*96;for(const [u,v] of pieces[i])block(c,cx+u*9,cy+v*9,9,[rose,blue,warm][i],a);}
        if(after){for(let i=-6;i<=6;i++)block(c,x+i*9,y+28,9,i%2?cyan:ivory,a*(1-after*.59));line(c,[[x-65,y+31],[x+66,y+31]],white,3.1,a*(1-after));}break;}
      case 'redline_vault': {
        const z=headProgress(t,q.contact),px=x-126+259*z,py=y-69*Math.sin(z*pi);
        for(let j=0;j<5;j++){const k=j/5;person(c,px-j*19,py+8*j,.53,j%2?orange:red,a*(1-k*.83),t+j*.15);}
        bolt(c,px-91,py+31,px+9,py-6,gold,2.8,a,9);
        bolt(c,px-57,py-11,px+17,py-18,warm,1.8,a*.72,5);break;}
      case 'prism_construct': {
        for(let i=-2;i<=2;i++){const px=x+i*15;box(c,px-2,y-33,4,56,green,a*.6);line(c,[[px,y-32],[px,y+21]],mint,1.1,a*.82);}
        rim(c,x,y+20,37,mint,2.2,a,.32);rim(c,x,y-31,36,green,1.7,a,.32);
        const q0=smooth((t-q.contact-.70)/.32);fist(c,x-99+93*q0,y-1,22,green,a);line(c,[[x-100,y+13],[x-28,y+13]],mint,2.5,a*.78*(.7+q0*.3));break;}
      case 'magnet_yoke': {
        for(const d of [-1,1]){
          const px=x+d*(72-32*p),py=y-5;
          for(let j=0;j<4;j++){
            const k=j*.23,t0=t+d*j*.16;
            const b=curve(20,u=>[lerp(px,x,u),py+Math.sin(u*pi)*(16+10*j)*d+Math.sin(t0*7+u*5)*3]);
            line(c,b,j%2?violet:rose,1.9,a*(.76-k*.32));
          }
          for(let i=0;i<6;i++){const g=i*tau/6+t*3;const p0=pc(px,py,8+i%2*5,g);shape(c,[[p0[0]-4,p0[1]+2],[p0[0]+5,p0[1]-3],[p0[0]+5,p0[1]+3]],i%2?steel:ink,a);}
        }break;}
      case 'elastic_rebound': {
        for(const d of [-1,1]){
          const u=smooth((t-(d>0?.09:.47))/.46);if(u<=0)continue;
          const px=x+d*(101-93*u),py=y-22*d*Math.sin(u*pi);
          const band=curve(20,z=>[x+d*(109+z*(Math.abs(px-x)-109)), y+Math.sin(z*pi)*d*27* (1-u*.62)]);
          line(c,band,ink,11,a*.86);line(c,band,blue,8,a);line(c,band,white,1.5,a*.76);fist(c,px,py,13,blue,a,-d);
        }break;}
      case 'thunder_caption': {
        const tr=headProgress(t,q.contact),by=y-126+126*tr;
        if(tr>.04){bolt(c,x-18,y-125,hx,by,warm,4.3,a,8);bolt(c,x+29,y-73,hx,by,orange,2.6,a*.87,6);}
        if(after){star(c,hx,hy,25+32*after,white,a*(1-after),8);txt(c,'KRAK',hx+17,hy-13,ivory,17,a*(1-after*.75));}
        else markers(c,x,y,14+11*p,warm,a*.74,t);break;}
      case 'ornithopter_wake': {
        const px=x-98+195*headProgress(t,q.contact),py=y-52+7*Math.sin(t*6),flap=14+10*Math.sin(t*36);
        for(const d of [-1,1])wing(c,px,py,43,flap,d<0?gold:steel,a*.86,d);
        shape(c,[[px-19,py+2],[px-8,py-4],[px+14,py-4],[px+22,py],[px+12,py+4]],sand(),a);
        for(let i=0;i<4;i++)wave(c,px-25,y+9+i*9,37+i*7,4+i,aColor(i),a*(.68-i*.10),t*13+i,1.8);
        break;}
      case 'borrowed_name': {
        const r0=26+17*p;rim(c,x,y,r0,gold,1.6,a,.79);rim(c,x,y,r0*.7,inkPurple,3.1,a,.78);
        for(let i=0;i<8;i++){const g=i*tau/8-.15*t,[px,py]=pc(x,y,r0*.91,g);from(c,px,py,g+pi*.5,()=>{line(c,[[-3,4],[-3,-5],[1,-5],[3,-2],[0,0],[-2,0]],ivory,1.3,a*.9);});}
        line(c,[[x-18,y],[x-7,y-7],[x+1,y+7],[x+11,y-6],[x+20,y]],gold,2,a*.85);
        for(let j=0;j<3;j++)star(c,x-9+j*9,y+15,2.2,ivory,a*.71);break;}
      case 'clockwork_hour': {
        for(let i=0;i<2;i++){const px=x+(i?-31:19),py=y+(i?15:-4),r=i?22:35;
          disk(c,px,py,r,ink,a*.85);rim(c,px,py,r,rust,3.6,a);rim(c,px,py,r*.84,gold,1.3,a*.86);markers(c,px,py,r*.98,gold,a,t*(i?-1:1));
          line(c,[[px,py],pc(px,py,r*.69,t*(i?-8:5))],gold,2,a);line(c,[[px,py],pc(px,py,r*.45,t*(i?4:-3))],white,1.4,a);}
        for(let i=0;i<3&&after;i++)person(c,x-i*8,y,.59,pale,a*(.37-i*.09),t-i*.4);break;}
      case 'farshore_gate': {
        const wallX=x+32,h0=67*p;
        for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(c,wallX-19+j*21+i%2*4,y+24-i*h0/3,21,10, i%2?steel:inkPurple,a*.85);
        for(let i=0;i<11;i++){const px=x-61+rnd(i)*121,py=y-30-rnd(i+18)*59;star(c,px,py,1.5+rnd(i)*2.5,i%2?white:pale,a*.81);}
        line(c,[[x-55,y+36],[x+61,y+36]],ivory,1.35,a*.66);person(c,x-15+after*50,y+10,.48,pale,a*.62,t);break;}
      case 'paper_constellation': {
        for(let i=0;i<8;i++){
          const g=i*tau/8+t*2.25, r=(25+14*(i%3))*(1-after*.56),[px,py]=pc(x,y,r,g);
          from(c,px,py,g+pi/2,()=>{
            shape(c,[[14,0],[-12,-10],[-7,0],[-12,10]],ivory,a);
            shape(c,[[14,0],[-7,0],[-12,10]],gold,a*.74);line(c,[[-7,0],[14,0]],rust,1,a*.76);
          });
          line(c,[pc(x,y,r*.74,g-.24),[px,py]],ivory,.7,a*.58);
        }break;}
      case 'foxfire_parade': {
        for(let i=0;i<5;i++){
          const g=i*tau/5+t*1.49,r=32+17*(i%2),[px,py]=pc(x,y,r*(1-after*.56),g), dr=6+i%2*2;
          shape(c,[[px-dr,py+2],[px-dr*.48,py-5],[px+1,py-17],[px+dr,py+1],[px+3,py+7]],i%2?blue:cyan,a*.88);
          shape(c,[[px-3,py+2],[px,py-7],[px+3,py+2],[px,py+5]],white,a*.92);
        }
        shape(c,[[x-13,y-21],[x-4,y-11],[x+4,y-11],[x+13,y-21],[x+11,y+4],[x,y+13],[x-10,y+3]],ivory,a*.82);
        line(c,[[x-8,y-3],[x-3,y-1],[x-1,y-3]],indigo,1.3,a);line(c,[[x+8,y-3],[x+3,y-1],[x+1,y-3]],indigo,1.3,a);break;}
      case 'moon_rabbit': {
        const moonY=y-49;disk(c,x,moonY,21,gold,a*.88);disk(c,x+8,moonY-4,17,inkPurple,a*.91);
        disk(c,x-4,moonY+4,6,ink,a,.69);disk(c,x-3,moonY-3,4,ink,a);
        disk(c,x-5,moonY-8,2.5,ink,a,2.1,-.44);disk(c,x,moonY-8,2.15,ink,a,2.2,.29);
        const py=y-28+42*after;box(c,x-17,py,34,12,rust,a);line(c,[[x-4,py-2],[x+12,py-33]],gold,4,a);
        if(after)star(c,hx,hy,20+31*after,ivory,a*(1-after),7);break;}
      case 'bell_of_tides': {
        const px=x-29+58*p;orb(c,px,y-31,9,blue,a);orb(c,2*x-px,y-31,9,gold,a);
        for(let i=0;i<5;i++){
          wave(c,x,y+8+i*7,50+i*7,9+i*2,i%2?mint:blue,a*(.87-i*.105),t*15+i*.76,3.8-i*.41);
          if(i<3)wave(c,x,y+6+i*6,47+i*5,8+i*2,white,a*.66,t*15+i*.76,1.2);
        }break;}
      case 'bargain_thread': {
        const px=x-58,y0=y-9;box(c,px-5,y0-17,10,34,rust,a);disk(c,px,y0-16,8,gold,a,.47);disk(c,px,y0+16,8,gold,a,.47);
        for(let i=0;i<5;i++){const py=y0-12+i*6;line(c,[[px-5,py],[px+5,py+4]],gold,1.5,a);}
        line(c,curve(27,u=>[lerp(px,hx,u),lerp(y0,hy,u)+Math.sin(u*tau*3+t*12)*15*Math.sin(u*pi)]),gold,2.2,a);
        for(let i=0;i<3;i++)rim(c,hx,hy-6+i*7,9+i*1.6,ivory,1.1,a,.41,t);break;}
      case 'glass_dragon': {
        const px=x-77+148*p, py=y-13-24*Math.sin(p*pi);
        const pts=curve(30,u=>[px-u*102,py+Math.sin(u*2.6*pi-t*7)*19*u]);
        line(c,pts,blue,10,a*.53);line(c,pts,cyan,6,a*.88);line(c,pts,white,1.35,a);
        for(let i=3;i<pts.length;i+=4){const [qx,qy]=pts[i];shape(c,[[qx-6,qy],[qx-2,qy-13],[qx+6,qy]],cyan,a*.83);}
        shape(c,[[px-15,py+6],[px-19,py-18],[px-8,py-11],[px+9,py-17],[px+23,py-3],[px+17,py+4],[px+7,py],[px+9,py+11]],blue,a);
        shape(c,[[px-9,py-8],[px+9,py-11],[px+19,py-4],[px+6,py-1]],cyan,a);disk(c,px+10,py-6,2.2,white,a);
        if(after)noise(c,hx,hy,19+56*after,white,a*(1-after),t,18);break;}
    }
    c.restore();
  };
  function headProgress(t,contact){return smooth((t-contact*.48)/(.35+contact*.48));}
  function narrowBubble(c,x,y,r,k,a){rim(c,x,y,r,k,1.4,a*.86,1.21);rim(c,x,y,r*.73,white,1.2,a*.56,1.13);}
  function sinBeat(x){return .5+.5*Math.cos(x*tau*3.4);}
  function sand(){return '#d6b384';}
  function aColor(i){return i%2?'#dba474':'#baa57c';}
  function hit(api,key,k,o){
    const d=data[key];
    if(!d)return false;
    const body=o.bd||o.seg;
    if(!k.signatureHits)k.signatureHits=new Set();
    if(k.signatureHits.has(body))return false;
    k.signatureHits.add(body);
    k.hit={x:o.x,y:o.y};
    let applied=false;
    for(const [mode,value] of d.ops)if(api.damage(o,mode,value,k))applied=true;
    return applied;
  }
  return Object.freeze({data,draw,hit});
})();
