// Two things to do for the fun of it: build a sandcastle on Juhu Beach and
// drive the auto rickshaw around Chai Market.

// ---------- sandcastles ----------
const Castle = (() => {
  const PLOTS = [spread([5, 10]), spread([24, 11])];
  const STEPS = ['Heap up sand', 'Shape the base', 'Raise the towers', 'Carve the gate', 'Plant a flag'];
  const FLAGS = ['#e8483a', '#4a9ae0', '#5aa843', '#c77dff'];
  const here = () => S.map === 'wild' && S.season === 'summer';
  const built = () => (S.castles = S.castles || [{ stage: 0, flag: 0 }, { stage: 0, flag: 0 }]);

  function target() {
    if (!here()) return null;
    const i = PLOTS.findIndex(([x, y]) => Math.hypot(x * T - S.x, y * T - 4 - S.y) < 24);
    if (i < 0) return null;
    const castle = built()[i];
    if (castle.stage < STEPS.length) return { label: 'Build: ' + STEPS[castle.stage], run: () => build(i) };
    return { label: 'Admire your castle', run: () => say(null, ['A fine castle. The tide is thinking about it.'], [
      ['New flag colour', () => { castle.flag = (castle.flag + 1) % FLAGS.length; Sound.play('pick'); save(); }],
      ['Knock it down', () => { castle.stage = 0; Sound.play('dig'); FX.burst(PLOTS[i][0] * T + 8, PLOTS[i][1] * T + 4, '#e8c076', 30); save(); }],
      ['Leave it', null]]) };
  }
  function build(i) {
    const castle = built()[i], [x, y] = PLOTS[i];
    castle.stage++; swing = .25; tool = 'pen'; Sound.play(castle.stage === STEPS.length ? 'win' : 'dig');
    FX.burst(x * T + 8, y * T + 6, '#e8c076', 18); FX.text(x * T + 8, y * T - 16, castle.stage + '/' + STEPS.length, '#ffd23f');
    if (castle.stage === STEPS.length) {
      if (!castle.paid) { castle.paid = true; S.coins += 60; hud(); }
      say(null, [`Your sandcastle is finished! People stop to look.${castle.paid ? ' +₹60 the first time.' : ''}`]);
    }
    save();
  }

  function actors(list) {
    if (!here()) return;
    const px = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(x, y, w, h); };
    PLOTS.forEach(([tx, ty], i) => {
      const { stage, flag } = built()[i], x = tx * T - 6, y = ty * T;
      list.push({ z: y + 10, f: () => {
        px(x - 2, y + 11, 32, 5, '#d9a85c');                               // damp sand patch
        if (stage === 0) {                                                  // bucket and spade mark the spot
          px(x + 5, y + 3, 9, 9, '#e8483a'); px(x + 4, y + 3, 11, 2, '#ff8a6a'); px(x + 6, y + 1, 7, 1, '#6a6480');
          px(x + 19, y, 2, 10, '#8a4f2a'); px(x + 17, y + 9, 6, 5, '#4a9ae0');
          Chat.sign(cx, 'BUILD HERE', x + 14, y - 14);
          return;
        }
        if (stage === 1) { px(x + 6, y + 7, 16, 6, '#e8bd76'); px(x + 9, y + 4, 10, 3, '#e8bd76'); px(x + 10, y + 4, 5, 1, '#fbe0a8'); return; }
        px(x + 3, y + 3, 22, 11, '#e8bd76'); px(x + 3, y + 3, 22, 2, '#fbe0a8'); px(x + 3, y + 12, 22, 2, '#c99a56');
        if (stage >= 3) {
          [0, 20].forEach(dx => { px(x + dx, y - 5, 8, 19, '#e8bd76'); px(x + dx, y - 5, 2, 19, '#fbe0a8'); [0, 3, 6].forEach(n => px(x + dx + n, y - 8, 2, 3, '#e8bd76')); px(x + dx + 3, y, 2, 3, '#8a5a24'); });
          px(x + 10, y - 4, 8, 8, '#e8bd76'); [10, 13, 16].forEach(n => px(x + n, y - 7, 2, 3, '#e8bd76'));
        }
        if (stage >= 4) { px(x + 11, y + 6, 6, 8, '#8a5a24'); px(x + 12, y + 5, 4, 1, '#8a5a24'); px(x + 6, y + 8, 2, 2, '#ffd0c0'); px(x + 20, y + 9, 2, 2, '#ffffff'); }
        if (stage >= 5) { px(x + 14, y - 17, 1, 11, '#6a3a14'); px(x + 15, y - 17 + ((last / 260 | 0) % 2), 8, 5, FLAGS[flag]); }
      } });
    });
  }
  return { target, actors };
})();

// ---------- the auto rickshaw ----------
const Ride = (() => {
  const HOME = [TX(28), TY(15)];
  const STOPS = [[8, 12], [22, 9], [16, 18], [26, 12], [3, 11], [16, 3], [31, 11], [12, 9]].map(([x, y]) => [TX(x), TY(y)]);
  let on = false, face = 'left', fare = null, trips = 0, honk = 0;

  const parked = () => map().objs.find(o => o.auto);
  function remove(o, m = map()) {
    m.objs.splice(m.objs.indexOf(o), 1);
    for (let i = 0; i < 2; i++) m.solid.delete((o.x + i) + ',' + o.y);
  }
  function park(x, y, m = map()) {
    obj(m, () => Art.prop('auto'), x, y, 2, 1, start, 'Drive the auto');
    m.objs.at(-1).auto = true;
  }
  const nextFare = () => {
    const from = (trips * 3 + 1) % STOPS.length, to = (from + 3 + trips % 3) % STOPS.length;
    fare = { from: STOPS[from], to: STOPS[to], aboard: false, look: Object.values(PEOPLE)[(trips * 5 + 2) % 12].look };
  };

  // swap the standing sign-post auto for one you can drive
  function setup() {
    const old = MAPS.town.objs.find(o => o.label === 'Auto rickshaw');
    if (old) remove(old, MAPS.town);
    park(...HOME, MAPS.town);
  }
  function start() {
    const o = parked();
    S.x = o.x * T + 8; S.y = o.y * T - 4; remove(o);
    on = true; nextFare(); Sound.play('pick');
    toast('Vroom! Drive anywhere outdoors. Passengers wait in the market. Use again to park.');
  }
  function stop() {
    const m = map(), tx = Math.round((S.x - 8) / T), ty = Math.floor((S.y + 12) / T);
    const free = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !m.solid.has(x + ',' + y) && !villagerOn(x, y) && !m.exits.some(e => x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h);
    if (!free(tx, ty) || !free(tx + 1, ty)) return toast('No room to park here.');
    const out = [[tx, ty + 1], [tx + 1, ty + 1], [tx, ty - 1], [tx - 1, ty], [tx + 2, ty]].find(([x, y]) => free(x, y));
    if (!out) return toast('No room to step out here.');
    const was = [S.x, S.y], ride = fare;
    park(tx, ty); on = false; fare = null;
    S.x = out[0] * T; S.y = out[1] * T - 4;
    if (blocked(S.x, S.y) || onVillager(S.x, S.y)) makeRoom();
    if (blocked(S.x, S.y) || !hasWayOut()) { remove(parked()); on = true; fare = ride; [S.x, S.y] = was; return toast('No room to park here.'); }
    Sound.play('pick'); save();
  }
  // going home to bed puts the auto back at its stand
  function reset() {
    on = false; fare = null;
    Object.values(MAPS).forEach(m => m.objs.filter(o => o.auto).forEach(o => remove(o, m)));
    park(...HOME, MAPS.town);
  }

  const target = () => on ? { label: 'Park the auto', run: stop } : null;
  // a wider body than a person on foot
  function blocked(x, y) {
    const m = map();
    return [[x - 5, y + 8], [x + 8, y + 8], [x + 20, y + 8], [x - 5, y + 15], [x + 8, y + 15], [x + 20, y + 15]].some(([px, py]) => {
      const i = Math.floor(px / T), j = Math.floor(py / T);
      return i < 0 || j < 0 || i >= m.w || j >= m.h || m.solid.has(i + ',' + j);
    });
  }
  function update(dt, moving) {
    if (!on) return;
    honk -= dt;
    if (moving) {
      if (S.dir === 'left' || S.dir === 'right') face = S.dir;
      if (!lite() && Math.random() < dt * 9) FX.burst(S.x + (face === 'right' ? -8 : 24), S.y + 12, '#c9c4d4', 1);
      if (honk <= 0 && map().npcs.some(n => { const [x, y] = Life.pos(n); return Math.hypot(x - S.x, y - S.y) < 40; })) { honk = 4; Sound.play('talk'); FX.text(S.x + 8, S.y - 22, 'BEEP BEEP', '#ffd23f'); }
    }
    if (S.map !== 'town' || Daily.needs('auto')) return;
    const [x, y] = fare.aboard ? fare.to : fare.from;
    if (Math.hypot(x * T - S.x, y * T - 4 - S.y) > 22) return;
    if (!fare.aboard) { fare.aboard = true; Sound.play('pick'); FX.text(S.x + 8, S.y - 22, 'CHALO!', '#ffffff'); return; }
    trips++; S.coins += 30; Sound.play('win'); FX.text(S.x + 8, S.y - 22, '+₹30', '#ffd23f'); FX.burst(S.x + 8, S.y, '#ffd23f', 14); hud(); save();
    nextFare();
  }
  const goal = () => on && fare && S.map === 'town' ? (fare.aboard ? fare.to : fare.from) : null;

  function draw() {
    const img = Art.prop('auto'), x = Math.round(S.x) - 8, bob = (last / 90 | 0) % 2;
    const y = Math.round(S.y) + 17 - img.height;
    cx.fillStyle = '#00000040'; cx.fillRect(x + 3, Math.round(S.y) + 14, img.width - 6, 4);
    cx.save();
    if (face === 'left') { cx.translate(x * 2 + img.width, 0); cx.scale(-1, 1); }
    cx.drawImage(img, x, y - bob);
    // you at the handlebar, and your passenger behind
    cx.drawImage(Art.person('driver', S.look, 'right', 0), 10, 6, 14, 12, x + 17, y + 6 - bob, 11, 10);
    if (fare?.aboard) cx.drawImage(Art.person('rider', fare.look, 'right', 0), 10, 6, 14, 12, x + 6, y + 6 - bob, 11, 10);
    cx.restore();
  }
  function actors(list) {
    if (!on || S.map !== 'town' || Daily.needs('auto')) return;
    const [tx, ty] = fare.aboard ? fare.to : fare.from, x = tx * T, y = ty * T;
    list.push({ z: y + 12, f: () => {
      cx.strokeStyle = '#ffd23f'; cx.lineWidth = 1; cx.beginPath(); cx.arc(x + 8, y + 12, 11 + Math.sin(last / 200) * 2, 0, 7); cx.stroke();
      if (fare.aboard) return Chat.sign(cx, 'DROP HERE', x + 8, y - 12);
      cx.drawImage(Art.person('fare', fare.look, 'down', last / 200), x - 8, y - 9);
      Chat.sign(cx, 'AUTO', x + 8, y - 20);
    } });
  }

  const at = () => { const name = Object.keys(MAPS).find(n => MAPS[n].objs.some(o => o.auto)), o = name && MAPS[name].objs.find(o => o.auto); return o ? [name, o.x, o.y] : null; };

  return { at, setup, reset, target, blocked, update, draw, actors, goal, active: () => on, aboard: () => !!fare?.aboard };
})();
