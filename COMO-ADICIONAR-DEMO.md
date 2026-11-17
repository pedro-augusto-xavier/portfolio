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

Foi assim que o demo do restaurante (Casa Alecrim) foi publicado, em 16/11/2026:
repositório `github.com/pedro-augusto-xavier/demo-restaurante`, projeto Vercel `demo-restaurante`,
no ar em `https://demo-restaurante-beta.vercel.app`.

1. **Copiar o projeto**, sem o histórico, as dependências nem os segredos:

   ```bash
   cd /d/PROJETOS
   rsync -a --exclude .git --exclude node_modules --exclude dist --exclude .vercel --exclude '.env' \
     --exclude NOTAS-NOITE.md --exclude PREPARAR-DEPLOY.md --exclude SEGURANCA.md \
     demo-restaurante/ demo-<nicho>/
   cd demo-<nicho> && git init -b main && npm install
   ```

   (Sem `rsync`, copie a pasta pelo Explorer e apague essas pastas e arquivos na cópia.)

2. **Trocar a configuração.** Tudo o que muda de um negócio para outro fica em
   `src/config/restaurante.ts` (nome, textos PT/EN, cores, horários, cardápio, fotos em `public/midia/`).
   O `COMO-USAR.md` do demo explica cada parte. Na parte `demo`, ajuste `negocio` (a palavra do botão
   "Quero um assim pro meu …") e `voltar` (a página do nicho no portfólio, ex.: `/demos/psicologia/`).

3. **Banco (só se o demo grava dados).** Use o mesmo projeto Neon **demos**, nunca um banco de cliente.
   Dê ao demo novo um schema próprio (adapte `db/schema.sql`), um papel só com SELECT/INSERT/DELETE
   (como o `restaurante_app`) e um número de tranca próprio (`banco.tranca`), senão as gravações de um
   esperam as do outro. Demo sem formulário (landing page) não precisa de banco: tire `api/`, o
   `crons` do `vercel.json` e as variáveis do banco.

4. **Testar no computador:** copie `.env.example` para `.env`, preencha e rode
   `npx vercel@latest dev --local` (o Windows precisa do Modo de Desenvolvedor ligado). Teste com dados
   fictícios ("Ana Exemplo da Silva", `(00) 00000-0001`).

5. **Repositório público no GitHub:** um commit só com o estado pronto, sem anotações internas (confira
   com `git log --stat` que nenhum `.env` ou arquivo de notas entrou). Depois:
   `gh repo create pedro-augusto-xavier/demo-<nicho> --public --source . --remote origin` e `git push -u origin main`.

6. **Projeto na Vercel:** vercel.com > Add New > Project > Import do repositório. A Vercel detecta o
   Vite. Antes do primeiro deploy, cadastre as variáveis (Production e Preview):

   | Nome | Valor | Sensitive |
   |---|---|---|
   | `VITE_WHATSAPP_PEDRO` | WhatsApp, só dígitos com DDI e DDD | não (vai para o site) |
   | `VITE_PORTFOLIO_URL` | endereço do portfólio, sem barra no final | não |
   | `DATABASE_URL` | connection string **pooled** do papel do demo (não a do dono do banco) | sim |
   | `IP_HASH_SECRET` | 32+ caracteres aleatórios, novos | sim |
   | `CRON_SECRET` | 32+ caracteres aleatórios, novos | sim |

   Para gerar uma chave direto na área de transferência, **sem quebra de linha no fim** (com quebra, a
   Vercel recusa o `CRON_SECRET` e o deploy falha), no PowerShell:

   ```powershell
   Set-Clipboard -Value (node -e "process.stdout.write(require('crypto').randomBytes(32).toString('base64url'))")
   ```

   As funções ficam em São Paulo (`"regions": ["gru1"]` no `vercel.json`), o que funcionou no plano atual.

7. **Endereço real:** se `demo-<nicho>.vercel.app` já for de outra pessoa, a Vercel acrescenta um
   sufixo (o do restaurante virou `demo-restaurante-beta.vercel.app`). Copie o endereço que aparece no
   projeto (Domains) para o `live` do passo 3 abaixo.

8. **Conferir no ar:** a página abre; os cabeçalhos de segurança aparecem (`curl -sI <endereço>`); a
   limpeza sem chave responde 401 (`curl <endereço>/api/limpeza`); um pedido de teste pelo celular, com
   dados fictícios, aparece no banco. Em Settings > Cron Jobs, confira a limpeza e clique em **Run**; o
   log da função mostra quantos registros apagou.

### Ao transformar um demo em site de cliente real

O demo foi feito para mostrar, não para a rotina de um restaurante. Antes de entregar a um cliente, revise:

- **Limite por IP** (`src/lib/limites.ts` do demo): 6 envios em 10 min e 20 em 24 h por IP. Clientes de
  operadora de celular costumam dividir o mesmo IP, e no IPv6 o limite vale para o bloco /56 inteiro; num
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
  kind: 'site',                                    // 'site', 'landing' ou 'sistema' (lista `kinds`); vira aba da galeria
  blurb: { pt: 'Frase curta.', en: 'Short sentence.' }, // aparece ao passar o mouse no print e entra na busca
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
