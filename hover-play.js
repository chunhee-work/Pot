/* Film cards play where they are: point the mouse at one and ten seconds of its
   film play at once, muted, round and round, inside the card; move off and the
   still comes back. A click still opens the whole film with sound (openLb in the
   page). Each card names its clip in data-lb-clip, without the ending: .webm and
   .mp4 lie side by side. Clips are fetched when their card comes near the window,
   so they are ready before the mouse gets there.
   A finger never triggers it, nor does a visitor who asked for less motion, and
   neither fetches anything. A clip that cannot play leaves the still in place.
   The card also gives off a soft light in the film's own colours: the still,
   blurred, behind the card, with a little white so that dark ones show too. */
(function () {
  if (window.__hp) return; window.__hp = 1; // the page runtime runs this file twice: one copy is enough
  var less = matchMedia('(prefers-reduced-motion: reduce)');
  var cur = null;

  var css = document.createElement('style');
  css.textContent =
    '.hp-f{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:0;transition:opacity .25s cubic-bezier(.32,.72,0,1)}' +
    '.hp-on>.hp-f{opacity:1;transition-duration:.12s}' +
    /* only when a clip is late: a line runs round the play button */
    '[data-lb-yt]>span::after{content:"";position:absolute;inset:-1px;border-radius:50%;border:1.5px solid transparent;border-top-color:#f5f5f2;opacity:0;transition:opacity .2s}' +
    '.hp-wait>span::after{opacity:1;transition-delay:.15s;animation:hp-turn .8s linear infinite}' +
    '@keyframes hp-turn{to{transform:rotate(1turn)}}' +
    ':has(>[data-lb-yt]){position:relative;isolation:isolate}' +
    ':has(>[data-lb-yt])::before{content:"";position:absolute;z-index:-1;inset:7px 7px auto;aspect-ratio:16/9;border-radius:16px;pointer-events:none;' +
    'background:linear-gradient(rgba(245,245,242,.15) 0 0),var(--hp-still) center/cover;filter:blur(28px) saturate(1.7) brightness(1.6);opacity:0;transition:opacity .4s cubic-bezier(.32,.72,0,1)}' +
    '.hp-lit::before{opacity:.8;transition-duration:.6s}';
  document.head.appendChild(css);

  /* the card's film, on its way or already here */
  function film(card) {
    if (card._hp) return card._hp;
    var v = card._hp = document.createElement('video');
    v.className = 'hp-f';
    v.muted = v.loop = v.playsInline = true;
    v.preload = 'auto';
    v.disablePictureInPicture = true;
    v.setAttribute('aria-hidden', 'true');
    function failed() { // next time starts afresh
      v.remove(); card._hp = null; card.classList.remove('hp-wait', 'hp-on');
      v.dispatchEvent(new Event('hp-failed'));
    }
    ['webm', 'mp4'].forEach(function (ext) {
      var s = document.createElement('source');
      s.type = 'video/' + ext;
      s.src = card.getAttribute('data-lb-clip') + '.' + ext;
      v.appendChild(s);
    });
    v.lastChild.addEventListener('error', failed);
    v.addEventListener('error', failed);
    v.addEventListener('playing', function () {
      if (card !== cur) { v.pause(); return; }
      card.classList.remove('hp-wait');
      card.classList.add('hp-on');
    });
    card.appendChild(v);
    return v;
  }

  function stop() {
    if (!cur) return;
    var v = cur._hp;
    cur.classList.remove('hp-wait', 'hp-on');
    cur = null;
    if (v) v.pause();
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var card = e.target.closest && e.target.closest('[data-lb-yt]');
    if (!card || card === cur || card.contains(e.relatedTarget)) return;
    card.parentNode.style.setProperty('--hp-still', 'url("' + new URL(card.getAttribute('data-lb'), document.baseURI) + '")');
    card.parentNode.classList.add('hp-lit');
    if (less.matches || !card.hasAttribute('data-lb-clip')) return;
    stop();
    cur = card;
    card.classList.add('hp-wait');
    film(card).play().catch(function () {}); // refused or interrupted: the still stays
  });
  document.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse') return;
    var card = e.target.closest && e.target.closest('[data-lb-yt]');
    if (!card || card.contains(e.relatedTarget)) return;
    card.parentNode.classList.remove('hp-lit');
    stop();
  });
  document.addEventListener('click', stop, true); // the big player takes over
  document.addEventListener('visibilitychange', function () { // another tab: hold the film, and go on when the visitor is back
    var v = cur && cur._hp;
    if (v) document.hidden ? v.pause() : v.play().catch(function () {});
  });

  /* fetch ahead, for a mouse and a line that can spare it: only cards the visitor
     lingers near, and one clip at a time, so what is on screen keeps the line */
  function ahead() {
    if (less.matches || !matchMedia('(hover: hover) and (pointer: fine)').matches || (navigator.connection || {}).saveData) return;
    var queue = [], busy = false;
    function next() {
      if (busy) return;
      var card = queue.shift();
      if (!card) return;
      if (card._hp) { next(); return; }
      busy = true;
      var v = film(card), done = function () { busy = false; next(); };
      v.addEventListener('canplaythrough', done, { once: true });
      v.addEventListener('hp-failed', done, { once: true });
    }
    var near = new IntersectionObserver(function (seen) {
      seen.forEach(function (s) {
        var card = s.target;
        clearTimeout(card._hpNear);
        if (s.isIntersecting) card._hpNear = setTimeout(function () { queue.push(card); next(); }, 200);
        else queue = queue.filter(function (c) { return c !== card; });
      });
    }, { rootMargin: '40% 0px' });
    document.querySelectorAll('[data-lb-clip]').forEach(function (c) { near.observe(c); });
  }
  if (document.readyState === 'complete') ahead(); else addEventListener('load', ahead);
})();
