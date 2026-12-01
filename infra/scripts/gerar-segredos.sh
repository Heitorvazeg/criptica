#!/usr/bin/env sh
# Cria infra/.env a partir do infra/.env.example, trocando cada "troque-*" por um valor aleatório.
# Não sobrescreve um infra/.env existente (use --forcar para recriar; o banco existente
# continuaria com a senha antiga).
set -eu
DIR="$(cd "$(dirname "$0")/.." && pwd)"
DESTINO="$DIR/.env"

if [ -f "$DESTINO" ] && [ "${1:-}" != "--forcar" ]; then
  echo "infra/.env já existe. Nada feito (use --forcar para recriar)."
  exit 0
fi

aleatorio() { od -An -N32 -tx1 /dev/urandom | tr -d ' \n'; }

: > "$DESTINO"
while IFS= read -r linha || [ -n "$linha" ]; do
  case "$linha" in
    *=troque-*) echo "${linha%%=*}=$(aleatorio)" >> "$DESTINO" ;;
    *) echo "$linha" >> "$DESTINO" ;;
  esac
done < "$DIR/.env.example"
chmod 600 "$DESTINO"
echo "infra/.env criado com segredos novos."
