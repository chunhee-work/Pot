/* Projects as title heroes: ?pc=b switches every 8 s (picker below), ?pc=c follows the scroll.
   The page runtime may re-render the section, so everything is looked up fresh each time. */
(function () {
  var d = document.documentElement, $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, el = 0, last = performance.now(), held = false, DUR = 8000;
  function mode() { return d.getAttribute('data-pc'); }
  function show(i) {
    var its = $$('.ph-it'); if (!its.length) return;
    cur = (i + its.length) % its.length;
    its.forEach(function (it, k) {
      var on = k === cur; it.classList.toggle('is-on', on); it.setAttribute('aria-hidden', on ? 'false' : 'true');
      var sv = it.querySelector('section-video');
      if (sv) { sv.offstage = !on; if (on) { if (sv.play) sv.play(); } else if (sv.pause) sv.pause(); }
    });
    $$('.ph-steps span').forEach(function (s, k) { s.classList.toggle('is-on', k === cur); });
    $$('.ph-tab').forEach(function (b, k) { var on = k === cur; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
  }
  /* ?pt= the pictures keep moving while you scroll (Chun Hee 2026-12-18, after a reference film):
     each hero holds for the first part of its stretch while its picture slowly pushes in,
     then hands over to the next one. a: the screen tilts away and the next rises like a curved screen;
     b: the camera flies through a widening portal into the next world; c: the camera pulls
     back to a dark gallery wall, slides along and pushes into the next one. d (default): the reference film's
     curved screens, push-in and glitch, drawn in WebGL by project-crt.js. 0: the old cross-fade. */
  var T0 = .62;
  function flying() { var t = d.getAttribute('data-pt'); return !reduced && t && t !== '0' ? t : ''; }
  function sm(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function clear(its) { its.forEach(function (it) { it.style.cssText = ''; it.classList.remove('is-near', 'is-mid'); var v = it.querySelector('.ph-vis'); if (v) v.style.cssText = ''; var bd = it.querySelector('.ph-body'); if (bd) bd.style.cssText = ''; }); var f = $('.ph-fly'); if (f) f.style.opacity = 0; }
  var wasFly = false;
  function move(its, x, fly) {
    if (!fly) { if (wasFly) clear(its); wasFly = false; return; }
    wasFly = true;
    var n = its.length, streak = 0;
    its.forEach(function (it, i) {
      var t = x - i, v = it.querySelector('.ph-vis'), st = '', vs = '', role = 'off', q = 0;
      if (i === n - 1 && t > T0) t = Math.min(t, T0);
      if (i === 0 && t < 0) t = 0;
      if (t <= -(1 - T0) || t >= 1) role = 'off';
      else if (t < 0) { role = 'in'; q = (t + 1 - T0) / (1 - T0); }
      else if (t <= T0) role = 'hold';
      else { role = 'out'; q = (t - T0) / (1 - T0); }
      var e = sm(q), h = role === 'hold' ? t / T0 : role === 'out' ? 1 : 0;
      var push = 1 + .07 * h;
      if (role === 'off') st = 'visibility:hidden;opacity:0;transition:none';
      else {
        st = 'visibility:visible;opacity:1;transition:none;z-index:' + (role === 'in' ? 3 : 2) + ';';
        if (fly === 'a') {
          if (role === 'out') st += 'transform:translateY(' + (-e * 58) + 'vh) scale(' + (1 - .4 * e) + ') rotateX(' + (e * 26) + 'deg);border-radius:' + (e * 34) + 'px;filter:brightness(' + (1 - .5 * e) + ')';
          if (role === 'in') st += 'transform:translateY(' + ((1 - e) * 74) + 'vh) scale(' + (.6 + .4 * e) + ') rotateX(' + (-(1 - e) * 28) + 'deg);border-radius:' + ((1 - e) * 34) + 'px';
          vs = 'transform:scale(' + (role === 'in' ? 1 : push) + ')';
        } else if (fly === 'b') {
          if (role === 'out') { vs = 'transform:scale(' + (push + 1.7 * q * q) + ');filter:blur(' + (q * 10).toFixed(2) + 'px) brightness(' + (1 - .35 * q) + ')'; }
          else if (role === 'in') { st += 'clip-path:circle(' + (e * 72).toFixed(2) + '% at 50% 50%)'; vs = 'transform:scale(' + (.5 + .5 * e) + ')'; streak = Math.max(streak, Math.sin(Math.PI * q)); }
          else vs = 'transform:scale(' + push + ')';
        } else {
          var z, xx, ry, o = 1;
          if (role === 'out') { z = -1400 * sm(q * 2); xx = -q * 110; ry = q * 34; }
          else if (role === 'in') { z = -1400 * sm((1 - q) * 2); xx = (1 - q) * 110; ry = -(1 - q) * 34; o = sm(q * 4 - .4); }
          else { z = 0; xx = 0; ry = 0; }
          if (role !== 'hold') st += 'transform:translateX(' + xx + '%) translateZ(' + z + 'px) rotateY(' + ry + 'deg);border-radius:' + (Math.min(1, -z / 500) * 22) + 'px;opacity:' + o;
          vs = 'transform:scale(' + (role === 'in' ? 1 : push) + ')';
        }
      }
      /* b: the words leave before the fly-through starts and arrive once the new world has opened */
      var bd = it.querySelector('.ph-body'), bo = fly !== 'b' ? '' : role === 'out' ? 'opacity:' + (1 - sm(q * 2.5)).toFixed(3) : role === 'in' ? 'opacity:' + sm(q * 2 - 1).toFixed(3) : '';
      if (bd && bd.style.cssText !== bo) bd.style.cssText = bo;
      if (it.style.cssText !== st) it.style.cssText = st;
      if (v && v.style.cssText !== vs) v.style.cssText = vs;
      var near = role === 'in' || role === 'out';
      it.classList.toggle('is-near', near); it.classList.toggle('is-mid', near && fly === 'c');
      if (near) { var sv = it.querySelector('section-video'); if (sv) { sv.offstage = false; if (sv.play) sv.play(); } }
    });
    var fl = $('.ph-fly'); if (fl) fl.style.opacity = fly === 'b' ? streak.toFixed(3) : 0;
  }
  function label(it, txt) { var s = it.querySelector('[data-ph-stage]'); if (s && s.textContent !== txt) s.textContent = txt; }
  function frame(now) {
    var m = mode();
    if (m === 'b' || m === 'c') {
      var its = $$('.ph-it');
      if (its.length) {
        if (!its[cur] || !its[cur].classList.contains('is-on') || its.filter(function (x) { return x.classList.contains('is-on'); }).length !== 1) show(cur);
        /* the next hero's video starts loading one hero early, once the stack is near */
        var sa = its[cur] && its[cur].querySelector('section-video'), sb = its[cur + 1] && its[cur + 1].querySelector('section-video');
        if (sa && sa.wanted && !sa._loaded && sa.play) sa.play();
        if (sa && sa._loaded && sa.onscreen && sa.onscreen() && sb && sb.preload && !sb._early) sb.preload();
        var p = 0;
        if (m === 'b') {
          var st = $('.ph-stage'), r = st && st.getBoundingClientRect(), seen = r && r.bottom > 0 && r.top < innerHeight;
          if (!held && seen && !reduced) el += Math.min(100, now - last);
          p = Math.min(1, el / DUR);
          if (p >= 1) { show(cur + 1); el = 0; p = 0; }
          var tt = $$('.ph-tab .ph-tt'); tt.forEach(function (x, k) { x.style.transform = 'scaleX(' + (k === cur ? p : 0) + ')'; });
        } else {
          var tr = $('[data-ph-track]'), rr = tr.getBoundingClientRect(), span = tr.offsetHeight - innerHeight, f = span > 0 ? Math.min(1, Math.max(0, -rr.top / span)) : 0;
          var x = f * its.length, fly = flying(), k = Math.min(its.length - 1, Math.floor(x + (fly ? (1 - T0) / 2 : 0)));
          if (fly === 'd') { if (typeof window.__crtK === 'number') k = window.__crtK; fly = ''; }
          if (k !== cur) show(k);
          p = Math.min(1, x - Math.floor(x));
          move(its, x, fly);
        }
        its.forEach(function (it) {
          var fill = it.querySelector('.ph-fill'); if (!fill) return;
          fill.classList.remove('ph-run'); fill.style.setProperty('--p', it.classList.contains('is-on') ? p : 0);
          label(it, cur === its.length - 1 && m === 'c' ? 'Last project' : 'Next: ' + it.getAttribute('data-ph-next'));
        });
      }
    }
    last = now; requestAnimationFrame(frame);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ph-go]'); if (!b) return;
    show(+b.getAttribute('data-ph-go')); el = 0;
  });
  document.addEventListener('pointerover', function (e) { held = !!(e.target.closest && e.target.closest('.ph-stage,.ph-tabs')) && mode() === 'b'; });
  document.addEventListener('focusin', function (e) { var it = e.target.closest && e.target.closest('.ph-it'); if (it && mode() !== 'a') { show(+it.getAttribute('data-ph-i')); el = 0; } });
  /* a description longer than its three-line box scrolls inside it; the fade says there is more */
  function more() { $$('.ph-d').forEach(function (e) { e.classList.toggle('is-more', e.scrollHeight > e.clientHeight + 2); }); }
  addEventListener('load', more); addEventListener('resize', more); setTimeout(more, 1500);
  document.addEventListener('scroll', function (e) { var t = e.target; if (t.classList && t.classList.contains('ph-d')) t.classList.toggle('is-end', t.scrollTop + t.clientHeight >= t.scrollHeight - 2); }, true);
  requestAnimationFrame(frame);
})();
