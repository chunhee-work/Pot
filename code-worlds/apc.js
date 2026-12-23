/* Autopilotclaim: a dark hall where cars are read by light. Black, white and a little ice blue.
   Every car is one drawn shape, split into panels. It rests as a net of light with the finished car appearing where the pointer goes (and the other
   way round after the wave), its panels lift off near the pointer, the sheet of light from the two heads runs over the body and points rise from it. */
(function () {
  var C = window.__code; if (!C) return; var G = C.G, V = C.V;
  /* a smooth curve through (x, y) pairs, no overshoot */
  function curve(k) { var n = k.length, m = [], d = []; for (var i = 0; i < n - 1; i++) d.push((k[i + 1][1] - k[i][1]) / (k[i + 1][0] - k[i][0])); for (i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return function (x) { x = Math.max(k[0][0], Math.min(k[n - 1][0], x)); var i = 0; while (i < n - 2 && x > k[i + 1][0]) i++; var h = k[i + 1][0] - k[i][0], t = (x - k[i][0]) / h, a = t * t * (3 - 2 * t); return k[i][1] * (1 - a) + k[i + 1][1] * a + h * t * (1 - t) * ((1 - t) * m[i] - t * m[i + 1]); }; }
  /* the car, front to +x, metres */
  var deck = curve([[-2.44, .93], [-2.36, 1.02], [-2.1, 1.055], [-1.6, 1.05], [-.6, 1.02], [.95, 1.0], [1.45, .945], [2.0, .84], [2.3, .735], [2.42, .66]]),
    roof = curve([[-2.44, .9], [-2.0, 1.03], [-1.75, 1.10], [-1.2, 1.29], [-.65, 1.405], [-.15, 1.435], [.25, 1.385], [.75, 1.19], [1.14, .985], [1.4, .94], [2.42, .6]]),
    wide = curve([[-2.44, .74], [-2.3, .85], [-2.0, .915], [-1.45, .955], [-.6, .935], [.4, .935], [1.45, .96], [1.95, .915], [2.25, .81], [2.42, .66]]),
    belt = curve([[-2.44, .90], [-2.0, .985], [-1.2, .985], [.6, .925], [1.4, .87], [2.0, .775], [2.42, .62]]),
    under = curve([[-2.44, .36], [-2.2, .24], [-1.8, .19], [1.9, .18], [2.2, .20], [2.42, .24]]);
  function sec(x, v) { /* v 0 below in the middle … .6 the belt … .82 the edge of the roof … 1 the middle of the roof */
    var g = under(x), w = wide(x), b = belt(x), t = Math.max(roof(x), deck(x)), k = C.sm(.0, .22, roof(x) - deck(x)), e = C.lerp(w * .80, .595, k), te = C.lerp(t - .035, t - .075, k), f = Math.max(0, 1 - Math.abs(x) / 1.2);
    var P = [[0, g, 0], [.12, g, w * .84], [.2, g + .06, w * .955], [.33, .43, w * .965 - .018 * f], [.45, .66, w * .985], [.53, .80, w], [.6, b, w * .945], [.62, b + .012, w * .925], [.80, te, e], [.84, te + (t - te) * .55, e * .93], [.92, t - .008, e * .55], [1, t, 0]];
    for (var i = 0; i < P.length - 2 && v > P[i + 1][0]; i++); var u = (v - P[i][0]) / (P[i + 1][0] - P[i][0]), a = P[Math.max(0, i - 1)], c = P[i], d = P[i + 1], h = P[Math.min(P.length - 1, i + 2)];
    function s(j) { var m0 = (d[j] - a[j]) / (d[0] - a[0] || 1) * (d[0] - c[0]), m1 = (h[j] - c[j]) / (h[0] - c[0] || 1) * (d[0] - c[0]); if (i === 6 || i === 7) { m0 = m1 = d[j] - c[j]; } return (2 * u * u * u - 3 * u * u + 1) * c[j] + (u * u * u - 2 * u * u + u) * m0 + (3 * u * u - 2 * u * u * u) * d[j] + (u * u * u - u * u) * m1; }
    return [s(1), s(2)]; }
  function body(x, v, sd) { var q = sec(x, v), y = q[0], z = q[1], nose = x > 1.7 ? C.sm(1.7, 2.42, x) : 0, tail = x < -1.7 ? C.sm(-1.7, -2.44, x) : 0; x += nose * (.10 * Math.exp(-Math.pow((y - .50) / .16, 2)) - .24 * Math.pow(z / .8, 2)); x -= tail * (.05 * Math.exp(-Math.pow((y - .62) / .2, 2)) - .10 * Math.pow(z / .8, 2)); return [x, y, z * sd]; }

  var PN = []; /* panels: range along, range around, where they go when the car comes apart */
  function panels(small) {
    var list = [], q = small ? .6 : 1; PN = [];
    function add(x0, x1, v0, v1, nx, nv, dir) { [1, -1].forEach(function (s) { var id = PN.length; PN.push([dir[0], dir[1], dir[2] * s]); var g = G.grid(Math.max(2, nx * q | 0), Math.max(2, nv * q | 0), function (a, b) { return body(C.lerp(x0, x1, a), C.lerp(v0, v1, b), s); }); for (var i = 0; i < g.p.length / 3; i++) { if (s > 0) { g.n[i * 3] *= 1; } g.u[i * 2] = C.lerp(x0, x1, g.u[i * 2]); g.u[i * 2 + 1] = C.lerp(v0, v1, g.u[i * 2 + 1]) * .98 + .01 + id; } if (s < 0) for (i = 0; i < g.n.length; i++) g.n[i] *= -1; list.push(g); }); }
    add(1.02, 1.98, .6, 1, 22, 14, [.35, 1, .25]);          /* bonnet */
    add(1.98, 2.42, .2, 1, 22, 56, [1, .15, .12]);          /* front */
    add(.98, 1.98, .2, .6, 26, 22, [.45, .1, 1]);           /* front wing */
    add(-.16, .98, .2, .8, 26, 30, [.12, .12, 1.15]);       /* front door */
    add(-1.12, -.16, .2, .8, 22, 30, [-.12, .12, 1.15]);    /* back door */
    add(-1.98, -1.12, .2, .8, 24, 30, [-.45, .1, 1]);       /* back wing */
    add(-2.44, -1.98, .2, 1, 22, 56, [-1, .15, .12]);       /* tail */
    add(-1.98, 1.02, .8, 1, 60, 10, [-.05, 1.25, .1]);      /* roof and glass */
    add(-2.44, 2.42, 0, .2, 40, 6, [0, -.12, 0]);           /* floor */
    /* closing the two ends */
    [[2.42, 1], [-2.44, -1]].forEach(function (E) { [1, -1].forEach(function (s) { var id = PN.length; PN.push(E[1] > 0 ? [1, .15, .12 * s] : [-1, .15, .12 * s]); var g = G.grid(18, 60, function (a, b) { var p = body(E[0], b, s), k = 1 - a, cy = .52; return [p[0] + E[1] * .012 * (1 - k * k), cy + (p[1] - cy) * k, p[2] * k]; }); for (var i = 0; i < g.p.length / 3; i++) { g.u[i * 2] = E[0]; g.u[i * 2 + 1] = g.u[i * 2 + 1] * .98 + .01 + id; g.n[i * 3] = E[1]; g.n[i * 3 + 1] *= .15; g.n[i * 3 + 2] = .0; } list.push(g); }); });
    return G.join(list);
  }
  function turnX(m) { /* from standing to lying on its side: y -> z */ var p = m.p, n = m.n; for (var i = 0; i < p.length; i += 3) { var y = p[i + 1]; p[i + 1] = -p[i + 2]; p[i + 2] = y; y = n[i + 1]; n[i + 1] = -n[i + 2]; n[i + 2] = y; } return m; }
  function wheel() { /* u.x: 0 tyre, 1 metal, 2 brake */
    var L = [], tyre = G.lathe([[.235, -.105], [.30, -.112], [.345, -.10], [.362, -.06], [.366, 0], [.362, .06], [.345, .10], [.30, .112], [.245, .108], [.238, .07]], 56), rim = G.lathe([[.238, .02], [.243, .098], [.232, .104], [.222, .09], [.218, .0]], 48), hub = G.lathe([[.052, .02], [.05, .07], [.03, .082], [.001, .084]], 20), disc = G.lathe([[.17, -.02], [.17, .0], [.001, .001]], 32);
    L.push(G.move(tyre, 1, [0, 0, 0], 0, [0, 0]), G.move(rim, 1, [0, 0, 0], 0, [1, 0]), G.move(hub, 1, [0, 0, 0], 0, [1, 0]), G.move(disc, 1, [0, 0, 0], 0, [2, 0]));
    for (var i = 0; i < 10; i++) { var a = i / 10 * 6.2832 + (i % 2 ? .12 : -.12), sp = G.grid(6, 4, function (s, t) { var r = C.lerp(.04, .226, s), w = C.lerp(.016, .026, s) * (1 - 2 * t), h = .074 - .02 * s + .012 * Math.sin(s * 3.1) - Math.abs(1 - 2 * t) * .02; return [r, h, w]; }); L.push(G.move(sp, 1, [0, 0, 0], a, [1, 0])); }
    return turnX(G.join(L)); }
  var CARS = [[-5.0, 1.0, -.74, 0], [5.0, 1.0, -2.40, 1], [-5.3, -8.6, -.62, .5], [5.3, -8.6, -2.52, .12], [0, -14.8, -1.05, .85], [-6.2, -20, -.6, 1], [6.2, -20, -2.54, .55]];

  C.world('apc', function (E) {
    var S = {}, m = {}, small = E.small, r = C.rng(41), n = CARS.length;
    var arr = 'const vec4 CA[' + n + ']=vec4[' + n + '](' + CARS.map(function (c) { return 'vec4(' + c.map(function (v) { return v.toFixed(3); }).join() + ')'; }).join() + ');float yaw(float i,float a){return a+sin(T*.16+i*1.7)*.17;}vec3 ry(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}float scanX(float i){return mix(2.9,-2.9,smoothstep(0.,1.,fract(T*.135+i*.37)*1.25));}';
    var LIGHT = arr + 'const vec3 ICE=vec3(.42,.70,1.);' +
      /* the hall as a surface sees it: the ring, long lamps over each car, the ribs at the sides */
      'vec3 hall(vec3 p,vec3 d,float r){vec3 c=vec3(.006,.008,.011)+vec3(.018,.021,.026)*smoothstep(-.2,.6,d.y);if(d.y>.02){vec3 h=p+d*((8.6-p.y)/d.y);float q=length(h.xz-vec2(0.,-9.));c+=vec3(1.,1.04,1.1)*4.5*smoothstep(.55+r*4.,.12,abs(q-4.6))/(1.+r*4.);vec3 k=p+d*((5.4-p.y)/d.y);float b=exp(-sq((abs(k.x)-3.4)/(.55+r*2.)))+.9*exp(-sq((abs(k.x)-7.2)/(.5+r*2.)));b*=smoothstep(7.,2.,abs(k.z-p.z));c+=vec3(.92,.97,1.05)*b*1.25;}' +
      'float sd=smoothstep(.35,.9,abs(d.x))*smoothstep(-.05,.1,d.y)*smoothstep(.75,.2,d.y);float tt=(12.5*sign(d.x)-p.x)/(d.x+sign(d.x)*1e-3);float z=p.z+d.z*tt;float st=smoothstep(.42+r,.30-r*.3,abs(fract(z/1.7)-.5));c+=vec3(.16,.175,.20)*sd*st*1.6;return c;}' +
      'vec3 fog(vec3 c,vec3 w,float k){float l=distance(w,uEye.xyz);return mix(c,vec3(.0012,.0016,.0022)+vec3(.006,.0085,.012)*exp(-sq((w.y-1.)*.28)),1.-exp(-l*k));}';
    var PLACE = 'float id=iS.x;float a=yaw(id,iP.w);vec3 c0=iP.xyz;float k=touch(c0+vec3(0.,.8,0.));float ap=uAt.y*uAt.y;';
    return {
      acc: [.55, .78, 1], mirror: 0, reach: 20, span: 60, look: { bloom: .16, exp: 1.12, ao: .75, aoR: .55 },
      cam: function (P, t, x, y, asp) {
        var tall = asp < 1, u = (P + 1) / 2, e = C.path(tall ? [[0, 8.5, 19], [0, 4.4, 16.6], [0, 3.1, 15.6], [0, 2.4, 6], [0, 5.5, -10]] : [[-3, 7.2, 17], [-1.4, 3.4, 13.4], [0, 2.35, 11.6], [.5, 1.9, 4.5], [0, 5.6, -10]], u), a = C.path(tall ? [[0, 3, -8], [0, 3.4, -8], [0, 3.9, -8], [0, 4, -18], [0, 13, -30]] : [[0, 2, -8], [0, 2.7, -8], [0, 3.1, -8], [0, 3.6, -18], [0, 13, -30]], u);
        e[0] += x * 2.3 + Math.sin(t * .13) * .3; e[1] += y * .9 + Math.sin(t * .19) * .08; e[1] = Math.max(.7, e[1]); a[0] -= x * .8; return { eye: e, at: a, fov: tall ? 58 : 44, roll: -x * .008, near: .2, far: 160 };
      },
      build: [
        function () { /* floor and walls */
          S.fl = E.prog('void main(){vec3 p=vec3(aP.x,0.,aP.z-24.);vW=p;vN=vec3(0,1,0);gl_Position=put(p);}', LIGHT +
            'void main(){gate();DEPTHONLY;float s=state(vW,.16);vec3 e=vW-uEye.xyz;float l=length(e);vec3 v=-e/l;float wr=fb(vW.xz*.55),w2=fb(vW.xz*2.3+7.),mk=smoothstep(.42,.72,wr);vec2 u=gl_FragCoord.xy/uRes.xy;vec2 bn=vec2(ns(vW.xz*3.1)-.5,ns(vW.xz*3.1+9.)-.5)*(.006+.010*mk);float bl=(.0016+.0075*mk)*(1.+3./(1.+l*.2));vec3 mr=vec3(0.);for(int i=0;i<9;i++){float k=float(i)-4.5+h2(gl_FragCoord.xy+fract(T)*37.);mr+=texture(uMirror,u+bn+vec2(sin(k*2.4)*bl*.5,k*bl)).rgb;}mr/=9.;' +
            'float f=pow(1.-max(v.y,0.),3.);vec3 c=vec3(.0065,.0075,.009)*(.6+w2)+mr*mix(.30,.85,f)*(1.-.45*mk)*(.75+.5*w2);' +
            /* the dials under the cars */
            'float dial=0.,ic=0.;for(int i=0;i<' + n + ';i++){vec2 q=vW.xz-CA[i].xy;float d=length(q);if(d>4.4)continue;float fw=fwidth(d)*1.2,a=atan(q.y,q.x)+sin(T*.16+float(i)*1.7)*.17;float sh=exp(-sq(d*.52));vec3 b=ry(vec3(q.x,0.,q.y),-yaw(float(i),CA[i].z));float bd=length(max(abs(b.xz)-vec2(1.9,.55),0.));sh=exp(-bd*bd*4.5);c*=1.-.86*sh;' +
            'dial+=smoothstep(.016+fw,.0,abs(d-3.35))*.9+smoothstep(.008+fw,.0,abs(d-2.72))*.45+smoothstep(.006+fw,.0,abs(d-3.62))*.25;float tk=abs(fract(a*180./PI/3.)-.5)*3.*PI/180.*d;float lg=step(.5,fract(a*180./PI/30.+.05))*0.;float len=abs(fract(a*180./PI/30.+.5)-.5)<.05?.26:.12;dial+=smoothstep(.012+fw,.0,(3.*PI/360.*d-tk))*smoothstep(len*.5+fw,len*.5-fw,abs(d-3.35+len*.5))*.8*smoothstep(26.,8.,l);' +
            'float sc=scanX(float(i));ic+=exp(-sq((b.x-sc)*5.))*smoothstep(1.7,.9,abs(b.z))*step(abs(b.x),2.9)*1.1;float hd=exp(-sq(d-3.35)*90.)*smoothstep(.5,0.,abs(fract((a+T*.35)/6.2832)-.5)-.0);ic+=hd*.9*smoothstep(.36,.5,fract((a+T*.35+float(i))/6.2832));}' +
            'c+=vec3(.75,.85,1.)*dial*.34+ICE*ic*.75;c+=ICE*(ring(vW)*1.2+4.*s*(1.-s)*.25*s);float gr=smoothstep(.0,.6,touch(vW));vec2 g=abs(fract(vW.xz/.8)-.5)*.8;float gf=fwidth(vW.x)+fwidth(vW.z);c+=ICE*gr*smoothstep(.008+gf,.0,.4-max(g.x,g.y))*.22;c*=1.-.0*l;oC=vec4(fog(c,vW,.018),1.);}');
          m.fl = E.mesh(G.grid(4, 4, function (s, t) { return [(s - .5) * 60, 0, (.5 - t) * 100]; }));
          S.wl = E.prog('out vec3 vL,vS;out float vR;void main(){vec3 p=aP*iS.xyz;float k=touch(iP.xyz+vec3(0.,1.,0.));p.x-=sign(iP.x)*(k*.9+ring(iP.xyz)*.8)*step(.1,abs(iP.x)-9.);float rise=sat(uClip.w*1.7-abs(iP.z)*.012);p.y=(p.y+iS.y*.5)*rise;vW=vec3(iP.x+p.x,p.y+iP.y+uAt.y*uAt.y*14.*iS.w*step(0.,aP.y),iP.z+p.z);vL=aP*iS.xyz;vS=iS.xyz;vR=iS.w;vN=aN;gl_Position=put(vW);}', LIGHT + 'in vec3 vL,vS;in float vR;void main(){gate();DEPTHONLY;vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);float s=state(vW,.12);float h=vW.y;float gr=ns(vec2(vW.z*6.+vR*50.,h*.35))*.6+ns(vec2(vW.z*38.,h*1.3))*.4;vec3 r=reflect(-v,n);vec3 l1=normalize(vec3(0.,8.6,-9.)-vW);float df=max(dot(n,l1),0.)/(1.+distance(vW,vec3(0.,8.6,-9.))*.05);float up=exp(-sq((h-3.8)*.20));float seam=smoothstep(.0,.42,abs(vL.z)/vS.z);vec3 c=vec3(.020,.023,.028)*(.35+.9*gr)*(df*1.1+up*1.1)*mix(1.,.22,seam*step(.5,abs(n.x)));c*=exp(-max(h-5.,0.)*.16);c+=hall(vW,normalize(r+(gr-.5)*.12),.35)*(.06+.30*fres(n,v,.05))*exp(-max(h-4.,0.)*.12);' +
            'vec3 q=vS*.5-abs(vL);float ed=smoothstep(.035,.0,min(q.x,q.z));c+=vec3(.6,.72,.9)*ed*(.012+.10*up);float t=touch(vec3(vW.x,vW.y,vW.z));c+=ICE*ed*t*.8;float ln=smoothstep(.03,.0,abs(fract(h/2.4)-.5)*2.4-.0);c*=1.-.35*ln;c*=1.-smoothstep(9.,17.,h);c+=ICE*ring(vW)*.5;c+=ICE*smoothstep(.05,.0,abs(h-mod(T*1.1+vR*9.,26.)))*.35*step(.72,vR);oC=vec4(fog(c,vW,.020),1.);}');
          var P = [], Z = []; [-1, 1].forEach(function (s) { for (var z = 12; z > -46; z -= 1.7) { P.push(s * (12.4 - (r() < .3 ? .35 : 0)), 0, z, 0); Z.push(.9, 26, 1.02, r()); P.push(s * 13.3, 0, z - .85, 0); Z.push(.5, 26, .9, r()); } }); for (var x = -13; x < 14; x += 1.7) { P.push(x, 0, -46, 0); Z.push(1.02, 26, .9, r()); P.push(x + .85, 0, -47, 0); Z.push(.9, 26, .5, r()); }
          
          m.wl = E.mesh(G.box(.02), { iP: P, iS: Z });
        },
        function () { /* the lamp, its cords, the two reading heads */
          S.lp = E.prog('uniform float uK;out float vI;void main(){vec3 p=aP;float a=T*.1;if(uK<.5){p=vec3(p.x,p.y,p.z);p.y+=sin(atan(aP.z,aP.x)*2.+T*.7)*.05*(1.+touch(vec3(0.,8.6,-9.))*.8);p+=vec3(0.,8.6,-9.);}vI=uK;p.y+=uAt.y*uAt.y*8.;vW=p;vN=aN;vU=aU;gl_Position=put(p);}', LIGHT + 'in float vI;void main(){gate();DEPTHONLY;vec3 n=normalize(vN);vec3 c=vec3(1.,1.03,1.09)*3.4*smoothstep(-.9,.2,-n.y+.55);if(n.y>.55)c=vec3(.05);if(vI>.5)c=vec3(.05,.06,.07);c+=ICE*ring(vW)*2.;oC=vec4(fog(c,vW,.006),1.);}');
          m.lp = E.mesh(G.torus(4.6, .075, 160, 12, .9)); var L = []; for (var i = 0; i < 6; i++) { var a = i / 6 * 6.283; L.push(G.move(G.box(0), [.016, 8, .016], [Math.cos(a) * 4.6, 12.7, -9 + Math.sin(a) * 4.6])); } m.cd = E.mesh(G.join(L));
          S.hd = E.prog(arr + 'out vec3 vL,vO;void main(){vec3 c=iP.xyz;c.y+=sin(T*.7+iP.w)*.12+uAt.y*uAt.y*7.;float sx=iP.w>.5?1.:0.;float a=yaw(sx,CA[int(sx)].z);vec3 tg=vec3(CA[int(sx)].x,.6,CA[int(sx)].y)+ry(vec3(scanX(sx),0.,0.),a);vec3 z=normalize(tg-c),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);mat3 M=mat3(x,y,z);vL=aP;vO=aP;vW=M*(aP*.46)+c;vN=M*aN;gl_Position=put(vW);}', LIGHT + 'in vec3 vL,vO;void main(){gate();DEPTHONLY;vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);vec3 p=normalize(vO);float d=acos(clamp(p.z,-1.,1.));vec3 r=reflect(-v,n);vec3 c=vec3(.30,.32,.35)*(.25+.75*max(n.y*.6+.4,0.))+hall(vW,r,.08)*(.12+.7*fres(n,v,.04));c*=1.-.75*smoothstep(.018,.0,abs(d-1.05));c*=1.-.6*smoothstep(.012,.0,abs(p.y))*step(1.05,d);float ap=smoothstep(.62,.60,d);c=mix(c,vec3(.01,.012,.015),ap);c+=vec3(.75,.88,1.)*(smoothstep(.03,.0,abs(d-.46))*1.6+smoothstep(.26,.05,d)*5.)*(.8+.2*sin(T*3.));oC=vec4(fog(c,vW,.012),1.);}');
          m.hd = E.mesh(G.sphere(40, 28), { iP: [-3.5, 4.55, -1.4, 0, 3.5, 4.55, -1.4, 1] });
          /* the sheets of light */
          S.bm = E.prog(arr + 'out float vK;void main(){float sx=iP.w;vec3 c=iP.xyz;c.y+=sin(T*.7+iP.w)*.12+uAt.y*uAt.y*7.;float a=yaw(sx,CA[int(sx)].z);vec3 f=vec3(CA[int(sx)].x,0.,CA[int(sx)].y)+ry(vec3(scanX(sx)+iS.x*.05,.02,(aP.x-.5)*2.5),a);vec3 p=mix(c+normalize(f-c)*.44,f,aP.y);vK=iS.x;vW=p;vU=aP.xy;vN=vec3(0,1,0);gl_Position=put(p);}', LIGHT + 'in float vK;void main(){gate();float n=ns(vec2(vU.x*30.+T*.3,T*.4+vK))*.5+ns(vec2(vU.x*90.,T*.3))*.5;float a=(.35+.9*n)*smoothstep(0.,.05,vU.x)*smoothstep(1.,.95,vU.x)*mix(1.,.16,vU.y)*.075;float e=smoothstep(.012,.0,min(vU.x,1.-vU.x))*.10;oC=vec4(mix(vec3(1.),ICE,.45)*(a+e),0.);}');
          var ip = [], is = []; for (i = 0; i < 2; i++) for (var j = -2; j <= 2; j++) { ip.push(i ? 3.5 : -3.5, 4.55, -1.4, i); is.push(j, 0, 0, 0); } m.bm = E.mesh({ p: [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], u: [0, 0, 1, 0, 0, 1, 1, 1], i: [0, 1, 2, 1, 3, 2] }, { iP: ip, iS: is });
        },
        function () { /* the cars */
          var g = panels(small), tbl = 'const vec3 PD[' + PN.length + ']=vec3[' + PN.length + '](' + PN.map(function (p) { return 'vec3(' + p.map(function (v) { return v.toFixed(3); }).join() + ')'; }).join() + ');';
          var inst = { iP: [], iS: [], iC: [] }; CARS.forEach(function (c, i) { inst.iP.push(c[0], 0, c[1], c[2]); inst.iS.push(i, c[3], r(), 0); inst.iC.push(0, 0, 0, 0); });
          var VB = arr + tbl + 'out vec3 vO;flat out vec4 vI;out float vK;void main(){' + PLACE + 'int pt=int(aU.y);float t=T*.9+id;float open=k*(.55+.12*sin(t))+ring(c0)*.9+ap*4.;open*=1.-.25*h1(float(pt)+id);vec3 p=aP+PD[pt]*open*.62;p.y=max(p.y,.05);float b=sat(uClip.w*1.6-id*.08);p.y+=(1.-b)*3.;vO=aP;vI=vec4(id,iS.y,float(pt),b);vK=open;vN=ry(aN,a);vU=aU;vW=ry(p,a)+c0;gl_Position=put(vW);if(b<.01)gl_Position=vec4(2.);}';
          var PART = LIGHT + 'in vec3 vO;flat in vec4 vI;in float vK;' +
            /* which part of the car this point is */
            'float arch(vec3 o){return abs(o.z)>.45?min(length(o.xy-vec2(1.47,.355)),length(o.xy-vec2(-1.47,.355))):9.;}' +
            'float line(float d,float w){float f=fwidth(d)*.9;return smoothstep(w+f,w-f*.2,abs(d));}';
          S.car = E.prog(VB, PART +
            'void main(){gate();float ar=arch(vO);if(ar<.405)discard;DEPTHONLY;float s=state(vW,.45);float v0=fract(vU.y),x=vO.x,y=vO.y,z=abs(vO.z);if(s<.5)discard;vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);bool bk=dot(n,v)<0.;v0=(v0-.01)/.98;float shade=vI.y;' +
            'vec3 base=mix(vec3(.030,.033,.038),vec3(.80,.82,.85),smoothstep(.45,1.,shade));base=mix(base,vec3(.26,.275,.30),smoothstep(.5,.0,abs(shade-.5)));float glass=0.,black=0.,lamp=0.;' +
            'float A=mix(.98,.33,sat((y-.95)/.42)),Cc=mix(-1.86,-1.10,sat((y-1.0)/.36));if(v0>.625&&v0<.795&&x<A-.05&&x>Cc+.05)glass=1.;float side=glass;if(v0>.625&&v0<.80&&glass<.5&&x<1.1&&x>-1.75)black=.0;if(abs(x+.14)<.035&&side>.5){glass=0.;black=1.;}' +
            'if(v0>.835&&x<1.0&&x>-1.92){glass=1.;if(x<.34&&x>.24)glass=0.,black=1.;if(x<-.86&&x>-.95)glass=0.,black=1.;}if(y<.27)black=1.;' +
            'float ma=0.,sl=0.;if(x>1.95){float q=max(abs(y-.375)-.085,z-.60+(.46-y)*.9);ma=smoothstep(.004,-.004,q);sl=line(y-.378,.006)*smoothstep(.50,.46,z)*.9+line(q,.003)*.35;ma=max(ma,smoothstep(.004,-.004,max(abs(y-(.655+z*.055))-.034,z-.84))*smoothstep(.16,.2,z));}' +
            'float hl=line(y-(.655+z*.055),.013)*smoothstep(.20,.24,z)*step(2.0,x)*step(z,.86);float bar=line(y-.655,.007)*step(2.1,x)*step(z,.22);' +
            'float tl=line(y-(.86-z*.02),.012)*step(x,-2.12);if(x<-2.1&&y<.46)black=1.;' +
            'float gap=line(x-.98,.004)+line(x+.16,.004)+line(x+1.12,.004);gap*=step(.23,v0)*step(v0,.61);gap+=line(v0-.6,.0016)*step(abs(x),2.);gap+=line(x-1.02,.004)*step(.6,v0)*step(v0,.835)+line(x-1.98,.0045)*step(.42,v0)+line(x+1.98,.0045)*step(.42,v0);gap=min(gap,1.);' +
            'float hn=smoothstep(.012,.006,abs(y-.815))*(smoothstep(.10,.095,abs(x-.12))+smoothstep(.10,.095,abs(x+.86)))*step(.4,v0)*step(v0,.6);float cr=line(y-.36,.012)*step(abs(x),.98)*step(v0,.45);' +
            'vec3 rr=reflect(-v,n);float F=fres(n,v,.045);vec3 hs=hall(vW,rr,.015),hr=hall(vW,rr,.28);float up=.5+.5*n.y;vec3 kl=normalize(vec3(0.,8.6,-9.)-vW);float key=max(dot(n,kl),0.)*.5+max(dot(n,normalize(vec3(-sign(vW.x)*.5,.9,.6))),0.)*.65;' +
            'vec3 c=base*(key*.85+up*.10)+hr*mix(base,vec3(1.),.10)*.55+hs*(F*1.1+.05);float fl=h3(floor(vO*420.));c*=1.+.10*(fl-.5)*step(shade,.9);' +
            'if(glass>.5)c=vec3(.006,.008,.011)+hs*(F*1.3+.075)+vec3(.05,.07,.10)*pow(1.-max(dot(n,v),0.),3.);c=mix(c,vec3(.010,.011,.013)+hr*(.05+F*.4),max(ma,black));c=mix(c,vec3(.35,.38,.42)*(.3+key),sl*.8);c=mix(c,vec3(.004),gap*.92);c=mix(c,hs*.6+.02,hn);c=mix(c,c*.35,cr*.6);' +
            'c*=smoothstep(.40,.46,ar)*.65+.35;c+=vec3(.92,.97,1.05)*(hl*3.6+bar*2.+tl*2.4);if(bk)c=vec3(.012,.014,.018);' +
            'float i=vI.x,sc=scanX(i);if(i<1.5){float d=x-sc;c+=ICE*(exp(-sq(d*42.))*3.2+exp(-sq(d*7.))*.30);}float es=smoothstep(.5,.56,s);c+=mix(ICE,vec3(1.),.4)*(1.-es)*2.6;c+=ICE*ring(vW)*.8+ICE*vK*.05;oC=vec4(fog(c,vW,.010),1.);}');
          /* the net of light */
          S.net = E.prog(VB, PART + 'void main(){gate();float ar=arch(vO);if(ar<.405)discard;float s=state(vW,.45);if(s>.5)discard;vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);float fc=dot(n,v);float v0=(fract(vU.y)-.01)/.98,x=vO.x,y=vO.y,z=abs(vO.z),l=distance(vW,uEye.xyz);' +
            'vec2 g=vec2(vU.x/.115,v0*34.);vec2 fw=fwidth(g);vec2 d=abs(fract(g)-.5);vec2 ln=smoothstep(.5-.045-fw*1.1,vec2(.5),d)/(1.+fw*2.6);float net=max(ln.x,ln.y);net*=smoothstep(1.1,.3,max(fw.x,fw.y))*.9+.1;' +
            'float A=mix(.98,.33,sat((y-.95)/.42)),Cc=mix(-1.86,-1.10,sat((y-1.0)/.36));float ot=0.;if(v0>.61&&v0<.80)ot=max(line(x-A+.05,.007),line(x-Cc-.05,.007));ot=max(ot,line(v0-.61,.004)*step(x,1.)*step(-1.8,x));ot=max(ot,line(v0-.80,.004)*step(x,1.0)*step(-1.9,x));ot=max(ot,(line(x-.98,.005)+line(x+.16,.005)+line(x+1.12,.005))*step(.23,v0)*step(v0,.61));ot=max(ot,line(x-1.02,.006)*step(.6,v0)+line(x-1.98,.006)*step(.4,v0));ot=max(ot,smoothstep(.022,.006,ar-.41));' +
            'float hl=line(y-(.655+z*.055),.013)*smoothstep(.20,.24,z)*step(2.0,x);float sl=x>1.95?line(max(abs(y-.375)-.085,z-.60+(.46-y)*.9),.006)*2.:0.;float tl=line(y-(.86-z*.02),.012)*step(x,-2.12);' +
            'float ed=pow(1.-abs(fc),2.6);float front=fc>0.?1.:.32;vec3 c=vec3(.70,.84,1.)*(net*.26+ot*.75)*front+vec3(.42,.62,.95)*ed*.20*front+vec3(.10,.14,.20)*.16*front;c+=vec3(1.)*(hl*2.6+sl*.5+tl*1.6)*front;' +
            'float i=vI.x,sc=scanX(i);if(i<1.5){float q=x-sc;c+=ICE*(exp(-sq(q*36.))*2.2+exp(-sq(q*5.))*.22+net*exp(-sq((q-.35)*2.2))*.7)*front;}c+=ICE*smoothstep(.40,.5,s)*1.5;c+=ICE*ring(vW)*1.2*net;c*=exp(-l*.022)*1.1;oC=vec4(c,0.);}');
          m.car = E.mesh(g, inst);
          /* wheels, seats and the plate under the floor */
          var w = wheel(), W = []; [[1.47, .80, 1], [-1.47, .80, 1], [1.47, -.80, -1], [-1.47, -.80, -1]].forEach(function (q) { W.push(G.move(w, 1, [q[0], .366, q[1]], q[2] < 0 ? Math.PI : 0)); }); m.wh = E.mesh(G.join(W), inst);
          var IN = []; function bx(x, y, z, a, b, c, t) { IN.push(G.move(G.box(.18), [a, b, c], [x, y, z], 0, [t, 0])); } bx(0, .33, 0, 2.2, .12, 1.36, 4); [[.32, .38], [.32, -.38], [-.62, .4], [-.62, -.4]].forEach(function (q) { bx(q[0], .55, q[1], .52, .16, .5, 3); bx(q[0] - .3, .86, q[1], .16, .62, .46, 3); bx(q[0] - .33, 1.2, q[1], .1, .15, .26, 3); }); bx(1.0, .82, 0, .26, .16, 1.4, 3); bx(1.75, .55, 0, .5, .24, .8, 4); bx(-1.75, .55, 0, .5, .24, .8, 4); [1, -1].forEach(function (s) { bx(.88, 1.02, s * .985, .12, .12, .2, 5); }); m.inn = E.mesh(G.join(IN), inst);
          S.wh = E.prog(arr + 'out vec3 vO;out float vM;flat out vec4 vI;void main(){' + PLACE + 'vec3 p=aP;float M=floor(aU.x+.5);float open=k*(.55+.12*sin(T*.9+id))+ring(c0)*.9+ap*4.;if(M<2.5)p.z+=sign(p.z)*open*.5;if(M>4.5)p+=vec3(.12,.12,1.15*sign(p.z))*open*.55;vO=aP;vM=M;float b=sat(uClip.w*1.6-id*.08);p.y+=(1.-b)*3.;vI=vec4(id,iS.y,0.,b);vN=ry(aN,a);vW=ry(p,a)+c0;gl_Position=put(vW);if(b<.01)gl_Position=vec4(2.);}', LIGHT + 'in vec3 vO;in float vM;flat in vec4 vI;void main(){gate();DEPTHONLY;float s=state(vW,.45);vec3 n=normalize(vN),v=normalize(uEye.xyz-vW);if(dot(n,v)<0.)n=-n;vec3 r=reflect(-v,n);float F=fres(n,v,.05);vec3 c;if(vM<.5){c=vec3(.012,.0125,.014)*(.5+n.y*.5)+hall(vW,r,.5)*(.05+F*.2);}else if(vM<1.5){c=vec3(.10,.105,.115)*(.35+.65*max(n.y,0.))+hall(vW,r,.12)*(.42+F);}else if(vM<2.5){c=vec3(.05)+hall(vW,r,.3)*.35;}else if(vM<3.5){c=vec3(.030,.032,.036)*(.5+.5*n.y)+hall(vW,r,.5)*.12;}else if(vM<4.5){c=vec3(.02,.023,.028)+hall(vW,r,.3)*.2;vec2 g=abs(fract(vO.xz/.17)-.5);c+=ICE*smoothstep(.46,.5,max(g.x,g.y))*.25*step(.5,abs(n.y));}else{vec3 b=mix(vec3(.03),vec3(.7),smoothstep(.45,1.,vI.y));c=b*(.3+.4*n.y)+hall(vW,r,.03)*(.08+F);}' +
            'float q=1.-smoothstep(.45,.55,s);if(q>0.){vec3 w=vec3(.004,.006,.009);float e=pow(1.-abs(dot(n,v)),2.2);w+=vec3(.55,.75,1.)*e*(vM<2.5?.55:vM>4.5?1.2:.25);if(vM<2.5){float R=length(vO.xy-vec2(sign(vO.x)*1.47,.366)),a=atan(vO.y-.366,vO.x-sign(vO.x)*1.47);float f=fwidth(R);w+=vec3(.65,.82,1.)*(smoothstep(.004+f,.0,abs(R-.36))+smoothstep(.003+f,.0,abs(R-.24))+smoothstep(.003+f,.0,abs(R-.30))*.5+smoothstep(.10,.0,abs(fract(a*6.366)-.5)-.0)*.12)*.5;}c=mix(c,w,q);}c+=ICE*ring(vW)*.6;oC=vec4(fog(c,vW,.010),1.);}');
          /* points that rise where the light reads the body */
          var q = [], N = small ? 1500 : 6000; for (var i = 0; i < N; i++) { var c = i % 2, x = -2.4 + r() * 4.8, v = .2 + r() * .8, b = body(x, v, r() < .5 ? 1 : -1); q.push(b[0], b[1], b[2], c + r() * .98); }
          m.pt = E.points(q);
          S.pt = E.prog(arr + 'out float vA;void main(){int c=int(iP.w);float h=fract(iP.w),a=yaw(float(c),CA[c].z),sc=scanX(float(c));float since=iP.x-sc;float ag=since/2.4;vec3 p=iP.xyz;float on=step(0.,ag)*step(ag,1.);float e=ag*ag;p.y+=e*(1.2+2.2*h)+ag*.05;p.x+=(ns(vec2(h*90.,ag*2.+T*.2))-.5)*ag*1.4;p.z+=(ns(vec2(h*70.+9.,ag*2.+T*.2))-.5)*ag*1.4;vW=ry(p,a)+vec3(CA[c].x,0.,CA[c].y);vA=on*smoothstep(1.,.2,ag)*(.4+.6*h1(h*77.));vN=vec3(0,1,0);vU=vec2(0.);gl_Position=put(vW);gl_PointSize=on*clamp(uRes.y/720.*(14.+16.*h)/gl_Position.w,1.,9.);if(on<.5)gl_Position=vec4(2.);}', LIGHT + 'in float vA;void main(){gate();float d=length(gl_PointCoord-.5);oC=vec4(mix(ICE,vec3(1.),.45)*vA*smoothstep(.5,.1,d)*1.1,0.);}');
          /* dust in the light of the hall */
          var u = []; for (i = 0; i < (small ? 260 : 900); i++) u.push((r() - .5) * 24, r() * 9, 10 - r() * 40, r()); m.du = E.points(u);
          S.du = E.prog('out float vA;void main(){vec3 p=iP.xyz;p+=vec3(sin(T*.1+iP.w*40.),sin(T*.13+iP.w*70.),cos(T*.09+iP.w*50.))*.7;float k=touch(p);p.y+=k*1.2;vW=p;vN=vec3(0,1,0);vU=vec2(0.);gl_Position=put(p);vA=(.10+.8*k)*(.4+iP.w);gl_PointSize=clamp(uRes.y/720.*(12.+22.*iP.w)/gl_Position.w,1.,7.);}', LIGHT + 'in float vA;void main(){gate();float d=length(gl_PointCoord-.5);oC=vec4(vec3(.75,.87,1.)*vA*smoothstep(.5,.0,d),0.);}');
        }],
      draw: function (ps) {
        E.two(true); E.paint(S.wl, m.wl); E.paint(S.lp, m.lp, { uK: 0 }); E.paint(S.lp, m.cd, { uK: 1 }); E.paint(S.hd, m.hd); E.paint(S.car, m.car); E.paint(S.wh, m.wh); E.paint(S.wh, m.inn); if (!ps) E.paint(S.fl, m.fl);
        E.add(); E.paint(S.net, m.car); if (!ps) { E.paint(S.bm, m.bm); E.paint(S.pt, m.pt); E.paint(S.du, m.du); } E.solid();
      }
    };
  });
})();
