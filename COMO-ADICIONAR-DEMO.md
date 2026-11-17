# Como adicionar um demo ou um nicho novo

A galeria de demos (`/demos/`) e as páginas de cada nicho (`/demos/<nicho>/`, que são os filtros da galeria)
saem de duas listas em `src/config.ts`: `niches` (os 10 tipos de negócio, na ordem dos filtros) e `demos` (os
sites). O HTML do build, as versões em inglês (`/en/...`) e o `sitemap.xml` acompanham sozinhos. Não é preciso
mexer em `App.tsx`, `pages.ts` nem `vite.config.ts`.

Regras:

- Só entra o que já está no ar. Um nicho só vira filtro e página quando tem pelo menos um demo; nada de
  filtro vazio nem de card "em breve".
- Trabalho de cliente real (no ar, com cliente de verdade) **não** vai para a galeria: fica na seção
  "Projetos de clientes" da página principal.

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

- Abra o demo no ar, em tela de desktop 1440 × 810 (proporção 16:9, a mesma do card da galeria), e
  escolha um quadro que mostre o site de verdade (não uma tela vazia), sem a faixa de demonstração.
- Salve como `.webp` (qualidade ~80) em `public/demos/<nome-do-demo>.webp`.
- Nada de dado real de cliente no print.

## 3. Adicionar à lista

Em `src/config.ts`, acrescente um item em `demos`:

```ts
{
  name: 'Nome do demo',
  niche: 'psicologia',                             // `id` de um item de `niches`
  kind: { pt: 'Site', en: 'Website' },             // ou { pt: 'Landing page', en: 'Landing page' }
  blurb: { pt: 'Frase curta do card.', en: 'Short card sentence.' },
  image: '/demos/nome-do-demo.webp',
  alt: { pt: 'O que o print mostra', en: 'What the screenshot shows' },
  added: '2026-12-01',                             // dia em que entrou: ordena e dá o selo "Novo" por 30 dias
  live: 'https://...',                             // sem link, o card não abre o site
  repo: 'https://github.com/pedro-augusto-xavier/...', // idem para o ícone de código
},
```

- Se for o **primeiro demo do nicho**, o filtro e a página `/demos/<slug>/` aparecem sozinhos. Revise a
  `description` do nicho em `niches` (as dos nichos sem demo ainda são um rascunho).
- **Nicho que não está na lista** (ex.: Lojas): acrescente um item em `niches`, na posição em que o filtro
  deve aparecer, com `id`, `slug` (só letras minúsculas, números e hífen, sem acento), `name` e `description`.
- Erro de digitação no `niche` de um demo quebra o build (de propósito, para o demo não sumir calado).
- Textos sem aspas duplas nem `<` no nome e na descrição do nicho (eles entram no título da página).
- Nada de número, cliente ou resultado inventado.

## 4. Conferir e publicar

```bash
npm run build     # tem que passar; gera dist/demos/<slug>/index.html e dist/en/demos/<slug>/index.html
npm run preview
```

- Abra `/demos/`, `/demos/<slug>/` e `/en/demos/<slug>/` no celular e no desktop, nos dois temas.
- Confira se o filtro do nicho aparece, se o card abre o demo, se a busca acha o demo pelo nome e pelo
  nicho, e se o botão do WhatsApp cita o nicho.
- Commit e push na `main` publicam o portfólio.
