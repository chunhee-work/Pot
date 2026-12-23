/* Runs only when the copy is shown inside an iPhone on /oeru. The frame's name says how:
   "oeru-ios"      an app: it fills the screen, keeps clear of the island, the round corners and the home bar, and draws the status bar of the oeru iPhone designs
   "oeru-ios-web"  a website, as in Safari: it starts under the status bar, which the frame draws; here only the home bar, and word to the frame about the colour on top */
(function(){
  var web=window.name==='oeru-ios-web';if(!web&&window.name!=='oeru-ios')return;
  var D=document,R=D.documentElement,s=D.createElement('style'),h;
  R.setAttribute('data-ios','');
  s.textContent=(web?'html[data-ios][data-ios]{--sab:34px}#ios-bar svg{display:none}':'html[data-ios][data-ios]{--sat:50px;--sab:34px;--strip:50px;--h:calc(100dvh - 84px)}'+
    'html[data-ios] #root{position:relative;top:50px}html[data-ios] .sheet{padding-bottom:calc(20px*var(--z,1) + 26px)}')+
    '#ios-bar{position:fixed;z-index:2147483647;inset:0;pointer-events:none;color:#000;transition:color .25s}'+
    '#ios-bar svg{position:absolute;left:0;top:0}'+
    '#ios-bar i{position:absolute;left:50%;bottom:8px;width:138px;height:5px;margin-left:-69px;border-radius:3px;background:currentColor}'+
    '#ios-bar.lt{color:#fff}';
  (D.head||R).appendChild(s);
  function rgb(c){var m=/rgba?\(([\d.]+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[,/ ]+([\d.]+))?/.exec(c||'');return m&&(m[4]==null||+m[4]>.5)?(m[1]*.299+m[2]*.587+m[3]*.114)/255:null}
  /* light or dark: follow the page's own header, else what lies under the clock */
  function tone(){var b=D.querySelector('.top .brand'),l=null;
    if(b)l=1-rgb(getComputedStyle(b).color);
    else D.elementsFromPoint(24,24).some(function(e){if(h.contains(e))return false;l=rgb(getComputedStyle(e).backgroundColor);return l!=null});
    h.classList.toggle('lt',l!=null&&l<.5);
    if(web)try{var f=window.frameElement.parentNode,dark=l!=null&&l<.5,c=null;
      /* the first solid colour under the header that suits it; the globe and the city are drawings, so they get their sky */
      D.elementsFromPoint(24,24).concat(D.body).some(function(e){if(dark&&e.tagName==='CANVAS'){c='#0b2237';return true}var g=getComputedStyle(e).backgroundColor,v=rgb(g);if(h.contains(e)||v==null||(v<.5)!==dark)return false;c=g;return true});
      f.style.setProperty('--top',c||(dark?'#0b2237':'#fff'));f.classList.toggle('is-lt',l!=null&&l<.5)}catch(_){}}
  function draw(){if(h&&h.isConnected)return tone();h=D.createElement('div');h.id='ios-bar';h.setAttribute('aria-hidden','true');
    h.innerHTML='<svg viewBox="0 0 390 50" width="390" height="50" fill="currentColor" aria-hidden="true"><path d="M55.07 34.87C57.99 34.87 59.84 32.42 59.84 28.24C59.84 23.77 57.52 22.34 55.21 22.33C52.57 22.3 50.8 24.12 50.8 26.53C50.8 28.83 52.45 30.5 54.59 30.5C55.91 30.5 57.05 29.85 57.64 28.81H57.72C57.72 31.42 56.76 32.98 55.07 32.98C54 32.98 53.29 32.34 53.08 31.4H50.91C51.18 33.4 52.78 34.87 55.07 34.87ZM55.17 28.82C53.88 28.82 52.93 27.8 52.93 26.48C52.93 25.15 53.91 24.11 55.21 24.11C56.52 24.11 57.48 25.2 57.48 26.45C57.48 27.73 56.47 28.82 55.17 28.82ZM63.11 26.78C63.84 26.78 64.42 26.21 64.42 25.47C64.42 24.74 63.84 24.17 63.11 24.17C62.37 24.17 61.8 24.74 61.8 25.47C61.8 26.21 62.37 26.78 63.11 26.78ZM63.11 33.04C63.84 33.04 64.42 32.46 64.42 31.74C64.42 31 63.84 30.43 63.11 30.43C62.37 30.43 61.8 31 61.8 31.74C61.8 32.46 62.37 33.04 63.11 33.04ZM66.41 32.43H72.22V34.7H74.32V32.43H75.89V30.63H74.32V22.5H71.6L66.41 30.69ZM72.26 30.63H68.65V30.53L72.16 24.99H72.26ZM82.33 22.5H79.91L77.23 24.42V26.5L80.08 24.45H80.16V34.7H82.33Z"/><rect x="132" y="10" width="126" height="37" rx="18.5" fill="#000"/><circle cx="239.6" cy="28.5" r="5.4" fill="#0a0c1c"/><circle cx="239.6" cy="28.5" r="3.3" fill="#141b46"/><circle cx="238.7" cy="27.3" r="1.1" fill="#33439c"/><path d="M282 30.4h1.1a1 1 0 011 1v2.3a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-2.3a1 1 0 011-1zM287.35 28h1.1a1 1 0 011 1v4.7a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-4.7a1 1 0 011-1zM292.7 25.3h1.1a1 1 0 011 1v7.4a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-7.4a1 1 0 011-1zM298.05 22.5h1.1a1 1 0 011 1v10.2a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-10.2a1 1 0 011-1z"/><path transform="translate(308.6 22.40)" d="M8.5713 2.46628C11.0584 2.46639 13.4504 3.38847 15.2529 5.04195C15.3887 5.16967 15.6056 5.16806 15.7393 5.03834L17.0368 3.77487C17.1045 3.70911 17.1422 3.62004 17.1417 3.52735C17.1411 3.43467 17.1023 3.34603 17.0338 3.28104C12.3028 -1.09368 4.83907 -1.09368 0.108056 3.28104C0.0395 3.346 0.0006 3.4346 0 3.52728C-0.0006 3.62 0.037 3.70906 0.10469 3.77487L1.40255 5.03834C1.53615 5.16826 1.75327 5.16987 1.88893 5.04195C3.69167 3.38836 6.08395 2.46628 8.5713 2.46628ZM8.56795 6.68656C9.92527 6.68647 11.2341 7.19821 12.2403 8.12234C12.3763 8.25347 12.5907 8.25063 12.7234 8.11594L14.0106 6.79656C14.0784 6.72733 14.116 6.63338 14.115 6.53553C14.114 6.43767 14.0744 6.34461 14.0051 6.27693C10.9418 3.39356 6.19671 3.39356 3.13343 6.27693C3.06402 6.34461 3.02445 6.43771 3.02355 6.53559C3.02265 6.63347 3.06049 6.72738 3.12846 6.79656L4.41528 8.11594C4.54792 8.25063 4.76239 8.25347 4.89838 8.12234C5.90383 7.19882 7.21165 6.68713 8.56795 6.68656ZM11.0924 9.48011C11.0943 9.58546 11.0572 9.68703 10.9899 9.76084L8.81327 12.2156C8.74946 12.2877 8.66247 12.3283 8.5717 12.3283C8.48093 12.3283 8.39394 12.2877 8.33013 12.2156L6.15316 9.76084C6.08585 9.68697 6.04886 9.58537 6.05093 9.48002C6.05299 9.37467 6.09393 9.27493 6.16408 9.20435C7.55411 7.89 9.58929 7.89 10.9793 9.20435C11.0494 9.27498 11.0904 9.37476 11.0924 9.48011Z"/><rect x="333.2" y="22.10" width="25" height="13" rx="4.2" fill="none" stroke="currentColor" opacity=".38"/><rect x="335.2" y="24.10" width="21" height="9" rx="2.5"/><path opacity=".42" d="M359.9 26.55v4.1c.8-.35 1.4-1.1 1.4-2.05s-.6-1.7-1.4-2.05z"/></svg><i></i>';
    R.appendChild(h);tone()}
  /* after the page is up, so the page's own start-up never meets a stranger in its markup */
  function go(){draw();setInterval(draw,300)}
  if(D.readyState==='complete')go();else addEventListener('load',go);
})();
