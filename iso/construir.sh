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
for ferramenta in lb xorriso mksquashfs mcopy; do
  command -v "$ferramenta" >/dev/null || {
    echo "Falta $ferramenta. Instale: apt install live-build xorriso squashfs-tools mtools dosfstools grub-common grub-efi-amd64-bin grub-efi-ia32-bin grub-pc-bin syslinux syslinux-common isolinux fonts-dejavu-core librsvg2-bin apt-utils cpio dctrl-tools file bzip2 zstd" >&2
    exit 1; }
done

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
  --build-with-chroot false \
  --bootappend-live "boot=live components quiet splash locales=pt_BR.UTF-8 keyboard-layouts=br timezone=America/Sao_Paulo username=solos hostname=solos user-fullname=solOS"

passo "Menu de boot da solOS (BIOS e EFI): fundo preto, a marca, 3 segundos"
# o lb config já cria config/bootloaders vazia: copia o conteúdo, não a pasta
cp -rT /usr/share/live/build/bootloaders config/bootloaders
cp "$AQUI/iso/boot/splash.svg" config/bootloaders/splash.svg
sed -i 's/^timeout 0$/timeout 30/' config/bootloaders/isolinux/isolinux.cfg
sed -i -e 's/^menu title Boot menu.*/menu title solOS/' -e 's/menu label ^Utilities/menu label ^Utilitarios/' -e 's/menu title Utilities/menu title Utilitarios/' -e 's/menu label ^Back../menu label ^Voltar/' config/bootloaders/syslinux_common/menu.cfg
sed -i -e 's/menu label ^Live system (@FLAVOUR@)/menu label ^Iniciar a solOS/' \
       -e 's/menu label Live system (@FLAVOUR@ fail-safe mode)/menu label Iniciar a solOS (modo seguro)/' \
  config/bootloaders/syslinux_common/live.cfg.in
# GRUB (EFI): contagem de 3 segundos e nada de bipe ao abrir
sed -i -e 's/^set default=0$/set default=0\nset timeout=3/' -e '/^insmod play$/d' -e '/^play 960 440/d' \
  config/bootloaders/grub-pc/config.cfg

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
# a ISO é feita sem "recomendados", então estes entram pelo nome:
# o user-setup cria o usuário da sessão live (sem ele, o login automático
# falha), o dosfstools formata a partição EFI e o squashfs-tools é do Calamares
user-setup
dosfstools
squashfs-tools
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
tar -C "$AQUI" --exclude=.git --exclude=docs --exclude=iso --exclude=_iso -cf - . | tar -C config/includes.chroot/opt/solos/repo -xf -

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

cat > config/hooks/normal/9100-solos-rotulos.hook.binary <<'GANCHO'
#!/bin/sh
# os rótulos do menu do GRUB são gerados pelo live-build: aqui viram solOS
[ -f boot/grub/grub.cfg ] && sed -i -e 's/Live system (amd64 fail-safe mode)/Iniciar a solOS (modo seguro)/g' \
  -e 's/Live system (amd64)/Iniciar a solOS/g' -e 's/Live system/solOS/g' boot/grub/grub.cfg
true
GANCHO
chmod +x config/hooks/normal/9100-solos-rotulos.hook.binary

passo "Sessão live: entra direto no desktop, com \"Instalar a solOS\" na dock"
install -Dm755 "$AQUI/iso/live/9993-solos-live" config/includes.chroot/usr/lib/live/config/9993-solos-live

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
# o proxy e o certificado da construção não podem ir para a ISO
rm -f chroot/etc/apt/apt.conf.d/00solos-construcao chroot/etc/apt/solos-construcao-ca.crt
# a etapa final usa as ferramentas do sistema que constrói (xorriso,
# squashfs-tools, grub, syslinux): nada é baixado nem instalado na imagem
lb binary

ISO="$OBRA/solos-$DATA-amd64.iso"
mv "$OBRA"/live-image-amd64.hybrid.iso "$ISO"
( cd "$OBRA" && sha256sum "$(basename "$ISO")" > "$(basename "$ISO").sha256" )
passo "Pronto: $ISO ($(du -h "$ISO" | cut -f1))"
