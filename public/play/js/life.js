// Everyone has something to do: villagers potter about and work at their trade,
// passersby walk the paths, and they all notice you.

// tool: what they hold while working · fx: particle colour · say: what they mutter
const JOBS = {
  raju: { tool: ['icon', 'chai'], fx: '#ffffff', say: ['CHAI', 'GARAM CHAI', 'ONE MORE'] },
  meera: { tool: ['prop', 'note'], fx: '#ffe14d', say: ['HMM', 'BUT WHY', 'NEW PLAN'] },
  riya: { tool: ['prop', 'note'], fx: '#ffffff', say: ['NOTED', 'TELL ME MORE'] },
  dev: { tool: ['prop', 'gem'], fx: '#9a6cf0', say: ['ONE TOKEN', 'REUSE IT'] },
  asha: { tool: ['prop', 'pot'], fx: '#2f9ae0', say: ['CAN YOU READ IT', 'BOLDER'] },
  kabir: { tool: ['prop', 'wood'], fx: '#cd9058', say: ['TAP TAP', 'TEST IT'] },
  farah: { tool: ['prop', 'drift'], fx: '#fff4dc', say: ['KNEAD', 'FRESH BREAD'] },
  neil: { tool: ['icon', 'project'], fx: '#7ac8ff', say: ['SHIP IT', 'NEW PIVOT'] },
  tara: { hop: true, fx: '#e8c48a', say: ['ONE TWO', 'FEEL IT'] },
  sana: { tool: ['prop', 'note'], fx: '#ffc2da', say: ['REDRAW', 'BETTER'] },
  arjun: { tool: ['icon', 'project'], fx: '#7be0c3', say: ['WHERE IS IT', 'FOUND IT'] },
  zoya: { tool: ['prop', 'gem'], fx: '#c79bff', say: ['LOADING', 'HOVER'] },
  vikram: { tool: ['icon', 'swatter'], fx: '#45c46a', say: ['BUILDING', 'IT COMPILES'] },
  sailor: { tool: ['prop', 'wood'], fx: '#cd9058', say: ['HEAVE', 'ALL ABOARD'] },
  recruiter: { tool: ['prop', 'note'], fx: '#ffffff', say: ['NEXT FORM', 'SIGNED'] },
  desk: { tool: ['icon', 'project'], fx: '#7be0c3', say: ['PLEASE HOLD', 'BOOKED'] },
  screener: { tool: ['prop', 'note'], fx: '#ffffff', say: ['SHORTLIST', 'CHECK AGAIN'] },
  agent: { tool: ['prop', 'note'], fx: '#ffd23f', say: ['SOLD', 'CALL ME'] },
  chintu: { kite: true, say: ['HIGHER', 'WHEE'] },
  leela: { tool: ['icon', 'pen'], fx: '#ff7aa8', say: ['MORE PINK', 'LOVELY'] },
  salim: { tool: ['prop', 'acorn'], fx: '#ffffff', say: ['COCONUT PANI', 'THANDA'] },
  joy: { flash: true, tool: ['prop', 'gem'], say: ['SMILE', 'GOT IT'] },
  gulab: { tool: ['prop', 'pumpkin'], fx: '#a8742c', say: ['BIG ONE', 'DIG DIG'] },
  das: { tool: ['prop', 'note'], fx: '#d8c8a0', say: ['SHHH', 'PAGE TEN'] },
  kamla: { tool: ['prop', 'gem'], fx: '#d9487a', say: ['KNIT PURL', 'SO COLD'] },
  ved: { tool: ['prop', 'star'], fx: '#fff8c0', say: ['LOOK UP', 'THERE'] },
};

const Life = (() => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pos = n => [n.x * T + (n.ox || 0), n.y * T + (n.oy || 0)];
  const open = (x, y) => { const m = map(), i = Math.floor((x + 8) / T), j = Math.floor((y + 12) / T); return i >= 0 && j >= 0 && i < m.w && j < m.h && !m.solid.has(i + ',' + j); };
  const dirTo = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  const bubble = (who, text, time = 1.8) => { who.bubble = text; who.bubbleLeft = time; };

  // ---------- villagers: stroll near their spot, work, pause ----------
  function villager(n, dt) {
    const job = JOBS[n.id] || {};
    if (n.state === undefined) Object.assign(n, { state: 'work', left: rnd(1, 4), ox: 0, oy: 0, dir: 'down', quiet: rnd(2, 7) });
    n.bubbleLeft = (n.bubbleLeft || 0) - dt; n.quiet -= dt;
    const [x, y] = pos(n), dx = S.x - x, dy = S.y - y, d = Math.hypot(dx, dy);
    n.walking = false;
    if (d < 36) {            // you have their attention
      n.dir = dirTo(dx, dy);
      if (!n.noticed) { n.noticed = true; bubble(n, S.met[n.id] ? 'HI ' + S.name.replace(/[^a-z0-9 ]/gi, '') : 'HELLO'); }
      return;
    }
    if (d > 70) n.noticed = false;
    n.left -= dt;
    if (n.state === 'walk') {
      const tx = n.tx - n.ox, ty = n.ty - n.oy, far = Math.hypot(tx, ty);
      const sx = tx / (far || 1) * 22 * dt, sy = ty / (far || 1) * 22 * dt;
      if (far < 1.5 || n.left <= 0 || !open(x + sx * 6, y + sy * 6)) { n.state = 'work'; n.left = rnd(3, 6); n.dir = 'down'; return; }
      n.ox += sx; n.oy += sy; n.dir = dirTo(tx, ty); n.walking = true;
      return;
    }
    if (n.state === 'work') {
      if (job.fx && !lite() && Math.random() < dt * 2.2) FX.burst(x + 14, y + 6, job.fx, 2);
      if (n.quiet <= 0 && job.say && d < 130) { bubble(n, job.say[Math.random() * job.say.length | 0]); n.quiet = rnd(6, 11); }
    }
    if (n.left > 0) return;
    // pick somewhere close to home to wander to
    n.state = 'walk'; n.left = 3; n.tx = Math.round(rnd(-22, 22)); n.ty = Math.round(rnd(-10, 12));
  }

  // ---------- passersby ----------
  const LOOKS_BY = [
    { skin: '#e8b48a', hair: '#3a2318', shirt: '#4a7fd4', pants: '#2b2b38', style: 'short' },
    { gender: 'female', skin: '#b97a50', hair: '#17121f', shirt: '#e0842b', pants: '#7a3d5c', style: 'long', outfit: 'skirt' },
    { skin: '#a96b48', hair: '#241509', shirt: '#4f9a3a', pants: '#5a3a30', style: 'spiky', beard: 'full' },
    { gender: 'female', skin: '#f0c7a0', hair: '#a0481c', shirt: '#d9487a', pants: '#3d4a6b', style: 'bun' },
  ];
  // each passer walks back and forth between two points (in tiles)
  const ROUTES = { town: [[[2, 11], [31, 11]], [[28, 12], [7, 12]], [[16, 2], [16, 20]], [[8, 9], [23, 9]]], creek: [[[2, 9], [12, 8]], [[27, 10], [17, 10]]], wild: [[[2, 8], [10, 8]]] };
  ROUTES.town.forEach(route => route.forEach(p => { p[0] = TX(p[0]); p[1] = TY(p[1]); }));
  let peds = [], key = '';
  function spawn() {
    const wanted = S.map + S.season + period();
    if (key === wanted) return;
    key = wanted;
    const routes = S.map === 'wild' && S.season === 'summer' ? BEACH_ROUTES : S.map === 'creek' ? CREEK_ROUTES : ROUTES[S.map] || [];
    // the crowd grows in the evening and thins at night
    const count = routes.length ? Math.max(1, Math.round(routes.length * CROWD[period()])) : 0;
    peds = [...Array(count).keys()].map(i => {
      const [a, b] = routes[i % routes.length];
      const look = { ...LOOKS_BY[i % 4] };
      if (S.season === 'winter') look.hat = 'beanie';
      if (S.season === 'summer' && i % 2) look.glasses = 'shades';
      if (S.season === 'summer' && !(i % 2)) look.hat = 'cap';
      const k = Math.random();
      return { look, a: [a[0] * T, a[1] * T], b: [b[0] * T, b[1] * T], x: (a[0] + (b[0] - a[0]) * k) * T, y: (a[1] + (b[1] - a[1]) * k) * T, speed: rnd(18, 30), wait: 0, dir: 'down', carry: i % 3 };
    });
  }
  function passer(p, dt) {
    p.bubbleLeft = (p.bubbleLeft || 0) - dt; p.walking = false;
    const dx = S.x - p.x, dy = S.y - p.y;
    if (Math.hypot(dx, dy) < 18) {   // you are in the way: stop and say so
      p.dir = dirTo(dx, dy); p.wait = .8;
      if (p.bubbleLeft < -3) bubble(p, ['EXCUSE ME', 'NAMASTE', 'SORRY', 'NICE DAY'][Math.random() * 4 | 0], 1.4);
      return;
    }
    p.wait -= dt;
    if (p.wait > 0) return;
    const tx = p.b[0] - p.x, ty = p.b[1] - p.y, far = Math.hypot(tx, ty);
    const sx = tx / (far || 1) * p.speed * dt, sy = ty / (far || 1) * p.speed * dt;
    if (far < 3 || !open(p.x + sx * 5, p.y + sy * 5)) { [p.a, p.b] = [p.b, p.a]; p.wait = rnd(1, 3); p.dir = 'down'; return; }
    p.x += sx; p.y += sy; p.dir = dirTo(tx, ty); p.walking = true; p.step = (p.step || 0) + dt * 9;
  }

  function update(dt) {
    spawn();
    map().npcs.filter(awake).forEach(n => villager(n, dt));
    peds.forEach(p => passer(p, dt));
  }

  // what a working villager holds, drawn beside them
  function props(n, x, y) {
    const job = JOBS[n.id] || {};
    if (n.state !== 'work' || n.walking) return;
    const beat = Math.sin(last / 150 + n.x);
    if (job.kite) {
      const kx = x + 22 + Math.sin(last / 700) * 14, ky = y - 40 + Math.sin(last / 450) * 6;
      cx.strokeStyle = '#ffffffaa'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x + 11, y + 6); cx.lineTo(kx + 8, ky + 12); cx.stroke();
      cx.drawImage(Art.prop('kite'), Math.round(kx), Math.round(ky));
      return;
    }
    if (job.tool) { const [kind, name] = job.tool; cx.drawImage(kind === 'icon' ? Art.icon(name) : Art.prop(name), x + 10, Math.round(y + 3 + beat * 2)); }
    if (job.flash && (last / 90 | 0) % 40 === 0) { cx.fillStyle = '#ffffffcc'; cx.fillRect(x + 8, y - 2, 22, 18); }
  }
  const lift = n => n.state === 'work' && JOBS[n.id]?.hop ? Math.round(Math.abs(Math.sin(last / 170)) * 5) : n.state === 'work' ? (Math.sin(last / 260 + n.x) > .6 ? 1 : 0) : 0;
  function speech(who, x, y) { if (who.bubbleLeft > 0 && who.bubble) Chat.offer(who.bubble, x + 8, y - 28); }

  function actors(list) {
    peds.forEach(p => list.push({ z: p.y + 15, f: () => {
      const x = Math.round(p.x), y = Math.round(p.y);
      cx.fillStyle = '#00000033'; cx.fillRect(x + 3, y + 14, 10, 3);
      cx.drawImage(Art.person('ped', p.look, p.dir, p.walking ? p.step : last / 300, p.walking), x - 8, y - 9);
      if (p.carry === 1) cx.drawImage(Art.icon('chai'), x + (p.dir === 'left' ? -7 : 8), y + 2);
      if (p.carry === 2) cx.drawImage(Art.prop(S.season === 'winter' ? 'wood' : 'note'), x + (p.dir === 'left' ? -7 : 8), y);
      speech(p, x, y);
    } }));
  }

  return { update, actors, pos, props, lift, speech, passers: () => peds };
})();
