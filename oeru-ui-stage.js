/* /oeru. Two acts, one after the other: oeru.com (its homepage, then the app), then For Workers (its site, then its app). Every device on the stage runs the real interface (the copy in /oeru-ui, sample data only): the page's scroll moves the websites, the apps walk through their screens.
   A picture stands in until a copy is up, and where nothing should run. A click opens the copy at full size, to use. */
window.OERU_UI&&OERU_UI.ready&&OERU_UI.ready(function(box){
  var O=OERU_UI,el=O.el,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ARROW='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var P={
    app:{n:'The app',go:['q','reveal','home','t-plan','jobs','premium'],url:'/oeru-ui/start/?at=',wide:'ud-',phone:'um-',
      at:[['q','Create yourself'],['reveal','This is you'],['link','Connected'],['conn','Workers near you'],['home','Home'],['t-plan','Plan'],['jobs','Jobs'],['community','Community'],['you','You'],['premium','Premium']]},
    site:{n:'oeru.com',net:'oeru.com',url:'/oeru-ui/en/',
      at:[['landing-page/','Home','s-cube1','sm-cube1'],['about/','Who we are','s-about1','sm-about'],['how/','How it works','s-how','sm-how'],['directory/','Directory','s-dir','sm-dir'],['directory/gigs/sample-clean/','A service','s-svc','sm-svc'],['find/','Find a Worker','s-find','sm-find'],['search/','Search','s-search','sm-search'],['join/','Get it done','s-join','sm-join'],['download/','Download','s-down','sm-down'],['connect/authorize/claude/','Connect your AI','s-cl','sm-cl'],['careers/','Careers','s-careers'],['contact/','Contact','s-contact']]},
    wsite:{n:'Workers site',net:'oeru.com/workers',url:'/oeru-ui/en/',at:[['','Home','s-home1','sm-home1']]},
    workers:{n:'Workers app',go:['wjobs','wearn','wrec','wjoin','wav','wsetup'],url:'/oeru-ui/start/worker/?at=',wide:'kd-',phone:'km-',
      at:[['wjoin','Join'],['wav','Character'],['wsetup','Get ready'],['wjobs','Jobs'],['wrec','Record'],['wearn','Earnings'],['wcom','Community'],['wme','Me'],['wuin','Company check']]}
  };
  /* The layers of the stage, in the order they come; two to an act. open: until here it fills the window. from/to: the window heights between which the page's scroll moves a website; deep, how many of its own it goes (all, if left out). near: when its copy may run. stop: where the keyboard brings it. */
  var LAYERS=[
    {id:'home',k:'site',at:'landing-page/',net:'oeru.com',open:1,from:1.5,to:4.25,near:[-1,5.25],stop:1.15,pics:['s-cube1','s-cube2','s-cube3','s-cube4','s-cube5','s-cube6','s-cube7'],tall:['sm-cube1','sm-cube2','sm-cube3','sm-cube4','sm-cube5','sm-cube6','sm-cube7'],say:['oeru.com','Keep scrolling. The homepage plays its story right here.'],calm:'The homepage tells how a plan becomes jobs that real people finish.'},
    {id:'app',k:'app',near:[3.9,6.9],stop:5.6,say:['The app','Say what you need done, and see who can do it.']},
    {id:'globe',k:'wsite',at:'',net:'oeru.com/workers',open:7.9,from:8.12,to:9.1,deep:3.3,near:[5.5,9.9],stop:8.3,pics:['s-home1','s-home2','s-home3'],tall:['sm-home1','sm-home2','sm-home3'],say:['The Workers site','It opens on the globe and lands on one job in Kuala Lumpur.']},
    {id:'wapp',k:'workers',near:[8.5,99],stop:9.95,say:['The Workers app','Pick a job nearby, do it, get paid.']}],END=10.2;
  /* what an iPhone shows above a website; an app draws its own (oeru-ui/start/ios.js) */
  var CLOCK='<div class="ouc-clock" aria-hidden="true"><svg viewBox="0 0 390 50" width="390" height="50" fill="currentColor" aria-hidden="true"><path d="M55.07 34.87C57.99 34.87 59.84 32.42 59.84 28.24C59.84 23.77 57.52 22.34 55.21 22.33C52.57 22.3 50.8 24.12 50.8 26.53C50.8 28.83 52.45 30.5 54.59 30.5C55.91 30.5 57.05 29.85 57.64 28.81H57.72C57.72 31.42 56.76 32.98 55.07 32.98C54 32.98 53.29 32.34 53.08 31.4H50.91C51.18 33.4 52.78 34.87 55.07 34.87ZM55.17 28.82C53.88 28.82 52.93 27.8 52.93 26.48C52.93 25.15 53.91 24.11 55.21 24.11C56.52 24.11 57.48 25.2 57.48 26.45C57.48 27.73 56.47 28.82 55.17 28.82ZM63.11 26.78C63.84 26.78 64.42 26.21 64.42 25.47C64.42 24.74 63.84 24.17 63.11 24.17C62.37 24.17 61.8 24.74 61.8 25.47C61.8 26.21 62.37 26.78 63.11 26.78ZM63.11 33.04C63.84 33.04 64.42 32.46 64.42 31.74C64.42 31 63.84 30.43 63.11 30.43C62.37 30.43 61.8 31 61.8 31.74C61.8 32.46 62.37 33.04 63.11 33.04ZM66.41 32.43H72.22V34.7H74.32V32.43H75.89V30.63H74.32V22.5H71.6L66.41 30.69ZM72.26 30.63H68.65V30.53L72.16 24.99H72.26ZM82.33 22.5H79.91L77.23 24.42V26.5L80.08 24.45H80.16V34.7H82.33Z"/><rect x="132" y="10" width="126" height="37" rx="18.5" fill="#000"/><circle cx="239.6" cy="28.5" r="5.4" fill="#0a0c1c"/><circle cx="239.6" cy="28.5" r="3.3" fill="#141b46"/><circle cx="238.7" cy="27.3" r="1.1" fill="#33439c"/><path d="M282 30.4h1.1a1 1 0 011 1v2.3a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-2.3a1 1 0 011-1zM287.35 28h1.1a1 1 0 011 1v4.7a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-4.7a1 1 0 011-1zM292.7 25.3h1.1a1 1 0 011 1v7.4a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-7.4a1 1 0 011-1zM298.05 22.5h1.1a1 1 0 011 1v10.2a1 1 0 01-1 1h-1.1a1 1 0 01-1-1v-10.2a1 1 0 011-1z"/><path transform="translate(308.6 22.40)" d="M8.5713 2.46628C11.0584 2.46639 13.4504 3.38847 15.2529 5.04195C15.3887 5.16967 15.6056 5.16806 15.7393 5.03834L17.0368 3.77487C17.1045 3.70911 17.1422 3.62004 17.1417 3.52735C17.1411 3.43467 17.1023 3.34603 17.0338 3.28104C12.3028 -1.09368 4.83907 -1.09368 0.108056 3.28104C0.0395 3.346 0.0006 3.4346 0 3.52728C-0.0006 3.62 0.037 3.70906 0.10469 3.77487L1.40255 5.03834C1.53615 5.16826 1.75327 5.16987 1.88893 5.04195C3.69167 3.38836 6.08395 2.46628 8.5713 2.46628ZM8.56795 6.68656C9.92527 6.68647 11.2341 7.19821 12.2403 8.12234C12.3763 8.25347 12.5907 8.25063 12.7234 8.11594L14.0106 6.79656C14.0784 6.72733 14.116 6.63338 14.115 6.53553C14.114 6.43767 14.0744 6.34461 14.0051 6.27693C10.9418 3.39356 6.19671 3.39356 3.13343 6.27693C3.06402 6.34461 3.02445 6.43771 3.02355 6.53559C3.02265 6.63347 3.06049 6.72738 3.12846 6.79656L4.41528 8.11594C4.54792 8.25063 4.76239 8.25347 4.89838 8.12234C5.90383 7.19882 7.21165 6.68713 8.56795 6.68656ZM11.0924 9.48011C11.0943 9.58546 11.0572 9.68703 10.9899 9.76084L8.81327 12.2156C8.74946 12.2877 8.66247 12.3283 8.5717 12.3283C8.48093 12.3283 8.39394 12.2877 8.33013 12.2156L6.15316 9.76084C6.08585 9.68697 6.04886 9.58537 6.05093 9.48002C6.05299 9.37467 6.09393 9.27493 6.16408 9.20435C7.55411 7.89 9.58929 7.89 10.9793 9.20435C11.0494 9.27498 11.0904 9.37476 11.0924 9.48011Z"/><rect x="333.2" y="22.10" width="25" height="13" rx="4.2" fill="none" stroke="currentColor" opacity=".38"/><rect x="335.2" y="24.10" width="21" height="9" rx="2.5"/><path opacity=".42" d="M359.9 26.55v4.1c.8-.35 1.4-1.1 1.4-2.05s-.6-1.7-1.4-2.05z"/></svg></div>';
  var DIR='/assets/oeru-hero/';
  /* the opening: how far it has become the site's own scene, and what the mouse does to its water */
  var OPEN={out:0,ptr:{x:0,y:0,px:0,py:0,f:0,on:0}};
  function out(a){return '<a class="ouc-link" href="https://'+a+'" target="_blank" rel="noopener">'+(a==='oeru.com'?'Visit ':'')+a+' '+ARROW+'</a>'}
  box.className='ouc';
  function layer(l){return '<div class="ouc-sc is-'+l.id+'"><div class="ouc-dev'+(l.net?'':' is-phone')+'" aria-hidden="true"><span class="ouc-body"'+(l.net?' data-net="'+l.net+'"':'')+'><span class="ouc-scr"></span><i class="ouc-dim"></i></span></div><div class="ouc-say"><h3>'+l.say[0]+'</h3><p>'+l.say[1]+'</p><div class="ouc-act"><button type="button" class="ouc-try">Try it here</button>'+(l.net?out(l.net):'')+'</div></div></div>'}
  function visit(a){return '<a class="ouc-visit" href="https://'+a+'" target="_blank" rel="noopener">Visit '+a+' '+ARROW+'</a>'}
  box.innerHTML='<div class="ouc-top"><div class="ouc-pin">'+
      '<div class="ouc-hero is-home"><h2 id="h-ou"><span>I designed</span> <b>oeru</b></h2>'+visit('oeru.com')+'<p class="ouc-cue" aria-hidden="true"><i></i></p></div>'+layer(LAYERS[0])+layer(LAYERS[1])+
      '<div class="ouc-hero is-work"><h3><img src="'+DIR+'word-3db23d00.webp" width="919" height="229" alt="oeru"><span>For Workers</span></h3>'+visit('oeru.com/workers')+'</div>'+layer(LAYERS[2])+layer(LAYERS[3])+'</div></div>'+
    '<div class="ouc-all"><div class="ou-wrap"><h3 class="ouc-h">Every <b>screen</b></h3><div class="ouc-pick"><div class="ouc-two" role="group" aria-label="oeru.com or For Workers"></div><div class="ouc-two" role="group" aria-label="Phone or desktop"></div></div></div><div class="ou-wrap ouc-grid"><div class="ouc-parts" role="tablist" aria-label="Parts of oeru" aria-orientation="vertical"></div><div class="ouc-pane"><div class="ouc-scroll" role="tabpanel" tabindex="0" id="ouc-panel"></div></div></div></div>';

  /* The stage. Act one: the cube fills the window, steps back into oeru.com, grows, and plays as the page scrolls; the app rises in front. Act two covers all of it: the globe fills the window, steps back into the Workers site, and the Workers app rises in front.
     p counts window heights scrolled. */
  var can=!still&&!(navigator.connection&&(navigator.connection.saveData||/2g/.test(navigator.connection.effectiveType)));
  var top=box.querySelector('.ouc-top'),pin=box.querySelector('.ouc-pin'),HERO=box.querySelectorAll('.ouc-hero'),SC=[].map.call(box.querySelectorAll('.ouc-sc'),function(e,n){
    var L=LAYERS[n],s={n:n,k:L.k,L:L,i:0,dev:e.querySelector('.ouc-dev'),scr:e.querySelector('.ouc-scr'),dim:e.querySelector('.ouc-dim'),say:e.querySelector('.ouc-say')},t=e.querySelector('.ouc-try');
    t.addEventListener('click',function(){play(s.k,L.at,t)});
    /* a press on the opening is a drop in the water; from there on, a press opens the running copy. Closing it leads back to where the page was */
    s.dev.addEventListener('click',function(){if(!n&&!flat&&p<.4)return;var h=flat?-1:Math.abs(p)<.3?0:Math.abs(p-7.08)<.3?1:-1;play(s.k,L.at,h<0?t:HERO[h].querySelector('a'))});return s});
  var W,H,tall,flat,G,p=-1,want0=0,raf=0,front=-1,rest=0,on=false,booted=!can;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}function mix(a,b,t){return a+(b-a)*t}function ease(a,b){var t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t)}
  function ids(s){return s.L.net?tall?s.L.tall:s.L.pics:P[s.k].go.map(function(v){return P[s.k].phone+v})}
  function pic(i){var m=O.img(i,true,true);m.alt='';return m}
  function layout(){
    var w=pin.clientWidth,t0=tall,h;if(!w)return;
    /* without motion the stage is as tall as its parts, so only the window tells the shape */
    flat=still||innerHeight<520;h=flat?innerHeight:pin.clientHeight;
    /* the address bar of a phone comes and goes: keep the picture still */
    if(w===W&&Math.abs(h-H)<130&&t0!=null&&w<760)h=H;W=w;H=h;tall=W/H<(W<760?1:.85);
    box.classList.toggle('is-tall',tall);box.classList.toggle('is-flat',flat);SC.forEach(function(s){if(s.L.calm)s.say.querySelector('p').textContent=flat?s.L.calm:s.L.say[1]});
    var U=412/866,mx=clamp(W*.055,20,104),site=SC[2],home=SC[0],ph,pw,g;
    if(tall){ph=Math.min(H-122-(W<760?206:250),W*.82/U)}else ph=Math.min(H-150,800);pw=ph*U;
    if(flat){ph=Math.min(620,(W-40)/U);pw=ph*U}
    G=g={ph:ph,pw:pw};
    SC.forEach(function(s){if(s.L.net)s.dev.classList.toggle('is-phone',tall);if(s.L.net&&!tall)return;s.dev.style.width=pw+'px';s.dev.style.height=ph+'px';s.dev.style.setProperty('--u',ph/866+'px')});
    if(tall){g.px=W/2;g.py=122+ph/2;
      /* the globe picture and the phone's screen share one shape, so the picture simply shrinks into the phone */
      var iw=390*ph/866,ih=844*ph/866;g.kh=Math.max(W/iw,H/(ih*794/844));g.yh=H/2-25*ph/866*g.kh;g.k0=Math.max(W/iw,H/ih);g.x0=W/2;g.y0=ih*g.k0/2-clamp(.677*ih*g.k0-.66*H,0,ih*g.k0-H);g.x1=g.px;g.y1=g.py}
    else{var w1=Math.min(W*.62,(H-176)*1.6,1240),h1=w1/1.6,w2=Math.max(w1,Math.min(W-64,(H-150)*1.6,1560));g.k0=Math.max(W/w1,H/(h1-28));g.x0=W/2;g.y0=H/2-14*g.k0;g.x1=W-mx-w1/2;g.y1=H/2+36;g.px=W*.61;g.py=H/2+38;g.y2=H/2+34;g.ks=w1/w2;g.kh=Math.max(W/w2,H/(w2/1.6-28));g.yh=H/2-14*g.kh;
      site.dev.style.width=w1+'px';site.dev.style.height=h1+'px';home.dev.style.width=w2+'px';home.dev.style.height=w2/1.6+'px'}
    if(flat&&!tall)[site,home].forEach(function(s){s.dev.style.width=Math.min(W*.55,900)+'px';s.dev.style.height='auto'});
    if(t0!==tall){front=-1;SC.forEach(function(s){off(s);s.i=s.L.net?-1:0;s.scr.replaceChildren(s.L.net?plate(s):pic(O.item(ids(s)[0])))})}
    SC.forEach(function(s){if(s.f)fitCopy(s)});
    if(flat){SC.forEach(function(s){off(s);s.dev.style.transform=s.dev.style.visibility=s.dim.style.opacity=s.say.style.cssText=''});[].forEach.call(HERO,function(e){e.style.cssText=''});[home,site].forEach(function(s){if(s.i<0)show(s,0)})}
    p=-1;move()}
  function plate(s){var m=el('img');m.alt='';if(!s.n)m.className='is-plate';m.src=DIR+(s.n?tall?'globe-m-c400bca9.webp':'globe-14d035ae.webp':(tall?'open1-m-c80b25c6.webp':'open1-7671845a.webp'));if(!s.n)m.fetchPriority='high';return m}
  function put(s,x,y,k){var e=s.dev;e.style.transform='translate3d('+(x-e.offsetWidth/2).toFixed(1)+'px,'+(y-e.offsetHeight/2).toFixed(1)+'px,0) scale('+k.toFixed(4)+')'}
  /* words come up from below and leave over the top (or by the left edge); out of sight they stay where the keyboard can find them */
  function say(e,a,b,c,d,left){var i=ease(a,b),o=ease(c,d),v=i>0&&o<1;e.style.setProperty('--y',v?((1-i)-(left?0:o)).toFixed(4):0);e.style.setProperty('--x',v&&left?-o.toFixed(4):0);e.style.opacity=v?1:0;e.style.pointerEvents=i*(1-o)>.6?'':'none'}
  function on1(e,v){e.style.setProperty('--off',(1-v).toFixed(4));e.style.visibility=v>.002?'':'hidden'}
  /* t: how far a website has stepped back from filling the window */
  function frame(s,t){s.t0=t;t=clamp((t-.25)/.5,0,1);s.dev.style.setProperty('--a',t.toFixed(3));s.ui=ease2((s.t0-.45)/.5);if(s.w)s.w.document.documentElement.style.setProperty('--ouc-ui',s.ui.toFixed(3))}
  function ease2(t){t=clamp(t,0,1);return t*t*(3-2*t)}
  function paint(){
    var g=G,a=ease(.06,.94),b=ease(4.4,5.2),z=tall?0:ease(1.6,2.05)*(1-b),r=ease(6.2,6.95),d=ease(7.25,8.05),c=ease(9.12,9.85),s=SC[0],v;
    /* act one. oeru.com: its running opening is the whole window; it steps back beside its words, comes wide for its story, and moves on up with the app one screen below it. One device at a time: a phone never stands on a website */
    OPEN.out=clamp((p-.03)/.66,0,1);SC[0].dev.style.cursor=p<.4?'default':'';
    if(tall)put(s,g.px,mix(g.yh,g.py,a)-b*H,mix(g.kh,1,a));
    else put(s,mix(W/2,mix(g.x1,W/2,z),a),mix(g.yh,mix(g.y1,g.y2,z),a)-b*H,mix(g.kh,mix(g.ks,1,z),a));
    frame(s,a);s.dev.style.visibility=b<1?'':'hidden';
    s=SC[1];put(s,g.px,g.py+(1-b)*H-r*(H+90),1);s.dev.style.visibility=b>0&&r<1?'':'hidden';
    /* act two comes up from below, and starts the same way */
    s=SC[2];put(s,mix(g.x0,g.x1,d),mix(g.y0,g.y1,d)+(1-r)*(H+90)-c*H,mix(g.k0,1,d));
    frame(s,d);s.dev.style.visibility=r>0&&c<1?'':'hidden';
    s=SC[3];put(s,g.px,g.py+(1-c)*H,1);s.dev.style.visibility=c>0?'':'hidden';
    on1(HERO[0],1-ease(0,.26));v=ease(6.2,6.95);on1(HERO[1],v*(1-ease(7.2,7.55)));HERO[1].style.setProperty('--in',(1-v).toFixed(4));
    /* the words beside a website lie under its window: it uncovers them as it steps back. All others move with their device */
    if(tall)say(SC[0].say,-2,-1,4.4,5.2);else say(SC[0].say,-2,-1,1.6,2.02,1);
    say(SC[1].say,4.4,5.2,6.2,6.95);say(SC[2].say,7,7.1,9.12,9.85);say(SC[3].say,9.12,9.85,99,100);
    front=p<4.8?0:p<6.6?1:p<9.5?2:3;
    SC.forEach(function(s){if(s.L.net){drive(s);if(!s.on)show(s,still0(s))}});tidy()}
  function aim(){return clamp(-top.getBoundingClientRect().top/H,0,END)}
  /* the opening on white needs no dark shade behind the site's menu */
  function shade(){document.documentElement.classList.toggle('ouc-white',flat?HERO[0].getBoundingClientRect().bottom>70:want0<.4)}
  function move(){want0=aim();shade();if(!raf&&!flat)raf=requestAnimationFrame(tick)}
  /* the picture follows the wheel softly, and lands exactly */
  function tick(){raf=0;if(flat)return;var d=want0-p;p=p<0||Math.abs(d)<.0006||Math.abs(d)>1.6?want0:p+d*.2;paint();if(p!==want0)raf=requestAnimationFrame(tick);else{clearTimeout(rest);rest=setTimeout(wake,140)}}
  addEventListener('scroll',move,{passive:true});new ResizeObserver(layout).observe(pin);
  /* the opening is water: the mouse, or a finger, presses it where it passes, harder the faster it goes */
  function wet(e){var i=OPEN.out<.4&&SC[0].on&&SC[0].f.querySelector('iframe'),q=OPEN.ptr,down=e.type==='pointerdown';if(!i){q.on=0;return}
    var r=i.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=1-(e.clientY-r.top)/r.height;if(!q.on||down&&e.pointerType!=='mouse'){q.on=1;q.x=q.px=x;q.y=q.py=y}
    q.f=Math.min(.6,q.f+Math.hypot((x-q.x)*r.width,(y-q.y)*r.height)*.01);if(down)q.f=Math.min(1.6,q.f+1.1);q.x=x;q.y=y}
  top.addEventListener('pointermove',wet,{passive:true});top.addEventListener('pointerdown',wet,{passive:true});top.addEventListener('pointerleave',function(){OPEN.ptr.on=0});
  /* the keyboard reaches a part before the wheel does: bring it on stage */
  function to(n){scrollTo({top:top.getBoundingClientRect().top+scrollY+n*H,behavior:'instant'})}
  SC.forEach(function(s){s.say.addEventListener('focusin',function(){if(!flat&&Math.abs(p-s.L.stop)>.4)to(s.L.stop)})});
  [].forEach.call(HERO,function(e,n){e.addEventListener('focusin',function(){if(!flat&&Math.abs(p-(n?7.08:0))>.3)to(n?7.08:0)})});

  /* pictures: what a device shows until its copy is up */
  function part(s){return clamp((p-s.L.from)/(s.L.to-s.L.from),0,1)}
  function still0(s){var n=ids(s).length;return p<s.L.open?-1:Math.min(n-1,Math.floor(part(s)*n))}
  function swap(s,m){var c=m.className;m.className=c+' go-in';var old=s.scr.lastElementChild;if(old)old.className='go-out';s.scr.appendChild(m);setTimeout(function(){while(s.scr.children.length>1&&s.scr.lastElementChild===m)s.scr.firstElementChild.remove();m.className=c},1200)}
  function show(s,n){var l=ids(s),was=s.i;if(n===was)return;s.i=n;if(n<0)return swap(s,plate(s));var m=pic(O.item(l[n]));(m.decode?m.decode():Promise.resolve()).then(function(){if(s.i===n&&ids(s)[n]===l[n])swap(s,m)}).catch(function(){if(s.i===n)s.i=was})}

  /* the running copies. Each starts when its layer is near and the page rests, one at a time, and is taken away once it is far, so a phone never carries more than it must */
  function near(s){var c=matchMedia('(pointer:coarse)').matches||tall;return can&&(on||s.n===0&&p<.1)&&!flat&&!document.hidden&&!(dlg&&dlg.open)&&!s.dead&&p>s.L.near[0]+(c?.4:0)&&p<s.L.near[1]-(c?.6:0)}
  function tidy(){SC.forEach(function(s){if(s.f&&!near(s))off(s,true)})}
  /* the page itself comes first */
  function wake(){if(document.readyState!=='complete')return addEventListener('load',function(){setTimeout(wake,300)},{once:true});tidy();if(!booted||flat||p!==want0||SC.some(function(s){return s.f&&!s.on}))return;var l=SC.filter(function(s){return !s.f&&near(s)}).sort(function(a,b){return Math.abs(a.n-front)-Math.abs(b.n-front)});if(l[0])run(l[0])}
  function first(){booted=true;if(window.OERU_OPEN&&!flat&&!SC[0].f&&p<1.4&&!document.hidden)run(SC[0]);else wake()}
  function off(s,soft){var f=s.f;if(!f)return;s.f=s.w=null;if(s.on&&s.L.net)show(s,still0(s));s.on=false;if(!soft)return f.remove();f.classList.remove('is-on');setTimeout(function(){f.remove()},420)}
  function run(s){var L=s.L,go=P[s.k].go,phone=s.dev.classList.contains('is-phone'),f=el('div','ouc-live',phone&&L.net?CLOCK:''),i=el('iframe');
    i.name=phone?L.net?'oeru-ios-web':'oeru-ios':'oeru-stage';i.tabIndex=-1;i.inert=true;i.title=L.say[0];if(!s.n&&window.OERU_OPEN)i.oeruOpen=function(A){var draw=OERU_OPEN(OPEN)(A),n=0;/* while the graphics card is away, the picture under it shows */A.canvas.addEventListener('webglcontextlost',function(){f.classList.remove('is-on')});A.canvas.addEventListener('webglcontextrestored',function(){if(s.on&&s.f===f)f.classList.add('is-on')});return function(t,g,y){draw(t,g,y);if(++n===2)setTimeout(up)}};i.src=P[s.k].url+(L.net?L.at:go[s.i]);
    f.appendChild(i);s.f=f;s.y=-1;fitCopy(s);s.scr.after(f);
    function ready(){if(s.w)return;s.w=i.contentWindow;fitCopy(s);bare(i.contentDocument);s.w.document.documentElement.style.setProperty('--ouc-ui',(s.ui||0).toFixed(3));drive(s)}
    function up(){if(s.f!==f||s.on)return;if(L.net)ready();f.classList.add('is-on');s.on=true;setTimeout(wake,1200)}
    i.addEventListener('load',function(){if(s.f!==f)return;tame(i);var n=0,t=setInterval(function(){if(s.f!==f)return clearInterval(t);
      var d=i.contentDocument,r=d&&(L.net?d.querySelector('[data-gl=on]:not(.nimbus-nav)'):d.getElementById('root')&&d.getElementById('root').firstElementChild);
      if(!r){if(++n>200){clearInterval(t);s.dead=true;off(s);wake()}return}
      clearInterval(t);if(L.net){ready();fitCopy(s);drive(s)}else{s.w=i.contentWindow;fitCopy(s);s.w.oeruAt(go[s.i])}
      setTimeout(up,!s.n&&window.OERU_OPEN?4000:L.net?800:900)},100)})}
  /* while a website fills the window, the big words on top are this page's. Its own bar comes down from above its window, its buttons up from below, as far as the scroll has gone */
  function bare(d){var c=d.createElement('style');c.textContent='header.top,.h-globe,.my{translate:0 calc((var(--ouc-ui,0) - 1) * 62vh)}.ai-open,.ai-hint,.tap .cta,.cue,.owa,#ios-bar{translate:0 calc((1 - var(--ouc-ui,0)) * 62vh)}';d.head.appendChild(c)}
  /* moving around inside a copy leaves nothing behind for the Back button of this page */
  function tame(i){try{var y=i.contentWindow.history,set=y.replaceState;y.pushState=y.replaceState=function(){set.apply(y,arguments)}}catch(_){}}
  function fitCopy(s){var f=s.f,i=f.querySelector('iframe'),w=390,h=844,z=G.ph/866,t=0;
    if(!s.dev.classList.contains('is-phone')){var dw=s.dev.offsetWidth;w=s.n?1440:Math.max(1200,Math.round(dw));z=dw/w;h=Math.round((s.dev.offsetHeight-28)/z)}else if(s.L.net)t=50;
    f.style.setProperty('--z',z);i.style.cssText='width:'+w+'px;height:'+(h-t)+'px;top:'+t*z+'px;transform:scale('+z+')';
    if(s.w&&s.L.net){s.max=s.w.document.documentElement.scrollHeight-s.w.innerHeight;if(s.L.deep)s.max=Math.min(s.max,s.L.deep*s.w.innerHeight);s.y=-1}}
  function drive(s){if(!s.w)return;var y=Math.round(part(s)*s.max);if(y!==s.y){s.y=y;/* the site waits at its top for a press; here the scroll is the press */if(y>8)s.w.document.documentElement.classList.remove('hold');s.w.scrollTo({top:y,behavior:'instant'})}}

  /* the app in front walks through its screens; the ones behind hold still */
  new IntersectionObserver(function(e){on=e[e.length-1].isIntersecting;wake()},{threshold:.02}).observe(pin);
  document.addEventListener('visibilitychange',wake);
  if(!still)setInterval(function(){var s=SC[front];if(!on||document.hidden||flat||!s||s.L.net||(dlg&&dlg.open))return;var n=(s.i+1)%P[s.k].go.length;if(s.on){s.i=n;try{s.w.oeruAt(P[s.k].go[n])}catch(_){}}else show(s,n)},2300);
  layout();
  if(can){var sc=el('script');sc.src='/oeru-ui-open.js?v=9';sc.onload=first;sc.onerror=function(){/* no opening: the pictures stay */SC[0].dead=true;first()};document.head.appendChild(sc)}

  /* every screen */
  var two=box.querySelectorAll('.ouc-two'),parts=box.querySelector('.ouc-parts'),panel=box.querySelector('.ouc-scroll'),pane=box.querySelector('.ouc-pane');
  /* [name, group, on a phone, on a desktop] */
  var TWO=[['oeru.com',[['Homepage','home',1,1],['Other pages','site',1,1],['Getting started','start',1,1],['The app','app',1,1],['iPhone app','iphone',1,0],['Mac app','mac',0,1],['Inside Claude','claude',0,1]]],['For Workers',[['Workers site','wsite',1,1],['Workers app','workers',1,1],['iPhone app','iphone-workers',1,0],['Mac app','mac-workers',0,1]]]],DEV=[['Phone','phone'],['Desktop','wide']],SETS,at2=[0,innerWidth>760?1:0],GLOBE=/^sm?-home/;
  function its(g){return O.group(g==='wsite'?'site':g).items.filter(function(i){return(O.kind(i)==='phone')===!at2[1]&&(g==='wsite'?GLOBE.test(i.id):g!=='site'||!GLOBE.test(i.id))})}
  /* the richest screens come first */
  var LEAD={iphone:'c55 c34 c61 c5 c4 c16 c17 c32','iphone-workers':'d1 d5 d15 d6 d20 d7',mac:'e01 e14 e03 e24 e05 e02','mac-workers':'f03 f06 f07 f01'};
  function fill(n){[].forEach.call(parts.children,function(b,i){var s=i===n;b.setAttribute('aria-selected',s);b.tabIndex=s?0:-1});
    panel.setAttribute('aria-labelledby','ouc-t'+n);panel.replaceChildren();panel.scrollTop=0;
    var all=[],by={wide:[],phone:[],card:[]};var g=SETS[n][1],lead=(LEAD[g]||'').split(' ');lead.map(O.item).concat(its(g).filter(function(i){return lead.indexOf(i.id)<0})).forEach(function(i){if(i)by[O.kind(i)].push(i)});
    var order=/site|home|^mac/.test(g)?['wide','phone','card']:['phone','wide','card'];order.forEach(function(k){all=all.concat(by[k])});
    order.forEach(function(k){if(!by[k].length)return;var s=el('div','ouc-set is-'+k);by[k].forEach(function(i,q){var lead=!q&&k===order[0]&&innerWidth>900,b=O.shot(i,{list:all,big:lead});if(lead)b.classList.add('is-lead');s.appendChild(b)});panel.appendChild(s)});end()}
  function end(){pane.classList.toggle('at-end',panel.scrollTop+panel.clientHeight>panel.scrollHeight-8)}
  panel.addEventListener('scroll',end,{passive:true});addEventListener('resize',end);
  function names(k,v){var was=SETS&&SETS[[].findIndex.call(parts.children,function(b){return b.tabIndex===0})];at2[k]=v;SETS=TWO[at2[0]][1].filter(function(s){return s[2+at2[1]]});two.forEach(function(w,q){[].forEach.call(w.children,function(b,i){b.setAttribute('aria-pressed',i===at2[q])})});parts.replaceChildren();SETS.forEach(function(s,n){var b=el('button','',s[0]);b.type='button';b.id='ouc-t'+n;b.setAttribute('role','tab');b.setAttribute('aria-controls','ouc-panel');b.addEventListener('click',function(){fill(n);b.scrollIntoView({block:'nearest',inline:'center',behavior:still?'auto':'smooth'})});b.addEventListener('pointerenter',function(){warm(n)});b.addEventListener('focus',function(){warm(n)});parts.appendChild(b)});parts.scrollLeft=0;
    /* the same part stays open when only the device changes */
    fill(Math.max(0,k?SETS.indexOf(was):0))}
  /* the first pictures of a part load while the pointer is still on its name */
  function warm(n){var k='h'+at2[1];if(SETS[n][k])return;SETS[n][k]=1;its(SETS[n][1]).slice(0,8).forEach(function(i){new Image().src=O.src(i)})}
  parts.addEventListener('keydown',function(e){var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();var n=([].indexOf.call(parts.children,document.activeElement)+d+SETS.length)%SETS.length;fill(n);parts.children[n].focus()});
  [TWO,DEV].forEach(function(l,k){l.forEach(function(t,n){var b=el('button','',t[0]);b.type='button';b.addEventListener('click',function(){names(k,n)});two[k].appendChild(b)})});names(0,0);

  /* the real thing */
  /* the same two parts, each with its website and its app */
  var PART=[['site','app'],['wsite','workers']],dlg,cur,back,size,want;
  /* a phone, upright or on its side: the copy fills the window at its own size */
  function small(){return innerWidth<=760||innerHeight<=500}
  function build(){dlg=el('dialog','ouc-play','<div class="ouc-bar"><div class="ouc-part" role="group" aria-label="oeru.com or For Workers"><button type="button" data-p="0">oeru.com</button><button type="button" data-p="1">For Workers</button></div><div class="ouc-tabs"><button type="button">Website</button><button type="button">App</button></div><div class="ouc-size"><button type="button" data-s="phone">Phone</button><button type="button" data-s="wide">Desktop</button></div>'+out('oeru.com')+out('oeru.com/workers')+'<button class="ou-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="ouc-room"></div><div class="ouc-jump"></div>');
    dlg.setAttribute('aria-label','oeru, running');document.body.appendChild(dlg);
    dlg.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||O.early())return;
      if(t.classList.contains('ou-x'))dlg.close();else if(t.dataset.p)play(PART[t.dataset.p][PART[0].indexOf(cur.k)<0?PART[1].indexOf(cur.k):PART[0].indexOf(cur.k)]);else if(t.dataset.k)play(t.dataset.k);else if(t.dataset.s){size=t.dataset.s;if(!P[cur.k].net)want=size;load()}else if(t.dataset.a!=null){cur.at=t.dataset.a;load()}});
    dlg.addEventListener('close',function(){if(dlg.open)return;dlg.querySelector('.ouc-room').replaceChildren();OERU_UI.lock(0);move();if(back)back.focus({preventScroll:true})});
    addEventListener('resize',function(){if(dlg.open)fit()})}
  function play(k,at,from){if(!dlg)build();if(from)back=from;var p=P[k];cur={k:k,at:at==null?p.at[k==='workers'?3:0][0]:at};if(from)want='phone';size=small()?'phone':p.net?'wide':want;
    var j=dlg.querySelector('.ouc-jump');j.replaceChildren();p.at.forEach(function(a){var b=el('button','',a[1]);b.type='button';b.dataset.a=a[0];j.appendChild(b)});j.scrollLeft=0;
    if(!dlg.open){OERU_UI.lock(1);dlg.showModal();tidy()}load()}
  function marks(){var g=PART[0].indexOf(cur.k)<0?1:0;[].forEach.call(dlg.querySelector('.ouc-tabs').children,function(b,n){b.dataset.k=PART[g][n]});[['.ouc-part','p',g+''],['.ouc-tabs','k',cur.k],['.ouc-size','s',size],['.ouc-jump','a',cur.at]].forEach(function(r){dlg.querySelectorAll(r[0]+' button').forEach(function(b){var s=b.dataset[r[1]]===r[2];b.setAttribute('aria-pressed',s);if(s&&r[1]==='a')b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})})})}
  function load(){var p=P[cur.k],room=dlg.querySelector('.ouc-room'),f=el('div','ouc-frame is-'+size+(cur.k==='wsite'?' is-dark':'')),i=document.createElement('iframe'),a=p.at.filter(function(x){return x[0]===cur.at})[0];
    marks();
    dlg.querySelectorAll('.ouc-bar .ouc-link').forEach(function(l,n){l.hidden=cur.k!==(n?'wsite':'site')});dlg.querySelector('.ouc-jump').hidden=p.at.length<2;
    var web=p.url.indexOf('?')<0,framed=size==='phone'&&!small();if(framed){i.name=web?'oeru-ios-web':'oeru-ios';if(web)f.insertAdjacentHTML('beforeend',CLOCK)}
    var pic=O.item(p.url.indexOf('?')<0?(size==='wide'?a[2]:a[3]):(size==='wide'?p.wide:p.phone)+(cur.at==='link'?'linked':cur.at));if(pic)f.style.backgroundImage='url('+O.src(pic,true)+')';
    i.title=p.n+', '+a[1];i.allow='autoplay';i.src=p.url+cur.at;i.addEventListener('load',function(){setTimeout(function(){f.classList.add('is-on')},web?300:650);
      /* moving around inside the copy leaves nothing behind for the Back button of this page */
      try{var w=i.contentWindow,y=w.history,set=y.replaceState;y.pushState=y.replaceState=function(){set.apply(y,arguments);here()};
        /* the names below follow a link followed inside the copy */
        var here=function(){if(!web||!i.isConnected)return;var at=w.location.pathname.replace(/^\/oeru-ui\/[\w-]+\/?/,'').replace(/([^/])$/,'$1/');if(at!==cur.at&&p.at.some(function(x){return x[0]===at})){cur.at=at;marks()}};here();
        /* the globe belongs to the Workers site, every other page to oeru.com: a link across changes the tab, and the logo on an oeru.com page leads to its own homepage */
        if(web)w.document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href]');if(!l||l.origin!==location.origin||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;var m=l.pathname.match(/^(\/oeru-ui\/(?:en|ms|zh))(?:\/worker)?(\/.*)?$/);if(!m)return;var at=(m[2]||'').replace(/^\/|\/$/g,'');if(at&&cur.k==='site'||!at&&cur.k==='wsite'||at&&!P.site.at.some(function(x){return x[0]===at+'/'}))return;e.preventDefault();e.stopImmediatePropagation();if(!at&&l.classList.contains('brand'))w.location.replace(m[1]+'/landing-page/');else play(at?'site':'wsite',at?at+'/':'')},true);
        w.document.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href]');if(l&&!e.defaultPrevented&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&l.origin===location.origin&&!l.hasAttribute('download')&&(!l.target||l.target==='_self')&&l.href.split('#')[0]!==w.location.href.split('#')[0]){e.preventDefault();w.location.replace(l.href)}})}catch(_){}
      /* links that leave the copy open in a new tab, never inside the frame */
      try{i.contentDocument.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href]');if(l&&/^https?:/.test(l.href)&&l.origin!==location.origin){l.target='_blank';l.rel='noopener'}},true)}catch(_){}});
    /* Esc closes the window from inside the copy too, unless the copy has something open that Esc should close first */
    i.addEventListener('load',function(){try{var d=i.contentDocument;d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!d.querySelector('dialog[open],[role=dialog],[aria-modal=true]'))dlg.close()},true)}catch(_){}});
    f.appendChild(i);room.replaceChildren(f);fit()}
  function fit(){var room=dlg.querySelector('.ouc-room'),f=room.firstChild;if(!f)return;var i=f.querySelector('iframe'),W=room.clientWidth,H=room.clientHeight,w,h,z,top=0,body=0;
    if(small()){w=W;h=H;z=1}else if(size==='phone'){w=390;h=844;z=Math.min(1,(H-20)/872,(W-20)/420);body=22;if(f.querySelector('.ouc-clock'))top=50}else{w=1440;h=900;z=Math.min((W-48)/w,(H-8)/h);if(z>1){w=Math.round((W-48));h=H-8;z=1}}
    f.style.setProperty('--u',z+'px');f.style.setProperty('--z',z);f.style.width=(w+body)*z+'px';f.style.height=(h+body)*z+'px';i.style.width=w+'px';i.style.height=h-top+'px';i.style.top=top*z+'px';i.style.transform='scale('+z+')'}
});
