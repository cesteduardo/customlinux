// Foto de uma tela da vitrine: node testes/foto.mjs <saida.png> [entrada|desktop] [claro|escuro] [LxA]
import { chromium } from 'playwright-core';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { subir } from './servidor.mjs';
const [saida, tela = 'entrada', tema = 'claro', tam = '1280x800'] = process.argv.slice(2);
const [w, h] = tam.split('x').map(Number);
const C = `${homedir()}/.cache/ms-playwright`, p = readdirSync(C).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const exe = [`${C}/${p}/chrome-linux64/chrome`, `${C}/${p}/chrome-linux/chrome`].find(existsSync);
const srv = await subir(4871);
const nav = await chromium.launch({ executablePath: exe });
const page = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce', locale: 'pt-BR' });
await page.addInitScript((t) => localStorage.setItem('solos.tema', t), tema);
await page.goto('http://127.0.0.1:4871/');
if (tela !== 'desligada') { await page.click('#ligar'); await page.waitForSelector('#tela-entrada[data-ativa]', { state: 'attached' }); }
if (tela === 'desktop') { await page.click('#entrada-ir'); await page.waitForSelector('#tela-desktop[data-ativa]', { state: 'attached' }); }
await page.waitForTimeout(500);
await page.screenshot({ path: saida });
await nav.close(); await srv.fechar();
