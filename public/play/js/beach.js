// A busy Juhu Beach for Summer: food and toy stalls, their vendors and a crowd.
// The beach is laid out on a small plan and stretched, so everything has room.
const BEACH = { w: 41, h: 22, shore: 18 };
const bx = x => Math.round(x * 1.45), by = y => Math.round(y * 1.3);
const spread = ([x, y]) => [bx(x), by(y)];

// Stalls: [prop colour, tile x, tile y, sign]
// the stalls make a food court east of the jetty; sunbathing is on the west side
const BEACH_STALLS = [['green', 27, 11, 'BHEL'], ['red', 24, 6, 'COCONUT'], ['blue', 29, 5, 'ICE GOLA'], ['pink', 33, 11, 'KULFI'], ['gold', 34, 6, 'TOYS']];

Object.assign(PEOPLE, {
  bablu: local('Bablu', 'Bhel puri stall', 'summer', { skin: '#a96b48', hair: '#17121f', shirt: '#4f9a3a', pants: '#2b2b38', style: 'spiky', beard: 'mustache', outfit: 'apron' }, 'Mixes bhel faster than you can order.',
    ['Spicy or medium? Ask before you assume.', 'My menu has four things. People decide quickly.']),
  pinki: local('Pinki', 'Ice gola cart', 'summer', { gender: 'female', skin: '#e8b48a', hair: '#3a2318', shirt: '#4a9ae0', pants: '#d9487a', style: 'pony', hat: 'cap' }, 'Every colour of syrup, all of them sticky.',
    ['Kids point at colours, not at names. Design for pointing.', 'In this heat, nobody waits long.']),
  meena: local('Meena', 'Kulfi seller', 'summer', { gender: 'female', skin: '#d99a6c', hair: '#8a8a92', shirt: '#c4447a', pants: '#5a2f5c', style: 'bun', glasses: 'round', outfit: 'scarf' }, 'Has sold kulfi here for thirty summers.',
    ['Same recipe, thirty years. Consistency brings them back.', 'A smile is part of the service.']),
  raju_toys: local('Golu', 'Toy stall', 'summer', { skin: '#b97a50', hair: '#241509', shirt: '#ffcf4a', pants: '#2f5f9e', style: 'short', outfit: 'apron' }, 'Sells pinwheels, balls and paper boats.',
    ['Let them touch it. That is the best demo.', 'The simplest toy sells the most.']),
});
Object.assign(JOBS, {
  bablu: { tool: ['prop', 'pot'], fx: '#ffb02e', say: ['BHEL PURI', 'EXTRA SEV'] },
  pinki: { tool: ['prop', 'gem'], fx: '#7ac8ff', say: ['ICE GOLA', 'KALA KHATTA'] },
  meena: { tool: ['icon', 'chai'], fx: '#ffffff', say: ['KULFI', 'MALAI KULFI'] },
  raju_toys: { tool: ['prop', 'kite'], fx: '#ff7aa8', say: ['TOYS', 'TWENTY ONLY'] },
});
const VENDORS = ['bablu', 'pinki', 'meena'];   // these sell a snack that restores energy

WILDS.summer.npcs = [['salim', 25, 7], ['joy', 31, 8], ['bablu', 28, 12], ['pinki', 30, 6], ['meena', 34, 12], ['raju_toys', 35, 7]];
WILDS.summer.finds = WILDS.summer.finds.map(spread);

function buySnack(id) {
  if (S.coins < 15) { Sound.play('bad'); return toast('Not enough coins'); }
  if (S.energy >= 100) return toast('You are full of energy already.');
  S.coins -= 15; S.energy = Math.min(100, S.energy + 30); Sound.play('pick'); FX.text(S.x + 8, S.y - 14, '+30 ENERGY', '#a4e86a'); hud(); save();
}

// the beach crowd walks between these tile pairs
const BEACH_ROUTES = [[[2, 6], [25, 6]], [[25, 8], [3, 8]], [[2, 13], [13, 13]], [[24, 11], [24, 3]], [[16, 12], [16, 16]], [[27, 13], [20, 10]]].map(route => route.map(spread));

// swim rings, beach balls and towels scattered over the sand
(() => {
  const other = Art.prop;
  const draw = {
    ball: [16, 16, g => { g.oval(16, 20, 10, 10, '#ffffff').r(7, 18, 19, 5, '#e8483a').r(14, 11, 5, 19, '#4a9ae0').oval(12, 15, 3, 2, '#fff'); g.outline(); }],
    towel: [32, 16, g => { for (let x = 4; x < 60; x += 8) g.r(x, 8, 8, 20, (x / 8 | 0) % 2 ? '#fff4e0' : '#2fa89a'); g.r(4, 8, 56, 2, '#ffffff'); g.outline(); }],
    castle: [16, 16, g => { g.r(6, 18, 20, 11, '#d9a85c').r(4, 12, 7, 18, '#e8bd76').r(21, 12, 7, 18, '#e8bd76').r(13, 8, 7, 12, '#e8bd76').r(4, 10, 2, 3, '#e8bd76').r(9, 10, 2, 3, '#e8bd76').r(21, 10, 2, 3, '#e8bd76').r(26, 10, 2, 3, '#e8bd76').r(14, 23, 5, 6, '#8a5a24').r(16, 1, 1, 8, '#6a3a14').r(17, 1, 7, 4, '#e8483a'); g.outline(); }],
  };
  // a stall with its awning in another colour
  const AWNING = { green: [79, 154, 58], blue: [47, 120, 196], pink: [217, 72, 122], gold: [224, 160, 30] };
  const painted = {};
  function stall(colour) {
    if (colour === 'red') return other('stall');
    return painted[colour] || (painted[colour] = (() => {
      const source = other('stall'), c = document.createElement('canvas'); c.width = source.width; c.height = source.height;
      const ctx = c.getContext('2d'); ctx.drawImage(source, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height), d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] && d[i] > 140 && d[i + 1] < d[i] * .55 && d[i + 2] < d[i] * .55) { const k = d[i] / 217; [d[i], d[i + 1], d[i + 2]] = AWNING[colour].map(v => v * k); }
      }
      ctx.putImageData(data, 0, 0);
      return c;
    })());
  }
  Art.prop = n => n.startsWith('stall-') ? stall(n.slice(6)) : draw[n] ? Art.make('beach-' + n, draw[n][0], draw[n][1], draw[n][2], 'sprite') : other(n);
})();

// coconut palms with a leaning trunk
(() => {
  const other = Art.prop;
  function palm(lean) {
    return Art.make('palm' + lean, 32, 48, g => {
      for (let y = 30; y < 94; y++) {
        const x = 29 + Math.round(lean * ((94 - y) / 64) ** 2 * 10);
        g.r(x, y, 8, 1, y % 7 < 2 ? '#8a5a24' : '#b8823c').r(x, y, 2, 1, '#d9a85c');
      }
      const cx2 = 33 + lean * 10, cy = 28;
      [[-28, -6], [28, -4], [-22, 14], [24, 16], [-8, -22], [14, -20]].forEach(([dx, dy], n) => {
        for (let i = 0; i <= 20; i++) {
          const t = i / 20, x = Math.round(cx2 + dx * t), y = Math.round(cy + dy * t - Math.sin(t * Math.PI) * 10), w = Math.round((1 - t) * 8) + 2;
          g.r(x - (w >> 1), y, w, 4, n % 2 ? '#2f9a3a' : '#48b848').r(x - (w >> 1), y, w, 1, '#8ada5c');
        }
      });
      g.oval(cx2 - 4, cy + 5, 4, 4, '#7a4a1c').oval(cx2 + 4, cy + 6, 4, 4, '#8a5a24').rr(18, 90, 30, 6, 3, '#d9a85c');
      g.outline();
    }, true);
  }
  Art.prop = n => n === 'palm' ? palm(1) : n === 'palm-left' ? palm(-1) : other(n);
})();

// called after the beach map is built
function dressBeach(m) {
  BEACH_STALLS.forEach(([colour, x, y]) => {
    if (colour !== 'red') obj(m, () => Art.prop('stall-' + colour), x, y, 3, 1);
  });
  // palms at uneven spacing and depth along the top of the beach
  [['palm', 1, 2], ['palm-left', 6, 1], ['palm', 12, 1], ['palm-left', 15, 2], ['palm', 24, 1], ['palm-left', 26, 5], ['palm', 1, 12]]
    .forEach(([prop, x, y]) => obj(m, () => Art.prop(prop), bx(x), by(y), 1, 1));
  [['castle', 3, 16, 1], ['castle', 31, 15, 1], ['ball', 13, 16, 1], ['ball', 19, 15, 1], ['towel', 8, 17, 2], ['towel', 13, 12, 2], ['table', 31, 10, 2], ['table', 37, 12, 2]]
    .forEach(([prop, x, y, w]) => obj(m, () => Art.prop(prop), x, y, w, 1));
}
function beachSigns(list) {
  if (S.map !== 'wild' || S.season !== 'summer') return;
  BEACH_STALLS.forEach(([, x, y, name]) => list.push({ z: (y + 1) * T + 1, f: () => Chat.sign(cx, name, x * T + 24, y * T + 2) }));
}
