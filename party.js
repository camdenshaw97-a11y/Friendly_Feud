/*
 * The "?" and "≡" buttons in the top bar, the menu, How to play, the pop-up sheets, the paused
 * screen and the admin panel. The same file is in each of the earlier games, so they all work the
 * way the newer ones do. Each game sets its own colours and fonts with the --pt-… variables.
 * admin.js is the server half of the admin panel.
 *
 * var P = Party({ state, send, toast, title, version, help, sound, items, paused, inGame, leaveText })
 *   P.buttons()    the two buttons, as HTML, for a top bar
 *   P.message(m)   hand it every message from the server; true if it was the admin panel's
 *   P.refresh()    after every new state
 *   P.sheet / P.ask / P.close / P.closeAll
 */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var css = document.createElement('style');
  css.textContent =
    '.pt-btn{flex:none;display:inline-grid;place-items:center;width:34px;height:34px;padding:0;border-radius:11px;border:2px solid var(--pt-edge);background:var(--pt-panel);color:var(--pt-text);font:800 17px/1 var(--pt-font);cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.pt-btn:active{transform:translateY(2px)}.pt-bar{display:flex;align-items:center;gap:6px;flex:none}' +
    '.pt-wrap{position:fixed;inset:0;z-index:1200;display:flex;align-items:flex-end;justify-content:center;background:rgba(3,4,14,.7);animation:ptFade .16s ease-out;font:16px/1.4 var(--pt-font);color:var(--pt-text)}' +
    '.pt-sheet{display:flex;flex-direction:column;width:100%;max-width:520px;max-height:88vh;max-height:88dvh;box-sizing:border-box;background:var(--pt-bg);border:3px solid var(--pt-ink);border-bottom:0;border-radius:var(--pt-r,20px) var(--pt-r,20px) 0 0;box-shadow:inset 0 0 0 2px var(--pt-edge);animation:ptUp .22s cubic-bezier(.2,.9,.3,1)}' +
    '.pt-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:15px 16px 8px}' +
    '.pt-head h3{margin:0;font:400 24px/1.1 var(--pt-display);letter-spacing:.03em;color:var(--pt-hi);text-transform:var(--pt-case,none);overflow-wrap:anywhere}' +
    '.pt-body{overflow-y:auto;-webkit-overflow-scrolling:touch;padding:4px 16px calc(18px + env(safe-area-inset-bottom))}' +
    '.pt-body p{margin:.3em 0 .8em;color:var(--pt-muted)}' +
    '.pt-stack{display:flex;flex-direction:column;gap:10px}' +
    '.pt-b{display:flex;align-items:center;justify-content:center;gap:.4em;box-sizing:border-box;width:100%;min-height:48px;padding:.7em 1em;border:3px solid var(--pt-ink);border-radius:var(--pt-br,14px);background:var(--pt-panel);color:var(--pt-text);font:800 16px/1.2 var(--pt-font);text-align:center;cursor:pointer;box-shadow:0 4px 0 var(--pt-ink);transition:transform .06s,box-shadow .06s;-webkit-tap-highlight-color:transparent}' +
    '.pt-b:active:not(:disabled){transform:translateY(3px);box-shadow:0 1px 0 var(--pt-ink)}.pt-b:disabled{opacity:.45}' +
    '.pt-b.hi{background:var(--pt-hi);color:var(--pt-hi-ink)}.pt-b.bad{background:var(--pt-bad);color:#fff}.pt-b.no{background:transparent;border-color:var(--pt-edge);box-shadow:none;color:var(--pt-muted)}' +
    '.pt-b.sm{width:auto;min-height:40px;padding:.45em .8em;font-size:14px;border-radius:11px;border-width:2px;box-shadow:0 3px 0 var(--pt-ink)}.pt-b.sm.no{box-shadow:none}' +
    '.pt-b.on{box-shadow:inset 0 0 0 3px var(--pt-hi)}' +
    '.pt-two{display:flex;gap:10px;margin-top:14px}.pt-two>*{flex:1}' +
    '.pt-in{display:block;box-sizing:border-box;width:100%;margin:6px 0;padding:.6em .7em;border:3px solid var(--pt-ink);border-radius:12px;background:#fff7e8;color:#14101c;font:700 18px var(--pt-font)}' +
    '.pt-in.pin{font-size:24px;letter-spacing:.4em;text-align:center}.pt-err{min-height:1.4em;font-weight:700;color:#ff9d98}' +
    '.pt-sec{margin:0 0 18px}.pt-lab{margin:0 0 8px;font:800 12px/1.3 var(--pt-font);letter-spacing:.12em;text-transform:uppercase;color:var(--pt-muted)}' +
    '.pt-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pt-grid .pt-b{width:100%}' +
    '.pt-row{display:flex;flex-direction:column;gap:8px;padding:10px 0;border-bottom:1px solid var(--pt-edge)}.pt-row:last-child{border-bottom:0}' +
    '.pt-row.line{flex-direction:row;align-items:center;justify-content:space-between}' +
    '.pt-name{min-width:0;font-weight:800;overflow-wrap:anywhere}.pt-name.off{opacity:.55}.pt-name small{margin-left:.4em;font-weight:600;font-size:13px;color:var(--pt-muted)}' +
    '.pt-name i{display:inline-block;width:.7em;height:.7em;margin-right:.45em;border-radius:50%;border:2px solid var(--pt-ink);background:var(--c);vertical-align:-.05em}' +
    '.pt-acts{display:flex;flex-wrap:wrap;gap:7px}.pt-acts .pt-b{padding:.45em .65em;font-size:13px}.pt-val{min-width:2.2em;text-align:center;font:400 24px/1 var(--pt-display);color:var(--pt-hi)}' +
    '.pt-help h4{margin:1.1em 0 .3em;font:400 19px/1.2 var(--pt-display);letter-spacing:.03em;color:var(--pt-hi);text-transform:var(--pt-case,none)}.pt-help h4:first-child{margin-top:.2em}' +
    '.pt-help ol,.pt-help ul{margin:.3em 0;padding-left:1.3em}.pt-help li{margin:.35em 0;line-height:1.4}' +
    // The first-time-host card (guide.js) floats above everything, so it steps aside while a sheet or a question is open.
    'body:has(.pt-wrap) #gng.gng-is-card,body:has(.pt-wrap) #gng.gng-is-pill,body:has(.dlg-back) #gng.gng-is-card,body:has(.dlg-back) #gng.gng-is-pill{visibility:hidden}' +
    '#pt-pause{position:fixed;inset:0;z-index:1100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;background:rgba(3,4,14,.86);color:var(--pt-text);font:600 17px/1.4 var(--pt-font);animation:ptFade .2s}' +
    '#pt-pause b{font:400 54px/1 var(--pt-display);letter-spacing:.04em;color:var(--pt-hi);text-shadow:0 4px 0 var(--pt-ink)}#pt-pause .pt-b{max-width:280px}' +
    '#pt-pause .pt-bar{position:absolute;right:12px;top:calc(10px + env(safe-area-inset-top))}' +
    '@keyframes ptFade{from{opacity:0}}@keyframes ptUp{from{transform:translateY(60%);opacity:.4}}';
  document.head.appendChild(css);

  window.Party = function (o) {
    var P = {}, adminWrap = null, adminLast = '';
    function S() { return o.state(); }
    function adm() { var s = S(); return (s && s.adm) || { on: false }; }

    P.close = function (w) { if (!w) return; if (w === adminWrap) { adminWrap = null; adminLast = ''; } w.remove(); };
    P.closeAll = function () { document.querySelectorAll('.pt-wrap').forEach(P.close); };
    P.sheet = function (html, title, cls) {
      var w = document.createElement('div');
      w.className = 'pt-wrap';
      w.innerHTML = '<div class="pt-sheet ' + (cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="pt-head"><h3>' + esc(title) + '</h3><button type="button" class="pt-btn" data-x aria-label="Close">✕</button></div><div class="pt-body">' + html + '</div></div>';
      w.addEventListener('click', function (e) { if (e.target === w || e.target.closest('[data-x]')) P.close(w); });
      document.body.appendChild(w);
      return w;
    };
    P.ask = function (title, text, yes, onYes, bad) {
      var w = P.sheet('<p>' + esc(text) + '</p><div class="pt-two"><button type="button" class="pt-b no" data-x>Cancel</button><button type="button" class="pt-b ' + (bad ? 'bad' : 'hi') + '" data-y>' + esc(yes) + '</button></div>', title);
      w.addEventListener('click', function (e) { if (e.target.closest('[data-y]')) { P.close(w); onYes(); } });
      return w;
    };
    P.prompt = function (title, value, max, onYes) {
      var w = P.sheet('<form><input class="pt-in" maxlength="' + max + '" autocomplete="off" aria-label="' + esc(title) + '" value="' + esc(value) + '"><div class="pt-two"><button type="button" class="pt-b no" data-x>Cancel</button><button class="pt-b hi">Save</button></div></form>', title);
      var i = w.querySelector('input'); setTimeout(function () { i.focus(); i.select(); }, 50);
      w.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var v = i.value.trim(); P.close(w); if (v) onYes(v); });
    };
    // One tile in a settings grid opens one of these: a list of choices, the current one ringed.
    P.choose = function (title, list, cur, onPick, note) {
      var w = P.sheet((note ? '<p>' + esc(note) + '</p>' : '') + '<div class="pt-stack">' + list.map(function (c, i) {
        return '<button type="button" class="pt-b' + (c.v === cur ? ' on' : '') + '" data-i="' + i + '">' + esc(c.label) + '</button>';
      }).join('') + '</div>', title);
      w.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (b) { P.close(w); onPick(list[Number(b.getAttribute('data-i'))].v); } });
    };

    P.buttons = function () {
      return '<span class="pt-bar" data-key="pt-bar"><button type="button" class="pt-btn" data-pt="help" aria-label="How to play">?</button><button type="button" class="pt-btn" data-pt="menu" aria-label="Menu">≡</button></span>';
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-pt]'); if (!b) return;
      if (b.getAttribute('data-pt') === 'help') P.help(); else P.menu();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var all = document.querySelectorAll('.pt-wrap'); if (all.length) P.close(all[all.length - 1]); } });

    P.help = function () { P.sheet('<div class="pt-help">' + (typeof o.help === 'function' ? o.help() : o.help) + '</div>', 'How to play'); };

    P.menu = function () {
      if (!S()) return;
      var list = (o.items ? o.items() : []).filter(Boolean);
      list.push({ label: 'How to play', run: P.help });
      if (o.sound) list.push({ label: o.sound.muted() ? 'Turn sound on' : 'Turn sound off', run: function () { o.toast(o.sound.toggle() ? 'Sound is off' : 'Sound is on'); } });
      list.push({ label: 'Leave the game', run: function () {
        if (o.inGame()) P.ask('Leave the game?', o.leaveText || 'You can come back with the same name and code.', 'Leave', function () { o.send({ t: 'leave' }); }, true);
        else o.send({ t: 'leave' });
      } });
      list.push({ label: adm().on ? 'Admin controls' : '🔒 Admin controls', run: function () { if (adm().on) P.admin(); else pinSheet(); } });
      var w = P.sheet('<p>Room ' + esc(S().code) + ' · version ' + esc(o.version) + '</p><div class="pt-stack">' + list.map(function (x, i) { return '<button type="button" class="pt-b ' + (x.cls || '') + '" data-i="' + i + '">' + esc(x.label) + '</button>'; }).join('') + '</div>', o.name());
      w.addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; P.close(w); list[Number(b.getAttribute('data-i'))].run(); });
    };

    /* ---- admin ---- */
    var pinWrap = null;
    function pinSheet() {
      pinWrap = P.sheet('<p>Enter the admin PIN.</p><form autocomplete="off"><input class="pt-in pin" type="password" inputmode="numeric" maxlength="12" autocomplete="off" aria-label="Admin PIN"><div class="pt-err"></div><div class="pt-two"><button type="button" class="pt-b no" data-x>Cancel</button><button class="pt-b hi">Unlock</button></div></form>', 'Admin controls');
      var i = pinWrap.querySelector('input'), w = pinWrap; setTimeout(function () { i.focus(); }, 50);
      w.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); if (!i.value.trim()) return; w.querySelector('.pt-err').textContent = ''; o.send({ t: 'adminPin', pin: i.value.trim() }); });
    }
    P.message = function (m) {
      if (m.t === 'adminOk') { P.close(pinWrap); pinWrap = null; P.admin(); return true; }
      if (m.t === 'adminNo') { var e = pinWrap && pinWrap.isConnected && pinWrap.querySelector('.pt-err'); if (e) { e.textContent = m.msg; var i = pinWrap.querySelector('input'); i.value = ''; i.focus(); } else o.toast(m.msg); return true; }
      if (m.t === 'adminSay') { o.toast(m.msg); return true; }
      return false;
    };
    function b(label, act, attrs, cls) { return '<button type="button" class="pt-b sm ' + (cls || '') + '" data-a="' + act + '"' + (attrs || '') + '>' + esc(label) + '</button>'; }
    function adminHtml() {
      var A = adm(), h = '';
      if (A.controls.length) h += '<div class="pt-sec"><div class="pt-lab">The game</div><div class="pt-grid">' + A.controls.map(function (c, i) { return b(c.label, 'do', ' data-i="' + i + '"', c.danger ? 'bad' : ''); }).join('') + '</div></div>';
      if (A.scores && A.scores.length) h += '<div class="pt-sec"><div class="pt-lab">Fix a score</div>' + A.scores.map(function (s) {
        return '<div class="pt-row"><div class="pt-name">' + (s.color ? '<i style="--c:' + s.color + '"></i>' : '') + esc(s.name) + '</div><div class="pt-acts" style="align-items:center">' +
          A.steps.map(function (d) { return (d === A.steps.filter(function (x) { return x > 0; })[0] ? '<span class="pt-val">' + esc(s.value) + '</span>' : '') + b((d > 0 ? '+' : '−') + Math.abs(d), 'score', ' data-id="' + esc(s.id) + '" data-d="' + d + '"'); }).join('') + '</div></div>';
      }).join('') + '</div>';
      h += '<div class="pt-sec"><div class="pt-lab">Players (' + A.players.length + ')</div>' + A.players.map(function (p) {
        var d = ' data-id="' + esc(p.id) + '" data-name="' + esc(p.name) + '"', you = p.id === o.id();
        var tag = [p.tag, p.host && A.hostWord ? '★ ' + A.hostWord : '', you ? 'you' : '', p.on ? '' : 'away'].filter(Boolean).join(' · ');
        return '<div class="pt-row"><div class="pt-name' + (p.on ? '' : ' off') + '">' + esc(p.name) + '<small>' + esc(tag) + '</small></div><div class="pt-acts">' +
          (A.teams && !p.noTeam ? b('Move team', 'team', d) : '') + (A.hostWord && !p.host && !p.noHost ? b('Make ' + A.hostWord, 'host', d) : '') + b('Rename', 'rename', d) + (you ? '' : b('Kick', 'kick', d, 'bad')) + '</div></div>';
      }).join('') + '</div>';
      if (A.blocked.length) h += '<div class="pt-sec"><div class="pt-lab">Blocked from this game</div>' + A.blocked.map(function (n) { return '<div class="pt-row line"><div class="pt-name">' + esc(n) + '</div>' + b('Let them back in', 'unblock', ' data-name="' + esc(n) + '"') + '</div>'; }).join('') + '</div>';
      return h + '<button type="button" class="pt-b no" data-a="lock">Lock admin controls</button>';
    }
    P.admin = function () {
      P.close(adminWrap);
      adminWrap = P.sheet('', 'Admin controls', 'pt-admin'); adminLast = '';
      adminWrap.addEventListener('click', adminClick);
      paintAdmin();
    };
    function paintAdmin() {
      if (!adminWrap) return;
      if (!adm().on) return P.close(adminWrap);
      var body = adminWrap.querySelector('.pt-body'), h = adminHtml(), y = body.scrollTop;
      if (h !== adminLast) { adminLast = h; body.innerHTML = h; body.scrollTop = y; }
    }
    function adminClick(e) {
      var x = e.target.closest('[data-a]'); if (!x) return;
      var a = x.getAttribute('data-a'), id = x.getAttribute('data-id'), name = x.getAttribute('data-name'), A = adm();
      if (a === 'lock') { o.send({ t: 'adminOff' }); return P.close(adminWrap); }
      if (a === 'do') {
        var c = A.controls[Number(x.getAttribute('data-i'))]; if (!c) return;
        var go = function () { o.send({ t: 'a_do', a: c.a }); };
        return c.ask ? P.ask(c.ask[0], c.ask[1], c.ask[2], go, c.danger) : go();
      }
      if (a === 'score') return o.send({ t: 'a_score', id: id, d: Number(x.getAttribute('data-d')) });
      if (a === 'host') return o.send({ t: 'a_host', id: id });
      if (a === 'unblock') return o.send({ t: 'a_unblock', name: name });
      if (a === 'rename') return P.prompt('Rename ' + name, name, A.maxName, function (v) { o.send({ t: 'a_rename', id: id, name: v }); });
      if (a === 'team') { var p = A.players.filter(function (q) { return q.id === id; })[0] || {}; return P.choose('Move ' + name, A.teams.map(function (t) { return { v: t.id, label: t.name }; }), p.team, function (v) { o.send({ t: 'a_team', id: id, team: v }); }); }
      if (a === 'kick') {
        var w = P.sheet('<p>Take ' + esc(name) + ' out of the game.</p><div class="pt-stack"><button type="button" class="pt-b bad" data-k="">Kick ' + esc(name) + '</button><button type="button" class="pt-b" data-k="1">Kick and don’t let them back in</button><button type="button" class="pt-b no" data-x>Cancel</button></div>', 'Kick ' + name + '?');
        w.addEventListener('click', function (ev) { var k = ev.target.closest('[data-k]'); if (!k) return; o.send({ t: 'a_kick', id: id, block: !!k.getAttribute('data-k') }); P.close(w); });
      }
    }

    /* ---- paused ---- */
    function paintPause() {
      var on = !!(S() && o.paused && o.paused()), el = document.getElementById('pt-pause');
      if (!on) { if (el) el.remove(); return; }
      var can = o.canPause();
      if (el && el._can === can) return;
      if (el) el.remove();
      el = document.createElement('div'); el.id = 'pt-pause'; el._can = can;
      el.innerHTML = P.buttons() + '<b>PAUSED</b><span>' + (can ? 'The clocks are stopped until you carry on.' : 'Hang tight. The game picks up right where it left off.') + '</span>' + (can ? '<button type="button" class="pt-b hi">Resume</button>' : '');
      if (can) el.querySelector('.pt-b').addEventListener('click', function () { o.send({ t: 'pause', on: false }); });
      document.body.appendChild(el);
    }
    P.refresh = function () { paintAdmin(); paintPause(); };
    P.gone = function () { P.closeAll(); var el = document.getElementById('pt-pause'); if (el) el.remove(); };
    return P;
  };
})();
