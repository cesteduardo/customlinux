import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TEXTOS, t } from '../js/textos.js';

test('mesmas chaves nas duas línguas', () => {
  assert.deepEqual(Object.keys(TEXTOS.pt).sort(), Object.keys(TEXTOS.en).sort());
});

test('nenhum texto vazio', () => {
  for (const l of ['pt', 'en']) for (const [k, v] of Object.entries(TEXTOS[l])) assert.ok(String(v).trim(), `${l}.${k} vazio`);
});

test('nenhum travessão', () => {
  for (const l of ['pt', 'en']) for (const [k, v] of Object.entries(TEXTOS[l])) assert.ok(!/[—–]/.test(v), `${l}.${k} tem travessão: ${v}`);
});

test('t() devolve o texto da língua', () => {
  assert.equal(t('ligar', 'pt'), TEXTOS.pt.ligar);
  assert.equal(t('ligar', 'en'), TEXTOS.en.ligar);
});

test('t() lança em chave ausente', () => {
  assert.throws(() => t('nao-existe', 'pt'), /nao-existe/);
});
