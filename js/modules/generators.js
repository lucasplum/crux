// ============================================================
//  GENERATORY - NPC i skarby (dla MG, szybkie karcianki)
// ============================================================

var GEN_NPC_NAMES = ['Aldric', 'Brenda', 'Cyrus', 'Dagmara', 'Erwin', 'Frida', 'Gorm', 'Hilda', 'Ivo', 'Jadwiga', 'Kaspar', 'Lubomira', 'Marceli', 'Nadzieja', 'Otylia', 'Piotr', 'Roland', 'Sławomira', 'Tobiasz', 'Weronika', 'Zawisza', 'Żanna', 'Bran', 'Morwenna', 'Vaelin', 'Elion'];
var GEN_NPC_SURNAMES = ['z Mrocznego Boru', 'Kowal', 'Zielarka', 'z Podzamcza', 'Łowca', 'Kuśnierz', 'z Wysokiej Skały', 'Garncarz', 'Nocny', 'z Solnego Brodu', 'Kaminski', 'Filar', 'Srebrny Język', 'Złotoręki', 'Cichy'];
var GEN_NPC_RACES = ['Człowiek', 'Elf', 'Krasnolud', 'Niziołek', 'Półork', 'Gnom', 'Diabelstwo', 'Smocze Dziecię'];
var GEN_NPC_JOBS = ['Karczmarz/-ka', 'Kowal', 'Zielarka', 'Strażnik miejski', 'Kupiec bławatny', 'Bard wędrowny', 'Złodziej kieszonkowy', 'Kapłan/-ka', 'Rybak', 'Górnik', 'Żołnierz najemny', 'Uczony / Kronikarz', 'Tropiciel traktów', 'Krawcowa', 'Stelmach', 'Alchemik'];
var GEN_NPC_TRAITS = ['Mówi cichym, świszczącym szeptem', 'Zawsze nerwowo obgryza paznokcie', 'Nie ufa krasnoludom ani ich monetom', 'Opowiada fantastyczne bajki dzieciom na rynku', 'Pije gorzałę od samego świtu', 'Kompulsywnie zbiera gładkie kamyki rzeczne', 'Boi się ciemności i nagłych cieni', 'Nosi na ramieniu oswojoną srokę', 'Kłamie tak nieudolnie, że aż rozczula', 'Wie o każdym skandalu i długu w tym mieście', 'Ciągle czyści mały zardzewiały sztylet'];
var GEN_NPC_HOOKS = [
  'Szuka zaginionego brata, który zszedł do starych katakumb.',
  'Ukradł sakiewkę niewłaściwemu człowiekowi i boi się wracać do domu.',
  'Widział nocą coś w zrujnowanej kaplicy, czego nikt nie powinien widzieć.',
  'Ma śmiertelny dług u lokalnej gildii złodziei i potrzebuje ochrony.',
  'Płaci sakiewką srebra za milczenie na temat pewnego wozu.',
  'Błaga o eskortę do sąsiedniej osady przed najbliższym nowiem.',
  'Sprzedaje mapę, która ponoć prowadzi do krypty templariuszy.',
  'Prosi o dostarczenie zapieczętowanego listu do kogoś w stolicy.',
  'Uparcie twierdzi, że to on ubił potwora z mokradeł i żąda uznania.'
];

var GEN_LOOT_COINS = {
  low:    { label: 'Niski (CR 0–4)',   cp: [15, 80], sp: [8, 45], gp: [2, 14] },
  mid:    { label: 'Średni (CR 5–10)', cp: [50, 300], sp: [40, 160], gp: [20, 110] },
  high:   { label: 'Wysoki (CR 11–16)', sp: [100, 400], gp: [90, 420], pp: [8, 35] },
  epic:   { label: 'Epicki (CR 17+)',   gp: [500, 2200], pp: [40, 180] }
};

var GEN_LOOT_ITEMS = [
  { name: 'Mikstura leczenia', desc: 'Szkarłatna ciecz w kryształowej fiolce. Działanie: przywraca 2k4+2 PW (jako akcja).' },
  { name: 'Mikstura większego leczenia', desc: 'Gęsta, ciemnoczerwona mikstura o zapachu ziół. Działanie: przywraca 4k4+4 PW (akcja).' },
  { name: 'Zwój: Magiczna strzała', desc: 'Zwitek pożółkłego pergaminu ze świetlistym runicznym pismem. Umożliwia rzucenie zaklęcia 1. poziomu.' },
  { name: 'Ampułka kwasu', desc: 'Ciężka szklana buteleczka pokryta żrącym osadem. 2k6 obrażeń od kwasu przy rozbiciu.' },
  { name: 'Srebrzony sztylet', desc: 'Lekka, wyważona broń o srebrzonym ostrzu (1k4 obrażeń). Przebija odporności niektórych potworów.' },
  { name: 'Naszyjnik z perłami słodkowodnymi', desc: 'Sznur dwunastu pereł w dobrym stanie. Szacunkowa wartość jubilerska: ~120 sztuk złota.' },
  { name: 'Ozdobna szkatułka z kości słoniowej', desc: 'Kunsztownie rzeźbiona. Wewnątrz aksamitna wyściółka i 30 sztuk srebra.' },
  { name: 'Flakon z uwięzioną iskrą żywiołu', desc: 'Mętny płyn z migoczącą iskrą na dnie. Po rozbiciu wywołuje mały błysk oślepiający wrogów na rundę.' },
  { name: 'Starożytna moneta z zapomnianą runą', desc: 'Ciężka, sześciokątna moneta z nieznanego królestwa. Kolekcjonerzy lub mędrcy zapłacą za nią krocie.' },
  { name: 'Ciężki mosiężny klucz z symbolem czaszki', desc: 'Nosi ślady wielowiekowego zużycia. Pasuje do solidnych żelaznych wrót w podziemiach.' },
  { name: 'Fragment mapy na wyprawionej skórze', desc: 'Krawędzie nadpalone ogniem. Oznaczenie czerwonym krzyżykiem leży około dwóch dni drogi na północ.' },
  { name: 'Wygaszony kamień portalu', desc: 'Lekko chłodny w dotyku. Po nasyceniu energią magiczną (np. przez rzucenie zaklęcia) delikatnie wibruje.' },
  { name: 'Łuska młodego smoka', desc: 'Lśniąca, twarda jak hartowana stal. Rzemieślnik może wkuć ją w tarczę lub zbroję (+1 do obrony przed żywiołem).' },
  { name: 'Stuletnie elfie wino', desc: 'Butelka zalakowana herbem nieistniejącego rodu. Wartość rynkowa: ~60 sztuk złota; smakuje jak ciepłe letnie popołudnie.' },
  { name: 'Kieszonkowy zegar z grawerem', desc: 'Złocona koperta z mechanizmem kurantowym. Na deklu wyryto: „Dla B. — niech czas sprzyja odwagi”.' },
  { name: 'List z woskową pieczęcią gildii', desc: 'Zlecenie zapieczętowane czerwonym woskiem. Wymienia nagrodę za schwytanie pewnego zbiega.' },
  { name: 'Krople wilczej zguby', desc: 'Olejek z tojeści w ciemnym flakonie. Posmarowana broń zadaje dodatkowe 1k6 obrażeń likantropom przez 1 minutę.' }
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rndInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function rollNpc() {
  var out = document.getElementById('npcResult');
  if (!out) return;
  var race = pick(GEN_NPC_RACES);
  var npc = {
    imie: pick(GEN_NPC_NAMES),
    nazwisko: pick(GEN_NPC_SURNAMES),
    rasa: race,
    zawod: pick(GEN_NPC_JOBS),
    cecha: pick(GEN_NPC_TRAITS),
    zaczepka: pick(GEN_NPC_HOOKS)
  };

  var textToCopy = npc.imie + ' ' + npc.nazwisko + ' (' + npc.rasa + ', ' + npc.zawod + ')\n' +
    'Cecha: ' + npc.cecha + '\n' +
    'Zaczepka: ' + npc.zaczepka;
  lastNpcCopyText = textToCopy;

  out.innerHTML =
    '<div class="gen-card">' +
      '<div class="gen-name">' +
        '<span>👤 ' + escapeHtml(npc.imie) + ' ' + escapeHtml(npc.nazwisko) + '</span>' +
        '<span class="gen-badge-tag">' + escapeHtml(npc.rasa) + ' · ' + escapeHtml(npc.zawod) + '</span>' +
      '</div>' +
      '<div class="gen-row">' +
        '<span class="gen-label">Cecha charakteru</span>' +
        '<span class="gen-val">' + escapeHtml(npc.cecha) + '</span>' +
      '</div>' +
      '<div class="gen-row">' +
        '<span class="gen-label">Zaczepka fabularna</span>' +
        '<span class="gen-val">' + escapeHtml(npc.zaczepka) + '</span>' +
      '</div>' +
      '<div class="gen-actions">' +
        '<button type="button" class="btn outline small" onclick="copyLastNpc()">📋 Kopiuj opis NPC</button>' +
      '</div>' +
    '</div>';

  if (typeof playSound === 'function') playSound('dice');
}

var lastNpcCopyText = '';
var lastLootCopyText = '';

function copyLastNpc() {
  if (!lastNpcCopyText) return;
  copyGenText(lastNpcCopyText, 'Skopiowano postać NPC do schowka!');
}

function copyLastLoot() {
  if (!lastLootCopyText) return;
  copyGenText(lastLootCopyText, 'Skopiowano łup do schowka!');
}

function rollLoot() {
  var tierSel = document.getElementById('lootTier');
  var out = document.getElementById('lootResult');
  if (!tierSel || !out) return;
  var tier = GEN_LOOT_COINS[tierSel.value];

  var coinsBadges = [];
  var coinsText = [];

  if (tier.pp) {
    var pp = rndInt(tier.pp[0], tier.pp[1]);
    coinsBadges.push('<span class="coin-badge coin-pp">💠 ' + pp + ' Platyny (PP)</span>');
    coinsText.push(pp + ' PP');
  }
  if (tier.gp) {
    var gp = rndInt(tier.gp[0], tier.gp[1]);
    coinsBadges.push('<span class="coin-badge coin-gp">🪙 ' + gp + ' Złota (GP)</span>');
    coinsText.push(gp + ' GP');
  }
  if (tier.sp) {
    var sp = rndInt(tier.sp[0], tier.sp[1]);
    coinsBadges.push('<span class="coin-badge coin-sp">⚪ ' + sp + ' Srebra (SP)</span>');
    coinsText.push(sp + ' SP');
  }
  if (tier.cp) {
    var cp = rndInt(tier.cp[0], tier.cp[1]);
    coinsBadges.push('<span class="coin-badge coin-cp">🟤 ' + cp + ' Miedzi (CP)</span>');
    coinsText.push(cp + ' CP');
  }

  var items = [];
  var count = rndInt(1, 3);
  for (var i = 0; i < count; i++) items.push(pick(GEN_LOOT_ITEMS));

  var itemsHtml = items.map(function(it) {
    return '<div class="gen-loot-item">' +
      '<div class="loot-item-name">◆ ' + escapeHtml(it.name) + '</div>' +
      '<p class="loot-item-desc">' + escapeHtml(it.desc) + '</p>' +
    '</div>';
  }).join('');

  var coinsObj = {};
  if (tier.pp) coinsObj.pp = pp;
  if (tier.gp) coinsObj.gp = gp;
  if (tier.sp) coinsObj.sp = sp;
  if (tier.cp) coinsObj.cp = cp;

  lastGeneratedLoot = {
    coins: coinsObj,
    items: items,
    tier: tier
  };

  var textToCopy = 'Skarb [' + tier.label + ']:\nMonety: ' + coinsText.join(', ') + '\nPrzedmioty:\n' +
    items.map(function(it) { return '• ' + it.name + ' - ' + it.desc; }).join('\n');
  lastLootCopyText = textToCopy;

  var charOptions = (window.players || []).map(function(p, idx) {
    return '<option value="' + idx + '">' + escapeHtml(p.name) + ' (' + escapeHtml(p.class || 'Postać') + ')</option>';
  }).join('');

  var assignHtml = charOptions ? `
    <div class="loot-assign-bar" style="display:flex;align-items:center;gap:8px;margin-top:10px;padding-top:10px;border-top:1px dashed var(--hairline-soft);flex-wrap:wrap;">
      <span style="font-family:var(--font-cinzel);font-size:0.75rem;color:var(--gold-bright);">Przypisz do postaci:</span>
      <select id="lootTargetChar" style="min-width:140px;height:28px;padding:2px 8px;font-size:0.72rem;background:#14110a;border:1px solid var(--hairline);color:var(--gold-bright);clip-path:var(--cut-sm);">
        ${charOptions}
      </select>
      <button type="button" class="btn primary small" style="padding:4px 10px;min-height:28px;font-size:0.7rem;" onclick="addLootToCharacter()">🎁 Dodaj do ekwipunku</button>
    </div>
  ` : '';

  out.innerHTML =
    '<div class="gen-card">' +
      '<div class="gen-name">' +
        '<span>💎 Skarb z potwora</span>' +
        '<span class="gen-badge-tag">' + escapeHtml(tier.label) + '</span>' +
      '</div>' +
      '<div class="loot-coins-grid">' + coinsBadges.join('') + '</div>' +
      '<div class="gen-loot-list">' + itemsHtml + '</div>' +
      '<div class="gen-actions">' +
        '<button type="button" class="btn outline small" onclick="copyLastLoot()">📋 Kopiuj łup</button>' +
      '</div>' +
      assignHtml +
    '</div>';

  if (typeof playSound === 'function') playSound('dice');
}

function addLootToCharacter() {
  if (!lastGeneratedLoot || !window.players || window.players.length === 0) {
    if (typeof showToast === 'function') showToast('Brak postaci do przypisania łupu!', 'warn');
    return;
  }
  var sel = document.getElementById('lootTargetChar');
  if (!sel) return;
  var pIdx = parseInt(sel.value, 10);
  var p = window.players[pIdx];
  if (!p) return;

  var coins = lastGeneratedLoot.coins || {};
  var totalGp = (coins.gp || 0) + (coins.pp ? coins.pp * 10 : 0) + (coins.sp ? Math.floor(coins.sp / 10) : 0);
  p.gold = (p.gold || 0) + totalGp;

  var itemNames = (lastGeneratedLoot.items || []).map(function(it) { return it.name; });
  if (itemNames.length > 0) {
    var cur = (p.items || '').trim();
    p.items = cur ? (cur + ', ' + itemNames.join(', ')) : itemNames.join(', ');
  }

  if (typeof savePlayers === 'function') savePlayers();
  if (typeof playSound === 'function') playSound('add');
  var msg = '✓ Dodano do ' + p.name + ': ' + totalGp + ' GP' + (itemNames.length > 0 ? ' i ' + itemNames.length + ' przedm.' : '') + '!';
  if (typeof showToast === 'function') showToast(msg, 'success');
  else alert(msg);
}

function copyGenText(text, successMsg) {
  if (navigator && navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function() {
      if (typeof showToast === 'function') showToast(successMsg || 'Skopiowano do schowka!', 'success');
      else alert(successMsg || 'Skopiowano!');
    }).catch(function() {
      fallbackCopyText(text, successMsg);
    });
  } else {
    fallbackCopyText(text, successMsg);
  }
}

function fallbackCopyText(text, successMsg) {
  var ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    if (typeof showToast === 'function') showToast(successMsg || 'Skopiowano do schowka!', 'success');
    else alert(successMsg || 'Skopiowano!');
  } catch (e) {
    alert('Nie udało się skopiować automatycznie.');
  }
  document.body.removeChild(ta);
}

function initGenerators() {
  var npcBtn = document.getElementById('rollNpcBtn');
  if (npcBtn) npcBtn.addEventListener('click', rollNpc);
  var lootBtn = document.getElementById('rollLootBtn');
  if (lootBtn) lootBtn.addEventListener('click', rollLoot);
}

window.rollNpc = rollNpc;
window.rollLoot = rollLoot;
window.copyGenText = copyGenText;
window.copyLastNpc = copyLastNpc;
window.copyLastLoot = copyLastLoot;
window.addLootToCharacter = addLootToCharacter;
window.initGenerators = initGenerators;

