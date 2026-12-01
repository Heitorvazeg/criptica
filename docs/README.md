# Documentação

| Arquivo                                                | O que é                                                                                                             |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| [plano-tecnico.md](plano-tecnico.md)                   | Plano técnico do MVP: escopo, arquitetura, modelo de dados, API, front, estatísticas, LGPD, infra e roadmap         |
| [guia-pistas-cripticas.md](guia-pistas-cripticas.md)   | Essência de domínio do guia em texto: glossário, tipos, indicadores, dicas, pontuação, processo editorial           |
| [guia-pistas-cripticas.pdf](guia-pistas-cripticas.pdf) | Guia de design do jogo: anatomia da pista, tipos, sistema de dicas, processo editorial e banco inicial de 20 pistas |
| [identidade-visual.html](identidade-visual.html)       | Proposta de identidade visual (abra no navegador): cores, fontes, logo, início, tela de jogo e voz                  |

Quando uma decisão mudar, atualize o documento aqui e o código no mesmo PR.

## Onde cada decisão vive no código

| Decisão                    | Arquivo                                                       |
| -------------------------- | ------------------------------------------------------------- |
| Normalização da resposta   | `packages/shared/src/normalizar.ts`                           |
| Estrelas, fuso de Brasília | `packages/shared/src/regras.ts`                               |
| Tipos de pista e schemas   | `packages/shared/src/schemas.ts`                              |
| Tabelas                    | `packages/db/prisma/schema.prisma`                            |
| As 20 pistas do guia       | `packages/db/prisma/pistas-guia.ts`                           |
| Escada de dicas            | `apps/api/src/play/dicas.ts`                                  |
| Consulta das estatísticas  | `apps/api/src/stats/stats.service.ts`                         |
| Cores e fontes             | `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx` |
