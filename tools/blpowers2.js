// Original fiction-inspired powers. Art is drawn natively; no borrowed assets.
window.BL_INSTALL_POWERS2 = function installPowers2(api) {
  'use strict';
  const { LIST, mkFx, sweep, segsNear, cut, push, hurtAt, puff, spark } = api;
  const E = window.BL_MELEE.E, TAU = Math.PI * 2;
  const palettes = [[103,226,255],[255,174,75],[216,138,255],[120,249,155],[255,109,143],[255,224,121],[148,166,255],[227,248,255]];
  const rgba = (c,a) => 'rgba('+c.join(',')+','+Math.max(0,Math.min(1,a))+')';
  const nrm = (x,y) => { const d=Math.hypot(x,y)||1; return [x/d,y/d]; };
  const polar = (x,y,r,a) => [x+r*Math.cos(a),y+r*Math.sin(a)];
  const curve = (n, f) => Array.from({length:n+1},(_,i)=>f(i/n));
  const lerp = (a,b,t) => a+(b-a)*t;
  const outline = (c,points) => { c.beginPath(); for(let i=0;i<points.length;i++) c[i?'lineTo':'moveTo'](...points[i]); };
  const ink = (c,points,col,alpha,w) => {
    if(points.length<2) return;
    outline(c,points); c.lineJoin='round'; c.lineCap='round';
    c.lineWidth=w*2.4; c.strokeStyle=rgba(col,alpha*.18); c.stroke();
    c.lineWidth=w; c.strokeStyle=rgba(col,alpha); c.stroke();
    c.lineWidth=Math.max(.6,w*.34); c.strokeStyle=rgba([255,255,245],alpha*.77); c.stroke();
  };
  const glyph = (x,y,r,s,ang,star) => curve(s,p=>polar(x,y,r*(star && Math.round(p*s)%2 ? .44 : 1),p*TAU+ang));
  const point = (q,t) => { const p=Math.max(0,Math.min(1,t))*(q.pts.length-1), i=Math.min(q.pts.length-2,Math.floor(p)); return [lerp(q.pts[i][0],q.pts[i+1][0],p-i),lerp(q.pts[i][1],q.pts[i+1][1],p-i)]; };
  function hit(spec,o,dx,dy,scale=1) {
    let [a,b]=nrm(dx,dy); o.nm=spec.name;
    if(spec.mode==='pull') {a=-a;b=-b;}
    if(spec.mode==='lift') {a*=.34;b=-1;}
    if(spec.mode==='drop') {a*=.25;b=1;}
    if(spec.mode==='spin') [a,b]=[-b,a];
    if(spec.mode==='slide') {a=Math.sign(a)||1;b=0;}
    if(spec.mode==='edge') cut(o,Math.atan2(b,a),2.3,0.55);
    if(spec.mode==='glow') hurtAt(o,h=>{E.pain(h,9);E.ignite(h,.24);});
    if(spec.mode==='dread') hurtAt(o,h=>{E.fear(h,2);E.pain(h,3);});
    if(spec.mode==='soft') hurtAt(o,h=>{E.pain(h,-4);});
    else push(o,a,b,spec.force*scale);
    spark(o.x,o.y,spec.color,4);
  }
  const FX=mkFx((q,dt)=>{
    if(dt<=0 || q.age<q.delay) return;
    const t=q.age-q.delay;
    if(q.pts){
      const end=Math.min(1,t/q.travel), start=q.progress;
      if(end>start){
        const subdivisions=Math.max(1,Math.ceil((end-start)*(q.pts.length-1)));
        for(let j=0;j<subdivisions;j++){
          let a=point(q,lerp(start,end,j/subdivisions)), b=point(q,lerp(start,end,(j+1)/subdivisions));
          for(const o of sweep(a[0],a[1],b[0],b[1],q.r,q.seen)){
            if(q.seen.has(o.seg))continue;
            q.seen.add(o.seg); hit(q.spec,o,b[0]-a[0],b[1]-a[1]);
          }
        }
        q.progress=end;
      }
    }else if(t>=q.next){
      q.next+=q.interval;
      const u=Math.min(1,t/q.life), rad=q.wave?Math.max(5,q.r*u):q.r;
      for(const o of segsNear(q.x,q.y,rad)){
        if(q.wave && (q.seen.has(o.seg)||o.d<rad-20)) continue;
        if(q.wave) q.seen.add(o.seg);
        hit(q.spec,o,o.x-q.x,o.y-q.y,q.wave || q.interval>q.life?1:.34);
      }
      if(!q.burst){q.burst=true;puff(q.x,q.y,q.spec.color,12,70,.35,1,0);}
    }
  },(c,q)=>{
    if(q.age<q.delay) return;
    const t=q.age-q.delay, alpha=Math.max(0,1-t/q.life);
    c.globalCompositeOperation='lighter';
    if(q.pts){
      const head=Math.min(1,t/q.travel), tail=Math.max(0,head-q.tail);
      const pts=curve(Math.max(2,Math.ceil((head-tail)*25)),p=>point(q,lerp(tail,head,p)));
      ink(c,pts,q.spec.color,alpha,q.width);
      const [x,y]=pts[pts.length-1]; ink(c,glyph(x,y,3+q.width,4,t*7),q.spec.color,alpha,1.5);
    }else {
      const r=Math.max(1,q.wave?q.r*Math.min(1,t/q.life):q.r*(.82+.18*Math.sin(t*10)));
      const v=q.sides===0?curve(28,p=>polar(q.x,q.y,r,p*TAU)):glyph(q.x,q.y,r,Math.abs(q.sides),t*q.spin,q.sides<0);
      ink(c,v,q.spec.color,alpha,2.4);
      ink(c,glyph(q.x,q.y,r*.54,6,-t*q.spin),q.spec.color,alpha*.65,1.6);
      for(let i=0;i<4;i++){const a=i*TAU/4+t*q.spin; ink(c,[polar(q.x,q.y,r*.83,a),polar(q.x,q.y,r*1.12,a)],q.spec.color,alpha,1);}
    }
  });
  function addFx(q){if(FX.length>=64) FX.shift(); FX.push(q);}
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
  function power(id,name,palette,mode,force,hint,cast){catalog.push({id:'p2_'+id,name,color:palettes[palette],mode,force,hint,cast});}

  // Anime action: charge, spacing, feints and readable wind-ups.
  power('meteor_palm','Meteor Palm',0,'push',96,'Charge a bead, then launch a wide energy strike.',(s,x,y)=>{
    field(tint(s,'soft'),x-105,y,23,{life:.48,sides:-10}); line(s,x-135,y,x+122,y,{delay:.36,travel:.31,width:8,r:15,tail:.58});
  });
  power('eight_gates','Eight-Step Vault',1,'lift',44,'Eight rising impacts climb a diagonal staircase.',(s,x,y)=>{
    for(let i=0;i<8;i++)field(s,x+(i-3.5)*13,y+(3.5-i)*14,18,{delay:i*.065,life:.38,sides:4,spin:5});
  });
  power('folding_sky','Folding Sky',2,'pull',78,'Two crooked seams fold the space between them inward.',(s,x,y)=>{
    for(const d of [-1,1])curveCast(s,22,t=>[x+d*(94*(1-t)+4),y-80+160*t+Math.sin(t*TAU)*16],{travel:.62,width:4}); field(s,x,y,49,{delay:.49,life:.75,interval:.19,sides:4});
  });
  power('shadow_relay','Shadow Relay',6,'push',56,'Three feints arrive at the same point from different angles.',(s,x,y)=>{
    [[-96,62],[99,35],[-62,-82]].forEach(([a,b],i)=>line(s,x+a,y+b,x-a*.35,y-b*.35,{delay:i*.18,travel:.23,tail:.25,width:4}));
  });
  power('ember_forms','Ember Forms',1,'glow',31,'A low flame arc turns into a delayed overhead return.',(s,x,y)=>{
    curveCast(s,18,t=>[x+200*(t-.5),y+56*Math.sin(t*Math.PI)],{travel:.47,width:5}); curveCast(s,18,t=>[x-160*(t-.5),y-36*Math.sin(t*TAU)],{delay:.45,travel:.26,width:3});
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
  power('painted_tunnel','Painted Tunnel',4,'pull',67,'One tunnel mouth draws in; a wider exit throws outward.',(s,x,y)=>{
    field(s,x-37,y,39,{life:1.14,interval:.22,sides:0}); field(tint(s,'push',84),x+55,y,53,{delay:.68,life:.66,wave:true}); line(tint(s,'soft'),x-37,y,x+55,y,{delay:.66});
  });
  power('rubber_receipt','Rubber Receipt',5,'spin',52,'A rubber ribbon ricochets in tightening zigzags.',(s,x,y)=>{
    trace(s,[[x-132,y-63],[x-72,y+53],[x-14,y-43],[x+42,y+31],[x+86,y-20],[x+115,y+12]],{travel:.93,width:4,tail:.22});
  });
  power('pocket_piano','Pocket Piano',2,'drop',97,'A falling block plays a spreading row of key strikes.',(s,x,y)=>{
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
  power('portal_pinch','Portal Pinch',0,'slide',81,'Offset portals fire alternating top and bottom lanes.',(s,x,y)=>{
    for(let i=0;i<4;i++){const d=i%2?1:-1; field(tint(s,'soft'),x+d*94,y+d*24,19,{delay:i*.17,life:.37,sides:0});line(s,x+d*92,y+d*24,x-d*94,y+d*24,{delay:i*.17+.1,travel:.24,width:4});}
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
  power('pixel_stack','Pixel Stack',3,'drop',63,'Puzzle blocks settle in three columns and sweep the bottom row.',(s,x,y)=>{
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
  const iconPaths=['M3 15l7-7 3 4 8-7','M3 18l4-5h5V8h4V3','M3 5l8 7-8 7m18-14l-8 7 8 7','M4 4l16 16m0-16L4 20','M3 15q5-13 9 0t9 0'];
  for(const [i,s] of catalog.entries()){
    const icon='<circle cx="12" cy="12" r="10" fill="none" opacity=".30"/><path d="'+iconPaths[i%iconPaths.length]+'"/>';
    LIST.push({id:s.id,n:s.name,icon,desc:s.hint,hint:s.hint,cast(x,y){
      if(!Number.isFinite(x)||!Number.isFinite(y)) return;
      s.cast(s,x,y); spark(x,y,s.color,5); sound(i%5===2?'thud':'whoosh');
    }});
  }
};
