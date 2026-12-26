'use strict';
/* The admin panel, pausing and the recap, played over real connections: `npm test`. */
process.env.ADMIN_PIN = '2468';
const assert = require('assert');
const WebSocket = require('ws');
const { server, rooms, packRoom, restoreRoom } = require('../server');
let checks = 0;
const ok = (v, what) => { checks++; assert.ok(v, what); };
const wait = ms => new Promise(r => setTimeout(r, ms));
function client(port, first) {
  return new Promise(res => {
    const ws = new WebSocket('ws://localhost:' + port + '/ws'), c = { ws, all: [], s: null, last: t => c.all.filter(m => m.t === t).pop() };
    c.send = async m => { ws.send(JSON.stringify(m)); await wait(40); };
    ws.on('message', d => { const m = JSON.parse(d); c.all.push(m); if (m.t === 'state') c.s = m.s; });
    ws.on('open', async () => { await c.send(first); res(c); });
  });
}
(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const tv = await client(port, { t: 'create' }), code = tv.last('created').code, room = rooms.get(code);
  const [host, a, b, c, d] = await Promise.all(['HOST', 'ANN', 'BOB', 'CAT', 'DAN'].map(name => client(port, { t: 'join', code, name })));
  await host.send({ t: 'host', on: true });
  for (const [x, t] of [[a, 0], [b, 1], [c, 0], [d, 1]]) await x.send({ t: 'team', team: t });
  const id = x => x.s.me.id;

  // locked until the PIN is right
  ok(a.s.adm.on === false && !a.s.adm.players, 'locked at first');
  await a.send({ t: 'a_kick', id: id(b) }); ok(room.players.has(id(b)), 'no PIN, no powers');
  for (let i = 0; i < 5; i++) await a.send({ t: 'adminPin', pin: '1111' });
  ok(/Wrong/.test(a.last('adminNo').msg), 'wrong PIN');
  await a.send({ t: 'adminPin', pin: '2468' }); ok(/minute/.test(a.last('adminNo').msg) && !a.s.adm.on, 'five wrong tries lock even the right PIN out');
  await c.send({ t: 'adminPin', pin: '2468' }); ok(c.last('adminOk') && c.s.adm.on, 'the right PIN unlocks');
  ok(!JSON.stringify(tv.s).includes('2468') && !JSON.stringify(c.s).includes('2468'), 'the PIN is never sent');
  ok(!('adm' in tv.s) && b.s.adm.on === false, 'nobody else is unlocked');

  // players
  await c.send({ t: 'a_rename', id: id(b), name: 'bo' }); ok(b.s.me.name === 'BO', 'rename');
  await c.send({ t: 'a_rename', id: id(b), name: 'ann' }); ok(b.s.me.name === 'BO' && c.last('adminSay'), 'no two the same');
  await c.send({ t: 'a_team', id: id(b), team: 0 }); ok(b.s.me.team === 0, 'move');
  await c.send({ t: 'a_team', id: id(b), team: 7 }); ok(b.s.me.team === 0, 'no such team');
  await c.send({ t: 'a_team', id: id(b), team: 1 });
  await c.send({ t: 'a_host', id: id(d) }); ok(d.s.me.isHost && !host.s.me.isHost && d.s.hostView, 'hand over the hosting');
  await c.send({ t: 'a_host', id: id(host) }); ok(host.s.me.isHost && !d.s.me.isHost, 'and back');
  await c.send({ t: 'a_kick', id: id(d), block: true }); ok(d.last('left').kicked && !room.players.size === false && c.s.adm.blocked[0] === 'dan', 'kick and block');
  const d2 = await client(port, { t: 'join', code, name: 'Dan' }); ok(!d2.last('joined') && d2.last('error'), 'a blocked name stays out');
  await c.send({ t: 'a_unblock', name: 'dan' }); await d2.send({ t: 'join', code, name: 'Dan' }); ok(d2.last('joined'), 'unblocked');

  // the game: pause, scores, recap
  await c.send({ t: 'a_do', a: 'start' }); ok(c.s.phase === 'question', 'start');
  await b.send({ t: 'pause', on: true }); ok(!b.s.paused, 'players can’t pause');
  await host.send({ t: 'pause', on: true }); ok(b.s.paused && tv.s.paused, 'the host can');
  await host.send({ t: 'h', a: 'open' }); ok(b.s.phase === 'question', 'nothing moves while paused');
  await c.send({ t: 'a_do', a: 'pause' }); ok(!b.s.paused, 'an admin can resume');
  await host.send({ t: 'h', a: 'open' }); await host.send({ t: 'h', a: 'manualBuzz', team: 1 }); await host.send({ t: 'h', a: 'reveal', idx: 0 });
  await host.send({ t: 'h', a: 'passplay', play: true });
  for (let i = 0; i < 4; i++) await host.send({ t: 'h', a: 'miss' });
  ok(b.s.phase === 'roundEnd' && b.s.game.log.length === 1 && b.s.game.log[0].team === 1 && b.s.game.log[0].how === 'defend', 'the round is in the recap');
  const was = b.s.game.scores[1]; ok(b.s.game.log[0].pts === was, 'with its points');
  await host.send({ t: 'h', a: 'undo' }); ok(room.game.log.length === 0, 'undo takes it back out'); await host.send({ t: 'h', a: 'miss' });
  await c.send({ t: 'a_score', id: 0, d: 10 }); ok(b.s.game.scores[0] === 10, 'fix a score');
  await c.send({ t: 'a_score', id: 0, d: 500 }); ok(b.s.game.scores[0] === 10, 'only by the steps on offer');
  await c.send({ t: 'a_do', a: 'finish' }); ok(b.s.phase === 'gameOver' && b.s.game.winner === (was > 10 ? 1 : 0), 'call it');

  // Fast Money: the clock stands still during a pause, and a restart keeps all of it
  await host.send({ t: 'h', a: 'fmStart' }); await host.send({ t: 'h', a: 'fmClock' });
  await host.send({ t: 'pause', on: true }); const left = b.s.game.fm.left; ok(left > 18000, 'time on the clock');
  await wait(300); await b.send({ t: 'chat', text: 'hi' }); ok(b.s.game.fm.left === left && !room.fmTimer, 'the clock stands still');
  const blob = packRoom(room); rooms.delete(code);
  const back = restoreRoom(blob, code, room.adminToken, 0);
  ok(back && back.paused.left === left && [...back.players.values()].some(p => p.admin), 'a restart keeps the pause and the admin');
  rooms.set(code, room);
  await host.send({ t: 'pause', on: false }); ok(b.s.game.fm.left > left - 400 && room.fmTimer, 'and runs on after');
  await c.send({ t: 'adminOff' }); ok(!c.s.adm.on, 'lock again');
  console.log(checks + ' checks passed'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
