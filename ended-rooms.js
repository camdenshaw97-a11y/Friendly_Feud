'use strict';
/*
 * Ending a room from the Game Night hub. The same file is in every game.
 *
 * Old games get left open on a TV or a phone and stay in the way, so the hub (friendgamenight.onrender.com)
 * has a "Manage running games" panel. With the admin PIN it can ask this server two things:
 *
 *   POST /admin/rooms  {"pin":"..."}                     every room in memory, quiet ones too
 *   POST /admin/end    {"pin":"...","codes":["ABCD"]}    end those rooms, or {"all":true} for every one
 *
 * The panel can also watch a room: it opens /tv?watch=ABCD in a frame, and ended.js makes that page join
 * as a watcher ({"gnSpy":true}). A watcher sees what the TV sees. Nothing it sends reaches the game, and
 * it doesn't count as a TV, so phones don't change what they show and a forgotten room still looks idle.
 *
 * Answers are {"ok":true, ...} or {"ok":false,"why":"pin" | "wait" | "unset" | "bad"}.
 * The PIN is the same one the game's own admin panel uses: the ADMIN_PIN environment variable, never
 * written into the code. With no ADMIN_PIN set nothing can be listed or ended.
 *
 * Deleting a room is not enough to end it. TVs and phones keep a sealed backup and put the room back
 * when the server has lost it (that is what carries a game over a restart). So an ended code is
 * remembered here, every screen in the room is told, and a screen that comes back later with that code
 * is told too instead of bringing the room back. ended.js is the page's half: it forgets the room and
 * shows /ended, a still page that leaves the server free to go to sleep.
 */
const crypto = require('crypto');

const HUB = 'https://friendgamenight.onrender.com';
const PIN_HASH = process.env.ADMIN_PIN && String(process.env.ADMIN_PIN).trim()
  ? crypto.createHash('sha256').update(String(process.env.ADMIN_PIN).trim()).digest() : null;
const TRY_WINDOW_MS = 10 * 60 * 1000, TRIES_EACH = 8, TRIES_ALL = 30;  // wrong PINs allowed per address, and in total
const KEEP_MS = 12 * 60 * 60 * 1000, KEEP_MAX = 150;                    // how long an ended code is remembered
const BODY_MAX = 4096;
const Timeout = (() => { const t = setTimeout(() => {}, 0); clearTimeout(t); return t.constructor; })();

const ended = new Map();   // code -> when it was ended
const wrong = [];          // { at, ip }: recent wrong PINs

const spies = new WeakSet();   // connections that only watch
let known = null;              // the game's rooms, once anything has been asked over http

const upper = c => (typeof c === 'string' ? c.trim().toUpperCase() : '');
function has(code) {
  const c = upper(code), at = ended.get(c);
  if (at && Date.now() - at > KEEP_MS) { ended.delete(c); return false; }
  return !!at;
}

// First look at every message from a screen: is it asking for a room that was ended?
// True means it has been answered and the game should ignore it.
function refuse(ws, m) {
  if (!m || typeof m !== 'object') return false;
  const code = has(m.code) ? upper(m.code) : has(m.watch) ? upper(m.watch) : '';
  if (code) { tell(ws, code); return true; }
  if (m.gnSpy === true && (m.t === 'tv' || m.t === 'watch') && upper(m.watch)) {
    if (!spies.has(ws)) { spies.add(ws); ws.prependOnceListener('close', () => leaveIdle(upper(m.watch))); }
    leaveIdle(upper(m.watch));
    return false;                                  // the game shows it the room, like any second TV
  }
  return spies.has(ws) && m.t !== 'ping';          // a watcher can't do anything else
}
// A watcher coming or going isn't someone playing: put back when the room was last used.
function leaveIdle(code) {
  const room = known && known.get(code), at = room && room.touched;
  if (at) setImmediate(() => { room.touched = at; });
}
// How many real TVs are showing this room.
function screens(set) {
  let n = 0;
  for (const ws of set) if (!spies.has(ws)) n++;
  return n;
}

function tell(ws, code) {
  try { if (ws.readyState === 1) ws.send(JSON.stringify({ t: 'gnEnded', code })); } catch (e) { /* gone */ }
  ws.room = null; ws.pid = null;
  setTimeout(() => { try { ws.close(4000, 'ended'); } catch (e) { /* gone */ } }, 400).unref();
  setTimeout(() => { try { ws.terminate(); } catch (e) { /* gone */ } }, 3000).unref();
}

// Stops every timer a room is holding, wherever in the room it is kept.
function stopTimers(room) {
  const seen = new Set(), todo = [room];
  for (let n = 0; n < todo.length && n < 20000; n++) {   // nearest first: timers are never deep
    const o = todo[n];
    if (!o || typeof o !== 'object' || seen.has(o)) continue;
    seen.add(o);
    if (o instanceof Timeout) { clearTimeout(o); continue; }
    if (o instanceof Map || o instanceof Set || Array.isArray(o)) { for (const v of o.values()) todo.push(v); continue; }
    const proto = Object.getPrototypeOf(o);
    if (proto === Object.prototype || proto === null) for (const k of Object.keys(o)) todo.push(o[k]);
  }
}

function end(rooms, wss, code) {
  const room = rooms.get(code);
  if (!room) return false;
  ended.delete(code); ended.set(code, Date.now());
  while (ended.size > KEEP_MAX) ended.delete(ended.keys().next().value);
  rooms.delete(code);
  for (const ws of wss.clients) if (ws.room === code || ws.room === room) tell(ws, code);
  stopTimers(room);
  // A step that was already under way (a bot's turn, say) may set one more timer: catch those too.
  for (const ms of [1500, 6000, 20000]) setTimeout(() => stopTimers(room), ms).unref();
  console.log('ended room ' + code + ' from the hub');
  return true;
}

function describe(code, room) {
  const names = [], who = [];
  let here = 0, bots = 0, screens = 0;
  const players = room.players instanceof Map ? room.players.values() : Array.isArray(room.players) ? room.players : [];
  for (const p of players) {
    if (!p) continue;
    if (p.bot) { bots++; continue; }
    if (p.connected) here++;
    if (p.name) { names.push(String(p.name).slice(0, 24)); who.push({ n: names[names.length - 1], on: !!p.connected }); }
  }
  const tvs = room.tvs || room.displays;
  if (tvs) for (const ws of tvs) if (ws && ws.readyState === 1 && !spies.has(ws)) screens++;
  return {
    code, names: names.slice(0, 12), who: who.sort((a, b) => b.on - a.on).slice(0, 24), players: names.length, here, bots, screens,
    started: room.game !== undefined ? !!room.game : !!room.phase && room.phase !== 'setup' && room.phase !== 'lobby',
    idle: Math.max(0, Math.round((Date.now() - (room.touched || Date.now())) / 60000))
  };
}

function checkPin(req, pin) {
  if (!PIN_HASH) return 'unset';
  const now = Date.now();
  while (wrong.length && now - wrong[0].at > TRY_WINDOW_MS) wrong.shift();
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || '';
  if (wrong.length >= TRIES_ALL || wrong.filter(w => w.ip === ip).length >= TRIES_EACH) return 'wait';
  const given = crypto.createHash('sha256').update(String(pin == null ? '' : pin).trim()).digest();
  if (crypto.timingSafeEqual(given, PIN_HASH)) return '';
  wrong.push({ at: now, ip });
  return 'pin';
}

// Answers /admin/rooms, /admin/end and /ended. False means the address is not one of ours.
function http(req, res, path, rooms, wss) {
  known = rooms;
  if (path === '/ended') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
    res.end(PAGE);
    return true;
  }
  if (path !== '/admin/rooms' && path !== '/admin/end') return false;
  const head = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin' };
  if (req.headers.origin === HUB) head['access-control-allow-origin'] = HUB;
  const answer = (status, body) => { if (!res.headersSent) { res.writeHead(status, head); res.end(JSON.stringify(body)); } };
  if (req.method !== 'POST') { answer(405, { ok: false, why: 'bad' }); return true; }
  let text = '';
  req.setEncoding('utf8');
  req.on('data', d => {
    if (text.length > BODY_MAX) return;
    text += d;
    if (text.length > BODY_MAX) { answer(413, { ok: false, why: 'bad' }); req.destroy(); }
  });
  req.on('error', () => {});
  req.on('end', () => {
    let m = null;
    try { m = JSON.parse(text); } catch (e) { /* not ours */ }
    if (!m || typeof m !== 'object') return answer(400, { ok: false, why: 'bad' });
    const why = checkPin(req, m.pin);
    if (why) return answer(200, { ok: false, why });
    const gone = [];
    if (path === '/admin/end') {
      const codes = m.all === true ? [...rooms.keys()] : Array.isArray(m.codes) ? m.codes.slice(0, 500).map(upper) : [];
      for (const code of codes) if (end(rooms, wss, code)) gone.push(code);
    }
    const list = [...rooms].map(([code, room]) => describe(code, room)).sort((a, b) => a.idle - b.idle);
    answer(200, { ok: true, watch: true, ended: gone, rooms: list });
  });
  return true;
}

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>This game was ended</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; min-height: 100dvh; display: grid; place-items: center; padding: 1.5rem; text-align: center;
    background: radial-gradient(90% 70% at 50% 0, #1b2c9e, #070b24 75%) #070b24; color: #f5f2ea;
    font: 500 clamp(1.05rem, .8rem + 1vw, 1.9rem)/1.45 system-ui, -apple-system, 'Segoe UI', sans-serif; }
  main { max-width: 26em; }
  h1 { margin: 0 0 .5em; font-size: 2.1em; line-height: 1.1; text-wrap: balance; }
  p { margin: 0 0 1.6em; color: #c9d0f2; }
  a { display: block; max-width: 17em; margin: 0 auto .7em; padding: .75em 1.2em; border-radius: 14px; font-weight: 800; text-decoration: none; }
  a:first-of-type { background: #f7c948; color: #2b1d00; }
  a:last-of-type { color: #f5f2ea; border: 2px solid #2b3784; }
  a:focus-visible { outline: 3px solid #fff; outline-offset: 3px; }
</style>
</head>
<body>
<main>
  <h1>This game was ended</h1>
  <p>It was shut down from Game Night to make room for a new one.</p>
  <a id="new" href="/">Start a new game</a>
  <a href="${HUB}/">Back to Game Night</a>
</main>
<script>
  if (/[?&]tv=1/.test(location.search)) document.getElementById('new').href = '/tv';
</script>
</body>
</html>
`;

module.exports = { http, refuse, has, screens };
