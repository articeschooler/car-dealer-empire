// Simulated players: how fast does each style of play grow? Run with: npm run balance
import * as E from '../js/engine.js'; const { $c } = E;
const styles = { cautious: { edge: .85, ask: 1.0, cars: .6, scan: true, fix: true }, average: { edge: 1, ask: 1.06, cars: .85, scan: true, fix: true }, aggressive: { edge: 1.12, ask: 1.14, cars: 1, scan: false, fix: false }, careless: { edge: 1.45, ask: 1.3, cars: 1, scan: false, fix: false } };
function run(seed, st) {
  const s = E.newGame(seed), at = { 1: 0 }, mins = { v: 0 }; const reach = {}; let broke = 0;
  for (let day = 1; day <= 260 && s.tier < 6; day++) {
    // morning: buy
    for (const l of s.auction.lots) { if (E.space(s) < 1 || E.stock(s).length >= Math.ceil(E.cap(s) * st.cars) || E.stock(s).length > 24) break; if (l.st !== 'open') continue;
      if (E.nextBid(l) + $c(300) > s.cash * .92) continue; for (const p of ['int', 'eng', 'tire']) E.inspect(s, l.v.id, p); if (st.scan && s.cash > $c(1000)) E.inspect(s, l.v.id, 'scan'); mins.v += .7;
      const top = Math.min(E.ceiling(s, l.v) * st.edge, s.cash * .92 - $c(350)); let r; if (E.nextBid(l) > top) continue;
      while (E.nextBid(l) <= top) { r = E.bid(s, l.v.id); if (!r.ok || r.state === 'won') break; } if (r?.state === 'won') { E.sendTow(s, l.v.id); mins.v += .5; } else E.pass(s, l.v.id); }
    if (s.tier >= 2 && s.staff.length < Math.min(E.slots(s), 1 + s.tier * 2)) E.hire(s, ['sales', 'mech', 'detail', 'sales', 'photo', 'mech', 'sales', 'detail', 'sales', 'mech'][s.staff.length % 10]);
    if (!s.ad && s.cash > $c(3000)) E.advertise(s, s.tier > 2 ? 'social' : 'flyer');
    const d = s.day; while (s.day === d) {
      for (const v of E.stock(s)) if (v.st === 'inv') {
        if (!v.cleaned && E.startJob(s, v.id, 'clean', 'diy').ok) { E.finishJob(s, v.id); mins.v += .4; }
        if (st.fix) { for (const q of E.worthwhile(s, v.id).jobs) if (E.startJob(s, v.id, q.k, 'diy').ok) E.finishJob(s, v.id); mins.v += .6; }
        E.list(s, v.id, Math.round(E.estimate(s, v).mid * st.ask / 5000) * 5000); mins.v += .2; }
      for (const v of E.stock(s)) if (v.st === 'listed' && s.day - v.listed > 3) { const p = Math.round(v.ask * .985 / 5000) * 5000; E.list(s, v.id, Math.max($c(300), p)); v.listed = s.day - 2; }
      const c = s.cust.find(c => c.st === 'wait');
      if (c) { mins.v += .8; E.greet(s, c.id); E.pitch(s, c.id); let r, p = s.cars[c.vid].ask, n = 0; do { const f = p; r = E.counter(s, c.id, Math.max(c.offer, f), c.trade ? c.tmin : 0); p -= Math.round((p - c.offer) * .4 / 5000) * 5000; if (r.state === 'counter' && c.pat < 28) r = E.accept(s, c.id); } while (r.state === 'counter' && n++ < 8); if (!r.ok) E.decline(s, c.id); continue; }
      E.skipTo(s); mins.v += .15; }
    for (const g of [...s.goals, ...s.week.goals]) E.claim(s, g.key); for (const t of E.trophyReady(s)) E.claimTrophy(s, t.id); for (const o of s.orders.slice()) { const v = E.orderFits(s, o).find(v => E.score(v) >= o.min); if (v) E.deliver(s, o.id, v.id); } if (E.showOn(s) && E.stock(s)[0]) E.enterShow(s, E.stock(s).sort((a, b) => E.showScore(b) - E.showScore(a))[0].id);
    if (s.cash < $c(700) && !E.stock(s).length) { broke++; while (E.sideJob(s).ok); }
    if (E.buyProperty(s).ok) reach[s.tier] = { d: s.day, m: mins.v, sold: s.stats.sold };
    const e = E.check(s); if (e.length) throw Error(e.join());
  }
  return { reach, rank: E.rank(s), sold: s.stats.sold, gross: s.stats.gross, broke, s };
}
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const [n, st] of Object.entries(styles)) { const N = +process.argv[2] || 100, rs = []; for (let i = 1; i <= N; i++) rs.push(run(i * 7919, st));
  console.log(`\n${n}: profit per car median ${E.usd(med(rs.map(r => r.gross / Math.max(1, r.sold))))}, runs that ever went broke ${rs.filter(r => r.broke).length}/${N}`);
  console.log(`  final rank level median ${med(rs.map(r => r.rank.l))}`);
  for (let t = 2; t <= 6; t++) { const x = rs.filter(r => r.reach[t]); if (x.length) console.log(`  tier ${t}: reached by ${x.length}/${N}, median day ${med(x.map(r => r.reach[t].d))}, about ${(med(x.map(r => r.reach[t].m)) / 60).toFixed(1)}h hands-on, cars sold ${med(x.map(r => r.reach[t].sold))}`); } }
