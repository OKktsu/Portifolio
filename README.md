# Portfólio de Marcelo Luan

Portfólio profissional com projetos, laboratório Maestro, trajetória, tecnologias, currículo e contato.

**[Abrir o site](https://portifolio-two-delta-16.vercel.app/)**

![Página inicial do portfólio](public/og.png)

## Executar localmente

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

O ponto de entrada é `index.html`. As imagens e o currículo ficam em `public/`.
Para validar a versão de produção, execute `pnpm run build` e `pnpm run preview`.

O Maestro funciona com mouse, toque e teclado. A câmera é opcional, sem áudio,
e os quadros são processados no navegador, sem upload ou gravação.

## Estrutura

- `index.html`: conteúdo de todas as seções.
- `src/app.js` e `src/estilo.css`: letras, transições, Maestro e mesa de som.
- `src/glifos.js`: contornos da fonte Anybody (OFL), gerados por `scripts/build_glyphs.py`.
- `public/audio/`: trecho usado na mesa de som, com os créditos em `CREDITOS.txt`.
