const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { root, read, readJson, loadApp } = require('./helpers.js');

test('czary: poprawny krąg, komplet pól, nazwy bez powtórzeń', () => {
  const seen = { name_pl: new Set(), name_en: new Set() };
  for (let level = 0; level <= 9; level++) {
    for (const spell of readJson(`data/spells/level-${level}.json`)) {
      assert.equal(spell.level, level, spell.name_pl);
      for (const key of ['name_pl', 'name_en', 'school', 'casting', 'range', 'duration', 'desc_pl', 'source']) {
        assert.ok(spell[key], `${spell.name_pl}: brak ${key}`);
      }
      for (const key of ['name_pl', 'name_en']) {
        const name = spell[key].toLowerCase();
        assert.ok(!seen[key].has(name), `powtórzona nazwa: ${spell[key]}`);
        seen[key].add(name);
      }
    }
  }
});

test('potwory: CR zgodne z plikiem i komplet statystyk', () => {
  for (const file of fs.readdirSync(path.join(root, 'data/monsters')).filter((f) => /^cr-.*\.json$/.test(f))) {
    for (const m of readJson('data/monsters/' + file)) {
      assert.equal(file, `cr-${m.cr}.json`, m.name);
      assert.ok(m.hp > 0 && m.ac > 0, m.name);
      for (const stat of ['str', 'dex', 'con', 'int', 'wis', 'cha']) assert.ok(m.stats[stat] > 0, `${m.name}: ${stat}`);
    }
  }
});

test('index.html: pliki istnieją, a identyfikatory są unikalne', () => {
  const html = read('index.html');
  for (const [, src] of html.matchAll(/(?:src|href)="((?:js|css)\/[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root, src)), src);
  }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), []);
});

test('escapeHtml unieszkodliwia znaczniki i cudzysłowy', () => {
  const { app } = loadApp(['js/config/data.js']);
  assert.doesNotMatch(app.escapeHtml('<img src=x onerror="a">\''), /[<>"']/);
});

test('import odrzuca uszkodzone pliki', () => {
  const { app } = loadApp(['js/config/data.js', 'js/core/storage.js']);
  assert.throws(() => app.checkImport([]));
  assert.throws(() => app.checkImport({ players: 'x' }));
  assert.throws(() => app.checkImport({ battle: { combatants: [1] } }));
  assert.doesNotThrow(() => app.checkImport({ players: [{ name: 'A' }], battle: { combatants: [{}] } }));
});
