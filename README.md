# Portfólio de Marcelo Luan

Portfólio profissional com projetos, laboratório Maestro, trajetória, tecnologias, currículo e contato.

## Executar localmente

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

O ponto de entrada é `index.html`. As imagens e o currículo ficam em `public/`.
Para validar a versão de produção, execute `pnpm run build` e `pnpm run preview`.

O Maestro funciona com mouse, toque e teclado. A câmera é opcional, sem áudio,
e os quadros são processados no navegador, sem upload ou gravação.

## Protótipo

`prototipo/` guarda um estudo de redesenho e não entra na versão de produção.
Com `pnpm run dev`, abra `/prototipo/index.html`. Os contornos das letras em
`prototipo/glifos.js` vêm da fonte Anybody (OFL), gerados por `scripts/build_glyphs.py`.
