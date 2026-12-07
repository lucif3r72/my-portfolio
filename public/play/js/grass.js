// A fuller lawn: soft patches of colour with no tile repeat, then tufts, clover,
// flowers, pebbles and wild plants. Painted once into each area's ground layer.

function lushGrass(c, canvas, m, mx, my) {
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const noise = (x, y, size) => {
    const gx = Math.floor(x / size), gy = Math.floor(y / size), fx = x / size - gx, fy = y / size - gy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const top = hash(gx, gy) + (hash(gx + 1, gy) - hash(gx, gy)) * sx, low = hash(gx, gy + 1) + (hash(gx + 1, gy + 1) - hash(gx, gy + 1)) * sx;
    return top + (low - top) * sy;
  };
  // repaint only the flat grass colour, so path edges and anything else stay put
  const sample = document.createElement('canvas'); sample.width = sample.height = 16;
  const sc = sample.getContext('2d'); sc.drawImage(Art.tile('grass'), 0, 0);
  const seen = {}, tile = sc.getImageData(0, 0, 16, 16).data;
  for (let i = 0; i < tile.length; i += 4) { const k = tile[i] << 16 | tile[i + 1] << 8 | tile[i + 2]; seen[k] = (seen[k] || 0) + 1; }
  const flat = new Set(Object.keys(seen).filter(k => seen[k] > 20).map(Number));
  const SHADES = [[84, 148, 58], [96, 162, 62], [108, 174, 66], [122, 186, 70], [138, 196, 76]];
  const data = c.getImageData(0, 0, canvas.width, canvas.height), d = data.data;
  for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
    const i = (y * canvas.width + x) * 4;
    if (!flat.has(d[i] << 16 | d[i + 1] << 8 | d[i + 2])) continue;
    const wx = x - mx * T, wy = y - my * T;
    // broad patches, smaller clumps, then a little dither between neighbouring shades
    const v = noise(wx, wy, 72) * .62 + noise(wx + 31, wy + 17, 21) * .3 + ((x + y) & 1) * .05 + hash(wx, wy) * .05;
    const shade = SHADES[Math.max(0, Math.min(4, Math.floor((v - .2) * 8)))];
    d[i] = shade[0]; d[i + 1] = shade[1]; d[i + 2] = shade[2];
  }
  c.putImageData(data, 0, 0);

  const cell = (i, j) => m.t[Math.max(0, Math.min(m.h - 1, j))][Math.max(0, Math.min(m.w - 1, i))];
  const open = (i, j) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => cell(i + a, j + b).startsWith('grass') && !inPond(m, i + a, j + b));
  const dot = (x, y, w, h, colour) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
  const winter = S.season === 'winter';
  for (let j = -my; j < m.h + my; j++) for (let i = -mx; i < m.w + mx; i++) {
    if (!open(i, j)) continue;
    const roll = hash(i + 7, j + 3), x = i * T + (hash(i, j + 9) * 9 | 0), y = j * T + (hash(i + 5, j) * 9 | 0);
    if (roll < .38) {                                   // a tuft of blades
      [[0, 2, 3], [2, 0, 5], [4, 1, 4], [6, 3, 2]].forEach(([dx, dy, h]) => { dot(x + dx, y + dy, 1, h, '#4a8a36'); dot(x + dx, y + dy, 1, 1, '#a8d860'); });
      dot(x, y + 5, 7, 1, '#4f903a');
    } else if (roll < .46 && !winter) {                 // a few small flowers
      const petal = ['#ffffff', '#ffd94a', '#ff8fb8', '#b99cff'][(noise(i * T, j * T, 90) * 12 | 0) % 4];
      [[0, 0], [6, 2], [2, 6]].forEach(([dx, dy]) => { dot(x + dx, y + dy + 1, 3, 1, petal); dot(x + dx + 1, y + dy, 1, 3, petal); dot(x + dx + 1, y + dy + 1, 1, 1, '#e8a020'); });
    } else if (roll < .51) {                            // clover
      [[0, 0], [5, 3], [1, 6]].forEach(([dx, dy]) => { dot(x + dx, y + dy, 2, 2, '#57a844'); dot(x + dx + 2, y + dy, 2, 2, '#6cbc4e'); dot(x + dx + 1, y + dy + 2, 2, 2, '#4d9a3c'); });
    } else if (roll < .535) {                           // pebbles
      dot(x, y + 2, 5, 3, '#8f9a7a'); dot(x + 1, y + 1, 3, 2, '#c4c9b0'); dot(x + 7, y + 5, 3, 2, '#a8b092');
    } else if (roll < .565 && Craft.on) c.drawImage(Craft.prop('wild' + (hash(j, i) * 4 | 0)), x, y);
  }
}

// Undergrowth at the foot of the woodland, so tree lines fray into the lawn.
function undergrowth(c, m) {
  if (!Craft.on) return;
  m.objs.filter(o => o.wood).forEach(o => {
    const roll = Math.abs(Math.sin(o.x * 31.7 + o.y * 11.3) * 9631.7) % 1;
    if (roll > .55) return;
    const img = roll < .2 ? Craft.prop('fern') : Art.prop('bush'), x = o.x * T + Math.round(roll * 40) - 6, y = (o.y + 1) * T - 12 + Math.round(roll * 90 % 12);
    if (m.t[Math.min(m.h - 1, y / T + 1 | 0)]?.[x / T | 0]?.startsWith('grass')) c.drawImage(img, x, y);
  });
}

// Garden beds and produce crates from the farm plants pack, on clear grass only.
function farmPlants() {
  if (!Craft.on) return;
  const spots = [...Object.values(BRIEFS).flatMap(b => b.spots), ...NOTES, ...FIRES, ...LEAVES];
  const put = (key, name, x, y, label, line) => {
    const m = MAPS[key];
    const clear = (i, j) => i > 1 && j > 2 && i < m.w - 2 && j < m.h - 1 && !m.solid.has(i + ',' + j) && m.t[j][i].startsWith('grass') && !inPond(m, i, j)
      && !m.npcs.some(n => n.x === i && n.y === j) && !spots.some(s => s[0] === key && s[1] === i && s[2] === j);
    for (let r = 0; r < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      let free = true;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (!clear(x + dx + a, y + dy + b)) free = false;
      if (free) return obj(m, () => Craft.prop(name), x + dx, y + dy, 1, 1, line ? () => say(null, [line]) : null, label);
    }
  };
  [['sunflower2', 3, 4], ['wheat', 4, 16], ['greens', 23, 17], ['vine', 35, 17], ['wheat', 38, 14], ['sunflower2', 17, 3]].forEach(([n, x, y]) => put('home', n, x, y));
  [['cratemango', 34, 22], ['cratered', 27, 22], ['crategreen', 13, 6], ['cratepine', 38, 6]].forEach(([n, x, y]) => put('town', n, x, y, 'Produce crate', 'Fresh from the farm. The price tag is large, high-contrast and honest.'));
  [['cratestack', 17, 12], ['cratemango', 8, 8]].forEach(([n, x, y]) => put('orchard', n, x, y, 'Harvest crates', 'Today\'s picking, sorted by size. Sorting is information design.'));
  [['greens', 20, 8], ['vine', 4, 8], ['sunflower2', 21, 14]].forEach(([n, x, y]) => put('orchard', n, x, y));
}

// ---------- paths, sand and water to match the lawn ----------
const Terrain = (() => {
  const hash = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const noise = (x, y, size) => {
    const gx = Math.floor(x / size), gy = Math.floor(y / size), fx = x / size - gx, fy = y / size - gy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const top = hash(gx, gy) + (hash(gx + 1, gy) - hash(gx, gy)) * sx, low = hash(gx, gy + 1) + (hash(gx + 1, gy + 1) - hash(gx, gy + 1)) * sx;
    return top + (low - top) * sy;
  };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const DIRT = ['#d29a50', '#dba556', '#e0ac5e', '#e0ac5e', '#e9bb70'].map(rgb);   // same earth as the valley map
  const SAND = ['#e3c583', '#ebcf90', '#f2d99c', '#f7e2a9', '#fbeaba'].map(rgb);
  const WATER = { edge: '#d6f6ee', shallow: '#6ac8cc', mid: '#3fa9c6', deep: ['#2c8fba', '#3097c0'], ripple: '#9fe4ea' };
  const ICE = { edge: '#ffffff', shallow: '#e2f3fc', mid: '#cdeafa', deep: ['#b8def4', '#c2e4f6'], ripple: '#f4fcff' };

  const cellAt = (m, i, j) => inPond(m, i, j) ? 'grass' : m.t[Math.max(0, Math.min(m.h - 1, j))][Math.max(0, Math.min(m.w - 1, i))];
  // visit every cell on the layer, including the countryside beyond the map
  const cells = (m, mx, my, fn) => { for (let j = -my; j < m.h + my; j++) for (let i = -mx; i < m.w + mx; i++) fn(i, j, cellAt(m, i, j)); };

  function speckledGround(c, canvas, m, mx, my, kind, shades) {
    const data = c.getImageData(0, 0, canvas.width, canvas.height), d = data.data;
    cells(m, mx, my, (i, j, t) => {
      if (t !== kind) return;
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        const wx = i * T + x, wy = j * T + y, k = ((wy + my * T) * canvas.width + wx + mx * T) * 4;
        const v = noise(wx, wy, 34) * .6 + noise(wx + 11, wy + 7, 9) * .3 + hash(wx, wy) * .14;
        const [r, g, b] = shades[Math.max(0, Math.min(4, Math.floor((v - .22) * 8)))];
        d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
      }
    });
    c.putImageData(data, 0, 0);
  }

  // Turns are worn, not ruled: outer corners step in and inner corners fill out.
  const STEPS = [7, 5, 3, 2, 2, 1, 1];                  // width of each row of a corner wedge
  function corners(c, canvas, m, mx, my) {
    const grassy = (i, j) => cellAt(m, i, j).startsWith('grass'), road = (i, j) => cellAt(m, i, j) === 'path';
    // copy real pixels from a neighbouring cell, so the wedge matches the ground it joins
    const wedge = (i, j, sx, sy, fromI, fromJ) => STEPS.forEach((w, row) => {
      const x = sx < 0 ? 0 : T - w, y = sy < 0 ? row : T - 1 - row;
      c.drawImage(canvas, (fromI + mx) * T + x, (fromJ + my) * T + y, w, 1, i * T + x, j * T + y, w, 1);
    });
    const jobs = [];
    cells(m, mx, my, (i, j, t) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      if (t === 'path' && grassy(i + sx, j) && grassy(i, j + sy)) jobs.push([i, j, sx, sy, i + sx, j]);
      else if (t.startsWith('grass') && road(i + sx, j) && road(i, j + sy)) jobs.push([i, j, sx, sy, i + sx, j]);
    }));
    jobs.forEach(job => wedge(...job));
  }

  // only the outside of a road gets an edge: a shadow line, with grass leaning over it
  function fringe(c, m, mx, my) {
    const dot = (x, y, w, h, colour) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
    cells(m, mx, my, (i, j, t) => {
      if (t !== 'path' && t !== 'sand') return;
      [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => {
        if (!cellAt(m, i + dx, j + dy).startsWith('grass')) return;
        // skip the stretch a rounded corner has already shaped
        const along = [dy ? 1 : 0, dx ? 1 : 0];
        const from = cellAt(m, i - along[0], j - along[1]).startsWith('grass') ? 6 : 0;
        const to = cellAt(m, i + along[0], j + along[1]).startsWith('grass') ? T - 6 : T;
        const strip = (s, start, size, len) => dy < 0 ? [i * T + s, j * T + start, len, size] : dy > 0 ? [i * T + s, j * T + T - start - size, len, size]
          : dx < 0 ? [i * T + start, j * T + s, size, len] : [i * T + T - start - size, j * T + s, size, len];
        dot(...strip(from, 0, 3, to - from), t === 'sand' ? '#d6bc74' : '#b0773a');
        for (let s = from; s < to; s += 2) {
          const wx = i * T + (dx ? 0 : s), wy = j * T + (dy ? 0 : s);
          const depth = 1 + Math.floor(noise(wx + dy * 50, wy + dx * 50, 7) * 3 + hash(wx, wy) * 2);
          dot(...strip(s, 0, depth, 2), t === 'sand' ? '#9cc45c' : '#6cae42');
          if (depth > 2) dot(...strip(s, depth - 1, 1, 2), '#8fc850');
        }
      });
    });
  }

  function paths(c, canvas, m, mx, my) {
    speckledGround(c, canvas, m, mx, my, 'path', DIRT);
    speckledGround(c, canvas, m, mx, my, 'sand', SAND);
    const dot = (x, y, w, h, colour) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
    cells(m, mx, my, (i, j, t) => {
      if (t !== 'path' && t !== 'sand') return;
      const roll = hash(i * 3 + 1, j * 5 + 2), x = i * T + (hash(i, j + 4) * 10 | 0) + 1, y = j * T + (hash(i + 2, j) * 10 | 0) + 2;
      if (t === 'sand') { if (roll < .08) { dot(x, y, 3, 2, '#fff4dc'); dot(x + 1, y + 2, 2, 1, '#d8a878'); } return; }
      if (roll < .2) { dot(x, y + 1, 4, 3, '#a8743f'); dot(x, y, 3, 2, '#efd0a0'); }
      else if (roll < .32) { dot(x, y, 2, 2, '#b58050'); dot(x + 6, y + 4, 1, 1, '#a8743f'); dot(x + 3, y + 7, 2, 1, '#f0cd98'); }
      else if (roll < .35) { dot(x, y + 1, 7, 5, '#9a8470'); dot(x + 1, y, 5, 5, '#cdbca4'); dot(x + 2, y + 1, 3, 1, '#e6d8c2'); }
    });
    fringe(c, m, mx, my);
    corners(c, canvas, m, mx, my);
  }

  // colour of water `d` pixels from the bank
  const waterColour = (look, d, wx, wy) => d < 2 ? look.edge : d < 5 + noise(wx, wy, 6) * 3 ? look.shallow : d < 13 + noise(wx, wy, 13) * 7 ? look.mid
    : (wy % 7 === 0 && noise(wx, wy * 3, 11) > .72) ? look.ripple : look.deep[noise(wx, wy, 38) > .5 ? 1 : 0];

  function water(c, canvas, m, mx, my) {
    const look = S.season === 'winter' ? ICE : WATER, lut = new Map(), col = h => lut.get(h) || (lut.set(h, rgb(h)), lut.get(h));
    const data = c.getImageData(0, 0, canvas.width, canvas.height), d = data.data;
    const wet = (i, j) => cellAt(m, i, j) === 'water';
    cells(m, mx, my, (i, j, t) => {
      if (t !== 'water') return;
      // dry neighbours, as offsets from this cell's corner
      const banks = [];
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && !wet(i + a, j + b)) banks.push([a * T, b * T]);
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        const wx = i * T + x, wy = j * T + y, k = ((wy + my * T) * canvas.width + wx + mx * T) * 4;
        let near = 40;
        for (const [bx, by] of banks) near = Math.min(near, Math.hypot(Math.max(bx - x, 0, x - bx - T + 1), Math.max(by - y, 0, y - by - T + 1)));
        const [r, g, b] = col(waterColour(look, near, wx, wy));
        d[k] = r; d[k + 1] = g; d[k + 2] = b; d[k + 3] = 255;
      }
    });
    c.putImageData(data, 0, 0);
    // earth bank where the water meets grass
    cells(m, mx, my, (i, j, t) => {
      if (t === 'water' || !t.startsWith('grass') || inPond(m, i, j)) return;
      if (wet(i, j + 1)) { const snowy = S.season === 'winter'; c.fillStyle = snowy ? '#a8bcd8' : '#6a4a30'; c.fillRect(i * T, j * T + T - 4, T, 4); c.fillStyle = snowy ? '#f4f9ff' : '#7fbc48'; for (let s = 0; s < T; s += 2) c.fillRect(i * T + s, j * T + T - 5, 2, 1 + (hash(i * T + s, j) * 3 | 0)); }
    });
  }

  // the oval ponds use the same water, with a ring of stones
  function pond(c, p) {
    const look = S.season === 'winter' ? ICE : WATER, w = p.w * T, h = p.h * T, bank = Math.ceil(Math.max(w, h) * .07) + 2;
    for (let y = -bank; y < h + bank; y++) for (let x = -bank; x < w + bank; x++) {
      const nx = (x + .5) / w * 2 - 1, ny = (y + .5) / h * 2 - 1, r = Math.hypot(nx, ny), wx = p.x * T + x, wy = p.y * T + y;
      if (r > 1.12 + noise(wx, wy, 5) * .04) continue;
      c.fillStyle = r > 1.07 ? '#5e9c3c' : r > 1 ? (noise(wx, wy, 4) > .5 ? '#c9a470' : '#a8845a') : waterColour(look, (1 - r) * Math.min(w, h) / 2, wx, wy);
      c.fillRect(wx, wy, 1, 1);
    }
    for (let a = 0; a < 6.28; a += .34) {
      const x = Math.round(p.x * T + w / 2 + Math.cos(a) * (w / 2 + 2)), y = Math.round(p.y * T + h / 2 + Math.sin(a) * (h / 2 + 2)), big = hash(a * 40, p.x) > .5 ? 1 : 0;
      c.fillStyle = '#6f685e'; c.fillRect(x - 3, y - 1, 6 + big, 4); c.fillStyle = '#b8b0a0'; c.fillRect(x - 2, y - 2, 4 + big, 3); c.fillStyle = '#dcd6c8'; c.fillRect(x - 1, y - 2, 2, 1);
    }
  }
  return { paths, water, pond };
})();

// ---------- movement in the scenery ----------
// glints that slide across the water and a lapping line along the near bank
function waterLife(camX, camY) {
  const m = map();
  if (lite() || indoor(S.map) || S.map === 'cave' || S.season === 'winter') return;
  const wet = (i, j) => m.t[j]?.[i] === 'water';
  for (let j = Math.max(0, camY / T | 0); j <= Math.min(m.h - 1, (camY + VH) / T | 0); j++) for (let i = Math.max(0, camX / T | 0); i <= Math.min(m.w - 1, (camX + VW) / T | 0); i++) {
    if (!wet(i, j)) continue;
    const seed = (i * 37 + j * 91) % 53, phase = (last / 1600 + seed / 53) % 1;
    if (seed % 3 === 0 && phase < .7) {
      const grow = Math.round(Math.sin(phase / .7 * Math.PI) * 5);
      cx.fillStyle = seed % 2 ? '#d8fbff' : '#8fe4ee';
      cx.fillRect(i * T + (seed % 7) + Math.round(phase * 6), j * T + 3 + seed % 10, grow, 1);
    }
    if (!wet(i, j - 1) && !inPond(m, i, j) && !(Shore.here() && j === BEACH.shore)) {
      cx.fillStyle = '#ffffffb0';
      const lap = Math.round(1.5 + Math.sin(last / 520 + i * .7) * 1.5);
      cx.fillRect(i * T, j * T + lap, 9, 1); cx.fillRect(i * T + 11, j * T + lap + 1, 4, 1);
    }
  }
}
// tree tops lean a pixel in the breeze while their trunks stay put
function drawSwaying(img, x, y, seed) {
  const wind = Math.sin(last / 900 + seed) + Math.sin(last / 370 + seed * 2) * .4;
  const lean = wind > .7 ? 1 : wind < -.7 ? -1 : 0;
  if (!lean || lite()) return cx.drawImage(img, x, y);
  const crown = Math.round(img.height * .42), middle = Math.round(img.height * .68);
  cx.drawImage(img, 0, 0, img.width, crown, x + lean * 2, y, img.width, crown);
  cx.drawImage(img, 0, crown, img.width, middle - crown, x + lean, y + crown, img.width, middle - crown);
  cx.drawImage(img, 0, middle, img.width, img.height - middle, x, y + middle, img.width, img.height - middle);
}
