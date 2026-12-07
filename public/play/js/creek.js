// Thane Creek as a working fishing quay, plus the cottage you live in.

// The cottage. Its door sits over tile 7, one tile right of the building's centre.
Art.cottage = snowy => Art.make('cottage-' + !!snowy, 80, 80, g => {
  const WALL = '#f6dfb4', WALL_D = '#dcbc88', BEAM = '#8a4f2a', BEAM_D = '#5e3219', TILE = '#c4533f', TILE_D = '#93342a', TILE_L = '#e8785a';
  // chimney
  g.r(28, 12, 18, 34, '#a89aa8').r(26, 10, 22, 6, '#6d6070');
  for (let y = 20; y < 44; y += 7) g.r(28, y, 18, 1, '#7d707e').r(34 + (y % 2) * 6, y, 1, 7, '#7d707e');
  // walls with timber framing
  g.r(14, 76, 132, 72, WALL).r(138, 76, 8, 72, WALL_D);
  [14, 62, 100, 140].forEach(x => g.r(x, 76, 6, 72, BEAM).r(x, 76, 2, 72, '#a8683a'));
  g.r(14, 106, 52, 4, BEAM).r(104, 106, 42, 4, BEAM);
  // steep tiled roof with a front gable
  for (let row = 0; row < 11; row++) {
    const y = 14 + row * 6, half = 22 + row * 6;
    g.r(80 - half, y, half * 2, 6, row % 2 ? TILE : '#cf5f48');
    for (let x = 80 - half + (row % 2 ? 2 : 7); x < 80 + half - 6; x += 10) g.r(x, y, 1, 5, TILE_D).r(x + 2, y + 1, 5, 1, TILE_L);
    g.r(80 - half, y + 5, half * 2, 1, TILE_D).r(80 - half - 2, y, 4, 7, BEAM_D).r(80 + half - 2, y, 4, 7, BEAM_D);
  }
  g.r(58, 12, 44, 5, BEAM_D).r(2, 78, 156, 5, BEAM_D);
  // round attic window
  g.oval(80, 52, 14, 14, BEAM_D).oval(80, 52, 11, 11, '#ffe9a0').r(79, 41, 3, 22, BEAM).r(69, 51, 22, 3, BEAM).r(73, 45, 4, 4, '#fff8d8');
  // windows with shutters and flower boxes
  [28, 112].forEach(x => {
    g.r(x - 9, 94, 8, 30, '#3f7f8c').r(x + 23, 94, 8, 30, '#3f7f8c');
    for (let y = 98; y < 122; y += 5) g.r(x - 8, y, 6, 1, '#2c5f6c').r(x + 24, y, 6, 1, '#2c5f6c');
    g.r(x - 1, 92, 24, 32, BEAM_D).r(x + 2, 95, 18, 26, '#9fd8f5').r(x + 2, 95, 18, 7, '#d6f2ff').r(x + 10, 95, 2, 26, BEAM_D).r(x + 2, 107, 18, 2, BEAM_D).r(x + 4, 111, 3, 7, '#ffffff66');
    g.r(x - 3, 124, 28, 7, BEAM).r(x - 3, 124, 28, 2, '#b4764a');
    for (let i = 0; i < 5; i++) g.rr(x - 1 + i * 5, 119, 6, 6, 3, ['#ff5c7a', '#ffd84a', '#c79bff'][i % 3]).r(x + 1 + i * 5, 124, 2, 3, '#3f8a2e');
  });
  // porch roof, door and lantern
  g.rr(80, 106, 32, 44, 10, BEAM_D).rr(83, 110, 26, 40, 8, '#a8602e').r(91, 114, 1, 36, '#74401e').r(100, 114, 1, 36, '#74401e').rr(89, 116, 14, 10, 4, '#ffe9a0').r(95, 116, 2, 10, '#74401e').rr(102, 132, 4, 4, 2, '#ffd75e');
  for (let i = 0; i < 12; i++) g.r(76 - i, 92 + i, 40 + i * 2, 1, i % 4 === 3 ? TILE_D : TILE);
  g.r(64, 103, 64, 4, BEAM_D).r(66, 107, 4, 41, BEAM).r(122, 107, 4, 41, BEAM);
  g.r(115, 112, 1, 5, '#3a3550').r(112, 117, 7, 9, '#ffd75e').r(111, 116, 9, 2, '#3a3550').r(114, 119, 2, 5, '#fff8d8');
  // stone base, step, bushes and a pot
  g.r(12, 146, 136, 8, '#9a90a4'); for (let x = 14; x < 146; x += 14) g.r(x, 147, 12, 3, '#bbb2c6');
  g.r(76, 150, 42, 6, '#d6cfdc').r(76, 154, 42, 2, '#a89cb4');
  [[4, 144], [20, 148], [140, 146]].forEach(([x, y]) => g.oval(x + 8, y, 10, 9, '#2c7440').oval(x + 6, y - 3, 6, 5, '#52b04e').r(x + 4, y - 5, 3, 2, '#ff8ab8'));
  g.r(128, 138, 10, 12, '#c4623f').r(126, 136, 14, 4, '#d9784f').oval(133, 130, 6, 7, '#3c9448');
  if (snowy) {
    for (let row = 0; row < 11; row += 1) { const y = 13 + row * 6, half = 22 + row * 6; g.r(80 - half - 2, y, 14, 3, '#f4f9ff').r(80 + half - 12, y, 14, 3, '#f4f9ff'); }
    g.r(54, 10, 52, 7, '#f4f9ff').r(26, 8, 22, 4, '#f4f9ff').r(64, 101, 64, 4, '#f4f9ff').r(2, 76, 156, 3, '#f4f9ff');
  }
  g.outline();
}, true);

// ---------- quay sprites ----------
(() => {
  const other = Art.prop;
  const draw = {
    crate: [16, 16, g => { g.r(4, 8, 24, 22, '#b4763a').r(4, 8, 24, 3, '#d9a05c').r(4, 27, 24, 3, '#7a4a1e').r(4, 8, 3, 22, '#7a4a1e').r(25, 8, 3, 22, '#7a4a1e'); for (let i = 0; i < 18; i++) g.r(7 + i, 11 + i, 3, 2, '#8a5524'); [[9, 6], [17, 5], [13, 3]].forEach(([x, y]) => g.rr(x, y, 10, 5, 2, '#8fc8d8').r(x + 8, y + 1, 4, 3, '#5a9ab0').r(x + 2, y + 1, 2, 2, '#16222a')); g.outline(); }],
    net: [32, 24, g => { g.r(4, 6, 4, 40, '#7a4a28').r(56, 6, 4, 40, '#7a4a28').r(4, 8, 56, 2, '#8a5a30'); for (let x = 8; x < 56; x += 6) for (let y = 10; y < 36; y += 1) g.r(x + ((y / 4 | 0) % 2) * 3, y, 1, 1, '#d8e4d0'); for (let y = 14; y < 36; y += 6) g.r(8, y, 48, 1, '#d8e4d0'); [16, 32, 46].forEach(x => g.oval(x, 36, 3, 3, '#e8742c')); g.outline(); }],
    rack: [32, 24, g => { g.r(4, 8, 4, 38, '#7a4a28').r(56, 8, 4, 38, '#7a4a28').r(2, 10, 60, 3, '#a8683a'); for (let x = 10; x < 54; x += 9) g.r(x + 2, 13, 1, 5, '#d8d0c0').rr(x, 18, 6, 18, 3, '#c9d4dc').r(x + 1, 36, 4, 5, '#8a9aa8').r(x + 1, 21, 2, 2, '#2a1a24'); g.outline(); }],
    hut: [48, 40, g => { g.r(10, 32, 76, 44, '#d9b27a'); for (let x = 14; x < 86; x += 9) g.r(x, 32, 1, 44, '#b08a54'); for (let row = 0; row < 7; row++) g.r(20 - row * 3, 8 + row * 4, 56 + row * 6, 4, row % 2 ? '#c99a3c' : '#e0b44e'); g.r(2, 34, 92, 3, '#8a6a24').rr(38, 48, 20, 30, 7, '#6a3a1e').r(42, 56, 12, 22, '#2a1a14').r(16, 44, 14, 14, '#3f6f8c').r(18, 46, 10, 10, '#9fd8f5').r(66, 44, 14, 14, '#3f6f8c').r(68, 46, 10, 10, '#9fd8f5'); g.oval(76, 70, 7, 7, '#e8483a').oval(76, 70, 3, 3, '#d9b27a'); g.outline(); }],
  };
  Art.prop = n => draw[n] ? Art.make('quay-' + n, draw[n][0], draw[n][1], draw[n][2], 'sprite') : other(n);
})();

// ---------- people of the quay ----------
const quayFolk = (name, skill, look, bio, lines) => ({ name, skill, local: true, look, bio, lines });
Object.assign(PEOPLE, {
  lata: quayFolk('Lata Tai', 'Fish market', { gender: 'female', skin: '#a96b48', hair: '#17121f', shirt: '#2f9a4a', pants: '#8a2f6a', style: 'bun', outfit: 'scarf' }, 'Sells the morning catch.', ['Fresh at six, gone by nine. Timing is the product.', 'I know who wants what before they ask.']),
  dinu: quayFolk('Dinu', 'Net mender', { skin: '#8d5a3b', hair: '#c9c4bd', shirt: '#e0842b', pants: '#3d4a6b', style: 'short', beard: 'full', hat: 'topi' }, 'Fixes holes before they get big.', ['One loose knot and the whole catch walks out.', 'Mend a little every day.']),
  hari: quayFolk('Hari', 'Boatman', { skin: '#b97a50', hair: '#241509', shirt: '#2f5f9e', pants: '#2b2b38', style: 'spiky', hat: 'cap', beard: 'stubble' }, 'Ferries people across the creek.', ['I ask where they are going before I push off.', 'The tide does not read your plan.']),
  chotu: quayFolk('Chotu', 'Chai runner', { skin: '#d99a6c', hair: '#17121f', shirt: '#d9487a', pants: '#5a3a30', style: 'short', outfit: 'apron' }, 'Runs chai between the stalls.', ['Four stalls, one kettle, no mistakes. Mostly.', 'The shortest path is not past the cow.']),
});
Object.assign(JOBS, {
  lata: { tool: ['icon', 'insight'], fx: '#bfe9ff', say: ['FRESH FISH', 'POMFRET', 'BARGAIN'] },
  dinu: { tool: ['icon', 'pen'], fx: '#d8e4d0', say: ['KNOT KNOT', 'ALMOST'] },
  hari: { tool: ['prop', 'wood'], fx: '#bfe9ff', say: ['ALL ABOARD', 'HIGH TIDE'] },
  chotu: { tool: ['icon', 'chai'], fx: '#ffffff', say: ['CHAI CHAI', 'COMING'] },
});
const CREEK_ROUTES = [[[1, 9], [13, 9]], [[28, 10], [16, 10]], [[2, 8], [27, 8]], [[14, 1], [14, 8]], [[21, 12], [21, 9]], [[24, 7], [17, 7]], [[9, 7], [13, 4]]];
const CREEK_STALLS = [['gold', 6, 5, 'FISH'], ['blue', 17, 5, 'CHAI'], ['green', 22, 5, 'MARKET']];

// Runs once at start-up, before any season is applied.
function dressCreek() {
  const m = MAPS.creek;
  const put = (prop, x, y, w = 1) => { if (![...Array(w).keys()].some(i => m.solid.has((x + i) + ',' + y))) obj(m, () => Art.prop(prop), x, y, w, 1); };
  m.objs = m.objs.filter(o => !(o.y === 5 && o.x === 10));
  m.solid.delete('10,5');
  CREEK_STALLS.forEach(([colour, x, y]) => put('stall-' + colour, x, y, 3));
  put('hut', 1, 5, 3); put('hut', 26, 5, 3);
  put('rack', 10, 5, 2); put('net', 10, 7, 2);
  [[5, 7], [9, 5], [20, 5], [28, 7], [1, 8]].forEach(([x, y]) => put('crate', x, y));
  put('boat', 1, 13, 3); put('boat', 14, 15, 3); put('boat', 25, 13, 3); put('boat', 9, 16, 3);
  m.npcs.push({ id: 'lata', x: 7, y: 6 }, { id: 'dinu', x: 11, y: 6 }, { id: 'chotu', x: 18, y: 6 }, { id: 'hari', x: 23, y: 9 });
}

const DUCKS = [['#f6f2ea', '#c9c4d4', '#f6f2ea'], ['#a8764a', '#7a5030', '#2f7a52'], ['#e8c060', '#c99a38', '#e8c060']];
// stall signs, chimney smoke, ducks, leaping fish and gulls
function quayLife(list) {
  if (S.map === 'home' && !lite()) list.push({ z: 9999, f: () => {
    for (let i = 0; i < 4; i++) {
      const k = (last / 1400 + i / 4) % 1;
      cx.fillStyle = `rgba(236,232,244,${.8 * (1 - k)})`;
      const size = 3 + Math.round(k * 5);
      cx.fillRect(Math.round(90 + k * 14 + Math.sin(k * 6) * 3), Math.round(50 - k * 30), size, size);
    }
  } });
  if (S.map !== 'creek') return;
  CREEK_STALLS.forEach(([, x, y, name]) => list.push({ z: (y + 1) * T + 1, f: () => Chat.sign(cx, name, x * T + 24, y * T + 2) }));
  if (S.season !== 'winter') {
    [[14.2, 0, '#ffffff'], [15.1, 9, '#e8c060'], [16, 17, '#ffffff'], [16.8, 5, '#8a6a4a']].forEach(([row, offset, body]) => list.push({ z: row * T + 8, f: () => {
      const span = (MAPS.creek.w - 1) * T, k = (last / 90 + offset * 40) % (span * 2), x = Math.round(k < span ? k : span * 2 - k), y = Math.round(row * T + Math.sin(last / 300 + offset) * 1.5), face = k < span ? 1 : -1;
      const img = Birds.duck(...DUCKS[offset % DUCKS.length]);
      cx.fillStyle = '#ffffff66'; cx.fillRect(x - 3, y + 8, 5, 1); cx.fillRect(x + 12, y + 8, 5, 1); cx.fillRect(x + 2, y + 10, 10, 1);
      cx.save(); if (face < 0) { cx.translate(x * 2 + img.width, 0); cx.scale(-1, 1); }
      cx.drawImage(img, x, y - 3); cx.restore();
    } }));
    list.push({ z: 15 * T, f: () => {   // a fish leaps now and then
      const turn = last / 2600 | 0, k = (last % 2600) / 700;
      if (k > 1) return;
      const x = ((turn * 137) % (MAPS.creek.w - 4) + 2) * T, y = 13 * T - Math.sin(k * Math.PI) * 18;
      cx.drawImage(Art.icon('insight'), Math.round(x + k * 20), Math.round(y));
      cx.fillStyle = '#dff4ff'; if (k < .2 || k > .8) { cx.fillRect(x + k * 20 - 2, 13 * T + 8, 5, 2); cx.fillRect(x + k * 20 + 12, 13 * T + 6, 3, 2); }
    } });
  }
  list.push({ z: 9999, f: () => {
    for (let i = 0; i < 4; i++) {
      const x = Math.round((last / (22 + i * 5) + i * 170) % (MAPS.creek.w * T + 40)) - 20, y = Math.round(40 + i * 26 + Math.sin(last / 500 + i) * 10);
      cx.drawImage(Birds.gull((last / 220 + i | 0) % 2), x - 9, y - 4);
    }
  } });
}

// Runs once, after everything has been placed on the planned 30-wide map.
function stretchCreek() {
  const m = MAPS.creek;
  const footprint = (o, fn) => { for (let j = o.y - o.fh + 1; j <= o.y; j++) for (let i = o.x; i < o.x + o.fw; i++) fn(i, j); };
  m.objs.forEach(o => footprint(o, (i, j) => m.solid.delete(i + ',' + j)));
  // widen the ground, each spare column repeating its left-hand neighbour
  const columns = [];
  for (let x = 0; x < m.w; x++) { if (CREEK_GAPS.includes(x)) columns.push(x - 1, x - 1); columns.push(x); }
  const solid = new Set();
  columns.forEach((from, x) => { for (let y = 0; y < m.h; y++) if (m.solid.has(from + ',' + y)) solid.add(x + ',' + y); });
  m.t = m.t.map(row => columns.map(from => row[from]));
  m.w = columns.length; m.solid = solid;
  m.objs.forEach(o => { o.x = CX(o.x); footprint(o, (i, j) => m.solid.add(i + ',' + j)); });
  m.npcs.forEach(n => n.x = CX(n.x));
  m.exits.forEach(e => e.x = CX(e.x));
  m.decor.forEach(d => d.x = CX(d.x));
  MAPS.town.exits.filter(e => e.to === 'creek').forEach(e => e.tx = CX(e.tx));
  // fill the new gaps in the tree line
  CREEK_GAPS.forEach(gap => { const x = CX(gap) - 2; if (m.t[2][x] !== 'path' && m.t[2][x + 1] !== 'path') tree(m, x, 2); });
  // everything else that remembers a creek position
  const move = spot => { spot[0] = CX(spot[0]); };
  TABLES.forEach(move); FX.LAMPS.creek.forEach(move);
  CREEK_ROUTES.forEach(route => route.forEach(move));
  CREEK_STALLS.forEach(stall => stall[1] = CX(stall[1]));
  GARLANDS.forEach(posts => posts.forEach((x, i) => posts[i] = CX(x)));
  FROG.x = CX(FROG.x);
  [...Object.values(BRIEFS).flatMap(b => b.spots), ...NOTES, ...FIRES].filter(spot => spot[0] === 'creek').forEach(spot => spot[1] = CX(spot[1]));
}

// Runs once, after the market has been fully placed on its planned map.
function stretchTown() {
  const m = MAPS.town;
  const footprint = (o, fn) => { for (let j = o.y - o.fh + 1; j <= o.y; j++) for (let i = o.x; i < o.x + o.fw; i++) fn(i, j); };
  m.objs.forEach(o => footprint(o, (i, j) => m.solid.delete(i + ',' + j)));
  const lines = (size, gaps) => [...Array(size).keys()].flatMap(i => gaps.includes(i) ? [i - 1, i - 1, i] : [i]);
  const cols = lines(m.w, TOWN_COLS), rows = lines(m.h, TOWN_ROWS), solid = new Set();
  rows.forEach((fy, y) => cols.forEach((fx, x) => { if (m.solid.has(fx + ',' + fy)) solid.add(x + ',' + y); }));
  m.t = rows.map(fy => cols.map(fx => m.t[fy][fx]));
  m.w = cols.length; m.h = rows.length; m.solid = solid;
  m.objs.forEach(o => { o.x = TX(o.x); o.y = TY(o.y); footprint(o, (i, j) => m.solid.add(i + ',' + j)); });
  [...m.npcs, ...m.exits, ...m.decor].forEach(p => { p.x = TX(p.x); p.y = TY(p.y); });
  // doors that lead back into the market
  Object.entries(MAPS).filter(([name]) => name !== 'wild').forEach(([, from]) => from.exits.filter(e => e.to === 'town').forEach(e => { e.tx = TX(e.tx); e.ty = TY(e.ty); }));
  // fill the new gaps in the tree border
  TOWN_COLS.forEach(gap => { const x = TX(gap) - 2; [2, m.h - 1].forEach(y => { if (m.t[y][x] !== 'path' && m.t[y][x + 1] !== 'path') tree(m, x, y); }); });
  TOWN_ROWS.forEach(gap => { const y = TY(gap) - 1; [0, m.w - 2].forEach(x => { if (m.t[y][x] !== 'path' && !m.solid.has(x + ',' + y)) tree(m, x, y); }); });
  m.npcs.find(n => n.id === 'raju').x -= 2; // Raju stays beside the stall
  // everything else that remembers a market position
  const point = spot => { spot[0] = TX(spot[0]); spot[1] = TY(spot[1]); };
  const tagged = spot => { spot[1] = TX(spot[1]); spot[2] = TY(spot[2]); };
  FX.LAMPS.town.forEach(point); RUSH_SPOTS.forEach(point);
  [...Object.values(BRIEFS).flatMap(b => b.spots), ...NOTES, ...FIRES, ...LEAVES].filter(spot => spot[0] === 'town').forEach(tagged);
  [...Object.values(CLIENTS), ...Object.values(PERSONAS)].forEach(p => { p.x = TX(p.x); p.y = TY(p.y); });
  LANTERNS.forEach(lantern => lantern[1] = TX(lantern[1]));
}
