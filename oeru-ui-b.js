/* /oeru layout B, "The whole wall".
   All tiles live on one plane. p = 0: the plane is tilted and the tiles stand in drifting columns (the wall).
   Halfway it faces you from a step back. p = 1: the tiles of the chosen part stand in their gallery places. Scroll moves p. */
window.OERU_UI&&OERU_UI.ready&&OERU_UI.ready('b',function(box){
  var O=OERU_UI,D=document,R=D.documentElement,STILL=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var EASE='cubic-bezier(.32,.72,0,1)',P=1500;

  /* ---- the wall, near column first. k: p phone, w desktop, c Claude card; ids: what the first window shows, top to bottom, the last one stands above the first; the rest is shared out ---- */
  var BIG=[
    ['w','kd-wjobs s-home1 ud-home s-join'],
    ['p','sm-home3 um-home km-wjoin c16'],
    ['w','ud-reveal s-home8 ud-conn s-home4 kd-wjoin'],
    ['p','um-t-plan sm-home1 km-wjobs um-q'],
    ['p','um-reveal c34 km-wrec sm-home4'],
    ['c','w03 w14 w07 w01 w09 w12 w04'],
    ['w','s-home5 ud-q s-home7 kd-wuin s-home2 ud-linked'],
    ['p','km-wav sm-home6 km-wearn d20 c55'],
    ['w','s-cube5 s-home9 ud-t-plan s-home3 kd-wav'],
    ['p','um-community d27 km-wuin c61'],
    ['p','km-wbank um-you c9 d5'],
    ['w','s-home6 kd-wearn s-about1 ud-jobs'],
    ['w','ud-premium s-cube7 e14 f06']];
  var SMALL=[
    ['p','sm-home3 um-home km-wjoin um-conn'],
    ['w','ud-reveal s-home1 kd-wjobs ud-home s-home8 ud-q'],
    ['p','um-t-plan sm-home1 um-q km-wjobs'],
    ['c','w03 w14 w07 w01 w09 w12'],
    ['p','um-reveal km-wrec sm-home2 km-wav c34'],
    ['w','s-home5 kd-wjoin s-home7 ud-conn s-cube1 s-home4']];

  function icon(d){return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'}
  var root=O.el('div','oub'+(STILL?' is-still':'')),stage=O.el('div','oub-stage'),
    head=O.el('h2','','<span>Every screen</span> <span>of oeru,</span> <br><b>designed by me.</b>'),
    tabs=O.el('div','oub-tabs'),rail=O.el('div','oub-rail'),plane=O.el('div','oub-plane'),dark=O.el('div','oub-dark'),
    go=O.el('div','oub-go','<button type="button" data-d="-1" aria-label="Earlier screens">'+icon('m15 5-7 7 7 7')+'</button><button type="button" data-d="1" aria-label="More screens">'+icon('m9 5 7 7-7 7')+'</button>'),
    edgeL=O.el('div','oub-edge is-l'),edgeR=O.el('div','oub-edge is-r'),top;
  head.id='h-ou';tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Parts of oeru');rail.tabIndex=-1;rail.setAttribute('role','group');
  O.groups.forEach(function(g){var b=O.el('button','','<span></span><i></i>');b.type='button';b.firstChild.textContent=g.n;b.lastChild.textContent=g.items.length;b.setAttribute('aria-label',g.n+', '+g.items.length+' screens');b.setAttribute('aria-pressed','false');b.addEventListener('click',function(){pick(g)});['pointerenter','focus','touchstart'].forEach(function(v){b.addEventListener(v,function(){fetchFirst(g)},{passive:true})});g.b=b;tabs.appendChild(b)});

  function soft(e,m){function ok(){e.classList.add('is-ok')}if(m.complete&&m.naturalWidth)ok();else m.addEventListener('load',ok,{once:true})}
  /* one tile per screen. A few parts start with their richest screens; the enlarged view walks in the same order */
  var FIRST={iphone:'c55 c5 c34 c4 c16 c8 c9 c17 c32 c53','iphone-workers':'d1 d5 d15 d6 d20 d7 d22 d27 d13 d28',mac:'e01 e14 e03 e24 e05 e02 e11 e10 e07','mac-workers':'f06 f03 f07 f01 f12 f13 f15 f05 f09 f11 f04'};
  var T=[],by={};
  O.groups.forEach(function(g){var f=(FIRST[g.id]||'').split(' ').map(O.item).filter(Boolean),list=f.concat(g.items.filter(function(i){return f.indexOf(i)<0}));
    g.t=list.map(function(i){var e=O.shot(i,{list:list}),k=O.kind(i)[0];if(k==='c')k='c';
    var t={i:i,e:e,k:k==='p'?'p':k==='c'?'c':'w',r:k==='p'?844/390:i.h/i.w,g:g,img:e.firstChild,on:false};e.tabIndex=-1;soft(e,e.firstChild);T.push(t);by[i.id]=t;plane.appendChild(e);return t})});
  rail.appendChild(plane);
  if(STILL){top=O.el('div','oub-top');top.appendChild(head);top.appendChild(dark);root.appendChild(top)}else stage.appendChild(head);
  stage.appendChild(tabs);stage.appendChild(rail);if(!STILL)stage.appendChild(dark);
  stage.appendChild(edgeL);stage.appendChild(edgeR);stage.appendChild(go);root.appendChild(stage);box.appendChild(root);

  var W=0,H=0,dpr=1,M=16,NARROW=false,TIGHT=false,cols=[],tilt={},cur=O.groups[0],lay,area,h2={},range=1,trackTop=0;
  var p=0,tp=0,flat=false,sl=0,drift=0,mx=0,my=0,tx=0,ty=0,raf=0,seen=false,last=0,want=null,early=0;

  function clamp(v,a,b){return v<a?a:v>b?b:v}
  function smooth(a,b,v){v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)}
  function ease(v){return v<.5?4*v*v*v:1-Math.pow(-2*v+2,3)/2}
  function mix(a,b,v){return a+(b-a)*v}

  /* ---- wall places ---- */
  function wall(){
    var u=NARROW?W/390:Math.max(W/1440,H/900*.92),spec=NARROW?SMALL:BIG,size=NARROW?{p:142,w:270,c:250}:{p:262,w:560,c:430},gap=(NARROW?12:22)*u,used={},x;
    tilt=NARROW?{x:16,y:-34,z:7,px:W*.86,py:H*.36,back:.66}:{x:15,y:-42,z:7,px:W*.86,py:H*.5,back:.62};
    x=NARROW?W*1.2:W*1.13;
    cols=spec.map(function(s,n){var w=Math.round(size[s[0]]*u),c={k:s[0],w:w,x:x-w,t:s[1].split(' ').map(function(id){used[id]=1;return by[id]}),v:(n%2?-1:1)*(NARROW?9:14)*u*(1+(n%3)*.18)};x-=w+gap;return c});
    /* the rest: screens with pictures fill the near columns first, plain forms go to the far ones */
    ['p','w','c'].forEach(function(k){var mine=cols.filter(function(c){return c.k===k}),all=T.filter(function(t){return t.k===k}),max=Math.ceil(all.length/mine.length),rest=all.filter(function(t){return !used[t.i.id]}),n=0;
      var rich=rest.filter(function(t){return !/^[cdef]\d|^s-(search|dir|app|how|about2|careers|contact)|-(you|details|wme)$/.test(t.i.id)}),plain=rest.filter(function(t){return rich.indexOf(t)<0});
      rich=rich.map(function(t,z){return {t:t,o:z*7%rich.length+z/1000}}).sort(function(a,b){return a.o-b.o}).map(function(a){return a.t});
      rich.concat(plain).forEach(function(t){while(n<mine.length-1&&mine[n].t.length>=max)n++;mine[n].t.push(t)})});
    cols.forEach(function(c,n){var y=0;c.t.push(c.t.splice(spec[n][1].split(' ').length-1,1)[0]);c.t.forEach(function(t){t.c=c;t.wx=c.x;t.ww=c.w;t.wh=Math.round(c.w*t.r);t.by=y;y+=t.wh+gap});c.len=y;c.o=-H*(NARROW?.34:.42)-(n*137%260)*u});
  }

  /* ---- gallery places. Every part gets its own composition; all of them fill the frame's height ---- */
  function split(r,n){ /* cut a list into n runs with even sums */
    var N=r.length,s=[0],c=[],b=[],i,j,k,v;r.forEach(function(x){s.push(s[s.length-1]+x)});
    for(k=0;k<=n;k++){c.push([]);b.push([])}for(i=0;i<=N;i++)c[1][i]=s[i];
    for(k=2;k<=n;k++)for(i=0;i<=N;i++){c[k][i]=1e9;for(j=0;j<i;j++){v=Math.max(c[k-1][j],s[i]-s[j]);if(v<c[k][i]){c[k][i]=v;b[k][i]=j}}}
    var o=[],e=N;for(k=n;k>1;k--){o.unshift([b[k][e],e]);e=b[k][e]}o.unshift([0,e]);return o}
  function places(g){
    var G=area.h,y0=area.y,q=TIGHT?10:14,x=M,t=g.t,n=t.length,o=[],i=0,avail=W-2*M,h2r=(G-q)/2,h3=(G-2*q)/3,PH=390/844,WD=1.6;
    function put(k,X,Y,w,h){o[k]={x:X,y:y0+Y,w:w,h:h}}
    function stack(list,w,hs){var Y=0;list.forEach(function(k,z){put(k,x,Y,w,hs[z]);Y+=hs[z]+q});x+=w+q}
    if(t[0].k==='c'){ /* cards of every height: runs of cards share columns, each column fills the height exactly */
      var r=t.map(function(a){return a.r}),N=1,c,sum,ws;
      do{N++;c=split(r,N);ws=c.map(function(s){var a=0;for(var z=s[0];z<s[1];z++)a+=r[z];return (G-(s[1]-s[0]-1)*q)/a});sum=ws.reduce(function(a,b){return a+b},0)+(N-1)*q}while(sum<avail*.985&&N<9);
      c.forEach(function(s,z){var Y=0,w=ws[z];for(var k=s[0];k<s[1];k++){put(k,x,Y,w,w*r[k]);Y+=w*r[k]+q}x+=w+q});i=n;
    }else if(t[0].k==='p'&&t[1].k==='w'){ /* phone and desktop of the same screen, side by side */
      var pairs=n/2,a;
      if(TIGHT){
        var bw=(G-3*q+q*1.082)/(1.25+1.082),pw=(bw-q)/2,ph=pw/PH,dh=bw/WD,even=pairs%2?pairs-3:pairs;
        for(a=0;a<even;a+=2){put(a*2+1,x,0,bw,dh);put(a*2,x,dh+q,pw,ph);put(a*2+2,x+pw+q,dh+q,pw,ph);put(a*2+3,x,dh+ph+2*q,bw,dh);x+=bw+q}
        if(even<pairs){a=even*2;stack([a+1,a+3,a+5],h3*WD,[h3,h3,h3]);stack([a],G*PH,[G]);stack([a+2,a+4],h2r*PH,[h2r,h2r])}
      }else{
        var rows=[[],[]];
        for(a=0;a<pairs;a++){var up=a%2===0,ph1=a*2,d1=a*2+1;
          if(pairs%2&&a===pairs-3){rows[0].push(d1);rows[1].push(ph1)}
          else if(pairs%2&&a===pairs-1){rows[0].push(d1);rows[1].push(ph1)}
          else if(up)rows[0].push(ph1,d1);else rows[1].push(d1,ph1)}
        var sr=rows.map(function(l){return l.reduce(function(z,k){return z+(t[k].k==='p'?PH:WD)},0)}),d=(rows[1].length-rows[0].length)*q;
        var ht=((G-q)*sr[1]+d)/(sr[0]+sr[1]),hh=[ht,G-q-ht],end=0;
        rows.forEach(function(l,z){var X=M;l.forEach(function(k){var w=hh[z]*(t[k].k==='p'?PH:WD);put(k,X,z?hh[0]+q:0,w,hh[z]);X+=w+q});end=Math.max(end,X)});x=end;
      }
    }else while(i<n){ /* a run of phones or a run of desktop windows */
      var kind=t[i].k,to=i,L,C,a1,done,m,z;while(to<n&&t[to].k===kind)to++;var len=to-i;
      if(kind==='p'){ /* one tall phone, then small ones two by two */
        var per=TIGHT||G<600?3:4;L=Math.max(1,Math.round(len/(1+2*per)));if((len-L)%2)L++;C=(len-L)/2;done=0;
        for(a1=1;a1<=L;a1++){stack([i++],G*PH,[G]);for(m=Math.round(C*a1/L);done<m;done++){stack([i,i+1],h2r*PH,[h2r,h2r]);i+=2}}
      }else if(TIGHT){ /* columns of three and of four desktop windows */
        var h4=(G-3*q)/4;L=len%3;while(L+3<=len/6)L+=3;C=(len-4*L)/3+L;done=0;
        for(a1=1;a1<=C;a1++){m=Math.floor((a1-.5)*L/C+.5)>done?4:3;if(m===4)done++;var li=[],hs=[];for(z=0;z<m;z++){li.push(i++);hs.push(m===4?h4:h3)}stack(li,(m===4?h4:h3)*WD,hs)}
      }else{ /* one large window with two small ones, then columns of three, now and then a column of two */
        var w3=h3*WD,big=2*h3+q,bw3=2*w3+q;L=[0,2,1][len%3];if(!L&&len>12)L=3;C=(len-2*L)/3;done=0;
        for(a1=0;a1<C;a1++){
          if(a1%2)stack([i,i+1,i+2],w3,[h3,h3,h3]);
          else{var lead=a1%4?i+2:i,s1=a1%4?i:i+1;put(lead,x,a1%4?h3+q:0,bw3,big);put(s1,x,a1%4?0:big+q,w3,h3);put(s1+1,x+w3+q,a1%4?0:big+q,w3,h3);x+=bw3+q}
          i+=3;if(done<L&&(a1+1)*L/C>=done+.99){stack([i,i+1],h2r*WD,[h2r,h2r]);i+=2;done++}}
        for(;done<L&&i<to;done++){stack([i,i+1],h2r*WD,[h2r,h2r]);i+=2}
      }}
    var full=x-q-M,f=!TIGHT&&full>avail&&full<avail*1.15?avail/full:1; /* a little too wide for one view: make it fit */
    if(f<1)o.forEach(function(e){e.x=M+(e.x-M)*f;e.y=y0+(e.y-y0)*f;e.w*=f;e.h*=f});
    o.w=Math.ceil(M*2+full*f);
    if(o.w<W)o.w=W;
    o.forEach(function(e){e.x=Math.round(e.x);e.y=Math.round(e.y);e.w=Math.round(e.w);e.h=Math.round(e.h)});
    return o}

  /* ---- pictures: the small file by default, the big one only where it is really shown big ---- */
  function sharp(t,css){if(t.big||css*dpr<(t.k==='p'?390:800)*1.18)return;t.big=1;var m=new Image();m.src=O.src(t.i,true);var done=function(){t.img.src=m.src};m.decode?m.decode().then(done,function(){}):(m.onload=done)}
  function fetchFirst(g){if(!g.got){g.got=1;g.t.slice(0,14).forEach(function(t){t.img.loading='eager'})}}
  function size(t,w,h){if(t.lw===w&&t.lh===h)return;t.lw=w;t.lh=h;var s=t.e.style;s.width=w+'px';s.height=h+'px';s.setProperty('--ou-r',(t.k==='p'?w*.1:t.k==='c'?w*.03:Math.max(6,w*.022)).toFixed(1)+'px')}
  function show(t,on){if(t.on===on)return;t.on=on;t.e.style.display=on?'block':'none'}

  /* ---- measure; the only place that reads layout ---- */
  function measure(){
    W=stage.clientWidth;H=STILL?top.clientHeight:stage.clientHeight;dpr=Math.min(3,devicePixelRatio||1);NARROW=W<=760;TIGHT=NARROW||(W<1000&&H>W);M=parseFloat(getComputedStyle(tabs).paddingLeft)||16;
    /* headline: natural places first, then the small two-line version beside the menu (under it on a phone) */
    var parts=[].slice.call(head.querySelectorAll('span,b')),fs,k,X=0,Y=0,max;
    head.style.transform='none';parts.forEach(function(e){e.style.transform='none'});
    fs=parseFloat(getComputedStyle(head).fontSize);k=(NARROW?26:clamp(W*.0205,24,34))/fs;max=(NARROW?W-2*M:W*.36)/k;
    h2={x:head.offsetLeft,y:head.offsetTop,k:k,parts:parts.map(function(e){return {e:e,ax:e.offsetLeft,ay:e.offsetTop,w:e.offsetWidth}})};
    h2.parts.forEach(function(a,n){if(X&&(X+a.w>max||n===2)){X=0;Y+=fs*.98}a.bx=X;a.by=Y;X+=a.w+fs*.21});
    h2.ty=NARROW?98:50-(Y+fs)*k/2;
    var ty0=STILL?(NARROW?12:28):NARROW?Math.round(h2.ty+(Y+fs)*k+8):96,bottom=NARROW?26:clamp(H*.045,28,56);
    tabs.style.top=ty0+'px';
    area={y:ty0+(NARROW?58:68),h:0};area.h=Math.round(STILL?Math.min(760,H-200):Math.min(1200,H-area.y-bottom));
    if(STILL)stage.style.height=area.y+area.h+(NARROW?40:110)+'px';
    else{range=Math.round(H*(NARROW?1:1.15));root.style.height=H+range+Math.round(H*.3)+'px'}
    wall();trackTop=Math.round(root.getBoundingClientRect().top+scrollY);
    lay=places(cur);plane.style.width=lay.w+'px';
    if(flat){flat=false;settle()}
    if(STILL)still();
    edges();
  }

  /* ---- drawing ---- */
  function matrix(e,ax,ay){ /* the plane: tilted about a point near its front edge, seen from the middle of the window */
    var k=1-e;return {ax:(tilt.x+ax)*k,ay:(tilt.y+ay)*k,az:tilt.z*k,z:mix(1,tilt.back,e)}}
  function planeCss(m){var cx=W/2,cy=H/2;return 'translate('+(sl+cx)+'px,'+cy+'px) perspective('+P+'px) translate3d('+(tilt.px-cx).toFixed(1)+'px,'+(tilt.py-cy).toFixed(1)+'px,0) rotateX('+m.ax.toFixed(3)+'deg) rotateY('+m.ay.toFixed(3)+'deg) rotateZ('+m.az.toFixed(3)+'deg) scale('+m.z.toFixed(4)+') translate('+(-tilt.px)+'px,'+(-tilt.py)+'px)'}
  function project(m){ /* where a point of the plane lands on the screen, to leave out what nobody sees */
    var d=Math.PI/180,a=Math.cos(m.ax*d),b=Math.sin(m.ax*d),c=Math.cos(m.ay*d),e=Math.sin(m.ay*d),f=Math.cos(m.az*d),g=Math.sin(m.az*d);
    return function(x,y,o){x=(x-tilt.px)*m.z;y=(y-tilt.py)*m.z;var x1=x*f-y*g,y1=x*g+y*f,x2=x1*c,z2=-x1*e,y3=y1*a-z2*b,z3=y1*b+z2*a,s=P/(P-z3);if(s<=0)s=9;o.s=s*m.z;o.x=W/2+(x2+tilt.px-W/2)*s;o.y=H/2+(y3+tilt.py-H/2)*s;return o}}
  function wy(t){var c=t.c,L=c.len,y=(t.by+c.o+c.v*drift+L*.42)%L;if(y<0)y+=L;return y-L*.42+H*.5-H*.12}
  var pt={};
  function draw(){
    var e=ease(clamp(p/.56,0,1)),m=matrix(e,tx,ty),pr=project(m),fade=1-smooth(.5,.84,p),z=tilt.back;
    plane.style.transform=planeCss(m);
    for(var n=0;n<T.length;n++){var t=T[n],y=wy(t),w=t.ww,h=t.wh,x=t.wx,o=fade,k=1,over='';
      if(t.g===cur&&p>0){var q=lay[t.n],qx=q.x-sl,u=clamp(qx/W,0,1),X=tilt.px+(x-tilt.px)*z,Y=tilt.py+(y-tilt.py)*z;
        if(qx<W&&qx+q.w>0){ /* has a place in the first view of the gallery */
          var gx=tilt.px+(qx-tilt.px)/m.z,gy=tilt.py+(q.y-tilt.py)/m.z,gk=q.w/w/m.z;
          if(X<W&&X+w*z>0&&Y<H&&Y+h*z>0){var a=ease(clamp((p-.44-u*.08)/.42,0,1));x=mix(x,gx,a);y=mix(y,gy,a);k=mix(1,gk,a);o=1;if(a>0)over=t.n?'2':'3'} /* on the wall already: it walks over */
          else if(p>.5){a=smooth(.54+u*.14,.76+u*.16,p);x=gx+(1-a)*60;y=gy;k=gk;o=a} /* it was above or below the window: it comes in at its place */
        }}
      if(o<=.004){show(t,false);continue}
      pr(x+w*k/2,y+h*k/2,pt);
      var rw=w*k*pt.s*.75+40,rh=h*k*pt.s*.75+60;
      if(pt.x<-rw||pt.x>W+rw||pt.y<-rh||pt.y>H+rh||pt.s<.2){show(t,false);continue}
      size(t,w,h);show(t,true);sharp(t,w*k*pt.s);
      t.e.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)'+(k!==1?' scale('+k.toFixed(4)+')':'');
      if(t.z!==over){t.z=over;t.e.style.zIndex=over}
      if(t.o!==o){t.o=o;t.e.style.opacity=o===1?'':o.toFixed(3)}
    }
    /* the headline leaves the dark corner with the wall and comes back small, beside the menu */
    var hb=p>.4;if(hb!==h2.small)title(hb);
    head.style.opacity=(hb?smooth(.72,.94,p):1-smooth(.05,.26,p)).toFixed(3);
    dark.style.opacity=(1-smooth(.1,.5,p)).toFixed(3);
    tabs.style.opacity=go.style.opacity=smooth(.72,.94,p).toFixed(3);
  }
  function title(small){h2.small=small;head.style.transform=small?'translate(0,'+(h2.ty-h2.y).toFixed(1)+'px) scale('+h2.k.toFixed(4)+')':'none';
    h2.parts.forEach(function(a){a.e.style.transform=small?'translate('+(a.bx-a.ax).toFixed(1)+'px,'+(a.by-a.ay).toFixed(1)+'px)':'none'})}
  /* the wall has turned: real sizes, no scaling, native sideways scrolling */
  function settle(){if(flat)return;flat=true;
    plane.style.transform='none';
    T.forEach(function(t){var mine=t.g===cur;t.z=t.e.style.zIndex='';if(mine){place(t,lay[t.n]);t.o=1;t.e.style.opacity='';show(t,true)}else show(t,false)});
    if(!STILL){title(true);head.style.opacity=1;dark.style.opacity=0}
    tabs.style.opacity=go.style.opacity=1;
    root.classList.add('is-flat');edges();
    if(want){var g=want;want=null;pick(g)}
    if(!early){early=1;(window.requestIdleCallback||function(f){setTimeout(f,600)})(function(){O.groups.forEach(fetchFirst)})}} /* the other parts are ready before they are asked for */
  function place(t,q){size(t,q.w,q.h);sharp(t,q.w);t.e.style.transform='translate('+q.x+'px,'+q.y+'px)'}
  function lift(){if(!flat)return;flat=false;sl=rail.scrollLeft;root.classList.remove('is-flat');T.forEach(function(t){if(t.an){t.an.cancel();t.an=null}});rail.scrollLeft=sl}

  /* ---- the loop: runs only while the section is near the screen and something moves ---- */
  function tick(now){raf=0;var dt=Math.min(50,now-last||16);last=now;
    p+=(tp-p)*(1-Math.exp(-dt/110));if(Math.abs(tp-p)<.0006)p=tp;
    tx+=(my-tx)*.06;ty+=(mx-ty)*.06;
    if(!R.classList.contains('ou-lock'))drift+=dt/1000*(1-smooth(0,.1,p));
    if(p>=1){settle();return}
    lift();draw();
    if(seen)raf=requestAnimationFrame(tick)}
  function run(){if(!raf&&seen&&!STILL){last=0;raf=requestAnimationFrame(tick)}}
  function onScroll(){tp=clamp((scrollY-trackTop)/range,0,1);if(!flat||tp<1)run()}

  /* ---- choosing a part ---- */
  function mark(){rail.setAttribute('aria-label',cur.n+', '+cur.items.length+' screens');O.groups.forEach(function(g){var on=g===cur;g.b.setAttribute('aria-pressed',on);g.t.forEach(function(t,n){t.n=n;t.d=g.t.length>1?n/(g.t.length-1):0;t.e.tabIndex=on?0:-1;t.e.classList.toggle('is-in',on)})})}
  function pick(g){
    if(g===cur&&flat)return;
    if(!flat){want=g;scrollTo({top:trackTop+range+2,behavior:'instant'});return}
    var old=cur,was=lay,from=rail.scrollLeft;cur=g;mark();lay=places(g);
    T.forEach(function(t){if(t.an){t.an.cancel();t.an=null}if(t.g!==cur&&t.g!==old)show(t,false)});
    plane.style.width=lay.w+'px';rail.scrollLeft=0;sl=0;
    g.t.forEach(function(t,n){place(t,lay[n]);t.o=1;t.e.style.opacity='';show(t,true)});
    if(STILL)old.t.forEach(function(t){show(t,false)});
    else{ /* each new tile starts in the place of an old one that was on screen, so the grid re-arranges itself */
      var a=was.map(function(q,n){return {q:q,t:old.t[n]}}).filter(function(z){return z.q.x-from<W&&z.q.x+z.q.w-from>0}),b=lay.filter(function(q){return q.x<W});
      old.t.forEach(function(t){show(t,false)});
      a.forEach(function(z,n){var t=z.t,q=z.q,to=b[Math.min(n,b.length-1)],x=q.x-from,k=clamp(to.h/q.h,.45,2.2);show(t,true);
        t.an=t.e.animate([{transform:'translate('+x+'px,'+q.y+'px)',opacity:1},{opacity:1,offset:.5},{opacity:0,offset:.92},{transform:'translate('+mix(x,to.x+to.w/2-q.w*k/2,.6)+'px,'+mix(q.y,to.y+to.h/2-q.h*k/2,.6)+'px) scale('+mix(1,k,.6)+')',opacity:0}],{duration:520,easing:EASE,fill:'both'});
        t.an.onfinish=function(){t.an.cancel();t.an=null;if(t.g!==cur)show(t,false)}});
      b.forEach(function(q,n){var t=g.t[lay.indexOf(q)],s=a[n]?a[n].q:null,fx=s?s.x-from+s.w/2:q.x+q.w/2+120,fy=s?s.y+s.h/2:q.y+q.h/2,k=s?clamp(s.h/q.h,.45,2.2):.9;
        t.an=t.e.animate([{transform:'translate('+mix(q.x,fx-q.w*k/2,.7)+'px,'+mix(q.y,fy-q.h*k/2,.7)+'px) scale('+mix(1,k,.7)+')',opacity:0},{opacity:1,offset:.35},{transform:'translate('+q.x+'px,'+q.y+'px)',opacity:1}],{duration:680,delay:Math.min(n*16,180),easing:EASE,fill:'backwards'});
        t.an.onfinish=function(){t.an=null}});
    }
    var l=g.b.offsetLeft-(tabs.clientWidth-g.b.offsetWidth)/2;tabs.scrollTo({left:l,behavior:STILL?'instant':'smooth'});
    edges()}
  function edges(){var x=rail.scrollLeft,max=lay.w-W;[x<4,x>max-4].forEach(function(off,n){go.children[n].setAttribute('aria-disabled',off);(n?edgeR:edgeL).classList.toggle('is-on',!off)});go.style.visibility=max<8?'hidden':''}
  go.addEventListener('click',function(e){var b=e.target.closest('button');if(b&&b.getAttribute('aria-disabled')!=='true')rail.scrollBy({left:b.dataset.d*(W-2*M)*.86,behavior:STILL?'instant':'smooth'})});

  /* ---- reduced motion: the first window is a still copy of the wall, made of plain pictures ---- */
  var copy;
  function still(){if(copy)copy.remove();copy=O.el('div','oub-plane');copy.setAttribute('aria-hidden','true');var m=matrix(0,0,0),pr=project(m),s=sl;sl=0;copy.style.transform=planeCss(m);sl=s;
    T.forEach(function(t){var y=wy(t);pr(t.wx+t.ww/2,y+t.wh/2,pt);var rw=t.ww*pt.s*.75,rh=t.wh*pt.s*.75;if(pt.x<-rw||pt.x>W+rw||pt.y<-rh||pt.y>H+rh||pt.s<.2)return;
      var f=O.el('div','ou-shot is-'+O.kind(t.i)),g=O.img(t.i,t.ww*pt.s*dpr>(t.k==='p'?460:940),true);g.alt='';f.appendChild(g);soft(f,g);f.style.cssText='width:'+t.ww+'px;height:'+t.wh+'px;transform:translate('+t.wx+'px,'+y+'px);--ou-r:'+(t.k==='p'?t.ww*.1:t.ww*.025)+'px';copy.appendChild(f)});
    top.insertBefore(copy,top.firstChild)}

  /* ---- start ---- */
  mark();measure();
  if(STILL)settle();
  else{
    onScroll();p=tp;if(p>=1)settle();else draw();
    new IntersectionObserver(function(es){seen=es[es.length-1].isIntersecting;if(seen){trackTop=Math.round(root.getBoundingClientRect().top+scrollY);onScroll();if(!flat)run()}},{rootMargin:'120px 0px'}).observe(root);
    addEventListener('scroll',onScroll,{passive:true});
    if(FINE)root.addEventListener('pointermove',function(e){mx=(e.clientX/W-.5)*5;my=-(e.clientY/H-.5)*3.5},{passive:true});
    /* keyboard: moving into the filter, the tiles or the arrows turns the wall first */
    var tab=false;addEventListener('keydown',function(e){tab=e.key==='Tab'},true);addEventListener('pointerdown',function(){tab=false},true);
    root.addEventListener('focusin',function(){if(tab&&!flat){scrollTo({top:trackTop+range+2,behavior:'instant'});onScroll();p=tp=1;settle()}});
  }
  rail.addEventListener('scroll',function(){if(rail.scrollTop)rail.scrollTop=0;if(flat)edges()},{passive:true});
  stage.addEventListener('scroll',function(){stage.scrollTop=0;stage.scrollLeft=0});
  var rw=0,rh=0,rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){var w=innerWidth,h=innerHeight;if(w===rw&&Math.abs(h-rh)<130&&w<=760)return;rw=w;rh=h;measure();if(!STILL){onScroll();if(!flat){p=tp;if(p>=1)settle();else draw()}}},120)});
  rw=innerWidth;rh=innerHeight;
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(function(){measure();if(!STILL&&!flat)draw()});
});
