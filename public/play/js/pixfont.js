// A 5x7 pixel font for words drawn inside the world. Browser fonts blur at this
// size, so each letter is placed pixel by pixel and cached.
const PixelText = (() => {
  // seven rows per glyph, five bits each, written as base-32 digits
  const G = {
    A: 'ehhvhhh', B: 'uhhuhhu', C: 'ehggghe', D: 'uhhhhhu', E: 'vgguggv', F: 'vgguggg', G: 'ehgnhhf', H: 'hhhvhhh', I: 'e44444e',
    J: '72222ic', K: 'hikokih', L: 'ggggggv', M: 'hrllhhh', N: 'hhpljhh', O: 'ehhhhhe', P: 'uhhuggg', Q: 'ehhhlid', R: 'uhhukih',
    S: 'fgge11u', T: 'v444444', U: 'hhhhhhe', V: 'hhhhha4', W: 'hhhllla', X: 'hha4ahh', Y: 'hha4444', Z: 'v1248gv',
    0: 'ehjlphe', 1: '4c4444e', 2: 'eh1248v', 3: 'v2421he', 4: '26aiv22', 5: 'vgu11he', 6: '68guhhe', 7: 'v124888', 8: 'ehhehhe', 9: 'ehhf12c',
    '+': '044v440', '-': '000v000', '/': '1122488', '.': '00000cc', '!': '4444404', '?': 'eh12404', '₹': 'v2v2c42', '♥': '0avve40', ' ': '0000000',
  };
  const WIDTH = 6, cache = {};
  // `edge` draws a one-pixel dark rim so text stays readable on any background.
  function make(text, colour, edge) {
    const key = text + colour + edge;
    if (cache[key]) return cache[key];
    const chars = [...String(text).toUpperCase()], pad = edge ? 1 : 0;
    const canvas = document.createElement('canvas');
    canvas.width = chars.length * WIDTH - 1 + pad * 2; canvas.height = 7 + pad * 2;
    const c = canvas.getContext('2d');
    const paint = (ox, oy, fill) => {
      c.fillStyle = fill;
      chars.forEach((ch, i) => [...(G[ch] || G['?'])].forEach((row, y) => {
        const bits = parseInt(row, 32);
        for (let x = 0; x < 5; x++) if (bits & (16 >> x)) c.fillRect(i * WIDTH + x + ox, y + oy, 1, 1);
      }));
    };
    if (edge) for (let dy = 0; dy <= 2; dy++) for (let dx = 0; dx <= 2; dx++) paint(dx, dy, edge);
    paint(pad, pad, colour);
    return (cache[key] = canvas);
  }
  // centred on x, with y at the top of the letters
  function draw(ctx, text, x, y, colour = '#4a1c0a', edge = '') {
    const img = make(text, colour, edge);
    ctx.drawImage(img, Math.round(x - img.width / 2), Math.round(y - (edge ? 1 : 0)));
  }
  // a framed wooden board sized to its lines
  function board(ctx, lines, x, y) {
    const w = Math.max(...lines.map(l => l.length)) * WIDTH + 7, h = lines.length * 10 + 5, left = Math.round(x - w / 2);
    ctx.fillStyle = '#4a1c0a'; ctx.fillRect(left - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#d9781c'; ctx.fillRect(left - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#fff0d0'; ctx.fillRect(left, y, w, h);
    lines.forEach((line, i) => draw(ctx, line, x, y + 4 + i * 10));
  }
  // 3x5 lettering for signs that should sit on a building, not float over it.
  // Each digit is one row of three pixels.
  const S3 = {
    A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655',
    L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25563', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552',
    W: '55775', X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757',
    7: '71222', 8: '75757', 9: '75716', '₹': '71721', ' ': '00000',
  };
  const smallWidth = text => [...text].length * 4 - 1;
  function plaque(ctx, text, x, y) {
    const chars = [...text.toUpperCase()], w = smallWidth(text) + 4, left = Math.round(x - w / 2);
    ctx.fillStyle = '#4a1c0a'; ctx.fillRect(left - 1, y - 1, w + 2, 11);
    ctx.fillStyle = '#fff0d0'; ctx.fillRect(left, y, w, 9);
    ctx.fillStyle = '#4a1c0a';
    chars.forEach((ch, i) => [...(S3[ch] || S3[' '])].forEach((row, r) => {
      for (let b = 0; b < 3; b++) if (+row & (4 >> b)) ctx.fillRect(left + 2 + i * 4 + b, y + 2 + r, 1, 1);
    }));
  }
  function small(ctx, text, left, top) {
    ctx.fillStyle = '#3a1f2c';
    [...text].forEach((ch, i) => [...(S3[ch] || S3[' '])].forEach((row, r) => {
      for (let b = 0; b < 3; b++) if (+row & (4 >> b)) ctx.fillRect(left + i * 4 + b, top + r, 1, 1);
    }));
  }
  return { draw, board, plaque, small, smallWidth, width: text => text.length * WIDTH - 1 };
})();

// Keeps the screen calm: speech appears only near you, and only one person
// "speaks" at a time.
const Chat = (() => {
  let best = null;
  const away = (x, y) => Math.hypot(x - (S.x + 8), y - (S.y + 6));
  // someone wants to say something; (x, y) is the top of the space above their head
  function offer(text, x, y) {
    const d = away(x, y + 30);
    if (d < 46 && (!best || d < best.d)) best = { text: String(text).toUpperCase(), x, y, d };
  }
  // a rounded speech bubble with a little tail, drawn after everything else
  function flush(ctx) {
    if (!best) return;
    const w = PixelText.smallWidth(best.text) + 8, x = Math.round(best.x - w / 2), y = Math.round(best.y), mid = Math.round(best.x);
    const box = (dx, dy, bw, bh, c) => { ctx.fillStyle = c; ctx.fillRect(x + dx, y + dy, bw, bh); };
    box(1, -1, w - 2, 13, '#4a2c38'); box(-1, 1, w + 2, 9, '#4a2c38'); box(0, 0, w, 11, '#4a2c38');
    box(1, 0, w - 2, 11, '#ffffff'); box(0, 1, w, 9, '#ffffff');
    ctx.fillStyle = '#4a2c38'; ctx.fillRect(mid - 3, y + 11, 7, 2); ctx.fillRect(mid - 2, y + 13, 5, 1); ctx.fillRect(mid - 1, y + 14, 3, 1);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(mid - 2, y + 10, 5, 3); ctx.fillRect(mid - 1, y + 13, 3, 1);
    PixelText.small(ctx, best.text, x + 4, y + 3);
    best = null;
  }
  // shop and place names are part of their stall or building: always shown
  const sign = (ctx, text, x, y) => PixelText.plaque(ctx, text, x, y);
  return { offer, flush, sign };
})();
