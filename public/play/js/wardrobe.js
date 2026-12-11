// New clothes for every chapter: each season starts with a fresh outfit.
// The player can still restyle anything from Menu > Change my look.
const WARDROBE = {
  summer: { outfit: 'shorts', shirt: '#f2c14e', name: 'a tee and shorts for the Mumbai summer', hat: ['beanie'] },
  fall: { outfit: 'jacket', shirt: '#c8702a', name: 'a jacket for the Werq Labs studio', hat: ['beanie'] },
  winter: { outfit: 'sweater', shirt: '#b3392f', name: 'a warm sweater and beanie for launch season', hat: [], wear: 'beanie' },
};
(() => {
  const dress = (season, start) => function () {
    const w = WARDROBE[season];
    {
      S.look.outfit = w.outfit; S.look.shirt = w.shirt;
      if (w.hat.includes(S.look.hat)) S.look.hat = 'none';
      if (w.wear && (S.look.hat === 'none' || S.look.hat === 'cap')) S.look.hat = w.wear;
    }
    start.apply(this, arguments);
    // once the opening scene is over, mention the change
    const wait = setInterval(() => { if (!Story.active()) { clearInterval(wait); toast('New clothes: ' + w.name); } }, 500);
    setTimeout(() => clearInterval(wait), 60000);
  };
  startSummer = dress('summer', startSummer);
  startFall = dress('fall', startFall);
  startWinter = dress('winter', startWinter);
})();
