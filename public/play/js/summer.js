// Chapter 2, Summer: the freelance days from 2019.
// The three clients and their stories are placeholders; swap in real ones here.
const SEASONS = {
  spring: { name: 'Spring', title: 'Chapter 1 · Spring: the engineer who wanted to design', quests: QUESTS.slice() },
  summer: {
    name: 'Summer', title: 'Chapter 2 · Summer: the freelance days',
    quests: [
      { id: 's_desk', text: 'Set up your freelance desk', goal: 1 },
      { id: 's_leads', text: 'Check the job board in the market', goal: 1 },
      { id: 's_clients', text: 'Finish jobs for 3 clients', goal: 3 },
      { id: 's_rush', text: 'Survive the heatwave chai rush', goal: 5 },
      { id: 's_grow', text: 'Grow and deliver a project', goal: 1 },
    ],
  },
};

const CLIENTS = {
  farah: { x: 21, y: 9, person: { name: 'Farah', skill: 'Bakery owner', season: 'summer', quest: 'brand',
    look: { gender: 'female', skin: '#e8b48a', hair: '#3a2318', shirt: '#e0842b', pants: '#8a3a28', style: 'bun', outfit: 'apron', eyes: '#4a2c20' },
    bio: 'Opening a neighbourhood bakery and needs an identity.', lines: ['Warm and homemade. That is us.', 'The ovens are on from five every morning.'] } },
  neil: { x: 9, y: 13, person: { name: 'Neil', skill: 'Startup founder', season: 'summer', quest: 'wire',
    look: { skin: '#f0c7a0', hair: '#c98a3a', shirt: '#2b2b38', pants: '#3d4a6b', style: 'spiky', glasses: 'square', outfit: 'hoodie', eyes: '#2f78c4' },
    bio: 'Has an app idea and no screens yet.', lines: ['Can we ship it yesterday?', 'Sketch it rough. We can polish later.'] } },
  tara: { x: 24, y: 14, person: { name: 'Tara', skill: 'Fitness studio', season: 'summer', quest: 'scope',
    look: { gender: 'female', skin: '#b97a50', hair: '#17121f', shirt: '#2f9a8c', pants: '#2b2b38', style: 'pony', hat: 'phones', eyes: '#3f8a4e' },
    bio: 'Wants everything, and wants it in two weeks.', lines: ['One more small feature?', 'Classes start on the first. No pressure.'] } },
};
Object.entries(CLIENTS).forEach(([id, c]) => { PEOPLE[id] = c.person; });

Object.assign(SIDE, { brand: 'Farah: Give the bakery an identity', wire: 'Neil: Wireframe the ordering app', scope: 'Tara: Scope a two-week launch' });
Object.assign(BRIEFS, {
  brand: { season: 'summer', title: 'The Bakery Brand', icon: 'pot', thing: 'inspiration', ask: 'I want people to smell the bread when they see our sign. Collect three bits of inspiration, then design our identity.',
    spots: [['home', 22, 10, 'Morning light on terracotta. A warm colour idea.'], ['town', 13, 19, 'A hand-painted shop letter, round and friendly.'], ['creek', 6, 9, 'A woven basket pattern. Homemade, not factory.']] },
  wire: { season: 'summer', title: 'Boxes Before Pixels', icon: 'note', thing: 'user note', ask: 'Investors on Friday! Find three notes from people who order lunch, then sketch me the main screen.',
    spots: [['town', 31, 18, '"I want to find my usual quickly."'], ['creek', 25, 9, '"Show me the food, not a splash screen."'], ['home', 5, 15, '"The order button should be easy to reach."']] },
  scope: { season: 'summer', title: 'Two Weeks, Not Two Months', icon: 'wood', thing: 'requirement', ask: 'Here is my wish list. I lost the pages, though. Find them and tell me what fits in two weeks.',
    spots: [['town', 3, 19, 'Page one: people must be able to book a class.'], ['home', 18, 6, 'Page two: they must see the weekly schedule.'], ['creek', 16, 9, 'Page three: they must pay online. Everything else is a wish.']] },
});
Object.assign(LESSONS, {
  brand: ['farah', 'Visual identity', 'Start with the audience and the personality, then choose colour, type and mark to match. Consistency makes it a brand.', 'ignite'],
  wire: ['neil', 'Wireframing', 'Boxes first. Settle what goes where, and why, before spending time on how it looks.', 'agees'],
  scope: ['tara', 'Scoping with a client', 'Protect the must-haves, fit them to the time, and park the rest for later. A clear "not yet" keeps projects alive.', 'daystar-childcare'],
});

Object.assign(QUEST_UI, {
  brand() {
    const parts = {
      Colour: [['#b5542b', 'Warm terracotta', true], ['#2f78c4', 'Cool blue'], ['#7a7a85', 'Steel grey']],
      Lettering: [["1.6em 'Jersey 15', monospace", 'Round and friendly', true], ['italic 1.4em Georgia, serif', 'Formal'], ['900 1.4em Impact, sans-serif', 'Loud']],
      Mark: [['🍞', 'Bread loaf', true], ['⚙️', 'Gear'], ['🚀', 'Rocket']],
    };
    const now = { Colour: 1, Lettering: 2, Mark: 1 };
    const { area, fb } = questWindow('brand', 'Farah\'s bakery is <b>warm, homemade and neighbourly</b>. Match all three choices to that.',
      [['Show Farah', () => {
        const off = Object.keys(parts).filter(k => !parts[k][now[k]][2]);
        off.length ? fb(`The ${off.join(' and ').toLowerCase()} does not feel homemade yet.`) : finishQuest('brand');
      }, 'primary']]);
    const card = el('div', 'brandcard'), controls = el('div');
    function build() {
      const mark = el('span', 'mood', parts.Mark[now.Mark][0]), name = el('b', '', 'Farah\'s Bakery');
      name.style.font = parts.Lettering[now.Lettering][0];
      card.style.background = parts.Colour[now.Colour][0]; card.replaceChildren(mark, name);
      controls.replaceChildren(...Object.entries(parts).map(([k, options]) => row(el('b', '', k),
        ...options.map(([, label], i) => button(label, () => { now[k] = i; Sound.play('talk'); build(); }, now[k] === i ? 'on' : '')))));
    }
    area.replaceChildren(card, controls); build();
  },

  wire() {
    const blocks = ['Greeting and location', 'Search your usual', 'Food list with photos', 'Order button'];
    const hints = ['What tells people where they are?', 'People want their usual quickly.', 'Now show the food.', 'Which one is left for thumb reach?'];
    const { area, fb } = questWindow('wire', 'Build the screen <b>from top to bottom</b>. Tap the blocks in the order a hungry person needs them.');
    let placed = 0;
    function build() {
      const phone = el('div', 'phone wire');
      blocks.forEach((b, i) => phone.append(el('div', 'greybox' + (i < placed ? ' filled' : ''), i < placed ? b : '')));
      const bank = el('div', 'answers');
      [2, 0, 3, 1].filter(i => i >= placed).forEach(i => bank.append(button(blocks[i], () => {
        if (i !== placed) return fb(hints[placed]);
        placed++; fb('That fits.', true); placed < 4 ? build() : finishQuest('wire');
      })));
      const layout = el('div', 'split'); layout.append(phone, bank); area.replaceChildren(layout);
    }
    build();
  },

  scope() {
    const features = [['Class booking', 5, true], ['Weekly schedule', 3, true], ['Online payment', 4, true], ['Contact page', 1], ['Social feed', 8], ['Reward game', 7]];
    const picked = new Set([4, 5]);
    const total = () => [...picked].reduce((sum, i) => sum + features[i][1], 0);
    const { area, fb } = questWindow('scope', 'You have <b>14 days</b>. Tara <b>must</b> have booking, the schedule and online payment.',
      [['Send proposal', () => {
        if (features.some((f, i) => f[2] && !picked.has(i))) return fb('A must-have is missing. Tara cannot open without it.');
        if (total() > 14) return fb(`${total()} days will not fit in 14. Park a wish for later.`);
        finishQuest('scope');
      }, 'primary']]);
    function build() {
      const meter = el('p', 'meter ' + (total() > 14 ? 'bad' : 'good'), `Planned: ${total()} of 14 days`);
      area.replaceChildren(row(...features.map(([name, days], i) => button(`${picked.has(i) ? '✓ ' : ''}${name} · ${days}d`, () => {
        picked.has(i) ? picked.delete(i) : picked.add(i); Sound.play('talk'); build();
      }, picked.has(i) ? 'on' : ''))), meter);
    }
    build();
  },
});

// ---------- season changes ----------
// Point the quest list and the villagers at the current chapter.
function applySeason() {
  const season = SEASONS[S.season] ? S.season : (S.season = 'spring');
  QUESTS.splice(0, QUESTS.length, ...SEASONS[season].quests);
  const town = MAPS.town;
  town.npcs = town.npcs.filter(n => !CLIENTS[n.id]);
  if (season === 'summer') Object.entries(CLIENTS).forEach(([id, c]) => town.npcs.push({ id, x: c.x, y: c.y }));
  Object.keys(layers).forEach(k => delete layers[k]);
  S.swept = S.swept || {}; S.fires = S.fires || {};
  Seasons.reset();
  shownGuide = ''; shownClock = '';
}
function startSummer() {
  closeModal();
  Object.assign(S, { season: 'summer', day: 1, time: 360, energy: 100, plots: {}, ended: false, walked: true });
  S.inv.seed += 6; S.inv.chai += 2;
  applySeason(); enter('room', 6, 6); hud(); save();
  say(null, ['Summer, 2019. No office and no manager: just your desk, your laptop and a decision to freelance.',
    'Clients will not come looking for you yet. Set up your desk, then go and find them.', 'Your Spring neighbours are away. The east road now leads to Juhu Beach.']);
}
function deskSetup() {
  say(null, ['You clear the desk, open a blank file and write your offer: research, wireframes, prototypes, identity.', 'Open for work. Now check the job board in the market.']);
  progress('s_desk'); save();
}
function jobBoard() {
  if (S.season !== 'summer') return say(null, ['A notice board. Nothing is pinned up yet.']);
  modal(`<h2 class="center">Help Wanted</h2><table>${Object.values(CLIENTS).map(c => `<tr><td><b>${c.person.name}</b><br>${c.person.skill}</td><td>${c.person.bio}</td></tr>`).join('')}</table><p>Each job pays ₹400 on top of the quest reward.</p>`,
    [['Take these leads', () => { closeModal(); progress('s_leads'); save(); toast('Three leads added to your journal.'); }, 'primary']]);
}
