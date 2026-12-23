/* Film cards play where they are: point the mouse at one and ten seconds of its
   film play at once, muted, round and round, inside the card; move off and the
   still comes back. A click still opens the whole film with sound (openLb in the
   page). Each card names its clip in data-lb-clip, without the ending: .webm and
   .mp4 lie side by side, and next to them -a.webm and -a.mp4, the same clip's
   first second and a half (cut, not encoded again: the pictures are the same).
   On a quick line the openings are fetched as soon as the cards are on the page, so
   any card can start at once; the whole clip takes over where the opening is when it
   arrives. Whole clips are fetched when their card comes near the window, and on a
   slow line the openings too. Both are kept in memory. (Left to itself the browser lets go of a waiting clip and asks for it
   again, twice, when the mouse arrives.)
   A finger never triggers it, nor does a visitor who asked for less motion, and
   neither fetches anything. A clip that cannot play leaves the still in place.
   The card under the mouse is lit and the rest of the page goes dark: a bright edge
   round the film, a wide light in the film's own colours behind the card (the
   still, blurred, with a little white so that dark ones show too), and a shadow
   from the card out over everything else. */
(function () {
  if (window.__hp) return; window.__hp = 1; // the page runtime runs this file twice: one copy is enough
  var less = matchMedia('(prefers-reduced-motion: reduce)');
  var cur = null;
  var openings = [], queue = [], loads = []; // cards to fetch the opening for, cards near the window (both), the fetches under way
  var wait = null; // the card whose film the mouse is waiting for

  var css = document.createElement('style');
  css.textContent =
    '.hp-f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:0;transition:opacity .25s cubic-bezier(.32,.72,0,1)}' +
    '.hp-go>.hp-a,.hp-on>.hp-w{opacity:1;transition-duration:.12s}' +
    /* only when a clip is late: a line runs round the play button */
    '[data-lb-yt]>span::after{content:"";position:absolute;inset:-1px;border-radius:50%;border:1.5px solid transparent;border-top-color:#f5f5f2;opacity:0;transition:opacity .2s}' +
    '.hp-wait>span::after{opacity:1;transition-delay:.15s;animation:hp-turn .8s linear infinite}' +
    '@keyframes hp-turn{to{transform:rotate(1turn)}}' +
    /* the light: an edge round the film, its colours behind the card */
    '[data-lb-yt]{transition:box-shadow .4s cubic-bezier(.32,.72,0,1)}' +
    '.hp-lit>[data-lb-yt]{box-shadow:0 0 0 1.5px rgba(245,245,242,.7),0 0 44px 2px rgba(245,245,242,.3)}' +
    ':has(>[data-lb-yt]){position:relative;isolation:isolate}' +
    ':has(>[data-lb-yt])::before,:has(>[data-lb-yt])::after{content:"";position:absolute;pointer-events:none;opacity:0;transition:opacity .4s cubic-bezier(.32,.72,0,1)}' +
    ':has(>[data-lb-yt])::before{z-index:-1;inset:-18px -18px auto;aspect-ratio:16/8.1;border-radius:44px;' +
    'background:linear-gradient(rgba(245,245,242,.2) 0 0),var(--hp-still) center/cover;filter:blur(32px) saturate(1.4) brightness(1.6)}' + // a wider blur holds up the film's first picture
    /* the dark: over the whole page but the card */
    ':has(>[data-lb-yt])::after{z-index:-2;inset:0;border-radius:inherit;box-shadow:0 0 0 100vmax rgba(4,4,5,.8);transition-delay:.25s}' + // it stays a moment: on the way to the next card the page must not flash
    ':root:has(.hp-lit) .hp-was::after{transition-delay:0s}' + // the next card's dark takes over
    '.hp-lit::before,.hp-lit::after{opacity:1;transition-delay:0s}' +
    '.hp-top{z-index:81!important}.hp-was{z-index:80!important}' + // above the page, below the menu, which dims by itself
    ':root nav[data-metal]{transition:opacity .45s ease,visibility .45s,filter .4s cubic-bezier(.32,.72,0,1) .25s}' + // the first two are the menu's own
    ':root:has(.hp-lit) nav[data-metal]{filter:brightness(.4);transition-delay:0s}' +
    '[data-navprogress]{transition:opacity .4s cubic-bezier(.32,.72,0,1) .25s}:root:has(.hp-lit) [data-navprogress]{opacity:.25;transition-delay:0s}' + // and the line at the top
    '@media print{:has(>[data-lb-yt])::before,:has(>[data-lb-yt])::after{display:none}}';
  document.head.appendChild(css);

  /* one film in the card, over the still: from memory if it was fetched ahead, else straight off the line */
  function make(card, cls, name, kept, failed) {
    var v = document.createElement('video');
    v.className = 'hp-f ' + cls;
    v.muted = v.playsInline = true;
    v.preload = 'auto';
    v.disablePictureInPicture = true;
    v.setAttribute('aria-hidden', 'true');
    function from(src, type) {
      var s = document.createElement('source');
      s.type = type; s.src = src;
      v.appendChild(s);
    }
    if (kept) from(URL.createObjectURL(kept), kept.type);
    ['webm', 'mp4'].forEach(function (ext) { from(name + '.' + ext, 'video/' + ext); });
    v.lastChild.addEventListener('error', failed);
    v.addEventListener('error', failed);
    return v;
  }

  function opening(card, kept) {
    var a = card._hpA = make(card, 'hp-a', card.getAttribute('data-lb-clip') + '-a', kept, function () { a.remove(); card._hpA = null; });
    a.addEventListener('playing', function () {
      if (card !== cur) { a.pause(); return; }
      card.classList.remove('hp-wait');
      card.classList.add('hp-go');
    });
    a.addEventListener('ended', function () { if (card === cur && !takeOver(card, 3)) card.classList.add('hp-wait'); }); // a slow line: it holds its last picture
    card.insertBefore(a, card._hp || null); // the whole clip lies on top
    if (card === cur && card._hp.readyState < 3 && !card.classList.contains('hp-on')) { // the mouse is waiting for it
      card._hp.pause(); // it was to start at the beginning: now it takes over
      a.play().catch(function () {});
    }
  }

  /* the card's whole clip */
  function film(card, kept) {
    if (card._hp) return card._hp;
    var v = card._hp = make(card, 'hp-w', card.getAttribute('data-lb-clip'), kept, function () { // next time starts afresh
      v.remove(); card._hp = null;
      if (card === cur) stop();
      if (wait === card) go();
    });
    v.loop = true;
    v.addEventListener('playing', function () {
      if (card !== cur) v.pause();
      if (v.paused) return;
      card.classList.remove('hp-wait');
      card.classList.add('hp-on');
      if (card._hpA) card._hpA.pause();
      setTimeout(function () { if (card.classList.contains('hp-on')) card.classList.remove('hp-go'); }, 200); // covered by now: only one film fades when the mouse leaves
    });
    v.addEventListener('canplay', function () { if (card._hpA && card._hpA.ended) takeOver(card, 3); });
    v.addEventListener('canplaythrough', function () { takeOver(card, 4); if (wait === card) go(); });
    card.appendChild(v);
    return v;
  }

  /* the opening is playing: let the whole clip go on from the same picture, once enough of it is here.
     It gets ready a little further on and starts when the opening reaches that point. If getting ready
     took longer than that (a slow line), it tries again further on, at the latest at the opening's end. */
  function takeOver(card, enough) {
    var a = card._hpA, v = card._hp;
    if (!a || !v || card !== cur || v.readyState < enough || !v.paused) return false;
    if (v._hpTurn) return true; // already on its way
    v._hpTurn = true;
    var ahead = .2, at;
    function aim() { at = v.currentTime = Math.min(a.currentTime + ahead, a.duration); }
    aim();
    (function ready() {
      var now = card === cur && card._hp === v && v.paused;
      if (now && !v.seeking && a.currentTime > at + .04) { ahead *= 2; aim(); }
      if (now && (v.seeking || v.readyState < 3 || document.hidden || a.currentTime < at - .02)) { requestAnimationFrame(ready); return; }
      v._hpTurn = false;
      if (now) v.play().catch(function () {});
    })();
    return true;
  }

  function stop() {
    if (!cur) return;
    var card = cur;
    cur = null;
    card.classList.remove('hp-wait', 'hp-go', 'hp-on');
    [card._hpA, card._hp].forEach(function (v) { if (v) v.pause(); });
  }

  /* light a card, or let it go. Its dark has to lie over the rest of the page, so the card and
     whatever holds it come to the front, and stay there until the dark has faded */
  function light(box, on) {
    box.classList.toggle('hp-lit', on);
    for (var el = box; el && el !== document.body; el = el.parentElement) if (el === box || getComputedStyle(el).zIndex !== 'auto') front(el, on);
  }
  function front(el, on) {
    clearTimeout(el._hpWas);
    el.classList.toggle('hp-top', on);
    el.classList.toggle('hp-was', !on);
    if (!on) el._hpWas = setTimeout(function () { el.classList.remove('hp-was'); }, 700);
  }

  /* not while the page slides past under a mouse that rests: it would go dark and bright all the way */
  var slid = -1e3, soon;
  addEventListener('scroll', function () { slid = performance.now(); }, { passive: true });
  function lightUp(box) {
    clearTimeout(soon);
    if (performance.now() - slid < 120) soon = setTimeout(lightUp, 60, box); else light(box, true);
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var card = e.target.closest && e.target.closest('[data-lb-yt]');
    if (!card || card === cur || card.contains(e.relatedTarget)) return;
    card.parentNode.style.setProperty('--hp-still', 'url("' + new URL(card.getAttribute('data-lb'), document.baseURI) + '")');
    lightUp(card.parentNode);
    if (less.matches || !card.hasAttribute('data-lb-clip')) return;
    stop();
    cur = card;
    var a = card._hpA, v = card._hp;
    if (!v) { // the mouse was faster: this film gets the line to itself
      wait = card;
      loads.forEach(function (l) { if (l._hpFor !== card && !(l._hpFor && quick(1000))) l.abort(); }); // its own opening may come through
      v = film(card);
    }
    if (a && v.readyState < 3) { if (a.currentTime) a.currentTime = 0; v = a; } else card.classList.add('hp-wait');
    v.play().catch(function () {}); // refused or interrupted: the still stays
  });
  document.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse') return;
    var card = e.target.closest && e.target.closest('[data-lb-yt]');
    if (!card || card.contains(e.relatedTarget)) return;
    clearTimeout(soon);
    if (card.parentNode.classList.contains('hp-lit')) light(card.parentNode, false);
    stop(); go();
  });
  document.addEventListener('click', function () { stop(); go(); }, true); // the big player takes over
  document.addEventListener('visibilitychange', function () { // another tab: hold the film, and go on when the visitor is back
    var v = cur && (cur.classList.contains('hp-on') || !cur._hpA ? cur._hp : cur._hpA);
    if (v && !v.ended) document.hidden ? v.pause() : v.play().catch(function () {}); // an opening at its end stays there
  });

  /* fetch ahead, for a mouse and a line that can spare it. All the openings
     together: from 40 Mbps at once, from 8 Mbps after the page's own film if that is
     on screen. Then, or first on any other line, only for cards the visitor lingers
     near and one at a time, so what is on screen keeps the line */
  var ext = document.createElement('video').canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mp4';
  function quick(rate) { // bytes per ms, going by the page itself and the files it has fetched so far. Nothing to go by: not quick
    return performance.getEntriesByType('navigation').concat(performance.getEntriesByType('resource')).some(function (r) {
      return r.transferSize > 15e3 && r.transferSize / (r.responseEnd - r.responseStart) > rate;
    });
  }
  var late; // the page has been open long enough: no more waiting for its own film
  function busy() { // the page's own film is on screen and not here yet
    return !late && [].some.call(document.querySelectorAll('section-video video'), function (v) {
      var b = v.getBoundingClientRect();
      return v.readyState < 4 && !v.error && b.height && b.bottom > 0 && b.top < innerHeight;
    });
  }
  function next() {
    if (wait) return;
    if (openings.length && (quick(5000) || quick(1000) && !busy())) openings.splice(0).forEach(function (card) { get(card, '_hpA', '-a', opening, openings); });
    while (queue.length && !loads.length) {
      if (queue[0]._hpA === undefined) get(queue[0], '_hpA', '-a', opening, queue); // once: a card without its opening does with the whole clip
      if (!loads.length) get(queue.shift(), '_hp', '', film, queue);
    }
  }
  function get(card, have, part, put, list) {
    if (card._hp || card[have]) return;
    var load = new AbortController();
    if (part) { load._hpFor = card; card._hpA = null; }
    loads.push(load);
    fetch(card.getAttribute('data-lb-clip') + part + '.' + ext, { priority: 'low', signal: load.signal })
      .then(function (r) { if (!r.ok) throw r; return r.blob(); })
      .then(function (b) { put(card, b); })
      .catch(function (e) { // made way for the mouse: try later. Failed: the mouse will ask again
        if (e.name !== 'AbortError') return;
        if (part) card._hpA = undefined;
        if (list.indexOf(card) < 0) list.unshift(card);
      })
      .then(function () { loads.splice(loads.indexOf(load), 1); next(); });
  }
  function go() { wait = null; setTimeout(next, 100); } // not at once: the mouse may be on its way to the next card
  function ahead() {
    if (less.matches || !matchMedia('(hover: hover) and (pointer: fine)').matches || (navigator.connection || {}).saveData) return;
    var near = new IntersectionObserver(function (seen) {
      seen.forEach(function (s) {
        var card = s.target;
        clearTimeout(card._hpNear);
        if (s.isIntersecting) card._hpNear = setTimeout(function () { queue.push(card); next(); }, 200);
        else if (queue.indexOf(card) > -1) queue.splice(queue.indexOf(card), 1);
      });
    }, { rootMargin: '40% 0px' });
    (function soon() { // the page draws its cards a moment after this file runs, first unseen, then for good
      var here = [].filter.call(document.querySelectorAll('[data-lb-clip]'), function (c) { return c.getClientRects().length; }), done = document.readyState === 'complete';
      if (!here.length && !done) { setTimeout(soon, 50); return; }
      openings = here.slice(); next();
      document.addEventListener('canplaythrough', function (e) { if (e.target.closest('section-video')) next(); }, true);
      function watch() { setTimeout(function () { late = true; next(); }, 4000); next(); here.forEach(function (c) { near.observe(c); }); }
      if (done) watch(); else addEventListener('load', watch);
    })();
  }
  ahead();
})();
