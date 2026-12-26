const test = require('node:test');
const assert = require('node:assert/strict');
const { loadCombat, readJson, loadApp } = require('./helpers.js');

const withUndo = () => {
  const loaded = loadCombat(['js/core/timers.js', 'js/core/storage.js', 'js/modules/undo.js', 'js/modules/encounters.js']);
  loaded.app.savePlayers = () => {};
  loaded.app.renderPlayers = () => {};
  return loaded;
};

test('cofnięcie obrażeń przywraca walkę i kartę postaci', () => {
  const { app } = withUndo();
  app.players = [{ id: 'p1', name: 'Pip', role: 'Gracz', level: 3, hp: 20, conditions: [], exhaustionLevel: 0, slots: {} }];
  const c = app.addCombatant({ name: 'Pip', playerId: 'p1', role: 'Gracz', hp: 20, maxHp: 20 });
  app.UNDO.begin();
  app.applyDamage(c.id, 25);
  assert.equal(app.players[0].hp, 0);
  assert.ok(app.combatants[0].conditions.includes('Nieprzytomny'));
  assert.equal(app.UNDO.undo(), true);
  assert.equal(app.combatants[0].hp, 20);
  assert.equal(app.combatants[0].conditions.length, 0);
  assert.equal(app.players[0].hp, 20);
  assert.equal(app.players[0].conditions.length, 0);
});

test('jedna akcja to jedno cofnięcie, a kolejne cofają się po kolei', () => {
  const { app } = withUndo();
  const c = app.addCombatant({ name: 'Ork', hp: 30, maxHp: 30 });
  app.UNDO.begin();
  app.applyDamage(c.id, 5);
  app.applyDamage(c.id, 5);
  app.UNDO.begin();
  app.applyDamage(c.id, 7);
  app.UNDO.undo();
  assert.equal(app.combatants[0].hp, 20);
  app.UNDO.undo();
  assert.equal(app.combatants[0].hp, 30);
  assert.equal(app.UNDO.undo(), false);
});

test('cofnięcie nie rusza późniejszej poprawki w karcie postaci', () => {
  const { app } = withUndo();
  app.players = [{ id: 'p1', name: 'Pip', role: 'Gracz', level: 3, hp: 20, conditions: [], exhaustionLevel: 0 }];
  const c = app.addCombatant({ name: 'Pip', playerId: 'p1', role: 'Gracz', hp: 20, maxHp: 20 });
  app.UNDO.begin();
  app.applyDamage(c.id, 5);
  app.players[0].hp = 18;
  app.UNDO.undo();
  assert.equal(app.players[0].hp, 18);
});

test('cofnięcie resetu oddaje całą walkę', () => {
  const { app } = withUndo();
  app.addCombatant({ name: 'Ork', hp: 30, maxHp: 30, init: 5 });
  app.addCombatant({ name: 'Elf', role: 'Gracz', hp: 10, maxHp: 10, init: 15 });
  app.startBattle();
  app.UNDO.begin();
  app.resetBattle();
  assert.equal(app.combatants.length, 0);
  app.UNDO.undo();
  assert.equal(app.combatants.length, 2);
  assert.equal(app.combatStarted, true);
});

test('starcie wraca z zapisu z pełnymi danymi i wchodzi do walki', () => {
  const { app } = withUndo();
  app.addCombatant({ name: 'Goblin', hp: 7, maxHp: 7, cr: 0.25, attacks: [{ name: 'Sejmitar', bonus: 4, dmg: '1k6+2' }], vulnerabilities: ['ogień'] });
  app.addCombatant({ name: 'Goblin', hp: 3, maxHp: 7, cr: 0.25 });
  const enemies = app.enemiesFromBattle();
  assert.equal(enemies.length, 1);
  assert.equal(enemies[0].count, 2);
  app.saveEncounters([{ id: 1, name: 'Zasadzka', enemies }]);
  app.combatants.length = 0;
  app.startEncounter(1);
  assert.equal(app.combatants.length, 2);
  assert.ok(app.combatants.every((c) => c.hp === 7 && c.cr === 0.25 && c.attacks[0].bonus === 4 && c.vulnerabilities[0] === 'ogień'));
  assert.notEqual(app.combatants[0].id, app.combatants[1].id);
});

test('podatność podwaja obrażenia, a zależna od broni tylko przypomina', () => {
  const { app } = withUndo();
  assert.equal(app.adjustDamageByType({ conditions: [], vulnerabilities: ['ogień'] }, 6, 'ogień').amount, 12);
  assert.equal(app.adjustDamageByType({ conditions: [], vulnerabilities: ['kłute (magiczna broń dobrych istot)'] }, 6, 'kłute').amount, 6);
});
