// An evening walk on Juhu Beach: sunset sky, lapping surf, lit stalls, couples,
// families, a balloon seller, a corn cart, a horse ride and a dog on the sand.
const Juhu = (() => {
  const here = () => S.map === 'wild' && S.season === 'summer';
  // 0 by day, rising from 4:30 pm; `sunset` peaks around 6:30 and fades into night
  const lit = () => Math.max(0, Math.min(1, (S.time - 990) / 60));
  const sunset = () => Math.max(0, 1 - Math.abs(S.time - 1110) / 150);
  const SHORE = BEACH.shore * T, LAMPS = [[2, 10], [10, 13], [19, 13], [26, 10], [14, 5], [6, 9]].map(spread);

  const W = (shirt, pants, extra = {}) => ({ skin: '#d99a6c', hair: '#17121f', shirt, pants, style: 'short', ...extra });
  const F = (shirt, pants, extra = {}) => ({ gender: 'female', skin: '#e8b48a', hair: '#241509', shirt, pants, style: 'long', outfit: 'skirt', ...extra });
  // groups that stroll together: who, row (in tiles), pace, starting offset
  const GROUPS = [
    { people: [W('#2f5f9e', '#2b2b38'), F('#e8483a', '#8a2f4a')], row: 12.9, pace: 62, from: 0, say: ['SO NICE', 'COOL BREEZE'] },
    { people: [F('#ffcf4a', '#5a2f5c', { style: 'bun' }), W('#4f9a3a', '#3d4a6b', { beard: 'full' })], row: 7.2, pace: 78, from: 190, say: ['LOOK THE SUN', 'LETS SIT'] },
    { people: [W('#7b61ff', '#35304f'), F('#2f9a8c', '#3d4a6b', { style: 'pony' }), W('#ff7aa8', '#2b2b38', { style: 'spiky' })], row: 9.4, pace: 90, from: 330, say: ['ICE GOLA', 'ONE MORE ROUND'] },
  ];

  const span = (BEACH.w - 1) * T;
  const pace = (speed, from) => { const k = (last / speed + from) % (span * 2); return { x: Math.round(k < span ? k : span * 2 - k), face: k < span ? 'right' : 'left' }; };
  const walker = (look, x, y, face, offset) => {
    cx.fillStyle = '#00000030'; cx.fillRect(x + 3, y + 14, 10, 3);
    cx.drawImage(Art.person('stroll', look, face, last / 190 + offset, true), x - 8, y - 9);
  };
  const px = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };

  function horse(x, y, face) {
    const f = face === 'right' ? 1 : -1, trot = (last / 160 | 0) % 2;
    const at = (dx, dy, w, h, c) => px(x + 12 + (f > 0 ? dx : -dx - w), y + dy, w, h, c);
    px(x, y + 16, 28, 3, '#00000030');
    [[-9, trot], [-5, 1 - trot], [5, trot], [9, 1 - trot]].forEach(([dx, up]) => at(dx, 9, 3, 8 - up * 2, '#6a3a1e'));
    at(-11, 2, 23, 9, '#9a5a2c'); at(8, -6, 6, 12, '#9a5a2c'); at(10, -8, 9, 6, '#9a5a2c'); at(15, -4, 4, 2, '#6a3a1e');
    at(10, -10, 2, 3, '#6a3a1e'); at(7, -6, 3, 11, '#3a2010'); at(-14, 2, 3, 9, '#3a2010'); at(14, -6, 1, 1, '#1a1024');
    at(-5, 1, 11, 5, '#d9483b'); at(-5, 5, 11, 1, '#ffd75e');
    cx.drawImage(Art.person('rider', W('#ffffff', '#c4447a', { style: 'spiky' }), face, last / 300), 0, 0, 32, 22, x - 4, y - 20 + trot, 32, 22);
  }

  function actors(list) {
    if (!here()) return;
    // street lamps and the lights strung over every stall
    LAMPS.forEach(([x, y]) => list.push({ z: y * T + 14, f: () => cx.drawImage(Art.prop('lamp'), x * T, y * T - 16) }));
    if (beachTime() !== 'evening') return;
    GROUPS.forEach((group, n) => {
      const { x, face } = pace(group.pace, group.from), y = by(group.row) * T;
      list.push({ z: y + 15, f: () => {
        group.people.forEach((look, i) => walker(look, x + i * 10, y + (i % 2), face, i + n));
        if ((last / 4200 + n | 0) % 3 === 0) Chat.offer(group.say[(last / 12600 | 0) % group.say.length], x + 10, y - 28);
      } });
    });
    // balloon seller
    const b = pace(150, 120), oy = by(8) * T + 6;
    list.push({ z: oy + 15, f: () => {
      walker(W('#e0842b', '#5a3a30', { hat: 'cap' }), b.x, oy, b.face, 4);
      [['#ff5c7a', -6, -34], ['#ffd23f', 3, -42], ['#5ac8ff', 12, -33], ['#8ad86a', -1, -28], ['#c79bff', 9, -26]].forEach(([c, dx, dy], i) => {
        const sway = Math.sin(last / 600 + i) * 2, tx = b.x + dx + sway, ty = oy + dy;
        cx.strokeStyle = '#ffffff88'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(b.x + 12, oy + 4); cx.lineTo(tx + 4, ty + 9); cx.stroke();
        px(tx + 1, ty, 6, 9, c); px(tx, ty + 2, 8, 5, c); px(tx + 2, ty + 2, 2, 2, '#ffffff');
      });
    } });
    // a child running with a light-up toy, and a dog chasing
    const k = pace(38, 500), ky = by(11) * T;
    list.push({ z: ky + 15, f: () => {
      walker(W('#ffd23f', '#2f5f9e'), k.x, ky, k.face, 2);
      ['#ff5c7a', '#5ac8ff', '#8ad86a', '#ffe14d'].forEach((c, i) => { const a = last / 90 + i * 1.57; px(k.x + 13 + Math.cos(a) * 4, ky - 2 + Math.sin(a) * 4, 2, 2, c); });
      const dx = k.x + (k.face === 'right' ? -22 : 22), hop = (last / 120 | 0) % 2;
      px(dx, ky + 14, 12, 3, '#00000030'); px(dx + 1, ky + 7 - hop, 10, 6, '#c98a3a');
      px(dx + (k.face === 'right' ? 9 : -2), ky + 3 - hop, 5, 6, '#c98a3a'); px(dx + (k.face === 'right' ? 9 : 0), ky + 2 - hop, 2, 3, '#7a4a1c');
      px(dx + (k.face === 'right' ? -2 : 11), ky + 5 - hop, 3, 2, '#c98a3a'); [2, 8].forEach(l => px(dx + l, ky + 13 - hop, 2, 3 - hop, '#7a4a1c'));
      px(dx + (k.face === 'right' ? 12 : -1), ky + 5 - hop, 1, 1, '#1a1024');
    } });
    // the horse ride along the water's edge
    const h = pace(48, 260);
    list.push({ z: SHORE - 2 * T + 14, f: () => horse(h.x, SHORE - 2 * T + 12, h.face) });
    // roasted corn cart with glowing coals
    list.push({ z: by(7) * T + 15, f: () => {
      const x = bx(15) * T, y = by(7) * T;
      walker(F('#c4447a', '#5a2f5c', { style: 'bun' }), x - 12, y - 4, 'right', 1);
      px(x, y + 4, 24, 8, '#8a4f2a'); px(x, y + 4, 24, 2, '#c98a52'); px(x + 3, y + 12, 4, 4, '#2a1a24'); px(x + 17, y + 12, 4, 4, '#2a1a24');
      px(x + 3, y + 1, 12, 3, '#3a2a30'); for (let i = 0; i < 4; i++) px(x + 4 + i * 3, y + 2, 2, 1, (last / 160 + i | 0) % 2 ? '#ff6a1c' : '#ffb02e');
      [[5, '#ffd23f'], [10, '#e8a81c']].forEach(([i, c]) => px(x + i, y - 1, 3, 2, c)); [17, 20].forEach(i => px(x + i, y, 2, 4, '#ffd23f'));
      for (let i = 0; i < 3; i++) { const s = (last / 900 + i / 3) % 1; px(x + 8 + Math.sin(s * 5) * 3, y - 2 - s * 16, 2, 2, `rgba(230,225,235,${.7 * (1 - s)})`); }
      if ((last / 3800 | 0) % 2) Chat.offer('BHUTTA', x + 12, y - 22);
    } });
  }

  // surf that slides up and down the sand, day and night
  function surf(list) {
    if (!here()) return;
    list.push({ z: SHORE - 8, f: () => {
      const reach = Math.round(Math.sin(last / 1100) * 4) - 3;
      for (let x = 0; x < BEACH.w * T; x += 4) {
        if (x >= bx(15) * T && x < (bx(15) + 2) * T) continue;   // the pier
        const y = SHORE + reach + Math.round(Math.sin(x / 19 + last / 700) * 2);
        px(x, y, 4, SHORE - y + 2, 'rgba(90,180,230,.55)'); px(x, y, 4, 2, '#ffffffdd');
        if ((x / 4 + (last / 300 | 0)) % 7 === 0) px(x, y - 3, 2, 1, '#ffffffaa');
      }
    } });
  }

  // drawn over the shaded scene: the sunset wash, the sun on the sea and every lamp
  let glow;
  function sky(camX, camY) {
    if (!here() || !lit()) return;
    const dusk = sunset(), on = lit();
    if (dusk > 0) {
      const g = cx.createLinearGradient(0, 0, 0, VH);
      g.addColorStop(0, `rgba(255,120,60,${.30 * dusk})`); g.addColorStop(.55, `rgba(255,90,130,${.18 * dusk})`); g.addColorStop(1, `rgba(120,60,170,${.24 * dusk})`);
      cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
    }
    if (!glow) {
      glow = document.createElement('canvas'); glow.width = glow.height = 64;
      const c = glow.getContext('2d'), g = c.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,200,100,.55)'); g.addColorStop(1, 'rgba(255,170,70,0)');
      c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    }
    cx.save(); cx.translate(-camX, -camY); cx.globalCompositeOperation = 'lighter';
    // the setting sun's path across the water
    if (dusk > 0) for (let row = 0; row < 14; row++) {
      const w = 10 + row * 4 + Math.sin(last / 260 + row) * 8, x = bx(21) * T - w / 2 + Math.sin(last / 500 + row * 2) * 5;
      if (row % 2 === 0 || (last / 220 + row | 0) % 3) px(x, SHORE + 4 + row * 4, Math.round(w), 2, `rgba(255,${150 + row * 4},60,${.55 * dusk})`);
    }
    cx.globalAlpha = on * (.25 + .5 * Math.max(0, Math.min(1, (S.time - 1020) / 240)));   // softer while the sky is still bright
    LAMPS.forEach(([x, y]) => cx.drawImage(glow, x * T - 24, y * T - 42));
    BEACH_STALLS.forEach(([, x, y]) => {
      cx.drawImage(glow, x * T - 8, y * T - 34);
      for (let i = 0; i < 8; i++) px(x * T + 3 + i * 6, y * T - 9 + (i % 2), 2, 2, ['#ffe9a0', '#ff9aa8', '#9ae8ff'][(i + (last / 500 | 0)) % 3]);
    });
    cx.restore();
  }

  return { actors, surf, sky };
})();
