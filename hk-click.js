/* Soft click, a short haptic tick, and a press class for tappable controls. */
(function () {
  "use strict";
  var ctx = null;
  var last = 0;
  var pressed = null;
  var noise = null;
  var lastSwipe = 0;

  function resume(ac) {
    try {
      var result = ac.resume();
      if (result && result.catch) result.catch(function () {});
      return result;
    } catch (e) { return null; }
  }

  function audio() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx || ctx.state === "closed") {
      ctx = new AC();
      noise = null;
    }
    if (ctx.state !== "running") resume(ctx);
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
        var resumed = resume(ac);
        if (resumed && resumed.then) {
          resumed.then(function () {
            if (ac.state === "running" && Date.now() - now < 1000) playClickSound(ac);
          }).catch(function () {});
        }
      } else {
        playClickSound(ac);
      }
    }
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
      try { navigator.vibrate(10); } catch (e) {}
    }
  }

  function unlockSwipeAudio() {
    try {
      var ac = audio();
      if (!ac) return;
      if (ac.state !== "running") {
        var resumed = resume(ac);
        if (resumed && resumed.catch) resumed.catch(function () {});
        /* Silent sample unlocks Web Audio on iOS during a user gesture. */
        var silent = ac.createBufferSource();
        silent.buffer = ac.createBuffer(1, 1, ac.sampleRate);
        silent.connect(ac.destination);
        silent.start(0);
      }
    } catch (e) {}
  }

  function playWhooshSound(ac, dir) {
    var dur = 0.15;
    if (!noise) {
      var n = Math.max(1, Math.floor(ac.sampleRate * dur));
      noise = ac.createBuffer(1, n, ac.sampleRate);
      var data = noise.getChannelData(0);
      var smooth = 0;
      for (var i = 0; i < n; i++) {
        smooth = smooth * 0.35 + (Math.random() * 2 - 1) * 0.65;
        var env = Math.sin(Math.PI * i / Math.max(1, n - 1));
        data[i] = smooth * env * env;
      }
    }
    var t = ac.currentTime + 0.008;
    var left = dir < 0 || dir === "left" || dir === "next";
    var src = ac.createBufferSource();
    src.buffer = noise;
    var band = ac.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 0.7;
    band.frequency.setValueAtTime(left ? 480 : 560, t);
    band.frequency.exponentialRampToValueAtTime(left ? 1250 : 1150, t + 0.055);
    band.frequency.exponentialRampToValueAtTime(380, t + dur);
    var soft = ac.createBiquadFilter();
    soft.type = "lowpass";
    soft.frequency.value = 2800;
    var gain = ac.createGain();
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.035);
    gain.gain.linearRampToValueAtTime(0.10, t + 0.085);
    gain.gain.linearRampToValueAtTime(0, t + dur);
    src.connect(band);
    band.connect(soft);
    soft.connect(gain);
    gain.connect(ac.destination);
    src.onended = function () {
      try {
        src.disconnect(); band.disconnect(); soft.disconnect(); gain.disconnect();
      } catch (e) {}
    };
    src.start(t);
    src.stop(t + dur);
  }

  function playSwipe(dir) {
    try {
      var now = Date.now();
      if (now - lastSwipe < 120) return false;
      lastSwipe = now;
      /* Vorige/Volgende already play the normal click on press.
         Reuse that click so every card change has one click and one whoosh. */
      var needsClick = now - last >= 280;
      last = now;
      var ac = audio();
      if (ac) {
        var playBoth = function () {
          try {
            if (needsClick) playClickSound(ac);
            playWhooshSound(ac, dir);
          } catch (e) {}
        };
        if (ac.state === "running") {
          playBoth();
        } else {
          var resumed = resume(ac);
          if (resumed && resumed.then) {
            resumed.then(function () {
              if (ac.state === "running" && Date.now() - now < 1000) playBoth();
            }).catch(function () {});
          }
        }
      }
      if (needsClick && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
        try { navigator.vibrate(10); } catch (e) {}
      }
      return true;
    } catch (e) { return false; }
  }

  window.hkPlaySwipe = playSwipe;
  window.HKClickSound = {
    unlock: unlockSwipeAudio,
    playSwipe: playSwipe
  };

  /* Unlock only after a real interaction; iOS activates audio on touchend. */
  function unlockOnInteraction(e) {
    try {
      if (e.isTrusted === false) return;
      if (!ctx || ctx.state !== "running") unlockSwipeAudio();
    } catch (err) {}
  }
  ["pointerdown", "pointerup", "touchend", "keydown"].forEach(function (name) {
    window.addEventListener(name, function (e) {
      if (name === "pointerdown" && e.button != null && e.button !== 0) return;
      unlockOnInteraction(e);
    }, { capture: true, passive: true });
  });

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
    try { handleDown(e); } catch (err) {}
  }

  function handleDown(e) {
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
    try { if (pressable(e.target)) tick(); } catch (err) {}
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
