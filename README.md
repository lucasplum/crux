# ⬡ CRUX Toolkit

Asystent Mistrza Podziemi do D&D 5e w czystym HTML/CSS/JavaScript — bez frameworków, bez buildowania. Otwierasz `index.html` przez serwer HTTP i grasz.

## Funkcje

| Zakładka | Co robi |
|---|---|
| 🧮 **Kalkulatory** | przelicznik stopy/metry/heksy, odległości, rozmiary stworzeń na siatce heksowej + **generatory NPC i skarbów** |
| 🎨 **Obszary** | wizualizacja obszarów zaklęć (kula, stożek, linia, sześcian) na heksach z autouzupełnianiem nazw (PL/EN) |
| 👥 **Postacie** | biblioteka drużyny: karty postaci, atrybuty, bieguności, ekwipunek, awatary, stany + wyczerpanie, krótki/długi odpoczynek, dwukierunkowa synchronizacja HP i stanów z potyczką |
| ⚔️ **Potyczka** | tracker inicjatywy: tury, rundy, HP/tymczasowe HP, **Kalkulator trudności starcia DMG 5e** (XP/CR z dynamiczną odznaką Łatwe/Średnie/Trudne/Śmiertelne), 21 stanów z efektami (w tym **koncentracja z auto-rzutem CON uwzględniającym statystyki potwora/postaci**), ataki z prawdziwymi premiami i kośćmi, krytyki, log bitwy, widok MG/gracz, **🎬 Ekran tury** (pełnoekranowy widok aktywnej postaci z banerem wyników akcji), efekty czasowe odliczane co turę, rzuty kośćmi |
| 🗺️ **Mapa** | heksowa mapa taktyczna 30×20: **Mini-pasek inicjatywy** (kolejka tur, HP, szybka zmiana tury i ekran tury bez opuszczania mapy), żetony uczestników (ruch z powiadomieniami toast, ściany, trudny teren), aury, elewacja, LoS/mgła, strefy zaklęć, linijka, pingi (Spacja+klik), edytor żetonów z pełnymi statusami, zapis/odczyt sceny |
| 🐉 **Potwory** | **pełny bestiariusz SRD 5.1 (334 potwory)** pobierany jednym zapytaniem z D&D 5e API i trzymany na urządzeniu; polskie nazwy, statystyki, ataki i standardowe zdolności (szukanie po polsku i angielsku, filtry CR/typ/źródło, sortowanie po CR); nietypowe opisy zostają po angielsku, a **Groq API** może je dotłumaczyć |
| ✨ **Księga Zaklęć** | grimuar 375 zaklęć, w tym komplet 319 z SRD 5.1 (filtry: krąg, szkoła, klasa; PL+EN), **rzucanie zaklęć bezpośrednio w walce** (z automatycznym zużyciem slotu czaru u aktywnej postaci) + **przycisk natychmiastowego podglądu obszaru w kalkulatorze** |
| 📖 **Zasady** | kompendium reguł i mechanik D&D 5e z wyszukiwarką |
| ↶ **Cofanie** | przycisk „Cofnij” i Ctrl+Z w Potyczce: do 30 ostatnich zmian (PW, stany, tury, ruch żetonów, usunięcia, reset), razem z kartą postaci |
| 📜 **Starcia** | grupy przeciwników przygotowane przed sesją: trudność dla drużyny na żywo i wystawienie jednym kliknięciem |
| 📺 **Ekran graczy** | osobne okno na telewizor lub drugi monitor (`gracze.html`): mapa, kolejność tur i stany, bez PW i KP wrogów; wroga można ukryć przyciskiem 👁. Działa w tej samej przeglądarce co okno MG |
| 📴 **Offline** | instalacja na telefonie i komputerze oraz praca bez internetu po pierwszym otwarciu |
| 🔊 **Audio i UX** | **Globalny przełącznik wyciszenia dźwięków** (`#soundToggleBtn` z `localStorage`), **fantasy Toast notifications** (nieblokujące, stylizowane powiadomienia zamiast popupów `alert()`), obsługa gestów dotykowych (dwupalcowy pinch-zoom na mapie) |

## Uruchomienie

Aplikacja używa `fetch()` do lokalnych plików JSON, więc **nie działa z `file://`** — trzeba ją serwować przez HTTP:

```bash
# w katalogu projektu:
python3 -m http.server 8000
# potem: http://localhost:8000
```

Na GitHub Pages działa od ręki (ścieżki są relatywne, więc zarówno strona użytkownika `lucasplum.github.io`, jak i podkatalog projektu są OK).

### Klucz Groq (tłumaczenia)

```bash
cp config.local.example.js config.local.js
# wpisz klucz z https://console.groq.com/keys do GROQ_KEY
```

`config.local.js` jest w `.gitignore` — klucz nie trafi do repo. Na urządzeniach mobilnych użyj wersji z kluczem wgranym lokalnie albo zostaw bez tłumaczenia.

### Testowanie po wdrożeniu

`sw.js` pobiera pliki najpierw z sieci, więc nowa wersja pojawia się po zwykłym odświeżeniu. **Nowy plik aplikacji dopisz do listy `FILES` w `sw.js`** (pilnuje tego test).

### Instalacja na telefonie

Android i komputer: przycisk „⬇ Zainstaluj” pod nagłówkiem albo menu przeglądarki. iPhone: Safari → Udostępnij → Do ekranu początkowego.

## Źródła danych

| Źródło | Co | Gdzie |
|---|---|---|
| **D&D 5e API** (dnd5eapi.co) | 334 potwory z SRD 5.1: jedno zapytanie GraphQL, kopia w IndexedDB odświeżana co 30 dni; grafika potwora schodzi dopiero przy jego otwarciu (ok. 700 KB, limit API: 100 pobrań w krótkim oknie) | `https://www.dnd5eapi.co/graphql/2014` |
| **Groq API** | dotłumaczanie opisów, które zostały po angielsku. **Klucz w pliku `config.local.js`** (skopiuj z `config.local.example.js`; plik jest w `.gitignore`) albo przycisk „🔑 Tłumaczenie”. Bez klucza wszystko inne działa | `https://api.groq.com/openai/v1/chat/completions` |
| **Google Fonts** | Cinzel, EB Garamond, JetBrains Mono (ładowane w `<head>`) | fonts.googleapis.com |
| **Lokalne JSON** | zaklęcia (375, PL/EN; polskie skróty zasad, a przy źródle „SRD 5.1” także pełny tekst angielski z D&D 5e API; własne mają źródło „Własne”), potwory startowe (CR 6–8, PL), domyślna drużyna | `data/` |

Zaklęcia i potwory startowe to dane własne/wolne tłumaczenia; importy z API to treści SRD 5.1 (CC-BY-4.0, Wizards of the Coast).

## Rozbudowa bestiariusza

Lokalne potwory leżą w `data/monsters/`. Aby dodać nowe:

1. Utwórz plik, np. `data/monsters/cr-9.json` — tablica obiektów:

```json
[
  {
    "name": "Ognisty Olbrzym", "nameEn": "Fire Giant", "cr": 9, "type": "Olbrzym",
    "hp": 162, "ac": 18, "speed": "30 ft",
    "stats": { "str": 25, "dex": 11, "con": 22, "int": 10, "wis": 12, "cha": 13 },
    "saves": { "dex": 3, "con": 9 },
    "resistances": [], "immunities": [],
    "languages": ["Olvian"],
    "actions": [
      { "name": "Pałasz", "desc": "Atak bronią: +11 do trafienia, zasięg 5 ft, 2k6+7 obrażeń ciętych." }
    ],
    "desc": "Krótki opis."
  }
]
```

2. Dopisz nazwę pliku do `data/monsters/index.json` (`"files": [..., "cr-9"]`).

Parser akcji sam wyciągnie premię do trafienia (`+11 do trafienia`) i kości obrażeń (`2k6+7`) — pojawią się w modalu akcji podczas walki. Grafika: pole `"image": "https://..."` albo `"nameEn"` — po angielskiej nazwie aplikacja sama znajdzie obrazek w D&D 5e API.

## Zapisy stanu

Stan żyje w `localStorage` przeglądarki (per urządzenie):

| Klucz | Zawartość |
|---|---|
| `crux_players_data` | biblioteka postaci |
| `crux_battle_state` | uczestnicy, tura, runda, log |
| `battlemap_scene` | scena mapy zapisana przyciskiem (tereny, rysunki, pozycje żetonów) |
| `battlemap_live` | bieżący teren i rysunki mapy (zapis automatyczny) |
| `crux_custom_monsters` | własne potwory i tłumaczenia z Groq |
| `crux_encounters` | przygotowane starcia |
| `crux_monster_images` | mapa nazwa→URL zdjęcia (wyniki auto-dobrania grafik) |
| `crux_sound_muted` | stan wyciszenia efektów dźwiękowych WebAudio |
| IndexedDB `crux_images` | bestiariusz SRD i pobrane grafiki potworów |
| `crux_toolkit_data` | snapshot całości + timery efektów (auto-save co 30 s) |

**📤 Eksport / 📥 Import** (zakładka Postacie) zapisuje/odczytuje pełną sesję do pliku JSON — wersja formatu `2`, starsze zapisy są migrowane automatycznie.

## Wersja

Nagłówek aplikacji pokazuje wersję („ASYSTENT DLA BIEDNEJ DRUŻYNY V41"). Przy każdej widocznej zmianie podbijamy numer.

## Skróty mapy

`T/1` żeton · `W/2` ściana · `D/3` trudny teren · `S/4` strefa zaklęcia · `R/5` linijka · `E/6` guma · `+/-` zoom · strzałki przesuwanie · **Spacja+klik** ping (w Trackerze Spacja kończy turę) · `Esc` odznacz · dwuklik na żetonie edycja · **Ctrl/⌘ + scroll** zoom (scroll bez Ctrl przewija stronę; pinch na trackpadzie działa) (grafika URL, rozmiar, aura, elewacja, HP, statusy).

## Struktura projektu

```
index.html            – całe UI (7 zakładek + modale)
css/main.css          – importuje moduły 01–15 (zmienna→baza→komponenty→responsive)
js/config/data.js     – stałe, escapeHtml, SIZE_DATA
js/core/              – navigation (hash-routing), audio (WebAudio + mute toggle), dice (notacja), dice-3d (animacja kości), timers, popups (rejestr stanów + fantasy toasts), storage (snapshot v2)
js/modules/           – spell-data (wspólny loader), spells, grimoire, players, combat (inicjatywa, kalkulator starcia DMG 5e, ekran tury), battlemap (heksy, mini-pasek inicjatywy), monsters (bestiariusz), srd-pl (tłumacz danych SRD), undo, encounters, player-view, converter, distance, size, info
js/ui/                – canvas (pan/zoom), render, a11y (etykiety, listy z klawiatury), player-screen (ekran graczy)
gracze.html           – ekran dla graczy
sw.js, manifest.webmanifest, icons/ – praca offline i instalacja
data/                 – spells/level-0..9.json, monsters/, players/
tests/                – testy zasad walki, kości i danych (Node 20+, bez instalacji)
```

## Deweloperskie

- Brak zależności i build-stepu; ES5-compatible vanilla JS (globalne moduły w kolejności z `index.html`).
- Kontrola składni: `for f in js/*.js js/*/*.js; do node --check "$f"; done` — chroni przed martwym modułem.
- Testy: `node --test` w folderze projektu.
- Bezpieczeństwo: wszystkie dane użytkownika wstrzymywane do HTML przez `escapeHtml()`.

