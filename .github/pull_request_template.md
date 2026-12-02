## Contexto

Problema, motivação e item relacionado (seção do guia ou do plano técnico, issue).

## Solução e alterações

Comportamento implementado, componentes afetados (`apps/web`, `apps/api`, `packages/*`, `infra`) e decisões relevantes.

## Como validar

Passos, comandos rodados e resultado esperado.

## Testes realizados

- [ ] Unitários
- [ ] E2E da API (contra o Postgres de desenvolvimento)
- [ ] Pilha Docker (`pnpm stack:up` e smoke test pelo Caddy)
- [ ] Manuais
- [ ] Regressão
- [ ] Não se aplica — por quê:

## Impactos e riscos

Banco/migration ou seed, contrato da API (`packages/shared`), regras do jogo (estrelas, dicas, data do dia no fuso do jogo), autenticação e papéis, segurança e segredos, Caddy/deploy, desempenho.

## Documentação

- [ ] `docs/plano-tecnico.md` / `docs/guia-pistas-cripticas.md`
- [ ] READMEs (`README.md`, `infra/README.md`)
- [ ] Diagramas em `docs/diagramas/` (`.puml` renderizado junto)
- [ ] Não se aplica
