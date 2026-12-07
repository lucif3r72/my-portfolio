// The four corners of the valley: Mango Orchard, Kite Meadow, Sunset Hill and
// Lighthouse Point. Each has someone to meet and one thing to do each day.

const Corners = (() => {
  const W = 26, H = 18;
  const NEW = {
    orchard: { name: 'Mango Orchard', about: 'shake the fruit trees', keeper: ['mali', 15, 12] },
    meadow: { name: 'Kite Meadow', about: 'chase butterflies', keeper: ['pinky', 16, 5] },
    hill: { name: 'Sunset Hill', about: 'frame three photos', keeper: ['anaya', 16, 12] },
    point: { name: 'Lighthouse Point', about: 'signal the boats', keeper: ['rao', 8, 12] },
  };
  Object.assign(PEOPLE, {
    mali: { name: 'Mali Kaka', skill: 'Orchard keeper', local: true, bio: 'Looks after the oldest trees in the valley.', lines: ['Give a tree one good shake. Six trees and I will pay you.', 'You can see how many are left. People like that.'],
      look: { skin: '#a96b48', hair: '#d8d4cc', shirt: '#5a8a3a', pants: '#6a5238', style: 'short', beard: 'full', eyes: '#2a1a24' } },
    pinky: { name: 'Pinky', skill: 'Butterfly counter', local: true, bio: 'Has named every butterfly, twice.', lines: ['Catch all six! Walk right into them.', 'They never sit still. Buttons should.'],
      look: { gender: 'female', skin: '#e8b48a', hair: '#241509', shirt: '#ff7aa8', pants: '#4a6aa8', style: 'pony', outfit: 'skirt', eyes: '#4a2c20' } },
    anaya: { name: 'Anaya', skill: 'Photographer', local: true, bio: 'Teaches composition from the top of the hill.', lines: ['Use the three tripods. Pick the better frame each time.', 'A photo and a screen both need one thing to look at first.'],
      look: { gender: 'female', skin: '#d99a6c', hair: '#17121f', shirt: '#7b61ff', pants: '#2b2b38', style: 'bob', glasses: 'round', eyes: '#2a1a24' } },
    rao: { name: 'Captain Rao', skill: 'Lighthouse keeper', local: true, bio: 'Signals the fishing boats home.', lines: ['Use the lighthouse, watch the lamps, then light them in the same order.', 'Forgot? Look again. Nobody should have to memorise a screen.'],
      look: { skin: '#b97a50', hair: '#d8d4cc', shirt: '#2f4a7a', pants: '#2b2b38', style: 'short', beard: 'full', hat: 'cap', eyes: '#2a1a24' } },
  });

  // more people about, each with something to say
  const look = (gender, shirt, pants, style, hair = '#241509', skin = '#d99a6c', extra = {}) => ({ gender, shirt, pants, style, hair, skin, eyes: '#2a1a24', ...extra });
  const FOLK = {
    orchard: [['ramu', 6, 7, 'Ramu', 'Fruit picker', ['Ripe ones smell sweet. Trust your nose.'], look('male', '#c4623f', '#4a3a2a', 'short', '#17121f', '#a96b48', { hat: 'cap' })],
      ['sunita', 18, 7, 'Sunita', 'Pickle maker', ['One mango, nine pickles. Reuse is a design system.'], look('female', '#e8a020', '#8a3a4a', 'bob', '#241509', '#d99a6c', { outfit: 'skirt' })],
      ['golu', 9, 13, 'Golu', 'Taster', ['I am testing. Very thoroughly. With my mouth.'], look('male', '#4a9ae0', '#2b2b38', 'spiky')]],
    meadow: [['ishaan', 7, 9, 'Ishaan', 'Kite flyer', ['Small pulls. Watch. Adjust. Same as iterating.'], look('male', '#e8483a', '#35304f', 'spiky')],
      ['meenal', 20, 9, 'Meenal', 'Picnicker', ['Sit. Not every day needs a deadline.'], look('female', '#5aa843', '#6a4a8a', 'pony', '#3a2318', '#e8b48a', { outfit: 'skirt' })],
      ['bittu', 9, 14, 'Bittu', 'Runner', ['Kai po che!'], look('male', '#ffd23f', '#4a6aa8', 'short')],
      ['nani', 17, 12, 'Nani', 'Storyteller', ['In my day the buttons were real buttons.'], look('female', '#b58cf0', '#5a4a6a', 'bob', '#d8d4cc', '#c98a5c', { glasses: 'round' })]],
    hill: [['farhan', 6, 11, 'Farhan', 'Sketcher', ['I draw it badly first. Then less badly.'], look('male', '#2f9a8c', '#2b2b38', 'short', '#17121f', '#b97a50', { glasses: 'square' })],
      ['tanvi', 19, 10, 'Tanvi', 'Hiker', ['A clear path and one bench. Good journey design.'], look('female', '#e8871e', '#4a5a3a', 'pony', '#a0481c')],
      ['joseph', 10, 6, 'Uncle Joseph', 'Sunset watcher', ['Same hill every evening. Never the same sky.'], look('male', '#8a7a58', '#3d4a6b', 'short', '#d8d4cc', '#c98a5c', { beard: 'full' })]],
    point: [['kishan', 17, 11, 'Kishan', 'Fisher', ['Patience. The good insight bites late.'], look('male', '#5a8a9a', '#3a4a5a', 'short', '#17121f', '#a96b48', { beard: 'stubble' })],
      ['rhea', 11, 12, 'Rhea', 'Visitor', ['I came for the view and stayed for the boats.'], look('female', '#ff7aa8', '#4a6aa8', 'bob', '#241509', '#e8b48a')],
      ['om', 5, 6, 'Om', 'Net mender', ['One torn knot and the whole net fails. Check the edges.'], look('male', '#c0483c', '#2b2b38', 'spiky')]],
  };
  Object.values(FOLK).flat().forEach(([id, , , name, skill, lines, face]) => { PEOPLE[id] = { name, skill, lines, look: face, local: true, bio: skill + ' in the valley.' }; });

  const FRUIT_TREES = [[4, 5], [9, 5], [16, 5], [21, 5], [4, 10], [9, 10], [18, 10], [21, 14]];
  const WINGS = [[5, 6], [10, 11], [18, 7], [21, 13], [7, 14], [14, 5]];
  const PHOTOS = [
    { x: 5, y: 6, ask: 'The sun is setting. Where should it sit in the frame?', right: 'A third of the way in', wrong: 'Dead centre, tiny', why: 'Off-centre gives the eye somewhere to travel. Thirds are a handy starting grid.' },
    { x: 13, y: 4, ask: 'A friend in a white shirt. Which background?', right: 'The dark hillside', wrong: 'The white clouds', why: 'Contrast makes the subject readable. Text on a screen is no different.' },
    { x: 20, y: 6, ask: 'Temple, tree, bird, boat and sign. What goes in?', right: 'The temple and one tree', wrong: 'All five of them', why: 'One clear subject beats five competing ones. That is visual hierarchy.' },
  ];
  const LAMPS = [{ x: 7, colour: '#ff5a4a', name: 'red' }, { x: 10, colour: '#4ab8ff', name: 'blue' }, { x: 13, colour: '#ffd23f', name: 'yellow' }];
  const SEQUENCES = [[0, 2, 1, 2], [1, 0, 0, 2], [2, 1, 0, 1]];
  let flash = [], entered = 0;

  // each day and season starts afresh
  function today() {
    const o = S.corners;
    if (o && o.day === S.day && o.season === S.season) return o;
    return (S.corners = { day: S.day, season: S.season, shaken: [], caught: [], shots: [], seq: 0, done: {} });
  }
  function reward(key, pay, lesson) {
    const o = today();
    if (o.done[key]) return;
    o.done[key] = true; S.coins += pay; Sound.play('win'); hud(); save();
    say(null, [`${NEW[key].name} done for today! +₹${pay}`, lesson]);
  }

  // ---------- the four things to do ----------
  function shake(i) {
    const o = today(), [x, y] = FRUIT_TREES[i];
    if (o.shaken.includes(i)) return toast('Picked clean. More tomorrow.');
    if (o.done.orchard) return toast('Enough for today. Leave some for the parrots.');
    o.shaken.push(i); shake_ = { i, until: last + 500 }; S.coins += 8; Sound.play('dig');
    FX.burst(x * T + 16, y * T - 20, '#ffb020', 14); FX.text(x * T + 16, y * T - 30, `${o.shaken.length}/6`, '#ffd23f'); hud(); save();
    if (o.shaken.length >= 6) reward('orchard', 40, 'You always knew how many were left. Visible progress keeps people going.');
  }
  let shake_ = null;
  const wing = (i, t = last) => {
    const [x, y] = WINGS[i];
    return [x * T + Math.sin(t / 900 + i * 2) * 20 + Math.sin(t / 370 + i) * 6, y * T + Math.cos(t / 700 + i * 3) * 14];
  };
  function photo(i) {
    const o = today(), p = PHOTOS[i];
    if (o.shots.includes(i)) return toast('You already have this shot. Try another tripod.');
    const pick = good => () => {
      if (!good) { Sound.play('bad'); return say(null, ['Hmm. The eye does not know where to look. Try again.']); }
      o.shots.push(i); Sound.play('pick'); hud(); save();
      if (o.shots.length === PHOTOS.length) return reward('hill', 90, p.why);
      say(null, [`Click! ${p.why}`]);
    };
    const options = [[p.right, pick(true)], [p.wrong, pick(false)]];
    say(null, [p.ask], (S.day + i) % 2 ? options.reverse() : options);
  }
  const sequence = () => SEQUENCES[(S.day - 1) % SEQUENCES.length];
  function showSignal() {
    if (today().done.point) return toast('The boats are home. Come back tomorrow.');
    today().seq = 0;
    flash = sequence().map((lamp, n) => ({ lamp, from: last + 500 + n * 800, until: last + 1000 + n * 800 }));
    Sound.play('talk'); toast('Watch the lamps, then light them in the same order.');
  }
  function light(n) {
    const o = today();
    if (o.done.point) return toast('The boats are home. Come back tomorrow.');
    flash = [{ lamp: n, from: last, until: last + 350 }];
    if (sequence()[o.seq] !== n) { o.seq = 0; Sound.play('bad'); return toast('Not that one. Use the lighthouse to see the signal again.'); }
    o.seq++; Sound.play('pick'); FX.text(LAMPS[n].x * T + 8, 7 * T, `${o.seq}/${sequence().length}`, '#ffd23f');
    if (o.seq === sequence().length) reward('point', 80, 'Replaying the signal beat remembering it. Show people their options; do not make them recall.');
  }

  function update() {
    if (S.map !== 'meadow') return;
    const o = today();
    WINGS.forEach((_, i) => {
      if (o.caught.includes(i)) return;
      const [x, y] = wing(i);
      if (Math.hypot(x - S.x, y - S.y) > 13) return;
      o.caught.push(i); Sound.play('pick'); FX.burst(x + 8, y + 4, '#ffc4da', 10); FX.text(x + 8, y - 6, `${o.caught.length}/6`, '#ffd23f'); save();
      if (o.caught.length === WINGS.length) reward('meadow', 60, 'Moving targets are tiring to hit. Keep buttons where people expect them.');
    });
  }

  // ---------- art ----------
  const art = {
    fruit: full => Craft.on ? Craft.prop(S.season === 'winter' ? 'snow' : full ? 'fruit' : 'tree') : sprite('c-fruit-' + full + S.season, 40, 46, g => {
      const winter = S.season === 'winter', leaf = winter ? '#dce8f6' : S.season === 'fall' ? '#c9782c' : '#3f8f3f', light = winter ? '#ffffff' : S.season === 'fall' ? '#e8a040' : '#62b44c';
      g.r(17, 28, 7, 16, '#7a4524').r(18, 28, 2, 16, '#a86c38').oval(20, 18, 17, 14, leaf).oval(15, 13, 8, 6, light).oval(27, 18, 6, 5, light);
      if (full) [[9, 20], [17, 25], [27, 24], [31, 15], [22, 12], [13, 10]].forEach(([x, y]) => g.oval(x, y, 2, 3, '#ffb020').r(x - 1, y - 2, 1, 1, '#ffe080'));
    }),
    tripod: done => sprite('c-tripod-' + done, 18, 24, g => g.r(8, 10, 2, 13, '#4a4458').r(4, 14, 2, 9, '#4a4458').r(12, 14, 2, 9, '#4a4458').r(3, 3, 12, 8, '#2b2b38').r(6, 1, 5, 2, '#2b2b38').r(7, 5, 4, 4, done ? '#a4e86a' : '#8fd3ff')),
    tower: () => sprite('c-tower', 36, 70, g => {
      for (let y = 22; y < 68; y++) { const half = 8 + Math.round((y - 22) / 8); g.r(18 - half, y, half * 2, 1, (y - 22) % 16 < 8 ? '#f4f0e8' : '#d9483b'); }
      g.r(9, 19, 18, 3, '#4a4458').r(11, 9, 14, 10, '#ffe27a').r(14, 9, 2, 10, '#4a4458').r(20, 9, 2, 10, '#4a4458').r(10, 6, 16, 3, '#4a4458').r(15, 2, 6, 4, '#d9483b').r(15, 56, 6, 12, '#5a2a1c');
    }),
    lamp: (colour, lit) => sprite('c-lamp-' + colour + lit, 16, 24, g => g.r(7, 10, 2, 13, '#4a4458').r(4, 21, 8, 2, '#4a4458').oval(8, 7, 5, 5, lit ? colour : '#6a6480').r(5, 4, 3, 2, lit ? '#ffffff' : '#9a94aa')),
    basket: () => Craft.on ? Craft.prop('cratemango') : sprite('c-basket', 14, 13, g => g.rr(2, 5, 10, 7, 2, '#a86c38').r(2, 7, 10, 1, '#c98a4e').oval(5, 4, 2, 2, '#ffb020').oval(9, 4, 2, 2, '#ff8a2c')),
    scarecrow: () => sprite('c-crow', 20, 30, g => g.r(9, 12, 2, 17, '#7a4524').r(2, 13, 16, 2, '#7a4524').r(6, 13, 8, 9, '#4a6aa8').oval(10, 9, 4, 4, '#e8c076').r(4, 4, 12, 2, '#8a5530').r(7, 1, 6, 4, '#8a5530').r(8, 8, 1, 1, '#2a1a24').r(11, 8, 1, 1, '#2a1a24')),
    pavilion: () => sprite('c-pavilion', 52, 48, g => {
      for (let i = 0; i < 14; i++) g.r(24 - i * 1.8 | 0, 4 + i, 4 + i * 3.6 | 0, 1, i % 3 ? '#a8603a' : '#c4784c');
      g.r(24, 0, 4, 4, '#ffd23f').r(2, 18, 48, 3, '#6a3a1c').r(8, 21, 3, 22, '#c98a4e').r(24, 21, 3, 18, '#a86c38').r(41, 21, 3, 22, '#c98a4e').r(4, 43, 44, 4, '#b9b4c6').r(11, 35, 30, 2, '#e0a868');
    }),
    rock: () => Craft.on ? Craft.prop('rock') : sprite('c-rock', 18, 14, g => g.oval(8, 8, 7, 5, '#8a7466').oval(6, 6, 3, 2, '#b09c8c').oval(13, 10, 4, 3, '#6a5650')),
    house: roof => Build.house(roof),
    hut: () => Build.house('thatch'),
  };

  function base(key) {
    const m = MAPS[key] = makeMap(NEW[key].name, W, H, 'grass');
    sprinkle(m, 60);
    m.decor = [];
    for (let i = 0; i < 40; i++) m.decor.push({ x: (i * 53 + 7) % (W - 4) + 2, y: (i * 29 + 11) % (H - 4) + 2, c: ['#ff7aa8', '#ffffff', '#b58cf0', '#ff9d4d'][i % 4] });
    const [id, x, y] = NEW[key].keeper;
    m.npcs.push({ id, x, y });
    PLACE[key] = NEW[key].name; AREA[key] = NEW[key].about;
    FOLK[key].forEach(([who, px, py]) => m.npcs.push({ id: who, x: px, y: py }));
    return m;
  }
  const say1 = line => () => say(null, [line]);

  // make a two-wide road through anything standing in the way
  function clearRoad(m, x, y, w, h, tile) {
    m.objs = m.objs.filter(o => {
      const hit = o.x < x + w && o.x + o.fw > x && o.y >= y && o.y - o.fh + 1 < y + h;
      if (hit) for (let i = o.x; i < o.x + o.fw; i++) for (let j = o.y - o.fh + 1; j <= o.y; j++) m.solid.delete(i + ',' + j);
      return !hit;
    });
    rect(m, x, y, w, h, tile);
    if (m.decor) m.decor = m.decor.filter(d => !(d.x >= x && d.x < x + w && d.y >= y && d.y < y + h));
  }
  // the seasonal east area is rebuilt each season, so its north road is too
  function openHillRoad() {
    const m = MAPS.wild;
    if (m.exits.some(e => e.to === 'hill')) return;
    clearRoad(m, 15, 0, 2, 8, S.season === 'summer' ? 'sand' : 'path');
    exit(m, 15, 0, 2, 1, 'hill', 12, 16);
  }

  function setup() {
    const home = MAPS.home, creek = MAPS.creek;
    // roads out of the home plot and the creek
    clearRoad(home, 21, 0, 2, 11, 'path'); exit(home, 21, 0, 2, 1, 'orchard', 12, 16);
    clearRoad(home, 7, 13, 2, 7, 'path'); exit(home, 7, 19, 2, 1, 'meadow', 12, 1);
    clearRoad(creek, creek.w - 3, 8, 3, 2, 'sand'); exit(creek, creek.w - 1, 8, 1, 2, 'point', 1, 8);

    let m = base('orchard');
    rect(m, 12, 8, 2, 10, 'path'); exit(m, 12, 17, 2, 1, 'home', 21, 1);
    border(m);
    FRUIT_TREES.forEach(([x, y], i) => obj(m, () => art.fruit(!today().shaken.includes(i)), x, y, 2, 1, () => shake(i), 'Shake the tree'));
    obj(m, art.hut, 11, 7, 3, 1, say1('Baskets, a ladder and a very old radio.'), 'Orchard hut');

    m = base('meadow');
    rect(m, 12, 0, 2, 8, 'path'); exit(m, 12, 0, 2, 1, 'home', 7, 18);
    border(m);
    [[4, 4], [20, 5], [6, 12], [19, 11]].forEach(([x, y]) => obj(m, () => Art.prop('bush'), x, y, 1, 1));
    obj(m, () => Art.prop('bench'), 11, 9, 2, 1, say1('You watch the kites. Someone far off shouts "kai po che!"'), 'Bench');
    [[8, 8], [17, 14]].forEach(([x, y]) => obj(m, () => Art.prop('kite'), x, y, 1, 1, say1('A kite waiting for the wind.'), 'Kite'));

    m = base('hill');
    rect(m, 12, 7, 2, 11, 'path'); rect(m, 5, 7, 16, 2, 'path'); exit(m, 12, 17, 2, 1, 'wild', 15, 1);
    border(m);
    PHOTOS.forEach((p, i) => obj(m, () => art.tripod(today().shots.includes(i)), p.x, p.y, 1, 1, () => photo(i), 'Take a photo'));
    [[3, 12], [8, 13], [21, 12]].forEach(([x, y]) => obj(m, () => Art.prop('bush'), x, y, 1, 1));
    obj(m, () => Art.prop('bench'), 8, 5, 2, 1, say1('The whole valley, from up here, fits on one screen.'), 'Bench');

    m = base('point');
    rect(m, 0, 8, 15, 2, 'path'); rect(m, 15, 0, 3, H, 'sand'); rect(m, 18, 0, W - 18, H, 'water', true);
    rect(m, 18, 12, 4, 2, 'floor'); exit(m, 0, 8, 1, 2, 'creek', creek.w - 2, 8);
    m.decor = m.decor.filter(d => d.x < 15);
    for (let x = 0; x < 15; x += 2) { tree(m, x, 2); tree(m, x, H - 1); }
    [4, 6, 12, 14].forEach(y => tree(m, 0, y));
    obj(m, art.tower, 15, 6, 2, 1, showSignal, 'Lighthouse');
    LAMPS.forEach((l, n) => obj(m, () => art.lamp(l.colour, flash.some(f => f.lamp === n && last >= f.from && last < f.until)), l.x, 7, 1, 1, () => light(n), `Light the ${l.name} lamp`));
    obj(m, () => Art.prop('boat'), 21, 5, 3, 1); obj(m, () => Art.prop('boat'), 22, 16, 3, 1);
    openHillRoad();
    dress();
    village();
  }

  // Houses and shops around the market and creek, a boardwalk along the whole
  // bank, and more mango trees. Nothing is placed over a road, person or pickup.
  function village() {
    // people who only arrive in a later season need their ground kept clear too
    const later = [...Object.values(CLIENTS), ...Object.values(PERSONAS)].map(p => ['town', p.x, p.y]);
    const spots = [...Object.values(BRIEFS).flatMap(b => b.spots), ...NOTES, ...FIRES, ...LEAVES, ...later];
    const fits = (key, x, y, w) => {
      const m = MAPS[key];
      if (x < 2 || x + w > m.w - 2 || y < 3 || y > m.h - 3) return false;
      for (let i = x - 1; i <= x + w; i++) for (let j = y - 1; j <= y + 1; j++) {
        if (m.npcs.some(n => n.x === i && n.y === j) || spots.some(s => s[0] === key && s[1] === i && s[2] === j)) return false;
        if (i >= x && i < x + w && (m.solid.has(i + ',' + j) || m.exits.some(e => i >= e.x && i < e.x + e.w && j >= e.y && j < e.y + e.h))) return false;
      }
      for (let i = x; i < x + w; i++) if (m.t[y][i] === 'water') return false;
      return true;
    };
    // build on the wanted tile, or the nearest one beside it that is clear
    const put = (key, img, x, y, w, label, line) => {
      for (const dy of [0, -1, 1]) for (const dx of [0, 1, -1, 2, -2, 3, -3, 4, -4]) {
        if (!fits(key, x + dx, y + dy, w)) continue;
        return obj(MAPS[key], img, x + dx, y + dy, w, 1, line ? say1(line) : null, label);
      }
    };
    const house = roof => () => art.house(roof);
    [[33, 24, 'red'], [38, 24, 'blue'], [33, 18, 'green']].forEach(([x, y, roof]) => put('town', house(roof), x, y, 3, 'House', 'Someone is frying onions. The window is the best notification there is.'));
    [[11, 8, 'green'], [28, 8, 'gold'], [34, 13, 'blue']].forEach(([x, y, c]) => put('town', () => Art.prop('stall-' + c), x, y, 3, 'Market shop', 'Bangles, spices and a handwritten price list with excellent hierarchy.'));
    const creek = MAPS.creek;
    for (let x = CX(2); x < CX(29); x++) if (creek.t[11][x] === 'water') rect(creek, x, 11, 1, 1, 'floor');
    [[5, 5, 'red'], [13, 5, 'blue'], [27, 5, 'plum'], [35, 5, 'green']].forEach(([x, y, roof]) => put('creek', house(roof), x, y, 3, 'House', 'Fishing nets drying, and a radio playing the cricket.'));
    [[6, 3], [18, 3], [13, 5], [6, 5], [18, 15], [3, 9], [22, 9]].forEach(([x, y]) => put('orchard', () => art.fruit(true), x, y, 2));
  }

  // the furniture of each place; anything that would sit on a road or neighbour is skipped
  function dress() {
    const put = (key, img, x, y, w = 1, label, line) => {
      const m = MAPS[key];
      for (let i = x - 1; i < x + w + 1; i++) if (m.npcs.some(n => n.x === i && Math.abs(n.y - y) < 2)) return;
      for (let i = x; i < x + w; i++) if (m.solid.has(i + ',' + y) || m.t[y][i] === 'path') return;
      obj(m, img, x, y, w, 1, line ? say1(line) : null, label);
    };
    const prop = n => () => Art.prop(n);
    const rail = (key, x0, x1, y) => { for (let x = x0; x <= x1; x++) put(key, FarmArt.railH, x, y); };
    // orchard: fenced rows, baskets, a scarecrow, a lily pond
    rail('orchard', 3, 9, 7); rail('orchard', 16, 22, 7);
    ovalPond(MAPS.orchard, { x: 3, y: 12, w: 5, h: 3 });
    [[14, 8], [15, 8], [17, 13], [16, 15], [10, 12]].forEach(([x, y]) => put('orchard', art.basket, x, y));
    [[20, 11], [6, 15], [10, 15]].forEach(([x, y]) => put('orchard', FarmArt.hay, x, y));
    put('orchard', art.scarecrow, 15, 14, 1, 'Scarecrow', 'He has one job and a very clear silhouette.');
    // meadow: pavilion, picnic cloth, flags and flowers
    MAPS.meadow.rugs = [[18, 12, 3, 2, '#f4f0e8', '#e8483a']];
    put('meadow', art.pavilion, 3, 8, 3, 'Pavilion', 'Shade, a flask of chai and a pile of spare string.');
    rail('meadow', 3, 8, 12); rail('meadow', 16, 22, 3);
    [[3, 14], [15, 15], [22, 8], [10, 4]].forEach(([x, y]) => put('meadow', prop('tulips'), x, y));
    // hill: pavilion at the top, a railing along the edge, blossom and lamps
    put('hill', art.pavilion, 16, 4, 3, 'Gazebo', 'Carved initials, and under them: "version 2".');
    rail('hill', 3, 10, 15); rail('hill', 16, 22, 15);
    [[3, 5], [21, 10], [8, 11]].forEach(([x, y]) => put('hill', prop('blossom'), x, y, 2));
    [[11, 10], [14, 10]].forEach(([x, y]) => put('hill', prop('lamp'), x, y));
    [[4, 13], [18, 12]].forEach(([x, y]) => put('hill', prop('tulips'), x, y));
    // lighthouse point: keeper's cottage, rocks, nets and crates
    put('point', art.hut, 10, 5, 3, 'Keeper’s cottage', 'A logbook, a kettle and charts annotated in three colours.');
    [[15, 2], [17, 3], [16, 10], [17, 15], [15, 16]].forEach(([x, y]) => put('point', art.rock, x, y));
    [[14, 12], [14, 13], [5, 12]].forEach(([x, y]) => put('point', prop('crate'), x, y));
    put('point', prop('net'), 3, 14, 2); put('point', prop('rack'), 11, 15, 2);
    rail('point', 3, 8, 4);
    [[7, 15], [13, 5]].forEach(([x, y]) => put('point', prop('lamp'), x, y));
  }

  // kites tug over the meadow and gulls circle the lighthouse
  function sky(list) {
    if (S.map === 'meadow') [[7, 5, '#e8483a', '#ffd23f'], [20, 4, '#4a9ae0', '#ffffff'], [14, 3, '#7b61ff', '#ff9ac0']].forEach(([tx, ty, a, b], i) => list.push({ z: 9100, f: () => {
      const x = Math.round(tx * T + Math.sin(last / 800 + i * 2) * 14), y = Math.round(ty * T + Math.cos(last / 600 + i) * 7);
      cx.strokeStyle = '#ffffffaa'; cx.beginPath(); cx.moveTo(x, y + 8); cx.lineTo(tx * T + (i - 1) * 30, (ty + 6) * T); cx.stroke();
      for (let r = 0; r < 8; r++) { cx.fillStyle = a; cx.fillRect(x - r, y - 8 + r, r * 2 + 1, 1); cx.fillStyle = b; cx.fillRect(x - 7 + r, y + r, 15 - r * 2, 1); }
      for (let n = 1; n < 4; n++) { cx.fillStyle = n % 2 ? a : b; cx.fillRect(x + Math.round(Math.sin(last / 200 + n) * 3), y + 8 + n * 5, 3, 3); }
    } }));
    if (S.map === 'point') [0, 1, 2].forEach(i => list.push({ z: 9100, f: () => {
      const x = Math.round(17 * T + Math.cos(last / 1300 + i * 2.1) * (50 + i * 12)), y = Math.round(4 * T + Math.sin(last / 1300 + i * 2.1) * 22 + i * 14);
      cx.drawImage(Birds.gull((last / 220 + i | 0) % 2), x, y);
    } }));
  }

  function actors(list) {
    sky(list);
    if (S.map !== 'meadow') return;
    const o = today(), winter = S.season === 'winter';
    WINGS.forEach((_, i) => {
      if (o.caught.includes(i)) return;
      list.push({ z: 9000, f: () => {
        const [x, y] = wing(i).map(Math.round), open = (last / 130 + i | 0) % 2, c = winter ? '#ffffff' : ['#ff7aa8', '#ffd23f', '#8fd3ff', '#b58cf0', '#ff9d4d', '#ffffff'][i];
        cx.fillStyle = '#00000025'; cx.fillRect(x + 5, y + 15, 6, 2);
        cx.fillStyle = c;
        if (open) { cx.fillRect(x + 2, y + 2, 5, 5); cx.fillRect(x + 9, y + 2, 5, 5); cx.fillRect(x + 4, y + 7, 3, 3); cx.fillRect(x + 9, y + 7, 3, 3); }
        else { cx.fillRect(x + 5, y + 2, 2, 7); cx.fillRect(x + 9, y + 2, 2, 7); }
        cx.fillStyle = '#2a1a24'; cx.fillRect(x + 7, y + 3, 2, 7);
      } });
    });
  }

  const previous = applySeason;
  applySeason = function () { previous(); openHillRoad(); };

  return { setup, update, actors };
})();
