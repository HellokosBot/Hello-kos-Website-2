/* Turks netwerk: kaartenstapel met telefoons, alleen swipen (geen pijlknoppen).
   Zelfde swipe-gedrag als huren-fiets-deck.js: horizontaal vegen = volgende kaart,
   verticaal vegen = gewoon de pagina scrollen (touch-action: pan-y). */
(function () {
  var PHONES = [
    { id: "iphone", os: "ios", img: "wjd-phone-iphone.jpg" },
    { id: "samsung", os: "android", img: "wjd-phone-samsung.jpg" },
    { id: "pixel", os: "android", img: "wjd-phone-pixel.jpg" },
    { id: "oneplus", os: "android", img: "wjd-phone-oneplus.jpg" },
    { id: "xiaomi", os: "android", img: "wjd-phone-xiaomi.jpg" },
    { id: "motorola", os: "android", img: "wjd-phone-motorola.jpg" },
    { id: "other", os: "android", img: "wjd-phone-other.jpg" }
  ];
  var LIGHT_BG = { samsung: 1, pixel: 1, xiaomi: 1, motorola: 1, other: 1 };
  var index = 0, busy = false, drag = null, suppressClick = false, hintTimers = [], hintOn = false, hinted = false;
  var openId = null;

  function lang() {
    var v = "nl";
    try { v = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return window.HK_DICT && window.HK_DICT[v] ? v : "nl";
  }
  function T() { return window.HK_DICT[lang()]; }
  function $(id) { return document.getElementById(id); }
  function cards() { return Array.prototype.slice.call(document.querySelectorAll(".ph-card")); }

  function place() {
    var list = cards(), n = list.length;
    list.forEach(function (card, i) {
      var rel = (i - index + n) % n;
      card.style.transition = "none";
      card.style.zIndex = String(n - rel);
      card.style.pointerEvents = rel === 0 ? "auto" : "none";
      card.setAttribute("aria-hidden", rel === 0 ? "false" : "true");
      card.tabIndex = rel === 0 ? 0 : -1;
      if (rel === 0) card.style.transform = "translate3d(0,0,0) rotate(0deg)";
      else if (rel === 1) card.style.transform = "translate3d(0,12px,0) scale(0.96) rotate(0deg)";
      else card.style.transform = "translate3d(0,18px,0) scale(0.92) rotate(0deg)";
    });
    var c = $("phCount");
    if (c) c.textContent = (index + 1) + " / " + n;
  }

  function stopHint() {
    hintTimers.forEach(function (id) { window.clearTimeout(id); });
    hintTimers = []; hintOn = false;
  }
  function playHint() {
    if (hinted) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hinted = true; hintOn = true;
    function later(fn, ms) {
      hintTimers.push(window.setTimeout(function () { if (!hintOn || busy || drag) return; fn(); }, ms));
    }
    function nudge(x, rot) {
      var card = cards()[index];
      if (!card) return;
      card.style.transition = "transform .38s ease";
      card.style.transform = "translate3d(" + x + "px,0,0) rotate(" + rot + "deg)";
    }
    later(function () { nudge(-46, -8); }, 700);
    later(function () { nudge(0, 0); }, 1180);
    later(function () { nudge(46, 8); }, 1660);
    later(function () { nudge(0, 0); hintOn = false; }, 2140);
  }


  /* Geluid: zelfde Web Audio-aanpak als de Pushberichten-kaart (hk-push.js), geen audiobestanden.
     AudioContext wordt pas bij de eerste aanraking gemaakt/hervat (browsers blokkeren audio daarvoor). */
  var audioCtx = null;
  function ctx() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === "suspended") audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function unlockAudio() { ctx(); }
  document.addEventListener("pointerdown", unlockAudio, { passive: true });
  document.addEventListener("touchstart", unlockAudio, { passive: true });
  document.addEventListener("keydown", unlockAudio);

  function playClick() {
    var c = ctx();
    if (c) {
      try {
        var t = c.currentTime;
        var osc = c.createOscillator();
        var gain = c.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(980, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.045);
        gain.gain.setValueAtTime(0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start(t);
        osc.stop(t + 0.055);
      } catch (e) {}
    }
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
  }

  function whoosh() {
    var c = ctx();
    if (!c) return;
    try {
      var t = c.currentTime;
      var length = Math.floor(c.sampleRate * 0.22);
      var buffer = c.createBuffer(1, length, c.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < length; i++) {
        var fade = 1 - i / length;
        data[i] = (Math.random() * 2 - 1) * fade * fade;
      }
      var source = c.createBufferSource();
      source.buffer = buffer;
      var filter = c.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 0.6;
      filter.frequency.setValueAtTime(420, t);
      filter.frequency.exponentialRampToValueAtTime(1600, t + 0.07);
      filter.frequency.exponentialRampToValueAtTime(280, t + 0.2);
      var gain = c.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.06, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(c.destination);
      source.start(t);
      source.stop(t + 0.21);
    } catch (e) {}
  }

  function step(dir) {
    var list = cards(), n = list.length;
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

  function name(p) { return T()["n_" + p.id]; }

  function render() {
    var t = T(), stage = $("phStage");
    stage.textContent = "";
    PHONES.forEach(function (p, i) {
      var card = document.createElement("article");
      card.className = "ph-card";
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", name(p) + ". " + t.tap);
      var photo = document.createElement("div");
      photo.className = "ph-photo";
      var img = document.createElement("img");
      img.alt = ""; img.src = p.img; img.draggable = false;
      if (LIGHT_BG[p.id]) img.setAttribute("data-blend", "1");
      photo.appendChild(img);
      card.appendChild(photo);
      var info = document.createElement("div");
      info.className = "ph-info";
      var title = document.createElement("strong"); title.textContent = name(p);
      var os = document.createElement("span"); os.textContent = p.os === "ios" ? t.sub_ios : t.sub_android;
      var tap = document.createElement("em"); tap.textContent = t.tap;
      info.appendChild(title); info.appendChild(os); info.appendChild(tap);
      card.appendChild(info);

      card.addEventListener("pointerdown", function (event) {
        if (busy || card !== cards()[index]) return;
        stopHint();
        drag = { x: event.clientX, dx: 0, id: event.pointerId };
        try { card.setPointerCapture(event.pointerId); } catch (e) {}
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
      card.addEventListener("click", function () {
        if (suppressClick) { suppressClick = false; return; }
        playClick();
        openDetail(i);
      });
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetail(i); }
        else if (event.key === "ArrowLeft") { event.preventDefault(); step(1); }
        else if (event.key === "ArrowRight") { event.preventDefault(); step(-1); }
      });
      stage.appendChild(card);
    });
    $("phBack").textContent = t.backDeck;
    if (index >= PHONES.length) index = 0;
    place();
    if (openId) fillDetail(openId);
  }

  function fillDetail(id) {
    var t = T(), p = PHONES.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    $("phDetailTitle").textContent = name(p);
    var img = $("phDetailImg"); img.src = p.img;
    if (LIGHT_BG[p.id]) img.setAttribute("data-blend", "1"); else img.removeAttribute("data-blend");
    var ol = $("phSteps");
    ol.textContent = "";
    (t["st_" + id] || []).concat([t.pickNet]).forEach(function (html) {
      var li = document.createElement("li");
      li.innerHTML = html;
      ol.appendChild(li);
    });
  }

  function openDetail(i) {
    var p = PHONES[i];
    if (!p) return;
    openId = p.id; index = i;
    fillDetail(p.id);
    $("phDeck").hidden = true;
    $("phDetail").hidden = false;
    $("phDetail").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function closeDetail() {
    openId = null;
    $("phDetail").hidden = true;
    $("phDeck").hidden = false;
    place();
    $("steps").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  $("phBack").addEventListener("click", function () { playClick(); closeDetail(); });
  document.addEventListener("hk-lang", function () { render(); });
  render();
  playHint();
})();
