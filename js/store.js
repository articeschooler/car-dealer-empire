// The shop sells looks, one small Cash Boost a day, and Dealer Insight, which only sorts lists. Nothing in it changes prices, luck, speed or buyers.
// House rules: no random boxes, no timers, no power. Every group has something earned by playing, and every item can be tried on first.
// While TEST is true every item is free and no payment system is connected at all.
// To sell for real later: set TEST to false and make pay() call the App Store / Google Play plugin.
export const TEST = true;
// The phone app puts this here before the game starts. It is undefined on the web.
export const APP = globalThis.cdeNative;
// In the phone app the packs say Coming soon until App Store payments are connected. The web version stays free for testing.
export const comingSoon = (app, test) => !!app && test;
export const SOON = comingSoon(APP, TEST);
// Free test cash and skips. Only on the maker's own previews: never on the live site, never in an app.
export const toolsOn = (h, port, app) => !app && (/(^|\.)(claudeusercontent\.com|claude\.ai)$/.test(h) || /^(localhost|127\.0\.0\.1)$/.test(h) && !!port);
export const TOOLS = toolsOn(globalThis.location?.hostname || '', globalThis.location?.port, APP);
export const CATALOG = {
  starter: { n: 'Starter Pack', price: 1.99, d: 'A golden retriever for your lot, a race suit and helmet, and Mint diner colors.', own: ['pet:golden', 'racing', 'helmet', 'mint-theme'] },
  pets: { n: 'Pet Pals', price: 2.99, d: 'A corgi, a dalmatian, a black cat and a goose who wander your lot. Tap to say hello, and pick their names.', own: ['pet:corgi', 'pet:dal', 'pet:goose', 'pet:black'] },
  land: { n: 'Scenery Pack', price: 4.99, d: 'Turn the whole lot into a snowy village, a cherry blossom park, a desert highway or a beach town.', own: ['land:winter', 'land:blossom', 'land:desert', 'land:beach'] },
  party: { n: 'Big Finish', price: 1.99, d: 'Celebrate every sale with fireworks or raining cash.', own: ['party:fireworks', 'party:money'] },
  trucks: { n: 'Show Haulers', price: 1.99, d: 'Every car you buy arrives on a chrome, flame or bubblegum truck.', own: ['truck:chrome', 'truck:flame', 'truck:candy'] },
  paint: { n: 'Custom Paint Shop', price: 3.99, d: 'Metallic, pearl and matte paint, 8 special colors, racing stripes and two-tone.', own: ['paint', 'wrap:stripe', 'wrap:two'] },
  closet: { n: 'Big Night Closet', price: 2.99, d: 'A tuxedo, a gold blazer and an aloha shirt.', own: ['tux', 'gold', 'aloha'] },
  themes: { n: 'Showroom Colors', price: 2.99, d: 'Mint diner, Sunset strip and Gold label for your signs, flags and roofs.', own: ['mint-theme', 'sunset-theme', 'gold-theme'] },
  pro: { n: 'Dealer Insight', price: 2.99, d: 'Sort any list by profit, demand and more.', own: ['pro'] },
  club: { n: 'The Whole Lot', price: 14.99, d: 'Everything in the shop, plus a gold Founder badge on your profile.', own: [] },
  test: { n: 'Test cash', price: 0, d: '$100,000, as often as you like. Only on the maker’s own previews.', own: [], cash: 100000, test: 1 }, // never sold: buy() refuses it unless TOOLS is on
  cash: { n: 'Cash Boost', price: 0.99, d: '$3,000 for your business. One a day, so it helps without taking over.', own: [], cash: 3000 },
};
CATALOG.club.own = ['club', ...new Set(Object.values(CATALOG).flatMap(c => c.own))];
export const PARTS = Object.values(CATALOG).filter(c => c.own.length && c !== CATALOG.club), SUM = PARTS.reduce((t, c) => t + Math.round(c.price * 100), 0) / 100;
// Everything you can put on your lot. free: always yours. earn: [stat, how many, what to do]. Otherwise it comes in a pack.
export const GROUPS = { pet: 'Pets', land: 'Scenery', party: 'Party', truck: 'Trucks', theme: 'Colors', wrap: 'Paint', you: 'Outfits' };
export const ITEMS = {
  pet: { none: { n: 'No pet', free: 1 }, cat: { n: 'Stray cat', d: 'She just showed up one day and stayed.', earn: ['sold', 25, 'Sell 25 cars'] }, golden: { n: 'Golden retriever', d: 'Greets every buyer like an old friend.' }, corgi: { n: 'Corgi', d: 'Short legs, big opinions.' }, dal: { n: 'Dalmatian', d: 'Always first to the delivery truck.' }, goose: { n: 'Goose', d: 'Nobody knows whose goose this is.' }, black: { n: 'Black cat', d: 'Very good luck, whatever people say.' } },
  land: { green: { n: 'Green grass', free: 1 }, autumn: { n: 'Golden autumn', d: 'Falling leaves, hay bales and a giant pumpkin.', earn: ['sold', 50, 'Sell 50 cars'] }, winter: { n: 'Winter village', d: 'Snow, snowmen and a lit tree on the roof.' }, blossom: { n: 'Cherry blossom', d: 'Pink trees, drifting petals and paper lanterns.' }, desert: { n: 'Desert highway', d: 'Cactus, tumbleweed and one very cool rooftop.' }, beach: { n: 'Beach town', d: 'Palms, surfboards and gulls overhead.' } },
  party: { confetti: { n: 'Confetti', free: 1 }, balloons: { n: 'Balloons', d: 'Up they go with every sale.', earn: ['sold', 10, 'Sell 10 cars'] }, fireworks: { n: 'Fireworks', d: 'A full sky for every sale.' }, money: { n: 'Raining cash', d: 'For the deals that feel this good.' } },
  truck: { yellow: { n: 'Yellow flatbed', free: 1 }, checker: { n: 'Checker', d: 'A classic city look.', earn: ['orders', 3, 'Fill 3 customer orders'] }, chrome: { n: 'Big chrome', d: 'Stacks, a grille and a lot of polish.' }, flame: { n: 'Hot rod', d: 'Black with flames down the side.' }, candy: { n: 'Bubblegum', d: 'Pink, white and a big bow.' } },
  theme: { classic: { n: 'Classic red', free: 1 }, midnight: { n: 'Midnight blue', free: 1 }, mint: { n: 'Mint diner', d: 'Soda shop colors.' }, sunset: { n: 'Sunset strip', d: 'Purple, orange and pink.' }, gold: { n: 'Gold label', d: 'Black and gold, very sharp.' } },
  wrap: { side: { n: 'Side stripe', d: 'One clean line from nose to tail.', earn: ['jobs', 25, 'Finish 25 repair or cleaning jobs'] }, stripe: { n: 'Racing stripes', d: 'Two stripes over the top.' }, two: { n: 'Two-tone', d: 'The old-school two-color look.' }, pearl: { n: 'Pearl and metallic', d: 'Deep shine in 8 special colors.', key: 'paint' }, matte: { n: 'Matte', d: 'Flat, dark and modern.', key: 'paint' } },
  you: { racing: { n: 'Race suit', d: 'With a helmet to match.', key: 'racing' }, tux: { n: 'Tuxedo', d: 'For the big deals.', key: 'tux' }, gold: { n: 'Gold blazer', d: 'They will see you coming.', key: 'gold' }, aloha: { n: 'Aloha shirt', d: 'Every day is casual Friday.', key: 'aloha' } },
};
const PAID = new Set(Object.values(CATALOG).flatMap(c => c.own)), KEY = 'cde.own'; let mem = null;
const read = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; } return mem; };
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { } };
export const bought = id => !!read()[id];
export const owns = item => Object.keys(read()).some(id => CATALOG[id]?.own.includes(item));
export const locked = item => PAID.has(item) && !owns(item);
const keyOf = (g, id) => ITEMS[g][id].key || (g === 'theme' ? id + '-theme' : g + ':' + id);
export const packOf = (g, id) => Object.keys(CATALOG).filter(k => k !== 'club').reverse().find(k => CATALOG[k].own.includes(keyOf(g, id))); // the pack made for it, before the Starter Pack
export const has = (g, id, s) => { const i = ITEMS[g]?.[id]; return !!i && (i.free || (i.earn ? (s?.stats?.[i.earn[0]] || 0) >= i.earn[1] : false) || owns(keyOf(g, id))) ? true : false; };
export const earned = s => Object.entries(ITEMS).flatMap(([g, L]) => Object.keys(L).filter(id => L[id].earn && has(g, id, s)).map(id => g + ':' + id));
let busy = false;
async function pay(id) { if (TEST) return { ok: true, receipt: 'test-' + id + '-' + Date.now().toString(36) }; return { ok: false, error: 'The shop is not open yet.' }; }
export async function buy(id) {
  if (!CATALOG[id] || CATALOG[id].test && !TOOLS) return { ok: false, error: 'Unknown item.' }; if (SOON) return { ok: false, error: 'Coming soon.' }; if (busy) return { ok: false, error: 'One moment, still working on the last one.' }; if (!CATALOG[id].cash && bought(id)) return { ok: false, error: 'You already own this.' };
  busy = true; try { const r = await pay(id); if (r.ok && !CATALOG[id].cash) { read()[id] = r.receipt; write(); } return r; } catch { return { ok: false, error: 'That did not go through. Nothing was charged.' }; } finally { busy = false; }
}
export const restore = () => Object.keys(read()).filter(k => CATALOG[k]).length;
export function resetTest() { if (!TEST) return; mem = {}; write(); }
