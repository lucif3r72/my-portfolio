// Chapter 4, Winter: the big launches. Project facts come from the portfolio.
// The people are role-based user personas, not real clients.
SEASONS.winter = {
  name: 'Winter', title: 'Chapter 4 · Winter: the big launches',
  quests: [
    { id: 'w_launch', text: 'Launch five products', goal: 5 },
    { id: 'w_fires', text: 'Light the six winter fires', goal: 6 },
    { id: 'w_thanks', text: 'Thank 3 people with cutting chai', goal: 3 },
    { id: 'w_letter', text: 'Read the letter in your mailbox', goal: 1 },
  ],
};

const persona = (name, skill, quest, bio, look, x, y) => ({ x, y, person: { name, skill, season: 'winter', quest, bio, look, lines: ['Launch day is close.', 'It has to work on a bad connection too.'] } });
const PERSONAS = {
  sailor: persona('The Seafarer', 'WeCare user', 'wecare', 'Uses the wellness app far from shore.', { skin: '#b97a50', hair: '#3a2318', shirt: '#2f5f9e', pants: '#26324a', style: 'short', beard: 'full', hat: 'beanie' }, 10, 13),
  recruiter: persona('The Recruiter', 'AESM TAP user', 'tap', 'Hires crew, buried in paper forms.', { gender: 'female', skin: '#d99a6c', hair: '#241509', shirt: '#7a3d5c', pants: '#2b2b38', style: 'bun', glasses: 'square' }, 21, 9),
  desk: persona('The Front Desk', 'Uberheal user', 'uberheal', 'Answers calls and messages at a clinic.', { gender: 'female', skin: '#f0c7a0', hair: '#c98a3a', shirt: '#2f9a8c', pants: '#2f4a5c', style: 'pony', hat: 'phones', outfit: 'scarf' }, 28, 13),
  screener: persona('The Hiring Lead', 'SIAA user', 'siaa', 'Screens thousands of applications with AI help.', { skin: '#a96b48', hair: '#17121f', shirt: '#4a4a6a', pants: '#2b2b38', style: 'spiky', glasses: 'round' }, 24, 14),
  agent: persona('The Property Agent', 'En-Blocs user', 'enblocs', 'Works Singapore\'s collective-sale market.', { skin: '#e8b48a', hair: '#17121f', shirt: '#c9a227', pants: '#3d4a6b', style: 'short', beard: 'stubble' }, 19, 14),
};
Object.entries(PERSONAS).forEach(([id, p]) => { PEOPLE[id] = p.person; });

Object.assign(SIDE, { wecare: 'WeCare: Make it easy at sea', tap: 'AESM TAP: Route the work', uberheal: 'Uberheal: One calm workspace', siaa: 'SIAA: Keep people in charge', enblocs: 'En-Blocs: Three portals' });

const brief = (title, icon, thing, ask, a, b, c) => ({ season: 'winter', title, icon, thing, ask, spots: [a, b, c] });
Object.assign(BRIEFS, {
  wecare: brief('A Light at Sea', 'note', 'feedback card', 'The old screens are dark and crowded. Collect what crews said, then help redesign the home screen.',
    ['creek', 5, 9, '"I cannot read it in sunlight."'], ['town', 4, 10, '"I never find the thing I came for."'], ['home', 23, 7, '"I want to thank a crewmate quickly."']),
  tap: brief('Ten Forms, One Portal', 'note', 'paper form', 'Three systems and a stack of paper. Gather the forms, then decide who does what.',
    ['home', 4, 9, 'A candidate application form.'], ['town', 31, 17, 'An approval slip with four signatures.'], ['creek', 22, 9, 'A crew certificate checklist.']),
  uberheal: brief('One Calm Workspace', 'gem', 'workflow', 'We juggle too many tools. Find our three workflows and sort the tasks between the roles.',
    ['town', 7, 19, 'The front desk workflow.'], ['home', 24, 14, 'The referral workflow.'], ['creek', 18, 8, 'The campaign workflow.']),
  siaa: brief('Humans Decide', 'gem', 'concern', 'The AI is fast. Collect our team\'s worries about it, then design the screening screen.',
    ['town', 13, 19, '"Why did it score this person low?"'], ['creek', 13, 9, '"What if it is wrong?"'], ['home', 20, 6, '"Will good people vanish unseen?"']),
  enblocs: brief('Three Doors', 'wood', 'blueprint', 'Agents, admins and owners all need different things. Bring me the blueprints.',
    ['town', 3, 19, 'The agent portal blueprint.'], ['town', 30, 6, 'The admin portal blueprint.'], ['home', 5, 15, 'The owner portal blueprint.']),
});
Object.assign(LESSONS, {
  wecare: ['sailor', 'WeCare redesign', 'An accessible design system replaced a cluttered dark interface. User feedback improved 42%, Appreciation use rose 3.5x, and the system is now reused across the app portfolio.', 'we-care-aesm'],
  tap: ['recruiter', 'AESM TAP', 'More than 10 paper forms and 3 disconnected platforms became one hiring portal with role-based approval routing.', 'aesm-tap'],
  uberheal: ['desk', 'Uberheal', 'A role-based platform brought the contact center, scheduling, referrals and campaigns together. It is live in US clinics.', 'uberheal'],
  siaa: ['screener', 'SIAA', 'An AI-assisted hiring workflow. Platform results: about 30% less hiring time, about 90% screening accuracy and 10K+ candidate records.', 'siaa'],
  enblocs: ['agent', 'En-Blocs', 'Three portals for agents, admins and owners, designed around how the whole collective-sale process works.', 'en-blocs'],
});

// Switch on the good decisions and leave the harmful ones off.
function decide(id, brief, options, sendLabel) {
  const on = new Set();
  const { area, fb } = questWindow(id, brief, [[sendLabel, () => {
    const harm = options.findIndex(([, good], i) => !good && on.has(i));
    if (harm >= 0) return fb(options[harm][2]);
    const left = options.filter(([, good], i) => good && !on.has(i)).length;
    left ? fb(`${left} helpful decision${left > 1 ? 's are' : ' is'} still switched off.`) : finishQuest(id);
  }, 'primary']]);
  function build() {
    const list = el('div', 'answers');
    options.forEach(([text], i) => list.append(button((on.has(i) ? '✓ ' : '') + text, () => { on.has(i) ? on.delete(i) : on.add(i); Sound.play('talk'); build(); }, on.has(i) ? 'on' : '')));
    area.replaceChildren(list);
  }
  build();
}

Object.assign(QUEST_UI, {
  wecare: () => decide('wecare', 'Switch on what helps a tired crew member on a phone at sea.', [
    ['High-contrast, light-friendly colours', true], ['Tiny grey text to fit more', false, 'Tiny grey text is the problem we are fixing.'],
    ['Group the home screen into clear sections', true], ['Appreciate a crewmate in one tap', true], ['Auto-playing video banner', false, 'Video eats a slow ship connection.']], 'Release redesign'),
  tap: () => sorter('tap', 'Role-based routing: give each action to the right person.', { cand: 'Candidate', rec: 'Recruiter', app: 'Approver' }, [
    ['cand', 'Upload certificates'], ['rec', 'Search by rank and vessel'], ['app', 'Sign off a hire'], ['cand', 'Fill in details once'], ['rec', 'Shortlist applicants'], ['app', 'Send back with a reason']],
    'Who actually does that step in a hiring process?'),
  uberheal: () => sorter('uberheal', 'Give each task to the workspace that needs it.', { desk: 'Front desk', ref: 'Referral team', camp: 'Campaign manager' }, [
    ['desk', 'Answer a WhatsApp message'], ['ref', 'Track a specialist referral'], ['camp', 'Send reminder SMS to a group'], ['desk', 'Book an appointment'], ['ref', 'Chase missing records'], ['camp', 'See who replied']],
    'Picture that person\'s morning. Would they own this?'),
  siaa: () => decide('siaa', 'Design an AI screening screen that recruiters can trust.', [
    ['Show why each candidate got their score', true], ['Reject low scores automatically and silently', false, 'People would vanish without anyone looking.'],
    ['Let the recruiter override the AI', true], ['Show the score as certain fact', false, 'The AI can be wrong, and the screen should admit it.'], ['Keep a record of every decision', true]], 'Ship screening'),
  enblocs: () => sorter('enblocs', 'Put each feature behind the right door.', { agent: 'Agent portal', admin: 'Admin portal', owner: 'Owner portal' }, [
    ['agent', 'Opportunity dashboard'], ['admin', 'Audit logs'], ['owner', 'Moderated forum'], ['agent', 'Owner-intent reports'], ['admin', 'Government data sync'], ['owner', 'My block on mobile']],
    'Who needs this to do their own job?'),
});

// A lantern by the south road lights up for every launch.
const LANTERNS = [['wecare', 5, 'WECARE'], ['tap', 9, 'TAP'], ['uberheal', 14, 'UBERHEAL'], ['siaa', 19, 'SIAA'], ['enblocs', 28, 'ENBLOCS']];
function drawLanterns(list) {
  LANTERNS.forEach(([id, x, name]) => list.push({ z: (TY(18) + 5) * T, f: () => {
    const px = x * T, py = TY(18) * T;
    if (S.side[id]) { cx.fillStyle = 'rgba(255,214,90,.28)'; cx.beginPath(); cx.arc(px + 8, py + 4, 18, 0, 7); cx.fill(); }
    cx.drawImage(Art.prop('lamp'), px, py - 12);
    if (!S.side[id]) { cx.fillStyle = '#3a3550'; cx.fillRect(px + 5, py - 9, 6, 6); }
    Chat.sign(cx, name, px + 8, py + 21);
  } }));
}

// Once everything else is done, the mailbox holds the last letter.
function winterLetter() {
  const ready = S.season === 'winter' && ['w_launch', 'w_fires', 'w_thanks'].every(id => (S.q[id] || 0) >= SEASONS.winter.quests.find(q => q.id === id).goal);
  if (!ready || S.q.w_letter) return false;
  modal(`<h2 class="center">A letter to yourself</h2><p>Dear ${S.name},</p><p>You started by asking why software was so hard to use. Four seasons later you listen first, build systems, lead people and stay for the launch.</p><p>The craft is yours. The judgment is yours. Keep going.</p>`,
    [['Close the letter', () => { closeModal(); progress('w_letter'); save(); }, 'primary']], false);
  return true;
}

const applyFall = applySeason;
applySeason = function () {
  applyFall();
  S.thanked = S.thanked || {};
  const town = MAPS.town;
  town.npcs = town.npcs.filter(n => !PERSONAS[n.id]);
  if (S.season !== 'winter') return;
  Object.entries(PERSONAS).forEach(([id, p]) => town.npcs.push({ id, x: p.x, y: p.y }));
  // the team stays on through the winter
  MAPS.studio.npcs = Object.entries(TEAM).map(([id, t]) => ({ id, x: t.x, y: t.y }));
};

function startWinter() {
  closeModal();
  Object.assign(S, { season: 'winter', day: 1, time: 360, energy: 100, plots: {}, ended: false, walked: true, thanked: {}, fires: {} });
  S.inv.chai += 1; S.coins = Math.max(S.coins, 200);
  applySeason(); enter('room', 6, 6); hud(); save();
  say(null, ['Winter. Five products are nearly ready, and real people are waiting for each one.', 'Find the people in the market. Every launch lights a lantern.', 'Old friends have come back for it. The creek has frozen, and the east road climbs to Frost Hill.']);
}

function winterStep(s, done) {
  if (!done('w_launch')) {
    const p = Object.values(PERSONAS).find(p => !S.side[p.person.quest]);
    if (p) return s(`Help ${p.person.name}`, `Face them in the market, ${USE} and choose <b>Quest</b>.`, ['town', p.x, p.y]);
  }
  if (!done('w_fires')) {
    const i = FIRES.findIndex((f, n) => !S.fires[n]), [m, x, y] = FIRES[i];
    return s(`Light the winter fires (${S.q.w_fires || 0}/6)`, `Walk to the cold brazier and ${USE}.`, [m, x, y]);
  }
  if (!done('w_thanks')) {
    if (!S.inv.chai) return s('Buy cutting chai', 'Talk to Raju Kaka and choose <b>Shop</b>.', ['town', TX(25) - 2, TY(16)]);
    for (const name in MAPS) {
      const n = MAPS[name].npcs.find(n => !S.thanked[n.id] && !PERSONAS[n.id] && S.gifted[n.id] !== S.day);
      if (n) return s(`Thank ${PEOPLE[n.id].name} (${S.q.w_thanks || 0}/3)`, `${pick(6)} (Cutting Chai), face them and ${USE}.`, [name, n.x, n.y], 5);
    }
  }
  if (!done('w_letter')) return s('Read your letter', `Go to the mailbox beside your house and ${USE}.`, ['home', 10, 8]);
  return s('The story so far', 'Explore, or open the mailbox to say hello to the designer.');
}
