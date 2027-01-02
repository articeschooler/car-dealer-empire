(saved, version) => {
  // Connects the game to the phone. Runs before any game file.
  const ask = (k, x) => webkit.messageHandlers.cde.postMessage({ k, ...x }), tell = (k, x) => { ask(k, x).catch(() => { }); };
  window.cdeNative = { os: 'ios', version, site: 'https://car-dealer-empire.articeschooler.workers.dev' };
  const P = Storage.prototype, put = P.setItem, del = P.removeItem;
  try { const s = JSON.parse(saved); for (const k in s) if (localStorage.getItem(k) === null) put.call(localStorage, k, s[k]); } catch { }
  P.setItem = function (k, v) { if (this === localStorage && String(k).startsWith('cde.')) tell('keep', { key: String(k), value: String(v) }); put.call(this, k, v); };
  P.removeItem = function (k) { if (this === localStorage && String(k).startsWith('cde.')) tell('keep', { key: String(k) }); del.call(this, k); };
  const give = (o, k, v) => { try { Object.defineProperty(o, k, { value: v, configurable: true }); } catch { } };
  give(navigator, 'vibrate', n => { const t = Array.isArray(n) ? n.reduce((a, b) => a + b, 0) : n; if (t > 0) tell('buzz', { strong: t > 60 }); return true; });
  give(navigator, 'clipboard', { writeText: text => ask('copy', { text: String(text) }) });
  give(navigator, 'canShare', () => true);
  give(navigator, 'share', async ({ text = '', files = [] } = {}) => {
    let image; if (files[0]) { const b = new Uint8Array(await files[0].arrayBuffer()); let t = ''; for (let i = 0; i < b.length; i += 32768) t += String.fromCharCode(...b.subarray(i, i + 32768)); image = btoa(t); }
    await ask('share', { text, ...(image && { image }) });
  });
  // the clock and battery at the top follow the game's own light or dark setting
  const dark = () => tell('dark', { on: document.documentElement.classList.contains('dark') }); dark();
  new MutationObserver(dark).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
