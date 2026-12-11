// The story, told as short cutscenes: letterboxed scenes in the real places of
// the valley, narration and spoken lines with portraits, and title cards.
//
// Every fact below comes from Nadir's own account and the portfolio: an engineering
// degree from 2015, freelancing from 2019 (simple websites for six months, then UI/UX),
// covid stopping the work, Werq Labs from 2023, freelancing again in 2025, and the
// launches. Edit STORY, and SCRIPTS further down, to change what the narrator says.

const STORY = {
  designer: 'Nadir Shaikh, a UI/UX and product designer in Mumbai',
  role: 'Associate Team Lead at Werq Labs, leading a team of three UX designers',
  company: 'Werq Labs is a technology company with AI at its core.',
  process: ['Discover', 'Define', 'Design', 'Deliver'],
  industries: ['Healthcare', 'Maritime', 'Logistics', 'Manufacturing', 'HR', 'Telephony, for patient care coordination'],
  motto: 'UX is a journey, not a destination.',
  launches: [
    ['WeCare', 'A wellness app, redesigned for 80,000+ seafarers and staff.'],
    ['AESM TAP', 'Ten paper forms and three platforms, made into one hiring portal.'],
    ['SIAA', 'An AI-assisted applicant tracking system.'],
    ['Uberheal', 'A healthcare operations platform, with a role for every team.'],
    ['En-Blocs', 'A three-portal collective-sale platform for Singapore.'],
  ],
};

const Story = (() => {
  let running = false, quick = false, skipAll = false;
  let saved = null, extras = [], ui = null, release = null, line = null, panTimer = 0, dawnTimer = 0, lapseTimer = 0;
  let mood = null, lights = [], lanterns = [], yearText = '';
  const pause = ms => new Promise(r => setTimeout(r, skipAll ? 0 : ms));

  function build() {
    if (ui) return ui;
    const el = document.createElement('div');
    el.id = 'cine'; el.hidden = true;
    el.innerHTML = `<div class="cine-bar top"></div><div class="cine-bar bottom"></div>
      <button class="btn cine-skip" type="button">Skip ▸▸</button>
      <div class="cine-screen" hidden><b></b><i></i><i></i><i></i><u></u><s></s></div>
      <div class="cine-box"><img class="cine-face" alt=""><div class="cine-text"><b class="cine-name"></b><p></p><i>▸</i></div></div>
      <div class="cine-card"><b></b><span></span></div><div class="cine-fade"></div>`;
    document.body.append(el);
    ui = { el, box: el.querySelector('.cine-box'), face: el.querySelector('.cine-face'), name: el.querySelector('.cine-name'), text: el.querySelector('.cine-text p'), hint: el.querySelector('.cine-text i'), card: el.querySelector('.cine-card'), fade: el.querySelector('.cine-fade'), screen: el.querySelector('.cine-screen') };
    el.querySelector('.cine-skip').addEventListener('click', e => { e.stopPropagation(); skip(); });
    el.addEventListener('click', advance);
    addEventListener('keydown', e => {
      if (!running) return;
      e.stopImmediatePropagation(); e.preventDefault();
      if (e.key === 'Escape') skip(); else if (!e.repeat && ['Enter', ' ', 'e', 'E', 'ArrowRight'].includes(e.key)) advance();
    }, true);
    return ui;
  }
  const skip = () => { skipAll = true; line?.finish(); release?.(); };
  const advance = () => { if (line && !line.full) return line.finish(); release?.(); };
  // wait for a click or key, or for the time it takes to read, so scenes flow by themselves
  const hold = ms => new Promise(r => {
    if (skipAll) return r();
    const done = () => { clearTimeout(t); release = null; r(); }, t = setTimeout(done, ms);
    release = done;
  });
  const readTime = text => 1100 + text.length * 42;

  // ---------- what a scene can do ----------
  const st = {
    async fadeOut(ms = 450) { build().fade.style.transition = `opacity ${ms}ms`; ui.fade.style.opacity = 1; await pause(ms); },
    async fadeIn(ms = 450) { ui.fade.style.transition = `opacity ${ms}ms`; ui.fade.style.opacity = 0; await pause(ms); },
    // cut to a place: map, camera in tiles, the hour and who is there
    async scene(map, tx, ty, { time = 600, people = [], lights: lit = [], weather = null } = {}) {
      await st.fadeOut();
      S.map = map; S.x = tx * T - 8; S.y = ty * T - 12; S.time = time; S.dir = 'down';
      st.people(people); lights = lit.map(l => ({ ...l })); lanterns = []; mood = weather; yearText = '';
      hud(); await st.fadeIn();
    },
    people(list) { extras = list.map(p => ({ ...p, px: p.x * T, py: p.y * T, born: performance.now() })); },
    light(tx, ty, color = '#ffd98a', r = 40) { lights.push({ x: tx, y: ty, color, r }); },
    mood(kind) { mood = kind; },
    pan(tx, ty, ms = 1800) {
      clearInterval(panTimer);
      const x0 = S.x, y0 = S.y, x1 = tx * T - 8, y1 = ty * T - 12, t0 = performance.now();
      return new Promise(r => {
        if (skipAll) { S.x = x1; S.y = y1; return r(); }
        panTimer = setInterval(() => {
          const k = skipAll ? 1 : Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k);
          S.x = x0 + (x1 - x0) * e; S.y = y0 + (y1 - y0) * e;
          if (k >= 1) { clearInterval(panTimer); r(); }
        }, 16);
      });
    },
    // light changing through the hour, such as night turning to dawn
    dawn(to, ms = 2600) {
      const from = S.time, t0 = performance.now();
      return new Promise(r => {
        if (skipAll) { S.time = to; return r(); }
        clearInterval(dawnTimer);
        dawnTimer = setInterval(() => {
          const k = skipAll ? 1 : Math.min(1, (performance.now() - t0) / ms); S.time = from + (to - from) * k;
          if (k >= 1) { clearInterval(dawnTimer); r(); }
        }, 30);
      });
    },
    // years passing: the sun rises and sets once for each one
    async timelapse(years, ms = 1500) {
      for (const y of years) {
        yearText = String(y); S.time = 360;
        await new Promise(r => {
          const t0 = performance.now();
          if (skipAll) { S.time = 1380; return r(); }
          clearInterval(lapseTimer);
          lapseTimer = setInterval(() => {
            const k = skipAll ? 1 : Math.min(1, (performance.now() - t0) / ms); S.time = 360 + 1030 * k;
            if (k >= 1) { clearInterval(lapseTimer); r(); }
          }, 30);
        });
      }
      await pause(600); yearText = '';
    },
    // the laptop screen: a plain page, or a designed one
    screen(kind) {
      build();
      if (!kind) { ui.screen.hidden = true; return; }
      ui.screen.hidden = false; ui.screen.className = 'cine-screen ' + kind;
      ui.screen.firstChild.textContent = kind === 'plain' ? 'my-first-site.html' : 'Checkout · Figma';
    },
    // somebody walks from where they stand to a new tile
    walk(who, tx, ty, ms = 1500) {
      const p = extras.find(e => e.id === who); if (!p) return Promise.resolve();
      p.from = [p.px, p.py]; p.to = [tx * T, ty * T]; p.t0 = performance.now(); p.ms = ms; p.dir = tx * T < p.px ? 'left' : 'right';
      return pause(ms).then(() => { p.px = p.to[0]; p.py = p.to[1]; p.to = null; p.dir = p.rest || 'down'; });
    },
    face(who, dir) { const p = extras.find(e => e.id === who); if (p) p.dir = dir; },
    // a lantern that lights up with a little name beside it
    lantern(tx, ty, label) { lanterns.push({ x: tx * T, y: ty * T, label, born: performance.now() }); Sound.play('win'); },
    // a line of narration (no name) or of speech (a person's id)
    async say(text, who) {
      build();
      const speaker = who && PEOPLE[who], look = who === 'you' ? S.look : speaker?.look;
      ui.box.classList.add('shown'); ui.box.classList.toggle('talk', !!who);
      ui.name.textContent = who === 'you' ? S.name : speaker ? speaker.name : '';
      ui.face.hidden = !who; if (who) ui.face.src = Art.portrait(who === 'you' ? 'you' : who, look);
      ui.hint.style.visibility = 'hidden'; ui.text.textContent = '';
      let n = 0;
      await new Promise(resolve => {
        const finish = () => { clearInterval(line.timer); ui.text.textContent = text; line.full = true; resolve(); };
        line = { full: false, finish, timer: 0 };
        if (skipAll) return finish();
        line.timer = setInterval(() => { ui.text.textContent = text.slice(0, ++n); if (n % 3 === 0) Sound.play('talk'); if (n >= text.length) finish(); }, 26);
      });
      ui.hint.style.visibility = 'visible';
      await hold(readTime(text)); line = null; ui.box.classList.remove('shown');
      await pause(260);
    },
    async card(big, small = '', ms = 2600) {
      build();
      ui.card.firstChild.textContent = big; ui.card.lastChild.textContent = small;
      await st.fadeOut(350); ui.card.classList.add('shown'); Sound.play('win');
      await hold(ms);
      ui.card.classList.remove('shown'); await pause(450);
    },
    wait: pause,
  };

  // ---------- running one ----------
  async function play(id, done) {
    const script = SCRIPTS[id];
    if (!script || running) return done?.();
    if (quick) return done?.();
    running = true; skipAll = false; build();
    if (Ride.active() || Horse.active()) { Ride.reset(); Horse.reset(); }
    saved = { map: S.map, x: S.x, y: S.y, time: S.time, dir: S.dir };
    busy = true; keys.clear(); if (dlg) closeDialog(); closeModal();
    busy = true; document.body.classList.add('cinema', 'busy'); ui.el.hidden = false;
    ui.el.querySelector('.cine-skip').textContent = (id === 'prologue' ? 'Skip intro' : 'Skip') + (TOUCH ? ' ▸▸' : ' (Esc) ▸▸');
    ui.fade.style.transition = 'none'; ui.fade.style.opacity = 1;
    requestAnimationFrame(() => document.body.classList.add('letterbox'));
    try { await script(st); } catch (e) { console.error(e); }
    await st.fadeOut(300);
    [panTimer, dawnTimer, lapseTimer].forEach(clearInterval); extras = []; lights = []; lanterns = []; mood = null; yearText = '';
    st.screen(null);
    Object.assign(S, saved);
    document.body.classList.remove('cinema', 'letterbox'); ui.box.classList.remove('shown'); ui.card.classList.remove('shown'); ui.el.hidden = true;
    running = false; skipAll = false; busy = false; document.body.classList.remove('busy');
    ui.fade.style.opacity = 0; FX.fadeIn(); hud();
    done?.();
  }

  // scripted people and lanterns, drawn with the world
  function actors(list) {
    if (!running) return;
    extras.forEach(p => list.push({ z: p.py + 16, f: () => {
      let x = p.px, y = p.py, moving = false;
      if (p.to) { const k = Math.min(1, (performance.now() - p.t0) / p.ms); x = p.from[0] + (p.to[0] - p.from[0]) * k; y = p.from[1] + (p.to[1] - p.from[1]) * k; p.px = x; p.py = y; moving = k < 1; }
      const look = p.id === 'you' ? S.look : PEOPLE[p.id]?.look;
      if (!look) return;
      cx.fillStyle = '#1a0c1452'; cx.fillRect(Math.round(x) + 3, Math.round(y) + 15, 10, 3);
      cx.drawImage(Art.person(p.id === 'you' ? 'you' : p.id, look, p.dir || 'down', (performance.now() - p.born) / (moving ? 110 : (p.rate || 320)), moving), Math.round(x) - 8, Math.round(y) - 9);
    } }));
    lanterns.forEach(l => list.push({ z: l.y + 20, f: () => {
      const age = Math.min(1, (performance.now() - l.born) / 700), flicker = 1 + Math.sin(performance.now() / 120) * .06;
      cx.fillStyle = '#2c2a3a'; cx.fillRect(l.x + 7, l.y - 12, 2, 28);
      cx.fillStyle = '#2c2a3a'; cx.fillRect(l.x + 2, l.y - 22, 12, 12);
      cx.fillStyle = `rgba(255,${190 + age * 40 | 0},90,${.3 + age * .7})`; cx.fillRect(l.x + 4, l.y - 20, 8, 8);
      cx.fillStyle = '#fff4c0'; cx.fillRect(l.x + 6, l.y - 18, 4, 4);
      const glow = cx.createRadialGradient(l.x + 8, l.y - 16, 1, l.x + 8, l.y - 16, 30 * age * flicker);
      glow.addColorStop(0, 'rgba(255,214,120,.5)'); glow.addColorStop(1, 'rgba(255,214,120,0)');
      cx.fillStyle = glow; cx.fillRect(l.x - 24, l.y - 50, 64, 64);
      Chat.sign(cx, l.label, l.x + 8, l.y - 34);
    } }));
  }

  // light, weather and the year counter, painted over the scene
  function overlay(camX = 0, camY = 0) {
    if (!running) return;
    // rooms have no daylight of their own, so a late hour is painted over them
    if (indoor(S.map)) {
      const hour = S.time % 1440, dim = hour > 1080 ? Math.min(.55, (hour - 1080) / 300 * .55) : hour < 480 ? Math.min(.55, (480 - hour) / 200 * .55) : 0;
      if (dim > 0) { cx.fillStyle = `rgba(14,12,56,${dim})`; cx.fillRect(0, 0, VW, VH); }
    }
    cx.save(); cx.globalCompositeOperation = 'lighter';
    lights.forEach(l => {
      const x = l.x * T - camX, y = l.y * T - camY, r = l.r * (1 + Math.sin(performance.now() / 260 + l.x) * .04);
      const g = cx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, l.color + '88'); g.addColorStop(1, l.color + '00');
      cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2);
    });
    cx.restore();
    if (mood === 'grey' || mood === 'rain') { cx.fillStyle = mood === 'rain' ? 'rgba(70,80,104,.5)' : 'rgba(96,100,112,.4)'; cx.fillRect(0, 0, VW, VH); }
    if (mood === 'rain') {
      cx.fillStyle = '#b8c8e8aa';
      for (let i = 0; i < 70; i++) { const t = performance.now() / 260 + i * 1.7; cx.fillRect(Math.round((i * 53 + t * 40) % VW), Math.round((i * 29 + t * 150) % VH), 1, 6); }
    }
    if (yearText) PixelText.draw(cx, yearText, 20, VH - 46, '#ffe9b0', '#2a1208');
  }
  return { play, actors, overlay, active: () => running, set fast(v) { quick = v; } };
})();

// ---------------------------------------------------------------------------
// The scripts. Narration has no speaker; spoken lines name who says them.
const DESK = [7.5, 3.7];                    // where the laptop glows in your room
const SCRIPTS = {
  // 2015 to 2019: an engineering student with a quiet wish
  async prologue(st) {
    await st.scene('room', 7, 4, { time: 1390, people: [{ id: 'you', x: 7, y: 4, dir: 'up', rate: 160 }], lights: [{ x: DESK[0], y: DESK[1], color: '#8fd8ff', r: 44 }] });
    await st.card('Pixel Valley', 'The UX//RAW Story', 2400);
    await st.fadeIn();
    await st.say(`Welcome, ${S.name}.`);
    await st.say('Mumbai. 2015. An engineering degree begins.');
    await st.say('You learn how things are built, one layer at a time.');
    await st.timelapse([2015, 2016, 2017, 2018], 1500);
    await st.say('But somewhere under all that logic, there is a wish you cannot put down.');
    await st.say('You want to be creative.');
    st.pan(4, 4, 2600); await st.dawn(390, 3200);
    await st.say('2019. The degree is nearly done, and you are ready to learn somewhere new.');
    await st.say('Spring begins. First, learn how good design thinks.');
    await st.card('Chapter 1 · Spring', 'The engineer who wanted to design', 2800);
  },

  // the first conversation with Meera
  async meeraMeet(st) {
    const there = MAPS.town.npcs.find(n => n.id === 'meera');
    await st.scene('town', there.x - .4, there.y + 1, { time: 640, people: [{ id: 'you', x: there.x - 6, y: there.y + .4, dir: 'right' }] });
    await st.say('The market is awake. Someone is already waiting for you by the university.');
    await st.walk('you', there.x - 1.4, there.y + .4, 1800);
    st.face('you', 'right');
    await st.say(`Hi ${S.name}. I'm Meera. I look after UX strategy here.`, 'meera');
    await st.say('I like to understand users and systems before I propose anything.', 'meera');
    await st.say(`Every good product walks the same four steps: ${STORY.process.join(', ')}.`, 'meera');
    await st.say('Water an idea every day and it goes through all four. Go and grow something.', 'meera');
    await st.say('Your plot is beside the house. Your tools are in the bar below.');
  },

  async springEnd(st) {
    const x = 18, y = 14;
    await st.scene('town', x + 3, y + 1, { time: 1110, people: [
      { id: 'you', x: x + 3, y: y + 3, dir: 'up' }, { id: 'meera', x, y, dir: 'down' }, { id: 'riya', x: x + 1.7, y: y - .4, dir: 'down' },
      { id: 'dev', x: x + 3.4, y: y - .4, dir: 'down' }, { id: 'asha', x: x + 5, y, dir: 'down' }, { id: 'kabir', x: x + 6.6, y: y + .6, dir: 'left' }] });
    await st.walk('you', x + 3, y + 1.4, 1400);
    await st.say('The plot is full. The creek has given up its secrets. The cave is quiet.');
    await st.say('You asked people what they did, not what they would do.', 'riya');
    await st.say('And you reused things instead of drawing them again.', 'dev');
    await st.say('You even checked that everyone could read it.', 'asha');
    await st.say('Then you built it, just to see if it worked.', 'kabir');
    await st.say('Research, systems, access, prototypes. That is the craft, in five faces.', 'meera');
    await st.say('Four years of engineering taught you to build. Now you want to build things people love to use.');
    await st.card('2019', 'You start freelancing', 2400);
  },

  // 2019: freelancing, because it looked like the best place to learn
  async summerOpen(st) {
    await st.scene('room', 7, 4, { time: 400, people: [{ id: 'you', x: 7, y: 4, dir: 'up', rate: 160 }], lights: [{ x: DESK[0], y: DESK[1], color: '#8fd8ff', r: 40 }] });
    await st.card('2019', 'Chapter 2 · Summer: the freelance days', 2800);
    await st.fadeIn();
    await st.say('A classroom is not the only place to learn.');
    await st.say('Freelancing looks like a better one.');
    await st.pan(4, 4.5, 1800);
    await st.say('No office. No manager. Just your desk, your laptop and a decision.');
    st.screen('plain');
    await st.say('For the first six months the jobs are simple. Plain websites, one after another.');
    st.screen(null);
    await st.say('Set up your desk. Then go and find clients.');
    await st.say('The Spring neighbours are away. The east road now leads to Juhu Beach.');
  },

  // after the very first job: the turn towards UI/UX
  async discovery(st) {
    await st.scene('room', 7, 4, { time: 1250, people: [{ id: 'you', x: 7, y: 4, dir: 'up', rate: 160 }], lights: [{ x: DESK[0], y: DESK[1], color: '#8fd8ff', r: 44 }] });
    st.screen('plain');
    await st.say('One site finished. Then another. You start to notice something.');
    await st.say('There is a field called UI/UX, and it is only just emerging.');
    st.screen('design');
    await st.say('It asks you to be creative. It is the thing you always wanted from work.');
    await st.say('You choose it.');
    st.screen(null);
    await st.say('First come basic interfaces. Then better ones.');
    await st.say('Every project is a new industry, and every industry teaches you something.');
  },

  async summerEnd(st) {
    await st.scene('home', 12, 11, { time: 1130, people: [{ id: 'you', x: 11.5, y: 11, dir: 'right' }] });
    await st.say('Three clients. A stack of revisions. Your first projects, delivered on your own.');
    await st.say('You can run a job from the first call to the handoff.');
    st.mood('grey'); await st.dawn(1300, 1800);
    await st.say('Then covid arrives.');
    st.mood('rain');
    await st.say('And the freelance work shuts off.');
    await st.say('You do not stop. You keep watching how design changes, and you keep learning the trends.');
    st.mood(null);
    await st.card('2023', 'A studio with its lights on', 2400);
  },

  // 2023: Werq Labs, and how real companies work
  async fallOpen(st) {
    const door = [TX(27), TY(7)];
    await st.scene('town', door[0] + .5, door[1] + 3, { time: 620 });
    await st.card('2023', 'Chapter 3 · Fall: joining Werq Labs', 2800);
    await st.fadeIn();
    await st.say('The studio in the market finally has its lights on.');
    await st.pan(door[0] + .5, door[1] + 1.5, 1800);
    await st.say(STORY.company);
    await st.say('For the first time, you see how a company really works.');
    await st.say('This time you are not working alone. Walk in through the studio door.');
    await st.say('Meera is back, and the east road now leads into Banyan Grove.');
  },

  // first time through the studio door in Fall
  async studioWelcome(st) {
    await st.scene('studio', 9, 8, { time: 620 });
    await st.say('You join as a UI/UX developer. Before long, you are Associate Team Lead, with three designers to guide.');
    await st.pan(5, 7, 1400);
    await st.say('Be honest, but tell me why.', 'sana');
    await st.pan(13, 7, 2200);
    await st.say('Where does this setting even live? The menu has fourteen items.', 'arjun');
    await st.pan(5, 10, 1800);
    await st.say('It looks great when nothing goes wrong. What happens while it loads?', 'zoya');
    await st.pan(13, 10, 1800);
    await st.say('Give me numbers and I will give you pixels.', 'vikram');
    await st.pan(9, 8, 1200);
    await st.say('Here, a project starts as one thought from a stakeholder.');
    await st.say('It grows into a product with enormous modules, all of them working seamlessly together.');
    await st.say('You own the design process end to end, from research and strategy to the handoff.');
  },

  async fallEnd(st) {
    await st.scene('studio', 9, 8, { time: 1140, lights: [{ x: 6.5, y: 7, color: '#ffd98a', r: 60 }, { x: 12.5, y: 7, color: '#ffd98a', r: 60 }] });
    await st.say('The studio is alive. Your designers can run a critique, shape navigation and finish a component.');
    await st.say('And engineering knows exactly what to build.');
    await st.say('Joining Werq Labs changes how you see UI/UX.');
    await st.say('You see how industry projects are really made, and everything else that goes into them.');
    for (const industry of STORY.industries) await st.say(industry + '.');
    await st.say('Every industry has its own rules. You learn them all.');
    await st.card('2025', 'The big launches', 2400);
  },

  async winterOpen(st) {
    const x = TX(16), y = TY(10);
    await st.scene('town', x + .5, y, { time: 1190 });
    await st.card('2025', 'Chapter 4 · Winter: the big launches', 2800);
    await st.fadeIn();
    await st.say('By 2025 your freelance work has started again, running alongside Werq Labs.');
    await st.say('Five products are nearly ready, and real people are waiting for each one.');
    let at = x - 4;
    for (const [name, what] of STORY.launches) { st.lantern(at, y + 1.2, name.toUpperCase()); at += 2; await st.say(`${name}. ${what}`); }
    await st.say('Find the people in the market. Every launch lights a lantern.');
    await st.say('Old friends have come back for it. The creek has frozen, and the east road climbs to Frost Hill.');
  },

  async ending(st) {
    const x = TX(16), y = TY(10);
    const crowd = ['meera', 'riya', 'dev', 'asha', 'kabir', 'sana', 'arjun', 'zoya', 'vikram'];
    await st.scene('town', x + .5, y + 1, { time: 1150, people: [
      { id: 'you', x: x + .3, y: y + 2.4, dir: 'up' },
      ...crowd.map((id, i) => ({ id, x: x - 4 + i * 1.1, y: y + 1 + (i % 2) * .6, dir: 'down' }))] });
    await st.say('Four seasons. An engineering student who wanted to be creative, a freelancer, a team lead, and five launches.');
    await st.say('Nobody finishes learning UX.');
    await st.pan(x + .5, y - 3, 3200);
    await st.say('There is always something new to discover, and something new to put to use.');
    await st.say(STORY.motto);
    await st.say(`The designer behind this valley is ${STORY.designer}: ${STORY.role}, and open to freelance work.`);
    await st.card('UX is a journey,', 'not a destination.', 3400);
    await st.card('Thank you for playing', 'UX//RAW', 3000);
  },
};

// the first client job is finished: a short scene about discovering UI/UX
(() => {
  const base = progress;
  progress = function (id, n) {
    const before = S.q[id] || 0;
    base(id, n);
    if (id === 's_clients' && before === 0 && (S.q[id] || 0) >= 1 && S.season === 'summer') setTimeout(() => Story.play('discovery'), 900);
  };
})();
