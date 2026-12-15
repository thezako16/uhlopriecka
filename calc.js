/* Výpočtová logika (bez DOM) – použiteľná v prehliadači aj v node. */
(function (root) {
  "use strict";
  var ORDER = ["obdlznik", "stvorec", "trojuholnik", "sestuholnik", "kocka", "kvader"];
  var DEFS = {
    obdlznik: { label: "Obdĺžnik", keys: ["a", "b", "c"], names: { a: "Výška a", b: "Šírka b", c: "Uhlopriečka c" }, need: 2, defaults: { a: "3", b: "4" } },
    stvorec: { label: "Štvorec", keys: ["a", "c"], names: { a: "Strana a", c: "Uhlopriečka c" }, need: 1, defaults: { a: "5" } },
    trojuholnik: { label: "Trojuholník", keys: ["a", "b", "c"], names: { a: "Odvesna a", b: "Odvesna b", c: "Prepona c" }, need: 2, defaults: { a: "3", b: "4" } },
    sestuholnik: { label: "Šesťuholník", keys: ["a", "D", "d"], names: { a: "Strana a", D: "Dlhá uhlopriečka D", d: "Krátka uhlopriečka d" }, need: 1, defaults: { a: "10" } },
    kocka: { label: "Kocka", keys: ["a", "u"], names: { a: "Hrana a", u: "Telesová uhlopriečka u" }, need: 1, defaults: { a: "10" } },
    kvader: { label: "Kváder", keys: ["a", "b", "v", "u"], names: { a: "Dĺžka a", b: "Šírka b", v: "Výška v", u: "Telesová uhlopriečka u" }, need: 3, defaults: { a: "40", b: "30", v: "20" } }
  };

  function parse(s) {
    if (!s) return NaN;
    var v = parseFloat(String(s).replace(",", "."));
    return isFinite(v) && v > 0 ? v : NaN;
  }
  function fmt(v) {
    if (!isFinite(v)) return "";
    return (Math.round(v * 100) / 100).toLocaleString("sk-SK", { maximumFractionDigits: 2 });
  }
  function g(r, k) { return r[k] === undefined ? NaN : r[k]; }

  function solve(shape, known) {
    var r = {}, k;
    for (k in known) r[k] = known[k];
    var err = "";
    function has(x) { return isFinite(g(r, x)); }
    if (shape === "obdlznik" || shape === "trojuholnik") {
      var longName = shape === "obdlznik" ? "Uhlopriečka" : "Prepona";
      if (has("a") && has("b") && !has("c")) r.c = Math.hypot(r.a, r.b);
      else if (has("c") && has("b") && !has("a")) {
        if (r.c > r.b) r.a = Math.sqrt(r.c * r.c - r.b * r.b);
        else err = longName + " musí byť dlhšia ako " + (shape === "obdlznik" ? "šírka" : "odvesna") + ".";
      } else if (has("c") && has("a") && !has("b")) {
        if (r.c > r.a) r.b = Math.sqrt(r.c * r.c - r.a * r.a);
        else err = longName + " musí byť dlhšia ako " + (shape === "obdlznik" ? "výška" : "odvesna") + ".";
      }
    } else if (shape === "stvorec") {
      var a1 = has("a") ? r.a : g(r, "c") / Math.SQRT2;
      r.a = a1; r.c = a1 * Math.SQRT2;
    } else if (shape === "sestuholnik") {
      var a2 = has("a") ? r.a : has("D") ? r.D / 2 : g(r, "d") / Math.sqrt(3);
      r.a = a2; r.D = 2 * a2; r.d = a2 * Math.sqrt(3);
    } else if (shape === "kocka") {
      var a3 = has("a") ? r.a : g(r, "u") / Math.sqrt(3);
      r.a = a3; r.u = a3 * Math.sqrt(3);
    } else {
      var dims = ["a", "b", "v"];
      if (!has("u")) r.u = Math.sqrt(Math.pow(g(r, "a"), 2) + Math.pow(g(r, "b"), 2) + Math.pow(g(r, "v"), 2));
      else {
        var miss = null;
        for (var i = 0; i < dims.length; i++) if (!has(dims[i])) { miss = dims[i]; break; }
        if (miss) {
          var rest = r.u * r.u;
          dims.forEach(function (d) { if (d !== miss) rest -= Math.pow(g(r, d), 2); });
          if (rest > 0) r[miss] = Math.sqrt(rest);
          else err = "Uhlopriečka je príliš krátka pre zadané rozmery.";
        }
      }
    }
    return { v: r, err: err };
  }

  function statsFor(shape, v, unit) {
    var a = g(v, "a"), out = [], deg = 180 / Math.PI;
    if (shape === "obdlznik") out = [["Obvod", fmt(2 * (a + v.b)) + " " + unit], ["Obsah", fmt(a * v.b) + " " + unit + "²"], ["Uhol uhlopriečky", fmt(Math.atan(a / v.b) * deg) + "°"]];
    else if (shape === "stvorec") out = [["Obvod", fmt(4 * a) + " " + unit], ["Obsah", fmt(a * a) + " " + unit + "²"]];
    else if (shape === "trojuholnik") { var an = Math.atan(a / v.b) * deg; out = [["Obvod", fmt(a + v.b + v.c) + " " + unit], ["Obsah", fmt(a * v.b / 2) + " " + unit + "²"], ["Uhly", "90° · " + fmt(an) + "° · " + fmt(90 - an) + "°"]]; }
    else if (shape === "sestuholnik") out = [["Obvod", fmt(6 * a) + " " + unit], ["Obsah", fmt((3 * Math.sqrt(3) / 2) * a * a) + " " + unit + "²"]];
    else if (shape === "kocka") out = [["Stenová uhlopriečka", fmt(a * Math.SQRT2) + " " + unit], ["Povrch", fmt(6 * a * a) + " " + unit + "²"], ["Objem", fmt(Math.pow(a, 3)) + " " + unit + "³"]];
    else out = [["Uhlopriečka podstavy", fmt(Math.hypot(a, v.b)) + " " + unit], ["Povrch", fmt(2 * (a * v.b + a * v.v + v.b * v.v)) + " " + unit + "²"], ["Objem", fmt(a * v.b * v.v) + " " + unit + "³"]];
    return out;
  }

  var api = { ORDER: ORDER, DEFS: DEFS, parse: parse, fmt: fmt, g: g, solve: solve, statsFor: statsFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Calc = api;
})(typeof self !== "undefined" ? self : this);
