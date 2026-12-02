# solOS: identidade própria, GNOME e vitrine web

Data: 02/12/2026. Estado: aprovado pelo Eduardo em 02/12/2026.

## Intenção

A solOS de hoje (Debian 13 + XFCE) parece um XFCE remendado: incoerente,
lenta e travada, com uma abertura de boot pesada e sem som. O pedido é uma
identidade nossa, tirada do grbrands.com.br, com a coerência e a fluidez que
a CutefishOS tem como régua (não como modelo para copiar).

Duas decisões já tomadas pelo Eduardo:

1. **A base passa a ser Debian 13 + GNOME** (no lugar do XFCE). O GNOME roda
   em Wayland e anima pela placa de vídeo, e os apps libadwaita já nascem
   coerentes. Fica no Debian, e não no Ubuntu, para não carregar snaps nem a
   marca do Ubuntu, e para reaproveitar o instalador, a ISO e o Calamares.
2. **A identidade nasce numa vitrine web**: uma réplica da solOS no
   navegador, em `grbrands.com.br/solos`, que ele abre de qualquer lugar. Só
   depois de aprovada ela vai para o sistema de verdade.

## Metas

- Uma réplica que se usa: ligar, ver a abertura com som, entrar, mexer na
  dock, na gaveta, na busca e em janelas de exemplo, alternar claro e escuro.
- Uma linguagem só, do boot à última janela.
- Fluida no celular e num computador comum.
- Ser a fonte dos valores (cores, raios, vidro, movimento, som) que depois
  vão para o GNOME real.

## Fora do escopo (desta fase)

- Mexer no sistema real. A troca para o GNOME e a nova ISO são a fase 2.
- Apps de verdade no navegador: as janelas são cenas, não programas.
- Rodar a solOS real no navegador (VM transmitida): descartado por custo e risco.

## Anti-metas (falhou, mesmo funcionando)

- Cara de site feito em IA: chips pulsando, brilhos radiais, selos girando,
  vidro e luz em tudo ao mesmo tempo.
- Cópia da CutefishOS, do macOS ou do Ubuntu: as peças e a marca são nossas.
- Som sintetizado, ou som tocando como "demonstração" ao escolher algo.
- Travar num notebook comum ou no celular.

## Abordagens consideradas

Para a vitrine:
1. **Réplica web (escolhida).** Prancheta viva, abre em qualquer lugar.
2. Galeria do sistema real (fotos e vídeo a cada ISO). Estática; entra
   depois como aba "como está hoje".
3. Sistema real transmitido. Exige máquina ligada e VM exposta. Descartada.

Para a base:
1. **Debian 13 + GNOME (escolhida).** Fluido e coerente; mantém a ISO. Custa
   memória (cerca de 1 a 1,3 GB) e dá menos controle sobre os apps.
2. Ubuntu + GNOME. Mais drivers, mas snaps, marca do Ubuntu e ISO do zero.
3. Debian + XFCE. Leve, porém preso ao picom no X11, origem do "travado".

## As peças do GNOME e como cada uma veste a identidade

- **Barra de cima:** a do GNOME Shell, com tema próprio (extensão User Themes).
  À esquerda, o sol no lugar de "Atividades"; no centro, nada; à direita, o
  estado e a hora.
- **Dock:** Dash to Dock (pacote do Debian), embaixo, em pílula de vidro, que
  some quando uma janela encosta.
- **Gaveta:** a grade de apps do próprio GNOME, com a busca em cima.
- **Busca (Super):** a busca da visão geral do GNOME.
- **Vidro:** Blur my Shell (pacote do Debian), só na barra, na dock e na
  visão geral.
- **Apps:** Arquivos (Nautilus), Terminal (Console), Configurações, Editor de
  Texto, Programas (GNOME Software, com Flathub), Navegador (Firefox ESR) e o
  Escritor. Nomes simples, sem nada de "Xfce".
- **Tela de entrada:** GDM com o fundo e as cores da solOS.

## A identidade (proposta, para corrigir vendo)

- **Marca:** "solOS." em Inter, com o ponto final vermelho, na mesma lógica
  de "GR Brands.". O ponto é o sol; na barra fica só o ponto. O crédito
  "Desenvolvido por [símbolo] GR Brands." aparece no "Sobre" e na tela de
  entrada, como nos sites.
- **Cores (as do estilo único do site):** claro = fundo #EEEEE7, superfície
  #FBFBF8, tinta #0E0E10, linha #DCDCD3, vermelho #E3362E. Escuro = preto de
  verdade #000, superfície #0D0D0F, vermelho #FF4A40. Um destaque só: o
  vermelho, também como cor de destaque dos apps libadwaita.
- **Fonte:** só Inter (interface e títulos).
- **Vidro:** o do GR Vagas (branco 62%, desfoque 10 px, aro de 1 px, sombra
  baixa), só na barra, na dock e nos menus da barra. Janelas são opacas.
- **Raios:** os do libadwaita onde ele manda (janelas e botões); a barra e a
  dock seguem a mesma escala: 8 campos, 10 botões, 12 cartões, 14 menus,
  pílula para a dock e os alternadores.
- **Ícones:** os do próprio GNOME (Adwaita), que já são uma família só. Os
  azulejos Cutefish saem.
- **Movimento:** uma mola só, a gota do site (k=260, c=24), para tudo que
  desliza na vitrine. No GNOME real valem as animações dele, que são suaves
  na placa de vídeo.
- **Fundo de tela:** papel creme liso no claro e preto no escuro, com o sol
  (o ponto vermelho) como único elemento.

## A abertura e o som

- Na vitrine, a primeira tela é um botão de ligar. O toque destrava o áudio
  no navegador e é o gesto natural.
- A abertura é a de vidro do site (`glass-intro.js`, WebGL, 2,8 s). Sem
  WebGL, cai para uma versão em CSS.
- O som é uma **gravação real** com licença aberta (CC0 de preferência, do
  Wikimedia Commons ou do Freesound), de até 2 s, nivelada pelo pico, com
  crédito na página. Toca uma vez, quando a marca assenta.
- No sistema real (fase 2), o Plymouth não toca áudio: a abertura vira poucas
  camadas leves e o som toca quando a tela de entrada aparece.

## A vitrine

- `grbrands.com.br/solos`, em português e inglês (pílula PT/EN com a gota),
  fora do menu do site e com `noindex`.
- Sequência: ligar, abertura com som, tela de entrada, desktop.
- Desktop: barra, dock, gaveta (clique no sol ou Super+A), busca (Super),
  janelas arrastáveis (Arquivos, Terminal, Configurações com claro e escuro,
  Escritor), avisos e o menu de estado da barra.
- No celular, a tela inteira encolhe para caber em 16:10, com um aviso
  discreto para virar o aparelho.
- HTML, CSS e JS puros. Fonte no repositório da solOS (`web/`), copiada para
  `GRB/solos` ao publicar com `npx wrangler deploy`, conferindo antes o que
  vai junto.

## Desempenho

- Vitrine: só `transform` e `opacity` em movimento; desfoque só no vidro.
- Sistema: sem placa de vídeo (VM sem 3D, `llvmpipe`), a solOS desliga o
  Blur my Shell e as animações do GNOME na primeira sessão.

## Fase 2 (depois da aprovação)

Refazer o `install.sh` e a lista de pacotes para GNOME (sem os
recomendados, só o escolhido); tema do Shell, Dash to Dock, Blur my Shell,
cor de destaque, fontes, fundo e GDM com os valores aprovados; Plymouth leve
e o som de entrada; reconstruir a ISO; pôr as fotos reais na vitrine.

## Escritor: app instalado de verdade (pedido do Eduardo)

- Entra pelo `.deb` do último lançamento de `cesteduardo/escritor` (hoje
  `Escritor-2.8.2-linux-amd64.deb`), instalado pelo `apt` com as dependências.
- Na ISO, o `.deb` é baixado na construção e vai embutido, como os temas de
  ícones: a imagem não depende de rede para ter o Escritor.
- O atalho que abria o site numa janela do Firefox sai. Se o `.deb` não puder
  ser obtido, o instalador para e diz por quê, em vez de instalar um atalho.
- Defeito atual que causava o atalho: o `install.sh` procura `_amd64.deb`, e o
  nome publicado usa hífen (`-linux-amd64.deb`).
- Atalho de teclado próprio e lugar fixo na dock.

## Decididos por mim (corrigir se não for isso)

- O nome continua solOS, com crédito à GR Brands.
- O ponto vermelho como sol e marca da solOS.
- A abertura continua sendo a de vidro do site.
- Ícones do GNOME no lugar dos azulejos Cutefish.
- Vitrine fora do menu e fora do Google.
