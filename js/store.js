// The shop sells looks, plus one Cash Boost that can be bought again and again. Nothing in it changes prices, luck or speed.
// While TEST is true every item is free and no payment system is connected at all.
// To sell for real later: set TEST to false and make pay() call the App Store / Google Play plugin.
export const TEST = true;
export const CATALOG = {
  cash: { n: 'Cash Boost', price: 0.99, d: '$3,000 for your business, right away. Buy it as often as you like.', own: [], cash: 3000, art: 'cash' },
  starter: { n: 'Starter Style', price: 1.99, d: 'Race suit, race helmet and the Mint diner sign colors.', own: ['racing', 'helmet', 'mint-theme'], art: 'racing' },
  paint: { n: 'Custom Paint Shop', price: 4.99, d: 'Metallic, pearl and matte finishes, plus 8 special colors for your cars.', own: ['paint'], art: 'paint' },
  closet: { n: 'Black Tie Closet', price: 2.99, d: 'The tuxedo and the gold blazer.', own: ['tux', 'gold'], art: 'tux' },
  themes: { n: 'Showroom Themes', price: 9.99, d: 'Mint diner, Sunset strip and Gold label colors for your whole lot.', own: ['mint-theme', 'sunset-theme', 'gold-theme'], art: 'theme' },
  club: { n: 'Founder Pack', price: 19.99, d: 'Every outfit and lot theme, plus a gold founder badge on your profile.', own: ['club', 'racing', 'helmet', 'tux', 'gold', 'mint-theme', 'sunset-theme', 'gold-theme'], art: 'club' },
};
const PAID = new Set(Object.values(CATALOG).flatMap(c => c.own)), KEY = 'cde.own'; let mem = null;
const read = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; } return mem; };
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { } };
export const bought = id => !!read()[id];
export const owns = item => Object.keys(read()).some(id => CATALOG[id]?.own.includes(item));
export const locked = item => PAID.has(item) && !owns(item);
let busy = false;
async function pay(id) { if (TEST) return { ok: true, receipt: 'test-' + id + '-' + Date.now().toString(36) }; return { ok: false, error: 'The shop is not open yet.' }; }
export async function buy(id) {
  if (!CATALOG[id]) return { ok: false, error: 'Unknown item.' }; if (busy) return { ok: false, error: 'One moment, still working on the last one.' }; if (!CATALOG[id].cash && bought(id)) return { ok: false, error: 'You already own this.' };
  busy = true; try { const r = await pay(id); if (r.ok && !CATALOG[id].cash) { read()[id] = r.receipt; write(); } return r; } catch { return { ok: false, error: 'That did not go through. Nothing was charged.' }; } finally { busy = false; }
}
export const restore = () => Object.keys(read()).filter(k => CATALOG[k]).length;
export function resetTest() { if (!TEST) return; mem = {}; write(); }
