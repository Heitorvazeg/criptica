# Diagramas

Fontes em PlantUML (`.puml`), com SVG e PNG renderizados ao lado.

| Pasta          | Diagrama                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------- |
| `componentes/` | Componentes: Caddy, web, api (core, common, auth, modules, database), Postgres e pacotes do monorepo |
| `er/`          | Modelo entidade-relacionamento do Postgres (espelha `packages/db/prisma/schema.prisma`)              |
| `_estilo/`     | Cores e fontes compartilhadas, tiradas da identidade visual                                          |

## Renderizar de novo

Na pasta `docs/diagramas`, sem instalar nada além do Docker:

```sh
docker run --rm -u $(id -u):$(id -g) -e _JAVA_OPTIONS=-Duser.home=/tmp -v "$PWD":/data -w /data plantuml/plantuml:1.2024.7 \
  -tsvg -charset UTF-8 componentes/componentes.puml er/er.puml
docker run --rm -u $(id -u):$(id -g) -e _JAVA_OPTIONS=-Duser.home=/tmp -v "$PWD":/data -w /data plantuml/plantuml:1.2024.7 \
  -tpng -charset UTF-8 componentes/componentes.puml er/er.puml
```

Ao mudar o `schema.prisma` ou a estrutura da API, atualize o `.puml` correspondente e renderize de novo.
