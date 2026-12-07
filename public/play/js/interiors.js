// Richer rooms: each interior has its own floor and wall finish, soft light from
// the windows, and furniture that says who uses it.

const ROOM_LOOKS = {
  room: { floor: 'planks', wall: '#9fc0b4', stripe: '#8db1a5', dado: '#a8703f', windows: [4] },
  studio: { floor: 'herring', wall: '#d9d2e4', stripe: '#cec6dc', dado: '#6a5a86', windows: [5, 10] },
  college: { floor: 'tiles', wall: '#ecd9ae', stripe: '#e2cc9c', dado: '#7a4a30', windows: [3, 15] },
};

function paintInterior(c, m, name) {
  const look = ROOM_LOOKS[name];
  if (!look) return;
  const dot = (x, y, w, h, colour) => { c.fillStyle = colour; c.fillRect(x, y, w, h); };
  const roll = (x, y) => Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1;
  const W = m.w * T;
  // floor, only over walkable floor tiles
  m.t.forEach((row, j) => row.forEach((t, i) => {
    if (t !== 'floor') return;
    const x = i * T, y = j * T;
    if (look.floor === 'planks') {
      for (let k = 0; k < 2; k++) {
        const py = y + k * 8, n = j * 2 + k, joint = (n * 23) % 48, board = Math.floor((x + joint) / 48);
        dot(x, py, T, 8, ['#c68a52', '#bd8049', '#cf955c', '#b97c46'][Math.floor(roll(board, n) * 4)]);
        dot(x, py, T, 1, '#dca66c'); dot(x, py + 7, T, 1, '#8a5530');
        if ((x + joint) % 48 < 16) dot(x + 15 - (x + joint) % 16, py, 1, 8, '#8a5530');
        if (roll(i, n) > .6) dot(x + (roll(n, i) * 9 | 0), py + 3, 5, 1, '#a86c3c');
      }
    } else if (look.floor === 'herring') {
      for (let a = 0; a < T; a += 4) for (let b = 0; b < T; b += 4) {
        const u = (x + a) / 4, v = (y + b) / 4, k = ((u + v) % 8 + 8) % 8, flip = k < 4;
        const piece = flip ? Math.floor((u - v) / 8) : Math.floor((u - v + 4) / 8);
        dot(x + a, y + b, 4, 4, ['#b98a62', '#c8996e', '#ad7f5a'][Math.floor(roll(piece, flip ? 1 : 2) * 3)]);
        if (k === 0 || k === 4) dot(x + a, y + b, 1, 4, '#8d6244');
      }
    } else {
      const dark = (i + j) % 2;
      dot(x, y, T, T, dark ? '#b8a894' : '#d4c6ae'); dot(x, y, T, 1, dark ? '#c8baa6' : '#e6dac4'); dot(x, y + 15, T, 1, '#998873'); dot(x + 15, y, 1, T, '#998873');
      for (let n = 0; n < 4; n++) dot(x + (roll(i + n, j) * 13 | 0) + 1, y + (roll(i, j + n) * 12 | 0) + 2, 2, 1, dark ? '#a89880' : '#bfae94');
    }
  }));
  // wall: ceiling beam, papered upper wall, wooden dado and skirting
  dot(0, 0, W, 48, look.wall);
  for (let x = 4; x < W; x += 12) dot(x, 6, 4, 26, look.stripe);
  for (let x = 10; x < W; x += 12) for (let y = 10; y < 30; y += 8) dot(x, y, 2, 2, look.stripe);
  dot(0, 0, W, 5, '#6a3f26'); dot(0, 5, W, 2, '#8a5530'); dot(0, 7, W, 2, '#00000022');
  dot(0, 32, W, 2, '#f0d8a8'); dot(0, 34, W, 12, look.dado);
  for (let x = 2; x < W; x += 16) { dot(x, 36, 12, 8, '#00000030'); dot(x + 1, 37, 10, 6, look.dado); dot(x + 1, 37, 10, 1, '#ffffff30'); }
  dot(0, 46, W, 2, '#3a2218');
  // shade where floor meets walls, and daylight falling from each window
  dot(T, 48, W - 2 * T, 5, '#2a140840'); dot(T, 53, W - 2 * T, 4, '#2a14081c');
  look.windows.forEach(i => {
    for (let k = 0; k < 40; k += 2) dot(i * T + 1 + (k >> 1), 50 + k, 28, 2, `rgba(255,236,170,${.2 - k * .0042})`);
  });
  // the side walls get a trim so the room has depth
  dot(T - 3, 48, 3, (m.h - 4) * T, '#6a3f26'); dot(W - T, 48, 3, (m.h - 4) * T, '#6a3f26');
}

const RoomArt = {
  wardrobe: () => sprite('r-wardrobe', 18, 38, g => g.r(1, 2, 16, 35, '#8a5530').r(1, 1, 16, 3, '#b8743e').r(3, 6, 6, 27, '#a8683a').r(10, 6, 5, 27, '#a8683a').r(8, 18, 1, 4, '#ffd23f').r(10, 18, 1, 4, '#ffd23f').r(3, 6, 12, 1, '#c98a4e')),
  nightstand: () => sprite('r-night', 16, 28, g => g.r(2, 16, 12, 11, '#8a5530').r(1, 15, 14, 2, '#c98a4e').r(4, 20, 8, 1, '#5e3219').r(7, 22, 2, 2, '#ffd23f').r(7, 9, 2, 6, '#6a6480').r(4, 3, 8, 6, '#ffe27a').r(5, 3, 3, 4, '#fff4c0')),
  chair: () => sprite('r-chair', 12, 18, g => g.r(2, 2, 8, 8, '#4a6aa8').r(2, 2, 8, 1, '#7a9ad8').r(1, 10, 10, 3, '#6a8cd0').r(2, 13, 2, 4, '#3a3448').r(8, 13, 2, 4, '#3a3448')),
  crate: () => sprite('r-books', 16, 14, g => g.r(1, 8, 13, 3, '#e8483a').r(2, 5, 11, 3, '#4a9ae0').r(1, 2, 12, 3, '#5aa843').r(3, 2, 1, 3, '#ffffff').r(1, 11, 14, 2, '#8a5530')),
  pinboard: () => sprite('r-pins', 30, 22, g => g.r(1, 1, 28, 20, '#8a5530').r(3, 3, 24, 16, '#d9b27a').r(5, 5, 7, 6, '#fbf4e4').r(14, 4, 6, 8, '#ffd23f').r(21, 6, 5, 6, '#ff9ac0').r(7, 13, 8, 4, '#8fd3ff').r(17, 13, 7, 4, '#fbf4e4').r(8, 5, 1, 1, '#e8483a').r(17, 4, 1, 1, '#e8483a')),
};

// Extra furniture, only ever along the walls so no route changes.
function dressInteriors() {
  const say1 = line => line ? () => say(null, [line]) : null;
  const put = (name, list) => list.forEach(([img, x, y, w, label, line]) => obj(MAPS[name], img, x, y, w, 1, say1(line), label));
  MAPS.room.rugs = [[3, 5, 6, 2, '#7a3a54', '#c4708a']];
  put('room', [
    [Inside.window, 4, 2, 2],
    [RoomArt.pinboard, 9, 2, 2, 'Pinboard', 'Ticket stubs, paint chips and a note: "watch people before you draw".'],
    [() => Inside.poster('#e8871e'), 6, 2, 1, 'Poster', 'A hand-lettered poster. Your first attempt at hierarchy.'],
    [RoomArt.nightstand, 4, 3, 1, 'Lamp', 'The bulb that has seen every late night.'],
    [Inside.shelf, 9, 3, 1, 'Bookshelf', 'Engineering textbooks, slowly being outnumbered by design books.'],
    [RoomArt.wardrobe, 10, 3, 1, 'Wardrobe', 'Mostly one outfit, in several copies.'],
    [Inside.plant, 1, 7, 1], [Inside.plant, 10, 7, 1],
    [RoomArt.crate, 10, 5, 1, 'Books', 'A stack of unread things with very good intentions.'],
  ]);
  put('studio', [
    [RoomArt.pinboard, 12, 2, 2, 'Pinboard', 'Screens printed out and annotated in three colours.'],
    [RoomArt.chair, 5, 6, 1], [RoomArt.chair, 12, 6, 1],
    [RoomArt.crate, 16, 8, 1, 'Sketchbooks', 'Filled front to back, mostly with boxes and arrows.'],
  ]);
  put('college', [
    [RoomArt.pinboard, 1, 2, 2, 'Results board', 'Exam seat numbers, and one flyer for a design workshop.'],
    [() => Inside.poster('#e8483a'), 17, 2, 1, 'Poster', 'Annual tech fest. The poster could use some alignment.'],
    [RoomArt.crate, 1, 6, 1, 'Library books', 'Overdue. Do not look at the stamp.'],
    [RoomArt.crate, 18, 8, 1, 'Lab records', 'Twelve experiments, one signature missing.'],
  ]);
}
