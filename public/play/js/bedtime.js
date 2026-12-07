// Going to bed: walk over, lie down, drift off with a rising "Z z z", then fade
// to the next day. The day itself still turns over in sleep().

const Bedtime = (() => {
  const WALK = 900, DOZE = 2600, FADE = 800;
  let from = 0, fainted = false, timer = 0;
  const active = () => !!from;
  const since = () => performance.now() - from;

  function start(collapsed) {
    if (active()) return;
    fainted = collapsed; fishing = null; keys.clear();
    if (dlg) closeDialog();
    enter('room', 4, 4); S.dir = 'left';
    // burning out drops you straight into bed
    from = performance.now() - (collapsed ? WALK : 0);
    busy = true; document.body.classList.add('busy', 'asleep');
    timer = setTimeout(finish, WALK + DOZE + FADE - (collapsed ? WALK : 0));
    Sound.play('talk');
  }
  function finish() {
    if (!active()) return;
    clearTimeout(timer); from = 0; document.body.classList.remove('asleep');
    sleep(fainted);
  }
  // a tap or the use key cuts to morning once you are tucked in
  const skip = () => { if (since() > WALK + 400) finish(); };

  // the bed is 20 x 36 pixels, drawn from here
  const BED = { x: 38, y: 44 };
  function actors(list) {
    if (!active() || S.map !== 'room') return;
    const t = since();
    list.push({ z: 5 * T + 1, f: () => {
      if (t < WALK) {                                   // crossing to the bedside
        const k = t / WALK, x = Math.round(4 * T - k * 14), y = Math.round(4 * T - k * 8);
        cx.drawImage(Art.person('you', S.look, 'left', last / 90, true), x - 8, y - 9);
        return;
      }
      const breathe = Math.sin(t / 420) > 0 ? 1 : 0;
      // head on the pillow
      cx.drawImage(Art.person('you', S.look, 'down', 0), 6, 4, 20, 17, BED.x, BED.y - 3, 20, 17);
      // eyes shut
      cx.fillStyle = S.look.skin; cx.fillRect(BED.x + 6, BED.y + 7, 3, 2); cx.fillRect(BED.x + 11, BED.y + 7, 3, 2);
      cx.fillStyle = '#2a1424'; cx.fillRect(BED.x + 6, BED.y + 8, 3, 1); cx.fillRect(BED.x + 11, BED.y + 8, 3, 1);
      // the blanket pulled up, rising and falling
      cx.fillStyle = '#22406e'; cx.fillRect(BED.x + 1, BED.y + 13 - breathe, 18, 20 + breathe);
      cx.fillStyle = '#4a7ac8'; cx.fillRect(BED.x + 2, BED.y + 14 - breathe, 16, 18 + breathe);
      cx.fillStyle = '#f4f0e8'; cx.fillRect(BED.x + 2, BED.y + 14 - breathe, 16, 3);
      cx.fillStyle = '#7aa6e4'; cx.fillRect(BED.x + 4, BED.y + 20, 12, 1); cx.fillRect(BED.x + 4, BED.y + 26, 12, 1);
    } });
  }

  // a Z made of pixels, `size` wide
  function zed(x, y, size, alpha) {
    cx.globalAlpha = alpha;
    const draw = (dx, dy, colour) => {
      cx.fillStyle = colour;
      cx.fillRect(x + dx, y + dy, size, 2); cx.fillRect(x + dx, y + dy + size - 1, size, 2);
      for (let i = 0; i < size - 2; i++) cx.fillRect(x + dx + size - 3 - Math.round(i * (size - 3) / Math.max(1, size - 3)), y + dy + 2 + i, 2, 1);
    };
    draw(1, 1, '#1a1030'); draw(0, 0, '#ffffff');
    cx.globalAlpha = 1;
  }

  // drawn last, over the room: night light, the rising Zs and the fade out
  function overlay(camX, camY) {
    if (!active()) return;
    const t = since();
    cx.fillStyle = `rgba(20,16,64,${Math.min(.45, Math.max(0, t - WALK) / 2000)})`; cx.fillRect(0, 0, VW, VH);
    if (t > WALK + 200) for (let i = 0; i < 3; i++) {
      const k = ((t - WALK) / 1500 + i / 3) % 1;
      zed(Math.round(BED.x + 16 - camX + k * 20 + Math.sin(k * 7) * 3), Math.round(BED.y - camY - k * 30), 5 + Math.round(k * 6), Math.min(1, (1 - k) * 2));
    }
    const dark = (t - WALK - DOZE) / FADE;
    if (dark > 0) { cx.fillStyle = `rgba(10,6,20,${Math.min(1, dark)})`; cx.fillRect(0, 0, VW, VH); }
  }
  return { start, skip, active, actors, overlay };
})();
