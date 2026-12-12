(function () {
  var IDS = ["kos", "kalymnos", "leros", "nisyros", "symi", "patmos", "rhodos", "thessaloniki", "serres", "kavala", "alexandroupoli", "larissa"];
  var index = 0;
  var busy = false;
  var drag = null;
  var suppressClick = false;
  var audioCtx = null;
  var hintTimers = [];
  var hintOn = false;
  var userMoved = false;
  var repeatTimer = null;

  function lang() {
    var value = "nl";
    try { value = localStorage.getItem("hk-lang") || document.documentElement.lang || "nl"; } catch (e) {}
    return window.HK_DICT && window.HK_DICT[value] ? value : "nl";
  }
  function pack() { return window.HK_DICT[lang()] || window.HK_DICT.nl; }
  function region(id) {
    var list = pack().pitas || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return { id: id, name: id, yes: [], no: [], note: "" };
  }

  function whoosh() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    try {
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      var t = audioCtx.currentTime;
      var length = Math.floor(audioCtx.sampleRate * 0.22);
      var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < length; i++) {
        var fade = 1 - i / length;
        data[i] = (Math.random() * 2 - 1) * fade * fade;
      }
      var source = audioCtx.createBufferSource();
      source.buffer = buffer;
      var filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 0.6;
      filter.frequency.setValueAtTime(420, t);
      filter.frequency.exponentialRampToValueAtTime(1600, t + 0.07);
      filter.frequency.exponentialRampToValueAtTime(280, t + 0.2);
      var gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      source.start(t);
      source.stop(t + 0.21);
    } catch (e) {}
  }

  function cards() { return Array.prototype.slice.call(document.querySelectorAll("#deckStage .deck-card")); }

  function stopHint() {
    hintTimers.forEach(function (id) { window.clearTimeout(id); });
    hintTimers = [];
    if (repeatTimer) { window.clearTimeout(repeatTimer); repeatTimer = null; }
    hintOn = false;
    userMoved = true;
    var list = cards();
    var card = list[index];
    if (card && !busy && !drag) {
      card.style.transition = "transform .2s ease";
      card.style.transform = "translate3d(0,0,0) rotate(0deg)";
    }
  }

  function playHint() {
    if (userMoved || hintOn || busy || drag) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hintOn = true;
    function later(fn, ms) {
      hintTimers.push(window.setTimeout(function () {
        if (!hintOn || userMoved || busy || drag) return;
        fn();
      }, ms));
    }
    function nudge(x, rot) {
      var list = cards();
      var card = list[index];
      if (!card) return;
      card.style.transition = "transform .28s ease";
      card.style.transform = "translate3d(" + x + "px,0,0) rotate(" + rot + "deg)";
    }
    later(function () { nudge(-46, -8); }, 180);
    later(function () { nudge(0, 0); }, 520);
    later(function () { nudge(46, 8); }, 860);
    later(function () { nudge(0, 0); }, 1200);
    later(function () {
      hintOn = false;
      if (userMoved) return;
      repeatTimer = window.setTimeout(playHint, 3200);
    }, 1280);
  }

  function armHint() {
    if (userMoved) return;
    var deck = document.getElementById("deck");
    if (!deck) return;
    if (!window.IntersectionObserver) { playHint(); return; }
    var seen = false;
    var io = new IntersectionObserver(function (entries) {
      if (seen || userMoved) return;
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      seen = true;
      io.disconnect();
      playHint();
    }, { threshold: 0.45 });
    io.observe(deck);
  }

  function count() {
    var el = document.getElementById("deckCount");
    if (el) el.textContent = (index + 1) + " / " + IDS.length;
  }

  function place() {
    var list = cards();
    var n = list.length;
    list.forEach(function (card, i) {
      var rel = (i - index + n) % n;
      card.style.transition = "none";
      card.style.zIndex = String(n - rel);
      card.style.pointerEvents = rel === 0 ? "auto" : "none";
      if (rel === 0) card.style.transform = "translate3d(0,0,0) rotate(0deg)";
      else if (rel === 1) card.style.transform = "translate3d(0,12px,0) scale(0.96) rotate(0deg)";
      else card.style.transform = "translate3d(0,18px,0) scale(0.92) rotate(0deg)";
    });
    count();
  }

  function step(dir) {
    var list = cards();
    var n = list.length;
    if (!n || busy) return;
    stopHint();
    busy = true;
    whoosh();
    var card = list[index];
    card.style.transition = "transform .28s ease";
    card.style.transform = "translate3d(" + (dir * 120) + "%,0,0) rotate(" + (dir * 16) + "deg)";
    window.setTimeout(function () {
      index = (index + (dir < 0 ? 1 : n - 1)) % n;
      place();
      busy = false;
    }, 280);
  }

  function chip(text, off) {
    var el = document.createElement("span");
    el.className = off ? "chip no" : "chip";
    el.textContent = text;
    return el;
  }

  function render() {
    var stage = document.getElementById("deckStage");
    if (!stage) return;
    var t = pack();
    stage.textContent = "";
    IDS.forEach(function (id) {
      var item = region(id);
      var card = document.createElement("article");
      card.className = "deck-card";
      var body = document.createElement("div");
      body.className = "deck-body";
      var name = document.createElement("h3");
      name.className = "deck-name";
      name.appendChild(document.createTextNode(item.name || id));
      if (item.here) {
        var badge = document.createElement("span");
        badge.className = "here";
        badge.textContent = t.here || "Hier ben je";
        name.appendChild(badge);
      }
      body.appendChild(name);
      var chips = document.createElement("div");
      chips.className = "chips";
      (item.yes || []).forEach(function (label) { chips.appendChild(chip(label, false)); });
      (item.no || []).forEach(function (label) { chips.appendChild(chip(label, true)); });
      body.appendChild(chips);
      var note = document.createElement("p");
      note.className = "note";
      note.textContent = item.note || "";
      body.appendChild(note);
      card.appendChild(body);
      var photo = document.createElement("div");
      photo.className = "deck-photo";
      var img = document.createElement("img");
      img.className = "zoomable";
      img.setAttribute("data-group", "pitas");
      img.alt = item.name || id;
      img.src = "img/hk/pita-" + id + ".jpg";
      photo.appendChild(img);
      card.appendChild(photo);
      card.addEventListener("pointerdown", function (event) {
        if (busy || card !== cards()[index]) return;
        stopHint();
        drag = { x: event.clientX, dx: 0, id: event.pointerId };
        try { card.setPointerCapture(event.pointerId); } catch (err) {}
        card.style.transition = "none";
      });
      card.addEventListener("pointermove", function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        drag.dx = event.clientX - drag.x;
        var rot = Math.max(-18, Math.min(18, drag.dx / 14));
        card.style.transform = "translate3d(" + drag.dx + "px,0,0) rotate(" + rot + "deg)";
      });
      function end(event) {
        if (!drag || event.pointerId !== drag.id) return;
        var dx = drag.dx;
        drag = null;
        suppressClick = Math.abs(dx) > 12;
        if (Math.abs(dx) > 72) step(dx < 0 ? -1 : 1);
        else {
          card.style.transition = "transform .22s ease";
          card.style.transform = "translate3d(0,0,0) rotate(0deg)";
        }
      }
      card.addEventListener("pointerup", end);
      card.addEventListener("pointercancel", end);
      stage.appendChild(card);
    });
    if (index >= IDS.length) index = 0;
    place();
    var prev = document.getElementById("deckPrev");
    var next = document.getElementById("deckNext");
    if (prev) prev.setAttribute("aria-label", t.prev || "Vorige");
    if (next) next.setAttribute("aria-label", t.next || "Volgende");
  }

  document.getElementById("deck").addEventListener("click", function (event) {
    if (!suppressClick) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);
  document.getElementById("deckPrev").addEventListener("click", function () { stopHint(); step(1); });
  document.getElementById("deckNext").addEventListener("click", function () { stopHint(); step(-1); });
  document.addEventListener("hk-lang", function () {
    if (!userMoved) {
      hintTimers.forEach(function (id) { window.clearTimeout(id); });
      hintTimers = [];
      if (repeatTimer) { window.clearTimeout(repeatTimer); repeatTimer = null; }
      hintOn = false;
    }
    render();
    if (!userMoved) playHint();
  });
  render();
  armHint();
})();
