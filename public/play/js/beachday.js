// Juhu Beach in the morning, through the day and at night, plus a soft moonlight
// for every outdoor place once it gets dark.
const beachTime = () => S.time < 660 ? 'morning' : S.time < 990 ? 'day' : S.time < 1200 ? 'evening' : 'night';

const BeachDay = (() => {
  const px = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); };
  const man = (shirt, pants, extra = {}) => ({ skin: '#d99a6c', hair: '#17121f', shirt, pants, style: 'short', ...extra });
  const woman = (shirt, pants, extra = {}) => ({ gender: 'female', skin: '#e8b48a', hair: '#241509', shirt, pants, style: 'pony', ...extra });
  const span = (BEACH.w - 1) * T;
  const pace = (speed, from) => { const k = (last / speed + from) % (span * 2); return { x: Math.round(k < span ? k : span * 2 - k), face: k < span ? 'right' : 'left' }; };
  const person = (look, x, y, face = 'down', moving = false, rate = 190) => {
    px(x + 3, y + 14, 10, 3, '#00000030');
    cx.drawImage(Art.person('beach', look, face, last / rate + x, moving), Math.round(x) - 8, Math.round(y) - 9);
  };
  // only the top of the body, for sitting down or swimming
  const half = (look, x, y, face = 'down') => cx.drawImage(Art.person('beach', look, face, last / 300 + x), 0, 0, 32, 22, Math.round(x) - 8, Math.round(y) - 5, 32, 22);
  const say = (list, every, offset, text, x, y) => { if ((last / every + offset | 0) % 3 === 0) Chat.offer(text, x, y); };
  const add = (list, row, draw) => list.push({ z: row * T + 15, f: draw });

  function morning(list) {
    // joggers
    [[man('#e8483a', '#2b2b38'), 7, 24, 0], [woman('#2f9a8c', '#35304f'), 9.4, 20, 300], [man('#ffcf4a', '#3d4a6b', { hat: 'cap' }), 13, 27, 560]].forEach(([look, plan, speed, from], i) => add(list, by(plan), () => {
      const p = pace(speed, from), y = by(plan) * T - ((last / 110 + i | 0) % 2);
      person(look, p.x, y, p.face, true, 90);
      px(p.x + (p.face === 'right' ? -3 : 17), y + 12, 2, 2, '#ffffffaa');
    }));
    // a yoga class on mats
    [[8, 9], [11, 9], [14, 9]].forEach(([x, row], i) => add(list, row, () => {
      const bx = x * T, by = row * T, up = Math.sin(last / 900) > 0;
      px(bx - 3, by + 9, 22, 6, ['#7b61ff', '#2f9a8c', '#e0842b'][i]);
      half([woman('#c4447a', '#5a2f5c', { style: 'bun' }), man('#f1ead8', '#8a7a58', { beard: 'full' }), woman('#4a9ae0', '#2b2b38')][i], bx, by - 3);
      [[-2, up ? -4 : 6], [16, up ? -4 : 6]].forEach(([dx, dy]) => px(bx + dx, by + dy, 3, up ? 8 : 3, '#e8b48a'));
      if (i === 1) say(list, 4000, 0, up ? 'BREATHE IN' : 'AND OUT', bx + 8, by - 24);
    }));
    // pigeons that scatter when you come near
    for (let i = 0; i < 9; i++) {
      const hx = bx(18) * T + (i * 23) % 90, hy = by(8) * T + (i * 37) % 40;
      add(list, hy / T, () => {
        const scared = Math.hypot(S.x - hx, S.y - hy) < 34, lift = scared ? 14 + (last / 40 + i * 7) % 14 : 0, peck = !scared && (last / 260 + i | 0) % 3 === 0;
        const x = hx + (scared ? Math.sin(i * 3) * lift : 0), y = hy - lift;
        const hy2 = y + (peck ? 5 : 1);
        px(x + 1, y + 4, 7, 5, '#4a4e66'); px(x + 2, y + 4, 5, 4, '#9aa2bc'); px(x + 3, y + 5, 3, 2, '#c8d0e4');   // body and wing
        px(x - 2, y + 4, 3, 2, '#4a4e66');                                                                         // tail
        px(x + 6, hy2, 4, 4, '#4a4e66'); px(x + 7, hy2 + 1, 2, 2, '#6f8a9c'); px(x + 8, hy2 + 1, 1, 1, '#ffffff');  // head and eye
        px(x + 10, hy2 + 2, 2, 1, '#f2a03c');                                                                      // beak
        if (!scared) { px(x + 3, y + 9, 1, 2, '#e8743c'); px(x + 6, y + 9, 1, 2, '#e8743c'); }                      // feet
        else px(x + 1, y + ((last / 60 | 0) % 2 ? 0 : 7), 6, 3, '#c8d0e4');                                         // flapping
      });
    }
    // a fisherman casting from the shore
    add(list, 17, () => {
      const x = bx(22) * T, y = (BEACH.shore - 1) * T - 4;
      person(man('#4f9a3a', '#5a3a30', { hat: 'topi', beard: 'mustache' }), x, y, 'down');
      cx.strokeStyle = '#6a3a1e'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x + 12, y + 6); cx.lineTo(x + 24, y - 4); cx.stroke();
      cx.strokeStyle = '#ffffff99'; cx.beginPath(); cx.moveTo(x + 24, y - 4); cx.lineTo(x + 30, y + 30 + Math.sin(last / 300) * 2); cx.stroke();
    });
  }

  function day(list) {
    // beach volleyball
    const a = 7 * T, b = a + 6 * T, row = 6;   // volleyball on the open sand at the back
    add(list, row, () => {
      const k = (last % 2600) / 1300, t = k < 1 ? k : 2 - k;
      person(man('#e8483a', '#2f5f9e'), a, row * T, 'right', Math.abs(t) < .2, 110);
      person(man('#2f9a8c', '#2b2b38', { style: 'spiky' }), b, row * T, 'left', t > .8, 110);
      px(a + (b - a) * .5 + 7, row * T - 8, 2, 24, '#6a3a1e'); px(a + (b - a) * .5 + 2, row * T - 8, 12, 1, '#ffffff');
      cx.drawImage(Art.prop('ball'), Math.round(a + 8 + (b - a - 16) * t), Math.round(row * T - 6 - Math.sin(t * Math.PI) * 28));
      say(list, 3000, 1, 'MINE', a + 8, row * T - 24);
    });
    // swimmers
    [[4, 19], [17, 20.4], [35, 19.4]].forEach(([x, r], i) => add(list, r, () => {
      const bx = x * T + Math.sin(last / 900 + i * 2) * 14, by = r * T + Math.sin(last / 300 + i) * 2;
      cx.drawImage(Art.person('swim', [man('#2f5f9e', '#2b2b38'), woman('#e8483a', '#8a2f4a'), man('#ffd23f', '#2b2b38')][i], 'down', last / 300), 0, 0, 32, 17, Math.round(bx) - 8, Math.round(by) - 9, 32, 17);
      px(bx - 3, by + 7, 22, 3, '#dff4ffcc'); px(bx - 6 + ((last / 200 | 0) % 2) * 3, by + 4, 3, 2, '#ffffff'); px(bx + 19, by + 5, 3, 2, '#ffffff');
    }));
    // children building a castle
    add(list, 15, () => {
      const x = bx(4) * T, y = 14.6 * T;
      cx.drawImage(Art.prop('castle'), x + 6, y);
      half(man('#ff7aa8', '#2b2b38'), x - 8, y - 2, 'right'); half(woman('#ffd23f', '#3d4a6b'), x + 22, y - 2, 'left');
      px(x + 2 + ((last / 300 | 0) % 2) * 2, y + 8, 4, 3, '#e8483a');
      say(list, 3600, 2, 'MY CASTLE', x + 14, y - 20);
    });
    // sunbathers on towels
    [[7, 15], [12, 15]].forEach(([x, r], i) => add(list, r, () => {
      cx.drawImage(Art.prop('towel'), x * T - 8, r * T);
      half([woman('#c79bff', '#3d4a6b', { glasses: 'shades' }), man('#8ad86a', '#2b2b38', { glasses: 'shades', hat: 'cap' })][i], x * T, r * T - 2);
    }));
  }

  function night(list) {
    // a bonfire with friends around it
    const fx = bx(9) * T, fy = (BEACH.shore - 3) * T;
    add(list, BEACH.shore - 3.6, () => {
      half(woman('#c4447a', '#5a2f5c', { style: 'long' }), fx - 2, fy - 18); half(man('#2f5f9e', '#2b2b38'), fx - 22, fy - 6, 'right'); half(man('#e0842b', '#5a3a30', { beard: 'full' }), fx + 22, fy - 6, 'left');
      say(list, 3800, 0, ['ONE MORE SONG', 'LOOK THE MOON', 'SO PEACEFUL'][(last / 11400 | 0) % 3], fx + 8, fy - 36);
    });
    add(list, BEACH.shore - 2.8, () => {
      const f = (last / 130 | 0) % 2;
      px(fx, fy + 8, 18, 4, '#5a341c'); px(fx + 3, fy + 6, 12, 3, '#7a4a28');
      px(fx + 4, fy - 2 + f, 10, 9 - f, '#ff6a1c'); px(fx + 6, fy - 6 - f, 6, 10, '#ff8a2a'); px(fx + 7, fy + 1, 4, 6, '#ffe070');
      for (let i = 0; i < 5; i++) { const k = (last / 900 + i / 5) % 1; px(fx + 8 + Math.sin(i * 4 + k * 5) * 6, fy - 6 - k * 24, 1, 1, '#ffd060'); }
    });
    // one quiet couple and the night watchman
    add(list, 17, () => { const p = pace(95, 80), y = (BEACH.shore - 1.1) * T; person(man('#4a4a6a', '#2b2b38'), p.x, y, p.face, true); person(woman('#8a2f4a', '#40304a', { style: 'bob' }), p.x + 10, y + 1, p.face, true); });
    add(list, by(8), () => {
      const p = pace(70, 400), y = by(8) * T, f = p.face === 'right' ? 1 : -1;
      person(man('#6a6a52', '#3a3a2c', { hat: 'cap', beard: 'mustache' }), p.x, y, p.face, true);
      cx.fillStyle = 'rgba(255,244,180,.28)'; cx.beginPath(); cx.moveTo(p.x + 8 + f * 8, y + 6); cx.lineTo(p.x + 8 + f * 46, y - 4); cx.lineTo(p.x + 8 + f * 46, y + 20); cx.fill();
      say(list, 5000, 1, 'ALL WELL', p.x + 8, y - 28);
    });
  }

  function actors(list) {
    if (S.map !== 'wild' || S.season !== 'summer') return;
    ({ morning, day, night }[beachTime()])?.(list);
  }

  // ---------- light of each time of day, drawn over the scene ----------
  let halo;
  function glowAt(x, y, size, alpha) {
    if (!halo) {
      halo = document.createElement('canvas'); halo.width = halo.height = 64;
      const c = halo.getContext('2d'), g = c.createRadialGradient(32, 32, 1, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    }
    cx.save(); cx.globalAlpha = alpha; cx.drawImage(halo, 0, 0, 64, 64, x - size / 2, y - size / 2, size, size); cx.restore();
  }

  function sky(camX, camY) {
    if (indoor(S.map) || S.map === 'cave') return;
    const beach = S.map === 'wild' && S.season === 'summer';
    // dawn: a soft pink and gold wash that burns off by 9
    const dawn = Math.max(0, 1 - (S.time - 360) / 180);
    if (beach && dawn > 0) {
      const g = cx.createLinearGradient(0, 0, 0, VH);
      g.addColorStop(0, `rgba(255,190,150,${.34 * dawn})`); g.addColorStop(1, `rgba(255,225,120,${.12 * dawn})`);
      cx.fillStyle = g; cx.fillRect(0, 0, VW, VH);
    }
    // sunlight glittering on the sea by day
    if (beach && S.time < 990) {
      cx.fillStyle = '#ffffff';
      for (let i = 0; i < 26; i++) {
        const x = (i * 71) % (BEACH.w * T) - camX, y = BEACH.shore * T + 6 + (i * 29) % 52 - camY;
        if ((last / 240 + i * 5 | 0) % 6 === 0) { cx.fillRect(x - 2, y, 5, 1); cx.fillRect(x, y - 2, 1, 5); }
      }
    }
    const night = Math.max(0, Math.min(1, (S.time - 1110) / 120));
    if (!night) return;
    // serene moonlight: a silvery wash from above and a few slow, soft beams
    cx.save(); cx.globalCompositeOperation = 'lighter';
    const wash = cx.createLinearGradient(0, 0, VW * .3, VH);
    wash.addColorStop(0, `rgba(120,165,240,${.20 * night})`); wash.addColorStop(.6, `rgba(80,120,210,${.11 * night})`); wash.addColorStop(1, `rgba(60,90,180,${.07 * night})`);
    cx.fillStyle = wash; cx.fillRect(0, 0, VW, VH);
    cx.fillStyle = `rgba(150,190,255,${.035 * night})`;
    for (let i = 0; i < 4; i++) {
      const x = i * VW / 3 - 30 + Math.sin(last / 3800 + i) * 16;
      cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x + 34, 0); cx.lineTo(x - 40, VH); cx.lineTo(x - 100, VH); cx.fill();
    }
    // the moon's silver path on open water
    if (beach || S.map === 'creek') for (let row = 0; row < 15; row++) {
      const shore = (S.map === 'creek' ? 13 : BEACH.shore) * T, mx = camX + VW * .5;
      const w = 6 + row * 3 + Math.sin(last / 320 + row) * 6, x = mx - w / 2 + Math.sin(last / 600 + row * 2) * 4;
      if (row % 2 === 0 || (last / 260 + row | 0) % 3) { cx.fillStyle = `rgba(180,210,255,${.5 * night})`; cx.fillRect(Math.round(x - camX), Math.round(shore + 4 + row * 4 - camY), Math.round(w), 2); }
    }
    cx.restore();
    // a cool pool of moonlight around you
    cx.save(); cx.globalCompositeOperation = 'lighter';
    glowAt(S.x + 8 - camX, S.y + 6 - camY, 90, .13 * night);
    cx.restore();
  }

  return { actors, sky };
})();
