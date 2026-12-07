// A landmark for each of the other three seasonal areas on the east road:
// a pavilion in Blossom Park, the great tree of Banyan Grove and the ice of Frost Hill.

const Parks = (() => {
  const art = {
    banyan: () => sprite('p-banyan2', 96, 86, g => {
      const bark = '#7a5234', dark = '#563620', light = '#9a6e48';
      g.r(38, 44, 20, 38, bark).r(40, 44, 5, 38, light).r(52, 44, 4, 38, dark);
      [[22, 40], [30, 46], [66, 42], [74, 38]].forEach(([x, y]) => g.r(x, y, 4, 82 - y, bark).r(x, y, 1, 82 - y, light));   // hanging roots
      g.r(30, 78, 36, 5, dark).r(24, 81, 12, 3, bark).r(60, 81, 14, 3, bark);
      // a ragged crown of many leaf clumps that hangs low over the trunks
      const clumps = [[14, 36, 13], [26, 25, 15], [42, 17, 17], [58, 18, 16], [72, 27, 15], [83, 38, 12], [30, 42, 15], [48, 36, 18], [66, 43, 15], [16, 48, 9], [80, 50, 9], [45, 52, 11]];
      clumps.forEach(([x, y, r]) => g.oval(x, y, r, r - 3, '#7e3e18'));
      clumps.forEach(([x, y, r]) => g.oval(x - 1, y - 2, r - 3, r - 6, '#b8641f'));
      for (let i = 0; i < 24; i++) g.r(18 + (i * 29) % 62, 48 + (i * 7) % 12, 1, 5 + i % 4, '#9a5420');
      [[18, 24, 8], [40, 12, 11], [66, 24, 8], [52, 28, 7], [30, 34, 6]].forEach(([x, y, r]) => g.oval(x, y, r, r - 3, '#e49a34'));
      for (let i = 0; i < 40; i++) g.r(10 + (i * 37) % 76, 8 + (i * 23) % 42, 2, 2, i % 2 ? '#ffc44c' : '#9a5420');
    }),
    floe: () => sprite('p-floe', 40, 38, g => {
      [[8, 14, 22], [18, 4, 32], [29, 12, 24]].forEach(([x, top, h]) => { for (let i = 0; i < h; i++) g.r(x - (i >> 2), top + i, 3 + (i >> 1), 1, '#9ccce8'); g.r(x, top + 3, 2, h - 8, '#e4f8ff'); });
      g.oval(20, 34, 18, 3, '#eef6ff');
    }),
    mat: () => sprite('p-mat', 32, 18, g => { g.r(2, 3, 28, 13, '#f4f0e8'); for (let i = 4; i < 28; i += 6) g.r(i, 3, 3, 13, '#ff9ac0'); g.r(10, 6, 7, 5, '#c98a4e').r(20, 7, 4, 4, '#5aa843'); }),
  };
  const PLANS = {
    spring: [[() => pavilion(), 6, 4, 3, 'Pavilion', 'Petals on the floor and a forgotten flute.'], [() => art.mat(), 6, 13, 2], [() => art.mat(), 21, 13, 2]],
  };

  Object.assign(art, {
    ledge: () => sprite('p-ledge', 16, 26, g => g.r(0, 6, 16, 18, '#7c8aa8').r(1, 8, 6, 14, '#96a6c4').r(9, 11, 5, 11, '#96a6c4').r(7, 9, 2, 15, '#5a6684').r(0, 22, 16, 3, '#5a6684').r(0, 2, 16, 5, '#f4f9ff').r(2, 7, 3, 3, '#f4f9ff').r(10, 7, 4, 2, '#f4f9ff'), false),
    tent: () => sprite('p-tent', 44, 36, g => { for (let i = 0; i < 28; i++) g.r(22 - i * .72 | 0, 5 + i, 2 + i * 1.44 | 0, 1, i % 7 < 3 ? '#c4503a' : '#e8725a'); for (let i = 0; i < 16; i++) g.r(22 - i * .4 | 0, 17 + i, 1 + i * .8 | 0, 1, '#4a2430'); g.r(21, 1, 2, 6, '#7a4524').r(12, 7, 20, 2, '#f4f9ff').r(2, 33, 40, 2, '#f4f9ff'); }),
    fire: f => sprite('p-fire-' + f, 18, 22, g => g.r(2, 17, 14, 3, '#7a4524').r(4, 15, 10, 3, '#9a6030').r(5, 8, 8, 8, '#ff8a2c').r(7, 4 + f, 4, 6, '#ffb838').r(8, 9, 3, 6, '#ffe888').r(4 + f * 8, 7, 2, 3, '#ff8a2c')),
  });

  // Grove and hill are laid out from scratch, so neither looks like the park.
  function layout(season, m) {
    const wanted = (i, j) => m.npcs.some(n => Math.abs(n.x - i) < 2 && Math.abs(n.y - j) < 2) || WILDS[season].finds.some(([a, b]) => Math.abs(a - i) < 2 && Math.abs(b - j) < 2)
      || m.exits.some(e => i >= e.x - 1 && i <= e.x + e.w && j >= e.y - 1 && j <= e.y + e.h);
    const put = (img, x, y, w = 1, label, line) => {
      for (let i = x; i < x + w; i++) if (i < 0 || i >= m.w || y >= m.h || wanted(i, y) || m.solid.has(i + ',' + y) || m.t[y][i] === 'path') return;
      obj(m, img, x, y, w, 1, line ? () => say(null, [line]) : null, label);
    };
    const prop = name => () => Art.prop(name), craft = name => () => Craft.prop(name);
    m.objs = []; m.solid = new Set(); m.ponds = [];
    rect(m, 0, 0, m.w, m.h, 'grass');
    const road = list => list.forEach(([x, y, w, h]) => rect(m, x, y, w, h, 'path'));
    road([[0, 8, 5, 2], [15, 0, 2, 5]]);

    if (season === 'fall') {
      // a loop trail round the great tree, with spurs wandering off it
      road([[4, 8, 6, 2], [9, 6, 2, 8], [9, 6, 11, 2], [15, 4, 2, 3], [18, 6, 2, 8], [9, 12, 11, 2], [19, 10, 5, 2], [22, 12, 2, 3], [6, 12, 4, 2], [6, 13, 2, 3]]);
      put(() => art.banyan(), 13, 10, 3, 'Great banyan', 'Many trunks, one tree. A design system in wood.');
      put(() => art.banyan(), 1, 5, 3); put(() => art.banyan(), 22, 8, 3);
      [[11, 8], [17, 8], [11, 11], [17, 11]].forEach(([x, y]) => put(craft('rocksmall'), x, y));
      [[8, 5], [20, 5], [8, 14], [20, 14]].forEach(([x, y]) => put(prop('lamp'), x, y));
      [[0, 2], [4, 1], [9, 2], [11, 1], [18, 2], [20, 1], [23, 2], [26, 4], [25, 6], [26, 12], [25, 17], [20, 17], [17, 16], [10, 17], [4, 17], [0, 15], [1, 12], [2, 11], [12, 16], [3, 13]].forEach(([x, y]) => put(prop('tree'), x, y, 2));
      [[10, 15], [11, 15], [21, 8], [4, 11], [18, 16]].forEach(([x, y]) => put(prop('pumpkin'), x, y));
      [[2, 7], [13, 15], [21, 3], [26, 9], [7, 4], [16, 15]].forEach(([x, y]) => put(prop('bush'), x, y));
    } else {
      // a frozen tarn under snowy ledges, with a camp beside it
      road([[4, 8, 6, 2], [15, 4, 2, 4]]);
      for (let y = 7; y < 15; y++) for (let x = 9; x < 23; x++) if (((x - 15.5) / 6.6) ** 2 + ((y - 10.6) / 3.8) ** 2 < 1) rect(m, x, y, 1, 1, 'water');
      [[1, 8], [8, 13], [19, 26], [22, 27]].forEach(([from, to], n) => { for (let x = from; x < to; x++) put(art.ledge, x, [3, 4, 3, 7][n]); });
      for (let x = 2; x < 8; x++) put(art.ledge, x, 14);
      put(() => art.tent(), 2, 11, 3, 'Camp tent', 'Blankets, a thermos and a notebook of user quotes.');
      put(() => art.fire(frame(180, 2)), 5, 12, 1, 'Campfire', 'You warm your hands. Feedback you can feel.');
      put(() => art.floe(), 23, 11, 2, 'Ice spires', 'Clear, cold and very high contrast.'); put(() => art.floe(), 11, 3, 2);
      put(craft('ruinwhite'), 19, 17, 3, 'Frozen ruins', 'Only the strongest lines survived the weather.');
      [[0, 2], [2, 1], [9, 2], [18, 2], [21, 1], [24, 2], [26, 10], [25, 14], [26, 16], [14, 17], [11, 16], [9, 17], [0, 16], [1, 6]].forEach(([x, y]) => put(prop('pine'), x, y, 2));
      [[6, 6], [22, 15], [3, 16]].forEach(([x, y]) => put(prop('snowman'), x, y));
      [[10, 5], [24, 9], [13, 16], [1, 11]].forEach(([x, y]) => put(craft('rockbig'), x, y));
    }
  }

  // nearest patch of clear ground to the wanted tile
  function place(m, season, [img, x, y, w, label, line]) {
    const clear = (i, j) => i > 1 && j > 2 && i < m.w - 2 && j < m.h - 1 && !m.solid.has(i + ',' + j) && m.t[j][i].startsWith('grass')
      && !m.npcs.some(n => n.x === i && n.y === j) && !WILDS[season].finds.some(([a, b]) => a === i && b === j)
      && !m.exits.some(e => i >= e.x - 1 && i <= e.x + e.w && j >= e.y - 1 && j <= e.y + e.h);
    for (let r = 0; r < 7; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      let free = true;
      for (let a = -1; a <= w; a++) for (let b = -1; b <= 1; b++) if (!clear(x + dx + a, y + dy + b)) free = false;
      if (free) return obj(m, img, x + dx, y + dy, w, 1, line ? () => say(null, [line]) : null, label);
    }
  }

  function dress() {
    const season = S.season, m = MAPS.wild;
    if (!Craft.on) return;
    if (season === 'fall' || season === 'winter') return layout(season, m);
    if (!PLANS[season]) return;
    if (season === 'spring') {                      // round off the square pond
      rect(m, 15, 9, 6, 3, 'grass');
      ovalPond(m, { x: 15, y: 9, w: 6, h: 3 });
    }
    PLANS[season].forEach(item => place(m, season, item));
  }
  // a small open shelter among the blossom
  const pavilion = () => sprite('p-pavilion', 52, 48, g => {
    for (let i = 0; i < 14; i++) g.r(24 - i * 1.8 | 0, 4 + i, 4 + i * 3.6 | 0, 1, i % 3 ? '#d9628c' : '#f08cb0');
    g.r(24, 0, 4, 4, '#ffd23f').r(2, 18, 48, 3, '#8a3a54').r(8, 21, 3, 22, '#c98a4e').r(24, 21, 3, 18, '#a86c38').r(41, 21, 3, 22, '#c98a4e').r(4, 43, 44, 4, '#c9c0cc').r(11, 35, 30, 2, '#e0a868');
  });

  const before = applySeason;
  applySeason = function () { before(); dress(); };
  return {};
})();
