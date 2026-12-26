/* Guided setup: walks a first-time host through starting a game. The same file in every game.
   Add it after the page's own script, on the phone page and the TV page:
     <script src="/guide.js" data-id="feud" data-host="must"></script>
   data-id     the game's short name on the Game Night hub (its id in games.js)
   data-host   must = a host runs the game and doesn't play · may = a host is optional
               leave it out = the first player in is in charge
   data-phone  off = no card on phones (for a game whose lobby already walks the host through)

   TV page: a full-screen guide over the lobby. First the person in charge scans in, then everyone
   else, and it leaves by itself when the game starts. "Skip the walkthrough" is remembered.
   Phone page: a card at the bottom of the lobby with the next thing to do. Its buttons press the
   lobby's own buttons, so the game's rules about who may start, and when, stay where they are.

   It only reads window.__S (the latest state the page got) and presses buttons that are already there. */
(function () {
  'use strict';
  var me = document.currentScript, ID = me.getAttribute('data-id') || '', HOST = me.getAttribute('data-host') || '';
  var HUB = 'https://friendgamenight.onrender.com/';
  var START = '[data-act="start"],[data-a="start"],[data-a="h"][data-v="start"]';
  var BE = '[data-a="behost"]', PLAY = '[data-a="play"]';
  var query = new URLSearchParams(location.search);
  var tv = /^\/tv\b/.test(location.pathname);
  if (query.has('frame')) return;                       // the hidden or view-only board inside a phone
  if (!tv && me.getAttribute('data-phone') === 'off') return;

  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var put = function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var seen = function (sel) {
    var list = document.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) if (!list[i].closest('#gng') && list[i].getClientRects().length) return list[i];
    return null;
  };
  var names = function (list) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]; };

  /* ------------------------------------------- reading the game's state */

  // The games keep their lobbies in a few different shapes. This is the one shape the guide uses.
  function read() {
    var S = window.__S;
    if (!S || !S.code || (S.phase !== 'lobby' && S.phase !== 'setup')) return null;
    var list = S.everyone || S.players;
    if (!list) list = (S.teams || []).reduce(function (all, t) { return all.concat(t.players || []); }, []);
    var people = list.filter(function (p) { return p && !p.bot; });
    var loose = S.loose || [], host = HOST ? S.host : null, you = S.me || S.you || null;
    var boss = host;
    if (!boss && HOST !== 'must') {
      var id = S.captainId || S.hostId || S.captain;
      boss = people.filter(function (p) { return p.id === id; })[0] || people[0] || null;
    }
    return {
      S: S, code: S.code, you: you, host: host, boss: boss, people: people, loose: loose,
      all: (host ? [host] : []).concat(people, loose.filter(function (p) { return !people.some(function (q) { return q.id === p.id; }); })),
      waiting: missing(S, people, loose)
    };
  }
  // Why the game can't start yet, in words, or '' when it can.
  function missing(S, people, loose) {
    if (typeof S.startError === 'string') return S.startError;
    if (S.loose) {
      var empty = S.teams.filter(function (t) { return !t.players.length; });
      if (!empty.length) return '';
      return loose.length ? names(loose.map(function (p) { return p.name; })) + (loose.length > 1 ? ' still need' : ' still needs') + ' to tap a team to join it.'
        : (empty.length > 1 ? 'Each team needs' : empty[0].name + ' needs') + ' at least one player.';
    }
    var need = (S.minPlayers || 1) - (S.players || []).length;
    if (need <= 0) return '';
    return HOST ? 'Someone needs to join as a player.' : 'You need ' + need + ' more player' + (need > 1 ? 's' : '') + ', or a bot.';
  }

  var css = document.createElement('style');
  css.textContent =
    '#gng,#gng *{box-sizing:border-box}#gng{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;letter-spacing:normal;text-transform:none;line-height:1.35;text-align:left}' +
    '#gng h2,#gng p,#gng ol{margin:0;padding:0;font-family:inherit;text-shadow:none}#gng h2{line-height:1.1;font-weight:800;letter-spacing:-.01em;color:#fff}' +
    '#gng button,#gng a.gng-b{appearance:none;font:inherit;font-weight:700;border:0;border-radius:.75em;cursor:pointer;text-align:center;text-decoration:none;text-transform:none;letter-spacing:normal;margin:0}' +
    '#gng button:focus-visible,#gng a:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '#gng .gng-go{background:#f7c948;color:#17130a}#gng .gng-alt{background:#2c3158;color:#fff}#gng .gng-quiet{background:none;color:#c3c8e6}' +
    // TV
    '#gng.gng-is-tv{position:fixed;inset:0;z-index:9980;background:#0d1024;color:#e6e8f7;font-size:calc(min(1vw,1.78vh)*1.25);display:grid;grid-template-rows:1fr auto;padding:3.4em 3.6em 1.8em}' +
    '#gng .gng-main{display:grid;grid-template-columns:auto 1fr;gap:3.6em;align-items:center;min-height:0}' +
    '#gng .gng-qr{background:#fff;color:#0d1024;border-radius:1.4em;padding:1.6em 1.6em 1em;text-align:center}' +
    '#gng .gng-qr img{display:block;width:21em;height:21em}' +
    '#gng .gng-qr p{font-size:1.1em;margin-top:.7em}#gng .gng-qr b{display:block;font-size:3.6em;line-height:1.15;letter-spacing:.14em;margin-right:-.14em;font-weight:800}' +
    '#gng.gng-is-tv .gng-step{font-size:1.45em;font-weight:700;color:#f7c948}' +
    '#gng.gng-is-tv h2{font-size:4em;margin:.16em 0 .45em;text-wrap:balance}' +
    '#gng.gng-is-tv ol{list-style:none;counter-reset:n;display:grid;gap:.6em;font-size:1.75em}' +
    '#gng.gng-is-tv li{counter-increment:n;display:grid;grid-template-columns:1.6em 1fr;margin:0}#gng.gng-is-tv li::before{content:counter(n) ".";font-weight:800;color:#f7c948}' +
    '#gng.gng-is-tv li b{color:#fff}' +
    '#gng .gng-in{display:flex;flex-wrap:wrap;gap:.5em;font-size:1.6em;margin:.1em 0 .9em;max-height:7.2em;overflow:hidden}' +
    '#gng .gng-in span{background:#2c3158;color:#fff;border-radius:.5em;padding:.25em .7em;font-weight:700}#gng .gng-in .boss{background:#f7c948;color:#17130a}' +
    '#gng .gng-now{font-size:1.75em;color:#fff;margin-top:1em;padding-top:.9em;border-top:2px solid #353b68}' +
    '#gng .gng-foot{display:flex;gap:1em;align-items:center;justify-content:flex-end;margin-top:1.4em}#gng .gng-foot button{font-size:1.1em;padding:.65em 1.1em}' +
    // phone used as the TV, before anything else
    '#gng.gng-is-ask{position:fixed;inset:0;z-index:9981;overflow:auto;background:#0d1024;color:#e6e8f7;font-size:17px;padding:max(24px,env(safe-area-inset-top)) 22px 28px;display:grid;place-items:center}' +
    // (the TV page is laid out wider than a phone, so it steps aside while this shows)
    'html.gng-asking,html.gng-asking body{width:auto!important;height:auto!important;min-width:0!important;transform:none!important;overflow:hidden!important}html.gng-asking body>*:not(#gng){display:none!important}' +
    '#gng.gng-is-ask>div{max-width:440px;width:100%;display:grid;gap:14px}#gng.gng-is-ask h2{font-size:29px}#gng.gng-is-ask .gng-b{display:block;width:100%;padding:15px 16px}' +
    // phone card (under every game's menus, sheets and questions, which start at 40)
    '#gng.gng-is-card{position:fixed;z-index:39;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));max-width:480px;margin:0 auto;background:#171a33;color:#d6d9ee;border-radius:18px;padding:14px 16px 16px;font-size:16px;' +
      'box-shadow:0 0 0 1.5px #4a5190,0 14px 40px rgba(0,0,0,.55)}' +
    '#gng.gng-is-card h2{font-size:20px;padding-right:64px}#gng.gng-is-card p{margin-top:5px}#gng.gng-is-card .gng-row{display:grid;gap:9px;margin-top:12px}#gng.gng-is-card .gng-row button{padding:13px 14px;font-size:17px;width:100%}' +
    '#gng.gng-is-card .gng-hide{position:absolute;right:6px;top:6px;padding:10px 12px;font-size:14px}' +
    '#gng.gng-is-pill{position:fixed;z-index:39;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));font-size:15px}#gng.gng-is-pill button{padding:11px 18px;background:#171a33;color:#fff;box-shadow:0 0 0 1.5px #4a5190,0 6px 20px rgba(0,0,0,.45);border-radius:999px}' +
    '#gng.gng-is-pill.gng-is-big{left:16px;transform:none;opacity:.75}#gng.gng-is-pill.gng-is-big:hover,#gng.gng-is-pill.gng-is-big:focus-within{opacity:1}#gng.gng-is-pill.gng-is-big button{padding:8px 14px;font-size:14px}';
  document.head.appendChild(css);

  var box = document.createElement('div'), last = '';
  box.id = 'gng';
  function paint(cls, html) {
    var key = cls + '|' + html;
    if (key !== last) {
      last = key;
      var had = box.contains(document.activeElement) && document.activeElement.getAttribute('data-g');
      box.className = cls; box.innerHTML = html;
      if (had) { var b = box.querySelector('[data-g="' + had + '"]'); if (b) b.focus({ preventScroll: true }); }
    }
    if (!box.parentNode) document.body.appendChild(box);
  }
  function clear() { last = ''; if (box.parentNode) box.parentNode.removeChild(box); }
  // The page underneath has its own shortcuts (Space starts a game): keep presses in here to itself.
  ['pointerdown', 'touchstart', 'mousedown', 'keydown', 'keyup'].forEach(function (t) { box.addEventListener(t, function (e) { e.stopPropagation(); }); });
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-g]');
    e.stopPropagation();
    if (b && DO[b.getAttribute('data-g')]) { DO[b.getAttribute('data-g')](); tick(); }
  });
  function press(sel) { var b = seen(sel); if (b && !b.disabled) b.click(); }

  var DO, tick;

  /* ---------------------------------------------------------------- TV */

  if (tv) {
    if (query.get('guide') === '0') put('gn-guide', 'off');
    if (query.get('guide') === '1') put('gn-guide', 'on');
    var small = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600;
    var alone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    var ask = small && window === window.top && !alone;   // someone opened the TV page on a phone, in its browser
    var shut = '';                                        // the room whose guide was closed to look at the lobby
    var canFull = document.fullscreenEnabled && document.documentElement.requestFullscreen;

    DO = {
      here: function () {
        ask = false;
        if (canFull) document.documentElement.requestFullscreen().then(function () { return screen.orientation.lock('landscape'); }).catch(function () { /* it stays as it is */ });
      },
      full: function () { document.documentElement.requestFullscreen().catch(function () { /* not allowed here */ }); },
      close: function () { shut = window.__S && window.__S.code; },
      skip: function () { put('gn-guide', 'off'); },
      open: function () { put('gn-guide', 'on'); shut = ''; }
    };

    var tvGuide = function (R) {
      var link = location.origin + '/?code=' + R.code, first = !R.boss || (HOST === 'may' && !R.host && !R.people.length), h;
      var qr = '<div class="gng-qr"><img alt="QR code to join" src="/qr.svg?u=' + encodeURIComponent(link) + '"><p>or go to <strong>' + esc(location.host) + '</strong></p><b>' + esc(R.code) + '</b></div>';
      if (first) {
        var who = R.all.length ? names(R.all.map(function (p) { return p.name; })) : '';
        h = '<p class="gng-step">Step 1 of 2</p><h2>' + (HOST === 'must' ? 'The host goes first' : HOST === 'may' ? 'One person goes first' : 'Whoever is running this goes first') + '</h2><ol>' +
          '<li><span>On <b>your own phone</b>, open the camera and point it at this code.</span></li>' +
          '<li><span>Tap the link that pops up. Type your name and tap the button under it.</span></li>' +
          (HOST === 'must' ? '<li><span>Tap <b>I’m the host</b>. You read the questions, so you don’t join a team.</span></li>'
            : HOST === 'may' ? '<li><span>Tap <b>I’m the host</b> to run the game, or <b>I’m playing</b> to let the TV run it.</span></li>'
            : '<li><span>That’s it. The first person in is in charge.</span></li>') + '</ol>' +
          (who ? '<p class="gng-now">' + esc(who) + (R.all.length > 1 ? ' are in. One of you needs to tap ' : ' is in. Look at your phone and tap ') + (HOST === 'must' ? 'I’m the host.' : 'I’m the host or I’m playing.') + '</p>' : '');
      } else {
        var boss = R.boss.name;
        h = '<p class="gng-step">Step 2 of 2</p><h2>Now everybody else</h2>' +
          '<div class="gng-in">' + R.all.slice(0, 24).map(function (p) { return '<span' + (p.id === R.boss.id ? ' class="boss"' : '') + '>' + esc(p.name) + (p.id === R.boss.id ? (R.host ? ' · host' : ' · in charge') : '') + '</span>'; }).join('') + '</div>' +
          '<ol><li><span>Point your phone’s camera at this code and tap the link.</span></li>' +
          '<li><span>Type your name' + (R.S.loose ? ', then <b>pick a team</b>' : HOST ? ', then tap <b>I’m playing</b>' : '') + '.</span></li></ol>' +
          '<p class="gng-now">' + (R.waiting ? esc(R.waiting) : 'Everybody in? <b>' + esc(boss) + '</b>, tap <b>start</b> on your phone.') + '</p>';
      }
      return '<div class="gng-main">' + qr + '<div>' + h + '</div></div><div class="gng-foot">' +
        '<button class="gng-quiet" data-g="skip">Skip the walkthrough</button>' +
        (canFull && !document.fullscreenElement && window === window.top ? '<button class="gng-go" data-g="full">Fill the screen</button>' : '') +
        '<button class="gng-alt" data-g="close">See the lobby and settings</button></div>';
    };

    tick = function () {
      document.documentElement.classList.toggle('gng-asking', ask);
      if (ask) {
        return paint('gng-is-ask', '<div><h2>This is the TV screen, and you’re on a phone</h2>' +
          '<p>A laptop plugged into the TV is the easiest way to show it. A phone works too, but it can’t also be a player or the host.</p>' +
          '<a class="gng-b gng-go" href="' + HUB + '#tv-' + esc(ID) + '">Set this phone up as the TV</a>' +
          '<a class="gng-b gng-alt" href="/">I want to join or host the game</a>' +
          '<button class="gng-b gng-quiet" data-g="here">Open it here anyway</button></div>');
      }
      var R = read();
      if (!R || R.S.phones || (R.S.hostKind && R.S.hostKind !== 'tv')) return clear();
      if (get('gn-guide') === 'off' || shut === R.code) return paint('gng-is-pill gng-is-big', '<button data-g="open">Walk me through setup</button>');
      paint('gng-is-tv', tvGuide(R));
    };
  } else {

    /* ------------------------------------------------------------- phone */

    var playing = '';          // the room where this person said they're only playing
    var room = 0;              // how much space the page was given at the bottom, so the card covers nothing
    DO = {
      host: function () { press(BE); },
      play: function () { playing = window.__S.code; press(PLAY); },
      start: function () { press(START); },
      hide: function () { put('gn-guide', 'off'); },
      open: function () { put('gn-guide', 'on'); }
    };

    var card = function (R) {
      var you = R.you, start = seen(START), html = '';
      if (HOST && !you.isHost && (!R.host || !R.host.on)) {
        if (you.team != null || you.playing || playing === R.code) {
          if (!start) return '';
        } else {
          return '<h2>Are you the host?</h2><p>' + (HOST === 'must'
            ? 'The host reads the questions and runs the game from their phone. Everyone else plays.'
            : 'A host runs the game and doesn’t play. No host is fine too: the TV runs it.') + '</p>' +
            '<div class="gng-row"><button class="gng-go" data-g="host">I’m the host</button><button class="gng-alt" data-g="play">I’m playing</button></div>';
        }
      }
      if (!start) return '';
      var noTv = R.S.phones || R.S.tvOn === false || R.S.tv === false;
      html = '<h2>' + (you.isHost ? 'You’re the host' : 'You’re in charge') + '</h2>';
      if (start.disabled) {
        html += '<p>Next, get everyone in. ' + (noTv ? 'Send them the code <strong>' + esc(R.code) + '</strong>.' : 'They scan the code on the TV.') + '</p>' + (R.waiting ? '<p>' + esc(R.waiting) + '</p>' : '');
      } else {
        var n = R.people.length;
        html += '<p>' + (n > 1 || HOST ? n + (n === 1 ? ' player is' : ' players are') + ' in. When that’s everybody, start.' : 'Wait for your friends, or start now on your own.') +
          (HOST === 'must' ? ' Keep this phone to yourself: it shows the answers.' : '') + '</p>' +
          '<div class="gng-row"><button class="gng-go" data-g="start">' + esc(start.textContent.trim()) + '</button></div>';
      }
      return html;
    };

    var space = function (px) { if (px !== room) { room = px; document.body.style.paddingBottom = px ? px + 'px' : ''; } };
    tick = function () {
      var R = read(), form = seen('#code'), typing = document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
      var html = R && R.you && !form && !typing ? card(R) : '';
      if (!html) { clear(); return space(0); }
      if (get('gn-guide') === 'off') { paint('gng-is-pill', '<button data-g="open">What do I do next?</button>'); return space(64); }
      paint('gng-is-card', html + '<button class="gng-quiet gng-hide" data-g="hide">Hide</button>');
      space(box.offsetHeight + 24);
    };
  }

  tick();
  setInterval(tick, 300);
})();
