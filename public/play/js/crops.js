// Three kinds of seed: Idea Seeds (the story crop), quick Sketch Sprouts and slow, valuable Golden Concepts.
const Crops = (() => {
  const KINDS = {
    idea: { key: 'seed', name: 'Idea Seed', need: 4, price: 20, info: 'Grows in 4 days. Harvest a project and a glimpse of the future.' },
    sprout: { key: 'sseed', name: 'Sketch Sprout', need: 2, price: 12, info: 'Grows in 2 days. Ships itself for ₹70.' },
    golden: { key: 'gseed', name: 'Golden Concept', need: 6, price: 60, info: 'Grows in 6 days. Yields three projects.' },
  };
  const order = () => Object.keys(KINDS);
  const owned = id => S.inv[KINDS[id].key] || 0;
  const current = () => (KINDS[S.seedType] && S.seedType) || 'idea';
  function cycle() {
    const list = order(); let i = list.indexOf(current());
    for (let n = 0; n < list.length; n++) { i = (i + 1) % list.length; if (owned(list[i]) > 0 || list[i] === 'idea') break; }
    S.seedType = list[i]; hud(); toast(`${KINDS[S.seedType].name} (${owned(S.seedType)}) - ${KINDS[S.seedType].info}`);
  }
  function grow(p) {
    const k = KINDS[p.crop || 'idea']; p.days = (p.days || 0) + 1;
    p.stage = Math.min(4, Math.floor(p.days * 4 / k.need));
  }
  function plant(plot, fx, fy) {
    const id = current(), k = KINDS[id];
    if (!owned(id)) { if (id !== 'idea') { S.seedType = 'idea'; return plant(plot, fx, fy); } return toast('Out of seeds. Visit Raju Kaka.'); }
    S.inv[k.key]--; plot.stage = 0; plot.days = 0; plot.crop = id;
    FX.burst(fx * T + 8, fy * T + 8, '#ffe9a8', 6); Sound.play('pick'); hud(); save();
  }
  function harvestSprout(key, fx, fy) {
    S.harv = S.harv || {}; S.harv.sprout = (S.harv.sprout || 0) + 1; delete S.plots[key]; S.box += 70; Skills.gain('farm', 3);
    FX.burst(fx * T + 8, fy * T + 6, '#9cff8a', 18); FX.text(fx * T + 8, fy * T - 6, '+₹70 shipped', '#ffd23f'); Sound.play('win'); toast('Sketch Sprout shipped. Paid tonight.'); save();
  }
  function art(p) {
    const base = Art.crop(p.stage);
    if (p.crop === 'sprout' && p.stage >= 3 && Craft.prop('greens')) return Craft.prop('greens');
    if (p.crop === 'golden' && p.stage === 4 && Craft.prop('sunflower2')) return Craft.prop('sunflower2');
    return base;
  }
  function shopRows(buy) {
    return ['sprout', 'golden'].map(id => [`${KINDS[id].name} ₹${KINDS[id].price}: ${KINDS[id].info}`, buy(KINDS[id].key, KINDS[id].price), 'choice']);
  }
  return { KINDS, cycle, grow, plant, harvestSprout, art, shopRows, current, owned };
})();
