// The valley changes with the year: a different place down the east road each
// season, new neighbours, a thing to hunt for, and changes to familiar maps.

const local = (name, skill, season, look, bio, lines) => ({ name, skill, season, look, bio, lines });
Object.assign(PEOPLE, {
  chintu: local('Chintu', 'Kite flyer', 'spring', { skin: '#d99a6c', hair: '#17121f', shirt: '#e8483a', pants: '#2f5f9e', style: 'spiky', hat: 'cap' }, 'Has lost five kites and is not worried.',
    ['If the string tangles, start again from the knot, not the kite.', 'Five of my kites are stuck somewhere in this park.', 'Watch me before you tell me how to hold it.']),
  leela: local('Leela', 'Painter', 'spring', { gender: 'female', skin: '#e8b48a', hair: '#5a2f1a', shirt: '#ffcf4a', pants: '#7a3d5c', style: 'long', outfit: 'scarf' }, 'Sketches the park every morning.',
    ['My first fifty sketches were bad. They were also necessary.', 'Leave white space. The eye needs somewhere to rest.', 'Colour comes last. Shape first.']),
  salim: local('Salim', 'Coconut seller', 'summer', { skin: '#a96b48', hair: '#17121f', shirt: '#f1ead8', pants: '#2f7a3c', style: 'short', beard: 'mustache', hat: 'topi' }, 'Knows every regular by their order.',
    ['I remember your usual. That is my whole app.', 'Sun like this, people want one thing, fast.', 'A good seller asks less and notices more.']),
  joy: local('Joy', 'Photographer', 'summer', { gender: 'female', skin: '#f0c7a0', hair: '#c98a3a', shirt: '#2f9a8c', pants: '#f1ead8', style: 'bob', glasses: 'shades', outfit: 'skirt' }, 'Shoots portfolios for freelancers.',
    ['Show three strong pieces, not thirty.', 'Tell them what changed, not only how it looked.', 'Freelancing is half craft, half follow-up.']),
  gulab: local('Gulab Aunty', 'Pumpkin farmer', 'fall', { gender: 'female', skin: '#b97a50', hair: '#c9c4bd', shirt: '#c4623f', pants: '#5a3a30', style: 'bun', glasses: 'round', outfit: 'apron' }, 'Grows pumpkins and patience.',
    ['A team is a field. You cannot shout a plant into growing.', 'Give them room, then check on them.', 'Praise the work you want to see again.']),
  das: local('Mr. Das', 'Librarian', 'fall', { skin: '#d99a6c', hair: '#8a8a92', shirt: '#4a4a6a', pants: '#3d3d4a', style: 'short', glasses: 'square', beard: 'goatee' }, 'Keeps the grove\'s reading bench.',
    ['If people cannot find it, you do not have it.', 'Name things the way readers ask for them.', 'Document it once, answer it forever.']),
  kamla: local('Nani Kamla', 'Knitter', 'winter', { gender: 'female', skin: '#e8b48a', hair: '#f0ece6', shirt: '#8a2f4a', pants: '#40304a', style: 'bun', outfit: 'scarf' }, 'Knits by the frozen lake.',
    ['One dropped stitch shows up a hundred rows later. Test early.', 'Finish what you start, beta. Then rest.', 'The best work is the one someone actually uses.']),
  ved: local('Ved', 'Stargazer', 'winter', { skin: '#b97a50', hair: '#241509', shirt: '#1f2a5c', pants: '#2b2b38', style: 'short', hat: 'beanie', glasses: 'round' }, 'Maps the winter sky from the hill.',
    ['A launch is only the first night of watching.', 'Look back as far as you can. Then plan.', 'Small lights still guide people home.']),
});

// Each season's place: its look, its people and what is hidden there.
const WILDS = {
  spring: { name: 'Blossom Park', about: 'find the lost kites', thing: 'kite', ground: 'grass', tree: 'blossom', npcs: [['chintu', 8, 6], ['leela', 19, 12]], finds: [[4, 4], [23, 4], [13, 14], [24, 14], [5, 14]] },
  summer: { name: 'Juhu Beach', about: 'collect seashells', thing: 'shell', ground: 'sand', tree: 'umbrella', npcs: [['salim', 9, 5], ['joy', 20, 9]], finds: [[3, 11], [12, 12], [18, 11], [25, 12], [24, 3]] },
  fall: { name: 'Banyan Grove', about: 'gather golden acorns', thing: 'acorn', ground: 'grass', tree: 'tree', npcs: [['gulab', 8, 12], ['das', 21, 5]], finds: [[3, 4], [13, 3], [25, 3], [15, 14], [24, 14]] },
  winter: { name: 'Frost Hill', about: 'catch fallen stars', thing: 'star', ground: 'grass', tree: 'pine', npcs: [['kamla', 7, 12], ['ved', 22, 5]], finds: [[4, 4], [14, 3], [14, 9], [24, 13], [4, 15]] },
};

const World = (() => {
  let base = null;   // original tiles of the creek, so season changes can be undone

  function build(season) {
    const place = WILDS[season], size = season === 'summer' ? [BEACH.w, BEACH.h] : [28, 18], m = MAPS.wild = makeMap(place.name, ...size, place.ground);
    exit(m, 0, 8, 1, 2, 'town', TX(32), TY(11));
    const clear = (x, y) => !place.finds.concat(place.npcs.map(n => n.slice(1))).some(([a, b]) => Math.abs(a - x) < 3 && Math.abs(b - y) < 3);
    const tree = (x, y) => obj(m, () => Art.prop(place.tree), x, y, 2, 1);
    const scatter = (prop, spots, w = 1) => spots.forEach(([x, y]) => obj(m, () => Art.prop(prop), x, y, w, 1));
    if (season === 'summer') {
      rect(m, 0, BEACH.shore, BEACH.w, BEACH.h - BEACH.shore, 'water', true);
      rect(m, bx(15), BEACH.shore - 3, 2, 6, 'floor');
      [[4, 13], [10, 13], [14, 15], [17, 14]].forEach(spot => tree(...spot));   // the sunbathing corner
      scatter('boat', [[bx(4), 19], [bx(21), 20]], 3); scatter('bench', [[19, 7]], 2); scatter('stall', [[24, 6]], 3);
    } else {
      // a ring of trees with a way in from the west
      for (let x = 0; x < 28; x += 2) { tree(x, 1); tree(x, 17); }
      for (let y = 3; y < 17; y += 2) { tree(26, y); if (y < 7 || y > 10) tree(0, y); }
      rect(m, 0, 8, 12, 2, 'path'); rect(m, 11, 5, 2, 5, 'path'); rect(m, 12, 5, 10, 2, 'path');
    }
    if (season === 'spring') {
      rect(m, 15, 9, 6, 3, 'water', true);
      for (let x = 5; x < 24; x += 4) for (const y of [3, 15]) if (clear(x, y)) tree(x, y);
      scatter('bench', [[9, 11], [22, 8]], 2); scatter('barrel', [[10, 7], [14, 7], [17, 8], [13, 12]]);
    }
    if (season === 'fall') {
      [[5, 6], [7, 4], [17, 3], [18, 9], [21, 11], [6, 15], [11, 13], [19, 15], [23, 8]].forEach(([x, y]) => { if (clear(x, y)) tree(x, y); });
      for (let x = 15; x < 22; x += 2) for (const y of [11, 13]) if (clear(x, y)) obj(m, () => Art.prop('pumpkin'), x, y, 1, 1);
      scatter('bench', [[19, 4]], 2); scatter('mushroom', [[3, 12], [25, 10], [10, 3]]);
    }
    if (season === 'winter') {
      rect(m, 10, 8, 10, 4, 'water');   // frozen solid, so you can walk on it
      [[3, 6], [8, 3], [19, 3], [23, 9], [18, 15], [10, 15], [24, 16]].forEach(([x, y]) => { if (clear(x, y)) tree(x, y); });
      scatter('snowman', [[6, 6], [21, 12]]); scatter('bench', [[9, 12]], 2); scatter('drift', [[4, 11], [17, 4], [22, 15]]);
    }
    if (season === 'summer') dressBeach(m);
    m.npcs = place.npcs.map(([id, x, y]) => ({ id, x, y }));
  }

  // The creek floods, shrinks and freezes with the year.
  function creek(season) {
    const m = MAPS.creek;
    if (!base) base = { t: m.t.map(r => r.slice()), solid: new Set(m.solid) };
    m.t = base.t.map(r => r.slice()); m.solid = new Set(base.solid);
    if (season === 'fall') rect(m, 2, 11, 2, 5, 'floor');                                  // a new jetty
    if (season === 'winter') {                                                             // frozen near the bank
      for (let y = 11; y < 15; y++) for (let x = 0; x < m.w; x++) m.solid.delete(x + ',' + y);
      for (let x = CX(6); x < CX(6) + 3; x++) m.solid.add(x + ',13');                                  // the boat is stuck fast
    }
  }

  // Finds: walk over them. All five earns a keepsake reward.
  const found = () => (S.finds[S.season] = S.finds[S.season] || {});
  function update() {
    if (S.map !== 'wild') return;
    const place = WILDS[S.season], got = found();
    place.finds.forEach(([x, y], i) => {
      if (got[i] || Math.hypot(x * T - S.x, y * T - 4 - S.y) > 13) return;
      got[i] = true; Sound.play('pick'); FX.burst(x * T + 8, y * T + 8, '#ffe14d', 16);
      const n = Object.keys(got).length;
      S.coins += 20; FX.text(x * T + 8, y * T - 4, n + '/5', '#ffd23f');
      if (n === 5) { S.coins += 200; S.inv.seed += 3; Sound.play('win'); say(null, [`All five ${place.thing}s! A proper explorer. +₹200 and three idea seeds.`]); }
      hud(); save();
    });
  }
  function actors(list) {
    if (S.map !== 'wild') return;
    const place = WILDS[S.season], got = found();
    place.finds.forEach(([x, y], i) => {
      if (!got[i]) list.push({ z: y * T + 6, f: () => cx.drawImage(Art.prop(place.thing), x * T, y * T - 2 + Math.round(Math.sin(last / 240 + i) * 2)) });
    });
  }
  const journalLine = () => { const p = WILDS[S.season]; return `Explore ${p.name}, down the east road: ${Object.keys(found()).length}/5 ${p.thing}s`; };

  return { build, creek, update, actors, journalLine };
})();

// Who is in town this season: some leave, some return.
const AWAY = { summer: ['meera', 'riya', 'dev', 'asha', 'kabir'], fall: ['riya', 'dev', 'asha', 'kabir'] };
let cast = null;   // the everyday villagers and where they stand
const applyWinter = applySeason;
applySeason = function () {
  if (!cast) cast = { town: MAPS.town.npcs.slice(), creek: MAPS.creek.npcs.slice() };
  const away = AWAY[S.season] || [], keep = list => list.filter(n => !away.includes(n.id));
  MAPS.creek.npcs = keep(cast.creek);
  MAPS.town.npcs = keep(cast.town).concat(MAPS.town.npcs.filter(n => !cast.town.some(c => c.id === n.id)));
  applyWinter();
  S.finds = S.finds || {};
  // drop errands whose giver has moved away
  Object.keys(S.run).forEach(id => { if ((BRIEFS[id].season || 'spring') !== S.season) delete S.run[id]; });
  World.creek(S.season); World.build(S.season);
  PLACE.wild = WILDS[S.season].name; AREA.wild = WILDS[S.season].about;
};

// Open the east road out of the market.
function openEastRoad() {
  const town = MAPS.town;
  town.objs = town.objs.filter(o => !(o.x === 32 && (o.y === 12 || o.y === 14)));
  for (const y of [11, 12, 13, 14]) for (const x of [32, 33]) town.solid.delete(x + ',' + y);
  exit(town, 33, 11, 1, 2, 'wild', 1, 8);
  World.build('spring');
}

// ---------- keepsake sprites ----------
(() => {
  const other = Art.prop;
  const draw = {
    kite: g => { for (let i = 0; i < 10; i++) g.r(15 - i, 2 + i, 2 + i * 2, 1, i % 2 ? '#e8483a' : '#ff7a5c').r(6 + i, 12 + i, 20 - i * 2, 1, '#ffcf4a'); g.r(15, 2, 2, 20, '#7a3d1d').r(6, 11, 20, 1, '#7a3d1d').r(16, 22, 1, 4, '#fff').r(13, 26, 4, 2, '#4a9ae0').r(17, 29, 4, 2, '#4a9ae0'); g.outline(); },
    shell: g => { g.oval(16, 18, 11, 9, '#ffb8a0').oval(13, 14, 5, 4, '#ffe0d4'); for (const x of [8, 12, 16, 20, 24]) g.r(x, 13, 1, 13, '#d9785c'); g.r(11, 25, 11, 4, '#e8947a'); g.outline(); },
    acorn: g => { g.oval(16, 20, 8, 9, '#e8a31c').oval(13, 17, 3, 4, '#ffd860').rr(6, 8, 20, 8, 4, '#8a5a1c').r(10, 10, 3, 2, '#b8802c').r(18, 11, 3, 2, '#b8802c').r(15, 3, 3, 6, '#5a3a14'); g.outline(); },
    star: g => { g.r(14, 3, 4, 26, '#ffe14d').r(3, 14, 26, 4, '#ffe14d').oval(16, 16, 7, 7, '#ffd23f').oval(15, 14, 3, 3, '#fff8c0').r(8, 8, 3, 3, '#ffe14d').r(21, 8, 3, 3, '#ffe14d').r(8, 21, 3, 3, '#ffe14d').r(21, 21, 3, 3, '#ffe14d'); g.outline('#a8741c'); },
  };
  Art.prop = n => draw[n] ? Art.make('keep-' + n, 16, 16, draw[n], 'sprite') : other(n);
})();
