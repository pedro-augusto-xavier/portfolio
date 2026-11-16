# Como adicionar um demo ou um nicho novo

Os demos ficam na lista `niches`, em `src/config.ts`. As páginas `/demos/`, `/demos/<nicho>/` e as versões em
inglês (`/en/...`) saem dessa lista, inclusive o HTML do build e o `sitemap.xml`. Não é preciso mexer em
`App.tsx`, `pages.ts` nem `vite.config.ts`.

Regra: só entra o que já está no ar. Nada de nicho vazio nem de card "em breve".

## 1. Criar o site do demo (projeto separado)

Cada demo é um repositório e um projeto Vercel próprios. O ponto de partida é o demo do restaurante.

> PENDENTE: os passos exatos (copiar o projeto, trocar a configuração, criar repositório, projeto Vercel,
> banco de demos e variáveis de ambiente) entram aqui quando o demo do restaurante estiver pronto (etapa 4).

## 2. Tirar o print

- Abra o demo no ar, em tela de desktop 1440 × 810, e escolha um quadro que mostre o site de verdade
  (não uma tela vazia). O card de Destaques pode cortar o print em faixa (21:9), então deixe o assunto
  no meio do quadro.
- Salve como `.webp` (qualidade ~78) em `public/demos/<nome-do-demo>.webp`.
- Nada de dado real de cliente no print.

## 3. Adicionar à lista

Em `src/config.ts`, dentro de `niches`:

- **Demo num nicho que já existe:** acrescente um item em `demos` do nicho.
- **Nicho novo:** acrescente um item em `niches` com o primeiro demo dentro.

```ts
{
  slug: { pt: 'lojas', en: 'shops' },            // vira /demos/lojas/ e /en/demos/shops/
  name: { pt: 'Lojas', en: 'Shops' },
  description: { pt: 'Sites para loja: ...', en: 'Websites for shops: ...' },
  demos: [
    {
      name: 'Nome do demo',
      blurb: { pt: 'Frase curta do card.', en: 'Short card sentence.' },
      image: '/demos/nome-do-demo.webp',
      alt: { pt: 'O que o print mostra', en: 'What the screenshot shows' },
      live: 'https://...',                         // sem link, o botão "Ver ao vivo" não aparece
      repo: 'https://github.com/pedro-augusto-xavier/...', // idem para "Código"
      stack: ['React', 'TypeScript'],
      // Opcional: com isto, o demo também aparece em Destaques na página principal.
      // highlight: { problem: { pt, en }, result: { pt, en } },
    },
  ],
},
```

- `slug`: só letras minúsculas, números e hífen, sem acento.
- Textos sem aspas duplas nem `<` no nome e na descrição do nicho (eles entram no título da página).
- Nada de número, cliente ou resultado inventado.

## 4. Conferir e publicar

```bash
npm run build     # tem que passar; gera dist/demos/<slug>/index.html e dist/en/demos/<slug>/index.html
npm run preview
```

- Abra `/demos/`, `/demos/<slug>/` e `/en/demos/<slug>/` no celular e no desktop, nos dois temas.
- Confira se "Ver ao vivo" abre o demo e se o botão do WhatsApp cita o nicho.
- Commit e push na `main` publicam o portfólio.
