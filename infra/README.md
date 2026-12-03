# Infra

```text
infra/
├─ docker-compose.yml       pilha completa: postgres → migrate → api → web → caddy
├─ docker-compose.dev.yml   só o Postgres, para `pnpm dev` (projeto e volume separados)
├─ .env.example             modelo do infra/.env (segredos da pilha)
├─ docker/
│  ├─ api.Dockerfile        alvos `api` (servidor) e `migrate` (migrations + seed, roda e sai)
│  └─ web.Dockerfile        Next em modo standalone
├─ caddy/
│  ├─ Caddyfile             proxy reverso, HTTPS automático, bloqueio do admin, manutenção
│  └─ manutencao/           página "Estamos em reparo" e fontes (servidas pelo próprio Caddy)
└─ scripts/
   ├─ gerar-segredos.sh     cria infra/.env com segredos aleatórios
   ├─ manutencao.sh         liga/desliga a manutenção
   └─ smoke.sh              testa a pilha pelo Caddy (usado no CI)
```

## Desenvolvimento (`pnpm dev`)

```bash
pnpm db:up        # Postgres 16 em localhost:5434 (porta muda com CRIPTICA_DB_PORT)
pnpm db:migrate   # aplica as migrations
pnpm db:seed      # 60 pistas (30 dias atrás, 30 à frente) e contas admin/jogador; SEED_RECRIAR=true recarrega
pnpm db:down
```

## Pilha completa no Docker

```bash
pnpm stack:secrets   # uma vez: cria infra/.env (a API não sobe com segredo de exemplo)
pnpm stack:up        # build + sobe tudo; site em http://localhost
pnpm stack:logs
pnpm stack:down
```

Ordem de subida, garantida pelos `depends_on`:

1. **postgres** fica saudável (`pg_isready`).
2. **migrate** roda `prisma migrate deploy` (e o seed, se `SEED=true`) e sai.
3. **api** sobe quando o migrate termina sem erro; saudável quando `/health` responde.
4. **web** sobe quando a API está saudável.
5. **caddy** sobe por último. É o **único serviço com portas publicadas** (80 e 443).

| Caminho                     | Vai para                                 |
| --------------------------- | ---------------------------------------- |
| `/v1/*`, `/health`, `/docs` | api:4000                                 |
| `/v1/admin/*`               | 404 (só o Next chama, pela rede interna) |
| `/_manutencao/*`            | arquivos da página de manutenção         |
| todo o resto                | web:3000                                 |

Em produção, ponha o domínio em `SITE_ADDRESS` (ex.: `criptica.com.br`) e `PUBLIC_URL` (`https://criptica.com.br`) no `infra/.env`: o Caddy emite e renova o certificado sozinho. Desligue o `SEED`.

### Segredos

`JWT_SECRET`, `ADMIN_API_KEY` e `POSTGRES_PASSWORD` vêm do `infra/.env`. Em produção, a API se recusa a subir com valores curtos, `troque-*` ou `dev-*`.

O painel `/admin` não tem senha própria: abre para quem entra com uma conta de papel `admin` (a do seed, `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`). O navegador chama `/admin/api/*` no Next, que repassa à API pela rede interna com o token da conta; a API confere o papel.

### Manutenção

A página "Estamos em reparo" (`caddy/manutencao/index.html`) aparece de dois jeitos:

- **Sozinha**, durante deploy ou com o site/API fora do ar (o Caddy recebe 502/503/504).
- **Manual**: `pnpm stack:manutencao liga` (e `desliga`). Não reinicia nada.

O navegador recebe a página com 503 e `Retry-After: 60`; ela tenta de novo a cada 15 s e recarrega quando o site volta. Chamadas a `/v1/*` recebem JSON `{"code":"EM_MANUTENCAO"}`. As fontes são locais (licença OFL em `caddy/manutencao/assets/fontes/OFL.txt`), sem nenhuma requisição externa.

## Imagens publicadas (GHCR)

O workflow `.github/workflows/publicar.yml` publica três imagens em `ghcr.io/heitorvazeg/` a cada push na `main` que mexa em código ou nos Dockerfiles, a cada tag `v*` e quando disparado à mão na aba Actions:

| Imagem             | Dockerfile              | Alvo      |
| ------------------ | ----------------------- | --------- |
| `criptica-api`     | `docker/api.Dockerfile` | `api`     |
| `criptica-migrate` | `docker/api.Dockerfile` | `migrate` |
| `criptica-web`     | `docker/web.Dockerfile` | `web`     |

Tags: `latest` (última da `main`), `sha-<commit>` e, para a tag `v1.2.3`, `1.2.3` e `1.2`. O web é construído com `NEXT_PUBLIC_API_URL` vazio, ou seja, espera a API na mesma origem (atrás do Caddy).

```bash
docker pull ghcr.io/heitorvazeg/criptica-api:latest
```

Pacote novo nasce privado no GHCR. Para baixar sem login, torne cada imagem pública uma vez em _Package settings → Change visibility_. Enquanto for privada, `docker login ghcr.io` com um token que tenha `read:packages`.

## Outras hospedagens

As mesmas imagens servem para Railway, Render ou uma VPS. Ao separar os serviços:

- **Web**: `NEXT_PUBLIC_API_URL` (definida no build) e `API_URL`.
- **API**: `DATABASE_URL`, `WEB_URL`, `JWT_SECRET`, `ADMIN_API_KEY`, `TRUST_PROXY` (atrás de proxy). Health check: `GET /health`. Rode o alvo `migrate` antes de cada versão.
- **Uma instância da API só no MVP.** As rotinas agendadas (estatísticas a cada 5 min, fechamento à meia-noite, alerta de estoque) rodariam em dobro com mais de uma; ao escalar, proteja-as com `pg_advisory_lock`.

## Monitoramento (a configurar)

- Sentry no front e na API.
- Uptime em `/health` e alerta se `/v1/clues/today` voltar 404.
