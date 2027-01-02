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
    state.returning = false;
    state.returnResult = null;
    state.detail = null;
    state.selectedOutbound = null;
    state.otherOpen = false;
    state.listScroll = 0;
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

  /* ---------- Overzicht en details van de busreizen ---------- */
  function ovEl(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function ovBuses(j) {
    return j.steps.filter(function (s) { return s.type === "bus"; });
  }
  function ovBadge(bus, small) {
    var b = ovEl("span", "ov-badge" + (small ? " ov-badge-small" : ""));
    var colors = { "1": "#126b70", "2": "#1559ad", "3": "#6a1b9a", "4": "#ad4300", "5": "#246b28", "6": "#a81556", "7": "#665c00" };
    var label = bus ? String(bus.label || "Bus") : "Bus";
    var line = /^Bus\s+(.+)$/i.exec(label);
    var color = "#0b3c82";
    if (bus && bus.kind === "ktel") label = "KTEL";
    else if (bus && (bus.local || bus.kind === "local")) {
      color = "#126b70";
      b.innerHTML = ICON.bus;
      label = "";
    } else if (line) {
      label = line[1];
      color = colors[label] || (/^\d/.test(label) ? "#1559ad" : "#0b3c82");
    }
    b.style.backgroundColor = color;
    b.textContent = label || "";
    if (!label) b.innerHTML = ICON.bus;
    if (label.length > 2) b.classList.add("ov-badge-long");
    b.title = bus ? String(bus.label || "") : "";
    b.setAttribute("aria-label", bus ? String(bus.label || "Bus") : "Bus");
    return b;
  }
  function ovPrimary(j) {
    var buses = ovBuses(j);
    return buses.filter(function (b) { return !b.local; })[0] || buses[0];
  }
  function ovFare(j) {
    var prices = ovBuses(j).map(function (b) { return b.price; }).filter(function (p) { return p && /€/.test(String(p)); });
    if (!prices.length) return j.price && /€/.test(String(j.price)) ? String(j.price) : "";
    if (prices.length === 1) return String(prices[0]);
    var low = 0, high = 0, approx = false;
    function num(v) { return Number(String(v).replace(",", ".")); }
    for (var i = 0; i < prices.length; i++) {
      var m = /^(ca\.\s*)?€\s*(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(?:€\s*)?(\d+(?:[.,]\d+)?))?$/i.exec(String(prices[i]).trim());
      if (!m) return String(j.price || prices.join(" + "));
      approx = approx || !!m[1];
      low += num(m[2]);
      high += num(m[3] || m[2]);
    }
    function euro(n) { return n.toFixed(2).replace(".", ","); }
    return (approx ? "ca. " : "") + "€ " + euro(low) + (Math.abs(high - low) > 0.001 ? "–" + euro(high) : "");
  }
  function ovDuration(mins) {
    var n = Math.max(0, Math.round(Number(mins) || 0));
    if (n < 60) return n + " min";
    return Math.floor(n / 60) + " u" + (n % 60 ? " " + (n % 60) + " min" : "");
  }
  function ovTop(j) {
    var top = ovEl("span", "ov-top");
    top.appendChild(ovBadge(ovPrimary(j), false));
    var timing = ovEl("span", "ov-timing");
    var times = ovEl("strong", "ov-times");
    times.appendChild(ovEl("span", "", fmtTime(j.depart)));
    times.appendChild(ovEl("span", "ov-time-arrow", "→"));
    times.appendChild(ovEl("span", "", fmtTime(j.arrive)));
    timing.appendChild(times);
    timing.appendChild(ovEl("span", "ov-duration", ovDuration(j.duration)));
    top.appendChild(timing);
    var fare = ovFare(j);
    if (fare) {
      var price = ovEl("span", "ov-price");
      if (fare.length > 10) price.classList.add("ov-price-long");
      price.appendChild(ovEl("strong", "", fare));
      price.appendChild(ovEl("small", "", "1 pers."));
      top.appendChild(price);
    } else top.classList.add("ov-no-price");
    return top;
  }
  function ovTransfers(j) {
    var n = Math.max(0, ovBuses(j).length - 1);
    return n === 0 ? "Directe verbinding" : n + "× overstappen";
  }
  function ovCompact(j) {
    var middle = ovEl("span", "ov-middle");
    var list = ovEl("span", "ov-segments");
    var steps = j.steps.filter(function (s) {
      return s.type === "bus" || (s.type === "walk" && !s.atStop && Number(s.min) > 0);
    });
    if (ovBuses(j).length > 1) list.classList.add("ov-segments-transfer");
    steps.forEach(function (s, i) {
      if (i) {
        if (ovBuses(j).length > 1 && steps[i - 1].type === "bus") {
          var br = ovEl("span", "ov-segment-break");
          br.setAttribute("aria-hidden", "true");
          list.appendChild(br);
        } else {
          var sep = ovEl("span", "ov-sep", "›");
          sep.setAttribute("aria-hidden", "true");
          list.appendChild(sep);
        }
      }
      var seg = ovEl("span", "ov-seg ov-seg-" + s.type);
      var icon = ovEl("span", "ov-seg-icon");
      icon.innerHTML = s.type === "walk" ? ICON.walk : ICON.bus;
      seg.appendChild(icon);
      if (s.type === "walk") {
        seg.setAttribute("aria-label", s.min + " minuten lopen, " + (s.meters || 0) + " meter");
        var walk = ovEl("span", "ov-walk-text");
        walk.appendChild(ovEl("span", "", s.min + " min"));
        walk.appendChild(ovEl("span", "", "(" + (s.meters || 0) + " m)"));
        seg.appendChild(walk);
      } else {
        if (!s.local) seg.appendChild(ovBadge(s, true));
        else seg.title = s.label;
        seg.appendChild(ovEl("span", "ov-bus-time", (s.min || 0) + " min"));
      }
      list.appendChild(seg);
    });
    middle.appendChild(list);
    var arrow = ovEl("span", "ov-open", "›");
    arrow.setAttribute("aria-hidden", "true");
    middle.appendChild(arrow);
    return middle;
  }
  function ovCard(j, res) {
    var card = ovEl("button", "ov-card");
    card.type = "button";
    card.setAttribute("data-first-time", j.firstTime);
    card.appendChild(ovTop(j));
    card.appendChild(ovCompact(j));
    card.appendChild(ovEl("span", "ov-foot", ovTransfers(j)));
    card.addEventListener("click", function () {
      state.listScroll = window.scrollY;
      state.detail = { journey: j, res: res };
      if (!state.returning) state.selectedOutbound = j;
      renderResult();
      window.scrollTo(0, 0);
      var back = $("overviewBack");
      if (back) back.focus({ preventScroll: true });
    });
    return card;
  }
  function ovBackToList() {
    state.detail = null;
    renderResult();
    window.scrollTo(0, state.listScroll || 0);
  }
  function ovClock(mins) {
    var m = ((mins % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  }
  function ovReturn() {
    if (state.returnResult) return state.returnResult;
    var q = state.searched;
    var out = state.selectedOutbound || state.result.best;
    var arrival = out ? out.arrive : state.result.walkingOnly ? state.result.walkingOnly.end : q.time;
    function plan(time, date) {
      return E.plan({
        mode: "depart", fromId: q.to.id, toId: q.from.id, date: date, time: time,
        fromGeo: !!q.to.geo, fromLat: q.to.lat, fromLng: q.to.lng,
        toGeo: !!q.from.geo, toLat: q.from.lat, toLng: q.from.lng
      });
    }
    var timed = plan(arrival, q.date);
    var day = timed.localOnly || timed.reason === "walk" ? timed : plan("00:00", q.date);
    if (!day.ok && timed.ok) day = timed;
    state.returnResult = day;
    return day;
  }
  function ovSort(options) {
    return (options || []).slice().sort(function (a, b) {
      return toMinUi(a.depart) - toMinUi(b.depart);
    });
  }
  function ovNote(text, id) {
    var n = ovEl("section", "card note", text);
    if (id) n.id = id;
    return n;
  }

  function ovDetailHeader(j) {
    var head = ovEl("div", "dt-head");
    head.appendChild(ovBadge(ovPrimary(j), false));
    var info = ovEl("div", "dt-head-info");
    var times = ovEl("strong", "dt-head-times");
    times.appendChild(ovEl("span", "", fmtTime(j.depart)));
    times.appendChild(ovEl("span", "dt-head-arrow", "→"));
    times.appendChild(ovEl("span", "", fmtTime(j.arrive)));
    info.appendChild(times);
    var meta = [];
    if (j.duration != null && isFinite(Number(j.duration))) meta.push(ovDuration(j.duration));
    var fare = ovFare(j);
    if (fare) meta.push(fare + " p.p.");
    if (meta.length) info.appendChild(ovEl("div", "dt-head-meta", meta.join(" | ")));
    head.appendChild(info);
    return head;
  }

  function ovDetailTimeline(j, res, returning) {
    var ol = ovEl("ol", "dt-timeline");
    var steps = j.steps;
    function nextBus(idx) {
      for (var i = idx + 1; i < steps.length; i++) if (steps[i].type === "bus") return steps[i];
      return null;
    }
    function prevBus(idx) {
      for (var i = idx - 1; i >= 0; i--) if (steps[i].type === "bus") return steps[i];
      return null;
    }
    steps.forEach(function (s, idx) {
      if (s.type === "walk" && s.atStop && steps.length > 1) return;
      if (s.type === "transfer" && !(Number(s.min) > 0)) return;

      var title = "", lines = [], href = "", type = s.type;
      if (s.type === "walk") {
        var toName = s.to && s.to.name ? s.to.name : "";
        var fromName = s.from && s.from.name ? s.from.name : "";
        title = toName || "Bestemming";
        if (s.role === "end" || s.role === "direct") lines.push("Lopen naar bestemming");
        else lines.push("Lopen naar bushalte");
        lines.push(s.min + " min" + (s.meters != null && Number(s.meters) > 0 ? " (" + s.meters + " m)" : ""));
        if (s.atStop) {
          title = fromName || toName || title;
          lines = [s.role === "end" ? "Bij de bushalte" : "Bij de bushalte"];
        }
        var walkFrom = s.from, walkTo = s.to;
        if (idx === 0 && validPoint(res.origin)) walkFrom = res.origin;
        if (idx === steps.length - 1 && validPoint(res.dest)) walkTo = res.dest;
        if (!validPoint(walkFrom)) {
          var pb = prevBus(idx);
          if (pb) walkFrom = pb.exit;
        }
        if (!validPoint(walkTo)) {
          var nb = nextBus(idx);
          if (nb) walkTo = nb.board;
        }
        href = walkUrl(walkTo, walkFrom, idx === 0 && !returning && !!(state.from && state.from.geo));
      } else if (s.type === "bus") {
        title = String(s.label || "Bus").replace(/^Bus\s+/i, "Citybus ");
        if (s.dir) lines.push("Richting " + s.dir);
        var previous = steps[idx - 1], following = steps[idx + 1];
        if (s.board && (!previous || previous.type !== "walk" || previous.atStop)) lines.push("Instappen: " + s.board.name);
        lines.push((s.local || s.est ? "± " : "") + ovDuration(s.min));
        if (s.exit && (!following || (following.type === "walk" && following.atStop))) lines.push("Uitstappen: " + s.exit.name);
        if (s.board && /^pv-wave-/.test(s.board.id || "")) lines.push("Zwaai naar de bus op een veilige plek");
        if (s.exit && /^pv-wave-/.test(s.exit.id || "")) lines.push("Vraag de chauffeur of je veilig kunt uitstappen");
      } else {
        type = "transfer";
        title = s.at && s.at.name ? s.at.name : "Overstap";
        lines.push("Wachten op de volgende bus");
        lines.push(ovDuration(s.min));
      }

      var li = ovEl("li", "dt-step dt-" + type);
      var row = ovEl(s.type === "walk" && href ? "button" : "div", "dt-row");
      if (row.tagName === "BUTTON") {
        row.type = "button";
        row.setAttribute("data-map", href);
        row.setAttribute("aria-label", title + ". " + lines.join(". ") + ". Open looproute in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
        row.addEventListener("click", function () { window.open(href, "_blank", "noopener"); });
      }

      var rail = ovEl("span", "dt-rail");
      rail.setAttribute("aria-hidden", "true");
      var icon = ovEl("span", "dt-icon");
      icon.innerHTML = ICON[s.type] || ICON.transfer;
      rail.appendChild(icon);
      if (s.type === "bus") rail.appendChild(ovBadge(s, true));
      rail.appendChild(ovEl("span", "dt-connector"));
      row.appendChild(rail);

      var time = ovEl("span", "dt-time");
      var formatted = String(fmtTime(s.start) || "");
      var parts = formatted.split(" ");
      time.appendChild(ovEl("span", "", parts[0]));
      if (parts.length > 1) time.appendChild(ovEl("span", "dt-period", parts.slice(1).join(" ")));
      row.appendChild(time);

      var text = ovEl("span", "dt-text");
      text.appendChild(ovEl("strong", "dt-title", title));
      lines.forEach(function (line) { text.appendChild(ovEl("span", "dt-line", line)); });
      row.appendChild(text);

      var arrow = ovEl("span", "dt-arrow", s.type === "walk" && href ? "›" : "");
      arrow.setAttribute("aria-hidden", "true");
      row.appendChild(arrow);
      li.appendChild(row);
      ol.appendChild(li);
    });
    return ol;
  }

  function ovDetailInfo(j) {
    var info = ovEl("div", "dt-info");
    info.id = "journeyInfo";
    var icon = ovEl("span", "dt-info-icon", "i");
    icon.setAttribute("aria-hidden", "true");
    info.appendChild(icon);
    var buses = ovBuses(j);
    var text;
    if (buses.length <= 1) {
      text = ovEl("span", "", "");
      text.appendChild(ovEl("span", "dt-line", "Dit is een directe verbinding."));
      text.appendChild(ovEl("span", "dt-line", "Geen overstappen."));
    } else {
      var stops = buses.slice(1).map(function (b) { return b.board && b.board.name ? b.board.name : ""; }).filter(Boolean);
      var n = buses.length - 1;
      var label = n + "× overstappen";
      if (stops.length === n) {
        label += " bij " + (stops.length === 1 ? stops[0] : stops.slice(0, -1).join(", ") + " en " + stops[stops.length - 1]);
      }
      text = ovEl("span", "", label + ".");
    }
    info.appendChild(text);
    return info;
  }

  function renderResult() {
    var searched = state.searched;
    if (!searched || !state.result) return;
    var original = state.result;
    var res = state.returning ? ovReturn() : original;
    var today = E.today().date;
    var from = state.returning ? searched.to : searched.from;
    var to = state.returning ? searched.from : searched.to;
    $("sumFrom").textContent = from.name;
    $("sumTo").textContent = to.name;
    var when = $("sumWhen");
    when.textContent = "";
    if (state.returning) {
      when.textContent = "Terugreis · " + dateLabel(searched.date, today);
    } else if (res.mode === "arrive") {
      var datePart = ovEl("span", "", dateLong(searched.date, today));
      var arrivalPart = ovEl("span", "", "Aankomst uiterlijk " + fmtTime(res.arrivalTarget));
      arrivalPart.id = "sumArrival";
      datePart.style.display = "block";
      arrivalPart.style.display = "block";
      when.appendChild(datePart);
      when.appendChild(arrivalPart);
    } else when.textContent = dateLabel(searched.date, today) + " · " + fmtTime(searched.time);

    var body = $("resultBody");
    body.textContent = "";
    var summary = document.querySelector("#resultScreen .summary");
    var oldToggle = $("directionToggle");
    if (oldToggle) oldToggle.remove();
    summary.classList.toggle("ov-has-toggle", false);

    if (state.detail) {
      var d = state.detail, dj = d.journey;
      var back = ovEl("button", "ov-back", "← Terug naar overzicht");
      back.type = "button";
      back.id = "overviewBack";
      back.addEventListener("click", ovBackToList);
      body.appendChild(back);
      var detail = ovEl("section", "card ov-detail");
      detail.id = "journeyDetail";
      detail.appendChild(ovDetailHeader(dj));
      detail.appendChild(ovDetailTimeline(dj, d.res, state.returning));
      detail.appendChild(ovDetailInfo(dj));
      body.appendChild(detail);
      var detailRes = d.res;
      if (!state.returning && d.res.mode === "arrive" && toMinUi(dj.arrive) > toMinUi(d.res.arrivalTarget)) {
        detailRes = Object.assign({}, d.res, { ok: false, reason: "nobus" });
      }
      taxiTip(detailRes, dj);
      return;
    }

    var canReturn = searched.from.id !== searched.to.id && original.reason !== "same" && original.reason !== "nisyros";
    if (canReturn) {
      var toggle = ovEl("button", "ov-direction");
      toggle.type = "button";
      toggle.id = "directionToggle";
      var ti = ovEl("span", "ov-direction-icon");
      ti.setAttribute("aria-hidden", "true");
      ti.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>' + ICON.bus;
      toggle.appendChild(ti);
      toggle.appendChild(ovEl("span", "ov-direction-label", state.returning ? "Heenreis" : "Bus terug"));
      toggle.setAttribute("aria-label", state.returning ? "Toon bussen voor de heenreis" : "Bus terug: toon alle bussen voor de terugreis");
      toggle.addEventListener("click", function () {
        state.returning = !state.returning;
        state.detail = null;
        state.otherOpen = false;
        renderResult();
        window.scrollTo(0, 0);
        var next = $("directionToggle");
        if (next) next.focus({ preventScroll: true });
      });
      summary.appendChild(toggle);
      summary.classList.add("ov-has-toggle");
    }

    if (res.reason === "walk" && res.walkingOnly) {
      var w = res.walkingOnly;
      var wc = ovEl("section", "card best");
      wc.id = "walkingResult";
      wc.appendChild(ovEl("h2", "sec-title", "Te voet"));
      wc.appendChild(timeline({ steps: [{ type: "walk", role: "direct", from: w.from, to: w.to,
        start: w.start, end: w.end, min: w.min, meters: w.meters, atStop: !w.min }] }, res, state.returning));
      body.appendChild(wc);
      var localDirect = localBusCard(res);
      if (localDirect) body.appendChild(localDirect);
      taxiTip(res, null);
      return;
    }
    if (!res.ok) {
      var msg = {
        "kart-kardamena": "De Citybus Kardamena rijdt tussen het centrum van Kardamena en Kardamena's Go Kart. Kies eerst Kardamena als bestemming.",
        "nisyros": "Deze route gaat naar een ander eiland.",
        "same": "Vertrek en bestemming liggen bij dezelfde halte.",
        "noneDay": "Op deze dag rijdt er geen bus op deze route. Kies een andere datum.",
        "noneUseful": "Op deze dag is er geen bruikbare busverbinding naar deze bestemming.",
        "nobus": "Voor deze route is geen busverbinding gevonden."
      }[res.reason] || "Voor deze route is geen busverbinding gevonden.";
      body.appendChild(ovNote(msg));
      var localNone = localBusCard(res);
      if (localNone) body.appendChild(localNone);
      taxiTip(res, null);
      return;
    }

    var all = ovSort(res.options);
    if (!all.length && res.best) all = [res.best];
    var visible = [], others = [];
    all.forEach(function (j) {
      var fits = true;
      if (!state.returning && !res.localOnly) {
        if (res.mode === "arrive") {
          var arr = j.arrivalMinute != null ? j.arrivalMinute : toMinUi(j.arrive);
          fits = arr <= toMinUi(res.arrivalTarget);
        } else {
          var requested = toMinUi(searched.time);
          fits = toMinUi(j.depart) >= requested || toMinUi(j.firstTime) >= requested;
        }
      }
      (fits ? visible : others).push(j);
    });

    var noBus = !visible.length;
    if (noBus) {
      if (!state.returning && res.mode === "arrive") {
        body.appendChild(ovNote("Met de bus ben je helaas niet uiterlijk om " + fmtTime(res.arrivalTarget) + " op je eindbestemming.", "arrivalWarning"));
      } else if (!state.returning) {
        body.appendChild(ovNote(noMoreText(res), "noBusWarning"));
      } else body.appendChild(ovNote("Voor deze dag is er geen bus terug gevonden.", "noBusWarning"));
    }

    var list = ovEl("div", "ov-list");
    list.id = "journeyList";
    visible.forEach(function (j) { list.appendChild(ovCard(j, res)); });
    body.appendChild(list);

    if (noBus && !state.returning && res.mode === "arrive" && res.nextArrival) {
      body.appendChild(ovEl("h2", "ov-section-title", "Latere bussen"));
      var nextList = ovEl("div", "ov-list");
      others.forEach(function (j) { nextList.appendChild(ovCard(j, res)); });
      body.appendChild(nextList);
    }

    if (res.localOnly) body.appendChild(ovEl("p", "ov-last", "De Citybus Kardamena rijdt heen en terug. De tijden zijn geschat."));
    else if (all.length) {
      var lastBuses = all.map(function (j) {
        var b = ovBuses(j)[0];
        return b ? b.start : j.firstTime;
      }).sort(function (a, b) { return toMinUi(a) - toMinUi(b); });
      body.appendChild(ovEl("p", "ov-last times-last", "Laatste bus" + (state.returning ? " terug" : "") + ": " + fmtTime(lastBuses[lastBuses.length - 1])));
    }

    var localCard = localBusCard(res);
    if (localCard) body.appendChild(localCard);

    if (noBus) {
      taxiTip(Object.assign({}, res, { ok: false, reason: "nobus" }), null);
    } else {
      var main = state.returning ? visible[0] : (res.best || visible[0]);
      taxiTip(Object.assign({}, res, { ok: true, best: main, reason: "" }), main);
    }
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
  function stepSpan(text) {
    var span = document.createElement("span");
    span.textContent = text;
    return span;
  }
  function timeline(j, context, returning) {
    var routeContext = context || state.result;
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
          t2.textContent = s.min + " min lopen" + (s.meters ? " (" + s.meters + " m)" : "");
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
        pill.setAttribute("href", walkUrl(walkTo, walkFrom, idx === 0 && !returning && !!(state.from && state.from.geo)));
        pill.setAttribute("aria-label", "Looproute naar " + (toName || "bestemming") + " openen in " + (isIOS() ? "Apple Kaarten" : "Google Maps"));
      } else if (s.type === "bus") {
        t2.textContent = s.label + (s.dir ? " richting " + s.dir : "");
        var boardText = "Instappen: " + (s.board ? s.board.name : "");
        var exitText = s.exit ? "Uitstappen: " + s.exit.name : "";
        t3.appendChild(stepSpan(boardText));
        if (exitText) t3.appendChild(stepSpan(exitText));
        if (s.board && /^pv-wave-/.test(s.board.id || "")) t3.appendChild(stepSpan("Wacht op een veilige plek en zwaai naar de bus."));
        if (s.exit && /^pv-wave-/.test(s.exit.id || "")) t3.appendChild(stepSpan("Vraag de chauffeur of je hier veilig kunt uitstappen."));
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
      if (s.type === "walk") li.appendChild(pill);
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
  $("backBtn").addEventListener("click", function () {
    if (state.detail) ovBackToList();
    else backToStart();
  });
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
