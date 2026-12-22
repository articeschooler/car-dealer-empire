// Simulated players over whole careers. Run with: npm run balance
import * as E from '../js/engine.js'; import { STORIES } from '../js/story.js'; const { $c } = E;
const styles = { conservative: { edge: .85, ask: 1.0, cars: .7, scan: true, fix: true, hag: 2 }, average: { edge: 1, ask: 1.06, cars: .9, scan: true, fix: true, hag: 2 }, skilled: { edge: 1, ask: 1.1, cars: 1, scan: true, fix: true, hag: 5 }, careless: { edge: 1.4, ask: 1.25, cars: 1, scan: false, fix: false, hag: 0 } };
function run(seed, st, days) {
  const s = E.newGame(seed), m = { v: 0 }, reach = {}, first = {}; let broke = 0;
  for (let k = 0; k < days && s.tier < 6; k++) {
    for (const l of [...s.auction.lots, ...s.market.map(x => ({ v: x.v, mk: x }))]) { if (E.space(s) < 1 || E.stock(s).length >= Math.ceil(E.cap(s) * st.cars) || E.stock(s).length > 26) break; if (l.mk) { const p = l.mk.price; if (p + E.tow(l.v) < s.cash * .9 && E.estimate(s, l.v).mid * .8 * st.edge > p + E.repairBill(s, l.v)) { if (E.buyDirect(s, l.v.id).ok) m.v += .4; } continue; }
      if (l.st !== 'open' || E.nextBid(l) + $c(250) > s.cash * .92) continue; if (st.scan && s.cash > $c(900)) E.inspect(s, l.v.id, 'all'); m.v += .35; const top = Math.floor(Math.min(E.ceiling(s, l.v) * st.edge, s.cash * .92 - $c(300)) / 5000) * 5000, r = E.bidUpTo(s, l.v.id, top); if (r.ok && r.state !== 'won') E.pass(s, l.v.id); if (r.ok) m.v += .25; }
    if (s.tier >= 2) { while (s.staff.length < Math.min(E.slots(s), 1 + s.tier * 2) && s.cash > E.payroll(s) * 6 + $c(3000)) if (!E.hire(s, ['sales', 'detail', 'mech', 'sales', 'photo', 'mech', 'sales', 'detail', 'sales', 'mech'][s.staff.length % 10]).ok) break; }
    if (!s.ad && s.cash > $c(3000)) E.advertise(s, s.tier > 3 ? 'tv' : s.tier > 2 ? 'social' : 'flyer'); for (const u in E.UPGRADES) if (E.upCost(s, u) && s.cash > E.upCost(s, u) * 5 && E.upgrade(s, u).ok) m.v += .2;
    if (s.tier >= 3 && process.argv[4] !== 'nobranch') { for (const b in E.BRANCHES) if (E.branchCost(s, b) && s.cash > E.branchCost(s, b) * 2.5 && E.openBranch(s, b).ok) m.v += .5; for (const b in s.branch || {}) for (const v of E.stock(s)) if (v.st === 'listed' && E.branchRoom(s, b) > 0 && E.branchFit(b, v) && E.sendCar(s, b, v.id).ok) m.v += .2; } if (s.day % 2) for (const x of E.slowCars(s)) E.list(s, x.v.id, x.to); if (s.story) { const q = E.story(s); if (!E.choose(s, 0).ok) E.choose(s, q.a.length - 1); m.v += .25; }
    const d = s.day; for (let g = 0; g < 144 && s.day === d; g++) {
      for (const v of E.stock(s)) if (v.st === 'inv') { const w = st.fix ? E.worthwhile(s, v.id).keys : ['clean']; if (w.length && !(v.cleaned && w.length === 1 && w[0] === 'clean') && E.prep(s, v.id, w).ok) { m.v += .2; continue; } if (E.busyBays(s) && !v.cleaned) continue; E.list(s, v.id, Math.round(E.estimate(s, v).mid * st.ask / 5000) * 5000); m.v += .2; }
      for (const v of E.stock(s)) if (v.st === 'listed' && s.day - v.listed > 3 && !s.cust.some(c => c.vid === v.id)) { E.list(s, v.id, Math.max($c(300), Math.round(v.ask * .95 / 5000) * 5000)); v.listed = s.day - 2; }
      const c = s.cust.find(c => c.st === 'wait' && c.offer > s.cars[c.vid].basis * (s.day - (s.cars[c.vid].listed || 0) > 3 ? .8 : 1.02));
      if (c) { m.v += .5; const n = s.stats.sold; E.greet(s, c.id); if (st.hag) { E.pitch(s, c.id); let p = s.cars[c.vid].ask, r, n = 0; do { r = E.counter(s, c.id, Math.max(c.offer, p), c.trade ? c.tmin : 0); p -= Math.round((p - c.offer) * .4 / 5000) * 5000; } while (r.state === 'counter' && ++n < st.hag && c.pat > 28); if (r.state === 'counter') E.accept(s, c.id); } else E.accept(s, c.id); E.putAside(s); if (n < 1 && s.stats.sold) first.v = m.v + (s.day - 1) * 5 + s.t / 144; continue; }
      E.advance(s, 5); }
    if (s.day === d) E.nextDay(s); m.v += 1;
    for (const g of [...s.goals, ...s.week.goals]) E.claim(s, g.key); for (const t of E.trophyReady(s)) E.claimTrophy(s, t.id); for (const o of s.orders.slice()) { const v = E.orderFits(s, o).find(v => E.score(v) >= o.min); if (v) E.deliver(s, o.id, v.id); }
    if (E.showOn(s) && E.stock(s)[0]) E.enterShow(s, E.stock(s).sort((a, b) => E.showScore(b) - E.showScore(a))[0].id);
    if (s.cash < $c(700) && !E.stock(s).length) { broke++; while (E.sideJob(s).ok); if (s.tier > 1 && s.cash < $c(400)) E.downsize(s); } if (s.cash < E.payroll(s) * 2 && s.staff.length) E.fire(s, s.staff[0].id);
    if (E.buyProperty(s).ok) reach[s.tier] = { d: s.day, m: m.v, sold: s.stats.sold }; const e = E.check(s); if (e.length) throw Error(e.join());
  } return { reach, s, broke, first: first.v, early: s.reports.slice(0, 1) };
}
const med = a => a.sort((x, y) => x - y)[a.length >> 1], N = +process.argv[2] || 40, D = +process.argv[3] || 220;
for (const [n, st] of Object.entries(styles)) { const rs = []; for (let i = 1; i <= N; i++) rs.push(run(i * 7919, st, D)); const f = rs.map(r => r.first).filter(Boolean);
  console.log(`\n${n}: first sale after about ${med(f).toFixed(1)} min, ran out of money at least once ${rs.filter(r => r.broke).length}/${N}, never left the driveway ${rs.filter(r => !r.reach[2]).length}/${N}`);
  for (let t = 2; t <= 6; t++) { const x = rs.filter(r => r.reach[t]); if (x.length) console.log(`  property ${t}: ${x.length}/${N}, day ${med(x.map(r => r.reach[t].d))}, about ${(med(x.map(r => r.reach[t].m)) / 60).toFixed(1)}h, ${med(x.map(r => r.reach[t].sold))} sold`); } }
{ const g = []; for (let i = 1; i <= 60; i++) { const s = run(i * 31, styles.average, 4).s; if (s.stats.sold) g.push(s.stats.gross / s.stats.sold / 100); } console.log(`\nprofit per car in the first four days: median $${Math.round(med(g))}`); }
