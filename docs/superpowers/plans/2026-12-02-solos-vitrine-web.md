# solOS: vitrine web (fase 1). Plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Uma réplica da solOS (Debian 13 + GNOME, com a identidade nova) que roda no navegador em `grbrands.com.br/solos`: ligar, abertura de vidro com som, tela de entrada e desktop utilizável.

**Architecture:** Página estática em HTML, CSS e JS puros (módulos ES) em `web/` do repositório da solOS. Os valores da identidade moram em `web/tokens.css`, que também é a fonte da fase 2. A lógica sem DOM (mola, textos, fluxo, busca) fica em módulos testados com `node:test`; o fluxo inteiro é testado no Chromium pelo `playwright-core`. Publicar é copiar `web/` (sem testes) para `GRB/solos` e rodar o `wrangler` à parte.

**Tech Stack:** HTML/CSS/JS sem framework e sem build; `node:test` (Node 22); `playwright-core` com o Chromium já em `~/.cache/ms-playwright`; `ffmpeg` para o som; Cloudflare Workers (`npx wrangler deploy`) para publicar.

**Spec:** `docs/superpowers/specs/2026-12-02-solos-identidade-e-vitrine-web-design.md`

## Global Constraints

- Cores claro: fundo `#EEEEE7`, superfície `#FBFBF8`, tinta `#0E0E10`, linha `#DCDCD3`, vermelho `#E3362E`. Escuro: fundo `#000`, superfície `#0D0D0F`, vermelho `#FF4A40`. Um destaque só: o vermelho.
- Fonte: só Inter (copiar `Inter-Regular/Medium/SemiBold.woff2` do `GRB`).
- Vidro (só barra, dock, menus da barra e busca): branco 62%, `backdrop-filter: blur(10px)`, aro de 1 px, sombra baixa. Janelas opacas.
- Raios: 8 campos, 10 botões, 12 cartões, 14 menus e janelas, pílula (999px) na dock e nos alternadores.
- Mola da gota: k=260, c=24.
- Janelas: abrir crescendo de escala 0,96 em 200 ms; fechar em 150 ms.
- Em movimento, só `transform` e `opacity`.
- Marca: "solOS." em Inter com o ponto vermelho; crédito "Desenvolvido por [símbolo GR] GR Brands." com o símbolo oficial (`GRB/Logo1-icone.svg`).
- Todo texto visível em PT e EN. Nenhum travessão (`—` ou `–`) nos textos.
- Página fora do menu do site, com `<meta name="robots" content="noindex">`.
- Som: gravação real com licença aberta (CC0 de preferência), até 2 s, nivelada pelo pico, com crédito na página. Nunca síntese.
- Nada de cara de IA: sem chips pulsando, brilhos radiais, selos girando.

## Review Focus

1. Navegador sem WebGL2 (celular velho): a abertura cai para a versão em CSS e o fluxo chega à tela de entrada. Teste na Task 3.
2. Áudio bloqueado ou som que falha ao carregar: o fluxo segue igual, sem erro na tela. Teste na Task 3.
3. Movimento reduzido no sistema (`prefers-reduced-motion`): sem abertura animada e sem mola, direto à tela de entrada. Teste na Task 3.
4. Tecla Super capturada pelo próprio sistema do visitante (GNOME, Windows): o sol e a dock abrem a gaveta, e `Ctrl+Espaço` abre a busca como atalho alternativo. Teste na Task 7.
5. Celular em pé e toque: tudo cabe em 16:10, o aviso de virar aparece, e janelas se arrastam pelo dedo (Pointer Events). Teste na Task 8.

---

## Arquivos

```
web/
  index.html            casca: telas, barra, dock, camadas; noindex; PT/EN
  tokens.css            a identidade em variáveis (claro e escuro)
  solos.css             o desenho de cada peça
  fontes/Inter-*.woff2  copiadas do GRB
  marca/gr-simbolo.svg  cópia do Logo1-icone.svg oficial
  som/entrada.ogg       a gravação escolhida (Task 3)
  som/CREDITOS.md       autor, licença, link
  vendor/glass-intro.js cópia do GRB, sem mudança
  vendor/gr-gota.js     cópia do GRB, sem mudança
  js/mola.js            a mola da gota (puro)
  js/textos.js          dicionário PT/EN e t() (puro)
  js/fluxo.js           máquina de estados ligar → entrada → desktop (puro)
  js/busca.js           filtro de apps (puro)
  js/apps.js            a lista de apps (dados)
  js/abertura.js        botão de ligar, glass-intro, plano B em CSS, som
  js/entrada.js         tela de entrada
  js/desktop.js         barra, fundo, dock, menu de estado, relógio, tema
  js/janelas.js         gerenciador de janelas
  js/cenas/*.js         conteúdo de cada janela de exemplo
  js/gaveta.js          grade de apps e busca
  js/escala.js          encaixe 16:10 e aviso de virar
  js/main.js            liga tudo
  testes/*.test.mjs     node:test
  testes/fluxo.e2e.mjs  Playwright
  package.json          scripts test, e2e; devDependency playwright-core
  publicar.sh           copia para GRB/solos e lista o que mudou
```

Comandos de teste usados em todas as tasks: `cd web && npm test` (roda `node --test testes/*.test.mjs`) e `cd web && npm run e2e` (roda `node testes/fluxo.e2e.mjs`, que sobe um servidor estático em Node na porta 4870 e abre o Chromium do cache por `executablePath`).

---

### Task 1: Esqueleto, identidade e a mola

**Files:**
- Create: `web/package.json`, `web/index.html`, `web/tokens.css`, `web/solos.css`, `web/fontes/*`, `web/marca/gr-simbolo.svg`, `web/js/mola.js`, `web/js/main.js`, `web/testes/mola.test.mjs`, `web/testes/fluxo.e2e.mjs`, `web/testes/servidor.mjs`

**Interfaces:**
- Produces: `criarMola({k=260, c=24}) -> {pos, vel, alvo, passo(dt) -> boolean /*true enquanto mexe*/}`; variáveis CSS `--fundo --superficie --tinta --linha --vermelho --vidro --raio-campo --raio-botao --raio-cartao --raio-janela --raio-pilula --fonte` em `:root` e em `[data-theme=dark]`; `servidor.mjs` exporta `subir(porta) -> Promise<{fechar()}>`; `fluxo.e2e.mjs` exporta nada e falha com código 1 ao primeiro erro.

- [ ] **Step 1: Testes da mola** em `web/testes/mola.test.mjs`: `assenta no alvo` (de 0 a 100 com dt=1/60, após 2 s `|pos-100| < 0.01` e `passo()` devolve false); `passa um tico do ponto` (o máximo de `pos` fica entre 100,5 e 110: mola subamortecida); `dt grande não explode` (dt=0.5 uma vez não gera `NaN` nem `|pos| > 1000`; subdividir em passos de no máximo 1/120).
- [ ] **Step 2:** `cd web && npm test`. Esperado: FAIL, `mola.js` não existe.
- [ ] **Step 3:** Implementar `criarMola` em `web/js/mola.js` (integração semi-implícita de Euler, subpassos de 1/120 s).
- [ ] **Step 4:** `npm test`. Esperado: PASS.
- [ ] **Step 5:** `tokens.css` com os valores das Global Constraints; `@font-face` da Inter; `index.html` com `lang="pt-BR"`, `noindex`, título "solOS", as quatro telas vazias (`#tela-desligada`, `#tela-abertura`, `#tela-entrada`, `#tela-desktop`) e `type=module` para `main.js`. Smoke e2e: a página abre sem erro no console e `getComputedStyle(body).fontFamily` começa por "Inter".
- [ ] **Step 6:** `npm run e2e`. Esperado: `ok: página abre`.
- [ ] **Step 7: Commit** `web: esqueleto, identidade em tokens e a mola da gota`.

### Task 2: Textos em PT e EN

**Files:**
- Create: `web/js/textos.js`, `web/testes/textos.test.mjs`, `web/vendor/gr-gota.js`
- Modify: `web/index.html` (pílula PT/EN com `data-gota` no canto da tela desligada e no menu de estado), `web/js/main.js`

**Interfaces:**
- Produces: `TEXTOS = {pt:{...}, en:{...}}`; `t(chave, lingua) -> string` (chave ausente lança erro); `aplicarTextos(raiz, lingua)` troca todo `[data-t]`; `linguaSalva() -> 'pt'|'en'` (localStorage `solos.lingua`, padrão pelo `navigator.language`).

- [ ] **Step 1: Testes**: `mesmas chaves nas duas línguas`; `nenhum texto vazio`; `nenhum travessão` (nenhum valor casa `/[—–]/`); `t() lança em chave ausente`.
- [ ] **Step 2:** `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Escrever `textos.js` com todas as chaves que as próximas tasks usam (ligar, entrar, nomes dos apps, menus, avisos, crédito, aviso de virar) e `aplicarTextos`.
- [ ] **Step 4:** `npm test`. Esperado: PASS.
- [ ] **Step 5:** e2e: clicar em EN troca o texto do botão de ligar para o inglês, e após `reload()` continua em inglês.
- [ ] **Step 6:** `npm run e2e`. Esperado: PASS.
- [ ] **Step 7: Commit** `web: textos em português e inglês`.

### Task 3: Ligar, abertura de vidro e som

**Files:**
- Create: `web/js/fluxo.js`, `web/js/abertura.js`, `web/vendor/glass-intro.js`, `web/som/entrada.ogg`, `web/som/CREDITOS.md`, `web/testes/fluxo.test.mjs`

**Interfaces:**
- Produces: `criarFluxo() -> {estado, ir(evento)}` com estados `'desligada' | 'abertura' | 'entrada' | 'desktop'` e eventos `'ligar' | 'abertura-fim' | 'entrar' | 'sair'`; evento inválido não muda o estado. `ligar({movimentoReduzido, temWebGL2}) -> Promise<void>` em `abertura.js`: resolve quando a abertura termina. Evento de janela `solos:estado` com `detail.estado` a cada troca.

- [ ] **Step 1: Testes do fluxo**: sequência válida `ligar, abertura-fim, entrar` termina em `'desktop'`; `entrar` em `'desligada'` não muda nada; `sair` em `'desktop'` volta a `'entrada'`.
- [ ] **Step 2:** `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar `fluxo.js`.
- [ ] **Step 4:** `npm test`. Esperado: PASS.
- [ ] **Step 5: Escolher o som.** Procurar no Wikimedia Commons (API `action=query&list=search&srnamespace=6`) e no Freesound gravações reais de um toque só (sino, tigela, glockenspiel, kalimba), com CC0 ou CC-BY. Descartar as sintetizadas. Medir cada candidato com `ffmpeg -af silencedetect,astats` e ficar com uma que tenha um ataque só e cauda limpa. Cortar em até 2 s, com fade-out de 300 ms, e nivelar o pico em -3 dBFS: `ffmpeg -i in -t 2 -af "afade=t=out:st=1.7:d=0.3,loudnorm" -c:a libopus -b:a 96k web/som/entrada.ogg` (depois confirmar o pico com `astats`). Gravar autor, licença e link em `som/CREDITOS.md` e, na página, uma linha de crédito pequena no "Sobre" (Task 6).
- [ ] **Step 6:** `abertura.js`: o clique em `#ligar` (único caminho, é ele que destrava o áudio) cria o `AudioContext`, carrega o som; põe `#glassIntro` e `.is-intro` no `<html>` e injeta `vendor/glass-intro.js`; toca o som quando a marca assenta (2,6 s depois do início, antes do véu sair). No evento `grb:intro-saindo`, `fluxo.ir('abertura-fim')`. Sem WebGL2: abertura em CSS (o símbolo GR aparece com `opacity` e `scale` de 0,9 a 1 em 900 ms, segura 600 ms e sai), com o mesmo som. Com movimento reduzido: sem abertura, direto à entrada, e sem som.
- [ ] **Step 7: e2e** (Review Focus 1, 2 e 3): `clicar em ligar leva à entrada em até 5 s`; `sem WebGL2 chega à entrada` (desligar com `--disable-webgl` num segundo navegador); `som que falha não trava` (`page.route('**/entrada.ogg', r => r.abort())`, chega à entrada e nenhum erro de página); `movimento reduzido vai direto` (`emulateMedia({reducedMotion:'reduce'})`, entrada visível em até 1 s).
- [ ] **Step 8:** `npm run e2e`. Esperado: PASS.
- [ ] **Step 9: Commit** `web: ligar, abertura de vidro e som de entrada`.

### Task 4: Tela de entrada

**Files:**
- Create: `web/js/entrada.js`
- Modify: `web/index.html`, `web/solos.css`

**Interfaces:**
- Consumes: `fluxo.ir('entrar')` (Task 3), `t()` (Task 2).
- Produces: `montarEntrada(raiz, fluxo)`.

- [ ] **Step 1: e2e**: na entrada aparecem o usuário "Visitante" ("Guest" em inglês), o relógio grande, um campo de senha (qualquer senha serve) e o crédito com o símbolo GR; `Enter` ou o botão leva ao desktop.
- [ ] **Step 2:** `npm run e2e`. Esperado: FAIL.
- [ ] **Step 3:** Implementar no estilo do GDM com a identidade: fundo do tema, cartão de superfície com raio 12, campo com raio 8, botão com raio 10 em vermelho. O crédito fica centralizado embaixo.
- [ ] **Step 4:** `npm run e2e`. Esperado: PASS.
- [ ] **Step 5: Commit** `web: tela de entrada`.

### Task 5: Desktop: barra, fundo, dock, menu de estado e tema

**Files:**
- Create: `web/js/desktop.js`, `web/js/apps.js`
- Modify: `web/index.html`, `web/solos.css`

**Interfaces:**
- Produces: `APPS = [{id, nome:{pt,en}, icone, cena}]` com ids `arquivos, terminal, configuracoes, editor, programas, navegador, escritor`; `montarDesktop(raiz, {abrirApp(id), abrirGaveta()})`; `definirTema('claro'|'escuro')` (grava `data-theme` no `<html>` e em localStorage `solos.tema`); evento `solos:tema`.

- [ ] **Step 1: e2e**: a barra mostra o sol à esquerda e a hora à direita; o fundo tem o sol como único elemento; a dock tem Arquivos, Navegador, Terminal, Escritor, Programas e Configurações; o menu de estado (clique à direita da barra) tem o alternador claro/escuro com a gota, e escolher Escuro deixa `--fundo` em `#000` (`rgb(0, 0, 0)`) e sobrevive a `reload()`. Logo após entrar, um aviso de boas-vindas (cartão de vidro, raio 14) desce do topo à direita e some sozinho em 6 s.
- [ ] **Step 2:** `npm run e2e`. Esperado: FAIL.
- [ ] **Step 3:** Implementar. Ícones dos apps: os do GNOME (Adwaita), baixados do repositório `gnome/adwaita-icon-theme` ou dos próprios apps (Nautilus, Console, Settings, Text Editor, Software), em SVG em `web/icones/`, com a licença ao lado; Firefox e Escritor com os ícones oficiais deles. A dock: pílula de vidro, ícones de 48 px, ponto discreto sob o app aberto.
- [ ] **Step 4:** `npm run e2e`. Esperado: PASS.
- [ ] **Step 5: Commit** `web: desktop, dock e claro e escuro`.

### Task 6: Janelas e cenas

**Files:**
- Create: `web/js/janelas.js`, `web/js/cenas/arquivos.js`, `terminal.js`, `configuracoes.js`, `escritor.js`, `sobre.js`
- Modify: `web/solos.css`, `web/js/main.js`

**Interfaces:**
- Consumes: `APPS` (Task 5), `definirTema` (Task 5).
- Produces: `abrirJanela(id) -> HTMLElement` (abrir de novo traz para frente, não duplica); `fecharJanela(id)`; `janelasAbertas() -> string[]`; evento `solos:janelas`. Cada cena: `export function montar(corpo, {lingua})`.

- [ ] **Step 1: e2e**: abrir Arquivos pela dock cria uma janela e marca o ponto na dock; abrir de novo não duplica; arrastar pela barra de título move a janela (`page.mouse`); fechar a remove; em Configurações, a página Aparência alterna claro e escuro (mesmo estado do menu da barra); o "Sobre" mostra "solOS." e o crédito do som.
- [ ] **Step 2:** `npm run e2e`. Esperado: FAIL.
- [ ] **Step 3:** Implementar janelas no estilo libadwaita com os tokens (raio 14, barra de título com os botões à direita, superfície opaca). Abrir: `scale(.96)` e `opacity:0` para 1 em 200 ms; fechar em 150 ms. Arrastar com Pointer Events. Cenas: Arquivos (barra lateral e grade de pastas), Terminal (prompt com `neofetch` da solOS), Configurações (Aparência, Sobre), Escritor (uma nota de boas-vindas).
- [ ] **Step 4:** `npm run e2e`. Esperado: PASS.
- [ ] **Step 5: Commit** `web: janelas e cenas de exemplo`.

### Task 7: Gaveta e busca

**Files:**
- Create: `web/js/busca.js`, `web/js/gaveta.js`, `web/testes/busca.test.mjs`
- Modify: `web/index.html`, `web/solos.css`

**Interfaces:**
- Consumes: `APPS`, `abrirJanela` (Tasks 5 e 6).
- Produces: `buscar(termo, apps, lingua) -> app[]` (sem acento e sem caixa; nome que começa pelo termo vem antes de nome que só contém); `abrirGaveta({foco:'busca'|'grade'})`, `fecharGaveta()`.

- [ ] **Step 1: Testes** `busca.test.mjs`: `"conf"` acha Configurações; `"CONFIG"` também; `"configuracoes"` sem acento acha; `"term"` põe Terminal primeiro; termo vazio devolve todos na ordem da lista.
- [ ] **Step 2:** `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar `buscar`.
- [ ] **Step 4:** `npm test`. Esperado: PASS.
- [ ] **Step 5: e2e** (Review Focus 4): clique no sol abre a gaveta; `Meta` abre a gaveta com foco na busca; `Ctrl+Space` faz o mesmo; digitar "term" e `Enter` abre o Terminal e fecha a gaveta; `Esc` fecha.
- [ ] **Step 6:** Implementar a gaveta: o fundo desfoca atrás (vidro), a grade de apps entra com a mola (escala 0,96 para 1), busca em cima com raio de pílula.
- [ ] **Step 7:** `npm run e2e`. Esperado: PASS.
- [ ] **Step 8: Commit** `web: gaveta e busca`.

### Task 8: Celular, escala e desempenho

**Files:**
- Create: `web/js/escala.js`, `web/testes/movimento.test.mjs`
- Modify: `web/solos.css`, `web/index.html`

**Interfaces:**
- Produces: `encaixar(larguraJanela, alturaJanela) -> {escala, x, y}` para uma tela de 1280×800.

- [ ] **Step 1: Testes**: `encaixar(390, 844)` dá escala `390/1280` e centraliza na vertical; `encaixar(1920, 1080)` dá escala `1.35` (limitada pela altura); `movimento.test.mjs` lê `solos.css` e falha se alguma `transition` ou `@keyframes` mexer em algo além de `transform` e `opacity` (a exceção permitida é `background-color` no tema).
- [ ] **Step 2:** `npm test`. Esperado: FAIL.
- [ ] **Step 3:** Implementar `encaixar` e aplicar com `transform` no contêiner da tela; aviso "Vire o aparelho para ver melhor" só com o aparelho em pé.
- [ ] **Step 4:** `npm test`. Esperado: PASS.
- [ ] **Step 5: e2e** (Review Focus 5): contexto com `viewport 390x844, hasTouch, isMobile`: o fluxo inteiro vai de ligar ao desktop por `tap`, o aviso de virar aparece, e uma janela se arrasta pelo toque.
- [ ] **Step 6:** `npm run e2e`. Esperado: PASS. Medir também: no desktop 1280×800, abrir e fechar 5 janelas com `performance` e conferir que nenhum quadro passa de 50 ms (`PerformanceObserver` de `long-animation-frame`).
- [ ] **Step 7:** Conferência visual no Firefox headless (claro e escuro, desktop e celular), fotos em `docs/prints/vitrine/`.
- [ ] **Step 8: Commit** `web: celular, escala e conferência de desempenho`.

### Task 9: Publicar em grbrands.com.br/solos

**Files:**
- Create: `web/publicar.sh`
- Modify: `README.md` (link da vitrine)

**Interfaces:**
- Consumes: a pasta `web/` inteira.

- [ ] **Step 1:** `publicar.sh` copia `web/` para `~/Downloads/GRB (2)/GRB/solos` sem `testes/`, `node_modules/`, `package*.json` e o próprio script, e lista os arquivos novos e mudados. Não roda o deploy.
- [ ] **Step 2:** Rodar `web/publicar.sh`. Conferir que a lista só tem `solos/`; se aparecer algo de outro projeto, parar e avisar.
- [ ] **Step 3:** Conferir que `solos/` não aparece em nenhum menu do site (`grep -rn '/solos' --include=*.html` em GRB só acha a própria pasta) e que o `noindex` está no `index.html`.
- [ ] **Step 4:** Em comando separado, `cd ~/Downloads/"GRB (2)"/GRB && npx wrangler deploy`.
- [ ] **Step 5:** Rodar o e2e contra `https://grbrands.com.br/solos/` (variável `SOLOS_URL`). Esperado: PASS.
- [ ] **Step 6: Commit e push** `web: vitrine publicada em grbrands.com.br/solos`.
