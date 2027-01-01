/* preview-busplanner.js — nieuwe mobiele busplanner-preview (Nederlands). Gebruikt window.HKPreviewBus uit preview-busplanner-engine.js. */
(function () {
  "use strict";
  var E = null;
  var state = { from: null, to: null, date: "", time: "", result: null, chosen: null, mode: "depart" };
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
  function validPoint(p) {
    return !!p && p.lat != null && p.lng != null && p.lat !== "" && p.lng !== "" && isFinite(Number(p.lat)) && isFinite(Number(p.lng));
  }
  function directionsUrl(from, to, mode, allowCurrentLocation) {
    if (!validPoint(to)) return "";
    var gps = !!allowCurrentLocation && !!from && from.id === "pv-mijn-locatie";
    if (!gps && !validPoint(from)) return "";
    var start = gps ? "" : Number(from.lat) + "," + Number(from.lng);
    var end = Number(to.lat) + "," + Number(to.lng);
    if (isIOS()) {
      return "https://maps.apple.com/?" + (gps ? "" : "saddr=" + start + "&") + "daddr=" + end + "&dirflg=" + (mode === "walking" ? "w" : "d");
    }
    return "https://www.google.com/maps/dir/?api=1" + (gps ? "" : "&origin=" + start) + "&destination=" + end + "&travelmode=" + mode;
  }
  function walkUrl(target, from, allowCurrentLocation) {
    return directionsUrl(from, target, "walking", allowCurrentLocation);
  }
  function routeUrl(a, b) {
    return directionsUrl(a, b, "transit", true);
  }

  /* ---------- Velden: fullscreen zoeken ---------- */
  document.body.appendChild($("pickerPanel"));
  document.body.appendChild($("waveModal"));
  var picking = null;
  var dialogTrigger = null;
  var inertBefore = [];
  function fieldEls(which) {
    return { input: $(which + "Input"), clear: $(which + "Clear") };
  }
  function setPlace(which, p) {
    state[which] = p;
    var f = fieldEls(which);
    f.input.value = p ? p.name : "";
    f.clear.hidden = !p;
    $("formMsg").hidden = true;
  }
  function lockBackground(dialog) {
    inertBefore = [];
    Array.prototype.forEach.call(document.body.children, function (node) {
      if (node === dialog || node.tagName === "SCRIPT") return;
      inertBefore.push([node, node.inert]);
      node.inert = true;
    });
    document.body.classList.add("bp-lock");
  }
  function unlockBackground() {
    inertBefore.forEach(function (x) { x[0].inert = x[1]; });
    inertBefore = [];
    document.body.classList.remove("bp-lock");
  }
  function syncPickerViewport() {
    var panel = $("pickerPanel");
    if (panel.hidden) return;
    var vv = window.visualViewport;
    var height = vv ? vv.height : window.innerHeight;
    var top = vv ? vv.offsetTop : 0;
    panel.style.height = Math.round(height) + "px";
    panel.style.top = Math.round(top) + "px";
    panel.style.bottom = "auto";
    panel.classList.toggle("compact", height < 560);
  }
  function closePicker() {
    if (!picking) return;
    $("pickerInput").blur();
    $("pickerPanel").hidden = true;
    picking = null;
    unlockBackground();
  }
  function renderPicker() {
    if (!picking || !E) return;
    var which = picking;
    var q = $("pickerInput").value.trim();
    var list = E.browse(q);
    var box = $("pickerList");
    box.textContent = "";
    $("pickerClear").hidden = !$("pickerInput").value;
    $("pickerQuick").hidden = !!q;
    var stats = E.stats();
    $("pickerHint").textContent = "Typ een naam om te zoeken uit alle " + stats.total + " hotels, stranden, supermarkten en andere plekken op Kos";
    $("pickerListTitle").textContent = q ? "Zoekresultaten (" + list.length + ")" : "Populaire bestemmingen";
    if (!list.length) {
      var none = document.createElement("p");
      none.className = "bp-picker-empty";
      none.textContent = "Geen plek gevonden";
      box.appendChild(none);
    }
    var tiles = !q ? list.filter(function (p) { return p.tile; }) : [];
    var remaining = !q ? list.filter(function (p) { return !p.tile; }) : list;
    var grid = null;
    if (tiles.length) {
      grid = document.createElement("div");
      grid.className = "bp-picker-grid";
      grid.setAttribute("role", "presentation");
      box.appendChild(grid);
    }
    function make(p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "bp-picker-item" + (p.tile ? " bp-picker-tile" : "");
      b.setAttribute("role", "option");
      b.setAttribute("data-id", p.id);
      b.setAttribute("aria-selected", state[which] && state[which].id === p.id ? "true" : "false");
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg><span class="bp-picker-text"><span class="bp-picker-name"></span></span>';
      b.querySelector(".bp-picker-name").textContent = p.name;
      if (p.detail && !p.tile) {
        var d = document.createElement("span");
        d.className = "bp-picker-detail";
        d.textContent = p.detail;
        b.querySelector(".bp-picker-text").appendChild(d);
      }
      if (p.kind && !p.tile && p.kind !== "Plek") {
        var k = document.createElement("span");
        k.className = "bp-picker-kind";
        k.textContent = p.kind;
        b.appendChild(k);
      }
      b.addEventListener("click", function () {
        setPlace(which, { id: p.id, name: p.tile ? (E.name(p.id) || p.name) : p.name });
        closePicker();
      });
      return b;
    }
    tiles.forEach(function (p) { grid.appendChild(make(p)); });
    if (!q && remaining.length) {
      var moreTitle = document.createElement("p");
      moreTitle.className = "bp-picker-more";
      moreTitle.textContent = "Meer stranden, plekken en supermarkten";
      box.appendChild(moreTitle);
    }
    var index = 0;
    function more() {
      var frag = document.createDocumentFragment();
      var end = Math.min(index + (index === 0 ? 40 : 60), remaining.length);
      for (; index < end; index++) frag.appendChild(make(remaining[index]));
      box.appendChild(frag);
    }
    more();
    pickerMore = more;
    $("pickerScroll").scrollTop = 0;
  }
  var pickerMore = function () {};
  function openPicker(which) {
    if (!E || !document.body.classList.contains("ready")) return;
    var panel = $("pickerPanel");
    if (!panel.hidden) return;
    fieldEls(which).input.blur();
    picking = which;
    $("pickerTitle").textContent = which === "from" ? "Vertrekpunt" : "Bestemming";
    $("pickerGps").hidden = which !== "from";
    $("pickerQuick").classList.toggle("single", which !== "from");
    $("pickerInput").value = "";
    panel.hidden = false;
    lockBackground(panel);
    renderPicker();
    syncPickerViewport();
    try { $("pickerInput").focus({ preventScroll: true }); }
    catch (err) { $("pickerInput").focus(); }
  }
  function wireField(which) {
    var f = fieldEls(which);
    f.input.addEventListener("click", function () { openPicker(which); });
    f.input.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === " " || ev.key === "ArrowDown") {
        ev.preventDefault();
        openPicker(which);
      }
    });
    f.clear.addEventListener("click", function () { setPlace(which, null); });
  }
  $("pickerBack").addEventListener("click", closePicker);
  $("pickerInput").addEventListener("input", renderPicker);
  $("pickerClear").addEventListener("pointerdown", function (ev) { ev.preventDefault(); });
  $("pickerClear").addEventListener("click", function () {
    $("pickerInput").value = "";
    renderPicker();
    $("pickerInput").focus({ preventScroll: true });
  });
  $("pickerInput").addEventListener("keydown", function (ev) {
    if (ev.key === "Enter" && !ev.isComposing) {
      ev.preventDefault();
      var first = $("pickerList").querySelector(".bp-picker-item");
      if ($("pickerInput").value.trim() && first) first.click();
      else $("pickerInput").blur();
    }
  });
  $("pickerScroll").addEventListener("scroll", function () {
    var s = this;
    if (s.scrollTop + s.clientHeight >= s.scrollHeight - 300) pickerMore();
  });
  $("pickerGps").addEventListener("click", function () {
    closePicker();
    $("gpsBtn").click();
  });
  $("pickerMap").addEventListener("click", function () {
    var which = picking || "from";
    closePicker();
    $(which === "to" ? "mapToBtn" : "mapFromBtn").click();
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncPickerViewport);
    window.visualViewport.addEventListener("scroll", syncPickerViewport);
  }
  window.addEventListener("resize", syncPickerViewport);

  /* ---------- Zwaaien bij de bushalte ---------- */
  var wavePromise = null;
  var speaking = false;
  function setSpeaking(on) {
    speaking = on;
    var b = $("waveSound");
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "Stop voorlezen" : "Tip voorlezen");
    b.title = on ? "Stop voorlezen" : "Tip voorlezen";
  }
  function playWave() {
    var v = $("waveVideo");
    v.muted = true;
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (err) {}
  }
  function openWave(trigger) {
    dialogTrigger = trigger;
    var modal = $("waveModal");
    modal.hidden = false;
    lockBackground(modal);
    modal.querySelector(".bp-wave-content").scrollTop = 0;
    $("waveClose").focus({ preventScroll: true });
    var v = $("waveVideo");
    if (v.getAttribute("src")) { playWave(); return; }
    if (!wavePromise) {
      wavePromise = fetch("data/bus/wave-video.json?v=1").then(function (r) {
        if (!r.ok) throw new Error("video");
        return r.json();
      }).then(function (d) { return (d && d.src) || ""; }).catch(function () {
        wavePromise = null;
        return "";
      });
    }
    wavePromise.then(function (src) {
      if (!src) return;
      v.src = src;
      if (!modal.hidden) playWave();
    });
  }
  function closeWave() {
    var modal = $("waveModal");
    if (modal.hidden) return;
    $("waveVideo").pause();
    if (speaking && window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeaking(false);
    modal.hidden = true;
    unlockBackground();
    if (dialogTrigger) dialogTrigger.focus({ preventScroll: true });
  }
  ["waveStartBtn", "waveResultBtn"].forEach(function (id) {
    $(id).addEventListener("click", function () { openWave(this); });
  });
  $("waveClose").addEventListener("click", closeWave);
  $("waveModal").addEventListener("click", function (ev) { if (ev.target === this) closeWave(); });
  $("waveSound").addEventListener("click", function () {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    var text = $("waveP1").textContent + " " + $("waveP2Title").textContent + " " + $("waveP2").textContent + " " + $("waveP3").textContent;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "nl-NL";
    u.onend = function () { setSpeaking(false); };
    u.onerror = function () { setSpeaking(false); };
    window.speechSynthesis.cancel();
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  });

  document.addEventListener("keydown", function (ev) {
    var dialog = !$("pickerPanel").hidden ? $("pickerPanel") : !$("waveModal").hidden ? $("waveModal") : null;
    if (!dialog) return;
    if (ev.key === "Escape") {
      ev.preventDefault();
      if (dialog.id === "pickerPanel") closePicker(); else closeWave();
      return;
    }
    if (ev.key === "Tab") {
      var items = Array.prototype.filter.call(dialog.querySelectorAll("button, input, video[controls]"), function (n) {
        return !n.disabled && n.getClientRects().length > 0;
      });
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        ev.preventDefault(); last.focus();
      } else if (!ev.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        ev.preventDefault(); first.focus();
      }
    }
  });

  /* ---------- Datum / tijd ---------- */
  var timeFormat = "24";
  try {
    var savedFormat = localStorage.getItem("hk-time-fmt");
    if (savedFormat === "12" || savedFormat === "24") timeFormat = savedFormat;
  } catch (err) {}

  function fmtTime(t) {
    if (t == null || t === "") return t;
    var text = String(t);
    if (timeFormat !== "12") return text;
    var match = /^(\d{1,2}):(\d{2})$/.exec(text);
    if (!match) return text;
    var hour = Number(match[1]) % 24;
    return (hour % 12 || 12) + ":" + match[2] + " " + (hour < 12 ? "AM" : "PM");
  }
  function showPickerTime() {
    var t = $("timeInp").value;
    if (!t) return;
    var parts = t.split(":");
    $("timeDisplay").textContent = timeFormat === "12" ? (Number(parts[0]) % 12 || 12) + ":" + parts[1] : t;
  }
  function bestTimeHtml(t) {
    var text = fmtTime(t);
    if (timeFormat !== "12" || !text) return esc(text);
    var parts = String(text).split(" ");
    return parts.length === 2 ? esc(parts[0]) + ' <span class="bp-ampm">' + esc(parts[1]) + "</span>" : esc(text);
  }
  function pickerTime() {
    var h = $("timeH"), m = $("timeM");
    if (!h.value || !m.value) return state.time || "00:00";
    var hour = Number(h.value);
    if (timeFormat === "12") {
      hour = hour % 12;
      if ($("timePeriod").value === "PM") hour += 12;
    }
    return pad(hour) + ":" + m.value;
  }
  function fillHours() {
    var h = $("timeH");
    h.textContent = "";
    var hours = [];
    if (timeFormat === "12") {
      hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    } else {
      for (var i = 0; i < 24; i++) hours.push(i);
    }
    hours.forEach(function (hour) {
      var o = document.createElement("option");
      o.value = pad(hour);
      o.textContent = timeFormat === "12" ? String(hour) : pad(hour);
      h.appendChild(o);
    });
  }
  function fillTimes() {
    var h = $("timeH"), m = $("timeM"), period = $("timePeriod"), i;
    fillHours();
    for (i = 0; i < 60; i += 5) { var o2 = document.createElement("option"); o2.value = pad(i); o2.textContent = pad(i); m.appendChild(o2); }
    function sync() { $("timeInp").value = pickerTime(); state.time = $("timeInp").value; showPickerTime(); }
    h.addEventListener("change", sync);
    m.addEventListener("change", sync);
    period.addEventListener("change", sync);
  }
  function setTime(hhmm) {
    var p = String(hhmm || "00:00").split(":");
    var hour = Number(p[0]) || 0;
    var hh = pad(hour), mm = Math.round((Number(p[1]) || 0) / 5) * 5;
    if (mm >= 60) mm = 55;
    if (timeFormat === "12") {
      $("timeH").value = pad(hour % 12 || 12);
      $("timePeriod").value = hour < 12 ? "AM" : "PM";
    } else {
      $("timeH").value = hh;
    }
    $("timeM").value = pad(mm);
    $("timeInp").value = hh + ":" + pad(mm);
    showPickerTime();
  }
  function syncTimeFormat() {
    var twelve = timeFormat === "12";
    document.body.classList.toggle("bp-12h", twelve);
    var picker = document.querySelector(".time-pick");
    picker.classList.toggle("is-12h", twelve);
    picker.setAttribute("aria-label", twelve ? "Tijd in 12-uursnotatie met AM en PM" : "Tijd in 24-uursnotatie");
    $("timeH").setAttribute("aria-label", twelve ? "Uur, 1 tot 12" : "Uur, 00 tot 23");
    $("timePeriod").hidden = !twelve;
    Array.prototype.forEach.call(document.querySelectorAll("[data-time-format]"), function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-time-format") === timeFormat ? "true" : "false");
    });
  }
  function changeTimeFormat(next, persist) {
    if (next !== "12" && next !== "24") return;
    if (persist) {
      try { localStorage.setItem("hk-time-fmt", next); } catch (err) {}
    }
    if (next === timeFormat) { syncTimeFormat(); return; }
    var current = $("timeInp").value || state.time;
    timeFormat = next;
    syncTimeFormat();
    if ($("timeH").options.length) {
      fillHours();
      setTime(current || "00:00");
      state.time = $("timeInp").value;
    }
    if (!resultScreen.hidden && state.result) {
      var y = window.scrollY;
      renderResult();
      window.scrollTo(0, y);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-time-format]"), function (b) {
    b.addEventListener("click", function () {
      changeTimeFormat(b.getAttribute("data-time-format"), true);
    });
  });
  window.addEventListener("storage", function (ev) {
    if (ev.key === "hk-time-fmt") changeTimeFormat(ev.newValue === "12" ? "12" : "24", false);
  });
  syncTimeFormat();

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

  Array.prototype.forEach.call(document.querySelectorAll("[data-time-aim]"), function (b) {
    b.addEventListener("click", function () {
      state.mode = b.getAttribute("data-time-aim") === "arrive" ? "arrive" : "depart";
      Array.prototype.forEach.call(document.querySelectorAll("[data-time-aim]"), function (other) {
        other.setAttribute("aria-pressed", other === b ? "true" : "false");
      });
      $("timeH").setAttribute("aria-label", (state.mode === "arrive" ? "Aankomst, " : "Vertrek, ") + (timeFormat === "12" ? "uur, 1 tot 12" : "uur, 00 tot 23"));
    });
  });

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
    state.time = pickerTime();
    var res = E.plan({ mode: state.mode, fromId: state.from.id, toId: state.to.id, date: state.date, time: state.time, fromGeo: !!state.from.geo, fromLat: state.from.lat, fromLng: state.from.lng, toGeo: !!state.to.geo, toLat: state.to.lat, toLng: state.to.lng });
    state.result = res;
    state.searched = { from: Object.assign({}, state.from), to: Object.assign({}, state.to), date: state.date, time: state.time };
    state.ret = null;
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
    walk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9 7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3C14.8 12 16.8 13.5 19 13.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1L6 8.3V13h2V9.6l1.8-.7"/></svg>',
    bus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 3h12a3 3 0 0 1 3 3v10a2 2 0 0 1-1.2 1.8L20 20h-2l-.5-2h-11L6 20H4l.2-2.2A2 2 0 0 1 3 16V6a3 3 0 0 1 3-3zm0 3v5h12V6H6zm1.5 7.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>',
    transfer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 7h9.2l-2.1-2.1L15.5 3.5 20 8l-4.5 4.5-1.4-1.4L16.2 9H7V7zm10 10H7.8l2.1 2.1-1.4 1.4L4 16l4.5-4.5 1.4 1.4L7.8 15H17v2z"/></svg>'
  };

  function priceParts(p) {
    if (!p) return { main: "", sub: "" };
    return { main: p, sub: "per persoon" };
  }

  function localBusCard(res) {
    if (!res || !res.localBus || !res.localBus.length) return null;
    var card = document.createElement("section");
    card.className = "card note bp-local-bus";
    card.id = "localBusCard";
    card.style.border = "2px solid #123f73";
    card.style.background = "#eef5fc";
    card.style.color = "#102a43";
    var h = document.createElement("h2");
    h.className = "sec-title";
    h.textContent = "Minder lopen met Citybus Kardamena";
    card.appendChild(h);
    res.localBus.forEach(function (c) {
      var p = document.createElement("p");
      var intro = c.role === "start" ? "Rijd eerst met de Citybus Kardamena " :
        c.role === "end" ? "Ga verder met de Citybus Kardamena " : "Neem de Citybus Kardamena ";
      p.textContent = intro + "van " + c.board.name + " naar " + c.exit.name + ". " +
        (c.first ? "Het is " + c.first + " min lopen naar de opstaphalte. " : "") +
        (c.last ? "Vanaf de uitstaphalte is het nog " + c.last + " min lopen" +
          (c.role === "start" ? " naar je volgende bushalte." : c.role === "transfer" ? " naar je volgende bushalte." : " naar je bestemming.") :
          (c.role === "start" ? "Je zit dan bij je volgende bushalte." : "Je stapt uit bij je bestemming.")) +
        " De Citybus rijdt steeds heen en terug.";
      card.appendChild(p);
    });
    return card;
  }

  function taxiTip(res, j, target, prefix) {
    var show = false;
    function longWalk(steps) {
      var continuous = 0;
      return (steps || []).some(function (st) {
        if (st.type === "walk") continuous += Number(st.min) || 0;
        else continuous = 0;
        return continuous > 35;
      });
    }
    if (res.reason === "walk" && res.walkingOnly) {
      show = Number(res.walkingOnly.min) > 35;
    } else if (res.reason === "nisyros" || res.reason === "same") {
      show = false;
    } else if (!res.ok || !res.best) {
      show = true;
    } else {
      show = longWalk((j || res.best).steps);
    }
    if (!show) return;
    var card = document.createElement("aside");
    card.className = "card bp-taxi-tip";
    card.id = prefix ? prefix + "TaxiTip" : "taxiTip";
    card.setAttribute("aria-label", "Taxi");
    var p = document.createElement("p");
    p.textContent = "Op dit tijdstip of traject rijdt er geen directe bus dichtbij — een taxi is dan vaak sneller en makkelijker.";
    card.appendChild(p);
    var link = document.createElement("a");
    link.id = prefix ? prefix + "TaxiTipLink" : "taxiTipLink";
    link.className = "bp-taxi-link";
    link.href = "taxi.html";
    link.textContent = "Bekijk taxi-informatie";
    card.appendChild(link);
    (target || $("resultBody")).appendChild(card);
  }

  /* ---------- Terugreis ---------- */
  function returnClock(mins) {
    var m = ((mins % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  }
  function returnEl(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function returnBus(j) {
    if (!j) return null;
    var buses = j.steps.filter(function (s) { return s.type === "bus"; });
    return buses.filter(function (s) { return !s.local; })[0] || buses[0] || null;
  }

  function appendReturn(res, outbound) {
    var body = $("resultBody");
    var searched = state.searched;
    if (!searched || !res || res.reason === "same" || res.reason === "nisyros") return;
    var originalFrom = searched.from, originalTo = searched.to;
    if (!originalFrom || !originalTo || originalFrom.id === originalTo.id) return;

    var arrival = outbound ? outbound.arrive : res.walkingOnly ? res.walkingOnly.end : null;
    var basis = arrival || (res.mode === "arrive" ? res.arrivalTarget : searched.time);
    var key = [searched.date, basis, outbound ? outbound.firstTime : "", arrival ? "arrival" : "search"].join("|");
    if (!state.ret || state.ret.key !== key) {
      var wasOpen = !!(state.ret && state.ret.open);
      state.ret = { key: key, open: wasOpen, time: "", date: searched.date };
      var start = toMinUi(basis) + 120;
      state.ret.time = returnClock(start);
      if (start >= 1440) state.ret.date = addDays(searched.date, 1);
      state.ret.initialized = false;
    }
    var ret = state.ret;

    function request(time, date) {
      return E.plan({
        mode: "depart", fromId: originalTo.id, toId: originalFrom.id, date: date, time: time,
        fromGeo: !!originalTo.geo, fromLat: originalTo.lat, fromLng: originalTo.lng,
        toGeo: !!originalFrom.geo, toLat: originalFrom.lat, toLng: originalFrom.lng
      });
    }
    function earliest() {
      if (ret.date > searched.date) return 0;
      return toMinUi(basis);
    }
    function possible(o) {
      return toMinUi(o.depart) >= earliest();
    }
    function calculate() {
      if (!ret.day || ret.dayDate !== ret.date) {
        ret.day = request("00:00", ret.date);
        ret.dayDate = ret.date;
      }
      ret.result = request(ret.time, ret.date);
      ret.selected = null;
      var r = ret.result;
      if (r.ok && r.best) {
        if (r.localOnly) ret.selected = r.best;
        else if (possible(r.best) && toMinUi(r.best.depart) >= toMinUi(ret.time)) ret.selected = r.best;
      }
      // Als de gevraagde tijd net na het begin van de wandeling valt, maar vóór de bus,
      // zoek dan de eerstvolgende volledige terugreis.
      if (!ret.selected && r.ok && !r.localOnly) {
        var candidates = (r.options || []).filter(function (o) {
          return possible(o) && toMinUi(o.depart) >= toMinUi(ret.time);
        });
        if (!candidates.length && ret.day && !ret.day.localOnly) {
          candidates = (ret.day.options || []).filter(function (o) {
            return possible(o) && toMinUi(o.depart) >= toMinUi(ret.time);
          });
        }
        candidates.sort(function (a, b) { return toMinUi(a.depart) - toMinUi(b.depart); });
        if (candidates.length) {
          ret.selected = candidates[0];
          if (!r.options || r.options.indexOf(ret.selected) < 0) ret.result = ret.day;
        }
      }
    }

    var toggle = returnEl("button", "bp-return-toggle", "Plan terugreis");
    toggle.type = "button";
    toggle.id = "returnToggle";
    toggle.setAttribute("aria-controls", "returnCard");
    body.appendChild(toggle);
    var card = returnEl("section", "card bp-return");
    card.id = "returnCard";
    card.setAttribute("aria-label", "Terugreis");
    body.appendChild(card);

    function closeReturn() {
      ret.open = false;
      card.hidden = true;
      card.textContent = "";
      toggle.hidden = false;
      toggle.setAttribute("aria-expanded", "false");
      toggle.focus({ preventScroll: true });
    }
    function drawReturn() {
      toggle.hidden = ret.open;
      toggle.setAttribute("aria-expanded", ret.open ? "true" : "false");
      card.hidden = !ret.open;
      card.textContent = "";
      if (!ret.open) return;
      if (!ret.initialized) {
        calculate();
        // Als er geen latere bus meer is, kies de laatste bus die nog na aankomst rijdt.
        if (!ret.selected && ret.result && ret.result.reason !== "walk") {
          var remaining = ((ret.day && !ret.day.localOnly && ret.day.options) || []).filter(possible);
          remaining.sort(function (a, b) { return toMinUi(a.depart) - toMinUi(b.depart); });
          if (remaining.length) {
            ret.selected = remaining[remaining.length - 1];
            ret.time = ret.selected.depart;
            ret.result = ret.day;
            ret.earlierDefault = true;
          }
        }
        ret.initialized = true;
      }
      var r = ret.result, chosen = ret.selected;
      var head = returnEl("div", "bp-return-head");
      head.appendChild(returnEl("h2", "sec-title", "Terugreis"));
      var close = returnEl("button", "bp-return-close", "Verbergen");
      close.type = "button";
      close.id = "returnClose";
      close.setAttribute("aria-label", "Terugreis verbergen");
      close.addEventListener("click", closeReturn);
      head.appendChild(close);
      card.appendChild(head);

      var route = returnEl("p", "bp-return-route");
      route.id = "returnRoute";
      route.appendChild(returnEl("span", "", originalTo.name));
      route.appendChild(returnEl("span", "bp-return-arrow", " → "));
      route.appendChild(returnEl("span", "", originalFrom.name));
      card.appendChild(route);

      var controls = returnEl("div", "bp-return-controls");
      var dateLabelNode = returnEl("label", "bp-return-field");
      dateLabelNode.appendChild(returnEl("span", "", "Datum"));
      var dateSel = returnEl("select");
      dateSel.id = "returnDate";
      dateSel.setAttribute("aria-label", "Datum terugreis");
      var dates = [searched.date, addDays(searched.date, 1)];
      dates.forEach(function (d) {
        var op = returnEl("option", "", dateLabel(d, E.today().date));
        op.value = d;
        dateSel.appendChild(op);
      });
      dateSel.value = ret.date;
      dateLabelNode.appendChild(dateSel);
      controls.appendChild(dateSel.parentNode);

      var timeField = returnEl("div", "bp-return-field");
      timeField.appendChild(returnEl("span", "", "Terug vanaf"));
      var picker = returnEl("div", "bp-return-picker");
      picker.setAttribute("role", "group");
      picker.setAttribute("aria-label", timeFormat === "12" ? "Tijd terugreis in 12-uursnotatie met AM en PM" : "Tijd terugreis in 24-uursnotatie");
      var hp = toMinUi(ret.time), hour = Math.floor(hp / 60), minute = hp % 60;
      var hs = returnEl("select"), ms = returnEl("select"), ps = returnEl("select");
      hs.id = "returnHour"; ms.id = "returnMinute"; ps.id = "returnPeriod";
      hs.setAttribute("aria-label", timeFormat === "12" ? "Uur terugreis, 1 tot 12" : "Uur terugreis, 00 tot 23");
      ms.setAttribute("aria-label", "Minuten terugreis");
      ps.setAttribute("aria-label", "AM of PM terugreis");
      function option(sel, value, text) {
        var op = returnEl("option", "", text);
        op.value = String(value);
        sel.appendChild(op);
      }
      if (timeFormat === "12") {
        [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].forEach(function (h) { option(hs, h, String(h)); });
        hs.value = String(hour % 12 || 12);
      } else {
        for (var h = 0; h < 24; h++) option(hs, h, pad(h));
        hs.value = String(hour);
      }
      var minutes = {};
      for (var m = 0; m < 60; m += 5) minutes[m] = true;
      minutes[minute] = true;
      Object.keys(minutes).map(Number).sort(function (a, b) { return a - b; }).forEach(function (m) { option(ms, m, pad(m)); });
      ms.value = String(minute);
      option(ps, "AM", "AM"); option(ps, "PM", "PM");
      ps.value = hour < 12 ? "AM" : "PM";
      ps.hidden = timeFormat !== "12";
      picker.appendChild(hs);
      picker.appendChild(returnEl("span", "", ":"));
      picker.appendChild(ms);
      picker.appendChild(ps);
      timeField.appendChild(picker);
      controls.appendChild(timeField);
      card.appendChild(controls);

      function update(id) {
        var nh = Number(hs.value);
        if (timeFormat === "12") {
          nh = nh % 12;
          if (ps.value === "PM") nh += 12;
        }
        ret.date = dateSel.value;
        ret.time = returnClock(nh * 60 + Number(ms.value));
        ret.earlierDefault = false;
        ret.beforeArrival = ret.date === searched.date && !!arrival && toMinUi(ret.time) < toMinUi(arrival);
        if (ret.beforeArrival) {
          ret.time = arrival;
          ret.beforeArrival = false;
          ret.beforeNotice = true;
        } else ret.beforeNotice = false;
        calculate();
        drawReturn();
        if ($(id)) $(id).focus({ preventScroll: true });
      }
      [dateSel, hs, ms, ps].forEach(function (el) {
        el.addEventListener("change", function () { update(el.id); });
      });

      if (ret.earlierDefault) card.appendChild(returnEl("p", "bp-return-note", "Twee uur na aankomst rijdt er geen bus meer terug. Dit is de laatste bus terug na je aankomst."));
      if (ret.beforeNotice) card.appendChild(returnEl("p", "bp-return-note", "De terugreis kan pas beginnen na aankomst van je heenreis."));

      var day = ret.day && !ret.day.localOnly ? ret.day : r;
      var options = (day.options || []).slice();
      if (!r.localOnly) {
        options.sort(function (a, b) {
          var ab = returnBus(a), bb = returnBus(b);
          return toMinUi(ab ? ab.start : a.firstTime) - toMinUi(bb ? bb.start : b.firstTime);
        });
      }

      if (r.reason === "walk" && r.walkingOnly) {
        card.appendChild(returnEl("p", "bp-return-note", "Je bestemming ligt op loopafstand. Je hoeft hiervoor geen bus te nemen."));
      } else if (!chosen) {
        var warning = returnEl("p", "bp-return-note bp-return-warning", options.length && !r.localOnly
          ? "Vanaf " + fmtTime(ret.time) + " is er op deze dag geen geschikte bus meer terug."
          : "Voor deze dag is er geen geschikte busverbinding terug gevonden.");
        warning.id = "returnWarning";
        card.appendChild(warning);
      } else {
        var sum = returnEl("div", "bp-return-summary");
        sum.id = "returnSummary";
        sum.appendChild(returnEl("strong", "", (chosen.localBusApplied ? "± " : "") + fmtTime(chosen.depart) + " – " + fmtTime(chosen.arrive)));
        var detail = "± " + chosen.duration + " min · " + (chosen.transfers ? chosen.transfers + (chosen.transfers === 1 ? " overstap" : " overstappen") : "Rechtstreeks");
        if (chosen.price) detail += " · " + chosen.price + " p.p.";
        sum.appendChild(returnEl("span", "", detail));
        card.appendChild(sum);
      }

      var times = returnEl("div", "bp-return-times");
      times.id = "returnTimes";
      if (r.localOnly) {
        times.appendChild(returnEl("p", "bp-return-note", "De Citybus Kardamena rijdt heen en terug en heeft geen vaste vertrektijden. De getoonde tijden zijn geschat."));
        card.appendChild(times);
      } else if (options.length) {
        times.appendChild(returnEl("h3", "bp-return-sub", "Vertrektijden terug · " + dateLabel(ret.date, E.today().date)));
        var firstBus = returnBus(options[0]);
        var sameStop = options.every(function (o) {
          var b = returnBus(o);
          return b && firstBus && b.board && firstBus.board && b.board.name === firstBus.board.name;
        });
        times.appendChild(returnEl("p", "bp-return-caption", sameStop && firstBus && firstBus.board
          ? "Bus vertrekt vanaf " + firstBus.board.name + ". Tik op een tijd om die terugreis te bekijken."
          : "Tik op een tijd om die terugreis te bekijken."));
        var grid = returnEl("div", "time-grid");
        var lastOption = options[options.length - 1];
        options.forEach(function (o) {
          var bus = returnBus(o);
          var label = (bus && bus.local ? "± " : "") + fmtTime(bus ? bus.start : o.firstTime);
          if (o === lastOption) label += " · laatste";
          var chip = returnEl("button", "time-chip", label);
          chip.type = "button";
          var selected = !!(chosen && (chosen === o || (chosen.firstTime === o.firstTime && chosen.depart === o.depart)));
          if (selected) chip.classList.add("on");
          if (o === lastOption) chip.classList.add("bp-return-lastchip");
          chip.setAttribute("aria-pressed", selected ? "true" : "false");
          chip.setAttribute("data-return-time", o.firstTime);
          if (!possible(o)) {
            chip.disabled = true;
            chip.title = "Deze terugreis begint vóór je aankomst.";
          }
          chip.addEventListener("click", function () {
            ret.time = o.depart;
            ret.earlierDefault = false;
            ret.beforeNotice = false;
            ret.result = day;
            ret.selected = o;
            drawReturn();
            var again = card.querySelector('[data-return-time="' + o.firstTime + '"]');
            if (again) again.focus({ preventScroll: true });
          });
          grid.appendChild(chip);
        });
        times.appendChild(grid);
        var lastBus = returnBus(lastOption);
        var last = returnEl("div", "bp-return-last");
        last.id = "returnLast";
        last.appendChild(returnEl("strong", "", "Laatste bus terug: " + fmtTime(lastBus ? lastBus.start : lastOption.firstTime)));
        var lastText = lastBus && lastBus.board ? "Vanaf " + lastBus.board.name + ". " : "";
        if (lastBus && lastOption.depart !== lastBus.start) lastText += "Begin om " + fmtTime(lastOption.depart) + " met de terugreis, inclusief lopen naar de halte.";
        if (!possible(lastOption)) lastText += (lastText ? " " : "") + "Deze bus vertrekt vóór je aankomst.";
        if (lastText) last.appendChild(returnEl("span", "", lastText.trim()));
        times.appendChild(last);
        card.appendChild(times);
      }

      var context = {
        origin: r.origin || E.place(originalTo.id),
        dest: r.dest || E.place(originalFrom.id)
      };
      var steps = chosen ? chosen.steps : null;
      if (r.reason === "walk" && r.walkingOnly) {
        var w = r.walkingOnly;
        steps = [{ type: "walk", role: "direct", from: w.from, to: w.to,
          start: w.start, end: w.end, min: w.min, meters: w.meters, atStop: !w.min }];
      }
      if (steps) {
        card.appendChild(returnEl("h3", "bp-return-sub bp-return-timeline-title", "Tijdlijn terugreis"));
        var tl = timeline({ steps: steps }, context);
        tl.id = "returnTimeline";
        card.appendChild(tl);
      }
      var map = directionsUrl(context.origin, context.dest, "transit", false);
      if (map) {
        var mapBtn = returnEl("button", "route-btn", "Bekijk terugreis op kaart");
        mapBtn.type = "button";
        mapBtn.id = "returnMap";
        mapBtn.setAttribute("data-map", map);
        mapBtn.addEventListener("click", function () { window.open(map, "_blank", "noopener"); });
        card.appendChild(mapBtn);
      }
      var taxiRes = r;
      if (r.reason !== "walk" && r.reason !== "nisyros" && r.reason !== "same") {
        taxiRes = Object.assign({}, r, { ok: !!chosen, best: chosen, reason: chosen ? "" : (r.reason || "nobus") });
      }
      taxiTip(taxiRes, chosen, card, "return");
    }

    toggle.addEventListener("click", function () {
      ret.open = true;
      drawReturn();
      var close = $("returnClose");
      if (close) close.focus({ preventScroll: true });
    });
    drawReturn();
  }

  function renderResult() {
    var res = state.result;
    var today = E.today().date;
    $("sumFrom").textContent = state.from ? state.from.name : "";
    $("sumTo").textContent = state.to ? state.to.name : "";
    var arrivalSearch = !!(res && res.mode === "arrive");
    $("sumWhen").textContent = "";
    if (arrivalSearch) {
      var datePart = document.createElement("span"), arrivalPart = document.createElement("span");
      datePart.textContent = dateLong(state.date, today);
      arrivalPart.id = "sumArrival";
      arrivalPart.textContent = "Aankomst uiterlijk " + fmtTime(res.arrivalTarget);
      arrivalPart.style.display = "block";
      datePart.style.display = "block";
      $("sumWhen").appendChild(datePart);
      $("sumWhen").appendChild(arrivalPart);
    } else $("sumWhen").textContent = dateLong(state.date, today) + " · " + fmtTime(state.time);
    var body = $("resultBody");
    body.textContent = "";
    if (res && res.reason === "walk" && res.walkingOnly) {
      var w = res.walkingOnly;
      var wc = document.createElement("section");
      wc.className = "card best";
      wc.id = "walkingResult";
      var wh = document.createElement("h2");
      wh.className = "sec-title";
      wh.textContent = "Beste optie: lopen";
      wc.appendChild(wh);
      var wp = document.createElement("p");
      wp.textContent = "Je bestemming ligt op loopafstand. Je hoeft hiervoor geen bus te nemen.";
      wc.appendChild(wp);
      var localDirect = localBusCard(res);
      var wt = timeline({ steps: [{ type: "walk", role: "direct", from: w.from, to: w.to,
        start: w.start, end: w.end, min: w.min, meters: w.meters, atStop: !w.min }] });
      wc.appendChild(wt);
      body.appendChild(wc);
      appendReturn(res, null);
      if (localDirect) body.appendChild(localDirect);
      taxiTip(res, null);
      return;
    }
    if (!res.ok) {
      var msg = {
        "kart-kardamena": "De Citybus Kardamena rijdt heen en terug tussen het centrum van Kardamena en Kardamena's Go Kart. Kies eerst Kardamena als bestemming.",
        "nisyros": "Deze route gaat naar een ander eiland.",
        "same": "Vertrek en bestemming liggen bij dezelfde halte.",
        "noneDay": "Op deze dag rijdt er geen bus op deze route. Kies een andere datum.",
        "noneUseful": "Op deze dag is er geen bruikbare busverbinding naar deze bestemming. Kies een andere datum.",
        "nobus": "Voor deze route is geen busverbinding gevonden."
      }[res.reason] || "Voor deze route is geen busverbinding gevonden.";
      var box = document.createElement("section");
      box.className = "card note";
      box.textContent = msg;
      body.appendChild(box);
      appendReturn(res, null);
      var localNone = localBusCard(res);
      if (localNone) body.appendChild(localNone);
      taxiTip(res, null);
      return;
    }
    var j = null;
    if (state.chosen) {
      res.options.forEach(function (o) { if (o.firstTime === state.chosen) j = o; });
    }
    if (!j && res.best && !state.chosen) j = res.best;
    body.appendChild(bestCard(j, res));
    appendReturn(res, j);
    taxiTip(res, j);
    var localCard = localBusCard(res);
    if (localCard) body.appendChild(localCard);
    else if (res.longWalk) {
      var longCard = document.createElement("section");
      longCard.className = "card note";
      longCard.id = "longWalkNote";
      longCard.textContent = "⚠ Deze route bevat een wandeling van meer dan 30 minuten. Met de beschikbare busverbindingen is geen route met een kortere wandeling gevonden.";
      body.appendChild(longCard);
    }
    if (res.localOnly) {
      var localInfo = document.createElement("section");
      localInfo.className = "card note";
      localInfo.textContent = "De Citybus Kardamena rijdt heen en terug tussen de Mitsis-hotels en Atlantica. De getoonde tijden zijn geschat.";
      body.appendChild(localInfo);
    } else body.appendChild(timesCard(res, j));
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
    if (res.mode === "arrive") {
      var arrivalNote = document.createElement("p");
      arrivalNote.className = "bp-arrival-note";
      arrivalNote.id = "arrivalNote";
      arrivalNote.textContent = "Gezocht op aankomst: uiterlijk " + fmtTime(res.arrivalTarget) + " op je eindbestemming, inclusief het laatste stuk lopen.";
      if (j && j.arrivalMinute > toMinUi(res.arrivalTarget)) {
        h.textContent = res.nextArrival && j.firstTime === res.nextArrival.firstTime ? "Eerstvolgende beschikbare bus" : "Gekozen bus";
      }
      sec.appendChild(arrivalNote);
      if (!j && res.nextArrival) {
        var next = res.nextArrival;
        var warning = document.createElement("p");
        warning.className = "nomore";
        warning.id = "arrivalWarning";
        warning.textContent = "Met de bus ben je helaas niet uiterlijk om " + fmtTime(res.arrivalTarget) + " op je eindbestemming. De eerstvolgende beschikbare bus vertrekt om " + fmtTime(next.firstTime) + " en je komt daarmee om " + fmtTime(next.arrive) + " aan.";
        sec.appendChild(warning);
        var showNext = document.createElement("button");
        showNext.type = "button";
        showNext.className = "bp-next-arrival";
        showNext.id = "showNextArrival";
        showNext.textContent = "Bekijk bus van " + fmtTime(next.firstTime);
        showNext.addEventListener("click", function () {
          state.chosen = next.firstTime;
          renderResult();
        });
        sec.appendChild(showNext);
        return sec;
      }
    }
    if (!j) {
      var p = document.createElement("p");
      p.className = "nomore";
      p.textContent = noMoreText(res) + (res.options.length ? " Hieronder staan de eerdere vertrektijden van deze dag." : "");
      sec.appendChild(p);
      return sec;
    }
    var pr = priceParts(j.price);
    var row = document.createElement("div");
    row.className = "best-row";
    row.innerHTML =
      '<div class="best-col"><strong class="best-time">' + bestTimeHtml(j.depart) + '</strong><span class="best-lbl">Vertrek</span><span class="best-stop">' + esc(j.boardName) + '</span></div>' +
      '<div class="best-mid"><span class="best-dur">± ' + esc(j.duration) + ' min</span><span class="best-bus">' + ICON.bus + '<i></i></span><span class="best-tr">' + (j.transfers ? j.transfers + (j.transfers === 1 ? " overstap" : " overstappen") : "Rechtstreeks") + '</span></div>' +
      '<div class="best-col"><strong class="best-time">' + bestTimeHtml(j.arrive) + '</strong><span class="best-lbl">Aankomst</span><span class="best-stop">' + esc(res.mode === "arrive" && res.dest && res.dest.name ? res.dest.name : j.exitName) + '</span></div>' +
      '<div class="best-price"><strong>' + esc(pr.main) + '</strong><span>' + esc(pr.sub) + '</span></div>';
    sec.appendChild(row);
    if (j.localBusApplied) {
      var cols = row.querySelectorAll(".best-col");
      if (j.steps.some(function (st, ix) { return st.local && ix <= 1; })) {
        cols[0].querySelector(".best-lbl").textContent = "Vertrek (±)";
      }
      var lastBus = j.steps.filter(function (st) { return st.type === "bus"; }).pop();
      if (lastBus && lastBus.local) {
        cols[1].querySelector(".best-lbl").textContent = "Aankomst (±)";
        cols[1].querySelector(".best-stop").textContent = res.dest ? res.dest.name : cols[1].querySelector(".best-stop").textContent;
      }
    }
    return sec;
  }

  function lastTime(res) {
    return res.options.length ? res.options[res.options.length - 1].firstTime : "";
  }
  function noMoreText(res) {
    var last = lastTime(res);
    var txt;
    var laterUnavailable = (res.unavailable || []).length > 0;
    if (last && toMinUi(last) < toMinUi(state.time)) {
      txt = "Na " + fmtTime(state.time) + " rijdt er die dag geen bus meer op deze route. De laatste bus vertrekt om " + fmtTime(last) + ".";
    } else if (last) {
      txt = "Vanaf " + fmtTime(state.time) + " is er die dag geen haalbare busverbinding meer op deze route. De laatste bus vertrekt om " + fmtTime(last) + ".";
    } else {
      txt = "Op deze dag is er geen busverbinding op deze route.";
    }
    if (laterUnavailable && last && (res.unavailable || []).some(function (t) { return toMinUi(t) > toMinUi(last); })) {
      txt = "Vanaf " + fmtTime(state.time) + " is er die dag geen bus meer waarmee je je bestemming bereikt. De laatste aansluitende bus vertrekt om " + fmtTime(last) + ".";
    }
    return txt;
  }
  function toMinUi(t) {
    var p = String(t || "00:00").split(":");
    return Number(p[0]) * 60 + Number(p[1]);
  }
  function timesCard(res, j) {
    var sec = document.createElement("section");
    sec.className = "card times";
    var unavailable = res.unavailable || [];
    var n = res.options.length;
    var h = document.createElement("h2");
    h.className = "sec-title";
    h.textContent = "Alle vertrektijden op deze dag" + (n === 1 ? " — enige bus" : " (" + n + " bussen)");
    sec.appendChild(h);
    if (!n) {
      var none = document.createElement("p");
      none.className = "nomore";
      none.textContent = "Op deze dag is er geen busverbinding op deze route.";
      sec.appendChild(none);
    }
    var intro = document.createElement("p");
    intro.className = "times-intro";
    intro.textContent = (res.boardName ? "Vertrektijden vanaf bushalte " + res.boardName.replace(/^bushaltes+/i, "") + ". " : "") + "Tik op een tijd om die reis te bekijken.";
    if (n) sec.appendChild(intro);
    if (!state.result.best && j) {
      var late = document.createElement("p");
      late.className = "times-late";
      late.textContent = noMoreText(res);
      if (res.mode === "arrive" && res.nextArrival) {
        late.textContent = "Er komt geen bus uiterlijk om " + fmtTime(res.arrivalTarget) + " aan. De eerstvolgende beschikbare bus vertrekt om " + fmtTime(res.nextArrival.firstTime) + "; je komt daarmee om " + fmtTime(res.nextArrival.arrive) + " aan.";
      }
      sec.appendChild(late);
    }
    var grid = document.createElement("div");
    grid.className = "time-grid";
    var items = res.options.map(function (o) { return { time: o.firstTime, ok: true }; })
      .concat(unavailable.map(function (t) { return { time: t, ok: false }; }))
      .sort(function (a, b) { return toMinUi(a.time) - toMinUi(b.time); });
    items.forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      var selected = j && o.time === j.firstTime;
      b.className = "time-chip" + (selected ? " on" : "") + (!o.ok ? " unavailable" : "");
      b.setAttribute("data-time", o.time);
      b.setAttribute("aria-pressed", selected ? "true" : "false");
      b.textContent = fmtTime(o.time);
      if (!o.ok) {
        b.disabled = true;
        b.title = "Geen aansluiting naar je bestemming";
        b.setAttribute("aria-label", fmtTime(o.time) + ": geen aansluiting naar je bestemming");
      } else {
        b.addEventListener("click", function () {
          state.chosen = o.time;
          renderResult();
        });
      }
      grid.appendChild(b);
    });
    if (items.length) sec.appendChild(grid);
    if (unavailable.length) {
      var un = document.createElement("p");
      un.className = "times-intro";
      un.style.marginTop = "8px";
      un.textContent = "Doorgestreepte tijden: met deze bus is er die dag geen aansluiting naar je bestemming.";
      sec.appendChild(un);
    }
    if (n) {
      var last = document.createElement("p");
      last.className = "times-last";
      var dayTimes = res.options.map(function (o) { return o.firstTime; }).sort(function (a, b) { return toMinUi(a) - toMinUi(b); });
      var later = unavailable.some(function (t) { return toMinUi(t) > toMinUi(lastTime(res)); });
      last.textContent = "Eerste bus: " + fmtTime(dayTimes[0]) + " · Laatste bus: " + fmtTime(dayTimes[dayTimes.length - 1]);
      if (later) last.textContent += " — met latere bussen is er die dag geen aansluiting meer naar je bestemming";
      sec.appendChild(last);
    }
    return sec;
  }

  function timeline(j, returnContext) {
    var routeContext = returnContext || state.result;
    var ol = document.createElement("ol");
    ol.className = "tl";
    j.steps.forEach(function (s, idx) {
      var li = document.createElement("li");
      li.className = "tl-step tl-" + s.type;
      if (s.type === "walk") {
        li.setAttribute("data-from", JSON.stringify(s.from));
        li.setAttribute("data-to", JSON.stringify(s.to));
      }
      var icon = document.createElement("span");
      icon.className = "tl-ico";
      icon.innerHTML = ICON[s.type];
      li.appendChild(icon);
      var txt = document.createElement("div");
      txt.className = "tl-txt";
      var t1 = document.createElement("p");
      t1.className = "tl-time";
      t1.textContent = (s.local || s.localEstimate ? "± " : "") + fmtTime(s.start) + " – " + fmtTime(s.end);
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
        var fromName = s.from && s.from.name ? s.from.name : "";
        var toName = s.to && s.to.name ? s.to.name : "";
        var stopName = function (n) { return /^bushalte\b/i.test(n) || /^Langs de busroute\b/i.test(n) ? n : "bushalte " + n; };
        if (s.atStop) {
          t1.textContent = fmtTime(s.start);
          if (s.role === "end") {
            t2.textContent = "Je bestemming ligt bij de bushalte";
            t3.textContent = "Stap uit bij " + stopName(fromName || toName);
          } else {
            t2.textContent = "Je vertrekpunt ligt bij de bushalte";
            t3.textContent = "Stap in bij " + stopName(toName || fromName);
          }
        } else {
          t2.textContent = s.min + " min lopen (" + s.meters + " m)";
          if (s.role === "direct") t3.textContent = "Van " + fromName + " naar " + toName;
          else if (s.role === "end") t3.textContent = "Vanaf " + stopName(fromName) + " naar " + (toName || "je bestemming");
          else if (s.role === "transfer") t3.textContent = "Vanaf " + stopName(fromName) + " naar " + stopName(toName || "de volgende halte");
          else t3.textContent = "Vanaf " + (fromName || "je vertrekpunt") + " naar " + stopName(toName);
        }
        pill.textContent = "Lopen";
        var walkFrom = s.from, walkTo = s.to;
        if (idx === 0 && state.result && validPoint(routeContext.origin)) walkFrom = routeContext.origin;
        if (idx === j.steps.length - 1 && state.result && validPoint(routeContext.dest)) walkTo = routeContext.dest;
        if (!validPoint(walkFrom)) {
          for (var pi = idx - 1; pi >= 0; pi--) if (j.steps[pi].type === "bus") { walkFrom = j.steps[pi].exit; break; }
        }
        if (!validPoint(walkTo)) {
          for (var ni = idx + 1; ni < j.steps.length; ni++) if (j.steps[ni].type === "bus") { walkTo = j.steps[ni].board; break; }
        }
        pill.setAttribute("href", walkUrl(walkTo, walkFrom, idx === 0 && !returnContext && !!(state.from && state.from.geo)));
        pill.setAttribute("aria-label", "Looproute naar " + (toName || "bestemming") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      } else if (s.type === "bus") {
        t2.textContent = s.label + (s.dir ? " (richting " + s.dir + ")" : "");
        t3.textContent = "Ritduur: " + (s.rideLabel || s.min) + " min · Stap in bij " + (s.board ? s.board.name : "");
        if (s.local) t3.textContent += ". Stap uit bij " + s.exit.name + ". De Citybus rijdt heen en terug; wachttijd kan de aankomst verschuiven.";
        if (s.board && /^pv-wave-/.test(s.board.id || "")) t3.textContent += ". Ga op een veilige plek langs de route staan en zwaai op tijd duidelijk.";
        if (s.exit && /^pv-wave-/.test(s.exit.id || "")) t3.textContent += ". Vraag de chauffeur of je onderweg op een veilige plek kunt uitstappen: " + s.exit.name + ".";
        pill.textContent = s.local ? "Citybus" : s.label;
        var board = s.board, exit = s.exit;
        if (!validPoint(board) && idx > 0) board = j.steps[idx - 1].to || j.steps[idx - 1].at;
        if (!validPoint(exit) && idx + 1 < j.steps.length) exit = j.steps[idx + 1].from;
        pill.setAttribute("href", directionsUrl(board, exit, "driving", false));
        pill.setAttribute("aria-label", "Busroute van " + (board ? board.name : "de opstaphalte") + " naar " + (exit ? exit.name : "de uitstaphalte") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      } else {
        t2.textContent = s.min + " min overstaptijd";
        t3.textContent = "Bij " + (s.at ? s.at.name : "de overstaphalte");
        pill.textContent = "Overstappen";
        var transferFrom = s.from, transferTo = s.at;
        for (var ti = idx - 1; ti >= 0; ti--) if (j.steps[ti].type === "bus") { if (!validPoint(transferFrom)) transferFrom = j.steps[ti].exit; break; }
        for (var tj = idx + 1; tj < j.steps.length; tj++) if (j.steps[tj].type === "bus") { if (!validPoint(transferTo)) transferTo = j.steps[tj].board; break; }
        pill.setAttribute("href", walkUrl(transferTo, transferFrom, false));
        pill.setAttribute("aria-label", "Looproute voor de overstap van " + (transferFrom ? transferFrom.name : "de aankomsthalte") + " naar " + (transferTo ? transferTo.name : "de volgende opstaphalte") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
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
    if (picking) closePicker();
    if (!d.id || !E) return;
    var which = d.step === 2 ? "to" : "from";
    setPlace(which, { id: d.id, name: E.name(d.id) || d.name });
    if (!resultScreen.hidden) backToStart();
  });

  if (window.HKPreviewBus) boot();
  else window.addEventListener("load", boot);
})();
