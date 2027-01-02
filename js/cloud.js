// Talks to the save server. If there is no server (a preview, or offline), the game simply keeps saving on the device.
const SITE = globalThis.cdeNative?.site || ''; // the phone app has the game inside it, so it needs the full address
const KEY = 'cde.cloud', store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }, set(x) { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch { } } };
export const cloud = { on: false, checked: false, busy: false, version: null, err: '', ...{ code: null, rev: 0, clean: false, at: 0, off: false }, ...store.get() };
const keep = () => store.set({ code: cloud.code, rev: cloud.rev, clean: cloud.clean, at: cloud.at, off: cloud.off });
export const isCode = t => /^(CDE)?[2-9A-HJ-NP-Z]{16}$/.test(String(t).toUpperCase().replace(/[\s-]/g, ''));
async function call(method, body, { code = cloud.code, q = '', last } = {}) {
  const b = body && JSON.stringify(body), c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
  try { const r = await fetch(SITE + '/api/save' + q, { method, body: b, signal: c.signal, keepalive: !!last && (b?.length || 0) < 60000, headers: { ...(b && { 'content-type': 'application/json' }), ...(code && { authorization: 'Bearer ' + code }) } }); return { status: r.status, ...await r.json() }; } catch { return { status: 0, error: 'No connection.' }; } finally { clearTimeout(t); }
}
export async function health() { try { const r = await fetch(SITE + '/api/health', { cache: 'no-store' }), x = await r.json(); return x.game === 'car-dealer-empire' ? x.version : null; } catch { return null; } }
export const changed = () => { if (cloud.clean) { cloud.clean = false; keep(); } edits++; }; let edits = 0;
export const adopt = r => { cloud.rev = r.rev; cloud.clean = true; cloud.at = Date.now(); cloud.err = ''; keep(); };
export const forget = () => { Object.assign(cloud, { code: null, rev: 0, clean: false, at: 0 }); keep(); };
// Is there a newer game on the server? Returns it, or null.
export async function pull() { if (!cloud.on) return null; if (!cloud.code) { cloud.checked = true; return null; } const code = cloud.code, r = await call('GET', null, { q: '?have=' + cloud.rev }); if (code !== cloud.code) return null; if (r.status === 404) forget(); if (r.status === 200 || r.status === 404) { cloud.checked = true; cloud.err = ''; } else cloud.err = r.error; return r.status === 200 && !r.same ? r : null; }
// Send the current game. Returns { conflict } when another device saved first, { created } for a brand new code.
export async function push(text, last) {
  if (!cloud.on || cloud.off || !cloud.checked || cloud.busy || cloud.clean) return {}; cloud.busy = true; const e = edits, code = cloud.code;
  try { const r = await call(code ? 'PUT' : 'POST', { save: text, base: cloud.rev }, { last }); if (code !== cloud.code) return {}; if (r.status === 409) return { conflict: r }; if (r.status === 404 && code) { forget(); return {}; } if (r.status !== 200 && r.status !== 201) { cloud.err = r.error || 'No connection.'; return {}; }
    if (r.code) cloud.code = r.code; adopt(r); if (e !== edits) { cloud.clean = false; keep(); } return { created: r.code }; } finally { cloud.busy = false; }
}
// Look up another player code without switching to it yet.
export const lookup = code => call('GET', null, { code });
export const use = (code, r) => { const c = code.toUpperCase().replace(/[\s-]/g, '').replace(/^CDE(?=.{16}$)/, ''); cloud.code = 'CDE-' + c.match(/.{4}/g).join('-'); cloud.off = false; adopt(r); };
// Erase the online copy for good. Saving online stays off until the player turns it back on.
export async function erase() { if (cloud.busy) return { ok: false, error: 'Still saving. Try again in a moment.' }; const code = cloud.code; if (code) { cloud.busy = true; try { const r = await call('DELETE'); if (r.status !== 200) return { ok: false, error: r.error || 'No connection.' }; } finally { cloud.busy = false; } } forget(); cloud.off = true; keep(); return { ok: true }; }
export const enable = () => { cloud.off = false; cloud.clean = false; cloud.checked = true; keep(); };

// A short message to the maker of the game. Nothing that says who sent it goes along.
export async function feedback(x) { try { const r = await fetch(SITE + '/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x), signal: AbortSignal.timeout?.(12000) }), q = await r.json(); return r.status === 201 ? { ok: true } : { ok: false, error: q.error }; } catch { return { ok: false, error: 'No connection. Your message is still here.' }; } }
