// The animal farm and horse ranch on the home plot, the lotus pond in the
// market, the creek birds, and the inside of the university and the studio.

// Art.make paints on a double-size grid; this lets everything here be drawn in world pixels.
const sprite = (key, w, h, paint, edge = true) => Art.make(key, w, h, big => {
  const g = {
    r(x, y, rw, rh, c) { big.r(x * 2, y * 2, rw * 2, rh * 2, c); return g; },
    rr(x, y, rw, rh, rad, c) { for (let j = 0; j < rh; j++) { const edge = Math.min(j, rh - 1 - j), inset = edge < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - edge - .5) ** 2)) : 0; g.r(x + inset, y + j, rw - inset * 2, 1, c); } return g; },
    oval(ox, oy, rx, ry, c) { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if (x * x / (rx * rx) + y * y / (ry * ry) <= 1.05) g.r(ox + x, oy + y, 1, 1, c); return g; },
  };
  paint(g);
  if (edge) { big.outline(); big.outline(); }
}, 'sprite');
const frame = (ms, n, offset = 0) => (performance.now() / ms + offset) % n | 0;

// ---------- sizes ----------
// One scale for every animal, measured against a villager about 22 pixels tall:
// horse and cow, then sheep and pig, then hen, duck and chick, then the frog.
const SIZE = { cow: 1.15, chicken: .75, chick: .55 };
const resized = new WeakMap();
function scaled(img, k) {
  if (!resized.has(img)) {
    const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, c.width, c.height);
    resized.set(img, c);
  }
  return resized.get(img);
}

// ---------- creek birds ----------
const Birds = {
  gull: up => sprite('gull-s' + up, 13, 9, g => {
    g.r(4, 4, 5, 2, '#ffffff').r(8, 3, 3, 2, '#ffffff').r(2, 4, 2, 1, '#c9d2e4').r(11, 4, 1, 1, '#f2a03c').r(9, 3, 1, 1, '#1a1024');
    if (up) g.r(4, 3, 3, 1, '#c9d2e4').r(3, 2, 3, 1, '#c9d2e4').r(2, 1, 2, 1, '#6a7490');
    else g.r(4, 6, 3, 1, '#c9d2e4').r(3, 7, 3, 1, '#c9d2e4').r(2, 7, 1, 1, '#6a7490');
  }),
  duck: (body, wing, head) => sprite('duck-s' + body + head, 12, 9, g => {
    g.r(2, 5, 6, 3, body).r(3, 4, 4, 1, body).r(1, 4, 1, 2, body).r(3, 6, 4, 1, wing);
    g.r(7, 2, 3, 3, head).r(8, 1, 2, 1, head).r(10, 3, 1, 1, '#f2a03c').r(9, 2, 1, 1, '#1a1024');
  }),
};
// a small frog, with a few clear pixels below so it sits on top of its lily pad
Art.frog = f => sprite('frog-s' + f, 12, 12, g => {
  const y = f === 2 ? 1 : 3;
  g.r(3, y + 2, 6, 4, '#5cbf3f').r(3, y, 2, 2, '#5cbf3f').r(7, y, 2, 2, '#5cbf3f').r(3, y, 1, 1, '#ffffff').r(7, y, 1, 1, '#ffffff').r(4, y, 1, 1, '#101018').r(8, y, 1, 1, '#101018');
  g.r(4, y + 4, 4, f === 1 ? 3 : 2, '#e6f2a0').r(2, y + 5, 2, 1, '#3d8a2e').r(8, y + 5, 2, 1, '#3d8a2e');
  if (f === 2) g.r(2, y + 6, 1, 2, '#3d8a2e').r(9, y + 6, 1, 2, '#3d8a2e');
});

// ---------- farm and ranch ----------
const PEN = { x0: 12, x1: 19, y0: 4, y1: 9, gate: [15, 16], name: 'ANIMAL FARM' };
const RANCH = { x0: 23, x1: 38, y0: 4, y1: 9, gate: [29, 30], name: 'RANCH' };
const HURDLES = [[27, 7], [33, 7]];

const FarmArt = {
  railH: () => sprite('railH2', 16, 16, g => {
    [4, 10].forEach(y => g.r(0, y - 1, 16, 1, '#3a2214').r(0, y, 16, 2, '#e0a868').r(0, y + 2, 16, 1, '#a86c38').r(0, y + 3, 16, 1, '#3a2214'));
    g.r(5, 0, 6, 16, '#3a2214').r(6, 1, 4, 14, '#c98a4e').r(6, 1, 4, 2, '#f4c888');
  }, false),
  railV: () => sprite('railV2', 16, 24, g => {
    g.r(6, 0, 4, 24, '#3a2214').r(7, 0, 2, 24, '#c98a4e');
    g.r(5, 8, 6, 16, '#3a2214').r(6, 9, 4, 14, '#c98a4e').r(6, 9, 4, 2, '#f4c888');
  }, false),
  barn: () => sprite('barn', 52, 46, g => {
    for (let i = 0; i < 12; i++) g.r(24 - i * 2, 2 + i, 4 + i * 4, 1, i % 3 ? '#7a3a34' : '#94493f');
    g.r(4, 14, 44, 30, '#c0483c').r(4, 14, 44, 2, '#8e2f2a').r(17, 24, 18, 20, '#5a2a1c').r(18, 25, 16, 19, '#7a3f26');
    g.r(25, 25, 2, 19, '#f4e6cc').r(18, 34, 16, 1, '#f4e6cc').r(22, 6, 8, 7, '#f4e6cc').r(23, 7, 6, 5, '#e8b848');
    g.r(7, 22, 7, 8, '#f4e6cc').r(8, 23, 5, 6, '#4a6a8a').r(38, 22, 7, 8, '#f4e6cc').r(39, 23, 5, 6, '#4a6a8a');
  }),
  hay: () => sprite('hay', 18, 14, g => g.rr(1, 2, 16, 11, 3, '#e8b848').r(3, 3, 12, 1, '#fbdc80').r(5, 2, 1, 11, '#a87a28').r(12, 2, 1, 11, '#a87a28').r(2, 8, 14, 1, '#c99a38')),
  trough: () => sprite('trough', 30, 12, g => g.r(2, 3, 26, 6, '#8a5530').r(4, 4, 22, 3, '#5ab0e0').r(5, 4, 6, 1, '#c4ecff').r(4, 9, 3, 2, '#5f361e').r(23, 9, 3, 2, '#5f361e')),
  pig: f => sprite('pig-s' + f, 18, 13, g => {
    g.oval(7, 6, 5, 4, '#f2a2ac').oval(13, 5 + f, 3, 3, '#f2a2ac').r(15, 6 + f, 2, 2, '#e47a8c').r(11, 2 + f, 2, 2, '#e47a8c').r(14, 4 + f, 1, 1, '#2a1a24');
    g.r(1, 5, 1, 1, '#e47a8c').r(4, 10, 2, 2, '#d87888').r(10, 10, 2, 2, '#d87888');
  }),
  sheep: f => sprite('sheep-s' + f, 20, 15, g => {
    [[6, 6], [10, 6], [8, 4], [5, 8], [11, 8], [8, 9]].forEach(([x, y]) => g.oval(x, y, 3, 3, '#f6f2ea'));
    g.oval(15, 6 + f, 2, 3, '#4a3a44').r(14, 3 + f, 3, 2, '#f6f2ea').r(17, 5 + f, 2, 2, '#4a3a44').r(16, 5 + f, 1, 1, '#ffffff').r(5, 11, 2, 3, '#4a3a44').r(10, 11, 2, 3, '#4a3a44');
  }),
  // The horse is painted pixel by pixel, in the same soft shaded style as the farm animals.
  horse: step => FarmArt.horses[step] || (FarmArt.horses[step] = paintHorse(step)),
  horses: {},
  hurdle: () => sprite('hurdle', 18, 12, g => g.r(2, 2, 2, 10, '#f4f0e8').r(14, 2, 2, 10, '#f4f0e8').r(4, 3, 10, 2, '#e8483a').r(4, 7, 10, 2, '#f4f0e8')),
};

// The horse is pixel art in the style of the supplied reference: flat colours, a heavy black outline and a trot.
// One letter per pixel; the walking frames swing the legs and bob the head.
const HORSE_ART = [
  '......................................',
  '.............................bbb......',
  '........................bbbbbldb......',
  '......................bbeddba#ebb.....',
  '.....................bdeddbacccab.....',
  '....................bdebdbac###ca.....',
  '....................bbbddbc#####cb....',
  '......................bdba####ae#bb...',
  '.....................bbdb########gb...',
  '....................bdedb##b######gb..',
  '...................beedba##ada####ggb.',
  '....bbbbb..........bddbac##aabbba.bgb.',
  '...beeeedbbbbbbb....bbec####abb.b.bgbb',
  '..beeddda#cccccabbbbaa######abb..bbb..',
  '.beeddbb#cc####ccccccc######bb........',
  'beeddb.b#c##################bb........',
  'beedb..b#c##################bb........',
  'beddb..ba#c################cbb........',
  '.bbdb...ba#####c#####c#####abb........',
  '...bb....bl###cb#####c#####b..........',
  '.........bl##cbaa####a#####b..........',
  '........bl##cbeeaaaaad####dabb........',
  '.......b##cceabbbbbbbb####dabb........',
  '......ba#cdbaab.......bc##aabb........',
  '.....baaabbbaab.......bcccaabb........',
  '.....baab..baab.....bbeaabaaadb.......',
  '.....baab..baab....baaaab.baadb.......',
  '.....b##b...baab...bladb...baadb......',
  '.....b##b....bab...bl#e....baadb......',
  '.....b###bb..baab..bl#e....baadb......',
  '......b##b...baab..bbbb....baaadb.....',
  '......bbbb....bbb...........baadb.....',
  '......................................',
];
const HORSE_COLOURS = { '#': '#c68557', a: '#8c5a3f', b: '#0a0808', c: '#e49a51', d: '#432726', e: '#693a32', g: '#ecebe9', l: '#a38261' };
function paintHorse(step) {
  const W = 38, H = 35, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), rows = HORSE_ART.map(r => r.split(''));
  const grid = rows.map(r => r.slice());
  // legs swing about the hip: shift the rows below the belly sideways, by leg
  const LEGS = [[5, 10, step === 1 ? -.35 : step === 2 ? .3 : 0], [11, 16, step === 1 ? .3 : step === 2 ? -.35 : 0], [19, 25, step === 1 ? -.3 : step === 2 ? .35 : 0], [26, 34, step === 1 ? .4 : step === 2 ? -.35 : 0]];
  if (step) for (let y = 22; y < rows.length; y++) for (const [x0, x1] of LEGS) for (let x = x0; x <= x1; x++) grid[y][x] = '.';
  if (step) LEGS.forEach(([x0, x1, k], n) => { for (let y = 22; y < rows.length; y++) { const shift = Math.round((y - 21) * k); for (let x = x0; x <= x1; x++) { const ch = rows[y] && rows[y][x]; if (ch && ch !== '.' && x + shift >= 0 && x + shift < W) grid[y][x + shift] = ch; } } });
  const bob = 0;
  grid.forEach((row, y) => row.forEach((ch, x) => { const col = HORSE_COLOURS[ch]; if (!col) return; g.fillStyle = col; g.fillRect(x, y + (y < 13 && x > 19 ? bob : 0), 1, 1); }));
  // a red blanket on its back so the rider has somewhere to sit
  g.fillStyle = '#c0483c'; g.fillRect(13, 12, 8, 3); g.fillStyle = '#f27a5a'; g.fillRect(13, 12, 8, 1); g.fillStyle = '#8e2f2a'; g.fillRect(13, 14, 8, 1);
  const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
  o.fillStyle = 'rgba(20,10,20,.28)'; o.beginPath(); o.ellipse(19, 33, 14, 1.8, 0, 0, Math.PI * 2); o.fill();
  o.drawImage(c, 0, 0);
  return out;
}

function stretchHome() {
  const m = MAPS.home;
  const footprint = (o, fn) => { for (let j = o.y - o.fh + 1; j <= o.y; j++) for (let i = o.x; i < o.x + o.fw; i++) fn(i, j); };
  m.objs.forEach(o => footprint(o, (i, j) => m.solid.delete(i + ',' + j)));
  const cols = [...Array(m.w).keys()].flatMap(i => i === HOME_GAP ? [...Array(HOME_ADD).fill(i - 1), i] : [i]), solid = new Set();
  cols.forEach((from, x) => { for (let y = 0; y < m.h; y++) if (m.solid.has(from + ',' + y)) solid.add(x + ',' + y); });
  m.t = m.t.map(row => cols.map(from => row[from]));
  m.w = cols.length; m.solid = solid;
  m.objs.forEach(o => { o.x = HX(o.x); footprint(o, (i, j) => m.solid.add(i + ',' + j)); });
  [...m.exits, ...m.decor].forEach(p => p.x = HX(p.x));
  m.exits.forEach(e => { for (let i = 0; i < e.w; i++) for (let j = 0; j < e.h; j++) m.solid.delete((e.x + i) + ',' + (e.y + j)); });
  Object.values(MAPS).forEach(from => from.exits.filter(e => e.to === 'home').forEach(e => e.tx = HX(e.tx)));
  for (let x = HOME_GAP - 1; x < HOME_GAP + HOME_ADD - 1; x += 2) [2, m.h - 1].forEach(y => tree(m, x, y));
  FX.LAMPS.home.forEach(p => p[0] = HX(p[0]));
  [...Object.values(BRIEFS).flatMap(b => b.spots), ...NOTES, ...FIRES, ...LEAVES].filter(s => s[0] === 'home').forEach(s => s[1] = HX(s[1]));
}

function buildFarm() {
  const m = MAPS.home;
  const chat = line => () => say(null, [line]);
  // clear trees and bushes out of the two paddocks
  m.objs = m.objs.filter(o => {
    const inside = [PEN, RANCH].some(a => o.x + o.fw > a.x0 && o.x <= a.x1 && o.y >= a.y0 && o.y <= a.y1);
    if (inside) for (let i = o.x; i < o.x + o.fw; i++) m.solid.delete(i + ',' + o.y);
    return !inside;
  });
  m.decor = m.decor.filter(d => ![PEN, RANCH].some(a => d.x >= a.x0 && d.x <= a.x1 && d.y >= a.y0 && d.y <= a.y1));
  [PEN, RANCH].forEach(a => {
    for (let x = a.x0; x <= a.x1; x++) { obj(m, FarmArt.railH, x, a.y0, 1, 1); if (!a.gate.includes(x)) obj(m, FarmArt.railH, x, a.y1, 1, 1); }
    for (let y = a.y0 + 1; y < a.y1; y++) { obj(m, FarmArt.railV, a.x0, y, 1, 1); obj(m, FarmArt.railV, a.x1, y, 1, 1); }
  });
  const pet = (img, x, y, w, label, line) => obj(m, img, x, y, w, 1, chat(line), label);
  const pack = (kind, size, ms, x) => () => scaled(Pack.sheet(kind, frame(ms, 4, x) * size, 0, size, size), SIZE[kind]);
  const beast = (kind, old, offset) => Craft.on ? Craft.animal(kind, offset) : old;
  const hen = (kind, x) => Pack.sheet ? pack(kind, 16, 300, x) : () => Art.prop('bush');
  const cowArt = Pack.sheet ? pack('cow', 32, 520, 13) : () => Art.prop('bush');
  pet(beast('bull', cowArt, 0), 13, 6, 2, 'Pet the bull', 'Moo. The bull has no notes on your design, which is refreshing.');
  pet(beast('rooster', hen('chicken', 17), 1), 17, 5, 1, 'Pet the rooster', 'Cock-a-doodle! A very opinionated stakeholder.');
  pet(beast('chick', hen('chick', 18), 2), 18, 8, 1, 'Pet the chick', 'A tiny chick, still in discovery.');
  pet(beast('turkey', hen('chicken', 14), 3), 15, 7, 1, 'Pet the turkey', 'Gobble. It laid out its feathers and shipped them. No review.');
  pet(beast('piglet', () => FarmArt.pig(frame(600, 2)), 1), 17, 8, 1, 'Pet the piglet', 'Oink. Happily messy, like a first sketch.');
  pet(beast('sheep', () => FarmArt.sheep(frame(900, 2)), 2), 13, 8, 1, 'Pet the sheep', 'Baa. Soft, round corners everywhere.');
  obj(m, FarmArt.trough, 15, 5, 2, 1, chat('Fresh water. The animals approve.'), 'Trough');
  obj(m, FarmArt.barn, 34, 5, 3, 1, chat('The stable. It smells of hay and patience.'), 'Stable');
  [[24, 5], [25, 5], [37, 8]].forEach(([x, y]) => obj(m, FarmArt.hay, x, y, 1, 1));
  Horse.park(31, 6, m);
  buildHomePond();
  // anything to be picked up that now sits under a fence or animal steps aside
  [...Object.values(BRIEFS).flatMap(b => b.spots), ...NOTES, ...FIRES, ...LEAVES].filter(s => s[0] === 'home' && m.solid.has(s[1] + ',' + s[2])).forEach(s => {
    const [dx, dy] = [[0, -1], [0, 1], [-1, 0], [1, 0]].find(([dx, dy]) => !m.solid.has((s[1] + dx) + ',' + (s[2] + dy)));
    s[1] += dx; s[2] += dy;
  });
}

// ---------- oval ponds ----------
// A tile is water when its middle is inside the oval; the bank is painted smooth.
function ovalPond(m, p) {
  for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++)
    if (((x + .5 - p.x) / p.w * 2 - 1) ** 2 + ((y + .5 - p.y) / p.h * 2 - 1) ** 2 <= 1) rect(m, x, y, 1, 1, 'water', true);
  (m.ponds = m.ponds || []).push(p);
}
const inPond = (m, x, y) => (m.ponds || []).some(p => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
function paintPonds(c, m) { (m.ponds || []).forEach(p => Terrain.pond(c, p)); }

// ---------- the little pond across the road ----------
const HOME_POND = { x: 25, y: 14, w: 8, h: 4 };
function buildHomePond() {
  const m = MAPS.home, p = HOME_POND;
  ovalPond(m, p);
  m.decor = m.decor.filter(d => !(d.x >= p.x && d.x < p.x + p.w && d.y >= p.y && d.y < p.y + p.h));
  [[26, 15, 1], [31, 16, 1], [30, 15, 0]].forEach(([x, y, pink]) => obj(m, () => PondArt.lotus(pink), x, y, 1, 1));
  FROG_PADS.forEach(([x, y]) => { if (!m.objs.some(o => o.x === x && o.y === y)) obj(m, () => PondArt.lotus(0), x, y, 1, 1); });
  obj(m, () => Art.prop('bench'), 23, 15, 2, 1, () => say(null, ['A quiet seat by your own pond.']), 'Bench');
}
// The home frog goes round four lily pads: a quick leap, then a good long croak.
const FROG_PADS = [[28, 14], [30, 15], [28, 16], [26, 15]];
const HomeFrog = (() => {
  const LEAP = 550, STAY = 3600;
  let heard = -1;
  function where() {
    const turn = Math.floor(last / STAY), t = last % STAY, from = FROG_PADS[(turn + 3) % 4], to = FROG_PADS[turn % 4];
    const k = Math.min(1, t / LEAP), leaping = k < 1;
    return { turn, t, leaping, left: to[0] < from[0],
      x: (from[0] + (to[0] - from[0]) * k) * T + 2, y: (from[1] + (to[1] - from[1]) * k + 1) * T - 12 - Math.sin(k * Math.PI) * 14 };
  }
  const near = (f, reach) => Math.hypot(f.x - 2 - S.x, f.y - S.y) < reach;
  function actors(list) {
    const f = where(), croaking = !f.leaping && f.t > 900 && f.t < 3000;
    if (croaking && heard !== f.turn && running && near(f, 80)) { heard = f.turn; Sound.play('talk'); FX.text(f.x + 6, f.y - 2, 'CROAK', '#d8ffb0'); }
    list.push({ z: 9000, f: () => {
      const img = Art.frog(f.leaping ? 2 : croaking && (f.t / 220 & 1) ? 1 : 0), x = Math.round(f.x), y = Math.round(f.y);
      cx.save(); if (f.left) { cx.translate(x * 2 + img.width, 0); cx.scale(-1, 1); }
      cx.drawImage(img, x, y); cx.restore();
    } });
  }
  function target() {
    if (S.map !== 'home' || !near(where(), 34)) return null;
    return { label: 'Greet the frog', run: () => { Sound.play('talk'); say(null, ['Ribbit. This frog moved in the moment the pond was ready. No onboarding needed.']); } };
  }
  return { actors, target, where };
})();

// two ducks paddling back and forth
function pondDucks(list) {
  const p = HOME_POND;
  [[p.y + 1.1, 0, 0], [p.y + 2.3, 40, 1]].forEach(([row, offset, kind]) => list.push({ z: row * T + 10, f: () => {
    const span = (p.w - 3.6) * T, k = (last / 110 + offset) % (span * 2), x = Math.round((p.x + 1.4) * T + (k < span ? k : span * 2 - k)), y = Math.round(row * T + Math.sin(last / 300 + offset));
    const img = Birds.duck(...DUCKS[kind]);
    cx.fillStyle = '#ffffff66'; cx.fillRect(x + 2, y + 11, 11, 1);
    cx.save(); if (k >= span) { cx.translate(x * 2 + img.width, 0); cx.scale(-1, 1); }
    cx.drawImage(img, x, y); cx.restore();
  } }));
}

// ---------- riding ----------
const Horse = (() => {
  let on = false, face = 'right', air = 0, over = null;
  function park(x, y, m = map()) {
    obj(m, () => FarmArt.horse(0), x, y, 2, 1, start, 'Ride the horse');
    m.objs.at(-1).horse = true;
  }
  function lift(m = map()) {
    const o = m.objs.find(o => o.horse);
    m.objs.splice(m.objs.indexOf(o), 1);
    for (let i = 0; i < 2; i++) m.solid.delete((o.x + i) + ',' + o.y);
    return o;
  }
  function start() {
    const o = lift();
    S.x = o.x * T + 8; S.y = o.y * T - 4; on = true; Sound.play('pick');
    toast('Giddy up! Ride anywhere outdoors. Use again to get down.');
  }
  function stop() {
    const m = map(), tx = Math.floor((S.x + 8) / T), ty = Math.floor((S.y + 12) / T);
    const free = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !m.solid.has(x + ',' + y) && !villagerOn(x, y) && !m.exits.some(e => x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h);
    // the horse stands beside you, on whichever side has room and leaves you a way out
    const was = [S.x, S.y];
    for (const [x, y] of [[tx + 1, ty], [tx - 2, ty], [tx - 1, ty - 1], [tx, ty - 1], [tx - 1, ty + 1], [tx, ty + 1]]) {
      if (!free(x, y) || !free(x + 1, y)) continue;
      park(x, y); on = false;
      if (blocked(S.x, S.y) || onVillager(S.x, S.y)) makeRoom();
      if (!blocked(S.x, S.y) && hasWayOut()) { Sound.play('pick'); return save(); }
      lift(); on = true; [S.x, S.y] = was;
    }
    toast('No room to get down here.');
  }
  function reset() {
    on = false;
    Object.values(MAPS).forEach(m => { if (m.objs.some(o => o.horse)) lift(m); });
    park(31, 6, MAPS.home);
  }
  function update(dt, moving) {
    if (!on) return;
    air = Math.max(0, air - dt);
    if (moving && (S.dir === 'left' || S.dir === 'right')) face = S.dir;
    const tx = Math.floor((S.x + 8) / T), ty = Math.floor((S.y + 12) / T);
    const at = S.map !== 'home' ? -1 : HURDLES.findIndex(([x, y]) => x === tx && Math.abs(y - ty) < 1);
    if (at >= 0 && over !== at) { air = .45; Sound.play('pick'); FX.text(S.x + 8, S.y - 26, 'HUP!', '#ffd23f'); }
    over = at;
  }
  function draw() {
    const img = FarmArt.horse(walk ? 1 + ((walk | 0) % 2) : 0), x = Math.round(S.x) - 9, up = Math.round(Math.sin(air / .45 * Math.PI) * 9);
    const y = Math.round(S.y) + 16 - 33 - up;
    if (up) { cx.fillStyle = '#00000040'; cx.fillRect(x + 8, Math.round(S.y) + 14, 28, 3); }
    cx.save();
    if (face === 'left') { cx.translate(x * 2 + img.width, 0); cx.scale(-1, 1); }
    cx.drawImage(img, x, y);
    // your head and body in the saddle
    cx.drawImage(Art.person('you', S.look, 'right', 0), 6, 4, 20, 19, x + 5, y - 4, 20, 19);
    cx.restore();
  }
  const at = () => { const name = Object.keys(MAPS).find(n => MAPS[n].objs.some(o => o.horse)), o = name && MAPS[name].objs.find(o => o.horse); return o ? [name, o.x, o.y] : null; };
  return { at, park, reset, update, draw, active: () => on, target: () => on ? { label: 'Get down', run: stop } : null };
})();

// ---------- lotus pond in the market ----------
const POND = { x: 7, y: 20, w: 10, h: 3 };
const PondArt = {
  fountain: f => sprite('fountain-' + f, 32, 34, g => {
    g.oval(16, 28, 14, 5, '#b9b4c6').oval(16, 27, 11, 3, '#5ab0e0').r(13, 14, 6, 13, '#d6d2e2').r(13, 14, 2, 13, '#f0eef8');
    g.oval(16, 14, 8, 3, '#b9b4c6').oval(16, 13, 6, 1, '#8fd3ff').r(15, 6, 2, 7, '#c4ecff');
    [[-1, 0], [1, 0]].forEach(([d]) => { for (let i = 0; i < 4; i++) g.r(16 + d * (2 + i * 3), 6 + i * i + ((f + i) % 2), 2, 2, '#c4ecff'); });
  }),
  lotus: pink => sprite('lotus-w' + pink, 18, 11, g => {
    g.oval(8, 5, 7, 3, '#4f9a4a').r(3, 3, 7, 1, '#6cc058').r(9, 5, 7, 1, '#3d7a3a');
    if (pink) g.r(6, 3, 5, 2, '#ff9ac0').r(7, 1, 2, 3, '#ff7aa8').r(5, 4, 1, 1, '#ffc4da').r(11, 4, 1, 1, '#ffc4da').r(7, 4, 2, 1, '#ffd23f');
  }),
};
function buildPond() {
  const m = MAPS.town;
  m.t.forEach((row, y) => row.forEach((t, x) => { if (t === 'rail') { row[x] = 'grass'; m.solid.delete(x + ',' + y); } }));
  ovalPond(m, POND);
  m.decor = m.decor.filter(d => !(d.x >= POND.x && d.x < POND.x + POND.w && d.y >= POND.y && d.y < POND.y + POND.h));
  obj(m, () => PondArt.fountain(frame(220, 2)), 11, 21, 2, 1);
  [[8, 20, 1], [9, 22, 0], [14, 22, 1], [15, 20, 0]].forEach(([x, y, pink]) => obj(m, () => PondArt.lotus(pink), x, y, 1, 1));
  [8, 14].forEach(x => obj(m, () => Art.prop('bench'), x, 23, 2, 1, () => say(null, ['You sit by the lotus pond. The market sounds far away.']), 'Bench by the pond'));
}

// ---------- inside the university and the studio ----------
const Inside = {
  window: () => sprite('in-window', 30, 24, g => g.r(1, 1, 28, 22, '#8c5530').r(3, 3, 24, 18, '#9bd6f6').r(3, 15, 24, 6, '#7ac46a').r(14, 3, 2, 18, '#8c5530').r(3, 11, 24, 2, '#8c5530').r(5, 5, 6, 2, '#ffffff').r(19, 6, 6, 2, '#ffffff')),
  blackboard: () => sprite('in-board', 78, 32, g => {
    g.r(1, 1, 76, 28, '#a86c38').r(4, 4, 70, 22, '#2f5a46').r(4, 27, 70, 2, '#e0a868');
    g.r(9, 8, 20, 2, '#e8f0e8').r(9, 13, 14, 1, '#cfdccf').r(9, 17, 18, 1, '#cfdccf').r(38, 8, 9, 7, '#e8f0e8').r(39, 9, 7, 5, '#2f5a46');
    g.r(47, 11, 8, 1, '#ffd23f').r(56, 8, 9, 7, '#e8f0e8').r(57, 9, 7, 5, '#2f5a46').r(60, 15, 1, 6, '#ffd23f').r(56, 21, 9, 2, '#ff9ac0');
  }),
  whiteboard: () => sprite('in-white', 46, 30, g => {
    g.r(1, 1, 44, 26, '#9a94aa').r(3, 3, 40, 22, '#fbfbff').r(6, 6, 7, 7, '#ffd23f').r(15, 6, 7, 7, '#ff9ac0').r(24, 6, 7, 7, '#8fd3ff').r(33, 6, 7, 7, '#a4e86a');
    g.r(9, 17, 28, 1, '#4a4458').r(9, 15, 5, 5, '#7b61ff').r(21, 15, 5, 5, '#7b61ff').r(33, 15, 5, 5, '#7b61ff');
  }),
  poster: c => sprite('in-poster-' + c, 16, 24, g => g.r(1, 1, 14, 20, '#fbf4e4').r(3, 3, 10, 9, c).r(5, 5, 4, 4, '#ffffff').r(3, 14, 10, 1, '#4a4458').r(3, 17, 7, 1, '#4a4458')),
  clock: () => sprite('in-clock', 14, 22, g => g.oval(7, 7, 6, 6, '#a86c38').oval(7, 7, 4, 4, '#fbf4e4').r(7, 4, 1, 4, '#2a1a24').r(7, 7, 3, 1, '#2a1a24')),
  shelf: () => sprite('in-shelf', 30, 36, g => {
    g.r(1, 1, 28, 34, '#7a4524');
    [3, 14, 25].forEach((y, row) => { g.r(3, y, 24, 9, '#4a2814'); for (let i = 0; i < 8; i++) g.r(4 + i * 3, y + 1 + (i * 5 + row) % 3, 2, 8 - (i * 5 + row) % 3, ['#e8483a', '#4a9ae0', '#5aa843', '#ffd23f', '#b58cf0'][(i + row * 2) % 5]); });
  }),
  plant: () => sprite('in-plant', 16, 26, g => g.oval(8, 8, 6, 7, '#3d8a46').oval(5, 11, 4, 4, '#5aa843').oval(11, 6, 3, 4, '#6cc058').r(4, 18, 8, 7, '#c4623f').r(3, 17, 10, 2, '#e07a52')),
  station: screen => sprite('in-station-' + screen, 34, 30, g => {
    g.r(7, 2, 20, 14, '#2b2b38').r(9, 4, 16, 10, screen).r(11, 6, 7, 2, '#ffffff').r(11, 10, 12, 1, '#ffffff').r(15, 16, 4, 3, '#6a6480');
    g.r(1, 18, 32, 5, '#e0a868').r(1, 22, 32, 2, '#a86c38').r(3, 24, 3, 5, '#7a4524').r(28, 24, 3, 5, '#7a4524').r(10, 19, 12, 2, '#d6d2e2').r(27, 14, 4, 5, '#ffffff');
  }),
  sofa: () => sprite('in-sofa', 48, 24, g => g.rr(2, 2, 44, 14, 3, '#4a6aa8').rr(1, 10, 9, 12, 2, '#5a7cbc').rr(38, 10, 9, 12, 2, '#5a7cbc').r(10, 13, 28, 8, '#6a8cd0').r(23, 13, 2, 8, '#4a6aa8').r(13, 5, 8, 7, '#ffd23f')),
  coffee: () => sprite('in-coffee', 16, 30, g => g.r(1, 16, 14, 13, '#8a5530').r(1, 15, 14, 3, '#e0a868').r(3, 3, 10, 12, '#c0483c').r(5, 5, 6, 3, '#2b2b38').r(6, 11, 4, 4, '#ffffff')),
  lectern: () => sprite('in-lectern', 34, 24, g => g.r(1, 5, 32, 6, '#c98a4e').r(3, 11, 28, 12, '#a86c38').r(6, 14, 22, 6, '#8a5530').r(5, 2, 9, 4, '#fbf4e4').r(22, 1, 5, 5, '#e8483a')),
};
// someone sitting behind a desk, painted once per look
const seated = {};
function studyDesk(look, i) {
  return () => {
    if (seated[i]) return seated[i];
    const c = document.createElement('canvas'); c.width = 34; c.height = 40;
    const g = c.getContext('2d');
    if (look) g.drawImage(Art.person('student' + i, look, 'down', 0), 1, 3);
    const desk = Inside.station(['#7b61ff', '#2f9a8c', '#e8871e'][i % 3]);
    g.drawImage(desk, 0, 18, 34, 12, 0, 28, 34, 12);
    g.fillStyle = '#2b2b38'; g.fillRect(12, 25, 10, 5); g.fillStyle = '#8fd3ff'; g.fillRect(13, 26, 8, 3);
    return (seated[i] = c);
  };
}

function furnish(m, items) {
  items.forEach(([img, x, y, w, label, line]) => obj(m, img, x, y, w, 1, line ? () => say(null, [line]) : null, label));
}
function buildInteriors() {
  const m = MAPS.college = makeMap('University', 20, 13, 'floor');
  rect(m, 0, 0, 20, 3, 'wall', true);
  rect(m, 0, 3, 1, 10, 'dark', true); rect(m, 19, 3, 1, 10, 'dark', true); rect(m, 0, 12, 20, 1, 'dark', true);
  rect(m, 9, 12, 2, 1, 'floor');
  const doorX = TX(4) + 2, doorY = TY(7);
  exit(m, 9, 12, 2, 1, 'town', doorX, doorY + 1);
  [doorX, doorX + 1].forEach(x => MAPS.town.solid.delete(x + ',' + doorY));
  exit(MAPS.town, doorX, doorY, 2, 1, 'college', 9, 10);
  m.rugs = [[9, 5, 2, 7, '#9a3a44', '#d9a24a'], [4, 3, 12, 2, '#6a4a34', '#8a6444']];
  furnish(m, [
    [Inside.blackboard, 7, 2, 6, 'Blackboard', 'Data structures on the left. Your app sketches, half rubbed out, on the right.'],
    [Inside.window, 3, 2, 2], [Inside.window, 15, 2, 2],
    [Inside.clock, 14, 2, 1, 'Clock', 'Five minutes to the submission deadline. It always is.'],
    [() => Inside.poster('#4a9ae0'), 5, 2, 1, 'Notice board', 'Hackathon on Friday. Someone wrote "need a designer" at the bottom.'],
    [Inside.lectern, 9, 4, 2, 'Lectern', 'Professor notes: "It compiles" is not the same as "people can use it".'],
    [Inside.shelf, 1, 3, 2, 'Library shelf', 'A well-thumbed book on interaction design. Your name is on the card nine times.'],
    [Inside.shelf, 17, 3, 2, 'Library shelf', 'Operating systems, compilers, networks. The degree, in spines.'],
    [Inside.plant, 1, 11, 1], [Inside.plant, 18, 11, 1], [Inside.plant, 6, 3, 1], [Inside.plant, 13, 3, 1],
  ]);
  const looks = Object.values(PEOPLE).map(p => p.look);
  [[3, 6], [6, 6], [12, 6], [15, 6], [3, 9], [6, 9], [12, 9], [15, 9]].forEach(([x, y], i) => {
    const mine = i === 5;
    obj(m, studyDesk(mine ? null : looks[(i * 5 + 3) % looks.length], i), x, y, 2, 1,
      () => say(null, [mine ? 'Your old seat. The lab record is still unfinished, but the screen mock-ups are immaculate.' : ['"Can you make my project look nice?"', '"The build passed. Why is the viva tomorrow?"', '"I gave it twelve buttons. Is that a lot?"'][i % 3]]),
      mine ? 'Your old seat' : 'Classmate');
  });

  const s = MAPS.studio;
  s.objs = s.objs.filter(o => {
    if (o.label !== 'Desk') return true;
    for (let i = 0; i < o.fw; i++) s.solid.delete((o.x + i) + ',' + o.y);
    return false;
  });
  s.rugs = [[5, 5, 8, 4, '#4a3f6a', '#7b61ff'], [12, 9, 4, 2, '#2f6a62', '#4fb0a0']];
  furnish(s, [
    [Inside.window, 5, 2, 2], [Inside.window, 10, 2, 2],
    [Inside.whiteboard, 15, 2, 2, 'Sprint board', 'The sprint board. Three names, many arrows, one deadline.'],
    [() => Inside.poster('#7b61ff'), 1, 2, 1, 'Poster', 'WERQ LABS. Under it, in marker: "Show the work early."'],
    [() => Inside.poster('#e8871e'), 3, 2, 1, 'Poster', '"Who is this for?" Pinned where nobody can avoid it.'],
    [() => Inside.station('#7b61ff'), 6, 6, 2, 'Desk', 'A shared desk covered in flows and coffee rings.'],
    [() => Inside.station('#2f9a8c'), 10, 6, 2, 'Desk', 'A design system open on one screen, a bug list on the other.'],
    [() => Inside.station('#e8871e'), 7, 8, 2, 'Desk', 'Prototype running. Please do not touch.'],
    [() => Inside.station('#4a9ae0'), 10, 8, 2, 'Desk', 'Forty layers named "Rectangle".'],
    [Inside.sofa, 13, 10, 3, 'Sofa', 'The critique sofa. Honest feedback only.'],
    [Inside.coffee, 16, 7, 1, 'Coffee machine', 'It makes something brown and encouraging.'],
    [() => Craft.on ? Craft.prop('glassshelf') : Inside.shelf(), 1, 7, 2, 'Glass shelf', 'Colour studies in glass, and a box of user interview tapes.'],
    [Inside.plant, 1, 10, 1], [Inside.plant, 16, 10, 1], [Inside.plant, 16, 3, 1], [Inside.plant, 1, 3, 1],
  ]);
}

// signs over the gates, and the hurdles you ride through
function farmSigns(list) {
  pondDucks(list); HomeFrog.actors(list);
  [PEN, RANCH].forEach(a => list.push({ z: 9998, f: () => Chat.sign(cx, a.name, (a.gate[0] + 1) * T, a.y0 * T - 6) }));
  HURDLES.forEach(([x, y]) => list.push({ z: y * T + 10, f: () => cx.drawImage(FarmArt.hurdle(), x * T - 1, y * T + 3) }));
}
