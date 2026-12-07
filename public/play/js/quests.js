// Hands-on side quests, one per villager. Each one practises a single UX idea.
// What the market is saying, used by the research workshop.
const NOTES_HEARD = [
  ['wait', '"I queue for ages at 8 am."'], ['pay', '"I never carry exact change."'], ['menu', '"I can\'t spot the prices."'],
  ['wait', '"I miss my train while it brews."'], ['pay', '"Paying by phone would be easier."'], ['menu', '"The menu writing is tiny."'],
];

// Each quest: ask, gather three things around the valley, hand in at the workshop.
const BRIEFS = {
  journey: { title: 'The Chai Journey', icon: 'note', thing: 'clue', ask: 'Raju\'s customers keep giving up. Collect three clues from their path, then we will map the journey together.',
    spots: [['town', 6, 12, 'Footprints lead towards the stall. Step one: they walk up.'], ['town', 18, 17, 'A torn menu on the ground. Someone squinted at it and sighed.'], ['town', 24, 12, 'A dropped coin. Someone paid in a hurry.']] },
  research: { title: 'Eyes on the Market', icon: 'note', thing: 'observation', ask: 'Research starts by watching. Observe three spots in the market and bring me what you hear.',
    spots: [['town', 19, 16, 'At the stall you hear: "I queue for ages at 8 am." and "I never carry exact change."'], ['town', 10, 12, 'By the bench: "I can\'t spot the prices." and "I miss my train while it brews."'], ['town', 28, 17, 'Beside the auto: "Paying by phone would be easier." and "The menu writing is tiny."']] },
  system: { title: 'Lost Tokens', icon: 'gem', thing: 'token', ask: 'My three design tokens rolled off across the valley! Find colour, corners and spacing for me.',
    spots: [['home', 23, 9, 'You found the colour token.'], ['creek', 12, 9, 'You found the corner token.'], ['town', 30, 12, 'You found the spacing token.']] },
  contrast: { title: 'Paint for the Clinic', icon: 'pot', thing: 'paint pot', ask: 'The clinic sign is unreadable. Gather three paint pots and we will repaint it.',
    spots: [['town', 7, 19, 'A pot of deep navy.'], ['town', 30, 18, 'A pot of clean white.'], ['creek', 27, 9, 'A pot of purple.']] },
  prototype: { title: 'Paper Screens', icon: 'note', thing: 'sketch', ask: 'The wind took my paper screens. Bring back all three and we will make them clickable.',
    spots: [['creek', 18, 9, 'The Menu screen sketch.'], ['creek', 3, 10, 'The Cart screen sketch.'], ['town', 14, 15, 'The Payment screen sketch.']] },
  sign: { title: 'A Sign Worth Reading', icon: 'wood', thing: 'plank', ask: 'My old sign has fallen apart, beta. Fetch three good planks and design me a new one.',
    spots: [['home', 24, 16, 'A sturdy plank.'], ['town', 3, 10, 'A smooth plank.'], ['town', 31, 9, 'The last plank.']] },
};

const LESSONS = {
  journey: ['meera', 'Journey mapping', 'Lay out what a person does step by step, then find the moment that hurts. Fix that first.', 'uberheal'],
  research: ['riya', 'Observation and affinity mapping', 'Watch real people, write down what you hear, then group the notes. Patterns become insights.', 'we-care-aesm'],
  system: ['dev', 'Design tokens', 'Decide colour, corners and spacing once. Every component follows, so the product stays consistent.', 'we-care-aesm'],
  contrast: ['asha', 'Accessible design', 'Text needs at least 4.5:1 contrast, and colour should never be the only signal.', 'we-care-aesm'],
  prototype: ['kabir', 'Prototyping', 'Link the screens and tap through them before building. Dead ends are cheap to fix now.', 'aesm-tap'],
  sign: ['raju', 'Visual hierarchy', 'Size tells people what to read first. Make the most important thing the biggest.', 'agees'],
};

const giverName = id => PEOPLE[LESSONS[id][0]].name;
const gathered = id => S.run[id].filter(Boolean).length;

// Talking to the giver: offer it, remind you, or take the hand-in.
function startQuest(id) {
  const quest = BRIEFS[id], who = LESSONS[id][0];
  if (!S.run[id]) {
    return modal(`<h2 class="center">${quest.title}</h2><p>"${quest.ask}"</p><p><b>Objective:</b> ${HOW[MODES[id]](quest.thing)}</p><p><b>Reward:</b> ₹${payFor(id)}, 2 idea seeds, ♥♥</p>`,
      [['Not now', closeModal], ['Accept quest', () => {
        const direct = MODES[id] === 'direct';
        S.run[id] = [direct, direct, direct]; closeModal(); save(); Sound.play('win'); toast('New quest: ' + quest.title);
        if (direct) QUEST_UI[id]();
      }, 'primary']]);
  }
  const left = 3 - gathered(id);
  if (left) return say(who, [`Still ${left} ${quest.thing}${left > 1 ? 's' : ''} to find. Look for the sparkles, and follow the arrow.`]);
  QUEST_UI[id]();
}
function gather(id, i) {
  S.run[id][i] = true; Sound.play('pick'); save();
  const quest = BRIEFS[id], [, x, y, found] = quest.spots[i];
  FX.burst(x * T + 8, y * T + 6, '#ffe14d', 16); Seasons.picked(id);
  say(null, [found, ...(gathered(id) === 3 ? [`That is all of them. Take them to ${giverName(id)}.`] : [`${gathered(id)} of 3 found.`])]);
}
// Quest pickups lying on the current map.
const pickups = () => Object.keys(S.run).filter(id => !S.side[id])
  .flatMap(id => BRIEFS[id].spots.map(([map, x, y], i) => {
    const moved = drift[id + i];
    return { id, i, map, x: moved ? moved.x / T : x, y: moved ? moved.y / T : y };
  }))
  // a trail shows only its next step
  .filter(p => p.map === S.map && !S.run[p.id][p.i] && (MODES[p.id] !== 'trail' || p.i === S.run[p.id].indexOf(false)));

// Shared quest window: `render` repaints the work area, `say` shows feedback.
function questWindow(id, brief, extra = []) {
  modal(`<h2>${SIDE[id]}</h2><p>${brief}</p><div id="q"></div><p id="fb" aria-live="polite"></p>`, [['Later', closeModal], ...extra]);
  $('modal-box').classList.add('wide');
  const fb = (text, good) => {
    const el = $('fb'); el.textContent = text; el.className = good ? 'good' : 'bad';
    el.scrollIntoView({ block: 'nearest' }); Sound.play(good ? 'pick' : 'bad');
  };
  return { area: $('q'), fb };
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const row = (...kids) => { const r = el('div', 'row center'); r.append(...kids); return r; };

const payFor = id => ({ summer: 480, fall: 200, winter: 600 }[BRIEFS[id].season] || 80);
function finishQuest(id) {
  const [who, concept, lesson, slug] = LESSONS[id];
  S.side[id] = true; delete S.run[id]; save(); Sound.play('win');
  const season = BRIEFS[id].season, pay = payFor(id);
  const counts = season === 'winter' ? 'w_launch' : season === 'summer' ? 's_clients' : season === 'fall' ? (id === 'handoff' ? 'f_handoff' : 'f_mentor') : null;
  const claim = () => { S.coins += pay; S.inv.seed += 2; heart(who, 2); closeModal(); if (counts) progress(counts); hud(); save(); Sound.play('pick'); FX.text(S.x + 8, S.y - 20, '+₹' + pay, '#ffd23f'); };
  modal(`<h2 class="center">Quest complete!</h2><h2>${concept}</h2><p>${lesson}</p><p><b>Reward:</b> ₹${pay}, two idea seeds and two hearts with ${PEOPLE[who].name}.</p>
    <p><a class="btn" href="${SITE}/work/${slug}/" target="_blank" rel="noopener">See it in a real project</a></p>`, [['Claim reward', claim, 'primary']], false);
}

const QUEST_UI = {
  journey() {
    const steps = ['Walks up to the stall', 'Reads the menu', 'Orders and pays', 'Collects the chai'];
    const quotes = ['"Smells great!"', '"Which one costs what?!"', '"Okay, done."', '"Worth it."'];
    const faces = ['🙂', '😣', '😐', '😄'];
    const { area, fb } = questWindow('journey', 'Map one customer\'s visit. Tap the steps in the order they happen.');
    let placed = 0;
    const order = [2, 0, 3, 1];
    function build() {
      const track = el('div', 'track');
      steps.forEach((s, i) => track.append(el('div', 'slotcard' + (i < placed ? ' filled' : ''), i < placed ? `${i + 1}. ${s}` : `${i + 1}. ?`)));
      area.replaceChildren(track, row(...order.filter(i => i >= placed).map(i => button(steps[i], () => {
        if (i !== placed) return fb('Not yet. What would the customer do just before that?');
        placed++; fb('Yes, that comes next.', true); placed < 4 ? build() : feelings();
      }))));
    }
    function feelings() {
      const track = el('div', 'track');
      steps.forEach((s, i) => {
        const b = button('', () => i === 1 ? finishQuest('journey') : fb('That moment is fine. Read what the customer says at each step.'), 'journey');
        b.append(el('span', 'mood', faces[i]), el('b', '', s), el('span', '', quotes[i]));
        track.append(b);
      });
      area.replaceChildren(track);
      fb('Journey mapped. Now tap the biggest pain point.', true);
    }
    build();
  },

  research() {
    const themes = { wait: 'Waiting too long', pay: 'Paying is awkward', menu: 'Menu is hard to read' };
    const notes = NOTES_HEARD, sorted = new Set();
    let held = null;
    const { area, fb } = questWindow('research', 'Group your six notes. Tap a sticky note, then tap the theme it belongs to.');
    function build() {
      const loose = row(...notes.map(([, text], i) => i).filter(i => !sorted.has(i)).map(i => button(notes[i][1], () => { held = i; build(); }, 'sticky' + (held === i ? ' held' : ''))));
      const bins = el('div', 'track three');
      Object.entries(themes).forEach(([key, name]) => {
        const bin = button('', () => {
          if (held === null) return fb('Pick up a note first.');
          if (notes[held][0] !== key) return fb('Read it again. What is this person struggling with?');
          sorted.add(held); held = null; fb('Good grouping.', true);
          sorted.size < notes.length ? build() : insight();
        }, 'bin');
        bin.append(el('b', '', name), ...[...sorted].filter(i => notes[i][0] === key).map(i => el('span', 'mini', notes[i][1])));
        bins.append(bin);
      });
      area.replaceChildren(loose, bins);
    }
    function insight() {
      area.replaceChildren(row(...[['Busy commuters need to order and pay faster', true], ['The stall should be painted blue', false], ['People do not like chai', false]]
        .map(([text, ok]) => button(text, () => ok ? finishQuest('research') : fb('Your notes do not say that. Stick to what you observed.')))));
      fb('Three themes found. Which insight do your notes support?', true);
    }
    build();
  },

  system() {
    const tokens = {
      colour: [['#d9483b', 'Chilli red'], ['#2f7a3c', 'Valley green'], ['#7b61ff', 'Violet']],
      corners: [['0px', 'Sharp'], ['8px', 'Soft'], ['999px', 'Pill']],
      spacing: [['4px', 'Tight'], ['12px', 'Roomy']],
    };
    const goal = { colour: '#2f7a3c', corners: '8px', spacing: '12px' };
    const now = { colour: '#d9483b', corners: '0px', spacing: '4px' };
    const { area, fb } = questWindow('system', 'The brand is <b>Valley green</b>, with <b>soft</b> corners and <b>roomy</b> spacing. Change the tokens and watch every component follow.',
      [['Publish system', () => {
        const wrong = Object.keys(goal).filter(k => goal[k] !== now[k]);
        wrong.length ? fb(`Check the ${wrong.join(' and ')} token${wrong.length > 1 ? 's' : ''} against the brand.`) : finishQuest('system');
      }, 'primary']]);
    const sample = el('div', 'ds');
    sample.innerHTML = '<div class="ds-btn">Order chai</div><div class="ds-input">Your name</div><div class="ds-card"><b>Cutting chai</b><span>₹10</span><div class="ds-btn">Add</div></div>';
    const controls = el('div');
    function build() {
      Object.entries(now).forEach(([k, v]) => sample.style.setProperty('--' + k, v));
      controls.replaceChildren(...Object.entries(tokens).map(([k, options]) => row(el('b', '', k[0].toUpperCase() + k.slice(1)),
        ...options.map(([v, name]) => button(name, () => { now[k] = v; Sound.play('talk'); build(); }, now[k] === v ? 'on' : '')))));
    }
    area.replaceChildren(sample, controls); build();
  },

  contrast() {
    const inks = [['#c9c9c9', 'Pale grey'], ['#ffd75e', 'Yellow'], ['#1f2a44', 'Navy'], ['#ffffff', 'White']];
    const papers = [['#ffffff', 'White'], ['#8fd35a', 'Lime'], ['#6a2c91', 'Purple']];
    let ink = '#c9c9c9', paper = '#ffffff';
    const ratio = () => contrastRatio(ink, paper);
    const { area, fb } = questWindow('contrast', 'Patients cannot read the clinic sign. Choose colours until the meter reaches <b>4.5 : 1</b>.',
      [['Hang the sign', () => ratio() >= 4.5 ? status() : fb(`Still ${ratio().toFixed(1)}:1. Try a very dark colour with a very light one.`), 'primary']]);
    const sign = el('div', 'clinic', 'CLINIC · Walk-ins welcome'), meter = el('p', 'meter'), controls = el('div');
    function build() {
      sign.style.color = ink; sign.style.background = paper;
      meter.textContent = `Contrast ${ratio().toFixed(1)} : 1  ${ratio() >= 4.5 ? '✓ passes' : '✗ too faint'}`;
      meter.className = 'meter ' + (ratio() >= 4.5 ? 'good' : 'bad');
      const swatches = (label, list, current, set) => row(el('b', '', label), ...list.map(([v, name]) => {
        const b = button(name, () => { set(v); Sound.play('talk'); build(); }, current === v ? 'on' : ''); return b;
      }));
      controls.replaceChildren(swatches('Text', inks, ink, v => ink = v), swatches('Board', papers, paper, v => paper = v));
    }
    function status() {
      $('modal-box').querySelector('.footer .primary').remove();
      const options = [['🟢', false], ['🟢 Open now', true], ['A slightly brighter green dot', false]];
      area.replaceChildren(el('p', '', 'One more. Some people cannot tell red from green. Which "open" status works for everyone?'),
        row(...options.map(([text, ok]) => button(text, () => ok ? finishQuest('contrast') : fb('That still relies on colour alone.')))));
      fb('Readable! The sign is up.', true);
    }
    area.replaceChildren(sign, meter, controls); build();
  },

  prototype() {
    const screens = [['Menu', 'Add chai'], ['Cart', 'Checkout'], ['Payment', 'Pay ₹10']];
    const targets = ['Menu', 'Cart', 'Payment', 'Order done'];
    const links = [null, null, null];
    const { area, fb } = questWindow('prototype', 'Make a chai ordering app clickable. Choose where each button leads, then test it.',
      [['Test prototype', () => links.includes(null) ? fb('Every button needs somewhere to go.') : play(0, 0), 'primary']]);
    const testButton = () => $('modal-box').querySelector('.footer .primary');
    function wire() {
      testButton().classList.remove('hidden');
      const track = el('div', 'track three');
      screens.forEach(([name, label], i) => {
        const phone = el('div', 'phone');
        phone.append(el('b', '', name), el('span', 'fake', label), el('small', '', 'goes to:'),
          ...targets.filter(t => t !== name).map(t => button(t, () => { links[i] = t; Sound.play('talk'); wire(); }, links[i] === t ? 'on' : '')));
        track.append(phone);
      });
      area.replaceChildren(track);
    }
    function play(at, taps) {
      testButton().classList.add('hidden');
      const phone = el('div', 'phone live');
      if (at === 3) {
        phone.append(el('b', '', 'Order done'), el('span', 'mood', '☕'), button('Ship it', () => finishQuest('prototype'), 'primary'));
        fb('The flow works from start to finish.', true);
      } else phone.append(el('b', '', screens[at][0]), button(screens[at][1], () => {
        const next = targets.indexOf(links[at]);
        if (next !== at + 1) { fb(`"${screens[at][1]}" went to ${links[at]}. A customer would expect the next step. Rewire it.`); return wire(); }
        play(next, taps + 1);
      }, 'primary'));
      area.replaceChildren(row(phone));
    }
    wire();
  },

  sign() {
    const sizes = ['Small', 'Medium', 'Big'], lines = [['Family run stall', 'Small'], ['₹10', 'Big'], ['CUTTING CHAI', 'Small']];
    const want = { 'CUTTING CHAI': 'Big', '₹10': 'Medium', 'Family run stall': 'Small' };
    const now = lines.map(l => l[1]);
    now[0] = 'Big'; now[1] = 'Small'; now[2] = 'Small';
    const { area, fb } = questWindow('sign', 'Customers walk past in three seconds. Tap each line to change its size. What should they see first, second and last?',
      [['Show customers', () => {
        const first = lines[now.indexOf('Big')]?.[0];
        if (lines.every(([text], i) => want[text] === now[i])) return finishQuest('sign');
        fb(now.filter(s => s === 'Big').length !== 1 ? 'Only one line can shout. Make exactly one Big.' : first !== 'CUTTING CHAI' ? `They read "${first}" first and walked on. What do you sell?` : 'The headline works. Now make the price easier to find than the story.');
      }, 'primary']]);
    function build() {
      const board = el('div', 'board');
      lines.forEach(([text], i) => board.append(button(text, () => { now[i] = sizes[(sizes.indexOf(now[i]) + 1) % 3]; Sound.play('talk'); build(); }, 'line ' + now[i].toLowerCase())));
      area.replaceChildren(board);
    }
    build();
  },
};

function contrastRatio(a, b) {
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}
