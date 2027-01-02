// Save server. Each player has one random code; the database only stores a hash of it, never the code itself.
// Cloudflare creates the database on the first deploy, and the table below is created on first use.
const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', MAX = 900_000;
const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
export const clean = c => String(c || '').toUpperCase().replace(/^CDE/, '').replace(/[^A-Z0-9]/g, '');
const makeCode = () => { const b = crypto.getRandomValues(new Uint8Array(16)); return 'CDE-' + [...b].map(x => ABC[x % 32]).join('').replace(/(.{4})(?!$)/g, '$1-'); };
const idOf = async c => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cde:' + c)))].map(x => x.toString(16).padStart(2, '0')).join('');
const TABLE = 'CREATE TABLE IF NOT EXISTS saves (id TEXT PRIMARY KEY, rev INTEGER NOT NULL, save TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL)';
const NOTES = 'CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL, info TEXT NOT NULL)';
async function db(env, f, table = TABLE) { try { return await f(env.DB); } catch (e) { if (!/no such table/i.test(String(e?.message))) throw e; await env.DB.prepare(table).run(); return f(env.DB); } }
const good = t => typeof t === 'string' && t.length > 20 && t.length <= MAX && /^[0-9a-z-]{1,16}\.\{/.test(t);

// Messages from players. They can be sent but never read back here: only the owner sees them, in the database. No address or player code is stored.
async function note(req, env) {
  if (!(req.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'Send JSON.' }, 415);
  if (env.NEW_LIMIT && !(await env.NEW_LIMIT.limit({ key: 'note:' + (req.headers.get('cf-connecting-ip') || 'local') })).success) return json({ error: 'That is a lot of messages. Try again in a minute.' }, 429);
  if (+req.headers.get('content-length') > 9000) return json({ error: 'That message is too long.' }, 413);
  let b; try { b = await req.json(); } catch { return json({ error: 'Send JSON.' }, 400); }
  const text = typeof b?.text === 'string' ? b.text.trim() : ''; if (text.length < 4 || text.length > 1000) return json({ error: 'Write between 4 and 1,000 characters.' }, 400);
  const x = await db(env, d => d.prepare('INSERT INTO feedback (at, kind, text, info) SELECT ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM feedback) < 20000').bind(Date.now(), ['bug', 'idea', 'other'].includes(b.kind) ? b.kind : 'other', text, String(b.info || '').slice(0, 120)).run(), NOTES);
  return x.meta.changes ? json({ ok: true }, 201) : json({ error: 'The mailbox is full right now.' }, 503);
}
async function api(req, env) {
  const path = new URL(req.url).pathname, m = req.method;
  if (path === '/api/health' && m === 'GET') return json({ ok: true, game: 'car-dealer-empire', version: env.VERSION?.id || 'dev' });
  if (path === '/api/feedback') return m === 'POST' ? note(req, env) : json({ error: 'Not allowed.' }, 405);
  if (path !== '/api/save') return json({ error: 'Not found.' }, 404);
  const ip = req.headers.get('cf-connecting-ip') || 'local';
  let body = {}; if (m === 'POST' || m === 'PUT') { // JSON only, so other websites cannot send saves through a player's browser
    if (!(req.headers.get('content-type') || '').startsWith('application/json')) return json({ error: 'Send JSON.' }, 415);
    if (+req.headers.get('content-length') > MAX * 2) return json({ error: 'That save is too big.' }, 413);
    try { body = await req.json(); } catch { return json({ error: 'Send JSON.' }, 400); } if (!good(body?.save)) return json({ error: 'That is not a save.' }, 400); }
  if (m === 'POST') { // first save: make a player code
    if (env.NEW_LIMIT && !(await env.NEW_LIMIT.limit({ key: ip })).success) return json({ error: 'Too many new games. Try again in a minute.' }, 429);
    const code = makeCode(), id = await idOf(clean(code)), t = Date.now(); await db(env, d => d.prepare('INSERT INTO saves (id, rev, save, created, updated) VALUES (?, 1, ?, ?, ?)').bind(id, body.save, t, t).run()); return json({ code, rev: 1 }, 201); }
  if (env.LIMIT && !(await env.LIMIT.limit({ key: ip })).success) return json({ error: 'Slow down a little.' }, 429);
  const code = clean((req.headers.get('authorization') || '').replace(/^Bearer /i, '')); if (code.length !== 16) return json({ error: 'That code does not look right.' }, 401);
  const id = await idOf(code), row = () => db(env, d => d.prepare('SELECT rev, save, updated FROM saves WHERE id = ?').bind(id).first());
  if (m === 'GET') { const have = +new URL(req.url).searchParams.get('have') || 0, r = await row(); return !r ? json({ error: 'No game uses that code.' }, 404) : r.rev === have ? json({ rev: r.rev, same: true }) : json(r); }
  if (m === 'PUT') { // only replaces the version this device last saw, so two devices cannot overwrite each other
    const base = Math.floor(+body.base) || 0, x = await db(env, d => d.prepare('UPDATE saves SET save = ?, rev = rev + 1, updated = ? WHERE id = ? AND rev = ?').bind(body.save, Date.now(), id, base).run());
    if (x.meta.changes) return json({ rev: base + 1 }); const r = await row(); return r ? json(r, 409) : json({ error: 'No game uses that code.' }, 404); }
  if (m === 'DELETE') { await db(env, d => d.prepare('DELETE FROM saves WHERE id = ?').bind(id).run()); return json({ ok: true }); }
  return json({ error: 'Not allowed.' }, 405);
}
// The iPhone app has the game inside it, so its requests come from another origin. Only that one is let in; other websites stay out.
const APPS = ['cde://game'], open = (req, r) => { const o = req.headers.get('origin'); if (APPS.includes(o)) { r.headers.set('access-control-allow-origin', o); r.headers.set('vary', 'Origin'); } return r; };
export default { async fetch(req, env) { if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
  if (req.method === 'OPTIONS' && APPS.includes(req.headers.get('origin'))) return open(req, new Response(null, { status: 204, headers: { 'access-control-allow-methods': 'GET, POST, PUT, DELETE', 'access-control-allow-headers': 'content-type, authorization', 'access-control-max-age': '86400' } }));
  try { return open(req, await api(req, env)); } catch (e) { console.error(e); return open(req, json({ error: 'The save server had a problem.' }, 500)); } } };
