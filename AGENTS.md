# AGENTS.md

Críptica: jogo diário de charadas crípticas em português. Monorepo pnpm + Turborepo.

- `apps/web`: Next.js (App Router) e Tailwind
- `apps/api`: NestJS (`modules/clue`, `play`, `stats`, `admin`, `health`; `auth`; `core`; `common`)
- `packages/shared`: contrato da API (schemas Zod, DTOs, códigos de erro) e regras (`normalizar()`, `estrelas()`, `hoje()`)
- `packages/db`: Prisma (schema, migrations, seed com 60 charadas)
- `infra`: Docker Compose, Dockerfiles, Caddy e scripts

## Antes de mudar algo

Leia **`docs/decisoes.md`**. Ele reúne o que já foi decidido e vale como regra: jogo, conteúdo, arquitetura, segurança, infra e fluxo de trabalho. Detalhes ficam em `docs/plano-tecnico.md` e `docs/guia-pistas-cripticas.md`.

Se uma tarefa pedir para quebrar uma regra de lá, pergunte antes. Se a regra mudar, atualize o `decisoes.md` no mesmo PR.

## Comandos

```bash
pnpm install
pnpm db:up && pnpm db:migrate && pnpm db:seed    # Postgres de dev com as charadas
pnpm dev                                         # web :3000, API :4000 (/docs)

pnpm turbo lint typecheck test build --filter=@criptica/api...   # ou @criptica/web...
pnpm --filter @criptica/api test:e2e             # precisa do banco com seed
pnpm prettier --check .
pnpm stack:up                                    # pilha completa atrás do Caddy (pnpm stack:secrets antes)
```

Antes de dar algo por pronto, rode o filtro do app que mudou (o `...` inclui os pacotes de que ele depende).

## Convenções

- Interface, docs, commits, PRs e comentários em português. Nomes de tabelas, colunas e rotas em inglês. Na interface é "charada"; no código, `clue`/pista.
- Branch `feat/…`, `fix/…`, `docs/…`, `ci/…`; nada direto na `main`. Commits em Conventional Commits com escopo (`feat(web): …`). PR com o `.github/pull_request_template.md` preenchido.
- Mudou código, schema, rotas, regras, infra ou CI: use o agente `revisor-docs` (`.claude/agents/revisor-docs.md`) para conferir toda a documentação antes do PR.
