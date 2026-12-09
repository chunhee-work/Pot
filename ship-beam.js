// Animated beams for the "How it ships" diagram (#ship).
// Vanilla port of Ballmac UI's Animated Beam (based on Magic UI's Animated Beam, MIT):
// a dash with a tail-to-head gradient and a soft glow slides along each line,
// pauses off-screen / in background tabs, and stays still under reduced motion.
// The light travels bottom to top: from staging up to live.
// Layouts: ?sb=a every line has its own beam, ?sb=b one long beam along the whole route (default),
// ?sb=c the long beam plus a beam circling each review loop, ?sb=0 the old dot.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var TAIL = '#2fd4a3', HEAD = '#c9ffef';
  var uid = 0;

  function el(name, attrs) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // Gentle in-out so the pulse accelerates away and settles in, like a signal arriving.
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function makeBeam(layer, defs, d, o) {
    var id = 'sfb' + (++uid);
    var width = o.width || 2;
    var length = Math.min(Math.max(o.pulse || 0.35, 0.05), 1);
    var grad = el('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 0, x2: 1, y2: 0 });
    grad.appendChild(el('stop', { offset: '0%', 'stop-color': TAIL, 'stop-opacity': 0 }));
    grad.appendChild(el('stop', { offset: '35%', 'stop-color': TAIL }));
    grad.appendChild(el('stop', { offset: '100%', 'stop-color': HEAD }));
    var filter = el('filter', { id: id + 'f', x: '-50%', y: '-50%', width: '200%', height: '200%' });
    filter.appendChild(el('feGaussianBlur', { stdDeviation: width * 1.5 }));
    defs.appendChild(grad);
    defs.appendChild(filter);
    var common = { d: d, fill: 'none', pathLength: 1, stroke: 'url(#' + id + 'g)', 'stroke-linecap': 'round', 'stroke-dasharray': length + ' 3' };
    var glow = el('path', common);
    glow.setAttribute('stroke-width', width * 3);
    glow.setAttribute('filter', 'url(#' + id + 'f)');
    var pulse = el('path', common);
    pulse.setAttribute('stroke-width', width);
    pulse.setAttribute('class', 'sf-pulse');
    glow.style.opacity = pulse.style.opacity = '0';
    layer.appendChild(glow);
    layer.appendChild(pulse);
    var total = pulse.getTotalLength();
    var cycle = o.duration + (o.repeatDelay == null ? 0.8 : o.repeatDelay);
    function at(f) { var a = Math.min(Math.max(f, 0), 1) * total; return pulse.getPointAtLength(o.reverse ? total - a : a); }
    return {
      still: function () {
        pulse.removeAttribute('stroke-dasharray');
        glow.style.display = 'none';
        grad.setAttribute('x1', at(0).x); grad.setAttribute('y1', at(0).y);
        grad.setAttribute('x2', at(1).x); grad.setAttribute('y2', at(1).y);
        pulse.style.opacity = '0.45';
      },
      paint: function (sec) {
        var e = sec - (o.delay || 0);
        var local = e < 0 ? -1 : (e % cycle) / o.duration;
        if (local < 0 || local > 1) { pulse.style.opacity = glow.style.opacity = '0'; return; }
        var head = easeInOut(local) * (1 + length), tail = head - length;
        pulse.style.strokeDashoffset = glow.style.strokeDashoffset = String(o.reverse ? -(1 - head) : -tail);
        pulse.style.opacity = '1';
        glow.style.opacity = '0.55';
        var t = at(tail), h = at(head);
        grad.setAttribute('x1', t.x); grad.setAttribute('y1', t.y);
        grad.setAttribute('x2', h.x); grad.setAttribute('y2', h.y);
      }
    };
  }

  function ring(cx, cy, r) {
    // Starts at the top and goes clockwise, so it reads as a loop going round.
    return 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 1 1 ' + cx + ' ' + (cy + r) + ' A' + r + ' ' + r + ' 0 1 1 ' + cx + ' ' + (cy - r);
  }

  function init() {
    var svg = document.querySelector('#ship .sf-svg');
    var lines = svg && svg.querySelector('.sf-lines');
    if (!lines) return;
    var m = /[?&]sb=([a-c0])/.exec(location.search);
    var mode = m ? m[1] : 'b';
    if (mode === '0') return;
    var defs = el('defs', {});
    var layer = el('g', { class: 'sf-beams', 'aria-hidden': 'true' });
    svg.insertBefore(defs, svg.firstChild);
    lines.parentNode.insertBefore(layer, lines.nextSibling);
    var beams = [];
    var route = svg.querySelector('#sf-run').getAttribute('d');
    if (mode === 'a') {
      var segs = lines.querySelectorAll('path:not(#sf-run)');
      for (var i = 0; i < segs.length; i++) {
        beams.push(makeBeam(layer, defs, segs[i].getAttribute('d'), { duration: 3.2, delay: (segs.length - 1 - i) * 0.35, pulse: 0.35, reverse: true }));
      }
    } else {
      beams.push(makeBeam(layer, defs, route, { duration: 6, pulse: 0.16, repeatDelay: 0.6, reverse: true }));
      if (mode === 'c') {
        beams.push(makeBeam(layer, defs, ring(250, 470, 50), { duration: 2.6, pulse: 0.3, repeatDelay: 0.4, delay: 1.6 }));
        beams.push(makeBeam(layer, defs, ring(250, 640, 50), { duration: 2.6, pulse: 0.3, repeatDelay: 0.4, delay: 2.6 }));
      }
    }

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      beams.forEach(function (b) { b.still(); });
      return;
    }

    var frame = 0, visible = true, start = null;
    function paint(now) {
      if (start == null) start = now;
      var sec = (now - start) / 1000;
      for (var i = 0; i < beams.length; i++) beams[i].paint(sec);
      frame = requestAnimationFrame(paint);
    }
    function run() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(paint);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0] ? en[0].isIntersecting : true; run(); }).observe(svg);
    }
    document.addEventListener('visibilitychange', run);
    run();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
