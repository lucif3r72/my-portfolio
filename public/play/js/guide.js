// Works out the single next thing to do, how to do it, and where, from the save state.
const TOUCH = matchMedia('(pointer:coarse)').matches;
const USE = TOUCH ? 'tap <kbd>USE</kbd>' : 'press <kbd>E</kbd>';
const pick = n => TOUCH ? `Tap item <kbd>${n}</kbd>` : `Press <kbd>${n}</kbd>`;

const Guide = {
  step() {
    // quests from another season count as done
    const done = id => { const q = QUESTS.find(q => q.id === id); return !q || (S.q[id] || 0) >= q.goal; };
    const s = (title, how, at = null, slot = null) => ({ title, how, at, slot });
    const plots = Object.entries(S.plots).map(([k, p]) => ({ ...p, at: ['home', ...k.split(',').map(Number)] }));
    const freeSoil = () => {
      for (let y = 13; y < 17; y++) for (let x = 12; x < 20; x++) if (!S.plots[x + ',' + y]) return ['home', x, y];
      return ['home', 12, 13];
    };
    const needSeeds = !S.inv.seed && !plots.some(p => p.stage !== null);
    const buySeeds = () => s('Get more idea seeds', `Visit Raju Kaka at the chai stall, ${USE} and choose <b>Shop</b>.`, ['town', TX(25) - 2, TY(16)]);
    const plant = () => {
      const empty = plots.find(p => p.stage === null);
      if (needSeeds) return buySeeds();
      const dry = plots.find(p => p.stage !== null && p.stage < 4 && !p.wet);
      if (empty && S.inv.seed) return s('Plant an idea seed', `${pick(5)} (Idea Seed). Face the dark soil and ${USE}.`, empty.at, 4);
      if (dry) return s('Water your idea', `${pick(2)} (Water Bottle). Face the planted soil and ${USE}.`, dry.at, 1);
      if (S.inv.seed) return s('Prepare some soil', `${pick(1)} (Pen Tool). Stand by your plot, face a square and ${USE}.`, freeSoil(), 0);
      return null;
    };

    const daily = Daily.step();
    if (daily) return s(...daily);
    const stop = Ride.goal();
    if (stop) return s(Ride.aboard() ? 'Drop off your passenger' : 'Pick up your passenger', `Drive to the yellow ring. ${USE} to park and step out.`, ['town', stop[0], stop[1]]);
    if (!S.walked) return s('Take your first steps', TOUCH ? 'Drag the round joystick on the left.' : 'Move with <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> or the arrow keys. Hold <kbd>Shift</kbd> to run.');
    // an accepted quest takes over the guide until it is handed in
    const id = S.walked && Object.keys(S.run).find(k => !S.side[k]);
    if (id) {
      const quest = BRIEFS[id], i = S.run[id].indexOf(false);
      if (i >= 0) {
        const [map, x, y] = quest.spots[i], mode = MODES[id], moved = drift[id + i];
        const how = mode === 'hidden' ? `It is hidden in ${MAPS[map].name}. Search until it glints, then ${USE}.`
          : mode === 'chase' ? `It keeps blowing away. Run at it and ${USE}.` : mode === 'timed' ? `Run! Reach the ${quest.thing} and ${USE}.` : `Walk to the sparkling ${quest.thing} and ${USE}.`;
        // no arrow to a hidden item once you are in the right area
        const at = mode === 'hidden' && S.map === map ? null : [map, moved ? Math.round(moved.x / 16) : x, moved ? Math.round(moved.y / 16) : y];
        return s(`${quest.title} (${gathered(id)}/3)`, how, at);
      }
      const who = LESSONS[id][0];
      for (const name in MAPS) {
        const n = MAPS[name].npcs.find(n => n.id === who);
        if (n) return s(`Return to ${PEOPLE[who].name}`, `Face them, ${USE} and choose <b>Hand in</b>.`, [name, n.x, n.y]);
      }
    }
    if (S.season === 'winter') return winterStep(s, done);
    if (S.season === 'fall') {
      const step = fallStep(s, done);
      if (step) return step;
    }
    if (S.season === 'summer') {
      if (!done('s_desk')) return s('Set up your freelance desk', `Go to the desk in your room and ${USE}.`, ['room', 7, 3]);
      if (!done('s_leads')) return s('Check the job board', `It stands in the market, marked JOBS. Face it and ${USE}.`, ['town', TX(19), TY(9)]);
      if (!done('s_clients')) {
        const [who, c] = Object.entries(CLIENTS).find(([, c]) => !S.side[c.person.quest]) || [];
        if (who) return s(`Take ${c.person.name}'s job`, `Face ${c.person.name} in the market, ${USE} and choose <b>Quest</b>.`, ['town', c.x, c.y]);
      }
      if (!done('s_rush')) {
        const spot = Seasons.rushSpot();
        if (!spot) return s('Help with the chai rush', `Talk to Raju Kaka, ${USE} and choose <b>Chai rush</b>.`, ['town', TX(25) - 2, TY(16)]);
        return s(`Serve chai (${S.q.s_rush || 0}/5)`, `Reach the waiting customer and ${USE} before the bar empties.`, ['town', spot[0], spot[1]]);
      }
    }
    if (!done('meet')) {
      if (S.map === 'room') return s('Step outside', 'Walk out through the doorway at the bottom of your room.', ['home', 7, 8]);
      return s('Meet Meera in the market', `Take the east road. Walk up to Meera, face them and ${USE}.`, ['town', TX(12), TY(9)]);
    }
    if (!done('plant')) return plant() || buySeeds();
    if (!done('fish')) return s('Catch insights at Thane Creek', S.map === 'creek'
      ? `${pick(3)} (Insight Rod). Face the water, ${USE}, then <b>hold</b> to raise the green bar over the fish.`
      : 'Go through the market and take the south road.', ['creek', CX(15), 12], 2);
    if (!done('friends')) {
      for (const name in MAPS) {
        const n = MAPS[name].npcs.find(n => SKILLS.includes(n.id) && !S.met[n.id]);
        if (n) return s(`Meet ${PEOPLE[n.id].name} (${PEOPLE[n.id].skill})`, `Find them at ${MAPS[name].name}. Face them and ${USE}.`, [name, n.x, n.y]);
      }
    }
    if (!done('bugs')) {
      const b = bugs[0];
      if (S.energy < 30) return s('Recover your energy', `Select chai (<kbd>6</kbd>) or an insight (<kbd>7</kbd>) and ${USE}, or sleep at home.`, null, S.inv.chai ? 5 : 6);
      return s('Clear the Bug Cave', S.map === 'cave'
        ? `${pick(4)} (Debugger). Face a bug and ${USE}. Each bug takes two hits.`
        : 'Take the north road out of the market.', b ? ['cave', Math.round(b.x / 16), Math.round(b.y / 16)] : ['cave', 11, 8], 3);
    }
    if (S.inv.project) return s('Deliver your project', `Take it to the delivery box beside your house and ${USE}.`, ['home', 11, 10]);
    const ripe = plots.find(p => p.stage === 4);
    if (ripe) return s('Harvest your project', `Face the golden crop and ${USE}.`, ripe.at);
    if (!S.ended) {
      const dry = plots.some(p => p.stage !== null && !p.wet);
      if (dry || needSeeds || !plots.some(p => p.stage !== null)) return plant() || buySeeds();
      return s('Sleep so your ideas grow', `Go to your bed and ${USE}. Water again each morning. Four watered nights ripens an idea.`, ['room', 3, 4]);
    }
    return s('Explore freely', 'Take quests from villagers with a purple speech bubble, find the hidden design notes and make friends.');
  },
};
