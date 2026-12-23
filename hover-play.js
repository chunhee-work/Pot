/* Film cards play where they are: point the mouse at one and its film starts,
   muted, inside the card; move off and it stops and the still comes back. A
   click still opens the big player with sound (openLb in the page).
   Nothing is asked of YouTube until a card is pointed at. A finger never
   triggers it, nor does a visitor who asked for less motion, and a film that
   cannot play simply leaves the still where it was. */
(function () {
  if (window.__hp) return; window.__hp = 1; // the page runtime runs this file twice: one copy is enough
  var HOST = 'https://www.youtube-nocookie.com';
  /* YouTube lays its title, logo and a pause mark over the first seconds of any
     film, at a fixed size. The player is laid out this many times larger than
     the card and scaled back, so they shrink to specks and the film is in HD. */
  var ZOOM = 4;
  var REST = 120; // ms the mouse has to stay, so crossing a card loads nothing
  var less = matchMedia('(prefers-reduced-motion: reduce)');
  var cur = null, timer = 0;

  var css = document.createElement('style');
  css.textContent =
    '.hp-f{position:absolute;left:0;top:0;width:' + ZOOM * 100 + '%;height:' + ZOOM * 100 + '%;border:0;pointer-events:none;' +
    'transform:scale(' + 1 / ZOOM + ');transform-origin:0 0;opacity:0;transition:opacity .25s cubic-bezier(.32,.72,0,1)}' +
    '.hp-on>.hp-f{opacity:1;transition-duration:.4s}' +
    /* while the film is on its way, a line runs round the play button */
    '[data-lb-yt]>span::after{content:"";position:absolute;inset:-1px;border-radius:50%;border:1.5px solid transparent;border-top-color:#f5f5f2;opacity:0;transition:opacity .2s}' +
    '.hp-wait>span::after{opacity:1;animation:hp-turn .8s linear infinite}' +
    '@keyframes hp-turn{to{transform:rotate(1turn)}}';
  document.head.appendChild(css);

  function send(card, msg) {
    var f = card._hp;
    if (f && f.ready) f.contentWindow.postMessage(JSON.stringify(msg), HOST);
  }
  function command(card, name) { send(card, { event: 'command', func: name, args: [] }); }

  function show(card) { card.classList.remove('hp-wait'); card.classList.add('hp-on'); }

  function start(card) {
    cur = card;
    card.classList.add('hp-wait');
    timer = setTimeout(function () { card.classList.remove('hp-wait'); }, 8000); // it is not coming
    var f = card._hp;
    if (f) { command(card, 'playVideo'); if (f.state === 1) show(card); return; }
    f = card._hp = document.createElement('iframe');
    f.className = 'hp-f';
    f.setAttribute('allow', 'autoplay; encrypted-media');
    f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.inert = true;
    f.onload = function () { f.ready = true; send(card, { event: 'listening', id: 1, channel: 'widget' }); };
    f.src = HOST + '/embed/' + card.getAttribute('data-lb-yt') +
      '?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&playsinline=1&rel=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    card.appendChild(f);
  }

  function stop() {
    clearTimeout(timer);
    if (!cur) return;
    var card = cur;
    cur = null;
    card.classList.remove('hp-wait', 'hp-on');
    command(card, 'pauseVideo');
  }

  /* the player reports 1 when frames are really moving and 0 at the end */
  addEventListener('message', function (e) {
    if (e.origin !== HOST) return;
    var card = [].find.call(document.querySelectorAll('[data-lb-yt]'), function (c) { return c._hp && c._hp.contentWindow === e.source; });
    if (!card) return;
    var info;
    try { info = JSON.parse(e.data).info; } catch (err) { return; }
    if (!info || typeof info.playerState !== 'number') return;
    card._hp.state = info.playerState;
    if (info.playerState === 1) { if (card === cur) show(card); else command(card, 'pauseVideo'); }
    else if (info.playerState === 0) card.classList.remove('hp-on');
  });

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || less.matches) return;
    var card = e.target.closest && e.target.closest('[data-lb-yt]');
    if (!card || card === cur || card.contains(e.relatedTarget)) return;
    stop();
    timer = setTimeout(start, REST, card);
  });
  document.addEventListener('pointerout', function (e) {
    var card = e.target.closest && e.target.closest('[data-lb-yt]');
    if (card && !card.contains(e.relatedTarget)) stop();
  });
  document.addEventListener('click', stop, true); // the big player takes over
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
})();
