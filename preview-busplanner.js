/* preview-busplanner.js — nieuwe mobiele busplanner-preview (Nederlands). Gebruikt window.HKPreviewBus uit preview-busplanner-engine.js. */
(function () {
  "use strict";
  var E = null;
  var state = { from: null, to: null, date: "", time: "", result: null, chosen: null };
  var $ = function (id) { return document.getElementById(id); };
  var startScreen = $("startScreen"), resultScreen = $("resultScreen");

  function isIOS() {
    var ua = navigator.userAgent || "";
    return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function addDays(dateStr, n) {
    var d = new Date(dateStr + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function dateLabel(dateStr, today) {
    if (dateStr === today) return "Vandaag";
    if (dateStr === addDays(today, 1)) return "Morgen";
    var d = new Date(dateStr + "T12:00:00Z");
    return new Intl.DateTimeFormat("nl-NL", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(d);
  }
  function dateLong(dateStr, today) {
    if (dateStr === today) return "Vandaag";
    if (dateStr === addDays(today, 1)) return "Morgen";
    var d = new Date(dateStr + "T12:00:00Z");
    return new Intl.DateTimeFormat("nl-NL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(d);
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Kaartlinks: iOS -> Apple Kaarten, Android/desktop -> Google Maps ---------- */
  function walkUrl(target) {
    if (!target || target.lat == null) return "";
    if (isIOS()) return "https://maps.apple.com/?daddr=" + target.lat + "," + target.lng + "&dirflg=w";
    return "https://www.google.com/maps/dir/?api=1&destination=" + target.lat + "," + target.lng + "&travelmode=walking";
  }
  function stopUrl(p) {
    if (!p || p.lat == null) return "";
    if (isIOS()) return "https://maps.apple.com/?ll=" + p.lat + "," + p.lng + "&q=" + encodeURIComponent(p.name || "Bushalte");
    return "https://www.google.com/maps/search/?api=1&query=" + p.lat + "," + p.lng;
  }
  function routeUrl(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return "";
    if (isIOS()) return "https://maps.apple.com/?saddr=" + a.lat + "," + a.lng + "&daddr=" + b.lat + "," + b.lng + "&dirflg=r";
    return "https://www.google.com/maps/dir/?api=1&origin=" + a.lat + "," + a.lng + "&destination=" + b.lat + "," + b.lng + "&travelmode=transit";
  }

  /* ---------- Velden ---------- */
  function fieldEls(which) {
    return { input: $(which + "Input"), clear: $(which + "Clear"), hits: $(which + "Hits") };
  }
  function setPlace(which, p) {
    state[which] = p;
    var f = fieldEls(which);
    f.input.value = p ? p.name : "";
    f.clear.hidden = !p;
    f.hits.hidden = true;
    $("formMsg").hidden = true;
  }
  function renderHits(which, q) {
    var f = fieldEls(which);
    var list = E.search(q);
    f.hits.textContent = "";
    if (!list.length) {
      var none = document.createElement("p");
      none.className = "hit-none";
      none.textContent = "Geen plek gevonden";
      f.hits.appendChild(none);
    }
    list.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hit";
      b.setAttribute("role", "option");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg><span></span>';
      b.querySelector("span").textContent = p.name;
      b.addEventListener("click", function () { setPlace(which, { id: p.id, name: p.name }); });
      f.hits.appendChild(b);
    });
    f.hits.hidden = false;
  }
  function wireField(which) {
    var f = fieldEls(which);
    f.input.addEventListener("focus", function () { renderHits(which, f.input.value.trim() === (state[which] && state[which].name) ? "" : f.input.value); });
    f.input.addEventListener("input", function () {
      state[which] = null;
      f.clear.hidden = !f.input.value;
      renderHits(which, f.input.value);
    });
    f.clear.addEventListener("click", function () {
      setPlace(which, null);
      f.input.focus();
    });
  }
  document.addEventListener("click", function (ev) {
    ["from", "to"].forEach(function (which) {
      var f = fieldEls(which);
      if (!f.hits.contains(ev.target) && ev.target !== f.input) f.hits.hidden = true;
    });
  });

  /* ---------- Datum / tijd ---------- */
  function fillTimes() {
    var h = $("timeH"), m = $("timeM"), i;
    for (i = 0; i < 24; i++) { var o = document.createElement("option"); o.value = pad(i); o.textContent = pad(i); h.appendChild(o); }
    for (i = 0; i < 60; i += 5) { var o2 = document.createElement("option"); o2.value = pad(i); o2.textContent = pad(i); m.appendChild(o2); }
    function sync() { $("timeInp").value = h.value + ":" + m.value; state.time = $("timeInp").value; }
    h.addEventListener("change", sync);
    m.addEventListener("change", sync);
  }
  function setTime(hhmm) {
    var p = String(hhmm || "00:00").split(":");
    var hh = pad(Number(p[0]) || 0), mm = Math.round((Number(p[1]) || 0) / 5) * 5;
    if (mm >= 60) mm = 55;
    $("timeH").value = hh;
    $("timeM").value = pad(mm);
    $("timeInp").value = hh + ":" + pad(mm);
  }
  function fillDates() {
    var today = E.today().date;
    var sel = $("dateSel");
    sel.textContent = "";
    for (var i = 0; i < 14; i++) {
      var ds = addDays(today, i);
      var o = document.createElement("option");
      o.value = ds;
      o.textContent = dateLabel(ds, today);
      sel.appendChild(o);
    }
    sel.value = state.date || today;
  }

  /* ---------- Zoeken ---------- */
  function showMsg(t) { var m = $("formMsg"); m.textContent = t; m.hidden = !t; }

  function doSearch() {
    if (!E) return;
    ["from", "to"].forEach(function (which) {
      var f = fieldEls(which);
      if (!state[which] && f.input.value.trim()) {
        var list = E.search(f.input.value.trim());
        if (list.length) state[which] = { id: list[0].id, name: list[0].name };
      }
    });
    if (!state.from || !state.to) { showMsg("Kies eerst waar je vertrekt en waar je naartoe wilt."); return; }
    state.date = $("dateSel").value;
    state.time = ($("timeH").value + ":" + $("timeM").value) || "00:00";
    var res = E.plan({ fromId: state.from.id, toId: state.to.id, date: state.date, time: state.time, fromGeo: !!state.from.geo, fromLat: state.from.lat, fromLng: state.from.lng });
    state.result = res;
    state.chosen = res.best ? res.best.firstTime : null;
    renderResult();
    startScreen.hidden = true;
    resultScreen.hidden = false;
    window.scrollTo(0, 0);
  }

  function backToStart() {
    resultScreen.hidden = true;
    startScreen.hidden = false;
    window.scrollTo(0, 0);
  }

  /* ---------- Resultaat ---------- */
  var ICON = {
    walk: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="13" cy="4.5" r="2" fill="currentColor"/><path fill="currentColor" d="M12.4 8.2 9.6 9.6 8.3 13l1.6.6 1-2.4.9-.4-.6 3.1-2.6 3.1 1.4 1.2 2.5-3 .8 2.4 1.3 3.6 1.7-.6-1.4-3.9-.6-3.4 1.6 1.3 2 .6.4-1.6-1.8-.6-2-2.2-.6-2.2a1.4 1.4 0 0 0-1.5-.4z"/></svg>',
    bus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3h12a3 3 0 0 1 3 3v10a2 2 0 0 1-1.2 1.8L20 20h-2l-.5-2h-11L6 20H4l.2-2.2A2 2 0 0 1 3 16V6a3 3 0 0 1 3-3zm0 3v5h12V6H6zm1.5 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
    transfer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 7h9.2l-2.1-2.1L15.5 3.5 20 8l-4.5 4.5-1.4-1.4L16.2 9H7V7zm10 10H7.8l2.1 2.1-1.4 1.4L4 16l4.5-4.5 1.4 1.4L7.8 15H17v2z"/></svg>'
  };

  function priceParts(p) {
    if (!p) return { main: "", sub: "" };
    return { main: p, sub: "per persoon" };
  }

  function renderResult() {
    var res = state.result;
    var today = E.today().date;
    $("sumFrom").textContent = state.from ? state.from.name : "";
    $("sumTo").textContent = state.to ? state.to.name : "";
    $("sumWhen").textContent = dateLong(state.date, today) + " · " + state.time;
    var body = $("resultBody");
    body.textContent = "";
    if (!res.ok) {
      var msg = {
        "kart-kardamena": "De Citybus Kardamena rijdt heen en terug tussen het centrum van Kardamena en Kardamena's Go Kart. Kies eerst Kardamena als bestemming.",
        "nisyros": "Deze route gaat naar een ander eiland.",
        "same": "Vertrek en bestemming liggen bij dezelfde halte.",
        "noneDay": "Op deze dag rijdt er geen bus op deze route. Kies een andere datum.",
        "nobus": "Voor deze route is geen busverbinding gevonden."
      }[res.reason] || "Voor deze route is geen busverbinding gevonden.";
      var box = document.createElement("section");
      box.className = "card note";
      box.textContent = msg;
      body.appendChild(box);
      return;
    }
    var j = null;
    if (state.chosen) {
      res.options.forEach(function (o) { if (o.firstTime === state.chosen) j = o; });
    }
    if (!j && res.best && !state.chosen) j = res.best;
    body.appendChild(bestCard(j, res));
    body.appendChild(timesCard(res, j));
    if (j) {
      body.appendChild(timeline(j));
      var rb = document.createElement("button");
      rb.type = "button";
      rb.className = "route-btn";
      var rurl = routeUrl(res.origin, res.dest);
      rb.setAttribute("data-map", rurl);
      rb.addEventListener("click", function () { if (rurl) window.open(rurl, "_blank", "noopener"); });
      rb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M4 8.1 9.1 6.15 14.8 8.4 20.5 6.15v9.5L14.8 17.85 9.1 15.65 4 17.45z"/><path fill="none" stroke="currentColor" stroke-width="1.8" d="M9.1 6.15v9.5M14.8 8.4v9.45"/></svg><span>Bekijk route op kaart</span>';
      body.appendChild(rb);
    }
  }

  function bestCard(j, res) {
    var sec = document.createElement("section");
    sec.className = "card best";
    var h = document.createElement("h2");
    h.className = "sec-title";
    h.textContent = "Beste optie";
    sec.appendChild(h);
    if (!j) {
      var p = document.createElement("p");
      p.className = "nomore";
      p.textContent = "Na " + state.time + " rijdt er vandaag geen bus meer op deze route. Kies hieronder een eerdere vertrektijd of een andere datum.";
      sec.appendChild(p);
      return sec;
    }
    var pr = priceParts(j.price);
    var row = document.createElement("div");
    row.className = "best-row";
    row.innerHTML =
      '<div class="best-col"><strong class="best-time">' + esc(j.depart) + '</strong><span class="best-lbl">Vertrek</span><span class="best-stop">' + esc(j.boardName) + '</span></div>' +
      '<div class="best-mid"><span class="best-dur">± ' + esc(j.duration) + ' min</span><span class="best-bus">' + ICON.bus + '<i></i></span><span class="best-tr">' + (j.transfers ? j.transfers + (j.transfers === 1 ? " overstap" : " overstappen") : "Rechtstreeks") + '</span></div>' +
      '<div class="best-col"><strong class="best-time">' + esc(j.arrive) + '</strong><span class="best-lbl">Aankomst</span><span class="best-stop">' + esc(j.exitName) + '</span></div>' +
      '<div class="best-price"><strong>' + esc(pr.main) + '</strong><span>' + esc(pr.sub) + '</span></div>';
    sec.appendChild(row);
    return sec;
  }

  function timesCard(res, j) {
    var sec = document.createElement("section");
    sec.className = "card times";
    var h = document.createElement("h2");
    h.className = "sec-title";
    h.textContent = "Andere vertrektijden";
    sec.appendChild(h);
    var grid = document.createElement("div");
    grid.className = "time-grid";
    if (!res.options.length) {
      var p = document.createElement("p");
      p.className = "nomore";
      p.textContent = "Geen andere vertrektijden.";
      sec.appendChild(p);
      return sec;
    }
    res.options.forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "time-chip" + (j && o.firstTime === j.firstTime ? " on" : "");
      b.setAttribute("data-time", o.firstTime);
      b.setAttribute("aria-pressed", j && o.firstTime === j.firstTime ? "true" : "false");
      b.textContent = o.firstTime;
      b.addEventListener("click", function () {
        state.chosen = o.firstTime;
        renderResult();
      });
      grid.appendChild(b);
    });
    sec.appendChild(grid);
    return sec;
  }

  function timeline(j) {
    var ol = document.createElement("ol");
    ol.className = "tl";
    j.steps.forEach(function (s) {
      var li = document.createElement("li");
      li.className = "tl-step tl-" + s.type;
      var icon = document.createElement("span");
      icon.className = "tl-ico";
      icon.innerHTML = ICON[s.type];
      li.appendChild(icon);
      var txt = document.createElement("div");
      txt.className = "tl-txt";
      var t1 = document.createElement("p");
      t1.className = "tl-time";
      t1.textContent = s.start + " – " + s.end;
      txt.appendChild(t1);
      var t2 = document.createElement("p");
      t2.className = "tl-main";
      var t3 = document.createElement("p");
      t3.className = "tl-sub";
      var pill = document.createElement("button");
      pill.className = "pill";
      pill.target = "_blank";
      pill.rel = "noopener";
      if (s.type === "walk") {
        t2.textContent = s.min + " min lopen" + (s.meters ? " (" + s.meters + " m)" : "");
        if (s.transfer) t3.textContent = "Naar " + (s.to ? s.to.name : "de volgende halte");
        else if (s.to && j.steps[0] === s) t3.textContent = "Naar " + s.to.name;
        else t3.textContent = "Naar " + (s.to ? s.to.name : "je bestemming");
        pill.textContent = "Lopen";
        pill.setAttribute("href", walkUrl(s.to));
        pill.setAttribute("aria-label", "Looproute naar " + (s.to ? s.to.name : "bestemming") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      } else if (s.type === "bus") {
        t2.textContent = s.label + (s.dir ? " (richting " + s.dir + ")" : "");
        t3.textContent = "Ritduur: " + (s.rideLabel || s.min) + " min · Stap in bij " + (s.board ? s.board.name : "");
        pill.textContent = s.label;
        pill.setAttribute("href", stopUrl(s.board));
        pill.setAttribute("aria-label", (s.board ? s.board.name : "Bushalte") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      } else {
        t2.textContent = s.min + " min overstaptijd";
        t3.textContent = "Bij " + (s.at ? s.at.name : "de overstaphalte");
        pill.textContent = "Overstappen";
        pill.setAttribute("href", stopUrl(s.at));
        pill.setAttribute("aria-label", "Overstaphalte openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      }
      txt.appendChild(t2);
      txt.appendChild(t3);
      li.appendChild(txt);
      pill.type = "button";
      var href = pill.getAttribute("href");
      pill.removeAttribute("href");
      if (href) pill.addEventListener("click", function () { window.open(href, "_blank", "noopener"); });
      else pill.disabled = true;
      pill.setAttribute("data-map", href || "");
      li.appendChild(pill);
      ol.appendChild(li);
    });
    return ol;
  }

  /* ---------- Start ---------- */
  function boot() {
    E = window.HKPreviewBus;
    E.ready().then(function () {
      var now = E.today();
      state.date = now.date;
      state.time = pad(Math.floor(now.minutes / 60)) + ":" + pad(now.minutes % 60);
      fillDates();
      fillTimes();
      setTime(state.time);
      state.time = $("timeInp").value;
      var q = new URLSearchParams(location.search);
      var to = q.get("to"), from = q.get("from");
      if (to && E.has(to)) setPlace("to", { id: to, name: E.name(to) });
      if (from && E.has(from)) setPlace("from", { id: from, name: E.name(from) });
      if (from && to && E.has(from) && E.has(to)) doSearch();
      document.body.classList.add("ready");
    });
  }

  wireField("from");
  wireField("to");
  $("searchBtn").addEventListener("click", doSearch);
  $("backBtn").addEventListener("click", backToStart);
  $("editBtn").addEventListener("click", backToStart);
  $("dateSel").addEventListener("change", function () { state.date = this.value; });

  $("gpsBtn").addEventListener("click", function () {
    if (!E) return;
    showMsg("Locatie wordt bepaald…");
    E.locate(1, function (p, err) {
      if (!p) { showMsg(err || "Locatie kon niet worden bepaald."); return; }
      setPlace("from", { id: p.id, name: p.name, geo: true, lat: p.lat, lng: p.lng });
    });
  });
  $("mapFromBtn").addEventListener("click", function () { if (E) E.openMap(1); });
  $("mapToBtn").addEventListener("click", function () { if (E) E.openMap(2); });

  window.addEventListener("hk-preview-pick", function (ev) {
    var d = ev.detail || {};
    if (!d.id || !E) return;
    var which = d.step === 2 ? "to" : "from";
    setPlace(which, { id: d.id, name: E.name(d.id) || d.name });
    if (!resultScreen.hidden) backToStart();
  });

  if (window.HKPreviewBus) boot();
  else window.addEventListener("load", boot);
})();
