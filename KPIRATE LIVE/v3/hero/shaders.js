// All GLSL. The picture is built in linear light: sky -> sky map, emblem shadow map, mirrored emblem,
// then sky + sea + emblem + dust, then bloom and tone mapping.
window.DS_GLSL = (() => {
const COMMON = `
precision highp float; precision highp int; precision highp sampler2D;
uniform float uT, uMir, uPix; uniform vec3 uCam, uMoon, uMoonC, uAcc, uZen, uHor, uSea, uFill, uFillC; uniform sampler2D tSky;
float sq(float x){ return x*x; }
float h13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(h13(i), h13(i + vec3(1,0,0)), f.x), mix(h13(i + vec3(0,1,0)), h13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h13(i + vec3(0,0,1)), h13(i + vec3(1,0,1)), f.x), mix(h13(i + vec3(0,1,1)), h13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a*n3(p); p = p*2.03 + 17.1; a *= 0.5; } return s; }
vec2 suv(vec3 d){ return vec2(atan(d.z, d.x)*0.15915494 + 0.5, sqrt(clamp(d.y, 0.0, 1.0))); }
vec3 sky(vec3 d, float l){ return textureLod(tSky, suv(d), l).rgb; }
`;
// shared by the surface, its shadow and the dust, so all three move as one
const MOVE = `
void move(inout vec3 p, inout vec3 n, vec2 a){
  if (a.x < 0.5 || (a.x > 5.5 && a.x < 6.5)) return;
  if (a.x < 1.5){ p += a.y*vec3(sin(p.y*0.9 + p.z*0.6 - uT*1.9), 0.35*cos(p.x*1.1 - uT*1.4), sin(p.x*1.5 + p.y*0.7 - uT*2.6)); return; }
  if (a.x < 2.5){ float s = sign(p.z), d = abs(p.z) - 0.5, g = (0.30 + 0.36*sin(uT*1.7 - d*0.24))*smoothstep(0.0, 1.4, d), c = cos(g), q = sin(g), y = p.y - 9.75;
    p = vec3(p.x + 0.25*cos(uT*1.7)*smoothstep(0.0, 6.0, d), 9.75 + y*c + d*q, s*(0.5 + d*c - y*q)); n = vec3(n.x, n.y*c + s*n.z*q, n.z*c - s*n.y*q); return; }
  if (a.x < 3.5){ float g = uT*a.y, c = cos(g), q = sin(g); p.xz = mat2(c, -q, q, c)*p.xz; n.xz = mat2(c, -q, q, c)*n.xz; return; }
  if (a.x < 4.5){ p.x = mod(p.x + uT*a.y + 40.0, 80.0) - 40.0; return; }
  if (a.x < 5.5){ p += vec3(sin(uT*0.31 + a.y*40.0), 0.6*sin(uT*0.53 + a.y*17.0), cos(uT*0.27 + a.y*29.0))*0.9; return; }
  if (a.x < 7.5){ float l = fract(a.y*13.0 + uT*(0.16 + 0.12*fract(a.y*7.0))); p += vec3(sin(l*9.0 + a.y*40.0)*0.35*l + 1.1*l*l, l*(2.6 + 2.4*fract(a.y*3.0)), cos(l*7.0 + a.y*20.0)*0.35*l); return; }
  if (a.x > 8.5){ float d = a.x < 9.5 ? 1.0 : -1.0, x0 = a.y, sv = 0.7 + 0.5*fract(abs(x0)*3.7), c = mod(x0 + d*uT*sv + 11.2, 22.4) - 11.2, l = (p.x - x0)*d, f = 1.0 - smoothstep(10.5, 10.9, abs(c));
    p.z += 0.2*sin(uT*3.2*sv - l*1.3 + x0)*(1.0 - smoothstep(-2.0, 1.0, l)); p.x = c + (p.x - x0)*f; return; }
  p.xz += a.y*vec2(sin(p.y*5.0 - uT*9.0 + p.x*3.0), cos(p.y*4.0 - uT*7.5 + p.z*3.0)); p.y += a.y*0.5*sin(uT*11.0 + p.x*5.0 + p.z*4.0);
}
vec3 rotX(vec3 p, vec4 x){ float c = cos(x.y), s = sin(x.y); p.yz = mat2(c, s, -s, c)*p.yz; c = cos(x.w); s = sin(x.w); p.xy = mat2(c, s, -s, c)*p.xy; c = cos(x.x); s = sin(x.x); p.xz = mat2(c, -s, s, c)*p.xz; return p; }
`;
const FULL = `in vec3 position; out vec2 vU; void main(){ vU = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const SKY = COMMON + `
in vec2 vU; out vec4 o; uniform vec3 uAurA, uAurB; uniform vec2 uWx;   // aurora, cloud
vec3 aurora(vec3 d){
  if (d.y < 0.05) return vec3(0.0); vec3 s = vec3(0.0); vec2 q0 = d.xz/d.y;
  for (int i = 0; i < 26; i++){ float h = (float(i) + 0.5)/26.0; vec2 q = q0*(1.0 + 0.9*h); float L = length(q);
    for (int k = 0; k < 2; k++){ float fk = float(k), c = -3.2 - 3.3*fk + (0.9 + 0.3*fk)*sin(q.x*0.42 + uT*0.05 + fk*2.1) + 0.35*sin(q.x*1.25 - uT*0.08 + fk), w = 0.10 + 0.035*L;
      float b = exp(-sq((q.y - c)/w)), ray = 0.35 + 0.65*n3(vec3(q.x*7.0 + uT*0.18, fk*9.0, uT*0.12)), big = smoothstep(0.25, 0.75, n3(vec3(q.x*0.55 - uT*0.03, 4.0 + fk, uT*0.02)));
      s += mix(uAurA, uAurB, smoothstep(0.05, 0.75, h))*(b*ray*big*(exp(-h*2.6) + 1.3*exp(-h*20.0))*exp(-L*0.10)); } }
  return s*0.115*smoothstep(0.05, 0.20, d.y);
}
void main(){
  float y = vU.y*vU.y, a = (vU.x - 0.5)*6.2831853, r = sqrt(max(1.0 - y*y, 0.0)); vec3 d = vec3(cos(a)*r, y, sin(a)*r);
  float e = 1.0 - y, md = max(dot(d, uMoon), 0.0);
  vec3 c = mix(uZen, uHor, pow(e, 5.0)) + uHor*0.9*pow(e, 26.0);
  c += uMoonC*(0.035*pow(md, 6.0) + 0.075*pow(md, 40.0) + 0.16*pow(md, 220.0));
  if (uWx.x > 0.01) c += aurora(d)*uWx.x;
  // moonlit cloud: two sheets, lit from behind, silver at the edges
  vec2 p = d.xz/(y + 0.13); float w = uT*0.008;
  float q = fbm(vec3(p.x*0.42 + w, p.y*1.05, 3.0 + w*0.7)), q2 = fbm(vec3(p.x*0.95 - w, p.y*2.3, 9.0)), k = smoothstep(0.60 - 0.22*uWx.y, 0.88 - 0.16*uWx.y, q*0.68 + q2*0.38 + 0.10*pow(e, 9.0)*uWx.y);
  float edge = k*(1.0 - k)*4.0; k *= smoothstep(0.0, 0.10, y);
  vec3 cc = uHor*0.30 + uMoonC*(0.035 + 0.16*pow(md, 9.0) + 0.55*pow(md, 60.0) + edge*(0.04 + 0.5*pow(md, 14.0)));
  c = mix(c, cc, k*0.86);
  o = vec4(c, k);
}`;

const BACK = COMMON + `
in vec2 vU; out vec4 o; uniform mat4 uInv; uniform sampler2D tMir; uniform vec4 uRip[6]; uniform float uGlow; uniform vec2 uRes; uniform float uBurst;
const float MR = 0.118;
vec3 moonDisc(vec3 d){ float c = dot(d, uMoon); if (c < 0.97) return vec3(0.0);
  vec3 X = normalize(cross(vec3(0,1,0), uMoon)), Y = cross(uMoon, X); vec2 q = vec2(dot(d, X), dot(d, Y))/sin(MR); float r = length(q), ed = 1.0 - smoothstep(1.0 - 2.5*uPix/MR, 1.0, r); if (ed <= 0.0) return vec3(0.0);
  float z = sqrt(max(1.0 - r*r, 0.0)); vec3 s = vec3(q, z); float m = fbm(s*1.7 + 4.3), f = fbm(s*6.0 + 2.0), al = 1.0 - 0.58*smoothstep(0.44, 0.60, m) + 0.35*(f - 0.5);
  for (int i = 0; i < 9; i++){ float fi = float(i); vec2 cp = (vec2(h13(vec3(fi, 1.3, 2.0)), h13(vec3(fi, 7.1, 4.0)))*2.0 - 1.0)*0.78; float cr = 0.03 + 0.085*sq(h13(vec3(fi, 3.0, 9.0))), dd = length(q - cp)/cr; al += 0.30*exp(-sq((dd - 1.0)*3.2)) - 0.16*exp(-dd*dd*1.6); float an = atan(q.y - cp.y, q.x - cp.x); al += 0.10*exp(-dd*0.35)*smoothstep(0.55, 1.0, n3(vec3(an*5.0, fi, 1.0))); }
  return uMoonC*max(al, 0.08)*(0.45 + 0.55*z)*ed*0.80; }
// wave slopes: many crossing trains, short ones dragged by the long ones; what is too small to see becomes roughness
vec3 waves(vec2 x, float foot, float footL, vec2 f){
  vec2 g = vec2(0.0); float k = 0.24, lost = 0.0016, a = 0.0;
  for (int i = 0; i < 19; i++){ float fi = float(i); a = 1.05 + 2.4*(h13(vec3(fi, 2.0, 5.0)) - 0.5)*1.25; vec2 d = vec2(cos(a), sin(a));
    float ct = abs(dot(d, f)), fp = mix(foot, footL, ct*ct)*k, fd = exp(-fp*fp*0.22), s = 0.088*pow(k, -0.06)*(i < 3 ? 0.62 : 1.0), ph = dot(d, x)*k + uT*sqrt(7.5*k)*0.62 + fi*2.4, e = exp(sin(ph) - 1.0), de = e*cos(ph);
    g += d*(s*fd*de*1.5); x -= d*(de*s*fd/k*0.85); lost += s*s*0.11*(1.0 - fd*fd); k *= 1.335; }
  return vec3(g, lost); }
vec3 sea(vec3 ro, vec3 rd){
  float sn = max(-rd.y, 1e-4), t = ro.y/sn; vec2 x = ro.xz + rd.xz*t, f = normalize(rd.xz); float foot = t*uPix, fl = foot/max(sn, 0.02);
  float wind = 0.55 + 0.75*smoothstep(0.3, 0.7, n3(vec3(x*0.035, uT*0.03))); vec3 w = waves(x, foot, fl, f); vec2 g = w.xy*wind; float gl = 0.0;
  for (int i = 0; i < 6; i++){ float ag = uT - uRip[i].z; if (uRip[i].w <= 0.0 || ag > 9.0 || ag < 0.0) continue; vec2 dv = x - uRip[i].xy; float r = length(dv) + 0.01, fr = ag*4.2, en = exp(-sq((r - fr*0.72)/(0.7 + ag*0.9)))*exp(-ag*0.42)*uRip[i].w, ph = (r - fr)*3.4/(1.0 + 0.12*ag); g += dv/r*(cos(ph)*en*0.34); gl += en*pow(0.5 + 0.5*sin(ph), 4.0) + exp(-r*r*1.2 - ag*2.4)*uRip[i].w; }
  float s2 = w.z*wind*wind, sg = sqrt(s2), td = sn/max(length(rd.xz), 1e-3); vec3 n = normalize(vec3(-g.x, 1.0, -g.y)), r = reflect(rd, n); r.y = abs(r.y) + 0.004 + 1.1*s2/(sg + sn); r = normalize(r);
  float nv = sqrt(sq(max(dot(n, -rd), 0.0)) + 0.9*s2), F = 0.02 + 0.98*pow(1.0 - min(nv, 1.0), 5.0);
  vec3 env = sky(r, 1.5 + 3.0*sg*4.0);
  // the moon's road: each pixel asks how much of its water tilts the moon into view
  vec3 rr = reflect(rd, n), X = normalize(cross(vec3(0,1,0), uMoon)), Y = cross(uMoon, X), dv = rr - uMoon; float R2 = sq(MR*0.5), wa = R2 + sq(2.0*sg*clamp(td, 0.06, 1.0)), we = R2 + 4.0*s2;
  float sp = exp(-0.5*(sq(dot(dv, X))/wa + sq(dot(dv, Y))/we))*R2*inversesqrt(wa*we)*step(0.0, dot(rr, uMoon));
  float gk = h13(vec3(floor(x*mix(9.0, 1.4, smoothstep(10.0, 90.0, t))), floor(uT*7.0))); sp *= 0.72 + 2.6*pow(gk, 9.0)*(1.0 - smoothstep(0.12, 0.45, td)); sp *= 1.0 - 0.6*smoothstep(0.2, 0.6, td);
  vec3 c = mix(uSea, env, F) + uMoonC*sp*F*9.0;
  // the emblem's mirror image, pushed about by the waves
  vec2 uv = gl_FragCoord.xy/uRes + vec2(dot(g, vec2(-f.y, f.x))*0.10, dot(g, f)*-0.42)*min(1.0, 30.0/t); float bl = 0.006 + sg*0.10; vec4 m = vec4(0.0); float j = h13(vec3(gl_FragCoord.xy, 1.0)) - 0.5;
  for (int i = 0; i < 7; i++){ float q = (float(i) + j - 3.0)/3.0; m += texture(tMir, uv + vec2(0.0, q*bl))*(1.0 - 0.28*q*q); } m /= 6.1; c = c*(1.0 - 0.85*clamp(m.a, 0.0, 1.0)) + m.rgb*mix(0.55, 1.0, F);
  float pool = 1.0/(1.0 + dot(x, x)*0.012); c += uAcc*uGlow*(pool*pool*0.045 + 0.10*pool*pool*smoothstep(0.05, 0.28, length(g)))*(0.4 + F);
  c += mix(uAcc, vec3(1.0), 0.35)*gl*0.30;
  float fg = 1.0 - exp(-t*0.0026); return mix(c, sky(normalize(vec3(rd.x, 0.012, rd.z)), 2.0), fg*fg); }
void main(){
  vec4 q = uInv*vec4(vU*2.0 - 1.0, 1.0, 1.0); vec3 d = normalize(q.xyz/q.w - uCam), c;
  if (d.y > 0.0){ vec4 s = textureLod(tSky, suv(d), 0.0); c = s.rgb + moonDisc(d)*(1.0 - 0.88*s.a); } else c = sea(uCam, d);
  // mist lying on the horizon
  float m = exp(-sq(d.y*(d.y > 0.0 ? 17.0 : 42.0)))*(0.35 + 0.65*fbm(vec3(atan(d.x, -d.z)*5.0 + uT*0.015, d.y*26.0, uT*0.03))); c += (uHor*1.3 + uMoonC*0.10*pow(max(dot(normalize(vec3(d.x, uMoon.y, d.z)), uMoon), 0.0), 14.0))*m*0.55;
  o = vec4(c, 1.0);
}`;

const STARV = COMMON + `
in vec4 aS; in vec3 aK; uniform mat4 uVP; uniform float uPx; out vec3 vC;
void main(){ float k = (1.0 - smoothstep(0.984, 0.990, dot(aS.xyz, uMoon)))*smoothstep(0.02, 0.22, aS.y)*(1.0 - 0.95*textureLod(tSky, suv(aS.xyz), 0.0).a); k *= 0.72 + 0.28*sin(uT*(1.0 + 3.0*aK.y) + aK.x*50.0);
  vC = mix(vec3(0.70, 0.82, 1.0), vec3(1.0, 0.86, 0.70), aK.z)*k*aS.w*1.7; gl_Position = (uVP*vec4(uCam + aS.xyz*400.0, 1.0)).xyww; gl_PointSize = max(uPx*0.00125, 1.0)*(1.3 + 2.4*sqrt(aS.w)); }`;
const STARF = `precision highp float; in vec3 vC; out vec4 o; void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; o = vec4(vC*exp(-dot(q, q)*4.5), 0.0); }`;

const MESHV = COMMON + MOVE + `
in vec3 position, aN, aC, aM; in vec2 aA; uniform mat4 uVP; uniform vec4 uX; out vec3 vW, vN, vC, vM, vO, vNO; out vec2 vA;
void main(){ vec3 p = position, n = aN; vO = p; vNO = aN; vA = aA; move(p, n, aA); p = rotX(p, uX); p.y += uX.z; vW = p; vN = rotX(n, uX); vC = aC; vM = aM; p.y *= uMir; gl_Position = uVP*vec4(p, 1.0); }`;
const CUT = `
uniform float uDis, uHov; uniform vec3 uRay;
float cut(vec3 O, vec3 W, out float ed){ float z = n3(O*0.85)*0.62 + n3(O*2.9)*0.38; vec3 v = W - uCam; float d = length(v - uRay*dot(v, uRay)), th = uDis*1.22 - 0.16 + uHov*0.95*exp(-d*d/5.0); ed = smoothstep(th + 0.085, th, z)*step(-0.155, th); return z - th; }`;
const MESHF = COMMON + CUT + `
in vec3 vW, vN, vC, vM, vO, vNO; in vec2 vA; out vec4 o; uniform sampler2D tSh; uniform mat4 uLP; uniform float uFade; uniform vec4 uPL[18]; uniform vec3 uPCol; uniform float uFogR;
float shadow(vec3 p, vec3 n){ vec4 q = uLP*vec4(p + n*0.09, 1.0); vec3 c = q.xyz*0.5 + 0.5; if (any(greaterThan(abs(q.xyz), vec3(0.99)))) return 1.0; float s = 0.0, a = 6.2832*h13(vec3(gl_FragCoord.xy, 3.0));
  for (int i = 0; i < 12; i++){ float r = sqrt((float(i) + 0.5)/12.0)*0.0042, g = a + float(i)*2.39996; s += step(c.z - 0.0016, texture(tSh, c.xy + r*vec2(cos(g), sin(g))).r); } return s/12.0; }
float ggx(float nh, float r){ float a = r*r, a2 = a*a, d = nh*nh*(a2 - 1.0) + 1.0; return min(a2/(d*d), 60.0); }
void main(){
  if (vW.y < (uMir > 0.0 ? 0.0 : 0.05)) discard; float ed; if (cut(vO, vW, ed) < 0.0) discard;
  vec3 v = normalize(uCam - vW), n = dot(vN, vN) > 1e-6 ? normalize(vN) : v; if (dot(n, v) < 0.0) n = -n;
  float R = clamp(vM.x, 0.08, 1.0), M = vM.y, nv = max(dot(n, v), 0.001), wet = 1.0 - smoothstep(0.1, 1.1, vW.y); R = mix(R, 0.16, wet*0.7);
  vec3 al = vC*(1.0 - 0.5*wet), dpx = dFdx(vW), dpy = dFdy(vW);
  if (M < -0.5){ // masonry: coursed blocks on walls, flagstones on floors
    bool fl = abs(vNO.y) > 0.7; bool bk = M < -1.5; vec2 uv = fl ? vO.xz : vec2(vA.y, vO.y), sz = fl ? vec2(1.15, 0.95) : bk ? vec2(0.62, 0.23) : vec2(1.05, 0.46), q = uv/sz; float row = floor(q.y); q.x += 0.5*mod(row, 2.0) + 0.31*h13(vec3(row, 3.0, 1.0)); vec2 id = floor(q), f = fract(q), e = min(f, 1.0 - f)*sz;
    M = 0.0; float px = fwidth(uv.x) + fwidth(uv.y), keep = 1.0 - smoothstep(0.11, 0.48, px/sz.y), rnd = h13(vec3(id, 7.0)), rn2 = h13(vec3(id, 19.0)), mort = smoothstep(bk ? 0.006 : 0.012, (bk ? 0.022 : 0.05) + px, min(e.x, e.y)), gr = n3(vO*2.1)*0.6 + n3(vO*7.0)*0.4;
    al *= mix(1.0, 0.62 + 0.55*rnd*rnd, keep)*(0.6 + 0.8*gr)*(0.8 + 0.4*n3(vO*0.45 + 3.0)); al = mix(al, bk && !fl ? vec3(0.17, 0.155, 0.14)*(0.7 + 0.6*gr) : al*0.5, (1.0 - mort)*keep); al *= mix(vec3(1.0), vec3(1.10, 0.98, 0.86), rn2*keep);
    float hgt = (mort*0.045 + 0.03*rnd + 0.02*gr + 0.012*n3(vO*19.0))*keep, hx = dFdx(hgt), hy = dFdy(hgt); vec3 r1 = cross(dpy, n), r2 = cross(n, dpx); float det = dot(dpx, r1); n = normalize(abs(det)*n - (hx*r1 + hy*r2)*sign(det)*1.6); nv = max(dot(n, v), 0.001);
    float damp = (bk ? 0.45 : 1.0)*smoothstep(4.6, 1.0, vW.y + 2.4*n3(vec3(vA.y*0.7, 1.0, vO.z*0.2)))*(fl ? 0.3 : 1.0), st = smoothstep(0.55, 0.8, n3(vec3(vA.y*1.7, vO.y*0.12, 4.0)))*(fl ? 0.0 : 1.0);
    al *= mix(1.0, 0.5, damp)*mix(1.0, 0.72, st); al = mix(al, vec3(0.025, 0.06, 0.03), damp*0.55*smoothstep(0.42, 0.7, n3(vO*1.4 + 7.0))); R = mix(0.9, 0.5, damp); }
  vec3 F0 = mix(vec3(0.04), al, M), L = uFill; float sh = shadow(vW, n), nl = dot(n, L), nm = dot(n, uMoon);
  vec3 amb = mix(uSea*1.2 + uAcc*0.035, uZen*3.2 + uHor*0.9 + uMoonC*0.035, 0.5 + 0.5*n.y);
  vec3 c = al*(1.0 - M)*(amb + uFillC*max((nl + 0.18)/1.18, 0.0)*mix(0.10, 1.0, sh) + uMoonC*0.62*max((nm + 0.22)/1.22, 0.0));
  vec3 h = normalize(L + v), hm = normalize(uMoon + v), F = F0 + (1.0 - F0)*pow(1.0 - nv, 5.0)*(1.0 - 0.7*R);
  c += F*uFillC*(ggx(max(dot(n, h), 0.0), R)*0.10*max(nl, 0.0)*sh) + F*uMoonC*(ggx(max(dot(n, hm), 0.0), R)*0.16*max(nm, 0.0));
  vec3 r = reflect(-v, n), e = r.y > 0.0 ? sky(r, R*6.0 + 1.0)*2.4 + uMoonC*0.9*pow(max(dot(r, uMoon), 0.0), mix(160.0, 5.0, sqrt(R))) : mix(uSea*3.0, sky(vec3(r.x, -r.y, r.z), 4.5)*1.3, 0.6); e += uFillC*0.34*smoothstep(0.35, 0.95, dot(r, L))*mix(0.3, 1.0, sh); c += F*e*mix(1.0, 0.65, R);
  c += uMoonC*(mix(vec3(0.5), sqrt(al), 0.6)*pow(1.0 - nv, 3.2)*smoothstep(-0.55, 0.55, nm)*0.95);
  for (int i = 0; i < 18; i++){ float pw = uPL[i].w; if (pw <= 0.0) break; vec3 d = uPL[i].xyz - vW; float d2 = dot(d, d), il = inversesqrt(d2 + 1e-3), fk = 0.7 + 0.5*n3(vec3(uT*6.0, float(i)*3.7, 1.0)), at = pw*fk*2.4/(1.0 + d2*0.22 + d2*d2*0.006), nl2 = dot(n, d*il);
    c += uPCol*at*(al*(1.0 - M)*max(nl2*0.82 + 0.18, 0.0) + F*ggx(max(dot(n, normalize(d*il + v)), 0.0), max(R, 0.3))*0.05*max(nl2, 0.0)); }
  c += vC*vM.z*(0.55 + 0.45*nv);
  c = mix(c, sky(normalize(vec3(-v.x, 0.02, -v.z)), 3.0), 1.0 - exp(-sq(max(distance(vW, uCam) - uFogR, 0.0)*0.016)));
  c += (uAcc*3.2 + 0.5)*ed*ed;
  if (!(c.r + c.g + c.b < 1e5)) c = vec3(0.0);
  o = vec4(c*uFade, 1.0);
}`;
const SHV = COMMON + MOVE + `in vec3 position, aN; in vec2 aA; uniform mat4 uLP; uniform vec4 uX; out vec3 vO, vW; void main(){ vec3 p = position, n = aN; vO = p; move(p, n, aA); p = rotX(p, uX); p.y += uX.z; vW = p; gl_Position = uLP*vec4(p, 1.0); }`;
const SHF = COMMON + CUT + `in vec3 vO, vW; out vec4 o; void main(){ float e; if (cut(vO, vW, e) < 0.0) discard; o = vec4(1.0); }`;

// the dust: every grain knows its place in the old shape and in the new one
const DUSTV = COMMON + MOVE + `
in vec3 aP0, aN0, aP1, aN1; in vec4 aC0, aC1, aR; in vec2 aA0, aA1; uniform mat4 uVP; uniform vec4 uX, uX1; uniform float uMorph, uPx, uHov, uBurst, uCalm, uLive; uniform vec3 uRay; out vec4 vC;
vec3 curl(vec3 p){ return vec3(sin(p.y*1.1 + uT*0.5) + cos(p.z*0.7 - uT*0.3), sin(p.z*0.9 + uT*0.4) + cos(p.x*0.8), sin(p.x*1.0 - uT*0.35) + cos(p.y*0.6 + 1.0)); }
void main(){
  vec3 a = aP0, na = aN0, b = aP1, nb = aN1; move(a, na, aA0); move(b, nb, aA1); a = rotX(a, uX); a.y += uX.z; b = rotX(b, uX1); b.y += uX1.z; na = rotX(na, uX); nb = rotX(nb, uX1);
  float t = clamp(uMorph*1.55 - aR.x*0.55, 0.0, 1.0), k = t*t*t*(t*(t*6.0 - 15.0) + 10.0), fl = 4.0*k*(1.0 - k);
  vec3 p = mix(a, b, k), n = normalize(mix(na, nb, k) + 1e-4); vec4 c = mix(aC0, aC1, k);
  if (uCalm < 0.5 && fl > 0.001){ float g = (1.0 - k)*k*(5.0 + 7.0*aR.y)*(aR.z > 0.5 ? 1.0 : 0.75), q = cos(g), s = sin(g), rr = 1.0 + fl*(0.25 + 0.9*aR.w); p.xz = mat2(q, -s, s, q)*p.xz*rr; p += curl(p*0.16 + aR.yzw*1.5)*fl*2.3; p.y = mix(p.y, 3.0 + aR.w*15.0, fl*0.42); }
  // loose grains: most cling to the surface, some lift off and ride the wind
  float loose = step(0.90, aR.y)*(1.0 - fl), life = fract(aR.z*7.0 + uT*(0.05 + 0.07*aR.w)); vec3 wd = vec3(2.6, 1.5 + 2.0*aR.w, -0.8);
  p += n*(0.045 + 0.9*pow(aR.w, 14.0)) + loose*(n*life*0.8 + wd*life*life*1.7 + curl(p*0.35 + life)*life*0.55)*(1.0 - uCalm);
  vec3 cv = p - uCam; float along = dot(cv, uRay); vec3 off = cv - uRay*along; float d2 = dot(off, off), hv = uHov*exp(-d2/6.5); p += (normalize(off + 1e-3)*1.5 + curl(p*0.5 + aR.xyz*6.0)*1.15 + n*0.9)*hv*(0.35 + aR.w);
  if (uBurst > 0.0){ vec3 o = p - vec3(0.0, 8.0, 0.0), to = normalize(uCam + uRay*0.0 - p); float u = uBurst*uBurst; p += (normalize(o + curl(o*0.3)*2.0)*(4.0 + 16.0*aR.w) + to*(6.0 + 34.0*aR.y))*u; }
  float Y = p.y; if (Y < 0.03) Y = -99.0;
  vec3 v = uCam - p; float D = length(v); v /= D; float tw = 0.55 + 0.45*sin(uT*(0.9 + 3.6*aR.z) + aR.x*60.0), spark = pow(tw, 9.0)*step(0.80, aR.x);
  float face = dot(n, uFill)*0.5 + 0.5, rim = pow(1.0 - abs(dot(n, v)), 2.0)*smoothstep(-0.5, 0.6, dot(n, uMoon)); float big = max(c.a - 1.6, 0.0);
  float I = mix((0.07 + 0.20*face*face + 0.62*rim)*(0.5 + 0.7*tw) + 1.7*spark, 0.62, clamp(fl*1.25, 0.0, 1.0)); I = mix(I, 0.9 + 0.1*tw, smoothstep(0.0, 0.6, big)); I *= 1.0 - loose*life; I += hv*0.9; I *= min(c.a, 1.0)*uLive; I *= 1.0 - 0.75*uBurst*uBurst;
  float s = (0.040 + 0.060*pow(aR.w, 5.0) + 0.030*fl + 0.05*spark)*(0.7 + 0.3*min(c.a, 1.0)) + 0.11*big*(1.0 - fl);
  float px = s*uPx/D, lo = 1.15; I *= min(1.0, sq(px/lo)); gl_PointSize = clamp(px, lo, 220.0); if (big > 0.0) I *= mix(1.0, 0.42, smoothstep(0.5, 6.0, big));
  vC = vec4(mix(c.rgb, mix(uAcc, vec3(1.0), 0.55), 0.55*spark + 0.25*fl)*I*2.6, min(I*0.25, 0.3)); p.y = Y*uMir; gl_Position = uVP*vec4(p, 1.0); if (Y < 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const DUSTF = `precision highp float; in vec4 vC; out vec4 o; void main(){ vec2 q = gl_PointCoord*2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard; float g = exp(-r*4.6) + 0.10*(1.0 - r); o = vec4(vC.rgb*g, 0.0); }`;

const BEAMV = COMMON + `in vec3 position; uniform mat4 uVP; uniform float uA; out vec3 vW; out float vS, vR; void main(){ vec3 p = position; vS = p.x/95.0; float c = cos(uA), s = sin(uA); p.xz = mat2(c, -s, s, c)*p.xz; p.y += 15.0; vW = p; p.y *= uMir; gl_Position = uVP*vec4(p, 1.0); }`;
const BEAMF = COMMON + `in vec3 vW; in float vS; out vec4 o; uniform float uA, uBeam; void main(){ if (vW.y < 0.0) discard; vec3 ax = vec3(cos(uA), 0.0, -sin(uA)), L = vec3(0.0, 15.0, 0.0), d = normalize(vW - uCam), w = L - uCam; float b = dot(d, ax), den = max(1.0 - b*b, 1e-3), x = clamp((dot(w, d)*b - dot(w, ax))/den, 0.5, 95.0), t = dot(w + ax*x, d), g = length(uCam + d*t - L - ax*x), r = 0.35 + x*0.062;
  float k = exp(-sq(g/r)*3.2)/(1.0 + x*0.085)*(1.0 - smoothstep(55.0, 92.0, x))*(0.72 + 0.5*n3(vW*0.28 + vec3(uT*0.3, 0.0, 0.0))); k *= min(1.0/sqrt(den), 3.0); o = vec4(vec3(1.0, 0.91, 0.70)*k*uBeam*0.5, 0.0); }`;

const DOWN = `precision highp float; precision highp sampler2D; in vec2 vU; out vec4 o; uniform sampler2D tA; uniform vec2 uS; uniform float uFirst;
vec3 g(vec2 d){ vec3 c = texture(tA, vU + d*uS).rgb; if (!(c.r + c.g + c.b < 1e5)) c = vec3(0.0); c = clamp(c, 0.0, 40.0); if (uFirst > 0.5){ float l = max(c.r, max(c.g, c.b)); c *= smoothstep(0.55, 1.5, l); c /= 1.0 + 0.05*l; } return c; }
void main(){ vec3 c = g(vec2(0.0))*0.25 + (g(vec2(-1,-1)) + g(vec2(1,-1)) + g(vec2(-1,1)) + g(vec2(1,1)))*0.125 + (g(vec2(-2,0)) + g(vec2(2,0)) + g(vec2(0,-2)) + g(vec2(0,2)))*0.0625; o = vec4(c, 1.0); }`;
const UP = `precision highp float; precision highp sampler2D; in vec2 vU; out vec4 o; uniform sampler2D tA, tB; uniform vec2 uS; uniform float uK;
void main(){ vec3 c = vec3(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) c += texture(tB, vU + vec2(x, y)*uS).rgb*float((2 - abs(x))*(2 - abs(y))); o = vec4(texture(tA, vU).rgb + c/16.0*uK, 1.0); }`;
const FIN = `precision highp float; precision highp sampler2D; in vec2 vU; out vec4 o; uniform sampler2D tA, tB; uniform float uT, uBurst, uAsp, uIn; uniform vec3 uAcc; uniform vec2 uCtr;
vec3 aces(vec3 x){ x = mat3(0.597, 0.076, 0.028, 0.354, 0.908, 0.134, 0.048, 0.016, 0.838)*x; x = (x*(x + 0.0245786) - 0.000090537)/(x*(0.983729*x + 0.4329510) + 0.238081); return clamp(mat3(1.605, -0.102, -0.003, -0.531, 1.108, -0.073, -0.074, -0.006, 1.076)*x, 0.0, 1.0); }
void main(){ vec2 d = vU - uCtr; float r2 = dot(d*vec2(uAsp, 1.0), d*vec2(uAsp, 1.0)), ca = 0.0012 + 0.02*uBurst; vec3 c; c.r = texture(tA, vU - d*ca*r2*4.0).r; c.g = texture(tA, vU).g; c.b = texture(tA, vU + d*ca*r2*4.0).b;
  if (uBurst > 0.01){ vec3 s = vec3(0.0); for (int i = 0; i < 10; i++) s += texture(tA, vU - d*uBurst*0.035*float(i)).rgb; c = mix(c, s*0.1, min(uBurst*1.5, 0.9)); }
  c += texture(tB, vU).rgb*0.085; c += uAcc*pow(uBurst, 4.0)*0.45; c *= 1.0 - 0.34*smoothstep(0.15, 1.2, r2);
  c = pow(aces(c*1.18), vec3(1.0/2.2)); float l = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(l), c, 1.10);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(uT)*61.0, vec2(12.9898, 78.233)))*43758.5453); c += (n - 0.5)*0.016; o = vec4(c*uIn, 1.0); }`;
return { FULL, SKY, BACK, STARV, STARF, MESHV, MESHF, SHV, SHF, DUSTV, DUSTF, BEAMV, BEAMF, DOWN, UP, FIN };
})();
