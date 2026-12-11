// The journal's Collections page: everything there is to catch, grow, squash and unlock, with a completion total.
const Collections = (() => {
  const rows = () => {
    S.catches = S.catches || {}; S.kills = S.kills || {}; S.harv = S.harv || {}; S.fest = S.fest || {}; S.ev = S.ev || {}; S.work = S.work || {}; S.tools = S.tools || {};
    const sections = [
      ['Insights caught', Fishing.KINDS.map(k => [k.name, S.catches[k.id] || 0])],
      ['Bugs squashed', Object.entries(Bugs.KINDS).map(([id, k]) => [k.name, S.kills[id] || 0])],
      ['Crops harvested', Object.entries(Crops.KINDS).map(([id, k]) => [k.name, S.harv[id] || 0])],
      ['Festivals', Object.entries(Festival.INFO).map(([id, f]) => [f[0], S.fest[id] ? 1 : 0])],
      ['Heart events', Object.keys(HEART_EVENTS).flatMap(id => [2, 4].map(l => [`${PEOPLE[id].name}, ${l} hearts`, S.ev[id + l] ? 1 : 0]))],
      ['Workspace', Object.entries(Workspace.ITEMS).map(([id, it]) => [it.name, S.work[id] ? 1 : 0])],
      ['Tool upgrades', Object.entries(Upgrades.TOOLS).map(([id, t]) => [t[0] + ' tier 3', (S.tools[id] || 0) >= 2 ? 1 : 0])],
    ];
    return sections;
  };
  const total = () => { const all = rows().flatMap(([, list]) => list); return [all.filter(([, n]) => n > 0).length, all.length]; };
  function page() {
    const [done, all] = total(), pct = Math.round(done / all * 100);
    return `<p><b>Collection ${done}/${all} (${pct}%)</b>${done === all ? ' - Master Designer!' : ''}</p><div style="height:6px;background:#d7c39a;border:1px solid #6a4a2a;margin-bottom:6px"><div style="height:100%;width:${pct}%;background:#d98a2e"></div></div>
      <div class="journal">${rows().map(([name, list]) => `<div><b>${name}</b><br>${list.map(([n, c]) => `<span style="opacity:${c ? 1 : .45}">${c ? '✓' : '○'} ${n}${c > 1 ? ' ×' + c : ''}</span>`).join(' · ')}</div>`).join('')}</div>`;
  }
  return { page, total };
})();
