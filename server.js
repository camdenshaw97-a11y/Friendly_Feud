'use strict';
/*
 * Feud party game server.
 * One process holds every room in memory. The TV page creates a room, phones
 * join it with a 4-letter code, and the server is the single source of truth:
 * every change is pushed to every screen as a fresh snapshot.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const { WebSocketServer } = require('ws');
const Ended = require('./ended-rooms.js');   // ending a room from the Game Night hub
const QRCode = require('qrcode');
const BANK = require('./questions');
const Profiles = require('./profiles');
const adminControls = require('./admin');

const PORT = process.env.PORT || 3000;
// The pages normally live in a "public" folder. If they were uploaded loose,
// next to this file, serve them from here instead, but only the page files,
// so the questions and server code are never handed to a browser.
const PUB_DIR = path.join(__dirname, 'public');
const FLAT = !fs.existsSync(path.join(PUB_DIR, 'index.html'));
const PUB = FLAT ? __dirname : PUB_DIR;
// lobby.mp3 and fanfare.mp3 are optional: add them and the TV plays them in place of the built-in music.
const PAGE_FILES = new Set(['index.html', 'tv.html', 'common.js', 'ended.js', 'guide.js', 'phones.js', 'party.js', 'editor.js', 'style.css', 'anton.woff2', 'outfit.woff2', 'lobby.mp3', 'fanfare.mp3']);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.json': 'application/json', '.mp3': 'audio/mpeg'
};

// The walkthrough videos each have a page of their own. Nothing in the game links to them, and
// their files (promo.html and the promo-named videos and pictures) are only ever served under
// these addresses. Both pages share promo.html; the words below are dropped into it.
const PROMOS = {
  '/video-ph672bhw2q': { video: 'promo.mp4', poster: 'promo.jpg', title: 'Friend Feud: Christmas game night?', head: 'CHRISTMAS GAME NIGHT?' },
  '/video-9zrbgjx22p': { video: 'promo-anytime.mp4', poster: 'promo-anytime.jpg', title: 'Friend Feud: game night, anyone?', head: 'GAME NIGHT, ANYONE?' }
};

// A fingerprint of the pages as they are right now. Every page is told which build it is, and can
// ask for the current one, so a screen left open across an update reloads itself.
const BUILD = (() => {
  const h = crypto.createHash('sha1');
  for (const f of ['index.html', 'tv.html', 'common.js', 'ended.js', 'guide.js', 'phones.js', 'party.js', 'editor.js', 'style.css']) {
    try { h.update(fs.readFileSync(path.join(PUB, f))); } catch (e) { /* missing file: nothing to add */ }
  }
  return h.digest('hex').slice(0, 12);
})();

const FM_TARGET = 200;
const FM_MORE_MS = 5000;               // what one tap of "+5 seconds" adds
const FM_MAX_MS = 60000;               // the clock never holds more than this
const FM_SECONDS = [20, 25];
const MAX_PLAYERS = 40;
const MAX_ROUNDS = 15;
const ROOM_IDLE_MS = 6 * 60 * 60 * 1000;

// Surviving a restart. Everything about a game lives in this process's memory, so a restart would
// normally end the game. Instead the scoreboard keeps a sealed copy of its room, and hands it back
// if it ever reconnects to a server that has forgotten it (see packRoom and restoreRoom).
const BOOT = Date.now();
const RESTORE_WINDOW_MS = Number(process.env.RESTORE_WINDOW_MS) || 10 * 60 * 1000;   // after starting up, how long phones are told to hang on for the scoreboard
const RESTORE_GRACE_MS = 5000;             // extra time on a running Fast Money clock, while everyone reconnects
const SEAT_HOLD_MS = Number(process.env.SEAT_HOLD_MS) || 30000;                // after a restore, how long a seat is kept for the phone that holds its pass
const STRAGGLER_MS = Number(process.env.STRAGGLER_MS) || 3 * 60 * 1000;        // after a restore, when lobby players who never came back are forgotten
const BACKUP_V = 1;                        // raise this if the shape of a saved room ever changes
const BACKUP_DELAY_MS = 200;               // a burst of changes makes one backup, not many
const BACKUP_MAX = 380 * 1024;             // the sealed copy has to fit in one message back to us
// The copy is locked with a key only this server has, so the scoreboard can hold it without being
// able to read the answers, and nobody can hand us a room we didn't make. The key has to be the
// same after a restart: on Render that is the service's own id; elsewhere, a small file kept
// beside this one (or set BACKUP_KEY yourself).
const BACKUP_KEY = (() => {
  let seed = process.env.BACKUP_KEY || process.env.RENDER_SERVICE_ID;
  if (!seed) {
    const file = path.join(__dirname, '.backup-key');
    try { seed = fs.readFileSync(file, 'utf8').trim(); } catch (e) { /* first run */ }
    if (!seed) {
      seed = crypto.randomBytes(32).toString('hex');
      try { fs.writeFileSync(file, seed + '\n', { mode: 0o600 }); } catch (e) { /* read-only disk: backups last until the next restart */ }
    }
  }
  return crypto.createHash('sha256').update('friend-feud room backup|' + seed).digest();
})();
const KEY_ASK_MS = 20000;              // how long "press the key you want" waits before giving up

const rooms = new Map();

/* ------------------------------------------------------------------ http */

const server = http.createServer((req, res) => {
  let u;
  try { u = new URL(req.url, 'http://localhost'); } catch (e) { res.writeHead(400); return res.end(); }
  let p = decodeURIComponent(u.pathname);
  if (p === '/health') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
  if (p === '/rooms') return listRooms(req, res);
  if (Ended.http(req, res, p, rooms, wss)) return;
  if (p === '/version') { res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store' }); return res.end(BUILD); }
  if (p === '/uptime') {              // when this server last started: handy for telling whether it restarted
    res.writeHead(200, { 'content-type': 'text/plain', 'cache-control': 'no-store' });
    return res.end('started ' + new Date(BOOT).toISOString() + ' · up ' + Math.round((Date.now() - BOOT) / 1000) + 's');
  }
  if (p === '/qr.svg') {
    const text = (u.searchParams.get('u') || '').slice(0, 300);
    return QRCode.toString(text || ' ', { type: 'svg', margin: 1, errorCorrectionLevel: 'L' }, (err, svg) => {
      if (err) { res.writeHead(500); return res.end(); }
      res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'public, max-age=3600' });
      res.end(svg);
    });
  }
  const promo = Object.keys(PROMOS).find(base => p === base || p.startsWith(base + '/'));
  if (promo) return sendPromo(req, res, promo, p.slice(promo.length).replace(/\/$/, ''));
  if (/^\/promo[.-]/.test(p)) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
  if (p === '/') p = '/index.html';
  if (p === '/tv') p = '/tv.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB + path.sep)) { res.writeHead(403); return res.end(); }
  if (FLAT && !PAGE_FILES.has(path.relative(PUB, file))) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'content-type': 'text/plain' }); return res.end('Not found'); }
    const ext = path.extname(file);
    if (ext === '.html') data = Buffer.from(String(data).replace('<html lang="en">', '<html lang="en" data-build="' + BUILD + '">'));
    res.writeHead(200, {
      'content-type': MIME[ext] || 'application/octet-stream',
      'cache-control': ext === '.woff2' ? 'public, max-age=604800' : ext === '.mp3' ? 'public, max-age=3600' : 'no-cache'
    });
    res.end(data);
  });
});

// The video page and its two files. The video is sent in whatever pieces the browser asks for
// ("Range" requests): iPhones will not play a video from a server that can't do that.
function sendPromo(req, res, base, sub) {
  const P = PROMOS[base];
  const entry = { '': ['promo.html', 'text/html; charset=utf-8'], '/video.mp4': [P.video, 'video/mp4'], '/poster.jpg': [P.poster, 'image/jpeg'] }[sub];
  const gone = () => { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('Not found'); };
  if (!entry || (req.method !== 'GET' && req.method !== 'HEAD')) return gone();
  const file = path.join(PUB, entry[0]), type = entry[1];
  const head = { 'content-type': type, 'x-robots-tag': 'noindex, nofollow' };
  if (sub === '') {
    return fs.readFile(file, 'utf8', (err, html) => {
      if (err) return gone();
      // link previews (texts, email) need full addresses for the picture and the video
      const host = /^[a-z0-9.:-]+$/i.test(req.headers.host || '') ? req.headers.host : 'localhost';
      const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim() === 'https' ? 'https' : 'http';
      const body = Buffer.from(html.split('{{HERE}}').join(proto + '://' + host + base).split('{{PATH}}').join(base).split('{{TITLE}}').join(P.title).split('{{HEAD}}').join(P.head));
      res.writeHead(200, Object.assign(head, { 'cache-control': 'no-cache', 'content-length': body.length }));
      res.end(req.method === 'HEAD' ? undefined : body);
    });
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return gone();
    let start = 0, end = st.size - 1, code = 200;
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      if (m[1] === '') start = Math.max(0, st.size - Number(m[2]));          // "the last N bytes"
      else { start = Number(m[1]); if (m[2]) end = Math.min(end, Number(m[2])); }
      if (start > end || start >= st.size) { res.writeHead(416, { 'content-range': 'bytes */' + st.size }); return res.end(); }
      code = 206;
      head['content-range'] = 'bytes ' + start + '-' + end + '/' + st.size;
    }
    res.writeHead(code, Object.assign(head, { 'content-length': end - start + 1, 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=86400' }));
    if (req.method === 'HEAD') return res.end();
    const stream = fs.createReadStream(file, { start, end });
    stream.on('error', () => res.destroy());
    res.on('close', () => stream.destroy());                                 // viewer left or skipped ahead
    stream.pipe(res);
  });
}

/* --------------------------------------------------------------- helpers */

const rid = (n = 12) => crypto.randomBytes(n).toString('base64url');

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Every room code starts with this game's own letter, so the Game Night hub can tell from a code
// alone which game it belongs to (and wake only that one). The other three letters are random.
const CODE_LETTER = 'F';
function makeCode() {
  const letters = 'BCDFGHJKLMNPQRSTVWXZ'; // no vowels: no accidental words
  for (;;) {
    let c = CODE_LETTER;
    for (let i = 1; i < 4; i++) c += letters[crypto.randomInt(letters.length)];
    if (!rooms.has(c) && !Ended.has(c)) return c;
  }
}

// GET /rooms: the rooms open right now, for the hub's "Join a game" button. Only the codes, how
// many people are in and whether the game has started. No names, nothing else.
const HUB = 'https://friendgamenight.onrender.com';
const LIST_IDLE_MS = 45 * 60 * 1000;
function listRooms(req, res) {
  const now = Date.now(), list = [];
  for (const [code, room] of rooms) {
    if (now - (room.touched || 0) > LIST_IDLE_MS) continue;
    // Count only phones connected right now, and leave off a room nobody has open (no phone, no TV),
    // so the hub never offers a game everyone has walked away from.
    let players = 0;
    if (room.players && typeof room.players.values === 'function') for (const pl of room.players.values()) if (pl && !pl.bot && pl.connected) players++;
    const screens = room.displays || room.tvs;
    if (!players && !(screens && screens.size)) continue;
    list.push({ code, players, started: !!room.game, idle: Math.max(0, Math.round((now - (room.touched || now)) / 60000)) });
  }
  list.sort((a, b) => a.idle - b.idle);
  const origin = req.headers.origin === HUB ? HUB : null;
  const head = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'Origin' };
  if (origin) head['access-control-allow-origin'] = origin;
  res.writeHead(200, head);
  res.end(JSON.stringify({ game: 'feud', letter: CODE_LETTER, rooms: list.slice(0, 12) }));
}

function clean(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function cleanCustom(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const q of list.slice(0, 200)) {
    if (!q || typeof q !== 'object') continue;
    const text = clean(q.text, 160);
    const answers = [];
    for (const a of Array.isArray(q.answers) ? q.answers.slice(0, 8) : []) {
      if (!a) continue;
      const t = clean(a.text, 40);
      const pts = Math.max(1, Math.min(99, Math.round(Number(a.pts)) || 0));
      if (t) answers.push({ text: t, pts });
    }
    answers.sort((x, y) => y.pts - x.pts);
    if (text && answers.length >= 2) out.push({ text, answers });
  }
  return out;
}

function send(ws, msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

/* ----------------------------------------------------------------- rooms */

function newRoom() {
  const room = {
    code: makeCode(),
    adminToken: rid(),
    touched: Date.now(),
    displays: new Set(),
    players: new Map(),
    teams: [{ name: '', order: [] }, { name: '', order: [] }],
    hostId: null,
    settings: {
      fastMoney: true, useCustom: true, packs: ['general'], answerSecs: 10, rounds: 3,
      // Keyboard buzzers: one key per team, pressed on the TV computer (or the host's own keyboard).
      keys: { on: false, codes: ['KeyA', 'KeyL'], labels: ['A', 'L'] }
    },
    custom: [],
    used: new Set(),      // built-in question ids already seen on this TV
    chat: [[], []],       // one private log per team
    chatAll: [],          // everyone: both teams and the host
    chatSeq: 0,
    chatEpoch: 0,         // goes up each time the chats are wiped, so phones clear theirs too
    answerTimer: null,    // optional countdown the host can start
    keyAsk: null,         // set while the host is choosing a team's buzzer key: { team, handle }
    paused: null,         // { left } while the game is paused; left is what a running Fast Money clock had
    blocked: [],          // names an admin kicked for good
    game: null,
    history: [],
    fx: [],
    fxSeq: 0,
    fmTimer: null
  };
  rooms.set(room.code, room);
  return room;
}

function fx(room, type, data) {
  room.fx.push(Object.assign({ seq: ++room.fxSeq, type }, data || {}));
  if (room.fx.length > 14) room.fx.shift();
}

const pname = (room, id) => { const p = room.players.get(id); return p ? p.name : null; };
const teamName = (room, t) => room.teams[t].name || ('TEAM ' + (t + 1));

function removeFromTeams(room, id) {
  for (const t of room.teams) {
    const i = t.order.indexOf(id);
    if (i >= 0) t.order.splice(i, 1);
  }
}

/* ---------------------------------------------------- surviving a restart */

// Everything needed to rebuild a room, squeezed and sealed. `lean` leaves out the Undo history.
function packRoom(room, lean) {
  const data = {
    v: BACKUP_V, at: Date.now(), code: room.code, adminToken: room.adminToken, phones: !!room.phones,
    players: [...room.players.values()].map(p => ({ id: p.id, token: p.token, name: p.name, team: p.team, isHost: p.isHost, admin: !!p.admin, gnp: p.gnp || '' })),
    paused: room.paused, blocked: room.blocked, teams: room.teams, hostId: room.hostId, settings: room.settings, custom: room.custom, used: [...room.used],
    chat: room.chat, chatAll: room.chatAll, chatSeq: room.chatSeq, chatEpoch: room.chatEpoch,
    game: room.game, history: lean ? [] : room.history, fxSeq: room.fxSeq
  };
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', BACKUP_KEY, iv);
  const body = Buffer.concat([c.update(zlib.deflateRawSync(JSON.stringify(data))), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64');
}

// Throws unless the copy was sealed by this server's key and is untouched.
function unpackRoom(blob) {
  const raw = Buffer.from(String(blob), 'base64');
  if (raw.length < 30) throw new Error('too short');
  const d = crypto.createDecipheriv('aes-256-gcm', BACKUP_KEY, raw.subarray(0, 12), { authTagLength: 16 });
  d.setAuthTag(raw.subarray(12, 28));
  const body = Buffer.concat([d.update(raw.subarray(28)), d.final()]);
  return JSON.parse(zlib.inflateRawSync(body, { maxOutputLength: 16 * 1024 * 1024 }));
}

function sendBackup(room) {
  if (rooms.get(room.code) !== room) return;
  const to = [...room.displays].filter(ws => ws.admin && ws.readyState === 1);   // only the screen that started the room
  if (!to.length) return;
  let blob;
  try {
    blob = packRoom(room, false);
    if (blob.length > BACKUP_MAX) blob = packRoom(room, true);      // a very long game: keep the game, drop Undo
  } catch (e) { return console.error('backup error', e); }
  if (blob.length > BACKUP_MAX) return;
  const msg = JSON.stringify({ t: 'backup', code: room.code, blob });
  for (const ws of to) ws.send(msg);
}

function queueBackup(room) {
  if (room.backupTimer) return;
  room.backupTimer = setTimeout(() => { room.backupTimer = null; sendBackup(room); }, BACKUP_DELAY_MS);
}

// Rebuilds a room from the scoreboard's copy. Returns the room, or null if the copy is no good.
// `idle` is how long the scoreboard says passed between receiving the copy and losing the server:
// time a running clock had already used up.
function restoreRoom(blob, code, token, idle) {
  let d;
  try { d = unpackRoom(blob); } catch (e) { return null; }
  if (!d || d.v !== BACKUP_V || d.code !== code || !token || d.adminToken !== token) return null;
  if (!(Date.now() - d.at < ROOM_IDLE_MS) || rooms.has(code)) return null;
  const room = {
    code, adminToken: d.adminToken, touched: Date.now(), displays: new Set(), players: new Map(),
    teams: d.teams, hostId: d.hostId, settings: d.settings, custom: d.custom, used: new Set(d.used),
    chat: d.chat, chatAll: d.chatAll, chatSeq: d.chatSeq, chatEpoch: d.chatEpoch,
    answerTimer: null, keyAsk: null, paused: d.game ? d.paused || null : null, blocked: d.blocked || [], game: d.game, history: d.history || [],
    fx: [], fxSeq: (d.fxSeq || 0) + 50,   // start well past anything a screen has already played
    fmTimer: null
  };
  room.phones = !!d.phones;
  // Nobody is connected yet: every phone walks back in with the pass it already holds.
  // For a moment each seat is kept for the phone holding its pass, so nobody can take one by typing the name.
  const hold = Date.now() + SEAT_HOLD_MS;
  for (const p of d.players) room.players.set(p.id, { id: p.id, token: p.token, name: p.name, team: p.team, isHost: p.isHost, admin: !!p.admin, gnp: p.gnp || '', connected: false, ws: null, hold });
  const g = room.game, running = g && g.fm && g.fm.stage === 'run' && g.fm.endsAt;
  if (g && g.fo && g.fo.open) g.fo.openedAt = Date.now();          // buzz times shouldn't include the outage
  if (running) {                                                   // the clock stood still while the server was away
    const used = Math.max(0, Math.min(Number(idle) || 0, 10 * 60 * 1000));
    g.fm.endsAt = Date.now() + Math.min(FM_MAX_MS, Math.max(0, g.fm.endsAt - d.at - used) + RESTORE_GRACE_MS);
  }
  try { publicState(room); hostExtras(room); } catch (e) { console.error('restore error', e); return null; }
  rooms.set(code, room);
  if (running) fmArmTimer(room);
  // Someone who was in the lobby without a team and never comes back would otherwise be listed forever.
  room.tidyTimer = setTimeout(() => {
    room.tidyTimer = null;
    if (rooms.get(code) !== room || room.game) return;
    let gone = 0;
    for (const p of [...room.players.values()]) if (!p.connected && p.team == null && !p.isHost) { room.players.delete(p.id); gone++; }
    if (gone) pushAll(room);
  }, STRAGGLER_MS);
  fx(room, 'restored');
  console.log('restored room ' + code + ' (' + room.players.size + ' players, ' + (g ? g.phase : 'lobby') + ')');
  return room;
}

/* ------------------------------------------------------------- questions */

// Built-in questions from the packs the host switched on (General if none).
function packPool(room) {
  const known = BANK.packs.map(p => p.id);
  const on = (room.settings.packs || []).filter(id => known.includes(id));
  const ids = on.length ? on : ['general'];
  return BANK.main.filter(q => ids.includes(q.pack));
}

/*
 * No repeats. room.used remembers every question this TV has shown, oldest first.
 * A deck is every available question exactly once: the never-seen ones first (shuffled),
 * then the already-seen ones starting with whichever was seen longest ago. So nothing
 * comes back until everything else has had a turn, within a game or across games.
 */
const customKey = q => 'q:' + String(q.text).toLowerCase().slice(0, 150);
const usedKey = q => (q.id[0] === 'c' ? customKey(q) : q.id);

function markUsed(room, key) {
  room.used.delete(key);              // re-adding moves it to the "most recent" end
  room.used.add(key);
  if (room.used.size > 3000) room.used.delete(room.used.values().next().value);
}

function freshFirst(room, items) {    // items: [{ id, key }]
  const rank = new Map([...room.used].map((k, i) => [k, i]));
  const fresh = shuffle(items.filter(x => !rank.has(x.key)));
  const seen = items.filter(x => rank.has(x.key)).sort((a, b) => rank.get(a.key) - rank.get(b.key));
  return { fresh, seen };
}

function buildDeck(room) {
  const mine = room.settings.useCustom ? room.custom.map((q, i) => ({ id: 'c' + i, key: customKey(q) })) : [];
  const built = packPool(room).map(q => ({ id: q.id, key: q.id }));
  const a = freshFirst(room, mine), b = freshFirst(room, built);
  const seen = freshFirst(room, a.seen.concat(b.seen)).seen;     // oldest first, both kinds together
  return a.fresh.concat(b.fresh, seen).map(x => x.id);            // the host's own questions lead
}

function findQuestion(room, id) {
  if (id[0] === 'c') {
    const q = room.custom[Number(id.slice(1))];
    return q ? { id, pack: 'custom', text: q.text, answers: q.answers } : null;
  }
  return BANK.main.find(q => q.id === id) || null;
}

// Like the show, the board gets shorter as the points go up (keyed by single/double/triple).
const ANSWER_RANGE = { 1: [6, 8], 2: [5, 7], 3: [4, 6] };
function answerCount(g) {
  const [lo, hi] = g.sudden ? [4, 5] : (ANSWER_RANGE[g.mult] || [4, 6]);
  return lo + crypto.randomInt(hi - lo + 1);
}

function drawQuestion(room) {
  const g = room.game;
  for (;;) {
    if (!g.deck.length) g.deck = buildDeck(room);      // ran through everything: start again, oldest first
    const q = findQuestion(room, g.deck.shift());
    if (q) {
      const copy = JSON.parse(JSON.stringify(q));
      markUsed(room, usedKey(q));
      if (q.id[0] !== 'c') copy.answers = copy.answers.slice(0, answerCount(g));   // the host's own questions keep every answer
      return copy;
    }
  }
}

function drawFast(room) {
  const parts = freshFirst(room, BANK.fast.map(q => ({ id: q.id, key: q.id })));
  const five = parts.fresh.concat(parts.seen).slice(0, 5).map(x => BANK.fast.find(q => q.id === x.id));
  for (const q of five) markUsed(room, q.id);
  return JSON.parse(JSON.stringify(five));
}

/* ------------------------------------------------------------ game logic */

function snapshot(room) {
  room.history.push(JSON.stringify(room.game));
  if (room.history.length > 60) room.history.shift();
}

function startGame(room) {
  room.history = [];
  room.paused = null;
  room.chat = [[], []];               // every new game starts with empty chats
  room.chatAll = [];
  room.chatEpoch++;
  room.game = {
    phase: 'question', round: 1, mult: 1, sudden: false,
    rounds: room.settings.rounds,       // fixed for this game once it starts
    scores: [0, 0], deck: [], winner: null, fm: null, gid: rid(),
    stats: {},                          // per player, for the end-of-game awards
    log: []                             // one line per finished round, for the recap at the end
  };
  room.game.deck = buildDeck(room);
  loadQuestion(room);
  fx(room, 'start');
  fx(room, 'round', { round: 1, mult: 1 });
}

function loadQuestion(room) {
  const g = room.game;
  g.q = drawQuestion(room);
  g.revealed = g.q.answers.map(() => false);
  g.bank = 0;
  g.strikes = 0;
  g.playing = null;
  g.turnIdx = 0;
  g.stealTeam = null;
  g.roundWinner = null;
  g.awarded = 0;
  g.stolen = false;
  g.phase = 'question';
  const base = g.round - 1;
  g.fo = {
    idx: room.teams.map(t => (t.order.length ? base % t.order.length : 0)),
    open: false, buzzed: null, turn: null, tries: 0, first: null, winner: null
  };
}

// Running totals for the awards. They live inside the game, so Undo rolls them back too.
function stat(room, id) {
  const g = room.game;
  if (!id) return null;
  if (!g.stats) g.stats = {};
  return g.stats[id] || (g.stats[id] = { answers: 0, points: 0, tops: 0, strikes: 0, buzzes: 0, fastest: null });
}

// The game proper is over: the winner is known, and Fast Money (if it's being played) is finished.
function gameDone(g) {
  return !!g && (g.phase === 'gameOver' || (g.phase === 'fm' && !!g.fm && g.fm.stage === 'done'));
}

// Who gets a mention on the winner screen. Anyone who has left the room is skipped.
function awards(room) {
  const g = room.game;
  const rows = Object.keys(g.stats || {}).map(id => {
    const p = room.players.get(id);
    return p && p.team != null ? { id, name: p.name, team: p.team, s: g.stats[id] } : null;
  }).filter(Boolean);
  const out = [];
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const mvp = rows.filter(r => r.s.answers > 0).sort((a, b) => b.s.answers - a.s.answers || b.s.points - a.s.points)[0];
  if (mvp) out.push({ key: 'mvp', title: 'MVP', id: mvp.id, name: mvp.name, team: mvp.team, note: plural(mvp.s.answers, 'answer') + ' · ' + plural(mvp.s.points, 'point') });
  const fast = rows.filter(r => r.s.fastest != null).sort((a, b) => a.s.fastest - b.s.fastest)[0];
  if (fast) out.push({ key: 'fast', title: 'FASTEST BUZZER', id: fast.id, name: fast.name, team: fast.team, note: (fast.s.fastest / 1000).toFixed(2) + ' seconds' });
  const miss = rows.filter(r => r.s.strikes > 0).sort((a, b) => b.s.strikes - a.s.strikes || a.s.answers - b.s.answers)[0];
  if (miss) out.push({ key: 'miss', title: 'MOST STRIKES', id: miss.id, name: miss.name, team: miss.team, note: plural(miss.s.strikes, 'strike') });
  return out;
}

// Who is answering right now (player id), or null.
function currentAnswerer(room) {
  const g = room.game;
  if (!g) return null;
  if (g.phase === 'faceoff' && g.fo.turn != null) {
    const order = room.teams[g.fo.turn].order;
    if (!order.length) return null;
    return order[(g.fo.idx[g.fo.turn] + Math.floor(g.fo.tries / 2)) % order.length];
  }
  if (g.phase === 'play' && g.playing != null) {
    const order = room.teams[g.playing].order;
    if (!order.length) return null;
    return order[g.turnIdx % order.length];
  }
  return null;
}

function faceoffPlayers(room) {
  const g = room.game;
  return room.teams.map((t, i) => (t.order.length ? t.order[g.fo.idx[i] % t.order.length] : null));
}

function award(room, team, how) {
  const g = room.game;
  g.scores[team] += g.bank;
  g.awarded = g.bank;
  g.roundWinner = team;
  g.bank = 0;
  g.phase = 'roundEnd';
  (g.log || (g.log = [])).push({ round: g.round, mult: g.mult, sudden: !!g.sudden, question: g.q.text, team, pts: g.awarded, how });
  fx(room, 'award', { team, pts: g.awarded, how });
}

function faceoffWin(room, team) {
  const g = room.game;
  g.fo.winner = team;
  g.fo.turn = null;
  if (g.sudden || g.revealed.every(Boolean)) award(room, team, g.sudden ? 'sudden' : 'clear');
  else g.phase = 'passplay';
}

function faceoffAttempt(room, rank) {   // rank: answer index, or null for a miss
  const fo = room.game.fo;
  const team = fo.turn, other = 1 - team;
  fo.tries++;
  if (fo.tries === 1) {
    if (rank === 0) return faceoffWin(room, team);
    fo.first = { team, rank };
    fo.turn = other;
  } else if (fo.tries === 2) {
    if (rank != null && (fo.first.rank == null || rank < fo.first.rank)) return faceoffWin(room, team);
    if (fo.first.rank != null) return faceoffWin(room, fo.first.team);
    fo.turn = other;                    // both missed: next players, alternating
  } else {
    if (rank != null) return faceoffWin(room, team);
    fo.turn = other;
  }
}

function doBuzz(room, team, timed) {    // timed: a real press on a phone, not the host calling it
  const g = room.game;
  if (!g || room.paused || g.phase !== 'faceoff' || !g.fo.open || g.fo.buzzed != null) return false;
  snapshot(room);
  g.fo.open = false;
  g.fo.buzzed = team;
  g.fo.turn = team;
  const who = currentAnswerer(room), st = stat(room, who);
  if (st) {
    g.fo.buzzStat = { id: who, fastest: st.fastest };      // so a false start can be taken back off their record
    st.buzzes++;
    if (timed && g.fo.openedAt) {
      const ms = Date.now() - g.fo.openedAt;
      if (st.fastest == null || ms < st.fastest) st.fastest = ms;
    }
  }
  fx(room, 'buzz', { team, name: pname(room, currentAnswerer(room)) });
  return true;
}

function doReveal(room, idx) {
  const g = room.game;
  if (!g || !g.q || !Number.isInteger(idx) || idx < 0 || idx >= g.q.answers.length || g.revealed[idx]) return;
  const a = g.q.answers[idx];
  const credit = () => {                // the player who said it gets it on their record
    const st = stat(room, currentAnswerer(room));
    if (st) { st.answers++; st.points += a.pts * g.mult; if (idx === 0) st.tops++; }
  };
  if (g.phase === 'faceoff' && g.fo.turn != null) {
    snapshot(room);
    credit();
    g.revealed[idx] = true;
    g.bank += a.pts * g.mult;
    fx(room, 'reveal', { idx, top: idx === 0 });
    faceoffAttempt(room, idx);
  } else if (g.phase === 'play') {
    snapshot(room);
    credit();
    g.revealed[idx] = true;
    g.bank += a.pts * g.mult;
    fx(room, 'reveal', { idx, top: idx === 0 });
    if (g.revealed.every(Boolean)) award(room, g.playing, 'clear');
    else g.turnIdx++;
  } else if (g.phase === 'steal') {
    snapshot(room);
    g.revealed[idx] = true;
    g.stolen = true;
    fx(room, 'reveal', { idx, top: idx === 0 });
    award(room, g.stealTeam, 'steal');
  } else if (g.phase === 'roundEnd' || g.phase === 'gameOver') {
    snapshot(room);
    g.revealed[idx] = true;
    fx(room, 'reveal', { idx, quiet: true });
  }
}

function doMiss(room) {
  const g = room.game;
  if (!g) return;
  const blame = () => { const st = stat(room, currentAnswerer(room)); if (st) st.strikes++; };
  if (g.phase === 'faceoff' && g.fo.turn != null) {
    snapshot(room);
    blame();
    fx(room, 'strike', { n: 1 });
    faceoffAttempt(room, null);
  } else if (g.phase === 'play') {
    snapshot(room);
    blame();
    g.strikes++;
    fx(room, 'strike', { n: g.strikes });
    g.turnIdx++;
    if (g.strikes >= 3) { g.phase = 'steal'; g.stealTeam = 1 - g.playing; }
  } else if (g.phase === 'steal') {
    snapshot(room);
    fx(room, 'strike', { n: 1 });
    award(room, g.playing, 'defend');
  }
}

function doNext(room) {
  const g = room.game;
  if (!g || g.phase !== 'roundEnd') return;
  snapshot(room);
  if (g.round < g.rounds && !g.sudden) {
    g.round++;
    g.mult = ((g.round - 1) % 3) + 1;   // single, double, triple, then back to single
    loadQuestion(room);
    fx(room, 'round', { round: g.round, mult: g.mult });
  } else if (g.scores[0] === g.scores[1]) {
    g.sudden = true;
    g.round++;
    g.mult = 3;
    loadQuestion(room);
    fx(room, 'round', { round: g.round, mult: 3, sudden: true });
  } else {
    g.phase = 'gameOver';
    g.winner = g.scores[0] > g.scores[1] ? 0 : 1;
    fx(room, 'win', { team: g.winner });
    reportProfiles(room);
  }
}

// Save the game to the stats of players who played as their Game Night profile (not the host).
// Everyone on the winning family wins. Saved once per game, even after an undo past the end.
function reportProfiles(room) {
  const g = room.game;
  if (!g || (g.gid && room.reported === g.gid)) return;
  room.reported = g.gid || true;
  const ps = [...room.players.values()].filter(p => p.team === 0 || p.team === 1);
  Profiles.report({
    game: 'feud', room: room.code, kind: 'versus', bots: false, humans: ps.length, meta: { rounds: g.round },
    players: ps.map(p => {
      const st = (g.stats && g.stats[p.id]) || {};
      const s = { points: st.points || 0, answers: st.answers || 0, tops: st.tops || 0, strikes: st.strikes || 0 };
      if (st.fastest != null) s.fastest = Math.round(st.fastest / 10) / 100;
      return { gnp: p.gnp, won: p.team === g.winner, team: teamName(room, p.team), score: g.scores[p.team], place: p.team === g.winner ? 1 : 2, stats: s };
    })
  });
}

/* ------------------------------------------------------------ fast money */

function clearFmTimer(room) {
  if (room.fmTimer) { clearTimeout(room.fmTimer); room.fmTimer = null; }
}

function fmStart(room, pids) {
  const g = room.game;
  if (!g || g.phase !== 'gameOver' || g.winner == null || !room.settings.fastMoney) return;
  const order = room.teams[g.winner].order;
  if (!order.length) return;
  let a = order.includes(pids && pids[0]) ? pids[0] : order[0];
  let b = order.includes(pids && pids[1]) ? pids[1] : (order[1] || order[0]);
  snapshot(room);
  g.phase = 'fm';
  g.fm = {
    team: g.winner, pids: [a, b], qs: drawFast(room),
    stage: 'ready', turn: 0, cur: 0, endsAt: null,
    picks: [[null, null, null, null, null], [null, null, null, null, null]],
    shown: [0, 0], total: 0, won: null
  };
  fx(room, 'fmIntro');
}

function fmNextOpen(fm, from) {
  for (let k = 1; k <= 5; k++) {
    const i = (from + k) % 5;
    if (fm.picks[fm.turn][i] == null) return i;
  }
  return -1;
}

function fmEndRun(room, timedOut) {
  const fm = room.game.fm;
  clearFmTimer(room);
  fm.stage = 'reveal';
  fm.endsAt = null;
  fx(room, timedOut ? 'fmTimeUp' : 'fmStop');
}

function fmArmTimer(room) {
  clearFmTimer(room);
  const fm = room.game && room.game.fm;
  if (!fm || fm.stage !== 'run' || !fm.endsAt) return;
  room.fmTimer = setTimeout(() => {
    room.fmTimer = null;
    const f = room.game && room.game.fm;
    if (f && f.stage === 'run') { fmEndRun(room, true); pushAll(room); }
  }, Math.max(0, fm.endsAt - Date.now()));
}

function fmAction(room, a, m) {
  const g = room.game;
  const fm = g && g.fm;
  if (!fm || g.phase !== 'fm') return;
  if (a === 'fmClock' && fm.stage === 'ready') {
    snapshot(room);
    fm.stage = 'run';
    fm.cur = 0;
    fm.endsAt = Date.now() + FM_SECONDS[fm.turn] * 1000;
    fmArmTimer(room);
    fx(room, 'fmGo');
  } else if (a === 'fmPick' && fm.stage === 'run') {
    const q = fm.cur, i = m.i;
    if (!Number.isInteger(i) || i < -1 || i >= fm.qs[q].answers.length) return;
    if (fm.turn === 1 && i >= 0 && fm.picks[0][q] && fm.picks[0][q].i === i) {
      return fx(room, 'fmDup', { q });         // same answer as player one: try again
    }
    snapshot(room);
    fm.picks[fm.turn][q] = { i };
    fx(room, 'fmLock', { q });
    const nx = fmNextOpen(fm, q);
    if (nx < 0) fmEndRun(room, false); else fm.cur = nx;
  } else if (a === 'fmTime') {
    // "+5 seconds": tops up a running clock, or restarts one that has just run out, as long as
    // nothing has been revealed and there is still a question without an answer.
    if (fm.stage === 'run' && fm.endsAt) {
      snapshot(room);
      fm.endsAt = Math.min(fm.endsAt + FM_MORE_MS, Date.now() + FM_MAX_MS);
      fmArmTimer(room);
      fx(room, 'fmMore');
    } else if (fm.stage === 'reveal' && fm.shown[fm.turn] === 0 && fm.picks[fm.turn].some(x => x == null)) {
      snapshot(room);
      fm.stage = 'run';
      fm.cur = fm.picks[fm.turn].findIndex(x => x == null);
      fm.endsAt = Date.now() + FM_MORE_MS;
      fmArmTimer(room);
      fx(room, 'fmMore');
    }
  } else if (a === 'fmEdit' && fm.stage === 'reveal') {
    // The host heard an answer the clock beat them to: set or change any answer not yet revealed.
    const q = m.q, i = m.i;
    if (!Number.isInteger(q) || q < fm.shown[fm.turn] || q > 4) return;
    if (i !== null && (!Number.isInteger(i) || i < -1 || i >= fm.qs[q].answers.length)) return;
    if (fm.turn === 1 && i != null && i >= 0 && fm.picks[0][q] && fm.picks[0][q].i === i) {
      return fx(room, 'fmDup', { q });         // player one already said it
    }
    snapshot(room);
    fm.picks[fm.turn][q] = i === null ? null : { i };
    fx(room, 'fmLock', { q });
  } else if (a === 'fmPass' && fm.stage === 'run') {
    const nx = fmNextOpen(fm, fm.cur);
    if (nx >= 0 && nx !== fm.cur) { fm.cur = nx; }
  } else if (a === 'fmReveal' && fm.stage === 'reveal') {
    const k = fm.shown[fm.turn];
    if (k >= 5) return;
    snapshot(room);
    const pick = fm.picks[fm.turn][k];
    const pts = pick && pick.i >= 0 ? fm.qs[k].answers[pick.i].pts : 0;
    fm.shown[fm.turn]++;
    fm.total += pts;
    fx(room, 'fmReveal', { turn: fm.turn, q: k, pts });
    if (fm.shown[fm.turn] >= 5 && (fm.turn === 1 || fm.total >= FM_TARGET)) {
      fm.stage = 'done';
      fm.won = fm.total >= FM_TARGET;
      fx(room, fm.won ? 'fmWin' : 'fmLose');
    }
  } else if (a === 'fmNextPlayer' && fm.stage === 'reveal' && fm.turn === 0 && fm.shown[0] >= 5) {
    snapshot(room);
    fm.turn = 1;
    fm.stage = 'ready';
    fm.cur = 0;
  }
}

/* ---------------------------------------------------------- answer timer */

function clearAnswerTimer(room) {
  if (room.answerTimer) { clearTimeout(room.answerTimer.handle); room.answerTimer = null; }
}

function startAnswerTimer(room) {
  const g = room.game;
  const answering = g && ((g.phase === 'faceoff' && g.fo.turn != null) || g.phase === 'play' || g.phase === 'steal');
  if (!answering) return;
  clearAnswerTimer(room);
  const secs = room.settings.answerSecs;
  room.answerTimer = {
    secs,
    endsAt: Date.now() + secs * 1000,
    handle: setTimeout(() => {
      room.answerTimer = null;
      fx(room, 'timeUp');             // just a buzzer: the host decides what it costs
      pushAll(room);
    }, secs * 1000)
  };
  fx(room, 'timerGo', { secs });
}

/* ------------------------------------------------------ keyboard buzzers */

function clearKeyAsk(room) {
  if (room.keyAsk) { clearTimeout(room.keyAsk.handle); room.keyAsk = null; }
}

// The host tapped "Change" beside a team's key: the next key pressed becomes that team's buzzer.
function startKeyAsk(room, team) {
  clearKeyAsk(room);
  room.keyAsk = {
    team,
    handle: setTimeout(() => {
      room.keyAsk = null;
      fx(room, 'keyCancel', { team });   // nobody pressed anything: the old key stays
      pushAll(room);
    }, KEY_ASK_MS)
  };
  fx(room, 'keyAsk', { team });
}

function keyPick(room, code, label) {
  const ask = room.keyAsk;
  if (!ask) return false;
  code = clean(code, 32);
  label = clean(label, 12).toUpperCase();
  if (!code || !label) return false;
  const keys = room.settings.keys, team = ask.team;
  if (keys.codes[1 - team] === code) { fx(room, 'keyDup', { team, label }); return true; }   // the other team has it: keep waiting
  keys.codes[team] = code;
  keys.labels[team] = label;
  clearKeyAsk(room);
  fx(room, 'keySet', { team, label });
  return true;
}

function keyBuzz(room, team) {
  if (!room.settings.keys.on || room.keyAsk || (team !== 0 && team !== 1)) return false;
  return doBuzz(room, team, true);
}

/* ------------------------------------------------------------------ pause */

// Stops everything: the Fast Money clock keeps the time it had, and an answer timer is called off.
function setPaused(room, on) {
  const g = room.game, fm = g && g.fm;
  if (!g || !!room.paused === on) return;
  if (on) {
    clearAnswerTimer(room);
    const running = fm && fm.stage === 'run' && fm.endsAt;
    room.paused = { left: running ? Math.max(0, fm.endsAt - Date.now()) : null };
    if (running) { fm.endsAt = null; clearFmTimer(room); }
  } else {
    if (room.paused.left != null && fm && fm.stage === 'run') { fm.endsAt = Date.now() + room.paused.left; fmArmTimer(room); }
    if (g.phase === 'faceoff' && g.fo.open) g.fo.openedAt = Date.now();     // the break doesn't count against anyone's buzz time
    room.paused = null;
  }
  fx(room, on ? 'pause' : 'resume');
}

// Stop here and let the scores decide. Returns why not, if it can't.
function callGame(room) {
  const g = room.game;
  if (!g || g.phase === 'gameOver' || g.phase === 'fm') return;
  if (g.scores[0] === g.scores[1]) return 'It’s a tie right now. Play on, or fix a score first.';
  snapshot(room);
  clearAnswerTimer(room);
  g.phase = 'gameOver';
  g.winner = g.scores[0] > g.scores[1] ? 0 : 1;
  fx(room, 'win', { team: g.winner });
  reportProfiles(room);
}

/* ----------------------------------------------------------- host action */

// What still works while the game is paused.
const WHILE_PAUSED = new Set(['settings', 'kick', 'move', 'teamName', 'keySet', 'keyPick', 'adjust', 'endGame']);
const KEEPS_TIMER = new Set(['timer', 'adjust', 'move', 'kick', 'settings', 'custom', 'teamName', 'keySet', 'keyPick', 'keyBuzz']);

function hostAction(room, m) {
  const g = room.game;
  const a = m.a;
  if (room.paused && !WHILE_PAUSED.has(a)) return;
  if (!KEEPS_TIMER.has(a)) clearAnswerTimer(room);   // any game move stops the countdown
  switch (a) {
    case 'timer':
      if (m.stop) { if (room.answerTimer) { clearAnswerTimer(room); fx(room, 'timerStop'); } }
      else startAnswerTimer(room);
      break;
    case 'start':
      if (!g && room.teams[0].order.length && room.teams[1].order.length) startGame(room);
      break;
    case 'settings':
      if (typeof m.fastMoney === 'boolean') room.settings.fastMoney = m.fastMoney;
      if (typeof m.useCustom === 'boolean') room.settings.useCustom = m.useCustom;
      if ([5, 10, 15, 20].includes(m.answerSecs)) room.settings.answerSecs = m.answerSecs;
      if (Number.isInteger(m.rounds) && m.rounds >= 1 && m.rounds <= MAX_ROUNDS && !g) room.settings.rounds = m.rounds;
      if (Array.isArray(m.packs) && !g) {
        room.settings.packs = BANK.packs.map(p => p.id).filter(id => m.packs.includes(id));
      }
      if (typeof m.keysOn === 'boolean') {        // any time, lobby or mid-game
        room.settings.keys.on = m.keysOn;
        if (!m.keysOn) clearKeyAsk(room);
      }
      break;
    case 'keySet':                     // choose a team's key (team 0 or 1), or call it off (anything else)
      if ((m.team === 0 || m.team === 1) && room.settings.keys.on) startKeyAsk(room, m.team);
      else clearKeyAsk(room);
      break;
    case 'keyPick': keyPick(room, m.code, m.label); break;     // the key was pressed on the host's own keyboard
    case 'keyBuzz': keyBuzz(room, m.team); break;
    case 'custom':
      if (!g) room.custom = cleanCustom(m.list);   // only between games
      break;
    case 'teamName':                   // the host can rename either team at any time
      if (m.team === 0 || m.team === 1) {
        const name = clean(m.name, 18).toUpperCase();
        room.teams[m.team].name = name;
        room.teams[m.team].locked = !!name;   // a host-set name sticks; clearing it hands naming back to the team
      }
      break;
    case 'kick': {
      const p = room.players.get(m.id);
      if (p && !p.isHost) dropPlayer(room, p, true);
      break;
    }
    case 'move': {                     // host moves a player to a team
      const p = room.players.get(m.id);
      if (p && !p.isHost && (m.team === 0 || m.team === 1)) {
        removeFromTeams(room, p.id);
        p.team = m.team;
        room.teams[m.team].order.push(p.id);
      }
      break;
    }
    case 'open':
      if (g && g.phase === 'question') {
        snapshot(room);
        g.phase = 'faceoff';
        g.fo.open = true;
        g.fo.openedAt = Date.now();
        fx(room, 'question');
      }
      break;
    case 'swap':
      if (g && g.phase === 'question') { snapshot(room); loadQuestion(room); }
      break;
    case 'manualBuzz':
      if (m.team === 0 || m.team === 1) doBuzz(room, m.team);
      break;
    case 'clearBuzz':
      if (g && g.phase === 'faceoff' && g.fo.buzzed != null && g.fo.tries === 0) {
        snapshot(room);
        if (g.fo.buzzStat && g.stats && g.stats[g.fo.buzzStat.id]) {
          const st = g.stats[g.fo.buzzStat.id];
          st.buzzes = Math.max(0, st.buzzes - 1); st.fastest = g.fo.buzzStat.fastest;
        }
        g.fo.buzzStat = null;
        g.fo.buzzed = null; g.fo.turn = null; g.fo.open = true;
        g.fo.openedAt = Date.now();
        fx(room, 'rebuzz');
      }
      break;
    case 'reveal': doReveal(room, m.idx); break;
    case 'miss': doMiss(room); break;
    case 'passplay':
      if (g && g.phase === 'passplay') {
        snapshot(room);
        g.playing = m.play ? g.fo.winner : 1 - g.fo.winner;
        g.turnIdx = g.fo.idx[g.playing] + 1;
        g.phase = 'play';
        fx(room, 'play', { team: g.playing, passed: !m.play });
      }
      break;
    case 'next': doNext(room); break;
    case 'adjust':
      if (g && (m.team === 0 || m.team === 1) && Number.isFinite(m.delta)) {
        snapshot(room);
        g.scores[m.team] = Math.max(0, g.scores[m.team] + Math.round(m.delta));
      }
      break;
    case 'undo':
      if (g && room.history.length) {
        const keepEnd = g.fm && g.fm.stage === 'run' ? g.fm.endsAt : null;
        room.game = JSON.parse(room.history.pop());
        const fm = room.game.fm;
        if (fm && fm.stage === 'run') {
          if (keepEnd) fm.endsAt = keepEnd;
          if (!fm.endsAt || fm.endsAt <= Date.now()) fmEndRun(room, true); else fmArmTimer(room);
        } else clearFmTimer(room);
        fx(room, 'undo');
      }
      break;
    case 'fmStart': fmStart(room, m.pids); break;
    case 'fmClock': case 'fmPick': case 'fmPass': case 'fmReveal': case 'fmNextPlayer': case 'fmTime': case 'fmEdit':
      fmAction(room, a, m); break;
    case 'endGame':                    // back to the lobby, teams stay
      clearFmTimer(room);
      room.paused = null;
      room.game = null;
      room.history = [];
      fx(room, 'lobby');
      break;
  }
}

/* ----------------------------------------------------------------- state */

function publicState(room) {
  const g = room.game;
  const pl = id => { const p = room.players.get(id); return p ? { id: p.id, name: p.name, on: p.connected } : null; };
  const s = {
    code: room.code, phones: !!room.phones,
    phase: g ? g.phase : 'lobby', paused: !!room.paused,
    teams: room.teams.map((t, i) => ({ name: teamName(room, i), named: !!t.name, locked: !!t.locked, players: t.order.map(pl).filter(Boolean) })),
    host: room.hostId ? pl(room.hostId) : null,
    loose: [...room.players.values()].filter(p => p.team == null && !p.isHost).map(p => pl(p.id)),
    settings: room.settings,
    packs: BANK.packs.map(p => ({ id: p.id, name: p.name, blurb: p.blurb, adult: p.adult, count: p.questions.length })),
    maxRounds: MAX_ROUNDS,
    customCount: room.custom.length,
    chatEpoch: room.chatEpoch,
    keyAsk: room.keyAsk ? room.keyAsk.team : null,
    fx: room.fx,
    game: null
  };
  if (g) {
    const fo = g.fo;
    const ans = currentAnswerer(room);
    s.game = {
      round: g.round, rounds: g.rounds, mult: g.mult, sudden: g.sudden,
      scores: g.scores, bank: g.bank, strikes: g.strikes,
      // Hidden until the face-off is settled, so nobody can buzz early and then read it.
      question: (g.phase === 'question' || g.phase === 'faceoff') ? null : g.q.text,
      pack: g.q.pack === 'custom' ? 'Your questions' : ((BANK.packs.find(p => p.id === g.q.pack) || {}).name || null),
      timer: room.answerTimer ? { left: Math.max(0, room.answerTimer.endsAt - Date.now()), secs: room.answerTimer.secs } : null,
      count: g.q.answers.length,
      slots: g.q.answers.map((a, i) => (g.revealed[i] ? { text: a.text, pts: a.pts } : null)),
      fo: { pids: faceoffPlayers(room), open: fo.open, buzzed: fo.buzzed, turn: fo.turn, winner: fo.winner, tries: fo.tries },
      playing: g.playing, stealTeam: g.stealTeam,
      answerer: ans ? pl(ans) : null,
      roundWinner: g.roundWinner, awarded: g.awarded, stolen: g.stolen,
      winner: g.winner, fm: null,
      awards: gameDone(g) ? awards(room) : null,
      log: gameDone(g) || g.phase === 'roundEnd' ? g.log || [] : null
    };
    if (g.fm) {
      const fm = g.fm;
      s.game.fm = {
        team: fm.team, players: fm.pids.map(pl), stage: fm.stage, turn: fm.turn,
        left: fm.endsAt ? Math.max(0, fm.endsAt - Date.now()) : room.paused ? room.paused.left : null,
        seconds: FM_SECONDS, target: FM_TARGET, total: fm.total, won: fm.won,
        cover: fm.turn === 1 && (fm.stage === 'ready' || fm.stage === 'run'),
        question: fm.stage === 'run' ? fm.qs[fm.cur].text : null,
        cur: fm.cur,
        rows: [0, 1].map(t => fm.qs.map((q, k) => {
          const pick = fm.picks[t][k];
          if (k < fm.shown[t]) {
            return pick && pick.i >= 0
              ? { text: q.answers[pick.i].text, pts: q.answers[pick.i].pts }
              : { text: pick ? 'NOT ON THE BOARD' : 'NO ANSWER', pts: 0 };
          }
          return pick ? { locked: true } : null;
        }))
      };
    }
  }
  return s;
}

function hostExtras(room) {
  const g = room.game;
  const h = { canUndo: room.history.length > 0, custom: room.custom, bankSize: BANK.main.length };
  if (g) {
    h.question = g.q.text;
    h.answers = g.q.answers.map((a, i) => ({ text: a.text, pts: a.pts, open: g.revealed[i] }));
    if (g.fm) {
      h.fm = { qs: g.fm.qs, picks: g.fm.picks, shown: g.fm.shown };
    }
  }
  return h;
}

function stateFor(room, pub, p) {
  const s = Object.assign({}, pub);
  const g = room.game;
  s.me = { id: p.id, name: p.name, team: p.team, isHost: p.isHost,
    captain: p.team != null && room.teams[p.team].order[0] === p.id };
  if (p.team != null) s.chat = room.chat[p.team];
  if (p.team != null || p.isHost) s.chatAll = room.chatAll;
  if (p.isHost) s.hostView = hostExtras(room);
  s.adm = Admin.view(room, p);
  if (g && pub.game && gameDone(g) && p.team != null) {       // a player's own record, for their own phone
    const st = (g.stats && g.stats[p.id]) || {};
    s.me.stats = { answers: st.answers || 0, points: st.points || 0, tops: st.tops || 0, strikes: st.strikes || 0, buzzes: st.buzzes || 0, fastest: st.fastest == null ? null : st.fastest };
    s.me.awards = (pub.game.awards || []).filter(a => a.id === p.id).map(a => a.key);
  }
  if (g && pub.game) {
    const pids = pub.game.fo.pids;
    s.me.faceoff = (g.phase === 'question' || g.phase === 'faceoff') && pids.includes(p.id) && g.fo.buzzed == null;
    // Fast Money: player two must not see player one's answers.
    const fm = g.fm;
    if (fm && fm.turn === 0 && fm.stage !== 'done' && fm.pids[1] === p.id && fm.pids[0] !== p.id) {
      s.game = Object.assign({}, pub.game, { fm: Object.assign({}, pub.game.fm, { rows: null, question: null, blind: true }) });
    }
  }
  return s;
}

function pushAll(room) {
  room.touched = Date.now();
  const pub = publicState(room);
  if (room.displays.size) {
    const d = JSON.stringify({ t: 'state', s: Object.assign({}, pub, { display: true, used: [...room.used] }) });
    for (const ws of room.displays) if (ws.readyState === 1) ws.send(d);
  }
  for (const p of room.players.values()) {
    if (p.ws && p.ws.readyState === 1) p.ws.send(JSON.stringify({ t: 'state', s: stateFor(room, pub, p) }));
  }
  queueBackup(room);
}

/* -------------------------------------------------------------- messages */

function dropPlayer(room, p, kicked) {
  removeFromTeams(room, p.id);
  if (room.hostId === p.id) room.hostId = null;
  room.players.delete(p.id);
  if (p.ws) {
    send(p.ws, { t: 'left', kicked: !!kicked });
    p.ws.room = null; p.ws.pid = null;
  }
}

function attach(ws, room, p) {
  if (p.ws && p.ws !== ws) {
    send(p.ws, { t: 'left', replaced: true });
    p.ws.room = null; p.ws.pid = null;
    try { p.ws.close(); } catch (e) { /* ignore */ }
  }
  p.ws = ws; p.connected = true; p.hold = 0;
  ws.room = room; ws.pid = p.id;
}

const justStarted = () => Date.now() - BOOT < RESTORE_WINDOW_MS;

// Makes this connection a scoreboard of `room`, and of no other room.
function showOn(ws, room, admin) {
  if (ws.display && ws.room && ws.room !== room) ws.room.displays.delete(ws);
  ws.room = room; ws.display = true; ws.admin = admin;
  room.displays.add(ws);
}

function onMessage(ws, m) {
  if (!m || typeof m.t !== 'string') return;
  if (m.t === 'ping') return;

  if (m.t === 'create') {
    const room = newRoom();
    room.phones = !!m.phones;                        // started on a phone, with no TV (phones.js)
    if (Array.isArray(m.used)) for (const id of m.used.slice(-3000)) if (typeof id === 'string' && id) room.used.add(id.slice(0, 160));
    room.custom = cleanCustom(m.custom);
    showOn(ws, room, true);
    send(ws, { t: 'created', code: room.code, token: room.adminToken });
    return pushAll(room);
  }

  if (m.t === 'watch' || m.t === 'restore') {
    const code = clean(m.code, 4).toUpperCase();
    let room = rooms.get(code), restored = false;
    // The scoreboard is handing back its copy of a room this server no longer has.
    if (!room && m.t === 'restore' && typeof m.blob === 'string' && m.blob.length <= BACKUP_MAX) {
      room = restoreRoom(m.blob, code, m.token, m.idle);
      restored = !!room;
    }
    if (!room) return send(ws, { t: 'error', code: 'noroom', msg: 'That game is no longer running.', wait: m.t === 'watch' && justStarted() });
    showOn(ws, room, m.token === room.adminToken);
    send(ws, { t: 'watching', code: room.code, admin: ws.admin, restored });
    return pushAll(room);
  }

  if (m.t === 'join') {
    const room = rooms.get(clean(m.code, 4).toUpperCase());
    // "wait" only means something to a phone that was already in this room (see rejoin, below).
    if (!room) return send(ws, { t: 'error', code: 'noroom', msg: "Can't find that room. Check the 4-letter code on the TV.", wait: justStarted() });
    const name = clean(m.name, 12).toUpperCase();
    if (!name) return send(ws, { t: 'error', msg: 'Enter your name.' });
    if (Admin.blocks(room, name)) return send(ws, { t: 'error', msg: 'You can’t join this game.' });
    let p = [...room.players.values()].find(x => x.name === name);
    if (p) {
      if (p.connected) return send(ws, { t: 'error', msg: 'Someone is already playing as ' + name + '. Pick another name.' });
      if (p.hold && Date.now() < p.hold) return send(ws, { t: 'error', msg: name + ' is still reconnecting. Try again in a few seconds, or pick another name.' });
      p.token = rid();                // same name, they dropped: let them back in
    } else {
      if (room.players.size >= MAX_PLAYERS) return send(ws, { t: 'error', msg: 'This room is full.' });
      p = { id: rid(6), token: rid(), name, team: null, isHost: false, connected: true, ws: null };
      room.players.set(p.id, p);
    }
    p.gnp = Profiles.token(m.gnp) || p.gnp || '';
    attach(ws, room, p);
    send(ws, { t: 'joined', code: room.code, token: p.token, id: p.id });
    return pushAll(room);
  }

  if (m.t === 'rejoin') {
    const room = rooms.get(clean(m.code, 4).toUpperCase());
    const p = room && [...room.players.values()].find(x => x.token === m.token);
    // "wait": the room is missing and this server only just started, so the scoreboard is probably
    // about to bring the game back. Phones hold on to their seat and ask again instead of leaving.
    if (!p) return send(ws, { t: 'error', code: 'noroom', msg: 'That game has ended.', wait: !room && justStarted() });
    if (Profiles.token(m.gnp)) p.gnp = Profiles.token(m.gnp);
    attach(ws, room, p);
    send(ws, { t: 'joined', code: room.code, token: p.token, id: p.id });
    return pushAll(room);
  }

  const room = ws.room;
  if (!room) return;

  if (ws.display) {
    if (m.t === 'custom' && ws.admin && !room.game) { room.custom = cleanCustom(m.list); pushAll(room); }
    // Keyboard buzzers: only the screen that started the room counts, so nobody can open the
    // scoreboard on a laptop of their own and buzz from there.
    else if (m.t === 'kbuzz' && ws.admin) { if (keyBuzz(room, m.team)) pushAll(room); }
    else if (m.t === 'kkey' && ws.admin) { if (keyPick(room, m.code, m.label)) pushAll(room); }
    return;
  }

  const p = room.players.get(ws.pid);
  if (!p) return;
  const g = room.game;
  if (Admin.handle(ws, room, p, m)) return;

  switch (m.t) {
    case 'pause':
      if (p.isHost || p.admin) setPaused(room, m.on !== false);
      break;
    case 'team': {
      if (m.team !== 0 && m.team !== 1) break;
      if (g && p.team != null) break;           // no switching sides mid-game
      if (p.isHost) { if (g) break; p.isHost = false; room.hostId = null; }
      removeFromTeams(room, p.id);
      p.team = m.team;
      room.teams[m.team].order.push(p.id);
      break;
    }
    case 'teamName':
      if (p.team != null && room.teams[p.team].order[0] === p.id && !room.teams[p.team].locked) {
        room.teams[p.team].name = clean(m.name, 18).toUpperCase();
      }
      break;
    case 'host': {
      if (m.on) {
        const cur = room.hostId && room.players.get(room.hostId);
        if (cur && cur.id !== p.id && cur.connected) {
          send(ws, { t: 'error', msg: cur.name + ' is already the host.' });
          break;
        }
        if (cur) cur.isHost = false;
        removeFromTeams(room, p.id);
        p.team = null; p.isHost = true; room.hostId = p.id;
      } else if (p.isHost && !g) {
        p.isHost = false; room.hostId = null;
      }
      break;
    }
    case 'chat': {
      const text = clean(m.text, 200);
      if (!text) break;
      let log;
      if (m.to === 'all') {
        if (p.team == null && !p.isHost) break;
        log = room.chatAll;
        log.push({ id: ++room.chatSeq, from: p.id, name: p.name, team: p.isHost ? 'host' : p.team, text });
      } else {
        if (p.team == null) break;
        log = room.chat[p.team];
        log.push({ id: ++room.chatSeq, from: p.id, name: p.name, text });
      }
      if (log.length > 80) log.shift();
      break;
    }
    case 'buzz':
      if (g && p.team != null && faceoffPlayers(room)[p.team] === p.id) doBuzz(room, p.team, true);
      break;
    case 'leave':
      dropPlayer(room, p, false);
      break;
    case 'h':
      if (p.isHost) hostAction(room, m);
      break;
    default:
      return;
  }
  pushAll(room);
}

function onClose(ws) {
  const room = ws.room;
  if (!room) return;
  if (ws.display) { room.displays.delete(ws); return; }
  const p = room.players.get(ws.pid);
  if (p && p.ws === ws) {
    p.connected = false; p.ws = null;
    // Nobody picked a side yet and the game hasn't started: just forget them.
    if (!room.game && p.team == null && !p.isHost) room.players.delete(p.id);
    pushAll(room);
  }
}

/* -------------------------------------------------------- admin controls */

// The panel itself is in admin.js; this is what it can see and do in this game.
const Admin = adminControls({
  send, push: pushAll, steps: [-10, -1, 1, 10], maxName: 12, upper: true, hostWord: 'host',
  find: (room, id) => room.players.get(id),
  players: room => [...room.players.values()].map(p => ({ id: p.id, name: p.name, on: p.connected, host: p.isHost, team: p.team, tag: p.team == null ? (p.isHost ? '' : 'no team') : teamName(room, p.team) })),
  remove: (room, p) => dropPlayer(room, p, true),
  rename: (room, p, name) => { p.name = name; },
  teams: room => room.teams.map((t, i) => ({ id: i, name: teamName(room, i) })),
  setTeam(room, p, team) {
    if (p.isHost) { p.isHost = false; room.hostId = null; }
    removeFromTeams(room, p.id);
    p.team = team;
    room.teams[team].order.push(p.id);
  },
  makeHost(room, p) {
    const old = room.hostId && room.players.get(room.hostId);
    if (old) old.isHost = false;
    removeFromTeams(room, p.id);
    p.team = null; p.isHost = true; room.hostId = p.id;
  },
  scores: room => (room.game ? room.game.scores.map((v, i) => ({ id: i, name: teamName(room, i), value: v })) : null),
  addScore: (room, t, d) => hostAction(room, { a: 'adjust', team: t, delta: d }),
  controls(room) {
    const g = room.game;
    if (!g) return room.teams[0].order.length && room.teams[1].order.length && room.hostId ? [{ a: 'start', label: 'Start the game' }] : [];
    const out = [], mid = !gameDone(g);
    if (mid) out.push({ a: 'pause', label: room.paused ? 'Resume' : 'Pause' });
    if (!room.paused && room.history.length) out.push({ a: 'undo', label: 'Undo the last move' });
    if (!room.paused && g.phase === 'question') out.push({ a: 'swap', label: 'Skip this question' });
    if (!room.paused && g.phase === 'roundEnd') out.push({ a: 'next', label: 'Carry on' });
    if (mid && g.phase !== 'fm') out.push({ a: 'finish', label: 'Call it: show the winner', ask: ['Call the game?', 'It ends here and the higher score wins.', 'Show the winner'] });
    out.push({ a: 'end', label: 'End the game for everyone', danger: true, ask: ['End this game?', 'Everyone goes back to the lobby. Scores reset, teams stay.', 'End the game'] });
    return out;
  },
  run(room, a) {
    if (a === 'pause') return void setPaused(room, !room.paused);
    if (a === 'finish') { setPaused(room, false); return callGame(room); }
    hostAction(room, { a: a === 'end' ? 'endGame' : a });
  }
});

/* ------------------------------------------------------------- websocket */

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 512 * 1024 });

wss.on('connection', ws => {
  ws.isAlive = true;
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', raw => {
    let m;
    try { m = JSON.parse(raw); } catch (e) { return; }
    if (Ended.refuse(ws, m)) return;
    try { onMessage(ws, m); } catch (e) { console.error('message error', e); }
  });
  ws.on('close', () => { try { onClose(ws); } catch (e) { console.error('close error', e); } });
  ws.on('error', () => {});
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.isAlive) { ws.terminate(); continue; }
    ws.isAlive = false;
    try { ws.ping(); } catch (e) { /* ignore */ }
  }
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (now - room.touched > ROOM_IDLE_MS) { clearFmTimer(room); clearAnswerTimer(room); clearKeyAsk(room); clearTimeout(room.backupTimer); clearTimeout(room.tidyTimer); rooms.delete(code); }
  }
}, 30000);

if (require.main === module) {
  server.listen(PORT, () => console.log('Feud server running on port ' + PORT));
  // Asked to stop (an update or a restart by the host): hand every scoreboard its latest copy first.
  let stopping = false;
  const stop = () => {
    if (stopping) return; stopping = true;
    for (const room of rooms.values()) { try { clearTimeout(room.backupTimer); room.backupTimer = null; sendBackup(room); } catch (e) { /* keep going */ } }
    setTimeout(() => process.exit(0), 400);
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}

module.exports = { server, rooms, packRoom, unpackRoom, restoreRoom };
