// Screen sizing, menus, character creator, tutorial and touch controls.
const OPT_KEY = 'pixel-valley-options';
try { Object.assign(OPT, JSON.parse(localStorage.getItem(OPT_KEY)) || {}); } catch {}
function saveOptions() { Object.assign(Sound.volume, { music: OPT.music, sfx: OPT.sfx }); try { localStorage.setItem(OPT_KEY, JSON.stringify(OPT)); } catch {} }

// ---------- full-window, whole-pixel scaling ----------
function resize() {
  const dpr = window.devicePixelRatio || 1, w = innerWidth * dpr, h = innerHeight * dpr, tall = innerHeight > innerWidth;
  // Even scales keep every art pixel the same size on screen.
  const scale = Math.max(2, 2 * Math.round(Math.min(w / (tall ? 200 : 400), h / (tall ? 320 : 225)) / 2));
  VW = Math.ceil(w / scale); VH = Math.ceil(h / scale);
  cv.width = VW; cv.height = VH;
  cv.style.width = VW * scale / dpr + 'px'; cv.style.height = VH * scale / dpr + 'px';
  if (running) draw();
}
addEventListener('resize', resize);

const root = document.documentElement;
const canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen);
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function toggleFull() {
  if (!canFull) return toast('On iPhone: use Share, then Add to Home Screen, for fullscreen.');
  try {
    const p = isFull() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    p?.catch?.(() => toast('Fullscreen was blocked by the browser.'));
  } catch { toast('Fullscreen is not available here.'); }
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(e => document.addEventListener(e, () => { $('btn-full').textContent = isFull() ? 'Exit full' : 'Fullscreen'; resize(); }));

// ---------- title, pause, help, settings, map ----------
function title() {
  const s = loadSave();
  modal(`<h1>Pixel Valley<br><small>The UX//RAW Story</small></h1><p class="center">${SEASONS[s?.season || 'spring'].title}</p><div class="stack" id="menu"></div><p class="note center">A playable portfolio in chapters. Progress saves on this device.</p>`, [], false);
  $('modal').classList.add('title');
  const start = () => newPlayer(() => begin(true));
  const items = [
    ...(s ? [['Continue', () => { S = { ...fresh(), ...s }; begin(false); }, 'primary']] : []),
    ['New game', () => s ? modal('<h2>Start over?</h2><p>Your saved Spring will be replaced.</p>', [['Start new', start], ['Back', title]], false) : start(), s ? '' : 'primary'],
    ['Chapters', () => chapters(s)], ['How to play', () => howTo(0, title)], ['Settings', () => settings(title)], ['Fullscreen', toggleFull],
    ['Back to portfolio', () => location.assign('/')],
  ];
  items.forEach(([l, f, c]) => $('menu').append(button(l, f, c)));
}
// Jump to any chapter, keeping the saved character when there is one.
function chapters(s) {
  const jump = (season, start) => () => {
    if (s) { S = { ...fresh(), ...s }; begin(false); if (S.season !== season) start(); return; }
    newPlayer(() => { begin(false); start(); });
  };
  const spring = () => modal('<h2>Replay Spring?</h2><p>This replaces your saved game.</p>', [['Back', title], ['Replay', () => newPlayer(() => begin(true)), 'primary']], false);
  modal(`<h2 class="center">Chapters</h2><p>${SEASONS.spring.title}<br>${SEASONS.summer.title}<br>${SEASONS.fall.title}<br>${SEASONS.winter.title}</p>`,
    [['Spring', s ? spring : () => newPlayer(() => begin(true)), 'choice'], ['Summer', jump('summer', startSummer), 'choice'], ['Fall', jump('fall', startFall), 'choice'], ['Winter', jump('winter', startWinter), 'choice'], ['Back', title]], false);
}
function pause() {
  if (!running || busy) return;
  modal(`<h2>Paused</h2><p>${$('clock').innerText.replace(/\n/g, ' · ')}</p><div class="stack grid" id="menu"></div>`, []);
  [['Resume', closeModal, 'primary'], ['Journal', () => journal()], ['Valley map', worldMap], ['How to play', () => howTo(0, () => { closeModal(); pause(); })],
    ['Change my look', () => creator(() => { closeModal(); save(); }, null)], ['Settings', () => settings(() => { closeModal(); pause(); })],
    ['Fullscreen', toggleFull], ['Contact the designer', mail], ['Save and quit to title', () => { save(); running = false; location.reload(); }],
    ...(S.season !== 'winter' && QUESTS.every(q => (S.q[q.id] || 0) >= q.goal) ? [{ spring: ['Start Summer', startSummer, 'primary'], summer: ['Start Fall', startFall, 'primary'], fall: ['Start Winter', startWinter, 'primary'] }[S.season]] : []),
  ].forEach(([l, f, c]) => $('menu').append(button(l, f, c)));
}

const HELP = () => [
  ['Moving and using', TOUCH
    ? [['Move', 'Drag the joystick. Push it to the edge to run.'], ['Use / talk', '<kbd>USE</kbd> button, or tap beside your character'], ['Choose item', 'Tap it in the bottom bar'], ['Menu', '<kbd>Menu</kbd>, <kbd>Journal</kbd> and <kbd>Map</kbd> at the top right']]
    : [['Move', '<kbd>WASD</kbd> or arrows. Hold <kbd>Shift</kbd> to run.'], ['Use / talk', '<kbd>E</kbd>, <kbd>Space</kbd> or click beside you'], ['Choose item', '<kbd>1</kbd> to <kbd>8</kbd>, or scroll the mouse wheel'], ['Pause / journal / map', '<kbd>Esc</kbd> · <kbd>J</kbd> · <kbd>M</kbd>'], ['Fullscreen', '<kbd>F</kbd>']]],
  ['Growing ideas', [['1. Pen Tool', 'Prepare a square on your plot'], ['2. Idea Seed', 'Plant it'], ['3. Water Bottle', 'Water it every day'], ['4. Sleep', 'Discover, Define, Design, Deliver: one stage per watered night'], ['5. Harvest', 'Use the golden crop, then put the project in the delivery box']]],
  ['Fishing and bugs', [['Insight Rod', 'Face water and use. When <b>!</b> appears, hold to lift the green bar, release to let it drop. Keep the fish inside.'], ['Debugger', 'Face a bug and use. Two hits squash it. Touching a bug drains energy.']]],
  ['Days, energy, friends', [['Energy', 'Tools cost energy. Drink chai, eat an insight, or sleep. Reaching zero costs coins.'], ['Clock', 'The day ends at midnight. Be in bed before then.'], ['Hearts', 'Talk daily. Gift chai (select it first) for two hearts.'], ['Quests', 'A purple <b>?</b> means a villager has a quest. Accept it, gather three sparkling items, then hand it in.'], ['Guide', 'The top-left card always says what to do next. The arrow shows where.']]],
];
function howTo(i, back) {
  const pages = HELP(), [name, rows] = pages[i];
  modal(`<h2>${name} <small>(${i + 1}/${pages.length})</small></h2><table>${rows.map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`).join('')}</table>`,
    [...(i ? [['Previous', () => howTo(i - 1, back)]] : []), i < pages.length - 1 ? ['Next', () => howTo(i + 1, back), 'primary'] : ['Got it', back, 'primary'], ...(i < pages.length - 1 ? [['Close', back]] : [])], false);
}
function settings(back) {
  const box = modal(`<h2>Settings</h2>
    <label class="setting">Music <input type="range" id="o-music" min="0" max="1" step="0.1"></label>
    <label class="setting">Sound effects <input type="range" id="o-sfx" min="0" max="1" step="0.1"></label>
    <div id="o-toggles" class="stack"></div>`, [['Done', back, 'primary']], false);
  ['music', 'sfx'].forEach(k => { const el = $('o-' + k); el.value = OPT[k]; el.oninput = () => { OPT[k] = +el.value; saveOptions(); Sound.start(); }; el.onchange = () => Sound.play('pick'); });
  const toggle = (label, key, values) => {
    const b = button('', () => { OPT[key] = values[(values.findIndex(v => v[0] === OPT[key]) + 1) % values.length][0]; saveOptions(); paint(); });
    const paint = () => b.textContent = `${label}: ${values.find(v => v[0] === OPT[key])?.[1]}`;
    paint(); box.querySelector('#o-toggles').append(b);
  };
  toggle('Day length', 'pace', [[1.4, 'relaxed'], [2, 'classic'], [.8, 'very long']]);
  toggle('Text speed', 'text', [[18, 'normal'], [6, 'fast'], [35, 'slow']]);
  toggle('Graphics', 'quality', [['auto', 'automatic'], ['high', 'high'], ['low', 'fast']]);
  toggle('Guide arrow', 'arrow', [[true, 'on'], [false, 'off']]);
}
// ---------- character creator ----------
const CREATOR = [['skin', 'Skin'], ['style', 'Hair'], ['hair', 'Hair colour'], ['eyes', 'Eyes'], ['beard', 'Beard'], ['glasses', 'Glasses'],
  ['outfit', 'Outfit'], ['shirt', 'Shirt'], ['pants', 'Bottoms'], ['hat', 'Hat']];
function creator(done, back) {
  let dir = 0, frame = 0;
  S.look = { ...fresh().look, ...S.look };
  const box = modal(`<div class="creator"><div class="preview"><img class="big" id="c-body" alt="Character preview"><div class="row center" id="c-turn"></div><img class="face" id="c-face" alt="Portrait preview"></div>
    <div><div class="namerow"><label for="c-name">Name</label><input type="text" id="c-name" maxlength="14"><div id="c-gender" class="row"></div></div><div id="c-options" class="pickers"></div></div></div>`,
    [...(back ? [['Back', () => { stop(); back(); }]] : []), ['Surprise me', () => { CREATOR.forEach(([k]) => { const list = choicesFor(k, S.look.gender); S.look[k] = list[Math.random() * list.length | 0][0]; }); paint(); Sound.play('pick'); }], ['OK', () => { stop(); S.name = cleanName($('c-name').value) || S.name; done(); }, 'primary']], false);
  box.classList.add('wide');
  const dirs = ['down', 'left', 'up', 'right'];
  const key = () => 'you' + Object.values(S.look).join('');
  const body = () => { const el = $('c-body'); if (el) el.src = Art.person(key(), S.look, dirs[dir], frame, true).src; };
  const timer = setInterval(() => { frame++; body(); }, 130);
  const stop = () => clearInterval(timer);
  const arrow = (label, text, fn) => { const b = button(text, fn, 'arrow'); b.setAttribute('aria-label', label); return b; };
  $('c-turn').append(arrow('Turn left', '◀', () => { dir = (dir + 3) % 4; body(); }), arrow('Turn right', '▶', () => { dir = (dir + 1) % 4; body(); }));
  $('c-name').value = S.name;
  const values = {};
  CREATOR.forEach(([k, label]) => {
    const row = document.createElement('div'); row.className = 'picker';
    const text = document.createElement('div'); text.innerHTML = `<b>${label}</b><span></span>`; values[k] = text.lastChild;
    const step = by => () => {
      const list = choicesFor(k, S.look.gender), at = list.findIndex(v => v[0] === S.look[k]);
      S.look[k] = list[(at + by + list.length) % list.length][0]; paint(); Sound.play('talk');
    };
    row.append(arrow('Previous ' + label, '◀', step(-1)), text, arrow('Next ' + label, '▶', step(1)));
    row.dataset.key = k;
    $('c-options').append(row);
  });
  const genders = [['male', '♂ Male'], ['female', '♀ Female']].map(([value, label]) => {
    const b = button(label, () => {
      if (S.look.gender === value) return;
      Object.assign(S.look, GENDERS[value].start, { gender: value }); paint(); Sound.play('pick');
    });
    b.dataset.value = value; $('c-gender').append(b); return b;
  });
  function paint() {
    genders.forEach(b => { const on = b.dataset.value === S.look.gender; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    CREATOR.forEach(([k]) => {
      const list = choicesFor(k, S.look.gender);
      // keep saved looks valid, and hide pickers that have nothing to choose
      if (!list.some(v => v[0] === S.look[k])) S.look[k] = list[0][0];
      values[k].closest('.picker').classList.toggle('hidden', list.length < 2);
      const [value, name] = list.find(v => v[0] === S.look[k]);
      values[k].textContent = name;
      values[k].style.setProperty('--chip', String(value).startsWith('#') ? value : 'transparent');
      values[k].classList.toggle('chip', String(value).startsWith('#'));
    });
    body(); $('c-face').src = Art.portrait('you', S.look);
  }
  paint();
}

// ---------- touch joystick ----------
function setupTouch() {
  const stick = $('stick'), knob = stick.firstElementChild, moves = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'shift'];
  let id = null;
  const release = () => { id = null; moves.forEach(k => keys.delete(k)); knob.style.transform = ''; };
  const move = e => {
    if (e.pointerId !== id) return;
    const r = stick.getBoundingClientRect(), max = r.width / 2;
    let x = e.clientX - r.left - max, y = e.clientY - r.top - max;
    const d = Math.hypot(x, y); if (d > max) { x *= max / d; y *= max / d; }
    knob.style.transform = `translate(${x * .7}px,${y * .7}px)`;
    moves.forEach(k => keys.delete(k));
    if (d < max * .25) return;
    if (Math.abs(x) > Math.abs(y) * .5) keys.add(x < 0 ? 'arrowleft' : 'arrowright');
    if (Math.abs(y) > Math.abs(x) * .5) keys.add(y < 0 ? 'arrowup' : 'arrowdown');
    if (d > max * 1.05) keys.add('shift');
  };
  stick.addEventListener('pointerdown', e => { id = e.pointerId; try { stick.setPointerCapture(id); } catch {} move(e); });
  stick.addEventListener('pointermove', move);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => stick.addEventListener(n, release));
  const use = $('act');
  use.addEventListener('pointerdown', e => { e.preventDefault(); try { use.setPointerCapture(e.pointerId); } catch {} act(); keys.add('e'); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => use.addEventListener(n, () => keys.delete('e')));
}

// ---------- boot ----------
$('btn-pause').onclick = e => { e.target.blur(); pause(); };
$('btn-journal').onclick = e => { e.target.blur(); if (!busy) journal(); };
$('btn-map').onclick = e => { e.target.blur(); if (!busy) worldMap(); };
$('btn-full').onclick = e => { e.target.blur(); toggleFull(); };
$('btn-full').classList.toggle('hidden', !canFull);
$('tracker').onclick = () => { cardOpen = $('tracker').classList.contains('mini'); cardSince = cardOpen ? performance.now() : 0; $('tracker').classList.toggle('mini', !cardOpen); };
document.body.classList.toggle('touch', TOUCH);
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (running && !busy) select((S.sel + (e.deltaY > 0 ? 1 : 7)) % 8); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { keys.clear(); save(); pause(); } });
setupTouch(); saveOptions();
// Wait for the sprite sheets; if they fail, the code-drawn art still works.
Pack.ready.then(() => { Pack.apply(); return true; }, () => false).then(packed => Craft.ready.then(() => { Craft.apply(); return packed; }, () => packed)).then(packed => {
  Build.apply();
  buildMaps(); buildStudio(); Level.build(); FX.decorate(); if (packed) Pack.dressMaps(); openEastRoad(); dressCreek(); buildDeck(); stretchCreek(); stretchTown(); Ride.setup(); stretchHome(); buildFarm(); buildPond(); buildInteriors(); Corners.setup(); dressInteriors(); craftScenery(); farmPlants(); Daily.setup(); resize(); startScreen(); requestAnimationFrame(attract);
});
