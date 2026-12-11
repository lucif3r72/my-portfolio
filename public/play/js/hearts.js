// Heart events: get to know a villager well and they open up in a short scene.
// Two for each spring skill character, at 2 hearts and at 4 hearts.
const HEART_EVENTS = {
  meera: {
    2: [['meera', 'I keep a notebook of questions I wish I had asked sooner.'], ['meera', 'A stakeholder once told me: just make it pop.'], ['you', 'What did you do?'], ['meera', 'I asked what popping looked like. We talked for an hour.'], ['meera', 'They meant: make the button easier to find.']],
    4: [['meera', 'You ask better questions every week now.'], ['meera', 'I used to think good design had a finish line.'], ['meera', 'It never does. Every answer shows you the next question.'], ['you', 'That sounds like a good way to work.'], ['meera', 'It is the only way I know.']],
  },
  riya: {
    2: [['riya', 'I once watched someone use an app for twenty minutes without a word.'], ['riya', 'Then they said: I thought that was the loading screen.'], ['you', 'It was the button?'], ['riya', 'It was the button. Watching beats guessing, every time.']],
    4: [['riya', 'People are polite in interviews and honest in silence.'], ['riya', 'So I leave gaps. I let them fill the quiet.'], ['riya', 'That is where the real answer lives.']],
  },
  dev: {
    2: [['dev', 'Come and see my favourite thing in the whole valley.'], ['dev', 'One colour token. Forty components follow it.'], ['you', 'And if you change it?'], ['dev', 'They all change at once. It is the best feeling in design.']],
    4: [['dev', 'A system is a promise to the next person.'], ['dev', 'Name things clearly, and write down why.'], ['dev', 'Then someone you will never meet can build on it.']],
  },
  asha: {
    2: [['asha', 'I test every screen at arm length, in sunlight.'], ['asha', 'If I squint, a lot of people squint.'], ['you', 'That is a good rule.'], ['asha', 'Accessible design is simply design for more people.']],
    4: [['asha', 'Someone once thanked me for bigger text.'], ['asha', 'They said it was the first time an app felt like it was made for them.'], ['asha', 'I think about that whenever I get tired.']],
  },
  kabir: {
    2: [['kabir', 'My first prototype was held together with duct tape and hope.'], ['kabir', 'It broke in front of the whole team.'], ['you', 'How did that go?'], ['kabir', 'Best day of the project. We found four problems in five minutes.']],
    4: [['kabir', 'I build the ugly version first, on purpose.'], ['kabir', 'Nobody is afraid to criticise it.'], ['kabir', 'And then the good version comes quickly.']],
  },
};
const HEART_PAY = { 2: 60, 4: 120 };
const Hearts = (() => {
  const pending = id => { const ev = HEART_EVENTS[id]; if (!ev) return 0; S.ev = S.ev || {}; return [2, 4].find(l => (S.hearts[id] || 0) >= l && ev[l] && !S.ev[id + l]) || 0; };
  function play(id, level) {
    S.ev[id + level] = true;
    SCRIPTS['heart_' + id + level] = async st => {
      const px = Math.floor((S.x + 8) / T), py = Math.floor((S.y + 12) / T);
      await st.scene(S.map, px, py, { time: S.time, people: [{ id: 'you', x: px - .9, y: py, dir: 'right' }, { id, x: px + .5, y: py, dir: 'left' }] });
      for (const [who, text] of HEART_EVENTS[id][level]) await st.say(text, who);
    };
    Story.play('heart_' + id + level, () => {
      const pay = HEART_PAY[level]; S.coins += pay; if (level === 4) S.inv.seed += 2;
      FX.text(S.x + 8, S.y - 14, '♥ +₹' + pay, '#ff7aa8'); Sound.play('win'); hud(); save();
      toast(`${PEOPLE[id].name} shared something with you. +₹${pay}${level === 4 ? ' and two idea seeds' : ''}`);
    });
  }
  return { pending, play };
})();
(() => {
  const talk0 = talk;
  talk = function (id) {
    if (S.met[id]) { const level = Hearts.pending(id); if (level) return Hearts.play(id, level); }
    return talk0.apply(this, arguments);
  };
})();
