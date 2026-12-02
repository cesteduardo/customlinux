# solOS

Um Debian 13 vestido para durar: leve como um sistema para salvar
computador antigo, com o cuidado visual de quem desenha interfaces.
Não é uma distribuição nova. É um instalador que pega um Debian recém
instalado, sem ambiente gráfico, e o transforma na solOS.

![Área de trabalho clara](docs/prints/01-area-de-trabalho-clara.jpg)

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
- **Ícones:** Adwaita e MoreWaita. Arquivos, Editor e Configurações usam
  os ícones oficiais do GNOME. Terminal, Busca e Dock têm ícones da casa.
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

## Instalar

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
- MoreWaita (GPL-3.0) e Adwaita (LGPL/CC-BY-SA), baixados na instalação.
- Glifos do Lucide (ISC) nos ícones da casa.
- Ícones de Arquivos, Editor e Configurações: os do GNOME, extraídos dos
  pacotes do próprio Debian.

## Onde ainda falta prova

A solOS foi instalada e fotografada num Debian 13 de teste, com tela
virtual. Ainda não rodou num computador de verdade. Antes de chamá-la de
pronta, vale conferir num notebook:

- se o desfoque fica fluido na GPU Intel e se o picom sobe sozinho no login;
- o boot pelo Plymouth e a tela de entrada, que não existem no ambiente de teste;
- bateria, Wi-Fi e Bluetooth, que dependem do hardware.
