#!/usr/bin/env bash
# Compila o tema GTK da solOS a partir do adw-gtk3 (LGPL-2.1).
#
# Ferramenta de quem mantém o projeto, não do instalador: o resultado já
# vai versionado em assets/themes/, então quem instala a solOS não precisa
# de Sass nem de Node. Rode de novo só para atualizar o adw-gtk3.
#
#   tools/gtk.sh <caminho-do-adw-gtk3> <caminho-do-sass>
#
# O que muda em relação ao adw-gtk3 original: só os raios (mais
# generosos, na linha da One UI) e, por cima do CSS compilado, a camada
# de cor e de detalhe da solOS (assets/themes/sol-*.css).
set -euo pipefail
ADW=${1:?caminho do adw-gtk3}
SASS=${2:?caminho do executável sass}
AQUI=$(cd "$(dirname "$0")/.." && pwd)
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

cp -r "$ADW/src" "$TMP/src"
sed -i \
  -e 's/^\$button_radius: .*/$button_radius: 10px;/' \
  -e 's/^\$menu_radius: .*/$menu_radius: 10px;/' \
  -e 's/^\$card_radius: .*/$card_radius: 16px;/' \
  -e 's/^\$check_radius: .*/$check_radius: 6px;/' \
  "$TMP/src/sass/_settings.scss"

for variante in solOS solOS-Escuro; do
  D="$AQUI/assets/themes/$variante"
  rm -rf "$D/gtk-3.0"
  mkdir -p "$D/gtk-3.0"
  cp -r "$TMP/src/assets" "$D/gtk-3.0/assets"
  if [ "$variante" = solOS ]; then
    "$SASS" --no-source-map "$TMP/src/sass/gtk.scss" "$D/gtk-3.0/adw.css"
    "$SASS" --no-source-map "$TMP/src/sass/gtk-dark.scss" "$D/gtk-3.0/adw-dark.css"
    printf '@import url("adw.css");\n@import url("../../solOS-comum/sol-claro.css");\n@import url("../../solOS-comum/sol.css");\n' > "$D/gtk-3.0/gtk.css"
    printf '@import url("adw-dark.css");\n@import url("../../solOS-comum/sol-escuro.css");\n@import url("../../solOS-comum/sol.css");\n' > "$D/gtk-3.0/gtk-dark.css"
  else
    "$SASS" --no-source-map "$TMP/src/sass/gtk-dark.scss" "$D/gtk-3.0/adw.css"
    printf '@import url("adw.css");\n@import url("../../solOS-comum/sol-escuro.css");\n@import url("../../solOS-comum/sol.css");\n' > "$D/gtk-3.0/gtk.css"
  fi
done
cp "$ADW/LICENSE" "$AQUI/assets/themes/LICENSE-adw-gtk3"
echo "adw-gtk3 $(git -C "$ADW" describe --tags 2>/dev/null || echo '?') compilado em assets/themes/"
