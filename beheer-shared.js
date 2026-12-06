/* Shared Beheer (admin) helpers. Reuse these in every admin form.
   HK_ADMIN_UI.clickSound()                  short audible click (WebAudio, no sound file)
   HK_ADMIN_UI.roundButton(letter, label, fn) round button (.btn-round) that clicks when pressed
   HK_ADMIN_UI.prefixInput(input, sym)       put a sign (euro, percent) in front of an input
   HK_ADMIN_UI.setPrefix(input, sym)         change that sign later
   HK_ADMIN_UI.plainInputs(root)             make typing, copy and paste work (no autofill-only mode)
   HK_ADMIN_UI.draftStore(key)               small localStorage helper: get, set, clear
   HK_ADMIN_UI.copyButton(labelEl, fn)       "neem over van vorige ..." button: round icon on the right, one press fills in
   HK_ADMIN_UI.buildTimeDays / syncTimeDays / fillTimeDays / readTimeDays / repeatTimeDays / clearTimeDays
                                             week days with two van-tot time slots each (bezorgtijden, afhalen) */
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

  var COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a8 8 0 017.75 6h-2.1A6 6 0 106 12H9l-4 4-4-4h3a8 8 0 018-8zm7.9 8H23l-4 4-4-4h2.9A6 6 0 0112 18v2a8 8 0 007.9-8z"/></svg>';

  // "Neem over van vorige ..." as a real button: a round icon on the right with the text in front of it.
  // It is pressed once and fills values in; it does not stay on or off.
  function copyButton(labelEl, handler) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn-copy";
    if (labelEl) b.appendChild(labelEl);
    var circle = document.createElement("span");
    circle.className = "circle";
    circle.innerHTML = COPY_ICON;
    b.appendChild(circle);
    b.addEventListener("click", function () {
      clickSound();
      b.classList.add("pressed");
      setTimeout(function () { b.classList.remove("pressed"); }, 160);
      if (handler) handler(b);
    });
    return b;
  }
  function flashDone(b) {
    if (!b) return;
    b.classList.add("done");
    setTimeout(function () { b.classList.remove("done"); }, 1200);
  }

  // Week days with two time slots each: van-tot, and later that day again van-tot.
  // days: [{ key: "mon", label: "Maandag", i18n: "dayMon" }], text: { from, to, later }.
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function timeLabel(word, key, cls) {
    var lab = el("label");
    var span = el("span");
    span.textContent = word || "";
    if (key) span.setAttribute("data-i18n", key);
    lab.appendChild(span);
    var input = el("input", cls);
    input.type = "time";
    lab.appendChild(input);
    return lab;
  }
  function buildTimeDays(box, days, text) {
    if (!box || box.childElementCount) return;
    days.forEach(function (day) {
      var row = el("div", "time-day");
      row.setAttribute("data-day", day.key);
      var on = el("label", "check");
      var box2 = el("input", "td-on");
      box2.type = "checkbox";
      var word = el("span");
      word.textContent = day.label || day.key;
      if (day.i18n) word.setAttribute("data-i18n", day.i18n);
      on.appendChild(box2);
      on.appendChild(document.createTextNode(" "));
      on.appendChild(word);
      row.appendChild(on);
      var slots = el("div", "td-slots");
      slots.hidden = true;
      var one = el("div", "td-slot");
      one.appendChild(timeLabel(text.from, text.fromKey, "td-f1"));
      one.appendChild(timeLabel(text.to, text.toKey, "td-t1"));
      var later = el("span", "hint td-later");
      later.textContent = text.later || "";
      if (text.laterKey) later.setAttribute("data-i18n", text.laterKey);
      var two = el("div", "td-slot");
      two.appendChild(timeLabel(text.from, text.fromKey, "td-f2"));
      two.appendChild(timeLabel(text.to, text.toKey, "td-t2"));
      slots.appendChild(one);
      slots.appendChild(later);
      slots.appendChild(two);
      row.appendChild(slots);
      box.appendChild(row);
    });
  }
  function rowsOf(box) { return box ? Array.prototype.slice.call(box.querySelectorAll(".time-day")) : []; }
  var SLOT_CLASSES = ["td-f1", "td-t1", "td-f2", "td-t2"];
  function syncTimeDays(box) {
    var count = 0;
    rowsOf(box).forEach(function (row) {
      var on = row.querySelector(".td-on").checked;
      if (on) count++;
      row.querySelector(".td-slots").hidden = !on;
      if (!on) SLOT_CLASSES.forEach(function (c) { row.querySelector("." + c).value = ""; });
    });
    return count;
  }
  function clearTimeDays(box) {
    rowsOf(box).forEach(function (row) { row.querySelector(".td-on").checked = false; });
    syncTimeDays(box);
  }
  function fillTimeDays(box, data) {
    clearTimeDays(box);
    if (!data || typeof data !== "object") return;
    rowsOf(box).forEach(function (row) {
      var list = data[row.getAttribute("data-day")];
      if (!Array.isArray(list) || !list.length) return;
      row.querySelector(".td-on").checked = true;
      row.querySelector(".td-slots").hidden = false;
      row.querySelector(".td-f1").value = (list[0] && list[0].from) || "";
      row.querySelector(".td-t1").value = (list[0] && list[0].to) || "";
      row.querySelector(".td-f2").value = (list[1] && list[1].from) || "";
      row.querySelector(".td-t2").value = (list[1] && list[1].to) || "";
    });
  }
  // Returns { data, problems: [{ el, row }] }. A ticked day needs van and tot; the second slot is optional
  // but needs both when one is filled in; tot must be later than van.
  function readTimeDays(box) {
    var data = {};
    var problems = [];
    rowsOf(box).forEach(function (row) {
      if (!row.querySelector(".td-on").checked) return;
      var f1 = row.querySelector(".td-f1"), t1 = row.querySelector(".td-t1");
      var f2 = row.querySelector(".td-f2"), t2 = row.querySelector(".td-t2");
      var list = [];
      var a = String(f1.value || "").slice(0, 5), b = String(t1.value || "").slice(0, 5);
      if (!a || !b || b <= a) { problems.push({ el: !a ? f1 : t1, row: row }); return; }
      list.push({ from: a, to: b });
      var c = String(f2.value || "").slice(0, 5), d = String(t2.value || "").slice(0, 5);
      if (c || d) {
        if (!c || !d || d <= c) { problems.push({ el: !c ? f2 : t2, row: row }); return; }
        list.push({ from: c, to: d });
      }
      data[row.getAttribute("data-day")] = list;
    });
    return { data: data, problems: problems };
  }
  // H: copy the first ticked day that has van and tot to every day. Returns false when there is none.
  function repeatTimeDays(box) {
    var rows = rowsOf(box);
    var src = null;
    rows.forEach(function (row) {
      if (src) return;
      if (row.querySelector(".td-on").checked && row.querySelector(".td-f1").value && row.querySelector(".td-t1").value) src = row;
    });
    if (!src) return false;
    var values = SLOT_CLASSES.map(function (c) { return src.querySelector("." + c).value; });
    rows.forEach(function (row) {
      row.querySelector(".td-on").checked = true;
      row.querySelector(".td-slots").hidden = false;
      SLOT_CLASSES.forEach(function (c, i) { row.querySelector("." + c).value = values[i]; });
    });
    return true;
  }

  window.HK_ADMIN_UI = {
    copyButton: copyButton,
    flashDone: flashDone,
    buildTimeDays: buildTimeDays,
    syncTimeDays: syncTimeDays,
    clearTimeDays: clearTimeDays,
    fillTimeDays: fillTimeDays,
    readTimeDays: readTimeDays,
    repeatTimeDays: repeatTimeDays,
    clickSound: clickSound,
    roundButton: roundButton,
    prefixInput: prefixInput,
    setPrefix: setPrefix,
    plainInputs: plainInputs,
    draftStore: draftStore
  };
})();
