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

  function tick() {
    var now = Date.now();
    if (now - last < 280) return;
    last = now;
    var ac = audio();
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
    if (navigator.vibrate) {
      try { navigator.vibrate(10); } catch (e) {}
    }
  }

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
})();
