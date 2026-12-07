// The valley map is drawn as SVG: every shape is a vector, repainted per season.
// Everything sits in a 1758 x 894 space; names and markers are laid on top.

// Takes the same drawing calls as a canvas context and writes SVG instead.
class SvgPen {
  constructor() { this.out = []; this.defs = []; this.d = ''; this.stack = []; this.open = 0; this.fillStyle = '#000'; this.strokeStyle = '#000'; this.lineWidth = 1; this.lineCap = 'butt'; this.lineJoin = 'miter'; }
  n(v) { return Math.round(v * 10) / 10; }
  paint(kind, colour) {
    colour = colour || '#ff7aa8';
    const alpha = colour.length === 9 ? parseInt(colour.slice(7), 16) / 255 : 1;
    return `${kind}="${alpha < 1 ? colour.slice(0, 7) : colour}"${alpha < 1 ? ` ${kind}-opacity="${alpha.toFixed(2)}"` : ''}`;
  }
  fillRect(x, y, w, h) { this.out.push(`<path d="M${this.n(x)} ${this.n(y)}h${this.n(w)}v${this.n(h)}h${this.n(-w)}z" ${this.paint('fill', this.fillStyle)}/>`); }
  beginPath() { this.d = ''; }
  moveTo(x, y) { this.d += `M${this.n(x)} ${this.n(y)}`; }
  lineTo(x, y) { this.d += `${this.d ? 'L' : 'M'}${this.n(x)} ${this.n(y)}`; }
  quadraticCurveTo(a, b, x, y) { this.d += `Q${this.n(a)} ${this.n(b)} ${this.n(x)} ${this.n(y)}`; }
  closePath() { this.d += 'Z'; }
  ellipse(x, y, rx, ry) {
    const r = `${this.n(rx)} ${this.n(ry)} 0 1 0`;
    this.d += `M${this.n(x - rx)} ${this.n(y)}a${r} ${this.n(rx * 2)} 0a${r} ${this.n(-rx * 2)} 0`;
  }
  arc(x, y, r, from, to) {
    this.lineTo(x + Math.cos(from) * r, y + Math.sin(from) * r);
    this.d += `A${r} ${r} 0 ${to - from > Math.PI ? 1 : 0} 1 ${this.n(x + Math.cos(to) * r)} ${this.n(y + Math.sin(to) * r)}`;
  }
  fill() { this.out.push(`<path d="${this.d}" ${this.paint('fill', this.fillStyle)}/>`); }
  stroke() { this.out.push(`<path d="${this.d}" fill="none" ${this.paint('stroke', this.strokeStyle)} stroke-width="${this.n(this.lineWidth)}" stroke-linecap="${this.lineCap}" stroke-linejoin="${this.lineJoin}"/>`); }
  save() { this.stack.push(this.open); }
  clip() { const id = 'k' + this.defs.length; this.defs.push(`<clipPath id="${id}"><path d="${this.d}"/></clipPath>`); this.out.push(`<g clip-path="url(#${id})">`); this.open++; }
  restore() { const to = this.stack.pop(); while (this.open > to) { this.out.push('</g>'); this.open--; } }
  svg(w, h) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${this.defs.join('')}</defs>${this.out.join('')}</svg>`; }
}

const ValleyMap = (() => {
  const W = 1758, H = 894;
  // where each walkable area sits on the picture, for the "you" and goal markers
  const AREAS = {
    home: [130, 290, 600, 440], town: [640, 260, 1180, 580], creek: [580, 610, 1180, 715], cave: [850, 90, 1030, 170], wild: [1280, 310, 1620, 460],
    orchard: [200, 70, 500, 200], meadow: [60, 530, 360, 680], hill: [1370, 80, 1620, 200], point: [1280, 610, 1590, 760],
  };
  const doorOf = { room: ['home', 7, 7], studio: ['town', 33, 7], college: ['town', 9, 7] };

  const THEMES = {
    spring: { grass: '#63a83a', grassD: '#4f9432', grassL: '#84c44a', leaf: ['#2f7a2c', '#47992f', '#74bd3c', '#a6d84c'], pine: ['#1d5a3a', '#2c7442', '#46934a'], bloom: ['#c2578c', '#e884ae', '#f7aeca', '#ffd8e6'] },
    summer: { grass: '#74ac34', grassD: '#5f962c', grassL: '#96c644', leaf: ['#357a24', '#52992a', '#84bd34', '#b8d844'], pine: ['#205a30', '#337436', '#52933e'], bloom: ['#c2578c', '#e884ae', '#f7aeca', '#ffd8e6'] },
    fall: { grass: '#9c9a38', grassD: '#86822e', grassL: '#bcb448', leaf: ['#8a3a1c', '#bc5a20', '#e08a28', '#f4bc40'], pine: ['#2f5230', '#436c34', '#64883a'], bloom: ['#8a2a24', '#b43c2c', '#d86434', '#f0a050'] },
    winter: { grass: '#dbe8f4', grassD: '#c4d6ea', grassL: '#f2f8ff', leaf: ['#7a98b4', '#a8c2dc', '#d4e4f4', '#ffffff'], pine: ['#3c6070', '#5a8290', '#c8dce8'], bloom: ['#8aa0c0', '#b4c8e0', '#dae8f6', '#ffffff'] },
  };

  function paint() {
    const c = new SvgPen(), theme = THEMES[S.season], winter = S.season === 'winter';
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const standing = [];                                   // drawn back to front at the end
    const stand = (y, f) => standing.push([y, f]);
    // a second, hidden canvas remembers where woodland must not grow
    const mask = document.createElement('canvas'); mask.width = W; mask.height = H;
    const mc = mask.getContext('2d', { willReadFrequently: true });
    mc.fillStyle = mc.strokeStyle = '#000';

    const rect = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const dot = (x, y, r, col, ry = r) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill(); };
    const trace = (g, pts, closed) => {                    // a smooth line through points
      g.beginPath();
      if (!closed) {
        g.moveTo(...pts[0]);
        for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
        g.lineTo(...pts.at(-1));
        return;
      }
      g.moveTo(...pts[0]); pts.slice(1).forEach(p => g.lineTo(...p)); g.closePath();
    };
    const shape = (pts, col) => { trace(c, pts, true); c.fillStyle = col; c.fill(); };
    const line = (pts, width, col, g = c) => { trace(g, pts); g.lineWidth = width; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
    // break straight edges into a ragged shoreline
    const ragged = (pts, amp = 7, step = 18) => pts.flatMap((a, i) => {
      const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
      return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n + (k ? (rnd() - .5) * amp * 2 : 0), a[1] + (b[1] - a[1]) * k / n + (k ? (rnd() - .5) * amp * 2 : 0)]);
    });
    const keepClear = (x, y, w, h) => mc.fillRect(x, y, w, h);
    const clearShape = pts => { trace(mc, pts, true); mc.fill(); };

    // ---------- pieces ----------
    const leafy = (x, y, s, set = theme.leaf, fruit) => stand(y, () => {
      dot(x + 3, y, s * .9, '#00000033', s * .35);
      rect(x - s * .13, y - s * .7, s * .26, s * .72, '#6a3c1c');
      const cy = y - s * 1.15;
      dot(x, cy, s * .98, '#1c3a1e', s * .9);
      [[-.4, .18, .56], [.42, .15, .55], [0, -.3, .66], [0, .22, .62]].forEach(([dx, dy, r]) => dot(x + dx * s, cy + dy * s, r * s, set[0]));
      [[-.38, 0, .42], [.36, -.04, .4], [-.04, -.38, .5]].forEach(([dx, dy, r]) => dot(x + dx * s, cy + dy * s, r * s, set[1]));
      for (let i = 0; i < 16; i++) { const a = rnd() * 6.3, d = rnd() * s * .72; rect(x + Math.cos(a) * d - s * .12, cy + Math.sin(a) * d * .8 - s * .22, 3, 3, set[i % 3 ? 2 : 3]); }
      if (fruit) for (let i = 0; i < 7; i++) { const a = i * 2.4, d = s * (.25 + (i % 3) * .2); dot(x + Math.cos(a) * d, cy + Math.sin(a) * d * .75, 2.6, fruit); }
    });
    const pine = (x, y, s) => stand(y, () => {
      dot(x + 3, y, s * .75, '#00000033', s * .3);
      rect(x - 2, y - s * .4, 5, s * .42, '#5a341c');
      [0, 1, 2, 3].forEach(i => {
        const base = y - s * .3 - i * s * .42, half = s * (.78 - i * .13);
        shape([[x - half - 1, base + 2], [x, base - s * .8], [x + half + 1, base + 2]], '#143426');
        shape([[x - half, base], [x, base - s * .76], [x + half, base]], theme.pine[1]);
        shape([[x, base - s * .76], [x + half, base], [x + half * .15, base - 2]], theme.pine[0]);
        shape([[x - half * .75, base - 2], [x - 1, base - s * .66], [x - half * .15, base - s * .18]], theme.pine[2]);
      });
    });
    const palm = (x, y) => stand(y, () => {
      dot(x + 4, y, 14, '#00000030', 5);
      line([[x, y], [x + 5, y - 22], [x + 2, y - 42]], 6, '#8a5a30');
      for (let i = 4; i < 40; i += 7) rect(x + 1, y - i, 6, 2, '#6a4020');
      [[-30, 4], [-22, -14], [0, -20], [24, -12], [30, 6], [-10, 12], [14, 12]].forEach(([dx, dy]) => {
        line([[x + 2, y - 42], [x + 2 + dx * .6, y - 46 + dy * .7], [x + 2 + dx, y - 40 + dy]], 7, '#1f6a2c');
        line([[x + 2, y - 43], [x + 2 + dx * .6, y - 48 + dy * .7], [x + 2 + dx, y - 42 + dy]], 3, '#5fb03c');
      });
      dot(x + 1, y - 38, 4, '#7a4a20'); dot(x + 7, y - 39, 4, '#8a5a28');
    });
    const bush = (x, y, s = 9) => stand(y, () => { dot(x, y - s * .6, s, '#24501f', s * .8); dot(x, y - s * .7, s * .85, theme.leaf[1], s * .65); dot(x - s * .3, y - s * .95, s * .35, theme.leaf[2]); });
    const flowers = (x, y, n = 6) => { if (winter) return; for (let i = 0; i < n; i++) { const px = x + rnd() * 26 - 13, py = y + rnd() * 16 - 8; rect(px, py + 2, 2, 3, theme.grassD); dot(px + 1, py + 1, 2.6, ['#ff7aa8', '#ffffff', '#ffd23f', '#b58cf0', '#ff8a4a'][(i + (x | 0)) % 5]); } };
    const rock = (x, y, s) => { dot(x, y + s * .25, s * 1.1, '#00000033', s * .5); dot(x, y, s, '#4e4448', s * .75); dot(x - s * .12, y - s * .12, s * .8, '#8a8080', s * .55); dot(x - s * .3, y - s * .28, s * .38, '#b8aea8', s * .24); };
    // a wall of rock hanging below a top edge
    const cliff = (top, depth, grass = true) => {
      const pts = [];
      top.slice(1).forEach((b, i) => { const a = top[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 17)); for (let k = 0; k < n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); });
      pts.push(top.at(-1));
      pts.forEach(([x, y], i) => {
        const d = depth + (rnd() - .5) * depth * .5, w = 20 + rnd() * 6;
        rect(x - w / 2, y, w, d, '#4a3a36');
        rect(x - w / 2 + 2, y + 2, w - 5, d - 6, ['#8a7058', '#9a8064', '#7c6450'][i % 3]);
        rect(x - w / 2 + 3, y + 3, 4, d * .55, '#b69a76');
        rect(x - w / 2 + 2, y + d * .55, w - 5, 3, '#5c483c');
        keepClear(x - 12, y - 2, 24, d + 4);
      });
      if (grass) pts.forEach(([x, y]) => { dot(x, y, 12, theme.grassD, 6); dot(x - 2, y - 2, 9, theme.grassL, 4); });
    };
    const fence = (pts, y0) => {
      pts.slice(1).forEach((b, i) => {
        const a = pts[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 15));
        stand(y0 ?? Math.max(a[1], b[1]), () => {
          [-11, -5].forEach(dy => line([[a[0], a[1] + dy], [b[0], b[1] + dy]], 3, '#8a5a2c'));
          for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; rect(x - 3, y - 17, 6, 18, '#4a2a14'); rect(x - 2, y - 16, 4, 16, '#c98e50'); rect(x - 2, y - 16, 4, 3, '#f0c080'); }
        });
        line([[a[0], a[1]], [b[0], b[1]]], 16, '#000', mc);
      });
    };
    const lamp = (x, y, tall = 38) => stand(y, () => { dot(x, y, 7, '#00000033', 3); rect(x - 2, y - tall, 4, tall, '#2c2a3a'); rect(x - 5, y - 3, 10, 3, '#2c2a3a'); dot(x, y - tall - 5, 15, '#ffd86a33'); rect(x - 6, y - tall - 12, 12, 13, '#2c2a3a'); rect(x - 4, y - tall - 9, 8, 8, '#ffd23f'); rect(x - 2, y - tall - 8, 3, 5, '#fff4c0'); });
    // a cottage: shingled gable roof, timber trim, windows with flower boxes
    const house = (x, y, w, h, roof, roofL, wall = '#f2dcb0', extra = {}) => {
      keepClear(x - w / 2 - 6, y - h - 6, w + 12, h + 16);
      stand(y, () => {
        const top = y - h, eave = y - h * .52, left = x - w / 2;
        dot(x + 4, y, w * .62, '#00000038', 9);
        if (extra.chimney !== false) { rect(x + w * .22, top - 2, 11, h * .3, '#5a3a34'); rect(x + w * .22 + 2, top, 7, h * .28, '#a8604a'); if (S.season !== 'summer') [0, 1, 2].forEach(i => dot(x + w * .22 + 8 + i * 5, top - 9 - i * 9, 5 + i, '#ffffff77')); }
        rect(left + 3, eave - 2, w - 6, y - eave + 2, '#4a2c1c'); rect(left + 5, eave, w - 10, y - eave - 2, wall);
        rect(left + 5, eave, w - 10, 5, '#00000030'); rect(left + 5, y - 6, w - 10, 4, '#8d8494');
        shape([[left - 5, eave + 3], [left + w * .2, top], [left + w * .8, top], [left + w + 5, eave + 3]], '#3a201c');
        shape([[left - 1, eave], [left + w * .22, top + 3], [left + w * .78, top + 3], [left + w + 1, eave]], winter ? '#e8f0fa' : roof);
        for (let r = top + 8; r < eave - 2; r += 7) { const k = (r - top) / (eave - top); rect(left + w * .22 * (1 - k), r, w - w * .44 * (1 - k), 2, winter ? '#c0d0e4' : '#00000033'); for (let sx = left + w * .22 * (1 - k) + (r % 14 ? 3 : 9); sx < left + w - w * .22 * (1 - k) - 4; sx += 12) rect(sx, r - 5, 2, 5, winter ? '#c0d0e4' : '#00000026'); }
        rect(left + w * .22, top + 1, w * .56, 4, winter ? '#ffffff' : roofL);
        const dw = Math.min(16, w * .2), dh = (y - eave) * .72;
        rect(x - dw / 2 - 2, y - dh - 2, dw + 4, dh, '#4a2c1c'); rect(x - dw / 2, y - dh, dw, dh - 2, '#8a5028'); dot(x + dw * .22, y - dh * .45, 2, '#ffd23f');
        [left + w * .2, left + w * .8].forEach(wx => { rect(wx - 8, eave + 8, 16, 15, '#4a2c1c'); rect(wx - 6, eave + 10, 12, 11, '#8fd8f4'); rect(wx - 1, eave + 10, 2, 11, '#4a2c1c'); rect(wx - 6, eave + 11, 3, 4, '#e8fbff'); rect(wx - 8, eave + 23, 16, 4, '#a0602c'); [-6, 0, 5].forEach(f => dot(wx + f, eave + 23, 2.5, '#ff6a8a')); });
      });
    };
    const hall = (x, y, w, h, wall, trim, roof, awning) => {            // university and studio
      keepClear(x - w / 2 - 8, y - h - 10, w + 16, h + 22);
      stand(y, () => {
        const left = x - w / 2, top = y - h;
        dot(x + 4, y, w * .6, '#00000038', 11);
        rect(left - 2, top + 14, w + 4, h - 14, '#33242c'); rect(left, top + 16, w, h - 18, wall);
        rect(left - 5, top + 6, w + 10, 14, '#33242c'); rect(left - 3, top + 8, w + 6, 9, winter ? '#eef5ff' : roof);
        rect(left + 2, top + 18, w - 4, 4, trim); rect(left, y - 8, w, 6, '#8d8494');
        shape([[x - 22, top + 9], [x, top - 8], [x + 22, top + 9]], '#33242c'); shape([[x - 18, top + 8], [x, top - 5], [x + 18, top + 8]], trim); dot(x, top + 3, 4, '#fff4d0');
        for (let r = 0; r < 2; r++) for (let wx = left + 12; wx < left + w - 14; wx += 21) {
          if (r === 1 && Math.abs(wx + 6 - x) < 22) continue;
          rect(wx - 1, top + 28 + r * 27, 14, 19, '#33242c'); rect(wx + 1, top + 30 + r * 27, 10, 15, '#7fc8ec'); rect(wx + 5, top + 30 + r * 27, 2, 15, trim); rect(wx + 1, top + 31 + r * 27, 3, 5, '#e8fbff'); rect(wx - 2, top + 47 + r * 27, 16, 3, trim);
        }
        rect(x - 15, y - 34, 30, 32, '#33242c'); rect(x - 12, y - 31, 11, 29, '#7a4a28'); rect(x + 1, y - 31, 11, 29, '#7a4a28'); rect(x - 20, y - 3, 40, 5, '#c9c0d0');
        [-19, 17].forEach(dx => rect(x + dx, y - 38, 4, 36, trim));
        if (awning) { rect(x - 26, y - 46, 52, 6, '#33242c'); for (let i = 0; i < 6; i++) { rect(x - 24 + i * 8, y - 45, 8, 10, i % 2 ? '#8a52c4' : '#b884e8'); dot(x - 20 + i * 8, y - 35, 4, i % 2 ? '#8a52c4' : '#b884e8'); } }
      });
    };
    const barn = (x, y) => {
      keepClear(x - 40, y - 80, 110, 90);
      stand(y, () => {
        dot(x + 12, y, 52, '#00000038', 10);
        rect(x + 28, y - 76, 22, 74, '#4a2420'); rect(x + 30, y - 74, 18, 72, '#b8543c'); dot(x + 39, y - 76, 12, '#7a3428', 9); [0, 1, 2].forEach(i => rect(x + 30, y - 58 + i * 18, 18, 3, '#7a3428'));
        rect(x - 30, y - 38, 58, 37, '#4a2420'); rect(x - 28, y - 36, 54, 34, '#c4403a');
        shape([[x - 36, y - 36], [x - 24, y - 60], [x - 1, y - 70], [x + 22, y - 60], [x + 34, y - 36]], '#4a2420'); shape([[x - 31, y - 38], [x - 21, y - 57], [x - 1, y - 66], [x + 19, y - 57], [x + 29, y - 38]], winter ? '#eef5ff' : '#9a3430');
        rect(x - 8, y - 54, 14, 12, '#f4e6cc'); rect(x - 6, y - 52, 10, 8, '#5a2a1c');
        rect(x - 17, y - 28, 32, 27, '#f4e6cc'); rect(x - 15, y - 26, 28, 24, '#8e2f2a'); line([[x - 15, y - 26], [x + 13, y - 2]], 3, '#f4e6cc'); line([[x + 13, y - 26], [x - 15, y - 2]], 3, '#f4e6cc'); rect(x - 2, y - 26, 3, 24, '#f4e6cc');
      });
    };
    const stall = (x, y, a, b) => { keepClear(x - 34, y - 52, 68, 60); stand(y, () => {
      dot(x, y, 34, '#00000033', 8);
      rect(x - 27, y - 40, 4, 40, '#6a3c1c'); rect(x + 23, y - 40, 4, 40, '#6a3c1c'); rect(x - 29, y - 18, 58, 18, '#4a2a14'); rect(x - 27, y - 16, 54, 14, '#c98e50');
      for (let i = 0; i < 9; i++) dot(x - 22 + i * 5.5, y - 20, 3.5, ['#e8483a', '#ffd23f', '#74bd3c', '#ff8a2c', '#b58cf0'][i % 5]);
      shape([[x - 34, y - 34], [x - 24, y - 52], [x + 24, y - 52], [x + 34, y - 34]], '#3a201c');
      for (let i = 0; i < 6; i++) { shape([[x - 31 + i * 10.4, y - 36], [x - 22 + i * 7.6, y - 50], [x - 22 + (i + 1) * 7.6, y - 50], [x - 31 + (i + 1) * 10.4, y - 36]], i % 2 ? b : a); dot(x - 26 + i * 10.4, y - 35, 5, i % 2 ? b : a, 4); }
    }); };
    const gazebo = (x, y) => { keepClear(x - 36, y - 62, 72, 70); stand(y, () => {
      dot(x, y, 36, '#00000033', 9); dot(x, y - 5, 32, '#8d8494', 9); dot(x, y - 8, 28, '#c9c0d0', 7);
      [-25, -9, 9, 25].forEach(dx => { rect(x + dx - 3, y - 38, 6, 32, '#4a2a14'); rect(x + dx - 2, y - 38, 3, 31, '#c98e50'); });
      rect(x - 27, y - 20, 54, 3, '#a0602c');
      shape([[x - 38, y - 36], [x, y - 64], [x + 38, y - 36]], '#3a201c'); shape([[x - 33, y - 38], [x, y - 61], [x + 33, y - 38]], winter ? '#eef5ff' : '#b8763c'); shape([[x, y - 61], [x + 33, y - 38], [x + 8, y - 38]], winter ? '#cfdcee' : '#8a5228'); dot(x, y - 65, 4, '#ffd23f');
    }); };
    const pond = (x, y, rx, ry) => {
      const edge = ragged(Array.from({ length: 12 }, (_, i) => [x + Math.cos(i / 12 * 6.283) * rx, y + Math.sin(i / 12 * 6.283) * ry]), 5);
      water(edge);
      for (let i = 0; i < 7; i++) { const px = x + (rnd() - .5) * rx * 1.3, py = y + (rnd() - .5) * ry * 1.2; dot(px, py, 7, '#2f7a3a', 4); dot(px - 1, py - 1, 5, '#68b84a', 2.6); if (i % 3 === 0) dot(px, py - 3, 3, '#ff9ac0'); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2; rock(x + Math.cos(a) * (rx + 6), y + Math.sin(a) * (ry + 5), 4 + rnd() * 3); }
    };
    // water: banks, shallows, ripples and foam
    function water(pts, sea) {
      clearShape(pts); line([...pts, pts[0]], 18, '#000', mc);
      c.save(); c.lineJoin = 'round';
      trace(c, pts, true); c.lineWidth = 15; c.strokeStyle = '#5c483c'; c.stroke();
      c.lineWidth = 8; c.strokeStyle = '#a08a6c'; c.stroke();
      c.fillStyle = sea ? '#1a7a9c' : '#2493b4'; c.fill(); c.clip();
      trace(c, pts, true); c.lineWidth = 34; c.strokeStyle = '#2a9ab8'; c.stroke(); c.lineWidth = 16; c.strokeStyle = '#46bccc'; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#d8f8f4'; c.stroke();
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), wide = Math.max(...xs) - x0, high = Math.max(...ys) - y0;
      for (let i = 0; i < wide * high / 700; i++) { const x = x0 + rnd() * wide, y = y0 + rnd() * high; rect(x, y, 5 + rnd() * 10, 2, i % 3 ? '#3fa8c4' : '#8fe0e8'); }
      c.restore();
    }
    const river = (pts, width) => {
      line(pts, width + 40, '#000', mc);
      line(pts, width + 14, '#5c483c'); line(pts, width + 7, '#a08a6c'); line(pts, width, '#2493b4'); line(pts, width * .55, '#3fb4cc');
      for (let i = 1; i < pts.length; i++) for (let k = 0; k < 1; k += .14) { const x = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k + (rnd() - .5) * width * .5, y = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k; rect(x, y, 2, 7, '#bdf0f4'); }
    };
    const falls = (x, y, w, h) => {
      for (let i = -w / 2; i < w / 2; i += 4) rect(x + i, y + rnd() * 5, 3, h - rnd() * 7, ['#e8fbff', '#9fe0f0', '#ffffff'][(i / 4 | 0) & 1 ? 0 : (rnd() * 3 | 0)]);
      for (let i = 0; i < 11; i++) dot(x - w / 2 + rnd() * w, y + h + rnd() * 7 - 2, 4 + rnd() * 4, i % 2 ? '#e8fbff' : '#ffffff');
      for (const dx of [-w / 2 - 7, w / 2 + 7]) { rock(x + dx, y + 6, 10); rock(x + dx, y + h - 4, 11); }
    };
    const path = (pts, width = 17) => { line(pts, width + 14, '#000', mc); line(pts, width + 6, winter ? '#9a94a4' : '#8a6234'); line(pts, width, winter ? '#d4d2dc' : '#d6a864'); line(pts, width * .55, winter ? '#e4e4ee' : '#e6bf7e'); };
    const speckle = (pts, width) => { for (let i = 1; i < pts.length; i++) for (let k = 0; k < 1; k += .08) rect(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k + (rnd() - .5) * width * .6, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k + (rnd() - .5) * width * .6, 3, 2, '#b8884c'); };
    const dock = (x, y, w, h) => { keepClear(x - 4, y, w + 8, h); stand(y, () => {
      for (let py = y + 6; py < y + h + 6; py += 20) { rect(x - 3, py, 6, 14, '#4a2a14'); rect(x + w - 3, py, 6, 14, '#4a2a14'); }
      rect(x - 2, y, w + 4, h, '#4a2a14'); for (let py = y + 1; py < y + h - 2; py += 7) { rect(x, py, w, 5, '#bc844a'); rect(x, py, w, 2, '#dca868'); }
      [0, w].forEach(dx => { for (let py = y + 8; py <= y + h; py += 24) { rect(x + dx - 3, py - 11, 6, 12, '#4a2a14'); rect(x + dx - 2, py - 11, 4, 4, '#dca868'); } });
    }); };

    // ---------- ground ----------
    rect(0, 0, W, H, theme.grass);
    for (let i = 0; i < 700; i++) dot(rnd() * W, rnd() * H, 12 + rnd() * 30, i % 2 ? theme.grassD + '55' : theme.grassL + '44', 8 + rnd() * 18);
    for (let i = 0; i < 2600; i++) { const x = rnd() * W, y = rnd() * H; rect(x, y, 2, 4, i % 3 ? theme.grassD : theme.grassL); rect(x + 3, y + 1, 2, 3, theme.grassD); }

    // ---------- sea, beach, rivers ----------
    water(ragged([[-30, 800], [150, 815], [300, 790], [440, 740], [480, 705], [560, 698], [1190, 698], [1230, 780], [1190, 840], [1260, 862], [1400, 840], [1520, 800], [1600, 770], [1640, 700], [1600, 610], [1540, 560], [1420, 570], [1330, 590], [1245, 560], [1238, 520], [1300, 486], [1440, 478], [1560, 470], [1640, 420], [1700, 330], [1790, 270], [1790, 930], [-30, 930]], 8), true);
    const sand = ragged([[1262, 452], [1290, 380], [1300, 320], [1370, 292], [1500, 300], [1600, 290], [1690, 268], [1722, 300], [1668, 380], [1610, 440], [1520, 468], [1420, 466], [1330, 482]], 6);
    if (S.season === 'summer') {
      clearShape(sand); shape(sand, '#d9b374');
      c.save(); trace(c, sand, true); c.clip(); trace(c, sand, true); c.lineWidth = 24; c.strokeStyle = '#e8c88a'; c.stroke(); c.restore();
      shape(sand.map(([x, y]) => [x + (1470 - x) * .07, y + (378 - y) * .1]), '#f2d596');
      for (let i = 0; i < 500; i++) rect(1290 + rnd() * 380, 300 + rnd() * 160, 3, 2, i % 2 ? '#e0bc7c' : '#fbe8b8');
      line([[1330, 478], [1440, 470], [1540, 462], [1620, 432], [1690, 340]], 7, '#effcfa');
    } else clearShape([[1280, 320], [1650, 300], [1630, 460], [1290, 462]]);
    river([[150, -20], [118, 60], [92, 120], [98, 190], [150, 240], [128, 300], [60, 330], [24, 390], [-20, 420]], 30);
    river([[565, 505], [610, 540], [555, 572], [542, 620], [522, 660], [494, 690], [488, 730]], 32);

    // ---------- cliffs and the cave ----------
    const mountain = [[470, -10], [1300, -10], [1250, 60], [1190, 120], [1120, 128], [1060, 175], [820, 175], [760, 120], [640, 105], [560, 70], [500, 55]];
    clearShape(mountain); shape(mountain, winter ? '#9aa4b8' : '#6e5e50');
    [[[480, 20], [640, 40], [760, 28], [850, 42]], [[1030, 40], [1140, 30], [1290, 20]], [[520, 52], [650, 82], [790, 100], [840, 100]], [[1040, 100], [1130, 96], [1230, 55]]].forEach(l => cliff(l, 34));
    cliff([[760, 118], [830, 150], [850, 156]], 34); cliff([[1030, 156], [1070, 150], [1135, 112]], 34);
    for (let i = 0; i < 190; i++) {
      const x = 500 + rnd() * 780, y = rnd() * 150;
      if (Math.abs(x - 940) < 92 && y > 70 || (y > 70 && (x < 780 || x > 1100))) continue;
      rock(x, y, 7 + rnd() * 13);
    }
    for (const [x, y] of [[520, 40], [548, 46], [610, 66], [648, 70], [700, 40], [724, 44], [790, 92], [820, 96], [846, 40], [1040, 44], [1068, 38], [1086, 96], [1118, 92], [1170, 34], [1200, 30], [1236, 52], [900, 40], [985, 38], [742, 92], [660, 28]]) pine(x, y, 17 + rnd() * 7);
    dot(940, 152, 86, '#4a3a36', 82); dot(940, 156, 74, '#8a7058', 70);
    for (let i = 0; i < 26; i++) { const a = Math.PI + i / 25 * Math.PI; rock(940 + Math.cos(a) * 70, 160 + Math.sin(a) * 68, 11 + rnd() * 5); }
    dot(940, 160, 52, '#241628', 56); dot(940, 168, 38, '#120a1c', 44); rect(888, 160, 104, 30, '#241628');
    [[906, 172], [918, 180], [958, 176], [974, 168]].forEach(([x, y], i) => { shape([[x - 7, y + 8], [x, y - 12 - i % 2 * 5], [x + 7, y + 8]], '#4ab8e8'); shape([[x - 2, y + 6], [x, y - 8], [x + 3, y + 6]], '#d8fbff'); });
    [850, 884, 996, 1030].forEach(x => lamp(x, 190, 28));
    [[800, 186, 14], [1066, 180, 17], [1092, 192, 11], [815, 200, 9]].forEach(([x, y, s]) => stand(y, () => { rect(x - 4, y - s, 8, s, '#f4e8d0'); dot(x, y - s - 2, s, '#6a3a9a', s * .7); dot(x, y - s - 4, s * .85, '#a86ad8', s * .5); [-.4, .3].forEach(d => dot(x + d * s, y - s - 5, 2.5, '#f0d8ff')); }));
    falls(112, 62, 32, 48); falls(100, 196, 30, 40); falls(545, 588, 32, 42);
    // terraces: orchard, hill, meadow, beach back wall, lighthouse
    cliff([[170, 205], [330, 215], [420, 205], [515, 215]], 24);
    cliff([[1330, 190], [1400, 205], [1520, 212], [1600, 195], [1700, 215], [1770, 205]], 52);
    cliff([[1290, 262], [1380, 255], [1520, 258], [1640, 245], [1700, 255]], 26);
    cliff([[-10, 700], [90, 712], [200, 705], [300, 715], [390, 690]], 56);
    cliff([[1212, 772], [1240, 808], [1330, 812], [1400, 790], [1500, 775], [1570, 748], [1612, 706]], 42, false);

    // ---------- roads ----------
    // roads run in straight legs on a tile grid, as [width in tiles, corner points]
    const roads = [
      [3, [[198, 396], [198, 414], [700, 414]]], [3, [[348, 205], [348, 414]]],
      [3, [[612, 414], [612, 252], [942, 252]]], [5, [[942, 190], [942, 345]]],
      [3, [[333, 414], [333, 540], [423, 540], [423, 666], [585, 666]]], [3, [[333, 540], [198, 540], [198, 603]]],
      [3, [[639, 414], [639, 585], [1197, 585], [1197, 414], [1296, 414]]], [4, [[942, 450], [942, 684]]],
      [3, [[1197, 414], [1197, 99], [1431, 99], [1431, 135]]], [3, [[1170, 342], [1197, 342]]],
      [3, [[1197, 585], [1197, 666], [1530, 666]]],
    ];
    // Every leg is stamped into one grid first, so junctions merge with no inner edges.
    const TILE = 9, cells = new Set(), on = (i, j) => cells.has(i + ',' + j);
    roads.forEach(([wide, pts]) => pts.slice(1).forEach((b, n) => {
      const a = pts[n], half = wide * TILE / 2;
      const x0 = Math.round((Math.min(a[0], b[0]) - half) / TILE), y0 = Math.round((Math.min(a[1], b[1]) - half) / TILE);
      const x1 = Math.round((Math.max(a[0], b[0]) + half) / TILE), y1 = Math.round((Math.max(a[1], b[1]) + half) / TILE);
      for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) cells.add(i + ',' + j);
      mc.fillRect(x0 * TILE - 8, y0 * TILE - 8, (x1 - x0) * TILE + 16, (y1 - y0) * TILE + 16);
    }));
    // step the outer corners in, and fill the inner ones, so turns look worn rather than ruled
    const list = [...cells].map(k => k.split(',').map(Number));
    const trim = list.filter(([i, j]) => (!on(i - 1, j) || !on(i + 1, j)) && (!on(i, j - 1) || !on(i, j + 1)));
    const fill = [];
    list.forEach(([i, j]) => [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([a, b]) => { if (!on(i + a, j + b) && on(i + a, j) === false && on(i, j + b) === false) return; if (!on(i + a, j) && on(i + a, j + b) && on(i, j + b)) fill.push([i + a, j]); }));
    trim.forEach(([i, j]) => cells.delete(i + ',' + j));
    fill.forEach(([i, j]) => cells.add(i + ',' + j));
    const tiles = [...cells].map(k => k.split(',').map(Number));
    const earth = winter ? '#d4d2dc' : '#e0ac5e';
    tiles.forEach(([i, j]) => rect(i * TILE, j * TILE, TILE + .6, TILE + .6, earth));
    // soft patches and grit, kept inside the road
    tiles.forEach(([i, j]) => {
      const inner = on(i - 1, j) && on(i + 1, j) && on(i, j - 1) && on(i, j + 1), k = rnd();
      if (inner && k < .22) rect(i * TILE - 3, j * TILE - 2, 12 + rnd() * 6, 9, winter ? '#e2e2ec' : '#e9bb70');
      else if (inner && k < .34) rect(i * TILE, j * TILE + 1, 9, 6, winter ? '#c6c4d2' : '#d29a50');
      if (rnd() < .2) rect(i * TILE + rnd() * 6, j * TILE + rnd() * 6, 3, 2, winter ? '#b4b2c0' : '#b87f3e');
    });
    // only the outside of the road gets an edge: a shadow line, then grass leaning over it
    tiles.forEach(([i, j]) => [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => {
      if (on(i + dx, j + dy)) return;
      const x = i * TILE, y = j * TILE, strip = (along, from, size, len) => dy < 0 ? [x + along, y + from, len, size] : dy > 0 ? [x + along, y + TILE - from - size, len, size]
        : dx < 0 ? [x + from, y + along, size, len] : [x + TILE - from - size, y + along, size, len];
      rect(...strip(0, 0, 3, TILE), winter ? '#a8a6b8' : '#b0773a');
      for (let along = 0; along < TILE; along += 3) {
        const depth = 1 + (rnd() * 4 | 0);
        rect(...strip(along, -1, depth, 3), theme.grass);
        if (depth > 2) rect(...strip(along, depth - 2, 1, 2), theme.grassL);
      }
    }));
    // planks where a road crosses the stream
    [[522, 666]].forEach(([x, y]) => { rect(x - 34, y - 18, 68, 36, '#5a341c'); for (let px = x - 32; px < x + 32; px += 8) { rect(px, y - 14, 6, 28, '#c08850'); rect(px, y - 14, 6, 3, '#dcaa6c'); } rect(x - 34, y - 19, 68, 4, '#7a4a28'); rect(x - 34, y + 15, 68, 4, '#7a4a28'); });
    stand(0, () => {});

    // ---------- Chai Market square ----------
    const plaza = [[706, 342], [1150, 342], [1158, 448], [1012, 452], [1000, 472], [880, 472], [868, 452], [696, 446]];
    clearShape(plaza); line([...plaza, plaza[0]], 20, '#000', mc);
    shape(plaza, '#8a7c6c'); c.save(); trace(c, plaza, true); c.clip();
    for (let y = 340, row = 0; y < 476; y += 10, row++) for (let x = 690 + (row % 2) * 7; x < 1165; x += 14) rect(x, y, 12, 8, winter ? ['#dcdce6', '#cccedc', '#e8e8f2'][(x + y) % 3] : ['#d6c6a8', '#c6b494', '#e4d6ba'][(x * 7 + y) % 3]);
    c.restore();
    hall(722, 342, 134, 104, winter ? '#e0e4ec' : '#d8ccb4', '#f4ead4', '#6a7490');
    hall(1115, 342, 92, 94, '#a8806a', '#e4ccb0', '#5a4a6a', true);
    stall(866, 342, '#d9483b', '#fff4e0'); stall(993, 342, '#c4504a', '#ffd23f');
    house(930, 318, 46, 62, '#4a6ab0', '#7a9ad8', '#e8d0a8', { chimney: false });
    stand(392, () => {                                      // fountain
      dot(928, 392, 38, '#00000033', 18); dot(928, 386, 36, '#6a6478', 19); dot(928, 383, 33, '#c9c4d6', 17); dot(928, 383, 27, '#2a9ab8', 13); dot(928, 383, 15, '#5ac8d8', 7);
      rect(923, 352, 10, 30, '#d8d4e4'); dot(928, 354, 15, '#c9c4d6', 6); dot(928, 352, 11, '#5ac8d8', 3.5); rect(926, 335, 4, 18, '#e8fbff');
      [-1, 1].forEach(s => { for (let i = 1; i < 6; i++) dot(928 + s * i * 4.5, 336 + i * i * 1.5, 2.2, '#d8f8ff'); });
    });
    [812, 1045].forEach(x => lamp(x, 418, 54)); [[760, 372], [1100, 372], [730, 430], [1126, 430]].forEach(([x, y]) => lamp(x, y, 30));
    [[755, 350], [775, 352], [800, 350], [1052, 350], [1074, 352], [786, 424], [806, 420], [1062, 424], [1138, 396], [716, 398], [900, 345], [955, 345]].forEach(([x, y], i) => stand(y, () => { rect(x - 8, y - 9, 16, 10, '#4a2a14'); rect(x - 7, y - 8, 14, 8, '#a8683a'); for (let k = 0; k < 5; k++) dot(x - 6 + k * 3, y - 11 - (k % 2) * 3, 3, ['#ff7aa8', '#ffd23f', '#74bd3c', '#e8483a'][(i + k) % 4]); }));
    [[740, 432], [860, 428], [1000, 428], [1110, 436]].forEach(([x, y]) => leafy(x, y, 22));
    fence([[690, 342], [690, 392]]); fence([[1166, 342], [1166, 396]]);

    // gardens, ponds and the Chai houses south of the square
    pond(410, 462, 58, 36); pond(765, 505, 72, 42);
    house(1000, 548, 66, 66, '#b8603c', '#e0905c'); house(1112, 548, 62, 62, '#9a5038', '#c87858');
    fence([[965, 570], [965, 505]]); fence([[1052, 564], [1166, 564]]); fence([[668, 452], [850, 452]]);
    [[548, 468, 30], [858, 548, 30], [660, 480, 20], [880, 505, 22]].forEach(([x, y, s]) => leafy(x, y, s, x === 548 || x === 858 ? theme.bloom : theme.leaf));

    // clipped hedges with blooms round the market gardens
    [[[668, 462], [860, 462]], [[972, 462], [1168, 462]], [[668, 612], [905, 612]], [[980, 612], [1166, 612]], [[905, 478], [905, 548]], [[1170, 470], [1170, 540]], [[648, 332], [680, 332]], [[360, 505], [462, 505]]].forEach(([a, b]) => {
      const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11);
      for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; bush(x, y, 7); if (k % 3 === 0 && !winter) stand(y + 1, () => dot(x, y - 8, 2.8, ['#ff7aa8', '#ffffff', '#ffd23f'][k % 9 / 3])); }
    });
    [[672, 520], [700, 560], [850, 478], [990, 490], [1060, 500], [1140, 490], [1060, 552], [880, 560], [690, 478], [360, 440], [470, 440]].forEach(([x, y]) => flowers(x, y, 12));

    // ---------- home plot, farm and ranch ----------
    keepClear(130, 300, 460, 140);
    house(150, 372, 62, 62, '#8a4a34', '#b4704c', '#c89060', { chimney: false });
    house(307, 376, 80, 94, '#c4403a', '#f06a54');
    barn(525, 362);
    for (let r = 0; r < 5; r++) { const y = 392 + r * 9; rect(214, y, 118, 7, '#7a4c28'); for (let x = 218; x < 330; x += 11) { dot(x, y + 1, 4, '#3f8a30'); if (S.season !== 'winter') dot(x + 2, y, 2, r % 2 ? '#e8483a' : '#ffb020'); } }
    keepClear(205, 385, 135, 55);
    fence([[405, 346], [492, 346]]); fence([[405, 346], [405, 394]]); fence([[405, 396], [478, 396]]); fence([[515, 396], [596, 396]]); fence([[596, 396], [596, 348]]);
    const cow = (x, y, patch) => stand(y, () => { dot(x, y, 15, '#00000033', 4); [-10, -4, 5, 10].forEach(d => rect(x + d, y - 8, 3, 8, '#5a3a2c')); dot(x, y - 13, 15, '#4a2a20', 10); dot(x, y - 13, 13, '#f4ecdc', 8.5); dot(x - 4, y - 15, 5, patch, 4); dot(x + 5, y - 11, 4, patch, 3); dot(x + 15, y - 18, 7, '#4a2a20'); dot(x + 15, y - 18, 5.5, '#f4ecdc'); dot(x + 18, y - 15, 3.5, '#e8a0a0', 2.6); rect(x + 13, y - 21, 2, 2, '#1a1020'); });
    cow(438, 368, '#8a4a28'); cow(474, 386, '#c87838'); cow(552, 384, '#3a2a30');
    const hen = (x, y, body) => stand(y, () => { dot(x, y - 5, 6, '#4a2a20', 5); dot(x, y - 5, 5, body, 4); dot(x + 5, y - 9, 3.2, body); rect(x + 7, y - 9, 3, 2, '#f2a03c'); rect(x + 4, y - 13, 3, 3, '#e8483a'); });
    [[236, 366, '#ffffff'], [250, 376, '#c4503a'], [224, 378, '#ffd860'], [452, 392, '#ffffff'], [575, 372, '#c4503a']].forEach(h => hen(...h));
    leafy(224, 360, 20); lamp(606, 388, 34); leafy(262, 470, 20); leafy(498, 470, 22, theme.bloom);

    // ---------- Mango Orchard ----------
    keepClear(190, 66, 330, 140);
    for (const [y, from, to] of [[100, 232, 330], [112, 396, 500], [142, 212, 330], [168, 390, 500]]) for (let x = from; x < to; x += 33) leafy(x, y, 17, theme.leaf, winter ? null : '#ffa818');
    house(208, 182, 40, 42, '#b8603c', '#e0905c');
    fence([[236, 178], [328, 178]]); fence([[372, 178], [510, 178]]); fence([[236, 122], [322, 122]]); fence([[378, 132], [480, 132]]);
    stand(196, () => { for (let i = 0; i < 7; i++) { rect(334 - i, 182 + i * 6, 30 + i * 2, 5, '#c9c0b0'); rect(334 - i, 187 + i * 6, 30 + i * 2, 2, '#7a7068'); } });

    // ---------- Sunset Hill ----------
    keepClear(1360, 90, 330, 100);
    gazebo(1568, 142);
    fence([[1500, 165], [1550, 184], [1640, 180], [1690, 150]]); fence([[1340, 185], [1470, 190]]);
    leafy(1665, 82, 40, theme.bloom); leafy(1345, 200, 36, theme.bloom); lamp(1510, 140, 30);
    stand(235, () => { for (let i = 0; i < 9; i++) { rect(1486 - i * 3, 144 + i * 8, 34, 6, '#c9c0b0'); rect(1486 - i * 3, 150 + i * 8, 34, 2, '#7a7068'); } });
    [[1400, 130], [1440, 165], [1620, 165]].forEach(([x, y]) => flowers(x, y, 9));

    // ---------- the east area: a different place each season ----------
    if (S.season === 'summer') {
    const planks = [[1290, 408], [1360, 412], [1420, 424], [1476, 430], [1487, 448]];
    stand(1, () => { line(planks, 17, '#8a5c3a'); planks.slice(1).forEach(([x, y], i) => { const [ax, ay] = planks[i], n = Math.round(Math.hypot(x - ax, y - ay) / 8); for (let k = 0; k < n; k++) rect(ax + (x - ax) * k / n, ay + (y - ay) * k / n - 7, 6, 14, '#c08a54'); }); });
    [[1316, 344], [1296, 392], [1356, 322], [1632, 318], [1664, 300], [1600, 322], [1648, 372]].forEach(([x, y]) => palm(x, y));
    [[1286, 448, 12], [1302, 462, 8], [1648, 410, 13], [1664, 392, 9]].forEach(([x, y, size]) => stand(y, () => rock(x, y, size)));
      [[1352, 440, '#e8483a'], [1394, 452, '#2f7ad8'], [1436, 456, '#e8a828'], [1374, 462, '#2fa89a']].forEach(([x, y, col]) => stand(y, () => {
        rect(x - 16, y - 2, 30, 10, col); rect(x - 10, y - 2, 4, 10, '#fff4e8'); rect(x + 2, y - 2, 4, 10, '#fff4e8');
        rect(x - 1, y - 22, 3, 24, '#8a5a30');
        for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff4e8' : col; c.beginPath(); c.moveTo(x, y - 26); c.arc(x, y - 16, 17, Math.PI + i * Math.PI / 5, Math.PI + (i + 1) * Math.PI / 5); c.fill(); }
      }));
      [[1448, 354, '#d9483b'], [1512, 344, '#3f78c0'], [1576, 358, '#e8a828'], [1490, 404, '#4f9a4a'], [1558, 410, '#e0609a']].forEach(([x, y, col]) => stand(y, () => {
        dot(x, y, 24, '#00000028', 6);
        rect(x - 20, y - 18, 40, 18, '#6a3c1c'); rect(x - 18, y - 16, 36, 12, '#b8743e'); rect(x - 21, y - 20, 42, 4, '#dca868');
        rect(x - 18, y - 34, 3, 16, '#6a3c1c'); rect(x + 15, y - 34, 3, 16, '#6a3c1c');
        for (let i = 0; i < 6; i++) { rect(x - 24 + i * 8, y - 40, 8, 9, i % 2 ? '#fff4e0' : col); dot(x - 20 + i * 8, y - 31, 4, i % 2 ? '#fff4e0' : col, 3); }
      }));
      dock(1470, 440, 34, 92);
    } else if (S.season === 'spring') {              // Blossom Park
      pond(1500, 420, 66, 28); gazebo(1370, 392);
      [[1310, 360, 30], [1430, 350, 28], [1580, 356, 32], [1630, 430, 26], [1320, 450, 24], [1420, 462, 20]].forEach(([x, y, size]) => leafy(x, y, size, theme.bloom));
      [[1360, 430], [1440, 400], [1560, 390], [1480, 462], [1600, 400]].forEach(([x, y]) => flowers(x, y, 14));
      fence([[1296, 468], [1400, 478], [1520, 470]]);
    } else if (S.season === 'fall') {                // Banyan Grove
      stand(430, () => {
        dot(1460, 432, 90, '#00000033', 18);
        [-52, -30, 34, 56].forEach(d => { rect(1460 + d, 372, 7, 58, '#6a4428'); rect(1460 + d, 372, 2, 58, '#9a6e48'); });
        rect(1440, 366, 40, 66, '#7a5234'); rect(1444, 366, 9, 66, '#9a6e48'); rect(1470, 366, 8, 66, '#563620');
        [[1394, 358, 50], [1526, 358, 50], [1460, 330, 62], [1430, 376, 40], [1494, 378, 38]].forEach(([x, y, r]) => dot(x, y, r, '#8a4a1c', r * .72));
        [[1392, 350, 38], [1524, 350, 38], [1456, 320, 48], [1462, 366, 36]].forEach(([x, y, r]) => dot(x, y, r, '#c0702a', r * .68));
        for (let i = 0; i < 90; i++) rect(1356 + (i * 53) % 210, 292 + (i * 31) % 100, 5, 5, ['#e49a34', '#ffc44c', '#9a5420'][i % 3]);
      });
      [[1310, 420, 24], [1590, 420, 26], [1630, 350, 22], [1330, 340, 20]].forEach(([x, y, size]) => leafy(x, y, size));
      [[1340, 458], [1362, 466], [1560, 462], [1584, 454], [1330, 470]].forEach(([x, y]) => stand(y, () => { dot(x, y - 6, 10, '#c4601a', 8); dot(x, y - 6, 5, '#f08a30', 8); rect(x - 1, y - 17, 3, 5, '#4f8a3a'); }));
    } else {                                         // Frost Hill
      stand(300, () => { dot(1460, 400, 170, '#c8d8ee', 66); dot(1456, 386, 140, '#e4eefa', 54); dot(1450, 370, 96, '#f6faff', 40); });
      stand(420, () => { dot(1500, 428, 74, '#a8d4f0', 24); dot(1500, 426, 62, '#d4f0ff', 18); line([[1460, 426], [1494, 414]], 3, '#ffffff'); line([[1504, 436], [1542, 424]], 3, '#ffffff'); });
      [[1320, 372], [1350, 350], [1590, 352], [1622, 376], [1306, 440], [1636, 438], [1400, 330], [1530, 326]].forEach(([x, y]) => pine(x, y, 24));
      [[1392, 436], [1600, 462]].forEach(([x, y]) => stand(y, () => { dot(x, y - 9, 13, '#ffffff', 11); dot(x, y - 26, 9, '#ffffff'); rect(x - 4, y - 29, 3, 3, '#2a1a24'); rect(x + 2, y - 29, 3, 3, '#2a1a24'); rect(x, y - 25, 8, 3, '#f2902c'); rect(x - 9, y - 19, 18, 4, '#d9483b'); }));
      stand(386, () => { for (const [x, top, h] of [[1446, 316, 60], [1468, 300, 76], [1490, 324, 52]]) { shape([[x - 12, top + h], [x, top], [x + 12, top + h]], '#9ccce8'); shape([[x - 3, top + h - 8], [x, top + 6], [x + 4, top + h - 8]], '#e8faff'); } });
    }

    // ---------- Thane Creek ----------
    keepClear(560, 600, 620, 100);
    const quay = [[566, 682], [1186, 682], [1186, 712], [566, 712]];
    shape(quay, '#8a7c6c'); rect(566, 682, 620, 20, '#d8bc8c'); for (let x = 568; x < 1184; x += 13) { rect(x, 683, 11, 8, '#e4cca0'); rect(x + 6, 693, 11, 8, '#c8ac7c'); rect(x, 704, 12, 8, '#a89a8a'); }
    [[690, 72, '#b86a3c', '#e09860'], [862, 70, '#c4403a', '#f06a54'], [1005, 58, '#4f8a6a', '#7ab890'], [1090, 76, '#4a6ab0', '#7a9ad8']].forEach(([x, w, a, b]) => house(x, 676, w, 70, a, b));
    [[598, 676], [622, 676], [754, 676], [796, 676], [920, 676], [940, 676], [1046, 676], [1142, 676], [1172, 676]].forEach(([x, y]) => lamp(x, y, 30));
    stand(676, () => { rect(763, 650, 3, 26, '#6a3c1c'); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffd23f' : '#e8483a'; c.beginPath(); c.moveTo(764, 650); c.arc(764, 656, 22, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); c.fill(); } });
    [[640, 66], [736, 56], [968, 60]].forEach(([x, h]) => { dock(x, 708, 30, h); dock(x - 24, 712, 78, 16); });
    dock(570, 712, 24, 30); dock(1140, 710, 24, 30);

    // ---------- Kite Meadow ----------
    const field = ragged([[30, 545], [150, 520], [320, 535], [385, 590], [370, 680], [250, 695], [60, 690], [20, 640]], 8);
    clearShape(field); shape(field, theme.grassL);
    for (let i = 0; i < 700; i++) rect(40 + rnd() * 330, 540 + rnd() * 145, 2, 4, theme.grass);
    gazebo(305, 582);
    [[128, 608, '#4a7ad8', '#e8483a'], [142, 640, '#e8483a', '#ffd23f']].forEach(([x, y, a, b], i) => stand(y + 50, () => { line([[x, y], [x - 14, y + 26], [x - 6, y + 52]], 1.5, '#ffffff'); shape([[x, y - 16], [x + 11, y], [x, y + 14], [x - 11, y]], a); shape([[x, y - 16], [x + 11, y], [x, y]], b); for (let k = 1; k < 4; k++) dot(x + (k % 2 ? 5 : -3) + i, y + 12 + k * 8, 2.5, k % 2 ? a : b); }));
    stand(652, () => { rect(244, 630, 46, 24, '#f4f0e8'); for (let i = 0; i < 6; i++) { rect(244 + i * 8, 630, 4, 24, '#e8483a99'); rect(244, 630 + i * 4, 46, 2, '#e8483a99'); } });
    fence([[40, 692], [150, 700], [260, 690], [372, 676]]); fence([[290, 640], [372, 640]]); leafy(40, 612, 36, theme.bloom);
    [[90, 660], [200, 566], [330, 660], [180, 672], [330, 605], [70, 570]].forEach(([x, y]) => flowers(x, y, 10));

    // ---------- Lighthouse Point ----------
    keepClear(1270, 590, 330, 170);
    house(1524, 682, 60, 58, '#b8483c', '#e87058', '#f4ecdc');
    stand(668, () => {
      const x = 1578, y = 668;
      dot(x + 6, y, 30, '#00000038', 9);
      for (let i = 0; i < 5; i++) shape([[x - 22 + i * 2.2, y - i * 18], [x - 19.8 + i * 2.2, y - (i + 1) * 18], [x + 19.8 - i * 2.2, y - (i + 1) * 18], [x + 22 - i * 2.2, y - i * 18]], i % 2 ? '#f8f4ec' : '#d9483b');
      rect(x - 17, y - 96, 34, 6, '#33242c'); dot(x, y - 106, 28, '#ffe27a30'); rect(x - 11, y - 114, 22, 18, '#ffe27a'); [-11, -2, 8].forEach(d => rect(x + d, y - 114, 3, 18, '#33242c')); shape([[x - 16, y - 114], [x, y - 130], [x + 16, y - 114]], '#b8383a'); dot(x, y - 131, 3, '#ffd23f'); rect(x - 6, y - 20, 12, 20, '#4a2a1c');
    });
    fence([[1300, 725], [1380, 742], [1470, 735]]); fence([[1280, 655], [1352, 640], [1352, 610]]); fence([[1486, 700], [1560, 712]]);
    [[1300, 640, 'p'], [1352, 622, 'p'], [1390, 650, 'p'], [1430, 740, 'l'], [1330, 770, 'p']].forEach(([x, y, k]) => k === 'p' ? pine(x, y, 24) : leafy(x, y, 20));
    [[1268, 760, 16], [1296, 784, 12]].forEach(([x, y, s]) => stand(y, () => rock(x, y, s)));

    // rocks out in the water
    [[1215, 832, 22], [1245, 852, 15], [1190, 850, 11], [1430, 826, 15], [1540, 806, 20], [1580, 790, 12], [1665, 560, 9], [1690, 640, 13], [510, 752, 10], [530, 770, 7], [456, 760, 13], [1640, 735, 18], [1625, 300, 8]].forEach(([x, y, s]) => { dot(x, y + s * .5, s * 1.5, '#d8f8f488', s * .65); rock(x, y, s); });
    const boat = (x, y, sail) => stand(y, () => {
      dot(x, y + 3, 50, '#d8f8f466', 9);
      shape([[x - 42, y - 14], [x + 44, y - 16], [x + 30, y + 4], [x - 30, y + 4]], '#4a2420'); shape([[x - 38, y - 12], [x + 39, y - 13], [x + 28, y + 1], [x - 27, y + 1]], sail ? '#a8683a' : '#c4403a'); rect(x - 36, y - 11, 72, 3, '#f4ecdc');
      if (sail) { rect(x, y - 78, 3, 66, '#4a2a14'); shape([[x + 4, y - 76], [x + 36, y - 20], [x + 4, y - 20]], '#f8f4e8'); shape([[x - 2, y - 66], [x - 28, y - 20], [x - 2, y - 20]], '#e4dccc'); }
      else { rect(x - 16, y - 32, 30, 19, '#f4ecdc'); rect(x - 12, y - 28, 9, 8, '#7fc8ec'); rect(x + 2, y - 28, 9, 8, '#7fc8ec'); rect(x - 18, y - 36, 34, 5, '#c4403a'); rect(x + 8, y - 54, 3, 20, '#4a2a14'); }
    });
    boat(735, 776); boat(1126, 800, true);

    [[1295, 215, 38], [560, 235, 26], [1205, 95, 24], [190, 262, 22], [418, 700, 26]].forEach(([x, y, size]) => leafy(x, y, size, theme.bloom));
    roads.forEach(([, r]) => r.slice(1).forEach(([x, y], i) => { flowers((x + r[i][0]) / 2 + 20, (y + r[i][1]) / 2 + 14, 5); flowers((x + r[i][0]) / 2 - 22, (y + r[i][1]) / 2 - 12, 4); }));

    // ---------- woodland everywhere else ----------
    const blocked = mc.getImageData(0, 0, W, H).data;
    const free = (x, y) => x < 0 || x >= W || y < 0 || y >= H || !blocked[((y | 0) * W + (x | 0)) * 4 + 3];
    for (let y = 22, row = 0; y < H + 30; y += 21, row++) for (let x = (row % 2) * 15 - 6; x < W + 10; x += 30) {
      const px = x + (rnd() - .5) * 17, py = y + (rnd() - .5) * 13, s = 16 + rnd() * 8, k = rnd();
      if (![[0, 0], [-14, -8], [14, -8], [0, -s * 1.6], [0, 6]].every(([dx, dy]) => free(px + dx, py + dy))) continue;
      if (k < .36) pine(px, py, s * 1.05);
      else if (k < .78) leafy(px, py, s);
      else if (k < .8) leafy(px, py, s, theme.bloom);
      else if (k < .9) { bush(px, py, 8 + rnd() * 4); flowers(px + 12, py - 2, 4); }
      else if (k < .94) stand(py, () => rock(px, py - 5, 7));
      else flowers(px, py, 8);
    }
    // small touches in the gaps beside the roads
    for (let i = 0; i < 900; i++) { const x = rnd() * W, y = rnd() * H; if (!free(x, y)) continue; if (i % 3) bush(x, y, 5 + rnd() * 3); else flowers(x, y, 3); }

    standing.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
    // compass rose
    dot(1682, 826, 40, '#12486acc'); dot(1682, 826, 34, '#1b5a80'); 
    shape([[1682, 794], [1689, 819], [1714, 826], [1689, 833], [1682, 858], [1675, 833], [1650, 826], [1675, 819]], '#ffd98a');
    shape([[1682, 794], [1689, 819], [1682, 826]], '#d98a3c'); dot(1682, 826, 5, '#7a4a20');
    [['N', 1682, 784], ['E', 1732, 831], ['S', 1682, 878], ['W', 1632, 831]].forEach(([letter, x, y]) => c.out.push(`<text x="${x}" y="${y}" fill="#fff" stroke="#12304a" stroke-width="3" paint-order="stroke" font-family="Trebuchet MS,sans-serif" font-size="18" font-weight="700" text-anchor="middle">${letter}</text>`));
    return c.svg(W, H);
  }

  let cached = null;
  function open() {
    const pct = (x, y) => `left:${(x / W * 100).toFixed(2)}%;top:${(y / H * 100).toFixed(2)}%`;
    const place = (name, tx, ty) => {
      if (doorOf[name]) [name, tx, ty] = doorOf[name];
      const box = AREAS[name], m = MAPS[name];
      return box ? [box[0] + (box[2] - box[0]) * tx / m.w, box[1] + (box[3] - box[1]) * ty / m.h] : null;
    };
    const here = place(S.map, (S.x + 8) / T, (S.y + 12) / T), step = Guide.step().at, goal = step && place(step[0], step[1] + .5, step[2] + .5);
    const season = { spring: '🌸', summer: '🌴', fall: '🍂', winter: '❄️' }[S.season];
    const names = [['orchard', '🥭', 358, 46], ['cave', '🪲', 922, 42], ['hill', '🌄', 1426, 73], ['home', '🏠', 326, 255], ['town', '🏪', 924, 237], ['wild', season, 1471, 292], ['meadow', '🪁', 186, 506], ['creek', '⛵', 888, 590], ['point', '🗼', 1421, 584]]
      .map(([name, icon, x, y]) => {
        const all = NOTES.filter(n => n[0] === name).length, found = NOTES.filter((n, i) => n[0] === name && S.notes[i]).length;
        return `<span class="vm-name" style="${pct(x, y)}">${icon} ${MAPS[name].name}${all ? ` <small>${found}/${all}</small>` : ''}</span>`;
      }).join('');
    const spots = [['Farm', 198, 304], ['Ranch', 456, 304], ['University', 710, 232], ['Studio', 1114, 232], ['Chai', 1052, 478]].map(([label, x, y]) => `<span class="vm-spot" style="${pct(x, y)}">${label}</span>`).join('');
    const box = modal(`<h2>Valley map</h2><div class="vm" style="--ratio:${(W / H).toFixed(3)}"><img class="vm-art" alt="Map of the valley">${names}${spots}${goal ? `<i class="vm-goal" style="${pct(...goal)}" title="Your next goal"></i>` : ''}${here ? `<img class="vm-you" style="${pct(...here)}" alt="You are here">` : ''}</div><p class="note center">Your face: you are here. Yellow marker: your next goal. Numbers: design notes found.</p>`, [['Close', closeModal, 'primary']]);
    box.classList.add('wide', 'atlas');
    if (cached?.season !== S.season) {
      if (cached) URL.revokeObjectURL(cached.url);
      cached = { season: S.season, url: URL.createObjectURL(new Blob([paint()], { type: 'image/svg+xml' })) };
    }
    box.querySelector('.vm-art').src = cached.url;
    const you = box.querySelector('.vm-you');
    if (you) you.src = Art.portrait('you', S.look);
  }
  return { open, paint };
})();
function worldMap() { ValleyMap.open(); }
