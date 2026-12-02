# API NestJS. Contexto de build: raiz do repositório.
#   docker build -f infra/docker/api.Dockerfile --target api .
# Alvos: "api" (servidor) e "migrate" (migrations + seed opcional, roda uma vez e sai).

FROM node:22-alpine AS base
# openssl: exigido pelo motor do Prisma no Alpine
RUN apk add --no-cache openssl libc6-compat && corepack enable
ENV TURBO_TELEMETRY_DISABLED=1
WORKDIR /repo

# 1. Recorta o monorepo só com o que a API usa (api, shared, db, config)
FROM base AS prune
COPY . .
RUN pnpm dlx turbo@2.11.13 prune @criptica/api --docker

# 2. Instala dependências (camada em cache enquanto o lockfile não muda) e compila
FROM base AS build
COPY --from=prune /repo/out/json/ .
RUN pnpm install --frozen-lockfile
COPY --from=prune /repo/out/full/ .
RUN pnpm turbo build --filter=@criptica/api

# 3a. Migrations: prisma migrate deploy e, se SEED=true, a carga inicial (pistas e contas)
FROM build AS migrate
WORKDIR /repo/packages/db
ENV SEED=false
CMD ["sh", "-c", "pnpm exec prisma migrate deploy && if [ \"$SEED\" = \"true\" ]; then pnpm exec tsx prisma/seed.ts; fi"]

# 3b. Servidor
FROM build AS api
ENV NODE_ENV=production API_PORT=4000
WORKDIR /repo/apps/api
USER node
EXPOSE 4000
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:4000/health || exit 1
CMD ["node", "dist/main"]
