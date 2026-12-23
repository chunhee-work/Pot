/* The opening of /oeru: one object in the site's own white room, drawn inside the site's own scene, and it becomes the site's own cube.
   The word stands in liquid metal, melts into four drops, runs together and sets as the cube.
   state.out: 0 the opening, 1 the scene is the site's own. 
   state.ptr: where the mouse was and is on the picture, and how hard it pressed. */
window.OERU_OPEN=function(state){
  var G={"o":[579,"M49 239Q49 303 78 361Q107 419 162 455Q217 491 289 491Q362 491 417 455Q472 419 501 361Q531 303 531 239Q531 178 501 119Q472 61 416 23Q361 -14 289 -14Q217 -14 162 23Q108 61 78 119Q49 178 49 239M435 239Q435 336 396 397Q358 459 289 459Q222 459 183 397Q144 336 144 239Q144 179 161 128Q179 78 211 48Q244 19 289 19Q357 19 396 82Q435 146 435 239"],"e":[547,"M494 119Q494 116 491 110Q470 61 420 23Q371 -14 296 -14Q227 -14 170 17Q114 48 81 103Q49 159 49 231Q49 294 76 354Q103 415 156 453Q209 492 283 492Q365 492 420 441Q476 391 492 302L492 298Q492 279 472 279L166 277Q145 277 145 259L145 240Q145 144 192 90Q240 36 315 36Q412 36 471 125Q475 131 480 131Q483 131 489 127Q494 124 494 119M156 338Q155 336 155 331Q155 323 160 318Q166 314 175 314L369 316Q379 316 384 319Q390 323 390 329Q388 394 356 426Q324 459 277 459Q238 459 205 428Q172 398 156 338"],"r":[447,"M441 431Q441 412 427 399Q413 386 393 386Q376 386 350 404Q337 413 327 418Q317 423 305 423Q262 423 213 357Q205 345 205 331L204 69Q204 42 221 34Q238 26 267 26L279 26Q287 26 287 13Q287 0 279 0L46 0Q39 0 39 13Q39 26 46 26L58 26Q87 26 103 34Q120 42 120 69L118 378Q118 399 109 409Q100 420 86 423Q73 426 46 429Q37 430 37 445Q37 452 42 454Q53 459 126 474Q194 490 182 487L188 488Q196 488 200 482Q205 477 205 468L205 428Q205 413 215 413Q224 413 236 425Q266 456 298 474Q331 492 363 492Q396 492 418 474Q441 456 441 431"],"u":[616,"M577 25Q577 16 570 14L510 5L435 -7L431 -7Q413 -7 413 13L413 41Q413 58 402 58Q395 58 388 50Q330 -10 255 -10Q171 -10 133 34Q96 79 95 143Q94 217 94 378Q93 408 76 417Q60 426 22 429Q13 430 13 442Q13 452 19 454L113 477Q129 480 157 487L163 488Q180 488 180 468Q179 436 179 322Q179 176 180 154Q187 40 278 40Q313 40 346 58Q379 77 403 114Q411 126 411 140L408 377Q408 398 399 408Q390 419 376 422Q362 426 336 429Q327 430 327 445Q327 451 333 453Q342 456 423 475L471 486L477 487Q485 487 489 481Q494 476 494 467L495 85Q495 46 538 39Q544 38 558 38Q570 38 573 35Q577 32 577 25"]},W='oeru',CELL=3,PAD=70,Y0=-30,Y1=510;
  function c01(v){return v<0?0:v>1?1:v}function io(t){t=c01(t);return t*t*(3-2*t)}function seg(v,a,b){return c01((v-a)/(b-a))}function mix(a,b,t){return a+(b-a)*t}
  /* for each point near a letter: how far it is from the outline (inside below zero), and how high a liquid would stand there, held by the outline alone */
  function field(){var cw=[].map.call(W,function(c){return Math.ceil((G[c][0]+PAD)/CELL)}),h=Math.ceil((Y1-Y0+PAD)/CELL),w=cw.reduce(function(a,b){return a+b}),D=new Float32Array(w*h),x0=0,cells=[],R=[];
    [].forEach.call(W,function(c,i){var L=[],p=null,q=null;function to(x,y){L.push(p[0],p[1],x,y);p=[x,y]}
      G[c][1].replace(/([MLQC])([^MLQC]+)/g,function(_,k,n){n=n.trim().split(/ +/).map(Number);if(k==='M'){if(q)to(q[0],q[1]);p=q=n}else if(k==='L')to(n[0],n[1]);else{var a=p,N=14;for(var j=1;j<=N;j++){var t=j/N,u=1-t;if(k==='Q')to(u*u*a[0]+2*u*t*n[0]+t*t*n[2],u*u*a[1]+2*u*t*n[1]+t*t*n[3]);else to(u*u*u*a[0]+3*u*u*t*n[0]+3*u*t*t*n[2]+t*t*t*n[4],u*u*u*a[1]+3*u*u*t*n[1]+3*u*t*t*n[3]+t*t*t*n[5])}}});to(q[0],q[1]);
      for(var r=0;r<h;r++)for(var s=0;s<cw[i];s++){var X=(s+.5)*CELL-PAD/2,Y=(r+.5)*CELL+Y0-PAD/2,b=1e12,wn=0;
        for(var j=0;j<L.length;j+=4){var ax=L[j],ay=L[j+1],dx=L[j+2]-ax,dy=L[j+3]-ay,l=dx*dx+dy*dy,ex=X-ax,ey=Y-ay,t=l?(ex*dx+ey*dy)/l:0;t=t<0?0:t>1?1:t;var fx=ex-dx*t,fy=ey-dy*t,d=fx*fx+fy*fy;if(d<b)b=d;
          if(ay<=Y){if(ay+dy>Y&&dx*ey-ex*dy>0)wn++}else if(ay+dy<=Y&&dx*ey-ex*dy<0)wn--}
        D[r*w+x0+s]=Math.sqrt(b)*(wn?-1:1)/1000}
      cells.push([x0,cw[i]]);x0+=cw[i]});
    var H=new Float32Array(w*h);var In=[],E=CELL/1000,j,n,q,c;for(j=0;j<w*h;j++)if(D[j]<0)In.push(j);
    var O=[1,-1,w,-w];In.forEach(function(j){var s=0,o=0;for(q=0;q<4;q++){c=D[j+O[q]];if(c>=0)s+=1+Math.min(6,c/Math.max(1e-5,-D[j]));else o|=1<<q}R.push(s,o)});
    for(n=0;n<90;n++)for(j=0;j<In.length;j++){var k=In[j],a=R[2*j+1],S=2*E*E,N=R[2*j];for(q=0;q<4;q++)if(a>>q&1){S+=H[k+O[q]];N++}H[k]+=1.86*(S/N-H[k])}
    for(j=0;j<w*h;j++)if(D[j]>=0){var m=0,z=0;for(q=0;q<4;q++){k=j+O[q];if(k>=0&&k<w*h&&D[k]<0){m+=-H[k]*Math.min(6,D[j]/Math.max(1e-5,-D[k]));z++}}H[j]=z?m/z:-.07*D[j]}
    /* the same distance, softened twice: the shapes the letters pass through while they gather into drops */
    function soft(src,g){var A=new Float32Array(src),B=new Float32Array(w*h),n=Math.round(g*2.5),K=[],s=0;for(var i=-n;i<=n;i++){K.push(Math.exp(-i*i/(2*g*g)));s+=K[i+n]}
      cells.forEach(function(c){for(var y=0;y<h;y++)for(var x=0;x<c[1];x++){var v=0;for(var i=-n;i<=n;i++)v+=K[i+n]*A[y*w+c[0]+Math.max(0,Math.min(c[1]-1,x+i))];B[y*w+c[0]+x]=v/s}
        for(y=0;y<h;y++)for(x=0;x<c[1];x++){v=0;for(i=-n;i<=n;i++)v+=K[i+n]*B[Math.max(0,Math.min(h-1,y+i))*w+c[0]+x];A[y*w+c[0]+x]=v/s}});return A}
    var s1=soft(D,10),s2=soft(s1,24),B=new Float32Array(w*h*2),Q=new Float32Array(w*h*4);for(j=0;j<w*h;j++){B[2*j]=Q[4*j]=D[j];B[2*j+1]=Q[4*j+1]=H[j];Q[4*j+2]=s1[j];Q[4*j+3]=s2[j]}return{D:B,Q:Q,w:w,h:h,cells:cells}}

  /* The water of oeru's own About page (WaterField.tsx in the oeru source): a height field that follows the wave equation. The mouse presses it down where it passes; rings and a wake spread, cross and die away. */
  var FLAT=`void main(){gl_Position=vec4(position.xy,0.,1.);}`;
  var SIM=`uniform sampler2D uPrev; uniform vec2 uTexel; uniform vec4 uSeg; uniform float uForce; uniform float uRad; uniform float uAspect;
void main(){
  vec2 uv = gl_FragCoord.xy * uTexel;
  vec4 s = texture(uPrev, uv);
  float l = texture(uPrev, uv - vec2(uTexel.x, 0.0)).r, r = texture(uPrev, uv + vec2(uTexel.x, 0.0)).r;
  float d = texture(uPrev, uv - vec2(0.0, uTexel.y)).r, u = texture(uPrev, uv + vec2(0.0, uTexel.y)).r;
  // each cell is pulled toward the mean of its neighbours; a trace of thickness (the water is not ideal) keeps the finest
  // chatter of the grid from showing
  float mean = (l + r + d + u) * 0.25;
  float n = 2.0 * s.r - s.g + 1.6 * (mean - s.r);
  n = mix(n, mean, 0.035);
  n *= 0.986;
  // the edges take most of a wave rather than throwing it all back
  vec2 e = min(uv, 1.0 - uv);
  n *= mix(0.9, 1.0, smoothstep(0.0, 0.05, min(e.x, e.y)));
  if (uForce > 0.0) {
    vec2 a = uSeg.xy, b = uSeg.zw, pa = uv - a, ba = b - a;
    pa.x *= uAspect; ba.x *= uAspect;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    float dist = length(pa - ba * h);
    n -= uForce * exp(-dist * dist / (uRad * uRad));
  }
  // where the water has been woken: the touch wakes it, the rings carry it outward, and it settles back to stillness
  float wl = texture(uPrev, uv - vec2(uTexel.x, 0.0)).b, wr = texture(uPrev, uv + vec2(uTexel.x, 0.0)).b;
  float wd = texture(uPrev, uv - vec2(0.0, uTexel.y)).b, wu = texture(uPrev, uv + vec2(0.0, uTexel.y)).b;
  float w = mix(s.b, (wl + wr + wd + wu) * 0.25, 0.5) * 0.9935;
  w = max(w, min(1.0, abs(n) * 2.2));
  if (uForce > 0.0) {
    vec2 a = uSeg.xy, b = uSeg.zw, pa = uv - a, ba = b - a;
    pa.x *= uAspect; ba.x *= uAspect;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    float dist = length(pa - ba * h);
    w = max(w, exp(-dist * dist / (uRad * uRad * 9.0)));
  }
  gl_FragColor = vec4(clamp(n, -4.0, 4.0), s.r, clamp(w, 0.0, 1.0), 1.0);
}`;
  /* what the water does to the white floor: it bends the light into a net, and glints. Still water is not there at all */
  var FLOOR=`uniform sampler2D uSim; uniform vec2 uRes; uniform float uTime;
uniform vec3 uWater; uniform vec3 uDeep; uniform float uNet; uniform float uAmp; uniform float uGlint; uniform float uK; uniform float uLine; uniform float uSun; uniform float uShow;
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// the swell: real water is many plain waves of different lengths crossing in different directions, the long ones tall and slow,
// the short ones low and quick, each front a little bent. This gives the slope of the surface (g) and how it curves (xx, yy, xy).
void swell(vec2 p, out vec2 g, out vec2 gb, out vec3 cv){
  float t = uTime;
  p += 0.22 * vec2(sin(p.y * 0.71 + t * 0.19) + 0.5 * sin(p.y * 1.63 - t * 0.13), cos(p.x * 0.63 - t * 0.16) + 0.5 * cos(p.x * 1.41 + t * 0.11));
  g = vec2(0.0); gb = vec2(0.0); cv = vec3(0.0);
  float f = 0.82, ang = 0.6;
  for (int i = 0; i < 10; i++) {
    vec2 d = vec2(cos(ang), sin(ang)), n = vec2(-d.y, d.x);
    float ph = float(i) * 1.91;
    float psi = dot(p, n) * f * 0.37 + ph;
    float th = dot(p, d) * f + t * (0.34 + 0.2 * sqrt(f)) + ph + 0.6 * sin(psi);
    vec2 q = f * (d + 0.222 * cos(psi) * n);
    float a = uAmp / pow(f, 1.2);
    g += a * cos(th) * q;
    if (i == 3) gb = g;
    cv += -a * sin(th) * vec3(q.x * q.x, q.y * q.y, q.x * q.y);
    f *= 1.36; ang += 2.399;
  }
}
// the skin of the water: wavelets a finger wide that the breeze keeps on top of the swell. Too small to move the light on the floor,
// but each one is a tiny mirror, which is why sunlight on water comes as a scatter of sparks and not as one patch.
vec2 skin(vec2 p){
  float t = uTime; vec2 g = vec2(0.0);
  float f = 17.0, ang = 1.3;
  for (int i = 0; i < 6; i++) {
    vec2 d = vec2(cos(ang), sin(ang));
    float th = dot(p, d) * f + t * (1.1 + 0.25 * sqrt(f)) + float(i) * 2.7 + 1.4 * sin(dot(p, vec2(-d.y, d.x)) * f * 0.31 + float(i));
    g += 0.15 * cos(th) * d;
    f *= 1.31; ang += 2.399;
  }
  return g;
}
void main(){
  vec2 span = vec2(3.0 * uRes.x / uRes.y, 3.0);
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = uv * span;
  vec2 g, gb; vec3 cv;
  swell(p, g, gb, cv);
  // the rings the pointer left, read from the surface
  vec2 gr = vec2(0.0);
  float woke = 0.0;
  {
    woke = texture(uSim, uv).b; if (woke < 0.02) discard;
    vec2 tx = 1.0 / vec2(textureSize(uSim, 0));
    vec2 e = tx * span;
    float c = texture(uSim, uv).r;
    float l = texture(uSim, uv - vec2(tx.x, 0.0)).r, r = texture(uSim, uv + vec2(tx.x, 0.0)).r, d = texture(uSim, uv - vec2(0.0, tx.y)).r, u = texture(uSim, uv + vec2(0.0, tx.y)).r;
    float ld = texture(uSim, uv - tx).r, ru = texture(uSim, uv + tx).r, rd = texture(uSim, uv + vec2(tx.x, -tx.y)).r, lu = texture(uSim, uv + vec2(-tx.x, tx.y)).r;
    float s = 0.07;
    gr = s * vec2((r - l) / (2.0 * e.x), (u - d) / (2.0 * e.y));
    g += gr;
    cv += s * vec3((r - 2.0 * c + l) / (e.x * e.x), (u - 2.0 * c + d) / (e.y * e.y), (ru - rd - lu + ld) / (4.0 * e.x * e.y));
  }
  // light through the surface: a ray that enters at p lands at p + k * slope. Where the landing points crowd, the floor is bright:
  // thin wandering lines where the crowding is total, the same net of light that lies on a pool floor.
  float k = uK * uNet;
  float det = (1.0 + k * cv.x) * (1.0 + k * cv.y) - k * k * cv.z * cv.z;
  float net = 1.0 / (abs(det) + 0.07);       // 1 on flat water
  float line = smoothstep(2.2, 9.0, net);
  // the floor is paler where the water is shallow; the far corner runs deeper
  float deep = smoothstep(0.2, 1.2, length((uv - vec2(-0.05, 0.1)) * vec2(0.8, 1.0)));
  vec3 col = mix(uWater, uDeep, deep * 0.8);
  vec2 sunDir = normalize(vec2(-0.6, 0.8));
  // the broad backs of the swell: the side toward the sun carries more light, the far side shows the water's own blue
  float lit = dot(gb + gr, sunDir);
  col += (lit > 0.0 ? lit * 0.16 * (vec3(1.0) - col) * 2.0 : lit * vec3(0.16, 0.085, 0.02));
  // the soft part of the net: a little more or less light on the floor
  float dl = clamp(net - 1.0, -0.6, 1.5);
  col += (dl > 0.0 ? dl * 0.045 : dl * 0.1) * vec3(1.0, 0.6, 0.2);
  col = mix(col, vec3(1.0), line * uLine);
  // glints: every bit of surface whose slope is just right mirrors the sun. The skin breaks each patch into sparks.
  vec2 off = g + skin(p) - sunDir * uSun;
  float sun = exp(-dot(off, off) * 30.0);
  col = mix(col, vec3(1.0), smoothstep(0.6, 0.86, sun) * uGlint);
  col = clamp(col, 0.0, 1.0);
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) / 255.0;
  // the page is white and still. The water shows only where a touch has woken it, and goes back to white as it settles.
  gl_FragColor = vec4(col, smoothstep(0.02, 0.55, woke) * uShow);
}`;
  var VERT=`varying vec3 vP;varying vec3 vE;varying vec4 a0;varying vec4 a1;varying vec4 a2;
void main(){vP=position;mat4 m=modelViewMatrix;vE=(inverse(m)*vec4(0.,0.,0.,1.)).xyz;a0=vec4(m[0][0],m[1][0],m[2][0],m[3][0]);a1=vec4(m[0][1],m[1][1],m[2][1],m[3][1]);a2=vec4(m[0][2],m[1][2],m[2][2],m[3][2]);gl_Position=projectionMatrix*m*vec4(position,1.);}`;
  var HEAD=`precision highp float;precision highp sampler2D;
varying vec3 vP;varying vec3 vE;varying vec4 a0;varying vec4 a1;varying vec4 a2;
uniform sampler2D tG,tN,matcap;uniform vec4 uG[4];uniform vec2 uT;uniform float K,PX,S,ROT,ZM;
uniform sampler2D uSim;uniform vec2 uRes;uniform float WET,WH;vec2 gW;float gS;
const float HB=2.215,RB=.22;uniform float Q;float gE;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,float h,float r){vec3 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float glyph(int i,vec2 p){vec4 g=uG[i];vec2 h=vec2(g.y,uT.y*CELLE)*.5-CELLE*.5,c=clamp(p,-h,h);return texture2D(tG,vec2(g.x+c.x/CELLE,.5*uT.y+c.y/CELLE)/uT).r+length(p-c);}
vec2 both(int i,vec2 p){vec4 g=uG[i];vec2 h=vec2(g.y,uT.y*CELLE)*.5-CELLE*.5,c=clamp(p,-h,h);return texture2D(tG,vec2(g.x+c.x/CELLE,.5*uT.y+c.y/CELLE)/uT).rg+vec2(1.,-.07)*length(p-c);}
/* the slope of the liquid skin, read smoothly from sixteen points */
vec3 slope(int i,vec2 p){vec4 g=uG[i];vec2 u=vec2(g.x+p.x/CELLE,.5*uT.y+p.y/CELLE)-.5,f=fract(u);ivec2 b=ivec2(floor(u));vec2 a=1.-f;
  vec4 wx=vec4(a.x*a.x*a.x,3.*f.x*f.x*f.x-6.*f.x*f.x+4.,-3.*f.x*f.x*f.x+3.*f.x*f.x+3.*f.x+1.,f.x*f.x*f.x)/6.,wy=vec4(a.y*a.y*a.y,3.*f.y*f.y*f.y-6.*f.y*f.y+4.,-3.*f.y*f.y*f.y+3.*f.y*f.y+3.*f.y+1.,f.y*f.y*f.y)/6.;
  vec4 dx=vec4(-a.x*a.x,3.*f.x*f.x-4.*f.x,-3.*f.x*f.x+2.*f.x+1.,f.x*f.x)*.5,dy=vec4(-a.y*a.y,3.*f.y*f.y-4.*f.y,-3.*f.y*f.y+2.*f.y+1.,f.y*f.y)*.5;vec3 s=vec3(0.);
  for(int y=0;y<4;y++)for(int x=0;x<4;x++){float v=texelFetch(tN,b+ivec2(x-1,y-1),0).g;s+=v*vec3(dx[x]*wy[y],wx[x]*dy[y],wx[x]*wy[y]);}return vec3(s.xy/CELLE,s.z);}
/* the site's own surface for its cube */
vec3 skin(vec3 n,vec3 p){vec3 v=normalize(-vec3(dot(a0,vec4(p,1.)),dot(a1,vec4(p,1.)),dot(a2,vec4(p,1.)))),m=normalize(vec3(dot(a0.xyz,n),dot(a1.xyz,n),dot(a2.xyz,n)));
  vec3 x=normalize(vec3(v.z,0.,-v.x)),y=cross(v,x);vec2 uv=vec2(dot(x,m),dot(y,m))*.495+.5;vec3 vOwn=n;
  vec4 matcapColor=texture2D(matcap,uv);
  /*SKIN*/
  return matcapColor.rgb;}
/* a lamp: a soft-edged white panel, seen in a mirror */
float lamp(vec3 r,vec3 n,vec3 u,vec2 s,float e){float c=dot(r,n);if(c<=0.02)return 0.;vec3 v=cross(n,u);vec2 q=abs(vec2(dot(r,u),dot(r,v))/c)-s;vec2 f=smoothstep(e,-e,q);return f.x*f.y;}
/* the room as polished metal sees it: dark, with a few long lamps and the pale floor */
vec3 studio(vec3 r){
  vec3 c=mix(vec3(.006,.022,.052),vec3(.02,.075,.16),smoothstep(-.1,.95,r.y));
  c=mix(c,vec3(.03,.15,.40),smoothstep(.0,-.55,r.y));c=mix(c,vec3(.32,.62,.95),smoothstep(-.5,-.98,r.y));
  c+=vec3(.05,.16,.34)*exp(-abs(r.y+.03)*16.);
  float k=lamp(r,normalize(vec3(-.18,.86,.5)),vec3(1.,0.,0.),vec2(1.25,.42),.05);
  c=mix(c,vec3(1.)*(.82+.18*r.x),k);
  float a=lamp(r,normalize(vec3(-.8,.12,.6)),normalize(vec3(.6,0.,.8)),vec2(.16,1.6),.02);c=mix(c,vec3(.93,.97,1.),a);
  a=lamp(r,normalize(vec3(-.52,.12,.85)),normalize(vec3(.85,0.,.52)),vec2(.03,1.4),.008);c=mix(c,vec3(.75,.88,1.),a*.9);
  a=lamp(r,normalize(vec3(.88,.05,.48)),normalize(vec3(.48,0.,-.88)),vec2(.3,1.7),.06);c=mix(c,vec3(.55,.78,1.),a*.95);
  a=lamp(r,normalize(vec3(.62,.05,.78)),normalize(vec3(.78,0.,-.62)),vec2(.022,1.5),.006);c=mix(c,vec3(1.),a);
  return c;}
vec3 done(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
`;
  var MAIN=`
/* the slope of the water here, smooth between the cells of its grid. Faint rings still show on the metal, and a hard stroke never tears a letter apart */
vec2 wave(){vec2 n=vec2(textureSize(uSim,0)),e=2./n,u=gl_FragCoord.xy/uRes;float h=3.*e.y;vec2 g=.07*vec2(texture2D(uSim,u+vec2(e.x,0.)).r-texture2D(uSim,u-vec2(e.x,0.)).r,texture2D(uSim,u+vec2(0.,e.y)).r-texture2D(uSim,u-vec2(0.,e.y)).r)/(2.*h);
  return g*WET*.3/(length(g)+.11);}
void main(){vec3 B=vP;gE=0.;gW=WET>0.?wave():vec2(0.);
  /* the word lies in the water: its outline is seen through the waves */
  B.xy+=gW*WH;vec3 X=dFdx(B),Y=dFdy(B);gS=clamp(sqrt(max(dot(X,X)/dot(dFdx(vP),dFdx(vP)),dot(Y,Y)/dot(dFdy(vP),dFdy(vP)))),1.,4.);vec4 o=one(B);
  if(gE>.5&&Q>.5){vec4 e=o;e.rgb*=e.a;vec4 s=e;e=one(B+X*.3+Y*.12);e.rgb*=e.a;s+=e;e=one(B-X*.3-Y*.12);e.rgb*=e.a;s+=e;float n=3.;if(Q>.9){e=one(B-X*.12+Y*.3);e.rgb*=e.a;s+=e;e=one(B+X*.12-Y*.3);e.rgb*=e.a;s+=e;n=5.;}s/=n;if(s.a>0.)s.rgb/=s.a;o=s;}
  if(o.a<.002)discard;gl_FragColor=vec4(done(o.rgb),o.a);}`;

  var BODY=`uniform vec4 uL[4];uniform float RUN,DROP;
const float A=1.12,WN=1.3;
/* a letter: as high as the liquid stands, the same behind */
float letter(int i,vec3 q){vec2 g=both(i,q.xy/S);float d=g.x*S,z=abs(q.z);if(d>0.)return length(vec2(d+S*.056,z))-S*.056;return max((z-A*S*sqrt(max(g.y,0.)))*.5,max(d,z-ZM));}
/* a letter on its way to a drop: its outline softens, the metal stands up round */
float melt(int i,vec3 q,float m){vec4 g=uG[i];vec2 h=vec2(g.y,uT.y*CELLE)*.5-CELLE*.5,p=q.xy/S,c=clamp(p,-h,h);vec4 f=texture2D(tG,vec2(g.x+c.x/CELLE,.5*uT.y+c.y/CELLE)/uT);
  float a=smoothstep(0.,.45,m),b=smoothstep(.25,1.,m),d=(mix(mix(f.r,f.b-.012,a),f.a-.045,b)+length(p-c))*S,r=mix(S*.05,DROP*.8,m);return length(vec2(max(d+r,0.),q.z))-r;}
float map(vec3 p){float d=1e3;for(int i=0;i<4;i++){vec3 q=p-vec3(uL[i].x,0.,0.);float m=uL[i].z,l;
    if(m<=0.){float far=abs(q.x)-uG[i].y*S*.5;if(far>d)continue;}
    if(m<=.25){l=letter(i,q);if(m>0.)l=mix(l,melt(i,q,m*2.),m*4.);}
    else{float n=(m-.25)/.75;vec3 b=q;b.xz=rot(ROT)*b.xz;float h=mix(DROP,HB,uL[i].w),c=box(b,h,mix(h,RB,smoothstep(.35,1.,uL[i].w)));l=m<.999?mix(melt(i,q,min(1.,m*2.)),c,n*n*(3.-2.*n)):c;}
    d=RUN>.03?smin(d,l,RUN):min(d,l);}
  return d;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
vec4 one(vec3 P){vec3 ro=vE,rd=normalize(P-ro);float t=length(P-ro),t1=t+9.,near=1e3,d=0.;bool hit=false;
  if(K<.58){float zb=K<=.03?ZM:DROP*1.32;t=max(t,(zb-ro.z)/rd.z);t1=(-zb-ro.z)/rd.z;}
  for(int i=0;i<72;i++){vec3 p=ro+rd*t;d=map(p);float w=t*PX*gS;if(d<w*.12){hit=true;break;}near=min(near,d/w);t+=d*.92;if(t>t1)break;}
  if(near<1.6)gE=1.;
  if(hit){vec3 p=ro+rd*t,n;float m=0.;int g=0;float b=1e3;for(int i=0;i<4;i++){float x=abs(p.x-uL[i].x)-uG[i].y*S*.5;if(x<b){b=x;g=i;}m=max(m,uL[i].z);}
    if(m<.12){vec2 q=(p.xy-vec2(uL[g].x,0.))/S;vec3 s=slope(g,q);n=normalize(vec3(-s.xy*A*A*.5,p.z/S+1e-5));}
    if(m>0.){vec3 o=nor(p,max(t*PX,.012+.04*min(1.,m*2.)));n=m<.12?normalize(mix(n,o,smoothstep(0.,.12,m))):o;}
    /* and its own skin carries them */
    n=normalize(n-vec3(gW*WN,0.));
    vec3 r=reflect(rd,n);float f=pow(1.-max(dot(-rd,n),0.),5.);
    vec3 c=studio(r);c=mix(c,vec3(.86,.94,1.),f*.55);float s=smoothstep(.86,1.,K);if(s>0.)c=mix(c,skin(n,p),s);return vec4(c,1.);}
  /* its shadow on the wall behind */
  float a=0.;{float z=-1.25-K*3.;float u=(z-ro.z)/rd.z;vec3 q=ro+rd*u;vec2 g=q.xy+vec2(-.16,.7)*(1.+K*2.);float m=9.;if(K<.24){for(int i=0;i<4;i++)m=min(m,glyph(i,(g-vec2(uL[i].x,0.))/S)*S);a=.22*pow(1.-smoothstep(-.35,1.3+K*2.,m),2.2)*(1.-smoothstep(.03,.24,K));}}
  float cov=1.-smoothstep(.15,.95,near);return vec4(mix(vec3(.05,.16,.32),vec3(.03,.10,.2),cov),max(a*(1.-cov),cov));}
`;
  return function(A){var T=A.T,cube=A.cube,cam=A.camera,D=Math.PI/180,root=new T.YJl,F=field(),f16=1015;A.group.add(root);
    function half(D){var o=new Uint16Array(D.length),v=new Float32Array(1),b=new Int32Array(v.buffer);for(var i=0;i<D.length;i++){v[0]=D[i];var x=b[0],e=((x>>23)&255)-112;o[i]=((x>>16)&0x8000)|(e<=0?0:(e<<10)|((x>>13)&1023))}return o}
    function tex(d,type,f){var t=new T.GYF(d,F.w,F.h,d.length>F.w*F.h*2?1023:1030,type);t.magFilter=t.minFilter=f;t.unpackAlignment=1;t.needsUpdate=true;return t}
    var fine=tex(F.D,1015,1003),quick=tex(half(F.Q),1016,1006);
    var tw=0,cells=[].map.call(W,function(c,i){var a=G[c][0],m=tw+a/2;tw+=a;return[F.cells[i][0]+F.cells[i][1]/2,F.cells[i][1]*CELL/1000,m/1000]});tw/=1000;
    var P={fragmentShader:'#include <common>\nvec4 matcapColor = texture2D( matcap, uv );',vertexShader:''};A.skin.onBeforeCompile&&A.skin.onBeforeCompile(P);var own=P.fragmentShader.split('vec4 matcapColor = texture2D( matcap, uv );')[1]||'';
    var U={tG:{value:quick},tN:{value:fine},matcap:{value:A.skin.matcap},uG:{value:new Float32Array([].concat.apply([],cells.map(function(c){return[c[0],c[1],c[2]-tw/2,0]})))},uT:{value:{x:F.w,y:F.h}},K:{value:0},uSim:{value:null},uRes:{value:{x:1,y:1}},WET:{value:0},WH:{value:0},PX:{value:.001},S:{value:5},ROT:{value:0},Q:{value:1},uL:{value:new Float32Array(16)},ZM:{value:.5},RUN:{value:0},DROP:{value:1.1}};
    var mat=new T.BKk({uniforms:U,vertexShader:VERT,fragmentShader:'#define CELLE '+(CELL/1000).toFixed(4)+'\n'+HEAD.replace('/*SKIN*/',own)+BODY+MAIN,transparent:true,depthWrite:false});
    var shell=new T.eaF(new T.iNn(16.4,7.4,5.2),mat);shell.renderOrder=5;shell.frustumCulled=false;root.add(shell);root.rotation.order='YXZ';
    /* the water, on a grid 320 cells long as in the source; two sheets take turns, one the last step, one the next */
    var gl2=null,sheet=[],flip=0,wet=0,acc=0,ptr=state.ptr,quad=new T.bdM(2,2);
    function pass(f,u,x){var m=new T.eaF(quad,new T.BKk({uniforms:u,vertexShader:FLAT,fragmentShader:f,depthTest:false,depthWrite:false,transparent:!!x}));m.frustumCulled=false;return m}
    var V={uPrev:{value:null},uTexel:{value:{x:0,y:0}},uSeg:{value:{x:0,y:0,z:0,w:0}},uForce:{value:0},uRad:{value:.022},uAspect:{value:1}},sim=pass(SIM,V);
    var N={uSim:U.uSim,uRes:U.uRes,uTime:{value:12},uWater:{value:[.82,.915,.985]},uDeep:{value:[.52,.76,.95]},uNet:{value:1.15},uAmp:{value:.3},uGlint:{value:1},uK:{value:.25},uLine:{value:.5},uSun:{value:.74},uShow:{value:1}},floor=pass(FLOOR,N,1);
    floor.renderOrder=4;floor.visible=false;A.group.add(floor);shell.onBeforeRender=function(r){gl2=r};
    /* settled water is let go, so an old wave never comes back */
    function dry(){sheet.forEach(function(s){s.dispose()});sheet=[];U.uSim.value=null;wet=acc=0}
    function water(dt,k){var c=A.canvas,q=320/Math.max(c.width,c.height),w=Math.round(c.width*q),h=Math.round(c.height*q),f=ptr.f;U.uRes.value={x:c.width,y:c.height};
      if(!gl2||k>.4){ptr.f=0;if(sheet[0])dry()}else{if(f>0)wet=6;
        if(wet>0){if(!sheet[0]||sheet[0].height!==h||sheet[0].width!==w){f=wet;dry();wet=f;sheet=[0,1].map(function(){return new T.nWS(w,h,{type:f16+1,format:1023,minFilter:1006,magFilter:1006,depthBuffer:false})});V.uTexel.value={x:1/w,y:1/h};V.uAspect.value=c.width/c.height}
          var old=gl2.getRenderTarget(),n;acc=Math.min(4,acc+dt*120);for(n=Math.floor(acc),acc-=n;n>0;n--){V.uPrev.value=sheet[flip].texture;V.uForce.value=ptr.f;V.uSeg.value={x:ptr.px,y:ptr.py,z:ptr.x,w:ptr.y};gl2.setRenderTarget(sheet[flip=1-flip]);gl2.render(sim,cam);ptr.f=0;ptr.px=ptr.x;ptr.py=ptr.y}
          gl2.setRenderTarget(old);U.uSim.value=sheet[flip].texture;if((wet-=dt)<=0)dry()}}
      U.WET.value=wet>0?1-io(seg(k,.04,.4)):0;floor.visible=wet>0;N.uShow.value=U.WET.value;N.uTime.value+=dt}
    var t0=null,slow=0,tired=0;
    return function(t,g){var k=state.out,tall=cam.aspect<.8,az=Math.atan2(cam.position.x,cam.position.z),el=Math.atan2(cam.position.y-cube.position.y,Math.hypot(cam.position.x,cam.position.z)),e;
      root.visible=k<1&&g<.5;if(!root.visible){floor.visible=false;return}cube.visible=false;var dt=t0===null?0:Math.max(0,Math.min(.1,t-t0));t0=t;slow=c01(slow+(dt>.034?.02:-.01));/* a slow screen smooths the edges with fewer samples, and with none only while the scroll moves */U.Q.value=slow<1&&!tired?1:(tired=1,k>.02?0:.75);
      water(dt,k);
      /* the rain waits above until the scroll starts */
      var fall=io(seg(k,.3,1));A.bars.forEach(function(b){b.m.position.y+=(1-fall)*26});
      U.K.value=k;U.PX.value=2*Math.tan(cam.fov*D/2)/A.canvas.height;
      root.position.copy(cube.position);root.scale.setScalar(1);root.rotation.set(0,az,0);
      var S=tall?3.95:6.9;U.S.value=S;U.WH.value=S*.13;e=io(seg(k,.1,1));
        root.rotation.x=-el*(1-e);root.rotation.y=az;root.position.y=mix(cube.position.y+(tall?1.1:.55),cube.position.y,e);
        cells.forEach(function(_,i){var L=U.uL.value,c=(cells[i][2]-tw/2)*S,o=Math.abs(i-1.5);L[i*4]=c*(1-io(seg(k,.34-.04*o,.8)));L[i*4+1]=0;L[i*4+2]=io(seg(k,.03+.05*(1.5-o),.42));L[i*4+3]=io(seg(k,.6,.92))});
        U.DROP.value=S*.19;U.ZM.value=S*.078;U.RUN.value=.02+1.3*io(seg(k,.2,.5))*(1-io(seg(k,.78,.98)));
        U.ROT.value=cube.rotation.y-root.rotation.y}
  }};
