'use strict';
/* Ending a room from the Game Night hub: the same test in every game. Run with: node test/ended.js */
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');
const WebSocket = require('ws');

const HUB = 'https://friendgamenight.onrender.com', PIN = '424242';   // a stand-in PIN; the real one only lives on Render
let pass = 0, fail = 0;
function ok(cond, label) { if (cond) pass++; else { fail++; console.log('  FAIL  ' + label); } }
const sleep = n => new Promise(r => setTimeout(r, n));
async function until(fn, label, max = 8000) {
  for (const t0 = Date.now(); Date.now() - t0 < max; await sleep(15)) if (fn()) return true;
  ok(false, 'timed out waiting for: ' + label); return false;
}
function ask(port, p, body, headers) {
  return new Promise((done, no) => {
    const req = http.request({ port, path: p, method: body === undefined ? 'GET' : 'POST', headers: headers || {} }, res => {
      let b = ''; res.on('data', d => b += d); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (e) { /* a page */ } done({ status: res.statusCode, headers: res.headers, body: b, j }); });
    });
    req.on('error', no); req.end(body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body));
  });
}
async function boot(port, pin) {
  const env = Object.assign({}, process.env, { PORT: String(port), ADMIN_PIN: pin });
  const kid = spawn(process.execPath, [path.join(__dirname, '..', 'server.js')], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  kid.log = ''; for (const s of [kid.stdout, kid.stderr]) s.on('data', d => { kid.log += d; });
  for (let i = 0; i < 400; i++) { try { if ((await ask(port, '/health')).body === 'ok') return kid; } catch (e) { /* not yet */ } await sleep(50); }
  throw new Error('the server did not start:\n' + kid.log);
}
function screen(port, first) {
  const c = { msgs: [], ws: new WebSocket('ws://localhost:' + port + '/ws'), closed: false };
  c.ws.on('open', () => c.ws.send(JSON.stringify(first)));
  c.ws.on('message', raw => { try { c.msgs.push(JSON.parse(raw)); } catch (e) { /* not ours */ } });
  c.ws.on('close', () => { c.closed = true; });
  c.ws.on('error', () => {});
  c.told = () => c.msgs.find(m => m.t === 'gnEnded');
  return c;
}

(async () => {
  let port = 20000 + Math.floor(Math.random() * 30000);
  const rooms = async () => (await ask(port, '/admin/rooms', { pin: PIN })).j.rooms;
  let kid = await boot(port, '');
  ok((await ask(port, '/admin/rooms', { pin: '' })).j.why === 'unset', 'with no PIN set, nothing opens');
  ok((await ask(port, '/admin/end', { pin: '', all: true })).j.why === 'unset', 'with no PIN set, nothing ends');
  kid.kill(); port++;   // a new port: some games take a moment to stop

  kid = await boot(port, PIN);
  try {
    // two rooms, each with a TV, and a phone in the first. (The older games say "create", the newer ones "tv".)
    const openTv = async n => {
      let tv = screen(port, { t: 'tv' });
      await sleep(250);
      if ((await rooms()).length < n) { tv.ws.close(); tv = screen(port, { t: 'create' }); await sleep(250); }
      return tv;
    };
    const tv = await openTv(1), code = (await rooms())[0].code;
    const phone = screen(port, { t: 'join', code, name: 'Test Pat' });
    await openTv(2); await sleep(500);
    let list = await rooms();
    const mine = list.find(r => r.code === code), other = list.find(r => r.code !== code);
    ok(list.length === 2 && other, 'both rooms are listed');
    ok(mine.names.some(n => /^test pat$/i.test(n)) && mine.here === 1 && mine.screens >= 1 && mine.started === false && mine.idle === 0, 'a room says who is in it: ' + JSON.stringify(mine));

    const gone = screen(port, { t: 'join', code, name: 'Test Lee' });
    await sleep(300); gone.ws.close(); await sleep(300);
    const who = (await rooms()).find(r => r.code === code).who.map(w => w.n.toLowerCase() + ':' + w.on);
    ok(who[0] === 'test pat:true' && !who.includes('test lee:true'), 'it says who is connected and who has gone: ' + who);

    // Someone watching from the hub: sees the room, changes nothing in it.
    const states = c => c.msgs.filter(m => m.t === 'state').length, seats0 = (await rooms()).length;
    const kind = tv.msgs.some(m => m.t === 'hosting') ? 'tv' : 'watch';
    const spy = screen(port, { t: kind, watch: code, code, gnSpy: true });
    await until(() => spy.msgs.some(m => m.t === 'watching') && states(spy), 'a watcher is shown the room');
    const saw = (await rooms()).find(r => r.code === code);
    ok(saw.screens === mine.screens && saw.names.length === who.length, 'a watcher is not counted as a TV or a player');
    ok(!spy.msgs.some(m => m.t === 'backup' || m.t === 'hosting' || m.t === 'created' || m.token), 'a watcher is given no keys to the room');
    const before = states(tv);
    for (const m of [{ t: 'join', code, name: 'Spy' }, { t: 'tv' }, { t: 'create' }, { t: 'host', name: 'Spy' }, { t: 'start' }, { t: 'end' }, { t: 'play' }]) spy.ws.send(JSON.stringify(m));
    await sleep(300);
    const then = await rooms();
    ok(then.length === seats0 && states(tv) === before && !then.some(r => r.names.some(n => /spy/i.test(n))), 'nothing a watcher sends reaches the game');
    const lost = screen(port, { t: kind, watch: 'QQQQ', code: 'QQQQ', gnSpy: true });
    await until(() => lost.msgs.some(m => m.why === 'noroom' || m.code === 'noroom'), 'a watcher is told when there is no such room');
    ok((await rooms()).length === seats0, 'and no room is made for it');
    ok((await ask(port, '/admin/rooms', { pin: PIN })).j.watch === true, 'the hub is told this game can be watched');

    let r = await ask(port, '/admin/end', { pin: '000000', all: true }, { origin: HUB });
    ok(r.j.ok === false && r.j.why === 'pin' && !r.j.rooms && r.headers['access-control-allow-origin'] === HUB, 'a wrong PIN ends nothing and says so to the hub');
    ok((await rooms()).length === 2, 'both rooms are still there');
    r = await ask(port, '/admin/rooms', { pin: PIN }, { origin: 'https://example.com' });
    ok(!r.headers['access-control-allow-origin'], 'another site can\'t read the answer');
    ok((await ask(port, '/admin/rooms')).status === 405 && (await ask(port, '/admin/end', 'nope')).status === 400, 'anything else is turned away');

    r = await ask(port, '/admin/end', { pin: PIN, codes: [code] });
    ok(r.j.ok && r.j.ended.join() === code && r.j.rooms.length === 1 && r.j.rooms[0].code === other.code, 'ending one room leaves the other');
    await until(() => tv.told() && phone.told() && spy.told(), 'the TV, the phone and the watcher are told');
    ok(tv.told() && tv.told().code === code, 'told which room');
    await until(() => tv.closed && phone.closed, 'both are let go');

    // the same screens coming back, as they do after a lost connection
    const backup = tv.msgs.concat(phone.msgs).reverse().find(m => m.t === 'backup') || {};
    const host = tv.msgs.find(m => m.token) || {}, seat = phone.msgs.find(m => m.token) || {};
    const back = [
      { t: 'tv', code, token: host.token }, { t: 'watch', code, token: host.token }, { t: 'restore', code, token: host.token, blob: backup.blob || 'x' },
      { t: 'rejoin', code, id: seat.id, token: seat.token }, { t: 'join', code: code.toLowerCase(), name: 'Test Pat' }, { t: 'watch', watch: code }
    ].map(m => screen(port, m));
    await until(() => back.every(c => c.told()), 'every way back is refused');
    ok((await rooms()).length === 1, 'the ended room did not come back');

    await openTv(2);
    list = await rooms();
    ok(list.length === 2 && list.every(x => x.code !== code), 'a new room can be opened');
    r = await ask(port, '/admin/end', { pin: PIN, all: true });
    ok(r.j.ended.length === 2 && r.j.rooms.length === 0, 'ending every room empties the server');

    const page = await ask(port, '/ended');
    ok(page.status === 200 && /This game was ended/.test(page.body) && page.body.includes(HUB), 'the "ended" page is there');
    ok((await ask(port, '/ended.js')).status === 200, 'the pages\' script is served');
    for (const p of ['/', '/tv']) {
      const h = (await ask(port, p)).body, at = h.indexOf('<script src="/ended.js"></script>');
      ok(at > 0 && at < h.indexOf('</head>'), p + ' loads it before the game');
    }
    for (let i = 0; i < 8; i++) r = await ask(port, '/admin/rooms', { pin: 'guess' + i });
    ok(r.j.why === 'wait' && (await ask(port, '/admin/rooms', { pin: PIN })).j.why === 'wait', 'too many wrong PINs close it for a while');
    ok(!/error/i.test(kid.log) && kid.exitCode === null, 'the server had no errors: ' + kid.log.slice(0, 600));
  } finally { kid.kill(); }
  console.log(pass + ' passed, ' + fail + ' failed (ending a room from the hub)');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
