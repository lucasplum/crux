// ============================================================
//  DICE 3D - prawdziwe bryły k4-k20 rysowane na canvasie
//  Każda kość ląduje ścianką z wylosowanym wynikiem do widza.
// ============================================================
var DICE3D = (function() {
  var MAX_SHOWN = 20;      // tyle kości rysujemy, resztę dopisujemy jako "+N"
  var ROLL_MS = 1050;
  var HOLD_MS = 1250;
  var FADE_MS = 240;

  // ---------- wektory ----------
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function norm(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function mean(points) {
    var s = [0, 0, 0];
    points.forEach(function(p) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; });
    return [s[0] / points.length, s[1] / points.length, s[2] / points.length];
  }
  // Macierz = tablica trzech wierszy
  function apply(m, v) { return [dot(m[0], v), dot(m[1], v), dot(m[2], v)]; }
  function mul(a, b) {
    return a.map(function(row) {
      return [0, 1, 2].map(function(c) { return row[0] * b[0][c] + row[1] * b[1][c] + row[2] * b[2][c]; });
    });
  }
  function rotation(axis, angle) {
    var a = norm(axis), c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
    var x = a[0], y = a[1], z = a[2];
    return [
      [t * x * x + c, t * x * y - s * z, t * x * z + s * y],
      [t * x * y + s * z, t * y * y + c, t * y * z - s * x],
      [t * x * z - s * y, t * y * z + s * x, t * z * z + c]
    ];
  }

  // ---------- bryły ----------
  function vertices(sides) {
    var out = [], P = (1 + Math.sqrt(5)) / 2, S = [-1, 1];
    if (sides === 4) return [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
    if (sides === 8) return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    if (sides === 10) {
      // Trapezoedr: przy tej wysokości pierścienia ścianki są dokładnie płaskie
      var h = (1 - Math.cos(Math.PI / 5)) / (1 + Math.cos(Math.PI / 5));
      for (var i = 0; i < 10; i++) {
        out.push([Math.cos(i * Math.PI / 5), Math.sin(i * Math.PI / 5), i % 2 ? h : -h]);
      }
      return out.concat([[0, 0, 1], [0, 0, -1]]);
    }
    S.forEach(function(a) {
      S.forEach(function(b) {
        if (sides === 20) out.push([0, a, b * P], [a, b * P, 0], [b * P, 0, a]);
        if (sides === 12) out.push([0, a / P, b * P], [a / P, b * P, 0], [b * P, 0, a / P]);
        if (sides === 6 || sides === 12) S.forEach(function(c) { out.push([a, b, c]); });
      });
    });
    return out;
  }

  function buildSolid(sides) {
    var pts = vertices(sides);
    var radius = Math.max.apply(null, pts.map(function(p) { return Math.sqrt(dot(p, p)); }));
    pts = pts.map(function(p) { return [p[0] / radius, p[1] / radius, p[2] / radius]; });

    var faces = [], seen = {};
    for (var i = 0; i < pts.length; i++) {
      for (var j = i + 1; j < pts.length; j++) {
        for (var k = j + 1; k < pts.length; k++) {
          var n = norm(cross(sub(pts[j], pts[i]), sub(pts[k], pts[i])));
          var d = dot(n, pts[i]);
          if (d < 0) { n = [-n[0], -n[1], -n[2]]; d = -d; }
          if (pts.some(function(p) { return dot(n, p) > d + 1e-6; })) continue;
          var ids = [];
          pts.forEach(function(p, idx) { if (Math.abs(dot(n, p) - d) < 1e-6) ids.push(idx); });
          var key = ids.join(',');
          if (seen[key]) continue;
          seen[key] = true;
          faces.push(buildFace(ids.map(function(id) { return pts[id]; }), n, sides));
        }
      }
    }
    return faces;
  }

  function buildFace(points, n, sides) {
    var c = mean(points);
    var a = norm(sub(points[0], c)), b = cross(n, a);
    points = points.slice().sort(function(p, q) {
      return Math.atan2(dot(sub(p, c), b), dot(sub(p, c), a)) - Math.atan2(dot(sub(q, c), b), dot(sub(q, c), a));
    });
    // "Góra" cyfry: krawędź w k6, biegun w k10, wierzchołek w pozostałych
    var top = points[0];
    if (sides === 6) top = mean([points[0], points[1]]);
    if (sides === 10) top = points.filter(function(p) { return Math.abs(p[2]) > 0.9; })[0];
    var up = norm(sub(top, c));
    var inradius = Math.min.apply(null, points.map(function(p, i) {
      return dot(sub(mean([p, points[(i + 1) % points.length]]), c), norm(sub(mean([p, points[(i + 1) % points.length]]), c)));
    }));
    return { points: points, n: n, c: c, up: up, right: cross(up, n), inradius: inradius };
  }

  var solids = {};
  function solid(sides) { return solids[sides] || (solids[sides] = buildSolid(sides)); }
  function shapeFor(sides) {
    if ([4, 6, 8, 10, 12, 20].indexOf(sides) > -1) return sides;
    return sides < 6 ? 6 : 20;
  }

  // ---------- kości do pokazania ----------
  function shuffled(list) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), x = list[i];
      list[i] = list[j]; list[j] = x;
    }
    return list;
  }

  function makeDie(shape, value, pool, dropped) {
    var labels = shuffled(pool.filter(function(x) { return x !== value; }));
    labels.unshift(value);
    return { shape: shape, labels: labels, dropped: dropped };
  }

  // k100 to dwie k10: dziesiątki i jedności ("00" i "0" to 100)
  function diceFor(rolls, sides, dropped) {
    var dice = [];
    rolls.forEach(function(roll, i) {
      var out = (dropped || []).indexOf(i) > -1;
      if (sides === 100) {
        var tens = [], ones = [];
        for (var t = 0; t < 10; t++) { tens.push(t + '0'); ones.push(String(t)); }
        dice.push(makeDie(10, Math.floor(roll % 100 / 10) + '0', tens, out));
        dice.push(makeDie(10, String(roll % 10), ones, out));
        return;
      }
      var shape = shapeFor(sides), pool = [];
      for (var f = 1; f <= shape; f++) {
        pool.push(String(shape === sides ? f : Math.floor(Math.random() * sides) + 1));
      }
      dice.push(makeDie(shape, String(roll), pool, out));
    });
    return dice;
  }

  // Największy promień, przy którym n kości mieści się w polu w x h
  function layout(n, w, h) {
    var best = { r: 0, cols: 1 };
    for (var cols = 1; cols <= n; cols++) {
      var r = Math.min(w / cols, h / Math.ceil(n / cols)) / 2.3;
      if (r > best.r) best = { r: r, cols: cols };
    }
    best.r = Math.min(best.r, 112);
    best.rows = Math.ceil(n / best.cols);
    return best;
  }

  // ---------- rysowanie ----------
  var LIGHT = norm([-0.55, 0.75, 0.7]);
  var CAMERA = 5.5;
  var SKINS = {
    blood: { dark: [38, 5, 4], mid: [150, 30, 19], light: [240, 104, 70], edge: '233,205,133', ink: '#f8e3a6' },
    gold: { dark: [84, 52, 10], mid: [205, 152, 48], light: [255, 236, 168], edge: '255,246,208', ink: '#3a1206' },
    ash: { dark: [8, 7, 7], mid: [46, 40, 37], light: [112, 98, 88], edge: '232,80,58', ink: '#ff7a62' }
  };

  function tone(skin, x) {
    var a = x < 0.5 ? skin.dark : skin.mid, b = x < 0.5 ? skin.mid : skin.light;
    var k = x < 0.5 ? x * 2 : x * 2 - 1;
    return 'rgb(' + a.map(function(v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')';
  }

  function drawDie(ctx, die, m, x, y, r, settled) {
    var skin = SKINS[settled ? die.skin : 'blood'];
    function project(p) {
      var k = r * CAMERA / (CAMERA - p[2]);
      return [x + p[0] * k, y - p[1] * k];
    }
    solid(die.shape).forEach(function(face, i) {
      var n = apply(m, face.n), c = apply(m, face.c);
      if (dot(n, sub([0, 0, CAMERA], c)) <= 0) return;

      var lit = Math.max(0, dot(n, LIGHT));
      var level = 0.16 + 0.62 * lit;
      var pts = face.points.map(function(p) { return project(apply(m, p)); });
      ctx.beginPath();
      pts.forEach(function(p, j) { if (j) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); });
      ctx.closePath();

      var pc = project(c), g = r * 0.75;
      var fill = ctx.createLinearGradient(pc[0] - g * 0.6, pc[1] - g, pc[0] + g * 0.6, pc[1] + g);
      fill.addColorStop(0, tone(skin, Math.min(1, level + 0.17)));
      fill.addColorStop(1, tone(skin, Math.max(0, level - 0.13)));
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(1, r * 0.022);
      ctx.strokeStyle = 'rgba(' + skin.edge + ',' + (0.3 + 0.5 * lit) + ')';
      ctx.stroke();

      // Cyfra leży w płaszczyźnie ścianki
      var label = die.labels[i];
      var size = face.inradius * (die.shape === 6 ? 1.15 : (die.shape === 20 ? 1.08 : 1));
      if (label.length > 2) size *= 2.1 / label.length;
      var right = apply(m, face.right), up = apply(m, face.up);
      var k = r * CAMERA / (CAMERA - c[2]);
      ctx.save();
      ctx.transform(right[0] * k, -right[1] * k, -up[0] * k, up[1] * k, pc[0], pc[1]);
      ctx.scale(size / 100, size / 100);
      ctx.font = '800 100px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha *= (settled && i !== 0) ? 0.35 : 1;
      if (label === '6' || label === '9') {
        ctx.fillStyle = skin.ink;
        ctx.fillRect(-24, 46, 48, 7);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillText(label, 3, 39);
      ctx.fillStyle = skin.ink;
      ctx.fillText(label, 0, 35);
      ctx.restore();
    });
  }

  function drawShadow(ctx, x, y, r, height) {
    var s = r * (1.12 + height * 0.5);
    ctx.save();
    ctx.translate(x + r * (0.14 + height * 0.7), y + r * (0.24 + height * 0.9));
    var g = ctx.createRadialGradient(0, 0, s * 0.35, 0, 0, s);
    g.addColorStop(0, 'rgba(0,0,0,' + (0.75 - height * 0.35) + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-s, -s, s * 2, s * 2);
    ctx.restore();
  }

  function drawSparks(ctx, x, y, r, t) {
    var out = 1 - Math.pow(1 - t, 3);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,222,130,' + (1 - t) + ')';
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1.5, r * 0.03);
    for (var i = 0; i < 20; i++) {
      var a = i * Math.PI / 10 + 0.1, far = r * (1.15 + out * (i % 2 ? 0.95 : 0.6));
      var near = far - r * 0.32 * (1 - t);
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * near, y + Math.sin(a) * near);
      ctx.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- pokaz ----------
  var finishCurrent = null;

  // opts: { rolls: [..], sides, mod, dropped: [indeksy odrzuconych] }
  function show(label, total, opts) {
    if (finishCurrent) finishCurrent();
    return new Promise(function(resolve) {
      var rolls = opts.rolls, sides = opts.sides, mod = opts.mod || 0, dropped = opts.dropped || [];
      var kept = rolls.filter(function(r, i) { return dropped.indexOf(i) === -1; });
      var natural = sides === 20 && kept.length === 1 ? kept[0] : 0;
      var all = diceFor(rolls, sides, dropped);
      var dice = all.slice(0, MAX_SHOWN);
      var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

      var overlay = document.createElement('div');
      overlay.id = 'diceAnimOverlay';
      overlay.className = 'dice-3d-overlay';
      overlay.innerHTML = '<canvas aria-hidden="true"></canvas><div class="dice-3d-tag" role="status">' +
        '<span class="dice-tag-label"></span><span class="dice-tag-total"></span><span class="dice-tag-status"></span></div>';
      document.body.appendChild(overlay);
      overlay.querySelector('.dice-tag-label').textContent = label;

      var canvas = overlay.firstChild, ctx = canvas.getContext('2d');
      var W = window.innerWidth, H = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.scale(dpr, dpr);

      var grid = layout(dice.length, Math.min(W - 24, 780), H * 0.5);
      var r = grid.r, cy = H * 0.42;
      overlay.querySelector('.dice-3d-tag').style.top = Math.round(cy + grid.rows * r * 1.15 + 22) + 'px';

      dice.forEach(function(die, i) {
        var row = Math.floor(i / grid.cols);
        var inRow = Math.min(grid.cols, dice.length - row * grid.cols);
        die.x = W / 2 + (i % grid.cols - (inRow - 1) / 2) * r * 2.3;
        die.y = cy + (row - (grid.rows - 1) / 2) * r * 2.3;
        die.skin = die.dropped ? 'ash' : (natural === 20 ? 'gold' : (natural === 1 ? 'ash' : 'blood'));

        // Ścianka nr 0 (wynik) przodem, lekko pochylona, żeby było widać bryłę
        var f = solid(die.shape)[0];
        var tilt = die.shape === 6 ? rotation([1, 0.75, 0], 0.5) : rotation([-1, 0.35, 0], die.shape === 4 ? 0.5 : 0.16);
        die.rest = mul(rotation([0, 0, 1], (Math.random() - 0.5) * 0.3), mul(tilt, [f.right, f.up, f.n]));

        die.fromX = -r * 1.5 - Math.random() * r * 2;
        die.fromY = H * (0.72 + Math.random() * 0.25);
        var dx = die.x - die.fromX, dy = die.fromY - die.y;
        die.axis = [-dy, dx, (Math.random() - 0.5) * Math.abs(dx) * 0.7];
        die.turns = Math.PI * (4.5 + Math.random() * 2);
        die.delay = Math.min(i * 45, 320) / ROLL_MS;
      });
      var spread = 1 + (dice.length ? dice[dice.length - 1].delay : 0);

      var started = performance.now(), settledAt = 0, timer = null, closed = false;

      function draw() {
        if (closed) return;
        var now = performance.now();
        ctx.clearRect(0, 0, W, H);
        var clock = settledAt ? Infinity : (now - started) / ROLL_MS;
        var frames = dice.map(function(die) {
          var t = Math.max(0, Math.min(1, clock - die.delay));
          var e = 1 - Math.pow(1 - t, 3);
          return {
            die: die, e: e,
            x: die.fromX + (die.x - die.fromX) * e,
            y: die.fromY + (die.y - die.fromY) * e,
            height: Math.pow(1 - t, 2) * Math.abs(Math.cos(t * Math.PI * 2.5))
          };
        });
        frames.forEach(function(f) { drawShadow(ctx, f.x, f.y, r, f.height); });
        frames.forEach(function(f) {
          var m = f.e < 1 ? mul(rotation(f.die.axis, -(1 - f.e) * f.die.turns), f.die.rest) : f.die.rest;
          ctx.save();
          if (settledAt && f.die.dropped) ctx.globalAlpha = 0.45;
          drawDie(ctx, f.die, m, f.x, f.y - f.height * r * 0.9, r * (1 + f.height * 0.35), !!settledAt);
          ctx.restore();
        });
        var burst = settledAt ? (now - settledAt) / 650 : 1;
        if (settledAt && natural === 20 && !calm && burst < 1) {
          dice.forEach(function(die) { if (!die.dropped) drawSparks(ctx, die.x, die.y, r, burst); });
        }
        if (!settledAt || burst < 1) requestAnimationFrame(draw);
      }

      function settle() {
        clearTimeout(timer);
        settledAt = performance.now();
        draw();
        var parts = kept.length > 1 && kept.length <= 12 ? kept.join(' + ') : '';
        if (mod) parts = (parts || (kept.length === 1 ? kept[0] : 'suma ' + (total - mod))) + (mod > 0 ? ' + ' : ' − ') + Math.abs(mod);
        if (dropped.length) parts = 'odrzucone: ' + dropped.map(function(i) { return rolls[i]; }).join(', ');
        if (all.length > dice.length) parts = 'widać ' + dice.length + ' z ' + all.length + ' kości';
        overlay.querySelector('.dice-tag-total').textContent = total;
        overlay.querySelector('.dice-tag-status').textContent =
          (natural === 20 ? 'Krytyczny sukces' : (natural === 1 ? 'Krytyczny pech' : '')) +
          (natural === 20 || natural === 1 ? (parts ? ' · ' : '') : '') + parts;
        overlay.classList.add('settled');
        if (natural === 20) overlay.classList.add('is-crit');
        if (natural === 1) overlay.classList.add('is-fumble');
        if (typeof playSound === 'function') playSound('dice');
        timer = setTimeout(fade, HOLD_MS);
      }

      function fade() {
        clearTimeout(timer);
        overlay.classList.add('fade-out');
        timer = setTimeout(finish, FADE_MS);
        release();
      }

      function finish() {
        if (closed) return;
        closed = true;
        clearTimeout(timer);
        release();
        if (finishCurrent === finish) finishCurrent = null;
        overlay.remove();
        resolve();
      }

      // Klik lub Esc/Enter/Spacja: najpierw dokańcza rzut, potem zamyka
      function skip() { if (settledAt) fade(); else settle(); }
      function onKey(e) {
        if (['Escape', 'Enter', ' '].indexOf(e.key) === -1) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) skip();
      }
      function release() { window.removeEventListener('keydown', onKey, true); }

      finishCurrent = finish;
      overlay.addEventListener('click', skip);
      window.addEventListener('keydown', onKey, true);
      if (calm) settle();
      else {
        requestAnimationFrame(draw);
        timer = setTimeout(settle, ROLL_MS * spread);
      }
    });
  }

  return { show: show, solid: solid, diceFor: diceFor, layout: layout };
})();

window.DICE3D = DICE3D;
