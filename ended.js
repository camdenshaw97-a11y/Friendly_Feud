/* The page's half of ending a room from the Game Night hub (the server's half is ended-rooms.js).
   The same file is in every game, and loads before the game's own scripts.

   When the server says this room was ended, the page forgets it, so that it doesn't bring the room
   back from its own backup, and shows a page that says so. Saved games, names and profiles stay. */
(function () {
  'use strict';
  var Native = window.WebSocket, over = false;
  if (!Native) return;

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
        if (typeof e.data !== 'string' || e.data.length > 200 || e.data.indexOf('"gnEnded"') < 0) return;
        var m = null;
        try { m = JSON.parse(e.data); } catch (err) { return; }
        if (!m || m.t !== 'gnEnded') return;
        e.stopImmediatePropagation();
        leave(m.code);
      });
    }
  };
})();
