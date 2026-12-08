(function () {
  "use strict";
  var data = null;
  var fromId = "";
  var toId = "";
  var showAll = false;

  function tx(key) {
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    if (!window.HK_DICT || !window.HK_DICT[code]) code = "nl";
    var pack = window.HK_DICT[code] || {};
    var nl = window.HK_DICT.nl || {};
    return pack[key] || nl[key] || "";
  }
  function place(id) {
    var i, list = data.places;
    for (i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function pname(p) {
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return (p.name && (p.name[code] || p.name.nl)) || p.id;
  }
  function fold(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function matches(p, q) {
    if (!q) return false;
    var bag = [pname(p)].concat(p.aliases || []);
    var i, f;
    q = fold(q);
    for (i = 0; i < bag.length; i++) {
      f = fold(bag[i]);
      if (f.indexOf(q) >= 0 || (q.length >= 4 && q.indexOf(f) >= 0)) return true;
    }
    return false;
  }
  function athens() {
    var parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: data.timezone || "Europe/Athens",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { date: o.year + "-" + o.month + "-" + o.day, minutes: Number(o.hour) * 60 + Number(o.minute) };
  }
  function schedule() {
    var today = athens().date;
    var best = null;
    (data.schedules || []).forEach(function (s) {
      if (s.validFrom && s.validFrom <= today && (!best || s.validFrom > best.validFrom)) best = s;
    });
    return best;
  }
  function asTime(item) {
    if (item && typeof item === "object") return { t: item.t, therma: !!item.therma };
    return { t: String(item), therma: false };
  }
  function toMin(hhmm) {
    var p = String(hhmm).split(":");
    return Number(p[0]) * 60 + Number(p[1]);
  }
  function lineById(id) {
    var i;
    for (i = 0; i < data.lines.length; i++) if (data.lines[i].id === id) return data.lines[i];
    return null;
  }
  function directionOf(line, a, b) {
    var i, d, ia, ib;
    for (i = 0; i < line.directions.length; i++) {
      d = line.directions[i];
      ia = d.stops.indexOf(a);
      ib = d.stops.indexOf(b);
      if (ia >= 0 && ib >= 0 && ia < ib) return d;
    }
    return null;
  }
  function linesThrough(id) {
    var out = [];
    data.lines.forEach(function (line) {
      var hit = line.directions.some(function (d) { return d.stops.indexOf(id) >= 0; });
      if (hit) out.push(line);
    });
    return out;
  }
  function townStop(originId) {
    var lines = linesThrough(originId);
    if (lines.some(function (l) { return l.id === "1"; }) && lines.length === 1) return "akteon";
    if (lines.some(function (l) { return l.id === "2" || l.id === "3"; }) && !lines.some(function (l) { return l.id === "1"; })) return "dolphin";
    return "akteon";
  }
  function sameLine(a, b) {
    var i, line, d;
    for (i = 0; i < data.lines.length; i++) {
      line = data.lines[i];
      d = directionOf(line, a, b);
      if (d) return { line: line, dir: d };
    }
    return null;
  }
  function legTimes(dirId, onlyTherma) {
    var sch = schedule();
    var list = (sch && sch.departures && sch.departures[dirId]) || [];
    return list.map(asTime).filter(function (item) { return !onlyTherma || item.therma; });
  }
  function splitToday(times) {
    var now = athens().minutes;
    var next = [], past = [];
    times.forEach(function (item) {
      if (toMin(item.t) >= now) next.push(item);
      else past.push(item);
    });
    return { next: next, past: past, all: times };
  }
  function hav(a, b) {
    var R = 6371000, p = Math.PI / 180;
    var dLat = (b.lat - a.lat) * p, dLng = (b.lng - a.lng) * p;
    var s = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * p) * Math.cos(b.lat * p) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  }
  function nearest(lat, lng) {
    var best = null, bestD = 2000;
    data.places.forEach(function (p) {
      if (p.lat == null || p.lng == null) return;
      var d = hav({ lat: lat, lng: lng }, { lat: p.lat, lng: p.lng });
      if (d <= bestD) { best = p; bestD = d; }
    });
    return best;
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function maps(p) {
    if (p.lat == null || p.lng == null) return null;
    var box = el("div", "bus-maps");
    var g = el("a", "bus-btn small", tx("gmaps"));
    g.href = "https://www.google.com/maps/search/?api=1&query=" + p.lat + "," + p.lng;
    g.target = "_blank"; g.rel = "noopener";
    var a = el("a", "bus-btn small ghost", tx("apple"));
    a.href = "https://maps.apple.com/?ll=" + p.lat + "," + p.lng + "&q=" + encodeURIComponent(pname(p));
    a.target = "_blank"; a.rel = "noopener";
    box.appendChild(g); box.appendChild(a);
    return box;
  }
  function timeRow(item, big) {
    var row = el("div", big ? "bus-next" : "bus-time");
    row.appendChild(el("span", "", item.t));
    if (item.therma) {
      var note = el("span", "bus-therma", tx("therma"));
      note.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 14a4 4 0 1 0 8 0c0-1.5-.8-2.6-1.6-3.6-.4-.5-.8-1-1.1-1.6-.3.6-.7 1.1-1.1 1.6C8.8 11.4 8 12.5 8 14z"/><path fill="currentColor" d="M12 2c.6 1.6.2 2.8-.4 3.8-.5.8-1.1 1.5-1.1 2.4h2c0-.2.1-.5.3-.8.7-1 1.6-2.2 1.2-4.2-.8 1.2-1.2 2.2-1.2 3.2h1.5A5.5 5.5 0 1 1 8.2 12H7a7 7 0 1 0 7-10z"/></svg>');
      row.appendChild(note);
    }
    return row;
  }
  function renderTimes(dir, onlyTherma) {
    var times = legTimes(dir.id, onlyTherma);
    var split = splitToday(times);
    var box = el("div", "bus-times");
    if (!split.next.length) {
      box.appendChild(el("p", "bus-none", tx("nomore")));
      if (times[0]) {
        box.appendChild(el("p", "bus-label", tx("tomorrow")));
        box.appendChild(timeRow(times[0], true));
      }
      return box;
    }
    box.appendChild(el("p", "bus-label", tx("next")));
    box.appendChild(timeRow(split.next[0], true));
    if (split.next.length > 1) {
      box.appendChild(el("p", "bus-label", tx("then")));
      split.next.slice(1, 4).forEach(function (item) { box.appendChild(timeRow(item, false)); });
    }
    var btn = el("button", "bus-btn ghost", tx("all"));
    btn.type = "button";
    var full = el("div", "bus-all");
    full.hidden = !showAll;
    times.forEach(function (item) { full.appendChild(timeRow(item, false)); });
    btn.addEventListener("click", function () {
      showAll = !showAll;
      full.hidden = !showAll;
    });
    box.appendChild(btn);
    box.appendChild(full);
    return box;
  }
  function travel(line) {
    if (!line.travelMin) return "";
    return tx("time") + ": " + line.travelMin + "–" + line.travelMax + " " + tx("mins");
  }
  function renderLeg(title, line, dir, board, onlyTherma) {
    var card = el("section", "bus-card");
    card.style.borderTopColor = line.color;
    card.appendChild(el("p", "bus-line", tx("line") + " " + line.number));
    card.appendChild(el("h2", "", title));
    var stop = place(board);
    card.appendChild(el("p", "bus-board", tx("board") + ": " + pname(stop)));
    var m = maps(stop);
    if (m) card.appendChild(m);
    card.appendChild(renderTimes(dir, onlyTherma));
    var backId = dir.id.indexOf("-out") >= 0 ? dir.id.replace("-out", "-back") : dir.id.replace("-back", "-out");
    var back = legTimes(backId, false);
    if (back.length) card.appendChild(el("p", "bus-last", tx("last") + ": " + back[back.length - 1].t));
    var tv = travel(line);
    if (tv) card.appendChild(el("p", "", tv));
    card.appendChild(el("p", "bus-price", tx("price")));
    return card;
  }
  function renderResult(root) {
    var a = fromId, b = toId;
    if (a === "town") a = "akteon";
    if (b === "town") b = townStop(a);
    if (a === b) {
      root.appendChild(el("p", "bus-none", tx("same")));
      return;
    }
    var thermaTrip = a === "therma" || b === "therma";
    var fromUse = a === "therma" ? "michelangelo" : a;
    var toUse = b === "therma" ? "michelangelo" : b;
    var direct = sameLine(fromUse, toUse);
    if (direct && !thermaTrip) {
      root.appendChild(renderLeg(pname(place(fromUse)) + " " + tx("to") + " " + pname(place(toUse)), direct.line, direct.dir, fromUse, false));
      return;
    }
    if (direct && thermaTrip) {
      root.appendChild(renderLeg(pname(place(a)) + " " + tx("to") + " " + pname(place(b)), direct.line, direct.dir, fromUse, true));
      return;
    }
    var townA = townStop(fromUse);
    var townB = (linesThrough(toUse).some(function (l) { return l.id === "1"; }) && linesThrough(toUse).length === 1) ? "akteon" : "dolphin";
    var leg1 = sameLine(fromUse, townA);
    var leg2 = sameLine(townB, toUse);
    root.appendChild(el("p", "bus-change", tx("change")));
    if (leg1) root.appendChild(renderLeg(tx("leg") + " 1", leg1.line, leg1.dir, fromUse, false));
    if (leg2) root.appendChild(renderLeg(tx("leg") + " 2", leg2.line, leg2.dir, townB, thermaTrip));
  }
  function areaButtons(step) {
    var wrap = el("div", "bus-areas");
    ["kos", "psalidi", "fokas", "lambi", "asklepion", "platani"].forEach(function (key) {
      var id = key === "kos" ? "town" : (key === "fokas" ? "agios-fokas" : key);
      var btn = el("button", "bus-btn" + (step === 2 && key === "kos" ? " on" : ""), tx(key));
      btn.type = "button";
      btn.addEventListener("click", function () { choose(step, id); });
      wrap.appendChild(btn);
    });
    return wrap;
  }
  function choose(step, id) {
    if (step === 1) { fromId = id; toId = ""; showAll = false; }
    else { toId = id; showAll = false; }
    render();
  }
  function searchBox(step) {
    var box = el("div", "bus-search");
    var input = document.createElement("input");
    input.type = "search";
    input.placeholder = tx("ph");
    input.setAttribute("aria-label", tx(step === 1 ? "where" : "whereto"));
    var hits = el("div", "bus-hits");
    input.addEventListener("input", function () {
      hits.textContent = "";
      var q = input.value.trim();
      if (q.length < 2) return;
      var found = data.places.filter(function (p) { return matches(p, q); }).slice(0, 8);
      if (!found.length) { hits.appendChild(el("p", "bus-none", tx("none"))); return; }
      found.forEach(function (p) {
        var b = el("button", "bus-btn ghost", pname(p));
        b.type = "button";
        b.addEventListener("click", function () { choose(step, p.id); });
        hits.appendChild(b);
      });
    });
    box.appendChild(input);
    box.appendChild(hits);
    return box;
  }
  function locButton() {
    var b = el("button", "bus-btn", tx("myloc"));
    b.type = "button";
    b.addEventListener("click", function () {
      if (!navigator.geolocation) { say(tx("locno")); return; }
      navigator.geolocation.getCurrentPosition(function (pos) {
        var near = nearest(pos.coords.latitude, pos.coords.longitude);
        if (!near) { say(tx("nobus")); return; }
        choose(1, near.id);
      }, function () { say(tx("locno")); }, { enableHighAccuracy: true, timeout: 10000 });
    });
    return b;
  }
  function say(text) {
    var n = document.getElementById("busMsg");
    if (n) n.textContent = text;
  }
  function render() {
    var root = document.getElementById("busApp");
    if (!root || !data) return;
    root.textContent = "";
    var s1 = el("section", "bus-step");
    s1.appendChild(el("h2", "", tx("where")));
    if (fromId) s1.appendChild(el("p", "bus-picked", pname(place(fromId === "town" ? "akteon" : fromId))));
    s1.appendChild(searchBox(1));
    s1.appendChild(locButton());
    var msg = el("p", "bus-msg", "");
    msg.id = "busMsg";
    s1.appendChild(msg);
    s1.appendChild(areaButtons(1));
    root.appendChild(s1);
    if (!fromId) return;
    var s2 = el("section", "bus-step");
    s2.appendChild(el("h2", "", tx("whereto")));
    if (toId) s2.appendChild(el("p", "bus-picked", pname(place(toId === "town" ? townStop(fromId) : toId))));
    s2.appendChild(searchBox(2));
    s2.appendChild(areaButtons(2));
    var again = el("button", "bus-btn ghost", tx("again"));
    again.type = "button";
    again.addEventListener("click", function () { fromId = ""; toId = ""; showAll = false; render(); });
    s2.appendChild(again);
    root.appendChild(s2);
    if (!toId) return;
    renderResult(root);
    root.appendChild(el("p", "bus-tip", tx("tip")));
  }
  function boot() {
    fetch("data/bus/stadsbus.json").then(function (r) { return r.json(); }).then(function (json) {
      data = json;
      render();
    }).catch(function () {
      var root = document.getElementById("busApp");
      if (root) root.textContent = tx("loadFail");
    });
  }
  document.addEventListener("hk-lang", function () { if (data) render(); });
  boot();
})();
