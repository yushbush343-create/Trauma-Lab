// Original side-view effects. References describe the move, not imported art.
window.BL_FICTION=(()=>{
  'use strict';
  const icons={
    push:'M8 12H2l3-3m-3 3 3 3m11-3h6l-3-3m3 3-3 3M12 8V2m-3 3 3-3 3 3m-3 11v6m-3-3 3 3 3-3',
    pull:'M2 12h7l-3-3m3 3-3 3m16-3h-7l3-3m-3 3 3 3M12 2v6l-3-3m3 3 3-3m-3 17v-6',
    dragon:'M2 20Q16 19 8 12T14 4l6-2-1 5 3 5-8-2q4 12-12 10M15 6l1 1',
    forest:'M7 22V11M2 13 7 3l5 10Zm14 9V9m-4 5 4-12 6 12Z',
    inferno:'M3 19Q1 10 8 7L7 13Q14 8 11 2Q18 4 17 14L21 9Q24 22 13 22L13 15L8 21Z',
    warp:'M12 12Q6 2 20 4Q17 10 12 12Q22 10 20 20Q13 20 12 12Q11 22 3 15Q4 6 12 12Z',
    final:'M2 4 9 9H22M2 20 9 15H22M4 12H22M7 5 4 3M7 19 4 21',
    hellzone:'M3 3 10 10M21 3 14 10M3 21 10 14M21 21 14 14M9 12l3-3 3 3-3 3Z',
    death:'M2 12H22M6 9a3 3 0 1 0 0 6M17 6v12',
    bang:'M2 11h9M4 7l6 1M4 16l6-1M21 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z',
    galick:'M2 12H22M2 7C8 0 16 24 22 17M2 17C8 24 16 0 22 7',
    tri:'M12 2 22 20H2ZM12 9l4 7H8Z',
    black:'M12 2 15 9 22 6 17 13 22 20 13 16 7 22 8 14 2 10 10 9Z',
    red:'M12 4a8 8 0 1 1-8 8M12 9a3 3 0 1 1-3 3M4 4l4 4M20 4l-4 4',
    blue:'M2 13Q2 3 13 3T20 18Q12 25 6 17T15 8Q20 15 11 15',
    age:'M2 21 4 9 8 15 12 2 16 14 20 7 22 21ZM12 6v11',
    fist:'M2 6 12 9 14 4 21 7V17L14 20 12 16 2 18M16 9h5m-5 4h5',
    emperor:'M4 17a9 9 0 1 1 16 0M12 9v13l-4-4m4 4 4-4M7 5l2 3',
    wheel:'M3 13A9 9 0 1 0 12 3L7 7M13 7a5 5 0 1 1-6 6l3 2',
    spirit:'M3 9h12l7 3-7 3H3M8 6 4 4m4 14-4 2',
    lux:'M2 12H22M5 5 9 12 5 19M15 7l3 5-3 5M12 2v20',
    nami:'M2 18C8 18 9 1 17 5Q24 7 20 12Q18 7 15 11Q12 16 22 18M2 21H22',
    veigar:'M2 12 7 3H17L22 12 17 21H7ZM7 3v5m10-5v5M2 12h5m10 0h5',
    anivia:'M2 12H22M7 4l10 16M7 20 17 4M6 12l6-6 6 6-6 6Z',
    swain:'M21 5Q7 2 4 12Q8 22 21 19L11 15 22 12 11 9Z',
    zyra:'M2 20Q16 16 9 9L12 3M11 12Q15 7 22 8L17 13ZM9 13Q4 13 3 6L8 8Z',
    brand:'M3 20Q12 24 21 20L17 3 12 11 8 3 7 16ZM12 16v5',
    wish:'M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9ZM3 4h4m-2-2v4',
    kennen:'M18 5a9 9 0 1 0 3 8M14 2 6 13h6l-2 9 8-12h-6Z',
    chogath:'M2 19 5 7 9 15 12 3 15 15 19 7 22 19M3 22H21',
    fissure:'M2 18 3 9 7 6 9 15 12 4 17 5 18 11 22 8V18L15 17 10 21Z',
    hole:'M4 12a8 8 0 1 1 16 0 8 8 0 1 1-16 0M2 16Q12 18 22 8M2 10Q13 8 22 14',
    strike:'M12 2V17M8 3l4 14 4-14M8 13Q-3 17 8 21H16Q27 17 16 13',
    path:'M2 18 6 5 8 18 13 5 15 18 20 5 22 18ZM3 21H21',
    tornado:'M3 4Q23 1 21 6L7 10 19 11 9 15 16 16 10 22M5 7h6',
    laguna:'M3 2 15 9 11 11 22 21 6 13 10 9ZM17 2l-2 4m7 2-4 2',
    ravage:'M12 12Q2 6 12 2M12 12Q18 2 22 12M12 12Q22 18 12 22M12 12Q6 22 2 12',
    fus:'M2 12H19M5 8q4 4 0 8M10 5q8 7 0 14M15 2q13 10 0 20',
    dark:'M9 2v8H4l8 9 8-9h-5V2M2 17l5 4h10l5-4',
    shriek:'M4 20Q-1 12 6 8L11 15 12 2 15 14 20 7Q23 17 16 21ZM11 18h2',
    optic:'M2 9 22 5V19L2 15ZM3 12h18',
    web:'M2 12H22M12 2V22M5 5 19 19M5 19 19 5M4 12l8-8 8 8-8 8Z',
    voice:'M2 10 7 7V17L2 14ZM10 8q5 4 0 8M15 4q10 8 0 16',
    nova:'M12 1 15 6 20 4 18 9 23 12 18 15 20 20 15 18 12 23 9 18 4 20 6 15 1 12 6 9 4 4 9 6Z',
    tempest:'M4 13Q-1 5 8 6Q12 0 17 6Q25 7 20 13H15L9 22 11 13Z',
    bamf:'M3 4q10 8 0 16M21 4q-10 8 0 16M7 12h10l-4-4m4 4-4 4',
    hex:'M3 7 12 2 21 7V17L12 22 3 17ZM7 9 17 15M7 15 17 9',
    vision:'M2 6 22 10M2 18 22 14M2 9 20 11M2 15 20 13',
    breath:'M2 12 21 3M2 12 21 21M10 12H22M13 7l6 10M13 17l6-10',
    clap:'M2 3 9 12 2 21M22 3 15 12 22 21M12 2V8M12 16V22'
  };
  const moves=[],categories=['Anime','Games','Comics'];
  let group,series;
  // Width and height are half extents. A zero height denotes a radial footprint.
  function move(key,name,color,at,w,h,ops,material,description,pulses=[0]){
    const actions=ops.split(' ').map(token=>{const [op,n]=token.split(':');return [op,+n];});
    moves.push({id:'fiction_'+key,key,name,group,series,color:'#'+color,at,w,h,actions,material,description,pulses,
      control:actions.some(([op,n])=>['freeze','threadBind'].includes(op)||op==='hold'&&n>=14)});
  }
  group='Anime';series='Naruto';
  move('push','Almighty Push','d9f7ff',.36,147,0,'out:244 bruise:20','impact','An expanding pressure front repels bodies and props.');
  move('pull','Universal Pull','b9a5ff',.44,132,0,'pull:208','pull','Draws nearby bodies and loose objects to the selected point.');
  move('dragon','Water Dragon Jutsu','42cafa',.68,96,54,'drenched:7 release:167','wet','A curling water dragon drenches and sweeps targets sideways.');
  move('forest','Deep Forest Emergence','86b959',.63,115,76,'lift:87 threadBind:14','wood','Rising trunks entangle limbs for 14 seconds.');
  move('inferno','Great Fire Annihilation','ff7426',.64,141,56,'burn:12 scorch:9 release:83','hot','A broad wall of flame sears on contact and leaves lingering burns.');
  move('warp','Kamui','b4a6cf',.66,32,0,'blink:145',null,'A pinwheel distortion displaces one nearby subject.');
  series='Dragon Ball Z';
  move('final','Final Flash','ffe53d',.92,220,56,'burn:22 release:245','hot','Twin gold charges converge into a wide sustained beam.');
  move('hellzone','Hellzone Grenade','f1dc65',.86,72,0,'detonate:52','impact','Suspended energy spheres surround the target, then converge in a synchronized detonation.');
  move('death','Death Beam','ff54ac',.27,173,7,'pierce:16','shear','A pencil-thin magenta line pierces along its axis.');
  move('bang','Big Bang Attack','77e3ff',.56,89,0,'detonate:38 burn:11','heat','A dense blue sphere erupts in a radial blast.');
  move('galick','Galick Gun','cc76ff',.72,194,38,'release:190 burn:14','heat','Violet currents twist around a concentrated beam.');
  move('tri','Neo Tri-Beam','fff692',.5,64,58,'crush:16','impact','Three triangular pressure strikes drive targets down.',[0,.32,.64]);
  series='Jujutsu Kaisen';
  move('black','Black Flash','ff2947',.24,29,0,'bruise:39 release:186','impact','A close impact splits into black and red sparks.');
  move('red','Cursed Technique Reversal: Red','ff263e',.49,106,0,'out:255 bruise:19','impact','A tiny red focus explodes outward.');
  move('blue','Cursed Technique Lapse: Blue','278bff',.43,113,0,'pull:98','pull','A contracting blue field draws in loose matter repeatedly.',[0,.18,.36,.54,.72,.9]);
  series='One Piece';
  move('age','Ice Age','9ae9ff',.58,149,73,'freeze:14 frostbite:14','frozen','An ice shelf spreads outward and freezes exposed limbs.');
  move('fist','Fire Fist','ff8c28',.44,124,52,'burn:17 release:181','hot','A huge flaming fist drives through the selected lane.');
  move('emperor','Flame Emperor','ff561c',1.08,142,0,'scorch:10 out:184','hot','Spiraling flames gather into a gigantic sun-like fireball, then launch toward the target.');
  series='Demon Slayer';
  move('wheel','Water Wheel','49bfff',.47,64,0,'slice:16 lift:95','shear','A rolling circular cut crests in a foaming arc.');
  series='Yu Yu Hakusho';
  move('spirit','Spirit Gun','6fe9ff',.36,151,15,'bruise:24 release:152','impact','A blue energy bolt streaks through a narrow lane.');
  group='Games';series='League of Legends';
  move('lux','Final Spark','fff5a0',.83,190,21,'burn:23','heat','A thin aiming ray blooms into a prismatic laser.');
  move('nami','Tidal Wave','37dccb',.67,121,61,'drenched:8 lift:154 slow:3','wet','A breaking crest lifts targets and slows their recovery.');
  move('veigar','Event Horizon','b16bff',.52,92,0,'hold:14',null,'Only crossing the violet perimeter triggers 14 seconds of stasis.');
  move('anivia','Flash Frost','82cfff',.56,56,0,'frostbite:6 slow:3 bruise:8 hold:1.1','cold','A traveling ice sphere chills its path, then bursts and briefly stuns the detonation area.');
  move('swain','Nevermove','e73451',.61,47,0,'threadBind:14 pull:146',null,'A returning crimson claw roots a limb, then draws the caught body toward the caster.');
  move('zyra','Grasping Roots','bf608d',.49,121,22,'threadBind:14','wood','Thorny roots travel along a narrow path and bind.');
  move('brand','Pillar of Flame','fc6f23',.74,39,105,'scorch:8 lift:79','hot','A ground warning erupts into a column of flame.');
  move('wish','Wish','95ffe1',.42,206,0,'relief:68 seal:0.22',null,'Falling stars ease pain and reduce light bleeding.');
  move('kennen','Slicing Maelstrom','957aff',.41,86,0,'shock:0.51','charged','A violet storm strikes nearby bodies; three accepted marks trigger a brief stun.',[0,.32,.64,.96,1.28]);
  move('chogath','Rupture','c24eb1',.69,58,0,'lift:181 bruise:19','impact','Jagged spikes erupt under the marked area.');
  series='Dota 2';
  move('fissure','Fissure','e9a358',.46,155,29,'lift:92 bruise:17','impact','A linear ridge of split rock jolts bodies upward.');
  move('hole','Black Hole','9451df',.54,108,0,'pull:64 bruise:2 hold:0.5','pull','A channeled singularity pulls and restrains nearby bodies for 14 seconds.',Array.from({length:28},(_,i)=>i*.5));
  move('strike','Sun Strike','ffb245',1.12,42,0,'burn:25 detonate:18','heat','A small warning circle calls down a solar strike.');
  move('path','Ice Path','aff7ff',.53,146,24,'freeze:14 frostbite:14','frozen','A line of ice spikes freezes limbs and causes progressive frostbite along its length.');
  move('tornado','Tornado','cdedff',.45,56,88,'airSlam:24','wind','A narrow funnel lifts bodies before dropping them.');
  move('laguna','Laguna Blade','aef4ff',.29,21,0,'shock:1.4 burn:13','charged','A single concentrated electric arc hits the selected spot.');
  move('ravage','Ravage','67ba9d',.54,151,0,'lift:169 bruise:24','impact','A radial eruption of tentacles tosses nearby bodies.');
  series='Skyrim';
  move('fus','Unrelenting Force','cbe4ef',.37,131,40,'release:268','wind','Three expanding pressure rings launch targets sideways.');
  series='Hollow Knight';
  move('dark','Descending Dark','9383b8',.45,83,0,'crush:17','impact','A dark dive sends two shockwaves across the ground.',[0,.2]);
  move('shriek','Abyss Shriek','ccd4fa',.39,56,92,'lift:52 bruise:7','impact','Four rising spectral cries strike upward.',[0,.13,.26,.39]);
  group='Comics';series='Marvel';
  move('optic','Optic Blast','ff1c48',.28,182,15,'release:224 bruise:23','impact','A ruby concussive blast pushes without causing burns.');
  move('web','Webbing','edf1f6',.35,29,0,'threadBind:14',null,'A widening web wraps the contacted limb for 14 seconds.');
  move('voice','Quasi-Sonic Scream','9bdaff',.54,151,63,'out:223 bruise:32','impact','Overlapping sonic fronts scatter nearby matter.');
  move('nova','Nova Flame','ff982d',.94,142,0,'scorch:12 out:150','hot','A white-hot radial flare leaves burning surfaces.');
  move('tempest','Lightning Storm','94baff',.52,103,0,'shock:0.83','charged','Three branching discharges sweep the storm zone.',[0,.28,.56]);
  move('bamf','Teleportation','af6af9',.32,28,0,'blink:186',null,'Violet smoke marks the departure and arrival of a nearby body.');
  move('hex','Hex Bolts','ff437c',.43,44,0,'rebound:112','impact','Two twisting scarlet pulses reverse the target’s momentum.');
  series='DC';
  move('vision','Heat Vision','ff492a',.33,168,11,'burn:7','hot','Twin red rays sear a precise lane.',[0,.21,.42,.63]);
  move('breath','Freeze Breath','bceeff',.47,98,48,'freeze:14 frostbite:14','frozen','A widening icy gust locks and chills exposed limbs.');
  series='Marvel';
  move('clap','Thunderclap','fff0be',.26,125,0,'out:193 bruise:18','impact','Opposing pressure plates collide in a concussive ring.');
  // Contact art, spread, recovery time, secondary response, strength and impact cue.
  // A null response preserves the original utility/control behavior.
  const profiles={
    push:['pressure',105,1.7,'balance',.94,.26],
    pull:['infall',66,1.4,null,0,0],
    dragon:['surf',74,2.3,'slip',.93,.15],
    forest:['bark',46,2.1,null,0,.08],
    inferno:['embers',87,4.6,'thermal',.85,.14],
    warp:['rift',43,1.35,null,0,0],
    final:['jet',114,3.4,'thermal',.92,.31],
    hellzone:['burst',58,1.85,'guard',.75,.14],
    death:['pin',68,1.6,'recoil',.8,.09],
    bang:['burst',107,2.4,'compression',.94,.28],
    galick:['helix',103,2.5,'recoil',.85,.22],
    tri:['fault',61,2.1,'compression',.88,.2],
    black:['fracture',71,1.6,'recoil',1,.32],
    red:['pressure',88,1.5,'balance',.92,.26],
    blue:['infall',83,1.7,null,0,.04],
    age:['rime',66,2.9,null,0,.09],
    fist:['jet',72,3.1,'thermal',.78,.18],
    emperor:['embers',121,5.2,'thermal',1,.33],
    wheel:['surf',58,1.7,'orientation',.7,.11],
    spirit:['pin',83,1.5,'recoil',.82,.16],
    lux:['prism',106,2.7,'thermal',.78,.15],
    nami:['surf',92,2.6,'slip',1,.13],
    veigar:['seal',35,1.3,null,0,0],
    anivia:['rime',55,2.25,null,0,.07],
    swain:['snare',36,1.3,null,0,0],
    zyra:['bark',36,1.6,null,0,0],
    brand:['embers',67,4.3,'thermal',.81,.19],
    wish:['mend',39,2.8,null,0,0],
    kennen:['arcs',55,1.55,'shock',.77,.08],
    chogath:['fault',68,1.9,'balance',.9,.2],
    fissure:['fault',85,2.5,'balance',.84,.22],
    hole:['infall',92,2.2,'compression',.87,.09],
    strike:['prism',59,2.6,'thermal',.85,.24],
    path:['rime',49,1.7,null,0,.06],
    tornado:['helix',61,1.8,'orientation',.86,.14],
    laguna:['arcs',73,1.87,'shock',1,.21],
    ravage:['snare',61,1.75,'balance',.85,.22],
    fus:['pressure',115,1.8,'orientation',1,.28],
    dark:['fracture',82,1.7,'compression',.72,.19],
    shriek:['rift',59,1.5,'fatigue',.7,.12],
    optic:['jet',98,1.75,'recoil',1,.24],
    web:['snare',34,1.7,null,0,0],
    voice:['pressure',127,2.4,'orientation',.92,.26],
    nova:['embers',133,5.4,'thermal',.97,.34],
    tempest:['arcs',84,2.3,'shock',.94,.18],
    bamf:['rift',50,1.8,null,0,0],
    hex:['helix',62,1.55,'orientation',.74,.1],
    vision:['jet',58,3.8,'thermal',.72,.07],
    breath:['rime',57,2.4,null,0,0],
    clap:['pressure',104,1.65,'recoil',.9,.23]
  };
  for(const d of moves){
    const [art,radius,life,kind,power,shake]=profiles[d.key];
    d.art=art;d.spread=radius;d.life=life;d.shake=shake;
    d.response=kind?[kind,life,power,kind==='shock'?.21:kind==='thermal'?.47:.32]:null;
  }
  const tau=Math.PI*2,clamp=t=>Math.max(0,Math.min(1,t)),smooth=t=>clamp(t)**2*(3-2*clamp(t));
  const elements=new Set('dragon forest inferno blue age fist emperor wheel nami anivia zyra brand kennen fissure strike path tornado laguna ravage fus nova tempest vision breath'.split(' '));
  const byId=new Map(moves.map(d=>[d.id,d]));
  function contains(d,x,y,pad=0){
    if(d.key==='veigar')return Math.abs(Math.hypot(x,y)-d.w)<=8+pad;
    if(!d.h)return Math.hypot(x,y)<=d.w+pad;
    if(Math.abs(x)>d.w+pad)return false;
    if(d.key==='dragon')return (x/(d.w+pad))**2+(y/(d.h+pad))**2<=1;
    if(d.key==='shriek')return y>=-d.h-pad&&y<=d.h+pad&&Math.abs(x)<=d.w*(.28+.72*clamp((d.h-y)/(2*d.h)))+pad;
    if(d.key==='vision')return Math.min(Math.abs(y-4),Math.abs(y+4))<=7+pad;
    if(d.key==='tri')return y>=-d.h-pad&&y<=d.h+pad&&Math.abs(x)<=d.w*clamp((y+d.h)/(2*d.h))+pad;
    if(['breath','inferno','voice','fus'].includes(d.key))return Math.abs(y)<=d.h*(.12+.88*clamp((x+d.w)/(2*d.w)))+pad;
    return Math.abs(y)<=d.h+pad;
  }
  function affectProps(q,props,damage,coat){
    const {d,x,y}=q,m=d.material;
    if(!m)return;
    const pulls=m==='pull'||d.key==='pull',hot=m==='hot'||m==='heat';
    const op=hot?'heat':m==='charged'?'shock':m==='frozen'||m==='cold'?'cold':m==='wood'?'impact':['impact','shear'].includes(m)?m:null;
    for(const p of props){
      if(!p||p.fixed||p.dead||p.hidden||p.type==='pool'||!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
      const dx=p.x-x,dy=p.y-y;
      if(!contains(d,dx,dy,Math.min(10,p.R||5)))continue;
      const len=Math.hypot(dx,dy)||1;
      const turn=d.key==='hole'?.78:d.key==='blue'?-.48:0;
      if(turn&&len>2){
        const torque=turn*Math.min(66,len*1.6);
        p.vx=(p.vx||0)*.76-dy/len*torque;
        p.vy=(p.vy||0)*.76+dx/len*torque;
        if(Number.isFinite(p.av))p.av=Math.max(-4,Math.min(4,p.av+turn*.61));
      }
      const impulse=d.actions.find(([k])=>['pull','release','out','lift','crush','detonate','airSlam'].includes(k));
      if(impulse){
        const [kind,n]=impulse,speed=kind==='detonate'||kind==='airSlam'||kind==='crush'?n*4:n*.8;
        const radial=kind==='out'||kind==='detonate'||pulls;
        const inward=pulls?-Math.min(1,len/32):1;
        const vx=radial?dx/len*inward:kind==='release'?1:0;
        const vy=radial?dy/len*(pulls?inward:.6):kind==='crush'?1:kind==='release'?-.17:-1;
        p.vx=Math.max(-320,Math.min(320,(p.vx||0)+vx*speed));
        p.vy=Math.max(-340,Math.min(280,(p.vy||0)+vy*speed));
      }
      if(q.propMarks&&q.propMarks.length<12&&(op||impulse||m==='wet'||m==='frozen')){
        q.propMarks.push({x:p.x-x,y:p.y-y,t:q.age,size:Math.min(18,p.R||8)});
      }
      if(op)damage({name:d.name,key:d.id,x,y,op},p,.95/Math.sqrt(d.pulses.length));
      if(!p.dead&&['wet','hot','charged','frozen'].includes(m)&&!q.coated.has(p)){
        q.coated.add(p);coat({prop:p,kind:m,x,y,name:d.name,age:0,next:.8,dur:m==='frozen'?14:m==='charged'?2:5});
      }
    }
  }
  function install({LIST,mkFx,targets,apply,pose,world,sound,report,lite,secondary,impact}){
    function flight(q){
      if(q.d.key!=='anivia'||q.age<q.d.at*.36||q.flightDone)return;
      const d=q.d,travel=smooth((Math.min(q.age,d.at)-d.at*.36)/(.64*d.at));
      const left=q.flightX,right=-152*(1-travel);q.flightX=right;
      // Sweep the ice orb's previous/current centers so slow frames cannot skip the path.
      for(const o of targets(q.x-76,q.y,105)){
        if(!o.bd||!o.seg?.connected||o.seg.gone||q.flightSeen.has(o.bd))continue;
        const dx=o.x-q.x,dy=o.y-q.y;
        if(dx>=-d.w||dx<left-24||dx>right+24||Math.abs(dy)>21)continue;
        const k={key:d.id,name:d.name,x:q.x,y:q.y,dir:1};
        if(apply(o,'slow',1.5,k)){q.flightSeen.add(o.bd);apply(o,'bruise',4,k);}
      }
      if(q.age>=d.at)q.flightDone=true;
    }
    function pulse(q){
      const {d,x,y}=q,seen=new Set(),ring=d.key==='veigar';
      const candidates=targets(x,y,Math.hypot(d.w,d.h)+(ring?9:0));
      for(const o of candidates){
        if(!o.bd||!o.seg?.connected||o.seg.gone||seen.has(o.bd)||!contains(d,o.x-x,o.y-y))continue;
        if(ring&&q.marks.has(o.bd))continue;
        const k={key:d.id,name:d.name,x,y,dir:1};
        const before={x:o.x,y:o.y};
        let ok=false;
        for(const [mode,value] of d.actions){
          if(apply(o,mode,ring?Math.max(.01,q.end-q.age):value,d.key==='swain'&&mode==='pull'?{...k,x:x-158}:k))ok=true;
        }
        if(!ok)continue;
        if(d.key==='kennen'){
          const count=(q.stormStacks.get(o.bd)||0)+1;
          q.stormStacks.set(o.bd,count);
          // The first three accepted strikes build the mark. No second stun within this cast.
          if(count===3)apply(o,'hold',1.25,k);
        }
        // Repeated pulses renew the visual beat only. The cast applies recovery once per body.
        if(!q.responded.has(o.bd)){
          q.responded.add(o.bd);
          if(d.response)secondary?.(d.id,o,d.response);
        }
        if(d.control){
          if(!ring)for(const old of casts)if(old!==q&&old.d===d)old.marks.delete(o.bd);
          if(!ring)q.dur=q.age+14;
        }
        q.marks.set(o.bd,{o,before,t:q.age});
        seen.add(o.bd);
        if(seen.size>=6||d.actions[0][0]==='blink'||ring&&q.marks.size>=12)break;
      }
      if(seen.size&&d.shake)impact?.(d.shake*(q.index?.52:1));
      world(q);
      if(!ring||!q.index||seen.size)sound(d.material==='wet'?'splash':d.material==='charged'?'taser':d.material==='shear'?'slice':d.material==='impact'||d.material==='hot'?'boom':'whoosh');
      if(seen.size&&!q.index&&d.shake>=.13)sound(d.art==='fault'||d.art==='fracture'?'crunch':'thud');
      if(!q.index)report(d.name+(seen.size?' · '+seen.size+' hit':ring?' · perimeter active':' · no body contact'));
    }
    const casts=mkFx((q,dt)=>{
      if(!(dt>0))return;
      const {d}=q;
      flight(q);
      while(q.propMarks.length&&q.age-q.propMarks[0].t>.52)q.propMarks.shift();
      if(q.age>=q.end&&d.key==='veigar')return true;
      if(d.key==='veigar'){
        if(q.age>=q.next&&q.marks.size<12){pulse(q);q.index++;q.next=q.age+.09;}
      }else while(q.index<d.pulses.length&&q.age+1e-8>=d.at+d.pulses[q.index]){
        pulse(q);q.index++;
      }
      for(const [bd,m] of q.marks){
        if(!d.control&&q.age-m.t>d.life){q.marks.delete(bd);continue;}
        m.point=pose(m.o,d.control);
        if(!m.point)q.marks.delete(bd);
      }
      if(!d.control&&q.index===d.pulses.length&&!q.marks.size)q.dur=Math.min(q.dur,q.end+1.12);
      if(d.control&&d.key!=='veigar'&&q.index&&!q.marks.size)q.dur=Math.min(q.dur,d.at+.54);
    },(c,q)=>draw(c,q,lite()));
    for(const d of moves){
      LIST.push({id:d.id,n:d.name,desc:d.series+' · '+d.description,hint:'Side view · '+d.description,
        icon:'<path d="'+icons[d.key]+'"/>',
        cast(x,y){
          if(!Number.isFinite(x)||!Number.isFinite(y))return;
          const ring=d.key==='veigar';
          if(ring&&casts.some(q=>q.d===d&&Math.hypot(q.x-x,q.y-y)<10))return;
          if(casts.length>=32){
            const disposable=casts.findIndex(q=>!q.d.control&&q.index>=q.d.pulses.length);
            if(disposable<0){report('Active power limit · wait for a cast to finish');return;}
            casts.splice(disposable,1);
          }
          const end=d.at+(ring?14:d.pulses[d.pulses.length-1]+(d.key==='hole'?.5:0));
          casts.push({d,x,y,age:0,index:0,next:d.at,marks:new Map(),responded:new WeakSet(),propMarks:[],coated:new Set(),flightSeen:new WeakSet(),stormStacks:new WeakMap(),flightX:-152,flightDone:false,end,dur:ring?end:end+d.life});
        }});
    }
  }
  const pi=Math.PI,{sin,cos}=Math,white='#fffaf0',ink='#161227',night='#070712',gold='#ffd971';
  const pt=(g,r,x=0,y=0,sy=1)=>[x+cos(g)*r,y+sin(g)*r*sy];
  const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
  function draw(c,q,lite){
    const {d,age:t}=q,{key,color:k,w,h,at}=d;
    const p=smooth(t/at),dt=t-at,u=smooth(dt/.5),travel=smooth((t-at*.36)/(.64*at));
    const last=d.pulses[d.pulses.length-1],remain=clamp((q.dur-t)*3);
    const a=clamp(t*11)*remain*(key==='veigar'?1:clamp((last+.86-dt)*1.8));
    const count=lite?7:13;
    c.save();
    try{
      c.translate(q.x,q.y);c.lineCap='round';c.lineJoin='round';
      function line(points,col=k,width=2,alpha=a,fill=false){
        if(alpha<=.002)return;
        c.beginPath();for(let i=0;i<points.length;i++)c[i?'lineTo':'moveTo'](...points[i]);
        c.globalAlpha=clamp(alpha);
        if(fill){c.closePath();c.fillStyle=col;c.fill();}
        else{c.strokeStyle=col;c.lineWidth=width;c.stroke();}
      }
      const poly=(pts,col=k,alpha=a)=>line(pts,col,1,alpha,true);
      function oval(x,y,r,col=k,alpha=a,sy=1){
        if(r<=0||alpha<=.002)return;
        c.globalAlpha=clamp(alpha);c.fillStyle=col;c.beginPath();c.ellipse(x,y,r,r*sy,0,0,tau);c.fill();
      }
      function ring(x,y,r,col=k,width=2,alpha=a,sy=1,start=0,span=tau){
        if(r<=0||alpha<=.002)return;
        c.globalAlpha=clamp(alpha);c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.ellipse(x,y,r,r*sy,0,start,start+span);c.stroke();
      }
      function glow(x,y,r,col,alpha){
        if(alpha<.008||r<=0)return;
        const gradient=c.createRadialGradient(x,y,0,x,y,r);
        gradient.addColorStop(0,col);gradient.addColorStop(.42,col+'65');gradient.addColorStop(1,'transparent');
        oval(x,y,r,gradient,alpha);
      }
      function orb(x,y,r,col=k,alpha=a){
        if(r<=0||alpha<=.002)return;
        const g=c.createRadialGradient(x-r*.16,y-r*.22,0,x,y,r);
        g.addColorStop(0,white);g.addColorStop(.26,'#fff3e7');g.addColorStop(.68,col);g.addColorStop(.94,col);g.addColorStop(1,ink);
        glow(x,y,r*1.88,col,alpha*.69);
        oval(x,y,r*1.32,col,alpha*.18);oval(x,y,r,g,alpha);
        ring(x,y,r*.82,white,1.4,alpha*.8,1,3.4,.97);
      }
      function star(x,y,r,col=k,alpha=a,n=6,g=t){
        poly(curve(2*n,(z,i)=>pt(g+z*tau,i%2?r*.21:r,x,y)),col,alpha);
      }
      function ray(x,y,X,Y,width,col=k,alpha=a){
        const path=[[x,y],[X,Y]];
        if(!lite)line(path,col,width*2.12,alpha*.12);
        line(path,col,width*1.55,alpha*.24);line(path,col,width,alpha);
        line(path,white,width*.68,alpha*.4);line(path,white,width*.32,alpha);
        if(width>8){
          for(const sign of [-1,1]){
            const s=(t*2.4+.25*sign+1)%1,dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1;
            const nx=-dy/len*width*.58*sign,ny=dx/len*width*.58*sign;
            line([[x+dx*s+nx,y+dy*s+ny],[x+dx*s*.56+nx,y+dy*s*.56+ny]],white,1.4,alpha*.78);
          }
        }
      }
      function arc(x,y,X,Y,col=k,width=3,seed=0,alpha=a){
        const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1;
        const points=curve(12,(v,i)=>{
          const off=sin(i*23+Math.floor(t*16)+seed)*sin(v*pi)*13;
          return [x+dx*v-dy/len*off,y+dy*v+dx/len*off];
        });
        line(points,col,width*2.8,alpha*.29);line(points,col,width,alpha);line(points,white,width*.3,alpha);
        for(const i of [4,8])line([points[i],pt(seed+i,17,...points[i]),pt(seed+i+.39,26,...points[i])],col,1,alpha*.85);
      }
      function shard(x,y,r,g,col=k,alpha=a){
        const A=pt(g,r,x,y),B=pt(g+1.84,r*.35,x,y),C=pt(g-1.84,r*.35,x,y),D=pt(g+pi,r*.67,x,y);
        poly([A,B,D,C],col,alpha);poly([A,B,D],ink,alpha*.39);line([D,C,A],white,.9,alpha);
      }
      function debris(r,col=k,alpha=a){
        for(let i=0;i<count;i++){
          const v=(i*.618+t*1.57)%1,g=i*2.4;
          const [x,y]=pt(g,r*(.21+v*.9));
          shard(x,y+v*v*21,4+i%5,g+t,col,alpha*(1-v));
        }
      }
      const pass=-1+travel+smooth(dt/.23),px=w*pass;
      const beat=dt<0?0:dt-(d.pulses.reduce((prev,v)=>v<=dt?v:prev,0)||0);
      const flash=dt<0?0:1-smooth(beat/.28);
      // Charge filaments collapse into the actual emitter. A silhouette survives on low quality.
      if(dt<0&&['final','galick','spirit','death','lux','laguna','bang','emperor','red','blue','nova','black','strike'].includes(key)){
        const X=({final:-w+22,galick:-w,spirit:-w,death:-w,lux:-149,laguna:-123,bang:-144*(1-travel),emperor:-184*(1-smooth((t-at*.62)/(at*.38)))})[key]??0;
        const Y=key==='emperor'?-68*(1-smooth((t-at*.62)/(at*.38))):key==='laguna'?-69:0;
        const reach=(key==='death'?37:key==='emperor'?115:75);
        glow(X,Y,reach,k,a*.59*p);
        for(let i=0;i<count;i++){
          const g=i*2.399+t*(i%2?-1:1),v=(t*2.8+i*.38)%1;
          const f=curve(7,z=>pt(g+.31*z,reach*(1-v)*(1-z*.64)+3,X,Y));
          line(f,i%3?k:white,1+i%2,a*sin(v*pi)*p);
        }
      }
      if(a>.01&&['dragon','nami','wheel','tornado','fus','voice','breath'].includes(key)){
        for(let i=0;i<(lite?5:11);i++){
          const z=(i*.73+t*1.7)%1,g=i*2.399;
          const X=key==='tornado'?0:px*.79,Y=sin(g)*(h||45);
          const trail=curve(9,s=>[X-89*z-38*s,Y+(z+s)*sin(g*5)*13]);
          line(trail,i%2?k:white,1.5,a*sin(z*pi)*.74);
          oval(...trail[0],1.6+z*2,k,a*(1-z));
        }
      }
      if(a>.01&&['age','path','forest','fissure','chogath','brand','zyra','ravage'].includes(key)){
        const base=key==='age'||key==='forest'?61:key==='brand'?48:22;
        for(let j=0;j<count;j++){
          const X=(j/(count-1)-.5)*w*1.96,v=clamp(p*1.6-Math.abs(X)/w*.58);
          const fault=curve(6,(z,i)=>[X+(i%2?5:-4)*sin(j*3+i),base+(z-.5)*26*v]);
          line(fault,night,4,a*v);line(fault,k,1.2,a*v);
          if(flash>0)shard(X+sin(j)*14,base-54*(1-flash)*(.6+.4*sin(j)),4+j%5,j+t,k,flash);
        }
      }
      if(a>.002)switch(key){
        case 'push':
          for(let i=0;i<4;i++){
            const r=12+135*smooth((dt+.13-i*.065)/.32);
            ring(0,0,r,i===0?white:k,5-i,a*(1-u*.77));
            ring(0,0,r*.95,k,1,a*.53,.47);
          }
          if(dt>=0)debris(w,white);break;
        case 'pull':
          for(let i=0;i<count;i++){
            const g=t+i*tau/count;
            line(curve(13,v=>pt(g+.75*v,w*(1-v*.95)*(1-.53*u))),k,1.7,a*.85);
            shard(...pt(g,w*(1-(t*2+i/count)%1)),7,g+pi,white);
          }
          oval(0,0,13*p,ink);ring(0,0,15*p,white);break;
        case 'dragon':{
          const x=-218+180*travel+104*u,y=-44*sin(travel*pi);
          const spine=curve(32,v=>[x-194*v,y+sin(v*9-t*7)*v*62]);
          line(spine,'#153c63',49);line(spine,k,37);line(spine,'#83e5ff',17,a*.9);line(spine,white,5,a*.82);
          for(let i=4;i<spine.length;i+=4){const [X,Y]=spine[i];line([[X-12,Y-11],[X-2,Y-24],[X+13,Y-11]],'#99edff',2,a*.7);}
          for(let i=3;i<27;i+=3)ring(...spine[i],12,white,1,a*.73,.87,1.5,3);
          poly([[x-27,y+17],[x-41,y-21],[x-27,y-42],[x-8,y-20],[x+11,y-34],[x+21,y-17],[x+44,y-6],[x+24,y+4],[x+39,y+22],[x+1,y+29],[x-21,y+25]],'#176b9d');
          poly([[x-28,y-18],[x-14,y-26],[x+6,y-14],[x+32,y-10],[x+43,y-5],[x+11,y+2],[x+1,y+22],[x-27,y+13]],k);
          poly([[x+5,y+4],[x+34,y+4],[x+22,y+17],[x+1,y+18]],'#083c5b');
          line([[x-15,y-12],[x+3,y-8],[x+13,y-13]],white,3);oval(x+2,y-10,2.5,white,a);
          for(let j=0;j<3;j++){const X=x+9+j*7;poly([[X,y+4],[X+4,y+4],[X+2,y+10]],'#ddfaff',a*.92);}
          for(let j=0;j<(lite?4:8);j++){const g=j*2.4;oval(x-15+sin(g+t*6)*33,y+cos(g)*21,2+j%3,white,a*.75,1.6);}
          if(dt>=0)debris(68,white);break;}
        case 'forest':
          for(let i=-4;i<=4;i++){
            const x=i*26,v=smooth(p*1.45-Math.abs(i)*.1);
            const stem=curve(15,z=>[x+17*sin(z*6+i)*z,66-z*v*(139+22*cos(i))]);
            line(stem,'#473528',21);line(stem,'#966743',14);line(stem,gold,1.4);
            for(let j=8;j<=15;j+=3){
              const [X,Y]=stem[j],end=[X+26*sin(i+j),Y-24*v];
              line([[X,Y],end],'#593929',5);oval(...end,14*v,k,a*.85,.59);
            }
          }break;
        case 'inferno':
          for(let i=0;i<count;i++){
            const side=2*i/(count-1)-1;
            const flame=curve(22,z=>[-w+2*w*travel*z,side*h*(.21+.79*z)+sin(z*9+t*12+i)*8*z]);
            line(flame,'#9f2312',34,a*.68);line(flame,k,23);line(flame,gold,8,a*.87);line(flame,white,1.7,a*.55);
          }break;
        case 'warp':
          for(let i=0;i<5;i++){
            const arm=curve(24,v=>pt(i*tau/5+v*5-t*8,(7+70*v)*(1-.87*u)));
            line(arm,night,12);line(arm,k,2);
          }
          oval(0,0,25*p*(1-u),night);break;
        case 'final':{
          const gap=105*(1-smooth(t/(at*.68)));
          for(const side of [-1,1])orb(-w+22,gap*side,13+22*p);
          if(t>at*.63){
            const end=-w+2*w*smooth((t-at*.63)/(.37*at));
            ray(-w,0,end,0,112-38*u);
            // Dense white-gold core, broad corona and irregular golden outer flares.
            for(const side of [-1,1]){const z=curve(24,v=>[-w+(end+w)*v,side*(42+14*sin(v*21-t*26))*Math.sin(v*pi*.85)]);line(z,'#e9a820',16,a*.45);line(z,gold,4,a*.85);}
            for(let i=-2;i<=2;i++)line([[-w,i*12],[end,i*15+4*sin(t*20+i)]],white,2,a*.71);
            if(!lite)for(const side of [-1,1])arc(-w,side*30,end,side*36,gold,2,side);
          }break;}
        case 'hellzone':
          for(let i=0;i<12;i++){
            const g=i*2.4+t*.12,deploy=smooth(t/(at*.58)),v=smooth((dt+.23)/.23),r=(95+22*sin(i))*(.25+.75*deploy)*(1-v);
            const z=pt(g,r,0,0,.79);
            line([pt(g,r+v*37,0,0,.79),z],k,5,a*(1-v));orb(...z,8+i%4,k,a*(1-v));
          }
          if(dt>=0){star(0,0,92*flash,gold,a,15);star(0,0,64*flash,white,a,12);ring(0,0,72*u,white,4,a*(1-u));}break;
        case 'death':
          orb(-w,0,3+8*p);
          ray(-w,0,-w+2*w*smooth((dt+.09)/.09),0,4.7,k,a*(1-smooth(dt/.21)));
          star(0,0,22*flash,white,a,4,0);break;
        case 'bang':
          orb(-144*(1-travel),0,16+18*p+52*u);
          for(let i=0;i<4;i++)ring(0,0,w*u+4*i,white,1.4,a*(1-u*.8),.85,i+t,2.7);
          if(dt>=0)debris(w);break;
        case 'galick':{
          const end=-w+2*w*travel;
          ray(-w,0,end,0,76);
          for(const side of [-1,1])line(curve(24,v=>[-w+(end+w)*v,side*(30+7*sin(v*17-t*19))*sin(v*pi*.88)]),'#a842ee',9,a*.63);
          for(const side of [-1,1])line(curve(45,v=>[-w+(end+w)*v,side*31*sin(v*27-t*22)]),side<0?'#852bce':white,4);
          orb(-w,0,26*p);break;}
        case 'tri':
          for(let i=0;i<3;i++){
            const r=1-smooth((dt+.24-d.pulses[i])/.51);
            const triangle=[[0,-h*r],[-w*r,h*r],[w*r,h*r],[0,-h*r]];
            poly(triangle,k,a*.16);line(triangle,k,6);line(triangle,white,1.6);
          }
          if(flash)ring(0,28,w*(1-flash),white,3,a,.29);break;
        case 'black':
          star(0,0,19*p+59*flash,k,a,11,.1);star(0,0,14*p+51*flash,night,a,10,.2);
          for(let i=0;i<6;i++){
            const bolt=curve(12,(z,j)=>pt(i*tau/6+sin(j*8+i)*.17,z*(21+70*flash)));
            line(bolt,k,8);line(bolt,night,5);
          }break;
        case 'red':
          orb(0,0,7+17*p);ring(0,0,20+86*u,k,8,a*(1-u*.71));
          if(dt>=0)for(const side of [-1,1])ring(0,0,22+85*u,'#ff888f',3,a*(1-u),.92,side*t,pi*.9);
          for(let i=0;i<count;i++)line([pt(i*2.4,18+65*u),pt(i*2.4,23+104*u)],i%2?k:white,3);
          break;
        case 'blue':
          glow(0,0,62*p,'#287cff',a*.7);oval(0,0,42*p,'#0b1e75');orb(0,0,27*p);
          for(let i=0;i<count;i++){
            const g=i*2.4+t*4;
            line(curve(20,z=>pt(g+z*1.85,w*(1-.77*z))),i%2?k:'#95ffff',i%3+1,a*.8);
            shard(...pt(g,111-84*((t*1.64+i/count)%1)),7,g,ink);
          }break;
        case 'age':
          for(let i=-9;i<=9;i++){
            const f=smooth(p*1.6-Math.abs(i)*.066),x=i*16;
            poly([[x-15,65],[x-8,65-85*f],[x+4,65-(99+24*cos(i))*f],[x+15,65]],i%2?k:'#5896d7');
            line([[x-8,65-85*f],[x+4,65-(99+24*cos(i))*f],[x+11,48]],white,2);
          }
          ring(0,57,w*p,white,3,a,.14);break;
        case 'fist':{
          const x=-200+168*travel+111*u;
          // A huge fist-shaped head with a continuous, widening fire column behind it.
          for(let i=-3;i<=3;i++){const path=curve(22,z=>[x-164*z,i*(14+7*z)+sin(z*11+i+t*17)*13*z]);line(path,'#a82a16',29,a*.65);line(path,k,19);line(path,gold,6,a*.86);}
          poly([[x-75,-29],[x-18,-51],[x+20,-45],[x+35,-29],[x+35,36],[x+5,50],[x-29,43],[x-76,24]],'#bd3115');
          poly([[x-68,-24],[x-19,-42],[x+22,-34],[x+29,31],[x-15,41],[x-68,18]],k);
          for(let j=0;j<4;j++){oval(x+23,j*21-32,16,gold,a,.73);ring(x+23,j*21-32,16,'#ffedb0',2,a,.73);}
          line([[x-34,-14],[x+1,-7],[x-11,16],[x-37,15]],'#a92d17',8);
          line([[x-30,-16],[x+2,-8],[x-10,14]],gold,2,a*.9);break;}
        case 'emperor':{
          const gather=smooth(t/(at*.62)),launch=smooth((t-at*.62)/(at*.38)),X=-184*(1-launch),Y=-68*(1-launch),r=13+95*gather+34*u;
          if(launch<1)for(let j=0;j<(lite?3:5);j++){const g=j*tau/5-t*5,z=curve(22,v=>pt(g+v*5,144*(1-v)*(1-launch),-184,18-86*v,.43));line(z,'#c92c18',16,a*(1-launch));line(z,gold,5,a*(1-launch));}
          for(let i=0;i<count;i++){
            const g=t*2+i*tau/count;
            poly([pt(g-.23,r*.81,X,Y),pt(g+.28,r*1.18,X,Y),pt(g+.19,r*.91,X,Y)],i%2?gold:k);
          }
          glow(X,Y,r*1.48,'#ff5b19',a*.66);orb(X,Y,r,'#ff671e');
          for(let j=0;j<(lite?3:5);j++)ring(X,Y,r*(.52+j*.085),j%2?'#fff4a6':'#f58a22',3,a*.74,.98,t*3+j*.9,1.6);
          if(dt>=0){ring(0,0,w*u,gold,5,a*(1-u));ring(0,0,w*u*.94,k,2,a*(1-u),.82);}
          break;}
        case 'wheel':{
          const x=-136+136*travel+89*u;
          for(let i=0;i<5;i++)ring(x,0,62-i*4,i%2?'#226cca':k,8,a,1,t*10+i*.4,4.85);
          poly(curve(24,(v,i)=>pt(t*10+v*4.9,62+(i%2?4:-5),x,0)),k,a*.15);
          ring(x,0,65,white,4,a,1,t*10,5.3);
          for(let i=0;i<9;i++)oval(...pt(t*10-i*.14,61+i,x),3+i%4,white);
          break;}
        case 'spirit':
          ray(-w,0,px,0,11,k,a*(1-u*.8));orb(px,0,17);
          ring(px-16,0,24,white,2,a,.98,1.5,3);
          for(let i=-2;i<=2;i++)line([[px-67,i*6],[px,i*3]],white,1);break;
        case 'lux':
          line([[-w,0],[w,0]],k,1.5,a*.82);
          for(const side of [-1,1])ring(-149,0,41*p,white,2,a,.88,side*pi/2+t,2.38);
          star(-149,0,32*p,k,a,8);
          if(dt>=0){
            const bands=['#ff6781','#ffc357','#f7ff80','#4ce4d4','#8196ff','#d57cff'];
            bands.forEach((v,i)=>line([[-w,(i-2.5)*3],[w,(i-2.5)*7]],v,8,a*(1-u)));
            ray(-w,0,w,0,34,white,a*(1-u));
            for(const side of [-1,1])line([[-w,side*20],[w,side*20]],'#fff7c3',2,a*(1-u));
          }break;
        case 'nami':{
          const x=px*.75;
          const lip=curve(25,z=>[x-108+117*z,53-112*sin(z*pi*.62)]);
          const curl=curve(23,z=>[x+9+47*sin(z*4.75),-63+34*z+26*(1-cos(z*4.75))]);
          poly([...lip,...curl,[x+11,58]],'#116182');line(lip,k,14);line(curl,'#c0fff5',9);
          line(curve(22,v=>[x-108+120*v,47-83*sin(v*pi*.62)]),'#65e7df',4,a*.72);
          for(let i=0;i<7;i++)line(curve(17,z=>[x-128+130*z,52-11*i*z+sin(z*9+t*6)*5]),k,2);
          for(let i=0;i<count;i++)oval(x+21+sin(i)*34,-55+cos(i+t*5)*17,2+i%4,white);
          break;}
        case 'veigar':
          ring(0,0,w*p,k,8,a*.45);ring(0,0,w*p,white,1.4);
          // Raised dark obelisks emphasize the perimeter-only trap, leaving the center readable.
          for(let j=0;j<6;j++){const g=j*tau/6,[X,Y]=pt(g,w*p);poly([[X-8,Y],[X-5,Y-30*p],[X,Y-42*p],[X+6,Y-29*p],[X+8,Y]],'#251940',a*.91);line([[X-5,Y-30*p],[X,Y-42*p],[X+6,Y-29*p],[X+8,Y]],k,2,a);}
          for(let i=0;i<6;i++){
            const g=tau*i/6,[X,Y]=pt(g,w*p);
            shard(X,Y,22,g,ink);shard(X,Y,13,g,k);
            line(curve(12,z=>pt(g+z*tau/6,w*p+sin(z*12+t*7)*4)),k,2);
          }break;
        case 'anivia':
          orb(-152*(1-travel),0,29*(1-u));
          if(dt<0){const X=-152*(1-travel);for(let j=0;j<(lite?3:6);j++){const v=(t*3+j*.19)%1;shard(X-10-v*43,((j%3)-1)*10*v,4+3*v,-.5,k,a*(1-v));}}
          for(let i=0;i<8;i++){
            const g=t*4+i*tau/8;
            shard(...pt(g,19+35*u,-152*(1-travel)),17,g,k);
          }
          if(dt>=0){ring(0,0,56*u,white,3,a*(1-u));for(let j=0;j<(lite?5:9);j++)shard(...pt(j*tau/9,56*u),8*(1-u)+2,j*tau/9,k,a*(1-u));}break;
        case 'swain':{
          const x=dt<0?-155+238*smooth(t/.34)-83*smooth((t-.34)/.27):-94*u;
          for(let i=-2;i<=2;i++){
            const path=curve(16,z=>[x-44+133*z-83*z*z*z,29*i*(1-z*.61)+7*sin(z*pi)]);
            line(path,'#810e2d',16,a*.74);
            line(path,ink,9);line(path,k,4);shard(...path[path.length-1],7,pi);
          }
          poly([[x-108,0],[x-38,-47],[x+3,-21],[x-6,29],[x-43,48]],'#971832',a*.78);
          line([[-158,0],[x-20,0]],k,8,a*.63);
          if(dt>=0)for(const {point} of q.marks.values()){if(!point)continue;const X=point.x-q.x,Y=point.y-q.y;const tether=curve(19,v=>[-158+(X+158)*v,Y*v+sin(v*pi)*12*sin(t*12)]);line(tether,'#48122d',9,a*.75);line(tether,'#ff5576',2.5,a*.9);}
          break;}
        case 'zyra':
          for(const side of [-1,1]){
            const root=curve(30,z=>[-w+2*w*p*z,side*17*sin(z*14-t*3)]);
            line(root,'#1d3927',17);line(root,'#52934f',10);line(root,'#a7d269',1.7,a*.78);
            for(let i=2;i<31;i+=3)shard(...root[i],12,-pi/2+side*.44,k);
          }break;
        case 'brand':
          ring(0,46,39,k,3,a,.35);ring(0,46,39*p,gold,1,a,.35);
          if(dt>=0)for(let i=-4;i<=4;i++){
            const flame=curve(20,z=>[i*8*(1-z*.6)+sin(z*9+i+t*19)*7,60-z*(158+19*sin(t*23+i))*smooth(dt/.09)]);
            line(flame,'#b52a16',23,a*.68);line(flame,k,16);line(flame,gold,8);line(flame,white,2);
          }break;
        case 'wish':
          for(let i=-3;i<=3;i++){
            const x=i*55,y=-129+125*p+37*u;
            ray(x,-156,x,y,3,k,a*.57);star(x,y,15+7*sin(t*7+i),white,a,4,0);
            ring(x,y+13,21*u,k,2,a,.34);
          }break;
        case 'kennen':
          glow(0,0,w*p,'#6849c2',a*.42);
          ring(0,0,w*p,k,5,a*.74);ring(0,0,w*p,white,1,a*.64);
          for(let i=0;i<3;i++){
            ring(0,0,w*p-i*5,k,3,a,1,t*4+i*2,4.2);
            arc(...pt(t*4+i*2,w*p),0,0,i%2?white:k,2+flash*2,i);
          }
          // Each accepted target receives its own visible three-mark counter and strike.
          for(const [body,mark] of q.marks){
            if(!mark.point)continue;
            const X=mark.point.x-q.x,Y=mark.point.y-q.y,age=t-mark.t,stacks=Math.min(3,q.stormStacks.get(body)||0),fade=clamp(1-age/.45)*remain;
            for(let j=0;j<3;j++){const xx=X+(j-1)*11,yy=Y-34;poly([[xx,yy-4],[xx+4,yy],[xx,yy+4],[xx-4,yy]],j<stacks?'#fff2aa':'#413766',.84*remain);}
            if(fade>0){arc(X-23,Y-69,X,Y,'#b9a8ff',4,stacks,fade);if(stacks===3)star(X,Y,28,white,fade*.85,6);}
          }break;
        case 'chogath':
          ring(0,24,w,k,2,a,.36);
          for(let i=-4;i<=4;i++){
            const x=i*12,Y=27-(67+28*cos(i))*smooth((dt+.09)/.17);
            poly([[x-12,34],[x+sin(i)*14,Y],[x+12,34]],'#542457');
            line([[x-9,31],[x+sin(i)*14,Y],[x+2,Y+15]],k,3);
          }break;
        case 'fissure':
          for(let i=0;i<15;i++){
            const x=-w+21*i,v=clamp(p*2-i/14),y=21-v*(41+13*sin(i*3));
            poly([[x-13,27],[x-12,y+4],[x+6,y-6],[x+13,24]],i%2?'#724532':'#402f35');
            poly([[x-12,y+4],[x+6,y-6],[x+1,17],[x-13,27]],'#a16b42',a*.62);
            line([[x-12,y+4],[x+6,y-6],[x+12,18]],gold,2);
            line([[x-7,y+8],[x+2,y+13],[x-4,19]],k,1.3);
          }break;
        case 'hole':
          oval(0,0,w*p,night,a*.89);
          ring(0,0,w*p,'#6c45b6',5,a*.65,.97);
          for(let i=0;i<(lite?5:9);i++){
            const spiral=curve(31,z=>pt(i*.71-t*4+z*5,w*p*(1-z*.8),0,0,.72));
            line(spiral,i%2?'#553798':k,8,a*.52);line(spiral,i%3?gold:white,1.2);
          }
          oval(0,0,40*p,'#020208');ring(0,0,43*p,'#bf8aff',3,a*.88);ring(0,0,77*p,k,3,a,.16);
          for(let j=0;j<(lite?5:10);j++){const v=(t*.74+j*.31)%1,g=j*2.4-t*3;shard(...pt(g,w*p*(1-v)*.9+7),3+4*(1-v),g,'#776b92',a*(1-v));}break;
        case 'strike':
          ring(0,0,w,k,1.4,a,.79);ring(0,0,w*(1-p),gold,2,a,.79);
          for(let i=0;i<8;i++)line([pt(i*pi/4,33),pt(i*pi/4,46)],gold,1);
          if(dt>=0){ray(0,-198,0,0,51*(1-u)+1,k,a*(1-u));star(0,0,72*flash,white,a,9);debris(53,gold);}break;
        case 'path':
          for(let i=0;i<17;i++){
            const x=-w+i*18,v=clamp(p*2-i/16);
            shard(x,5,32*v,-1.33,i%2?k:'#509ada');
            line([[x-12,23],[x,7],[x+8,13]],white,1.3,a*v);
          }break;
        case 'tornado':
          for(let i=0;i<11;i++){
            const r=(12+4*i)*p,Y=66-i*13,X=sin(i*.36+t*7)*9;
            ring(X,Y,r,i%2?k:white,4,a*.85,.32,t*10+i*.31,5.3);
            shard(...pt(t*8+i,r,X,Y,.38),6,t+i,'#967954');
          }break;
        case 'laguna':
          if(dt<0){orb(-123,-69,16*p);line([[-123,-69],[0,0]],k,1,a*p);}
          else{arc(-123,-69,0,0,k,9,3,a*(1-u));arc(-129,-54,0,0,white,2,1,a*(1-u));star(0,0,52*flash,k,a,8);}
          break;
        case 'ravage':
          for(let i=0;i<count;i++){
            const g=i*tau/count;
            const arm=curve(19,z=>pt(g+.21*sin(z*5+t*4),w*p*z));
            line(arm,'#183640',22);line(arm,k,14);line(arm,'#a1d7b0',3,a*.66);
            for(let j=4;j<19;j+=4)oval(...arm[j],2.7,'#f9d89e');
            shard(...arm[19],14,g,k);
          }break;
        case 'fus':
          for(let i=0;i<3;i++){
            const v=smooth((dt+.33-i*.058)/.39),X=-w+2*w*v;
            ring(X,0,8+v*49,k,3,a*(1-u*.8),1.23,-1.46,2.92);
            line([[-w,0],[X,34*v],[X,-34*v],[-w,0]],white,1,a*.33);
          }break;
        case 'dark':
          oval(0,-138*(1-p),22,night,a,1.48);
          for(const side of [-1,1]){
            const x=side*w*smooth((dt+.06)/.26);
            const crest=curve(18,v=>[side*w*v,23-(32+44*flash)*Math.sin(v*pi)*(1-.25*u)+Math.sin(v*21)*8]);
            poly([[0,25],...crest,[side*w,27]],night,a*smooth((dt+.06)/.15));
            line(crest,'#b6a1fe',2,a*smooth((dt+.06)/.15));
            poly([[0,16],[x*.61,-11],[x,-73*flash],[x+side*14,18],[0,28]],night);
            line([[0,14],[x*.61,-8],[x,-73*flash]],white,2.5);
          }
          if(dt>=0){debris(w,ink);ring(0,14,w*smooth(dt/.29),white,2,a,.32);}break;
        case 'shriek':
          // Four separate upward bursts; a narrow origin opens into a wide spectral canopy.
          for(let j=0;j<d.pulses.length;j++){
            const age=dt-d.pulses[j],z=smooth((age+.045)/.17),fade=clamp(1-age/.28)*clamp((age+.045)*28)*remain;
            if(age<-.045||age>=.28)continue;
            const canopy=curve(20,v=>[sin((v-.5)*pi)*w*z,72-(143+9*sin(v*15+j))*z+20*Math.abs(v-.5)]);
            poly([[0,72],...canopy,[0,72]],night,fade*.85);line(canopy,'#ac9bdc',3,fade);
          }
          for(let i=-2;i<=2;i++){
            const x=i*21,Y=65-145*p-24*flash+9*sin(i*3+t*9);
            const stem=curve(18,z=>[x*z+sin(z*7+i)*7,72+(Y-72)*z]);line(stem,'#211a39',26,a*.84);line(stem,night,16,a);
            oval(x,Y,15,'#c7c7e6',a,1.35);oval(x,Y+7,6,night,a,1.35);
            for(const side of [-1,1])oval(x+6*side,Y-6,3.1,night,a);
          }break;
        case 'optic':{
          const end=-w+2*w*travel;
          poly([[-w,-5],[end,-16],[end,16],[-w,5]],'#b00c39');ray(-w,0,end,0,13,'#ff284f');
          // Concussive ruby beam: no orange thermal flame or burning trail.
          line([[-w,0],[end,0]],'#ffb3c1',3,a*.85);
          for(let i=0;i<4;i++)ring(end-i*7,0,15+i*3,white,1,a*.79,.89,-1.3,2.6);break;}
        case 'web':
          for(let i=-2;i<=2;i++)line(curve(15,z=>[-139+139*p*z,i*9*z+sin(z*9)*3]),k,1.5);
          for(let i=0;i<8;i++){
            const g=tau*i/8;
            line([[0,0],pt(g,31*p)],white,1.2);
            for(const r of [11,21,31])line([pt(g,r*p),pt(g+.39,(r-4)*p),pt(g+.785,r*p)],k,1.1);
          }break;
        case 'voice':
          for(let i=0;i<9;i++){
            const v=((t*1.6+i/9)%1)*p;
            ring(-w+2*w*v,0,8+v*41,k,2.5,a*(1-v*.5),1.36);
          }
          line(curve(54,z=>[-w+2*w*p*z,sin(z*47-t*18)*z*39]),white,2);break;
        case 'nova':
          for(let i=0;i<count*2;i++){
            const g=i*tau/(count*2),r=(39*p+99*u)*(1+.11*sin(i*7+t*9));
            poly([pt(g-.18,r*.61),pt(g+.16,r),pt(g+.24,r*.57)],i%2?k:'#ef4c1e');
          }
          orb(0,0,33*p+72*u,gold);ring(0,0,w*u,white,3);break;
        case 'tempest':
          for(let i=-4;i<=4;i++)oval(i*21,-86+sin(i+t*4)*7,29,'#424869',a*.86,.56);
          for(let i=0;i<3;i++){
            const f=clamp(1-Math.abs(dt-d.pulses[i])/.25);
            if(f){
              arc(48*i-66,-83,(i-1)*63,23,k,6,i,a*f);
              for(const {point} of q.marks.values())if(point)arc(48*i-66,-83,point.x-q.x,point.y-q.y,white,2,i+2,a*f);
            }
          }break;
        case 'bamf':
          for(let i=0;i<count;i++){
            const g=i*2.4,r=13*p+38*u;
            oval(...pt(g,r),9+8*sin(i+1)**2,i%2?k:ink,a*.81);
          }
          star(0,0,46*flash,white,a,7);break;
        case 'hex':
          for(const side of [-1,1]){
            const ribbon=curve(31,z=>[-158+158*z*p,side*(47-38*z)*sin(z*11+t*6)]);
            line(ribbon,k,9,a*.56);line(ribbon,'#ffb1d2',2);
            orb(...ribbon[ribbon.length-1],11);ring(0,0,41*u,k,3,a,1,side*t,pi);
          }break;
        case 'vision':
          for(const side of [-1,1]){
            const end=-w+2*w*travel;
            ray(-w,side*4,end,side*4,6.5,k);
            line([[-w,side*4],[end,side*4]],'#fff4ce',1.6,a*.95);
          }
          if(dt>=0)star(0,0,15+14*flash,gold,a,5);break;
        case 'breath':
          poly([[-w,0],[w*(2*travel-1),-h*travel],[w*(2*travel-1),h*travel]],'#6daff0',a*.48);
          for(let i=-3;i<=3;i++){
            const stream=curve(20,z=>[-w+2*w*z*travel,z*travel*(i*14+sin(z*16+t*10+i)*9)]);
            line(stream,'#619fcf',10,a*.36);line(stream,k,6,a*.66);line(stream,white,1.8,a*.9);
          }
          for(let i=0;i<count;i++){
            const v=(i/count+t*2)%1,X=-w+2*w*v*travel,Y=h*sin(i*4)*v*travel;
            line([[X-22,Y*.76],[X,Y]],white,1.6);shard(X,Y,7*v+3,t+i,k);
          }break;
        case 'clap':
          for(const side of [-1,1]){
            const X=side*116*(1-p);
            line([[X+33*side,-37],[X,0],[X+33*side,37]],k,13);
            line([[X+33*side,-37],[X,0],[X+33*side,37]],white,4);
          }
          if(dt>=0){
            const spread=smooth(dt/.24);
            ring(0,0,w*spread,k,6);ring(0,0,w*spread,white,2,a,.46);
            for(let i=0;i<count;i++)line([pt(i*tau/count,w*spread*.5),pt(i*tau/count,w*spread)],white,2,a*.76);
            star(0,0,57*flash,k,a,11);
          }
          break;
      }
      // These short traces originate at a real prop contact, even if the prop broke on impact.
      for(const site of q.propMarks||[]){
        const z=clamp((t-site.t)/.52);
        for(let j=0;j<(lite?2:4);j++){
          const g=j*2.39+site.x;
          const X=site.x+cos(g)*z*(site.size+24),Y=site.y-80*z*(1-z)+sin(g)*z*12;
          if(d.material==='wet')oval(X,Y,2,k,1-z,1.7);
          else shard(X,Y,3+j,g+z*4,j%2?k:white,1-z);
        }
      }
      function finish(x,y,age,before){
        const z=clamp(age/d.life),fade=(1-z)*remain,r=d.spread;
        const X=before.x-q.x,Y=before.y-q.y;
        const rush=1-(1-clamp(age/.55))**3,pop=1-smooth(age/.29);
        const n=lite?6:11;
        // Burst expands at the contact site while residue follows the simulated body.
        if(pop>0){
          glow(X,Y,r*(.58+.68*rush),k,pop*.82);
          if(d.shake>=.13)star(X,Y,r*(.25+.36*rush),white,pop*.8,9,.18);
        }
        switch(d.art){
          case 'pressure':
            for(let j=0;j<3;j++){
              const stride=smooth((age-.067*j)/.66);
              ring(X,Y,r*stride,j===1?white:k,4-j,fade*(1-stride),key==='voice'?.69:1);
            }
            for(let i=0;i<n;i++){
              const g=i*2.4;
              line([pt(g,r*z*.61,x,y),pt(g,r*z*.89,x,y)],white,1.3,fade*.74);
            }break;
          case 'infall':
            for(let i=0;i<n;i++){
              const g=t*4+i*tau/n;
              const f=curve(12,v=>pt(g+v*(key==='hole'?2.8:1.2),r*(1-.88*v)*fade,x,y,.78));
              line(f,i%2?k:ink,2,fade*.8);oval(...f[0],3,k,fade);
            }break;
          case 'surf':
            for(let j=0;j<n;j++){
              const side=j%2?-1:1,v=clamp(age/(.55+.047*j));
              const splash=curve(9,w=>{
                const f=v*(.61+.39*w);
                return [X+side*r*f*(.45+.05*j),Y-(112+13*j)*f*(1-f)+67*f*f];
              });
              line(splash,k,4,(1-v)*fade);line(splash,white,1.3,(1-v)*fade);
              const [dx,dy]=splash[9];oval(dx,dy,3,white,(1-v)*fade,1.4);
              if(v===1&&j<4)ring(dx,dy,24*z,k,1.3,fade,.22);
            }break;
          case 'bark':case 'snare':
            for(let j=0;j<(lite?3:5);j++){
              const g=j*tau/5+age;
              const tendril=curve(16,v=>pt(g+v*4.6,r*(1-v*.68)*(1-.58*rush),x,y,1.23));
              line(tendril,key==='web'?white:ink,key==='web'?1:5,fade);
              line(tendril,k,1.3,fade);
              if(key!=='web')shard(...tendril[0],7,g+1.4,k,fade);
            }break;
          case 'rift':
            for(let i=0;i<n;i++){
              const v=(i*.41+age*.83)%1,g=i*2.4;
              const px=x+cos(g)*v*r,py=y+sin(g)*v*r-age*17;
              oval(px,py,6+12*v,i%2?k:night,fade*(1-v)*.75);
              ring(px,py,9+12*v,k,1,fade*(1-v),1,g,1.71);
            }
            if(key!=='shriek')for(const side of [-1,1])
              line(curve(16,v=>[X+(x-X)*v,Y+(y-Y)*v+side*22*sin(pi*v)]),k,2,pop);
            break;
          case 'jet':case 'helix':case 'pin':
            for(let i=0;i<(lite?4:8);i++){
              const v=(age*1.66+i*.19)%1,g=i*2.4;
              const dx=key==='tornado'?sin(g)*r*.48:r,dy=key==='tornado'?-r:sin(g)*r*(d.art==='pin'?.12:.36);
              const streak=curve(12,b=>{
                const s=v*(.28+.72*b);
                return [x+dx*s,y+dy*s+(d.art==='helix'?sin(8*s+g+t*6)*r*.24:0)];
              });
              line(streak,i%3?k:white,1.2+i%3,fade*(1-v)*.89);
            }
            if(d.material==='hot'||d.material==='heat')glow(x,y,32,k,fade*.67);
            break;
          case 'embers':
            glow(x,y,r*.62,k,.7*fade);
            for(let i=0;i<n;i++){
              const v=(age*.95+i*.61)%1,g=i*2.4;
              const X0=x+sin(g)*(13+v*27),Y0=y+cos(g)*12-v*r*.85;
              const tongue=curve(8,s=>[X0+sin(s*5+t*11+i)*s*9,Y0-s*(15+8*cos(g))]);
              line(tongue,'#d63714',7,fade*(1-v)*.68);line(tongue,gold,2.1,fade*(1-v));
              oval(X0,Y0-33,1.7,white,fade*(1-v));
            }break;
          case 'burst':case 'fracture':
            for(let i=0;i<n;i++){
              const g=i*2.4+X*.01;
              const zig=curve(8,(v,j)=>pt(g+(j%2?.11:-.11),r*(rush*.64+v*.38),X,Y));
              if(d.art==='fracture'){line(zig,k,5,fade*(1-z));line(zig,night,3,fade);}
              else shard(...zig[5],8*fade+2,g,i%2?k:white,fade);
            }
            ring(X,Y,r*rush,k,3,fade*(1-rush));break;
          case 'fault':
            for(let i=0;i<n;i++){
              const f=clamp(age/(.67+.05*i)),vx=sin(i*5.3);
              const B=X+r*vx*f,C=Y+61*f*f-(125+8*i)*f*(1-f);
              shard(B,C,4+i%8,t*4+i,i%2?k:'#986547',fade*(1-f));
              oval(B,Y+51,7+14*z,k,fade*f*.26,.41);
            }break;
          case 'rime':
            for(let i=0;i<n;i++){
              const g=i*tau/n,z0=r*(.2+.58*rush);
              const root=pt(g,z0*.44,x,y);
              line([[x,y],pt(g,z0,x,y)],k,2,fade);
              for(const side of [-1,1])line([root,pt(g+side*.28,z0*.77,x,y)],white,1,fade);
              shard(...pt(g,z0,x,y),6,g,white,fade);
            }break;
          case 'prism':
            for(let i=0;i<n;i++){
              const g=i*tau/n;
              const col=key==='lux'?['#ff92cc','#fffda1','#77e7ff','#c28fff'][i%4]:gold;
              const tip=pt(g,r*rush,X,Y);
              line([pt(g,r*rush*.51,X,Y),tip],col,2,fade*(1-z));
              star(tip[0],tip[1]+29*z,5,col,fade,4,g);
            }break;
          case 'seal':
            for(let i=0;i<4;i++)shard(...pt(i*pi/2+t,r*(.6+.4*rush),x,y),10,t+i*pi/2,k,fade);break;
          case 'mend':
            for(let j=0;j<3;j++){
              const v=(age*.8+j/3)%1;
              ring(x,y+32-v*77,r*sin(v*pi),k,2,fade*sin(v*pi),.24);
              star(x+sin(t*5+j)*21,y+19-v*63,7,gold,fade,4,0);
            }break;
          case 'arcs':
            for(let j=0;j<(lite?2:4);j++){
              const g=j*2.4+age*4;
              arc(x,y,...pt(g,r*fade,x,y),k,1.7,j,fade*.84);
              star(...pt(g,r*fade,x,y),6,white,fade,4,g);
            }break;
        }
      }

      // Source-specific contact choreography. These are material silhouettes, not a shared particle burst.
      // World-space contact X/Y stays fixed; x/y follows the accepted live target.
      function signatureContact(x,y,age,before){
        const X=before.x-q.x,Y=before.y-q.y, e=smooth(age/.55), f=clamp(1-age/d.life)*remain;
        if(f<.008)return;
        const L=(points,col=k,width=2,alpha=f)=>line(points,col,width,alpha);
        const P=(points,col=k,alpha=f)=>poly(points,col,alpha);
        const R=(cx,cy,r,col=k,width=2,alpha=f,sy=1,start=0,span=tau)=>ring(cx,cy,r,col,width,alpha,sy,start,span);
        const A=(g,r,cx=x,cy=y)=>pt(g,r,cx,cy);
        const n=lite?4:7;
        switch(key){
          case 'push': // Air shell sweeps away from the impact; bowed front, clear interior.
            for(let j=0;j<3;j++)R(X,Y,25+e*(100+j*17),white,3-j,f*(1-e),1,.15+j*.25,5.9);
            break;
          case 'pull': // Straight radial converging dust lanes, not a vortex.
            for(let j=0;j<n;j++){const g=j*tau/n,r=96*(1-e)+12;L([A(g,r+25),A(g,r),A(g+.07,r*.8)],white,2,f*(1-e));}break;
          case 'dragon': // Jaw-shaped water splash and falling scales.
            for(const s of [-1,1])L(curve(18,v=>[X+s*v*87,Y-55*sin(v*pi)+v*34]),'#8fe9ff',9*(1-e)+1,f);
            for(let j=0;j<n;j++)oval(x+sin(j*4)*29,y+e*45+j*3,3,k,f*(1-e),2.1);break;
          case 'forest': // Thick woody trunks split and root at the base of the target.
            for(const s of [-1,1]){const b=curve(16,v=>[x+s*(36-26*v)+sin(v*8)*5,y+48-88*v]);L(b,'#3c291c',13);L(b,'#ac8151',5);L([b[7],[b[7][0]+s*20,b[7][1]-17]],'#91b75e',5);}break;
          case 'inferno': // Ground-hugging flame sheet.
            P(curve(18,(v,i)=>[X+(v-.5)*190,Y+30-(i%2?12:58)*f]),'#9e2e15',f*.7);
            for(let j=0;j<n;j++)L(curve(9,v=>[X+(j-(n-1)/2)*22+sin(v*8+j)*10,Y+35-v*68*f]),gold,4,f);break;
          case 'warp': // Collapsing pinwheel at departure, inverted at arrival.
            for(let j=0;j<4;j++){L(curve(18,v=>A(j*pi/2+v*3,44*(1-v)*(1-e)+2,X,Y)),night,7,f);L(curve(18,v=>A(j*pi/2-v*3,34*v,x,y)),k,2,f*(1-e));}break;
          case 'final': // Wide gold jet exhausts in a pair of divergent wings.
            for(const s of [-1,1]){P([[X-95,Y+s*12],[X+85*e,Y+s*63],[X+15,Y+s*21]],gold,f*.65);L([[X-95,Y+s*8],[X+85*e,Y+s*63]],white,3,f);}break;
          case 'hellzone': // Several independent orb detonation sites converge.
            for(let j=0;j<n;j++){const g=j*2.399, r=54*(1-e);const [a,b]=A(g,r,X,Y);R(a,b,4+e*20,gold,2,f*(1-e));star(a,b,9*(1-e)+2,white,f,4,g);}break;
          case 'death': // Needle-sized through-line; no large blast.
            L([[X-60,Y],[X+75*e,Y]],'#ff4bad',2.5,f);R(x,y,4+e*8,k,1,f,.7);break;
          case 'bang': // Dense blue expanding shell with dark core.
            oval(X,Y,23+e*16,'#102a65',f*(1-e));R(X,Y,28+e*67,'#bce9ff',6*(1-e)+1,f);break;
          case 'galick': // Counter-rotating violet helices.
            for(const s of [-1,1])L(curve(24,v=>[X-70+v*150,Y+s*24*sin(v*tau*2-age*13)]),s>0?k:white,3,f);break;
          case 'tri': // Triangular compression imprint.
            for(let j=0;j<3;j++)L(curve(3,v=>A(v*tau-pi/2,(28+j*12)*(1+e*.6),X,Y)),j===1?white:gold,3-j*.6,f*(1-e));break;
          case 'black': // Jagged black core with crimson spatial fractures.
            for(let j=0;j<5;j++){const g=j*tau/5;const z=curve(7,(v,i)=>A(g+(i%2?.18:-.12),v*(36+58*e),X,Y));L(z,k,7,f*(1-e));L(z,night,4,f*(1-e));}break;
          case 'red': // Outward red crescent and opposite radial impulse.
            R(X,Y,12+e*92,'#ff3746',8*(1-e)+1,f);for(let j=0;j<n;j++){const g=j*tau/n;L([A(g,30+e*40,X,Y),A(g,54+e*65,X,Y)],k,2,f*(1-e));}break;
          case 'blue': // Inward spiral blue lens, distinct from Red.
            oval(x,y,11+5*(1-e),'#102b93',f);for(let j=0;j<4;j++)L(curve(20,v=>A(j*pi/2+v*4+age*8,60*(1-v)+5)),k,3,f);break;
          case 'age': // Broad connected sea-ice shelf.
            for(let j=-3;j<=3;j++){const a=X+j*21;P([[a-15,Y+28],[a-4,Y-36*f],[a+8,Y-45*f],[a+15,Y+28]],'#77c7ec',f*.72);L([[a-15,Y+28],[a+8,Y-45*f]],white,1.5,f);}break;
          case 'fist': // Knuckle-shaped burn pressure.
            for(let j=0;j<4;j++)R(X+22*e,Y-24+j*16,9+e*12,gold,2,f*(1-e),.7);L([[X-45,Y-29],[X-12,Y-33],[X+30,Y-25],[X+30,Y+30],[X-45,Y+27]],k,5,f*(1-e));break;
          case 'emperor': // Solar corona curls into a spreading firestorm.
            for(let j=0;j<n;j++){const g=j*tau/n;P([A(g-.16,30+e*52,X,Y),A(g+.22,70+e*60,X,Y),A(g+.37,34+e*57,X,Y)],j%2?gold:k,f*(1-e));}R(X,Y,32+e*57,gold,4,f*(1-e));break;
          case 'wheel': // A rolling crescent with foam on its leading edge.
            R(X+52*e,Y,47,k,11,f*(1-e),1,age*12,4.8);R(X+52*e,Y,53,white,3,f*(1-e),1,age*12,4.8);break;
          case 'spirit': // Compact cyan projectile wake.
            P([[X-99,Y],[X-23,Y-20*(1-e)],[X+37*e,Y],[X-23,Y+20*(1-e)]],k,f*(1-e));L([[X-84,Y],[X+37*e,Y]],white,3,f*(1-e));break;
          case 'lux': // Prismatic fan, not a generic thermal glow.
            ['#ff789e','#ffda66','#86ffe0','#87aaff','#dba4ff'].forEach((col,j)=>L([[X-70,Y],[X+75*e,Y+(j-2)*16*e]],col,3,f*(1-e)));break;
          case 'nami': // Breaking crest and trailing waterline.
            L(curve(24,v=>[X-76+v*160,Y+33-68*sin(v*pi*.9)]),k,12,f*(1-e));L(curve(24,v=>[X-76+v*160,Y+26-68*sin(v*pi*.9)]),white,4,f*(1-e));break;
          case 'veigar': // Rune-shaped stun locks.
            for(let j=0;j<4;j++){const g=j*pi/2;L([A(g-.14,22),A(g,37),A(g+.14,22)],k,3,f);R(x,y,28,white,1,f,.9,g,.55);}break;
          case 'anivia': // Fragmented ice orb, cold dust around the contact.
            for(let j=0;j<n;j++){const g=j*tau/n;shard(...A(g,8+e*43),9*(1-e)+3,g,k,f);R(...A(g,12+e*40),8,white,1,f*(1-e),.5);}break;
          case 'swain': // Four hooked crimson talons.
            for(let j=0;j<4;j++){const yy=y-25+j*16;L(curve(15,v=>[x-44+v*67,yy-24*sin(v*pi)]),'#5a1633',9);L(curve(15,v=>[x-44+v*67,yy-24*sin(v*pi)]),k,2);}break;
          case 'zyra': // Thorns grow along entwined vines.
            for(const s of [-1,1]){const z=curve(20,v=>[x+s*20*sin(v*tau+age),y+36-72*v]);L(z,'#356b44',6);for(let j=2;j<20;j+=4)shard(...z[j],7,s*.8,k,f);}break;
          case 'brand': // Vertical heat column leaves a narrow floor ring.
            R(X,Y+30,38,gold,4,f,.28);for(let j=-2;j<=2;j++)L(curve(10,v=>[X+j*12+sin(v*6+j)*5,Y+30-v*90*(1-e)]),j%2?k:gold,6,f*(1-e));break;
          case 'wish': // Healing starlight converges downward with no violent impact.
            for(let j=0;j<4;j++){const yy=y-50+e*56+j*9;star(x+sin(j*5)*16,yy,7,k,f,4,0);L([[x+sin(j*5)*16,yy-18],[x+sin(j*5)*16,yy-4]],white,1,f);}break;
          case 'kennen': // Orbiting lightning lattice.
            R(x,y,39,k,2,f,.75);for(let j=0;j<3;j++)arc(...A(age*8+j*tau/3,39),x,y,k,2,j,f);break;
          case 'chogath': // Upward serrated spikes.
            for(let j=-2;j<=2;j++){const a=X+j*19;P([[a-10,Y+27],[a+3,Y-40*(1-e)],[a+12,Y+27]],'#632253',f);L([[a-10,Y+27],[a+3,Y-40*(1-e)]],k,2,f);}break;
          case 'fissure': // Cracked stone ridgeline rather than radial particles.
            L(curve(12,(v,i)=>[X-95+v*190,Y+26+(i%2?8:-8)]),'#3a2a25',8,f);L(curve(12,(v,i)=>[X-95+v*190,Y+26+(i%2?8:-8)]),gold,1.6,f);break;
          case 'hole': // Black event core, violet accretion and curved debris.
            oval(X,Y,22,night,f);R(X,Y,24,gold,1.5,f);for(let j=0;j<5;j++)L(curve(24,v=>A(j*tau/5-v*6-age*8,78*(1-v)+8,X,Y)),k,4,f);break;
          case 'strike': // Solar column leaves a vertical white-hot imprint.
            L([[X,Y-155*(1-e)],[X,Y+12]],gold,11*(1-e)+1,f*(1-e));R(X,Y+20,12+e*43,gold,3,f,.32);break;
          case 'path': // A row of angled crystal teeth.
            for(let j=-4;j<=4;j++)shard(X+j*15,Y+16,18,-1.18,k,f*(1-e*.6));break;
          case 'tornado': // Lifted dust makes a tapering rotating funnel.
            for(let j=0;j<6;j++)R(x+sin(age*7+j)*8,y+33-j*14,12+j*6,k,2,f*(1-e),.28,age*8+j*.5,4.7);break;
          case 'laguna': // One branching downward electrical scar.
            arc(X-27,Y-78*(1-e),X,Y,k,5,13,f*(1-e));for(const s of [-1,1])arc(X,Y,X+s*36,Y+25,k,1.4,s,f*(1-e));break;
          case 'ravage': // Curved wet tentacle tips retract.
            for(let j=0;j<5;j++){const g=j*tau/5;const z=curve(16,v=>A(g+sin(v*5)*.4,(1-e)*v*66,X,Y));L(z,'#1b4241',10,f*(1-e));L(z,k,4,f*(1-e));}break;
          case 'fus': // Three separate curved shout fronts.
            for(let j=0;j<3;j++)R(X+e*72-j*19,Y,20+e*29,k,3-j*.5,f*(1-e),1.3,-1.4,2.8);break;
          case 'dark': // Black floor shock travels both directions.
            for(const s of [-1,1]){P([[X,Y+27],[X+s*85*e,Y+27],[X+s*47*e,Y-38*(1-e)],[X+s*12,Y+4]],night,f*(1-e));L([[X,Y+27],[X+s*47*e,Y-38*(1-e)]],white,2,f*(1-e));}break;
          case 'shriek': // Rising pale spectral faces, not impact sparks.
            for(let j=-1;j<=1;j++){const yy=Y-35-65*e;oval(X+j*20,yy,8,white,f*(1-e),1.4);oval(X+j*20,yy+4,3,night,f*(1-e),1.25);}break;
          case 'optic': // Ruby concussive pressure, deliberately no heat.
            P([[X-68,Y-8],[X+68*e,Y-20],[X+68*e,Y+20],[X-68,Y+8]],'#a8143d',f*(1-e));L([[X-68,Y],[X+68*e,Y]],k,6,f*(1-e));break;
          case 'web': // Radial web spokes with concentric silk anchors.
            for(let j=0;j<7;j++){const g=j*tau/7;L([[x,y],A(g,30)],white,1.5,f);L([A(g,17),A(g+tau/7,17)],white,1.1,f);}break;
          case 'voice': // Tall overlapping pressure lobes.
            for(let j=0;j<4;j++)R(X+55*e-j*16,Y,24+e*52,k,2,f*(1-e),1.45,-1.45,2.9);break;
          case 'nova': // White-hot expanding starburst with red fringe.
            star(X,Y,36+e*105,k,f*(1-e),12,.2);star(X,Y,25+e*75,white,f*(1-e),12,.2);break;
          case 'tempest': // Forks descend from multiple storm points.
            for(let j=-1;j<=1;j++)arc(X+j*37,Y-95*(1-e),x+j*5,y,k,3,j+8,f*(1-e));break;
          case 'bamf': // Purple smoke curls at two separate endpoints.
            for(const [cx,cy] of [[X,Y],[x,y]])for(let j=0;j<n;j++){const [a,b]=A(j*2.4,9+e*29,cx,cy);oval(a,b,7+e*7,j%2?k:'#40206a',f*(1-e),.8);}break;
          case 'hex': // Scarlet angular spell polygons twist around the target.
            for(let j=0;j<2;j++)L(curve(6,v=>A(v*tau+age*(j?5:-5),24+j*9)),j?white:k,2,f);break;
          case 'vision': // Twin thin red thermal tracks.
            for(const s of [-1,1])L([[X-70,Y+s*5],[X+34*e,Y+s*5]],'#ff5531',2.8,f*(1-e));break;
          case 'breath': // Widening frozen spray, individual ice needles.
            for(let j=0;j<n;j++){const yy=Y+(j-(n-1)/2)*11;L([[X-55,Y],[X+26*e,yy]],'#d9f7ff',1.7,f*(1-e));shard(X+26*e,yy,6,-.4,k,f*(1-e));}break;
          case 'clap': // Opposing compression fronts meet at the contact.
            for(const s of [-1,1])R(X+s*(52*(1-e)),Y,18+e*60,white,3,f*(1-e),1.1,s>0?1.5:-1.5,pi);break;
        }
      }

      // Marks are only created after the gameplay adapter accepts a hit.
      for(const {point:m,before,t:start} of q.marks.values()){
        if(!m)continue;
        const age=t-start,x=m.x-q.x,y=m.y-q.y,life=remain*(d.control?1:clamp(1-age/1.16));
        if(age<d.life){finish(x,y,age,before);signatureContact(x,y,age,before);}
        if(d.control){
          const freeze=d.actions.some(([mode])=>mode==='freeze');
          const release=smooth((t-q.dur+.75)/.75);
          if(release>0)for(let j=0;j<(lite?6:12);j++){
            const g=j*2.4;
            const X=x+cos(g)*(16+release*34),Y=y+sin(g)*28+release*release*56;
            if(freeze)shard(X,Y,6,g+release*4,k,life);
            else line([[X,Y],[X+13*cos(g),Y+10*sin(g)]],key==='web'?white:k,2,life);
          }
          if(freeze){
            const shell=key==='age'?'#549ac8':key==='path'?'#76b5da':'#b5e5f6';
            for(const [ax,ay,bx,by,size] of (m.bones||[]).slice(0,lite?8:18)){
              const bone=[[ax-q.x,ay-q.y],[bx-q.x,by-q.y]];
              line(bone,shell,size+(key==='age'?12:7),life*.76);line(bone,k,size+2,life*.82);
              const cx=(ax+bx)/2-q.x,cy=(ay+by)/2-q.y;
              if(key==='age')poly([[cx-size*.7,cy+size*.5],[cx-size*.55,cy-size],[cx+size*.5,cy-size*.85],[cx+size*.8,cy+size*.55]],shell,life*.86);
              else if(key==='path')shard(cx,cy+4,size*.95+4,-1.1,white,life*.8);
              else for(let j=0;j<3;j++)oval(cx+sin(j*4)*size*.5,cy+j*3,1.4,white,life*.9,1.6);
              shard((ax+bx)/2-q.x,(ay+by)/2-q.y,size*.67+3,-1.24,k,life);
            }
            if(q.dur-t<1)for(let i=-3;i<=3;i++)oval(x+i*5,y+((t+i*.33)%1)*39,2,white,life,2.1);
          }else if(key==='veigar'){
            for(const side of [-1,1])ring(x,y,25,k,3,life,.78,t*.81+side*pi/2,2.3);
          }else{
            const web=key==='web';
            if(key==='forest'||key==='zyra'||key==='swain'||web){
              // Repaint the actual native restraint at the live body throughout its lifetime.
              signatureContact(x,y,0,{x:m.x,y:m.y});
            }else for(let i=0;i<5;i++){
              const Y=y+(i-2)*7;
              ring(x,Y,18+3*sin(i),web?white:k,web?1.6:3,life,.42);
              line([[x-16,Y-6],[x+16,Y+6]],web?k:ink,web?1:2,life*.85);
            }
          }
        }else if(key==='wish'){
          for(let i=0;i<5;i++)star(x+sin(i*4)*22,y+19-i*9-age*21,5,white,life,4,0);
        }else if(key==='bamf'||key==='warp'){
          for(let i=0;i<8;i++)oval(...pt(i*2.4,17+22*age,x,y),9+i%4,k,life*.63);
        }else if(d.material==='hot'||d.material==='heat'){
          for(let i=-3;i<=3;i++){
            const X=x+i*5;
            poly([[X-5,y+6],[X+sin(t*13+i)*8,y-17-13*sin(i*5+t*7)],[X+5,y+3]],i%2?gold:k,life*.87);
          }
        }else if(d.material==='charged'){
          for(let i=0;i<3;i++)arc(x,y,...pt(i*2.1+t,25,x,y),k,1.8,i,life);
        }else if(d.material==='wet'||d.material==='cold'){
          for(let i=0;i<6;i++)oval(x+sin(i*9)*15,y+age*age*36+i*2,2,k,life,1.9);
        }else if(d.material==='shear'){
          line([[x-26,y-9],[x+31,y+9]],white,2,life);
          for(let i=0;i<5;i++)shard(x+i*7-14,y+sin(i)*age*34,5,i,k,life);
        }else{
          const inward=d.material==='pull';
          for(let i=0;i<7;i++){
            const g=i*tau/7,r=9+37*(inward?1-clamp(age):age);
            line([pt(g,r,x,y),pt(g,r+12,x,y)],i%2?k:white,2,life);
          }
        }
      }
    }finally{c.restore();}
  }
  return {moves,byId,categories,elements,install,affectProps,contains};
})();
