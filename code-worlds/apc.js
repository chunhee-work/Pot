/* Autopilotclaim: a dark hall where cars are read by light. Black, white and a little ice blue.
   The cars are solid: the sedan of the product's own site (car.js holds its shape), painted, glazed and lit here. The sheet of light from the two
   heads runs over the paint, points rise from it, and the pointer and the wave draw the measuring lines on the body without ever opening it. */
(function () {
  var C = window.__code; if (!C) return; var G = C.G, V = C.V;
  /* car.js: one half of a car in two levels, near and far; the other half is its mirror image. Numbers stored as differences, high and low bytes apart, so they travel small */
  function unpack(b64) {
    var t = atob(b64), n = t.length, b = new Uint8Array(n), at = 16, out = []; for (var i = 0; i < n; i++) b[i] = t.charCodeAt(i); var hd = new Uint32Array(b.buffer, 0, 4);
    function two(c, wrap) { var o = wrap ? new Uint32Array(c) : new Int16Array(c), p = 0; for (var i = 0; i < c; i++) { var v = b[at + i] | b[at + c + i] << 8; p = (p + (v >>> 1 ^ -(v & 1))) & 65535; o[i] = p; } at += c * 2; return o; }
    function one(c) { var o = b.subarray(at, at + c); at += c; return o; }
    for (var l = 0; l < 2; l++) {
      var c = hd[l * 2], ni = hd[l * 2 + 1], P = [two(c), two(c), two(c)], N = [two(c), two(c), two(c)], M = one(c), A = one(c), I = two(ni, true), p = new Float32Array(c * 6), q = new Float32Array(c * 6), u = new Float32Array(c * 4);
      for (var k = 0; k < 3; k++) for (var i = 0, j = c * 3 + k, w = k > 1 ? -1 : 1; i < c; i++) { p[i * 3 + k] = P[k][i] / 32767 * 2.5; q[i * 3 + k] = N[k][i] / 2000; p[j + i * 3] = p[i * 3 + k] * w; q[j + i * 3] = q[i * 3 + k] * w; }
      for (i = 0; i < c; i++) { u[i * 2] = u[(c + i) * 2] = M[i]; u[i * 2 + 1] = u[(c + i) * 2 + 1] = A[i] / 255; }
      /* the clear covers of the lamps go last, they are drawn as light on top */
      var a = [], g = []; for (i = 0; i < ni; i += 3) (M[I[i]] > 19 ? g : a).push(I[i], I[i + 1], I[i + 2], c + I[i], c + I[i + 2], c + I[i + 1]); out.push({ p: p, n: q, u: u, i: a, glass: g });
    }
    return out; }
  var CARS = [[-5.0, 1.0, -.74, 0], [5.0, 1.0, -2.40, 1], [-5.3, -8.6, -.62, .5], [5.3, -8.6, -2.52, .12], [0, -14.8, -1.05, .85], [-6.2, -20, -.6, 1], [6.2, -20, -2.54, .55]];

  /* the surfaces, made by arithmetic when the world is built (engine.js, bake) */
  var MAT = [
    /* 0 cast concrete: air bubbles, the grain of the boards, pour lines, rain and rust marks */
    ['vec4 H(vec2 u){float g=gf(u,vec2(9.),6),f=gf(u+.3,vec2(64.),4),p=.8*smoothstep(.84,.92,gn(u*62.,vec2(62.)))+.7*smoothstep(.80,.88,gn(u*110.,vec2(110.)));float b=gf(u*vec2(1.,1.)+.5,vec2(26.,2.),4);float l=smoothstep(.012,.0,abs(fract(u.y*2.+(g-.5)*.05)-.5));return vec4(.55+(g-.5)*.22+(f-.5)*.10+(b-.5)*.12-p*.30-l*.10,p,b,g);}' +
      'vec4 A(vec2 u,vec4 h,float o,float c){float a=gf(u+.2,vec2(3.),6),s=gf(u+.7,vec2(22.,1.),5),w=gf(u+.4,vec2(5.,3.),6);vec3 k=vec3(.60,.61,.63)*(.62+.55*a+.22*(h.z-.5)+.18*(h.w-.5));k*=1.-.42*smoothstep(.52,.74,s)*smoothstep(.35,.65,w);k=mix(k,vec3(.74,.75,.77),.35*smoothstep(.62,.80,w));k*=(1.-.45*min(h.y,1.))*mix(.70,1.,o);return vec4(k,.8);}', .014],
    /* 1 a power-floated floor: swirls of the machine, hair cracks, fine stone, worn places; the spare number says how rough */
    ['vec4 H(vec2 u){float g=gf(u,vec2(7.),6),f=gf(u+.1,vec2(80.),3);vec2 w=vec2(gf(u+.6,vec2(4.),5),gf(u+.9,vec2(4.),5))-.5;float k=pow(rf(u+w*.22,vec2(2.,3.),4),14.);float p=smoothstep(.82,.90,gn(u*120.,vec2(120.)));return vec4(.5+(g-.5)*.16+(f-.5)*.06-k*.35-p*.10,k,p,g);}' +
      'vec4 A(vec2 u,vec4 h,float o,float c){vec2 w=vec2(gf(u+.6,vec2(3.),5),gf(u+.2,vec2(3.),5))-.5;float a=gf(u+.3,vec2(4.),6),s=gf(u+w*.35,vec2(3.,26.),4),t=gf(u+w*.3+.5,vec2(28.,3.),4),q=gf(u+.8,vec2(70.),3);vec3 k=vec3(.34,.345,.36)*(.55+.70*a+.22*(q-.5));k*=1.-.65*min(h.y,1.);k*=1.-.25*h.z;float r=.22+.40*smoothstep(.42,.72,a)+.22*(s-.5)+.22*(t-.5)+.12*(q-.5)+.3*min(h.y,1.);return vec4(k,clamp(r,.06,.9));}', .006],
    /* 2 concrete cast against sawn boards: twelve boards to a lift, each set a little in or out, with its grain, knots and butt end; the thin fin that ran
       into every gap, air bubbles, and patches where the paste ran out and the stones show */
    ['float bd(vec2 u){return floor(u.y*12.);}float gr(vec2 u,out float kn){float i=bd(u),f=fract(u.y*12.)-.5;vec2 kp=vec2(h1(i*3.7+1.),(h1(i*5.1+2.)-.5)*.5);float dx=fract(u.x-kp.x+.5)-.5;vec2 d=vec2(dx*12.*.45,f-kp.y);float l=length(d),on=step(.35,h1(i*9.3+4.));kn=on*smoothstep(.13,.09,l);float w=on*(f-kp.y)*exp(-l*l*22.)*.9;float y=u.y+w/12.;float g=gn(vec2(u.x*2.,y*150.),vec2(2.,150.))*.5+gn(vec2(u.x*5.,y*340.),vec2(5.,340.))*.32+gn(vec2(u.x*3.,y*60.),vec2(3.,60.))*.35;return mix(g/1.17,.5+.5*sin(l*150.),kn*.7);}' +
      'vec4 H(vec2 u){float i=bd(u),f=fract(u.y*12.),e=min(f,1.-f),kn,g=gr(u,kn);float big=gf(u,vec2(5.),5),fi=gf(u+.3,vec2(90.),3);float x=abs(fract(u.x-h1(i*2.3+7.)+.5)-.5);float jw=gn(u*vec2(7.,12.)+.5,vec2(7.,12.))*.55+gn(u*vec2(23.,12.),vec2(23.,12.))*.28+gn(u*vec2(90.,12.),vec2(90.,12.))*.17;float a=(h1(i*7.7+3.)-.5)*.40+(h1(i*4.1+8.)-.5)*(f-.5)*.24;' +
        'float fin=smoothstep(.055,.010,e)*smoothstep(.34,.62,jw)+.8*smoothstep(.0035,.0008,x)*smoothstep(.2,.5,jw);float gap=smoothstep(.075,.02,e)*(1.-smoothstep(.34,.62,jw))+smoothstep(.0045,.0015,x);' +
        'cell(u*34.,vec2(34.),1.);float p1=step(cj.x,.13)*smoothstep(.10+cj.y*.20,.05,length(cd));cell(u*84.+.5,vec2(84.),1.);float p2=step(cj.x,.17)*smoothstep(.12+cj.y*.22,.06,length(cd));float p=max(p1,p2*.6);' +
        'float hc=smoothstep(.70,.80,gf(u+.55,vec2(4.,5.),5));cell(u*62.,vec2(62.),.9);float st=smoothstep(.0,.35,ce)*(.55+.45*cj.x);' +
        'float o=.55+a+(g-.5)*.15+(big-.5)*.14+(fi-.5)*.05+fin*.22-gap*.16-p*.30;o=mix(o,.42+a*.4+st*.24+(fi-.5)*.1,hc);return vec4(o,max(p,hc*(1.-st)),g,fin+hc*2.);}' +
      'vec4 A(vec2 u,vec4 h,float o,float c){float i=bd(u),f=fract(u.y*12.);float a=gf(u+.2,vec2(3.),6),b=gf(u+.8,vec2(6.,14.),5),q=gf(u+.4,vec2(120.),2);float t=.74+.44*h1(i*6.1+2.)+.42*(a-.5)+.36*(b-.5)+.16*(q-.5)+.46*(h.z-.5);vec3 k=vec3(.565,.57,.575)*t;k=mix(k,vec3(.66,.655,.64),.4*smoothstep(.56,.74,b));k*=mix(vec3(1.),vec3(.97,.985,1.03),h1(i*3.3));k*=1.-.55*min(h.y,1.);k*=mix(.50,1.05,smoothstep(.35,1.,o));k*=1.+clamp(c*2.2,-.25,.30);return vec4(k,.8);}', .020]
  ];

  window.__apcCar = function (data) { C.world('apc', function (E) {
    var S = {}, m = {}, small = E.small, r = C.rng(41), n = CARS.length;
    var arr = 'const vec4 CA[' + n + ']=vec4[' + n + '](' + CARS.map(function (c) { return 'vec4(' + c.map(function (v) { return v.toFixed(3); }).join() + ')'; }).join() + ');float yaw(float i,float a){return a+sin(T*.16+i*1.7)*.17;}vec3 ry(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}float scanX(float i){return mix(2.9,-2.9,smoothstep(0.,1.,fract(T*.135+i*.37)*1.25));}';
    var LIGHT = arr + 'const vec3 ICE=vec3(.42,.70,1.);' +
      /* the hall as a surface sees it: the ring, long lamps over each car, the ribs at the sides */
      /* the light that is really there: the ring, and a line of lamps along the foot of every wall */
      'float ringl(vec3 w,vec3 n){float s=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472+.3;vec3 q=vec3(cos(a)*4.6,8.6,-9.+sin(a)*4.6)-w;float d=dot(q,q)+.6;s+=max(dot(n,q),0.)/(d*sqrt(d));}return s*15.;}' +
      'float line2(vec2 q,vec2 n,float e){float d=dot(q,q)+.02;return (max(dot(n,q),0.)/sqrt(d)+.30*e)/sqrt(d);}' +
      'float foot(vec3 w,vec3 n){float e=1.-abs(n.x)*.9,y=.05-w.y;return smoothstep(-.02,.0,w.y)*0.+line2(vec2(11.25-w.x,y),n.xy,e)*step(-45.,w.z)+line2(vec2(-11.25-w.x,y),n.xy,e)*step(-45.,w.z)+line2(vec2(-44.8-w.z,y),n.zy,1.-abs(n.z)*.9);}' +
      'vec3 hall(vec3 p,vec3 d,float r){vec3 c=vec3(.006,.007,.009);if(d.y>.0){vec3 h=p+d*((8.6-p.y)/d.y);float q=length(h.xz-vec2(0.,-9.));float hz=smoothstep(0.,.03+r*1.1,d.y);d.y=max(d.y,.02);c+=hz*vec3(1.,1.03,1.08)*4.5*smoothstep(.40+r*4.,.10,abs(q-4.6))/(1.+r*4.);vec3 k=p+d*((5.4-p.y)/d.y);float b=smoothstep(.62+r*2.,.50-r*.4,abs(abs(k.x)-3.4))+.9*smoothstep(.55+r*2.,.44-r*.4,abs(abs(k.x)-7.2));b*=smoothstep(6.,5.4-r*3.,abs(k.z-p.z));c+=hz*vec3(.95,.98,1.04)*b*1.35/(1.+r);vec3 g=p+d*((12.2-p.y)/d.y);c+=vec3(.030,.032,.036)*smoothstep(.5+r,.3-r*.3,abs(fract(g.z/4.)-.5))*exp(-dot(g.xz-vec2(0.,-9.),g.xz-vec2(0.,-9.))*.004);}' +
      'else{vec3 h=p-d*(p.y/d.y);vec2 q=h.xz-vec2(0.,-7.);c+=vec3(.030,.032,.036)*exp(-dot(q,q)*.0045)*smoothstep(0.,.5,length(h.xz-p.xz));}' +
      'float tt=(11.9*sign(d.x)-p.x)/(d.x+sign(d.x)*1e-3),z=p.z+d.z*tt,y=p.y+d.y*tt;float st=.35+.65*smoothstep(.42+r,.30-r*.3,abs(fract(z/1.7)-.5));float in1=smoothstep(.02,.30+r*.3,abs(d.x))*smoothstep(-48.,-40.,z)*smoothstep(16.,10.,z)*smoothstep(-.3-r*4.,-.29,y);c+=(vec3(.17,.18,.20)*exp(-max(y,0.)*.42)*st+vec3(1.3)*exp(-sq((y-.1)/(.07+r*.8)))/(1.+r*8.))*in1;/* the two ends of the hall */float ze=((d.z<0.?-46.:16.)-p.z)/(d.z+(d.z<0.?-1e-3:1e-3)),ye=p.y+d.y*ze;c+=(1.-in1)*smoothstep(0.,.25,abs(d.z))*(vec3(.125,.13,.145)*exp(-max(ye,0.)*.30)+vec3(.5)*exp(-sq((ye-.1)/(.09+r*1.2)))/(1.+r*8.))*smoothstep(-.6-r*6.,-.5,ye);return c;}' +
      'vec3 fog(vec3 c,vec3 w,float k){float l=distance(w,uEye.xyz);return mix(c,vec3(.0010,.0012,.0016)+vec3(.0065,.0075,.0092)*exp(-sq((w.y-1.)*.24)),1.-exp(-l*k));}';
    var PLACE = 'float id=iS.x;float a=yaw(id,iP.w);vec3 c0=iP.xyz;';
    return {
      mat: E.bake(small || E.soft && !/[?&]wq=/.test(location.search) ? 512 : 1024, MAT), acc: [.55, .78, 1], mirror: 0, reach: 20, span: 60, look: { calm: [.62, .66, .7], bloom: .15, exp: 1.42, ao: .75, aoR: .55 },
      cam: function (P, t, x, y, asp) {
        var tall = asp < 1, u = (P + 1) / 2, e = C.path(tall ? [[0, 8.5, 19], [0, 4.4, 16.6], [0, 3.1, 15.6], [0, 2.4, 6], [0, 5.5, -10]] : [[-3, 7.2, 17], [-1.4, 3.4, 13.4], [0, 2.35, 11.6], [.5, 1.9, 4.5], [0, 5.6, -10]], u), a = C.path(tall ? [[0, 3, -8], [0, 3.4, -8], [0, 3.9, -8], [0, 4, -18], [0, 13, -30]] : [[0, 2, -8], [0, 2.7, -8], [0, 3.1, -8], [0, 3.6, -18], [0, 13, -30]], u);
        e[0] += x * 2.3 + Math.sin(t * .13) * .3; e[1] += y * .9 + Math.sin(t * .19) * .08; e[1] = Math.max(.7, e[1]); a[0] -= x * .8; return { eye: e, at: a, fov: tall ? 58 : 44, roll: -x * .008, near: .2, far: 160 };
      },
      build: [
        function () { /* floor and walls */
          S.fl = E.prog('void main(){vec3 p=vec3(aP.x,0.,aP.z-24.);vW=p;vN=vec3(0,1,0);gl_Position=put(p);}', LIGHT +
            'float bx2(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.))+min(max(q.x,q.y),0.);}' +
            'void main(){gate();DEPTHONLY;float s=state(vW,.16);vec3 e=vW-uEye.xyz;float l=length(e);vec3 v=-e/l,up=vec3(0,1,0);Skin k=wrap(vW.xz*.155,vec3(1,0,0),vec3(0,0,1),up,1.,.55),k2=wrap(vW.zx*.61+.37,vec3(0,0,1),vec3(1,0,0),up,1.,.35);' +
            /* water stands in the low places */
            'float lo=fb(vW.xz*.17+3.)+(.5-k.h)*.10+(fb(vW.xz*.9)-.5)*.16;float pd=smoothstep(.505,.535,lo),dm=smoothstep(.36,.52,lo);vec2 jg=abs(fract(vW.xz/5.+vec2(.5,.1))-.5)*5.;float fw0=fwidth(vW.x)+fwidth(vW.z);float jt=smoothstep(.012+fw0,.0,2.5-max(jg.x,jg.y))*.9*exp(-l*.03);' +
            'float ro=mix(mix(k.a,k2.a,.35),.30,dm*.6);ro=mix(ro*.72,.02,pd);ro=max(ro,jt*.7*(1.-pd));vec3 n=normalize(mix(mix(k.n,k2.n,.35),up,max(pd,dm*.5)));n=normalize(mix(n,up,sat(l*.03)));float rp=pd*.0035;n.xz+=vec2(sin(vW.x*9.+T*1.1+sin(vW.z*7.)),cos(vW.z*8.-T*.9))*rp*exp(-l*.12);' +
            'vec2 u=gl_FragCoord.xy/uRes.xy+n.xz*vec2(.30,.45)*mix(1.,.4,pd);float bl=mix(.0004,.055,ro*ro+.10*ro)*(.6+3./(3.+l*.3));vec3 mr=vec3(0.);float rn=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<12;i++){float z=(float(i)+rn)/12.,t=float(i)*2.4+rn*6.28;mr+=min(1.25*texture(uMirror,u+vec2(cos(t)*.35,sin(t)*1.7)*sqrt(z)*bl).rgb,vec3(1.5));}mr/=12.;' +
            'float f=.10+.90*pow(1.-max(v.y,0.),3.6);vec3 al=mix(k.c,k.c*k2.c*2.6,.4)*mix(1.,.42,dm);al*=.62;al*=1.-.75*jt;float rl=ringl(vW,n),fo=foot(vW,up);float sha=0.;vec3 add=vec3(0.);' +
            /* the dials under the cars */
            'float dial=0.,ic=0.;for(int i=0;i<' + n + ';i++){vec2 q=vW.xz-CA[i].xy;float d=length(q);if(d>5.6)continue;float fw=fwidth(d)*1.2,a=atan(q.y,q.x)+sin(T*.16+float(i)*1.7)*.17;float sh=exp(-sq(d*.52));vec3 b=ry(vec3(q.x,0.,q.y),-yaw(float(i),CA[i].z));float bd=length(max(abs(b.xz)-vec2(1.9,.55),0.));sh=exp(-bd*bd*4.5);' +
            /* every part of the ring throws its own shadow of the car */
            'float m=0.;for(int j=0;j<4;j++){float ja=float(j)*1.5708+.5;vec3 L=ry(vec3(cos(ja)*4.6-CA[i].x,8.6,-9.+sin(ja)*4.6-CA[i].y),-yaw(float(i),CA[i].z));vec2 o=L.xz/L.y;m+=max(smoothstep(.16,-.16,bx2(b.xz+o*.5,vec2(2.15,.72))-.12),smoothstep(.26,-.20,bx2(b.xz+o*1.2+vec2(.35,0.),vec2(1.0,.42))-.2));}sha=max(sha,max(m*.25*.90,sh));' +
            /* and its lamps light the ground before it */
            'float hx=b.x-2.35;if(hx>0.)add+=vec3(1.,.985,.95)*(exp(-sq((b.z-.62)/(.20+hx*.24)))+exp(-sq((b.z+.62)/(.20+hx*.24))))*smoothstep(0.,.9,hx)*exp(-hx*.75)*smoothstep(5.6,3.6,d)*.75;' +
            'dial+=smoothstep(.016+fw,.0,abs(d-3.35))*.9+smoothstep(.008+fw,.0,abs(d-2.72))*.45+smoothstep(.006+fw,.0,abs(d-3.62))*.25;float tk=abs(fract(a*180./PI/3.)-.5)*3.*PI/180.*d;float lg=step(.5,fract(a*180./PI/30.+.05))*0.;float len=abs(fract(a*180./PI/30.+.5)-.5)<.05?.26:.12;dial+=smoothstep(.012+fw,.0,(3.*PI/360.*d-tk))*smoothstep(len*.5+fw,len*.5-fw,abs(d-3.35+len*.5))*.8*smoothstep(26.,8.,l);' +
            'float sc=scanX(float(i));ic+=exp(-sq((b.x-sc)*5.))*smoothstep(1.7,.9,abs(b.z))*step(abs(b.x),2.9)*1.1;float hd=exp(-sq(d-3.35)*90.)*smoothstep(.5,0.,abs(fract((a+T*.35)/6.2832)-.5)-.0);ic+=hd*.9*smoothstep(.36,.5,fract((a+T*.35+float(i))/6.2832));}' +
            'vec3 c=al*(vec3(1.,1.02,1.05)*rl*.42*(1.-sha)+vec3(.96,.98,1.04)*fo*.30+add*(1.-.9*pd)+vec3(.012,.014,.018));c+=mr*f*mix(1.,.55,ro)*(1.+.0*pd)*(1.-.25*sha)+mr*.05*(1.-ro);c*=1.-.55*smoothstep(.75,1.,sha)*(1.-pd);' +
            'c+=vec3(.75,.85,1.)*dial*.30*(1.-.5*sha)*mix(.65+.7*k.h,1.,pd)+ICE*ic*.55*(1.-.6*sha);c+=ICE*(ring(vW)*1.2+4.*s*(1.-s)*.25*s);float gr=smoothstep(.0,.6,touch(vW));vec2 g=abs(fract(vW.xz/.8)-.5)*.8;float gf=fwidth(vW.x)+fwidth(vW.z);c+=ICE*gr*smoothstep(.008+gf,.0,.4-max(g.x,g.y))*.22;oC=vec4(fog(c,vW,.016),1.);}');
          m.fl = E.mesh(G.grid(4, 4, function (s, t) { return [(s - .5) * 60, 0, (.5 - t) * 100]; }));
          S.wl = E.prog('out vec3 vL,vS;out float vR;void main(){vec3 p=aP*iS.xyz;float k=touch(iP.xyz+vec3(0.,1.,0.));p.x-=sign(iP.x)*(k*.9+ring(iP.xyz)*.8)*step(.1,abs(iP.x)-9.);float rise=sat(uClip.w*1.7-abs(iP.z)*.012);p.y=(p.y+iS.y*.5)*rise;vW=vec3(iP.x+p.x,p.y+iP.y+uAt.y*uAt.y*14.*iS.w*step(0.,aP.y),iP.z+p.z);vL=aP*iS.xyz;vS=iS.xyz;vR=iS.w;vN=aN;gl_Position=put(vW);}', LIGHT + 'in vec3 vL,vS;in float vR;void main(){gate();DEPTHONLY;vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);float s=state(vW,.12);float h=vW.y,cl=step(11.,h)*step(vS.y,4.);bool xf=abs(n.x)>.5;float wa=vL.z+vL.x;' +
            /* one tile is one lift of the mould, 2.4 m; every rib was cast by itself, so it takes other boards */
            'float lift=floor(h/2.4),rl0=h1(lift*7.+vR*31.);vec3 cp=vec3(vL.x+vR*17.3+lift*3.7,h+.2*floor(vR*11.+lift*5.),vL.z+vR*9.1+lift*1.9)/2.4;Skin k=skin(cp,n,2.,1.25),k2=skin(vL.zyx*1.45+vR*3.,n.zyx,0.,.6);k2.n=k2.n.zyx;vec3 nn=normalize(k.n+(k2.n-n)*.45);' +
            /* the seam between two lifts, uneven, and the holes of the ties: a cone, some filled with mortar */
            'float jn=abs(fract(h/2.4)-.5)*2.4,fj=fwidth(h),wob=(ns(vec2(wa*9.+vR*40.,lift))-.5)*.02;float jd=1.2-jn+wob*step(jn,1.19);float ln=smoothstep(.013+fj,.002,abs(jd))*(1.-cl);float lip=smoothstep(.05+fj,.015,abs(jd))*(1.-ln)*(1.-cl);float hx=xf?vL.z:vL.x,hy=jn-.62,sy=sign(fract(h/2.4)-.5);float hr=length(vec2(hx,hy)),hf=fwidth(hr),plug=step(.62,h1(lift*13.+vR*57.+sy));float ho=smoothstep(.034+hf,.026,hr)*(1.-cl);float rim=smoothstep(.060+hf,.050,hr)*(1.-ho)*(1.-cl);vec2 hd=vec2(hx,hy*sy)/max(hr,.01);nn=normalize(nn-(xf?vec3(0.,hd.y,hd.x):vec3(hd.x,hd.y,0.))*rim*.55*(1.-plug)+vec3(0.,sign(fract(h/2.4)-.5)*lip*.22,0.));' +
            /* what the years left on it: water that ran from the seams, rust under the ties, a pale bloom of lime, damp at the foot */
            'float fy=step(.6,abs(n.y));vec2 wp=fy>.5?vW.xz:vec2((xf?vW.z:vW.x+vW.z*3.1)+vR*5.,h);float fl=(1.-fract(h/2.4))*2.4;float run=smoothstep(.50,.78,ns(vec2(wp.x*11.,lift*3.+vR*9.))*.6+ns(vec2(wp.x*31.,lift+4.))*.4)*exp(-fl*(.7+1.6*ns(vec2(wp.x*7.,lift+9.))))*(1.-fy);float big=fb(wp*vec2(.55,.28)),mid=fb(wp*vec2(2.6,.7)+7.);float lime=smoothstep(.56,.78,fb(wp*vec2(3.5,.45)+21.))*smoothstep(.45,.62,big);float rust=(1.-plug)*(1.-cl)*step(.35,h1(vR*91.+lift*3.+sy))*exp(-sq(hx/(.018+.014*max(-hy*sy,0.))))*step(hy*sy,0.)*exp(-max(-hy*sy,0.)*3.2);float damp=smoothstep(.75,.0,h-.35*mid-.25*ns(vec2(wp.x*3.,2.)))*(1.-cl);' +
            'float hc=k.o;vec3 al=mix(k.c,k.c*k2.c*2.3,.35)*(.74+.42*rl0)*(.62+.76*big);al*=.42+1.08*k.h;al*=1.-.55*run;al*=1.-(.35-.27*fy)*smoothstep(.52,.72,mid)*(1.-lime);al=mix(al,vec3(.60,.61,.62),lime*.34);al=mix(al,al*vec3(.80,.60,.44),rust*.75);al*=1.-.48*damp;al*=(1.-.78*ln)*mix(1.,.10+.75*plug,ho)*mix(1.,.8,rim*(1.-plug));al*=mix(.72,1.,smoothstep(.3,.95,hc));' +
            /* corners of ribs knocked off here and there */
            'vec3 q0=vS*.5-abs(vL);float ce=xf?q0.z:q0.x,cn=ns(vec2(h*2.3,vR*60.))*.65+ns(vec2(h*9.,vR*90.))*.35,cw=.085*smoothstep(.60,.86,cn);float chip=smoothstep(max(cw,.004),max(cw,.004)*.55,ce+(k2.h-.5)*.02)*step(.004,cw)*(1.-cl);vec3 sd=xf?vec3(0.,0.,sign(vL.z)):vec3(sign(vL.x),0.,0.);nn=normalize(nn+sd*(chip*.8+smoothstep(.022,.004,ce)*.6)+(k2.n-n)*chip*1.4);al=mix(al,vec3(.40,.395,.385)*(.45+1.1*k2.h),chip*.85);' +
            /* the deep places between the ribs keep their dark */
            'float side=1.-abs(dot(n,vec3(step(9.,abs(vW.x-vL.x)),0.,1.-step(9.,abs(vW.x-vL.x)))));float dp=mix(1.,.45,sat(side))*mix(1.,.35,step(.88,vS.z)*step(vS.x,.55)+step(.88,vS.x)*step(vS.z,.55)*step(9.,vS.y));float rl=ringl(vW,nn),fo=foot(vW,nn);vec3 c=al*(vec3(1.,1.02,1.05)*rl*mix(.80,.14,cl)*mix(1.,.7,1.-dp)+vec3(.96,.98,1.04)*fo*.86*dp*smoothstep(-.35,.5,1.2-h*.08)+vec3(.007,.0085,.011));vec3 r=reflect(-v,nn);c+=hall(vW,r,.5)*fres(n,v,.02)*.10*dp;' +
            'float ed=smoothstep(.03,.0,ce);c*=1.+.35*ed*k2.h;float t=touch(vW);c+=ICE*ed*t*.8;c+=ICE*ring(vW)*.5;oC=vec4(fog(c,vW,.017),1.);}');
          var P = [], Z = []; [-1, 1].forEach(function (s) { for (var z = 12; z > -46; z -= 1.7) { P.push(s * (12.4 - (r() < .3 ? .35 : 0)), 0, z, 0); Z.push(.9, 26, 1.02, r()); P.push(s * 13.3, 0, z - .85, 0); Z.push(.5, 26, .9, r()); } }); for (var x = -13; x < 14; x += 1.7) { P.push(x, 0, -46, 0); Z.push(1.02, 26, .9, r()); P.push(x + .85, 0, -47, 0); Z.push(.9, 26, .5, r()); }
          /* the roof: a slab on deep beams, with a pipe or two */
          P.push(0, 12.6, -17, 0); Z.push(30, .3, 64, .5); for (var z = 12; z > -46; z -= 4) { P.push(0, 11.9, z - .09, 0); Z.push(26, .75, .42, r()); } [-8.2, 8.2].forEach(function (x) { P.push(x, 11.6, -17, 0); Z.push(.34, .34, 62, r()); });
          m.wl = E.mesh(G.box(.02), { iP: P, iS: Z });
        },
        function () { /* the lamp, its cords, the two reading heads */
          S.lp = E.prog('uniform float uK;out float vI;void main(){vec3 p=aP;float a=T*.1;if(uK<.5){p=vec3(p.x,p.y,p.z);p.y+=sin(atan(aP.z,aP.x)*2.+T*.7)*.05*(1.+touch(vec3(0.,8.6,-9.))*.8);p+=vec3(0.,8.6,-9.);}vI=uK;p.y+=uAt.y*uAt.y*8.;vW=p;vN=aN;vU=aU;gl_Position=put(p);}', LIGHT + 'in float vI;void main(){gate();DEPTHONLY;vec3 n=normalize(vN);vec3 c=vec3(1.,1.03,1.09)*3.4*smoothstep(-.9,.2,-n.y+.55);if(n.y>.55)c=vec3(.05);if(vI>.5)c=vec3(.05,.055,.06)*(.4+ringl(vW,n));if(vI>1.5)c=vec3(1.,1.02,1.06)*2.2;c+=ICE*ring(vW)*2.;oC=vec4(fog(c,vW,.006),1.);}');
          m.lp = E.mesh(G.torus(4.6, .075, 160, 12, .9)); var L = []; for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283; L.push(G.move(G.box(0), [.016, 8, .016], [Math.cos(a) * 4.6, 12.7, -9 + Math.sin(a) * 4.6])); } [-3.5, 3.5].forEach(function (x) { L.push(G.move(G.box(0), [.07, 7.4, .07], [x, 8.75, -1.4])); }); m.cd = E.mesh(G.join(L));
          m.ft = E.mesh(G.join([G.move(G.box(0), [.05, .05, 57], [11.25, .03, -16.4]), G.move(G.box(0), [.05, .05, 57], [-11.25, .03, -16.4]), G.move(G.box(0), [22.5, .05, .05], [0, .03, -44.8])]));
          S.hd = E.prog(arr + 'out vec3 vL,vO;void main(){vec3 c=iP.xyz;c.y+=sin(T*.7+iP.w)*.12+uAt.y*uAt.y*7.;float sx=iP.w>.5?1.:0.;float a=yaw(sx,CA[int(sx)].z);vec3 tg=vec3(CA[int(sx)].x,.6,CA[int(sx)].y)+ry(vec3(scanX(sx),0.,0.),a);vec3 z=normalize(tg-c),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);mat3 M=mat3(x,y,z);vL=aP;vO=aP;vW=M*(aP*.46)+c;vN=M*aN;gl_Position=put(vW);}', LIGHT + 'in vec3 vL,vO;void main(){gate();DEPTHONLY;vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);vec3 p=normalize(vO);float d=acos(clamp(p.z,-1.,1.));vec3 r=reflect(-v,n);Skin k=skin(vO*.9,n,0.,.10);vec3 c=vec3(.62,.63,.65)*(.92+.16*k.h)*(vec3(1.,1.02,1.05)*ringl(vW,k.n)*.30+foot(vW,k.n)*.30+vec3(.020,.022,.026)*(1.2+n.y))+hall(vW,reflect(-v,k.n),.10)*(.06+.8*fres(n,v,.04));{float sc=min(length(p.xy-vec2(.55,.45)),length(p.xy-vec2(-.55,.45)));c*=1.-.7*smoothstep(.045,.035,sc)*step(p.z,.8);c+=.10*smoothstep(.06,.05,sc)*smoothstep(.04,.05,sc)*step(p.z,.8);}c*=1.-.75*smoothstep(.018,.0,abs(d-1.05));c*=1.-.6*smoothstep(.012,.0,abs(p.y))*step(1.05,d);float ap=smoothstep(.62,.60,d);c=mix(c,vec3(.01,.012,.015),ap);c+=vec3(.75,.88,1.)*(smoothstep(.03,.0,abs(d-.46))*1.6+smoothstep(.26,.05,d)*5.)*(.8+.2*sin(T*3.));oC=vec4(fog(c,vW,.012),1.);}');
          m.hd = E.mesh(G.sphere(40, 28), { iP: [-3.5, 4.55, -1.4, 0, 3.5, 4.55, -1.4, 1] });
          /* the sheets of light */
          S.bm = E.prog(arr + 'out float vK;void main(){float sx=iP.w;vec3 c=iP.xyz;c.y+=sin(T*.7+iP.w)*.12+uAt.y*uAt.y*7.;float a=yaw(sx,CA[int(sx)].z);vec3 f=vec3(CA[int(sx)].x,0.,CA[int(sx)].y)+ry(vec3(scanX(sx)+iS.x*.05,.02,(aP.x-.5)*2.5),a);vec3 p=mix(c+normalize(f-c)*.44,f,aP.y);vK=iS.x;vW=p;vU=aP.xy;vN=vec3(0,1,0);gl_Position=put(p);}', LIGHT + 'in float vK;void main(){gate();float n=ns(vec2(vU.x*30.+T*.3,T*.4+vK))*.5+ns(vec2(vU.x*90.,T*.3))*.5;float a=(.30+.75*n)*smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*mix(1.,.10,vU.y)*.060;float e=smoothstep(.012,.0,min(vU.x,1.-vU.x))*.10;oC=vec4(mix(vec3(1.),ICE,.45)*(a+e)*smoothstep(.86,.40,vU.y),0.);}');
          var ip = [], is = []; for (i = 0; i < 2; i++) for (var j = -2; j <= 2; j++) { ip.push(i ? 3.5 : -3.5, 4.55, -1.4, i); is.push(j, 0, 0, 0); } m.bm = E.mesh({ p: [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], u: [0, 0, 1, 0, 0, 1, 1, 1], i: [0, 1, 2, 1, 3, 2] }, { iP: ip, iS: is });
        },
        function () { /* the cars */
          var car = unpack(data);
          function some(from, to) { var o = { iP: [], iS: [] }; CARS.slice(from, to).forEach(function (c, i) { o.iP.push(c[0], 0, c[1], c[2]); o.iS.push(from + i, c[3], 0, 0); }); return o; }
          var nr = small ? 2 : 5; m.car = E.mesh(car[0], some(0, nr)); m.far = E.mesh(car[1], some(nr, n)); m.low = E.mesh(car[1], some(0, n));
          m.cov = E.mesh({ p: car[0].p, n: car[0].n, u: car[0].u, i: car[0].glass }, some(0, nr));
          var CV = arr + 'out vec3 vO,vM;flat out vec4 vI;flat out float vK;void main(){' + PLACE + 'float b=sat(uClip.w*1.6-id*.08);vO=aP;vM=aN;vK=aU.x;vI=vec4(id,iP.w,iS.y,b);vN=ry(aN,a);vU=aU;vW=ry(aP,a)+c0;vW.y+=(1.-b)*3.;gl_Position=put(vW);if(b<.01)gl_Position=vec4(2.);}';
          S.car = E.prog(CV, LIGHT + 'in vec3 vO,vM;flat in vec4 vI;flat in float vK;' +
            'float line(float d,float w){float f=fwidth(d)*.9;return smoothstep(w+f,w-f*.2,abs(d));}' +
            'void main(){gate();DEPTHONLY;vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);if(dot(n,v)<0.&&vK<9.5)n=-n;float K=floor(vK+.5),i=vI.x,l=distance(vW,uEye.xyz),ao=vU.y,ao2=mix(.25+.75*ao,1.,smoothstep(.2,.95,ao));float close=smoothstep(12.,3.,l);' +
            /* colour, how rough, how much of a mirror it is head on, and whether the mirror is coloured */
            'float sh=vI.z;vec3 pc=mix(vec3(.007,.0075,.009),vec3(.80,.81,.83),smoothstep(.45,1.,sh));float met=0.;if(abs(sh-.5)<.2){pc=vec3(.30,.315,.34);met=1.;}else if(sh>.05&&sh<.3){pc=vec3(.035,.042,.055);met=.7;}' +
            'vec3 al=pc;float ro=.035,f0=.045,mt=0.;if(K==1.){al=vec3(.004,.005,.006);f0=.06;ro=.008;}else if(K==2.){al=vec3(.010);ro=.03;}else if(K==3.){al=vec3(.020,.021,.023);ro=.45;f0=.035;}else if(K==4.){al=vec3(.62,.63,.65);ro=.05;mt=1.;}else if(K==5.){al=vec3(.20,.205,.215)*mix(.45,1.,close);ro=.16;mt=1.;}else if(K==6.){al=vec3(.62,.63,.65);ro=.30;mt=1.;}else if(K==7.){al=vec3(.022,.022,.023);ro=.7;f0=.03;}else if(K==8.){al=vec3(.34,.33,.32);ro=.28;mt=1.;}else if(K==9.){al=vec3(.012);ro=.4;}else if(K==14.){al=mix(pc,vec3(.3),.3);ro=.06;}' +
            'vec3 lu=vec3(1.,1.02,1.05)*ringl(vW,n)*.44+vec3(.96,.98,1.04)*foot(vW,n)*.40+vec3(.020,.022,.026)*(1.+n.y);lu+=vec3(.115,.12,.13)*smoothstep(.25,-.55,n.y)*smoothstep(.12,.5,vO.y);lu+=vec3(1.,1.02,1.05)*max(dot(n,normalize(vec3(-sign(vW.x)*.5,.9,.6))),0.)*.34;lu*=ao2;' +
            'vec3 nc=n,r=reflect(-v,n);if(K==0.){vec3 op=vec3(ns(vO.xy*46.),ns(vO.zy*46.+4.),ns(vO.xz*46.+8.))-.5;nc=normalize(n+op*.008*close);r=reflect(-v,nc);}' +
            'if(K==7.){vec2 wq=vO.xy-vec2(vO.x>0.?1.535:-1.375,.345);float wr=length(wq),wa=atan(wq.y,wq.x);al*=1.-.6*step(.325,wr)*step(.36,abs(fract(wa*13.+abs(vO.z)*22.)-.5))*close;al+=.02*smoothstep(.0035,.001,abs(abs(wr-.29)-.012))*close;}' +
            'float F=fres(nc,v,f0),so=smoothstep(.02,.55,ao);vec3 hs=hall(vW,r,ro);vec3 c;' +
            /* metal shows only what it mirrors; paint has metal flakes under a coat of lacquer that mirrors by itself */
            'if(mt>.5)c=al*hs*1.25*so+al*lu*(K>4.5?.55:.18)+hs*F*.25*so;else{c=al*lu*(1.-.55*met);if(K==0.){vec3 hr=hall(vW,r,.42)+vec3(.085,.088,.095)*smoothstep(-1.2,.1,r.y);c+=hr*pc*mix(.22,1.15,met)*so;if(sh<.9){vec3 cl=floor(vO*300.);vec3 fn=normalize(n+(vec3(h3(cl),h3(cl+7.),h3(cl+13.))-.5)*.9);vec3 kl=normalize(vec3(0.,8.6,-9.)-vW);c+=vec3(.8,.9,1.)*pow(max(dot(reflect(-v,fn),kl),0.),40.)*smoothstep(6.,2.5,l)*.25*so;}}' +
            'c+=hs*(F*(K==0.?1.35:1.)+(K==0.?.035:0.))*so*(1.-ro*.6);if(K==1.)c+=vec3(.030,.036,.046)*pow(1.-max(dot(n,v),0.),3.);}' +
            'if(K==9.){vec2 g=abs(fract(vec2(vO.z,vO.y)/.018)-.5);c*=mix(1.,.45+1.1*step(.36,max(g.x,g.y)),close);}' +
            /* lamps */
            'if(K==10.)c=vec3(.93,.97,1.05)*(.5+2.6*pow(max(vM.x,0.),2.)+.8*ao);if(K==11.)c=vec3(.95,.98,1.05)*3.4;if(K==13.)c=vec3(.90,.96,1.05)*1.5;if(K==12.)c=vec3(.95,.97,1.03)*1.1;' +
            /* light that measures: a sheet of it on the paint, and the lines that the pointer and the wave leave there */
            'float lamp=step(9.5,K)*step(K,13.5);float s=state(vW,.45),x=vO.x;if(i<1.5){float d=x-scanX(i);c+=ICE*(exp(-sq(d*70.))*2.4+exp(-sq(d*7.))*.10*step(d,0.))*(1.-lamp)*(K==7.?.4:1.);}' +
            'vec2 g=abs(fract(vec2(vO.x,mix(vO.y,vO.z,step(.8,abs(vM.y))))/.10)-.5)*.10,gw=fwidth(vO.xy)+fwidth(vO.zz)*.5;float ln=max(smoothstep(.0012+gw.x,.0,.05-g.x),smoothstep(.0012+gw.y,.0,.05-g.y)*.7);ln*=smoothstep(.06,.015,max(gw.x,gw.y));c+=ICE*ln*s*.38*(1.-lamp)*step(K,1.5);c+=ICE*4.*s*(1.-s)*.12*(1.-lamp);' +
            'c+=ICE*ring(vW)*.6;oC=vec4(fog(c,vW,.010),1.);}');
          S.cov = E.prog(CV, LIGHT + 'in vec3 vO,vM;flat in vec4 vI;flat in float vK;void main(){gate();vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);if(dot(n,v)<0.)discard;vec3 c=hall(vW,reflect(-v,n),.01)*(fres(n,v,.045)*.9);oC=vec4(c*exp(-distance(vW,uEye.xyz)*.01),0.);}');
          /* points that rise where the light reads the body */
          var q = [], N = small ? 1500 : 6000, b = car[0]; for (var i = 0; i < N; i++) { var j = r() * b.u.length / 2 | 0; if (b.u[j * 2] > 1.5) { i--; continue; } q.push(b.p[j * 3], b.p[j * 3 + 1], b.p[j * 3 + 2], i % 2 + r() * .98); }
          m.pt = E.points(q);
          S.pt = E.prog(arr + 'out float vA;void main(){int c=int(iP.w);float h=fract(iP.w),a=yaw(float(c),CA[c].z),sc=scanX(float(c));float since=iP.x-sc;float ag=since/2.4;vec3 p=iP.xyz;float on=step(0.,ag)*step(ag,1.);float e=ag*ag;p.y+=e*(1.2+2.2*h)+ag*.05;p.x+=(ns(vec2(h*90.,ag*2.+T*.2))-.5)*ag*1.4;p.z+=(ns(vec2(h*70.+9.,ag*2.+T*.2))-.5)*ag*1.4;vW=ry(p,a)+vec3(CA[c].x,0.,CA[c].y);vA=on*smoothstep(1.,.2,ag)*(.4+.6*h1(h*77.));vN=vec3(0,1,0);vU=vec2(0.);gl_Position=put(vW);gl_PointSize=on*clamp(uRes.y/720.*(14.+16.*h)/gl_Position.w,1.,9.);if(on<.5)gl_Position=vec4(2.);}', LIGHT + 'in float vA;void main(){gate();float d=length(gl_PointCoord-.5);oC=vec4(mix(ICE,vec3(1.),.45)*vA*smoothstep(.5,.1,d)*1.1,0.);}');
          /* dust in the light of the hall */
          var u = []; for (i = 0; i < (small ? 260 : 900); i++) u.push((r() - .5) * 24, r() * 9, 10 - r() * 40, r()); m.du = E.points(u);
          S.du = E.prog('out float vA;void main(){vec3 p=iP.xyz;p+=vec3(sin(T*.1+iP.w*40.),sin(T*.13+iP.w*70.),cos(T*.09+iP.w*50.))*.7;float k=touch(p);p.y+=k*1.2;vW=p;vN=vec3(0,1,0);vU=vec2(0.);gl_Position=put(p);vA=(.10+.8*k)*(.4+iP.w);gl_PointSize=clamp(uRes.y/720.*(12.+22.*iP.w)/gl_Position.w,1.,7.);}', LIGHT + 'in float vA;void main(){gate();float d=length(gl_PointCoord-.5);oC=vec4(vec3(.75,.87,1.)*vA*smoothstep(.5,.0,d),0.);}');
        }],
      draw: function (ps) {
        E.two(true); E.paint(S.wl, m.wl); E.paint(S.lp, m.lp, { uK: 0 }); E.paint(S.lp, m.cd, { uK: 1 }); E.paint(S.lp, m.ft, { uK: 2 }); E.paint(S.hd, m.hd); if (ps) E.paint(S.car, m.low); else { E.paint(S.car, m.car); E.paint(S.car, m.far); } if (!ps) E.paint(S.fl, m.fl);
        E.add(); if (!ps) { E.paint(S.cov, m.cov); E.paint(S.bm, m.bm); E.paint(S.pt, m.pt); E.paint(S.du, m.du); } E.solid();
      }
    };
  }); };
})();
