import { test } from 'node:test';
import assert from 'node:assert/strict';
import { encaixar } from '../js/escala.js';

const perto = (a, b) => Math.abs(a - b) < 1e-6;

test('celular em pé: cabe pela largura e centraliza na altura', () => {
  const r = encaixar(390, 844);
  assert.ok(perto(r.escala, 390 / 1280), `escala ${r.escala}`);
  assert.ok(perto(r.x, 0));
  assert.ok(perto(r.y, (844 - 800 * (390 / 1280)) / 2), `y ${r.y}`);
});

test('tela larga: limitada pela altura e centralizada na largura', () => {
  const r = encaixar(1920, 1080);
  assert.ok(perto(r.escala, 1.35), `escala ${r.escala}`);
  assert.ok(perto(r.x, (1920 - 1280 * 1.35) / 2) && perto(r.y, 0));
});

test('na medida exata, escala 1', () => {
  assert.deepEqual(encaixar(1280, 800), { escala: 1, x: 0, y: 0 });
});
