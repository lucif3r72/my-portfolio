// Hand-drawn props, crops, creatures and item icons at two art pixels per world pixel.
(() => {
  const { make } = Art;
  const OUT = '#2a1a24', WOOD = '#a8683a', WOOD_L = '#cd9058', WOOD_D = '#6f4022', GOLD = '#ffd75e', RED = '#d9483b', CREAM = '#fff0d0';

  // a plank with a lit top edge, shaded underside and grain
  const plank = (g, x, y, w, h, c = WOOD) => g.r(x, y, w, h, c).r(x, y, w, 1, Art.tint(c, .3)).r(x, y + h - 1, w, 1, Art.tint(c, -.35))
    .r(x + 3, y + (h >> 1), w >> 2, 1, Art.tint(c, -.2)).r(x + (w >> 1) + 2, y + (h >> 1) + 1, w >> 3, 1, Art.tint(c, -.2));
  const leaf = (g, x, y, w, h) => g.rr(x, y, w, h, h >> 1, '#4fae48').r(x + 2, y + (h >> 1), w - 4, 1, '#2f7a38').r(x + 2, y + 1, w >> 1, 1, '#8ad862');

  // [world width, world height, painter]
  const PROPS = {
    bush: [16, 16, g => {
      g.oval(16, 22, 14, 8, '#2c7440').oval(11, 18, 8, 7, '#3c9448').oval(21, 18, 9, 8, '#3c9448').oval(16, 14, 8, 7, '#52b04e').oval(13, 12, 4, 3, '#7acb5c');
      [[8, 19], [21, 15], [24, 23], [15, 24]].forEach(([x, y]) => g.rr(x, y, 4, 4, 2, '#e0486a').r(x + 1, y, 1, 1, '#ffd0da'));
    }],
    stall: [48, 40, g => {
      [10, 82].forEach(x => g.r(x, 26, 4, 50, WOOD_D).r(x, 26, 1, 50, WOOD));
      for (let i = 0; i < 8; i++) {
        const x = 4 + i * 11, c = i % 2 ? CREAM : RED;
        g.r(x, 6, 11, 20, c).r(x, 6, 11, 3, Art.tint(c, .35)).rr(x, 22, 11, 9, 4, c).r(x + 9, 9, 2, 18, Art.tint(c, -.18));
      }
      g.r(4, 3, 88, 4, WOOD_D);
      // kettle on a stove, glasses of chai, biscuit jar
      g.rr(22, 36, 18, 14, 6, '#c3cad6').r(25, 38, 4, 7, '#f2f6ff').r(28, 33, 6, 3, '#8c94a4').r(39, 39, 7, 3, '#c3cad6').r(20, 49, 22, 3, '#3a3550').r(26, 51, 3, 2, '#ff9a3c').r(33, 51, 3, 2, '#ffcc55');
      [52, 61].forEach(x => g.r(x, 43, 7, 9, '#d8f0ff').r(x + 1, 45, 5, 6, '#c9803e').r(x + 1, 45, 5, 2, '#eab27a'));
      g.rr(72, 37, 12, 15, 3, '#d8f0ff').r(73, 35, 10, 3, RED).r(75, 42, 6, 3, '#e8b35a').r(74, 47, 7, 3, '#e8b35a');
      plank(g, 6, 52, 84, 7, WOOD_L); plank(g, 8, 59, 80, 8); plank(g, 8, 67, 80, 9);
      g.rr(38, 60, 20, 14, 4, CREAM).r(42, 64, 10, 8, '#c9803e').r(52, 66, 3, 4, '#c9803e').r(44, 61, 2, 2, '#a8402a').r(48, 61, 2, 2, '#a8402a');
    }],
    bin: [16, 18, g => {
      g.rr(3, 3, 26, 12, 5, WOOD_L).r(6, 5, 20, 1, '#e6b079').r(4, 11, 24, 2, WOOD_D);
      plank(g, 3, 15, 26, 9); plank(g, 3, 24, 26, 9);
      [5, 24].forEach(x => g.r(x, 4, 3, 29, '#6b6478').r(x, 4, 1, 29, '#a59db4'));
      g.rr(13, 13, 7, 9, 2, GOLD).r(15, 16, 3, 3, OUT);
    }],
    mail: [16, 20, g => {
      g.r(14, 22, 5, 16, WOOD_D).r(14, 22, 2, 16, WOOD).rr(8, 35, 17, 4, 2, '#4f9a3a');
      g.rr(4, 6, 24, 18, 8, RED).r(7, 9, 14, 2, '#ff8a6a').r(4, 19, 24, 4, '#a8302a').r(9, 13, 13, 7, CREAM).r(10, 14, 3, 2, RED).r(16, 14, 3, 2, RED).r(13, 16, 5, 2, '#c9a86a');
      g.r(26, 2, 2, 12, WOOD_D).r(21, 2, 6, 5, GOLD);
    }],
    sign: [16, 18, g => {
      g.r(13, 18, 6, 17, WOOD_D).r(13, 18, 2, 17, WOOD).rr(9, 32, 14, 4, 2, '#4f9a3a');
      plank(g, 2, 3, 28, 9, '#d9a860'); plank(g, 2, 12, 28, 9, '#cd9a54');
      [6, 8, 12, 14, 19, 22].forEach(x => g.r(x, 6, 2, 3, WOOD_D)); [7, 11, 13, 18].forEach(x => g.r(x, 15, 3, 3, WOOD_D));
      g.r(4, 5, 1, 1, '#555566').r(27, 5, 1, 1, '#555566');
    }],
    bed: [32, 32, g => {
      g.rr(4, 2, 56, 18, 6, WOOD).r(10, 5, 44, 2, WOOD_L).r(6, 10, 4, 50, WOOD_D).r(54, 10, 4, 50, WOOD_D);
      g.r(9, 14, 46, 44, '#f4f0ff').rr(14, 16, 36, 12, 5, '#ffffff').r(17, 25, 30, 2, '#cfc6e8');
      g.r(9, 30, 46, 28, '#4a7fd4').r(9, 30, 46, 5, '#9ec0f4').r(9, 35, 46, 2, '#2f5ea8');
      for (let y = 40; y < 56; y += 8) for (let x = 13; x < 52; x += 10) g.r(x + (y % 16 ? 5 : 0), y, 4, 4, '#6f9fe6').r(x + 1 + (y % 16 ? 5 : 0), y + 1, 2, 2, GOLD);
      g.r(51, 37, 4, 21, '#3a6cbc'); plank(g, 4, 56, 56, 7);
    }],
    desk: [32, 24, g => {
      plank(g, 2, 24, 60, 7, WOOD_L); plank(g, 4, 31, 56, 5);
      [6, 52].forEach(x => g.r(x, 36, 6, 11, WOOD_D).r(x, 36, 2, 11, WOOD));
      g.rr(16, 2, 32, 19, 2, '#2b2b38').r(19, 5, 26, 13, '#1f4a5c').r(21, 7, 8, 9, '#7b61ff').r(31, 7, 12, 2, '#7be0c3').r(31, 11, 9, 1, '#cdeeff').r(31, 14, 11, 2, '#ff7262').r(29, 21, 6, 3, '#4a4a5c').r(25, 23, 14, 2, '#4a4a5c');
      g.r(18, 26, 22, 3, '#d6d6e2'); for (let x = 20; x < 38; x += 3) g.r(x, 27, 2, 1, '#8a8a9c');
      g.rr(50, 15, 8, 10, 2, '#f4f0e8').r(57, 18, 3, 4, '#f4f0e8').r(51, 16, 6, 2, '#8a4f2a');
      g.r(7, 18, 7, 7, '#c4623f').r(9, 10, 2, 9, '#3f8a2e'); leaf(g, 3, 9, 8, 5); leaf(g, 10, 12, 8, 5);
    }],
    cavedoor: [48, 40, g => {
      g.oval(48, 56, 44, 50, '#4b3d56');
      [[24, 44, 16, 14], [72, 46, 15, 16], [34, 22, 18, 14], [62, 22, 17, 13], [14, 66, 12, 12], [82, 68, 11, 11], [49, 13, 14, 9]].forEach(([x, y, rx, ry]) => g.oval(x, y, rx, ry, '#6a5878').oval(x - 3, y - 3, rx - 6, ry - 6, '#86729a'));
      g.oval(48, 60, 24, 28, '#2a1f33').oval(48, 64, 19, 24, '#120c18');
      [[38, 58], [53, 58]].forEach(([x, y]) => g.r(x, y, 5, 3, '#ff5470').r(x + 1, y, 2, 1, '#ffd0d8'));
      g.r(24, 36, 4, 40, WOOD_D).r(68, 36, 4, 40, WOOD_D); plank(g, 22, 33, 52, 7);
      g.rr(2, 74, 20, 6, 3, '#4f9a3a').rr(74, 74, 20, 6, 3, '#4f9a3a');
    }],
    auto: [32, 28, g => {
      // tall open cabin on a deep body, with three small wheels tucked under it
      g.rr(5, 2, 46, 12, 6, '#f2c21f').r(10, 4, 34, 2, '#ffe680').r(5, 11, 46, 3, '#c99a12');
      g.r(8, 13, 42, 20, '#57506a');                                         // inside the cabin
      g.r(12, 16, 15, 11, '#a8e2ff').r(14, 17, 3, 8, '#e8f8ff');             // back window
      g.r(33, 25, 9, 8, '#8a4f2a').r(33, 25, 9, 2, WOOD_L);                  // driver's seat
      [6, 28, 47].forEach(x => g.r(x, 12, 4, 21, '#f2c21f').r(x, 12, 1, 21, '#ffe680'));
      for (let y = 0; y < 19; y++) g.r(51, 14 + y, 2 + (y >> 2), 1, '#a8e2ff'); // slanted windscreen
      g.rr(4, 30, 50, 18, 5, '#26242e').r(7, 32, 46, 2, '#5a5668').r(4, 38, 50, 3, '#f2c21f').r(5, 44, 48, 3, '#121117');
      g.rr(47, 32, 15, 15, 6, '#26242e').r(50, 38, 12, 3, '#f2c21f').rr(57, 32, 5, 5, 2, '#fffbe0');
      g.r(4, 33, 2, 5, '#e8483a').r(31, 33, 1, 12, '#121117');
      [15, 51].forEach(x => g.oval(x, 47, 7, 6, '#121117').oval(x, 49, 5, 5, '#22222c').oval(x, 49, 2, 2, '#c4c9d6'));
    }],
    bench: [32, 16, g => {
      [8, 52].forEach(x => g.r(x, 4, 4, 25, '#4a4458').r(x, 4, 1, 25, '#8a849c'));
      plank(g, 4, 3, 56, 5, WOOD_L); plank(g, 4, 10, 56, 5, WOOD_L); plank(g, 3, 18, 58, 7);
    }],
    boat: [48, 24, g => {
      g.r(45, 2, 3, 24, WOOD_D);
      for (let y = 0; y < 17; y++) g.r(48, 4 + y, 4 + y, 1, y % 6 < 3 ? CREAM : '#f0c8a0');
      for (let y = 0; y < 18; y++) {
        const x = 4 + Math.round(y * y / 14);
        g.r(x, 26 + y, 88 - (x - 4) * 2, 1, y < 4 ? RED : y % 5 === 4 ? WOOD_D : WOOD);
      }
      g.r(4, 26, 88, 1, '#ff8a6a').r(14, 33, 60, 1, WOOD_L).r(18, 22, 18, 4, WOOD_D).r(62, 21, 12, 5, '#8a8494');
    }],
    crystal: [16, 20, g => {
      const shard = (x, y, w, h, c) => g.r(x + 2, y, w - 4, 3, c).r(x, y + 3, w, h - 3, c).r(x + 2, y + 3, 2, h - 5, Art.tint(c, .55)).r(x + w - 3, y + 4, 3, h - 4, Art.tint(c, -.3));
      shard(11, 3, 11, 33, '#6fd4ff'); shard(4, 16, 9, 20, '#4f9ee0'); shard(20, 12, 9, 24, '#a87cf0');
      g.rr(2, 33, 28, 6, 3, '#4b3d56').r(14, 8, 1, 8, '#ffffff');
    }],
    mirror: [16, 30, g => {
      g.rr(4, 2, 24, 50, 12, WOOD).rr(7, 5, 18, 44, 9, '#a8dcf2').r(9, 16, 3, 22, '#e8faff').r(14, 12, 1, 12, '#e8faff').r(9, 40, 14, 6, '#8cc4dc');
      g.r(12, 3, 8, 2, GOLD); [7, 21].forEach(x => g.r(x, 51, 4, 8, WOOD_D));
    }],
    note: [16, 16, g => {
      g.r(6, 7, 21, 21, '#ffe14d').r(6, 7, 21, 3, '#fff08c').r(21, 22, 6, 6, '#d9b620');
      [13, 17, 21].forEach((y, i) => g.r(9, y, 14 - i * 3, 2, '#8a6a12')); g.rr(12, 3, 9, 8, 4, '#ff6a55').r(14, 4, 3, 2, '#ffc0b4');
    }],
    barrel: [16, 22, g => {
      plank(g, 6, 24, 20, 18, '#c0701e'); g.r(6, 28, 20, 2, '#6a3a12').r(6, 37, 20, 2, '#6a3a12');
      [[8, 18, '#e8402c'], [20, 16, '#ff7a3c'], [14, 10, '#5a8cf0'], [6, 8, '#f090e0'], [20, 6, '#f090e0'], [14, 20, '#e8402c']].forEach(([x, y, c]) => g.rr(x - 2, y - 2, 10, 10, 4, c).r(x + 1, y + 1, 3, 3, '#ffe070'));
      g.r(6, 20, 4, 6, '#2f8f22').r(22, 22, 5, 4, '#2f8f22');
    }],
    gem: [16, 16, g => { g.r(12, 6, 8, 3, '#c9a8ff').rr(7, 9, 18, 10, 4, '#9a6cf0').r(11, 19, 10, 4, '#7a4cd0').r(14, 23, 4, 3, '#7a4cd0').r(11, 11, 5, 4, '#efe4ff'); }],
    pot: [16, 16, g => { g.rr(7, 10, 18, 18, 5, '#c3cad6').r(7, 8, 18, 5, '#8c94a4').r(9, 8, 14, 3, '#2f9ae0').r(11, 13, 4, 9, '#2f9ae0').r(8, 20, 16, 5, '#e8402c'); }],
    wood: [16, 16, g => { plank(g, 4, 8, 24, 7, '#cd9058'); plank(g, 5, 16, 23, 7, '#a8683a'); plank(g, 3, 23, 25, 6, '#cd9058'); }],
    fence: [16, 16, g => {
      plank(g, 0, 13, 32, 5, WOOD_L); plank(g, 0, 22, 32, 5, WOOD_L);
      [4, 21].forEach(x => g.r(x + 1, 7, 5, 3, WOOD).r(x, 9, 7, 22, WOOD).r(x, 9, 2, 22, WOOD_L).r(x + 5, 10, 2, 21, WOOD_D));
    }],
    lamp: [16, 32, g => {
      g.r(14, 20, 4, 40, '#3a3550').r(14, 20, 1, 40, '#7a74a0').rr(9, 57, 14, 6, 3, '#3a3550');
      g.r(9, 5, 14, 15, '#ffe58a').r(12, 7, 5, 11, '#fffbe0').r(15, 5, 2, 15, '#3a3550').rr(6, 1, 20, 6, 3, '#3a3550').r(8, 19, 16, 3, '#3a3550');
    }],
  };
  const tree = Art.prop;
  Art.prop = n => PROPS[n] ? make('s-' + n, PROPS[n][0], PROPS[n][1], g => { PROPS[n][2](g); g.outline(); }, true) : tree(n);

  Art.flower = c => make('flower' + c, 16, 16, g => {
    [[7, 18], [20, 10], [24, 25]].forEach(([x, y]) => g.r(x, y + 2, 1, 6, '#3f8a2e').r(x - 3, y + 5, 3, 2, '#52a83e')
      .rr(x - 1, y - 4, 4, 4, 2, c).rr(x - 1, y + 1, 4, 4, 2, c).rr(x - 4, y - 1, 4, 4, 2, c).rr(x + 2, y - 1, 4, 4, 2, c).r(x, y, 2, 2, '#ffb21f'));
  }, true);

  // idea crop: seed, sprout, leaves, bud, shipped
  Art.crop = s => make('c-' + s, 16, 16, g => {
    if (s === 0) [[9, 22], [18, 25], [21, 19]].forEach(([x, y]) => g.rr(x, y, 5, 4, 2, '#ffe9a8').r(x + 1, y, 2, 1, '#fff8dc'));
    else {
      g.r(15, 30 - s * 5, 3, s * 5, '#3f8a2e');
      leaf(g, 6, 26 - s * 2, 10, 5); leaf(g, 17, 24 - s * 2, 10, 5);
      if (s >= 2) { leaf(g, 4, 18, 12, 6); leaf(g, 17, 15, 12, 6); }
      if (s === 3) g.oval(16, 10, 6, 7, '#a87cf0').oval(14, 7, 2, 3, '#d9c4ff').r(11, 14, 11, 2, '#3f8a2e');
      if (s === 4) g.oval(16, 10, 10, 9, '#ffcf2e').oval(13, 7, 4, 3, '#fff2a0').r(11, 9, 11, 6, '#e8871e').r(13, 11, 7, 1, '#fff2a0').r(3, 4, 1, 3, '#ffffff').r(2, 5, 3, 1, '#ffffff').r(28, 12, 1, 3, '#ffffff').r(27, 13, 3, 1, '#ffffff');
    }
    g.outline();
  }, true);

  Art.bug = f => make('b-' + f, 16, 16, g => {
    [3, 13, 23].forEach((x, i) => g.r(x + 2, 25 + (f + i) % 2 * 2, 4, 3, '#8c2450'));
    g.r(9, 3 + f * 2, 2, 8, '#8c2450').r(21, 5 - f * 2, 2, 8, '#8c2450').rr(7, 1 + f * 2, 5, 5, 2, '#ffd75e').rr(20, 3 - f * 2, 5, 5, 2, '#ffd75e');
    g.oval(16, 18, 12, 9, '#c0396b').oval(14, 14, 7, 4, '#ee6a98').r(10, 12, 4, 2, '#ffb4cc');
    [9, 18].forEach(x => g.rr(x, 16, 6, 7, 3, '#ffffff').r(x + 2, 18, 3, 4, OUT).r(x + 2, 18, 1, 1, '#ffffff'));
    g.r(13, 24, 7, 2, '#5a1434');
    g.outline();
  }, true);

  const stick = (g, x, y, n, c) => { for (let i = 0; i < n; i++) g.r(x + i, y - i, 4, 3, c).r(x + i, y - i, 2, 1, Art.tint(c, .35)); };
  const ICONS = {
    pen: g => {
      stick(g, 8, 22, 15, '#7b61ff'); g.rr(22, 3, 8, 8, 3, '#ff7262').r(23, 4, 3, 2, '#ffb8ae');
      g.r(5, 23, 7, 5, CREAM).r(3, 26, 5, 4, CREAM).r(2, 28, 3, 3, OUT);
    },
    bottle: g => {
      g.rr(8, 9, 17, 21, 5, '#4fb3e8').r(11, 12, 3, 14, '#c4ecff').r(21, 14, 3, 13, '#2f86bc').r(12, 6, 9, 4, '#d9e8f0').rr(11, 1, 11, 6, 2, RED);
      g.r(8, 18, 17, 6, CREAM).r(15, 19, 3, 4, '#4fb3e8');
    },
    rod: g => {
      stick(g, 2, 28, 23, WOOD); g.rr(5, 21, 8, 8, 4, '#a8adba').r(8, 24, 2, 2, OUT);
      g.r(27, 5, 1, 17, '#f4f4f4').rr(23, 20, 9, 9, 4, RED).r(23, 25, 9, 4, CREAM);
    },
    swatter: g => {
      stick(g, 3, 28, 12, WOOD_D); g.rr(13, 3, 17, 17, 5, '#45c46a').r(16, 5, 9, 2, '#a4f0b8');
      for (let y = 9; y < 17; y += 4) for (let x = 17; x < 28; x += 4) g.r(x, y, 2, 2, '#1f7a3c');
    },
    seed: g => {
      g.r(6, 5, 21, 25, '#ecd2a6').r(6, 5, 21, 7, '#4f9a3a').r(6, 5, 21, 2, '#7cc45a').r(23, 12, 4, 18, '#c9a874');
      for (let x = 6; x < 27; x += 4) g.r(x, 3, 2, 3, '#4f9a3a');
      g.oval(16, 20, 5, 5, '#ffcf2e').r(13, 17, 3, 2, '#fff2a0').r(13, 26, 7, 2, '#3f8a2e');
    },
    chai: g => {
      g.r(11, 2, 2, 7, '#e8e8f0').r(13, 5, 2, 3, '#e8e8f0').r(18, 3, 2, 6, '#e8e8f0');
      g.r(7, 11, 17, 18, '#d8f0ff').r(9, 14, 13, 13, '#c9803e').r(9, 13, 13, 3, '#eab27a').r(10, 17, 2, 9, '#e8a868').r(7, 28, 17, 2, '#9ab8cc').rr(23, 15, 7, 10, 3, '#d8f0ff').r(23, 18, 3, 4, OUT);
    },
    insight: g => {
      g.oval(13, 17, 11, 8, '#4fc4ac').oval(12, 14, 7, 4, '#8ef0d8').r(22, 15, 4, 5, '#2f9a86').r(25, 10, 5, 15, '#4fc4ac').r(26, 15, 4, 5, OUT);
      g.rr(6, 13, 6, 6, 3, '#ffffff').r(7, 15, 3, 3, OUT).r(14, 20, 6, 2, '#2f9a86').r(5, 21, 5, 1, '#1f6a5c');
    },
    project: g => {
      g.rr(2, 5, 28, 23, 3, '#ffcf2e').r(5, 8, 22, 17, '#fff8e0').r(5, 8, 22, 4, '#7b61ff').r(6, 9, 2, 2, '#ff7262').r(9, 9, 2, 2, '#ffd75e');
      g.r(7, 14, 8, 9, '#7be0c3').r(17, 14, 8, 2, '#8a6a48').r(17, 18, 6, 2, '#c9b48c').r(17, 21, 8, 2, '#4f9a3a');
    },
  };
  Art.icon = n => make('ic-' + n, 16, 16, g => { ICONS[n](g); g.outline(); }, true);
})();

// The Spring frog: sitting (0), croaking (1) and mid-hop (2).
Art.frog = f => Art.make('frog-' + f, 16, 16, big => {
  const rows = f === 2
    ? ['................', '....oo....oo....', '...owko..owko...', '...oggooooggo...', '..oglgggggggggo.', '..ogggggggggggo.', '...obbbbbbbbbo..', '..ogoobbbbboogo.', '.ogo..ooooo..ogo', 'ogo...........og', 'oo.............o']
    : ['................', '................', '................', '................', '....oo....oo....', '...owko..owko...', '...oggooooggo...', '..oglgggggggggo.', '..ogpgmmmmmgpgo.', f ? '.ogggobbbbbogggo' : '..oggobbbbboggo.', f ? '.oggobbbbbbboggo' : '.ogggobbbbbogggo', '.oggoobbbbbooggo', 'ogggo.ooooo.ogggo'.slice(0, 16), '.ooo.........ooo'];
  const colour = { o: '#17361f', g: '#5cbf3f', l: '#a4e86a', b: '#e6f2a0', w: '#ffffff', k: '#101018', m: '#2c6b2a', p: '#f08a9a' };
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (colour[ch]) big.r(x * 2, (y + (f === 2 ? 1 : 2)) * 2, 2, 2, colour[ch]); }));
}, 'sprite');

// The university: a wide two-storey hall with a clock, columns and front steps.
Art.college = snowy => Art.make('college-' + !!snowy, 96, 80, g => {
  const STONE = '#e9dcc0', SHADE = '#c9b692', LIGHT = '#fbf2dc', ROOF = '#3e5c99', ROOF_D = '#2b4274', BRICK = '#b8603c', BRICK_D = '#964a2e';
  const arch = (x, y, w, h) => g.rr(x - 2, y - 2, w + 4, h + 4, w >> 1, LIGHT).rr(x, y, w, h, w >> 1, '#33507a').r(x, y + (w >> 1), w, h - (w >> 1), '#33507a')
    .r(x + 2, y + 4, 3, h - 8, '#8fd0f0').r(x + (w >> 1) - 1, y, 2, h, LIGHT).r(x, y + (h >> 1), w, 2, LIGHT).r(x - 3, y + h, w + 6, 3, SHADE);

  // flag and pole
  g.r(95, 0, 3, 14, '#6a6480').r(98, 1, 18, 4, '#ff9933').r(98, 5, 18, 4, '#ffffff').r(98, 9, 18, 4, '#138808').r(106, 5, 3, 4, '#2a4a9a');
  // brick wings with a stone parapet
  g.r(4, 40, 184, 108, BRICK);
  for (let y = 44; y < 146; y += 6) { g.r(4, y, 184, 1, BRICK_D); for (let x = 6 + (y % 12 ? 6 : 0); x < 186; x += 12) g.r(x, y + 1, 1, 5, BRICK_D); }
  g.r(2, 30, 188, 10, ROOF).r(2, 30, 188, 3, '#5a7ec4').r(0, 38, 192, 4, ROOF_D);
  for (let x = 6; x < 188; x += 14) g.r(x, 24, 8, 6, SHADE).r(x, 24, 8, 2, LIGHT);
  // central hall with a pediment and clock
  g.r(52, 34, 88, 114, STONE).r(52, 34, 3, 114, LIGHT).r(137, 34, 3, 114, SHADE);
  for (let i = 0; i < 24; i++) g.r(96 - i * 2 - 4, 12 + i, i * 4 + 8, 1, i < 3 ? ROOF_D : STONE).r(96 - i * 2 - 4, 12 + i, 4, 1, ROOF_D).r(96 + i * 2, 12 + i, 4, 1, ROOF_D);
  g.r(46, 36, 100, 5, ROOF_D);
  g.oval(96, 26, 8, 8, ROOF_D).oval(96, 26, 6, 6, '#ffffff').r(95, 21, 2, 6, '#2a1a24').r(96, 25, 5, 2, '#2a1a24');
  // windows
  [12, 34, 144, 166].forEach(x => { arch(x, 50, 14, 32); arch(x, 106, 14, 30); });
  [62, 89, 116].forEach(x => arch(x, 48, 14, 34));
  // band that carries the name
  g.r(4, 90, 184, 4, SHADE).r(50, 90, 92, 26, LIGHT).r(50, 114, 92, 3, SHADE);
  // columns either side of the doors
  [56, 68, 118, 130].forEach(x => g.r(x - 1, 117, 9, 4, SHADE).r(x, 120, 7, 26, LIGHT).r(x + 4, 120, 2, 26, SHADE).r(x - 1, 145, 9, 4, SHADE));
  g.rr(78, 119, 36, 36, 12, ROOF_D).rr(81, 122, 30, 33, 10, '#8a5230').r(95, 122, 2, 30, '#5e3219').r(90, 137, 3, 4, '#ffd75e').r(99, 137, 3, 4, '#ffd75e').r(84, 128, 8, 6, '#bfe9ff').r(100, 128, 8, 6, '#bfe9ff');
  // front steps and base
  g.r(4, 146, 184, 6, '#8d8494').r(60, 150, 72, 4, '#d6cfdc').r(52, 154, 88, 5, '#b9b0c2').r(52, 154, 88, 1, '#eee8f4');
  // shrubs
  [8, 26, 152, 170].forEach(x => g.oval(x + 7, 148, 9, 7, '#2c7440').oval(x + 5, 145, 5, 4, '#52b04e'));
  if (snowy) { g.r(2, 28, 188, 5, '#f4f9ff').r(46, 35, 100, 3, '#f4f9ff'); for (let i = 0; i < 22; i++) g.r(96 - i * 2 - 4, 11 + i, 6, 2, '#f4f9ff').r(96 + i * 2 - 1, 11 + i, 6, 2, '#f4f9ff'); [8, 26, 152, 170].forEach(x => g.oval(x + 7, 143, 6, 3, '#f4f9ff')); }
  g.outline();
}, true);

// The studio: a modern office with a glass storey and a roof garden. Its lights
// come on and the door opens once the team moves in. The door sits over tile 27.
Art.studio = (open, snowy) => Art.make(`studio-${!!open}-${!!snowy}`, 80, 72, g => {
  const WALL = '#6d4a8c', WALL_D = '#523569', TRIM = '#efe6f8', FRAME = '#33223f';
  const glass = open ? '#ffe9a0' : '#4a5a7a', shine = open ? '#fff8d8' : '#7a8cae';
  const pane = (x, y, w, h) => g.r(x, y, w, h, FRAME).r(x + 2, y + 2, w - 4, h - 4, glass).r(x + 4, y + 4, 3, h - 10, shine).r(x + 9, y + 4, 1, h - 14, shine);

  // roof garden and aerial
  g.r(128, 2, 2, 20, '#8a849c').r(124, 4, 10, 2, '#8a849c').r(128, 0, 2, 3, '#ff5470');
  [14, 32, 50].forEach(x => g.r(x, 16, 12, 8, '#a8683a').oval(x + 6, 13, 8, 6, '#3c9448').oval(x + 4, 11, 4, 3, '#7acb5c'));
  g.r(4, 22, 152, 10, TRIM).r(4, 30, 152, 3, '#b9a8cc');
  // walls
  g.r(8, 33, 144, 103, WALL).r(8, 33, 5, 103, '#82609f').r(145, 33, 7, 103, WALL_D);
  // glass upper storey
  [16, 43, 70, 97, 124].forEach(x => pane(x, 38, 22, 32));
  if (open) [[24, 58], [78, 56], [130, 59]].forEach(([x, y]) => g.oval(x, y, 3, 3, '#4a3050').r(x - 4, y + 3, 9, 8, '#4a3050'));
  // name band
  g.r(8, 72, 144, 4, TRIM).r(40, 76, 80, 17, TRIM).r(8, 93, 144, 3, WALL_D);
  // shop window with desks and a sticky-note wall
  pane(14, 98, 70, 34);
  [[22, 104, '#ffe14d'], [31, 108, '#ff7aa8'], [40, 103, '#7be0c3'], [49, 109, '#ffe14d']].forEach(([x, y, c]) => g.r(x, y, 6, 6, c));
  g.r(58, 114, 18, 3, '#6a3a1e').r(61, 105, 12, 9, '#2b2b38').r(63, 107, 8, 5, open ? '#7be0c3' : '#3a4a5a').r(60, 117, 2, 12, '#6a3a1e').r(73, 117, 2, 12, '#6a3a1e');
  // door and awning
  g.r(96, 100, 32, 36, FRAME);
  if (open) g.r(99, 103, 26, 33, '#2a1a30').r(101, 105, 22, 31, '#ffd980').r(99, 103, 7, 33, '#8fd0f0').r(103, 118, 2, 5, FRAME);
  else g.r(99, 103, 12, 33, '#4a5a7a').r(113, 103, 12, 33, '#4a5a7a').r(101, 106, 2, 22, '#7a8cae').r(108, 118, 2, 6, TRIM).r(114, 118, 2, 6, TRIM);
  for (let x = 92; x < 132; x += 8) g.r(x, 94, 8, 8, (x / 8 | 0) % 2 ? '#ffcf4a' : '#fff4e0').r(x + 1, 102, 6, 2, (x / 8 | 0) % 2 ? '#ffcf4a' : '#fff4e0');
  // planters, base and step
  [86, 136].forEach(x => g.r(x, 124, 9, 12, '#c4623f').oval(x + 4, 119, 6, 7, '#3c9448').oval(x + 2, 116, 3, 3, '#7acb5c'));
  g.r(6, 134, 148, 5, '#8d8494').r(94, 138, 36, 4, '#d6cfdc');
  if (snowy) { g.r(4, 20, 152, 4, '#f4f9ff').r(92, 92, 40, 3, '#f4f9ff'); [14, 32, 50].forEach(x => g.oval(x + 6, 9, 7, 3, '#f4f9ff')); }
  g.outline();
}, true);
