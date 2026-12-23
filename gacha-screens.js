/* The Chill Gallery: every screen of the live game, desktop and phone.
   ?gs=d a wheel (default, picked by Chun Hee 2026-12-23), ?gs=a one window that runs through all of them, ?gs=b a binder of cards, ?gs=c one long strip, ?gs=0 none.
   Everything below is built once inside <gacha-screens>, so the page runtime never re-renders it. */
(function () {
  if (window.customElements && customElements.get('gacha-screens')) return;
  var BASE = 'assets/gameui/gs/';
  var DATA = [{"g":"Arrive","s":[{"id":"film","t":"Opening film","r":"","n":"Eighteen seconds with the card before anything is asked.","d":["film-d-0a0cfc0dee.webp",1200,750,"film-d-9577c25535.webm","film-d-16d68d0dcc.mp4"],"p":["film-p-b84005c9c1.webp",390,844,"film-p-689a684c2a.webm","film-p-5c9a9b47b2.mp4"]},
{"id":"tour","t":"The tour","r":"","n":"Five slides, one idea on each: collect, battle, forge, trade, keep.","d":["tour-d-2337b821db.webp",1200,750,"tour-d-f34e6882f7.webm","tour-d-86a274405e.mp4"],"p":["tour-p-e58cc5c8cb.webp",390,844,"tour-p-b0b931b362.webm","tour-p-aca98cc922.mp4"]},
{"id":"pack","t":"Demo pack","r":"","n":"Open a pack before you have an account.","d":["pack-d-6c7c116a6a.webp",1200,750,"pack-d-5bfd03855b.webm","pack-d-4bee01c4a9.mp4"],"p":["pack-p-f78b3cc635.webp",390,844,"pack-p-2f148329f7.webm","pack-p-53a3978b13.mp4"]},
{"id":"signin","t":"Create an account","r":"","n":"Email or Telegram, nothing else.","d":["signin-d-dd034af414.webp",1320,825],"p":["signin-p-211d34e9dc.webp",390,844]},
{"id":"home","t":"Home","r":"home","n":"One bright button for the next thing to do.","d":["home-d-6ef06645ac.webp",1320,1650],"p":["home-p-6a74cf1468.webp",546,2362]}]},
{"g":"Collect","s":[{"id":"packs","t":"Packs","r":"","n":"The pack is the largest thing on the screen.","d":["packs-d-a4c78f6a1b.webp",1320,825],"p":["packs-p-7ac527eb01.webp",546,1181]},
{"id":"refills","t":"Refill ring","r":"","n":"Ten refills circle the pack, so the count is something you tap, not something you read.","d":["refills-d-1e71e56f37.webp",1320,825],"p":["refills-p-f0f1441dd0.webp",546,1181]},
{"id":"reveal","t":"What you pulled","r":"","n":"One card at a time: rarity on the border, three stats, one fact.","p":["reveal-p-dd259dc21b.webp",546,1181]},
{"id":"vault","t":"The Vault","r":"treasury","n":"Every card you own.","d":["vault-d-db3b143d57.webp",1320,1650],"p":["vault-p-08a2909688.webp",546,1181]},
{"id":"card","t":"Card details","r":"treasury","n":"Three stats, then three choices: defend, upgrade, release.","d":["card-d-e6ce391659.webp",1320,825],"p":["card-p-1af318ebd9.webp",546,1181]},
{"id":"upgrade","t":"Upgrade","r":"treasury","n":"Each stat carries its own price on its own button.","d":["upgrade-d-d0ea37c6e3.webp",1320,825],"p":["upgrade-p-cbf3ad2aed.webp",546,1181]},
{"id":"roster","t":"Defender’s Roster","r":"treasury","n":"The cards guarding your vault, and what they add up to together.","d":["roster-d-4ea85c34c4.webp",1320,825],"p":["roster-p-e58eef3829.webp",546,1181]},
{"id":"forge","t":"The Forge","r":"forge","n":"Duplicates in, a rarer card out.","d":["forge-d-db50900329.webp",1320,825],"p":["forge-p-6d210f5fba.webp",546,1181]},
{"id":"marketplace","t":"Marketplace","r":"marketplace","n":"Filtered to the cards you still need for a forge.","d":["marketplace-d-e327cdef36.webp",1320,825],"p":["marketplace-p-df6291a46f.webp",546,1181]},
{"id":"immortalised","t":"Immortalised Cards","r":"print","n":"Three steps to keep a card for good, and one button that takes you to the first.","d":["immortalised-d-0617ec00a7.webp",1320,825],"p":["immortalised-p-5131826616.webp",546,1181]}]},
{"g":"Battle","s":[{"id":"battle","t":"Choose a battle","r":"battle","n":"Two modes, two moods: a clean arena in teal, a wanted poster in gold.","d":["battle-d-f9b75e73c0.webp",1320,906],"p":["battle-p-efa220063f.webp",546,1384]},
{"id":"arena","t":"Pick your five","r":"battle","n":"Auto-pick for speed, filters for control.","d":["arena-d-73bd47537a.webp",1320,825],"p":["arena-p-b8572022f4.webp",546,1181]},
{"id":"bounty","t":"Bounty Hunter","r":"bounty-board","n":"Wanted posters pinned slightly crooked.","d":["bounty-d-7af359762e.webp",1320,1650],"p":["bounty-p-25d506d77b.webp",546,2362]},
{"id":"battles","t":"Past Battles","r":"battles","n":"Won, lost or drawn reads from the colour before you read a word.","d":["battles-d-6c9e3029d1.webp",1320,825],"p":["battles-p-9da748d8f9.webp",546,2362]},
{"id":"report","t":"Battle report","r":"battles","n":"Your five above, theirs below, same columns, so you can see where it turned.","d":["report-d-cc887c1dba.webp",1320,825],"p":["report-p-af13c6d883.webp",546,1181]},
{"id":"guild","t":"Guild Battles","r":"guild-battles","n":"Challenger left, defender right, and a clear word for whose move it is.","d":["guild-d-e1564087d7.webp",1320,825],"p":["guild-p-3ef627141b.webp",546,1181]},
{"id":"leaderboard","t":"Leaderboard","r":"leaderboard","n":"Medals for the top three, tabular numbers for everyone chasing them.","d":["leaderboard-d-2e04a8b36f.webp",1320,1558],"p":["leaderboard-p-335267b5f6.webp",546,2660]}]},
{"g":"Grow","s":[{"id":"skills","t":"Skill Trees","r":"skills","n":"Each skill says what you have now and what the next point buys.","d":["skills-d-5c87709821.webp",1320,1650],"p":["skills-p-c86019b947.webp",546,2362]},
{"id":"builds","t":"Recommended Builds","r":"skills","n":"Ready-made ways to spend points, compared bar by bar.","d":["builds-d-ee616ee114.webp",1320,825],"p":["builds-p-ac9c9a1f81.webp",546,1181]},
{"id":"quests","t":"The Steward’s Journey","r":"quests","n":"Five quests that teach the game in order.","d":["quests-d-b03e286f6d.webp",1320,1650],"p":["quests-p-45e71d358f.webp",546,2362]},
{"id":"badges","t":"Steward Badges","r":"badges","n":"The same path, kept short: done, done, next.","d":["badges-d-54b3885482.webp",1320,825],"p":["badges-p-5c5cb20fc0.webp",546,1181]}]},
{"g":"World","s":[{"id":"pulse","t":"Real-World Pulse","r":"pulse","n":"A five-question quiz with the prize on top and only two answers to choose from.","d":["pulse-d-114460c590.webp",1320,825],"p":["pulse-p-ed8150c7dd.webp",546,2362]},
{"id":"simulate","t":"Pulse Sunday","r":"pulse/simulate","n":"One countdown in four states.","d":["simulate-d-f4527b5988.webp",1320,825],"p":["simulate-p-9effe0ffd4.webp",546,1181]},
{"id":"how","t":"How stats work","r":"pulse/how-it-works","n":"Where attack, defence and health come from, in the order people ask.","d":["how-d-164d975857.webp",1320,2108],"p":["how-p-548900a3de.webp",546,3360]},
{"id":"journey","t":"Journey of an @Name","r":"name-journey","n":"Nine stages from a name on a list to a card in a pack.","d":["journey-d-217fdb7aac.webp",1320,2383],"p":["journey-p-fd9f08a247.webp",546,3360]},
{"id":"series","t":"Card Series","r":"series","n":"Everyone’s damage fills one bar.","d":["series-d-e642792b7e.webp",1320,825],"p":["series-p-4429c42b33.webp",546,1249]},
{"id":"transparency","t":"Transparency","r":"transparency","n":"The public ledger: how many cards exist, how many are claimed, by name.","d":["transparency-d-a7b2086a6b.webp",1320,1558],"p":["transparency-p-b3be02e281.webp",546,2660]},
{"id":"guide","t":"The Gallery Guide","r":"guide","n":"The rulebook, with calculators you can type into instead of tables to decode.","d":["guide-d-d2d1ea84e4.webp",1320,2338],"p":["guide-p-c60f86ef66.webp",546,3500]},
{"id":"loh","t":"Land of Hope","r":"land-of-hope","n":"An event page that explains itself before it asks for a wallet.","d":["loh-d-ef0dbe1d5e.webp",1320,1650],"p":["loh-p-8424417ce1.webp",546,2362]},
{"id":"land","t":"Steward gallery","r":"land","n":"One field and one button.","d":["land-d-740c21dc7b.webp",1320,825],"p":["land-p-c7835b8e4e.webp",546,1181]}]},
{"g":"Account","s":[{"id":"more","t":"Menu","r":"more","n":"Everything that is not a daily action, each with a line saying what it is.","p":["more-p-c38387592b.webp",546,1181]},
{"id":"referral","t":"Referral Program","r":"referral","n":"The link, the bonus and the earnings on one page, in that order.","d":["referral-d-b7e53ffb69.webp",1320,825],"p":["referral-p-b12e034139.webp",546,1181]},
{"id":"settings","t":"Settings","r":"settings","n":"Account, sound, connections.","d":["settings-d-e9c84a5291.webp",1320,825],"p":["settings-p-0ece75b11a.webp",546,1181]}]}];
  /* the wheel shows only these: the moments with light and motion in them, picked with Chun Hee 2026-12-23. Cut from the game's own films and screens; c is the light each one throws */
  var SHOTS = [
    {"id":"world","t":"The sign-in","r":"","n":"The world behind the login form.","c":"46,190,190","d":["w-world-d-9c8b82b588.webp",1600,1000,"w-world-d-c23ac39233.mp4","w-world-d-c23ac39233.mp4"],"p":["w-world-p-d3e87b01b8.webp",720,1000,"w-world-p-225cab3d26.mp4","w-world-p-225cab3d26.mp4"]},
    {"id":"pack","t":"Demo pack","r":"","n":"Open a pack before you have an account.","c":"20,150,165","d":["w-pack-d-7e57815758.webp",1280,800,"w-pack-d-7bd6916ce7.webm","w-pack-d-416a1861cf.mp4"],"p":["w-pack-p-f0056fecf6.webp",576,800,"w-pack-p-f30842588e.webm","w-pack-p-822289eda3.mp4"]},
    {"id":"gold","t":"Opening film","r":"","n":"Eighteen seconds with the card before anything is asked.","c":"214,150,62","d":["w-gold-d-f15ba7691a.webp",1280,800,"w-gold-d-cef10fdbf5.mp4","w-gold-d-cef10fdbf5.mp4"],"p":["w-gold-p-f63046f943.webp",576,800,"w-gold-p-01a206fc1c.mp4","w-gold-p-01a206fc1c.mp4"]},
    {"id":"ring","t":"Refill ring","r":"","n":"Ten refills circle the pack, so the count is something you tap.","c":"40,190,200","d":["w-ring-d-8d4ab34d0f.webp",1280,800],"p":["w-ring-p-c2e4bb8026.webp",576,800]},
    {"id":"deck","t":"The deck","r":"","n":"Ultra Rare+, fanned out like a winning hand.","c":"30,120,120","d":["w-deck-d-afae06e58f.webp",1280,800,"w-deck-d-46d2d759ac.mp4","w-deck-d-46d2d759ac.mp4"],"p":["w-deck-p-bb21c58ca5.webp",576,800,"w-deck-p-6502ec784e.mp4","w-deck-p-6502ec784e.mp4"]},
    {"id":"edge","t":"Gold edge","r":"","n":"The top rarity wears its metal on the rim.","c":"220,140,50","d":["w-edge-d-562c41e767.webp",1280,800,"w-edge-d-98961812cd.mp4","w-edge-d-98961812cd.mp4"],"p":["w-edge-p-473ef5a242.webp",576,800,"w-edge-p-583e019e51.mp4","w-edge-p-583e019e51.mp4"]}];
  var m = /[?&]gs=([abcd0])/.exec(location.search), LOOK = m ? m[1] : 'd';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var apple = /Apple/.test(navigator.vendor || '');
  var ALL = [];
  DATA.forEach(function (g) { g.s.forEach(function (s) { s.g = g.g; s.i = ALL.length; ALL.push(s); }); });

  function h(tag, cls, attrs, kids) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    for (var k in attrs || {}) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'html') n.innerHTML = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function route(s) { return 'gacha.thechillgallery.com/#/' + s.r; }
  function alt(s, k) { return s.t + ', ' + (k === 'd' ? 'desktop' : 'phone') + ' screen of the live game.'; }
  var ICON = {
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    close: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
  };
  function btn(icon, label) { return h('button', 'gs-btn', { type: 'button', 'aria-label': label, html: ICON[icon] }); }

  /* one picture or clip */
  function media(s, k, lazy) {
    var a = s[k];
    if (!a) return null;
    if (a.length > 3) {
      var v = h('video', 'gs-m', { width: a[1], height: a[2], playsinline: '', preload: 'none', 'aria-label': alt(s, k) });
      if (lazy) v._poster = BASE + a[0]; else v.poster = BASE + a[0];  /* a poster loads even while its page is hidden */
      v.muted = true; v.loop = true; v.defaultMuted = true;
      v._src = BASE + ((!apple && v.canPlayType('video/webm; codecs="vp9"')) ? a[3] : a[4]);
      return v;
    }
    var im = h('img', 'gs-m', { width: a[1], height: a[2], decoding: 'async', alt: alt(s, k) });
    if (lazy) im.loading = 'lazy';
    im.src = BASE + a[0];
    return im;
  }
  function run(v) { if (!v || v.tagName !== 'VIDEO' || reduced) return; if (!v.src) v.src = v._src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function halt(v) { if (v && v.tagName === 'VIDEO' && !v.paused) v.pause(); }

  /* a frame that keeps its size; long screens scroll inside it and fade out at the bottom while there is more */
  function frame(kind) {
    var sc = h('div', 'gs-sc', { tabindex: '0', role: 'region' });
    var box = h('div', 'gs-f gs-f' + kind, {}, [sc]);
    function more() { box.classList.toggle('gs-more', sc.scrollHeight - sc.clientHeight - sc.scrollTop > 6); }
    sc.addEventListener('scroll', more, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(more).observe(sc);
    return {
      box: box, sc: sc, cur: null, more: more,
      set: function (s) {
        var n = media(s, kind), old = this.cur, self = this;
        this.cur = n;
        box.classList.toggle('gs-none', !n);
        sc.setAttribute('aria-label', n ? alt(s, kind) : '');
        sc.tabIndex = n && n.tagName === 'IMG' ? 0 : -1;
        if (!n) return;
        n.classList.add('gs-in');
        function swap() {
          if (self.cur !== n) { return; }
          sc.scrollTop = 0; more();
          requestAnimationFrame(function () { n.classList.remove('gs-in'); });
          [].slice.call(sc.children).forEach(function (o) { if (o !== n) { halt(o); setTimeout(function () { o.remove(); more(); }, 340); } });
        }
        [].slice.call(sc.children).forEach(function (o) { o.classList.add('gs-old'); });
        sc.appendChild(n);
        if (n.tagName === 'IMG' && !(n.complete && n.naturalWidth)) { n.addEventListener('load', swap, { once: true }); n.addEventListener('error', swap, { once: true }); }
        else swap();
        if (n.tagName === 'IMG') n.addEventListener('load', more);
      }
    };
  }

  /* desktop window with the phone in front of it */
  function viewer(pick) {  /* pick: names the one size to load and play ('d' or 'p'); without it both are shown */
    var D = frame('d'), P = frame('p'), addr = h('span', 'gs-addr');
    var win = h('div', 'gs-win', {}, [h('div', 'gs-bar', { 'aria-hidden': 'true' }, [h('i'), h('i'), h('i'), addr]), D.box]);
    var ph = h('div', 'gs-ph', {}, [P.box]);
    var el = h('div', 'gs-view', {}, [win, ph]);
    return {
      el: el, D: D, P: P,
      show: function (s) {
        el.classList.toggle('gs-only-p', !s.d);
        addr.textContent = route(s);
        var k = pick && pick(); if (k) { (k === 'd' ? D : P).set(s); halt((k === 'd' ? P : D).cur); } else { D.set(s); P.set(s); }
      },
      play: function () { var k = pick && pick(); if (k !== 'p') run(D.cur); if (k !== 'd') run(P.cur); },
      halt: function () { halt(D.cur); halt(P.cur); }
    };
  }
  function near(el, fn, margin) {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting, es[es.length - 1]); }, { rootMargin: margin || '0px', threshold: [0, .25, .5] }).observe(el);
  }
  function head(title, lede) {
    return h('div', 'gs-head', {}, [h('h2', 'gu-h', { html: title }), h('p', 'gu-lede', { html: lede })]);
  }
  var NOTE = 'Captured from the live game, December 2026. Other players’ names are swapped out.';

  /* ───────── A: one window, every screen ───────── */
  function lookA(root) {
    var v = viewer(), at = -1, auto = !reduced, seen = false, ready = false, clock = 0, raf = 0, last = 0, byHand = false;
    var groups = [], cap = h('h3', 'gs-cap'), note = h('p', 'gs-note'), live = h('p', 'gs-sr', { 'aria-live': 'polite' }), count = h('span', 'gs-count');
    var toggle = btn('pause', 'Pause'), prev = btn('prev', 'Previous screen'), next = btn('next', 'Next screen');
    var sw = h('div', 'gs-sw', { role: 'group', 'aria-label': 'Screen size' });
    ['Phone', 'Desktop'].forEach(function (t, i) {
      var b = h('button', '', { type: 'button', text: t, 'aria-pressed': i ? 'false' : 'true' });
      b.addEventListener('click', function () { stop(); mode(i); });
      sw.appendChild(b);
    });
    function mode(i) { root.classList.toggle('gs-wide', !!i); [].slice.call(sw.children).forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); }); v.D.more(); v.P.more(); }
    var nav = h('nav', 'gs-nav', { 'aria-label': 'Screens of the game' });
    DATA.forEach(function (g) {
      var list = h('ul', 'gs-list'), hd = h('button', 'gs-g', { type: 'button', 'aria-expanded': 'false', html: '<span>' + g.g + '</span><em>' + g.s.length + '</em>' });
      var wrap = h('div', 'gs-fold', {}, [list]), sec = h('div', 'gs-sec', {}, [hd, wrap]);
      var items = g.s.map(function (s) {
        var b = h('button', 'gs-i', { type: 'button', text: s.t });
        b.addEventListener('click', function () { stop(); go(s.i, true); });
        list.appendChild(h('li', '', {}, [b])); s._b = b; return b;
      });
      hd.addEventListener('click', function () { stop(); go(g.s[0].i, true); });
      groups.push({ g: g.g, sec: sec, hd: hd, wrap: wrap, items: items, list: list });
      nav.appendChild(sec);
    });
    function go(i, hand) {
      i = (i + ALL.length) % ALL.length;
      if (i === at) return;
      var s = ALL[i], o = ALL[at]; at = i; clock = 0;
      if (o) { o._b.removeAttribute('aria-current'); o._b.style.removeProperty('--p'); }
      s._b.setAttribute('aria-current', 'true');
      groups.forEach(function (g) {
        var on = g.g === s.g;
        g.sec.classList.toggle('gs-on', on); g.hd.setAttribute('aria-expanded', String(on)); g.wrap.inert = !on;
        if (on && g.list.scrollWidth > g.list.clientWidth) g.list.scrollTo({ left: s._b.offsetLeft - 22, behavior: reduced ? 'auto' : 'smooth' });
        if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: g.hd.offsetLeft - 22, behavior: reduced ? 'auto' : 'smooth' });
      });
      cap.textContent = s.t; note.textContent = s.n; count.textContent = (i + 1) + ' / ' + ALL.length;
      if (hand) live.textContent = s.t + '. ' + s.n;
      if (ready) v.show(s); if (seen) v.play();
      /* the next one is ready before it is needed */
      var n = ALL[(i + 1) % ALL.length];
      fetchAhead(n);
      if (hand && (!o || o.g !== s.g)) DATA.forEach(function (g) { if (g.g === s.g) g.s.forEach(fetchAhead); });  /* a group someone opened is ready for the next click */
    }
    function fetchAhead(x) { if (seen) ['d', 'p'].forEach(function (k) { if (x[k]) { var im = new Image(); im.src = BASE + x[k][0]; } }); }
    /* how long a screen stays: a clip plays once through, a long page gets time to scroll */
    function dwell() {
      var c = v.P.cur || v.D.cur;
      if (c && c.tagName === 'VIDEO') return Math.max(4, Math.min(19, (c.duration || 9)));
      return Math.max(room(v.D), room(v.P)) > 20 ? 6.4 : 4.2;
    }
    function room(f) { return f.cur && f.cur.tagName === 'IMG' ? f.sc.scrollHeight - f.sc.clientHeight : 0; }
    function tick(t) {
      raf = 0;
      if (!auto || !seen) return;
      var dt = Math.min(.1, (t - (last || t)) / 1000); last = t; clock += dt;
      var d = dwell(), k = clock / d;
      ALL[at]._b.style.setProperty('--p', Math.min(1, k));
      var e = Math.max(0, Math.min(1, (clock - 1.2) / (d - 2.4))); e = e * e * (3 - 2 * e);
      [v.D, v.P].forEach(function (f) { var r = room(f); if (r > 20) f.sc.scrollTop = Math.min(r, f.sc.clientHeight * 1.1) * e; });
      if (k >= 1) go(at + 1);
      raf = requestAnimationFrame(tick);
    }
    function start() { auto = true; last = 0; toggle.innerHTML = ICON.pause; toggle.setAttribute('aria-label', 'Pause'); root.classList.add('gs-auto'); if (!raf) raf = requestAnimationFrame(tick); v.play(); }
    function stop() { auto = false; toggle.innerHTML = ICON.play; toggle.setAttribute('aria-label', 'Run through every screen'); root.classList.remove('gs-auto'); if (at >= 0) ALL[at]._b.style.removeProperty('--p'); }
    toggle.addEventListener('click', function () { if (auto) stop(); else { clock = 0; start(); } });
    prev.addEventListener('click', function () { stop(); go(at - 1, true); });
    next.addEventListener('click', function () { stop(); go(at + 1, true); });
    ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(function (e) { v.el.addEventListener(e, function (ev) { if (e !== 'keydown' || ev.key !== 'Tab') if (auto) stop(); }, { passive: true }); });

    root.appendChild(h('div', 'gs-wrap', {}, [
      head('Every screen, <b>in one window.</b>', ALL.length + ' screens of the live game, on desktop and phone. It runs by itself; pick one to stop and look.'),
      h('div', 'gs-a', {}, [nav, h('div', 'gs-stage', {}, [sw, v.el,
        h('div', 'gs-foot', {}, [h('div', 'gs-say', {}, [cap, note, live]), h('div', 'gs-ctl', {}, [count, prev, toggle, next])])])]),
      h('p', 'gs-src', { text: NOTE })
    ]));
    if (!auto) stop(); else root.classList.add('gs-auto');
    go(2);
    /* pictures load when the block is about to be reached, so the other pages never fetch them */
    near(v.el, function (on) { if (on && !ready) { ready = true; v.show(ALL[at]); } }, '900px 0px');
    near(v.el, function (on, en) {
      var was = seen; seen = on && (!en || en.intersectionRatio >= .25 || en.intersectionRect.height > innerHeight * .4);
      if (seen && !was) { v.play(); last = 0; if (auto && !raf) raf = requestAnimationFrame(tick); }
      if (!seen && was) v.halt();
    });
  }

  /* ───────── the opened card, used by B and C ───────── */
  function sheet(root, pick, shut) {
    var v = viewer(pick), at = 0, set = ALL, cap = h('h3', 'gs-cap'), note = h('p', 'gs-note'), count = h('span', 'gs-count');
    var close = btn('close', 'Close'), prev = btn('prev', 'Previous screen'), next = btn('next', 'Next screen'), back = null;
    var d = h('dialog', 'gs-dlg', { 'aria-label': 'Screen, enlarged', tabindex: '-1' }, [h('div', 'gs-dlgin', {}, [v.el,
      h('div', 'gs-foot', {}, [h('div', 'gs-say', {}, [cap, note]), h('div', 'gs-ctl', {}, [count, prev, next, close])])])]);
    function show(i) { at = (i + set.length) % set.length; var s = set[at]; cap.textContent = s.t; note.textContent = s.n; count.textContent = (at + 1) + ' / ' + set.length; v.show(s); v.play(); d.scrollTop = 0; }
    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    close.addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    document.addEventListener('keydown', function (e) { var by = d.open && ({ ArrowLeft: -1, ArrowRight: 1 })[e.key]; if (!by) return; e.preventDefault(); show(at + by); });  /* on the document: the next screen can hide the focused frame, and then the strip behind would take the key */
    d.addEventListener('close', function () { v.halt(); document.body.style.removeProperty('overflow'); if (back) back.focus({ preventScroll: true }); root._shut = false; if (shut) shut(); });
    root.appendChild(d); root._again = function () { if (d.open) show(at); };
    return function (s, list, from) { set = list; back = from; root._shut = true; document.body.style.overflow = 'hidden'; d.showModal(); show(set.indexOf(s)); d.focus({ preventScroll: true }); d.scrollTop = 0; };
  }

  /* ───────── B: the binder ───────── */
  function lookB(root) {
    var open, grid = h('ul', 'gs-grid'), chips = h('div', 'gs-chips', { role: 'group', 'aria-label': 'Filter screens' }), cards = [], pick = 'All';
    [{ g: 'All', s: ALL }].concat(DATA).forEach(function (g) {
      var b = h('button', 'gs-chip', { type: 'button', 'aria-pressed': String(g.g === 'All'), html: g.g + ' <em>' + g.s.length + '</em>' });
      b.addEventListener('click', function () {
        pick = g.g;
        [].slice.call(chips.children).forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
        cards.forEach(function (c) { c.li.hidden = pick !== 'All' && c.s.g !== pick; });
        box.scrollTop = 0; more();
        if (chips.scrollWidth > chips.clientWidth) chips.scrollTo({ left: b.offsetLeft - 22, behavior: reduced ? 'auto' : 'smooth' });
      });
      chips.appendChild(b);
    });
    ALL.forEach(function (s) {
      var im = h('img', '', { loading: 'lazy', decoding: 'async', alt: '', width: s.p[1], height: s.p[2], src: BASE + s.p[0] });
      var b = h('button', 'gs-card', { type: 'button', 'aria-label': 'Open ' + s.t }, [
        h('span', 'gs-ct', {}, [h('b', '', { text: s.t })]), h('span', 'gs-ci', {}, [im]),
        h('span', 'gs-cb', {}, [h('i', '', { text: s.g }), h('i', '', { text: (s.p.length > 3 ? 'Video' : (s.d ? 'Desktop + phone' : 'Phone')) })])]);
      b.addEventListener('click', function () { open(s, pick === 'All' ? ALL : ALL.filter(function (x) { return x.g === pick; }), b); });
      var li = h('li', '', {}, [b]); cards.push({ s: s, li: li }); grid.appendChild(li);
    });
    var box = h('div', 'gs-binder', { tabindex: '0', role: 'region', 'aria-label': 'All screens' }, [grid]), shell = h('div', 'gs-shell gs-more', {}, [box]);
    function more() { shell.classList.toggle('gs-more', box.scrollHeight - box.clientHeight - box.scrollTop > 6); }
    box.addEventListener('scroll', more, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(more).observe(box);
    root.appendChild(h('div', 'gs-wrap', {}, [head('Every screen, <b>kept like a collection.</b>', ALL.length + ' screens of the live game, laid out the way the game lays out its cards. Filter them, then open one to see it on desktop and phone.'), chips, shell, h('p', 'gs-src', { text: NOTE })]));
    open = sheet(root);
  }

  /* ───────── C: one long strip ───────── */
  function lookC(root) {
    var pickC = ['film', 'pack', 'signin', 'home', 'refills', 'reveal', 'vault', 'card', 'forge', 'battle', 'arena', 'report', 'bounty', 'leaderboard', 'skills', 'pulse'];
    var WIDE = { film: 1, signin: 1, vault: 1, battle: 1, report: 1, leaderboard: 1, skills: 1 };
    var small = matchMedia('(max-width: 899px)'), coarse = matchMedia('(pointer: coarse)'), free = false;
    var list = pickC.map(function (id) { return ALL.filter(function (s) { return s.id === id; })[0]; });
    var track = h('div', 'gs-track'), bar = h('i'), open;
    track.appendChild(h('div', 'gs-first', {}, [h('h2', 'gu-h', { html: 'From the first tap <b>to the top of the board.</b>' }), h('p', 'gu-lede', { text: 'One player’s way through the live game, in the order the screens appear. Open one to step through all ' + ALL.length + '.' }), h('p', 'gs-src', { text: NOTE })]));
    var figs = list.map(function (s) {
      var b = h('button', 'gs-shot', { type: 'button', 'aria-label': 'Open ' + s.t });
      b.addEventListener('click', function () { open(s, ALL, b); });
      var f = h('figure', 'gs-fig', {}, [b, h('figcaption', '', {}, [h('b', '', { text: s.t }), h('span', '', { text: s.n })])]);
      track.appendChild(f); return { s: s, b: b, f: f, k: '' };
    });
    /* a small screen gets the phone version of every step, also when a window is made small later */
    function dress() {
      figs.forEach(function (o) {
        var k = WIDE[o.s.id] && !small.matches ? 'd' : 'p', s = o.s; if (o.k === k) return; o.k = k;
        var md = media(s, k, true), long = md.tagName === 'IMG' && s[k][2] / s[k][1] > (k === 'd' ? .63 : 2.18);  /* goes on below its frame: fade it, the rest is in the opened screen */
        o.b.className = 'gs-shot gs-s' + k + (long ? ' gs-long' : ''); o.f.className = 'gs-fig gs-fig' + k; o.b.textContent = ''; o.b.appendChild(md);
        if (md.tagName === 'VIDEO') { near(md, function (on) { if (on) md.poster = md._poster; }, '900px'); near(md, function (on) { if (on) run(md); else halt(md); }, '0px 200px'); }
      });
      free = reduced || small.matches || coarse.matches; root.classList.toggle('gs-free', free);
    }
    var view = h('div', 'gs-pin', {}, [track, h('div', 'gs-rail', { 'aria-hidden': 'true' }, [bar])]);
    var tall = h('div', 'gs-tall', {}, [view]);
    root.appendChild(tall); open = sheet(root);
    var span = 0, raf = 0;
    track.addEventListener('scroll', function () { if (free) bar.style.transform = 'scaleX(' + (track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)) + ')'; }, { passive: true });
    function size() { if (free) { tall.style.height = track.style.transform = ''; return; } span = Math.max(0, track.scrollWidth - innerWidth); tall.style.height = Math.round(innerHeight + span * .72) + 'px'; paint(); }
    function paint() { raf = 0; if (free) return; var r = tall.getBoundingClientRect(), k = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))); track.style.transform = 'translate3d(' + (-k * span) + 'px,0,0)'; bar.style.transform = 'scaleX(' + k + ')'; }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    addEventListener('resize', size);
    if (window.ResizeObserver) new ResizeObserver(size).observe(track);
    /* keyboard focus brings its own shot into view */
    track.addEventListener('focusin', function (e) { var f = e.target.closest('.gs-fig'); if (free || !f || root._shut || !e.target.matches(':focus-visible')) return;  /* focus coming back from a closed screen moves nothing */ var r = f.getBoundingClientRect(); if (r.left >= 0 && r.right <= innerWidth && Math.abs(view.getBoundingClientRect().top) < 2) return; var want = Math.max(0, Math.min(1, (f.offsetLeft - innerWidth * .3) / Math.max(1, span))); view.scrollLeft = 0; scrollTo({ top: scrollY + tall.getBoundingClientRect().top + want * (tall.offsetHeight - innerHeight), behavior: 'instant' }); });
    [small, coarse].forEach(function (q) { if (q.addEventListener) q.addEventListener('change', function () { dress(); track.scrollLeft = 0; size(); }); });
    dress(); size();
  }

  /* ───────── D: the wheel ─────────
     After the "Works Wheel" component Chun Hee sent (2026-12-23), same geometry (cards as wide as the screens, so no side is cut), written for this page: no React, nothing new to load.
     At rest the screens stand in a ring around a title. Scrolling opens the ring into a drum: the screen at the front lies flat, the ones
     above and below turn away. One number runs it: 0 is the ring, 1 is the drum with the first screen at the front, and so on.
     The original takes the mouse wheel away from the page; here the page scroll itself turns it, so touch, keys and the scrollbar work too. */
  function lookD(root) {
    var list = SHOTS, N = list.length, go0 = /[?&]go=([abc])/.exec(location.search), OPEN = go0 ? go0[1] : 'a';
    var STEP = 50, DRUM = 1.2, LENS = 2.7, BOW = .55, CULL = 1.6, EASE = .12, SETTLE = 140;
    var small = matchMedia('(max-width: 899px) and (orientation: portrait)'), M = {}, turn = 0, target = 0, active = -1, raf = 0, rest = 0, was = 0, spot = -1, tail = 0, open, seen = false;
    var drum = h('div', 'gs-wdrum'), stage = h('div', 'gs-wstage', {}, [drum]);
    var label = h('div', 'gs-wlabel', {}, [h('h2', '', { html: 'Gacha <b>screens</b>' }), h('p', '', { text: 'Scroll to turn it' })]);
    var name = h('h3', 'gs-wname'), note = h('p', 'gs-note'), count = h('span', 'gs-count'), say = h('div', 'gs-wsay', {}, [count, name, note]);
    var index = h('ol', 'gs-windex', { 'aria-label': 'Screens on the wheel' });
    var glow = h('div', 'gs-wglow', { 'aria-hidden': 'true' }), pin = h('div', 'gs-wpin gs-go-' + OPEN, {}, [glow, stage, h('div', 'gs-wshade', { 'aria-hidden': 'true' }), label, say, index]), tall = h('div', 'gs-tall', {}, [pin]);
    var cards = list.map(function (s, i) {
      var face = h('span', 'gs-wf'), b = h('button', 'gs-wc', { type: 'button', tabindex: '-1', 'aria-label': 'Open ' + s.t }, [face]);
      b.addEventListener('click', function () { if (moved) return; if (i === active && target >= 1) open(s, list, b); else go(i + 1); });
      drum.appendChild(b);
      var x = h('button', '', { type: 'button', text: s.t }); x.addEventListener('click', function () { go(i + 1); });
      index.appendChild(h('li', '', {}, [x]));
      return { s: s, b: b, face: face, x: x, m: null, k: '' };
    });
    root.appendChild(tall);
    var sheetD = sheet(root, function () { return small.matches ? 'p' : 'd'; }, play);
    open = function (s, set, b) { sheetD(s, set, b); play(); };

    function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
    /* one film at a time: the one in front, and none while a screen is open on top of the wheel */
    function play() { cards.forEach(function (c, i) { if (i === front(active) && seen && !root._shut) run(c.m); else halt(c.m); }); }
    /* phones get the phone pictures on an upright card, everything else the desktop ones */
    function dress() {
      var k = small.matches ? 'p' : 'd';
      cards.forEach(function (c) {
        if (c.k === k) return; c.k = k; c.face.textContent = ''; c.m = media(c.s, k, true); c.face.appendChild(c.m); c.face.classList.toggle('gs-long', c.m.tagName === 'IMG' && c.s[k][2] / c.s[k][1] > (k === 'd' ? .63 : 1.4));
        c.face.appendChild(h('span', 'gs-wview', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 12 12"><path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>View' }));
        if (c.m.tagName === 'VIDEO') { var v = c.m; near(tall, function (on) { if (on) v.poster = v._poster; }, '900px'); }
      });
      active = -1; play();
    }
    function size() {
      var w = stage.clientWidth, H = stage.clientHeight; if (!w || !H) return;
      /* the page above gets taller or shorter with the width: stay on the screen that was in front */
      var keep = M.unit && M.w !== w && spot >= 0 && spot <= N ? Math.round(spot) : -1, past = M.unit && spot > N, page = document.documentElement.style;
      var up = small.matches, ratio = up ? .72 : 1.6, cw = up ? Math.min(H * .55 * ratio, w * .86) : Math.min(H * (H > 430 ? .64 : .56) * ratio, w * .84), ch = cw / ratio;
      M = { w: w, h: H, cw: cw, ch: ch, up: up, drum: ch * DRUM, bow: ch * BOW * (up ? .35 : 1), unit: up ? 300 : 420, mid: drum.offsetTop, top: label.firstChild.offsetTop };
      stage.style.perspective = ch * LENS + 'px';
      pin.style.setProperty('--cw', cw + 'px'); pin.style.setProperty('--ch', ch + 'px');
      var end = tail, tallWas = tall.offsetHeight; tall.style.height = H + N * M.unit + 'px';
      /* further down the page: the wheel above grew or shrank (a turned phone), what is on the screen stays there */
      if (past && tall.offsetHeight !== tallWas) {
        page.overflowAnchor = 'none'; scrollBy({ top: tall.getBoundingClientRect().bottom - end, behavior: 'instant' });
        requestAnimationFrame(function () { requestAnimationFrame(function () { page.overflowAnchor = ''; }); });
      }
      if (keep < 0) read(); else go(keep);
      target = Math.round(target); kick();
    }
    function read() { var at = tall.getBoundingClientRect(); spot = -at.top / M.unit; tail = at.bottom; var raw = clamp(spot, 0, N); target = reduced ? Math.round(raw) : raw; }
    function go(i) { scrollTo({ top: scrollY + tall.getBoundingClientRect().top + clamp(i, 0, N) * M.unit, behavior: 'instant' }); read(); kick(); }
    /* where each screen stands before the wheel opens. a: the first one fills the window; b: a wide ring around the title; c: they circle the title in depth */
    var spin = 0, tick = 0;
    function gone(now) { var g = tick ? clamp(now - tick, 0, 100) : 0; tick = now; return g; }
    function pose(i) {
      var w = M.w, H = M.h, t = (i * 360 / N + spin) * Math.PI / 180, s, x, y;
      if (OPEN === 'a') {
        if (i) return { x: 0, y: H * .7, z: 0, ry: 0, rz: 0, s: .8, off: true };
        s = Math.max(w / M.cw, H / M.ch) * 1.02;
        return { x: M.up ? 0 : (w - M.cw * s) / 2 * .86, y: H * .04, z: 0, ry: 0, rz: 0, s: s };  /* a narrow window keeps the phone and its cards, not the middle */
      }
      if (OPEN === 'b') {
        s = M.up ? Math.min(w * .29 / M.cw, H * .19 / M.ch) : Math.min(w * .28 / M.cw, H * .25 / M.ch);
        /* upright: the ring stands above the words. Else around them, a little squarer than an ellipse, so no picture cuts the corner of the title */
        var room = M.up ? M.top - 16 : H, o = 1 + (M.up ? 0 : .13) * Math.pow(Math.sin(2 * t), 2);
        x = (w / 2 - M.cw * s / 2 - 16) * o; y = (room / 2 - M.ch * s / 2 - (M.up ? 12 : 20)) * o;
        return { x: Math.sin(t) * x, y: -Math.cos(t) * y + room / 2 + (M.up ? 6 : 0) - M.mid, z: 0, ry: 0, rz: Math.sin(t) * 5, s: s };
      }
      s = M.up ? .62 : .6; x = w * (M.up ? .5 : .46); y = Math.cos(t);
      return { x: Math.sin(t) * x, y: y * H * .12 + H * .22, z: (y - 1) * M.ch * .9, ry: -Math.sin(t) * 38, rz: 0, s: s };
    }
    function draw(now) {
      raf = 0; if (!M.unit) return;
      /* EASE is per 60 Hz frame; a faster screen draws more often and takes smaller steps, so the wheel turns at one speed everywhere */
      var gap = target - turn, k = 1 - Math.pow(1 - EASE, (was ? clamp(now - was, 0, 100) : 1000 / 60) * .06);
      turn = Math.abs(gap) < .0005 || reduced ? target : turn + gap * k; was = turn === target ? 0 : now;
      var m = clamp(turn, 0, 1), pos = Math.max(0, turn - 1), R = Math.PI / 180;
      drum.style.transform = 'translateZ(' + -m * M.drum + 'px)';
      if (m < 1 && seen && !reduced && OPEN !== 'a') { spin += gone(now) * .006; kick(); }
      cards.forEach(function (c, i) {
        /* the next screen waits below and comes up as the page goes down */
        var d = i - pos, a = -d * STEP, o = pose(i), q = 1 - m;
        c.b.style.transform = 'translate3d(' + (q * o.x - m * M.bow * (1 - Math.cos(a * R))) + 'px,' + q * o.y + 'px,' + q * o.z + 'px) rotateY(' + q * o.ry + 'deg) rotateZ(' + q * o.rz + 'deg) rotateX(' + m * a + 'deg) translateZ(' + m * M.drum + 'px)';
        var off = m > .5 ? Math.abs(d) > CULL : o.off; c.b.style.opacity = off ? 0 : 1; c.b.style.pointerEvents = off ? 'none' : '';
        c.b.style.zIndex = Math.round(100 - Math.abs(d) * 2);
        c.face.style.transform = 'scale(' + (o.s + (1 - o.s) * m) + ')';
      });
      label.style.opacity = clamp(1 - m * 2.6, 0, 1); var told = clamp(m * 2.5 - 1.5, 0, 1); say.style.opacity = told; say.style.visibility = told ? '' : 'hidden'; index.style.opacity = OPEN === 'a' ? 1 : m; index.style.pointerEvents = m || OPEN === 'a' ? '' : 'none'; pin.style.setProperty('--m', m.toFixed(3));
      var at = turn < .5 ? -1 : clamp(Math.round(pos), 0, N - 1); glow.style.backgroundColor = 'rgb(' + list[Math.max(0, at)].c + ')';
      if (at !== active) mark(at);
      if (turn !== target) kick();
    }
    function front(at) { return at < 0 && OPEN === 'a' ? 0 : at; }  /* the film that fills the window plays before the wheel opens */
    function mark(at) {
      /* the keyboard stays with the screen in front; the ones turned away are out of its reach, the list still names all of them */
      var f = document.activeElement; if (at >= 0 && f !== cards[at].b && cards.some(function (c) { return c.b === f; })) { f = cards[at].b; f.tabIndex = 0; f.focus({ preventScroll: true }); }
      cards.forEach(function (c, i) { var on = i === at; c.b.setAttribute('aria-hidden', !on && c.b !== f); c.b.tabIndex = on ? 0 : -1; c.b.classList.toggle('gs-front', on); if (on) c.x.setAttribute('aria-current', 'true'); else c.x.removeAttribute('aria-current'); });
      active = at; play(); if (at < 0) return;
      name.textContent = list[at].t; note.textContent = list[at].n; count.textContent = (at + 1) + ' / ' + N;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    /* scrolling stops anywhere; the wheel does not: it settles on the nearest screen */
    addEventListener('scroll', function () {
      if (!M.unit || stage.clientWidth !== M.w) return;  /* a new width: size() comes next and puts it right */
      read(); if (!seen) return; kick(); clearTimeout(rest); rest = setTimeout(function () { target = Math.round(target); kick(); }, SETTLE);
    }, { passive: true });
    near(tall, function (on) { seen = on; if (on) { size(); target = Math.round(target); kick(); } play(); }, '200px');
    if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else addEventListener('resize', size);
    if (small.addEventListener) small.addEventListener('change', function () { dress(); size(); root._again(); });
    root.addEventListener('keydown', function (e) {
      var by = ({ ArrowDown: 1, ArrowUp: -1 })[e.key]; if (!by || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('dialog')) return;
      read(); target = Math.round(target); var to = clamp(target + by, 0, N); if (to === target || spot < -.5 || spot > N + .5) return;  /* at either end, or away from the wheel, the page scrolls as usual */
      e.preventDefault(); go(to); if (document.activeElement.classList.contains('gs-wc')) { var n = cards[Math.max(0, to - 1)]; n.b.tabIndex = 0; n.b.focus({ preventScroll: true }); }
    });
    /* a mouse can also take hold of it */
    var from = null, moved = false;
    stage.addEventListener('pointerdown', function (e) { moved = false; if (e.pointerType === 'mouse' && e.button === 0) from = e.clientY; });
    addEventListener('pointermove', function (e) { if (from === null) return; var dy = from - e.clientY; if (!moved && Math.abs(dy) < 6) return; moved = true; from = e.clientY; pin.classList.add('gs-held'); scrollBy({ top: dy, behavior: 'instant' }); });
    function letGo() { from = null; pin.classList.remove('gs-held'); setTimeout(function () { moved = false; }, 0); }  /* after the click that ends a pull */
    addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
    name.textContent = list[0].t; dress(); size();
  }

  /* on a reload or Back the browser puts the page back where it was before this block has its height, then moves it on by that height: keep it still until loaded */
  function hold() {
    var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0], root = document.documentElement;
    if (!n || n.type === 'navigate' || document.readyState === 'complete') return;
    root.style.overflowAnchor = 'none';
    addEventListener('load', function () { setTimeout(function () { root.style.overflowAnchor = ''; }, 500); });
  }

  function build(el) {
    if (el._gs || LOOK === '0') return;
    if (el.closest('x-dc')) return;  /* the page runtime copies its template from here: built now, everything below would be on the page twice */
    el._gs = 1; el.classList.add('gs', 'gs-' + LOOK); hold();
    ({ a: lookA, b: lookB, c: lookC, d: lookD })[LOOK](el);
  }
  if (!window.customElements) return;
  customElements.define('gacha-screens', class extends HTMLElement { connectedCallback() { build(this); } });
})();
