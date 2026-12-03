# Decisões

O que já foi decidido e vale como regra, técnica e de negócio. Cada item diz onde a regra é garantida (código ou teste) ou detalhada (documento).

- **Mudou uma decisão?** Atualize este arquivo, o documento que a detalha e o código no mesmo PR.
- **Ainda não decidido** não entra aqui: fica em "Decisões em aberto" no [plano técnico](plano-tecnico.md#riscos-e-decisões-em-aberto). Quando for decidido, sai de lá e entra aqui.

## Produto e regras do jogo

| Decisão                                                                                                                       | Onde                                                    |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Uma charada por dia, trocada à meia-noite de Brasília (`America/Sao_Paulo`). "Hoje" é calculado só no servidor.               | `packages/shared/src/regras.ts` (`FUSO_JOGO`, `hoje()`) |
| Jogar não exige conta: o jogador é um UUID anônimo gerado no navegador. A conta (e-mail e senha) é opcional.                  | Plano, "Identidade anônima"                             |
| Palpites ilimitados, só certo ou errado, sem cor por letra. Palpite com número errado de letras é recusado (422) e não conta. | `TAMANHO_ERRADO` em `packages/shared/src/erros.ts`      |
| Acentos, cedilha, hífens e espaços são ignorados na resposta: "Guarda-chuva" = "GUARDACHUVA".                                 | `packages/shared/src/normalizar.ts`                     |
| Escada de 3 dicas (definição, truque, matéria-prima), abertas em qualquer ordem; letra revelada a qualquer momento.           | Guia, seção 5; `apps/api/src/modules/play/dicas.ts`     |
| Estrelas pelo total de ajudas (dicas + letras): 0 = 3 estrelas, 1 = 2, 2 ou mais = 1, resposta revelada = 0.                  | `estrelas()` em `packages/shared/src/regras.ts`         |
| A sequência continua quando a charada do dia é resolvida, com ou sem ajuda; quebra ao revelar ou pular o dia.                 | Guia, seção 5                                           |
| Charadas do arquivo mantêm as estrelas, mas não contam para a sequência nem para as estatísticas do dia.                      | `plays.from_archive`, definido pelo servidor            |
| Uma partida por jogador por charada; recarregar a página retoma a mesma.                                                      | `UNIQUE (player_id, clue_id)` em `plays`                |
| Estatísticas do dia só aparecem para quem terminou a partida, e só agregadas.                                                 | `ESTATISTICA_BLOQUEADA`                                 |
| O compartilhamento nunca contém a resposta.                                                                                   | Guia, seção 5                                           |
| Respostas das charadas de ensino do "Como jogar" não podem ser usadas no jogo.                                                | `RESPOSTA_DE_ENSINO` em `admin.service.ts`              |
| Na interface o termo é "charada"; no código, no banco e na API continua `clue`/pista.                                         | —                                                       |

## Conteúdo e processo editorial

| Decisão                                                                                                                                                        | Onde                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Fluxo: `draft` → `review` (2 pessoas resolvem sem ver a resposta) → `approved` → `scheduled`. "Publicada" é derivada de `publish_date <= hoje`, não é gravada. | Guia, seção 7; enum `status` no Prisma     |
| Só charadas `scheduled` vão ao ar e entram nas estatísticas.                                                                                                   | `clue.service.ts`, `stats.service.ts`      |
| Nunca duas charadas no mesmo dia.                                                                                                                              | `UNIQUE (publish_date)` em `clues`         |
| Dificuldade 1–3 pelo calendário: seg/ter fácil, qua/qui médio, sex a dom difícil.                                                                              | Guia, seção 7                              |
| Lançamento com no mínimo 60 charadas agendadas; nunca menos de 30 de estoque (a API avisa todo dia às 9h).                                                     | `verificarEstoque()` em `admin.service.ts` |
| Resposta entre 3 e 10 letras; homófonos só se valem para o Brasil inteiro; nomes próprios só muito conhecidos; marcas nunca.                                   | Guia, seção 3                              |

## Arquitetura e stack

| Decisão                                                                                                                                         | Onde                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Monorepo pnpm + Turborepo: `apps/web` (Next.js, App Router), `apps/api` (NestJS), `packages/shared`, `packages/db`, `packages/config`.          | `README.md`                        |
| TypeScript strict nos dois apps; Zod no `shared` valida no front e na API.                                                                      | `packages/shared/src/schemas.ts`   |
| Prisma como ORM; consultas de estatística em SQL puro (`$queryRaw`).                                                                            | `packages/db/prisma/schema.prisma` |
| A API é a única dona da verdade (resposta, dicas, tempo). O Postgres só é acessado por ela.                                                     | Plano, "API NestJS"                |
| Mudança de contrato entra primeiro em `packages/shared`; API e web mudam no mesmo PR.                                                           | —                                  |
| Nomes de tabelas, colunas e rotas em inglês; interface, domínio, comentários e docs em português.                                               | —                                  |
| Toda resposta de erro tem um `code` estável, e o front decide pelo código, nunca pela mensagem. Códigos só são acrescentados, nunca renomeados. | `packages/shared/src/erros.ts`     |
| Schema muda sempre por migration nova do Prisma; migration já aplicada não se edita.                                                            | `packages/db/prisma/migrations/`   |
| Uma instância da API no MVP (as rotinas agendadas rodariam em dobro).                                                                           | Plano, "Infra"                     |

## Segurança e privacidade

| Decisão                                                                                                                                                                                                                                          | Onde                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| A resposta e a explicação só saem da API quando a partida termina (acerto ou revelação).                                                                                                                                                         | E2E `apps/api/test/resposta-nao-vaza.e2e-spec.ts`                    |
| `answer_norm` é gravada só pela API com `normalizar()`, nunca à mão.                                                                                                                                                                             | `admin.service.ts`                                                   |
| Limite de 30 palpites por minuto por jogador e IP; login e cadastro, 10 por minuto e 50 por hora.                                                                                                                                                | `play.controller.ts`, `auth.controller.ts`                           |
| Access token de 15 min; sessão (refresh) expira após 90 dias sem uso; senha com bcrypt custo 12. Login com e-mail inexistente e com senha errada dão a mesma resposta.                                                                           | `apps/api/src/auth/auth.constants.ts`, `credenciais.ts`              |
| A API recusa subir com segredo curto ou de exemplo.                                                                                                                                                                                              | `apps/api/src/core/config/segredos.ts`                               |
| O painel `/admin` abre só para conta com papel `admin`, sem senha própria. O navegador chama `/admin/api/*` no Next, que repassa a `/v1/admin` com o token da conta; a API confere o papel. O Caddy responde 404 para `/v1/admin` vindo de fora. | `apps/web/src/app/admin/api/`, `AdminGuard`, `infra/caddy/Caddyfile` |
| Sem IP no banco (só em memória, para os limites); sem rastreadores de terceiros.                                                                                                                                                                 | Plano, "LGPD"                                                        |
| "Apagar meus dados" remove o jogador, as partidas e os palpites.                                                                                                                                                                                 | `DELETE /v1/players/me`                                              |
| Segredos só em `.env` e `infra/.env`, nunca no repositório.                                                                                                                                                                                      | `.gitignore`, `infra/scripts/gerar-segredos.sh`                      |

## Infra e CI

| Decisão                                                                                                     | Onde                             |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Pilha Docker: postgres → migrate → api → web, atrás do Caddy, que é o único serviço exposto.                | `infra/docker-compose.yml`       |
| `prisma migrate deploy` roda antes de cada versão da API (imagem `migrate`).                                | `infra/docker/api.Dockerfile`    |
| O web é construído com `NEXT_PUBLIC_API_URL` vazio: a API fica na mesma origem, atrás do Caddy.             | `infra/docker/web.Dockerfile`    |
| CI separado por app (`ci-api`, `ci-web`) e um geral (formatação e pilha Docker com smoke test).             | `.github/workflows/`             |
| Push na `main` e tags `v*` publicam as imagens `criptica-api`, `criptica-migrate` e `criptica-web` no GHCR. | `.github/workflows/publicar.yml` |

## Fluxo de trabalho

| Decisão                                                                                                                                                                      | Onde                               |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Tudo entra por PR, um por funcionalidade, com o template preenchido; nada direto na `main`.                                                                                  | `.github/pull_request_template.md` |
| Commits em Conventional Commits, em português, com escopo: `feat(web):`, `fix(api):`, `docs:`, `ci:`.                                                                        | Histórico do git                   |
| Código e conteúdo sob licença própria não comercial: ver, estudar e uso pessoal/recreativo liberados; uso comercial, hospedagem pública e redistribuição só com autorização. | `LICENSE`                          |
| Mudou o schema ou a estrutura da API: atualize e renderize de novo o diagrama correspondente.                                                                                | `docs/diagramas/README.md`         |
