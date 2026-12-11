// Animal care: feed the farm each morning and, after a night's sleep, collect eggs, milk and wool to sell.
const Animals = (() => {
  const fed = () => S.fed === S.day;
  const label = () => S.pending ? 'Collect eggs, milk and wool' : !fed() ? 'Feed the animals (₹10)' : 'The animals are content';
  function use() {
    if (S.pending) {
      S.inv.goods = (S.inv.goods || 0) + S.pending; Sound.play('win'); FX.burst(S.x + 8, S.y - 6, '#fff4c0', 16);
      const n = S.pending; S.pending = 0; hud(); save();
      return say(null, [`You collect ${n} farm goods: eggs, milk and wool. Sell them in the delivery box.`]);
    }
    if (!fed()) {
      if (S.coins < 10) { Sound.play('bad'); return toast('Feed costs ₹10. Earn a little more first.'); }
      S.coins -= 10; S.fed = S.day; Skills.gain('farm', 2); hud(); Sound.play('pick');
      FX.text(S.x + 8, S.y - 12, '♥ fed', '#ff7aa8'); FX.burst(S.x + 8, S.y, '#ffd23f', 10);
      return say(null, ['Hay in the manger and fresh water in the trough. Tomorrow there will be eggs, milk and wool.']);
    }
    say(null, ['Fed and happy. Come back after the next night\'s sleep.']);
  }
  function attach() {
    const o = MAPS.home.objs.find(o => o.label === 'Trough'); if (!o) return;
    o.use = use; Object.defineProperty(o, 'label', { get: label, configurable: true });
  }
  return { use, attach, label };
})();
(() => {
  const build0 = buildFarm; buildFarm = function () { const r = build0.apply(this, arguments); Animals.attach(); return r; };
  const sleep0 = sleep;
  sleep = function () { const wasFed = S.fed === S.day; const r = sleep0.apply(this, arguments); if (wasFed) S.pending = (S.pending || 0) + 3; return r; };
})();
