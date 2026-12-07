// All pixel art is painted on a grid, converted to SVG, then cached as an image.
// Images hold two art pixels per world pixel.
const Art = (() => {
  const OUT = '#2a1a24';
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const rgb = v => '#' + v.map(n => Math.round(n).toString(16).padStart(2, '0')).join('');
  // Mix a colour towards warm light (f > 0) or cool shadow (f < 0).
  function tint(c, f) {
    if (!c || c.length !== 7) return c;
    const to = f > 0 ? [255, 246, 220] : [36, 18, 52];
    return rgb(hex(c).map((v, i) => v + (to[i] - v) * Math.abs(f)));
  }
  const long = c => c.length === 4 ? '#' + [...c.slice(1)].map(x => x + x).join('') : c;

  class Grid {
    constructor(w, h) { this.w = w; this.h = h; this.d = Array(w * h).fill(null); }
    r(x, y, w, h, c) {
      if (c) c = long(c);
      for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
        if (i < 0 || j < 0 || i >= this.w || j >= this.h) continue;
        const k = j * this.w + i;
        if (c && c.length === 9) {
          // translucent paint blends with what is underneath
          const under = this.d[k], a = parseInt(c.slice(7), 16) / 255, top = hex(c);
          if (under) this.d[k] = rgb(hex(under).map((v, n) => v + (top[n] - v) * a));
        } else this.d[k] = c;
      }
      return this;
    }
    // rounded rectangle
    rr(x, y, w, h, rad, c) {
      for (let j = 0; j < h; j++) {
        const edge = Math.min(j, h - 1 - j), inset = edge < rad ? Math.round(rad - Math.sqrt(rad * rad - (rad - edge - .5) ** 2)) : 0;
        this.r(x + inset, y + j, w - inset * 2, 1, c);
      }
      return this;
    }
    oval(cx, cy, rx, ry, c) {
      for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++)
        if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.05) this.r(cx + x, cy + y, 1, 1, c);
      return this;
    }
    noise(x, y, w, h, c, n, seed) {
      const rnd = random(seed);
      for (let i = 0; i < n; i++) this.r(x + (rnd() * w | 0), y + (rnd() * h | 0), 1, 1, c);
      return this;
    }
    outline(c = OUT) {
      if (this.low) { this.wantOutline = true; return this; }
      const src = this.d.slice(), at = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && src[y * this.w + x];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
        if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.d[y * this.w + x] = c;
      return this;
    }
    flip() {
      const o = this.d.slice();
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.d[y * this.w + x] = o[y * this.w + this.w - 1 - x];
      return this;
    }
    // Scale2x: doubles the resolution while smoothing diagonal edges.
    double() {
      const n = new Grid(this.w * 2, this.h * 2);
      const at = (x, y) => this.d[Math.max(0, Math.min(this.h - 1, y)) * this.w + Math.max(0, Math.min(this.w - 1, x))];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const p = at(x, y), u = at(x, y - 1), d = at(x, y + 1), l = at(x - 1, y), r = at(x + 1, y);
        [l === u && l !== d && u !== r ? u : p, u === r && u !== l && r !== d ? r : p,
          d === l && d !== r && l !== u ? l : p, r === d && r !== u && d !== l ? d : p]
          .forEach((c, i) => n.d[(y * 2 + (i >> 1)) * n.w + x * 2 + (i & 1)] = c);
      }
      return n;
    }
    // light from above: highlight top rims, shade undersides
    volume() {
      const o = this.d.slice(), at = (x, y) => y >= 0 && y < this.h ? o[y * this.w + x] : null;
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const c = at(x, y); if (!c) continue;
        const f = at(x, y - 1) !== c ? .22 : at(x, y + 1) !== c ? -.24 : at(x, y + 2) !== c ? -.12 : 0;
        if (f) this.d[y * this.w + x] = tint(c, f);
      }
      return this;
    }
    svg() {
      let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" shape-rendering="crispEdges">`;
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w;) {
        const c = this.d[y * this.w + x];
        let n = 1;
        while (x + n < this.w && this.d[y * this.w + x + n] === c) n++;
        if (c) out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`;
        x += n;
      }
      return out + '</svg>';
    }
  }
  function random(seed) {
    let s = (seed * 7919 + 13) % 2147483647;
    const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 6; i++) next();
    return next;
  }
  // Reduce a painting to one colour per world pixel, with soft coloured outlines.
  function chunky(src) {
    const w = src.w / 2, h = src.h / 2, low = new Grid(w, h), out = new Grid(src.w, src.h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = [0, 1, src.w, src.w + 1].map(o => src.d[y * 2 * src.w + x * 2 + o]).filter(Boolean);
      if (px.length < 2) continue;
      const fill = px.filter(c => c !== OUT), list = fill.length > 1 ? fill : px;
      low.d[y * w + x] = list.sort((a, b) => list.filter(c => c === b).length - list.filter(c => c === a).length)[0];
    }
    const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h ? low.d[y * w + x] : null;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let c = at(x, y);
      if (c === OUT) {
        const near = [at(x, y + 1), at(x - 1, y), at(x + 1, y), at(x, y - 1)].find(n => n && n !== OUT);
        if (near) c = tint(near, -.5);
      }
      if (c) out.r(x * 2, y * 2, 2, 2, c);
    }
    return out;
  }
  const url = g => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(g.svg());
  const cache = {};
  // `native` paintings use art pixels directly; others are upscaled and shaded.
  function make(key, w, h, paint, native) {
    if (cache[key]) return cache[key];
    let g;
    if (native) { g = new Grid(w * 2, h * 2); paint(g); if (native !== 'sprite') g = chunky(g); }
    else {
      const low = new Grid(w, h); low.low = true; paint(low);
      g = low.double().volume(); if (low.wantOutline) g.outline();
    }
    return (cache[key] = bitmap(g));
  }
  // One canvas pixel per world pixel, so the game can copy it without any scaling.
  function bitmap(g) {
    const c = document.createElement('canvas'); c.width = g.w / 2; c.height = g.h / 2;
    const ctx = c.getContext('2d');
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const colour = g.d[y * 2 * g.w + x * 2];
      if (colour) { ctx.fillStyle = colour; ctx.fillRect(x, y, 1, 1); }
    }
    let svg;
    Object.defineProperty(c, 'src', { get: () => svg || (svg = url(g)) });
    return c;
  }

  // ---------- tiles (32 x 32 art pixels) ----------
  function speck(n, seed, paint) { const r = random(seed); for (let i = 0; i < n; i++) paint(r() * 29 | 0, r() * 28 | 0, r()); }
  const grass = g => {
    g.r(0, 0, 32, 32, '#44b52a');
    const dot = (x, y, c) => g.r((x % 16) * 2, (y % 16) * 2, 2, 2, c);
    speck(46, 3, (x, y) => dot(x, y, '#3ca524'));
    speck(34, 5, (x, y) => dot(x, y, '#55c632'));
    speck(7, 11, (x, y) => { dot(x, y, '#2f8f22'); dot(x + 2, y, '#2f8f22'); dot(x + 1, y + 1, '#2f8f22'); dot(x, y - 1, '#78dc44'); });
  };
  const pebbles = (base, dark, light, n, seed) => g => {
    g.r(0, 0, 32, 32, base);
    speck(36, seed, (x, y, v) => g.r(x, y, v > .5 ? 2 : 1, 1, v > .5 ? light : dark));
    speck(n, seed + 4, (x, y, v) => g.rr(x, y, 3 + (v * 3 | 0), 3, 1, dark).r(x, y, 3, 1, light));
  };
  const furrows = (base, dark, light) => g => {
    g.r(0, 0, 32, 32, base);
    [3, 13, 23].forEach(y => g.r(1, y, 30, 2, light).r(1, y + 4, 30, 3, dark).r(1, y + 7, 30, 1, light));
    speck(28, 9, (x, y, v) => g.r(x, y, 2, 1, v > .5 ? dark : light));
  };
  const tiles = {
    grass,
    grass2: g => { grass(g); [[7, 8, '#ffffff'], [22, 19, '#ffd84a']].forEach(([x, y, c]) => g.r(x + 1, y + 4, 1, 4, '#3f8a2e').r(x, y, 3, 5, c).r(x - 1, y + 1, 5, 3, c).r(x + 1, y + 2, 1, 1, '#e8871e')); },
    path: pebbles('#dcb274', '#c29457', '#eecb93', 4, 21),
    soil: furrows('#a06a3e', '#6f4527', '#bc8452'),
    wet: furrows('#664330', '#432a1d', '#7d563d'),
    water: g => {
      g.r(0, 0, 32, 32, '#3f93d4').r(0, 8, 32, 8, '#3d8fd0').r(0, 24, 32, 8, '#4297d8');
      [[3, 5], [19, 13], [8, 22], [21, 28]].forEach(([x, y]) => g.r(x, y, 7, 1, '#9bd6f6').r(x + 2, y - 1, 3, 1, '#9bd6f6').r(x + 1, y + 1, 8, 1, '#2f78b8'));
    },
    sand: pebbles('#f1d99c', '#ddbd7c', '#fcebbd', 2, 41),
    floor: g => [0, 8, 16, 24].forEach((y, i) => {
      const x = (i * 13 + 5) % 28;
      g.r(0, y, 32, 8, i % 2 ? '#b97a46' : '#c4854e').r(0, y, 32, 1, '#d99c63').r(0, y + 7, 32, 1, '#7f4c2a');
      g.r(x, y, 1, 8, '#7f4c2a').r(x + 2, y + 3, 1, 1, '#5a341c').r((x + 9) % 24, y + 3, 7, 1, '#a76a3b').r((x + 17) % 24, y + 5, 5, 1, '#a76a3b');
    }),
    wall: g => {
      g.r(0, 0, 32, 32, '#efd3ab');
      for (let x = 2; x < 32; x += 8) g.r(x, 0, 3, 24, '#e6c597').r(x + 1, 0, 1, 24, '#dfba8a');
      g.r(0, 24, 32, 8, '#8c5530').r(0, 24, 32, 2, '#b4764a').r(0, 30, 32, 2, '#5f361e');
    },
    rock: g => {
      g.r(0, 0, 32, 32, '#51425a');
      [[1, 2, 15, 12], [17, 0, 14, 10], [4, 16, 12, 14], [18, 12, 13, 18]].forEach(([x, y, w, h]) => g.rr(x, y, w, h, 5, '#675573').r(x + 3, y + 1, w - 7, 2, '#806b8c').r(x + 3, y + h - 2, w - 6, 2, '#3f3248'));
    },
    cave: pebbles('#33283c', '#2a2033', '#453750', 3, 61),
    dark: g => g.r(0, 0, 32, 32, '#120c18'),
    rail: g => {
      pebbles('#9d9082', '#837567', '#b6a899', 6, 71)(g);
      [2, 13, 24].forEach(x => g.r(x, 3, 6, 26, '#765033').r(x, 3, 2, 26, '#946a48'));
      [7, 22].forEach(y => g.r(0, y, 32, 3, '#c9cbd4').r(0, y, 32, 1, '#f2f4fa').r(0, y + 3, 32, 1, '#4f4a55'));
    },
  };
  const tile = n => make('t-' + n, 16, 16, tiles[n], true);

  // ---------- buildings and trees ----------
  function house(key, w, wall, roof, sign) {
    return make('h-' + key, w, 64, g => {
      const W = w * 2, door = (W >> 1) - 14;
      g.r(W - 30, 4, 12, 28, '#9a5a48').r(W - 32, 2, 16, 5, '#6d3d34');
      g.r(6, 50, W - 12, 76, wall);
      for (let y = 58; y < 118; y += 8) g.r(6, y, W - 12, 1, tint(wall, -.18)).r(6, y + 1, W - 12, 1, tint(wall, .2));
      g.r(6, 50, 5, 76, tint(wall, -.28)).r(W - 11, 50, 5, 76, tint(wall, -.28)).r(6, 59, W - 12, 4, '#00000033');
      g.r(4, 118, W - 8, 9, '#8d8494');
      for (let x = 6; x < W - 16; x += 14) g.r(x, 119, 12, 3, '#aaa2b2').r(x + 6, 123, 8, 3, '#aaa2b2');
      for (let row = 0; row < 7; row++) {
        const y = 6 + row * 7, inset = Math.max(1, 22 - row * 4);
        g.r(inset, y, W - inset * 2, 7, row % 2 ? roof : tint(roof, .08));
        for (let x = inset + (row % 2 ? 2 : 7); x < W - inset - 8; x += 10) g.r(x, y, 1, 6, tint(roof, -.3)).r(x + 2, y + 1, 5, 1, tint(roof, .28));
        g.r(inset, y + 6, W - inset * 2, 1, tint(roof, -.38));
      }
      g.r(1, 55, W - 2, 4, tint(roof, -.45)).r(24, 4, W - 48, 3, tint(roof, .3));
      g.rr(door - 3, 78, 34, 48, 12, '#5e3219').rr(door, 82, 28, 44, 10, '#9a5c32').r(door + 8, 86, 1, 40, '#6f3d1f').r(door + 19, 86, 1, 40, '#6f3d1f')
        .rr(door + 8, 88, 12, 10, 4, '#bfe9ff').r(door + 13, 88, 1, 10, '#6f3d1f').rr(door + 21, 104, 4, 4, 2, '#ffd75e').r(door - 6, 124, 40, 4, '#c4bccb');
      [18, W - 42].forEach(x => {
        g.r(x - 6, 70, 5, 28, tint(roof, -.1)).r(x + 25, 70, 5, 28, tint(roof, -.1));
        g.r(x, 69, 24, 30, '#6b3a1e').r(x + 3, 72, 18, 24, '#a8e2ff').r(x + 3, 72, 18, 6, '#d6f2ff').r(x + 11, 72, 2, 24, '#6b3a1e').r(x + 3, 83, 18, 2, '#6b3a1e').r(x + 5, 86, 4, 7, '#ffffff66');
        g.r(x - 2, 98, 28, 7, '#8a4f2a').r(x - 2, 98, 28, 2, '#b4764a');
        for (let i = 0; i < 5; i++) g.rr(x + i * 5, 93, 5, 6, 2, ['#ff6f9c', '#ffd84a', '#c79bff'][i % 3]);
      });
      if (sign) {
        g.rr(door - 12, 60, 52, 16, 3, '#6b3a1e').rr(door - 10, 62, 48, 12, 2, '#f8dea8');
        g.r(door - 6, 67, 40, 2, sign);
      }
      g.outline();
    }, true);
  }
  function tree(g) {
    g.r(25, 52, 14, 32, '#7e4d2b').r(27, 54, 4, 30, '#a06a40').r(35, 56, 3, 26, '#5e361e').rr(19, 80, 26, 7, 3, '#6d4125').r(31, 62, 2, 6, '#4f2c18');
    const clumps = (list, c) => list.forEach(([x, y, r]) => g.oval(x, y, r, r - 2, c));
    clumps([[30, 38, 25], [18, 44, 16], [46, 44, 16], [32, 24, 21]], '#2c7440');
    clumps([[22, 34, 16], [42, 34, 16], [31, 20, 16], [32, 43, 16]], '#3c9448');
    clumps([[22, 26, 12], [36, 16, 11], [43, 32, 9], [20, 43, 8]], '#52b04e');
    clumps([[22, 21, 6], [34, 11, 5], [43, 27, 4]], '#7acb5c');
    const rnd = random(77);
    for (let i = 0; i < 130; i++) {
      const x = 8 + rnd() * 48 | 0, y = 6 + rnd() * 48 | 0, light = rnd() > .45;
      if (g.d[y * 64 + x]) g.r(x, y, 2, 1, light ? '#92d86a' : '#2f7a3e').r(x, y + 1, 1, 1, '#2c6e3a');
    }
    [[18, 30], [44, 22], [38, 44], [26, 50], [50, 40]].forEach(([x, y]) => g.rr(x, y, 4, 4, 2, '#ff9cc2').r(x + 1, y, 1, 1, '#ffffff'));
    g.outline();
  }

  function blossom(g) {
    g.r(27, 52, 11, 32, '#b8641e').r(29, 52, 3, 32, '#e08c34').r(20, 62, 8, 4, '#b8641e').r(37, 58, 8, 4, '#8a4614').rr(20, 80, 25, 7, 3, '#8a4614');
    [[32, 34, 28], [16, 40, 16], [48, 40, 16], [32, 18, 18]].forEach(([x, y, r]) => g.oval(x, y, r, r - 4, '#a85cc0'));
    const rnd = random(31);
    for (let i = 0; i < 150; i++) {
      const x = 4 + rnd() * 52 | 0, y = 2 + rnd() * 52 | 0;
      if (g.d[y * 64 + x]) g.r(x, y + 2, 6, 2, '#c878d8').r(x, y, 4, 2, y < 26 ? '#ffd8ff' : '#eca4f0');
    }
    g.outline();
  }
  function pine(g) {
    g.r(28, 72, 9, 14, '#8a4a1c').r(30, 72, 3, 14, '#b8702c');
    for (let t = 0; t < 5; t++) for (let i = 0; i < 20; i++) {
      const y = 2 + t * 13 + i, half = 3 + Math.round(i * (.7 + t * .13));
      g.r(32 - half, y, half * 2, 1, i > 15 ? '#0f5a3c' : '#178048').r(32 - half, y, half >> 1, 1, i > 13 ? '#178048' : '#2cb45a');
      if (i % 6 === 3) for (let x = 32 - half; x < 32 + half; x += 8) g.r(x, y, 3, 2, '#2cb45a');
    }
    g.outline();
  }
  const prop = n => n === 'blossom' ? make('o-blossom', 32, 44, blossom, true) : n === 'pine' ? make('o-pine', 32, 44, pine, true) : make('o-tree', 32, 44, tree, true);

  return { Grid, tint, url, make, tile, house, prop, ready: () => Promise.resolve() };
})();
