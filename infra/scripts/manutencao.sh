#!/usr/bin/env sh
# Liga ou desliga o modo manutenção no Caddy (sem reiniciar nada).
#   sh infra/scripts/manutencao.sh liga|desliga|status
# Com ele ligado, o site mostra infra/caddy/manutencao/index.html e a API responde
# 503 EM_MANUTENCAO. Durante um deploy, a página aparece sozinha (sem precisar ligar).
set -eu
FLAG="$(dirname "$0")/../caddy/manutencao/ATIVA"
case "${1:-status}" in
  liga) date -u +%FT%TZ > "$FLAG"; echo "Manutenção LIGADA." ;;
  desliga) rm -f "$FLAG"; echo "Manutenção desligada." ;;
  status) [ -f "$FLAG" ] && echo "Ligada desde $(cat "$FLAG")." || echo "Desligada." ;;
  *) echo "Uso: $0 liga|desliga|status"; exit 1 ;;
esac
