/* The Chill Gallery: the vault. A round hall of about eleven thousand drawers, a spiral of light in the middle, the game's own cards
   (black frame, gold line, UR+) and Gacha packs in the air. Teal while it is locked, gold when the light or the wave opens it.
   Drawers slide out where the pointer has been; cards step aside and turn their face to you. */
(function () {
  var C = window.__code; if (!C) return; var G = C.G, V = C.V, TAU = Math.PI * 2, R = 46, TIER = 5.2, NT = 9, BAY = 24, PER = 10;

  /* the cards, drawn once with the 2D canvas after the real design: 8 to a sheet */
  function sheet(small) {
    var cv = document.createElement('canvas'), w = small ? 256 : 512, h = w * 1.4; cv.width = w * 4; cv.height = w * 4; var x = cv.getContext('2d'); x.fillStyle = '#08090b'; x.fillRect(0, 0, cv.width, cv.height);
    var D = [['star4', '#0e3b3c', '#f2f3f4', '#c9ced2'], ['star', '#5b1d12', '#e08a5b', '#9aa4ad'], ['medal', '#5a0f16', '#f4f4f2', '#b3202b'], ['shield', '#143a2f', '#0c0d0e', '#d9a441'], ['disc', '#4a2508', '#d8872c', '#15130f'], ['gem', '#2a3542', '#eef6fb', '#d9b25c'], ['star', '#15295e', '#cfd9ee', '#8fa3c9'], ['back']];
    D.forEach(function (d, i) { x.save(); x.translate((i % 4) * w, i > 3 ? w * 2 : 0); x.scale(w / 500, w / 500); face(x, d); x.restore(); });
    return cv;
  }
  function star(x, n, R, r, bend) { x.beginPath(); for (var i = 0; i < n * 2; i++) { var a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R, px = Math.cos(a) * q, py = Math.sin(a) * q; if (!i) x.moveTo(px, py); else if (bend) { var b = a - Math.PI / n / 2, m = (R + r) / 2 * bend; x.quadraticCurveTo(Math.cos(b) * m, Math.sin(b) * m, px, py); } else x.lineTo(px, py); } x.closePath(); }
  function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function metal(x, a, b, c) { var g = x.createLinearGradient(-120, -120, 120, 120); g.addColorStop(0, '#fff'); g.addColorStop(.22, a); g.addColorStop(.5, b || a); g.addColorStop(.62, '#fff'); g.addColorStop(.8, a); g.addColorStop(1, c || b || a); return g; }
  function mark(x, s, col, hole) { /* the G mark of The Chill Gallery */
    x.save(); x.scale(s, s); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); x.moveTo(38, -84); x.lineTo(-64, -84); x.quadraticCurveTo(-84, -84, -84, -64); x.lineTo(-84, 34); x.quadraticCurveTo(-84, 56, -64, 58); x.stroke(); x.beginPath(); x.moveTo(-38, 84); x.lineTo(64, 84); x.quadraticCurveTo(84, 84, 84, 64); x.lineTo(84, -34); x.quadraticCurveTo(84, -56, 64, -58); x.stroke(); rr(x, -62, -62, 124, 124, 22); x.fill();
    x.strokeStyle = hole; x.lineWidth = 17; x.beginPath(); x.arc(0, 0, 36, -.75, Math.PI * 2 - .02, true); x.arc(0, 0, 36, -.75, 0, true); x.stroke(); x.beginPath(); x.moveTo(6, 0); x.lineTo(44, 0); x.stroke(); x.restore(); }
  function face(x, d) {
    x.fillStyle = '#07080a'; x.fillRect(0, 0, 500, 1000);
    if (d[0] === 'back') { x.save(); x.translate(250, 330); mark(x, 1.35, '#8fb8b3', '#07080a'); x.restore(); x.strokeStyle = '#17332f'; x.lineWidth = 3; for (var k = 0; k < 9; k++) { x.beginPath(); x.moveTo(60, 60 + k * 70); x.lineTo(180 - k * 6, 60 + k * 70); x.moveTo(440, 90 + k * 66); x.lineTo(330 + k * 5, 90 + k * 66); x.stroke(); } x.fillStyle = '#9fc4bf'; x.font = '30px Georgia,serif'; x.textAlign = 'center'; x.fillText('The Chill Gallery', 250, 540); return; }
    x.save(); x.beginPath(); x.moveTo(62, 92); x.lineTo(322, 92); x.lineTo(352, 62); x.lineTo(438, 62); x.lineTo(438, 512); x.lineTo(62, 512); x.closePath(); x.clip(); var g = x.createRadialGradient(250, 290, 20, 250, 300, 330); g.addColorStop(0, d[1]); g.addColorStop(1, '#060708'); x.fillStyle = d[1]; x.fillRect(0, 0, 500, 600); x.globalAlpha = .75; x.fillStyle = g; x.fillRect(0, 0, 500, 600); x.globalAlpha = 1;
    x.translate(250, 300); x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 34; x.shadowOffsetY = 16;
    var edge = metal(x, d[3], '#565d64', '#22262a'), fill = metal(x, d[2], d[2], d[2]);
    if (d[0] === 'star4') { star(x, 4, 165, 84, .84); x.fillStyle = '#0b0d0e'; x.fill(); x.shadowColor = 'transparent'; star(x, 4, 150, 78, .84); x.fillStyle = fill; x.fill(); }
    if (d[0] === 'star') { star(x, 5, 150, 74); x.lineJoin = 'round'; x.lineWidth = 26; x.strokeStyle = edge; x.stroke(); x.fillStyle = edge; x.fill(); x.shadowColor = 'transparent'; star(x, 5, 132, 66); x.fillStyle = fill; x.fill(); }
    if (d[0] === 'medal') { x.beginPath(); x.arc(0, 0, 142, 0, 7); x.fillStyle = metal(x, '#e7bd62', '#a9772a', '#5b3b10'); x.fill(); x.shadowColor = 'transparent'; x.beginPath(); x.arc(0, 0, 130, 0, 7); x.fillStyle = d[3]; x.fill(); x.lineWidth = 7; x.strokeStyle = '#e7bd62'; x.beginPath(); x.arc(0, 0, 110, 0, 7); x.fillStyle = fill; x.fill(); x.stroke(); for (k = 0; k < 5; k++) [1, -1].forEach(function (s) { x.save(); x.rotate((k - 2) * .2); x.translate(0, s * 140); star(x, 6, 17, 9, 1.2); x.fillStyle = '#edc873'; x.fill(); x.restore(); }); }
    if (d[0] === 'shield') { x.beginPath(); x.moveTo(-118, -128); x.quadraticCurveTo(0, -158, 118, -128); x.lineTo(118, 18); x.quadraticCurveTo(108, 110, 0, 156); x.quadraticCurveTo(-108, 110, -118, 18); x.closePath(); x.lineWidth = 22; x.strokeStyle = metal(x, '#e9c06a', '#9a6a22', '#6c4814'); x.stroke(); x.shadowColor = 'transparent'; x.fillStyle = metal(x, '#1c2022', '#0a0b0c', '#050606'); x.fill(); }
    if (d[0] === 'disc') { x.beginPath(); x.arc(0, 0, 142, 0, 7); x.fillStyle = '#0d0c0b'; x.fill(); x.shadowColor = 'transparent'; for (k = 80; k < 140; k += 4) { x.beginPath(); x.arc(0, 0, k, 0, 7); x.strokeStyle = k % 3 ? '#1f1c18' : '#2f2a24'; x.lineWidth = 1.5; x.stroke(); } x.beginPath(); x.arc(0, 0, 74, 0, 7); x.fillStyle = metal(x, '#e59a3e', '#b9681a', '#7a430e'); x.fill(); }
    if (d[0] === 'gem') { x.rotate(Math.PI / 4); rr(x, -98, -98, 196, 196, 26); x.lineWidth = 16; x.strokeStyle = metal(x, '#eccb7f', '#a97b32', '#6c4814'); x.stroke(); x.shadowColor = 'transparent'; g = x.createLinearGradient(-90, -90, 90, 90); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#d9f1ff'); g.addColorStop(.6, '#f7e4ff'); g.addColorStop(1, '#e6fff2'); x.fillStyle = g; x.fill(); x.rotate(-Math.PI / 4); }
    /* the three small charms on every emblem */
    var inkd = d[0] === 'shield' ? '#e0b257' : d[0] === 'disc' ? '#7a3d06' : '#2c3238', q = [[8, -44], [-34, 14], [34, 30]];
    q.forEach(function (p, i) { x.save(); x.translate(p[0], p[1]); x.rotate((i - 1) * .3); x.scale(1.2, 1.2); x.fillStyle = d[0] === 'shield' || d[0] === 'disc' ? inkd : i === 1 ? '#8d6a2a' : '#3a4148'; x.beginPath(); if (i === 0) { x.moveTo(-15, 11); x.lineTo(-18, -9); x.lineTo(-8, 0); x.lineTo(0, -14); x.lineTo(8, 0); x.lineTo(18, -9); x.lineTo(15, 11); } else if (i === 1) { x.ellipse(-3, 8, 9, 8, 0, 0, 7); x.rect(1, -20, 4, 26); x.rect(1, -20, 14, 6); } else { x.rect(-2, -16, 4, 30); x.rect(-10, -10, 20, 4); x.moveTo(-15, 4); x.quadraticCurveTo(0, 26, 15, 4); x.quadraticCurveTo(0, 16, -15, 4); } x.closePath(); x.fill(); x.restore(); });
    x.restore(); x.fillStyle = '#c9cdd1'; x.font = '600 26px "Helvetica Neue",Arial,sans-serif'; x.textAlign = 'left'; x.fillText('UR+', 60, 642);
  }
  function pack(small) {
    var cv = document.createElement('canvas'), k = small ? .5 : 1; cv.width = 600 * k; cv.height = 1024 * k; var x = cv.getContext('2d'); x.scale(k, k); var g = x.createLinearGradient(0, 0, 600, 1024); g.addColorStop(0, '#0b2022'); g.addColorStop(.35, '#04090b'); g.addColorStop(.7, '#061416'); g.addColorStop(1, '#0a2a2a'); x.fillStyle = g; x.fillRect(0, 0, 600, 1024);
    x.strokeStyle = 'rgba(120,220,210,.35)'; x.lineWidth = 2; [[[0, 420], [330, 140], [600, 300]], [[0, 460], [340, 170], [520, 280], [600, 240]], [[0, 640], [150, 800], [600, 800]], [[420, 640], [600, 820]]].forEach(function (l) { x.beginPath(); l.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); x.stroke(); });
    x.save(); x.translate(300, 468); x.shadowColor = '#39e0cf'; x.shadowBlur = 40; var m = x.createLinearGradient(-90, -90, 90, 90); m.addColorStop(0, '#f3fffd'); m.addColorStop(.5, '#7fa5a0'); m.addColorStop(1, '#d8efeb'); mark(x, 1.22, m, '#071113'); x.restore();
    x.textAlign = 'center'; x.fillStyle = '#e8f3f1'; x.font = '44px Georgia,"Times New Roman",serif'; x.fillText('The Chill Gallery', 300, 636); x.fillRect(170, 664, 260, 1.5);
    x.strokeStyle = '#6ff0e0'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(40, 806); x.lineTo(82, 764); x.lineTo(518, 764); x.lineTo(560, 806); x.lineTo(518, 848); x.lineTo(82, 848); x.closePath(); x.stroke();
    x.fillStyle = '#eafffb'; x.font = '600 40px "Helvetica Neue",Arial,sans-serif'; var s = 'GACHA PACK', w = 0; for (var i = 0; i < s.length; i++) w += x.measureText(s[i]).width + 9; var a = 300 - w / 2; x.textAlign = 'left'; for (i = 0; i < s.length; i++) { x.fillText(s[i], a, 821); a += x.measureText(s[i]).width + 9; }
    x.strokeStyle = '#8ff'; x.beginPath(); x.arc(96, 206, 26, 0, 7); x.stroke(); x.font = '600 24px Arial'; x.textAlign = 'center'; x.fillText('8+', 96, 215); x.beginPath(); x.arc(500, 212, 40, 0, 7); x.stroke(); [0, 1, 2].forEach(function (i) { x.beginPath(); x.moveTo(500, 184 + i * 16); x.lineTo(524, 196 + i * 16); x.lineTo(500, 208 + i * 16); x.lineTo(476, 196 + i * 16); x.closePath(); x.fill(); });
    return cv;
  }
  function cardShape() { /* 2.5 x 3.5, round corners, a real thickness */
    var o = [], r = .17, w = 1.25 - r, h = 1.75 - r, i, k; [[w, h, 0], [-w, h, 1], [-w, -h, 2], [w, -h, 3]].forEach(function (c) { for (i = 0; i <= 6; i++) { var a = (c[2] + i / 6) * Math.PI / 2; o.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]); } });
    var p = [], n = [], u = [], ix = [], N = o.length, z = .035; [1, -1].forEach(function (s) { var b = p.length / 3; p.push(0, 0, z * s); n.push(0, 0, s); u.push(.5, .5); o.forEach(function (q) { p.push(q[0], q[1], z * s); n.push(0, 0, s); u.push(.5 + q[0] / 2.5 * s, .5 + q[1] / 3.5); }); for (k = 0; k < N; k++) { var a = b + 1 + k, c = b + 1 + (k + 1) % N; if (s > 0) ix.push(b, a, c); else ix.push(b, c, a); } });
    for (k = 0; k < N; k++) { var a = o[k], c = o[(k + 1) % N], b = p.length / 3, m = V.norm([c[1] - a[1], a[0] - c[0], 0]); [[a, z], [c, z], [a, -z], [c, -z]].forEach(function (q) { p.push(q[0][0], q[0][1], q[1]); n.push(m[0], m[1], 0); u.push(-1, -1); }); ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); }
    return { p: p, n: n, u: u, i: ix };
  }
  function packShape() { var f = function (s) { return G.grid(18, 30, function (a, b) { var x = (a - .5) * 2, y = (b - .5) * 2, e = Math.min(1, (1 - Math.abs(y)) / .14), pf = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 3.2)), .7) * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (Math.abs(y) - .0) / .88), 5)), .6); if (Math.abs(y) > .88) pf = .02; var wr = Math.sin(x * 26 + y * 3) * .012 * (Math.abs(y) > .7 ? 1 : .2) + (Math.abs(y) > .88 ? Math.sin(y * 260) * .014 : 0), z = pf * .3 + wr + .012; return [x * 1.2 * (1 - .035 * pf) * s, y * 2.05, z * s]; }); }, a = f(1), b = f(-1); for (var i = 0; i < b.u.length; i += 2) b.u[i] = 1 - b.u[i]; return G.join([a, b]); }

  var LIGHT = /* the colour of the place: teal or gold; and the lamps under every gallery */
    'const vec3 TE=vec3(.10,.80,.78),GO=vec3(1.,.63,.27);vec3 tint(float s){return mix(TE,GO,s);}' +
    'float lampOn(float b,float t){float k=h2(vec2(b*3.1,t*7.7));return .55+.45*step(.25,k)-.35*step(.93,ns(vec2(T*3.+k*40.,k*9.)));}' +
    'vec3 lamps(vec3 w,vec3 n){float R=46.,a=atan(w.x,-w.z)/6.2831853*24.,t=floor(w.y/5.2);vec3 s=vec3(0.);for(int i=-1;i<=1;i++){float b=floor(a)+float(i)+.5;float an=b/24.*6.2831853;vec3 L=vec3(sin(an)*(R-1.7),(t+1.)*5.2-.75,-cos(an)*(R-1.7))-w;float d=dot(L,L);s+=lampOn(floor(a)+float(i),t)*max(0.,dot(n,L)/sqrt(d)*.75+.25)/(1.+d*.42);}return s;}' +
    'const vec3 VX=vec3(0.,17.,-12.);' +
    /* every tube as a tube: soft light on what is near, a long highlight on what is smooth. x light, y highlight */
    'vec2 tubes(vec3 w,vec3 n,vec3 v,float ro){float a=atan(w.x,-w.z)/6.2831853*24.,t=floor(w.y/5.2),al=ro*ro,a2=al*al;vec3 r=reflect(-v,n);vec2 o=vec2(0.);float nv=max(dot(n,v),.05);for(int i=-1;i<=1;i++){float b=floor(a)+float(i),an=(b+.5)/24.*6.2831853;vec3 tg=vec3(cos(an),0.,sin(an)),C=vec3(sin(an)*44.3,(t+1.)*5.2-.72,-cos(an)*44.3)-w;float on=lampOn(b,t);' +
    'vec3 q=C+tg*clamp(-dot(C,tg),-1.8,1.8);float d=dot(q,q);q/=sqrt(d);o.x+=on*max(dot(n,q)*.92+.08,0.)/(.25+d*.55);float rt=dot(r,tg);vec3 p=C+tg*clamp((dot(r,C)*rt-dot(C,tg))/max(1.-rt*rt,.02),-1.8,1.8);d=dot(p,p);p/=sqrt(d);vec3 h=normalize(p+v);float nh=max(dot(n,h),0.),nl=max(dot(n,p),0.),k=nh*nh*(a2-1.)+1.;o.y+=on*nl*a2/(PI*k*k)/(.4+d*.5)/(4.*mix(nv*nl,1.,al*.5+.1)+.02);}return o;}' +
    /* the light in the middle: how it falls on a surface, and its highlight */
    'vec2 core(vec3 w,vec3 n,vec3 v,float ro){vec3 L=VX-w;float d=dot(L,L);L/=sqrt(d);vec3 h=normalize(L+v);float a2=pow(max(ro,.12),4.)+.004,nh=max(dot(n,h),0.),k=nh*nh*(a2-1.)+1.;float at=1./(10.+d*.045);return vec2(max(dot(n,L)*.9+.1,0.)*at,max(dot(n,L),0.)*a2/(PI*k*k)*at*.30);}' +
    'vec3 haze(vec3 c,vec3 w,float s){vec3 d=w-uEye.xyz;float l=length(d);d/=l;float f=1.-exp(-l*.0030);vec3 q=VX-uEye.xyz;float h=max(0.,dot(q,d));float g=1./(1.+.022*dot(q-d*min(h,l),q-d*min(h,l)));return mix(c,tint(s)*(.028+.03*sat(w.y/40.)),f)+tint(s)*g*.034*sat(l/30.);}';

  /* the surfaces of this hall, made by arithmetic when it is built (engine.js, bake); the spare number says how rough the place is */
  var MAT = [
    /* 0 brushed steel under old lacquer: grain along the drawer, dents, scratches, lacquer worn off */
    ['float ln(vec2 u,vec2 r,float w){float v=abs(gn(u*r,r)*2.-1.);return smoothstep(w,.0,v);}' +
      'vec4 H(vec2 u){float g=gf(u,vec2(5.,190.),3),d=gf(u,vec2(5.),3),w=gf(u+.3,vec2(6.,7.),6);float sc=ln(u+vec2(gf(u,vec2(3.),2)*.1,0.),vec2(2.,9.),.010)*step(.5,gn(u*7.,vec2(7.)))+ln(u.yx+.4,vec2(3.,7.),.008)*step(.55,gn(u*5.+2.,vec2(5.)))+ln(u+.7,vec2(13.,4.),.014)*step(.62,gn(u*9.+4.,vec2(9.)));sc=min(sc,1.);float wr=smoothstep(.56,.66,w+(gn(u*80.,vec2(80.))-.5)*.10);return vec4(.5+(g-.5)*.10+(d-.5)*.55-sc*.10-wr*.05,sc,wr,g);}' +
      'vec4 A(vec2 u,vec4 h,float o,float c){float a=gf(u+.2,vec2(3.,2.),6),dr=gf(u,vec2(26.,2.),5);vec3 k=mix(vec3(.060,.070,.074),vec3(.125,.138,.142),a);k*=.86+.28*h.w;k=mix(k,vec3(.19,.20,.198)*(.75+.5*h.w),h.z*.55);k=mix(k,vec3(.16,.085,.040),smoothstep(.60,.72,gf(u+.6,vec2(9.),6))*(.35+.5*h.z)*.8);k*=1.-.45*smoothstep(.5,.72,dr);k=mix(k,vec3(.24,.25,.25),h.y*.5);return vec4(k,clamp(.36+.30*(a-.5)+.18*smoothstep(.45,.7,dr)-.10*h.z+.10*(h.w-.5),.12,.9));}', .012],
    /* 1 the floor: dark green marble, pale veins, wear where people walk */
    ['vec4 H(vec2 u){vec2 w=vec2(gf(u,vec2(3.),5),gf(u+.4,vec2(3.),5))-.5;float v=pow(rf(u+w*.32,vec2(3.,4.),4),5.),v2=pow(rf(u+w*.5+.3,vec2(8.,7.),4),7.);float g=gf(u,vec2(30.),5),f=gf(u+w*.6+.6,vec2(4.),6);float s=smoothstep(.012,.0,abs(gn(u*vec2(5.,3.),vec2(5.,3.))*2.-1.))*step(.55,gn(u*6.,vec2(6.)))+smoothstep(.010,.0,abs(gn(u.yx*vec2(4.,7.)+3.,vec2(4.,7.))*2.-1.))*step(.55,gn(u*8.+1.,vec2(8.)));return vec4(.5+(g-.5)*.05-s*.08,max(v,v2*.6),f,s);}' +
      'vec4 A(vec2 u,vec4 h,float o,float c){float g=gf(u+.1,vec2(34.),5),a=gf(u+.8,vec2(5.),6);vec3 k=mix(vec3(.012,.020,.019),vec3(.050,.072,.066),smoothstep(.3,.75,h.z));k=mix(k,vec3(.10,.125,.115),smoothstep(.55,.8,g)*.35);k=mix(k,vec3(.26,.30,.275),h.y*.45);return vec4(k,clamp(.10+.55*smoothstep(.46,.74,a)+.20*(g-.5)+h.w*.25,.03,.9));}', .006],
    /* 2 cast iron, painted many times, chipped */
    ['vec4 H(vec2 u){float g=gf(u,vec2(46.),4),b=gf(u,vec2(7.),4),w=gf(u+.5,vec2(9.),6),c=smoothstep(.65,.68,w);float e=smoothstep(.02,.0,abs(w-.665));return vec4(.5+(g-.5)*.34+(b-.5)*.2-c*.16+e*.05,c,g,b);}' +
      'vec4 A(vec2 u,vec4 h,float o,float c){vec3 k=mix(vec3(.045,.052,.054),vec3(.095,.106,.108),h.w);k*=.7+.6*h.z;k=mix(k,mix(vec3(.10,.052,.026),vec3(.21,.12,.06),h.z),h.y*.75);k*=mix(.5,1.,o)*(1.+clamp(c*8.,-.3,.6));k=mix(k,vec3(.11,.055,.026),smoothstep(.62,.74,gf(u,vec2(14.,2.),5))*.5);return vec4(k,clamp(.42+.35*h.y+.2*(h.z-.5),.2,.95));}', .020]
  ];

  C.world('tcg', function (E) {
    var S = {}, m = {}, tx = {}, small = E.small;
    function quad(n) { return G.grid(n, 1, function (s, t) { return [s, t - .5, 0]; }); }
    return {
      mat: E.bake(small || E.soft && !/[?&]wq=/.test(location.search) ? 512 : 1024, MAT), acc: [.3, 1, .92], mirror: 0, reach: 34, span: 105, look: { calm: [.66, .7, .7], bloom: .15, exp: 1.25, ao: .75, aoR: 1.3 },
      cam: function (P, t, x, y, asp) {
        var tall = asp < 1, K = [[-9, 31, 27], [-3, 15, 31], [0, 8.5, 30], [4, 9, 21], [2, 14.5, 7]], A = [[2, 11, -10], [0, 14, -12], [0, 14.5, -12], [-1, 15.5, -12], [0, 17, -12]], u = (P + 1) / 2, e = C.path(K, u), a = C.path(A, u);
        e[0] += x * 4.2 + Math.sin(t * .17) * .8; e[1] += y * 2.6 + Math.sin(t * .23) * .4; a[0] -= x * 3; a[1] += y * 2.5; e[1] = Math.max(2.2, e[1]);
        return { eye: e, at: a, fov: tall ? 58 : 62, roll: Math.sin(t * .11) * .012 - x * .012, near: .4, far: 260 };
      },
      build: [
        function () { /* drawers */
          S.dr = E.prog('out vec4 vL;out float vO;void main(){float a=iP.x;vec3 inw=vec3(-sin(a),0.,cos(a)),rt=vec3(cos(a),0.,sin(a));vec3 c=vec3(sin(a)*46.,iP.y,-cos(a)*46.);float k=touch(c+inw*2.);float rs=rest(c);float w=.5+.5*sin(iP.z*40.+T*.5+a*3.);float idle=smoothstep(.93,1.,w)*step(.62,iP.w);float op=max(k*(.35+.65*iP.z)*1.15,idle*.55);op=max(op,rs*step(.45,iP.w)*(.25+.6*iP.z));op=max(op,ring(c)*1.3);op=min(op,1.25);' +
            'op+=uAt.y*uAt.y*(4.+30.*iP.z);op-=(1.-uClip.w)*6.*iP.z;' +
            /* one that flies out of the wall towards the visitor gets smaller close to the eye: its dark side would cover the picture, most of all on a phone */
            'vec3 q=aP*vec3(1.13,.82,2.3),o=c+inw*(op*1.75-1.15);q*=mix(1.,smoothstep(6.,18.,length(o-uEye.xyz)),sat(op-1.3));vec3 wp=o+rt*q.x+vec3(0.,q.y,0.)+inw*q.z;vW=wp;vN=rt*aN.x+vec3(0.,aN.y,0.)+inw*aN.z;vU=aU;vL=vec4(aN,iP.z);vO=op;gl_Position=put(wp);}',
            LIGHT + 'in vec4 vL;in float vO;void main(){gate();DEPTHONLY;float s=state(vW,.16);vec3 n=normalize(vN),v=normalize(uEye.xyz-vW),co=tint(s);float R=length(vW.xz),dist=length(uEye.xyz-vW),det=smoothstep(80.,26.,dist),em=0.,oc=1.,ro=.5,mt=.55;vec3 b;' +
            /* tone and dirt that run over many drawers */
            'vec3 g0=texture(uMA,vec3(atan(vW.x,-vW.z)*3.,vW.y*.075,2.)).rgb;float dirt=.35+3.4*g0.g;' +
            'if(vL.z>.5){vec2 u=vU,p=(u-.5)*vec2(1.13,.82);vec3 ty=vec3(0.,1.,0.),tx=normalize(cross(ty,n));vec2 q=abs(p)-vec2(.505,.35);float d=max(q.x,q.y);' +
            'Skin k=wrap(p*vec2(.42,.42)+vec2(vL.w*7.3,fract(vL.w*91.)*5.),tx,ty,n,0.,.9*det);b=k.c*(.72+.62*fract(vL.w*37.));ro=k.a;' +
            /* raised panel with a rolled edge, the metal is bare where hands have touched it */
            'float bev=smoothstep(-.050,-.012,d)*smoothstep(.022,-.004,d);vec3 ed=q.x<q.y?ty*sign(p.y):tx*sign(p.x);n=normalize(k.n+ed*bev*.85*det);float worn=bev*smoothstep(.35,.75,k.h+.35*fract(vL.w*13.+p.x*.7));b=mix(b,vec3(.34,.35,.345),worn*.6*det);ro=mix(ro,.24,worn);oc*=1.-.86*smoothstep(-.002,.030,d);' +
            'float ip=abs(max(abs(p.x)-.44,abs(p.y)-.285));oc*=1.-.42*smoothstep(.014,.0,ip)*det;' +
            /* handle: a bent bar, its shadow on the front, and a card holder with a typed label */
            'vec2 h=p-vec2(0.,-.115);float hd=length(max(abs(h)-vec2(.135,.012),0.))-.026,hm=smoothstep(.006,-.006,hd);float sh=length(max(abs(h+vec2(0.,.055))-vec2(.14,.02),0.))-.02;oc*=1.-.62*smoothstep(.055,-.02,sh)*(1.-hm);b=mix(b,vec3(.46,.455,.43)*(.8+.4*k.h),hm);n=normalize(mix(n,normalize(normalize(cross(tx,ty))*sign(dot(cross(tx,ty),n))+ty*clamp(h.y*34.,-1.4,1.4)),hm*det));ro=mix(ro,.20,hm);' +
            'vec2 l=abs(p-vec2(0.,.12))-vec2(.17,.062);float lf=max(l.x,l.y),lm=smoothstep(.005,-.005,lf),fr=smoothstep(.030,.024,lf)*(1.-lm);b=mix(b,vec3(.40,.39,.35),fr);ro=mix(ro,.25,fr);n=normalize(n+(l.x>l.y?tx*sign(p.x):ty*sign(p.y-.12))*fr*.5*det);' +
            'float tr=step(.42,h2(floor(vec2(p.x*64.,p.y*44.))+vL.w*91.))*step(abs(p.x),.13)*step(abs(p.y-.12),.040)*step(.25,fract(p.y*44.));vec3 pa=vec3(.36,.325,.25)*(.72+.45*fract(vL.w*53.))*(.75+.5*k.h);b=mix(b,pa*(1.-.78*tr*det),lm);ro=mix(ro,.85,lm);mt=mix(mt,0.,lm);oc*=1.-.45*lm*smoothstep(.02,-.004,.062-(p.y-.12));}' +
            'else{Skin k=skin(vW*.5+vL.w,n,0.,.7);b=k.c*.8;ro=k.a;float dep=sat((46.-R)/1.6);oc*=mix(.25,1.,dep);em+=smoothstep(1.,.1,dep)*smoothstep(.05,.5,vO)*.9;}' +
            'if(vL.y>.5&&vO>.02){float cr=abs(fract(vU.y*26.+vL.w)-.5);vec3 pc=vec3(.55,.50,.41)*(.5+.8*h1(floor(vU.y*26.+vL.w)*3.1+vL.w));float in1=step(abs(vU.x-.5),.44);b=mix(vec3(.03),pc*smoothstep(.02,.30,cr),in1);ro=.8;mt=0.;oc=mix(.35,1.,in1);em+=(.12+.55*smoothstep(.25,.5,cr))*in1*smoothstep(0.,.35,vO);}' +
            /* under each gallery the wall falls into its shadow, and darkens towards the floor below it */
            'float y=fract(vW.y/5.2);oc*=mix(.30,1.,smoothstep(.0,.20,y))*mix(.38,1.,smoothstep(1.,.84,y));b*=dirt;' +
            'vec2 tb=tubes(vW,n,v,ro),cr=core(vW,n,v,ro);float f=fres(n,v,.06);vec3 wl=mix(vec3(1.,.97,.92),co,.34+.30*s);vec3 f0=mix(vec3(.05),b*1.6+.10,mt);' +
            'vec3 c=b*(1.-mt*.55)*(wl*tb.x*2.7+co*cr.x*15.+co*.03)*oc+(f0+f*.5)*(wl*min(tb.y,6.)*.50+co*min(cr.y,9.)*14.)*oc;' +
            /* what is behind you, dimly, in the lacquer */
            'vec3 r=reflect(-v,n);c+=f0*co*(.10+.5*smoothstep(-.1,.7,r.y))*(1.-ro)*oc*.55;' +
            'c+=mix(co,vec3(1.),.12)*em*(.55+1.3*s)*(.5+.9*vL.w);float e=4.*s*(1.-s);c+=mix(GO,vec3(1.),.2)*e*e*(.10+b.r*3.);c+=co*ring(vW)*.25;oC=vec4(haze(c,vW,s),1.);}');
          var d = [], r = C.rng(5), n = BAY * PER; for (var t = 0; t < NT; t++) for (var k = 0; k < 5; k++) for (var i = 0; i < n; i++) { if (i % PER === 0) continue; d.push(i / n * TAU, t * TIER + .52 + k * .87, r(), r()); }
          m.dr = E.mesh(G.box(0, true), { iP: d });
        },
        function () { /* iron: galleries, posts, ribs, lamps */
          var FE = LIGHT + 'flat in vec4 vK;void main(){gate();DEPTHONLY;float s=state(vW,.16);vec3 n=normalize(vN),v=normalize(uEye.xyz-vW),co=tint(s);if(!gl_FrontFacing)n=-n;vec3 wl=mix(vec3(1.,.97,.92),co,.34+.30*s);if(vK.x>.5){float fl=lampOn(vK.y,vK.z);vec3 c=mix(wl,vec3(1.),.35)*(8.5*fl)*(.25+.75*step(n.y,.2));oC=vec4(haze(c,vW,s),1.);return;}' +
            'Skin k=skin(vW*.55,n,2.,.8*smoothstep(70.,20.,length(uEye.xyz-vW)));n=k.n;vec3 b=k.c;float ro=k.a;vec2 tb=tubes(vW,n,v,ro),cr=core(vW,n,v,ro);float y=fract(vW.y/5.2),oc=mix(.35,1.,smoothstep(.0,.16,y));vec3 f0=mix(vec3(.05),b*1.5+.05,.6);float f=fres(n,v,.06);' +
            'vec3 c=b*(wl*tb.x*2.4+co*cr.x*16.+co*.035)*oc+(f0+f*.5)*(wl*min(tb.y,6.)*.45+co*min(cr.y,9.)*15.)*oc;c+=co*ring(vW)*.3;oC=vec4(haze(c,vW,s),1.);}';
          S.fe = E.prog('flat out vec4 vK;void main(){vec3 p=aP;p.y+=iP.y;p.xz*=1.+uAt.y*uAt.y*.12;vW=p;vN=aN;vK=vec4(0.);gl_Position=put(p);}', FE);
          S.bx = E.prog('flat out vec4 vK;void main(){vec3 p=qr(iQ,aP*iS.xyz)+iP.xyz;p.xz*=1.+uAt.y*uAt.y*.12;vW=p;vN=qr(iQ,aN);vK=iC;gl_Position=put(p);}', FE);
          function ring(r0, r1, y0, y1) { return G.join([G.lathe([[r1, y1], [r0, y1]], 192), G.lathe([[r0, y1], [r0, y0]], 192), G.lathe([[r0, y0], [r1, y0]], 192)]); }
          var g = G.join([ring(R - 2.7, R + .3, -.34, 0), ring(R - 2.72, R - 2.55, -.5, .14), G.torus(R - 2.62, .045, 192, 6), G.move(G.torus(R - 2.62, .028, 192, 5), 1, [0, -.45, 0])]);
          for (var i = 0; i < g.p.length; i += 3) if (i / 3 >= g.p.length / 3 - (193 * 7 + 193 * 6)) g.p[i + 1] += 1.12;
          var ys = []; for (var t = 1; t <= NT; t++) ys.push(0, t * TIER, 0, 0); m.ring = E.mesh(g, { iP: ys });
          var P = [], Q = [], S1 = [], K = []; function bx(a, rad, y, sx, sy, sz, tilt, k) { P.push(Math.sin(a) * rad, y, -Math.cos(a) * rad, 0); Q.push.apply(Q, C.quat(-a, tilt || 0, 0)); S1.push(sx, sy, sz, 0); K.push.apply(K, k || [0, 0, 0, 0]); }
          for (i = 0; i < BAY; i++) { var a = i / BAY * TAU; bx(a, R - 1.1, NT * TIER / 2, .28, NT * TIER, 2.6); bx(a, R - 2.5, NT * TIER / 2, .9, NT * TIER, .22); bx(a, R - .2, NT * TIER / 2, 1.1, NT * TIER, .5);
            for (t = 0; t < NT; t++) { bx(a + TAU / BAY / 2, R - 1.75, (t + 1) * TIER - .62, 3.6, .09, .16, 0, [1, i, t, 0]); bx(a + TAU / BAY / 2, R - 1.75, (t + 1) * TIER - .5, 3.9, .14, .34); bx(a, R - 1.9, (t + 1) * TIER - .9, .2, .16, 2.4, .5); if (t) for (var k = 0; k < 5; k++) bx(a + (k + .5) / 5 * TAU / BAY, R - 2.62, t * TIER + .56, .04, 1.12, .04); } }
          m.bx = E.mesh(G.box(0), { iP: P, iQ: Q, iS: S1, iC: K });
        },
        function () { /* dome with a round window, floor */
          S.dome = E.prog('void main(){vW=aP;vN=aN;vU=aU;gl_Position=put(aP);}', LIGHT + 'void main(){gate();DEPTHONLY;float s=state(vW,.1);vec3 co=tint(s),n=-normalize(vN),v=normalize(uEye.xyz-vW);float a=atan(vW.x,-vW.z)/6.2831853,r=length(vW.xz);float ra=abs(fract(a*24.)-.5)*r*.262,rr=abs(fract(r/7.7)-.5)*7.7;float rib=max(smoothstep(.34,.28,ra),smoothstep(.30,.24,rr)),rs=smoothstep(1.3,.3,min(ra,rr))*(1.-rib);float pn=ns(vec2(floor(a*24.+.5),floor(r/7.7+.5))*7.);float gl=smoothstep(10.2,9.9,r);' +
            'vec3 tx=normalize(vec3(-vW.z,0.,vW.x)),ty=normalize(cross(n,tx));Skin k=wrap(vec2(a*72.,r*.12)+pn*3.,tx,ty,n,rib>.5?2.:0.,.7);vec3 b=k.c*(.7+.6*pn);n=normalize(k.n+tx*sign(fract(a*24.)-.5)*smoothstep(.20,.33,ra)*rib*.8);vec2 cr=core(vW,n,v,k.a);vec3 c=b*(co*cr.x*20.+co*(.05+1.5*exp(-max(r-10.,0.)*.16)))*(1.-.6*rs)+(b*1.4+.04)*co*min(cr.y,8.)*14.;' +
            'float pn2=.8+.35*ns(vec2(floor(a*24.),floor(r/3.4))*5.);vec3 sk=mix(mix(co,vec3(1.),.62)*3.6,vec3(1.,1.,1.)*4.2,smoothstep(9.,0.,r)*.5)*pn2;float bars=max(max(smoothstep(.16,.11,abs(sin(a*25.13))*r*.25),smoothstep(.22,.16,abs(r-5.2))),smoothstep(9.5,9.75,r));c=mix(c,sk,gl);c=mix(c,vec3(.010,.013,.014)+co*.05,gl*sat(bars));oC=vec4(haze(c,vW,s),1.);}');
          m.dome = E.mesh(G.lathe([0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { var a = i / 8 * Math.PI / 2; return [Math.max(.01, Math.cos(a) * (R + .4)), NT * TIER + Math.sin(a) * 15]; }), 96));
          S.fl = E.prog('void main(){vec3 p=vec3(aP.x,0.,aP.z);vW=p;vN=vec3(0,1,0);gl_Position=put(p);}', LIGHT + 'void main(){gate();DEPTHONLY;float s=state(vW,.16);vec3 co=tint(s),e=uEye.xyz-vW,v=normalize(e);float l=length(e),fl=smoothstep(60.,14.,l),r=length(vW.xz),a=atan(vW.x,-vW.z);' +
            /* marble slabs, each cut from another place and laid a hair out of level */
            'vec2 id=floor(vW.xz/3.+.5),q=vW.xz/3.+.5-id-.5;float hs=h2(id*3.7+2.),h7=h2(id*5.1+7.);vec2 tu=h7<.25?q:h7<.5?q.yx:h7<.75?-q:-q.yx;Skin k=wrap(tu*.62+vec2(hs*3.,h7*5.),vec3(1,0,0),vec3(0,0,1),vec3(0,1,0),1.,.45*fl);float fw=(fwidth(vW.x)+fwidth(vW.z))/3.;vec2 g=.5-abs(q);float jd=min(g.x,g.y),jt=smoothstep(.0045+fw,.0035,jd)*sat(.012/(fw+.004)),ch=smoothstep(.016,.004,jd)*(1.-jt);' +
            'vec3 n=k.n;n.xz+=(vec2(hs,h7)-.5)*.007+(g.x<g.y?vec2(-sign(q.x),0.):vec2(0.,-sign(q.y)))*ch*-.10;n.xz+=(vec2(ns(vW.xz*.9),ns(vW.xz*.9+9.))-.5)*.0045;n=normalize(n);float ro=sat(k.a+jt);' +
            'vec2 u=gl_FragCoord.xy/uRes.xy+n.xz*vec2(.45,.7);float bl=mix(.0008,.017,ro*ro+.12*ro);vec3 m=vec3(0.);float rn=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<12;i++){float z=(float(i)+rn)/12.,t=float(i)*2.4+rn*6.28;m+=min(texture(uMirror,u+vec2(cos(t)*.45,sin(t)*1.5)*sqrt(z)*bl).rgb,vec3(1.7));}m/=12.;float f=.045+.955*pow(1.-max(v.y,0.),4.2);f*=mix(1.,.55,ro);' +
            'vec3 b=k.c*(.75+.5*hs)*(1.-.8*jt);float oc=1.-.8*jt;' +
            /* the window in the dome, thrown down on the floor by the daylight behind it */
            'vec2 wp=vW.xz-vec2(-3.,3.);float wr=length(wp),wa=atan(wp.y,wp.x),win=smoothstep(15.4,14.4,wr)*(1.-.92*sat(smoothstep(.55,.25,abs(sin(wa*4.))*wr*.25)+smoothstep(.65,.35,abs(wr-7.8))+smoothstep(.5,.25,abs(wr-2.2))));win*=.75+.25*ns(vW.xz*.4+T*.05);' +
            'vec3 L=VX-vW;float ld=dot(L,L),cd=max(L.y/sqrt(ld),0.);vec3 dl=mix(vec3(.74,.98,.96),vec3(1.,.80,.52),s);vec3 c=b*(co*cd*34./(8.+ld*.05)+dl*win*2.6+co*.10)*oc+m*f*1.12*oc;vec3 hv=normalize(normalize(L)+v);c+=co*pow(max(dot(n,hv),0.),mix(500.,24.,ro))*f*2.;' +
            /* brass and light let into the stone */
            'float w2=fwidth(r)*.8,br=smoothstep(.10+w2,.07,abs(r-21.))+smoothstep(.05+w2,.03,abs(r-22.))+smoothstep(.13+w2,.09,abs(r-38.));float sp=abs(fract(a/6.2831853*8.+.5)-.5)*r*.785;br+=smoothstep(.09+w2,.06,sp)*step(21.,r)*step(r,38.);br=min(br,1.);c=mix(c,vec3(.34,.25,.12)*(m*1.3+co*.25+.04)*(.6+.6*k.h),br*.85);' +
            'float ln=smoothstep(.030+w2,.0,abs(r-21.))+smoothstep(.04+w2,.0,abs(r-38.))+smoothstep(.026+w2,.0,sp)*step(21.,r)*step(r,38.);float tk=abs(fract(a/6.2831853*144.)-.5)*r*.0436;ln+=smoothstep(.05,.02,tk)*step(22.4,r)*step(r,23.2)*.5;float pu=.6+.4*sin(r*.5-T*1.6);c+=co*ln*(.7+1.5*pu)*(.8+.6*s);' +
            'float gl=exp(-abs(r-21.)*2.2)+exp(-abs(r-38.)*2.2);c+=b*co*gl*(1.+pu)*2.2;c+=co*ring(vW)*1.2;oC=vec4(haze(c,vW,s),1.);}');
          m.fl = E.mesh(G.lathe([[R + 1, 0], [.01, 0]], 96));
        },
        function () { /* the spiral */
          var SP = 'vec3 sp(float s,float ph,float o,float z0,out float r){r=.35+s*s*15.5+s*2.2+o*s;float a=ph+4.6*pow(s,.62)*1.25-T*(.34)-uAt.x*1.4;float dz=-9.*exp(-r*.34)+z0*s*3.;vec3 p=vec3(cos(a)*r,sin(a)*r*.96,dz);p.yz=mat2(.94,.34,-.34,.94)*p.yz;return VX+p*(1.+uAt.y*uAt.y*1.6);}';
          S.sw = E.prog('out vec4 vK;' + LIGHT + SP + 'void main(){float s=aP.x,r,r2;vec3 c=sp(s,iP.x,iP.y,iP.w,r),d=sp(min(1.,s+.01),iP.x,iP.y,iP.w,r2)-sp(max(0.,s-.01),iP.x,iP.y,iP.w,r2);vec3 v=normalize(uEye.xyz-c),sd=normalize(cross(d,v));float w=iP.z*(.25+1.9*s)*smoothstep(1.,.7,s);vec3 p=c+sd*aP.y*2.*w;vW=p;vN=vec3(0,0,1);vU=vec2(s,aP.y*2.);vK=vec4(iP.x,iP.z,r,fract(iP.x*7.7));gl_Position=put(p);}',
            LIGHT + 'in vec4 vK;void main(){gate();DEPTHONLY;float st=state(vW,.12);float e=1.-abs(vU.y);float n=ns(vec2(vU.x*9.-T*.9+vK.w*40.,vU.y*2.5+vK.w*9.));float f=ns(vec2(vU.x*34.-T*2.6+vK.w*70.,vU.y*5.));float a=pow(e,1.6)*(.25+1.1*n*n+.6*f*n)*smoothstep(0.,.03,vU.x)*smoothstep(1.,.55,vU.x);vec3 co=mix(tint(st),vec3(1.),.42*exp(-vK.z*.16)+.18*f);float thin=smoothstep(.5,.08,vK.y);oC=vec4(co*a*(mix(.30,1.5,thin)+1.9*exp(-vK.z*.45))*(.84+.35*st),1.);}');
          var d = [], r = C.rng(9), n = small ? 70 : 130; for (var i = 0; i < n; i++) { var big = i < 16; d.push((big ? i % 8 : Math.floor(r() * 8)) / 8 * TAU + (big ? (i > 7 ? .16 : 0) : (r() - .5) * .62), (r() - .5) * 3.4, big ? .85 + .3 * r() : .035 + .13 * r() * r(), (r() - .5) * 1.6); }
          m.sw = E.mesh(quad(90), { iP: d });
          S.pt = E.prog(LIGHT + SP + 'out float vA;void main(){float s=fract(iP.x+T*(.02+.05*iP.y)),r;s=1.-s;vec3 p=sp(s*1.15,iP.z*6.283,(iP.y-.5)*6.,(iP.w-.5)*5.,r);if(iP.w>.72){p=vec3(sin(iP.x*50.)*30.*iP.y,fract(iP.z+T*.01*(1.+iP.y))*36.,cos(iP.x*50.)*30.*iP.y);}vec3 q=p+vec3(sin(T+iP.x*60.),cos(T*.8+iP.y*60.),0.)*.35;float k=touch(q);q+=normalize(q-VX)*k*2.;vW=q;vN=vec3(0);vU=vec2(0);vA=smoothstep(0.,.1,s)*smoothstep(1.,.85,s)*(.35+.65*iP.y);gl_Position=put(q);gl_PointSize=clamp((.05+.09*iP.y*iP.y)*uRes.y/gl_Position.w,1.,12.);}', LIGHT + 'in float vA;void main(){gate();float d=length(gl_PointCoord-.5)*2.;float s=state(vW,.12);oC=vec4(mix(tint(s),vec3(1.),.35)*vA*(exp(-d*d*5.)*1.7),1.);}');
          var q = []; for (i = 0; i < (small ? 1200 : 4200); i++) q.push(r(), r(), r(), r()); m.pt = E.points(q);
          S.gl = E.prog(LIGHT + 'void main(){vec3 z=normalize(uEye.xyz-VX),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x);vec3 p=VX+(x*aP.x+y*aP.y)*30.+z*2.;vW=p;vN=z;vU=aP.xy*2.;gl_Position=put(p);}', LIGHT + 'void main(){gate();float s=state(VX,.1),d=length(vU);float g=exp(-d*d*520.)*6.+exp(-d*17.)*.7+exp(-d*5.)*.09;oC=vec4(mix(tint(s),vec3(1.),exp(-d*24.)*.8)*g*smoothstep(1.,.6,d),1.);}');
          m.gl = E.mesh(G.grid(1, 1, function (s, t) { return [s - .5, t - .5, 0]; }));
        },
        function () { /* light from the round window, mist on the floor */
          S.sh = E.prog('void main(){vW=aP;vN=aN;vU=aU;gl_Position=put(aP);}', LIGHT + 'void main(){gate();vec3 v=normalize(uEye.xyz-vW);float s=state(vW,.1);float e=pow(abs(dot(normalize(vN),v)),1.6);float a=atan(vW.x,vW.z);float n=ns(vec2(a*9.,T*.12))*ns(vec2(a*23.+3.,T*.07));oC=vec4(tint(s)*e*(.04+.32*n)*smoothstep(0.,.25,vU.y)*smoothstep(0.,1.,vU.y),1.);}');
          m.sh = E.mesh(G.lathe([[21, 0], [17, 22], [12, 44], [9.5, 60]], 64));
          S.mi = E.prog('out float vI;void main(){vec3 p=vec3(aP.x*1.9,.15+iP.y,aP.z*1.9);vW=p;vN=vec3(0,1,0);vI=iP.x;gl_Position=put(p);}', LIGHT + 'in float vI;void main(){gate();float s=state(vW,.12);vec2 q=vW.xz*.09+vec2(T*.03*(vI-.5),T*.02);float n=fb(q+fb(q*1.7+vI*9.)*1.3+vI*17.);float r=length(vW.xz);float a=.34*smoothstep(.42,.85,n)*smoothstep(46.,30.,r)*(1.-.6*touch(vW))*smoothstep(1.,6.,length(uEye.xyz-vW));vec3 L=VX-vW;oC=vec4(tint(s)*a*(.05+3.2/(30.+dot(L,L)*.12)),1.);}');
          m.mi = E.mesh(G.lathe([[24.5, 0], [.01, 0]], 48), { iP: [0, .1, 0, 0, .3, .8, 0, 0, .6, 1.6, 0, 0, .9, 2.7, 0, 0, .45, 4.1, 0, 0].slice(0, small ? 12 : 20) });
        },
        function () { tx.card = E.tex(sheet(small)); }, function () { tx.pack = E.tex(pack(small)); },
        function () { /* cards and packs */
          S.cd = E.prog(LIGHT + 'out vec4 vC;out vec3 vT;void main(){float t=T*(.6+.5*iQ.w),k,sc=iP.w;vec3 c;if(iS.w>.5){c=iP.xyz+vec3(sin(t*.5+iQ.x*9.)*.35,sin(t*.7+iQ.y*9.)*.45,0.);}else{float a=iP.x+T*.05*(1.+iQ.w)*iP.z;c=VX+vec3(cos(a)*iP.y,sin(a)*iP.y*.8+sin(t*.5+iQ.x*20.)*.8,iS.x+sin(a*2.)*3.);}' +
            'k=touch(c);float fl=ring(c);vec3 tov=normalize(uEye.xyz-c);vec2 dp=scr(c)-uPtr.xy;dp.x*=uRes.z;vec3 rt=normalize(cross(vec3(0,1,0),tov));vec3 up=cross(tov,rt);float ld=length(dp);c+=(rt*dp.x+up*dp.y)/max(ld,.03)*k*1.4*exp(-ld*2.5)+tov*k*1.2;c+=(c-VX)*uAt.y*uAt.y*1.1+tov*uAt.y*uAt.y*12.*fract(iQ.x*7.3);' +
            'float face=sat(k*1.3);float ry=iQ.x*6.283+t*iQ.z*(iS.w>.5?.0:1.)+fl*6.283,rx=(iQ.y-.5)*1.2+sin(t*.6)*.12,rz=(iQ.w-.5)*.9;if(iS.w>.5){ry=iS.x+sin(t*.55+iQ.x*20.)*.22+fl*6.283;rx=(iQ.y-.5)*.3+sin(t*.43)*.07;rz=iS.y+sin(t*.37)*.05;}float by=atan(tov.x,tov.z);float ny=mod(ry-by+PI,2.*PI)-PI;ry=mix(ry,by,face)+0.*ny;rx*=1.-face;rz*=1.-face*.8;' +
            'vec3 p=aP*sc,n=aN;float s,d;s=sin(rz);d=cos(rz);p.xy=mat2(d,s,-s,d)*p.xy;n.xy=mat2(d,s,-s,d)*n.xy;s=sin(rx);d=cos(rx);p.yz=mat2(d,s,-s,d)*p.yz;n.yz=mat2(d,s,-s,d)*n.yz;s=sin(ry);d=cos(ry);p.xz=mat2(d,-s,s,d)*p.xz;n.xz=mat2(d,-s,s,d)*n.xz;vW=c+p;vN=n;vU=aU;vC=iC;vT=aP;gl_Position=put(vW);}',
            LIGHT + 'in vec4 vC;in vec3 vT;uniform sampler2D uTx;uniform float uPack;' +
            /* what a shiny thing in this hall sees */
            'vec3 env(vec3 w,vec3 r,float s,float ro){vec3 co=tint(s);vec3 L=VX-w;float h=dot(normalize(L),r);vec3 c=co*(pow(max(h,0.),mix(40.,6.,ro))*2.2+.05);float b=smoothstep(mix(.7,.2,ro),1.,sin(r.y*17.+atan(r.x,r.z)*1.))*smoothstep(.3,.0,abs(fract(atan(r.x,r.z)*3.82)-.5)-.2);c+=mix(co,vec3(1.),.5)*b*.55*(1.-abs(r.y)*.6);c+=co*smoothstep(.75,1.,r.y)*1.6;return c;}' +
            'void main(){gate();DEPTHONLY;float s=state(vW,.16);vec3 n=normalize(vN),v=normalize(uEye.xyz-vW),r=reflect(-v,n);vec3 co=tint(s),b;float me=0.,ro=.35;vec3 em=vec3(0.);' +
            'if(uPack>.5){b=texture(uTx,vU).rgb;float e=smoothstep(.93,.99,abs(vU.y*2.-1.));float cr=sin(vT.y*70.+sin(vT.x*5.))*step(.86,abs(vU.y*2.-1.));n=normalize(n+vec3(0.,cr*.35,0.)+.13*(vec3(n3(vT*2.3+vC.y),n3(vT*vec3(3.,1.6,3.)+7.),n3(vT*vec3(3.,1.6,3.)+17.))-.5));r=reflect(-v,n);ro=.18;float f=fres(n,v,.10);em=b*b*b*2.4*vec3(.7,1.,.95);vec3 c=b*(.12+.5*co*lamps(vW,n))+env(vW,r,s,ro)*(f*1.5+.10)+em;c+=vec3(.1,.9,.8)*pow(1.-abs(dot(n,v)),3.)*.5;oC=vec4(haze(c,vW,s*.0+s),1.);return;}' +
            'if(vU.x<0.){b=vec3(.02);me=0.;}else{bool bk=dot(vT,vec3(0,0,1))<0.;float d=bk?7.:vC.x;vec2 g=vec2(mod(d,4.),d>3.5?0.:1.);vec2 u=vec2(vU.x,1.-(1.-vU.y)*.7);b=textureGrad(uTx,vec2((g.x+u.x)/4.,(g.y+u.y)/2.),dFdx(vU)*vec2(.25,.35),dFdy(vU)*vec2(.25,.35)).rgb;vec2 q=abs(vT.xy)-vec2(1.25,1.75)+.075+.14;float rd=length(max(q,0.))+min(max(q.x,q.y),0.)-.14;float aa=fwidth(rd);me=smoothstep(.034+aa,.034-aa,abs(rd));b=mix(b,vec3(1.,.66,.26),me);b*=mix(1.,.55+.9*smoothstep(-.03,.03,rd),me);' +
            /* foil: a slow rainbow that moves with your eye */
            'float pic=step(abs(vT.x),.94)*step(-.8,vT.y)*step(vT.y,1.44)*(bk?0.:1.);vec3 ir=.5+.5*cos(6.283*(dot(r,vec3(.8,1.1,.4))*1.7+vT.y*.18+vec3(0.,.33,.67)));em+=ir*pic*(.03+.4*pow(max(0.,1.-abs(dot(r,normalize(vec3(.3,.5,.8)))-.3)*2.2),4.))*(.25+b);}' +
            'float f=fres(n,v,.045);vec3 li=co*(.20+1.3*max(0.,dot(n,normalize(VX-vW)))*30./(30.+.6*dot(VX-vW,VX-vW)))+vec3(.42)*(.45+.55*max(0.,dot(n,normalize(vec3(.2,.6,.9)))));vec3 c=mix(b*li*1.35,b*(env(vW,r,s,.4)*1.5+.32),me)+env(vW,r,s,.12)*f*.7*(1.-me)+em;c+=mix(co,vec3(1.,.8,.5),.5)*me*pow(max(dot(r,normalize(VX-vW)),0.),20.)*2.;oC=vec4(haze(c,vW,s),1.);}');
          var r = C.rng(21), P = [], Q = [], S1 = [], K = [], A = [], B = [], D = [], F = [];
          /* by hand, near the eye: [x, y, z, size, which, turn, lean] */
          var near = small ? [[-5.4, 17, 9, 1.15, 0, .3, .12], [5, 8, 11, 1.1, 2, -.35, -.14], [-4.6, 5.6, 13, .8, 1, .4, -.2], [5.6, 19.5, 6, 1.2, 6, -.3, .16]] : [[-14.5, 6.6, 9, 1.55, 0, .35, .10], [13.6, 18.4, 7, 1.7, 2, -.36, -.1], [-20, 19, 1, 1.35, 3, .5, .22], [21.5, 9.5, 4, 1.3, 1, -.55, -.12], [-23, 10.5, 4, 1.2, 4, .6, .06], [-8.5, 24, 0, 1.2, 5, .2, -.12], [10.4, 3.6, 13, .8, 6, -.4, .2], [-7, 3.2, 14, .7, 1, .3, -.22], [19, 25, -2, 1.3, 6, -.4, .15], [-3.6, 3.4, 15, .55, 5, .1, .35], [25, 17, -3, 1.2, 0, -.5, .1], [-26, 25, -5, 1.3, 2, .5, -.1]];
          near.forEach(function (c) { P.push(c[0], c[1], c[2], c[3]); Q.push(r(), r(), .3 * r(), r()); S1.push(c[5], c[6], 0, 1); K.push(c[4], r(), 0, 0); });
          for (var i = 0; i < (small ? 34 : 84); i++) { P.push(r() * TAU, 10 + r() * 17, r() < .5 ? 1 : .6, .42 + r() * .5); Q.push(r(), r(), .25 + r() * .8, r()); S1.push(-8 + r() * 18, 0, 0, 0); K.push(Math.floor(r() * 7), r(), 0, 0); }
          m.cd = E.mesh(cardShape(), { iP: P, iQ: Q, iS: S1, iC: K });
          (small ? [[4.9, 13.4, 10, 1.05, -.3, -.12], [-5.6, 11.4, 8, .95, .35, .14]] : [[-11.6, 17.4, 8, 1.25, .38, .12], [13.4, 7.6, 10.5, 1.25, -.34, -.08]]).forEach(function (c) { A.push(c[0], c[1], c[2], c[3]); B.push(r(), r(), .3, r()); D.push(c[4], c[5], 0, 1); F.push(0, r(), 0, 0); });
          for (i = 0; i < (small ? 6 : 14); i++) { A.push(r() * TAU, 12 + r() * 14, 1, .45 + r() * .3); B.push(r(), r(), .3 + r() * .5, r()); D.push(-7 + r() * 14, 0, 0, 0); F.push(0, r(), 0, 0); }
          m.pk = E.mesh(packShape(), { iP: A, iQ: B, iS: D, iC: F });
        }],
      draw: function (ps) {
        E.two(false); E.paint(S.dr, m.dr); E.two(true); E.paint(S.fe, m.ring); E.paint(S.bx, m.bx); E.paint(S.dome, m.dome); if (!ps) E.paint(S.fl, m.fl);
        E.paint(S.cd, m.cd, { uTx: { tex: tx.card, at: 0 }, uPack: 0 }); E.paint(S.cd, m.pk, { uTx: { tex: tx.pack, at: 0 }, uPack: 1 });
        E.add(); E.paint(S.sh, m.sh); E.paint(S.sw, m.sw); E.paint(S.gl, m.gl); if (!ps) { E.paint(S.pt, m.pt); E.paint(S.mi, m.mi); } E.solid();
      }
    };
  });
})();
