// Items from scratch: a mod item may leave out `base`. It gets a neutral stand-in so every registrar works,
// and its own sprite / sound / numbers (f.*) override the look, sound and stats.
(function () {
  const DEF = { firearm: 'pistol', melee: 'knife', prop: 'crate', drug: 'painkiller', ammo: 'fmj', condition: null, outfit: null, scene: null };
  const orig = ModAPI.registerItem;
  ModAPI.registerItem = function (e) {
    if (e && !e.base && DEF[e.type]) e = Object.assign({}, e, { base: DEF[e.type], scratch: true });
    return orig.call(ModAPI, e);
  };
  window.BL_MODS = { DEF };
})();
