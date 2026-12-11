// Your desk at home: spend what you earn on the tools a designer actually uses.
const Workspace = (() => {
  const ITEMS = {
    monitor: { name: 'Second monitor', price: 250, text: 'Deliveries in the box pay 10% more.' },
    tablet: { name: 'Drawing tablet', price: 350, text: 'You earn skill points 25% faster.' },
    chair: { name: 'Ergonomic chair', price: 300, text: 'Every action costs a little less energy.' },
    kettle: { name: 'Chai kettle', price: 200, text: 'A fresh cutting chai waits for you each morning.' },
  };
  const has = id => !!(S.work && S.work[id]);
  const energy = n => has('chair') ? Math.max(1, Math.round(n * .85)) : n;
  function menu() {
    S.work = S.work || {};
    const rows = Object.entries(ITEMS).map(([id, it]) => [has(id) ? `${it.name}: owned` : `${it.name} ₹${it.price}: ${it.text}`, () => {
      if (has(id)) return menu();
      if (S.coins < it.price) { Sound.play('bad'); return toast('Not enough coins'); }
      S.coins -= it.price; S.work[id] = true; Sound.play('win'); hud(); save(); toast(`${it.name} set up on your desk.`); menu();
    }, 'choice']);
    modal(`<h2>Your workspace</h2><p>You have ₹ ${S.coins}. A good setup makes the work easier.</p>`, [...rows, ['Back', desk]]);
  }
  function desk() {
    const first = () => S.season === 'summer' && !S.q.s_desk ? deskSetup() : journal();
    say(null, ['Your desk. What would you like to do?'], [['Journal', first], ['Workspace upgrades', menu], ['Not now', null]]);
  }
  const art = {
    monitor: () => sprite('ws-monitor', 20, 18, g => { g.r(1, 1, 18, 11, '#2a2a38').r(2, 2, 16, 9, '#7ac8ff').r(4, 4, 6, 1, '#fff').r(4, 6, 10, 1, '#cfeaff').r(4, 8, 4, 1, '#ffd23f').r(9, 12, 2, 3, '#2a2a38').r(5, 15, 10, 2, '#2a2a38'); }),
    tablet: () => sprite('ws-tablet', 18, 12, g => { g.r(1, 2, 16, 9, '#3a3a48').r(2, 3, 14, 7, '#e8e4dc').r(4, 5, 6, 1, '#7b61ff').r(5, 7, 7, 1, '#ff7262').r(14, 1, 3, 1, '#9a85ff'); }),
    chair: () => sprite('ws-chair', 18, 18, g => { g.rr(3, 1, 12, 9, 3, '#3a3a48').r(4, 2, 10, 4, '#5a5a70').rr(2, 9, 14, 4, 2, '#2a2a38').r(8, 12, 2, 4, '#555').r(3, 15, 12, 2, '#2a2a38'); }),
    kettle: () => sprite('ws-kettle', 14, 14, g => { g.rr(2, 5, 10, 8, 3, '#c0c8d4').r(3, 6, 2, 5, '#fff').r(11, 7, 3, 2, '#c0c8d4').r(5, 2, 4, 3, '#8a94a4').r(6, 1, 2, 1, '#2a2a38'); }),
  };
  function actors(list) {
    if (S.map !== 'room' || !S.work) return;
    const put = (id, x, y, z) => has(id) && list.push({ z, f: () => cx.drawImage(art[id](), x, y) });
    put('monitor', 8 * T + 6, 3 * T - 12, 3 * T + 4); put('tablet', 7 * T, 3 * T + 3, 3 * T + 12); put('chair', 7 * T + 8, 4 * T - 2, 4 * T + 14); put('kettle', 10 * T + 1, 4 * T + 2, 4 * T + 14);
    if (has('kettle')) list.push({ z: 4 * T + 15, f: () => { cx.fillStyle = `rgba(255,255,255,${.35 + Math.sin(performance.now() / 300) * .15})`; cx.fillRect(10 * T + 5, 4 * T - 4 - ((performance.now() / 160 | 0) % 3), 2, 3); } });
  }
  function attach() { const o = MAPS.room.objs.find(o => o.label === 'Use desk'); if (o) o.use = desk; }
  return { menu, energy, has, actors, attach, ITEMS };
})();
(() => {
  const build0 = buildMaps; buildMaps = function () { const r = build0.apply(this, arguments); Workspace.attach(); return r; };
  const sleep0 = sleep;
  sleep = function () { if (Workspace.has('monitor')) S.box = Math.round(S.box * 1.1); const r = sleep0.apply(this, arguments); if (Workspace.has('kettle')) { S.inv.chai++; hud(); } return r; };
})();
