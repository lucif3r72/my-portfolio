// Fishing for insights, rebuilt: cast, wait for a bite, react, then keep the catch zone on the fish.
// Three kinds of catch, each with its own temper.
const Fishing = (() => {
  const KINDS = [
    { id: 'quote', name: 'Quick quote', rarity: 'Common', body: '#7ab8e0', belly: '#d8f0ff', fin: '#4a88b8', speed: 1.7, jitter: 1.2, gain: 30, loss: 13, xp: 4, pay: 0, weight: 60, line: 'A passing remark, honestly given.' },
    { id: 'story', name: 'User story', rarity: 'Uncommon', body: '#f0a040', belly: '#ffe0a8', fin: '#c0702a', speed: 2.6, jitter: 1.8, gain: 26, loss: 16, xp: 8, pay: 10, weight: 30, line: 'As a user, I want to stop typing my address twice.' },
    { id: 'golden', name: 'Golden insight', rarity: 'Rare', body: '#ffd23f', belly: '#fff4b0', fin: '#e09a10', speed: 3.6, jitter: 2.6, gain: 22, loss: 18, xp: 16, pay: 40, weight: 10, line: 'One sentence that changes the whole brief.' },
  ];
  let banner = null;

  const art = (kind, f) => sprite('fish-' + kind.id + f, 22, 12, g => {
    g.oval(10, 6, 8, 4, kind.body).oval(10, 8, 6, 2, kind.belly);
    g.r(17, 3 + f, 5, 2, kind.fin).r(18, 6, 4, 2 - f, kind.fin).r(1, 4, 1, 1, kind.fin);
    g.r(7, 1, 5, 2, kind.fin).r(13, 4, 1, 1, '#1a1024').r(14, 4, 1, 1, '#ffffff');
    g.r(9, 4, 1, 4, kind.fin);
    if (kind.id === 'story') [6, 9, 12].forEach(x => g.r(x, 3, 1, 5, kind.fin));
    if (kind.id === 'golden') g.r(10, 0, 1, 1, '#ffffff').r(12, 0, 1, 1, '#ffffff').r(11, 1, 1, 1, '#fff7b0');
  });

  function pick() {
    const lvl = Skills.level('fish') + Upgrades.tier('rod');
    const w = KINDS.map((k, i) => k.weight * (i ? 1 + lvl * .12 : 1));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    return KINDS.find((k, i) => (r -= w[i]) < 0) || KINDS[0];
  }

  function start(fx, fy) {
    if (!spend(5)) return;
    keys.clear(); Sound.play('water');
    fishing = { phase: 'wait', t: 1.4 + Math.random() * 2.4, at: [fx * T + 8, fy * T + 9], born: performance.now(),
      size: 30 + (Skills.level('fish') - 1) * 3 + Upgrades.tier('rod') * 6, bar: 20, vel: 0, fish: 50, goal: 50, prog: 35, ft: 0, kind: null, perfect: true, wait: 1 };
    FX.burst(fx * T + 8, fy * T + 9, '#cfeaff', 8);
    toast('Line cast. Wait for the bobber to dip.');
  }

  function update(dt) {
    const f = fishing;
    if (f.phase === 'wait') {
      f.t -= dt;
      if (f.t <= 0) { f.phase = 'bite'; f.t = 1.3; f.kind = pick(); Sound.play('pick'); FX.burst(f.at[0], f.at[1], '#ffffff', 10); }
      if (down('escape')) { fishing = null; keys.clear(); }
      return;
    }
    if (f.phase === 'bite') {
      f.t -= dt;
      if (down('e', ' ')) { f.phase = 'fight'; keys.clear(); Sound.play('water'); f.reel = 0; return; }
      if (f.t <= 0) { fishing = null; keys.clear(); Sound.play('bad'); toast('Too slow. The fish got away.'); }
      return;
    }
    const k = f.kind;
    f.ft -= dt; if (f.ft <= 0) { f.ft = (.5 + Math.random() * .8) / k.jitter * 1.3; f.goal = 4 + Math.random() * 92; }
    f.fish += (f.goal - f.fish) * dt * k.speed;
    f.vel += (down('e', ' ') ? 230 : -190) * dt; f.vel *= .95;
    f.bar += f.vel * dt;
    const top = 100 - f.size;
    if (f.bar < 0) { f.bar = 0; f.vel = 0; } if (f.bar > top) { f.bar = top; f.vel = 0; }
    const inside = f.fish + 5 > f.bar && f.fish + 5 < f.bar + f.size;
    f.prog += (inside ? k.gain : -k.loss) * dt;
    if (!inside) f.perfect = false;
    if (f.prog >= 100) return land();
    if (f.prog <= 0) { fishing = null; keys.clear(); Sound.play('bad'); toast(`The ${k.name.toLowerCase()} slipped away.`); }
  }

  function land() {
    const f = fishing, k = f.kind, bonus = f.perfect ? 2 : 1;
    fishing = null; keys.clear();
    S.inv.insight += k.id === 'golden' ? 2 : 1; S.coins += k.pay * bonus;
    Skills.gain('fish', k.xp + (f.perfect ? 4 : 0)); Sound.play('win'); progress('fish');
    S.catches = S.catches || {}; S.catches[k.id] = (S.catches[k.id] || 0) + 1;
    banner = { kind: k, born: performance.now(), perfect: f.perfect, pay: k.pay * bonus };
    FX.burst(S.x + 8, S.y - 6, k.body, 22); hud(); save(); checkEnd();
  }

  // world art: line, bobber and ripples
  function actors(list) {
    if (!fishing) return;
    const f = fishing, [bx, by] = f.at;
    list.push({ z: by + 6, f: () => {
      const t = performance.now(), dip = f.phase === 'bite' ? Math.round(Math.abs(Math.sin(t / 60)) * 3) : f.phase === 'fight' ? 2 : Math.round(Math.sin(t / 420));
      const x0 = Math.round(S.x + (S.dir === 'left' ? 0 : S.dir === 'right' ? 16 : 8)), y0 = Math.round(S.y + 2);
      cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x0, y0);
      cx.quadraticCurveTo((x0 + bx) / 2, Math.min(y0, by) - 14 + (f.phase === 'fight' ? 10 : 0), bx, by - 2 + dip); cx.stroke();
      const ring = (t / 700 + (f.phase === 'bite' ? t / 120 : 0)) % 1;
      cx.strokeStyle = `rgba(220,240,255,${(1 - ring) * .7})`; cx.strokeRect(Math.round(bx - 3 - ring * 7) + .5, Math.round(by + 1 - ring * 2) + .5, Math.round(6 + ring * 14), Math.round(2 + ring * 4));
      cx.fillStyle = '#fff'; cx.fillRect(bx - 2, by - 3 + dip, 4, 3); cx.fillStyle = '#e8483a'; cx.fillRect(bx - 2, by - 5 + dip, 4, 2); cx.fillStyle = '#1a1024'; cx.fillRect(bx - 1, by - 6 + dip, 2, 1);
      if (f.phase === 'bite') { cx.fillStyle = '#2a1a24'; cx.fillRect(S.x + 5, S.y - 24, 7, 11); cx.fillStyle = '#ffd23f'; cx.fillRect(S.x + 6, S.y - 23, 5, 9); cx.fillStyle = '#2a1a24'; cx.fillRect(S.x + 7, S.y - 22, 3, 5); cx.fillRect(S.x + 7, S.y - 15, 3, 2); }
    } });
  }

  // the tension meter beside the player, and the catch card
  function drawUI() {
    const f = fishing;
    if (f && f.phase === 'fight') {
      const x = Math.round(VW / 2 + 40), y = Math.round(VH / 2 - 60), t = performance.now();
      cx.fillStyle = '#2a1208'; cx.fillRect(x - 5, y - 5, 58, 112); cx.fillStyle = '#8a5530'; cx.fillRect(x - 4, y - 4, 56, 110); cx.fillStyle = '#c98a4e'; cx.fillRect(x - 4, y - 4, 56, 2);
      cx.fillStyle = '#4a2512'; cx.fillRect(x - 2, y - 2, 20, 104);
      cx.fillStyle = '#3f8fd0'; cx.fillRect(x, y, 16, 100);
      cx.fillStyle = '#6fb8ee'; for (let i = 0; i < 8; i++) cx.fillRect(x + 1 + ((i * 5 + (t / 90 | 0)) % 12), y + i * 13 + 4, 4, 1);
      cx.fillStyle = 'rgba(120,255,120,.55)'; cx.fillRect(x, y + 100 - f.bar - f.size, 16, f.size); cx.fillStyle = '#9cff8a'; cx.fillRect(x, y + 100 - f.bar - f.size, 16, 1); cx.fillRect(x, y + 99 - f.bar, 16, 1);
      const inside = f.fish + 5 > f.bar && f.fish + 5 < f.bar + f.size;
      cx.drawImage(art(f.kind, (t / 160 | 0) % 2), x - 3, y + 100 - f.fish - 11 + (inside ? 0 : Math.round(Math.sin(t / 60))));
      // progress
      cx.fillStyle = '#4a2512'; cx.fillRect(x + 22, y - 2, 9, 104); cx.fillStyle = '#2a1a24'; cx.fillRect(x + 23, y, 7, 100);
      cx.fillStyle = f.prog > 70 ? '#ffd23f' : f.prog > 35 ? '#5fd35a' : '#e8483a'; cx.fillRect(x + 23, y + 100 - f.prog, 7, f.prog);
      cx.drawImage(art(f.kind, 0), x + 33, y + 4, 22, 12);
      PixelText.draw(cx, f.kind.rarity.toUpperCase(), x - 4, y - 16, '#fff4d0', '#2a1208');
      PixelText.draw(cx, 'HOLD E', x + 2, y + 108, '#fff4d0', '#2a1208');
    }
    if (banner) {
      const age = performance.now() - banner.born;
      if (age > 3200) { banner = null; return; }
      const slide = Math.min(1, age / 250) * Math.min(1, (3200 - age) / 250), w = 150, h = 44, x = Math.round(VW / 2 - w / 2), y = Math.round(VH - 92 - 30 * slide);
      cx.globalAlpha = slide; cx.fillStyle = '#2a1208'; cx.fillRect(x - 2, y - 2, w + 4, h + 4); cx.fillStyle = '#f6e2b0'; cx.fillRect(x, y, w, h); cx.fillStyle = '#d9b878'; cx.fillRect(x, y + h - 3, w, 3);
      cx.drawImage(art(banner.kind, (performance.now() / 200 | 0) % 2), x + 6, y + 8, 44, 24);
      PixelText.draw(cx, banner.kind.name.toUpperCase(), x + 56, y + 6, '#4a1c0a', '');
      PixelText.draw(cx, banner.kind.rarity + (banner.perfect ? ' - PERFECT!' : ''), x + 56, y + 17, banner.perfect ? '#b8780a' : '#7a5a3a', '');
      PixelText.draw(cx, banner.pay ? '+Rs ' + banner.pay : 'Added to your bag', x + 56, y + 28, '#2f7a38', '');
      cx.globalAlpha = 1;
    }
  }
  return { start, update, actors, drawUI, KINDS };
})();
