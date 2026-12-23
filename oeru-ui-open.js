/* The opening of /oeru: one object in the site's own white room, drawn inside the site's own scene, and it becomes the site's own cube.
   out: 0 the opening, 1 the scene is the site's own. OERU_OPEN(kind): 1 the word in liquid metal, 2 the word in a crystal, 3 the word cut into the cube. */
window.OERU_OPEN=function(kind,state){
  kind=+kind;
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

  var VERT=`varying vec3 vP;varying vec3 vE;varying vec4 a0;varying vec4 a1;varying vec4 a2;
void main(){vP=position;mat4 m=modelViewMatrix;vE=(inverse(m)*vec4(0.,0.,0.,1.)).xyz;a0=vec4(m[0][0],m[1][0],m[2][0],m[3][0]);a1=vec4(m[0][1],m[1][1],m[2][1],m[3][1]);a2=vec4(m[0][2],m[1][2],m[2][2],m[3][2]);gl_Position=projectionMatrix*m*vec4(position,1.);}`;
  var HEAD=`precision highp float;precision highp sampler2D;
varying vec3 vP;varying vec3 vE;varying vec4 a0;varying vec4 a1;varying vec4 a2;
uniform sampler2D tG,tN,matcap;uniform vec4 uG[4];uniform vec2 uT;uniform float K,T,PX,S,ROT,ZM;uniform vec2 M;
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
/* the word: four letters on one line, x across, its middle at 0 */
float word(vec2 p){float d=9.;for(int i=0;i<4;i++)d=min(d,glyph(i,vec2(p.x-uG[i].z,p.y)));return d;}
float edge(float d2,float z,float h,float r){vec2 w=vec2(d2,abs(z)-h)+r;return min(max(w.x,w.y),0.)+length(max(w,0.))-r;}
/* the site's own surface for its cube */
vec3 skin(vec3 n,vec3 p){vec3 v=normalize(-vec3(dot(a0,vec4(p,1.)),dot(a1,vec4(p,1.)),dot(a2,vec4(p,1.)))),m=normalize(vec3(dot(a0.xyz,n),dot(a1.xyz,n),dot(a2.xyz,n)));
  vec3 x=normalize(vec3(v.z,0.,-v.x)),y=cross(v,x);vec2 uv=vec2(dot(x,m),dot(y,m))*.495+.5;vec3 vOwn=n;
  vec4 matcapColor=texture2D(matcap,uv);
  /*SKIN*/
  return matcapColor.rgb;}
/* a lamp: a soft-edged white panel, seen in a mirror */
float lamp(vec3 r,vec3 n,vec3 u,vec2 s,float e){float c=dot(r,n);if(c<=0.02)return 0.;vec3 v=cross(n,u);vec2 q=abs(vec2(dot(r,u),dot(r,v))/c)-s;vec2 f=smoothstep(e,-e,q);return f.x*f.y;}
/* the room as polished metal sees it: dark, with a few long lamps and the pale floor */
vec3 studio(vec3 r){r.xz=rot(M.x*.5)*r.xz;r.yz=rot(M.y*.35)*r.yz;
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
void main(){vec3 X=dFdx(vP),Y=dFdy(vP);gE=0.;vec4 o=one(vP);
  if(gE>.5&&Q>.5){vec4 e=o;e.rgb*=e.a;vec4 s=e;e=one(vP+X*.3+Y*.12);e.rgb*=e.a;s+=e;e=one(vP-X*.3-Y*.12);e.rgb*=e.a;s+=e;float n=3.;if(Q>.9){e=one(vP-X*.12+Y*.3);e.rgb*=e.a;s+=e;e=one(vP+X*.12-Y*.3);e.rgb*=e.a;s+=e;n=5.;}s/=n;if(s.a>0.)s.rgb/=s.a;o=s;}
  if(o.a<.002)discard;gl_FragColor=vec4(done(o.rgb),o.a);}`;

  var BODY={
  /* 1. The word, poured in metal. It melts, runs together, and sets as the cube. */
  1:`uniform vec4 uL[4];uniform float RUN,DROP;
const float A=1.12;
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
  for(int i=0;i<72;i++){vec3 p=ro+rd*t;d=map(p);float w=t*PX;if(d<w*.12){hit=true;break;}near=min(near,d/w);t+=d*.92;if(t>t1)break;}
  if(near<1.6)gE=1.;
  if(hit){vec3 p=ro+rd*t,n;float m=0.;int g=0;float b=1e3;for(int i=0;i<4;i++){float x=abs(p.x-uL[i].x)-uG[i].y*S*.5;if(x<b){b=x;g=i;}m=max(m,uL[i].z);}
    if(m<.12){vec2 q=(p.xy-vec2(uL[g].x,0.))/S;vec3 s=slope(g,q);n=normalize(vec3(-s.xy*A*A*.5,p.z/S+1e-5));}
    if(m>0.){vec3 o=nor(p,max(t*PX,.012+.04*min(1.,m*2.)));n=m<.12?normalize(mix(n,o,smoothstep(0.,.12,m))):o;}
    vec3 r=reflect(rd,n);float f=pow(1.-max(dot(-rd,n),0.),5.);
    vec3 c=studio(r);c=mix(c,vec3(.86,.94,1.),f*.55);float s=smoothstep(.86,1.,K);if(s>0.)c=mix(c,skin(n,p),s);return vec4(c,1.);}
  /* its shadow on the wall behind */
  float a=0.;{float z=-1.25-K*3.;float u=(z-ro.z)/rd.z;vec3 q=ro+rd*u;vec2 g=q.xy+vec2(-.16,.7)*(1.+K*2.);float m=9.;if(K<.24){for(int i=0;i<4;i++)m=min(m,glyph(i,(g-vec2(uL[i].x,0.))/S)*S);a=.22*pow(1.-smoothstep(-.35,1.3+K*2.,m),2.2)*(1.-smoothstep(.03,.24,K));}}
  float cov=1.-smoothstep(.15,.95,near);return vec4(mix(vec3(.05,.16,.32),vec3(.03,.10,.2),cov),max(a*(1.-cov),cov));}
`,
  /* 2. The word inside a crystal. Dark ink rises in it until it is the cube. */
  2:`uniform float DEN;
const float WH=.10,WR=.03,WZ=1.5;
float ink(vec3 p){float z=abs(p.z-WZ)-WH;if(z>.12)return z;return edge(word(p.xy/S)*S,p.z-WZ,WH,WR);}
vec3 bn(vec3 p,float r){vec3 q=abs(p)-HB+r;vec3 g=max(q,0.);if(q.x<0.&&q.y<0.&&q.z<0.){g=q.x>q.y&&q.x>q.z?vec3(1.,0.,0.):q.y>q.z?vec3(0.,1.,0.):vec3(0.,0.,1.);}return normalize(g)*sign(p);}
vec3 inn(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*ink(p+k.xyy*e)+k.yyx*ink(p+k.yyx*e)+k.yxy*ink(p+k.yxy*e)+k.xxx*ink(p+k.xxx*e));}
/* the white room as a clear stone sees it: white, with a few dark cards so that every edge draws a line */
vec3 room(vec3 r){r.xz=rot(M.x*.5)*r.xz;r.yz=rot(M.y*.35)*r.yz;vec3 c=mix(vec3(.16,.34,.62),vec3(1.7,1.6,1.5),smoothstep(-.55,.6,r.y+.12*r.x));
  float a=lamp(r,normalize(vec3(-.9,.0,-.45)),normalize(vec3(-.45,0.,.9)),vec2(.34,2.6),.10);c=mix(c,vec3(.02,.09,.2),a*.8);
  a=lamp(r,normalize(vec3(.9,.0,-.45)),normalize(vec3(-.45,0.,-.9)),vec2(.3,2.6),.10);c=mix(c,vec3(.03,.13,.3),a*.8);
  a=lamp(r,vec3(0.,1.,0.),vec3(1.,0.,0.),vec2(.9,.35),.15);c=mix(c,vec3(.10,.34,.70),a*.6);
  return c;}
vec4 one(vec3 P){vec3 ro=vE,rd=normalize(P-ro);ro.xz=rot(ROT)*ro.xz;rd.xz=rot(ROT)*rd.xz;float t=length(P-vE),t1=t+12.,near=1e3,d;bool hit=false;
  for(int i=0;i<48;i++){d=box(ro+rd*t,HB,RB);float w=t*PX;if(d<w*.12){hit=true;break;}near=min(near,d/w);t+=d;if(t>t1)break;}
  if(near<1.6)gE=1.;
  float cov=hit?1.:1.-smoothstep(.15,.95,near);if(!hit&&cov<=0.)return vec4(0.);
  vec3 p=ro+rd*t,n=bn(p,RB);mat2 back=rot(-ROT);
  vec3 wn=n;wn.xz=back*wn.xz;vec3 wp=p;wp.xz=back*wp.xz;vec3 own=skin(wn,wp);if(DEN>.998)return vec4(own,cov);
  float c0=max(dot(-rd,n),0.),F=.05+.95*pow(1.-c0,5.);vec3 rr=reflect(rd,n);rr.xz=back*rr.xz;
  vec3 sr=studio(rr),col=sr*(1.+9.*smoothstep(.45,.95,sr.r)*(1.-smoothstep(0.,.25,DEN)))*F;vec3 thr=vec3(1.-F);
  vec3 q=p-n*.01,v=refract(rd,n,1./1.62);float px=t*PX;
  for(int b=0;b<BOUNCE;b++){float s=0.,g=1.,z=1e3;bool on=false;vec3 w;
    for(int i=0;i<44;i++){w=q+v*s;float a=-box(w,HB,RB),e=ink(w);z=min(z,e);if(e<.003){on=true;break;}if(a<.002)break;s+=max(min(a,e),.003);}
    if(b<2&&z<px*1.6)gE=1.;
    thr*=exp(-s*vec3(1.05,.46,.205)*(1.+DEN*5.));
    if(on){vec3 m=inn(w,.006),z=reflect(v,m);z.xz=back*z.xz;float up=m.y*.5+.5,fr=smoothstep(.5,.95,abs(m.z));col+=thr*(1.-smoothstep(.3,.65,DEN))*mix(vec3(.55,.75,1.)*(.35+.75*up),vec3(1.7,1.75,1.8),fr);thr=vec3(0.);break;}
    vec3 m=-bn(w,RB);vec3 x=refract(v,m,1.62);
    if(dot(x,x)>0.){float f=.05+.95*pow(1.-max(dot(x,-m),0.),5.);vec3 u=x;u.xz=back*u.xz;vec3 u1=refract(v,m,1.60),u2=refract(v,m,1.64);if(dot(u1,u1)==0.)u1=x;if(dot(u2,u2)==0.)u2=x;u1.xz=back*u1.xz;u2.xz=back*u2.xz;
      /* a little of the rainbow where it bends most */
      col+=thr*(1.-f)*vec3(room(u1).r,room(u).g,room(u2).b);thr*=f;if(max(thr.g,thr.b)<.02)break;}
    q=w+m*.012;v=reflect(v,m);}
  col+=thr*vec3(.05,.17,.38);
  own*=mix(vec3(.18,.45,.92),vec3(1.),smoothstep(.7,1.,DEN));return vec4(mix(col,own,smoothstep(.35,.9,DEN)),cov);}
`,
  /* 3. The word cut into the cube, a mark on its sides. The cut closes. */
  3:`uniform float CUT;
float face(vec3 q,out vec3 f,out float sg){f=q;sg=0.;if(abs(q.x)>abs(q.z)){f.xz=q.x>0.?vec2(-q.z,q.x):vec2(q.z,-q.x);sg=1.;}else if(q.z<0.)f.xz=-q.xz;return f.z;}
float seg(vec2 p,vec2 a,vec2 b,float r){vec2 v=b-a,w=p-a;return length(w-v*clamp(dot(w,v)/dot(v,v),0.,1.))-r;}
float bow(vec2 p,vec2 A,vec2 B,vec2 C,float r){float d=9.;vec2 a=A;for(int i=1;i<=6;i++){float t=float(i)/6.;vec2 b=mix(mix(A,B,t),mix(B,C,t),t);d=min(d,seg(p,a,b,r));a=b;}return d;}
/* the mark as the site draws it: a ring that swells and thins, a smile under it, a dot */
float logo(vec2 f){vec2 p=vec2(324.,330.)+vec2(f.x,-f.y)*132.;vec2 q=p-vec2(309.,278.);float a=atan(q.y,q.x),w=14.2+3.1*cos(a-.5);
  float d=abs(length(q)-120.5)-w;d=min(d,bow(p,vec2(188.,471.),vec2(270.,492.),vec2(355.,484.),12.));d=min(d,bow(p,vec2(340.,485.),vec2(395.,472.),vec2(452.,452.),7.6));return min(d,length(p-vec2(455.,451.))-22.)/132.;}
float let2(vec3 f,float sg){if(sg>.5)return logo(f.xy);return word(f.xy/S)*S;}
float map(vec3 q){float b=box(q,HB,RB);if(CUT<.002||b>.3)return b;vec3 f;float sg;face(q,f,sg);float g=edge(let2(f,sg),f.z-HB,CUT,0.);float h=max(-g,b);
  /* the lip is broken by a fine chamfer */
  float c=(b-g+.045)*.7071;return max(h,c);}
vec3 back3(vec3 n){return normalize(vec3(n.z,0.,-n.x));}
vec3 nor(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
vec4 one(vec3 P){vec3 ro=vE,rd=normalize(P-ro);ro.xz=rot(ROT)*ro.xz;rd.xz=rot(ROT)*rd.xz;float t=length(P-vE),t1=t+12.,near=1e3,d;bool hit=false;
  for(int i=0;i<80;i++){d=map(ro+rd*t);float w=t*PX;if(d<w*.12){hit=true;break;}near=min(near,d/w);t+=d*.9;if(t>t1)break;}
  float cov=hit?1.:1.-smoothstep(.15,.95,near);if(!hit&&cov<=0.)return vec4(0.);
  vec3 p=ro+rd*t,n=nor(p,max(t*PX*.6,.004));mat2 back=rot(-ROT);vec3 f;float sg;face(p,f,sg);
  float in_=smoothstep(-.02,-.07,f.z-HB)*step(abs(p.y),HB-RB)*smoothstep(.02,.08,CUT),lt=let2(f,sg);if(near<1.6||(abs(lt)<t*PX*3.+.07&&CUT>.002&&abs(p.y)<HB-RB))gE=1.;
  vec3 wn=n;wn.xz=back*wn.xz;vec3 wp=p;wp.xz=back*wp.xz;float k=1.-smoothstep(.6,1.,K);
  {float h=fract(sin(floor(p.y*150.+(sg>.5?37.:0.))*12.9898)*43758.5453),h2=fract(sin(floor(p.y*61.)*78.233)*43758.5453);wn=normalize(wn+back3(wn)*((h-.5)*.0016+(h2-.5)*.0022)*k*step(abs(p.y),HB-RB)*(1.-in_));}vec3 own=skin(wn,wp);float F=pow(1.-max(dot(-rd,n),0.),5.);
  vec3 c=own+F*vec3(.10,.16,.24)*k;
  /* the floor of the cut is polished pale, its walls hold the shade */
  float wall=1.-smoothstep(.3,.8,abs(dot(n,f.z==p.z?vec3(0.,0.,1.):f.z==-p.z?vec3(0.,0.,-1.):f.z==p.x?vec3(1.,0.,0.):vec3(-1.,0.,0.))));
  float dw=-lt;vec3 pale=mix(vec3(.62,.80,.97),vec3(1.),smoothstep(0.,.10,dw))*(.8+.2*smoothstep(-1.4,1.2,f.y));
  c=mix(c,mix(pale,mix(vec3(.05,.2,.44),vec3(.85,.94,1.),smoothstep(-.6,.6,-n.y)),wall),in_);
  return vec4(c,cov);}
`};
  return function(A){var T=A.T,cube=A.cube,cam=A.camera,D=Math.PI/180,root=new T.YJl,F=field(),f16=1015;A.group.add(root);
    function half(D){var o=new Uint16Array(D.length),v=new Float32Array(1),b=new Int32Array(v.buffer);for(var i=0;i<D.length;i++){v[0]=D[i];var x=b[0],e=((x>>23)&255)-112;o[i]=((x>>16)&0x8000)|(e<=0?0:(e<<10)|((x>>13)&1023))}return o}
    function tex(d,type,f){var t=new T.GYF(d,F.w,F.h,d.length>F.w*F.h*2?1023:1030,type);t.magFilter=t.minFilter=f;t.unpackAlignment=1;t.needsUpdate=true;return t}
    var fine=tex(F.D,1015,1003),quick=tex(half(F.Q),1016,1006);
    var tw=0,cells=[].map.call(W,function(c,i){var a=G[c][0],m=tw+a/2;tw+=a;return[F.cells[i][0]+F.cells[i][1]/2,F.cells[i][1]*CELL/1000,m/1000]});tw/=1000;
    var P={fragmentShader:'#include <common>\nvec4 matcapColor = texture2D( matcap, uv );',vertexShader:''};A.skin.onBeforeCompile&&A.skin.onBeforeCompile(P);var own=P.fragmentShader.split('vec4 matcapColor = texture2D( matcap, uv );')[1]||'';
    var U={tG:{value:quick},tN:{value:fine},matcap:{value:A.skin.matcap},uG:{value:new Float32Array([].concat.apply([],cells.map(function(c){return[c[0],c[1],c[2]-tw/2,0]})))},uT:{value:{x:F.w,y:F.h}},K:{value:0},T:{value:0},PX:{value:.001},S:{value:5},ROT:{value:0},Q:{value:1},M:{value:{x:0,y:0}},uL:{value:new Float32Array(16)},ZM:{value:.5},RUN:{value:0},DROP:{value:1.1},DEN:{value:0},CUT:{value:.17}};
    var mat=new T.BKk({uniforms:U,vertexShader:VERT,fragmentShader:'#define CELLE '+(CELL/1000).toFixed(4)+'\n#define BOUNCE 5\n'+HEAD.replace('/*SKIN*/',own)+BODY[kind]+MAIN,transparent:true,depthWrite:false});
    var sz=kind===1?[16.4,7.4,5.2]:[6.6,4.6,6.6],shell=new T.eaF(new T.iNn(sz[0],sz[1],sz[2]),mat);shell.renderOrder=5;shell.frustumCulled=false;root.add(shell);root.rotation.order='YXZ';
    var mx=0,my=0,t0=null,slow=0,tired=0;
    return function(t,g){var k=state.out,tall=cam.aspect<.8,az=Math.atan2(cam.position.x,cam.position.z),el=Math.atan2(cam.position.y-cube.position.y,Math.hypot(cam.position.x,cam.position.z)),e;
      root.visible=k<1&&g<.5;if(!root.visible)return;cube.visible=false;var dt=t0===null?0:Math.min(.1,t-t0);t0=t;slow=c01(slow+(dt>.034?.02:-.01));/* a slow screen smooths the edges with fewer samples, and with none only while the scroll moves */U.Q.value=slow<1&&!tired?1:(tired=1,k>.02?0:.75);
      mx+=((state.mx||0)-mx)*(1-Math.exp(-dt*7));my+=((state.my||0)-my)*(1-Math.exp(-dt*7));
      /* the rain waits above until the scroll starts */
      var fall=io(seg(k,.3,1));A.bars.forEach(function(b){b.m.position.y+=(1-fall)*26});
      U.K.value=k;U.T.value=t;U.M.value.x=mx+.16*Math.sin(t*.37);U.M.value.y=my+.1*Math.sin(t*.29);U.PX.value=2*Math.tan(cam.fov*D/2)/A.canvas.height;
      root.position.copy(cube.position);root.scale.setScalar(1);root.rotation.set(0,az,0);
      if(kind===1){var S=tall?3.95:6.9;U.S.value=S;e=io(seg(k,.1,1));
        root.rotation.x=(-el)*(1-e)+my*.05*(1-e);root.rotation.y=az+(mx*.09+.05*Math.sin(t*.5))*(1-e);root.position.y=mix(cube.position.y+(tall?1.1:.55),cube.position.y,e);
        cells.forEach(function(_,i){var L=U.uL.value,c=(cells[i][2]-tw/2)*S,o=Math.abs(i-1.5);L[i*4]=c*(1-io(seg(k,.34-.04*o,.8)));L[i*4+1]=0;L[i*4+2]=io(seg(k,.03+.05*(1.5-o),.42));L[i*4+3]=io(seg(k,.6,.92))});
        U.DROP.value=S*.19;U.ZM.value=S*.078;U.RUN.value=.02+1.3*io(seg(k,.2,.5))*(1-io(seg(k,.78,.98)));
        U.ROT.value=cube.rotation.y-root.rotation.y}
      else{e=io(seg(k,.08,1));root.scale.setScalar(mix(tall?1.22:1.2,1,e));root.rotation.x=-el*.5*(1-e);root.position.y+=mix(tall?.9:-.1,0,e);
        var from=(state.deg||(kind===2?-17:tall?31:26))+(kind===2?5:3)*Math.sin(t*.33)+mx*(kind===2?9:6),to=90+(cube.rotation.y-az)/D;U.ROT.value=mix(from,to,e)*D;U.S.value=kind===2?1.62:1.72;
        U.DEN.value=io(seg(k,.05,.92));U.CUT.value=.2*(1-io(seg(k,.2,.8)))}}
  }};
