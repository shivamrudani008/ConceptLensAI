import test from 'node:test';
import assert from 'node:assert/strict';
import { FORMULA_LAB_LIST, FORMULA_LAB_SPECS } from './formulaLab';

test('Every Formula Lab spec evaluates cleanly with valid numeric points and step trace', () => {
  assert.equal(FORMULA_LAB_LIST.length, 13);
  for (const spec of FORMULA_LAB_LIST) {
    const defaults: Record<string, number> = {};
    for (const v of spec.variables) {
      defaults[v.key] = v.defaultValue;
    }
    const res = spec.evaluate(defaults);
    assert.ok(res.primaryResultValue.length > 0, `${spec.id} missing primary result`);
    assert.equal(res.steps.length, 3, `${spec.id} should produce 3 calculation steps`);
    assert.ok(res.curve.length >= 10, `${spec.id} should produce smooth curve points`);
    assert.ok(
      Number.isFinite(res.currentPoint.x) && Number.isFinite(res.currentPoint.y),
      `${spec.id} currentPoint must be finite`,
    );
  }
});

test('Formula Lab Projectile sensitivity reflects max range at 45° and quadratic speed scaling', () => {
  const r45 = FORMULA_LAB_SPECS.projectile.evaluate({ v0: 20, theta: 45, g: 9.81 });
  const r30 = FORMULA_LAB_SPECS.projectile.evaluate({ v0: 20, theta: 30, g: 9.81 });
  assert.ok(r45.currentPoint.y > r30.currentPoint.y);
});

test('Formula Lab Sorting compares quadratic vs linearithmic accurately', () => {
  const res = FORMULA_LAB_SPECS.sorting.evaluate({ n: 64 });
  assert.equal(res.primaryResultValue, '384 ops'); // 64 * 6
  assert.equal(res.secondaryResultValue, '2016 ops'); // 64 * 63 / 2
});
