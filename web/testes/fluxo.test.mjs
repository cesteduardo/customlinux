import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarFluxo } from '../js/fluxo.js';

test('começa desligada', () => {
  assert.equal(criarFluxo().estado, 'desligada');
});

test('ligar, abertura-fim e entrar levam ao desktop', () => {
  const f = criarFluxo();
  f.ir('ligar'); assert.equal(f.estado, 'abertura');
  f.ir('abertura-fim'); assert.equal(f.estado, 'entrada');
  f.ir('entrar'); assert.equal(f.estado, 'desktop');
});

test('evento fora de hora não muda nada', () => {
  const f = criarFluxo();
  assert.equal(f.ir('entrar'), false);
  assert.equal(f.estado, 'desligada');
});

test('sair do desktop volta à entrada', () => {
  const f = criarFluxo();
  ['ligar', 'abertura-fim', 'entrar', 'sair'].forEach((e) => f.ir(e));
  assert.equal(f.estado, 'entrada');
});

test('desligar do desktop volta a desligada', () => {
  const f = criarFluxo();
  ['ligar', 'abertura-fim', 'entrar', 'desligar'].forEach((e) => f.ir(e));
  assert.equal(f.estado, 'desligada');
});

test('avisa quem escuta a cada troca', () => {
  const vistos = [];
  const f = criarFluxo((estado) => vistos.push(estado));
  ['ligar', 'abertura-fim'].forEach((e) => f.ir(e));
  assert.deepEqual(vistos, ['abertura', 'entrada']);
});
