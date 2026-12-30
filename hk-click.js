/* Soft click, a short haptic tick, and a press class for tappable controls. */
(function () {
  "use strict";
  var ctx = null;
  var last = 0;
  var pressed = null;

  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function playClickSound(ac) {
    if (ac) {
      var dur = 0.02;
      var n = Math.max(1, Math.floor(ac.sampleRate * dur));
      var buf = ac.createBuffer(1, n, ac.sampleRate);
      var data = buf.getChannelData(0);
      var i;
      for (i = 0; i < n; i++) {
        var env = 1 - i / n;
        data[i] = (Math.random() * 2 - 1) * env * env;
      }
      var src = ac.createBufferSource();
      src.buffer = buf;
      var filter = ac.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.value = 1400;
      var gain = ac.createGain();
      gain.gain.setValueAtTime(0.09, ac.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      src.start();
      src.stop(ac.currentTime + dur);
    }
  }

  function tick(deferUntilRunning) {
    var now = Date.now();
    if (now - last < 280) return;
    last = now;
    var ac = audio();
    if (ac) {
      if (deferUntilRunning === true && ac.state !== "running") {
        var resumed = ac.resume();
        if (resumed && resumed.then) {
          resumed.then(function () {
            if (ac.state === "running" && Date.now() - now < 1000) playClickSound(ac);
          }).catch(function () {});
        }
      } else {
        playClickSound(ac);
      }
    }
    if (navigator.vibrate) {
      try { navigator.vibrate(10); } catch (e) {}
    }
  }

  function unlockSwipeAudio() {
    try {
      var ac = audio();
      if (!ac) return;
      if (ac.state !== "running") {
        var resumed = ac.resume();
        if (resumed && resumed.catch) resumed.catch(function () {});
        /* Silent sample unlocks Web Audio on iOS during a user gesture. */
        var silent = ac.createBufferSource();
        silent.buffer = ac.createBuffer(1, 1, ac.sampleRate);
        silent.connect(ac.destination);
        silent.start(0);
      }
    } catch (e) {}
  }

  window.HKClickSound = {
    unlock: unlockSwipeAudio,
    playSwipe: function () {
      try {
        unlockSwipeAudio();
        tick(true);
      } catch (e) {}
    }
  };

  function pressable(node) {
    if (!node || !node.closest) return null;
    var el = node.closest("a, button, [role='button'], summary, input[type='button'], input[type='submit'], .btn, .row, .card");
    if (!el) return null;
    if (el.matches(":disabled") || el.getAttribute("aria-disabled") === "true") return null;
    if (el.matches("a")) {
      if (!el.hasAttribute("href") && el.getAttribute("role") !== "button") return null;
      return el;
    }
    if (el.matches("button, summary, input, [role='button']")) return el;
    /* div.row and article.card are not buttons */
    return null;
  }

  function down(e) {
    if (e.button != null && e.button !== 0) return;
    var el = pressable(e.target);
    if (!el) return;
    if (pressed && pressed !== el) pressed.classList.remove("hk-pressed");
    pressed = el;
    el.classList.add("hk-pressed");
    tick();
  }

  function up() {
    if (!pressed) return;
    pressed.classList.remove("hk-pressed");
    pressed = null;
  }

  document.addEventListener("pointerdown", down, true);
  document.addEventListener("pointerup", up, true);
  document.addEventListener("pointercancel", up, true);
  document.addEventListener("click", function (e) {
    if (pressable(e.target)) tick();
  }, true);

  /* Inline SVG map logos stay blank on Android until the press filter paints them.
     Real image files stay visible. */
  function dressMaps() {
    var links = document.querySelectorAll('a[href*="google.com/maps"], a[href*="maps.google.com"], a[href*="maps.app.goo.gl"], a[href*="maps.apple.com"]');
    var i, a, apple, img, svg, span, raw, next;
    for (i = 0; i < links.length; i++) {
      a = links[i];
      if (!a.getAttribute("target")) a.target = "_blank";
      if ((a.getAttribute("rel") || "").indexOf("noopener") < 0) a.rel = "noopener";
      apple = a.href.indexOf("apple.com") >= 0;
      if (!a.querySelector("img.map-logo")) {
        img = document.createElement("img");
        img.className = "map-logo";
        img.src = "img/icons/" + (apple ? "apple-maps.png" : "google-maps.png");
        img.alt = apple ? "Apple" : "Google";
        img.width = 24;
        img.height = 24;
        svg = a.querySelector("svg");
        if (svg) a.removeChild(svg);
        a.insertBefore(img, a.firstChild);
      }
      span = a.querySelector("span");
      raw = (span ? span.textContent : a.textContent).replace(/\s+/g, " ").trim();
      next = apple ? "Apple" : "Google";
      if (raw && raw.length < 28 && /maps|iphone|google|apple/i.test(raw) && raw !== next) {
        if (span) span.textContent = next;
        else {
          var node = a.firstChild, nxt;
          while (node) {
            nxt = node.nextSibling;
            if (node.nodeType === 3) a.removeChild(node);
            node = nxt;
          }
          a.appendChild(document.createTextNode(next));
        }
      }
    }
  }
  function watchMaps() {
    dressMaps();
    if (!document.body || !window.MutationObserver) return;
    var obs = new MutationObserver(function () { dressMaps(); });
    obs.observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", watchMaps);
  else watchMaps();
})();
