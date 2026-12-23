{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
let flat = false;
const isFlat = () => calm.matches || innerHeight < 560;

/* ---------- Motor tipográfico ----------
   Cada linha preenche exatamente a largura dada. Cada letra tem um t (0 = condensada e leve,
   1 = expandida e preta); a soma das larguras é resolvida por bisseção. */
const G = window.GLYPHS, SPACE = 240;
for (const c in G) {                // folgas laterais, para a linha encostar nas margens
  const g = G[c]; g.l = g.p.map(p => Math.min(...p.filter((_, i) => i % 2 === 0))); g.r = g.p.map((p, k) => g.a[k] - Math.max(...p.filter((_, i) => i % 2 === 0)));
}
const bold = t => clamp(.42 + t * 1.15);
function mix(t, b) {            // pesos dos 6 mestres
  const u = clamp(t) * 2, i = u < 1 ? 0 : 1, f = u - i;
  return [i, (1 - f) * (1 - b), f * (1 - b), (1 - f) * b, f * b];
}
function pick(a, t) { const [i, p, q, r, s] = mix(t, bold(t)); return a[i] * p + a[i + 1] * q + a[i + 3] * r + a[i + 4] * s; }
const advance = (c, t) => c === ' ' ? SPACE : pick(G[c].a, t);
function setLine(str, W, H, focus, amp) {
  const cs = [...str], goal = W / H * 1000;
  let lo = -amp - .01, hi = 1;
  const at = (i, b) => clamp(b + amp * focus[i]), z = cs.length - 1;
  const sum = b => cs.reduce((n, c, i) => n + advance(c, at(i, b)), 0) - pick(G[cs[0]].l, at(0, b)) - pick(G[cs[z]].r, at(z, b));
  for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (sum(m) < goal) lo = m; else hi = m; }
  const base = (lo + hi) / 2, fix = goal / sum(base);
  let x = -pick(G[cs[0]].l, at(0, base)) * fix * H / 1000;
  return cs.map((c, i) => { const t = clamp(base + amp * focus[i]), w = advance(c, t) * fix * H / 1000, o = { c, t, x, w, sx: fix * H / 1000, sy: H / 1000 }; x += w; return o; });
}
const minWidth = str => [...str].reduce((n, c) => n + advance(c, .06), 0) / 1000;
function trace(l, X, Y, put) {      // Y = linha de base
  if (l.c === ' ') return;
  const g = G[l.c], [i, p, q, r, s] = mix(l.t, bold(l.t)), P = g.p, A = P[i], B = P[i + 1], C = P[i + 3], D = P[i + 4];
  let n = 0;
  const nx = () => { const v = A[n] * p + B[n] * q + C[n] * r + D[n] * s; n++; return X + l.x + v * l.sx; };
  const ny = () => { const v = A[n] * p + B[n] * q + C[n] * r + D[n] * s; n++; return Y - v * l.sy; };
  for (const o of g.o) o === 'Z' ? put('Z') : o === 'Q' ? put('Q', nx(), ny(), nx(), ny()) : put(o, nx(), ny());
}
const bell = (n, u, s = .17) => Array.from({ length: n }, (_, i) => Math.exp(-((((i + .5) / n - u) / s) ** 2)));

/* ---------- Linhas cinéticas em SVG ---------- */
const lines = $$('.k').map(el => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('aria-hidden', 'true'); svg.append(path); el.append(svg);
  const L = { el, svg, path, str: el.dataset.k, vh: +el.dataset.vh, fix: 'fix' in el.dataset, pin: 'pin' in el.dataset, u: .5, tu: .5, a: .25, ta: .25, hover: false, W: 0, H: 0, dirty: true, shown: false };
  if (!L.fix) {
    const area = el.closest('.wall a') || el;
    area.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches) return; const r = el.getBoundingClientRect(); L.hover = true; L.tu = (e.clientX - r.left) / r.width; L.ta = .85; });
    area.addEventListener('pointerleave', () => { L.hover = false; aim(); });
  }
  return L;
});
function sizeLine(L) {
  const W = L.el.clientWidth; if (!W) return;
  const cap = L.fix ? $('.prova').clientWidth / minWidth('41 s') / 2.4 : W / minWidth(L.str) / 1.25;
  L.W = W; L.H = Math.min(L.vh * innerHeight, cap, W * .42 * (L.fix ? 9 : 1)); L.svg.setAttribute('height', L.H.toFixed(1)); L.dirty = true;
}
function drawLine(L) {
  const n = [...L.str].length, amp = L.fix ? 0 : L.a;
  let d = '';
  for (const l of setLine(L.str, L.W, L.H, bell(n, L.u), amp)) trace(l, 0, L.H, (o, ...v) => { d += o + v.map(k => k.toFixed(1)).join(' '); });
  L.path.setAttribute('d', d); L.dirty = false;
}
const seen = new IntersectionObserver(es => es.forEach(e => { const L = lines.find(l => l.el === e.target); L.shown = e.isIntersecting; }), { rootMargin: '20%' });
lines.forEach(L => seen.observe(L.el));
function aim() {                    // sem mouse, a rolagem passa a luz pela linha
  for (const L of lines) {
    if (L.hover || L.fix) continue;
    if (calm.matches) { L.tu = L.u = .5; L.ta = L.a = 0; continue; }
    if (L.pin && !flat) continue;
    const r = L.el.getBoundingClientRect(); L.tu = clamp((r.top + r.height / 2) / innerHeight, -.1, 1.1); L.ta = .5;
  }
}

/* ---------- Persiana ---------- */
function blind(el, p, n = 9) {
  const art = el.tagName === 'ARTICLE';
  if (p >= 1) { el.style.clipPath = 'none'; el.style.visibility = 'visible'; return; }
  if (p <= 0) { el.style.visibility = art ? 'visible' : 'hidden'; el.style.clipPath = 'inset(0 0 100%)'; return; }
  const h = 100 / n, pts = [];
  for (let i = 0; i < n; i++) { const o = step(0, 1, p * 1.7 - .7 * i / (n - 1)), y = i * h, b = Math.min(100, y + h * o + (o >= 1 ? .1 : 0)); pts.push(`0 ${y}%,100% ${y}%,100% ${b}%,0 ${b}%`); }
  el.style.visibility = 'visible'; el.style.clipPath = `polygon(${pts.join(',')})`;
}

/* ---------- Luz da janela (WebGL) ---------- */
const FRAG = `precision highp float;
uniform vec2 R,C,A,W;uniform float T,On,S,Op,Ft,Rot;uniform sampler2D X;
const vec3 V=vec3(.6235,.549,1.),N=vec3(.043,.035,.063),I=vec3(.07,.047,.122),B=vec3(.957,.937,1.);
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
mat2 r(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float leaf(vec2 p,vec2 b,float a,float L,float w,float s){p=r(a)*(p-b);p.x-=L;float k=p.x/L;return smoothstep(s,-s,abs(p.y)-w*(1.-k*k)*(1.+.25*k))*step(abs(k),1.);}
float sprig(vec2 q,vec2 a,vec2 b,float sz,float s,float ph,float o){float m=0.;vec2 d=b-a;float g=atan(d.y,d.x);vec2 nn=normalize(vec2(-d.y,d.x));
 for(int i=0;i<13;i++){float t=float(i)/12.;float sw=W.x*(.4+t)*sin(T*1.3+t*3.+ph)+W.y*t;vec2 c=a+d*t+nn*(sin(t*3.1)*.09+sw*.12);float sd=mod(float(i),2.)*2.-1.;
  m=max(m,leaf(q,c,g+sd*(.95-.35*t)+sw*1.4,sz*(1.-.35*t),sz*(.42-.1*t),s));}
 vec2 e=q-a;float t=clamp(dot(e,d)/dot(d,d),0.,1.);float sw=W.x*(.4+t)*sin(T*1.3+t*3.+ph)+W.y*t;float l=length(e-d*t-nn*(sin(t*3.1)*.09+sw*.12));m=max(m,smoothstep(.007+s,.004-s*.3,l)*step(t,.99));return m*o;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float U=A.x/1.5;
 vec2 q=r(Rot)*(p-C)/U/S;q.x+=q.y*.42;q+=vec2(-.75,.28);           // pivô: centro de um vidro
 float sf=mix(.05,.012,smoothstep(-1.6,1.6,q.x));
 vec2 D=abs(q)-vec2(1.5,A.y/U);float bx=max(D.x,D.y);
 float L=smoothstep(sf*1.6,-sf*1.6,bx);
 float mu=min(min(abs(q.x),abs(abs(q.x)-1.5)),abs(q.y));
 mu=min(abs(q.x),abs(q.y));L*=smoothstep(.012,.03+sf*1.5,mu);
 float sl=fract(q.y*7.);L*=mix(smoothstep(On*1.15,On*1.15-.14,sl),1.,smoothstep(.85,1.,On));
 float lf=max(sprig(q,vec2(1.55,-1.),vec2(-.75,.5),.27,.008,0.,.88),sprig(q,vec2(1.9,.05),vec2(.2,.95),.2,.03,2.,.62));
 lf=max(lf,sprig(q,vec2(.5,-1.2),vec2(-1.15,-.62),.15,.045,4.,.5));
 L*=1.-lf*(1.-smoothstep(.5,.85,Op));
 L*=mix(smoothstep(Ft,Ft-90.,p.y),1.,smoothstep(.12,.4,Op));
 L=mix(L,1.,smoothstep(.55,.8,Op));
 vec2 uv=vec2(p.x,p.y)/R;float tx=texture2D(X,uv).a;
 vec2 so=vec2(.02,-.034)*A.x/R*.8;float sh=0.;for(int i=0;i<5;i++)sh+=texture2D(X,uv+so*(.55+.16*float(i))).a*.2;
 float k=1.-smoothstep(.1,.5,Op);
 float lit=L*(1.-.5*sh*k);
 vec3 c=mix(N+V*.17*exp(-max(bx,0.)*2.6)*k*On,V*mix(1.,.93+.1*smoothstep(-1.,1.,q.x-q.y),k),lit);
 vec3 tc=mix(B,I,smoothstep(.38,.56,L));
 c=mix(c,tc,tx);c+=(h(p+fract(T))-.5)*.035*k;
 gl_FragColor=vec4(c,1.);}`;

class Luz {
  constructor(stage, rows, o) {
    this.stage = stage; this.cv = $('.luz', stage); this.foot = $('.foot', stage); this.rows = rows; this.o = o;
    this.open = o.open; this.on = calm.matches ? 1 : o.on; this.u = .5; this.v = .5; this.tu = .5; this.tv = .5; this.wind = 1; this.gust = 0; this.amp = .15; this.vis = true; this.dirty = true;
    this.tex = document.createElement('canvas'); this.g = this.tex.getContext('2d');
    const gl = this.gl = this.cv.getContext('webgl', { antialias: false, alpha: false });
    if (gl) this.init(gl); else { this.tex.className = 'luz'; this.cv.replaceWith(this.tex); }
    this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    this.cv.addEventListener('webglcontextrestored', () => { this.lost = false; this.init(gl); this.dirty = true; });
    stage.addEventListener('pointermove', e => { if (calm.matches) return; const x = e.clientX / innerWidth, y = e.clientY / innerHeight; if (e.pointerType === 'mouse') { this.gust += (x - this.tu) * .9; this.tu = x; this.tv = y; this.near = true; } this.wind = Math.min(1, this.wind + .05); });
    stage.addEventListener('pointerleave', () => { this.near = false; });
    new IntersectionObserver(e => { this.vis = e[0].isIntersecting; }).observe(stage);
    this.size();
  }
  init(gl) {
    const pr = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, FRAG]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(sh)); gl.attachShader(pr, sh); }
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.un = {}; for (const k of ['R', 'C', 'A', 'W', 'T', 'On', 'S', 'Op', 'Ft', 'Rot']) this.un[k] = gl.getUniformLocation(pr, k);
  }
  size() {
    this.w = this.stage.clientWidth; this.h = this.stage.clientHeight; this.d = Math.min(devicePixelRatio || 1, this.w < 760 ? 2 : 1.5);
    for (const c of [this.cv, this.tex]) { c.width = Math.round(this.w * this.d); c.height = Math.round(this.h * this.d); }
    this.gl?.viewport(0, 0, this.cv.width, this.cv.height); this.dirty = true;
  }
  text() {
    const { g, w, h, d, rows } = this, pad = clamp(w * .032, 16, 56), W = w - pad * 2, top = 74, gap = clamp(w * .014, 8, 22);
    const free = this.foot.offsetTop - 26 - top, op = this.open, z = step(.12, 1, op), hs = rows.map(r => W / minWidth(r) / 1.35);
    let left = free - gap * (rows.length - 1), n = rows.length; const Hs = [];
    hs.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).forEach(([v, i]) => { Hs[i] = Math.min(v, left / n); left -= Hs[i]; n--; });
    const tot = Hs.reduce((a, b) => a + b, 0) + gap * (rows.length - 1); let y = top + (free - tot) * (w < 760 ? .5 : 1);
    const set = rows.map((r, j) => {
      const len = [...r].length, o = r.lastIndexOf('O'), hit = j === this.o.row;
      let u = lerp(this.u, hit ? (o + .5) / len : 1 - this.u, step(0, .3, op)); if (j !== this.o.row) u = lerp(u, 1 - u, .35);
      const L = setLine(r, W, Hs[j], bell(len, u, .2), this.amp + (hit ? .7 * step(0, .4, op) : 0)), row = { L, y: y + Hs[j], H: Hs[j], O: L[r.indexOf('O')] }; y += Hs[j] + gap; return row;
    });
    const t = set[this.o.row], O = t.O, ox = pad + O.x + O.w / 2, oy = t.y - t.H / 2;
    const max = 1.15 * Math.max(w / (O.w * .34), h / (t.H * .5)), s = Math.exp(Math.log(max) * z), k = step(.05, .55, op), cx = lerp(ox, w / 2, k), cy = lerp(oy, h / 2, k);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.tex.width, this.tex.height);
    if (op >= .999) return;
    g.setTransform(d * s, 0, 0, d * s, d * (cx - ox * s), d * (cy - oy * s)); g.fillStyle = this.gl ? '#000' : '#f4efff'; g.beginPath();
    const put = (o, a, b, c, e) => o === 'M' ? g.moveTo(a, b) : o === 'L' ? g.lineTo(a, b) : o === 'Q' ? g.quadraticCurveTo(a, b, c, e) : g.closePath();
    for (const r of set) for (const l of r.L) trace(l, pad, r.y, put);
    g.fill();
  }
  frame(t, dt) {
    if (!this.vis || this.lost) return;
    const auto = this.near ? 0 : 1, m = 1 - Math.exp(-dt * 5);
    const tu = auto ? this.o.rest : this.tu, tv = auto ? .5 : this.tv;
    const busy = this.dirty || Math.abs(tu - this.u) + Math.abs(tv - this.v) > .0008 || this.wind > .012 || Math.abs(this.gust) > .002 || this.on < 1;
    if (!busy) return; this.dirty = false;
    this.u += (tu - this.u) * m; this.v += (tv - this.v) * m; this.amp += ((this.near ? .8 : .45) - this.amp) * m;
    this.wind *= Math.exp(-dt * .55); this.gust *= Math.exp(-dt * 2.2);
    if (calm.matches) { this.u = this.o.rest; this.amp = .45; this.wind = this.gust = 0; this.on = 1; }
    if (this.on < 1) this.on = Math.min(1, this.on + dt / 1.5);
    this.text();
    const { gl, un, d, w, h, open } = this; if (!gl) return;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.tex);
    const tall = w / h < .9, ax = tall ? h * .52 : Math.max(w * .5, h * .72), k = step(0, .55, open);
    const c0 = tall ? [w * .72, h * .43] : [w * .73, h * .36];
    gl.uniform2f(un.R, w * d, h * d); gl.uniform1f(un.T, t); gl.uniform1f(un.On, 1 - (1 - this.on) ** 3); gl.uniform1f(un.S, Math.exp(k * 2.6)); gl.uniform1f(un.Op, open);
    gl.uniform2f(un.C, d * lerp(c0[0] + (this.u - .5) * w * .13, w / 2, k), d * lerp(c0[1] + (this.v - .5) * h * .12, h / 2, k));
    gl.uniform2f(un.A, d * ax, d * ax * (tall ? .5 : .56)); gl.uniform2f(un.W, this.wind * .22, clamp(this.gust, -.35, .35));
    gl.uniform1f(un.Ft, d * (this.foot.offsetTop + 30)); gl.uniform1f(un.Rot, -(tall ? .5 : .42) + (this.u - .5) * .1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
const hero = new Luz($('.hero .stage'), ['MARCELO', 'LUAN'], { row: 0, open: 0, on: 0, rest: .3 });
const fim = new Luz($('.fim .stage'), ['VAMOS', 'CONSTRUIR'], { row: 0, open: calm.matches ? 0 : 1, on: 1, rest: .6 });

/* ---------- Maestro ---------- */
const lab = $('.lab'), palco = $('#palco'), pc = palco.getContext('2d'), M = { x: .6, y: .4, X: .6, Y: .4, mode: 'rastro', run: true, vis: false, p: 1, trail: [], rings: [], t: 0, last: 0, dirty: true };
new IntersectionObserver(e => { M.vis = e[0].isIntersecting; M.dirty = true; }).observe(palco);
const point = e => { const r = palco.getBoundingClientRect(); M.X = clamp((e.clientX - r.left) / r.width); M.Y = clamp((e.clientY - r.top) / r.height); M.dirty = true; };
palco.addEventListener('pointermove', point);
palco.addEventListener('pointerdown', e => { point(e); M.rings.push({ x: M.X, y: M.Y, t: M.t }); });
palco.addEventListener('keydown', e => { const k = { ArrowLeft: [-.07, 0], ArrowRight: [.07, 0], ArrowUp: [0, -.09], ArrowDown: [0, .09] }[e.key]; if (!k) return; e.preventDefault(); M.X = clamp(M.X + k[0]); M.Y = clamp(M.Y + k[1]); M.dirty = true; });
$$('[data-mode]').forEach(b => b.onclick = () => { M.mode = b.dataset.mode; M.dirty = true; $$('[data-mode]').forEach(k => k.setAttribute('aria-pressed', k === b)); });
$('#pausa').onclick = e => { M.run = !M.run; e.currentTarget.setAttribute('aria-pressed', !M.run); e.currentTarget.textContent = M.run ? 'Pausar' : 'Retomar'; };
function maestro(dt) {
  if (!M.vis) return;
  const run = M.run && !calm.matches; if (!run && !M.dirty) return; M.dirty = false;
  if (run) M.t += dt; const m = run ? 1 - Math.exp(-dt * 7) : 1; M.x += (M.X - M.x) * m; M.y += (M.Y - M.y) * m;
  const d = Math.min(devicePixelRatio || 1, 2), w = palco.clientWidth, h = palco.clientHeight, cw = Math.round(w * d), ch = Math.round(h * d);
  if (palco.width !== cw || palco.height !== ch) { palco.width = cw; palco.height = ch; }
  pc.setTransform(d, 0, 0, d, 0, 0); pc.clearRect(0, 0, w, h);
  M.trail.unshift(M.x); M.trail.length = Math.min(M.trail.length, 90);
  const t = M.t, n = w < 760 ? 9 : 6, word = 'MAESTRO', pad = clamp(w * .032, 16, 56), top = 72, gap = w < 760 ? 7 : 12, H = h - top - 6 - gap * (n - 1);
  if (M.mode === 'pulso' && run && t - M.last > 1.7) { M.last = t; M.rings.push({ x: M.x, y: M.y, t }); }
  M.rings = M.rings.filter(r => t - r.t < 2.4);
  const g = [], F = []; let hot = 0;
  for (let j = 0; j < n; j++) {
    const yj = (j + .5) / n; let u, a = 1, f, e;
    if (M.mode === 'ondas') { u = .5 + .46 * Math.sin(t * 1.5 + j * (.35 + M.y * .8)); a = .5 + M.x * .7; e = .35 + 1.5 * (.5 + .5 * Math.sin(t * 1.1 - j * .9 + M.x * 5)); f = bell(7, u, .17); }
    else if (M.mode === 'pulso') { f = bell(7, .5, .01).map((_, i) => M.rings.reduce((s, r) => { const q = Math.hypot((i + .5) / 7 - r.x, (yj - r.y) * .7), k = (t - r.t) * .62; return s + Math.exp(-(((q - k) / .11) ** 2)) * (1 - (t - r.t) / 2.4); }, 0)); e = .55 + 1.7 * M.rings.reduce((s, r) => s + Math.exp(-(((Math.abs(yj - r.y) - (t - r.t) * .6) / .16) ** 2)) * (1 - (t - r.t) / 2.4), 0); }
    else { const k = Math.min(M.trail.length - 1, Math.round(Math.abs(yj - M.y) * n * 7)); u = M.trail[k]; e = .42 + 2.3 * Math.exp(-(((yj - M.y) / .2) ** 2)); f = bell(7, u, .16); }
    g.push(e); F.push([f, a]); if (e > g[hot]) hot = j;
  }
  const S = g.reduce((a, b) => a + b, 0); let y = top;
  for (let j = 0; j < n; j++) {
    const full = H * g[j] / S, o = step(0, 1, M.p * 1.8 - .8 * j / n), rh = Math.max(1.5, full * o), W = w - pad * 2;
    pc.fillStyle = j === hot ? '#f4efff' : '#9f8cff'; pc.beginPath();
    for (const l of setLine(word, W, full, F[j][0], F[j][1])) { l.sy *= rh / full; trace(l, pad, y + rh, (o, a, b, c, e) => o === 'M' ? pc.moveTo(a, b) : o === 'L' ? pc.lineTo(a, b) : o === 'Q' ? pc.quadraticCurveTo(a, b, c, e) : pc.closePath()); }
    pc.fill(); y += full + gap;
  }
}

/* ---------- Rolagem ---------- */
const deck = $('.deck'), arts = $$('article'), dl = arts.map(a => lines.find(l => a.contains(l.el))), curtain = $('.curtain'), fimT = $('.fim'), navs = $$('.bar nav a');
const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
let lastY = scrollY;
function scrolled() {
  const dy = scrollY - lastY; lastY = scrollY;
  for (const L of [hero, fim]) if (L.vis && !calm.matches) { L.gust = clamp(L.gust + dy * .0004, -.3, .3); L.wind = Math.min(1, L.wind + Math.abs(dy) * .002); L.dirty = true; }
  if (!flat) {
    const p = prog($('.hero')); hero.open = clamp(p / .94);
    hero.foot.style.opacity = 1 - step(.03, .14, hero.open); hero.foot.inert = hero.open > .14;
    const q = prog(deck) * 4.6, at = [q / 1 - 0, (q - .9) / .8, (q - 2.7) / .8];   // unidades de tela
    let cur = 0;   // os três continuam no Tab e no leitor de tela
    arts.forEach((a, i) => {
      const o = i ? clamp(at[i]) : 1; if (i) blind(a, o); if (o > .5) cur = i;
      const im = $('img', a), z = i ? 1.14 - .14 * step(0, 1, o) : 1; if (im) im.style.transform = `scale(${z})`;
      const L = dl[i]; if (!L.hover) { const from = [-.6, .9, 2.7][i]; L.tu = clamp((q - from) / 1.8, -.05, 1.05); L.ta = .85 - .25 * step(0, 1, o); }
    });
    arts.forEach((a, i) => { a.style.pointerEvents = i === cur ? '' : 'none'; });
    const r = lab.getBoundingClientRect(), v = innerHeight; M.p = clamp((v * .75 - r.top) / (v * 1.15)); M.dirty = true;
    blind(curtain, clamp((-r.top - (r.height - v * 1.75)) / (v * .72)));
    $('.ctl').inert = M.p < .5;
    const f = fimT.getBoundingClientRect(), fp = clamp(-f.top / (f.height - v)); blind(fim.cv, clamp(fp / .26));
    fim.open = 1 - clamp((fp - .28) / .64);
    fim.foot.style.opacity = 1 - step(.03, .16, fim.open); fim.foot.inert = fim.open > .16;
  }
  aim();
  let on = null; for (const a of navs) if ($(a.hash).getBoundingClientRect().top < innerHeight * .4) on = a;
  navs.forEach(a => { a.classList.toggle('on', a === on); a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
function layout() {
  flat = isFlat(); root.classList.toggle('flat', flat);
  if (flat) { hero.open = fim.open = 0; M.p = 1; for (const e of [...arts, curtain, fim.cv, hero.foot, fim.foot, $('.ctl')]) { e.style.clipPath = e.style.visibility = e.style.opacity = ''; e.style.pointerEvents = ''; e.inert = false; } $$('article img').forEach(i => i.style.transform = ''); }
  hero.size(); fim.size(); lines.forEach(sizeLine); M.dirty = true; scrolled();
}
/* Tab: leva a rolagem até o projeto focado */
arts.forEach((a, i) => a.addEventListener('focusin', e => {
  if (flat || !e.target.matches(':focus-visible')) return;
  const r = deck.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * [.02, .42, .84][i], behavior: 'instant' });
}));
let lw = 0, lh = 0;
new ResizeObserver(() => { const s = hero.stage; if (s.clientWidth !== lw || s.clientHeight !== lh) { lw = s.clientWidth; lh = s.clientHeight; layout(); } }).observe(hero.stage);
calm.addEventListener('change', layout);
addEventListener('scroll', scrolled, { passive: true });

/* ---------- Projetos menores: a prévia segue o cursor ---------- */
$$('.wall a').forEach(a => { const im = $('img', a); let x = 0, y = 0; a.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = im.offsetWidth, c = im.offsetHeight; x = clamp(e.clientX + 28, 8, innerWidth - b - 8); y = clamp(e.clientY - c - 24, 8, innerHeight - c - 8); if (getComputedStyle(im).position === 'fixed') im.style.transform = `translate(${x}px,${y}px)`; }); });

/* ---------- Tecnologias ---------- */
const core = ['Angular 14+', 'TypeScript', '.NET', 'C#'];
$('.tec dl').innerHTML = [
  ['Frontend', 'Interfaces de produto e aplicações web.', 'Angular 14+|TypeScript|React|JavaScript|HTML e CSS|Tailwind CSS|Bootstrap'],
  ['Backend e tempo real', 'APIs, eventos em tempo real e processamento assíncrono.', '.NET|C#|SignalR|Node.js|Python|Fastify|Express|APIs REST|RabbitMQ|BullMQ'],
  ['Dados', 'Consultas, persistência e regras de negócio.', 'SQL Server|PostgreSQL|MongoDB|Redis|Prisma'],
  ['Qualidade e entrega', 'Do teste automatizado à entrega.', 'Vitest|Testes de integração|GitHub Actions|Docker|Azure DevOps|Git e GitFlow'],
  ['Práticas', 'Organização de código e do trabalho em equipe.', 'Clean Code|SOLID|Scrum|Kanban'],
].map(([a, b, c]) => `<div><dt>${a}<span>${b}</span></dt><dd>${c.split('|').map(s => `<span${core.includes(s) ? ' class="on"' : ''}>${s}</span>`).join('')}</dd></div>`).join('');

/* ---------- Copiar ---------- */
$$('.canais li button').forEach(b => b.onclick = async () => {
  const v = $('a', b.parentNode).textContent;
  try { await navigator.clipboard.writeText(v); b.textContent = 'Copiado'; $('#aviso').textContent = v + ' copiado.'; setTimeout(() => { b.textContent = 'Copiar'; }, 1800); }
  catch { $('#aviso').textContent = 'Não consegui copiar. O contato está na lista.'; b.textContent = 'Selecione'; getSelection().selectAllChildren($('a', b.parentNode)); }
});

/* ---------- Um único relógio ---------- */
let prev = 0;
function tick(now) {
  const dt = Math.min(.05, (now - prev) / 1000); prev = now;
  if (!document.hidden) {
    hero.frame(now / 1000, dt); fim.frame(now / 1000, dt); maestro(dt);
    const m = 1 - Math.exp(-dt * 9);
    for (const L of lines) {
      if (!L.shown || !L.W) continue;
      const a = L.tu - L.u, b = L.ta - L.a; if (!L.dirty && Math.abs(a) + Math.abs(b) < .0015) continue;
      L.u += a * m; L.a += b * m; drawLine(L);
    }
  }
  requestAnimationFrame(tick);
}
layout(); lines.forEach(L => { if (L.W) drawLine(L); });
requestAnimationFrame(tick);
}
