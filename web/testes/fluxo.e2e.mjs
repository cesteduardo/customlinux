// Testes de fluxo da vitrine no Chromium (playwright-core + Chromium do cache).
// Uso: npm run e2e            (sobe o servidor local na porta 4870)
//      SOLOS_URL=https://grbrands.com.br/solos/ npm run e2e   (no ar)
// Para no primeiro erro, com código 1.
import { chromium } from 'playwright-core';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { subir } from './servidor.mjs';

const CACHE = `${homedir()}/.cache/ms-playwright`;
const pasta = readdirSync(CACHE).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const CHROME = [`${CACHE}/${pasta}/chrome-linux64/chrome`, `${CACHE}/${pasta}/chrome-linux/chrome`].find(existsSync);

const local = !process.env.SOLOS_URL;
const servidor = local ? await subir(4870) : null;
const URL_BASE = process.env.SOLOS_URL || 'http://127.0.0.1:4870/';

const casos = [];
const caso = (nome, fn) => casos.push({ nome, fn });

// abre uma página nova; guarda os erros de página para cada caso conferir
async function abrir(navegador, opcoes = {}) {
  const ctx = await navegador.newContext({ viewport: { width: 1280, height: 800 }, ...opcoes });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.erros = [];
  page.on('pageerror', (e) => page.erros.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') page.erros.push(m.text()); });
  await page.goto(URL_BASE);
  return page;
}
function confere(cond, msg) { if (!cond) throw new Error(msg); }

// ------------------------------------------------------------------ casos
caso('página abre', async (nav) => {
  const page = await abrir(nav);
  const fonte = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  confere(fonte.startsWith('Inter'), `fonte = ${fonte}`);
  const robots = await page.getAttribute('meta[name=robots]', 'content');
  confere(/noindex/.test(robots), 'sem noindex');
  confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  await page.context().close();
});


caso('PT/EN troca o texto e fica depois de recarregar', async (nav) => {
  const page = await abrir(nav, { locale: 'pt-BR' });
  confere((await page.textContent('#ligar')).includes('Ligar'), 'não começou em português');
  await page.click('#lingua [data-lingua=en]');
  confere((await page.textContent('#ligar')).includes('Power on'), 'não trocou para o inglês');
  await page.reload();
  confere((await page.textContent('#ligar')).includes('Power on'), 'não ficou em inglês');
  confere(await page.evaluate(() => document.documentElement.lang) === 'en', 'lang não virou en');
  await page.context().close();
});


const ativa = (page, id) => page.waitForSelector(`#${id}[data-ativa]`, { state: 'attached' });

caso('ligar passa pela abertura de vidro, toca o som e chega à entrada em até 5 s', async (nav) => {
  const page = await abrir(nav);
  const t0 = Date.now();
  await page.click('#ligar');
  await ativa(page, 'tela-abertura');
  await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached', timeout: 5000 });
  const html = await page.evaluate(() => ({ ...document.documentElement.dataset }));
  confere(html.abertura === 'vidro', `abertura = ${html.abertura}`);
  confere(html.som === 'tocou', `som = ${html.som}`);
  confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  console.log(`   (entrada em ${Date.now() - t0} ms)`);
  await page.context().close();
});

caso('sem WebGL2 a abertura é em CSS e chega à entrada', async () => {
  const nav2 = await chromium.launch({ executablePath: CHROME, args: ['--disable-webgl', '--disable-webgl2'] });
  try {
    const page = await abrir(nav2);
    await page.click('#ligar');
    await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached', timeout: 5000 });
    const abertura = await page.evaluate(() => document.documentElement.dataset.abertura);
    confere(abertura === 'css', `abertura = ${abertura}`);
    confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  } finally { await nav2.close(); }
});

caso('som que falha não trava nem mostra erro', async (nav) => {
  const page = await abrir(nav);
  await page.route('**/entrada.mp3', (r) => r.abort());
  await page.click('#ligar');
  await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached', timeout: 5000 });
  const erros = page.erros.filter((e) => !/Failed to load resource/.test(e));
  confere(erros.length === 0, `erros: ${erros.join(' | ')}`);
  confere(await page.evaluate(() => document.documentElement.dataset.som) === 'falhou', 'som não marcado como falhou');
  await page.context().close();
});

caso('movimento reduzido vai direto à entrada, sem som', async (nav) => {
  const page = await abrir(nav, { reducedMotion: 'reduce' });
  await page.click('#ligar');
  await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached', timeout: 1000 });
  confere(await page.evaluate(() => document.documentElement.dataset.som) === undefined, 'tocou som');
  await page.context().close();
});


// atalho para as próximas telas: com movimento reduzido, ligar vai direto à entrada
async function naEntrada(nav, opcoes = {}) {
  const page = await abrir(nav, { reducedMotion: 'reduce', locale: 'pt-BR', ...opcoes });
  await page.click('#ligar');
  await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached' });
  return page;
}

caso('entrada mostra visitante, hora, senha e o crédito; Enter entra', async (nav) => {
  const page = await naEntrada(nav);
  confere((await page.textContent('#entrada-nome')).trim() === 'Visitante', 'sem o nome Visitante');
  confere(/^\d{1,2}:\d{2}$/.test((await page.textContent('#entrada-hora')).trim()), 'sem a hora');
  confere(await page.isVisible('#entrada-senha'), 'sem o campo de senha');
  const credito = await page.textContent('#entrada .credito');
  confere(/Desenvolvido por/.test(credito) && /GR Brands/.test(credito), `crédito: ${credito}`);
  confere(await page.isVisible('#entrada .credito img[src$="gr-simbolo.svg"]'), 'sem o símbolo da GR');
  await page.fill('#entrada-senha', 'qualquer');
  await page.press('#entrada-senha', 'Enter');
  await page.waitForSelector('#tela-desktop[data-ativa]', { state: 'attached' });
  await page.context().close();
});

caso('o botão de entrar também entra', async (nav) => {
  const page = await naEntrada(nav);
  await page.click('#entrada-ir');
  await page.waitForSelector('#tela-desktop[data-ativa]', { state: 'attached' });
  await page.context().close();
});


async function noDesktop(nav, opcoes = {}) {
  const page = await naEntrada(nav, opcoes);
  await page.click('#entrada-ir');
  await page.waitForSelector('#tela-desktop[data-ativa]', { state: 'attached' });
  return page;
}

caso('desktop: sol à esquerda, hora à direita, fundo com o sol, dock na ordem', async (nav) => {
  const page = await noDesktop(nav);
  const sol = await page.locator('#barra-sol').boundingBox();
  const hora = await page.locator('#barra-hora').boundingBox();
  confere(sol && sol.x < 40, `sol em x=${sol?.x}`);
  confere(hora && hora.x > 1000, `hora em x=${hora?.x}`);
  confere(/^\d{1,2}:\d{2}$/.test((await page.textContent('#barra-hora')).trim()), 'hora fora do formato');
  confere(await page.$eval('#tela-desktop', (el) => el.classList.contains('papel')), 'fundo sem o papel com o sol');
  const dock = await page.$$eval('#dock [data-app]', (els) => els.map((e) => e.dataset.app));
  confere(dock.join() === 'arquivos,navegador,terminal,escritor,programas,configuracoes', `dock: ${dock}`);
  confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  await page.context().close();
});

caso('menu de estado alterna para o escuro, que fica depois de recarregar', async (nav) => {
  const page = await noDesktop(nav);
  await page.click('#barra-estado');
  await page.waitForSelector('#menu-estado[data-aberto]', { state: 'visible' });
  await page.click('#menu-estado [data-tema=escuro]');
  const fundo = await page.$eval('#tela', (el) => getComputedStyle(el).backgroundColor);
  confere(fundo === 'rgb(0, 0, 0)', `fundo = ${fundo}`);
  await page.reload();
  confere(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'não ficou escuro');
  await page.context().close();
});

caso('aviso de boas-vindas aparece ao entrar e some sozinho', async (nav) => {
  const page = await noDesktop(nav);
  await page.waitForSelector('#aviso-ola[data-aberto]', { state: 'visible' });
  confere(/Boas-vindas/.test(await page.textContent('#aviso-ola')), 'texto do aviso');
  await page.waitForSelector('#aviso-ola:not([data-aberto])', { state: 'attached', timeout: 8000 });
  await page.context().close();
});

caso('sair volta à entrada e desligar volta à tela apagada', async (nav) => {
  const page = await noDesktop(nav);
  await page.click('#barra-estado');
  await page.click('#menu-estado [data-acao=sair]');
  await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached' });
  await page.click('#entrada-ir');
  await page.click('#barra-estado');
  await page.click('#menu-estado [data-acao=desligar]');
  await page.waitForSelector('#tela-desligada[data-ativa]', { state: 'attached' });
  await page.context().close();
});


caso('janela: abre pela dock, marca o ponto, não duplica, arrasta e fecha', async (nav) => {
  const page = await noDesktop(nav);
  await page.click('#dock [data-app=arquivos]');
  await page.waitForSelector('.janela[data-app=arquivos]');
  await page.waitForSelector('#dock [data-app=arquivos][data-aberto]', { state: 'attached' });
  await page.click('#dock [data-app=arquivos]');
  confere(await page.locator('.janela[data-app=arquivos]').count() === 1, 'duplicou');
  await page.waitForTimeout(300);
  const antes = await page.locator('.janela[data-app=arquivos]').boundingBox();
  const barra = await page.locator('.janela[data-app=arquivos] .janela-titulo').boundingBox();
  await page.mouse.move(barra.x + barra.width / 2, barra.y + barra.height / 2);
  await page.mouse.down();
  await page.mouse.move(barra.x + barra.width / 2 + 100, barra.y + barra.height / 2 + 60, { steps: 6 });
  await page.mouse.up();
  const depois = await page.locator('.janela[data-app=arquivos]').boundingBox();
  confere(Math.abs(depois.x - antes.x - 100) < 3 && Math.abs(depois.y - antes.y - 60) < 3, `arrastou ${depois.x - antes.x}, ${depois.y - antes.y}`);
  await page.click('.janela[data-app=arquivos] [data-fechar]');
  await page.waitForSelector('.janela[data-app=arquivos]', { state: 'detached' });
  confere(!(await page.$('#dock [data-app=arquivos][data-aberto]')), 'ponto ficou na dock');
  confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  await page.context().close();
});

caso('todo app da dock abre uma janela com conteúdo', async (nav) => {
  const page = await noDesktop(nav);
  for (const id of ['arquivos', 'navegador', 'terminal', 'escritor', 'programas', 'configuracoes']) {
    await page.click(`#dock [data-app=${id}]`);
    await page.waitForSelector(`.janela[data-app=${id}] .janela-corpo > *`);
  }
  confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  await page.context().close();
});

caso('Configurações alterna o tema junto com o menu da barra, e o Sobre traz a marca e o crédito do som', async (nav) => {
  const page = await noDesktop(nav);
  await page.click('#dock [data-app=configuracoes]');
  await page.click('.janela[data-app=configuracoes] [data-tema=escuro]');
  confere(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'não escureceu');
  confere(await page.$eval('#menu-estado [data-tema=escuro]', (b) => b.getAttribute('aria-pressed')) === 'true', 'menu da barra fora de sincronia');
  await page.click('.janela[data-app=configuracoes] [data-pagina=sobre]');
  const sobre = await page.textContent('.janela[data-app=configuracoes] .janela-corpo');
  confere(/solOS/.test(sobre) && /JAMBATI/.test(sobre) && /CC BY 4\.0/.test(sobre), `sobre: ${sobre.slice(0, 120)}`);
  await page.context().close();
});


caso('gaveta: sol abre, Super e Ctrl+Espaço abrem com foco na busca, Enter abre o app, Esc fecha', async (nav) => {
  const page = await noDesktop(nav);
  await page.click('#barra-sol');
  await page.waitForSelector('#gaveta[data-aberta]', { state: 'visible' });
  confere(await page.locator('#gaveta [data-app]').count() === 7, 'a grade não tem os 7 apps');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#gaveta:not([data-aberta])', { state: 'attached' });

  await page.keyboard.press('Meta');
  await page.waitForSelector('#gaveta[data-aberta]', { state: 'visible' });
  confere(await page.evaluate(() => document.activeElement?.id) === 'gaveta-busca', 'Super não pôs o foco na busca');
  await page.keyboard.press('Escape');
  await page.waitForSelector('#gaveta:not([data-aberta])', { state: 'attached' });

  await page.keyboard.press('Control+Space');
  await page.waitForSelector('#gaveta[data-aberta]', { state: 'visible' });
  confere(await page.evaluate(() => document.activeElement?.id) === 'gaveta-busca', 'Ctrl+Espaço não pôs o foco na busca');
  await page.keyboard.type('term');
  confere(await page.locator('#gaveta [data-app]:visible').count() === 1, 'a busca não filtrou');
  await page.keyboard.press('Enter');
  await page.waitForSelector('.janela[data-app=terminal]');
  await page.waitForSelector('#gaveta:not([data-aberta])', { state: 'attached' });
  confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  await page.context().close();
});

caso('busca sem resultado diz que não achou', async (nav) => {
  const page = await noDesktop(nav);
  await page.keyboard.press('Control+Space');
  await page.keyboard.type('xyzw');
  confere(/Nada encontrado/.test(await page.textContent('#gaveta')), 'sem a mensagem de nada encontrado');
  await page.context().close();
});


caso('celular em pé: tudo pelo toque, aviso de virar, janela arrasta com o dedo', async (nav) => {
  const page = await abrir(nav, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce', locale: 'pt-BR' });
  confere(await page.isVisible('#virar'), 'sem o aviso de virar');
  await page.tap('#ligar');
  await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached' });
  await page.tap('#entrada-ir');
  await page.waitForSelector('#tela-desktop[data-ativa]', { state: 'attached' });
  const tela = await page.locator('#tela').boundingBox();
  confere(Math.abs(tela.width - 390) < 1 && tela.y > 100, `tela fora do lugar: ${JSON.stringify(tela)}`);
  await page.tap('#dock [data-app=arquivos]');
  await page.waitForSelector('.janela[data-app=arquivos]:not(.abrindo)');
  await page.waitForTimeout(300);
  const antes = await page.locator('.janela[data-app=arquivos]').boundingBox();
  const barra = await page.locator('.janela[data-app=arquivos] .janela-titulo').boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const x0 = barra.x + barra.width / 3, y0 = barra.y + barra.height / 2;
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + i * 10, y: y0 + i * 5 }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const depois = await page.locator('.janela[data-app=arquivos]').boundingBox();
  confere(Math.abs(depois.x - antes.x - 60) < 3 && Math.abs(depois.y - antes.y - 30) < 3, `o dedo arrastou ${depois.x - antes.x}, ${depois.y - antes.y}`);
  confere(page.erros.length === 0, `erros: ${page.erros.join(' | ')}`);
  await page.context().close();
});

caso('deitado não mostra o aviso de virar', async (nav) => {
  const page = await abrir(nav, { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  confere(!(await page.isVisible('#virar')), 'aviso de virar com o aparelho deitado');
  await page.context().close();
});

caso('desempenho: abrir e fechar 5 janelas sem quadro acima de 50 ms', async (nav) => {
  const page = await noDesktop(nav, { reducedMotion: 'no-preference' });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    window.__longos = [];
    new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__longos.push(Math.round(e.duration)))).observe({ type: 'long-animation-frame' });
  });
  for (const id of ['arquivos', 'navegador', 'terminal', 'escritor', 'configuracoes']) {
    await page.click(`#dock [data-app=${id}]`);
    await page.waitForTimeout(260);
  }
  for (const id of ['arquivos', 'navegador', 'terminal', 'escritor', 'configuracoes']) {
    await page.click(`.janela[data-app=${id}] [data-fechar]`);
    await page.waitForTimeout(200);
  }
  const longos = await page.evaluate(() => window.__longos);
  confere(longos.every((d) => d <= 50), `quadros longos: ${longos.join(', ')} ms`);
  await page.context().close();
});

// ------------------------------------------------------------------ roda
const navegador = await chromium.launch({ executablePath: CHROME, args: ['--enable-unsafe-swiftshader'] });
let falhou = false;
for (const c of casos) {
  const t0 = Date.now();
  try { await c.fn(navegador); console.log(`ok: ${c.nome} (${Date.now() - t0} ms)`); }
  catch (e) { console.log(`FALHOU: ${c.nome}\n  ${e.message}`); falhou = true; break; }
}
await navegador.close();
if (servidor) await servidor.fechar();
process.exit(falhou ? 1 : 0);
