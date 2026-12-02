#!/usr/bin/env bash
# Copia a vitrine para a pasta do site da GR Brands (GRB/solos) e lista o que
# mudou. NÃO publica: o deploy (npx wrangler deploy dentro de GRB) é um passo
# separado, depois de conferir a lista.
set -euo pipefail
ORIGEM="$(cd "$(dirname "$0")" && pwd)"
GRB="${GRB:-$HOME/Downloads/GRB (2)/GRB}"
DESTINO="$GRB/solos"
[ -d "$GRB" ] || { echo "não achei a pasta do site: $GRB" >&2; exit 1; }
mkdir -p "$DESTINO"
rsync -a --delete --itemize-changes \
  --exclude testes/ --exclude node_modules/ --exclude 'package*.json' \
  --exclude publicar.sh --exclude .gitignore \
  "$ORIGEM/" "$DESTINO/" | grep -v '^\.d' | sed 's#^#solos/ #' || true
echo "Pronto em $DESTINO. Confira a lista e só então rode o deploy dentro de GRB."
