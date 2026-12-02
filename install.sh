#!/usr/bin/env bash
# =====================================================================
#  solOS: instalador
#
#  Transforma um Debian 13 (trixie) recém-instalado, SEM ambiente
#  gráfico, na solOS. Rode como root, com internet:
#
#      sudo ./install.sh
#
#  Opções:
#      --sem-firmware    não instala firmware e drivers não livres
#      --sem-usuarios    não aplica a configuração nos usuários que já
#                        existem (só nos novos, via /etc/skel)
#      --chroot          modo de teste: pula serviços e o GRUB
#      --sem-pacotes     não mexe no apt (a ISO já traz os pacotes)
#      --iso             dentro da construção da ISO: serviços sim, GRUB não
#
#  O script pode rodar de novo sem estragar nada: cada passo confere o
#  que já foi feito.
# =====================================================================
set -euo pipefail

NOME="solOS"                      # o nome do sistema, num lugar só
VERSAO="0.1"
AQUI=$(cd "$(dirname "$0")" && pwd)
A="$AQUI/assets"
FIRMWARE=1; USUARIOS=1; CHROOT=0; PACOTES_APT=1; ISO=0
for arg in "$@"; do
  case "$arg" in
    --sem-firmware) FIRMWARE=0 ;;
    --sem-usuarios) USUARIOS=0 ;;
    --chroot) CHROOT=1 ;;
    --sem-pacotes) PACOTES_APT=0 ;;
    --iso) ISO=1; PACOTES_APT=0; USUARIOS=0 ;;
    -h|--help) sed -n '2,20p' "$0"; exit 0 ;;
    *) echo "opção desconhecida: $arg" >&2; exit 2 ;;
  esac
done

# Versões exatas dos temas de terceiros (reprodutível: o mesmo commit
# que foi testado e fotografado).
CUTEFISH_ICONES=79e9253
COLLOID=ceac6608ecd0e40025cbc2ebbd32bf0e0f4ebc6a

passo() { printf '\n\033[1;38;2;228;50;42m●\033[0m \033[1m%s\033[0m\n' "$*"; }
nota()  { printf '  %s\n' "$*"; }

# ---------------------------------------------------------------------
passo "Conferindo o terreno"
[ "$(id -u)" -eq 0 ] || { echo "Rode como root (sudo ./install.sh)." >&2; exit 1; }
. /etc/os-release
if [ "${VERSION_CODENAME:-}" != trixie ]; then
  echo "A $NOME foi feita sobre o Debian 13 (trixie); este sistema é ${PRETTY_NAME:-desconhecido}." >&2
  exit 1
fi
[ "$(dpkg --print-architecture)" = amd64 ] || { echo "Só amd64 por enquanto." >&2; exit 1; }
export DEBIAN_FRONTEND=noninteractive

# ---------------------------------------------------------------------
if [ "$PACOTES_APT" -eq 1 ]; then
passo "Repositórios do Debian (main, contrib, non-free-firmware)"
if [ -f /etc/apt/sources.list.d/debian.sources ]; then
  sed -i -E 's/^(Components:).*/\1 main contrib non-free non-free-firmware/' /etc/apt/sources.list.d/debian.sources
elif [ -f /etc/apt/sources.list ]; then
  sed -i -E '/^deb /{/non-free-firmware/!s/ main( |$)/ main contrib non-free non-free-firmware\1/}' /etc/apt/sources.list
fi
apt-get update

# ---------------------------------------------------------------------
passo "Pacotes do desktop (sem recomendados: só o que foi escolhido)"
mapfile -t PACOTES < <(grep -vE '^\s*(#|$)' "$AQUI/packages/desktop.list")
if [ "$FIRMWARE" -eq 1 ]; then
  PACOTES+=(firmware-linux firmware-iwlwifi firmware-sof-signed firmware-realtek
            intel-media-va-driver-non-free intel-microcode amd64-microcode)
fi
[ "$CHROOT" -eq 0 ] && PACOTES+=(plymouth plymouth-themes)
apt-get install -y --no-install-recommends "${PACOTES[@]}"
fi

# ---------------------------------------------------------------------
passo "Ícones: Cutefish (o tema da CutefishOS) sobre o Colloid, ambos GPL-3.0"
OBRA=$(mktemp -d)
trap 'rm -rf "$OBRA"' EXIT
baixar() {  # baixar <repo> <commit> <destino>
  # Na construção da ISO, as fontes já vêm em $SOLOS_FONTES (sem rede no meio)
  local local_="${SOLOS_FONTES:-}/${1#*/}"
  if [ -n "${SOLOS_FONTES:-}" ] && [ -d "$local_" ]; then
    cp -a "$local_" "$3"
  else
    git -c advice.detachedHead=false clone --quiet --filter=blob:none "https://github.com/$1" "$3"
    git -C "$3" checkout --quiet "$2"
  fi
}
# Colloid: a base de onde o Cutefish nasceu; cobre tudo o que ele não cobre
if [ ! -f /usr/share/icons/Colloid-Light/index.theme ]; then
  baixar vinceliuice/Colloid-icon-theme "$COLLOID" "$OBRA/colloid"
  (cd "$OBRA/colloid" && ./install.sh -d /usr/share/icons)
else
  nota "Colloid já instalado"
fi
# Cutefish: o mesmo azulejo arredondado em todos os apps. Instalado como o
# CMake dele faria: o conteúdo de src/ e de links/ na mesma pasta.
if [ ! -f /usr/share/icons/Cutefish/index.theme ]; then
  baixar cutefishos/icons "$CUTEFISH_ICONES" "$OBRA/cutefish"
  install -d /usr/share/icons/Cutefish
  cp -a "$OBRA/cutefish/src/." /usr/share/icons/Cutefish/
  cp -a "$OBRA/cutefish/links/." /usr/share/icons/Cutefish/
  # herda do Colloid (o original herda do Breeze, que a solOS não instala)
  sed -i 's/^Inherits=.*/Inherits=Colloid-Light,Adwaita,hicolor/' /usr/share/icons/Cutefish/index.theme
  gtk-update-icon-cache -q -f /usr/share/icons/Cutefish || true
else
  nota "Cutefish já instalado"
fi
# solOS: um tema que só aponta nomes. Os apps do XFCE (e o Escritor) vestem
# o ícone Cutefish equivalente; nenhum desenho de outra família se mistura.
for t in solOS solOS-Escuro; do
  rm -rf "/usr/share/icons/$t"
  install -d "/usr/share/icons/$t/apps/scalable"
  install -m644 "$A/icons/$t/index.theme" "/usr/share/icons/$t/index.theme"
  for par in org.xfce.thunar:Cutefish/file-manager thunar:Cutefish/file-manager \
             org.xfce.terminal:Cutefish/terminal xfce4-terminal:Cutefish/terminal \
             org.xfce.mousepad:Colloid-Light/org.xfce.mousepad \
             org.xfce.settings.manager:Cutefish/preferences-system \
             xfce-settings-manager:Cutefish/preferences-system \
             org.gnome.Software:Cutefish/system-software-install \
             escritor:Cutefish/text-editor \
             solos-busca:Cutefish/preferences-system-search \
             solos-dock:Colloid-Light/xfce4-panel \
             solos-aparencia:Cutefish/preferences-color; do
    para=${par%%:*}; de=${par#*:}
    svg="/usr/share/icons/${de%%/*}/apps/scalable/${de#*/}.svg"
    [ -e "$svg" ] && ln -sf "$svg" "/usr/share/icons/$t/apps/scalable/$para.svg"
  done
  # símbolos de menu: os do Cutefish/Colloid saem como um quadrado cheio no
  # Thunar; os do Adwaita são desenhados para o GTK recolorir
  install -d "/usr/share/icons/$t/actions/symbolic"
  for n in open-menu-symbolic view-more-symbolic view-more-horizontal-symbolic; do
    [ -e "/usr/share/icons/Adwaita/symbolic/actions/$n.svg" ] &&
      ln -sf "/usr/share/icons/Adwaita/symbolic/actions/$n.svg" "/usr/share/icons/$t/actions/symbolic/$n.svg"
  done
  gtk-update-icon-cache -q -f "/usr/share/icons/$t" || true
done

# ---------------------------------------------------------------------
passo "Tema, molduras, marca e papéis de parede da $NOME"
for t in solOS solOS-Escuro solOS-comum; do
  rm -rf "/usr/share/themes/$t"
  cp -r "$A/themes/$t" /usr/share/themes/
done
install -Dm644 "$A/themes/LICENSE-adw-gtk3" /usr/share/doc/solos/LICENSE-adw-gtk3
install -Dm644 "$A/brand/solos.svg" /usr/share/icons/hicolor/scalable/apps/solos.svg
install -Dm644 "$A/brand/solos-symbolic.svg" /usr/share/icons/hicolor/symbolic/apps/solos-symbolic.svg
install -Dm644 "$A/brand/grbrands-symbolic.svg" /usr/share/icons/hicolor/symbolic/apps/grbrands-symbolic.svg
install -Dm644 "$A/brand/solos-marca.svg" /usr/share/solos/solos-marca.svg
install -Dm644 "$A/brand/solos-512.png" /usr/share/pixmaps/solos.png
gtk-update-icon-cache -q -f /usr/share/icons/hicolor || true
install -d /usr/share/backgrounds/solos
install -m644 "$A/wallpapers/"*.jpg /usr/share/backgrounds/solos/

# ---------------------------------------------------------------------
passo "Vidro, sessão e aparência"
install -Dm644 "$A/picom/picom.conf" /etc/xdg/picom/solos.conf
install -Dm644 "$A/system/xsession/90solos-picom" /etc/X11/Xsession.d/90solos-picom
install -m755 "$A/bin/"solos-* /usr/local/bin/
install -d /usr/share/solos/rofi
install -m644 "$A/rofi/"*.rasi /usr/share/solos/rofi/
install -m644 "$A/xdg/autostart/"*.desktop /etc/xdg/autostart/
install -m644 "$A/applications/"*.desktop /usr/share/applications/
install -Dm644 "$A/system/fonts-solos.conf" /etc/fonts/conf.d/60-solos.conf
fc-cache -f >/dev/null
update-alternatives --set x-terminal-emulator /usr/bin/xfce4-terminal.wrapper 2>/dev/null || true
update-alternatives --set x-www-browser /usr/bin/firefox-esr 2>/dev/null || true

# ---------------------------------------------------------------------
passo "Configuração dos usuários"
cp -rT "$A/skel" /etc/skel
aplicar_em() {  # aplicar_em <usuario> <home>
  local u=$1 h=$2 data
  data=$(date +%Y%m%d-%H%M%S)
  # guarda o que havia, sem apagar nada
  if [ -d "$h/.config/xfce4" ] && [ ! -f "$h/.config/solos/instalado" ]; then
    mv "$h/.config/xfce4" "$h/.config/xfce4.antes-da-solos-$data"
    nota "$u: configuração anterior guardada em ~/.config/xfce4.antes-da-solos-$data"
  fi
  cp -rT "$A/skel" "$h"
  mkdir -p "$h/.config/solos"
  touch "$h/.config/solos/instalado"
  chown -R "$u:" "$h/.config"
}
if [ "$USUARIOS" -eq 1 ]; then
  while IFS=: read -r u _ uid _ _ h _; do
    if [ "$uid" -ge 1000 ] && [ "$uid" -lt 60000 ] && [ -d "$h" ]; then
      aplicar_em "$u" "$h"
      nota "$u: pronto"
    fi
  done < /etc/passwd
fi

# ---------------------------------------------------------------------
passo "Escritor, o caderno de notas da casa"
# O .deb do último lançamento (github.com/cesteduardo/escritor). Sem rede
# ou sem lançamento publicado, o Escritor entra como app web: abre o site
# numa janela própria do Firefox, com as notas guardadas no navegador.
ESCRITOR_DEB=""
if ! dpkg -s escritor >/dev/null 2>&1; then
  url=$(curl -fsSL https://api.github.com/repos/cesteduardo/escritor/releases/latest 2>/dev/null |
        grep -oE '"browser_download_url": *"[^"]+_amd64\.deb"' | head -1 | cut -d'"' -f4) || true
  if [ -n "${url:-}" ] && curl -fsSL "$url" -o "$OBRA/escritor.deb"; then
    apt-get install -y "$OBRA/escritor.deb" && ESCRITOR_DEB=1
  fi
else
  ESCRITOR_DEB=1; nota "já instalado"
fi
if [ -z "$ESCRITOR_DEB" ]; then
  nota "sem .deb publicado: Escritor como app web"
  install -Dm644 "$A/brand/escritor.svg" /usr/share/icons/hicolor/scalable/apps/escritor.svg
  cat > /usr/share/applications/escritor.desktop <<'DESK'
[Desktop Entry]
Type=Application
Name=Escritor
Comment=Caderno de escrita em Markdown
Exec=firefox-esr --new-window https://cesteduardo.github.io/escritor/
Icon=escritor
Categories=Office;TextEditor;
Keywords=markdown;escrever;notas;texto;writer;
StartupWMClass=escritor
DESK
  gtk-update-icon-cache -q -f /usr/share/icons/hicolor || true
fi

# ---------------------------------------------------------------------
passo "Flatpak com o Flathub"
FLATHUB=https://dl.flathub.org/repo/flathub.flatpakrepo
# o agente do GPG às vezes não sobe na primeira chamada: tenta de novo. Sem
# rede (construção da ISO), o serviço solos-flathub faz isso no primeiro boot.
flatpak remote-add --system --if-not-exists flathub "$FLATHUB" ||
  { sleep 3; flatpak remote-add --system --if-not-exists flathub "$FLATHUB"; } ||
  nota "sem rede agora: o Flathub entra no primeiro boot"
install -m644 "$A/system/systemd/solos-flatpak-update."* "$A/system/systemd/solos-flathub.service" /etc/systemd/system/

# ---------------------------------------------------------------------
passo "Desempenho: zram, memória, registros"
install -m644 "$A/system/default/zramswap" /etc/default/zramswap
install -m644 "$A/system/default/earlyoom" /etc/default/earlyoom
install -Dm644 "$A/system/sysctl.d/90-solos.conf" /etc/sysctl.d/90-solos.conf
install -Dm644 "$A/system/journald.conf.d/solos.conf" /etc/systemd/journald.conf.d/solos.conf

# ---------------------------------------------------------------------
passo "Tela de entrada"
install -m644 "$A/system/lightdm/slick-greeter.conf" /etc/lightdm/slick-greeter.conf
install -Dm644 "$A/system/lightdm/50-solos.conf" /etc/lightdm/lightdm.conf.d/50-solos.conf

# ---------------------------------------------------------------------
if [ "$CHROOT" -eq 0 ]; then
  passo "Serviços"
  if [ "$ISO" -eq 0 ]; then
    # A rede passa para o NetworkManager (o ícone da barra). O instalador
    # do Debian deixa a placa cabeada em /etc/network/interfaces, onde o
    # NetworkManager não mexe: comentamos tudo que não é o loopback.
    if [ -f /etc/network/interfaces ] && grep -qE '^(auto|allow-hotplug|iface) +[^l]' /etc/network/interfaces; then
      cp /etc/network/interfaces /etc/network/interfaces.antes-da-solos
      sed -i -E '/^(auto|allow-hotplug|iface)\s+lo\b/!s/^(auto|allow-hotplug|iface|\s+(address|netmask|gateway|dns-))/# &/' /etc/network/interfaces
    fi
  fi
  systemctl enable lightdm NetworkManager zramswap earlyoom power-profiles-daemon \
    solos-flatpak-update.timer solos-flathub.service >/dev/null
  systemctl set-default graphical.target >/dev/null
  # pequenos ganhos de boot: nada espera a rede ficar pronta
  systemctl disable NetworkManager-wait-online.service >/dev/null 2>&1 || true

  passo "Boot silencioso com o sol"
  install -d /usr/share/plymouth/themes/solos
  install -m644 "$A/plymouth/solos/"* /usr/share/plymouth/themes/solos/
  if command -v plymouth-set-default-theme >/dev/null; then
    plymouth-set-default-theme solos
  fi
  if [ "$ISO" -eq 0 ]; then
    if [ -f /etc/default/grub ]; then
      sed -i -E 's/^GRUB_TIMEOUT=.*/GRUB_TIMEOUT=2/' /etc/default/grub
      sed -i -E 's/^GRUB_CMDLINE_LINUX_DEFAULT=.*/GRUB_CMDLINE_LINUX_DEFAULT="quiet splash loglevel=3"/' /etc/default/grub
      grep -q '^GRUB_DISTRIBUTOR=' /etc/default/grub && sed -i -E "s/^GRUB_DISTRIBUTOR=.*/GRUB_DISTRIBUTOR=\"$NOME\"/" /etc/default/grub
      update-grub
    fi
    update-initramfs -u
  fi
fi

COMMIT=$(git -C "$AQUI" rev-parse --short HEAD 2>/dev/null || true)
printf '%s %s%s\n' "$NOME" "$VERSAO" "${COMMIT:+ ($COMMIT)}" > /etc/solos-release

passo "Pronto"
nota "Reinicie o computador. A $NOME abre na tela de entrada."
nota "Claro ou escuro: menu do sol → Claro ou escuro (ou: solos-aparencia alternar)."
nota "Programas: Central de Programas (Flathub já configurado)."
