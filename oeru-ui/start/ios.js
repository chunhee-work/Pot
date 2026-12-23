/* Runs only when the copy is shown inside an iPhone on /oeru. The frame's name says how:
   "oeru-ios"      an app: it fills the screen, keeps clear of the island, the round corners and the home bar, and draws the status bar of the oeru iPhone designs
   "oeru-ios-web"  a website, as in Safari: it starts under the status bar, which the frame draws; here only the home bar, and word to the frame about the colour on top */
(function(){
  var web=window.name==='oeru-ios-web';if(!web&&window.name!=='oeru-ios')return;
  var D=document,R=D.documentElement,s=D.createElement('style'),h;
  R.setAttribute('data-ios','');
  s.textContent=(web?'html[data-ios][data-ios]{--sab:34px}#ios-bar div{display:none!important}':'html[data-ios][data-ios]{--sat:50px;--sab:34px;--strip:50px;--h:calc(100dvh - 84px)}'+
    'html[data-ios] #root{position:relative;top:50px}html[data-ios] .sheet{padding-bottom:calc(20px*var(--z,1) + 26px)}')+
    '#ios-bar{position:fixed;z-index:2147483647;inset:0;pointer-events:none;color:#0C2740;transition:color .25s}'+
    '#ios-bar div{display:flex;align-items:center;justify-content:space-between;height:50px;padding:6px 30px 0 46px;font:600 16.5px/1 -apple-system,"SF Pro Text","Instrument Sans","Instrument Sans Fallback",system-ui,sans-serif;letter-spacing:-.2px}'+
    '#ios-bar div::before{content:"";position:absolute;left:50%;top:11px;width:122px;height:35px;margin-left:-61px;border-radius:20px;background:#0a0a0a}'+
    '#ios-bar b{font-weight:600}#ios-bar span{display:flex;gap:6px;align-items:center}'+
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
    h.innerHTML='<div><b>9:41</b><span><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.6c2.2 0 4.2.8 5.7 2.2l1.2-1.3A10 10 0 008 .8 10 10 0 001.1 3.5l1.2 1.3A8.2 8.2 0 018 2.6zm0 3.6c1.2 0 2.4.5 3.2 1.2l1.2-1.3A6.6 6.6 0 008 4.4c-1.7 0-3.2.6-4.4 1.7l1.2 1.3A4.8 4.8 0 018 6.2zm0 3.4l2-2a2.9 2.9 0 00-4 0z"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45"/></svg></span></div><i></i>';
    R.appendChild(h);tone()}
  /* after the page is up, so the page's own start-up never meets a stranger in its markup */
  function go(){draw();setInterval(draw,300)}
  if(D.readyState==='complete')go();else addEventListener('load',go);
})();
