const test = require('node:test');
const assert = require('node:assert/strict');
const { readJson, loadCombat } = require('./helpers.js');

const { app } = loadCombat(['js/modules/srd-pl.js']);
app.SRD_PL.names = readJson('data/monsters/names-pl.json');

const goblin = {
  index: 'goblin', name: 'Goblin', size: 'Small', type: 'humanoid', subtype: 'goblinoid', alignment: 'neutral evil',
  challenge_rating: 0.25, hit_points: 7, languages: 'Common, Goblin', image: '/api/images/monsters/goblin.png',
  senses: { darkvision: '60 ft.', passive_perception: 9 },
  strength: 8, dexterity: 14, constitution: 10, intelligence: 10, wisdom: 8, charisma: 8,
  damage_resistances: ["bludgeoning, piercing, and slashing from nonmagical weapons that aren't silvered"],
  damage_immunities: ['poison'], damage_vulnerabilities: [], condition_immunities: [{ index: 'poisoned', name: 'Poisoned' }],
  armor_class: [{ value: 15 }], speed: { walk: '30 ft.', climb: '20 ft.' },
  proficiencies: [{ value: 6, proficiency: { index: 'skill-stealth' } }, { value: 2, proficiency: { index: 'saving-throw-dex' } }],
  actions: [
    { name: 'Scimitar', desc: 'Melee Weapon Attack: +4 to hit, reach 5 ft., one target. Hit: 5 (1d6 + 2) slashing damage.' },
    { name: 'Shortbow', desc: 'Ranged Weapon Attack: +4 to hit, range 80/320 ft., one target. Hit: 5 (1d6 + 2) piercing damage.' },
    { name: 'Spear', desc: 'Melee or Ranged Weapon Attack: +3 to hit, reach 5 ft. or range 20/60 ft., one target. Hit: 4 (1d6 + 1) piercing damage, or 5 (1d8 + 1) piercing damage if used with two hands to make a melee attack.' }
  ],
  special_abilities: [{ name: 'Odd Trick', desc: 'The goblin does something the dictionary has never seen.' }]
};

test('potwór z API ma polskie dane i komplet liczb', () => {
  const m = app.SRD_PL.convert(goblin);
  assert.equal(m.type, 'Humanoid (goblinoid)');
  assert.equal(m.meta, 'Mały · neutralny zły');
  assert.equal(m.speed, '30 ft, wspinaczka 20 ft');
  assert.equal(m.saves.dex, 2);
  assert.equal(m.skills.skradanie, 6);
  assert.deepEqual([...m.conditionImmunities], ['Zatruty']);
  assert.equal(m.actions[0].desc, 'Atak wręcz: +4 do trafienia, zasięg 5 ft, jeden cel. Trafienie: 5 (1k6 + 2) obrażeń ciętych.');
});

test('walka odczytuje premie, kości, typ i zasięg z przetłumaczonych ataków', () => {
  const m = app.SRD_PL.convert(goblin);
  const [melee, bow, spear] = app.parseMonsterActions(m);
  assert.equal(melee.bonus, 4);
  assert.equal(melee.dmg, '1k6+2');
  assert.equal(app.getDamageType(melee.desc), 'cięte');
  assert.equal(app.isCloseAttack({}, {}, melee), true);
  assert.equal(app.isCloseAttack({}, {}, bow), false);
  assert.equal(app.isCloseAttack({}, {}, spear), true);
});

test('odporności z API działają w walce', () => {
  const m = Object.assign(app.SRD_PL.convert(goblin), { conditions: [] });
  assert.equal(app.adjustDamageByType(m, 10, 'trucizna').amount, 0);
  assert.equal(app.adjustDamageByType(m, 10, 'cięte').amount, 10); // zależy od broni: decyduje MG
  assert.match(app.adjustDamageByType(m, 10, 'cięte').note, /niemagiczny/);
});

test('nieznane zdanie zostaje w oryginale', () => {
  const m = app.SRD_PL.convert(goblin);
  assert.equal(m.actions[3].desc, goblin.special_abilities[0].desc);
  assert.equal(m.english, 1);
});

test('polskie nazwy potworów są niepuste i niepowtarzalne', () => {
  const names = Object.values(app.SRD_PL.names);
  assert.equal(names.length, 334);
  assert.ok(names.every(Boolean));
  assert.equal(new Set(names.map((n) => n.toLowerCase())).size, names.length);
});
