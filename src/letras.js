import './glifos.js';

export const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
export const step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const calm = matchMedia('(prefers-reduced-motion: reduce)');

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
export function setLine(str, W, H, focus, amp) {
  const cs = [...str], goal = W / H * 1000;
  let lo = -amp - .01, hi = 1;
  const at = (i, b) => clamp(b + amp * focus[i]), z = cs.length - 1;
  const sum = b => cs.reduce((n, c, i) => n + advance(c, at(i, b)), 0) - pick(G[cs[0]].l, at(0, b)) - pick(G[cs[z]].r, at(z, b));
  for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (sum(m) < goal) lo = m; else hi = m; }
  const base = (lo + hi) / 2, fix = goal / sum(base);
  let x = -pick(G[cs[0]].l, at(0, base)) * fix * H / 1000;
  return cs.map((c, i) => { const t = clamp(base + amp * focus[i]), w = advance(c, t) * fix * H / 1000, o = { c, t, x, w, sx: fix * H / 1000, sy: H / 1000 }; x += w; return o; });
}
export const minWidth = str => [...str].reduce((n, c) => n + advance(c, .06), 0) / 1000;
export function trace(l, X, Y, put) {      // Y = linha de base
  if (l.c === ' ') return;
  const g = G[l.c], [i, p, q, r, s] = mix(l.t, bold(l.t)), P = g.p, A = P[i], B = P[i + 1], C = P[i + 3], D = P[i + 4];
  let n = 0;
  const nx = () => { const v = A[n] * p + B[n] * q + C[n] * r + D[n] * s; n++; return X + l.x + v * l.sx; };
  const ny = () => { const v = A[n] * p + B[n] * q + C[n] * r + D[n] * s; n++; return Y - v * l.sy; };
  for (const o of g.o) o === 'Z' ? put('Z') : o === 'Q' ? put('Q', nx(), ny(), nx(), ny()) : put(o, nx(), ny());
}
export const bell = (n, u, s = .17) => Array.from({ length: n }, (_, i) => Math.exp(-((((i + .5) / n - u) / s) ** 2)));

/* ---------- Linhas cinéticas em SVG ---------- */
export const lines = $$('.k').map(el => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), path = document.createElementNS(svg.namespaceURI, 'path');
  svg.setAttribute('aria-hidden', 'true'); svg.append(path); el.append(svg);
  const L = { el, svg, path, str: el.dataset.k, vh: +el.dataset.vh, pin: 'pin' in el.dataset, u: .5, tu: .5, a: 0, ta: 0, W: 0, H: 0, dirty: true, shown: false };
  return L;
});
export function sizeLine(L) {
  const W = L.el.clientWidth; if (!W) return;
  const cap = W / minWidth(L.str) / 1.25;
  L.W = W; L.H = Math.min(L.vh * innerHeight, cap, W * .42); L.svg.setAttribute('height', L.H.toFixed(1)); L.dirty = true;
}
export function drawLine(L) {
  const n = [...L.str].length, amp = L.a;
  let d = '';
  for (const l of setLine(L.str, L.W, L.H, bell(n, L.u), amp)) trace(l, 0, L.H, (o, ...v) => { d += o + v.map(k => k.toFixed(1)).join(' '); });
  L.path.setAttribute('d', d); L.dirty = false;
}
const seen = new IntersectionObserver(es => es.forEach(e => { const L = lines.find(l => l.el === e.target); L.shown = e.isIntersecting; }), { rootMargin: '20%' });
lines.forEach(L => seen.observe(L.el));
