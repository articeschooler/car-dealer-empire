// Sale celebrations, drawn over the whole screen so the sold page never hides them. Purely for show.
const TAU = Math.PI * 2, HUE = ['#ff5a4e', '#ffc83d', '#3a9fe8', '#35b877', '#b58cf0', '#ff8fc0'], R = (a, b) => a + Math.random() * (b - a);
let run = 0;
const bill = (x, k) => { x.fillStyle = '#2f9e63'; x.beginPath(); x.roundRect(-17 * k, -9 * k, 34 * k, 18 * k, 3 * k); x.fill(); x.strokeStyle = '#c9f2d8'; x.lineWidth = 1.6 * k; x.strokeRect(-14 * k, -6 * k, 28 * k, 12 * k); x.fillStyle = '#c9f2d8'; x.beginPath(); x.arc(0, 0, 4 * k, 0, TAU); x.fill(); };
const balloon = (x, c, k, t = 0) => { x.strokeStyle = 'rgba(120,130,160,.7)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, 26 * k); x.quadraticCurveTo(Math.sin(t) * 9 * k, 46 * k, 0, 70 * k); x.stroke(); x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, 20 * k, 25 * k, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-5 * k, 30 * k); x.lineTo(5 * k, 30 * k); x.lineTo(0, 23 * k); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(-7 * k, -9 * k, 4 * k, 7 * k, .5, 0, TAU); x.fill(); };
const boom = (x, c, r, a, n = 18) => { x.globalAlpha = a; const c2 = HUE[(HUE.indexOf(c) + 2) % 6]; x.lineCap = 'round'; for (const [k, w, m] of [[1, 5, c], [.66, 4.4, c2], [.34, 3.8, c]]) for (let i = 0; i < n * (k < .5 ? .5 : 1); i++) { const t = (i + (k === .66 ? .5 : 0)) / (n * (k < .5 ? .5 : 1)) * TAU, C = Math.cos(t), S = Math.sin(t); x.strokeStyle = m; x.lineWidth = w * Math.min(1.3, r / 60); x.beginPath(); x.moveTo(C * r * k * .74, S * r * k * .74); x.lineTo(C * r * k * .94, S * r * k * .94); x.stroke(); x.fillStyle = m; x.beginPath(); x.arc(C * r * k * 1.04, S * r * k * 1.04, w * .62 * Math.min(1.4, r / 55), 0, TAU); x.fill(); } x.globalAlpha = 1; };
export function party(kind, host = document.querySelector('#app')) {
  const me = ++run; document.querySelector('#party')?.remove(); const c = document.createElement('canvas'), w = host.clientWidth, h = host.clientHeight, d = Math.min(2, devicePixelRatio || 1); c.id = 'party'; c.width = w * d; c.height = h * d; c.setAttribute('aria-hidden', 'true'); host.append(c); const x = c.getContext('2d'), P = [];
  if (kind === 'balloons') for (let i = 0; i < 18; i++) P.push({ x: R(.05, .95) * w, y: h + R(40, 420), v: R(170, 270), c: HUE[i % 6], k: R(.8, 1.35), s: R(0, 6) });
  else if (kind === 'money') for (let i = 0; i < 46; i++) P.push({ x: R(0, 1) * w, y: -R(20, h * .9), v: R(190, 330), k: R(.9, 1.5), s: R(0, 6), r: R(1, 3) });
  else if (kind === 'fireworks') for (let i = 0; i < 9; i++) P.push({ x: R(.14, .86) * w, y: R(.1, .5) * h, t: i * .3, c: HUE[i % 6], r: R(.2, .34) * w });
  else for (let i = 0; i < 130; i++) { const s = i % 2 ? 1 : -1; P.push({ x: s < 0 ? -8 : w + 8, y: h * .55, u: -s * R(90, 460) * w / 400, v: -R(320, 880), c: HUE[i % 6], r: R(0, 6), q: R(-9, 9), k: R(6, 11) }); }
  let t0 = 0, last = 0; const end = kind === 'fireworks' ? 3.6 : kind === 'balloons' ? 5.2 : 3.8;
  const f = now => { if (me !== run || !c.isConnected) return c.remove(); t0 ||= last = now; const t = (now - t0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now; if (t > end) return c.remove(); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); const out = Math.min(1, (end - t) * 2);
    for (const p of P) { x.save();
      if (kind === 'balloons') { p.y -= p.v * dt; x.translate(p.x + Math.sin(t * 1.6 + p.s) * 12, p.y); balloon(x, p.c, p.k, t * 3 + p.s); }
      else if (kind === 'money') { p.y += p.v * dt; x.globalAlpha = out; x.translate(p.x + Math.sin(t * 2 + p.s) * 26, p.y); x.rotate(Math.sin(t * p.r + p.s) * .9); x.scale(1, Math.cos(t * p.r * 1.7 + p.s)); bill(x, p.k); }
      else if (kind === 'fireworks') { const q = t - p.t; if (q > 0 && q < 1.25) { x.translate(p.x, p.y + q * q * 26); if (q < .22) { x.fillStyle = p.c; x.beginPath(); x.arc(0, (.22 - q) * h * 1.6, 4.5, 0, TAU); x.fill(); } else boom(x, p.c, p.r * (1 - (1 - Math.min(1, (q - .22) / .7)) ** 3), Math.min(1, (1.25 - q) * 2.2), 20); } }
      else { p.v += 1050 * dt; p.v = Math.min(p.v, 260); p.u *= 1 - 1.2 * dt; p.x += p.u * dt; p.y += p.v * dt; p.r += p.q * dt; x.globalAlpha = out; x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 1.7)); x.fillStyle = p.c; x.fillRect(-p.k / 2, -p.k * .32, p.k, p.k * .64); }
      x.restore(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
}
const pics = {}; export function partyPic(kind) { // a small still for the shop
  if (pics[kind]) return pics[kind]; const c = document.createElement('canvas'); c.width = c.height = 200; const x = c.getContext('2d'), at = (a, b, f, r = 0) => { x.save(); x.translate(a, b); x.rotate(r); f(); x.restore(); };
  if (kind === 'balloons') [[70, 78, '#3a9fe8', 1.35], [134, 88, '#ffc83d', 1.3], [100, 60, '#ff5a4e', 1.6]].forEach(([a, b, k, z]) => at(a, b, () => balloon(x, k, z)));
  else if (kind === 'money') [[60, 60, -.4], [138, 78, .35], [92, 122, .1], [150, 146, -.3], [48, 150, .5]].forEach(([a, b, r]) => at(a, b, () => bill(x, 1.75), r));
  else if (kind === 'fireworks') { at(82, 84, () => boom(x, '#ff5a4e', 66, 1, 16)); at(142, 132, () => boom(x, '#3a9fe8', 46, 1, 14)); }
  else { let q = 3; const n = () => (q = q * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) at(18 + n() * 164, 18 + n() * 164, () => { x.fillStyle = HUE[i % 6]; x.fillRect(-8, -5, 16, 10); }, n() * 6); }
  return pics[kind] = c.toDataURL();
}
