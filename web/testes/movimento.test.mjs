// Em movimento, só transform e opacity (visibility pode, é troca seca, não
// é desenhada quadro a quadro).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../solos.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const PERMITIDAS = new Set(['transform', 'opacity', 'visibility', 'none']);

test('transitions só mexem em transform, opacity e visibility', () => {
  for (const [, valor] of css.matchAll(/transition\s*:\s*([^;}]+)/g)) {
    for (const parte of valor.split(',')) {
      const prop = parte.trim().split(/\s+/)[0];
      assert.ok(PERMITIDAS.has(prop), `transition em "${prop}": ${valor.trim()}`);
    }
  }
});

test('@keyframes só mexem em transform e opacity', () => {
  for (const [, nome, corpo] of css.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)) {
    for (const [, prop] of corpo.matchAll(/([\w-]+)\s*:/g)) {
      assert.ok(['transform', 'opacity'].includes(prop), `@keyframes ${nome} mexe em ${prop}`);
    }
  }
});
