# Imagem da API (Railway, Render ou VPS). Build a partir da raiz do repositório:
#   docker build -f infra/docker/api.Dockerfile -t criptica-api .
FROM node:22-alpine AS base
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm turbo build --filter=@criptica/api...
RUN pnpm deploy --filter=@criptica/api --prod --legacy /out

FROM base AS runtime
ENV NODE_ENV=production
COPY --from=build /out /app
COPY --from=build /app/packages/db/prisma /app/prisma
EXPOSE 4000
# Migrations antes de subir a nova versão (plano: "prisma migrate deploy roda antes")
CMD ["sh", "-c", "npx prisma migrate deploy --schema prisma/schema.prisma && node dist/main"]
