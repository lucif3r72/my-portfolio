// Story content. Edit this file to change names, lines, quests and links.
const SITE = 'https://uxraw.vercel.app';
const CONTACT = { email: 'nadiruxdesign@gmail.com', linkedin: 'https://www.linkedin.com/in/lucif3r72/' };

const PEOPLE = {
  meera: { name: 'Meera', skill: 'UX Strategy', look: { gender: 'female', skin: '#d99a6c', hair: '#3a1f2b', shirt: '#7b61ff', pants: '#35304f', style: 'bun', glasses: 'round', outfit: 'scarf', eyes: '#6b3f1d' },
    bio: 'Understands users and systems before proposing anything.',
    lines: ['The brief is not the problem. Dig until you find the real one.', 'Strategy without research is just opinion.', 'Discover, Define, Design, Deliver. Water an idea every day and it goes through all four.'], quest: 'journey' },
  riya: { name: 'Riya', skill: 'UX Research', look: { gender: 'female', skin: '#f0c7a0', hair: '#a0481c', shirt: '#1fa38a', pants: '#2f6f8c', style: 'long', outfit: 'skirt', eyes: '#3f8a4e' },
    bio: 'User behaviour, business goals and the gaps between them.',
    lines: ['Insights swim in Thane Creek. Cast your insight rod and be patient.', 'Research is not overhead. It is the foundation.', 'Ask what people did, not what they would do.'], quest: 'research' },
  dev: { name: 'Dev', skill: 'Design Systems', look: { skin: '#b97a50', hair: '#17121f', shirt: '#e0842b', pants: '#3f4a30', style: 'spiky', beard: 'full', outfit: 'hoodie', eyes: '#4a2c20' },
    bio: 'Reusable components, defined tokens, documented patterns.',
    lines: ['Change one token and every component follows. Lovely.', 'Build systems that outlast the brief.', 'A button made twice is a component waiting to happen.'], quest: 'system' },
  asha: { name: 'Asha', skill: 'Accessibility', look: { gender: 'female', skin: '#a96b48', hair: '#241509', shirt: '#d9487a', pants: '#5a2f5c', style: 'bob', glasses: 'square', outfit: 'skirt', eyes: '#4a2c20' },
    bio: 'WCAG-minded design that everyone can actually use.',
    lines: ['Pretty is not enough. Can everyone read it?', 'Colour alone should never carry the message.', 'Test contrast early. It is cheap then.'], quest: 'contrast' },
  kabir: { name: 'Kabir', skill: 'Prototyping', look: { skin: '#e8b48a', hair: '#7a4a24', shirt: '#2f78c4', pants: '#2b2b38', style: 'short', hat: 'cap', glasses: 'none', eyes: '#2f78c4' },
    bio: 'Builds to test, not to impress. Handy with HTML, CSS and JavaScript.',
    lines: ['Prototypes should ask the hard questions early.', 'The Bug Cave is north of the market. Take your Debugger.', 'Design it, then make it real in the browser.'], quest: 'prototype' },
  raju: { name: 'Raju Kaka', skill: 'Chai Stall', look: { skin: '#b5764c', hair: '#c9c4bd', shirt: '#4f9a3a', pants: '#8a7a58', style: 'short', beard: 'mustache', hat: 'topi', outfit: 'apron', eyes: '#4a2c20' },
    bio: 'Sells idea seeds and cutting chai.',
    lines: ['Cutting chai makes every friendship faster. Gift one!', 'Idea seeds, fresh this morning.'], quest: 'sign', shop: true },
};

const QUESTS = [
  { id: 'meet', text: 'Meet Meera in the market', goal: 1 },
  { id: 'plant', text: 'Water 3 idea seeds in your plot', goal: 3 },
  { id: 'fish', text: 'Catch 3 insights at the creek', goal: 3 },
  { id: 'friends', text: 'Meet all 5 skills', goal: 5 },
  { id: 'bugs', text: 'Squash 6 bugs in the Bug Cave', goal: 6 },
  { id: 'ship', text: 'Put a grown project in the delivery box', goal: 1 },
];
const SIDE = {
  journey: 'Meera: Map the chai journey', research: 'Riya: Observe the market', system: 'Dev: Build a mini design system',
  contrast: 'Asha: Make the clinic sign readable', prototype: 'Kabir: Prototype a chai app', sign: 'Raju Kaka: Redesign the stall sign',
};

const FUTURE = [
  ['WeCare redesign', 'we-care-aesm', 'An accessible wellness app for 80,000+ seafarers and staff.'],
  ['AESM TAP', 'aesm-tap', '10+ paper forms and 3 platforms became one hiring portal.'],
  ['SIAA', 'siaa', 'An AI-assisted applicant tracking system.'],
  ['Uberheal', 'uberheal', 'A role-based healthcare operations platform.'],
  ['En-Blocs', 'en-blocs', 'A three-portal collective-sale platform for Singapore.'],
  ['AGEES', 'agees', 'Consulting website: bookings up 40%.'],
];

const pairs = (...v) => v.map(x => Array.isArray(x) ? x : [x, x]);
const LOOKS = {
  skin: pairs(['#f0c7a0', 'Fair'], ['#e8b48a', 'Light'], ['#d99a6c', 'Wheat'], ['#b97a50', 'Tan'], ['#8d5a3b', 'Brown'], ['#6a4029', 'Deep']),
  eyes: pairs(['#2a1a24', 'Black'], ['#6b3f1d', 'Brown'], ['#2f78c4', 'Blue'], ['#3f8a4e', 'Green'], ['#7b61ff', 'Violet']),
  style: pairs(['short', 'Tousled'], ['spiky', 'Spiky'], ['curly', 'Curly'], ['afro', 'Afro'], ['quiff', 'Quiff'], ['bob', 'Bob'], ['long', 'Long'], ['bun', 'Bun'], ['pony', 'Ponytail'], ['braid', 'Braid'], ['twin', 'Pigtails']),
  hair: pairs(['#17121f', 'Black'], ['#3a2318', 'Dark brown'], ['#7a3d1d', 'Auburn'], ['#c98a3a', 'Blonde'], ['#8a8a92', 'Silver'], ['#2f6fb0', 'Blue'], ['#a03a8c', 'Plum']),
  beard: pairs(['none', 'None'], ['stubble', 'Stubble'], ['mustache', 'Mustache'], ['goatee', 'Goatee'], ['full', 'Full']),
  top: pairs(['tee', 'T-shirt'], ['shirt', 'Shirt'], ['hoodie', 'Hoodie'], ['kurta', 'Kurta']),
  shirt: pairs(['#2b2b38', 'Charcoal'], ['#f1ead8', 'Cream'], ['#d9483b', 'Red'], ['#e0842b', 'Orange'], ['#4f9a3a', 'Green'], ['#2f78c4', 'Blue'], ['#7b61ff', 'Violet'], ['#d9487a', 'Pink']),
  pants: pairs(['#3d4a6b', 'Denim'], ['#2b2b38', 'Black'], ['#8a7a58', 'Khaki'], ['#5a3a30', 'Brown'], ['#dad5c8', 'White']),
  shoes: pairs(['#3a2a22', 'Brown'], ['#f4f4f4', 'White'], ['#d9483b', 'Red'], ['#17171f', 'Black']),
  glasses: pairs(['none', 'None'], ['square', 'Square'], ['round', 'Round'], ['shades', 'Shades']),
  hat: pairs(['none', 'None'], ['cap', 'Cap'], ['beanie', 'Beanie'], ['phones', 'Headphones']),
  bag: pairs(['none', 'None'], ['#a8683a', 'Tan'], ['#35566b', 'Teal'], ['#b3392f', 'Red']),
};

LOOKS.outfit = pairs(['overalls', 'Overalls'], ['hoodie', 'Hoodie'], ['skirt', 'Skirt'], ['scarf', 'Scarf'], ['kurta', 'Kurta'], ['jacket', 'Jacket'], ['blazer', 'Blazer'], ['sweater', 'Sweater'], ['shorts', 'Tee and shorts']);

// Which choices suit each gender, and where a new character of that gender starts.
const GENDERS = {
  male: { allow: { style: ['short', 'spiky', 'curly', 'afro', 'quiff'], beard: ['none', 'stubble', 'mustache', 'goatee', 'full'], outfit: ['overalls', 'hoodie', 'kurta', 'jacket', 'blazer', 'sweater', 'shorts'] },
    start: { style: 'short', beard: 'full', outfit: 'overalls' } },
  female: { allow: { style: ['long', 'bob', 'bun', 'pony', 'braid', 'twin', 'curly', 'afro', 'short'], beard: ['none'], outfit: ['skirt', 'overalls', 'scarf', 'hoodie', 'kurta', 'jacket', 'blazer', 'sweater', 'shorts'] },
    start: { style: 'long', beard: 'none', outfit: 'skirt' } },
};
const choicesFor = (key, gender) => LOOKS[key].filter(([value]) => !GENDERS[gender].allow[key] || GENDERS[gender].allow[key].includes(value));

// Hidden design notes: [map, tile x, tile y, text]. A reason to explore every corner.
const NOTES = [
  ['home', 25, 5, 'Design starts with understanding people, not screens.'],
  ['home', 3, 17, 'The brief is not the problem. Dig for the real one.'],
  ['town', 30, 5, 'A design system should outlast the brief.'],
  ['town', 5, 19, 'Contrast is not decoration. It is access.'],
  ['creek', 21, 13, 'Prototype to ask hard questions early.'],
  ['cave', 21, 4, 'Handoff is not the end. Edge cases appear in the wild.'],
];

const Level = {
  build() {
    const put = (map, prop, x, y, w, label, lines) => obj(MAPS[map], () => Art.prop(prop), x, y, w, 1, lines && (() => say(null, lines)), label);
    obj(MAPS.room, () => Art.prop('mirror'), 4, 3, 1, 1, () => creator(() => { closeModal(); save(); }, null), 'Change your look');
    put('town', 'auto', 28, 15, 2, 'Auto rickshaw', ['The meter is off, as usual.', 'A good journey map would start right here: hail, haggle, ride, pay.']);
    put('town', 'bench', 9, 10, 2, 'Bench', ['You sit for a moment and sketch the commuters. Every one of them is a user with somewhere to be.']);
    put('town', 'sign', 19, 20, 1, 'Signpost', ['South: Thane Creek. Cast your Insight Rod into the water.']);
    put('home', 'sign', 21, 15, 1, 'Plot sign', ['Your idea plot: Pen, then Seed, then Water. Sleep, and water again tomorrow.']);
    put('home', 'sign', 27, 10, 1, 'Signpost', ['East: Chai Market.']);
    put('creek', 'boat', 6, 13, 3, 'Fishing boat', null);
    put('creek', 'bench', 21, 7, 2, 'Bench', ['The tide is slow. Good research is slow too.']);
    [[2, 4], [21, 13], [14, 3], [2, 13]].forEach(([x, y]) => put('cave', 'crystal', x, y, 1, 'Crystal', ['It glows like a monitor at 2 am before a launch.']));
  },
};

// Thane Creek is planned 30 tiles wide, then given two spare columns at each of
// these places. CX turns a planned column into the real one.
const CREEK_GAPS = [5, 9, 13, 17, 20, 25];
const CX = x => x + 2 * CREEK_GAPS.filter(gap => x >= gap).length;

// Chai Market is planned 34 x 22, then given spare columns and rows (two each).
const TOWN_COLS = [4, 12, 16, 20, 24, 30], TOWN_ROWS = [10, 14, 19];
const TX = x => x + 2 * TOWN_COLS.filter(gap => x >= gap).length;
const TY = y => y + 2 * TOWN_ROWS.filter(gap => y >= gap).length;

// The home plot gets spare columns for the farm and ranch.
const HOME_GAP = 22, HOME_ADD = 12;
const HX = x => x >= HOME_GAP ? x + HOME_ADD : x;
