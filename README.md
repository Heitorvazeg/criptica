# CRÍPTICA (nome provisório)

Jogo diário de pistas crípticas em português: uma pista por dia, dicas progressivas, explicação no final e arquivo das pistas anteriores.

A documentação de produto e técnica está em [`docs/`](docs/README.md).

## Estrutura

```text
criptica/
├─ apps/
│  ├─ web/          Next.js (App Router) + Tailwind: início, jogo, arquivo, estatísticas, admin
│  └─ api/          NestJS: pista do dia, partidas, dicas, palpites, estatísticas, admin, health
├─ packages/
│  ├─ shared/       tipos, schemas Zod, normalizar(), estrelas(), hoje() — usados pelos dois apps
│  ├─ db/           schema Prisma, migrations e seed com as 20 pistas do guia
│  └─ config/       tsconfig, ESLint e Prettier compartilhados
├─ docs/            plano técnico, guia de pistas, identidade visual
├─ infra/           docker-compose (Postgres local), Dockerfile da API, notas de deploy
└─ .github/         CI
```

## Rodando local

Requisitos: Node 22+, pnpm 10 (`corepack enable`), Docker.

```bash
pnpm install
cp .env.example .env                    # API e banco
cp .env.example apps/web/.env.local     # Next
pnpm db:up && pnpm db:migrate && pnpm db:seed
pnpm dev                                # web em :3000, API em :4000 (docs em :4000/docs)
```

## Comandos

| Comando                                      | O que faz                                                 |
| -------------------------------------------- | --------------------------------------------------------- |
| `pnpm dev`                                   | Sobe web, API e o build em watch dos pacotes              |
| `pnpm build` / `lint` / `typecheck` / `test` | Rodam em todo o monorepo via Turborepo                    |
| `pnpm --filter @criptica/api test:e2e`       | Testa que a resposta não vaza (precisa do banco com seed) |
| `pnpm --filter @criptica/web test:e2e`       | Fluxo principal no navegador (Playwright)                 |
| `pnpm db:studio`                             | Abre o Prisma Studio                                      |

## Convenções

- Conventional Commits, `main` protegida, um PR por funcionalidade.
- Código em inglês nos nomes do banco e da API (padrão do ecossistema); regras de domínio, comentários e interface em português.
- `answer_norm` é sempre gravada pela API com `normalizar()`.
- A resposta só sai da API quando a partida termina.
