// Car Dealer Empire - game rules. No graphics or browser code in here, so it can be tested in Node.
// All money is integer cents. Every command checks everything first, then changes state.

export const VERSION = 2, YEAR = 2026, DAY = 720, STEP = 5; // one business day = 720 game minutes (8am-8pm)
export const $c = d => Math.round(d * 100);
export const usd = c => (c < 0 ? '-$' : '$') + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r50 = c => Math.round(c / 5000) * 5000;

export const PARTS = { ext: 'Body', int: 'Interior', eng: 'Engine', trans: 'Transmission', tire: 'Tires' };
const WEIGHT = { ext: .25, int: .15, eng: .30, trans: .20, tire: .10 };
const UNIT = { ext: 4, int: 3, eng: 5, trans: 5, tire: 2 }; // dollars per condition point, before class multiplier
export const CLASSES = {
  econ:    { n: 'Economy', mult: 1,   tow: 100, tier: 1 },
  truck:   { n: 'Truck / SUV', mult: 4, tow: 180, tier: 1 },
  classic: { n: 'Classic', mult: 7,   tow: 220, tier: 2 },
  sport:   { n: 'Sports / Muscle', mult: 8, tow: 250, tier: 3 },
  exotic:  { n: 'Exotic', mult: 26,   tow: 400, tier: 4 },
  hyper:   { n: 'Hypercar', mult: 100, tow: 500, tier: 5 },
};
const M = (id, n, cls, body, base, y0, y1) => ({ id, n, cls, body, base: $c(base), y0, y1 });
export const MODELS = Object.fromEntries([
  M('dart', 'Pico Dart', 'econ', 'hatch', 15000, 2006, 2021), M('penny', 'Orrin Penny', 'econ', 'hatch', 13000, 2004, 2019),
  M('civet', 'Tandry Civet', 'econ', 'sedan', 18500, 2005, 2021), M('lark', 'Orrin Lark', 'econ', 'sedan', 17000, 2003, 2020),
  M('metro', 'Halden Metro', 'econ', 'sedan', 16000, 2005, 2020), M('porter', 'Solva Porter', 'econ', 'wagon', 19500, 2006, 2021),
  M('volt', 'Pico Spark EV', 'econ', 'hatch', 27000, 2016, 2025), M('regal', 'Halden Marquis', 'econ', 'sedan', 24000, 2004, 2018),
  M('ox', 'Dunmore Ox', 'truck', 'pickup', 42000, 2008, 2022), M('timber', 'Ridgeway Timber', 'truck', 'pickup', 55000, 2010, 2023),
  M('summit', 'Ridgeway Summit', 'truck', 'suv', 48000, 2008, 2022), M('trail', 'Halden Trailhand', 'truck', 'suv', 39000, 2007, 2021),
  M('hauler', 'Dunmore Hauler', 'truck', 'van', 36000, 2008, 2022),
  M('rover', 'Ridgeway Pathmaker', 'truck', 'suv', 62000, 2014, 2024),
  M('moon', "Dunmore Moonliner", 'classic', 'classic', 46000, 1955, 1959), M('jack', "Vantor Thunderjack", 'classic', 'muscle', 68000, 1967, 1971),
  M('woods', "Halden Woodsman", 'classic', 'wagon', 34000, 1948, 1953),
  M('bel', 'Orrin Bel Vista', 'classic', 'classic', 38000, 1953, 1957), M('farm', 'Dunmore Farmhand', 'classic', 'pickup', 31000, 1952, 1966), M('sprite', 'Solva Songbird', 'classic', 'roadster', 44000, 1959, 1967),
  M('riot', 'Vantor Riot', 'sport', 'muscle', 52000, 2012, 2024), M('brute', 'Vantor Brute', 'sport', 'muscle', 78000, 2014, 2025),
  M('kestral', 'Kessen K9', 'sport', 'coupe', 64000, 2012, 2025), M('spry', 'Solva Spry', 'sport', 'roadster', 41000, 2013, 2025),
  M('ronin', 'Tandry Ronin', 'sport', 'coupe', 47000, 1994, 2002),
  M('notte', 'Aurelio Notte', 'exotic', 'coupe', 185000, 2015, 2025), M('falco', 'Aurelio Volante', 'exotic', 'exotic', 230000, 2015, 2025),
  M('mantis', 'Corvane Mantis', 'exotic', 'exotic', 265000, 2016, 2026),
  M('zenith', 'Corvane Zenith', 'hyper', 'exotic', 780000, 2019, 2026), M('umbra', 'Nyx Umbra', 'hyper', 'exotic', 1100000, 2020, 2026),
].map(m => [m.id, m]));

// Spec sheets for car people: engine, horsepower, 0-60 seconds, drive, and a line of character.
export const SPEC = {
  dart: ['1.6L inline-4', 118, 9.8, 'FWD', 'Cheap, cheerful and impossible to kill.'], penny: ['1.2L inline-3', 92, 12.1, 'FWD', 'Every town has one. Usually beige.'], civet: ['2.0L inline-4', 158, 8.2, 'FWD', 'The sensible choice, and it knows it.'],
  lark: ['1.8L inline-4', 132, 9.3, 'FWD', 'Somebody\'s first car, somewhere, every day.'], metro: ['1.8L inline-4', 140, 9.1, 'FWD', 'Taxi drivers swear by them.'], porter: ['2.4L inline-4', 170, 8.8, 'AWD', 'Room for the dog, the kids and the canoe.'],
  volt: ['Electric motor', 201, 6.9, 'FWD', 'Quiet, quick and full of cables.'], regal: ['4.6L V8', 239, 7.8, 'RWD', 'A sofa with a V8. Grandpa kept it garaged.'], ox: ['5.3L V8', 355, 6.8, '4WD', 'Pulls stumps, boats and small buildings.'],
  timber: ['3.5L twin-turbo V6', 400, 5.9, '4WD', 'Work boots on Monday, chrome on Sunday.'], summit: ['3.6L V6', 295, 7.2, 'AWD', 'Three rows and a cupholder for everyone.'], trail: ['4.0L V6', 270, 7.9, '4WD', 'Mud is a feature.'], hauler: ['3.0L diesel', 188, 11, 'RWD', 'If it fits, it ships.'],
  rover: ['5.0L supercharged V8', 518, 5.1, '4WD', 'Climbs mountains, mostly parks at malls.'], moon: ['283 V8, 4-barrel', 220, 9.9, 'RWD', 'Tail fins you could hang laundry on.'], jack: ['426 V8, dual quad', 425, 5.6, 'RWD', 'Woke up the whole block in 1969, still does.'],
  woods: ['Flathead V8', 100, 18, 'RWD', 'Real timber sides. Surfboard not included.'], bel: ['265 V8', 162, 11.4, 'RWD', 'Two-tone paint and Friday night cruising.'], farm: ['235 straight-6', 112, 19, 'RWD', 'Hauled hay for forty years without a complaint.'], sprite: ['1.8L straight-4', 95, 12.2, 'RWD', 'Top down, scarf on, leaks a little oil.'],
  riot: ['5.0L V8', 460, 4.4, 'RWD', 'Loud on purpose.'], brute: ['6.2L supercharged V8', 707, 3.6, 'RWD', 'Eats tires for breakfast.'], kestral: ['3.0L twin-turbo flat-6', 443, 3.7, 'AWD', 'Handles like it reads your mind.'], spry: ['2.0L inline-4', 181, 6.1, 'RWD', 'Proof that light beats powerful.'], ronin: ['2.6L twin-turbo straight-6', 320, 4.9, 'AWD', 'A nineties poster car. Tuners cry over these.'],
  notte: ['6.0L V12', 565, 4.2, 'RWD', 'Built for crossing countries after dark.'], falco: ['4.4L twin-turbo V8', 661, 3, 'RWD', 'Sounds like opera at nine thousand rpm.'], mantis: ['5.2L V10', 631, 2.9, 'AWD', 'All angles, no apologies.'], zenith: ['4.0L hybrid V8', 986, 2.5, 'AWD', 'One of five hundred ever built.'], umbra: ['8.0L quad-turbo W16', 1479, 2.4, 'AWD', 'Faster than most small airplanes.'],
};
export const TIERS = [null,
  { n: 'Driveway',             price: 0,          cap: 2,   sales: 0,   rep: 0,  reserve: 0,         traffic: 5,  over: 0,         slots: 0,  npc: 2 },
  { n: 'Roadside Lot',         price: $c(25000),  cap: 6,   sales: 10,  rep: 15, reserve: $c(5000),  traffic: 8,  over: $c(150),   slots: 2,  npc: 4 },
  { n: 'Independent Dealer',   price: $c(100000), cap: 15,  sales: 35,  rep: 35, reserve: $c(20000), traffic: 14, over: $c(450),   slots: 5,  npc: 6 },
  { n: 'Regional Showroom',    price: $c(350000), cap: 35,  sales: 100, rep: 55, reserve: $c(60000), traffic: 24, over: $c(1200),  slots: 9,  npc: 8 },
  { n: 'Luxury Showroom',      price: $c(1500000), cap: 60, sales: 250, rep: 75, reserve: $c(200000), traffic: 40, over: $c(3500), slots: 14, npc: 10 },
  { n: 'Empire Campus',        price: $c(5000000), cap: 150, sales: 600, rep: 90, reserve: $c(600000), traffic: 70, over: $c(10000), slots: 24, npc: 14 },
];
export const ROLES = {
  sales:   { n: 'Salesperson', wage: $c(100), d: 'Closes deals you do not take, down to your price floor. Earns 5% of profit. Unlocks offline sales.' },
  detail:  { n: 'Detailer', wage: $c(80), d: 'Cleans every car you bring in.' },
  mech:    { n: 'Mechanic', wage: $c(150), d: 'Repairs unlisted cars at parts cost. Earns service income from the Independent Dealer up.' },
  photo:   { n: 'Photographer', wage: $c(75), d: 'Better listing photos bring 10% more buyers.' },
  smgr:    { n: 'Sales manager', wage: $c(350), d: 'Prices and lists ready cars for you.', tier: 3 },
  fin:     { n: 'Finance manager', wage: $c(250), d: 'Doubles your financing commission.', tier: 3 },
  buyer:   { n: 'Buyer', wage: $c(200), d: 'Buys one car each morning, inside your spending limit.', tier: 3 },
  gm:      { n: 'General manager', wage: $c(500), d: 'Cuts running costs 20% and sharpens your sales team.', tier: 4 },
};
export const ADS = {
  flyer:  { n: 'Flyers', cost: $c(120), days: 1, x: 1.25, tier: 1 },
  radio:  { n: 'Radio spot', cost: $c(900), days: 3, x: 1.45, tier: 2 },
  social: { n: 'Social campaign', cost: $c(3200), days: 5, x: 1.65, tier: 3 },
  tv:     { n: 'TV commercial', cost: $c(15000), days: 7, x: 1.9, tier: 4 },
};
export const MODS = {
  paint: { n: 'New paint', cost: 260, f: .5 }, wheels: { n: 'Alloy wheels', cost: 320, f: .7 },
  tint: { n: 'Window tint', cost: 110, f: .6 }, spoiler: { n: 'Rear spoiler', cost: 180, f: .4 },
};
export const PREMIUM = ['#7a1fd1', '#00b8a9', '#ff4fa0', '#b7f04a', '#1a1a1f', '#c9a24b', '#0f3d8c', '#e8e4da'];
export const COLORS = ['#f0443c', '#fbfaf5', '#2b2f3a', '#2f7fe0', '#aab4bf', '#25a36b', '#ffc02e', '#ff7f32', '#8d3b63', '#6cc7d6'];
const PROFILES = {
  bargain:  { n: 'Bargain hunter', w: 18, will: [.90, 1.0], bud: [.9, 1.08], open: [.75, .85], pat: [75, 100], like: ['econ'] },
  first:    { n: 'First-time buyer', w: 20, will: [.94, 1.06], bud: [.92, 1.15], open: [.82, .92], pat: [75, 95], like: ['econ'] },
  family:   { n: 'Family shopper', w: 18, will: [.95, 1.08], bud: [.98, 1.25], open: [.82, .92], pat: [80, 100], like: ['truck', 'econ'] },
  fan:      { n: 'Enthusiast', w: 14, will: [1.0, 1.15], bud: [1.0, 1.3], open: [.82, .93], pat: [75, 95], like: ['sport', 'classic'] },
  wealthy:  { n: 'Wealthy buyer', w: 8, will: [1.02, 1.15], bud: [1.2, 1.7], open: [.85, .95], pat: [70, 85], like: ['exotic', 'hyper', 'classic', 'sport'] },
  rush:     { n: 'Buyer in a hurry', w: 12, will: [.98, 1.12], bud: [.98, 1.2], open: [.88, .95], pat: [70, 76], like: [] },
  loyal:    { n: 'Repeat customer', w: 10, will: [1.0, 1.1], bud: [1.0, 1.25], open: [.88, .95], pat: [90, 100], like: [] },
};
const FIRST = 'Dana Marcus Priya Leon Tessa Omar Nina Walt Gloria Hank Imani Theo Ruth Carlos Bea Sam Yuki Andre Holly Pete Farah Gus Lena Mo Jade Ivan Rosa Eli Kim Troy'.split(' ');
const LAST = 'Alvarez Booker Chen Dorsey Ellis Fuentes Grant Hayes Iverson Jacobs Keller Lowe Mendez Novak Ortiz Pruitt Quinn Reyes Shaw Tran'.split(' ');
const DEFECTS = [['Leaking head gasket', 'eng', 260], ['Weak alternator', 'eng', 120], ['Slipping clutch', 'trans', 240], ['Worn brake lines', 'tire', 130],
  ['Rusty subframe', 'ext', 280], ['Dead air conditioning', 'int', 150], ['Failing fuel pump', 'eng', 140], ['Rough gearbox', 'trans', 190]];
const EVENTS = [
  { id: 'truck', n: 'Truck season', d: 'Trucks and SUVs are worth 15% more.', cls: { truck: 1.15 }, days: 3 },
  { id: 'show', n: 'Car show weekend', d: 'Classics and sports cars are worth 12% more.', cls: { classic: 1.12, sport: 1.12 }, days: 2 },
  { id: 'gas', n: 'Gas prices jump', d: 'Economy cars up 12%, trucks down 6%.', cls: { econ: 1.12, truck: .94 }, days: 3 },
  { id: 'slow', n: 'Slow week', d: '15% fewer shoppers in town.', leads: .85, days: 2 },
  { id: 'surge', n: 'Great reviews', d: '30% more shoppers for a while.', leads: 1.3, days: 2 },
  { id: 'exotic', n: 'Celebrity in town', d: 'Exotics and hypercars are worth 12% more.', cls: { exotic: 1.12, hyper: 1.12 }, days: 3, tier: 4 },
];
const GOALS = [
  { id: 'sell', n: 'Sell {q} cars', stat: 'sold', q: t => t < 2 ? 2 : 3 + t, cash: 250 },
  { id: 'gross', n: 'Earn {$} in sales profit', stat: 'gross', q: t => $c([0, 800, 2500, 8000, 25000, 90000, 250000][t]), cash: 300 },
  { id: 'jobs', n: 'Finish {q} repair or cleaning jobs', stat: 'jobs', q: t => 2 + t, cash: 200 },
  { id: 'inspect', n: 'Fully inspect {q} auction cars', stat: 'inspected', q: () => 3, cash: 150 },
  { id: 'restore', n: 'Bring a car to 90% condition', stat: 'restored', q: () => 1, cash: 350 },
  { id: 'order', n: 'Fill {q} customer order', stat: 'orders', q: () => 1, cash: 450 },
  { id: 'trade', n: 'Complete {q} trade-in', stat: 'trades', q: () => 1, cash: 500, tier: 2 },
];

// ---------- random numbers (seeded, saved with the game) ----------
export function rnd(s) { let t = (s.rng = (s.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const rr = (s, a, b) => a + (b - a) * rnd(s), ri = (s, a, b) => Math.floor(rr(s, a, b + 1)), pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
const wpick = (s, list, w) => { let x = rnd(s) * list.reduce((t, i) => t + w(i), 0); for (const i of list) if ((x -= w(i)) < 0) return i; return list.at(-1); };
const id = (s, p) => p + (++s.seq);
// Weekly goals run for seven game days.
const WEEKLY = [
  { id: 'wsell', n: 'Sell {q} cars this week', stat: 'sold', q: t => [0, 8, 14, 22, 34, 50, 70][t], cash: 1500 }, { id: 'wgross', n: 'Earn {$} in profit this week', stat: 'gross', q: t => $c([0, 6000, 18000, 60000, 180000, 600000, 1800000][t]), cash: 1800 },
  { id: 'worder', n: 'Fill {q} customer orders', stat: 'orders', q: () => 4, cash: 1600 }, { id: 'wrestore', n: 'Bring {q} cars to 90% condition', stat: 'restored', q: t => 3 + t, cash: 1400 }, { id: 'winspect', n: 'Check over {q} cars', stat: 'inspected', q: () => 12, cash: 900 },
];
export const RANKS = ['Rookie', 'Driveway Dealer', 'Bargain Hunter', 'Wrench Turner', 'Smooth Talker', 'Lot Boss', 'Deal Maker', 'Auction Shark', 'Showroom Star', 'Road King', 'Car Baron', 'Auto Legend', 'Dealer Emperor'];
export const rankName = l => RANKS[Math.min(RANKS.length - 1, Math.floor((l - 1) / 2))];
const totalXp = s => Object.values(s.skills).reduce((a, b) => a + b, 0);
export const rankXp = l => l <= 1 ? 0 : Math.round(60 * Math.pow(l - 1, 2.35)); // total experience needed for a level
export const rankOf = x => { let l = 1; while (l < 99 && x >= rankXp(l + 1)) l++; return l; };
export const rank = s => { const x = totalXp(s), l = rankOf(x); return { l, name: rankName(l), k: Math.min(1, (x - rankXp(l)) / (rankXp(l + 1) - rankXp(l))) }; };
export const scale = s => [0, 1, 2.5, 7, 20, 60, 160][s.tier]; // rewards keep pace with your business
export const TROPHIES = [
  ['first', 'First of many', 'Sell your first car', 'sold', 1, 150], ['ten', 'Double digits', 'Sell 10 cars', 'sold', 10, 600], ['fifty', 'Regular dealer', 'Sell 50 cars', 'sold', 50, 3000], ['two50', 'Volume king', 'Sell 250 cars', 'sold', 250, 20000], ['thousand', 'One thousand keys', 'Sell 1,000 cars', 'sold', 1000, 150000],
  ['best2', 'Nice flip', 'Make $2,000 on one car', 'best', $c(2000), 300], ['best10', 'Big fish', 'Make $10,000 on one car', 'best', $c(10000), 1500], ['best100', 'Whale', 'Make $100,000 on one car', 'best', $c(100000), 12000], ['mil', 'Millionaire', 'Earn $1 million in total profit', 'gross', $c(1000000), 25000],
  ['fix25', 'Grease monkey', 'Finish 25 repair or cleaning jobs', 'jobs', 25, 500], ['fix200', 'Master mechanic', 'Finish 200 jobs', 'jobs', 200, 6000], ['rest5', 'Good as new', 'Bring 5 cars to 90% condition', 'restored', 5, 800], ['rest40', 'Restoration artist', 'Bring 40 cars to 90% condition', 'restored', 40, 8000],
  ['look20', 'Sharp eye', 'Check over 20 cars', 'inspected', 20, 400], ['trade10', 'Horse trader', 'Complete 10 trade-ins', 'trades', 10, 1500], ['ord5', 'On a mission', 'Fill 5 customer orders', 'orders', 5, 900], ['ord40', 'They always call you', 'Fill 40 customer orders', 'orders', 40, 10000],
  ['show1', 'Best in show', 'Win a car show', 'showWins', 1, 1000], ['show10', 'Show legend', 'Win 10 car shows', 'showWins', 10, 15000], ['gold3', 'Hot laps', 'Earn 3 gold medals at the test track', 'golds', 3, 1000], ['gold12', 'Track record', 'Earn 12 gold medals', 'golds', 12, 8000],
  ['book10', 'Collector', 'Own 10 different models', 'models', 10, 1200], ['book30', 'Car encyclopedia', 'Own every model', 'models', 30, 60000], ['keep5', 'Private collection', 'Keep 5 cars in your own garage', 'kept', 5, 4000],
].map(([id, n, d, stat, q, cash]) => ({ id, n, d, stat, q, cash }));
export const trophyValue = (s, t) => t.stat === 'models' ? Object.keys(s.book).length : t.stat === 'kept' ? Object.keys(s.garage).length : s.stats[t.stat] || 0;
export const DECOR = {
  lights: { n: 'String lights', cost: 900 }, balloons: { n: 'Balloon arch', cost: 1600 }, palms: { n: 'Palm trees', cost: 2800 }, tube: { n: 'Wacky tube man', cost: 4500 }, flag: { n: 'Giant flagpole', cost: 7500 }, coffee: { n: 'Coffee cart', cost: 12000 },
};
export const THEMES = { classic: 'Classic red', midnight: 'Midnight blue', mint: 'Mint diner', sunset: 'Sunset strip', gold: 'Gold label' };
export const FINISH = { gloss: 'Gloss', metal: 'Metallic', pearl: 'Pearl', matte: 'Matte' };
export const GCAP = [0, 1, 2, 4, 6, 8, 10]; // private garage spaces by property
const say = (s, k, text, x) => { s.ev.push({ k, text, ...x }); if (s.ev.length > 60) s.ev.shift(); };
const ok = d => ({ ok: true, ...d }), no = error => ({ ok: false, error });

// ---------- money ----------
function post(s, kind, amt, note) {
  if (!Number.isInteger(amt)) throw Error('ledger amount must be whole cents');
  if (s.cash + amt < 0) throw Error('cash cannot go below zero');
  s.cash += amt; s.sum += amt;
  s.ledger.push({ id: id(s, 'L'), d: s.day, k: kind, a: amt, n: note }); if (s.ledger.length > 250) s.ledger.shift();
  s.today[kind] = (s.today[kind] || 0) + amt;
}

// ---------- skills ----------
export const SKILLS = { neg: 'Negotiation', app: 'Appraisal', mech: 'Mechanics', mkt: 'Marketing', mgmt: 'Management' };
export const level = xp => Math.floor(Math.pow(xp / 100, 2 / 3) + 1e-9);
export const levelXp = l => Math.round(100 * Math.pow(l, 1.5));
export const lvl = (s, k) => level(s.skills[k]);
function xp(s, k, n) {
  const a = lvl(s, k), b = rankOf(totalXp(s)); s.skills[k] += n; if (lvl(s, k) > a) say(s, 'level', `${SKILLS[k]} is now level ${lvl(s, k)}`);
  const c = rankOf(totalXp(s)); if (c > b) { const cash = $c(Math.round((100 + 75 * c) * scale(s) / 10) * 10); post(s, 'goal', cash, `Level ${c} reward`); say(s, 'rank', `Level ${c}: ${rankName(c)}`, { l: c, name: rankName(c), cash, isNew: rankName(c) !== rankName(b) }); }
}
const eff = (s, k) => Math.min(1, lvl(s, k) / 20); // full effect at level 20

// ---------- vehicles ----------
export const cls = v => CLASSES[MODELS[v.m].cls];
export const label = v => `${v.year} ${MODELS[v.m].n}`;
export const score = v => Object.keys(WEIGHT).reduce((t, p) => t + WEIGHT[p] * v.c[p], 0);
export const openDefects = v => v.defects.filter(d => !d.fixed);
export const known = v => openDefects(v).filter(d => d.found);

function makeVehicle(s, o = {}) {
  const tier = s.tier, m = o.model ? MODELS[o.model] : (() => {
    const w = { econ: [0, 72, 40, 22, 12, 6, 4][tier], truck: [0, 28, 42, 34, 26, 18, 14][tier], classic: [0, 0, 18, 16, 14, 14, 12][tier], sport: [0, 0, 0, 28, 30, 28, 24][tier], exotic: [0, 0, 0, 0, 18, 26, 28][tier], hyper: [0, 0, 0, 0, 0, 8, 18][tier] };
    const c = o.cls || wpick(s, Object.keys(w), k => w[k]); return pick(s, Object.values(MODELS).filter(x => x.cls === c));
  })();
  const year = o.year || ri(s, m.y0, m.y1), age = YEAR - year, classic = m.cls === 'classic', fancy = m.cls === 'exotic' || m.cls === 'hyper';
  const mi = o.mi ?? Math.round((classic ? rr(s, 30000, 120000) : fancy ? age * rr(s, 900, 3500) : age * rr(s, 7000, 14500)) / 100) * 100 + ri(s, 0, 99);
  const q = o.q ?? rr(s, 38, 86), c = {};
  for (const p in PARTS) c[p] = o.c?.[p] ?? Math.round(clamp(q + rr(s, -20, 16), 8, 98));
  const defects = o.defects || [];
  if (!o.defects) for (const [n, part, cost] of DEFECTS) if (defects.length < 3 && rnd(s) < .055 + (70 - c[part]) * .002)
    defects.push({ n, part, cost: $c(Math.round(cost * CLASSES[m.cls].mult * rr(s, .8, 1.25) / 5) * 5), found: false, fixed: false });
  return { id: id(s, 'V'), m: m.id, year, mi, c, seen: { ext: true }, defects, accident: o.accident ?? rnd(s) < .16, color: o.color || pick(s, COLORS),
    mods: {}, noise: rr(s, -1, 1), basis: 0, costs: [], ask: 0, st: 'lot', day: s.day, listed: null, cleaned: false, disclose: true, src: 'Auction' };
}
// see = 'true' (everything), 'buyer' (what a buyer is told), 'you' (what you have found out)
export function value(s, v, see = 'true') {
  const m = MODELS[v.m], age = YEAR - v.year;
  const ageF = m.cls === 'classic' ? 1 : clamp(1 - .035 * age, .35, 1), miF = clamp(1 - .0000025 * v.mi, .55, 1);
  let sc = 0; for (const p in WEIGHT) sc += WEIGHT[p] * (see === 'you' && !v.seen[p] ? 58 : v.c[p]);
  const stale = v.listed != null ? 1 - Math.min(.12, .003 * Math.max(0, s.day - v.listed)) : 1;
  const book = m.base * ageF * miF * (v.accident ? .85 : 1) * (s.demand[m.cls] || 1) * eventMult(s, m.cls) * stale;
  let x = book * (.45 + .55 * sc / 100);
  const ds = see === 'true' ? openDefects(v) : see === 'you' ? known(v) : v.disclose ? known(v) : [];
  for (const d of ds) x -= d.cost * 1.35;
  let mod = 0; for (const k in v.mods) mod += v.mods[k] * MODS[k].f * (m.cls === 'sport' || m.cls === 'classic' ? 1.1 : .9);
  x += Math.min(mod, x * .15);
  return Math.round(clamp(x, Math.max($c(300), m.base * .03), m.base * 1.6));
}
const eventMult = (s, c) => s.event?.cls?.[c] || 1;
export function estimate(s, v) { // what the player sees: a range that narrows with appraisal skill
  const w = .20 - .15 * eff(s, 'app'), mid = value(s, v, 'you') * (1 + v.noise * w * .5);
  const f = x => Math.round(x / 5000) * 5000; return { lo: f(mid * (1 - w)), mid: f(mid), hi: f(mid * (1 + w)), pct: Math.round(w * 100) };
}
export const inspected = v => Object.keys(PARTS).every(p => v.seen[p]);
export const stock = s => Object.values(s.cars);
export const cap = s => TIERS[s.tier].cap;
export const space = s => cap(s) - stock(s).length;
export const find = (s, vid) => s.cars[vid] || s.garage[vid] || s.auction.lots.find(l => l.v.id === vid)?.v || s.market.find(l => l.v.id === vid)?.v;

// ---------- new game ----------
export function newGame(seed, name = 'Alex', biz = 'Main Street Motors', look = 0, utc = 0) {
  const s = { ver: VERSION, seed, rng: seed | 0, seq: 0, name, biz, look, cash: 0, sum: 0, ledger: [], today: {}, reports: [], day: 1, t: 0, acc: 0, tier: 1, rep: 0,
    skills: { neg: 0, app: 0, mech: 0, mkt: 0, mgmt: 0 }, cars: {}, demand: {}, event: null, auction: { lots: [] }, market: [], cust: [], staff: [], ad: null,
    policy: { floor: 95, markup: 105, spend: $c(8000), take: true }, stats: { sold: 0, gross: 0, jobs: 0, inspected: 0, restored: 0, trades: 0, best: 0, walk: 0 },
    goals: [], book: {}, tut: 0, side: 0, ev: [], look3: {}, utc, tx: {}, invested: 0, seenLook: { n: 0, high: 0 } };
  Object.assign(s, extras(s)); s.av = look;
  for (const c in CLASSES) s.demand[c] = 1;
  post(s, 'start', $c(5000), 'Starting cash');
  dawn(s, true); s.today = {};
  return s;
}
// Fields added in version 2. Old saves get these filled in when they load.
const extras = s => ({ av: null, orders: [], garage: {}, trophies: {}, gift: { n: 0, last: 0 }, week: null, laps: {}, show: null, showDay: 7, decor: {}, theme: 'classic', relax: false, stats: { sold: 0, gross: 0, jobs: 0, inspected: 0, restored: 0, trades: 0, best: 0, walk: 0, orders: 0, showWins: 0, shows: 0, golds: 0, ...s.stats } });
function dawn(s, first) {
  for (const c in CLASSES) s.demand[c] = clamp(s.demand[c] + rr(s, -.05, .05) + (1 - s.demand[c]) * .15, .85, 1.15);
  if (s.event && s.day >= s.event.until) { say(s, 'event', `${s.event.n} is over`); s.event = null; }
  if (!s.event && s.day > 3 && rnd(s) < .28) { const e = pick(s, EVENTS.filter(e => !e.tier || s.tier >= e.tier)); s.event = { ...e, until: s.day + e.days }; say(s, 'event', `${e.n}: ${e.d}`); }
  if (s.ad && s.day >= s.ad.until) { say(s, 'info', `${ADS[s.ad.k].n} campaign ended`); s.ad = null; }
  // auction
  const n = Math.min(10, 7 + Math.min(3, s.tier)), lots = [];
  if (first) lots.push(tutorialLot(s, 0), tutorialLot(s, 1));
  while (lots.length < n) {
    const cheap = lots.length < 3 && s.tier === 1;
    lots.push(makeLot(s, makeVehicle(s, cheap ? { cls: 'econ', year: ri(s, 2004, 2011) } : {})));
  }
  s.auction = { day: s.day, lots };
  // private sellers + one rough project car
  s.market = [];
  for (let i = 0; i < 3; i++) { const v = makeVehicle(s, i === 2 ? { q: rr(s, 14, 30) } : {}); v.src = i === 2 ? 'Barn find' : 'Private seller'; s.market.push({ v, price: r50(Math.max($c(300), value(s, v) * (i === 2 ? rr(s, .5, .72) : rr(s, .76, .98)))), project: i === 2 }); }
  s.side = 0; s.seenLook = { n: 0, high: 0 };
  const pool = GOALS.filter(g => !g.tier || s.tier >= g.tier), gs = [];
  while (gs.length < 3) { const g = pick(s, pool); if (gs.some(x => x.id === g.id)) continue; gs.push({ id: g.id, key: s.day + g.id, q: g.q(s.tier), from: s.stats[g.stat], cash: $c(g.cash * [0, 1, 2, 5, 12, 30, 80][s.tier]), done: false }); }
  s.goals = gs;
  if (!s.week || s.day >= s.week.until) { const w = []; while (w.length < 3) { const g = pick(s, WEEKLY); if (w.some(x => x.id === g.id)) continue; w.push({ id: g.id, key: 'w' + s.day + g.id, q: g.q(s.tier), from: s.stats[g.stat] || 0, cash: $c(g.cash * scale(s)), done: false }); } s.week = { from: s.day, until: s.day + 7, goals: w }; }
  // customer orders
  s.orders = s.orders.filter(o => { if (s.day <= o.until) return true; say(s, 'info', `${o.n} found a car somewhere else`); return false; });
  while (s.orders.length < (s.tier < 2 ? 2 : 3)) s.orders.push(makeOrder(s));
  if (s.day > s.showDay) { s.showDay += 7; s.show = null; } if (s.day === s.showDay) say(s, 'event', 'The car show is on today at the park!');
}
const WANT = { hatch: 'small hatchback', sedan: 'sedan', wagon: 'wagon', pickup: 'pickup truck', suv: 'SUV', van: 'van', classic: 'classic cruiser', muscle: 'muscle car', coupe: 'sports coupe', roadster: 'convertible', exotic: 'exotic' };
const WHY = { hatch: ['My daughter just got her license.', 'I need something easy to park.'], sedan: ['My old one finally gave up.', 'Just need to get to work and back.'], wagon: ['We are a camping family now.', 'Two dogs. Big ones.'], pickup: ['Starting my own landscaping business.', 'I promised my dad I would find a good one.'], suv: ['Baby number three is on the way!', 'We are moving up to the mountains.'], van: ['My band needs wheels.', 'I am opening a flower shop.'], classic: ['My parents drove one on their honeymoon.', 'I had one in high school and never got over it.'], muscle: ['Turning sixty. My wife said yes.', 'I want to hear it before I see it.'], coupe: ['I got the promotion!', 'Weekend car. No kids allowed.'], roadster: ['Retired last Friday. Top down from now on.', 'We are driving the whole coast road.'], exotic: ['Money is not the problem. Finding a good one is.', 'My lawyer says I deserve it.'] };
function makeOrder(s) {
  const pool = Object.values(MODELS).filter(m => CLASSES[m.cls].tier <= Math.max(s.tier, 1)), m = wpick(s, pool, m => (m.cls === 'econ' ? 4 : m.cls === 'truck' ? 3 : 2) * (s.orders.some(o => o.body === m.body) ? .1 : 1));
  const used = s.orders.map(o => o.n.split(' ')[0]); return { id: id(s, 'O'), n: pick(s, FIRST.filter(n => !used.includes(n))) + ' ' + pick(s, LAST), look: ri(s, 0, 9999), body: m.body, min: ri(s, 11, 17) * 5, mult: Math.round(rr(s, 112, 128)) / 100, until: s.day + ri(s, 4, 7), why: pick(s, WHY[m.body]) };
}
export const orderText = o => `${/^[aeiou]|^SUV/.test(WANT[o.body]) ? 'An' : 'A'} ${WANT[o.body]} in ${o.min}% shape or better`;
export const orderFits = (s, o) => stock(s).filter(v => MODELS[v.m].body === o.body && (v.st === 'inv' || v.st === 'listed') && !s.cust.some(c => c.vid === v.id && c.st === 'deal'));
export const orderPay = (s, o, v) => r50(value(s, v, 'buyer') * o.mult);
export function deliver(s, oid, vid) {
  const o = s.orders.find(o => o.id === oid), v = s.cars[vid]; if (!o) return no('That order is gone.'); if (!v || !orderFits(s, o).includes(v)) return no('That is not what they asked for.'); if (score(v) < o.min) return no(`They want ${o.min}% condition. This one is at ${Math.floor(score(v))}%.`);
  const p = orderPay(s, o, v); dropBuyers(s, vid, 'The car was just sold'); const q = settle(s, { tx: 'order:' + oid, vid, price: p, n: o.n }); if (!q.ok) return q;
  s.orders = s.orders.filter(x => x !== o); s.stats.orders++; if (!q.note) s.rep = clamp(s.rep + 1, 0, 100); q.rep += q.note ? 0 : 1; return { ...q, order: true };
}
// ---------- your own garage, car shows, track, extras ----------
export const gcap = s => GCAP[s.tier] + (s.club ? 4 : 0);
export function keep(s, vid) { const v = s.cars[vid]; if (!v || (v.st !== 'inv' && v.st !== 'listed')) return no('That car is busy right now.'); if (Object.keys(s.garage).length >= gcap(s)) return no(`Your garage holds ${gcap(s)}. A bigger property adds space.`); if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.'); dropBuyers(s, vid, 'You decided to keep the car'); delete s.cars[vid]; v.st = 'kept'; v.listed = null; s.garage[vid] = v; return ok(); }
export function unkeep(s, vid) { const v = s.garage[vid]; if (!v) return no('Not in your garage.'); if (space(s) < 1) return no('No parking space on the lot.'); delete s.garage[vid]; v.st = 'inv'; s.cars[vid] = v; return ok(); }
const RARE = { econ: 0, truck: 5, sport: 12, classic: 17, exotic: 20, hyper: 25 };
export const showScore = v => Math.round(score(v) * .62 + RARE[MODELS[v.m].cls] + Math.min(9, Object.keys(v.mods).length * 3) + (v.cleaned ? 4 : 0));
export const showOn = s => s.day === s.showDay;
export function enterShow(s, vid) {
  const v = s.garage[vid] || s.cars[vid]; if (!showOn(s)) return no(`The next car show is on day ${s.showDay}.`); if (s.show) return no('You already entered today.'); if (!v || (v.st !== 'kept' && v.st !== 'inv' && v.st !== 'listed')) return no('Pick a car that is home.');
  const mine = Math.min(100, showScore(v) + ri(s, 0, 6)), top = 52 + s.tier * 6, field = []; for (let i = 0; i < 5; i++) { const m = pick(s, Object.values(MODELS).filter(m => CLASSES[m.cls].tier <= s.tier + 1)); field.push({ n: pick(s, FIRST) + ' ' + pick(s, LAST)[0] + '.', car: m.n, body: m.body, color: pick(s, COLORS), pts: Math.round(rr(s, top - 22, top + 8)) }); }
  const all = [...field, { you: true, n: s.name, car: MODELS[v.m].n, body: MODELS[v.m].body, color: v.color, pts: mine }].sort((a, b) => b.pts - a.pts || (a.you ? -1 : 1)), place = all.findIndex(x => x.you) + 1, cash = $c(Math.round([0, 1200, 600, 300, 100, 50, 25][place] * scale(s)));
  s.show = { place, cash, all }; s.stats.shows++; if (place === 1) { s.stats.showWins++; v.wins = (v.wins || 0) + 1; } post(s, 'goal', cash, `Car show, place ${place}`); s.rep = clamp(s.rep + (place < 4 ? 1 : 0), 0, 100); xp(s, 'mkt', 25); return ok(s.show);
}
// Based on test drives of each kind of car: gold needs a tidy lap, bronze just needs a finish.
export const lapGoals = m => { const best = { econ: 9.9, truck: 9.7, classic: 9.7, sport: 8.4, exotic: 8.2, hyper: 8.2 }[MODELS[m].cls]; return [1.22, 1.5, 2.1].map(k => Math.round(best * k * 10) * 100); };
export function lap(s, vid, ms) { const v = s.cars[vid] || s.garage[vid]; if (!v || !(ms > 3000)) return no('Lap not counted.'); const g = lapGoals(v.m), medal = ms <= g[0] ? 3 : ms <= g[1] ? 2 : ms <= g[2] ? 1 : 0, L = s.laps[v.m] || { best: Infinity, medal: 0 }, best = ms < L.best; let cash = 0; if (medal > L.medal) { cash = $c(Math.round([0, 60, 90, 150].slice(L.medal + 1, medal + 1).reduce((a, b) => a + b, 0) * scale(s))); post(s, 'goal', cash, `Track medal, ${MODELS[v.m].n}`); if (medal === 3) s.stats.golds++; } s.laps[v.m] = { best: Math.min(ms, L.best), medal: Math.max(medal, L.medal) }; return ok({ medal, best, cash }); }
export function claimTrophy(s, tid) { const t = TROPHIES.find(t => t.id === tid); if (!t || s.trophies[tid]) return no('Already claimed.'); if (trophyValue(s, t) < t.q) return no('Not finished yet.'); s.trophies[tid] = s.day; post(s, 'goal', $c(t.cash), t.n); return ok({ cash: $c(t.cash) }); }
export const trophyReady = s => TROPHIES.filter(t => !s.trophies[t.id] && trophyValue(s, t) >= t.q);
// Daily gift: one per real day. Missing days never resets it.
export const giftCash = (s, i) => $c(Math.round([150, 200, 250, 300, 400, 500, 1200][i % 7] * scale(s)));
export const giftReady = (s, day) => s.stats.sold > 0 && day > s.gift.last;
export function claimGift(s, day) { if (!giftReady(s, day)) return no('Come back tomorrow.'); const c = giftCash(s, s.gift.n); s.gift = { n: s.gift.n + 1, last: day }; post(s, 'goal', c, 'Daily gift'); return ok({ cash: c }); }
export const decorCost = (s, k) => $c(DECOR[k].cost);
export function decorate(s, k) { if (!DECOR[k]) return no('Unknown item.'); if (s.decor[k] != null) { s.decor[k] = s.decor[k] ? 0 : 1; return ok(); } const c = decorCost(s, k); if (s.cash < c) return no(`You need ${usd(c)}.`); post(s, 'property', -c, DECOR[k].n); s.decor[k] = 1; return ok({ bought: true }); }
// Shop cash: the store hands over a receipt number, and each number works only once.
export function grantCash(s, tx, amt) { if (!tx || s.tx['shop:' + tx]) return no('Already delivered.'); if (!Number.isInteger(amt) || amt <= 0) return no('Invalid amount.'); s.tx['shop:' + tx] = 1; post(s, 'shop', amt, 'Shop delivery'); return ok({ amt }); }
export const packCash = (s, k) => $c(k * scale(s));
function makeLot(s, v, o = {}) {
  const f = value(s, v), n = ri(s, 2, 4), rivals = [];
  for (let i = 0; i < n; i++) rivals.push({ n: pick(s, FIRST) + ' ' + pick(s, LAST)[0] + '.', max: r50(f * rr(s, .50, .80)) });
  const start = Math.max($c(300), Math.round(f * rr(s, .42, .54) / 10000) * 10000);
  return { v, start, reserve: Math.max(start, r50(f * rr(s, .42, .64))), cur: 0, lead: null, rivals, st: 'open', log: [], ...o };
}
function tutorialLot(s, i) {
  const v = makeVehicle(s, i ? { model: 'lark', year: 2009, mi: 124300, c: { ext: 58, int: 60, eng: 62, trans: 70, tire: 45 }, defects: [], accident: false, color: COLORS[3] }
    : { model: 'dart', year: 2010, mi: 98200, c: { ext: 48, int: 52, eng: 60, trans: 74, tire: 34 }, defects: [], accident: false, color: COLORS[0] });
  v.noise = 0;
  return makeLot(s, v, { start: $c(1400), reserve: $c(1700), rivals: [{ n: 'Hank P.', max: $c(2100) }, { n: 'Gloria B.', max: $c(1800) }], starter: true });
}
export const GOAL = g => { const t = [...GOALS, ...WEEKLY].find(x => x.id === g.id); return { text: t.n.replace('{q}', g.q).replace('{$}', usd(g.q)), stat: t.stat }; };
export const goalProgress = (s, g) => Math.min(g.q, (s.stats[GOAL(g).stat] || 0) - g.from);

// ---------- auction ----------
export const increment = c => c < $c(3000) ? $c(100) : c < $c(10000) ? $c(250) : c < $c(30000) ? $c(500) : c < $c(200000) ? $c(1000) : $c(5000);
export const auctionFee = h => Math.max($c(150), Math.round(h * .03));
export const nextBid = l => l.cur ? l.cur + increment(l.cur) : l.start;
export const tow = v => $c(cls(v).tow);
export function repairBill(s, v) { // expected cost to bring known problems into shape
  let t = 0; for (const p in PARTS) { const c = v.seen[p] ? v.c[p] : 58; if (c < 70) t += (75 - c) * UNIT[p] * cls(v).mult * 60; }
  return Math.round(t) + known(v).reduce((a, d) => a + d.cost, 0);
}
export function ceiling(s, v) { // highest hammer price that still leaves a sensible margin
  const mid = estimate(s, v).mid, room = mid - repairBill(s, v) - tow(v) - Math.round(mid * .12) - Math.round(mid * (inspected(v) ? .02 : .07));
  const h = room / 1.03 * .03 >= $c(150) ? room / 1.03 : room - $c(150); return Math.max(0, Math.floor(h / 5000) * 5000);
}
const lotOf = (s, vid) => s.auction.lots.find(l => l.v.id === vid);
export function bid(s, vid, amt) {
  const l = lotOf(s, vid); if (!l || l.st !== 'open') return no('This lot is closed.');
  if (l.lead === 'you' && l.cur >= l.reserve) return no('You already lead this lot.');
  amt ??= nextBid(l); if (!Number.isInteger(amt) || amt < nextBid(l)) return no('Bid is too low.');
  if (space(s) < 1) return no('No parking space. Sell a car first.');
  if (s.cash < amt + auctionFee(amt) + tow(l.v)) return no('Not enough cash for the bid, fee and towing.');
  l.cur = amt; l.lead = 'you'; l.log.push({ w: 'You', a: amt });
  const next = nextBid(l), live = l.rivals.filter(r => r.max >= next);
  if (live.length) { const r = pick(s, live); l.cur = next; l.lead = r.n; l.log.push({ w: r.n, a: next }); return ok({ state: 'outbid', by: r.n, cur: next }); }
  if (amt < l.reserve) return ok({ state: 'reserve', cur: amt });
  return win(s, l);
}
function win(s, l) {
  const v = l.v, fee = auctionFee(l.cur); l.st = 'won';
  post(s, 'purchase', -l.cur, label(v)); addCost(s, v, 'Hammer price', l.cur);
  post(s, 'fee', -fee, 'Auction fee'); addCost(s, v, 'Auction fee', fee);
  own(s, v, 'yard'); return ok({ state: 'won', cur: l.cur, fee, vid: v.id });
}
export function pass(s, vid) {
  const l = lotOf(s, vid); if (!l || l.st !== 'open') return no('This lot is closed.');
  if (l.lead === 'you' && l.cur >= l.reserve) return no('You already won this lot.');
  const m = l.rivals.map(r => r.max).sort((a, b) => b - a), h = Math.max(l.cur, Math.min(m[0], (m[1] || l.start) + increment(m[1] || l.start)));
  l.st = h >= l.reserve && m[0] >= l.start ? 'gone' : 'unsold'; l.cur = h; l.lead = l.st === 'gone' ? l.rivals.find(r => r.max === m[0]).n : null; return ok({ state: l.st, cur: h });
}
const addCost = (s, v, n, c) => { v.basis += c; v.costs.push({ n, c }); };
function own(s, v, st) { v.st = st; v.day = s.day; s.cars[v.id] = v; s.book[v.m] = s.book[v.m] || { own: 0, sold: 0 }; s.book[v.m].own++; }
export function sendTow(s, vid) {
  const v = s.cars[vid]; if (!v || (v.st !== 'yard' && v.st !== 'drive')) return no('Nothing to tow.');
  const c = Math.min(tow(v), s.cash); post(s, 'tow', -c, label(v)); addCost(s, v, 'Towing', c);
  v.st = 'transit'; v.until = now(s) + 40; return ok();
}
export function driveHome(s, vid) { const v = s.cars[vid]; if (!v || v.st !== 'yard') return no('That car is not at the auction.'); v.st = 'drive'; return ok(); }
export function arriveHome(s, vid) { const v = s.cars[vid]; if (!v || v.st !== 'drive') return no('Not being driven.'); v.st = 'inv'; v.mi += 1; return ok(); }
export const now = s => s.day * DAY + s.t;
export function buyDirect(s, vid) {
  const i = s.market.findIndex(l => l.v.id === vid); if (i < 0) return no('That car is gone.');
  const { v, price } = s.market[i], c = tow(v);
  if (space(s) < 1) return no('No parking space. Sell a car first.'); if (s.cash < price + c) return no('Not enough cash for the car and towing.');
  s.market.splice(i, 1); post(s, 'purchase', -price, label(v)); addCost(s, v, 'Purchase price', price); post(s, 'tow', -c, label(v)); addCost(s, v, 'Towing', c);
  own(s, v, 'transit'); v.until = now(s) + 40; return ok({ vid });
}
export const factoryPrice = m => Math.round(MODELS[m].base * .88);
export function orderNew(s, model) {
  const m = MODELS[model]; if (!m || m.cls === 'classic') return no('Not available new.'); if (s.tier < 4) return no('Needs the Regional Showroom.');
  if (CLASSES[m.cls].tier > s.tier) return no('This maker wants a bigger showroom.'); if (space(s) < 1) return no('No parking space.');
  const p = factoryPrice(model); if (s.cash < p) return no('Not enough cash.');
  const v = makeVehicle(s, { model, year: YEAR, mi: 12, c: { ext: 100, int: 100, eng: 100, trans: 100, tire: 100 }, defects: [], accident: false });
  for (const k in PARTS) v.seen[k] = true; v.cleaned = true; v.src = 'Factory order';
  post(s, 'purchase', -p, label(v)); addCost(s, v, 'Factory price', p); own(s, v, 'transit'); v.until = now(s) + 90; return ok({ vid: v.id });
}

// ---------- inspecting ----------
export const SCAN = $c(40);
export function inspect(s, vid, part) {
  const v = find(s, vid); if (!v) return no('That car is gone.');
  if (part === 'all') { // one tap: look over everything
    if (inspected(v)) return no('Already checked.'); if (s.cash < SCAN) return no('A full check costs $40.');
    for (const p of ['int', 'eng', 'tire']) if (!v.seen[p]) inspect(s, vid, p); return v.seen.trans ? ok({ found: known(v) }) : inspect(s, vid, 'scan'); }
  if (part === 'scan') {
    if (v.seen.trans) return no('Already scanned.'); if (s.cash < SCAN) return no('A scan costs $40.');
    post(s, 'inspect', -SCAN, 'Diagnostic scan'); if (s.cars[vid]) addCost(s, v, 'Diagnostic scan', SCAN);
    v.seen.trans = true; v.defects.forEach(d => d.found = true);
  } else { if (!['int', 'eng', 'tire'].includes(part)) return no('Pick something to inspect.'); if (v.seen[part]) return no('Already checked.');
    v.seen[part] = true; v.defects.forEach(d => { if (d.part === part && rnd(s) < .6 + .4 * eff(s, 'app')) d.found = true; }); }
  if (inspected(v) && !v.xp) { v.xp = true; s.stats.inspected++; xp(s, 'app', 12); }
  return ok({ found: known(v) });
}

// ---------- repairs ----------
export const JOBS = {
  clean: { n: 'Wash and detail', d: 'Body +10, interior +12', game: 'wash', mins: 30 },
  tire: { n: 'New tires', d: 'Tires to 100', game: 'lugs', mins: 40 },
  ext: { n: 'Dents and paint', d: 'Body up to +30', game: 'timing', mins: 60 },
  int: { n: 'Interior refresh', d: 'Interior up to +30', game: 'wash', mins: 50 },
  eng: { n: 'Engine service', d: 'Engine up to +30', game: 'timing', mins: 70 },
  trans: { n: 'Transmission service', d: 'Transmission up to +30', game: 'timing', mins: 80, lvl: 1 },
};
function jobEffect(v, k) {
  if (k === 'clean') return { ext: Math.min(10, 100 - v.c.ext), int: Math.min(12, 100 - v.c.int) };
  if (k === 'tire') return { tire: 100 - v.c.tire };
  if (PARTS[k]) return { [k]: Math.min(30, 100 - v.c[k]) };
  return {};
}
export function jobQuote(s, v, k, how) { // how: 'diy' = parts only, 'shop' = parts + labor
  const d = k[0] === 'd' && k[1] === ':' ? openDefects(v).find(x => x.n === k.slice(2) && x.found) : null;
  if (!d && !JOBS[k]) return no('Unknown job.');
  if (d) { const cost = how === 'diy' ? Math.round(d.cost * .65) : d.cost; return ok({ cost, gain: Math.round(d.cost * 1.35), n: 'Fix: ' + d.n, game: 'timing', mins: 60, defect: d }); }
  if (k === 'clean' && v.cleaned) return no('Already clean.');
  const e = jobEffect(v, k), pts = Object.values(e).reduce((a, b) => a + b, 0); if (pts < 1) return no('Already in top shape.');
  let c = k === 'clean' ? 50 * Math.sqrt(cls(v).mult) : pts * UNIT[k] * cls(v).mult; if (how === 'diy' && k !== 'clean') c *= .6 * (1 - .15 * eff(s, 'mech')); else if (how === 'diy') c *= .4;
  const t = { ...v, c: { ...v.c } }; for (const p in e) t.c[p] += e[p];
  return ok({ cost: $c(Math.round(c)), gain: Math.max(0, value(s, t, 'you') - value(s, v, 'you')), n: JOBS[k].n, game: JOBS[k].game, mins: JOBS[k].mins, e });
}
export function startJob(s, vid, k, how, by) {
  const v = s.cars[vid]; if (!v) return no('You do not own that car.'); if (v.st !== 'inv' && v.st !== 'listed') return no('That car is busy right now.');
  if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('A buyer is looking at this car.');
  const q = jobQuote(s, v, k, how === 'staff' ? 'diy' : how); if (!q.ok) return q;
  if (how === 'diy' && JOBS[k]?.lvl > lvl(s, 'mech')) return no(`Needs Mechanics level ${JOBS[k].lvl}. The shop can do it.`);
  if (s.cash < q.cost) return no(`You need ${usd(q.cost)}.`);
  post(s, k === 'clean' ? 'detail' : 'repair', -q.cost, q.n); addCost(s, v, q.n, q.cost);
  dropBuyers(s, vid, 'The car went into the shop');
  v.job = { k, n: q.n, how, back: v.st, until: how === 'diy' ? Infinity : now(s) + q.mins * (how === 'shop' ? 1 : 1.5), by }; if (how === 'diy') v.job.until = null; v.st = 'job';
  return ok(q);
}
export function finishJob(s, vid) {
  const v = s.cars[vid]; if (!v || v.st !== 'job') return no('No job on that car.');
  const { k, how, back } = v.job, before = score(v);
  if (k.startsWith('d:')) { const d = v.defects.find(x => x.n === k.slice(2)); if (d) d.fixed = true; }
  else { const e = jobEffect(v, k); for (const p in e) { v.c[p] += e[p]; v.seen[p] = true; } if (k === 'clean') v.cleaned = true; }
  v.st = back; v.job = null; s.stats.jobs++; if (before < 90 && score(v) >= 90) s.stats.restored++;
  if (how === 'diy') xp(s, 'mech', 8);
  return ok();
}
// Every job worth doing right now: it adds clearly more value than it costs, and you have the skill and cash.
export function worthwhile(s, vid) {
  const real = s.cars[vid], out = []; let cost = 0, gain = 0; if (!real) return { jobs: [], cost, gain };
  const v = { ...real, c: { ...real.c }, defects: real.defects.map(d => ({ ...d })) };
  for (let pass = 0; pass < 4; pass++) for (const k of ['clean', ...known(v).map(d => 'd:' + d.n), 'tire', 'eng', 'ext', 'int', 'trans']) {
    const q = jobQuote(s, v, k, 'diy'); if (!q.ok || (JOBS[k]?.lvl || 0) > lvl(s, 'mech') || q.gain < q.cost * 1.1 || q.gain < $c(15) || cost + q.cost > s.cash) continue;
    out.push({ k, ...q }); cost += q.cost; gain += q.gain; if (q.defect) q.defect.fixed = true; else { for (const p in q.e) v.c[p] += q.e[p]; if (k === 'clean') v.cleaned = true; } }
  return { jobs: out, cost, gain };
}
export function modify(s, vid, k, color, finish) {
  const v = s.cars[vid] || s.garage[vid], m = MODS[k]; if (!v || !m) return no('Not available.'); if (!['inv', 'listed', 'kept'].includes(v.st)) return no('That car is busy right now.');
  if (k !== 'paint' && v.mods[k]) return no('Already fitted.'); const c = modCost(v, k); if (s.cash < c) return no(`You need ${usd(c)}.`);
  post(s, 'repair', -c, m.n); addCost(s, v, m.n, c); v.mods[k] = c; if (k === 'paint') { if (COLORS.includes(color) || PREMIUM.includes(color)) v.color = color; v.finish = FINISH[finish] ? finish : v.finish; } return ok();
}
export const modCost = (v, k) => $c(MODS[k].cost * cls(v).mult ** .8 | 0);

// ---------- listing ----------
export function list(s, vid, price) {
  const v = s.cars[vid]; if (!v) return no('You do not own that car.'); if (v.st !== 'inv' && v.st !== 'listed') return no('That car is busy right now.');
  if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.');
  if (!Number.isInteger(price) || price < $c(100) || price > MODELS[v.m].base * 3) return no('Set a sensible price.');
  if (v.st === 'inv') { v.st = 'listed'; v.listed ??= s.day; if (!s.stats.sold && !s.first) s.first = now(s) + 15; }
  v.ask = price; return ok();
}
export function unlist(s, vid) { const v = s.cars[vid]; if (!v || v.st !== 'listed') return no('Not listed.'); if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.'); dropBuyers(s, vid, 'The car was pulled'); v.st = 'inv'; return ok(); }
export function wholesalePrice(s, v) { return r50(Math.max($c(200), value(s, v) * .62)); }
export function wholesale(s, vid) {
  const v = s.cars[vid]; if (!v || (v.st !== 'inv' && v.st !== 'listed')) return no('That car is busy right now.'); if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.');
  const p = wholesalePrice(s, v); dropBuyers(s, vid, 'The car was sold'); post(s, 'sale', p, `${label(v)} (wholesale)`); s.stats.gross += p - v.basis; s.today.gross = (s.today.gross || 0) + p - v.basis; delete s.cars[vid]; return ok({ price: p, profit: p - v.basis });
}
const dropBuyers = (s, vid, why) => { s.cust = s.cust.filter(c => { if (c.vid !== vid) return true; say(s, 'left', `${c.n} left. ${why}.`, { cid: c.id }); return false; }); };

// ---------- customers ----------
export function leadsPerDay(s) {
  const on = stock(s).filter(v => v.st === 'listed'); if (!on.length) return 0;
  const comp = on.reduce((t, v) => t + clamp(1 - 1.5 * (v.ask / value(s, v, 'buyer') - 1), .15, 1.5), 0) / on.length;
  return TIERS[s.tier].traffic * (.7 + .006 * s.rep) * (s.ad ? ADS[s.ad.k].x : 1) * (1 + .3 * eff(s, 'mkt')) * (s.event?.leads || 1) * (s.staff.some(e => e.r === 'photo') ? 1.1 : 1) * (1 + .02 * Object.values(s.decor).filter(Boolean).length)
    * Math.min(1.15, .55 + .15 * on.length) * comp;
}
function arrive(s, sure) {
  const free = stock(s).filter(v => v.st === 'listed' && !s.cust.some(c => c.vid === v.id)); if (!free.length) return;
  const pk = sure ? 'first' : wpick(s, Object.keys(PROFILES), k => PROFILES[k].w * (k === 'loyal' ? s.stats.sold > 8 ? 1 : 0 : 1)), p = PROFILES[pk];
  const v = wpick(s, free, v => (p.like.includes(MODELS[v.m].cls) ? 2.5 : 1) * clamp(1.6 - v.ask / value(s, v, 'buyer'), .1, 1));
  const c = { id: id(s, 'C'), n: pick(s, FIRST) + ' ' + pick(s, LAST), p: pk, look: ri(s, 0, 9999), vid: v.id, st: 'wait', since: now(s), leave: now(s) + (sure ? 600 : 170), pat: ri(s, ...p.pat), rounds: 0, trust: 0, will: rr(s, ...p.will), bud: rr(s, ...p.bud), open: rr(s, ...p.open), fin: s.tier >= 3 && rnd(s) < .4 };
  if (sure) { c.will = 1.06; c.bud = 1.2; c.open = .88; c.pat = 95; }
  price(s, c, v);
  s.seenLook.n++;
  if (c.max < v.ask * .74 && !sure) { s.seenLook.high++; return; } // sticker shock: looks and leaves
  if (s.tier >= 2 && rnd(s) < .32) {
    const cheap = Object.entries(CLASSES).filter(([k, x]) => MODELS[v.m].base >= $c(30000) ? x.tier <= Math.min(3, s.tier) : k === 'econ').map(([k]) => k);
    const t = makeVehicle(s, { cls: pick(s, cheap) }); t.src = 'Trade-in'; const tv = value(s, t, 'buyer');
    if (tv < c.max * .7) { c.trade = t; c.tmin = r50(tv * rr(s, .55, .78)); c.task = r50(tv * rr(s, .85, 1.02)); }
  }
  s.cust.push(c); say(s, 'customer', `${c.n} wants to see the ${label(v)}`, { cid: c.id });
}
function price(s, c, v) {
  const f = value(s, v, 'buyer'), p = PROFILES[c.p], like = p.like.includes(MODELS[v.m].cls);
  const bonus = f * (like ? .02 : 0) + f * .0005 * s.rep + f * (Object.keys(v.mods).length * (c.p === 'fan' ? .015 : .004));
  c.budget = r50(f * c.bud * (c.fin ? 1.15 : 1)); c.max = Math.min(c.budget, r50(f * c.will + bonus)); c.offer = Math.min(v.ask, r50(c.max * c.open));
}
export const profile = c => PROFILES[c.p].n;
const cust = (s, cid) => s.cust.find(c => c.id === cid);
export function greet(s, cid) { const c = cust(s, cid); if (!c) return no('That customer has left.'); if (s.cust.some(x => x.st === 'deal' && x.id !== cid)) return no('Finish your current deal first.'); c.st = 'deal'; return ok({ c }); }
const netMax = (c, allow) => c.trade ? c.max - c.tmin + allow : c.max; // highest price they take at this allowance
export function counter(s, cid, p, allow = 0) {
  const c = cust(s, cid), v = c && s.cars[c.vid]; if (!c || c.st !== 'deal') return no('No deal open.');
  if (!Number.isInteger(p) || p <= 0 || !Number.isInteger(allow) || allow < 0) return no('Enter a valid price.');
  if (!c.trade && allow) return no('There is no trade-in.'); if (p > v.ask) return no('You cannot go above your sticker price.'); if (allow > p) return no('The trade allowance cannot be more than the price.');
  if (p <= netMax(c, allow)) return close(s, cid, p, allow);
  const over = p / Math.max(1, netMax(c, allow)); c.rounds++;
  c.pat -= (over > 1.12 ? rr(s, 15, 30) : rr(s, 5, 10)) * (s.relax ? .6 : 1); c.last = p;
  const gap = c.max - c.offer; c.offer = Math.min(c.max, Math.ceil((c.offer + gap * (rr(s, .15, .35) + .15 * eff(s, 'neg'))) / 5000) * 5000);
  if (c.trade) c.task = Math.max(c.tmin, c.task - r50((c.task - c.tmin) * .3));
  if (c.pat <= 0 || c.rounds >= 7) { leave(s, c, 'You could not agree on a price'); return ok({ state: 'left' }); }
  return ok({ state: 'counter', offer: c.offer, close: over <= 1.05, far: over > 1.12 });
}
export function accept(s, cid) { const c = cust(s, cid); if (!c || c.st !== 'deal') return no('No deal open.'); return close(s, cid, c.offer, c.trade && !c.noTrade ? Math.min(c.task, c.offer) : 0); }
export function pitch(s, cid) { const c = cust(s, cid); if (!c || c.st !== 'deal') return no('No deal open.'); if (c.pitched) return no('You already explained the features.'); const v = s.cars[c.vid]; c.pitched = true; const up = r50(value(s, v, 'buyer') * (rr(s, .012, .028) + .02 * eff(s, 'neg'))); c.max = Math.min(c.budget, c.max + up); c.pat = Math.min(100, c.pat + 6); return ok(); }
export const perkCost = v => Math.max($c(40), Math.round(v.ask * .01));
export function perk(s, cid) { const c = cust(s, cid), v = c && s.cars[c.vid]; if (!c || c.st !== 'deal') return no('No deal open.'); if (c.perk) return no('Already offered.'); const k = perkCost(v); if (s.cash < k) return no('Not enough cash.'); c.perk = true; post(s, 'detail', -k, 'Free service offer'); addCost(s, v, 'Free service offer', k); c.pat = Math.min(100, c.pat + 22); c.max = Math.min(c.budget, c.max + r50(value(s, v, 'buyer') * .025)); return ok(); }
export function suggest(s, cid, vid) { const c = cust(s, cid), v = s.cars[vid]; if (!c || c.st !== 'deal') return no('No deal open.'); if (c.moved) return no('They already switched once.'); if (!v || v.st !== 'listed' || s.cust.some(x => x.vid === vid)) return no('Pick another listed car.'); c.moved = true; const cash = c.budget; c.vid = vid; price(s, c, v); if (c.max > cash) c.max = c.budget = cash; c.offer = Math.min(c.offer, c.max); c.pat -= 5; return ok({ fits: c.max >= v.ask * .74 }); }
function leave(s, c, why) { s.cust = s.cust.filter(x => x !== c); s.stats.walk++; say(s, 'left', `${c.n} left. ${why}.`, { cid: c.id }); }
export function decline(s, cid) { const c = cust(s, cid); if (!c) return no('That customer has left.'); leave(s, c, 'No deal today'); return ok(); }
export const commission = s => s.staff.some(e => e.r === 'fin') ? .03 : .015;
function close(s, cid, p, allow, by) {
  const c = cust(s, cid), v = s.cars[c.vid];
  const r = settle(s, { tx: 'sale:' + v.id, vid: v.id, price: p, allow, trade: allow || (c.trade && !c.noTrade) ? c.trade : null, by, n: c.n }); if (!r.ok) return r;
  if (c.fin) { const k = Math.round(p * commission(s)); post(s, 'finance', k, 'Bank financing commission'); r.fin = k; }
  s.cust = s.cust.filter(x => x !== c); return { ...r, state: 'sold', by };
}
// One sale, all or nothing. A transaction id can only ever be used once.
export function settle(s, { tx, vid, price, allow = 0, trade = null, by, n = 'Buyer' }) {
  const v = s.cars[vid]; if (s.tx[tx] || !v) return no('That car is already sold.'); if (v.st !== 'listed' && v.st !== 'inv') return no('That car is busy right now.');
  if (!Number.isInteger(price) || price <= 0 || allow < 0 || allow > price) return no('Invalid deal.'); if (allow && !trade) return no('Missing trade-in car.');
  const f = value(s, v, 'true'), gross = price - v.basis, bad = openDefects(v), hid = bad.filter(d => d.found && !v.disclose), unk = bad.filter(d => !d.found);
  s.tx[tx] = 1; const old = Object.keys(s.tx); if (old.length > 400) delete s.tx[old[0]];
  post(s, trade ? 'trade' : 'sale', price - allow, `${label(v)} to ${n}`); delete s.cars[vid];
  if (trade) { addCost(s, trade, 'Trade allowance', allow); own(s, trade, 'inv'); s.stats.trades++; xp(s, 'app', 20); }
  let com = 0; if (by) { com = Math.min(s.cash, Math.max(0, Math.round(gross * .05))); if (com) post(s, 'payroll', -com, `${by.n} commission`); }
  s.stats.sold++; s.stats.gross += gross; s.stats.best = Math.max(s.stats.best, gross); s.today.gross = (s.today.gross || 0) + gross; s.today.sold = (s.today.sold || 0) + 1; s.book[v.m].sold++;
  let rep = s.rep < 30 ? 2 : s.rep < 60 ? 1 : .5, note = '';
  if (hid.length) { rep = -Math.min(6, 3 + hid.length); const cost = Math.min(s.cash, hid.reduce((a, d) => a + d.cost, 0)); if (cost) post(s, 'refund', -cost, 'Repair refund'); note = `${n} found the ${hid[0].n.toLowerCase()} you kept quiet. You paid ${usd(cost)} and lost reputation.`; }
  else if (unk.length) { rep = -2; note = `${n} came back: ${unk[0].n.toLowerCase()}. A scan would have caught it.`; }
  else if (price > f * 1.2) rep = 0;
  s.rep = clamp(Math.round((s.rep + rep) * 10) / 10, 0, 100);
  if (!by) xp(s, 'neg', 30); xp(s, 'mkt', 12); if (s.staff.length) xp(s, 'mgmt', 10);
  if (note) say(s, 'bad', note);
  return ok({ price, allow, cash: price - allow, basis: v.basis, gross, com, rep, v, trade, note });
}

// ---------- staff, ads, property ----------
export const slots = s => TIERS[s.tier].slots;
export function hire(s, r) { const R = ROLES[r]; if (!R) return no('Unknown role.'); if (s.staff.length >= slots(s)) return no(slots(s) ? 'No free staff slots.' : 'You need the Roadside Lot to hire.'); if ((R.tier || 2) > s.tier) return no(`Needs the ${TIERS[R.tier].n}.`); if (s.cash < R.wage) return no('Not enough cash for the first day.'); s.staff.push({ id: id(s, 'E'), r, n: pick(s, FIRST), sk: ri(s, 1, 5), busy: 0 }); return ok(); }
export function fire(s, eid) { const n = s.staff.length; s.staff = s.staff.filter(e => e.id !== eid); return n > s.staff.length ? ok() : no('Not found.'); }
export const trainCost = e => ROLES[e.r].wage * (2 + e.sk);
export function train(s, eid) { const e = s.staff.find(e => e.id === eid); if (!e) return no('Not found.'); if (e.sk >= 10) return no('Fully trained.'); const c = trainCost(e); if (s.cash < c) return no('Not enough cash.'); post(s, 'payroll', -c, `Training ${e.n}`); e.sk++; return ok(); }
export const payroll = s => s.staff.reduce((t, e) => t + ROLES[e.r].wage, 0);
export const overhead = s => Math.round(TIERS[s.tier].over * (1 - .1 * eff(s, 'mgmt')) * (s.staff.some(e => e.r === 'gm') ? .8 : 1));
export function advertise(s, k) { const a = ADS[k]; if (!a) return no('Unknown ad.'); if (s.ad) return no('A campaign is already running.'); if (a.tier > s.tier) return no(`Needs the ${TIERS[a.tier].n}.`); if (s.cash < a.cost) return no('Not enough cash.'); post(s, 'ads', -a.cost, a.n); s.ad = { k, until: s.day + a.days }; xp(s, 'mkt', 15); return ok(); }
export function propertyGate(s) { const t = TIERS[s.tier + 1]; if (!t) return null; return { t, sales: s.stats.sold >= t.sales, rep: s.rep >= t.rep, cash: s.cash >= t.price + t.reserve }; }
export function buyProperty(s) { const g = propertyGate(s); if (!g) return no('You own the top property.'); if (!g.sales || !g.rep || !g.cash) return no('You do not meet the requirements yet.'); if (s.cust.some(c => c.st === 'deal')) return no('Finish your deal first.'); post(s, 'property', -g.t.price, g.t.n); s.invested += g.t.price; s.tier++; s.cust = []; say(s, 'level', `Welcome to your ${g.t.n}`); return ok(); }
export const resale = s => Math.round(TIERS[s.tier].price * .7);
export function downsize(s) { if (s.tier < 2) return no('You are already at the driveway.'); if (stock(s).length > TIERS[s.tier - 1].cap) return no('Too many cars for the smaller property.'); if (s.staff.length > TIERS[s.tier - 1].slots) return no('Too many staff for the smaller property.'); const r = resale(s); post(s, 'property', r, `Sold ${TIERS[s.tier].n}`); s.invested -= TIERS[s.tier].price; s.tier--; s.cust = []; return ok({ r }); }
export function sideJob(s) { if (s.side >= 3) return no('No more side jobs today.'); s.side++; const p = $c(120); post(s, 'service', p, 'Car wash side job'); return ok({ p }); }
export function claim(s, key) { const g = [...s.goals, ...s.week.goals].find(g => g.key === key); if (!g || g.done) return no('Already claimed.'); if (goalProgress(s, g) < g.q) return no('Not finished yet.'); g.done = true; post(s, 'goal', g.cash, key[0] === 'w' ? 'Weekly goal' : 'Daily goal'); return ok({ cash: g.cash }); }

// ---------- time ----------
export function advance(s, mins, o = {}) {
  s.acc += mins;
  while (s.acc >= STEP) {
    if (o.stop?.()) { s.acc = 0; return; }
    s.acc -= STEP; tick(s, o);
  }
}
function tick(s, o) {
  s.t += STEP; const T = now(s);
  for (const v of stock(s)) {
    if (v.st === 'transit' && T >= v.until) { v.st = 'inv'; say(s, 'arrive', `${label(v)} has arrived`, { vid: v.id }); }
    if (v.st === 'job' && v.job.until && T >= v.job.until) { const j = v.job; finishJob(s, v.id); if (!o.offline && !j.by) say(s, 'job', `${label(v)}: ${j.n.toLowerCase()} finished`, { vid: v.id }); }
  }
  for (const c of s.cust.slice()) if (c.st === 'wait' && T > c.leave && !s.relax) leave(s, c, 'Nobody helped them');
  if (s.first && T >= s.first && !s.stats.sold) { s.first = 0; if (!s.cust.length) arrive(s, true); if (!s.cust.length) s.first = T + 60; }
  if (s.t < DAY - 60 && s.cust.length < TIERS[s.tier].npc && rnd(s) < leadsPerDay(s) * STEP / DAY) arrive(s);
  if (s.staff.length) staffTick(s, T, o);
  if (s.t >= DAY) endDay(s, o);
}
function staffTick(s, T, o) {
  const gm = s.staff.some(e => e.r === 'gm') ? .08 : 0;
  for (const e of s.staff) {
    if (T < e.busy) continue;
    if (e.r === 'sales' && (s.policy.take || o.offline)) {
      const c = s.cust.find(c => c.st === 'wait' && (o.offline || T - c.since >= 30)); if (!c) continue;
      const v = s.cars[c.vid], floor = Math.max(Math.round(value(s, v, 'you') * s.policy.floor / 100), 0); e.busy = T + 45; c.noTrade = true;
      const p = Math.min(v.ask, r50(c.offer + (c.max - c.offer) * Math.min(.95, .4 + e.sk * .045 + gm)));
      if (p >= floor && p <= c.max) { const r = close(s, c.id, p, 0, e); if (r.ok) say(s, 'staffsale', `${e.n} sold the ${label(r.v)} for ${usd(p)} (${usd(r.gross)} profit)`); } else leave(s, c, `${e.n} could not reach your price floor`);
    } else if (e.r === 'detail') { const v = stock(s).find(v => v.st === 'inv' && !v.cleaned && !v.hold); if (v && startJob(s, v.id, 'clean', 'staff', e.id).ok) e.busy = T + 45; }
    else if (e.r === 'mech') {
      for (const v of stock(s)) { if (v.st !== 'inv' || v.hold) continue;
        for (const p in PARTS) v.seen[p] = true; v.defects.forEach(d => d.found = true);
        const k = known(v)[0] ? 'd:' + known(v)[0].n : ['eng', 'trans', 'tire', 'ext', 'int'].find(p => { if (v.c[p] >= 75) return; const q = jobQuote(s, v, p, 'diy'); return q.ok && q.gain > q.cost * 1.1; });
        if (k && startJob(s, v.id, k, 'staff', e.id).ok) { e.busy = v.job.until; break; } }
    } else if (e.r === 'smgr') for (const v of stock(s)) if (v.st === 'inv' && !v.hold && ready(s, v)) list(s, v.id, r50(value(s, v, 'you') * s.policy.markup / 100));
  }
}
function ready(s, v) { if (s.staff.some(e => e.r === 'detail') && !v.cleaned) return false; if (!s.staff.some(e => e.r === 'mech')) return true; return !known(v).length && !['eng', 'trans', 'tire', 'ext', 'int'].some(p => { if (v.c[p] >= 75) return false; const q = jobQuote(s, v, p, 'diy'); return q.ok && q.gain > q.cost * 1.1 && s.cash > q.cost; }); }
export const worth = s => s.cash + [...stock(s), ...Object.values(s.garage)].reduce((t, v) => t + value(s, v, 'you'), 0) + s.invested;
function endDay(s, o) {
  const mechs = s.staff.filter(e => e.r === 'mech').length;
  if (s.tier >= 3 && mechs) post(s, 'service', Math.round($c(190) * mechs * (.5 + s.rep / 100) * (1 + s.tier * .15)), 'Service department');
  const rent = Math.min(s.cash, overhead(s)); if (rent) post(s, 'overhead', -rent, 'Rent and utilities');
  const pay = payroll(s); if (pay && s.cash >= pay) post(s, 'payroll', -pay, 'Daily wages');
  else if (pay) { const part = s.staff.filter(e => { const w = ROLES[e.r].wage; if (s.cash >= w) { post(s, 'payroll', -w, 'Daily wages'); return true; } return false; }); say(s, 'bad', `You could not pay everyone. ${s.staff.length - part.length} staff left.`); s.staff = part; }
  if (!s.relax) for (const c of s.cust.slice()) if (c.st === 'wait') leave(s, c, 'You closed for the day');
  for (const v of stock(s)) if (v.st === 'yard') { say(s, 'info', `The auction house towed your ${label(v)}`); sendTow(s, v.id); }
  const d = s.today, spent = -((d.overhead || 0) + (d.payroll || 0) + (d.ads || 0) + (d.refund || 0) + (d.inspect || 0));
  const rep = { d: s.day, sold: d.sold || 0, gross: d.gross || 0, svc: (d.service || 0) + (d.finance || 0) + (d.goal || 0), spent, net: (d.gross || 0) + (d.service || 0) + (d.finance || 0) + (d.goal || 0) - spent, cash: s.cash, worth: worth(s), looks: s.seenLook.n, high: s.seenLook.high };
  s.reports.push(rep); if (s.reports.length > 60) s.reports.shift();
  s.today = {}; s.day++; s.t = 0; dawn(s);
  if (!o.offline) { say(s, 'day', '', { rep });
    if (s.staff.some(e => e.r === 'buyer') && space(s) > 0) { const v = makeVehicle(s, {}), p = r50(value(s, v) * rr(s, .68, .8)), t = tow(v); if (p <= s.policy.spend && s.cash >= p + t + payroll(s) + overhead(s)) { post(s, 'purchase', -p, label(v)); addCost(s, v, 'Purchase price', p); post(s, 'tow', -t, label(v)); addCost(s, v, 'Towing', t); v.src = 'Your buyer'; own(s, v, 'transit'); v.until = now(s) + 40; say(s, 'info', `Your buyer picked up a ${label(v)} for ${usd(p)}`); } } }
}
export function skipTo(s, max = DAY) { // fast-forward until something needs you
  const old = new Set(s.ev), key = () => s.ev.some(e => !old.has(e) && ['customer', 'arrive', 'job', 'day', 'bad', 'staffsale'].includes(e.k)); s.acc = 0;
  for (let i = 0; i < max / STEP && !key(); i++) tick(s, {});
}
// Time away: 1 real hour = 1 business day, up to 8. Needs a salesperson and listed cars.
export function offline(s, utc) {
  const h = clamp((utc - s.utc) / 36e5, 0, 8); s.utc = utc;
  for (const v of stock(s)) { if (v.st === 'drive') v.st = 'inv'; }
  if (h < .1 || !s.staff.some(e => e.r === 'sales')) return null;
  const a = { cash: s.cash, sold: s.stats.sold, gross: s.stats.gross }, keep = s.ev.slice(); let steps = Math.floor(h * DAY / STEP), done = 0; s.acc = 0;
  for (; done < steps; done++) { if (s.t + STEP >= DAY && s.cash < payroll(s) + overhead(s)) break; tick(s, { offline: true }); }
  s.ev = keep;
  const r = { days: done * STEP / DAY, sold: s.stats.sold - a.sold, gross: s.stats.gross - a.gross, cash: s.cash - a.cash, left: stock(s).length, short: done < steps }; r.costs = r.gross - r.cash; return r;
}

// ---------- integrity and saving ----------
export function check(s) {
  const e = []; if (s.cash < 0 || !Number.isInteger(s.cash)) e.push('cash'); if (s.sum !== s.cash) e.push('ledger does not match cash');
  if (stock(s).length > cap(s)) e.push('over capacity'); for (const k in s.garage) if (s.cars[k]) e.push('car owned twice'); for (const k in s.cars) if (s.cars[k].id !== k) e.push('car id');
  const lots = new Set(s.auction.lots.filter(l => l.st !== 'won').map(l => l.v.id)); for (const k in s.cars) if (lots.has(k)) e.push('car owned twice');
  for (const c of s.cust) if (!s.cars[c.vid]) e.push('buyer without car'); if (s.rep < 0 || s.rep > 100) e.push('reputation'); return e;
}
const hash = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
export function pack(s) { const j = JSON.stringify({ ...s, ev: [] }); return hash(j) + '.' + j; }
export function unpack(t) {
  const i = t.indexOf('.'), j = t.slice(i + 1); if (i < 1 || hash(j) !== t.slice(0, i)) throw Error('This save is damaged.');
  const s = migrate(JSON.parse(j)), e = check(s); if (e.length) throw Error('This save failed its checks: ' + e.join(', '));
  for (const c of s.cust) if (c.st === 'deal') c.st = 'wait'; for (const v of stock(s)) if (v.st === 'job' && !v.job.until) finishJob(s, v.id); return s;
}
export function migrate(s) { if (!s.ver || s.ver > VERSION) throw Error('This save is from a newer version.'); if (s.ver === 1) { const x = extras(s); s = { ...x, ...s, stats: x.stats, av: s.look ?? 0, ver: 2, showDay: Math.max(7, Math.ceil(s.day / 7) * 7) }; } if (!s.week) s.week = { from: s.day, until: s.day, goals: [] }; return s; }
