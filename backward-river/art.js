// PROTOTYPE - NOT FOR PRODUCTION
// Question: 물살을 거스른 만큼 시간이 되돌아가고 뗏목만 시간에서 벗어나는 규칙이 여섯 장 내내 새로운 수수께끼가 되는가?
// Date: 2026-12-29
// The painted world: a shader for ground and water under a 2D canvas for figures, weather and light.
'use strict';
const canvas = document.getElementById('game'), ctx = canvas.getContext('2d'), glc = document.getElementById('water');
const PIC = {}; let VW = 1280, VH = 720, DPR = 1, Z = 1, CX = 0, CY = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const FS = `#version 300 es
precision highp float; uniform sampler2D F; uniform vec2 cam, view, cells; uniform float px, lvl, ph, tm, snow, autumn, bloom, two, fog; uniform vec4 icep; uniform float ice; out vec4 o;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return ns(p)*.5+ns(p*2.1+7.)*.3+ns(p*4.3+3.)*.2; }
vec4 fl(vec2 p){ return texture(F,(p/20.+.5)/cells); }
vec2 scale(vec2 p){ p/=vec2(31.,14.); float r0=floor(p.y*2.); vec2 v=vec2(0.);
  for(int j=2;j>=-1;j--){ float r=r0+float(j),odd=mod(r,2.),cx=2.*floor((p.x-odd)*.5+.5)+odd; float d=length(p-vec2(cx,r*.5)); if(d<1.){ float w=.055; v.x=max(smoothstep(w,0.,abs(d-.93)),max(.75*smoothstep(w,0.,abs(d-.67)),.5*smoothstep(w,0.,abs(d-.42)))); v.y=d; break; } } return v; }
float gh(vec2 p){ float h=fl(p).x; return h+(fb(p/46.)-.5)*.13*smoothstep(-.6,-.1,h)*smoothstep(1.9,.8,h); }
vec3 land(vec2 p,float e){
  float n=fb(p/130.),m=fb(p/34.+9.),g=fb(p/9.); vec3 sand=vec3(.86,.77,.58),grass=mix(vec3(.47,.66,.50),vec3(.33,.57,.45),n),az=mix(vec3(.30,.55,.50),vec3(.22,.47,.46),m);
  grass=mix(grass,mix(vec3(.80,.62,.30),vec3(.72,.40,.24),n),autumn*.85); grass=mix(grass,vec3(.74,.72,.55),bloom*smoothstep(.55,.7,m)*.4);
  vec3 c=mix(sand,grass,smoothstep(.12,.42,e+(m-.5)*.25)); c=mix(c,az,smoothstep(.62,.74,n+(e-.9)*.12)*smoothstep(.55,.95,e)*.8);
  float q=n+(e-.9)*.12; c=mix(c,vec3(.83,.66,.28),smoothstep(.016,0.,abs(q-.62))*smoothstep(.6,.9,e)*.85); c*=.93+.13*g; c=mix(c,c*.72,smoothstep(.70,.76,ns(vec2(p.x/3.,p.y/11.)))*smoothstep(.3,.6,e)*.35);
  return mix(c,vec3(.95,.96,.94),snow*smoothstep(.34,.56,m*.5+n*.35+min(e,1.)*.2)*.95); }
void main(){
  vec2 p=cam+vec2(gl_FragCoord.x,view.y-gl_FragCoord.y)*px; vec4 f=fl(p); float h=gh(p),d=lvl-h,aa=max(fwidth(d),.001); vec2 v=f.yz*200.; float sp=length(v); vec3 c;
  if(d>0.){
    float a=fract(ph),b=fract(ph+.5),w=abs(2.*a-1.); vec2 wob=vec2(sin(tm*1.1+p.y/50.),cos(tm*.9+p.x/70.))*1.4; vec2 s1=scale(p-v*(a-.5)+wob),s2=scale(p-v*(b-.5)+wob+vec2(17.,5.)); vec2 s=mix(s1,s2,w);
    float dp=smoothstep(.05,1.,d); vec3 sh=vec3(.60,.71,.64),de=vec3(.29,.47,.53); if(two>.5){ sh=mix(vec3(.88,.79,.52),vec3(.70,.79,.84),f.w); de=mix(vec3(.72,.60,.33),vec3(.30,.44,.62),f.w); }
    c=mix(sh,de,dp); c+=(s.y-.5)*.07; c=mix(c,vec3(.15,.27,.32),s.x*(.30+.28*smoothstep(10.,120.,sp))*smoothstep(.02,.35,d)); c+=vec3(.92,.96,.93)*smoothstep(.55,.95,s.y)*.05;
    c*=.95+.1*fb(p/90.+vec2(3.)); vec3 un=land(p,max(h*.9,.04)+step(.3,h)*.1)*vec3(.74,.88,.88); c=mix(un,c,smoothstep(.0,.42,d+max(0.,-h)*.9));
    float fo=smoothstep(.022,.0,abs(d-.085-.028*sin(tm*.8+p.x/40.+p.y/33.)-.05*(fb(p/22.)-.5))); c=mix(c,vec3(.96,.97,.93),fo*.75*step(.0,1.2-h)); 
    if(ice>0.){ vec2 q=(p-icep.xy)/icep.zw; float k=ice*smoothstep(1.02,.98,length(q)); float cr=smoothstep(.03,.0,abs(fb(p/60.)-.5)); c=mix(c,mix(vec3(.87,.94,.95),vec3(.62,.78,.84),cr*.8),k*(.75+.25*ns(p/18.))); }
  } else {
    c=land(p,-d); float s=lvl-gh(p+vec2(0.,24.)); if(s>0.){ float t=smoothstep(.0,.05,s); vec3 cl=mix(vec3(.60,.44,.29),vec3(.36,.29,.27),smoothstep(.45,.75,ns(vec2(p.x/7.,p.y/40.)))); cl=mix(cl,vec3(.22,.42,.56),smoothstep(.55,.7,fb(p/80.+20.))*.7); c=mix(c,cl,t); }
    float s2=lvl-gh(p+vec2(0.,27.)); c=mix(c,vec3(.80,.62,.25),step(0.,s2)*step(s,0.)*.9);
  }
  c=mix(c,vec3(.17,.14,.19),smoothstep(1.9*aa,.7*aa,abs(d))*.92); c*=.965+.035*sin(p.x*2.2)*sin(p.y*2.2)+.03*(h2(floor(p*.8))-.5); c=mix(c,vec3(.90,.88,.80),fog*(.55+.4*fb(p/240.+tm*.02))); o=vec4(c,1.);
}`;
let gl = null, U = {}, tex = null, fieldNow = null, flat = null;
function glStart() {
  try { gl = glc.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: false }); if (!gl) return; const P = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}'], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
    gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error('link'); gl.useProgram(P); for (const n of ['F', 'cam', 'view', 'cells', 'px', 'lvl', 'ph', 'tm', 'snow', 'autumn', 'bloom', 'two', 'fog', 'icep', 'ice']) U[n] = gl.getUniformLocation(P, n); gl.bindVertexArray(gl.createVertexArray());
  } catch (e) { console.warn('plain water:', e.message); gl = null; }
}
glc.addEventListener('webglcontextlost', e => { e.preventDefault(); gl = null; }); glc.addEventListener('webglcontextrestored', () => { glStart(); fieldNow = null; });
function setField(f) { // height, current and which clock, one texel a cell
  fieldNow = f; flat = null; if (!gl) return; const n = f.w * f.h, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a[i * 4] = f.H[i]; a[i * 4 + 1] = f.X[i] / 200; a[i * 4 + 2] = f.Y[i] / 200; a[i * 4 + 3] = f.G[i]; }
  tex = tex || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, f.w, f.h, 0, gl.RGBA, gl.FLOAT, a); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
}
function chart(f, L, k = 1) { // the river as a small map; also the plain ground when there is no WebGL
  const c = document.createElement('canvas'); c.width = f.w; c.height = f.h; const g = c.getContext('2d'), d = g.createImageData(f.w, f.h); for (let i = 0; i < f.w * f.h; i++) { const q = L - f.H[i], w = q > MIN_DEPTH, s = q > 0; const col = w ? (k > 1 && f.G[i] < .3 && Math.hypot(f.X[i], f.Y[i]) > 5 ? [176, 164, 104] : [74, 122, 142]) : s ? [196, 190, 150] : q > -.3 ? [214, 192, 142] : [112, 158, 122]; d.data.set([...col, 255], i * 4); } g.putImageData(d, 0, 0); return c;
}
function drawGround(o) {
  if (gl) { gl.viewport(0, 0, glc.width, glc.height); gl.uniform2f(U.cam, CX, CY); gl.uniform2f(U.view, glc.width, glc.height); gl.uniform2f(U.cells, fieldNow.w, fieldNow.h); gl.uniform1f(U.px, 1 / (Z * GK)); for (const k of ['lvl', 'ph', 'tm', 'snow', 'autumn', 'bloom', 'two', 'fog', 'ice']) gl.uniform1f(U[k], o[k] || 0); const e = o.icep || [0, 0, 1, 1]; gl.uniform4f(U.icep, ...e); gl.drawArrays(gl.TRIANGLES, 0, 3); return; }
  if (!flat || Math.abs(flat.L - o.lvl) > .04) { flat = { L: o.lvl, c: chart(fieldNow, o.lvl, o.two ? 2 : 1) }; } ctx.drawImage(flat.c, -CELL / 2, -CELL / 2, fieldNow.w * CELL, fieldNow.h * CELL);
}
let GK = 1; // shader pixels a CSS pixel
const CHEAP = new URLSearchParams(location.search).get('render') === 'cheap';
function fit() {
  VW = innerWidth; VH = innerHeight; const phone = Math.min(VW, VH) < 560; DPR = CHEAP ? 1 : Math.min(devicePixelRatio || 1, phone ? 2 : 2); canvas.width = Math.round(VW * DPR); canvas.height = Math.round(VH * DPR); GK = CHEAP ? .75 : Math.min(DPR, phone ? 1.25 : 1.5); glc.width = Math.round(VW * GK); glc.height = Math.round(VH * GK);
  Z = phone ? tune.zoom_phone * (VH > VW ? 1 : .86) : clamp(Math.min(VW / 1280, VH / 720), .72, 1.5);
}
addEventListener('resize', fit);
async function loadArt() { await Promise.all(Object.entries(IMG).map(([k, u]) => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { PIC[k] = i; r(); }; i.src = u; }))); }
const K = .626, NATURE = { peak0: .95, peak1: .95, pine: .8, willow: .85, tree: .78, crag: .8 };
function spr(n, x, y, o = {}) { // a picture from the sheet with its foot on (x, y)
  const a = ATLAS[n]; if (!a) return; const s = (NATURE[n] || K) * (o.s || 1), c = o.c || ctx, cut = o.cut || 0; c.save(); c.translate(x, y); if (o.flip) c.scale(-1, 1); if (o.rot) c.rotate(o.rot); if (o.sx || o.sy) c.scale(o.sx || 1, o.sy || 1); if (o.a != null) c.globalAlpha *= o.a;
  const h = Math.max(0, Math.min(a[4], a[4] - cut / s)); if (h > 0) c.drawImage(PIC['sprites' + a[0]], a[1], a[2], a[3], h, -a[5] * s, -a[6] * s, a[3] * s, h * s); c.restore();
}
function item(k, x, y, h, c = ctx) { if (k === 'bell') return spr('bell0', x, y + h * .4, { c, s: h / 70 }); if (PERSON[k]) return spr(k + '_idle0', x, y + h * .55, { c, s: h / 78 }); const a = ITEMS[k]; if (!a) return; const w = a[2] * h / a[3]; c.drawImage(PIC.items, a[0], a[1], a[2], a[3], x - w / 2, y - h / 2, w, h); }
function face(cv, k) { const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); const a = FACES[k]; if (a) { const s = Math.min(cv.width / a[2], cv.height / a[3]); g.drawImage(PIC.faces, a[0], a[1], a[2], a[3], (cv.width - a[2] * s) / 2, cv.height - a[3] * s, a[2] * s, a[3] * s); return true; } if (k && ATLAS[k + '_talk0']) { spr(k + '_talk0', cv.width / 2, cv.height * 1.28, { c: g, s: cv.height / 78 }); return true; } return false; }
const ellipse = (x, y, rx, ry, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; };
const glow = (x, y, r, c, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); };
function flame(x, y, t, s = 1) { glow(x, y, 150 * s, 'rgba(255,190,90,.7)', .6); for (let i = 0; i < 3; i++) { const w = (13 - i * 3.5) * s, h = (34 - i * 9 + Math.sin(t * 9 + i * 2) * 4) * s; ctx.fillStyle = ['#d8602c', '#f2a03a', '#ffe9a8'][i]; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x - w, y - h * .5, x + Math.sin(t * 7 + i) * 4 * s, y - h); ctx.quadraticCurveTo(x + w, y - h * .5, x + w, y); ctx.quadraticCurveTo(x, y + 7 * s, x - w, y); ctx.fill(); } }
function person(k, x, y, o = {}) { // go: walking, dx dy: which way, n: how far along (so steps run backward too)
  if (k === 'da' && !ATLAS.da_idle0) return; let n = k + '_idle' + ((o.clock || 0) % 1.6 < .8 ? 0 : 1), fl = false; if (o.go) { const v = Math.abs(o.dx) > Math.abs(o.dy) * 1.1 ? 's' : o.dy < 0 ? 'b' : 'f', w = ATLAS[k + '_f_walk0'] ? k : 'dy'; n = `${w}_${v}_walk${Math.floor((o.n || 0) / 13) % 4}`; fl = v === 's' && o.dx < 0; } else if (o.talk) n = k + '_talk' + ((o.clock || 0) % .5 < .25 ? 0 : 1); else if (o.joy || o.wave) n = k + '_joy';
  if (!o.noshade) ellipse(x, y, 19, 7, '#241f2b', .22); spr(n, x, y, { flip: fl, a: o.a });
}
// ---- Scenery scattered once a chapter, wherever nothing hides the water ----
function scatter(ch, f) {
  const o = [], keep = [...ch.props().map(p => [p[1], p[2], 120]), ...ch.spots().map(s => [...s.p, 90]), ...(ch.keep || [])], dry = (x, y) => f.ground(x, y) > .3; const L = ch.id === 4 || ch.id === 6 ? 1.1 : .3;
  const props = ch.props(), hides = (x, y, up, w) => props.some(p => Math.abs(p[1] - x) < w && p[2] < y + 20 && p[2] > y - up);
  const free = (x, y, r, up, w) => { if (hides(x, y, up + 40, w + 90)) return false; for (const [a, b, q] of keep) if (Math.hypot(x - a, (y - b) * 1.4) < q + r) return false; for (let v = -10; v <= up; v += 26) for (const u of [-w, 0, w]) if (!dry(x + u, y - v)) return false; return true; };
  for (let gy = -1; gy < ch.map.h / 150 + 2; gy++) for (let gx = -1; gx < ch.map.w / 175 + 1; gx++) { const n = gx * 57 + gy * 131 + ch.id * 977, x = gx * 175 + hash(n, 1) * 150, y = gy * 150 + hash(n, 2) * 130; if (hash(n, 3) < .5 && gy % 2 === 0 && free(x, y, 170, 350, 190)) { o.push([hash(n, 4) < .6 ? 'peak0' : 'peak1', x, y, .8 + hash(n, 5) * .45]); keep.push([x, y, 170]); } }
  for (let gy = 0; gy < ch.map.h / 74 + 3; gy++) for (let gx = 0; gx < ch.map.w / 88; gx++) { const n = gx * 7919 + gy * 104729 + ch.id * 31, x = gx * 88 + hash(n, 1) * 80, y = gy * 74 + hash(n, 2) * 66, q = hash(n, 3); if (q < .52) continue; const big = q > .66, k = big ? ['pine', 'tree', 'willow', 'pine'][hash(n, 4) * 4 | 0] : 'crag'; if (k === 'willow' && f.ground(x, y) > .9) continue; if (free(x, y, big ? 34 : 24, big ? 130 : 46, big ? 48 : 30)) { o.push([k, x, y, .62 + hash(n, 5) * .42, hash(n, 6) < .5]); keep.push([x, y, big ? 46 : 30]); } }
  return o;
}
