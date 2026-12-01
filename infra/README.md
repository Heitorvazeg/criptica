# Infra

## Local

```bash
pnpm db:up        # Postgres 16 em localhost:5434 (porta muda com CRIPTICA_DB_PORT) (docker-compose.yml)
pnpm db:migrate   # aplica as migrations
pnpm db:seed      # carrega as 20 pistas do guia
pnpm db:down
```

## Ambientes (plano técnico)

| Ambiente | Web               | API + banco                                                                | Deploy          |
| -------- | ----------------- | -------------------------------------------------------------------------- | --------------- |
| Local    | `pnpm dev`        | Postgres do `docker-compose.yml`                                           | —               |
| Staging  | Preview da Vercel | Serviço de staging no Railway/Render, banco próprio sem dados de jogadores | A cada PR       |
| Produção | Vercel            | Railway/Render com Postgres gerenciado e backup diário                     | Merge na `main` |

### Web (Vercel)

- Root directory: `apps/web`. A Vercel detecta o Turborepo e roda `turbo build --filter=@criptica/web`.
- Variáveis: `NEXT_PUBLIC_API_URL`, `API_URL`, `ADMIN_API_KEY`, `ADMIN_PASSWORD`.

### API (Railway ou Render)

- Imagem: `infra/docker/api.Dockerfile` (contexto na raiz do repositório).
- O container roda `prisma migrate deploy` antes de subir.
- Variáveis: `DATABASE_URL`, `WEB_URL`, `ADMIN_API_KEY`, `API_PORT`.
- Health check: `GET /health`.
- **Uma instância só no MVP.** As rotinas agendadas (estatísticas a cada 5 min, fechamento à meia-noite, alerta de estoque) rodariam em dobro com mais de uma; ao escalar, proteja-as com `pg_advisory_lock`.

### Monitoramento (a configurar)

- Sentry no front e na API.
- Uptime em `/health` e alerta se `/v1/clues/today` voltar 404.
