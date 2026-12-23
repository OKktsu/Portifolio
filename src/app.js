import './glifos.js';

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
  const L = { el, svg, path, str: el.dataset.k, vh: +el.dataset.vh, pin: 'pin' in el.dataset, u: .5, tu: .5, a: 0, ta: 0, W: 0, H: 0, dirty: true, shown: false };
  return L;
});
function sizeLine(L) {
  const W = L.el.clientWidth; if (!W) return;
  const cap = W / minWidth(L.str) / 1.25;
  L.W = W; L.H = Math.min(L.vh * innerHeight, cap, W * .42); L.svg.setAttribute('height', L.H.toFixed(1)); L.dirty = true;
}
function drawLine(L) {
  const n = [...L.str].length, amp = L.a;
  let d = '';
  for (const l of setLine(L.str, L.W, L.H, bell(n, L.u), amp)) trace(l, 0, L.H, (o, ...v) => { d += o + v.map(k => k.toFixed(1)).join(' '); });
  L.path.setAttribute('d', d); L.dirty = false;
}
const seen = new IntersectionObserver(es => es.forEach(e => { const L = lines.find(l => l.el === e.target); L.shown = e.isIntersecting; }), { rootMargin: '20%' });
lines.forEach(L => seen.observe(L.el));
/* As letras só se mexem na chegada: a onda passa e a linha assenta, igual e parada, antes da zona de leitura. */
function arrive(L, a) { L.tu = a; L.ta = .8 * (1 - step(.35, 1, a)); }
function aim() {
  for (const L of lines) {
    if (calm.matches) { L.tu = L.u = .5; L.ta = L.a = 0; continue; }
    if (L.pin && !flat) continue;
    const r = L.el.getBoundingClientRect(); arrive(L, clamp((innerHeight - r.top - r.height / 2) / (innerHeight * .4)));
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

/* ---------- A luz do O (canvas 2D) ----------
   O nome tem uma cor só. A única luz é o miolo do O: acende primeiro, revela as letras ao redor
   e é a porta que a rolagem atravessa até os projetos. */
const cor = (a, b, k) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k)))})`;
const NOITE = [11, 9, 16], OSSO = [244, 239, 255], VIOLETA = [159, 140, 255], APAGADA = [30, 24, 48];

class Luz {
  constructor(stage, rows, o) {
    this.stage = stage; this.cv = $('.luz', stage); this.g = this.cv.getContext('2d', { alpha: false }); this.foot = $('.foot', stage); this.rows = rows; this.o = o;
    this.open = o.open; this.on = calm.matches ? 1 : o.on; this.amp = calm.matches ? 0 : .9; this.vis = true; this.dirty = true;
    this.x = this.y = this.tx = this.ty = 0;   // quanto o brilho do fundo se inclina para o mouse
    stage.addEventListener('pointermove', e => { if (calm.matches || e.pointerType !== 'mouse') return; this.tx = e.clientX / innerWidth - .5; this.ty = e.clientY / innerHeight - .5; });
    stage.addEventListener('pointerleave', () => { this.tx = this.ty = 0; });
    new IntersectionObserver(e => { this.vis = e[0].isIntersecting; }).observe(stage);
    this.size();
  }
  size() {
    this.w = this.stage.clientWidth; this.h = this.stage.clientHeight; this.d = Math.min(devicePixelRatio || 1, 2);
    this.cv.width = Math.round(this.w * this.d); this.cv.height = Math.round(this.h * this.d); this.dirty = true;
  }
  draw() {
    const { g, w, h, d, rows } = this, pad = clamp(w * .032, 16, 56), W = w - pad * 2, top = 74, gap = clamp(w * .014, 8, 22);
    const free = this.foot.offsetTop - 26 - top, op = this.open, z = step(.12, 1, op), hs = rows.map(r => W / minWidth(r) / 1.35);
    let left = free - gap * (rows.length - 1), n = rows.length; const Hs = [];
    hs.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).forEach(([v, i]) => { Hs[i] = Math.min(v, left / n); left -= Hs[i]; n--; });
    const tot = Hs.reduce((a, b) => a + b, 0) + gap * (rows.length - 1); let y = top + (free - tot) * (w < 760 ? .5 : 1);
    const set = rows.map((r, j) => {
      const len = [...r].length, o = r.lastIndexOf('O'), hit = j === this.o.row;
      let u = lerp(this.o.rest, hit ? (o + .5) / len : .5, step(0, .3, op));
      const L = setLine(r, W, Hs[j], bell(len, u, .2), this.amp + (hit ? .7 * step(0, .4, op) : 0)), row = { L, y: y + Hs[j], H: Hs[j], O: L[r.indexOf('O')] }; y += Hs[j] + gap; return row;
    });
    const t = set[this.o.row], O = t.O, ox = pad + O.x + O.w / 2, oy = t.y - t.H / 2;
    const max = 1.15 * Math.max(w / (O.w * .34), h / (t.H * .5)), s = Math.exp(Math.log(max) * z), k = step(.05, .55, op), cx = lerp(ox, w / 2, k), cy = lerp(oy, h / 2, k);
    const on = 1 - (1 - this.on) ** 3, R = Math.hypot(w, h);

    g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = cor(NOITE, VIOLETA, +(op >= .999)); g.fillRect(0, 0, w, h);
    if (op >= .999) return;
    const bx = cx + this.x * w * .22, by = cy + this.y * h * .3, r = R * .62, b = g.createRadialGradient(bx, by, 0, bx, by, r);   // brilho macio atrás do nome
    for (let i = 0; i <= 8; i++) b.addColorStop(i / 8, `rgba(159,140,255,${(.3 * on * (1 - i / 8) ** 2.4).toFixed(4)})`);
    g.fillStyle = b; g.fillRect(0, 0, w, h);

    g.setTransform(d * s, 0, 0, d * s, d * (cx - ox * s), d * (cy - oy * s));
    const put = c => (o, a, b, x, y) => o === 'M' ? c.moveTo(a, b) : o === 'L' ? c.lineTo(a, b) : o === 'Q' ? c.quadraticCurveTo(a, b, x, y) : c.closePath();
    let miolo, min = 1e9, cur, lo, hi;
    trace(O, pad, t.y, (o, a, b, x, y) => {
      if (o === 'M') { cur = new Path2D(); lo = 1e9; hi = -1e9; }
      if (o !== 'Z') for (const v of o === 'Q' ? [a, x] : [a]) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      put(cur)(o, a, b, x, y);
      if (o === 'Z' && hi - lo < min) { min = hi - lo; miolo = cur; }
    });
    g.fillStyle = g.strokeStyle = cor(APAGADA, VIOLETA, step(0, .35, this.on)); g.lineWidth = 2 / s; g.fill(miolo); g.stroke(miolo);

    const letra = cor(OSSO, VIOLETA, step(.45, .8, op));   // no meio do caminho as letras viram a própria luz
    if (on < 1) {
      const e = R * 1.5 * step(.12, 1, this.on) + 1, f = g.createRadialGradient(ox, oy, 0, ox, oy, e);
      f.addColorStop(0, letra); f.addColorStop(.55, letra); f.addColorStop(1, cor(APAGADA, OSSO, 0)); g.fillStyle = f;
    } else g.fillStyle = letra;
    g.beginPath(); for (const r of set) for (const l of r.L) trace(l, pad, r.y, put(g)); g.fill();
  }
  frame(t, dt) {
    if (!this.vis) return;
    const m = 1 - Math.exp(-dt * 4);
    if (!this.dirty && Math.abs(this.tx - this.x) + Math.abs(this.ty - this.y) < .002 && this.on === 1 && this.amp < .004) return;
    this.dirty = false; this.x += (this.tx - this.x) * m; this.y += (this.ty - this.y) * m; this.amp *= Math.exp(-dt * 2.6);   // o nome abre com a luz e para
    if (calm.matches) { this.x = this.y = this.amp = 0; this.on = 1; }
    this.on = Math.min(1, this.on + dt / 1.7);
    this.draw();
  }
}
const hero = new Luz($('.hero .stage'), ['MARCELO', 'LUAN'], { row: 0, open: 0, on: 0, rest: .3 });
const fim = new Luz($('.fim .stage'), ['VAMOS', 'CONSTRUIR'], { row: 0, open: calm.matches ? 0 : 1, on: 1, rest: .6 });

/* ---------- Maestro ---------- */
const lab = $('.lab'), palco = $('#palco'), pc = palco.getContext('2d'), M = { x: .6, y: .4, X: .6, Y: .4, mode: 'rastro', run: true, vis: false, p: 1, trail: [], rings: [], t: 0, last: 0, dirty: true };
new IntersectionObserver(e => { M.vis = e[0].isIntersecting; M.dirty = true; }).observe(palco);
const point = e => { const r = palco.getBoundingClientRect(); M.X = clamp((e.clientX - r.left) / r.width); M.Y = clamp((e.clientY - r.top) / r.height); M.dirty = true; };
palco.addEventListener('pointermove', e => { if (!cam.on) point(e); });
palco.addEventListener('pointerdown', e => { if (cam.on) return; point(e); M.rings.push({ x: M.X, y: M.Y, t: M.t }); });
palco.addEventListener('keydown', e => { const k = { ArrowLeft: [-.07, 0], ArrowRight: [.07, 0], ArrowUp: [0, -.09], ArrowDown: [0, .09] }[e.key]; if (!k || cam.on) return; e.preventDefault(); M.X = clamp(M.X + k[0]); M.Y = clamp(M.Y + k[1]); M.dirty = true; });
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

/* ---------- Câmera do Maestro ----------
   Compara quadros de 80 x 45 e leva o foco até o centro do que se mexeu. Nada sai do navegador. */
const cam = { on: null, id: 0, before: null, last: 0 }, camBtn = $('#camera'), camNota = $('#camera-nota'), espelho = $('#espelho'), convite = camNota.textContent;
const mini = Object.assign(document.createElement('canvas'), { width: 80, height: 45 }).getContext('2d', { willReadFrequently: true });
const noPalco = () => { const r = lab.getBoundingClientRect(); return M.p > .5 && r.top < innerHeight * .5 && r.bottom > innerHeight * (flat ? .4 : 1.4); };   // a cortina começa a fechar antes do fim da seção
const solta = s => s?.getTracks().forEach(t => t.stop());
function camOff(nota = convite) {
  cam.id++; solta(cam.on); cam.on = cam.before = null; cam.wait = false;
  espelho.pause(); espelho.srcObject = null; espelho.hidden = true;
  camBtn.disabled = false; camBtn.textContent = 'Ativar câmera'; camBtn.setAttribute('aria-pressed', false); camNota.textContent = nota;
}
camBtn.onclick = async () => {
  if (cam.on) return camOff('Câmera desligada. Mouse, toque e setas continuam funcionando.');
  if (!navigator.mediaDevices?.getUserMedia) return camOff('Câmera indisponível aqui. Usa o mouse, o toque ou as setas.');
  const id = ++cam.id; let s = null; cam.wait = true; camBtn.disabled = true; camNota.textContent = 'Aguardando permissão da câmera…';
  try {
    s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 480 }, height: { ideal: 270 }, facingMode: 'user' }, audio: false });
    if (id !== cam.id) return solta(s);
    if (document.hidden || !noPalco()) { solta(s); return camOff('Câmera desligada ao sair do palco.'); }
    espelho.srcObject = s; await espelho.play();
    if (id !== cam.id) return solta(s);
    cam.on = s; cam.wait = false; espelho.hidden = false; camBtn.disabled = false; camBtn.textContent = 'Desligar câmera'; camBtn.setAttribute('aria-pressed', true);
    camNota.textContent = 'Move a mão na frente da câmera. Nenhuma imagem é enviada.';
    s.getVideoTracks().forEach(t => t.addEventListener('ended', () => { if (cam.on === s) camOff('A câmera foi desconectada. Usa o mouse, o toque ou as setas.'); }));
  } catch (e) {
    solta(s); if (id === cam.id) camOff(e?.name === 'NotAllowedError' ? 'Permissão não concedida. Mouse, toque e setas continuam funcionando.' : 'Não consegui abrir a câmera. Usa o mouse, o toque ou as setas.');
  }
};
function olhar(now) {
  if (!cam.on || espelho.readyState < 2 || now - cam.last < 48) return; cam.last = now;
  mini.drawImage(espelho, 0, 0, 80, 45); const px = mini.getImageData(0, 0, 80, 45).data, lum = new Uint8Array(3600); let n = 0, sx = 0, sy = 0;
  for (let i = 0; i < 3600; i++) {
    lum[i] = (px[4 * i] * 3 + px[4 * i + 1] * 6 + px[4 * i + 2]) / 10;
    if (cam.before && Math.abs(lum[i] - cam.before[i]) > 24) { n++; sx += i % 80; sy += (i / 80) | 0; }
  }
  cam.before = lum;
  if (n >= 13 && n < 1900) { M.X = 1 - sx / (79 * n); M.Y = sy / (44 * n); M.dirty = true; }   // ignora ruído e mudança de luz no quadro inteiro
}
addEventListener('pagehide', () => { if (cam.on || cam.wait) camOff(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && (cam.on || cam.wait)) camOff('Câmera desligada ao sair da página.'); });

/* ---------- Mesa de som ---------- */
const FAIXAS = [
  ['vocals', 'Voz', '81 95 86 89 95 88 85 84 88 69 95 100 95 65 77 87 81 84 86 83 93 98 91 78 80 83 88 89 85 90 87 92 96 86 59 50 96 93 80 87 93 82 89 94 88 91 83 94 83 81 91 91 94 95 93 83 100 84 90 84 81 83 88 83 72 70 70 79 85 90 81 85 90 100 89 91 73 39 32 6'],
  ['drums', 'Bateria', '86 96 76 85 76 83 85 97 65 91 87 89 90 77 90 81 97 69 91 88 94 88 79 88 77 70 77 95 89 56 99 57 90 86 70 91 86 65 95 99 76 91 85 75 80 56 88 78 94 44 91 78 91 90 79 85 87 78 81 93 90 62 94 56 94 87 73 81 81 67 100 85 83 90 90 75 75 83 89 89'],
  ['bass', 'Baixo', '71 75 73 81 82 81 87 90 83 82 78 83 83 72 78 84 77 81 80 81 79 83 86 100 72 64 76 80 70 73 71 75 89 78 77 72 70 84 80 79 82 95 73 64 88 72 89 82 86 73 76 83 92 73 84 85 82 69 78 84 84 86 87 82 73 85 86 76 70 81 83 84 76 76 80 61 80 61 81 82'],
  ['guitar-1', 'Guitarra solo', '37 35 31 25 26 32 32 30 37 15 18 29 26 20 20 17 18 14 19 19 20 19 24 22 24 22 23 24 18 18 17 36 19 24 26 21 39 59 68 48 57 62 67 81 86 73 60 97 68 69 80 54 100 62 56 90 55 52 38 41 40 34 14 33 31 27 29 33 36 49 43 48 36 42 44 58 37 36 40 38'],
  ['guitar-2', 'Guitarra base', '73 88 93 73 68 81 70 74 83 61 64 98 100 82 81 68 74 57 78 71 80 73 79 91 86 77 89 94 65 63 49 75 70 81 95 77 66 73 78 84 81 82 83 58 72 69 77 73 80 61 56 46 71 71 71 72 90 79 90 80 78 72 54 66 82 59 92 76 84 94 56 66 54 60 69 77 73 73 63 72'],
  ['piano', 'Piano', '80 73 71 77 71 58 78 59 69 74 82 97 62 74 91 75 78 63 57 58 97 80 74 90 90 78 36 73 70 58 51 73 72 60 74 83 87 45 81 78 70 80 76 86 63 80 62 60 58 80 78 58 86 71 72 82 79 92 54 70 61 58 94 96 88 69 72 89 61 34 80 81 64 81 70 73 68 100 96 49'],
  ['other', 'Resto', '61 47 61 53 43 74 54 54 56 43 45 58 65 89 49 56 42 48 55 45 64 66 49 58 34 27 54 46 47 49 55 48 50 55 64 54 36 50 32 59 36 51 41 44 60 46 36 47 59 43 35 60 60 62 47 66 48 55 58 49 66 54 48 51 53 64 63 53 49 43 33 42 38 37 44 49 54 56 42 100'],
];
const som = { ctx: null, src: [], gain: [], on: false, t0: 0, dur: 15.9, st: $('#som'), bt: $('#tocar') };
const mudo = FAIXAS.map(() => false);
$('.canais-som').innerHTML = FAIXAS.map(([, nome, p]) => `<button aria-pressed="true" aria-label="${nome}"><span>${nome}</span><svg viewBox="0 0 80 100" preserveAspectRatio="none" aria-hidden="true"><path d="${p.split(' ').map((v, i) => `M${i + .15} ${50 - v / 2}h.7v${v}h-.7z`).join('')}"/></svg><em aria-hidden="true">Ligado</em></button>`).join('') + '<i class="agulha"></i>';
const canais = $$('.canais-som button'), agulha = $('.agulha');
canais.forEach((b, i) => b.onclick = () => {
  mudo[i] = !mudo[i]; b.setAttribute('aria-pressed', !mudo[i]); $('em', b).textContent = mudo[i] ? 'Mudo' : 'Ligado';
  if (som.on) som.gain[i].gain.setTargetAtTime(mudo[i] ? 0 : 1, som.ctx.currentTime, .02);
});
som.load = async () => {
  let n = 0; som.st.textContent = 'Carregando os instrumentos.';
  som.buf = await Promise.all(FAIXAS.map(async ([k]) => { const r = await fetch(`./audio/${k}.mp3`); if (!r.ok) throw r.status; const b = await som.ctx.decodeAudioData(await r.arrayBuffer()); som.st.textContent = `Carregando: ${++n} de ${FAIXAS.length}.`; return b; }));
};
som.stop = () => { som.src.forEach(s => s.stop()); som.src = []; som.on = false; som.bt.textContent = 'Tocar'; som.st.textContent = 'Ouça e desligue um instrumento.'; agulha.style.visibility = 'hidden'; };
som.bt.onclick = async () => {
  if (som.on) return som.stop(); if (som.busy) return; som.busy = true;
  try {
    som.ctx ||= new (window.AudioContext || window.webkitAudioContext)(); som.ctx.resume(); if (!som.buf) await som.load();
    const at = som.ctx.currentTime + .06; som.dur = Math.min(...som.buf.map(b => b.duration)) - .1;
    som.gain = som.buf.map((_, i) => { const g = som.ctx.createGain(); g.gain.value = mudo[i] ? 0 : 1; g.connect(som.ctx.destination); return g; });
    som.src = som.buf.map((b, i) => { const s = som.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .04; s.loopEnd = .04 + som.dur; s.connect(som.gain[i]); s.start(at, .04); return s; });
    som.t0 = at; som.on = true; som.bt.textContent = 'Parar'; som.st.textContent = 'Desligue um instrumento e ouça a diferença.'; agulha.style.visibility = innerWidth > 760 ? 'visible' : 'hidden';
  } catch { som.st.textContent = 'Não consegui carregar o som. Abra a mesa completa pelo botão do projeto.'; }
  som.busy = false;
};
function needle() {
  if (!som.on) return; const v = $('svg', canais[0]), p = Math.max(0, som.ctx.currentTime - som.t0) % som.dur / 16;
  agulha.style.transform = `translateX(${v.getBoundingClientRect().left - agulha.parentNode.getBoundingClientRect().left + v.clientWidth * p}px)`;
}

/* ---------- Rolagem ---------- */
const deck = $('.deck'), arts = $$('article'), dl = arts.map(a => lines.find(l => a.contains(l.el))), curtain = $('.curtain'), fimT = $('.fim'), navs = $$('.bar nav a');
const PASS = .8, READ = 1.1, START = i => 1 + (i - 1) * (PASS + READ), DECK = 1 + (arts.length - 1) * (PASS + READ);   // passagem e leitura
const fotos = $$('.wall .foto').map(b => [$('img', b), b]);
const prog = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
function scrolled() {
  for (const L of [hero, fim]) L.dirty = true;
  if (!flat) {
    const p = prog($('.hero')); hero.open = clamp(p / .94);
    hero.foot.style.opacity = 1 - step(.03, .14, hero.open); hero.foot.inert = hero.open > .14;
    const q = prog(deck) * DECK, top = deck.getBoundingClientRect().top / innerHeight;   // unidades de tela
    let cur = 0;   // todos continuam no Tab e no leitor de tela
    arts.forEach((a, i) => {
      const o = i ? clamp((q - START(i)) / PASS) : 1; if (i) blind(a, o); if (o > .5) cur = i;
      const im = $('img', a); if (im) im.style.transform = `scale(${1.14 - .14 * step(0, 1, o)})`;
      arrive(dl[i], i ? o : clamp(1 - top));
    });
    arts.forEach((a, i) => { a.style.pointerEvents = i === cur ? '' : 'none'; });
    if (som.on && (cur || top > .7)) som.stop();
    fotos.forEach(([im, box]) => { const f = box.getBoundingClientRect(); blind(im, clamp((innerHeight * .96 - f.top) / (innerHeight * .42)), 7); });
    const r = lab.getBoundingClientRect(), v = innerHeight; M.p = clamp((v * .75 - r.top) / (v * 1.15)); M.dirty = true;
    blind(curtain, clamp((-r.top - (r.height - v * 1.75)) / (v * .72)));
    $('.ctl').inert = M.p < .5;
    const f = fimT.getBoundingClientRect(), fp = clamp(-f.top / (f.height - v)); blind(fim.cv, clamp(fp / .26));
    fim.open = 1 - clamp((fp - .28) / .64);
    fim.foot.style.opacity = 1 - step(.03, .16, fim.open); fim.foot.inert = fim.open > .16;
  }
  if (cam.on && !noPalco()) camOff('Câmera desligada ao sair do palco.');
  aim();
  let on = null; for (const a of navs) if ($(a.hash).getBoundingClientRect().top < innerHeight * .4) on = a;
  navs.forEach(a => { a.classList.toggle('on', a === on); a === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
function layout() {
  flat = isFlat(); root.classList.toggle('flat', flat);
  if (flat) { hero.open = fim.open = 0; M.p = 1; for (const e of [...arts, ...fotos.map(f => f[0]), curtain, fim.cv, hero.foot, fim.foot, $('.ctl')]) { e.style.clipPath = e.style.visibility = e.style.opacity = ''; e.style.pointerEvents = ''; e.inert = false; } $$('article img').forEach(i => i.style.transform = ''); }
  hero.size(); fim.size(); lines.forEach(sizeLine); M.dirty = true; scrolled();
}
/* Tab: leva a rolagem até o projeto focado */
arts.forEach((a, i) => a.addEventListener('focusin', e => {
  if (flat || !e.target.matches(':focus-visible')) return;
  const r = deck.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i ? START(i) + PASS + READ * .4 : .1) / DECK, behavior: 'instant' });
}));
let lw = 0, lh = 0;
new ResizeObserver(() => { const s = hero.stage; if (s.clientWidth !== lw || s.clientHeight !== lh) { lw = s.clientWidth; lh = s.clientHeight; layout(); } }).observe(hero.stage);
calm.addEventListener('change', layout);
addEventListener('scroll', scrolled, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden && som.on) som.stop(); });

/* ---------- Tecnologias ---------- */
const core = ['Angular 14+', 'TypeScript', '.NET', 'C#'];
$('.tec dl').innerHTML = [
  ['Frontend', 'Interfaces de produto e aplicações web.', 'Angular 14+|TypeScript|React|JavaScript|HTML e CSS|Tailwind CSS|Bootstrap'],
  ['Backend e tempo real', 'APIs, eventos em tempo real e processamento assíncrono.', '.NET|C#|SignalR|Node.js|Python|Fastify|Express|APIs REST|RabbitMQ|BullMQ'],
  ['Dados', 'Consultas, persistência e regras de negócio.', 'SQL Server|PostgreSQL|MongoDB|Redis|Prisma'],
  ['Qualidade e entrega', 'Do teste automatizado à entrega.', 'Vitest|Testes de integração|GitHub Actions|Docker|Azure DevOps|Git e GitFlow'],
  ['Práticas', 'Organização de código e do trabalho em equipe.', 'Clean Code|SOLID|Scrum|Kanban'],
].map(([a, b, c]) => `<div><dt>${a}<span>${b}</span></dt><dd>${c.split('|').map(s => `<span${core.includes(s) ? ' class="on"' : ''}>${s}</span>`).join('')}</dd></div>`).join('');

/* ---------- Telas do separador ---------- */
const prints = $('#prints');
$('#telas').onclick = () => prints.showModal();
prints.onclick = e => { if (e.target === prints) prints.close(); };   // clique fora das imagens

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
    hero.frame(now / 1000, dt); fim.frame(now / 1000, dt); olhar(now); maestro(dt); needle();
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
