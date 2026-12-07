// The way in: a start screen, then "what's your name?", then the character creator.

// keeps a typed name safe to show anywhere, and short enough to fit
const cleanName = text => String(text).replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);

function startScreen() {
  const screen = document.createElement('div');
  screen.id = 'start';
  screen.innerHTML = `<div class="start-logo"><h1>Pixel Valley</h1><p>The UX//RAW Story</p></div>
    <div class="start-cast" aria-hidden="true"></div>
    <button class="btn primary start-go" type="button">${TOUCH ? 'Tap to start' : 'Press any key to start'}</button>
    <p class="start-note">A playable portfolio by Nadir Shaikh</p>`;
  document.body.append(screen);
  // a few villagers waving you in
  const cast = screen.querySelector('.start-cast');
  const faces = [PEOPLE.meera.look, PEOPLE.riya.look, fresh().look, PEOPLE.dev.look, PEOPLE.raju.look];
  const figures = faces.map(() => { const c = document.createElement('canvas'); c.width = 32; c.height = 32; cast.append(c); return c; });
  let tick = 0;
  const animate = () => figures.forEach((c, i) => {
    const g = c.getContext('2d'); g.clearRect(0, 0, 32, 32);
    g.drawImage(Art.person('start' + i, faces[i], 'down', tick + i), 0, 0);
  });
  animate();
  const timer = setInterval(() => { tick++; animate(); }, 220);
  const go = e => {
    if (e.type === 'keydown' && (e.repeat || ['Shift', 'Control', 'Alt', 'Meta', 'Tab', 'F5', 'F11', 'F12'].includes(e.key) || e.ctrlKey || e.metaKey)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    removeEventListener('keydown', go, true); clearInterval(timer); screen.remove();
    Sound.start(); Sound.play('pick'); title();
  };
  addEventListener('keydown', go, true);
  screen.addEventListener('click', go);
}

function nameScreen(done, back) {
  const box = modal(`<h2 class="center">What should we call you?</h2><p class="center">This is who you will play as. Villagers will use your name.</p>
    <input type="text" id="n-name" class="name-input" maxlength="14" placeholder="Type your name" autocomplete="off" aria-label="Your name">
    <p class="note center" id="n-help">Up to 14 letters. You can change your look next.</p>`,
    [['Back', back], ['Next: your character', () => next(), 'primary']], false);
  const input = box.querySelector('#n-name');
  input.value = S.named ? S.name : '';
  const next = () => {
    const name = cleanName(input.value);
    if (!name) { box.querySelector('#n-help').textContent = 'Please type a name first.'; Sound.play('bad'); return input.focus(); }
    S.name = name; S.named = true; Sound.play('pick'); done();
  };
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); next(); } });
  setTimeout(() => input.focus(), 50);
}

// every new character goes through the name, then the look
function newPlayer(done) {
  S = fresh();
  const name = () => nameScreen(() => creator(done, name), title);
  name();
}
