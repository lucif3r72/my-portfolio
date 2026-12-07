// Chapter 3, Fall: joining Werq Labs (2023) and leading a team of three designers.
// Teammate and engineer names are placeholders, not real colleagues.
SEASONS.fall = {
  name: 'Fall', title: 'Chapter 3 · Fall: the Werq Labs studio',
  quests: [
    { id: 'f_join', text: 'Walk into the Werq Labs studio', goal: 1 },
    { id: 'f_team', text: 'Meet your three designers', goal: 3 },
    { id: 'f_mentor', text: 'Help each designer with a challenge', goal: 3 },
    { id: 'f_handoff', text: 'Hand off to engineering with Vikram', goal: 1 },
    { id: 'f_bundles', text: 'Restore the studio: 4 bundles', goal: 4 },
  ],
};

const TEAM = {
  sana: { x: 4, y: 6, person: { name: 'Sana', skill: 'Junior designer', season: 'fall', quest: 'critique',
    look: { gender: 'female', skin: '#e8b48a', hair: '#241509', shirt: '#c4623f', pants: '#3d4a6b', style: 'bob', glasses: 'round', outfit: 'skirt', eyes: '#4a2c20' },
    bio: 'Talented, and nervous about design reviews.', lines: ['Be honest, but tell me why.', 'I redrew it six times last night.'] } },
  arjun: { x: 13, y: 6, person: { name: 'Arjun', skill: 'Junior designer', season: 'fall', quest: 'flow',
    look: { skin: '#b97a50', hair: '#17121f', shirt: '#2f9a8c', pants: '#2b2b38', style: 'short', beard: 'stubble', hat: 'phones', eyes: '#4a2c20' },
    bio: 'Fast with screens, lost in navigation.', lines: ['Where does this setting even live?', 'The menu has fourteen items.'] } },
  zoya: { x: 5, y: 9, person: { name: 'Zoya', skill: 'Junior designer', season: 'fall', quest: 'states',
    look: { gender: 'female', skin: '#d99a6c', hair: '#a0481c', shirt: '#7b61ff', pants: '#35304f', style: 'pony', outfit: 'scarf', eyes: '#3f8a4e' },
    bio: 'Building her first shared component.', lines: ['It looks great when nothing goes wrong.', 'What happens while it loads?'] } },
  vikram: { x: 13, y: 9, person: { name: 'Vikram', skill: 'Engineer', season: 'fall', quest: 'handoff',
    look: { skin: '#a96b48', hair: '#3a2318', shirt: '#2b2b38', pants: '#8a7a58', style: 'spiky', glasses: 'square', outfit: 'hoodie', eyes: '#4a2c20' },
    bio: 'Builds what you design, exactly as specified.', lines: ['"Make it pop" is not a value I can type.', 'Give me numbers and I will give you pixels.'] } },
};
Object.entries(TEAM).forEach(([id, t]) => { PEOPLE[id] = t.person; });

Object.assign(SIDE, { critique: 'Sana: Run a kind, useful critique', flow: 'Arjun: Untangle the navigation', states: 'Zoya: Finish the component', handoff: 'Vikram: Write a handoff spec' });
Object.assign(BRIEFS, {
  critique: { season: 'fall', title: 'Feedback That Helps', icon: 'note', thing: 'review note', ask: 'My review is tomorrow. Could you gather the notes people left on my screens, and show me which ones to listen to?',
    spots: [['studio', 2, 9, 'A sticky note under the desk.'], ['town', 20, 19, 'A note that blew out of the window.'], ['creek', 13, 9, 'A note, slightly damp.']] },
  flow: { season: 'fall', title: 'Everything In Its Place', icon: 'note', thing: 'feature card', ask: 'The seafarer app menu is a mess. Find my feature cards and help me group them.',
    spots: [['studio', 15, 5, 'Cards for training features.'], ['home', 24, 9, 'Cards for wellbeing features.'], ['town', 30, 6, 'Cards for community features.']] },
  states: { season: 'fall', title: 'Every State Counts', icon: 'gem', thing: 'state', ask: 'My button only works on a good day. Collect the missing pieces and help me finish it.',
    spots: [['studio', 9, 9, 'A loading spinner, still spinning.'], ['home', 3, 12, 'A greyed-out, disabled shape.'], ['creek', 26, 9, 'A red error outline.']] },
  handoff: { season: 'fall', title: 'No Guesswork', icon: 'wood', thing: 'spec page', ask: 'Last build, I guessed your spacing. Bring me the spec pages and fill in the numbers with me.',
    spots: [['studio', 2, 5, 'The colour page.'], ['town', 13, 20, 'The spacing page.'], ['home', 22, 16, 'The corner radius page.']] },
});
Object.assign(LESSONS, {
  critique: ['sana', 'Design critique', 'Good feedback is about the user and the goal, is specific, and leaves the designer with a next step.', 'siaa'],
  flow: ['arjun', 'Information architecture', 'Group features the way people think about them, and name each group in their words.', 'we-care-aesm'],
  states: ['zoya', 'Component states', 'A component is not finished until hover, disabled, loading and error are designed too.', 'uberheal'],
  handoff: ['vikram', 'Developer handoff', 'Hand over exact values and tokens, so the build matches the intent without guessing.', 'aesm-tap'],
});

// Tap a card, then tap the group it belongs to.
function sorter(id, brief, groups, cards, hint) {
  const done = new Set(); let held = null;
  const { area, fb } = questWindow(id, brief);
  function build() {
    const loose = row(...cards.map((c, i) => i).filter(i => !done.has(i)).map(i => button(cards[i][1], () => { held = i; build(); }, 'sticky' + (held === i ? ' held' : ''))));
    const bins = el('div', 'track ' + (Object.keys(groups).length === 3 ? 'three' : 'two'));
    Object.entries(groups).forEach(([key, name]) => {
      const bin = button('', () => {
        if (held === null) return fb('Pick up a card first.');
        if (cards[held][0] !== key) return fb(hint);
        done.add(held); held = null; fb('Yes, that belongs there.', true);
        done.size < cards.length ? build() : finishQuest(id);
      }, 'bin');
      bin.append(el('b', '', name), ...[...done].filter(i => cards[i][0] === key).map(i => el('span', 'mini', cards[i][1])));
      bins.append(bin);
    });
    area.replaceChildren(loose, bins);
  }
  build();
}

Object.assign(QUEST_UI, {
  critique: () => sorter('critique', 'Which comments would help Sana improve? Sort all six.', { yes: 'Helpful', no: 'Not helpful' }, [
    ['yes', '"Users may miss Save below the fold. Pin it?"'], ['no', '"I just don\'t like it."'], ['yes', '"This grey text is hard to read outdoors."'],
    ['no', '"Make it pop."'], ['yes', '"What should a first-time user do here?"'], ['no', '"I would never have done this."']],
    'Ask: does it name a problem for the user, and give Sana somewhere to go next?'),
  flow: () => sorter('flow', 'Put each feature in the tab where someone would look for it.', { learn: 'Training', well: 'Wellbeing', team: 'Community' }, [
    ['learn', 'My courses'], ['well', 'Mood check-in'], ['team', 'Appreciate a colleague'], ['learn', 'Certificates'], ['well', 'Sleep tips'], ['team', 'Crew events']],
    'Think about what the person is trying to do when they open it.'),
  states() {
    const states = [['Default', true], ['Hover', true], ['Disabled', true], ['Loading', true], ['Error', true], ['Confetti', false], ['Upside down', false]];
    const looks = { Default: '', Hover: 'filter:brightness(1.2)', Disabled: 'background:#aaa', Loading: 'background:#5a8cbc', Error: 'background:#c0392b' };
    const text = { Loading: '⏳ Saving…', Error: '⚠ Try again' };
    const picked = new Set(['Default']);
    const { area, fb } = questWindow('states', 'Switch on every state a <b>Save</b> button really needs.', [['Ship component', () => {
      const missing = states.filter(([n, need]) => need && !picked.has(n)), extra = states.filter(([n, need]) => !need && picked.has(n));
      if (extra.length) return fb(`"${extra[0][0]}" is not a state a person needs.`);
      missing.length ? fb(`What about ${missing[0][0].toLowerCase()}? ${missing.length} still missing.`) : finishQuest('states');
    }, 'primary']]);
    function build() {
      const preview = el('div', 'states');
      states.filter(([n, need]) => need && picked.has(n)).forEach(([n]) => {
        const cell = el('div'), fake = el('span', 'fake', text[n] || 'Save');
        fake.style.cssText = looks[n]; cell.append(fake, el('small', '', n)); preview.append(cell);
      });
      area.replaceChildren(preview, row(...states.map(([n]) => button((picked.has(n) ? '✓ ' : '') + n, () => { picked.has(n) ? picked.delete(n) : picked.add(n); Sound.play('talk'); build(); }, picked.has(n) ? 'on' : ''))));
    }
    build();
  },
  handoff() {
    const fields = { Colour: ['#2f7a3c', '#d9483b', '#7b61ff'], Padding: ['4px', '12px', '28px'], Radius: ['0px', '8px', '999px'] };
    const goal = { Colour: '#2f7a3c', Padding: '12px', Radius: '8px' }, now = { Colour: '#d9483b', Padding: '4px', Radius: '0px' };
    const { area, fb } = questWindow('handoff', 'Set each value until Vikram\'s build matches your design.', [['Send spec', () => {
      const off = Object.keys(goal).filter(k => goal[k] !== now[k]);
      off.length ? fb(`${off[0]} does not match yet. Compare the two buttons.`) : finishQuest('handoff');
    }, 'primary']]);
    const name = v => ({ '#2f7a3c': 'Green', '#d9483b': 'Red', '#7b61ff': 'Violet' }[v] || v);
    function build() {
      const compare = el('div', 'compare');
      [['Your design', goal], ['His build', now]].forEach(([label, v]) => {
        const cell = el('div'), b = el('span', 'fake', 'Apply now');
        b.style.cssText = `background:${v.Colour};padding:${v.Padding} calc(${v.Padding} * 2);border-radius:${v.Radius}`;
        cell.append(el('small', '', label), b); compare.append(cell);
      });
      area.replaceChildren(compare, ...Object.entries(fields).map(([k, options]) => row(el('b', '', k),
        ...options.map(v => button(name(v), () => { now[k] = v; Sound.play('talk'); build(); }, now[k] === v ? 'on' : '')))));
    }
    build();
  },
});

// ---------- studio bundles ----------
const BUNDLES = {
  research: { name: 'Research wall', need: '3 user insights', have: () => S.inv.insight >= 3, take: () => S.inv.insight -= 3, spot: [4, 3], restored: 'desk' },
  team: { name: 'Team corner', need: '3 cutting chai', have: () => S.inv.chai >= 3, take: () => S.inv.chai -= 3, spot: [12, 3], restored: 'barrel' },
  quality: { name: 'Garden bench', need: '12 leaf piles swept (just walk through them)', have: () => Object.keys(S.swept).length >= 12, take: () => {}, spot: [14, 3], restored: 'bench' },
  delivery: { name: 'Launch shelf', need: '1 shipped project', have: () => S.inv.project >= 1, take: () => S.inv.project -= 1, spot: [2, 3], restored: 'crystal' },
};
function bundleBoard() {
  if (S.season === 'spring' || S.season === 'summer') return say(null, ['A bundle board, still blank. The team arrives in Fall.']);
  const rows = Object.entries(BUNDLES).map(([id, b]) => `<tr><td><b>${b.name}</b><br>${b.need}</td><td>${S.bundles[id] ? '✓ Restored' : b.have() ? 'Ready to give' : 'Not yet'}</td></tr>`).join('');
  const ready = Object.entries(BUNDLES).filter(([id, b]) => !S.bundles[id] && b.have());
  modal(`<h2 class="center">Studio bundles</h2><p>Give what a bundle asks for to restore part of the studio.</p><table>${rows}</table>`,
    [...ready.map(([id, b]) => [`Restore ${b.name.toLowerCase()}`, () => {
      b.take(); S.bundles[id] = true; closeModal(); Sound.play('win'); const [x, y] = b.spot; FX.burst(x * T + 8, y * T, '#ffd23f', 30);
      progress('f_bundles'); hud(); save(); toast(b.name + ' restored!');
    }, 'choice']), ['Close', closeModal, 'primary']]);
}

function buildStudio() {
  const m = MAPS.studio = makeMap('Werq Labs Studio', 18, 12, 'floor');
  rect(m, 0, 0, 18, 3, 'wall', true);
  rect(m, 0, 3, 1, 9, 'dark', true); rect(m, 17, 3, 1, 9, 'dark', true); rect(m, 0, 11, 18, 1, 'dark', true);
  rect(m, 8, 11, 2, 1, 'floor'); exit(m, 8, 11, 2, 1, 'town', 27, 8);
  obj(m, () => Art.prop('sign'), 8, 3, 1, 1, bundleBoard, 'Bundle board');
  obj(m, () => Art.prop('desk'), 6, 6, 2, 1, () => say(null, ['A shared desk covered in flows and coffee rings.']), 'Desk');
  obj(m, () => Art.prop('desk'), 10, 6, 2, 1, () => say(null, ['The sprint board. Three names, many arrows, one deadline.']), 'Desk');
  Object.values(BUNDLES).forEach(b => {
    const id = Object.keys(BUNDLES).find(k => BUNDLES[k] === b);
    obj(m, () => Art.prop(S.bundles[id] ? b.restored : 'wood'), b.spot[0], b.spot[1], 1, 1, bundleBoard, b.name);
  });
}

// Fall adds the team and unlocks the studio door; other seasons keep it shut.
const applyBase = applySeason;
applySeason = function () {
  applyBase();
  S.bundles = S.bundles || {}; S.fallBugs = S.fallBugs || 0;
  const town = MAPS.town, fall = S.season === 'fall';
  town.exits = town.exits.filter(e => e.to !== 'studio');
  town.solid.delete(TX(27) + ',' + TY(7)); exit(town, TX(27), TY(7), 1, 1, 'studio', 8, 10);
  MAPS.studio.npcs = fall ? Object.entries(TEAM).map(([id, t]) => ({ id, x: t.x, y: t.y })) : [];
};

function startFall() {
  closeModal();
  Object.assign(S, { season: 'fall', day: 1, time: 360, energy: 100, plots: {}, ended: false, walked: true, bundles: {}, fallBugs: 0, swept: {} });
  S.inv.seed += 6; S.coins = Math.max(S.coins, 200);
  applySeason(); enter('room', 6, 6); hud(); save();
  say(null, ['Fall, 2023. The studio in the market finally has its lights on: Werq Labs.', 'This time you are not working alone. Walk in through the studio door.', 'Meera is back, and the east road now leads into Banyan Grove.']);
}

// What the guide card says in Fall. Returns null to fall back to the farming steps.
function fallStep(s, done) {
  if (!done('f_join')) return s('Walk into the studio', 'Go to the purple studio in the market and walk in through its door.', ['town', TX(27), TY(7)]);
  const member = (ids, test) => ids.find(id => test(TEAM[id].person, id));
  const juniors = ['sana', 'arjun', 'zoya'];
  if (!done('f_team')) {
    const id = member(juniors, (p, id) => !S.met[id]), t = TEAM[id];
    if (t) return s(`Meet ${t.person.name}`, `Face them in the studio and ${USE}.`, ['studio', t.x, t.y]);
  }
  const next = !done('f_mentor') ? member(juniors, p => !S.side[p.quest]) : !done('f_handoff') ? 'vikram' : null;
  if (next) { const t = TEAM[next]; return s(`Help ${t.person.name}`, `Face them in the studio, ${USE} and choose <b>Quest</b>.`, ['studio', t.x, t.y]); }
  if (!done('f_bundles')) {
    const [id, b] = Object.entries(BUNDLES).find(([id]) => !S.bundles[id]);
    if (b.have()) return s(`Restore the ${b.name.toLowerCase()}`, `Use the bundle board in the studio.`, ['studio', 8, 3]);
    if (id === 'research') return s(`Catch insights (${S.inv.insight}/3)`, `${pick(3)} (Insight Rod) at Thane Creek and ${USE}.`, ['creek', CX(15), 11], 2);
    if (id === 'team') return s(`Buy chai for the team (${S.inv.chai}/3)`, 'Talk to Raju Kaka and choose <b>Shop</b>.', ['town', TX(25) - 2, TY(16)]);
    if (id === 'quality') {
      const i = LEAVES.findIndex((l, n) => !S.swept[n]), [m, x, y] = LEAVES[i];
      return s(`Sweep leaf piles (${Object.keys(S.swept).length}/12)`, 'Walk straight through the piles in the market and at home.', [m, x, y]);
    }
  }
  return null;
}
