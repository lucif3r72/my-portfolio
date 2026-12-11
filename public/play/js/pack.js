// Replaces the code-drawn art with the Farm RPG asset pack wherever it has a match.
const Pack = (() => {
  const img = {};
  const ready = Promise.all(Object.entries(PACK_DATA).map(([name, data]) => {
    img[name] = new Image(); img[name].src = data;
    return img[name].decode();
  }));
  const cache = {};
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  const withSrc = (c, view = c) => { let url; Object.defineProperty(c, 'src', { get: () => url || (url = view.toDataURL()) }); return c; };
  const once = (key, make) => cache[key] || (cache[key] = make());
  // a rectangle cut from one sheet, optionally recoloured
  const cut = (sheet, x, y, w, h, change) => once(`${sheet}-${x}-${y}-${w}-${h}-${change?.name || ''}`, () => {
    const [c, g] = canvas(w, h);
    g.drawImage(img[sheet], x, y, w, h, 0, 0, w, h);
    if (change) {
      const data = g.getImageData(0, 0, w, h), d = data.data;
      for (let i = 0; i < d.length; i += 4) { const to = change(d[i], d[i + 1], d[i + 2]); if (to) [d[i], d[i + 1], d[i + 2]] = to; }
      g.putImageData(data, 0, 0);
    }
    return withSrc(c);
  });

  // ---------- characters: swap the pack's colours for the chosen ones ----------
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const norm = l => ({ eyes: '#4a6a9a', style: 'short', hat: 'none', ...l,
    glasses: l.glasses === true ? 'square' : l.glasses || 'none', beard: l.beard === true ? 'full' : l.beard || 'none' });
  function palette(L) {
    const t = Art.tint, hair = L.hair, dark = rgb(hair).every(v => v < 48), base = dark ? '#2f2f2f' : hair;
    return {
      '0e0e0e': t(base, -.6), '141414': t(base, -.45), '1d1d1d': t(base, -.25), '2f2f2f': base, '4e4e4e': t(base, .16), '7b7b7b': t(base, .34),
      ffc68b: L.skin, ffd59a: t(L.skin, .2), fa9669: t(L.skin, -.1), ef7b55: t(L.skin, -.22),
      '2eafc7': L.shirt, '286ed0': t(L.shirt, -.22),
      '1a3473': L.pants, '1f1f38': t(L.pants, -.4), '0e0e1d': t(L.pants, -.55),
      '8a9db8': t(L.eyes, .25),
    };
  }
  function recolour(g, w, h, L, bareFrom = 999) {
    const map = palette(L), data = g.getImageData(0, 0, w, h), d = data.data;
    const bare = { '1a3473': Art.tint(L.skin, -.05), '1f1f38': Art.tint(L.skin, -.15), '0e0e1d': Art.tint(L.skin, -.25) };
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const key = ((1 << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]).toString(16).slice(1);
      const to = (i >> 2) / w >= bareFrom && L.outfit === 'shorts' && bare[key] || map[key];
      if (to) [d[i], d[i + 1], d[i + 2]] = rgb(to);
    }
    g.putImageData(data, 0, 0);
  }
  // ---------- extras the pack does not include ----------
  // Shapes are listed row by row: [y, x1, x2, x3, x4...] gives spans x1..x2, x3..x4 (inclusive).
  function spans(g, rows, colour, dy = 0) {
    g.fillStyle = colour;
    rows.forEach(([y, ...xs]) => { for (let i = 0; i < xs.length; i += 2) g.fillRect(xs[i], y + dy, xs[i + 1] - xs[i] + 1, 1); });
  }
  const behind = (g, fn) => { g.globalCompositeOperation = 'destination-over'; fn(); g.globalCompositeOperation = 'source-over'; };
  // a rounded lock of hair with a darker rim
  function blob(g, cx, cy, rx, ry, fill, edge) {
    for (let y = -ry; y <= ry; y++) {
      const half = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2));
      if (Math.abs(y) === ry || half < 2) { g.fillStyle = edge; g.fillRect(cx - half, cy + y, half * 2 + 1, 1); continue; }
      g.fillStyle = fill; g.fillRect(cx - half + 1, cy + y, half * 2 - 1, 1);
      g.fillStyle = edge; g.fillRect(cx - half, cy + y, 1, 1); g.fillRect(cx + half, cy + y, 1, 1);
    }
  }
  const tones = L => { const hair = rgb(L.hair).every(v => v < 48) ? '#2f2f2f' : L.hair; return { hair, edge: Art.tint(hair, -.6), light: Art.tint(hair, .2) }; };
  const HATS = { cap: ['#d9483b', '#8f2824'], beanie: ['#3f8794', '#2c5f6c'], topi: ['#f6f2e8', '#b9b2a4'] };
  const FRAME = '#33202e';

  // Walking sprites are tiny, so details are only a pixel or two.
  function dress(g, L, dir, top) {
    const dy = top - 6, side = dir === 'right', back = dir === 'up', { hair, edge } = tones(L);
    const put = (rows, c) => spans(g, rows, c, dy);
    if (L.style === 'long' || L.style === 'bob') {
      const end = L.style === 'long' ? 20 : 16;
      behind(g, () => {
        for (let y = 11; y <= end; y++) {
          const taper = y > end - 2 ? y - (end - 2) : 0;
          if (side) { put([[y, 11 + taper, 14]], hair); put([[y, 10 + taper, 10 + taper]], edge); }
          else { put([[y, 11 + taper, 21 - taper]], hair); put([[y, 10 + taper, 10 + taper, 22 - taper, 22 - taper]], edge); }
        }
      });
      if (back) for (let y = 14; y <= end; y++) put([[y, 12, 20]], hair);
    }
    if (L.style === 'bun') { blob(g, 16, 5 + dy, 3, 2, hair, edge); }
    if (L.style === 'pony') blob(g, side ? 10 : 22, 14 + dy, 2, 4, hair, edge);
    if (L.style === 'spiky') { (side ? [[14, 2], [18, 3]] : [[13, 3], [16, 1], [19, 3]]).forEach(([x, top]) => { for (let y = top; y <= 4; y++) put([[y, x - ((y - top) >> 1), x + ((y - top) >> 1)]], hair); }); put([[5, 12, 20]], hair); }
    if (L.style === 'curly') { [[12, 5], [16, 4], [20, 5], [10, 9], [22, 9]].forEach(([x, y]) => { if (!(side && x === 22) && !(side && x === 20)) blob(g, x, y + dy, 2, 2, hair, edge); }); put([[4, 16, 16], [4, 12, 12]], Art.tint(hair, .3)); }
    if (L.style === 'afro') { behind(g, () => blob(g, 16, 8 + dy, 8, 7, hair, edge)); blob(g, 16, 4 + dy, 6, 2, hair, edge); }
    if (L.style === 'quiff') { put(side ? [[3, 16, 21], [4, 14, 21], [5, 13, 20]] : [[3, 14, 20], [4, 12, 21], [5, 12, 20]], hair); put([[3, 16, 18]], Art.tint(hair, .3)); }
    if (L.style === 'twin') [side ? [9] : [8, 24]][0].forEach(x => { blob(g, x, 15 + dy, 2, 5, hair, edge); });
    if (L.style === 'braid') {
      const bx = back ? [15, 16, 17] : side ? [9, 10] : [11, 12];
      for (let y = 12; y <= 22; y++) put([[y, bx[0], bx[bx.length - 1]]], y % 3 === 0 ? Art.tint(hair, .25) : hair);
      put([[23, bx[0], bx[bx.length - 1]]], '#d9483b');
    }

    if (!back) {
      if (L.beard === 'full') put(side ? [[15, 15, 19], [16, 16, 18]] : [[14, 13, 13, 19, 19], [15, 14, 18], [16, 15, 17]], hair);
      if (L.beard === 'goatee') put(side ? [[15, 18, 19]] : [[15, 15, 17]], hair);
      if (L.beard === 'stubble') put(side ? [[15, 16, 16, 18, 18]] : [[15, 14, 14, 16, 16, 18, 18]], edge);
      if (L.beard === 'mustache') put(side ? [[15, 18, 20]] : [[15, 14, 18]], hair);
      if (L.glasses === 'shades') put(side ? [[13, 16, 20]] : [[13, 13, 15, 17, 19], [14, 14, 14, 18, 18]], '#1a1024');
      else if (L.glasses !== 'none') put(side ? [[13, 15, 15, 20, 20], [15, 17, 18]] : [[13, 12, 12, 16, 16, 20, 20], [15, 14, 14, 18, 18]], FRAME);
    }
    if (HATS[L.hat]) {
      const [c, d] = HATS[L.hat];
      if (L.hat === 'topi') { put([[5, 13, 19], [6, 12, 20], [7, 12, 20]], c); put([[8, 11, 21]], d); }
      else {
        put([[5, 13, 19], [6, 12, 20], [7, 11, 21], [8, 11, 21]], c); put([[9, 11, 21]], d);
        if (L.hat === 'cap' && !back) put([[10, side ? 18 : 12, side ? 24 : 20]], d);
      }
    }
    if (L.hat === 'phones') {
      put([[6, 13, 19]], '#2a2a38');
      (side ? [14] : [10, 21]).forEach(x => { put([[11, x, x + 1], [14, x, x + 1]], '#241424'); put([[12, x, x + 1], [13, x, x + 1]], '#9a85ff'); });
    }
    // clothing details that tell villagers apart
    if (L.outfit === 'skirt') { put([[21, 13, 19], [22, 12, 20]], L.pants); put([[23, 12, 20]], Art.tint(L.pants, -.3)); }
    if (L.outfit === 'apron' && !back) put([[18, 15, 17], [19, 14, 18], [20, 14, 18], [21, 14, 18], [22, 15, 17]], '#f4efe2');
    if (L.outfit === 'scarf') put(back ? [[17, 13, 19]] : side ? [[17, 14, 18], [18, 17, 18], [19, 18, 18]] : [[17, 13, 19], [18, 17, 18], [19, 18, 19], [20, 18, 19]], '#ffcf4a');
    if (L.outfit === 'hoodie') put([[16, 13, 13, 19, 19], [17, 13, 14, 18, 19]], Art.tint(L.shirt, -.3));
    const sh = L.shirt, dk = Art.tint(sh, -.3), lt = Art.tint(sh, .25);
    if (L.outfit === 'kurta') {
      put([[22, 13, 19], [23, 13, 19], [24, 13, 19]], sh); put([[25, 13, 19]], dk);
      if (!back) { put([[16, 15, 17]], '#f4efe2'); put([[17, 16, 16], [18, 16, 16], [19, 16, 16], [20, 16, 16], [21, 16, 16]], dk); }
    }
    if (L.outfit === 'jacket') {
      if (!back) { put([[17, 13, 14, 18, 19], [18, 13, 14, 18, 19], [19, 13, 14, 18, 19], [20, 13, 14, 18, 19], [21, 13, 14, 18, 19], [22, 13, 14, 18, 19]], dk); put([[17, 15, 17], [18, 15, 17], [19, 15, 17], [20, 15, 17], [21, 15, 17], [22, 15, 17]], '#f1ead8'); }
      put([[16, 13, 19]], dk);
    }
    if (L.outfit === 'blazer') {
      put([[16, 13, 19]], dk);
      if (!back) { put([[17, 15, 17], [18, 16, 16]], '#f6f3ea'); put([[19, 16, 16], [20, 16, 16], [21, 16, 16]], '#c43a3a'); put([[17, 14, 14, 18, 18], [18, 14, 15, 17, 18], [19, 14, 15, 17, 18]], dk); }
    }
    if (L.outfit === 'sweater') { put([[16, 13, 19]], lt); put([[19, 13, 19]], lt); put([[22, 13, 19]], dk); if (!back) put([[17, 14, 14, 18, 18]], lt); }
    if (L.outfit === 'shorts') {
      put([[16, 13, 19]], lt); put([[17, 13, 13, 19, 19]], lt);
    }
  }

  // 32x32 frames: rows are down, up, right. Left is the mirror image of right.
  // Make a small figure read against busy ground: lift the near-black tones,
  // enrich the colours, light the top edges and ring the whole shape in ink.
  function standOut(g) {
    const image = g.getImageData(0, 0, 32, 32), d = image.data, solid = (x, y) => x >= 0 && y >= 0 && x < 32 && y < 32 && d[(y * 32 + x) * 4 + 3] > 200;
    const ink = [];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) ink.push((y * 32 + x) * 4);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      if (!solid(x, y)) continue;
      const i = (y * 32 + x) * 4, grey = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11;
      const lift = Math.max(0, 90 - grey) * .42, rim = solid(x, y - 1) ? 0 : 26;
      [0, 1, 2].forEach(k => { d[i + k] = Math.max(0, Math.min(255, grey + (d[i + k] - grey) * 1.22 + lift * [1, .82, 1.05][k] + 6 + rim)); });
    }
    ink.forEach(i => { d[i] = 34; d[i + 1] = 14; d[i + 2] = 28; d[i + 3] = 255; });
    g.putImageData(image, 0, 0);
  }

  function person(key, raw, dir, f, moving) {
    const L = norm(raw), frames = moving ? 6 : 4, n = ((f | 0) % frames + frames) % frames;
    return once(`p-${JSON.stringify(L)}-${dir}-${n}-${!!moving}`, () => {
      const [c, g] = canvas(32, 32), row = dir === 'down' ? 0 : dir === 'up' ? 1 : 2;
      g.drawImage(img[moving ? 'walk' : 'idle'], n * 32, row * 32, 32, 32, 0, 0, 32, 32);
      const alpha = g.getImageData(0, 0, 32, 32).data;
      let top = 0; while (top < 31 && ![...Array(32).keys()].some(x => alpha[(top * 32 + x) * 4 + 3] === 255)) top++;
      recolour(g, 32, 32, L, top + 18);
      dress(g, L, row === 2 ? 'right' : dir, top);
      standOut(g);
      let out = c;
      if (dir === 'left') { const [m, mg] = canvas(32, 32); mg.translate(32, 0); mg.scale(-1, 1); mg.drawImage(c, 0, 0); out = m; }
      const [crop, cg] = canvas(20, 24); cg.drawImage(out, 6, 3, 20, 24, 0, 0, 20, 24);
      return withSrc(out, crop);
    });
  }

  // Portrait landmarks: eyes sit at x20-25 and x31-38 (y32-38), mouth at y42, chin at y46.
  function portrait(key, raw) {
    const L = norm(raw);
    return once('face-' + JSON.stringify(L), () => {
      const [c, g] = canvas(64, 64), { hair, edge, light } = tones(L);
      g.drawImage(img.face, 0, 0);
      recolour(g, 64, 64, L);
      const put = (rows, col) => spans(g, rows, col);

      if (L.style === 'long' || L.style === 'bob') {
        const end = L.style === 'long' ? 58 : 46;
        behind(g, () => {
          for (let y = 24; y <= end; y++) {
            const round = Math.max(0, y - (end - 6)), x1 = 14 + round, x2 = 50 - round;
            put([[y, x1, x1, x2, x2]], edge); put([[y, x1 + 1, x2 - 1]], y % 9 === 0 ? light : hair);
          }
        });
        // locks that fall in front of the shoulders and cover the ear
        for (let y = 32; y <= end - 4; y++) {
          const thin = y > end - 10 ? 1 : 0;
          put([[y, 16 + thin, 18, 42, 47 - thin]], hair); put([[y, 15 + thin, 15 + thin, 48 - thin, 48 - thin]], edge);
        }
      }
      if (L.style === 'bun') { behind(g, () => blob(g, 32, 12, 9, 8, hair, edge)); put([[8, 28, 33], [9, 27, 29]], light); }
      if (L.style === 'pony') behind(g, () => blob(g, 50, 40, 7, 15, hair, edge));
      if (L.style === 'spiky') {
        [[21, 9], [27, 5], [32, 2], [37, 5], [43, 9]].forEach(([x, top]) => { for (let y = top; y <= 14; y++) { const half = Math.round((y - top) * 4 / (14 - top + 1)); put([[y, x - half - 1, x - half - 1, x + half + 1, x + half + 1]], edge); put([[y, x - half, x + half]], hair); } });
      }
      if (L.style === 'curly') {
        behind(g, () => [[17, 19], [23, 12], [32, 9], [41, 12], [47, 19], [14, 30], [50, 30]].forEach(([x, y]) => blob(g, x, y, 6, 6, hair, edge)));
        [[24, 13], [32, 10], [40, 13]].forEach(([x, y]) => blob(g, x, y, 5, 4, hair, edge)); put([[10, 29, 31], [13, 21, 22], [13, 41, 42]], light);
      }
      if (L.style === 'afro') { behind(g, () => blob(g, 32, 26, 23, 20, hair, edge)); blob(g, 32, 10, 15, 6, hair, edge); put([[8, 24, 28], [9, 22, 24]], light); }
      if (L.style === 'quiff') { blob(g, 36, 9, 12, 5, hair, edge); blob(g, 26, 12, 9, 4, hair, edge); put([[6, 33, 40]], light); }
      if (L.style === 'braid') behind(g, () => { for (let y = 34; y <= 60; y++) { put([[y, 45, 51]], y % 6 < 3 ? hair : light); put([[y, 44, 44, 52, 52]], edge); } put([[61, 44, 52]], '#d9483b'); });
      if (L.style === 'twin') behind(g, () => { [10, 54].forEach(x => { blob(g, x, 44, 6, 14, hair, edge); put([[30, x - 5, x + 5]], '#d9483b'); }); });

      // softer features: lashes, lips and a touch of blush
      if (L.gender === 'female') {
        put([[31, 19, 19, 39, 39], [32, 18, 19, 38, 40]], FRAME);
        put([[43, 27, 31], [44, 28, 30]], '#d9506a');
        put([[39, 22, 24, 36, 38]], '#e8707088');
      }

      // beard follows the jaw and leaves the mouth clear
      if (L.beard === 'full') {
        put([[39, 20, 20, 40, 40], [40, 20, 21, 26, 32, 39, 40], [41, 21, 23, 25, 25, 33, 33, 37, 39], [42, 21, 25, 33, 38], [43, 22, 26, 32, 38], [44, 23, 37], [45, 25, 35]], hair);
        put([[46, 27, 33]], edge); put([[44, 27, 28, 33, 34], [43, 23, 23, 36, 36]], light);
      }
      if (L.beard === 'goatee') { put([[40, 26, 32], [44, 27, 32], [45, 28, 31]], hair); put([[46, 29, 30]], edge); }
      if (L.beard === 'mustache') { put([[39, 27, 31], [40, 25, 33]], hair); put([[41, 24, 25, 33, 34]], edge); }
      if (L.beard === 'stubble') for (let y = 41; y <= 45; y++) for (let x = 22 + (y & 1); x <= 38; x += 2) if (y > 43 || x < 25 || x > 33) put([[y, x, x]], edge + '99');

      if (L.glasses === 'shades') {
        put([[31, 19, 26, 31, 39], [32, 18, 26, 30, 39], [33, 18, 39], [34, 18, 26, 30, 39], [35, 18, 26, 30, 39], [36, 18, 26, 30, 39], [37, 19, 25, 31, 38], [38, 20, 24, 32, 37], [33, 40, 42]], '#1a1024');
        put([[33, 20, 22, 32, 34]], '#8a8ab8');
      } else if (L.glasses !== 'none') {
        const square = L.glasses === 'square';
        [[18, 26], [30, 40]].forEach(([a, b]) => {
          const inset = square ? 0 : 2;
          put([[31, a + inset, b - inset], [39, a + inset, b - inset]], FRAME);
          for (let y = 32; y <= 38; y++) put([[y, a, a, b, b]], FRAME);
          if (!square) put([[32, a + 1, a + 1, b - 1, b - 1], [38, a + 1, a + 1, b - 1, b - 1]], FRAME);
          put([[33, a + 2, a + 2], [32, a + 3, a + 3]], '#ffffff');
        });
        put([[34, 27, 29], [33, 41, 43]], FRAME);
      }

      if (HATS[L.hat]) {
        const [col, d] = HATS[L.hat], low = L.hat === 'topi' ? 22 : 27, from = L.hat === 'topi' ? 8 : 11;
        for (let y = from; y <= low; y++) {
          const lift = (low - y) / (low - from + 1), half = Math.round((L.hat === 'topi' ? 15 : 18) * Math.sqrt(1 - lift * lift));
          put([[y, 31 - half, 31 + half]], y > low - 3 ? d : col);
          put([[y, 30 - half, 30 - half, 32 + half, 32 + half]], FRAME);
        }
        put([[from - 1, 26, 36]], FRAME);
        if (L.hat !== 'topi') put([[from + 3, 23, 29], [from + 4, 21, 25]], Art.tint(col, .3));
        if (L.hat === 'cap') put([[28, 13, 40], [29, 15, 36]], d);
      }
      if (L.hat === 'phones') {
        for (let x = 18; x <= 45; x++) { const y = 10 + Math.round((x - 31) ** 2 / 24); put([[y, x, x], [y + 1, x, x]], '#2a2a38'); }
        [14, 47].forEach(x => { blob(g, x, 36, 5, 9, '#7b61ff', '#241424'); put([[33, x - 1, x + 1], [34, x - 1, x]], '#c0b0ff'); });
      }
      if (L.outfit === 'apron') put([[54, 27, 35], ...[55, 56, 57, 58, 59, 60, 61, 62, 63].map(y => [y, 25, 37])], '#f4efe2');
      if (L.outfit === 'scarf') { put([[47, 25, 36], [48, 24, 37], [49, 25, 36]], '#ffcf4a'); for (let y = 50; y < 64; y++) put([[y, 34 + ((y - 50) >> 2), 38 + ((y - 50) >> 2)]], '#ffcf4a'); }
      if (L.outfit === 'hoodie') put([[47, 22, 25, 36, 39], [48, 21, 26, 35, 40], [49, 21, 27, 34, 40], [50, 22, 26, 35, 39]], Art.tint(L.shirt, -.3));
      // collars and fronts that tell the outfits apart
      const sh = L.shirt, dk = Art.tint(sh, -.3), lt = Art.tint(sh, .25);
      if (L.outfit === 'kurta') { put([[48, 25, 38], [49, 26, 37]], '#f4efe2'); for (let y = 50; y < 64; y++) put([[y, 31, 32]], dk); }
      if (L.outfit === 'jacket') { for (let y = 48; y < 64; y++) { put([[y, 20, 24, 40, 44]], dk); put([[y, 27, 37]], '#f1ead8'); } }
      if (L.outfit === 'blazer') { for (let y = 48; y < 64; y++) { const w = 6 - Math.min(5, (y - 48) >> 1); put([[y, 20, 25, 39, 44]], dk); put([[y, 32 - w, 32 + w]], '#f6f3ea'); } for (let y = 52; y < 64; y++) put([[y, 31, 33]], '#c43a3a'); }
      if (L.outfit === 'sweater') { put([[47, 24, 39], [48, 23, 40], [49, 24, 39]], lt); for (let x = 24; x < 40; x += 3) put([[48, x, x]], dk); put([[56, 18, 46]], lt); put([[60, 16, 48]], dk); }
      return c.toDataURL();
    });
  }

  // ---------- world ----------
  // Grass over bare ground: pick the edge tile from which neighbours are also grass.
  function grassTile(up, right, down, left) {
    if (up && right && down && left) return cut('grass', 144, 32, 16, 16);
    const col = left && right ? 2 : right ? 1 : left ? 3 : 0, row = up && down ? 1 : down ? 0 : up ? 2 : 3;
    return cut('grass', col * 16, row * 16, 16, 16);
  }
  const speckled = (name, base, dots) => once('t-' + name, () => {
    const [c, g] = canvas(16, 16);
    g.fillStyle = base; g.fillRect(0, 0, 16, 16);
    dots.forEach(([x, y, w, colour]) => { g.fillStyle = colour; g.fillRect(x, y, w, 1); });
    return c;
  });
  const hue = (to) => {
    const f = (r, g, b) => (r > 90 && r > b * 1.7 && g < r * .62) ? to(r, g, b) : null;
    Object.defineProperty(f, 'name', { value: to.name });
    return f;
  };
  const blueRoof = hue(function blue(r, g, b) { return [b, g + 30, r]; });
  const plumRoof = hue(function plum(r, g, b) { return [r * .7 | 0, g * .8 | 0, r * .8 | 0]; });
  const pinkLeaf = Object.defineProperty((r, g, b) => (g > r * 1.15 && g > b) ? [Math.min(255, g + 50), r + 60, Math.min(255, g)] : null, 'name', { value: 'pink' });

  const leaf = (name, to) => Object.defineProperty((r, g, b) => (g > r * 1.15 && g > b) ? to(r, g, b) : null, 'name', { value: name });
  const amber = leaf('amber', (r, g, b) => [Math.min(255, g + 60), Math.round(g * .62), r >> 2]);
  const crimson = leaf('crimson', (r, g, b) => [Math.min(255, g + 20), Math.round(g * .3), r >> 2]);

  const frost = leaf('frost', (r, g, b) => g > 150 ? [236, 244, 252] : g > 100 ? [188, 208, 232] : [120, 150, 186]);

  function apply() {
    const own = { tile: Art.tile, prop: Art.prop };
    Art.person = person; Art.portrait = portrait;
    Art.tile = n => n === 'grass' ? cut('grass', 144, 32, 16, 16)
      : n === 'grass2' ? once('t-grass2', () => { const [c, g] = canvas(16, 16); g.drawImage(cut('grass', 144, 32, 16, 16), 0, 0); [[3, 4], [10, 11]].forEach(([x, y]) => { g.fillStyle = '#4f9a4a'; g.fillRect(x, y + 1, 1, 2); g.fillRect(x + 2, y, 1, 3); g.fillStyle = '#a8d86a'; g.fillRect(x + 1, y, 1, 2); }); return c; })
      : n === 'path' ? speckled('path', '#d9a56a', [[2, 3, 2, '#c58b52'], [11, 2, 1, '#e8bd86'], [7, 8, 2, '#e8bd86'], [13, 12, 2, '#c58b52'], [3, 13, 1, '#c58b52']])
      : own.tile(n);
    const props = {
      tree: () => cut('tree', 96, 0, 37, 48, { fall: amber, winter: frost }[S.season]),
      blossom: () => cut('tree', 96, 0, 37, 48, { spring: pinkLeaf, fall: crimson, winter: frost }[S.season]),
      pine: () => cut('tree', 64, 0, 32, 48, { fall: amber, winter: frost }[S.season]),
      bin: () => cut('chest', 8, 0, 16, 16),
      fence: () => cut('fence', 16, 32, 16, 16),
      bed: () => cut('interior', 86, 7, 20, 36),
      desk: () => cut('interior', 96, 119, 17, 18),
      stone: () => cut('road', 0, 0, 16, 16),
    };
    Art.prop = n => props[n] ? props[n]() : own.prop(n);
    // strawberry rows stand for an idea growing into a shipped project
    Art.crop = s => cut('crops', [0, 1, 2, 4, 5][s] * 16, 16, 16, 16);
    const icon = Art.icon;
    Art.icon = n => n === 'seed' ? cut('crops', 112, 16, 16, 16) : n === 'project' ? cut('crops', 192, 16, 16, 16) : icon(n);
    Art.house = key => key === 'home' ? Art.cottage(S.season === 'winter') : key === 'college' ? Art.college(S.season === 'winter') : cut('house', 145, 0, 76, 99);
  }

  // Farm animals add life. Each stays on its tile and animates.
  const animal = (kind, x, y) => {
    const size = kind === 'cow' ? 32 : 16;
    const craft = { cow: 'calf', chicken: 'rooster', chick: 'chick' }[kind];
    return () => Craft.on ? Craft.animal(craft, x)() : scaled(cut(kind, ((performance.now() / (kind === 'cow' ? 520 : 300) + x) % 4 | 0) * size, 0, size, size), SIZE[kind]);
  };
  function dressMaps() {
    const add = (map, kind, x, y, w, line) => { if (!MAPS[map].solid.has(x + ',' + y)) obj(MAPS[map], animal(kind, x, y), x, y, w, 1, () => say(null, [line]), 'Pet the ' + (kind === 'chick' ? 'chick' : kind)); };
    add('creek', 'cow', 3, 7, 2, 'The cow chews slowly. Good research takes time.');
    add('town', 'chicken', 12, 14, 1, 'This chicken crosses the road to reach the chai stall.');
  }

  return { ready, apply, grassTile, dressMaps, get sheet() { return Art.person === person ? cut : null; } };
})();
