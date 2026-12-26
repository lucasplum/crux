const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { root, read, readJson } = require('./helpers.js');

const listed = [...read('sw.js').match(/const FILES = \[([\s\S]*?)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const walk = (dir) => fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);

test('tryb offline zna każdy plik aplikacji i tylko istniejące', () => {
  const real = ['css', 'js', 'data', 'icons'].flatMap(walk).filter((f) => !path.basename(f).startsWith('.'));
  assert.deepEqual(real.filter((f) => !listed.includes(f)), []);
  assert.deepEqual(listed.filter((f) => !fs.existsSync(path.join(root, f))), []);
});

test('manifest wskazuje istniejące ikony i stronę startową', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  m.icons.forEach((i) => assert.ok(fs.existsSync(path.join(root, i.src)), i.src));
  assert.ok(fs.existsSync(path.join(root, m.start_url)));
});

test('strony ładują tylko istniejące skrypty i style', () => {
  ['index.html', 'gracze.html'].forEach((page) => {
    [...read(page).matchAll(/(?:src|href)="((?:js|css|icons)\/[^"]+)"/g)].forEach((m) => assert.ok(fs.existsSync(path.join(root, m[1])), `${page}: ${m[1]}`));
  });
});
