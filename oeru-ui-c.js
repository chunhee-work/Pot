/* /oeru layout C. The three devices show moving stills; a click opens the real interface (the copy in /oeru-ui, sample data only) at full size. */
window.OERU_UI&&OERU_UI.ready&&OERU_UI.ready('c',function(box){
  var O=OERU_UI,el=O.el,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ARROW='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var P={
    app:{n:'The app',go:'Open the app',kind:'phone',reel:['um-q','um-reveal','um-linked','um-conn','um-home','um-t-plan','um-premium'],url:'/oeru-ui/start/?at=',wide:'ud-',phone:'um-',
      at:[['q','Create yourself'],['reveal','This is you'],['link','Connected'],['conn','Workers near you'],['home','Home'],['t-plan','Plan'],['jobs','Jobs'],['community','Community'],['you','You'],['premium','Premium']]},
    site:{n:'The website',go:'Open the website',kind:'wide',reel:['s-home1','s-home2','s-home3','s-home5','s-home7','s-home8','s-home9'],url:'/oeru-ui/en/',
      at:[['','Homepage','s-home1','sm-home1'],['landing-page/','Landing page','s-cube1'],['about/','Who we are','s-about1','sm-about'],['how/','How it works','s-how','sm-how'],['directory/','Directory','s-dir','sm-dir'],['directory/gigs/sample-clean/','A service','s-svc','sm-svc'],['find/','Find a Worker','s-find','sm-find'],['search/','Search','s-search','sm-search'],['join/','Get it done','s-join','sm-join'],['download/','Download','s-down','sm-down'],['connect/authorize/claude/','Connect your AI','s-cl','sm-cl'],['careers/','Careers','s-careers'],['contact/','Contact','s-contact']]},
    workers:{n:'For Workers',go:'Open Workers',kind:'phone',reel:['km-wjobs','km-wearn','km-wrec','km-wjoin','km-wav','km-wsetup'],url:'/oeru-ui/start/worker/?at=',wide:'kd-',phone:'km-',
      at:[['wjoin','Join'],['wav','Character'],['wsetup','Get ready'],['wjobs','Jobs'],['wrec','Record'],['wearn','Earnings'],['wcom','Community'],['wme','Me'],['wuin','Company check']]}
  };
  P.site.say=['The website','It opens on the globe and lands on one job in Kuala Lumpur.'];P.app.say=['The app','Say what you need done, and see who can do it.'];P.workers.say=['For Workers','Pick a job nearby, do it, get paid.'];
  P.site.tall=['sm-home1','sm-home2','sm-home3','sm-home4','sm-home5','sm-home6'];
  /* what an iPhone shows above a website; an app draws its own (oeru-ui/start/ios.js) */
  var CLOCK='<div class="ouc-clock" aria-hidden="true"><b>9:41</b><i></i><span><svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.6c2.2 0 4.2.8 5.7 2.2l1.2-1.3A10 10 0 008 .8 10 10 0 001.1 3.5l1.2 1.3A8.2 8.2 0 018 2.6zm0 3.6c1.2 0 2.4.5 3.2 1.2l1.2-1.3A6.6 6.6 0 008 4.4c-1.7 0-3.2.6-4.4 1.7l1.2 1.3A4.8 4.8 0 018 6.2zm0 3.4l2-2a2.9 2.9 0 00-4 0z"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="currentColor" opacity=".45"/></svg></span></div>';
  var LIVE='https://oeru.com/',DIR='/assets/oeru-hero/',OUT='<a class="ouc-link" href="'+LIVE+'" target="_blank" rel="noopener">oeru.com '+ARROW+'</a>';
  box.className='ouc';
  box.innerHTML='<div class="ouc-top"><div class="ouc-pin">'+['site','app','workers'].map(function(k){var p=P[k];
      return '<div class="ouc-sc" data-k="'+k+'"><button class="ouc-dev'+(k==='site'?'':' is-phone')+'" type="button" tabindex="-1" aria-hidden="true"><span class="ouc-body"><span class="ouc-scr"></span><i class="ouc-dim"></i></span></button><div class="ouc-say"><h3>'+p.say[0]+'</h3><p>'+p.say[1]+'</p><div class="ouc-act"><button type="button" class="ouc-try">Try it here</button>'+(k==='site'?OUT:'')+'</div></div></div>'}).join('')+
      '<div class="ouc-hero"><h2 id="h-ou"><span>I designed</span><img src="'+DIR+'word-3db23d00.webp" width="919" height="229" alt="oeru"></h2><a class="ouc-visit" href="'+LIVE+'" target="_blank" rel="noopener">Visit oeru.com '+ARROW+'</a><p class="ouc-cue" aria-hidden="true">Scroll to explore<i></i></p></div></div></div>'+
    '<div class="ouc-all"><div class="ou-wrap"><h3 class="ouc-h">Every <b>screen</b></h3></div><div class="ou-wrap ouc-grid"><div class="ouc-parts" role="tablist" aria-label="Parts of oeru" aria-orientation="vertical"></div><div class="ouc-pane"><div class="ouc-scroll" role="tabpanel" tabindex="0" id="ouc-panel"></div></div></div></div>';

  /* The stage. One thing at a time: the globe fills the window, then steps back into the website, then each phone rises in front of the last one.
     p counts window heights scrolled: 0 globe, 1 website, 2 app, 3 workers. */
  var top=box.querySelector('.ouc-top'),pin=box.querySelector('.ouc-pin'),hero=box.querySelector('.ouc-hero'),SC=[].map.call(box.querySelectorAll('.ouc-sc'),function(e){
    var k=e.dataset.k,s={k:k,dev:e.querySelector('.ouc-dev'),scr:e.querySelector('.ouc-scr'),dim:e.querySelector('.ouc-dim'),say:e.querySelector('.ouc-say')};
    [s.dev,e.querySelector('.ouc-try')].forEach(function(b){b.addEventListener('click',function(){play(k,null,e.querySelector('.ouc-try'))})});return s});
  var W,H,tall,flat,G,p=-1,want0=0,raf=0,front=-1;
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}function mix(a,b,t){return a+(b-a)*t}function ease(a,b){var t=clamp((p-a)/(b-a),0,1);return t*t*(3-2*t)}
  function ids(s){return s.k==='site'&&tall?P.site.tall:P[s.k].reel}
  function pic(i){var m=O.img(i,true,true);m.alt='';return m}
  function layout(){
    var w=pin.clientWidth,t0=tall,h;if(!w)return;
    /* without motion the stage is as tall as its parts, so only the window tells the shape */
    flat=still||innerHeight<520;h=flat?innerHeight:pin.clientHeight;
    /* the address bar of a phone comes and goes: keep the picture still */
    if(w===W&&Math.abs(h-H)<130&&t0!=null&&w<760)h=H;W=w;H=h;tall=W/H<(W<760?1:.85);
    box.classList.toggle('is-tall',tall);box.classList.toggle('is-flat',flat);
    var U=412/866,mx=clamp(W*.055,20,104),site=SC[0],ph,pw,g;
    if(tall){ph=Math.min(H-122-(W<760?206:250),W*.82/U)}else ph=Math.min(H-150,800);pw=ph*U;
    if(flat){ph=Math.min(620,(W-40)/U);pw=ph*U}
    site.dev.classList.toggle('is-phone',tall);
    [SC[1],SC[2]].concat(tall?[site]:[]).forEach(function(s){s.dev.style.width=pw+'px';s.dev.style.height=ph+'px';s.dev.style.setProperty('--u',ph/866+'px')});
    G=g={ph:ph,pw:pw};
    if(tall){g.px=W/2;g.py=122+ph/2;
      /* the globe picture and the phone's screen share one shape, so the picture simply shrinks into the phone */
      var iw=390*ph/866,ih=844*ph/866;g.k0=Math.max(W/iw,H/ih);g.x0=W/2;g.y0=ih*g.k0/2-clamp(.677*ih*g.k0-.66*H,0,ih*g.k0-H);g.x1=g.px;g.y1=g.py}
    else{var w1=Math.min(W*.62,(H-176)*1.6,1240),h1=w1/1.6;g.k0=Math.max(W/w1,H/h1);g.x0=W/2;g.y0=H/2;g.x1=W-mx-w1/2;g.y1=H/2+36;g.px=g.x1-w1*.04;g.py=H/2+38;
      site.dev.style.width=w1+'px';site.dev.style.height=h1+'px'}
    if(flat&&!tall){site.dev.style.width=Math.min(W*.55,900)+'px';site.dev.style.height='auto'}
    if(t0!==tall){front=-1;SC.forEach(function(s,n){var first=n?pic(O.item(ids(s)[0])):plate();s.scr.replaceChildren(first);s.n=n?0:-1})}
    if(flat){SC.forEach(function(s){s.dev.style.transform=s.dim.style.opacity=s.say.style.cssText=''});hero.style.cssText='';if(site.n<0)step(site)}
    p=-1;move()}
  function plate(){var m=el('img');m.alt='';m.src=DIR+(tall?'globe-m-c400bca9.webp':'globe-14d035ae.webp');m.fetchPriority='high';return m}
  function put(e,x,y,s,w,h){e.style.transform='translate3d('+(x-w/2).toFixed(1)+'px,'+(y-h/2).toFixed(1)+'px,0) scale('+s.toFixed(4)+')'}
  function paint(){
    var g=G,a=ease(.06,.86),b=ease(1.16,1.84),c=ease(2.16,2.84),s=SC[0],sw=s.dev.offsetWidth,sh=s.dev.offsetHeight,back=tall?.07:0,k,up=H/2+g.ph/2+60;
    /* website: from the whole window down to its frame, then back one layer, then two */
    k=mix(mix(g.k0,1,a),tall?.9:.9,b);k=mix(k,tall?.82:.8,c);
    put(s.dev,mix(g.x0,g.x1,a)+(tall?0:(b+c)*W*.012),mix(g.y0,g.y1,a)-(b*back+c*back)*g.ph-(tall?0:(b+c)*H*.012),k,sw,sh);
    s.dev.style.setProperty('--k',k.toFixed(4));s.dev.style.setProperty('--a',clamp((a-.25)/.5,0,1).toFixed(3));
    s.dim.style.opacity=(b*.58+c*.22).toFixed(3);
    s=SC[1];put(s.dev,g.px+(tall?0:c*g.pw*.9),g.py+(1-b)*up-(tall?c*back*g.ph:0),mix(1,tall?.9:.84,c),g.pw,g.ph);s.dim.style.opacity=(c*.6).toFixed(3);s.dev.style.visibility=b>0?'':'hidden';
    s=SC[2];put(s.dev,g.px-(tall?0:c*g.pw*.12),g.py+(1-c)*up,1,g.pw,g.ph);s.dev.style.visibility=c>0?'':'hidden';
    var h=1-ease(.02,.34);hero.style.opacity=h.toFixed(3);hero.style.transform='translate3d(0,'+((1-h)*-60).toFixed(1)+'px,0)';hero.style.visibility=h>.01?'':'hidden';
    [[.66,.92,1.14,1.36],[1.66,1.92,2.14,2.36],[2.66,2.92,9,10]].forEach(function(q,n){var i=ease(q[0],q[1]),o=ease(q[2],q[3]),e=SC[n].say;e.style.opacity=(i*(1-o)).toFixed(3);e.style.setProperty('--y',((1-i)*36-o*36).toFixed(1)+'px');e.style.pointerEvents=i*(1-o)>.6?'':'none'});
    var f=p<.8?-1:p<1.5?0:p<2.5?1:2;if(f!==front){front=f;if(f===0&&SC[0].n<0)step(SC[0]);if(f<0&&SC[0].n>=0){SC[0].n=-1;swap(SC[0],plate())}turn=0}}
  function want(){return clamp(-top.getBoundingClientRect().top/H,0,3.4)}
  function move(){want0=want();if(!raf&&!flat)raf=requestAnimationFrame(tick)}
  /* the picture follows the wheel softly, and lands exactly */
  function tick(){raf=0;if(flat)return;var d=want0-p;p=p<0||Math.abs(d)<.0006||Math.abs(d)>1.6?want0:p+d*.2;paint();if(p!==want0)raf=requestAnimationFrame(tick)}
  addEventListener('scroll',move,{passive:true});new ResizeObserver(layout).observe(pin);
  /* the keyboard reaches a part before the wheel does: bring it on stage */
  SC.forEach(function(s,n){s.say.addEventListener('focusin',function(){if(!flat&&s.say.style.opacity<.6)scrollTo({top:top.getBoundingClientRect().top+scrollY+(n+1)*H,behavior:'instant'})})});
  hero.addEventListener('focusin',function(){if(!flat&&p>.2)scrollTo({top:top.getBoundingClientRect().top+scrollY,behavior:'instant'})});

  /* the device in front shows its screens one after another; the ones behind hold still */
  function swap(s,m){m.className='go-in';var old=s.scr.lastElementChild;if(old)old.className='go-out';s.scr.appendChild(m);setTimeout(function(){while(s.scr.children.length>1&&s.scr.lastElementChild!==s.scr.firstElementChild&&s.scr.lastElementChild===m)s.scr.firstElementChild.remove();m.className=''},1200)}
  function step(s){var l=ids(s),n=(s.n+1)%l.length,m=pic(O.item(l[n])),was=s.n;s.n=n;(m.decode?m.decode():Promise.resolve()).then(function(){if(s.n===n&&ids(s)===l)swap(s,m)}).catch(function(){if(s.n===n)s.n=was})}
  var turn=0,on=false;new IntersectionObserver(function(e){on=e[e.length-1].isIntersecting},{threshold:.05}).observe(pin);
  if(!still)setInterval(function(){if(!on||document.hidden||flat||front<0||(dlg&&dlg.open))return;if(turn++)step(SC[front])},1900);
  layout();

  /* every screen */
  var parts=box.querySelector('.ouc-parts'),panel=box.querySelector('.ouc-scroll'),pane=box.querySelector('.ouc-pane');
  var SETS=[['Website',['site']],['Getting started',['start']],['The app',['app']],['For Workers',['workers']],['On iPhone',['iphone','iphone-workers']],['On Mac',['mac','mac-workers']],['Inside Claude',['claude']]];
  /* the richest screens come first */
  var LEAD={iphone:'c55 c34 c61 c5 c4 c16 c17 c32','iphone-workers':'d1 d5 d15 d6 d20 d7',mac:'e01 e14 e03 e24 e05 e02','mac-workers':'f03 f06 f07 f01'};
  function fill(n){[].forEach.call(parts.children,function(b,i){var s=i===n;b.setAttribute('aria-selected',s);b.tabIndex=s?0:-1});
    panel.setAttribute('aria-labelledby','ouc-t'+n);panel.replaceChildren();panel.scrollTop=0;
    var all=[],by={wide:[],phone:[],card:[]};SETS[n][1].forEach(function(g){var lead=(LEAD[g]||'').split(' '),its=O.group(g).items;lead.map(O.item).concat(its.filter(function(i){return lead.indexOf(i.id)<0})).forEach(function(i){if(i)by[O.kind(i)].push(i)})});
    var order=n===0||n===5?['wide','phone','card']:['phone','wide','card'];order.forEach(function(k){all=all.concat(by[k])});
    order.forEach(function(k){if(!by[k].length)return;var s=el('div','ouc-set is-'+k);by[k].forEach(function(i,q){var lead=!q&&k===order[0]&&innerWidth>900,b=O.shot(i,{list:all,big:lead});if(lead)b.classList.add('is-lead');s.appendChild(b)});panel.appendChild(s)});end()}
  function end(){pane.classList.toggle('at-end',panel.scrollTop+panel.clientHeight>panel.scrollHeight-8)}
  panel.addEventListener('scroll',end,{passive:true});addEventListener('resize',end);
  SETS.forEach(function(s,n){var b=el('button','',s[0]);b.type='button';b.id='ouc-t'+n;b.setAttribute('role','tab');b.setAttribute('aria-controls','ouc-panel');b.addEventListener('click',function(){fill(n);b.scrollIntoView({block:'nearest',inline:'center',behavior:still?'auto':'smooth'})});b.addEventListener('pointerenter',function(){warm(n)});b.addEventListener('focus',function(){warm(n)});parts.appendChild(b)});
  /* the first pictures of a part load while the pointer is still on its name */
  function warm(n){if(SETS[n].hot)return;SETS[n].hot=1;SETS[n][1].forEach(function(g){O.group(g).items.slice(0,8).forEach(function(i){new Image().src=O.src(i)})})}
  parts.addEventListener('keydown',function(e){var d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!d)return;e.preventDefault();var n=([].indexOf.call(parts.children,document.activeElement)+d+SETS.length)%SETS.length;fill(n);parts.children[n].focus()});
  fill(2);(function(b){parts.scrollLeft=b.offsetLeft-(parts.clientWidth-b.offsetWidth)/2})(parts.children[2]);

  /* the real thing */
  var dlg,cur,back,size,want;
  /* a phone, upright or on its side: the copy fills the window at its own size */
  function small(){return innerWidth<=760||innerHeight<=500}
  function build(){dlg=el('dialog','ouc-play','<div class="ouc-bar"><div class="ouc-tabs"></div><div class="ouc-size"><button type="button" data-s="phone">Phone</button><button type="button" data-s="wide">Desktop</button></div>'+OUT+'<button class="ou-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="ouc-room"></div><div class="ouc-jump"></div>');
    dlg.setAttribute('aria-label','oeru, running');document.body.appendChild(dlg);
    ['app','workers','site'].forEach(function(k){var b=el('button','',P[k].n);b.type='button';b.dataset.k=k;dlg.querySelector('.ouc-tabs').appendChild(b)});
    dlg.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||O.early())return;
      if(t.classList.contains('ou-x'))dlg.close();else if(t.dataset.k)play(t.dataset.k);else if(t.dataset.s){size=t.dataset.s;if(cur.k!=='site')want=size;load()}else if(t.dataset.a!=null){cur.at=t.dataset.a;load()}});
    dlg.addEventListener('close',function(){if(dlg.open)return;dlg.querySelector('.ouc-room').replaceChildren();OERU_UI.lock(0);if(back)back.focus({preventScroll:true})});
    addEventListener('resize',function(){if(dlg.open)fit()})}
  function play(k,at,from){if(!dlg)build();if(from)back=from;var p=P[k];cur={k:k,at:at||p.at[k==='workers'?3:0][0]};if(from)want='phone';size=small()?'phone':k==='site'?'wide':want;
    var j=dlg.querySelector('.ouc-jump');j.replaceChildren();p.at.forEach(function(a){var b=el('button','',a[1]);b.type='button';b.dataset.a=a[0];j.appendChild(b)});j.scrollLeft=0;
    if(!dlg.open){OERU_UI.lock(1);dlg.showModal()}load()}
  function marks(){[['.ouc-tabs','k',cur.k],['.ouc-size','s',size],['.ouc-jump','a',cur.at]].forEach(function(r){dlg.querySelectorAll(r[0]+' button').forEach(function(b){var s=b.dataset[r[1]]===r[2];b.setAttribute('aria-pressed',s);if(s&&r[1]==='a')b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})})})}
  function load(){var p=P[cur.k],room=dlg.querySelector('.ouc-room'),f=el('div','ouc-frame is-'+size+(cur.k==='site'?' is-dark':'')),i=document.createElement('iframe'),a=p.at.filter(function(x){return x[0]===cur.at})[0];
    marks();
    dlg.querySelector('.ouc-bar .ouc-link').hidden=cur.k!=='site';
    var web=p.url.indexOf('?')<0,framed=size==='phone'&&!small();if(framed){i.name=web?'oeru-ios-web':'oeru-ios';if(web)f.insertAdjacentHTML('beforeend',CLOCK)}
    var pic=O.item(p.url.indexOf('?')<0?(size==='wide'?a[2]:a[3]):(size==='wide'?p.wide:p.phone)+(cur.at==='link'?'linked':cur.at));if(pic)f.style.backgroundImage='url('+O.src(pic,true)+')';
    i.title=p.n+', '+a[1];i.allow='autoplay';i.src=p.url+cur.at;i.addEventListener('load',function(){setTimeout(function(){f.classList.add('is-on')},web?300:650);
      /* moving around inside the copy leaves nothing behind for the Back button of this page */
      try{var w=i.contentWindow,y=w.history,set=y.replaceState;y.pushState=y.replaceState=function(){set.apply(y,arguments);here()};
        /* the names below follow a link followed inside the copy */
        var here=function(){if(!web||!i.isConnected)return;var at=w.location.pathname.replace(/^\/oeru-ui\/[\w-]+\/?/,'').replace(/([^/])$/,'$1/');if(at!==cur.at&&p.at.some(function(x){return x[0]===at})){cur.at=at;marks()}};here();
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
