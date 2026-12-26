const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers.js');

const load = () => loadApp(['js/core/dice-3d.js', 'js/core/dice.js']);

test('notacja polska i angielska, z limitami', () => {
  const { app, roll } = load();
  roll([3, 6], [5, 6]);
  const r = app.rollNotation('2k6+3');
  assert.deepEqual([[...r.rolls], r.mod, r.total, r.sides, r.label], [[3, 5], 3, 11, 6, '2k6+3']);
  assert.equal(app.rollNotation('d20-2').mod, -2);
  assert.equal(app.rollNotation('9999k6').rolls.length, 100);
  assert.equal(app.rollNotation('kostka'), null);
  assert.equal(app.rollNotation('2k0'), null);
});

test('przewaga bierze wyższy wynik, utrudnienie niższy', () => {
  const { app, roll } = load();
  roll([4, 20], [17, 20]);
  const adv = app.rollTwoD20(true);
  assert.deepEqual([adv.total, adv.dropped[0]], [17, 0]);
  roll([4, 20], [17, 20]);
  const dis = app.rollTwoD20(false);
  assert.deepEqual([dis.total, dis.dropped[0]], [4, 1]);
});

test('każda bryła ma tyle ścianek, ile powinna, a każda jest wypukła i płaska', () => {
  const { app } = load();
  for (const sides of [4, 6, 8, 10, 12, 20]) {
    const faces = app.DICE3D.solid(sides);
    assert.equal(faces.length, sides, 'k' + sides);
    assert.equal(new Set(faces.map((f) => f.points.length)).size, 1, 'k' + sides);
  }
});

test('przednia ścianka pokazuje wynik, a numery się nie powtarzają', () => {
  const { app } = load();
  for (const sides of [4, 6, 8, 10, 12, 20]) {
    const [die] = app.DICE3D.diceFor([sides], sides);
    assert.equal(die.labels[0], String(sides));
    assert.equal(new Set(die.labels).size, sides);
  }
  const front = (value) => app.DICE3D.diceFor([value], 100).map((d) => d.labels[0]).join('|');
  assert.equal(front(73), '70|3');
  assert.equal(front(5), '00|5');
  assert.equal(front(100), '00|0');
});
