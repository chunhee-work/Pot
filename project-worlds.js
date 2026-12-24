/* The worlds behind the project cards (Chun Hee 2026-12-23: "keep the switching as it is, but the empty black behind it becomes something
   huge, in each project's own colours and style, so detailed that people stay to look" + "a huge interaction while switching").
   Each project has a painted world in two states, pixel for pixel the same place: Land of Hope by day / by moonlight, The Chill Gallery's
   vault with the game's own cards and packs, locked / unlocked, oeru's white studio with a glass Kuala Lumpur / the same in sapphire, Autopilotclaim's cars as
   white wireframes / as finished cars. A depth map per world lets the
   camera move inside it. The pointer (or a finger, or, left alone, a slow light) paints the second state; a click or tap sends a wave
   through the depth that turns the whole world over.
   Looks: d the worlds modelled and lit live by code, no pictures at all (default since 2026-12-23, code-worlds/). The painted worlds below are
   what a visitor gets who has no WebGL2, no real graphics card, a data saver on, or a machine that could not keep up (?wd=d skips those checks).
   ?wd=a liquid light, b thousands of tiles that turn over, c a glass lens and a portal; 0 = the plain black of before;
   Used by project-crt.js, which owns the canvas: window.__worlds(gl) -> { draw(o), want(i), near(ms) }. */
(function () {
  if (window.__worlds) return;
  var A = {"loh":{"map":"assets/worlds/loh-map-90becb459f.webp","a":"assets/worlds/loh-a-76f2ad96be.webp","am":"assets/worlds/loh-a-m-164179b0ef.webp","b":"assets/worlds/loh-b-64fbf590bf.webp","bm":"assets/worlds/loh-b-m-49033c4cf0.webp"},"tcg":{"map":"assets/worlds/tcg-map-d50429748e.webp","a":"assets/worlds/tcg-a-0b099bd8e8.webp","b":"assets/worlds/tcg-b-8e08210a87.webp","am":"assets/worlds/tcg-a-m-62e5489c4a.webp","bm":"assets/worlds/tcg-b-m-09ced3fe1f.webp","mapm":"assets/worlds/tcg-mapm-8b34068624.webp"},"oeru":{"map":"assets/worlds/oeru-map-79824fbff7.webp","a":"assets/worlds/oeru-a-f25567b04c.webp","am":"assets/worlds/oeru-a-m-0ddee8c9f8.webp","b":"assets/worlds/oeru-b-9b0b595d65.webp","bm":"assets/worlds/oeru-b-m-0e93f7ed0f.webp"},"apc":{"map":"assets/worlds/apc-map-d286b6079e.webp","a":"assets/worlds/apc-a-75b2840858.webp","am":"assets/worlds/apc-a-m-3edfc718f6.webp","b":"assets/worlds/apc-b-25a36fc75d.webp","bm":"assets/worlds/apc-b-m-0ba742c63d.webp"}};
  var ORDER = ['loh', 'tcg', 'oeru', 'apc'];
  var ACC = [[1, .77, .36], [.32, 1, .9], [.36, .68, 1], [.75, .91, 1]], BACK = [[.09, .07, .05], [.03, .07, .08], [.95, .96, .98], [.05, .055, .06]], CALM = [[1, 1, 1], [1, 1, 1], [.8, .95, 1.12], [1, 1, 1]];
  var MODE = (/[?&]wd=([abc0])/.exec(location.search) || [0, 'a'])[1], ASK = /[?&]wd=d/.test(location.search), CODE = ASK || !/[?&]wd=[abc0]/.test(location.search), code = 0, left = -1;
  function box(tab) { return tab ? sessionStorage : localStorage; }
  function keep(k, v, tab) { try { if (v) box(tab).setItem(k, v); else box(tab).removeItem(k); } catch (e) {} }
  function kept(k, tab) { try { return +box(tab).getItem(k) || 0; } catch (e) { return 0; } }
  function lately(k) { var t = Date.now() - kept(k); return t >= 0 && t < 12096e5; }   /* noted within the last two weeks (a note from the future, by a clock that was wrong, does not count) */
  function notes(tab) { keep('wd-note', 1, tab); var ok = kept('wd-note', tab) === 1; keep('wd-note', 0, tab); return ok; }
  /* a phone that runs out of memory closes the page while the worlds are being made and opens it again (or the app around it does, as a new page). While they are
     being tried the tab keeps a mark of its own (wd-try) and writes down the time every second (wd-live, seen by all tabs): the mark still there, or a time that
     stopped a while ago, means the page went down. A second window is no crash: it has no mark and the time is fresh. That visit gets the painted worlds, the next
     one tries once more, and after a second time (wd-died) it stays with them. */
  var trying = 0;
  function mark(on) { if (!trying) return; keep('wd-try', on ? 1 : 0, 1); keep('wd-live', on ? Date.now() : 0); }
  setInterval(function () { if (!document.hidden) mark(true); }, 1000);
  document.addEventListener('visibilitychange', function () { mark(!document.hidden); }); addEventListener('pagehide', function () { mark(false); }); addEventListener('pageshow', function () { mark(!document.hidden); });
  function able() { /* can this machine draw them? asked once, before anything is fetched */
    if (lately('wd-slow') || !notes() || !notes(1)) return false;   /* a browser that keeps no notes would not know about a crash and repeat it for ever */
    var live = kept('wd-live'), gone = Date.now() - live;
    if (kept('wd-try', 1) || live && gone > 3000 && gone < 864e5) { keep('wd-try', 0, 1); keep('wd-live', 0); if (kept('wd-died')) { keep('wd-died', 0); keep('wd-slow', Date.now()); } else keep('wd-died', 1); return false; }
    if (navigator.connection && navigator.connection.saveData) return false;
    try { var g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; var x = g.getExtension('WEBGL_debug_renderer_info'), r = g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER), l = g.getExtension('WEBGL_lose_context'); if (l) l.loseContext(); if (/swiftshader|llvmpipe|software|basic render/i.test(r)) return false; } catch (e) { return false; }
    trying = 1; mark(!document.hidden); return true;
  }
  function painted() { mark(false); trying = 0; CODE = false; window.__worldsCode = false; }
  /* called by project-crt.js when the code worlds cannot go on: painted worlds for the rest of this visit. Too slow, or a world that will not build here (not once): the second time within two weeks it stays that way for two weeks */
  window.__worldsSlow = function (once) { if (ASK || !CODE) return false; painted(); if (!once) keep(lately('wd-lag') ? 'wd-slow' : 'wd-lag', Date.now()); return true; };
  /* all four built and drawn for some seconds: this machine is fine */
  function watch(w) { var n = 0, d = w.draw; w.draw = function (o) { d(o); if (trying && ++n % 60 === 0) { if (!w.look().on.every(Boolean)) n = 0; else if (n >= 240) { mark(false); trying = 0; keep('wd-died', 0); } } }; return w; }
  function get(n, ok, no) { var s = document.createElement('script'); s.async = false; s.src = 'code-worlds/' + n + '.js'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }
  /* the shape of the cars, the one big file: nothing waits for it, that world joins when it is here */
  function cars(again) { get('car', null, function () { if (again) window.__worldsSlow(true); else setTimeout(function () { cars(true); }, 3000); }); }
  /* once the page itself has loaded, so that a file that hangs cannot hold the page (and the films, which wait for it) back. Not all here after 12 seconds: painted */
  function fetchAll() {
    if (left >= 0) return; left = 5;
    ['engine', 'loh', 'tcg', 'oeru', 'apc'].forEach(function (n) { get(n, function () { left--; }, function () { left--; code = 2; }); }); cars();
    setTimeout(function () { if (left > 0) window.__worldsSlow(true); }, 12000);
  }
  /* look d: true once its files are here (or have failed); the first call, made by the home page only, fetches them */
  window.__worldsReady = function () {
    if (!CODE) return true;
    if (!code) {
      if (!ASK && !able()) { painted(); return true; }
      code = 1; if (document.readyState === 'complete') fetchAll(); else { addEventListener('load', fetchAll, { once: true }); setTimeout(fetchAll, 6000); }
    }
    if (left === 0 && (code === 2 || !window.__codeWorlds || !window.__code.all())) window.__worldsSlow(true);   /* one of them did not arrive, or something else came in its place */
    return left === 0;
  };
  window.__worldsCode = CODE;

  var QV = 'attribute vec2 aP;varying vec2 vUv;void main(){vUv=aP*.5+.5;gl_Position=vec4(aP,0.,1.);}';
  var CP = 'precision highp float;varying vec2 vUv;uniform sampler2D uT;void main(){gl_FragColor=vec4(texture2D(uT,vUv).rgb,1.);}';
  /* a film in front has the stage: the painting goes out of focus and darker (same words as in the code worlds: calm) */
  var LF = 'precision highp float;varying vec2 vUv;uniform sampler2D uT;uniform vec2 uR;void main(){vec3 s=vec3(0.);float k=0.;for(int i=0;i<32;i++){float r=sqrt((float(i)+.5)/32.),a=float(i)*2.39996;vec3 c=texture2D(uT,vUv+vec2(cos(a),sin(a))*r*uR).rgb;float w=1.+dot(c,vec3(.33))*1.5;s+=c*w;k+=w;}gl_FragColor=vec4(s/k,1.);}';
  var DF = 'precision highp float;varying vec2 vUv;uniform sampler2D uT,uL;uniform vec3 uCalm,uFo;void main(){vec3 c=mix(texture2D(uT,vUv).rgb,texture2D(uL,vUv).rgb,uFo.x)*uCalm;vec2 vn=vUv*2.-1.;gl_FragColor=vec4(mix(vec3(dot(c,vec3(.3,.59,.11))),c,uFo.y)*(1.-uFo.z*dot(vn,vn)),1.);}';

  /* the light the pointer leaves: r how much of the second state shows, gb which way it was going; it drifts and fades like ink in water */
  var TF = 'precision highp float;varying vec2 vUv;uniform sampler2D uT;uniform vec4 uSeg;uniform vec2 uVel,uPx;uniform float uAsp,uRad,uAmt,uKeep,uSub;' +
    'void main(){vec4 o=texture2D(uT,vUv);vec2 v=(o.gb-.502)*2.;vec2 b=vUv-v*.012;vec4 t=texture2D(uT,b)*.36+(texture2D(uT,b+vec2(uPx.x,0.))+texture2D(uT,b-vec2(uPx.x,0.))+texture2D(uT,b+vec2(0.,uPx.y))+texture2D(uT,b-vec2(0.,uPx.y)))*.16;' +
    'float r=max(0.,t.r*uKeep-uSub);v=(t.gb-.502)*2.*.94;' +
    'vec2 k=vec2(uAsp,1.),p=(vUv-uSeg.xy)*k,q=(uSeg.zw-uSeg.xy)*k;float h=clamp(dot(p,q)/max(dot(q,q),1e-6),0.,1.);float d=length(p-q*h);' +
    'float s=exp(-d*d/(uRad*uRad))*uAmt;r=min(1.,r+s*(1.-r*.4));v=mix(v,clamp(uVel,-1.,1.),clamp(s,0.,1.)*.8);gl_FragColor=vec4(r,v*.5+.502,1.);}';

  var LIB = 'precision highp float;' +
    'uniform vec2 uRes,uPan;uniform float uTime,uAsp,uDolly,uPlate;uniform vec2 uMapX;uniform vec2 uCam;' +
    'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}' +
    'float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}' +
    /* where on the painting a point of the screen looks, for something at depth z (0 far, 1 near) */
    'vec2 at(vec2 uv,float z,float zm){vec2 s=uAsp>uPlate?vec2(1.,uPlate/uAsp):vec2(uAsp/uPlate,1.);vec2 c=(uv-.5)*s/(zm*(1.+uDolly*z));' +
    'return .5+uPan*(1.-s/1.12)*.5+c+uCam*(z-.22)*vec2(s.x,1.);}' +
    'vec2 mp(vec2 t){return vec2(uMapX.x+t.x*uMapX.y,t.y);}';

  var WF = '#define MODE %M%\n' + LIB +
    'varying vec2 vUv;uniform sampler2D uA0,uA1,uAM,uB0,uB1,uBM,uTr;uniform vec4 uA,uB;uniform float uMix,uCell,uBack,uLight;uniform vec3 uAccA,uAccB;uniform vec4 uWave,uPtr,uC1,uC2;uniform vec2 uCS,uSh,uSeed;' +
    /* walk along the line of sight until it meets the painted relief */
    'vec3 hit(sampler2D m,vec2 uv,float zm){float z=1.,pz=1.;vec2 t=at(uv,1.,zm);for(int i=0;i<15;i++){t=at(uv,z,zm);if(texture2D(m,mp(t)).r>=z)break;pz=z;z=max(0.,z-.0715);}' +
    'for(int i=0;i<5;i++){float h=(z+pz)*.5;t=at(uv,h,zm);if(texture2D(m,mp(t)).r>=h)z=h;else pz=h;}return vec3(at(uv,z,zm),z);}' +
    'float wav(vec2 uv,float z){if(uWave.w<.5)return 0.;float m=length((uv-uWave.xy)*vec2(uAsp,1.))+.28*(1.-z)+.05*ns(uv*9.);return smoothstep(uWave.z+.012,uWave.z-.05,m);}' +
    /* k: x zoom, y which project, z state it rests in (0 or 1), w how awake it is */
    'vec3 world(sampler2D c0,sampler2D c1,sampler2D m,vec4 k,vec3 acc,vec2 uv,float force,out float z){' +
    'vec3 h=hit(m,uv,k.x);z=h.z;vec2 t=h.xy;vec2 f=(texture2D(m,mp(t)).gb-.502)*2.1;f.y=-f.y;f*=step(.035,dot(abs(f),vec2(1.)));vec2 tt=t;vec3 a,b;float fl=length(f);' +
    'float rv;' +
    'if(fl>.03){float sp=k.y<.5?.55:.24,am=k.y<.5?.07:.075;float p0=fract(uTime*sp),p1=fract(uTime*sp+.5),w=abs(p0*2.-1.);f/=vec2(uPlate,1.);' +
    'a=mix(texture2D(c0,t-f*(p0-.5)*am).rgb,texture2D(c0,t-f*(p1-.5)*am).rgb,w);b=mix(texture2D(c1,t-f*(p0-.5)*am).rgb,texture2D(c1,t-f*(p1-.5)*am).rgb,w);}' +
    'else{a=texture2D(c0,t).rgb;b=texture2D(c1,t).rgb;}' +
    'float la=dot(a,vec3(.3,.59,.11)),lb=dot(b,vec3(.3,.59,.11));' +
    /* small lives: lamps breathe, lightning flickers, a gleam runs over the glass */
    'float tw=ns(t*vec2(64.,36.)+uTime*vec2(.0,.9));b+=b*smoothstep(.45,.95,lb)*(tw-.35)*.75;' +
    'if(k.y>.5&&k.y<1.5){float fk=pow(ns(vec2(uTime*1.2,t.x*3.)),2.)*.5;a+=a*smoothstep(.55,.95,la)*fk;b+=b*smoothstep(.6,.95,lb)*fk*.6;}' +
    'if(k.y>1.5&&k.y<2.5){float g=fract(t.x*.8+t.y*.5-uTime*.07);g=smoothstep(.0,.06,g)*smoothstep(.13,.06,g)*smoothstep(.02,.2,z);a+=vec3(.55,.8,1.)*g*(1.-la)*.5;b+=vec3(.3,.62,1.)*g*(1.-lb)*.35;}' +
    'if(k.y<.5){float an=(t.x-.62)*1.2+(t.y-1.)*.75;float ray=ns(vec2(an*26.,uTime*.22))*ns(vec2(an*9.+4.,uTime*.13));ray*=smoothstep(.1,.95,t.y)*smoothstep(.42,.0,abs(an+.06));a+=vec3(1.,.82,.5)*ray*.55;b+=vec3(.5,.66,1.)*ray*.4;}' +
    /* Autopilotclaim: a sheet of light goes through the depth of the hall and shows the finished cars where it passes */
    'float scan=0.;if(k.y>2.5){float s=fract(uTime*.11)*1.35-.12;scan=smoothstep(.09,.0,abs(z-s))*smoothstep(.40,.48,z);}' +
    'if(force>=0.)rv=force;else{float T=texture2D(uTr,uv).r;rv=smoothstep(.42,.50,T+(lb-.45)*.2+(ns(t*34.)-.5)*.3*(1.-T));rv=max(rv,scan*.85);float w=wav(uv,z);float base=k.z;rv=mix(rv,1.-rv,base);rv=mix(rv,1.-rv,w);' +
    'float e=4.*w*(1.-w);a+=acc*e*.6;b+=acc*e*.6;}' +
    'vec3 c=mix(a,b,rv);float e=4.*rv*(1.-rv);if(force<0.){float lm=dot(c,vec3(.3,.59,.11));c+=acc*e*e*(.10+.9*lm)*.8;c+=acc*exp(-pow((rv-.5)*9.,2.))*.35;}c+=acc*scan*scan*.16;' +
    'return c;}' +
    'float sh(vec4 c,vec2 p){if(c.z<1.)return 0.;vec2 q=abs(p-c.xy+vec2(0.,uSh.y*.25))-c.zw;float d=max(length(max(q,0.))+min(max(q.x,q.y),0.),0.)/uSh.y;return exp(-d*d)*uSh.x;}' +
    'void main(){vec2 uv=vUv,k=vec2(uAsp,1.);float za=0.,zb=0.;vec3 c=vec3(0.);' +
    'vec2 wd=(uv-uWave.xy)*k;float wl=length(wd);if(uWave.w>.5){float rg=exp(-pow((wl-uWave.z)*11.,2.));uv-=wd/max(wl,1e-3)/k*rg*.035;}' +
    '\n#if MODE==0\n' +
    'vec4 T=texture2D(uTr,uv);vec2 v=(T.gb-.502)*2.;uv-=v*.035*smoothstep(.0,.5,T.r);' +
    'float key=0.,m=0.,ed=0.,th=0.;if(uMix>0.){vec2 dd=(uv-uSeed)*k;float n=ns(uv*k*3.+uTime*.12)*.55+ns(uv*k*9.-uTime*.1)*.3+ns(uv*k*27.)*.15;' +
    'key=length(dd)/(1.+uAsp*.62)*.75+n*.42;th=uMix*1.42-.12;m=smoothstep(th-.02,th-.045,key);float e2=exp(-pow((key-th+.03)*16.,2.));ed=exp(-pow((key-th+.03)*42.,2.))+.35*e2;uv+=dd/max(length(dd),1e-3)/k*e2*.05;}' +
    'if(m<.999)c=world(uA0,uA1,uAM,uA,uAccA,uv,-1.,za);if(m>.001){vec3 b=world(uB0,uB1,uBM,uB,uAccB,uv,-1.,zb);c=mix(c,b,m);}' +
    'if(uMix>0.){vec3 ac=mix(uAccA,uAccB,uMix);float lm=dot(c,vec3(.3,.59,.11));c=mix(c,c*ac,ed*lm*.55);c+=ac*ed*(.10+1.3*lm)*(1.-min(lm,1.));c+=(ac*.7+.2)*exp(-pow((key-th+.03)*110.,2.))*.7;}' +
    '\n#endif\n#if MODE==1\n' +
    'vec2 g=uRes/uCell,id=floor(uv*g),l=fract(uv*g)*2.-1.,ce=(id+.5)/g;float rn=h2(id+3.7);float T=texture2D(uTr,ce).r;' +
    'float w=0.;if(uWave.w>.5){w=smoothstep(uWave.z+.02,uWave.z-.22,length((ce-uWave.xy)*k)+rn*.08);}' +
    'float s1=smoothstep(.12,.6,T+(rn-.5)*.16);s1=mix(s1,1.-s1,w);float st=mix(s1,1.-s1,0.);' +
    'float s2=0.;if(uMix>0.){float q=length((ce-uSeed)*k)/(1.+uAsp*.62)*.8+rn*.2;s2=smoothstep(q-.0,q+.26,uMix*1.3);}' +
    'float an=(st+s2)*3.14159,cs=cos(an);vec2 ax=mod(id.x+id.y,2.)<.5?vec2(1.,0.):vec2(0.,1.);float la=dot(l,ax),ac=max(abs(cs),.02);' +
    'float lift=1.-.10*sin(st*3.14159)-.10*sin(s2*3.14159)-.03*T;vec2 lp=l;lp=(lp-ax*la)/lift+ax*la/(ac*lift);' +
    'vec3 bk=mix(uAccA,uAccB,s2)*(.10+.5*T)*(1.-.5*length(l)*.7);' +
    'if(max(abs(lp.x),abs(lp.y))>1.)c=bk;else{vec2 u2=(id+.5+lp*.5)/g;float al=st>.5?1.:0.;if(s2<.5){al=abs(al-uA.z);c=world(uA0,uA1,uAM,uA,uAccA,u2,al,za);}else{al=abs(al-uB.z);c=world(uB0,uB1,uBM,uB,uAccB,u2,al,zb);}' +
    'float sg=sin(an);c*=1.-.45*abs(sg);c+=mix(uAccA,uAccB,s2)*pow(max(0.,abs(sg)),6.)*.35;' +
    'vec2 b2=smoothstep(vec2(1.),vec2(.93),abs(lp));float bev=b2.x*b2.y;float turned=clamp(T*3.+abs(sg)*3.,0.,1.);c*=mix(1.,.55+.45*bev,turned);c+=.10*turned*smoothstep(.9,1.,lp.y)*bev;}' +
    '\n#endif\n#if MODE==2\n' +
    /* a thick round glass: inside it the second state, twice as large, with a rim that bends the light */
    'float R=uPtr.z;vec2 p=(uv-uPtr.xy)*k;float d=length(p);float m=0.,ed=0.;' +
    'if(uMix>0.){vec2 q=(uv-vec2(.5))*k;float rr=length(q),pr=pow(uMix,1.7)*(.62+uAsp*.62);m=smoothstep(pr+.002,pr-.002,rr);float rim=exp(-pow((rr-pr)*(rr>pr?30.:15.),2.));ed=rim;uv-=q/max(rr,1e-3)/k*rim*.09*(rr>pr?-1.:1.);}' +
    'float w=0.;if(uWave.w>.5)w=smoothstep(uWave.z+.004,uWave.z-.004,wl);' +
    'float L=smoothstep(R,R-.004,d);float nr=clamp(d/max(R,1e-3),0.,1.);vec2 bu=uv;if(L>0.)bu=uPtr.xy+(uv-uPtr.xy)*mix(.42,1.25,pow(nr,5.));' +
    'float al=mix(L,1.-L,w);float fa=abs(al-uA.z),fb=abs(al-uB.z);' +
    'if(m<.999)c=world(uA0,uA1,uAM,uA,uAccA,bu,fa>.5?1.:0.,za);if(m>.001){vec3 b=world(uB0,uB1,uBM,uB,uAccB,bu,fb>.5?1.:0.,zb);c=mix(c,b,m);}' +
    'if(L>0.){vec3 ir=.5+.5*cos(6.283*(nr*1.6+vec3(0.,.33,.67)+atan(p.y,p.x)*.32));float rim=smoothstep(.84,1.,nr);c=mix(c,c*.72+ir*.42,rim*.75);c+=pow(max(0.,1.-length(p/R-vec2(-.42,.52))*2.4),2.)*.38;c+=smoothstep(.965,.985,nr)*.5;}' +
    'else c*=1.-.35*exp(-pow((d-R)*13.,2.))*step(.01,R);' +
    'if(uMix>0.){vec3 ir=.5+.5*cos(6.283*(length((vUv-.5)*k)*3.+vec3(0.,.33,.67)));c=mix(c,mix(uAccA,uAccB,uMix)*.6+ir*.7,ed*ed*.7);}if(uWave.w>.5)c+=mix(uAccA,uAccB,uMix)*exp(-pow((wl-uWave.z)*60.,2.))*.8;' +
    '\n#endif\n' +
    'vec2 px=(vUv-.5)*uRes;float s=max(sh(uC1,px)*uCS.x,sh(uC2,px)*uCS.y);c*=1.-vec3(.62,.56,.48)*s*mix(1.,.16,uLight);vec2 vn=vUv*2.-1.;c*=1.-uBack*mix(.12,.02,uLight)*dot(vn,vn);' +
    'gl_FragColor=vec4(c,1.);}';

  /* what floats in the air of each world: petals and fireflies, sparks, falling bars of light, dust in the beams */
  var PV = LIB + 'attribute vec4 aS;uniform float uKind,uZoom,uAl,uDpr,uH;uniform vec4 uPtr,uWave;varying float vK,vA,vZ,vR,vG;varying vec2 vP;' +
    'void main(){float t=uTime,z=aS.z;vec2 p;float sz=1.;vR=0.;vA=1.;vG=aS.w;' +
    'if(uKind<.5){float y=fract(aS.y-t*(.018+.03*aS.w));p=vec2(fract(aS.x+.05*sin(t*.4+aS.w*20.)+t*.012),y*1.2-.1);sz=.012+.017*z;vR=t*(.6+aS.w)+aS.x*6.;vA=smoothstep(0.,.1,y)*smoothstep(1.,.9,y);}' +
    'else if(uKind<1.5){float q=fract(aS.y+t*(.05+.09*aS.w));float a=aS.x*6.283+q*5.-t*.35;float r=pow(q,1.7)*1.05;p=.5+vec2(cos(a)/uAsp,sin(a))*r*vec2(1.,1.);sz=.004+.018*q*q;vA=smoothstep(0.,.15,q)*smoothstep(1.,.8,q);z=q*.95;}' +
    'else if(uKind<2.5){float y=fract(aS.y-t*(.05+.09*z));p=vec2(aS.x,y*1.5-.25);sz=.05+.24*z*z*aS.w+.06*z;vA=.9;}' +
    'else{p=vec2(fract(aS.x+t*.006*(aS.w-.5)),fract(aS.y+t*.012*aS.w));sz=.003+.007*z;vA=.35+.65*pow(.5+.5*sin(t*(1.+aS.w*3.)+aS.x*40.),2.);}' +
    'p+=uCam*(z-.22)*-1.4;' +
    'vec2 k=vec2(uAsp,1.),d=(p-uPtr.xy)*k;float l=length(d);p+=d/max(l,1e-3)/k*exp(-l*l/.03)*.09*uPtr.w;' +
    'if(uWave.w>.5){d=(p-uWave.xy)*k;l=length(d);p+=d/max(l,1e-3)/k*exp(-pow((l-uWave.z)*7.,2.))*.12;}' +
    'vP=p;vZ=z;vK=uKind;vA*=uAl;gl_Position=vec4(p*2.-1.,0.,1.);gl_PointSize=clamp(sz*uH,1.5,480.);}';
  var PF = LIB + 'uniform sampler2D uM;uniform float uZoom,uNight;varying float vK,vA,vZ,vR,vG;varying vec2 vP;void main(){vec2 g=gl_PointCoord*2.-1.;float a=0.;vec3 c=vec3(1.);' +
    'if(texture2D(uM,mp(at(gl_FragCoord.xy/uRes,vZ,uZoom))).r>vZ+.05)discard;' +
    'if(vK<.5){float s=sin(vR),k=cos(vR);vec2 q=vec2(g.x*k-g.y*s,g.x*s+g.y*k);q.y*=1.6+1.2*sin(vR*1.7);float e=length(q-vec2(0.,.12*q.x*q.x));float pet=smoothstep(.62,.5,e)*(.75+.25*q.x);float r=length(g);float fly=exp(-r*r*9.)+exp(-r*r*70.);' +
    'c=mix(mix(vec3(1.,.66,.78),vec3(1.,.9,.92),vG)*.9,mix(vec3(1.,.8,.35),vec3(.5,1.,.85),step(.6,vG)),uNight);a=mix(pet,fly*.9,uNight);gl_FragColor=vec4(c*a*vA,mix(a,a*.15,uNight)*vA);return;}' +
    'if(vK<1.5){float r=length(g);a=exp(-r*r*7.)*.5+exp(-r*r*60.);c=mix(mix(vec3(.4,1.,.95),vec3(1.),vG*.5),mix(vec3(1.,.78,.4),vec3(1.,.93,.76),step(.5,vG)),uNight);gl_FragColor=vec4(c*a*vA,0.);return;}' +
    'if(vK<2.5){vec2 q=vec2(g.x*9.,g.y);q=vec2(q.x,max(abs(q.y)-.89,0.)*9.);float d=length(q);a=smoothstep(1.,.75,d);float y=gl_PointCoord.y;c=mix(vec3(.93,.97,1.),vec3(.37,.675,.953),smoothstep(.0,.9,y));float al=a*mix(.55,1.,y);float gw=exp(-g.x*g.x*24.)*smoothstep(1.,.6,abs(g.y))*uNight;gl_FragColor=vec4((c*al+vec3(.2,.55,1.)*gw*.55)*vA,al*vA);return;}' +
    'float r=length(g);a=exp(-r*r*5.);c=mix(vec3(.75,.91,1.),vec3(1.),uNight);gl_FragColor=vec4(c*a*vA*.8,0.);}';

  window.__worlds = function (gl) {
    if (MODE === '0') return null;
    if (CODE && window.__codeWorlds && window.WebGL2RenderingContext && gl instanceof WebGL2RenderingContext) { var cw = null; try { cw = window.__codeWorlds(gl); } catch (e) { console.warn(e); } if (cw) return watch(cw); }
    var MO = { a: 0, b: 1, c: 2 }[MODE], small = innerWidth < 768 || innerHeight > innerWidth * 1.15, sfx = small ? 'm' : '';
    var W4 = ORDER.map(function (k) { return { k: k, st: 0, t: {}, flip: 0, q: [] }; }), queue = [], prog = {}, quad, seeds, NP = small ? 130 : 260;
    var soft = false; try { var ex = gl.getExtension('WEBGL_debug_renderer_info'); soft = /swiftshader|llvmpipe|software/i.test(gl.getParameter(ex ? ex.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) {}
    var fq = /[?&]wq=([\d.]+)/.exec(location.search), scale = fq ? +fq[1] : soft ? .3 : 1, slow = 0, fast = 0;
    function mk(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('world ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.bindAttribLocation(p, 0, s0(v)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('world link ' + gl.getProgramInfoLog(p)); p.u = {}; return p;
    }
    function s0(v) { return v.indexOf('aS;') > 0 ? 'aS' : 'aP'; }
    function u(p, n) { return n in p.u ? p.u[n] : (p.u[n] = gl.getUniformLocation(p, n)); }
    function tx(w, h, data) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); }); if (w) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data || null); return t; }
    function fbo(w, h) { var t = tx(w, h), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, .502, .502, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t: t, f: f, w: w, h: h }; }
    var tr0, tr1, big = null, flat;
    try {
      prog.w = mk(QV, WF.replace('%M%', MO)); prog.t = mk(QV, TF); prog.c = mk(QV, CP); prog.l = mk(QV, LF); prog.d = mk(QV, DF); prog.p = mk(PV, PF);
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var sd = 11, S = []; function rnd() { return (sd = (sd * 16807) % 2147483647) / 2147483647; } for (var i = 0; i < NP; i++) S.push(rnd(), rnd(), .25 + .75 * Math.pow(rnd(), 1.6), rnd());
      seeds = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, seeds); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(S), gl.STATIC_DRAW);
      flat = tx(1, 1, new Uint8Array([0, 128, 128, 255])); tr0 = fbo(small ? 128 : 320, small ? 256 : 192); tr1 = fbo(tr0.w, tr0.h);
    } catch (e) { console.warn(e); return null; }

    /* a world is fetched when its project is the next or the last one; the pictures go to the graphics card one per frame */
    function want(i) {
      var w = W4[i]; if (!w || w.st) return; w.st = 1; var a = A[w.k];
      [['m', a['map' + sfx] || a.map], ['a', a['a' + sfx]], ['b', a['b' + sfx]]].forEach(function (f) {
        var im = new Image(); im.decoding = 'async'; im.onload = function () { (im.decode ? im.decode().catch(function () {}) : Promise.resolve()).then(function () { queue.push([w, f[0], im]); }); }; im.onerror = function () { w.bad = true; }; im.src = f[1];
      });
    }
    function feed() { var q = queue.shift(); if (!q) return; var t = tx(0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); if (gl.UNPACK_COLORSPACE_CONVERSION_WEBGL) gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, q[2]); q[0].t[q[1]] = t; if (q[0].t.a && q[0].t.m && !q[0].on) { q[0].on = true; q[0].born = performance.now(); } }

    /* Chun Hee 2026-12-23: the light must answer the mouse at once, so it is full within two frames and the camera follows in under a tenth of a second.
       the hand: pointer, finger, or a slow light of its own when nobody touches anything */
    var hand = { x: .5, y: .5, px: .5, py: .5, sx: .5, sy: .5, t: -1e9, v: 0, vx: 0, vy: 0, lens: 0 }, cam = [0, 0], pan = [0, 0], drag = null, live = false, wave = null, box = null, tilt = null;
    function put(x, y) { if (!box) return; hand.x = (x - box.left) / box.width; hand.y = 1 - (y - box.top) / box.height; hand.t = performance.now(); }
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') put(e.clientX, e.clientY); }, { passive: true });
    addEventListener('touchstart', function (e) { var t = e.touches[0]; put(t.clientX, t.clientY); hand.px = hand.x; hand.py = hand.y; drag = { x: t.clientX, p: pan[0] }; }, { passive: true });
    addEventListener('touchmove', function (e) { var t = e.touches[0]; put(t.clientX, t.clientY); if (drag && box) pan[2] = Math.max(-1, Math.min(1, drag.p - (t.clientX - drag.x) / box.width * 1.6)); }, { passive: true });
    addEventListener('touchend', function () { drag = null; }, { passive: true });
    addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; tilt = [Math.max(-1, Math.min(1, e.gamma / 28)), Math.max(-1, Math.min(1, (e.beta - 45) / 28))]; });
    addEventListener('click', function (e) { if (!live || performance.now() - last > 250 || !box || e.defaultPrevented || (e.target.closest && e.target.closest('a,button,input,textarea,select,label,[role=button],[tabindex]:not([tabindex="-1"])'))) return; if (e.clientY < box.top || e.clientY > box.bottom) return; put(e.clientX, e.clientY); hit(hand.x, hand.y); });
    function hit(x, y) { if (wave) land(); wave = { x: x, y: y, t: performance.now() }; }
    function land() { W4.forEach(function (w) { if (w.seen) w.flip = 1 - w.flip; }); wave = null; }

    function full(p) { gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.disable(gl.BLEND); }
    function bind(n, t, p, name) { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t || flat); gl.uniform1i(u(p, name), n); }
    function lerp(a, b, t) { return a + (b - a) * t; }
    var last = 0;

    /* o: a, b which projects; mix 0..1 how far a has become b; qa, qb how far through each world; cards [x,y,w,h,shade] in px; W, H, dpr, rect */
    function draw(o) {
      var now = o.now, dt = Math.min(60, now - last); if (last === 0 || now - last > 400) { dt = 16; hand.px = hand.x; hand.py = hand.y; } last = now; box = o.rect; live = o.live; feed();
      var wa = W4[o.a], wb = W4[o.b]; want(o.a); want(o.b); var asp = o.W / o.H, k = 1 - Math.exp(-dt / 40), T = now / 1000;
      W4.forEach(function (w) { w.seen = w === wa || w === wb; });
      /* nobody there: a light wanders by itself, so the second state shows on phones too */
      var idle = now - hand.t > 1600; if (idle) { var g = T * .55; hand.x = lerp(hand.x, .5 + .36 * Math.sin(g * 1.3) * Math.cos(g * .37), .035 * dt / 16); hand.y = lerp(hand.y, .5 + .33 * Math.sin(g * .9 + 1.2), .035 * dt / 16); }
      hand.sx += (hand.x - hand.sx) * k; hand.sy += (hand.y - hand.sy) * k;
      var vx = (hand.x - hand.px) / dt * 16, vy = (hand.y - hand.py) / dt * 16, sp = Math.hypot(vx * asp, vy); hand.v = lerp(hand.v, Math.min(1, sp * 26), .35);
      var tx0 = tilt && small ? tilt[0] : (hand.sx - .5) * 2, ty0 = tilt && small ? tilt[1] : (hand.sy - .5) * 2, kc = 1 - Math.exp(-dt / 85);
      cam[0] += (-tx0 * .036 + Math.sin(T * .31) * .006 - cam[0]) * kc; cam[1] += (-ty0 * .03 + Math.sin(T * .23 + 1) * .005 - cam[1]) * kc;
      var pt = pan[2] === undefined ? (small ? Math.sin(T * .16) * .55 : tx0 * .35) : pan[2]; pan[0] += (pt - pan[0]) * kc; pan[1] += (ty0 * .3 - pan[1]) * kc;
      /* the painted light */
      full(prog.t); gl.bindFramebuffer(gl.FRAMEBUFFER, tr1.f); gl.viewport(0, 0, tr1.w, tr1.h); bind(0, tr0.t, prog.t, 'uT');
      gl.uniform4f(u(prog.t, 'uSeg'), hand.px, hand.py, hand.x, hand.y); gl.uniform2f(u(prog.t, 'uVel'), vx * 30, vy * 30); gl.uniform2f(u(prog.t, 'uPx'), 1.2 / tr1.w, 1.2 / tr1.h);
      gl.uniform1f(u(prog.t, 'uAsp'), asp); gl.uniform1f(u(prog.t, 'uRad'), (small ? .085 : .115) * (idle ? 1.1 : 1) * (1 + .5 * hand.v)); var on = o.calm && o.calm.on || 0; gl.uniform1f(u(prog.t, 'uAmt'), Math.min(1, (idle ? .1 : .42 + hand.v * .6) * dt / 16) * (1 - on)); gl.uniform1f(u(prog.t, 'uKeep'), Math.exp(-dt / (idle ? 1500 : 950) / (1 - .75 * on))); gl.uniform1f(u(prog.t, 'uSub'), .0022 * dt / 16);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); var sw = tr0; tr0 = tr1; tr1 = sw; hand.px = hand.x; hand.py = hand.y;
      var wr = 0; if (wave) { wr = (now - wave.t) / 1500; if (wr >= 1) { land(); wr = 0; } else wr = (wr * wr * .55 + wr * .45) * (1.5 + asp * .62 + .35) - .02; }
      hand.lens += ((small ? .13 : .2) * (1 + .25 * hand.v) - hand.lens) * k;

      if (!fq) { /* keep it smooth: a slower machine gets a softer picture, never a stutter */ if (dt > 27) { slow++; fast = 0; } else if (dt < 19) { fast++; slow = Math.max(0, slow - .5); } if (slow > 14 && scale > .3) { scale = Math.max(.3, scale * .8); slow = 0; } }
      var w = Math.max(2, Math.round(o.W * o.dpr * scale)), h = Math.max(2, Math.round(o.H * o.dpr * scale)); if (!big || big.w !== w || big.h !== h) { if (big) { gl.deleteFramebuffer(big.f); gl.deleteTexture(big.t); } big = fbo(w, h); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, big.f); gl.viewport(0, 0, w, h);
      var ra = wa.on, rb = wb.on, mix = o.mix; if (!ra && rb) mix = 1; if (!rb) mix = 0;
      var bc = BACK[o.mix < .5 ? o.a : o.b]; gl.clearColor(bc[0], bc[1], bc[2], 1); gl.clear(gl.COLOR_BUFFER_BIT);
      if (!ra && !rb) { blit(o); return; }
      function common(p) { gl.uniform2f(u(p, 'uRes'), w, h); gl.uniform2f(u(p, 'uPan'), pan[0], pan[1]); gl.uniform1f(u(p, 'uTime'), T % 1000); gl.uniform1f(u(p, 'uAsp'), asp); gl.uniform1f(u(p, 'uPlate'), small ? 1536 / 1440 : 16 / 9); gl.uniform2f(u(p, 'uMapX'), small ? .2 : 0, small ? .6 : 1); gl.uniform2f(u(p, 'uCam'), cam[0], cam[1]); }
      var za = 1.12 + .2 * o.qa, zb = 1.12 + .2 * o.qb, dl = .07 + .11 * (o.mix < .5 ? o.qa : o.qb), P = prog.w;
      full(P); common(P); gl.uniform1f(u(P, 'uDolly'), dl); gl.uniform1f(u(P, 'uMix'), mix); gl.uniform1f(u(P, 'uCell'), Math.round((small ? 26 : 40) * o.dpr * scale)); gl.uniform1f(u(P, 'uBack'), 1); gl.uniform1f(u(P, 'uLight'), o.a === 2 ? 1 - mix : o.b === 2 ? mix : 0);
      bind(0, wa.t.a, P, 'uA0'); bind(1, wa.t.b || wa.t.a, P, 'uA1'); bind(2, wa.t.m, P, 'uAM'); bind(3, wb.t.a, P, 'uB0'); bind(4, wb.t.b || wb.t.a, P, 'uB1'); bind(5, wb.t.m, P, 'uBM'); bind(6, tr0.t, P, 'uTr');
      gl.uniform4f(u(P, 'uA'), za, o.a, wa.flip, 1); gl.uniform4f(u(P, 'uB'), zb, o.b, wb.flip, 1); gl.uniform3fv(u(P, 'uAccA'), ACC[o.a]); gl.uniform3fv(u(P, 'uAccB'), ACC[o.b]);
      gl.uniform4f(u(P, 'uWave'), wave ? wave.x : .5, wave ? wave.y : .5, wr, wave ? 1 : 0); gl.uniform4f(u(P, 'uPtr'), hand.sx, hand.sy, hand.lens, hand.v); gl.uniform2f(u(P, 'uSeed'), .5, .5);
      var cs = o.cards, s = o.dpr * scale; [0, 1].forEach(function (i) { var c = cs[i] || [0, 0, 0, 0, 0]; gl.uniform4f(u(P, i ? 'uC2' : 'uC1'), c[0] * s, c[1] * s, c[2] * s / 2, c[3] * s / 2); }); gl.uniform2f(u(P, 'uCS'), cs[0] ? cs[0][4] : 0, cs[1] ? cs[1][4] : 0); gl.uniform2f(u(P, 'uSh'), 1 - .5 * on, 56.6 * (1 - on) + s * 120 * on);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      /* the air */
      P = prog.p; gl.useProgram(P); common(P); gl.uniform1f(u(P, 'uDolly'), dl); gl.bindBuffer(gl.ARRAY_BUFFER, seeds); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u(P, 'uH'), h); gl.uniform4f(u(P, 'uPtr'), hand.sx, hand.sy, 0, idle ? .3 : .4 + hand.v); gl.uniform4f(u(P, 'uWave'), wave ? wave.x : .5, wave ? wave.y : .5, wr, wave ? 1 : 0);
      [[wa, o.a, 1 - mix, za], [wb, o.b, mix, zb]].forEach(function (q) { var al = Math.max(0, Math.min(1, q[2] * 1.6 - .2)); if (al <= .01 || !q[0].on) return; bind(0, q[0].t.m, P, 'uM'); gl.uniform1f(u(P, 'uKind'), q[1]); gl.uniform1f(u(P, 'uAl'), al); gl.uniform1f(u(P, 'uZoom'), q[3]); var n = q[0].flip; if (wave) n = lerp(n, 1 - n, Math.min(1, wr / 1.6)); gl.uniform1f(u(P, 'uNight'), n); gl.drawArrays(gl.POINTS, 0, NP * [.45, .6, .09, .6][q[1]] | 0); });
      blit(o);
    }
    var ln = null;
    function blit(o) {
      var cm = o.calm || {}, on = cm.on || 0, br = on * (cm.blur || 0), P = prog.c;
      if (br > .3) {
        var w = Math.max(2, Math.round(o.W / 3)), h = Math.max(2, Math.round(o.H / 3)); if (!ln || ln[0].w !== w || ln[0].h !== h) { if (ln) ln.forEach(function (t) { gl.deleteFramebuffer(t.f); gl.deleteTexture(t.t); }); ln = [fbo(w, h), fbo(w, h)]; }
        gl.viewport(0, 0, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, ln[0].f); full(P); bind(0, big.t, P, 'uT'); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        P = prog.l; gl.bindFramebuffer(gl.FRAMEBUFFER, ln[1].f); full(P); bind(0, ln[0].t, P, 'uT'); gl.uniform2f(u(P, 'uR'), br / o.W, br / o.H); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, Math.round(o.W * o.dpr), Math.round(o.H * o.dpr)); P = on > .004 ? prog.d : prog.c; full(P); bind(0, big.t, P, 'uT');
      if (P === prog.d) { var lt = Math.pow(cm.light === undefined ? 1 : cm.light, 1 / 2.2), tn = CALM[o.mix < .5 ? o.a : o.b]; bind(1, br > .3 ? ln[1].t : flat, P, 'uL'); gl.uniform3f(u(P, 'uCalm'), 1 + (lt * tn[0] - 1) * on, 1 + (lt * tn[1] - 1) * on, 1 + (lt * tn[2] - 1) * on); gl.uniform3f(u(P, 'uFo'), br > .3 ? Math.min(1, (br - .3) / 2.5) : 0, 1 - on * (cm.grey || 0), on * (cm.edge || 0)); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.activeTexture(gl.TEXTURE0);
    }
    return { draw: draw, want: want, wave: hit, rest: function () { live = false; }, look: function () { return { scale: scale, on: W4.map(function (w) { return !!w.on && !!w.t.b; }), flip: W4.map(function (w) { return w.flip; }) }; } };
  };
})();
