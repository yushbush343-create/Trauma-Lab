// Scene studies for every original Pack 2 move. All art is rendered from original geometry.
window.BL_SIGNATURES = (() => {
  'use strict';
  const EXTENDED_CONTROL_SECONDS=14;
  const extended=new Set(["transmute_grid","silent_decree","force_brake","magnet_yoke","borrowed_name","clockwork_hour","bargain_thread","glass_dragon"]);
  const records=[
    ['meteor_palm','Dragon Ball: Kamehameha','Searing beam launches the body and leaves a thermal burn',[['burn',16],['release',218]],'plasma',13],
    ['eight_gates','Naruto: Eight Inner Gates','Eight escalating blows bruise the target before the final launch',[['barrage',62],['lift',134]],'gates',17],
    ['folding_sky','Jujutsu Kaisen: Thin Ice Breaker','A collapsing distortion yanks the body inward and crushes the contact point',[['pull',118],['crush',38]],'shards',13],
    ['shadow_relay','Naruto: Shadow Clone assault','Three clone strikes pile up blunt trauma, then throw the dummy down',[['barrage',48],['crush',18]],'clones',13],
    ['ember_forms','Demon Slayer: Rengoku’s Flame Tiger','The flame tiger bites through in a sweeping slash and leaves a lingering burn',[['slice',4.8],['scorch',14]],'flame',15],
    ['panel_break','Bleach: black Getsuga Tenshō','The black crescent opens two crossing cuts with a forceful follow-through',[['crosscut',8.3],['release',116]],'slash',17],
    ['roulette_mark','JoJo: Killer Queen’s coin trap','A marked contact point detonates into burns and heavy localized blunt trauma',[['detonate',56],['burn',9]],'blast',18],
    ['transmute_grid','Fullmetal Alchemist: stone transmutation','Stone jaws pin the struck limb for 14 seconds; the initial closing strike can fracture it',[['lock',EXTENDED_CONTROL_SECONDS],['crush',44],['break',1]],'stone',24],
    ['orbit_fist','JoJo: Star Platinum’s punch barrage','A tight barrage bruises and batters the limb in place before the last punch throws it',[['barrage',67],['lock',.65],['release',109]],'fists',16],
    ['silent_decree','Jujutsu Kaisen: Inumaki’s “Don’t Move”','Don’t Move holds the body for 14 seconds without adding wounds',[['hold',EXTENDED_CONTROL_SECONDS]],'command',15],
    ['force_brake','Star Wars: Kylo Ren’s Force stasis','Force stasis suspends the body for 14 seconds, then releases it backward',[['hold',EXTENDED_CONTROL_SECONDS],['release',196]],'stasis',19],
    ['mirror_hall','Doctor Strange: Mirror Dimension','Mirror folds reverse momentum and slam the dummy off its old path',[['reverse',1.48],['bruise',19],['lock',.72]],'mirror',22],
    ['kaiju_crown','Godzilla: atomic breath','Atomic breath sears in repeated ticks, cauterizes shallow cuts where it touches, and drives the body backward',[['scorch',20],['cauterize',.25],['release',202]],'atomic',21],
    ['wizard_return','Harry Potter: Priori Incantatem','Linked spell echoes arc into a painful jolt and short-lived burning embers',[['shock',1.02],['scorch',6.5]],'echo',15],
    ['inversion_lane','Tenet: inverted bullet return','An inverted shot retraces its impact: the cut lands as the body snaps backward',[['rewind',1],['reverse',1.48],['slice',3.7]],'inverted',13],
    ['painted_tunnel','Looney Tunes: Wile E. Coyote’s painted tunnel','The painted opening spills the dummy from the exit and leaves a landing bruise',[['blink',118],['crush',21]],'paint',19],
    ['rubber_receipt','The Mask: rubber-hose deformation','A stretched body snaps back twice, leaving a blunt impact bruise on contact',[['rebound',149],['bruise',20]],'rubber',19],
    ['pocket_piano','Looney Tunes: falling piano gag','The falling cabinet hits down hard enough to fracture a struck limb',[['crush',61],['break',1]],'piano',23],
    ['kitchen_comet','Tom and Jerry: frying-pan ricochet','Three noisy pan strikes bruise the dummy before a final sideways shove',[['barrage',56],['release',104]],'pan',16],
    ['comic_mute','Looney Tunes: Wile E. Coyote’s placard gag','The gag briefly pauses the dummy without an injury',[['hold',1.65],['relief',5]],'placard',17],
    ['portal_pinch','Portal: linked blue and orange portals','Linked portals carry the body across the room and spit it out with redirected momentum',[['blink',149],['release',201]],'portal',20],
    ['savepoint','Undertale: golden SAVE point','The SAVE point eases pain and slows minor existing bleeding without harming the dummy',[['relief',40],['seal',0.24]],'save',16],
    ['rail_dash','Mega Man X: dash afterimage','Armored dash makes a broad blunt impact and launches the victim sideways',[['bruise',30],['release',194]],'rail',15],
    ['hex_notes','Hi-Fi Rush: rhythm hit','Three syncopated strikes bruise the target, then the finisher sweeps the limb',[['beat',43],['lock',.86],['release',117]],'beat',17],
    ['pixel_stack','Tetris: Tetrimino line clear','Stacked blocks crush the contact point before the line clear sweeps it sideways',[['crush',47],['release',142]],'blocks',21],
    ['redline_vault','The Flash: Speed Force sprint','A Speed Force pass jolts the dummy, bruises the contact point and launches it upward',[['shock',0.94],['bruise',23],['lift',184]],'speed',17],
    ['prism_construct','Green Lantern: hard-light fist and cage','Hard-light walls trap the body before a heavy fist strike knocks it out of the cage',[['crush',36],['hold',1.30],['release',169]],'prism',22],
    ['magnet_yoke','X-Men: Magneto’s metal restraint','Metal yanks the dummy inward and immobilizes the trapped limb for 14 seconds',[['pull',160],['metalClamp',EXTENDED_CONTROL_SECONDS],['bruise',22]],'metal',19],
    ['elastic_rebound','Fantastic Four: Mister Fantastic’s stretch punch','The elastic fist leaves bruising on contact and rebounds in two directions',[['rebound',180],['bruise',27]],'stretch',19],
    ['thunder_caption','Shazam!: magic lightning','Magic lightning stuns, sears and launches the dummy',[['shock',2.3],['burn',15]],'lightning',20],
    ['ornithopter_wake','Dune: dragonfly-wing ornithopter','The crosswash lifts the dummy, then slams it downward with a second pressure front',[['lift',138],['airSlam',28]],'wing',23],
    ['borrowed_name','Earthsea: true-name magic','True-name magic binds the named body for 14 seconds without injury',[['hold',EXTENDED_CONTROL_SECONDS]],'runes',17],
    ['clockwork_hour','The Time Machine: brass-dial time travel','Brass-dial rewind pulls the dummy to its earlier pose and interrupts motion in repeated echoes for 14 seconds',[['rewind',1.12],['timeEcho',EXTENDED_CONTROL_SECONDS]],'brass',23],
    ['farshore_gate','Earthsea: the Dry Land’s stone boundary','The stone boundary displaces the body, then staggers the limb at the far side',[['blink',134],['lock',1.18]],'wall',19],
    ['paper_constellation','The Paper Magician: animated paper folds','A fan of folded paper opens multiple shallow cuts without a heavy impact',[['crosscut',4],['slice',3.1],['slice',2.5]],'paper',18],
    ['foxfire_parade','Kitsune folklore: floating foxfire','Cold-looking foxfire clings and deals distinct successive burns',[['scorch',15]],'foxfire',18],
    ['moon_rabbit','Moon Rabbit folklore: lunar pestle and mortar','The pestle bruises hard and launches the dummy above the mortar',[['crush',31],['lift',216]],'mortar',22],
    ['bell_of_tides','Ryūjin folklore: the tide jewels','The first tide crushes, then the return current rolls the body back and leaves slippery footing',[['crush',28],['rebound',180],['drenched',5.5]],'water',23],
    ['bargain_thread','Rumpelstiltskin: straw spun into gold','Braided gold pulls the target in and keeps the struck limb bound for 14 seconds',[['pull',121],['threadBind',EXTENDED_CONTROL_SECONDS]],'thread',18],
    ['glass_dragon','Warcraft: Sindragosa’s frost breath','A crystalline breath fan fractures exposed limbs and leaves 14-second freezing and progressive frostbite',[['shardWounds',5.4],['break',1],['freeze',EXTENDED_CONTROL_SECONDS],['frostbite',EXTENDED_CONTROL_SECONDS]],'frost',22]
  ];
  const recovery={"meteor_palm":{"style":"heat","after":5.2,"gain":1.28},"eight_gates":{"style":"shockwave","after":2.5,"gain":1.18},"folding_sky":{"style":"fracture","after":3.1,"gain":1.2},"shadow_relay":{"style":"shockwave","after":2.4,"gain":1.14},"ember_forms":{"style":"heat","after":6.4,"gain":1.18},"panel_break":{"style":"edge","after":3.3,"gain":1.2},"roulette_mark":{"style":"heat","after":4.6,"gain":1.18},"transmute_grid":{"style":"debris","after":4.4,"gain":1.14},"orbit_fist":{"style":"shockwave","after":2.7,"gain":1.14},"silent_decree":{"style":"seal","after":1.5,"gain":1},"force_brake":{"style":"seal","after":1.4,"gain":1},"mirror_hall":{"style":"fracture","after":3.7,"gain":1.15},"kaiju_crown":{"style":"heat","after":7.2,"gain":1.22},"wizard_return":{"style":"arc","after":4.3,"gain":1.13},"inversion_lane":{"style":"edge","after":2.8,"gain":1.13},"painted_tunnel":{"style":"ink","after":2.4,"gain":1.1},"rubber_receipt":{"style":"elastic","after":2.1,"gain":1.16},"pocket_piano":{"style":"debris","after":3.6,"gain":1.22},"kitchen_comet":{"style":"shockwave","after":2.2,"gain":1.18},"comic_mute":{"style":"seal","after":1.4,"gain":1},"portal_pinch":{"style":"aperture","after":2.8,"gain":1.12},"savepoint":{"style":"restore","after":3.2,"gain":1},"rail_dash":{"style":"shockwave","after":2.3,"gain":1.17},"hex_notes":{"style":"beat","after":2.6,"gain":1.14},"pixel_stack":{"style":"debris","after":3,"gain":1.18},"redline_vault":{"style":"arc","after":2.9,"gain":1.17},"prism_construct":{"style":"fracture","after":3.4,"gain":1.17},"magnet_yoke":{"style":"metal","after":3.4,"gain":1.12},"elastic_rebound":{"style":"elastic","after":2.5,"gain":1.18},"thunder_caption":{"style":"arc","after":4.1,"gain":1.16},"ornithopter_wake":{"style":"wind","after":3.1,"gain":1.14},"borrowed_name":{"style":"seal","after":1.7,"gain":1},"clockwork_hour":{"style":"clock","after":2.5,"gain":1},"farshore_gate":{"style":"aperture","after":3.3,"gain":1},"paper_constellation":{"style":"edge","after":3,"gain":1.13},"foxfire_parade":{"style":"heat","after":7,"gain":1.16},"moon_rabbit":{"style":"debris","after":3.5,"gain":1.16},"bell_of_tides":{"style":"water","after":4.2,"gain":1.16},"bargain_thread":{"style":"thread","after":2.1,"gain":1},"glass_dragon":{"style":"frost","after":5.5,"gain":1.15}};
  // Native timing/control refinements; all values are sandbox balance units.
  const nativeProfiles=Object.freeze({"silent_decree":{"holdMode":"command"},"borrowed_name":{"holdMode":"name"},"force_brake":{"holdMode":"stasis"},"comic_mute":{"holdMode":"command"},"prism_construct":{"holdMode":"cage"},"eight_gates":{"beats":[0.075,0.08,0.085,0.09,0.1,0.115,0.14]},"shadow_relay":{"beats":[0.115,0.26]},"orbit_fist":{"beats":[0.065,0.07,0.075,0.085,0.11]},"kitchen_comet":{"beats":[0.14,0.24]},"hex_notes":{"beats":[0.18,0.36]},"ember_forms":{"heat":[0.24,0.58,7,0.34]},"kaiju_crown":{"heat":[0.18,0.48,9,0.38]},"wizard_return":{"heat":[0.28,0.42,4,0.48]},"foxfire_parade":{"heat":[0.35,0.83,7,0.35]},"glass_dragon":{"coldMotor":0.36},"bell_of_tides":{"slip":1.13},"bargain_thread":{"bind":[16,1.45,42]},"magnet_yoke":{"bind":[11,1.85,59]},"clockwork_hour":{"echo":[0.9,0.4,0.1,0.76]},"rubber_receipt":{"return":[0.29,0.82]},"elastic_rebound":{"return":[0.19,1.03]},"ornithopter_wake":{"slam":[0.46,174]},"savepoint":{"reliefFear":0.3},"painted_tunnel":{"transportLift":0},"portal_pinch":{"transportLift":12},"farshore_gate":{"transportLift":4}});
  const impactOps=new Set(['bruise','crush','detonate','slice','crosscut','burn','scorch','barrage','beat','release','lift','pull','rebound','airSlam','shardWounds']);
  const data=Object.freeze(Object.fromEntries(records.map(([key,ref,effect,ops,material,radius])=>{
    const duration=extended.has(key)?EXTENDED_CONTROL_SECONDS:0;
    const p=recovery[key];const tuned=ops.map(([mode,n])=>[mode,impactOps.has(mode)?Math.round(n*p.gain*100)/100:n]);
    return [key,Object.freeze({ref,effect,ops:tuned,material,radius,extended:extended.has(key),duration,aftermath:p.after,finish:p.style})];
  })));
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
  // Hand-inked contact materials. These are drawn on the confirmed target, not
  // at the tap point; missed casts keep their authored windup but have no wound cue.
  const palettes={
    plasma:['#16359d','#49c7ff','#eefeff'],gates:['#831721','#ff5231','#ffd9a1'],shards:['#32334c','#8aade1','#f1ffff'],
    clones:['#485358','#aab4bc','#edf0ea'],flame:['#911018','#ff6524','#ffeb92'],slash:['#230d29','#842133','#ff9c91'],
    blast:['#462246','#d66781','#ffefad'],stone:['#332e31','#827477','#ddd0be'],fists:['#3c2454','#9660ce','#eeccfa'],
    command:['#231f38','#765584','#dbb0e9'],stasis:['#26334a','#5599d8','#b8ecf7'],mirror:['#343351','#7891bd','#dceaff'],
    atomic:['#192444','#136cde','#d0fbff'],echo:['#6b2922','#de9143','#fffac8'],inverted:['#483e3d','#a8a3a1','#fff1da'],
    paint:['#2c201c','#9d774f','#f4d4a5'],rubber:['#2d6021','#8ec742','#fbf6ab'],piano:['#281715','#7e3529','#fbe5bc'],
    pan:['#292d3b','#808caa','#f0d3a7'],placard:['#2f2925','#947454','#fbebbc'],portal:['#2c265a','#4581e0','#ffbe8d'],
    save:['#804c16','#e6a62d','#fffab8'],rail:['#28426a','#649eef','#e7f5ff'],beat:['#55309b','#fd4e8a','#ffee78'],
    blocks:['#212845','#557bd3','#c1eff3'],speed:['#782416','#f17c1e','#fff5a6'],prism:['#15403a','#46c66e','#d5ffbe'],
    metal:['#463456','#8c568f','#ddd1f8'],stretch:['#57241d','#c9714d','#ffd1ac'],lightning:['#713119','#fac047','#fffae0'],
    wing:['#3d464e','#938785','#ece3c2'],runes:['#3f2958','#7557a3','#f4cbff'],brass:['#4f301d','#ba8351','#ffe3a3'],
    wall:['#303b48','#637186','#cee0dd'],paper:['#4a644b','#a3bb8f','#fff6d2'],foxfire:['#233d68','#658ceb','#e1ffff'],
    mortar:['#58485a','#a28cae','#f9ddec'],water:['#163554','#458a9f','#b5fff2'],thread:['#644315','#d79733','#ffef97'],
    frost:['#16456d','#58b3e2','#e6fbff']
  };
  function shaded(c,x,y,dx,dy,colors){
    const g=c.createLinearGradient?.(x,y,x+dx,y+dy);
    if(!g?.addColorStop)return colors[1];
    g.addColorStop(0,colors[2]);g.addColorStop(.29,colors[1]);g.addColorStop(1,colors[0]);
    return g;
  }
  function facet(c,x,y,r,angle,colors,a,lean=.17){
    const tip=pc(x,y,r,angle), left=pc(x,y,r*.36,angle+1.2), right=pc(x,y,r*.54,angle-1.31), fold=pc(x,y,r*lean,angle-.26);
    shape(c,[[x,y],left,tip,right],colors[0],a*.92);
    shape(c,[left,tip,fold],shaded(c,...tip,x-tip[0],y-tip[1],colors),a);
    shape(c,[tip,right,fold],colors[1],a*.86);
    line(c,[left,tip,fold],colors[2],.65,a*.91);
  }
  function layeredWrap(c,x,y,r,t,p,a,material){
    const cy=y+Math.sin(t*1.1)*1.4;
    const [d,m,h]=p;
    if(material==='frost'){
      // Interlocking crystalline plates, a translucent shell and slow ice growth.
      const grow=.68+.32*clamp(t/7),sz=r*grow;
      shape(c,[[x-sz*.65,cy-sz*.83],[x+sz*.25,cy-sz],[x+sz*.74,cy-sz*.42],[x+sz*.65,cy+sz*.74],[x-sz*.27,cy+sz],[x-sz*.83,cy+sz*.23]],shaded(c,x-sz,cy-sz,sz*2,sz*2,p),a*.51);
      for(let i=0;i<7;i++){const g=i*tau/7,px=x+Math.cos(g)*sz*.60,py=cy+Math.sin(g)*sz*.72;
        facet(c,px,py,sz*(.60+i%3*.18),g-.35,p,a*.92);
        if(i%2===0)line(c,[[px,py],[x+(px-x)*.36,cy+(py-cy)*.36],[x,cy]],h,.8,a*.71);
      }return;
    }
    if(material==='stasis'){
      // Tight angular distortion planes instead of generic orbiting rings.
      for(let i=0;i<4;i++){const g=i*pi*.5,rr=r*(.80+.035*Math.sin(t*3+i));
        const u=pc(x,cy,rr,g),v=pc(x,cy,rr,g+pi*.5),w=pc(x,cy,rr*.55,g+pi*.25);
        shape(c,[u,v,w],m,a*.13);line(c,[u,w,v],d,3.3,a*.68);line(c,[u,w,v],h,1.0,a*.82);
      }
      for(let i=0;i<3;i++)line(c,[[x-r*.52,cy+(i-1)*7],[x+r*.52,cy+(i-1)*7]],h,.7,a*.46);
      return;
    }
    if(material==='runes'){
      // Fixed name seal with letter-like strokes and a braided border.
      rim(c,x,cy,r*.83,d,4,a,.94);rim(c,x,cy,r*.83,h,1.1,a,.94);
      for(let i=0;i<6;i++){const g=i*tau/6, [u,v]=pc(x,cy,r*.61,g);
        from(c,u,v,g+pi*.5,()=>{line(c,[[-3,3],[-3,-3],[0,0],[3,-3],[3,3]],m,1.8,a);line(c,[[-3,3],[-3,-3],[0,0],[3,-3],[3,3]],h,.65,a);});
      }return;
    }
    if(material==='stone'||material==='metal'){
      const sides=material==='metal'?4:material==='stone'?6:7;
      for(let i=0;i<sides;i++){
        const g=2*pi*i/sides+t*.09,px=x+r*.56*Math.cos(g),py=cy+r*.65*Math.sin(g);
        const f=i%2? .78:1;facet(c,px,py,r*f,g-.24,p,a*.89);
        if(material==='metal'){
          const tx=x+r*.82*Math.cos(g),ty=cy+r*Math.sin(g);
          line(c,[[px,py],[tx,ty],[tx+4*Math.sin(g),ty-3*Math.cos(g)]],h,1,a);
          disk(c,tx,ty,1.4,d,a); disk(c,tx,ty,1,h,a*.85);
        }
      }
      return;
    }
    if(material==='brass'){
      for(let i=0;i<2;i++)rim(c,x,cy,r-i*3,i?h:d,i?1.2:3.1,a,.83,t*.15);
      markers(c,x,cy,r,h,a*.8);
      line(c,[[x,cy],pc(x,cy,r*.84,-t*1.15) ],m,1.8,a);
      line(c,[[x,cy],pc(x,cy,r*.53,-t*.58) ],h,.92,a);
      return;
    }
    if(material==='thread'){
      for(let i=0;i<6;i++){
        const cy2=cy+(i-2.5)*2.9;
        line(c,curve(14,u=>[x+(u*2-1)*r*.78,cy2+Math.cos(u*pi*2+t*.23+i*.67)*3.2]),d,2.7,a);
        line(c,curve(14,u=>[x+(u*2-1)*r*.78,cy2-.55+Math.cos(u*pi*2+t*.23+i*.67)*3.2]),i%2?m:h,.91,a);
      }
      facet(c,x+r*.47,cy+4,r*.45,t*.15,p,a*.9);
      return;
    }
    const w=r*(material==='stasis'?.92:.78);
    for(let i=0;i<3;i++){
      const g=(i-1)*6,flat=material==='command'?.51:.68;
      rim(c,x,cy+g,w+Math.sin(t*2+i)*1.5,d,3.45,a*.8,flat);
      rim(c,x,cy+g,w+Math.sin(t*2+i)*1.5,i===1?h:m,1.25,a,flat);
    }
    if(material!=='stasis')for(let i=0;i<4;i++){
      const g=i*pi*.5+t*.10, [u,v]=pc(x,cy,w+3,g);
      from(c,u,v,g,()=>{line(c,[[-3,-3],[0,1],[3,-3]],h,.9,a);line(c,[[0,0],[0,4]],m,1.15,a);});
    }
  }
  function contactArt(c,d,x,y,t,a){
    const r=d.radius*(.65+Math.min(.73,t)*.62),p=palettes[d.material], [d0,m,h]=p;
    switch(d.material){
      case 'plasma':case 'atomic':case 'rail':case 'speed': {
        const angle=d.material==='atomic'?.11:d.material==='speed'?-.57:d.material==='rail'?.27:.02;
        from(c,x,y,angle,()=>{
          const n=d.material==='atomic'?7:5;
          for(let i=0;i<n;i++){
            const yy=(i-(n-1)/2)*2.5;
            shape(c,[[-r*.82,yy],[-r*.19,yy-2],[r*(.46+rnd(i)*.57),yy+t*i*.83],[r*.2,yy+1.5]],shaded(c,r*.55,yy,-r,0,p),a*(.76-i*.045));
          }
          line(c,[[-r*.46,0],[r*.94,0]],h,1.1,a);
        });break;}
      case 'flame':case 'foxfire':case 'echo': {
        const count=d.material==='flame'?7:d.material==='foxfire'?4:5;
        for(let i=0;i<count;i++){
          const dx=(i-(count-1)/2)*r*.23, hh=r*(.40+.6*rnd(i+18))*Math.sin(.9+t*3+i*.1), yy=y+3.2*Math.sin(i*2);
          const tongue=curve(13,u=>[x+dx+Math.sin(t*9+u*pi*2+i)*u*hh*.23,yy-u*hh]);
          shape(c,[[x+dx-3,yy+1],...tongue,[x+dx+3,yy]],shaded(c,x+dx,yy,1,-Math.max(1,hh),p),a*.83);
          line(c,tongue.slice(0,8),h,1,a*.82);
        }break;}
      case 'slash':case 'paper':case 'inverted':{
        const count=d.material==='paper'?6:d.material==='slash'?3:2;
        for(let i=0;i<count;i++){
          const g=i*(d.material==='slash'?.95:.32)+(d.material==='inverted'?-.08:-.65);
          from(c,x,y,g,()=>{
            shape(c,[[-r,1],[-r*.28,-3],[r*.98,-1],[r*.64,1],[-r*.25,2.1]],d0,a*.9);
            line(c,[[-r*.81,.65],[-r*.28,-1.8],[r*.86,-1]],i%2?m:h,.9,a);
            if(d.material==='paper')facet(c,r*.55,-1.9,r*.37,.39,p,a*.74);
          });
        }break;}
      case 'shards':case 'mirror':case 'stone':case 'wall':case 'frost':case 'blocks':{
        const n=d.material==='frost'?9:d.material==='blocks'?5:6;
        for(let i=0;i<n;i++){
          const g=i*tau/n+rnd(i+5)*.48+Math.min(1,t)*.22, [u,v]=pc(x,y,r*(.22+t*.59),g);
          if(d.material==='blocks'){
            const k=3.7+rnd(i)*3;block(c,u,v,k,i%2?h:m,a);
          }else facet(c,u,v,r*(.43+rnd(i)*.25),g,p,a*(.84+.14*rnd(i+9)));
        }
        if(d.material==='stone'||d.material==='wall')line(c,[[x-r*.7,y-1],[x-5,y+4],[x+3,y-3],[x+r*.75,y+2]],d0,2.1,a*.91);
        break;}
      case 'gates':case 'clones':case 'fists':case 'piano':case 'pan':case 'mortar':case 'rubber':case 'stretch':{
        const n=d.material==='gates'?8:d.material==='clones'||d.material==='pan'?3:d.material==='fists'?6:2;
        const vertical=d.material==='piano'||d.material==='mortar';
        for(let i=0;i<n;i++){
          const g=(i-(n-1)/2)*.44+(vertical?-pi*.5:d.material==='stretch'?.12:pi),[u,v]=pc(x,y,r*(.41+i%3*.12+t*.37),g);
          const rr=r*(.38+i%3*.065);
          from(c,u,v,g,()=>{
            line(c,curve(13,f=>[rr*Math.sin((f-.5)*pi),rr*Math.cos((f-.5)*pi)*.61]),i%2?m:d0,2.4,a);
            line(c,[[rr*.22,0],[rr*.74,-1.4],[rr*1.22,-.27]],h,.91,a*.89);
          });
        }
        if(vertical)line(c,[[x-r*.84,y+r*.23],[x-r*.24,y+r*.19],[x,y+r*.41],[x+r*.35,y+r*.22],[x+r*.89,y+r*.23]],h,1.7,a);
        break;}
      case 'blast':case 'lightning':case 'beat': {
        const n=d.material==='lightning'?6:d.material==='beat'?3:8;
        for(let i=0;i<n;i++){
          const g=i*tau/n+rnd(i+8)*.3,[u,v]=pc(x,y,r*(.65+rnd(i+3)*.55),g);
          const back=pc(x,y,r*.39,g+.23);
          line(c,[[x,y],back,[u,v]],m,2.3,a);
          line(c,[back,[u,v]],h,1,a);
        }
        if(d.material==='beat')txt(c,'BEAT',x-r*.75,y-r*.65-t*4,h,7.3,a);
        else star(c,x,y,r*.38,h,a*.91,d.material==='blast'?6:4,t);
        break;}
      case 'paint':case 'portal':case 'wing':case 'water': {
        const n=d.material==='water'?6:4;
        for(let i=0;i<n;i++){
          const k=i%2?m:h, rr=r*(.61+i*.11), sign=i%2?1:-1;
          const pts=curve(17,f=>[x+sign*(f*2-1)*rr,y+(i-(n-1)/2)*2.1+Math.sin(f*pi*1.6+t*7+i*.47)*rr*.28]);
          line(c,pts,k,1.1+i%3*.5,a*(.67+i*.04));
        }
        if(d.material==='portal'){
          rim(c,x-r*.53,y,r*.38,m,1.7,a,1.4,t);rim(c,x+r*.53,y,r*.38,h,1.7,a,1.4,-t);
        }break;}
      case 'save': case 'placard': case 'prism': {
        if(d.material==='save'){
          star(c,x,y,r*.75,h,a,4,t*.22);star(c,x,y,r*.32,m,a,4,t*.22);
        }else if(d.material==='placard'){
          from(c,x,y-r*.57,-.08,()=>{box(c,-r*.64,-5,r*1.28,10,d0,a);box(c,-r*.60,-4,r*1.20,8,h,a);txt(c,'…',-2,2,d0,7,a);});
        }else for(let i=0;i<4;i++)facet(c,x,y,r,i*pi*.5+.75,p,a,.5);
        break;}
      default:layeredWrap(c,x,y,r,t,p,a,d.material);
    }
  }
  // Material recovery follows confirmed contact; each family has its own motion.
  function residue(c,d,x,y,t,a){
    if(t<0||t>d.aftermath||a<=.005)return;
    const [dark,mid,hot]=palettes[d.material],r=d.radius,u=clamp(t/d.aftermath);
    switch(d.finish){
      case 'heat':
        for(let i=0;i<5;i++){const z=(t*.82+rnd(i+4))%1,px=x+(i-2)*r*.27,py=y-z*(r+12);
          disk(c,px+Math.sin(i+t*3)*z*5,py,1.1+2*z,dark,a*(1-z)*.52,.72);
          line(c,[[px,py],[px+Math.sin(t*7+i)*3,py-4-z*5]],i%2?mid:hot,.95,a*(1-z));}break;
      case 'edge':
        for(let i=0;i<3;i++)from(c,x+(i-1)*3,y+i*2,(i-1)*.62+.31,()=>{line(c,[[-r*.48,1],[-r*.08,-1],[r*.43,0]],dark,2.8,a*.81);line(c,[[-r*.38,0],[r*.26,-.5]],hot,.7,a*.62);});break;
      case 'fracture':case 'debris':case 'metal':
        for(let i=0;i<7;i++){const g=i*2.3999,px=x+Math.cos(g)*r*(.45+u),py=Math.min(0,y+Math.sin(g)*r*.56+u*u*r*1.8);facet(c,px,py,(2.5+5*rnd(i))*(1-u*.55),g+t*.4,[dark,mid,hot],a*.85);}break;
      case 'arc':
        for(let i=0;i<3;i++){const g=i*tau/3+t*.8,rr=r*(.55+.25*Math.sin(t*7+i));const p0=curve(7,v=>pc(x,y,rr*v,g+Math.sin(v*16+i+t*9)*.24));line(c,p0,mid,2.1,a*.52);line(c,p0,hot,.7,a*.85);}break;
      case 'water':
        // Clear rivulets flow downward, collect into droplets and splash near the feet.
        for(let i=0;i<5;i++){const z=(t*.68+i*.19)%1,px=x+(i-2)*r*.28,py=min(0,y+z*(r+22));
          const path=curve(9,v=>[px+Math.sin(v*pi*2+i)*2,lerp(y,py,v)]);
          line(c,path,dark,2.7,a*.49);line(c,path,hot,.85,a*(1-z*.65));
          disk(c,px,py,1.6,mid,a*(1-z*.45),1.6);
        }break;
      case 'wind':
        for(let i=0;i<3;i++){const z=(t*.54+i/3)%1;line(c,curve(14,v=>[x+(v-.5)*r*(1.2+z),y+z*r*.64+Math.sin(v*tau+i)*r*.17]),i%2?mid:hot,1.4,a*(1-z)*.77);}break;
      case 'elastic':case 'thread':
        for(let i=0;i<3;i++)line(c,curve(14,v=>[x+(v-.5)*r*1.6,y+(i-1)*4+Math.sin(v*tau*2-t*8)*r*.17*(1-u)]),i%2?mid:hot,1.2,a*.73);break;
      case 'ink':
        for(let i=0;i<6;i++)disk(c,x+(rnd(i)-.5)*r*1.6,y+(rnd(i+6)-.5)*r*.7,1+rnd(i)*3,dark,a*(1-u),.45);break;
      case 'frost':
        for(let i=0;i<6;i++){const g=i*tau/6,[px,py]=pc(x,y,r*.62,g);facet(c,px,py,(4+3*rnd(i))*(1-u*.65),g,[dark,mid,hot],a);
          const z=(t*.42+i*.16)%1;disk(c,px,min(0,py+z*18),.8+z*.8,hot,a*(1-z),1.8);
        }break;
      case 'restore':case 'seal':case 'clock':case 'aperture':case 'beat':
        for(let i=0;i<3;i++){const z=(t*.65+i/3)%1;rim(c,x,y,r*(.48+z*.73),i%2?mid:hot,.85,a*(1-z)*.68,d.finish==='aperture'?1.35:.63,t*.3);}break;
      default:
        for(let i=0;i<4;i++){const z=(t*.9+i*.21)%1,g=i*pi*.5;line(c,[pc(x,y,r*z,g-.22),pc(x,y,r*(z+.45),g),pc(x,y,r*z,g+.22)],i%2?mid:hot,1.4,a*(1-z));}
    }
  }
  // One cast animation, independent live material layers for each confirmed body.
  // Individual contact signatures: material geometry, not an extra generic explosion.
  // Local coordinates follow the confirmed point; these do not apply additional damage.
  function drawDetail(c,key,x,y,t,r){
    if(!data[key]||t<0||t>=1.45)return false;
    const u=clamp(t/1.45),a=(1-u)*clamp(t*18+.18),s=r/20,[d,m,h]=palettes[data[key].material];
    const L=(v,k=h,w=1,alpha=1)=>line(c,v.map(([px,py])=>[x+px*s,y+py*s]),k,w,a*alpha);
    const P=(v,k=m,alpha=1)=>shape(c,v.map(([px,py])=>[x+px*s,y+py*s]),k,a*alpha);
    const D=(px,py,r0,k=m,alpha=1,sy=1)=>disk(c,x+px*s,y+py*s,r0*s,k,a*alpha,sy);
    const Q=(px,py,r0,g)=>facet(c,x+px*s,y+py*s,r0*s,g,[d,m,h],a);
    const B=(px,py,w,h0,k=m)=>box(c,x+px*s,y+py*s,w*s,h0*s,k,a);
    const drift=12*u,drop=24*u*u;
    c.save();c.lineCap='round';c.lineJoin='round';
    switch(key){
      case 'meteor_palm': // Collimated beam heat ribbons.
        for(let i=0;i<5;i++){const yy=(i-2)*4;L([[-25-drift,yy],[-7,yy*.55],[6+drift,yy*.25]],m,2,.65);L([[-18,yy*.55],[8+drift,yy*.18]],h,.8);}break;
      case 'eight_gates': // Alternating compressed air strikes.
        for(let i=0;i<4;i++){const v=i*5+drift,yy=(i%2?1:-1)*(4+v*.24);L([[-v,yy],[-v+5,0],[-v, -yy]],i%2?m:h,2.1);}break;
      case 'folding_sky': // Inward-folded planes with displaced edges.
        for(let i=0;i<3;i++){const g=i*tau/3;const v=[pc(0,0,8+drift,g),pc(0,0,22-drift*.7,g+.38),pc(0,0,12,g+1.2)];P(v,d,.6);L(v,h,1.2);}break;
      case 'shadow_relay': // Three dissipating clone strike silhouettes.
        for(let i=0;i<3;i++){const dx=(i-1)*(10+drift),dy=-5-i*3;D(dx,dy-5,2.8,h,.7);L([[dx,dy],[dx-3,dy+8],[dx-8,dy+11]],m,2);L([[dx,dy+1],[dx+6,dy+3]],h,1.2);}break;
      case 'ember_forms': // Tiger-claw flame tongues.
        for(let i=0;i<3;i++){const xx=(i-1)*7;P([[xx-4,9],[xx+2,-5-drift],[xx+5,-10-drift],[xx+7,1],[xx+2,10]],m);L([[xx,7],[xx+3,-3-drift]],h,1.2);}break;
      case 'panel_break': // Crossed dark crescents.
        for(const k of [-1,1]){P([[-19,-k*9],[0,-k*2],[22,k*9],[3,k*2]],d,.9);L([[-19,-k*9],[0,-k*2],[22,k*9]],h,1.15);}break;
      case 'roulette_mark': // Coin-shaped fuse ejects hot chips.
        D(0,0,7+drift*.15,d,1,.48);L([[-5,-2],[5,-2],[3,2],[-4,2]],h,1);for(let i=0;i<5;i++){const [px,py]=pc(0,0,8+drift,i*tau/5);Q(px,py+drop*.25,3,i);}break;
      case 'transmute_grid': // Closing masonry teeth.
        for(let i=0;i<4;i++){const xx=(i-1.5)*8;P([[xx-4,-16],[xx+3,-16],[xx+4,-5+u*4],[xx-3,-3+u*4]],m);L([[xx-4,-16],[xx+4,-5+u*4]],h);P([[xx-4,15],[xx+4,15],[xx+2,6],[xx-3,3]],d);}break;
      case 'orbit_fist': // Repeated knuckle-pad impressions.
        for(let i=0;i<4;i++){const g=-.8+i*.52,px=8*Math.cos(g)+drift,py=12*Math.sin(g);D(px,py,4.4,m,.7,.75);L([[px-2,py-2],[px+2,py-2]],h,1);}break;
      case 'silent_decree': // Mouth-like closing command bars, no wound.
        for(let i=0;i<3;i++){const xx=(i-1)*7;L([[xx-3,-9],[xx,0],[xx+3,-9]],h,1.4);L([[xx-3,9],[xx,0],[xx+3,9]],m,1.4);}break;
      case 'force_brake': // Sheared rectangular stasis planes.
        for(let i=0;i<3;i++){const xx=(i-1)*11;L([[xx-6,-13],[xx+3,-16],[xx+7,12],[xx-2,15],[xx-6,-13]],i%2?h:m,1.1);}break;
      case 'mirror_hall': // Reversed specular shards.
        for(let i=0;i<5;i++){const g=i*tau/5;const [xx,yy]=pc(0,0,9+drift,g);Q(xx,yy,8,g+pi);L([[xx-3,yy-5],[xx+3,yy+4]],h,.7);}break;
      case 'kaiju_crown': // Axial blue heat wake and incandescent plates.
        for(let i=0;i<3;i++){const yy=(i-1)*8;P([[-27-drift,yy-3],[-4,yy*.4],[15+drift,yy*.25],[-4,yy+2]],m,.72);L([[-22,yy],[16+drift,yy*.25]],h,1.4);}break;
      case 'wizard_return': // Connected spell knots.
        L([[-23,-6],[-12,3],[-3,-4],[6,4],[16,-3]],m,2.3);for(let i=0;i<4;i++){D(i*9-12,Math.sin(i*2)*4,2.5+u,h,.85);}break;
      case 'inversion_lane': // Backward-travelling trace fragments.
        for(let i=0;i<4;i++){const xx=17-i*9-drift;L([[xx+6,-2],[xx,0],[xx+6,2]],h,1.25);D(xx,0,1.3,d);}break;
      case 'painted_tunnel': // Torn painted edge, not a wound decal.
        for(let i=0;i<5;i++){const xx=(i-2)*7;P([[xx-3,-9],[xx+2,-8],[xx+4,8+drop],[xx,5+drop]],d,.8);L([[xx-3,-9],[xx,5+drop]],m,1.1);}break;
      case 'rubber_receipt': // Coiled elastic folds returning to rest.
        for(let i=0;i<3;i++)L(curve(13,v=>[(v-.5)*35,(i-1)*5+Math.sin(v*tau*2-t*9)*(6-4*u)]),i%2?m:h,1.7);break;
      case 'pocket_piano': // Falling ivory keys and cabinet chips.
        for(let i=0;i<5;i++){const xx=(i-2)*5;B(xx,-7+drop+i%2*4,3,8,i%2?d:h);Q(xx+4,8+drop,3,i*.9);}break;
      case 'kitchen_comet': // Metallic pan-edge recoil.
        for(let i=0;i<3;i++){const rr=7+i*5+drift;L(curve(12,v=>[Math.cos(v*pi*1.2-.5)*rr,Math.sin(v*pi*1.2-.5)*rr*.56]),i%2?m:h,1.5);}break;
      case 'comic_mute': // Comic pause placard fragments, no trauma cue.
        P([[-13,-11],[13,-11],[13,4],[-13,4]],h,.8);L([[-9,-6],[9,-6]],d,1.6);B(-5,-3,2,4,d);B(3,-3,2,4,d);break;
      case 'portal_pinch': // Two offset aperture edges.
        for(let i=0;i<2;i++){const xx=(i?1:-1)*(9+drift);L(curve(18,v=>[xx+Math.cos(v*tau)*4,Math.sin(v*tau)*14]),i?h:m,2);}break;
      case 'savepoint': // Restorative four-point glints.
        for(let i=0;i<4;i++){const g=i*pi*.5,xx=Math.cos(g)*(7+drift),yy=Math.sin(g)*(7+drift);P([[xx,yy-5],[xx+2,yy],[xx,yy+5],[xx-2,yy]],h,.9);}break;
      case 'rail_dash': // Armor speed fins.
        for(let i=0;i<4;i++){const yy=(i-1.5)*5;P([[-21-drift,yy-2],[8+drift,yy],[0,yy+3]],m,.8);L([[-15,yy],[8+drift,yy]],h,.8);}break;
      case 'hex_notes': // Syncopated musical-note stems.
        for(let i=0;i<3;i++){const xx=(i-1)*10,yy=-i*4;D(xx,yy+5,3,m,.9,.68);L([[xx+2,yy+5],[xx+2,yy-8],[xx+8,yy-5]],h,1.4);}break;
      case 'pixel_stack': // Pixel rows break apart.
        for(let i=0;i<7;i++){const xx=(i%4-1.5)*6+(i%2?drift:-drift),yy=Math.floor(i/4)*6+drop;B(xx,yy,5,5,m);B(xx,yy,5,1,h);}break;
      case 'redline_vault': // Speed-force zigzag return streaks.
        for(let i=0;i<3;i++){const yy=(i-1)*7;L([[-23-drift,yy],[-6,yy-3],[0,yy+4],[8,yy-3],[20,yy]],i%2?m:h,1.6);}break;
      case 'prism_construct': // Hard-light cage corners.
        for(let i=0;i<4;i++){const g=i*pi*.5,rr=12+drift,pt=pc(0,0,rr,g);L([pc(0,0,rr,g-.4),pt,pc(0,0,rr,g+.4)],h,2);P([pt,pc(0,0,rr-5,g-.25),pc(0,0,rr-5,g+.25)],m,.5);}break;
      case 'magnet_yoke': // Polar metal clamp jaws.
        for(const k of [-1,1]){P([[k*15,-10],[k*7,-8],[k*5,9],[k*14,12]],d);L([[k*15,-10],[k*7,-8],[k*5,9]],h,2);for(let i=0;i<3;i++)D(k*11,i*5-5,1.2,m);}break;
      case 'elastic_rebound': // Two snapping tension cords.
        for(const k of [-1,1])L(curve(18,v=>[k*(5+v*(21+drift)),Math.sin(v*tau*1.5-t*8)*5*(1-u)]),h,2);break;
      case 'thunder_caption': // Jagged magic lightning branches.
        for(let i=0;i<5;i++){const g=i*tau/5;L([pc(0,0,3,g),pc(0,0,9,g+.25),pc(0,0,14,g-.15),pc(0,0,20+drift,g)],i%2?m:h,1.6);}break;
      case 'ornithopter_wake': // Paired directional pressure foils.
        for(const k of [-1,1]){L(curve(18,v=>[(v-.5)*44,k*(5+Math.sin(v*pi)*9+drift*.4)]),m,2);L(curve(18,v=>[(v-.5)*38,k*(9+Math.sin(v*pi)*7+drift*.4)]),h,.8);}break;
      case 'borrowed_name': // Fixed inscribed name strokes.
        for(let i=0;i<4;i++){const xx=(i-1.5)*7;L([[xx-2,5],[xx-2,-5],[xx+2,-1],[xx+2,5],[xx-2,2]],h,1.1);}break;
      case 'clockwork_hour': // Receding gear teeth and a reverse hand.
        for(let i=0;i<8;i++){const g=i*tau/8-t*2;L([pc(0,0,11,g),pc(0,0,15,g),pc(0,0,15,g+.18)],m,1.8);}L([[0,0],pc(0,0,10,-t*5)],h,1.5);break;
      case 'farshore_gate': // Stone doorway edges displaced sideways.
        for(const k of [-1,1]){const xx=k*(12+drift);P([[xx-3,-15],[xx+3,-15],[xx+3,15],[xx-3,15]],d);for(let i=0;i<4;i++)L([[xx-3,i*7-12],[xx+3,i*7-12]],h,.9);}break;
      case 'paper_constellation': // Folded paper darts with visible creases.
        for(let i=0;i<5;i++){const g=i*tau/5;const [xx,yy]=pc(0,0,9+drift,g);const v=[[xx-5,yy-3],[xx+6,yy],[xx-4,yy+4]];P(v,h,.86);L([[xx-2,yy],[xx+6,yy]],d,.8);}break;
      case 'foxfire_parade': // Floating split blue flame tips.
        for(let i=0;i<4;i++){const xx=(i-1.5)*7,yy=-drift-i%2*3;P([[xx-3,yy+7],[xx-4,yy],[xx,yy-8],[xx+4,yy-1],[xx+2,yy+7]],m);P([[xx,yy+4],[xx,yy-4],[xx+2,yy+1]],h);}break;
      case 'moon_rabbit': // Pestle impact and lunar dust.
        P([[-8,-16],[7,-16],[9,1],[-10,1]],d);L([[-7,1],[8,1]],h,2.2);for(let i=0;i<5;i++)D((i-2)*(5+drift*.5),4+drop*.4,1.6,m,.8);break;
      case 'bell_of_tides': // Curved water sheet and downward rivulets.
        for(let i=0;i<3;i++)L(curve(18,v=>[(v-.5)*44,Math.sin(v*pi)*8+i*4+drop*.5]),i%2?m:h,2);for(let i=0;i<4;i++)D((i-1.5)*8,9+drop,1.6,h,.8,1.7);break;
      case 'bargain_thread': // Crossing golden braid.
        for(let i=0;i<3;i++)L(curve(18,v=>[(v-.5)*36,Math.sin(v*tau*2+i*tau/3+t*3)*5]),i%2?m:h,1.3);break;
      case 'glass_dragon': // Fan of ice needles growing out of frost.
        for(let i=0;i<6;i++){const g=-1.15+i*.46;const [xx,yy]=pc(0,0,7+drift,g);Q(xx,yy,6+u*5,g);L([[0,0],[xx,yy]],h,.75);}break;
      default:c.restore();return false;
    }
    c.restore();return true;
  }
  const aftermathPaths=Object.freeze({"meteor_palm":["rise",[[[-17,1],[-7,-2],[8,-3],[15,-7]],[[-13,7],[-4,4],[5,2],[12,-1]]]],"eight_gates":["spread",[[[-12,7],[-6,0],[-12,-7]],[[0,10],[6,0],[0,-10]],[[9,6],[15,0],[9,-6]]]],"folding_sky":["collapse",[[[-15,-9],[-4,-5],[0,0],[-10,11]],[[14,-11],[3,-4],[0,0],[12,10]]]],"shadow_relay":["rise",[[[-13,8],[-9,0],[-12,-7]],[[0,9],[3,-1],[0,-10]],[[11,9],[15,1],[12,-5]]]],"ember_forms":["rise",[[[-13,10],[-9,-2],[-3,-13],[-5,0]],[[0,8],[5,-8],[9,-12],[7,2]],[[9,9],[15,-3],[15,-9]]]],"panel_break":["spread",[[[-14,-9],[-6,-4],[5,4],[13,9]],[[-12,10],[-3,5],[5,-6],[15,-12]]]],"roulette_mark":["fall",[[[-10,-3],[-5,-8],[4,-7],[9,-2],[4,3],[-5,3],[-10,-3]],[[-13,7],[-17,11]],[[10,5],[15,10]]]],"transmute_grid":["fall",[[[-15,-8],[-6,-8],[-4,0],[-13,2],[-15,-8]],[[5,-7],[15,-4],[11,5],[3,3],[5,-7]],[[-5,7],[0,10],[6,6]]]],"orbit_fist":["spread",[[[-15,-5],[-11,-9],[-5,-8],[-3,-3]],[[-9,8],[-4,3],[2,5],[3,10]],[[5,-7],[11,-10],[15,-4]]]],"silent_decree":["collapse",[[[-11,-9],[-7,-4],[-3,-9]],[[3,-9],[7,-4],[11,-9]],[[-9,4],[-3,8],[3,8],[9,4]]]],"force_brake":["spread",[[[-12,-12],[-4,-8],[-4,8],[-12,12]],[[12,-12],[4,-8],[4,8],[12,12]],[[0,-5],[0,5]]]],"mirror_hall":["fall",[[[-14,-12],[-5,-7],[-11,3],[-14,-12]],[[2,-5],[13,-11],[9,5],[2,-5]],[[0,6],[8,11],[-2,13],[0,6]]]],"kaiju_crown":["rise",[[[-18,4],[-12,0],[-3,-1],[5,-3],[16,-4]],[[-14,10],[-7,5],[8,1]],[[2,-6],[8,-12],[13,-9]]]],"wizard_return":["wave",[[[-15,1],[-9,-6],[-3,3],[3,-3],[10,5],[15,-2]],[[-7,-8],[-3,-11],[1,-8]],[[5,8],[9,11],[13,8]]]],"inversion_lane":["back",[[[14,-2],[7,0],[14,3]],[[4,-2],[-3,0],[4,3]],[[-6,-2],[-13,0],[-6,3]]]],"painted_tunnel":["fall",[[[-12,-10],[-12,9],[-5,12]],[[12,-10],[12,9],[5,12]],[[-5,-12],[4,-12]]]],"rubber_receipt":["wave",[[[-16,0],[-11,-5],[-6,5],[-1,-5],[4,5],[9,-5],[15,0]],[[-13,8],[-8,3],[-3,8]]]],"pocket_piano":["fall",[[[-12,-8],[-7,-8],[-7,5],[-12,5],[-12,-8]],[[-3,-6],[1,-6],[1,7],[-3,7],[-3,-6]],[[6,-9],[11,-9],[11,4],[6,4],[6,-9]]]],"kitchen_comet":["spin",[[[-14,0],[-8,-8],[2,-9],[10,-2],[7,6],[-5,8],[-14,0]],[[10,-2],[17,-4]]]],"comic_mute":["collapse",[[[-13,-7],[13,-7],[13,6],[-13,6],[-13,-7]],[[-4,-3],[-4,2]],[[4,-3],[4,2]]]],"portal_pinch":["spread",[[[-11,-12],[-16,-6],[-16,6],[-11,12]],[[11,-12],[16,-6],[16,6],[11,12]]]],"savepoint":["rise",[[[0,-11],[2,-2],[10,0],[2,2],[0,11],[-2,2],[-10,0],[-2,-2],[0,-11]],[[-15,-8],[-12,-8]],[[12,7],[15,7]]]],"rail_dash":["back",[[[-16,-6],[-3,-6],[7,-2]],[[-15,0],[-2,0],[12,1]],[[-13,7],[-4,7],[5,3]]]],"hex_notes":["rise",[[[-12,4],[-7,4],[-7,-9],[-2,-6]],[[1,6],[6,6],[6,-7],[11,-4]],[[12,-2],[15,-5]]]],"pixel_stack":["fall",[[[-12,-8],[-5,-8],[-5,-1],[-12,-1],[-12,-8]],[[0,-1],[7,-1],[7,6],[0,6],[0,-1]],[[8,-10],[13,-10],[13,-5],[8,-5],[8,-10]]]],"redline_vault":["back",[[[-17,-6],[-6,-6],[-2,-12],[3,1],[12,-4]],[[-13,6],[-2,6],[4,2],[15,8]]]],"prism_construct":["spread",[[[-13,5],[-13,-12],[-4,-12]],[[13,-5],[13,12],[4,12]],[[-7,11],[-13,11]],[[7,-11],[13,-11]]]],"magnet_yoke":["fall",[[[-14,-8],[-6,-8],[-6,6],[-14,6]],[[14,-8],[6,-8],[6,6],[14,6]],[[-3,-3],[3,-3]]]],"elastic_rebound":["wave",[[[-16,-2],[-11,-7],[-5,0],[0,-5],[5,0],[11,-7],[16,-2]],[[-13,5],[-5,8],[4,4],[13,5]]]],"thunder_caption":["rise",[[[-11,5],[-7,-4],[-2,0],[2,-13]],[[2,9],[6,1],[3,-2],[12,-10]],[[8,5],[15,0]]]],"ornithopter_wake":["spread",[[[-18,2],[-9,-3],[0,-5],[9,-3],[18,2]],[[-14,8],[-7,5],[0,4],[7,5],[14,8]]]],"borrowed_name":["collapse",[[[-12,5],[-12,-6],[-6,-2],[-6,5]],[[0,-6],[4,0],[0,6],[-4,0],[0,-6]],[[7,6],[12,-6],[15,4]]]],"clockwork_hour":["spin",[[[-9,-9],[-2,-12],[7,-10],[12,-3],[9,7],[0,11],[-10,5],[-9,-9]],[[0,0],[0,-7]],[[0,0],[-5,2]]]],"farshore_gate":["spread",[[[-14,-12],[-8,-12],[-8,12],[-14,12]],[[14,-12],[8,-12],[8,12],[14,12]],[[-4,8],[4,8]]]],"paper_constellation":["fall",[[[-14,-7],[-4,-2],[-14,1],[-11,-3],[-14,-7]],[[2,-12],[13,-7],[4,-3],[6,-7],[2,-12]],[[0,4],[9,11],[-3,10],[0,4]]]],"foxfire_parade":["rise",[[[-11,8],[-15,0],[-7,-11],[-3,-1],[-7,7]],[[2,7],[0,-1],[7,-12],[13,-2],[9,7]]]],"moon_rabbit":["fall",[[[-12,1],[-7,8],[7,8],[12,1]],[[-6,-12],[6,-12],[8,-1],[-8,-1],[-6,-12]]]],"bell_of_tides":["fall",[[[-17,-5],[-10,-8],[0,-4],[8,-7],[17,-3]],[[-12,1],[-12,8]],[[-2,1],[-2,12]],[[9,0],[9,7]]]],"bargain_thread":["wave",[[[-16,-4],[-10,3],[-4,-4],[2,3],[8,-4],[14,3]],[[-16,3],[-10,-4],[-4,3],[2,-4],[8,3],[14,-4]]]],"glass_dragon":["fall",[[[-10,-8],[-2,4],[-14,1],[-10,-8]],[[0,-13],[6,4],[0,0],[-4,4],[0,-13]],[[11,-7],[15,1],[5,5],[11,-7]]]]});
  // Hand-authored late-stage silhouettes, transformed without any gameplay writes.
  function drawAftermath(c,key,point,age,lite=false){
    const entry=aftermathPaths[key];if(!entry||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||!Number.isFinite(age))return false;
    const [motion,paths]=entry,life=data[key].aftermath;
    if(age<0||age>=life)return false;
    const u=age/life,a=(1-u)*Math.min(1,.25+age*8),r=data[key].radius/19;
    const colors=palettes[data[key].material].slice(1);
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
      line(c,pts,colors[0],1.8,a*.48);line(c,pts,colors[1],.75,a*.86);
    }
    c.restore();return true;
  }

  // Larger, separately authored material aftermath. Each silhouette is driven by a
  // confirmed target's live position; no global overlay or new damage is created here.
  function drawSourceResidue(c,key,point,age,lite=false){
    const d=data[key];if(!d||!point||![point.x,point.y,age].every(Number.isFinite)||age<0||age>=d.duration+d.aftermath)return false;
    const {x,y}=point,active=d.duration>0&&age<d.duration;
    const t=active?age:age-d.duration,u=active?clamp(age/d.duration):clamp(t/d.aftermath);
    const a=active?.72*clamp((d.duration-age)*3)*clamp(age*5+.25):.83*(1-u)*clamp(t*7+.25);
    const [dark,mid,hot]=palettes[d.material],n=lite?3:5,s=1+u*.32;
    const L=(v,k=hot,w=2,alpha=1)=>line(c,v.map(([X,Y])=>[x+X,y+Y]),k,w,a*alpha);
    const P=(v,k=mid,alpha=1)=>shape(c,v.map(([X,Y])=>[x+X,y+Y]),k,a*alpha);
    const D=(X,Y,r,k=mid,alpha=1,sy=1)=>disk(c,x+X,y+Y,r,k,a*alpha,sy);
    const R=(X,Y,r,k=hot,w=2,alpha=1,sy=1,g=0)=>rim(c,x+X,y+Y,r,k,w,a*alpha,sy,g);
    const Q=(X,Y,r,g)=>facet(c,x+X,y+Y,r,g,[dark,mid,hot],a);
    c.save();c.lineJoin='round';c.lineCap='round';
    try{
      switch(key){
        case 'meteor_palm':
          for(let j=0;j<n;j++){const yy=(j-(n-1)/2)*8;P([[-55*s,yy],[-21,yy-5],[35*u,yy*.35],[8,yy+3]],j%2?mid:dark,.62);L([[-43*s,yy],[-13,yy*.5],[24*u,yy*.2]],hot,1.7);}break;
        case 'eight_gates':
          for(let j=0;j<n;j++){const g=(j%2?1:-1),h=(j-2)*17;L(curve(12,v=>[g*(18+v*26),h-37*v+4*Math.sin(v*8+t*12)]),mid,5,.66);L([[g*8,h],[g*20,h-8],[g*33,h+5]],hot,2);}break;
        case 'folding_sky':
          for(const g of [-1,1]){const xx=g*38*(1-u*.65);P([[xx,-33],[g*11,-17],[g*3,22],[xx,34]],mid,.36);L([[xx,-33],[g*11,-17],[g*3,22],[xx,34]],hot,2);L([[xx,-33],[g*3,22]],dark,2);}break;
        case 'shadow_relay':
          for(let j=-1;j<=1;j++){const xx=j*(22+24*u),yy=-4-14*u;D(xx,yy-12,6,hot,.65);L([[xx,yy-5],[xx,yy+11],[xx-9,yy+23]],mid,5);L([[xx-12,yy+4],[xx,yy],[xx+11,yy-6]],hot,2);D(xx+j*8,yy+16,8,dark,.45,.6);}break;
        case 'ember_forms':
          for(let j=0;j<n;j++){const xx=(j-(n-1)/2)*10;P([[xx-7,13],[xx+4,-6],[xx+13,-39*(1-u)],[xx+8,4],[xx+4,17]],mid,.9);L([[xx,12],[xx+5,-4],[xx+13,-39*(1-u)]],hot,2);}break;
        case 'panel_break':
          for(const g of [-1,1]){const arc=curve(20,v=>[-42+84*v,g*(20-40*v)+16*Math.sin(v*pi)]);L(arc,dark,9);L(arc,mid,3);L(arc,hot,1,.76);}break;
        case 'roulette_mark':
          D(0,0,10*(1-u)+2,dark,1,.67);R(0,0,14+u*8,hot,2,1,.65);for(let j=0;j<n;j++){const g=j*tau/n;Q(...pc(0,0,15+41*u,g),5,g);L([pc(0,0,19+30*u,g),pc(0,0,29+40*u,g)],mid,2);}break;
        case 'transmute_grid':
          for(const g of [-1,1]){const xx=g*(active?23-8*u:26+14*u);P([[xx-9,-32],[xx+9,-27],[xx+12,27],[xx-12,27]],dark,.9);for(let j=0;j<n;j++)L([[xx-10,-27+j*13],[xx+8,-24+j*13]],hot,1.7);L([[xx-9,-32],[xx-12,27]],mid,4);}break;
        case 'orbit_fist':
          for(let j=0;j<n;j++){const g=j*tau/n+t*2;const [xx,yy]=pc(0,0,28+u*17,g);fist(c,x+xx,y+yy,8,mid,a*.78,Math.cos(g)>0?-1:1);L([[xx*1.4,yy*1.4],[xx,yy]],hot,2);}break;
        case 'silent_decree':
          // Concentric audio wavefronts narrow into angular command bars, not a physical cage.
          for(const g of [-1,1])for(let j=0;j<3;j++){const xx=g*(24+j*9);L(curve(10,v=>[xx+g*6*Math.sin(v*pi),-22+44*v]),j===0?hot:mid,j===0?3:1.3);}
          L([[-12,-11],[-5,-5],[-5,5],[-12,11]],hot,2);L([[12,-11],[5,-5],[5,5],[12,11]],hot,2);break;
        case 'force_brake':
          for(const g of [-1,1]){const xx=g*27;P([[xx,-35],[xx*.35,-17],[xx*.35,18],[xx,35]],mid,.24);L([[xx,-35],[xx*.35,-17],[xx*.35,18],[xx,35]],hot,2.8);L([[xx,-24],[xx,24]],mid,1.4);}break;
        case 'mirror_hall':
          for(let j=0;j<n;j++){const g=j*tau/n,pts=[pc(0,0,9,g),pc(0,0,39+14*u,g+.2),pc(0,0,27,g+.68)];P(pts,mid,.42);L([...pts,pts[0]],hot,1.8);L([pts[0],pts[2]],dark,2);}break;
        case 'kaiju_crown':
          for(let j=0;j<n;j++){const xx=(j-2)*8;L(curve(15,v=>[xx+v*27,13-v*(56+12*j)+6*Math.sin(v*9+t*12)]),mid,5,.65);L([[xx,12],[xx+9,-11]],hot,2);}break;
        case 'wizard_return':
          for(const g of [-1,1]){L(curve(22,v=>[g*48*v,19*Math.sin(v*tau*2-t*6)*(1-v)]),g>0?gold:rose,3);L(curve(14,v=>[g*35*v,8*Math.sin(v*tau*2-t*6)]),hot,1.2);}break;
        case 'inversion_lane':
          for(let j=0;j<n;j++){const xx=45-j*16-u*35;L([[xx+13,-7],[xx,0],[xx+13,7]],hot,2);L([[xx+25,0],[xx-13,0]],mid,1.4);}break;
        case 'painted_tunnel':
          D(-24,8,22,dark,.93,1.5);R(-24,8,22,mid,3,.83,1.5);for(let j=0;j<n;j++)D(-20+j*9,18+u*22,2+j%2,dark,.8,.7);L([[-14,12],[17,12],[35,5]],hot,2,.7);break;
        case 'rubber_receipt':
          for(const g of [-1,1]){P(curve(20,v=>[g*(16+19*Math.sin(v*pi)*(1-u)),(v-.5)*65]),mid,.56);L(curve(20,v=>[g*(16+19*Math.sin(v*pi)*(1-u)),(v-.5)*65]),hot,3);}break;
        case 'pocket_piano':
          P([[-30,-22],[30,-22],[23,15],[-23,15]],dark,.65);
          for(let j=0;j<n;j++){const xx=(j-(n-1)/2)*12;P([[xx-5,-10],[xx+5,-10],[xx+4,13],[xx-4,13]],hot,.8);L([[xx,-8],[xx+5,6]],mid,1);}break;
        case 'kitchen_comet':
          for(let j=0;j<n;j++){const g=j*tau/n+u*3;const [xx,yy]=pc(0,0,22+u*18,g);D(xx,yy,9,dark,.8,.64);R(xx,yy,9,hot,1.6,1,.64);L([[xx,yy],[xx+14*Math.cos(g),yy+14*Math.sin(g)]],mid,4);}break;
        case 'comic_mute':
          P([[-29,-27],[29,-27],[29,7],[-29,7]],hot,.85);L([[-29,-27],[29,-27],[29,7],[-29,7],[-29,-27]],dark,2);L([[-13,-17],[13,-17],[-13,-2],[13,-2]],dark,3);L([[0,7],[0,26]],mid,3);break;
        case 'portal_pinch':
          for(const g of [-1,1]){D(g*28,0,15,dark,.9,1.75);R(g*28,0,15,g>0?orange:cyan,3,1,1.75);L(curve(12,v=>[g*(28-19*v),10*Math.sin(v*pi*2+t*6)]),hot,1.5);}break;
        case 'savepoint':
          for(let j=0;j<3;j++){const yy=-37+j*18-12*u;P([[0,yy-9],[5,yy-3],[12,yy],[5,yy+3],[0,yy+9],[-5,yy+3],[-12,yy],[-5,yy-3]],hot,.85);L([[0,yy-9],[0,yy+9]],gold,1);}break;
        case 'rail_dash':
          for(let j=0;j<n;j++){const yy=(j-2)*9;P([[-47,yy-3],[-14,yy-5],[31*u,yy],[-18,yy+4]],mid,.72);L([[-45,yy],[31*u,yy]],hot,1.8);}break;
        case 'hex_notes':
          for(let j=0;j<n;j++){const xx=(j-2)*14,yy=-16+8*Math.sin(t*7+j);D(xx,yy,4,j%2?mid:hot,1,.8);L([[xx+3,yy],[xx+3,yy-18],[xx+12,yy-14]],hot,2);L([[xx-6,yy+15],[xx+7,yy+15]],mid,1.5);}break;
        case 'pixel_stack':
          for(let j=0;j<n;j++){const xx=(j-2)*14,yy=(j%2?1:-1)*10+u*19;P([[xx-7,yy-7],[xx+7,yy-7],[xx+7,yy+7],[xx-7,yy+7]],mid,.85);L([[xx-7,yy+7],[xx-7,yy-7],[xx+7,yy-7]],hot,1.3);}break;
        case 'redline_vault':
          for(let j=0;j<n;j++){const yy=(j-2)*9;L([[-52,yy],[ -21,yy-7],[ -25,yy+7],[24+u*14,yy-2]],mid,3);L([[-42,yy],[ -21,yy-7],[ -25,yy+7],[18,yy-2]],hot,1);}break;
        case 'prism_construct':
          P([[-29,-23],[29,-23],[32,24],[-32,24]],mid,.2);L([[-29,-23],[29,-23],[32,24],[-32,24],[-29,-23]],hot,2.5);
          L([[-29,-23],[-16,-35],[39,-35],[29,-23]],mid,2);L([[39,-35],[43,12],[32,24]],mid,2);break;
        case 'magnet_yoke':
          for(const g of [-1,1]){const xx=g*(active?24-5*u:26+12*u);P([[xx-8,-27],[xx+8,-27],[xx+8,27],[xx-8,27]],dark,.9);L([[xx-6,-25],[xx-6,25]],hot,3);for(let j=0;j<3;j++)D(xx, -17+j*17,2,mid,1);}
          for(let j=0;j<3;j++)L(curve(14,v=>[-29+58*v,(j-1)*12+Math.sin(v*pi)*8]),mid,1.2);break;
        case 'elastic_rebound':
          for(const g of [-1,1]){L(curve(24,v=>[g*(8+54*v*(1-u*.6)),Math.sin(v*tau*2-t*7)*13]),dark,7);L(curve(24,v=>[g*(8+54*v*(1-u*.6)),Math.sin(v*tau*2-t*7)*13]),hot,2);}break;
        case 'thunder_caption':
          for(let j=0;j<n;j++){const xx=(j-2)*9;L([[xx-15,-54],[xx+5,-23],[xx-7,-17],[xx+13,12]],mid,6,.7);L([[xx-15,-54],[xx+5,-23],[xx-7,-17],[xx+13,12]],hot,2);}break;
        case 'ornithopter_wake':
          for(const g of [-1,1])for(let j=0;j<2;j++)L(curve(20,v=>[g*(8+v*66),-12+j*25+Math.sin(v*pi)*32*g]),j?mid:hot,2.7);break;
        case 'borrowed_name':
          R(0,0,27,dark,5);R(0,0,27,hot,1.5);
          for(let j=0;j<6;j++){const g=j*tau/6;L([pc(0,0,19,g-.12),pc(0,0,34,g),pc(0,0,19,g+.12)],mid,2);}
          L([[-8,8],[-8,-8],[0,0],[8,-8],[8,8]],hot,2);break;
        case 'clockwork_hour':
          R(0,0,31,mid,3);R(0,0,24,hot,1.3);
          for(let j=0;j<8;j++){const g=j*tau/8;L([pc(0,0,25,g),pc(0,0,31,g)],hot,2);}
          L([[0,0],pc(0,0,22,-age*1.7)],hot,2.5);L([[0,0],pc(0,0,17,-age*.63)],mid,3);break;
        case 'farshore_gate':
          for(let j=0;j<n;j++){const yy=-28+j*14;P([[-35,yy],[-12,yy],[ -12,yy+10],[-35,yy+10]],mid,.78);L([[-35,yy+10],[-35,yy],[-12,yy]],hot,1.4);}
          L([[-6,-34],[-6,33]],hot,2);D(15,-13,3,hot,1);D(32,7,2,hot,1);break;
        case 'paper_constellation':
          for(let j=0;j<n;j++){const g=j*tau/n+u;const [xx,yy]=pc(0,0,17+u*40,g);P([[xx,yy-10],[xx+12,yy],[xx-8,yy+7],[xx-3,yy]],hot,.9);L([[xx,yy-10],[xx-3,yy],[xx+12,yy]],mid,1.2);}break;
        case 'foxfire_parade':
          for(let j=0;j<n;j++){const xx=(j-2)*13,yy=-7+8*Math.sin(t*3+j);P([[xx-6,yy+5],[xx-7,yy-5],[xx+3,yy-28],[xx+8,yy-2],[xx+3,yy+9]],mid,.88);P([[xx-2,yy+5],[xx+1,yy-8],[xx+4,yy+5]],hot,.9);}break;
        case 'moon_rabbit':
          D(0,-21,18,gold,.8);D(7,-25,17,dark,.95);P([[-23,8],[23,8],[17,22],[-17,22]],mid,.78);L([[-18,9],[18,9],[17,22],[-17,22]],hot,2);break;
        case 'bell_of_tides':
          for(let j=0;j<n;j++){const xx=(j-2)*10;L(curve(16,v=>[xx+6*Math.sin(v*tau+t*2),-20+55*v]),mid,3);D(xx+5*Math.sin(t*3+j),20+u*15,2.5,hot,.9,1.7);}R(0,35,26,hot,1.5,.7,.25);break;
        case 'bargain_thread':
          for(let j=0;j<n;j++){const yy=(j-2)*10;L(curve(22,v=>[-26+52*v,yy+6*Math.sin(v*tau*2+t)]),dark,4);L(curve(22,v=>[-26+52*v,yy+6*Math.sin(v*tau*2+t)]),hot,1.4);}break;
        case 'glass_dragon':
          for(let j=0;j<n;j++){const g=j*tau/n;const [xx,yy]=pc(0,0,17+u*8,g);Q(xx,yy,active?18+u*7:17*(1-u)+2,g);L([[0,0],[xx,yy]],hot,1.5);}break;
      }
    }finally{c.restore();}
    return true;
  }

  function paintContact(c,key,d,hit,pt,t,tHit,lite){
    const elapsed=t-tHit;if(elapsed<0||elapsed>d.duration+d.aftermath)return;
    c.save();c.lineJoin='round';c.lineCap='round';
    drawDetail(c,key,pt.x,pt.y,elapsed,d.radius);
    if(d.duration&&elapsed<d.duration){
      const a=.86*clamp(elapsed*9+.15)*clamp((d.duration-elapsed)*4);
      const release=smooth((elapsed-d.duration+.8)/.8);
      const r=d.radius*(1+(d.material==='thread'||d.material==='metal'||d.material==='stone'?-.14:.13)*release);
      layeredWrap(c,pt.x,pt.y,r,elapsed,palettes[d.material],a,d.material);
      if(release>0){
        const x=pt.x,y=pt.y,k='#e9dcc1',opacity=a*release;
        for(let i=0;i<6;i++){
          const g=i*tau/6,dist=r*(.58+release*.86),[xx,yy]=pc(x,y,dist,g);
          if(d.material==='stone'||d.material==='metal'||d.material==='frost'){
            const py=min(0,yy+release*release*18),sz=2+rnd(i)*3;
            shape(c,[[xx-sz,py],[xx,py-sz],[xx+sz,py+sz*.5]],k,opacity);
          }else if(d.material==='thread'){
            line(c,[[xx-4,yy-2],[xx,yy],[xx+5,yy+Math.sin(g)*6]],k,1.1,opacity);
          }else if(d.material==='brass'){
            line(c,[[xx,yy],[xx+Math.cos(g)*5,yy+Math.sin(g)*5]],k,1.6,opacity);
          }else{
            const end=pc(x,y,dist+3+release*8,g+.12);
            line(c,[[xx,yy],end],k,.85,opacity);
          }
        }
      }
    }else{
      const after=elapsed-d.duration;
      if(key==='force_brake'&&after<.52){
        const u=clamp(after/.52);
        for(let i=0;i<3;i++)line(c,curve(13,p=>[pt.x+u*p*52,pt.y+(i-1)*6+p*5*Math.sin(p*pi)]),i===1?pale:blue,2.3-i*.6,1-u);
      }
      if(!d.duration&&after<.96)contactArt(c,d,pt.x,pt.y,after,clamp((.96-after)*3.5));
      if(!lite||after<.75)residue(c,d,pt.x,pt.y,after,.75*clamp(1-after/d.aftermath));
      drawAftermath(c,key,pt,after,lite);
    }
    drawSourceResidue(c,key,pt,elapsed,lite);
    c.restore();
  }
  const beatTimes={};
  for(const [key,profile] of Object.entries(nativeProfiles)){
    if(!profile.beats)continue;
    const times=[0];
    for(const dt of profile.beats)times.push(times[times.length-1]+dt);
    beatTimes[key]=times;
  }
  const draw=(c,key,q)=>{
    const {x,y,age:t}=q,d=data[key];if(!d||t<0)return;
    const contacts=q.contacts??(q.hit?[{hit:q.hit,target:q.target||q.hit}]:[]);
    const h=contacts[0]?.hit;
    // Reuse the native intervals. Each new strike arrives at the end of its own approach.
    const contact=h?.age??q.contact;
    const travel=t-contact;
    const live=contacts[0]?.target||h;
    const aimX=live?.x??x,aimY=live?.y??y;
    const paint=()=>{for(const {hit,target} of contacts)if(hit&&target)paintContact(c,key,d,hit,target,t,hit.age??q.contact,q.lite);};
    if(t>1.68){
      paint();
      return;
    }
    const I=clamp(travel*2.45),pre=smooth(t/max(.15,q.contact)), env=clamp(t*13)*clamp((1.68-t)*2.75);
    const hx=h?h.x:x,hy=h?h.y:y, a=env, after=I, p=pre;
    c.save();c.lineJoin='round';c.lineCap='round';
    switch(key){
      case 'meteor_palm': {
        const sx=x-155,b=smooth(1+travel/.24),ex=lerp(sx,x,b)+147*smooth(travel/.19),r=9+42*p;
        for(let i=0;i<(q.lite?4:8);i++){
          const g=t*3+i*tau/(q.lite?4:8);
          line(c,[pc(sx,y,r*2.4,g),pc(sx,y,r,g+.17)],cyan,2,a*(1-after)*.71);
        }
        orb(c,sx,y,r,cyan,a*(1-after*.81));markers(c,sx,y,r*2.15,white,a*.59,t*.9);
        if(b>.04){const end=ex-sx,w=53*(1-after*.62);shape(c,[[sx,y-9],[sx+end*.3,y-w],[ex,y-w*.5],[ex+17,y],[ex,y+w*.5],[sx+end*.3,y+w],[sx,y+9]],shaded(c,ex,y-8,sx-ex,w,palettes.plasma),a*.91);
          for(let i=0;i<5;i++){const u=(t*3+i*.2)%1, k=lerp(sx,ex,u);line(c,curve(12,f=>[k+f*37,y+Math.sin(f*pi*2+u*tau)*(6+(1-u)*10)]),i%2?cyan:white,1.3,a*(1-u)*.69);}
          shape(c,[[sx,y-4],[sx+end*.38,y-w*.57],[ex+8,y],[sx+end*.38,y+w*.57],[sx,y+4]],cyan,a);
          line(c,[[sx,y],[ex+12,y]],white,8*(1-after*.55),a);for(let i=-3;i<=3;i++)line(c,[[sx+13+i*2,y+i*7],[ex-i*i*3,y+i*4]],white,1,a*.56);}
        break;}
      case 'eight_gates': {
        for(const side of [-1,1]){
          const vapor=curve(18,u=>[x+side*(14+24*u+Math.sin(t*14+u*8)*6),y+45-151*u]);
          line(c,vapor,red,8,a*p*.57);line(c,vapor,rose,2,a*p);
        }
        for(let i=0;i<8;i++){
          const age=travel-beatTimes[key][i];if(age<0||age>.54)continue;const z=clamp(age/.54),px=aimX+(i%2?1:-1)*(13+z*25),py=aimY+(3.5-i)*16;
          for(let j=0;j<5;j++)shape(c,[[px+(j-2)*6-8,py+11],[px+(j-2)*6+Math.sin(t*23+j)*6,py-15-z*26],[px+(j-2)*6+5,py+5]],j%2?red:rose,a*(1-z)*.78);
          line(c,curve(11,u=>[px+(u-.5)*(43+z*28),py+10*Math.sin(u*pi)]),ivory,2,a*(1-z));
        }break;}
      case 'folding_sky': {
        for(const n of [-1,1])for(let j=0;j<3;j++){
          const cx=x+n*(98-84*p)+n*j*9, cy=y+(j-1)*32, sz=33+j*6;
          const shard=[[cx-n*sz,cy-sz*.8],[cx+n*sz,cy-sz*.38],[cx+n*sz*.9,cy+sz*.54],[cx-n*sz*.88,cy+sz*.69]];
          shape(c,shard,j%2?cyan:white,a*(.13+j*.08));line(c,[...shard,shard[0]],white,1.6,a*.68);
          line(c,[shard[0],shard[2],shard[1]],pale,1,a*.86);
        }if(after)star(c,hx,hy,36*after,ivory,a*(1-after),6);break;}
      case 'shadow_relay': {
        for(let i=0;i<3;i++){
          const dt=travel-beatTimes[key][i],u=smooth(1+dt/.19),n=i===1?1:-1;
          if(dt<-.19||dt>.39)continue;
          const ax=aimX+n*(20+(115+i*13)*(1-u)),ay=aimY+8+(i-1)*51*(1-u);
          smoke(c,ax+n*11,ay+9,13+u*10,5,t,white,a*(1-u)*.46);
          person(c,ax,ay,1.53,n===1?plum:inkPurple,a*(1-u*.39),t+i*.5);
          if(u>.18)fist(c,ax-n*12,ay-8,12,rose,a*.83,-n);
        }break;}
      case 'ember_forms': {
        const vx=x-146+128*p+113*smooth(travel/.34),vy=y+3-42*Math.sin(p*pi);
        for(const side of [-1,1]){
          const arc=curve(20,u=>[vx-109*u,vy+side*63*Math.sin(u*pi)+u*17]);
          line(c,arc,red,17,a*.69);line(c,arc,orange,9,a);line(c,arc,gold,2.3,a);
        }
        for(let j=0;j<8;j++){
          const v=(j-4),u=j/8,z=curve(16,k=>[vx-k*(50+j*3),vy+v*2.5+Math.sin(k*pi)*(j-3)*6]);
          shape(c,[[vx+10,vy],[vx-5,vy+v*5],...z,[vx-21,vy+v*1.6]],j%3===0?red:j%3===1?orange:warm,a*(.81-u*.24));
        }
        shape(c,[[vx-8,vy-16],[vx+1,vy-11],[vx+7,vy-23],[vx+15,vy-9],[vx+29,vy-4],[vx+18,vy+4],[vx+24,vy+6],[vx+18,vy+12],[vx-5,vy+10]],shaded(c,vx+20,vy-7,-29,17,palettes.flame),a*.95);
        for(let i=0;i<4;i++){const xx=vx+13+i*2.9;shape(c,[[xx,vy+2],[xx+2,vy+5],[xx+2.8,vy+1]],ivory,a*.87);}
        for(let i=0;i<3;i++)line(c,[[vx-6+i*3,vy-10],[vx+1+i*2,vy-6],[vx-3+i*3,vy-2]],red,1.8,a);
        shape(c,[[vx+11,vy-5],[vx+19,vy-6],[vx+16,vy-2]],white,a);
        claws(c,vx+16,vy,12,red,a,t*2);break;}
      case 'panel_break': {
        const cx=x-135*(1-p)+94*smooth(travel/.23),r=18+76*p;
        const edge=curve(32,u=>[cx-58*(1-Math.sin(pi*u)),y+r*(2*u-1)]);
        const inner=curve(32,u=>[cx-58*(1-Math.sin(pi*u))-27*Math.sin(pi*u),y+r*(1-2*u)]);
        shape(c,[...edge,...inner],ink,a);line(c,edge,red,4,a);line(c,inner,rose,1.4,a*.8);
        for(let i=3;i<31;i+=q.lite?5:3){
          const [xx,yy]=edge[i];line(c,[[xx-22,yy],[xx-49-rnd(i)*37,yy]],ink,1.7,a*.83);
        }
        break;}
      case 'roulette_mark': {
        const px=x-96*(1-p),py=y-58*Math.sin(p*pi);
        disk(c,px,py,14*(1-after),gold,a,.77,.29);rim(c,px,py,10,ivory,1.2,a*.83,.76);txt(c,'✦',px-4,py+4,ink,10,a*.9);
        for(let i=0;i<7;i++)disk(c,px+8*Math.sin(i*tau/7+t),py+6*Math.cos(i*tau/7+t),.9,ivory,a);
        if(after){star(c,hx,hy,13+36*after,orange,a*(1-after*.62),7,.23);star(c,hx,hy,11+19*after,ivory,a*(1-after),5);noise(c,hx,hy,38*after,red,a*(1-after),t);}
        break;}
      case 'transmute_grid': {
        rim(c,x,y+47,61,cyan,1.6,a*.89,.26);rim(c,x,y+47,45,white,1,a*.77,.23);markers(c,x,y+41,54,cyan,a*.52,t*.08);
        for(let i=-2;i<=2;i++){
          const v=smooth((t-(i+2)*.066)/.46),cx=x+i*24,h0=v*(71+(i%2===0?39:0)),b=min(0,y+54);
          shape(c,[[cx-10,b],[cx-10,b-h0],[cx+3,b-h0-7],[cx+13,b-h0],[cx+13,b]],shaded(c,cx-9,b-h0,22,h0+4,palettes.stone),a*.98);
          if(h0>9)for(let j=0;j<4;j++){const yy=b-h0+rnd(j+i+19)*h0;line(c,[[cx-9,yy],[cx-2,yy+rnd(j)*3],[cx+3,yy-2]],j%2?ink:rust,.85,a*.75);}
          shape(c,[[cx+2,b],[cx+3,b-h0-7],[cx+13,b-h0],[cx+13,b]],ink,a*.72);
          line(c,[[cx-9,b-h0],[cx+3,b-h0-7],[cx+12,b-h0]],gold,1.6,a*.88);
          if(v>.45)bolt(c,cx-8,b-3,cx+10,b-h0,cyan,.9,a*.43,i);
        }break;}
      case 'orbit_fist': {
        for(const [i,at] of beatTimes[key].entries()){
          const dt=travel-at;
          if(dt<-.33||dt>.31)continue;
          const z=dt<0?smooth(1+dt/.33):1-smooth(dt/.31),dir=i%2?1:-1;
          const px=aimX-dir*(16+120*(1-z)),py=aimY+(i-2.5)*24*(1-z);
          line(c,[[px-dir*69,py+(i-2)*8],[px,py]],indigo,15,a*z*.64);
          fist(c,px,py,11+9*z,i%3===0?indigo:violet,a*z,dir);
        }
        if(h)star(c,hx,hy,18*(.5+after),ivory,a*(1-after*.67),6);
        break;}
      case 'silent_decree': {
        const px=x-99*(1-p),r=12+85*p;
        shape(c,[[px-11,y+1],[px-3,y-7],[px+11,y-4],[px+15,y],[px+9,y+6],[px-5,y+7]],inkPurple,a);
        line(c,[[px-7,y],[px+12,y]],ivory,1.7,a);
        for(let i=0;i<3;i++){const rr=8+r*.42+i*13;rim(c,x,y,rr,violet,2.7-i*.55,a*(.8-i*.16),.6,t);}
        if(h){for(const n of [-1,1])line(c,[[hx+n*16,hy-24],[hx+n*10,hy-24],[hx+n*10,hy+18],[hx+n*16,hy+18]],white,2,a*.88);}
        break;}
      case 'force_brake': {
        const px=x-144+121*p;
        bolt(c,px-42,y,px,y,rose,2.9,a,2);narrowBubble(c,x,y,26+31*p,pale,a);
        for(let i=0;i<11;i++){const g=i*tau/11+after*2;const z=pc(x,y,(24+26*after)*(.9+rnd(i)*.37),g);disk(c,...z,1.4,steel,a*.76);}
        if(after)line(c,curve(12,u=>[hx-41*after*u,hy+Math.sin(u*pi)*9]),white,1.5,a*.86);break;}
      case 'mirror_hall': {
        for(let i=0;i<6;i++){
          const k=i-2.5,w=27+i%2*9,px=x+k*(27+21*(1-p)),py=y+Math.sin(t*4+i)*18;
          const ps=[[px-w,py-66],[px+w,py-45],[px+w*.75,py+60],[px-w,py+43]];
          shape(c,ps,i%2?blue:plum,a*.28);line(c,[...ps,ps[0],ps[2]],white,1.25,a*.85);
          person(c,px,py+.5,.44,pale,a*.34,t+i);
        }bolt(c,x-86,y-31,x+87,y+23,violet,1.8,a*.82,4);break;}
      case 'kaiju_crown': {
        const sx=x-96,sy=y-104;
        for(let i=0;i<7;i++){
          const cx=sx-75+i*12,cy=sy+43-i*5,r=10+i*1.6;
          shape(c,[[cx-r,cy+9],[cx-5,cy-r-12],[cx+r,cy+4],[cx+2,cy+12]],i%2?blue:cyan,a*clamp(p*2-i*.16));
        }
        const charge=smooth(1+travel/.26),advance=charge+.53*smooth(travel/.14);
        orb(c,sx,sy,5+20*p,cyan,a);
        if(charge>.01){
          const bx=sx+96*advance,by=sy+104*advance;
          const beam=[[sx,sy],[bx,by]];
          line(c,beam,blue,70,a*.53);line(c,beam,cyan,43,a*.83);line(c,beam,white,16,a);
          for(const side of [-1,1])line(c,curve(22,v=>[lerp(sx,bx,v)+side*17*Math.sin(v*pi),lerp(sy,by,v)+side*21*Math.sin(v*17-t*13)]),cyan,3,a*.75);
          for(let i=0;i<(q.lite?3:6);i++){
            const u=(t*2.7+i*.31)%1,dx=(i%2?1:-1)*18;
            line(c,[[lerp(sx,bx,u)+dx,lerp(sy,by,u)-dx],[lerp(sx,bx,u*.72)+dx,lerp(sy,by,u*.72)-dx]],white,2,a*.75);
          }
          if(h)smoke(c,hx,hy,25+after*30,7,t,blue,a*.56);
        }
        break;}
      case 'wizard_return': {
        for(const dir of [-1,1]){
          const u=p,col=dir>0?gold:rose;
          const pts=curve(24,k=>[x+dir*(141*(1-k*u)),y+Math.sin(k*tau*1.7+t*8+dir)*24*k*(1-k)]);
          line(c,pts,col,5,a*.36);line(c,pts,col,2.7,a);line(c,pts,ivory,.85,a*.91);orb(c,...pts[pts.length-1],4.2,col,a);
        }if(p>.69)star(c,hx,hy,9+19*after,gold,a*.88,9,t);break;}
      case 'inversion_lane': {
        for(let i=0;i<12;i++){
          const f=(i+1)/12,px=x+(f-.48)*247*(1-after*.86),py=y+(rnd(i)*2-1)*39*(1-after*.7);
          shape(c,[[px-3,py-1],[px+3,py-3],[px+2,py+3]],steel,a*(.5+rnd(i)*.46));
          line(c,[[px,py],[px+(f-.52)*19,py+2]],pale,1,a*.7);
        }
        for(let i=0;i<4;i++)shape(c,[[x+43-i*28,y],[x+55-i*28,y-6],[x+52-i*28,y],[x+55-i*28,y+6]],white,a*.72);break;}
      case 'painted_tunnel': {
        for(const side of [-1,1]){
          const px=x+side*86,w=37,b=y+69,cy=y-6,arch=curve(18,u=>[px+w*Math.cos(pi+u*pi),cy+62*Math.sin(pi+u*pi)]);
          shape(c,[[px-w,b],...arch,[px+w,b]],ink,a*.98);line(c,[[px-w,b],...arch,[px+w,b]],gold,3,a*.93);
          for(let i=0;i<8;i++){const ang=pi+i*pi/7;line(c,[[px+Math.cos(ang)*w,cy+Math.sin(ang)*62],[px+Math.cos(ang)*(w+7),cy+Math.sin(ang)*69]],ivory,1.2,a*.76);}
          if(after)smoke(c,px+side*14,b-7,19*after+7,7,t,ivory,a*(1-after)*.78);
        }break;}
      case 'rubber_receipt': {
        const ribbon=curve(32,u=>[x+(u-.5)*(249-109*sinBeat(travel)),y+Math.sin(u*3.4*pi+t*9)*43*Math.sin(u*pi)]);
        line(c,ribbon,ink,12,a*.9);line(c,ribbon,warm,8.6,a);line(c,ribbon,ivory,2.1,a*.8);
        for(let i=5;i<28;i+=5){const z=ribbon[i];line(c,[[z[0]-2,z[1]-6],[z[0]+2,z[1]+6]],red,1.7,a*.72);}
        if(after)smoke(c,hx,hy,23*after,7,t,gold,a*(1-after));break;}
      case 'pocket_piano': {
        const py=y-144+144*clamp(t/q.contact)**2,wide=31,side=Math.sin(t*6)*.08;
        if(t<q.contact+.24)from(c,x,py,side,()=>{
          c.scale(1.52,1.52);
          shape(c,[[-wide,-21],[18,-25],[33,-14],[31,0],[-29,0],[-34,-9]],ink,a);
          shape(c,[[-wide,-20],[19,-24],[33,-14],[-30,-10]],rust,a);box(c,-29,-9,59,14,gold,a);
          for(let i=0;i<10;i++){box(c,-28+i*5.7,-6,4.7,7,ivory,a);if(i%3!==1)box(c,-25+i*5.7,-7,2,4,ink,a);}
          box(c,-22,4,4,11,rust,a);box(c,23,4,4,11,rust,a);
        });
        if(after){rim(c,hx,hy+5,14+62*after,gold,2.6,a*(1-after),.24);noise(c,hx,hy,36*after+6,ivory,a*(1-after),t,13);}
        break;}
      case 'kitchen_comet': {
        for(let i=0;i<3;i++){
          const dt=travel-beatTimes[key][i],z=clamp(1+dt/.29);if(dt<-.29||dt>.26)continue;
          const px=aimX+(i%2?1:-1)*(112*(1-z)+67*smooth(dt/.26)),py=aimY-Math.sin(z*pi)*(58-i*9)+39*smooth(dt/.26);
          from(c,px,py,t*8+i,()=>{c.scale(1.33,1.33);disk(c,-3,0,14,ink,a,.57);rim(c,-3,0,12,steel,2,a,.57);line(c,[[8,0],[24,0]],steel,4,a);line(c,[[10,-1],[22,-1]],ivory,1,a);});
          if(z>.78)star(c,px,py,12,ivory,a*(1-z+.28),5);
        }break;}
      case 'comic_mute': {
        for(let i=0;i<3;i++){
          const px=x+(i-1)*52,py=y-42+15*Math.sin(t*5+i);
          disk(c,px,py,18,ink,a,.64);disk(c,px,py,15.6,ivory,a,.64);
          shape(c,[[px-4,py+5],[px-8,py+22],[px+7,py+6]],ivory,a);
          txt(c,'...',px-8,py+3,black,13,a);
        }
        if(after)line(c,[[hx-21,hy+5],[hx+18,hy-14]],red,2,a*.8);break;}
      case 'portal_pinch': {
        const w=15+36*p;
        gate(c,x-85,y,w,blue,a,t);gate(c,x+85,y,w,orange,a,-t);
        const v=headProgress(t,contact);
        if(h||v>.2){line(c,[[x-80,y-6],[x+81,y-6]],pale,1.2,a*.48);person(c,x-83+v*166,y, 1.64,v>.50?orange:blue,a*.84,t);}
        break;}
      case 'savepoint': {
        const r=9+33*p+6*Math.sin(t*8);
        star(c,x,y,r,gold,a*.42,4);star(c,x,y,r*.70,warm,a,4);star(c,x,y,r*.45,ivory,a,4);
        for(let i=0;i<9;i++){const g=i*tau/9+t*.67, p0=pc(x,y,r*1.5,g);box(c,p0[0]-1,p0[1]-1,2,2,gold,a*.76);}
        if(after){box(c,hx-6,hy+25,12,2,lime,a*.94);box(c,hx-1,hy+20,2,12,lime,a*.94);rim(c,hx,hy+25,12+after*27,lime,1.4,a*(1-after),.3);}break;}
      case 'rail_dash': {
        const px=x-146+292*headProgress(t,contact);
        line(c,[[px-109,y],[px,y]],white,3,a);
        for(let i=0;i<4;i++){const s=4-i;line(c,[[px-46-s*14,y+i*3],[px+9,y+i*3]],i%2?white:cyan,2-i*.3,a*.82);}
        for(let i=0;i<4;i++)person(c,px-i*24,y-2,1.22,i===0?blue:cyan,a*(.84-i*.17),t+i*.2);
        shape(c,[[px+22,y],[px,y-13],[px+6,y],[px,y+13]],white,a*.93);break;}
      case 'hex_notes': {
        for(let i=0;i<6;i++){
          const px=x+(i-2.5)*29,py=y+Math.sin(t*6+i)*29,ph=clamp(1-Math.abs(travel-beatTimes[key][i%3])/.18),r=10+ph*16,col=i%2?violet:warm;
          const hex=curve(6,u=>pc(px,py,r,u*tau));shape(c,hex,col,a*.27);line(c,hex,col,2.1,a);
          disk(c,px-1,py+4,2.9,white,a,.69);line(c,[[px+1,py+3],[px+1,py-7],[px+7,py-4]],white,1.5,a);
        }break;}
      case 'pixel_stack': {
        const pieces=[[[0,1],[1,1],[1,0],[2,0]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[0,1],[1,1]]];
        for(let i=0;i<3;i++){const z=smooth((t-i*.071)/(q.contact-i*.071)),cx=x+(i-1)*42-18,cy=y-132+z*119;for(const [u,v] of pieces[i])block(c,cx+u*13,cy+v*13,13,[rose,blue,warm][i],a);}
        if(after){for(let i=-6;i<=6;i++)block(c,x+i*13-6,y+13,13,i%2?cyan:ivory,a*(1-after*.59));line(c,[[x-84,y+19],[x+85,y+19]],white,3.1,a*(1-after));}break;}
      case 'redline_vault': {
        const z=headProgress(t,contact),px=x-175+350*z,py=y-82*smooth(travel/.16);
        for(let j=0;j<5;j++){const k=j/5;person(c,px-j*27,py+8*j,1.47,j%2?orange:red,a*(1-k*.83),t+j*.15);}
        bolt(c,px-91,py+31,px+9,py-6,gold,2.8,a,9);
        bolt(c,px-57,py-11,px+17,py-18,warm,1.8,a*.72,5);break;}
      case 'prism_construct': {
        for(let i=-2;i<=2;i++){const px=x+i*20;box(c,px-2,y-66,4,134,green,a*.6);line(c,[[px,y-65],[px,y+67]],mint,1.1,a*.82);}
        rim(c,x,y+68,45,mint,2.2,a,.32);rim(c,x,y-66,45,green,1.7,a,.32);
        const q0=smooth((t-q.contact-.70)/.32);fist(c,x-146+119*q0,y-1,34,green,a);line(c,[[x-100,y+13],[x-28,y+13]],mint,2.5,a*.78*(.7+q0*.3));break;}
      case 'magnet_yoke': {
        for(const d of [-1,1]){
          const px=x+d*(116-72*p),py=y-5;
          for(let j=0;j<4;j++){
            const k=j*.23,t0=t+d*j*.16;
            const b=curve(20,u=>[lerp(px,x,u),py+Math.sin(u*pi)*(16+10*j)*d+Math.sin(t0*7+u*5)*3]);
            line(c,b,j%2?violet:rose,1.9,a*(.76-k*.32));
          }
          for(let i=0;i<6;i++){const g=i*tau/6+t*3;const p0=pc(px,py,8+i%2*5,g);shape(c,[[p0[0]-4,p0[1]+2],[p0[0]+5,p0[1]-3],[p0[0]+5,p0[1]+3]],i%2?steel:ink,a);}
        }break;}
      case 'elastic_rebound': {
        for(const d of [-1,1]){
          const dt=travel-(d>0?0:.19),u=smooth(1+dt/.32)*(1-smooth(dt/.39));if(u<=0)continue;
          const px=x+d*(148-132*u),py=y-22*d*Math.sin(u*pi);
          const band=curve(20,z=>[x+d*(151+z*(Math.abs(px-x)-151)), lerp(y,py,z)+Math.sin(z*pi)*d*27* (1-u*.62)]);
          line(c,band,ink,11,a*.86);line(c,band,blue,8,a);line(c,band,white,1.5,a*.76);fist(c,px,py,18,blue,a,-d);
        }break;}
      case 'thunder_caption': {
        const tr=smooth(1+travel/.19),by=lerp(y-174,hy,tr);
        if(tr>.04){bolt(c,x-18,y-174,hx,by,warm,7.4,a,8+Math.floor(t*19));bolt(c,x+29,y-73,hx,by,orange,2.6,a*.87,6);}
        if(after){star(c,hx,hy,25+32*after,white,a*(1-after),8);txt(c,'KRAK',hx+17,hy-13,ivory,17,a*(1-after*.75));}
        else markers(c,x,y,14+11*p,warm,a*.74,t);break;}
      case 'ornithopter_wake': {
        const px=x-146+292*headProgress(t,contact),py=y-69+7*Math.sin(t*6),flap=26+19*Math.sin(t*36);
        for(const d of [-1,1])wing(c,px,py,78,flap,d<0?gold:steel,a*.86,d);
        shape(c,[[px-19,py+2],[px-8,py-4],[px+14,py-4],[px+22,py],[px+12,py+4]],sand(),a);
        for(let i=0;i<4;i++)wave(c,px-25,y+9+i*9,37+i*7,4+i,aColor(i),a*(.68-i*.10),t*13+i,1.8);
        break;}
      case 'borrowed_name': {
        const r0=13+49*p;rim(c,x,y,r0,gold,1.6,a,.79);rim(c,x,y,r0*.7,inkPurple,3.1,a,.78);
        for(let i=0;i<8;i++){const g=i*tau/8-.15*t,[px,py]=pc(x,y,r0*.91,g);from(c,px,py,g+pi*.5,()=>{line(c,[[-3,4],[-3,-5],[1,-5],[3,-2],[0,0],[-2,0]],ivory,1.3,a*.9);});}
        line(c,[[x-18,y],[x-7,y-7],[x+1,y+7],[x+11,y-6],[x+20,y]],gold,2,a*.85);
        for(let j=0;j<3;j++)star(c,x-9+j*9,y+15,2.2,ivory,a*.71);break;}
      case 'clockwork_hour': {
        for(let i=0;i<2;i++){const px=x+(i?-45:30),py=y+(i?24:-9),r=i?32:55;
          disk(c,px,py,r,ink,a*.85);rim(c,px,py,r,rust,3.6,a);rim(c,px,py,r*.84,gold,1.3,a*.86);markers(c,px,py,r*.98,gold,a,t*(i?-1:1));
          line(c,[[px,py],pc(px,py,r*.69,t*(i?-8:5))],gold,2,a);line(c,[[px,py],pc(px,py,r*.45,t*(i?4:-3))],white,1.4,a);}
        for(let i=0;i<3&&after;i++)person(c,x-i*8,y,.59,pale,a*(.37-i*.09),t-i*.4);break;}
      case 'farshore_gate': {
        const wallX=x+42,h0=143*p;
        for(let i=0;i<10;i++)for(let j=0;j<2;j++)box(c,wallX-19+j*22+i%2*5,y+51-i*h0/9,21,15, i%2?steel:inkPurple,a*.85);
        for(let i=0;i<11;i++){const px=x-61+rnd(i)*121,py=y-30-rnd(i+18)*59;star(c,px,py,1.5+rnd(i)*2.5,i%2?white:pale,a*.81);}
        line(c,[[x-55,y+36],[x+61,y+36]],ivory,1.35,a*.66);person(c,x-15+after*74,y+10,1.4,pale,a*.62,t);break;}
      case 'paper_constellation': {
        for(let i=0;i<8;i++){
          const g=i*tau/8+t*2.25, r=(55+20*(i%3))*(1-after*.71),[px,py]=pc(x,y,r,g);
          from(c,px,py,g+pi/2+after*pi/2,()=>{
            shape(c,[[14,0],[-12,-10],[-7,0],[-12,10]],ivory,a);
            shape(c,[[14,0],[-7,0],[-12,10]],gold,a*.74);line(c,[[-7,0],[14,0]],rust,1,a*.76);
          });
          line(c,[pc(x,y,r*.74,g-.24),[px,py]],ivory,.7,a*.58);
        }break;}
      case 'foxfire_parade': {
        for(let i=0;i<5;i++){
          const g=i*tau/5+t*1.49,r=61+24*(i%2),[px,py]=pc(x,y,r*(1-after*.56),g), dr=9+i%2*3;
          shape(c,[[px-dr,py+2],[px-dr*.48,py-5],[px+1,py-29-6*Math.sin(t*9+i)],[px+dr,py+1],[px+3,py+7]],i%2?blue:cyan,a*.88);
          shape(c,[[px-3,py+2],[px,py-7],[px+3,py+2],[px,py+5]],white,a*.92);
        }
        shape(c,[[x-13,y-21],[x-4,y-11],[x+4,y-11],[x+13,y-21],[x+11,y+4],[x,y+13],[x-10,y+3]],ivory,a*.82);
        line(c,[[x-8,y-3],[x-3,y-1],[x-1,y-3]],indigo,1.3,a);line(c,[[x+8,y-3],[x+3,y-1],[x+1,y-3]],indigo,1.3,a);break;}
      case 'moon_rabbit': {
        const moonY=y-76;disk(c,x,moonY,36,gold,a*.88);disk(c,x+13,moonY-6,31,inkPurple,a*.91);
        disk(c,x-4,moonY+4,6,ink,a,.69);disk(c,x-3,moonY-3,4,ink,a);
        disk(c,x-5,moonY-8,2.5,ink,a,2.1,-.44);disk(c,x,moonY-8,2.15,ink,a,2.2,.29);
        const py=y-66+54*p-24*Math.sin(after*pi);box(c,x-25,py,50,16,rust,a);line(c,[[x-4,py-2],[x+12,py-33]],gold,4,a);
        if(after)star(c,hx,hy,20+31*after,ivory,a*(1-after),7);break;}
      case 'bell_of_tides': {
        const px=x-55+110*p;orb(c,px,y-31,9,blue,a);orb(c,2*x-px,y-31,9,gold,a);
        const crest=x-125+125*p+77*after;
        const lip=curve(24,u=>[crest-114*u+25*Math.sin(u*tau),y+39-104*Math.sin(u*pi)*p]);
        shape(c,lip,blue,a*.54);line(c,lip,cyan,6,a);line(c,lip,white,1.5,a);
        for(let i=0;i<5;i++){
          wave(c,x,y+8+i*7,88+i*9,13+i*2,i%2?mint:blue,a*(.87-i*.105),t*15+i*.76,3.8-i*.41);
          if(i<3)wave(c,x,y+6+i*6,85+i*7,12+i*2,white,a*.66,t*15+i*.76,1.2);
        }break;}
      case 'bargain_thread': {
        const px=x-104,y0=y-9;box(c,px-5,y0-17,10,34,rust,a);disk(c,px,y0-16,8,gold,a,.47);disk(c,px,y0+16,8,gold,a,.47);
        for(let i=0;i<5;i++){const py=y0-12+i*6;line(c,[[px-5,py],[px+5,py+4]],gold,1.5,a);}
        line(c,curve(27,u=>[lerp(px,hx,u),lerp(y0,hy,u)+Math.sin(u*tau*3+t*12)*15*Math.sin(u*pi)]),gold,2.2,a);
        for(let i=0;i<3;i++)rim(c,hx,hy-24+i*23,19+i*2.6,ivory,1.1,a,.41,t);break;}
      case 'glass_dragon': {
        const px=x-132+67*p,py=y-25-39*Math.sin(p*pi);
        const breath=smooth(1+travel/.23),reach=breath+.61*smooth(travel/.27);
        const ex=lerp(px+19,hx,reach),ey=lerp(py,hy,reach);
        if(breath>0&&travel<.79){
          const fade=a*(1-smooth((travel-.43)/.36));
          shape(c,[[px+15,py],[ex,ey-49*reach],[ex,ey+49*reach]],cyan,fade*.45);
          line(c,[[px+17,py],[ex,ey]],white,4,fade);
          for(let i=0;i<(q.lite?7:14);i++){
            const v=(t*2.9+rnd(i))%1;
            facet(c,lerp(px+17,ex,v),lerp(py,ey,v)+v*reach*(rnd(i+3)-.5)*85,3+5*v,t+i,palettes.frost,fade);
          }
        }
        const pts=curve(30,u=>[px-u*154,py+Math.sin(u*2.6*pi-t*7)*41*u]);
        line(c,pts,blue,34,a*.73);line(c,pts,cyan,21,a*.88);line(c,pts,white,1.35,a);
        for(let i=3;i<pts.length;i+=4){const [qx,qy]=pts[i];shape(c,[[qx-6,qy],[qx-2,qy-13],[qx+6,qy]],cyan,a*.83);}
        shape(c,[[px-15,py+6],[px-19,py-18],[px-8,py-11],[px+9,py-17],[px+23,py-3],[px+17,py+4],[px+7,py],[px+9,py+11]],blue,a);
        shape(c,[[px-9,py-8],[px+9,py-11],[px+19,py-4],[px+6,py-1]],cyan,a);disk(c,px+10,py-6,2.2,white,a);
        if(after)noise(c,hx,hy,19+56*after,white,a*(1-after),t,18);break;}
    }
    c.restore();
    paint();
  };
  // Crossing moves pass the centre at contact. Their exit never controls gameplay.
  function headProgress(t,contact){return smooth(.5+(t-contact)/(2*min(.35,max(.1,contact))));}
  function narrowBubble(c,x,y,r,k,a){rim(c,x,y,r,k,1.4,a*.86,1.21);rim(c,x,y,r*.73,white,1.2,a*.56,1.13);}
  function sinBeat(x){return .5+.5*Math.cos(x*tau*3.4);}
  function sand(){return '#d6b384';}
  function aColor(i){return i%2?'#dba474':'#baa57c';}
  // Prefer live gameplay controls and delayed physical effects over transient cosmetic reactions.
  const finisherTimings=Object.freeze({"meteor_palm":{"release":0.12},"eight_gates":{"lift":0.7},"folding_sky":{"crush":0.2},"shadow_relay":{"crush":0.39},"panel_break":{"release":0.16},"orbit_fist":{"release":0.67},"kaiju_crown":{"release":0.66},"painted_tunnel":{"crush":0.18},"kitchen_comet":{"release":0.4},"portal_pinch":{"release":0.13},"rail_dash":{"release":0.08},"hex_notes":{"release":0.57},"pixel_stack":{"release":0.24},"redline_vault":{"lift":0.16},"moon_rabbit":{"lift":0.17}});
  function planFinisher(o,mode,n,k){
    const next=finisherTimings[k.key]?.[mode];
    if(!next||k.finisherNow||k.hold)return null;
    return {o,key:k.key,kind:'finisher',mode,n,next,age:0,dur:next+.24,state:{key:k.key,name:k.name,x:k.x,y:k.y,dir:k.dir,finisherNow:true}};
  }
  function executeFinisher(q,locate,damage){
    if(q.done)return true;
    if(q.age<q.next)return false;
    q.done=true;const target=locate(q.o);
    if(target)damage(target,q.mode,q.n,q.state);
    return true;
  }
  function enqueueStatus(records,record,cap=64){
    const priority=q=>q.kind==='reaction'?0:['hold','slow','release','timeEcho','frostbite','metalClamp','threadBind','drenched','finisher'].includes(q.kind)?2:1;
    for(let i=records.length-1;i>=0;i--)if(records[i].age>=records[i].dur||records[i].domain?.cancelled)records.splice(i,1);
    if(records.length>=cap){
      let at=0;
      for(let i=1;i<records.length;i++){
        const a=records[i],b=records[at];
        if(priority(a)<priority(b)||priority(a)===priority(b)&&a.dur-a.age<b.dur-b.age)at=i;
      }
      if(priority(records[at])>priority(record))return null;
      records.splice(at,1);
    }
    const q={tick:0,age:0,...record};records.push(q);return q;
  }
  function refreshControl(active,o,dur,extra){
    // A recast starts a fresh clock at its current pose/anchor, not a stale old position.
    const remaining=Math.max(0,active.dur-active.age);
    Object.assign(active,extra,{o,age:0,dur:Math.max(remaining,dur),tick:0});
    return active;
  }
  function hit(api,key,k,o,age=k.contact??0){
    const d=data[key];
    if(!d)return false;
    const body=o.bd||o.seg;
    if(!k.signatureHits)k.signatureHits=new Set();
    if(k.signatureHits.has(body))return false;
    k.signatureHits.add(body);
    delete k.hold;delete k.wetCold;
    let applied=false;
    for(const [mode,value] of d.ops)if(api.damage(o,mode,value,k))applied=true;
    if(applied){
      const hit={x:o.x,y:o.y,age};
      k.signatureContacts??=new Map();k.signatureContacts.set(body,{hit,target:o});
      k.hit=hit;k.signatureTarget=o;
    }
    else k.signatureHits.delete(body);
    return applied;
  }
  // Elemental combinations use active native effect records, not global flags.
  function elementReaction(records,o,mode){
    const active=records.filter(q=>q.o?.bd===o.bd&&q.age<q.dur);
    const wet=active.filter(q=>q.kind==='drenched'),ice=active.filter(q=>q.kind==='frostbite'&&q.o.seg===o.seg);
    const finish=list=>{for(const q of list)q.dur=q.age;};
    if(mode==='shock'&&wet.length)return {kind:'conduct',gain:1.35};
    if(mode==='cold'&&wet.length){finish(wet);return {kind:'rime',gain:1.4};}
    if(mode==='heat'){
      finish(wet);finish(ice);
      if(wet.length)return {kind:'steam',gain:1};
      if(ice.length)return {kind:'thaw',gain:1};
    }
    return {kind:null,gain:1};
  }
  function drawReaction(c,key,x,y,t,dur){
    const u=clamp(t/dur),a=clamp(1-u)*clamp(t*12+.22);
    c.save();c.lineCap='round';
    if(key==='steam'||key==='thaw'){
      for(let i=0;i<6;i++){
        const z=(u+i*.16)%1,xx=x+(i-2.5)*5+Math.sin(t*4+i)*4*z,yy=y-29*z;
        disk(c,xx,yy,2+z*5,key==='thaw'?'#b6eafa':'#e9edf2',a*(1-z)*.56,.68);
        if(key==='thaw')disk(c,xx,y+12*z,1.2,'#75cfe8',a*(1-z),1.6);
      }
    }else if(key==='conduct'){
      for(let i=0;i<5;i++){
        const g=i*tau/5+t*3,rr=8+14*(1-u),p=curve(6,v=>pc(x,y,rr*v,g+Math.sin(v*19+i+t*12)*.27));
        line(c,p,'#367bea',2.7,a*.68);line(c,p,'#eafaff',.85,a);
      }
    }else if(key==='rime'){
      for(let i=0;i<6;i++){const g=i*tau/6,[xx,yy]=pc(x,y,5+8*u,g);facet(c,xx,yy,4+5*u,g,palettes.frost,a);}
    }
    c.restore();
  }
  return Object.freeze({data,draw,drawDetail,drawAftermath,drawSourceResidue,hit,elementReaction,drawReaction,nativeProfiles,enqueueStatus,refreshControl,finisherTimings,planFinisher,executeFinisher,EXTENDED_CONTROL_SECONDS});
})();
