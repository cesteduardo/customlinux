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
