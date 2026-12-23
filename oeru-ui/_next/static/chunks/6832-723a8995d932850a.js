(self.webpackChunk_N_E=self.webpackChunk_N_E||[]).push([[6832],{6832:(e,t,a)=>{"use strict";a.d(t,{AiStory:()=>_});var o=a(8055),l=a(5263),n=a(9102);let i="https://oeru.com/api/mcp",r=["https://oeru.com/connect","https://claude.ai/customize/connectors","https://chatgpt.com/plugins#settings/Connectors?create-connector=true"];var s=a(7989),u=a(8278),c=a(3280);let d={logoScale:.74,finalScale:1,opticalDepth:1,dispersion:1.5,colorBleed:1.1,doubleBevel:1,bevelWidth:.16,corner:4.8,cornerPull:1.9,cornerWidth:2,cornerFocus:.55,edgeSmear:2.4,stretch:0,tilt:.3,bulge:1,specular:1,halo:0,shadow:.4,ripple:.6,bounce:0,response:.32,startSize:.34,startZoom:2,glide:1.15,present:.92,drift:.06,swell:.5,focus:1,sheen:1,lightTurn:.9};function f(e,t,a,o,l){for(let n=0;n<1024;n++)h(e,n,1024,t,a,o,l);for(let n=0;n<1024;n++)h(e,1024*n,1,t,a,o,l)}function h(e,t,a,o,l,n,i){l[0]=0,n[0]=-i,n[1]=i,o[0]=e[t];for(let r=1,s=0,u=0;r<1024;r++){o[r]=e[t+r*a];let c=r*r;do{let e=l[s];u=(o[r]-o[e]+c-e*e)/(r-e)/2}while(u<=n[s]&&--s>-1);l[++s]=r,n[s]=u,n[s+1]=i}for(let i=0,r=0;i<1024;i++){for(;n[r+1]<i;)r++;let s=l[r],u=i-s;e[t+i*a]=o[s]+u*u}}let m=new Map;function p(e){let t=m.get(e);!t&&(t=new Promise((t,a)=>{let o=new Image;o.onload=()=>t(o),o.onerror=()=>a(Error("GlassReveal: the logo could not be loaded")),o.src=e}).then(e=>{let t=function(e,t,a){let o=document.createElement("canvas");o.width=o.height=1024;let l=o.getContext("2d",{willReadFrequently:!0}),n=Math.min(1024/t,1024/a),i=(1024-t*n)/2,r=(1024-a*n)/2;l.drawImage(e,i,r,t*n,a*n);let s=l.getImageData(0,0,1024,1024).data,u=1024,c=1024,d=-1,f=-1;for(let e=0;e<1024;e++)for(let t=0;t<1024;t++)s[(1024*e+t)*4+3]>8&&(t<u&&(u=t),t>d&&(d=t),e<c&&(c=e),e>f&&(f=e));if(d<0)throw Error("GlassReveal: the logo is empty");let h=d-u+1,m=f-c+1,p=768/Math.max(h,m),g=document.createElement("canvas");g.width=g.height=1024;let w=g.getContext("2d",{willReadFrequently:!0});return w.imageSmoothingQuality="high",w.drawImage(e,512-(u+h/2-i)*p,512-(c+m/2-r)*p,t*n*p,a*n*p),g}(e,e.naturalWidth||1024,e.naturalHeight||1024);return{canvas:t,sdf:function(e){let t=e.getContext("2d",{willReadFrequently:!0}).getImageData(0,0,1024,1024).data,a=new Float64Array(1048576),o=new Float64Array(1048576);for(let e=0;e<1048576;e++){let l=t[4*e+3]/255;if(l>=1)a[e]=0,o[e]=1e20;else if(l<=0)a[e]=1e20,o[e]=0;else{let t=.5-l;a[e]=t>0?t*t:0,o[e]=t<0?t*t:0}}let l=new Float64Array(1024),n=new Float64Array(1025),i=new Uint16Array(1024);f(a,l,i,n,1e20),f(o,l,i,n,1e20);let r=new Float32Array(1048576);for(let e=0;e<1048576;e++)r[e]=(Math.sqrt(a[e])-Math.sqrt(o[e]))/1024;return r}(t)}}),m.set(e,t),t.catch(()=>m.delete(e)));return t}function g(e){p(e).catch(()=>{})}let w=`#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`,v=`#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2 uCenter;      // device px, GL coords
uniform float uTile;       // tile size, device px
uniform float uSpan;       // the canvas, in tiles
uniform sampler2D uSdf;    // signed distance, texture units, + outside
uniform float uBoxFrac;

uniform float uPlateScale; // plate size relative to the tile
uniform float uShapeN;     // superellipse exponent: 2 = circle
uniform float uCornerN;    // final exponent, used by the ghost
uniform float uOptics;     // 1 = full refraction, 0 = flat
uniform float uPlateAlpha; // 1 = glass shown
uniform float uLogoHalf;   // logo half size in plate units (zoom included)
uniform float uBold;       // stroke swell, in logo half-size units
uniform float uBlur;       // edge softness, plate units
uniform float uFrost;      // milky lift inside a young bubble
uniform float uDome;       // lens bulge height
uniform float uDrop;       // 1 while the glass is a round droplet, 0 once it has spread into the tile
uniform float uPinch;      // the face's stretch toward its corners, at the rim
uniform float uTilt;       // extra stretch of the rising diagonal's corners (0–1)
uniform float uRim;
uniform float uHalo;
uniform float uShadow;
uniform float uGhost;
uniform float uRipR;       // ripple radius, plate sizes
uniform float uRipA;
uniform float uReach;      // the rim band's full width, plate units
uniform float uCornerPull; // how much harder the corners pull than the sides
uniform float uStreak;     // how far a corner smears content along the rim, in band widths
uniform float uWiden;      // how much wider the folding band grows toward the corners
uniform float uSlab;       // how far the slab stands above the logo, plate units
uniform float uEtaSpread;  // index spread across the spectrum (red highest)
uniform float uFocus;      // how far in along the diagonal a corner focuses, plate units
uniform float uFocusK;     // how quickly the view slides back from the focus across the band
uniform float uFocusSplit; // how much further in red meets than violet, plate units
uniform float uRimLine;    // how far across the band the sight line takes to turn in to the focus
uniform float uCornerOn;   // 0 while the glass is round, 1 once it has spread into the tile
uniform float uDissolve;   // 0 → 1 as the glass settles into the flat tile
uniform float uGlow;       // colour bleed in the rim, plate units on screen
uniform float uFaceDisp;   // lateral colour across the face
uniform float uVivid;      // chroma lift of the dispersed light

uniform float uDisp;
uniform float uDouble;
uniform float uBevelW;
uniform float uSpec;
uniform float uLightGlass; // 1 = the tile under the glass is light
uniform float uSheen;      // strength of the light band crossing the face
uniform float uSweep;      // where that band is, plate sizes along its diagonal
uniform float uLightAng;   // how far the rim light has turned, radians

uniform vec3 uBg;
uniform vec3 uPlateCol;
uniform vec3 uLogoCol;

float px; // one device pixel in plate units

vec2 rot(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }

// aa: footprint of one screen pixel at q, plate units.
vec4 logoAt(vec2 q, float blur, float aa) {
  float L = uLogoHalf;
  float k = 0.5 * uBoxFrac / L;
  vec2 uv = vec2(0.5 + q.x * k, 0.5 - q.y * k);
  float d = texture(uSdf, uv).r / k;
  float w = 0.75 * aa + blur;
  float a = 1.0 - smoothstep(-w, w, d - uBold * L);
  return vec4(uLogoCol, a);
}

// Superellipse field. Returns signed distance (plate units, − inside); g = 1 on the rim.
float shape(vec2 p, float scale, float n, out vec2 nOut, out float g, out vec2 dg) {
  vec2 pp = p / scale;
  vec2 a = max(abs(pp), vec2(1e-6));
  g = pow(pow(a.x, n) + pow(a.y, n), 1.0 / n);
  dg = sign(pp) * pow(a, vec2(n - 1.0)) * pow(max(g, 1e-6), 1.0 - n);
  float dgl = max(length(dg), 1e-6);
  nOut = dg / dgl;
  return (g - 1.0) / dgl * scale;
}

// Curvature radius (plate units) of the shape's contour through p.
float contourRadius(vec2 p, float scale, float n) {
  vec2 a = max(abs(p / scale), vec2(1e-4));
  vec2 a1 = pow(a, vec2(n - 1.0));
  vec2 a2 = pow(a, vec2(n - 2.0));
  float k = (n - 1.0) * (a2.x * a1.y * a1.y + a2.y * a1.x * a1.x) / pow(max(dot(a1, a1), 1e-30), 1.5);
  return scale / max(k, 1e-3);
}

// Where the glass at x = s / bwF across its rounded edge looks: a slab uSlab above the logo with a quarter-round edge of
// radius bwF. A straight-down sight line bends inward by Snell's law, so the outer rim looks deepest.
vec2 refractSample(float x, float bwF, float eta, float R, vec2 dirOut, vec2 p, float dome, float offMul) {
  float u = clamp(1.0 - x, 0.0, 0.995);
  float th = asin(u), thr = asin(u / eta);
  float z = uSlab + bwF * sqrt(1.0 - u * u);
  float off = offMul * z * tan(th - thr);
  off = off / (1.0 + off / (6.0 * R));
  return p - (dirOut * off + p * dome) * uOptics;
}

float gauss(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
float band(float x, float a, float b, float w) { return smoothstep(a - w, a, x) * (1.0 - smoothstep(b, b + w, x)); }

// Visible spectrum, red (0) to violet (1).
float bump(float x, float c, float w) { float d = (x - c) / w; return exp(-0.5 * d * d); }
vec3 spectrum(float x) {
  return vec3(bump(x, 0.34, 0.2) + 0.08 * bump(x, 0.93, 0.05), bump(x, 0.58, 0.1), bump(x, 0.8, 0.11));
}

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  px = 2.0 / uTile;
  vec2 p = (gl_FragCoord.xy - uCenter) * px;

  vec2 nOut, dg; float g;
  float sd = shape(p, uPlateScale, uShapeN, nOut, g, dg);
  float s = -sd;
  float bw = max(uBevelW, 0.004) * uPlateScale;
  float x = clamp(s / bw, 0.0, 1.0);
  float R = contourRadius(p, uPlateScale, uShapeN);
  vec2 pq = p * p;
  float diag = 4.0 * pq.x * pq.y / max((pq.x + pq.y) * (pq.x + pq.y), 1e-6);
  float tilt = mix(1.0 - uTilt, 1.0, smoothstep(-0.02, 0.02, p.x * p.y));
  float pinchPart = uPinch * min(g * g, 1.0) * diag * diag * tilt;
  float dome = uDome * (1.0 - min(g * g, 1.0)) + pinchPart;
  vec2 dirOut = normalize(mix(nOut, p / max(length(p), 1e-4), 0.2));
  // Rounded corners curve both ways, so they draw content in from deeper than the sides.
  float cornerness = max(smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y), smoothstep(0.15, 0.75, diag));
  float offMul = 1.0 + 0.4 * max(uCornerPull - 1.0, 0.0) * tilt * cornerness * uCornerOn;
  // Around a corner every sight line meets at one focus a little way in along the diagonal.
  vec2 focus = sign(p) * (pow(0.5, 1.0 / uShapeN) - uFocus * 0.70710678) * uPlateScale;
  float focusW = tilt * cornerness * uOptics * uCornerOn;
  float bwF = max(uReach, 0.004) * (1.0 + uWiden * tilt * cornerness * uCornerOn);
  float xf = clamp(s / bwF, 0.0, 1.0);
  // Footprint of one pixel after refraction, measured in uniform control flow.
  vec2 qc = refractSample(xf, bwF, 1.5, R, dirOut, p, dome, offMul);
  float foot = max(max(length(dFdx(qc)), length(dFdy(qc))), 0.25 * px);

  // Backdrop: anticipation ghost, ripple, soft lift shadow and glow, worked out on the paper grey.
  vec3 bg = uBg;
  vec3 lift = mix(uBg, vec3(1.0), 0.55);
  if (uGhost > 0.001) {
    vec2 gn, gdg; float gg;
    float gsd = shape(p, 1.0, uCornerN, gn, gg, gdg);
    bg = mix(bg, lift, uGhost * 0.12 * (1.0 - smoothstep(-0.16, 0.14, gsd)));
    bg *= 1.0 - uGhost * 0.03 * exp(-max(gsd, 0.0) / 0.12) * step(0.0, gsd);
  }
  float outside = max(sd, 0.0);
  if (uRipA > 0.001) {
    float d0 = (uRipR - 1.0) * uPlateScale;
    float rx = (sd - d0) / 0.022;
    float ring = exp(-rx * rx);
    bg += uRipA * ring * (0.04 * (0.55 + 0.45 * dot(nOut, normalize(vec2(-0.5, 0.8)))));
    bg -= uRipA * 0.016 * exp(-(rx - 1.6) * (rx - 1.6));
  }
  float shadowFall = max(sd, 0.0) / (0.9 * uPlateScale);
  bg *= 1.0 - uShadow * 0.03 * exp(-shadowFall * shadowFall) * step(0.0, sd);
  bg = mix(bg, vec3(1.0), clamp(uHalo * (0.30 * exp(-outside / (0.025 * uPlateScale)) + 0.07 * exp(-outside / (0.12 * uPlateScale))), 0.0, 1.0) * step(0.0, sd));

  vec3 glass = uPlateCol; float cov = 0.0;
  float soft = px + uBlur * 0.8;
  if (sd < soft) {
    // Lighting surface: a superellipse quarter, flat toward the face and steep at the rim.
    float y1 = 1.0 - x;
    const float K = 2.6;
    float base1 = max(1.0 - pow(y1, K), 1e-4);
    float db = min(pow(y1, K - 1.0) * pow(base1, 1.0 / K - 1.0), 25.0);
    // A second, lower step just inside the first draws the faint inner line.
    float s1 = bw * 0.62;
    float w2 = bw * 0.22;
    float t2 = clamp((s - s1) / w2, -1.0, 1.0);
    float dh2 = uDouble * bw * 0.16;
    float dd = dh2 * 0.5 * cos(t2 * 1.5707963) * 1.5707963 / w2 * step(abs(t2), 0.999);
    vec2 gDome = -uDome * 2.0 * g * dg * step(g, 1.0);
    vec2 grad = -(db + dd) * nOut + gDome;

    vec3 back = uPlateCol;
    vec3 liftG = mix(back + vec3(0.06), mix(back, vec3(1.0), 0.55), uLightGlass);
    float rblur = uBlur + 0.05 * length(qc - p) + min(uGlow * uOptics * (1.0 - xf) * foot / px, 0.04);

    // Each wavelength refracts by its own index, so everything the edge draws in fans into colour while the face stays
    // crisp. Around a corner the samples also smear along the rim.
    float cornerW = smoothstep(0.1, 0.9, 4.0 * nOut.x * nOut.x * nOut.y * nOut.y);
    float streak = 0.35 * uStreak * bw * mix(0.15, 1.0, cornerW) * pow(1.0 - xf, 1.5) * uOptics;
    vec2 tangent = vec2(-nOut.y, nOut.x);
    vec3 acc = vec3(0.0), wsum = vec3(0.0);
    for (int i = 0; i < 20; i++) {
      float lam = (float(i) + 0.5) / 20.0;
      float c = uDisp * (1.0 - 2.0 * lam);
      vec2 along = tangent * (streak * 2.0 * (fract(float(i) * 0.618034 + 0.31) - 0.5));
      float cf = uDisp * (1.0 - 2.0 * lam) * (lam > 0.5 ? 1.0 : 0.5);
      vec2 sp = refractSample(xf, bwF, 1.5 + uEtaSpread * c, R, dirOut, p + along, dome + pinchPart * 0.3 * c, offMul);
      vec2 focusL = focus - sign(p) * (0.70710678 * uFocusSplit * c * uPlateScale);
      float wFocus = pow(1.0 - xf, uFocusK) * smoothstep(0.0, uRimLine * (1.0 + 0.6 * c), xf);
      sp = mix(sp, mix(p + along, focusL, wFocus), focusW);
      float faceOnly = smoothstep(0.7, 1.0, xf) * uOptics;
      sp *= 1.0 + uFaceDisp * cf * faceOnly;
      vec4 l = logoAt(sp, rblur + 0.12 * streak + uFaceDisp * 0.5 * max(c, 0.0) * faceOnly, foot);
      vec3 w = spectrum(lam);
      acc += mix(back, l.rgb, l.a) * w;
      wsum += w;
    }
    vec3 trans = acc / wsum;
    float tl = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    trans = clamp(tl + (trans - tl) * (1.0 + uVivid * uOptics), 0.0, 1.0);
    // A young droplet is milky; the haze only ever lightens.
    float hazeLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    float hazeGate = mix(1.0 - smoothstep(0.25, 0.75, hazeLum), smoothstep(0.25, 0.75, hazeLum), uLightGlass);
    trans = mix(trans, liftG, uFrost * 0.45 * hazeGate);

    float glassAmt = pow(1.0 - uDissolve, 1.5);
    float lit = uSpec * glassAmt;
    vec3 rimCol = mix(vec3(0.80, 0.87, 0.97), vec3(1.0), uLightGlass);

    // Light tile: the thick edge glows softly white over a clear face, with a hairline that is bright along the top and
    // right and a thin dark silhouette down the left and bottom.
    float sc = uPlateScale;
    float tLum = dot(trans, vec3(0.2126, 0.7152, 0.0722));
    float lightOnly = smoothstep(0.35, 0.85, tLum);
    float hw = smoothstep(-0.85, 0.5, dot(nOut, rot(vec2(0.5, 0.866), uLightAng)));
    float tileBand = band(s, 0.016 * sc, 0.075 * sc, 0.022 * sc);
    float dropBand = (1.0 - smoothstep(0.06 * sc, 0.13 * sc, s)) * smoothstep(0.0, 0.004 * sc, s);
    float glow = mix(0.32 * tileBand, 0.75 * dropBand, uDrop) * lightOnly;
    float edgeLine = gauss(s, 0.005 * sc, 0.0045 * sc);
    float lip = gauss(s, 0.15 * sc, 0.007 * sc) * uDouble * (1.0 - uDrop);
    vec3 lightGlass = mix(trans, vec3(1.0), glow * glassAmt);
    lightGlass += (0.075 * hw * edgeLine + 0.06 * (0.4 + 0.6 * hw) * lip) * lit;
    lightGlass *= 1.0 - 0.05 * (1.0 - hw) * edgeLine * glassAmt * (1.0 - uDrop);
    lightGlass = mix(lightGlass, vec3(1.0), 0.55 * uDrop * glassAmt * edgeLine);

    // Dark tile: a cool rim light that grows toward the steep edge, and a small key highlight.
    vec3 Nl = normalize(vec3(-grad, 1.0));
    float edge = 1.0 - Nl.z;
    vec2 ldir = rot(normalize(vec2(-0.62, 0.78)), uLightAng);
    float side = dot(nOut, ldir);
    float fres = pow(edge, 1.5);
    vec3 rim = rimCol * fres * (0.35 + 0.65 * max(side, -side * 0.8)) * uRim * 0.65;
    vec3 Hv = normalize(normalize(vec3(-0.45, 0.6, 0.66)) + vec3(0.0, 0.0, 1.0));
    float spc = pow(max(dot(Nl, Hv), 0.0), 140.0) * 0.8 * smoothstep(0.0, 0.25, y1);
    vec3 darkGlass = trans * (1.0 - 0.25 * fres) + (rim + vec3(spc)) * lit;
    darkGlass = mix(darkGlass, rimCol, uDrop * 0.4 * uSpec * (1.0 - smoothstep(0.0, 0.1 * uPlateScale, s)));
    glass = mix(darkGlass, lightGlass, uLightGlass);

    // While the glass holds the logo a soft band of light crosses the face, brightest near the rim.
    float sweepD = dot(p / uPlateScale, normalize(vec2(0.8, 0.6))) - uSweep;
    float sheen = uSheen * glassAmt * exp(-sweepD * sweepD / 0.03) * (0.55 + 0.45 * (1.0 - x));
    glass = mix(glass, vec3(1.0), sheen * mix(0.22, 0.42, uLightGlass));

    cov = clamp(0.5 - sd / soft, 0.0, 1.0);
  }

  // What the backdrop effects did to the paper grey becomes a veil of white or black, so the page shows through everywhere
  // else; it fades out before the canvas ends.
  float ref = dot(uBg, vec3(1.0 / 3.0)), dv = dot(bg, vec3(1.0 / 3.0)) - ref;
  float va = (dv > 0.0 ? dv / (1.0 - ref) : -dv / ref) * (1.0 - smoothstep(0.8, 1.0, max(abs(p.x), abs(p.y)) / uSpan));
  float vc = step(0.0, dv);
  float a = cov + va * (1.0 - cov);
  vec3 rgb = glass * cov + vec3(vc) * va * (1.0 - cov);
  rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * a;
  outColor = vec4(rgb, a) * uPlateAlpha;      // premultiplied
}`;function x(e){let t=e.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:!0});if(!t)return null;let a=(e,a)=>{let o=t.createShader(e);if(t.shaderSource(o,a),t.compileShader(o),!t.getShaderParameter(o,t.COMPILE_STATUS))throw Error(t.getShaderInfoLog(o)||"shader");return o},o=t.createProgram();if(t.attachShader(o,a(t.VERTEX_SHADER,w)),t.attachShader(o,a(t.FRAGMENT_SHADER,v)),t.linkProgram(o),!t.getProgramParameter(o,t.LINK_STATUS))throw Error(t.getProgramInfoLog(o)||"program");t.useProgram(o),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let l=t.getAttribLocation(o,"aPos");t.enableVertexAttribArray(l),t.vertexAttribPointer(l,2,t.FLOAT,!1,0,0);let n={},i=t.getProgramParameter(o,t.ACTIVE_UNIFORMS);for(let e=0;e<i;e++){let a=t.getActiveUniform(o,e);n[a.name]=t.getUniformLocation(o,a.name)}let r=t.createTexture();t.uniform1i(n.uSdf,0);let s=!1;return{setLogo(e){t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,r),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),t.texImage2D(t.TEXTURE_2D,0,t.R16F,1024,1024,0,t.RED,t.FLOAT,e.sdf),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),s=!0},render(e,a,o,l){if(s){for(let i in t.viewport(0,0,a,o),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),t.uniform2f(n.uCenter,a/2,o/2),t.uniform1f(n.uTile,l),t.uniform1f(n.uSpan,2.2),t.uniform1f(n.uBoxFrac,.75),e){let a=e[i];"number"==typeof a&&n[i]&&t.uniform1f(n[i],a)}t.uniform3fv(n.uBg,e.uBg),t.uniform3fv(n.uPlateCol,e.uPlateCol),t.uniform3fv(n.uLogoCol,e.uLogoCol),t.drawArrays(t.TRIANGLES,0,3)}},dispose(){t.getExtension("WEBGL_lose_context")?.loseContext()}}}let b=e=>e<0?0:e>1?1:e,y=(e,t,a)=>e+(t-e)*a,S=(e,t,a)=>{let o=b((a-e)/(t-e));return o*o*(3-2*o)},A=(e,t,a)=>{let o=b((a-e)/(t-e));return o*o*o*(o*(6*o-15)+10)};function F(e){let t=parseInt(e.replace("#","").slice(0,6),16)||0;return[(t>>16&255)/255,(t>>8&255)/255,(255&t)/255]}function E(e,t,a){if(e<=0)return 0;let o=2*Math.PI/t;if(a>=1)return 1-Math.exp(-o*e)*(1+o*e);let l=o*Math.sqrt(1-a*a);return 1-Math.exp(-a*o*e)*(Math.cos(l*e)+a*o/l*Math.sin(l*e))}let R=new Map;function L(e,t,a){let o=`${e}/${t}/${a}`,l=R.get(o);if(void 0===l){let n=0,i=3;for(let o=0;o<40;o++){let o=(n+i)/2;E(o,t,a)<e?n=o:i=o}R.set(o,l=i)}return l}function M({logo:e,plate:t,ink:a,scale:n,tune:i,onFail:r}){let s=(0,l.useRef)(null),u=(0,l.useRef)(r);return(0,l.useEffect)(()=>{u.current=r}),(0,l.useEffect)(()=>{let o=s.current;if(!o)return;let l=function(e,t){let a=document.createElement("canvas");a.setAttribute("aria-hidden","true"),a.style.cssText="position:absolute;inset:0;width:100%;height:100%;display:block",e.appendChild(a);let o=null;try{o=x(a)}catch(e){console.error(e)}if(!o)return a.remove(),null;let l=t.present+.75,n=window.matchMedia("(prefers-reduced-motion: reduce)").matches,i=null,r=n?l:0,s=!n,u=!0,c=!1,d=0,f=0,h=()=>{let e=Math.min(window.devicePixelRatio||1,2);return[Math.max(1,Math.round(a.clientWidth*e)),Math.max(1,Math.round(a.clientHeight*e)),e]};function m(e){d=0;let n=Math.min(.1,(e-f)/1e3);if(f=e,s&&i&&((r+=n)>=l&&(r=l,s=!1),u=!0),u&&i&&o&&!c){var p;let e,l,n,i,s,c,d,f,m,g,w,v,x,b,R,M,k,[T,C,P]=h();(a.width!==T||a.height!==C)&&(a.width=T,a.height=C),o.render((p=r,e=t.present,l=1-t.bounce,n=E(p+.01,t.response,l),i=L(.85,t.response,l)-.01,c=1-S(.05,1,s=E(p-(L(.92,t.response,l)-.01),.4,1)),d=S(0,.08,p),f=t.drift*E(p-.3,2.2,1),m=.25*E(p,.7,1)+.75*A(0,t.glide,p),g=E(p-.5,2.4,1),w=E(p-e,.7,1),v=E(p-e-.05,.62,1),x=.15*t.bulge*(1-S(.4,.95,n)),b=(1+(t.startZoom-1)*(1-m))*(1-.045*g)*y(1,t.finalScale,w),R=y(t.bevelWidth,Math.max(t.bevelWidth,.4),c),M=y(t.startSize,1,n)*(1+f)*(1-.03*v),k=F(t.plateColor),{uPlateScale:M,uShapeN:y(2,t.corner,s),uCornerN:t.corner,uOptics:1-S(.08,1,v),uPlateAlpha:d,uLogoHalf:t.logoScale*b,uSheen:t.sheen,uSweep:y(-1.6,1.6,A(.45*e,e-.1,p)),uLightAng:t.lightTurn*A(.4,e+.4,p),uBold:.03*t.swell*(1-m),uBlur:.05*t.focus*(1-S(.3,.95,n)),uFrost:t.focus*(1-S(.5,.95,n)),uPinch:.38*t.stretch*S(.1,.9,s)*S(.75,.97,m),uTilt:t.tilt,uDome:x,uDrop:c,uRim:1+.8*c,uHalo:t.halo*(.5+.5*c)*(1-v),uShadow:Math.max(t.shadow*S(.45,.8,n)*(1-S(0,.6,s)),.8*t.shadow*v),uGhost:S(0,.03,p)*(1-S(.04,.08,p)),uRipR:1+.9*Math.max(0,p-i),uRipA:t.ripple*S(i,i+.06,p)*Math.exp(-Math.max(0,p-i)/.6),uReach:R*M,uCornerPull:t.cornerPull,uStreak:t.edgeSmear,uWiden:t.cornerWidth,uSlab:.3*t.opticalDepth,uEtaSpread:.06,uFocus:t.cornerFocus,uFocusK:1,uFocusSplit:.056*t.colorBleed,uRimLine:.09,uCornerOn:S(.35,1,s),uGlow:.012*t.colorBleed,uFaceDisp:.012*t.dispersion,uVivid:.18,uDissolve:v,uDisp:t.dispersion,uDouble:t.doubleBevel,uBevelW:R*(1-v),uSpec:t.specular,uLightGlass:+((([e,t,a])=>.2126*e+.7152*t+.0722*a)(k)>.5),uBg:F("#e9e9eb"),uPlateCol:k,uLogoCol:F(t.logoColor)}),T,C,Math.min(a.clientWidth,a.clientHeight)/2.2*P),u=!1}s&&i&&!c&&(d=requestAnimationFrame(m))}let p=()=>{d||c||(f=performance.now(),d=requestAnimationFrame(m))},g=new ResizeObserver(()=>{let[e,t]=h();(e!==a.width||t!==a.height)&&(u=!0,p())});g.observe(e);let w=e=>{e.preventDefault(),c=!0},v=()=>{c=!1;try{(o=x(a))&&i&&o.setLogo(i)}catch(e){console.error(e)}u=!0,p()};return a.addEventListener("webglcontextlost",w),a.addEventListener("webglcontextrestored",v),{setLogo(e){i=e,o?.setLogo(e),u=!0,p()},dispose(){d&&cancelAnimationFrame(d),g.disconnect(),a.removeEventListener("webglcontextlost",w),a.removeEventListener("webglcontextrestored",v),o?.dispose(),a.remove()}}}(o,{...d,plateColor:t,logoColor:a,...n?{logoScale:n}:{},...i});if(!l)return void u.current?.();let r=!1;return p(e).then(e=>{r||l.setLogo(e)},()=>{r||u.current?.()}),()=>{r=!0,l.dispose()}},[e,t,a,n,i]),(0,o.jsx)("i",{ref:s,className:"ai-glass","aria-hidden":"true"})}a(9004);let k=e=>e<0?0:e>1?1:e,T=(e,t,a)=>k((e-t)/(a-t)),C=["","claude","chatgpt"],P=["","Claude","ChatGPT"],D=[null,{logo:"/oeru-ui/img/ai/claude.svg",plate:"#DA7756",ink:"#FFFFFF",scale:.8,tune:{startZoom:1.15,swell:0,focus:0,bulge:.2,startSize:.5,opticalDepth:.45,edgeSmear:.8,cornerPull:.9,colorBleed:.6}},{logo:"/oeru-ui/img/ai/chatgpt.svg",plate:"#F3F5F8",ink:"#0D0D0D",scale:.76}],j=()=>document.documentElement.classList.add("hold"),N=()=>document.documentElement.classList.remove("hold");function O(e,t){if("zh"!==t)return e.split(" ");let a=[];for(let t of Array.from(e))a.length&&"\n"!==a[a.length-1]&&"，。！？、；：".includes(t)?a[a.length-1]+=t:a.push(t);return a}function B({text:e,lang:t,from:a=0}){let l=O(e,t);return(0,o.jsx)(o.Fragment,{children:l.map((e,n)=>"\n"===e?(0,o.jsx)("br",{},n):(0,o.jsxs)("span",{className:"w",style:{"--i":a+n},children:[(0,o.jsx)("span",{children:e}),"zh"===t||n===l.length-1?"":" "]},n))})}function G({t:e,lang:t,ai:a,glass:n=0,noGlass:s,pick:u,hover:c,still:d}){let f=O(e.s7a,t).length,[h,m]=(0,l.useState)(0),p=t=>{let l=d||a===t,f=h===t&&a===t?1===t?e.copied1:e.copied2:1===t?e.cta1:e.cta2;return(0,o.jsxs)("a",{className:`ai-logo ${1===t?"c":"g"}`,id:1===t?"ai-link":void 0,href:r[t],target:l?"_blank":void 0,rel:l?"noopener noreferrer":void 0,"data-on":a===t?"":void 0,"aria-label":l?f:`${e.pick} ${P[t]}`,onClick:e=>{if(!l){e.preventDefault(),m(0),u(t);return}navigator.clipboard?.writeText(i).then(()=>m(t),()=>{})},onPointerEnter:()=>c?.(t),onPointerLeave:()=>c?.(0),onFocus:()=>c?.(t),onBlur:()=>c?.(0),children:[!d&&n===t&&(0,o.jsx)(M,{...D[t],onFail:s}),(0,o.jsx)("span",{children:l?f:P[t]},l?"go":"name"),!d&&h===t&&a===t&&(0,o.jsx)("small",{className:"ai-url",children:i})]})};return(0,o.jsxs)(o.Fragment,{children:[!d&&0!==a&&(0,o.jsx)("button",{type:"button",className:"ai-back",onClick:()=>u(0),"aria-label":e.again}),(0,o.jsx)("div",{className:"ai-end-t",children:(0,o.jsxs)("h2",{className:"ai-last",style:{"--n":f+O(e.s7b,t).length},children:[(0,o.jsx)(B,{text:e.s7a,lang:t}),"zh"===t?"":" ",(0,o.jsx)("br",{}),(0,o.jsx)(B,{text:e.s7b,lang:t,from:f})]})}),!d&&(0,o.jsxs)("p",{className:"ai-choose",children:[(0,o.jsx)("span",{className:"d",children:e.choose}),(0,o.jsx)("span",{className:"m",children:e.chooseM})]}),p(1),p(2)]})}function _({t:e,lang:t,only:i=!1}){let[r,d]=(0,l.useState)(""),[f,h]=(0,l.useState)(0),[m,p]=(0,l.useState)(0),[w,v]=(0,l.useState)(!1),x=(0,l.useRef)(!0),b=(0,l.useRef)(0),y=(0,l.useRef)(0),S=(0,l.useRef)(null),A=(0,l.useRef)(null),F=(0,l.useRef)(null),E=(0,l.useRef)(null),R=[e.s1,e.s2,e.s3,e.s4,e.s5,e.s6];(0,n.preload)("/oeru-ui/scene/ai/kit.glb",{as:"fetch",crossOrigin:"anonymous"}),(0,n.preload)("/oeru-ui/scene/ai/plan-card.glb",{as:"fetch",crossOrigin:"anonymous"}),(0,l.useEffect)(()=>{let e=document.querySelector("header.top a.brand");if(!e||i)return;let t=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&!e.button){e.preventDefault(),e.stopPropagation();try{window.history.scrollRestoration="manual"}catch{}window.location.hash&&window.history.replaceState(null,"",window.location.pathname+window.location.search),window.scrollTo(0,0),window.location.reload()}};return e.addEventListener("click",t),()=>e.removeEventListener("click",t)},[]),(0,l.useEffect)(()=>{if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return void d("calm");let t=S.current,o=A.current,l=F.current;v(window.matchMedia("(hover:none) and (pointer:coarse)").matches);let n=e=>Array.from(t.querySelectorAll(e)),r=n(".ai-line"),c=n(".ai-open")[0],f=n(".ai-stage")[0],m=n(".ai-end")[0],w=n(".ai-logo"),b=n(".ai-choose")[0],R=n(".ai-end-t")[0],L=f.offsetHeight,M=0,C=()=>{i||f.offsetHeight!==L||(M=(window.scrollY-o.offsetTop)/Math.max(1,L))};window.addEventListener("scroll",C,{passive:!0}),C();let P=1e9,O=new ResizeObserver(()=>{R&&(P=R.offsetTop);let e=f.offsetHeight;e!==L&&(L=e,M>0&&window.scrollTo({top:o.offsetTop+M*e,behavior:"instant"}))});O.observe(f),R&&O.observe(R);let B=window.matchMedia("(max-width: 820px)").matches||4>=(navigator.hardwareConcurrency||8),G=navigator.webdriver,_=!1,q=0,z=null,W=!0,H=-1,I=1,U=performance.now(),X=0,K=0,$=!1,V=0,Y=1,J=0,Z=0,Q=0,ee=0,et=0,ea=0,eo=0,el=0,en=-1e9,ei=s.sb.slice(0,-1).map((e,t)=>1===t?s.d9:(e[1]+s.sb[t+1][0])/2),er=-1,es=0,eu=[.195,.228,.25],ec=-1,ed=-1,ef=[1/2.75,2/2.75,2.5/2.75,1].map(e=>.088+.064*e),eh=n(".ai-go")[0],em=!1,ep=e=>{e!==em&&(em=e,t.toggleAttribute("data-rush",e),z?.setRush(e))},eg=[],ew=(e,t,a,o)=>{eg[e]!==o&&(eg[e]=o,t.style.setProperty(a,o))};i||!(window.scrollY<8)||window.location.hash||j();let ev=(e,a,o)=>{eg[e]!==o&&(eg[e]=o,t.setAttribute(a,o))};i||((0,u.OJ)("/oeru-ui/audio/ai-bg.mp3"),(0,u.mc)("/oeru-ui/audio/ai-click.mp3",.7),(0,u.Vp)());let ex=!1,eb=(0,u.FT)(e=>{t.toggleAttribute("data-sound",e),e&&!ex&&(ex=!0,(0,u.NW)(),(0,u.ui)(),(0,u.iM)())});t.toggleAttribute("data-sound",(0,u.np)());let ey=e=>{eo=e.clientX/window.innerWidth*2-1,el=e.clientY/window.innerHeight*2-1,en=performance.now()},eS=e=>{if("mouse"!==e.pointerType)return;if(ey(e),Q=eo,ee=el,!eh||"on"!==t.dataset.open||t.dataset.started)return void ep(!1);let a=eh.getBoundingClientRect();ep(e.clientX>a.left-26&&e.clientX<a.right+26&&e.clientY>a.top-26&&e.clientY<a.bottom+26)};window.addEventListener("pointermove",eS,{passive:!0}),window.addEventListener("pointerdown",ey,{passive:!0});let eA=new IntersectionObserver(e=>{W=e[e.length-1].isIntersecting},{rootMargin:"200px"});eA.observe(o);let eF=e=>{var a,l;let n;if(q=requestAnimationFrame(eF),!z||!W){U=e;return}let d=Math.min(.1,(e-U)/1e3);U=e;let[g,v]=(()=>{if(i)return[1,1];let e=o.getBoundingClientRect(),t=f.offsetHeight,a=1.2*t;return[k(-e.top/a),k((-e.top-a)/Math.max(1,e.height-t-a))]})();if(H<0&&(H=v,I=g,$=v>.03),y.current&&(0,s.Di)(v)[0]<.955&&(y.current=0,h(0),p(0),z.setAi(0)),Math.abs(v-H)>.05)H=v;else{let e=v-H,t=Math.abs(e);H+=Math.sign(e)*Math.min(t,Math.max(t*(1-Math.exp(-(14*d))),.006*d))}2e-5>Math.abs(v-H)&&(H=v),Math.abs(g-I)>.4?I=g:I+=(g-I)*(1-Math.exp(-(9*d))),1e-4>Math.abs(g-I)&&(I=g),X||(X=e),I>=.8?K||(K=e):I<.4&&(K=0,$=!1),i||!(g<=0)||!(window.scrollY<8)||t.dataset.started||window.location.hash||document.documentElement.classList.contains("hold")||j(),J+=(Q-J)*(1-Math.exp(-(4*d))),Z+=(ee-Z)*(1-Math.exp(-(4*d)));let x=e/1e3,S=T(e-en,2600,5200),A=1-Math.exp(-(7*d));et+=(eo*(1-S)+.56*Math.sin(.37*x)*S-et)*A,ea+=(el*(1-S)+(.08+.34*Math.cos(.29*x))*S-ea)*A;let F=$?99:K?(e-K)/1e3:0,[E,R]=(0,s.Di)(H);{let t=+(I>.5)+ei.filter(e=>E>e).length,a=Math.min(t,er)-1;er>=0&&t!==er&&4!==a&&e-es>650&&((0,u.GC)(1===a?.65:.5),es=e),er=t}if(ec>=0&&E!==ec&&.04>Math.abs(E-ec)){let e=ec,t=t=>e<t!=E<t;ef.forEach((e,a)=>{t(e)&&(0,u.CJ)(a)}),eu.forEach((e,a)=>{t(e)&&(0,u.rf)(a)}),z.touch.forEach((e,a)=>{t(e)&&(0,u.Ei)(a)}),t(z.lightAt())&&(0,u.PT)(),t(z.press)&&(0,u.kl)()}ec=E,ed>=0&&.05>Math.abs(R-ed)&&z.celSounds().forEach(({at:e,kind:t},a)=>{ed<e&&R>=e&&("tap"===t?(0,u.kl)():"drop"===t?(0,u.CJ)(0):"knock"===t?(0,u.rf)(a%3):"light"===t?(0,u.PT)():(0,u.Ei)(2))}),ed=R,em&&("on"!==t.dataset.open||t.dataset.started)&&ep(!1),z.setHands(R),z.frame(E,x,F,J,Z,I,et,ea),a=I,l=(e-X)/1e3,ew("g",t,"--g",a.toFixed(3)),c&&(ew("ov",c,"--v",T(l,.5,1.9).toFixed(3)),ew("os",c,"visibility",a>.6?"hidden":"visible")),ev("oe","data-open",a<.25&&l>1.2?"on":"off"),ev("en","data-end",E>.945?"on":"off"),r.forEach((e,t)=>{let[o,l]=s.sb[t],n=0===t?T(F,.9,2.1)*T(a,.6,.85):T(E,o,o+.03),i=T(E,l-.012,l+.006);ew("v"+t,e,"--v",n.toFixed(3)),ew("o"+t,e,"--o",i.toFixed(3)),ew("s"+t,e,"visibility",n<=0||i>=1?"hidden":"visible")}),ew("e",m,"--v",(n=T(E,s.sb[6][0],s.sb[6][0]+.03)).toFixed(3)),ew("es",m,"visibility",n<=.01?"hidden":"visible"),z&&b&&(ew("cy",b,"--cy",Math.min(z.spots[7],P-30).toFixed(1)),ew("cr",b,"--r",z.spots[8].toFixed(3))),z&&w.forEach((e,t)=>{let a=z.spots[3*t+2],o=z.spots[3*t],l=z.spots[3*t+1];ew("lx"+t,e,"--x",o.toFixed(1)),ew("ly"+t,e,"--y",l.toFixed(1)),ew("ls"+t,e,"--s",a.toFixed(1)),ew("lv"+t,e,"display",a>4?"block":"none");let n=Math.max(1,a),i=((.5*et+.5)*f.offsetWidth-o)/n,r=((.5*ea+.5)*f.offsetHeight-l)/n,s=Math.exp(-(i*i+r*r)/7);ew("lr"+t,e,"--ry",(15*Math.max(-1,Math.min(1,.6*i))*s).toFixed(2)),ew("lq"+t,e,"--rx",(-12*Math.max(-1,Math.min(1,.6*r))*s).toFixed(2))}),ew("h",t,"--hint",(T(F,2.4,3.2)*T(a,.85,1)*(1-T(E,.008,.03))).toFixed(3)),ew("p",t,"--p",E.toFixed(4)),!G&&d>.045?++V>14&&Y>.5&&(Y*=.8,V=0,z.setScale(Y)):V>0&&V--};return Promise.all([a.e(7410),a.e(8075),a.e(632),a.e(5529)]).then(a.bind(a,5529)).then(t=>t.createWorld(l,{lite:B,approve:e.approve,melt:"melt"===new URLSearchParams(window.location.search).get("mcp"),blue:+(new URLSearchParams(window.location.search).get("blue")||0)||void 0,edge:+(new URLSearchParams(window.location.search).get("edge")||0)||void 0,turn:+(new URLSearchParams(window.location.search).get("turn")||0)||void 0,logo:0})).then(e=>{if(_)return void e?.dispose();if(!e){N(),d("nogl");return}e.setGlass(x.current),g(D[1].logo),g(D[2].logo),z=E.current=e,t.dataset.gl="on",q=requestAnimationFrame(eF)}).catch(()=>{N(),_||d("nogl")}),()=>{_=!0,N(),cancelAnimationFrame(q),eA.disconnect(),O.disconnect(),window.removeEventListener("scroll",C),eb(),window.removeEventListener("pointermove",eS),window.removeEventListener("pointerdown",ey),z?.dispose(),E.current=null,i||(0,u.OJ)()}},[]);let L=e=>{y.current=e,h(e),E.current?.setAi(e),window.clearTimeout(b.current);let t=A.current;e&&t&&window.scrollTo({top:i?t.getBoundingClientRect().top+window.scrollY:t.offsetTop+t.offsetHeight-window.innerHeight,behavior:"smooth"}),e?p(x.current?e:0):b.current=window.setTimeout(()=>p(0),360)},M=()=>{x.current=!1,p(0),E.current?.setGlass(!1)},P=e=>E.current?.setHover(e),q=()=>{let e=S.current,t=A.current;if(!e||!t||(N(),e.dataset.started))return;e.dataset.started="1",window.setTimeout(()=>{S.current&&delete S.current.dataset.started},4e3),(0,u.p4)(),(0,u.Ak)(4e3),(0,u.GC)(.4,3200);let a=window.scrollY,o=t.offsetTop+1.2*(t.querySelector(".ai-stage")?.offsetHeight||window.innerHeight)+2-a;if(o<=0)return;let l=["wheel","touchstart","keydown"],n=0,i=0,r=()=>l.forEach(e=>window.removeEventListener(e,s)),s=()=>{cancelAnimationFrame(n),r()};l.forEach(e=>window.addEventListener(e,s,{passive:!0}));let c=e=>{i||(i=e);let t=Math.min(1,(e-i)/3600),l=1-Math.pow(1-Math.pow(t,1.5),2.5);window.scrollTo(0,a+o*l),t<1?n=requestAnimationFrame(c):r()};n=requestAnimationFrame(c)};return r?(0,o.jsx)("div",{className:i?"ai ai-only":"ai",ref:S,"data-gl":"none","data-ai":C[f],"data-end":"on",children:(0,o.jsxs)("section",{className:"ai-story ai-still",ref:A,children:[[e.open,...R,""].map((a,l)=>i&&7!==l?null:(0,o.jsxs)("figure",{className:"ai-fig",children:[(0,o.jsxs)("picture",{children:[(0,o.jsx)("source",{media:"(max-width: 820px)",srcSet:`/oeru-ui/img/ai/still-${l}${5===l&&"en"!==t?`-${t}`:""}m.webp`}),(0,o.jsx)("img",{src:`/oeru-ui/img/ai/still-${l}${5===l&&"en"!==t?`-${t}`:""}.webp`,alt:"",width:"1600",height:"1000",loading:l?"lazy":"eager"})]}),(0,o.jsx)("figcaption",{children:7===l?(0,o.jsx)("div",{className:"ai-end",children:(0,o.jsx)(G,{t:e,lang:t,ai:f,pick:L,still:!0})}):0===l?(0,o.jsx)("h1",{children:a}):(0,o.jsx)("h2",{children:a})})]},l)),"nogl"===r&&(0,o.jsx)("p",{className:"ai-nogl",children:e.nogl})]})}):i?(0,o.jsx)("div",{className:"ai ai-only",ref:S,"data-ai":C[f],children:(0,o.jsx)("section",{className:"ai-story",ref:A,children:(0,o.jsxs)("div",{className:"ai-stage",children:[(0,o.jsx)("canvas",{ref:F,"aria-hidden":"true"}),(0,o.jsx)("div",{className:"ai-end",children:(0,o.jsx)(G,{t:e,lang:t,ai:f,glass:m,noGlass:M,pick:L,hover:P})})]})})}):(0,o.jsxs)("div",{className:"ai",ref:S,"data-ai":C[f],children:[(0,o.jsx)("button",{type:"button",className:"ai-skip",onClick:()=>{let e=A.current;e&&(N(),window.scrollTo({top:e.offsetTop+e.offsetHeight-window.innerHeight}),window.setTimeout(()=>document.getElementById("ai-link")?.focus(),80))},children:e.skip}),(0,o.jsx)("section",{className:"ai-story",ref:A,children:(0,o.jsxs)("div",{className:"ai-stage",children:[(0,o.jsx)("canvas",{ref:F,"aria-hidden":"true"}),(0,o.jsx)("h1",{className:"ai-vh",children:e.open}),(0,o.jsx)("button",{type:"button",className:"ai-tap",onClick:q,"aria-hidden":"true",tabIndex:-1}),(0,o.jsxs)("div",{className:"ai-open",children:[(0,o.jsx)("div",{className:"ai-go",onClick:q,children:(0,o.jsx)(c.LiquidNavbar,{items:[{label:w?e.tapM:e.tap,fx:"none"}],label:e.tap,compact:!1})}),(0,o.jsx)("p",{className:"ai-best",children:e.best})]}),(0,o.jsx)("div",{className:"ai-lines",children:R.map((e,a)=>(0,o.jsx)("h2",{className:"ai-line",style:{"--n":O(e,t).length},children:(0,o.jsx)(B,{text:e,lang:t})},a))}),(0,o.jsx)("div",{className:"ai-end",children:(0,o.jsx)(G,{t:e,lang:t,ai:f,glass:m,noGlass:M,pick:L,hover:P})}),(0,o.jsxs)("div",{className:"ai-hint",children:[(0,o.jsxs)("span",{className:"ai-scroll",children:[e.scroll,(0,o.jsx)("i",{})]}),(0,o.jsxs)("button",{type:"button",className:"ai-snd",onClick:u.A7,children:[(0,o.jsxs)("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:[(0,o.jsx)("path",{d:"M4 9.5h3.2L12 5.5v13l-4.8-4H4z",fill:"currentColor"}),(0,o.jsxs)("g",{fill:"none",stroke:"currentColor",strokeWidth:"1.7",strokeLinecap:"round",children:[(0,o.jsx)("path",{d:"M15.2 9.3a3.8 3.8 0 0 1 0 5.4"}),(0,o.jsx)("path",{d:"M17.8 6.8a7.4 7.4 0 0 1 0 10.4"})]})]}),e.sound]})]})]})})]})}},7989:(e,t,a)=>{"use strict";a.d(t,{CS:()=>n,Di:()=>u,M8:()=>s,d9:()=>l,sb:()=>o,u8:()=>i});let o=[[0,.105],[.125,.245],[.265,.385],[.405,.535],[.555,.665],[.685,.85],[.955,1.01]],l=.262,n=.308,i=.872,r=.872-.852+.06+.4,s=(.872-.852+.06)/(.872-.852+.06+.4),u=e=>{let t=1.46*e;if(t<.852)return[t,0];if(t>.852+r)return[t-.46,1];let a=(t-.852)/r;return[a<s?.852+a/s*(i-.852):i,a]}},8278:(e,t,a)=>{"use strict";a.d(t,{A7:()=>w,Ak:()=>p,CJ:()=>z,Ei:()=>$,FT:()=>v,GC:()=>P,NW:()=>q,OJ:()=>x,PT:()=>X,Vp:()=>T,g_:()=>F,iM:()=>U,kl:()=>K,mc:()=>J,np:()=>h,p4:()=>Z,p_:()=>E,pc:()=>m,rf:()=>B,ui:()=>O,wr:()=>g});let o=null,l=!1,n=!1,i=0,r=new Set,s="/oeru-ui/audio/bg.mp3",u=s;function c(){r.forEach(e=>e(l))}function d(){return o||((o=new Audio(u)).loop=!0,o.preload="none",o.volume=0),o}function f(e,t,a){let o=d(),l=o.volume,n=performance.now();cancelAnimationFrame(i);let r=s=>{let u=Math.min(1,Math.max(0,(s-n)/t));o.volume=Math.min(1,Math.max(0,l+(e-l)*u)),u<1?i=requestAnimationFrame(r):a?.()};i=requestAnimationFrame(r)}function h(){return l}function m(){return l?"on":n?"off":"idle"}function p(e=1800){let t=d();l=!0,n=!0,c(),t.play().then(()=>f(.45,e)).catch(()=>{l=!1,c()})}function g(){l=!1,c();try{A?.stop()}catch{}o&&f(0,600,()=>o?.pause())}function w(){l?g():p()}function v(e){return r.add(e),()=>{r.delete(e)}}function x(e=s){e===u||(u=e,o&&(cancelAnimationFrame(i),o.pause(),o=null,l&&p(900)))}let b=null,y=null,S=null,A=null;function F(){y||(y=fetch("/oeru-ui/audio/whoosh.mp3").then(e=>e.ok?e.arrayBuffer():null).catch(()=>null))}function E(){let e=window.AudioContext||window.webkitAudioContext;if(!e||!l)return;let t=b??=new e;t.resume(),F();let a=t.currentTime;(S??=y.then(e=>e?t.decodeAudioData(e):null).catch(()=>null)).then(e=>{if(!e||!l)return;let o=t.createBufferSource(),n=t.createGain();o.buffer=e,n.gain.value=.9,o.connect(n).connect(t.destination),o.start(t.currentTime,Math.min(.25,Math.max(0,t.currentTime-a))),A=o})}let R=new Map;function L(e){let t=R.get(e);return t||(t={bytes:fetch(e).then(e=>e.ok?e.arrayBuffer():null).catch(()=>null),buf:null},R.set(e,t)),t}function M(e,t,a=1,o=0,n){let i=window.AudioContext||window.webkitAudioContext;if(!i||!l)return;let r=b??=new i;r.resume();let s=L(e);s.buf??=s.bytes.then(e=>e?r.decodeAudioData(e):null).catch(()=>null),s.buf.then(e=>{if(!e||!l)return;let i=r.createBufferSource(),s=r.createGain();i.buffer=e,i.playbackRate.value=a,s.gain.value=t,i.connect(s).connect(r.destination),void 0===n?i.start(0,o):(s.gain.setValueAtTime(t,r.currentTime+Math.max(0,n-.12)/a),s.gain.linearRampToValueAtTime(0,r.currentTime+n/a),i.start(0,o,n))})}let k="/oeru-ui/audio/ai-woosh.mp3";function T(){L(k)}let C=0;function P(e=.5,t=1200){let a=performance.now();l&&!(a<C)&&(C=a+t,M(k,e,.96+.12*Math.random()))}let D="/oeru-ui/audio/ai-glass-clink.mp3",j="/oeru-ui/audio/ai-glass-ring.mp3",N=[{clink:.154,rate:1,ring:.238,from:3.205,len:2},{clink:.098,rate:1.07,ring:.154,from:.16,len:1.4},{clink:.049,rate:1.14,ring:.084,from:1.635,len:1.45}];function O(){L(D),L(j)}function B(e){let t=N[e];t&&(M(D,t.clink,t.rate),M(j,t.ring,1,t.from,t.len))}let G="/oeru-ui/audio/ai-drop.mp3",_=[{gain:.5,from:.166,len:.128},{gain:.32,from:.408,len:.11},{gain:.2,from:.693,len:.08},{gain:.16,from:.897,len:.36}];function q(){L(G)}function z(e){let t=_[e];t&&M(G,t.gain,1,t.from,t.len)}let W="/oeru-ui/audio/ai-light.mp3",H="/oeru-ui/audio/ai-touch.mp3",I="/oeru-ui/audio/ai-click.mp3";function U(){L(W),L(H),L(I)}function X(){M(W,1.5,1,.34)}function K(){M(I,1.1)}function $(e){M(H,.7,e?1.12:1)}let V=null,Y="";function J(e="/oeru-ui/audio/click.mp3",t=.8){V&&Y===e||(V=new Audio(e),Y=e,V.preload="auto",V.volume=t)}function Z(){V||J();let e=V;e.currentTime=0,e.play().catch(()=>{})}},9004:()=>{}}]);