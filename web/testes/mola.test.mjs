import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarMola } from '../js/mola.js';

function rodar(mola, segundos, dt = 1 / 60) {
  let max = -Infinity, mexendo = true;
  for (let t = 0; t < segundos; t += dt) { mexendo = mola.passo(dt); max = Math.max(max, mola.pos); }
  return { max, mexendo };
}

test('assenta no alvo', () => {
  const m = criarMola(); m.alvo = 100;
  const { mexendo } = rodar(m, 2);
  assert.ok(Math.abs(m.pos - 100) < 0.01, `pos=${m.pos}`);
  assert.equal(mexendo, false);
});

test('passa um tico do ponto (subamortecida)', () => {
  const m = criarMola(); m.alvo = 100;
  const { max } = rodar(m, 2);
  assert.ok(max > 100.5 && max < 110, `max=${max}`);
});

test('dt grande não explode', () => {
  const m = criarMola(); m.alvo = 100;
  m.passo(0.5);
  assert.ok(Number.isFinite(m.pos) && Math.abs(m.pos) <= 1000, `pos=${m.pos}`);
});

test('usa k=260 e c=24 por padrão', () => {
  const m = criarMola();
  assert.equal(m.k, 260); assert.equal(m.c, 24);
});
