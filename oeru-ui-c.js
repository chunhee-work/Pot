/* /oeru layout C. The three devices show moving stills; a click opens the real interface (the copy in /oeru-ui, sample data only) at full size. */
window.OERU_UI&&OERU_UI.ready&&OERU_UI.ready('c',function(box){
  var O=OERU_UI,el=O.el,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ARROW='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';
  var P={
    app:{n:'The app',go:'Open the app',kind:'phone',reel:['um-q','um-reveal','um-linked','um-conn','um-home','um-t-plan','um-premium'],url:'/oeru-ui/start/?at=',wide:'ud-',phone:'um-',
      at:[['q','Create yourself'],['reveal','This is you'],['link','Connected'],['conn','Workers near you'],['home','Home'],['t-plan','Plan'],['jobs','Jobs'],['community','Community'],['you','You'],['premium','Premium']]},
    site:{n:'The website',go:'Open the website',kind:'wide',reel:['s-home1','s-home2','s-home3','s-home5','s-home7','s-home8','s-home9'],url:'/oeru-ui/en/',
      at:[['','Homepage','s-home1','sm-home1'],['landing-page/','Landing page','s-cube1'],['about/','Who we are','s-about1','sm-about'],['how/','How it works','s-how','sm-how'],['directory/','Directory','s-dir','sm-dir'],['find/','Find a Worker','s-find','sm-find'],['search/','Search','s-search'],['join/','Get it done','s-join','sm-join'],['careers/','Careers','s-careers'],['contact/','Contact','s-contact']]},
    workers:{n:'For Workers',go:'Open Workers',kind:'phone',reel:['km-wjobs','km-wearn','km-wrec','km-wjoin','km-wav','km-wsetup'],url:'/oeru-ui/start/worker/?at=',wide:'kd-',phone:'km-',
      at:[['wjoin','Join'],['wav','Character'],['wsetup','Get ready'],['wjobs','Jobs'],['wrec','Record'],['wearn','Earnings'],['wcom','Community'],['wme','Me'],['wuin','Company check']]}
  };
  box.className='ouc';
  box.innerHTML='<div class="ouc-top"><div class="ouc-sky" aria-hidden="true"><i></i></div><div class="ou-wrap ouc-head"><h2 id="h-ou">I designed oeru. <b>Go ahead, use it.</b></h2><p class="ouc-sub">The real interface, running on sample data. Open a device.</p></div><div class="ouc-stage"></div></div><div class="ouc-all"><div class="ou-wrap ouc-grid"><div class="ouc-parts" role="tablist" aria-label="Parts of oeru" aria-orientation="vertical"></div><div class="ouc-pane"><div class="ouc-scroll" role="tabpanel" tabindex="0" id="ouc-panel"></div></div></div></div>';

  /* stage */
  var stage=box.querySelector('.ouc-stage'),reels=[];
  ['app','site','workers'].forEach(function(k){
    var p=P[k],b=el('button','ouc-dev is-'+p.kind,'<span class="ouc-body"></span><span class="ouc-go"><i>'+ARROW+'</i><span>'+p.go+'</span></span>'),v=b.firstChild;
    b.type='button';b.setAttribute('aria-label',p.go);b.addEventListener('click',function(){play(k,null,b)});
    var m=O.img(O.item(p.reel[0]),true,true);m.alt='';v.appendChild(m);stage.appendChild(b);reels.push({v:v,ids:p.reel,n:0})});
  function step(r){var i=O.item(r.ids[(r.n+1)%r.ids.length]),m=O.img(i,true,true);m.alt='';
    (m.decode?m.decode():Promise.resolve()).then(function(){r.n++;var old=r.v.lastElementChild;m.className='go-in';old.className='go-out';r.v.appendChild(m);setTimeout(function(){while(r.v.children.length>1)r.v.firstChild.remove();m.className=''},1200)}).catch(function(){r.n++})}
  if(!still){var on=false,turn=0;new IntersectionObserver(function(e){on=e[0].isIntersecting},{threshold:.15}).observe(stage);
    setInterval(function(){if(!on||document.hidden||(dlg&&dlg.open))return;step(reels[[1,0,2][turn++%3]])},1500)}

  /* every screen */
  var parts=box.querySelector('.ouc-parts'),panel=box.querySelector('.ouc-scroll'),pane=box.querySelector('.ouc-pane');
  var SETS=[['Website',['site']],['Getting started',['start']],['The app',['app']],['For Workers',['workers']],['On iPhone',['iphone','iphone-workers']],['On Mac',['mac','mac-workers']],['Inside Claude',['claude']]];
  /* the richest screens come first */
  var LEAD={iphone:'c55 c34 c61 c5 c4 c16 c17 c32','iphone-workers':'d1 d5 d15 d6 d20 d7',mac:'e01 e14 e03 e24 e05 e02','mac-workers':'f03 f06 f07 f01'};
  function fill(n){[].forEach.call(parts.children,function(b,i){var s=i===n;b.setAttribute('aria-selected',s);b.tabIndex=s?0:-1});
    panel.setAttribute('aria-labelledby','ouc-t'+n);panel.replaceChildren();panel.scrollTop=0;
    var all=[],by={wide:[],phone:[],card:[]};SETS[n][1].forEach(function(g){var lead=(LEAD[g]||'').split(' '),its=O.group(g).items;lead.map(O.item).concat(its.filter(function(i){return lead.indexOf(i.id)<0})).forEach(function(i){if(i)by[O.kind(i)].push(i)})});
    var order=n===0||n===5?['wide','phone','card']:['phone','wide','card'];order.forEach(function(k){all=all.concat(by[k])});
    order.forEach(function(k){if(!by[k].length)return;var s=el('div','ouc-set is-'+k);by[k].forEach(function(i){s.appendChild(O.shot(i,{list:all}))});panel.appendChild(s)});end()}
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
  function build(){dlg=el('dialog','ouc-play','<div class="ouc-bar"><div class="ouc-tabs"></div><div class="ouc-size"><button type="button" data-s="phone">Phone</button><button type="button" data-s="wide">Desktop</button></div><button class="ou-x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="ouc-room"></div><div class="ouc-jump"></div>');
    dlg.setAttribute('aria-label','oeru, running');document.body.appendChild(dlg);
    ['app','workers','site'].forEach(function(k){var b=el('button','',P[k].n);b.type='button';b.dataset.k=k;dlg.querySelector('.ouc-tabs').appendChild(b)});
    dlg.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||O.early())return;
      if(t.classList.contains('ou-x'))dlg.close();else if(t.dataset.k)play(t.dataset.k);else if(t.dataset.s){size=t.dataset.s;if(cur.k!=='site')want=size;load()}else if(t.dataset.a!=null){cur.at=t.dataset.a;load()}});
    dlg.addEventListener('close',function(){if(dlg.open)return;dlg.querySelector('.ouc-room').replaceChildren();OERU_UI.lock(0);if(back)back.focus({preventScroll:true})});
    addEventListener('resize',function(){if(dlg.open)fit()})}
  function play(k,at,from){if(!dlg)build();if(from)back=from;var p=P[k];cur={k:k,at:at||p.at[k==='workers'?3:0][0]};if(from)want='phone';size=small()?'phone':k==='site'?'wide':want;
    var j=dlg.querySelector('.ouc-jump');j.replaceChildren();p.at.forEach(function(a){var b=el('button','',a[1]);b.type='button';b.dataset.a=a[0];j.appendChild(b)});j.scrollLeft=0;
    if(!dlg.open){OERU_UI.lock(1);dlg.showModal()}load()}
  function load(){var p=P[cur.k],room=dlg.querySelector('.ouc-room'),f=el('div','ouc-frame is-'+size+(cur.k==='site'?' is-dark':'')),i=document.createElement('iframe'),a=p.at.filter(function(x){return x[0]===cur.at})[0];
    [['.ouc-tabs','k',cur.k],['.ouc-size','s',size],['.ouc-jump','a',cur.at]].forEach(function(r){dlg.querySelectorAll(r[0]+' button').forEach(function(b){var s=b.dataset[r[1]]===r[2];b.setAttribute('aria-pressed',s);if(s&&r[1]==='a')b.parentNode.scrollTo({left:b.offsetLeft-b.parentNode.clientWidth/2+b.offsetWidth/2,behavior:'smooth'})})});
    var pic=O.item(p.url.indexOf('?')<0?(size==='wide'?a[2]:a[3]):(size==='wide'?p.wide:p.phone)+(cur.at==='link'?'linked':cur.at));if(pic)f.style.backgroundImage='url('+O.src(pic,true)+')';
    i.title=p.n+', '+a[1];i.allow='autoplay';i.src=p.url+cur.at;i.addEventListener('load',function(){setTimeout(function(){f.classList.add('is-on')},p.url.indexOf('?')<0?300:650);
      /* links that leave the copy open in a new tab, never inside the frame */
      try{i.contentDocument.addEventListener('click',function(e){var l=e.target.closest&&e.target.closest('a[href]');if(l&&/^https?:/.test(l.href)&&l.origin!==location.origin){l.target='_blank';l.rel='noopener'}},true)}catch(_){}});
    /* Esc closes the window from inside the copy too, unless the copy has something open that Esc should close first */
    i.addEventListener('load',function(){try{var d=i.contentDocument;d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!d.querySelector('dialog[open],[role=dialog],[aria-modal=true]'))dlg.close()},true)}catch(_){}});
    f.appendChild(i);room.replaceChildren(f);fit()}
  function fit(){var room=dlg.querySelector('.ouc-room'),f=room.firstChild;if(!f)return;var i=f.firstChild,W=room.clientWidth,H=room.clientHeight,w,h,z;
    if(small()){w=W;h=H;z=1}else if(size==='phone'){w=390;h=844;z=Math.min(1,(H-24)/h)}else{w=1440;h=900;z=Math.min((W-48)/w,(H-8)/h);if(z>1){w=Math.round((W-48));h=H-8;z=1}}
    f.style.width=w*z+'px';f.style.height=h*z+'px';i.style.width=w+'px';i.style.height=h+'px';i.style.transform='scale('+z+')'}
});
