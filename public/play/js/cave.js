// The Bug Cave, brought to life: glowing mushrooms, glowing crystals, dripping water and drifting dust.
const CaveLife = (() => {
  const SHROOMS = [[3, 8], [20, 8], [8, 13], [15, 13], [10, 4], [21, 11], [2, 11], [13, 6]];
  const GLOW = [[2, 4, '#8f6bff'], [21, 13, '#6bd0ff'], [14, 3, '#8f6bff'], [2, 13, '#6bd0ff'], [3, 2, '#b08cff'], [8, 2, '#d8a0ff'], [15, 2, '#6bd0ff'], [20, 2, '#b08cff']];
  const PUDDLES = [[7, 9], [16, 8], [11, 12]];
  const dust = Array.from({ length: 26 }, (_, i) => ({ x: (i * 97) % 384, y: (i * 53) % 256, s: .3 + (i % 5) * .12, p: i * 1.7 }));
  const on = () => S.map === 'cave';
  const shroom = (g, x, y, pulse) => {
    g.fillStyle = '#e8f5ff'; g.fillRect(x + 7, y + 9, 2, 5);                                      // stalk
    g.fillStyle = '#1f6b8a'; g.fillRect(x + 4, y + 6, 8, 4); g.fillRect(x + 5, y + 5, 6, 1);       // cap
    g.fillStyle = `rgba(150,240,255,${.6 + pulse * .4})`; g.fillRect(x + 5, y + 7, 1, 1); g.fillRect(x + 8, y + 6, 1, 1); g.fillRect(x + 10, y + 8, 1, 1);
    g.fillStyle = '#12384a'; g.fillRect(x + 4, y + 9, 8, 1);
  };
  function actors(list) {
    if (!on()) return;
    SHROOMS.forEach(([tx, ty], i) => list.push({ z: ty * T + 10, f: () => shroom(cx, tx * T, ty * T - 4, (Math.sin(performance.now() / 700 + i) + 1) / 2) }));
    PUDDLES.forEach(([tx, ty], i) => list.push({ z: ty * T, f: () => {
      const t = ((performance.now() + i * 1300) % 3600) / 3600, x = tx * T + 8, y = ty * T + 9;
      cx.fillStyle = '#2a4a6a99'; cx.fillRect(x - 6, y - 1, 12, 4); cx.fillStyle = '#6a9ac455'; cx.fillRect(x - 4, y, 7, 1);
      cx.strokeStyle = `rgba(190,225,255,${(1 - t) * .8})`; cx.lineWidth = 1; cx.strokeRect(Math.round(x - 2 - t * 5) + .5, Math.round(y - t * 1.5) + .5, Math.round(4 + t * 10), Math.round(1 + t * 3));
      if (t < .08) { cx.fillStyle = '#cfe8ff'; cx.fillRect(x, y - 14 + t * 160, 1, 3); }              // the drop falling in
    } }));
  }
  // lights and dust go over the darkness, so the cave glows
  function overlay(camX, camY) {
    if (!on()) return;
    const t = performance.now();
    cx.save(); cx.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, col, a) => { const g = cx.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, col + a); g.addColorStop(1, col + '00'); cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2); };
    SHROOMS.forEach(([tx, ty], i) => glow(tx * T + 8 - camX, ty * T + 4 - camY, 22 + Math.sin(t / 700 + i) * 3, '#5fd8ff', '40'));
    GLOW.forEach(([tx, ty, col], i) => glow(tx * T + 8 - camX, ty * T + 6 - camY, 30 + Math.sin(t / 900 + i * 2) * 4, col, '44'));
    cx.restore();
    cx.fillStyle = 'rgba(210,230,255,.55)';
    dust.forEach(d => { const x = Math.round(((d.x + t / 40 * d.s + Math.sin(t / 1200 + d.p) * 6) % 400 + 400) % 400 - 8), y = Math.round(((d.y - t / 70 * d.s) % 300 + 300) % 300 - 6); cx.fillRect(x, y, 1, 1); });
  }
  return { actors, overlay };
})();
