// Things to do beyond the quests, in every season and every corner:
// foraging with a field guide, a stamp card for places visited, a villager's
// request, buried treasure, and a game of skill on the east road. All optional.

const Explore = (() => {
  // [name, shape, colour, accent]
  const FINDS = {
    spring: [['Marigold', 'flower', '#ff9a1e', '#ffd23f'], ['Wild mint', 'leaf', '#4fb04a', '#a4e86a'], ['Mulberry', 'berry', '#7a2f8a', '#c070d0'], ['Blue feather', 'feather', '#4a9ae0', '#c4ecff'], ['Jasmine', 'flower', '#ffffff', '#ffe27a'], ['Lucky clover', 'clover', '#2f8a3a', '#8ada5c']],
    summer: [['Conch shell', 'shell', '#ffd9c0', '#e8907a'], ['Sea glass', 'gem', '#4ad0b8', '#d8fff4'], ['Fallen mango', 'berry', '#ffb020', '#ffe27a'], ['Starfish', 'star', '#f0784a', '#ffc09a'], ['Hibiscus', 'flower', '#e8384a', '#ffd23f'], ['Tamarind', 'stick', '#a8683a', '#e0a868']],
    fall: [['Golden acorn', 'nut', '#d9962c', '#7a4a1c'], ['Red maple leaf', 'leaf', '#d9482c', '#ffa050'], ['Chestnut', 'nut', '#8a4a28', '#4a2814'], ['Toadstool', 'shroom', '#d9382c', '#ffffff'], ['Custard apple', 'berry', '#8aaa4a', '#cfe08a'], ['Owl feather', 'feather', '#a8825a', '#ead4b0']],
    winter: [['Pine cone', 'nut', '#8a5a30', '#c99a60'], ['Holly sprig', 'berry', '#d9283a', '#3f8a3a'], ['Ice shard', 'gem', '#8fd3ff', '#ffffff'], ['Dry kindling', 'stick', '#7a5030', '#b88858'], ['Winter rose', 'flower', '#f4d0e8', '#d9628c'], ['Fallen star', 'star', '#ffd23f', '#fff4c0']],
  };
  const OUTDOORS = ['home', 'town', 'creek', 'wild', 'orchard', 'meadow', 'hill', 'point', 'cave'];
  const STAMPS = [...OUTDOORS, 'studio', 'college'];
  const GAMES = {
    spring: { name: 'Ring toss', verb: 'Toss', line: 'Rings, pegs and a very patient stall keeper.', lesson: 'Instant feedback is why one more go is so tempting.' },
    summer: { name: 'Coconut shy', verb: 'Throw', line: 'Three balls. The coconuts look unconcerned.', lesson: 'A big target in a clear spot is easier to hit. So is a big button.' },
    fall: { name: 'Pumpkin catapult', verb: 'Launch', line: 'Engineering, but orange.', lesson: 'You adjusted after each shot. That is iteration.' },
    winter: { name: 'Snowball target', verb: 'Throw', line: 'A painted board and a pile of snow.', lesson: 'A visible target and a visible result: the whole loop in one throw.' },
  };

  // a seeded number in [0,1) that only changes with the day, season and salt
  const roll = salt => { const n = Math.sin(salt * 12.9898 + S.day * 78.233 + Object.keys(FINDS).indexOf(S.season) * 37.719) * 43758.5453; return n - Math.floor(n); };
  const book = () => (S.field = S.field || { seen: {}, bag: {}, done: {} });
  let cache = null;

  // every tile you can actually walk to in an area, from the ways in
  function reachable(name) {
    const m = MAPS[name], seen = new Set(), queue = m.exits.map(e => [e.x, e.y]);
    while (queue.length) {
      const [x, y] = queue.pop(), key = x + ',' + y;
      if (seen.has(key) || x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid.has(key) || m.npcs.some(n => n.x === x && n.y === y)) continue;
      seen.add(key); queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    return [...seen].map(k => k.split(',').map(Number)).filter(([x, y]) => !m.exits.some(e => x >= e.x - 1 && x <= e.x + e.w && y >= e.y - 1 && y <= e.y + e.h) && m.t[y][x] !== 'soil')
      .sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }

  // today's scatter, treasure and request
  function today() {
    const key = S.season + '|' + S.day;
    if (S.explore?.key !== key) S.explore = { key, got: {}, stamps: S.explore?.key.split('|')[0] === S.season ? S.explore.stamps : {}, dug: false, asked: false, played: false };
    if (cache?.key === key) return cache;
    const spawns = {};
    OUTDOORS.forEach((name, n) => {
      const free = reachable(name);
      spawns[name] = [0, 1, 2].map(i => {
        const [x, y] = free[Math.floor(roll(n * 11 + i + 1) * free.length)];
        return { id: n + '-' + i, x, y, item: Math.floor(roll(n * 7 + i * 3 + 90) * 6) };
      });
    });
    // treasure lies beside something with a name, so it can be described
    const marks = OUTDOORS.filter(n => n !== 'cave').flatMap(name => {
      const free = new Set(reachable(name).map(p => p.join()));
      return MAPS[name].objs.filter(o => o.label && !/^(Pet|Ride|Drive|Shake|Light)/.test(o.label)).map(o => {
        const spot = [[0, 2], [-2, 0], [o.fw + 1, 0], [0, -2], [0, 1]].map(([dx, dy]) => [o.x + dx, o.y + dy]).find(p => free.has(p.join()));
        return spot && { name, x: spot[0], y: spot[1], label: o.label };
      }).filter(Boolean);
    });
    const treasure = marks[Math.floor(roll(500) * marks.length)];
    const folk = ['town', 'creek'].flatMap(name => MAPS[name].npcs.filter(n => PEOPLE[n.id] && !PEOPLE[n.id].shop).map(n => ({ id: n.id, name })));
    const request = folk.length ? { ...folk[Math.floor(roll(700) * folk.length)], item: Math.floor(roll(701) * 6), count: 3 } : null;
    return (cache = { key, spawns, treasure, request });
  }
  const label = i => FINDS[S.season][i][0];
  const bagKey = i => S.season + ':' + i;

  function update() {
    const t = today(), e = S.explore;
    if (STAMPS.includes(S.map) && !e.stamps[S.map]) {
      e.stamps[S.map] = true;
      const n = Object.keys(e.stamps).length;
      if (n === STAMPS.length && !book().done['stamps-' + S.season]) { book().done['stamps-' + S.season] = true; reward(150, 'Stamp card full! You have seen the whole valley this season.'); }
      else if (n > 1) toast(`New stamp: ${MAPS[S.map].name} (${n}/${STAMPS.length})`);
      save();
    }
    (t.spawns[S.map] || []).forEach(f => {
      if (e.got[f.id] || Math.hypot(f.x * T - S.x, f.y * T - 4 - S.y) > 13) return;
      const b = book(), key = bagKey(f.item), fresh_ = !b.seen[key];
      e.got[f.id] = true; b.seen[key] = true; b.bag[key] = (b.bag[key] || 0) + 1;
      S.coins += fresh_ ? 20 : 5; Sound.play(fresh_ ? 'win' : 'pick');
      FX.burst(f.x * T + 8, f.y * T + 8, FINDS[S.season][f.item][2], 12); FX.text(f.x * T + 8, f.y * T - 6, (fresh_ ? 'NEW ' : '') + label(f.item).toUpperCase(), '#ffd23f');
      if (FINDS[S.season].every((_, i) => b.seen[bagKey(i)]) && !b.done['guide-' + S.season]) { b.done['guide-' + S.season] = true; reward(200, `Field guide complete for ${SEASONS[S.season].name}!`); }
      hud(); save();
    });
  }
  function reward(pay, line) { S.coins += pay; Sound.play('win'); hud(); save(); say(null, [`${line} +₹${pay}`]); }

  function target() {
    const t = today(), spot = t.treasure;
    if (S.explore.dug || !spot || spot.name !== S.map || Math.hypot(spot.x * T - S.x, spot.y * T - 4 - S.y) > 18) return null;
    return { label: 'Dig for treasure', run: () => {
      S.explore.dug = true; book().done.treasures = (book().done.treasures || 0) + 1; Sound.play('dig');
      FX.burst(spot.x * T + 8, spot.y * T + 8, '#c49555', 30);
      reward(60 + Math.floor(roll(900) * 5) * 10, 'You dug up a tin box of old coins!');
    } };
  }

  // an extra reply when the person you are talking to is the one asking today
  function choices(id) {
    const r = today().request, e = S.explore;
    if (!r || r.id !== id || e.asked) return [];
    const have = book().bag[bagKey(r.item)] || 0;
    return [[have >= r.count ? `Give ${r.count} ${label(r.item)}` : 'Any requests?', () => {
      if (have < r.count) return say(id, [`Could you find me ${r.count} × ${label(r.item)}? You have ${have} so far.`]);
      book().bag[bagKey(r.item)] -= r.count; e.asked = true; heart(id, 2); reward(90, `${PEOPLE[id].name} is delighted.`);
    }]];
  }

  // ---------- the game of skill ----------
  function play() {
    const g = GAMES[S.season], e = (today(), S.explore);
    if (e.played) return say(null, ['One go a day. The stall keeper is firm about it.']);
    let shot = 0, hits = 0, at = 0, dir = 1;
    const zone = () => 40 + roll(800 + shot) * 18 - 9, width = () => 24 - shot * 5;
    const box = modal(`<h2 class="center">${g.name}</h2><p class="center">${g.line}<br>Press <b>${g.verb}</b> when the marker is in the green. Three tries.</p><div class="meter"><span class="zone"></span><span class="needle"></span></div><p class="center" id="g-score">Try 1 of 3</p>`,
      [['Leave', () => stop()], [g.verb, () => fire(), 'primary']], false);
    const needle = box.querySelector('.needle'), green = box.querySelector('.zone');
    const place = () => { green.style.left = zone() - width() / 2 + '%'; green.style.width = width() + '%'; };
    place();
    const timer = setInterval(() => {
      if (!needle.isConnected) return clearInterval(timer);
      at += dir * (1.5 + shot * .45); if (at >= 100 || at <= 0) { dir = -dir; at = Math.max(0, Math.min(100, at)); }
      needle.style.left = at + '%';
    }, 24);
    const stop = () => { clearInterval(timer); closeModal(); };
    const fire = () => {
      const hit = Math.abs(at - zone()) <= width() / 2;
      hits += hit; shot++; Sound.play(hit ? 'pick' : 'bad');
      if (shot < 3) { box.querySelector('#g-score').textContent = `${hit ? 'Hit!' : 'Missed.'} Try ${shot + 1} of 3 · ${hits} so far`; return place(); }
      stop(); e.played = true;
      reward(10 + hits * 30, `${hits} of 3. ${g.lesson}`);
    };
  }
  const gameArt = () => sprite('x-game-' + S.season, 34, 34, g => {
    const c = { spring: '#ff7aa8', summer: '#3f9ae0', fall: '#e8791e', winter: '#7b9ae0' }[S.season];
    g.r(3, 8, 3, 25, '#8a4f2a').r(28, 8, 3, 25, '#8a4f2a').r(3, 22, 28, 8, '#b8743e').r(3, 22, 28, 2, '#e0a868');
    for (let i = 0; i < 7; i++) g.r(1 + i * 5, 3, 5, 8, i % 2 ? '#fff2d8' : c);
    g.oval(17, 17, 6, 6, '#ffffff').oval(17, 17, 4, 4, c).oval(17, 17, 2, 2, '#ffffff');
  });
  // the seasonal area is rebuilt every season, so its game stall is placed again
  const before = applySeason;
  applySeason = function () {
    before(); cache = null;
    const m = MAPS.wild;
    const clear = (x, y) => x > 1 && y > 2 && x < m.w - 2 && y < m.h - 2 && !m.solid.has(x + ',' + y) && m.t[y][x] !== 'water' && !m.npcs.some(n => n.x === x && n.y === y) && !WILDS[S.season].finds.some(([a, b]) => a === x && b === y);
    for (let r = 0; r < 10; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const x = 6 + dx, y = 6 + dy;
      let free = true;
      for (let a = -1; a <= 2; a++) for (let b = -1; b <= 1; b++) if (!clear(x + a, y + b)) free = false;
      if (free) return obj(m, gameArt, x, y, 2, 1, play, GAMES[S.season].name);
    }
  };

  const shapes = {
    flower: (g, a, b) => g.r(4, 1, 4, 10, a).r(1, 4, 10, 4, a).r(2, 2, 8, 8, a).r(4, 4, 4, 4, b),
    leaf: (g, a, b) => g.oval(6, 6, 4, 5, a).r(6, 2, 1, 9, b).r(3, 5, 3, 1, b).r(7, 7, 3, 1, b),
    berry: (g, a, b) => g.oval(4, 7, 3, 3, a).oval(8, 8, 3, 3, a).oval(7, 4, 3, 3, a).r(6, 3, 2, 1, b).r(5, 0, 2, 2, '#3f8a3a'),
    feather: (g, a, b) => { for (let i = 0; i < 9; i++) g.r(9 - i, 1 + i, 3, 2, a); for (let i = 0; i < 10; i++) g.r(10 - i, 1 + i, 1, 1, b); },
    clover: (g, a, b) => g.oval(4, 4, 3, 3, a).oval(8, 4, 3, 3, a).oval(4, 8, 3, 3, a).oval(8, 8, 3, 3, a).r(5, 5, 2, 2, b),
    shell: (g, a, b) => { g.oval(6, 7, 5, 4, a); [3, 6, 9].forEach(x => g.r(x, 4, 1, 6, b)); g.r(4, 10, 4, 2, b); },
    gem: (g, a, b) => { for (let i = 0; i < 6; i++) g.r(6 - i, 1 + i, i * 2 + 1, 1, a).r(1 + i, 7 + i, 11 - i * 2, 1, a); g.r(4, 4, 2, 3, b); },
    star: (g, a, b) => g.r(5, 0, 2, 12, a).r(0, 5, 12, 2, a).r(3, 3, 6, 6, a).r(5, 5, 2, 2, b).r(2, 9, 2, 2, a).r(8, 9, 2, 2, a),
    stick: (g, a, b) => { for (let i = 0; i < 10; i++) g.r(1 + i, 9 - i, 3, 2, a); g.r(5, 3, 2, 2, b).r(8, 5, 3, 2, a); },
    nut: (g, a, b) => g.oval(6, 7, 4, 4, a).r(2, 3, 9, 3, b).r(6, 1, 1, 2, b),
    shroom: (g, a, b) => g.oval(6, 4, 5, 3, a).r(4, 7, 4, 5, '#f4e6cc').r(3, 3, 2, 2, b).r(8, 4, 2, 2, b),
  };
  const itemArt = i => { const [name, shape, a, b] = FINDS[S.season][i]; return sprite('x-' + name, 12, 13, g => shapes[shape](g, a, b)); };

  function actors(list) {
    const t = today(), e = S.explore;
    (t.spawns[S.map] || []).filter(f => !e.got[f.id]).forEach(f => list.push({ z: f.y * T + 6, f: () => {
      const img = itemArt(f.item);
      cx.fillStyle = '#00000030'; cx.fillRect(f.x * T + 4, f.y * T + 13, 8, 2);
      cx.drawImage(img, f.x * T + 2, f.y * T + 1 + Math.round(Math.sin(last / 300 + f.x) * 1));
    } }));
    const spot = t.treasure;
    // freshly turned earth marks the spot, with the odd glint
    if (!e.dug && spot?.name === S.map) list.push({ z: spot.y * T, f: () => {
      cx.fillStyle = '#9a6a3c'; cx.fillRect(spot.x * T + 3, spot.y * T + 9, 10, 4);
      cx.fillStyle = '#c4925a'; cx.fillRect(spot.x * T + 5, spot.y * T + 8, 6, 2);
      if ((last / 400 | 0) % 4 === 0) { cx.fillStyle = '#fff4c0'; cx.fillRect(spot.x * T + 8, spot.y * T + 4, 1, 5); cx.fillRect(spot.x * T + 6, spot.y * T + 6, 5, 1); }
    } });
  }

  function page() {
    const t = today(), e = S.explore, b = book(), r = t.request;
    const found = Object.values(t.spawns).flat();
    const guide = FINDS[S.season].map((f, i) => `<div class="${b.seen[bagKey(i)] ? 'done' : ''}">${b.seen[bagKey(i)] ? f[0] : '???'} <small>× ${b.bag[bagKey(i)] || 0}</small></div>`).join('');
    const stamps = STAMPS.map(n => e.stamps[n] ? '★' : '☆').join('');
    return `<p><b>Today</b><br>Treasure: ${e.dug ? 'dug up ✓' : `buried by the ${t.treasure.label.toLowerCase()} in ${MAPS[t.treasure.name].name}`}<br>
      ${r ? `Request: ${e.asked ? 'done ✓' : `${PEOPLE[r.id].name} in ${MAPS[r.name].name} wants ${r.count} × ${label(r.item)}`}<br>` : ''}
      ${GAMES[S.season].name} in ${MAPS.wild.name}: ${e.played ? 'played ✓' : 'not played'}<br>
      Foraging: ${Object.keys(e.got).length}/${found.length} picked · Stamps ${stamps}</p>
      <p><b>${SEASONS[S.season].name} field guide</b></p><div class="journal">${guide}</div>`;
  }

  return { update, target, choices, actors, page, today, STAMPS, OUTDOORS };
})();
