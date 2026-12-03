#!/usr/bin/env sh
# Testa a pilha do docker-compose pelo Caddy (único ponto de entrada).
#   BASE=http://localhost sh infra/scripts/smoke.sh
set -eu
BASE="${BASE:-http://localhost}"
falhas=0

espera() { # código esperado, caminho
  codigo=$(curl -s -o /dev/null -w '%{http_code}' "$BASE$2" || true)
  if [ "$codigo" = "$1" ]; then echo "ok   $1 $2"; else echo "FALHA $2: esperado $1, veio $codigo"; falhas=$((falhas + 1)); fi
}

# aguarda o Caddy responder (até 60 s)
i=0; until curl -sf -o /dev/null "$BASE/health"; do i=$((i + 1)); [ $i -gt 30 ] && break; sleep 2; done

espera 200 /health
espera 200 /v1/clues/today
espera 200 /
espera 200 /charada/1
espera 200 /docs
espera 404 /v1/admin/clues   # admin da API não sai pelo Caddy
espera 200 /admin                 # página do painel (sem dados)
espera 401 /admin/api/clues       # dados do painel exigem conta admin
espera 401 /v1/auth/me       # conta exige token
espera 200 /entrar
espera 200 /_manutencao/fontes/literata-latin-400-normal.woff2

# a resposta não vaza na pista do dia
if curl -s "$BASE/v1/clues/today" | grep -qiE '"answer|answerNorm|explanation'; then
  echo "FALHA: /v1/clues/today expõe a resposta"; falhas=$((falhas + 1))
else echo "ok   charada do dia sem resposta"; fi

# a home mostra a pista do dia (renderizada no servidor, via rede interna)
texto=$(curl -s "$BASE/v1/clues/today" | sed -n 's/.*"text":"\([^"]*\)".*/\1/p')
if [ -n "$texto" ] && curl -s "$BASE/" | grep -qF "$texto"; then echo "ok   home mostra a charada do dia"
else echo "FALHA: home não mostra a charada do dia"; falhas=$((falhas + 1)); fi

[ $falhas -eq 0 ] && echo "Tudo certo." || { echo "$falhas falha(s)."; exit 1; }
