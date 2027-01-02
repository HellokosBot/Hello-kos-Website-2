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
    if (!gps && !validPoint(from)) gps = true;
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
    var toggle = $("timeFormatToggle");
    if (toggle) {
      toggle.textContent = twelve ? "AM·PM" : "24u";
      toggle.setAttribute("aria-pressed", twelve ? "true" : "false");
      var action = twelve ? "24-uurs tijdweergave" : "AM/PM-tijdweergave";
      toggle.setAttribute("aria-label", (twelve ? "AM/PM" : "24u") + ". Wisselen naar " + action);
      toggle.title = "Wisselen naar " + action;
    }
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
  $("timeFormatToggle").addEventListener("click", function () {
    changeTimeFormat(timeFormat === "12" ? "24" : "12", true);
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
    state.timesOpen = false;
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
        (c.first ? "Het is " + fmtDuration(c.first) + " lopen naar de opstaphalte. " : "") +
        (c.last ? "Vanaf de uitstaphalte is het nog " + fmtDuration(c.last) + " lopen" +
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

  function renderResult() {
    var res = state.result;
    var today = E.today().date;
    $("sumFrom").textContent = state.from ? state.from.name : "";
    $("sumTo").textContent = state.to ? state.to.name : "";
    var arrivalSearch = !!(res && res.mode === "arrive");
    $("sumWhen").textContent = "";
    if (arrivalSearch) {
      var datePart = document.createElement("span"), arrivalPart = document.createElement("span");
      datePart.textContent = dateLabel(state.date, today);
      arrivalPart.id = "sumArrival";
      arrivalPart.textContent = " · Aankomst uiterlijk " + fmtTime(res.arrivalTarget);
      arrivalPart.style.display = "inline";
      datePart.style.display = "inline";
      $("sumWhen").appendChild(datePart);
      $("sumWhen").appendChild(arrivalPart);
    } else $("sumWhen").textContent = dateLabel(state.date, today) + " · " + fmtTime(state.time);
    var body = $("resultBody");
    body.textContent = "";
    if (res && res.reason === "walk" && res.walkingOnly) {
      var w = res.walkingOnly;
      var wc = document.createElement("section");
      wc.className = "card best";
      wc.id = "walkingResult";
      var wh = document.createElement("h2");
      wh.className = "sec-title";
      wh.textContent = "Te voet";
      wc.appendChild(wh);
      var localDirect = localBusCard(res);
      var wt = timeline({ steps: [{ type: "walk", role: "direct", from: w.from, to: w.to,
        start: w.start, end: w.end, min: w.min, meters: w.meters, atStop: !w.min }] });
      wc.appendChild(wt);
      body.appendChild(wc);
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
    var journeyCard = bestCard(j, res);
    body.appendChild(journeyCard);
    if (!res.localOnly && (res.options.length || (res.unavailable || []).length)) journeyCard.appendChild(timesCard(res, j));
    if (j) {
      var timelineCard = document.createElement("section");
      timelineCard.className = "card v14-timeline";
      timelineCard.appendChild(timeline(j));
      body.appendChild(timelineCard);
    }
    taxiTip(res, j);
    var localCard = localBusCard(res);
    if (localCard) body.appendChild(localCard);
    if (res.localOnly) {
      var localInfo = document.createElement("section");
      localInfo.className = "card note";
      localInfo.textContent = "De Citybus Kardamena rijdt heen en terug. De tijden zijn geschat.";
      body.appendChild(localInfo);
    }
  }

  function fmtDuration(value) {
    var n = Math.max(0, Math.round(Number(value) || 0));
    if (n < 60) return n + " min";
    return Math.floor(n / 60) + " uur" + (n % 60 ? " " + (n % 60) + " min" : "");
  }

  function totalFare(j) {
    var prices = (j.steps || []).filter(function (s) {
      return s.type === "bus" && s.price && /€/.test(String(s.price));
    }).map(function (s) { return String(s.price).trim(); });
    if (!prices.length && j.price) prices = String(j.price).split(/\s+\+\s+/);
    if (!prices.length) return "";
    if (prices.length === 1) return prices[0];
    var low = 0, high = 0, approx = false;
    function num(v) { return Number(String(v).replace(",", ".")); }
    for (var i = 0; i < prices.length; i++) {
      var m = /^(?:(ca\.|circa|approx\.|ca|ungefähr|yaklaşık|aprox\.)\s*)?€?\s*(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(?:€\s*)?(\d+(?:[.,]\d+)?))?\s*€?$/i.exec(prices[i]);
      if (!m) return "";
      approx = approx || !!m[1] || !!m[3];
      low += num(m[2]);
      high += num(m[3] || m[2]);
    }
    if (approx) return "ca. € " + Math.max(1, Math.round((low + high) / 2));
    var total = Math.round(low * 100) / 100;
    return "€ " + (total % 1 === 0 ? String(total) : total.toFixed(2).replace(".", ","));
  }

  function bestCard(j, res) {
    var sec = document.createElement("section");
    sec.className = "card best";
    var h = document.createElement("h2");
    h.className = "sec-title";
    h.textContent = "Je busreis";
    if (!j) sec.appendChild(h);
    if (res.mode === "arrive") {
      var arrivalNote = document.createElement("p");
      arrivalNote.className = "bp-arrival-note";
      arrivalNote.id = "arrivalNote";
      arrivalNote.hidden = true;
      arrivalNote.textContent = "Aankomst uiterlijk " + fmtTime(res.arrivalTarget) + ", inclusief lopen.";
      if (j && j.arrivalMinute > toMinUi(res.arrivalTarget)) {
        h.textContent = res.nextArrival && j.firstTime === res.nextArrival.firstTime ? "Eerstvolgende beschikbare bus" : "Gekozen bus";
        sec.appendChild(h);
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
      p.textContent = noMoreText(res);
      sec.appendChild(p);
      return sec;
    }
    var row = document.createElement("div");
    row.className = "best-row";
    var meta = [(Number(j.duration) >= 60 ? "" : "± ") + fmtDuration(j.duration), j.transfers ? j.transfers + "× overstappen" : "Rechtstreeks"];
    var fare = totalFare(j);
    var fareHtml = fare ? '<span class="best-fare"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V6z"/><path d="M15 9v1m0 4v1"/></svg><span class="best-fare-label">Prijs: </span>' + esc(fare + " p.p.") + '</span>' : "";
    row.innerHTML =
      '<div class="best-col"><span class="best-lbl">Vertrek</span><strong class="best-time">' + bestTimeHtml(j.depart) + '</strong></div>' +
      '<div class="best-mid" aria-hidden="true">→</div>' +
      '<div class="best-col"><span class="best-lbl">Aankomst</span><strong class="best-time">' + bestTimeHtml(j.arrive) + '</strong></div>' +
      '<div class="best-meta"><span class="best-details">' + esc(meta.join(" · ")) + '</span>' + fareHtml + '</div>';
    sec.appendChild(row);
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
    sec.className = "times v15-times";
    sec.id = "dayTimes";
    var unavailable = res.unavailable || [];
    var n = res.options.length;
    var h = document.createElement("h2");
    h.className = "sec-title";
    h.textContent = "Alle vertrektijden (" + n + ")";
    sec.appendChild(h);
    if (!n) {
      var none = document.createElement("p");
      none.className = "nomore";
      none.textContent = "Op deze dag is er geen busverbinding op deze route.";
      sec.appendChild(none);
    }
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
      last.textContent = "Eerste " + fmtTime(dayTimes[0]) + " · Laatste " + fmtTime(dayTimes[dayTimes.length - 1]);
      sec.appendChild(last);
      if (later) {
        var laterNote = document.createElement("p");
        laterNote.className = "times-intro";
        laterNote.textContent = "Met latere bussen is er die dag geen aansluiting meer naar je bestemming.";
        sec.appendChild(laterNote);
      }
    }
    return sec;
  }

  function writeTimelineText(el, text) {
    var parts = String(text).split(" ");
    parts.forEach(function (part, i) {
      if (i) el.appendChild(document.createTextNode(" "));
      if (part.indexOf("-") > 0 && part.length <= 19) {
        var word = document.createElement("b");
        word.className = "tl-nowrap";
        word.textContent = part;
        el.appendChild(word);
      } else el.appendChild(document.createTextNode(part));
    });
  }
  function stepSpan(text) {
    var span = document.createElement("span");
    writeTimelineText(span, text);
    return span;
  }
  var TL_STOP_NAMES = [
    [36.8913, 27.28779, "Kos-stad", "Kos-stad (KTEL-busstation)"],
    [36.801237, 27.091297, "Luchthaven", "Luchthaven Kos (KTEL-bushalte)"],
    [36.783663, 27.143016, "Kardamena", "Kardamena (KTEL-eindhalte)"],
    [36.889437, 27.183312, "Tigaki", "Tigaki (KTEL-bushalte in het centrum)"],
    [36.846113, 27.204109, "Zia", "Zia (KTEL-eindhalte)"],
    [36.850437, 27.076437, "Mastichari", "Mastichari (KTEL-bushalte)"],
    [36.807938, 27.095672, "Antimachia", "Antimachia (KTEL-bushalte bij de molen)"],
    [36.845863, 27.159984, "Pyli", "Pyli (KTEL-bushalte)"],
    [36.783838, 27.143203, "Kardamena", "Kardamena (Citybus-halte centrum)"],
    [36.8811889, 27.3404101, "Psalidi", "Psalidi (stadsbushalte)"],
    [36.8594905, 27.3524562, "Agios Fokas", "Agios Fokas (stadsbushalte)"],
    [36.9092273, 27.2797512, "Lambi", "Lambi (stadsbushalte)"],
    [36.8825518, 27.26984, "Platani", "Platani (stadsbushalte)"],
    [36.8756656, 27.2571585, "Asklepion", "Asklepion (stadsbushalte)"],
    [36.895314, 27.250698, "Pigadaki", "Pigadaki (stadsbushalte)"],
    [36.890012, 27.241406, "Fokalia", "Fokalia (stadsbushalte)"],
    [36.880937, 27.278861, "Ampavris", "Ampavris (stadsbushalte)"],
  ];

  function timelineStopName(p) {
    if (!p) return "";
    var name = p.name || "";
    if (validPoint(p)) {
      for (var i = 0; i < TL_STOP_NAMES.length; i++) {
        var entry = TL_STOP_NAMES[i];
        if (entry[2].toLowerCase() === name.toLowerCase() &&
            Math.abs(Number(p.lat) - entry[0]) < 0.00002 &&
            Math.abs(Number(p.lng) - entry[1]) < 0.00002) return entry[3];
      }
    }
    return name;
  }
  function timelineDistance(a, b) {
    if (!validPoint(a) || !validPoint(b)) return null;
    var rad = Math.PI / 180;
    var dlat = (Number(b.lat) - Number(a.lat)) * rad;
    var dlng = (Number(b.lng) - Number(a.lng)) * rad;
    var x = Math.sin(dlat / 2) * Math.sin(dlat / 2) +
      Math.cos(Number(a.lat) * rad) * Math.cos(Number(b.lat) * rad) *
      Math.sin(dlng / 2) * Math.sin(dlng / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(Math.max(0, 1 - x)));
  }
  function timelineSeparate(a, b) {
    var d = timelineDistance(a, b);
    return d != null && d >= 1;
  }
  function timelineClock(t, delta) {
    var m = /^(\d{1,2}):(\d{2})$/.exec(String(t || ""));
    if (!m) return t;
    var n = ((Number(m[1]) * 60 + Number(m[2]) + delta) % 1440 + 1440) % 1440;
    return pad(Math.floor(n / 60)) + ":" + pad(n % 60);
  }
  function completeTimeline(j, ctx) {
    if (!ctx || !j.steps.some(function (s) { return s.type === "bus"; })) return j;
    var list = j.steps.map(function (s) { return Object.assign({}, s); });
    function makeWalk(a, b, role, time, before) {
      var d = timelineDistance(a, b) || 0;
      var mins = Math.max(1, Math.round(d * 1.3 / 80));
      return { type: "walk", role: role, transfer: role === "transfer", from: a, to: b,
        start: before ? timelineClock(time, -mins) : time,
        end: before ? time : timelineClock(time, mins),
        min: mins, meters: Math.round(d * 1.3), atStop: false };
    }
    var firstBus = list.findIndex(function (s) { return s.type === "bus"; });
    if (firstBus === 0 && timelineSeparate(ctx.origin, list[0].board)) {
      list.unshift(makeWalk(ctx.origin, list[0].board, "start", list[0].start, true));
    }
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      if (s.type === "walk") {
        var a = i === 0 && validPoint(ctx.origin) ? ctx.origin : s.from;
        var b = i === list.length - 1 && validPoint(ctx.dest) ? ctx.dest : s.to;
        if (s.atStop && timelineSeparate(a, b)) {
          var d = timelineDistance(a, b);
          s.atStop = false;
          s.min = Math.max(1, Math.round(d * 1.3 / 80));
          s.meters = Math.round(d * 1.3);
        }
      }
    }
    var out = [], previousBus = null, walked = false;
    list.forEach(function (s) {
      if (s.type === "bus") {
        if (previousBus && !walked && timelineSeparate(previousBus.exit, s.board)) {
          out.push(makeWalk(previousBus.exit, s.board, "transfer", previousBus.end, false));
        }
        previousBus = s;
        walked = false;
      } else if (s.type === "walk") walked = true;
      out.push(s);
    });
    if (out.length && out[out.length - 1].type === "bus") {
      var last = out[out.length - 1];
      if (timelineSeparate(last.exit, ctx.dest)) out.push(makeWalk(last.exit, ctx.dest, "end", last.end, false));
    }
    return Object.assign({}, j, { steps: out });
  }
  function stopLocationRow(label, point, bus) {
    var originalName = point && point.name ? point.name : "bushalte";
    var name = timelineStopName(point) || originalName;
    var location = point;
    if (!validPoint(location) && point && point.id && E && E.place) {
      var known = E.place(point.id);
      if (validPoint(known)) location = known;
    }
    var url;
    if (validPoint(location)) {
      var coords = Number(location.lat) + "," + Number(location.lng);
      url = isIOS() ? "https://maps.apple.com/?ll=" + coords + "&q=" + encodeURIComponent(name) :
        "https://www.google.com/maps/search/?api=1&query=" + coords;
    } else {
      var query = encodeURIComponent(name + ", Kos, Greece");
      url = isIOS() ? "https://maps.apple.com/?q=" + query :
        "https://www.google.com/maps/search/?api=1&query=" + query;
    }
    var row = document.createElement("span");
    row.className = "tl-stop-row";
    var text = document.createElement("span");
    text.className = "tl-stop-name";
    writeTimelineText(text, label + ": " + (point ? name : ""));
    var a = document.createElement("a");
    a.className = "pill tl-stop-link";
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("data-map", url);
    a.setAttribute("aria-label", "Locatie van halte " + name + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
    var pin = document.createElement("span");
    pin.className = "tl-stop-pin";
    pin.setAttribute("aria-hidden", "true");
    pin.textContent = "📍";
    a.appendChild(pin);
    a.appendChild(document.createTextNode("Halte"));
    row.appendChild(text);
    row.appendChild(a);
    return row;
  }

  function timeline(j) {
    var routeContext = state.result;
    j = completeTimeline(j, routeContext);
    var ol = document.createElement("ol");
    ol.className = "tl";
    j.steps.forEach(function (s, idx) {
      // Een stap zonder loopafstand staat al bij het in- of uitstappen.
      if (s.type === "walk" && s.atStop && j.steps.length > 1) return;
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
      var pill = document.createElement("a");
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
          t2.textContent = fmtDuration(s.min) + " lopen";
          if (s.role === "direct") t3.textContent = "Naar " + (toName || "je bestemming");
          else if (s.role === "end") t3.textContent = "Naar " + (toName || "je bestemming");
          else t3.textContent = "Naar " + stopName(toName || "de volgende halte");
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
        pill.setAttribute("href", walkUrl(walkTo, walkFrom, idx === 0 && !!(state.from && state.from.geo)));
        if (!s.atStop) {
          var walkingStart = walkFrom || s.from, walkingEnd = walkTo || s.to;
          var startLabel = walkingStart && walkingStart.name ? (s.role === "start" || s.role === "direct" ? walkingStart.name : timelineStopName(walkingStart)) : fromName;
          var endLabel = walkingEnd && walkingEnd.name ? (s.role === "end" || s.role === "direct" ? walkingEnd.name : timelineStopName(walkingEnd)) : toName;
          if (s.role === "end" || s.role === "transfer") startLabel = stopName(startLabel);
          if (s.role !== "end" && s.role !== "direct") endLabel = stopName(endLabel);
          if (s.role === "end" || s.role === "transfer") {
            if (startLabel.indexOf("bushalte ") === 0 && /KTEL|Citybus|stadsbus/i.test(startLabel)) startLabel = startLabel.slice(9);
          }
          if (s.role !== "end" && s.role !== "direct") {
            if (endLabel.indexOf("bushalte ") === 0 && /KTEL|Citybus|stadsbus/i.test(endLabel)) endLabel = endLabel.slice(9);
          }
          t3.textContent = "";
          if (startLabel) t3.appendChild(stepSpan("Van " + startLabel));
          t3.appendChild(stepSpan((startLabel ? "naar " : "Naar ") + (endLabel || "je bestemming")));
        }
        pill.setAttribute("aria-label", "Looproute naar " + (toName || "bestemming") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      } else if (s.type === "bus") {
        t2.textContent = s.label + (s.dir ? " richting " + s.dir : "");
        t3.appendChild(stopLocationRow("Instappen", s.board, s));
        if (s.exit) t3.appendChild(stopLocationRow("Uitstappen", s.exit, s));
        if (s.board && /^pv-wave-/.test(s.board.id || "")) t3.appendChild(stepSpan("Wacht op een veilige plek en zwaai naar de bus."));
        if (s.exit && /^pv-wave-/.test(s.exit.id || "")) t3.appendChild(stepSpan("Vraag de chauffeur of je hier veilig kunt uitstappen."));
        var board = s.board, exit = s.exit;
        if (!validPoint(board) && idx > 0) board = j.steps[idx - 1].to || j.steps[idx - 1].at;
        if (!validPoint(exit) && idx + 1 < j.steps.length) exit = j.steps[idx + 1].from;
        pill.setAttribute("href", directionsUrl(board, exit, "driving", false));
        pill.setAttribute("aria-label", "Busroute van " + (board ? board.name : "de opstaphalte") + " naar " + (exit ? exit.name : "de uitstaphalte") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      } else {
        t2.textContent = fmtDuration(s.min) + " overstaptijd";
        t3.textContent = "Bij " + (s.at ? timelineStopName(s.at) : "de overstaphalte");
        pill.textContent = "Overstappen";
        var transferFrom = s.from, transferTo = s.at;
        for (var ti = idx - 1; ti >= 0; ti--) if (j.steps[ti].type === "bus") { if (!validPoint(transferFrom)) transferFrom = j.steps[ti].exit; break; }
        for (var tj = idx + 1; tj < j.steps.length; tj++) if (j.steps[tj].type === "bus") { if (!validPoint(transferTo)) transferTo = j.steps[tj].board; break; }
        pill.setAttribute("href", walkUrl(transferTo, transferFrom, false));
        pill.setAttribute("aria-label", "Looproute voor de overstap van " + (transferFrom ? transferFrom.name : "de aankomsthalte") + " naar " + (transferTo ? transferTo.name : "de volgende opstaphalte") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      }
      if (s.type === "walk" && !s.atStop) {
        li.removeChild(icon);
        var inlineWalk = document.createElement("span");
        inlineWalk.className = "tl-walk-inline";
        inlineWalk.setAttribute("aria-hidden", "true");
        inlineWalk.innerHTML = ICON.walk;
        t2.insertBefore(inlineWalk, t2.firstChild);
        t3.textContent = "";
        txt.removeChild(t1);
        txt.appendChild(t2);
        txt.appendChild(t1);
        t1.className = "tl-sub tl-walk-time";
      } else if (s.type === "transfer") {
        icon.className = "tl-ico tl-transfer-ico";
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></svg>';
        txt.appendChild(t2);
      } else if (s.type === "walk") {
        // Lopen verbindt de plekken.
        li.removeChild(icon);
        txt.appendChild(t2);
        txt.appendChild(t3);
      } else {
        txt.appendChild(t2);
        txt.appendChild(t3);
      }
      li.appendChild(txt);
      var href = pill.getAttribute("href");
      if (href) {
        pill.setAttribute("href", href);
        pill.setAttribute("target", "_blank");
        pill.setAttribute("rel", "noopener");
      } else {
        var disabledPill = document.createElement("button");
        disabledPill.className = pill.className;
        disabledPill.type = "button";
        disabledPill.disabled = true;
        disabledPill.textContent = pill.textContent;
        pill = disabledPill;
      }
      pill.setAttribute("data-map", href || "");
      if (s.type === "walk") li.appendChild(pill);
      if (s.type === "transfer") {
        var transferInfo = document.createElement("span");
        transferInfo.className = "pill tl-transfer-info";
        transferInfo.textContent = "Overstap";
        li.appendChild(transferInfo);
      }
      var exitItem = null;
      if (s.type === "bus") {
        var stopRows = t3.querySelectorAll(".tl-stop-row");
        var boardRow = stopRows[0], exitRow = stopRows[1];
        if (boardRow) li.appendChild(boardRow.querySelector(".tl-stop-link"));
        if (exitRow) {
          exitItem = document.createElement("li");
          exitItem.className = "tl-step tl-exit";
          var exitIcon = document.createElement("span");
          exitIcon.className = "tl-ico tl-exit-ico";
          exitIcon.setAttribute("aria-hidden", "true");
          var exitText = document.createElement("div");
          exitText.className = "tl-txt tl-exit-txt";
          exitItem.appendChild(exitIcon);
          exitItem.appendChild(exitText);
          exitItem.appendChild(exitRow.querySelector(".tl-stop-link"));
          var exitLine = document.createElement("p");
          exitLine.className = "tl-sub";
          exitLine.appendChild(exitRow);
          exitText.appendChild(exitLine);
          if (s.exit && /^pv-wave-/.test(s.exit.id || "")) {
            Array.prototype.forEach.call(Array.prototype.slice.call(t3.children), function (child) {
              if (child.textContent === "Vraag de chauffeur of je hier veilig kunt uitstappen.") {
                var note = document.createElement("p");
                note.className = "tl-sub";
                note.textContent = child.textContent;
                exitText.appendChild(note);
                t3.removeChild(child);
              }
            });
          }
        }
      }
      ol.appendChild(li);
      if (exitItem) ol.appendChild(exitItem);
    });
    if (ol.firstElementChild && j.steps.length) {
      var lastStep = j.steps[j.steps.length - 1];
      var destination = routeContext && routeContext.dest;
      if (!destination) destination = lastStep.type === "bus" ? lastStep.exit : (lastStep.to || lastStep.at);
      var destinationName = state.to && state.to.name ? state.to.name : (destination && destination.name ? destination.name : "Bestemming");
      var arrival = j.arrive || lastStep.end;
      var endItem = document.createElement("li");
      endItem.className = "tl-step tl-destination";
      var endIcon = document.createElement("span");
      endIcon.className = "tl-ico tl-destination-ico";
      endIcon.setAttribute("aria-hidden", "true");
      endIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h2v2h11l-2.5 4L19 12H8v10H6V2z"/></svg>';
      var endText = document.createElement("div");
      endText.className = "tl-txt";
      var endTime = document.createElement("p");
      endTime.className = "tl-time";
      endTime.textContent = (lastStep.local || lastStep.localEstimate ? "± " : "") + fmtTime(arrival);
      var endName = document.createElement("p");
      endName.className = "tl-main";
      endName.textContent = "Bestemming: " + destinationName;
      endText.appendChild(endTime);
      endText.appendChild(endName);
      var endPoint = destination;
      if (!validPoint(endPoint) && state.to && state.to.geo && validPoint({ lat: state.to.lat, lng: state.to.lng })) endPoint = state.to;
      if (!validPoint(endPoint) && state.to && state.to.id && E && E.place) endPoint = E.place(state.to.id);
      var endUrl;
      if (validPoint(endPoint)) {
        var endCoords = Number(endPoint.lat) + "," + Number(endPoint.lng);
        endUrl = isIOS() ? "https://maps.apple.com/?ll=" + endCoords + "&q=" + encodeURIComponent(destinationName) :
          "https://www.google.com/maps/search/?api=1&query=" + endCoords;
      } else {
        var endQuery = encodeURIComponent(destinationName + ", Kos, Greece");
        endUrl = isIOS() ? "https://maps.apple.com/?q=" + endQuery :
          "https://www.google.com/maps/search/?api=1&query=" + endQuery;
      }
      var endLink = document.createElement("a");
      endLink.className = "pill tl-destination-link";
      endLink.href = endUrl;
      endLink.target = "_blank";
      endLink.rel = "noopener";
      endLink.setAttribute("data-map", endUrl);
      endLink.setAttribute("aria-label", "Locatie van " + destinationName + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      var endPin = document.createElement("span");
      endPin.className = "tl-destination-pin";
      endPin.setAttribute("aria-hidden", "true");
      endPin.textContent = "📍";
      endLink.appendChild(endPin);
      endLink.appendChild(document.createTextNode("Locatie"));
      endItem.appendChild(endIcon);
      endItem.appendChild(endText);
      endItem.appendChild(endLink);
      ol.appendChild(endItem);

      var firstStep = j.steps[0];
      if (firstStep.type === "walk" && ol.firstElementChild.classList.contains("tl-walk")) {
        var origin = routeContext && routeContext.origin ? routeContext.origin : firstStep.from;
        var originName = state.from && state.from.name ? state.from.name : (origin && origin.name ? origin.name : "Vertrekpunt");
        var startItem = document.createElement("li");
        startItem.className = "tl-step tl-origin";
        var startIcon = document.createElement("span");
        startIcon.className = "tl-ico tl-origin-ico";
        startIcon.setAttribute("aria-hidden", "true");
        var startText = document.createElement("div");
        startText.className = "tl-txt";
        var startTime = document.createElement("p");
        startTime.className = "tl-time";
        startTime.textContent = (firstStep.local || firstStep.localEstimate ? "± " : "") + fmtTime(firstStep.start);
        var startName = document.createElement("p");
        startName.className = "tl-main";
        startName.textContent = originName;
        startText.appendChild(startTime);
        startText.appendChild(startName);
        startItem.appendChild(startIcon);
        startItem.appendChild(startText);
        var startPoint = origin;
        if (!validPoint(startPoint) && state.from && validPoint(state.from)) startPoint = state.from;
        if (!validPoint(startPoint) && state.from && state.from.id && E && E.place) startPoint = E.place(state.from.id);
        if (!validPoint(startPoint)) startPoint = firstStep.from;
        var startUrl;
        if (validPoint(startPoint)) {
          var startCoords = Number(startPoint.lat) + "," + Number(startPoint.lng);
          startUrl = isIOS() ? "https://maps.apple.com/?ll=" + startCoords + "&q=" + encodeURIComponent(originName) :
            "https://www.google.com/maps/search/?api=1&query=" + startCoords;
        } else {
          var startQuery = encodeURIComponent(originName + ", Kos, Greece");
          startUrl = isIOS() ? "https://maps.apple.com/?q=" + startQuery :
            "https://www.google.com/maps/search/?api=1&query=" + startQuery;
        }
        var startLink = endLink.cloneNode(true);
        startLink.className = "pill tl-origin-link";
        startLink.href = startUrl;
        startLink.target = "_blank";
        startLink.rel = "noopener";
        startLink.setAttribute("data-map", startUrl);
        startLink.setAttribute("aria-label", "Startpunt " + originName + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
        startLink.lastChild.textContent = "Start";
        startItem.appendChild(startLink);
        ol.insertBefore(startItem, ol.firstElementChild);
      }

      var items = Array.prototype.slice.call(ol.children);
      items.forEach(function (item, index) {
        var next = items[index + 1], prev = items[index - 1];
        if (next) item.classList.add(item.classList.contains("tl-bus") ? "tl-out-bus" : "tl-out-walk");
        if (prev) item.classList.add(prev.classList.contains("tl-bus") ? "tl-in-bus" : "tl-in-walk");
        if (next && (item.classList.contains("tl-walk") || next.classList.contains("tl-walk"))) item.classList.add("tl-out-walking");
        if (prev && (prev.classList.contains("tl-walk") || item.classList.contains("tl-walk"))) item.classList.add("tl-in-walking");
      });
    }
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
