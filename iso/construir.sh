#!/usr/bin/env bash
# =====================================================================
#  solOS: constrói a ISO (live + instalador Calamares)
#
#  Rode como root num Debian 13, com internet:
#
#      sudo iso/construir.sh [pasta-de-trabalho]
#
#  Sai em <pasta>/solos-<data>-amd64.iso. A ISO inicia direto na solOS
#  (usuário "solos", sem senha) e traz o ícone "Instalar a solOS" para
#  gravar no disco. Por dentro, a imagem roda o mesmo install.sh do
#  repositório, com --iso: o que a ISO entrega é o que o instalador faz.
#
#  Rede atrás de proxy com certificado próprio (opcional):
#      SOLOS_PROXY=http://host:porta SOLOS_CA=/caminho/ca.crt iso/construir.sh
#  O proxy e o certificado só existem durante a construção: são apagados
#  antes de a imagem ser fechada e não vão para a ISO.
# =====================================================================
set -euo pipefail

AQUI=$(cd "$(dirname "$0")/.." && pwd)
OBRA=${1:-/var/tmp/solos-iso}
DATA=$(date +%Y%m%d)
MIRROR=https://deb.debian.org/debian
SEGURANCA=https://security.debian.org/debian-security

passo() { printf '\n\033[1;38;2;228;50;42m●\033[0m \033[1m%s\033[0m\n' "$*"; }

[ "$(id -u)" -eq 0 ] || { echo "Rode como root." >&2; exit 1; }
command -v lb >/dev/null || { echo "Instale o live-build: apt install live-build" >&2; exit 1; }

passo "Pasta de trabalho: $OBRA"
if [ -d "$OBRA" ]; then (cd "$OBRA" && lb clean --purge >/dev/null 2>&1 || true); fi
rm -rf "$OBRA"; mkdir -p "$OBRA"; cd "$OBRA"

passo "Configuração do live-build"
lb config \
  --distribution trixie \
  --archive-areas "main contrib non-free non-free-firmware" \
  --mirror-bootstrap "$MIRROR" --mirror-chroot "$MIRROR" --mirror-binary "$MIRROR" \
  --mirror-chroot-security "$SEGURANCA" --mirror-binary-security "$SEGURANCA" \
  --debian-installer none \
  --apt-recommends false \
  --binary-images iso-hybrid \
  --bootloaders "grub-efi,syslinux" \
  --iso-application "solOS" --iso-volume "solOS" --iso-publisher "solOS" \
  --memtest none \
  --firmware-binary false --firmware-chroot false \
  --cache false \
  --bootappend-live "boot=live components quiet splash locales=pt_BR.UTF-8 keyboard-layouts=br timezone=America/Sao_Paulo username=solos hostname=solos user-fullname=solOS"

passo "Lista de pacotes"
{
  grep -vE '^\s*(#|$)' "$AQUI/packages/desktop.list"
  cat <<'LISTA'
# a parte "live" e o instalador gráfico
live-boot
live-config
live-config-systemd
calamares
calamares-settings-debian
plymouth
plymouth-themes
# firmware e microcódigo para máquinas reais (na VM, sobram)
firmware-linux
firmware-iwlwifi
firmware-sof-signed
firmware-realtek
intel-media-va-driver-non-free
intel-microcode
amd64-microcode
LISTA
} > config/package-lists/solos.list.chroot

passo "Fontes dos temas de ícones (embutidas: a construção não depende de rede no meio)"
FONTES=config/includes.chroot/opt/solos/fontes
mkdir -p "$FONTES"
COLLOID=$(grep -oP '^COLLOID=\K\S+' "$AQUI/install.sh")
CUTEFISH=$(grep -oP '^CUTEFISH_ICONES=\K\S+' "$AQUI/install.sh")
git clone --quiet --filter=blob:none https://github.com/vinceliuice/Colloid-icon-theme "$FONTES/Colloid-icon-theme"
git -C "$FONTES/Colloid-icon-theme" -c advice.detachedHead=false checkout --quiet "$COLLOID"
git clone --quiet --filter=blob:none https://github.com/cutefishos/icons "$FONTES/icons"
git -C "$FONTES/icons" -c advice.detachedHead=false checkout --quiet "$CUTEFISH"
rm -rf "$FONTES"/*/.git

passo "O repositório da solOS dentro da imagem"
mkdir -p config/includes.chroot/opt/solos/repo
tar -C "$AQUI" --exclude=.git --exclude=docs --exclude=iso -cf - . | tar -C config/includes.chroot/opt/solos/repo -xf -

passo "Gancho: roda o install.sh da solOS dentro da imagem"
cat > config/hooks/normal/9100-solos.hook.chroot <<'GANCHO'
#!/bin/sh
set -e
export DEBIAN_FRONTEND=noninteractive
SOLOS_FONTES=/opt/solos/fontes bash /opt/solos/repo/install.sh --iso --sem-firmware
# a tela de entrada da sessão live entra sozinha; o live-config cuida disso
rm -rf /opt/solos
GANCHO
chmod +x config/hooks/normal/9100-solos.hook.chroot

passo "Atalho \"Instalar a solOS\" na sessão live"
mkdir -p config/includes.chroot/etc/skel/Desktop config/includes.chroot/usr/share/applications
cat > config/includes.chroot/usr/share/applications/solos-instalar.desktop <<'ATALHO'
[Desktop Entry]
Type=Application
Name=Instalar a solOS
Comment=Grava a solOS no disco deste computador
Exec=pkexec calamares
Icon=system-software-install
Categories=System;
Terminal=false
ATALHO

passo "Construção (bootstrap → chroot → binário). Leva de 15 a 40 minutos."
lb bootstrap
if [ -n "${SOLOS_PROXY:-}" ]; then
  # só durante a construção: o apt de dentro da imagem sai pelo proxy
  install -Dm644 "${SOLOS_CA:?SOLOS_CA é obrigatório com SOLOS_PROXY}" chroot/etc/apt/solos-construcao-ca.crt
  printf 'Acquire::https::Proxy "%s";\nAcquire::https::CaInfo "/etc/apt/solos-construcao-ca.crt";\n' \
    "$SOLOS_PROXY" > chroot/etc/apt/apt.conf.d/00solos-construcao
fi
lb chroot
# o proxy e o certificado da construção não podem ir para a ISO: saem do
# sistema antes de ele ser separado para virar a imagem
rm -f chroot/etc/apt/apt.conf.d/00solos-construcao chroot/etc/apt/solos-construcao-ca.crt
# binary_chroot move o sistema pronto para chroot/chroot (é dele que sai a
# ISO); a pasta de fora vira só a caixa de ferramentas da etapa final, e só
# ela recebe o proxy de novo, para baixar squashfs-tools, xorriso e afins
lb binary_chroot
if [ -n "${SOLOS_PROXY:-}" ]; then
  install -Dm644 "$SOLOS_CA" chroot/etc/apt/solos-construcao-ca.crt
  printf 'Acquire::https::Proxy "%s";\nAcquire::https::CaInfo "/etc/apt/solos-construcao-ca.crt";\n' \
    "$SOLOS_PROXY" > chroot/etc/apt/apt.conf.d/00solos-construcao
fi
# conferência: nada da construção dentro do sistema que vira ISO
if [ -e chroot/chroot/etc/apt/apt.conf.d/00solos-construcao ] || [ -e chroot/chroot/etc/apt/solos-construcao-ca.crt ]; then
  echo "o proxy da construção vazou para a imagem; abortando" >&2; exit 1
fi
lb binary

ISO="$OBRA/solos-$DATA-amd64.iso"
mv "$OBRA"/live-image-amd64.hybrid.iso "$ISO"
( cd "$OBRA" && sha256sum "$(basename "$ISO")" > "$(basename "$ISO").sha256" )
passo "Pronto: $ISO ($(du -h "$ISO" | cut -f1))"
