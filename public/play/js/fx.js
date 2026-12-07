// Polish: particles, floating text, screen fade, scenery and the quest guide.
const FX = (() => {
  let bits = [], texts = [], fade = 0;
  const flower = c => Art.flower(c);
  const fence = () => Art.prop('fence'), lamp = () => Art.prop('lamp');

  const LAMPS = { home: [[9, 10], [20, 10]], town: [[7, 9], [20, 9], [15, 15], [29, 14]], creek: [[17, 7], [9, 7], [25, 7], [2, 10]] };
  function decorate() {
    const colors = ['#ff7aa8', '#ffffff', '#b58cf0', '#ff9d4d'];
    ['home', 'town', 'creek'].forEach(name => {
      const m = MAPS[name]; m.decor = [];
      for (let i = 0; i < 30; i++) {
        const x = (i * 53 + 7) % (m.w - 4) + 2, y = (i * 29 + 11) % (m.h - 4) + 2;
        if (m.t[y][x].startsWith('grass') && !m.solid.has(x + ',' + y)) m.decor.push({ x, y, c: colors[i % 4] });
      }
      LAMPS[name].forEach(([x, y]) => obj(m, lamp, x, y, 1, 1));
    });
    for (let x = 11; x <= 20; x++) obj(MAPS.home, fence, x, 17, 1, 1);
    const barrel = () => Art.prop('barrel');
    [['home', 10, 15], ['home', 21, 12], ['town', 11, 8], ['town', 22, 8], ['town', 6, 13], ['town', 29, 10], ['creek', 12, 7], ['creek', 18, 7]]
      .forEach(([m, x, y]) => { if (!MAPS[m].solid.has(x + ',' + y)) obj(MAPS[m], barrel, x, y, 1, 1); });
  }

  function burst(x, y, color, n = 10) {
    if (lite()) n = Math.ceil(n / 3);
    for (let i = 0; i < n && bits.length < 120; i++) bits.push({ x, y, vx: Math.random() * 60 - 30, vy: -Math.random() * 60 - 10, life: .5 + Math.random() * .3, color });
  }
  const text = (x, y, str, color = '#fff') => texts.push({ x, y, str, color, life: 1.2 });
  function update(dt) {
    fade = Math.max(0, fade - dt * 2.5);
    bits.forEach(b => { b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 160 * dt; });
    texts.forEach(t => { t.life -= dt; t.y -= 14 * dt; });
    bits = bits.filter(b => b.life > 0); texts = texts.filter(t => t.life > 0);
  }
  function world(cx) {
    bits.forEach(b => { cx.fillStyle = b.color; cx.fillRect(b.x | 0, b.y | 0, 2, 2); });
    texts.forEach(t => PixelText.draw(cx, t.str, t.x, t.y - 7, t.color, '#2a1a24'));
  }
  // The lamp glow is painted once and reused, instead of building gradients every frame.
  let glow;
  function lights(cx, camX, camY, night) {
    if (night <= 0 || !LAMPS[S.map]) return;
    if (!glow) {
      glow = document.createElement('canvas'); glow.width = glow.height = 80;
      const c = glow.getContext('2d'), g = c.createRadialGradient(40, 40, 2, 40, 40, 40);
      g.addColorStop(0, 'rgba(255,200,90,.5)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      c.fillStyle = g; c.fillRect(0, 0, 80, 80);
    }
    cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = night;
    LAMPS[S.map].forEach(([x, y]) => {
      const px = x * 16 - 32 - camX, py = y * 16 - 50 - camY;
      if (px > -80 && py > -80 && px < VW && py < VH) cx.drawImage(glow, px, py);
    });
    cx.restore();
  }

  // ---------- quest guide ----------
  // Breadth-first search over map exits: returns the exit to take next.
  function nextExit(from, to) {
    const queue = MAPS[from].exits.map(e => [e, e]), seen = new Set([from]);
    while (queue.length) {
      const [e, first] = queue.shift();
      if (e.to === to) return first;
      if (!seen.has(e.to)) { seen.add(e.to); MAPS[e.to].exits.forEach(n => queue.push([n, first])); }
    }
  }
  function guide(cx, camX, camY, time) {
    const at = (curStep || Guide.step()).at;
    if (!at) return;
    let [name, x, y] = at;
    if (name !== S.map) { const e = nextExit(S.map, name); if (!e) return; x = e.x + (e.w - 1) / 2; y = e.y + (e.h - 1) / 2; }
    const sx = x * 16 + 8 - camX, sy = y * 16 - camY;
    const top = VH * .22, bottom = VH * .74;
    const off = sx < 12 || sx > VW - 12 || sy < 20 || sy > VH - 20;
    const px = Math.max(16, Math.min(VW - 16, sx)), py = Math.max(top, Math.min(bottom, sy - 14));
    if (name === S.map) { cx.strokeStyle = (time / 300 & 1) ? '#ffd23f' : '#fff'; cx.lineWidth = 1; cx.strokeRect(Math.round(x) * 16 - camX + .5, Math.round(y) * 16 - camY + .5, 15, 15); }
    if (!off && Math.hypot(x * 16 - S.x, y * 16 - S.y) < 28) return;
    cx.save(); cx.translate(px, (off ? py : sy - 16 + Math.sin(time / 180) * 3));
    cx.rotate(off ? Math.atan2(sy - py, sx - px) - Math.PI / 2 : 0);
    const shape = (s, c) => { cx.fillStyle = c; cx.beginPath(); cx.moveTo(-s, -s); cx.lineTo(s, -s); cx.lineTo(0, s); cx.fill(); };
    shape(8, '#2a1a24'); shape(5, '#ffd23f'); cx.restore();
  }

  return {
    decorate, flower, burst, text, update, world, lights, guide, nextExit, LAMPS,
    fadeIn: () => { fade = 1; },
    overlay(cx) { if (fade > 0) { cx.fillStyle = `rgba(18,12,24,${fade})`; cx.fillRect(0, 0, VW, VH); } },
  };
})();
