# solOS

Um Debian 13 vestido para durar: leve como um sistema para salvar
computador antigo, com o cuidado visual de quem desenha interfaces.
Não é uma distribuição nova. É um instalador que pega um Debian recém
instalado, sem ambiente gráfico, e o transforma na solOS.

![Área de trabalho clara](docs/prints/01-area-de-trabalho-clara.jpg)

## Vitrine no navegador

A identidade nova (entrada com som, barra, dock, gaveta, janelas, claro e escuro) pode ser vista em **https://grbrands.com.br/solos/**, sem instalar nada. O código fica em `web/`; `web/publicar.sh` copia para a pasta do site e o deploy é um passo à parte.

## O que ela é

- **Base:** Debian 13 (trixie), atualizado pelo próprio Debian.
- **Desktop:** XFCE 4.20, só com as peças usadas, instalado sem pacotes
  "recomendados".
- **Vidro:** o picom 12 faz o desfoque, os cantos, as sombras e o
  movimento. A película segue a receita do `grbrands.com.br/frames`: um
  gradiente translúcido, um aro de meio tom e um fio de luz no topo.
- **Tema:** a camada de cor e detalhe da solOS sobre o adw-gtk3. A tinta e
  o papel vêm do Escritor, e o vermelho e os cinzas, do `gr-ui.css`. Há
  claro e escuro, e cada papel tem um valor próprio, sem inversão de cores.
- **Ícones:** os da CutefishOS (tema Cutefish), sobre o Colloid, de onde
  eles nasceram. Todos os apps usam o mesmo azulejo arredondado, e os
  ícones da interface têm traço fino.
- **Topo:** no desenho da barra da CutefishOS, com 28 px, quase só o papel
  de parede desfocado; a marca à esquerda, o estado e a hora à direita.
- **Abertura do boot:** a mesma abertura de vidro do grbrands.com.br. O
  azulejo de vidro com a marca se dissolve e deixa o lema "Innovate
  Always.". Os quadros foram tirados da animação do próprio site.
- **Flatpak nativo:** Flathub já configurado, Central de Programas e
  atualização diária automática.
- **Escritor** como caderno de notas.

## Gestos

| Atalho | O que faz |
|---|---|
| `Super` + `Espaço` | Busca: apps, arquivos da pasta pessoal ou, se nada servir, a web |
| `Super` + `A` | Gaveta de apps, com categorias |
| `Super` + `E` | Arquivos |
| `Super` + `T` | Terminal |
| `Super` + `N` | Escritor |
| `Super` + `D` | Claro ↔ escuro |

A dock se recolhe quando uma janela encosta nela. Em **Ocultar a dock**,
na gaveta, ela passa a sumir sempre e volta quando o ponteiro chega à
borda de baixo.

## Instalar numa máquina virtual (ISO)

A ISO inicia direto na solOS e traz o ícone **Instalar a solOS**, que usa
o Calamares, o instalador gráfico, para gravar o sistema no disco.

- **Baixar:** na aba *Actions* do repositório, rode **ISO da solOS**. A ISO
  fica nos artefatos da execução. Com uma tag `v*`, ela vai também para os
  lançamentos.
- **Construir você mesmo**, num Debian 13 com o `live-build`:

```bash
sudo iso/construir.sh
```

- **Fora do Debian** (Arch, CachyOS, Fedora), com o Docker ligado. A ISO
  sai em `_iso/`:

```bash
sudo iso/construir-no-docker.sh
```

Na VM, reserve 2 núcleos, 4 GB de RAM e 25 GB de disco. Ative o EFI se
quiser testar o boot moderno; o BIOS também funciona.

Numa máquina virtual sem aceleração 3D, o picom não consegue desenhar a
tela (em GLX ela fica preta; em xrender ele cai). Por isso, quando a solOS
percebe que está numa VM, quem compõe é o próprio xfwm4: a barra e a dock
continuam translúcidas e as janelas têm sombra, mas sem o desfoque e sem os
cantos redondos. Num computador de verdade, o vidro completo volta sozinho.

## Instalar sobre um Debian já instalado

1. Instale o **Debian 13** pela imagem *netinst*. Na tela de software,
   desmarque todos os ambientes de área de trabalho e deixe só
   "utilitários padrão do sistema".
2. Entre como root (ou use `sudo`), com internet, e rode:

```bash
apt install -y git
```

```bash
git clone https://github.com/cesteduardo/customlinux
```

```bash
cd customlinux && ./install.sh
```

3. Reinicie. A solOS abre na tela de entrada.

Opções: `--sem-firmware` (sem drivers não livres), `--sem-usuarios`
(só para contas novas). O instalador pode rodar de novo sem estragar
nada: cada passo confere o que já foi feito, e a configuração anterior
do XFCE de cada usuário fica guardada em `~/.config/xfce4.antes-da-solos-*`.

## Desempenho

Pensada para um i3 de 12ª geração com 8 GB. Ela também roda em bem menos.

- Sessão completa, com Arquivos e Terminal abertos: **cerca de 420 MB**
  (PSS), medidos no ambiente de teste. Lá, o picom desenha por software e
  ocupa 128 MB; numa GPU Intel ele fica em algumas dezenas.
- **zram** com zstd (50% da RAM), `swappiness` ajustado para RAM comprimida.
- **earlyoom**: se a memória acabar, o navegador fecha antes de o sistema
  travar, e a sessão gráfica nunca é tocada.
- A Central de Programas não fica residente: abre quando chamada.
- Boot silencioso, com o GRUB em 2 segundos.

## Peças

```
install.sh                  o instalador
iso/construir.sh            a ISO (live-build + Calamares)
packages/desktop.list       cada pacote, escolhido
assets/themes/              tema GTK (solOS, solOS-Escuro) e molduras xfwm4
assets/icons/               os ícones da casa
assets/picom/               o vidro
assets/rofi/                a busca
assets/bin/                 solos-aparencia, solos-busca, solos-dock, solos-sessao
assets/skel/                a configuração de cada usuário novo
tools/                      geradores: papel de parede, marca, ícones, molduras, tema
```

Os papéis de parede, a marca, os ícones da casa e as molduras são
gerados por código (`tools/`) e podem ser refeitos com um comando.

## Créditos e licenças

- adw-gtk3: LGPL-2.1, compilado com os raios da solOS (`tools/gtk.sh`).
- Ícones Cutefish (cutefishos/icons) e Colloid (vinceliuice), ambos
  GPL-3.0, baixados na instalação.
- Abertura do boot: quadros da animação de grbrands.com.br.

## Onde ainda falta prova

A solOS foi instalada e fotografada num Debian 13 de teste, com tela
virtual. Ainda não rodou num computador de verdade. Antes de chamá-la de
pronta, vale conferir num notebook:

- se o desfoque fica fluido na GPU Intel e se o picom sobe sozinho no login;
- o boot pelo Plymouth e a tela de entrada, que não existem no ambiente de teste;
- bateria, Wi-Fi e Bluetooth, que dependem do hardware.
