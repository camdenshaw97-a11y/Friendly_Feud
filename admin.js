'use strict';
/*
 * Admin controls: the server half of the panel every newer Game Night game has.
 * The same file is in each of the earlier games; what differs from game to game is the `cfg`
 * the game hands in (see the bottom of server.js). party.js is the phone half.
 *
 * A phone unlocks the panel with a PIN. The PIN is set on the server (Render: Environment,
 * ADMIN_PIN) and never written into the code. With no ADMIN_PIN set, the panel stays locked.
 *
 * cfg:
 *   send(ws, msg), push(room)
 *   players(room)   -> [{ id, name, on, tag, team, host }]   everyone in the room, in list order
 *   find(room, id)  -> the player object, or undefined
 *   remove(room, p)                                          take them out, mid-game or not
 *   rename(room, p, name)  maxName  upper
 *   controls(room)  -> [{ a, label, danger, ask: [title, text, yes] }]   buttons for right now
 *   run(room, a, p) -> optional text to show if it could not be done
 *   scores(room)    -> null or [{ id, name, value, color }]   steps: [-10, -1, 1, 10]
 *   addScore(room, id, d)
 *   teams(room)     -> null or [{ id, name, color }]          setTeam(room, p, team) -> false if not allowed
 *   makeHost(room, p) -> false if not allowed                 hostWord: 'host' or 'captain'
 */
const crypto = require('crypto');

const PIN_HASH = process.env.ADMIN_PIN ? crypto.createHash('sha256').update(String(process.env.ADMIN_PIN).trim()).digest() : null;
const PIN_TRIES = 5, PIN_LOCK_MS = 60 * 1000, ROOM_PIN_TRIES = 20, ROOM_PIN_LOCK_MS = 10 * 60 * 1000;

function pinMatches(pin) {
  if (!PIN_HASH) return false;
  const h = crypto.createHash('sha256').update(String(pin == null ? '' : pin).trim()).digest();
  return crypto.timingSafeEqual(h, PIN_HASH);
}

const key = name => String(name || '').trim().toLowerCase();

module.exports = function adminControls(cfg) {
  const blocked = room => room.blocked || (room.blocked = []);

  function unlock(ws, room, p, pin) {
    const now = Date.now(), no = msg => cfg.send(ws, { t: 'adminNo', msg });
    room.pinFails = (room.pinFails || []).filter(t => now - t < ROOM_PIN_LOCK_MS);
    if (!PIN_HASH) return no('Admin controls aren’t set up on this server yet.');
    if (p.pinLockUntil && now < p.pinLockUntil) return no('Too many wrong tries. Wait a minute.');
    if (room.pinFails.length >= ROOM_PIN_TRIES) return no('Too many wrong tries in this game. Wait ten minutes.');
    if (!pinMatches(pin)) {
      room.pinFails.push(now); p.pinFails = (p.pinFails || 0) + 1;
      if (p.pinFails >= PIN_TRIES) { p.pinFails = 0; p.pinLockUntil = now + PIN_LOCK_MS; }
      return no('Wrong PIN.');
    }
    p.admin = true; p.pinFails = 0;
    cfg.push(room);                          // the phone gets its admin view first, then the go-ahead
    cfg.send(ws, { t: 'adminOk' });
  }

  function act(ws, room, me, m) {
    const say = msg => cfg.send(ws, { t: 'adminSay', msg });
    const target = m.id != null ? cfg.find(room, String(m.id)) : null;
    if (m.t === 'a_do') {
      const c = cfg.controls(room).find(x => x.a === m.a);
      if (!c) return;                        // that moment has passed
      const msg = cfg.run(room, m.a, me);
      if (msg) say(msg);
    } else if (m.t === 'a_score') {
      const d = Number(m.d), row = (cfg.scores(room) || []).find(s => String(s.id) === String(m.id));
      if (!row || !cfg.steps.includes(d)) return;
      cfg.addScore(room, row.id, d);
    } else if (!target && m.t !== 'a_unblock') {
      return;
    } else if (m.t === 'a_kick') {
      const name = key(target.name);
      if (m.block && !blocked(room).includes(name)) blocked(room).push(name);
      cfg.remove(room, target);
    } else if (m.t === 'a_host') {
      if (!cfg.makeHost || cfg.makeHost(room, target) === false) return say('Not right now.');
    } else if (m.t === 'a_team') {
      if (!cfg.teams || !(cfg.teams(room) || []).some(t => t.id === m.team)) return;
      if (cfg.setTeam(room, target, m.team) === false) return say('They can’t switch teams right now.');
    } else if (m.t === 'a_rename') {
      let name = String(m.name || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, cfg.maxName);
      if (cfg.upper) name = name.toUpperCase();
      if (!name) return;
      if (cfg.players(room).some(x => x.id !== target.id && key(x.name) === key(name))) return say('Someone is already called ' + name + '.');
      cfg.rename(room, target, name);
    } else if (m.t === 'a_unblock') {
      room.blocked = blocked(room).filter(n => n !== key(m.name));
    } else return;
    cfg.push(room);
  }

  return {
    // Every message from a phone goes past here first. True means it was ours.
    handle(ws, room, p, m) {
      if (m.t === 'adminPin') { unlock(ws, room, p, m.pin); return true; }
      if (m.t === 'adminOff') { p.admin = false; cfg.push(room); return true; }
      if (m.t.startsWith('a_')) { if (p.admin) act(ws, room, p, m); return true; }
      return false;
    },
    // What a phone is told: just "locked" unless it has been unlocked.
    view(room, p) {
      if (!p.admin) return { on: false };
      return {
        on: true, controls: cfg.controls(room), scores: cfg.scores(room), steps: cfg.steps, players: cfg.players(room),
        teams: cfg.teams ? cfg.teams(room) : null, hostWord: cfg.makeHost ? cfg.hostWord : null, maxName: cfg.maxName, blocked: blocked(room)
      };
    },
    blocks: (room, name) => blocked(room).includes(key(name))
  };
};
