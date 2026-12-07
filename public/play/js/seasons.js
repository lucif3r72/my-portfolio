// What makes each season feel different: quest styles, one signature activity,
// weather, scenery and footsteps.

// ---------- quest styles, so no two jobs in a row play the same way ----------
const MODES = {
  journey: 'trail', research: 'gather', system: 'hidden', contrast: 'direct', prototype: 'chase', sign: 'timed',
  brand: 'hidden', wire: 'gather', scope: 'chase',
  critique: 'chase', flow: 'gather', states: 'hidden', handoff: 'trail',
  wecare: 'direct', tap: 'chase', uberheal: 'trail', siaa: 'direct', enblocs: 'hidden',
};
const HOW = {
  gather: t => `Find three ${t}s around the valley.`,
  trail: t => `Follow the trail: each ${t} leads to the next.`,
  hidden: t => `Three ${t}s are hidden. No arrow will point at them: walk close and they glint.`,
  chase: t => `The wind has taken three ${t}s. Chase them down (hold Shift or push the stick to run).`,
  timed: t => `Race the clock: 90 seconds from the first ${t} to collect all three.`,
  direct: () => 'No errands. Sit down and work on it together, right now.',
};
const drift = {};         // where blown-away items are now, in pixels
let questClock = null;    // { id, left }

// ---------- signature activities ----------
const RUSH_SPOTS = [[18, 12], [24, 10], [15, 17], [22, 11], [11, 12], [20, 19], [31, 12], [7, 12]];
let rush = null;          // { spot, left, order }
const LEAVES = [['town', 8, 10], ['town', 13, 11], ['town', 20, 12], ['town', 26, 9], ['town', 29, 12], ['town', 17, 15], ['town', 6, 20],
  ['town', 26, 19], ['home', 8, 10], ['home', 16, 11], ['home', 23, 12], ['home', 4, 12], ['home', 13, 7], ['home', 25, 11]];
const FIRES = [['home', 9, 13], ['home', 22, 10], ['town', 10, 11], ['town', 21, 11], ['town', 29, 18], ['creek', 20, 10]];

const Seasons = (() => {
  const near = (x, y, r = 22) => Math.hypot(x * T - S.x, y * T - 4 - S.y) < r;

  function startRush() {
    rush = { spot: 0, left: 16, order: 0 };
    toast('Heatwave! Customers are waiting. Follow the cups.');
  }
  function serve() {
    const [x, y] = RUSH_SPOTS[rush.spot];
    FX.burst(x * T + 8, y * T, '#ffd23f', 14); FX.text(x * T + 8, y * T - 12, '+₹20', '#ffd23f'); Sound.play('win');
    S.coins += 20; progress('s_rush'); hud(); save();
    if ((S.q.s_rush || 0) >= 5) { rush = null; return toast('Chai rush survived!'); }
    rush = { spot: (rush.spot + 3) % RUSH_SPOTS.length, left: 16, order: rush.order + 1 };
  }
  function light(i) {
    S.fires[i] = true; const [, x, y] = FIRES[i];
    FX.burst(x * T + 8, y * T + 4, '#ff9a3c', 26); Sound.play('win'); progress('w_fires'); save();
  }

  function target() {
    if (rush && S.map === 'town') { const [x, y] = RUSH_SPOTS[rush.spot]; if (near(x, y, 24)) return { label: 'Serve chai', run: serve }; }
    if (S.season === 'winter') {
      const i = FIRES.findIndex(([m, x, y], n) => m === S.map && !S.fires[n] && near(x, y, 24));
      if (i >= 0) return { label: 'Light the fire', run: () => light(i) };
    }
    return null;
  }

  function update(dt) {
    // blown items scurry away from you, but never too far from where they landed
    pickups().filter(p => MODES[p.id] === 'chase').forEach(p => {
      const key = p.id + p.i, at = drift[key] || (drift[key] = { x: p.x * T, y: p.y * T });
      const [, hx, hy] = BRIEFS[p.id].spots[p.i], dx = at.x - S.x, dy = at.y - S.y + 4, d = Math.hypot(dx, dy) || 1;
      if (d > 40 || d < 10) return;
      const nx = at.x + dx / d * 48 * dt, ny = at.y + dy / d * 48 * dt;
      const free = (x, y) => !map().solid.has(Math.floor((x + 8) / T) + ',' + Math.floor((y + 8) / T)) && Math.hypot(x - hx * T, y - hy * T) < 40;
      if (free(nx, at.y)) at.x = nx;
      if (free(at.x, ny)) at.y = ny;
    });
    if (questClock) {
      questClock.left -= dt;
      if (questClock.left <= 0) {
        const id = questClock.id; questClock = null;
        if (S.run[id]) { S.run[id] = [false, false, false]; Sound.play('bad'); toast('Too slow! The items are back where they were. Try again.'); }
      }
    }
    if (rush) {
      rush.left -= dt;
      if (rush.left <= 0) { Sound.play('bad'); toast('That customer left. Next one!'); rush = { spot: (rush.spot + 5) % RUSH_SPOTS.length, left: 16, order: rush.order }; }
    }
    if (S.season === 'fall') LEAVES.forEach(([m, x, y], i) => {
      if (m !== S.map || S.swept[i] || !near(x, y, 12)) return;
      S.swept[i] = true; Sound.play('dig');
      ['#e8742c', '#c9451f', '#f2b134'].forEach(c => FX.burst(x * T + 8, y * T + 8, c, 9));
      const n = Object.keys(S.swept).length;
      FX.text(x * T + 8, y * T - 4, n + '/12', '#ffd23f'); save();
    });
  }

  function picked(id) {
    if (MODES[id] === 'timed' && !questClock) questClock = { id, left: 90 };
    if (S.run[id]?.every(Boolean) && questClock?.id === id) questClock = null;
  }

  function actors(list) {
    if (S.season === 'fall') LEAVES.forEach(([m, x, y], i) => {
      if (m !== S.map || S.swept[i]) return;
      list.push({ z: y * T + 4, f: () => cx.drawImage(Art.prop('leafpile'), x * T, y * T) });
    });
    if (S.season === 'winter') FIRES.forEach(([m, x, y], i) => {
      if (m !== S.map) return;
      list.push({ z: y * T + 12, f: () => {
        if (S.fires[i]) { cx.fillStyle = 'rgba(255,170,60,.22)'; cx.beginPath(); cx.arc(x * T + 8, y * T + 8, 20 + Math.sin(last / 120 + i) * 2, 0, 7); cx.fill(); }
        cx.drawImage(Art.prop(S.fires[i] ? 'fire' + (last / 140 & 1) : 'brazier'), x * T, y * T - 2);
      } });
    });
    if (rush && S.map === 'town') {
      const [x, y] = RUSH_SPOTS[rush.spot];
      list.push({ z: y * T + 12, f: () => {
        const bob = Math.round(Math.sin(last / 160) * 2);
        cx.drawImage(Art.person('customer', PEOPLE[['dev', 'riya', 'kabir', 'asha'][rush.order % 4]].look, 'down', last / 280), x * T - 8, y * T - 9);
        cx.fillStyle = '#fff'; cx.fillRect(x * T - 1, y * T - 24 + bob, 18, 16); cx.drawImage(Art.icon('chai'), x * T, y * T - 24 + bob);
        cx.fillStyle = '#4a1c0a'; cx.fillRect(x * T - 2, y * T + 18, 20, 4);
        cx.fillStyle = rush.left > 6 ? '#5aa843' : '#d9483b'; cx.fillRect(x * T - 1, y * T + 19, Math.round(18 * rush.left / 16), 2);
      } });
    }
  }

  // ---------- weather, drawn in screen space ----------
  function weather(night) {
    const n = Math.min(70, VW * VH / 2600) | 0, wrap = (v, m) => ((v % m) + m) % m;
    if (S.season === 'spring') {
      for (let i = 0; i < n / 2; i++) { cx.fillStyle = i % 3 ? '#ffc2da' : '#ffffff'; cx.fillRect(wrap(i * 83 + last / (26 + i % 5 * 8), VW) | 0, wrap(i * 47 + last / 40, VH) | 0, 2, 2); }
      for (let i = 0; i < 4; i++) {   // butterflies
        const x = wrap(i * 131 + last / 28 + Math.sin(last / 500 + i) * 20, VW) | 0, y = wrap(i * 71 + Math.sin(last / 330 + i * 2) * 24 + 60, VH) | 0, w = (last / 110 + i | 0) % 2 ? 3 : 1;
        cx.fillStyle = ['#ffd23f', '#7ac8ff', '#ff8ab8', '#c79bff'][i]; cx.fillRect(x - w, y, w, 3); cx.fillRect(x + 1, y, w, 3);
        cx.fillStyle = '#2a1a24'; cx.fillRect(x, y, 1, 3);
      }
    } else if (S.season === 'summer') {
      cx.fillStyle = night > .3 ? '#f6ff8a' : '#fff3c0';   // pollen by day, fireflies by night
      for (let i = 0; i < n / 3; i++) if (night < .3 || (last / 380 + i * 7 | 0) % 3) cx.fillRect(wrap(i * 97 + Math.sin(last / 900 + i) * 30, VW) | 0, wrap(i * 53 - last / 90, VH) | 0, night > .3 ? 2 : 1, night > .3 ? 2 : 1);
    } else if (S.season === 'fall') {
      for (let i = 0; i < n / 2; i++) {
        const x = wrap(i * 89 - last / (30 + i % 4 * 9) + Math.sin(last / 420 + i) * 14, VW) | 0, y = wrap(i * 41 + last / (22 + i % 3 * 7), VH) | 0, flat = (last / 200 + i | 0) % 2;
        cx.fillStyle = ['#e8742c', '#c9451f', '#f2b134', '#9a5a22'][i % 4]; cx.fillRect(x, y, flat ? 4 : 2, flat ? 2 : 4); cx.fillRect(x + 1, y + 1, 2, 2);
      }
    } else {
      cx.fillStyle = 'rgba(110,140,200,.10)'; cx.fillRect(0, 0, VW, VH);
      for (let i = 0; i < n * 1.6; i++) {
        const size = i % 5 === 0 ? 3 : i % 2 ? 2 : 1;
        cx.fillStyle = i % 3 ? '#ffffff' : '#9fc2ee';
        cx.fillRect(wrap(i * 61 + Math.sin(last / 700 + i) * 10 + last / 120, VW) | 0, wrap(i * 37 + last / (40 - size * 9), VH) | 0, size, size);
      }
    }
  }

  // ---------- scenery painted once into the ground layer ----------
  const SCENERY = {
    spring: { home: [['tulips', 2, 6], ['tulips', 17, 6], ['tulips', 27, 15]], town: [['tulips', 3, 14], ['tulips', 30, 15], ['tulips', 12, 19]], creek: [['tulips', 2, 6], ['tulips', 27, 5]] },
    summer: { home: [['sunflower', 2, 6], ['sunflower', 3, 6], ['sunflower', 17, 6], ['sunflower', 18, 6], ['sunflower', 27, 15], ['sunflower', 24, 7]], town: [['sunflower', 3, 14], ['sunflower', 4, 14], ['sunflower', 30, 15], ['sunflower', 12, 19], ['sunflower', 13, 5]], creek: [['sunflower', 13, 4], ['sunflower', 21, 3]] },
    fall: { home: [['pumpkin', 2, 6], ['pumpkin', 9, 13], ['pumpkin', 10, 12], ['mushroom', 18, 6], ['pumpkin', 21, 16], ['mushroom', 26, 14]], town: [['pumpkin', 3, 14], ['pumpkin', 14, 14], ['pumpkin', 23, 18], ['mushroom', 30, 15], ['mushroom', 12, 19], ['pumpkin', 19, 7]], creek: [['pumpkin', 8, 6], ['mushroom', 23, 6], ['mushroom', 3, 5]] },
    winter: { home: [['snowman', 17, 7], ['drift', 2, 6], ['drift', 21, 16], ['drift', 26, 14], ['drift', 9, 13]], town: [['snowman', 13, 14], ['drift', 3, 14], ['drift', 30, 15], ['drift', 12, 19], ['drift', 23, 18]], creek: [['snowman', 8, 6], ['drift', 3, 9], ['drift', 26, 9]] },
  };
  function bake(c, name) {
    // fallen leaves or petals litter the ground
    const litter = { spring: ['#ffc2da', '#ffffff'], fall: ['#e8742c', '#c9451f', '#f2b134'] }[S.season], m = MAPS[name];
    if (litter && SCENERY[S.season][name]) for (let i = 0; i < (S.season === 'fall' ? 420 : 110); i++) {
      const x = (i * 97 + i * i * 13) % (m.w * T), y = (i * 61 + i * i * 7) % (m.h * T);
      if (m.t[y / T | 0][x / T | 0] === 'water') continue;
      c.fillStyle = litter[i % litter.length]; c.fillRect(x, y, 2, 1); if (S.season === 'fall') c.fillRect(x + 1, y + 1, 2, 1);
    }
    (SCENERY[S.season][name] || []).forEach(([kind, col, row]) => { const x = name === 'creek' ? CX(col) : name === 'town' ? TX(col) : name === 'home' ? HX(col) : col, y = name === 'town' ? TY(row) : row; c.drawImage(Art.prop(kind), x * T, y * T - (Art.prop(kind).height - T)); });
  }

  // footprints in snow, dust in summer, a rustle of leaves in fall
  function step() {
    if (lite() || indoor(S.map) || S.map === 'cave') return;
    const colour = { summer: '#e8c48a', fall: '#d9782c', winter: '#ffffff' }[S.season];
    if (colour) FX.burst(S.x + 8, S.y + 15, colour, 3);
  }

  return { startRush, target, update, picked, actors, weather, bake, step, rushSpot: () => rush && RUSH_SPOTS[rush.spot], clock: () => questClock, reset: () => { rush = null; questClock = null; Object.keys(drift).forEach(k => delete drift[k]); } };
})();

// ---------- season scenery sprites ----------
(() => {
  const other = Art.prop;
  const draw = {
    tulips: [16, 16, g => [[3, '#ff5c7a'], [9, '#ffd23f'], [13, '#c77dff']].forEach(([x, c], i) => g.r(x * 2, 16 + i * 3, 2, 14, '#2f8f3a').r(x * 2 - 4, 24, 4, 2, '#2f8f3a').rr(x * 2 - 4, 8 + i * 3, 10, 10, 4, c).r(x * 2, 8 + i * 3, 2, 4, '#fff0f4'))],
    sunflower: [16, 28, g => { g.r(14, 24, 4, 30, '#2f7a28').rr(4, 34, 11, 6, 3, '#4fae3a').rr(17, 40, 11, 6, 3, '#4fae3a'); [[16, 4], [16, 26], [5, 15], [27, 15], [8, 7], [24, 7], [8, 23], [24, 23]].forEach(([x, y]) => g.oval(x, y, 4, 4, '#ffcf2e')); g.oval(16, 15, 9, 9, '#8a4a14').oval(14, 13, 3, 3, '#b86a24'); g.outline(); }],
    umbrella: [32, 32, g => { g.r(31, 20, 3, 42, '#c9ced6'); for (let y = 0; y < 18; y++) { const half = Math.round(28 * Math.sqrt(1 - ((17 - y) / 18) ** 2)); for (let x = 32 - half; x < 32 + half; x++) g.r(x, 4 + y, 1, 1, ((x + 40) / 10 | 0) % 2 ? '#fff4e0' : '#e8483a'); } g.r(31, 3, 3, 3, '#ffd23f').r(8, 22, 48, 2, '#b8342c').r(24, 60, 17, 3, '#a8845a').r(31, 22, 1, 38, '#8a93a6'); g.outline(); }],
    pumpkin: [16, 16, g => { g.oval(16, 20, 13, 10, '#e8741c').oval(10, 20, 6, 9, '#f7932e').oval(22, 20, 6, 9, '#c9560e').oval(15, 19, 4, 10, '#ffa844').r(14, 6, 4, 6, '#4f7a28').r(18, 6, 4, 2, '#4f7a28'); g.outline(); }],
    mushroom: [16, 16, g => { g.r(10, 18, 8, 12, '#f2e6d0').rr(3, 7, 22, 13, 6, '#c9382c').r(8, 10, 4, 3, '#fff').r(17, 13, 4, 3, '#fff').r(21, 24, 5, 6, '#f2e6d0').rr(17, 19, 13, 8, 4, '#d9783a'); g.outline(); }],
    snowman: [16, 28, g => { g.oval(16, 42, 14, 12, '#f4f9ff').oval(16, 24, 10, 9, '#f4f9ff').oval(13, 40, 5, 4, '#ffffff').r(9, 6, 14, 8, '#2b2438').r(6, 13, 20, 3, '#2b2438').r(9, 11, 14, 2, '#d9483b').r(11, 21, 3, 3, '#2a1a24').r(19, 21, 3, 3, '#2a1a24').r(16, 26, 9, 3, '#ff8a1c').rr(7, 31, 19, 5, 2, '#d9483b').r(20, 34, 5, 9, '#d9483b').r(15, 40, 3, 3, '#2a1a24').r(15, 47, 3, 3, '#2a1a24'); g.outline('#7f96bc'); }],
    drift: [16, 16, g => { g.oval(13, 24, 12, 7, '#e4eefb').oval(21, 25, 9, 6, '#f6fbff').oval(11, 21, 6, 4, '#ffffff'); }],
    leafpile: [16, 16, g => { g.oval(16, 23, 14, 8, '#b0551c').oval(16, 19, 10, 7, '#d9702a'); [[8, 20, '#f2b134'], [16, 14, '#e8442c'], [22, 22, '#f2b134'], [13, 25, '#e8442c'], [20, 16, '#ffd060'], [5, 25, '#c9451f']].forEach(([x, y, c]) => g.r(x, y, 5, 3, c).r(x + 1, y - 1, 3, 5, c)); g.outline(); }],
    brazier: [16, 18, g => { g.rr(6, 14, 20, 10, 4, '#4a4458').r(5, 13, 22, 3, '#6a6480').r(9, 23, 3, 11, '#4a4458').r(20, 23, 3, 11, '#4a4458').r(10, 10, 12, 4, '#7a4a28').r(8, 12, 16, 2, '#5a341c'); g.outline(); }],
  };
  [0, 1].forEach(f => { draw['fire' + f] = [16, 18, g => { draw.brazier[2](g); g.rr(9, 2 + f * 2, 14, 13 - f * 2, 6, '#ff6a1c').rr(12, 5 - f, 8, 10, 4, '#ffb02e').rr(14, 9, 4, 6, 2, '#fff2a0').r(14 + f * 4, f * 2, 3, 4, '#ff6a1c'); }]; });
  Art.prop = n => draw[n] ? Art.make('season-' + n, draw[n][0], draw[n][1], draw[n][2], 'sprite') : other(n);
})();
