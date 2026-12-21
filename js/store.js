// The shop. While TEST is true every item is free and no payment system is connected at all.
// To sell for real later: set TEST to false and make pay() call the App Store / Google Play plugin.
export const TEST = true;
export const CATALOG = {
  starter: { n: 'Starter Pack', price: 1.99, d: 'Game cash to get rolling, plus the race suit and race helmet.', cash: 3000, own: ['racing', 'helmet'], art: 'racing' },
  club: { n: 'Dealer Club', price: 9.99, d: 'Four extra spaces in your private garage and the Gold label sign.', own: ['club', 'gold-theme'], art: 'club' },
  paint: { n: 'Custom Paint Shop', price: 4.99, d: 'Metallic, pearl and matte finishes, plus 8 special colors.', own: ['paint'], art: 'paint' },
  closet: { n: 'Black Tie Closet', price: 2.99, d: 'The tuxedo and the gold blazer.', own: ['tux', 'gold'], art: 'tux' },
  themes: { n: 'Lot Themes', price: 3.99, d: 'Mint diner and Sunset strip colors for your signs and flags.', own: ['mint-theme', 'sunset-theme'], art: 'theme' },
  cash1: { n: 'Stack of Cash', price: .99, cash: 5000, again: true }, cash2: { n: 'Briefcase', price: 4.99, cash: 30000, again: true }, cash3: { n: 'Bank Vault', price: 9.99, cash: 75000, again: true },
};
const KEY = 'cde.own'; let mem = null;
const read = () => { if (mem) return mem; try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; } return mem; };
const write = () => { try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch { } };
export const bought = id => !!read()[id];
export const owns = item => Object.keys(read()).some(id => CATALOG[id]?.own?.includes(item));
export const locked = item => ['racing', 'helmet', 'tux', 'gold', 'paint', 'club', 'gold-theme', 'mint-theme', 'sunset-theme'].includes(item) && !owns(item);
let busy = false;
async function pay(id) { if (TEST) return { ok: true, receipt: 'test-' + id + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }; return { ok: false, error: 'The shop is not open yet.' }; }
export async function buy(id) {
  const c = CATALOG[id]; if (!c) return { ok: false, error: 'Unknown item.' }; if (busy) return { ok: false, error: 'One moment, still working on the last one.' }; if (!c.again && bought(id)) return { ok: false, error: 'You already own this.' };
  busy = true; try { const r = await pay(id); if (r.ok && !c.again) { read()[id] = r.receipt; write(); } return r; } catch { return { ok: false, error: 'That did not go through. Nothing was charged.' }; } finally { busy = false; }
}
export const restore = () => Object.keys(read()).length;
export function resetTest() { if (!TEST) return; mem = {}; write(); }
