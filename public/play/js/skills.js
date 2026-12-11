// Skill levels (Farming, Fishing, Bug Hunting) and tool upgrades bought from Raju Kaka.
const Skills = (() => {
  const KINDS = {
    farm: ['Farming', 'Planting and watering cost less energy. Level 3: a chance of a bonus harvest.'],
    fish: ['Fishing', 'Each level makes the green catch bar taller.'],
    bugs: ['Bug Hunting', 'Level 3 and up: your swat sometimes hits twice.'],
  };
  const NEED = [0, 12, 35, 70, 120, 200];                 // xp for levels 1 to 6
  const xp = () => S.xp || (S.xp = { farm: 0, fish: 0, bugs: 0 });
  const level = k => { const v = xp()[k] || 0; let l = 1; while (l < NEED.length && v >= NEED[l]) l++; return l; };
  function gain(k, n) {
    const before = level(k); xp()[k] = (xp()[k] || 0) + (typeof Workspace !== 'undefined' && Workspace.has('tablet') ? n * 1.25 : n);
    const after = level(k);
    if (after > before) {
      Sound.play('win'); FX.text(S.x + 8, S.y - 20, KINDS[k][0].toUpperCase() + ' LV ' + after, '#9cff8a'); FX.burst(S.x + 8, S.y + 4, '#9cff8a', 16);
      toast(`${KINDS[k][0]} level ${after}!`);
    }
  }
  const cost = (base, k) => Math.max(1, base - (level(k) >= 3 ? 1 : 0));
  const bonusHarvest = () => level('farm') >= 3 && Math.random() < .3;
  const page = () => `<div class="journal">${Object.entries(KINDS).map(([k, [name, text]]) => {
    const l = level(k), v = xp()[k] || 0, next = NEED[l], from = NEED[l - 1], pct = next ? Math.round((v - from) / (next - from) * 100) : 100;
    return `<div><b>${name}</b> level ${l}${next ? '' : ' (max)'}<div style="height:6px;background:#d7c39a;margin:3px 0;border:1px solid #6a4a2a"><div style="height:100%;width:${pct}%;background:#5fa23c"></div></div><small>${text}</small></div>`;
  }).join('')}</div>`;
  return { gain, level, cost, bonusHarvest, page, xp };
})();

const Upgrades = (() => {
  const TOOLS = {
    pen: ['Pen Tool', 'Tier 2 saves energy. Tier 3 prepares three plots at once.'],
    bottle: ['Water Bottle', 'Tier 2 saves energy. Tier 3 waters three plots at once.'],
    rod: ['Insight Rod', 'Each tier makes the catch bar taller.'],
  };
  const PRICE = [0, 150, 400];
  const tier = k => (S.tools && S.tools[k]) || 0;
  // tiles a tool reaches: the one in front, and with tier 3 its two neighbours sideways
  const reach = (k, fx, fy) => {
    if (tier(k) < 2) return [[fx, fy]];
    const side = S.dir === 'left' || S.dir === 'right' ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
    return [[fx, fy], ...side.map(([dx, dy]) => [fx + dx, fy + dy])];
  };
  const cost = (k, base) => Math.max(1, base - (tier(k) >= 1 ? 1 : 0));
  function menu() {
    S.tools = S.tools || {};
    const rows = Object.entries(TOOLS).map(([k, [name, text]]) => {
      const t = tier(k), next = PRICE[t + 1];
      return [t >= 2 ? `${name}: max tier` : `Upgrade ${name} (tier ${t + 2}) ₹${next}`, () => {
        if (t >= 2) return;
        if (S.coins < next) { Sound.play('bad'); return toast('Not enough coins'); }
        S.coins -= next; S.tools[k] = t + 1; Sound.play('win'); hud(); save(); toast(`${name} upgraded to tier ${t + 2}!`); menu();
      }, 'choice'];
    });
    modal(`<h2>Raju Kaka's workshop corner</h2><p>You have ₹ ${S.coins}. ${Object.entries(TOOLS).map(([k, [n, t]]) => `<br><b>${n}</b> tier ${tier(k) + 1}: ${t}`).join('')}</p>`, [...rows, ['Back', shop]]);
  }
  return { menu, tier, reach, cost, TOOLS };
})();
