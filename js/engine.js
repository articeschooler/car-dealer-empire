// Car Dealer Empire - game rules. No graphics or browser code in here, so it can be tested in Node.
// All money is integer cents. Every command checks everything first, then changes state.

import { STORIES, TALES } from './story.js';
export const VERSION = 8, YEAR = 2026, DAY = 720, STEP = 5; // one business day = 720 game minutes (8am-8pm), five real minutes of play
export const RATE = DAY / 300; // game minutes per real second
export const $c = d => Math.round(d * 100);
export const usd = c => (c < 0 ? '-$' : '$') + Math.round(Math.abs(c) / 100).toLocaleString('en-US');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const r50 = c => Math.round(c / 5000) * 5000;

export const PARTS = { ext: 'Body', int: 'Interior', eng: 'Engine', trans: 'Transmission', tire: 'Tires' };
const WEIGHT = { ext: .30, int: .20, eng: .22, trans: .18, tire: .10 }; // half mechanical, 30% body, 20% interior
export const GROUPS = { mech: ['Mechanical', ['eng', 'trans', 'tire']], ext: ['Body', ['ext']], int: ['Interior', ['int']] };
const UNIT = { ext: 4, int: 3, eng: 5, trans: 5, tire: 2 }; // dollars per condition point, before class multiplier
export const CLASSES = {
  econ:    { n: 'Economy', mult: 1,   tow: 100, tier: 1 },
  truck:   { n: 'Truck / SUV', mult: 4, tow: 180, tier: 1 },
  classic: { n: 'Classic', mult: 7,   tow: 220, tier: 2 },
  sport:   { n: 'Sports / Muscle', mult: 8, tow: 250, tier: 3 },
  exotic:  { n: 'Exotic', mult: 26,   tow: 400, tier: 4 },
  hyper:   { n: 'Hypercar', mult: 100, tow: 500, tier: 6 },
};
const M = (id, n, cls, body, base, y0, y1, min = 1) => ({ id, n, cls, body, base: $c(base), y0, y1, min }); // min: the property where used ones start turning up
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
  M('sol', 'Pico Sol', 'truck', 'suv', 33000, 2022, 2026, 4), M('surge', 'Pico Surge', 'sport', 'hatch', 43000, 2023, 2026, 4),
  M('crest', 'Halden Crest', 'econ', 'sedan', 48000, 2021, 2026, 4), M('grand', 'Halden Grandview', 'truck', 'suv', 72000, 2021, 2026, 4),
  M('mesa', 'Ridgeway Mesa', 'truck', 'pickup', 88000, 2021, 2026, 4), M('glacier', 'Ridgeway Glacier', 'truck', 'suv', 125000, 2022, 2026, 4),
  M('outlaw', 'Vantor Outlaw', 'sport', 'roadster', 66000, 2021, 2026, 4), M('havoc', 'Vantor Havoc', 'sport', 'muscle', 118000, 2023, 2026, 4),
  M('serata', 'Aurelio Serata', 'exotic', 'roadster', 310000, 2021, 2026, 5), M('regina', 'Aurelio Regina', 'exotic', 'exotic', 540000, 2022, 2026, 6),
  M('talon', 'Corvane Talon', 'exotic', 'exotic', 410000, 2021, 2026, 6), M('apex', 'Corvane Apex', 'hyper', 'exotic', 1650000, 2024, 2026, 7),
  // only for legends (min 99 keeps them out of every ordinary auction): the secret brand, and one car for each town
  M('gilt', 'Auric Gilt', 'exotic', 'sedan', 175000, 2025, 2026, 99), M('dune', 'Auric Dune', 'exotic', 'suv', 260000, 2025, 2026, 99), M('halo', 'Auric Halo', 'exotic', 'coupe', 560000, 2025, 2026, 99), M('throne', 'Auric Throne', 'hyper', 'exotic', 2100000, 2026, 2026, 99),
  M('heart', 'Heartwood', 'classic', 'wagon', 260000, 1948, 1948, 99), M('petal', 'Petal', 'classic', 'hatch', 320000, 1957, 1957, 99), M('dust', 'Dustdevil', 'classic', 'muscle', 400000, 1971, 1971, 99), M('tide', 'Tidebreaker', 'classic', 'roadster', 480000, 1961, 1961, 99), M('cider', 'Cider Special', 'classic', 'coupe', 560000, 1936, 1936, 99), M('frost', 'Snowcat Six', 'exotic', 'suv', 700000, 2026, 2026, 99), M('regent', 'Kingsport Regent', 'hyper', 'sedan', 900000, 2026, 2026, 99),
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
  sol: ['Electric motor', 188, 7.6, 'AWD', 'Goes camping. Charges at the campsite.'], surge: ['Twin electric motors', 402, 3.8, 'AWD', 'Small, angry and completely silent.'],
  crest: ['2.5L turbo inline-4', 290, 5.9, 'AWD', 'The boss parks this one next to the door.'], grand: ['3.5L twin-turbo V6', 409, 6.3, '4WD', 'Seats eight. Quiet enough to hear all of them.'],
  mesa: ['6.6L turbo diesel V8', 470, 6.6, '4WD', 'Tows houses. Not trailers. Houses.'], glacier: ['5.0L supercharged V8', 575, 4.9, '4WD', 'Has a snorkel. Has never seen water.'],
  outlaw: ['5.7L V8', 495, 4.1, 'RWD', 'Sunburn and tire smoke, in that order.'], havoc: ['6.4L supercharged V8', 840, 2.9, 'RWD', 'The neighbors have a petition about it.'],
  serata: ['4.0L twin-turbo V8', 640, 3.2, 'RWD', 'Dinner is two hours away. Good.'], regina: ['6.5L hybrid V12', 1015, 2.6, 'AWD', 'They choose the buyer, not the other way around.'],
  talon: ['4.0L twin-turbo V8', 760, 2.7, 'RWD', 'Sharp enough to open letters.'], apex: ['Quad motors and a V12', 1850, 1.9, 'AWD', 'The speedometer needed an extra digit.'],
  gilt: ['6.0L twin-turbo V12', 620, 3.7, 'AWD', 'The door handles are polished by hand. Twice.'], dune: ['4.4L twin-turbo V8', 690, 3.5, '4WD', 'Goes anywhere. Would rather be seen.'],
  halo: ['5.2L V10', 810, 2.8, 'RWD', 'People lower their voices around it.'], throne: ['Quad motors and a W16', 2050, 1.8, 'AWD', 'Nobody asks what it costs. Nobody has to.'],
  heart: ['3.6L straight-six', 95, 18, 'RWD', 'Built by a boat maker who missed his father. Smells like a cabin.'], petal: ['0.5L two-cylinder', 18, 41, 'RWD', 'The smallest car ever loved this much.'],
  dust: ['7.5L big-block V8', 540, 4.2, 'RWD', 'Crossed the desert in one night. Nobody believes the driver.'], tide: ['5.4L V8', 365, 5.1, 'RWD', 'Half car, half speedboat, all trouble.'],
  cider: ['6.2L V8', 430, 4.6, 'RWD', 'Found in a barn under sixty years of apples.'], frost: ['6.0L turbo diesel V8', 800, 5, '6WD', 'Six wheels. Winter moves out of the way.'],
  regent: ['6.8L V12', 760, 3.4, 'RWD', 'Made for a king who never picked it up.'],
};
export const CATS = { economy: 'Economy cars', sedan: 'Sedans', suv: 'SUVs', truck: 'Trucks', muscle: 'Muscle cars', sports: 'Sports cars', luxury: 'Luxury cars', exotic: 'Exotics', classic: 'Classics' };
export const cat = m => m.id === 'regal' || m.id === 'notte' || m.id === 'gilt' ? 'luxury' : m.cls === 'classic' ? 'classic' : m.cls === 'exotic' || m.cls === 'hyper' ? 'exotic' : m.body === 'suv' ? 'suv' : m.cls === 'truck' ? 'truck' : m.body === 'muscle' ? 'muscle' : m.cls === 'sport' ? 'sports' : m.body === 'sedan' ? 'sedan' : 'economy';
// Property upgrades. They stay with you when you move, and every level changes how the lot looks.
export const UPGRADES = {
  sign:     { n: 'Roadside sign', d: 'More shoppers notice you', e: ['+6% shoppers', '+12% shoppers', '+20% shoppers'], x: [0, .06, .12, .20], cost: [600, 14000, 160000] },
  detail:   { n: 'Detailing station', d: 'Cheaper, faster washes', e: ['Washes 25% cheaper', 'Washes 50% cheaper', 'Washes are free'], x: [0, .25, .5, 1], cost: [900, 9000, 90000] },
  land:     { n: 'Landscaping', d: 'A nicer lot lifts every offer', e: ['Offers +1%', 'Offers +2%', 'Offers +3.5%'], x: [0, .01, .02, .035], cost: [1200, 18000, 200000] },
  light:    { n: 'Lighting', d: 'Stay visible into the evening', e: ['+5% shoppers', '+10% shoppers', '+16% shoppers'], x: [0, .05, .10, .16], cost: [1000, 12000, 140000] },
  park:     { n: 'Extra parking', d: 'Room for more cars', e: ['+1 space', '+3 spaces', '+8 spaces'], x: [0, 1, 3, 8], cost: [2500, 28000, 320000] },
  repair:   { n: 'Repair bay', d: 'Prepare more cars at once', e: ['2 cars at once, parts -5%', '3 cars at once, parts -10%', '5 cars at once, parts -15%'], x: [0, 1, 2, 4], cost: [3000, 30000, 300000] },
  office:   { n: 'Office', d: 'Space for more staff', e: ['+1 staff slot', '+2 staff slots', '+4 staff slots'], x: [0, 1, 2, 4], cost: [8000, 45000, 400000], from: 2 },
  lounge:   { n: 'Customer lounge', d: 'Comfy buyers are patient buyers', e: ['Patience +10', 'Patience +18', 'Patience +25'], x: [0, 10, 18, 25], cost: [7000, 40000, 350000], from: 2 },
  board:    { n: 'Billboard', d: 'The whole town sees you', e: ['+10% shoppers', '+20% shoppers', '+32% shoppers'], x: [0, .10, .20, .32], cost: [9000, 60000, 500000], from: 2 },
  show:     { n: 'Glass showroom', d: 'Your best car in the spotlight', e: ['Offers +1.5%', 'Offers +3%', 'Offers +5%'], x: [0, .015, .03, .05], cost: [25000, 120000, 800000], from: 3 },
  service:  { n: 'Service center', d: 'Fix other people\'s cars for income', e: ['$250 a day', '$900 a day', '$3,500 a day'], x: [0, 250, 900, 3500], cost: [30000, 150000, 1000000], from: 3 },
};
const UTIER = [0, 1, 2, 4]; // property tier needed for each level
// Bigger towns are tougher from the Independent Dealer up: rivals know what cars are worth, good people cost more, and buyers are fussier.
export const TOUGH = { bids: [0, 0, 0, 0.08, 0.1, 0.06, 0.04, 0.03], wage: [1, 1, 1, 1.5, 2.5, 3, 3, 3], fuss: [0, 0, 0, 0.6, 1, 0.6, 0.4, 0.4] };
export const TIERS = [null,
  { n: 'Home Driveway',             price: 0,          cap: 2,   sales: 0,   rep: 0,  reserve: 0,         traffic: 3.6, over: 0,        slots: 0,  npc: 5 },
  { n: 'Roadside Lot',         price: $c(10000),  cap: 6,   sales: 6,  rep: 10, reserve: $c(2500),  traffic: 6.5, over: $c(150),   slots: 2,  npc: 8 },
  { n: 'Independent Dealer',   price: $c(100000), cap: 15,  sales: 35,  rep: 35, reserve: $c(20000), traffic: 11, over: $c(2000),   slots: 5,  npc: 12 },
  { n: 'Regional Showroom',    price: $c(350000), cap: 35,  sales: 100, rep: 55, reserve: $c(60000), traffic: 18, over: $c(7500),  slots: 9,  npc: 16 },
  { n: 'Franchise Store',      price: $c(650000), cap: 48, sales: 190, rep: 65, reserve: $c(150000), traffic: 23, over: $c(10000), slots: 11, npc: 18 },
  { n: 'Luxury Showroom',      price: $c(1500000), cap: 60, sales: 320, rep: 75, reserve: $c(200000), traffic: 28, over: $c(14000), slots: 14, npc: 20 },
  { n: 'Empire Campus',        price: $c(5000000), cap: 150, sales: 700, rep: 90, reserve: $c(600000), traffic: 46, over: $c(25000), slots: 24, npc: 26 },
];
export const ROLES = {
  sales:   { n: 'Salesperson', wage: $c(100), d: 'Closes deals you do not take, down to your price floor, also while you are away. Gets a lower price than you would until trained. Will not touch a car nobody has checked. Earns 5% of profit.' },
  detail:  { n: 'Detailer', wage: $c(80), d: 'Cleans every car you bring in.' },
  mech:    { n: 'Mechanic', wage: $c(150), d: 'Checks every car on your lot for free and repairs unlisted ones at parts cost. Earns service income from the Independent Dealer up.' },
  photo:   { n: 'Photographer', wage: $c(75), d: 'Better listing photos bring 10% more buyers.' },
  smgr:    { n: 'Sales manager', wage: $c(350), d: 'Has cars checked, then prices and lists them for you.', tier: 3 },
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
  collector: { n: 'Collector', w: 6, will: [1.0, 1.15], bud: [1.05, 1.5], open: [.80, .92], pat: [80, 100], like: ['classic', 'exotic'] },
  loyal:    { n: 'Repeat customer', w: 10, will: [1.0, 1.1], bud: [1.0, 1.25], open: [.88, .95], pat: [90, 100], like: [] },
};
// How a buyer haggles. Players see a hint; good negotiators see the name.
export const TEMPERS = {
  easy: { n: 'Easygoing', w: 24, hint: ['Smiles a lot and has nowhere to be.', 'Nods along to everything you say.'] },
  bluff: { n: 'Bluffer', w: 22, hint: ['Says no, but keeps looking back at the car.', 'Has already picked a name for the car.'], d: 'Hold firm when they say it is their last offer.' },
  stone: { n: 'Poker face', w: 14, hint: ['Arms crossed. You cannot read a thing.', 'Has not blinked since walking in.'], d: 'Moves slowly. Small steps work best.' },
  chatty: { n: 'Talker', w: 16, hint: ['Has told you about two cousins already.', 'Wants to hear everything about the car.'], d: 'Has all day. Talk the car up.' },
  quick: { n: 'No-nonsense', w: 12, hint: ['Checks the time before saying hello.', 'Wants one fair number, not a show.'], d: 'Make few moves, and make them good.' },
  friend: { n: 'Brought a friend', w: 12, hint: ['A friend is already under the hood.', 'Their friend is tapping on the doors.'], d: 'The friend finds every flaw. A clean car impresses them.' } };
export const temper = (s, c) => { const T = TEMPERS[c.tmp]; return T && { k: c.tmp, n: T.n, hint: T.hint[c.look % T.hint.length], d: T.d, known: lvl(s, 'neg') >= 4 || c.tmp === 'friend' }; };
const FIRST = 'Dana Marcus Priya Leon Tessa Omar Nina Walt Gloria Hank Imani Theo Ruth Carlos Bea Sam Yuki Andre Holly Pete Farah Gus Lena Mo Jade Ivan Rosa Eli Kim Troy'.split(' ');
const LAST = 'Alvarez Booker Chen Dorsey Ellis Fuentes Grant Hayes Iverson Jacobs Keller Lowe Mendez Novak Ortiz Pruitt Quinn Reyes Shaw Tran'.split(' ');
const DEFECTS = [['Leaking head gasket', 'eng', 260], ['Weak alternator', 'eng', 120], ['Slipping clutch', 'trans', 240], ['Worn brake lines', 'tire', 130],
  ['Rusty subframe', 'ext', 280], ['Dead air conditioning', 'int', 150], ['Failing fuel pump', 'eng', 140], ['Rough gearbox', 'trans', 190]];
const EVENTS = [
  { id: 'truck', n: 'Truck season', d: 'Trucks and SUVs are worth 15% more.', cat: { truck: 1.15, suv: 1.15 }, days: 3 },
  { id: 'show', n: 'Classic car month', d: 'Classics, muscle and sports cars are worth 12% more.', cat: { classic: 1.12, sports: 1.12, muscle: 1.12 }, days: 3 },
  { id: 'gas', n: 'Gas prices jump', d: 'Economy cars and sedans up 12%, trucks down 6%.', cat: { economy: 1.12, sedan: 1.12, truck: .94 }, days: 3 },
  { id: 'school', n: 'Back to school', d: 'Economy cars are worth 12% more.', cat: { economy: 1.12 }, days: 3 },
  { id: 'slow', n: 'Slow week', d: '15% fewer shoppers in town.', leads: .85, days: 2 },
  { id: 'surge', n: 'Tax refunds are in', d: '30% more shoppers for a while.', leads: 1.3, days: 2 },
  { id: 'exotic', n: 'Celebrity in town', d: 'Exotics and luxury cars are worth 12% more.', cat: { exotic: 1.12, luxury: 1.12 }, days: 3, tier: 4 },
];
const GOALS = [
  { id: 'sell', n: 'Sell {q} cars', stat: 'sold', q: t => t < 2 ? 2 : 3 + t, cash: 250 },
  { id: 'gross', n: 'Earn {$} in sales profit', stat: 'gross', q: t => $c([0, 800, 2500, 8000, 25000, 50000, 90000, 250000][t]), cash: 300 },
  { id: 'jobs', n: 'Finish {q} repair or cleaning jobs', stat: 'jobs', q: t => 2 + t, cash: 200 },
  { id: 'inspect', n: 'Fully inspect {q} auction cars', stat: 'inspected', q: () => 3, cash: 150 },
  { id: 'restore', n: 'Bring a car to 90% condition', stat: 'restored', q: () => 1, cash: 350 },
  { id: 'order', n: 'Fill {q} customer order', stat: 'orders', q: () => 1, cash: 450 },
  { id: 'trade', n: 'Complete {q} trade-in', stat: 'trades', q: () => 1, cash: 500, tier: 2 },
  { id: 'new', n: 'Sell {q} brand-new cars', stat: 'newSold', q: () => 2, cash: 450, tier: 5, fr: 1 },
];

// ---------- random numbers (seeded, saved with the game) ----------
export function rnd(s) { let t = (s.rng = (s.rng + 0x6D2B79F5) | 0); t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const rr = (s, a, b) => a + (b - a) * rnd(s), ri = (s, a, b) => Math.floor(rr(s, a, b + 1)), pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
const wpick = (s, list, w) => { let x = rnd(s) * list.reduce((t, i) => t + w(i), 0); for (const i of list) if ((x -= w(i)) < 0) return i; return list.at(-1); };
const id = (s, p) => p + (++s.seq);
// Weekly goals run for seven game days.
const WEEKLY = [
  { id: 'wsell', n: 'Sell {q} cars this week', stat: 'sold', q: t => [0, 8, 14, 22, 34, 42, 50, 70][t], cash: 1500 }, { id: 'wgross', n: 'Earn {$} in profit this week', stat: 'gross', q: t => $c([0, 6000, 18000, 60000, 180000, 340000, 600000, 1800000][t]), cash: 1800 },
  { id: 'worder', n: 'Fill {q} customer orders', stat: 'orders', q: () => 4, cash: 1600 }, { id: 'wrestore', n: 'Bring {q} cars to 90% condition', stat: 'restored', q: t => 3 + t, cash: 1400 }, { id: 'winspect', n: 'Check over {q} cars', stat: 'inspected', q: () => 12, cash: 900 },
];
export const RANKS = ['Rookie', 'Driveway Dealer', 'Bargain Hunter', 'Wrench Turner', 'Smooth Talker', 'Lot Boss', 'Deal Maker', 'Auction Shark', 'Showroom Star', 'Road King', 'Car Baron', 'Auto Legend', 'Dealer Emperor'];
export const rankName = l => RANKS[Math.min(RANKS.length - 1, Math.floor((l - 1) / 2))];
const totalXp = s => Object.values(s.skills).reduce((a, b) => a + b, 0);
export const rankXp = l => l <= 1 ? 0 : Math.round(60 * Math.pow(l - 1, 2.35)); // total experience needed for a level
export const rankOf = x => { let l = 1; while (l < 99 && x >= rankXp(l + 1)) l++; return l; };
export const rank = s => { const x = totalXp(s), l = rankOf(x); return { l, name: rankName(l), k: Math.min(1, (x - rankXp(l)) / (rankXp(l + 1) - rankXp(l))) }; };
export const scale = s => [0, 1, 2.5, 7, 20, 36, 60, 160][s.tier]; // rewards keep pace with your business
export const TROPHIES = [
  ['first', 'First of many', 'Sell your first car', 'sold', 1, 150], ['ten', 'Double digits', 'Sell 10 cars', 'sold', 10, 350], ['fifty', 'Regular dealer', 'Sell 50 cars', 'sold', 50, 3000], ['two50', 'Volume king', 'Sell 250 cars', 'sold', 250, 20000], ['thousand', 'One thousand keys', 'Sell 1,000 cars', 'sold', 1000, 150000],
  ['best2', 'Nice flip', 'Make $2,000 on one car', 'best', $c(2000), 300], ['best10', 'Big fish', 'Make $10,000 on one car', 'best', $c(10000), 1500], ['best100', 'Whale', 'Make $100,000 on one car', 'best', $c(100000), 12000], ['mil', 'Millionaire', 'Earn $1 million in total profit', 'gross', $c(1000000), 25000],
  ['fix25', 'Grease monkey', 'Finish 25 repair or cleaning jobs', 'jobs', 25, 300], ['fix200', 'Master mechanic', 'Finish 200 jobs', 'jobs', 200, 6000], ['rest5', 'Good as new', 'Bring 5 cars to 90% condition', 'restored', 5, 400], ['rest40', 'Restoration artist', 'Bring 40 cars to 90% condition', 'restored', 40, 8000],
  ['look20', 'Sharp eye', 'Check over 20 cars', 'inspected', 20, 400], ['trade10', 'Horse trader', 'Complete 10 trade-ins', 'trades', 10, 1500], ['ord5', 'On a mission', 'Fill 5 customer orders', 'orders', 5, 350], ['ord40', 'They always call you', 'Fill 40 customer orders', 'orders', 40, 10000],
  ['show1', 'Best in show', 'Win a car show', 'showWins', 1, 1000], ['up5', 'Fixer upper', 'Buy 5 property upgrades', 'ups', 5, 800], ['up20', 'Dream dealership', 'Buy 20 property upgrades', 'ups', 20, 40000], ['show10', 'Show legend', 'Win 10 car shows', 'showWins', 10, 15000],
  ['book10', 'Collector', 'Own 10 different models', 'models', 10, 500], ['book30', 'Car encyclopedia', 'Own every model', 'models', Object.values(MODELS).filter(m => m.min < 99).length, 60000], ['keep5', 'Private collection', 'Keep 5 cars in your own garage', 'kept', 5, 4000],
  ['br1', 'Second location', 'Open a branch in another town', 'branches', 1, 8000], ['br5', 'Household name', 'Open all five branches', 'branches', 5, 250000], ['send20', 'Well connected', 'Send 20 cars to your branches', 'sent', 20, 20000],
  ['wreck1', 'Back from the dead', 'Finish a full restoration', 'resto', 1, 1500], ['wreck10', 'The resurrector', 'Finish 10 full restorations', 'resto', 10, 30000], ['tale5', 'Story hunter', 'Find 5 cars with a story', 'tales', 5, 1500], ['reg10', 'Like family', 'Welcome back 10 happy customers', 'regulars', 10, 4000],
  ['new1', 'New car smell', 'Sell your first brand-new car', 'newSold', 1, 4000], ['new100', 'Volume dealer', 'Sell 100 brand-new cars', 'newSold', 100, 60000], ['month1', 'On target', 'Reach a weekly brand goal', 'months', 1, 12000], ['month12', 'Dealer of the year', 'Reach 40 weekly brand goals', 'months', 40, 200000], ['gold1', 'Going for gold', 'Reach a Gold week', 'golds', 1, 20000], ['gold10', 'Gold standard', 'Reach 10 Gold weeks', 'golds', 10, 150000], ['extra25', 'One more thing', 'Sell 25 extras after a deal', 'extras', 25, 9000],
  ['cover5', 'Curious', 'Buy 5 mystery cars', 'covers', 5, 1200], ['duel1', 'Bragging rights', 'Win a dealer challenge', 'duels', 1, 1000], ['duel10', 'Undisputed', 'Win 10 dealer challenges', 'duels', 10, 25000], ['hot10', 'On fire', 'Reach a hot streak of 10', 'hot', 10, 2500], ['party5', 'Life of the lot', 'Hold 5 sale days', 'sales', 5, 6000],
  ['town5', 'Climbing', 'Pass 5 dealers in town', 'town', 5, 3000], ['town11', 'Top of the town', 'Be number one in town', 'town', 11, 100000], ['star1', 'A legend', 'Finish the story once', 'stars', 1, 2500], ['star5', 'Living legend', 'Earn 5 gold stars', 'stars', 5, 10000], ['lcar1', 'One of one', 'Win a legend car', 'lcars', 1, 2500], ['lcar7', 'The full set', 'Own all 7 legend cars', 'lcars', 7, 25000], ['celeb5', 'Famous friends', 'Find cars for 5 celebrities', 'celebs', 5, 5000],
].map(([id, n, d, stat, q, cash]) => ({ id, n, d, stat, q, cash }));
export const trophyValue = (s, t) => t.stat === 'models' ? Object.keys(s.book).filter(m => MODELS[m]?.min < 99).length : t.stat === 'kept' ? Object.keys(s.garage).length : t.stat === 'stars' ? stars(s) : t.stat === 'lcars' ? legendCars(s).length : s.stats[t.stat] || 0;
export const THEMES = { classic: 'Classic red', midnight: 'Midnight blue', mint: 'Mint diner', sunset: 'Sunset strip', gold: 'Gold label' };
export const WRAPS = { none: 'Plain', side: 'Side stripe', stripe: 'Racing stripes', two: 'Two-tone' };
export const FINISH = { gloss: 'Gloss', metal: 'Metallic', pearl: 'Pearl', matte: 'Matte' };
export const GCAP = [0, 1, 2, 4, 6, 7, 8, 10]; // private garage spaces by property
const say = (s, k, text, x) => { s.ev.push({ k, text, ...x }); if (s.ev.length > 60) s.ev.shift(); };
// The journal: a short running story of your business, shown on the home screen.
function jot(s, k, x, n) { s.log.push({ d: s.day, k, x, ...(n != null ? { n } : {}) }); if (s.log.length > 70) s.log.shift(); }
const ok = d => ({ ok: true, ...d }), no = error => ({ ok: false, error });

// ---------- money ----------
let away = null; // what each kind of money added up to while the player was gone
function post(s, kind, amt, note) { if (away) away[kind] = (away[kind] || 0) + amt;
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
  const c = rankOf(totalXp(s)); if (c > b) { const cash = $c(Math.round((50 + 35 * c) * scale(s) / 10) * 10); post(s, 'goal', cash, `Level ${c} reward`); jot(s, 'star', `You reached level ${c}: ${rankName(c)}.`, cash); say(s, 'rank', `Level ${c}: ${rankName(c)}`, { l: c, name: rankName(c), cash, isNew: rankName(c) !== rankName(b) }); }
}
const eff = (s, k) => Math.min(1, lvl(s, k) / 20); // full effect at level 20

// ---------- vehicles ----------
export const cls = v => CLASSES[MODELS[v.m].cls];
export const label = v => `${v.year} ${MODELS[v.m].n}`;
export const score = v => Object.keys(WEIGHT).reduce((t, p) => t + WEIGHT[p] * v.c[p], 0);
export const openDefects = v => v.defects.filter(d => !d.fixed);
export const known = v => openDefects(v).filter(d => d.found);

// A few cars have a past that makes them worth more. Nobody knows until someone looks closely.
function tale(s, m, odds) { if (rnd(s) >= odds) return {}; const c = cat(m), T = TALES.filter(x => !x.cats || x.cats.includes(c)); return { tale: pick(s, T).id }; }
export const taleOf = v => v.tale && v.tk ? TALES.find(x => x.id === v.tale) : null;
function reveal(s, v) { if (!v.tale || v.tk) return null; v.tk = true; const T = TALES.find(x => x.id === v.tale); s.stats.tales = (s.stats.tales || 0) + 1; jot(s, 'star', `The ${label(v)} has a story: ${T.t.toLowerCase()}.`); return T; }
function makeVehicle(s, o = {}) {
  const tier = s.tier, m = o.model ? MODELS[o.model] : (() => {
    const w = { econ: [0, 72, 40, 22, 12, 9, 6, 4][tier], truck: [0, 28, 42, 34, 26, 22, 18, 14][tier], classic: [0, 0, 18, 16, 14, 14, 14, 12][tier], sport: [0, 0, 0, 28, 30, 29, 28, 24][tier], exotic: [0, 0, 0, 0, 18, 22, 26, 28][tier], hyper: [0, 0, 0, 0, 0, 0, 8, 18][tier] };
    const c = o.cls || wpick(s, Object.keys(w), k => w[k]); return pick(s, Object.values(MODELS).filter(x => x.cls === c && x.min <= tier));
  })();
  const year = o.year || ri(s, m.y0, m.y1), age = YEAR - year, classic = m.cls === 'classic', fancy = m.cls === 'exotic' || m.cls === 'hyper';
  const mi = o.mi ?? Math.round((classic ? rr(s, 30000, 120000) : fancy ? age * rr(s, 900, 3500) : age * rr(s, 7000, 14500)) / 100) * 100 + ri(s, 0, 99);
  const q = o.q ?? rr(s, 38, 86), c = {};
  for (const p in PARTS) c[p] = o.c?.[p] ?? Math.round(clamp(q + rr(s, -20, 16), 8, 98));
  const defects = o.defects || [];
  if (!o.defects) for (const [n, part, cost] of DEFECTS) if (defects.length < 3 && rnd(s) < .055 + (70 - c[part]) * .002)
    defects.push({ n, part, cost: $c(Math.round(cost * CLASSES[m.cls].mult * rr(s, .8, 1.25) / 5) * 5), found: false, fixed: false });
  return { id: id(s, 'V'), m: m.id, year, mi, c, seen: { ext: true }, defects, accident: o.accident ?? rnd(s) < .16, color: o.color || pick(s, COLORS),
    mods: {}, ...(o.plain ? {} : tale(s, m, o.tale ?? .05)), noise: rr(s, -1, 1), basis: 0, costs: [], ask: 0, st: 'lot', day: s.day, listed: null, cleaned: false, disclose: true, src: 'Auction' };
}
// see = 'true' (everything), 'clean' (as if nothing were wrong), 'buyer' (what a buyer is told), 'you' (what you have found out)
export function value(s, v, see = 'true') {
  const m = MODELS[v.m], age = YEAR - v.year;
  const ageF = m.cls === 'classic' ? 1 : Math.max(.25, Math.pow(.94, age)), miF = clamp(1 - v.mi / 400000, .55, 1);
  let sc = 0; for (const p in WEIGHT) sc += WEIGHT[p] * (see === 'you' && !v.seen[p] ? 58 : v.c[p]);
  const stale = v.listed != null ? 1 - Math.min(.12, .003 * Math.max(0, s.day - v.listed)) : 1;
  const book = m.base * ageF * miF * (v.accident ? .85 : 1) * clamp((s.demand[cat(m)] || 1) * (s.event?.cat?.[cat(m)] || 1), .8, 1.2) * local(s, m) * stale;
  let x = book * (.45 + .55 * sc / 100);
  const ds = see === 'true' ? openDefects(v) : see === 'you' ? known(v) : see === 'clean' ? [] : v.disclose ? known(v) : [];
  for (const d of ds) x -= d.cost * 1.35;
  let mod = 0; for (const k in v.mods) mod += v.mods[k] * MODS[k].f * (m.cls === 'sport' || m.cls === 'classic' ? 1.1 : .9);
  x += Math.min(mod, x * .15); if (v.tale && v.tk) x *= TALES.find(q => q.id === v.tale)?.m || 1; if (v.wreck && !v.done) x *= .72; if (v.done) x *= v.done === 'orig' ? 1.15 : 1.05;
  return Math.round(clamp(x, Math.max($c(300), m.base * .03), m.base * 1.6) * (RARES[v.rare]?.m || 1));
}
export function estimate(s, v) { // what the player sees: a range that narrows with appraisal skill
  const w = .20 - .15 * eff(s, 'app'), mid = value(s, v, 'you') * (1 + v.noise * w * .5);
  const f = x => Math.round(x / 5000) * 5000; return { lo: f(mid * (1 - w)), mid: f(mid), hi: f(mid * (1 + w)), pct: Math.round(w * 100) };
}
export const badRep = s => s.tier < 2 ? 10 : 25; // a beginner on the driveway gets off lighter
export const risky = v => !v.nw && !inspected(v) || openDefects(v).some(d => d.found && !v.disclose); // selling this one could blow up in your face
export const unchecked = s => stock(s).filter(v => !v.nw && !inspected(v) && (v.st === 'inv' || v.st === 'listed'));
// What your name is worth at the table: -1 (nobody trusts you) to 1 (the whole town does).
export const trust = s => s.rep < 40 ? Math.max(-1, (s.rep - 40) / 40) * Math.min(1, runSold(s) / 15) : // a brand-new dealer is unknown, not disliked
  Math.min(1, (s.rep - 40) / 55);
export const inspected = v => Object.keys(PARTS).every(p => v.seen[p]);
export const stock = s => Object.values(s.cars);
export const up = (s, k) => UPGRADES[k].x[s.up[k] || 0];
export const cap = s => TIERS[s.tier].cap + up(s, 'park');
export const condition = v => { const n = score(v); return n >= 88 ? 'Like new' : n >= 74 ? 'Great' : n >= 60 ? 'Good' : n >= 45 ? 'Fair' : n >= 30 ? 'Rough' : 'Project'; };
export const group = (v, k) => { const g = GROUPS[k][1], w = g.reduce((a, p) => a + WEIGHT[p], 0); return g.reduce((a, p) => a + WEIGHT[p] * v.c[p], 0) / w; };
export const space = s => cap(s) - stock(s).length;
export const find = (s, vid) => s.cars[vid] || s.garage[vid] || s.auction.lots.find(l => l.v.id === vid)?.v || s.market.find(l => l.v.id === vid)?.v;

// ---------- new game ----------
export function newGame(seed, name = 'Alex', biz = 'Main Street Motors', look = 0, utc = 0) {
  const s = { ver: VERSION, seed, rng: seed | 0, seq: 0, name, biz, look, cash: 0, sum: 0, ledger: [], today: {}, reports: [], day: 1, t: 0, acc: 0, tier: 1, rep: 0,
    skills: { neg: 0, app: 0, mech: 0, mkt: 0, mgmt: 0 }, cars: {}, demand: {}, event: null, auction: { lots: [] }, market: [], cust: [], staff: [], ad: null,
    policy: { floor: 95, markup: 105, spend: $c(8000), take: true }, stats: { sold: 0, gross: 0, jobs: 0, inspected: 0, restored: 0, trades: 0, best: 0, walk: 0 },
    goals: [], book: {}, tut: 0, side: 0, ev: [], utc, tx: {}, invested: 0, seenLook: { n: 0, high: 0 } };
  Object.assign(s, extras(s)); s.av = look;
  for (const c in CATS) s.demand[c] = 1;
  post(s, 'start', $c(5000), 'Starting cash');
  dawn(s, true); s.today = {}; s.log = [{ d: 1, k: 'star', x: `${biz} is open for business, with one driveway and $5,000.` }];
  return s;
}
// Fields added after version 1. Old saves get these filled in when they load.
const extras = s => ({ av: null, orders: [], garage: {}, trophies: {}, gift: { n: 0, last: 0 }, week: null, show: null, showDay: 7, theme: 'classic', style: {}, fr: {}, up: {}, log: [], story: null, told: [], paused: false, boost: null, news: '', legacy: { stars: 0, perks: {}, city: 'maple', past: [] }, run: { sold: 0, gross: 0, golds: 0 }, stats: { sold: 0, gross: 0, jobs: 0, inspected: 0, restored: 0, trades: 0, best: 0, walk: 0, orders: 0, showWins: 0, shows: 0, ups: 0, ...s.stats } });
function dawn(s, first) {
  for (const c in CATS) s.demand[c] = clamp((s.demand[c] || 1) + rr(s, -.045, .045) + (1 - (s.demand[c] || 1)) * .12, .85, 1.15);
  if (s.event && s.day >= s.event.until) { say(s, 'event', `${s.event.n} is over`); s.event = null; }
  if (!s.event && s.day > 3 && rnd(s) < .28) { const e = pick(s, EVENTS.filter(e => !e.tier || s.tier >= e.tier)); s.event = { ...e, until: s.day + e.days }; say(s, 'event', `${e.n}: ${e.d}`); }
  if (s.ad && s.day >= s.ad.until) { say(s, 'info', `${ADS[s.ad.k].n} campaign ended`); s.ad = null; }
  // auction
  const n = Math.min(10, 7 + Math.min(3, s.tier)), lots = [];
  if (first) lots.push(tutorialLot(s, 0), tutorialLot(s, 1));
  while (lots.length < n) {
    const cheap = (lots.length < 3 && s.tier === 1) || (lots.length < 2 && s.cash < $c(4000));
    lots.push(makeLot(s, makeVehicle(s, cheap ? { cls: 'econ', year: ri(s, 2004, 2011) } : {})));
  }
  if (!first && struggling(s)) { const v = makeVehicle(s, { cls: 'econ', year: ri(s, 2003, 2008), q: rr(s, 45, 65), plain: 1 }), fee = tow(v) + $c(60), top = Math.max($c(200), Math.floor((s.cash - fee) * .7 / 5000) * 5000); lots[0] = makeLot(s, v, { start: Math.min(top, $c(200)), reserve: Math.min(top, $c(250)), rivals: [{ n: 'Hank P.', max: Math.round(top * .8 / 5000) * 5000 }], starter: true }); say(s, 'info', 'Times are tight. Rent and wages can wait, and Lot 1 is a car you can afford.'); }
  if (!first && !s.stats.sold) for (const l of lots.slice(0, 2)) { const top = r50(ceiling(s, l.v) * .78); if (top > l.start) { l.reserve = Math.min(l.reserve, top); for (const x of l.rivals) x.max = Math.min(x.max, top); } } // nobody should lose their first week
  s.auction = { day: s.day, lots };
  // private sellers + one rough project car
  s.market = [];
  for (let i = 0; i < 3; i++) { const wreck = i === 2 && { q: rr(s, 14, 28), tale: .3, cls: rnd(s) < [0, .4, .7, .75, .75, .75, .75, .75][s.tier] ? s.tier > 2 && rnd(s) < .4 ? 'sport' : 'classic' : undefined }, v = makeVehicle(s, wreck || {}); v.src = i === 2 ? 'Barn find' : i ? 'Private seller' : 'Quick sale'; if (i === 2) v.wreck = true; s.market.push({ v, price: r50(Math.max($c(300), value(s, v, i === 2 ? 'true' : 'clean') * (i === 2 ? rr(s, .8, .98) : i ? rr(s, .8, 1) : rr(s, .64, .8)))), project: i === 2 }); }
  s.side = 0; s.seenLook = { n: 0, high: 0 };
  const pool = GOALS.filter(g => (!g.tier || s.tier >= g.tier) && (!g.fr || signed(s).length)), gs = [];
  while (gs.length < 3) { const g = pick(s, pool); if (gs.some(x => x.id === g.id)) continue; gs.push({ id: g.id, key: s.day + g.id, q: g.q(s.tier), from: s.stats[g.stat] || 0, cash: $c(Math.round(g.cash * [0, .5, 1.6, 3.6, 8, 13, 20, 55][s.tier] / 5) * 5), done: false }); }
  s.goals = gs;
  if (!s.week || s.day >= s.week.until) { const w = []; while (w.length < 3) { const g = pick(s, WEEKLY); if (w.some(x => x.id === g.id)) continue; w.push({ id: g.id, key: 'w' + s.day + g.id, q: g.q(s.tier), from: s.stats[g.stat] || 0, cash: $c(Math.round(g.cash * .5 * scale(s) / 5) * 5), done: false }); } s.week = { from: s.day, until: s.day + 7, goals: w }; }
  // customer orders
  s.orders = s.orders.filter(o => { if (s.day <= o.until) return true; say(s, 'info', `${o.n} found a car somewhere else`); return false; });
  while (s.orders.length < (s.tier < 2 ? 2 : 3)) s.orders.push(makeOrder(s));
  s.boost = s.boost && s.boost.day === s.day ? s.boost : null; s.news = newsFor(s);
  if (!first && !s.story && s.stats.sold && rnd(s) < .6) { const fit = STORIES.filter(x => (x.min || 1) <= s.tier && s.tier <= (x.max || 7) && (!x.fr || signed(s).length)), left = fit.filter(x => !s.told.includes(x.id)), q = pick(s, left.length ? left : fit); if (!left.length) s.told = []; s.told.push(q.id); s.story = { id: q.id, d: s.day }; }
  if (s.day > s.showDay) { s.showDay += 7; s.show = null; } if (s.day === s.showDay) say(s, 'event', 'The weekly car show is today. Enter your best car!');
  if (!first) legendMorning(s);
}
function newsFor(s) { if (s.event) return `${s.event.n}: ${s.event.d}`; const a = Object.entries(s.demand).sort((x, y) => y[1] - x[1]), h = a[0], l = a.at(-1), p = x => Math.round(Math.abs(x[1] - 1) * 100); if (Math.max(p(h), p(l)) < 1) return 'A calm market. Every kind of car sells at a normal price today.'; return h[1] - 1 >= 1 - l[1] ? `${CATS[h[0]]} are in demand, up ${p(h)}%` : `${CATS[l[0]]} are slow right now, down ${p(l)}%. Good time to buy.`; }
export const story = s => s.story && STORIES.find(x => x.id === s.story.id);
export const storyCost = (s, a) => a.cost ? $c(Math.round(a.cost * Math.sqrt(scale(s)))) : 0;
export function choose(s, i) { // answer a text event
  const q = story(s), a = q?.a[i]; if (!a) return no('Nothing to decide.'); const cost = storyCost(s, a); if (s.cash < cost) return no(`You need ${usd(cost)}.`);
  const o = wpick(s, a.o, x => x.w); s.story = null; if (cost) post(s, 'life', -cost, q.t); let cash = 0; if (o.cash) { cash = o.cash > 0 ? $c(Math.round(o.cash * Math.sqrt(scale(s)))) : -Math.min(s.cash, $c(Math.round(-o.cash * Math.sqrt(scale(s))))); if (cash) post(s, 'life', cash, q.t); }
  if (o.rep) s.rep = clamp(s.rep + o.rep, 0, 100); for (const k in o.xp || {}) xp(s, k, o.xp[k]); if (o.buyers) s.boost = { x: o.buyers, day: s.day + (s.t > DAY * .6 ? 1 : 0) }; jot(s, 'story', `${q.t}: ${o.x}`); return ok({ x: o.x, t: q.t, cash, rep: o.rep || 0, xp: o.xp, buyers: o.buyers });
}
export const upCost = (s, k) => { const n = s.up[k] || 0; return n > 2 ? 0 : Math.round($c(UPGRADES[k].cost[n]) * (1 - .08 * lperk(s, 'build'))); };
export const upTier = (s, k) => Math.max(UPGRADES[k].from || 1, UTIER[(s.up[k] || 0) + 1] || 9);
export function upgrade(s, k) { const u = UPGRADES[k], n = s.up[k] || 0; if (!u) return no('Unknown upgrade.'); if (n > 2) return no('Fully upgraded.'); if (upTier(s, k) > s.tier) return no(`Needs the ${TIERS[upTier(s, k)].n}.`); const c = upCost(s, k); if (s.cash < c) return no(`You need ${usd(c)}.`); post(s, 'upgrade', -c, `${u.n}, level ${n + 1}`); s.up[k] = n + 1; s.stats.ups++; jot(s, 'build', `You built: ${u.n.toLowerCase()}, level ${n + 1}. ${u.e[n]}.`); return ok({ n: n + 1 }); }
const WANT = { hatch: 'small hatchback', sedan: 'sedan', wagon: 'wagon', pickup: 'pickup truck', suv: 'SUV', van: 'van', classic: 'classic cruiser', muscle: 'muscle car', coupe: 'sports coupe', roadster: 'convertible', exotic: 'exotic' };
const WHY = { hatch: ['My daughter just got her license.', 'I need something easy to park.'], sedan: ['My old one finally gave up.', 'Just need to get to work and back.'], wagon: ['We are a camping family now.', 'Two dogs. Big ones.'], pickup: ['Starting my own landscaping business.', 'I promised my dad I would find a good one.'], suv: ['Baby number three is on the way!', 'We are moving up to the mountains.'], van: ['My band needs wheels.', 'I am opening a flower shop.'], classic: ['My parents drove one on their honeymoon.', 'I had one in high school and never got over it.'], muscle: ['Turning sixty. My wife said yes.', 'I want to hear it before I see it.'], coupe: ['I got the promotion!', 'Weekend car. No kids allowed.'], roadster: ['Retired last Friday. Top down from now on.', 'We are driving the whole coast road.'], exotic: ['Money is not the problem. Finding a good one is.', 'My lawyer says I deserve it.'] };
function makeOrder(s) {
  const pool = Object.values(MODELS).filter(m => CLASSES[m.cls].tier <= Math.max(s.tier, 1) && m.min <= s.tier), m = wpick(s, pool, m => (m.cls === 'econ' ? 4 : m.cls === 'truck' ? 3 : 2) * (s.orders.some(o => o.body === m.body) ? .1 : 1));
  const used = s.orders.map(o => o.n.split(' ')[0]); return { id: id(s, 'O'), n: pick(s, FIRST.filter(n => !used.includes(n))) + ' ' + pick(s, LAST), look: ri(s, 0, 9999), body: m.body, min: ri(s, 11, 17) * 5, mult: Math.round(rr(s, 103, 111)) / 100, until: s.day + ri(s, 4, 7), why: pick(s, WHY[m.body]) };
}
export const orderText = o => `${/^[aeiou]|^SUV/.test(WANT[o.body]) ? 'An' : 'A'} ${WANT[o.body]} in ${o.min}% shape or better`;
export const orderFits = (s, o) => stock(s).filter(v => MODELS[v.m].body === o.body && (v.st === 'inv' || v.st === 'listed') && !s.cust.some(c => c.vid === v.id && c.st === 'deal'));
export const orderPay = (s, o, v) => r50(value(s, v, 'buyer') * o.mult);
export function deliver(s, oid, vid) {
  const o = s.orders.find(o => o.id === oid), v = s.cars[vid]; if (!o) return no('That order is gone.'); if (!v || !orderFits(s, o).includes(v)) return no('That is not what they asked for.'); if (score(v) < o.min) return no(`They want ${o.min}% condition. This one is at ${Math.floor(score(v))}%.`);
  const p = orderPay(s, o, v); dropBuyers(s, vid, 'The car was just sold'); const q = settle(s, { tx: 'order:' + oid, vid, price: p, n: o.n }); if (!q.ok) return q;
  s.orders = s.orders.filter(x => x !== o); s.stats.orders++; jot(s, 'sell', `You found ${o.n} the right car: a ${label(v)}.`, q.gross); if (!q.note) s.rep = clamp(s.rep + 1, 0, 100); q.rep += q.note ? 0 : 1; return { ...q, order: true, look: o.look };
}
// ---------- your own garage, car shows, track, extras ----------
export const gcap = s => GCAP[s.tier];
export function keep(s, vid) { const v = s.cars[vid]; if (!v || (v.st !== 'inv' && v.st !== 'listed')) return no('That car is busy right now.'); if (Object.values(s.garage).filter(v => !v.mine).length >= gcap(s)) return no(`Your garage holds ${gcap(s)}. A bigger property adds space.`); if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.'); dropBuyers(s, vid, 'You decided to keep the car'); delete s.cars[vid]; v.st = 'kept'; v.listed = null; s.garage[vid] = v; return ok(); }
export function unkeep(s, vid) { const v = s.garage[vid]; if (!v) return no('Not in your garage.'); if (v.mine) return no(v.lc ? 'Legend cars are never for sale.' : 'This one came with you. It is not for sale.'); if (space(s) < 1) return no('No parking space on the lot.'); delete s.garage[vid]; v.st = 'inv'; s.cars[vid] = v; return ok(); }
const RARE = { econ: 0, truck: 5, sport: 12, classic: 17, exotic: 20, hyper: 25 };
export const showScore = v => Math.round(score(v) * .62 + RARE[MODELS[v.m].cls] + Math.min(9, Object.keys(v.mods).length * 3) + (v.cleaned ? 4 : 0));
export const showOn = s => s.day === s.showDay;
export function enterShow(s, vid) {
  const v = s.garage[vid] || s.cars[vid]; if (!showOn(s)) return no(`The next car show is on day ${s.showDay}.`); if (s.show) return no('You already entered today.'); if (!v || (v.st !== 'kept' && v.st !== 'inv' && v.st !== 'listed')) return no('Pick a car that is home.');
  const mine = Math.min(100, showScore(v) + ri(s, 0, 6)), top = [0, 58, 64, 70, 76, 79, 82, 88][s.tier], field = []; for (let i = 0; i < 5; i++) { const m = pick(s, Object.values(MODELS).filter(m => CLASSES[m.cls].tier <= s.tier + 1 && m.min <= s.tier + 1)); field.push({ n: pick(s, FIRST) + ' ' + pick(s, LAST)[0] + '.', car: m.n, m: m.id, body: m.body, color: pick(s, COLORS), pts: Math.round(rr(s, top - 22, top + 8)) }); }
  const all = [...field, { you: true, n: s.name, car: MODELS[v.m].n, m: v.m, body: MODELS[v.m].body, color: v.color, pts: mine }].sort((a, b) => b.pts - a.pts || (a.you ? -1 : 1)), place = all.findIndex(x => x.you) + 1, cash = $c(Math.round([0, 1200, 600, 300, 100, 50, 25][place] * scale(s)));
  s.show = { place, cash, all }; s.stats.shows++; if (place === 1) { s.stats.showWins++; v.wins = (v.wins || 0) + 1; } post(s, 'goal', cash, `Car show, place ${place}`); jot(s, 'star', `Your ${MODELS[v.m].n} took place ${place} at the car show.`, cash); s.rep = clamp(s.rep + (place < 4 ? 1 : 0), 0, 100); xp(s, 'mkt', 25); return ok(s.show);
}
export function claimTrophy(s, tid) { const t = TROPHIES.find(t => t.id === tid); if (!t || s.trophies[tid]) return no('Already claimed.'); if (trophyValue(s, t) < t.q) return no('Not finished yet.'); s.trophies[tid] = s.day; post(s, 'goal', $c(t.cash), t.n); return ok({ cash: $c(t.cash) }); }
export const trophyReady = s => TROPHIES.filter(t => !s.trophies[t.id] && trophyValue(s, t) >= t.q);
// Daily gift: one per real day. Missing days never resets it.
export const giftCash = (s, i) => $c(Math.round([100, 120, 150, 180, 220, 280, 700][i % 7] * scale(s)));
export const giftReady = (s, day) => s.stats.sold > 0 && day > s.gift.last;
export function claimGift(s, day) { if (!giftReady(s, day)) return no('Come back tomorrow.'); const c = giftCash(s, s.gift.n); s.gift = { n: s.gift.n + 1, last: day }; post(s, 'goal', c, 'Daily gift'); return ok({ cash: c }); }
function makeLot(s, v, o = {}) {
  const f = value(s, v, 'clean') * (s.tier < 3 ? .92 : 1), hot = TOUGH.bids[s.tier] && !o.starter && rnd(s) < .6 ? TOUGH.bids[s.tier] : 0, n = ri(s, 2, 4), rivals = []; // hot: a lot the serious buyers came for. The rest can still be bargains.
  // the other bidders have not looked closely either; small-town crowds are cautious
  for (let i = 0; i < n; i++) rivals.push({ n: pick(s, FIRST) + ' ' + pick(s, LAST)[0] + '.', max: r50(f * (rr(s, .58, .88) + hot) * (1 - .03 * lperk(s, 'bids'))) });
  if (!o.starter && s.stats.sold > 1 && rnd(s) < .4) { const i = clamp(Math.round((s.tier > 4 ? s.tier - 1 : s.tier) * 1.6) - 2 + ri(s, 0, 3), 0, RIVALS.length - 1), R = RIVALS[i], c = cat(MODELS[v.m]), love = R.love === 'rough' ? score(v) < 50 : R.love?.includes(c); rivals[0] = { n: R.p, i, max: r50(f * ((love ? rr(s, .72, .92) : rr(s, R.lo || .55, R.up || .8)) + hot * .8)), jump: R.jump }; }
  const start = Math.max($c(300), Math.round(f * rr(s, .44, .56) / 10000) * 10000);
  return { v, start, reserve: Math.max(start, r50(f * (rr(s, .52, .72) + hot * .8))), cur: 0, lead: null, rivals, st: 'open', log: [], ...(hot && { hot: 1 }), ...o };
}
function tutorialLot(s, i) {
  const v = makeVehicle(s, i ? { model: 'lark', year: 2009, mi: 124300, c: { ext: 58, int: 60, eng: 62, trans: 70, tire: 45 }, defects: [], accident: false, color: COLORS[3] }
    : { model: 'dart', year: 2010, mi: 98200, c: { ext: 48, int: 52, eng: 60, trans: 74, tire: 34 }, defects: [], accident: false, color: COLORS[0] });
  v.noise = 0;
  return makeLot(s, v, { start: $c(1400), reserve: $c(1600), rivals: [{ n: 'Hank P.', max: $c(1800) }, { n: 'Gloria B.', max: $c(1650) }], starter: true });
}
export const GOAL = g => { const t = [...GOALS, ...WEEKLY].find(x => x.id === g.id); return { text: t.n.replace('{q}', g.q).replace('{$}', usd(g.q)), stat: t.stat }; };
export const goalProgress = (s, g) => Math.min(g.q, (s.stats[GOAL(g).stat] || 0) - g.from);

// ---------- auction ----------
export const increment = c => c < $c(3000) ? $c(100) : c < $c(10000) ? $c(250) : c < $c(30000) ? $c(500) : c < $c(200000) ? $c(1000) : $c(5000);
export const auctionFee = h => Math.max($c(75), Math.round(h * .03));
export const nextBid = l => l.cur ? l.cur + increment(l.cur) : l.start;
export const tow = v => $c(cls(v).tow);
export function repairBill(s, v) { // expected cost to bring known problems into shape
  if (canRestore(v)) return v.rest ? (4 - v.rest.n) * v.rest.step : restPlan(s, v, 'orig').cost;
  let t = 0; for (const p in PARTS) { const c = v.seen[p] ? v.c[p] : 58; if (c < 70) t += (75 - c) * UNIT[p] * cls(v).mult * 60; }
  return Math.round(t) + known(v).reduce((a, d) => a + d.cost, 0);
}
export function ceiling(s, v) { // highest hammer price that still leaves a sensible margin
  const mid = estimate(s, v).mid, room = mid - repairBill(s, v) - tow(v) - Math.round(mid * .12) - Math.round(mid * (inspected(v) ? .02 : .07));
  const h = room / 1.03 * .03 >= $c(75) ? room / 1.03 : room - $c(75); return Math.max(0, Math.floor(h / 5000) * 5000);
}
const lotOf = (s, vid) => s.auction.lots.find(l => l.v.id === vid);
export function bid(s, vid, amt) {
  const l = lotOf(s, vid); if (!l || l.st !== 'open') return no('This lot is closed.');
  if (l.lead === 'you' && l.cur >= l.reserve) return no('You already lead this lot.');
  amt ??= nextBid(l); if (!Number.isInteger(amt) || amt < nextBid(l)) return no('Bid is too low.');
  if (space(s) < 1 && !l.v.lc) return no('No parking space. Sell a car first.');
  if (s.cash < amt + auctionFee(amt) + tow(l.v)) return no('Not enough cash for the bid, fee and towing.');
  l.cur = amt; l.lead = 'you'; l.log.push({ w: 'You', a: amt });
  const next = nextBid(l), live = l.rivals.filter(r => r.max >= next); l.round = (l.round || 0) + 1;
  if (live.length) { // rivals push harder each round, so every lot is settled in a handful of bids
    const r = l.round > 2 ? live.reduce((a, b) => a.max > b.max ? a : b) : pick(s, live), jump = r.jump ? 1 : [.4, .6, .85, 1, 1][Math.min(4, l.round - 1)]; l.cur = Math.max(next, Math.min(r.max, r50(next + (r.max - next) * jump))); l.lead = r.n; l.log.push({ w: r.n, a: l.cur }); return ok({ state: 'outbid', by: r.n, cur: l.cur }); }
  if (amt < l.reserve) return ok({ state: 'reserve', cur: amt });
  return win(s, l);
}
function win(s, l) {
  const v = l.v, fee = auctionFee(l.cur); l.st = 'won'; for (const x of l.rivals) if (x.i != null && l.log.some(y => y.w === x.n)) { (s.duel ||= {})[x.i] = (s.duel[x.i] || 0) + 1; }
  post(s, 'purchase', -l.cur, label(v)); addCost(s, v, 'Hammer price', l.cur);
  post(s, 'fee', -fee, 'Auction fee'); addCost(s, v, 'Auction fee', fee);
  const c = tow(v); post(s, 'tow', -c, label(v)); addCost(s, v, 'Delivery', c); if (v.lc) { own(s, v, 'kept'); delete s.cars[v.id]; v.mine = 'legend'; s.garage[v.id] = v; jot(s, 'star', `You won the ${MODELS[v.m].n}, the legend car of ${CITIES[v.lc].n}!`, -(l.cur + fee + c)); return ok({ state: 'won', cur: l.cur, fee, vid: v.id, legend: v.lc }); }
  own(s, v, 'transit'); v.until = now(s) + 15; jot(s, 'buy', `You won a ${label(v)} at auction.`, -(l.cur + fee + c));
  return ok({ state: 'won', cur: l.cur, fee, vid: v.id });
}
export function pass(s, vid) {
  const l = lotOf(s, vid); if (!l || l.st !== 'open') return no('This lot is closed.');
  if (l.lead === 'you' && l.cur >= l.reserve) return no('You already won this lot.');
  const m = l.rivals.map(r => r.max).sort((a, b) => b - a), h = Math.max(l.cur, Math.min(m[0], (m[1] || l.start) + increment(m[1] || l.start)));
  l.st = h >= l.reserve && m[0] >= l.start ? 'gone' : 'unsold'; l.cur = h; l.lead = l.st === 'gone' ? l.rivals.find(r => r.max === m[0]).n : null; return ok({ state: l.st, cur: h });
}
const addCost = (s, v, n, c) => { v.basis += c; v.costs.push({ n, c }); };
function own(s, v, st) { v.st = st; v.day = s.day; s.cars[v.id] = v; s.book[v.m] = s.book[v.m] || { own: 0, sold: 0 }; s.book[v.m].own++; }
// Bid for the player up to a limit. Returns every step so the screen can play it back.
export function bidUpTo(s, vid, max) { const l = lotOf(s, vid), steps = []; if (!l || l.st !== 'open') return no('This lot is closed.'); if (nextBid(l) > max) return no('Your limit is below the next bid.'); while (l.st === 'open' && nextBid(l) <= max) { const q = bid(s, vid); if (!q.ok) { if (!steps.length) return q; break; } steps.push({ ...q, mine: l.log.filter(x => x.w === 'You').at(-1).a }); if (q.state === 'won') break; } return ok({ steps, state: steps.at(-1).state }); }
export const now = s => s.day * DAY + s.t;
// ---------- the car under the cover ----------
// One a day. You see its shape and three honest clues; the price is set before anyone lifts the cover, so reading the clues is the game.
// It has its own dice, so it never disturbs the rest of the day.
function apart(s, salt, f) { const k = s.rng; s.rng = Math.imul(s.seed ^ salt, 2654435761) ^ Math.imul(s.day, 40503); rnd(s); try { return f(); } finally { s.rng = k; } }
export function cover(s) { s.myst = null; if (s.stats.sold < 2) return; apart(s, 77, () => {
  const v = makeVehicle(s, { q: rr(s, 24, 94), tale: .28 }), m = MODELS[v.m], y = Math.round((m.y0 + m.y1) / 2), old = m.cls === 'classic';
  const plain = { ...v, c: Object.fromEntries(Object.keys(PARTS).map(p => [p, 60])), year: y, mi: old ? 75000 : m.cls === 'exotic' || m.cls === 'hyper' ? (YEAR - y) * 2200 : (YEAR - y) * 10700, defects: [], accident: false, tale: undefined };
  const c = v.c, C = [c.tire > 68 ? 'You lift one corner. The tires look nearly new.' : c.tire < 42 ? 'You lift one corner. The tires are bald.' : 'You lift one corner. The tires are worn, but fine.', c.eng > 68 ? 'The seller started it up. It purrs.' : c.eng < 42 ? 'There is a puddle of oil under it.' : 'The engine runs, with a little cough.', c.ext > 68 ? 'The wind moves the cover. The paint shines.' : c.ext < 42 ? 'The wind moves the cover. You see rust.' : 'The wind moves the cover. A few scratches.', v.year > y + 2 ? 'The seller says it is one of the newer ones.' : v.year < y - 2 ? 'The seller says it is one of the older ones.' : 'The seller is not sure what year it is.'];
  const clues = []; while (clues.length < 3) { const x = pick(s, C); if (!clues.includes(x)) clues.push(x); } if (v.tale && rnd(s) < .7) clues[2] = 'The seller smiles: "This one has a story."';
  v.src = 'Mystery car'; s.myst = { v, clues, body: m.body, price: r50(Math.max($c(300), value(s, plain) * rr(s, .74, .96))) }; }); }
export function unveil(s) { const q = s.myst; if (!q) return no('That car is gone. A new one comes tomorrow.'); const { v, price } = q, c = tow(v); if (space(s) < 1) return no('No parking space. Sell a car first.'); if (s.cash < price + c) return no(`You need ${usd(price + c)}, delivery included.`);
  s.myst = null; post(s, 'purchase', -price, `Mystery car: ${label(v)}`); addCost(s, v, 'Purchase price', price); post(s, 'tow', -c, label(v)); addCost(s, v, 'Delivery', c); for (const p in PARTS) v.seen[p] = true; for (const d of v.defects) d.found = true; own(s, v, 'transit'); v.until = now(s) + 15; s.stats.covers = (s.stats.covers || 0) + 1; const T = reveal(s, v), is = estimate(s, v).mid;
  jot(s, 'buy', `Under the cover: a ${label(v)}.`, -(price + c)); return ok({ vid: v.id, price, is, up: is - price - c, tale: !!T }); }

// ---------- dealer challenges ----------
// Now and then a rival dealer dares you to outsell them for five days. Play for fun, or put money on it. Their pace follows yours, so it stays close.
export const CHDAYS = 5, CH = { sold: { n: 'Sell the most cars', u: 'sold', f: 1 }, gross: { n: 'Make the most profit', u: 'profit', f: 1 }, truck: { n: 'Sell the most trucks and SUVs', u: 'trucks and SUVs', f: .4 } };
const pace7 = (s, k) => { const r = s.reports.slice(-7); return r.length ? r.reduce((a, x) => a + Math.max(0, x[k] || 0), 0) / r.length : 0; };
export const chPot = s => $c(Math.round(350 * scale(s) / 50) * 50), chPrize = s => $c(Math.round(150 * scale(s) / 50) * 50);
function chDay(s) { const c = s.ch; if (!c) { if (s.stats.sold < 5 || s.day < (s.chNext || 0)) return; apart(s, 131, () => { const i = clamp(Math.round((s.tier > 4 ? s.tier - 1 : s.tier) * 1.6) - 2 + ri(s, 0, 3), 0, RIVALS.length - 1), k = pick(s, Object.keys(CH)); s.ch = { i, k, st: 'offer', until: s.day + 2 }; }); say(s, 'info', `${RIVALS[s.ch.i].p} has a challenge for you`); return; }
  if (c.st === 'offer') { if (s.day >= c.until) { s.ch = null; s.chNext = s.day + 3; } return; }
  apart(s, 211, () => { c.them += Math.max(0, c.k === 'gross' ? r50(c.pace * rr(s, .35, 1.65)) : Math.floor(c.pace * rr(s, .3, 1.7) + rnd(s))); }); if (s.day < c.until) return;
  const win = c.you > c.them, tie = c.you === c.them, cash = win ? c.stake ? c.stake * 2 : c.prize : tie ? c.stake : 0, R = RIVALS[c.i]; if (cash) post(s, 'life', cash, `Challenge with ${R.p}`); if (win) { s.stats.duels = (s.stats.duels || 0) + 1; s.rep = clamp(s.rep + 2, 0, 100); }
  jot(s, win ? 'star' : 'story', win ? `You beat ${R.p} in a challenge!` : tie ? `You tied with ${R.p}.` : `${R.p} won the challenge this time.`, win ? cash - (c.stake || 0) : c.stake && !tie ? -c.stake : undefined); (s.pops ||= []).push({ k: 'duel', i: c.i, ch: c.k, you: c.you, them: c.them, win, tie, cash, stake: c.stake }); if (s.pops.length > 3) s.pops.shift(); s.ch = null; s.chNext = s.day + 4; }
export function takeCh(s, stake) { const c = s.ch; if (!c || c.st !== 'offer') return no('That challenge is over.'); const p = stake ? chPot(s) : 0; if (s.cash < p) return no(`You need ${usd(p)}.`); if (p) post(s, 'life', -p, `Bet with ${RIVALS[c.i].p}`); const k = c.k === 'gross' ? 'gross' : 'sold', least = c.k === 'gross' ? $c(250) * scale(s) : .7; Object.assign(c, { st: 'on', stake: p, prize: chPrize(s), you: 0, them: 0, pace: Math.max(pace7(s, k) * CH[c.k].f, least * (c.k === 'truck' ? .7 : 1)) * (RIVALS[c.i].jump ? 1.02 : .92), until: s.day + CHDAYS }); return ok(); }
export function skipCh(s) { if (s.ch?.st !== 'offer') return no('Nothing to turn down.'); s.ch = null; s.chNext = s.day + 4; return ok(); }

// ---------- sale days ----------
// Throw a party on the lot: a crowd for one full day, then the town needs a rest.
export const SALES = { cook: { n: 'Hot dog cookout', d: 'Free lunch keeps shoppers patient.', cost: 110, x: 1.6, pat: 12 }, bounce: { n: 'Bounce house', d: 'Families stay longer, and so do their parents.', cost: 190, x: 1.8, pat: 18 }, band: { n: 'Live band', d: 'The biggest crowd, in the mood to spend.', cost: 320, x: 2.2, pat: 0, will: .015 } };
export const saleCost = (s, k) => $c(Math.round(SALES[k].cost * scale(s) / 10) * 10), saleOn = s => s.sale && now(s) < s.sale.until ? SALES[s.sale.k] : null, SALEREST = 7;
export function holdSale(s, k) { if (!SALES[k]) return no('Unknown event.'); if (s.tier < 2) return no(`Needs the ${TIERS[2].n}.`); if (saleOn(s)) return no('A sale day is already on.'); if (s.day < (s.saleNext || 0)) return no(`The next one can be on day ${s.saleNext}.`); if (!stock(s).some(v => v.st === 'listed')) return no('List a car for sale first.'); const c = saleCost(s, k); if (s.cash < c) return no(`You need ${usd(c)}.`); post(s, 'ads', -c, SALES[k].n); s.sale = { k, until: now(s) + DAY, n: 0, sold: 0 }; s.saleNext = s.day + SALEREST; s.stats.sales = (s.stats.sales || 0) + 1; jot(s, 'star', `Sale day! ${SALES[k].n} on the lot.`, -c); return ok({ c }); }

// ---------- hot streaks ----------
// Deals you close yourself at a profit, one after another. Shoppers hear about it; a walkout ends it, and it cools a little every night.
export const hotLift = n => n >= 8 ? .03 : n >= 5 ? .02 : n >= 3 ? .01 : 0, hotCash = s => $c(Math.round(60 * scale(s) / 5) * 5);
function heat(s, r) { if (r.gross <= 0 || r.bad) { s.hot = 0; return; } s.hot = (s.hot || 0) + 1; s.stats.hot = Math.max(s.stats.hot || 0, s.hot); r.hot = s.hot; if (s.hot % 5 === 0) { r.hotCash = hotCash(s); post(s, 'goal', r.hotCash, `Hot streak of ${s.hot}`); } }
function cool(s, r) { if (r.state === 'left' && s.hot) { r.lost = s.hot; s.hot = 0; } return ok(r); }
export function buyDirect(s, vid) {
  const i = s.market.findIndex(l => l.v.id === vid); if (i < 0) return no('That car is gone.');
  const { v, price } = s.market[i], c = tow(v);
  if (space(s) < 1) return no('No parking space. Sell a car first.'); if (s.cash < price + c) return no('Not enough cash for the car and towing.');
  s.market.splice(i, 1); post(s, 'purchase', -price, label(v)); addCost(s, v, 'Purchase price', price); post(s, 'tow', -c, label(v)); addCost(s, v, 'Delivery', c);
  own(s, v, 'transit'); v.until = now(s) + 15; jot(s, 'buy', `You bought a ${label(v)}.`, -(price + c)); return ok({ vid });
}

// ---------- the franchise: brand-new cars at invoice ----------
// Sign with a car maker, buy its new cars at invoice, and sell enough of them every week. Bronze keeps the contract; Silver and Gold are for going further.
export const TERM = 7, BAN = 28, PUSH = 2, GOLDCUT = .05; // a goal runs seven days; the last two are the week-end push
export const BRANDS = {
  pico:     { n: 'Pico', d: 'Small city cars. Low prices, easy to sell, but they want a lot of them.', models: ['dart', 'volt', 'sol', 'surge'], need: 30, fee: $c(40000), tier: 5, c: '#1fae94' },
  halden:   { n: 'Halden', d: 'Sensible cars for sensible families. A safe first brand.', models: ['metro', 'regal', 'trail', 'crest', 'grand'], need: 25, fee: $c(60000), tier: 5, c: '#2f7fe0' },
  ridgeway: { n: 'Ridgeway', d: 'Trucks and SUVs. More money in every sale, and in every car on the lot.', models: ['summit', 'timber', 'rover', 'mesa', 'glacier'], need: 21, fee: $c(90000), tier: 5, c: '#25803f' },
  vantor:   { n: 'Vantor', d: 'Loud muscle cars. Fewer buyers, bigger smiles.', models: ['riot', 'outlaw', 'brute', 'havoc'], need: 19, fee: $c(110000), tier: 5, c: '#cf2f28' },
  aurelio:  { n: 'Aurelio', d: 'Hand-built exotics. A handful a week is plenty.', models: ['notte', 'falco', 'serata', 'regina'], need: 8, fee: $c(400000), tier: 6, c: '#8a1c2e' },
  corvane:  { n: 'Corvane', d: 'The fastest cars money can buy, for people with that much money.', models: ['mantis', 'talon', 'zenith', 'apex'], need: 5, fee: $c(900000), tier: 7, c: '#3a2a6a' },
  auric:    { n: 'Auric', d: 'Never advertises. Only calls legends. Gold trim on everything, and it does not use up a brand spot.', models: ['gilt', 'dune', 'halo', 'throne'], need: 5, fee: $c(400000), tier: 6, c: '#a67c1a', secret: 1 },
};
export const LEVELS = [{ n: 'Bronze', x: 1, pay: .01 }, { n: 'Silver', x: 1.6, pay: .025 }, { n: 'Gold', x: 2.3, pay: .06 }]; // x: times the Bronze goal. pay: share of every sticker sold that week
export const STARS = [0, 1, 1.1, 1.2, 1.3, 1.4]; // your standing multiplies the bonus
export const goals3 = need => LEVELS.map((l, i) => Math.max(need + i, Math.ceil(need * l.x)));
export const levelOf = f => goals3(f.need).filter(g => f.sold >= g).length; // 0 none, 1 Bronze, 2 Silver, 3 Gold
export const signed = s => Object.keys(s.fr || {});
export const frSlots = s => Math.max(0, s.tier - 4), ownBrands = s => signed(s).filter(k => !BRANDS[k].secret); // the secret brand sits outside the limit
export const brandOf = m => Object.keys(BRANDS).find(k => BRANDS[k].models.includes(m)), sticker = m => MODELS[m].base;
// Where a car sits in its brand's price list: 0 is the cheapest, 1 the most expensive. Dearer cars leave more room under the sticker.
export const ladder = m => { const L = BRANDS[brandOf(m)].models.slice().sort((a, b) => MODELS[a].base - MODELS[b].base); return L.indexOf(m) / (L.length - 1); };
export const goldOn = (s, k) => (s?.fr?.[k]?.gold || 0) > s?.day; // reaching Gold cuts the brand's invoices for a week
export const invoice = (m, s) => r50(MODELS[m].base * (.93 - .05 * ladder(m) - (s && goldOn(s, brandOf(m)) ? GOLDCUT : 0)) * (1 - (s ? MAKERCUT * lperk(s, 'maker') : 0))), MAKERCUT = .05;
export const signFee = (s, k) => s.frN || BRANDS[k].secret ? BRANDS[k].fee : 0; // your first brand comes with the building
export const weekEnd = (s, k) => !!s.fr?.[k] && s.fr[k].until - s.day <= PUSH;
export const newStock = (s, k) => stock(s).filter(v => v.nw === k).length;
export const weekBonus = (s, k, l = levelOf(s.fr[k])) => { const f = s.fr[k]; return l ? Math.round(f.sum * LEVELS[l - 1].pay * STARS[f.star] / 5000) * 5000 : 0; };
// What a level should pay by the time you reach it, judged by this week's sales so far.
export const guessBonus = (s, k, l) => { const f = s.fr[k], g = goals3(f.need)[l - 1], M = BRANDS[k].models; return Math.round((f.sold >= 3 ? f.sum / f.sold * Math.max(g, f.sold) : M.reduce((a, m) => a + MODELS[m].base, 0) / M.length * g * .7) * LEVELS[l - 1].pay * STARS[f.star] / 50000) * 50000; };
function newWeek(s, k) { const f = s.fr[k]; f.from = s.day; f.until = s.day + TERM; f.sold = f.sum = f.cars = 0; f.hot = pick(s, BRANDS[k].models); }
export function sign(s, k) {
  const B = BRANDS[k]; if (!B) return no('Unknown brand.'); if (s.tier < 5) return no(`Needs the ${TIERS[5].n}.`); if (B.tier > s.tier) return no(`${B.n} wants to see a ${TIERS[B.tier].n} first.`); if (s.fr[k]) return no('You already sell this brand.'); if (B.secret && !stars(s)) return no('Only a legend gets this call.');
  if (!B.secret && ownBrands(s).length >= frSlots(s)) return no(s.tier < 7 ? 'A bigger property lets you add another brand.' : 'You have as many brands as you can handle.'); if ((s.frBan?.[k] || 0) > s.day) return no(`${B.n} will talk to you again on day ${s.frBan[k]}.`);
  const fee = signFee(s, k); if (s.cash < fee) return no(`You need ${usd(fee)}.`); if (fee) { post(s, 'property', -fee, `${B.n} franchise`); s.invested += fee; }
  if (!B.secret) s.frN = (s.frN || 0) + 1; s.fr[k] = { since: s.day, need: B.need, star: 1, miss: 0, m: 1, keep: 0, total: 0, last: null }; newWeek(s, k); jot(s, 'build', `You are now an official ${B.n} dealer!`, fee ? -fee : undefined); return ok({ fee });
}
export function unsign(s, k) { if (!s.fr?.[k]) return no('You do not sell this brand.'); delete s.fr[k]; (s.frBan ||= {})[k] = s.day + BAN; jot(s, 'build', `You gave up the ${BRANDS[k].n} franchise.`); return ok(); }
export const orderRoom = (s, model) => Math.max(0, Math.min(space(s), Math.floor(s.cash / invoice(model, s))));
export const newWorth = (s, m) => r50(MODELS[m].base * clamp((s.demand[cat(MODELS[m])] || 1) * (s.event?.cat?.[cat(MODELS[m])] || 1), .8, 1.2));
export const NEWASK = 1.1; // ask a little over: these buyers swing
export function orderNew(s, model, { n = 1, color, list: auto } = {}) {
  const k = brandOf(model), B = BRANDS[k]; if (!B) return no('Not available new.'); if (!s.fr?.[k]) return no(s.tier < 5 ? `Needs the ${TIERS[5].n}.` : `Sign with ${B.n} first.`); if (!Number.isInteger(n) || n < 1 || n > 20) return no('Pick how many.');
  if (space(s) < n) return no(space(s) ? `You only have room for ${space(s)}.` : 'No parking space.'); const p = invoice(model, s); if (s.cash < p * n) return no('Not enough cash.'); const vids = [];
  for (let i = 0; i < n; i++) { const v = makeVehicle(s, { model, year: YEAR, mi: ri(s, 4, 19), c: { ext: 100, int: 100, eng: 100, trans: 100, tire: 100 }, defects: [], accident: false, plain: 1, color: COLORS.includes(color) ? color : undefined });
    for (const q in PARTS) v.seen[q] = true; v.cleaned = true; v.xp = true; v.noise = 0; v.src = 'Factory order'; v.nw = k; if (auto) v.auto = 1; post(s, 'purchase', -p, `New ${label(v)}`); addCost(s, v, 'Factory invoice', p); own(s, v, 'transit'); v.until = now(s) + 30; vids.push(v.id); }
  jot(s, 'buy', n > 1 ? `You ordered ${n} new ${MODELS[model].n}s.` : `You ordered a new ${label(s.cars[vids[0]])}.`, -p * n); return ok({ vid: vids[0], vids, cost: p * n });
}
export function keepStock(s, k, n) { if (!s.fr?.[k] || !Number.isInteger(n) || n < 0 || n > 30) return no('Not available.'); s.fr[k].keep = n; return ok(); }
// Standing order: each morning, top the brand back up to the number you asked for. It never spends the cash you need for wages.
function restock(s) { for (const k of signed(s)) { const f = s.fr[k], M = BRANDS[k].models; let n = Math.min(4, f.keep - newStock(s, k)), got = 0; while (n-- > 0 && space(s) > 0) { const m = M.map(m => [stock(s).filter(v => v.nw && v.m === m).length - (m === f.hot ? 1 : 0), m]).sort((a, b) => a[0] - b[0]).map(x => x[1]).find(m => s.cash >= invoice(m, s) * 2 + (payroll(s) + overhead(s)) * 3); if (!m || !orderNew(s, m, { list: true }).ok) break; got++; } if (got) say(s, 'info', `Standing order: ${got} new ${BRANDS[k].n} ${got > 1 ? 'cars are' : 'car is'} on the way`); } }
// The week closes. Bronze pays and keeps the contract, Silver and Gold pay more and add a star. A miss costs a star; three in a row end the contract.
// The next goal follows you: up after a good week, down a little after a miss.
function weekDay(s, o = {}) { for (const k of signed(s)) { const f = s.fr[k], B = BRANDS[k]; if (s.day < f.until) continue; const l = levelOf(f); if (o.offline && !l) { f.until = s.day + 2; f.from = f.until - TERM; continue; } // nobody misses a week in their sleep: it waits, with two days left
    const r = { k, m: f.m, sold: f.sold, need: f.need, l, star0: f.star, bonus: weekBonus(s, k, l) };
    if (r.bonus) post(s, 'goal', r.bonus, `${B.n} ${LEVELS[l - 1].n} bonus`); f.total += r.bonus;
    if (l) { f.miss = 0; s.stats.months = (s.stats.months || 0) + 1; if (l > 1) { f.star = Math.min(5, f.star + 1); s.rep = clamp(s.rep + l - 1, 0, 100); } if (l > 2) s.stats.golds = (s.stats.golds || 0) + 1; f.need = Math.max(B.need, l > 2 ? Math.max(f.need + 3, Math.min(Math.round(f.need * 2.5), Math.round(f.sold / 1.5))) : l > 1 ? Math.max(Math.round(f.need * 1.08), Math.round(f.sold / 1.6)) : f.need); }
    else { f.miss++; f.star = Math.max(1, f.star - 1); f.need = Math.max(Math.ceil(B.need * .75), Math.round(f.need * .92)); }
    r.star = f.star; r.next = f.need; r.miss = f.miss; r.out = f.miss >= 3; f.last = r; jot(s, 'month', `${B.n} week ${f.m}: ${f.sold} sold, ${l ? LEVELS[l - 1].n + ' bonus!' : `${r.need} needed.`}${r.out ? ' They ended the contract.' : ''}`, r.bonus || undefined); (s.frNews ||= []).push(r); if (s.frNews.length > 4) s.frNews.shift(); f.m++;
    if (r.out) { delete s.fr[k]; (s.frBan ||= {})[k] = s.day + BAN; } else newWeek(s, k); } }

// ---------- inspecting ----------
export const SCAN = $c(150);
// A problem that comes out changes the price. At the auction the others hear about it and back off; a private seller comes down; shoppers with an offer on the table lower it.
function wordOut(s, v, bad) { if (!bad.length || canRestore(v)) return 0; const k = clamp(value(s, v, 'true') / value(s, v, 'clean'), .4, 1), l = lotOf(s, v.id), m = s.market.find(x => x.v === v);
  if (l?.st === 'open') { const x = k * .85, was = l.reserve; for (const r of l.rivals) r.max = Math.max($c(200), r50(r.max * x)); if (!l.cur) l.start = Math.max($c(200), Math.floor(l.start * x / 10000) * 10000); l.reserve = Math.max(l.start, r50(was * x)); if (l.lead === 'you' && l.cur >= l.reserve) l.reserve = nextBid(l); l.cut = Math.round((1 - x) * 100); return l.cut; }
  if (m) { const p = m.price; m.price = Math.max($c(200), r50(p * k * .95)); m.cut = Math.round((1 - m.price / p) * 100); return m.cut; }
  if (s.cars[v.id] && v.disclose) for (const c of s.cust) if (c.vid === v.id) { c.max = Math.max($c(100), c.max - r50(bad.reduce((a, d) => a + d.cost, 0) * 1.1)); c.offer = Math.min(c.offer, r50(c.max * .92)); }
  return 0; }
export function inspect(s, vid, part) {
  const v = find(s, vid); if (!v) return no('That car is gone.');
  if (part === 'all') { // one tap: look over everything
    if (inspected(v)) return no('Already checked.'); if (s.cash < SCAN) return no(`A mechanic charges ${usd(SCAN)} for a full check.`); const hid = openDefects(v).filter(d => !d.found);
    for (const p of ['int', 'eng', 'tire']) if (!v.seen[p]) inspect(s, vid, p); const q = v.seen.trans ? ok({ found: known(v) }) : inspect(s, vid, 'scan'); if (q.ok) { q.tale = reveal(s, v); q.cut = wordOut(s, v, hid); } return q; }
  if (part === 'scan') {
    if (v.seen.trans) return no('Already scanned.'); if (s.cash < SCAN) return no(`A mechanic charges ${usd(SCAN)}.`);
    post(s, s.cars[vid] ? 'repair' : 'inspect', -SCAN, 'Mechanic check'); if (s.cars[vid]) addCost(s, v, 'Mechanic check', SCAN);
    v.seen.trans = true; v.defects.forEach(d => d.found = true);
  } else { if (!['int', 'eng', 'tire'].includes(part)) return no('Pick something to inspect.'); if (v.seen[part]) return no('Already checked.');
    v.seen[part] = true; v.defects.forEach(d => { if (d.part === part && rnd(s) < .6 + .4 * eff(s, 'app')) d.found = true; }); }
  if (inspected(v) && !v.xp) { v.xp = true; s.stats.inspected++; xp(s, 'app', 12); }
  return ok({ found: known(v) });
}
export function checkAll(s) { const L = unchecked(s); let n = 0, bad = 0; for (const v of L) { const r = inspect(s, v.id, 'all'); if (!r.ok) break; n++; if (r.found.length) bad++; } return n ? ok({ n, bad, left: L.length - n }) : no(L.length ? `A mechanic charges ${usd(SCAN)} for each car.` : 'Every car is checked.'); }

// ---------- repairs ----------
export const JOBS = {
  clean: { n: 'Wash and detail', mins: 10 }, tire: { n: 'New tires', mins: 12 }, ext: { n: 'Dents and paint', mins: 20 },
  int: { n: 'Interior refresh', mins: 15 }, eng: { n: 'Engine service', mins: 25 }, trans: { n: 'Transmission service', mins: 30 },
};
function jobEffect(v, k) {
  if (k === 'clean') return { ext: Math.min(10, 100 - v.c.ext), int: Math.min(12, 100 - v.c.int) };
  if (k === 'tire') return { tire: 100 - v.c.tire };
  if (PARTS[k]) return { [k]: Math.min(30, 100 - v.c[k]) };
  return {};
}
export function jobQuote(s, v, k) { // exact price, time, condition gain and value gain for one job
  const d = k.startsWith('d:') ? openDefects(v).find(x => x.n === k.slice(2) && x.found) : null, off = (1 - .15 * eff(s, 'mech')) * (1 - .05 * Math.min(3, s.up.repair || 0));
  if (!d && !JOBS[k]) return no('Unknown job.'); if (canRestore(v) && k !== 'clean') return no('This one is too far gone for quick repairs. It needs a full restoration.');
  if (d) return ok({ k, cost: $c(Math.round(d.cost / 100 * .65 * off)), gain: Math.round(d.cost * 1.35), n: 'Fix ' + d.n.toLowerCase(), mins: 20, defect: d, pts: 0 });
  if (k === 'clean' && v.cleaned) return no('Already clean.');
  const e = jobEffect(v, k), pts = Object.values(e).reduce((a, b) => a + b, 0); if (pts < 1 && k !== 'clean') return no('Already in top shape.');
  const c = k === 'clean' ? 20 * Math.sqrt(cls(v).mult) * (1 - up(s, 'detail')) : pts * UNIT[k] * cls(v).mult * .6 * off, w = { ...v, c: { ...v.c } }; for (const p in e) w.c[p] += e[p];
  return ok({ k, cost: $c(Math.round(c)), gain: Math.max(0, value(s, w, 'you') - value(s, v, 'you')), n: JOBS[k].n, mins: k === 'clean' && s.up.detail ? 5 : JOBS[k].mins, e, pts: Math.round(score(w) - score(v)) });
}
export const bays = s => 1 + up(s, 'repair');
export const busyBays = s => stock(s).filter(v => v.st === 'job' && !v.job.by).length;
export function prep(s, vid, keys, by) { // start one or more jobs on a car: pay once, finish together
  const v = s.cars[vid]; if (!v) return no('You do not own that car.'); if (v.st !== 'inv' && v.st !== 'listed') return no('That car is busy right now.'); if (!keys.length) return no('Pick a job first.');
  if (s.cust.some(c => c.vid === vid)) return no('This car has offers waiting. Answer them first.'); if (!by && busyBays(s) >= bays(s)) return no('You are already working on a car. A repair bay adds more room.');
  const w = { ...v, c: { ...v.c }, defects: v.defects.map(d => ({ ...d })) }, q = []; for (const k of keys) { const x = jobQuote(s, w, k); if (!x.ok) return x; q.push(x); if (x.defect) x.defect.fixed = true; else { for (const p in x.e) w.c[p] += x.e[p]; if (k === 'clean') w.cleaned = true; } }
  const cost = q.reduce((a, x) => a + x.cost, 0), mins = Math.max(...q.map(x => x.mins)) + 4 * (q.length - 1); if (s.cash < cost) return no(`You need ${usd(cost)}.`);
  for (const x of q) { if (x.cost) { post(s, x.k === 'clean' ? 'detail' : 'repair', -x.cost, x.n); addCost(s, v, x.n, x.cost); } }
  v.job = { ks: keys, n: q.length > 1 ? `${q.length} jobs` : q[0].n, back: v.st, from: now(s), until: now(s) + mins * (by ? 2 : 1), by }; v.st = 'job'; return ok({ cost, mins, n: v.job.n });
}
export function finishJob(s, vid) {
  const v = s.cars[vid]; if (!v || v.st !== 'job') return no('No job on that car.'); const { back, by } = v.job, before = score(v), ks = v.job.ks || [v.job.k], news = [];
  for (const k of ks) { if (k.startsWith('d:')) { const d = v.defects.find(x => x.n === k.slice(2)); if (d) d.fixed = true; } else { const e = jobEffect(v, k); for (const p in e) { v.c[p] += e[p]; v.seen[p] = true; } if (k === 'clean') v.cleaned = true; else { if (k === 'int') { const T = reveal(s, v); if (T) say(s, 'info', `While working on the ${MODELS[v.m].n} you found papers: ${T.t.toLowerCase()}!`); } for (const d of openDefects(v)) if (d.part === k && !d.found) { d.found = true; news.push(d.n.toLowerCase()); } } } s.stats.jobs++; if (!by) xp(s, 'mech', 8); }
  if (inspected(v)) for (const d of openDefects(v)) if (!d.found) { d.found = true; news.push(d.n.toLowerCase()); }
  v.st = back; v.job = null; if (before < 90 && score(v) >= 90) s.stats.restored++; if (news.length && !by) say(s, 'info', `While working on the ${MODELS[v.m].n} you found a problem: ${news.join(', ')}.`); return ok({ news });
}
// Full restorations: four stages, one business day each. The car keeps its space but not your repair bay.
export const STAGES = ['Strip it down', 'Metal and rust', 'Engine and gearbox', 'Paint and interior'];
export const canRestore = v => !!v.wreck && !v.done;
export function restPlan(s, v, k) { const w = { ...v, c: Object.fromEntries(Object.keys(PARTS).map(p => [p, 95])), defects: [], rest: null, done: k }, a = value(s, v, 'you'), b = value(s, w, 'you'), P = { ...v, tale: null, wreck: false }, base = value(s, { ...P, c: w.c, defects: [] }) - value(s, P) * .72; // the work costs the same whether or not the car is famous
  const cost = Math.max($c(400), Math.round(Math.min(base * (k === 'orig' ? .76 : .67), (b - a) * .86) / 4 / 5000) * 5000 * 4); return { cost, step: cost / 4, now: a, after: b, gain: b - a - cost }; }
export function restore(s, vid, k) { // start, or pay for the next stage
  const v = s.cars[vid]; if (!v || v.st !== 'inv') return no('That car is busy right now.'); if (!canRestore(v)) return no('Only wrecks need a full restoration.'); if (s.cust.some(c => c.vid === vid)) return no('This car has offers waiting. Answer them first.');
  const step = v.rest ? v.rest.step : ['orig', 'mod'].includes(k) ? restPlan(s, v, k).step : 0; if (!step) return no('Pick a style first.'); if (s.cash < step) return no(`You need ${usd(step)}.`);
  v.rest ??= { k, n: 0, step }; post(s, 'repair', -step, STAGES[v.rest.n]); addCost(s, v, STAGES[v.rest.n], step); v.st = 'rest'; v.rest.until = s.day + 1; return ok({ n: v.rest.n, name: STAGES[v.rest.n] }); }
function restDay(s) { for (const v of stock(s)) if (v.st === 'rest' && s.day >= v.rest.until) { const R = v.rest, left = 4 - R.n; R.n++; v.st = 'inv'; for (const p in PARTS) { v.c[p] = Math.round(v.c[p] + (95 - v.c[p]) / left); v.seen[p] = true; } for (const d of openDefects(v)) { d.found = true; if (R.n > 2) d.fixed = true; }
    if (R.n === 4) { for (const d of v.defects) d.fixed = true; v.cleaned = true; v.done = R.k; delete v.rest; s.stats.resto = (s.stats.resto || 0) + 1; s.stats.restored++; reveal(s, v); xp(s, 'mech', 80); jot(s, 'star', `You brought the ${label(v)} back from the dead.`); say(s, 'revived', `Your ${label(v)} is finished!`, { vid: v.id }); } else say(s, 'job', `${label(v)}: ${STAGES[R.n - 1].toLowerCase()} is done`); } }
export function worthwhile(s, vid) { // the jobs that clearly add more value than they cost
  const real = s.cars[vid], keys = []; let cost = 0, gain = 0; if (!real) return { keys, cost, gain, mins: 0 }; const v = { ...real, c: { ...real.c }, defects: real.defects.map(d => ({ ...d })) }; let mins = 0;
  for (let pass = 0; pass < 4; pass++) for (const k of ['clean', ...known(v).map(d => 'd:' + d.n), 'tire', 'eng', 'ext', 'int', 'trans']) {
    const q = jobQuote(s, v, k); if (!q.ok || (k !== 'clean' && (q.gain < q.cost * 1.1 || q.gain < $c(15))) || cost + q.cost > s.cash) continue;
    keys.push(k); cost += q.cost; gain += q.gain; mins = Math.max(mins, q.mins); if (q.defect) q.defect.fixed = true; else { for (const p in q.e) v.c[p] += q.e[p]; if (k === 'clean') v.cleaned = true; } }
  return { keys, cost, gain, mins: mins + 4 * Math.max(0, keys.length - 1), after: score(v) };
}
export function modify(s, vid, k, color, finish) {
  const v = s.cars[vid] || s.garage[vid], m = MODS[k]; if (!v || !m) return no('Not available.'); if (!['inv', 'listed', 'kept'].includes(v.st)) return no('That car is busy right now.');
  if (k !== 'paint' && v.mods[k]) return no('Already fitted.'); const c = modCost(v, k); if (s.cash < c) return no(`You need ${usd(c)}.`);
  post(s, 'repair', -c, m.n); addCost(s, v, m.n, c); v.mods[k] = c; if (k === 'paint') { if (COLORS.includes(color) || PREMIUM.includes(color)) v.color = color; v.finish = FINISH[finish] ? finish : v.finish; } return ok();
}
export function wrap(s, vid, k) { const v = s.cars[vid] || s.garage[vid]; if (!v || !WRAPS[k]) return no('Not available.'); if (!['inv', 'listed', 'kept'].includes(v.st) || v.wreck && !v.done) return no('That car is busy right now.'); if (k === 'none') delete v.wrap; else v.wrap = k; return ok(); } // looks only: value, buyers and costs never see it
export const modCost = (v, k) => $c(MODS[k].cost * cls(v).mult ** .8 | 0);

// ---------- listing ----------
export function list(s, vid, price) {
  const v = s.cars[vid]; if (!v) return no('You do not own that car.'); if (v.st !== 'inv' && v.st !== 'listed') return no('That car is busy right now.');
  if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.');
  if (!Number.isInteger(price) || price < $c(100) || price > MODELS[v.m].base * 3) return no('Set a sensible price.');
  if (v.st === 'inv') { v.st = 'listed'; v.listed ??= s.day; if (!s.stats.sold && !s.first) s.first = now(s) + 12; }
  if (v.ask !== price || v.priced == null) { v.hi = 0; v.priced = s.day; } v.ask = price; for (const c of s.cust) if (c.vid === vid) c.offer = Math.min(c.offer, price); return ok();
}
// What a friendly expert would say about slow cars. Uses only what the player can see.
export const fairPrice = (s, v, k = 1.03) => Math.max($c(100), Math.round(estimate(s, v).mid * k / 5000) * 5000);
export function slowCars(s) {
  const out = []; for (const v of stock(s)) { if (v.st !== 'listed' || s.cust.some(c => c.vid === v.id)) continue; const mid = estimate(s, v).mid, days = s.day - (v.priced ?? v.listed ?? s.day);
    let to = 0; if (v.ask > mid * (v.nw ? 1.14 : 1.05) && (days >= 2 || (v.hi || 0) >= 2)) to = fairPrice(s, v, v.nw ? 1.06 : 1); else if (days >= 4) to = Math.round(Math.min(v.ask, mid) * .94 / 5000) * 5000; if (to >= $c(100) && to < v.ask) out.push({ v, to, days, hi: v.hi || 0 }); }
  return out.sort((a, b) => b.days - a.days); }
export const dryDays = s => { let n = 0; for (let i = s.reports.length - 1; i >= 0 && !s.reports[i].sold; i--) n++; return n; };
export function unlist(s, vid) { const v = s.cars[vid]; if (!v || v.st !== 'listed') return no('Not listed.'); if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.'); dropBuyers(s, vid, 'The car was pulled'); v.st = 'inv'; return ok(); }
export function wholesalePrice(s, v) { return r50(Math.max($c(200), value(s, v) * .62)); }
export function wholesale(s, vid) {
  const v = s.cars[vid]; if (!v || (v.st !== 'inv' && v.st !== 'listed')) return no('That car is busy right now.'); if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.');
  const p = wholesalePrice(s, v); dropBuyers(s, vid, 'The car was sold'); post(s, 'sale', p, `${label(v)} (wholesale)`); s.stats.gross += p - v.basis; s.today.gross = (s.today.gross || 0) + p - v.basis; delete s.cars[vid]; return ok({ price: p, profit: p - v.basis });
}
const dropBuyers = (s, vid, why) => { s.cust = s.cust.filter(c => { if (c.vid !== vid) return true; return false; }); };

// ---------- branches in other towns ----------
// Each branch earns a little every day and takes a few cars from your lot, best of all the kind its town loves.
export const BRANCHES = {
  lake: { n: 'Lakeside', d: 'Quiet streets, practical people', cats: ['economy', 'sedan'], tier: 3, cost: $c(60000) }, farm: { n: 'Harvest Valley', d: 'Big fields, bigger trucks', cats: ['truck', 'suv'], tier: 3, cost: $c(95000) },
  city: { n: 'Midtown', d: 'Offices, suits and valet parking', cats: ['sedan', 'luxury'], tier: 4, cost: $c(260000) }, coast: { n: 'Palm Coast', d: 'Sunshine and loud engines', cats: ['sports', 'muscle'], tier: 4, cost: $c(420000) }, hills: { n: 'Vista Hills', d: 'Old money and older cars', cats: ['classic', 'exotic'], tier: 6, cost: $c(1400000) } };
export const MANAGERS = { steady: { n: 'Steady', d: 'Reliable profit every day', lo: .85, hi: 1.05 }, bold: { n: 'Bold', d: 'Some great days, some empty ones', lo: 0, hi: 2.15 } };
export function goodUpgrade(s) { // something useful the player can comfortably afford right now
  const need = propertyGate(s), spare = need && need.sales && need.rep ? s.cash - need.t.price - need.t.reserve : s.cash; let best = null;
  for (const k of ['sign', 'park', 'light', 'land', 'repair', 'board', 'lounge', 'show', 'service', 'detail', 'office']) { const c = upCost(s, k); if (!c || upTier(s, k) > s.tier || c > spare * .25 || k === 'office' && s.staff.length < slots(s)) continue; if (!best || c < best.c * .7) best = { k, c }; } return best; }
export const branchCost = (s, k) => { const l = s.branch?.[k]?.l || 0; return l >= 3 ? 0 : Math.round(BRANCHES[k].cost * [1, 1.2, 2][l]); };
const branchBase = (s, k, l) => BRANCHES[k].cost * [0, 1, 2.2, 4.2][l] * .042 * BRANCHES[k].cats.reduce((a, c) => a + (s.demand[c] || 1) * (s.event?.cat?.[c] || 1), 0) / 2;
export const branchDaily = (s, k, l = s.branch?.[k]?.l || 0) => Math.round(branchBase(s, k, l) / 100) * 100;
export function openBranch(s, k, m = 'steady') { const B = BRANCHES[k], c = B && branchCost(s, k), b = s.branch?.[k]; if (!B || !MANAGERS[m]) return no('Not available.'); if (s.tier < B.tier) return no(`You need the ${TIERS[B.tier].n} first.`); if (!c) return no('This branch is as big as it gets.'); if (s.cash < c) return no(`You need ${usd(c)}.`);
  post(s, 'property', -c, `${B.n} branch`); s.invested += c; s.branch ??= {}; if (b) b.l++; else { s.branch[k] = { l: 1, m, look: ri(s, 0, 9999), n: pick(s, FIRST), sent: 0, last: 0, total: 0 }; s.stats.branches = Object.keys(s.branch).length; } jot(s, 'build', b ? `Your ${B.n} branch got bigger.` : `You opened a branch in ${B.n}!`, -c); return ok({ l: s.branch[k].l }); }
export function setManager(s, k, m) { if (!s.branch?.[k] || !MANAGERS[m]) return no('Not available.'); s.branch[k].m = m; return ok(); }
export const branchFit = (k, v) => BRANCHES[k].cats.includes(cat(MODELS[v.m]));
export const branchRoom = (s, k) => (s.branch?.[k]?.l || 0) - (s.branch?.[k]?.sent || 0);
export const branchPrice = (s, k, v) => r50(value(s, v) * (branchFit(k, v) ? 1.01 + .02 * s.branch[k].l : .86));
export function sendCar(s, k, vid) { const v = s.cars[vid], b = s.branch?.[k]; if (!b) return no('You have no branch there.'); if (!v || (v.st !== 'inv' && v.st !== 'listed')) return no('That car is busy right now.'); if (branchRoom(s, k) < 1) return no('They have all the cars they can sell today.'); if (s.cust.some(c => c.vid === vid && c.st === 'deal')) return no('Finish the deal first.');
  if (v.nw) return no('The maker wants its new cars sold at your own store.');
  const p = branchPrice(s, k, v), g = p - v.basis; dropBuyers(s, vid, 'The car moved to another branch'); post(s, 'sale', p, `${label(v)}, ${BRANCHES[k].n} branch`); s.stats.sold++; s.stats.sent = (s.stats.sent || 0) + 1; s.stats.gross += g; s.stats.best = Math.max(s.stats.best, g); s.today.gross = (s.today.gross || 0) + g; s.today.sold = (s.today.sold || 0) + 1; if (s.book[v.m]) s.book[v.m].sold++; delete s.cars[vid]; b.sent++; jot(s, 'sell', `${BRANCHES[k].n} sold your ${label(v)}.`, g); return ok({ price: p, gross: g }); }
function branchDay(s) { for (const k in s.branch || {}) { const b = s.branch[k], M = MANAGERS[b.m] || MANAGERS.steady, p = Math.max(0, Math.round(branchBase(s, k, b.l) * rr(s, M.lo, M.hi) / 100) * 100); b.last = p; b.total += p; b.sent = 0; if (p) post(s, 'branch', p, `${BRANCHES[k].n} branch`); } }

// ---------- town ranking ----------
// Eleven other dealers sell at their own steady pace. You climb by selling more cars than they do.
export const RIVALS = [['Tiny’s Trikes', 'Tiny', 3, .22, 'Technically, a trike is a vehicle.', { lo: .4, up: .6 }], ['Gus and Son', 'Old Gus', 9, .3, 'The son is 54.', { lo: .5, up: .72, love: ['truck'] }], ['Honest Hank’s', 'Hank', 16, .42, 'It is just a name.', { love: 'rough' }], ['Bluebird Motors', 'Birdie', 28, .55, 'Every car gets a name and a song.', { love: ['economy', 'classic'] }], ['Corner Lot Cars', 'Marisol', 46, .75, 'She copied your ads once.', { lo: .58, up: .8, love: ['sedan'] }], ['Rust and Shine', 'Dex', 72, .95, 'Mostly rust. Working on the shine.', { love: 'rough' }],
  ['Valley Auto', 'Joan', 108, 1.2, 'Has never lost a staring contest.', { lo: .68, up: .82, love: ['suv', 'truck'] }], ['Crown Point Cars', 'Reggie', 160, 1.5, 'Wears a tie on weekends.', { love: ['luxury', 'sedan'] }], ['Sterling Group', 'Vivian', 235, 1.8, 'Answers calls with "Go."', { jump: 1, lo: .62, up: .84 }], ['Maxwell Motors', 'Max', 330, 2.1, 'Owns a helicopter. Mentions it.', { love: ['exotic', 'sports'], jump: 1 }], ['Big Lou’s Megalot', 'Lou', 450, 2.4, 'You can see the sign from space.', { lo: .64, up: .86 }]].map(([n, p, from, rate, d, x], i) => ({ n, p, from, rate, d, i, ...x }));
export function town(s) { const a = RIVALS.map(x => ({ ...x, sold: Math.floor(x.from + x.rate * (s.day - 1)) })); a.push({ n: s.biz, p: s.name, you: true, sold: runSold(s) }); a.sort((x, y) => y.sold - x.sold || (x.you ? -1 : 1)); return { list: a, rank: a.findIndex(x => x.you) + 1, of: a.length }; }
function townDay(s) { const { rank, list, of } = town(s); if (s.place == null) { s.place = rank; s.stats.town = Math.max(s.stats.town || 0, of - rank); return; } if (rank >= s.place) return; const beat = list[rank], cash = $c(80 * scale(s) * (s.place - rank)); s.place = rank; s.stats.town = Math.max(s.stats.town || 0, of - rank); post(s, 'goal', cash, 'Town ranking'); jot(s, 'star', `You passed ${beat.n} and are now number ${rank} in town.`, cash); say(s, 'rankup', `You are now number ${rank} in town!`, { rank, beat, cash }); }

// ---------- customers ----------
export function leadsPerDay(s) {
  const on = stock(s).filter(v => v.st === 'listed'); if (!on.length) return 0;
  const comp = on.reduce((t, v) => t + clamp(1 - (1.5 + 1.5 * TOUGH.fuss[s.tier]) * (v.ask / value(s, v, 'buyer') - 1), v.ask > value(s, v, 'buyer') && s.tier > 2 ? .15 : .35, 1.5), 0) / on.length;
  return TIERS[s.tier].traffic * (1 + .02 * legendCars(s).length) * (1 + .08 * lperk(s, 'crowd')) * (.7 + .006 * s.rep) * (s.ad ? ADS[s.ad.k].x : 1) * (1 + .3 * eff(s, 'mkt')) * (s.event?.leads || 1) * (s.staff.some(e => e.r === 'photo') ? 1.1 : 1) * (1 + up(s, 'sign') + up(s, 'light') + up(s, 'board')) * (s.boost?.day === s.day ? s.boost.x : 1) * (saleOn(s)?.x || 1)
    * Math.min(1.15, .55 + .15 * on.length) * comp;
}
// What a salesperson may let a car go for: the player's floor, or the sticker when the player priced it lower. Never below cost while the player is away.
const staffMin = (s, v, off) => Math.max(Math.min(Math.round(value(s, v, 'you') * s.policy.floor / 100), v.ask), off ? v.basis : 0);
// How much of the room above the first offer a salesperson gets. In a bigger town they need training, or your help. Overnight they keep the easier rate, so coming back always feels good.
export const staffShare = (s, e, off) => s.tier > 2 && !off ? .12 + e.sk * .065 : .4 + e.sk * .045;
export const canStaffSell = (s, v, off) => !!v && v.st === 'listed' && !risky(v) && staffMin(s, v, off) <= v.ask;
function arrive(s, sure, reg, off) {
  const free = stock(s).filter(v => v.st === 'listed' && (!off || canStaffSell(s, v, 1)) && s.cust.filter(c => c.vid === v.id).length < 3); if (!free.length) return;
  const pk = sure ? 'first' : reg ? 'loyal' : wpick(s, Object.keys(PROFILES), k => PROFILES[k].w * (k === 'loyal' ? s.stats.sold > 8 ? 1 : 0 : 1)), p = PROFILES[pk];
  const v = wpick(s, free, v => (p.like.includes(MODELS[v.m].cls) ? 2.5 : 1) * clamp(1.6 - v.ask / value(s, v, 'buyer'), .1, 1));
  const c = { id: id(s, 'C'), n: pick(s, FIRST.filter(n => !s.cust.some(c => c.n.startsWith(n + ' ')))) + ' ' + pick(s, LAST), p: pk, look: ri(s, 0, 9999), vid: v.id, st: 'wait', since: now(s), until: s.day + ri(s, 2, 4), pat: Math.min(100, ri(s, ...p.pat) + up(s, 'lounge') + Math.round(12 * trust(s))), chat: [], rounds: 0, trust: 0, will: rr(s, ...p.will), bud: rr(s, ...p.bud), open: rr(s, ...p.open), fin: s.tier >= 3 && rnd(s) < .4 };
  c.tmp = sure ? 'easy' : wpick(s, Object.keys(TEMPERS), k => TEMPERS[k].w * (pk === 'rush' ? k === 'quick' ? 6 : .4 : pk === 'bargain' && k === 'bluff' ? 2 : 1)); if (c.tmp === 'chatty') c.pat = Math.min(100, c.pat + 15); const S = saleOn(s); if (S) { s.sale.n++; c.pat = Math.min(100, c.pat + S.pat); c.will += S.will || 0; }
  if (v.nw) swingy(s, c);
  if (reg) { c.will += .04; c.bud += .08; c.reg = { kind: reg.kind, car: reg.car, n: reg.n, d: reg.d }; if (reg.kind === 'self') { c.n = reg.n; c.look = reg.look; } else c.n = c.n.split(' ')[0] + ' ' + reg.n.split(' ')[1]; }
  if (sure) { c.will = 1.06; c.bud = 1.2; c.open = .88; c.pat = 95; }
  const fuss = sure ? 0 : TOUGH.fuss[s.tier]; if (fuss) { const over = v.ask / value(s, v, 'buyer') - 1, sc = score(v); if (!v.nw && sc < 68) { c.fuss = 'rough'; c.will -= fuss * .07 * clamp((68 - sc) / 25, .3, 1); c.pat -= 14 * fuss; } else if (over > .1) { c.fuss = 'high'; c.will -= fuss * .03; c.pat -= clamp(over * 100, 10, 30) * fuss; } c.pat = Math.max(12, c.pat); }
  price(s, c, v);
  s.seenLook.n++;
  if (c.max < v.ask * .8 && !sure && !reg) { s.seenLook.high++; v.hi = (v.hi || 0) + 1; if (c.max < v.ask * .74 && rnd(s) < .5) return; } // sticker shock: half leave, half try a low offer
  if (s.tier >= 2 && rnd(s) < .32) {
    const cheap = Object.entries(CLASSES).filter(([k, x]) => MODELS[v.m].base >= $c(30000) ? x.tier <= Math.min(3, s.tier) : k === 'econ').map(([k]) => k);
    const t = makeVehicle(s, { cls: pick(s, cheap) }); t.src = 'Trade-in'; const tv = value(s, t, 'buyer');
    if (tv < c.max * .7) { c.trade = t; c.tmin = r50(tv * rr(s, .55, .78)); c.task = r50(tv * rr(s, .85, 1.02)); }
  }
  s.cust.push(c); say(s, 'customer', reg ? reg.kind === 'self' ? `${c.n.split(' ')[0]} is back for another car!` : `${c.n.split(' ')[0]} heard about you from ${reg.n.split(' ')[0]}` : `${c.n.split(' ')[0]} made an offer on your ${label(v)}`, { cid: c.id, vid: v.id }); return c;
}
// People shopping for a new car are all over the place: low first offers, and limits anywhere from below invoice to well over sticker.
function swingy(s, c) { const u = ladder(s.cars[c.vid].m); c.nw = 1; c.will = rr(s, .86 - .02 * u, 1.2 + .06 * u) + (s.fr && signed(s).some(k => weekEnd(s, k)) ? .025 : 0); c.bud = Math.max(c.bud, c.will + .06); c.open = rr(s, .70, .90); }
function price(s, c, v) {
  const f = value(s, v, 'buyer'), p = PROFILES[c.p], like = p.like.includes(MODELS[v.m].cls);
  const bonus = f * hotLift(s.hot || 0) + f * (up(s, 'land') + up(s, 'show')) + f * (like ? .02 : 0) + f * (.04 * trust(s) + .01) + f * (Object.keys(v.mods).length * (c.p === 'fan' ? .015 : .004));
  const fame = 1 + starPay(s); c.budget = r50(f * c.bud * (c.fin ? 1.15 : 1) * fame); c.max = Math.min(c.budget, r50(f * c.will * fame + bonus)); c.offer = Math.min(v.ask, r50(c.max * c.open));
}
export const profile = c => PROFILES[c.p].n;
const cust = (s, cid) => s.cust.find(c => c.id === cid);
export function greet(s, cid) { const c = cust(s, cid); if (!c) return no('That buyer has moved on.'); for (const x of s.cust) if (x.st === 'deal') x.st = 'wait'; c.st = 'deal'; if (c.tmp === 'friend' && !c.fr) friendLook(s, c); return ok({ c }); }
function friendLook(s, c) { // the friend checks the car once, and finds what you did not
  const v = s.cars[c.vid], bad = openDefects(v).filter(d => !d.found); if (bad.length) { for (const d of bad) d.found = true; const cut = r50(bad.reduce((a, d) => a + d.cost, 0) * 1.1); c.max = Math.max($c(100), c.max - cut); c.offer = Math.min(c.offer, r50(c.max * .92)); c.fr = { bad: bad[0].n }; }
  else if (!known(v).length && score(v) >= 60) { c.max = Math.min(c.budget, c.max + r50(value(s, v, 'buyer') * .03)); c.fr = { ok: 1 }; } else c.fr = { meh: 1 }; }
// Some buyers do not leave for good. They sleep on it and come back with a better offer.
function ponder(s, c, why, odds) { const v = s.cars[c.vid]; if (!c.back && v && (s.later ||= []).length < 6 && rnd(s) < odds * (c.tmp === 'bluff' ? 1.6 : 1)) { s.cust = s.cust.filter(x => x !== c); c.st = 'wait'; s.later.push({ c, day: s.day + ri(s, 1, 2) }); say(s, 'left', `${c.n.split(' ')[0]} wants to think about it`, { cid: c.id }); return 'think'; } leave(s, c, why); return 'left'; }
function returning(s) { // morning: buyers who thought it over, and happy customers with another car in mind
  for (const x of (s.later || []).slice()) if (s.day >= x.day) { s.later = s.later.filter(y => y !== x); const c = x.c, v = s.cars[c.vid]; if (!v || v.st !== 'listed' || s.cust.filter(y => y.vid === v.id).length > 2) continue; c.back = true; c.rounds = 1; c.last = null; c.pat = ri(s, 60, 80); c.max = Math.min(c.budget, r50(c.max * 1.02)); c.offer = Math.min(v.ask, r50(c.max - (c.max - Math.min(c.offer, c.max)) * .4)); c.until = s.day + 1; c.since = now(s); s.cust.push(c); say(s, 'customer', `${c.n.split(' ')[0]} came back about your ${MODELS[v.m].n}`, { cid: c.id, vid: v.id }); }
  for (const g of (s.regs || []).slice()) if (s.day >= g.day) { if (arrive(s, false, g)) { s.regs = s.regs.filter(y => y !== g); s.stats.regulars = (s.stats.regulars || 0) + 1; break; } else if (s.day > g.day + 6) s.regs = s.regs.filter(y => y !== g); } }
export const putAside = s => { for (const c of s.cust) if (c.st === 'deal') c.st = 'wait'; };
export function takeOffer(s, cid) { const g = greet(s, cid); if (!g.ok) return g; const r = accept(s, cid); if (!r.ok) putAside(s); return r; }
const netMax = (c, allow) => c.trade ? c.max - c.tmin + allow : c.max; // highest price they take at this allowance
export function counter(s, cid, p, allow = 0) {
  const c = cust(s, cid), v = c && s.cars[c.vid]; if (!c || c.st !== 'deal') return no('No deal open.');
  if (!Number.isInteger(p) || p <= 0 || !Number.isInteger(allow) || allow < 0) return no('Enter a valid price.');
  if (!c.trade && allow) return no('There is no trade-in.'); if (p > v.ask) return no('You cannot go above your sticker price.'); if (allow > p) return no('The trade allowance cannot be more than the price.');
  if (p <= netMax(c, allow)) return close(s, cid, p, allow);
  const over = p / Math.max(1, netMax(c, allow)), T = c.tmp, held = c.last != null && p >= c.last, neg = .15 * eff(s, 'neg'); c.rounds++;
  c.pat -= (over > 1.12 ? rr(s, 15, 30) : rr(s, 5, 10)) * (1 - .3 * trust(s)) * (held && T !== 'bluff' ? 1.7 : 1) * (T === 'quick' ? 1.5 : T === 'chatty' ? .6 : 1); c.last = p;
  const final = T === 'bluff' && !c.bluffed; // the famous last offer
  const step = final ? .1 : T === 'bluff' && held ? .75 : T === 'stone' ? rr(s, .16, .26) : T === 'quick' ? rr(s, .5, .7) : held ? rr(s, .15, .28) : c.p === 'bargain' ? rr(s, .25, .4) : rr(s, .32, .52); if (final) c.bluffed = true;
  let swing = 0; if (v.nw && (c.sw || 0) < 2 && rnd(s) < .4) { c.sw = (c.sw || 0) + 1; const f = value(s, v, 'buyer'), good = rnd(s) < .5 + .2 * eff(s, 'neg'); swing = good ? 1 : -1; c.max = good ? Math.min(c.budget, c.max + r50(f * rr(s, .025, .07))) : Math.max(c.offer, c.max - r50(f * rr(s, .02, .055))); }
  const gap = c.max - c.offer; c.offer = Math.max(c.offer, Math.min(c.max, Math.ceil((c.offer + gap * Math.min(1, (step * (final ? 1 : 1 + .3 * trust(s)) + (final ? 0 : neg)) * (v.nw && !final ? rr(s, .45, 1.7) : 1))) / 5000) * 5000));
  if (c.trade) c.task = Math.max(c.tmin, c.task - r50((c.task - c.tmin) * .3));
  if (c.pat <= 0 || c.rounds >= 7) return cool(s, { state: ponder(s, c, 'You could not agree on a price', .45) });
  return ok({ state: 'counter', offer: c.offer, close: over <= 1.05, far: over > 1.12, final, held, swing });
}
// One last price: they take it or the talk is over. It can win a little more than their limit.
export const finalOdds = (c, p, allow = 0, tr = 0) => { const o = p / Math.max(1, netMax(c, allow)); return o <= 1 ? 1 : clamp((o <= 1.02 ? .75 : o <= 1.05 ? .42 : o <= 1.09 ? .12 : 0) + (o <= 1.09 ? { bluff: .2, quick: .15, stone: -.12 }[c.tmp] || 0 : 0) + (o <= 1.09 ? .15 * tr : 0), 0, .95); };
export function finalPrice(s, cid, p, allow = 0) {
  const c = cust(s, cid), v = c && s.cars[c.vid]; if (!c || c.st !== 'deal') return no('No deal open.'); if (!Number.isInteger(p) || p <= 0 || !Number.isInteger(allow) || allow < 0) return no('Enter a valid price.'); if (!c.trade && allow) return no('There is no trade-in.'); if (p > v.ask) return no('You cannot go above your sticker price.'); if (allow > p) return no('The trade allowance cannot be more than the price.');
  if (rnd(s) < finalOdds(c, p, allow, trust(s))) return close(s, cid, p, allow); return cool(s, { state: ponder(s, c, 'Your last price was too high', .35) });
}
export function accept(s, cid) { const c = cust(s, cid); if (!c || c.st !== 'deal') return no('No deal open.'); return close(s, cid, c.offer, c.trade && !c.noTrade ? Math.min(c.task, c.offer) : 0); }
export function pitch(s, cid) { const c = cust(s, cid); if (!c || c.st !== 'deal') return no('No deal open.'); if (c.pitched) return no('You already explained the features.'); const v = s.cars[c.vid]; c.pitched = true; const up = r50(value(s, v, 'buyer') * (rr(s, .012, .028) + .02 * eff(s, 'neg'))); c.max = Math.min(c.budget, c.max + (c.tmp === 'chatty' ? up * 2 : up)); c.pat = clamp(c.pat + (c.tmp === 'quick' ? -10 : c.tmp === 'chatty' ? 14 : 6), 1, 100); return ok(); }
// New cars only. A test drive is a gamble; showing the invoice is honest, steady and final.
export function testDrive(s, cid) { const c = cust(s, cid), v = c && s.cars[c.vid]; if (!c || c.st !== 'deal') return no('No deal open.'); if (!v.nw) return no('Only for brand-new cars.'); if (c.drove) return no('They already drove it.'); c.drove = 1; const f = value(s, v, 'buyer'), love = rnd(s) < .62 + .15 * eff(s, 'neg'); if (love) { c.max = Math.min(c.budget, c.max + r50(f * rr(s, .035, .09))); c.pat = Math.min(100, c.pat + 12); } else { c.max = Math.max(c.offer, c.max - r50(f * rr(s, .02, .05))); c.pat = Math.max(1, c.pat - 10); } return ok({ love }); }
export function showInvoice(s, cid) { const c = cust(s, cid), v = c && s.cars[c.vid]; if (!c || c.st !== 'deal') return no('No deal open.'); if (!v.nw) return no('Only for brand-new cars.'); if (c.inv) return no('They already saw it.'); c.inv = 1; c.sw = 2; const fair = r50(v.costs[0].c * rr(s, 1.03, 1.065)); c.max = Math.min(c.budget, Math.max(c.offer, Math.round((c.max + fair * 2) / 3 / 5000) * 5000)); c.offer = Math.max(c.offer, Math.min(c.max, r50(c.offer + (c.max - c.offer) * .5))); c.pat = Math.min(100, c.pat + 25); return ok({ fair }); }
// After the handshake: one try at selling something extra. Happy buyers say yes more often.
export const EXTRAS = { warranty: { n: 'Extended warranty', k: .035, a: .02, b: .0055 }, coat: { n: 'Paint protection', k: .018, a: .32, b: .0036 }, mats: { n: 'Floor mats', k: .007, a: .72, b: .002 } };
export const extraPay = (x, k) => Math.max($c(25), Math.round(x.price * EXTRAS[k].k / 500) * 500);
export const extraOdds = (s, x, k) => clamp(EXTRAS[k].a + EXTRAS[k].b * x.pat + .1 * eff(s, 'neg') + (x.nw ? .06 : 0), .03, .95);
export function sellExtra(s, k) { const x = s.extra; if (!x || !EXTRAS[k]) return no('They already left.'); s.extra = null; const yes = rnd(s) < extraOdds(s, x, k), p = extraPay(x, k); if (yes) { post(s, 'finance', p, EXTRAS[k].n); s.stats.extras = (s.stats.extras || 0) + 1; } return ok({ yes, p, n: EXTRAS[k].n }); }
export const perkCost = v => Math.max($c(40), Math.round(v.ask * .01));
export function perk(s, cid) { const c = cust(s, cid), v = c && s.cars[c.vid]; if (!c || c.st !== 'deal') return no('No deal open.'); if (c.perk) return no('Already offered.'); const k = perkCost(v); if (s.cash < k) return no('Not enough cash.'); c.perk = true; post(s, 'detail', -k, 'Free service offer'); addCost(s, v, 'Free service offer', k); c.pat = Math.min(100, c.pat + 22); c.max = Math.min(c.budget, c.max + r50(value(s, v, 'buyer') * .025)); return ok(); }
export function suggest(s, cid, vid) { const c = cust(s, cid), v = s.cars[vid]; if (!c || c.st !== 'deal') return no('No deal open.'); if (c.moved) return no('They already switched once.'); if (!v || v.st !== 'listed' || s.cust.some(x => x.vid === vid)) return no('Pick another listed car.'); c.moved = true; const cash = c.budget; c.vid = vid; if (v.nw && !c.nw) swingy(s, c); price(s, c, v); if (c.max > cash) c.max = c.budget = cash; c.offer = Math.min(c.offer, c.max); c.pat -= 5; return ok({ fits: c.max >= v.ask * .74 }); }
function leave(s, c, why) { s.cust = s.cust.filter(x => x !== c); s.stats.walk++; say(s, 'left', `${c.n.split(' ')[0]} moved on. ${why}.`, { cid: c.id }); }
export function decline(s, cid) { const c = cust(s, cid); if (!c) return no('That customer has left.'); return ok({ state: ponder(s, c, 'No deal today', .2) }); }
export const commission = s => s.staff.some(e => e.r === 'fin') ? .03 : .015;
function close(s, cid, p, allow, by) {
  const c = cust(s, cid), v = s.cars[c.vid];
  const r = settle(s, { tx: 'sale:' + v.id, vid: v.id, price: p, allow, trade: allow || (c.trade && !c.noTrade) ? c.trade : null, by, n: c.n }); if (!r.ok) return r;
  if (c.fin) { const k = Math.round(p * commission(s)); post(s, 'finance', k, 'Bank financing commission'); r.fin = k; }
  if (!by) heat(s, r); if (s.sale && saleOn(s)) s.sale.sold++;
  if (!by && s.tier >= 3 && !r.bad) s.extra = { n: c.n, pat: Math.max(0, Math.round(c.pat)), price: p, nw: !!v.nw, day: s.day };
  s.cust = s.cust.filter(x => x !== c); jot(s, 'sell', `${by ? by.n + ' sold' : 'You sold'} the ${label(v)} to ${c.n}${r.trade ? ` and took in a ${label(r.trade)}` : ''}.`, r.gross); if (!by && r.rep > 0 && !r.note && rnd(s) < (c.reg ? .4 : .24) && (s.regs ||= []).length < 12) s.regs.push({ n: c.n, look: c.look, day: s.day + ri(s, 4, 12), kind: rnd(s) < .5 ? 'self' : 'family', car: label(v), d: s.day }); return { ...r, state: 'sold', by, look: c.look };
}
// One sale, all or nothing. A transaction id can only ever be used once.
export function settle(s, { tx, vid, price, allow = 0, trade = null, by, n = 'Buyer' }) {
  const v = s.cars[vid]; if (s.tx[tx] || !v) return no('That car is already sold.'); if (v.st !== 'listed' && v.st !== 'inv') return no('That car is busy right now.');
  if (!Number.isInteger(price) || price <= 0 || allow < 0 || allow > price) return no('Invalid deal.'); if (allow && !trade) return no('Missing trade-in car.');
  const f = value(s, v, 'true'), gross = price - v.basis, bad = openDefects(v), hid = bad.filter(d => d.found && !v.disclose), unk = bad.filter(d => !d.found);
  s.tx[tx] = 1; const old = Object.keys(s.tx); if (old.length > 400) delete s.tx[old[0]];
  post(s, trade ? 'trade' : 'sale', price - allow, `${label(v)} to ${n}`); delete s.cars[vid]; s.cust = s.cust.filter(c => c.vid !== vid || c.st === 'deal');
  if (trade) { addCost(s, trade, 'Trade allowance', allow); own(s, trade, 'inv'); s.stats.trades++; xp(s, 'app', 20); }
  let com = 0; if (by) { com = Math.min(s.cash, Math.max(0, Math.round(gross * .05))); if (com) post(s, 'payroll', -com, `${by.n} commission`); }
  s.stats.sold++; s.stats.gross += gross; s.stats.best = Math.max(s.stats.best, gross); s.today.gross = (s.today.gross || 0) + gross; s.today.sold = (s.today.sold || 0) + 1; s.book[v.m].sold++;
  if (s.ch?.st === 'on') s.ch.you += s.ch.k === 'gross' ? gross : s.ch.k === 'sold' || ['truck', 'suv'].includes(cat(MODELS[v.m])) ? 1 : 0;
  let fr = null; if (v.nw) { s.stats.newSold = (s.stats.newSold || 0) + 1; const f = s.fr?.[v.nw]; if (f) { const n = f.hot === v.m ? 2 : 1; f.sold += n; f.cars++; f.sum += MODELS[v.m].base; const l = levelOf(f); fr = { k: v.nw, n, sold: f.sold, l, next: goals3(f.need)[l] || 0, up: levelOf({ ...f, sold: f.sold - n }) < l }; if (fr.up && l > 2) { f.gold = s.day + TERM; jot(s, 'star', `Gold with ${BRANDS[v.nw].n}! Their invoices are ${GOLDCUT * 100}% lower for a week.`); } if (fr.up) say(s, 'level', `${LEVELS[l - 1].n} reached with ${BRANDS[v.nw].n}!`, { l, by }); } }
  let rep = s.rep < 30 ? 2 : s.rep < 60 ? 1 : .5, note = '', refund = 0;
  if (hid.length || unk.length) { const x = [...hid, ...unk], cost = Math.min(s.cash, x.reduce((a, d) => a + d.cost, 0)); rep = -badRep(s); refund = cost; if (cost) post(s, 'refund', -cost, 'Repair refund'); s.stats.bad = (s.stats.bad || 0) + 1; note = `${hid.length ? `${n} found the ${hid[0].n.toLowerCase()} you kept quiet about.` : `${n} is back, and angry: ${unk[0].n.toLowerCase()}.`} You paid ${usd(cost)} for the repair, and the whole town heard about it.${hid.length ? '' : ` A ${usd(SCAN)} check would have caught it.`}`; }
  else if (v.tale && !v.tk) note = `Later you learn that car had a story: ${TALES.find(x => x.id === v.tale).t.toLowerCase()}. A ${usd(SCAN)} check would have told you.`;
  else if (price > f * 1.2) rep = 0;
  const rep0 = s.rep; s.rep = clamp(Math.round((s.rep + rep) * 10) / 10, 0, 100); if (rep < 0) rep = Math.round((s.rep - rep0) * 10) / 10;
  if (!by) xp(s, 'neg', 30); xp(s, 'mkt', 12); if (s.staff.length) xp(s, 'mgmt', 10);
  if (note) say(s, 'bad', note); if (hid.length || unk.length) jot(s, 'story', `${n} found a problem with the ${label(v)} you sold. Your name took a hit.`);
  return ok({ price, allow, cash: price - allow, basis: v.basis, gross, com, rep, v, trade, note, fr, bad: hid.length + unk.length, refund });
}

// ---------- staff, ads, property ----------
export const slots = s => TIERS[s.tier].slots ? TIERS[s.tier].slots + up(s, 'office') + lperk(s, 'crew') : 0;
export function hire(s, r) { const R = ROLES[r]; if (!R) return no('Unknown role.'); if (crew(s) >= slots(s)) return no(slots(s) ? 'No free staff slots.' : 'You need the Roadside Lot to hire.'); if ((R.tier || 2) > s.tier) return no(`Needs the ${TIERS[R.tier].n}.`); if (s.cash < wage(s, r)) return no('Not enough cash for the first day.'); s.staff.push({ id: id(s, 'E'), r, n: pick(s, FIRST), sk: ri(s, 1, 5), busy: 0 }); return ok(); }
export const crew = s => s.staff.filter(e => !e.pal).length;
export function joinPal(s) { const p = s.legacy?.pal; if (!p || s.tier < 2 || s.palGone || s.staff.some(e => e.pal)) return false; s.staff.push({ id: id(s, 'E'), r: 'sales', n: p.n, sk: 10, busy: 0, pal: 1 }); jot(s, 'star', `${p.n} is back on your team, fully trained.`); return true; }
export function fire(s, eid) { const n = s.staff.length; if (s.staff.some(e => e.id === eid && e.pal)) s.palGone = 1; s.staff = s.staff.filter(e => e.id !== eid); return n > s.staff.length ? ok() : no('Not found.'); }
export const trainCost = e => ROLES[e.r].wage * (2 + e.sk), wage = (s, r) => ROLES[r].wage * TOUGH.wage[s.tier];
export function train(s, eid) { const e = s.staff.find(e => e.id === eid); if (!e) return no('Not found.'); if (e.sk >= 10) return no('Fully trained.'); const c = trainCost(e); if (s.cash < c) return no('Not enough cash.'); post(s, 'payroll', -c, `Training ${e.n}`); e.sk++; return ok(); }
export const payroll = s => s.paused ? 0 : Math.round(s.staff.reduce((t, e) => t + wage(s, e.r), 0) * (1 - .12 * lperk(s, 'crew')));
export const overhead = s => Math.round(TIERS[s.tier].over * (1 - .1 * eff(s, 'mgmt')) * (s.staff.some(e => e.r === 'gm') ? .8 : 1));
export function advertise(s, k) { const a = ADS[k]; if (!a) return no('Unknown ad.'); if (s.ad) return no('A campaign is already running.'); if (a.tier > s.tier) return no(`Needs the ${TIERS[a.tier].n}.`); if (s.cash < a.cost) return no('Not enough cash.'); post(s, 'ads', -a.cost, a.n); s.ad = { k, until: s.day + a.days }; xp(s, 'mkt', 15); return ok(); }
export const starCut = s => stars(s) ? Math.min(.6, .3 + .05 * (stars(s) - 1)) : 0; // a legend pays less for a property, and needs fewer sales to get it
export const propPrice = (s, i) => Math.round(TIERS[i].price * (1 - starCut(s)) * (1 - .08 * lperk(s, 'build')) / 5000) * 5000, propSales = (s, i) => Math.round(TIERS[i].sales * (1 - starCut(s))); // word gets around about a legend
export function propertyGate(s) { if (!TIERS[s.tier + 1]) return null; const t = { ...TIERS[s.tier + 1], price: propPrice(s, s.tier + 1), reserve: Math.round(TIERS[s.tier + 1].reserve * (1 - starCut(s)) / 5000) * 5000, sales: propSales(s, s.tier + 1) }, skip = s.skip === s.tier + 1; return { t, skip, sales: skip || runSold(s) >= t.sales, rep: skip || s.rep >= t.rep, cash: s.cash >= t.price + t.reserve }; }
export function buyProperty(s) { const g = propertyGate(s); if (!g) return no('You own the top property.'); if (!g.sales || !g.rep || !g.cash) return no('You do not meet the requirements yet.'); post(s, 'property', -g.t.price, g.t.n); s.invested += g.t.price; s.tier++; jot(s, 'build', `You moved up to the ${g.t.n}!`); return ok({ pal: joinPal(s) }); }
export const resale = s => Math.round(propPrice(s, s.tier) * .7);
export function downsize(s) { if (s.tier < 2) return no('You are already at the driveway.'); if (stock(s).length > TIERS[s.tier - 1].cap + up(s, 'park')) return no('Too many cars for the smaller property.'); if (crew(s) > (s.tier > 2 ? TIERS[s.tier - 1].slots + up(s, 'office') + lperk(s, 'crew') : 0)) return no('Too many staff for the smaller property.'); const r = resale(s); post(s, 'property', r, `Sold ${TIERS[s.tier].n}`); s.invested -= propPrice(s, s.tier); s.tier--; if (s.tier < 2) s.staff = []; for (const k of ownBrands(s).slice(frSlots(s))) unsign(s, k); if (s.tier < 5) for (const k of signed(s)) unsign(s, k); return ok({ r }); }
// Cash bought in the shop. A receipt can only ever be used once, and it never counts as sales profit.
export const canBoost = (s, day) => !(day <= s.boostDay); // one a day, so the shop can never outrun good dealing
export function shopCash(s, dollars, receipt, day) { if (!Number.isInteger(dollars) || dollars <= 0 || dollars > 100000 || !receipt) return no('That purchase is not valid.'); const k = 'shop:' + receipt; if (s.tx[k]) return no('That purchase was already added.'); if (day != null) { if (!canBoost(s, day)) return no('You already had today’s Cash Boost. Come back tomorrow.'); s.boostDay = day; } s.tx[k] = 1; const n = day == null ? 'Test cash' : 'Cash Boost'; post(s, 'shop', $c(dollars), n); jot(s, 'sell', `${n} from the shop.`, $c(dollars)); return ok({ cash: $c(dollars) }); }
// Test mode only: waives the sales and reputation needed for the next property. The price still has to be paid.
export function testSkip(s) { s.skip = s.tier + 1; return ok(); }
// ---------- becoming a legend: the ending, and starting over with a gold star ----------
// A star is forever: buyers pay a little more, and each property asks for fewer sales. On top of it the player picks one bonus.
export const MAXSTAR = 10, stars = s => s.legacy?.stars || 0, lperk = (s, k) => s.legacy?.perks?.[k] || 0, starPay = s => .03 * Math.min(MAXSTAR, stars(s)), runSold = s => s.stats.sold - (s.run?.sold || 0);
export const PERKS = {
  nest:  { n: 'Nest egg', d: 'Start with $25,000 more' }, name: { n: 'Famous name', d: 'Start with 20 more reputation' }, bids: { n: 'Auction regular', d: 'Rival bidders stop 3% sooner' },
  crew:  { n: 'Loyal crew', d: 'Wages 12% lower, and room for one more person' }, crowd: { n: 'Word of mouth', d: '8% more shoppers' }, build: { n: 'Friends in construction', d: 'Properties and upgrades 8% cheaper' }, maker: { n: 'Factory friend', d: 'Brand-new cars at 5% below invoice' } };
export const CITIES = {
  maple:  { n: 'Maple Falls', d: 'Quiet streets and friendly faces.', land: 'green', cats: [] },
  coral:  { n: 'Coral Bay', d: 'Sun, sand and very loud engines.', land: 'beach', cats: ['sports', 'exotic'] }, pine: { n: 'Frostpine', d: 'Snow eight months a year. Bring boots.', land: 'winter', cats: ['truck', 'suv'] },
  mesa:   { n: 'Red Mesa', d: 'One long road and nobody on it.', land: 'desert', cats: ['muscle', 'classic'] }, bloom: { n: 'Blossom Park', d: 'Everyone drives slowly to look at the trees.', land: 'blossom', cats: ['economy', 'sedan'] },
  cider:  { n: 'Cider Hill', d: 'Farm stands, hay bales and old money.', land: 'autumn', cats: ['classic', 'truck'] }, king: { n: 'Kingsport', d: 'Big city, bigger wallets.', land: 'green', cats: ['luxury', 'exotic'] } };
export const CITYUP = .06, cityOf = s => CITIES[s.legacy?.city] || CITIES.maple, local = (s, m) => cityOf(s).cats.includes(cat(m)) ? 1 + CITYUP : 1;
export const cityLands = s => new Set([s.legacy?.city, ...(s.legacy?.past || []).map(p => p.city)].map(c => CITIES[c]?.land)); // scenery you have lived in is yours to use
export const legendNeeds = n => ({ sold: Math.max(500, 1000 - 150 * n), worth: $c(15000000 + 2000000 * Math.min(MAXSTAR, n)), golds: 1 }); // each new story is shorter, but aims higher
export function legendGate(s) { const N = legendNeeds(stars(s)), skip = s.skip === 8, h = { sold: runSold(s), worth: worth(s), golds: (s.stats.golds || 0) - (s.run?.golds || 0) }, ok = { sold: skip || h.sold >= N.sold, worth: skip || h.worth >= N.worth, golds: skip || h.golds >= N.golds }; return { top: s.tier === 7, N, h, ok, skip, ready: s.tier === 7 && ok.sold && ok.worth && ok.golds, k: ['sold', 'worth', 'golds'].reduce((a, q) => a + (skip ? 1 : clamp(h[q] / N[q], 0, 1)), 0) / 3 }; }
export const canPerk = (s, k) => !!PERKS[k] && lperk(s, k) < 3;
// Builds the next game. The old state is never touched, so nothing is lost if this fails.
export function startOver(old, { perk: p, city, car } = {}) {
  if (!legendGate(old).ready) return no('Reach every legend goal first.'); if (!canPerk(old, p) && Object.keys(PERKS).some(k => canPerk(old, k))) return no('Pick a bonus.'); if (!CITIES[city]) return no('Pick a town.');
  const v = car && (old.cars[car] || old.garage[car]); if (car && !v) return no('That car is not here.'); if (v?.lc) return no('Your legend cars come with you already. Pick another one.'); const o = structuredClone(old), L = o.legacy, s = newGame(Math.imul(o.seed ^ 0x5bd1, 31) + L.stars + 1 | 0, o.name, o.biz, o.look, o.utc);
  for (const q of TROPHIES) if (trophyValue(o, q) >= q.q) o.trophies[q.id] ||= o.day; // their prize money stays in the old town
  for (const k of ['av', 'theme', 'style', 'trophies', 'book', 'told', 'gift', 'skills', 'stats', 'skipTut', 'tut', 'boostDay', 'policy']) if (o[k] !== undefined) s[k] = o[k]; delete s.style?.land; // the new town shows its own scenery first
  for (const k in o.tx) if (k.startsWith('shop:')) s.tx[k] = 1; L.past.push({ city: L.city, biz: o.biz, day: o.day, sold: runSold(o), gross: o.stats.gross - (o.run?.gross || 0), worth: worth(o) }); if (L.past.length > 12) L.past.shift();
  { const best = o.staff.filter(e => e.r === 'sales').sort((a, b) => b.sk - a.sk || (b.pal || 0) - (a.pal || 0))[0]; if (best) L.pal = { n: best.n }; } L.stars++; if (canPerk(o, p)) L.perks[p] = lperk(o, p) + 1; L.city = city; s.legacy = L; s.run = { sold: s.stats.sold, gross: s.stats.gross, golds: s.stats.golds || 0 }; for (const g of [...s.goals, ...s.week.goals]) g.from = s.stats[GOAL(g).stat] || 0;
  for (const g of Object.values(o.garage)) if (g.lc) { g.id = 'L' + g.lc; s.garage[g.id] = g; } else if (g.mine && g.id !== car) s.garage[g.id] = g; if (v) { const c = structuredClone(v); c.id = 'K' + L.stars; c.mine = L.stars; c.st = 'kept'; c.listed = null; c.ask = 0; for (const k of ['job', 'rest', 'hold', 'auto', 'nw', 'hi', 'until']) delete c[k]; s.garage[c.id] = c; }
  const T0 = startTier(L.stars); if (T0 > 1) { s.tier = T0; s.invested += propPrice(s, T0); post(s, 'start', $c(HEAD[T0].cash), 'A head start'); s.week = null; dawn(s); }
  s.rep = Math.min(100, HEAD[T0].rep + 20 * lperk(s, 'name')); if (lperk(s, 'nest')) post(s, 'start', $c(25000) * lperk(s, 'nest'), 'Nest egg'); s.skipTut = true; s.log = [{ d: 1, k: 'star', x: `${s.biz} opens in ${CITIES[city].n}. ${T0 > 1 ? `The ${TIERS[T0].n}` : 'One driveway'}, ${usd(s.cash)}, and ${L.stars === 1 ? 'a gold star' : `${L.stars} gold stars`} over the door.` }]; joinPal(s); return ok({ s });
}
export const startTier = n => n >= 4 ? 3 : n >= 2 ? 2 : 1, HEAD = [null, { cash: 0, rep: 0 }, { cash: 10000, rep: 10 }, { cash: 45000, rep: 35 }]; // nobody wants to redo the driveway five times

// ---------- only for legends: the weekly auction, legend cars and celebrities ----------
export const LEGENDCARS = { maple: ['heart', '#8f2f2a'], bloom: ['petal', '#f7a8c4'], mesa: ['dust', '#e0762c'], coral: ['tide', '#27b3b8'], cider: ['cider', '#b5622d'], pine: ['frost', '#e9f2fa'], king: ['regent', '#1f2547'] };
export const legendCars = s => Object.values(s.garage || {}).filter(v => v.lc).map(v => v.lc); // the towns whose car you own
export const RARES = { film: { n: 'Movie car', d: 'It jumped through a window in three movies.', m: 1.4 }, champ: { n: 'Race winner', d: 'Took the big trophy, then drove home.', m: 1.45 }, signed: { n: 'Signed by its designer', d: 'The signature is under the hood. It is real.', m: 1.3 }, proto: { n: 'Prototype', d: 'Number one of one. The factory wants it back.', m: 1.6 }, palace: { n: 'From a palace garage', d: 'Forty years of polish and eleven miles of rain.', m: 1.5 }, gold: { n: 'Real gold paint', d: 'The painter needed a bank to watch.', m: 1.7 } };
export const legendLots = s => s.auction.lots.filter(l => l.lg), legendIn = s => legendLots(s).length ? 0 : Math.max(1, (s.lgNext || 4) - s.day); // days until the next one
function legendMorning(s) { if (!stars(s)) return;
  if (s.day >= (s.lgNext || 4) && !away) { s.lgNext = s.day + 7; apart(s, 307, () => {
    const pool = [0, ['econ', 'classic'], ['classic', 'truck'], ['sport', 'classic'], ['exotic', 'sport'], ['exotic', 'sport'], ['exotic', 'hyper'], ['hyper', 'exotic']][s.tier], top = Math.max($c(9000), s.cash * 1.1), C = [];
    for (let i = 0; i < 14; i++) { const k = pick(s, Object.keys(RARES)), v = makeVehicle(s, { cls: pick(s, pool), q: rr(s, 88, 97), defects: [], accident: false, plain: 1, color: k === 'gold' ? '#e3b53f' : undefined }); v.rare = k; C.push([v, value(s, v, 'clean')]); }
    const fit = C.filter(x => x[1] * .85 <= top).sort((a, b) => b[1] - a[1]), L = (fit.length > 1 ? fit : C.sort((a, b) => a[1] - b[1])).slice(0, 5), out = []; while (out.length < 2) { const x = pick(s, L); if (!out.includes(x)) out.push(x); }
    for (const [v, w] of out) s.auction.lots.push(legendLot(s, v, w, .68, .92));
    const city = s.legacy.city; if (!legendCars(s).includes(city)) { const [m, color] = LEGENDCARS[city], v = makeVehicle(s, { model: m, year: MODELS[m].y0, mi: 1200, q: 96, defects: [], accident: false, plain: 1, color }); v.lc = city; s.auction.lots.push(legendLot(s, v, MODELS[m].base, .5, .78)); } });
    say(s, 'event', 'The legend auction is open today. Three cars, and no second chances.'); }
  const c = s.celeb; if (c && away) c.until = Math.max(c.until, s.day + 2); else if (c && s.day > c.until) { jot(s, 'story', `${CELEBS[c.i].n} could not wait any longer.`); s.celeb = null; s.celebNext = s.day + 3; } if (!s.celeb && s.day >= (s.celebNext || 2)) apart(s, 409, () => newCeleb(s)); }
function legendLot(s, v, w, lo, hi) { for (const p in PARTS) v.seen[p] = true; v.cleaned = true; v.xp = true; v.noise = 0; v.src = 'Legend auction'; const start = Math.max($c(300), Math.round(w * .45 / 10000) * 10000); return makeLot(s, v, { lg: 1, hot: 0, start, reserve: Math.max(start, r50(w * (v.lc ? .55 : .62))), rivals: Array.from({ length: v.lc ? 2 : 3 }, () => ({ n: pick(s, FIRST) + ' ' + pick(s, LAST)[0] + '.', max: r50(w * rr(s, lo, hi) * (1 - .03 * lperk(s, 'bids'))) })) }); }
export const CELEBS = [
  { n: 'Roxy Valentine', job: 'Pop star', cats: ['sports', 'exotic', 'muscle'], q: 'My last one got mobbed. I need something louder.' }, { n: 'Duke Marrow', job: 'Action hero', cats: ['muscle', 'truck', 'suv'], q: 'I do my own stunts. So will the car.' },
  { n: 'Chef Bruno Tallini', job: 'TV chef', cats: ['classic', 'sedan', 'luxury'], q: 'It must have taste. I will know.' }, { n: 'Ivy Castellane', job: 'Movie star', cats: ['luxury', 'classic', 'exotic'], q: 'No photos, please. Unless the car looks good.' },
  { n: 'Ace Donnegan', job: 'Race driver', cats: ['sports', 'exotic', 'muscle'], q: 'I retired from racing. My foot did not.' }, { n: 'Granny Jo Tibbs', job: 'Internet famous', cats: ['economy', 'sedan', 'suv', 'truck'], q: 'Nine million followers, dear, and not one can drive.' },
  { n: 'DJ Polar', job: 'DJ', cats: ['economy', 'suv', 'sports'], q: 'I need trunk space. For speakers. Only speakers.' }, { n: 'Coach Walt Whitlow', job: 'Football coach', cats: ['truck', 'suv', 'sedan'], q: 'We won it all. I promised myself one nice thing.' } ];
function newCeleb(s) { const have = new Set(Object.values(MODELS).filter(m => CLASSES[m.cls].tier <= s.tier && m.min <= s.tier).map(cat)), met = s.legacy.fans || {}, L = CELEBS.map((c, i) => ({ i, cats: c.cats.filter(k => have.has(k)) })).filter(x => x.cats.length && x.i !== s.celebLast), low = Math.min(...L.map(x => met[x.i] || 0)), c = pick(s, L.filter(x => (met[x.i] || 0) === low)), k = pick(s, c.cats), old = k === 'classic';
  const x = pick(s, old ? ['mi', 'mod', 'shine'] : ['mi', 'year', 'mod', 'shine']); s.celeb = { i: c.i, cat: k, min: ri(s, 15, 18) * 5, x, v: x === 'mi' ? (old ? 9 : k === 'exotic' ? 3 : 7) * 10000 : x === 'year' ? YEAR - ri(s, 5, 8) : 0, mult: ri(s, 28, 42) / 100 + 1, from: s.day, until: s.day + 6 }; s.celebLast = c.i; say(s, 'event', `${CELEBS[c.i].n} is looking for a car`); }
// What they asked for, one line each, and whether this car has it.
export const celebAsks = (c, v) => [[CATS[c.cat], !v || cat(MODELS[v.m]) === c.cat], [`${c.min}% condition or better`, !v || score(v) >= c.min], [{ mi: `Under ${c.v.toLocaleString('en-US')} miles`, year: `${c.v} or newer`, mod: 'At least one custom part', shine: 'Freshly cleaned' }[c.x], !v || { mi: v.mi < c.v, year: v.year >= c.v, mod: Object.keys(v.mods).length > 0, shine: !!v.cleaned }[c.x]]];
export const celebCars = s => s.celeb ? stock(s).filter(v => !v.nw && cat(MODELS[v.m]) === s.celeb.cat && (v.st === 'inv' || v.st === 'listed') && !s.cust.some(c => c.vid === v.id && c.st === 'deal')) : [];
export const celebMax = s => $c(900) * scale(s), celebPay = (s, v) => { const x = value(s, v, 'buyer'); return r50(x + Math.min(x * (s.celeb.mult - 1), celebMax(s))); }; // famous, not foolish
export function celebSell(s, vid) { const c = s.celeb, v = s.cars[vid]; if (!c) return no('They already left.'); if (!v || !celebCars(s).includes(v)) return no('That is not what they asked for.'); const miss = celebAsks(c, v).find(x => !x[1]); if (miss) return no(`They asked for this: ${miss[0].toLowerCase()}.`);
  const p = celebPay(s, v), C = CELEBS[c.i]; dropBuyers(s, vid, 'The car was just sold'); const q = settle(s, { tx: `celeb:${stars(s)}:${c.from}`, vid, price: p, n: C.n }); if (!q.ok) return q;
  (s.legacy.fans ||= {})[c.i] = (s.legacy.fans[c.i] || 0) + 1; s.stats.celebs = (s.stats.celebs || 0) + 1; s.celeb = null; s.celebNext = s.day + 4; if (!q.note) { s.rep = clamp(s.rep + 3, 0, 100); q.rep = (q.rep || 0) + 3; } s.boost = { x: 1.4, day: s.day + 1 }; jot(s, 'star', `${C.n} drove off in your ${label(v)}. Everyone is talking about it.`, q.gross); return { ...q, celeb: c.i }; }
export function sideJob(s) { if (s.side >= 3) return no('No more odd jobs today.'); s.side++; const p = $c(120); post(s, 'service', p, 'Odd job'); return ok({ p }); }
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
    if (v.st === 'transit' && T >= v.until) { v.st = 'inv'; if (v.auto) { delete v.auto; list(s, v.id, fairPrice(s, v, NEWASK)); } say(s, 'arrive', `${v.nw ? 'New ' : ''}${label(v)} has arrived${v.st === 'listed' ? ' and is for sale' : ''}`, { vid: v.id }); }
    if (v.st === 'job' && v.job.until && T >= v.job.until) { const j = v.job; finishJob(s, v.id); if (!o.offline && !j.by) say(s, 'job', `${label(v)}: ${j.n.toLowerCase()} finished`, { vid: v.id }); }
  }
  if (s.first && T >= s.first && !s.stats.sold) { s.first = 0; if (!s.cust.length) arrive(s, true); if (!s.cust.length) s.first = T + 60; }
  if (s.sale && T >= s.sale.until) { const q = s.sale; s.sale = null; jot(s, 'star', `The ${SALES[q.k].n.toLowerCase()} is over. ${q.n} shopper${q.n === 1 ? '' : 's'} made offers, ${q.sold} sold.`); say(s, 'info', `Your sale day is over: ${q.n} offers, ${q.sold} sold so far`); }
  // While the player is away, shoppers waiting on cars the team may not sell do not hold up the line.
  if ((o.offline ? s.cust.filter(c => canStaffSell(s, s.cars[c.vid], 1)) : s.cust).length < TIERS[s.tier].npc + (saleOn(s) ? 5 : 0) && rnd(s) < leadsPerDay(s) * STEP / DAY) arrive(s, false, null, o.offline);
  if (s.staff.length && !s.paused) staffTick(s, T, o);
  if (s.t >= DAY) endDay(s, o);
}
function staffTick(s, T, o) {
  const gm = s.staff.some(e => e.r === 'gm') ? .08 : 0;
  for (const e of s.staff) {
    if (T < e.busy) continue;
    if (e.r === 'sales' && (s.policy.take || o.offline)) {
      const c = s.cust.find(c => c.st === 'wait' && (o.offline || T - c.since >= 150) && canStaffSell(s, s.cars[c.vid], o.offline) && !s.cust.some(x => x.vid === c.vid && x.st === 'deal')); if (!c) continue;
      const v = s.cars[c.vid], min = staffMin(s, v, o.offline); e.busy = T + 45; c.noTrade = true;
      const p = Math.max(min, Math.min(v.ask, c.max, r50(c.offer + (c.max - c.offer) * Math.min(.95, staffShare(s, e, o.offline) + gm)))); // asks for the minimum before letting anyone walk
      if (p <= c.max) { const r = close(s, c.id, p, 0, e); if (r.ok) { e.sold = (e.sold || 0) + 1; e.made = (e.made || 0) + r.gross; say(s, 'staffsale', `${e.n} sold the ${label(r.v)} for ${usd(p)} (${usd(r.gross)} profit)`); } } else leave(s, c, `${e.n} could not reach your price floor`);
    } else if (e.r === 'detail') { const v = stock(s).find(v => v.st === 'inv' && !v.cleaned && !v.hold); if (v && prep(s, v.id, ['clean'], e.id).ok) e.busy = T + 30; }
    else if (e.r === 'mech') {
      for (const v of unchecked(s)) { const hid = openDefects(v).filter(d => !d.found); for (const p in PARTS) v.seen[p] = true; v.defects.forEach(d => d.found = true); if (hid.length) { wordOut(s, v, hid); say(s, 'info', `${e.n} found a problem with your ${MODELS[v.m].n}: ${hid[0].n.toLowerCase()}`); } }
      for (const v of stock(s)) { if (v.st !== 'inv' || v.hold) continue;
        const k = known(v)[0] ? 'd:' + known(v)[0].n : ['eng', 'trans', 'tire', 'ext', 'int'].find(p => { if (v.c[p] >= 75) return; const q = jobQuote(s, v, p); return q.ok && q.gain > q.cost * 1.1; });
        if (k && prep(s, v.id, [k], e.id).ok) { e.busy = v.job.until; break; } }
    } else if (e.r === 'smgr') for (const v of stock(s)) if (v.st === 'inv' && !v.hold && !v.nw && !inspected(v)) { if (s.cash > SCAN + payroll(s) + overhead(s)) inspect(s, v.id, 'all'); } else if (v.st === 'inv' && !v.hold && ready(s, v)) list(s, v.id, r50(value(s, v, 'you') * s.policy.markup / 100)); else if (v.st === 'listed' && s.day - (v.priced ?? s.day) >= 3) { const x = slowCars(s).find(x => x.v === v); if (x && x.to >= v.basis) list(s, v.id, x.to); }
  }
}
// One line on what the sales team is doing, so the player can see it working, or why it is not.
export function salesStatus(s) { const L = stock(s).filter(v => v.st === 'listed'), can = L.filter(v => canStaffSell(s, v));
  return s.paused ? 'On a break. Bring everyone back to work.' : !L.length ? 'Nothing to sell. Put prices on some cars.' : !can.length ? 'Waiting for a mechanic to check your cars.' : !s.policy.take ? 'Only selling while you are away.' : s.cust.some(c => can.some(v => v.id === c.vid)) ? 'Talking to a customer.' : `Ready, with ${can.length} car${can.length > 1 ? 's' : ''} to sell.`; }
function ready(s, v) { if (s.staff.some(e => e.r === 'detail') && !v.cleaned) return false; if (!s.staff.some(e => e.r === 'mech')) return true; return !known(v).length && !['eng', 'trans', 'tire', 'ext', 'int'].some(p => { if (v.c[p] >= 75) return false; const q = jobQuote(s, v, p); return q.ok && q.gain > q.cost * 1.1 && s.cash > q.cost; }); }
export const worth = s => s.cash + [...stock(s), ...Object.values(s.garage).filter(v => !v.mine)].reduce((t, v) => t + value(s, v, 'you'), 0) + s.invested;
// Out of cars and nearly out of cash: rent and wages wait, and tomorrow brings a car you can afford.
export const struggling = s => s.cash < $c(1500) && !stock(s).length;
function endDay(s, o) {
  const hard = struggling(s);
  const mechs = s.staff.filter(e => e.r === 'mech').length;
  if (s.tier >= 3 && mechs) post(s, 'service', Math.round($c(190) * mechs * (.5 + s.rep / 100) * (1 + s.tier * .15)), 'Service department');
  const paidAway = -((away?.overhead || 0) + (away?.payroll || 0)), room = o.offline ? Math.max(0, Math.floor((earnedAway(s, o) - paidAway * 2) / 3)) : Infinity, // away, costs take at most a third of what the team earned
    rent = hard ? 0 : Math.min(s.cash, overhead(s), room); if (rent) post(s, 'overhead', -rent, 'Rent and utilities');
  const due = hard ? 0 : payroll(s), pay = Math.min(due, room - rent, o.offline ? s.cash : Infinity); if (o.offline && !hard) o.free = (o.free || 0) + overhead(s) + due - rent - pay; if (pay && s.cash >= pay) post(s, 'payroll', -pay, 'Daily wages');
  else if (pay) { const part = s.staff.filter(e => { const w = wage(s, e.r); if (s.cash >= w) { post(s, 'payroll', -w, 'Daily wages'); return true; } return false; }); say(s, 'bad', `You could not pay everyone. ${s.staff.length - part.length} staff left.`); s.staff = part; }
  if (s.up.service && s.tier >= 3) post(s, 'service', $c(up(s, 'service')), 'Service center');
  s.extra = null; branchDay(s); for (const c of s.cust.slice()) if (c.st === 'wait' && c.until <= s.day) leave(s, c, 'They bought elsewhere');
  const d = s.today, spent = -((d.overhead || 0) + (d.payroll || 0) + (d.ads || 0) + (d.refund || 0) + (d.inspect || 0) + Math.min(0, d.life || 0));
  const rep = { d: s.day, sold: d.sold || 0, gross: d.gross || 0, svc: (d.service || 0) + (d.branch || 0) + (d.finance || 0) + (d.goal || 0) + Math.max(0, d.life || 0), spent, net: (d.gross || 0) + (d.service || 0) + (d.branch || 0) + (d.finance || 0) + (d.goal || 0) + Math.max(0, d.life || 0) - spent, cash: s.cash, worth: worth(s), looks: s.seenLook.n, high: s.seenLook.high };
  s.reports.push(rep); if (s.reports.length > 60) s.reports.shift();
  jot(s, 'day', `Day ${s.day} result`, rep.net); s.today = {}; s.day++; s.t = 0; s.hot = Math.floor((s.hot || 0) * .6); townDay(s); weekDay(s, o); if (!o.offline) chDay(s); else if (s.ch) s.ch.until++; dawn(s); cover(s); restDay(s); if (!o.offline) returning(s);
  restock(s);
  if (!o.offline) { say(s, 'day', '', { rep });
    if (!s.paused && s.staff.some(e => e.r === 'buyer') && space(s) > 0) { const v = makeVehicle(s, {}), p = r50(value(s, v) * rr(s, .74, .85)), t = tow(v); if (p <= s.policy.spend && s.cash >= p + t + payroll(s) + overhead(s)) { post(s, 'purchase', -p, label(v)); addCost(s, v, 'Purchase price', p); post(s, 'tow', -t, label(v)); addCost(s, v, 'Towing', t); v.src = 'Your buyer'; own(s, v, 'transit'); v.until = now(s) + 15; jot(s, 'buy', `Your buyer brought in a ${label(v)}.`, -(p + t)); say(s, 'info', `Your buyer picked up a ${label(v)} for ${usd(p)}`); } } }
}
// Next Day: runs the rest of today through the same clock, so costs and offers are the same as waiting.
export function nextDayInfo(s) { const cost = struggling(s) ? 0 : overhead(s) + payroll(s); return { cost, low: cost > 0 && s.cash < cost * 1.5, going: s.cust.filter(c => c.until <= s.day).length, deal: s.cust.some(c => c.st === 'deal') }; }
export function nextDay(s) { if (nextDayInfo(s).deal) return no('Finish or set aside your negotiation first.'); s.acc = 0; const d = s.day; while (s.day === d) tick(s, {}); tick(s, {}); return ok({ rep: s.reports.at(-1) }); }
// Time away: 1 real hour = 1 business day, up to 8. Needs a salesperson and listed cars.
// Going away never loses money: rent and wages take at most a third of what the team earns while you are gone, cars never sell below cost,
// a franchise week cannot be missed, and a rival's challenge waits for you.
const earnedAway = (s, o) => s.stats.gross - o.gross + Object.entries(away || {}).reduce((t, [k, a]) => t + (['sale', 'trade', 'purchase', 'tow', 'repair', 'detail', 'fee'].includes(k) ? 0 : a), 0);
export function offline(s, utc) {
  const h = clamp((utc - s.utc) / 36e5, 0, 8); s.utc = utc;
  if (h < .1 || s.paused || !s.staff.some(e => e.r === 'sales')) return null;
  const held = () => stock(s).reduce((t, v) => t + v.basis, 0), a = { cash: s.cash, held: held(), sold: s.stats.sold, gross: s.stats.gross, you: s.ch?.you }, keep = s.ev.slice(), steps = Math.floor(h * DAY / STEP), o = { offline: true, gross: a.gross, free: 0 }; s.acc = 0; away = {}; putAside(s);
  try { for (let i = 0; i < steps; i++) tick(s, o);
    const m = away, sum = (...k) => k.reduce((t, x) => t + (m[x] || 0), 0), made = earnedAway(s, o), gross = s.stats.gross - a.gross, costs = -sum('overhead', 'payroll');
    if (s.ch?.st === 'on') s.ch.you = a.you; s.ev = keep;
    return { days: steps * STEP / DAY, sold: s.stats.sold - a.sold, gross, costs, other: made - gross + costs, made, stock: held() - a.held, free: o.free, cash: s.cash - a.cash, left: stock(s).length, idle: stock(s).filter(v => v.st === 'inv').length, id: utc };
  } finally { away = null; }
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
export function migrate(s) { if (!s.ver || s.ver > VERSION) throw Error('This save is from a newer version.'); if (s.ver === 1) { const x = extras(s); s = { ...x, ...s, stats: x.stats, av: s.look ?? 0, ver: 2, showDay: Math.max(7, Math.ceil(s.day / 7) * 7) }; } if (s.ver === 2) { // the open-world version: decorations become upgrades, cars on the move come home
    const x = extras(s), dem = {}; s = { ...x, ...s, stats: x.stats, ver: 3 }; const D = s.decor || {}, U = {}; for (const [a, b] of [['lights', 'light'], ['balloons', 'sign'], ['palms', 'land'], ['tube', 'board'], ['flag', 'sign'], ['coffee', 'lounge']]) if (D[a] != null) U[b] = Math.min(3, (U[b] || 0) + 1); s.up = U; s.stats.ups = Object.values(U).reduce((a, b) => a + b, 0);
    for (const c in CATS) dem[c] = 1; s.demand = dem; s.event = null; delete s.decor; delete s.laps; delete s.relax; s.log = [{ d: s.day, k: 'star', x: 'Welcome back! Your dealership has a new look, and all your cars and cash came with you.' }];
    for (const v of Object.values(s.cars)) { if (['yard', 'drive', 'transit'].includes(v.st)) { v.st = 'transit'; v.until = s.day * DAY + s.t + 5; } if (v.job) { if (v.job.k) v.job.ks = [v.job.k]; } delete v.hold; } for (const c of s.cust) { c.until = s.day + 2; c.chat = []; c.st = 'wait'; } delete s.trophies.gold3; delete s.trophies.gold12; s.news = newsFor(s); }
  if (s.ver === 3) { // the Franchise Store joined between Regional and Luxury: bigger dealers move up one number and keep the building they had
    s.ver = 4; if (s.tier > 4) { s.tier++; s.invested += TIERS[5].price; } }
  s.fr ||= {}; if (s.ver === 4) { // monthly targets became weekly goals: pay out a month that was on pace, then start a fresh week
    s.ver = 5; s.frNews = []; const O = { pico: 38, halden: 32, ridgeway: 26, vantor: 23, aurelio: 12, corvane: 7 }, S = [0, .03, .038, .046, .055, .065];
    for (const k of Object.keys(s.fr)) { const f = s.fr[k], pay = f.sold && f.sold >= f.need * (s.day - f.from) / 28 ? Math.round(f.sum * S[f.star] / 5000) * 5000 : 0; if (pay) { post(s, 'goal', pay, `${BRANDS[k].n} monthly bonus, paid early`); f.total += pay; } f.need = Math.round(BRANDS[k].need * clamp(f.need / O[k], .7, 1.4)); f.m = 1; f.miss = 0; f.last = null; newWeek(s, k); jot(s, 'month', `${BRANDS[k].n} now sets a weekly goal: Bronze, Silver and Gold.`, pay || undefined); } }
  if (s.ver === 5) { s.ver = 6; for (const v of Object.values(s.cars)) if (inspected(v)) for (const d of v.defects) d.found = true; }
  if (s.ver === 6) s.ver = 7; s.legacy ||= { stars: 0, perks: {}, city: 'maple', past: [] }; s.run ||= { sold: 0, gross: 0, golds: 0 };
  if (s.ver === 7) { s.ver = 8; if (stars(s) && !s.legacy.pal) { s.legacy.pal = { n: FIRST[Math.abs(s.seed) % FIRST.length] }; joinPal(s); } } // legends from before this update get their salesperson too
  if (!s.week) s.week = { from: s.day, until: s.day, goals: [] }; s.style ||= {}; return s; }
