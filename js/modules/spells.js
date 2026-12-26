// ============================================================
//  SPELLS - Obszary zaklęć z autouzupełnianiem i kształtami własnymi
// ============================================================
var spellCanvas = document.getElementById('spellCanvas');
var pctx = spellCanvas ? spellCanvas.getContext('2d') : null;
var allSpellsData = [];
var currentSpellVisualizerMode = 'preset'; // 'preset' | 'custom'
var selectedSpellObject = null;

// ====== ŁADOWANIE ZAKLĘĆ DLA PODPOWIADAJKI (współdzielone przez SpellData) ======
function loadSpellsForSuggestions() {
  if (allSpellsData.length > 0) return;
  if (typeof SpellData !== 'undefined' && SpellData.load) {
    SpellData.load(function(spells) {
      allSpellsData = spells.slice().sort(function(a, b) {
        return (a.name_pl || '').localeCompare(b.name_pl || '', 'pl');
      });
      var input = document.getElementById('spellSearch');
      if (input && input.value) showSpellSuggestions(input.value);
    });
  }
}

// ====== PRZEŁĄCZNIK TRYBU: Z BAZY ZAKLĘĆ VS WŁASNY KSZTAŁT ======
function setSpellVisualizerMode(mode) {
  currentSpellVisualizerMode = mode;
  var btnPreset = document.getElementById('btnSpellPresetMode');
  var btnCustom = document.getElementById('btnSpellCustomMode');
  var presetPanel = document.getElementById('spellPresetPanel');
  var customPanel = document.getElementById('spellCustomPanel');

  if (btnPreset) btnPreset.classList.toggle('active', mode === 'preset');
  if (btnCustom) btnCustom.classList.toggle('active', mode === 'custom');
  if (presetPanel) presetPanel.style.display = mode === 'preset' ? 'block' : 'none';
  if (customPanel) customPanel.style.display = mode === 'custom' ? 'block' : 'none';

  renderSpellCanvas();
}

function clearSelectedSpell(e) {
  if (e) e.stopPropagation();
  selectedSpellObject = null;
  var input = document.getElementById('spellSearch');
  if (input) input.value = '';
  var notice = document.getElementById('selectedSpellNotice');
  if (notice) {
    notice.style.display = 'none';
    notice.innerHTML = '';
  }
  renderSpellCanvas();
}

// ====== AUTOUZUPEŁNIANIE ======
var suggestionTimeout = null;
function showSpellSuggestions(query) {
  var container = document.getElementById('spellSuggestions');
  if (!container) return;
  if (!query || query.length < 2) {
    container.classList.remove('active');
    container.innerHTML = '';
    return;
  }
  var results = allSpellsData.filter(function(s) {
    return (s.name_pl && s.name_pl.toLowerCase().includes(query.toLowerCase())) ||
           (s.name_en && s.name_en.toLowerCase().includes(query.toLowerCase()));
  }).slice(0, 10);
  if (results.length === 0) {
    container.classList.remove('active');
    container.innerHTML = '';
    return;
  }
  container.classList.add('active');
  container.innerHTML = '';
  results.forEach(function(spell) {
    var div = document.createElement('div');
    div.className = 'spell-suggestion';
    var levelText = spell.level === 0 ? 'Sztuczka' : (spell.level + '. krąg');
    var schoolDisplay = (typeof SCHOOL_PL !== 'undefined' && SCHOOL_PL[spell.school]) || spell.school || '';
    div.innerHTML = '<span>' + (spell.name_pl || '') + ' <span style="color:var(--parchment-dim);font-weight:400;">(' + (spell.name_en || '') + ')</span></span>' +
                    '<span class="suggestion-level">' + levelText + ' · ' + schoolDisplay + '</span>';
    div.onclick = function() {
      var input = document.getElementById('spellSearch');
      if (input) {
        input.value = spell.name_pl;
        setSpellFromData(spell);
        container.classList.remove('active');
        container.innerHTML = '';
        if (typeof playSound === 'function') playSound('add');
      }
    };
    container.appendChild(div);
  });
}

// ====== PARSOWANIE ZASIĘGU I OBSZARU ZAKLĘCIA (ZGODNE Z D&D 5E) ======
function parseSpellMetrics(spell) {
  var rangeRaw = (spell.range || '').toLowerCase();
  var descRaw = ((spell.desc_pl || '') + ' ' + (spell.desc_en || '')).toLowerCase();

  // 1. Zasięg rzucenia (Casting Range)
  var castingRangeFt = 0;
  var rangeMatch = rangeRaw.match(/(\d+)\s*ft/);
  if (rangeMatch) {
    castingRangeFt = parseInt(rangeMatch[1]);
  } else if (rangeRaw.includes('dotyk') || rangeRaw.includes('touch')) {
    castingRangeFt = 5;
  } else if (rangeRaw.includes('osobisty') || rangeRaw.includes('self')) {
    castingRangeFt = 0;
  }

  // 2. Kształt i Rozmiar Obszaru Działania (AoE)
  var shape = 'sphere';
  var aoeSize = 20;

  var coneMatch = (rangeRaw + ' ' + descRaw).match(/(?:stożek|stożka|stożku|cone)\D*?(\d+)\s*ft/i) || (rangeRaw + ' ' + descRaw).match(/(\d+)\s*[- ](?:foot|ft)\s*cone/i);
  var cubeMatch = (rangeRaw + ' ' + descRaw).match(/(?:sześcian|sześcianie|cube)\D*?(\d+)\s*ft/i) || (rangeRaw + ' ' + descRaw).match(/(\d+)\s*[- ](?:foot|ft)\s*cube/i);
  var lineMatch = (rangeRaw + ' ' + descRaw).match(/(?:linia|linii|line)\D*?(\d+)\s*ft/i) || (rangeRaw + ' ' + descRaw).match(/(\d+)\s*[- ](?:foot|ft)\s*line/i);
  var sphereMatch = descRaw.match(/(?:promie(?:ń|n|niu)|radius|sfera|sferze|kula|kuli)\D*?(\d+)\s*ft/i) || descRaw.match(/(\d+)\s*[- ](?:foot|ft)\s*(?:radius|sphere)/i);

  if (coneMatch) {
    shape = 'cone';
    aoeSize = parseInt(coneMatch[1]);
    if (rangeRaw.includes('stożek') || rangeRaw.includes('self') || rangeRaw.includes('osobisty')) castingRangeFt = 0;
  } else if (cubeMatch) {
    shape = 'cube';
    aoeSize = parseInt(cubeMatch[1]);
    if (rangeRaw.includes('sześcian') || rangeRaw.includes('self') || rangeRaw.includes('osobisty')) castingRangeFt = 0;
  } else if (lineMatch) {
    shape = 'line';
    aoeSize = parseInt(lineMatch[1]);
    if (rangeRaw.includes('linia') || rangeRaw.includes('self') || rangeRaw.includes('osobisty')) castingRangeFt = 0;
  } else if (sphereMatch) {
    shape = 'sphere';
    aoeSize = parseInt(sphereMatch[1]);
  } else {
    shape = detectShape(descRaw);
    var generic = descRaw.match(/(\d+)\s*ft/);
    if (generic) {
      aoeSize = parseInt(generic[1]);
    } else if (castingRangeFt > 0 && castingRangeFt <= 30) {
      aoeSize = castingRangeFt;
    }
  }

  return {
    castingRangeFt: castingRangeFt,
    shape: shape,
    aoeSize: aoeSize
  };
}

// ====== AUTOMATYCZNE USTAWIANIE NA PODSTAWIE ZAKLĘCIA ======
function setSpellFromData(spell) {
  selectedSpellObject = spell;
  var metrics = parseSpellMetrics(spell);

  var shapeSelect = document.getElementById('shape');
  if (shapeSelect) {
    shapeSelect.value = metrics.shape;
  }
  var sizeSelect = document.getElementById('spellSize');
  if (sizeSelect) {
    var options = [5, 10, 15, 20, 30, 60, 90, 120];
    var closest = options.reduce(function(prev, curr) {
      return (Math.abs(curr - metrics.aoeSize) < Math.abs(prev - metrics.aoeSize) ? curr : prev);
    });
    sizeSelect.value = closest;
  }
  var originSelect = document.getElementById('cubeOrigin');
  if (originSelect) originSelect.value = 'center';

  // Wyświetl czytelną plakietkę wybranego zaklęcia
  var notice = document.getElementById('selectedSpellNotice');
  if (notice) {
    var schoolDisplay = (typeof SCHOOL_PL !== 'undefined' && SCHOOL_PL[spell.school]) || spell.school || '';
    var lvl = spell.level === 0 ? 'Sztuczka' : (spell.level + '. krąg');
    var shapeName = { sphere: 'Sfera', cone: 'Stożek', line: 'Linia', cube: 'Sześcian' }[metrics.shape] || 'Obszar';
    var rangeText = metrics.castingRangeFt > 0 ? (metrics.castingRangeFt + ' ft (' + Math.round(metrics.castingRangeFt / 5) + ' ⬡)') : (spell.range || 'Osobisty / Dotyk');
    var aoeText = shapeName + ' ' + metrics.aoeSize + ' ft (' + Math.round(metrics.aoeSize / 5) + ' ⬡)';

    notice.innerHTML =
      '<div class="spell-selected-title">' +
        '<span>✨ ' + escapeHtml(spell.name_pl || spell.name_en) +
          (spell.name_en && spell.name_pl ? ' <small style="color:var(--parchment-dim);font-weight:400;">(' + escapeHtml(spell.name_en) + ')</small>' : '') +
        '</span>' +
        '<button type="button" class="btn outline small" style="padding:2px 8px;min-height:22px;font-size:0.65rem;" onclick="clearSelectedSpell(event)">✕ Wyczyść</button>' +
      '</div>' +
      '<div class="spell-selected-sub" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:4px;">' +
        '<span>📜 ' + lvl + ' · ' + schoolDisplay + '</span>' +
        '<span style="color:var(--gold-bright);">🎯 Zasięg: <b>' + escapeHtml(rangeText) + '</b></span>' +
        '<span style="color:#bfa0ff;">💥 Obszar: <b>' + escapeHtml(aoeText) + '</b></span>' +
      '</div>';
    notice.style.display = 'flex';
  }

  setTimeout(function() {
    renderSpellCanvas();
    var originRow = document.getElementById('originRow');
    if (originRow) {
      originRow.style.display = metrics.shape === 'cube' ? 'block' : 'none';
    }
  }, 50);
}

// ====== WYKRYWANIE KSZTAŁTU ======
function detectShape(desc) {
  var shapePatterns = {
    'sphere': ['sfera', 'promień', 'kula', 'aura', 'okrąg', 'krąg', 'obszar', 'otaczający', 'wybuch', 'eksplozja'],
    'cone': ['stożek', 'stożka', 'stożku', 'stożkiem'],
    'line': ['linia', 'linii', 'prosta', 'ściana', 'mur', 'promień', 'wiązka', 'strumień'],
    'cube': ['sześcian', 'kostka', 'kwadrat', 'prostokąt']
  };
  for (var key in shapePatterns) {
    for (var i = 0; i < shapePatterns[key].length; i++) {
      if (desc.includes(shapePatterns[key][i])) return key;
    }
  }
  return 'sphere';
}

// ====== EKSTRAKCJA ZASIĘGU ======
function extractRange(text) {
  var match = text.match(/(\d+)\s*ft/);
  if (match) return parseInt(match[1]);
  var match2 = text.match(/zasi(?:ę|e)g\s*(\d+)\s*ft/);
  if (match2) return parseInt(match2[1]);
  var match3 = text.match(/promie(?:ń|n)\s*(\d+)\s*ft/);
  if (match3) return parseInt(match3[1]);
  if (text.includes('dotyk') || text.includes('osobisty')) return 5;
  return null;
}

// ====== RENDER CANVAS OBSZARÓW ======
function renderSpellCanvas() {
  var container = document.getElementById('spellCanvasContainer');
  if (!container || container.offsetWidth === 0 || !spellCanvas || !pctx) return;
  var dims = getCanvasDimensions('spell');
  if (dims.width === 0 || dims.height === 0) {
    dims.width = container.offsetWidth;
    dims.height = Math.max(280, container.offsetHeight);
    canvasDimensions.spell.width = dims.width;
    canvasDimensions.spell.height = dims.height;
  }
  var state = canvasState.spell;
  clampPan('spell');
  var dpr = dims.dpr;
  var canvasW = dims.width;
  var canvasH = dims.height;
  var displayW = Math.round(canvasW);
  var displayH = Math.round(canvasH);

  if (spellCanvas.style.width !== displayW + 'px' || spellCanvas.style.height !== displayH + 'px') {
    spellCanvas.style.width = displayW + 'px';
    spellCanvas.style.height = displayH + 'px';
  }
  spellCanvas.width = Math.round(canvasW * dpr);
  spellCanvas.height = Math.round(canvasH * dpr);

  pctx.setTransform(1, 0, 0, 1, 0, 0);
  pctx.scale(dpr, dpr);
  var w = canvasW, h = canvasH;
  pctx.clearRect(0, 0, w, h);
  
  var shape = document.getElementById('shape') ? document.getElementById('shape').value : 'sphere';
  var spellSizeFt = Number(document.getElementById('spellSize') ? document.getElementById('spellSize').value : 20);
  var radiusHexes = Math.max(1, Math.round(spellSizeFt / 5));
  var dirIndex = Number(document.getElementById('direction') ? document.getElementById('direction').value : 0);
  var cubeOrigin = document.getElementById('cubeOrigin') ? document.getElementById('cubeOrigin').value : 'center';

  // Dane zasięgu i obszaru dla aktywnego zaklęcia z bazy
  var metrics = (currentSpellVisualizerMode === 'preset' && selectedSpellObject)
    ? parseSpellMetrics(selectedSpellObject)
    : { castingRangeFt: 0, shape: shape, aoeSize: spellSizeFt };

  var castingRangeFt = metrics.castingRangeFt;
  var castingRangeHexes = Math.round(castingRangeFt / 5);

  // Dynamiczne dopasowanie promienia i rozmiaru heksów w zależności od wielkości czaru
  // Małe zaklęcia (5-10 ft) są duże i czytelne, wielkie (60-120 ft) automatycznie skalują się do kadru
  var maxL = Math.min(w, h) / 2 - 28;
  var targetHexW = Math.min(54, Math.max(13, (maxL * 0.76) / Math.max(1.6, radiusHexes)));
  var HexW = targetHexW * state.zoom;
  var R = HexW / 1.73205;
  var L = radiusHexes * HexW;
  // Zaklęcie jest ZAWSZE wycentrowane
  var O = { x: w / 2 + state.panX, y: h / 2 + state.panY };
  
  var showDir = shape === 'cone' || shape === 'line' || shape === 'cube';
  var dirRow = document.getElementById('directionRow');
  if (dirRow) dirRow.style.opacity = showDir ? '1' : '0.35';
  var originRow = document.getElementById('originRow');
  if (originRow) originRow.style.display = shape === 'cube' ? 'block' : 'none';
  
  var angleDeg = dirIndex * 30 - 90;
  var rad = (angleDeg * Math.PI) / 180;
  var F = { x: Math.cos(rad), y: Math.sin(rad) };
  var R_vec = { x: Math.cos(rad + Math.PI / 2), y: Math.sin(rad + Math.PI / 2) };

  var path = new Path2D();
  
  if (shape === 'sphere') {
    path.arc(O.x, O.y, L, 0, Math.PI * 2);
  } else if (shape === 'cone') {
    // Stożek D&D 5e: kąt 60° (DMG s. 251: szerokość na końcu równa długości stożka)
    var coneHalfAngle = Math.PI / 6; // 30° w każdą stronę = 60°
    var P1 = { x: O.x + L * Math.cos(rad - coneHalfAngle), y: O.y + L * Math.sin(rad - coneHalfAngle) };
    path.moveTo(O.x, O.y);
    path.lineTo(P1.x, P1.y);
    // Łuk okręgu o promieniu L na końcu stożka (dokładna geometria stożka 5e)
    path.arc(O.x, O.y, L, rad - coneHalfAngle, rad + coneHalfAngle, false);
    path.lineTo(O.x, O.y);
    path.closePath();
  } else if (shape === 'line') {
    var halfW = Math.max(HexW * 0.45, 6);
    var P1 = { x: O.x - R_vec.x * halfW, y: O.y - R_vec.y * halfW };
    var P2 = { x: O.x + R_vec.x * halfW, y: O.y + R_vec.y * halfW };
    var P3 = { x: P2.x + F.x * L, y: P2.y + F.y * L };
    var P4 = { x: P1.x + F.x * L, y: P1.y + F.y * L };
    path.moveTo(P1.x, P1.y);
    path.lineTo(P2.x, P2.y);
    path.lineTo(P3.x, P3.y);
    path.lineTo(P4.x, P4.y);
    path.closePath();
  } else if (shape === 'cube') {
    var cubeSize = L;
    var startO = { x: O.x, y: O.y };
    if (cubeOrigin === 'center') {
      startO = { x: O.x - (F.x * cubeSize / 2) - (R_vec.x * cubeSize / 2), y: O.y - (F.y * cubeSize / 2) - (R_vec.y * cubeSize / 2) };
    } else if (cubeOrigin === 'edge') {
      startO = { x: O.x - (R_vec.x * cubeSize / 2), y: O.y - (R_vec.y * cubeSize / 2) };
    } else if (cubeOrigin === 'corner_l') {
      startO = { x: O.x, y: O.y };
    } else if (cubeOrigin === 'corner_r') {
      startO = { x: O.x - (R_vec.x * cubeSize), y: O.y - (R_vec.y * cubeSize) };
    }
    var P2 = { x: startO.x + R_vec.x * cubeSize, y: startO.y + R_vec.y * cubeSize };
    var P3 = { x: startO.x + R_vec.x * cubeSize + F.x * cubeSize, y: startO.y + R_vec.y * cubeSize + F.y * cubeSize };
    var P4 = { x: startO.x + F.x * cubeSize, y: startO.y + F.y * cubeSize };
    path.moveTo(startO.x, startO.y);
    path.lineTo(P2.x, P2.y);
    path.lineTo(P3.x, P3.y);
    path.lineTo(P4.x, P4.y);
    path.closePath();
  }
  
  var count = 0;
  var hexR = R;

  // Obliczanie zasięgu pętli na podstawie canvasu i rozmiaru zaklęcia
  var spanX = Math.ceil((w / 2 + Math.abs(state.panX) + 60) / HexW) + 2;
  var spanY = Math.ceil((h / 2 + Math.abs(state.panY) + 60) / (R * 1.5)) + 2;
  var maxSpan = Math.max(radiusHexes + 4, Math.max(spanX, spanY));

  // Czysta, analityczna kalkulacja pokrycia heksów (zgodna z DMG 5e s. 251)
  for (var q = -maxSpan; q <= maxSpan; q++) {
    for (var rr = -maxSpan; rr <= maxSpan; rr++) {
      var cx = O.x + HexW * (q + rr * 0.5);
      var cy = O.y + 1.5 * R * rr;
      if (cx < -hexR * 2 || cx > w + hexR * 2 || cy < -hexR * 2 || cy > h + hexR * 2) continue;
      
      var active = false;
      var dx = cx - O.x;
      var dy = cy - O.y;

      if (shape === 'sphere') {
        var dist = Math.hypot(dx, dy);
        active = (dist <= L + hexR * 0.25);
      } else if (shape === 'cone') {
        if (q === 0 && rr === 0) {
          active = true;
        } else {
          var dist = Math.hypot(dx, dy);
          if (dist <= L + hexR * 0.15) {
            var ang = Math.atan2(dy, dx);
            var diff = Math.atan2(Math.sin(ang - rad), Math.cos(ang - rad));
            if (Math.abs(diff) <= coneHalfAngle + 0.02) active = true;
          }
        }
      } else if (shape === 'line') {
        var projF = dx * F.x + dy * F.y;
        var perp = Math.abs(dx * (-F.y) + dy * F.x);
        if (projF >= -hexR * 0.4 && projF <= L + hexR * 0.4 && perp <= (HexW * 0.52)) {
          active = true;
        }
      } else if (shape === 'cube') {
        var relX = cx - startO.x;
        var relY = cy - startO.y;
        var u = relX * F.x + relY * F.y;
        var v = relX * R_vec.x + relY * R_vec.y;
        if (u >= -hexR * 0.35 && u <= cubeSize + hexR * 0.35 && v >= -hexR * 0.35 && v <= cubeSize + hexR * 0.35) {
          active = true;
        }
      }

      if (active) {
        count++;
        // Obszar działania: BEZ wypełnienia tła heksów, jedynie subtelny kontur
        drawHexOnCtx(pctx, cx, cy, hexR - 1, 'rgba(168,124,255,0.02)', 'rgba(196,168,255,0.22)');
      } else {
        // Czyste tło siatki
        drawHexOnCtx(pctx, cx, cy, hexR - 1, 'transparent', '#2a1f4a22');
      }
    }
  }

  // 1. ZASIĘG RZUCENIA: tylko obwódka po okręgu/granicy zasięgu (bez malowania heksów)
  if (castingRangeFt > 0) {
    var rangeHexes = Math.round(castingRangeFt / 5);
    var rangeRadius = rangeHexes * HexW;
    pctx.save();
    pctx.lineWidth = 1.6;
    pctx.strokeStyle = 'rgba(201,162,75,0.7)';
    pctx.setLineDash([7, 5]);
    pctx.beginPath();
    pctx.arc(O.x, O.y, rangeRadius, 0, Math.PI * 2);
    pctx.stroke();
    pctx.restore();

    // Dyskretna etykieta zasięgu
    pctx.save();
    pctx.font = '600 11px var(--font-cinzel), serif';
    pctx.fillStyle = 'rgba(233,205,133,0.88)';
    pctx.textAlign = 'center';
    var labelY = Math.max(16, O.y - rangeRadius - 7);
    pctx.fillText('🎯 Zasięg rzucenia: ' + castingRangeFt + ' ft (' + rangeHexes + ' ⬡)', O.x, labelY);
    pctx.restore();
  }

  // 2. OBSZAR DZIAŁANIA: wyłącznie animowana ramka wokół szablonu (bez wypełnienia)
  pctx.save();
  var dashOffset = -(Date.now() / 32) % 28;
  pctx.lineWidth = 2.8;
  pctx.strokeStyle = '#c4a8ff';
  pctx.shadowColor = 'rgba(168,124,255,0.85)';
  pctx.shadowBlur = 10;
  pctx.setLineDash([8, 5]);
  pctx.lineDashOffset = dashOffset;
  pctx.stroke(path);
  pctx.restore();

  // Subtelny punkt skupienia magii w środku
  pctx.beginPath();
  pctx.arc(O.x, O.y, Math.max(3, hexR * 0.28), 0, Math.PI * 2);
  pctx.fillStyle = '#ffde82';
  pctx.fill();
  pctx.strokeStyle = '#9a6aff';
  pctx.lineWidth = 1.5;
  pctx.stroke();
  
  // Metryka w górnej belce
  var hexCountEl = document.getElementById('spellHexCount');
  if (hexCountEl) {
    var metric = { sphere: 'Sfera', cone: 'Stożek', line: 'Linia', cube: 'Sześcian' }[shape] || 'Obszar';
    if (currentSpellVisualizerMode === 'preset' && selectedSpellObject) {
      var rTxt = castingRangeFt > 0 ? (' · Zasięg: ' + castingRangeFt + ' ft') : ' · Zasięg: Osobisty';
      hexCountEl.textContent = '🔮 ' + (selectedSpellObject.name_pl || selectedSpellObject.name_en) + rTxt + ' · ' + metric + ' ' + Math.round(radiusHexes * 5) + ' ft (' + count + ' heksów)';
    } else {
      hexCountEl.textContent = metric + ' · ' + count + ' heksów · ' + Math.round(radiusHexes * 5) + ' ft (' + radiusHexes + ' ⬡)';
    }
  }
}

function quickSelectSpell(name) {
  var spell = allSpellsData.find(function(s) {
    return (s.name_pl && s.name_pl.toLowerCase() === name.toLowerCase()) ||
           (s.name_en && s.name_en.toLowerCase() === name.toLowerCase());
  });
  if (spell) {
    var input = document.getElementById('spellSearch');
    if (input) input.value = spell.name_pl;
    setSpellFromData(spell);
  }
}


// ====== EVENTY ======
['shape', 'spellSize', 'direction', 'cubeOrigin'].forEach(function(id) {
  var el = document.getElementById(id);
  if (el) el.addEventListener('change', renderSpellCanvas);
});

var searchInput = document.getElementById('spellSearch');
if (searchInput) {
  searchInput.addEventListener('input', function() {
    clearTimeout(suggestionTimeout);
    var query = this.value.trim();
    suggestionTimeout = setTimeout(function() { showSpellSuggestions(query); }, 200);
  });
  searchInput.addEventListener('blur', function() {
    setTimeout(function() {
      var container = document.getElementById('spellSuggestions');
      if (container) { container.classList.remove('active'); container.innerHTML = ''; }
    }, 300);
  });
  searchInput.addEventListener('focus', function() {
    var query = this.value.trim();
    if (query.length >= 2) showSpellSuggestions(query);
  });
}
loadSpellsForSuggestions();

// ====== ANIMACJA MARSZU OBWÓDKI CZARU ======
var spellAnimId = null;
function startSpellBorderAnimation() {
  if (spellAnimId) return;
  function step() {
    var canvas = document.getElementById('spellCanvas');
    if (canvas && canvas.offsetParent !== null) {
      renderSpellCanvas();
    }
    spellAnimId = requestAnimationFrame(step);
  }
  spellAnimId = requestAnimationFrame(step);
}
startSpellBorderAnimation();

// ====== EKSPORT ======
window.renderSpellCanvas = renderSpellCanvas;
window.allSpellsData = allSpellsData;
window.loadSpellsForSuggestions = loadSpellsForSuggestions;
window.setSpellFromData = setSpellFromData;
window.detectShape = detectShape;
window.extractRange = extractRange;
window.setSpellVisualizerMode = setSpellVisualizerMode;
window.clearSelectedSpell = clearSelectedSpell;
window.quickSelectSpell = quickSelectSpell;