/* Monta o HTML de cada página de projeto. Roda no Vite (vite.config.js), não no navegador. */
import projetos from './projetos.js';

const SITE = 'https://portifolio-two-delta-16.vercel.app/';
const fora = 'target="_blank" rel="noreferrer"';
const img = arq => arq.startsWith('../') ? arq.slice(2) : `/projetos/${arq}`;
const linha = (texto, vh) => `<span class="k" data-k="${texto}" data-vh="${vh}"></span>`;

const campo = (rotulo, valor) => `<div><dt>${rotulo}</dt><dd><code>${valor}</code><button class="btn line" type="button" data-copia="${valor}" aria-label="Copiar ${rotulo.toLowerCase()} ${valor}">Copiar</button></dd></div>`;

const entrar = (p, e) => `
<section class="entrar ${p.tom === 'violet' ? 'paper' : 'violet'} pad" aria-labelledby="entrar-t">
  <div class="convite"><h2 id="entrar-t">${e.titulo}</h2><p>${e.texto}</p>
    <div class="acts"><a class="btn" href="${p.demo}" ${fora}>${p.abrir}</a>${e.extra ? `<a class="btn line" href="${e.extra[1]}" ${fora}>${e.extra[0]}</a>` : ''}</div></div>
  <div>
    ${e.contas ? `<div class="contas">${e.contas.map(([nome, email, senha]) => `<div><h3>${nome}</h3><dl>${campo('E-mail', email)}${campo('Senha', senha)}</dl></div>`).join('')}</div><p class="vh" role="status" id="aviso"></p>` : ''}
    ${e.passos.length ? `<h3>O que testar</h3><ol class="passos">${e.passos.map(t => `<li>${t}</li>`).join('')}</ol>` : ''}
    ${e.nota ? `<p class="nota">${e.nota}</p>` : ''}
  </div>
</section>`;

const telas = p => `
<section class="telas night pad" aria-labelledby="telas-t">
  <h2 id="telas-t">O que tem nele</h2>
  ${p.telas.map(([arq, w, h, alt, titulo, texto]) => `<figure${h > w ? ' class="alta"' : ''}><img src="${img(arq)}" width="${w}" height="${h}" loading="lazy" alt="${alt}"><figcaption><h3>${titulo}</h3><p>${texto}</p></figcaption></figure>`).join('')}
  ${p.mais.length ? `<ul class="mais">${p.mais.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
</section>`;

export function pagina(slug) {
  const i = projetos.findIndex(p => p.slug === slug), p = projetos[i], prox = projetos[(i + 1) % projetos.length];
  if (!p) throw new Error(`Projeto sem conteúdo em src/projetos.js: ${slug}`);
  const url = `${SITE}projeto/${slug}.html`, capa = `${SITE}projetos/${p.capa[0]}`;
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.nome} | Marcelo Luan</title>
<meta name="description" content="${p.oque}">
<meta name="theme-color" content="#0b0910">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:locale" content="pt_BR">
<meta property="og:title" content="${p.nome} | Marcelo Luan">
<meta property="og:description" content="${p.oque}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${capa}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/img/logo.png">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anybody:wdth,wght@50..150,100..900&family=Instrument+Sans:wght@400..700&display=swap">
<link rel="stylesheet" href="/src/estilo.css">
<link rel="stylesheet" href="/src/projeto.css">
</head>
<body class="caso">
<a class="skip" href="#conteudo">Pular para o conteúdo</a>
<header class="bar"><a href="../index.html" aria-label="Marcelo Luan, início">ML</a><nav aria-label="Navegação"><a href="../index.html#projetos">Todos os projetos</a><a href="../index.html#contato">Contato</a></nav></header>
<main id="conteudo">
<section class="capa ${p.tom}">
  <div class="pad">
    <p class="tipo">${p.tipo}</p>
    <h1><span class="vh">${p.nome}</span>${linha(p.linha, .3)}</h1>
    <div class="resumo"><p class="oque">${p.oque}</p>
      <div><p>${p.texto}</p><div class="acts"><a class="btn" href="${p.demo}" ${fora}>${p.abrir}</a>${p.codigo.map(([t, u]) => `<a class="btn line" href="${u}" ${fora}>${t}</a>`).join('')}</div></div></div>
  </div>
  <figure class="pad"><img src="${img(p.capa[0])}" width="1600" height="1000" alt="${p.capa[1]}"></figure>
</section>
${p.entrar ? entrar(p, p.entrar) : ''}
${p.telas.length ? telas(p) : ''}
<section class="feito ${p.entrar && !p.telas.length && p.tom === 'violet' ? 'night' : 'paper'} pad" aria-labelledby="feito-t">
  <div class="decisao"><h2 id="feito-t">${p.decisao[0]}</h2><p>${p.decisao[1]}</p></div>
  <div class="tec"><h3>O que usei</h3><dl>${p.usei.map(([onde, com, para]) => `<div><dt>${onde}</dt><dd><strong>${com}</strong>${para}</dd></div>`).join('')}</dl></div>
</section>
<a class="proximo ${prox.tom === 'paper' ? 'violet' : prox.tom} pad" href="./${prox.slug}.html"><span class="tipo">Próximo projeto</span><span class="vh">: ${prox.nome}</span>${linha(prox.linha, .2)}</a>
</main>
<script type="module" src="/src/projeto.js"></script>
</body>
</html>`;
}
