# Plano técnico: jogo diário de pistas crípticas (MVP)

Dec 1, 2026 · @Heitor Vaz

## Visão geral e escopo do MVP

O MVP publica uma pista críptica por dia, com dicas progressivas, explicação final e arquivo das pistas anteriores. Cada partida terminada vira um registro no banco, e as estatísticas do dia saem de consultas agregadas sobre esses registros. Tudo roda num monorepo com Next.js no front, NestJS na API e um único Postgres.

Jogar não exige conta. O jogador é identificado por um ID anônimo gerado no navegador, o que já permite sequência de dias, histórico e estatísticas. A conta (e-mail e senha) é opcional e serve para levar o progresso para outros aparelhos; a recuperação de senha por e-mail fica para quando houver envio de e-mail.

| Entra no MVP                                              | Fica para depois                   |
| --------------------------------------------------------- | ---------------------------------- |
| Pista do dia, trocada à meia-noite de Brasília            | Conta própria (e-mail, Google)     |
| Escada de dicas e revelar letra                           | Envio de pistas pela comunidade    |
| Explicação colorida após resolver                         | Vídeos de explicação               |
| Arquivo das pistas anteriores                             | Mini cruzadas crípticas            |
| Sequência, estrelas e histórico por aparelho (ID anônimo) | Ranking e amigos                   |
| Estatísticas do dia (taxa de acerto, dicas, tempo)        | App nativo e notificações          |
| Painel interno simples para cadastrar e agendar pistas    | Monetização (assinatura, anúncios) |

Critério de pronto do MVP: 60 pistas agendadas, jogo funcionando no celular e estatísticas do dia visíveis para o jogador após resolver.

## Arquitetura e stack

São três peças: o Next.js na Vercel, a API NestJS com o Postgres num provedor gerenciado e um pacote de tipos compartilhado pelos dois apps. Ter a API separada do Next custa um deploy a mais, mas deixa a regra do jogo num lugar só e prepara o terreno para um app nativo no futuro.

&#91;embedded content: arquitetura do MVP · 2 apps, 1 banco, 1 pacote compartilhado\]

O navegador busca as páginas no Next.js, mas fala direto com a API para palpites e dicas. O Postgres só é acessado pela API.

## Estrutura do monorepo

Um monorepo com pnpm workspaces e Turborepo, dois apps, três pacotes compartilhados e as pastas `docs` e `infra`. O ganho principal é o pacote `shared`: tipos, validações e a função de normalizar respostas são escritos uma vez e usados pelo front e pela API.

```text
criptica/                     (nome provisório)
├─ apps/
│  ├─ web/                    Next.js (App Router)
│  └─ api/                    NestJS
├─ packages/
│  ├─ shared/                 tipos, DTOs, schemas Zod, normalizar()
│  ├─ db/                     schema Prisma, migrations, seed
│  └─ config/                 tsconfig, ESLint, Prettier
├─ docs/                      plano técnico, guia de pistas, identidade visual
├─ infra/                     docker-compose (Postgres local), Dockerfile da API, deploy
├─ .github/workflows/         CI
├─ turbo.json
└─ pnpm-workspace.yaml
```

| Ferramenta   | Escolha                                                                    | Motivo                                                                                             |
| ------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Gerenciador  | pnpm workspaces                                                            | Rápido, bom suporte a monorepo                                                                     |
| Orquestração | Turborepo                                                                  | Cache de build e `turbo dev` sobe front e API juntos                                               |
| Linguagem    | TypeScript strict nos dois lados                                           | Tipos compartilhados via `packages/shared`                                                         |
| ORM          | Prisma                                                                     | Migrations simples e integração comum com Nest; consultas de estatística em SQL puro (`$queryRaw`) |
| Validação    | Zod no `shared`, usado no front e num pipe do Nest                         | Uma regra só para os dois lados                                                                    |
| Testes       | Vitest no `shared`, Jest + Supertest na API, Playwright no fluxo principal | Cobrir normalização, dicas e o jogo de ponta a ponta                                               |

Convenções: commits no padrão Conventional Commits, `main` protegida, um PR por funcionalidade. O seed do `packages/db` lê `prisma/seed/pistas-iniciais.md` (60 pistas com marcações e explicações) e distribui 30 nos dias anteriores e 30 de hoje em diante, seguindo o calendário de dificuldade. Também cria uma conta admin e uma de jogador.

## Modelo de dados no Postgres

Sete tabelas cobrem o MVP: pistas, jogadores anônimos, partidas, palpites, um cache das estatísticas do dia, contas e sessões de login. Os nomes no código ficam em inglês, que é o padrão do ecossistema; a interface é toda em português.

| Tabela             | Uma linha é                            | Colunas principais                                                                                                                                                                                                                                                                                        |
| ------------------ | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `clues`            | Uma pista                              | `id`, `number` (#042), `publish_date` (único), `text`, `enumeration`, `answer`, `answer_norm`, `types[]`, `difficulty` (1–3), `annotations` (jsonb), `hints` (jsonb), `explanation`, `status`, `author`, `created_at`                                                                                     |
| `players`          | Um aparelho/navegador anônimo          | `id` (UUID gerado no cliente), `created_at`, `last_seen_at`, `user_id` (único; nulo para jogador sem conta)                                                                                                                                                                                               |
| `plays`            | Uma partida de um jogador numa pista   | `id`, `player_id`, `clue_id`, `started_at`, `finished_at`, `outcome` (`solved` / `revealed`; nulo enquanto a partida está aberta), `hints_used`, `hint_steps` (quais dicas foram abertas), `letters_revealed`, `wrong_guesses`, `duration_ms`, `from_archive` (definido pelo servidor ao criar a partida) |
| `guesses`          | Um palpite errado                      | `play_id`, `guess_norm`, `created_at`                                                                                                                                                                                                                                                                     |
| `clue_daily_stats` | Estatísticas consolidadas de uma pista | `clue_id`, `players`, `solved`, `revealed`, `avg_hints`, `median_ms`, `stars` (jsonb: 0–3), `top_wrong` (jsonb), `refreshed_at`                                                                                                                                                                           |
| `users`            | Uma conta                              | `id`, `name`, `email` (único, minúsculas), `password_hash` (bcrypt), `role` (`player` / `admin`), `active`, `credential_version`, `created_at`, `last_login_at`                                                                                                                                           |
| `sessions`         | Uma sessão de login (refresh token)    | `id`, `user_id`, `token_hash` (SHA-256, único), `credential_version`, `last_used_at`, `expires_at`, `revoked_at`                                                                                                                                                                                          |

Regras que o banco garante:

- `UNIQUE (player_id, clue_id)` em `plays`: uma partida por jogador por pista. Recarregar a página retoma a mesma partida.
- `UNIQUE (publish_date)` em `clues`: nunca duas pistas no mesmo dia.
- `status` é um enum: `draft`, `review`, `approved`, `scheduled`. "Publicada", último passo do fluxo editorial do guia, não é gravada: é derivada de `publish_date <= hoje`.
- `answer_norm` é gravada pela API com a função `normalizar()` do `shared`, nunca à mão.

Índices: `plays (clue_id, outcome)` para as agregações, `plays (player_id, started_at)` para o histórico do jogador, `guesses (play_id)`.

A tabela `guesses` é opcional, mas barata e rende a estatística mais divertida para o jogador: os palpites errados mais comuns do dia.

## API NestJS

A API é a única dona da verdade: ela guarda a resposta, controla a ordem das dicas e mede o tempo. O front só recebe a resposta quando a partida termina, seja acertando ou revelando.

Pastas de `apps/api/src`: `common` (erros com código, filtro, logs, limites, pipes), `core` (configuração, rotinas, segredos, swagger), `auth` (jogador anônimo, contas, guards e decorators), `database` (Prisma) e `modules` (`clue`, `play`, `stats`, `admin`, `health`).

Toda resposta de erro tem um `code` estável (`packages/shared/src/erros.ts`), e o front decide pelo código, nunca pela mensagem.

| Rota                            | Faz                                                                                               | Devolve                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `GET /v1/clues/today`           | Pista do dia no horário de Brasília                                                               | `id`, `number`, `text`, `enumeration`, sem resposta                                                          |
| `GET /v1/clues/:number`         | Pista do arquivo, só se `publish_date <= hoje`                                                    | Igual à de cima                                                                                              |
| `GET /v1/archive?month=2027-01` | Lista do mês, só pistas publicadas até ontem                                                      | Número, data e estrelas do jogador em cada pista                                                             |
| `POST /v1/plays`                | Cria ou retoma a partida do jogador naquela pista                                                 | Estado: dicas já usadas, letras reveladas, se terminou                                                       |
| `GET /v1/plays/:id`             | Estado atual da partida                                                                           | Igual ao de cima                                                                                             |
| `POST /v1/plays/:id/hint`       | Uma dica (`step`, com `step: 1–3` em qualquer ordem) ou uma letra (`letter`)                      | Conteúdo da dica: trechos destacados, tipo, trocas                                                           |
| `POST /v1/plays/:id/guess`      | Confere o palpite normalizado; com número errado de letras é recusado (422) sem contar nem gravar | `correct: false`, ou a resposta completa e a explicação                                                      |
| `POST /v1/plays/:id/reveal`     | Encerra como revelada                                                                             | Resposta, marcações e explicação                                                                             |
| `GET /v1/clues/:number/stats`   | Estatísticas do dia                                                                               | Só para quem já terminou a partida                                                                           |
| `DELETE /v1/players/me`         | Botão "apagar meus dados"                                                                         | 204; remove jogador, partidas e palpites                                                                     |
| `/v1/admin/clues`               | CRUD, revisão e agendamento                                                                       | Conta `admin` (painel, via servidor do Next) ou chave de API (scripts); o Caddy bloqueia `/v1/admin` de fora |
| `POST /v1/auth/signup`          | Cria conta (papel `player`) e entra; leva o jogador do aparelho                                   | Access token (15 min), refresh token, usuário e o `playerId` que o aparelho deve usar                        |
| `POST /v1/auth/login`           | Entra; partidas anônimas do aparelho passam para a conta                                          | Igual ao de cima; senha errada e e-mail inexistente dão a mesma resposta                                     |
| `POST /v1/auth/refresh`         | Novo access token                                                                                 | Igual ao de cima; sessão expira após 90 dias sem uso                                                         |
| `POST /v1/auth/logout`          | Revoga a sessão                                                                                   | 204                                                                                                          |
| `GET /v1/auth/me`               | Conta logada                                                                                      | Nome, e-mail e papel                                                                                         |

Regras de segurança e consistência:

- O jogador se identifica pelo cabeçalho `X-Player-Id` (UUID v4 validado). Sem login, isso é uma identificação, não uma autenticação: serve para estatística e histórico, não para proteger nada valioso.
- Estrelas seguem o guia (seção 5), contando ajudas = `hints_used + letters_revealed`: 0 ajudas = 3 estrelas, 1 = 2, 2 ou mais = 1, revelada = 0. A sequência só quebra com `revealed` ou dia sem partida resolvida; pistas do arquivo não contam para ela.
- Limite de palpites com `@nestjs/throttler` (por exemplo, 30 por minuto por jogador e por IP) para impedir força bruta na resposta.
- "Hoje" é sempre calculado no servidor com o fuso `America/Sao_Paulo`, nunca pelo relógio do aparelho.
- O tempo da partida é `finished_at - started_at`, medido no servidor. Ele inclui o tempo em que o jogador saiu da aba, por isso as estatísticas usam mediana, não média.
- Documentação automática com `@nestjs/swagger` em `/docs`, e os DTOs vêm dos schemas Zod do `shared`.

## Front-end Next.js

O front usa App Router, pensado primeiro para celular. A pista chega renderizada no servidor, para abrir rápido, e o jogo em si é um componente de cliente que conversa com a API.

| Rota                | Conteúdo                                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `/`                 | Início: pista do dia em destaque, sequência, últimos dias e "Para hoje"                                     |
| `/acervo`           | Calendário do mês com as estrelas de cada charada já jogada (`/arquivo` redireciona)                        |
| `/charada/[numero]` | Tela de jogo (charada de hoje ou do arquivo): caixas, teclado, dicas, explicação e estatísticas ao terminar |
| `/como-jogar`       | Tipos de pista, indicadores e glossário de abreviações (conteúdo do guia em PDF)                            |
| `/estatisticas`     | Sequência atual e recorde, distribuição de estrelas, pistas jogadas                                         |
| `/admin`            | Painel interno: cadastrar, marcar trechos, revisar e agendar pistas                                         |
| `/privacidade`      | O que é guardado e para quê (LGPD)                                                                          |

Decisões de implementação:

- **Identidade:** na primeira visita o front gera um UUID e guarda em `localStorage` e num cookie. O cookie permite ao servidor saber o jogador na renderização das páginas pessoais (`/acervo`, `/conta`), que não vão para cache compartilhado.
- **Estado do jogo:** a API é a fonte da verdade. O front guarda uma cópia em `localStorage` para mostrar a partida instantaneamente ao reabrir, e sincroniza logo em seguida.
- **Chamadas:** TanStack Query, com tipos vindos do `shared`.
- **Cache da pista do dia:** `/` e `/charada/[numero]` são renderizadas sem dados do jogador, por isso pode ficar em cache curto (60 s) na CDN: não contém a resposta nem nada pessoal. O estado da partida é buscado no cliente. A troca à meia-noite acontece sozinha quando o cache expira.
- **Estilo:** Tailwind CSS. Identidade visual própria, sem copiar a do Minute Cryptic.
- **Compartilhar:** Web Share API no celular, cópia para a área de transferência no computador. O texto nunca contém a resposta.
- **Acessibilidade:** digitação pelo teclado físico, foco visível nas caixas, cores de destaque que não dependem só da cor (sublinhado para definição, por exemplo).
- **Painel admin:** fica no mesmo app, sob `/admin`, e abre só para contas com papel `admin`. O navegador chama `/admin/api/*` (route handlers do Next), que repassam a `/v1/admin` pela rede interna com o token da conta; quem confere o papel é a API. A chave de API fica para scripts internos. O ponto mais trabalhoso é a tela de marcar trechos (definição, indicador, matéria-prima) selecionando o texto da pista.

## Estatísticas do dia

Gravar cada partida como um registro e consultar com agregações é o jeito certo para esse volume. São necessários quatro ajustes para os números saírem confiáveis.

1. **Gravar o início, não só o fim.** A partida nasce quando o jogador abre a pista e é atualizada quando termina. Só assim dá para medir abandono, que é o melhor sinal de pista ruim.
2. **Uma partida por jogador por pista.** O `UNIQUE (player_id, clue_id)` impede que recarregar a página ou repetir a pista infle os números.
3. **Separar o dia do arquivo.** As estatísticas "do dia" contam só partidas com `from_archive = false`. Quem joga a pista semanas depois entra num número separado.
4. **Não agregar a cada acesso.** Com poucos milhares de partidas, a consulta direta é instantânea. Mesmo assim, vale gravar o resultado em `clue_daily_stats` a cada 5 minutos com `@nestjs/schedule`, e uma versão final quando o dia acaba. A tela do jogador lê só essa tabela.

| Para o jogador (após resolver)                             | Para a equipe editorial                                  |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| Quantas pessoas jogaram hoje                               | Taxa de abandono por pista                               |
| Percentual que resolveu sem revelar                        | Dificuldade real por tipo de truque                      |
| Distribuição de estrelas                                   | Em qual degrau de dica as pessoas travam                 |
| Mediana de tempo                                           | Pistas com menos de 30% de acerto, para revisão          |
| Palpites errados mais comuns (momento de exibir em aberto) | Palpites errados que revelam uma segunda resposta válida |

A consulta principal é uma só:

```sql
SELECT
  count(*)                                              AS players,
  count(*) FILTER (WHERE outcome = 'solved')            AS solved,
  count(*) FILTER (WHERE outcome = 'revealed')          AS revealed,
  count(*) FILTER (WHERE outcome IS NULL)               AS abandoned,
  avg(hints_used + letters_revealed)
    FILTER (WHERE outcome = 'solved')                   AS avg_hints,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY duration_ms)
    FILTER (WHERE outcome = 'solved')                   AS median_ms
FROM plays
WHERE clue_id = $1 AND from_archive = false;
```

"Abandonada" só faz sentido depois que o dia acaba; durante o dia, a mesma coluna significa "jogando agora".

## Identidade anônima e privacidade (LGPD)

O ID anônimo resolve o MVP sem login, mas deve ser tratado como dado pessoal: um identificador persistente ligado ao comportamento de alguém pode se enquadrar na LGPD. A estratégia é coletar o mínimo e deixar fácil apagar.

- **Sem IP no banco.** O IP só é usado em memória, para o limite de palpites.
- **Sem rastreadores de terceiros no MVP.** Para métricas de acesso, uma ferramenta sem cookies (Plausible ou Umami) dispensa banner de consentimento.
- **Botão "apagar meus dados"** em `/estatisticas`: remove o jogador, suas partidas e palpites, e gera um novo ID.
- **Página de privacidade** explicando o que é guardado (partidas e palpites) e para quê (estatísticas e histórico).
- **Estatísticas públicas só agregadas.** Nenhuma tela mostra dados de um jogador para outro.

Quem joga sem conta no celular e no computador vira dois jogadores, com duas sequências. Com conta, cada aparelho passa a usar o jogador da conta ao entrar, e as partidas anônimas daquele aparelho são unificadas (menos as de pistas que a conta já jogou). Ao sair, o aparelho volta a ser anônimo com um ID novo.

Antes de lançar publicamente, vale uma revisão rápida da política de privacidade por alguém da área jurídica.

## Infra, deploy, ambientes e CI

A recomendação para o MVP é usar plataformas gerenciadas e não administrar servidor: o Next.js na Vercel, e a API NestJS com o Postgres no Railway ou no Render. A alternativa mais barata em escala é uma VPS com Docker Compose, mas ela exige cuidar de backup e atualização.

| Ambiente | Onde                                          | Banco                                                          | Deploy          |
| -------- | --------------------------------------------- | -------------------------------------------------------------- | --------------- |
| Local    | `turbo dev`                                   | Postgres no `infra/docker-compose.yml`, com seed das 60 pistas | —               |
| Staging  | Preview da Vercel + serviço de staging da API | Banco próprio, cópia sem dados de jogadores                    | A cada PR       |
| Produção | Vercel + Railway/Render                       | Postgres gerenciado com backup diário                          | Merge na `main` |

Pipeline no GitHub Actions, por PR: lint, checagem de tipos, testes e build, tudo via Turborepo (só o que mudou roda). No deploy da API, `prisma migrate deploy` roda antes de subir a nova versão.

Operação:

- **Rotinas agendadas** dentro da API com `@nestjs/schedule`: atualizar `clue_daily_stats` a cada 5 minutos, fechar as estatísticas do dia à meia-noite e avisar quando houver menos de 30 pistas agendadas.
- **Uma instância só da API no MVP.** Com mais de uma, as rotinas rodariam em dobro; quando for escalar, proteja-as com `pg_advisory_lock`.
- **Monitoramento:** Sentry no front e na API, `/health` com verificação de uptime e um alerta se `/v1/clues/today` voltar vazio.

## Roadmap em fases

O jogo vai ao ar ao fim da fase 2, quando houver 60 pistas agendadas. Cada fase só termina quando o critério do seu portão for cumprido, não numa data fixa.

&#91;embedded content: roadmap · 4 fases, 3 portões\]

A tabela `plays` já nasce na fase 1, mesmo que as estatísticas só apareçam na fase 2. Assim, as partidas do teste com jogadores reais ficam gravadas e calibram a dificuldade das pistas. A escrita do estoque de pistas corre em paralelo desde a fase 0, porque é o caminho mais longo do projeto.

## Riscos e decisões em aberto

O maior risco do projeto não é técnico: é faltar pista boa. A stack escolhida é comum e bem documentada.

| Risco                                           | Impacto                                  | Mitigação                                                                          |
| ----------------------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------------------- |
| Estoque de pistas acaba                         | Dia sem pista, jogador perde a sequência | Lançar com 60 pistas, alerta abaixo de 30, pista reserva marcada para emergências  |
| Pista com duas respostas válidas                | Jogador acerta e o jogo diz que errou    | Revisão por duas pessoas; olhar os palpites errados mais comuns no primeiro dia    |
| Resposta vaza pelo front                        | Jogo perde a graça                       | Resposta só sai da API ao terminar a partida; teste automatizado garantindo isso   |
| Fuso horário errado                             | Pista troca na hora errada               | "Hoje" calculado só no servidor com `America/Sao_Paulo`; teste perto da meia-noite |
| Jogador perde a sequência ao trocar de aparelho | Frustração                               | Assumido no MVP; resolvido com contas na fase 3                                    |
| Painel de marcação de trechos atrasa            | Pistas cadastradas à mão no banco        | Começar com um formulário simples e trechos digitados; a seleção visual vem depois |

Decisões em aberto:

- [ ] Nome e domínio do jogo (checar no INPI e no Registro.br); o guia usa CRÍPTICA na capa e o repo usa `pista-do-dia`, ambos provisórios
- [ ] Prisma ou Drizzle (o plano assume Prisma)
- [ ] Vercel + Railway ou uma VPS única
- [ ] Estrelas de pista do arquivo entram na distribuição de `/estatisticas`? (O guia já define que elas aparecem no arquivo e não contam para a sequência.)
- [ ] Mostrar os palpites errados mais comuns logo após resolver ou só no dia seguinte?
