/* The page's half of ending a room from the Game Night hub (the server's half is ended-rooms.js).
   The same file is in every game, and loads before the game's own scripts.

   When the server says this room was ended, the page forgets it, so that it doesn't bring the room
   back from its own backup, and shows a page that says so. Saved games, names and profiles stay. */
(function () {
  'use strict';
  var Native = window.WebSocket, over = false;
  if (!Native) return;

  // Watching a game from the hub's "Manage running games" panel: /tv?watch=ABCD, in a frame. Whatever this page
  // asks for first, it asks to watch that room instead. After that nothing it says is sent, so it can't start,
  // change or bring back a game, and nothing is written down here. The hub is told how it is going.
  var spy = /^\/tv/.test(window.location.pathname) && (new URLSearchParams(window.location.search).get('watch') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  var seen = false, tries = 0;
  function tellHub(what) { if (window.parent !== window) window.parent.postMessage({ gnWatch: what, code: spy }, '*'); }
  if (spy) {
    try { Storage.prototype.setItem = function () {}; } catch (e) { /* fine */ }
    try { window.speechSynthesis.speak = function () {}; } catch (e) { /* no speech */ }
    var css = document.createElement('style');
    css.textContent = '#gn-home, #gng { display: none !important; }';
    document.head.appendChild(css);
  }

  // Keys that remember the room you are in. Anything else a game keeps is left alone.
  var ROOM_KEY = /(^|\.)(tv|me|seat|backup|backups|tvBackup)$/;

  function forget(box, code) {
    var keys = [], i;
    for (i = 0; i < box.length; i++) keys.push(box.key(i));
    keys.forEach(function (k) {
      if (!ROOM_KEY.test(k)) return;
      var v = box.getItem(k), o = v;
      try { o = JSON.parse(v); } catch (e) { /* plain text */ }
      if (o === code || (o && (o.code === code || o.room === code))) return box.removeItem(k);
      if (o && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, code)) {
        delete o[code];
        box.setItem(k, JSON.stringify(o));
      }
    });
  }

  function leave(code) {
    if (over) return;
    over = true;
    if (spy) return tellHub('gone');
    ['localStorage', 'sessionStorage'].forEach(function (name) { try { forget(window[name], code); } catch (e) { /* storage is off */ } });
    // Nothing on this page may write the room down again on its way out.
    try { Storage.prototype.setItem = function () {}; } catch (e) { /* fine */ }
    window.location.replace('/ended' + (/^\/tv/.test(window.location.pathname) ? '?tv=1' : ''));
  }

  window.WebSocket = class extends Native {
    constructor(url, protocols) {
      if (protocols === undefined) super(url); else super(url, protocols);
      this.addEventListener('message', function (e) {
        if (over) return e.stopImmediatePropagation();
        if (spy && typeof e.data === 'string' && !this.gnWatching(e.data)) return e.stopImmediatePropagation();
        if (typeof e.data !== 'string' || e.data.length > 200 || e.data.indexOf('"gnEnded"') < 0) return;
        var m = null;
        try { m = JSON.parse(e.data); } catch (err) { return; }
        if (!m || m.t !== 'gnEnded') return;
        e.stopImmediatePropagation();
        leave(m.code);
      });
    }
    send(data) {
      if (!spy) return super.send(data);
      var m = null;
      try { m = JSON.parse(data); } catch (e) { return; }
      if (!m || over) return;
      if (m.t === 'ping') return super.send(data);
      if (m.t === 'tv' || m.t === 'create') return this.gnAsk(m.t === 'tv' ? 'tv' : 'watch');
      if (m.t === 'watch' || m.t === 'restore') return this.gnAsk('watch');
    }
    gnAsk(t) {
      this.gnT = t;
      if (this.readyState === 1) super.send(JSON.stringify({ t: t, watch: spy, code: spy, gnSpy: true }));
    }
    gnSeen() { tries = 0; if (!seen) { seen = true; tellHub('on'); } return true; }
    // False keeps a message from the page: the room isn't there (yet: a restarted server gets it back from its TV).
    gnWatching(data) {
      if (data.length > 400) return this.gnSeen();
      var m = null, me = this;
      try { m = JSON.parse(data); } catch (e) { return true; }
      if (!m || (m.why !== 'noroom' && m.code !== 'noroom')) return !m || m.t !== 'state' || this.gnSeen();
      if (!seen || tries++ >= 12) { over = true; tellHub('gone'); } else setTimeout(function () { me.gnAsk(me.gnT); }, 2500);
      return false;
    }
  };
})();
