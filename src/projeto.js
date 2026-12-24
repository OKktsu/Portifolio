import { $, $$, step, calm, lines, sizeLine, drawLine } from './letras.js';

/* As letras chegam em onda e assentam, como no portfólio. */
function redesenha() { lines.forEach(L => { sizeLine(L); if (L.W) drawLine(L); }); }
redesenha();
let largura = innerWidth;
addEventListener('resize', () => { if (innerWidth !== largura) { largura = innerWidth; redesenha(); } });

const chegada = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  chegada.unobserve(e.target);
  const L = lines.find(l => l.el === e.target); let t0 = 0;
  requestAnimationFrame(function quadro(t) {
    t0 ||= t; const p = Math.min(1, (t - t0) / 900);
    L.u = p; L.a = .8 * (1 - step(.2, 1, p)); if (L.W) drawLine(L);
    if (p < 1) requestAnimationFrame(quadro);
  });
}), { threshold: .3 });
if (!calm.matches) lines.forEach(L => chegada.observe(L.el));

$$('[data-copia]').forEach(b => b.onclick = async () => {
  const valor = b.dataset.copia;
  try {
    await navigator.clipboard.writeText(valor);
    b.textContent = 'Copiado'; $('#aviso').textContent = `${valor} copiado.`;
    setTimeout(() => { b.textContent = 'Copiar'; }, 1800);
  } catch {
    $('#aviso').textContent = 'Não consegui copiar. O texto ficou selecionado.';
    getSelection().selectAllChildren($('code', b.parentNode));
  }
});
