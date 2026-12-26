const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCombat } = require('./helpers.js');

const hero = (extra) => ({ name: 'Bohater', role: 'Gracz', hp: 20, maxHp: 20, init: 10, ...extra });
const enemy = (extra) => ({ name: 'Ork', role: 'Wróg', hp: 15, maxHp: 15, init: 5, cr: 1, ...extra });

test('inicjatywa sortuje malejąco, a dołączenie w trakcie nie zmienia aktywnej postaci', () => {
  const { app } = loadCombat();
  app.addCombatant(enemy());
  app.addCombatant(hero());
  app.startBattle();
  assert.equal(app.combatants[app.currentTurn].name, 'Bohater');
  app.addCombatant(enemy({ name: 'Smok', init: 25 }));
  assert.equal(app.combatants[0].name, 'Smok');
  assert.equal(app.combatants[app.currentTurn].name, 'Bohater');
});

test('runda rośnie, także gdy pierwsza postać jest pokonana', () => {
  const { app } = loadCombat();
  app.addCombatant(enemy({ name: 'Goblin', init: 20 }));
  app.addCombatant(hero());
  app.addCombatant(enemy());
  app.startBattle();
  app.combatants[0].hp = 0;
  app.nextTurn();
  app.nextTurn();
  assert.equal(app.round, 1);
  app.nextTurn();
  assert.equal(app.round, 2);
  assert.equal(app.combatants[app.currentTurn].name, 'Bohater');
});

test('umierający bohater dostaje turę, ustabilizowany i martwy nie', () => {
  const { app } = loadCombat();
  assert.equal(app.canTakeTurn(hero({ hp: 0 })), true);
  assert.equal(app.canTakeTurn(hero({ hp: 0, deathSaves: { stable: true, failures: 0 } })), false);
  assert.equal(app.canTakeTurn(hero({ hp: 0, deathSaves: { stable: false, failures: 3 } })), false);
  assert.equal(app.canTakeTurn(enemy({ hp: 0 })), false);
});

test('przewaga i utrudnienie znoszą się', () => {
  const { app } = loadCombat();
  const attacker = hero({ conditions: ['Niewidzialny'] });
  assert.equal(app.getAttackModifier(attacker, enemy({ conditions: [] })), 1);
  assert.equal(app.getAttackModifier(attacker, enemy({ conditions: ['Unik'] })), 0);
  assert.equal(app.getAttackModifier(hero({ conditions: [] }), enemy({ conditions: ['Unik'] })), -1);
});

test('odporność dzieli obrażenia na pół, niewrażliwość je zeruje', () => {
  const { app } = loadCombat();
  assert.equal(app.adjustDamageByType({ resistances: ['ogień'] }, 11, 'ogień').amount, 5);
  assert.equal(app.adjustDamageByType({ immunities: ['ogień'] }, 11, 'ogień').amount, 0);
  assert.equal(app.adjustDamageByType({ resistances: ['zimno'] }, 11, 'ogień').amount, 11);
  assert.equal(app.adjustDamageByType({ resistances: ['cięte (niemagiczne)'] }, 11, 'cięte').amount, 11);
});

test('0 PW przerywa koncentrację, a krytyk w nieprzytomnego to dwie porażki', () => {
  const { app } = loadCombat();
  const c = app.addCombatant(hero({ conditions: ['Koncentracja'] }));
  app.applyDamage(c.id, 50);
  assert.equal(c.hp, 0);
  assert.deepEqual([...c.conditions], ['Nieprzytomny']);
  app.applyDamage(c.id, 3, '', null, { crit: true });
  assert.equal(c.deathSaves.failures, 2);
  app.applyHeal(c.id, 5);
  assert.equal(c.hp, 5);
  assert.deepEqual([...c.conditions], []);
});

test('rzuty przeciw śmierci: 1 to dwie porażki, 20 budzi postać', () => {
  const { app, roll } = loadCombat();
  const c = app.addCombatant(hero({ hp: 0 }));
  roll([1, 20]);
  app.rollDeathSave(c.id);
  assert.equal(c.deathSaves.failures, 2);
  roll([20, 20]);
  app.rollDeathSave(c.id);
  assert.equal(c.hp, 1);
});

test('mnożnik trudności zależy od liczby wrogów i wielkości drużyny', () => {
  const difficulty = (heroes, enemies) => {
    const { app } = loadCombat();
    for (let i = 0; i < heroes; i++) app.addCombatant(hero());
    for (let i = 0; i < enemies; i++) app.addCombatant(enemy());
    const d = app.calculateEncounterDifficulty();
    return d.adjustedXp / d.totalXp;
  };
  assert.equal(difficulty(4, 1), 1);
  assert.equal(difficulty(4, 2), 1.5);
  assert.equal(difficulty(4, 3), 2);
  assert.equal(difficulty(2, 1), 1.5);
  assert.equal(difficulty(6, 1), 0.5);
  assert.equal(difficulty(2, 15), 5);
});

test('czar bez wolnego slotu nie zostaje rzucony', () => {
  const { app } = loadCombat();
  app.players = [{ id: 'p1', name: 'Mag', slots: { 3: { total: 1, used: 0 } } }];
  const c = { playerId: 'p1' };
  assert.equal(app.spendSpellSlot(c, 3).ok, true);
  assert.equal(app.spendSpellSlot(c, 3).ok, false);
  assert.equal(app.players[0].slots[3].used, 1);
});
