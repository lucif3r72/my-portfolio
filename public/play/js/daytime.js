// The creek's life follows the clock: who is out, and what is on the tables.
const period = () => S.time < 720 ? 'morning' : S.time < 960 ? 'afternoon' : S.time < 1200 ? 'evening' : 'night';

// share of passersby out at each time (above 1 means extra people)
const CROWD = { morning: .7, afternoon: .6, evening: 1.5, night: .3 };
// these locals go home after 8 pm; nobody a quest needs is on the list
const EARLY_NIGHT = ['lata', 'dinu', 'chintu', 'leela', 'joy', 'das', 'pinki', 'raju_toys'];
const awake = n => !(period() === 'night' && EARLY_NIGHT.includes(n.id));

// tables on the creek deck: [tile x, tile y]
const TABLES = [[3, 12], [7, 12], [23, 12], [27, 12]];
const GUESTS = [
  { skin: '#e8b48a', hair: '#3a2318', shirt: '#4a7fd4', pants: '#2b2b38', style: 'short' },
  { gender: 'female', skin: '#b97a50', hair: '#17121f', shirt: '#d9487a', pants: '#5a2f5c', style: 'long' },
  { skin: '#a96b48', hair: '#c9c4bd', shirt: '#4f9a3a', pants: '#5a3a30', style: 'short', beard: 'mustache', glasses: 'square' },
  { gender: 'female', skin: '#f0c7a0', hair: '#a0481c', shirt: '#ffcf4a', pants: '#3d4a6b', style: 'bun' },
  { skin: '#d99a6c', hair: '#17121f', shirt: '#7b61ff', pants: '#35304f', style: 'spiky' },
  { gender: 'female', skin: '#d99a6c', hair: '#241509', shirt: '#2f9a8c', pants: '#3d4a6b', style: 'bob', glasses: 'round' },
];
// how many tables are taken, and what is being enjoyed
function service() {
  const now = period();
  if (now === 'morning') return { taken: 1, meal: 'tea', talk: ['MORNING', 'ONE CHAI'] };
  if (now === 'afternoon') return S.season === 'summer' ? { taken: 4, meal: 'drinks', talk: ['SO HOT', 'NIMBU PANI', 'MORE ICE'] } : { taken: 2, meal: 'tea', talk: ['NICE DAY', 'REFILL'] };
  if (now === 'evening') return { taken: 4, meal: 'tea', talk: ['EVENING CHAI', 'PAKORA', 'WHAT A SUNSET'] };
  return { taken: 3, meal: 'dinner', talk: ['SO TASTY', 'PASS THE ROTI', 'FISH CURRY'] };
}

(() => {
  const other = Art.prop;
  const draw = {
    table: [32, 20, g => {
      g.r(29, 20, 6, 18, '#6a3a1e').rr(22, 35, 20, 5, 2, '#5e3219');
      g.rr(8, 10, 48, 14, 6, '#c98a52').r(12, 12, 40, 2, '#e8b079').r(8, 20, 48, 4, '#8a4f2a');
    }],
    chair: [16, 20, g => { g.r(8, 4, 4, 34, '#6a3a1e').r(8, 6, 14, 4, '#a8683a').r(8, 13, 14, 3, '#a8683a').r(8, 22, 18, 5, '#c98a52').r(23, 26, 3, 12, '#6a3a1e'); g.outline(); }],
  };
  Art.prop = n => draw[n] ? Art.make('dine-' + n, draw[n][0], draw[n][1], draw[n][2], 'sprite') : other(n);
})();

// Builds the wooden deck over the water and puts the tables on it.
function buildDeck() {
  const m = MAPS.creek;
  rect(m, 2, 11, 9, 2, 'floor'); rect(m, 22, 11, 8, 2, 'floor');
  TABLES.forEach(([x, y]) => obj(m, () => Art.prop('table'), x, y, 2, 1, () => say(null, [`You catch a bit of table talk: "${service().talk.at(-1).toLowerCase()}!"`]), 'Table'));
}

function diners(list) {
  if (S.map !== 'creek') return;
  const { taken, meal, talk } = service();
  TABLES.forEach(([x, y], t) => {
    const left = x * T - 7, top = y * T - 6, busyTable = t < taken;
    // chairs and guests sit behind the table top
    list.push({ z: y * T + 4, f: () => {
      cx.drawImage(Art.prop('chair'), left - 4, top - 2);
      cx.save(); cx.translate(x * T + 39, 0); cx.scale(-1, 1); cx.drawImage(Art.prop('chair'), 0, top - 2); cx.restore();
      if (!busyTable) return;
      [[x * T - 8, 'right'], [x * T + 24, 'left']].forEach(([px, face], seat) => {
        const look = GUESTS[(t * 2 + seat) % GUESTS.length], bob = (last / 700 + t + seat | 0) % 5 === 0 ? 1 : 0;
        const sprite = Art.person('guest', look, face, last / 300 + t + seat);
        cx.drawImage(sprite, 0, 0, 32, 22, px - 8, y * T - 15 + bob, 32, 22);   // legs are under the table
      });
    } });
    list.push({ z: (y + 1) * T + 2, f: () => {
      const tx = x * T, ty = y * T - 1;
      const px = (dx, dy, w, h, c) => { cx.fillStyle = c; cx.fillRect(tx + dx, ty + dy, w, h); };
      if (!busyTable) { px(14, -1, 4, 3, '#e8e4dc'); return; }
      if (meal === 'tea') {
        const pot = lampsOn() ? -5 : 0;
        px(13 + pot, -4, 6, 6, '#c3cad6'); px(19 + pot, -2, 3, 2, '#c3cad6'); px(15 + pot, -6, 2, 2, '#8c94a4');
        [5, 24].forEach(dx => { px(dx, -2, 4, 4, '#ffffff'); px(dx + 1, -2, 2, 1, '#a86a2c'); px(dx + 1, -5 - ((last / 260 | 0) % 2), 1, 2, '#ffffffbb'); });
      } else if (meal === 'drinks') {
        [[5, '#ffd23f'], [14, '#ff6a7a'], [24, '#7ad86a']].forEach(([dx, c]) => { px(dx, -4, 4, 6, '#e8faff'); px(dx, -2, 4, 4, c); px(dx + 2, -7, 1, 4, '#e8483a'); });
      } else {
        [3, 22].forEach(dx => { px(dx, -1, 8, 3, '#f4f0e8'); px(dx + 1, -2, 3, 2, '#e8a02c'); px(dx + 4, -2, 3, 2, '#5aa843'); });
        px(20, 0, 5, 3, '#a8452c'); px(21, -1, 3, 2, '#e8742c');
      }
      const turn = (last / 3600 + t * 2 | 0);
      if (turn % 4 === t % 4) Chat.offer(talk[turn % talk.length], tx + 16, ty - 28);
    } });
  });
}

// ---------- evening light on the deck ----------
// string lights hang between posts along the back of each deck: tile columns of the posts
const GARLANDS = [[2, 6.5, 11], [22, 26, 30]];
const bulbs = () => GARLANDS.flatMap(posts => posts.slice(1).flatMap((end, i) => {
  const a = posts[i] * T + (i ? 0 : 2), b = end * T - (i === posts.length - 2 ? 2 : 0);
  return [...Array(5).keys()].map(n => { const k = (n + .5) / 5; return [Math.round(a + (b - a) * k), Math.round(11 * T - 24 + Math.sin(k * Math.PI) * 7)]; });
}));
const lampsOn = () => Math.max(0, Math.min(1, (S.time - 990) / 60));

// posts and wire are part of the scene, so they stand there by day too
function garlandPosts(list) {
  if (S.map !== 'creek') return;
  list.push({ z: 11 * T + 1, f: () => {
    GARLANDS.forEach(posts => posts.forEach((p, i) => {
      const x = Math.round(p * T + (i === 0 ? 1 : i === posts.length - 1 ? -3 : -1));
      cx.fillStyle = '#4a2512'; cx.fillRect(x, 11 * T - 26, 3, 30); cx.fillStyle = '#8a4f2a'; cx.fillRect(x, 11 * T - 26, 1, 30);
    }));
    bulbs().forEach(([x, y], i) => { cx.fillStyle = '#4a2512'; cx.fillRect(x - 5, y - 2, 10, 1); cx.fillStyle = ['#e8c060', '#e87860', '#70b8d8'][i % 3]; cx.fillRect(x - 1, y - 1, 3, 4); });
  } });
}

// drawn after the night shading, so these really do light up the dark
let pool;
function deckLights(camX, camY) {
  const on = lampsOn();
  if (S.map !== 'creek' || !on) return;
  if (!pool) {
    pool = document.createElement('canvas'); pool.width = pool.height = 72;
    const c = pool.getContext('2d'), g = c.createRadialGradient(36, 36, 2, 36, 36, 36);
    g.addColorStop(0, 'rgba(255,190,90,.55)'); g.addColorStop(.5, 'rgba(255,160,60,.22)'); g.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = g; c.fillRect(0, 0, 72, 72);
  }
  cx.save(); cx.translate(-camX, -camY);
  cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = on;
  TABLES.forEach(([x, y]) => cx.drawImage(pool, x * T + 16 - 36, y * T - 8 - 36));
  bulbs().forEach(([x, y], i) => {
    cx.fillStyle = 'rgba(255,200,100,.14)'; cx.beginPath(); cx.arc(x, y + 1, 4, 0, 7); cx.fill();
    cx.fillStyle = ['#ffe9a0', '#ffb09a', '#a8e8ff'][i % 3]; cx.fillRect(x - 1, y, 2, 2);
  });
  cx.globalCompositeOperation = 'source-over';
  // a hurricane lantern in the middle of every table
  TABLES.forEach(([x, y], t) => {
    const px = x * T + 14, py = y * T - 11, flicker = (last / 140 + t * 3 | 0) % 2;
    cx.fillStyle = '#3a2a30'; cx.fillRect(px, py, 5, 1); cx.fillRect(px + 1, py - 2, 3, 2); cx.fillRect(px, py + 7, 5, 2);
    cx.fillStyle = '#ffd060'; cx.fillRect(px, py + 1, 5, 6);
    cx.fillStyle = '#fff6c8'; cx.fillRect(px + 1 + flicker, py + 3 - flicker, 2, 3 + flicker);
  });
  cx.restore();
}
