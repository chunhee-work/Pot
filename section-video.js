/* <section-video src="…" poster="…"> — an ambient backdrop for one section.
   It costs nothing until the section is close: the file is only fetched when
   the band comes within a screen, and playback stops whenever it scrolls out,
   so a video far down the page never competes with the page's first paint. */
(function () {
  if (customElements.get('section-video')) return;

  class SectionVideo extends HTMLElement {
    connectedCallback() {
      if (this._booted) { this.watch(); return; }
      this.video = this.querySelector('video');
      if (!this.video) {
        if ((this._tries = (this._tries || 0) + 1) < 120) requestAnimationFrame(() => this.connectedCallback());
        return;
      }
      this._booted = true;
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.src = this.getAttribute('src');
      this.webm = this.getAttribute('src-webm');
      this.portrait = this.getAttribute('src-portrait');
      this.portraitWebm = this.getAttribute('src-portrait-webm');
      this.watch();
    }

    disconnectedCallback() { if (this.io) this.io.disconnect(); if (this.near) this.near.disconnect(); }

    /* the poster is a still the size of the band, so it waits for the band too */
    poster() {
      this.place();
      const p = this.video.getAttribute('data-poster');
      if (p && !this.video.getAttribute('poster')) this.video.setAttribute('poster', p);
    }

    watch() {
      if (this.io) this.io.disconnect();
      if (this.near) this.near.disconnect();
      if (!('IntersectionObserver' in window)) { this.poster(); this.load(); return; }
      this.near = new IntersectionObserver((entries) => {
        if (entries.some((en) => en.isIntersecting)) { this.poster(); this.near.disconnect(); if (this.first()) this.preload(); }
      }, { rootMargin: '150% 0px' });
      this.near.observe(this);
      if (this.first()) { const go = () => setTimeout(() => { if (this.isConnected && this.getClientRects().length) this.preload(); }, 600); if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true }); }
      // a wide margin loads it; a tight one decides whether it should be running
      this.io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
          this.wanted = en.isIntersecting;
          if (en.isIntersecting) { if (!this.off() && this.onscreen()) this.load(); this.play(); }
          else this.pause();
        });
      }, { rootMargin: '600px 0px' });
      this.io.observe(this);
    }

    /* a band taller than it is wide only ever shows the middle of a 16:9
       frame, so it gets a cut made for that shape: sharper, and half the bytes.
       portrait-under: only below this many pixels across (a hero that fills a
       tablet needs the big file, or it is soft) */
    tall() { const w = this.clientWidth; return !!this.portrait && this.clientHeight > w * 1.1 && w < (+this.getAttribute('portrait-under') || Infinity); }

    /* the upright cut begins on the middle of the wide picture: the still is shown from there too, or the picture jumps when the film starts */
    place() {
      if (!this.portrait) return;
      if (this._at === undefined) this._at = this.video.style.objectPosition;
      this.video.style.objectPosition = this.tall() ? '50% 50%' : this._at;
    }

    /* a phone turned on its side asks for the other cut, from the second it was at */
    turn() {
      if (!this._loaded || !this.isConnected || !this.clientWidth || this.tall() === this._tall) return;
      const at = this.video.currentTime;
      this.video.addEventListener('loadedmetadata', () => { this.video.currentTime = at; }, { once: true });
      this.pick();
    }

    load() {
      if (this._loaded || !this.src) return;
      /* a band close to the top of the page would otherwise start its
         download while the hero is still painting; the poster covers the wait */
      if (document.readyState !== 'complete') {
        this.poster();
        if (!this._waiting) { this._waiting = true; addEventListener('load', () => { if (!this.off() || this._early) this.load(); if (this.wanted) this.play(); }, { once: true }); }
        return;
      }
      this._loaded = true;
      this.poster();
      /* Safari will refuse a play() issued before there are frames to show, so
         ask again the moment there are */
      ['loadeddata', 'canplay', 'canplaythrough'].forEach((ev) =>
        this.video.addEventListener(ev, () => { if (this.wanted) this.play(); }));
      this.video.muted = true;      // the property, not just the attribute
      /* an ambient backdrop never stops: force the loop, and restart by hand
         if a browser still reports 'ended' */
      this.video.loop = true;
      this.video.addEventListener('ended', () => { this.video.currentTime = 0; if (this.wanted) this.play(); });
      this.pick();
      if (this.portrait) addEventListener('resize', () => this.turn());
    }

    /* the file for the shape the band has now */
    pick() {
      const tall = this._tall = this.tall(); this.place();
      const mp4 = tall ? this.portrait : this.src;
      const webm = tall ? this.portraitWebm : this.webm;
      /* VP9 is the smaller file wherever it decodes and H.264 covers the rest —
         except on Apple devices, where H.264 is the hardware-decoded path and
         VP9 is often decoded in software, at the battery's expense */
      const apple = /Apple/.test(navigator.vendor || '');
      const vp9 = webm && !apple && this.video.canPlayType('video/webm; codecs="vp9"');
      this.video.src = vp9 ? webm : mp4;
      this.video.load();
    }

    play() {
      /* a still frame is the whole experience under reduced motion */
      /* offstage: a page (the work wheel) can hold a backdrop that is fully faded out */
      if (this.reduced || this.off()) return;
      /* an offstage band (a stacked hero that is not showing) does not fetch its
         file until it comes onstage, so stacked heroes do not all download at once */
      if (!this._loaded) { if (this.wanted && this.onscreen()) this.load(); return; }
      if (!this.video.paused) return;
      const p = this.video.play();
      if (p && p.catch) p.catch(function () {});
    }

    /* offstage: set by the page, or a stacked hero (.ph-it) that is not the one showing */
    off() { if (this.offstage) return true; const it = this.closest('.ph-it'); return !!(it && !it.classList.contains('is-on') && !it.classList.contains('is-near')); }

    /* a stacked hero waits until its stack is on screen; other bands load within the margin */
    onscreen() { if (!this.closest('.ph-it')) return true; const r = this.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }

    /* the hero a stack opens on: fetched ahead, once the page itself has loaded, so that it is already
       moving when the first bit of it shows. Every route is the same file, so only where the stack has a box */
    first() { const it = this.closest('.ph-it'); return !!it && !it.previousElementSibling?.classList.contains('ph-it') && !this.reduced && !(navigator.connection && navigator.connection.saveData); }

    /* fetch ahead without playing: the next hero in a stack, one step early */
    preload() { this._early = true; this.load(); }

    pause() { if (this._loaded && !this.video.paused) this.video.pause(); }
  }

  customElements.define('section-video', SectionVideo);
})();
