(function () {
  "use strict";
  try {
  var C = window.Calc, DEFS = C.DEFS, ORDER = C.ORDER, g = C.g;
  var $ = function (id) { return document.getElementById(id); };

  var state = { shape: "obdlznik", vals: copy(DEFS.obdlznik.defaults), entered: ["a", "b"], active: "a", unit: "cm" };
  try { var u = localStorage.getItem("uhl-unit"); if (u === "mm" || u === "cm" || u === "m") state.unit = u; } catch (e) {}

  function copy(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }

  var ICONS = {
    obdlznik: '<rect x="3" y="7" width="18" height="10" rx="2"/>',
    stvorec: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    trojuholnik: '<path d="M5 19 L5 5 L19 19 Z"/>',
    sestuholnik: '<path d="M12 3 L19.8 7.5 L19.8 16.5 L12 21 L4.2 16.5 L4.2 7.5 Z"/>',
    kocka: '<path d="M4 8 L12 4 L20 8 L20 16 L12 20 L4 16 Z M4 8 L12 12 L20 8 M12 12 L12 20"/>',
    kvader: '<path d="M2 9 L9 5 L22 5 L22 13 L15 17 L2 17 Z M2 9 L15 9 L22 5 M15 9 L15 17"/>'
  };
  function icon(shape) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">' + ICONS[shape] + '</svg>';
  }

  /* ---------- odvodené hodnoty ---------- */
  function derive() {
    var def = DEFS[state.shape], known = {};
    state.entered.forEach(function (k) { known[k] = C.parse(state.vals[k]); });
    var res = C.solve(state.shape, known);
    var d = { def: def, v: res.v, err: res.err };
    d.isComputed = function (k) { return state.entered.length === def.need && state.entered.indexOf(k) < 0; };
    d.shown = function (k) { return d.isComputed(k) ? C.fmt(g(d.v, k)) : (state.vals[k] || ""); };
    d.val = function (k, fb) { return isFinite(g(d.v, k)) ? g(d.v, k) : fb; };
    d.ready = def.keys.every(function (k) { return isFinite(g(d.v, k)); });
    return d;
  }

  /* ---------- SVG pomocníci ---------- */
  var INK = "var(--text)", PAPER = "var(--bg)", T3 = "var(--text3)";
  function col(k) { return k === state.active ? "var(--acc)" : "var(--text2)"; }
  function sw(k) { return k === state.active ? 3 : 1.4; }
  function n(x) { return Math.round(x * 100) / 100; }
  function ln(x1, y1, x2, y2, c, w, dash, cap) {
    return '<line x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '" style="stroke:' + c + ';stroke-width:' + w + (dash ? ';stroke-dasharray:' + dash : '') + (cap ? ';stroke-linecap:round' : '') + '"/>';
  }
  function dot(x, y, c) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="4" style="fill:' + c + '"/>'; }
  function label(d, k, x, y, rot) {
    var s = d.shown(k);
    return '<g data-k="' + k + '"' + (rot ? ' transform="rotate(' + n(rot) + ' ' + n(x) + ' ' + n(y) + ')"' : '') + '>' +
      '<text x="' + n(x) + '" y="' + n(y) + '" style="fill:' + col(k) + '">' + k + (s ? ' = ' + s : '') + '</text></g>';
  }

  function drawing(d) {
    var shape = state.shape, active = state.active, W = 360, H = 250, out = "";
    if (shape === "obdlznik" || shape === "stvorec" || shape === "trojuholnik") {
      var A = d.val("a", 3), B = shape === "stvorec" ? A : d.val("b", 4);
      var s = Math.min(240 / B, 160 / A);
      var w = B * s, h = A * s, x = 75 + (240 - w) / 2, y = 22 + (160 - h) / 2;
      var ang = Math.atan2(h, w) * 180 / Math.PI, tri = shape === "trojuholnik";
      if (tri) {
        out += '<path d="M' + n(x) + ' ' + n(y) + ' L' + n(x) + ' ' + n(y + h) + ' L' + n(x + w) + ' ' + n(y + h) + ' Z" style="fill:' + PAPER + ';stroke:none"/>';
        out += ln(x, y, x, y + h, INK, 2) + ln(x, y + h, x + w, y + h, INK, 2);
      } else {
        out += '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="4" style="fill:' + PAPER + ';stroke:' + INK + ';stroke-width:2"/>';
      }
      out += '<path d="M' + n(x) + ' ' + n(y + h - 16) + ' L' + n(x + 16) + ' ' + n(y + h - 16) + ' L' + n(x + 16) + ' ' + n(y + h) + '" style="fill:none;stroke:' + T3 + ';stroke-width:1.2"/>';
      out += tri
        ? ln(x, y, x + w, y + h, col("c"), active === "c" ? 3.5 : 2, null, true)
        : ln(x, y + h, x + w, y, col("c"), active === "c" ? 3.5 : 2, active === "c" ? null : "6 5", true);
      if (!tri) out += dot(x, y + h, col("c")) + dot(x + w, y, col("c"));
      out += ln(x - 22, y, x - 22, y + h, col("a"), sw("a")) + ln(x - 30, y, x - 14, y, col("a"), 1.3) + ln(x - 30, y + h, x - 14, y + h, col("a"), 1.3);
      out += label(d, "a", x - 33, y + h / 2, -90);
      if (shape !== "stvorec") {
        out += ln(x, y + h + 22, x + w, y + h + 22, col("b"), sw("b")) + ln(x, y + h + 14, x, y + h + 30, col("b"), 1.3) + ln(x + w, y + h + 14, x + w, y + h + 30, col("b"), 1.3);
        out += label(d, "b", x + w / 2, y + h + 46);
      }
      out += tri ? label(d, "c", x + w / 2 + 14, y + h / 2 - 8, ang) : label(d, "c", x + w / 2 + 6, y + h / 2 - 10, -ang);
    } else if (shape === "sestuholnik") {
      var cx = W / 2, cy = 118, r = 92, P = [];
      for (var i = 0; i < 6; i++) P.push([cx + r * Math.cos(Math.PI / 3 * i), cy + r * Math.sin(Math.PI / 3 * i)]);
      out += '<polygon points="' + P.map(function (q) { return n(q[0]) + ',' + n(q[1]); }).join(" ") + '" style="fill:' + PAPER + ';stroke:' + INK + ';stroke-width:2;stroke-linejoin:round"/>';
      out += ln(P[4][0], P[4][1], P[5][0], P[5][1], col("a"), active === "a" ? 4 : 2, null, true);
      out += ln(P[3][0], P[3][1], P[0][0], P[0][1], col("D"), active === "D" ? 3.5 : 2, active === "D" ? null : "6 5", true);
      out += ln(P[1][0], P[1][1], P[5][0], P[5][1], col("d"), active === "d" ? 3.5 : 2, active === "d" ? null : "6 5", true);
      out += label(d, "a", (P[4][0] + P[5][0]) / 2, P[4][1] - 12) + label(d, "D", cx - 40, cy - 8) + label(d, "d", P[5][0] + 28, cy + 40, -90);
    } else {
      var cube = shape === "kocka";
      var A2 = d.val("a", 4), B2 = cube ? A2 : d.val("b", 3), V2 = cube ? A2 : d.val("v", 2);
      var s2 = Math.min(200 / (A2 + B2 * 0.55), 150 / (V2 + B2 * 0.55));
      var w2 = A2 * s2, h2 = V2 * s2, dd = B2 * s2 * 0.55;
      var x2 = (W - w2 - dd) / 2 + 8, y2 = (H - h2 - dd) / 2 + dd - 6;
      out += '<g style="stroke-linejoin:round">';
      out += '<path d="M' + n(x2) + ' ' + n(y2) + ' L' + n(x2 + dd) + ' ' + n(y2 - dd) + ' L' + n(x2 + w2 + dd) + ' ' + n(y2 - dd) + ' L' + n(x2 + w2) + ' ' + n(y2) + ' Z" style="fill:var(--face1);stroke:' + INK + ';stroke-width:1.8"/>';
      out += '<path d="M' + n(x2 + w2) + ' ' + n(y2) + ' L' + n(x2 + w2 + dd) + ' ' + n(y2 - dd) + ' L' + n(x2 + w2 + dd) + ' ' + n(y2 + h2 - dd) + ' L' + n(x2 + w2) + ' ' + n(y2 + h2) + ' Z" style="fill:var(--face2);stroke:' + INK + ';stroke-width:1.8"/>';
      out += '<rect x="' + n(x2) + '" y="' + n(y2) + '" width="' + n(w2) + '" height="' + n(h2) + '" style="fill:' + PAPER + ';stroke:' + INK + ';stroke-width:1.8"/>';
      out += '<path d="M' + n(x2) + ' ' + n(y2 + h2) + ' L' + n(x2 + dd) + ' ' + n(y2 + h2 - dd) + ' L' + n(x2 + w2 + dd) + ' ' + n(y2 + h2 - dd) + ' M' + n(x2 + dd) + ' ' + n(y2 - dd) + ' L' + n(x2 + dd) + ' ' + n(y2 + h2 - dd) + '" style="fill:none;stroke:' + T3 + ';stroke-width:1;stroke-dasharray:4 4"/>';
      out += ln(x2, y2 + h2, x2 + w2 + dd, y2 - dd, col("u"), active === "u" ? 3.5 : 2, active === "u" ? null : "6 5", true);
      out += dot(x2, y2 + h2, col("u")) + dot(x2 + w2 + dd, y2 - dd, col("u"));
      out += ln(x2, y2 + h2 + 18, x2 + w2, y2 + h2 + 18, col("a"), sw("a")) + label(d, "a", x2 + w2 / 2, y2 + h2 + 40);
      if (!cube) {
        out += ln(x2 + w2 + 14, y2 + h2 + 4, x2 + w2 + dd + 14, y2 + h2 - dd + 4, col("b"), sw("b"));
        out += label(d, "b", x2 + w2 + dd / 2 + 34, y2 + h2 - dd / 2 + 22);
        out += ln(x2 + w2 + dd + 18, y2 - dd, x2 + w2 + dd + 18, y2 + h2 - dd, col("v"), sw("v"));
        out += label(d, "v", x2 + w2 + dd + 34, y2 - dd + h2 / 2, 90);
      }
      out += label(d, "u", x2 + (w2 + dd) / 2 - 16, y2 + (h2 - dd) / 2 - 8, -Math.atan2(h2 + dd, w2 + dd) * 180 / Math.PI);
      out += '</g>';
    }
    return out;
  }

  /* ---------- vykreslenie ---------- */
  function render() {
    var d = derive(), def = d.def, active = state.active;

    $("units").innerHTML = ["mm", "cm", "m"].map(function (u) {
      return '<button data-unit="' + u + '" class="' + (u === state.unit ? "on" : "") + '">' + u + '</button>';
    }).join("");

    $("shapes").innerHTML = ORDER.map(function (s) {
      return '<button data-shape="' + s + '" class="' + (s === state.shape ? "on" : "") + '">' + icon(s) + DEFS[s].label + '</button>';
    }).join("");

    $("drawing").innerHTML = drawing(d);

    var comp = d.isComputed(active);
    $("dname").textContent = def.names[active] + (comp ? " · vypočítané" : "");
    $("dunit").textContent = state.unit;
    var dv = $("dval");
    dv.textContent = d.shown(active) || "0";
    dv.className = "dval" + (comp ? " calc" : "");
    $("derr").textContent = d.err;

    $("chips").innerHTML = def.keys.map(function (k) {
      return '<button class="chip' + (k === active ? " on" : "") + '" data-k="' + k + '">' + k + '<span>' + (d.shown(k) || "–") + '</span></button>';
    }).join("") + '<div class="sp"></div><button class="ac" id="ac">AC</button>';

    var st = d.ready ? C.statsFor(state.shape, d.v, state.unit) : [];
    $("stats").innerHTML = st.map(function (r) { return '<div><span>' + r[0] + '</span><span>' + r[1] + '</span></div>'; }).join("");

    $("hint").textContent = (def.need === 1 ? "Zadaj jednu hodnotu, ostatné sa dopočítajú." : def.need === 2 ? "Zadaj ktorékoľvek dve hodnoty, tretia sa dopočíta." : "Zadaj ktorékoľvek tri hodnoty, štvrtá sa dopočíta.") + " Ťukni na písmeno v nákresí alebo na tlačidlo a zadávaj.";
  }

  /* ---------- akcie ---------- */
  function pick(s) {
    state.shape = s; state.vals = copy(DEFS[s].defaults); state.entered = Object.keys(DEFS[s].defaults); state.active = "a"; render();
  }
  function edit(fn) {
    var d = derive(), def = d.def, k = state.active;
    var cur = d.isComputed(k) ? "" : (state.vals[k] || "");
    state.vals[k] = fn(cur);
    state.entered = state.entered.filter(function (x) { return x !== k; }).concat([k]).slice(-def.need);
    render();
  }
  function press(ch) {
    edit(function (s) {
      if (ch === ",") return s.indexOf(",") >= 0 ? s : (s || "0") + ",";
      return s === "0" ? ch : (s + ch).slice(0, 9);
    });
  }
  function back() { edit(function (s) { return s.slice(0, -1); }); }
  function clearAll() { state.vals = {}; state.entered = []; state.active = "a"; render(); }

  /* klávesnica */
  var BACK = '<svg viewBox="0 0 24 24"><path d="M9 5 H20 a1.5 1.5 0 0 1 1.5 1.5 v11 A1.5 1.5 0 0 1 20 19 H9 L2.5 12 Z M12 9 l6 6 M18 9 l-6 6"/></svg>';
  $("keypad").innerHTML = ["7", "8", "9", "4", "5", "6", "1", "2", "3", ",", "0"].map(function (k) {
    return '<button data-press="' + k + '">' + k + '</button>';
  }).join("") + '<button data-back="1" aria-label="Zmazať">' + BACK + '</button>';

  document.addEventListener("click", function (e) {
    var t = e.target, el;
    if ((el = t.closest("[data-press]"))) return press(el.getAttribute("data-press"));
    if (t.closest("[data-back]")) return back();
    if ((el = t.closest("[data-shape]"))) return pick(el.getAttribute("data-shape"));
    if ((el = t.closest("[data-unit]"))) { state.unit = el.getAttribute("data-unit"); try { localStorage.setItem("uhl-unit", state.unit); } catch (x) {} return render(); }
    if ((el = t.closest("[data-k]"))) { state.active = el.getAttribute("data-k"); return render(); }
    if (t.closest("#ac")) return clearAll();
  });
  document.addEventListener("keydown", function (e) {
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === "," || e.key === ".") press(",");
    else if (e.key === "Backspace") back();
  });
  document.addEventListener("contextmenu", function (e) { if (e.target.closest(".keypad")) e.preventDefault(); });

  render();

  if ("serviceWorker" in navigator) {
    var reg0 = function () { navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) { try { reg.update(); } catch (e) {} }).catch(function () {}); };
    if (document.readyState === "complete") reg0(); else window.addEventListener("load", reg0);
  }
  } catch (err) {
    if (window.__showErr) window.__showErr("Chyba: " + (err && err.message ? err.message : err));
    else document.title = "Chyba: " + err;
  }
})();
