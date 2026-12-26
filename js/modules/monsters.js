// ============================================================
//  MONSTERS - BESTIARIUSZ Z FILTRAMI I IKONAMI OBRAŻEŃ
// ============================================================

var MONSTERS = [];
var currentFilters = {
  cr: 'all',
  type: 'all',
  source: 'all',
  search: '',
  sort: 'name-asc'
};
var monsterCache = {};
var monsterLoading = false;

// ---------- TYPY (czyste nazwy do filtrowania) ----------
var MONSTER_TYPES = [
  'Aberracja', 'Bestia', 'Konstrukt', 'Smok', 'Elemental',
  'Niebiosy', 'Potwór', 'Olbrzym', 'Humanoid', 'Nieumarły',
  'Ooze', 'Roślina', 'Demon', 'Diabeł', 'Zmiennokształtny'
];

// ---------- ŹRÓDŁA ----------
var MONSTER_SOURCES = [
  'Basic Rules', 'Monster Manual', 'Mordenkainen\'s Tome',
  'Volo\'s Guide', 'Tome of Beasts', 'Homebrew', 'SRD 5.1 (EN, import)'
];

// ---------- IKONY OBRAŻEŃ ----------
var DAMAGE_ICONS = {
  'acid': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10.9 17.9"><path d="M5.5 0C4.9 3.2 0 8.3 0 12.1c0 4 2 5.8 5.4 5.8h.1c1.7 0 3.1-.5 4-1.4.9-1 1.4-2.4 1.4-4.4C11 8.4 6.2 3.2 5.5 0m2.8 13.1c0 .1-.1.2-.1.3l-.1.8-1.4.7-.2.5c-.2.1-.6.1-1 .1h-.6c-.2 0-.3-.1-.4-.1l-.1-.5-1.3-.6-.2-.8c0-.2-.2-.5-.4-.9-.2-.3-.3-.9-.3-1.6 0-.9.3-1.5.9-2.1.6-.5 1.4-.8 2.4-.8s1.8.3 2.4.8.9 1.2.9 2.1c.1.7-.1 1.4-.5 2.1"/><path d="M6.9 11.9c-.5 0-.8.3-.8.9s.3.9.8.9.8-.3.8-1c0-.3-.1-.5-.2-.6s-.3-.2-.6-.2m-2.7 0c-.3 0-.5.1-.6.2s-.2.4-.2.6c0 .6.3.9.8.9s.8-.3.8-1c-.1-.4-.3-.7-.8-.7m1.4 1.8c-.1.2-.2.4-.3.5-.1.2-.2.3-.2.4s0 .2.1.2.1.1.3.1q.1 0 .2-.1c.1 0 .2.1.2.1q.3 0 .3-.3c0-.1-.1-.2-.2-.4-.2-.1-.3-.3-.4-.5"/></svg>`,
  'bludgeoning': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22.7 22"><path d="m12.2 15.62-2.5 4.3h-2l2.7-4.69.3-.51zm-.7-8.9-3.2 5.6-1.7-1 3.2-5.6z"/><path d="m13.3 1.82-.45 5.76-.45-.26.5-.8-.9-.5-1.7-1-.9-.6-.5.9-3.2 5.6-.5.9.9.5 1.7 1 .9.5.5-.9.6.4-.1.2-.5.9.5.3-.49.84-1.71.46-5.4.9 3.7-3.1-4-3.3h4.1l-4.2-9.4 5.5 4.6-.9-3.6 2.1 1.8 1.4-2.4 1.8 3.2z"/><path d="m11.5 6.72-3.2 5.6-1.7-1 3.2-5.6zm1.9 8.1-.3.6-1.08-.62-1.52-.88.3-.6 1.54.89zm2.7-4.9-2.6-1.5 1.7-1.8 2 2zm1.8 1.7-2.3 3.9-3.22-1.88-3.28-1.92 2.3-3.9 1.37.8zm2.7.4-3.2 5.6-1.7-1 3.2-5.6z"/></svg>`,
  'cold': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15.4 16.65"><path d="M7.65 16.65c-.3-.1-.48-.41-.42-.72v-.64l-.63.63c-.09.09-.18.19-.28.27-.21.2-.54.19-.74-.02a.513.513 0 0 1 0-.71c.11-.13.24-.25.37-.38l1.2-1.19c.05-.06.07-.13.07-.2v-2.67c0-.08-.05-.15-.12-.19A2.77 2.77 0 0 1 5.76 10l-2.23 1.2s-.08.1-.09.16c-.15.67-.3 1.31-.45 1.93-.02.24-.2.45-.44.5a.53.53 0 0 1-.61-.41 1 1 0 0 1 0-.23c.07-.36.17-.72.25-1.09v-.16l-.62.33-.48.25a.515.515 0 0 1-.5-.9h.02l1-.52-1.07-.28c-.29 0-.54-.22-.54-.52 0-.29.22-.54.52-.54.09 0 .18.02.26.06.61.14 1.24.26 1.84.44.25.08.52.05.73-.1.63-.35 1.27-.68 1.92-1-.15-.48-.15-.99 0-1.47l-1.71-.96a.98.98 0 0 0-.92-.14c-.62.2-1.25.36-1.89.47a.52.52 0 0 1-.68-.29.52.52 0 0 1 .29-.68c.05-.02.1-.03.15-.04l1-.24.2-.07-1.07-.59a.507.507 0 0 1-.39-.61c.06-.28.33-.45.61-.39.12 0 .23.04.34.09l1 .53-.23-1v-.18a.52.52 0 0 1 .39-.54c.28-.06.54.12.6.4.16.63.3 1.26.46 1.88.03.1.09.18.17.24l2.17 1.14.1-.09c.32-.36.74-.63 1.21-.76.11 0 .16-.07.16-.19V2.91c0-.06-.03-.12-.07-.17l-1.5-1.49a.522.522 0 1 1 .72-.76l.02.02q.39.42.84.78V.62c0-.38.21-.62.52-.62.31.01.55.28.53.59v.72l.84-.82a.5.5 0 0 1 .56-.16c.21.03.37.2.38.41 0 .16-.05.32-.15.45-.49.51-1 1-1.49 1.51-.05.05-.09.11-.1.18v2.89c.57.13 1.09.45 1.46.9l2.2-1.18c.05-.05.08-.12.08-.19l.45-1.86c.09-.36.35-.55.65-.47.28.07.45.37.38.65 0 .02-.01.03-.02.05l-.26 1.12.92-.49.26-.13c.25-.1.54 0 .66.24.13.23.06.52-.17.66-.28.18-.58.32-.88.48l-.26.15c.38.09.71.18 1 .24.26.03.49.2.59.44v.23c-.22.4-.36.46-.81.36h-.18l-1.9-.51s-.09-.02-.14 0l-2 1.08c-.06.05-.09.12-.09.2.1.38.1.79 0 1.17 0 .14 0 .19.12.24l2 1.07q.105.03.21 0l2-.49c.46-.11.59 0 .81.36v.23c-.1.24-.33.41-.59.44-.3.06-.59.14-.93.22l.95.51c.26.12.38.43.26.69 0 0 0 .02-.01.02-.13.26-.45.36-.71.23-.01 0-.02-.01-.04-.02l-.22-.12-.91-.48.29 1.24a.52.52 0 0 1-.29.68.52.52 0 0 1-.68-.29.3.3 0 0 1-.03-.13c-.16-.68-.31-1.36-.47-2a.2.2 0 0 0-.09-.14l-2.19-1.16c-.37.45-.89.77-1.46.9v2.89c.01.07.05.13.1.18.5.5 1 1 1.49 1.51.1.13.15.29.15.45 0 .2-.15.37-.34.41-.2.07-.43 0-.56-.16l-.79-.81h-.06v.56c.06.32-.14.63-.45.72h-.17ZM9.3 8.33c0-.85-.69-1.55-1.54-1.56-.86 0-1.55.69-1.55 1.55s.69 1.55 1.55 1.55c.85-.01 1.53-.69 1.54-1.54"/></svg>`,
  'fire': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 13.01 18.9"><path d="M7 18.9c-3.1 0-7-2.5-7-6.3 0 0 1 1.8 3 1.8 0 0-2.8-3.8 2-7.2S7 0 7 0s3.1 1.8 2 4.5-.9 6.7 0 7.5c0 0-.4-5.6 3-6.6 0 0-1.9 2.9 0 4.5s1.6 9-5 9"/></svg>`,
  'force': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21.79 21.76"><path d="m20.08 6.4-3 4-.4-.3-.4-.3 3-4 .4.3z"/><path d="m12.47 16.72 2.51-.58-2.11 1.47c-1.04.73-2.15 1.52-2.92 2.09h1.63l.08 1-6.38 1.06-.26-.59c-.94.37-1.96.35-2.83-.04l-.41.33.13-.47c-.15-.08-.3-.18-.44-.3C.52 19.85.07 18.7.2 17.5H0L1.49 7.08l1.26 6.15 2.43-7.15v5.85L21.79 0 9.23 17.37c1.05-.2 2.35-.45 3.24-.65"/><path d="m15.98 2.5-8 6-.3-.4-.3-.4 8-6 .3.4z"/></svg>`,
  'lightning': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10.6 16"><path d="M3.6 0h5.7L6 6.7h4.6L1.3 16l1.9-6.7H0z"/></svg>`,
  'necrotic': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 23.33 23.76"><path d="m15.87 17.36-.4 1.8-1.1.9c-.2.4-.4.6-.8.8-.3.2-.7.3-1.1.3-.9 0-1.5-.4-1.9-1.1l-1.1-.9-.4-1.8.6-.2c.1.2.1.3.2.4.3.6.6 1 .9 1.3.3.2.9.3 1.6.3.9 0 1.4-.1 1.8-.3.3-.2.6-.6.9-1.3 0-.1.1-.2.2-.4zm1.1-13.1q-1.8-1.5-4.5-1.5-2.85 0-4.5 1.5c-1.2 1-1.7 2.3-1.7 3.9q0 2.1.6 3c.5.8.7 1.4.8 1.7l.2 1.5 2.5 1.2.4.9c.2.1.5.1.8.2.3 0 .7.1 1 .1.8 0 1.4-.1 1.8-.2l.4-.9 2.5-1.2.2-1.5c0-.3.1-.5.2-.6.8-1.3 1.1-2.7 1.1-4-.1-1.8-.7-3.1-1.8-4.1m-7.1 8.5c-1 0-1.5-.6-1.5-1.7 0-.5.1-1 .4-1.2.3-.3.6-.4 1.2-.4q1.5 0 1.5 1.5c-.1 1.2-.6 1.8-1.6 1.8m3.1 2.4c-.1 0-.3 0-.4-.1-.2.1-.3.1-.4.1-.2 0-.4 0-.5-.1s-.2-.2-.2-.4.1-.4.4-.8c.2-.3.4-.6.7-.9.2.3.4.7.7.9.3.3.4.6.4.7-.1.4-.3.6-.7.6m2.2-2.4c-1 0-1.5-.6-1.5-1.7s.5-1.6 1.5-1.6c.5 0 .9.1 1.1.4s.4.6.4 1.1q0 1.8-1.5 1.8m-9 1.6h-3l4 1.6zm.5 3.2-3.5 1.6 4-.5zm1 2.2-1.8 1.8 2.5-.9zm11.1-5.4h3.1l-4 1.6zm-.5 3.2 3.6 1.6-4-.5zm-1 2.2 1.8 1.8-2.4-.9z"/></svg>`,
  'piercing': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22.67 20.2"><path d="M8.89 7.36c-1.95.35-3.94.9-5.39 1.66L7.2 1.3v5.1l3.7-3.7zm-.05 6.67 2.06 4.67L7.2 15v5.2l-3.7-7.82c1.43.75 3.41 1.29 5.34 1.65M14 16.4l-4.4-2.24c1.34.22 2.62.36 3.63.41zM9.85 7.19 14 5l-.77 1.83c-.96.05-2.14.17-3.38.36M20.6 8.3v4.8h-6.4c-.46 0-1.01-.02-1.62-.07-2.88-.24-7.1-1.01-9.08-2.33 1.98-1.4 6.2-2.12 9.08-2.34.61-.04 1.16-.06 1.62-.06z"/></svg>`,
  'poison': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 13.2 18.4"><path d="M6.9 13.2c.6-.3 1.5-.8 2.9-1.3.1 0 .2-.1.5-.2.5-.5.9-.9 1.2-1.1.3-.3.6-.4.7-.4.2 0 .3.1.4.2s.1.3.1.5 0 .5-.1.8c.4.5.6.8.6 1s-.1.3-.2.4-.3.1-.5.1c-.1 0-.3-.1-.5-.2s-.5-.3-.8-.5c-.8.1-1.9.6-3.4 1.3.2.1.3.2.4.2.5.3 1.1.7 1.9 1.2.1.1.3.2.6.4 1.6.2 2.3.6 2.3 1.2 0 .4-.4.7-1.3.8-.4.5-.7.7-1 .7s-.6-.4-.9-1.2c0-.1-.1-.2-.1-.4-1.2-1-2.3-1.7-3.2-2.2-1.2.7-2.3 1.4-3.3 2.4q-.15 1.5-.9 1.5c-.3 0-.6-.3-1-.8-.9 0-1.3-.2-1.3-.7 0-.4.2-.6.5-.8s1-.3 2.1-.5c.8-.6 1.7-1.1 2.8-1.7-1.4-.7-2.6-1.2-3.5-1.3-.2.2-.4.3-.6.4s-.3.1-.5.1-.4 0-.5-.1-.2-.2-.2-.4.2-.5.6-1c-.1-.4-.1-.6-.1-.8 0-.3.1-.4.2-.6.1-.1.3-.2.4-.2.2 0 .5.1.8.4s.7.6 1.1 1.2c1.2.4 2.4.9 3.8 1.6"/><path d="M9.3 9.3 9 10.6l-.8.7c-.1.3-.3.5-.5.6s-.5.2-.8.2c-.6 0-1.1-.3-1.3-.8l-.8-.7-.3-1.3.5-.1c.1.1.1.2.1.3q.3.75.6.9c.3.15.6.2 1.2.2s1-.1 1.3-.2c.2-.1.5-.4.6-.9 0-.1.1-.2.1-.3z"/><path d="M10 1.1C9.2.4 8.1 0 6.8 0S4.4.4 3.6 1.1 2.4 2.7 2.4 3.9c0 1 .1 1.7.4 2.1l.6 1.2.2 1.1 1.8.9.3.7c.2.1.4.1.6.1H7c.6 0 1-.1 1.3-.2l.3-.7 1.8-.9.2-1.1c0-.2.1-.4.1-.5.5-.9.8-1.9.8-2.9-.2-1-.6-1.9-1.5-2.6M4.9 7.2c-.7 0-1.1-.4-1.1-1.2q0-.6.3-.9c.2-.2.5-.3.8-.3.7 0 1 .4 1 1.1.1.8-.3 1.3-1 1.3m2.2 1.7c-.1 0-.2 0-.3-.1-.1.1-.2.1-.3.1-.2 0-.3 0-.4-.1S6 8.6 6 8.5s.1-.3.3-.5.3-.4.5-.7c.1.2.3.5.5.7s.3.4.3.5c0 .3-.1.4-.5.4m1.6-1.7C8 7.2 7.6 6.8 7.6 6S8 4.8 8.7 4.8c.4 0 .6.1.8.3s.3.5.3.8c0 .8-.4 1.3-1.1 1.3"/></svg>`,
  'psychic': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30.33 28.9"><path d="M23.73 22.42c-.7-.2-1.4-.5-2.1-.7q-.2-.1-.2-.3l.1-.1.3-.6c.1-.3.2-.5.3-.8q.3-.15.6-.6c.5-.9.8-1.9.7-2.8 0-.2 0-.5-.2-.8v-.1c.1-.8.2-1.8 0-2.8-.1-.6-.4-1.5-1.4-2-.2-.1-.3-.2-.5-.4q-.09-.105-.18-.18l.48-4.62-2.58 3.35-.12.15-.15-.22-2.55-3.58-2.3 2.9-3.3-2.1 1.4 4.2-8.5-5.5 6.6 11.2h-6.4l6.2 4.1-5.7 3.7 4.2-.5-.3.1.8 1.1c.3.4.6.7.9 1.1l.3.3h14.3v-3.3zm-.2 2.5h-13c-.3-.3-.5-.6-.8-1 .2-.1.4-.2.6-.2 1.21-.26 2.35-.67 3.48-1.17.18-.07.35-.15.52-.23.1-.1.3-.2.3-.3.1-.2.1-.5.2-.7 0-.1 0-.2-.1-.2-.4-.6-.7-1.4-.8-2.1 0-.1-.1-.2-.2-.2-.1-.1-.3-.3-.3-.4-.3-.5-.4-1.1-.5-1.7v-.2c0-.4.1-.6.5-.7-.1-.4-.1-.7-.2-1.1 0-1.1.3-2.1 1-2.9s1.5-1.5 2.6-1.7c.5-.2.8-.3 1.1-.3 1 0 1.9.3 2.6 1.1.19.19.34.34.5.48.09.07.19.15.3.22.5.3.7.8.8 1.3.2.8.1 1.6 0 2.4v.3c0 .2-.1.3.1.5.1.1.1.2.1.3 0 .8-.2 1.6-.6 2.3-.1.1-.2.3-.3.3h-.1c-.1.4-.3.8-.4 1.3-.1.3-.3.5-.4.8 0 .1-.1.2-.1.3v.2c.1.5.4.8.9 1 .7.3 1.4.5 2.2.7z"/></svg>`,
  'radiant': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25.17 23.33"><path d="m12 21.32.3-1.7c1.7-.1 3.3-.7 4.6-1.8l4.8 3.8-3.9-4.7c1.1-1.4 1.7-3 1.7-4.7l1.9-.3-1.9-.3c-.1-1.6-.7-3.1-1.8-4.4l4-4.7-4.8 3.8c-1.3-1.1-2.9-1.7-4.5-1.8l-.3-2-.3 2h-.1.1l-.7 4.4c-.3.1-.5.2-.8.4l-3.6-2.9 2.8 3.6c-.2.2-.3.5-.4.8l-6.5 1 1.8.3c0 1.7.6 3.4 1.8 4.8l-3.6 4.6 1-1 3.4-2.8c1.3 1.2 3 1.7 4.7 1.8zm-.7-3c-1.7 0-3.5-.7-4.8-2-1.1-1.1-1.8-2.6-2-4.1l4.6.7c.1.3.2.5.4.8l-1 1.8 1.7-1c.3.2.5.3.8.4l.5 3.4zm1.2-.1.5-3.3c.3-.1.5-.2.8-.4l1.7 1-1-1.7c.2-.2.3-.5.4-.8l3.2-.5c-.2 1.4-.8 2.8-1.9 3.8s-2.4 1.6-3.7 1.9m5.6-6.8-3.2-.5c-.1-.3-.2-.5-.4-.8l1-1.8-1.8 1c-.2-.2-.5-.3-.7-.4l-.7-4.4c1.4.2 2.7.9 3.8 1.9 1.4 1.5 2 3.3 2 5"/></svg>`,
  'slashing': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21.87 23"><path d="M.87 8.89s7.6 3.3 14.2 5.9l1-2.3 1.1.4-1.6 2.9 4.3 2.4-.5 1.1-4.2-2.2-1.4 2.8-1.3-.4 1-1.9s-9.2-5.1-12.6-8.7m3-1s4-5 11-5c0 0-6.4.9-9 6zm4 1.5s2.2-2.7 6-2.7c0 0-3.5.5-4.9 3.3zm3 1.4s1.5-1.9 4.2-1.9c0 0-2.4.4-3.4 2.3z"/></svg>`,
  'thunder': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 25.7 22.17"><path d="M21.7 9.62v.6c0 .1 0 .2-.1.3-.3 1.5-1.8 2.5-3.3 2.2-.3 0-.6-.1-.9-.2-.9 1.6-3.1 1.8-4.4.6l-.1.1c-.5.4-1 .8-1.6.9-.3.1-.5.1-.8.1h-.4c-1.1-.1-2-.6-2.7-1.4 0 0-.1-.1-.2-.1-1.1.2-2.1-.5-2.5-1.6 0-.1-.1-.2-.1-.4v-.7c.1-.9.8-1.6 1.7-1.8.2 0 .3-.1.5-.1.1-.9.6-1.6 1.4-2 .8-.5 1.6-.5 2.4-.2.7-2.1 2.7-3.4 4.9-3 2 .3 3.6 1.9 3.7 4.1h.1c1.1.3 1.7 1 2 2.1.4.2.4.3.4.5m-15.5 4.6-1.5 4.7 2.6-3.8zm3.9 1.4-.4 4.2 2.1-4.2zm5.3-.2.9 4.2.5-4.5zm3.8-1 3.5 5.4-2.2-5.9z"/></svg>`
};

// ---------- KOLORY OBRAŻEŃ ----------
var DAMAGE_COLORS = {
  'acid': '#7bc86b',
  'bludgeoning': '#c9a24b',
  'cold': '#63b0ff',
  'fire': '#d96a3a',
  'force': '#a87cff',
  'lightning': '#ffd76b',
  'necrotic': '#9d68c8',
  'piercing': '#c9a24b',
  'poison': '#6bb86b',
  'psychic': '#c86bb8',
  'radiant': '#ffb06b',
  'slashing': '#c9a24b',
  'thunder': '#a87cff'
};

// ---------- KOLORY TYPÓW ----------
var TYPE_COLORS = {
  'aberracja': '#9b59b6',
  'bestia': '#e67e22',
  'konstrukt': '#7f8c8d',
  'smok': '#e74c3c',
  'elemental': '#3498db',
  'niebiosy': '#f1c40f',
  'potwór': '#2ecc71',
  'olbrzym': '#d35400',
  'humanoid': '#1abc9c',
  'nieumarły': '#2c3e50',
  'ooze': '#27ae60',
  'roślina': '#2ecc71',
  'demon': '#c0392b',
  'diabeł': '#8e44ad',
  'zmiennokształtny': '#f39c12'
};

// ---------- CR ----------
function getCRList() {
  var crs = ['all'];
  crs.push('0.125', '0.25', '0.5');
  for (var i = 1; i <= 30; i++) {
    crs.push(String(i));
  }
  return crs;
}

// ---------- OBSŁUGA BŁĘDU OBRAZKA ----------
function handleImageError(img) {
  if (!img || !img.parentElement) return;
  var parent = img.parentElement;
  img.style.display = 'none';
  parent.innerHTML = '🐉';
  parent.classList.add('monster-card-image-placeholder');
}

// ---------- EKSTRAKCJA TYPU (bierze pierwsze słowo) ----------
function extractType(typeStr) {
  if (!typeStr) return 'unknown';
  // Weź pierwsze słowo przed spacją lub nawiasem
  var match = typeStr.match(/^([a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]+)/);
  if (match) {
    return match[1].toLowerCase();
  }
  return 'unknown';
}

// ---------- ŁADOWANIE Z JSON ----------
var LOCAL_MONSTER_FILES = ['cr-6', 'cr-7', 'cr-8']; // fallback, gdy brak index.json (np. file://)

function loadMonsterCR(cr, callback) {
  if (monsterCache[cr]) {
    if (callback) callback(monsterCache[cr]);
    return;
  }
  fetch('data/monsters/' + cr + '.json')
    .then(function(r) {
      if (!r.ok) throw new Error('Brak pliku ' + cr);
      return r.json();
    })
    .then(function(data) {
      monsterCache[cr] = data;
      if (callback) callback(data);
    })
    .catch(function() {
      monsterCache[cr] = [];
      if (callback) callback([]);
    });
}

function loadCustomMonsters() {
  try {
    var list = JSON.parse(localStorage.getItem('crux_custom_monsters') || '[]');
    return (Array.isArray(list) ? list : []).filter(function(m) { return m && m.name; }).map(normalizeMonster);
  } catch (e) { return []; }
}

// Dane z zapisu, API albo tłumaczenia: wymuszamy typy, na których polega render
function normalizeMonster(m) {
  m.name = String(m.name);
  ['type', 'speed', 'desc', 'source', 'image', 'nameEn'].forEach(function(k) {
    if (m[k] === undefined || m[k] === null) return;
    m[k] = Array.isArray(m[k]) ? m[k].join('\n') : String(m[k]);
  });
  m.cr = toNum(m.cr, 1);
  m.hp = toNum(m.hp, 10);
  m.ac = toNum(m.ac, 10);
  ['stats', 'saves', 'skills'].forEach(function(k) { if (m[k]) m[k] = toNumMap(m[k]); });
  ['resistances', 'immunities', 'conditionImmunities', 'languages'].forEach(function(k) { m[k] = toTextList(m[k]); });
  m.actions = (Array.isArray(m.actions) ? m.actions : []).filter(Boolean).map(function(a) {
    return { name: String(a.name || ''), desc: String(a.desc || '') };
  });
  return m;
}

function saveCustomMonsters() {
  try {
    localStorage.setItem('crux_custom_monsters', JSON.stringify(MONSTERS.filter(function(m) { return m.custom; })));
  } catch (e) { reportSaveError('własne potwory', e); }
}

function loadAllMonsters(callback) {
  if (MONSTERS.length > 0) {
    if (callback) callback(MONSTERS);
    return;
  }
  if (monsterLoading) {
    setTimeout(function() { loadAllMonsters(callback); }, 100);
    return;
  }
  monsterLoading = true;

  var start = function(files) {
    var loaded = 0;
    var results = [];
    files.forEach(function(cr) {
      loadMonsterCR(cr, function(data) {
        if (data && data.length > 0) results = results.concat(data);
        loaded++;
        if (loaded === files.length) {
          // Własne potwory (importowane z API) z localStorage
          results = results.concat(loadCustomMonsters());
          var unique = [];
          var seen = {};
          results.forEach(function(m) {
            var key = (m.name || '').toLowerCase().trim();
            if (!seen[key]) {
              seen[key] = true;
              unique.push(m);
            }
          });
          MONSTERS = unique;
          monsterLoading = false;
          if (callback) callback(MONSTERS);
          // W tle: spróbuj dobrać zdjęcia potworom, które ich nie mają
          updateMissingMonsterImages();
        }
      });
    });
  };

  // Manifest plików (jedno zapytanie) zamiast odpytywania 33 poziomów CR
  fetch('data/monsters/index.json')
    .then(function(r) { if (!r.ok) throw new Error('brak index.json'); return r.json(); })
    .then(function(idx) { start(idx.files || LOCAL_MONSTER_FILES); })
    .catch(function() { start(LOCAL_MONSTER_FILES); });
}

// ---------- KONWERSJA PRĘDKOŚCI NA HEXY ----------
function convertSpeed(speedStr) {
  if (!speedStr) return '—';
  var match = speedStr.match(/(\d+)\s*ft/);
  if (match) {
    var ft = parseInt(match[1]);
    var hex = Math.round(ft / 5);
    return ft + ' ft (' + hex + ' ⬡)';
  }
  return speedStr;
}

// ---------- FILTROWANIE ----------
function filterAndSortMonsters(monsters, filters) {
  var filtered = monsters.slice();
  
  if (filters.search) {
    var q = filters.search.toLowerCase();
    filtered = filtered.filter(function(m) {
      return m.name.toLowerCase().includes(q) ||
             (m.type && m.type.toLowerCase().includes(q)) ||
             (m.desc && m.desc.toLowerCase().includes(q));
    });
  }
  
  if (filters.cr && filters.cr !== 'all') {
    var crVal = parseFloat(filters.cr);
    filtered = filtered.filter(function(m) {
      return Math.abs(m.cr - crVal) < 0.001;
    });
  }
  
  if (filters.type && filters.type !== 'all') {
    var filterType = filters.type.toLowerCase();
    filtered = filtered.filter(function(m) {
      if (!m.type) return false;
      var extracted = extractType(m.type);
      return extracted === filterType;
    });
  }
  
  if (filters.source && filters.source !== 'all') {
    filtered = filtered.filter(function(m) {
      return m.source && m.source === filters.source;
    });
  }
  
  switch (filters.sort) {
    case 'name-asc':
      filtered.sort(function(a, b) { return a.name.localeCompare(b.name); });
      break;
    case 'name-desc':
      filtered.sort(function(a, b) { return b.name.localeCompare(a.name); });
      break;
    default:
      break;
  }
  
  return filtered;
}

// ---------- ZABAWNE BRAKI WYSZUKIWAŃ W BESTIARIUSZU ----------
var MONSTER_EMPTY_MESSAGES = [
  {
    icon: '🐉',
    title: 'Smok wziął urlop w Podmroku...',
    desc: 'Nawet najgroźniejsze gady potrzebują czasem drzemki na stosie złota. Żadna bestia nie pasuje do twoich kryteriów.'
  },
  {
    icon: '🦴',
    title: 'Nekromanta zgubił kości...',
    desc: 'W tym lochu nie ostał się żaden szkielet ani ghul. Poluzuj filtry, zanim kościeje zaczną cię szukać same.'
  },
  {
    icon: '📦',
    title: 'To nie jest potwór... A może mimik?',
    desc: 'Przeszukano wszystkie jaskinie i pieczary — pustka. Ale uważaj na krzesło, na którym właśnie siedzisz!'
  },
  {
    icon: '🧙‍♂️',
    title: 'Mistrz Gry zapomniał o encounterze...',
    desc: 'Drużyna weszła do pustej komnaty i patrzy tępo w sufit. Wyczyść filtry, zanim ktoś poprosi o rzut na spostrzegawczość.'
  },
  {
    icon: '🦹',
    title: 'Gobliny wyczuły drużynę z 200 stóp...',
    desc: 'Wszystkie potwory uciekły w popłochu przed waszym paladynem w pełnej płycie. Zmień filtry, by wytropić jakąś zwierzynę.'
  }
];

function getMonsterEmptyStateHtml() {
  var msg = MONSTER_EMPTY_MESSAGES[Math.floor(Math.random() * MONSTER_EMPTY_MESSAGES.length)];
  return `
    <div class="crux-empty" style="grid-column:1/-1;">
      <span class="crux-empty-icon">${msg.icon}</span>
      <h3>${msg.title}</h3>
      <p>${msg.desc}</p>
      <button type="button" class="btn outline" onclick="resetMonsterFilters()">✕ Wyczyść filtry</button>
    </div>
  `;
}

// ---------- RENDER ----------
function renderMonsters() {
  var container = document.getElementById('monsterGrid');
  if (!container) return;

  container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--ink-faint);font-family:var(--font-cinzel);">⏳ Ładowanie bestiariusza...</div>';

  loadAllMonsters(function(monsters) {
    var filtered = filterAndSortMonsters(monsters, currentFilters);
    
    var countEl = document.getElementById('monsterCount');
    if (countEl) countEl.textContent = filtered.length + ' potworów';

    if (filtered.length === 0) {
      container.innerHTML = getMonsterEmptyStateHtml();
      return;
    }

    container.innerHTML = '';
filtered.forEach(function(m) {
  var div = document.createElement('div');
  div.className = 'monster-card';
  
  // Kolor typu
  var typeKey = extractType(m.type);
  var typeColor = TYPE_COLORS[typeKey] || '#7f8c8d';
  div.style.setProperty('--type-color', typeColor);
  div.dataset.monsterName = m.name;

  // Avatar – pierwsza litera nazwy
  var initial = m.name ? m.name.charAt(0).toUpperCase() : '?';
  
  // Ikona typu – emoji lub pierwsza litera
  var typeIcon = '🐉';
  var typeIcons = {
    'aberracja': '🌀',
    'bestia': '🐾',
    'konstrukt': '⚙️',
    'smok': '🐉',
    'elemental': '🔥',
    'niebiosy': '✨',
    'potwór': '👹',
    'olbrzym': '🏔️',
    'humanoid': '🧑',
    'nieumarły': '💀',
    'ooze': '🧪',
    'roślina': '🌿',
    'demon': '👿',
    'diabeł': '😈',
    'zmiennokształtny': '🎭'
  };
  typeIcon = typeIcons[typeKey] || '🐉';

  var crDisplay = Number.isInteger(m.cr) ? m.cr : m.cr.toFixed(1);
  var speedDisplay = convertSpeed(m.speed);
  var initBonus = m.stats && m.stats.dex ? Math.floor((m.stats.dex - 10) / 2) : 0;
  var safeName = escapeHtml(m.name);

  div.innerHTML = `
  <div class="monster-card-band">
    <div class="monster-card-avatar">${escapeHtml(initial)}</div>
    <div class="monster-card-type-icon">${typeIcon}</div>
  </div>
  <div class="monster-card-body">
    <div class="monster-card-header">
      <div class="monster-card-name" onclick="openMonsterDetail(${jsArg(m.name)})">${safeName}</div>
      <div class="monster-card-cr">CR ${crDisplay}${m.custom ? ' ⭑' : ''}${m.translated ? ' 🌐' : ''}</div>
    </div>
    <div class="monster-card-type">${escapeHtml(m.type || 'Nieznany')}</div>
    ${m.image ? '<div class="monster-card-image" onclick="openMonsterDetail(' + jsArg(m.name) + ')"><img data-mimg="' + escapeHtml(m.image) + '" alt="' + safeName + '"></div>' : ''}
    <div class="monster-card-stats">
      <span>PW <b>${m.hp || '?'}</b></span>
      <span>KP <b>${m.ac || '?'}</b></span>
      <span>Pręd. <b>${escapeHtml(speedDisplay)}</b></span>
      <span>Init. <b>+${initBonus}</b></span>
    </div>
    <div class="monster-card-desc">${escapeHtml(m.desc || '')}</div>
    <div class="monster-card-actions">
      <button class="monster-card-btn" onclick="openMonsterDetail(${jsArg(m.name)})">📖 Szczegóły</button>
      <button class="monster-card-btn primary" onclick="addMonsterToCombat(${jsArg(m.name)})">⚔️ Do walki</button>
    </div>
  </div>
`;
  container.appendChild(div);
  var cardImg = div.querySelector('.monster-card-image img');
  if (cardImg) {
    resolveMonsterImage(cardImg);
    cardImg.addEventListener('error', function() { this.parentElement.style.display = 'none'; });
  }
});
  });
}

// ---------- FILTRY UI ----------
function initMonsterFilters() {
  // CR
  var crContainer = document.getElementById('monsterCROptions');
  if (crContainer) {
    var crHtml = '<div class="option selected" data-value="all">Wszystkie</div>';
    var crList = ['0.125', '0.25', '0.5'];
    for (var i = 1; i <= 30; i++) {
      crList.push(String(i));
    }
    crList.forEach(function(cr) {
      var label = cr === '0.125' ? '1/8' : cr === '0.25' ? '1/4' : cr === '0.5' ? '1/2' : cr;
      crHtml += '<div class="option" data-value="' + cr + '">' + label + '</div>';
    });
    crContainer.innerHTML = crHtml;
  }
  
  // Typy
  var typeContainer = document.getElementById('monsterTypeOptions');
  if (typeContainer) {
    var typeHtml = '<div class="option selected" data-value="all">Wszystkie</div>';
    MONSTER_TYPES.forEach(function(type) {
      typeHtml += '<div class="option" data-value="' + type + '">' + type + '</div>';
    });
    typeContainer.innerHTML = typeHtml;
  }
  
  // Źródła
  var sourceContainer = document.getElementById('monsterSourceOptions');
  if (sourceContainer) {
    var sourceHtml = '<div class="option selected" data-value="all">Wszystkie</div>';
    MONSTER_SOURCES.forEach(function(source) {
      sourceHtml += '<div class="option" data-value="' + source + '">' + source + '</div>';
    });
    sourceContainer.innerHTML = sourceHtml;
  }
  
  // Inicjalizacja custom selectów
  document.querySelectorAll('.monster-filters .grimoire-select').forEach(function(select) {
    var trigger = select.querySelector('.select-trigger');
    var options = select.querySelectorAll('.option');

    trigger.replaceWith(trigger.cloneNode(true));
    var newTrigger = select.querySelector('.select-trigger');
    
    newTrigger.addEventListener('click', function(e) {
      e.stopPropagation();
      e.preventDefault();
      
      document.querySelectorAll('.monster-filters .grimoire-select').forEach(function(s) {
        if (s !== select) {
          s.classList.remove('open');
          s.removeAttribute('data-open');
        }
      });
      
      var isOpen = select.getAttribute('data-open') === 'true';
      if (isOpen) {
        select.removeAttribute('data-open');
        select.classList.remove('open');
      } else {
        select.setAttribute('data-open', 'true');
        select.classList.add('open');
      }
    });

    var newOptions = select.querySelectorAll('.option');
    newOptions.forEach(function(opt) {
      opt.addEventListener('click', function(e) {
        e.stopPropagation();
        e.preventDefault();
        
        var parentSelect = this.closest('.grimoire-select');
        var allOptions = parentSelect.querySelectorAll('.option');
        allOptions.forEach(function(o) { o.classList.remove('selected'); });
        this.classList.add('selected');
        var value = this.dataset.value;
        parentSelect.dataset.value = value;
        
        var content = parentSelect.querySelector('.trigger-content');
        content.innerHTML = '<span class="text">' + this.textContent.trim() + '</span>';
        
        parentSelect.removeAttribute('data-open');
        parentSelect.classList.remove('open');
        
        if (parentSelect.id === 'monsterCR') currentFilters.cr = value;
        else if (parentSelect.id === 'monsterType') currentFilters.type = value;
        else if (parentSelect.id === 'monsterSource') currentFilters.source = value;
        else if (parentSelect.id === 'monsterSort') currentFilters.sort = value;
        
        renderMonsters();
      });
    });
  });
  
  // ===== ZAMYKANIE PO KLIKNIĘCIU POZA =====
  document.addEventListener('click', function(e) {
    var target = e.target;
    var isInsideSelect = target.closest && target.closest('.monster-filters .grimoire-select');
    
    if (!isInsideSelect) {
      document.querySelectorAll('.monster-filters .grimoire-select').forEach(function(s) {
        s.classList.remove('open');
        s.removeAttribute('data-open');
      });
    }
  });
}

// ---------- SZCZEGÓŁY POTWORA ----------
var selectedMonster = null;

function openMonsterDetail(name) {
  loadAllMonsters(function() {
    var monster = MONSTERS.find(function(m) { return m.name === name; });
    if (!monster) { 
      if (typeof showToast === 'function') showToast('Nie znaleziono potwora: ' + name, 'warn');
      else alert('Nie znaleziono potwora: ' + name); 
      return; 
    }
    selectedMonster = monster;
    
    var overlay = document.getElementById('monsterDetailOverlay');
    var container = document.getElementById('monsterDetailContainer');
    if (!overlay || !container) return;
    
    // Kolor typu
    var typeKey = extractType(monster.type);
    var typeColor = TYPE_COLORS[typeKey] || '#7f8c8d';
    
    var imgUrl = monster.image || ''; // obrazek tylko dla potworów z importu API
    var attrLabels = { str: 'Siła', dex: 'Zr.', con: 'Kon.', int: 'Int.', wis: 'Mądr.', cha: 'Cha.' };
    var abShort = { str: 'SIŁ', dex: 'ZRE', con: 'KON', int: 'INT', wis: 'MDR', cha: 'CHA' };
    var crDisplay = Number.isInteger(monster.cr) ? monster.cr : monster.cr.toFixed(1);
    var speedDisplay = convertSpeed(monster.speed);
    var initBonus = monster.stats && monster.stats.dex ? Math.floor((monster.stats.dex - 10) / 2) : 0;
    
    // Avatar – pierwsza litera
    var initial = monster.name ? monster.name.charAt(0).toUpperCase() : '?';
    
    // Atrybuty
    var abilitiesHtml = '';
    if (monster.stats) {
      abilitiesHtml = Object.keys(monster.stats).map(function(k) {
        var mod = Math.floor((monster.stats[k] - 10) / 2);
        var modStr = mod >= 0 ? '+' + mod : '' + mod;
        return `<div class="monster-detail-ability">
          <div class="ab-label">${abShort[k] || escapeHtml(k)}</div>
          <div class="ab-mod">${modStr}</div>
          <div class="ab-score">${monster.stats[k]}</div>
        </div>`;
      }).join('');
    }
    
    // Rzuty obronne
    var savesHtml = '';
    if (monster.saves && Object.keys(monster.saves).length > 0) {
      var saveLabels = { str: 'Siła', dex: 'Zr.', con: 'Kon.', int: 'Int.', wis: 'Mądr.', cha: 'Cha.' };
      savesHtml = Object.keys(monster.saves).map(function(k) {
        var val = monster.saves[k];
        var mod = val >= 0 ? '+' + val : '' + val;
        return `<span class="monster-detail-tag">🛡️ ${saveLabels[k] || escapeHtml(k)}: ${mod}</span>`;
      }).join('');
    }
    
    // Umiejętności (bez ikon)
    var skillsHtml = '';
    if (monster.skills && Object.keys(monster.skills).length > 0) {
      skillsHtml = Object.keys(monster.skills).map(function(k) {
        var val = monster.skills[k];
        var mod = val >= 0 ? '+' + val : '' + val;
        return `<span class="monster-detail-tag skill">${escapeHtml(k)}: ${mod}</span>`;
      }).join('');
    }
    
    // Odporności z ikonami SVG i kolorami
    var resistancesHtml = '';
    if (monster.resistances && monster.resistances.length > 0) {
      resistancesHtml = monster.resistances.map(function(r) {
        var key = r.toLowerCase();
        var icon = DAMAGE_ICONS[key] || '';
        var color = DAMAGE_COLORS[key] || 'var(--ink-dim)';
        return `<span class="monster-detail-tag resistance" style="color:${color};border-color:${color}44;">
          ${icon ? `<span class="tag-icon">${icon}</span>` : ''} ${escapeHtml(r)}
        </span>`;
      }).join('');
    }
    
    // Immunitety z ikonami SVG i kolorami
    var immunitiesHtml = '';
    if (monster.immunities && monster.immunities.length > 0) {
      immunitiesHtml = monster.immunities.map(function(i) {
        var key = i.toLowerCase();
        var icon = DAMAGE_ICONS[key] || '';
        var color = DAMAGE_COLORS[key] || 'var(--ink-dim)';
        return `<span class="monster-detail-tag immunity" style="color:${color};border-color:${color}44;">
          ${icon ? `<span class="tag-icon">${icon}</span>` : ''} ${escapeHtml(i)}
        </span>`;
      }).join('');
    }
    
    // Języki
    var languagesHtml = monster.languages && monster.languages.length > 0
      ? monster.languages.map(function(l) { 
          return `<span class="monster-detail-tag language">🗣️ ${escapeHtml(l)}</span>`;
        }).join('')
      : '';
    
    // Akcje z kolorowymi tagami obrażeń
    var actionsHtml = '';
    if (monster.actions && monster.actions.length > 0) {
      actionsHtml = monster.actions.map(function(a) {
        // Szukamy typów obrażeń w opisie akcji
        var desc = a.desc || '';
        var damageTypes = [];
        for (var key in DAMAGE_COLORS) {
          if (desc.toLowerCase().includes(key)) {
            damageTypes.push(key);
          }
        }
        // Dodaj tagi obrażeń do opisu
        var descWithTags = escapeHtml(desc);
        damageTypes.forEach(function(type) {
          var color = DAMAGE_COLORS[type] || 'var(--ink-dim)';
          var icon = DAMAGE_ICONS[type] || '';
          var tagHtml = `<span class="dmg-tag" style="border-color:${color}44;color:${color};">
            ${icon ? `<span class="dmg-icon">${icon}</span>` : ''} ${type}
          </span>`;
          // Zastąp wystąpienia typu w opisie (proste, ale działa)
          var regex = new RegExp('\\b' + type + '\\b', 'gi');
          descWithTags = descWithTags.replace(regex, tagHtml);
        });
        
        return `<div class="monster-detail-action">
          <div class="action-name">⚔️ ${escapeHtml(a.name)}</div>
          <div class="action-desc">${descWithTags}</div>
        </div>`;
      }).join('');
    } else {
      actionsHtml = '<p style="color:var(--ink-faint);font-style:italic;">Brak akcji</p>';
    }
    
    var sourceHtml = monster.source ? `<div class="source">📚 ${escapeHtml(monster.source)}</div>` : '';
    
    container.innerHTML = `
      <!-- Przycisk zamknięcia -->
      <button class="monster-detail-close" onclick="closeMonsterDetail()">← Powrót do bestiariusza</button>
      
      <!-- HEADER -->
      <div class="monster-detail-head" style="--type-color: ${typeColor};">
        <div class="monster-detail-medal">${escapeHtml(initial)}</div>
        <div class="monster-detail-head-info">
          <div class="name">${escapeHtml(monster.name)}</div>
          <div class="type">${escapeHtml(monster.type || 'Nieznany')} ${sourceHtml}</div>
        </div>
        <div class="cr-badge">CR ${crDisplay}</div>
      </div>
      
      <!-- SEALS (statystyki) -->
      <div class="monster-detail-seals">
        <div class="monster-detail-seal"><div class="val">${monster.hp || '?'}</div><div class="lbl">Punkty Wytrzymałości</div></div>
        <div class="monster-detail-seal"><div class="val">${monster.ac || '?'}</div><div class="lbl">Klasa Pancerza</div></div>
        <div class="monster-detail-seal"><div class="val">${escapeHtml(speedDisplay)}</div><div class="lbl">Prędkość</div></div>
        <div class="monster-detail-seal"><div class="val">+${initBonus}</div><div class="lbl">Inicjatywa</div></div>
      </div>
      
      <!-- OBRAZ (tylko gdy potwór ma grafikę, np. z importu API) -->
      ${imgUrl ? `<div class="monster-detail-image-wrap">
        <img id="monsterDetailImg" data-mimg="${escapeHtml(imgUrl)}" alt="${escapeHtml(monster.name)}">
      </div>` : ''}
      
      <!-- ATRYBUTY -->
      <div class="monster-detail-section">
        <div class="monster-detail-section-title">💪 Atrybuty</div>
        <div class="monster-detail-abilities">${abilitiesHtml}</div>
      </div>
      
      <!-- RZUTY OBRONNE -->
      ${savesHtml ? `<div class="monster-detail-section">
        <div class="monster-detail-section-title">🛡️ Rzuty obronne</div>
        <div class="monster-detail-tags">${savesHtml}</div>
      </div>` : ''}
      
      <!-- UMIEJĘTNOŚCI -->
      ${skillsHtml ? `<div class="monster-detail-section">
        <div class="monster-detail-section-title">🎯 Umiejętności</div>
        <div class="monster-detail-tags">${skillsHtml}</div>
      </div>` : ''}
      
      <!-- ODPORNOŚCI -->
      ${resistancesHtml ? `<div class="monster-detail-section">
        <div class="monster-detail-section-title">🛡️ Odporności</div>
        <div class="monster-detail-tags">${resistancesHtml}</div>
      </div>` : ''}
      
      <!-- IMMUNITETY -->
      ${immunitiesHtml ? `<div class="monster-detail-section">
        <div class="monster-detail-section-title">⛔ Immunitety</div>
        <div class="monster-detail-tags">${immunitiesHtml}</div>
      </div>` : ''}
      
      <!-- JĘZYKI -->
      ${languagesHtml ? `<div class="monster-detail-section">
        <div class="monster-detail-section-title">🗣️ Języki</div>
        <div class="monster-detail-tags">${languagesHtml}</div>
      </div>` : ''}
      
      <!-- AKCJE -->
      <div class="monster-detail-section">
        <div class="monster-detail-section-title">⚔️ Akcje</div>
        <div class="monster-detail-actions-list">${actionsHtml}</div>
      </div>
      
      <!-- OPIS -->
      ${monster.desc ? `<div class="monster-detail-section">
        <div class="monster-detail-section-title">📖 Opis</div>
        <div class="monster-detail-desc">${escapeHtml(monster.desc)}</div>
      </div>` : ''}
      
      <!-- PRZYCISKI -->
      <div class="monster-detail-actions-bar">
        <button class="action-btn primary" onclick="addMonsterDetailToCombat()">⚔️ Dodaj do walki</button>
        <button class="action-btn" onclick="addMonsterDetailAsCompanion()">🐾 Dodaj jako kompana</button>
        ${monster.custom && !monster.translated ? '<button class="action-btn" id="monsterTranslateBtn" onclick="translateFromDetail()">🈯 Przetłumacz (Groq)</button>' : ''}
        ${monster.custom ? '<button class="action-btn" onclick="removeCustomMonster(' + jsArg(monster.name) + ')">🗑️ Usuń</button>' : ''}
        <button class="action-btn" onclick="closeMonsterDetail()">✕ Zamknij</button>
      </div>
      <div id="monsterTranslateStatus" style="font-size:0.68rem;color:var(--ink-faint);font-family:var(--font-mono);margin-top:8px;"></div>
    `;
    
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    var detailImg = document.getElementById('monsterDetailImg');
    if (detailImg) {
      resolveMonsterImage(detailImg);
      detailImg.addEventListener('error', function() {
        this.parentElement.innerHTML = '<div style="padding:40px;text-align:center;font-size:3rem;color:var(--ink-faint);">🐉</div>';
      });
    }
  });
}

function closeMonsterDetail() {
  var overlay = document.getElementById('monsterDetailOverlay');
  if (overlay) {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
  selectedMonster = null;
}

function addMonsterDetailToCombat() {
  if (!selectedMonster) return;
  addMonsterToCombat(selectedMonster.name);
  closeMonsterDetail();
}

function getMonsterSize(m) {
  if (!m) return 1;
  if (typeof m.size === 'number' && m.size >= 1) return Math.min(4, Math.floor(m.size));
  if (typeof m.size === 'string') {
    var s = m.size.toLowerCase();
    if (s.indexOf('gargantuan') !== -1 || s.indexOf('kolosalny') !== -1) return 4;
    if (s.indexOf('huge') !== -1 || s.indexOf('wielki') !== -1) return 3;
    if (s.indexOf('large') !== -1 || s.indexOf('duży') !== -1 || s.indexOf('duzy') !== -1) return 2;
    return 1;
  }
  var text = ((m.type || '') + ' ' + (m.desc || '')).toLowerCase();
  if (text.indexOf('kolosalny') !== -1 || text.indexOf('gargantuan') !== -1) return 4;
  if (text.indexOf('wielki') !== -1 || text.indexOf('huge') !== -1) return 3;
  if (text.indexOf('duży') !== -1 || text.indexOf('duzy') !== -1 || text.indexOf('large') !== -1 || text.indexOf('olbrzym') !== -1) return 2;
  return 1;
}

// Pełny zestaw danych potwora dla addCombatant() - wspólny dla bestiariusza i potyczki
function monsterToCombatant(m) {
  var dex = m.stats && m.stats.dex ? Math.floor((m.stats.dex - 10) / 2) : 0;
  return {
    name: m.name,
    init: Math.floor(Math.random() * 20) + 1 + dex,
    hp: m.hp || 20,
    maxHp: m.hp || 20,
    ac: m.ac || 10,
    role: 'Wróg',
    avatar: '🐉',
    img: m.image || '',
    attacks: parseMonsterActions(m),
    speed: parseMonsterSpeed(m.speed),
    size: getMonsterSize(m),
    cr: m.cr !== undefined ? m.cr : 1,
    stats: m.stats || null,
    saves: m.saves || null,
    resistances: m.resistances || [],
    immunities: m.immunities || []
  };
}

function addMonsterToCombat(name) {
  if (typeof addCombatant !== 'function') {
    if (typeof showToast === 'function') showToast('Moduł potyczki nie jest dostępny!', 'error');
    else alert('Moduł potyczki nie jest dostępny!');
    return;
  }

  // Pełny rekord z bestiariusza (akcje, prędkość, grafika)
  var m = MONSTERS.find(function(x) { return x.name === name; });
  if (!m) {
    if (typeof showToast === 'function') showToast('Nie znaleziono potwora: ' + name, 'warn');
    else alert('Nie znaleziono potwora: ' + name);
    return;
  }

  if (typeof combatants !== 'undefined') {
    var exists = combatants.some(function(c) {
      return c.name === name && c.role === 'Wróg';
    });
    if (exists) {
      if (!confirm('Potwór "' + name + '" jest już w potyczce. Dodać kolejnego?')) {
        return;
      }
    }
  }

  addCombatant(monsterToCombatant(m));

  var combatTab = document.querySelector('.nav-btn[data-tab="combat"]');
  if (combatTab) combatTab.click();
}

function addMonsterDetailAsCompanion() {
  if (!selectedMonster) return;
  if (typeof players === 'undefined') {
    if (typeof showToast === 'function') showToast('Moduł postaci nie jest dostępny!', 'error');
    else alert('Moduł postaci nie jest dostępny!');
    return;
  }
  
  var monster = selectedMonster;
  var name = prompt('Podaj imię dla kompana:', monster.name);
  if (!name) return;
  
  var newPlayer = {
    id: 'companion_' + Date.now(),
    name: name,
    race: monster.type || 'Potwór',
    class: 'Companion',
    level: Math.max(1, Math.floor(monster.cr)),
    role: 'Companion',
    str: monster.stats ? monster.stats.str || 10 : 10,
    dex: monster.stats ? monster.stats.dex || 10 : 10,
    con: monster.stats ? monster.stats.con || 10 : 10,
    int: monster.stats ? monster.stats.int || 10 : 10,
    wis: monster.stats ? monster.stats.wis || 10 : 10,
    cha: monster.stats ? monster.stats.cha || 10 : 10,
    hp: monster.hp || 10,
    maxHp: monster.hp || 10,
    tempHp: 0,
    ac: monster.ac || 10,
    speed: 30,
    passivePerception: 10,
    pb: Math.max(2, Math.floor(monster.cr / 4) + 1),
    avatar: '🐉',
    weapons: monster.actions && monster.actions.length > 0 ? monster.actions[0].name : '',
    armor: '',
    items: '',
    gold: 0,
    features: monster.actions ? monster.actions.map(function(a) { return a.name + ': ' + a.desc; }) : [],
    spells: [],
    personality: { traits: '', ideals: '', bonds: '', flaws: '' },
    backstory: 'Kompan: ' + monster.name,
    conditions: [],
    exhaustionLevel: 0,
    savingThrows: [],
    proficiencies: [],
    expertise: [],
    otherProficiencies: []
  };
  
  players.push(newPlayer);
  if (typeof renderPlayers === 'function') renderPlayers();
  if (typeof savePlayers === 'function') savePlayers();
  if (typeof playSound === 'function') playSound('add');
  if (typeof showToast === 'function') showToast('🐾 Dodano kompana: ' + name, 'success');
  else alert('🐾 Dodano kompana: ' + name);
  closeMonsterDetail();
}

// ---------- CACHE OBRAZÓW (IndexedDB: raz pobrane, nie pobierane ponownie) ----------
var _imgDbPromise = null;

function imgDb() {
  if (_imgDbPromise) return _imgDbPromise;
  _imgDbPromise = new Promise(function(resolve) {
    try {
      var req = indexedDB.open('crux_images', 1);
      req.onupgradeneeded = function() { req.result.createObjectStore('imgs'); };
      req.onsuccess = function() { resolve(req.result); };
      req.onerror = function() { resolve(null); };
    } catch (e) { resolve(null); }
  });
  return _imgDbPromise;
}

function imgDbGet(key) {
  return imgDb().then(function(db) {
    if (!db) return null;
    return new Promise(function(resolve) {
      try {
        var tx = db.transaction('imgs').objectStore('imgs').get(key);
        tx.onsuccess = function() { resolve(tx.result || null); };
        tx.onerror = function() { resolve(null); };
      } catch (e) { resolve(null); }
    });
  });
}

function imgDbPut(key, blob) {
  return imgDb().then(function(db) {
    if (!db) return;
    try {
      var tx = db.transaction('imgs', 'readwrite');
      tx.objectStore('imgs').put(blob, key);
    } catch (e) {}
  });
}

// Ustawia src obrazka z cache (blob) albo pobiera raz i zapisuje
function resolveMonsterImage(imgEl) {
  if (!imgEl) return;
  var url = imgEl.dataset.mimg;
  if (!url) return;
  imgDbGet(url).then(function(blob) {
    if (blob) {
      imgEl.src = URL.createObjectURL(blob);
      return;
    }
    fetch(url)
      .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
      .then(function(b) {
        imgDbPut(url, b);
        imgEl.src = URL.createObjectURL(b);
      })
      .catch(function() { imgEl.src = url; });
  });
}

// ---------- UZUPEŁNIANIE BRAKUJĄCYCH ZDJĘĆ (próba sluga z dnd5eapi) ----------
function slugifyEn(text) {
  var map = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z' };
  return String(text || '').toLowerCase()
    .replace(/[ąćęłńóśźż]/g, function(ch) { return map[ch] || ch; })
    .replace(/['".,()]/g, '')
    .replace(/\s+/g, '-');
}

function updateMissingMonsterImages() {
  var map;
  try { map = JSON.parse(localStorage.getItem('crux_monster_images') || '{}'); } catch (e) { map = {}; }
  var changed = false;
  var pending = 0;

  MONSTERS.forEach(function(m) {
    if (m.image) return;
    var known = map[m.name];
    if (known && typeof known === 'string' && known !== 'x') { m.image = known; changed = true; return; }
    // Brak zdjęcia pamiętamy tydzień; stary wpis 'x' (bez daty) sprawdzamy ponownie
    if (known && known.missing && Date.now() - known.missing < 7 * 24 * 3600 * 1000) return;
    // API zna tylko angielskie nazwy, więc polskiej bez odpowiednika nie szukamy
    if (!m.nameEn && !m.custom) return;
    pending++;
    var slug = slugifyEn(m.nameEn || m.name);
    var url = 'https://www.dnd5eapi.co/api/images/monsters/' + slug + '.png';
    fetch(url, { method: 'HEAD' })
      .then(function(r) {
        if (r.ok) { map[m.name] = url; m.image = url; changed = true; }
        else if (r.status === 403 || r.status === 404) map[m.name] = { missing: Date.now() };
      })
      .catch(function() { /* brak sieci - spróbujemy przy następnym starcie */ })
      .then(function() {
        pending--;
        if (pending === 0) {
          writeJson('crux_monster_images', map);
          if (changed) { saveCustomMonsters(); renderMonsters(); }
        }
      });
  });

  if (pending === 0) {
    writeJson('crux_monster_images', map);
    if (changed) { saveCustomMonsters(); renderMonsters(); }
  }
}

// ---------- IMPORT Z D&D 5e API (SRD, angielski) ----------
var API_TYPE_PL = {
  aberration: 'Aberracja', beast: 'Bestia', celestial: 'Niebiosy', construct: 'Konstrukt',
  dragon: 'Smok', elemental: 'Elemental', fey: 'Istota bajkowa', fiend: 'Demon',
  giant: 'Olbrzym', humanoid: 'Humanoid', monstrosity: 'Potwór', ooze: 'Ooze',
  plant: 'Roślina', undead: 'Nieumarły', swarm: 'Rój'
};

function convertApiMonster(api) {
  var speedParts = [];
  ['walk', 'burrow', 'climb', 'fly', 'swim'].forEach(function(k) {
    if (api.speed && api.speed[k]) speedParts.push(api.speed[k].replace(' ft.', ' ft'));
  });
  var actions = (api.actions || []).map(function(a) { return { name: a.name, desc: a.desc }; });
  (api.legendary_actions || []).forEach(function(a) {
    actions.push({ name: '⚡ ' + a.name, desc: a.desc });
  });
  (api.special_abilities || []).forEach(function(a) {
    actions.push({ name: '★ ' + a.name, desc: a.desc });
  });

  // Rozmiar w heksach (Tiny/Small/Medium: 1, Large: 2, Huge: 3, Gargantuan: 4)
  var sizeNum = 1;
  if (api.size) {
    var sz = api.size.toLowerCase();
    if (sz === 'large') sizeNum = 2;
    else if (sz === 'huge') sizeNum = 3;
    else if (sz === 'gargantuan') sizeNum = 4;
  }

  // Rzuty obronne i umiejętności z API proficiencies
  var saves = {};
  var skills = {};
  (api.proficiencies || []).forEach(function(p) {
    if (!p || !p.proficiency) return;
    var idx = (p.proficiency.index || '').toLowerCase();
    if (idx.indexOf('saving-throw-') === 0) {
      var stat = idx.replace('saving-throw-', '');
      saves[stat] = p.value;
    } else if (idx.indexOf('skill-') === 0) {
      var sk = idx.replace('skill-', '');
      skills[sk] = p.value;
    }
  });

  var condImms = (api.condition_immunities || []).map(function(c) {
    return typeof c === 'string' ? c : (c.name || c.index);
  });

  return {
    name: api.name,
    cr: api.challenge_rating !== undefined ? api.challenge_rating : 1,
    size: sizeNum,
    type: (API_TYPE_PL[api.type] || api.type || 'Potwór') + (api.subtype ? ' (' + api.subtype + ')' : ''),
    hp: api.hit_points || 10,
    ac: (api.armor_class && api.armor_class[0] && api.armor_class[0].value) || 10,
    speed: speedParts.join(', ') || '30 ft',
    stats: {
      str: api.strength || 10, dex: api.dexterity || 10, con: api.constitution || 10,
      int: api.intelligence || 10, wis: api.wisdom || 10, cha: api.charisma || 10
    },
    saves: saves,
    skills: skills,
    resistances: api.damage_resistances || [],
    immunities: api.damage_immunities || [],
    conditionImmunities: condImms,
    languages: typeof api.languages === 'string' ? api.languages.split(', ').filter(Boolean) : [],
    actions: actions,
    desc: api.desc || 'Zaimportowano z D&D 5e API (ang.). Rozmiar: ' + (api.size || '?') + ', typ: ' + (api.type || '?') + '.',
    image: api.image ? 'https://www.dnd5eapi.co' + api.image : '',
    source: 'SRD 5.1 (EN, import)',
    custom: true
  };
}

function openMonsterImportModal() {
  var existing = document.getElementById('monsterImportModal');
  if (existing) existing.remove();

  var modal = document.createElement('div');
  modal.className = 'popup-overlay';
  modal.id = 'monsterImportModal';
  modal.style.cssText = 'display:flex;';
  modal.innerHTML = `
    <div class="popup-content" style="max-width:560px;width:100%;">
      <div class="popup-title">🌐 Import potwora z D&D 5e API</div>
      <p style="font-size:0.75rem;color:var(--ink-dim);margin:6px 0 12px;">
        Pełna lista SRD (~330 potworów, opisy po angielsku). Zaimportowane potwory zapisują się w bestiariuszu na tym urządzeniu.
      </p>
      <input type="text" id="apiSearchInput" class="grimoire-search" style="width:100%;" placeholder="Szukaj po nazwie (np. dragon, lich, goblin)..." autocomplete="off">
      <div id="apiSearchStatus" style="font-size:0.7rem;color:var(--ink-faint);margin:8px 0;font-family:var(--font-mono);">Ładowanie listy potworów z API...</div>
      <div id="apiSearchResults" style="max-height:320px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;"></div>
      <div class="modal-actions" style="margin-top:14px;">
        <button class="btn outline" onclick="closeMonsterImportModal()">✕ Zamknij</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  var input = document.getElementById('apiSearchInput');
  var status = document.getElementById('apiSearchStatus');
  var results = document.getElementById('apiSearchResults');

  fetchMonsterList(function(list) {
    status.textContent = list.length > 0 ? ('✓ Gotowe: ' + list.length + ' potworów w bazie SRD') : '✗ Nie udało się połączyć z API (sprawdź internet)';
    renderApiResults(list.slice(0, 40));
  });

  var debounce = null;
  input.addEventListener('input', function() {
    clearTimeout(debounce);
    debounce = setTimeout(function() {
      var q = input.value.trim().toLowerCase();
      fetchMonsterList(function(list) {
        var hits = !q ? list.slice(0, 40) : list.filter(function(m) { return m.name.toLowerCase().indexOf(q) > -1; });
        renderApiResults(hits.slice(0, 40));
      });
    }, 250);
  });

  function renderApiResults(items) {
    if (!items.length) {
      results.innerHTML = '<div style="text-align:center;color:var(--ink-faint);padding:16px;font-size:0.75rem;">Brak wyników</div>';
      return;
    }
    results.innerHTML = items.map(function(m) {
      var have = MONSTERS.some(function(x) { return x.name.toLowerCase() === m.name.toLowerCase(); });
      return '<button class="btn outline" data-index="' + escapeHtml(m.index) + '" style="width:100%;justify-content:space-between;text-align:left;">' +
        '<span>' + escapeHtml(m.name) + '</span><span style="font-size:0.65rem;color:var(--ink-faint);">' + (have ? '✓ w bestiariuszu' : '⬇ importuj') + '</span></button>';
    }).join('');
    results.querySelectorAll('button[data-index]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        importMonsterFromApi(this.dataset.index, btn);
      });
    });
  }
}

function importMonsterFromApi(monsterIndex, btn) {
  btn.disabled = true;
  btn.style.opacity = '0.5';
  fetch('https://www.dnd5eapi.co/api/2014/monsters/' + encodeURIComponent(monsterIndex))
    .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(api) {
      var local = normalizeMonster(convertApiMonster(api));
      var dupeIdx = MONSTERS.findIndex(function(x) { return x.name.toLowerCase() === local.name.toLowerCase(); });
      if (dupeIdx > -1) MONSTERS[dupeIdx] = local; else MONSTERS.push(local);
      saveCustomMonsters();
      renderMonsters();
      btn.innerHTML = '<span>' + escapeHtml(local.name) + '</span><span style="font-size:0.65rem;color:var(--gold);">⏳ tłumaczenie...</span>';
      if (typeof playSound === 'function') playSound('add');

      // Auto-tłumaczenie na polski, jeśli ustawiono klucz Groq
      var finish = function() {
        btn.innerHTML = '<span>' + escapeHtml(local.name) + '</span><span style="font-size:0.65rem;color:var(--green);">✓ dodano</span>';
      };
      if (getGroqKey()) {
        translateMonsterWithGroq(local.name, null).then(finish);
      } else {
        finish();
      }
    })
    .catch(function() {
      btn.disabled = false;
      btn.style.opacity = '1';
      if (typeof showToast === 'function') showToast('Nie udało się pobrać potwora z API.', 'error');
      else alert('Nie udało się pobrać potwora z API.');
    });
}

function closeMonsterImportModal() {
  var modal = document.getElementById('monsterImportModal');
  if (modal) modal.remove();
}

function removeCustomMonster(name) {
  if (!confirm('Usunąć "' + name + '" z bestiariusza?')) return;
  MONSTERS = MONSTERS.filter(function(m) { return m.name !== name; });
  saveCustomMonsters();
  renderMonsters();
  closeMonsterDetail();
}

// Tłumaczenie z poziomu widoku szczegółów (status pod przyciskami)
function translateFromDetail() {
  var statusEl = document.getElementById('monsterTranslateStatus');
  translateMonsterWithGroq(selectedMonster.nameEn || selectedMonster.name, function(txt) {
    if (statusEl) statusEl.textContent = txt;
  }).then(function(ok) {
    if (ok) openMonsterDetail(selectedMonster.name);
  });
}

// Czyszczenie wszystkich filtrów bestiariusza
function resetMonsterFilters() {
  currentFilters.search = ''; currentFilters.cr = 'all'; currentFilters.type = 'all';
  currentFilters.source = 'all'; currentFilters.sort = 'name-asc';
  var search = document.getElementById('monsterSearch');
  if (search) search.value = '';
  document.querySelectorAll('.monster-filters .grimoire-select').forEach(function(sel) {
    sel.dataset.value = sel.querySelector('.option') ? sel.querySelector('.option').dataset.value : 'all';
    sel.querySelectorAll('.option').forEach(function(o, i) { o.classList.toggle('selected', i === 0); });
    var text = sel.querySelector('.trigger-content .text');
    var first = sel.querySelector('.option');
    if (text && first) text.textContent = first.textContent.trim();
  });
  renderMonsters();
}

// ---------- GROQ: TŁUMACZENIE POTWORÓW NA POLSKI ----------
var GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
var GROQ_MODELS = [
  { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B — szybki' },
  { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B — dokładniejszy' },
  { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B — najwyższa jakość' }
];

function getGroqKey() {
  // Klucz z config.local.js (window.CRUX_CONFIG, patrz config.local.example.js),
  // fallback: klucz zapisany kiedyś w przeglądarce.
  if (window.CRUX_CONFIG && window.CRUX_CONFIG.GROQ_KEY) return window.CRUX_CONFIG.GROQ_KEY;
  return localStorage.getItem('crux_groq_key') || '';
}

function getGroqModel() {
  if (window.CRUX_CONFIG && window.CRUX_CONFIG.GROQ_MODEL) return window.CRUX_CONFIG.GROQ_MODEL;
  return localStorage.getItem('crux_groq_model') || 'llama-3.1-8b-instant';
}

function openGroqSettings() {
  var existing = document.getElementById('groqSettingsModal');
  if (existing) existing.remove();

  var modal = document.createElement('div');
  modal.className = 'popup-overlay';
  modal.id = 'groqSettingsModal';
  modal.style.cssText = 'display:flex;';
  modal.innerHTML = `
    <div class="popup-content" style="max-width:460px;width:100%;">
      <div class="popup-title">🔑 Groq API — tłumaczenie na polski</div>
      <p style="font-size:0.72rem;color:var(--ink-dim);margin:6px 0 12px;">
        Tłumaczy potwory zaimportowane z D&D 5e API. Klucz wygenerujesz bezpłatnie na
        <a href="https://console.groq.com/keys" target="_blank" rel="noopener" style="color:var(--gold);">console.groq.com/keys</a>.
        Klucz zapisuje się <b>lokalnie w tej przeglądarce</b> (localStorage) i jest wysyłany tylko do Groq.
      </p>
      <div class="field"><label>Klucz API</label>
        <input type="password" id="groqKeyInput" class="modal-input" style="width:100%;" placeholder="gsk_..." value="${escapeHtml(getGroqKey())}" autocomplete="off">
      </div>
      <div class="field"><label>Model</label>
        <select id="groqModelSelect" style="width:100%;">
          ${GROQ_MODELS.map(function(m) {
            return '<option value="' + m.id + '"' + (m.id === getGroqModel() ? ' selected' : '') + '>' + m.label + '</option>';
          }).join('')}
        </select>
      </div>
      <div id="groqTestStatus" style="font-size:0.68rem;color:var(--ink-faint);font-family:var(--font-mono);margin:8px 0;min-height:1em;"></div>
      <div class="modal-actions" style="display:flex;gap:8px;margin-top:12px;">
        <button class="btn" id="groqSaveBtn" style="flex:1;">✓ Zapisz</button>
        <button class="btn outline" id="groqCancelBtn" style="flex:1;">Anuluj</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#groqSaveBtn').addEventListener('click', function() {
    var key = modal.querySelector('#groqKeyInput').value.trim();
    var model = modal.querySelector('#groqModelSelect').value;
    if (key) localStorage.setItem('crux_groq_key', key); else localStorage.removeItem('crux_groq_key');
    localStorage.setItem('crux_groq_model', model);
    modal.remove();
  });
  modal.querySelector('#groqCancelBtn').addEventListener('click', function() { modal.remove(); });
  modal.addEventListener('mousedown', function(e) { if (e.target === modal) modal.remove(); });
}

function translateMonsterWithGroq(name, statusCb) {
  var m = MONSTERS.find(function(x) { return x.name === name; });
  var key = getGroqKey();
  if (!m) {
    if (typeof showToast === 'function') showToast('Nie znaleziono potwora: ' + name, 'warn');
    else alert('Nie znaleziono potwora: ' + name);
    return Promise.resolve(false);
  }
  if (!key) {
    if (typeof showToast === 'function') showToast('Najpierw ustaw klucz Groq API.', 'warn');
    else alert('Najpierw ustaw klucz Groq API (przycisk 🔑 przy filtrach bestiariusza).');
    openGroqSettings();
    return Promise.resolve(false);
  }

  var report = function(txt) { if (typeof statusCb === 'function') statusCb(txt); };
  report('⏳ Tłumaczenie (' + getGroqModel() + ')...');

  var payload = {
    name: m.name,
    type: m.type || '',
    desc: m.desc || '',
    languages: m.languages || [],
    actions: (m.actions || []).map(function(a) { return { name: a.name, desc: a.desc }; })
  };
  var system = 'Jesteś tłumaczem podręczników D&D 5e na język polski. Tłumaczysz dane potwora. ' +
    'Nazwy własne ataków i zaklęć tłumacz na polski (np. "Bite"->"Ugryzienie", "Fire Breath"->"Ognisty Oddech"). ' +
    'Notację kości (2d6+4, DC 15, ft) zostaw bez zmian. Typy potworów podawaj po polsku (np. Humanoid, Bestia, Nieumarły). ' +
    'Odpowiedz WYŁĄCZNIE poprawnym JSON-em o kluczach: name, type, desc, languages (tablica), actions (tablica obiektów {name, desc}).';
  var user = JSON.stringify(payload);

  return fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + key
    },
    body: JSON.stringify({
      model: getGroqModel(),
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user }
      ]
    })
  })
  .then(function(r) {
    if (!r.ok) {
      return r.json().catch(function() { return {}; }).then(function(err) {
        var msg = err && err.error && err.error.message ? err.error.message : ('HTTP ' + r.status);
        throw new Error(msg);
      });
    }
    return r.json();
  })
  .then(function(data) {
    var out = JSON.parse(data.choices[0].message.content);
    m.nameEn = m.name;
    if (out.name) m.name = out.name;
    if (out.type) m.type = out.type;
    if (out.desc) m.desc = out.desc;
    if (Array.isArray(out.languages) && out.languages.length) m.languages = out.languages;
    if (Array.isArray(out.actions) && out.actions.length) {
      m.actions = m.actions.map(function(a, i) {
        var t = out.actions[i] || {};
        return { name: t.name || a.name, desc: t.desc || a.desc };
      });
    }
    normalizeMonster(m);
    m.translated = true;
    saveCustomMonsters();
    renderMonsters();
    report('✓ Przetłumaczono: ' + m.name);
    if (typeof showToast === 'function') showToast('✓ Przetłumaczono: ' + m.name, 'success');
    return true;
  })
  .catch(function(err) {
    report('✗ Błąd tłumaczenia: ' + err.message);
    if (typeof showToast === 'function') showToast('Tłumaczenie nie powiodło się: ' + err.message, 'error');
    else alert('Tłumaczenie nie powiodło się: ' + err.message);
    return false;
  });
}

// ---------- INICJALIZACJA ----------
document.addEventListener('DOMContentLoaded', function() {
  var searchInput = document.getElementById('monsterSearch');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      currentFilters.search = this.value;
      renderMonsters();
    });
  }
  
  initMonsterFilters();
  renderMonsters();
});

function toggleMonsterFilters() {
  var filters = document.getElementById('monsterFilters');
  var arrow = document.getElementById('monsterFilterArrow');
  if (!filters) return;
  var isOpen = filters.classList.toggle('is-open');
  if (arrow) arrow.textContent = isOpen ? '▲' : '▼';
}

// ---------- EKSPORT ----------
window.renderMonsters = renderMonsters;
window.toggleMonsterFilters = toggleMonsterFilters;
window.openMonsterDetail = openMonsterDetail;
window.closeMonsterDetail = closeMonsterDetail;
window.addMonsterToCombat = addMonsterToCombat;
window.addMonsterDetailToCombat = addMonsterDetailToCombat;
window.addMonsterDetailAsCompanion = addMonsterDetailAsCompanion;
window.MONSTERS = MONSTERS;
window.currentFilters = currentFilters;
window.DAMAGE_ICONS = DAMAGE_ICONS;
window.DAMAGE_COLORS = DAMAGE_COLORS;
window.openMonsterImportModal = openMonsterImportModal;
window.closeMonsterImportModal = closeMonsterImportModal;
window.removeCustomMonster = removeCustomMonster;
window.resetMonsterFilters = resetMonsterFilters;
window.openGroqSettings = openGroqSettings;
window.translateMonsterWithGroq = translateMonsterWithGroq;
window.getMonsterSize = getMonsterSize;