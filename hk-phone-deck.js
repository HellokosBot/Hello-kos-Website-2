/* Turks netwerk: kaartenstapel met telefoons + keuzelijst voor de herkomst van de simkaart.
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

  function step(dir) {
    var list = cards(), n = list.length;
    if (!n || busy) return;
    stopHint();
    busy = true;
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
        openDetail(i);
      });
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetail(i); }
        else if (event.key === "ArrowLeft") { event.preventDefault(); step(1); }
        else if (event.key === "ArrowRight") { event.preventDefault(); step(-1); }
      });
      stage.appendChild(card);
    });
    $("phPrev").setAttribute("aria-label", t.prev);
    $("phNext").setAttribute("aria-label", t.next);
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

  function simShow() {
    var v = $("simSel").value;
    ["eu", "uk", "us", "sa", "other"].forEach(function (k) { $("sim_" + k).hidden = k !== v; });
  }

  $("phPrev").addEventListener("click", function () { step(1); });
  $("phNext").addEventListener("click", function () { step(-1); });
  $("phBack").addEventListener("click", closeDetail);
  $("simSel").addEventListener("change", simShow);
  document.addEventListener("hk-lang", function () { render(); simShow(); });
  render();
  simShow();
  playHint();
})();
