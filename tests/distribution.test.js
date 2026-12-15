import test from 'node:test';
import assert from 'node:assert/strict';
import { readValue, fertilizer, seeds } from '../lib/distribution.js';

test('Adubo em linha, teste de 50 m e diferença medida', () => {
  const result = fertilizer({ dose: 300, spacing: 50, distance: 50, area: 10, observed: 675 });
  assert.equal(result.perMeter, 15);
  assert.equal(result.target, 750);
  assert.equal(result.totalKg, 3000);
  assert.equal(result.actualRate, 270);
  assert.ok(Math.abs(result.deviation + 10) < 1e-8);
  assert.equal(fertilizer({ dose: 500, spacing: 45, distance: 50 }).target, 1125);
});

test('Adubo a lanço em kg por faixa efetiva', () => {
  const result = fertilizer({ dose: 300, width: 12, distance: 50, observed: 0 });
  assert.equal(result.target, 18);
  assert.equal(result.actualRate, 0);
  assert.equal(result.deviation, -100);
  assert.equal(result.totalKg, null);
});

test('Plantas/ha, germinação, peso de mil sementes e área', () => {
  const result = seeds({ population: 54000, germination: 90, spacing: 50, distance: 50, pms: 300, area: 10, observed: 165 });
  assert.equal(result.perHa, 60000);
  assert.equal(result.perMeter, 3);
  assert.equal(result.gapCm, 100 / 3);
  assert.equal(result.target, 150);
  assert.equal(result.totalSeeds, 600000);
  assert.equal(result.kgHa, 18);
  assert.equal(result.totalKg, 180);
  assert.equal(result.actualRate, 3.3);
  assert.ok(Math.abs(result.deviation - 10) < 1e-8);
});

test('Dose direta não recebe correção adicional nem arredondamento intermediário', () => {
  const result = seeds({ rate: 70000, spacing: 45, distance: 50 });
  assert.equal(result.target, 157.5);
  assert.equal(result.kgHa, null);
  assert.equal(result.deviation, null);
});

test('Formato brasileiro e validação de entradas', () => {
  assert.equal(readValue('0,5'), 0.5);
  assert.equal(readValue('45.5'), 45.5);
  assert.equal(readValue('60.000', { count: true }), 60000);
  assert.equal(readValue('', { optional: true }), null);
  assert.equal(readValue('0', { allowZero: true }), 0);
  for (const value of ['', '0', '-1', '1e6', 'dez', '1,2,3', 'Infinity']) {
    assert.ok(Number.isNaN(readValue(value)));
  }
  assert.ok(Number.isNaN(readValue('110', { percent: true })));
  assert.ok(Number.isNaN(readValue('1.5', { count: true })));
});
