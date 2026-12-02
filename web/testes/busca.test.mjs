import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buscar } from '../js/busca.js';
import { APPS } from '../js/apps.js';

const ids = (r) => r.map((a) => a.id);

test('"conf" acha Configurações', () => {
  assert.deepEqual(ids(buscar('conf', APPS, 'pt')), ['configuracoes']);
});
test('caixa alta não importa', () => {
  assert.deepEqual(ids(buscar('CONFIG', APPS, 'pt')), ['configuracoes']);
});
test('sem acento acha com acento', () => {
  assert.deepEqual(ids(buscar('configuracoes', APPS, 'pt')), ['configuracoes']);
});
test('quem começa pelo termo vem antes de quem só contém', () => {
  // "ter": Terminal começa; nenhum outro começa, mas "Editor de Texto"... não contém "ter"
  const r = ids(buscar('e', APPS, 'pt'));
  assert.equal(r[0], 'escritor'); // "Escritor" e "Editor de Texto" começam com "e"; ordem da lista desempata
  assert.ok(r.indexOf('editor') < r.indexOf('terminal'), `ordem: ${r}`);
});
test('busca na língua escolhida', () => {
  assert.deepEqual(ids(buscar('files', APPS, 'en')), ['arquivos']);
});
test('termo vazio devolve todos na ordem da lista', () => {
  assert.deepEqual(ids(buscar('  ', APPS, 'pt')), ids(APPS));
});
