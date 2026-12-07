// Juhu Beach, loosened up: a curving tide line, wet sand, dune grass, drift and
// shells, a plank walk to the jetty, and palm groves and rocks around the edges.

const Shore = (() => {
  const here = () => S.map === 'wild' && S.season === 'summer';
  const roll = (a, b) => Math.abs(Math.sin(a * 12.9 + b * 78.2) * 43758.5) % 1;
  // how far the sand runs into the first row of sea at each pixel column
  const tide = x => Math.round(9 + Math.sin(x / 47) * 6 + Math.sin(x / 19 + 2) * 2.5 + Math.sin(x / 101) * 3);

  function paint(c, m) {
    if (!here()) return;
    const dot = (x, y, w, h, colour) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
    const top = BEACH.shore * T;
    // the tide line: sand tongues into the sea, damp above, foam along the edge
    for (let x = 0; x < m.w * T; x++) {
      if (m.t[BEACH.shore][x / T | 0] !== 'water') continue;
      const reach = tide(x);
      dot(x, top - 14 + (reach >> 1), 1, 14 - (reach >> 1), '#e6c47e');
      dot(x, top, 1, reach, '#d9b470'); dot(x, top + reach - 3, 1, 3, '#c4a064');
      dot(x, top + reach, 1, 2, '#f4fdf8'); dot(x, top + reach + 2, 1, 4, '#6ac8cc');
    }
    // each area reads from its ground: trodden sand for eating, woven mats for lying
    const patch = (cx_, cy_, rx, ry, colour) => { for (let y = -ry; y <= ry; y += 2) for (let x = -rx; x <= rx; x += 2) if ((x / rx) ** 2 + (y / ry) ** 2 < 1 + roll(x, y) * .12 - .06) dot(cx_ + x, cy_ + y, 2, 2, colour); };
    patch(31 * T, 9 * T, 9 * T, 5 * T, '#dfb96f66');
    [[4, 14, '#e8644a'], [10, 14, '#4a9ae0'], [14, 16, '#e8a828'], [17, 15, '#2fa89a']].forEach(([i, j, colour]) => {
      dot(i * T + 1, j * T + 2, 30, 11, '#8a5c3a55'); dot(i * T, j * T, 30, 11, colour);
      for (let s = 4; s < 28; s += 8) dot(i * T + s, j * T, 3, 11, '#fff4e0');
    });
    // a plank walk wandering from the road to the jetty
    const walk = [[0, 9 * T], [5 * T, 9 * T + 6], [9 * T, 11 * T], [bx(11) * T, 11 * T + 8], [bx(15) * T + 4, 13 * T], [bx(15) * T + 16, top - 40]];
    walk.slice(1).forEach(([bxp, by_], n) => {
      const [ax, ay] = walk[n], steps = Math.ceil(Math.hypot(bxp - ax, by_ - ay) / 7);
      for (let i = 0; i < steps; i++) {
        const x = Math.round(ax + (bxp - ax) * i / steps), y = Math.round(ay + (by_ - ay) * i / steps), jitter = roll(x, y) * 3 | 0;
        const wide = Math.abs(bxp - ax) > Math.abs(by_ - ay);
        const [w, h] = wide ? [7, 18] : [20, 7];
        dot(x - (wide ? 0 : 10), y - (wide ? 9 : 0), wide ? 7 : 20, wide ? 18 : 7, '#8a5c3a');
        dot(x - (wide ? 0 : 11) + (wide ? 0 : jitter - 1), y - (wide ? 10 : 0) + (wide ? jitter - 1 : 0), wide ? w - 1 : w, wide ? h : h - 1, '#b8844f');
        dot(x - (wide ? 0 : 11) + (wide ? 0 : jitter - 1), y - (wide ? 10 : 0) + (wide ? jitter - 1 : 0), wide ? 1 : w, wide ? h : 1, '#d9a870');
      }
    });
    // dune grass thick at the back, shells and drift near the water
    for (let j = 1; j < BEACH.shore; j++) for (let i = 0; i < m.w; i++) {
      const k = roll(i + 3, j + 7), x = i * T + (roll(i, j) * 10 | 0), y = j * T + (roll(j, i) * 10 | 0);
      const dune = j < 4 + Math.sin(i / 3) * 1.5 || (i > m.w - 5 && j < 9);
      if (dune && k < .75) {
        [[0, 4], [2, 0], [4, 2], [6, 5], [9, 3]].forEach(([dx, dy]) => { dot(x + dx, y + dy, 1, 9 - dy, '#7a9a44'); dot(x + dx, y + dy, 1, 2, '#c4d070'); });
        dot(x - 1, y + 9, 12, 1, '#c9a860');
      } else if (j > BEACH.shore - 4 && k < .16) { dot(x, y, 4, 3, '#fff2da'); dot(x + 1, y + 3, 2, 1, '#d89a78'); dot(x + 1, y, 1, 3, '#e8c4a0'); }
      else if (j > BEACH.shore - 3 && k < .2) { dot(x, y + 3, 13, 2, '#8a6444'); dot(x + 3, y + 1, 2, 3, '#8a6444'); dot(x, y + 3, 13, 1, '#b8906a'); }
      else if (k < .03) { dot(x + 3, y, 2, 8, '#e8784a'); dot(x, y + 3, 8, 2, '#e8784a'); dot(x + 3, y + 3, 2, 2, '#ffb080'); }
      else if (k < .09) for (let s = 0; s < 4; s++) dot(x + s * 5, y + (s % 2) * 4 + s * 2, 2, 3, '#dcb26c');
    }
  }

  // groves and headlands; the beach is rebuilt each season, so this is too
  function dress() {
    if (S.season !== 'summer' || !Craft.on) return;
    const m = MAPS.wild;
    const busy = (i, j) => m.solid.has(i + ',' + j) || m.npcs.some(n => Math.abs(n.x - i) < 2 && Math.abs(n.y - j) < 2)
      || WILDS.summer.finds.some(([x, y]) => x === i && y === j) || m.exits.some(e => i >= e.x - 2 && i < e.x + e.w + 2 && j >= e.y - 2 && j < e.y + e.h + 6);
    const put = (name, x, y, w) => {
      for (let i = x; i < x + w; i++) if (i < 0 || i >= m.w || busy(i, y)) return;
      obj(m, () => Craft.prop(name), x, y, w, 1);
    };
    [[1, 3], [3, 4], [2, 5], [7, 2], [9, 3], [20, 2], [22, 3], [23, 2], [33, 3], [35, 2], [37, 4], [38, 6], [36, 6], [1, 14], [38, 11]].forEach(([x, y]) => put('palm', x, y, 2));
    [[5, 3], [11, 2], [25, 3], [34, 5], [39, 8], [0, 6]].forEach(([x, y]) => put('fern', x, y, 1));
    [[0, 16, 'rockbig'], [1, 17, 'rock'], [2, 16, 'rocksmall'], [39, 16, 'rockbig'], [38, 17, 'rock'], [40, 14, 'rock'], [39, 13, 'rocksmall'], [0, 12, 'rocksmall']].forEach(([x, y, name]) => put(name, x, y, 1));
  }

  const before = applySeason;
  applySeason = function () { before(); dress(); };

  return { paint, here };
})();
