// ============================================================
//  SIZE
// ============================================================

var activeSize = 'sm';
var sizeCanvas = document.getElementById('sizeCanvas');
var sctx = sizeCanvas ? sizeCanvas.getContext('2d') : null;

function renderSizeCanvas() {
  var container = document.getElementById('sizeCanvasContainer');
  if (!container || container.offsetWidth === 0 || !sizeCanvas || !sctx) return;

  var dims = getCanvasDimensions('size');
  if (dims.width === 0 || dims.height === 0) {
    dims.width = container.offsetWidth;
    dims.height = Math.max(280, container.offsetHeight);
    canvasDimensions.size.width = dims.width;
    canvasDimensions.size.height = dims.height;
  }

  var state = canvasState.size;
  clampPan('size');

  var dpr = dims.dpr;
  var canvasW = dims.width;
  var canvasH = dims.height;

  // Ustawiamy canvas na stałe wymiary - NIE ZMIENIAMY STYLE.width/height przy każdym renderowaniu
  var displayW = Math.round(canvasW);
  var displayH = Math.round(canvasH);
  
  if (sizeCanvas.style.width !== displayW + 'px' || sizeCanvas.style.height !== displayH + 'px') {
    sizeCanvas.style.width = displayW + 'px';
    sizeCanvas.style.height = displayH + 'px';
  }
  
  // Wymiary canvas (bitmap) z uwzględnieniem DPR
  sizeCanvas.width = Math.round(canvasW * dpr);
  sizeCanvas.height = Math.round(canvasH * dpr);

  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.scale(dpr, dpr);

  var w = canvasW, h = canvasH;
  sctx.clearRect(0, 0, w, h);

  var s = SIZE_DATA[activeSize];
  var baseR = isMobile() ? 18 : 22;
  // Promień heksa mnożony przez zoom – przybliżanie faktycznie powiększa siatkę!
  var r = Math.max(6, baseR * state.zoom);
  var cells = s.hexes;
  var centerX = w / 2 + state.panX;
  var centerY = h / 2 + state.panY;

  // Tło heksowe dynamicznie dopasowane do pola widzenia
  var hexW = r * 1.73205;
  var spanX = Math.ceil((w / 2 + Math.abs(state.panX) + 80) / hexW) + 2;
  var spanY = Math.ceil((h / 2 + Math.abs(state.panY) + 80) / (r * 1.5)) + 2;

  for (var q = -spanX; q <= spanX; q++) {
    for (var rr = -spanY; rr <= spanY; rr++) {
      var cx = centerX + hexW * (q + rr * 0.5);
      var cy = centerY + r * 1.5 * rr;
      if (cx < -r || cx > w + r || cy < -r || cy > h + r) continue;
      drawHexOnCtx(sctx, cx, cy, r - 1, '#14093000', '#2a1f4a33');
    }
  }

  // Główne heksy stworzenia
  cells.forEach(function(cell) {
    var q = cell[0], rr = cell[1];
    var cx = centerX + hexW * (q + rr * 0.5);
    var cy = centerY + r * 1.5 * rr;
    drawHexOnCtx(sctx, cx, cy, r - 1, s.color + '55', s.color + 'aa');
  });

  // Środek
  sctx.beginPath();
  sctx.arc(centerX, centerY, Math.max(3, 4 * Math.min(2, state.zoom)), 0, Math.PI * 2);
  sctx.fillStyle = '#ff4444';
  sctx.fill();
  sctx.strokeStyle = '#fff8';
  sctx.lineWidth = 1.5;
  sctx.stroke();
}

// Inicjalizacja przycisków
document.querySelectorAll('.size-btn').forEach(function(btn) {
  btn.onclick = function() {
    document.querySelectorAll('.size-btn').forEach(function(x) { x.classList.remove('active'); });
    btn.classList.add('active');
    activeSize = btn.dataset.size;
    var s = SIZE_DATA[activeSize];
    var info = document.getElementById('sizeInfo');
    if (info) info.textContent = s.hexCount + ' · ' + s.name;
    renderSizeCanvas();
  };
});

// Inicjalne info
var sizeInfo = document.getElementById('sizeInfo');
if (sizeInfo) sizeInfo.textContent = '1×1 · Mały (Small)';

// Eksport
window.renderSizeCanvas = renderSizeCanvas;