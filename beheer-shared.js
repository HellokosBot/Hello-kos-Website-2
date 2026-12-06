/* Shared Beheer (admin) helpers. Reuse these in every admin form.
   HK_ADMIN_UI.clickSound()                  short audible click (WebAudio, no sound file)
   HK_ADMIN_UI.roundButton(letter, label, fn) round button (.btn-round) that clicks when pressed
   HK_ADMIN_UI.prefixInput(input, sym)       put a sign (euro, percent) in front of an input
   HK_ADMIN_UI.setPrefix(input, sym)         change that sign later
   HK_ADMIN_UI.plainInputs(root)             make typing, copy and paste work (no autofill-only mode)
   HK_ADMIN_UI.draftStore(key)               small localStorage helper: get, set, clear */
(function () {
  var ctx = null;

  function audioContext() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended" && ctx.resume) ctx.resume();
    return ctx;
  }

  // A short, dry click: a very short tone that falls fast plus a tiny burst of noise.
  function clickSound() {
    try {
      if (navigator.vibrate) navigator.vibrate(12);
    } catch (e) {}
    try {
      var ac = audioContext();
      if (!ac) return;
      var t = ac.currentTime;
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(2200, t);
      osc.frequency.exponentialRampToValueAtTime(260, t + 0.03);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.4, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(t);
      osc.stop(t + 0.06);
      var length = Math.floor(ac.sampleRate * 0.02);
      var buffer = ac.createBuffer(1, length, ac.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      var noise = ac.createBufferSource();
      var noiseGain = ac.createGain();
      noise.buffer = buffer;
      noiseGain.gain.value = 0.25;
      noise.connect(noiseGain);
      noiseGain.connect(ac.destination);
      noise.start(t);
    } catch (e) {}
  }

  function roundButton(letter, label, handler) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn-round";
    b.textContent = letter;
    if (label) { b.title = label; b.setAttribute("aria-label", label); }
    b.addEventListener("click", function () {
      clickSound();
      b.classList.add("pressed");
      setTimeout(function () { b.classList.remove("pressed"); }, 140);
      if (handler) handler(b);
    });
    return b;
  }

  function setPrefix(input, sym) {
    var wrap = input && input.parentElement;
    if (!wrap || !wrap.classList.contains("in-prefix")) return;
    var span = wrap.querySelector(":scope > .sym");
    if (span && span.textContent !== sym) span.textContent = sym;
    wrap.classList.toggle("end", sym === "%");
  }

  function prefixInput(input, sym) {
    if (!input) return;
    var parent = input.parentElement;
    if (parent && parent.classList.contains("in-prefix")) { setPrefix(input, sym); return; }
    var wrap = document.createElement("span");
    wrap.className = "in-prefix";
    var span = document.createElement("span");
    span.className = "sym";
    span.setAttribute("aria-hidden", "true");
    wrap.appendChild(span);
    parent.insertBefore(wrap, input);
    wrap.appendChild(input);
    setPrefix(input, sym);
  }

  // No autofill-only typing: copy and paste always work in every field.
  function plainInputs(root) {
    Array.prototype.forEach.call(root.querySelectorAll("input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea"), function (el) {
      if (!el.hasAttribute("autocomplete")) el.setAttribute("autocomplete", "off");
    });
  }

  function draftStore(key) {
    return {
      get: function () { try { return localStorage.getItem(key); } catch (e) { return null; } },
      set: function (raw) { try { localStorage.setItem(key, raw); } catch (e) {} },
      clear: function () { try { localStorage.removeItem(key); } catch (e) {} }
    };
  }

  window.HK_ADMIN_UI = {
    clickSound: clickSound,
    roundButton: roundButton,
    prefixInput: prefixInput,
    setPrefix: setPrefix,
    plainInputs: plainInputs,
    draftStore: draftStore
  };
})();
