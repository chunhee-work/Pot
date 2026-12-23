/* /oeru layout A, "one job, both sides".
   film(box)   a pinned stage: the globe pulls back into a website window, one phone, a second phone, the job that is on both,
               two desktop windows, then the camera pulls back over all 201 screens. Scroll position is the only clock.
   still(box)  the same story as still pictures, for prefers-reduced-motion
   shelves(box) every screen as normal page content, laid out like the last frame: people left, Workers right */
(function(){
  var O=window.OERU_UI; if(!O||!O.ready) return;
  O.ready('a',function(box){
    var D=document,W=window,calm=W.matchMedia('(prefers-reduced-motion: reduce)'),stop=null;
    function build(){if(stop)stop();box.replaceChildren();stop=(calm.matches?still:film)(box);shelves(box)}
    function clamp(v,a,b){return v<a?a:v>b?b:v}
    function seg(u,a,b){return clamp((u-a)/(b-a),0,1)}
    function mix(a,b,t){return a+(b-a)*t}
    function sm(t){return t*t*(3-2*t)}
    function out(t){return 1-Math.pow(1-t,3)}
    function isTall(){return W.innerWidth<760||W.innerWidth<W.innerHeight*1.15}
    function g(){var a=[];for(var n=0;n<arguments.length;n++)a=a.concat(O.group(arguments[n]).items);return a}

    var HEAD='I designed oeru, <b>both sides of it.</b>',MATCH='Home cleaning, RM&nbsp;120. <br><b>On both sides.</b>';

    /* ------------------------------------------------------------------ film */
    function film(box){
      var END=7.5, /* pinned length in window heights */
        tall=isTall(),
        /* the website: wide in a browser, or its phone version in a phone */
        SITE=tall?['sm-home1','sm-home2','sm-home3','sm-home4','sm-home5','sm-home6']:['s-home1','s-home2','s-home3','s-home4','s-home5','s-home6','s-home7','s-home8','s-home9'],
        AIM=tall?[[.62,.67],[.52,.55],[.5,.6],[.45,.44],[.5,.5],[.5,.66]]:[[.547,.79],[.44,.42],[.42,.5],[.39,.49],[.29,.48],[.38,.63],[.5,.55],[.5,.5],[.5,.683]], /* where each picture is flown into */
        AR=tall?390/844:1.6,STEP=tall?.235:.16,
        ASK=['um-q','um-reveal','um-linked','um-conn','um-home','um-t-plan'],ASKT=[0,2.70,2.92,3.14,3.36,3.58],
        DO=['km-wjoin','km-wjobs','km-wrec','km-wearn'],DOT=[0,4.24,5.44,5.70],
        PW=413.4,PH=867.4,BZ=11.7, /* phone body around a 390x844 screen */
        JOBL=[.05,.0966,.945,.2457],JOBR=[.043,.405,.957,.628]; /* the job on um-t-plan and on km-wjobs, as parts of the screen */

      var root=O.el('div','oa-film'),stage=O.el('div','oa-stage'),probe=O.el('div','oa-svh'),glow=O.el('div','oa-glow'),foot=O.el('div','oa-foot'),beam=O.el('div','oa-beam');
      var h2=O.el('h2','',HEAD);h2.id='h-ou';
      /* pictures wait their turn: the globe first, the rest once it is in */
      var queue=[];
      function pic(id,cls,now){var i=O.item(id),w=O.el('div',cls),m=O.img(i,true,true);m.dataset.id=id;m.draggable=false;if(!now){m.removeAttribute('src');queue.push([m,O.src(i,true)])}w.appendChild(m);w.im=m;return w}

      var web=O.el('div','oa-web'),bar=O.el('div','oa-bar','<i></i><i></i><i></i>'),view=O.el('div','oa-view');
      var pics=SITE.map(function(id,n){var p=pic(id,'oa-pic',!n);view.appendChild(p);return p});
      if(!tall)web.appendChild(bar);web.appendChild(view);

      function device(ids,win,hole){
        var d=O.el('div','oa-dev'),w=O.el('div','oa-win'),m=O.el('div','oa-slit'),p=O.el('div','oa-phone'),gl=O.el('div','oa-glass'),s=O.el('div','oa-spot');
        d.scr=ids.map(function(id){var e=pic(id,'oa-scr');gl.appendChild(e);return e});
        s.style.cssText='left:'+hole[0]*100+'%;top:'+hole[1]*100+'%;width:'+(hole[2]-hole[0])*100+'%;height:'+(hole[3]-hole[1])*100+'%';
        gl.appendChild(s);p.appendChild(gl);
        var i=pic(win,'oa-in');m.appendChild(i.im);w.appendChild(m);
        d.appendChild(p);d.win=w;d.slit=m;d.im=i.im;d.phone=p;d.glass=gl;d.spot=s;return d}
      var left=device(ASK,'ud-t-plan',JOBL),right=device(DO,'kd-wearn',JOBR);

      var wall=O.el('canvas','oa-wall'),cx=wall.getContext('2d');wall.setAttribute('role','img');wall.setAttribute('aria-label','All '+O.total+' oeru screens in one picture. The same screens follow below, one by one.');

      function cap(html,t){var e=O.el('p','oa-cap',html);e.t=t;return e}
      var cSite=cap('The website flies you <b>from the globe to one job.</b>'),
        cAsk=cap('One side <br><b>needs a hand.</b>'),cDo=cap('The other side <br><b>does the job.</b>'),
        cJob=cap(MATCH),cPaid=cap('And then <br><b>gets paid.</b>'),
        cDesk=cap('In your hand, <b>and on your desk.</b>'),cAll=cap('');
      var caps=[cSite,cAsk,cDo,cJob,cPaid,cDesk,cAll];

      var nav=O.el('nav','oa-ch');nav.setAttribute('aria-label','Parts of the film');
      var CH=[['Website',0,2.2,1.0],['People',2.2,3.78,2.9],['Workers',3.78,6.5,5.05],['All screens',6.5,END,END-.06]].map(function(c){
        var b=O.el('button','',c[0]+'<i></i>');b.type='button';b.bar=b.lastChild;b.addEventListener('click',function(){W.scrollTo({top:top0+c[3]*VH,behavior:'smooth'})});nav.appendChild(b);return{b:b,a:c[1],z:c[2]}});

      [probe,glow,web,left.win,right.win,wall,left,right,foot,beam,h2].concat(caps,[nav]).forEach(function(e){stage.appendChild(e)});
      root.appendChild(stage);box.appendChild(root);

      /* style writes only when the value changed */
      function set(e,k,v){var c=e._c||(e._c={});if(c[k]!==v){c[k]=v;e.style[k]=v}}
      function show(e,o){set(e,'opacity',o>.999?'1':o<.001?'0':o.toFixed(3));set(e,'visibility',o<.001?'hidden':'visible')}
      function px(n){return n.toFixed(2)+'px'}
      function box4(e,x,y,w,h){e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px'}

      /* ---------- measure once, on load and on a real resize ---------- */
      var Wd,Hf,H,VH=1,top0=0,G={},dpr=1,seenW=0,seenH=0;
      function layout(){
        Wd=stage.clientWidth;Hf=stage.clientHeight;H=probe.offsetHeight||Hf;VH=H;dpr=Math.min(W.devicePixelRatio||1,2);
        seenW=W.innerWidth;seenH=W.innerHeight;
        box.classList.toggle('is-tall',tall);
        root.style.height=Math.round(END*VH+Hf)+'px';
        top0=root.getBoundingClientRect().top+W.scrollY;
        var mx=tall?Math.max(16,Wd*.05):clamp(Wd*.05,40,112),nt=tall?98:96,ft=60,cf,k;

        /* phones */
        var rh,ry,F,gp=clamp(Wd*.028,22,54),capF;
        if(tall){capF=clamp(Wd*.082,26,54);G.capH=capF*2.08;var pt=nt+G.capH+14;rh=Math.min(H-pt-ft-8,(Wd-2*mx)*PH/PW);ry=pt+(H-pt-ft-8)/2;
          var mh=Math.min((H-pt-ft-14)/.885,(Wd-2*mx-6)*PH/PW);F=mh/rh;G.pt=pt}
        else{rh=Math.min(H-nt-ft-24,940);ry=nt+(H-nt-ft-12)/2;F=clamp((Wd-2*mx-gp)/(2*rh*PW/PH),1,1.36)}
        var rw=rh*PW/PH,Bh=Math.min(rh*Math.max(F,1),PH*2/(W.devicePixelRatio||1)),Bw=Bh*PW/PH,q=Bh/PH;
        G.Bh=Bh;G.Bw=Bw;G.rs=rh/Bh;G.rw=rw;G.rh=rh;
        G.one={x:Wd/2,y:ry,s:G.rs};

        /* website window; on a phone it is the same phone the app then opens in */
        var b0=30,ih,bw,sw,sh,hs;
        if(tall){bw=rw*390/PW;sw=Math.max(Wd,Hf*AR)*1.1;sh=sw/AR;hs=Math.min(Wd*.12,H*.07);G.w0={x:Wd/2,y:sh*.48<Hf*.74?sh*.48:Math.max(Hf-sh*.46,nt+8+hs*2+sh*.07+16),s:1};G.w1={x:Wd/2,y:ry,s:bw/sw}}
        else{ih=Math.min(H-nt-b0-ft-30,Wd*.78/AR);bw=ih*AR;sw=Math.max(Wd,Hf*AR)*1.42;sh=sw/AR;G.w0={x:Wd*.6,y:Math.max(Hf-sh/2,Math.max(112,H*.165)+sh*.085),s:1};G.w1={x:Wd/2,y:nt+b0+(H-nt-b0-ft-22)/2,s:bw/sw}}
        k=sw/bw;G.sw=sw;G.sh=sh;web.style.width=sw+'px';web.style.height=sh+'px';
        G.door={x:Wd/2,y:G.w1.y+(AIM[AIM.length-1][1]-.5)*bw/AR}; /* the "Get the app" button */
        if(tall){view.style.borderRadius=bw*47/390*k+'px';view.style.boxShadow='0 0 0 '+bw*BZ/390*k+'px #0b0d10,0 0 0 '+(bw*BZ/390+1)*k+'px #3b4148'}
        else{bar.style.height=b0*k+'px';bar.style.borderRadius=12*k+'px '+12*k+'px 0 0';bar.style.gap=7*k+'px';bar.style.paddingLeft=14*k+'px';
          [].forEach.call(bar.children,function(i){i.style.width=i.style.height=9*k+'px'});view.style.borderRadius='0 0 '+12*k+'px '+12*k+'px'}
        pics.forEach(function(p,n){var lw=Math.min(n?bw*1.15:sw,(tall?780:1800)/(W.devicePixelRatio||1));p.lw=lw;p.style.width=lw+'px';p.style.height=lw/AR+'px'});
        var wm=G.w0.y+(.24-.5)*sh;
        [left,right].forEach(function(d){
          box4(d.phone,-Bw/2,-Bh/2,Bw,Bh);d.phone.style.borderRadius=58*q+'px';
          box4(d.glass,BZ*q,BZ*q,390*q,844*q);d.glass.style.borderRadius=47*q+'px';
          d.spot.style.borderRadius=18*q+'px'});
        function oy(f){return (BZ+f*844)/PH-.5} function ox(f){return (BZ+f*390)/PW-.5}
        var ms=G.rs*F,mw=Bw*ms,mH=Bh*ms,jy=H*.535;
        if(tall){
          G.l2={x:Wd/2,y:G.pt+mH/2,s:ms};G.r2={x:Wd/2,y:G.pt+mH*.262+mH/2,s:ms};G.l3=G.l2;G.r3=G.r2;
          G.rIn={x:Wd/2,y:H+mH*.6,s:ms};G.r4=G.one;G.l4=G.one;
          var by=G.l3.y+oy(JOBL[3])*mH,bz=G.r3.y+oy(JOBR[1])*mH;box4(beam,Wd/2+mw*.28-1.5,by,3,bz-by);beam.style.transformOrigin='50% 0';
        }else{
          G.l2={x:Wd/2-(rw+gp)/2,y:ry,s:G.rs};G.r2={x:Wd/2+(rw+gp)/2,y:ry,s:G.rs};G.rIn={x:Wd+rw*.8,y:ry,s:G.rs};
          G.l3={x:Wd/2-(mw+gp)/2,y:jy-oy((JOBL[1]+JOBL[3])/2)*mH,s:ms};G.r3={x:Wd/2+(mw+gp)/2,y:jy-oy((JOBR[1]+JOBR[3])/2)*mH,s:ms};
          G.l4=G.l2;G.r4=G.r2;
          var bx=G.l3.x+ox(JOBL[2])*mw,bX=G.r3.x+ox(JOBR[0])*mw;box4(beam,bx,jy-1.5,bX-bx,3);beam.style.transformOrigin='0 50%';
        }

        /* words */
        h2.style.left=mx+'px';h2.style.width=Wd-2*mx+'px';h2.style.top=(tall?(wm>nt+20?wm+12:nt+8):Math.max(112,H*.165))+'px';
        caps.forEach(function(c){c.style.cssText='';c._c={}});
        function put(c,x,y,w,f,al){box4(c,x,y,w,0);c.style.height='auto';c.style.fontSize=f+'px';c.style.textAlign=al||'left'}
        if(tall){caps.forEach(function(c){put(c,mx,nt,Wd-2*mx,capF)});}
        else{
          var line=clamp(Wd*.0225,22,40),low=H-30-line*.56;
          put(cSite,mx,low,Wd*.62,line);put(cAll,mx,low,Wd*.62,line);
          var cw=(Wd-2*rw-gp)/2-34-mx*.5;cf=clamp(cw/7.3,20,64);G.cw=cw;
          put(cAsk,0,ry-cf*1.02,cw,cf,'right');put(cDo,0,ry-cf*1.02,cw,cf);put(cPaid,0,ry-cf*1.02,cw,cf);
          var je=G.l3.x+mw/2,jf=Math.min(clamp(Wd*.044,30,86),(je-mx*.6)/10.9);put(cJob,0,G.l3.y-mH/2-jf*2.05-Math.min(44,H*.045),je,jf,'right');
          put(cDesk,mx,nt+18,Wd-2*mx,clamp(Wd*.044,38,86));
        }
        cAll.innerHTML='All '+O.total+' screens. <b>'+(tall?'People on top, Workers below.':'People left, Workers right.')+'</b>';
        nav.style.left=tall?mx+'px':'auto';nav.style.right=mx+'px';nav.style.top=H-ft+8+'px';
        foot.style.height=(Hf-H)+72+'px';

        /* the wall, then the two windows that have to land on it */
        var wt=tall?G.pt:nt+6,wh=H-ft-(tall?6:14)-wt;
        plan(mx,wt,Wd-2*mx,wh);
        var wmid=tall?(G.pt+H-ft)/2:(nt+18+clamp(Wd*.044,38,86)*1.2+H-ft)/2,room=tall?H-G.pt-ft-10:H-2*(H-wmid)+0;
        if(!tall)room=2*Math.min(H-ft-wmid,wmid-(nt+18+clamp(Wd*.044,38,86)*1.35));
        var Z=tall?Math.min((Wd-2*mx)/(1.6*L.h),room/(2*L.h+L.seam)):Math.min((Wd-2*mx)/(3.2*L.h+L.seam),room/L.h);
        L.Z=Z;L.sx=Wd/2;L.sy=wmid;
        var wH=L.h*Z,hs=L.seam*Z/2,wW=wH*1.6,dh=wH*(tall?.7:.68),dw=dh*PW/PH;G.wH=wH;G.wW=wW;
        G.lE=tall?{x:Wd/2,y:wmid-hs-wH/2}:{x:Wd/2-hs,y:wmid};G.rE=tall?{x:Wd/2,y:wmid+hs+wH/2}:{x:Wd/2+hs,y:wmid};
        /* where each phone rests in front of its window: the outer lower corners */
        G.lD=tall?{x:Wd/2+wW/2-dw/2-10,y:G.lE.y+wH/2-dh/2+12,s:dh/Bh}:{x:G.lE.x-wW+dw/2-mx*.52,y:wmid+wH/2-dh/2+wH*.09,s:dh/Bh};
        G.rD=tall?{x:G.lD.x,y:G.rE.y+wH/2-dh/2+12,s:dh/Bh}:{x:G.rE.x+wW-dw/2+mx*.52,y:G.lD.y,s:dh/Bh};
        /* drawn at the larger of its two sizes, so it is only ever scaled down */
        G.wB=Math.max(wH,rh);[left,right].forEach(function(d){box4(d.win,0,0,G.wB*1.6,G.wB);d.slit.style.borderRadius=d.im.style.borderRadius=L.rw/L.h*G.wB+'px'});
        tiles.forEach(function(t){if(t.i.id==='um-t-plan')G.lT=t;if(t.i.id==='km-wearn')G.rT=t});
        wall.width=Math.round(Wd*dpr);wall.height=Math.round(Hf*dpr);
        sprites();dirty=true;
      }

      /* ---------- the wall: every screen, one ordered picture ---------- */
      var L={},tiles=[],atlas=null,ax,started=false;
      function ratio(i){var k=O.kind(i);return k==='phone'?390/844:k==='wide'?1.6:clamp(i.w/i.h,1.3,2.3)}
      function len(a){return a.reduce(function(n,i){return n+ratio(i)},0)}
      function split(items,n){var t=len(items)/n,c=0,r=[];for(var a=0;a<n;a++)r.push([]);items.forEach(function(i){var w=ratio(i);r[Math.min(n-1,Math.floor((c+w/2)/t))].push(i);c+=w});return r}
      function plan(x0,y0,RW,RH){
        var site=g('site'),ask=g('iphone','start','app','mac'),work=g('iphone-workers','workers','mac-workers'),cards=g('claude'),A=O.item('ud-t-plan'),B=O.item('kd-wearn');
        if(tall){ask=g('start','iphone','mac','app');work=g('workers','iphone-workers','mac-workers')}
        var gap=tall?2:4,bg=gap*2.5,best=null,a,b,b2,c,N,h,s,v;
        var ls=len(site),la=len(ask),lw=len(work),lc=len(cards);
        function off(l,n,w){var row=l/n*h+gap*l/n;return Math.abs(Math.log(w/row))}
        for(a=1;a<8;a++)for(b=2;b<18;b++)for(c=1;c<6;c++)for(b2=tall?2:0;b2<(tall?16:1);b2++){
          N=a+b+c+b2;h=(RH-gap*(N-(tall?4:3))-bg*(tall?3:2))/N;if(h<8)continue;
          s=off(ls,a,RW)+off(lc,c,RW)*.7+(tall?off(la,b,RW)+off(lw,b2,RW):2*off(la+lw,b,RW-bg));
          if(!best||s<best.s)best={s:s,a:a,b:b,c:c,b2:b2,h:h}}
        h=best.h;tiles=[];L={h:h,seam:bg,x:x0,y:y0,W:RW,H:RH,rw:h*.055,rp:h*.075};
        function row(items,x,y,w){ /* stretch a row to fill exactly; the picture is trimmed, never squeezed */
          var free=w-gap*(items.length-1),k=free/len(items);items.forEach(function(i){var iw=ratio(i)*k;tiles.push({i:i,x:x,y:y,w:iw,h:h});x+=iw+gap})}
        function fixed(i,x,y){tiles.push({i:i,x:x,y:y,w:h*1.6,h:h,anchor:1})}
        function without(r,i){return r.filter(function(z){return z!==i})}
        var y=0,Lw=(RW-bg)*la/(la+lw),aw=h*1.6;
        split(site,best.a).forEach(function(r){row(r,0,y,RW);y+=h+gap});y+=bg-gap;
        if(!tall){
          var lr=split(ask,best.b),rr=split(work,best.b),at=0,r;
          lr.forEach(function(q,n){if(q.indexOf(A)>=0)at=n});
          /* the Workers window sits right across the seam from the people window */
          if(rr[at].indexOf(B)<0){var wide=rr[at].filter(function(i){return O.kind(i)==='wide'})[0];
            rr.forEach(function(q,n){var z=q.indexOf(B);if(z>=0){if(wide)q[z]=wide;else q.splice(z,1)}});
            if(wide)rr[at][rr[at].indexOf(wide)]=B;else rr[at].push(B)}
          for(r=0;r<best.b;r++){
            if(r===at){row(without(lr[r],A),0,y,Lw-aw-gap);fixed(A,Lw-aw,y);fixed(B,Lw+bg,y);row(without(rr[r],B),Lw+bg+aw+gap,y,RW-Lw-bg-aw-gap);L.cx=Lw+bg/2;L.cy=y+h/2}
            else{row(lr[r],0,y,Lw);row(rr[r],Lw+bg,y,RW-Lw-bg)}
            y+=h+gap}
          y+=bg-gap;
        }else{
          var mid=function(items,i){var o=without(items,i),t=len(o)/2,c=0,l=[],r=[];o.forEach(function(z){(c+ratio(z)/2<t?l:r).push(z);c+=ratio(z)});var sx=(RW-aw)/2;row(l,0,y,sx-gap);fixed(i,sx,y);row(r,sx+aw+gap,y,sx-gap)};
          var ar=split(ask,best.b),wr=split(work,best.b2),swap=function(rows,n,i){if(rows[n].indexOf(i)>=0)return;var w=rows[n].filter(function(z){return O.kind(z)==='wide'})[0];rows.forEach(function(q){var z=q.indexOf(i);if(z>=0)q[z]=w});rows[n][rows[n].indexOf(w)]=i};
          swap(ar,ar.length-1,A);swap(wr,0,B);
          ar.forEach(function(q,n){if(n===ar.length-1)mid(q,A);else row(q,0,y,RW);y+=h+gap});
          L.cx=RW/2;L.cy=y-gap+bg/2;y+=bg-gap;
          wr.forEach(function(q,n){if(!n)mid(q,B);else row(q,0,y,RW);y+=h+gap});y+=bg-gap;
        }
        split(cards,best.c).forEach(function(r){row(r,0,y,RW);y+=h+gap});
        L.far=0;tiles.forEach(function(t){var dx=Math.max(0,Math.abs(t.x+t.w/2-L.cx)-t.w/2),dy=Math.max(0,Math.abs(t.y+t.h/2-L.cy)-t.h/2);t.d=t.anchor?-1:Math.sqrt(dx*dx+dy*dy);L.far=Math.max(L.far,t.d)});
      }
      function round(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
      function crop(m,i,w,h){var sw=m.naturalWidth||m.width,sh=m.naturalHeight||m.height,t=w/h,r=sw/sh;return r>t?[O.kind(i)==='card'?0:(sw-sh*t)/2,0,sh*t,sh]:[0,0,sw,sw/t]}
      function cam(t){var Z=Math.exp(Math.log(L.Z)*(1-t)),k=L.Z>1.001?(L.Z-Z)/(L.Z-1):t;return{Z:Z,x:mix(L.sx-L.cx*L.Z,L.x,k),y:mix(L.sy-L.cy*L.Z,L.y,k)}}
      /* small copies are cut to size once and kept on one sheet; the ones seen close up keep their picture */
      var LOD=2.2;
      function sprites(){
        var s=Math.min(L.h*LOD*dpr,240)/L.h,AW=4096,x=0,y=0,ch=Math.ceil(L.h*s)+2,keep={};
        tiles.forEach(function(t){var w=Math.ceil(t.w*s)+2;if(x+w>AW){x=0;y+=ch}t.ax=x+1;t.ay=y+1;t.aw=w-2;t.ah=ch-2;x+=w});
        atlas=D.createElement('canvas');atlas.width=AW;atlas.height=y+ch;ax=atlas.getContext('2d');
        var c=cam(1-Math.log(LOD)/Math.log(Math.max(L.Z,LOD+.01)));
        tiles.forEach(function(t){t.near=t.x*c.Z+c.x<Wd&&(t.x+t.w)*c.Z+c.x>0&&t.y*c.Z+c.y<Hf&&(t.y+t.h)*c.Z+c.y>0;if(t.i._m)stamp(t)});
      }
      function stamp(t){var m=t.i._m,c=crop(m,t.i,t.aw,t.ah),r=(O.kind(t.i)==='phone'?L.rp:L.rw)*t.ah/L.h;ax.save();round(ax,t.ax,t.ay,t.aw,t.ah,r);ax.clip();ax.imageSmoothingQuality='high';if(O.kind(t.i)==='card'){ax.fillStyle='#262624';ax.fillRect(t.ax,t.ay,t.aw,t.ah)}ax.drawImage(m,c[0],c[1],c[2],c[3],t.ax,t.ay,t.aw,t.ah);ax.restore();t.on=1;t.born=0}
      function loadWall(){
        if(started)return;started=true;
        var order=tiles.slice().sort(function(a,b){return a.d-b.d}),n=0;
        function next(){if(dead||n>=order.length)return;var t0=order[n++],i=t0.i,m=new Image();m.decoding='async';
          m.onload=function(){/* decoded copies are kept only for the few seen close up */
            (t0.near&&W.createImageBitmap?W.createImageBitmap(m):m.decode?m.decode().then(function(){return m}):Promise.resolve(m)).catch(function(){return m}).then(function(bm){if(dead)return;i._m=bm;tiles.forEach(function(t){if(t.i===i)stamp(t)});dirty=true;wake();next()})};m.onerror=next;m.src=O.src(i)}
        for(var a=0;a<8;a++)next();
      }
      function paint(t){
        var c=cam(t),Z=c.Z*dpr,X=c.x*dpr,Y=c.y*dpr,R=mix(0,L.far*1.25,sm(seg(t,0,.8))),soft=L.far*.22,CW=wall.width,CH2=wall.height;
        cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,CW,CH2);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
        for(var n=0;n<tiles.length;n++){var q=tiles[n],x=q.x*Z+X,y=q.y*Z+Y,w=q.w*Z,h=q.h*Z;if(x>CW||y>CH2||x+w<0||y+h<0)continue;
          var a=q.anchor?1:clamp((R-q.d)/soft,0,1);if(a<=0)continue;cx.globalAlpha=a;
          var big=q.anchor&&c.Z>1.6?(q.i.id==='ud-t-plan'?left.im:right.im):(q.near&&c.Z>LOD*.9?q.i._m:null);
          if(big&&!(big.naturalWidth||big.width))big=null;
          var r=(O.kind(q.i)==='phone'?L.rp:L.rw)*Z;
          if(big){var s=crop(big,q.i,w,h);cx.save();round(cx,x,y,w,h,r);cx.clip();cx.drawImage(big,s[0],s[1],s[2],s[3],x,y,w,h);cx.restore()}
          else if(q.on)cx.drawImage(atlas,q.ax,q.ay,q.aw,q.ah,x,y,w,h);
          else{cx.fillStyle='#14263a';round(cx,x,y,w,h,r);cx.fill()}}
        cx.globalAlpha=1;
      }

      /* ---------- one frame ---------- */
      var wallT=-1,now=0;
      function mixP(a,b,t){return{x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),s:mix(a.s,b.s,t)}}
      function words(c,u,a,b,z,e,dx){var i=out(seg(u,a,b)),o=seg(u,z,e),op=i*(1-o);show(c,op);if(op>0)set(c,'transform','translate3d('+px(dx||0)+','+px((1-i)*22-o*18)+',0)')}
      function screens(d,T,u){for(var n=0;n<T.length;n++){var inn=n?sm(seg(u,T[n],T[n]+.14)):1,gone=n+1<T.length?sm(seg(u,T[n+1],T[n+1]+.14)):0,on=inn>0&&gone<1;
        set(d.scr[n],'visibility',on?'inherit':'hidden');if(on)set(d.scr[n],'transform','translate3d('+((1-inn)*103-gone*28).toFixed(2)+'%,0,0)')}}
      function place(d,p,ry,op){set(d,'transform','translate3d('+px(p.x)+','+px(p.y)+',0) scale('+p.s.toFixed(5)+')'+(ry?' perspective(1800px) rotateY('+ry.toFixed(2)+'deg)':''));show(d,op)}
      /* a window that opens sideways: the frame moves one way, the picture the other, so nothing is stretched */
      function slide(d,x,y,w,h,on){
        set(d.win,'visibility',on?'visible':'hidden');if(!on)return;var k=h/G.wB,cut=G.wB*1.6-w/k;
        set(d.win,'transform','translate3d('+px(x)+','+px(y-h/2)+',0) scale('+k.toFixed(5)+')');
        set(d.slit,'transform','translate3d('+px(-cut)+',0,0)');set(d.im,'transform','translate3d('+px(cut)+',0,0)')}
      function render(u){
        now=u;var n,t;
        /* 1 and 2: the globe pulls back into a window, the journey plays inside it */
        var away=seg(u,2.24,2.7),inP=seg(u,2.24,2.7),wo=tall?(inP<1?1:0):1-seg(away,.25,.9);
        if(wo>0){
          t=sm(seg(u,.1,.94));var s=Math.exp(mix(0,Math.log(G.w1.s),t)),k=(1-s)/(1-G.w1.s),x=mix(G.w0.x,G.w1.x,k),y=mix(G.w0.y,G.w1.y,k);
          if(!tall){y-=H*.05*sm(away);s*=1-.2*sm(away)}
          set(web,'transform','translate3d('+px(x-G.sw*s/2)+','+px(y-G.sh*s/2)+',0) scale('+s.toFixed(5)+')');
          for(n=0;n<pics.length;n++){var a=.94+(n-1)*STEP,inn=n?seg(u,a,a+.055):1,lv=n===pics.length-1?0:seg(u,n?a+STEP-.04:.84,n?a+STEP+.06:1.0),on=inn>0&&(n===pics.length-1||u<a+STEP+.055);
            set(pics[n],'visibility',on?'inherit':'hidden');if(!on)continue;
            set(pics[n],'opacity',inn.toFixed(3));
            var z=n?1+.012*seg(u,a,a+STEP)+.12*lv*lv:1+1.5*lv*lv,f=AIM[n];
            set(pics[n],'transform','translate3d('+px(f[0]*G.sw*(1-z))+','+px(f[1]*G.sh*(1-z))+',0) scale('+(z*G.sw/pics[n].lw).toFixed(5)+')')}
        }
        show(web,wo);
        /* 3 and 4: the phones */
        var pair=sm(seg(u,3.80,4.20)),go=sm(seg(u,4.44,4.86)),back=sm(seg(u,5.16,5.48)),te=seg(u,5.98,6.42),e=sm(te),wt=seg(u,6.62,7.28);
        var io=tall?sm(inP):out(inP),p=mixP(G.one,G.l2,pair),q=mixP(G.rIn,G.r2,out(seg(u,3.80,4.22)));
        if(inP<1)p={x:G.one.x,y:mix(G.door.y,G.one.y,io),s:G.rs*mix(tall?.1:.12,1,io)};
        p=mixP(mixP(p,G.l3,go),G.l4,back);q=mixP(mixP(q,G.r3,go),G.r4,back);
        var hid=tall&&back>=1&&te<=0; /* on a phone the Workers phone covers the first one */
        if(te>0){
          /* phone to desktop: the window opens out from behind the phone, the phone steps to its corner */
          var h0=G.rh*.94,w0=G.rw*.94,eh=mix(h0,G.wH,e),ew=mix(w0,G.wW,tall?sm(seg(te,.4,1)):e);
          if(tall){slide(left,Wd/2-ew/2,mix(p.y,G.lE.y,e),ew,eh,wt<=0);slide(right,Wd/2-ew/2,mix(q.y,G.rE.y,e),ew,eh,wt<=0)}
          else{slide(left,mix(G.l2.x+w0/2,G.lE.x,e)-ew,mix(p.y,G.lE.y,e),ew,eh,wt<=0);slide(right,mix(G.r2.x-w0/2,G.rE.x,e),mix(q.y,G.rE.y,e),ew,eh,wt<=0)}
          p=mixP(p,G.lD,e);q=mixP(q,G.rD,e)}
        else{slide(left,0,0,0,0,0);slide(right,0,0,0,0,0)}
        var land=1;
        if(wt>0){ /* the phones ride back with the camera and land on their own places in the wall */
          var fc=cam(sm(wt)),fly=sm(seg(wt,.12,.86));land=1-seg(wt,.86,.96);
          var ride=function(D2,T){var wx=mix((D2.x-(L.sx-L.cx*L.Z))/L.Z,T.x+T.w/2,fly),wy=mix((D2.y-(L.sy-L.cy*L.Z))/L.Z,T.y+T.h/2,fly),ws=mix(D2.s/L.Z,T.h*1.04/G.Bh,fly);return{x:wx*fc.Z+fc.x,y:wy*fc.Z+fc.y,s:ws*fc.Z}};
          p=ride(G.lD,G.lT);q=ride(G.rD,G.rT)}
        place(left,p,tall?0:(1-io)*26,inP>0&&!hid?seg(inP,0,.07)*land:0);place(right,q,tall?0:-(1-out(seg(u,3.80,4.22)))*28,u>3.8?land:0);
        if(inP>0&&land>0){screens(left,ASKT,u);screens(right,DOT,u)}
        var sp=seg(u,4.62,4.86)*(1-seg(u,5.14,5.32)),bm=seg(u,4.76,4.94);
        set(left.spot,'opacity',sp.toFixed(3));set(right.spot,'opacity',(sp*seg(u,4.84,4.96)).toFixed(3));
        set(right.spot,'visibility',sp?'inherit':'hidden');set(left.spot,'visibility',sp?'inherit':'hidden');
        set(beam,'transform',tall?'scaleY('+sm(bm).toFixed(4)+')':'scaleX('+sm(bm).toFixed(4)+')');show(beam,bm*(1-seg(u,5.12,5.22)));
        show(glow,.95*seg(u,2.2,2.7)*(1-seg(u,6.6,7)));
        /* 5: the wall */
        if(wt>0){set(wall,'visibility','visible');var ww=sm(wt);if(ww!==wallT||dirty){paint(ww);wallT=ww}}
        else{set(wall,'visibility','hidden');wallT=-1}
        var open=wt>=1;if(wall._o!==open){wall._o=open;wall.classList.toggle('is-open',open)}
        /* words */
        var ho=seg(u,.12,.44);show(h2,1-ho);h2.style.visibility='visible';set(h2,'transform','translate3d(0,'+px(-ho*H*.09)+',0)');
        words(cSite,u,.78,1,2.14,2.28);
        if(tall){words(cAsk,u,2.5,2.72,3.74,3.86);words(cDo,u,3.94,4.12,4.5,4.6);words(cJob,u,4.66,4.84,5.1,5.2);words(cPaid,u,5.34,5.5,5.92,6.04);words(cDesk,u,6.2,6.4,6.58,6.68)}
        else{var lx=p.x-G.rw/2-34-G.cw,rx=q.x+G.rw/2+34;
          words(cAsk,u,2.5,2.72,4.4,4.52,lx);words(cDo,u,4.0,4.2,4.4,4.52,rx);words(cJob,u,4.72,4.92,5.08,5.2);words(cPaid,u,5.48,5.66,5.94,6.04,rx);words(cDesk,u,6.24,6.42,6.6,6.7)}
        words(cAll,u,7.12,7.28,9,10);
        show(foot,Math.max(tall?seg(u,3.82,3.95)*(1-seg(u,5.4,5.5)):0,seg(u,6.62,6.72)));
        show(nav,seg(u,.5,.75)*(tall?1:1-seg(u,4.42,4.56)*(1-seg(u,5.3,5.44))));nav.style.visibility='visible';set(nav,'pointerEvents',u<.4?'none':'auto');
        for(n=0;n<CH.length;n++){var c=CH[n],cur=u>=c.a&&(u<c.z||n===CH.length-1);set(c.b.bar,'transform','scaleX('+seg(u,c.a,c.z).toFixed(4)+')');if(c.on!==cur){c.on=cur;if(cur)c.b.setAttribute('aria-current','true');else c.b.removeAttribute('aria-current')}}
        if(u>1.2)loadWall();
      }

      /* ---------- one loop, only while something moves and the film is near ---------- */
      var raf=0,last=0,pos=0,u=0,near=true,dirty=true,idle=0,dead=false;
      function wake(){if(!raf&&near&&!dead)raf=requestAnimationFrame(tick)}
      function tick(ts){raf=0;var to=clamp((pos-top0)/VH,0,END),d=to-u,dt=Math.min(50,ts-last||16);last=ts;
        u=Math.abs(d)<.0008?to:u+d*(1-Math.exp(-dt/(tall?55:85)));
        render(u);dirty=false;if(u!==to)wake();else{clearTimeout(idle);idle=setTimeout(function(){stage.classList.remove('is-live')},180)}}
      function onScroll(){pos=W.scrollY;if(near&&pos<top0+(END+1)*VH){clearTimeout(idle);if(!stage._l||!stage.classList.contains('is-live')){stage._l=1;stage.classList.add('is-live')}wake()}}
      var rz=0;
      function relay(){if(isTall()!==tall)return build();pos=W.scrollY;layout();u=clamp((pos-top0)/VH,0,END);render(u);dirty=false}
      function onResize(){if(W.innerWidth===seenW&&Math.abs(W.innerHeight-seenH)<130)return;clearTimeout(rz);rz=setTimeout(function(){if(!dead)relay()},120)}
      var eye=new IntersectionObserver(function(es){near=es[0].isIntersecting;if(near)onScroll()},{rootMargin:'30% 0px'});

      stage.addEventListener('click',function(ev){
        var id=ev.target.dataset&&ev.target.dataset.id;
        if(id===SITE[0]&&u<.6)return CH[0].b.click(); /* the globe says "start the journey": it does */
        if(id)return O.open(O.item(id),O.item(id).g.items);
        if(ev.target===wall&&wall._o){var r=stage.getBoundingClientRect(),x=ev.clientX-r.left-L.x,y=ev.clientY-r.top-L.y;
          var hit=null,near=9;tiles.forEach(function(t){var q=Math.max(t.x-x,x-t.x-t.w,t.y-y,y-t.y-t.h,0);if(q<near){near=q;hit=t}});if(hit)O.open(hit.i,hit.i.g.items)}});

      relay();eye.observe(root);
      W.addEventListener('scroll',onScroll,{passive:true});W.addEventListener('resize',onResize);
      if(D.readyState!=='complete')W.addEventListener('load',function(){if(!dead)relay()},{once:true});
      var first=pics[0].im,fed=false;
      function feed(){if(fed||dead)return;fed=true;var n=0;function more(){if(n>=queue.length||dead)return;var q=queue[n++];q[0].onload=q[0].onerror=more;q[0].src=q[1]}more();more();more()}
      if(first.complete)feed();else{first.addEventListener('load',feed);first.addEventListener('error',feed)}
      return function(){dead=true;if(raf)cancelAnimationFrame(raf);clearTimeout(idle);clearTimeout(rz);eye.disconnect();W.removeEventListener('scroll',onScroll);W.removeEventListener('resize',onResize);box.classList.remove('is-tall')};
    }

    /* ------------------------------------------------------------------ no motion */
    function still(box){
      var t=isTall(),a=O.el('div','oa-still'+(t?' is-tall':'')),h=O.el('h2','',HEAD),b=O.el('div','oa-two','<p>'+MATCH+'</p>');h.id='h-ou';
      a.appendChild(O.img(O.item(t?'sm-home1':'s-home1'),true,true));a.appendChild(h);
      ['um-t-plan','km-wjobs'].forEach(function(id){b.appendChild(O.shot(O.item(id),{big:true}))});
      box.appendChild(a);box.appendChild(b);return null;
    }

    /* ------------------------------------------------------------------ every screen */
    function shelves(box){
      var all=O.el('div','oa-all'),ARROW='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="';
      function shelf(title,items,cls,cells,noun){
        var s=O.el('section','oa-set '+cls),hd=O.el('div','oa-head','<h3>'+title+' <span>'+items.length+' '+(noun||'screens')+'</span></h3>'),nv=O.el('div','oa-nav','<button type="button" data-d="-1">'+ARROW+'m15 5-7 7 7 7"/></svg></button><button type="button" data-d="1">'+ARROW+'m9 5 7 7-7 7"/></svg></button>'),rail=O.el('div','oa-rail at-start'),row=O.el('ul','oa-row');
        var plain=title.replace(/<[^>]+>/g,''),bs=nv.children;bs[0].setAttribute('aria-label',plain+', earlier screens');bs[1].setAttribute('aria-label',plain+', more screens');
        s.setAttribute('aria-label',plain);
        cells.forEach(function(c){var li=O.el('li');c.forEach(function(i){li.appendChild(O.shot(i,{list:items}))});row.appendChild(li)});
        hd.appendChild(nv);rail.appendChild(row);s.appendChild(hd);s.appendChild(rail);all.appendChild(s);
        function ends(){var a=row.scrollLeft<=4,z=row.scrollLeft+row.clientWidth>=row.scrollWidth-4;rail.classList.toggle('at-start',a);rail.classList.toggle('at-end',z);bs[0].setAttribute('aria-disabled',a);bs[1].setAttribute('aria-disabled',z)}
        nv.addEventListener('click',function(e){var b=e.target.closest('button');if(b)row.scrollBy({left:b.dataset.d*row.clientWidth*.86,behavior:calm.matches?'auto':'smooth'})});
        row.addEventListener('scroll',ends,{passive:true});new ResizeObserver(ends).observe(row);
      }
      function ones(a){return a.map(function(i){return [i]})}
      function twos(a){var r=[];for(var n=0;n<a.length;n+=2)r.push([a[n],a[n+1]]);return r}
      /* cards inside Claude have their own heights: stack them into even columns */
      function piles(a){var P=[],top=.98;a.slice().sort(function(x,y){return y.h/y.w-x.h/x.w}).forEach(function(i){var r=i.h/i.w+.045,p=P.filter(function(c){return c.r+r<=top})[0];if(!p)P.push(p={r:0,a:[]});p.a.push(i);p.r+=r});return P.map(function(p){return p.a})}
      var site=g('site'),ask=g('start','app'),work=g('workers'),ip=g('iphone'),iw=g('iphone-workers'),mc=g('mac'),mw=g('mac-workers'),cl=g('claude');
      shelf('The <b>website</b>',site,'is-full is-site',ones(site));
      shelf('People, <b>in the app</b>',ask,'is-live-pair',twos(ask));
      shelf('Workers, <b>in the app</b>',work,'is-live-pair',twos(work));
      shelf('People, <b>on iPhone</b>',ip,'',ones(ip));
      shelf('Workers, <b>on iPhone</b>',iw,'',ones(iw));
      shelf('People, <b>on Mac</b>',mc,'is-mac',ones(mc));
      shelf('Workers, <b>on Mac</b>',mw,'is-mac',ones(mw));
      var pc=piles(cl),flat=[].concat.apply([],pc);shelf('Cards <b>inside Claude</b>',flat,'is-full is-cards',pc,'cards');
      box.appendChild(all);
    }

    build();
    if(calm.addEventListener)calm.addEventListener('change',build);
  });
})();
