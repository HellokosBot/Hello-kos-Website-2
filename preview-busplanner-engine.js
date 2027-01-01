(function () {
  "use strict";
  var data = null;
  var fromId = "";
  var toId = "";
  var showAll = false;
  var fromGeo = false;
  var fromLat = null;
  var fromLng = null;
  var toGeo = false;
  var toLat = null;
  var toLng = null;
  var scrollKey = "";
  var whenDate = "";
  var whenTime = "";
  var whenAim = "depart";
  var shownStep = 0;
  var stepMotion = "forward";
  var wantScroll = false;
  var dateOpen = false;
  var forced = null;
  var sheet = "";
  var planned = false;
  var needPulse = "";
  var skipLeg = "";
  var returnView = false;
  var outboundSnap = null;
  var outboundReady = null;
  var returnInfo = null;
  var outboundInfo = null;
  var returnPreview = null;
  var routeData = null;
  var routePromise = null;
  var ktelData = null;
  var ktelPromise = null;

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
    list = data.hotels || [];
    for (i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    if (typeof pvExtra !== "undefined" && Object.prototype.hasOwnProperty.call(pvExtra, id)) return pvExtra[id];
    return null;
  }
  function pname(p) {
    if (!p) return "";
    if (typeof p.name === "string") return p.name;
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return (p.name && (p.name[code] || p.name.nl)) || p.id;
  }
  var GR = { "α": "a", "ά": "a", "β": "v", "γ": "g", "δ": "d", "ε": "e", "έ": "e", "ζ": "z", "η": "i", "ή": "i", "θ": "th", "ι": "i", "ί": "i", "ϊ": "i", "ΐ": "i", "κ": "k", "λ": "l", "μ": "m", "ν": "n", "ξ": "x", "ο": "o", "ό": "o", "π": "p", "ρ": "r", "σ": "s", "ς": "s", "τ": "t", "υ": "i", "ύ": "i", "ϋ": "i", "ΰ": "i", "φ": "f", "χ": "ch", "ψ": "ps", "ω": "o", "ώ": "o" };
  function fold(s, beta) {
    s = String(s || "").toLowerCase().replace(/\u0131/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    var out = "", i, ch;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (ch === "β") out += beta === "b" ? "b" : "v";
      else out += GR[ch] || ch;
    }
    return out;
  }
  function nameBag(p) {
    var bag = [];
    if (!p) return bag;
    if (typeof p.name === "string") bag.push(p.name);
    else if (p.name) Object.keys(p.name).forEach(function (k) { bag.push(p.name[k]); });
    return bag.concat(p.aliases || []);
  }
  function matches(p, q) {
    if (!q || String(q).trim().length < 2) return false;
    var tokens = fold(q).split(/\s+/).filter(Boolean);
    if (!tokens.length) return false;
    var raw = nameBag(p);
    var bag = [];
    raw.forEach(function (s) { bag.push(fold(s, "v")); bag.push(fold(s, "b")); });
    return tokens.every(function (tok) {
      var alt = fold(tok, "b");
      return bag.some(function (f) {
        return f.indexOf(tok) >= 0 || f.indexOf(alt) >= 0 || (tok.length >= 4 && f.length >= 3 && (tok.indexOf(f) >= 0 || alt.indexOf(f) >= 0));
      });
    });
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
  function chosenClock() {
    var live = athens();
    if (!whenDate || !whenTime) return live;
    return { date: whenDate, minutes: toMin(whenTime) };
  }
  function scheduleFor(dateStr) {
    var best = null;
    (data.schedules || []).forEach(function (s) {
      if (s.validFrom && s.validFrom <= dateStr && (!best || s.validFrom > best.validFrom)) best = s;
    });
    return best;
  }
  function schedule() {
    return scheduleFor(chosenClock().date);
  }
  function cityTimes(dateStr, dirId, onlyTherma) {
    var sch = scheduleFor(dateStr);
    var list = (sch && sch.departures && sch.departures[dirId]) || [];
    if (dirId === "nisyros-out" && athensWeekday(dateStr) === "sun") list = [];
    if (dirId === "nisyros-back") list = [];
    return list.map(asTime).filter(function (item) { return !onlyTherma || item.therma; }).map(function (item) { return item.t; });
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
    return hubFor(originId, "from", null, true) || hubFor(originId, "from", null, false) || "akteon";
  }
  function lineRuns(line, dateStr) {
    var sch = scheduleFor(dateStr || chosenClock().date);
    var dep = (sch && sch.departures) || {};
    return line.directions.some(function (d) { return (dep[d.id] || []).length > 0; });
  }
  function lineStatus(line, dateStr) {
    if (lineRuns(line, dateStr)) return "";
    return line.status || "unconfirmed";
  }
  function stopRuns(id, dateStr) {
    return linesThrough(id).some(function (l) { return lineRuns(l, dateStr); });
  }
  function sameLine(a, b, dateStr, onlyRunning) {
    var i, line, d, later = [];
    for (i = 0; i < data.lines.length; i++) {
      line = data.lines[i];
      if (!lineRuns(line, dateStr)) { later.push(line); continue; }
      d = directionOf(line, a, b);
      if (d) return { line: line, dir: d };
    }
    if (onlyRunning) return null;
    for (i = 0; i < later.length; i++) {
      d = directionOf(later[i], a, b);
      if (d) return { line: later[i], dir: d };
    }
    return null;
  }
  function hubFor(id, role, dateStr, onlyRunning) {
    var hubs = ["akteon", "dolphin"], i, h;
    for (i = 0; i < hubs.length; i++) {
      h = hubs[i];
      if (id === h) return h;
      if (role === "from" ? sameLine(id, h, dateStr, onlyRunning) : sameLine(h, id, dateStr, onlyRunning)) return h;
    }
    return "";
  }
  function cityPlan(fromUse, toUse, dateStr, onlyRunning) {
    var direct = sameLine(fromUse, toUse, dateStr, onlyRunning);
    if (direct) return [{ line: direct.line, dir: direct.dir, from: fromUse, to: toUse }];
    var townA = hubFor(fromUse, "from", dateStr, onlyRunning);
    var townB = hubFor(toUse, "to", dateStr, onlyRunning);
    if (!townA || !townB) return null;
    var legs = [], l1, l2;
    if (townA !== fromUse) {
      l1 = sameLine(fromUse, townA, dateStr, onlyRunning);
      if (!l1) return null;
      legs.push({ line: l1.line, dir: l1.dir, from: fromUse, to: townA });
    }
    if (townB !== toUse) {
      l2 = sameLine(townB, toUse, dateStr, onlyRunning);
      if (!l2) return null;
      legs.push({ line: l2.line, dir: l2.dir, from: townB, to: toUse });
    }
    return legs.length ? legs : null;
  }
  function legTimes(dirId, onlyTherma) {
    var sch = schedule();
    var list = (sch && sch.departures && sch.departures[dirId]) || [];
    return list.map(asTime).filter(function (item) { return !onlyTherma || item.therma; });
  }
  function splitToday(times) {
    var now = chosenClock().minutes;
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
  function catalog() {
    return (data.places || []).concat(data.hotels || []);
  }
  function nearestPlace(lat, lng, max) {
    var best = null, bestD = max;
    catalog().forEach(function (p) {
      if (p.lat == null || p.lng == null) return;
      var d = hav({ lat: lat, lng: lng }, { lat: p.lat, lng: p.lng });
      if (d <= bestD) { best = p; bestD = d; }
    });
    return best;
  }
  function nearestStop(lat, lng) {
    var best = null, run = null, seen = {};
    data.lines.forEach(function (line) {
      line.directions.forEach(function (d) {
        d.stops.forEach(function (id) {
          if (seen[id]) return;
          seen[id] = 1;
          var p = place(id);
          if (!p || p.lat == null) return;
          var dist = hav({ lat: lat, lng: lng }, { lat: p.lat, lng: p.lng });
          if (!best || dist < best.meters) best = { stop: p, meters: dist };
          if ((!run || dist < run.meters) && stopRuns(id)) run = { stop: p, meters: dist };
        });
      });
    });
    if (best && run && run !== best && !stopRuns(best.stop.id) && run.meters <= 800) return run;
    return best;
  }
  function walkMin(meters) {
    var n = Math.round(meters * 1.3 / 80);
    return n < 1 ? 1 : n;
  }
  function anchor(id) {
    var p = place(id);
    if (!p) return { id: id, raw: id, far: true };
    if ((p.thermaOnly || id === "therma") && !lineById("5")) return { id: "michelangelo", raw: id, thermaOnly: true, far: false };
    if (linesThrough(id).length) return { id: id, raw: id, far: false };
    if (p.lat == null) return { raw: id, far: true };
    var near = nearestStop(p.lat, p.lng);
    if (!near || near.meters > 1500) return { raw: id, far: true, ktel: true };
    if (p.ktelLines && p.ktelLines.length) return { id: near.stop.id, raw: id, far: false, ktelLines: p.ktelLines, walk: { stop: near.stop, min: walkMin(near.meters) } };
    return { id: near.stop.id, raw: id, far: false, walk: { stop: near.stop, min: walkMin(near.meters) } };
  }
  function fillWalk(w) {
    return tx("walk").replace("{stop}", pname(w.stop)).replace("{min}", String(w.min));
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function gmapsPoint(p) {
    return "https://www.google.com/maps/search/?api=1&query=" + p.lat + "," + p.lng;
  }
  function applePoint(p) {
    return "https://maps.apple.com/?ll=" + p.lat + "," + p.lng + "&q=" + encodeURIComponent(pname(p));
  }
  function ext(href, text, ghost) {
    var a = el("a", "bus-btn small" + (ghost ? " ghost" : ""), text);
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }
  function mapLogo(kind) {
    var img = document.createElement("img");
    img.className = "map-logo";
    img.src = kind === "apple" ? "img/icons/apple-maps.png" : "img/icons/google-maps.png";
    img.alt = kind === "apple" ? "Apple" : "Google";
    img.width = 24;
    img.height = 24;
    return img;
  }
  function mapBtn(href, kind, label, walking) {
    var a = document.createElement("a");
    a.className = "bus-btn map-btn";
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener";
    var shown = walking ? tx("walkLbl") : label;
    a.title = walking ? (shown + ", " + label) : label;
    a.setAttribute("aria-label", a.title);
    if (walking) a.insertAdjacentHTML("beforeend", '<svg class="walk" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="13.2" cy="4.2" r="1.7" fill="#12393b"/><path fill="#12393b" d="M12.6 7.1 10.2 9.7 7.8 10.9l-.9 3.4h1.9l.5-1.8 1.7-.9.8 2-2.1 4 1.7.9 2.4-4.3 1.4 1.3V20h1.8v-4.8l-1.9-1.9 1-3c.2-.6-.1-1.2-.6-1.4l-2.9-1.1z"/></svg>');
    a.appendChild(mapLogo(kind));
    var text = document.createElement("span");
    text.className = "map-label";
    text.textContent = shown;
    a.appendChild(text);
    return a;
  }
  function mapPair(gHref, aHref, walking) {
    var row = el("div", "bus-maps");
    row.appendChild(mapBtn(gHref, "google", tx("brandGoogle"), walking));
    row.appendChild(mapBtn(aHref, "apple", tx("brandApple"), walking));
    return row;
  }
  function maps(p) {
    if (!p || p.lat == null || p.lng == null) return null;
    return mapPair(gmapsPoint(p), applePoint(p), false);
  }
  function placeLabel(p) {
    if (!p) return "";
    var names = [pname(p)];
    var seen = {};
    seen[names[0]] = 1;
    var extras = [];
    (data.places || []).forEach(function (o) {
      if (!o || o.id === p.id || o.lat == null || o.type === "hotel") return;
      var d = hav(p, o);
      if (d > 0 && d <= 220) extras.push({ d: d, n: pname(o) });
    });
    extras.sort(function (a, b) { return a.d - b.d; });
    extras.forEach(function (e) {
      if (names.length < 3 && !seen[e.n]) { names.push(e.n); seen[e.n] = 1; }
    });
    return tx("byPlace").replace("{places}", names.join(" / "));
  }
  function stopBlock(label, p) {
    var box = el("div", "bus-stop");
    box.appendChild(el("p", "bus-label", label));
    if (!p) return box;
    if (p.lat != null) {
      var link = el("a", "bus-stop-link", placeLabel(p));
      link.href = gmapsPoint(p);
      link.target = "_blank";
      link.rel = "noopener";
      box.appendChild(link);
    } else {
      box.appendChild(el("p", "bus-board", pname(p)));
    }
    if (p.osmStreet) box.appendChild(el("p", "bus-street", p.osmStreet));
    var m = maps(p);
    if (m) box.appendChild(m);
    return box;
  }
  function walkButtons(fromP, toP) {
    if (!fromP || !toP || fromP.lat == null || toP.lat == null) return null;
    if (fromP.id === toP.id) return null;
    var box = el("div", "bus-walkbox");
    box.appendChild(el("p", "bus-walk", tx("walkLeg").replace("{from}", placeLabel(fromP)).replace("{to}", placeLabel(toP))));
    box.appendChild(walkButtonsSimple(fromP, toP));
    return box;
  }
  function timeRow(item, big) {
    var row = el("div", big ? "bus-next" : "bus-time");
    row.appendChild(el("span", "", showTime(item.t)));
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
    if (onlyTherma && !times.length) {
      box.appendChild(el("p", "bus-none", tx("thermaNone")));
      return box;
    }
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
  function renderLeg(title, line, dir, boardId, exitId, onlyTherma, walkFrom, walkTo) {
    var card = el("section", "bus-card");
    card.style.borderTopColor = line.color;
    card.appendChild(el("p", "bus-line", tx("line") + " " + displayLineNumber(line)));
    card.appendChild(el("h2", "", title));
    var board = place(boardId);
    var exit = place(exitId);
    if (walkFrom) {
      var w1 = walkButtons(walkFrom, board);
      if (w1) card.appendChild(w1);
    }
    card.appendChild(stopBlock(tx("board"), board));
    if (exit && exitId !== boardId) card.appendChild(stopBlock(tx("exit"), exit));
    if (walkTo) {
      var w2 = walkButtons(exit, walkTo);
      if (w2) card.appendChild(w2);
    }
    card.appendChild(renderTimes(dir, onlyTherma));
    var backId = dir.id.indexOf("-out") >= 0 ? dir.id.replace("-out", "-back") : dir.id.replace("-back", "-out");
    var back = legTimes(backId, false);
    if (back.length) card.appendChild(el("p", "bus-last", tx("last") + ": " + back[back.length - 1].t));
    var tv = travel(line);
    if (tv) card.appendChild(el("p", "", tv));
    card.appendChild(el("p", "bus-price", tx("price")));
    return card;
  }
  function beachIcon() {
    var s = document.createElement("span");
    s.className = "bus-beach";
    s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 17c1.4-1 2.6-1 4 0s2.6 1 4 0 2.6-1 4 0 2.6 1 4 0V20H3z"/><path fill="currentColor" d="M12 3.2 13.1 8h5.2l-4.2 3 1.6 5-4.7-3.2L6.3 16l1.6-5-4.2-3h5.2z"/></svg>';
    return s;
  }
  function loadRoutes() {
    if (routeData) return Promise.resolve(routeData);
    if (routePromise) return routePromise;
    routePromise = fetch("data/bus/routes.json?v=2").then(function (r) { return r.json(); }).then(function (j) {
      routeData = j || {};
      return routeData;
    }).catch(function () { routeData = {}; return routeData; });
    return routePromise;
  }
  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (loadLeaflet.p) return loadLeaflet.p;
    loadLeaflet.p = new Promise(function (ok, fail) {
      if (!document.querySelector("link[data-hk-leaflet]")) {
        var css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        css.setAttribute("data-hk-leaflet", "1");
        document.head.appendChild(css);
      }
      var s = document.createElement("script");
      s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      s.onload = function () { ok(window.L); };
      s.onerror = fail;
      document.head.appendChild(s);
    });
    return loadLeaflet.p;
  }
  function nearestIdx(points, p) {
    var best = 0, bestD = 1e12, i, d;
    for (i = 0; i < points.length; i++) {
      d = hav(p, { lat: points[i][0], lng: points[i][1] });
      if (d < bestD) { bestD = d; best = i; }
    }
    return { i: best, d: bestD };
  }
  function sliceGeom(points, a, b) {
    if (!points || !a || !b || a.lat == null || b.lat == null) return null;
    var ia = nearestIdx(points, a), ib = nearestIdx(points, b);
    if (ia.d > 450 || ib.d > 450) return null;
    var n = points.length;
    function gap(a, b) { return hav({ lat: a[0], lng: a[1] }, { lat: b[0], lng: b[1] }); }
    if (gap(points[0], points[n - 1]) > 400) {
      var lo = Math.min(ia.i, ib.i), hi = Math.max(ia.i, ib.i);
      var seg = points.slice(lo, hi + 1);
      return ia.i <= ib.i ? seg : seg.slice().reverse();
    }
    function arc(from, to) {
      if (from <= to) return points.slice(from, to + 1);
      return points.slice(from).concat(points.slice(0, to + 1));
    }
    var one = arc(ia.i, ib.i);
    var two = arc(ib.i, ia.i).slice().reverse();
    return one.length <= two.length ? one : two;
  }
  function stopPoints(dir, fromId, toId) {
    var i = dir.stops.indexOf(fromId), j = dir.stops.indexOf(toId), k, p, out = [];
    if (i < 0 || j < 0 || i > j) return out;
    for (k = i; k <= j; k++) {
      p = place(dir.stops[k]);
      if (p && p.lat != null) out.push([p.lat, p.lng]);
    }
    return out;
  }
  var ktelGeomCache = {};
  function ktelRoad(h) {
    var id = (h.line && h.line.id) || "", m = /^kos-(.+)$/.exec(id);
    var key = m ? m[1] : (id === "airport-kefalos" ? "kefalos" : (id === "airport-kardamena" ? "kardamena" : null));
    /* Mastichari en Antimachia hebben geen eigen bus: de Kefalos-bus rijdt erdoor, dus de kaartlijn is die van Kefalos. */
    if (key === "mastichari" || key === "antimachia") key = "kefalos";
    var enc = key && MAP_ROUTES.ktelLines[key];
    if (!enc || !h.board || !h.exit || h.board.lat == null || h.exit.lat == null) return null;
    var pts = ktelGeomCache[key] || (ktelGeomCache[key] = decodePoly(enc));
    var a = nearestIdx(pts, h.board), b = nearestIdx(pts, h.exit);
    if (a.d > 600 || b.d > 600) return null;
    if (a.i > b.i && MAP_ROUTES.ktelBack && MAP_ROUTES.ktelBack[key]) {
      /* Terugweg: rotondes worden tegen de klok in gereden, dus een eigen lijn voor de terugrit. */
      var bk = ktelGeomCache["back-" + key];
      if (!bk) {
        var bp = decodePoly(MAP_ROUTES.ktelBack[key]), last = bp[bp.length - 1];
        var ei = nearestIdx(pts, { lat: last[0], lng: last[1] }).i; bk = ktelGeomCache["back-" + key] = ei === 0 ? bp : bp.concat(pts.slice(0, ei + 1).reverse());
      }
      var ba = nearestIdx(bk, h.board), bb = nearestIdx(bk, h.exit);
      if (ba.d <= 600 && bb.d <= 600 && ba.i <= bb.i) { var bs = bk.slice(ba.i, bb.i + 1); if (bs.length >= 2) return bs; }
    }
    var seg = a.i <= b.i ? pts.slice(a.i, b.i + 1) : pts.slice(b.i, a.i + 1).reverse();
    return seg.length >= 2 ? seg : null;
  }
  function wireMapTouch(map, holder) {
    map.dragging.disable();
    var container = map.getContainer();
    container.style.touchAction = "pan-y pinch-zoom";
    var hintAt = 0;
    var hintTimer = 0;
    function count(e) { return (e.touches && e.touches.length) || 0; }
    function hint() {
      var now = Date.now();
      if (now - hintAt < 3500) return;
      hintAt = now;
      var tip = holder.querySelector(".map-hint");
      if (!tip) {
        tip = el("div", "map-hint");
        holder.appendChild(tip);
      }
      tip.textContent = tx("mapFingers");
      tip.classList.add("on");
      clearTimeout(hintTimer);
      hintTimer = setTimeout(function () { tip.classList.remove("on"); }, 1600);
    }
    container.addEventListener("touchstart", function (e) {
      if (count(e) >= 2) map.dragging.enable();
      else map.dragging.disable();
    }, { passive: true });
    container.addEventListener("touchmove", function (e) {
      if (count(e) >= 2) map.dragging.enable();
      else {
        map.dragging.disable();
        if (count(e) === 1) hint();
      }
    }, { passive: true });
    container.addEventListener("touchend", function (e) {
      if (count(e) < 2) map.dragging.disable();
    }, { passive: true });
    container.addEventListener("touchcancel", function () { map.dragging.disable(); }, { passive: true });
  }
  var NIS_INFO = {
    "nisyros-mandraki": {
      label: { nl: "Mandraki (Haven)", de: "Mandraki (Hafen)", en: "Mandraki (Harbour)", it: "Mandraki (Porto)", tr: "Mandraki (Liman)", es: "Mandraki (Puerto)" },
      sub: { nl: "Aankomsthaven van de boten & hoofdstad", de: "Ankunftshafen der Boote & Hauptort", en: "Arrival harbour for boats & main town", it: "Porto di arrivo delle barche e centro principale", tr: "Teknelerin yanaştığı liman ve merkez", es: "Puerto de llegada de los barcos y capital" },
      pref: [[0,-1], [-1,-1], [-1,0], [0,1], [-1,1], [1,-1], [1,0], [1,1]]
    },
    "nisyros-pali": {
      label: { nl: "Pali", de: "Pali", en: "Pali", it: "Pali", tr: "Pali", es: "Pali" },
      sub: { nl: "Rustig vissersdorp aan het strand", de: "Ruhiges Fischerdorf am Strand", en: "Quiet fishing village by the beach", it: "Tranquillo villaggio di pescatori sulla spiaggia", tr: "Sahilde sakin bir balıkçı köyü", es: "Tranquilo pueblo de pescadores junto a la playa" },
      pref: [[1,-1], [0,-1], [1,0], [-1,-1], [1,1], [0,1], [-1,0], [-1,1]]
    },
    "nisyros-emporios": {
      label: { nl: "Emporios", de: "Emporios", en: "Emporios", it: "Emporios", tr: "Emporios", es: "Emporios" },
      sub: { nl: "Bergdorp met uitzicht op de krater", de: "Bergdorf mit Blick auf den Krater", en: "Mountain village overlooking the crater", it: "Villaggio di montagna con vista sul cratere", tr: "Kratere bakan dağ köyü", es: "Pueblo de montaña con vistas al cráter" },
      pref: [[1,0], [1,-1], [1,1], [-1,0], [-1,-1], [-1,1], [0,-1], [0,1]]
    },
    "nisyros-nikia": {
      label: { nl: "Nikia", de: "Nikia", en: "Nikia", it: "Nikia", tr: "Nikia", es: "Nikia" },
      sub: { nl: "Wit kraterdorp met mozaïekplein", de: "Weißes Kraterdorf mit Mosaikplatz", en: "White village on the crater with a mosaic square", it: "Villaggio bianco sul cratere con piazza a mosaico", tr: "Krater kenarında mozaik meydanlı beyaz köy", es: "Pueblo blanco junto al cráter con plaza de mosaico" },
      pref: [[0,1], [1,1], [1,0], [-1,1], [-1,0], [1,-1], [0,-1], [-1,-1]]
    },
    "nisyros-stefanos": {
      label: { nl: "Nisyros Vulkaan", de: "Nisyros Vulkan", en: "Nisyros Volcano", it: "Vulcano Nisyros", tr: "Nisyros Volkanı", es: "Volcán de Nisyros" },
      sub: { nl: "Actieve vulkaankrater (entree €5 bij het loket)", de: "Aktiver Vulkankrater (Eintritt €5 an der Kasse)", en: "Active volcanic crater (€5 admission at the ticket office)", it: "Cratere vulcanico attivo (ingresso €5 alla biglietteria)", tr: "Aktif volkan krateri (giriş €5, gişede)", es: "Cráter volcánico activo (entrada €5 en la taquilla)" },
      pref: [[-1,0], [-1,1], [-1,-1], [0,1], [0,-1], [1,1], [1,0], [1,-1]]
    }
  };
  function nisInfo(p, field) {
    if (!p || !p.id || !NIS_INFO[p.id]) return "";
    var d = NIS_INFO[p.id][field];
    return d[langCode()] || d.nl;
  }
  function nisPopup(p) {
    var box = el("div", "hkmap-pop");
    box.appendChild(el("p", "hkmap-pop-name", pname(p)));
    box.appendChild(el("p", "nis-pop-sub", nisInfo(p, "sub")));
    return box;
  }
  function attachNisLabels(L, map, getIds, getRoutes, openPopup) {
    if (!map.getPane("nisLabels")) {
      map.createPane("nisLabels").style.zIndex = "620";
      map.createPane("nisLeaders").style.zIndex = "610";
      map.getPane("nisLeaders").style.pointerEvents = "none";
    }
    var layer = L.layerGroup().addTo(map);
    var leaders = L.layerGroup().addTo(map);
    var items = {};
    var pending = false;
    function overlap(a, b) {
      var w = Math.min(a.r, b.r) - Math.max(a.l, b.l);
      var h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
      return w > 0 && h > 0 ? w * h : 0;
    }
    function inside(p, r, pad) {
      pad = pad || 0;
      return p.x >= r.l - pad && p.x <= r.r + pad && p.y >= r.t - pad && p.y <= r.b + pad;
    }
    function sync() {
      var ids = getIds();
      var changed = Object.keys(items).join(",") !== ids.join(",");
      if (changed) {
        layer.clearLayers();
        items = {};
        ids.forEach(function (id) {
          var p = place(id);
          if (!p || !NIS_INFO[id]) return;
          var node = el("span", "nis-label" + (id === "nisyros-stefanos" ? " volc" : ""), nisInfo(p, "label"));
          node.setAttribute("data-nis-label", id);
          var icon = L.divIcon({ className: "nis-label-wrap", html: "", iconSize: [0, 0], iconAnchor: [0, 0] });
          var m = L.marker([p.lat, p.lng], { icon: icon, pane: "nisLabels", interactive: true, keyboard: false, zIndexOffset: 700 });
          m.on("add", function () { var e = m.getElement(); if (e) e.appendChild(node); });
          m.on("click", function () { openPopup(id, p); });
          layer.addLayer(m);
          items[id] = { id: id, p: p, marker: m, node: node };
        });
      }
      layout();
    }
    function layout() {
      pending = false;
      var container = map.getContainer();
      if (!container || !container.clientWidth || !container.clientHeight) return;
      var size = map.getSize();
      var base = container.getBoundingClientRect();
      var controls = [];
      container.querySelectorAll(".leaflet-control, .leaflet-top, .leaflet-bottom").forEach(function (c) {
        if (!c.classList.contains("leaflet-control")) return;
        var r = c.getBoundingClientRect();
        if (r.width && r.height) controls.push({ l: r.left-base.left, t: r.top-base.top, r: r.right-base.left, b: r.bottom-base.top });
      });
      var outer = container.closest(".hkmap-stage");
      if (outer) outer.querySelectorAll(".hkmap-lbtn, .hkmap-mine").forEach(function (c) {
        var r = c.getBoundingClientRect();
        if (r.width && r.height) controls.push({ l: r.left-base.left, t: r.top-base.top, r: r.right-base.left, b: r.bottom-base.top });
      });
      var markers = [];
      container.querySelectorAll(".leaflet-marker-icon .hkmap-chip, .leaflet-marker-icon .hkmap-pin-dot, path.leaflet-interactive").forEach(function (e) {
        if (e.matches("path") && !e.classList.contains("nis-trip-marker")) return;
        var r = e.getBoundingClientRect();
        if (r.width && r.height) markers.push({ l: r.left-base.left-2, t: r.top-base.top-2, r: r.right-base.left+2, b: r.bottom-base.top+2 });
      });
      var samples = [];
      (getRoutes() || []).forEach(function (pts) {
        for (var i = 0; i < pts.length; i++) {
          var a = map.latLngToContainerPoint(pts[i]);
          if (!i) { samples.push(a); continue; }
          var prev = map.latLngToContainerPoint(pts[i-1]);
          var n = Math.max(1, Math.ceil(Math.hypot(a.x-prev.x, a.y-prev.y) / 4));
          for (var j = 1; j <= n; j++) samples.push({ x: prev.x + (a.x-prev.x)*j/n, y: prev.y + (a.y-prev.y)*j/n });
        }
      });
      var placed = [];
      leaders.clearLayers();
      var order = ["nisyros-pali", "nisyros-emporios", "nisyros-stefanos", "nisyros-nikia", "nisyros-mandraki"];
      order.forEach(function (id) {
        var it = items[id];
        if (!it) return;
        var c = map.latLngToContainerPoint([it.p.lat, it.p.lng]);
        if (c.x < 0 || c.y < 0 || c.x > size.x || c.y > size.y) {
          it.node.style.display = "none";
          return;
        }
        it.node.style.display = "block";
        var w = it.node.offsetWidth || 60, h = it.node.offsetHeight || 22;
        var best = null;
        var dirs = NIS_INFO[id].pref;
        var gaps = [15, 22, 30, 40, 52, 66, 82];
        gaps.forEach(function (gap) {
          dirs.forEach(function (d, di) {
            var shifts = [0, -0.5, 0.5];
            shifts.forEach(function (shift) {
              var x, y;
              if (d[0] > 0) x = c.x + gap;
              else if (d[0] < 0) x = c.x - gap - w;
              else x = c.x - w/2 + shift*w;
              if (d[1] > 0) y = c.y + gap;
              else if (d[1] < 0) y = c.y - gap - h;
              else y = c.y - h/2 + shift*h;
              if (d[0] && d[1]) {
                x = d[0] > 0 ? c.x + gap*0.65 : c.x - gap*0.65 - w;
                y = d[1] > 0 ? c.y + gap*0.65 : c.y - gap*0.65 - h;
                if (shift) x += shift * w * 0.5;
              }
              var r = { l:x, t:y, r:x+w, b:y+h };
              var area = w*h;
              var score = gap * 1.4 + di * 2.2 + Math.abs(shift)*5;
              var out = area - Math.max(0, Math.min(r.r,size.x-4)-Math.max(r.l,4)) * Math.max(0, Math.min(r.b,size.y-4)-Math.max(r.t,4));
              score += out * 30;
              placed.forEach(function (q) { score += overlap(r, {l:q.l-4,t:q.t-4,r:q.r+4,b:q.b+4}) * 30; });
              markers.forEach(function (q) { score += overlap(r,q) * 30; });
              controls.forEach(function (q) { score += overlap(r,q) * 30; });
              var hits = 0;
              for (var k=0;k<samples.length;k++) if (inside(samples[k],r,6)) hits++;
              score += hits * 90;
              if (!best || score < best.score) best = { score:score, r:r };
            });
          });
        });
        var r = best.r;
        placed.push(r);
        it.node.style.left = Math.round(r.l-c.x) + "px";
        it.node.style.top = Math.round(r.t-c.y) + "px";
        var nx = Math.max(r.l, Math.min(c.x, r.r));
        var ny = Math.max(r.t, Math.min(c.y, r.b));
        var dist = Math.hypot(nx-c.x, ny-c.y);
        if (dist > 34) {
          var start = L.point(c.x + (nx-c.x)*12/dist, c.y + (ny-c.y)*12/dist);
          L.polyline([map.containerPointToLatLng(start), map.containerPointToLatLng([nx,ny])], { pane:"nisLeaders", color:"#33312b", weight:1.5, opacity:1, interactive:false }).addTo(leaders);
        }
      });
    }
    function schedule() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(layout);
    }
    map.on("moveend zoomend resize", schedule);
    return { sync:sync, layout:layout, schedule:schedule };
  }

  function buildMap(legs, origin, dest, walks) {
    var box = el("div", "bus-mapwrap");
    var isNisTrip = (legs || []).some(function (l) { return l.line && (l.line.id === "nisyros" || l.line.id === "nisyros-vulkaan"); });
    var holder = el("div", "bus-map" + (isNisTrip ? " nis-trip-map" : ""));
    holder.setAttribute("role", "img");
    box.appendChild(holder);
    var note = el("p", "bus-note", "");
    box.appendChild(note);
    Promise.all([loadLeaflet(), loadRoutes()]).then(function (res) {
      var L = res[0];
      if (!holder.isConnected) return;
      var touchOnly = window.matchMedia("(pointer: coarse)").matches && !window.matchMedia("(pointer: fine)").matches;
      var map = L.map(holder, { scrollWheelZoom: false, dragging: !touchOnly, touchZoom: true });
      holder.style.setProperty("touch-action", "pan-y pinch-zoom", "important");
      if (touchOnly) wireMapTouch(map, holder);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "&copy; OpenStreetMap"
      }).addTo(map);
      var bounds = [];
      var approx = false;
      function add(lat, lng) { if (lat != null) bounds.push([lat, lng]); }
      (legs || []).forEach(function (leg) {
        if (leg.straight && leg.straight.length >= 2) {
          L.polyline(leg.straight, { color: "#c62828", weight: 5 }).addTo(map);
          leg.straight.forEach(function (p) { add(p[0], p[1]); });
          return;
        }
        var a = place(leg.board), b = place(leg.exit);
        if (!leg.line) return;
        var geom = routeData && routeData[leg.line.id];
        var sliced = geom && geom.real && geom.points ? sliceGeom(geom.points, a, b) : null;
        var pts = sliced;
        if (!pts || pts.length < 2) {
          approx = true;
          pts = stopPoints(leg.dir, leg.board, leg.exit);
        }
        var nisLine = leg.line.id === "nisyros" || leg.line.id === "nisyros-vulkaan";
        if (pts.length >= 2) {
          if (leg.line.id === "nisyros-vulkaan") {
            L.polyline(pts, { color: "#1c1b18", weight: 8, opacity: 1, lineCap: "butt", lineJoin: "round", dashArray: "8, 7", interactive: false }).addTo(map);
            L.polyline(pts, { color: "#f57c00", weight: 5.5, opacity: 1, lineCap: "butt", lineJoin: "round", dashArray: "8, 7" }).addTo(map);
          } else if (leg.line.id === "nisyros") {
            L.polyline(pts, { color: "#0d47a1", weight: 5.5, opacity: 1, lineJoin: "round", lineCap: "round" }).addTo(map);
          } else {
            L.polyline(pts, { color: "#c62828", weight: 5 }).addTo(map);
          }
          pts.forEach(function (p) { add(p[0], p[1]); });
        }
        [a, b].forEach(function (p) {
          if (!p || p.lat == null) return;
          var stopStyle = nisLine ? { radius: 7, color: leg.line.id === "nisyros" ? "#fff" : "#1c1b18", weight: 2, fillColor: leg.line.id === "nisyros" ? "#0d47a1" : "#f57c00", fillOpacity: 1 } : { radius: 7, color: "#fff", weight: 2, fillColor: "#1f8f93", fillOpacity: 1 };
          if (nisLine) {
            stopStyle.className = "nis-trip-marker";
            var nisMarker = L.circleMarker([p.lat, p.lng], stopStyle).addTo(map);
            if (NIS_INFO[p.id]) nisMarker.bindPopup(function () { return nisPopup(p); }, { minWidth:180, maxWidth:260 });
          } else L.circleMarker([p.lat, p.lng], stopStyle).bindTooltip(pname(p)).addTo(map);
          add(p.lat, p.lng);
        });
      });
      if (legs && legs.length) note.textContent = approx ? tx("routeApprox") : tx("routeReal");
      function mark(p, fill) {
        if (!p || p.lat == null) return;
        var nisLeg = (legs || []).filter(function (l) { return l.line && (l.line.id === "nisyros" || l.line.id === "nisyros-vulkaan"); })[0];
        if (nisLeg) {
          var nv = nisLeg.line.id === "nisyros-vulkaan";
          var nisEnd = L.circleMarker([p.lat, p.lng], { radius: 8, color: nv ? "#1c1b18" : "#fff", weight: 2.5, fillColor: nv ? "#f57c00" : "#0d47a1", fillOpacity: 1, dashArray: nv ? "4 2" : null, className:"nis-trip-marker" }).addTo(map);
          if (NIS_INFO[p.id]) nisEnd.bindPopup(function () { return nisPopup(p); }, { minWidth:180, maxWidth:260 });
          add(p.lat, p.lng);
          return;
        }
        L.circleMarker([p.lat, p.lng], { radius: 8, color: "#fff", weight: 2, fillColor: fill, fillOpacity: 1 }).bindTooltip(pname(p)).addTo(map);
        add(p.lat, p.lng);
      }
      if (dest) mark(dest, "#c47b2b");
      if (origin) mark(origin, "#8a6d55");
      function dash(a, b) {
        if (!a || !b || a.lat == null || b.lat == null || a.id === b.id) return;
        var straight = [[a.lat, a.lng], [b.lat, b.lng]];
        function draw(latlngs, isApprox) {
          L.polyline(latlngs, { color: "#2e7d32", weight: 3, dashArray: "7 9" }).addTo(map);
          if (isApprox && note.textContent.indexOf(tx("walkApprox")) < 0) {
            note.textContent = (note.textContent ? note.textContent + " " : "") + tx("walkApprox");
          }
        }
        fetch("https://router.project-osrm.org/route/v1/foot/" + a.lng + "," + a.lat + ";" + b.lng + "," + b.lat + "?overview=simplified&geometries=geojson").then(function (r) { return r.json(); }).then(function (j) {
          var c = j && j.routes && j.routes[0] && j.routes[0].geometry && j.routes[0].geometry.coordinates;
          if (!c || !c.length) { draw(straight, true); return; }
          draw(c.map(function (p) { return [p[1], p[0]]; }), false);
        }).catch(function () { draw(straight, true); });
      }
      (legs || []).forEach(function (leg) {
        var boardP = place(leg.board), exitP = place(leg.exit);
        if (leg.walkFrom && boardP && leg.walkFrom.id !== boardP.id) dash(leg.walkFrom, boardP);
        if (leg.walkTo && exitP && leg.walkTo.id !== exitP.id) dash(exitP, leg.walkTo);
      });
      (walks || []).forEach(function (w) {
        mark(w.from, "#1f8f93");
        mark(w.to, "#c47b2b");
        dash(w.from, w.to);
      });
      var nisTrip = (legs || []).filter(function (l) { return l.line && (l.line.id === "nisyros" || l.line.id === "nisyros-vulkaan"); })[0];
      if (nisTrip) {
        var nisIds = [];
        nisTrip.dir.stops.forEach(function (id) {
          var ia = nisTrip.dir.stops.indexOf(nisTrip.board), ib = nisTrip.dir.stops.indexOf(nisTrip.exit);
          var ix = nisTrip.dir.stops.indexOf(id);
          if (NIS_INFO[id] && ix >= Math.min(ia,ib) && ix <= Math.max(ia,ib)) nisIds.push(id);
        });
        var nvTrip = nisTrip.line.id === "nisyros-vulkaan";
        nisIds.forEach(function (id) {
          if (id === nisTrip.board || id === nisTrip.exit) return;
          var p = place(id);
          if (!p) return;
          L.circleMarker([p.lat,p.lng], { radius:5.5, color:nvTrip ? "#1c1b18" : "#fff", weight:2, fillColor:nvTrip ? "#f57c00" : "#0d47a1", fillOpacity:1, className:"nis-trip-marker" }).bindPopup(function () { return nisPopup(p); }, { minWidth:180, maxWidth:260 }).addTo(map);
          add(p.lat,p.lng);
        });
      }
      if (bounds.length) map.fitBounds(bounds, nisTrip ? { paddingTopLeft:[22,42], paddingBottomRight:[22,32] } : { padding: [16, 16] });
      else map.setView([36.89, 27.28], 11);
      var nisLabels = null;
      if (nisTrip) {
        nisLabels = attachNisLabels(L, map, function () {
          var ids = nisIds.slice();
          Object.keys(NIS_INFO).forEach(function (id) {
            if (ids.indexOf(id) >= 0) return;
            var p = place(id);
            if (!p) return;
            var pt = map.latLngToContainerPoint([p.lat,p.lng]), sz = map.getSize();
            if (pt.x >= 8 && pt.y >= 8 && pt.x <= sz.x-8 && pt.y <= sz.y-8) ids.push(id);
          });
          return ids;
        }, function () {
          var out = [];
          (legs || []).forEach(function (l) {
            if (!l.line) return;
            var g = routeData && routeData[l.line.id];
            var a = place(l.board), b = place(l.exit);
            if (g && g.points) {
              var pts = l.line.id === "nisyros" || l.line.id === "nisyros-vulkaan" ? sliceGeom(g.points,a,b) : null;
              if (pts) out.push(pts);
            } else if (l.straight) out.push(l.straight);
          });
          return out;
        }, function (id,p) {
          L.popup({ minWidth:180, maxWidth:260 }).setLatLng([p.lat,p.lng]).setContent(nisPopup(p)).openOn(map);
        });
        map.on("moveend", function () { nisLabels.sync(); });
        nisLabels.sync();
      }
      setTimeout(function () { map.invalidateSize(); if (nisLabels) nisLabels.sync(); }, 250);
    }).catch(function () {});
    return box;
  }
  function loadKtel() {
    if (ktelData) return Promise.resolve(ktelData);
    if (ktelPromise) return ktelPromise;
    ktelPromise = fetch("data/bus/ktel.json?v=29").then(function (r) { return r.json(); }).then(function (j) {
      ktelData = j || {};
      injectRouteStops(ktelData);
      return ktelData;
    }).catch(function () { ktelData = {}; return ktelData; });
    return ktelPromise;
  }
  /* Haltes uit de routeblokken (officieel of onofficieel) zijn ook te kiezen als start of bestemming: ze worden hier als gewone KTEL-haltes
     ("kr-<id>") toegevoegd aan de lijnen die er langs rijden (het routeblok van die lijn, plus "alsoLines" in de data). Er komen geen tijden bij:
     de planner toont de vertrektijden van de lijn zoals bij andere haltes onderweg (zie mergedOutTimes / mergedBackTimes). */
  function injectRouteStops(kd) {
    if (!kd || !kd.stops || !kd.lines) return;
    var byId = {};
    kd.lines.forEach(function (l) { byId[l.id] = l; });
    Object.keys(KTEL_ROUTE_KEY).forEach(function (rid) {
      var rb = kd[KTEL_ROUTE_KEY[rid]];
      if (!rb || !rb.stops) return;
      rb.stops.forEach(function (rs) {
        if (rs.lat == null || rs.lng == null) return;
        var id = "kr-" + rs.id;
        if (!kd.stops[id]) {
          kd.stops[id] = { lat: rs.lat, lng: rs.lng, plusCode: rs.plus, side: "out", routeOnly: true, place: true, pairIn: id, name: rs.name, aliases: rs.plus ? [String(rs.plus).toLowerCase()] : [] };
        }
        var ids = ["kos-" + rid].concat(rs.alsoLines || []);
        ids.forEach(function (lid) {
          var line = byId[lid];
          if (line && line.stops && line.stops.indexOf(id) < 0) line.stops.push(id);
        });
      });
    });
  }
  /* Kartbanen als bestemming via busplanner.html?to=kart-marmari of ?to=kart-kardamena. */
  function addKartPlaces() {
    var nameM = "Marmari Go Kart Center", nameK = "Kardamena's Go Kart";
    var marmari = { lat: 36.875034, lng: 27.164776 };
    var kardamena = { lat: 36.8142344, lng: 27.1715413 };
    if (ktelData && ktelData.stops && ktelData.lines && !ktelData.stops["kart-marmari"]) {
      ktelData.stops["kart-marmari"] = { lat: marmari.lat, lng: marmari.lng, side: "out", routeOnly: true, place: true, pairIn: "kart-marmari", name: { nl: nameM }, aliases: ["karten", "kartbaan marmari"] };
      ktelData.lines.forEach(function (l) {
        if ((l.id === "kos-kefalos" || l.id === "kos-kardamena") && l.stops && l.stops.indexOf("kart-marmari") < 0) l.stops.push("kart-marmari");
      });
    }
    if (!place("kart-marmari")) data.places.push({ id: "kart-marmari", type: "sight", lat: marmari.lat, lng: marmari.lng, name: { nl: nameM }, aliases: ["karten", "kartbaan marmari"], network: "ktel" });
    if (!place("kart-kardamena")) data.places.push({ id: "kart-kardamena", type: "sight", lat: kardamena.lat, lng: kardamena.lng, name: { nl: nameK }, aliases: ["karten", "kartbaan kardamena"], network: "ktel" });
  }

  function addKtelPlaces() {
    var stops = (ktelData && ktelData.stops) || {};
    Object.keys(stops).forEach(function (id) {
      var s = stops[id];
      if (!s || !s.place || s.lat == null) return;
      if (data.places.some(function (p) { return p.id === id; })) return;
      data.places.push({ id: id, lat: s.lat, lng: s.lng, name: s.name, aliases: (s.aliases || []).slice(), network: "ktel", plus: s.plusCode || s.plus });
    });
    addKartPlaces();
  }
  function ktelStop(id) {
    if (!ktelData || !ktelData.stops) return null;
    return ktelData.stops[id] || null;
  }
  function ktelEnd(id) {
    if (!ktelData) return null;
    if (id === "town" || id === "harbour" || id === "akteon" || id === "dolphin" || id === "kos-centrum") return "kos";
    var map = ktelData.placeMap || {};
    return map[id] || null;
  }
  function athensWeekday(dateStr) {
    var name = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Athens", weekday: "short" }).format(new Date(dateStr + "T12:00:00Z"));
    return { Mon: "mon", Tue: "tue", Wed: "wed", Thu: "thu", Fri: "fri", Sat: "sat", Sun: "sun" }[name] || "mon";
  }
  function ktelTimes(line, dateStr, dir) {
    var key = athensWeekday(dateStr);
    var block = line.times[key];
    if (!block && key !== "sat" && key !== "sun") block = line.times.weekdays;
    if (!block) return [];
    return (block[dir] || []).slice();
  }
  function stopInGroup(id, group) {
    if (id === group) return true;
    var s = ktelStop(id);
    return !!(s && s.group === group);
  }
  function outStopId(id) {
    var s = ktelStop(id);
    return s && s.side === "out" ? id : null;
  }
  function inStopId(id) {
    var s = ktelStop(id);
    return s && s.side === "in" ? id : null;
  }
  function townEnd(id) {
    if (id === "kos" || id === "town" || id === "harbour" || id === "akteon" || id === "dolphin" || id === "kos-centrum") return true;
    var end = ktelEnd(id);
    if (end) return end === "kos";
    var p = place(id), kos = ktelStop("kos");
    if (!p || p.lat == null || !kos) return false;
    return hav(p, kos) < 2000;
  }
  function inboundFor(id) {
    if (id === "lidl") return "in-64";
    var rs = ktelStop(id);
    if (rs && rs.side === "in") return id;
    if (rs && rs.pairIn) return rs.pairIn;
    var m = /^(?:out|in)-(\d+)$/.exec(String(id || ""));
    return m && ktelStop("in-" + m[1]) ? "in-" + m[1] : null;
  }
  function remainMin(stop) {
    var kos = ktelStop("kos");
    if (!stop || !kos) return 5;
    return Math.max(3, Math.round(hav(stop, kos) * 1.25 / 1000 / 40 * 60));
  }
  function westLineIds() {
    return { "kos-kefalos": 1, "kos-kardamena": 1, "kos-marmari": 1, "kos-zia": 1, "kos-antimachia": 1, "kos-tigaki": 1, "kos-pyli": 1, "kos-mastichari": 1, "kos-airport": 1 };
  }
  function linesPast(stopId) {
    var ids = westLineIds();
    return ((ktelData && ktelData.lines) || []).filter(function (l) {
      return ids[l.id] && l.stops && l.stops.indexOf(stopId) >= 0;
    });
  }
  function cheapestLine(lines) {
    var best = lines[0], i;
    for (i = 1; i < lines.length; i++) if (Number(lines[i].priceEUR) < Number(best.priceEUR)) best = lines[i];
    return best;
  }
  function mergedOutTimes(lines, dateStr, info, offset) {
    var seen = {}, out = [];
    offset = offset || 0;
    (lines || []).forEach(function (l) {
      if (l.validFrom && dateStr < l.validFrom) return;
      ktelTimes(l, dateStr, "out").forEach(function (t) {
        var at = fmtMin(toMin(t) + offset);
        if (!seen[at]) {
          seen[at] = 1;
          out.push(at);
          if (info) info[at] = { startTime: t, startPlace: "kos" };
        }
      });
    });
    out.sort(function (a, b) { return toMin(a) - toMin(b); });
    return out;
  }
  function startPlaceName(id) {
    if (ktelStop(id)) return pnameKtel(ktelStop(id));
    if (place(id)) return pname(place(id));
    return id || "";
  }
  function stopSentence(hop, time) {
    var info = hop && hop.stopInfo ? hop.stopInfo[time] : null;
    if (!info || !info.startTime || !hop.board) return "";
    return tx("ktelStopTime")
      .replace("{startTime}", showTime(info.startTime))
      .replace("{startPlace}", startPlaceName(info.startPlace))
      .replace("{estTime}", showTime(time))
      .replace("{stopName}", pname(hop.board));
  }
  function mergedBackTimes(lines, dateStr, stopId, info) {
    var seen = {}, out = [], remain = remainMin(ktelStop(stopId));
    (lines || []).forEach(function (l) {
      if (l.validFrom && dateStr < l.validFrom) return;
      var drive = Math.max(2, (l.toKosMin || 30) - remain);
      ktelTimes(l, dateStr, "back").forEach(function (t) {
        var at = fmtMin(toMin(t) + drive);
        if (!seen[at]) {
          seen[at] = 1;
          out.push(at);
          if (info) info[at] = { startTime: t, startPlace: l.to };
        }
      });
    });
    out.sort(function (a, b) { return toMin(a) - toMin(b); });
    return out;
  }
  function resolveKtelStop(group, line, placeObj, dir) {
    var ids = [];
    if (line && line.stops) line.stops.forEach(function (id) { if (stopInGroup(id, group)) ids.push(id); });
    if (group === "kos" && dir === "out" && line && line.stops) {
      line.stops.forEach(function (id) {
        var s = ktelStop(id);
        if (s && s.side === "out" && ids.indexOf(id) < 0) ids.push(id);
      });
    }
    if (group === "kos" && dir !== "out") {
      ids = ids.filter(function (id) {
        var s = ktelStop(id);
        return !(s && s.side === "out");
      });
    }
    if (!ids.length && ktelStop(group)) ids = [group];
    if (!ids.length) return null;
    if (ids.length === 1 || !placeObj || placeObj.lat == null) return ktelStop(ids[ids.length - 1]);
    var best = ids[0], bestD = 1e12, i, s, dist;
    for (i = 0; i < ids.length; i++) {
      s = ktelStop(ids[i]);
      if (!s || s.lat == null) continue;
      dist = hav(placeObj, s);
      if (dist < bestD) { bestD = dist; best = ids[i]; }
    }
    return ktelStop(best);
  }
  function legStop(leg, which, placeObj) {
    var explicit = which === "board" ? leg.boardId : leg.exitId;
    if (explicit) return ktelStop(explicit);
    var line = leg.line;
    var group = which === "board"
      ? (leg.dir === "out" ? line.from : line.to)
      : (leg.dir === "out" ? line.to : line.from);
    return resolveKtelStop(group, line, placeObj, leg.dir);
  }
  function findKtelLine(a, b) {
    var i, line, list = (ktelData && ktelData.lines) || [];
    for (i = 0; i < list.length; i++) {
      line = list[i];
      if (line.from === a && line.to === b) return { line: line, dir: "out" };
      if (line.from === b && line.to === a) return { line: line, dir: "back" };
    }
    return null;
  }
  function pvRouteId(id) {
    if (typeof pvExtra === "undefined" || !ktelData || !id) return id;
    var p = null;
    if (Object.prototype.hasOwnProperty.call(pvExtra, id)) p = pvExtra[id];
    else {
      var direct = place(id);
      if (direct && direct.pvMarket) p = direct;
    }
    if (!p || !pvValid(p)) return id;
    if (id === "lidl") return id;
    var ks = ktelData.stops || {};
    // Route intermediate stops themselves using their existing routing rules.
    if (ks[id] && ks[id].side) return id;
    if (townEnd(id)) return id;
    var mapped = (ktelData.placeMap || {})[id];
    if (mapped && ks[mapped] && !ks[mapped].side) return id;
    var near = nearestStop(Number(p.lat), Number(p.lng));
    if (near && near.meters <= 1500 && !(mapped && ks[mapped])) return id;
    var n = (mapped && ks[mapped]) ? { id: mapped } : pvNearestKtel(Number(p.lat), Number(p.lng));
    return n ? n.id : id;
  }
  function ktelRide(originId, destId) {
    var routedOrigin = pvRouteId(originId), routedDest = pvRouteId(destId);
    if (routedOrigin !== originId || routedDest !== destId) {
      var routed = ktelRide(routedOrigin, routedDest);
      if (routed) {
        routed.originId = originId;
        routed.destId = destId;
      }
      return routed;
    }
    if (originId === "kart-kardamena" || destId === "kart-kardamena") return null;
    var inId = townEnd(destId) && !outStopId(destId) && !inStopId(destId) && !(ktelStop(destId) || {}).exitOut ? inboundFor(originId) : null;
    if (inId) {
      var backPassing = linesPast(inId);
      if (!backPassing.length) backPassing = linesPast("out-" + inId.split("-")[1]);
      if (backPassing.length) return { legs: [{ line: cheapestLine(backPassing), dir: "back", merged: true, mergedLines: backPassing, boardId: inId, exitId: "kos" }], originId: originId, destId: destId };
    }
    if (originId === "lidl") originId = "out-64";
    if (destId === "lidl" && townEnd(originId)) destId = "out-64";
    var oOut = outStopId(originId);
    var dOut = outStopId(destId) || ((ktelStop(destId) || {}).exitOut || null);
    if (dOut) {
      var oStop = oOut ? ktelStop(oOut) : null;
      var dStop = ktelStop(dOut);
      if (oStop && dStop && oStop.lng <= dStop.lng) return null;
      var originEnd = oOut ? "kos" : ktelEnd(originId);
      if (originEnd && originEnd !== "kos") return null;
      var originPlace = place(originId);
      if (!oStop && originPlace && dStop && originPlace.lng != null && originPlace.lng < dStop.lng - 0.008) return null;
      if (!oStop && originPlace && dStop && originPlace.lat != null && hav(originPlace, dStop) < 350) return null;
      var passing = linesPast(dOut);
      if (!passing.length) return null;
      return { legs: [{ line: cheapestLine(passing), dir: "out", merged: true, mergedLines: passing, boardId: oOut || null, exitId: dOut }], originId: originId, destId: destId };
    }
    var a = oOut ? "kos" : ktelEnd(originId), b = ktelEnd(destId);
    if (!a && !b) return null;
    function nearestGroup(id, originSide) {
      if (townEnd(id)) return "kos";
      if (originSide) {
        var access = cityAccess(id);
        if (access && access.line) return "kos";
      }
      var p = place(id);
      if (!pvValid(p)) return null;
      var groups = ["kos", "airport", "kardamena", "tigaki", "zia", "mastichari", "marmari", "antimachia", "pyli"];
      var best = null, bestD = Infinity;
      Object.keys(ktelData.stops || {}).forEach(function (sid) {
        var st = ktelData.stops[sid];
        var group = st && st.group ? st.group : sid;
        if (groups.indexOf(group) < 0 && group !== "kefalos") return;
        var d = pvFastDistance(p, st);
        if (d < bestD) { bestD = d; best = group; }
      });
      return best;
    }
    if (!a) a = nearestGroup(originId, true);
    if (!b) b = nearestGroup(destId, false);
    if (!a || !b) return null;
    if (a === b) return null;
    var direct = findKtelLine(a, b);
    if (direct) return { legs: [direct], originId: originId, destId: destId };
    var first = findKtelLine(a, "kos");
    var second = findKtelLine("kos", b);
    if (a !== "kos" && b !== "kos" && first && second) return { legs: [first, second], originId: originId, destId: destId };
    return null;
  }
  function money(n) {
    var num = Number(n);
    var s = num % 1 === 0 ? String(num) : num.toFixed(2);
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    if (code === "en" || code === "tr") return s;
    return s.replace(".", ",");
  }
  function ktelSum(n) {
    var eur = money(n);
    var code = langCode();
    if (code === "de" || code === "es") return eur + " €";
    if (code === "en" || code === "tr") return "€" + eur;
    return "€ " + eur;
  }
  function renderKtel(root, ride, origin, dest) {
    var clock = chosenClock();
    ride.legs.forEach(function (leg, idx) {
      var line = leg.line;
      var card = el("section", "bus-card");
      card.style.borderTopColor = "#1f8f93";
      card.appendChild(el("p", "bus-line", "KTEL"));
      var fromGroup = leg.dir === "out" ? line.from : line.to;
      var toGroup = leg.dir === "out" ? line.to : line.from;
      var fromStop = legStop(leg, "board", origin);
      var toStop = legStop(leg, "exit", dest);
      card.appendChild(el("h2", "", (fromStop ? (fromStop.name.nl && pnameKtel(fromStop)) : "") + " " + tx("to") + " " + pnameKtel(toStop)));
      card.appendChild(el("p", "bus-price", tx("ktelPrice").replace("{eur}", money(line.priceEUR))));
      if (line.validFrom && clock.date < line.validFrom) {
        card.appendChild(el("p", "bus-none", tx("notYet").replace("{date}", line.validFrom.split("-").reverse().join("/"))));
      } else {
        var allGo = leg.merged ? mergedOutTimes(leg.mergedLines, clock.date) : ktelTimes(line, clock.date, leg.dir);
        var go = allGo.filter(function (t) { return toMin(t) >= clock.minutes; });
        var backDir = leg.dir === "out" ? "back" : "out";
        var allBack = ktelTimes(line, clock.date, backDir);
        var back = allBack.filter(function (t) { return toMin(t) >= clock.minutes; });
        if (!allGo.length && !allBack.length) {
          card.appendChild(el("p", "bus-none", tx("noTimes")));
        } else if (!allGo.length) {
          card.appendChild(el("p", "bus-none", tx("noDay")));
        } else if (!go.length) {
          card.appendChild(el("p", "bus-none", tx("nomore")));
        } else {
          card.appendChild(el("p", "bus-label", tx("next")));
          card.appendChild(el("div", "bus-next", showTime(go[0])));
          if (go.length > 1) {
            card.appendChild(el("p", "bus-label", tx("then")));
            go.slice(1, 4).forEach(function (t) { card.appendChild(el("div", "bus-time", showTime(t))); });
          }
        }
        if (back.length && !leg.merged) card.appendChild(el("p", "bus-last", tx("last") + ": " + showTime(back[back.length - 1])));
        else if (!leg.merged && allBack.length) card.appendChild(el("p", "bus-last", tx("last") + ": " + tx("nomore")));
        else if (!leg.merged) card.appendChild(el("p", "bus-last", tx("last") + ": " + tx("noDay")));
        if ((fromStop && fromStop.side === "out") || (toStop && toStop.side === "out")) card.appendChild(el("p", "bus-note", tx("ktelOut")));
      }
      var src = el("a", "bus-note", tx("timetable"));
      src.href = line.source;
      src.target = "_blank";
      src.rel = "noopener";
      card.appendChild(src);
      if (idx === 0) {
        var access = cityAccess(ride.originId);
        if (access && access.line) {
          root.appendChild(el("p", "bus-change", tx("viaCity")));
          root.appendChild(renderLeg(tx("leg") + " 1", access.line, access.dir, access.board, access.exit, false, origin, ktelAsPlace(fromStop)));
        }
      }
      card.appendChild(ktelStopBlock(tx("board"), fromStop, origin, null));
      card.appendChild(ktelStopBlock(tx("exit"), toStop, null, dest));
      root.appendChild(card);
    });
    var walks = [];
    ride.legs.forEach(function (leg) {
      var fromGroup = leg.dir === "out" ? leg.line.from : leg.line.to;
      var toGroup = leg.dir === "out" ? leg.line.to : leg.line.from;
      var board = ktelAsPlace(legStop(leg, "board", origin));
      var exit = ktelAsPlace(legStop(leg, "exit", dest));
      if (origin && board && origin.lat != null && board.lat != null && origin.id !== board.id) walks.push({ from: origin, to: board });
      if (dest && exit && dest.lat != null && exit.lat != null && dest.id !== exit.id) walks.push({ from: exit, to: dest });
    });
    root.appendChild(buildMap([], origin, dest, walks));
  }
  function pnameKtel(stop) {
    if (!stop) return "";
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return (stop.name && (stop.name[code] || stop.name.nl)) || "";
  }
  function ktelAsPlace(stop) {
    if (!stop) return null;
    var p = { id: "ktel-" + (stop.plus || stop.osmName || pnameKtel(stop)), lat: stop.lat, lng: stop.lng, name: stop.name };
    if (stop.side) p.side = stop.side;
    return p;
  }
  function ktelStopBlock(label, stop, walkFrom, walkTo) {
    var box = el("div", "bus-stop");
    box.appendChild(el("p", "bus-label", label));
    if (!stop) return box;
    if (stop.lat == null || stop.lng == null) {
      box.appendChild(el("p", "bus-board", pnameKtel(stop)));
      box.appendChild(el("p", "bus-unknown", tx("stopUnknown")));
      return box;
    }
    var asPlace = ktelAsPlace(stop);
    var link = el("a", "bus-stop-link", pnameKtel(stop));
    link.href = gmapsPoint(asPlace);
    link.target = "_blank";
    link.rel = "noopener";
    box.appendChild(link);
    var m = maps(asPlace);
    if (m) box.appendChild(m);
    if (walkFrom && walkFrom.lat != null && walkFrom.id !== asPlace.id) {
      var w = walkButtons(walkFrom, asPlace);
      if (w) box.appendChild(w);
    }
    if (walkTo && walkTo.lat != null && walkTo.id !== asPlace.id) {
      var w2 = walkButtons(asPlace, walkTo);
      if (w2) box.appendChild(w2);
    }
    return box;
  }
  function cityAccess(originId) {
    if (ktelEnd(originId)) return null;
    if (originId === "lidl" || /^(?:out|in)-\d+$/.test(String(originId || ""))) return null;
    var lines = linesThrough(originId).filter(function (l) { return lineRuns(l); });
    if (!lines.length) return null;
    var target = null;
    lines.forEach(function (l) {
      l.directions.forEach(function (d) {
        if (d.stops.indexOf("dolphin") >= 0) target = "dolphin";
      });
    });
    if (!target && linesThrough(originId).length) target = "akteon";
    if (!target || target === originId) return { stop: target };
    var found = null;
    lines.forEach(function (l) {
      var d = directionOf(l, originId, target);
      if (d && !found) found = { line: l, dir: d, board: originId, exit: target };
    });
    return found;
  }
  function isHub(id) { return id === "town" || id === "harbour"; }
  function hubPlace() { return place("harbour") || place("akteon"); }
  function renderResult(root) {
    var rawA = isHub(fromId) ? "akteon" : fromId;
    var pre = anchor(rawA);
    var rawB = isHub(toId) ? townStop(pre.far ? rawA : pre.id) : toId;
    var A = pre.raw === rawA ? pre : anchor(rawA);
    var B = anchor(rawB);
    var ride = ktelRide(rawA, rawB);
    if (ride) {
      renderKtel(root, ride, place(rawA), place(rawB));
      return;
    }
    if (A.far || B.far) {
      root.appendChild(el("p", "bus-none", tx("ktel")));
      root.appendChild(buildMap([], place(rawA), place(rawB)));
      return;
    }
    if (A.walk) root.appendChild(el("p", "bus-walk", fillWalk(A.walk)));
    if (B.walk) root.appendChild(el("p", "bus-walk", fillWalk(B.walk)));
    if (A.thermaOnly || B.thermaOnly) root.appendChild(el("p", "bus-therma-note", tx("thermaOnly")));
    if (A.id === B.id) {
      root.appendChild(el("p", "bus-none", rawA === rawB ? tx("same") : tx("sameStop")));
      return;
    }
    var thermaTrip = !!(A.thermaOnly || B.thermaOnly);
    var fromUse = A.id, toUse = B.id;
    var board = A.thermaOnly ? rawA : fromUse;
    var origin = place(rawA);
    var dest = place(rawB);
    var direct = sameLine(fromUse, toUse);
    var title = pname(origin) + " " + tx("to") + " " + pname(dest);
    var legs = [];
    if (direct) {
      legs.push({ line: direct.line, dir: direct.dir, board: board, exit: toUse, therma: thermaTrip, walkFrom: origin, walkTo: dest, title: title });
    } else {
      var townA = townStop(fromUse);
      var townB = hubFor(toUse, "to", null, true) || hubFor(toUse, "to", null, false) || "dolphin";
      var leg1 = sameLine(fromUse, townA);
      var leg2 = sameLine(townB, toUse);
      root.appendChild(el("p", "bus-change", tx("change")));
      if (leg1) legs.push({ line: leg1.line, dir: leg1.dir, board: fromUse, exit: townA, therma: false, walkFrom: origin, walkTo: null, title: tx("leg") + " 1" });
      if (leg2) legs.push({ line: leg2.line, dir: leg2.dir, board: townB, exit: toUse, therma: thermaTrip, walkFrom: null, walkTo: dest, title: tx("leg") + " 2" });
    }
    root.appendChild(buildMap(legs, origin, dest));
    legs.forEach(function (leg) {
      root.appendChild(renderLeg(leg.title, leg.line, leg.dir, leg.board, leg.exit, leg.therma, leg.walkFrom, leg.walkTo));
    });
  }
  function nameOf(id) {
    if (!id) return "";
    if (id === "town" || id === "harbour") return tx("kosHaven");
    if (id === "airport") return (data && data.places && place(id) && place(id).pvName) || tx("airportShort");
    if (typeof pvExtra !== "undefined") {
      var named = null;
      if (Object.prototype.hasOwnProperty.call(pvExtra, id)) named = pvExtra[id];
      else if (data && data.places) {
        for (var ni = 0; ni < data.places.length; ni++) if (data.places[ni].id === id) { named = data.places[ni]; break; }
      }
      if (named && named.pvName) return named.pvName;
    }
    if (id === "out-64") return (place(id) ? pname(place(id)) : tx("lidl"));
    var p = place(id);
    return (p && p.pvName) || pname(p) || id;
  }
  function fieldName(step) {
    var id = step === 1 ? fromId : toId;
    if (!id) return "";
    if ((step === 1 && fromGeo) || (step === 2 && toGeo)) {
      var shown = place(id === "town" ? "akteon" : id);
      return tx("locField").replace("{place}", pname(shown) || nameOf(id));
    }
    return nameOf(id);
  }
  function capWord(s) {
    if (!s) return "";
    return s.charAt(0).toLocaleUpperCase(langCode()) + s.slice(1);
  }
  function whenLabel() {
    if (!whenDate && !whenTime) return tx("departNow");
    var today = athens().date;
    var date = whenDate || today;
    var time = showTime(whenTime || fmtMin(athens().minutes));
    var mode = whenAim === "arrive" ? tx("arriveWord") : tx("departWord");
    var day = "";
    if (date === addDays(today, 1)) day = tx("tomorrowWord");
    else if (date !== today) day = capWord(tx(athensWeekday(date)));
    if (whenAim === "arrive" && !day) return mode + " " + time;
    if (day) return day + " · " + mode + " " + time;
    return mode + " " + time;
  }
  function syncNeed() {
    if (!needPulse) return;
    if (!fromId && !toId) needPulse = "both";
    else if (!fromId) needPulse = "from";
    else if (!toId) needPulse = "to";
    else needPulse = "";
  }
  function quickPicks() {
    return [
      { id: "harbour", key: "kosHaven" },
      { id: "airport", key: "airportShort" },
      { id: "sight-kardamena", key: "kardamena" },
      { id: "sight-tigaki", key: "tigaki" },
      { id: "sight-zia", key: "zia" },
      { id: "paradise-beach", key: "" },
      { id: "stranden-mastichari", key: "mastichari" },
      { id: "out-64", key: "lidl" },
      { id: "psalidi", key: "psalidi" },
      { id: "kefalos", key: "" }
    ];
  }
  function areaButtons(step) {
    var box = el("div", "");
    var wrap = el("div", "bus-areas");
    var selected = step === 1 ? fromId : toId;
    quickPicks().forEach(function (item) {
      var label = item.key ? tx(item.key) : pname(place(item.id));
      var btn = el("button", "bus-btn" + (selected === item.id ? " on" : ""), label);
      btn.type = "button";
      btn.addEventListener("click", function () { choose(step, item.id, false); });
      wrap.appendChild(btn);
    });
    box.appendChild(wrap);
    return box;
  }
  function choose(step, id, geo, lat, lng) {
    try { window.dispatchEvent(new CustomEvent("hk-preview-pick", { detail: { step: step, id: id, name: nameOf(id), geo: !!geo, lat: lat, lng: lng, source: "loc" } })); } catch (e) {}
    forced = null;
    if (step === 1) {
      fromId = id;
      fromGeo = !!geo;
      fromLat = geo && lat != null ? lat : null;
      fromLng = geo && lng != null ? lng : null;
    } else {
      toId = id;
      toGeo = !!geo;
      toLat = geo && lat != null ? lat : null;
      toLng = geo && lng != null ? lng : null;
    }
    showAll = false;
    sheet = "";
    planned = !!geo && !!fromId && !!toId;
    skipLeg = "";
    syncNeed();
    scrollKey = "top";
    render();
  }
  function searchBox(step) {
    var box = el("div", "bus-search");
    var input = document.createElement("input");
    input.type = "search";
    input.placeholder = tx("searchPh");
    input.autocomplete = "off";
    input.enterKeyHint = "search";
    input.setAttribute("aria-label", tx(step === 1 ? "where" : "whereto"));
    var hits = el("div", "bus-hits");
    hits.setAttribute("role", "listbox");
    input.addEventListener("focus", function () { loadHotels(); });
    input.addEventListener("input", function () {
      hits.textContent = "";
      var q = input.value.trim();
      if (q.length < 2) return;
      function paint() {
        hits.textContent = "";
        var q2 = input.value.trim();
        if (q2.length < 2) return;
        var found = data.places.filter(function (p) { return matches(p, q2); });
        (data.hotels || []).forEach(function (p) { if (matches(p, q2)) found.push(p); });
        found = found.slice(0, 8);
        if (!found.length) { hits.appendChild(el("p", "bus-suggest-empty", tx("none"))); return; }
        found.forEach(function (p) {
          var b = el("button", "bus-suggest");
          b.type = "button";
          b.setAttribute("role", "option");
          b.insertAdjacentHTML("beforeend", '<svg class="suggest-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#12393b" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>');
          b.appendChild(document.createTextNode(pname(p)));
          b.addEventListener("click", function () { choose(step, p.id, false); });
          hits.appendChild(b);
        });
      }
      if (!data.hotels) { loadHotels().then(paint); return; }
      paint();
    });
    box.insertAdjacentHTML("beforeend", '<svg class="bus-search-pen" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#7a6b50" d="M3 17.25V21h3.75L17.8 9.94l-3.75-3.75L3 17.25zm17.7-10.2a1 1 0 0 0 0-1.42l-2.33-2.33a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>');
    box.appendChild(input);
    box.appendChild(hits);
    return box;
  }
  function useMyLocation(step) {
    step = step === 2 ? 2 : 1;
    if (!navigator.geolocation) { say(tx("locno")); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      loadHotels().then(function () {
        var lat = pos.coords.latitude, lng = pos.coords.longitude;
        myPos = { lat: lat, lng: lng, acc: pos.coords.accuracy };
        var stop = nearestStop(lat, lng);
        var near = nearestPlace(lat, lng, 2000);
        if (!stop || stop.meters > 1500) {
          if (near) { choose(step, near.id, true, lat, lng); return; }
          say(tx("ktel"));
          return;
        }
        if (near && hav({ lat: lat, lng: lng }, near) <= 400 && !anchor(near.id).far) { choose(step, near.id, true, lat, lng); return; }
        choose(step, stop.stop.id, true, lat, lng);
      });
    }, function () { say(tx("locno")); }, { enableHighAccuracy: true, timeout: 10000 });
  }
  function locButton(step) {
    var b = el("button", "bus-btn loc-btn loc-mine");
    b.type = "button";
    b.insertAdjacentHTML("beforeend", '<svg class="loc-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="#12393b" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.94 3A9 9 0 0 0 13 3.06V1h-2v2.06A9 9 0 0 0 3.06 11H1v2h2.06A9 9 0 0 0 11 20.94V23h2v-2.06A9 9 0 0 0 20.94 13H23v-2h-2.06zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/></svg>');
    b.appendChild(document.createTextNode(" " + tx("myloc")));
    b.addEventListener("click", function () { useMyLocation(step === 2 ? 2 : 1); });
    return b;
  }
  function say(text) {
    var n = document.getElementById("busMsg");
    if (n) n.textContent = text;
  }
  function currentStep() {
    return planned ? 5 : 1;
  }
  function resetAll() {
    returnView = false;
    outboundSnap = null;
    outboundReady = null;
    fromId = "";
    toId = "";
    showAll = false;
    fromGeo = false;
    fromLat = null;
    fromLng = null;
    toGeo = false;
    toLat = null;
    toLng = null;
    whenDate = "";
    whenTime = "";
    dateOpen = false;
    forced = null;
    whenAim = "depart";
    sheet = "";
    planned = false;
    skipLeg = "";
    needPulse = "";
    stepMotion = "back";
    scrollKey = "top";
    render();
  }
  function againButton() {
    var again = el("button", "bus-btn ghost again-btn");
    again.type = "button";
    again.insertAdjacentHTML("beforeend", '<svg class="again-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#12393b" d="M12 5.2V2.4L6.6 7.2 12 12V9.1a5 5 0 1 1-4.3 2.5l-1.9.7A7 7 0 1 0 12 5.2z"/></svg>');
    again.appendChild(document.createTextNode(tx("again")));
    again.addEventListener("click", resetAll);
    return again;
  }
  function againWrap() {
    var w = el("div", "ans-again");
    w.appendChild(againButton());
    return w;
  }
  function editAnswer() {
    var b = el("button", "ans-edit");
    b.type = "button";
    b.insertAdjacentHTML("beforeend", '<svg class="back-icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M15.2 5.2 8.4 12l6.8 6.8-1.6 1.6L5.2 12l8.4-8.4z"/></svg>');
    b.appendChild(document.createTextNode(tx("back")));
    b.addEventListener("click", function () {
      leaveReturnView();
      planned = false;
      sheet = "";
      forced = null;
      scrollKey = "top";
      stepMotion = "back";
      render();
    });
    return b;
  }
  function markIn(node) {
    var step = currentStep();
    if (step !== shownStep) {
      node.classList.add(stepMotion === "back" ? "bus-in-back" : "bus-in");
    }
    shownStep = step;
    stepMotion = "forward";
    return node;
  }
  function fieldButton(step) {
    var btn = el("button", "plan-row");
    btn.type = "button";
    if ((needPulse === "both") || (step === 1 && needPulse === "from") || (step === 2 && needPulse === "to")) btn.classList.add("bus-need");
    var k = el("span", "plan-k", step === 1 ? tx("fromLbl") : tx("toLbl"));
    var value = fieldName(step);
    var v = el("span", "plan-v" + (value ? "" : " ph"), value || (step === 1 ? tx("fromPh") : tx("toPh")));
    btn.appendChild(k);
    btn.appendChild(v);
    btn.addEventListener("click", function () {
      sheet = step === 1 ? "from" : "to";
      render();
    });
    return btn;
  }
  function renderForm() {
    var card = el("section", "plan-card");
    card.appendChild(el("h2", "", tx("cardTitle")));
    var ods = el("div", "plan-ods");
    var rail = el("div", "plan-rail");
    rail.setAttribute("aria-hidden", "true");
    rail.appendChild(el("span", "rail-dot"));
    rail.appendChild(el("span", "rail-line"));
    rail.appendChild(el("span", "rail-sq"));
    var fields = el("div", "plan-fields");
    var fromLine = el("div", "plan-fromline");
    fromLine.appendChild(fieldButton(1));
    var gps = el("button", "plan-gps");
    gps.type = "button";
    gps.setAttribute("aria-label", tx("myloc"));
    gps.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#12393b" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.94 3A9 9 0 0 0 13 3.06V1h-2v2.06A9 9 0 0 0 3.06 11H1v2h2.06A9 9 0 0 0 11 20.94V23h2v-2.06A9 9 0 0 0 20.94 13H23v-2h-2.06zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/></svg>');
    gps.addEventListener("click", function () { useMyLocation(1); });
    fromLine.classList.add("has-two");
    fromLine.appendChild(gps);
    fromLine.appendChild(mapIconButton(1));
    fields.appendChild(fromLine);
    var toLine = el("div", "plan-fromline");
    toLine.classList.add("has-two");
    toLine.appendChild(fieldButton(2));
    var gps2 = el("button", "plan-gps");
    gps2.type = "button";
    gps2.setAttribute("aria-label", tx("myloc"));
    gps2.title = tx("myloc");
    gps2.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#12393b" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.94 3A9 9 0 0 0 13 3.06V1h-2v2.06A9 9 0 0 0 3.06 11H1v2h2.06A9 9 0 0 0 11 20.94V23h2v-2.06A9 9 0 0 0 20.94 13H23v-2h-2.06zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/></svg>');
    gps2.addEventListener("click", function () { useMyLocation(2); });
    toLine.appendChild(gps2);
    toLine.appendChild(mapIconButton(2));
    fields.appendChild(toLine);
    var side = el("div", "plan-side");
    var swap = el("button", "plan-swap", "\u21c5");
    swap.type = "button";
    swap.setAttribute("aria-label", tx("swapLbl"));
    swap.addEventListener("click", function () {
      var a = fromId, ag = fromGeo, alat = fromLat, alng = fromLng;
      fromId = toId;
      toId = a;
      fromGeo = toGeo;
      fromLat = toLat;
      fromLng = toLng;
      toGeo = ag;
      toLat = alat;
      toLng = alng;
      forced = null;
      skipLeg = "";
      render();
    });
    side.appendChild(swap);
    ods.appendChild(rail);
    ods.appendChild(fields);
    ods.appendChild(side);
    card.appendChild(ods);
    var when = el("button", "plan-when");
    when.type = "button";
    when.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#12393b" d="M12 2a10 10 0 1 0 .01 20.01A10 10 0 0 0 12 2zm1 11H7v-2h4V6h2v7z"/></svg>');
    when.appendChild(document.createTextNode(whenLabel()));
    when.addEventListener("click", function () { sheet = "when"; render(); });
    card.appendChild(when);
    var go = el("button", "bus-btn plan-go", tx("planGo"));
    go.type = "button";
    go.addEventListener("click", function () {
      if (!fromId || !toId) {
        if (!fromId && !toId) needPulse = "both";
        else needPulse = fromId ? "to" : "from";
        render();
        return;
      }
      needPulse = "";
      sheet = "";
      planned = true;
      forced = null;
      skipLeg = "";
      scrollKey = "top";
      render();
    });
    card.appendChild(go);
    if (!sheet) {
      var msg = el("p", "bus-msg plan-msg", "");
      msg.id = "busMsg";
      card.appendChild(msg);
    }
    return card;
  }
  function closeSheet() {
    sheet = "";
    render();
  }
  function renderSheet() {
    var step = sheet === "to" ? 2 : 1;
    var overlay = el("div", "bus-sheet" + (sheet === "when" ? " bus-sheet-when" : ""));
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    var bar = el("div", "bus-sheet-bar");
    var back = el("button", "bus-sheet-back");
    back.type = "button";
    back.insertAdjacentHTML("beforeend", '<svg class="back-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#12393b" d="M15.2 5.2 8.4 12l6.8 6.8-1.6 1.6L5.2 12l8.4-8.4z"/></svg>');
    back.appendChild(document.createTextNode(tx("back")));
    back.addEventListener("click", closeSheet);
    var title = sheet === "from" ? tx("where") : (sheet === "to" ? tx("whereto") : tx("whenTitle"));
    bar.appendChild(back);
    bar.appendChild(el("h2", "", title));
    overlay.appendChild(bar);
    var body = el("div", "bus-sheet-body");
    if (sheet === "when") body.appendChild(whenPicker());
    else {
      body.appendChild(searchBox(step));
      var stack = el("div", "pick-stack");
      stack.appendChild(locButton(step));
      stack.appendChild(mapPickButton(step));
      stack.appendChild(areaButtons(step));
      body.appendChild(stack);
      var msg = el("p", "bus-msg plan-msg", "");
      msg.id = "busMsg";
      body.appendChild(msg);
    }
    overlay.appendChild(body);
    if (sheet === "when") overlay.appendChild(whenFooter());
    return overlay;
  }
  var WAVE_TX = {
    title: {
      nl: "Gouden regel voor de bus op Kos",
      de: "Goldene Regel für den Bus auf Kos",
      en: "Golden rule for buses on Kos",
      it: "Regola d'oro per gli autobus a Kos",
      tr: "Kos'ta otobüs için altın kural",
      es: "Regla de oro para el autobús en Kos"
    },
    p1: {
      nl: "Bussen op Kos stoppen niet automatisch bij een halte. Steek altijd duidelijk je hand op of zwaai, zodat de chauffeur je op tijd ziet.",
      de: "Busse auf Kos halten nicht automatisch an einer Haltestelle. Hebe immer deutlich die Hand oder winke, damit der Fahrer dich rechtzeitig sieht.",
      en: "Buses on Kos do not stop automatically at a bus stop. Always raise your hand or wave clearly so the driver sees you in time.",
      it: "Gli autobus a Kos non si fermano automaticamente alla fermata. Alza sempre chiaramente la mano o fai un cenno affinché l'autista ti veda in tempo.",
      tr: "Kos'ta otobüsler durakta otomatik olarak durmaz. Şoförün seni zamanında görmesi için her zaman elini belirgin şekilde kaldır veya el salla.",
      es: "Los autobuses en Kos no paran automáticamente en la parada. Levanta siempre bien la mano o haz una señal clara para que el conductor te vea a tiempo."
    },
    p2: {
      nl: "Niet overal staat een haltebord. Staat er aan de overkant wel een halte, ga er dan recht tegenover staan en zwaai. Ook langs de busroute kun je gewoon gaan staan en duidelijk zwaaien.",
      de: "Nicht überall steht ein Haltestellenschild. Gibt es auf der anderen Straßenseite eine Haltestelle, stell dich genau gegenüber hin und winke. Auch entlang der Busstrecke kannst du einfach stehen bleiben und deutlich winken.",
      en: "Not every stop has a sign. If there is a bus stop on the opposite side, stand across from it and wave. You can also simply stand along the bus route and wave clearly to the driver.",
      it: "Non ovunque c'è un cartello di fermata. Se c'è una fermata sul lato opposto, mettiti di fronte e fai un cenno. Puoi anche fermarti lungo il percorso dell'autobus e fare un cenno chiaro all'autista.",
      tr: "Her yerde durak tabelası yoktur. Karşı tarafta bir durak varsa tam karşısında durup el salla. Otobüs güzergâhı boyunca herhangi bir yerde durup şoföre belirgin şekilde el sallayabilirsin.",
      es: "No en todos los sitios hay señal de parada. Si hay una parada enfrente, ponte justo al otro lado y haz una señal. También puedes colocarte a lo largo de la ruta del autobús y hacer una señal clara al conductor."
    }
  };
  var waveVidPromise = null;
  function loadWaveVideo() {
    if (waveVidPromise) return waveVidPromise;
    waveVidPromise = fetch("data/bus/wave-video.json?v=1").then(function (r) { return r.json(); }).then(function (j) { return (j && j.src) || ""; }).catch(function () { return ""; });
    return waveVidPromise;
  }
  var WAVE_BAR = {
    title: {
      nl: "Zwaaien bij de bushalte",
      de: "An der Bushaltestelle winken",
      en: "Waving at the bus stop",
      it: "Fai un cenno alla fermata",
      tr: "Durakta el sallamak",
      es: "Hacer señas en la parada"
    },
    sub: {
      nl: "Bussen op Kos rijden door als je niet duidelijk je hand opsteekt.",
      de: "Busse auf Kos fahren vorbei, wenn du nicht deutlich die Hand hebst.",
      en: "Buses on Kos drive past if you don't clearly raise your hand.",
      it: "Gli autobus a Kos tirano dritto se non alzi chiaramente la mano.",
      tr: "Kos'ta elini belirgin şekilde kaldırmazsan otobüsler durmadan geçer.",
      es: "Los autobuses en Kos pasan de largo si no levantas bien la mano."
    },
    more: {
      nl: "Lees meer",
      de: "Mehr lesen",
      en: "Read more",
      it: "Leggi di più",
      tr: "Daha fazla",
      es: "Leer más"
    },
    less: {
      nl: "Sluiten",
      de: "Schließen",
      en: "Close",
      it: "Chiudi",
      tr: "Kapat",
      es: "Cerrar"
    }
  };
  var waveOpen = false;
  function mkWaveVid(cls, big) {
    var v = document.createElement("video");
    v.className = cls;
    v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true; v.controls = !!big; v.preload = "auto";
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("autoplay", ""); v.setAttribute("loop", "");
    loadWaveVideo().then(function (src) { if (src) { v.src = src; try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} } });
    return v;
  }
  var WAVE_STOP_HEAD = {
    nl: "Bushalte maar aan één kant?",
    de: "Bushaltestelle nur auf einer Straßenseite?",
    en: "Bus stop on only one side?",
    it: "Fermata solo su un lato della strada?",
    tr: "Durak sadece yolun bir tarafında mı?",
    es: "¿Parada solo a un lado de la carretera?"
  };
  function waveTipCard() {
    var c = langCode();
    var wrap = el("section", "bus-wave");
    var bar = el("button", "bus-wave-bar");
    bar.type = "button";
    bar.appendChild(mkWaveVid("bus-wave-mini", false));
    var body = el("span", "bus-wave-body");
    body.appendChild(el("span", "bus-wave-head", WAVE_BAR.title[c] || WAVE_BAR.title.nl));
    body.appendChild(el("span", "bus-wave-sub", WAVE_BAR.sub[c] || WAVE_BAR.sub.nl));
    var moreTxt = (WAVE_BAR.more[c] || WAVE_BAR.more.nl) + " \u25BE";
    var lessTxt = (WAVE_BAR.less[c] || WAVE_BAR.less.nl) + " \u25B4";
    var chip = el("span", "bus-wave-chip", "");
    body.appendChild(chip);
    bar.appendChild(body);
    var panel = el("div", "bus-wave-panel");
    var inner = el("div", "bus-wave-inner");
    inner.appendChild(mkWaveVid("bus-wave-vid", true));
    inner.appendChild(el("p", "bus-wave-p", WAVE_TX.p1[c] || WAVE_TX.p1.nl));
    var stop = el("div", "bus-wave-stop");
    stop.appendChild(el("h3", "bus-wave-stophead", WAVE_STOP_HEAD[c] || WAVE_STOP_HEAD.nl));
    stop.appendChild(el("p", "bus-wave-p", WAVE_TX.p2[c] || WAVE_TX.p2.nl));
    inner.appendChild(stop);
    var close = el("button", "bus-wave-close", lessTxt);
    close.type = "button";
    inner.appendChild(close);
    panel.appendChild(inner);
    function setOpen(on) {
      waveOpen = !!on;
      wrap.classList.toggle("open", waveOpen);
      bar.setAttribute("aria-expanded", waveOpen ? "true" : "false");
      panel.hidden = !waveOpen;
      chip.textContent = waveOpen ? lessTxt : moreTxt;
      if (!waveOpen) {
        var big = inner.querySelector("video");
        if (big && big.pause) { try { big.pause(); } catch (e) {} }
        if (wrap.getBoundingClientRect && wrap.getBoundingClientRect().top < 0 && wrap.scrollIntoView) { try { wrap.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) {} }
      } else {
        var bv = inner.querySelector("video");
        if (bv && bv.play) { try { var p = bv.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      }
    }
    bar.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); setOpen(!waveOpen); });
    close.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); setOpen(false); });
    wrap.appendChild(bar);
    wrap.appendChild(panel);
    setOpen(waveOpen);
    return wrap;
  }
  function render() {
    var root = document.getElementById("busApp");
    if (!root || !data) return;
    root.textContent = "";
    document.body.classList.toggle("bus-sheet-open", !!sheet);
    document.body.classList.toggle("bus-return-view", !!(planned && returnView));
    if (!planned) {
      var home = el("div", "bus-home");
      if (!sheet) home.appendChild(waveTipCard());
      home.appendChild(markIn(renderForm()));
      if (!sheet) {
        var saved = readTrips();
        if (saved.length) home.appendChild(savedList(saved));
      }
      root.appendChild(home);
      if (sheet) root.appendChild(renderSheet());
      afterRender();
      return;
    }
    var out = el("div", "bus-out");
    out.id = "busOut";
    if (!schedule()) {
      out.appendChild(el("p", "bus-none", tx("noSchedule")));
      out.appendChild(againWrap());
    } else renderAnswer(out);
    if (planned && fromId && toId && schedule()) {
      computeReturnPreview();
      out.insertBefore(compareBlock(), out.firstChild);
    }
    out.appendChild(el("p", "bus-tip", tx("tip")));
    root.appendChild(markIn(out));
    afterRender();
  }
  function fitPad() {
    var root = document.getElementById("busApp");
    if (!root) return;
    root.style.paddingBottom = "8px";
  }
  function motion() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return reduce ? "auto" : "smooth";
  }
  function pinNode(node) {
    if (!node || !node.scrollIntoView) return;
    node.scrollIntoView({ block: "nearest", behavior: motion() });
  }
  function afterRender() {
    fitPad();
    armTimeWheel();
    syncUrl();
    if (scrollKey === "top") {
      scrollKey = "";
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }
  function addDays(dateStr, n) {
    var d = new Date(dateStr + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  }
  function whenPicker() {
    var box = el("div", "bus-when");
    var today = athens().date;
    var days = [];
    var i;
    for (i = 0; i < 7; i++) days.push(addDays(today, i));
    var custom = !!(whenDate && days.indexOf(whenDate) < 0);
    var row = el("div", "bus-days");
    days.forEach(function (date, index) {
      var label = index === 0 ? tx("todayBtn") : capWord(tx(athensWeekday(date)));
      var b = el("button", "bus-btn" + (whenDate === date ? " on" : ""), label);
      b.type = "button";
      b.addEventListener("click", function () {
        forced = null;
        whenDate = date;
        dateOpen = false;
        if (!whenTime) whenTime = fmtMin(athens().minutes);
        render();
      });
      row.appendChild(b);
    });
    var pick = el("button", "bus-btn" + (custom || dateOpen ? " on" : ""), tx("pickDate"));
    pick.type = "button";
    pick.addEventListener("click", function () {
      dateOpen = true;
      render();
      setTimeout(function () {
        var input = document.getElementById("busDate");
        if (!input) return;
        input.focus();
        if (input.showPicker) { try { input.showPicker(); } catch (e) {} }
      }, 60);
    });
    row.appendChild(pick);
    box.appendChild(row);
    if (dateOpen || custom) {
      var slot = el("div", "bus-date-slot");
      var date = document.createElement("input");
      date.id = "busDate";
      date.type = "date";
      date.value = whenDate || "";
      date.setAttribute("aria-label", tx("pickDate"));
      date.addEventListener("change", function () {
        if (!date.value) return;
        forced = null;
        whenDate = date.value;
        dateOpen = false;
        if (!whenTime) whenTime = fmtMin(athens().minutes);
        render();
      });
      slot.appendChild(date);
      box.appendChild(slot);
    }
    var aim = el("div", "bus-aim");
    [["depart", "departSide"], ["arrive", "arriveSide"]].forEach(function (pair) {
      var b = el("button", "bus-btn clock-btn" + (whenAim === pair[0] ? " on" : ""), tx(pair[1]));
      b.type = "button";
      b.addEventListener("click", function () {
        forced = null;
        whenAim = pair[0];
        if (!whenDate) whenDate = athens().date;
        if (!whenTime) whenTime = fmtMin(athens().minutes);
        render();
      });
      aim.appendChild(b);
    });
    box.appendChild(aim);
    var shown = whenTime ? fmtMin(Math.round(toMin(whenTime) / 10) * 10 % 1440) : fmtMin(Math.round(athens().minutes / 10) * 10 % 1440);
    var tools = el("div", "time-tools");
    var field = document.createElement("input");
    field.className = "time-field";
    field.type = "text";
    field.setAttribute("inputmode", "numeric");
    field.setAttribute("autocomplete", "off");
    field.maxLength = 5;
    field.placeholder = "14:30";
    field.value = whenTime || shown;
    field.setAttribute("aria-label", tx("timeExact"));
    tools.appendChild(field);
    tools.appendChild(timeFormatToggle());
    box.appendChild(tools);
    var list = el("div", "time-wheel");
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", tx("timeHead"));
    var m;
    for (m = 0; m < 1440; m += 10) {
      var label = fmtMin(m);
      var slot = el("button", "time-slot" + (label === shown ? " on is-selected" : ""), showTime(label));
      slot.type = "button";
      slot.dataset.t = label;
      slot.setAttribute("role", "option");
      list.appendChild(slot);
    }
    box.appendChild(list);
    return box;
  }
  function timeFormatToggle() {
    var row = el("div", "time-fmt");
    [["24", tx("fmt24")], ["12", "AM/PM"]].forEach(function (pair) {
      var on = (pair[0] === "12") === use12();
      var b = el("button", "time-fmt-btn" + (on ? " on" : ""), pair[1]);
      b.type = "button";
      b.addEventListener("click", function () {
        try { localStorage.setItem("hk-time-fmt", pair[0]); } catch (e) {}
        render();
      });
      row.appendChild(b);
    });
    return row;
  }
  function whenFooter() {
    var foot = el("div", "bus-sheet-foot");
    var ok = el("button", "bus-btn plan-go", tx("done"));
    ok.type = "button";
    ok.addEventListener("click", function () {
      var dateEl = document.getElementById("busDate");
      var timeEl = document.querySelector(".time-field");
      if (dateEl && dateEl.value) whenDate = dateEl.value;
      if (timeEl && timeEl.value) {
        var typed = parseClock(timeEl.value);
        if (typed && (timeEl.dataset.dirty === "1" || typed !== (whenTime || ""))) {
          if (timeEl.dataset.dirty === "1") whenTime = typed;
        }
      }
      sheet = "";
      render();
    });
    foot.appendChild(ok);
    return foot;
  }
  function fmtMin(mins) {
    var m = ((mins % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? "0" : "") + h + ":" + (mm < 10 ? "0" : "") + mm;
  }
  function use12() {
    var pref = "";
    try { pref = localStorage.getItem("hk-time-fmt") || ""; } catch (e) {}
    return pref === "12";
  }
  function parseClock(raw) {
    var d = String(raw || "").replace(/\D/g, "").slice(0, 4);
    if (!d) return "";
    var h, mi;
    if (d.length <= 2) { h = Number(d); mi = 0; }
    else if (d.length === 3) { h = Number(d.charAt(0)); mi = Number(d.slice(1)); }
    else { h = Number(d.slice(0, 2)); mi = Number(d.slice(2)); }
    if (h > 23 || mi > 59) return "";
    return fmtMin(h * 60 + mi);
  }
  function showTime(hhmm) {
    if (hhmm == null || hhmm === "") return "";
    var parts = String(hhmm).split(":");
    if (parts.length < 2) return String(hhmm);
    var h = Number(parts[0]), mi = Number(parts[1]);
    if (!use12()) return fmtMin(h * 60 + mi);
    var ap = h >= 12 ? "PM" : "AM";
    var h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ":" + (mi < 10 ? "0" : "") + mi + " " + ap;
  }
  function walkMinBetween(a, b) {
    if (!a || !b || a.lat == null || b.lat == null || a.id === b.id) return 0;
    return walkMin(hav(a, b));
  }
  function rideInfo(line, a, b) {
    if (line && line.travelMax) return { min: line.travelMax, label: (line.travelMin || line.travelMax) + "–" + line.travelMax };
    if (a && b && a.lat != null && b.lat != null) {
      var mins = Math.max(8, Math.round(hav(a, b) / 1000 / 30 * 60));
      return { min: mins, label: String(mins) };
    }
    return { min: 0, label: "" };
  }
  function mapButtons(p) {
    if (!p || p.lat == null) return el("div", "bus-maps");
    return maps(p);
  }
  function walkButtonsSimple(fromP, toP) {
    if (!fromP || !toP || fromP.lat == null || toP.lat == null) return el("div", "bus-maps");
    var g = "https://www.google.com/maps/dir/?api=1&origin=" + fromP.lat + "," + fromP.lng + "&destination=" + toP.lat + "," + toP.lng + "&travelmode=walking";
    var a = "https://maps.apple.com/?saddr=" + fromP.lat + "," + fromP.lng + "&daddr=" + toP.lat + "," + toP.lng + "&dirflg=w";
    return mapPair(g, a, true);
  }
  function langCode() {
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return code;
  }
  function formatDate(dateStr, withYear, cap) {
    var loc = { nl: "nl-NL", de: "de-DE", en: "en-GB", it: "it-IT", tr: "tr-TR", es: "es-ES" }[langCode()] || "nl-NL";
    var opts = { timeZone: "Europe/Athens", weekday: "long", day: "numeric", month: "long" };
    if (withYear) opts.year = "numeric";
    var s = new Intl.DateTimeFormat(loc, opts).format(new Date(dateStr + "T12:00:00Z"));
    if (!cap) return s;
    return s.charAt(0).toLocaleUpperCase(loc) + s.slice(1);
  }
  function chipRow(times, chosen, hopIndex, est) {
    var list = (times || []).slice().sort(function (a, b) { return toMin(a) - toMin(b); });
    var row = el("div", "bus-times");
    var chosenMin = chosen ? toMin(chosen) : -1;
    list.forEach(function (t, i) {
      var yours = toMin(t) === chosenMin;
      var chip = el("button", "bus-chip" + (yours ? " yours" : ""));
      chip.type = "button";
      chip.setAttribute("data-time", t);
      if (i === 0) chip.appendChild(el("span", "mark", tx("firstBus")));
      if (list.length > 1 && i === list.length - 1) chip.appendChild(el("span", "mark", tx("lastOfDay")));
      chip.appendChild(document.createTextNode((est ? tx("approx") + " " : "") + showTime(t)));
      chip.addEventListener("click", function () {
        forced = { index: hopIndex, time: t };
        scrollKey = "busOut";
        render();
      });
      row.appendChild(chip);
    });
    return row;
  }
  function sortedTimes(list) {
    return (list || []).slice().sort(function (a, b) { return toMin(a) - toMin(b); });
  }
  function applyForced(hops) {
    if (!forced) return;
    var hop = hops[forced.index];
    if (!hop || !sortedTimes(hop.times).some(function (t) { return toMin(t) === toMin(forced.time); })) {
      forced = null;
      return;
    }
    hop.chosen = sortedTimes(hop.times).filter(function (t) { return toMin(t) === toMin(forced.time); })[0];
    var cursor = toMin(hop.chosen) + (hop.ride.min || 0) + (hop.walkAfter || 0);
    var i, next, end, ok, j;
    for (i = forced.index + 1; i < hops.length; i++) {
      next = sortedTimes(hops[i].times).filter(function (t) { return toMin(t) >= cursor; });
      hops[i].chosen = next[0] || "";
      cursor = hops[i].chosen ? toMin(hops[i].chosen) + (hops[i].ride.min || 0) + (hops[i].walkAfter || 0) : cursor;
    }
    end = toMin(hop.chosen) - (forced.index > 0 ? (hops[forced.index - 1].walkAfter || 0) : 0);
    for (j = forced.index - 1; j >= 0; j--) {
      ok = sortedTimes(hops[j].times).filter(function (t) { return toMin(t) + (hops[j].ride.min || 0) <= end; });
      hops[j].chosen = ok.length ? ok[ok.length - 1] : "";
      end = hops[j].chosen ? toMin(hops[j].chosen) - (j > 0 ? (hops[j - 1].walkAfter || 0) : 0) : end;
    }
  }
  function displayLineNumber(line) {
    if (!line) return "";
    if (line.id === "nisyros-vulkaan") return tx("nisyrosVolcLine");
    if (line.id === "nisyros") return tx("nisyrosLine");
    return line.number;
  }
  function hopLineName(hop) {
    if (!hop) return "";
    if (hop.kind === "ktel") return "KTEL";
    return tx("line") + " " + (hop.line ? displayLineNumber(hop.line) : "");
  }
  function hopMeters(hop) {
    if (!hop || !hop.board || !hop.exit || hop.board.lat == null || hop.exit.lat == null) return 0;
    return hav(hop.board, hop.exit);
  }
  function nearestExitToward(hop, dest) {
    if (!hop || !dest || dest.lat == null) return hop && hop.exit;
    var list = [];
    if (hop.kind === "city" && hop.dir && hop.dir.stops && hop.board) {
      var at = hop.dir.stops.indexOf(hop.board.id);
      var ids = at >= 0 ? hop.dir.stops.slice(at) : hop.dir.stops.slice();
      ids.forEach(function (id) {
        var p = place(id);
        if (p && p.lat != null) list.push(p);
      });
    }
    if (!list.length && hop.exit && hop.exit.lat != null) list.push(hop.exit);
    var best = hop.exit;
    var bestD = best && best.lat != null ? hav(best, dest) : 1e15;
    list.forEach(function (p) {
      if (!hop.board || p.id === hop.board.id) return;
      var d = hav(p, dest);
      if (d < bestD - 1) { best = p; bestD = d; }
    });
    return best || hop.exit;
  }
  function withSkip(meta) {
    if (!skipLeg || !meta || !meta.hops || meta.hops.length < 2) return meta;
    if (skipLeg === "first") {
      meta.skipName = hopLineName(meta.hops[0]);
      meta.hops = meta.hops.slice(1);
    } else if (skipLeg === "second") {
      var keep = meta.hops[0];
      var better = nearestExitToward(keep, meta.dest);
      if (better && (!keep.exit || better.id !== keep.exit.id)) {
        keep.exit = better;
        keep.exitAdjusted = true;
      }
      meta.skipName = hopLineName(meta.hops[1]);
      meta.hops = [keep];
    } else return meta;
    meta.skipped = skipLeg;
    return meta;
  }
  function isNisyrosPlace(id) {
    return typeof id === "string" && id.indexOf("nisyros-") === 0;
  }
  function nisyrosCross(a, b) {
    if (!a || !b) return false;
    return isNisyrosPlace(a) !== isNisyrosPlace(b);
  }
  var NISYROS_OFFSET = { "nisyros-mandraki": 0, "nisyros-pali": 10, "nisyros-emporios": 20, "nisyros-nikia": 30 };
  function decorateNisyrosHop(hop, dateStr) {
    if (!hop || !hop.line) return;
    if (hop.line.id === "nisyros") {
      hop.nisyrosMuni = true;
      hop.price = tx("nisyrosPrice");
      hop.priceSum = tx("nisyrosPriceSum");
      if (hop.dir && hop.dir.id === "nisyros-back" && athensWeekday(dateStr) !== "sun") {
        hop.nisyrosReturn = true;
        hop.nisyrosInfo = true;
        hop.suspended = false;
      }
    }
    if (hop.line.id === "nisyros-vulkaan") {
      hop.nisyrosVolc = true;
      hop.nisyrosInfo = true;
      hop.price = tx("nisyrosVolcPrice");
      hop.priceSum = tx("nisyrosVolcPriceSum");
      hop.status = "";
      hop.suspended = false;
    }
  }
  function nisyrosEta(hop) {
    if (!hop || !hop.chosen || !hop.dir || hop.dir.id !== "nisyros-out" || !hop.board || !hop.exit) return "";
    var boardOff = NISYROS_OFFSET[hop.board.id];
    var exitOff = NISYROS_OFFSET[hop.exit.id];
    if (boardOff == null || exitOff == null || exitOff <= boardOff) return "";
    var mins = exitOff - boardOff;
    var arrive = fmtMin(toMin(hop.chosen) + exitOff);
    return tx("nisyrosEta").replace("{stop}", pname(hop.exit)).replace("{time}", showTime(arrive)).replace("{min}", String(mins));
  }
  function buildHops(dateStr) {
    var rawA = isHub(fromId) ? "akteon" : fromId;
    var pre = anchor(rawA);
    var rawB = isHub(toId) ? townStop(pre.far ? rawA : pre.id) : toId;
    var A = anchor(rawA), B = anchor(rawB);
    var origin = isHub(fromId) ? hubPlace() : place(rawA);
    var dest = isHub(toId) ? hubPlace() : place(rawB);
    var ride = ktelRide(isHub(fromId) ? "harbour" : rawA, isHub(toId) ? "harbour" : rawB);
    var meta = { rawA: rawA, rawB: rawB, A: A, B: B, origin: origin, dest: dest, ride: ride, hops: [] };
    if (nisyrosCross(rawA, rawB) || nisyrosCross(A.id, B.id)) { meta.nisyrosCross = true; return meta; }
    if (!ride && ((A.far || B.far) || A.id === B.id)) return meta;
    if (ride) {
      var access = cityAccess(ride.originId);
      if (access && access.line) {
        var cTimes = cityTimes(dateStr, access.dir.id, false);
        var cBackId = access.dir.id.indexOf("-out") >= 0 ? access.dir.id.replace("-out", "-back") : access.dir.id.replace("-back", "-out");
        meta.hops.push({ kind: "city", line: access.line, dir: access.dir, board: place(access.board), exit: place(access.exit), times: cTimes, back: cityTimes(dateStr, cBackId, false), price: tx("price"), priceSum: tx("priceSum"), therma: false, suspended: !cTimes.length });
      }
      ride.legs.forEach(function (leg) {
        var open = !(leg.line.validFrom && dateStr < leg.line.validFrom);
        var inbound = !!(leg.merged && leg.dir === "back");
        var boardStop = legStop(leg, "board", origin);
        var exitStop = legStop(leg, "exit", dest);
        var outRoad = !inbound && !!(boardStop && boardStop.side === "out");
        var outOffset = outRoad ? remainMin(boardStop) : 0;
        var stopInfo = {};
        var times = open ? (leg.merged ? (inbound ? mergedBackTimes(leg.mergedLines, dateStr, leg.boardId, stopInfo) : mergedOutTimes(leg.mergedLines, dateStr, outRoad ? stopInfo : null, outOffset)) : (outRoad ? mergedOutTimes([leg.line], dateStr, stopInfo, outOffset) : ktelTimes(leg.line, dateStr, leg.dir))) : [];
        var backDir = leg.dir === "out" ? "back" : "out";
        if (inbound && boardStop && (/^(?:out|in)-\d+$/.test(rawA) || rawA === leg.boardId)) meta.origin = ktelAsPlace(boardStop);
        meta.hops.push({ kind: "ktel", dir: leg.dir, est: inbound || outRoad, outOffset: outOffset, stopInfo: (inbound || outRoad) ? stopInfo : null, rideMin: inbound ? remainMin(boardStop) : 0, inTip: inbound ? (leg.boardId === "in-64" ? "ktelTipLidl" : (rawA === leg.boardId ? "" : "ktelTipRoad")) : "", line: leg.line, board: ktelAsPlace(boardStop), exit: ktelAsPlace(exitStop), times: times, back: open && !leg.merged ? ktelTimes(leg.line, dateStr, backDir) : [], price: tx("ktelPrice").replace("{eur}", money(leg.line.priceEUR)), priceSum: ktelSum(leg.line.priceEUR), suspended: open && !times.length, valid: open, fromDate: leg.line.validFrom, outNote: !!((boardStop && boardStop.side === "out") || (exitStop && exitStop.side === "out")) });
      });
    } else {
      var fromUse = A.id, toUse = B.id, boardId = A.thermaOnly ? rawA : fromUse;
      var thermaTrip = !!(A.thermaOnly || B.thermaOnly);
      var plan = cityPlan(fromUse, toUse, dateStr, true) || cityPlan(fromUse, toUse, dateStr, false);
      var cityLegs = [];
      if (plan) {
        plan.forEach(function (leg, idx) {
          var lastLeg = idx === plan.length - 1;
          cityLegs.push({ line: leg.line, dir: leg.dir, board: place(leg.from === fromUse ? boardId : leg.from), exit: place(leg.to), therma: lastLeg ? thermaTrip : false });
        });
      } else {
        var townA = townStop(fromUse);
        var townB = hubFor(toUse, "to", dateStr, true) || hubFor(toUse, "to", dateStr, false) || "dolphin";
        var leg1 = sameLine(fromUse, townA, dateStr);
        var leg2 = sameLine(townB, toUse, dateStr);
        if (leg1) cityLegs.push({ line: leg1.line, dir: leg1.dir, board: place(fromUse), exit: place(townA), therma: false });
        if (leg2) cityLegs.push({ line: leg2.line, dir: leg2.dir, board: place(townB), exit: place(toUse), therma: thermaTrip });
      }
      cityLegs.forEach(function (leg) {
        var times = cityTimes(dateStr, leg.dir.id, leg.therma);
        var backId = leg.dir.id.indexOf("-out") >= 0 ? leg.dir.id.replace("-out", "-back") : leg.dir.id.replace("-back", "-out");
        var hop = { kind: "city", line: leg.line, dir: leg.dir, board: leg.board, exit: leg.exit, times: times, back: cityTimes(dateStr, backId, false), price: tx("price"), priceSum: tx("priceSum"), therma: leg.therma, suspended: leg.therma && !times.length, status: lineStatus(leg.line, dateStr) };
        decorateNisyrosHop(hop, dateStr);
        meta.hops.push(hop);
      });
    }
    return meta;
  }
  function runsThatDay(hops) {
    if (!hops.length) return false;
    var last = hops[hops.length - 1];
    if (last.nisyrosInfo) return last.valid !== false;
    return last.valid !== false && (last.times || []).length > 0;
  }
  function findNextBus(startDate) {
    var i, date, meta, last, times;
    for (i = 1; i <= 21; i++) {
      date = addDays(startDate, i);
      meta = withSkip(buildHops(date));
      if (!meta.hops.length) continue;
      last = meta.hops[meta.hops.length - 1];
      times = sortedTimes(last.times);
      if (last.valid !== false && times.length) return { date: date, time: times[0], days: i, index: meta.hops.length - 1 };
    }
    return null;
  }
  function nextBusButton(next) {
    var key = next.days === 1 ? "nextTomorrow" : (next.days === 2 ? "nextIn2" : "nextInN");
    var label = tx(key).replace("{date}", formatDate(next.date, false, false)).replace("{time}", showTime(next.time)).replace("{n}", String(next.days));
    var b = el("button", "bus-nextgo", label);
    b.type = "button";
    b.addEventListener("click", function () {
      whenDate = next.date;
      forced = { index: next.index, time: next.time };
      scrollKey = "busOut";
      render();
    });
    return b;
  }
  function laterNote(startDate, noneAtAll) {
    var wrap = el(noneAtAll ? "section" : "div", noneAtAll ? "bus-card bus-later" : "bus-later");
    var left = noneAtAll
      ? tx("noneDay").replace("{date}", formatDate(startDate, false, false))
      : (startDate === athens().date ? tx("noneLeftToday") : tx("noneLeftDate").replace("{date}", formatDate(startDate, false, false)));
    wrap.appendChild(el("p", "bus-none", left));
    var next = findNextBus(startDate);
    if (next) wrap.appendChild(nextBusButton(next));
    return wrap;
  }

  function endsSnapshot() {
    return { fromId: fromId, toId: toId, fromGeo: fromGeo, fromLat: fromLat, fromLng: fromLng, toGeo: toGeo, toLat: toLat, toLng: toLng, skipLeg: skipLeg, forced: forced };
  }
  function endsRestore(s0) {
    if (!s0) return;
    fromId = s0.fromId; toId = s0.toId;
    fromGeo = s0.fromGeo; fromLat = s0.fromLat; fromLng = s0.fromLng;
    toGeo = s0.toGeo; toLat = s0.toLat; toLng = s0.toLng;
    skipLeg = s0.skipLeg; forced = s0.forced;
  }
  function leaveReturnView() {
    if (returnView && outboundSnap) endsRestore(outboundSnap);
    returnView = false;
    outboundSnap = null;
    returnInfo = null;
  }
  function showDirection(back) {
    if (back === returnView) return;
    if (back) {
      outboundSnap = endsSnapshot();
      var id = fromId; fromId = toId; toId = id;
      var g = fromGeo; fromGeo = toGeo; toGeo = g;
      var la = fromLat; fromLat = toLat; toLat = la;
      var ln = fromLng; fromLng = toLng; toLng = ln;
      skipLeg = "";
      forced = null;
      returnView = true;
    } else {
      leaveReturnView();
    }
    scrollKey = "top";
    render();
  }
  function dirSwitch() {
    var wrap = el("div", "dir-switch");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", tx("dirSwitch"));
    [[false, "dirOut", "\u2192"], [true, "dirBack", "\u21A9"]].forEach(function (item) {
      var on = returnView === item[0];
      var b = el("button", "dir-btn" + (on ? " on" : ""));
      b.type = "button";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.appendChild(el("span", "dir-ico", item[2]));
      b.appendChild(el("span", "dir-txt", tx(item[1])));
      if (on) b.appendChild(el("span", "dir-check", "\u2713"));
      b.addEventListener("click", function () { showDirection(item[0]); });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function applyReturnLimit(hops) {
    returnInfo = null;
    if (!returnView || outboundReady == null || !hops.length) return;
    var first = hops[0];
    var all = sortedTimes(first.times);
    var possible = all.filter(function (t) { return toMin(t) > outboundReady; });
    if (!first.chosen || toMin(first.chosen) <= outboundReady) {
      first.chosen = possible[0] || "";
      var cursor = first.chosen ? toMin(first.chosen) + ((first.ride && first.ride.min) || 0) + (first.walkAfter || 0) : null;
      for (var i = 1; i < hops.length; i++) {
        if (cursor == null) { hops[i].chosen = ""; continue; }
        var next = sortedTimes(hops[i].times).filter(function (t) { return toMin(t) >= cursor; });
        hops[i].chosen = next[0] || "";
        cursor = hops[i].chosen ? toMin(hops[i].chosen) + ((hops[i].ride && hops[i].ride.min) || 0) + (hops[i].walkAfter || 0) : null;
      }
    }
    returnInfo = { ready: outboundReady, all: all, possible: possible, chosen: first.chosen || "", est: !!first.est };
  }
  function markReturnChips(scope) {
    if (!returnView || !returnInfo) return;
    var chips = scope.querySelectorAll(".bus-chip[data-time]");
    var lastP = returnInfo.possible.length ? returnInfo.possible[returnInfo.possible.length - 1] : "";
    Array.prototype.forEach.call(chips, function (chip) {
      var t = chip.getAttribute("data-time");
      if (toMin(t) <= returnInfo.ready) {
        chip.classList.add("ret-past");
        chip.disabled = true;
        chip.setAttribute("aria-disabled", "true");
        chip.appendChild(el("span", "mark", tx("retBefore")));
      } else if (lastP && toMin(t) === toMin(lastP)) {
        chip.classList.add("ret-last");
        if (!chip.querySelector(".mark")) chip.appendChild(el("span", "mark", tx("last")));
      }
    });
  }
  function returnSummary() {
    if (!returnView || !returnInfo) return null;
    var info = returnInfo;
    var readyTxt = showTime(fmtMin(info.ready));
    var box = el("section", "ret-card" + (info.possible.length ? "" : " ret-warn"));
    if (info.possible.length) {
      box.appendChild(el("p", "ret-head", tx("retAfter").replace("{time}", readyTxt)));
      var lastT = info.possible[info.possible.length - 1];
      box.appendChild(el("p", "ret-lastline", "\u23F1 " + tx("last") + ": " + (info.est ? tx("approx") + " " : "") + showTime(lastT)));
    } else {
      var msg;
      if (info.all.length) {
        msg = tx("retNone").replace("{time}", readyTxt).replace("{last}", showTime(info.all[info.all.length - 1]));
      } else {
        msg = tx("retNoneNoLast").replace("{time}", readyTxt);
      }
      box.appendChild(el("p", "ret-head", "\u26A0 " + msg));
      if (info.all.length) box.appendChild(el("p", "ret-all", tx("retAllDay")));
    }
    if (info.all.length) {
      var row = chipRow(info.all, info.chosen, 0, info.est);
      row.classList.add("ret-chips");
      box.appendChild(row);
      markReturnChips(box);
    }
    return box;
  }

  function swapEndsInPlace() {
    var id = fromId; fromId = toId; toId = id;
    var g = fromGeo; fromGeo = toGeo; toGeo = g;
    var la = fromLat; fromLat = toLat; toLat = la;
    var ln = fromLng; fromLng = toLng; toLng = ln;
  }
  function computeReturnPreview() {
    returnPreview = null;
    if (returnView || outboundReady == null || !fromId || !toId) return;
    if (toId === "kart-kardamena" || fromId === "kart-kardamena") return;
    var snap = endsSnapshot();
    var savedForced = forced, savedSkip = skipLeg;
    try {
      swapEndsInPlace();
      forced = null;
      skipLeg = "";
      var route = fieldName(1) + " → " + fieldName(2);
      var meta = withSkip(buildHops(chosenClock().date));
      if (meta.nisyrosCross || !meta.hops || !meta.hops.length) { returnPreview = { route: route, none: true }; return; }
      var hops = meta.hops, dest = meta.dest, i;
      for (i = 0; i < hops.length; i++) {
        var nxt = hops[i + 1];
        hops[i].walkAfter = nxt ? walkMinBetween(hops[i].exit, nxt.board) : walkMinBetween(hops[i].exit, dest);
        hops[i].ride = hops[i].rideMin ? { min: hops[i].rideMin, label: String(hops[i].rideMin) } : (hops[i].exitAdjusted ? rideInfo(null, hops[i].board, hops[i].exit) : rideInfo(hops[i].line, hops[i].board, hops[i].exit));
        if (hops[i].outOffset && hops[i].ride && hops[i].ride.min) {
          var left = Math.max(1, hops[i].ride.min - hops[i].outOffset);
          hops[i].ride = { min: left, label: String(left) };
        }
      }
      var first = hops[0];
      var all = sortedTimes(first.times);
      var possible = all.filter(function (t) { return toMin(t) > outboundReady; });
      first.chosen = possible[0] || "";
      var cursor = first.chosen ? toMin(first.chosen) + ((first.ride && first.ride.min) || 0) + (first.walkAfter || 0) : null;
      for (i = 1; i < hops.length; i++) {
        if (cursor == null) { hops[i].chosen = ""; continue; }
        var next = sortedTimes(hops[i].times).filter(function (t) { return toMin(t) >= cursor; });
        hops[i].chosen = next[0] || "";
        cursor = hops[i].chosen ? toMin(hops[i].chosen) + ((hops[i].ride && hops[i].ride.min) || 0) + (hops[i].walkAfter || 0) : null;
      }
      var lastHop = hops[hops.length - 1];
      var arr = lastHop && lastHop.chosen ? fmtMin(toMin(lastHop.chosen) + ((lastHop.ride && lastHop.ride.min) || 0)) : "";
      returnPreview = {
        route: route,
        ready: outboundReady,
        all: all,
        possible: possible,
        chosen: first.chosen || "",
        arr: first.chosen ? arr : "",
        est: !!first.est
      };
    } catch (e) {
      returnPreview = null;
    } finally {
      endsRestore(snap);
      forced = savedForced;
      skipLeg = savedSkip;
    }
  }
  function cmpCol(back, title) {
    var on = returnView === back;
    var b = el("button", "cmp-col" + (on ? " on" : "") + (back ? " cmp-back" : " cmp-out"));
    b.type = "button";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    var head = el("span", "cmp-head");
    head.appendChild(el("span", "cmp-title", title));
    if (on) head.appendChild(el("span", "cmp-check", "✓"));
    b.appendChild(head);
    b.addEventListener("click", function () { showDirection(back); });
    return b;
  }
  function cmpLine(col, cls, text) {
    if (text) col.appendChild(el("span", cls, text));
  }
  function compareBlock() {
    var wrap = el("div", "cmp");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", tx("dirSwitch"));
    var left = cmpCol(false, tx("dirOut"));
    if (outboundInfo) {
      cmpLine(left, "cmp-route", outboundInfo.route);
      cmpLine(left, "cmp-time", outboundInfo.clock);
      cmpLine(left, "cmp-meta", [outboundInfo.lines, outboundInfo.price].filter(Boolean).join(" · "));
    } else {
      var o = returnView && outboundSnap ? outboundSnap : null;
      cmpLine(left, "cmp-route", returnView ? fieldName(2) + " → " + fieldName(1) : fieldName(1) + " → " + fieldName(2));
    }
    var right = cmpCol(true, tx("dirBack"));
    var info = null, route = "";
    if (returnView && returnInfo) {
      info = { ready: returnInfo.ready, all: returnInfo.all, possible: returnInfo.possible, chosen: returnInfo.chosen, est: returnInfo.est, route: fieldName(1) + " → " + fieldName(2) };
      var lh = null;
      info.arr = "";
    } else if (!returnView && returnPreview) {
      info = returnPreview;
    }
    if (returnView) route = fieldName(1) + " → " + fieldName(2);
    else if (returnPreview) route = returnPreview.route;
    cmpLine(right, "cmp-route", route);
    if (info && !info.none) {
      var pre = info.est ? tx("approx") + " " : "";
      if (info.possible.length) {
        cmpLine(right, "cmp-time", tx("cmpNext") + " " + pre + showTime(info.possible[0]));
        cmpLine(right, "cmp-meta", tx("cmpLast") + " " + pre + showTime(info.possible[info.possible.length - 1]));
      } else if (info.all.length) {
        cmpLine(right, "cmp-none", "⚠ " + tx("cmpNone"));
        cmpLine(right, "cmp-meta", tx("cmpLastWas").replace("{time}", showTime(info.all[info.all.length - 1])));
      } else {
        cmpLine(right, "cmp-none", "⚠ " + tx("cmpNone"));
      }
    }
    wrap.appendChild(left);
    wrap.appendChild(el("span", "cmp-divider"));
    wrap.appendChild(right);
    return wrap;
  }
  function renderAnswer(root) {
    if (toId === "kart-kardamena" || fromId === "kart-kardamena") {
      var msgs = {
        nl: ["Citybus Kardamena rijdt heen en terug tussen het centrum van Kardamena en Kardamena's Go Kart.", "Reis eerst met de bus naar het centrum van Kardamena.", "Plan bus naar Kardamena"],
        de: ["Der Citybus Kardamena fährt zwischen dem Zentrum von Kardamena und Kardamena's Go Kart hin und zurück.", "Fahre zuerst mit dem Bus ins Zentrum von Kardamena.", "Bus nach Kardamena planen"],
        en: ["Citybus Kardamena runs back and forth between the centre of Kardamena and Kardamena's Go Kart.", "First take the bus to the centre of Kardamena.", "Plan bus to Kardamena"],
        it: ["Il Citybus Kardamena collega il centro di Kardamena e Kardamena's Go Kart in entrambe le direzioni.", "Prendi prima l'autobus per il centro di Kardamena.", "Pianifica l'autobus per Kardamena"],
        tr: ["Citybus Kardamena, Kardamena merkezi ile Kardamena's Go Kart arasında gidip gelir.", "Önce otobüsle Kardamena merkezine git.", "Kardamena otobüsünü planla"],
        es: ["El Citybus Kardamena va y viene entre el centro de Kardamena y Kardamena's Go Kart.", "Primero toma el autobús hasta el centro de Kardamena.", "Planificar autobús a Kardamena"]
      };
      var msg = msgs[langCode()] || msgs.nl;
      var ko = place(fromId), kd = place(toId);
      root.appendChild(buildMap([], ko, kd));
      root.appendChild(legendBox());
      var kc = el("section", "bus-card");
      kc.appendChild(el("h2", "", fieldName(1) + " \u2192 " + fieldName(2)));
      var kother = toId === "kart-kardamena" ? ko : kd;
      var kcenter = ktelStop("kardamena");
      var nearby = kother && kother.lat != null && kcenter && hav(kother, kcenter) < 6000;
      if (!nearby) {
        kc.appendChild(el("p", "", msg[1]));
      }
      kc.appendChild(el("p", "", msg[0]));
      if (!nearby && toId === "kart-kardamena" && place("sight-kardamena")) {
        var kq = tripQuery();
        kq.set("to", "sight-kardamena");
        kq.delete("togeo"); kq.delete("tolat"); kq.delete("tolng"); kq.delete("skip");
        var ka = el("a", "bus-btn", msg[2]);
        ka.href = "busplanner.html?" + kq.toString();
        kc.appendChild(ka);
      }
      root.appendChild(kc);
      root.appendChild(againWrap());
      return;
    }
    var full = buildHops(chosenClock().date);
    var twoBus = full.hops.length === 2 && !skipLeg;
    var meta = withSkip(full);
    var origin = meta.origin, dest = meta.dest, ride = meta.ride, A = meta.A, B = meta.B;
    if (meta.nisyrosCross) {
      root.appendChild(el("p", "bus-none", tx("nisyrosOtherIsland")));
      root.appendChild(againWrap());
      return;
    }
    if (!ride && (A.far || B.far)) {
      root.appendChild(buildMap([], origin, dest));
      root.appendChild(legendBox());
      root.appendChild(el("p", "bus-none", tx("ktel")));
      root.appendChild(againWrap());
      return;
    }
    if (!ride && A.id === B.id) {
      root.appendChild(el("p", "bus-none", meta.rawA === meta.rawB ? tx("same") : tx("sameStop")));
      root.appendChild(againWrap());
      return;
    }
    var hops = meta.hops;
    var offHops = hops.filter(function (h) { return h.status && !(h.times || []).length; });
    if (offHops.length) {
      renderOff(root, meta, offHops);
      return;
    }
    var i;
    for (i = 0; i < hops.length; i++) {
      var nxt = hops[i + 1];
      hops[i].walkAfter = nxt ? walkMinBetween(hops[i].exit, nxt.board) : walkMinBetween(hops[i].exit, dest);
      hops[i].ride = hops[i].rideMin ? { min: hops[i].rideMin, label: String(hops[i].rideMin) } : (hops[i].exitAdjusted ? rideInfo(null, hops[i].board, hops[i].exit) : rideInfo(hops[i].line, hops[i].board, hops[i].exit));
      if (hops[i].nisyrosMuni && hops[i].dir && hops[i].dir.id === "nisyros-out" && hops[i].board && hops[i].exit) {
        var bOff = NISYROS_OFFSET[hops[i].board.id], eOff = NISYROS_OFFSET[hops[i].exit.id];
        if (bOff != null && eOff != null && eOff > bOff) hops[i].ride = { min: eOff - bOff, label: String(eOff - bOff) };
      }
      if (hops[i].outOffset && hops[i].ride && hops[i].ride.min) {
        var left = Math.max(1, hops[i].ride.min - hops[i].outOffset);
        hops[i].ride = { min: left, label: String(left) };
      }
    }
    if (!runsThatDay(hops)) {
      root.appendChild(laterNote(chosenClock().date, true));
      root.appendChild(againWrap());
      return;
    }
    var deadline = chosenClock().minutes;
    if (whenAim === "depart") {
      var cursor = deadline;
      hops.forEach(function (hop, idx) {
        var earliest = idx === 0 ? cursor : cursor;
        var next = sortedTimes(hop.times).filter(function (t) { return toMin(t) >= earliest; });
        hop.chosen = next[0] || "";
        cursor = hop.chosen ? toMin(hop.chosen) + hop.ride.min + hop.walkAfter : earliest;
      });
    } else {
      var endBy = deadline - (hops.length ? hops[hops.length - 1].walkAfter : 0);
      (function chooseArrive(index, end) {
        if (index < 0) return true;
        var hop = hops[index];
        if (!(hop.times || []).length) { hop.chosen = ""; return false; }
        var ok = sortedTimes(hop.times).filter(function (t) { return toMin(t) + (hop.ride.min || 0) <= end; });
        var k;
        for (k = ok.length - 1; k >= 0; k--) {
          hop.chosen = ok[k];
          var prevEnd = toMin(ok[k]) - (index > 0 ? (hops[index - 1].walkAfter || 0) : 0);
          if (chooseArrive(index - 1, prevEnd)) return true;
        }
        hop.chosen = "";
        return false;
      })(hops.length - 1, endBy);
    }
    applyForced(hops);
    applyReturnLimit(hops);
    var first = hops[0];
    var lastHop = hops[hops.length - 1];
    var dep = first && first.chosen;
    var arr = lastHop && lastHop.chosen ? fmtMin(toMin(lastHop.chosen) + ((lastHop.ride && lastHop.ride.min) || 0)) : "";
    if (!returnView) {
      if (arr) outboundReady = toMin(arr);
      else if (dep) outboundReady = toMin(dep);
      else outboundReady = chosenClock().minutes;
    }
    var top = el("section", "ans-top");
    var main = el("div", "ans-main");
    var clock = dep ? (first.est ? tx("approx") + " " : "") + showTime(dep) + (arr ? " \u2192 " + showTime(arr) : "") : tx("departNow");
    if (first && first.nisyrosInfo && !dep) clock = tx(first.nisyrosVolc ? "nisyrosVolcLine" : "nisyrosLine");
    main.appendChild(el("p", "ans-times", clock));
    var metaRow = el("div", "ans-meta");
    var seenLine = {};
    hops.forEach(function (hop) {
      var key = hop.kind === "ktel" ? "ktel" : (hop.line && hop.line.id);
      if (!key || seenLine[key]) return;
      seenLine[key] = 1;
      var badge = el("span", "ans-line");
      var sw = el("span", "ans-swatch");
      sw.style.background = (hop.line && hop.line.color) || (hop.kind === "ktel" ? "#7a6b50" : "#1f8f93");
      badge.appendChild(sw);
      if (hop.kind !== "ktel" && hop.line && (hop.line.id === "nisyros" || hop.line.id === "nisyros-vulkaan")) {
        badge.className += hop.line.id === "nisyros" ? " nis-line nis-muni" : " nis-line nis-volc";
      }
      badge.appendChild(document.createTextNode(hop.kind === "ktel" ? "KTEL" : (tx("line") + " " + (hop.line ? displayLineNumber(hop.line) : ""))));
      metaRow.appendChild(badge);
    });
    var amounts = [];
    hops.forEach(function (hop) { if (hop.priceSum) amounts.push(hop.priceSum); });
    if (amounts.length) metaRow.appendChild(el("span", "ans-price", amounts.join(" + ")));
    main.appendChild(metaRow);
    main.appendChild(el("p", "ans-route", fieldName(1) + " \u2192 " + fieldName(2)));
    if (!returnView) {
      var lineNames = [];
      Array.prototype.forEach.call(metaRow.querySelectorAll(".ans-line"), function (n) { lineNames.push(n.textContent); });
      outboundInfo = { route: fieldName(1) + " \u2192 " + fieldName(2), clock: clock, lines: lineNames.join(" + "), price: amounts.join(" + ") };
    }
    top.appendChild(main);
    top.appendChild(editAnswer());
    if (meta.skipped && meta.skipName) {
      var back = el("button", "skip-bar", tx("skipGone").replace("{line}", meta.skipName));
      back.type = "button";
      back.addEventListener("click", function () {
        skipLeg = "";
        forced = null;
        render();
      });
      root.appendChild(back);
    }
    top.classList.add("ans-top-dup");
    root.appendChild(top);
    var card = el("section", "ans-card");
    if (hops.length && !lastHop.chosen && !lastHop.nisyrosInfo && !(returnView && returnInfo && !returnInfo.possible.length)) card.appendChild(laterNote(chosenClock().date, false));
    var walks = [];
    function step(num, node) {
      var row = el("div", "ans-step");
      var numEl = el("span", "ans-num", String(num));
      numEl.setAttribute("aria-hidden", "true");
      row.appendChild(numEl);
      var body = el("div", "ans-body");
      body.appendChild(el("p", "ans-step-label", tx("stepWord") + " " + num));
      body.appendChild(node);
      row.appendChild(body);
      card.appendChild(row);
    }
    var firstBoard = first && first.board;
    var walk1 = firstBoard ? walkMinBetween(origin, firstBoard) : 0;
    if (walk1) {
      var w1 = el("div", "");
      w1.appendChild(el("p", "bus-walk", tx("walkToStop").replace("{stop}", pname(firstBoard)).replace("{min}", String(walk1))));
      w1.appendChild(walkButtonsSimple(origin, firstBoard));
      step(1, w1);
      walks.push({ from: origin, to: firstBoard });
    }
    var ride = el("div", "");
    hops.forEach(function (hop, idx) {
      var hopBox = el("div", "ans-hop");
      hopBox.appendChild(el("p", "bus-kind", hop.kind === "ktel" ? tx("streek") : tx("line") + " " + (hop.line ? displayLineNumber(hop.line) : "")));
      hopBox.appendChild(el("p", "bus-label", tx("board")));
      hopBox.appendChild(el("p", "bus-board", pname(hop.board)));
      if (hop.price) hopBox.appendChild(el("p", "bus-price", hop.price));
      if (hop.valid === false) hopBox.appendChild(el("p", "bus-none", tx("notYet").replace("{date}", (hop.fromDate || "").split("-").reverse().join("/"))));
      else if (hop.nisyrosInfo) hopBox.appendChild(el("p", "bus-note", tx(hop.nisyrosVolc ? "nisyrosVolcTime" : "nisyrosReturn")));
      else if (hop.suspended || !(hop.times || []).length) hopBox.appendChild(el("p", "bus-none", tx("suspended")));
      else if (!hop.chosen) hopBox.appendChild(el("p", "bus-none", whenAim === "arrive" ? tx("tooLate") : tx("nomore")));
      else hopBox.appendChild(el("p", "ans-dep", (hop.est ? tx("approx") + " " : "") + showTime(hop.chosen)));
      if (hop.stopInfo && hop.chosen && stopSentence(hop, hop.chosen)) hopBox.appendChild(el("p", "bus-note", stopSentence(hop, hop.chosen)));
      if (hop.inTip && (hop.times || []).length) {
        hopBox.appendChild(el("p", "bus-hand", tx(hop.inTip)));
      }
      if ((hop.times || []).length) hopBox.appendChild(chipRow(hop.times, hop.chosen, idx, hop.est));
      if (hop.nisyrosMuni) {
        hopBox.appendChild(el("p", "bus-note", tx("nisyrosDays")));
        if (hop.dir && hop.dir.id === "nisyros-out") hopBox.appendChild(el("p", "bus-note", tx("nisyrosDep")));
        var eta = nisyrosEta(hop);
        if (eta) hopBox.appendChild(el("p", "bus-note", eta));
        hopBox.appendChild(el("p", "bus-note", tx("nisyrosNoCrater")));
      }
      if (hop.nisyrosVolc) hopBox.appendChild(el("p", "bus-note", tx("nisyrosVolcEntry")));
      if (twoBus) {
        var meters = Math.round(hopMeters(hop));
        if (meters > 0 && meters < 600) hopBox.appendChild(el("p", "skip-hint", tx("shortHop").replace("{m}", String(meters))));
        var drop = el("button", "skip-bus", tx("skipBus"));
        drop.type = "button";
        drop.addEventListener("click", function () {
          skipLeg = idx === 0 ? "first" : "second";
          forced = null;
          render();
        });
        hopBox.appendChild(drop);
      }
      if (idx === hops.length - 1 && (hop.back || []).length && !hop.nisyrosReturn && !hop.nisyrosVolc) hopBox.appendChild(el("p", "bus-last", tx("last") + ": " + showTime(hop.back[hop.back.length - 1])));
      ride.appendChild(hopBox);
      if (idx < hops.length - 1 && walkMinBetween(hop.exit, hops[idx + 1].board)) {
        walks.push({ from: hop.exit, to: hops[idx + 1].board });
      }
    });
    step(walk1 ? 2 : 1, ride);
    var lastExit = lastHop ? lastHop.exit : null;
    var end = el("div", "");
    end.appendChild(el("p", "bus-label", tx("exit")));
    if (lastExit) end.appendChild(el("p", "bus-board", pname(lastExit)));
    if (lastHop && lastHop.chosen && lastHop.ride && lastHop.ride.min) {
      end.appendChild(el("p", "bus-note", tx("arriveAbout").replace("{time}", showTime(fmtMin(toMin(lastHop.chosen) + lastHop.ride.min))).replace("{mins}", lastHop.ride.label)));
    }
    var walk2 = walkMinBetween(lastExit, dest);
    if (walk2) {
      end.appendChild(el("p", "bus-walk", tx("walkToDest").replace("{dest}", pname(dest)).replace("{min}", String(walk2))));
      end.appendChild(walkButtonsSimple(lastExit, dest));
      walks.push({ from: lastExit, to: dest });
    } else if (lastExit) {
      var mapsEnd = mapButtons(lastExit);
      if (mapsEnd) end.appendChild(mapsEnd);
    }
    step(walk1 ? 3 : 2, end);
    if (returnView) markReturnChips(card);
    if (card) root.appendChild(card);
    var mapLegs = hops.map(function (h) {
      if (h.kind === "city" && h.line && h.dir) return { line: h.line, dir: h.dir, board: h.board && h.board.id, exit: h.exit && h.exit.id };
      if (h.kind === "ktel") { var road = ktelRoad(h); if (road) return { straight: road }; }
      if (h.board && h.exit && h.board.lat != null && h.exit.lat != null) return { straight: [[h.board.lat, h.board.lng], [h.exit.lat, h.exit.lng]] };
      return null;
    }).filter(Boolean);
    root.appendChild(buildMap(mapLegs, origin, dest, walks));
    root.appendChild(legendBox(hops));
    root.appendChild(tripActions());
    root.appendChild(againWrap());
  }
  function renderOff(root, meta, offHops) {
    var hops = meta.hops;
    var top = el("section", "ans-top");
    var main = el("div", "ans-main");
    main.appendChild(el("p", "ans-times", offHops[0].status === "boats" ? tx("nisyrosVolcLine") : tx("offUnconfHead")));
    var metaRow = el("div", "ans-meta");
    var seenLine = {};
    hops.forEach(function (hop) {
      var key = hop.kind === "ktel" ? "ktel" : (hop.line && hop.line.id);
      if (!key || seenLine[key]) return;
      seenLine[key] = 1;
      var badge = el("span", "ans-line");
      var sw = el("span", "ans-swatch");
      sw.style.background = (hop.line && hop.line.color) || (hop.kind === "ktel" ? "#7a6b50" : "#1f8f93");
      badge.appendChild(sw);
      if (hop.kind !== "ktel" && hop.line && (hop.line.id === "nisyros" || hop.line.id === "nisyros-vulkaan")) {
        badge.className += hop.line.id === "nisyros" ? " nis-line nis-muni" : " nis-line nis-volc";
      }
      badge.appendChild(document.createTextNode(hop.kind === "ktel" ? "KTEL" : (tx("line") + " " + (hop.line ? displayLineNumber(hop.line) : ""))));
      metaRow.appendChild(badge);
    });
    main.appendChild(metaRow);
    main.appendChild(el("p", "ans-route", fieldName(1) + " \u2192 " + fieldName(2)));
    top.appendChild(main);
    top.appendChild(editAnswer());
    top.classList.add("ans-top-dup");
    root.appendChild(top);
    var card = el("section", "ans-card");
    offHops.forEach(function (hop) {
      var box = el("div", "ans-hop");
      box.appendChild(el("p", "bus-kind", tx("line") + " " + (hop.line ? displayLineNumber(hop.line) : "")));
      if (hop.status === "boats") {
        box.appendChild(el("p", "bus-note", tx("nisyrosVolcTime")));
        box.appendChild(el("p", "bus-price", tx("nisyrosVolcPrice")));
        box.appendChild(el("p", "bus-note", tx("nisyrosVolcEntry")));
      } else box.appendChild(el("p", "bus-none", panelTx().inactive));
      box.appendChild(el("p", "bus-label", tx("board")));
      box.appendChild(el("p", "bus-board", pname(hop.board)));
      box.appendChild(el("p", "bus-label", tx("exit")));
      box.appendChild(el("p", "bus-board", pname(hop.exit)));
      card.appendChild(box);
    });
    root.appendChild(card);
    var mapLegs = hops.map(function (h) {
      if (h.kind === "city" && h.line && h.dir) return { line: h.line, dir: h.dir, board: h.board && h.board.id, exit: h.exit && h.exit.id };
      return null;
    }).filter(Boolean);
    root.appendChild(buildMap(mapLegs, meta.origin, meta.dest, []));
    root.appendChild(legendBox(hops));
    root.appendChild(againWrap());
  }
  function legendBox(hops) {
    var legend = el("div", "bus-legend");
    legend.innerHTML = '<span class="swatch walk"></span> ' + tx("legendWalk") + ' <span class="swatch bus"></span> ' + tx("legendBus");
    var nis = (hops || []).filter(function (h) { return h.kind !== "ktel" && h.line && (h.line.id === "nisyros" || h.line.id === "nisyros-vulkaan"); })[0];
    if (nis) {
      var bus = legend.querySelector(".swatch.bus");
      if (nis.line.id === "nisyros") bus.style.borderTop = "5px solid #0d47a1";
      else bus.style.borderTop = "5px dashed #f57c00";
    }
    return legend;
  }
  var hotelsPromise = null;
  function loadHotels() {
    if (data && data.hotels) return Promise.resolve(data.hotels);
    if (hotelsPromise) return hotelsPromise;
    hotelsPromise = fetch("data/bus/hotels.json").then(function (r) { return r.json(); }).then(function (list) {
      data.hotels = list || [];
      return data.hotels;
    }).catch(function () {
      data.hotels = [];
      return data.hotels;
    });
    return hotelsPromise;
  }
  var tickCtx = null;
  function armTickAudio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!tickCtx) tickCtx = new AC();
    if (tickCtx.state === "suspended") tickCtx.resume();
    return tickCtx;
  }
  function ratchetTick() {
    var ac = armTickAudio();
    if (ac && ac.state === "running") {
      var now = ac.currentTime;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(2100, now);
      osc.frequency.exponentialRampToValueAtTime(700, now + 0.016);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.028);
    }
    if (navigator.vibrate) { try { navigator.vibrate(5); } catch (e) {} }
  }
  function armTimeWheel() {
    var list = document.querySelector(".time-wheel");
    if (!list || list.dataset.armed) return;
    list.dataset.armed = "1";
    var field = document.querySelector(".time-field");
    var current = list.querySelector(".time-slot.is-selected");
    var quiet = true;
    var lastPass = current ? current.dataset.t : "";
    function mark(slot) {
      var slots = list.querySelectorAll(".time-slot");
      var i;
      for (i = 0; i < slots.length; i++) {
        var on = slots[i] === slot;
        slots[i].classList.toggle("on", on);
        slots[i].classList.toggle("is-selected", on);
      }
    }
    function showInMiddle(slot, smooth) {
      if (!slot) return;
      var top = slot.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
      top = top - (list.clientHeight - slot.offsetHeight) / 2;
      if (top < 0) top = 0;
      if (smooth && list.scrollTo) list.scrollTo({ top: top, behavior: "smooth" });
      else list.scrollTop = top;
    }
    if (current) showInMiddle(current, false);
    setTimeout(function () { quiet = false; }, 80);
    list.addEventListener("pointerdown", function () { armTickAudio(); });
    list.addEventListener("click", function (ev) {
      var slot = ev.target.closest ? ev.target.closest(".time-slot") : null;
      if (!slot) return;
      forced = null;
      whenTime = slot.dataset.t;
      if (!whenDate) whenDate = athens().date;
      mark(slot);
      if (field) {
        field.value = whenTime;
        field.dataset.dirty = "1";
      }
      ratchetTick();
    });
    if (field) {
      field.addEventListener("focus", function () {
        setTimeout(function () { try { field.select(); } catch (e) {} }, 0);
      });
      function applyTyped(raw) {
        var parsed = parseClock(raw);
        if (!parsed) {
          if (whenTime) field.value = whenTime;
          return;
        }
        var changed = parsed !== whenTime;
        field.value = parsed;
        field.dataset.dirty = "1";
        if (!changed) return;
        forced = null;
        whenTime = parsed;
        if (!whenDate) whenDate = athens().date;
        var near = fmtMin(Math.round(toMin(parsed) / 10) * 10 % 1440);
        var slot = list.querySelector('[data-t="' + near + '"]');
        mark(slot);
        showInMiddle(slot, true);
        ratchetTick();
      }
      field.addEventListener("input", function () {
        field.dataset.dirty = "1";
        var digits = field.value.replace(/\D/g, "");
        if (digits.length >= 4) applyTyped(digits.slice(0, 4));
      });
      field.addEventListener("blur", function () { if (field.dataset.dirty === "1") applyTyped(field.value); });
      field.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { applyTyped(field.value); field.blur(); }
      });
    }
    list.addEventListener("scroll", function () {
      var mid = list.scrollTop + list.clientHeight / 2;
      var slots = list.querySelectorAll(".time-slot");
      var best = null, bestD = 1e9, i, center;
      for (i = 0; i < slots.length; i++) {
        center = slots[i].offsetTop + slots[i].offsetHeight / 2;
        if (Math.abs(center - mid) < bestD) { bestD = Math.abs(center - mid); best = slots[i]; }
      }
      if (!best || best.dataset.t === lastPass) return;
      lastPass = best.dataset.t;
      if (quiet) return;
      ratchetTick();
    }, { passive: true });
  }
  var TRIP_KEY = "hk-bus-trips";
  function readTrips() {
    try {
      var list = JSON.parse(localStorage.getItem(TRIP_KEY) || "[]");
      return Array.isArray(list) ? list.slice(0, 10) : [];
    } catch (e) { return []; }
  }
  function writeTrips(list) {
    try { localStorage.setItem(TRIP_KEY, JSON.stringify(list.slice(0, 10))); } catch (e) {}
  }
  function currentTrip() {
    return {
      from: fromId,
      to: toId,
      day: whenDate || "",
      time: whenTime || "",
      mode: whenAim || "depart",
      geo: fromGeo ? 1 : 0,
      lat: fromLat,
      lng: fromLng,
      togeo: toGeo ? 1 : 0,
      tolat: toLat,
      tolng: toLng,
      skip: skipLeg || ""
    };
  }
  function sameTrip(a, b) {
    if (!a || !b) return false;
    if (a.from !== b.from || a.to !== b.to) return false;
    if ((a.day || "") !== (b.day || "") || (a.time || "") !== (b.time || "")) return false;
    if ((a.mode || "depart") !== (b.mode || "depart")) return false;
    if ((a.skip || "") !== (b.skip || "")) return false;
    if ((a.geo ? 1 : 0) !== (b.geo ? 1 : 0)) return false;
    if ((a.togeo ? 1 : 0) !== (b.togeo ? 1 : 0)) return false;
    if (a.geo && b.geo) {
      return Math.round(Number(a.lat) * 1e4) === Math.round(Number(b.lat) * 1e4) && Math.round(Number(a.lng) * 1e4) === Math.round(Number(b.lng) * 1e4);
    }
    return true;
  }
  function tripWhen(t) {
    if (!t.day && !t.time) return tx("departNow");
    var today = athens().date;
    var date = t.day || today;
    var time = t.time ? showTime(t.time) : "";
    var mode = t.mode === "arrive" ? tx("arriveWord") : tx("departWord");
    var day = "";
    if (date === addDays(today, 1)) day = tx("tomorrowWord");
    else if (date !== today) day = capWord(tx(athensWeekday(date)));
    var bit = mode + (time ? " " + time : "");
    if (t.mode === "arrive" && !day) return bit;
    if (day) return day + " · " + bit;
    return bit;
  }
  function tripQuery() {
    var q = new URLSearchParams();
    q.set("from", fromId);
    q.set("to", toId);
    if (whenDate) q.set("day", whenDate);
    if (whenTime) q.set("time", whenTime);
    q.set("mode", whenAim || "depart");
    if (skipLeg === "first" || skipLeg === "second") q.set("skip", skipLeg);
    if (fromGeo && fromLat != null && fromLng != null) {
      q.set("geo", "1");
      q.set("lat", String(Math.round(fromLat * 1e5) / 1e5));
      q.set("lng", String(Math.round(fromLng * 1e5) / 1e5));
    }
    if (toGeo && toLat != null && toLng != null) {
      q.set("togeo", "1");
      q.set("tolat", String(Math.round(toLat * 1e5) / 1e5));
      q.set("tolng", String(Math.round(toLng * 1e5) / 1e5));
    }
    return q;
  }
  function tripUrl() {
    return location.origin + location.pathname + "?" + tripQuery().toString();
  }
  function isPreviewUrl() {
    return /^\?https?:\/\//i.test(location.search || "");
  }
  function syncUrl() {
    var swapped = false;
    var returnSkip = skipLeg, returnForced = forced;
    try {
      if (returnView && outboundSnap) { endsRestore(outboundSnap); swapped = true; }
      syncUrlInner();
    } catch (e) {}
    if (swapped) {
      var o = outboundSnap;
      var id = o.fromId; fromId = o.toId; toId = id;
      fromGeo = o.toGeo; toGeo = o.fromGeo;
      fromLat = o.toLat; toLat = o.fromLat;
      fromLng = o.toLng; toLng = o.fromLng;
      skipLeg = returnSkip; forced = returnForced;
    }
  }
  function syncUrlInner() {
    try {
      if (isPreviewUrl()) return;
      if (!planned || !fromId || !toId) {
        if (toId && !fromId) {
          var nextTo = location.pathname + "?to=" + encodeURIComponent(toId);
          if (location.pathname + location.search !== nextTo) history.replaceState(null, "", nextTo);
          return;
        }
        if (location.search) history.replaceState(null, "", location.pathname);
        return;
      }
      var next = location.pathname + "?" + tripQuery().toString();
      if (location.pathname + location.search !== next) history.replaceState(null, "", next);
    } catch (e) {}
  }
  function parseQueryParams() {
    var out = new URLSearchParams();
    try {
      var s = location.search || "";
      if (/^\?https?:\/\//i.test(s)) {
        var qi = s.indexOf("?", 1);
        if (qi > 0) new URLSearchParams(s.slice(qi + 1)).forEach(function (v, k) { out.set(k, v); });
      } else if (s) {
        new URLSearchParams(s).forEach(function (v, k) { out.set(k, v); });
      }
      var h = (location.hash || "").replace(/^#\??/, "");
      if (h && h.indexOf("=") > 0) {
        new URLSearchParams(h).forEach(function (v, k) { if (!out.has(k)) out.set(k, v); });
      }
    } catch (e) {}
    return out;
  }
  function readTripQuery() {
    var q = parseQueryParams();
    var from = q.get("from"), to = q.get("to");
    if (to && !from && /^[a-z0-9-]{1,80}$/i.test(to)) {
      if (place(to)) toId = to;
      return;
    }
    if (!from || !to || !/^[a-z0-9-]{1,80}$/i.test(from) || !/^[a-z0-9-]{1,80}$/i.test(to)) return;
    fromId = from;
    toId = to;
    whenDate = q.get("day") || "";
    whenTime = q.get("time") || "";
    if (q.get("mode") === "arrive" || q.get("mode") === "depart") whenAim = q.get("mode");
    if (q.get("skip") === "first" || q.get("skip") === "second") skipLeg = q.get("skip");
    else skipLeg = "";
    if (q.get("geo") === "1") {
      var lat = Number(q.get("lat")), lng = Number(q.get("lng"));
      if (isFinite(lat) && isFinite(lng)) { fromGeo = true; fromLat = lat; fromLng = lng; }
    }
    toGeo = false;
    toLat = null;
    toLng = null;
    if (q.get("togeo") === "1") {
      var tlat = Number(q.get("tolat")), tlng = Number(q.get("tolng"));
      if (isFinite(tlat) && isFinite(tlng)) { toGeo = true; toLat = tlat; toLng = tlng; }
    }
    planned = true;
  }
  function applyTrip(t) {
    fromId = t.from;
    toId = t.to;
    whenDate = t.day || "";
    whenTime = t.time || "";
    whenAim = t.mode === "arrive" ? "arrive" : "depart";
    fromGeo = !!t.geo;
    fromLat = t.geo && t.lat != null ? Number(t.lat) : null;
    fromLng = t.geo && t.lng != null ? Number(t.lng) : null;
    toGeo = !!t.togeo;
    toLat = t.togeo && t.tolat != null ? Number(t.tolat) : null;
    toLng = t.togeo && t.tolng != null ? Number(t.tolng) : null;
    skipLeg = t.skip === "first" || t.skip === "second" ? t.skip : "";
    planned = true;
    sheet = "";
    forced = null;
    needPulse = "";
    scrollKey = "top";
    render();
  }
  function savedList(list) {
    var box = el("section", "saved-trips");
    box.appendChild(el("h2", "", tx("savedTitle")));
    list.forEach(function (t, index) {
      var row = el("div", "saved-row");
      var open = el("button", "saved-open");
      open.type = "button";
      open.appendChild(document.createTextNode(nameOf(t.from) + " \u2192 " + nameOf(t.to)));
      open.appendChild(el("small", "", tripWhen(t)));
      open.addEventListener("click", function () { applyTrip(t); });
      var x = el("button", "saved-x", "\u00d7");
      x.type = "button";
      x.setAttribute("aria-label", tx("removeTrip"));
      x.addEventListener("click", function () {
        var next = readTrips();
        next.splice(index, 1);
        writeTrips(next);
        render();
      });
      row.appendChild(open);
      row.appendChild(x);
      box.appendChild(row);
    });
    return box;
  }
  function shareBlurb() {
    var meta = withSkip(buildHops(chosenClock().date));
    var hop = null, i;
    for (i = 0; i < (meta.hops || []).length; i++) {
      if (meta.hops[i].line) { hop = meta.hops[i]; break; }
    }
    var line = "";
    if (hop) {
      var kind = hop.kind === "ktel" ? "KTEL" : (tx("line") + " " + (displayLineNumber(hop.line) || ""));
      var board = hop.board ? pname(hop.board) : "";
      line = "\n" + kind + (board ? " \u00b7 " + board : "");
    }
    return fieldName(1) + " \u2192 " + fieldName(2) + "\n" + whenLabel() + line + "\n" + tripUrl();
  }
  function tripActions() {
    var row = el("div", "trip-actions");
    var mine = currentTrip();
    var saved = sameTrip(readTrips().filter(function (t) { return sameTrip(t, mine); })[0], mine);
    var save = el("button", "bus-btn", saved ? tx("savedTrip") : tx("saveTrip"));
    save.type = "button";
    save.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 3h10a1 1 0 0 1 1 1v17l-6-3.2L6 21V4a1 1 0 0 1 1-1z"/></svg>');
    save.addEventListener("click", function () {
      var list = readTrips().filter(function (t) { return !sameTrip(t, mine); });
      if (!saved) list.unshift(mine);
      writeTrips(list);
      render();
    });
    var wa = document.createElement("a");
    wa.className = "bus-btn";
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.href = "https://wa.me/?text=" + encodeURIComponent(shareBlurb());
    wa.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3a8.5 8.5 0 0 0-7.4 12.6L3.5 20.5l5-1.3A8.5 8.5 0 1 0 12 3zm4.2 11.6c-.2.5-1 .9-1.4 1-.4 0-.8.2-2.6-.5-2.2-.9-3.6-3.1-3.7-3.2-.1-.2-.9-1.2-.9-2.3s.6-1.6.8-1.8.4-.3.6-.3h.4c.1 0 .3 0 .5.4.2.5.6 1.6.7 1.7.1.1.1.3 0 .5l-.3.4c-.1.2-.3.3-.1.6.1.3.6 1.1 1.4 1.8.9.8 1.7 1 2 .1.2-.1.3-.3.5-.2l1.5.7c.2.1.3.2.4.3.1.4 0 .8-.2 1.1z"/></svg>');
    wa.appendChild(document.createTextNode(tx("shareWa")));
    row.appendChild(save);
    row.appendChild(wa);
    return row;
  }
  function boot() {
    fetch("data/bus/stadsbus.json?v=15").then(function (r) { return r.json(); }).then(function (json) {
      data = json;
      return loadKtel();
    }).then(function () {
      addKtelPlaces();
      readTripQuery();
      render();
      setTimeout(loadHotels, 800);
    }).catch(function () {
      var root = document.getElementById("busApp");
      if (root) root.textContent = tx("loadFail");
    });
  }
  document.addEventListener("hk-lang", function () { loadMapTx(); if (data) render(); if (mapUi && mapUi.refreshPlaces) mapUi.refreshPlaces(); });
  var viewTimer = 0;
  function onViewport() {
    fitPad();
    clearTimeout(viewTimer);
    viewTimer = setTimeout(function () {
      var node = document.querySelector(".bus-sheet");
      if (!node || !window.visualViewport) return;
      var vv = window.visualViewport;
      var nodeWhen = node.classList.contains("bus-sheet-when");
      if (nodeWhen) {
        var kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
        node.style.bottom = "0px";
        node.style.height = "100dvh";
        node.style.paddingBottom = (68 + kb) + "px";
        return;
      }
      var cover = Math.max(72, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      node.style.bottom = cover + "px";
    }, 40);
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", onViewport);
  }
  window.addEventListener("resize", onViewport);

  /* ---- Kaart-demo (alleen Nederlands): haltes kiezen op een kaart ---- */
  var MAPTX = {};
  function loadMapTx() {
    MAPTX = {
      pick: tx("mapPick"), titleFrom: tx("mapTitleFrom"), titleTo: tx("mapTitleTo"), close: tx("mapClose"), all: tx("mapAll"),
      ktel: "KTEL", boardHere: tx("mapBoard"), goHere: tx("mapGoHere"), mine: tx("myloc"), loading: tx("mapLoading"), loadFail: tx("mapLoadFail"),
      locDenied: tx("mapLocDenied"), locFar: tx("mapLocFar"), locBusy: tx("mapLocBusy"), line: tx("line"), lineL: tx("mapLineL"), linesL: tx("mapLinesL"),
      begin: tx("mapBegin"), end: tx("mapEnd"), dashNote: tx("mapDashNote"), hintBegin: tx("mapHintBegin"), hintEnd: tx("mapHintEnd"), hintDash: tx("mapHintDash"),
      summerWord: tx("mapSummerWord"), summerNote: tx("mapSummerNote"), zoomIn: tx("mapZoomIn"), zoomOut: tx("mapZoomOut"), kosKtel: tx("mapKosKtel"), attrib: tx("mapAttrib")
    };
  }
  loadMapTx();
  var KTEL_PLACE = { kos: "harbour", airport: "airport", kardamena: "sight-kardamena", tigaki: "sight-tigaki", zia: "sight-zia", mastichari: "sight-mastichari", marmari: "sight-marmari", antimachia: "antimachia", pyli: "pyli", "kefalos-kamari": "kefalos" };
  /* CartoDB Voyager geeft nu "API key required"-tegels. Esri World Street Map toonde Griekse plaatsnamen; daarom Esri Light Gray Base (rustig, licht, geen sleutel, zonder tekst):
     de belangrijke plaatsen krijgen onze eigen, leesbare namen (zie PLACE_LABELS). */
  var MAP_TILES = {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}",
    attribution: function () { return 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin &middot; ' + hx('credit') + ' (&copy; ' + MAPTX.attrib + ')'; }
  };
  var myPos = null;
  var mapStep = 1;
  var mapUi = null;
  var mapStopList = null;
  var activeLines = {};
  function activeLineKeys() { return LINE_ORDER.filter(function (k) { return !!activeLines[k]; }); }
  var mapIsland = "kos";
  function isNisLine(k) { return k === "nisyros" || k === "nisyros-vulkaan"; }
  function islandLineKeys() { return LINE_ORDER.filter(function (k) { return mapIsland === "nisyros" ? isNisLine(k) : !isNisLine(k); }); }
  function allLinesOn() {
    var keys = islandLineKeys();
    return activeLineKeys().length === keys.length && keys.every(function (k) { return !!activeLines[k]; });
  }
  var MAP_ROUTES = {"lines":{"nisyros":"orm~EuqrdDkDqDmDbC_@mI_EsO`FuEkAaZfDiPc@eGh@oKo@_IPuGrB_H`CeDv@iEeCsAuCQm@qDwD}@V}ArC}CLcHiK[_DmBMgDqAcA}BqFq@_HZmDoCqEeHkEoHmBlNcBhA}@@qBcE_DLqFi@vF~ExCApBiA|@mNbBnHlBbBtAd@Fi@}@Tu@xImC|DSn@qBs@}Bz@eB~HWuBkGPcCmEsDnB_F`Eu@oDoDSsByAoABuGrBoA?yApFhBVnDbCbCbAaCdHHRmEdJ{B|@gCfLe@Zy@eCuDcAeKnA_DrDWnQhIj@GHuCbBnG{@n@{GuAuC\\PbFdEtOgFjFB~@|@{AdEcBr@_BRh@Ch@OsAs@~A{GvDzFcHmEkSdD{@`KhGbEp@d@qByAsQp@sBxGvDdBI`DwCzPx@xCqG`IqEbDyJhCcB~@yBjH}CpDQnKzCvBc@dEd@rDmDjDmNvEo@bD|CjDjHnAtMhDxK`CxC~DzBfH`PrH~C`BtB@lDkBbH","nisyros-vulkaan":"orm~EuqrdDkDqDmDbC_@mI_EsO`FuEkAaZfDiPc@eGh@oKo@_IPuGrB_H`CeDv@iEeCsAuCQm@qDwD}@V}ArC}CLcHiK[_DmBMgDqAcA}BqFq@_HZmDoCqEeEkDTu@~HcCvE]n@qBs@}Bz@eBdIc@{B_GPcCmEsDnB_F`Eu@oDoDSsByAoABuGrBoA?yApFhBVnDbCbCbAaCdHHRmEdJ{B|@gCfLe@Zy@sBeCuAaJZoDhBwAhFd@bN~Gj@GHuCvArHaMkA_@^HlBdD{@`KhGdJtBbPoDzHExEtBhBcBhBDtB_E|JkHWlB}B|A{A|CyC|KsTdDyJ~FSxBtF_@bCpAfJzOtM|@|UtH~QbBhVjH|MdK","1":"k|d`F_rqeDd@c@RT`A[hDaGrDyRXsMd@wBvPsR`E}FdAmBrAsFzAgCrAmFdA_JpHitALqHUqMpFv@lAmAl@GHa@a@KsA~BtAmDLaChBgBx@qCl@Pz@hFW~Dd@kAlAR@QoAAe@jAV_EmAyFg@@m@lC}AxAkEwBw@eCYO\\cGuBaEeCAMd@TDNm@lBBpA|Dd@\\v@sGuOg@mE_O[uAFm@z@YjLzDP`FQaFkL{DaAb@XxBlE~NtOf@f@oBvFuKdCaXjA}HxAmDdIqMjCqDdIwFaAeAZ_@x@@AtAdFoDzA_BxFaIMmBk@PU[r@i@V^^i@_@e@c@~@b@t@BzAuI`LaLxHP^^QIk@tKwHlMaQd@\\s@xGf@T@[e@g@t@cIrBeCrBuAnJkBla@mCvPeDtAXr@j@n@xAtH`TlIjJEx@cAkCcFkFgAsB`Cy@yBsHuASqAb@fEbL|GdIC|GnEbQ","2":"uge`FoipeDcAy@uCcFk@P_PjPyIlHv@`Dmq@nQuAgK|Ag@Ao@iBPCi@z@IRb@\\A@n@iBl@tAfKmNpDYaB]B]{@D]E\\\\z@\\CX`BaMbDO`AZtBjBpE|HjPbIxNnDoDh@bA`@`AkAeCoDnDhVdc@z]x~@hFnOhBfJnBbFd@`@z@MdA_CxKiGdG]Z`@BxFfArIeLdEYT@r@RNNSKeAdLeEgAsIAoHcHp@yKhGeA~B{@Le@a@oBcFiBgJiFoO{]y~@m`@_s@iL}V[uBFy@dJgCH\\f@GTOA_@kIxBp@rBq@sBeBl@XhD`B~DfI|Pl`@~r@hIgB{@AmGhBz]x~@hFnOhBfJnBbFd@`@z@MdA_CxKiGdG]Z`@@u@]RZ`@BxFfArIlCdI~@xA|BxBnBxCnH~GfKuFjAvBiEtIa@|AAvDHlJfBpXj@hCF`Dd@|Bb@vJqLx@?p@w@D","3":"uge`FoipeDgCwCcEtDnBpDlFyCXFFi@]ECf@XFFi@nC{ArE|FlOxIHd@d@@zDpIxA|LBpBxAZjI|OdDlEvCvH|GzKlDbHfAvAt@`@~DkDt@gNhBmKd@oMAgF^uBpAeDD_D~AsDz@mMIaBvDbArAnAzBeE{BdEsAoAwDcAH`B{@lM_BrDE~CqAdD_@tB@fFe@nM}A~JsE`B_BADbB_ElDbD|FtEfDhG`LxDbA`B`ChEpC@zCrGtNGz@iCpE@xAdBbGdC`CnAvF","4":"uge`FoipeDgCwCcEtDnBpDlFyCXFFi@]ECf@XFFi@nC{ArE|FlOxIHd@d@@zDpI|ApMe@xSn@`Qg@vJHzCxDlVxCvIpBbIpArRp@zDrB`HC|@f@LxA`FNhJ|A|PKfQhBpMSl@f@h@fAvHvB~J~Jf`@xGjRj@zOfBrN_INy@rFuGrAM|B}@dAaABsAcAcC{@kEVeE`CiN_Bv@yJF_Js@{Le@}BGaDk@iCgBqXImJ@wD`@}AhEuIkAwBgKtFoH_HoByC}ByB_AyAmCeIgAsIAoHcHp@yKhGeA~B{@Le@a@oBcFiBgJiFoO{]y~@hIgB{@AmGhBiVec@nDoDh@bA`@`AkAeCoDnDcIyN}HkPyBaGO_BZk@rI{BH\\f@GTOA_@xbAwWlMyG","5":"k|d`F_rqeDd@c@RT`A[hDaGrDyRXsMd@wBvPsR`E}FdAmBrAsF|BwEvB}NpHitALqHUqMpFv@lAmAt@QGc@W?Ut@mAlAqFw@xBeW}BwEeCAKTH\\Xu@lBBpA|Dd@\\v@sGuOg@mFkRVg@n@IjLzDP`FQaFkL{DaAb@XxBlE~NtOf@f@oBvFuKnDg^`@wBxAmDtLeR`JuGaAeAZ_@x@@AtAdFoDhN}Qd@\\s@xGf@T@[e@g@t@cIrBeCrBuAnJkBla@mCvPeDhCdA|CvIpAc@tARxBrHaCx@fArBlH|HEx@i@_BC|G|CtMPBpAzEh@TbAoArAKFcBGbBsAJsAnA{@}Ao@sCQCv@~DlE|K|@vA|HlDd@nArB~LxBzDXrEtCxDRr@lArTh@`A\\FnG[l@r@TbAi@rEbCzCR|@q@jF^v@`F~EjBbGv@fENS","6":"k|d`F_rqeDUZLVmCrCGr@FvClA~Bj@zC?rHiCbFoCzA]ECf@XFFi@nC{ArE|FlOxIHd@d@@zDpIxA|LBpBbBj@`IlOdDlEvCvH|GzKlDbHfAvAt@`@rCuBdChDsAzCtDhHn@j@dDt@tBrChDjBT|@GpBrGtNGz@iCpE@xAdBbGdC`CnBlIBxCjAjBNdHgBxAkARaBW_CJxG@zBcBOeHkAkBCyCgByHmCuCmBgHRuAzBqD@qAmG_NFqBU}@iDkBuBsCyDcAiGaLmCuB~DkDt@gNhBmKd@oMAgF^uBpAeDD_DmCoC_CqDqLwJ{HmJ}@k@sDs@m@wAwAmAkGoCs@O_@fAcA\\gCq@ImKhBqFhAaf@iHe@nBgMlCl@yAnLyIgAmDhR","7":"k|d`F_rqeDd@c@RT`A[hDaGrDyRZaNl@yBlPcR`E}FdAmBrAsFzAgCrAmF`FuA~CsBnFcK^oC|F}PpFcDtA\\]hHXbB|ArAxIR^TcA|Cs@`H|@`D`B^Z`@NlJxArC`A\\PrCjCrCe@rBy@r@_@`AgDl\\_AfFw@hAyCUyFeCgBUeCsBa@?gBjAkCTe@iEd@hESjAiC~E]vBiBhDwNwAeFwAiDPLmCS_OaFkKc@[YFW]oIxJ]z@k@~OmDhR"},"ktelBack":{"marmari":"s}``FgdsdDULmCgD}AaCeAqBYw@u@cBk@w@MW]iBOi@Ym@]k@yAgBWY[WeEeCS[o@mBcB_DMQOM{@e@QOSc@SsAAk@FQlFaBnBs@rOeFlIyChPkFhH{AvAAtCKf@C~@OvBs@xC{@~EaBhEqApBq@|FoCT[qKgi@kA_BsB{@u@eAuBiLkBkNwC_G{A{Eg@mFGsG[aD}B_NsLkd@MuCj@gKg@wD_EgPsIuXaEgQo@{I@qIxA}RBsCmCeN{@mJcCiJ_AaKj@yc@uAab@m@{EcEqMo@oDeA{SyC}IeBeNc@gOu@uCyA{CyBwGyKkb@wB_KgAwHg@i@Rm@iBqMJgQ}A}POiJyAaFg@MB}@sBaHq@{DqAsRqBcIyCwIyDmVImC?N?]DoA^aF@eAA[QsFAa@EaAA]E{@Ag@CWDWB[B_AFcBLyEB_A@w@BYHQFGFCDEDG@K@IAKEGEGCAWq@GWE]SsACSKDS@E?y@AmBCeCXg@?[KEEQOICIA_BU}AMgAKo@E}AQ?ENiDBkAHYd@_Bh@aAPk@BM`@oBp@cDH[p@eDDOVkAJi@TmA^{BZcBRwA@MrAORA@`AFn@\\}@FO?f@","kefalos":"}og_FivpcDI@KCOf@SVCR?NFV^d@NHfKlC|@\\zAv@|B`Bv@^NDzBh@xANhGb@_ByH@g@DYJYx@mARa@L[V}@nAkGBYCsA@]H]N[`@o@`@cAP_AR}CL{@LURUx@e@RGPA~AX^?XKNQTo@NyBAyBOoBi@iDG{@GcB]yBu@aDGk@A[HaB?WEOGIk@h@eDbCeAp@YJg@H}AFeC@wAG{Hw@{B]}HqBkCgA_AQC@eAUuDsA]EY?@SEEGAGDAD?HDFc@rAm@~AHx@d@fC@z@]XWD{BmDs@qAoEmK_AqBcQ{a@uBuE]m@k@y@iCkDwDqFcCgDeBgBaDuC]c@a@{@G[OiEOu@Yo@[e@]]oC{BSWO_@Ko@o@kCq@gB[g@e@m@iAcASIW]KYIu@Ak@BkCE_@GWMW_CiDS_@Ww@Gc@EkANkSEi@EOSc@uAcBQ[k@iBgAsEkAuDoDuJk`@{cAa@mA[kA[}AKu@OmBcBs_@Iw@QkAQu@u@gBgFkJmCiE{@iAwAcBaBeB}LuLqEiEw@}@{@qAo@wAg@gBaAaEk@eDMsAE}A@gBJ{ATcBLm@|F{RTqAFu@DyA?m@IsDaAsZWmFWiB[oAi@iBuA}DoHcSGUEw@Bo@PwAXoD^wHbDa{@JmBPaALe@Pc@z@aBb@iANeA?_@Iu@Om@]o@c@m@iL{NaAuAaAgA_A}@k@a@cAk@}Ai@{@SaDQYE{@U{Au@a@Ye@c@uSkTgC{C}@sAc@w@cBgDeGwMoG}MKUAMg@q@w@s@e@Y{@[g@Ia@Ci@@wDV{@Rg@VwK~Gu@b@oAl@SFo@BUEaJmDYEm@Am@Ho@XgOnKuFxDgAp@_@N[F{@Dm@Gk@Q]Sk@e@g@w@O[}B}GYuAEc@A]@y@BWN_AHY\\w@NWPSf@e@bIcGn@k@r@eATg@Pi@^oBt@wERaBD}@?]E_AUgBiGgZASBi@RWJWDW@WAYEUIUW[KIYIe@@WJQPQZGXCd@Ff@JXNTHFVJRB\\RJJT`@ZrA|Au@VQh@`BrAfFpB~FvAtDFX`@lAAFBPCRKXIJoBvA_@~@n@tAJGPW^QxDsCHU@MCIUi@U]i@AAGIKKEG@_@i@KWMKyA{DqB_GsAgFa@qAUi@QW_@c@QMS]Ii@@WAYEUIUMQUSYIY?]_@M_@wBiKu@cDOe@i@eAk@q@g@a@}@e@i@OiAGgBFmVxAwH^_BNm@Km@c@c@KQDMHQb@AR@TLb@BVAX]hAWn@g@v@]^cDvCoMfLe@j@c@t@g@nAOh@SbAUr@k@pAm@hASl@UjAUfCI^_@~@}@dA_Az@wMlL_@XeAl@kDrAm@^y@r@cApAkBhDyDtGqClEqD~EsDtEwEhGuA|AgAx@WNcBl@}Cd@sC\\_KvAmBR}IjA}Y`EqOpBaEd@kAZsElBoBf@kFl@MF[F]BeEJKAKFM?ECIO?UJOHCH@FUB]CsE@a@LiAPu@NWFCV@HB|AbAf@RH?NGHSHo@LmBLg@fAyBV{@Cy@?yBHcAE_A]qDCkAAgJGiBQoCa@eD?a@J_BAa@O}AKk@CY?[DW@c@QyBDiBFeAPyAb@oBN_Bk@cA[{@kBiGg@eAgBkFkC_Ma@oC]eBg@gBi@iAoAwAU[Ue@eA}CgAgCQ_AA{BJ{IDuAL{ABq@k@}KGeB?k@PkD\\}DZaBdAsGH}@DeAGwBPeA?MMe@QQc@UWSWa@g@mA[mAaAeD}BqGyCaHgBoD{AiCa@y@Ww@GWCWA[FmAl@{GTwDpCw^nBeXD[L]Wi@{@oCsD}M[aAkBgEwK}ToG_RkBmGcJ}\\s@mD]sB{G`DqBp@iEpA_F`ByCz@wBr@_ANg@BuCJwA@iHzAiPjFmIxCsOdFoBr@cFzAMJCJ?ZTbBHRHNPNf@Vb@ZvAdCwAeCc@[g@WQOSc@SsAAk@FQHEbF{AnBs@rOeFlIyChPkFoAuHc@aDiFs[Kc@_Fa[wCaQqCeQwF}\\y@yF{Fc^s@oD_@{AuH}UqFgQcBaFKc@pD{AnFiChAy@bC_CjAsArAmAhAk@tAe@`E{@hDe@xBIp@KROBIBe@y@_Ec@iCWuCIiC@qIT}Dr@aIN}BBsCMqAmBcIQoAe@eFK_BIg@y@iC{@gDMw@OcAo@}HE}@NePDgCRgEFiC?{AGiBa@_HG_CEeGKkEc@yFM{@Mk@w@yC{@mCoAiDq@oDSqCIqEMuCWaDKg@y@aCk@kAY{@WqAmAoJ[sDM_E?eDG}@a@iBSk@c@_AC@BA[k@c@cAkAiD}@}CiByHmAgEkAuE}BoIuB_KYaBcBcMcAuGCe@AiBFkEHiDEoCW_D]_CYoCKeBEyB?}BCcAEm@QaAs@wB{@yBq@uB}@eDm@eDKeAe@sGKwCWwCMk@uAcFMs@m@kBkBkF_@oBS}AWyAIy@qAwHQsAImA?mADoA^aF@eAA[QsFAa@EaAA]E{@Ag@CWDWB[B_AFcBLyEB_A@w@BYHQFGFCDEDG@K@IAKEGEGCAWq@GWE]SsACSKDS@E?y@AmBCeCXg@?[KEEQOICIA_BU}AMgAKo@E}AQ?ENiDBkAHYd@_Bh@aAPk@BM`@oBp@cDH[p@eDDOVkAJi@TmA^{BZcBRwA@MrAORA@`AFn@\\}@FO?f@","kardamena":"{ho_F}jtdDrBv@fAl@`@Nx@`@R`@BVBdFDlBHdB?h@Et@Kt@Ut@qAlCSt@S|AC^CxCEtYK`BWzA]lAcAlCeC|F_@vAWxAQtAW~CSpAUjAMd@k@lAk@`Ag@n@uB|Bq@bA_@z@a@pA[lAeGfVo@~Bg@xA[n@g@x@WXc@b@SNSLk@VgA\\c@HeD^iB\\iP|DkF|AiAf@{A~@y@n@y@x@gK|LoEfFqBdCiE~Eq@|@wA|Bi@tAY`Ae@zBcJrr@Md@EHSRW@WJQPQZCJEXAXBXHZLVPPVJ\\B^GVSh@?RDPLp@z@Th@`@pArAfFpB~FvAtDFX`@lAAFBPCRKXIJoBvA_@~@n@tAJGPW^QxDsCHU@MSi@S_@KIe@?AGIKKEG@_@i@KWMKyA{DqB_GsAgFa@qAUi@QW_@c@QMS]Ii@@WAYEUIUMQUSYIY?]_@M_@wBiKu@cDOe@i@eAk@q@g@a@}@e@i@OiAGgBFmVxAwH^_BNm@Km@c@c@KQDMHQb@AR@TLb@BVAX]hAWn@g@v@]^cDvCoMfLe@j@c@t@g@nAOh@SbAUr@k@pAm@hASl@UjAUfCI^_@~@}@dA_Az@wMlL_@XeAl@kDrAm@^y@r@cApAkBhDyDtGqClEqD~EsDtEwEhGuA|AgAx@WNcBl@}Cd@sC\\_KvAmBR}IjA}Y`EqOpBaEd@kAZsElBoBf@kFl@MF[FcFNKAKFM?ECIO?UJOHCH@FUB]CsE@a@LiAPu@NWFCV@HB|AbAf@RH?NGHSHo@LmBLg@fAyBV{@Cy@?yBHcAE_A]qDCkAAgJGiBQoCa@eD?a@J_BAa@O}AKk@CY?[DW@c@QyBDiBFeAPyAb@oBN_Bk@cA[{@kBiGg@eAgBkFkC_Ma@oC]eBg@gBi@iAoAwAU[Ue@eA}CgAgCQ_AA{BJ{IDuAL{ABq@k@}KGeB?k@PkD\\}DZaBdAsGH}@DeAGwBPeA?MMe@QQc@UWSWa@g@mA[mAaAeD}BqGyCaHgBoD{AiCa@y@Ww@GWCWA[FmAl@{GTwDpCw^nBeXD[L]Wi@{@oCsD}M[aAkBgEwK}ToG_RkBmGcJ}\\s@mD]sB{G`DqBp@iEpA_F`ByCz@wBr@_ANg@BuCJwA@iHzAiPjFmIxCsOdFoBr@cFzAMJCJ?ZTbBHRHNPNf@Vb@ZvAdCwAeCc@[g@WQOSc@SsAAk@FQHEbF{AnBs@rOeFlIyChPkFoAuHc@aDiFs[Kc@_Fa[wCaQqCeQwF}\\y@yF{Fc^s@oD_@{AuH}UqFgQcBaFKc@pD{AnFiChAy@bC_CjAsArAmAhAk@tAe@`E{@hDe@xBIp@KROBIBe@y@_Ec@iCWuCIiC@qIT}Dr@aIN}BBsCMqAmBcIQoAe@eFK_BIg@y@iC{@gDMw@OcAo@}HE}@NePDgCRgEFiC?{AGiBa@_HG_CEeGKkEc@yFM{@Mk@w@yC{@mCoAiDq@oDSqCIqEMuCWaDKg@y@aCk@kAY{@WqAmAoJ[sDM_E?eDG}@a@iBSk@c@_AC@BA[k@c@cAkAiD}@}CiByHmAgEkAuE}BoIuB_KYaBcBcMcAuGCe@AiBFkEHiDEoCW_D]_CYoCKeBEyB?}BCcAEm@QaAs@wB{@yBq@uB}@eDm@eDKeAe@sGKwCWwCMk@uAcFMs@m@kBkBkF_@oBS}AWyAIy@qAwHQsAImA?mADoA^aF@eAA[QsFAa@EaAA]E{@Ag@CWDWB[B_AFcBLyEB_A@w@BYHQFGFCDEDG@K@IAKEGEGCAWq@GWE]SsACSKDS@E?y@AmBCeCXg@?[KEEQOICIA_BU}AMgAKo@E}AQ?ENiDBkAHYd@_Bh@aAPk@BM`@oBp@cDH[p@eDDOVkAJi@TmA^{BZcBRwA@MrAORA@`AFn@\\}@FO?f@","zia":"go{_Fmh`eDSEELMJcAh@KBIAKICa@HiAAmAO][_@GSDUEu@Mo@]c@c@c@u@g@mA[_@?YEqBMm@Ac@DKLEl@LZJLLDrBCJFN^Ef@OX]N_@AeAQa@I[MUo@YqCMkBAo@Ky@KSa@IWDaCx@sAX_@Go@[UCQ?IBIJOzAa@v@a@\\_@HQ@QAq@]SQS_@Qs@AYFe@@YAUEUUe@a@WWEyCMM?[FQLINCTBhBHh@Tj@Zf@Ph@Dn@?\\I^IBSGGONq@Aa@GKk@]WUw@_BU]UKmCeCMEM?KDGHEL?PBRFN\\Tt@VPJbA`A^p@Nn@Bh@CPGLWVIB[?WMIIKMO[g@m@y@q@Y[W[o@cAGOCQDiAQc@ICSBKPCL@h@Lx@N`@hApAHPBLCRGDO@SOa@w@q@u@gBaAOOQa@G_@Oc@MG]NGPDf@JXBNCNEHQNc@DUAUUGMESIwAMo@SOOCYDKJGLAX@R`@hD?PCNGJIF_@?OCMIo@cAOo@Ea@Mi@MGOAOFGP?z@ThDBlAKd@UVMDM?OEOQIWEYAsBC[EWaA_DKGOCUNGPARJXNRCb@KNUBMAOMGSESQiBGOIIMCMBKJELARBTj@~ADRARENIHMBMAMKq@kBIKKEO?IFILCL?RBNVr@DR?PIPQDg@EkBe@eBi@]@e@XmAtAe@p@g@h@WNYJaB`@qDjAqDv@mCf@WHc@RMJ_@r@MLQHsCRcD`@_@Ki@u@YYQES?i@F}@TmA`AuF`E{DdBk@PcAJqBECM[mEIg@y@iC{@gD]{Bo@}HE}@TmTRgEFiC?{AGiBa@_HG_CEeGKkEc@yFM{@Mk@w@yC{@mCoAiDq@oDSqCIqEMuCWaDKg@y@aCk@kAY{@WqAmAoJ[sDM_E?eDG}@a@iBSk@c@_AC@BA[k@c@cAkAiDc@yAYcAiByHmAgEkAuE}BoIuB_KYaBcBcMcAuGCe@AiBFkEHiDEoCW_D]_CYoCKeBEyB?}BCcAEm@QaAs@wB{@yBq@uB}@eDm@eDKeAe@sGKwCWwCMk@uAcFMs@m@kBkBkF_@oBS}AWyAIy@qAwHUkBEu@?mADoA^aF@eAA[QsFAa@EaAA]E{@Ag@CWDWB[B_AFcBLyEB_A@w@BYHQFGFCDEDG@K@IAKEGEGCAWq@GWE]SsACSKDS@E?y@AmBCeCXg@?[KEEQOICIA_BU}AMgAKo@E}AQ?ENiDBkAHYd@_Bh@aAPk@BM`@oBp@cDH[p@eDDOVkAJi@TmA^{BZcBRwA@MrAORA@`AFn@\\}@FO?f@","airport":"w_s_FoajdDVh@JGPW^QxDsCHU@MSi@S_@KIe@?AGIKKEG@_@i@KWMKyA{DqB_GsAgFa@qAUi@QW_@c@QMS]Ii@@WAYEUIUMQUSYIY?]_@M_@iAwFcBuHOe@i@eAu@{@w@i@c@Si@OiAGgBFmVxAwH^_BNm@Km@c@c@Ki@WSYWg@e@mAsD_IyAqAcGgBmB{AmHoIoEyJyL{LoFkD}MyD_BaAwAaD_A{K_AsC}JcRuFaI_CyE_BWmAv@wA|Dq@pD{BdDcAA{BgByDmAkA\\kAtAc@CkHqGyBMu@g@SuAfAyBBoBq@_BiFuH}G_BuIj@uKkFkHiCcAy@yC}E_B{AiO{G}GcEyFeGwAgCkGoTcOe[{JmZcJ}\\kNsr@kA_BsB{@u@eAuBiLkBkNwC_G{A{Eg@mFGsG[aD}B_NsLkd@MuCj@gKg@wD_EgPsIuXaEgQo@{I@qIxA}RBsCmCeN{@mJcCiJ_AaKj@yc@uAab@m@{EcEqMo@oDeA{SyC}IeBeNc@gOu@uCyA{CyBwGyKkb@wB_KgAwHg@i@Rm@iBqMJgQ}A}POiJyAaFg@MB}@sBaHq@{DqAsRqBcIyCwIyDmVImC?N?]DoA^aF@eAA[QsFAa@EaAA]E{@Ag@CWDWB[B_AFcBLyEB_A@w@BYHQFGFCDEDG@K@IAKEGEGCAWq@GWE]SsACSKDS@E?y@AmBCeCXg@?[KEEQOICIA_BU}AMgAKo@E}AQ?ENiDBkAHYd@_Bh@aAPk@BM`@oBp@cDH[p@eDDOVkAJi@TmA^{BZcBRwA@MrAORA@`AFn@\\}@FO?f@","tigaki":"k_d`FacaeDSBAHEDEDWDS@SFKLGVA\\@j@Bj@F~AH~A@ZPzDL|CFbB@h@@NF~AF|ABTD`@F`ADdBDrA@lABlAKx@?N?L@RDZLp@@r@@FH|BH|BBdA?@@F?j@CfB@pBCn@?\\EjAAbAAb@Ab@?zC@z@@T@NNp@D\\?ZE^Gf@Cd@@r@JdAB~@B`A?h@DxAFpADjA@t@@TBdA?NB`A@t@?f@AhA?vAGrC?JE~CC|B?^ArB@fB@~AXALCJEtAq@d@UjAg@XK\\MrAi@LGbAc@hAg@j@U`@QLGfBw@dC_AVMZK~BeAfBq@r@[|Ay@lBy@b@STKvB{@\\O~@e@NGp@]nAm@hAy@NOj@k@fAcAjAsArAmAhAk@f@Ql@Sx@SHAp@MjAWbBUdAOTATAlAEd@BTANAFAB?LCNEEMIYWkAa@{AWo@AGSeAM{@WuCIiC@qIT}Dr@aIN}BBsCMqAmBcIQoAe@eFK_BIg@y@iC{@gDMw@OcAo@}HE}@NePDgCRgEFiC?{AGiBa@_HG_CEeGKkEc@yFM{@Mk@w@yC{@mCoAiDq@oDSqCIqEMuCWaDKg@y@aCk@kAY{@WqAmAoJ[sDM_E?eDG}@a@iBSk@c@_AC@BA[k@c@cAkAiD}@}CiByHmAgEkAuE}BoIuB_KYaBcBcMcAuGCe@AiBFkEHiDEoCW_D]_CYoCKeBEyB?}BCcAEm@QaAs@wB{@yBq@uB}@eDm@eDKeAe@sGKwCWwCMk@uAcFMs@m@kBkBkF_@oBS}AWyAIy@qAwHQsAImA?mADoA^aF@eAA[QsFAa@EaAA]E{@Ag@CWDWB[B_AFcBLyEB_A@w@BYHQFGFCDEDG@K@IAKEGEGCAWq@GWE]SsACSKDS@E?y@AmBCeCXg@?[KEEQOICIA_BU}AMgAKo@E}AQ?ENiDBkAHYd@_Bh@aAPk@BM`@oBp@cDH[p@eDDOVkAJi@TmA^{BZcBRwA@MrAORA@`AFn@\\}@FO?f@","pyli":"om{_FstwdDz@uBb@O[iBq@i@kDM_D|@}OtBs@ZmBrCiHdH{HtA}N[uJrGcD|@kAC}CeAqFsCkDkCkAcBiD_Is@ImElAsB{@u@eAuBiLkBkNwC_G{A{Eg@mFGsG[aD}B_NsLkd@MuCj@gKg@wD_EgPsIuXaEgQo@{I@qIxA}RBsCmCeN{@mJcCiJ_AaKj@yc@uAab@m@{EcEqMo@oDeA{SyC}IeBeNc@gOu@uCyA{CyBwGyKkb@wB_KgAwHg@i@Rm@iBqMJgQ}A}POiJyAaFg@MB}@sBaHq@{DqAsRqBcIyCwIyDmVI{Cf@wJA[QsFAa@EaAA]E{@Ag@CWDWB[B_AFcBLyEB_A@w@BYHQFGFCDEDG@K@IAKEGEGCAWq@GWE]SsACSKDS@E?y@AmBCeCXg@?[KEEQOICIA_BU}AMgAKo@E}AQ?ENiDBkAHYd@_Bh@aAPk@BM`@oBp@cDH[p@eDDOVkAJi@TmA^{BZcBRwA@MrAORA@`AFn@\\}@FO?f@"},"ktelLines":{"citybus":"cku_Foj{dDGzDFn@fA|ElC{@rBe@@x@H`AAXGP_@f@IXOzAm@~@@Xf@v@Hh@H|FBfHHXPFdBGzBAd@RNPRh@t@~EHzA?n@GzAh@dH`@fCNlBT|@fGjO|Av@fC|ArBxBhAhB`@b@V`@l@nA|@|CfBtDjApBvCdDjCpEbAdCdE`IVt@n@lCzDhBlH|Cpi@bVvk@|VhM|F|ClABBKVcDhHaB~DdDbB|ArAhCnARD|AhAd@VL@RMhAgBVm@r@mC~AiIdCpBx@z@|AhApDvCdGnIdEfFXf@fJ|MbAbBvDxF|@bAlD`F~EzJnGjJpB`CT^Rd@tAtE~CnJfArCfAdFv@rH|@lFRdDAn@FX?Z?[GY@o@SeD}@mFw@sHgAeFgAsC_DoJuAuESe@U_@qBaC_GuI~FtIpB`CT^Rd@tAtE~CnJfArCfAdFdBfBjBj@PRZl@TNl@NRNZf@jAdENRbBj@TNTZVv@P`ELXd@n@`@`@R`@n@zB^p@j@bBv@rAxAbHRdBVvAZdAPXd@`@AR","tigaki":"wid`FuspeD?g@Xk@|CID|HPjBCrG@nAER?`EBxDHtDBh@vA`K]dNGrDHjAd@tNAdA_@`FEnA?lAHlAPrApAvHHx@VxAR|A^nBjBjFl@jBLr@tAbFLj@VvCJvCd@rGJdAl@dD|@dDp@tBz@xBr@vBP`ADl@BbA?|BDxBJdBXnC\\~BV~CDnCIhDGjE@hBBd@bAtGbBbMX`BtB~J|BnIjAtElAfEhBxH|@|CjAhDb@bAZj@C@BAb@~@Rj@`@hBF|@?dDL~DZrDlAnJVpAXz@j@jAx@`CJf@V`DLtCHpERpCp@nDnAhDz@lCv@xCLj@Lz@b@xFJjEDdGF~B`@~GFhB?zAGhCSfEEfCOdPD|@n@|HNbALv@z@fDx@hCHf@J~Ad@dFPnAlBbILpACrCO|Bs@`IU|DApIHhCVtCb@hCx@~D????AXAJADABCBOJKBe@FmADU@U@eANcBTkAVq@LI@y@Rm@Rg@PiAj@[Xw@r@kArAgAbAk@j@ONiAx@oAl@q@\\OF_Ad@]NwBz@UJc@RmBx@}Ax@s@ZgBp@_CdA[JWLeC~@gBv@MFa@Pk@TiAf@cAb@MFsAh@]LYJkAf@e@TuAp@KDMBY@A_BAgB@sB?_@B}BD_D?KFsC?wA@iA?g@Au@CaA?OCeAAUAu@EkAGqAEyA?i@CaAC_AKeAAs@Be@Fg@D_@?[E]Oq@AOAUA{@?{C@c@@c@@cADkA?]Bo@AqBBgB?k@AG?ACeAI}BI}BAGAs@Ac@Ac@?_@Aa@Co@CmAAmAEsAC{@Ai@GaAEa@CUG}AEgAAWAOAi@GcBM}CQ{DA[I_BG_BCk@Ak@@]FWJMRGRAVEDEDE@IRC","zia":"wid`FuspeD?g@Xk@|CID|HPjBCrG@nAER?`EBxDHtDBh@vA`K]dNGrDHjAd@tNAdA_@`FEnA?lAHlAPrApAvHHx@VxAR|A^nBjBjFl@jBLr@tAbFLj@VvCJvCd@rGJdAl@dD|@dDp@tBz@xBr@vBP`ADl@BbA?|BDxBJdBXnC\\~BV~CDnCIhDGjE@hBBd@bAtGbBbMX`BtB~J|BnIjAtElAfEhBxH|@|CjAhDb@bAZj@C@BAb@~@Rj@`@hBF|@?dDL~DZrDlAnJVpAXz@j@jAx@`CJf@V`DLtCHpERpCp@nDnAhDz@lCv@xCLj@Lz@b@xFJjEDdGF~B`@~GFhB?zAGhCSfEUlTD|@n@|H\\zBz@fDx@hCHf@ZlEBLpBDbAKj@QzDeBtFaElAaA|@Uh@GR?PDXXh@t@^JbDa@rCSPILM^s@LKb@SVIlCg@pDw@pDkA`Ba@XKVOf@i@d@q@lAuAd@Y\\AdBh@jBd@f@DPEHQ?QESWs@CO?SBMHMHGN?JDHJp@jBLJL@LCHIDO@SESk@_BCU@SDMJKLCLBHHFNPhBDRFRNLL@TCJOBc@OSKY@SFQTONBJF`A~CDVBZ@rBDXHVNPNDL?LETWJe@CmAUiD?{@FQNGN@LFLh@D`@Nn@n@bALHNB^?HGFKBO?Qa@iDAS@YFMJKXENBRNLn@HvADRFLTTT@b@EPODIBOCOKYEg@FQ\\OLFNb@F^P`@NNfB`Ap@t@`@v@RNNAFEBSCMIQiAqAOa@My@Ai@BMJQRCHBPb@EhABPFNn@bAVZXZx@p@f@l@NZJLHHVLZ?HCVWFMBQCi@Oo@_@q@cAaAQKu@W]UGOCS?QDMFIJEL?LDlCdCTJT\\v@~AVTj@\\FJ@`@Op@FNRFHCH_@?]Eo@Qi@[g@Uk@Ii@CiBBUHOPMZGL?xCLVD`@VTd@DT@TAXGd@@XPr@R^RPp@\\P@PA^I`@]`@w@N{AHKHCf@Bn@Z^FrAY`Cy@VE`@HJRJx@@n@LjBXpCTn@ZL`@HdAP^@\\ONYDg@O_@KGsBBMEKMM[Dm@JMb@El@@pBLXD^?lAZt@f@b@b@\\b@Ln@Dt@ETFRZ^N\\@lAIhAB`@JHH@JCbAi@LKDMRD","marmari":"wid`FuspeDXsA|CIVhLDh\\zAjLe@xSn@`Qg@vJHzCxDlVxCvIpBbIpArRp@zDrB`HC|@f@LxA`FNhJ|A|PKfQhBpMSl@f@h@fAvHvB~JxKjb@xBvGxAzCt@tCb@fOdBdNxC|IdAzSn@nDbEpMl@zEtA`b@k@xc@~@`KbChJz@lJlCdNCrCyA|RApIn@zI`EfQrItX~DfPf@vDk@fKLtCrLjd@|B~MZ`DFrGf@lFzAzEvC~FjBjNtBhLt@dArBz@jA~ApKfi@UZ}FnCqBp@iEpA_F`ByCz@wBr@_ANg@BuCJwA@iHzAiPjFmIxCsOdFoBr@mF`BGP@j@RrARb@PNz@d@NLLPbB~Cn@lBRZdEdCZVVXxAfB\\j@Xl@Nh@\\hBLVj@v@t@bBXv@dApB|A`ClCfDTM","pyli":"wid`FuspeDXsA|CIVhLDh\\zAjLe@xSn@`Qg@vJHzCxDlVxCvIpBbIpArRp@zDrB`HC|@f@LxA`FNhJ|A|PKfQhBpMSl@f@h@fAvHvB~JxKjb@xBvGxAzCt@tCb@fOdBdNxC|IdAzSn@nDbEpMl@zEtA`b@k@xc@~@`KbChJz@lJlCdNCrCyA|RApIn@zI`EfQrItX~DfPf@vDk@fKLtCrLjd@|B~MZ`DFrGf@lFzAzEvC~FjBjNtBhLt@dArBz@lEmAr@HhD~HjAbBjDjCpFrC|CdAjABbD}@tJsG|NZzHuAhHeHlBsCr@[|OuB~C}@jDLp@h@ZhBc@N{@tB","airport":"wid`FuspeDXsA|CIVhLDh\\zAjLe@xSn@`Qg@vJHzCxDlVxCvIpBbIpArRp@zDrB`HC|@f@LxA`FNhJ|A|PKfQhBpMSl@f@h@fAvHvB~JxKjb@xBvGxAzCt@tCb@fOdBdNxC|IdAzSn@nDbEpMl@zEtA`b@k@xc@~@`KbChJz@lJlCdNCrCyA|RApIn@zI`EfQrItX~DfPf@vDk@fKLtCrLjd@|B~MZ`DFrGf@lFzAzEvC~FjBjNtBhLt@dArBz@jA~AjNrr@bJ|\\zJlZbOd[jGnTvAfCxFdG|GbEhOzG~AzAxC|EbAx@jHhCtKjFtIk@|G~AhFtHp@~ACnBgAxBRtAt@f@xBLjHpGb@BjAuAjA]xDlAzBfBbA@zBeDp@qDvA}DlAw@~AV~BxEtF`I|JbR~@rC~@zKvA`D~A`A|MxDnFjDxLzLnExJlHnIlBzAbGfBxApArD~Hd@lABPXfADr@AR@TP^LJNBXCJGJMFOZWTKtBSvH_@tW}A~@ChAFh@Nb@Rv@h@t@z@h@dANd@bBtHhAvFD^Ah@ELYb@GXCXBd@HZLVPPVJRBh@GVS`@AZF^Zb@l@Tf@`@rArAfFpB~FvAtDFX`@lAAFBPCRKXIJoBvAKTAHKNENVj@","kardamena":"wid`FuspeD?g@Xk@|CID|HPjBCrG@nAER?`EBxDHtDBh@vA`K]dNGrDHjAd@tNAdA_@`FEnA?lAHlAPrApAvHHx@VxAR|A^nBjBjFl@jBLr@tAbFLj@VvCJvCd@rGJdAl@dD|@dDp@tBz@xBr@vBP`ADl@BbA?|BDxBJdBXnC\\~BV~CDnCIhDGjE@hBBd@bAtGbBbMX`BtB~J|BnIjAtElAfEhBxH|@|CjAhDb@bAZj@C@BAb@~@Rj@`@hBF|@?dDL~DZrDlAnJVpAXz@j@jAx@`CJf@V`DLtCHpERpCp@nDnAhDz@lCv@xCLj@Lz@b@xFJjEDdGF~B`@~GFhB?zAGhCSfEEfCOdPD|@n@|HNbALv@z@fDx@hCHf@J~Ad@dFPnAlBbILpACrCO|Bs@`IU|DApIHhCVtCb@hCx@~DCd@CHSNq@JyBHiDd@aEz@uAd@iAj@sAlAkArAcC~BiAx@oFhCqDzAJb@bB`FpFfQtH|U^zAr@nDzFb^x@xFvF|\\pCdQvC`Q~E`[Jb@hFr[b@`DnAtHiPjFmIxCsOdFoBr@cFzAIDGP@j@RrARb@PNf@Vb@ZvAdCwAeCc@[g@WQOIOISUcB?[BKLKbF{AnBs@rOeFlIyChPkFhH{AvAAtCKf@C~@OvBs@xC{@~EaBhEqApBq@zGaD\\rBr@lDbJ|\\jBlGnG~QvK|TjBfEZ`ArD|Mz@nCVh@M\\EZoBdXqCv^UvDm@zGGlA@ZBVFVVv@`@x@zAhCfBnDxC`H|BpG`AdDZlAf@lAV`@VRb@TPPLd@?LQdAFvBEdAI|@eArG[`B]|DQjD?j@FdBj@|KCp@MzAEtAKzI@zBP~@fAfCdA|CTd@TZnAvAh@hAf@fB\\dB`@nCjC~LfBjFf@dAjBhGZz@j@bAO~Ac@nBQxAGdAEhBPxBAb@EV?ZBXJj@N|A@`@K~A?`@`@dDPnCFhB@fJBjA\\pDD~@IbA?xBBx@Wz@gAxBMf@MlBIn@IROFI?g@S}AcAICWAGBOVQt@MhAA`@BrEC\\GTIAIBKN?THNDBL?JGJ@bFOZGLGjFm@nBg@rEmBjA[`Ee@pOqB|YaE|IkAlBS~JwArC]|Ce@bBm@VOfAy@tA}AvEiGrDuEpD_FpCmExDuGjBiDbAqAx@s@l@_@jDsAdAm@^YvMmL~@{@|@eA^_AH_@TgCTkARm@l@iAj@qATs@RcANi@f@oAb@u@d@k@nMgLbDwC\\_@f@w@Vo@\\iATSn@]JMFOBS?UMe@UMWEQDMHQb@AR@THTTTNBXCJGJMFOZWTKTC~AOvH_@tW}A~@ChAFh@Nb@Rv@h@t@z@h@dANd@bBtHhAvFD^Ah@ELYb@GXCXBd@HZLVPPVJRBh@GVS`@AZF^Zb@l@Tf@`@rArAfFpB~FvAtDFX`@lAAFBPCRKXIJoBvA_@~@n@tAJGPW^QxDsCHU@MSi@S_@KIe@?AGIKKEG@_@i@KWMKyA{DqB_GsAgFa@qAUi@QW_@c@QMS]Ii@@WAYEUIUMQISI[Aq@bJsr@d@{BXaAh@uAvA}Bp@}@hE_FpBeCnEgFfK}Lx@y@x@o@zA_AhAg@jF}AhP}DhB]dD_@b@IfA]j@WRMROb@c@VYf@y@Zo@f@yAn@_CdGgVZmA`@qA^{@p@cAtB}Bf@o@j@aAj@mALe@TkARqAV_DPuAVyA^wAdC}FbAmC\\mAV{AJaBDuYByCB_@R}ARu@pAmCTu@Ju@Du@?i@IeBEmBCeFCWSa@y@a@a@OgAm@sBw@","kefalos":"wid`FuspeD?g@Xk@|CID|HPjBCrG@nAER?`EBxDHtDBh@vA`K]dNGrDHjAd@tNAdA_@`FEnA?lAHlAPrApAvHHx@VxAR|A^nBjBjFl@jBLr@tAbFLj@VvCJvCd@rGJdAl@dD|@dDp@tBz@xBr@vBP`ADl@BbA?|BDxBJdBXnC\\~BV~CDnCIhDGjE@hBBd@bAtGbBbMX`BtB~J|BnIjAtElAfEhBxH|@|CjAhDb@bAZj@C@BAb@~@Rj@`@hBF|@?dDL~DZrDlAnJVpAXz@j@jAx@`CJf@V`DLtCHpERpCp@nDnAhDz@lCv@xCLj@Lz@b@xFJjEDdGF~B`@~GFhB?zAGhCSfEEfCOdPD|@n@|HNbALv@z@fDx@hCHf@J~Ad@dFPnAlBbILpACrCO|Bs@`IU|DApIHhCVtCb@hCx@~DCd@CHSNq@JyBHiDd@aEz@uAd@iAj@sAlAkArAcC~BiAx@oFhCqDzAJb@bB`FpFfQtH|U^zAr@nDzFb^x@xFvF|\\pCdQvC`Q~E`[Jb@hFr[b@`DnAtHiPjFmIxCsOdFoBr@cFzAIDGP@j@RrARb@PNf@Vb@ZvAdCwAeCc@[g@WQOIOISUcB?[BKLKbF{AnBs@rOeFlIyChPkFhH{AvAAtCKf@C~@OvBs@xC{@~EaBhEqApBq@zGaD\\rBr@lDbJ|\\jBlGnG~QvK|TjBfEZ`ArD|Mz@nCVh@M\\EZoBdXqCv^UvDm@zGGlA@ZBVFVVv@`@x@zAhCfBnDxC`H|BpG`AdDZlAf@lAV`@VRb@TPPLd@?LQdAFvBEdAI|@eArG[`B]|DQjD?j@FdBj@|KCp@MzAEtAKzI@zBP~@fAfCdA|CTd@TZnAvAh@hAf@fB\\dB`@nCjC~LfBjFf@dAjBhGZz@j@bAO~Ac@nBQxAGdAEhBPxBAb@EV?ZBXJj@N|A@`@K~A?`@`@dDPnCFhB@fJBjA\\pDD~@IbA?xBBx@Wz@gAxBMf@MlBIn@IROFI?g@S}AcAICWAGBOVQt@MhAA`@BrEC\\GTIAIBKN?THNDBL?JGJ@dEK\\CZGLGjFm@nBg@rEmBjA[`Ee@pOqB|YaE|IkAlBS~JwArC]|Ce@bBm@VOfAy@tA}AvEiGrDuEpD_FpCmExDuGjBiDbAqAx@s@l@_@jDsAdAm@^YvMmL~@{@|@eA^_AH_@TgCTkARm@l@iAj@qATs@RcANi@f@oAb@u@d@k@nMgLbDwC\\_@f@w@Vo@\\iATSn@]JMFOBS?UMe@UMWEQDMHQb@AR@THTTTNBXCJGJMFOZWTKTC~AOvH_@tW}A~@ChAFh@Nb@Rv@h@t@z@h@dANd@bBtHhAvFD^Ah@ELYb@GXCXBd@HZLVPPVJRBh@GVS`@AZF^Zb@l@Tf@`@rArAfFpB~FvAtDFX`@lAAFBPCRKXIJoBvA_@~@n@tAJGPW^QxDsCHU@MCIUi@U]i@AAGIKKEG@_@i@KWMKyA{DqB_GsAgFa@sAUg@QW_@c@QMS]Ii@@WAYEUIUMQGOi@YKJW@WJQPQZId@AXFf@JXNTHFVJRB\\R`@l@nAzFrDpQTfBD~@?\\E|@S`Bu@vE_@nBQh@Uf@s@dAo@j@cIbGg@d@QROV]v@IXO~@CVAx@@\\Db@XtA|B|GNZf@v@j@d@\\Rj@Pl@Fz@EZG^OfAq@tFyDfOoKn@Yl@Il@@XD`JlDTDn@CRGnAm@t@c@vK_Hf@Wz@SvDWh@A`@Bf@Hz@Zd@Xv@r@f@p@@LJTnG|MdGvMbBfDb@v@|@rAfCzCtSjTd@b@`@XzAt@z@TXD`DPz@R|Ah@bAj@j@`@~@|@`AfA`AtAhLzNb@l@\\n@Nl@Ht@?^OdAc@hA{@`BQb@Md@Q`AKlBcD`{@_@vHYnDQvACn@Dv@FTnHbStA|Dh@hBZnAVhBVlF`ArZHrD?l@ExAGt@UpA}FzRMl@UbBKzAAfBD|ALrAj@dD`A`Ef@fBn@vAz@pAv@|@pEhE|LtL`BdBvAbBz@hAlChEfFjJt@fBPt@PjAHv@bBr_@NlBJt@Z|AZjA`@lAj`@zcAnDtJjAtDfArEj@hBPZtAbBRb@DNDh@OjSDjAFb@Vv@R^~BhDLVFVD^CjC@j@Ht@JXV\\RHhAbAd@l@Zf@p@fBn@jCJn@N^RVnCzB\\\\Zd@Xn@Nt@NhEFZ`@z@\\b@`DtCdBfBbCfDvDpFhCjDj@x@\\l@tBtEbQza@~@pBnElKhCYl@Mh@uAb@sAF@FCX?\\DbBj@EFDGpAf@hCd@jCfA|HpBzB\\zHv@vAFdCA|AGf@IXKdAq@vB}Al@e@j@i@FHDN?VI`B@ZFj@t@`D\\xBFbBFz@h@hDNnB@xBOxBUn@OPYJ_@?_BYQ@SFy@d@STMTMz@S|CQ~@a@bAa@n@OZI\\A\\BrACXoAjGW|@MZS`@y@lAKXEXAf@~AxHiGc@yAO{Bi@OEw@_@}BaB{Aw@}@]gKmCOI_@e@GW?OBSRWNg@JBHA"}};
  function loadCluster() {
    if (loadCluster.p) return loadCluster.p;
    loadCluster.p = loadLeaflet().then(function (L) {
      if (L.markerClusterGroup) return L;
      return new Promise(function (ok, fail) {
        ["MarkerCluster.css", "MarkerCluster.Default.css"].forEach(function (f) {
          var css = document.createElement("link");
          css.rel = "stylesheet";
          css.href = "https://unpkg.com/leaflet.markercluster@1.5.3/dist/" + f;
          document.head.appendChild(css);
        });
        var s = document.createElement("script");
        s.src = "https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js";
        s.onload = function () { ok(window.L); };
        s.onerror = fail;
        document.head.appendChild(s);
      });
    });
    loadCluster.p.catch(function () { loadCluster.p = null; loadLeaflet.p = null; });
    return loadCluster.p;
  }
  /* Elke KTEL-lijn is een eigen lijn op de kaart (sleutel "K-<id>"), te kiezen via de knoppen bovenaan. */
  var KTEL_LINES = [
    { id: "kefalos", color: "#d97706", short: "KE" }, { id: "kardamena", color: "#0891b2", short: "KD" },
    { id: "airport", color: "#111827", short: "LU" },
    { id: "marmari", color: "#84cc16", short: "MR" },
    { id: "pyli", color: "#4f46e5", short: "PY" }, { id: "zia", color: "#c026d3", short: "ZI" },
    { id: "tigaki", color: "#ca8a04", short: "TI" },
    { id: "citybus", color: "#f97316", short: "CB", seasonal: true }
  ];
  var KTEL_ALL_COLOR = "#d97706";
  var KTEL_NAMES = { kefalos: "Kos – Kefalos", kardamena: "Kos – Kardamena", marmari: "Kos – Marmari", pyli: "Kos – Pyli", zia: "Kos – Zia", tigaki: "Kos – Tigaki", airport: "Kos – Airport", citybus: "Citybus Kardamena" };
  var KTEL_AIRPORT = { nl: "Luchthaven", de: "Flughafen", en: "Airport", it: "Aeroporto", tr: "Havalimanı", es: "Aeropuerto" };
  var LINE_COLOR = { "1": "#0f766e", "2": "#2563eb", "3": "#7c3aed", "4": "#16a34a", "5": "#dc2626", "6": "#db2777", "7": "#64748b", "nisyros": "#0d47a1", "nisyros-vulkaan": "#f57c00" };
  var LINE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "nisyros", "nisyros-vulkaan"];
  var KTEL_BY_ID = {};
  KTEL_LINES.forEach(function (k) { LINE_COLOR["K-" + k.id] = k.color; LINE_ORDER.push("K-" + k.id); KTEL_BY_ID[k.id] = k; });
  function isKtelKey(k) { return typeof k === "string" && k.indexOf("K-") === 0; }
  function ktelName(key) {
    var id = String(key).replace(/^K-/, "");
    return KTEL_NAMES[id] || id;
  }
  var KTEL_ROUTE_KEY = { kefalos: "kefalosRoute", kardamena: "kardamenaRoute", airport: "airportRoute", zia: "ziaRoute", marmari: "marmariRoute", tigaki: "tigakiRoute" };
  function ktelKeysFor(stopId) {
    var out = [];
    ((ktelData && ktelData.lines) || []).forEach(function (l) {
      var m = /^kos-(.+)$/.exec(l.id || "");
      if (!m || !KTEL_BY_ID[m[1]] || !l.stops || l.stops.indexOf(stopId) < 0) return;
      /* Lijnen met een eigen route (Kefalos, Kardamena): alleen haltes die echt op de gereden route liggen (de bus rijdt niet langs de andere planner-haltes). */
      var blk = KTEL_ROUTE_KEY[m[1]] && ktelData && ktelData[KTEL_ROUTE_KEY[m[1]]];
      if (blk && blk.routeStopIds && blk.routeStopIds.indexOf(stopId) < 0) return;
      out.push("K-" + m[1]);
    });
    /* Haltes die een lijn alleen onderweg aandoet (bijv. Mastichari op Kefalos/Kardamena): ook als ze in geen eigen kaartlijn staan. */
    Object.keys(KTEL_ROUTE_KEY).forEach(function (rid) {
      var rb = ktelData && ktelData[KTEL_ROUTE_KEY[rid]];
      if (!out.length && rb && rb.confirmedStops && rb.confirmedStops.indexOf(stopId) >= 0 && out.indexOf("K-" + rid) < 0) out.push("K-" + rid);
    });
    return out;
  }
  var KTEL_END_STOP = { kefalos: "kefalos-kamari", kardamena: "kardamena", marmari: "marmari", zia: "zia", tigaki: "kr-tigaki-v6q5", pyli: "pyli", airport: "airport" };
  function decodePoly(str) {
    var pts = [], i = 0, lat = 0, lng = 0;
    while (i < str.length) {
      var res = [0, 0], k;
      for (k = 0; k < 2; k++) {
        var shift = 0, result = 0, b;
        do { b = str.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
        res[k] = (result & 1) ? ~(result >> 1) : (result >> 1);
      }
      lat += res[0];
      lng += res[1];
      pts.push([lat / 1e5, lng / 1e5]);
    }
    return pts;
  }
  function lineLabel(key) { if (key === "nisyros") return tx("nisyrosLine"); if (key === "nisyros-vulkaan") return tx("nisyrosVolcLine"); if (key === "K-citybus") return ktelName(key); return isKtelKey(key) ? MAPTX.ktel + " " + ktelName(key) : MAPTX.line + " " + key; }
  function lineDashed(key) { return false; }

  function spotKey(lat, lng) { return lat.toFixed(5) + "," + lng.toFixed(5); }
  function collectMapStops() {
    if (mapStopList) return mapStopList;
    var out = [], bySpot = {};
    function add(s, keys) {
      var key = spotKey(s.lat, s.lng);
      var hit = bySpot[key];
      if (hit) {
        keys.forEach(function (k) { if (hit.lines.indexOf(k) < 0) hit.lines.push(k); });
        return hit;
      }
      s.lines = keys.slice();
      s.spot = key;
      s.begin = [];
      s.end = [];
      bySpot[key] = s;
      out.push(s);
      return s;
    }
    var done = {};
    data.lines.forEach(function (line) {
      line.directions.forEach(function (d) {
        d.stops.forEach(function (id) {
          var p = place(id);
          if (!p || p.lat == null || p.lng == null) return;
          var isKtel = !!ktelStop(id);
          add({ id: id, lat: p.lat, lng: p.lng, name: pname(p) }, isKtel ? [line.id].concat(ktelKeysFor(id)) : [line.id]);
        });
      });
    });
    var ks = (ktelData && ktelData.stops) || {};
    Object.keys(ks).forEach(function (key) {
      var s = ks[key];
      if (/^in-/.test(key) || s.routeOnly) return;
      var id = (/^out-/.test(key) || s.place) ? key : KTEL_PLACE[key];
      if (!id || !place(id) || s.lat == null) return;
      var kkeys = ktelKeysFor(key);
      if (!kkeys.length) return;
      add({ id: id, lat: s.lat, lng: s.lng, name: key === "kos" ? MAPTX.kosKtel : (/^out-/.test(key) ? pname(place(id)) : pnameKtel(s)) }, kkeys);
    });
    var kr = ktelData && ktelData.kefalosRoute;
    Object.keys(KTEL_ROUTE_KEY).forEach(function (rid) {
      var rb = ktelData && ktelData[KTEL_ROUTE_KEY[rid]], lk = "K-" + rid;
      if (!rb) return;
      /* Haltes uit de route die al als planner-halte bestaan (zelfde Plus Code): ook op deze lijn zetten. */
      (rb.confirmedStops || []).forEach(function (cid) {
        var cs = ks[cid], hit = cs && bySpot[spotKey(cs.lat, cs.lng)];
        if (!hit) { var pid = KTEL_PLACE[cid]; var pp = pid && place(pid); hit = pp && pp.lat != null && bySpot[spotKey(pp.lat, pp.lng)]; }
        if (hit && hit.lines.indexOf(lk) < 0) hit.lines.push(lk);
      });
      /* Haltes uit de routeblokken (officieel en onofficieel): op de kaart aan te tikken en te kiezen in de planner. */
      (rb.stops || []).forEach(function (rs) {
        var lks = [lk].concat((rs.alsoLines || []).map(function (a) { return "K-" + a.replace(/^kos-/, ""); }).filter(function (k) { return !!KTEL_BY_ID[k.slice(2)]; })); var h = add({ id: "kr-" + rs.id, lat: rs.lat, lng: rs.lng, name: pnameKtel(rs) }, lks);
        if (rs.terminal && h.end.indexOf(lk) < 0) h.end.push(lk);
      });
    });
    /* Zomerlijn Citybus Kardamena: alleen info op de kaart (geen opstappen/uitstappen kiezen, geen tijden). */
    var cb = ktelData && ktelData.citybusKardamena;
    if (cb && cb.stops) {
      cb.stops.forEach(function (cs) {
        var h = add({ id: "cb-" + cs.id, lat: cs.lat, lng: cs.lng, name: pnameKtel(cs), info: true }, ["K-citybus"]);
        if (cs.terminal && h.end.indexOf("K-citybus") < 0) h.end.push("K-citybus");
      });
    }
    out.forEach(function (s) {
      s.lines.sort(function (a, b) { return LINE_ORDER.indexOf(a) - LINE_ORDER.indexOf(b); });
    });
    data.lines.forEach(function (line) {
      var o = line.directions.filter(function (d) { return /-out$/.test(d.id); })[0] || line.directions[0];
      var a = place(o.stops[0]), z = place(o.stops[o.stops.length - 1]);
      if (a && a.lat != null && bySpot[spotKey(a.lat, a.lng)]) bySpot[spotKey(a.lat, a.lng)].begin.push(line.id);
      if (z && z.lat != null && bySpot[spotKey(z.lat, z.lng)]) bySpot[spotKey(z.lat, z.lng)].end.push(line.id);
    });
    var kos = ks.kos;
    if (kos && bySpot[spotKey(kos.lat, kos.lng)]) KTEL_LINES.forEach(function (kl) { if (kl.seasonal) return; bySpot[spotKey(kos.lat, kos.lng)].begin.push("K-" + kl.id); });
    KTEL_LINES.forEach(function (kl) {
      if ((kl.id === "kefalos" && kr) || kl.seasonal) return;
      var s = ks[KTEL_END_STOP[kl.id]], hit = s && s.lat != null && bySpot[spotKey(s.lat, s.lng)];
      if (hit && hit.end.indexOf("K-" + kl.id) < 0) hit.end.push("K-" + kl.id);
    });
    mapStopList = out;
    return out;
  }
  var mapRouteList = null;
  function collectMapRoutes() {
    if (mapRouteList) return mapRouteList;
    var list = [];
    LINE_ORDER.forEach(function (key) {
      var parts = [];
      if (isKtelKey(key)) {
        var kenc = MAP_ROUTES.ktelLines[key.slice(2)];
        if (!kenc) return;
        parts.push(decodePoly(kenc));
        if (MAP_ROUTES.ktelBack && MAP_ROUTES.ktelBack[key.slice(2)]) parts.push(decodePoly(MAP_ROUTES.ktelBack[key.slice(2)]));
      } else {
        var line = lineById(key);
        if (!line) return;
        var enc = MAP_ROUTES.lines[key];
        if (!enc && routeData && routeData[key] && routeData[key].points && routeData[key].points.length > 1) parts.push(routeData[key].points);
        else if (enc) parts.push(decodePoly(enc));
        else {
          var o = line.directions.filter(function (d) { return /-out$/.test(d.id); })[0] || line.directions[0];
          var pts = [];
          o.stops.forEach(function (id) { var p = place(id); if (p && p.lat != null) pts.push([p.lat, p.lng]); });
          parts.push(pts);
        }
      }
      list.push({ key: key, color: LINE_COLOR[key], dashed: lineDashed(key), parts: parts });
    });
    mapRouteList = list;
    return list;
  }
  function mapIconSvg() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8.1 9.1 6.15 14.8 8.4 20.5 6.15v9.5L14.8 17.85 9.1 15.65 4 17.45z"/><path d="M9.1 6.15v9.5M14.8 8.4v9.45"/><path d="M4 13.4C6.5 12.8 7.5 11.2 9.2 11.2c2.3 0 3.3 1.8 5.6 2.2 1.7.5 3.2 1.4 4.3 2.4"/><path d="M16.5 13.7c.7-1.9 2.1-2.8 4-3.5"/></svg>';
  }
  function mapIconButton(step) {
    var b = el("button", "plan-gps plan-mapbtn");
    b.type = "button";
    b.setAttribute("aria-label", MAPTX.pick);
    b.title = MAPTX.pick;
    b.insertAdjacentHTML("beforeend", mapIconSvg());
    b.addEventListener("click", function () { openMap(step); });
    return b;
  }
  function mapPickButton(step) {
    var b = el("button", "bus-btn loc-btn loc-map");
    b.type = "button";
    b.insertAdjacentHTML("beforeend", mapIconSvg().replace("<svg ", '<svg class="loc-icon" width="22" height="22" '));
    b.appendChild(document.createTextNode(" " + MAPTX.pick));
    b.addEventListener("click", function () { openMap(step); });
    return b;
  }
  function pickFromMap(step, stop) {
    try { window.dispatchEvent(new CustomEvent("hk-preview-pick", { detail: { step: step, id: stop.id, name: pname(stop), source: "map" } })); } catch (e) {}
    forced = null;
    if (step === 1) {
      fromId = stop.id;
      fromGeo = false;
      fromLat = null;
      fromLng = null;
    } else {
      toId = stop.id;
    }
    showAll = false;
    sheet = "";
    skipLeg = "";
    needPulse = "";
    planned = !!(fromId && toId);
    scrollKey = "top";
    closeMap();
    render();
  }
  function chipNode(key, kind) {
    var c = el("span", "hkmap-chip" + (kind ? " " + kind : ""), isKtelKey(key) ? KTEL_BY_ID[key.slice(2)].short : key);
    c.style.setProperty("--lc", LINE_COLOR[key]);
    return c;
  }
  function mapPopup(stop) {
    var box = el("div", "hkmap-pop");
    box.appendChild(el("p", "hkmap-pop-name", stop.name));
    if (NIS_INFO[stop.id]) box.appendChild(el("p", "nis-pop-sub", nisInfo(stop, "sub")));
    var role = [];
    function roleText(word, keys) {
      var nums = keys.filter(function (k) { return !isKtelKey(k); }).map(function (k) { return k === "nisyros" || k === "nisyros-vulkaan" ? lineLabel(k) : k; });
      var parts = [];
      if (nums.length) parts.push((nums.length > 1 ? MAPTX.linesL : MAPTX.lineL) + " " + nums.join(", "));
      var kk = keys.filter(isKtelKey);
      if (kk.length) parts.push(MAPTX.ktel + " " + kk.map(ktelName).join(", "));
      return word + ": " + parts.join(", ");
    }
    if (stop.begin && stop.begin.length) role.push(roleText(MAPTX.begin, stop.begin));
    if (stop.end && stop.end.length) role.push(roleText(MAPTX.end, stop.end));
    if (role.length) box.appendChild(el("p", "hkmap-pop-role", role.join(" \u00b7 ")));
    var badges = el("p", "hkmap-pop-badge");
    stop.lines.forEach(function (k) {
      var b = el("span", "hkmap-badge" + (lineDashed(k) ? " dashed" : "") + (k === "nisyros" ? " nis-badge-muni" : (k === "nisyros-vulkaan" ? " nis-badge-volc" : "")), lineLabel(k));
      b.style.setProperty("--lc", LINE_COLOR[k]);
      badges.appendChild(b);
    });
    box.appendChild(badges);
    var offLines = shownLines(stop).filter(mapLineInactive);
    if (offLines.length) box.appendChild(el("p", "hkmap-pop-note", offLines.length === 1 ? selectorLineName(offLines[0]) + " — " + panelTx().inactive : offLines.map(selectorLineName).join(", ") + " — " + panelTx().inactiveMany));
    var row = el("div", "hkmap-pop-btns");
    (stop.info ? [] : [[1, MAPTX.boardHere], [2, MAPTX.goHere]]).forEach(function (pair) {
      var b = el("button", "hkmap-btn " + (mapStep === pair[0] ? "primary" : "secondary"), pair[1]);
      b.type = "button";
      b.setAttribute("data-role", String(pair[0]));
      b.addEventListener("click", function () { pickFromMap(pair[0], stop); });
      row.appendChild(b);
    });
    if (row.childNodes.length) box.appendChild(row);
    return box;
  }
  function shownLines(stop) {
    var keys = activeLineKeys();
    var nisStop = stop.lines.some(isNisLine);
    if (mapIsland === "nisyros" && !nisStop) return [];
    if (mapIsland === "kos" && nisStop) return [];
    if (!keys.length) return stop.lines;
    return stop.lines.filter(function (k) { return !!activeLines[k]; });
  }
  function stopIcon(L, stop) {
    var on = (stop.id === fromId || stop.id === toId) ? " on" : "";
    var shown = shownLines(stop);
    var multi = shown.length > 1;
    var style = !multi && shown.length === 1 ? ' style="background:' + LINE_COLOR[shown[0]] + '"' : "";
    var nis = !multi && shown.length === 1 ? (shown[0] === "nisyros" ? " nis-dot-muni" : (shown[0] === "nisyros-vulkaan" ? " nis-dot-volc" : "")) : "";
    return L.divIcon({ className: "hkmap-pin", html: '<span class="hkmap-pin-dot' + (multi ? " multi" : "") + on + nis + '"' + style + '></span>', iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -12] });
  }
  function endIcon(L, stop) {
    var on = (stop.id === fromId || stop.id === toId) ? " on" : "";
    var chips = [];
    var keys = activeLineKeys();
    var filtered = keys.length > 0 && !allLinesOn();
    var seenK = {};
    function addChip(k, kind) {
      if (keys.length && !activeLines[k]) return;
      var cls = "hkmap-chip " + kind, color = LINE_COLOR[k], text = k === "nisyros" ? "N" : (k === "nisyros-vulkaan" ? "V" : k);
      if (k === "nisyros") cls += " nis-chip-muni";
      if (k === "nisyros-vulkaan") cls += " nis-chip-volc";
      if (isKtelKey(k)) {
        cls += " kt";
        if (filtered) { cls += " two"; text = KTEL_BY_ID[k.slice(2)].short; }
        else if (KTEL_BY_ID[k.slice(2)].seasonal) { text = KTEL_BY_ID[k.slice(2)].short; }
        else { if (seenK[kind]) return; seenK[kind] = 1; color = KTEL_ALL_COLOR; text = "K"; }
      }
      chips.push('<span class="' + cls + '" style="--lc:' + color + '">' + text + '</span>');
    }
    stop.begin.forEach(function (k) { addChip(k, "begin"); });
    stop.end.forEach(function (k) { addChip(k, "end"); });
    var w = chips.length * 26 + 4;
    return L.divIcon({ className: "hkmap-endwrap", html: '<span class="hkmap-end' + on + (stop.begin.concat(stop.end).some(isKtelKey) ? "" : " nok") + '">' + chips.join("") + '</span>', iconSize: [w, 32], iconAnchor: [w / 2, 16], popupAnchor: [0, -14] });
  }
  var CITY_LINE_AREA = { "1": "Psalidi", "2": "Lambi", "3": "Asklepion", "4": "Messaria", "5": "Therma", "6": "Ampavris", "7": "Paradisi" };
  var NIS_VILLAGES = { nl: "Dorpen", de: "Dörfer", en: "Villages", it: "Villaggi", tr: "Köyler", es: "Pueblos" };
  function selectorLineName(k) {
    var code = langCode();
    if (k === "nisyros") return "Nisyros · " + (NIS_VILLAGES[code] || NIS_VILLAGES.nl);
    if (k === "nisyros-vulkaan") return nisInfo({ id: "nisyros-stefanos" }, "label");
    if (CITY_LINE_AREA[k]) return k + " · " + CITY_LINE_AREA[k];
    if (k === "K-citybus") return "Citybus Kardamena";
    if (isKtelKey(k)) {
      var dest = k === "K-airport" ? (KTEL_AIRPORT[code] || KTEL_AIRPORT.nl) : ktelName(k).replace(/^Kos\s*[–-]\s*/, "");
      return "KTEL · " + dest;
    }
    return lineLabel(k);
  }
  var MAP_PANEL_TX = {
    nl: { toggle:"Lijnen & plekken", lines:"Buslijnen", places:"Plekken op de kaart", inactive:"Deze lijn is nu nog niet in gebruik.", inactiveMany:"Deze lijnen zijn nu nog niet in gebruik.", from:"Kies opstaphalte", to:"Kies bestemming", begin:"begin", end:"eind" },
    de: { toggle:"Linien & Orte", lines:"Buslinien", places:"Orte auf der Karte", inactive:"Diese Linie ist derzeit noch nicht in Betrieb.", inactiveMany:"Diese Linien sind derzeit noch nicht in Betrieb.", from:"Einstieg wählen", to:"Ziel wählen", begin:"Start", end:"Ende" },
    en: { toggle:"Lines & places", lines:"Bus lines", places:"Places on the map", inactive:"This line is not in service yet.", inactiveMany:"These lines are not in service yet.", from:"Boarding stop", to:"Destination", begin:"start", end:"end" },
    it: { toggle:"Linee e luoghi", lines:"Linee bus", places:"Luoghi sulla mappa", inactive:"Questa linea non è ancora attiva.", inactiveMany:"Queste linee non sono ancora attive.", from:"Scegli la fermata", to:"Destinazione", begin:"inizio", end:"fine" },
    tr: { toggle:"Hatlar ve yerler", lines:"Otobüs hatları", places:"Haritadaki yerler", inactive:"Bu hat şu anda henüz hizmette değil.", inactiveMany:"Bu hatlar şu anda henüz hizmette değil.", from:"Biniş durağı", to:"Varış noktası", begin:"başlangıç", end:"bitiş" },
    es: { toggle:"Líneas y lugares", lines:"Líneas de autobús", places:"Lugares en el mapa", inactive:"Esta línea aún no está en servicio.", inactiveMany:"Estas líneas aún no están en servicio.", from:"Elige la parada", to:"Destino", begin:"inicio", end:"final" }
  };
  function panelTx() { return MAP_PANEL_TX[langCode()] || MAP_PANEL_TX.nl; }
  function mapLineInactive(k) {
    if (isNisLine(k) || !data) return false;
    if (k === "K-citybus") return !(ktelData && ktelData.citybusKardamena && ktelData.citybusKardamena.runningNow);
    if (isKtelKey(k)) return false;
    var l = lineById(k);
    return !!(l && l.status && lineStatus(l));
  }
  function mapLineEnds(k) {
    var a="", z="";
    if (!isKtelKey(k)) {
      var l=lineById(k);
      if(l) {
        var d=l.directions.filter(function(x){return /-out$/.test(x.id);})[0] || l.directions[0];
        a=pname(place(d.stops[0])); z=pname(place(d.stops[d.stops.length-1]));
      }
    } else {
      var stops=collectMapStops();
      var b=stops.filter(function(x){return x.begin.indexOf(k)>=0;})[0];
      var e=stops.filter(function(x){return x.end.indexOf(k)>=0;})[0];
      a=b ? b.name : ""; z=e ? e.name : "";
      if(k==="K-citybus" && ktelData && ktelData.citybusKardamena) {
        var cs=(ktelData.citybusKardamena.stops||[]);
        if(cs.length) { a=pnameKtel(cs[0]); z=pnameKtel(cs[cs.length-1]); }
      }
    }
    function tidy(n) {
      n=String(n||"");
      n=n.replace(/\s*\([^)]*(?:eindpunt|Endhaltestelle|terminus|capolinea|son durak|final de línea)[^)]*\)\s*:?.*/i,"");
      return n.replace(/\s*\(Nisyros\)$/,"");
    }
    return [tidy(a),tidy(z)];
  }
  function syncMapHeader() {
    var ui=mapUi;
    if(!ui || !ui.panelCount) return;
    var t=panelTx(), keys=activeLineKeys();
    ui.panelCount.textContent=keys.length ? String(keys.length) : "";
    ui.panelCount.hidden=!keys.length;
    var single=keys.length===1 ? keys[0] : "";
    var ends=single && data ? mapLineEnds(single) : ["",""];
    ui.title.textContent=mapStep===1 ? t.from : t.to;
    ui.title.title=mapStep===1 ? MAPTX.titleFrom : MAPTX.titleTo;
    ui.endsBar.innerHTML="";
    ui.endsBar.classList.toggle("has-route",!!(ends[0]&&ends[1]));
    ui.title.classList.toggle("hkmap-sr",!!(ends[0]&&ends[1]));
    if(ends[0]&&ends[1]) {
      [["begin",MAPTX.begin,ends[0]],["end",MAPTX.end,ends[1]]].forEach(function(e,i){
        if(i) ui.endsBar.appendChild(el("span","hkmap-end-arrow","→"));
        var item=el("span","hkmap-endpoint");
        item.title=e[1]+": "+e[2];
        var chip=el("span","hkmap-hchip "+e[0],"");
        chip.setAttribute("aria-hidden","true");
        item.appendChild(chip);
        item.appendChild(el("span","hkmap-sr",e[1]+": "));
        item.appendChild(el("span","hkmap-endpoint-name",e[2]));
        ui.endsBar.appendChild(item);
      });
    } else {
      [["begin",t.begin],["end",t.end]].forEach(function(e){
        var item=el("span","hkmap-endpoint");
        item.appendChild(el("span","hkmap-hchip "+e[0],""));
        item.appendChild(el("span","",e[1]));
        ui.endsBar.appendChild(item);
      });
    }
    var off=keys.filter(mapLineInactive);
    if(ui.seasonal) {
      ui.seasonal.hidden=!off.length;
      if(off.length===1 && keys.length===1) ui.seasonal.textContent=t.inactive;
      else if(off.length) ui.seasonal.textContent=off.map(selectorLineName).join(", ") + " — " + (off.length===1 ? t.inactive : t.inactiveMany);
      else ui.seasonal.textContent="";
    }
  }

  function buildMapUi() {
    var root = el("div", "hkmap");
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    var bar = el("div", "hkmap-bar");
    var top = el("div", "hkmap-bar-top");
    var title = el("h2", "hkmap-title", "");
    var x = el("button", "hkmap-x", "\u2715");
    x.type = "button";
    x.setAttribute("aria-label", MAPTX.close);
    x.addEventListener("click", closeMap);
    var hint = el("p", "hkmap-hint");
    top.appendChild(title);
    top.appendChild(hint);
    top.appendChild(x);
    var pills = el("div", "hkmap-pills");
    pills.setAttribute("role", "group");
    var all = el("button", "hkmap-pill", MAPTX.all);
    all.type = "button";
    all.setAttribute("data-key", "all");
    all.setAttribute("aria-pressed", "false");
    pills.appendChild(all);
    LINE_ORDER.forEach(function (k) {
      var b = el("button", "hkmap-pill");
      b.type = "button";
      b.setAttribute("data-key", k);
      if (k === "nisyros") b.classList.add("nis-pill-muni");
      if (k === "nisyros-vulkaan") b.classList.add("nis-pill-volc");
      b.setAttribute("aria-pressed", "false");
      var dot = el("i", "hkmap-pdot" + (lineDashed(k) ? " dashed" : ""));
      dot.style.setProperty("--lc", LINE_COLOR[k]);
      b.appendChild(dot);
      var compact = selectorLineName(k);
      b.appendChild(el("span", "hkmap-pill-text", compact));
      b.setAttribute("aria-label", compact);
      b.title = lineLabel(k) + (compact !== lineLabel(k) ? " — " + compact : "");
      if (!isKtelKey(k) && !isNisLine(k)) b.classList.add("hkmap-pill-city");
      pills.appendChild(b);
    });
    pills.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".hkmap-pill") : null;
      if (!b) return;
      var key = b.getAttribute("data-key");
      if (key === "all") toggleAllLines();
      else if (key) toggleLineFilter(key);
    });
    var islandSwitch = el("div", "hkmap-islands");
    islandSwitch.setAttribute("role", "group");
    islandSwitch.setAttribute("aria-label", ({nl:"Eiland",de:"Insel",en:"Island",it:"Isola",tr:"Ada",es:"Isla"})[langCode()] || "Eiland");
    [["kos","Kos"],["nisyros","Nisyros"]].forEach(function (pair) {
      var b = el("button", "hkmap-island", pair[1]);
      b.type = "button";
      b.setAttribute("data-island", pair[0]);
      b.setAttribute("aria-pressed", pair[0] === mapIsland ? "true" : "false");
      b.addEventListener("click", function () { selectMapIsland(pair[0], true); });
      islandSwitch.appendChild(b);
    });
    var controls = el("div", "hkmap-controls");
    var panel = el("div", "hkmap-panel");
    panel.id = "hkmap-panel";
    panel.hidden = true;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-label", panelTx().toggle);
    var toggle = el("button", "hkmap-panel-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", panel.id);
    toggle.appendChild(el("span", "hkmap-panel-label", panelTx().toggle));
    var count = el("span", "hkmap-panel-count");
    count.hidden = true;
    toggle.appendChild(count);
    var arrow = el("span", "hkmap-panel-arrow", "›");
    arrow.setAttribute("aria-hidden", "true");
    toggle.appendChild(arrow);
    function setPanel(open) {
      panel.hidden = !open;
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) panel.scrollTop = 0;
    }
    toggle.addEventListener("click", function () { setPanel(panel.hidden); });
    controls.appendChild(islandSwitch);
    controls.appendChild(toggle);
    panel.appendChild(el("p", "hkmap-panel-heading", panelTx().lines));
    panel.appendChild(pills);
    bar.appendChild(top);
    bar.appendChild(controls);
    var seasonal = el("p", "hkmap-seasonal", "");
    seasonal.setAttribute("role", "status");
    seasonal.hidden = true;
    bar.appendChild(seasonal);
    var stage = el("div", "hkmap-stage");
    var holder = el("div", "hkmap-canvas");
    var state = el("p", "hkmap-state", MAPTX.loading);
    var toast = el("p", "hkmap-toast", "");
    toast.hidden = true;
    var mine = el("button", "hkmap-mine");
    mine.type = "button";
    mine.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#1a73e8" d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm8.94 3A9 9 0 0 0 13 3.06V1h-2v2.06A9 9 0 0 0 3.06 11H1v2h2.06A9 9 0 0 0 11 20.94V23h2v-2.06A9 9 0 0 0 20.94 13H23v-2h-2.06zM12 19a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/></svg>');
    mine.appendChild(document.createTextNode(" " + MAPTX.mine));
    mine.addEventListener("click", function () { locateOnMap(true); });
    var leftBar = el("div", "hkmap-leftbar");
    function mkLayerBtn(layerKey, svgHtml, label) {
      var btn = el("button", "hkmap-lbtn");
      btn.type = "button";
      btn.setAttribute("data-layer", layerKey);
      btn.setAttribute("aria-pressed", "false");
      btn.innerHTML = svgHtml + '<span>' + label + '</span>';
      return btn;
    }
    leftBar.appendChild(mkLayerBtn("hotels", bedSvg("currentColor"), hx("hotels")));
    leftBar.appendChild(mkLayerBtn("sights", sightIconSvg("temple", "currentColor"), hx("sights")));
    leftBar.appendChild(mkLayerBtn("stops", stopPinSvg("currentColor"), hx("stops")));
    leftBar.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".hkmap-lbtn") : null;
      if (!b || !mapUi) return;
      var k = b.getAttribute("data-layer");
      if (k === "hotels" && mapUi.setHotels) mapUi.setHotels(!mapUi.hotelsOn);
      else if (k === "sights" && mapUi.setSights) mapUi.setSights(!mapUi.sightsOn);
      else if (k === "stops" && mapUi.setStops) mapUi.setStops(!mapUi.stopsOn);
    });
    panel.appendChild(el("p", "hkmap-panel-heading hkmap-places-heading", panelTx().places));
    panel.appendChild(leftBar);
    stage.appendChild(holder);
    stage.appendChild(panel);
    stage.addEventListener("click", function (e) {
      if (!panel.hidden && !panel.contains(e.target)) setPanel(false);
    }, true);
    stage.appendChild(state);
    stage.appendChild(toast);
    stage.appendChild(mine);
    root.appendChild(bar);
    root.appendChild(stage);
    document.body.appendChild(root);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !root.hidden) {
        if (!panel.hidden) { setPanel(false); toggle.focus(); }
        else closeMap();
      }
    });
    mapUi = { root: root, islands: islandSwitch, panel: panel, panelCount: count, endsBar: hint, setPanel: setPanel, seasonal: seasonal, title: title, holder: holder, leftBar: leftBar, state: state, toast: toast, pills: pills, map: null, group: null, ends: null, lines: null, meMarker: null, meCircle: null, toastTimer: 0, stopsOn: false, hotelsOn: false, sightsOn: false };
    return mapUi;
  }
  function mapToast(text) {
    if (!mapUi) return;
    mapUi.toast.textContent = text;
    mapUi.toast.hidden = !text;
    clearTimeout(mapUi.toastTimer);
    if (text) mapUi.toastTimer = setTimeout(function () { mapUi.toast.hidden = true; }, 5000);
  }
  function showMe(pos, fly) {
    if (!mapUi || !mapUi.map || !pos) return;
    var L = window.L;
    var ll = [pos.lat, pos.lng];
    var onKos = pos.lat > 36.6 && pos.lat < 37.0 && pos.lng > 26.85 && pos.lng < 27.5;
    if (!onKos) { if (fly) mapToast(MAPTX.locFar); return; }
    if (!mapUi.meMarker) {
      mapUi.meCircle = L.circle(ll, { radius: pos.acc || 50, color: "#1a73e8", weight: 1, fillColor: "#1a73e8", fillOpacity: 0.12, interactive: false }).addTo(mapUi.map);
      mapUi.meMarker = L.marker(ll, { icon: L.divIcon({ className: "hkmap-me-wrap", html: '<span class="hkmap-me"></span>', iconSize: [22, 22], iconAnchor: [11, 11] }), interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(mapUi.map);
    } else {
      mapUi.meCircle.setLatLng(ll).setRadius(pos.acc || 50);
      mapUi.meMarker.setLatLng(ll);
    }
    if (fly) mapUi.map.flyTo(ll, Math.max(mapUi.map.getZoom(), 15), { duration: 0.9 });
  }
  function locateOnMap(fly) {
    if (!navigator.geolocation) { mapToast(MAPTX.locDenied); return; }
    mapToast(MAPTX.locBusy);
    navigator.geolocation.getCurrentPosition(function (pos) {
      myPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy };
      mapToast("");
      showMe(myPos, fly);
    }, function () { mapToast(MAPTX.locDenied); }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 });
  }
  function syncLinePills() {
    if (!mapUi || !mapUi.pills) return;
    var isAll = allLinesOn();
    syncMapHeader();
    var pills = mapUi.pills.querySelectorAll(".hkmap-pill[data-key]");
    Array.prototype.forEach.call(pills, function (p) {
      var k = p.getAttribute("data-key");
      var on = k === "all" ? isAll : !!activeLines[k];
      p.classList.toggle("on", on);
      p.setAttribute("aria-pressed", on ? "true" : "false");
      p.hidden = k !== "all" && isNisLine(k) !== (mapIsland === "nisyros");
    });
    mapUi.pills.classList.toggle("is-nisyros", mapIsland === "nisyros");
    if (mapUi.islands) Array.prototype.forEach.call(mapUi.islands.querySelectorAll("[data-island]"), function (b) {
      var on = b.getAttribute("data-island") === mapIsland;
      b.classList.toggle("on",on);
      b.setAttribute("aria-pressed",on ? "true" : "false");
    });
  }
  function nisIslandFromPlanner() {
    function islandOf(id, step) {
      if (!id) return "";
      if (isNisyrosPlace(id)) return "nisyros";
      var lat = null;
      if (step === 1 && typeof fromGeo !== "undefined" && fromGeo) lat = fromLat;
      if (step === 2 && typeof toGeo !== "undefined" && toGeo) lat = toLat;
      if (lat == null) { var p = place(id); if (p) lat = p.lat; }
      if (lat != null && Number(lat) < 36.65) return "nisyros";
      return "kos";
    }
    var current = mapStep === 2 ? islandOf(toId,2) : islandOf(fromId,1);
    var other = mapStep === 2 ? islandOf(fromId,1) : islandOf(toId,2);
    return current || other || "kos";
  }
  function selectMapIsland(island, animate) {
    mapIsland = island === "nisyros" ? "nisyros" : "kos";
    activeLines = {};
    var ui = mapUi;
    if (mapIsland === "nisyros") {
      activeLines["nisyros"] = true;
      activeLines["nisyros-vulkaan"] = true;
    }
    syncLinePills();
    if (!ui || !ui.map) return;
    ui.map.closePopup();
    ui.map.stop();
    ui.map.invalidateSize({ animate: false, pan: false });
    ui.pills.scrollLeft = 0;
    if (mapIsland === "nisyros" && ui.setStops) ui.setStops(true);
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var motionOn = !!animate && !reduce;
    if (mapIsland === "nisyros") {
      var pts = [];
      collectMapRoutes().forEach(function (rt) { if (isNisLine(rt.key)) rt.parts.forEach(function (part) { pts = pts.concat(part); }); });
      Object.keys(NIS_INFO).forEach(function (id) { var p=place(id); if(p) pts.push([p.lat,p.lng]); });
      ui.map.fitBounds(pts,{paddingTopLeft:[30,65],paddingBottomRight:[30,45],maxZoom:14,animate:motionOn});
    } else {
      if (window.innerWidth < 700) ui.map.fitBounds([[36.68,26.94],[36.93,27.35]],{padding:[16,16],maxZoom:11,animate:motionOn});
      else ui.map.flyTo([36.82,27.14],11,{animate:motionOn});
    }
    ui.holder.classList.toggle("hkmap-lowz",ui.map.getZoom()<12 && !activeLineKeys().length);
    drawMapLayers(false);
  }
  function drawMapLayers(fitKey) {
    var ui = mapUi, L = window.L;
    if (!ui || !ui.map) return;
    ui.group.clearLayers();
    ui.ends.clearLayers();
    ui.lines.clearLayers();
    var keys = activeLineKeys();
    var routes = collectMapRoutes();
    var fitBounds = [];
    routes.forEach(function (rt) {
      if (!activeLines[rt.key]) return;
      rt.parts.forEach(function (pts) {
        if (pts.length < 2) return;
        var opt = { color: rt.color, weight: keys.length === 1 ? 5.5 : 4.2, opacity: rt.dashed ? 0.78 : 0.92, lineJoin: "round", lineCap: "round", interactive: false, smoothFactor: 1 };
        if (rt.dashed) opt.dashArray = "6 6";
        if (rt.key === "nisyros") opt.opacity = 1;
        if (rt.key === "nisyros-vulkaan") {
          opt.weight = keys.length === 1 ? 5.5 : 4.8;
          opt.opacity = 1;
          opt.dashArray = "8, 7";
          opt.lineCap = "butt";
          var casing = Object.assign({}, opt, { color: "#1c1b18", weight: opt.weight + 2.5 });
          L.polyline(pts, casing).addTo(ui.lines);
        }
        L.polyline(pts, opt).addTo(ui.lines);
        if (fitKey === rt.key || fitKey === "all") pts.forEach(function (p) { fitBounds.push(p); });
      });
    });
    if (ui.stopsOn) {
      collectMapStops().forEach(function (stop) {
        var show = shownLines(stop);
        if (!show.length) return;
        var hasEnd = (stop.begin.length || stop.end.length) && (!keys.length || stop.begin.some(function (k) { return !!activeLines[k]; }) || stop.end.some(function (k) { return !!activeLines[k]; }));
        var m;
        if (hasEnd) {
          m = L.marker([stop.lat, stop.lng], { icon: endIcon(L, stop), title: stop.name, keyboard: true, zIndexOffset: 500 });
          m.bindPopup(function () { return mapPopup(stop); }, { closeButton: true, minWidth: 200, maxWidth: 270, autoPanPadding: [24, 110] });
          ui.ends.addLayer(m);
        } else {
          m = L.marker([stop.lat, stop.lng], { icon: stopIcon(L, stop), title: stop.name, keyboard: true });
          m.bindPopup(function () { return mapPopup(stop); }, { closeButton: true, minWidth: 200, maxWidth: 270, autoPanPadding: [24, 110] });
          ui.group.addLayer(m);
        }
      });
    }
    if (!ui.nisLabels) {
      ui.nisLabels = attachNisLabels(L, ui.map, function () {
        return mapIsland === "nisyros" ? Object.keys(NIS_INFO) : [];
      }, function () {
        var out=[];
        collectMapRoutes().forEach(function(rt){ if(activeLines[rt.key] && isNisLine(rt.key)) out=out.concat(rt.parts); });
        return out;
      }, function (id,p) {
        var stop=collectMapStops().filter(function(s){return s.id===id;})[0];
        ui.map.closePopup();
        L.popup({minWidth:200,maxWidth:270,autoPanPadding:[24,110]}).setLatLng([p.lat,p.lng]).setContent(stop ? mapPopup(stop) : nisPopup(p)).openOn(ui.map);
      });
    }
    if (!mapUi.root.hidden && mapUi.map._loaded) {
      var sz = mapUi.map.getSize();
      if (sz.x !== mapUi.holder.clientWidth || sz.y !== mapUi.holder.clientHeight) mapUi.map.invalidateSize({ animate: false });
    }
    if (fitKey && fitBounds.length) {
      ui.map.fitBounds(fitBounds, isNisLine(fitKey) || (fitKey === "all" && mapIsland === "nisyros") ? {paddingTopLeft:[30,65],paddingBottomRight:[30,45],maxZoom:14,animate:true} : { padding: [28, 28], maxZoom: fitKey === "all" ? 11 : 14, animate: true });
    }
    ui.nisLabels.sync();
    syncStopVisibility();
  }
  function syncStopVisibility() {
    if (!mapUi || !mapUi.map) return;
    var show = !!mapUi.stopsOn;
    if (show) {
      if (!mapUi.map.hasLayer(mapUi.group)) mapUi.map.addLayer(mapUi.group);
      if (!mapUi.map.hasLayer(mapUi.ends)) mapUi.map.addLayer(mapUi.ends);
    } else {
      if (mapUi.map.hasLayer(mapUi.group)) mapUi.map.removeLayer(mapUi.group);
      if (mapUi.map.hasLayer(mapUi.ends)) mapUi.map.removeLayer(mapUi.ends);
    }
  }
  function toggleLineFilter(key) {
    var keyIsland = isNisLine(key) ? "nisyros" : "kos";
    if (keyIsland !== mapIsland) {
      mapIsland = keyIsland;
      activeLines = {};
      if (mapUi && mapUi.pills) mapUi.pills.scrollLeft=0;
    }
    var turningOn = !activeLines[key];
    if (turningOn) activeLines[key] = true;
    else delete activeLines[key];
    if (turningOn && (key === "nisyros" || key === "nisyros-vulkaan") && mapUi && mapUi.setStops) mapUi.setStops(true);
    syncLinePills();
    if (mapUi && mapUi.map) {
      mapUi.holder.classList.toggle("hkmap-lowz", mapUi.map.getZoom() < 12 && !activeLineKeys().length);
      mapUi.map.closePopup();
      drawMapLayers(turningOn ? key : false);
    }
  }
  function toggleAllLines() {
    var turnOn = !allLinesOn();
    activeLines = {};
    if (turnOn) islandLineKeys().forEach(function (k) { activeLines[k] = true; });
    syncLinePills();
    if (mapUi && mapUi.map) {
      mapUi.holder.classList.toggle("hkmap-lowz", mapUi.map.getZoom() < 12 && !turnOn);
      mapUi.map.closePopup();
      drawMapLayers(turnOn ? "all" : false);
    }
  }
  function openMap(step) {
    mapStep = step === 2 ? 2 : 1;
    if (!mapUi) loadMapTx();
    var ui = mapUi || buildMapUi();
    ui.setPanel(false);
    ui.title.textContent = mapStep === 1 ? MAPTX.titleFrom : MAPTX.titleTo;
    ui.root.hidden = false;
    document.body.classList.add("hkmap-open");
    mapToast("");
    if (!ui.map) ui.state.hidden = false;
    loadCluster().then(function (L) {
      if (ui.root.hidden) return;
      ui.state.hidden = true;
      if (!ui.map) {
        ui.map = L.map(ui.holder, { minZoom: 10, maxZoom: 18, zoomControl: false, maxBounds: [[36.45, 26.6], [37.1, 27.75]], maxBoundsViscosity: 0.7 });
        L.control.zoom({ position: "topleft", zoomInTitle: MAPTX.zoomIn, zoomOutTitle: MAPTX.zoomOut }).addTo(ui.map);
        L.tileLayer(MAP_TILES.url, { minZoom: 10, maxZoom: 18, maxNativeZoom: 16, className: "hkmap-tiles", attribution: MAP_TILES.attribution() }).addTo(ui.map);
        ui.map.setView([36.82, 27.14], 11);
        ui.lines = L.layerGroup().addTo(ui.map);
        /* Geen groepering: elke halte staat altijd los op de kaart. */
        ui.group = L.layerGroup();
        ui.map.addLayer(ui.group);
        ui.ends = L.layerGroup().addTo(ui.map);
        ui.map.on("zoomend", function () { ui.holder.classList.toggle("hkmap-lowz", ui.map.getZoom() < 12 && !activeLineKeys().length); syncStopVisibility(); });
        initMapExtras(L, ui);
      }
      ui.map.invalidateSize();
      mapIsland = nisIslandFromPlanner();
      activeLines = {};
      if (ui.setStops) ui.setStops(false);
      if (ui.setHotels) ui.setHotels(false);
      if (ui.setSights) ui.setSights(false);
      syncLinePills();
      ui.holder.classList.add("hkmap-lowz");
      ui.pills.scrollLeft = 0;
      drawMapLayers(false);
      if (mapIsland === "nisyros") selectMapIsland("nisyros", false);
      else if (window.innerWidth < 700) ui.map.fitBounds([[36.68, 26.94], [36.93, 27.35]], { padding: [16, 16], maxZoom: 11, animate: false });
      else ui.map.setView([36.82, 27.14], 11, { animate: false });
      var pos = myPos || (fromGeo && fromLat != null ? { lat: fromLat, lng: fromLng, acc: 60 } : (toGeo && toLat != null ? { lat: toLat, lng: toLng, acc: 60 } : null));
      if (pos) showMe(pos, false);
      setTimeout(function () { ui.map.invalidateSize(); }, 250);
    }).catch(function () {
      ui.state.hidden = false;
      ui.state.textContent = MAPTX.loadFail;
    });
  }
  /* Eigen plaatsnamen op de kaart (Latijnse schrijfwijze), onder de buslijnen en haltes. Alle posities komen direct uit data/bus (planner-plaatsen en KTEL-haltes). */
  var PLACE_LABELS = [
    { k: "kos", t: 1, p: "harbour", dx: 12, dy: -22 }, { k: "kardamena", n: "Kardamena", t: 1, p: "sight-kardamena", dx: 26, dy: 26 }, { k: "kefalos", n: "Kefalos", t: 1, s: "kr-kefalos-eindpunt", dx: -4, dy: 24 },
    { k: "tigaki", n: "Tigaki", t: 1, p: "sight-tigaki", dx: 0, dy: -24 }, { k: "mastichari", n: "Mastichari", t: 1, p: "sight-mastichari", dx: -40, dy: -22 }, { k: "airport", t: 1, p: "airport", dx: -52, dy: -4 },
    { k: "marmari", n: "Marmari", t: 2, p: "sight-marmari", dx: -6, dy: -20 }, { k: "pyli", n: "Pyli", t: 2, s: "pyli", dx: 0, dy: 18 }, { k: "zia", n: "Zia", t: 2, p: "sight-zia", dx: 18, dy: 16 },
    { k: "lambi", n: "Lambi", t: 2, p: "lambi", dx: -16, dy: -16 }, { k: "antimachia", n: "Antimachia", t: 2, s: "antimachia", dx: 0, dy: -16 },
    { k: "zipari", n: "Zipari", t: 3, s: "zipari-out-1", dx: 0, dy: 18 }, { k: "psalidi", n: "Psalidi", t: 3, p: "psalidi", dx: 16, dy: -14 },
    { k: "agios-fokas", n: "Agios Fokas", t: 3, p: "agios-fokas", dx: 24, dy: 12 }, { k: "therma", n: "Therma", t: 3, p: "therma", dx: 16, dy: 16 }
  ];
  var AIRPORT_LABEL = { nl: "Luchthaven Kos", de: "Flughafen Kos", en: "Kos Airport", it: "Aeroporto di Kos", tr: "Kos Havalimanı", es: "Aeropuerto de Kos" };
  var HOTEL_TX = {
    hotel: { nl: "Hotel", de: "Hotel", en: "Hotel", it: "Hotel", tr: "Otel", es: "Hotel" },
    near: { nl: "Dichtstbijzijnde halte", de: "Nächste Haltestelle", en: "Nearest bus stop", it: "Fermata più vicina", tr: "En yakın durak", es: "Parada más cercana" },
    hotels: { nl: "Hotels", de: "Hotels", en: "Hotels", it: "Hotel", tr: "Oteller", es: "Hoteles" },
    sights: { nl: "Bezienswaardigheden", de: "Sehenswürdigkeiten", en: "Sights", it: "Attrazioni", tr: "Gezilecek yerler", es: "Lugares de interés" },
    sightRole: { nl: "Bezienswaardigheid", de: "Sehenswürdigkeit", en: "Sight", it: "Attrazione", tr: "Gezilecek yer", es: "Lugar de interés" },
    sightGo: { nl: "Hier wil ik naartoe", de: "Hier möchte ich hin", en: "I want to go here", it: "Voglio andare qui", tr: "Buraya gitmek istiyorum", es: "Quiero ir aquí" },
    stops: { nl: "Bushaltes", de: "Haltestellen", en: "Bus stops", it: "Fermate", tr: "Duraklar", es: "Paradas" },
    credit: { nl: "Hotels: OpenStreetMap", de: "Hotels: OpenStreetMap", en: "Hotels: OpenStreetMap", it: "Hotel: OpenStreetMap", tr: "Oteller: OpenStreetMap", es: "Hoteles: OpenStreetMap" }
  };
  function hx(key) { var c = langCode(); return (HOTEL_TX[key][c] || HOTEL_TX[key].nl); }
  function placeLabelPoints() {
    var out = [], code = langCode();
    PLACE_LABELS.forEach(function (d) {
      var lat = null, lng = null, name = d.n || "";
      if (d.ll) { lat = d.ll[0]; lng = d.ll[1]; }
      else if (d.p) { var pp = place(d.p); if (pp && pp.lat != null) { lat = pp.lat; lng = pp.lng; } }
      else if (d.s) { var ss = ktelStop(d.s); if (ss && ss.lat != null) { lat = ss.lat; lng = ss.lng; } }
      if (lat == null) return;
      if (d.k === "kos") name = pnameKtel(ktelStop("kos")) || "Kos";
      if (d.k === "airport") name = AIRPORT_LABEL[code] || AIRPORT_LABEL.en;
      out.push({ k: d.k, t: d.t, name: name, lat: lat, lng: lng, dx: d.dx || 0, dy: d.dy || 0 });
    });
    return out;
  }
  function stopPinSvg(c) {
    var f = c || "#fff";
    return '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="' + f + '" d="M4 16c0 .9.4 1.7 1 2.2V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.8c.6-.5 1-1.3 1-2.2V6c0-3.5-3.6-4-8-4s-8 .5-8 4v10zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM6 6h12v5H6V6z"/></svg>';
  }
  function sightIconSvg(kind, c) {
    var f = c || "#fff";
    var icons = {
      hotspring: '<path fill="' + f + '" d="M3 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0v2c-1.5-1-3-1-4.5 0s-3 1-4.5 0-3-1-4.5 0-3 1-4.5 0v-2zm0-4c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0v2c-1.5-1-3-1-4.5 0s-3 1-4.5 0-3-1-4.5 0-3 1-4.5 0v-2zm5.5-9c-1.2 1.5-1.2 2.8 0 4.2.9 1 .9 2 0 3.3h2.1c1-1.4 1-2.7 0-4-.8-1-.8-2 0-3.5H8.5zm6 0c-1.2 1.5-1.2 2.8 0 4.2.9 1 .9 2 0 3.3h2.1c1-1.4 1-2.7 0-4-.8-1-.8-2 0-3.5h-2.1z"/>',
      temple: '<path fill="' + f + '" d="M12 3L2 8v2h20V8L12 3zm-7 9v6H3v2h18v-2h-2v-6h-2v6h-4v-6h-2v6H7v-6H5z"/>',
      cart: '<path fill="' + f + '" d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 4h2l2.6 10.4A2 2 0 0 0 9.5 16H18a2 2 0 0 0 1.9-1.4L21.5 8H6.2l-.6-2.5A1 1 0 0 0 4.6 4H3z"/>',
      waterpark: '<path fill="' + f + '" d="M12 2.5C8.5 6.8 6 10 6 13a6 6 0 0 0 12 0c0-3-2.5-6.2-6-10.5zm-1 13.8a3.2 3.2 0 0 1-2.8-3.2c0-.4.3-.7.7-.7s.7.3.7.7a1.8 1.8 0 0 0 1.6 1.8c.4 0 .7.4.6.8 0 .4-.4.6-.8.6z"/>',
      forest: '<path fill="' + f + '" d="M9 3L4.5 10h2.2L3.5 16H8v5h2v-5h4.5l-3.2-6h2.2L9 3zm7.5 3.5L13.2 12h1.8l-2 4h3v5h2v-5h3.2l-2.4-4h1.6l-3.9-5.5z"/>',
      island: '<path fill="' + f + '" d="M12 4v2h-1v2.2A3 3 0 0 0 9 11v3h6v-3a3 3 0 0 0-2-2.8V6h-1V4h0zm-8 12c2.5-2 5.2-2.8 8-2.8s5.5.8 8 2.8H4zm-1 2.5c1.5.9 3 .9 4.5 0s3-.9 4.5 0 3 .9 4.5 0 3-.9 4.5 0v1.8c-1.5-.9-3-.9-4.5 0s-3 .9-4.5 0-3-.9-4.5 0-3 .9-4.5 0v-1.8z"/>',
      flamingo: '<path fill="' + f + '" d="M14.5 3.5a2.5 2.5 0 0 0-2.5 2.5v3.2c-2.6.3-4.7 2-5 4.3h5.5v4.5h-2v1.5h5.5V18h-2v-4.5c2.2-.3 3.5-1.8 3.5-3.8 0-1.6-.9-2.7-2-3.2V6a1 1 0 0 1 1-1c.5 0 .9.3 1 .8l1.4-.4a2.4 2.4 0 0 0-2.4-1.9h-2zM3 19.8c1.5.8 3 .8 4.5 0s3-.8 4.5 0 3 .8 4.5 0 3-.8 4.5 0v1.4c-1.5-.8-3-.8-4.5 0s-3 .8-4.5 0-3-.8-4.5 0-3 .8-4.5 0v-1.4z"/>',
      castle: '<path fill="' + f + '" d="M3 4v16h7v-4a2 2 0 1 1 4 0v4h7V4h-3v3h-2V4h-3v3h-2V4H8v3H6V4H3zm3 7h2v2H6v-2zm10 0h2v2h-2v-2z"/>',
      tree: '<path fill="' + f + '" d="M12 2.5a5.5 5.5 0 0 0-5.1 3.5A4.2 4.2 0 0 0 4 10a4.3 4.3 0 0 0 4.3 4.3h2.2V21h3v-6.7h2.2A4.3 4.3 0 0 0 20 10a4.2 4.2 0 0 0-2.9-4 5.5 5.5 0 0 0-5.1-3.5z"/>',
      windmill: '<path fill="' + f + '" d="M12 9.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm-1.4-1.1L6.2 4 4.8 5.4l4.4 4.4A3 3 0 0 1 10.6 8.4zm2.8 0a3 3 0 0 1 1.4 1.4l4.4-4.4L17.8 4l-4.4 4.4zm1.4 3.8a3 3 0 0 1-1.4 1.4l4.4 4.4 1.4-1.4-4.4-4.4zm-5.6 0l-4.4 4.4 1.4 1.4 4.4-4.4a3 3 0 0 1-1.4-1.4zM9.8 14.5L8.5 21h7l-1.3-6.5h-4.4z"/>',
      house: '<path fill="' + f + '" d="M12 3L3 10.5h2.5V20h5v-5.5h3V20h5v-9.5H21L12 3zm-3 9.5h2v2H9v-2zm4 0h2v2h-2v-2z"/>',
      sunset: '<path fill="' + f + '" d="M12 4.5a4.5 4.5 0 0 0-4.4 5.4l2.1 1.4L12 8.5l3 3.8 1.4-1.1A4.5 4.5 0 0 0 12 4.5zM2 19l5.5-7.5 3.7 4.8 2.8-3.6L22 19H2z"/>',
      beach: '<path fill="' + f + '" d="M12 3C7.2 3 3.5 6 3 10.5h8v7.5h2v-7.5h8C20.5 6 16.8 3 12 3zM3 19.5c1.5.9 3 .9 4.5 0s3-.9 4.5 0 3 .9 4.5 0 3-.9 4.5 0v1.6c-1.5-.9-3-.9-4.5 0s-3 .9-4.5 0-3-.9-4.5 0-3 .9-4.5 0v-1.6z"/>'
    };
    return '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' + (icons[kind] || icons.temple) + '</svg>';
  }
  function sightPopup(s) {
    var c = langCode(), nm = (s.name && (s.name[c] || s.name.nl)) || s.id;
    var box = el("div", "hkmap-pop");
    box.appendChild(el("p", "hkmap-pop-name", nm));
    box.appendChild(el("p", "hkmap-pop-role", hx("sightRole")));
    var best = null;
    collectMapStops().forEach(function (st) {
      if (st.info) return;
      var d = hav({ lat: s.lat, lng: s.lng }, { lat: st.lat, lng: st.lng });
      if (!best || d < best.d) best = { d: d, s: st };
    });
    if (best) {
      var m = Math.round(best.d / 10) * 10, mins = walkMin(best.d);
      box.appendChild(el("p", "hkmap-pop-note", hx("near") + ": " + best.s.name + " · " + m + " m (~" + mins + " min)"));
      var badge = el("p", "hkmap-pop-badge");
      best.s.lines.forEach(function (k) {
        var sp = el("span", "hkmap-badge" + (lineDashed(k) ? " dashed" : "") + (k === "nisyros" ? " nis-badge-muni" : (k === "nisyros-vulkaan" ? " nis-badge-volc" : "")), lineLabel(k));
        sp.style.setProperty("--lc", LINE_COLOR[k]);
        badge.appendChild(sp);
      });
      box.appendChild(badge);
      var btns = el("div", "hkmap-pop-btns");
      var b2 = el("button", "hkmap-btn primary", hx("sightGo"));
      b2.type = "button";
      b2.addEventListener("click", function () { pickFromMap(2, best.s); });
      btns.appendChild(b2);
      box.appendChild(btns);
    }
    return box;
  }
  function bedSvg(c) {
    return '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="' + (c || "#fff") + '" d="M3 6h2v8h14v-3a3 3 0 0 0-3-3h-6v6H5V6H3zm3.5 3.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 16v3h2v-1h14v1h2v-3H3z"/></svg>';
  }
  var FEAT_TX = {
    plaka: { nl: "Pauwenbos Plaka", de: "Pfauenwald Plaka", en: "Plaka Peacock Forest", it: "Bosco dei Pavoni Plaka", tr: "Plaka Tavus Kuşu Ormanı", es: "Bosque de los Pavos Reales Plaka" },
    alikes: { nl: "Zoutmeer Alikes (flamingo's)", de: "Salzsee Alikes (Flamingos)", en: "Alikes Salt Lake (flamingos)", it: "Lago salato Alikes (fenicotteri)", tr: "Alikes Tuz Gölü (flamingolar)", es: "Lago salado Alikes (flamencos)" },
    kastri: { nl: "Eiland Kastri", de: "Insel Kastri", en: "Kastri Island", it: "Isola di Kastri", tr: "Kastri Adası", es: "Isla de Kastri" },
    lidl: { nl: "Lidl (supermarkt)", de: "Lidl (Supermarkt)", en: "Lidl (supermarket)", it: "Lidl (supermercato)", tr: "Lidl (süpermarket)", es: "Lidl (supermercado)" },
    lido: { nl: "Lido Water Park", de: "Lido Water Park", en: "Lido Water Park", it: "Lido Water Park", tr: "Lido Water Park", es: "Lido Water Park" },
    therma: { nl: "Therma", de: "Therma", en: "Therma", it: "Therma", tr: "Therma", es: "Therma" }
  };
  function fx(k) { var c = langCode(); return (FEAT_TX[k] && (FEAT_TX[k][c] || FEAT_TX[k].nl)) || k; }
  function featSvg(kind) {
    if (kind === "plane") return '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="#fff" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></svg>';
    if (kind === "shop") return '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="#fff" d="M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM3 4h2l2.6 10.4A2 2 0 0 0 9.5 16H18a2 2 0 0 0 1.9-1.4L21.5 8H6.2l-.6-2.5A1 1 0 0 0 4.6 4H3z"/></svg>';
    if (kind === "water") return '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="#fff" d="M12 2.5C8.5 7 6 10.3 6 13.5a6 6 0 0 0 12 0c0-3.2-2.5-6.5-6-11z"/></svg>';
    return '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path fill="#fff" d="M7 14c1.5-2 3-2 4.5 0s3 2 4.5 0 2.5-2 3.5-1v2c-1-1-2 0-3.5 1s-3 1-4.5-1-3-1-4.5 1S4 16 3 15v-2c1 1 2.5 2 4 1zm2-9c-.8 1.2-.8 2.2 0 3.2.8 1 .8 2 0 3H7c.8-1 .8-2 0-3-.8-1-.8-2 0-3.2H9zm6 0c-.8 1.2-.8 2.2 0 3.2.8 1 .8 2 0 3h-2c.8-1 .8-2 0-3-.8-1-.8-2 0-3.2h2z"/></svg>';
  }
  var mapFeaturesPromise = null;
  function loadMapFeatures() {
    if (mapFeaturesPromise) return mapFeaturesPromise;
    mapFeaturesPromise = fetch("data/bus/map-features.json?v=3").then(function (r) { return r.json(); }).catch(function () { return null; });
    return mapFeaturesPromise;
  }
  var mapHotelsPromise = null;
  function loadMapHotels() {
    if (mapHotelsPromise) return mapHotelsPromise;
    mapHotelsPromise = fetch("data/bus/map-hotels.json?v=1").then(function (r) { return r.json(); }).then(function (j) { return (j && j.hotels) || []; }).catch(function () { return []; });
    return mapHotelsPromise;
  }
  function hotelPopup(h) {
    var box = el("div", "hkmap-pop");
    box.appendChild(el("p", "hkmap-pop-name", h[0]));
    box.appendChild(el("p", "hkmap-pop-role", hx("hotel")));
    var best = null;
    collectMapStops().forEach(function (s) {
      if (s.info) return;
      var d = hav({ lat: h[1], lng: h[2] }, { lat: s.lat, lng: s.lng });
      if (!best || d < best.d) best = { d: d, s: s };
    });
    if (best) box.appendChild(el("p", "hkmap-pop-note", hx("near") + ": " + best.s.name + " · " + (Math.round(best.d / 10) * 10) + " m"));
    return box;
  }
  function initMapExtras(L, ui) {
    ui.map.createPane("hkfeatures").style.zIndex = 360;
    ui.map.getPane("hkfeatures").style.pointerEvents = "none";
    ui.map.createPane("hkplaces").style.zIndex = 380;
    ui.map.getPane("hkplaces").style.pointerEvents = "none";
    ui.map.createPane("hkhotels").style.zIndex = 390;
    ui.map.createPane("hksights").style.zIndex = 395;
    ui.featLayer = L.layerGroup().addTo(ui.map);
    ui.sightLayer = L.layerGroup();
    function setLeftBtn(layerKey, on) {
      var btn = ui.leftBar && ui.leftBar.querySelector('.hkmap-lbtn[data-layer="' + layerKey + '"]');
      if (btn) { btn.classList.toggle("on", !!on); btn.setAttribute("aria-pressed", on ? "true" : "false"); }
    }
    ui.stopsOn = false;
    ui.setStops = function (on) {
      ui.stopsOn = !!on;
      setLeftBtn("stops", ui.stopsOn);
      drawMapLayers(false);
    };
    ui.sightsOn = false;
    ui.setSights = function (on) {
      ui.sightsOn = !!on;
      setLeftBtn("sights", ui.sightsOn);
      if (ui.sightsOn && !ui.map.hasLayer(ui.sightLayer)) ui.map.addLayer(ui.sightLayer);
      if (!ui.sightsOn && ui.map.hasLayer(ui.sightLayer)) ui.map.removeLayer(ui.sightLayer);
      ui.holder.classList.toggle("hkmap-sightnames", ui.sightsOn && ui.map.getZoom() >= 13);
    };
    ui.featLabels = L.layerGroup().addTo(ui.map);
    ui.placeLayer = L.layerGroup().addTo(ui.map);
    ui.hotelLayer = L.layerGroup();
    /* Hotels staan standaard uit; de knop "Hotels" zet ze aan (en zoomt zo nodig in tot ze zichtbaar zijn). */
    ui.hotelsOn = false;
    ui.setHotels = function (on) {
      ui.hotelsOn = !!on;
      setLeftBtn("hotels", ui.hotelsOn);
      if (ui.hotelsOn && ui.map.getZoom() < 14) ui.map.setZoom(14);
      if (ui.applyHotels) ui.applyHotels();
    };
    function minZoom(t) { return t === 1 ? 10 : (t === 2 ? 11 : 12); }
    function refreshPlaces() {
      var z = ui.map.getZoom();
      ui.placeLayer.clearLayers();
      placeLabelPoints().forEach(function (d) {
        if (z < minZoom(d.t)) return;
        var sz = z >= 14 ? " big" : (z >= 12 ? " med" : "");
        var txStyle = (z <= 12 && (d.dx || d.dy)) ? ' style="transform:translate(calc(-50% + ' + d.dx + 'px),calc(-50% + ' + d.dy + 'px))"' : "";
        var icon = L.divIcon({ className: "hkmap-place-wrap", html: '<span class="hkmap-place t' + d.t + sz + '"' + txStyle + '>' + d.name.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</span>', iconSize: [0, 0] });
        L.marker([d.lat, d.lng], { icon: icon, pane: "hkplaces", interactive: false, keyboard: false }).addTo(ui.placeLayer);
      });
    }
    var featData = null;
    function refreshFeatureLabels() {
      if (!featData) return;
      var z = ui.map.getZoom();
      ui.featLabels.clearLayers();
      function addAreaLbl(ll, text, cls, minZ) {
        if (z < minZ) return;
        var ic = L.divIcon({ className: "hkmap-place-wrap", html: '<span class="hkmap-feat-lbl ' + cls + '">' + text.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</span>', iconSize: [0, 0] });
        L.marker(ll, { icon: ic, pane: "hkplaces", interactive: false, keyboard: false }).addTo(ui.featLabels);
      }
      function addBadge(ll, kind, text, minZ) {
        if (z < minZ) return;
        var ic = L.divIcon({ className: "hkmap-feat-wrap", html: '<span class="hkmap-feat-badge ' + kind + '">' + featSvg(kind) + '</span><span class="hkmap-feat-txt">' + text.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</span>', iconSize: [22, 22], iconAnchor: [11, 11] });
        L.marker(ll, { icon: ic, pane: "hkplaces", interactive: false, keyboard: false }).addTo(ui.featLabels);
      }
      if (featData.airport && featData.airport.center) {
        var apIc = L.divIcon({ className: "hkmap-feat-wrap", html: '<span class="hkmap-feat-badge plane">' + featSvg("plane") + '</span>', iconSize: [22, 22], iconAnchor: [11, 11] });
        L.marker(featData.airport.center, { icon: apIc, pane: "hkplaces", interactive: false, keyboard: false }).addTo(ui.featLabels);
      }
      if (featData.alikes && featData.alikes.center) addAreaLbl(featData.alikes.center, fx("alikes"), "water", 11);
      if (featData.plaka && featData.plaka.center) addAreaLbl(featData.plaka.center, fx("plaka"), "forest", 12);
      if (featData.kastri && featData.kastri.center) addAreaLbl(featData.kastri.center, fx("kastri"), "island", 12);
      ui.holder.classList.toggle("hkmap-sightnames", !!ui.sightsOn && z >= 13);
    }
    loadMapFeatures().then(function (fd) {
      if (!fd) return;
      featData = fd;
      (fd.villages || []).forEach(function (poly) {
        L.polygon(poly, { pane: "hkfeatures", interactive: false, color: "#b5a998", weight: 1, opacity: 0.55, fillColor: "#d8cfc2", fillOpacity: 0.34 }).addTo(ui.featLayer);
      });
      if (fd.airport) {
        if (fd.airport.aerodrome) L.polygon(fd.airport.aerodrome, { pane: "hkfeatures", interactive: false, color: "#94a3b8", weight: 1, opacity: 0.6, fillColor: "#cbd5e1", fillOpacity: 0.4 }).addTo(ui.featLayer);
        if (fd.airport.runway) L.polyline(fd.airport.runway, { pane: "hkfeatures", interactive: false, color: "#64748b", weight: 3, opacity: 0.7 }).addTo(ui.featLayer);
        if (fd.airport.terminal) L.polygon(fd.airport.terminal, { pane: "hkfeatures", interactive: false, color: "#475569", weight: 1, opacity: 0.8, fillColor: "#64748b", fillOpacity: 0.65 }).addTo(ui.featLayer);
      }
      if (fd.plaka && fd.plaka.poly) L.polygon(fd.plaka.poly, { pane: "hkfeatures", interactive: false, color: "#6b9e6e", weight: 1, opacity: 0.55, fillColor: "#a7d3a9", fillOpacity: 0.42 }).addTo(ui.featLayer);
      if (fd.alikes && fd.alikes.poly) L.polygon(fd.alikes.poly, { pane: "hkfeatures", interactive: false, color: "#60a5fa", weight: 1, opacity: 0.6, fillColor: "#93c5fd", fillOpacity: 0.45 }).addTo(ui.featLayer);
      if (fd.kastri && fd.kastri.poly) L.polygon(fd.kastri.poly, { pane: "hkfeatures", interactive: false, color: "#9c907f", weight: 1.2, opacity: 0.75, fillColor: "#d8cfc2", fillOpacity: 0.6 }).addTo(ui.featLayer);
      if (fd.lido && fd.lido.poly) L.polygon(fd.lido.poly, { pane: "hkfeatures", interactive: false, color: "#38bdf8", weight: 1, opacity: 0.65, fillColor: "#bae6fd", fillOpacity: 0.5 }).addTo(ui.featLayer);
      (fd.sights || []).forEach(function (s) {
        var c = langCode(), nm = (s.name && (s.name[c] || s.name.nl)) || s.id;
        var ic = L.divIcon({ className: "hkmap-sight-wrap", html: '<span class="hkmap-sight-pin">' + sightIconSvg(s.icon, "#fff") + '</span><span class="hkmap-sight-name"></span>', iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -12] });
        var m = L.marker([s.lat, s.lng], { icon: ic, pane: "hksights", keyboard: false, title: nm });
        m.on("add", function () { var n = m.getElement() && m.getElement().querySelector(".hkmap-sight-name"); if (n) n.textContent = (s.name && (s.name[langCode()] || s.name.nl)) || s.id; });
        m.bindPopup(function () { return sightPopup(s); }, { closeButton: true, minWidth: 200, maxWidth: 270, autoPanPadding: [24, 110] });
        ui.sightLayer.addLayer(m);
      });
      refreshFeatureLabels();
    });
    ui.refreshPlaces = function () { refreshPlaces(); refreshFeatureLabels(); };
    refreshPlaces();
    ui.map.on("zoomend", ui.refreshPlaces);
    loadMapHotels().then(function (list) {
      list.forEach(function (h) {
        var icon = L.divIcon({ className: "hkmap-hotel-wrap", html: '<span class="hkmap-hotel">' + bedSvg() + '</span><span class="hkmap-hotel-name"></span>', iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -12] });
        var m = L.marker([h[1], h[2]], { icon: icon, pane: "hkhotels", keyboard: false, title: h[0] });
        m.on("add", function () { var n = m.getElement() && m.getElement().querySelector(".hkmap-hotel-name"); if (n) n.textContent = h[0]; });
        m.bindPopup(function () { return hotelPopup(h); }, { closeButton: true });
        ui.hotelLayer.addLayer(m);
      });
      function toggleHotels() {
        var z = ui.map.getZoom(), on = ui.hotelsOn && z >= 14;
        if (on && !ui.map.hasLayer(ui.hotelLayer)) ui.map.addLayer(ui.hotelLayer);
        if (!on && ui.map.hasLayer(ui.hotelLayer)) ui.map.removeLayer(ui.hotelLayer);
        ui.holder.classList.toggle("hkmap-hotelnames", z >= 16);
      }
      ui.applyHotels = toggleHotels;
      toggleHotels();
      ui.map.on("zoomend", toggleHotels);
    });
  }
  function closeMap() {
    if (!mapUi) return;
    if (mapUi.setPanel) mapUi.setPanel(false);
    mapUi.root.hidden = true;
    document.body.classList.remove("hkmap-open");
    if (mapUi.map) mapUi.map.closePopup();
    mapUi.state.textContent = MAPTX.loading;
  }
  document.addEventListener("hk-lang", function () {
    if (mapUi) {
      if (mapUi.map) { try { mapUi.map.remove(); } catch (e) {} }
      if (mapUi.root && mapUi.root.parentNode) mapUi.root.parentNode.removeChild(mapUi.root);
      mapUi = null;
      document.body.classList.remove("hkmap-open");
    }
    mapStopList = null;
    mapRouteList = null;
    loadMapTx();
  });
  window.hkBusMapDemo = {
    stops: function () { return collectMapStops(); },
    open: openMap,
    map: function () { return mapUi && mapUi.map; },
    filter: function (k) { setMapFilter(k, true); },
    routes: function () { return collectMapRoutes(); },
    state: function () { return { activeLines: activeLineKeys(), stopsOn: !!(mapUi && mapUi.stopsOn), hotelsOn: !!(mapUi && mapUi.hotelsOn), sightsOn: !!(mapUi && mapUi.sightsOn) }; }
  };

  /* ---- Preview-API voor preview-busplanner.html (gebruikt de bestaande rekenlogica) ---- */
  function pvDirEnd(hop) {
    if (hop.kind === "city" && hop.dir && hop.dir.stops && hop.dir.stops.length) {
      var e = place(hop.dir.stops[hop.dir.stops.length - 1]);
      if (e) {
        var nm = pname(e);
        if (/^Kos-Stad/i.test(nm) || e.id === "dolphin" || e.id === "akteon") return "Kos-stad";
        return nm;
      }
    }
    return hop.exit ? pname(hop.exit) : "";
  }
  function pvKtelDirName(hop) {
    var line = hop.line || {};
    var kos = ktelStop("kos");
    var endKey = null;
    if (line.from && line.to && line.from !== "kos" && line.to !== "kos" && (hop.dir || (hop.board && hop.exit))) {
      if (typeof hop.dir === "string") endKey = hop.dir === "back" ? line.from : line.to;
      else {
        var groupDist = function (p, group) {
          var d = Infinity;
          Object.keys(ktelData.stops || {}).forEach(function (id) {
            if (stopInGroup(id, group) && pvValid(ktelStop(id))) d = Math.min(d, pvFastDistance(p, ktelStop(id)));
          });
          return d;
        };
        var forward = groupDist(hop.board, line.from) + groupDist(hop.exit, line.to);
        var backward = groupDist(hop.board, line.to) + groupDist(hop.exit, line.from);
        endKey = forward <= backward ? line.to : line.from;
      }
    } else if (hop.board && hop.exit && kos && hop.board.lat != null && hop.exit.lat != null) {
      var away = hav(hop.exit, kos) >= hav(hop.board, kos);
      if (away) endKey = line.to === "kos" ? line.from : line.to;
      else endKey = "kos";
    }
    if (hop.kind === "ktel" && typeof hop.dir === "string" && line.from && line.to) {
      endKey = hop.dir === "back" ? line.from : line.to;
    }
    var names = { kos: "Kos-stad", kefalos: "Kefalos", kardamena: "Kardamena", marmari: "Marmari", zia: "Zia", antimachia: "Antimachia", tigaki: "Tigaki", pyli: "Pyli", mastichari: "Mastichari", airport: "de luchthaven" };
    if (endKey && names[endKey]) return names[endKey];
    return hop.exit ? pname(hop.exit) : "";
  }
  function pvValid(p) {
    return !!p && p.lat != null && p.lng != null && p.lat !== "" && p.lng !== "" && isFinite(Number(p.lat)) && isFinite(Number(p.lng));
  }
  function pvNorm(p) {
    if (!p || !pvValid(p)) return p;
    return Object.assign({}, p, { lat: Number(p.lat), lng: Number(p.lng) });
  }
  function pvDistance(a, b) {
    if (!pvValid(a) || !pvValid(b)) return null;
    return hav(pvNorm(a), pvNorm(b));
  }
  function pvWalk(a, b) {
    var d = pvDistance(a, b);
    if (d == null || d < 1) return 0;
    return Math.max(1, Math.round(d * 1.3 / 80));
  }
  function pvSelected(id) {
    var p = isHub(id) ? hubPlace() : place(id);
    if (!p) return null;
    return Object.assign({}, p, { name: nameOf(id) || pname(p) });
  }
  function pvEndpoint(role, c) {
    if (role === "start") {
      if (fromGeo && fromLat != null && fromLng != null && isFinite(Number(fromLat)) && isFinite(Number(fromLng))) {
        return { id: "pv-mijn-locatie", name: "Mijn locatie", lat: Number(fromLat), lng: Number(fromLng) };
      }
      var a = pvSelected(fromId);
      return pvValid(a) ? a : c.origin;
    }
    if (toGeo && toLat != null && toLng != null && isFinite(Number(toLat)) && isFinite(Number(toLng))) {
      return { id: "pv-mijn-bestemming", name: "Mijn locatie", lat: Number(toLat), lng: Number(toLng) };
    }
    var b = pvSelected(toId);
    return pvValid(b) ? b : c.dest;
  }
  function pvWalkStep(a, b, mins, start, end, role) {
    var d = pvDistance(a, b);
    var meters = 0;
    if (d != null && mins) {
      var raw = d * 1.3;
      meters = raw < 100 ? Math.max(1, Math.round(raw / 5) * 5) : Math.round(raw / 10) * 10;
    }
    return { type: "walk", role: role, transfer: role === "transfer", from: pvPoint(a), to: pvPoint(b), start: fmtMin(start), end: fmtMin(end), min: mins, meters: meters, atStop: !mins };
  }

  var pvFallbackCache = {};
  function pvBuildWithNearby(dateStr) {
    var full = buildHops(dateStr);
    function active(m) {
      return !!m && !m.nisyrosCross && runsThatDay(m.hops) && m.hops.every(function (h) { return h.board && h.exit; });
    }
    var originalFrom = place(fromId), originalTo = place(toId);
    var improveMarket = false;
    function marketWalk(m, A, B) {
      if (!active(m)) return Infinity;
      var total = 0;
      if (originalFrom && originalFrom.pvMarket) total += pvDistance(A, m.hops[0].board) || 0;
      if (originalTo && originalTo.pvMarket) total += pvDistance(B, m.hops[m.hops.length - 1].exit) || 0;
      return total;
    }
    if (active(full) && ktelData && data && ((originalFrom && originalFrom.pvMarket) || (originalTo && originalTo.pvMarket))) {
      var ma = pvSelected(fromId), mb = pvSelected(toId);
      if (pvValid(ma) && pvValid(mb) && marketWalk(full, ma, mb) > 400) improveMarket = true;
    }
    if ((active(full) && !improveMarket) || full.nisyrosCross || !ktelData || !data) return full;
    if (fromId === toId || fromId === "kart-kardamena" || toId === "kart-kardamena") return full;
    var A = pvSelected(fromId), B = pvSelected(toId);
    if (!pvValid(A) || !pvValid(B)) return full;
    if (isNisyrosPlace(fromId) || isNisyrosPlace(toId)) return full;
    if (pvDistance(A, B) < 400) return full;
    var f = fromId, t = toId;
    var key = [f, t, dateStr, Object.keys(pvExtra).length].join("|");
    function attempt(af, at) {
      try {
        fromId = af; toId = at;
        var m = buildHops(dateStr);
        return active(m) ? m : null;
      } finally {
        fromId = f; toId = t;
      }
    }
    function preserve(m) {
      if (m) { m.origin = A; m.dest = B; }
      return m;
    }
    if (Object.prototype.hasOwnProperty.call(pvFallbackCache, key)) {
      var saved = pvFallbackCache[key];
      if (!saved) return full;
      return preserve(attempt(saved[0], saved[1])) || full;
    }
    function candidates(id, p) {
      var out = [];
      Object.keys(ktelData.stops || {}).forEach(function (sid) {
        var s = ktelData.stops[sid];
        if (sid === id || !pvValid(s) || !place(sid)) return;
        var d = pvDistance(p, s);
        if (d <= 1200) out.push({ id: sid, d: d });
      });
      out.sort(function (x, y) { return x.d - y.d; });
      return out.slice(0, 10);
    }
    var pairs = [];
    candidates(t, B).forEach(function (c) { pairs.push({ f: f, t: c.id, d: c.d }); });
    candidates(f, A).forEach(function (c) { pairs.push({ f: c.id, t: t, d: c.d }); });
    pairs.sort(function (x, y) { return x.d - y.d; });
    pvFallbackCache[key] = null;
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i];
      if (pair.f === pair.t) continue;
      var m = attempt(pair.f, pair.t);
      if (m && improveMarket) {
        var baseWalk = marketWalk(full, A, B), newWalk = marketWalk(m, A, B);
        if (newWalk + 200 > baseWalk) m = null;
      }
      if (m) {
        pvFallbackCache[key] = [pair.f, pair.t];
        return preserve(m);
      }
    }
    return full;
  }
  function pvComputeOriginal(dateStr, forceTime) {
    var full = pvBuildWithNearby(dateStr);
    var meta = withSkip(full);
    meta.origin = pvEndpoint("start", meta);
    meta.dest = pvEndpoint("end", meta);
    var origin = meta.origin, dest = meta.dest, ride = meta.ride, A = meta.A, B = meta.B;
    if (toId === "kart-kardamena" || fromId === "kart-kardamena") return { ok: false, reason: "kart-kardamena", origin: origin, dest: dest };
    if (meta.nisyrosCross) return { ok: false, reason: "nisyros", origin: origin, dest: dest };
    if (!ride && (A.far || B.far)) return { ok: false, reason: "nobus", origin: origin, dest: dest };
    if (!ride && A.id === B.id) return { ok: false, reason: "same", origin: origin, dest: dest };
    var hops = meta.hops;
    if (!hops.length) return { ok: false, reason: "nobus", origin: origin, dest: dest };
    var i;
    for (i = 0; i < hops.length; i++) {
      var nxt = hops[i + 1];
        hops[i].walkAfter = nxt ? pvWalk(hops[i].exit, nxt.board) : pvWalk(hops[i].exit, dest);
      hops[i].ride = hops[i].rideMin ? { min: hops[i].rideMin, label: String(hops[i].rideMin) } : (hops[i].exitAdjusted ? rideInfo(null, hops[i].board, hops[i].exit) : rideInfo(hops[i].line, hops[i].board, hops[i].exit));
      if (hops[i].outOffset && hops[i].ride && hops[i].ride.min) {
        var left = Math.max(1, hops[i].ride.min - hops[i].outOffset);
        hops[i].ride = { min: left, label: String(left) };
      }
    }
    if (!runsThatDay(hops)) return { ok: false, reason: "noneDay", origin: origin, dest: dest, hops: hops };
    var deadline = chosenClock().minutes;
    var cursor = deadline + (hops[0] ? pvWalk(origin, hops[0].board) : 0);
    hops.forEach(function (hop) {
      var next = sortedTimes(hop.times).filter(function (t) { return toMin(t) >= cursor; });
      hop.chosen = next[0] || "";
      cursor = hop.chosen ? toMin(hop.chosen) + hop.ride.min + hop.walkAfter : cursor;
    });
    if (forceTime) {
      forced = { index: 0, time: forceTime };
      applyForced(hops);
      forced = null;
    }
    return { ok: true, meta: meta, hops: hops, origin: origin, dest: dest };
  }

  /* ---------- Preview: routekeuze op basis van werkelijke loopafstanden ---------- */
  var pvNetCache = {}, pvBetterCache = {}, pvBetterCount = 0;
  function pvFastDistance(a, b) {
    if (!pvValid(a) || !pvValid(b)) return 1e9;
    var x = (Number(a.lng) - Number(b.lng)) * 89000;
    var y = (Number(a.lat) - Number(b.lat)) * 111195;
    return Math.sqrt(x * x + y * y);
  }

  /* Door Triest vastgelegde busroutes: gebruik de werkelijke volgorde en haltes. */
  var pvGeometryCache = null, pvGeometrySource = null;
  function pvGeometry(lineId) {
    if (!ktelData) return null;
    if (!pvGeometryCache || pvGeometrySource !== ktelData) { pvGeometryCache = {}; pvGeometrySource = ktelData; }
    if (Object.prototype.hasOwnProperty.call(pvGeometryCache, lineId)) return pvGeometryCache[lineId];
    var key = null;
    if (lineId === "kos-kefalos" || lineId === "airport-kefalos" || lineId === "mastichari-airport") key = "kefalosRoute";
    if (lineId === "kos-kardamena" || lineId === "airport-kardamena") key = "kardamenaRoute";
    var rb = key && ktelData[key];
    if (!rb || !rb.waypoints || !rb.waypoints.length) { pvGeometryCache[lineId] = null; return null; }
    var pts = [];
    ["kos", "out-55", "out-56", "out-57", "out-58", "out-59", "out-60", "out-61", "out-62", "out-63", "out-64"].forEach(function (id) {
      if (pvValid(ktelStop(id))) pts.push(ktelStop(id));
    });
    rb.waypoints.forEach(function (w) { if (pvValid(w)) pts.push(w); });
    function fullProject(points, p) {
      var best = null, cum = 0;
      for (var i = 0; i < points.length - 1; i++) {
        var a = points[i], b = points[i + 1];
        var ax = (Number(a.lng) - Number(p.lng)) * 89000, ay = (Number(a.lat) - Number(p.lat)) * 111195;
        var dx = (Number(b.lng) - Number(a.lng)) * 89000, dy = (Number(b.lat) - Number(a.lat)) * 111195;
        var len2 = dx * dx + dy * dy, len = Math.sqrt(len2);
        var t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
        var d = Math.sqrt(Math.pow(ax + t * dx, 2) + Math.pow(ay + t * dy, 2));
        if (!best || d < best.d) best = { d: d, i: i, along: cum + t * len, lat: Number(a.lat) + t * (Number(b.lat) - Number(a.lat)), lng: Number(a.lng) + t * (Number(b.lng) - Number(a.lng)) };
        cum += len;
      }
      return best;
    }
    if (lineId !== "kos-kefalos" && lineId !== "kos-kardamena") {
      var line = (ktelData.lines || []).filter(function (l) { return l.id === lineId; })[0];
      if (line) {
        var f = fullProject(pts, ktelStop(line.from));
        var endKey = line.to === "kefalos" ? "kr-kefalos-eindpunt" : line.to;
        var e = fullProject(pts, ktelStop(endKey) || ktelStop(line.to));
        if (f && e) {
          var lo = Math.min(f.i, e.i), hi = Math.max(f.i, e.i);
          var start = f.i <= e.i ? f : e, finish = f.i <= e.i ? e : f;
          var sub = [{ lat: start.lat, lng: start.lng }];
          for (var i = lo + 1; i <= hi; i++) sub.push(pts[i]);
          sub.push({ lat: finish.lat, lng: finish.lng });
          if (f.i > e.i) sub.reverse();
          pts = sub;
        }
      }
    }
    var geom = { points: pts, project: function (p) { return fullProject(pts, p); }, block: rb };
    pvGeometryCache[lineId] = geom;
    return geom;
  }

  function pvCorrectKtelStops(line, dir, ordered) {
    var result = ordered.slice();
    if (dir === "out") result = result.filter(function (id) { return !/^kr-kos-ret-/.test(id); });
    var geom = pvGeometry(line.id);
    if (!geom) return result;
    var main = line.id === "kos-kefalos" || line.id === "kos-kardamena";
    if (main) {
      var rb = geom.block;
      result = result.filter(function (id) {
        if (id === "kos" || stopInGroup(id, line.to) || /^kr-/.test(id)) return true;
        var paired = id.replace(/^in-/, "out-");
        return (rb.routeStopIds || []).indexOf(id) >= 0 || (rb.routeStopIds || []).indexOf(paired) >= 0 ||
          (rb.confirmedStops || []).indexOf(id) >= 0;
      });
      (rb.confirmedStops || []).forEach(function (id) {
        if (id === "zipari-in" || id === "zipari-out-1" || id === "zipari-out-2") return;
        if (ktelStop(id) && result.indexOf(id) < 0) result.push(id);
      });
    } else {
      var mainLine = (ktelData.lines || []).filter(function (l) {
        return l.id === (line.to === "kardamena" ? "kos-kardamena" : "kos-kefalos");
      })[0];
      ((mainLine && mainLine.stops) || []).concat(["airport", "mastichari"]).forEach(function (id) {
        if (result.indexOf(id) >= 0 || id === "kart-marmari" || /^kr-kos-ret-/.test(id)) return;
        if (!/^kr-/.test(id) && ["airport", "mastichari", "kardamena", "kefalos-ikos", "kefalos-kamari"].indexOf(id) < 0) return;
        var st = ktelStop(id);
        if (!pvValid(st)) return;
        var pr = geom.project(st);
        if (pr && pr.d <= 120) result.push(id);
      });
      // De begin- en eindpunten zijn al gesorteerd voor de gekozen richting.
    }
    var startId = null, endId = null;
    if (main) {
      if (dir === "out") startId = "kos"; else endId = "kos";
    } else {
      var from = dir === "out" ? line.from : line.to;
      var to = dir === "out" ? line.to : line.from;
      if (from !== "kefalos") startId = from;
      if (to !== "kefalos") endId = to;
    }
    result = result.filter(function (id, i, arr) { return arr.indexOf(id) === i && pvValid(ktelStop(id)); });
    var positions = {};
    result.forEach(function (id) {
      var pr = geom.project(ktelStop(id));
      var v = pr ? pr.along : 0;
      positions[id] = main && dir === "back" ? -v : ( !main && dir === "back" ? -v : v);
    });
    result.sort(function (a, b) {
      if (a === b) return 0;
      if (a === startId) return -1;
      if (b === startId) return 1;
      if (a === endId) return 1;
      if (b === endId) return -1;
      return positions[a] - positions[b];
    });
    return result;
  }

  function pvNetwork(dateStr) {
    var key = dateStr + "|" + Object.keys(pvExtra).length;
    if (pvNetCache[key]) return pvNetCache[key];
    var nodes = [], byId = {}, services = [];
    function node(id, p) {
      if (!pvValid(p)) return -1;
      if (Object.prototype.hasOwnProperty.call(byId, id)) return byId[id];
      byId[id] = nodes.length;
      nodes.push({ p: Object.assign({}, p, { lat: Number(p.lat), lng: Number(p.lng) }), links: [], id: id });
      return byId[id];
    }
    function addService(s) {
      s.stops = s.stops.filter(function (n, i, a) { return n >= 0 && (i === 0 || n !== a[i - 1]); });
      if (s.stops.length < 2 || !s.times.length) return;
      s.offsets = [0];
      var total = 0;
      for (var i = 1; i < s.stops.length; i++) {
        total += pvFastDistance(nodes[s.stops[i - 1]].p, nodes[s.stops[i]].p);
        s.offsets.push(total);
      }
      s.length = total;
      s.offsets = s.offsets.map(function (d) {
        if (s.kind === "city") return 0;
        if (!total) return 0;
        var duration = s.line.toKosMin || Math.max(8, Math.round(total / 1000 / 30 * 60));
        return Math.round(duration * d / total);
      });
      s.times = sortedTimes(s.times);
      s.index = services.length;
      services.push(s);
    }
    ((ktelData && ktelData.lines) || []).forEach(function (line) {
      if (line.validFrom && dateStr < line.validFrom) return;
      ["out", "back"].forEach(function (dir) {
        var times = ktelTimes(line, dateStr, dir);
        if (!times.length) return;
        var from = dir === "out" ? line.from : line.to;
        var to = dir === "out" ? line.to : line.from;
        function ends(group) {
          var ids = [];
          (line.stops || []).forEach(function (id) { if (stopInGroup(id, group) && ktelStop(id)) ids.push(id); });
          if (!ids.length && ktelStop(group)) ids.push(group);
          return ids;
        }
        var startIds = ends(from), endIds = ends(to);
        if (!startIds.length || !endIds.length) return;
        var ordered = [];
        if (!line.stops || !line.stops.length || (line.from !== "kos" && line.to !== "kos")) {
          if (line.stops && line.stops.length) {
            ordered = line.stops.slice();
            if (dir === "back") ordered.reverse();
          } else ordered = startIds.concat(endIds);
        } else {
          var base = ktelStop("kos");
          var seen = {};
          var middle = [];
          line.stops.forEach(function (original) {
            var id = original, s = ktelStop(id);
            if (!s || id === "kart-marmari") return;
            if (dir === "out") {
              if (s.side === "in") return;
            } else {
              if (/^out-/.test(id) && ktelStop(id.replace(/^out-/, "in-"))) id = id.replace(/^out-/, "in-");
              s = ktelStop(id);
              if (s.side === "out" && !s.routeOnly) {
                if (s.pairIn && ktelStop(s.pairIn)) { id = s.pairIn; s = ktelStop(id); }
                else return;
              }
            }
            if (id === "kos" || stopInGroup(id, line.to) || seen[id] || !pvValid(s)) return;
            seen[id] = 1;
            middle.push(id);
          });
          middle.sort(function (a, b) { return pvFastDistance(ktelStop(a), base) - pvFastDistance(ktelStop(b), base); });
          if (dir === "out") ordered = startIds.concat(middle, endIds);
          if (dir === "back") {
            var startBack = ends(line.to).slice().reverse();
            ordered = startBack.concat(middle.reverse(), ["kos"]);
          }
        }
        ordered = pvCorrectKtelStops(line, dir, ordered);
        var points = ordered.map(function (id) {
          var s = ktelStop(id);
          return s ? node("k:" + id, ktelAsPlace(s)) : -1;
        });
        addService({ kind: "ktel", line: line, dir: dir, stops: points, times: times,
          price: tx("ktelPrice").replace("{eur}", money(line.priceEUR)), priceSum: ktelSum(line.priceEUR) });
      });
    });
    ((data && data.lines) || []).forEach(function (line) {
      if (isNisLine(line.id)) return;
      line.directions.forEach(function (dir) {
        var therma = line.directions.some(function (d) { return d.stops.indexOf("therma") >= 0; });
        // De speciale Therma-ritten worden hieronder apart opgenomen als gewone ritten alleen gelden.
        var times = cityTimes(dateStr, dir.id, false);
        addService({ kind: "city", line: line, dir: dir,
          stops: dir.stops.map(function (id) { var p = place(id); return p ? node("c:" + id, p) : -1; }),
          times: times, price: tx("price"), priceSum: tx("priceSum") });
      });
    });
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].links.push({ n: i, d: 0 });
      for (var j = i + 1; j < nodes.length; j++) {
        var d = pvFastDistance(nodes[i].p, nodes[j].p);
        if (d <= 750) {
          nodes[i].links.push({ n: j, d: d });
          nodes[j].links.push({ n: i, d: d });
        }
      }
    }
    var net = { nodes: nodes, services: services };
    pvNetCache = {};
    pvNetCache[key] = net;
    return net;
  }

  function pvWalkPenalty(meters) {
    var minutes = meters < 1 ? 0 : Math.max(1, meters * 1.3 / 80);
    return minutes * 2.2 + (minutes > 30 ? 150 + (minutes - 30) * 12 : 0);
  }

  function pvMakeHop(s, a, b, nodes) {
    var board = nodes[s.stops[a]].p, exit = nodes[s.stops[b]].p;
    var offset = s.offsets[a];
    var times = s.times.map(function (t) { return toMin(t) + offset; })
      .filter(function (t) { return t < 1440; }).map(fmtMin);
    var duration;
    if (s.kind === "ktel") {
      duration = Math.max(2, s.offsets[b] - s.offsets[a]);
    } else {
      var info = rideInfo(s.line, board, exit);
      duration = info.min;
    }
    return { kind: s.kind, line: s.line, dir: s.dir, board: board, exit: exit,
      times: times, back: [], rideMin: duration, est: offset > 0,
      price: s.price, priceSum: s.priceSum, valid: true, suspended: !times.length };
  }

  function pvHopMinutes(h) {
    return h.rideMin || (rideInfo(h.line, h.board, h.exit).min || 0);
  }

  function pvSimulate(hops, origin, dest, startAt, forceTime) {
    var cursor = startAt + pvWalk(origin, hops[0].board);
    var result = [];
    for (var i = 0; i < hops.length; i++) {
      var h = Object.assign({}, hops[i]);
      var next = hops[i + 1];
      h.walkAfter = next ? pvWalk(h.exit, next.board) : pvWalk(h.exit, dest);
      h.ride = { min: pvHopMinutes(h), label: String(pvHopMinutes(h)) };
      h.chosen = "";
      for (var j = 0; j < h.times.length; j++) {
        var t = h.times[j], m = toMin(t);
        if (i === 0 && forceTime) {
          if (m === toMin(forceTime)) { h.chosen = t; break; }
        } else if (m >= cursor) { h.chosen = t; break; }
      }
      if (i === 0 && forceTime && !h.chosen) return null;
      cursor = h.chosen ? toMin(h.chosen) + h.ride.min + h.walkAfter : cursor;
      if (cursor >= 1440) h.chosen = "";
      result.push(h);
      if (!h.chosen) {
        for (var k = i + 1; k < hops.length; k++) {
          var rest = Object.assign({}, hops[k]);
          rest.walkAfter = hops[k + 1] ? pvWalk(rest.exit, hops[k + 1].board) : pvWalk(rest.exit, dest);
          rest.ride = { min: pvHopMinutes(rest), label: String(pvHopMinutes(rest)) };
          rest.chosen = "";
          result.push(rest);
        }
        break;
      }
    }
    return result;
  }

  function pvDetourPenalty(hops, origin, dest) {
    if (!hops || hops.length < 2) return 0;
    var direct = pvFastDistance(origin, dest), bus = 0;
    hops.forEach(function (h) { bus += pvFastDistance(h.board, h.exit); });
    var allowed = direct * 1.8 + 2500;
    return bus > allowed ? 30 + (bus - allowed) / 100 : 0;
  }

  /* Op Kos stopt de bus ook wanneer je op een veilige plek langs de route zwaait.
     Voeg daarom tijdelijk het dichtstbijzijnde punt van een vastgelegde busroute toe. */
  function pvWavePoint(originSide, p, pr) {
    var who = pvPointName(p) || (originSide ? "je vertrekpunt" : "je bestemming");
    var name = "Langs de busroute bij " + who;
    return { id: "pv-wave-" + pr.lat.toFixed(5) + "-" + pr.lng.toFixed(5), name: { nl: name }, pvName: name,
      lat: pr.lat, lng: pr.lng, pvWave: true };
  }

  function pvBetterWave(p, current) {
    var currentD = current == null ? Infinity : current;
    if (currentD <= 900) return false;
    var keys = ["kos-kefalos", "kos-kardamena"];
    for (var i = 0; i < keys.length; i++) {
      var g = pvGeometry(keys[i]);
      if (!g) continue;
      var pr = g.project(p);
      if (pr && pr.d <= 1800 && pr.d + 500 < currentD) return true;
    }
    return false;
  }

  function pvFindAlternative(origin, dest, dateStr) {
    var net = pvNetwork(dateStr), nodes = net.nodes, initial = nodes.length, saved = [];
    try {
      [origin, dest].forEach(function (p, side) {
        net.services.forEach(function (s) {
          if (s.kind !== "ktel") return;
          var g = pvGeometry(s.line.id);
          if (!g) return;
          var nearest = Infinity;
          s.stops.forEach(function (n) { nearest = Math.min(nearest, pvFastDistance(p, nodes[n].p)); });
          if (nearest <= 900) return;
          var pr = g.project(p);
          if (!pr || pr.d > 1800 || pr.d + 500 >= nearest) return;
          if (!s.wavePositions) {
            s.wavePositions = {};
          }
          function pos(n) {
            var id = nodes[n].id;
            if (!Object.prototype.hasOwnProperty.call(s.wavePositions, id)) {
              var q = g.project(nodes[n].p);
              s.wavePositions[id] = q ? (s.dir === "back" ? -q.along : q.along) : 0;
            }
            return s.wavePositions[id];
          }
          var x = s.dir === "back" ? -pr.along : pr.along;
          for (var i = 0; i < s.stops.length - 1; i++) {
            var a = pos(s.stops[i]), b = pos(s.stops[i + 1]);
            if (b < a || x < a || x > b) continue;
            var fraction = b === a ? 0 : (x - a) / (b - a);
            if (!saved.some(function (v) { return v.s === s; })) {
              saved.push({ s: s, stops: s.stops, offsets: s.offsets, cumulative: s.cumulative });
              s.stops = s.stops.slice();
              s.offsets = s.offsets.slice();
              if (s.cumulative) s.cumulative = s.cumulative.slice();
            }
            var idx = nodes.length;
            nodes.push({ id: "wave:" + side + ":" + idx, p: pvWavePoint(side === 0, p, pr), links: [{ n: idx, d: 0 }] });
            s.stops.splice(i + 1, 0, idx);
            s.wavePositions[nodes[idx].id] = x;
            s.offsets.splice(i + 1, 0, Math.round(s.offsets[i] + fraction * (s.offsets[i + 1] - s.offsets[i])));
            if (s.cumulative) s.cumulative.splice(i + 1, 0, s.cumulative[i] + fraction * (s.cumulative[i + 1] - s.cumulative[i]));
            break;
          }
        });
      });
      return pvFindAlternativeInner(origin, dest, dateStr);
    } finally {
      saved.forEach(function (v) {
        v.s.stops = v.stops; v.s.offsets = v.offsets;
        if (v.cumulative) v.s.cumulative = v.cumulative;
        else delete v.s.cumulative;
        var wp = v.s.wavePositions || {};
        Object.keys(wp).forEach(function (k) { if (/^wave:/.test(k)) delete wp[k]; });
      });
      nodes.length = initial;
    }
  }

  function pvFindAlternativeInner(origin, dest, dateStr) {
    var net = pvNetwork(dateStr), nodes = net.nodes;
    function access(p) {
      var all = nodes.map(function (n, i) { return { n: i, d: pvFastDistance(p, n.p) }; });
      all.sort(function (a, b) { return a.d - b.d; });
      if (!all.length) return [];
      var limit = Math.min(4500, Math.max(2500, all[0].d + 1200));
      if (all[0].d > limit) limit = all[0].d + 500;
      var out = [];
      for (var i = 0; i < all.length; i++) {
        if (all[i].d > limit) break;
        out.push(all[i]);
        if (out.length >= 45) break;
      }
      // Als de eerste 45 haltes niet alle lijnen dekken, voeg per gebied de dichtstbijzijnde toe.
      return out;
    }
    var starts = access(origin), ends = access(dest);
    var endMap = {};
    ends.forEach(function (e) { endMap[e.n] = e.d; });

    // Neem per dienst de dichtstbijzijnde instap- en uitstaphalte op, ook als veel haltes dicht bij elkaar liggen.
    net.services.forEach(function (s) {
      [[origin, starts], [dest, ends]].forEach(function (pair, pi) {
        var best = -1, bd = Infinity;
        s.stops.forEach(function (n, i) {
          var d = pvFastDistance(pair[0], nodes[n].p);
          if (d < bd) { bd = d; best = n; }
        });
        if (best >= 0 && bd <= 6000) {
          if (!pair[1].some(function (x) { return x.n === best; })) pair[1].push({ n: best, d: bd });
          if (pi === 1) endMap[best] = bd;
        }
      });
    });

    var previous = {};
    starts.forEach(function (s) {
      previous[s.n] = [{ cost: pvWalkPenalty(s.d), path: null, n: s.n }];
    });
    var candidates = [];

    function hopsOf(c) {
      var legs = [pvMakeHop(c.s, c.a, c.b, nodes)];
      var label = c.prev;
      while (label && label.path) {
        var p = label.path;
        legs.unshift(pvMakeHop(p.s, p.a, p.b, nodes));
        label = p.prev;
      }
      return legs;
    }
    function usable(hops) {
      var times = hops[0].times;
      var found = 0;
      for (var i = 0; i < times.length; i++) {
        var sim = pvSimulate(hops, origin, dest, -1, times[i]);
        if (sim && sim.every(function (h) { return !!h.chosen; })) found++;
      }
      return found;
    }
    function collect(list) {
      list.sort(function (a, b) { return a.cost - b.cost; });
      var best = null, seen = {}, tried = 0;
      for (var i = 0; i < list.length && tried < 80; i++) {
        var c = list[i];
        var key = c.s.index + ":" + c.a + ":" + c.b;
        var label = c.prev;
        while (label && label.path) {
          key = label.path.s.index + ":" + label.path.a + ":" + label.path.b + "/" + key;
          label = label.path.prev;
        }
        if (seen[key]) continue;
        seen[key] = 1;
        tried++;
        var hops = hopsOf(c);
        var detour = pvDetourPenalty(hops, origin, dest);
        if (detour && !c.detourApplied) {
          c.cost += detour;
          c.detourApplied = true;
          // Kandidaten met een onnodige omweg worden alleen gebruikt als er niets beters is.
          if (best && c.cost >= best.cost) continue;
        }
        var count = usable(hops);
        if (!count) continue;
        // Liever een route met meerdere aansluitingen dan één toevallige aansluiting.
        var score = c.cost + (count === 1 && hops[0].times.length > 1 ? 15 : 0);
        if (!best || score < best.cost) best = { cost: score, hops: hops };
        if (tried >= 12 && best && c.cost >= best.cost) break;
      }
      return best;
    }

    for (var round = 0; round < 3; round++) {
      var current = {};
      net.services.forEach(function (s) {
        if (!s.cumulative) {
          s.cumulative = [0];
          for (var q = 1; q < s.stops.length; q++) {
            s.cumulative.push(s.cumulative[q - 1] + (s.kind === "ktel" ?
              Math.max(0, s.offsets[q] - s.offsets[q - 1]) :
              pvFastDistance(nodes[s.stops[q - 1]].p, nodes[s.stops[q]].p) / 1000 * 2));
          }
        }
        var boardings = [];
        for (var i = 0; i < s.stops.length; i++) {
          var n = s.stops[i];
          for (var bi = 0; bi < boardings.length; bi++) {
            var boarding = boardings[bi], a = s.stops[boarding.i];
            if (pvFastDistance(nodes[a].p, nodes[n].p) <= 80) continue;
            var cost = boarding.label.cost + Math.max(2, s.cumulative[i] - s.cumulative[boarding.i]);
            var path = null;
            if (Object.prototype.hasOwnProperty.call(endMap, n)) {
              path = { prev: boarding.label, s: s, a: boarding.i, b: i };
              // Bij vergelijkbare routes heeft een bus met een vaste vertrektijd vanaf deze halte en een lagere prijs voorrang.
              var preference = 0;
              if (round === 0 && s.kind === "ktel") {
                preference = (s.offsets[boarding.i] > 0 ? 8 : 0) + (Number(s.line.priceEUR) || 0);
              }
              candidates.push({ cost: cost + pvWalkPenalty(endMap[n]) + preference, prev: boarding.label, s: s, a: boarding.i, b: i });
            }
            if (round < 2) {
              var links = nodes[n].links;
              for (var l = 0; l < links.length; l++) {
                var link = links[l], list = current[link.n];
                var tc = cost + 12 + (link.d ? pvWalkPenalty(link.d) : 0);
                if (list && list.length >= 2 && tc >= list[list.length - 1].cost) continue;
                if (!path) path = { prev: boarding.label, s: s, a: boarding.i, b: i };
                if (!list) list = current[link.n] = [];
                var same = -1;
                for (var z = 0; z < list.length; z++) if (list[z].path.s === s) { same = z; break; }
                var nextLabel = { cost: tc, n: link.n, path: path };
                if (same >= 0) {
                  if (list[same].cost <= tc) continue;
                  list.splice(same, 1);
                }
                list.push(nextLabel);
                list.sort(function (x, y) { return x.cost - y.cost; });
                if (list.length > 2) list.length = 2;
              }
            }
          }
          var prev = previous[n] || [];
          for (var pi = 0; pi < prev.length; pi++) {
            var label = prev[pi], reused = false, check = label;
            while (check && check.path) {
              if (check.path.s === s || check.path.s.line === s.line) { reused = true; break; }
              check = check.path.prev;
            }
            if (reused) continue;
            var adjusted = label.cost - s.cumulative[i];
            boardings.push({ label: label, i: i, adjusted: adjusted });
            boardings.sort(function (x, y) { return x.adjusted - y.adjusted; });
            if (boardings.length > 2) boardings.length = 2;
          }
        }
      });
      previous = current;
      if (round === 0) {
        var directBest = collect(candidates);
        if (directBest && pvRouteWalks(directBest.hops, origin, dest).every(function (w) { return w <= 15; })) return directBest.hops;
      }
      if (round === 1) {
        var twoBest = collect(candidates);
        if (twoBest && pvRouteWalks(twoBest.hops, origin, dest).every(function (w) { return w <= 15; })) return twoBest.hops;
      }
    }
    var result = collect(candidates);
    return result ? result.hops : null;
  }

  function pvRouteWalks(hops, origin, dest) {
    if (!hops || !hops.length) return [Infinity];
    var out = [pvWalk(origin, hops[0].board)];
    hops.forEach(function (h, i) {
      out.push(pvWalk(h.exit, hops[i + 1] ? hops[i + 1].board : dest));
    });
    return out;
  }

  function pvActualWalkCost(hops, origin, dest) {
    var cost = 0;
    if (!hops || !hops.length) return Infinity;
    cost += pvWalkPenalty(pvFastDistance(origin, hops[0].board));
    hops.forEach(function (h, i) {
      var next = hops[i + 1] ? hops[i + 1].board : dest;
      cost += pvWalkPenalty(pvFastDistance(h.exit, next));
      cost += h.ride ? h.ride.min : pvHopMinutes(h);
      if (i) cost += 12;
    });
    return cost + pvDetourPenalty(hops, origin, dest);
  }

  /* Blijf zo nodig langer in dezelfde bus, of stap eerder uit, om de dichtstbijzijnde halte te gebruiken. */
  function pvOptimizeStops(source, origin, dest, dateStr) {
    var net = pvNetwork(dateStr), nodes = net.nodes;
    var hops = source.map(function (h) {
      return Object.assign({}, h, { rideMin: h.ride ? h.ride.min : pvHopMinutes(h) });
    });
    var changed = false;
    function same(a, b) { return pvValid(a) && pvValid(b) && pvFastDistance(a, b) < 3; }
    function feasible(hs) {
      for (var i = 0; i < hs[0].times.length; i++) {
        var sim = pvSimulate(hs, origin, dest, -1, hs[0].times[i]);
        if (sim && sim.every(function (h) { return !!h.chosen; })) return true;
      }
      return false;
    }
    function improve(index, side) {
      var h = hops[index];
      if (!h || !h.line || (h.kind !== "ktel" && h.kind !== "city")) return;
      var target = side === "start" ? origin : dest;
      var current = side === "start" ? h.board : h.exit;
      var bestD = pvFastDistance(target, current) - 200;
      if (bestD <= 0) return;
      var best = null;
      net.services.forEach(function (s) {
        if (s.kind !== h.kind || s.line.id !== h.line.id) return;
        if (h.kind === "ktel" && typeof h.dir === "string" && h.dir !== s.dir) return;
        if (h.kind === "city" && h.dir && typeof h.dir === "object" && h.dir.id !== s.dir.id) return;
        for (var a = 0; a < s.stops.length; a++) {
          if (!same(nodes[s.stops[a]].p, h.board)) continue;
          for (var b = a + 1; b < s.stops.length; b++) {
            if (!same(nodes[s.stops[b]].p, h.exit)) continue;
            var from = side === "start" ? 0 : a + 1;
            var to = side === "start" ? b - 1 : s.stops.length - 1;
            for (var q = from; q <= to; q++) {
              var point = nodes[s.stops[q]].p, d = pvFastDistance(target, point);
              if (d < bestD) {
                var na = side === "start" ? q : a, nb = side === "end" ? q : b;
                if (pvFastDistance(nodes[s.stops[na]].p, nodes[s.stops[nb]].p) <= 80) continue;
                bestD = d;
                best = { s: s, a: a, b: b, na: na, nb: nb };
              }
            }
          }
        }
      });
      if (!best) return;
      var replacement = pvMakeHop(best.s, best.na, best.nb, nodes);
      if (side === "end") {
        // Dezelfde instaphalte behoudt alle bestaande vertrektijden, ook van samengevoegde lijnen.
        var ss = best.s;
        var oldRide = pvMakeHop(ss, best.a, best.b, nodes).rideMin;
        replacement = Object.assign({}, h, {
          exit: replacement.exit,
          rideMin: Math.max(2, h.rideMin + replacement.rideMin - oldRide),
          dir: ss.dir
        });
        delete replacement.ride;
      }
      var trial = hops.slice();
      trial[index] = replacement;
      if (feasible(trial)) {
        hops = trial;
        changed = true;
      }
    }
    improve(hops.length - 1, "end");
    improve(0, "start");
    return changed ? hops : null;
  }

  function pvComputeScheduled(dateStr, forceTime) {
    var original = pvComputeOriginal(dateStr, forceTime);
    if (!ktelData || !data || isNisyrosPlace(fromId) || isNisyrosPlace(toId)) return original;
    if (fromId === toId || fromId === "kart-kardamena" || toId === "kart-kardamena") return original;
    if (original.reason === "same" || original.reason === "nisyros" || original.reason === "kart-kardamena") return original;
    var origin = pvEndpoint("start", original), dest = pvEndpoint("end", original);
    if (!pvValid(origin) || !pvValid(dest)) return original;
    if (Number(origin.lat) < 36.66 || Number(dest.lat) < 36.66) return original;

    var key = [fromId, toId, dateStr, Object.keys(pvExtra).length,
      origin.lat, origin.lng, dest.lat, dest.lng].join("|");
    if (!Object.prototype.hasOwnProperty.call(pvBetterCache, key)) {
      var base = forceTime ? pvComputeOriginal(dateStr, null) : original;
      var baseWalks = base.ok ? pvRouteWalks(base.hops, origin, dest) : [];
      var baseLong = base.ok && baseWalks.some(function (w, i) {
        return w > (i > 0 && i < base.hops.length ? 15 : 25);
      });
      var complete = base.ok && base.hops.some(function () { return true; });
      if (base.ok) {
        complete = false;
        for (var t = 0; t < base.hops[0].times.length; t++) {
          var bh = base.hops.map(function (h) { return Object.assign({}, h, { rideMin: h.ride ? h.ride.min : h.rideMin }); });
          var sim = pvSimulate(bh, origin, dest, -1, base.hops[0].times[t]);
          if (sim && sim.every(function (h) { return !!h.chosen; })) { complete = true; break; }
        }
      }

      var net = pvNetwork(dateStr);
      function nearest(p) {
        var d = Infinity;
        net.nodes.forEach(function (n) { d = Math.min(d, pvFastDistance(p, n.p)); });
        return d;
      }
      var excessive = false;
      if (base.ok) {
        var startWalk = pvFastDistance(origin, base.hops[0].board);
        var endWalk = pvFastDistance(base.hops[base.hops.length - 1].exit, dest);
        excessive = (startWalk > 1200 && startWalk > nearest(origin) + 800) ||
          (endWalk > 1200 && endWalk > nearest(dest) + 800);
        if (pvBetterWave(dest, endWalk) || pvBetterWave(origin, startWalk)) excessive = true;
        if (base.hops.length > 1) {
          // Een omweg is onnodig als het totale bustraject veel langer is dan nodig.
          var busDistance = 0;
          base.hops.forEach(function (h) { busDistance += pvFastDistance(h.board, h.exit); });
          if (busDistance > pvFastDistance(origin, dest) * 1.6 + 3000) excessive = true;
        }
      }
      var chosen = null;
      if (!base.ok || !complete || baseLong || excessive || fromGeo || toGeo) {
        var alt = pvFindAlternative(origin, dest, dateStr);
        if (alt) {
          if (!base.ok || !complete) chosen = alt;
          else {
            var oldCost = pvActualWalkCost(base.hops, origin, dest);
            var newCost = pvActualWalkCost(alt, origin, dest);
            if (newCost + 5 < oldCost) chosen = alt;
          }
        }
      }
      if (!chosen && base.ok && baseLong) {
        // Nooit een bestaande zeer lange wandeling tonen wanneer er een kortere busroute is.
        var retry = pvFindAlternative(origin, dest, dateStr);
        if (retry && pvActualWalkCost(retry, origin, dest) < pvActualWalkCost(base.hops, origin, dest)) chosen = retry;
      }
      if (chosen || (base.ok && complete)) {
        var optimized = pvOptimizeStops(chosen || base.hops, origin, dest, dateStr);
        if (optimized) chosen = optimized;
      }
      if (pvBetterCount > 600) { pvBetterCache = {}; pvBetterCount = 0; }
      pvBetterCache[key] = chosen;
      pvBetterCount++;
    }
    var selected = pvBetterCache[key];
    if (!selected) return original;
    var startTime = whenAim === "arrive" || !forceTime ? chosenClock().minutes : chosenClock().minutes;
    var hops = pvSimulate(selected, origin, dest, startTime, forceTime);
    if (!hops) return { ok: false, reason: "nobus", origin: origin, dest: dest };
    return { ok: true, meta: { A: {}, B: {}, ride: { legs: [] }, hops: hops, origin: origin, dest: dest },
      hops: hops, origin: origin, dest: dest };
  }

  var pvCheapCache = {};
  function pvCheaperEquivalent(hops, origin, dest, dateStr) {
    var net = pvNetwork(dateStr), nodes = net.nodes, changed = false;
    function same(a, b) { return pvValid(a) && pvValid(b) && pvFastDistance(a, b) < 40; }
    var result = hops.map(function (h, index) {
      if (h.kind !== "ktel" || !h.line) return Object.assign({}, h, { rideMin: h.ride ? h.ride.min : pvHopMinutes(h) });
      var best = Object.assign({}, h, { rideMin: h.ride ? h.ride.min : pvHopMinutes(h) });
      net.services.forEach(function (s) {
        if (s.kind !== "ktel" || Number(s.line.priceEUR) >= Number(best.line.priceEUR)) return;
        for (var a = 0; a < s.stops.length; a++) {
          if (!same(nodes[s.stops[a]].p, best.board)) continue;
          for (var b = a + 1; b < s.stops.length; b++) {
            if (!same(nodes[s.stops[b]].p, best.exit)) continue;
            var candidate = pvMakeHop(s, a, b, nodes);
            var allTimes = best.times.every(function (t) { return candidate.times.indexOf(t) >= 0; });
            if (allTimes && candidate.rideMin <= best.rideMin + 5) {
              // Behoud exact dezelfde punten zodat aansluitingen niet veranderen.
              candidate.board = best.board;
              candidate.exit = best.exit;
              best = candidate;
              changed = true;
            }
          }
        }
      });
      return best;
    });
    return changed ? result : null;
  }

  var pvShuttleRouteCache = {};
  function pvShuttleNear(p) {
    var cb = ktelData && ktelData.citybusKardamena;
    if (!cb || !pvValid(p)) return false;
    return cb.stops.some(function (st) {
      return st.id !== "kardamena-centrum" && pvWalk(p, st) <= 15;
    });
  }
  function pvEffectiveWalk(a, b) {
    var w = pvWalk(a, b), c = pvLocalBusConnection(a, b);
    return c ? c.first + c.last + 8 : w;
  }
  function pvShuttleRouteCost(hops, origin, dest) {
    if (!hops || !hops.length) return Infinity;
    var cost = 0;
    var pairs = [[origin, hops[0].board]];
    hops.forEach(function (h, i) {
      pairs.push([h.exit, hops[i + 1] ? hops[i + 1].board : dest]);
      cost += h.ride ? h.ride.min : pvHopMinutes(h);
      if (i) cost += 12;
    });
    pairs.forEach(function (pair) {
      var w = pvEffectiveWalk(pair[0], pair[1]);
      cost += w * 2.2 + (w > 30 ? 150 + (w - 30) * 12 : 0);
    });
    return cost + pvDetourPenalty(hops, origin, dest);
  }

  function pvComputeShuttle(dateStr, forceTime) {
    var result = pvComputeScheduled(dateStr, forceTime);
    if (!ktelData || !data || !ktelData.citybusKardamena) return result;
    if (fromId === toId || ["nisyros", "kart-kardamena"].indexOf(result.reason) >= 0) return result;
    if (isNisyrosPlace(fromId) || isNisyrosPlace(toId)) return result;
    var origin = pvEndpoint("start", result), dest = pvEndpoint("end", result);
    if (!pvValid(origin) || !pvValid(dest)) return result;
    var nearStart = pvShuttleNear(origin), nearEnd = pvShuttleNear(dest);
    if (!nearStart && !nearEnd) return result;
    if (nearStart && nearEnd) return result;
    var center = ktelData.citybusKardamena.stops.filter(function (st) { return st.id === "kardamena-centrum"; })[0];
    if (!center) return result;

    var key = [fromId, toId, dateStr, Object.keys(pvExtra).length, origin.lat, origin.lng, dest.lat, dest.lng].join("|");
    if (!Object.prototype.hasOwnProperty.call(pvShuttleRouteCache, key)) {
      var base = forceTime ? pvComputeScheduled(dateStr, null) : result;
      var currentCost = base.ok ? pvShuttleRouteCost(base.hops, origin, dest) : Infinity;
      var chosen = null;
      var centerPoint = Object.assign({}, center, { id: "kardamena" });
      var candidates = [];
      if (nearEnd && pvLocalBusConnection(centerPoint, dest)) candidates.push([origin, centerPoint]);
      if (nearStart && pvLocalBusConnection(origin, centerPoint)) candidates.push([centerPoint, dest]);
      candidates.forEach(function (pair) {
        if (pvFastDistance(pair[0], pair[1]) < 300) return;
        var alt = pvFindAlternative(pair[0], pair[1], dateStr);
        if (!alt) return;
        // Een iets geoptimaliseerde halte mag de aansluiting op de Citybus niet verliezen.
        var altCost = pvShuttleRouteCost(alt, origin, dest);
        if (altCost + 10 < currentCost) {
          chosen = alt;
          currentCost = altCost;
        }
      });
      if (Object.keys(pvShuttleRouteCache).length > 400) pvShuttleRouteCache = {};
      pvShuttleRouteCache[key] = chosen;
    }
    var selected = pvShuttleRouteCache[key];
    if (!selected) return result;
    var hops = pvSimulate(selected, origin, dest, chosenClock().minutes, forceTime);
    if (!hops) return { ok: false, reason: "nobus", origin: origin, dest: dest };
    return { ok: true, meta: { A: {}, B: {}, ride: { legs: [] }, hops: hops, origin: origin, dest: dest },
      hops: hops, origin: origin, dest: dest };
  }

  function pvCompute(dateStr, forceTime) {
    var result = pvComputeShuttle(dateStr, forceTime);
    if (!result.ok || !ktelData || !data || isNisyrosPlace(fromId) || isNisyrosPlace(toId)) return result;
    var origin = result.origin, dest = result.dest;
    if (!pvValid(origin) || !pvValid(dest)) return result;
    var key = [fromId, toId, dateStr, Object.keys(pvExtra).length, origin.lat, origin.lng, dest.lat, dest.lng].join("|");
    if (!Object.prototype.hasOwnProperty.call(pvCheapCache, key)) {
      var base = forceTime ? pvComputeShuttle(dateStr, null) : result;
      if (Object.keys(pvCheapCache).length > 1000) pvCheapCache = {};
      pvCheapCache[key] = base.ok ? pvCheaperEquivalent(base.hops, origin, dest, dateStr) : null;
    }
    var selected = pvCheapCache[key];
    if (!selected) return result;
    var hops = pvSimulate(selected, origin, dest, chosenClock().minutes, forceTime);
    if (!hops) return result;
    return Object.assign({}, result, { hops: hops });
  }

  function pvMeters(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return 0;
    return Math.round(hav(a, b) * 1.3 / 10) * 10;
  }
  function pvPoint(p) {
    if (!p) return null;
    return { id: p.id || "", name: pvPointName(p), lat: pvValid(p) ? Number(p.lat) : null, lng: pvValid(p) ? Number(p.lng) : null };
  }
  function pvJourney(c) {
    var hops = c.hops, origin = c.origin, dest = c.dest;
    var first = hops[0], last = hops[hops.length - 1];
    if (!first || !first.chosen || !last.chosen) return null;
    var steps = [];
    var walk1 = first.board ? pvWalk(origin, first.board) : 0;
    var startMin = toMin(first.chosen) - walk1;
    if (first.board) {
      steps.push(pvWalkStep(origin || first.board, first.board, walk1, startMin, toMin(first.chosen), "start"));
    }
    var transfers = 0;
    hops.forEach(function (hop, idx) {
      if (!hop.chosen) return;
      var arr = fmtMin(toMin(hop.chosen) + ((hop.ride && hop.ride.min) || 0));
      var label = hop.kind === "ktel" ? "KTEL" : ("Bus " + (hop.line ? displayLineNumber(hop.line) : ""));
      var dirName = hop.kind === "ktel" ? pvKtelDirName(hop) : pvDirEnd(hop);
      steps.push({ type: "bus", label: label, kind: hop.kind, dir: dirName, board: pvPoint(hop.board), exit: pvPoint(hop.exit), start: hop.chosen, end: arr, min: (hop.ride && hop.ride.min) || 0, rideLabel: hop.ride ? hop.ride.label : "", est: !!hop.est, price: hop.priceSum || "" });
      var nx = hops[idx + 1];
      if (nx && nx.chosen) {
        transfers++;
        var w = pvWalk(hop.exit, nx.board);
        if (w) steps.push(pvWalkStep(hop.exit, nx.board, w, toMin(arr), toMin(arr) + w, "transfer"));
        steps.push({ type: "transfer", at: pvPoint(nx.board), from: pvPoint(hop.exit), start: fmtMin(toMin(arr) + w), end: nx.chosen, min: Math.max(0, toMin(nx.chosen) - toMin(arr) - w) });
      }
    });
    var lastArr = fmtMin(toMin(last.chosen) + ((last.ride && last.ride.min) || 0));
    var walk2 = pvWalk(last.exit, dest);
    var endMin = toMin(lastArr);
    if (last.exit) {
      steps.push(pvWalkStep(last.exit, pvValid(dest) ? dest : last.exit, walk2, toMin(lastArr), toMin(lastArr) + walk2, "end"));
      endMin = toMin(lastArr) + walk2;
    }
    var prices = [];
    hops.forEach(function (h) { if (h.priceSum && prices.indexOf(h.priceSum) < 0) prices.push(h.priceSum); });
    return {
      firstTime: first.chosen,
      depart: fmtMin(startMin < 0 ? startMin + 1440 : startMin),
      boardTime: first.chosen,
      arrive: fmtMin(endMin % 1440),
      duration: endMin - startMin,
      transfers: transfers,
      price: prices.join(" + "),
      boardName: first.board ? pvPointName(first.board) : "",
      exitName: last.exit ? pvPointName(last.exit) : "",
      steps: steps
    };
  }
  /* ---------- Preview: volledige zoekdatabase ---------- */
  var pvExtra = {}, pvExtraAliases = {}, pvExtraPromise = null, pvIndex = null;
  var pvSources = { supermarkets: 0, mapHotels: 0, mapSights: 0, ktel: 0 };

  function pvClean(s) {
    return fold(s).replace(/[-–—_.,()\/&]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function pvAlias(id, values) {
    if (!pvExtraAliases[id]) pvExtraAliases[id] = [];
    (values || []).forEach(function (v) { if (v && typeof v === "string" && pvExtraAliases[id].indexOf(v) < 0) pvExtraAliases[id].push(v); });
  }
  function pvNearestKtel(lat, lng) {
    var best = null, ks = (ktelData && ktelData.stops) || {};
    Object.keys(ks).forEach(function (id) {
      var s = ks[id];
      if (!pvValid(s) || /^in-/.test(id)) return;
      var d = hav({ lat: lat, lng: lng }, { lat: Number(s.lat), lng: Number(s.lng) });
      if (!best || d < best.d) best = { id: id, d: d };
    });
    return best;
  }
  function pvAddExtra(p) {
    if (!p || !p.id || place(p.id)) return;
    pvExtra[p.id] = p;
    if (pvValid(p) && ktelData) {
      if (!ktelData.placeMap) ktelData.placeMap = {};
      if (!ktelData.placeMap[p.id]) {
        var n = pvNearestKtel(Number(p.lat), Number(p.lng));
        if (n && n.d <= 5000) ktelData.placeMap[p.id] = n.id;
      }
    }
  }
  function pvExtractStores(html) {
    var m = /var\s+stores\s*=\s*/.exec(html || "");
    if (!m) return [];
    var start = m.index + m[0].length, depth = 0, quote = false, esc = false;
    if (html.charAt(start) !== "[") return [];
    for (var i = start; i < html.length; i++) {
      var c = html.charAt(i);
      if (quote) {
        if (esc) esc = false;
        else if (c === "\\") esc = true;
        else if (c === '"') quote = false;
        continue;
      }
      if (c === '"') quote = true;
      else if (c === "[") depth++;
      else if (c === "]") {
        depth--;
        if (!depth) {
          try { return JSON.parse(html.slice(start, i + 1)); } catch (err) { return []; }
        }
      }
    }
    return [];
  }
  function pvLoadAllSearchData() {
    if (pvExtraPromise) return pvExtraPromise;
    var radar = fetch("supermarkt-radar.html?v=5").then(function (r) { if (!r.ok) throw new Error("radar"); return r.text(); }).then(pvExtractStores).catch(function () { return []; });
    return pvExtraPromise = Promise.all([loadHotels(), loadMapFeatures(), loadMapHotels(), radar]).then(function (res) {
      var features = res[1] || {}, mapHotels = res[2] || [], stores = res[3] || [];
      var ks = (ktelData && ktelData.stops) || {};

      Object.keys(KTEL_PLACE).forEach(function (kid) {
        var p = place(KTEL_PLACE[kid]), s = ks[kid];
        if (p && s) {
          if (!pvValid(p) && pvValid(s)) { p.lat = Number(s.lat); p.lng = Number(s.lng); }
          pvAlias(p.id, nameBag(s));
        }
      });
      Object.keys(ks).forEach(function (id) {
        var s = ks[id];
        if (!s || !pvValid(s) || !s.name) return;
        pvSources.ktel++;
        if (place(id)) { pvAlias(id, nameBag(s)); return; }
        if (KTEL_PLACE[id] && place(KTEL_PLACE[id])) { pvAlias(KTEL_PLACE[id], nameBag(s)); return; }
        var np = { id: id, lat: Number(s.lat), lng: Number(s.lng), name: s.name, aliases: (s.aliases || []).slice(), network: "ktel" };
        if (s.plusCode) np.aliases.push(String(s.plusCode));
        pvAddExtra(np);
        if (ktelData && ktelData.placeMap) ktelData.placeMap[id] = ktelData.placeMap[id] || id;
      });

      var sightMap = {
        therma: "therma", asklepieion: "asklepion", lidl: "lidl", plaka: "pauwenbos-plaka",
        kastri: "agios-stefanos-kastri", alikes: "zoutmeren", neratzia: "sight-neratzia",
        hippocrates: "sight-boom-hippocrates", "casa-romana": "sight-casa-romana", odeon: "sight-odeon",
        "kasteel-antimachia": "kasteel-antimachia", "molen-antimachia": "sight-molen-antimachia",
        "huis-antimachia": "sight-traditioneel-huis-antimachia", zia: "sight-zia", "paradise-beach": "paradise-beach"
      };
      (features.sights || []).forEach(function (s) {
        if (!s || !s.name) return;
        pvSources.mapSights++;
        var target = sightMap[s.id] && place(sightMap[s.id]);
        if (target) { pvAlias(target.id, nameBag(s)); return; }
        var id = s.id === "lido" ? "pv-lido" : "pv-map-" + s.id;
        var np = { id: id, type: "sight", name: s.id === "lido" ? "Lido Waterpark" : s.name, lat: Number(s.lat), lng: Number(s.lng), aliases: nameBag(s) };
        if (s.id === "lido") np.aliases = np.aliases.concat(["Lido", "Lido Waterpark", "Lido Water Park", "waterpark", "water park"]);
        pvAddExtra(np);
        if (s.id === "lido" && ktelData && ktelData.placeMap) ktelData.placeMap[id] = "kr-lido-tamtam";
      });

      function dist(p, lat, lng) {
        if (!pvValid(p)) return Infinity;
        return hav({ lat: Number(p.lat), lng: Number(p.lng) }, { lat: Number(lat), lng: Number(lng) });
      }
      (mapHotels || []).forEach(function (mh, i) {
        if (!mh || !mh[0] || mh[1] == null || mh[2] == null) return;
        pvSources.mapHotels++;
        var candidates = (data.hotels || []).concat(data.places || []);
        var hit = null;
        for (var k = 0; k < candidates.length; k++) {
          var c = candidates[k], d = dist(c, mh[1], mh[2]);
          if ((pvClean(pname(c)) === pvClean(mh[0]) && d < 1000) || (c.type === "hotel" && d < 40)) { hit = c; break; }
        }
        if (hit) pvAlias(hit.id, [mh[0]]);
        else pvAddExtra({ id: "pv-map-hotel-" + i, type: "hotel", name: mh[0], lat: Number(mh[1]), lng: Number(mh[2]), aliases: [] });
      });

      // Deze hotels staan in de hotelkaart, maar werden alleen als naburig hotel of bushalte getoond.
      [[285, "Captain Yiannis", "Captain Yiannis"], [137, "Michelangelo Resort & Spa", "Michelangelo Resort & Spa"],
       [333, "pelagos suites hotel", "Pelagos Suites Hotel"], [339, "Cosmopolitan Hotel", "Cosmopolitan Hotel"],
       [341, "Aqua Blu Boutique Hotel", "Aqua Blu Boutique Hotel"]].forEach(function (item) {
        var found = null;
        (mapHotels || []).forEach(function (mh) { if (mh && mh[0] === item[1]) found = mh; });
        if (!found) return;
        pvAddExtra({ id: "pv-hotel-" + item[0], type: "hotel", name: item[2], lat: Number(found[1]), lng: Number(found[2]), aliases: [] });
      });
      function marketKey(s) {
        return pvClean(s).replace(/bazaar/g, "bazar").replace(/zz/g, "z").replace(/vassilopoulos/g, "vasilopoulos");
      }
      (stores || []).forEach(function (s) {
        if (!s || !s.name || s.lat == null || s.lon == null) return;
        pvSources.supermarkets++;
        var chain = marketKey(s.chain || s.name);
        var first = chain.split(" ")[0];
        var best = null;
        (data.places || []).forEach(function (p) {
          if (p.type !== "shop") return;
          var words = marketKey(pname(p)).split(" ");
          if (words.indexOf(first) < 0) return;
          var d = dist(p, s.lat, s.lon);
          if (d <= 300 && (!best || d < best.d)) best = { p: p, d: d };
        });
        var town = s.town || "";
        var label = s.name + (town && marketKey(s.name).indexOf(marketKey(town)) < 0 ? " (" + town + ")" : "");
        var aliases = [s.name, s.chain, town, s.address, "supermarkt", "supermarkten", "supermarket", "boodschappen"].filter(Boolean);
        if (first === "ab") aliases = aliases.concat(["AB Vasilopoulos", "AB Vassilopoulos", "Vasilopoulos"]);
        var target;
        if (best) {
          target = best.p;
          pvAlias(target.id, nameBag(target));
          target.lat = Number(s.lat);
          target.lng = Number(s.lon);
          target.pvName = s.name === "Lidl" ? "Lidl (supermarkt)" : label;
        } else {
          target = { id: "pv-supermarket-" + s.id, type: "shop", name: label, lat: Number(s.lat), lng: Number(s.lon), aliases: [] };
          pvAddExtra(target);
        }
        target.pvMarket = true;
        target.pvAddress = s.address || town;
        pvAlias(target.id, aliases);
      });

      pvAlias("harbour", ["Kos-stad", "Kos stad", "Kos Town", "haven", "haven Kos"]);
      pvAlias("kos-centrum", ["Kos-stad", "Kos stad", "Kos Town"]);
      pvAlias("airport", ["Vliegveld", "luchthaven", "airport", "Kos airport"]);
      pvAlias("kr-lido-tamtam", ["Lido Waterpark"]);
      var cityHotel = place("hotel-way-440782129");
      if (cityHotel) {
        pvAlias(cityHotel.id, [pname(cityHotel), "Blue Lagoon City", "Blue Lagoon City Hotel", "Oscar Hotel"]);
        cityHotel.pvName = "Blue Lagoon City Hotel";
        // Officiële locatie van het hotel, Leof. El. Venizelou 73.
        cityHotel.lat = 36.893231;
        cityHotel.lng = 27.283775;
      }
      Object.keys(pvExtra).forEach(function (id) {
        var p = pvExtra[id];
        if (p.type === "hotel" && pvClean(pname(p)) === "blue lagoon ocean resort") {
          pvAlias(id, [pname(p), "Blue Lagoon Ocean"]);
          p.pvName = "Blue Lagoon Ocean";
        }
      });
      ["hotel-way-429475906", "hotel-way-435314783"].forEach(function (id) {
        if (place(id)) pvAlias(id, ["Blue Lagoon Resort Lambi", "Lambi"]);
      });
      pvAlias("hotel-node-1394666853", ["Blue Lagoon Village Kefalos", "Kefalos"]);

      pvClarifyNames();
      pvIndex = null;
      return true;
    });
  }

  var pvDisplayNames = {}, pvDisplayPoints = [];
  var PV_LOCALITIES = [
    ["kos-centrum", "Kos-stad"], ["lambi", "Lambi"], ["platani", "Platani"], ["ab-kos", "Marmaroto"], ["sklavenitis", "Marmaroto"],
    ["ds-39", "Pigadaki"], ["ds-41", "Fokalia"], ["asklepion", "Asklepion"],
    ["psalidi", "Psalidi"], ["agios-fokas", "Agios Fokas"], ["therma", "Therma"],
    ["zipari-out-1", "Zipari"], ["linopotis-in-1", "Linopotis"], ["dikeo-in", "Dikeo"],
    ["sight-tigaki", "Tigaki"], ["sight-zia", "Zia"], ["sight-marmari", "Marmari"],
    ["sight-mastichari", "Mastichari"], ["antimachia", "Antimachia"], ["pyli", "Pyli"],
    ["sight-kardamena", "Kardamena"], ["kefalos", "Kefalos"], ["kr-kampos", "Kampos"],
    ["kr-kamari-kust", "Kamari"], ["pauwenbos-plaka", "Plaka"], ["limnionas", "Limnionas"],
    ["nisyros-mandraki", "Mandraki"], ["nisyros-pali", "Pali"], ["nisyros-emporios", "Emporios"],
    ["nisyros-nikia", "Nikia"]
  ];
  var PV_GENERIC = /(?:^| )(?:tankstation|benzinestation|benzinepomp|petrol station|gas station|supermarkt|supermarket|minimarket|mini market|winkel|bakkerij|bushalte|bushokje|halte|busstation|eindpunt|strand|stranden|naaktstrand|beach|kerk|kapel|kathedraal|moskee|haven|jachthaven|marina|vliegveld|luchthaven|gemeentehuis|stadhuis|begraafplaats|kerkhof|gevangenis|sporthal|stadion|sportveld|speeltuin|park|school|basisschool|middelbare school|ziekenhuis|gezondheidscentrum|apotheek|bankfiliaal|postkantoor|politiebureau|rotonde|kruising|plein|markt|groentemarkt|markthal|camping|molen|windmolen|scheepswerf|manege|bejaardentehuis|zuivelfabriek|museum|traditioneel huis|witte trappen|palmenlaan|oude stad|hotel|pension|studio|studios|appartementen|apartments|rivier|brug|zwembad|waterpark|uitzichtpunt|parkeerplaats|parking|kiosk|cafe|restaurant|taverne)$/;
  var PV_GENERIC_MODIFIERS = /^(?:de|het|oude|nieuw|nieuwe|joodse|katholieke|orthodoxe|archeologisch|archeologische|gemeentelijk|gemeentelijke|eerste|tweede|naamloze|onbekende|\d+e?|\d+ste|\d+de)$/;

  function pvIsGenericName(name) {
    var base = String(name || "").replace(/\s*\((?:richting|onofficiële halte)[^)]*\)\s*$/i, "");
    var n = pvClean(base);
    if (!n) return true;
    if (/^tankstation\b|^benzinestation\b/.test(n)) {
      // Brand-only petrol station names still need a locality.
      return true;
    }
    if (/^(?:bushalte|bushokje|halte|scheepswerf)\s*(?:nr\s*)?\d+$/.test(n)) return true;
    if (/^supermarkt\s+\S+/.test(n)) return true;
    var m = PV_GENERIC.exec(n);
    if (!m) return false;
    var prefix = n.slice(0, m.index).trim();
    if (!prefix) return true;
    return prefix.split(/\s+/).every(function (w) { return PV_GENERIC_MODIFIERS.test(w); });
  }

  function pvLocality(p) {
    if (!p) return "";
    if (pvValid(p)) {
      var nisyros = p.area === "nisyros" || /^nisyros/.test(p.id || "") || Number(p.lat) < 36.66;
      var center = place("kos-centrum") || place("harbour");
      if (!nisyros && pvValid(center) && pvDistance(p, center) <= 1250) return "Kos-stad";
      var best = null;
      PV_LOCALITIES.forEach(function (l) {
        if ((/^nisyros/.test(l[0])) !== nisyros) return;
        var ref = place(l[0]);
        if (!pvValid(ref)) return;
        var d = pvDistance(p, ref);
        if (!best || d < best.d) best = { name: l[1], d: d };
      });
      if (best) return best.name;
    }
    var lines = (ktelData && ktelData.lines) || [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line.stops && line.stops.indexOf(p.id) >= 0) {
        var end = place(KTEL_PLACE[line.to] || line.to);
        if (end && end.id !== p.id) return pname(end);
      }
    }
    var city = (data && data.lines) || [];
    for (var c = 0; c < city.length; c++) {
      var dirs = city[c].directions || [];
      for (var d2 = 0; d2 < dirs.length; d2++) {
        var stops = dirs[d2].stops || [];
        var at = stops.indexOf(p.id);
        if (at < 0) continue;
        for (var off = 1; off < stops.length; off++) {
          var neighbors = [stops[at - off], stops[at + off]];
          for (var k = 0; k < neighbors.length; k++) {
            var nb = neighbors[k] && place(neighbors[k]);
            if (nb && nb.id !== p.id && !pvIsGenericName(pname(nb))) {
              if (pvValid(nb)) {
                var nearCopy = Object.assign({}, nb);
                // Avoid recursion into another coordinate-less place.
                var locality = "";
                for (var li = 0; li < PV_LOCALITIES.length; li++) {
                  var lr = place(PV_LOCALITIES[li][0]);
                  if (pvValid(lr) && pvDistance(nearCopy, lr) <= 1500) { locality = PV_LOCALITIES[li][1]; break; }
                }
                return locality || pname(nb);
              }
            }
          }
        }
      }
    }
    return "";
  }

  function pvClarifyNames() {
    pvDisplayNames = {}; pvDisplayPoints = [];
    var all = (data.places || []).concat(Object.keys(pvExtra).map(function (id) { return pvExtra[id]; }), data.hotels || []);
    var seen = {}, renamed = [];
    all.forEach(function (p) {
      if (!p || !p.id || seen[p.id]) return;
      seen[p.id] = 1;
      if (p.id === "harbour" || p.id === "town") return;
      var original = p.pvName || pname(p);
      if (!pvIsGenericName(original)) return;
      var locality = pvLocality(p);
      if (!locality) return;
      var m = original.match(/^(.*?)\s*\((richting[^)]*|onofficiële halte[^)]*)\)\s*$/i);
      var cleanOriginal = " " + pvClean(m ? m[1] : original) + " ";
      if (cleanOriginal.indexOf(" " + pvClean(locality) + " ") >= 0) return;
      var name = m ? m[1] + " (" + locality + ", " + m[2] + ")" : original + " (" + locality + ")";
      renamed.push({ p: p, original: original, name: name, locality: locality, m: m });
    });

    var counts = {};
    renamed.forEach(function (r) { var k = pvClean(r.name); counts[k] = (counts[k] || 0) + 1; });
    renamed.forEach(function (r) {
      var name = r.name;
      if (counts[pvClean(r.name)] > 1 && pvValid(r.p)) {
        var near = null;
        all.forEach(function (o) {
          if (!o || o.id === r.p.id || !pvValid(o) || o.type === "hotel" || pvIsGenericName(pname(o))) return;
          var on = pname(o);
          if (pvClean(on) === pvClean(r.locality)) return;
          var d = pvDistance(r.p, o);
          if (d <= 1200 && (!near || d < near.d)) near = { d: d, name: on };
        });
        var extra = near ? "bij " + near.name : (r.p.officialStopNo ? "halte " + r.p.officialStopNo : "");
        if (extra) name = r.m ? r.m[1] + " (" + r.locality + ", " + extra + ", " + r.m[2] + ")" : r.original + " (" + r.locality + ", " + extra + ")";
      }
      r.p.pvName = name;
      pvDisplayNames[r.p.id] = name;
      pvAlias(r.p.id, [r.original, r.locality]);
      pvDisplayPoints.push({ original: pvClean(r.original), p: r.p, name: name });
    });
  }
  function pvPointName(p) {
    if (!p) return "";
    if (typeof pvDisplayNames !== "undefined") {
      if (p.pvName) return p.pvName;
      if (p.id && Object.prototype.hasOwnProperty.call(pvDisplayNames, p.id)) return pvDisplayNames[p.id];
      if (pvDisplayPoints.length && pvValid(p)) {
        var n = pvClean(pname(p));
        for (var i = 0; i < pvDisplayPoints.length; i++) {
          var x = pvDisplayPoints[i];
          if (x.original === n && pvDistance(x.p, p) <= 60) return x.name;
        }
      }
    }
    return pname(p);
  }

  // Herkenbare plaatsen en wijken voor de zoeklijst, afgeleid van de coördinaten.
  var PV_SEARCH_AREAS = [
    ["Kos-stad centrum", 36.89586, 27.28611], ["Kos-stad centrum", 36.89360, 27.28860],
    ["Kos-stad", 36.89300, 27.27800], ["Kos-stad", 36.89350, 27.29600], ["Kos-stad", 36.89000, 27.30150],
    ["Kos-stad", 36.89950, 27.28100], ["Kos-stad", 36.88700, 27.28600], ["Kos-stad", 36.88800, 27.29400],
    ["Kos-stad", 36.88850, 27.30600], ["Kos-stad", 36.89980, 27.28800],
    ["Lambi", 36.90923, 27.27975], ["Lambi", 36.91526, 27.27720], ["Lambi", 36.91185, 27.27231],
    ["Lambi", 36.90800, 27.27000], ["Lambi", 36.90600, 27.26600], ["Lambi", 36.90360, 27.26660],
    ["Lambi", 36.90350, 27.28250], ["Lambi", 36.90550, 27.28500], ["Lambi", 36.90300, 27.25970],
    ["Lambi", 36.91000, 27.28300],
    ["Platani", 36.88255, 27.26984], ["Kos-stad", 36.87929, 27.28382],
    ["Marmaroto", 36.88531, 27.24967], ["Marmaroto", 36.88854, 27.26558],
    ["Asklepion", 36.87567, 27.25716], ["Pigadaki", 36.88626, 27.25745],
    ["Psalidi", 36.88119, 27.34041], ["Psalidi", 36.88513, 27.31588], ["Psalidi", 36.88600, 27.31000],
    ["Psalidi", 36.88300, 27.32900], ["Psalidi", 36.87700, 27.34600], ["Psalidi", 36.87258, 27.34900],
    ["Psalidi", 36.88100, 27.34200],
    ["Agios Fokas", 36.85949, 27.35246], ["Agios Fokas", 36.85632, 27.34366], ["Agios Fokas", 36.86500, 27.35100],
    ["Therma", 36.84608, 27.32280], ["Therma", 36.84470, 27.31716],
    ["Zipari", 36.87669, 27.20695], ["Zipari", 36.88700, 27.21500], ["Zipari", 36.88050, 27.22500],
    ["Linopotis", 36.87429, 27.19042], ["Linopotis", 36.86921, 27.17352],
    ["Tigaki", 36.88944, 27.18331], ["Tigaki", 36.88980, 27.20400], ["Tigaki", 36.88300, 27.18500],
    ["Tigaki", 36.88700, 27.16800], ["Tigaki", 36.89100, 27.23500],
    ["Marmari", 36.87940, 27.14349], ["Marmari", 36.87406, 27.13694], ["Marmari", 36.87843, 27.15800],
    ["Marmari", 36.86488, 27.12743], ["Marmari", 36.87260, 27.13994],
    ["Mastichari", 36.85044, 27.07644], ["Mastichari", 36.85567, 27.11243], ["Mastichari", 36.84750, 27.07000],
    ["Zia", 36.84611, 27.20411], ["Pyli", 36.84586, 27.15998],
    ["Pyli", 36.83838, 27.18513], ["Pyli", 36.86481, 27.15983],
    ["Marmaroto", 36.88142, 27.22796], ["Platani", 36.87535, 27.27750],
    ["Platani", 36.87701, 27.28837], ["Platani", 36.85339, 27.22893],
    ["Kardamena", 36.78366, 27.14302], ["Kardamena", 36.77464, 27.13403],
    ["Kardamena", 36.76100, 27.11250], ["Kardamena", 36.75982, 27.10802],
    ["Kardamena", 36.81300, 27.18100], ["Kardamena", 36.78700, 27.15000],
    ["Antimachia", 36.80794, 27.09567], ["Antimachia", 36.80287, 27.12804],
    ["Luchthaven", 36.80124, 27.09130],
    ["Plaka", 36.78766, 27.06699], ["Kefalos", 36.74384, 26.96058],
    ["Kefalos", 36.74700, 26.95600], ["Kefalos", 36.73576, 26.97136],
    ["Kefalos", 36.75258, 26.98879], ["Kefalos", 36.75968, 27.00762],
    ["Kefalos", 36.76871, 27.02073], ["Kefalos", 36.76726, 27.03202],
    ["Kefalos", 36.77066, 27.05449], ["Kefalos", 36.77375, 26.96280],
    ["Mandraki (Nisyros)", 36.61112, 27.13387], ["Pali (Nisyros)", 36.61804, 27.17140],
    ["Emporios (Nisyros)", 36.60406, 27.17685], ["Nikia (Nisyros)", 36.57418, 27.17756]
  ];
  function pvSearchArea(p) {
    if (!p) return "";
    if (p.id === "airport") return "Luchthaven";
    if (p.id === "hotel-way-440782129") return "Kos-stad centrum";
    if (p.id === "hotel-way-429475906" || p.id === "hotel-way-435314783" || p.id === "bluelagoon-city") return "Lambi";
    if (p.id === "bluelagoon-ocean") return "Psalidi";
    if (p.id === "hotel-node-1394666853") return "Kefalos";
    var point = p;
    if (!pvValid(point) && p.nearestStop) point = place(p.nearestStop);
    if (!pvValid(point)) return pvLocality(p) || "";
    var nisyros = Number(point.lat) < 36.66;
    var center1 = pvDistance(point, { lat: 36.89586, lng: 27.28611 });
    var center2 = pvDistance(point, { lat: 36.89360, lng: 27.28860 });
    if (!nisyros && Math.min(center1, center2) <= 750) return "Kos-stad centrum";
    if (!nisyros && pvDistance(point, { lat: 36.80124, lng: 27.09130 }) <= 650) return "Luchthaven";
    var best = null;
    PV_SEARCH_AREAS.forEach(function (a) {
      if ((a[1] < 36.66) !== nisyros || a[0] === "Kos-stad centrum" || a[0] === "Luchthaven") return;
      var dy = (Number(point.lat) - a[1]) * 111195;
      var dx = (Number(point.lng) - a[2]) * 111195 * Math.cos(Number(point.lat) * Math.PI / 180);
      var d = Math.sqrt(dx * dx + dy * dy);
      if (!best || d < best.d) best = { d: d, name: a[0] };
    });
    return best ? best.name : "";
  }

  function pvBuildIndex() {
    var sig = (data.places || []).length + ":" + (data.hotels || []).length + ":" + Object.keys(pvExtra).length;
    if (pvIndex && pvIndex.sig === sig) return pvIndex;
    var list = [], seen = {}, hotelIds = {};
    (data.hotels || []).forEach(function (p) { hotelIds[p.id] = 1; });
    function add(p) {
      if (!p || !p.id || seen[p.id]) return;
      seen[p.id] = 1;
      var n = p.pvName || nameOf(p.id) || pname(p);
      var kind = (hotelIds[p.id] || p.type === "hotel") ? "Hotel" :
        p.pvMarket ? "Supermarkt" :
        p.type === "beach" ? "Strand" :
        p.type === "sight" ? "Bezienswaardigheid" :
        p.type === "shop" ? "Winkel" :
        p.type === "place" ? "Plek" : "Bushalte";
      var category = kind === "Hotel" ? ["hotel", "hotels", "accommodatie"] :
        kind === "Strand" ? ["strand", "stranden", "beach"] :
        kind === "Bezienswaardigheid" ? ["bezienswaardigheid", "bezienswaardigheden"] :
        kind === "Bushalte" ? ["bushalte"] : [];
      var raw = [n].concat(nameBag(p), pvExtraAliases[p.id] || []);
      if (p.plus) raw.push(String(p.plus));
      var bag = [];
      raw.forEach(function (v) {
        if (typeof v !== "string") return;
        var a = fold(v), b = pvClean(v), c = fold(v, "b");
        if (bag.indexOf(a) < 0) bag.push(a);
        if (bag.indexOf(b) < 0) bag.push(b);
        if (bag.indexOf(c) < 0) bag.push(c);
      });
      list.push({ p: p, id: p.id, name: n, kind: kind, bag: bag, category: category, clean: pvClean(n) });
    }
    quickPicks().forEach(function (item) { add(place(item.id)); });
    ["lidl", "kos-centrum", "pv-lido", "therma"].forEach(function (id) { add(place(id)); });
    (data.places || []).forEach(add);
    Object.keys(pvExtra).forEach(function (id) { add(pvExtra[id]); });
    (data.hotels || []).forEach(add);

    list.forEach(function (x) {
      var area = pvSearchArea(x.p);
      var detail = area;
      if (x.p.pvAddress) {
        var street = String(x.p.pvAddress).split(",")[0].trim();
        if (street && pvClean(street) !== pvClean(area) && !/^km \d+$/i.test(street)) {
          detail = area ? area + " · " + street : street;
        }
      }
      x.detail = detail;
      if (area) {
        x.locationBag = pvClean(area);
      }
    });

    pvIndex = { sig: sig, list: list };
    return pvIndex;
  }
  function pvOut(x) { return { id: x.id, name: x.name, kind: x.kind, detail: x.detail || "" }; }
  var PV_QUICK = [
    ["kos-centrum", "Kos-stad"], ["airport", "Vliegveld"],
    ["lidl", "Lidl"], ["sight-tigaki", "Tigaki"],
    ["sight-kardamena", "Kardamena"], ["sight-zia", "Zia"],
    ["therma", "Therma"], ["pv-lido", "Lido Waterpark"],
    ["sight-marmari", "Marmari"], ["sight-mastichari", "Mastichari"],
    ["kefalos", "Kefalos"], ["harbour", "Haven Kos-stad"]
  ];

  function pvArrivalMinute(c) {
    var cursor = null;
    for (var i = 0; i < c.hops.length; i++) {
      var hop = c.hops[i];
      if (!hop.chosen) return null;
      var start = toMin(hop.chosen);
      if (cursor !== null && start < cursor % 1440) start += (Math.floor(cursor / 1440) + 1) * 1440;
      else if (cursor !== null) start += Math.floor(cursor / 1440) * 1440;
      cursor = start + ((hop.ride && hop.ride.min) || 0);
    }
    var last = c.hops[c.hops.length - 1];
    if (last && last.exit) cursor += pvWalk(last.exit, c.dest);
    return cursor;
  }

  function pvLocalBusConnection(a, b) {
    var cb = ktelData && ktelData.citybusKardamena;
    if (!cb || !cb.stops || !pvValid(a) || !pvValid(b)) return null;
    var walking = pvWalk(a, b);
    if (walking <= 20) return null;
    var best = null;
    cb.stops.forEach(function (x) {
      cb.stops.forEach(function (y) {
        if (x.id === y.id || !pvValid(x) || !pvValid(y)) return;
        var first = pvWalk(a, x), last = pvWalk(y, b);
        if (first > 15 || last > 15) return;
        if (first + last + 10 >= walking) return;
        var cost = first + last;
        if (!best || cost < best.cost) {
          function stop(z) { return { id: "cb-" + z.id, name: pnameKtel(z), lat: Number(z.lat), lng: Number(z.lng), pvName: pnameKtel(z) }; }
          best = { cost: cost, board: stop(x), exit: stop(y), first: first, last: last };
        }
      });
    });
    return best;
  }

  function pvAddLocalBus(j, o, d) {
    if (!j || j.localBusApplied) return j;
    var long = j.steps.some(function (st) { return st.type === "walk" && st.min > 20; });
    if (!long) return j;
    var cb = ktelData && ktelData.citybusKardamena;
    if (!cb) return j;
    var steps = [], changed = false, deltaEnd = 0, deltaStart = 0;
    function along() {
      return cb.waypoints || [];
    }
    function shuttleMin(a, b) {
      var pts = along();
      function index(p) {
        var best = 0, bd = Infinity;
        pts.forEach(function (w, i) {
          var dd = pvFastDistance(w, p);
          if (dd < bd) { bd = dd; best = i; }
        });
        return best;
      }
      var meters = 0;
      if (pts.length > 1) {
        var x = index(a), y = index(b);
        for (var i = Math.min(x, y); i < Math.max(x, y); i++) meters += pvFastDistance(pts[i], pts[i + 1]);
      }
      if (!meters) meters = pvFastDistance(a, b) * 1.3;
      return Math.max(3, Math.ceil(meters / 1000 / 25 * 60));
    }
    for (var i = 0; i < j.steps.length; i++) {
      var st = j.steps[i];
      if (st.type !== "walk" || st.min <= 20) { steps.push(st); continue; }
      var a = st.role === "start" ? o : st.from;
      var b = st.role === "end" ? d : st.to;
      var c = pvLocalBusConnection(a, b);
      if (!c) { steps.push(st); continue; }
      var ride = shuttleMin(c.board, c.exit);
      var total = c.first + ride + c.last;
      var start = st.role === "start" ? toMin(st.end) - total : toMin(st.start);
      var board = pvPoint(c.board), exit = pvPoint(c.exit);
      var w1 = pvWalkStep(a, c.board, c.first, start, start + c.first, st.role === "start" ? "start" : "transfer");
      var bus = { type: "bus", kind: "local", label: "Citybus Kardamena", dir: "", board: board, exit: exit,
        start: fmtMin(start + c.first), end: fmtMin(start + c.first + ride), min: ride, rideLabel: "± " + ride,
        est: true, local: true, price: "" };
      var w2 = pvWalkStep(c.exit, b, c.last, start + c.first + ride, start + total, st.role === "end" ? "end" : "transfer");
      w1.localEstimate = st.role !== "end";
      w2.localEstimate = true;
      if (!c.first) {
        if (st.role === "start") { steps.push(w1); }
      } else steps.push(w1);
      steps.push(bus);
      if (c.last || st.role === "end") steps.push(w2);
      if (st.role === "transfer" && j.steps[i + 1] && j.steps[i + 1].type === "transfer") {
        var tr = Object.assign({}, j.steps[i + 1]);
        tr.start = fmtMin(start + total);
        tr.min = Math.max(0, toMin(tr.end) - (start + total));
        tr.localEstimate = true;
        steps.push(tr);
        i++;
      }
      if (st.role === "start") { deltaStart = st.min - total; j.depart = fmtMin(start); }
      if (st.role === "end") { deltaEnd = st.min - total; j.arrive = fmtMin(start + total); }
      j.transfers++;
      changed = true;
    }
    if (changed) {
      j.steps = steps;
      j.duration = j.duration - deltaStart - deltaEnd;
      j.localBusApplied = true;
      if (j.arrivalMinute != null) j.arrivalMinute -= deltaEnd;
    }
    return j;
  }

  function pvFinishPlan(out, base, opts) {
    var o = base.origin, d = base.dest;
    if (!pvValid(o) || !pvValid(d) || opts.fromId === opts.toId) return out;
    if (["nisyros", "kart-kardamena"].indexOf(base.reason) >= 0 || isNisyrosPlace(opts.fromId) || isNisyrosPlace(opts.toId)) return out;
    if (Number(o.lat) < 36.66 || Number(d.lat) < 36.66) return out;
    var direct = pvWalk(o, d);
    var j = out.best || (out.options && out.options[0]) || null;
    var walking = false;
    if (direct <= 40) {
      if (!out.ok) {
        walking = ["same", "nobus", "noneDay"].indexOf(base.reason) >= 0 || !base.reason;
      } else if (j) {
        var busWalk = 0, busDistance = 0;
        j.steps.forEach(function (st) {
          if (st.type === "walk") busWalk += st.min || 0;
          if (st.type === "bus") busDistance += pvFastDistance(st.board, st.exit);
        });
        var distance = pvFastDistance(o, d);
        var detour = busDistance > distance * 1.8 + 2500;
        walking = detour || busWalk >= direct - 2;
      }
    }
    var local = pvLocalBusConnection(o, d);
    if (local) {
      var localWalk = local.first + local.last;
      var existingWalk = j && out.ok ? j.steps.reduce(function (sum, st) { return sum + (st.type === "walk" ? st.min || 0 : 0); }, 0) : Infinity;
      var existingBuses = j && out.ok ? j.steps.filter(function (st) { return st.type === "bus"; }).length : 0;
      if (!out.ok || walking || localWalk + 5 < existingWalk || existingBuses > 1) {
        var requested = toMin(opts.time || "00:00");
        function localJourney(startAt) {
          var lj = { firstTime: fmtMin(startAt), depart: fmtMin(startAt), boardTime: fmtMin(startAt),
            arrive: fmtMin(startAt + direct), duration: direct, transfers: 0, price: "",
            boardName: local.board.name, exitName: local.exit.name,
            steps: [pvWalkStep(o, d, direct, startAt, startAt + direct, "end")] };
          pvAddLocalBus(lj, o, d);
          lj.transfers = 0;
          return lj;
        }
        var lj = localJourney(requested);
        if (opts.mode === "arrive") {
          lj = localJourney(requested - lj.duration);
          lj.arrivalMinute = requested;
          out.mode = "arrive";
          out.arrivalTarget = opts.time;
          out.nextArrival = null;
        }
        out.ok = true;
        out.reason = "";
        out.options = [lj];
        out.best = lj;
        out.unavailable = [];
        out.noMore = false;
        out.boardName = local.board.name;
        out.localBus = [];
        out.longWalk = false;
        out.localOnly = true;
        return out;
      }
    }
    if (out.ok && j && direct > 40) {
      var totalWalk = j.steps.reduce(function (sum, st) { return sum + (st.type === "walk" ? st.min || 0 : 0); }, 0);
      // Toon geen busreis die de bezoeker nauwelijks dichter bij de bestemming brengt.
      if (totalWalk >= direct - 2) {
        out.ok = false;
        out.reason = "noneUseful";
        out.options = [];
        out.best = null;
        out.nextArrival = null;
        out.localBus = [];
        return out;
      }
    }
    if (walking) {
      var duration = direct;
      var target = toMin(opts.time || "00:00");
      var start = opts.mode === "arrive" ? target - duration : target;
      var step = pvWalkStep(o, d, duration, start, start + duration, "direct");
      out.mode = opts.mode === "arrive" ? "arrive" : "depart";
      out.arrivalTarget = opts.mode === "arrive" ? opts.time : undefined;
      out.walkingOnly = { start: fmtMin(start), end: fmtMin(start + duration), min: duration, meters: step.meters,
        from: pvPoint(o), to: pvPoint(d) };
      // Een lokaal shuttlebusje kan zelfs voor een langere looproute een kortere optie zijn.
      out.localBus = local ? [{ role: "direct", board: pvPoint(local.board), exit: pvPoint(local.exit), first: local.first, last: local.last }] : [];
      out.ok = false;
      out.reason = "walk";
      out.options = [];
      out.best = null;
      out.nextArrival = null;
      return out;
    }

    out.localBus = [];
    if (j) {
      j.steps.forEach(function (st) {
        if (st.type !== "walk" || (st.min || 0) <= 20) return;
        var a = st.role === "start" ? o : st.from;
        var b = st.role === "end" ? d : st.to;
        var conn = pvLocalBusConnection(a, b);
        if (conn) out.localBus.push({ role: st.role, board: pvPoint(conn.board), exit: pvPoint(conn.exit), first: conn.first, last: conn.last });
      });
    } else if (!out.ok && local) {
      out.localBus.push({ role: "direct", board: pvPoint(local.board), exit: pvPoint(local.exit), first: local.first, last: local.last });
    }

    // Laat de gebruiker zien wanneer er geen kortere busverbinding met bekende vertrektijden is.
    out.longWalk = false;
    if (j && !out.localBus.length) {
      j.steps.forEach(function (st) { if (st.type === "walk" && st.min > 30) out.longWalk = true; });
    }
    return out;
  }

  window.HKPreviewBus = {
    ready: function () {
      return new Promise(function (resolve) {
        (function wait() {
          if (data && ktelData) { pvLoadAllSearchData().then(function () { resolve(true); }).catch(function () { resolve(true); }); return; }
          setTimeout(wait, 60);
        })();
      });
    },
    today: function () { return athens(); },
    name: function (id) { return nameOf(id); },
    place: function (id) { return pvPoint(place(id)); },
    has: function (id) { return !!place(id); },
    search: function (q) {
      q = String(q || "").trim();
      var found = [];
      if (!q) {
        ["harbour", "lambi", "sight-tigaki", "tigaki", "mastichari", "sight-kardamena", "kardamena", "kart-marmari", "airport", "kos-centrum", "psalidi"].forEach(function (id) { var p = place(id); if (p) found.push(p); });
      } else {
        (data.places || []).forEach(function (p) { if (matches(p, q)) found.push(p); });
        (data.hotels || []).forEach(function (p) { if (matches(p, q)) found.push(p); });
      }
      var seen = {};
      return found.filter(function (p) { var n = pname(p); if (seen[n]) return false; seen[n] = 1; return true; }).slice(0, 8).map(function (p) { return { id: p.id, name: nameOf(p.id) || pname(p), type: p.type || "" }; });
    },
    browse: function (q) {
      q = String(q || "").trim();
      var list = pvBuildIndex().list;
      if (!q) {
        var tiles = [];
        PV_QUICK.forEach(function (t) {
          var id = t[0];
          if (!place(id) && id === "pv-lido") id = "kr-lido-tamtam";
          if (place(id)) tiles.push({ id: id, name: t[1], tile: true });
        });
        var used = {};
        tiles.forEach(function (t) { used[t.id] = 1; });
        var rest = list.filter(function (x) {
          return !used[x.id] && x.p.area !== "nisyros" && !/^nisyros/.test(x.id) &&
            (x.p.pvMarket || x.p.type === "place" || x.p.type === "beach" || x.p.type === "sight" ||
             ["lambi", "psalidi", "antimachia", "pyli", "agios-fokas", "asklepion", "out-64", "kefalos"].indexOf(x.id) >= 0);
        });
        return tiles.concat(rest.map(pvOut));
      }
      var fq = pvClean(q), rawQ = fold(q);
      var tokens = fq.split(/\s+/).filter(Boolean);
      if (!tokens.length) tokens = [rawQ];
      var result = [];
      list.forEach(function (x, i) {
        var ok = tokens.every(function (t) {
          return x.bag.some(function (s) { return s.indexOf(t) >= 0; });
        });
        if (!ok) {
          ok = x.category.some(function (c) { return c === fq; });
        }
        if (!ok) {
          // Accept joined and separated spellings, such as waterpark / water park.
          var joined = fq.replace(/\s+/g, "");
          if (joined.length >= 5) ok = x.bag.some(function (s) { return s.replace(/\s+/g, "").indexOf(joined) >= 0; });
        }
        if (!ok && x.locationBag && tokens.length > 1) {
          ok = tokens.every(function (t) {
            return x.locationBag.indexOf(t) >= 0 ||
              x.bag.some(function (s) { return s.indexOf(t) >= 0; });
          });
        }
        if (!ok && x.locationBag === fq) ok = true;
        if (!ok) return;
        var n = x.clean;
        var rank = n === fq ? 0 : n.indexOf(fq) === 0 ? 1 :
          n.split(" ").some(function (w) { return w.indexOf(fq) === 0; }) ? 2 :
          n.indexOf(fq) >= 0 ? 3 : 4;
        if (x.p.pvMarket && rank > 1 && n.split(" ")[0] === fq) rank = 1;
        if (x.p.pvMarket && ["supermarkt", "supermarkten", "supermarket", "boodschappen"].indexOf(fq) >= 0) rank = 0;
        result.push({ x: x, rank: rank, i: i });
      });
      result.sort(function (a, b) {
        var ka = a.x.p.pvMarket ? 0 : 1, kb = b.x.p.pvMarket ? 0 : 1;
        return a.rank - b.rank || ka - kb || a.i - b.i;
      });
      return result.map(function (r) { return pvOut(r.x); });
    },
    stats: function () {
      var list = pvBuildIndex().list, kinds = {};
      list.forEach(function (x) { kinds[x.kind] = (kinds[x.kind] || 0) + 1; });
      return { total: list.length, kinds: kinds, sources: Object.assign({}, pvSources), places: (data.places || []).length, hotels: (data.hotels || []).length };
    },
    locate: function (step, cb) {
      if (!navigator.geolocation) { cb(null, "Locatie is niet beschikbaar op dit toestel."); return; }
      navigator.geolocation.getCurrentPosition(function (pos) {
        loadHotels().then(function () {
          var lat = pos.coords.latitude, lng = pos.coords.longitude;
          var stop = nearestStop(lat, lng);
          var near = nearestPlace(lat, lng, 2000);
          var id = null;
          if (!stop || stop.meters > 1500) { if (near) id = near.id; }
          else if (near && hav({ lat: lat, lng: lng }, near) <= 400 && !anchor(near.id).far) id = near.id;
          else id = stop.stop.id;
          if (!id) { cb(null, "Je locatie ligt niet in de buurt van een bekende bushalte."); return; }
          cb({ id: id, name: nameOf(id), lat: lat, lng: lng });
        });
      }, function () { cb(null, "Locatie kon niet worden bepaald."); }, { enableHighAccuracy: true, timeout: 10000 });
    },
    openMap: function (step) { openMap(step === 2 ? 2 : 1); },
    plan: function (opts) {
      fromId = opts.fromId; toId = opts.toId;
      fromGeo = !!opts.fromGeo; fromLat = opts.fromLat == null ? null : opts.fromLat; fromLng = opts.fromLng == null ? null : opts.fromLng;
      toGeo = !!opts.toGeo; toLat = opts.toLat == null ? null : opts.toLat; toLng = opts.toLng == null ? null : opts.toLng; skipLeg = ""; forced = null; whenAim = "depart";
      whenDate = opts.date; whenTime = opts.time;
      var dateStr = opts.date;
      var base = pvCompute(dateStr, null);
      var out = { ok: base.ok, reason: base.reason || "", fromName: fieldName(1), toName: fieldName(2), options: [], best: null, origin: pvPoint(base.origin), dest: pvPoint(base.dest) };
      if (!base.ok) return pvFinishPlan(out, base, opts);
      var times = sortedTimes(base.hops[0].times);
      var best = pvAddLocalBus(pvJourney(base), base.origin, base.dest);
      out.unavailable = [];
      var seenTimes = {};
      times.forEach(function (t) {
        if (seenTimes[t]) return;
        seenTimes[t] = 1;
        var c = pvCompute(dateStr, t);
        if (!c.ok) return;
        var j = pvJourney(c);
        if (j && opts.mode === "arrive") j.arrivalMinute = pvArrivalMinute(c);
        j = pvAddLocalBus(j, base.origin, base.dest);
        if (j && j.firstTime === t) out.options.push(j);
        else out.unavailable.push(t);
      });
      out.boardName = base.hops[0].board ? pname(base.hops[0].board) : "";
      if (opts.mode === "arrive") {
        var target = toMin(opts.time);
        out.mode = "arrive";
        out.arrivalTarget = opts.time;
        best = null;
        out.options.forEach(function (option) {
          if (option.arrivalMinute == null || option.arrivalMinute > target) return;
          if (!best || toMin(option.firstTime) > toMin(best.firstTime) ||
              (toMin(option.firstTime) === toMin(best.firstTime) && option.arrivalMinute < best.arrivalMinute)) best = option;
        });
        out.nextArrival = null;
        if (!best && out.options.length) {
          out.nextArrival = out.options.slice().sort(function (a, b) {
            return a.arrivalMinute - b.arrivalMinute || toMin(a.firstTime) - toMin(b.firstTime);
          })[0];
        }
      }
      out.best = best;
      out.noMore = !best;
      if (!best) {
        var all = pvCompute(dateStr, times[0]);
        out.allTimes = times;
      }
      return pvFinishPlan(out, base, opts);
    }
  };

  boot();
})();

