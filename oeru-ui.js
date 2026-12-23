/* /oeru: shared helpers for the oeru screens. oeru-ui-data.js lists them; a layout calls:
   OERU_UI.group(id)              one group {id,n,items}
   OERU_UI.item(id)               one screen {id,t,s,m,w,h}
   OERU_UI.shot(item,{list,eager}) a button with the small picture; opens the enlarged view, arrows walk through list
   OERU_UI.ready(letter,fn)       runs fn(container) once, only on /oeru and only for the layout in use */
(function(){
  var O=window.OERU_UI; if(!O||O.shot) return;
  var D=document,R=D.documentElement;
  O.src=function(i,big){return O.dir+(big?i.s:i.m)};
  O.kind=function(i){return /^w\d+$/.test(i.id)?'card':i.w>i.h?'wide':'phone'};
  O.groups.forEach(function(g){g.items.forEach(function(i){i.g=g})});
  O.group=function(id){return O.groups.filter(function(g){return g.id===id})[0]};
  O.item=function(id){for(var a=0;a<O.groups.length;a++)for(var b=0,l=O.groups[a].items;b<l.length;b++)if(l[b].id===id)return l[b]};
  O.total=O.groups.reduce(function(n,g){return n+g.items.length},0);
  O.el=function(tag,cls,html){var e=D.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
  O.img=function(i,big,eager){var m=D.createElement('img');m.alt=i.t+', oeru '+i.g.n.toLowerCase();m.width=i.w;m.height=i.h;m.decoding='async';if(!eager)m.loading='lazy';m.src=O.src(i,big);return m};
  O.shot=function(i,o){o=o||{};var k=O.kind(i),b=O.el('button','ou-shot is-'+k+(k==='phone'&&i.h/i.w>2.2?' is-long':''));b.type='button';b.setAttribute('aria-label','Enlarge: '+i.t);b.appendChild(O.img(i,o.big,o.eager));b.addEventListener('click',function(){O.open(i,o.list||i.g.items)});return b};
  /* enlarged view: arrows, swipe, Esc; a screen taller than the window scrolls inside its frame */
  var box,list=[],at=0,from;
  function icon(p){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>'}
  function size(){var i=list[at],p=box.querySelector('.ou-pane'),k=O.kind(i),f=box.querySelector('.ou-fig'),s=getComputedStyle(f);
    var W=f.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),H=f.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom);
    var r=i.h/i.w,fit=Math.min(W,H/r,k==='card'?760:i.w);if(k==='phone')fit=Math.min(W*390/412,H*390/866,i.w);
    p.style.setProperty('--w',Math.floor(fit)+'px');p.style.setProperty('--u',Math.floor(fit)/390+'px');p.tabIndex=r*fit>H+1?0:-1}
  function show(n){at=(n+list.length)%list.length;var i=list[at],p=box.querySelector('.ou-pane');
    p.className='ou-pane is-'+O.kind(i)+(O.kind(i)==='phone'&&i.h/i.w>2.2?' is-long':'');size();p.replaceChildren(O.img(i,true,true));p.scrollTop=0;
    box.querySelector('p').innerHTML='<b></b><span></span>';box.querySelector('p b').textContent=i.t;box.querySelector('p span').textContent=i.g.n+' · '+(at+1)+' of '+list.length;
    [at+1,at-1].forEach(function(q){var z=list[(q+list.length)%list.length];new Image().src=O.src(z,true)})}
  function build(){box=O.el('dialog','ou-box','<button class="ou-x" type="button" aria-label="Close">'+icon('M6 6l12 12M18 6 6 18')+'</button><figure class="ou-fig"><div class="ou-pane"></div></figure><div class="ou-bar"><button type="button" data-d="-1" aria-label="Previous screen">'+icon('m15 5-7 7 7 7')+'</button><p aria-live="polite"></p><button type="button" data-d="1" aria-label="Next screen">'+icon('m9 5 7 7-7 7')+'</button></div>');
    box.setAttribute('aria-label','oeru screen');D.body.appendChild(box);
    box.querySelector('.ou-pane').addEventListener('scroll',function(){this.classList.toggle('at-end',this.scrollTop+this.clientHeight>this.scrollHeight-6)},{passive:true});
    box.addEventListener('click',function(e){if(O.early())return;var d=e.target.closest('[data-d]');if(d)show(at+ +d.dataset.d);else if(e.target.closest('.ou-x')||!e.target.closest('.ou-pane,.ou-bar'))box.close()});
    box.addEventListener('keydown',function(e){if(e.key==='ArrowRight')show(at+1);else if(e.key==='ArrowLeft')show(at-1)});
    var x,y;box.addEventListener('touchstart',function(e){x=e.touches.length>1||(window.visualViewport&&visualViewport.scale>1.05)?null:e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
    box.addEventListener('touchend',function(e){if(x==null)return;var t=e.changedTouches[0],a=t.clientX-x,b=t.clientY-y;if(Math.abs(a)>50&&Math.abs(a)>Math.abs(b)*1.6)show(at+(a<0?1:-1))},{passive:true});
    box.addEventListener('close',function(){O.lock(0);if(from&&from.isConnected)from.focus({preventScroll:true})});
    addEventListener('resize',function(){if(box.open)size()})}
  /* the page keeps its place while a window is open over it */
  O.lock=function(on){if(on)t=performance.now();R.classList.toggle('ou-lock',!!on)};
  /* the second half of a double click must not press something in the window that just opened */
  var t=0;O.early=function(){return performance.now()-t<450};
  O.open=function(i,l){if(!box)build();from=D.activeElement;list=l;O.lock(1);box.showModal();show(Math.max(0,l.indexOf(i)))};
  /* The page runtime first shows raw markup, then swaps in its own copy (marked data-dc-tpl), however long that takes: fill that copy, once.
     Raw markup is filled only when the page has finished loading and no copy came. */
  O.ready=function(letter,fn){var done=0,mo,tick;
    function stop(){mo.disconnect();clearInterval(tick)}
    function go(){if(R.getAttribute('data-view')!=='oeru'||R.getAttribute('data-ou')!==letter)return stop();
    var c=D.querySelector('#oeru-ui [data-oux="'+letter+'"]'),copy=c&&c.hasAttribute('data-dc-tpl'),had=c&&c.hasAttribute('data-ready');
    if(!done&&D.readyState==='complete')done=performance.now();
    if(c&&!had&&(copy||(done&&performance.now()-done>6000))){c.setAttribute('data-ready','');fn(c);had=true}
    if(copy&&had)stop()}
    /* filled in the same moment the copy arrives, before it is painted */
    mo=new MutationObserver(go);mo.observe(R,{childList:true,subtree:true,attributes:true,attributeFilter:['data-dc-tpl']});tick=setInterval(go,250);go()};
})();
