// Characters in a classic farm-RPG style: 16x32 hand-placed sprites and 64x64 portraits.
// Maps use letters for palette slots, so every part can be recoloured.
(() => {
  const { Grid, tint, url, make } = Art;
  const norm = l => ({ eyes: '#4a2c20', shoes: '#6a3a1e', top: 'tee', hat: 'none', bag: 'none', style: 'short', ...l,
    glasses: l.glasses === true ? 'square' : l.glasses || 'none', beard: l.beard === true ? 'full' : l.beard || 'none' });

  const HEAD = {
    front: ['....oooooooo....', '...osssssssso...', '..osssssssssso..', '..osssssssssso..', '..osssssssssso..', '..osHHssssHHso..', '..oswessssewso..', '.osswessssewsso.', '.oSssssssssssSo.', '..osssssSSssso..', '..oSsssmmsssSo..', '...oSssssssSo...', '....ooSSSSoo....'],
    side: ['.....oooooo.....', '...oosssssso....', '...osssssssso...', '...osssssssso...', '...osssssssso...', '...oHHsssssso...', '...owesssssso...', '...owesssSsso...', '..osssssssSso...', '...osssssssso...', '...ommsssssSo...', '....osssssSo....', '.....ooSSSoo....'],
  };
  const BODY = {
    front: ['....occsscco....', '..occccsscccco..', '.ocCLcccccccCco.', '.ocCLcccccccCco.', '.ocCccccccccCco.', '.osCccccccccCso.', '.osoccccccccoso.', '..ooQQQQQQQQoo..', '...oppppppppo...', '...opppPPpppo...', '...opppoopppo...', '...opppoopppo...', '...oPPPooPPPo...', '...obbboobbbo...', '...oooo..oooo...'],
    side: ['.....occcco.....', '....occCCcco....', '....ocLCCcco....', '....ocLCCcco....', '....occCCcco....', '....occssCco....', '....occssCco....', '....oQQQQQQo....', '....opppppo.....', '....oppPPpo.....', '....oppPPpo.....', '....oppPPpo.....', '....oPPPPPo.....', '...obbbbbbo.....', '...oooooooo.....'],
    stride: ['....opppppo.....', '...opppooppo....', '..opppo..oPPo...', '..oppo....oPPo..', '..oppo....oPPo..', '.obbbo....obbbo.', '.oooo......oooo.'],
  };
  const HAIR = {
    front: ['....oooooooo....', '...ohhllhhhho...', '..ohhllhhhhhho..', '.ohhlhhhhhllhho.', '.ohhhhhhhhhhhho.', '.ohhhHhhhhhhhho.', '.ohhHhhhHhhHhho.', '.ohHoHHooHHoHho.', '.ohHo......oHho.', '.oHo........oHo.', '..o..........o..'],
    side: ['.....oooooo.....', '...oohhllhhoo...', '..ohhllhhhhhho..', '..ohlhhhhhhllho.', '..ohhhhhhhhhhho.', '..ohhhhhhhhhhho.', '..ohHhHhhhhhhho.', '...oo.oHHhhhhho.', '.......oHhhhhho.', '........oHhhhho.', '........oHhhhho.', '.........oHhhHo.', '..........oHHo..'],
    back: ['....oooooooo....', '...ohhllhhhho...', '..ohhllhhhhhho..', '.ohhlhhhhhllhho.', '.ohhhhhhhhhhhho.', '.ohhhhhhhhhhhho.', '.ohhhhhhhhhhhho.', '.ohhhhhhhhhhhho.', '.ohhhhhhhhhhhho.', '.ohhHhhhhhhHhho.', '.oHhhhhHhhhhhHo.', '..oHhhhhhhhhHo..', '...oHHhHHhHHo...', '....oooooooo....'],
  };

  // Draw a letter map at row y0 using the palette.
  function stamp(g, rows, y0, pal, x0 = 0) {
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') g.r(x + x0, y0 + y, 1, 1, pal[ch]); }));
  }
  // Each logical pixel becomes a 2x2 block, keeping the pixels chunky.
  const blow = (g, big) => { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = g.d[y * g.w + x]; if (c) big.r(x * 2, y * 2, 2, 2, c); } };

  function sprite(g, L, dir, f) {
    const { skin, hair, shirt, pants, shoes, style, glasses, beard, eyes, top, hat, bag } = L;
    const side = dir === 'left', back = dir === 'up', view = side ? 'side' : back ? 'back' : 'front';
    const ink = '#3a1a22';
    const pal = { o: ink, s: skin, S: tint(skin, -.18), H: tint(hair, -.2), h: hair, l: tint(hair, .25), w: '#ffffff', e: eyes, m: '#a8473c',
      c: shirt, C: tint(shirt, -.25), L: tint(shirt, .22), Q: tint(pants, -.4), p: pants, P: tint(pants, -.25), b: shoes };
    const hairPal = { ...pal, o: tint(hair, -.55), H: tint(hair, -.3) };
    const buzz = style === 'buzz';

    if (style === 'long' && !back) { const x = side ? 8 : 1, w = side ? 7 : 14; g.rr(x, 7, w, 17, 3, hairPal.o).rr(x + 1, 7, w - 2, 16, 3, hairPal.H); }

    const body = BODY[side ? 'side' : 'front'].slice();
    if (side && f % 2) body.splice(8, 7, ...BODY.stride);
    stamp(g, body, 17, pal);
    if (back) g.r(6, 17, 4, 2, shirt);
    if (!back) {
      const x = side ? 6 : 8;
      if (top === 'shirt') g.r(x - 2, 17, 1, 2, '#f4f0e8').r(x + 1, 17, 1, 2, '#f4f0e8').r(x - 1, 19, 1, 5, pal.C).r(x - 1, 20, 1, 1, '#ffffff').r(x - 1, 22, 1, 1, '#ffffff');
      if (top === 'hoodie') g.r(x - 3, 17, 6, 1, pal.C).r(x - 2, 19, 1, 3, '#f4f0e8').r(x + 1, 19, 1, 3, '#f4f0e8').r(x - 3, 22, 6, 1, pal.C);
      if (top === 'kurta') g.r(x - 1, 18, 1, 6, '#ffd75e');
    }
    if (top === 'kurta') g.r(side ? 5 : 4, 25, side ? 6 : 8, 2, shirt).r(side ? 5 : 4, 27, side ? 6 : 8, 1, '#ffd75e');
    if (top === 'tee' && !side) g.r(2, 21, 1, 2, skin).r(13, 21, 1, 2, skin);
    if (bag !== 'none') {
      if (back) g.rr(4, 18, 8, 7, 2, ink).rr(5, 18, 6, 6, 2, bag).r(6, 21, 4, 1, tint(bag, -.3));
      else if (side) g.r(11, 18, 3, 6, ink).r(11, 19, 2, 4, bag);
      else g.r(5, 18, 1, 5, bag).r(10, 18, 1, 5, bag);
    }
    // lift a foot while walking towards or away from the camera
    if (!side && f % 2) {
      const x0 = f === 1 ? 3 : 8;
      for (let y = 29; y < 32; y++) for (let x = x0; x < x0 + 5; x++) { g.d[(y - 2) * 16 + x] = g.d[y * 16 + x]; g.d[y * 16 + x] = null; }
    }

    stamp(g, HEAD[side ? 'side' : 'front'], 4, pal);
    if (!back) {
      if (beard === 'full') {
        if (side) g.r(4, 13, 7, 3, hair).r(5, 16, 5, 1, hairPal.o).r(4, 14, 2, 1, pal.m);
        else g.r(3, 13, 10, 2, hair).r(4, 15, 8, 1, hair).r(5, 16, 6, 1, hairPal.o).r(7, 14, 2, 1, pal.m).r(2, 12, 1, 2, hair).r(13, 12, 1, 2, hair);
      }
      if (beard === 'stubble') for (let x = side ? 4 : 3; x < (side ? 11 : 13); x++) g.r(x, 14 + x % 2, 1, 1, hair + '88');
      if (beard === 'goatee') side ? g.r(4, 15, 3, 2, hair) : g.r(6, 13, 4, 1, hair).r(6, 15, 4, 2, hair);
    }

    if (back) {
      if (buzz) g.rr(2, 4, 12, 10, 4, hair);
      else stamp(g, HAIR.back, 1, hairPal);
      if (style === 'long') g.rr(2, 9, 12, 15, 3, hairPal.o).rr(3, 9, 10, 14, 3, hair).r(5, 12, 1, 9, hairPal.l).r(10, 13, 1, 8, hairPal.H);
    } else if (buzz) {
      g.r(4, 3, side ? 7 : 8, 1, hairPal.o).r(3, 4, 10, 2, hair).r(2, 6, side ? 1 : 2, 3, hair).r(side ? 9 : 12, 6, side ? 5 : 2, side ? 6 : 3, hair).r(5, 4, 3, 1, hairPal.l);
    } else stamp(g, HAIR[view], 1, hairPal);

    const o = hairPal.o;
    if (style === 'spiky') [[3, 1], [6, 0], [9, 0], [12, 2]].forEach(([x, y]) => g.r(x, y, 1, 2, hair).r(x - 1, y + 1, 1, 2, o).r(x + 1, y + 1, 1, 2, hair).r(x, y - 1, 1, 1, o));
    if (style === 'side' && !back) g.r(3, 7, side ? 4 : 6, 2, hair).r(3, 9, 3, 1, hair).r(3, 10, 2, 1, o).r(10, 2, 1, 5, hairPal.H);
    if (style === 'curly') [[2, 4], [4, 1], [8, 0], [11, 2], [13, 5], [1, 8], [13, 9]].forEach(([x, y]) => g.rr(x - 1, y, 4, 4, 2, o).r(x, y + 1, 2, 2, hair).r(x, y + 1, 1, 1, hairPal.l));
    if (style === 'bun') g.rr(5, 0, 6, 4, 2, o).r(6, 1, 4, 2, hair).r(7, 1, 2, 1, hairPal.l);
    if (style === 'long' && !back) {
      if (side) g.r(10, 8, 4, 14, hair).r(14, 8, 1, 14, o).r(12, 10, 1, 9, hairPal.l);
      else g.r(1, 8, 2, 14, hair).r(13, 8, 2, 14, hair).r(0, 8, 1, 14, o).r(15, 8, 1, 14, o).r(1, 10, 1, 9, hairPal.l);
    }
    if (style === 'pony') g.rr(side ? 12 : 12, 7, 4, 12, 2, o).r(side ? 13 : 13, 8, 2, 9, hair).r(13, 10, 1, 4, hairPal.l);

    if (glasses !== 'none' && !back) {
      const frame = '#2c2230';
      (side ? [3] : [3, 9]).forEach(x => {
        if (glasses === 'shades') return g.r(x, 10, 4, 2, '#14101c').r(x + 1, 12, 2, 1, '#14101c').r(x + 1, 10, 1, 1, '#9090b8');
        g.r(x, 9, 4, 1, frame).r(x, 12, 4, 1, frame).r(x, 10, 1, 2, frame).r(x + 3, 10, 1, 2, frame);
        if (glasses === 'round') g.r(x, 9, 1, 1, skin).r(x + 3, 9, 1, 1, skin).r(x, 12, 1, 1, skin).r(x + 3, 12, 1, 1, skin);
      });
      g.r(7, 10, side ? 4 : 2, 1, frame);
    }
    if (hat === 'cap') {
      g.rr(2, 1, 12, 7, 4, ink).rr(3, 2, 10, 5, 3, '#d9483b').r(5, 2, 4, 1, '#ff8a6a').r(3, 6, 10, 1, '#a02c26');
      if (side) g.r(0, 7, 6, 1, '#a02c26').r(0, 8, 6, 1, ink);
      else if (!back) g.r(3, 7, 10, 1, '#a02c26').r(3, 8, 10, 1, ink).r(7, 3, 2, 2, '#fff0d0');
    }
    if (hat === 'beanie') g.rr(2, 0, 12, 8, 4, ink).rr(3, 1, 10, 6, 3, '#3f8794').r(2, 6, 12, 2, '#2c5f6c').r(4, 6, 1, 2, '#5aa8b4').r(7, 6, 1, 2, '#5aa8b4').r(10, 6, 1, 2, '#5aa8b4').r(7, 0, 2, 1, '#f4f0e8');
    if (hat === 'phones') {
      g.r(4, 1, 8, 1, '#2a2a38');
      if (side) g.r(8, 2, 1, 6, '#2a2a38').rr(7, 8, 4, 6, 2, ink).r(8, 9, 2, 4, '#7b61ff');
      else [0, 13].forEach(x => g.r(x ? 13 : 2, 2, 1, 7, '#2a2a38').r(x, 8, 3, 6, ink).r(x + 1, 9, 1, 4, '#9a85ff'));
    }
  }

  Art.person = (key, raw, dir, f) => make(`p-${key}-${dir}-${f}`, 16, 32, big => {
    const g = new Grid(16, 32);
    sprite(g, norm(raw), dir === 'right' ? 'left' : dir, f);
    if (dir === 'right') g.flip();
    // walking bounce: the upper body dips on stepping frames
    if (f % 2) for (let y = 24; y > 0; y--) for (let x = 0; x < 16; x++) g.d[y * 16 + x] = g.d[(y - 1) * 16 + x];
    blow(g, big);
  }, 'sprite');

  // ---------- portraits ----------
  const faces = {};
  Art.portrait = (key, raw) => {
    const L = norm(raw), id = JSON.stringify(L);
    if (faces[id]) return faces[id];
    const g = new Grid(64, 64), { skin, hair, shirt, style, glasses, beard, eyes, top, hat } = L;
    const s1 = tint(skin, -.14), s2 = tint(skin, -.3), sl = tint(skin, .2);
    const h1 = tint(hair, -.3), h0 = tint(hair, -.55), hl = tint(hair, .22), hl2 = tint(hair, .4);
    const c1 = tint(shirt, -.25), c2 = tint(shirt, -.45), cl = tint(shirt, .25);
    // strands: short diagonal streaks that give hair its painted texture
    const strands = (x, y, w, h) => {
      for (let i = 0; i < w * h / 14; i++) {
        const px = x + (i * 13 + i * i) % w, py = y + (i * 7) % h, c = i % 3 === 0 ? hl : h1;
        for (let k = 0; k < 4; k++) { const k2 = (py + k) * 64 + px - (k >> 1); if (g.d[k2] === hair) g.d[k2] = c; }
      }
    };

    if (style === 'long') { g.rr(10, 12, 45, 52, 15, h1); strands(10, 20, 45, 40); }
    if (style === 'pony') g.rr(45, 18, 13, 36, 6, h1).rr(47, 20, 7, 28, 3, hair);
    g.rr(6, 50, 52, 24, 13, shirt).rr(40, 52, 18, 20, 8, c1).r(12, 55, 3, 9, cl).r(18, 58, 1, 6, c1).r(46, 59, 1, 5, c2);
    g.r(25, 40, 14, 14, s1).r(25, 44, 14, 4, s2).r(37, 40, 2, 14, s2);
    if (top === 'tee') g.rr(23, 49, 18, 7, 4, skin).r(25, 53, 14, 1, s1).r(25, 55, 14, 2, c2);
    if (top === 'shirt') for (let i = 0; i < 8; i++) g.r(21 + i, 49 + i, 7 - (i >> 1), 1, '#f4f0e8').r(36 - (i >> 1) - i + (i >> 1), 49 + i, 7 - (i >> 1), 1, '#d8d0c4').r(31, 56 + i, 2, 1, c2);
    if (top === 'hoodie') g.rr(15, 47, 34, 9, 5, c1).rr(23, 48, 18, 6, 3, s2).r(26, 55, 1, 9, '#f4f0e8').r(37, 55, 1, 9, '#f4f0e8');
    if (top === 'kurta') g.rr(24, 49, 16, 5, 3, s1).r(30, 53, 4, 11, cl).r(31, 55, 2, 2, '#ffd75e').r(31, 60, 2, 2, '#ffd75e').r(24, 52, 16, 1, '#ffd75e');

    // ears, then a head that tapers to the chin
    g.rr(13, 26, 6, 11, 3, skin).r(15, 29, 2, 5, s2).rr(45, 26, 6, 11, 3, s1).r(47, 29, 2, 5, s2);
    g.rr(17, 10, 30, 30, 12, skin);
    for (let i = 0; i < 10; i++) { const inset = Math.round(i * i / 11); g.r(17 + inset, 33 + i, 30 - inset * 2, 1, skin); }
    for (let y = 18; y < 42; y++) { const x = y < 34 ? 46 : 46 - Math.round((y - 33) ** 2 / 11); g.r(x - 3, y, 3, 1, s1); }
    g.r(24, 41, 14, 1, s1).r(21, 19, 3, 6, sl).r(31, 29, 2, 6, sl);

    [[21, 0], [35, 1]].forEach(([x]) => {
      g.r(x, 25, 8, 1, h1).r(x + 1, 24, 6, 1, h0);               // brow
      g.r(x + 1, 28, 6, 1, '#3a1a22');                           // lash
      g.r(x + 1, 29, 6, 3, '#f8f2ee').r(x + 3, 29, 3, 3, eyes).r(x + 4, 30, 1, 2, '#1c0e12').r(x + 3, 29, 1, 1, '#ffffff');
      g.r(x + 2, 32, 4, 1, s1);
    });
    g.r(33, 30, 1, 6, s1).r(30, 36, 4, 1, s2).r(29, 35, 1, 1, s1);
    g.r(20, 35, 5, 1, '#e0786066').r(21, 36, 4, 1, '#e0786055').r(39, 35, 5, 1, '#e0786066');
    g.r(28, 39, 8, 1, '#8c3a34').r(36, 38, 1, 1, '#8c3a34').r(29, 40, 6, 1, '#c86a5c');

    if (beard === 'full') {
      for (let y = 34; y < 48; y++) {
        const half = y < 40 ? 15 : 15 - Math.round((y - 39) ** 2 / 6);
        g.r(32 - half, y, half * 2, 1, hair);
      }
      g.r(23, 33, 18, 4, skin).r(31, 33, 2, 3, sl).r(30, 36, 4, 1, s2);
      g.r(26, 37, 12, 2, h1).r(28, 40, 8, 1, '#8c3a34').r(29, 41, 6, 1, '#c86a5c');
      strands(18, 35, 28, 11);
    }
    if (beard === 'stubble') for (let x = 20; x < 44; x++) for (let y = 36; y < 43; y++) if ((x + y * 3) % 3 === 0 && !(y < 41 && x > 26 && x < 38)) g.r(x, y, 1, 1, hair + '77');
    if (beard === 'goatee') { g.r(27, 37, 10, 1, h1).rr(27, 41, 10, 7, 4, hair); strands(27, 41, 10, 6); }

    if (style === 'buzz') {
      g.rr(17, 9, 30, 13, 9, hair).r(17, 18, 3, 9, hair).r(44, 18, 3, 9, hair);
      for (let x = 19; x < 45; x += 3) for (let y = 11; y < 20; y += 3) g.r(x + y % 2, y, 1, 1, h1);
    } else {
      g.rr(13, 5, 38, 19, 12, hair).r(13, 14, 7, 18, hair).r(44, 14, 7, 18, hair).r(17, 31, 2, 4, hair).r(45, 31, 2, 4, hair);
      // swept fringe made of tapering locks
      [[17, 18, 9], [23, 17, 8], [30, 16, 5], [36, 17, 7], [42, 19, 9]].forEach(([x, y, len]) => { for (let i = 0; i < len; i++) g.r(x + (i >> 2), y + i, Math.max(1, 6 - (i >> 1) * 2), 1, hair); });
      if (style === 'spiky') [[12, 6, -1], [19, 1, 0], [27, 0, 0], [36, 1, 1], [44, 5, 1]].forEach(([x, y, lean]) => { for (let i = 0; i < 9; i++) g.r(x + Math.round(lean * (8 - i) / 3) - (i >> 1) + 3, y + i, i + 1, 1, hair); });
      if (style === 'side') for (let i = 0; i < 14; i++) g.r(16, 11 + i, Math.max(3, 26 - i * 2), 1, hair);
      if (style === 'curly') [[17, 12], [22, 7], [30, 5], [39, 7], [46, 13], [15, 21], [48, 22], [16, 29], [47, 29], [25, 15], [37, 14]].forEach(([x, y]) => { g.rr(x - 5, y - 5, 11, 11, 5, h1).rr(x - 4, y - 5, 8, 8, 4, hair).r(x - 2, y - 3, 3, 1, hl2); });
      if (style === 'bun') g.rr(23, 0, 18, 11, 5, h1).rr(25, 0, 14, 8, 4, hair).r(25, 9, 14, 1, h0);
      if (style === 'long') g.rr(10, 17, 9, 42, 4, hair).rr(45, 17, 9, 42, 4, hair);
      strands(10, 4, 44, 52);
      g.r(23, 8, 10, 1, hl2).r(20, 10, 6, 1, hl2).r(37, 9, 5, 1, hl2);
    }

    const frame = '#2c2230';
    if (glasses === 'shades') g.rr(20, 27, 11, 8, 3, '#14101c').rr(34, 27, 11, 8, 3, '#14101c').r(31, 28, 3, 1, '#14101c').r(22, 28, 4, 1, '#9090b8').r(36, 28, 4, 1, '#9090b8');
    else if (glasses !== 'none') {
      [20, 34].forEach(x => {
        g.r(x + 1, 26, 9, 1, frame).r(x + 1, 34, 9, 1, frame).r(x, 27, 1, 7, frame).r(x + 10, 27, 1, 7, frame);
        if (glasses === 'square') g.r(x, 26, 11, 1, frame).r(x, 34, 11, 1, frame);
      });
      g.r(31, 29, 3, 1, frame).r(16, 28, 4, 1, frame).r(45, 28, 4, 1, frame);
    }
    if (hat === 'cap') g.rr(14, 3, 36, 18, 11, '#d9483b').rr(19, 5, 16, 3, 1, '#ff8a6a').rr(13, 17, 38, 6, 3, '#98302a').rr(27, 8, 10, 8, 3, '#fff0d0').r(30, 10, 4, 4, '#7b61ff');
    if (hat === 'beanie') {
      g.rr(14, 2, 36, 19, 12, '#3f8794').r(15, 15, 34, 7, '#2c5f6c');
      for (let x = 17; x < 48; x += 4) g.r(x, 15, 2, 7, '#4f9aa8');
      g.rr(26, 0, 12, 7, 4, '#f4f0e8');
    }
    if (hat === 'phones') {
      g.rr(18, 3, 28, 4, 2, '#2a2a38');
      [9, 45].forEach(x => g.r(x < 20 ? 14 : 47, 5, 3, 21, '#2a2a38').rr(x, 23, 10, 18, 4, '#7b61ff').rr(x + 3, 26, 4, 9, 2, '#b8a8ff'));
    }
    g.outline('#3a1a22');
    return (faces[id] = url(g));
  };
})();
