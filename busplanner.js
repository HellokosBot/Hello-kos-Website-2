[... earlier output omitted: 1901 lines, 80512 characters dropped from the start ...]
    applyForced(hops);
    var first = hops[0];
    var lastHop = hops[hops.length - 1];
    var dep = first && first.chosen;
    var arr = lastHop && lastHop.chosen ? fmtMin(toMin(lastHop.chosen) + ((lastHop.ride && lastHop.ride.min) || 0)) : "";
    var top = el("section", "ans-top");
    var main = el("div", "ans-main");
    var clock = dep ? (first.est ? tx("approx") + " " : "") + showTime(dep) + (arr ? " \u2192 " + showTime(arr) : "") : tx("departNow");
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
      badge.appendChild(document.createTextNode(hop.kind === "ktel" ? "KTEL" : (tx("line") + " " + (hop.line ? hop.line.number : ""))));
      metaRow.appendChild(badge);
    });
    var amounts = [];
    hops.forEach(function (hop) { if (hop.priceSum) amounts.push(hop.priceSum); });
    if (amounts.length) metaRow.appendChild(el("span", "ans-price", amounts.join(" + ")));
    main.appendChild(metaRow);
    main.appendChild(el("p", "ans-route", fieldName(1) + " \u2192 " + fieldName(2)));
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
    root.appendChild(top);
    var card = el("section", "ans-card");
    if (hops.length && !lastHop.chosen) card.appendChild(laterNote(chosenClock().date, false));
    var walks = [];
    function step(num, node) {
      var row = el("div", "ans-step");
      row.appendChild(el("span", "ans-num", String(num)));
      var body = el("div", "ans-body");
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
      hopBox.appendChild(el("p", "bus-kind", hop.kind === "ktel" ? tx("streek") : tx("line") + " " + (hop.line ? hop.line.number : "")));
      hopBox.appendChild(el("p", "bus-label", tx("board")));
      hopBox.appendChild(el("p", "bus-board", pname(hop.board)));
      if (hop.price) hopBox.appendChild(el("p", "bus-price", hop.price));
      if (hop.valid === false) hopBox.appendChild(el("p", "bus-none", tx("notYet").replace("{date}", (hop.fromDate || "").split("-").reverse().join("/"))));
      else if (hop.suspended || !(hop.times || []).length) hopBox.appendChild(el("p", "bus-none", tx("suspended")));
      else if (!hop.chosen) hopBox.appendChild(el("p", "bus-none", whenAim === "arrive" ? tx("tooLate") : tx("nomore")));
      else hopBox.appendChild(el("p", "ans-dep", (hop.est ? tx("approx") + " " : "") + showTime(hop.chosen)));
      if (hop.stopInfo && hop.chosen && stopSentence(hop, hop.chosen)) hopBox.appendChild(el("p", "bus-note", stopSentence(hop, hop.chosen)));
      if (hop.inTip && (hop.times || []).length) {
        hopBox.appendChild(el("p", "bus-hand", tx(hop.inTip)));
      }
      if ((hop.times || []).length) hopBox.appendChild(chipRow(hop.times, hop.chosen, idx, hop.est));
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
      if (idx === hops.length - 1 && (hop.back || []).length) hopBox.appendChild(el("p", "bus-last", tx("last") + ": " + showTime(hop.back[hop.back.length - 1])));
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
    root.appendChild(card);
    var mapLegs = hops.map(function (h) {
      if (h.kind === "city" && h.line && h.dir) return { line: h.line, dir: h.dir, board: h.board && h.board.id, exit: h.exit && h.exit.id };
      if (h.board && h.exit && h.board.lat != null && h.exit.lat != null) return { straight: [[h.board.lat, h.board.lng], [h.exit.lat, h.exit.lng]] };
      return null;
    }).filter(Boolean);
    root.appendChild(buildMap(mapLegs, origin, dest, walks));
    root.appendChild(legendBox());
    root.appendChild(tripActions());
    root.appendChild(againWrap());
  }
  function renderOff(root, meta, offHops) {
    var hops = meta.hops;
    var top = el("section", "ans-top");
    var main = el("div", "ans-main");
    main.appendChild(el("p", "ans-times", tx(offHops[0].status === "summer" ? "offSummerHead" : "offUnconfHead")));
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
      badge.appendChild(document.createTextNode(hop.kind === "ktel" ? "KTEL" : (tx("line") + " " + (hop.line ? hop.line.number : ""))));
      metaRow.appendChild(badge);
    });
    main.appendChild(metaRow);
    main.appendChild(el("p", "ans-route", fieldName(1) + " \u2192 " + fieldName(2)));
    top.appendChild(main);
    top.appendChild(editAnswer());
    root.appendChild(top);
    var card = el("section", "ans-card");
    offHops.forEach(function (hop) {
      var box = el("div", "ans-hop");
      box.appendChild(el("p", "bus-kind", tx("line") + " " + (hop.line ? hop.line.number : "")));
      box.appendChild(el("p", "bus-none", tx(hop.status === "summer" ? "offSummer" : "offUnconfirmed").replace("{line}", hop.line ? hop.line.number : "")));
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
    root.appendChild(legendBox());
    root.appendChild(againWrap());
  }
  function legendBox() {
    var legend = el("div", "bus-legend");
    legend.innerHTML = '<span class="swatch walk"></span> ' + tx("legendWalk") + ' <span class="swatch bus"></span> ' + tx("legendBus");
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
  function syncUrl() {
    try {
      if (!planned || !fromId || !toId) {
        if (location.search) history.replaceState(null, "", location.pathname);
        return;
      }
      var next = location.pathname + "?" + tripQuery().toString();
      if (location.pathname + location.search !== next) history.replaceState(null, "", next);
    } catch (e) {}
  }
  function readTripQuery() {
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var from = q.get("from"), to = q.get("to");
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
      var kind = hop.kind === "ktel" ? "KTEL" : (tx("line") + " " + (hop.line.number || ""));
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
    fetch("data/bus/stadsbus.json?v=9").then(function (r) { return r.json(); }).then(function (json) {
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
  document.addEventListener("hk-lang", function () { if (data) render(); });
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
      zoomIn: tx("mapZoomIn"), zoomOut: tx("mapZoomOut"), kosKtel: tx("mapKosKtel"), attrib: tx("mapAttrib")
    };
  }
  loadMapTx();
  var KTEL_PLACE = { kos: "harbour", airport: "airport", kardamena: "sight-kardamena", tigaki: "sight-tigaki", zia: "sight-zia", mastichari: "sight-mastichari", marmari: "sight-marmari", antimachia: "antimachia", pyli: "pyli", "kefalos-kamari": "kefalos" };
  /* CartoDB Voyager geeft nu "API key required"-tegels; daarom Esri World Street Map (rustig, licht, geen sleutel). */
  var MAP_TILES = {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    attribution: function () { return 'Tiles &copy; Esri &mdash; Esri, HERE, Garmin, &copy; ' + MAPTX.attrib; }
  };
  var myPos = null;
  var mapStep = 1;
  var mapUi = null;
  var mapStopList = null;
  var mapFilter = "all";
  var MAP_ROUTES = {"lines": {"1": "k|d`F_rqeDd@c@RT`A[hDaGrDyRXsMd@wBvPsR`E}FdAmBrAsFzAgCrAmFdA_JpHitALqHUqMpFv@lAmAl@GHa@a@KsA~BtAmDLaChBgBx@qCl@Pz@hFW~Dd@kAlAR@QoAAe@jAV_EmAyFg@@m@lC}AxAkEwBw@eCYO\\cGuBaEeCAMd@TDNm@lBBpA|Dd@\\v@sGuOg@mE_O[uAFm@z@YjLzDP`FQaFkL{DaAb@XxBlE~NtOf@f@oBvFuKdCaXjA}HxAmDdIqMjCqDdIwFaAeAZ_@x@@AtAdFoDzA_BxFaIMmBk@PU[r@i@V^^i@_@e@c@~@b@t@BzAuI`LaLxHP^^QIk@tKwHlMaQd@\\s@xGf@T@[e@g@t@cIrBeCrBuAnJkBla@mCvPeDtAXr@j@n@xAtH`TlIjJEx@cAkCcFkFgAsB`Cy@yBsHuASqAb@fEbL|GdIC|GnEbQ", "2": "uge`FoipeDcAy@uCcFk@P_PjPyIlHv@`Dmq@nQuAgK|Ag@Ao@iBPCi@z@IRb@\\A@n@iBl@tAfKmNpDYaB]B]{@D]E\\\\z@\\CX`BaMbDO`AZtBjBpE|HjPbIxNnDoDh@bA`@`AkAeCoDnDhVdc@z]x~@hFnOhBfJnBbFd@`@z@MdA_CxKiGdG]Z`@BxFfArIeLdEYT@r@RNNSKeAdLeEgAsIAoHcHp@yKhGeA~B{@Le@a@oBcFiBgJiFoO{]y~@m`@_s@iL}V[uBFy@dJgCH\\f@GTOA_@kIxBp@rBq@sBeBl@XhD`B~DfI|Pl`@~r@hIgB{@AmGhBz]x~@hFnOhBfJnBbFd@`@z@MdA_CxKiGdG]Z`@@u@]RZ`@BxFfArIlCdI~@xA|BxBnBxCnH~GfKuFjAvBiEtIa@|AAvDHlJfBpXj@hCF`Dd@|Bb@vJqLx@?p@w@D", "3": "uge`FoipeDgCwCcEtDnBpDlFyCXFFi@]ECf@XFFi@nC{ArE|FlOxIHd@d@@zDpIxA|LBpBxAZjI|OdDlEvCvH|GzKlDbHfAvAt@`@~DkDt@gNhBmKd@oMAgF^uBpAeDD_D~AsDz@mMIaBvDbArAnAzBeE{BdEsAoAwDcAH`B{@lM_BrDE~CqAdD_@tB@fFe@nM}A~JsE`B_BADbB_ElDbD|FtEfDhG`LxDbA`B`ChEpC@zCrGtNGz@iCpE@xAdBbGdC`CnAvF", "4": "uge`FoipeDgCwCcEtDnBpDlFyCXFFi@]ECf@XFFi@nC{ArE|FlOxIHd@d@@zDpI|ApMe@xSn@`Qg@vJHzCxDlVxCvIpBbIpArRp@zDrB`HC|@f@LxA`FNhJ|A|PKfQhBpMSl@f@h@fAvHvB~J~Jf`@xGjRj@zOfBrN_INy@rFuGrAM|B}@dAaABsAcAcC{@kEVeE`CiN_Bv@yJF_Js@{Le@}BGaDk@iCgBqXImJ@wD`@}AhEuIkAwBgKtFoH_HoByC}ByB_AyAmCeIgAsIAoHcHp@yKhGeA~B{@Le@a@oBcFiBgJiFoO{]y~@hIgB{@AmGhBiVec@nDoDh@bA`@`AkAeCoDnDcIyN}HkPyBaGO_BZk@rI{BH\\f@GTOA_@xbAwWlMyG", "5": "k|d`F_rqeDd@c@RT`A[hDaGrDyRXsMd@wBvPsR`E}FdAmBrAsF|BwEvB}NpHitALqHUqMpFv@lAmAt@QGc@W?Ut@mAlAqFw@xBeW}BwEeCAKTH\\Xu@lBBpA|Dd@\\v@sGuOg@mFkRVg@n@IjLzDP`FQaFkL{DaAb@XxBlE~NtOf@f@oBvFuKnDg^`@wBxAmDtLeR`JuGaAeAZ_@x@@AtAdFoDhN}Qd@\\s@xGf@T@[e@g@t@cIrBeCrBuAnJkBla@mCvPeDhCdA|CvIpAc@tARxBrHaCx@fArBlH|HEx@i@_BC|G|CtMPBpAzEh@TbAoArAKFcBGbBsAJsAnA{@}Ao@sCQCv@~DlE|K|@vA|HlDd@nArB~LxBzDXrEtCxDRr@lArTh@`A\\FnG[l@r@TbAi@rEbCzCR|@q@jF^v@`F~EjBbGv@fENS", "6": "k|d`F_rqeDUZLVmCrCGr@FvClA~Bj@zC?rHiCbFoCzA]ECf@XFFi@nC{ArE|FlOxIHd@d@@zDpIxA|LBpBbBj@`IlOdDlEvCvH|GzKlDbHfAvAt@`@rCuBdChDsAzCtDhHn@j@dDt@tBrChDjBT|@GpBrGtNGz@iCpE@xAdBbGdC`CnBlIBxCjAjBNdHgBxAkARaBW_CJxG@zBcBOeHkAkBCyCgByHmCuCmBgHRuAzBqD@qAmG_NFqBU}@iDkBuBsCyDcAiGaLmCuB~DkDt@gNhBmKd@oMAgF^uBpAeDD_DmCoC_CqDqLwJ{HmJ}@k@sDs@m@wAwAmAkGoCs@O_@fAcA\\gCq@ImKhBqFhAaf@iHe@nBgMlCl@yAnLyIgAmDhR", "7": "k|d`F_rqeDd@c@RT`A[hDaGrDyRZaNl@yBlPcR`E}FdAmBrAsFzAgCrAmF`FuA~CsBnFcK^oC|F}PpFcDtA\\]hHXbB|ArAxIR^TcA|Cs@`H|@`D`B^Z`@NlJxArC`A\\PrCjCrCe@rBy@r@_@`AgDl\\_AfFw@hAyCUyFeCgBUeCsBa@?gBjAkCTe@iEd@hESjAiC~E]vBiBhDwNwAeFwAiDPLmCS_OaFkKc@[YFW]oIxJ]z@k@~OmDhR"}, "ktel": {"trunk": "wid`FuspeDXsA|CIVhLDh\\zAjLe@xSn@`Qg@vJHzCxDlVxCvIpBbIpArRp@zDrB`HC|@f@LxA`FNhJ|A|PKfQhBpMSl@f@h@fAvHvB~JxKjb@xBvG", "antimachia": "iib`FclfeDxAzCt@tCb@fOdBdNxC|IdAzSn@nDbEpMl@zEtA`b@k@xc@~@`KbChJz@lJlCdNCrCyA|RApIn@zI`EfQrItX~DfPf@vDk@fKLtCrLjd@|B~MZ`DFrGf@lFzAzEvC~FjBjNtBhLt@dArBz@jA~AjNrr@bJ|\\zJlZbOd[jGnTvAfCxFdG|GbEhOzG~AzAxC|EbAx@jHhCtKjFtIk@|G~AhFtHp@~ACnBgAxBRtAt@f@xBLjHpGb@BjAuAjA]xDlAzBfBbA@zBeDp@qDvA}DlAw@~AV~BxEtF`I|JbR~@rC~@zKvA`D~A`A|MxDnFjDxLzLnExJlHnIlBzAbGfBxApArD~HbAfDVxCUlFpArDt@d@vJp@pJ}D|@Cv@nAbAhEGtDjGdEj@|@", "pyli": "ge_`FoswdDlEmAr@HhD~HjAbBjDjCpFrC|CdAjABbD}@tJsG|NZzHuAhHeHlBsCr@[|OuB~C}@jDLp@h@ZhBc@N{@tB", "zia": "uga`F_a`eDpBDnB]zDeBfJqGhBIbBzAvHu@pBkBdScFxE{EhHlAHc@a@wAVw@d@Pr@jBf@HPm@u@iC`@q@^\\PhB\\t@n@QBc@Ym@Fe@p@CfAvDJjDXf@^Dl@cAQeIl@@d@zBl@bA|@LTu@a@wEl@_@b@Rn@tD`@Jt@UKkBd@a@v@lBvBpArAlBb@LFg@sAcBYgAAkAh@QPb@AzAx@rAvDjE|@Hb@iAe@cBqAwAmBiA@s@n@IbDpClA|BbAr@C~AXVRa@EoAcA}BMgBDaAX]bEDx@\\Z|@GrARlAxAnAr@Ap@e@z@_D`Cb@bGsAVVjAvKbDj@l@i@Dg@[g@mCOKs@Nc@|FNlAZvBnBLzBr@pACxDh@BvAkA", "tigaki": "o`b`FcceeD_INy@rFuGrAM|B}@dAaABsAcAcC{@kEVeE`CiN_BEdFlAjHc@hIFpP~AlKX~GtCxKE|A_@pAkH~M}@rDk@zGkAZSd@dB`c@PtIKvAr@hNQfUZpDQhCv@vXQ~]", "marmari": "uaa`Fax}dDGn@_@RiIv@wG`BiAj@mJzIaLdFvTfs@ph@l`D", "mastichari": "gc}_FoprdD_JtkAb@fB~JtSbGrQnBtBU|IaBtJm@lIp@jQWbFIvM~CdJdDbFhF~VlIxUeAjHKlDFpE^bDIbDv@hJJhN`@pFEvF_BtDo@xEq@CwBoAo@X_@~B?dGIb@WD", "kardamena": "s`t_FybkdDjIxClAdBjAcBhC_AaBeCGqA`@c@rBQj@cA@{@k@{AGeAdJsr@fBsGjC{Dp[k_@zCgChJgDhP}DzJeBvByAzAcCzKab@pA_C|CmDvAoCxBsOhFcNt@iDXqb@f@sCfBcEPyB[{NuFsC", "airport": "iks_FyhkdD|@DpAbBpJfZWrAuB`BYt@Vj@", "kefalos-kamari": "yss_FyzjdDzLvR`A`Do@zENr@qAnEyAbBwItG}ApCSrBLzB~CrJbAnAxAr@tCMtYcSfA_@|ABhKrDpLfZpItZzO|W\\~CUtEZj@nBbAXz@y@fFnEpAfBLjI~P~B~AhD`@vAnAdXb`@pXzt@vB|IbBbi@c@`FiFdQw@fEIbGz@vGhBhHvAnCt[`\\hErG|GrMl@xDbBr_@v@`Gxg@jtAvDbNbCrDJx@IvUr@zBlC`E`@~HnDvDdClI|EvEh@dBNhEh@vAdH`HnOlTh]px@vDg@lAiDfABhWrHnO|Aw@dBh@dC"}};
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
  var LINE_COLOR = { "1": "#0f766e", "2": "#2563eb", "3": "#7c3aed", "4": "#16a34a", "5": "#dc2626", "6": "#db2777", "7": "#64748b", K: "#d97706" };
  var LINE_ORDER = ["1", "2", "3", "4", "5", "6", "7", "K"];
  var KTEL_BRANCH_END = { "kefalos-kamari": "kefalos", kardamena: "kardamena", marmari: "marmari", zia: "zia", antimachia: "antimachia", tigaki: "tigaki", pyli: "pyli", mastichari: "mastichari", airport: "airport" };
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
  function lineLabel(key) { return key === "K" ? MAPTX.ktel : MAPTX.line + " " + key; }
  function lineDashed(key) {
    if (key === "K") return false;
    var l = lineById(key);
    return !!(l && l.status);
  }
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
          add({ id: id, lat: p.lat, lng: p.lng, name: pname(p) }, isKtel ? [line.number, "K"] : [line.number]);
        });
      });
    });
    var ks = (ktelData && ktelData.stops) || {};
    Object.keys(ks).forEach(function (key) {
      var s = ks[key];
      if (/^in-/.test(key)) return;
      var id = (/^out-/.test(key) || s.place) ? key : KTEL_PLACE[key];
      if (!id || !place(id) || s.lat == null) return;
      add({ id: id, lat: s.lat, lng: s.lng, name: key === "kos" ? MAPTX.kosKtel : (/^out-/.test(key) ? pname(place(id)) : pnameKtel(s)) }, ["K"]);
    });
    out.forEach(function (s) {
      s.lines.sort(function (a, b) { return LINE_ORDER.indexOf(a) - LINE_ORDER.indexOf(b); });
    });
    data.lines.forEach(function (line) {
      var o = line.directions.filter(function (d) { return /-out$/.test(d.id); })[0] || line.directions[0];
      var a = place(o.stops[0]), z = place(o.stops[o.stops.length - 1]);
      if (a && a.lat != null && bySpot[spotKey(a.lat, a.lng)]) bySpot[spotKey(a.lat, a.lng)].begin.push(line.number);
      if (z && z.lat != null && bySpot[spotKey(z.lat, z.lng)]) bySpot[spotKey(z.lat, z.lng)].end.push(line.number);
    });
    var kos = ks.kos;
    if (kos && bySpot[spotKey(kos.lat, kos.lng)]) bySpot[spotKey(kos.lat, kos.lng)].begin.push("K");
    Object.keys(KTEL_BRANCH_END).forEach(function (key) {
      var s = ks[key];
      if (s && s.lat != null && bySpot[spotKey(s.lat, s.lng)] && bySpot[spotKey(s.lat, s.lng)].end.indexOf("K") < 0) bySpot[spotKey(s.lat, s.lng)].end.push("K");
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
      if (key === "K") {
        var ktelParts = MAP_ROUTES.ktel;
        Object.keys(ktelParts).forEach(function (n) { parts.push(decodePoly(ktelParts[n])); });
      } else {
        var line = lineById(key);
        if (!line) return;
        var enc = MAP_ROUTES.lines[key];
        if (enc) parts.push(decodePoly(enc));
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
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#12393b" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" d="M3.5 6.2 9 4l6 2.2L20.5 4v13.8L15 20l-6-2.2-5.5 2.2z"/><path fill="none" stroke="#12393b" stroke-width="1.8" stroke-linecap="round" d="M9 4v13.8M15 6.2V20"/></svg>';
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
    var b = el("button", "bus-btn loc-btn");
    b.type = "button";
    b.insertAdjacentHTML("beforeend", mapIconSvg().replace("<svg ", '<svg class="loc-icon" width="22" height="22" '));
    b.appendChild(document.createTextNode(" " + MAPTX.pick));
    b.addEventListener("click", function () { openMap(step); });
    return b;
  }
  function pickFromMap(step, stop) {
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
    var c = el("span", "hkmap-chip" + (kind ? " " + kind : ""), key === "K" ? "K" : key);
    c.style.setProperty("--lc", LINE_COLOR[key]);
    return c;
  }
  function mapPopup(stop) {
    var box = el("div", "hkmap-pop");
    box.appendChild(el("p", "hkmap-pop-name", stop.name));
    var role = [];
    function roleText(word, keys) {
      var nums = keys.filter(function (k) { return k !== "K"; });
      var parts = [];
      if (nums.length) parts.push((nums.length > 1 ? MAPTX.linesL : MAPTX.lineL) + " " + nums.join(", "));
      if (keys.indexOf("K") >= 0) parts.push("KTEL");
      return word + ": " + parts.join(", ");
    }
    if (stop.begin && stop.begin.length) role.push(roleText(MAPTX.begin, stop.begin));
    if (stop.end && stop.end.length) role.push(roleText(MAPTX.end, stop.end));
    if (role.length) box.appendChild(el("p", "hkmap-pop-role", role.join(" \u00b7 ")));
    var badges = el("p", "hkmap-pop-badge");
    var dashedNote = false;
    stop.lines.forEach(function (k) {
      var b = el("span", "hkmap-badge" + (lineDashed(k) ? " dashed" : ""), lineLabel(k));
      b.style.setProperty("--lc", LINE_COLOR[k]);
      badges.appendChild(b);
      if (lineDashed(k)) dashedNote = true;
    });
    box.appendChild(badges);
    if (dashedNote) box.appendChild(el("p", "hkmap-pop-note", MAPTX.dashNote));
    var row = el("div", "hkmap-pop-btns");
    [[1, MAPTX.boardHere], [2, MAPTX.goHere]].forEach(function (pair) {
      var b = el("button", "hkmap-btn " + (mapStep === pair[0] ? "primary" : "secondary"), pair[1]);
      b.type = "button";
      b.setAttribute("data-role", String(pair[0]));
      b.addEventListener("click", function () { pickFromMap(pair[0], stop); });
      row.appendChild(b);
    });
    box.appendChild(row);
    return box;
  }
  function shownLines(stop) {
    if (mapFilter === "all") return stop.lines;
    return stop.lines.indexOf(mapFilter) >= 0 ? stop.lines : [];
  }
  function stopIcon(L, stop) {
    var on = (stop.id === fromId || stop.id === toId) ? " on" : "";
    var multi = stop.lines.length > 1;
    var solo = mapFilter !== "all";
    var style = !multi ? ' style="background:' + LINE_COLOR[stop.lines[0]] + '"' : (solo ? ' style="background:' + LINE_COLOR[mapFilter] + '"' : "");
    return L.divIcon({ className: "hkmap-pin", html: '<span class="hkmap-pin-dot' + (multi ? " multi" : "") + on + '"' + style + '></span>', iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -12] });
  }
  function endIcon(L, stop) {
    var on = (stop.id === fromId || stop.id === toId) ? " on" : "";
    var chips = [];
    var wanted = mapFilter === "all" ? null : mapFilter;
    stop.begin.forEach(function (k) { if (!wanted || wanted === k) chips.push('<span class="hkmap-chip begin' + (k === "K" ? " kt" : "") + '" style="--lc:' + LINE_COLOR[k] + '">' + k + '</span>'); });
    stop.end.forEach(function (k) { if (!wanted || wanted === k) chips.push('<span class="hkmap-chip end' + (k === "K" ? " kt" : "") + '" style="--lc:' + LINE_COLOR[k] + '">' + k + '</span>'); });
    var w = chips.length * 26 + 4;
    return L.divIcon({ className: "hkmap-endwrap", html: '<span class="hkmap-end' + on + (stop.begin.concat(stop.end).indexOf("K") < 0 ? " nok" : "") + '">' + chips.join("") + '</span>', iconSize: [w, 32], iconAnchor: [w / 2, 16], popupAnchor: [0, -14] });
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
    top.appendChild(title);
    top.appendChild(x);
    var pills = el("div", "hkmap-pills");
    pills.setAttribute("role", "tablist");
    var all = el("button", "hkmap-pill on", MAPTX.all);
    all.type = "button";
    all.setAttribute("data-key", "all");
    pills.appendChild(all);
    LINE_ORDER.forEach(function (k) {
      var b = el("button", "hkmap-pill");
      b.type = "button";
      b.setAttribute("data-key", k);
      var dot = el("i", "hkmap-pdot" + (lineDashed(k) ? " dashed" : ""));
      dot.style.setProperty("--lc", LINE_COLOR[k]);
      b.appendChild(dot);
      b.appendChild(document.createTextNode(lineLabel(k)));
      pills.appendChild(b);
    });
    pills.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".hkmap-pill") : null;
      if (!b) return;
      var key = b.getAttribute("data-key");
      setMapFilter(key === mapFilter ? "all" : key, true);
    });
    var hint = el("p", "hkmap-hint");
    hint.innerHTML = '<span class="hkmap-hchip begin">1</span> ' + MAPTX.hintBegin + ' <span class="hkmap-hchip end">1</span> ' + MAPTX.hintEnd + ' <i class="hkmap-hdash"></i> ' + MAPTX.hintDash;
    bar.appendChild(top);
    bar.appendChild(pills);
    bar.appendChild(hint);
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
    stage.appendChild(holder);
    stage.appendChild(state);
    stage.appendChild(toast);
    stage.appendChild(mine);
    root.appendChild(bar);
    root.appendChild(stage);
    document.body.appendChild(root);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !root.hidden) closeMap(); });
    mapUi = { root: root, title: title, holder: holder, state: state, toast: toast, pills: pills, map: null, group: null, ends: null, lines: null, meMarker: null, meCircle: null, toastTimer: 0 };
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
  function drawMapLayers(fit) {
    var ui = mapUi, L = window.L;
    if (!ui || !ui.map) return;
    ui.group.clearLayers();
    ui.ends.clearLayers();
    ui.lines.clearLayers();
    var f = mapFilter;
    var routes = collectMapRoutes();
    var bounds = [];
    routes.slice().sort(function (a, b) { return (a.key === f ? 1 : 0) - (b.key === f ? 1 : 0); }).forEach(function (rt) {
      var active = f === "all" || f === rt.key;
      rt.parts.forEach(function (pts) {
        if (pts.length < 2) return;
        var opt = { color: rt.color, weight: active ? (f === "all" ? 4 : 6) : 3, opacity: active ? (rt.dashed ? 0.7 : 0.9) : 0.14, lineJoin: "round", lineCap: "round", interactive: false, smoothFactor: 1 };
        if (rt.dashed && active) opt.dashArray = "6 6";
        L.polyline(pts, opt).addTo(ui.lines);
        if (f === rt.key) pts.forEach(function (p) { bounds.push(p); });
      });
    });
    var all = [];
    collectMapStops().forEach(function (stop) {
      var show = shownLines(stop);
      if (!show.length) return;
      var isEnd = (stop.begin.length || stop.end.length) && (f === "all" || stop.begin.indexOf(f) >= 0 || stop.end.indexOf(f) >= 0);
      var m;
      if (isEnd) {
        m = L.marker([stop.lat, stop.lng], { icon: endIcon(L, stop), title: stop.name, keyboard: true, zIndexOffset: 500 });
        m.bindPopup(function () { return mapPopup(stop); }, { closeButton: true, minWidth: 200, maxWidth: 270, autoPanPadding: [24, 110] });
        ui.ends.addLayer(m);
      } else {
        m = L.marker([stop.lat, stop.lng], { icon: stopIcon(L, stop), title: stop.name, keyboard: true });
        m.bindPopup(function () { return mapPopup(stop); }, { closeButton: true, minWidth: 200, maxWidth: 270, autoPanPadding: [24, 110] });
        ui.group.addLayer(m);
      }
      all.push([stop.lat, stop.lng]);
    });
    if (fit) {
      var pts = f === "all" ? all : bounds;
      if (pts.length) ui.map.fitBounds(pts, { padding: [24, 24], maxZoom: f === "all" ? 11 : 15, animate: f !== "all" });
    }
  }
  function setMapFilter(key, fit) {
    mapFilter = key;
    if (mapUi && mapUi.map) mapUi.holder.classList.toggle("hkmap-lowz", mapUi.map.getZoom() < 12 && key === "all");
    if (mapUi) {
      var pills = mapUi.pills.querySelectorAll(".hkmap-pill");
      Array.prototype.forEach.call(pills, function (p) { p.classList.toggle("on", p.getAttribute("data-key") === key); });
      var on = mapUi.pills.querySelector(".hkmap-pill.on");
      if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: "nearest", inline: "center" }); } catch (e) {} }
      if (mapUi.map) { mapUi.map.closePopup(); drawMapLayers(fit); }
    }
  }
  function openMap(step) {
    mapStep = step === 2 ? 2 : 1;
    if (!mapUi) loadMapTx();
    var ui = mapUi || buildMapUi();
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
        L.tileLayer(MAP_TILES.url, { minZoom: 10, maxZoom: 18, attribution: MAP_TILES.attribution() }).addTo(ui.map);
        ui.map.setView([36.82, 27.14], 11);
        ui.lines = L.layerGroup().addTo(ui.map);
        ui.group = L.markerClusterGroup({
          maxClusterRadius: function () { return mapFilter === "all" ? 36 : 0; }, disableClusteringAtZoom: 15, showCoverageOnHover: false, spiderfyOnMaxZoom: false, zoomToBoundsOnClick: true,
          iconCreateFunction: function (c) {
            var n = c.getChildCount();
            return L.divIcon({ className: "hkmap-cl-wrap", html: '<span class="hkmap-cl">' + n + '</span>', iconSize: [38, 38], iconAnchor: [19, 19] });
          }
        });
        ui.map.addLayer(ui.group);
        ui.ends = L.layerGroup().addTo(ui.map);
        ui.map.on("zoomend", function () { ui.holder.classList.toggle("hkmap-lowz", ui.map.getZoom() < 12 && mapFilter === "all"); });
      }
      ui.map.invalidateSize();
      mapFilter = "all";
      ui.holder.classList.add("hkmap-lowz");
      Array.prototype.forEach.call(ui.pills.querySelectorAll(".hkmap-pill"), function (p) { p.classList.toggle("on", p.getAttribute("data-key") === "all"); });
      ui.pills.scrollLeft = 0;
      if (window.innerWidth < 700) drawMapLayers(true);
      else { drawMapLayers(false); ui.map.setView([36.82, 27.14], 11, { animate: false }); }
      var pos = myPos || (fromGeo && fromLat != null ? { lat: fromLat, lng: fromLng, acc: 60 } : (toGeo && toLat != null ? { lat: toLat, lng: toLng, acc: 60 } : null));
      if (pos) showMe(pos, false);
      setTimeout(function () { ui.map.invalidateSize(); }, 250);
    }).catch(function () {
      ui.state.hidden = false;
      ui.state.textContent = MAPTX.loadFail;
    });
  }
  function closeMap() {
    if (!mapUi) return;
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
    state: function () { return { filter: mapFilter }; }
  };
  boot();
})();
