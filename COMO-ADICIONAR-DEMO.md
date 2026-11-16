# Como adicionar um demo ou um nicho novo

Os demos ficam na lista `niches`, em `src/config.ts`. As páginas `/demos/`, `/demos/<nicho>/` e as versões em
inglês (`/en/...`) saem dessa lista, inclusive o HTML do build e o `sitemap.xml`. Não é preciso mexer em
`App.tsx`, `pages.ts` nem `vite.config.ts`.

Regra: só entra o que já está no ar. Nada de nicho vazio nem de card "em breve".

## 1. Criar o site do demo (projeto separado)

Cada demo é um repositório e um projeto Vercel próprios. O ponto de partida é o demo do restaurante.

> PENDENTE: os passos exatos (copiar o projeto, trocar a configuração, criar repositório, projeto Vercel,
> banco de demos e variáveis de ambiente) entram aqui quando o demo do restaurante estiver pronto (etapa 4).

Se o demo novo usar o mesmo banco de demos (projeto Neon "demos"), dê a ele um schema próprio e um número
de tranca próprio (`banco.tranca` na configuração do demo), senão as gravações de um esperam as do outro.

### Ao transformar um demo em site de cliente real

O demo foi feito para mostrar, não para a rotina de um restaurante. Antes de entregar a um cliente, revise:

- **Limite por IP** (`src/lib/limites.ts` do demo): 6 envios em 10 min e 20 em 24 h por IP. Clientes de
  operadora de celular costumam dividir o mesmo IP, e no IPv6 o limite vale para o bloco /64 inteiro; num
  restaurante movimentado isso pode barrar clientes de verdade. Aumente os números (ou troque a regra) de
  acordo com o movimento da casa.
- **Reservas por horário:** hoje qualquer horário da lista é aceito em qualquer dia em que a casa abre,
  sem conferir o horário de fechamento daquele dia, e não há limite de mesas por horário. Para um cliente,
  é preciso conferir o horário de cada dia e controlar a lotação (mesas ou pessoas por horário).
- **Demonstração desligada:** `demo.ativo: false` (sem faixa, sem limpeza de dados), banco próprio do
  cliente e sem o agendamento de limpeza no `vercel.json`.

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
