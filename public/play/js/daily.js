// The activity board in the market: two activities per season, taking turns, each
// with three places and rewards. Never needed to finish a chapter.

const Daily = (() => {
  const town = (x, y) => ['town', TX(x), TY(y)];
  const home = (x, y) => ['home', x, y];                 // already in widened coordinates
  const creek = (x, y) => ['creek', CX(x), y];

  // spots are collected by going over them; `last` only appears once the rest are done
  const KINDS = {
    spring: [{ id: 'eggs', name: 'Egg hunt', item: 'egg', need: 'foot', how: 'Walk over each egg.', lesson: 'Eggs turn up where hens actually go, not where the plan says. Watch people the same way.' },
      { id: 'water', name: 'Water the plants', item: 'bud', after: 'bloom', need: 'foot', how: 'Walk over each thirsty plant to water it.', lesson: 'Each one bloomed at once. Feedback you can see is why an action feels worth doing.' }],
    summer: [{ id: 'race', name: 'Horse race', item: 'ring', need: 'horse', how: 'Ride the horse from the ranch through the rings in order.', lesson: 'A clear next target kept you fast. Screens need one too.' },
      { id: 'gola', name: 'Ice gola run', item: 'gola', need: 'foot', how: 'Reach every customer before the ice melts. Hold Shift to run.', lesson: 'A melting gola is a loading screen: every second of waiting costs something.' }],
    fall: [{ id: 'pumpkins', name: 'Pumpkin delivery', item: 'pumpkin', need: 'auto', how: 'Drive the auto over each pumpkin, then to the drop point.', lesson: 'A good route is a good user flow: no doubling back.' },
      { id: 'lanterns', name: 'Paper lanterns', item: 'unlit', after: 'lantern', need: 'foot', how: 'Walk to each spot to set a lantern down.', lesson: 'One lantern is decoration. A row of them is wayfinding.' }],
    winter: [{ id: 'snowman', name: 'Snowman', item: 'snowball', need: 'foot', how: 'Gather the snow, then carry it to the building spot.', lesson: 'Same three snowballs, very different characters. Details carry personality.' },
      { id: 'diyas', name: 'Light the diyas', item: 'diya', after: 'flame', need: 'foot', how: 'Walk over each diya to light it.', lesson: 'Light draws the eye. Use contrast where you want people to look.' }],
  };
  // the two activities take turns by day, and each moves on to its next variation: six days before a repeat
  const PLANS = () => ({
    spring: [[
      { where: 'in the animal farm', pay: 60, spots: [home(18, 7), home(18, 5), home(16, 6), home(14, 7)] },
      { where: 'around the ranch', pay: 80, spots: [home(26, 6), home(30, 8), home(36, 7), home(33, 8), home(28, 5)] },
      { where: 'around your pond and plot', pay: 100, spots: [home(23, 13), home(34, 15), home(24, 18), home(9, 15), home(21, 17), home(36, 12)] },
    ], [
      { where: 'in the market square', pay: 60, spots: [town(11, 9), town(22, 9), town(7, 12), town(29, 11)] },
      { where: 'around your house', pay: 80, spots: [home(3, 13), home(10, 10), home(21, 13), home(9, 17), home(5, 9)] },
      { where: 'along Thane Creek', pay: 100, spots: [creek(3, 9), creek(8, 8), creek(12, 8), creek(18, 8), creek(26, 9)] },
    ]],
    summer: [[
      { where: 'Ranch loop', pay: 70, time: 25, spots: [home(26, 6), home(33, 6), home(36, 8), home(27, 8)] },
      { where: 'Road dash', pay: 90, time: 22, spots: [home(30, 12), home(18, 12), home(8, 12), home(38, 12)] },
      { where: 'Grand tour', pay: 120, time: 35, spots: [home(30, 8), home(30, 12), home(23, 16), home(36, 13), home(8, 11)] },
    ], [
      { where: 'in the market', pay: 70, time: 25, spots: [town(8, 11), town(14, 9), town(26, 9), town(30, 12)] },
      { where: 'on the creek bank', pay: 90, time: 30, spots: [creek(4, 9), creek(12, 9), creek(19, 8), creek(26, 9)] },
      { where: 'around the home plot', pay: 110, time: 30, spots: [home(10, 12), home(23, 13), home(36, 12), home(30, 11), home(16, 11)] },
    ]],
    fall: [[
      { where: 'to the chai stall', pay: 70, spots: [town(8, 11), town(14, 9), town(27, 11)], last: town(21, 12) },
      { where: 'to the university', pay: 90, spots: [town(26, 9), town(19, 12), town(31, 11), town(16, 3)], last: town(7, 8) },
      { where: 'to the studio', pay: 110, spots: [town(3, 11), town(16, 18), town(10, 9), town(22, 12)], last: town(25, 9) },
    ], [
      { where: 'by the west creek', pay: 60, spots: [creek(2, 10), creek(5, 10), creek(8, 10), creek(11, 10)] },
      { where: 'around your pond', pay: 80, spots: [home(26, 13), home(30, 13), home(34, 15), home(30, 18), home(24, 17)] },
      { where: 'by the east creek', pay: 100, spots: [creek(17, 10), creek(19, 10), creek(23, 10), creek(26, 10), creek(28, 10)] },
    ]],
    winter: [[
      { where: 'by your house', pay: 70, spots: [home(14, 12), home(24, 13), home(34, 10)], last: home(10, 13) },
      { where: 'in the market', pay: 90, spots: [town(9, 12), town(26, 12), town(16, 5)], last: town(18, 14) },
      { where: 'at Thane Creek', pay: 110, spots: [creek(5, 9), creek(17, 9), creek(25, 9)], last: creek(11, 9) },
    ], [
      { where: 'on your doorstep', pay: 60, spots: [home(6, 9), home(8, 9), home(6, 11), home(9, 12)] },
      { where: 'across the market', pay: 80, spots: [town(9, 9), town(13, 12), town(19, 9), town(23, 12), town(28, 11)] },
      { where: 'at the university and studio', pay: 100, spots: [town(5, 8), town(9, 8), town(24, 8), town(28, 8), town(16, 11)] },
    ]],
  });

  let plans, left = 0, board;
  const kind = () => KINDS[S.season][today().turn];
  // today's record; a new day or season starts a clean one
  function today() {
    const a = S.act;
    if (a && a.day === S.day && a.season === S.season && a.turn !== undefined) return a;
    left = 0;
    return (S.act = { day: S.day, season: S.season, turn: (S.day - 1) % 2, pick: Math.floor((S.day - 1) / 2) % 3, on: false, done: false, got: 0, seen: [] });
  }
  const plan = () => plans[S.season][today().turn][today().pick];
  const running_ = () => today().on && !today().done;
  const onFoot = () => !Ride.active() && !Horse.active();
  const ready = () => ({ foot: onFoot(), horse: Horse.active(), auto: Ride.active() })[kind().need];

  // spots still to collect; races go strictly in order
  function open() {
    const a = today(), p = plan();
    const rest = p.spots.map((s, i) => ({ s, i })).filter(({ i }) => !a.seen.includes(i));
    if (!rest.length) return p.last ? [{ s: p.last, i: -1 }] : [];
    return kind().id === 'race' ? rest.slice(0, 1) : rest;
  }

  function show() {
    const a = today(), p = plan(), k = kind();
    const head = `<h2 class="center">Today's activity</h2><p class="center"><b>${k.name}: ${p.where}</b><br>${k.how}${p.time ? ` Time limit ${p.time}s.` : ''}<br>Reward ₹${p.pay}</p>`;
    if (a.done) return modal(`${head}<p class="note center">Done for today. Sleep for a new one tomorrow.</p>`, [['Close', closeModal]]);
    if (a.on) return modal(`${head}<p class="note center">${a.seen.length}/${p.spots.length} collected.</p>`, [['Drop it', () => { a.on = false; a.seen = []; left = 0; closeModal(); hud(); save(); }], ['Carry on', closeModal, 'primary']]);
    modal(head, [['Not now', closeModal], ['Take it on', () => { a.on = true; closeModal(); Sound.play('pick'); hud(); save(); toast(k.name + ' started. Follow the arrow.'); }, 'primary']]);
  }

  function finish() {
    const a = today(), p = plan(), k = kind();
    a.done = true; left = 0; S.coins += p.pay; Sound.play('win');
    S.tried = S.tried || {};
    const t = S.tried[k.id] || (S.tried[k.id] = { times: 0, routes: {} });
    t.times++; t.routes[a.pick] = true;
    hud(); save();
    say(null, [`${k.name} done! +₹${p.pay}`, k.lesson]);
  }

  function decorateSnowman() {
    const a = today(), looks = [['Top hat', 'tophat', '#d9483b'], ['Woolly cap', 'cap', '#4a9ae0'], ['Flower pot', 'pot', '#5aa843']];
    say(null, ['The snow is stacked. How should your snowman look?'], looks.map(([label, hat, scarf]) => [label, () => { a.look = { hat, scarf }; finish(); }]));
  }

  function update(dt) {
    if (!running_()) return;
    const a = today(), p = plan();
    if (left > 0 && (left -= dt) <= 0) { left = 0; a.seen = []; Sound.play('bad'); toast(`Time up! Go to the first ${kind().id === 'race' ? 'ring' : 'customer'} to try again.`); return; }
    if (!ready()) return;
    const reach = kind().need === 'foot' ? 12 : 22;
    const hit = open().find(({ s: [m, x, y] }) => m === S.map && Math.hypot(x * T - S.x, y * T - 4 - S.y) < reach);
    if (!hit) return;
    if (hit.i < 0) return kind().id === 'snowman' ? decorateSnowman() : finish();
    a.seen.push(hit.i); Sound.play('pick');
    FX.burst(hit.s[1] * T + 8, hit.s[2] * T + 6, '#ffd23f', 12); FX.text(S.x + 8, S.y - 20, `${a.seen.length}/${p.spots.length}`, '#ffd23f');
    if (p.time && a.seen.length === 1) left = p.time;
    if (a.seen.length === p.spots.length && !p.last) finish(); else save();
  }

  // the guide card while an activity is running
  function step() {
    if (!running_()) return null;
    const a = today(), p = plan(), k = kind(), next = open()[0];
    const title = `${k.name} (${a.seen.length}/${p.spots.length})${left ? ` · ${Math.ceil(left)}s` : ''}`;
    if (!ready()) {
      if (k.need === 'foot') return [title, 'Get off first: this one is done on foot.', next.s];
      if (k.need === 'horse') return [title, 'Fetch the horse from the ranch and ride it.', Horse.at()];
      return [title, 'Get in the auto rickshaw.', Ride.at()];
    }
    return [title, next.i < 0 ? `All collected. Now ${k.id === 'snowman' ? 'go to the building spot' : 'drive to the drop point'}.` : k.how, next.s];
  }

  const ITEMS = {
    egg: () => sprite('d-egg', 10, 11, g => g.oval(5, 6, 3, 4, '#fff4dc').r(3, 3, 2, 2, '#ffffff')),
    pumpkin: () => sprite('d-pumpkin', 14, 13, g => g.oval(7, 8, 5, 4, '#e8791e').r(4, 5, 2, 6, '#ff9d3c').r(9, 5, 1, 6, '#b8560e').r(6, 2, 2, 3, '#4f8a3a')),
    snowball: () => sprite('d-snow', 13, 13, g => g.oval(6, 6, 5, 5, '#f4f9ff').r(3, 3, 3, 2, '#ffffff').r(7, 8, 3, 2, '#c4d8ee')),
    bud: () => sprite('d-bud', 12, 13, g => g.r(5, 6, 2, 6, '#8a8a4a').r(2, 7, 3, 2, '#a8a45a').r(7, 8, 3, 2, '#a8a45a').r(4, 3, 4, 4, '#b8906a')),
    bloom: () => sprite('d-bloom', 12, 14, g => g.r(5, 7, 2, 6, '#3d8a46').r(2, 9, 3, 2, '#6cc058').r(7, 8, 3, 2, '#6cc058').r(3, 2, 6, 4, '#ff7aa8').r(5, 1, 2, 6, '#ff9ac0').r(5, 3, 2, 2, '#ffd23f')),
    gola: () => sprite('d-gola', 11, 17, g => g.oval(5, 5, 4, 4, '#ff5a8a').r(2, 5, 7, 3, '#ffd23f').r(3, 8, 5, 2, '#4ab8e8').r(3, 2, 3, 2, '#ffc4da').r(5, 10, 1, 6, '#c98a4e')),
    unlit: () => sprite('d-unlit', 12, 14, g => g.rr(2, 3, 8, 9, 3, '#b9a8a0').r(4, 1, 4, 2, '#6a5a54').r(4, 12, 4, 1, '#6a5a54').r(5, 4, 1, 7, '#8a7a74')),
    lantern: () => sprite('d-lantern', 12, 14, g => g.rr(2, 3, 8, 9, 3, '#ff8a2c').r(4, 1, 4, 2, '#7a2f12').r(4, 12, 4, 1, '#7a2f12').r(4, 5, 4, 5, '#ffe27a')),
    diya: () => sprite('d-diya', 12, 9, g => g.r(2, 4, 8, 2, '#c4623f').r(3, 6, 6, 2, '#9a4a2a').r(5, 3, 2, 1, '#4a2814')),
    flame: () => sprite('d-flame', 12, 14, g => g.r(2, 9, 8, 2, '#c4623f').r(3, 11, 6, 2, '#9a4a2a').r(5, 3, 2, 6, '#ffd23f').r(4, 5, 4, 3, '#ff8a2c').r(5, 6, 2, 2, '#fff4c0')),
    ring: () => sprite('d-ring', 20, 24, g => { g.oval(10, 11, 9, 11, '#ffd23f'); g.oval(10, 11, 6, 8, null); }),
    drop: () => sprite('d-flag', 14, 22, g => g.r(2, 1, 2, 20, '#f4f0e8').r(4, 2, 9, 7, '#e8483a').r(4, 2, 9, 2, '#ff8a6a')),
  };

  function snowman(x, y, look) {
    const px = (dx, dy, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + dx, y + dy, w, h); };
    px(1, 3, 14, 12, '#f4f9ff'); px(3, 1, 10, 3, '#f4f9ff'); px(3, -8, 10, 10, '#ffffff'); px(1, 13, 14, 2, '#c4d8ee');
    px(5, -5, 2, 2, '#2a1a24'); px(9, -5, 2, 2, '#2a1a24'); px(8, -2, 5, 2, '#f2902c'); px(7, 6, 2, 2, '#2a1a24'); px(7, 10, 2, 2, '#2a1a24');
    px(2, 1, 12, 3, look.scarf); px(11, 3, 3, 7, look.scarf);
    if (look.hat === 'tophat') { px(1, -9, 14, 2, '#2a1a24'); px(4, -16, 8, 7, '#2a1a24'); px(4, -11, 8, 2, look.scarf); }
    else if (look.hat === 'cap') { px(3, -11, 10, 4, look.scarf); px(6, -14, 4, 3, '#ffffff'); }
    else { px(3, -9, 10, 2, '#c4623f'); px(4, -14, 8, 5, '#e07a52'); px(7, -18, 3, 4, '#ff7aa8'); }
  }

  function actors(list) {
    // the board itself, with a star while today's activity is waiting
    if (S.map === 'town') list.push({ z: 9990, f: () => {
      Chat.sign(cx, 'TODAY', board[0] * T + 8, board[1] * T - 20);
      if (!today().on && !today().done) { const y = board[1] * T - 34 + Math.round(Math.sin(last / 220) * 2), x = board[0] * T + 5; cx.fillStyle = '#2a1a24'; cx.fillRect(x - 1, y - 1, 8, 8); cx.fillStyle = '#ffd23f'; cx.fillRect(x, y, 6, 6); }
    } });
    const a = today(), p = plan();
    if (a.done && a.look && p.last?.[0] === S.map) list.push({ z: p.last[2] * T + 12, f: () => snowman(p.last[1] * T, p.last[2] * T, a.look) });
    const trace = kind().after;
    if (trace) a.seen.map(i => p.spots[i]).filter(spot => spot[0] === S.map).forEach(([, x, y]) => list.push({ z: y * T + 8, f: () => {
      const img = ITEMS[trace]();
      cx.drawImage(img, x * T + 8 - (img.width >> 1), y * T + 14 - img.height);
    } }));
    if (!running_()) return;
    open().filter(({ s }) => s[0] === S.map).forEach(({ s: [, x, y], i }) => list.push({ z: y * T + 8, f: () => {
      const img = ITEMS[i < 0 ? 'drop' : kind().item](), bob = Math.round(Math.sin(last / 220 + x) * 1.5);
      cx.fillStyle = '#00000030'; cx.fillRect(x * T + 3, y * T + 12, 10, 3);
      cx.drawImage(img, x * T + 8 - (img.width >> 1), y * T + 14 - img.height + bob);
    } }));
  }

  function page() {
    const done = S.tried || {};
    return `<div class="journal">${Object.entries(KINDS).flatMap(([season, pair]) => pair.map(k => [season, k])).map(([season, k]) => {
      const t = done[k.id];
      return `<div class="${t && Object.keys(t.routes).length === 3 ? 'done' : ''}"><b>${k.name}</b> <small>(${SEASONS[season].name})</small><br><small>${t ? `Finished ${t.times}× · ${Object.keys(t.routes).length}/3 variations` : 'Not tried yet'}</small></div>`;
    }).join('')}</div><p>The TODAY board in the market offers one each day, taking turns.</p>`;
  }

  // Runs once, after every area has its final shape.
  function setup() {
    plans = PLANS();
    // nudge any spot that landed on something solid to the nearest clear tile
    const clear = (name, x, y, wide) => {
      const m = MAPS[name];
      return (wide ? [-1, 0, 1] : [0]).every(d => x + d > 0 && x + d < m.w - 1 && y > 0 && y < m.h - 1 && !m.solid.has((x + d) + ',' + y) && !m.exits.some(e => x + d >= e.x && x + d < e.x + e.w && y >= e.y && y < e.y + e.h));
    };
    const settle = (spot, wide) => {
      const [name, x, y] = spot;
      for (let r = 0; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++)
        if (clear(name, x + dx, y + dy, wide)) { spot[1] = x + dx; spot[2] = y + dy; return; }
    };
    Object.entries(plans).forEach(([season, pair]) => pair.forEach((list, turn) => list.forEach(p => [...p.spots, ...(p.last ? [p.last] : [])].forEach(s => settle(s, KINDS[season][turn].need === 'auto')))));
    const m = MAPS.town, spot = ['town', TX(18), TY(8) + 1];
    settle(spot, true);
    board = [spot[1], spot[2]];
    obj(m, () => sprite('d-board', 22, 24, g => g.r(3, 12, 2, 11, '#7a4524').r(17, 12, 2, 11, '#7a4524').r(1, 2, 20, 14, '#a86c38').r(3, 4, 16, 10, '#fbf4e4').r(5, 6, 6, 5, '#ffd23f').r(12, 6, 5, 1, '#4a4458').r(12, 9, 5, 1, '#4a4458').r(5, 12, 12, 1, '#4a4458')), board[0], board[1], 1, 1, show, "Today's activity");
  }

  return { setup, update, actors, step, page, needs: n => !!plans && running_() && kind().need === n, board: () => board, plans: () => plans };
})();
