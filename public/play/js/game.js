const T = 16, KEY = 'pixel-valley-save-v1';
let VW = 384, VH = 216, shownGuide = '';
const OPT = { music: .7, sfx: .8, pace: 1.4, text: 18, arrow: true, quality: 'auto' };
let curStep = null, slowDevice = false, shake = 0;
const lite = () => OPT.quality === 'low' || (OPT.quality === 'auto' && slowDevice);
const cv = document.getElementById('game'), cx = cv.getContext('2d');
const $ = id => document.getElementById(id);

const fresh = () => ({
  season: 'spring', bundles: {}, fallBugs: 0, thanked: {}, swept: {}, fires: {}, finds: {}, name: 'Nadir', walked: false, notes: {}, run: {},
  look: { gender: 'male', outfit: 'overalls', skin: '#d99a6c', eyes: '#2a1a24', style: 'short', hair: '#17121f', beard: 'full', top: 'tee', shirt: '#2b2b38', pants: '#3d4a6b', shoes: '#3a2a22', glasses: 'none', hat: 'none', bag: 'none' },
  day: 1, time: 360, energy: 100, coins: 100, map: 'room', x: 6 * T, y: 6 * T, dir: 'down', sel: 0,
  inv: { seed: 5, chai: 1, insight: 0, project: 0 }, plots: {}, q: {}, hearts: {}, met: {}, talked: {}, gifted: {}, side: {}, box: 0, delivered: 0, ended: false,
});
let tool = 'swatter', S = fresh(), running = false, busy = false, bugs = [], fishing = null, swing = 0, walk = 0, hurt = 0, last = 0;
const keys = new Set();

// ---------- maps ----------
function makeMap(name, w, h, fill) {
  return { name, w, h, t: Array.from({ length: h }, () => Array(w).fill(fill)), solid: new Set(), objs: [], exits: [], npcs: [] };
}
const rect = (m, x, y, w, h, t, solid) => {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { m.t[j][i] = t; solid ? m.solid.add(i + ',' + j) : m.solid.delete(i + ',' + j); }
};
// An object is anchored by the bottom-left tile of its solid footprint.
function obj(m, img, x, y, fw, fh, use, label) {
  m.objs.push({ img, x, y, fw, fh, use, label });
  for (let j = y - fh + 1; j <= y; j++) for (let i = x; i < x + fw; i++) m.solid.add(i + ',' + j);
}
const exit = (m, x, y, w, h, to, tx, ty) => m.exits.push({ x, y, w, h, to, tx, ty });
const sprinkle = (m, n) => { for (let i = 0; i < n; i++) { const x = (i * 37 + 5) % m.w, y = (i * 23 + 3) % m.h; if (m.t[y][x] === 'grass') m.t[y][x] = 'grass2'; } };
const border = m => {
  for (let x = 0; x < m.w; x += 2) { tree(m, x, 2); tree(m, x, m.h - 1); }
  for (let y = 4; y < m.h - 2; y += 2) { tree(m, 0, y); tree(m, m.w - 2, y); }
};
function tree(m, x, y) {
  if (m.exits.some(e => x + 2 > e.x - 1 && x < e.x + e.w + 1 && y >= e.y - 2 && y - 1 <= e.y + e.h + 1)) return;
  const roll = Math.abs(Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1, kind = roll < .45 ? 'tree' : roll < .82 ? 'pine' : 'blossom';
  obj(m, () => Art.prop(kind), x, y, 2, 1);
  const trunk = m.objs.at(-1); trunk.wood = true; trunk.jx = Math.round(roll * 97 % 1 * 8) - 4; trunk.jy = Math.round(roll * 53 % 1 * 7) - 5;
}

const MAPS = {};
function buildMaps() {
  const room = MAPS.room = makeMap('Your Room', 12, 9, 'floor');
  rect(room, 0, 0, 12, 3, 'wall', true);
  rect(room, 0, 3, 1, 6, 'dark', true); rect(room, 11, 3, 1, 6, 'dark', true); rect(room, 0, 8, 12, 1, 'dark', true);
  rect(room, 5, 8, 2, 1, 'floor'); exit(room, 5, 8, 2, 1, 'home', 7, 8);
  obj(room, () => Art.prop('bed'), 2, 4, 2, 2, askSleep, 'Sleep');
  obj(room, () => Art.prop('desk'), 7, 3, 2, 1, () => S.season === 'summer' && !S.q.s_desk ? deskSetup() : journal(), 'Use desk');

  const home = MAPS.home = makeMap('Home Plot', 30, 20, 'grass');
  sprinkle(home, 70);
  rect(home, 6, 8, 3, 4, 'path'); rect(home, 6, 11, 24, 2, 'path');
  exit(home, 29, 11, 1, 2, 'town', 1, 11);
  border(home);
  obj(home, () => Art.house('home', 64, '#f0cf9a', '#c4533f'), 5, 7, 4, 3);
  exit(home, 7, 7, 1, 1, 'room', 5, 7); home.solid.delete('7,7');
  rect(home, 12, 13, 8, 4, 'soil');
  obj(home, () => Art.prop('bin'), 11, 10, 1, 1, useBox, 'Delivery box');
  obj(home, () => Art.prop('mail'), 10, 8, 1, 1, () => winterLetter() || mail(), 'Mailbox');
  [[3, 14], [22, 6], [25, 15], [15, 5]].forEach(([x, y]) => tree(home, x, y));
  [[11, 5], [21, 14], [4, 10]].forEach(([x, y]) => obj(home, () => Art.prop('bush'), x, y, 1, 1));

  const town = MAPS.town = makeMap('Chai Market', 34, 22, 'grass');
  sprinkle(town, 80);
  rect(town, 0, 11, 34, 2, 'path'); rect(town, 6, 8, 24, 5, 'path'); rect(town, 16, 0, 2, 11, 'path'); rect(town, 16, 13, 2, 9, 'path');
  exit(town, 0, 11, 1, 2, 'home', 28, 11); exit(town, 16, 0, 2, 1, 'cave', 11, 13); exit(town, 16, 21, 2, 1, 'creek', 14, 1);
  border(town);
  rect(town, 2, 16, 12, 2, 'rail', true);
  obj(town, () => Art.college(S.season === 'winter'), 4, 7, 6, 3, () => enter('college', 9, 10), 'University');
  obj(town, () => Art.studio(true, S.season === 'winter'), 24, 7, 5, 3, () => enter('studio', 8, 10), 'Studio');
  obj(town, () => Art.prop('stall'), 21, 16, 3, 1, () => talk('raju'), 'Chai stall');
  obj(town, () => Art.prop('sign'), 14, 9, 1, 1, () => say(null, ['North: Bug Cave. South: Thane Creek. West: Home.']), 'Signpost');
  obj(town, () => Art.prop('sign'), 19, 9, 1, 1, jobBoard, 'Job board');
  town.npcs.push({ id: 'meera', x: 12, y: 9 }, { id: 'dev', x: 27, y: 10 }, { id: 'asha', x: 8, y: 14 }, { id: 'raju', x: 25, y: 16 });

  const creek = MAPS.creek = makeMap('Thane Creek', 30, 18, 'grass');
  sprinkle(creek, 40);
  rect(creek, 14, 0, 2, 8, 'path'); rect(creek, 0, 8, 30, 3, 'sand'); rect(creek, 0, 11, 30, 7, 'water', true);
  rect(creek, 20, 11, 2, 3, 'floor');
  exit(creek, 14, 0, 2, 1, 'town', 16, 20);
  for (let x = 0; x < 30; x += 2) if (x < 12 || x > 16) tree(creek, x, 2);
  [[4, 6], [10, 5], [25, 6]].forEach(([x, y]) => obj(creek, () => Art.prop('bush'), x, y, 1, 1));
  creek.npcs.push({ id: 'riya', x: 8, y: 9 }, { id: 'kabir', x: 24, y: 8 });

  const cave = MAPS.cave = makeMap('Bug Cave', 24, 16, 'cave');
  rect(cave, 0, 0, 24, 3, 'rock', true); rect(cave, 0, 0, 1, 16, 'rock', true); rect(cave, 23, 0, 1, 16, 'rock', true); rect(cave, 0, 15, 24, 1, 'rock', true);
  rect(cave, 11, 15, 2, 1, 'cave'); exit(cave, 11, 15, 2, 1, 'town', 16, 1);
  [[4, 6], [5, 6], [17, 5], [18, 11], [6, 11], [12, 8]].forEach(([x, y]) => rect(cave, x, y, 1, 1, 'rock', true));
}
const map = () => MAPS[S.map];
const indoor = name => name === 'room' || name === 'studio' || name === 'college';
const AREA = { college: 'where it started', studio: 'lead the team', home: 'grow your ideas', town: 'skills and supplies', creek: 'fish for insights', cave: 'squash the bugs' };
function enter(name, tx, ty) {
  if (name === 'room') { Ride.reset(); Horse.reset(); }
  if (name === 'studio') setTimeout(() => progress('f_join'), 0);
  S.map = name; S.x = tx * T; S.y = ty * T; bugs = [];
  if (name === 'cave') bugs = [[4, 4], [19, 4], [9, 6], [15, 9], [4, 12], [20, 12]].map(([x, y]) => ({ x: x * T, y: y * T, hp: 2, vx: 0, vy: 0, wait: 0 }));
  FX.fadeIn(); toast(MAPS[name].name + (AREA[name] ? ' · ' + AREA[name] : '')); save();
}

// ---------- ui ----------
let toastT;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200); }
const button = (label, fn, cls = '') => { const b = document.createElement('button'); b.className = 'btn ' + cls; b.textContent = label; b.onclick = e => { e.stopPropagation(); b.blur(); fn(); }; return b; };

let dlg = null;
function say(id, lines, choices) {
  busy = true; keys.clear();
  const p = PEOPLE[id];
  dlg = { lines: [...lines], i: 0, choices, shown: 0 };
  $('dialog').classList.remove('hidden');
  $('portrait').src = Art.portrait(id || 'you', p ? p.look : S.look);
  $('speaker').textContent = p ? p.name : S.name;
  $('rank').textContent = p ? `${p.skill} ${'♥'.repeat(S.hearts[id] || 0)}` : 'Designer';
  document.body.classList.add('busy');
  showLine();
}
function showLine() {
  const text = dlg.lines[dlg.i], box = $('choices'), d = dlg;
  box.innerHTML = ''; d.full = false; let n = 0;
  clearInterval(d.timer);
  d.finish = () => {
    clearInterval(d.timer); $('line').textContent = text; d.full = true; box.innerHTML = '';
    if (d.i === d.lines.length - 1 && d.choices) d.choices.forEach(([l, f], i) => box.append(button(`${i + 1}. ${l}`, () => { closeDialog(); f && f(); }, i ? '' : 'primary')));
    else box.append(button('Next ▸', advance, 'primary'));
  };
  d.timer = setInterval(() => { $('line').textContent = text.slice(0, ++n); if (n >= text.length) d.finish(); }, OPT.text);
}
function advance() {
  if (!dlg) return;
  if (!dlg.full) return dlg.finish();
  if (dlg.i < dlg.lines.length - 1) { dlg.i++; Sound.play('talk'); return showLine(); }
  if (!dlg.choices) closeDialog();
}
function closeDialog() { clearInterval(dlg.timer); dlg = null; busy = false; $('dialog').classList.add('hidden'); }

let closable = true;
function modal(html, buttons = [], canClose = true) {
  busy = true; keys.clear(); closable = canClose;
  const box = $('modal-box'); box.innerHTML = html;
  const row = document.createElement('div'); row.className = 'footer';
  const answers = buttons.filter(b => b[2] === 'choice'), rest = buttons.filter(b => b[2] !== 'choice');
  if (answers.length) {
    const list = document.createElement('div'); list.className = 'answers';
    answers.forEach(([l, f]) => list.append(button(l, f))); box.append(list);
  }
  if (rest.length === 1 && rest[0][0] !== 'Later') rest[0] = [rest[0][0], rest[0][1], 'primary'];
  // The main action always sits last, on the right.
  rest.sort((a, b) => (a[2] === 'primary') - (b[2] === 'primary')).forEach(([l, f, c]) => row.append(button(l, f, c)));
  box.append(row); box.className = 'panel'; box.scrollTop = 0; $('modal').classList.remove('hidden', 'title');
  requestAnimationFrame(fitModal);
  document.body.classList.add('busy');
  return box;
}
// Shrink a menu's type a little until it fits, so scrolling is a last resort.
function fitModal() {
  const box = $('modal-box');
  box.style.fontSize = '';
  for (let k = .96; k >= .72 && box.scrollHeight > box.clientHeight; k -= .04) box.style.fontSize = k + 'em';
}
new MutationObserver(fitModal).observe(document.getElementById('modal-box'), { childList: true, subtree: true });
addEventListener('resize', () => requestAnimationFrame(fitModal));
function closeModal() { $('modal').classList.add('hidden'); busy = false; }

const HOT = ['pen', 'bottle', 'rod', 'swatter', 'seed', 'chai', 'insight', 'project'];
const NAMES = { pen: 'Pen Tool (prepare soil)', bottle: 'Water Bottle', rod: 'Insight Rod', swatter: 'Debugger', seed: 'Idea Seed', chai: 'Cutting Chai (drink or gift)', insight: 'User Insight (eat for energy or sell)', project: 'Shipped Project' };
function hud() {
  const bar = $('hotbar'); bar.innerHTML = '';
  HOT.forEach((n, i) => {
    const d = document.createElement('div'); d.className = 'slot' + (i === S.sel ? ' sel' : ''); d.title = NAMES[n];
    const img = new Image(); img.src = Art.icon(n).src; img.alt = NAMES[n];
    d.append(img); d.insertAdjacentHTML('beforeend', `<em>${i + 1}</em>${n in S.inv ? `<small>${S.inv[n]}</small>` : ''}`);
    d.onclick = () => select(i); bar.append(d);
  });
  shownGuide = ''; guideHud();
}
// The guide card and the flashing hotbar slot follow the current step.
function guideHud() {
  const step = curStep = Guide.step(), n = QUESTS.filter(q => (S.q[q.id] || 0) >= q.goal).length;
  [...$('hotbar').children].forEach((d, i) => d.classList.toggle('want', step.slot === i && S.sel !== i));
  const timer = Seasons.clock();
  const html = `${timer ? `<b class="countdown">⏱ ${Math.ceil(timer.left)}s left</b>` : ''}<span class="tag"><span>${SEASONS[S.season].name} guide</span><span>${n}/${QUESTS.length} quests</span></span><b>${step.title}</b><span class="how">${step.how}</span><div class="bar"><i style="width:${n / QUESTS.length * 100}%"></i></div>`;
  if (html !== shownGuide) $('tracker').innerHTML = shownGuide = html;
  tidyCard(step.title.replace(/\(.*\)/, ''));
}
// The card opens for each new step, then folds to its title so it covers less.
let cardStep = '', cardSince = 0, cardOpen = false;
function tidyCard(step) {
  const card = $('tracker');
  if (step !== cardStep) { cardStep = step; cardSince = performance.now(); cardOpen = false; }
  card.classList.toggle('mini', !cardOpen && performance.now() - cardSince > 7000);
  if (!running) return;
  const m = map(), box = card.getBoundingClientRect(), view = cv.getBoundingClientRect(), scale = view.width / VW;
  const camX = camera(m.w * T, VW, S.x + 8), camY = camera(m.h * T, VH, S.y + 12);
  const under = (x, y, w, h) => {
    const left = view.left + (x - camX) * scale, top = view.top + (y - camY) * scale;
    return left < box.right && left + w * scale > box.left && top < box.bottom && top + h * scale > box.top;
  };
  const hiding = under(S.x, S.y - 8, 16, 24) || m.npcs.some(n => { const [x, y] = Life.pos(n); return under(x, y - 14, 16, 30); })
    || m.objs.some(o => o.fw >= 3 && under(o.x * T, (o.y - 2) * T, o.fw * T, 3 * T));
  card.classList.toggle('see-through', hiding);
}
function select(i) { S.sel = i; hud(); toast(NAMES[HOT[i]]); }
function clockHud() {
  const h = Math.floor(S.time / 60) % 24, m = Math.floor(S.time % 60 / 10) * 10;
  const html = `<b>${dayLabel()}</b><br>${(h % 12) || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}<br>₹ ${S.coins}`;
  const key = html + S.energy;
  if (key === shownClock) return;
  shownClock = key;
  $('clock').innerHTML = html;
  $('energy').querySelector('i').style.height = S.energy + '%';
}
let shownClock = '', shownPrompt = null;
function progress(id, n = 1) {
  if (S.season === 'fall' && id === 'bugs') { S.fallBugs += n; return; }
  // fishing, bugs and deliveries also count towards the Summer goals
  if (S.season === 'summer') id = { fish: 's_fish', bugs: 's_bugs', ship: 's_grow' }[id] || id;
  const q = QUESTS.find(q => q.id === id), before = S.q[id] || 0;
  if (!q || before >= q.goal) return;
  S.q[id] = Math.min(q.goal, before + n);
  if (S.q[id] >= q.goal) { S.coins += 50; Sound.play('win'); toast(`Quest done: ${q.text} (+₹50)`); }
  hud();
}
function checkEnd() {
  if (S.ended || busy || !QUESTS.every(q => (S.q[q.id] || 0) >= q.goal)) return;
  S.ended = true; save(); Sound.play('win');
  const links = [['Visit UX//RAW', () => window.open(SITE, '_blank', 'noopener')], ['Say hello', mail], ['Keep playing', closeModal]];
  if (S.season === 'winter') return modal(`<h1>Thank you for playing</h1><p class="center">Four seasons: engineer, freelancer, team lead, and five launches.</p><p class="center">That is the story so far. The next chapter could be one with you.</p><p class="note center">UX//RAW · Nadir Shaikh, UI/UX and product designer, Mumbai</p>`, links);
  if (S.season === 'fall') return modal(`<h1>Fall Complete</h1><p>The studio is alive again. Your three designers can run a critique, shape navigation and finish a component, and engineering knows exactly what to build.</p><p><b>Next: Winter, the big launches.</b></p>`, [...links, ['Start Winter', startWinter, 'primary']]);
  if (S.season === 'spring') return modal(`<h1>Spring Complete</h1><p>You came in as an engineering student. You leave knowing how to listen, grow an idea and ship it.</p><p><b>Next: Summer, the freelance days.</b></p>`,
    [...links, ['Start Summer', startSummer, 'primary']]);
  modal(`<h1>Summer Complete</h1><p>Three clients, a stack of revisions and your first projects delivered on your own. You can run a job from first call to handoff.</p><p><b>Next: Fall, joining Werq Labs.</b></p>`, [...links, ['Start Fall', startFall, 'primary']]);
}

function journal(tab = 'Quests') {
  const done = q => (S.q[q.id] || 0) >= q.goal;
  const pages = {
    Quests: () => `<p><b>Next:</b> ${Guide.step().title}</p><div class="journal">${QUESTS.map(q => `<div class="${done(q) ? 'done' : ''}">${q.text} (${S.q[q.id] || 0}/${q.goal})</div>`).join('')}</div><p>Hidden design notes: ${Object.keys(S.notes).length}/${NOTES.length}<br>${World.journalLine()}</p>`,
    'Side quests': () => `<div class="journal">${Object.entries(SIDE).filter(([k]) => !BRIEFS[k].season || BRIEFS[k].season === S.season).map(([k, v]) => `<div class="${S.side[k] ? 'done' : ''}"><b>${BRIEFS[k].title}</b><br><small>${v}${S.side[k] ? '' : S.run[k] ? ` · ${gathered(k)}/3 found` : ' · not accepted'}</small></div>`).join('')}</div>`,
    Activities: Daily.page,
    Explore: Explore.page,
    Skillbook: () => `<div class="journal">${Object.entries(PEOPLE).filter(([id, p]) => p.local || p.season ? S.met[id] && (!p.season || p.season === S.season) : true).map(([k, p]) => S.met[k] ? `<div><b>${p.name}, ${p.skill}</b> ${'♥'.repeat(S.hearts[k] || 0)}${'♡'.repeat(5 - (S.hearts[k] || 0))}<br><small>${p.bio}</small></div>` : '<div>??? Not met yet</div>').join('')}</div>`,
  };
  modal(`<h2>${S.name}'s journal</h2><div class="row center tabrow" id="j-tabs"></div>${pages[tab]()}`,
    [['Valley map', worldMap], ['How to play', () => howTo(0, closeModal)], ['Contact', mail], ['Close', closeModal, 'primary']]);
  Object.keys(pages).forEach(name => $('j-tabs').append(button(name, () => journal(name), name === tab ? 'on' : '')));
}
function mail() {
  modal(`<h2>Mailbox</h2><p>Letters reach the real designer behind this valley.</p><p><a class="btn" href="mailto:${CONTACT.email}">Email: ${CONTACT.email}</a></p><p><a class="btn" href="${CONTACT.linkedin}" target="_blank" rel="noopener">LinkedIn</a> <a class="btn" href="${SITE}/work/" target="_blank" rel="noopener">All case studies</a></p>`, [['Close', closeModal]]);
}

// ---------- villagers, shop, side quests ----------
const SKILLS = ['meera', 'riya', 'dev', 'asha', 'kabir'];
function talk(id) {
  const p = PEOPLE[id], first = !S.met[id];
  if (first) {
    S.met[id] = true; if (SKILLS.includes(id)) progress('friends');
    if (p.season === 'fall' && p.quest !== 'handoff') progress('f_team');
    if (id === 'meera') progress('meet');
    hud(); Sound.play('pick');
  }
  if (HOT[S.sel] === 'chai' && S.inv.chai > 0 && S.gifted[id] !== S.day) {
    S.inv.chai--; S.gifted[id] = S.day; heart(id, 2); if (S.season === 'winter' && !S.thanked[id]) { S.thanked[id] = true; progress('w_thanks'); } FX.text(S.x + 8, S.y - 12, '♥♥', '#ff7aa8'); hud(); Sound.play('win');
    return say(id, ['Cutting chai, for me? You know the way to a heart. ♥♥']);
  }
  if (S.talked[id] !== S.day) { S.talked[id] = S.day; heart(id, 1); FX.text(S.x + 8, S.y - 12, '+♥', '#ff7aa8'); }
  const n = S.day % p.lines.length;
  const lines = first ? [`Hi ${S.name}! I'm ${p.name}. ${p.bio}`, p.lines[0]] : [p.lines[n]];
  const choices = [];
  if (p.quest && !S.side[p.quest]) choices.push([!S.run[p.quest] ? 'Quest' : S.run[p.quest].every(Boolean) ? 'Hand in' : 'About the quest', () => startQuest(p.quest)]);
  if (p.shop) choices.push(['Shop', shop]);
  if (VENDORS.includes(id)) choices.push(['Snack ₹15', () => buySnack(id)]);
  if (id === 'raju' && S.season === 'summer' && (S.q.s_rush || 0) < 5 && !Seasons.rushSpot()) choices.push(['Chai rush', Seasons.startRush]);
  choices.push(...Explore.choices(id));
  say(id, lines, choices.length ? [...choices, ['Bye', null]] : null);
}
const heart = (id, n) => S.hearts[id] = Math.min(5, (S.hearts[id] || 0) + n);
function shop() {
  if (!S.inv.seed && S.coins < 20 && !Object.values(S.plots).some(p => p.stage !== null)) { S.inv.seed++; hud(); toast('Raju Kaka slips you a free seed.'); }
  const buy = (item, cost) => () => { if (S.coins < cost) { Sound.play('bad'); return toast('Not enough coins'); } S.coins -= cost; S.inv[item]++; Sound.play('pick'); hud(); shop(); };
  modal(`<h2>Raju Kaka's Stall</h2><p>You have ₹ ${S.coins}. Seeds: ${S.inv.seed} · Chai: ${S.inv.chai}</p>`, [['Idea Seed ₹20', buy('seed', 20), 'choice'], ['Cutting Chai ₹10', buy('chai', 10), 'choice'], ['Done', closeModal]]);
}
// ---------- days ----------
const dayLabel = () => `${SEASONS[S.season].name} - Day ${S.day}`;
function askSleep() { say(null, ['Call it a day?'], [['Sleep', () => Bedtime.start(false)], ['Not yet', null]]); }
function sleep(fainted) {
  let grew = 0;
  Object.values(S.plots).forEach(p => { if (p.wet && p.stage !== null && p.stage < 4) { p.stage++; grew++; } p.wet = false; });
  const earned = S.box; S.coins += earned; S.box = 0;
  const lost = fainted ? Math.min(S.coins, 30) : 0; S.coins -= lost;
  S.day++; S.time = 360; S.energy = fainted ? 60 : 100; fishing = null;
  enter('room', 3, 5); hud(); save();
  modal(`<h2>${fainted ? 'You burnt out…' : 'Good morning'}</h2><p>${fainted ? `Rest matters. Chai and medicine cost ₹${lost}.` : 'You slept well.'}</p><p>Ideas that grew: ${grew}<br>Deliveries paid: ₹ ${earned}</p>`, [[`Start ${dayLabel()}`, () => { closeModal(); FX.fadeIn(); }, 'primary']], false);
}
function useBox() {
  const item = HOT[S.sel] === 'insight' && S.inv.insight ? 'insight' : S.inv.project ? 'project' : S.inv.insight ? 'insight' : null;
  if (!item) return toast('Nothing to deliver yet. Grow a project or catch an insight.');
  S.inv[item]--; S.box += item === 'project' ? 150 : 35; Sound.play('pick'); FX.text(11 * T + 8, 9 * T, '+₹' + (item === 'project' ? 150 : 35), '#ffd23f');
  if (item === 'project') progress('ship');
  hud(); toast(`${NAMES[item].split(' (')[0]} boxed. Paid tonight.`); checkEnd();
}

// ---------- actions ----------
// A frog lives on the creek bank in Spring.
const FROG = { x: 11, y: 10 };
const frogHere = () => S.map === 'creek' && S.season === 'spring';
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const here = () => [Math.floor((S.x + 8) / T), Math.floor((S.y + 12) / T)];
const front = () => { const [x, y] = here(), [dx, dy] = DIRS[S.dir]; return [x + dx, y + dy]; };
function target() {
  const [fx, fy] = front(), [px, py] = here(), m = map();
  const special = Ride.target() || Horse.target() || Seasons.target() || Castle.target() || HomeFrog.target() || Explore.target(); if (special) return special;
  const found = pickups().find(p => Math.hypot(p.x * T - S.x, p.y * T - 4 - S.y) < 22);
  if (found) return { label: 'Pick up ' + BRIEFS[found.id].thing, run: () => gather(found.id, found.i) };
  const npc = m.npcs.filter(awake).find(n => { const [nx, ny] = Life.pos(n), ax = nx - S.x, ay = ny - S.y; return Math.hypot(ax, ay) < 26 && ax * DIRS[S.dir][0] + ay * DIRS[S.dir][1] > 6; });
  if (npc) return { label: 'Talk to ' + PEOPLE[npc.id].name, run: () => talk(npc.id) };
  const o = m.objs.find(o => o.use && [[fx, fy], [px, py]].some(([x, y]) => x >= o.x && x < o.x + o.fw && y > o.y - o.fh && y <= o.y));
  if (o) return { label: o.label, run: o.use };
  if (frogHere() && Math.hypot(FROG.x * T - S.x, FROG.y * T - 4 - S.y) < 22) return { label: 'Greet the frog', run: () => { Sound.play('talk'); FX.text(FROG.x * T + 8, FROG.y * T - 6, 'RIBBIT!', '#a4e86a'); say(null, ['Ribbit. The frog watched forty people squint at the same sign today.', 'It suggests, quietly, that you go and observe them too.']); } };
  return null;
}
function spend(n) {
  S.energy = Math.max(0, S.energy - n);
  if (S.energy <= 0) { Bedtime.start(true); return false; }
  return true;
}
function act() {
  if (!running) return;
  if (Bedtime.active()) return Bedtime.skip();
  if (dlg) return advance();
  if (busy || fishing) return;
  const t = target(); if (t) return t.run();
  const item = HOT[S.sel], [fx, fy] = front(), m = map(), k = fx + ',' + fy, plot = S.plots[k];
  const soil = S.map === 'home' && m.t[fy]?.[fx] === 'soil';
  if (soil && plot && plot.stage === 4) {
    delete S.plots[k]; S.inv.project++; FX.burst(fx * T + 8, fy * T + 6, '#ffd23f', 24); Sound.play('win'); hud();
    const [name, slug, text] = FUTURE[S.delivered++ % FUTURE.length]; save();
    return modal(`<h2>Harvest! A glimpse of the future: ${name}</h2><p>${text}</p><p><a class="btn" href="${SITE}/work/${slug}/" target="_blank" rel="noopener">Read the case study</a></p>`, [['Back to the plot', closeModal]]);
  }
  if (item === 'swatter') {
    if (!spend(1)) return;
    swing = .25; tool = 'swatter'; Sound.play('hit');
    const [dx, dy] = DIRS[S.dir];
    bugs.forEach(b => { if (Math.hypot(b.x - (S.x + dx * 14), b.y - (S.y + 4 + dy * 14)) < 20) { b.hp--; shake = .12; FX.burst(b.x + 8, b.y + 8, '#ee6a98', 8); const px = b.x + dx * 14, py = b.y + dy * 14; if (!map().solid.has(Math.floor((px + 8) / T) + ',' + Math.floor((py + 10) / T))) { b.x = px; b.y = py; } b.wait = .4; } });
    const dead = bugs.filter(b => b.hp <= 0).length;
    if (dead) { bugs = bugs.filter(b => b.hp > 0); S.coins += dead * 15; progress('bugs', dead); FX.text(S.x + 8, S.y - 8, '+₹' + dead * 15, '#ffd23f'); toast('Bug squashed! +₹15'); checkEnd(); }
    return;
  }
  if (item === 'rod') {
    if (m.t[fy]?.[fx] !== 'water') return toast('Face the water at Thane Creek to cast.');
    if (!spend(5)) return;
    keys.clear(); Sound.play('water');
    fishing = { wait: 1 + Math.random() * 2, bar: 30, vel: 0, fish: 50, goal: 50, prog: 35, t: 0 };
    return toast('Line cast… hold USE to lift the green bar when it bites.');
  }
  if (item === 'pen' && S.map === 'home' && m.t[fy]?.[fx] === 'soil' && !plot) {
    if (!spend(2)) return;
    S.plots[k] = { stage: null, wet: false }; swing = .25; tool = 'pen'; FX.burst(fx * T + 8, fy * T + 10, '#c49555'); Sound.play('dig'); return save();
  }
  if (item === 'seed' && soil) {
    if (!plot) return toast('Prepare this soil with the Pen Tool first.');
    if (plot.stage !== null) return toast('An idea is already planted here.');
    if (!S.inv.seed) return toast('Out of seeds. Visit Raju Kaka.');
    S.inv.seed--; plot.stage = 0; FX.burst(fx * T + 8, fy * T + 8, '#ffe9a8', 6); Sound.play('pick'); hud(); return save();
  }
  if (item === 'bottle' && soil && plot) {
    if (plot.wet) return toast('Already watered today.');
    if (!spend(2)) return;
    plot.wet = true; swing = .25; tool = 'bottle'; FX.burst(fx * T + 8, fy * T + 6, '#8fd3ff', 14); Sound.play('water');
    if (plot.stage !== null && !plot.counted) { plot.counted = true; progress('plant'); checkEnd(); }
    return save();
  }
  if ((item === 'chai' || item === 'insight') && S.inv[item] > 0) {
    if (S.energy >= 100) return toast('Energy is already full.');
    S.inv[item]--; S.energy = Math.min(100, S.energy + (item === 'chai' ? 25 : 20)); Sound.play('pick'); return hud();
  }
}

// ---------- update ----------
function blocked(x, y) {
  if (Ride.active()) return Ride.blocked(x, y);
  const m = map();
  return [[x + 4, y + 10], [x + 11, y + 10], [x + 4, y + 15], [x + 11, y + 15]].some(([px, py]) => {
    const i = Math.floor(px / T), j = Math.floor(py / T);
    return i < 0 || j < 0 || i >= m.w || j >= m.h || m.solid.has(i + ',' + j) || m.npcs.some(n => { if (!awake(n)) return false; const [nx, ny] = Life.pos(n), touching = (px, py) => Math.abs(nx - px) < 10 && Math.abs(ny - py) < 7; return touching(x, y) && !touching(S.x, S.y); });
  });
}
const down = (...k) => k.some(x => keys.has(x));
// A mount is wider than a person: after a road, shuffle to the nearest spot it fits.
function makeRoom() {
  const m = map(), road = (x, y) => m.exits.some(e => { const i = Math.floor((x + 8) / T), j = Math.floor((y + 12) / T); return i >= e.x && i < e.x + e.w && j >= e.y && j < e.y + e.h; });
  for (let r = 0; r <= 240; r += 4) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const x = S.x + dx * r, y = S.y + dy * r;
    if (!blocked(x, y) && !onVillager(x, y) && !(r && road(x, y))) { S.x = x; S.y = y; return; }
  }
}
const onVillager = (x, y) => map().npcs.some(n => { if (!awake(n)) return false; const [nx, ny] = Life.pos(n); return Math.abs(nx - x) < 10 && Math.abs(ny - y) < 7; });
// is any villager standing on this tile? nothing may be parked there
const villagerOn = (i, j) => map().npcs.some(n => { if (!awake(n)) return false; const [nx, ny] = Life.pos(n); return nx + 13 > i * T && nx + 3 < (i + 1) * T && ny + 16 > j * T && ny + 9 < (j + 1) * T; });
// can you actually get away from where you stand, or are you boxed in?
function hasWayOut() {
  const m = map(), seen = new Set(), queue = [[Math.floor((S.x + 8) / T), Math.floor((S.y + 12) / T)]];
  while (queue.length && seen.size < 24) {
    const [x, y] = queue.shift(), key = x + ',' + y;
    if (seen.has(key) || x < 0 || y < 0 || x >= m.w || y >= m.h || m.solid.has(key) || (seen.size && villagerOn(x, y))) continue;
    seen.add(key); queue.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return seen.size >= 24;
}
function update(dt) {
  if (busy) return;
  checkEnd(); if (busy) return;
  S.time += dt * OPT.pace;
  if (S.time >= 1440) return Bedtime.start(true);
  shake = Math.max(0, shake - dt); swing = Math.max(0, swing - dt); hurt = Math.max(0, hurt - dt);
  if (fishing) return updateFishing(dt);
  Seasons.update(dt); World.update(); Life.update(dt); if (busy) return;
  if (blocked(S.x, S.y)) makeRoom();
  let dx = (down('arrowright', 'd') ? 1 : 0) - (down('arrowleft', 'a') ? 1 : 0), dy = (down('arrowdown', 's') ? 1 : 0) - (down('arrowup', 'w') ? 1 : 0);
  if (dx || dy) {
    S.dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
    const run = Ride.active() || Horse.active() ? 2.1 : down('shift') ? 1.5 : 1, sp = 72 * run * dt / Math.hypot(dx, dy);
    // Clipping a corner slides you around it instead of stopping you dead.
    if (!blocked(S.x + dx * sp, S.y)) S.x += dx * sp;
    else if (!dy) { const up = !blocked(S.x + dx * sp, S.y - 6), low = !blocked(S.x + dx * sp, S.y + 6); if (up !== low && !blocked(S.x, S.y + (up ? -sp : sp))) S.y += up ? -sp : sp; }
    if (!blocked(S.x, S.y + dy * sp)) S.y += dy * sp;
    else if (!dx) { const left = !blocked(S.x - 6, S.y + dy * sp), right = !blocked(S.x + 6, S.y + dy * sp); if (left !== right && !blocked(S.x + (left ? -sp : sp), S.y)) S.x += left ? -sp : sp; }
    S.travel = (S.travel || 0) + dt; if (S.travel > .6) S.walked = true;
    const before = walk | 0; walk += dt * 7 * run; if ((walk | 0) !== before && (walk | 0) % 2 && !Ride.active()) { Sound.play('step'); Seasons.step(); }
  } else walk = 0;
  const [tx, ty] = here();
  NOTES.forEach(([m, x, y, text], i) => {
    if (m !== S.map || S.notes[i] || Math.hypot(x * T - S.x, y * T - 4 - S.y) > 12) return;
    S.notes[i] = true; S.coins += 25; Sound.play('win'); FX.burst(x * T + 8, y * T + 8, '#ffe14d', 20);
    const all = Object.keys(S.notes).length === NOTES.length;
    if (all) { S.coins += 150; S.inv.seed += 3; }
    save(); hud(); say(null, [`Design note ${Object.keys(S.notes).length}/${NOTES.length}: "${text}" (+₹25)`, ...(all ? ['You found every note! +₹150 and three idea seeds.'] : [])]);
  });
  if (busy) return;
  // a mount's nose reaches a road before its middle does
  const nose = Ride.active() || Horse.active() ? 1 : 0;
  const ex = Math.floor((S.x + 8 + dx * 12 * nose) / T), ey = Math.floor((S.y + 12 + dy * 4 * nose) / T);
  const e = map().exits.find(e => ex >= e.x && ex < e.x + e.w && ey >= e.y && ey < e.y + e.h);
  const riding = Ride.active() || Horse.active();
  if (e && riding && (indoor(e.to) || e.to === 'cave')) {   // no riding indoors
    S.x -= dx * 6; S.y -= dy * 6; toast(Ride.active() ? 'Park the auto before going in.' : 'Get down from the horse before going in.');
  } else if (e) { enter(e.to, e.tx, e.ty); if (riding) makeRoom(); return; }
  Ride.update(dt, !!(dx || dy)); Horse.update(dt, !!(dx || dy)); Daily.update(dt); Corners.update(); Explore.update(); if (busy) return;
  for (const b of bugs) {
    b.wait -= dt; if (b.wait > .0 && hurt > 0) continue;
    const d = Math.hypot(S.x - b.x, S.y - b.y);
    if (b.wait <= 0) { b.wait = .6; const chase = d < 70; const a = chase ? Math.atan2(S.y - b.y, S.x - b.x) : Math.random() * 7; b.vx = Math.cos(a) * (chase ? 30 : 16); b.vy = Math.sin(a) * (chase ? 30 : 16); }
    const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
    if (!map().solid.has(Math.floor((nx + 8) / T) + ',' + Math.floor((ny + 10) / T))) { b.x = nx; b.y = ny; }
    if (d < 11 && hurt <= 0) { hurt = 1; shake = .25; Sound.play('bad'); if (!spend(8)) return; }
  }
}
function updateFishing(dt) {
  const f = fishing;
  if (f.wait > 0) { f.wait -= dt; if (f.wait <= 0) Sound.play('pick'); return; }
  f.t -= dt; if (f.t <= 0) { f.t = .4 + Math.random() * .8; f.goal = Math.random() * 90; }
  f.fish += (f.goal - f.fish) * dt * 2;
  f.vel += (down('e', ' ') ? 220 : -180) * dt; f.vel *= .96;
  f.bar += f.vel * dt;
  if (f.bar < 0) { f.bar = 0; f.vel = 0; } if (f.bar > 70) { f.bar = 70; f.vel = 0; }
  f.prog += (f.fish + 5 > f.bar && f.fish + 5 < f.bar + 30 ? 28 : -14) * dt;
  if (f.prog >= 100) {
    fishing = null; keys.clear(); S.inv.insight++; Sound.play('win'); progress('fish');
    const notes = ['"I never find the save button."', '"I only use it on my commute."', '"Too many forms ask the same thing."', '"I need bigger text at night."'];
    toast('Insight caught: ' + notes[Math.random() * notes.length | 0]); hud(); save(); checkEnd();
  } else if (f.prog <= 0) { fishing = null; keys.clear(); Sound.play('bad'); toast('The insight slipped away.'); }
}

// ---------- draw ----------
const camera = (size, view, p) => size < view ? (size - view) / 2 : Math.max(0, Math.min(size - view, p - view / 2));
// Ground, flowers and the landscape beyond the edges never change, so each map
// is painted once into a layer and copied every frame.
const layers = {};
function ground() {
  const name = S.map, size = VW + 'x' + VH + S.season, m = map();
  if (layers[name]?.size === size) return layers[name];
  const mx = Math.max(1, Math.ceil((VW - m.w * T) / 2 / T) + 1), my = Math.max(1, Math.ceil((VH - m.h * T) / 2 / T) + 1);
  const canvas = document.createElement('canvas'); canvas.width = (m.w + mx * 2) * T; canvas.height = (m.h + my * 2) * T;
  const c = canvas.getContext('2d'), trees = [];
  c.translate(mx * T, my * T);
  for (let y = -my; y < m.h + my; y++) for (let x = -mx; x < m.w + mx; x++) {
    const inside = x >= 0 && y >= 0 && x < m.w && y < m.h;
    if (!inside && indoor(name)) continue;
    const t = !inside && name === 'cave' ? 'rock' : inPond(m, x, y) ? 'grass' : m.t[Math.max(0, Math.min(m.h - 1, y))][Math.max(0, Math.min(m.w - 1, x))];
    if (name === 'home' && inside && t === 'soil') { c.drawImage(Art.tile('path'), x * T, y * T); c.fillStyle = '#9a623866'; c.fillRect(x * T + 1, y * T + 1, 14, 14); continue; }
    c.drawImage(Art.tile(t), x * T, y * T);
    if (!inside && t.startsWith('grass') && !(x & 1) && !(y & 1) && Math.abs(x * 7 + y * 13) % 5 < 3) trees.push([x, y]);
  }
  if (!indoor(name) && name !== 'cave') { lushGrass(c, canvas, m, mx, my); Terrain.paths(c, canvas, m, mx, my); undergrowth(c, m); }
  paintInterior(c, m, name);
  (m.rugs || []).forEach(([x, y, w, h, base, trim]) => { c.fillStyle = base; c.fillRect(x * T, y * T, w * T, h * T); c.fillStyle = trim; c.fillRect(x * T + 2, y * T + 2, w * T - 4, h * T - 4); c.fillStyle = base; c.fillRect(x * T + 4, y * T + 4, w * T - 8, h * T - 8); });
  trees.forEach(([x, y]) => c.drawImage(Art.prop(['tree', 'pine', 'blossom'][Math.abs(x * 3 + y) % 3]), x * T, y * T - 28));
  (S.season === 'winter' ? [] : m.decor || []).forEach(d => c.drawImage(FX.flower(d.c), d.x * T, d.y * T));
  if (S.season === 'winter' && !indoor(name) && name !== 'cave') snow(c, canvas);
  const tint = { summer: '#fff0b4', fall: '#ffc27a' }[S.season];
  if (tint && !indoor(name) && name !== 'cave') {
    c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(-mx * T, -my * T, canvas.width, canvas.height);
    c.globalCompositeOperation = 'source-over';
  }
  // water goes on after snow and warm tints, so it keeps its own colour
  if (!indoor(name) && name !== 'cave') Terrain.water(c, canvas, m, mx, my);
  if (!indoor(name) && name !== 'cave') Seasons.bake(c, name);
  paintPonds(c, m);
  Shore.paint(c, m);
  if (name === 'town') c.drawImage(Art.prop('cavedoor'), (TX(16) - 1) * T, -22);
  return (layers[name] = { canvas, size, x: -mx * T, y: -my * T });
}
// Turn every grassy pixel of a baked layer into snow. Runs once per map.
function snow(c, canvas) {
  const data = c.getImageData(0, 0, canvas.width, canvas.height), d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    if (b > 150 && b > r * 1.7 && g > r * 1.3) { [d[i], d[i + 1], d[i + 2]] = b > 215 ? [214, 240, 255] : [158, 204, 236]; continue; }
    if (g <= r * 1.1 || g <= b) continue;
    const light = g > 170 ? [236, 244, 252] : g > 130 ? [208, 224, 242] : [168, 190, 220];
    [d[i], d[i + 1], d[i + 2]] = light;
  }
  c.putImageData(data, 0, 0);
}
// Cave darkness: one oversized vignette that follows the player.
let vignette;
function darkness(x, y) {
  const w = VW * 2, h = VH * 2;
  if (!vignette || vignette.width !== w || vignette.height !== h) {
    vignette = document.createElement('canvas'); vignette.width = w; vignette.height = h;
    const c = vignette.getContext('2d'), g = c.createRadialGradient(VW, VH, 40, VW, VH, 190);
    g.addColorStop(0, 'rgba(10,6,18,0)'); g.addColorStop(1, 'rgba(10,6,18,.78)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  }
  cx.drawImage(vignette, Math.round(x - VW), Math.round(y - VH));
}
// Signs at the edges say where each path leads.
const PLACE = { college: 'University', studio: 'Studio', room: 'Home', home: 'Home Plot', town: 'Chai Market', creek: 'Thane Creek', cave: 'Bug Cave' };
function exitLabels(m) {
  m.exits.forEach(e => {
    const x = (e.x + e.w / 2) * T, y = (e.y + e.h / 2) * T;
    if (indoor(S.map) || indoor(e.to) || Math.hypot(x - S.x, y - S.y) > 88) return;
    const half = PixelText.smallWidth(PLACE[e.to]) / 2 + 4;
    PixelText.plaque(cx, PLACE[e.to], Math.max(half, Math.min(m.w * T - half, x)), Math.max(14, Math.min(m.h * T - 12, y - 18)));
  });
}
function draw() {
  const m = map(), mw = m.w * T, mh = m.h * T;
  let camX = Math.round(camera(mw, VW, S.x + 8)), camY = Math.round(camera(mh, VH, S.y + 12));
  if (shake > 0) { camX += Math.round(Math.random() * 4 - 2); camY += Math.round(Math.random() * 4 - 2); }
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; cx.fillStyle = '#120c18'; cx.fillRect(0, 0, VW, VH);
  cx.save(); cx.translate(-camX, -camY);
  const layer = ground();
  cx.drawImage(layer.canvas, layer.x, layer.y);
  // only what is near the screen gets drawn
  const seen = (x, y) => x > camX - 100 && x < camX + VW + 40 && y > camY - 20 && y < camY + VH + 120;
  if (S.map === 'home') for (const key in S.plots) {
    const p = S.plots[key], [x, y] = key.split(',').map(Number);
    cx.drawImage(Art.tile(p.wet ? 'wet' : 'soil'), x * T, y * T);
    if (p.stage !== null) { const crop = Art.crop(p.stage); cx.drawImage(crop, x * T + 8 - (crop.width >> 1), y * T + 15 - crop.height); }
  }
  waterLife(camX, camY);
  const list = m.objs.filter(o => seen(o.x * T, (o.y + 1) * T)).map(o => { const img = o.img(); const x = o.x * T + (o.fw * T - img.width) / 2 + (o.jx || o.img.drift || 0), y = (o.y + 1) * T - img.height + (o.jy || 0); return { z: (o.y + 1) * T, f: () => img.height >= 40 && (o.wood || Craft.isTree(img)) ? drawSwaying(img, Math.round(x), y, o.x * .8 + o.y) : cx.drawImage(img, x, y) }; });
  const shadow = (x, y) => { cx.fillStyle = '#1a0c1452'; cx.fillRect(x + 3, y + 15, 10, 3); cx.fillRect(x + 1, y + 16, 14, 1); cx.fillRect(x + 5, y + 14, 6, 5); };
  m.npcs.filter(n => awake(n) && seen(n.x * T, n.y * T)).forEach(n => list.push({ z: Life.pos(n)[1] + 15, f: () => {
    const [nx, ny] = Life.pos(n).map(Math.round);
    shadow(nx, ny);
    cx.drawImage(Art.person(n.id, PEOPLE[n.id].look, running ? n.dir || 'down' : 'down', last / (n.walking ? 110 : 280) + n.x, n.walking), nx - 8, ny - 9 - Life.lift(n));
    Life.props(n, nx, ny);
    const quest = PEOPLE[n.id].quest;
    if (quest && !S.side[quest]) {
      const bx = nx + 3, by = ny - 17 + Math.round(Math.sin(last / 220 + n.x) * 1.5);
      cx.fillStyle = '#2a1a24'; cx.fillRect(bx, by, 11, 11); cx.fillStyle = '#7b61ff'; cx.fillRect(bx + 1, by + 1, 9, 9);
      cx.fillStyle = '#fff'; cx.fillRect(bx + 3, by + 3, 5, 2); cx.fillRect(bx + 6, by + 4, 2, 2); cx.fillRect(bx + 4, by + 5, 2, 2); cx.fillRect(bx + 4, by + 8, 2, 1);
    } else if (SKILLS.includes(n.id) && S.talked[n.id] !== S.day) { cx.fillStyle = '#2a1a24'; cx.fillRect(nx + 6, ny - 14, 5, 9); cx.fillStyle = '#ffd23f'; cx.fillRect(nx + 7, ny - 13, 3, 4); cx.fillRect(nx + 7, ny - 8, 3, 2); }
    Life.speech(n, nx, ny);
  } }));
  if (frogHere()) list.push({ z: FROG.y * T + 12, f: () => {
    // mostly sits, croaks now and then, and takes a little hop
    const t = last % 5200, hop = t > 4700, croak = t > 2000 && t < 3000 && (last / 180 & 1);
    const lift = hop ? Math.round(Math.sin((t - 4700) / 500 * Math.PI) * 6) : 0;
    cx.fillStyle = '#00000030'; cx.fillRect(FROG.x * T + 3, FROG.y * T + 13, 10, 2);
    cx.drawImage(Art.frog(hop ? 2 : croak ? 1 : 0), FROG.x * T, FROG.y * T - lift);
  } });
  bugs.forEach(b => list.push({ z: b.y + 15, f: () => cx.drawImage(Art.bug(last / 200 & 1), Math.round(b.x), Math.round(b.y)) }));
  if (running) list.push({ z: S.y + 16, f: () => {
    if (Bedtime.active()) return;
    if (Ride.active()) return Ride.draw();
    if (Horse.active()) return Horse.draw();
    const x = Math.round(S.x), y = Math.round(S.y);
    shadow(x, y);
    if (hurt <= 0 || (last / 80 & 1)) cx.drawImage(Art.person('you', S.look, S.dir, walk ? walk * 1.4 : last / 280, walk > 0), x - 8, y - 9);
    if (swing > 0) { const [dx, dy] = DIRS[S.dir]; cx.drawImage(Art.icon(tool), x + dx * 13, y + dy * 13 - Math.round(swing * 20)); }
  } });
  NOTES.forEach(([name, x, y], i) => { if (name === S.map && !S.notes[i]) list.push({ z: y * T + 8, f: () => cx.drawImage(Art.prop('note'), x * T, y * T - 2 + Math.round(Math.sin(last / 250 + i) * 2)) }); });
  Seasons.actors(list); World.actors(list); beachSigns(list); quayLife(list); diners(list); garlandPosts(list); Juhu.surf(list); Juhu.actors(list); BeachDay.actors(list); Castle.actors(list); Ride.actors(list); if (S.map === 'home') farmSigns(list); Daily.actors(list); Corners.actors(list); Explore.actors(list); Bedtime.actors(list); if (running) Life.actors(list);
  pickups().forEach(p => list.push({ z: p.y * T + 8, f: () => {
    // hidden things only glint when you are close
    if (MODES[p.id] === 'hidden' && Math.hypot(p.x * T - S.x, p.y * T - S.y) > 52) return;
    const bob = Math.round(Math.sin(last / 220 + p.x) * 2);
    cx.drawImage(Art.prop(BRIEFS[p.id].icon), p.x * T, p.y * T - 4 + bob);
    cx.fillStyle = '#fff';
    const k = (last / 260 + p.i | 0) % 4, sx = p.x * T + [1, 13, 11, 3][k], sy = p.y * T + [0, 2, 10, 9][k] + bob - 4;
    cx.fillRect(sx - 1, sy, 3, 1); cx.fillRect(sx, sy - 1, 1, 3);
  } }));
  // Raju's new sign hangs over the stall once you have designed it.
  if (S.map === 'town') list.push({ z: (TY(16) + 1) * T + 1, f: () => Chat.sign(cx, S.side.sign ? 'CHAI ₹10' : 'CHAI', TX(21) * T + 24, TY(16) * T + 2) });
  if (S.map === 'town' && S.season === 'winter') drawLanterns(list);
  if (S.map === 'town' && S.season === 'summer') list.push({ z: 10 * T + 1, f: () => Chat.sign(cx, 'JOBS', TX(19) * T + 8, 136) });
  if (S.map === 'town') {
    list.push({ z: 8 * T + 1, f: () => Chat.sign(cx, 'UNIVERSITY', (TX(4) + 3) * T, 96) });
    list.push({ z: 8 * T + 1, f: () => Chat.sign(cx, 'STUDIO', TX(24) * T + 40, 95) });
  }
  list.sort((a, b) => a.z - b.z).forEach(i => i.f());
  const t = running && !busy && !fishing && target();
  if (S.map === 'home') { const [fx, fy] = front(); if (m.t[fy]?.[fx] === 'soil') { cx.strokeStyle = '#fff'; cx.strokeRect(fx * T + .5, fy * T + .5, 15, 15); } }
  if (fishing) {
    const [dx, dy] = DIRS[S.dir], bx = S.x + 8 + dx * 22, by = S.y + 10 + dy * 22 + Math.sin(last / 200) * 1.5;
    cx.strokeStyle = '#eee'; cx.beginPath(); cx.moveTo(S.x + 8, S.y + 4); cx.lineTo(bx, by); cx.stroke();
    cx.fillStyle = '#d9483b'; cx.fillRect(bx - 2, by - 2, 4, 4);
    if (fishing.wait <= 0) { cx.fillStyle = '#ffd23f'; cx.fillRect(S.x + 7, S.y - 22, 3, 7); cx.fillRect(S.x + 7, S.y - 13, 3, 3); }
  }
  if (running) exitLabels(m);
  Chat.flush(cx);
  FX.world(cx);
  cx.restore();
  // time of day light
  const night = Math.max(0, Math.min(1, (S.time - 1020) / 240));
  if (!indoor(S.map) && S.map !== 'cave') { cx.fillStyle = `rgba(25,20,80,${night * .55})`; cx.fillRect(0, 0, VW, VH); }
  if (S.map !== 'cave' && !indoor(S.map) && !lite()) Seasons.weather(night);
  if (S.map === 'cave') darkness(S.x + 8 - camX, S.y + 8 - camY);
  FX.lights(cx, camX, camY, indoor(S.map) || S.map === 'cave' ? 0 : night);
  deckLights(camX, camY);
  Juhu.sky(camX, camY);
  BeachDay.sky(camX, camY);
  Bedtime.overlay(camX, camY);
  if (running && !busy && !fishing && OPT.arrow) FX.guide(cx, camX, camY, last);
  if (fishing && fishing.wait <= 0) {
    const f = fishing, x = Math.round(VW / 2 + 40), y = Math.round(VH / 2 - 60);
    cx.fillStyle = '#4a2512'; cx.fillRect(x - 3, y - 3, 30, 106);
    cx.fillStyle = '#7cc4ee'; cx.fillRect(x, y, 16, 100);
    cx.fillStyle = '#5fd35a'; cx.fillRect(x, y + 100 - f.bar - 30, 16, 30);
    cx.drawImage(Art.icon('insight'), x, y + 100 - f.fish - 13);
    cx.fillStyle = '#ffd23f'; cx.fillRect(x + 19, y + 100 - f.prog, 5, f.prog);
  }
  FX.overlay(cx);
  const label = t ? t.label : '';
  if (label !== shownPrompt) {
    shownPrompt = label;
    const pr = $('prompt'); pr.classList.toggle('hidden', !label); pr.textContent = 'E · ' + label;
    $('act').textContent = label ? label.split(' ')[0].toUpperCase() : 'USE';
  }
}
// Slow pan across the market behind the title and character screens.
function attract(now) {
  if (running) return;
  requestAnimationFrame(attract);
  if (now - last < 32) return; // the backdrop only needs half the frames
  last = now;
  S.map = 'town'; S.x = 17 * T + Math.sin(now / 6000) * 8 * T; S.y = 10 * T; S.time = 600;
  draw();
}
let frameAverage = 16, previous = 0, hudAt = 0;
function loop(now) {
  requestAnimationFrame(loop);
  // Watch the display's real pace; a struggling device drops the extra effects.
  if (previous && now - previous < 200) frameAverage += (now - previous - frameAverage) * .02;
  previous = now;
  if (!busy && frameAverage > 26) slowDevice = true;
  // 60 fps at most, and far fewer while a menu covers the world.
  if (now - last < (busy ? 60 : 15)) return;
  document.body.classList.toggle('busy', busy);
  let dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  FX.update(dt);
  // small steps keep movement and collisions correct on slow machines
  for (; dt > .001; dt -= .034) update(Math.min(dt, .034));
  draw(); clockHud();
  if (now - hudAt > 140) { hudAt = now; guideHud(); }
}

// ---------- save, title, input ----------
function save() { if (running) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
const loadSave = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
function begin(intro) {
  closeModal(); applySeason(); running = true; $('hud').classList.remove('hidden'); $('touch').classList.toggle('hidden', !TOUCH);
  if (intro) { S.time = 360; enter('room', 6, 6); }
  else if (S.map === 'creek' && blocked(S.x, S.y)) enter('creek', CX(14), 1);
  else if (S.map === 'town' && blocked(S.x, S.y)) enter('town', TX(16), TY(11));
  else if ((S.map === 'home' || S.map === 'studio') && blocked(S.x, S.y)) enter(S.map, S.map === 'home' ? 7 : 8, S.map === 'home' ? 8 : 10);
  FX.fadeIn(); hud(); Sound.start(); last = performance.now(); requestAnimationFrame(loop);
  if (intro) say(null, [`Welcome, ${S.name}.`, 'Mumbai. A computer engineering degree is nearly done.', 'You can make software work. But you keep asking: why is it so hard to use?', 'Spring begins. Time to find out.'], [['Show me how to play', () => howTo(0, closeModal)], ['Skip tutorial', null]]);
}
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase(), open = !$('modal').classList.contains('hidden');
  if (k === 'f' && !e.repeat) return toggleFull();
  if (k.startsWith('arrow') || k === ' ' && !open) e.preventDefault();
  if (!running) return;
  if ((k === 'e' || k === ' ') && !open) { if (e.repeat) return keys.add(k); keys.add(k); return act(); }
  if (k === 'escape' || k === 'p') { if (open) { if (closable) closeModal(); } else if (dlg) closeDialog(); else pause(); return; }
  if (dlg && /^[1-9]$/.test(k)) return $('choices').children[+k - 1]?.click();
  if (k === 'j' && !busy) return journal();
  if (k === 'm' && !busy) return worldMap();
  if (/^[1-8]$/.test(k) && !busy) return select(+k - 1);
  keys.add(k);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
// Clicking beside the player turns toward that spot before using the tool.
cv.addEventListener('pointerdown', e => {
  if (running && !busy && !fishing) {
    const r = cv.getBoundingClientRect(), m = map();
    const cam = camera;
    const dx = (e.clientX - r.left) / r.width * VW + cam(m.w * T, VW, S.x + 8) - (S.x + 8);
    const dy = (e.clientY - r.top) / r.height * VH + cam(m.h * T, VH, S.y + 12) - (S.y + 12);
    if (Math.hypot(dx, dy) > 6 && Math.hypot(dx, dy) < 48) S.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
  }
  act(); keys.add('e');
});
cv.addEventListener('pointerup', () => keys.delete('e'));
addEventListener('beforeunload', save);
