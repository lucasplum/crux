const test = require('node:test');
const assert = require('node:assert/strict');
const { readJson } = require('./helpers.js');

const spells = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].flatMap((l) => readJson(`data/spells/level-${l}.json`));
const srd = spells.filter((s) => s.source === 'SRD 5.1');
const CLASSES = ['Bard', 'Czarodziej', 'Czarownik', 'Druid', 'Kapłan', 'Mag', 'Paladyn', 'Zaklinacz', 'Łowca', 'Łotrzyk'];
const SCHOOLS = ['wywoływanie', 'wieszczenie', 'przemiany', 'iluzje', 'uroki', 'przywoływanie', 'odpychanie', 'nekromancja'];

test('Księga ma 375 czarów, w tym 226 dodanych z SRD', () => {
  assert.equal(spells.length, 375);
  assert.equal(srd.length, 226);
});

test('każdy czar ma klasy i szkołę, które zna aplikacja', () => {
  spells.forEach((s) => {
    assert.ok(s.classes.length, s.name_pl);
    s.classes.forEach((c) => assert.ok(CLASSES.includes(c), `${s.name_pl}: ${c}`));
    assert.ok(SCHOOLS.includes(s.school), `${s.name_pl}: ${s.school}`);
  });
});

test('czary z SRD mają pola dla kalkulatora obszaru i karty czaru', () => {
  srd.forEach((s) => {
    assert.ok(s.check && s.damage, s.name_pl);
    assert.ok(s.area === null || (['sphere', 'cone', 'cube', 'line'].includes(s.area.shape) && s.area.size > 0), s.name_pl);
    assert.doesNotMatch(s.desc_en, /\*\*|^\|/m, s.name_pl);
  });
});

test('każda kość z polskiego skrótu występuje w oryginale', () => {
  const dice = (t) => (t.match(/\d+[dk]\d+/gi) || []).map((d) => d.toLowerCase().replace('k', 'd'));
  srd.filter((s) => s.name_en !== 'Symbol') // API gubi obrażenia tego czaru
    .forEach((s) => dice(s.desc_pl).forEach((d) => assert.ok(dice(s.desc_en).includes(d), `${s.name_pl}: ${d}`)));
});
