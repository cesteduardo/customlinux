#!/usr/bin/env bash
# =====================================================================
#  solOS: constrói a ISO num contêiner Debian 13, para quem não está
#  num Debian (Arch, CachyOS, Fedora...). Precisa do Docker ligado.
#
#      sudo iso/construir-no-docker.sh [pasta-de-saída]
#
#  A ISO e o .sha256 saem em <pasta> (padrão: _iso/ no repositório),
#  já com o dono de quem chamou o sudo. O repositório entra só para
#  leitura; o trabalho pesado fica dentro do contêiner e some com ele.
# =====================================================================
set -euo pipefail

AQUI=$(cd "$(dirname "$0")/.." && pwd)
SAIDA=$(realpath -m "${1:-$AQUI/_iso}")
DONO="${SUDO_UID:-$(id -u)}:${SUDO_GID:-$(id -g)}"

command -v docker >/dev/null || { echo "Falta o Docker." >&2; exit 1; }
docker info >/dev/null 2>&1 || {
  echo "O Docker não respondeu. Ligue o serviço (sudo systemctl start docker) e rode com sudo." >&2
  exit 1; }

mkdir -p "$SAIDA"
chown "$DONO" "$SAIDA"

docker run --rm --privileged \
  -v "$AQUI":/solos:ro \
  -v "$SAIDA":/saida \
  -e DONO="$DONO" \
  debian:trixie bash -euc '
    export DEBIAN_FRONTEND=noninteractive
    apt-get update
    apt-get install -y --no-install-recommends git ca-certificates debootstrap curl \
      live-build xorriso squashfs-tools mtools dosfstools grub-common grub-efi-amd64-bin \
      grub-efi-ia32-bin grub-pc-bin syslinux syslinux-common isolinux fonts-dejavu-core \
      librsvg2-bin apt-utils cpio dctrl-tools file bzip2 zstd
    /solos/iso/construir.sh /var/tmp/solos-iso
    cp /var/tmp/solos-iso/solos-*.iso /var/tmp/solos-iso/solos-*.iso.sha256 /saida/
    chown "$DONO" /saida/solos-*
  '

echo
ls -lh "$SAIDA"/solos-*.iso
