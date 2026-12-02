// Foto do desktop com janelas: node testes/foto-janelas.mjs <saida.png> <claro|escuro> app1,app2,...
import { chromium } from 'playwright-core';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { subir } from './servidor.mjs';
const [saida, tema = 'claro', apps = 'configuracoes'] = process.argv.slice(2);
const C = `${homedir()}/.cache/ms-playwright`, p = readdirSync(C).filter((d) => /^chromium-\d+$/.test(d)).sort().pop();
const exe = [`${C}/${p}/chrome-linux64/chrome`, `${C}/${p}/chrome-linux/chrome`].find(existsSync);
const srv = await subir(4873);
const nav = await chromium.launch({ executablePath: exe });
const page = await nav.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'pt-BR' });
await page.addInitScript((t) => localStorage.setItem('solos.tema', t), tema);
await page.goto('http://127.0.0.1:4873/');
await page.click('#ligar'); await page.click('#entrada-ir');
await page.waitForTimeout(7000);
for (const a of apps.split(',')) { await page.click(`#dock [data-app=${a}]`); await page.waitForTimeout(250); }
await page.waitForTimeout(400);
await page.screenshot({ path: saida });
await nav.close(); await srv.fechar();
