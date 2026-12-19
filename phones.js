/* Phones only: play with no TV.
   On the join screen, "No TV? Start a phones-only game" opens the TV page inside this phone, out of sight,
   so this phone holds the room the way a TV would (its code, its admin controls, its backup), then joins it.
   In a phones-only room every phone gets a Board button that shows the TV screen full size, turned sideways.
   The phone that started the room sees the real TV page (its buttons and settings work); everyone else sees
   a view-only copy with its sound off.
   Set up with GNPhones({ key: 'fb', avoid: '#bar' }) after the page's own script. Needs window.__S (the latest state).
   avoid: bars fixed to the bottom of the phone screen that the Board button should sit above.
   dock: a bar at the top of the phone screen (comma = try in order) where a small round Board button sits instead,
   so it never covers the game; the loose button is used only when no such bar is on screen.
   dockEnd: like dock, but the button goes at the end of that bar.
   virtual: [w, h] lays the TV page out at that size and shrinks it to fit (for a TV page that doesn't scale itself).
   after: instead of docking, put a slim "Show the board" button in the page just after this element (for a crowded top bar). */
(function () {
  'use strict';
  window.GNPhones = function (opts) {
    var KEY = opts.key, TV = opts.tv || '/tv';
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var get = function (k, d) { try { var v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
    var put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };
    var del = function (k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } };

    var css = document.createElement('style');
    css.textContent =
      '.gnp1-start{margin:14px auto 0;max-width:420px;text-align:center}' +
      '.gnp1-start button{width:100%;font:inherit;font-weight:700;font-size:16px;line-height:1.25;padding:14px 16px;border-radius:14px;border:0;cursor:pointer;' +
        'background:rgba(255,255,255,.1);color:inherit;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.28)}' +
      '.gnp1-start button small{display:block;font-weight:400;font-size:13px;opacity:.75;margin-top:3px}' +
      '.gnp1-start button:active{transform:scale(.98)}' +
      '.gnp1-start .gnp1-err{min-height:1.2em;margin:8px 0 0;font-size:14px;color:#ff8a8a}' +
      '#gnp1Btn{position:fixed;z-index:9990;right:12px;bottom:calc(14px + env(safe-area-inset-bottom));display:none;align-items:center;gap:7px;' +
        'font:700 15px/1 system-ui,-apple-system,sans-serif;color:#111;background:#fff;border:0;border-radius:999px;padding:12px 16px;' +
        'box-shadow:0 6px 22px rgba(0,0,0,.45);cursor:pointer}' +
      '#gnp1Btn.on{display:flex}#gnp1Btn:active{transform:scale(.96)}' +
      '#gnp1Btn svg{width:18px;height:18px}' +
      '#gnp1Btn.docked{position:static;display:none;flex:none;width:32px;height:32px;padding:0;margin:0 8px 0 0;justify-content:center;border-radius:50%;' +
        'background:rgba(255,255,255,.14);color:inherit;box-shadow:inset 0 0 0 1px rgba(255,255,255,.32);font-size:0;vertical-align:middle}' +
      '#gnp1Btn.docked.end{margin:0 0 0 8px}#gnp1Btn.docked.on{display:inline-flex}#gnp1Btn.docked svg{width:17px;height:17px}' +
      '#gnp1Btn.row{position:static;display:none;margin:0 auto 12px;padding:8px 14px;font-size:14px;width:max-content;background:rgba(255,255,255,.12);color:inherit;' +
        'box-shadow:inset 0 0 0 1px rgba(255,255,255,.3)}#gnp1Btn.row.on{display:flex}' +
      '#gnp1Over{position:fixed;inset:0;z-index:9995;background:#000;display:block;visibility:hidden;pointer-events:none}' +
      '#gnp1Over.on{visibility:visible;pointer-events:auto}' +
      '#gnp1Over .gnp1-box{position:absolute;left:0;top:0;transform-origin:0 0}' +
      '#gnp1Over iframe{display:block;width:100%;height:100%;border:0;background:#000}' +
      '#gnp1Over iframe.gnp1-view{pointer-events:none}' +
      '#gnp1Close{position:absolute;z-index:2;right:10px;top:calc(10px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:0;' +
        'background:rgba(255,255,255,.92);color:#111;font:700 22px/44px system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.5);cursor:pointer;padding:0}' +
      '#gnp1Over:not(.on) #gnp1Close{display:none}' +
      '#gnp1Hint{position:absolute;z-index:2;left:50%;bottom:calc(12px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:8px 14px;border-radius:999px;' +
        'background:rgba(255,255,255,.9);color:#111;font:600 13px/1.2 system-ui,sans-serif;white-space:nowrap;transition:opacity .4s}' +
      '#gnp1Hint.gone{opacity:0}';
    document.head.appendChild(css);

    var over = document.createElement('div');
    over.id = 'gnp1Over';
    over.innerHTML = '<div class="gnp1-box"></div><button id="gnp1Close" aria-label="Close the board">✕</button><div id="gnp1Hint"></div>';
    document.body.appendChild(over);
    var box = $('.gnp1-box', over), hint = $('#gnp1Hint', over);

    var btn = document.createElement('button');
    btn.id = 'gnp1Btn';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>Board';
    document.body.appendChild(btn);

    var own = null, view = null, open = false, pending = null;

    function room() { var s = window.__S; return s && s.code ? s : null; }
    function myCode() { var m = get(opts.seat || KEY + '.me', null); return m && m.code ? String(m.code) : ''; }
    function board() { return get(KEY + '.board', null); }            // { code } on the phone that started a phones-only room

    function frame(src, kind) {
      var f = document.createElement('iframe');
      f.src = src; f.className = 'gnp1-' + kind; f.title = 'Game board';
      f.setAttribute('allow', 'autoplay; fullscreen; screen-wake-lock');
      box.appendChild(f);
      if (opts.virtual) setTimeout(fit, 0);
      return f;
    }
    function fit() {
      var w = innerWidth, h = innerHeight, side = h > w;
      box.style.width = (side ? h : w) + 'px';
      box.style.height = (side ? w : h) + 'px';
      box.style.transform = side ? 'translateX(' + w + 'px) rotate(90deg)' : 'none';
      if (opts.virtual) {
        var bw = side ? h : w, bh = side ? w : h, VW = opts.virtual[0], VH = opts.virtual[1], k = Math.min(bw / VW, bh / VH);
        box.querySelectorAll('iframe').forEach(function (f) {
          f.style.width = VW + 'px'; f.style.height = VH + 'px'; f.style.transformOrigin = '0 0';
          f.style.transform = 'translate(' + ((bw - VW * k) / 2) + 'px,' + ((bh - VH * k) / 2) + 'px) scale(' + k + ')';
        });
      }
    }
    addEventListener('resize', function () { fit(); hint.classList.add('gone'); }); addEventListener('orientationchange', function () { setTimeout(fit, 250); }); fit();

    function show(f) {
      [own, view].forEach(function (x) { if (x) x.style.display = x === f ? '' : 'none'; });
    }
    function wake(f) {
      try { var G = f.contentWindow.Game; if (G && G.sfx && G.sfx.unlock) G.sfx.unlock(); } catch (e) { /* not ready */ }
    }
    function openBoard() {
      var code = myCode(); if (!code) return;
      var b = board();
      if (b && b.code === code) {
        if (!own) own = frame(TV + '?frame=own&code=' + encodeURIComponent(code), 'own');
        show(own); wake(own);
      } else {
        if (!view) view = frame(TV + '?frame=view&code=' + encodeURIComponent(code), 'view');
        show(view);
      }
      open = true; over.classList.add('on'); fit();
      hint.textContent = innerHeight > innerWidth ? 'Turn your phone sideways' : (b && b.code === code ? 'This is the TV screen. Its buttons work here.' : 'This is the TV screen');
      hint.classList.remove('gone'); clearTimeout(hint.t); hint.t = setTimeout(function () { hint.classList.add('gone'); }, 3200);
    }
    function closeBoard() {
      open = false; over.classList.remove('on');
      if (view) { view.remove(); view = null; }                     // a view-only board is reopened fresh; the owner's TV keeps running
    }
    btn.addEventListener('click', openBoard);
    $('#gnp1Close', over).addEventListener('click', closeBoard);

    // The board's TV page reports back: a new room's code, or that its room is gone.
    addEventListener('message', function (e) {
      if (e.origin !== location.origin || !e.data || e.data.gnBoard == null) return;
      var d = e.data;
      if (d.gnBoard === 'created' && pending) {
        put(KEY + '.board', { code: d.code, at: Date.now() });
        var p = pending; pending = null;
        if (!p.form.isConnected) p = { form: $(opts.form || '#joinForm'), code: $(opts.code || '#code') };
        if (!p.form || !p.code) return;
        p.code.value = d.code;
        p.code.dispatchEvent(new Event('input', { bubbles: true }));
        if (p.form.requestSubmit) p.form.requestSubmit(); else p.form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
      }
      if (d.gnBoard === 'gone') {
        var b = board();
        if (b && b.code === d.code) { del(KEY + '.board'); if (own) { own.remove(); own = null; } }
      }
    });

    // The phone that started the room keeps its TV page running out of sight, so the room has its big-screen
    // controls, sound and backup even while the board is closed.
    function lift() {
      var top = innerHeight;
      if (opts.avoid) document.querySelectorAll(opts.avoid).forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.height > 0 && r.bottom >= innerHeight - 4 && getComputedStyle(el).visibility !== 'hidden') top = Math.min(top, r.top);
      });
      btn.style.bottom = top < innerHeight ? (innerHeight - top + 10) + 'px' : '';
    }
    function dock() {
      if (opts.after) {
        var at = $(opts.after);
        if (at && at.getClientRects().length) {
          if (btn.previousSibling !== at) at.parentNode.insertBefore(btn, at.nextSibling);
          btn.classList.add('row'); btn.style.bottom = ''; btn.lastChild.textContent = 'Show the board';
          return true;
        }
        btn.classList.remove('row'); btn.lastChild.textContent = 'Board';
      }
      var spot = null, end = false;
      function find(list) { if (list) list.split(',').some(function (sel) { var el = $(sel.trim()); if (el && el.getClientRects().length) { spot = el; return true; } return false; }); }
      find(opts.dock);
      if (!spot) { find(opts.dockEnd); end = !!spot; }
      if (spot) {
        if (btn.parentNode !== spot) { var home = $('#gn-dock', spot); if (end) spot.appendChild(btn); else spot.insertBefore(btn, home ? home.nextSibling : spot.firstChild); }
        btn.classList.add('docked'); btn.classList.toggle('end', end); btn.style.bottom = '';
      } else {
        if (btn.parentNode !== document.body) document.body.appendChild(btn);
        btn.classList.remove('docked');
      }
      return !!spot;
    }
    if ((opts.dock || opts.after) && window.MutationObserver) new MutationObserver(function () { if (btn.classList.contains('on') && !btn.isConnected) dock(); }).observe(document.body, { childList: true, subtree: true });
    function tick() {
      var code = myCode(), b = board(), s = room(), inRoom = !!(code && s && s.code === code);
      if (b && code && b.code === code && !own) { own = frame(TV + '?frame=own&code=' + encodeURIComponent(code), 'own'); if (!open) own.style.display = ''; }
      if (own && b && code && b.code !== code) { own.remove(); own = null; }
      if (b && !code && !pending && Date.now() - (b.at || 0) > 30000) { del(KEY + '.board'); if (own) { own.remove(); own = null; } }
      btn.classList.toggle('on', inRoom && !!s.phones && !open);
      if (open && !inRoom) closeBoard();
      if (inRoom && !dock()) lift();
    }
    setInterval(tick, 500); tick();

    // "No TV? Start a phones-only game" under the join form (put back whenever the page redraws its join screen).
    var startCard = document.createElement('div'), waitT = null;
    startCard.className = 'gnp1-start';
    startCard.innerHTML = '<button type="button">No TV? Start a phones-only game<small>This phone holds the game. Everyone joins with its code.</small></button><p class="gnp1-err"></p>';
    var startBtn = $('button', startCard), err = $('.gnp1-err', startCard);
    function placeStart() {
      var form = $(opts.form || '#joinForm');
      if (form && startCard.previousSibling !== form) form.parentNode.insertBefore(startCard, form.nextSibling);
    }
    if (window.MutationObserver) new MutationObserver(placeStart).observe(document.body, { childList: true, subtree: true });
    placeStart();
    function startLabel(busy) { startBtn.disabled = busy; startBtn.firstChild.textContent = busy ? 'Starting your game…' : 'No TV? Start a phones-only game'; }
    startBtn.addEventListener('click', function () {
      var form = $(opts.form || '#joinForm'), codeIn = $(opts.code || '#code'), nameIn = $(opts.name || '#name');
      err.textContent = '';
      if (!form || !codeIn || !nameIn) return;
      if (!nameIn.value.trim()) { err.textContent = 'Type your name first.'; nameIn.focus(); return; }
      if (pending) return;
      pending = { form: form, code: codeIn };
      if (own) { own.remove(); own = null; }
      del(KEY + '.board');
      own = frame(TV + '?frame=own', 'own');
      startLabel(true);
      clearTimeout(waitT);
      waitT = setTimeout(function () { if (pending) err.textContent = 'Waking the game up. The first start of the night can take up to a minute.'; }, 4000);
      var done = setInterval(function () {
        if (pending) return;
        clearInterval(done); clearTimeout(waitT); err.textContent = ''; startLabel(false);
      }, 300);
    });
  };
})();
