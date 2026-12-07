// One building style for the whole valley, matched to the home cottage:
// shingled roofs, timber frames, stone footings, framed windows and flower boxes.

const Build = (() => {
  const ROOFS = { red: ['#c4533f', '#93342a', '#e8785a'], blue: ['#4a74b4', '#33528a', '#74a0dc'], green: ['#5a9456', '#3d6c42', '#84bc74'],
    plum: ['#8a62a8', '#62427e', '#b48cd0'], thatch: ['#c99a48', '#9a7030', '#e8c474'] };
  const BEAM = '#8a4f2a', BEAM_D = '#5e3219', BEAM_L = '#b8743e', WALL = '#f6dfb4', WALL_D = '#dcbc88';
  const winter = () => S.season === 'winter';

  const window_ = (g, x, y) => {
    g.r(x - 1, y - 1, 11, 12, BEAM_D).r(x, y, 9, 10, BEAM_L).r(x + 1, y + 1, 7, 8, '#6fb8e0').r(x + 1, y + 1, 3, 4, '#c8f0ff').r(x + 4, y + 1, 1, 8, BEAM_D).r(x + 1, y + 5, 7, 1, BEAM_D);
    g.r(x - 1, y + 11, 11, 3, BEAM).r(x - 1, y + 11, 11, 1, BEAM_L);
    if (!winter()) [0, 3, 6].forEach((d, i) => g.r(x + d, y + 9, 3, 2, i % 2 ? '#ffd23f' : '#ff6f8f').r(x + d + 1, y + 11, 1, 1, '#4f9a3a'));
  };

  const house = roof => sprite(`b-house-${roof}-${winter()}`, 56, 58, g => {
    const [tile, dark, light] = winter() ? ['#e4eefa', '#b4c8e4', '#ffffff'] : ROOFS[roof];
    // chimney
    g.r(39, 5, 8, 16, '#a89aa8').r(38, 3, 10, 4, '#6d6070').r(39, 3, 8, 1, '#c4b8c4').r(39, 11, 8, 1, '#7d707e').r(43, 12, 1, 5, '#7d707e');
    // walls, frame and footing
    g.r(6, 27, 44, 26, WALL).r(6, 27, 44, 4, WALL_D).r(46, 27, 4, 26, WALL_D);
    [6, 17, 36, 47].forEach(x => g.r(x, 27, 3, 26, BEAM).r(x, 27, 1, 26, BEAM_L));
    g.r(5, 50, 46, 6, '#8d8494'); for (let x = 6; x < 48; x += 8) g.r(x, 51, 6, 2, '#b4acbc').r(x + 3, 54, 6, 1, '#b4acbc');
    // roof: rows of rounded shingles, widening to the eaves
    for (let row = 0; row < 6; row++) {
      const y = 6 + row * 4, inset = Math.max(1, 12 - row * 2.4) | 0;
      g.r(inset, y, 56 - inset * 2, 4, row % 2 ? tile : light).r(inset, y + 3, 56 - inset * 2, 1, dark);
      for (let x = inset + (row % 2 ? 1 : 4); x < 56 - inset - 3; x += 6) g.r(x, y, 1, 3, dark).r(x + 1, y, 4, 1, light);
      g.r(inset, y, 2, 4, dark).r(54 - inset, y, 2, 4, dark);
    }
    g.r(12, 4, 32, 3, BEAM).r(12, 4, 32, 1, BEAM_L).r(1, 30, 54, 2, BEAM_D).r(6, 32, 44, 2, '#00000040');
    // door and step
    g.r(22, 35, 12, 18, BEAM_D).r(23, 36, 10, 17, '#a8652f').r(25, 36, 1, 17, BEAM).r(30, 36, 1, 17, BEAM).r(23, 40, 10, 1, '#4a4458').r(30, 45, 2, 2, '#ffd23f');
    g.r(20, 53, 16, 3, '#c9c0cc').r(20, 55, 16, 1, '#8d8494');
    window_(g, 10, 35); window_(g, 37, 35);
    if (winter()) g.r(1, 30, 54, 2, '#ffffff').r(38, 2, 10, 2, '#ffffff');
  });

  const AWNINGS = { red: ['#d9483b', '#a8302a'], blue: ['#3f78c0', '#2c5690'], green: ['#4f9a4a', '#36703a'], pink: ['#e0609a', '#b03e74'], gold: ['#e8a828', '#b07c14'] };
  const GOODS = { red: ['#6a8a3a', '#a8c060'], blue: ['#e8f4ff', '#8fd3ff'], green: ['#e8483a', '#ffb020'], pink: ['#fff0c8', '#ff9ac0'], gold: ['#9ab8d0', '#e8871e'] };
  const stall = colour => sprite(`b-stall-${colour}-${winter()}`, 52, 48, g => {
    const [main, shade] = AWNINGS[colour], cream = winter() ? '#eef5ff' : '#fff2d8';
    [6, 43].forEach(x => g.r(x, 14, 3, 32, BEAM).r(x, 14, 1, 32, BEAM_L));
    g.r(9, 18, 34, 12, '#6a3f26');                                       // shade under the awning
    // wares: jars and heaps
    const [a, b] = GOODS[colour];
    for (let i = 0; i < 5; i++) { const x = 11 + i * 6, tall = i % 2 ? 6 : 4; g.r(x, 29 - tall, 4, tall, i % 2 ? b : a).r(x, 29 - tall, 4, 1, '#ffffff').r(x + 1, 28 - tall, 2, 1, BEAM_D); }
    // counter
    g.r(3, 29, 46, 4, BEAM_L).r(3, 29, 46, 1, '#e0a868').r(5, 33, 42, 12, BEAM).r(5, 33, 42, 1, BEAM_D);
    for (let x = 12; x < 45; x += 8) g.r(x, 34, 1, 11, BEAM_D).r(x + 1, 34, 1, 11, BEAM_L);
    g.r(5, 45, 42, 2, '#8d8494').r(5, 45, 42, 1, '#b4acbc');
    // striped canopy with a scalloped hem
    for (let row = 0; row < 11; row++) {
      const inset = Math.max(1, 8 - row);
      for (let x = inset; x < 52 - inset; x++) g.r(x, 4 + row, 1, 1, ((x + 3) / 7 | 0) % 2 ? cream : row < 2 ? shade : main);
    }
    for (let x = 1; x < 51; x++) { const stripe = ((x + 3) / 7 | 0) % 2; const drop = [1, 2, 3, 3, 3, 2, 1][(x + 3) % 7]; g.r(x, 15, 1, drop, stripe ? cream : shade); }
    g.r(8, 2, 36, 3, BEAM).r(8, 2, 36, 1, BEAM_L);
    if (winter()) g.r(8, 1, 36, 2, '#ffffff').r(2, 12, 48, 1, '#ffffff');
  });

  function apply() {
    const before = Art.prop;
    Art.prop = name => name === 'stall' ? stall('red') : name.startsWith('stall-') ? stall(name.slice(6)) : name === 'hut' ? house('thatch') : before(name);
  }
  return { apply, house, stall };
})();
