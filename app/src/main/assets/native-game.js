/* Core game content: 30 built-in melee weapons and localized character frost rendering.
   Loaded as an app asset by MainActivity; this is not part of the user mod loader. */
(function(){
  if(window.__nativeGameContentLoaded)return;
  try{
    function nativeFrostMark(seg,s,w,strength=1){
      if(!seg||seg.gone||!Number.isFinite(s)||!Number.isFinite(w))return;
      const marks=seg.__nativeFrost||(seg.__nativeFrost=[]);
      for(let i=marks.length-1;i>=0;i--)if(T-marks[i].t>=marks[i].life)marks.splice(i,1);
      const near=marks.find(f=>Math.hypot(f.s-s,f.w-w)<2.8);
      if(near){
        near.strength=clamp((near.strength||1)+.35*strength,1,2.5);
        near.t=T;
        near.life=24;
        near.r=clamp(near.r+.25,1.2,4.2);
      }else{
        marks.push({s,w,r:clamp(1.5+.9*strength,1.5,3.8),t:T,life:24,seed:Math.random()*6.283,strength});
      }
      if(marks.length>14)marks.shift();
      const state=seg.__nativeFrostbite||(seg.__nativeFrostbite={severity:0,lastHit:T,lastUpdate:T,hitCount:0,freezeUntil:0});
      state.severity=clamp((state.severity||0)+.18*strength,0,1);
      state.hitCount=(state.hitCount||0)+1;
      // Every third frostbite application freezes this body segment briefly.
      if(state.hitCount>=3){
        state.hitCount=0;
        state.freezeUntil=Math.max(state.freezeUntil||0,T)+3;
        state.severity=1;
      }
      state.lastHit=T;
      state.lastUpdate=T;
      seg.__nativeFrostbiteUntil=T+24;
    }
    function drawNativeFrostSkin(c,seg){
      const marks=seg.__nativeFrost;
      if(!marks||!marks.length)return;
      c.save();setLocal(c,seg);
      for(const f of marks){
        const age=Math.max(0,T-f.t),p=clamp(age/f.life,0,1);
        const fade=clamp(Math.min(age/.18,(1-p)/.20),0,1);
        if(fade<=0)continue;
        const severity=clamp(f.strength||1,1,2.5);
        const stage=p<.18?0:p<.58?1:2;
        const scale=1+.16*Math.sin(age*2.1+f.seed);
        c.save();c.globalAlpha*=fade*(.76+.08*severity);
        // Broad, translucent pallor first; the blue-grey centre develops gradually.
        c.fillStyle=stage===0?"rgba(218,239,246,.34)":stage===1?"rgba(126,190,211,.43)":"rgba(105,157,183,.40)";
        ell(c,f.w,f.s,f.r*1.72*scale,f.r*.94*scale,.13*Math.sin(f.seed));c.fill();
        c.fillStyle=stage===0?"rgba(235,247,250,.30)":stage===1?"rgba(151,202,218,.38)":"rgba(151,181,197,.38)";
        ell(c,f.w-.12,f.s+.08,f.r*1.22*scale,f.r*.70*scale,-.12*Math.sin(f.seed));c.fill();
        // Irregular mottling keeps the effect attached to the struck skin rather than a screen overlay.
        for(let k=0;k<7;k++){
          const a=f.seed+k*2.399,rr=f.r*(.24+.12*(k%3));
          c.fillStyle=k%2?"rgba(76,139,170,.20)":"rgba(241,249,250,.26)";
          ell(c,f.w+Math.cos(a)*f.r*.55,f.s+Math.sin(a)*f.r*.34,rr,rr*.58,a*.2);c.fill();
        }
        if(stage>0){
          c.strokeStyle="rgba(225,246,251,.70)";c.lineWidth=.18;
          for(let k=0;k<4;k++){
            const a=f.seed+k*1.571,x=f.w+Math.cos(a)*f.r*.18,y=f.s+Math.sin(a)*f.r*.12;
            c.beginPath();c.moveTo(x,y);
            c.lineTo(x+Math.cos(a)*f.r*.48,y+Math.sin(a)*f.r*.34);
            c.lineTo(x+Math.cos(a+.34)*f.r*.68,y+Math.sin(a+.34)*f.r*.48);c.stroke();
          }
        }
        if(stage===2){
          c.fillStyle="rgba(244,251,253,.84)";
          for(let k=0;k<5;k++){
            const a=f.seed+k*1.257;
            c.beginPath();c.arc(f.w+Math.cos(a)*f.r*.82,f.s+Math.sin(a)*f.r*.48,.11+.025*severity,0,6.283);c.fill();
          }
        }
        c.restore();
      }
      c.restore();
    }
    // Frostbite changes the affected segment's simulated motion, not just its appearance.
    // Damp the Verlet velocity of the two points belonging to each chilled segment.
    // Shared points use the strongest local penalty only once per simulation step.
    if(typeof bodyStep==="function"&&!bodyStep.__nativeFrostbiteHook){
      const oldBodyStep=bodyStep;
      const frostBodyStep=function(){
        const result=oldBodyStep.apply(this,arguments);
        const dampByPoint=new Map();
        for(const seg of segs){
          const state=seg.__nativeFrostbite;
          if(!state||!seg.connected||seg.gone)continue;
          const now=T,dt=clamp(now-(state.lastUpdate??now),0,.1);
          state.lastUpdate=now;
          if(now-(state.lastHit??now)>2)
            state.severity=Math.max(0,(state.severity||0)-dt*.009);
          if(state.severity<=.001){state.severity=0;continue;}
          const frozen=now<(state.freezeUntil||0);
          const damp=frozen?1:Math.min(.32,state.severity*.32);
          for(const index of [seg.a,seg.b]){
            if(!Number.isInteger(index)||!P[index]||P[index].gone)continue;
            dampByPoint.set(index,Math.max(dampByPoint.get(index)||0,damp));
          }
        }
        for(const [index,damp] of dampByPoint){
          const point=P[index];
          point.px=point.x-(point.x-point.px)*(1-damp);
          point.py=point.y-(point.y-point.py)*(1-damp);
        }
        return result;
      };
      frostBodyStep.__nativeFrostbiteHook=true;
      bodyStep=frostBodyStep;
    }
    const oldSkinKey=skinKey;
    skinKey=function(seg){
      const key=oldSkinKey.apply(this,arguments);
      if(key&&seg.__nativeFrost&&seg.__nativeFrost.length)
        key[0]+="|NF"+seg.__nativeFrost.map(f=>Math.max(0,Math.floor((f.t+f.life-T)*4))).join(",");
      return key;
    };
    const oldDrawSkinFlesh=drawSkinFlesh;
    drawSkinFlesh=function(seg){
      const result=oldDrawSkinFlesh.apply(this,arguments);
      drawNativeFrostSkin(SKC?SKC.cx:sctx,seg);
      return result;
    };
// Bloody Lab melee pack: 30 new melee weapons, each with its own shape, art and on-hit effect.
// Runs once the game has booted. Weapons are registered through the game's own tables (MWDEF, TOOLS, MODX).
(function () {
  const TAG = 'Bloody Lab';
  const K = 12; // sprite pixels per game unit
  const err = (e) => { try { AndroidMods.toast('Melee pack: ' + e); } catch (_) {} console.error(e); };

  // ---------- art helpers (weapon space: x along the weapon, y down, origin on the handle axis) ----------
  const path = (c, pts, fill, stroke, lw) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 0.22; c.lineJoin = 'round'; c.stroke(); }
  };
  const rect = (c, x0, x1, hw, fill, r, y0) => {
    c.fillStyle = fill;
    c.beginPath();
    const y = y0 == null ? -hw : y0;
    c.roundRect ? c.roundRect(x0, y, x1 - x0, 2 * hw, r == null ? hw * 0.5 : r) : c.rect(x0, y, x1 - x0, 2 * hw);
    c.fill();
  };
  const disc = (c, x, y, r, fill, stroke) => {
    c.beginPath(); c.arc(x, y, r, 0, 6.2832);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 0.2; c.stroke(); }
  };
  const line = (c, x0, y0, x1, y1, col, lw) => {
    c.strokeStyle = col; c.lineWidth = lw || 0.2; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  };
  const vg = (c, y0, y1, stops) => {
    const g = c.createLinearGradient(0, y0, 0, y1);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  };
  const hg = (c, x0, x1, stops) => {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
    return g;
  };
  const glow = (c, col, blur, fn) => { c.save(); c.shadowColor = col; c.shadowBlur = blur; fn(); c.restore(); };
  const STEEL = (c, y0, y1) => vg(c, y0, y1, ['#f1f5f8', '#aab3bb', '#6d757d']);
  const grip = (c, x0, x1, hw, col, wrap) => {
    rect(c, x0, x1, hw, col);
    if (wrap) for (let x = x0 + 1; x < x1 - 0.5; x += 1.5) line(c, x, -hw, x + 0.7, hw, wrap, 0.22);
  };
  const guard = (c, x, hw, col) => rect(c, x - 0.7, x + 0.7, hw, col, 0.4);
  const spikes = (c, cx, cy, r, n, len, col) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832;
      path(c, [[cx + Math.cos(a - 0.22) * r, cy + Math.sin(a - 0.22) * r], [cx + Math.cos(a) * (r + len), cy + Math.sin(a) * (r + len)], [cx + Math.cos(a + 0.22) * r, cy + Math.sin(a + 0.22) * r]], col);
    }
  };
  const flames = (c, x0, x1, y, n, up, cols) => {
    for (let i = 0; i < n; i++) {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / n, h = up * (0.55 + 0.45 * Math.sin(i * 2.3 + 1));
      path(c, [[x - 0.8, y], [x + 0.1, y + h], [x + 0.8, y]], cols[i % cols.length]);
    }
  };

  // ---------- the weapons ----------
  // parts: [x0, x1, y, radius, type]; types: handle, rod, edge, tip, face, claw, guard, shock
  const LIST = [
    // ===== fire =====
    {
      id: 'flame_brand', n: 'Flame Brand', base: 'katana', kind: 'katana', L: 105, m: 1.3, xg: 12, com: 33,
      parts: [[0, 25, 0, 1.3, 'handle'], [27, 27, 0, 2.4, 'guard'], [30, 100, 0.4, 0.55, 'edge'], [105, 105, 0, 0.4, 'tip']],
      desc: 'Burning greatblade. Every slice sears the wound and ignites flesh', cd: 0.1,
      draw(c) {
        grip(c, 0, 25, 1.3, '#3a1010', '#ff7a1a'); rect(c, 25.5, 28, 3, '#d9a21b', 0.8); disc(c, -0.6, 0, 1.6, '#d9a21b');
        glow(c, '#ff7a1a', 16, () => path(c, [[29, -0.9], [100, -0.7], [105, 0], [100, 0.7], [29, 0.7]], vg(c, -0.9, 0.7, ['#fff3b0', '#ff9a1f', '#c1121f'])));
        flames(c, 36, 98, -0.8, 9, -3.4, ['#ffb703', '#fb5607', '#ffd166']);
      },
      fx: (h) => { E.ignite(h, 2.4); E.say(h, 'scorched', 0.8); },
    },
    {
      id: 'magma_cleaver', n: 'Magma Cleaver', base: 'machete', kind: 'machete', L: 72, m: 2.1, xg: 6, com: 40,
      parts: [[0, 15, 0, 1.4, 'handle'], [16, 66, -2.5, 0.8, 'rod'], [17, 68, 2.6, 1.0, 'edge'], [71, 71, 1, 0.6, 'tip']],
      desc: 'Basalt cleaver with a lava edge. Heavy slices sear deep', cd: 0.12,
      draw(c) {
        grip(c, 0, 15, 1.4, '#222', '#555');
        path(c, [[16, -3], [66, -3], [72, 1], [68, 3.4], [16, 3.2]], vg(c, -3, 3.4, ['#3b3b40', '#1c1c20', '#5b2a1d']), '#111', 0.25);
        glow(c, '#ff5a00', 12, () => { line(c, 18, 3.1, 68, 3.1, '#ffb347', 0.5); [[24, -1, 30, 1.5], [38, 0, 46, -1.6], [52, 1, 58, -0.5]].forEach((k) => line(c, k[0], k[1], k[2], k[3], '#ff6a00', 0.35)); });
      },
      fx: (h) => { E.ignite(h, h.sp > 300 ? 5 : 3); E.say(h, 'lava sears the cut', 0.9); },
    },
    {
      id: 'branding_iron', n: 'Branding Iron', base: 'baton', L: 62, m: 1.3, xg: 8, com: 30, rodR: 0.8, mat: 'steel',
      parts: [[0, 22, 0, 1.3, 'handle'], [24, 54, 0, 0.7, 'rod'], [58, 58, 0, 2.4, 'face']],
      desc: 'Red-hot iron. Each blow brands the skin and burns', cd: 0.2,
      draw(c) {
        grip(c, 0, 22, 1.3, '#7a5230', '#4a3018'); rect(c, 22, 56, 0.6, '#2a2a2e', 0.3);
        glow(c, '#ff5a00', 14, () => { disc(c, 58, 0, 2.5, '#ff6a1a'); disc(c, 58, 0, 1.5, '#ffd27a'); });
        line(c, 56.6, 0, 59.4, 0, '#7a1a00', 0.3); line(c, 58, -1.4, 58, 1.4, '#7a1a00', 0.3);
      },
      fx: (h) => { E.ignite(h, 5); E.pain(h, 12); E.say(h, 'branded', 0.8); },
    },
    {
      id: 'napalm_torch', n: 'Napalm Torch', base: 'bat', L: 76, m: 1.4, xg: 8, com: 50, rodR: 2.2, mat: 'wood',
      parts: [[0, 26, 0, 1.3, 'handle'], [29, 66, 0, 2.2, 'rod'], [72, 72, 0, 2.6, 'face']],
      desc: 'Club wrapped in burning rags. Hits set the body on fire', cd: 0.25,
      draw(c) {
        grip(c, 0, 26, 1.3, '#6b4a2b', '#3c2a18'); rect(c, 28, 70, 2.1, '#4a3a2a', 1);
        for (let x = 32; x < 68; x += 3) line(c, x, -2.1, x + 1.5, 2.1, '#2a1e12', 0.5);
        glow(c, '#ff6a00', 16, () => flames(c, 62, 76, -2.2, 5, -5, ['#ffb703', '#fb5607', '#ffd166']));
        glow(c, '#ff6a00', 12, () => flames(c, 62, 76, 2.2, 5, 4, ['#fb5607', '#ffb703']));
      },
      fx: (h) => { E.ignite(h, 14); E.say(h, 'bursts into flame', 1); },
    },
    // ===== cold =====
    {
      id: 'cryo_blade', n: 'Cryo Blade', once: true, base: 'knife', kind: 'knife', L: 48, m: 0.35, xg: 5, com: 14,
      parts: [[0, 13, 0, 1.2, 'handle'], [14, 44, 0.2, 0.55, 'edge'], [47, 47, 0, 0.4, 'tip']],
      desc: 'Frozen steel. Chills the body with every cut', cd: 0.25,
      draw(c) {
        grip(c, 0, 13, 1.2, '#2b4562', '#9fd3ff'); guard(c, 13.5, 2.6, '#cfe9ff');
        glow(c, '#7fd4ff', 14, () => path(c, [[14.5, -1.4], [30, -1.7], [38, -1.2], [47, 0], [38, 1.2], [14.5, 1.4]], hg(c, 14, 47, ['#e8f8ff', '#7fd4ff', '#c8f0ff']), '#e8f8ff', 0.2));
        [[20, -1.4, 22, 0.8], [28, -1.5, 30, 1], [36, -1, 37, 0.6]].forEach((k) => line(c, k[0], k[1], k[2], k[3], 'rgba(255,255,255,.7)', 0.18));
      },
      fx: (h) => { E.cold(h, 0.5); E.say(h, 'frost bites in', 1.2); },
    },
    // ===== poison and chemistry =====
    {
      id: 'venom_fang', n: 'Venom Fang', once: true, base: 'knife', kind: 'knife', L: 36, m: 0.2, xg: 5, com: 11,
      parts: [[0, 11, 0, 1.1, 'handle'], [12, 32, 0.6, 0.5, 'edge'], [35, 35, 1.8, 0.4, 'tip']],
      desc: 'Curved fang dagger dripping venom', cd: 1.5,
      draw(c) {
        grip(c, 0, 11, 1.1, '#1c3a1c', '#6bd36b'); guard(c, 11.5, 2.2, '#c9d6b0');
        glow(c, '#5aff5a', 8, () => path(c, [[12, -1.1], [24, -0.9], [32, 0.2], [36, 2.2], [31, 1.8], [24, 1.2], [12, 1.2]], hg(c, 12, 36, ['#f5f1dc', '#dfe8c8', '#b5d98a']), '#6b7a50', 0.2));
        disc(c, 30, 3.2, 0.5, '#5aff5a'); disc(c, 26, 2.6, 0.35, '#5aff5a');
      },
      fx: (h) => { E.drug(h, 'venom'); E.say(h, 'venom seeps in', 1.4); },
    },
    {
      id: 'arsenic_stiletto', n: 'Arsenic Stiletto', once: true, base: 'knife', kind: 'knife', L: 40, m: 0.12, xg: 5, com: 12,
      parts: [[0, 12, 0, 0.9, 'handle'], [13, 38, 0, 0.35, 'edge'], [40, 40, 0, 0.3, 'tip']],
      desc: 'Needle blade coated in arsenic', cd: 1.5,
      draw(c) {
        grip(c, 0, 12, 0.9, '#3a1f4a', '#b58ae0'); guard(c, 12.5, 1.8, '#d8c36a'); disc(c, -0.5, 0, 1.1, '#d8c36a');
        path(c, [[13, -0.6], [38, -0.15], [40, 0], [38, 0.15], [13, 0.6]], hg(c, 13, 40, ['#f4f0b8', '#d8d86a', '#a8b83a']), '#6a7a20', 0.12);
        line(c, 16, 0, 36, 0, 'rgba(255,255,255,.7)', 0.12); disc(c, 5.5, 0, 0.45, '#eee'); disc(c, 5.5, -0.15, 0.12, '#222'); disc(c, 5.5, 0.15, 0.12, '#222');
      },
      fx: (h) => { E.drug(h, 'arsenic'); E.say(h, 'arsenic in the wound', 1.4); },
    },
    {
      id: 'cyanide_kris', n: 'Cyanide Kris', once: true, base: 'knife', kind: 'knife', L: 42, m: 0.25, xg: 5, com: 13,
      parts: [[0, 12, 0, 1.1, 'handle'], [13, 39, 0, 0.5, 'edge'], [42, 42, 0, 0.4, 'tip']],
      desc: 'Wavy kris with a cyanide glaze', cd: 2,
      draw(c) {
        grip(c, 0, 12, 1.1, '#241438', '#7a4cc0'); guard(c, 12.5, 2.4, '#8f5be0');
        const top = [], bot = [];
        for (let x = 13; x <= 41; x += 1.5) { const y = Math.sin(x * 0.7) * 1.1, w = 1.25 * (1 - (x - 13) / 30) + 0.1; top.push([x, y - w]); bot.unshift([x, y + w]); }
        glow(c, '#b06bff', 8, () => path(c, top.concat(bot), hg(c, 13, 42, ['#6a4aa0', '#2a1a48', '#120a24']), '#d3b0ff', 0.15));
        for (let x = 17; x < 40; x += 5) disc(c, x, Math.sin(x * 0.7) * 1.1, 0.25, '#e8ffd0');
      },
      fx: (h) => { E.drug(h, 'cyanide'); E.say(h, 'cyanide in the blood', 1.5); },
    },
    {
      id: 'heparin_scalpel', n: 'Heparin Scalpel', once: true, base: 'knife', kind: 'knife', L: 24, m: 0.08, xg: 4, com: 8,
      parts: [[0, 13, 0, 0.9, 'handle'], [14, 22, 0, 0.4, 'edge'], [24, 24, 0, 0.3, 'tip']],
      desc: 'Anticoagulant scalpel. The cut will not clot', cd: 1,
      draw(c) {
        rect(c, 0, 13, 0.9, vg(c, -0.9, 0.9, ['#f5f7f9', '#aab3bb', '#7a838b']), 0.4); line(c, 2, 0, 12, 0, '#c1121f', 0.35);
        path(c, [[13, -0.5], [20, -0.9], [24, 0], [19, 0.5], [13, 0.5]], vg(c, -0.9, 0.5, ['#ffd6d6', '#e04848', '#9b1b1b']), '#6a0f0f', 0.12);
        disc(c, 6, -0.1, 0.2, '#c1121f');
      },
      fx: (h) => { E.drug(h, 'heparin'); E.bleed(h, 1.8); E.say(h, 'blood will not clot', 1.2); },
    },
    {
      id: 'dream_cutter', n: 'Dream Cutter', once: true, base: 'knife', kind: 'knife', L: 58, m: 0.4, xg: 6, com: 17,
      parts: [[0, 14, 0, 1.2, 'handle'], [16, 55, 0.3, 0.55, 'edge'], [58, 58, 0, 0.4, 'tip']],
      desc: 'Psychedelic blade. Cuts feed him LSD', cd: 1.8,
      draw(c) {
        grip(c, 0, 14, 1.2, '#2a1048', '#ff7ad9'); path(c, [[14.5, -3], [16.5, 0], [14.5, 3], [13.5, 0]], '#ffd23f');
        glow(c, '#ff5ad9', 10, () => path(c, [[16, -1.3], [52, -1], [58, 0], [52, 1.1], [16, 1.3]], hg(c, 16, 58, ['#ff4d9d', '#ffd23f', '#4dffb0', '#4da6ff', '#b04dff'])));
        disc(c, -0.5, 0, 1.4, '#ffd23f');
      },
      fx: (h) => { E.drug(h, 'lsd'); E.say(h, 'the world starts to melt', 1.5); },
    },
    {
      id: 'sleeper_dagger', n: 'Sleeper Dagger', once: true, base: 'knife', kind: 'knife', L: 38, m: 0.22, xg: 5, com: 12,
      parts: [[0, 12, 0, 1.1, 'handle'], [13, 35, 0.2, 0.5, 'edge'], [38, 38, 0, 0.4, 'tip']],
      desc: 'Moonlit dagger tipped with sedative', cd: 2,
      draw(c) {
        grip(c, 0, 12, 1.1, '#101a38', '#5a7ad0');
        path(c, [[12, -2.6], [13.6, -1], [13.6, 1], [12, 2.6], [11.2, 0]], '#c9d4ff', '#5a6aa8', 0.15);
        glow(c, '#6a8aff', 9, () => path(c, [[14, -1], [32, -0.8], [38, 0], [32, 0.9], [14, 1]], hg(c, 14, 38, ['#dfe6ff', '#8aa0e8', '#3a4a90']), '#aab8ff', 0.15));
        disc(c, 20, -0.1, 0.4, '#fff7c2'); disc(c, 20.3, -0.1, 0.35, '#8aa0e8');
      },
      fx: (h) => { E.drug(h, 'sedative'); E.say(h, 'drowsiness creeps in', 1.5); },
    },
    {
      id: 'rad_cleaver', n: 'Rad Cleaver', once: true, base: 'machete', kind: 'machete', L: 64, m: 1.1, xg: 6, com: 30,
      parts: [[0, 15, 0, 1.4, 'handle'], [16, 60, -1.8, 0.7, 'rod'], [17, 62, 2, 0.9, 'edge'], [64, 64, 0.8, 0.6, 'tip']],
      desc: 'Glowing cleaver. Wounds soak in radiation', cd: 0.4,
      draw(c) {
        grip(c, 0, 15, 1.4, '#222', '#e6c200');
        for (let x = 1; x < 14; x += 3) path(c, [[x, -1.4], [x + 1.4, -1.4], [x + 0.2, 1.4], [x - 1.2, 1.4]], '#e6c200');
        glow(c, '#b6ff2a', 14, () => path(c, [[16, -2.3], [60, -2.3], [64, 0.8], [60, 2.8], [16, 2.5]], vg(c, -2.3, 2.8, ['#e4ff8a', '#9be000', '#4a7a00']), '#2a4a00', 0.2));
        [0, 120, 240].forEach((a) => { c.fillStyle = '#1a2a00'; c.beginPath(); c.moveTo(36, 0); c.arc(36, 0, 1.6, (a - 30) * Math.PI / 180, (a + 30) * Math.PI / 180); c.closePath(); c.fill(); });
        disc(c, 36, 0, 0.35, '#1a2a00');
      },
      fx: (h) => { E.rad(h, 0.3); E.say(h, 'radiation seeps in', 1.2); },
    },
    {
      id: 'rot_scythe', n: 'Rot Scythe', once: true, base: 'machete', kind: 'machete', L: 130, m: 2.0, xg: 22, com: 80,
      parts: [[0, 100, 0, 0.9, 'rod'], [104, 104, 6, 0.8, 'edge'], [104, 104, 10, 0.8, 'edge'], [105, 105, 14, 0.8, 'edge'], [106, 106, 18, 0.8, 'edge'], [108, 108, 22, 0.8, 'edge'], [111, 111, 25, 0.7, 'edge'], [114, 114, 27, 0.5, 'tip']],
      desc: 'Plague scythe. Cuts bring fever and sickness', cd: 0.5,
      draw(c) {
        rect(c, 0, 106, 0.9, vg(c, -0.9, 0.9, ['#d8cfae', '#a89c78', '#7a6f50']), 0.4);
        path(c, [[100, -1.2], [106, -1.2], [108, 3], [112, 12], [116, 22], [120, 28], [114, 28.5], [108, 25], [103, 17], [100, 8]], vg(c, 0, 28, ['#8a8f6a', '#5a6a3a', '#2a3a1a']), '#1a2a10', 0.25);
        glow(c, '#7aff5a', 8, () => path(c, [[103, 8], [105, 17], [109, 24], [114, 28], [118, 28], [110, 22], [106, 14]], '#c8ff9a'));
        disc(c, 104, 4, 0.45, '#7aff5a'); disc(c, 106, 10, 0.35, '#7aff5a'); disc(c, 109, 18, 0.4, '#7aff5a');
      },
      fx: (h) => { E.fever(h, 0.6); E.nausea(h, 0.3); E.say(h, 'fever and sickness', 1.5); },
    },
    // ===== electric and explosive =====
    {
      id: 'tesla_rapier', n: 'Tesla Rapier', once: true, base: 'stunbaton', kind: 'stun', L: 92, m: 0.8, xg: 8, com: 28, mat: 'steel',
      parts: [[0, 22, 0, 1.4, 'handle'], [24, 84, 0, 0.45, 'rod'], [90, 90, 0, 0.8, 'shock']],
      desc: 'Electrified rapier. The tip drive-stuns, every hit zaps', cd: 0.5,
      draw(c) {
        grip(c, 0, 20, 1.3, '#1a2a3a', '#4dc9ff');
        path(c, [[20, -3.2], [24, -1.2], [24, 1.2], [20, 3.2], [18, 0]], vg(c, -3.2, 3.2, ['#eef4f8', '#9aa6b0', '#5a6670']), '#2a3640', 0.15);
        rect(c, 24, 86, 0.45, STEEL(c, -0.45, 0.45), 0.2);
        glow(c, '#4dd2ff', 14, () => { for (let x = 30; x < 84; x += 9) { line(c, x, -0.2, x + 2, -1.1, '#bff0ff', 0.2); line(c, x + 2, -1.1, x + 4, 0.3, '#bff0ff', 0.2); line(c, x + 4, 0.3, x + 6, -0.8, '#bff0ff', 0.2); } disc(c, 90, 0, 1.3, '#d6f6ff'); });
      },
      fx: (h) => { E.zap(h); E.say(h, 'electrified', 0.8); },
    },
    {
      id: 'boom_blade', n: 'Boom Blade', once: true, base: 'machete', kind: 'machete', L: 66, m: 1.6, xg: 6, com: 34,
      parts: [[0, 15, 0, 1.4, 'handle'], [16, 62, -2, 0.8, 'rod'], [17, 64, 2.2, 1.0, 'edge'], [66, 66, 0.8, 0.6, 'tip']],
      desc: 'Cleaver with a C4 charge on the spine. Hard hits explode', cd: 1.6,
      draw(c) {
        grip(c, 0, 15, 1.4, '#222', '#c1121f'); disc(c, -1.6, 0, 2.3, '#3a3a3a', '#111'); line(c, -2.6, -2.4, -4.2, -4.2, '#c8a050', 0.35); disc(c, -4.3, -4.4, 0.55, '#ff9a1f');
        path(c, [[16, -2.4], [62, -2.4], [66, 0.8], [62, 3], [16, 2.8]], STEEL(c, -2.4, 3), '#333', 0.2);
        rect(c, 24, 46, 1.1, '#6a7a52', 0.3, -3.8); line(c, 24, -2.7, 46, -2.7, '#3a4a2a', 0.2);
        c.fillStyle = '#c1121f'; c.fillRect(30, -3.4, 1.8, 1.1); c.fillRect(37, -3.4, 1.8, 1.1);
      },
      fx: (h) => { if (h.kind === 'stab' || h.sp > 350 || h.e > 90) E.blast(h, 0.1); E.say(h, 'primed charge', 1.6); },
    },
    // ===== gore =====
    {
      id: 'leech_dagger', n: 'Leech Dagger', base: 'knife', kind: 'knife', L: 36, m: 0.22, xg: 5, com: 11,
      parts: [[0, 11, 0, 1.1, 'handle'], [12, 33, 0.2, 0.5, 'edge'], [36, 36, 0, 0.4, 'tip']],
      desc: 'Hungry dagger. Opens the vessels and the wound pours', cd: 0.4,
      draw(c) {
        grip(c, 0, 11, 1.1, '#3a0a10', '#c1121f'); path(c, [[11, -2.4], [13, -0.8], [13, 0.8], [11, 2.4], [10.2, 0]], '#7a0f18', '#2a0408', 0.15);
        path(c, [[13, -1.1], [30, -0.9], [36, 0], [30, 0.9], [13, 1.1]], hg(c, 13, 36, ['#8a1a24', '#c1121f', '#5a0a12']), '#2a0408', 0.15);
        for (let x = 16; x < 33; x += 3) path(c, [[x, 1], [x + 0.8, 1.9], [x + 1.6, 1]], '#c1121f');
        c.strokeStyle = '#ff6a6a'; c.lineWidth = 0.15; c.beginPath(); c.moveTo(14, 0); c.bezierCurveTo(20, -0.6, 24, 0.6, 32, 0); c.stroke();
      },
      fx: (h) => { E.bleed(h, 2.5); E.vessels(h, 0.5); E.say(h, 'vessels torn open', 1.1); },
    },
    {
      id: 'guillotine_blade', n: 'Guillotine Blade', base: 'machete', kind: 'machete', L: 84, m: 4.2, xg: 8, com: 52,
      parts: [[0, 20, 0, 1.8, 'handle'], [22, 78, -4, 1.0, 'rod'], [22, 80, 4.2, 1.2, 'edge'], [84, 84, 3, 0.8, 'tip']],
      desc: 'Executioner slab. Fast swings can take limbs off', cd: 0.5,
      draw(c) {
        grip(c, 0, 20, 1.8, '#3a2a1a', '#1a1208'); rect(c, 20, 23, 3, '#555', 0.5);
        path(c, [[22, -5], [78, -5], [84, 3], [80, 5.2], [22, 5]], STEEL(c, -5, 5.2), '#222', 0.3);
        line(c, 24, 4.6, 80, 4.6, '#ffffff', 0.4); [30, 44, 58].forEach((x) => { disc(c, x, -3.2, 0.5, '#555'); });
        c.fillStyle = 'rgba(120,10,10,.5)'; c.fillRect(46, 1, 22, 2);
      },
      fx: (h) => { E.sever(h, 0.5); E.say(h, 'slab falls', 1); },
    },
    {
      id: 'berserker_axe', n: 'Berserker Axe', base: 'axe', kind: 'axe', L: 88, m: 2.6, xg: 8, com: 56,
      parts: [[0, 68, 0, 1.5, 'rod'], [72, 82, 7.5, 0.9, 'edge'], [72, 82, -7.5, 0.9, 'edge'], [76, 76, 0, 1.4, 'face']],
      desc: 'Double-bit axe. Shatters bone and spreads terror', cd: 0.35,
      draw(c) {
        grip(c, 0, 68, 1.5, '#5a3a22', '#8a1a1a');
        path(c, [[70, -2], [74, -8], [84, -11], [86, -7], [80, -2]], STEEL(c, -11, -2), '#222', 0.25);
        path(c, [[70, 2], [74, 8], [84, 11], [86, 7], [80, 2]], STEEL(c, 2, 11), '#222', 0.25);
        rect(c, 70, 80, 2.2, '#444', 0.6);
        glow(c, '#ff2a2a', 8, () => { line(c, 76, -8, 80, -5, '#ff4a4a', 0.35); line(c, 76, 8, 80, 5, '#ff4a4a', 0.35); });
      },
      fx: (h) => { E.bone(h, 40); E.knock(h, 30); E.fear(h, 0.6); E.say(h, 'bone shatters', 1.2); },
    },
    {
      id: 'serrated_ripper', n: 'Serrated Ripper', base: 'machete', kind: 'machete', L: 58, m: 0.9, xg: 6, com: 26,
      parts: [[0, 14, 0, 1.3, 'handle'], [16, 55, 0, 0.9, 'rod'], [16, 55, 2.4, 1.0, 'edge'], [58, 58, 1.2, 0.6, 'tip']],
      desc: 'Saw-toothed blade. Tears the flesh open and rips it', cd: 0.3,
      draw(c) {
        grip(c, 0, 14, 1.3, '#2a2a2a', '#777'); guard(c, 14.5, 2.4, '#555');
        path(c, [[16, -1.4], [54, -1.4], [58, 1], [54, 2.6], [16, 2.4]], vg(c, -1.4, 2.6, ['#c8cdd2', '#80868c', '#444']), '#222', 0.2);
        for (let x = 17; x < 55; x += 2.2) path(c, [[x, 2.4], [x + 1.1, 4], [x + 2.2, 2.4]], '#9aa0a6', '#222', 0.12);
        c.fillStyle = 'rgba(130,10,10,.55)'; c.fillRect(20, -0.5, 10, 1.6); c.fillRect(38, 0, 8, 1.4);
      },
      fx: (h) => { E.rip(h); E.pain(h, 14); E.bleed(h, 1.5); E.say(h, 'flesh is torn', 1); },
    },
    {
      id: 'reapers_sickle', n: "Reaper's Sickle", base: 'machete', kind: 'machete', L: 72, m: 1.0, xg: 8, com: 32,
      parts: [[0, 42, 0, 1.1, 'rod'], [46, 46, 4, 0.7, 'edge'], [52, 52, 8, 0.7, 'edge'], [58, 58, 10, 0.7, 'edge'], [64, 64, 8, 0.7, 'edge'], [69, 69, 4, 0.6, 'edge'], [72, 72, 1, 0.4, 'tip']],
      desc: 'Spectral crescent. Victims are paralysed with terror', cd: 0.5,
      draw(c) {
        rect(c, 0, 44, 1.0, '#15151c', 0.5); for (let x = 4; x < 40; x += 6) line(c, x, -1, x + 1.5, 1, '#3a3a4a', 0.25);
        disc(c, -0.8, 0, 1.6, '#e8e8f0'); disc(c, -1.2, -0.5, 0.3, '#111'); disc(c, -0.4, -0.5, 0.3, '#111');
        glow(c, '#a06bff', 16, () => path(c, [[42, -0.8], [48, 3], [54, 7.5], [62, 10], [70, 6], [73, 1], [69, 4.4], [62, 6.8], [55, 4.4], [49, 0.8]], hg(c, 42, 73, ['#d8c8ff', '#9a6bff', '#4a2a90']), '#e8dcff', 0.2));
        glow(c, '#a06bff', 10, () => { path(c, [[56, 10], [58, 14], [55, 12.5]], 'rgba(200,170,255,.6)'); path(c, [[62, 9], [66, 13], [62, 12]], 'rgba(200,170,255,.5)'); });
      },
      fx: (h) => { E.fear(h, 1); E.pain(h, 20); E.say(h, 'frozen with terror', 1.3); },
    },
    // ===== piercing =====
    {
      id: 'war_spear', n: 'War Spear', base: 'katana', kind: 'katana', L: 160, m: 1.6, xg: 30, com: 78,
      parts: [[0, 40, 0, 1.1, 'handle'], [42, 140, 0, 0.8, 'rod'], [142, 155, 0, 0.8, 'edge'], [160, 160, 0, 0.6, 'tip']],
      desc: 'Long spear. Thrusts impale deep and rupture organs', cd: 0.4,
      draw(c) {
        rect(c, 0, 142, 0.85, vg(c, -0.85, 0.85, ['#b5895a', '#8a6238', '#5a3c1e']), 0.4);
        grip(c, 14, 38, 1.1, '#5a2a1a', '#2a140a');
        path(c, [[140, -1.6], [152, -2.6], [160, 0], [152, 2.6], [140, 1.6]], STEEL(c, -2.6, 2.6), '#222', 0.25); line(c, 142, 0, 158, 0, 'rgba(0,0,0,.25)', 0.2);
        path(c, [[138, 0], [128, -3.6], [132, 0], [128, 3.6]], '#a01820');
      },
      fx: (h) => { E.organs(h, 22); E.vessels(h, 0.6); E.say(h, 'impaled', 1.2); },
    },
    {
      id: 'brine_trident', n: 'Brine Trident', base: 'katana', kind: 'katana', L: 140, m: 2.0, xg: 28, com: 72,
      parts: [[0, 40, 0, 1.1, 'handle'], [42, 125, 0, 0.8, 'rod'], [120, 120, -3.5, 0.5, 'rod'], [120, 120, 3.5, 0.5, 'rod'], [135, 135, -3.2, 0.4, 'tip'], [140, 140, 0, 0.4, 'tip'], [135, 135, 3.2, 0.4, 'tip']],
      desc: 'Three-pronged trident. Every thrust leaves three holes', cd: 0.4,
      draw(c) {
        rect(c, 0, 124, 0.85, vg(c, -0.85, 0.85, ['#3aa0a0', '#1f6a6a', '#0f3a3a']), 0.4); grip(c, 14, 38, 1.1, '#2a2a3a', '#4adcdc');
        glow(c, '#4adcdc', 8, () => { path(c, [[122, -4.2], [126, -4.2], [126, 4.2], [122, 4.2]], STEEL(c, -4.2, 4.2), '#134', 0.2); [[-3.2, 134], [0, 140], [3.2, 134]].forEach((p) => path(c, [[122, p[0] - 0.6], [p[1] - 4, p[0] - 0.5], [p[1], p[0]], [p[1] - 4, p[0] + 0.5], [122, p[0] + 0.6]], STEEL(c, -4, 4), '#134', 0.18)); });
        disc(c, 124, 0, 1.1, '#e8f6f0'); disc(c, 40, 0, 0.9, '#ffd166');
      },
      fx: (h) => { E.prongs(h); E.say(h, 'three punctures', 1.2); },
    },
    {
      id: 'needle_rapier', n: 'Needle Rapier', base: 'katana', kind: 'katana', L: 100, m: 0.7, xg: 9, com: 30,
      parts: [[0, 24, 0, 1.2, 'handle'], [26, 26, 0, 2.5, 'guard'], [28, 96, 0, 0.3, 'edge'], [100, 100, 0, 0.25, 'tip']],
      desc: 'Hair-thin rapier. Hunts the heart', cd: 0.5,
      draw(c) {
        grip(c, 0, 24, 1.2, '#3a1020', '#d8a8b8'); disc(c, -0.6, 0, 1.5, '#d11a4a');
        path(c, [[24, -3.4], [28, -1], [28, 1], [24, 3.4], [26, 0]], STEEL(c, -3.4, 3.4), '#333', 0.15);
        path(c, [[27, -3.6], [30, -3.4], [30, 3.4], [27, 3.6]], '#d8b14a', '#6a5014', 0.15);
        path(c, [[29, -0.35], [98, -0.1], [100, 0], [98, 0.1], [29, 0.35]], hg(c, 29, 100, ['#ffffff', '#c8d0d8', '#e8eef2']), '#778', 0.1);
      },
      fx: (h) => { E.heart(h); E.say(h, 'seeks the heart', 1.2); },
    },
    {
      id: 'ice_pick', n: 'Ice Pick', base: 'knife', kind: 'knife', L: 26, m: 0.12, xg: 4, com: 8,
      parts: [[0, 13, 0, 1.2, 'handle'], [14, 23, 0, 0.3, 'edge'], [26, 26, 0, 0.25, 'tip']],
      desc: 'A spike for the skull. Head stabs reach the brain', cd: 0.6,
      draw(c) {
        grip(c, 0, 13, 1.2, '#8a6a3a', '#5a4020'); rect(c, 13, 14.4, 1.7, '#9aa4ae', 0.4);
        path(c, [[14.4, -0.35], [24, -0.1], [26, 0], [24, 0.1], [14.4, 0.35]], hg(c, 14, 26, ['#e8f4ff', '#b8c8d8', '#f4faff']), '#667', 0.1);
        glow(c, '#cfeaff', 6, () => line(c, 18, 0, 25, 0, '#fff', 0.15));
      },
      fx: (h) => { E.brain(h, 34); E.say(h, 'through the skull', 1.2); },
    },
    // ===== blunt =====
    {
      id: 'sledgehammer', n: 'Sledgehammer', base: 'hammer', L: 95, m: 7, xg: 10, com: 72, rodR: 1.4, swing: 600, mat: 'steel',
      parts: [[0, 82, 0, 1.4, 'rod'], [90, 90, 5, 2.6, 'face'], [90, 90, -5, 2.6, 'face']],
      desc: 'Huge hammer. Breaks bones and throws victims', cd: 0.4,
      draw(c) {
        rect(c, 0, 90, 1.4, vg(c, -1.4, 1.4, ['#c19a6b', '#9a7448', '#6a4a28']), 0.6); grip(c, 0, 26, 1.5, '#2a2a2a', '#555');
        path(c, [[85, -8.2], [95, -8.2], [95, 8.2], [85, 8.2]], STEEL(c, -8.2, 8.2), '#222', 0.3);
        rect(c, 84, 96, 1.4, '#333', 0.4); line(c, 87, -7.5, 87, 7.5, 'rgba(255,255,255,.4)', 0.4);
      },
      fx: (h) => { if (h.e > 120) E.bone(h, 120); E.knock(h, 90); E.say(h, 'crushing blow', 1); },
    },
    {
      id: 'spiked_club', n: 'Spiked Club', base: 'bat', L: 72, m: 2.2, xg: 8, com: 46, rodR: 2.4, mat: 'wood',
      parts: [[0, 14, 0, 1.4, 'handle'], [15, 68, 0, 2.4, 'rod'], [36, 36, 3.2, 0.5, 'claw'], [36, 36, -3.2, 0.5, 'claw'], [48, 48, 3.4, 0.5, 'claw'], [48, 48, -3.4, 0.5, 'claw'], [60, 60, 3.4, 0.5, 'claw'], [60, 60, -3.4, 0.5, 'claw'], [70, 70, 0, 2.6, 'face']],
      desc: 'Nail-studded club. Leaves puncture wounds', cd: 0.25,
      draw(c) {
        grip(c, 0, 14, 1.4, '#3a2a18', '#7a5a30'); path(c, [[14, -1.6], [68, -2.6], [72, 0], [68, 2.6], [14, 1.6]], hg(c, 14, 72, ['#9a7448', '#7a5430', '#5a3a1c']), '#2a1a0a', 0.25);
        [[36, 1], [48, 1], [60, 1]].forEach((p) => [-1, 1].forEach((s) => path(c, [[p[0] - 0.6, s * 2.2], [p[0], s * 5.4], [p[0] + 0.6, s * 2.2]], '#b8bec4', '#333', 0.12)));
        line(c, 20, -1, 30, 0.5, 'rgba(0,0,0,.35)', 0.25);
      },
      fx: (h) => { E.punctures(h, 2); E.pain(h, 10); E.say(h, 'nails dig in', 1); },
    },
    {
      id: 'war_pick', n: 'War Pick', base: 'hammer', L: 70, m: 1.6, xg: 8, com: 50, mat: 'steel',
      parts: [[0, 62, 0, 1.2, 'rod'], [66, 66, -6, 0.7, 'claw'], [66, 66, 4.5, 1.8, 'face']],
      desc: 'Armour-piercing pick. Punches through the skull', cd: 0.4,
      draw(c) {
        grip(c, 0, 62, 1.2, '#4a2a1a', '#2a140a'); path(c, [[62, -2.4], [68, -2.4], [68, 5.4], [62, 5.4]], STEEL(c, -2.4, 5.4), '#222', 0.25);
        path(c, [[62, -1.4], [66, -3], [67, -7.4], [65, -3], [62, -0.6]], STEEL(c, -7.4, 0), '#222', 0.2);
        path(c, [[64, -1], [66.5, -3], [66.5, -7.2]], '#fff', null); rect(c, 60, 63, 1.8, '#333', 0.4);
      },
      fx: (h) => { E.skull(h, 28); E.say(h, 'skull pierced', 1); },
    },
    {
      id: 'morning_star', n: 'Morning Star', base: 'bat', L: 64, m: 2.4, xg: 8, com: 44, rodR: 1.3, mat: 'steel',
      parts: [[0, 48, 0, 1.3, 'rod'], [56, 56, 0, 3.8, 'face'], [56, 56, 4.6, 0.5, 'claw'], [56, 56, -4.6, 0.5, 'claw'], [61, 61, 0, 0.5, 'claw'], [60, 60, 3.4, 0.5, 'claw'], [60, 60, -3.4, 0.5, 'claw']],
      desc: 'Spiked iron ball. Bruises and punctures every limb it hits', cd: 0.3,
      draw(c) {
        grip(c, 0, 50, 1.3, '#4a3018', '#8a6a3a'); rect(c, 48, 52, 1.8, '#333', 0.5);
        spikes(c, 56, 0, 3.4, 10, 2.6, '#9aa0a6'); disc(c, 56, 0, 3.6, vg(c, -3.6, 3.6, ['#7a8086', '#2a2e32', '#121416']), '#000'); disc(c, 54.8, -1.2, 0.8, 'rgba(255,255,255,.35)');
      },
      fx: (h) => { E.punctures(h, 3); E.bruise(h); E.say(h, 'spikes tear in', 1); },
    },
    {
      id: 'gravity_maul', n: 'Gravity Maul', base: 'hammer', L: 100, m: 9.5, xg: 10, com: 76, rodR: 1.5, swing: 700, mat: 'steel',
      parts: [[0, 86, 0, 1.5, 'rod'], [93, 93, 6, 3.4, 'face'], [93, 93, -6, 3.4, 'face']],
      desc: 'Collapsed-star hammer. Blows crush and fling', cd: 0.5,
      draw(c) {
        rect(c, 0, 92, 1.5, '#2a2036', 0.6); grip(c, 0, 28, 1.6, '#15101c', '#6a3ad0');
        glow(c, '#8a4aff', 16, () => { path(c, [[86, -9.6], [100, -9.6], [100, 9.6], [86, 9.6]], vg(c, -9.6, 9.6, ['#3a2a5a', '#120a22', '#3a2a5a']), '#8a4aff', 0.4); });
        for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(190,150,255,' + (0.7 - i * 0.18) + ')'; c.lineWidth = 0.35; c.beginPath(); c.ellipse(93, 0, 2.6 + i * 2.2, 5.6 + i * 1.2, 0, 0, 6.2832); c.stroke(); }
        disc(c, 93, 0, 1.4, '#000');
      },
      fx: (h) => { E.knock(h, 200); E.slam(h, 0.8); E.say(h, 'crushed', 1.2); },
    },
    {
      id: 'thunder_hammer', n: 'Thunder Hammer', base: 'hammer', L: 78, m: 3.8, xg: 9, com: 56, rodR: 1.3, mat: 'steel',
      parts: [[0, 68, 0, 1.3, 'rod'], [72, 72, 4.6, 2.3, 'face'], [72, 72, -4.6, 2.3, 'face']],
      desc: 'Storm hammer. Every blow discharges a shock', cd: 0.5,
      draw(c) {
        grip(c, 0, 68, 1.3, '#2a3340', '#7ac8ff');
        glow(c, '#6ad0ff', 14, () => path(c, [[66, -7.4], [78, -7.4], [78, 7.4], [66, 7.4]], vg(c, -7.4, 7.4, ['#eef6ff', '#8aa8c8', '#d8ecff']), '#5ab0e0', 0.3));
        glow(c, '#ffffff', 10, () => { path(c, [[71, -6], [74, -1], [72, -1], [75, 6], [71, 0.4], [73, 0.4]], '#fff3a0'); });
        line(c, 66, -3, 62, -4, '#9ae0ff', 0.25); line(c, 66, 3, 61, 4.4, '#9ae0ff', 0.25);
      },
      fx: (h) => { E.zap(h); E.knock(h, 50); E.say(h, 'thunderclap', 1); },
    },
  ];

  // ---------- effects ----------
  const REG = {};      // id -> weapon spec
  const BYNAME = {};   // display name -> weapon spec
  let busy = false;
  const seen = (seg, key, dt) => {
    const m = seg.__bl || (seg.__bl = {});
    if (Math.abs(T - (m[key] == null ? -9 : m[key])) < dt) return false;
    m[key] = T;
    return true;
  };
  const lastWound = (seg, type) => { const w = seg.wounds[seg.wounds.length - 1]; return w && (!type || w.type === type) ? w : null; };
  const zOf = (seg) => (seg.side === 'far' ? -0.85 : 0.85);
  const E = {
    ignite: (h, k) => burnHit(h.seg, h.s, h.wd, k, null, false),
    drug: (h, id) => inject(id, h.x, h.y),
    pain: (h, p) => hurt(h.seg, h.s, h.wd, p),
    bleed: (h, k) => { const w = lastWound(h.seg, 'cut'); if (w) w.bleed = Math.min(6, w.bleed * k + 0.05); },
    cold: (h, d) => { V.temp = Math.max(20, V.temp - d); nativeFrostMark(h.seg, h.s, h.wd, 1); FX.push({ k: 'ring', x: h.x, y: h.y, t: 0, life: 0.25 }); },
    rad: (h, g) => { V.rad += g; V.radT = T; },
    fever: (h, d) => { V.temp = Math.min(42, V.temp + d); },
    nausea: (h, d) => { const g = gutS(); g.irr = Math.min(1.2, (g.irr || 0) + d); },
    fear: (h, k) => { V.fear = Math.max(V.fear, k); },
    knock: (h, k) => impulse(h.seg, 0.5, h.dx, h.dy, k),
    zap: (h) => { driveStun(h.seg, h.s, h.wd, zOf(h.seg), h.w.n); },
    blast: (h, p) => explode(h.x, h.y, p),
    vessels: (h, p) => { for (const v of h.seg.vessels) if (!v.deep && srand() < p) cutVessel(v, 0.5, { s: h.s, w: h.wd, dw: 0, ds: 0 }, []); },
    sever: (h, p) => { if (LIMBK.includes(h.seg.kind) && (h.sp > 300 || h.e > 100) && srand() < p) cutLimbAt(h.seg, h.s, []); },
    bone: (h, dmg) => { for (const b of h.seg.bones) if (b.shape === 'line') { hitBone(b, dmg, [], null); break; } },
    rip: (h) => { const w = lastWound(h.seg, 'cut'); if (w) addFlaps(h.seg, w, 2); },
    organs: (h, dmg) => { const o = h.seg.organs; if (o.length) dmgOrgan(o[Math.floor(srand() * o.length)], dmg, [], 'impaled'); },
    prongs: (h) => { for (const d of [-2.4, 2.4]) addWound(h.seg, { type: 'hole', slit: true, s: h.s, w: h.wd + d, r: 0.9, bleed: 0.5, dw: 0, ds: 0, z: rnd(-0.6, 0.6) }); },
    heart: (h) => { if (h.seg.kind === 'chest' && srand() < 0.4) dmgOrgan(ORG.heart, 45, [], 'pierced'); else E.organs(h, 12); },
    brain: (h, dmg) => { if (h.seg.kind === 'head') { dmgOrgan(ORG.brain, dmg, [], 'punctured'); E.fear(h, 1); } else E.pain(h, 10); },
    skull: (h, dmg) => { if (h.seg.kind === 'head' && h.e > 80) dmgOrgan(ORG.brain, dmg, [], 'skull pierced'); else E.bone(h, 40); },
    punctures: (h, n) => { for (let i = 0; i < n; i++) addWound(h.seg, { type: 'hole', s: h.s + rnd(-2, 2), w: h.wd + rnd(-2, 2), r: 0.6, bleed: 0.5, dw: 0, ds: 0, z: zOf(h.seg) }); },
    bruise: (h) => addWound(h.seg, { type: 'bruise', swell: 1, s: h.s, w: h.wd, r: 2.2, z: zOf(h.seg) }),
    slam: (h, k) => { busy = true; try { blunt2(h.seg, h.s, h.wd, h.e * k, h.w.n, { focus: 1.5 }); } finally { busy = false; } },
    say: (h, text, dt) => { if (seen(h.seg, h.w.id + '.log', dt || 1)) emitLog(h.w.n + ' · ' + text + ' (' + h.seg.label.toLowerCase() + ')', 'bad'); },
  };

  function apply(w, seg, s, wd, x, y, kind, sp, e, dx, dy) {
    if (!w.fx || !seg || seg.gone || seg.pros || !seen(w.once ? V : seg, w.id, w.cd || 0.15)) return;
    try { w.fx({ w, seg, s, wd, x, y, kind, sp, e, dx, dy }); } catch (er) { err(w.n + ': ' + er); }
  }

  // The weapon instance (in MW) closest to a point of the world.
  function nearest(x, y) {
    let best = null, bd = 60;
    for (const e of MW) {
      const w = REG[e.id];
      if (!w) continue;
      const L = MWDEF[e.id].L;
      for (const f of [0.55, 0.8, 1]) { const p = mwPt(e, L * f, 0); const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = e; } }
    }
    return best;
  }
  const dirFrom = (e, x, y) => { const d = Math.hypot(x - e.cx, y - e.cy) || 1; return [(x - e.cx) / d, (y - e.cy) / d]; };

  function hooks() {
    if (hooks.done) return;
    hooks.done = true;
    const bs = bladeStroke;
    bladeStroke = function (x1, y1, x2, y2, kind, sp) {
      const r = bs.apply(this, arguments);
      try {
        const inst = nearest(x2, y2), w = inst && REG[inst.id];
        if (w) {
          const len = Math.hypot(x2 - x1, y2 - y1) || 1, dx = (x2 - x1) / len, dy = (y2 - y1) / len;
          let n = 0;
          for (const seg of [...ORDER].reverse()) {
            if (n >= 2 || seg.gone) continue;
            let hit = null;
            for (let i = 0; i <= 6; i++) { const px = lerp(x1, x2, i / 6), py = lerp(y1, y2, i / 6); if (insideSeg(seg, px, py)) { hit = [px, py]; break; } }
            if (!hit) continue;
            n++;
            const l = toLocal(seg, hit[0], hit[1]);
            apply(w, seg, l.s, l.w, hit[0], hit[1], 'cut', sp || 0, 0, dx, dy);
          }
        }
      } catch (er) { err(er); }
      return r;
    };
    const sa = stabAt;
    stabAt = function (seg, s, wd, z, arr) {
      const r = sa.apply(this, arguments);
      try {
        if (r) {
          const p = toWorld(seg, s, wd), inst = nearest(p.x, p.y), w = inst && REG[inst.id];
          if (w) { const d = dirFrom(inst, p.x, p.y); apply(w, seg, s, wd, p.x, p.y, 'stab', 0, 0, d[0], d[1]); }
        }
      } catch (er) { err(er); }
      return r;
    };
    const b2 = blunt2;
    blunt2 = function (seg, s, wd, e, label, o) {
      const r = b2.apply(this, arguments);
      try {
        const w = !busy && BYNAME[label];
        if (w && e > 8 && seg) {
          const p = toWorld(seg, s, wd), inst = nearest(p.x, p.y), d = inst ? dirFrom(inst, p.x, p.y) : [0, -1];
          apply(w, seg, s, wd, p.x, p.y, 'blunt', 0, e, d[0], d[1]);
        }
      } catch (er) { err(er); }
      return r;
    };
    // Sprites are drawn into the weapon's own box, not the base weapon's.
    const mb = modBox;
    modBox = function (id) { return (REG[id] && REG[id].box) || mb.apply(this, arguments); };
    // The game's own mod reset wipes registered items: put the pack back afterwards.
    const ua = ModAPI.unregisterAll;
    ModAPI.unregisterAll = function () { const r = ua.apply(this, arguments); setTimeout(register, 0); return r; };
  }

  // ---------- registration ----------
  function sprite(w) {
    let ext = 1.5;
    for (const p of w.parts) ext = Math.max(ext, Math.abs(p[2]) + p[3] + 1);
    ext = Math.max(ext, w.ext || 0);
    w.box = [-3, -ext, w.L + 6, 2 * ext];
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(w.box[2] * K);
    cv.height = Math.ceil(w.box[3] * K);
    const c = cv.getContext('2d');
    c.setTransform(K, 0, 0, K, -w.box[0] * K, -w.box[1] * K);
    c.lineJoin = 'round'; c.lineCap = 'round';
    w.draw(c);
    return cv;
  }

  function register() {
    for (const w of LIST) {
      const id = w.id;
      if (TOOL[id]) continue; // already registered
      if (!w.cv) w.cv = sprite(w);
      modAdd(MWDEF, id, { n: w.n, L: w.L, m: w.m, mat: w.mat || 'steel', xg: w.xg, com: w.com, kind: w.kind, parts: w.parts.map((p) => p.slice()), rodR: w.rodR, rough: w.rough });
      modAdd(SWINGE, id, w.swing || SWINGE[w.base] || 300);
      MODX.base[id] = w.base;
      MODX.img[id] = w.cv;
      try { MODX.url[id] = w.cv.toDataURL(); } catch (_) {}
      modTool({ id, cat: 'melee', name: w.n, icon: TOOL[w.base].icon, desc: w.desc, front: false, mod: TAG, modBase: w.base });
    }
  }

  // Item ids carry the game's "mod." prefix so its own mod code (art, resets) treats them as mod items.
  for (const w of LIST) { w.key = w.id; w.id = 'mod.bl_' + w.key; REG[w.id] = w; BYNAME[w.n] = w; }
  hooks();
  register();
})();

    window.__nativeGameContentLoaded=true;
  }catch(e){
    try{AndroidMods.toast("Native game content: "+(e&&e.message||e));}catch(_){}
    console.error("Native game content failed",e);
  }
})();
