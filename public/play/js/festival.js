// One festival each season, on day 4: the market is decorated and a festival stall opens.
// Ring the bell with good timing for coins, and the villagers you know like you a little more.
const Festival = (() => {
  const DAY = 4;
  const INFO = {
    spring: ['Design Week Fair', 'The market is hung with sketches and flags. Ring the bell at the festival stall for luck.', '#e0542f'],
    summer: ['Juhu Night Market', 'Lanterns on the sand tonight. Ring the bell at the festival stall.', '#e8a21c'],
    fall: ['Chai and Critique Evening', 'Everyone is swapping feedback over cutting chai. Visit the festival stall.', '#c8702a'],
    winter: ['Lantern Night', 'Lanterns glow all over the market. Ring the bell at the festival stall.', '#4a90d9'],
  };
  const active = () => S.day === DAY && !(S.fest && S.fest[S.season]);
  const STALL = { fw: 3, fh: 1 };
  let stall = null;

  const art = () => sprite('fest-' + S.season, 44, 36, g => {
    const c = INFO[S.season][2];
    for (let i = 0; i < 8; i++) g.r(2 + i * 5, 2, 5, 9, i % 2 ? '#fff6e2' : c);
    g.r(2, 11, 40, 2, '#5a2e18').r(4, 13, 2, 16, '#5a2e18').r(38, 13, 2, 16, '#5a2e18');
    g.r(4, 22, 36, 8, '#8a5530').r(4, 22, 36, 2, '#c98a4e').r(18, 15, 8, 6, '#ffd23f').r(20, 13, 4, 2, '#ffd23f').r(21, 21, 2, 2, '#7a4a10');
  });
  const free = (m, x, y) => { for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i < x + 4; i++) if (i < 1 || j < 1 || i >= m.w - 1 || j >= m.h - 1 || m.solid.has(i + ',' + j) || m.t[j][i] === 'water' || m.exits.some(e => i >= e.x - 1 && i <= e.x + e.w && j >= e.y - 1 && j <= e.y + e.h)) return false; return true; };
  function sync() {
    const m = MAPS.town;
    if (stall) { m.objs = m.objs.filter(o => o !== stall.o); for (let i = 0; i < STALL.fw; i++) m.solid.delete((stall.x + i) + ',' + stall.y); stall = null; }
    if (!active()) return;
    let best = null;
    for (let y = 3; y < m.h - 2; y++) for (let x = 2; x < m.w - 4; x++) if (free(m, x, y)) { const d = Math.hypot(x - m.w / 2, y - m.h / 2); if (!best || d < best.d) best = { x, y, d }; }
    if (!best) return;
    obj(m, art, best.x, best.y, STALL.fw, STALL.fh, play, 'Ring the bell');
    stall = { o: m.objs.at(-1), x: best.x, y: best.y };
  }
  function announce() {
    if (!active()) return;
    const [name, text] = INFO[S.season];
    setTimeout(() => modal(`<h2>Festival day: ${name}</h2><p>${text}</p>`, [['Let us go', closeModal]]), 900);
  }
  function play() {
    let round = 0, score = 0, pos = 0, dir = 1, timer = 0;
    const draw = () => modal(`<h2>${INFO[S.season][0]}: ring the bell</h2><p>Stop the marker inside the green zone. Round ${round + 1} of 3. Score ${score}.</p>
      <div style="position:relative;height:22px;background:#4a2512;border:2px solid #2a1208;margin:10px 0"><div style="position:absolute;left:38%;width:24%;top:0;bottom:0;background:#5fd35a"></div><div style="position:absolute;left:46%;width:8%;top:0;bottom:0;background:#9cff8a"></div><div id="fest-mark" style="position:absolute;top:-4px;bottom:-4px;width:6px;background:#ffd23f;border:1px solid #2a1208"></div></div>`,
      [['Stop!', stop, 'primary']], false);
    const move = () => { pos += dir * (1.5 + round * .6); if (pos > 98) { pos = 98; dir = -1; } if (pos < 0) { pos = 0; dir = 1; } const el = $('fest-mark'); if (el) el.style.left = pos + '%'; };
    function stop() {
      clearInterval(timer);
      const off = Math.abs(pos + 3 - 50), pts = off < 5 ? 3 : off < 12 ? 2 : off < 25 ? 1 : 0;
      score += pts; Sound.play(pts ? 'win' : 'bad'); round++;
      if (round < 3) { pos = 0; dir = 1; draw(); timer = setInterval(move, 16); return; }
      finish();
    }
    function finish() {
      const coins = score * 12; S.coins += coins; S.fest = S.fest || {}; S.fest[S.season] = true;
      const liked = score >= 6 ? Object.keys(S.met).filter(id => PEOPLE[id]) : [];
      liked.forEach(id => { S.hearts[id] = Math.min(5, (S.hearts[id] || 0) + 1); });
      hud(); save(); sync();
      modal(`<h2>${score >= 8 ? 'Perfect timing!' : score >= 5 ? 'Well rung!' : 'Good effort!'}</h2><p>You scored ${score} out of 9 and won ₹${coins}.${liked.length ? ' The villagers you know like you a little more.' : ''}</p>`, [['Back to the festival', closeModal]]);
    }
    draw(); timer = setInterval(move, 16);
  }
  // flags strung over the stall and soft light
  function actors(list) {
    if (!stall || S.map !== 'town') return;
    const { x, y } = stall, x0 = (x - 2) * T, x1 = (x + STALL.fw + 1) * T, yy = (y - 3) * T, col = INFO[S.season][2];
    list.push({ z: (y + 1) * T + 30, f: () => {
      cx.fillStyle = '#3a2214'; cx.fillRect(x0, yy, 2, 4 * T); cx.fillRect(x1, yy, 2, 4 * T);
      const n = 12; for (let i = 0; i < n; i++) {
        const f = i / (n - 1), px = Math.round(x0 + (x1 - x0) * f), py = Math.round(yy + Math.sin(f * Math.PI) * 9 + Math.sin(performance.now() / 400 + i) * .7);
        cx.fillStyle = ['#e0542f', '#ffd23f', '#3fa05a', '#4a90d9', col][i % 5]; cx.fillRect(px, py, 5, 3); cx.fillRect(px + 1, py + 3, 3, 2); cx.fillRect(px + 2, py + 5, 1, 1);
      }
    } });
  }
  return { active, sync, announce, actors, INFO };
})();
(() => {
  const enter0 = enter; enter = function (name) { if (name === 'town') Festival.sync(); return enter0.apply(this, arguments); };
  const sleep0 = sleep; sleep = function () { const r = sleep0.apply(this, arguments); Festival.sync(); Festival.announce(); return r; };
})();
