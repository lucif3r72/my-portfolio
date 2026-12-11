// The Bug Cave fight, rebuilt: three kinds of bug with their own habits, hit flashes, knockback,
// combos for quick kills, and fresh waves once the cave is clear.
const Bugs = (() => {
  const KINDS = {
    beetle: { name: 'Beetle', hp: 3, speed: 17, chase: 27, pay: 20, xp: 5, shell: '#3f8a3c', dark: '#2a5c2a', spot: '#ff9a3c' },
    moth: { name: 'Moth', hp: 1, speed: 36, chase: 46, pay: 10, xp: 2, shell: '#c9b6ff', dark: '#8a70d8', spot: '#ffffff' },
    glitch: { name: 'Glitch', hp: 2, speed: 20, chase: 30, pay: 15, xp: 3, shell: '#35d6e8', dark: '#e83fa8', spot: '#ffffff' },
  };
  const SPAWNS = [[4, 4], [19, 4], [9, 6], [15, 9], [4, 12], [20, 12]];
  const ORDER = ['beetle', 'moth', 'glitch', 'beetle', 'moth', 'glitch'];
  let combo = 0, comboT = 0, waveWait = 0, waves = 0;
  const white = new WeakMap();

  const art = (kind, f) => sprite('bug-' + kind + f, 16, 16, g => {
    const k = KINDS[kind];
    if (kind === 'beetle') {
      [3, 7, 11].forEach((y, i) => { g.r(1, y + (f + i) % 2, 4, 1, '#1a1024').r(11, y + (f + i + 1) % 2, 4, 1, '#1a1024'); });
      g.oval(8, 9, 5, 5, k.dark).oval(8, 8, 5, 5, k.shell).r(7, 3, 2, 10, k.dark).r(5, 6, 2, 2, k.spot).r(10, 9, 2, 2, k.spot).r(5, 10, 1, 1, k.spot);
      g.rr(5, 1, 6, 4, 2, '#2a2a30').r(6, 2, 1, 1, '#ff5a5a').r(9, 2, 1, 1, '#ff5a5a').r(4, 0 + f, 1, 2, '#1a1024').r(11, 0 + f, 1, 2, '#1a1024');
    } else if (kind === 'moth') {
      const w = f ? 3 : 0;
      g.oval(4, 7 - w / 3, 3, 3 + (f ? 1 : 0), k.shell).oval(12, 7 - w / 3, 3, 3 + (f ? 1 : 0), k.shell).r(1, 6 + w / 3, 2, 2, k.dark).r(13, 6 + w / 3, 2, 2, k.dark);
      g.rr(7, 4, 2, 8, 1, '#4a3a60').r(7, 3, 2, 2, '#4a3a60').r(7, 4, 1, 1, '#ffd23f').r(6, 1, 1, 2, '#4a3a60').r(9, 1, 1, 2, '#4a3a60').r(4, 7, 1, 1, k.spot).r(11, 7, 1, 1, k.spot);
    } else {
      const flick = f ? 1 : 0;
      g.r(3, 3, 10, 9, k.shell).r(3 + flick * 2, 3, 3, 9, k.dark).r(10 - flick * 2, 3, 3, 9, '#7a1a66');
      g.r(5, 6, 2, 2, '#1a1024').r(9, 6, 2, 2, '#1a1024').r(5, 6, 1, 1, '#fff').r(9, 6, 1, 1, '#fff').r(5, 10, 6, 1, '#1a1024').r(2 + flick, 5, 1, 2, k.dark).r(13 - flick, 8, 1, 2, k.shell);
    }
  });
  const flash = img => { if (!white.has(img)) { const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); white.set(img, c); } return white.get(img); };

  function spawn() {
    const day = S.day || 1;
    return SPAWNS.map(([x, y], i) => ({ x: x * T, y: y * T, kind: ORDER[(i + day) % ORDER.length], hp: 0, vx: 0, vy: 0, wait: 0, flash: 0, born: performance.now() + i * 90 })).map(b => (b.hp = KINDS[b.kind].hp, b));
  }
  function move(b, dt, d) {
    const k = KINDS[b.kind]; b.flash = Math.max(0, b.flash - dt);
    b.wait -= dt;
    if (b.kind === 'glitch') { b.blink = (b.blink || 1.4) - dt; if (b.blink <= 0 && d < 90) { b.blink = 1.6 + Math.random(); const a = Math.atan2(S.y - b.y, S.x - b.x); const nx = b.x + Math.cos(a) * 26, ny = b.y + Math.sin(a) * 26; if (!map().solid.has(Math.floor((nx + 8) / T) + ',' + Math.floor((ny + 10) / T))) { FX.burst(b.x + 8, b.y + 8, '#35d6e8', 6); b.x = nx; b.y = ny; FX.burst(b.x + 8, b.y + 8, '#e83fa8', 6); } } }
    if (b.wait <= 0) {
      b.wait = b.kind === 'moth' ? .25 + Math.random() * .25 : .6;
      const chase = d < (b.kind === 'moth' ? 55 : 72), a = chase ? Math.atan2(S.y - b.y, S.x - b.x) + (b.kind === 'moth' ? (Math.random() - .5) * 2.2 : 0) : Math.random() * 7, sp = chase ? k.chase : k.speed;
      b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp;
    }
    const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
    if (!map().solid.has(Math.floor((nx + 8) / T) + ',' + Math.floor((ny + 10) / T))) { b.x = nx; b.y = ny; }
  }
  // returns true if the bug was hurt
  function hit(b, dx, dy, dmg) {
    b.hp -= dmg; b.flash = .14; b.wait = .45;
    FX.burst(b.x + 8, b.y + 8, KINDS[b.kind].shell, 8); FX.text(b.x + 8, b.y - 4, '-' + dmg, '#ffffff');
    const px = b.x + dx * 12, py = b.y + dy * 12; if (!map().solid.has(Math.floor((px + 8) / T) + ',' + Math.floor((py + 10) / T))) { b.x = px; b.y = py; }
  }
  function reward(dead) {
    const now = performance.now(); if (now - comboT > 3200) combo = 0; comboT = now;
    let coins = 0, xp = 0;
    dead.forEach(b => { const k = KINDS[b.kind]; S.kills = S.kills || {}; S.kills[b.kind] = (S.kills[b.kind] || 0) + 1; combo++; coins += k.pay + Math.max(0, combo - 1) * 5; xp += k.xp; FX.burst(b.x + 8, b.y + 8, k.shell, 18); FX.text(b.x + 8, b.y - 10, k.name.toUpperCase() + '!', '#fff4a0'); });
    S.coins += coins; Skills.gain('bugs', xp); Sound.play('win');
    FX.text(S.x + 8, S.y - 14, '+₹' + coins, '#ffd23f');
    if (combo >= 2) { FX.text(S.x + 8, S.y - 26, 'COMBO x' + combo, '#ff9a3c'); toast(`Combo x${combo}! +₹${coins}`); } else toast(`${KINDS[dead[0].kind].name} squashed! +₹${coins}`);
    hud();
  }
  function tick(dt) {
    if (S.map !== 'cave') return;
    if (!bugs.length && (S.waveDay !== S.day ? (S.waveDay = S.day, waves = 0, true) : true) && waves < 3) {
      waveWait += dt;
      if (waveWait > 6) { waveWait = 0; waves++; bugs = spawn(); toast(`Wave ${waves + 1}! More bugs crawl out.`); Sound.play('bad'); }
    } else waveWait = 0;
  }
  function draw(list) {
    bugs.forEach(b => list.push({ z: b.y + 15, f: () => {
      const t = performance.now(), age = Math.min(1, (t - (b.born || 0)) / 400), f = (t / (b.kind === 'moth' ? 90 : 190) | 0) & 1;
      let img = art(b.kind, f), x = Math.round(b.x), y = Math.round(b.y + (b.kind === 'moth' ? Math.sin(t / 130 + b.x) * 2 - 3 : 0));
      cx.fillStyle = 'rgba(10,6,20,.35)'; cx.fillRect(x + 3, Math.round(b.y) + 13, 10, 2);
      if (age < 1) { cx.globalAlpha = age; y -= Math.round((1 - age) * 6); }
      if (b.flash > 0) img = flash(img);
      cx.drawImage(img, x, y); cx.globalAlpha = 1;
      const k = KINDS[b.kind]; if (b.hp < k.hp && b.hp > 0) { cx.fillStyle = '#2a1a24'; cx.fillRect(x + 2, y - 3, 12, 3); cx.fillStyle = '#e8483a'; cx.fillRect(x + 3, y - 2, Math.round(10 * b.hp / k.hp), 1); }
    } }));
  }
  return { spawn, move, hit, reward, tick, draw, KINDS, art };
})();
