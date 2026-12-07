// CraftPix art: trees, bushes, rocks, crystals, ruins, farm animals and a few
// workshop pieces. Anything that fails to load leaves the earlier art in place.

const Craft = (() => {
  const props = {}, animals = {};
  let ok = false;
  const image = src => new Promise((resolve, reject) => {
    const i = new Image();
    i.onload = () => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); resolve(c); };
    i.onerror = reject; i.src = src;
  });
  const ready = Promise.all([
    ...Object.entries(CRAFT_DATA.props).map(([k, v]) => image(v).then(c => { props[k] = c; })),
    ...Object.entries(CRAFT_DATA.moves).flatMap(([kind, sets]) => Object.entries(sets).map(([k, v]) => Promise.all(v.map(image)).then(f => { (animals[kind] = animals[kind] || {})[k] = f; }))),
  ]);

  // which picture a prop name means this season
  const SEASONAL = {
    tree: { fall: 'autumn', winter: 'snow' }, pine: { winter: 'snowpine' }, blossom: { spring: 'flower', summer: 'flower', fall: 'autumn', winter: 'snow' },
    bush: { spring: 'bushpink', fall: 'bushfall', winter: 'bushsnow' }, palm: {},
  };
  const prop = name => props[(SEASONAL[name] || {})[S.season] || (name === 'blossom' ? 'flower' : name)];
  // Each animal potters about its own tile: stand, stroll one way, stand, stroll back.
  // `drift` is a drawing offset only, so the tile it blocks never changes.
  const animal = (kind, offset = 0) => {
    const reach = { bull: 5, chick: 5 }[kind] || 7, period = 9000 + (offset % 5) * 900, stroll = 1900;
    const img = () => {
      const t = (performance.now() + offset * 1733) % period, half = period / 2, back = t >= half, u = t % half;
      const walking = u > half - stroll, k = walking ? (u - (half - stroll)) / stroll : 0;
      const from = back ? reach : -reach, to = -from;
      img.drift = Math.round(from + (to - from) * k);
      const side = (back !== walking) ? 'R' : 'L', set = animals[kind][(walking ? 'walk' : 'idle') + (walking ? (to > from ? 'R' : 'L') : side)];
      return set[Math.floor(performance.now() / (walking ? 130 : 330) + offset) % set.length];
    };
    return img;
  };

  function apply() {
    ok = true;
    const before = Art.prop;
    Art.prop = n => (SEASONAL[n] && prop(n)) || before(n);
    Art.crop = stage => props['grow' + stage];
  }
  const TREES = ['tree', 'pine', 'flower', 'autumn', 'snow', 'snowpine', 'fruit', 'palm'];
  const isTree = img => TREES.some(k => props[k] === img);
  return { ready, apply, isTree, prop: n => props[n], animal, get on() { return ok; } };
})();

// Scenery added once every area has its final shape.
function craftScenery() {
  if (!Craft.on) return;
  const art = name => () => Craft.prop(name);
  // crystals and boulders on the cave's existing rock tiles, so paths do not change
  const cave = MAPS.cave;
  [['crystalblue', 4, 6], ['rock', 5, 6], ['crystalviolet', 17, 5], ['crystalbig', 18, 11], ['rockbig', 6, 11], ['crystalblue', 12, 8],
    ['crystalviolet', 3, 2], ['crystalbig', 8, 2], ['crystalblue', 15, 2], ['crystalviolet', 20, 2], ['rocksmall', 11, 2]].forEach(([n, x, y]) => obj(cave, art(n), x, y, 1, 1));
  // ruins go on the nearest clear patch to where they are wanted
  const spots = [...Object.values(BRIEFS).flatMap(b => b.spots), ...NOTES];
  const place = (key, name, x, y, w, label, line) => {
    const m = MAPS[key];
    const clear = (px, py) => px > 1 && py > 2 && px < m.w - 1 && py < m.h - 1 && !m.solid.has(px + ',' + py) && m.t[py][px].startsWith('grass')
      && !m.npcs.some(n => n.x === px && n.y === py) && !spots.some(s => s[0] === key && s[1] === px && s[2] === py);
    for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      let free = true;
      for (let i = -1; i <= w; i++) for (let j = -1; j <= 1; j++) if (!clear(x + dx + i, y + dy + j)) free = false;
      if (free) return obj(m, art(name), x + dx, y + dy, w, 1, () => say(null, [line]), label);
    }
  };
  place('hill', 'ruinwhite', 4, 12, 2, 'Old ruins', 'Columns still standing. Good structure outlasts the decoration.');
  place('meadow', 'ruinsand', 18, 6, 3, 'Stone arch', 'An arch with no wall. A doorway people still walk through.');
  obj(MAPS.point, art('ruinwater'), 21, 11, 4, 1);
}
