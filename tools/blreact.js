// He sees it coming: every power (and anything else that calls BL_THREAT.add) becomes something he can notice,
// fear, remember and dodge. aware() in index.html calls BL_SENSE once per person and step (see build_guns.py).
addEventListener('load', function go(n) {
  n = +n || 0;
  if ((!window.__lab || !window.BL_POWERS || !window.BL_FICTION) && n < 400) return void setTimeout(go, 100, n + 1);
  'use strict';
  // kind -> how long it stays scary (s), how scary, and what he says the first time / when he remembers it
  const KIND = {
    sky:    { life: 2.6, fear: .8,  say: ['What is that up there?', 'The sky is falling!', 'Look out above!'], again: ['Not from above again!', 'It always comes from above!'] },
    fire:   { life: 3.2, fear: .8,  say: ['Fire! Fire!', 'It burns! Get back!', 'Put it out!'], again: ['Not the fire again!', 'Keep that fire away!'] },
    beam:   { life: 2.2, fear: .75, say: ['Get down!', 'Whoa, that was close!', 'Stop aiming at me!'], again: ['Down! It does that again!', 'Not the beam again!'] },
    blade:  { life: 2.2, fear: .7,  say: ['That thing cuts!', 'Too close!', 'Watch it!'], again: ['Not the blades again!', 'I know how sharp that is!'] },
    blast:  { life: 2.4, fear: .8,  say: ['Cover!', 'My ears!', 'It is going to blow!'], again: ['Not another blast!', 'Get away from it!'] },
    shock:  { life: 2.4, fear: .75, say: ['My hair is standing up!', 'It is electric!', 'Do not touch me!'], again: ['Not the lightning again!', 'I can smell it coming!'] },
    ice:    { life: 2.8, fear: .6,  say: ['So cold!', 'I can see my breath!', 'My fingers!'], again: ['Not the cold again!', 'I still cannot feel my toes!'] },
    water:  { life: 2.4, fear: .6,  say: ['Hold your breath!', 'I can’t swim!', 'Water!'], again: ['Not the wave again!', 'I am still wet from the last one!'] },
    ground: { life: 2.6, fear: .7,  say: ['The floor is moving!', 'Something is under me!', 'My feet!'], again: ['Not the floor again!', 'Up! Get off the floor!'] },
    pull:   { life: 4,   fear: .8,  say: ['It is pulling me in!', 'Hold on to something!', 'Let go of me!'], again: ['Not that hole again!', 'It wants me back!'] },
    swarm:  { life: 4,   fear: .75, say: ['Get them off me!', 'They are everywhere!', 'Shoo!'], again: ['Not those things again!', 'They remember me!'] },
    gas:    { life: 3.2, fear: .6,  say: ['What is that smell?', 'Do not breathe it!', 'My throat!'], again: ['I am not breathing that again!', 'That smell again!'] },
    sound:  { life: 2.6, fear: .6,  say: ['Make it stop!', 'So loud!', 'My ears are ringing!'], again: ['Not that noise again!', 'Cover your ears!'] },
    bright: { life: 2.2, fear: .5,  say: ['I can’t see!', 'Too bright!', 'My eyes!'], again: ['Eyes shut, eyes shut!', 'Not the light again!'] },
    fists:  { life: 2.2, fear: .65, say: ['Who is there?', 'Hey, back off!', 'Not the face!'], again: ['Not the fists again!', 'I know how this one ends!'] },
    weird:  { life: 3,   fear: .55, say: ['What IS that?', 'That is not possible.', 'Did you see that?'], again: ['It is doing it again!', 'No. Nope. Not that one.'] },
    good:   { life: 4,   fear: 0,   say: ['That feels warm.', 'Oh. That is nice.', 'Is it over?'], again: ['The nice one again!', 'Yes, more of that.'] },
  };
  const OF = {
    sky: 'meteor lightning hail canon_spirit_bomb fiction_strike fiction_emperor fiction_tempest fiction_dark p2_pocket_piano p2_thunder_caption p2_pixel_stack hooks',
    fire: 'fireball geyser firewhip canon_amaterasu aff_kiln_brand p2_ember_forms p2_foxfire_parade fiction_inferno fiction_fist fiction_brand fiction_nova fusion_fire fusion_lava fusion_ash',
    beam: 'laser canon_special_beam_cannon canon_hollow_purple canon_star_finger p2_meteor_palm p2_kaiju_crown p2_wizard_return p2_inversion_lane fiction_final fiction_death fiction_galick fiction_spirit fiction_lux fiction_optic fiction_vision',
    blade: 'windcutter sawring canon_rasenshuriken canon_destructo_disc canon_dismantle canon_malevolent_shrine canon_emerald_splash canon_slave_arrow aff_widowglass p2_panel_break p2_paper_constellation fiction_wheel fusion_crystal',
    blast: 'push p2_roulette_mark fiction_push fiction_hellzone fiction_bang fiction_tri fiction_black fiction_red fiction_fus fiction_clap',
    shock: 'canon_chidori canon_force_lightning fiction_laguna fiction_kennen fusion_spark',
    ice: 'freeze icewall canon_ice_ball aff_marrow_lattice p2_glass_dragon fiction_age fiction_anivia fiction_path fiction_breath fusion_ice fusion_frost',
    water: 'tidal p2_bell_of_tides fiction_dragon fiction_nami fusion_water',
    ground: 'quake vines stalagmite thornburst beartraps boulder sandstorm canon_sand_coffin p2_transmute_grid fiction_forest fiction_zyra fiction_chogath fiction_fissure fiction_ravage fusion_earth fusion_vine fusion_sand',
    pull: 'blackhole whirl gravflip crush canon_planetary_devastation p2_folding_sky p2_magnet_yoke p2_bargain_thread p2_ornithopter_wake fiction_pull fiction_blue fiction_hole fiction_tornado fusion_wind fusion_metal fusion_gravity fusion_storm',
    swarm: 'bees crows nightmare',
    gas: 'acid canon_acid_spit aff_gutterbloom spores suffocate boil fusion_mist',
    sound: 'scream p2_hex_notes fiction_voice fiction_shriek fusion_sound',
    bright: 'solar fusion_sun',
    fists: 'canon_gum_gum_gatling p2_eight_gates p2_shadow_relay p2_orbit_fist p2_kitchen_comet p2_rail_dash p2_redline_vault p2_elastic_rebound p2_moon_rabbit',
    good: 'heal bloom p2_savepoint fiction_wish fusion_life',
  };
  const KINDOF = {};
  for (const k in OF) for (const id of OF[k].split(' ')) KINDOF[id] = k;
  const kindOf = (id) => KINDOF[id] || 'weird'; // time, space and mind powers, and anything added later

  Object.assign(ACTL, { stare: 'Staring at it', duckdown: 'Ducking', hop: 'Hopping', resist: 'Holding on', swat: 'Swatting', holdbreath: 'Holding his breath', ears: 'Covering his ears', eyes: 'Shielding his eyes', guard: 'Guarding', curious: 'Curious', roll: 'Rolling out the flames', playdead: 'Playing dead', shield: 'Hiding behind someone', helping: 'Helping', struggle: 'Fighting for air', phobia: 'Remembers that one' });
  Object.assign(ARMP, {
    ears: { shoulder: -128, elbow: -148, wrist: -10, neck: 10, head: 22 },
    eyes: { shoulder: -112, elbow: -128, wrist: -20, neck: -6, head: -8 },
    mouth: { shoulder: -62, elbow: -142, wrist: -10, neck: 6, head: 12 },
    guard: { shoulder: -64, elbow: -118, wrist: 0, neck: 4, head: 14 },
    press: { shoulder: -58, elbow: -22, wrist: 30 },
    swim: { shoulder: -150, elbow: -40, wrist: 0 },
    limp: { shoulder: 8, elbow: -6, wrist: 0 },
  });

  const TH = []; // live threats: {x, y, kind, t0, life, r, id}
  const R = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.random() * a.length | 0];
  function add(o) {
    const k = KIND[o.kind] ? o.kind : 'weird';
    TH.push({ x: o.x, y: o.y ?? -90, kind: k, id: o.id || k, t0: T, life: o.life || KIND[k].life, r: o.r || 900, soft: !!o.soft });
    if (TH.length > 8) TH.shift();
    bodiesWakeNear?.(o.x, o.y ?? -90, o.r || 900);
  }
  const st = () => V.bl || (V.bl = { mem: {}, sayT: -99, deadT: -99, hurt: -1, know: 0 });
  const canMind = () => !V.dead && V.consc > .6 && !(V.ko > 0) && !V.zombie && !V.patient && SEG.head.connected && !ACT.on && OPT.react;
  function speak(list, gap) {
    const s = st();
    if (T - s.sayT < (gap ?? 3.5) || !OPT.speech) return;
    s.sayT = T;
    try { emoSay(pick(list)); } catch (_) {}
  }
  // the threat that matters most to this person right now
  function worst(x, y) {
    let best = null, top = 0;
    for (const t of TH) {
      const d = Math.hypot(t.x - x, t.y - y); if (d > t.r) continue;
      const k = (KIND[t.kind].fear + .05) * (1.25 - d / t.r) * (1 + .25 * (st().mem[t.kind] || 0));
      if (k > top) { top = k; best = t; }
    }
    return best && { t: best, d: Math.abs(best.x - x), k: top };
  }

  // called inside aware(): returns the flags the game's own mind already understands
  window.BL_SENSE = function (x, y, dt) {
    if (!OPT.react || !canMind()) return null;
    const s = st(), w = worst(x, y);
    s.now = null;
    if (!w) return null;
    const t = w.t, K = KIND[t.kind], known = s.mem[t.kind] || 0, react = mindS().react * (known ? .45 : 1), age = T - t.t0;
    if (age < react && !t.soft) return null; // it takes him a moment, less so the second time
    s.now = t; s.seen = T;
    V.look = { x: t.x, y: t.y, until: T + .3, k: .9 };
    if (K.fear) { V.thx = t.x; V.fear = Math.min(1, Math.max(V.fear, K.fear * Math.min(1, .45 + w.k * .5) * (t.soft ? .55 : 1))); }
    if (s.said !== t) { s.said = t; speak(known ? K.again : K.say, t.soft ? 1 : 3.5); }
    if (t.soft) return { near: w.d < 320 };
    switch (t.kind) {
      case 'beam': case 'blade': return age < react + .55 ? { in: true } : { blast: true };
      case 'sky': return age < react + .5 ? null : { blast: true };
      case 'good': case 'weird': case 'bright': case 'sound': case 'pull': case 'water': return null;
      case 'fists': return { in: true };
      default: return { blast: true };
    }
  };

  const walk = (v, run, dt) => { V.walk += (v - V.walk) * Math.min(1, 6 * dt); V.mindRun = run; };
  // the game's own mind rewrites the arm pose every step, so the ramp is kept here
  const arms = (p, w, dt) => { const s = st(); if (s.ap !== p || T - (s.at || -9) > .3) { s.ap = p; s.aw = .1; } s.at = T; s.aw = Math.min(w, s.aw + 5 * dt); V.armP = p; V.armW = s.aw; };
  const others = () => { const me = BCUR; const o = []; forBodies((b) => { if (b !== me) o.push({ b, x: bodyX(), up: V.rise > .6, dead: V.dead, pain: V.painEff, bleed: bleedNow() }); }); return o; };
  const bleedNow = () => { let n = 0; for (const s of segs) if (s.connected) for (const w of s.wounds) if (w.bleed > 0 && !w.band) n += w.bleed; return n; };
  const edge = (dir) => dir > 0 ? bodyX() > ROOM - 46 : bodyX() < 46 - ROOM;

  // what makes each kind look different, on top of what the game's mind decided
  function style(t, dt) {
    const s = st(), x = bodyX(), away = Math.sign(x - t.x) || 1, up = V.rise > .99, age = T - t.t0, stuck = edge(away), d = Math.abs(t.x - x);
    const say = (a) => { V.act = a; };
    if (t.soft) { say('phobia'); if (up) { arms('handsup', .9, dt); if (d < 260 && !stuck) walk(.6 * away, 0, dt); } return; }
    switch (t.kind) {
      case 'sky': if (age < mindS().react + .5) { say('stare'); walk(0, 0, dt); if (up) arms('eyes', .55, dt); } break;
      case 'beam': case 'blade': if (up && age < mindS().react + .55) { say('duckdown'); V.cow = Math.min(1, V.cow + 7 * dt); walk(0, 0, dt); } break;
      case 'ground': if (up) { say('hop'); walk(stuck ? 0 : .8 * away, .5, dt); arms('flail', .55, dt); if (T > (s.hopT || 0) && P[SEG.nearFoot.a].y > -14) { s.hopT = T + R(.35, .6); const k = (hPrev || 1 / 360) * 105; for (const p of P) p.py += k; } } break;
      case 'pull': say('resist'); if (up) { walk(.9 * away, .35, dt); arms('flail', .5, dt); P[SEG.chest.a].x += away * 5 * dt; } else if (armOK('near') || armOK('far')) { V.crawlDir = away; arms('crawl', 1, dt); } break;
      case 'swarm': if (up) { say('swat'); arms('flail', 1, dt); if (!stuck) walk(away * (.7 + .3 * Math.sin(4 * T)), .8, dt); else walk(.5 * Math.sin(3 * T), 0, dt); } break;
      case 'gas': say('holdbreath'); arms('mouth', 1, dt); if (up && !stuck) walk(away, .6, dt); break;
      case 'sound': say('ears'); arms('ears', 1, dt); if (up) { V.cow = Math.min(.55, V.cow + 2 * dt); if (!stuck && d < 260) walk(.5 * away, 0, dt); } break;
      case 'bright': say('eyes'); arms('eyes', 1, dt); if (up && !stuck) walk(.35 * away, 0, dt); break;
      case 'water': if (up) { say('balance'); arms('flail', .6, dt); if (!stuck) walk(away, .7, dt); } break;
      case 'fists': if (up) { say('guard'); arms('guard', 1, dt); V.cow = Math.min(.35, V.cow + 2 * dt); if (!stuck) walk(.4 * away, 0, dt); } break;
      case 'ice': if (up) { arms('guard', .8, dt); P[SEG.chest.a].x += .06 * Math.sin(41 * T); } break;
      case 'weird': if (up) { const close = d < 170; say(close ? 'backoff' : 'stare'); if (close) { arms('handsup', .8, dt); if (!stuck) walk(.55 * away, 0, dt); } else walk(0, 0, dt); } break;
      case 'good': if (up) { say('curious'); V.fear = Math.max(0, V.fear - .5 * dt); V.armW = Math.max(0, V.armW - 2 * dt); walk(d > 34 ? -.45 * away : 0, 0, dt); mindFace(t.x); } break;
    }
    // somebody else to stand behind
    if (up && mindS().brave < .4 && (t.kind === 'fire' || t.kind === 'beam' || t.kind === 'blast') && T - t.t0 > .6) {
      const o = others().filter((q) => q.up && !q.dead && Math.abs(q.x - x) < 230 && Math.abs(q.x - t.x) < 400)[0];
      if (o) { const gx = o.x + (Math.sign(o.x - t.x) || 1) * 30; if (Math.abs(gx) < ROOM - 30) { say('shield'); const k = gx - x; walk(Math.abs(k) > 10 ? Math.sign(k) : 0, Math.abs(k) > 10 ? .9 : 0, dt); if (Math.abs(k) < 30) V.cow = Math.min(.8, V.cow + 3 * dt); if (s.hid !== t) { s.hid = t; speak(['Take them, not me!', 'You first!', 'Stay right there!'], 1); } } }
    }
  }

  const aware0 = aware;
  aware = function (dt) {
    const r = aware0.apply(this, arguments);
    if (!OPT.react || STORY.on || V.dead) return r;
    const s = st(), burning = segs.some((q) => q.connected && q.fireT > 0);
    // pain teaches: what was near when it hurt is what he fears next time
    const t = s.now;
    if (V.hurtT > s.hurt) { s.hurt = V.hurtT; const k = burning ? 'fire' : t && !t.soft ? t.kind : null; if (k && k !== 'good' && T - (s.learn || -9) > 1.2) { s.learn = T; s.mem[k] = Math.min(4, (s.mem[k] || 0) + 1); } if (s.dead > T) { s.dead = 0; V.riseCD = 0; speak(['AH! Okay, okay! I am alive!', 'Ow! Fine, you got me!'], 0); } }
    // under water: no base reaction exists, he just sinks
    if (V.subm && !V.zombie && V.consc > .25) { struggle(s, dt); return r; }
    if (!canMind()) return r;
    if (burning) { roll(s, dt); return r; }
    if (t && T - t.t0 < t.life) { style(t, dt); return r; }
    if (playDead(s, dt)) return r;
    holdWound(s, dt);
    help(s, dt);
    return r;
  };

  // hurt with nothing else to do about it: a hand goes to the worst wound he can reach
  function holdWound(s, dt) {
    if (T - (V.hurtT ?? -9) > 8 || V.painEff < 10 || V.consc < .5 || V.gun) return;
    if (T > (s.wT || 0)) {
      s.wT = T + .4; s.w = null; let b = .12;
      for (const q of segs) if (q.connected && /chest|abd|Thigh|UpperArm|neck/.test(q.id)) for (const w of q.wounds) if ((w.bleed || 0) > b && !w.plug) { b = w.bleed; s.w = { q, w }; }
    }
    if (!s.w || !s.w.q.wounds.includes(s.w.w)) return;
    const side = s.w.q.id.startsWith('near') && s.w.q.id !== 'nearThigh' ? 'far' : 'near', h = SEG[side + 'Hand'];
    if (!h?.connected || !armOK(side)) return;
    const c = woundCenter(s.w.w), p = toWorld(s.w.q, c.s, c.w);
    pullPt(P[h.b], p.x, p.y, .16, 1.6); pullPt(P[h.a], p.x - 5 * FACE, p.y + 2, .08, .9);
  }

  function struggle(s, dt) {
    const pool = poolAt(P[SEG.head.a].x, P[SEG.head.a].y); if (!pool) return;
    const w = clamp(V.spo2 / 80, .15, 1) * clamp(V.consc * 1.3, 0, 1), top = poolSurfY(pool);
    V.act = 'struggle'; V.fear = 1;
    arms(Math.sin(2.2 * T) > -.2 ? 'swim' : 'flail', 1, dt);
    V.riseCD = Math.min(V.riseCD || 0, T + .2);
    const beat = Math.max(0, Math.sin(7 * T)), lift = (26 + 90 * beat) * w * dt; // kicks his way up, weaker as the air runs out
    for (const [q, k] of [[SEG.head, 1], [SEG.chest, .9], [SEG.abd, .35]]) for (const i of [q.a, q.b]) if (P[i].y > top - 6) { P[i].y -= lift * k; P[i].py -= lift * k * .55; }
    for (const side of ['near', 'far']) {
      const sh = SEG[side + 'Shin'], ph = 11 * T + (side === 'near' ? 0 : Math.PI);
      if (sh?.connected) { const p = P[sh.b]; p.x += 60 * Math.sin(ph) * w * dt; p.px += 20 * Math.sin(ph) * w * dt; }
      const h = SEG[side + 'Hand']; if (h?.connected && armOK(side)) pullPt(P[h.b], clamp(P[h.b].x, pool.x - 80, pool.x + 80), top - 22, .05 * w, 1.1 * w);
    }
    if (!s.sub) { s.sub = T; emitLog('Under water · he kicks and claws for the surface', 'bad'); }
    if (T - (s.subS || -9) > .5) { s.subS = T; if (beat > .5) emitSound('splash', .25 * w); }
  }

  function roll(s, dt) { // stop, drop and roll: he only knows to do it after his first burn, or after 2 s of panic
    s.fire = (s.fire || 0) + dt;
    if (s.fire < ((s.mem.fire || 0) > 1 ? .35 : 2) || V.painEff > 92) return;
    if (V.rise > .5) { V.rise = 0; rxBrace(rxPick([1, -1])); s.rollD = Math.random() < .5 ? 1 : -1; V.riseCD = T + 3; speak(['Stop, drop and roll!', 'Roll! Roll!'], 0); return; }
    V.act = 'roll'; V.riseCD = Math.max(V.riseCD || 0, T + .8);
    if (edge(s.rollD)) s.rollD *= -1;
    const k = 55 * dt, c = { x: (P[SEG.chest.a].x + P[SEG.abd.b].x) / 2, y: (P[SEG.chest.a].y + P[SEG.abd.b].y) / 2 };
    for (const q of [SEG.chest, SEG.abd, SEG.head]) for (const i of [q.a, q.b]) { const p = P[i]; p.x += s.rollD * k; p.px += s.rollD * k * .7; p.py += .25 * Math.sin(9 * T + (p.x - c.x) * .05); }
    for (const q of segs) if (q.fireT > 0) { q.fireT -= 1.6 * dt; if (q.fireT <= 0) q.ext = T; }
    if (!segs.some((q) => q.connected && q.fireT > 0)) { s.fire = 0; emitLog('He rolled the flames out', 'good'); }
  }

  function playDead(s, dt) { // lies still and hopes, but the monitor gives him away
    if (s.dead > T) {
      V.act = 'playdead'; V.riseCD = T + .5; V.walk = 0; arms('limp', 1, dt); V.flinch = 0; V.look = null;
      if (s.dead - T < 1.2) { V.look = { x: V.thx ?? bodyX() + 100, y: -120, until: T + .2, k: 1 }; speak(['Is it gone?', 'Did it work?'], 2); }
      return true;
    }
    const down = V.rise <= .001 && V.lowT > .8;
    if (!down || V.fear < .45 || V.painEff > 82 || V.painEff < 12 || mindS().brave > .62 || T - s.deadT < 25 || T - (V.hurtT ?? -9) < 1) return false;
    s.deadT = T; if (srand() > .5) return false;
    s.dead = T + R(5, 9); s.sayT = T;
    emitLog((BID ? BCUR.name || 'They' : 'He') + ' goes limp and plays dead · heart rate ' + Math.round(V.hr), 'info');
    return true;
  }

  function help(s, dt) { // once it is quiet, a brave one goes to whoever is bleeding on the floor
    if (!BODIES.length || V.rise < .99 || mindS().brave < .45 || V.painEff > 35 || T - (s.seen || -9) < 2.5 || V.gun) return;
    const x = bodyX(), o = others().filter((q) => !q.dead && !q.up && q.bleed > .15 && Math.abs(q.x - x) < 500).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (!o) return;
    const k = o.x - x; V.act = 'helping'; V.fear = Math.max(0, V.fear - .3 * dt);
    mindFace(o.x); V.look = { x: o.x, y: -20, until: T + .3, k: .9 };
    if (Math.abs(k) > 34) { V.armW = Math.max(0, V.armW - 2 * dt); walk(Math.sign(k), .35, dt); return; }
    walk(0, 0, dt); V.cow = Math.min(1, V.cow + 3 * dt); arms('press', 1, dt);
    if (s.helped !== o.b) { s.helped = o.b; speak(['I have got you. Keep breathing.', 'Press here. Stay with me.'], 0); emitLog((BID ? BCUR.name || 'Someone' : 'He') + ' kneels down and presses on the bleeding', 'good'); }
    withBody(o.b, () => { let b = null; for (const q of segs) if (q.connected) for (const w of q.wounds) if (w.bleed > 0 && (!b || w.bleed > b.bleed)) b = w; if (b) b.bleed *= Math.exp(-.35 * dt); V.fear = Math.max(0, V.fear - .1 * dt); });
  }

  // ---------- powers report what they are and where ----------
  const DUR = { canon_malevolent_shrine: 14, canon_unlimited_void: 14, blackhole: 12, fiction_hole: 14, canon_planetary_devastation: 8, bees: 7, crows: 5, nightmare: 7, sandstorm: 5, quake: 4, eclipse: 8, fiction_veigar: 10, hail: 4 };
  const tap0 = powerTap;
  powerTap = function (a, b) {
    const id = tool, p = b && typeof b.x === 'number' ? b : a;
    const r = tap0.apply(this, arguments);
    if (p && Number.isFinite(p.x) && !STORY.on) add({ x: p.x, y: p.y, kind: kindOf(id), id, life: DUR[id] });
    return r;
  };
  // just picking up the thing that hurt him most is enough, once he knows it
  const sel0 = selectTool;
  selectTool = function (id) {
    const was = tool, r = sel0.apply(this, arguments);
    try {
      const q = TOOL[id];
      if (id !== was && q && q.cat === 'power' && !STORY.on && V && V.bl && (V.bl.mem[kindOf(id)] || 0) >= 3 && canMind()) { const x = bodyX(); add({ x: x + 200 * (x > 0 ? -1 : 1), y: -120, kind: kindOf(id), id, life: 1.6, soft: true }); }
    } catch (_) {}
    return r;
  };
  const step0 = physStep;
  physStep = function (dt) { for (let i = TH.length - 1; i >= 0; i--) if (T - TH[i].t0 > TH[i].life) TH.splice(i, 1); return step0.apply(this, arguments); };
  const reset0 = reset;
  reset = function () { TH.length = 0; return reset0.apply(this, arguments); };
  // ---------- body bugs from the old list ----------
  // Prosthetics came off when he was lifted by them: they were so light that the joint solver could not hold his weight.
  const PMASS = { wood: .65, metal: .5, carbon: .28 }, pros0 = prosBuild;
  prosBuild = function () {
    const r = pros0.apply(this, arguments);
    for (const q of segs) if (q.pros && !q.blMass) { q.blMass = 1; q.mass *= .9 / (PMASS[q.pros.m] || .9); for (const i of [q.a, q.b]) { P[i].m = q.mass / 2; P[i].im = 1 / P[i].m; } }
    return r;
  };
  // An arrow or a lodged blade below a cut stayed with the stump, floating past its end. It now goes with the cut-off part.
  const cut0 = cutLimbAt;
  cutLimbAt = function (q, at) {
    const n = segs.length, len = q.len, r = cut0.apply(this, arguments);
    if (r && segs.length > n && q.len < len) {
      const b = segs[n], t = q.len;
      for (const a of ARSTUCK) if (a.seg === q && a.s > t) { a.seg = b; a.s -= t; }
      for (const o of MW) if (o.stuck && o.stuck.g === q && o.stuck.cs > t) { o.stuck.g = b; o.stuck.s -= t; o.stuck.cs -= t; }
    }
    return r;
  };

  window.BL_THREAT = { add, TH, KIND, kindOf };
});
