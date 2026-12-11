// The festival-stall game on the east road: a proper little arcade game.
// Lock the aim sideways, then up and down, and throw at targets sliding along three shelves.
const Arcade = (() => {
  const W = 360, H = 220;
  const THEME = {
    spring: { sky: '#ffe6ef', awning: '#ff7aa8', prize: 'ring', projectile: 'ring', hit: ['#ff7aa8', '#ffffff', '#ffd23f'] },
    summer: { sky: '#d8f0ff', awning: '#3f9ae0', prize: 'coconut', projectile: 'ball', hit: ['#8a5530', '#ffffff', '#e8c88a'] },
    fall: { sky: '#fff0d0', awning: '#e8791e', prize: 'pumpkin', projectile: 'pumpkin', hit: ['#e8791e', '#ffd23f', '#6a3a1c'] },
    winter: { sky: '#e8f0ff', awning: '#7b9ae0', prize: 'board', projectile: 'snow', hit: ['#ffffff', '#cfe4ff', '#e8483a'] },
  };
  const ROWS = [{ y: 72, r: 15, pts: 10, v: 46 }, { y: 112, r: 11, pts: 25, v: -74 }, { y: 150, r: 8, pts: 50, v: 108 }];

  function play(game, season, done) {
    const th = THEME[season] || THEME.spring, shots = 5;
    const box = modal(`<h2 class="center">${game.name}</h2><p class="center" style="margin:.2em 0">${game.line}<br><small>Press <b>${game.verb}</b> (or E / Space) to lock the aim across, then up and down. ${shots} throws.</small></p>
      <canvas id="arc" width="${W}" height="${H}" style="width:100%;max-width:30em;image-rendering:pixelated;border:.25em solid #2a1208;background:${th.sky}"></canvas>`,
      [['Leave', () => end(false)], [game.verb, fire, 'primary']], false);
    const c = $('arc'), g = c.getContext('2d');
    const targets = ROWS.map((r, i) => ({ ...r, x: 60 + i * 90, dir: r.v > 0 ? 1 : -1, down: 0 }));
    let phase = 'x', ax = 0, ay = 0, dx = 1, dy = 1, shot = 0, score = 0, streak = 0, fly = null, parts = [], pops = [], last = performance.now(), alive = true, raf = 0, wait = 0;
    const speed = () => 150 + shot * 28;

    function fire() {
      if (!alive || wait > 0) return;
      if (phase === 'x') { phase = 'y'; ay = H - 40; Sound.play('pick'); return; }
      if (phase === 'y') { phase = 'fly'; fly = { t: 0, x0: W / 2, y0: H + 10, x1: ax, y1: ay }; Sound.play('hit'); }
    }
    const onKey = e => { if (!alive) return; const k = e.key.toLowerCase(); if (['e', ' ', 'enter'].includes(k)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) fire(); } if (k === 'escape') { e.preventDefault(); e.stopImmediatePropagation(); end(false); } };
    addEventListener('keydown', onKey, true);
    function end(finished) {
      if (!alive) return; alive = false; clearInterval(raf); removeEventListener('keydown', onKey, true);
      closeModal(); if (finished) done(score);
    }
    function burst(x, y, n = 14) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = 40 + Math.random() * 90; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: .6 + Math.random() * .4, col: th.hit[i % th.hit.length] }); } }

    function resolve() {
      const t = targets.filter(t => !t.down).map(t => ({ t, d: Math.hypot(t.x - ax, t.y - ay) })).sort((a, b) => a.d - b.d)[0];
      shot++; wait = .9;
      if (t && t.d <= t.t.r + 3) {
        const centre = t.d <= t.t.r * .4, pts = Math.round(t.t.pts * (centre ? 1.5 : 1) * (1 + Math.min(streak, 3) * .25));
        streak++; score += pts; t.t.down = 1.2; burst(t.t.x, t.t.y, 20); Sound.play('win');
        pops.push({ x: ax, y: ay - 8, text: (centre ? 'BULLSEYE +' : '+') + pts, life: 1.2, col: centre ? '#ffd23f' : '#ffffff' });
      } else { streak = 0; Sound.play('bad'); burst(ax, ay, 6); pops.push({ x: ax, y: ay - 8, text: 'MISS', life: 1, col: '#e8483a' }); }
    }

    function drawTarget(t) {
      const x = Math.round(t.x), y = Math.round(t.y), r = t.r;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - r, y + r - 1, r * 2, 3);
      if (t.down) { g.globalAlpha = Math.max(0, 1 - (1.2 - t.down) * 3); }
      const kind = th.prize;
      if (kind === 'coconut') { g.fillStyle = '#5a3418'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#8a5530'; g.beginPath(); g.arc(x - 1, y - 1, r - 2, 0, 7); g.fill(); g.fillStyle = '#2a1208'; [[-3, -2], [3, -2], [0, 2]].forEach(([a, b]) => g.fillRect(x + a * r / 8 - 1, y + b * r / 8 - 1, 2, 2)); g.fillStyle = '#c9a070'; g.fillRect(x - r / 2, y - r / 2, 3, 2); }
      else if (kind === 'pumpkin') { g.fillStyle = '#b84a10'; g.beginPath(); g.ellipse(x, y + 1, r, r * .85, 0, 0, 7); g.fill(); g.fillStyle = '#f08a28'; g.beginPath(); g.ellipse(x - 1, y, r * .8, r * .78, 0, 0, 7); g.fill(); g.fillStyle = '#b84a10'; g.fillRect(x - 1, y - r, 1, r * 1.7); g.fillStyle = '#3f8a3a'; g.fillRect(x - 1, y - r - 2, 3, 3); }
      else if (kind === 'ring') { [['#ffffff', r], ['#ff7aa8', r * .75], ['#ffffff', r * .5], ['#ffd23f', r * .25]].forEach(([col, rad]) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }); g.strokeStyle = '#2a1208'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
      else { [['#ffffff', r], ['#e8483a', r * .75], ['#ffffff', r * .5], ['#3f6ad0', r * .25]].forEach(([col, rad]) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }); g.strokeStyle = '#2a1208'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); }
      g.globalAlpha = 1;
    }

    function drawProjectile(x, y, s) {
      const k = th.projectile; g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, Math.min(H - 6, y + 12), 8, 2);
      if (k === 'ring') { g.strokeStyle = '#ffd23f'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 9 * s, 5 * s, 0, 0, 7); g.stroke(); g.lineWidth = 1; }
      else if (k === 'pumpkin') { g.fillStyle = '#f08a28'; g.beginPath(); g.arc(x, y, 6 * s, 0, 7); g.fill(); g.fillStyle = '#3f8a3a'; g.fillRect(x - 1, y - 8 * s, 2, 3); }
      else if (k === 'snow') { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, 5 * s, 0, 7); g.fill(); g.fillStyle = '#cfe4ff'; g.fillRect(x - 1, y, 3, 2); }
      else { g.fillStyle = '#e8483a'; g.beginPath(); g.arc(x, y, 5 * s, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y - 2, 2, 2); }
    }

    function frame(now) {
      if (!alive) return;
      const dt = Math.min(.05, (now - last) / 1000); last = now; wait = Math.max(0, wait - dt);
      targets.forEach(t => { if (t.down > 0) { t.down -= dt; if (t.down <= 0) { t.down = 0; t.x = t.dir > 0 ? 20 : W - 20; } return; } t.x += t.dir * Math.abs(t.v) * dt * (1 + shot * .08); if (t.x > W - 16) t.dir = -1; if (t.x < 16) t.dir = 1; });
      if (phase === 'x') { ax += dx * speed() * dt; if (ax > W - 6) { ax = W - 6; dx = -1; } if (ax < 6) { ax = 6; dx = 1; } }
      if (phase === 'y') { ay += dy * speed() * .8 * dt; if (ay > H - 40) { ay = H - 40; dy = -1; } if (ay < 50) { ay = 50; dy = 1; } }
      if (phase === 'fly') { fly.t += dt / .42; if (fly.t >= 1) { phase = shot + 1 >= shots ? 'over' : 'x'; resolve(); fly = null; if (shot >= shots) { phase = 'over'; wait = 1.6; } else { phase = 'x'; ax = 0; dx = 1; } } }
      if (phase === 'over' && wait <= 0) return end(true);
      // backdrop
      g.fillStyle = th.sky; g.fillRect(0, 0, W, H);
      g.fillStyle = '#c98a4e'; g.fillRect(0, 30, W, H); for (let y = 36; y < H; y += 14) { g.fillStyle = '#b8743e'; g.fillRect(0, y, W, 1); }
      for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#fff6e2' : th.awning; g.fillRect(i * 30, 0, 30, 28); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(i * 30, 24, 30, 4); }
      ROWS.forEach(r => { g.fillStyle = '#5a2e18'; g.fillRect(0, r.y + r.r + 3, W, 5); g.fillStyle = '#8a5530'; g.fillRect(0, r.y + r.r + 3, W, 2); });
      targets.forEach(drawTarget);
      // reticle
      if (phase === 'x' || phase === 'y') {
        const x = Math.round(ax), y = phase === 'x' ? 20 : Math.round(ay);
        g.strokeStyle = '#2a1208'; g.lineWidth = 3; if (phase === 'x') { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, H - 36); g.stroke(); } else { g.beginPath(); g.moveTo(Math.round(ax), y); g.arc(Math.round(ax), y, 9, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
        g.strokeStyle = '#ffd23f'; g.lineWidth = 1; if (phase === 'x') { g.beginPath(); g.moveTo(x, 34); g.lineTo(x, H - 36); g.stroke(); } else { g.beginPath(); g.arc(Math.round(ax), y, 9, 0, 7); g.stroke(); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.beginPath(); g.moveTo(ax - 12, y); g.lineTo(ax + 12, y); g.moveTo(ax, y - 12); g.lineTo(ax, y + 12); g.stroke(); }
      }
      if (fly) { const t = fly.t, x = fly.x0 + (fly.x1 - fly.x0) * t, y = fly.y0 + (fly.y1 - fly.y0) * t - Math.sin(t * Math.PI) * 30; drawProjectile(x, y, 1.1 - t * .55); }
      parts = parts.filter(p => (p.life -= dt) > 0); parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; g.fillStyle = p.col; g.fillRect(Math.round(p.x), Math.round(p.y), 3, 3); });
      pops = pops.filter(p => (p.life -= dt) > 0); pops.forEach(p => { g.fillStyle = '#2a1208'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.fillText(p.text, p.x + 1, p.y - (1.2 - p.life) * 22 + 1); g.fillStyle = p.col; g.fillText(p.text, p.x, p.y - (1.2 - p.life) * 22); });
      // scoreboard
      g.fillStyle = 'rgba(42,18,8,.85)'; g.fillRect(4, H - 24, W - 8, 20); g.fillStyle = '#ffe9b0'; g.font = 'bold 11px monospace'; g.textAlign = 'left'; g.fillText('SCORE ' + score, 12, H - 10);
      g.textAlign = 'center'; g.fillText(streak > 1 ? 'STREAK x' + streak : '', W / 2, H - 10);
      g.textAlign = 'right'; for (let i = 0; i < shots; i++) { g.fillStyle = i < shot ? '#6a4a3a' : '#ffd23f'; g.fillRect(W - 14 - i * 12, H - 18, 8, 8); }
      if (phase === 'over') { g.fillStyle = 'rgba(42,18,8,.7)'; g.fillRect(0, H / 2 - 22, W, 44); g.fillStyle = '#ffe9b0'; g.font = 'bold 20px monospace'; g.textAlign = 'center'; g.fillText(score + ' POINTS', W / 2, H / 2 + 7); }
    }
    raf = setInterval(() => frame(performance.now()), 16);
  }
  return { play };
})();
