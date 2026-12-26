// Ładuje skrypty aplikacji (globalne, bez modułów) do piaskownicy z atrapą przeglądarki.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const readJson = (file) => JSON.parse(read(file));

// Kolejne wartości Math.random dające podane wyniki kości o podanej liczbie ścianek
const face = (value, sides) => (value - 0.5) / sides;

function loadApp(files) {
  const store = new Map();
  const queue = [];
  const math = Object.create(Math);
  math.random = () => (queue.length ? queue.shift() : 0.5);
  const context = vm.createContext({
    console, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    Math: math,
    alert() {}, confirm: () => true, addEventListener() {},
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k)
    },
    document: {
      readyState: 'loading', addEventListener() {}, getElementById: () => null,
      querySelector: () => null, querySelectorAll: () => []
    }
  });
  context.window = context;
  files.forEach((file) => vm.runInContext(read(file), context, { filename: file }));
  return { app: context, roll: (...values) => queue.push(...values.map(([v, s]) => face(v, s))) };
}

const loadCombat = (extra = []) => {
  const loaded = loadApp(['js/config/data.js', 'js/core/audio.js', 'js/core/dice-3d.js', 'js/core/dice.js', 'js/modules/combat.js', ...extra]);
  loaded.app.playSound = () => {};
  loaded.app.players = [];
  // Rysowanie wymaga prawdziwego DOM
  ['renderBattle', 'animateHP', 'flashCard', 'shakeCard', 'animateRound', 'showTurnNotification']
    .forEach((name) => { loaded.app[name] = () => {}; });
  return loaded;
};

module.exports = { root, read, readJson, loadApp, loadCombat };
