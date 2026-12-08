/* Gedeeld voor de bovenfoto (hero) van Hello Kos. Neem hk-hero.css + hk-hero.js op in nieuwe pagina's.
   1) Tagline onder het logo in de gekozen taal: voegt in elk .brand-blok met logo-header.svg een SVG-tekst toe
      met data-i18n="tagline" (vertalingen in home-dict.js). Nederlands = originele tagline in het logo-plaatje.
      Taalwissel: luistert naar het "hk-lang"-event van hello-kos-i18n.js.
   2) Kleuren onder de foto: leest de bovenfoto in <header class="banner">, middelt links/midden/rechts in de
      onderste strook van het zichtbare deel en zet --hk-c1/--hk-c2/--hk-c3 op de .hk-hero-bleed eronder.
      Lukt het meten niet, dan blijft de CSS-fallback (data-hk-fallback="l,m,r" op de bleed) staan. */
(function () {
  var NS = "http://www.w3.org/2000/svg";

  function addTagline() {
    var brands = document.querySelectorAll(".banner .brand");
    for (var i = 0; i < brands.length; i++) {
      var brand = brands[i];
      var img = brand.querySelector('img[src*="logo-header.svg"]');
      if (!img) continue;
      img.setAttribute("data-hk-logo", "1");
      if (brand.querySelector(".hk-brand-tagline")) continue;
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "hk-brand-tagline");
      svg.setAttribute("viewBox", "0 0 977 418");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      var text = document.createElementNS(NS, "text");
      text.setAttribute("data-i18n", "tagline");
      text.setAttribute("x", "524");
      text.setAttribute("y", "374");
      text.setAttribute("text-anchor", "middle");
      text.setAttribute("dominant-baseline", "central");
      svg.appendChild(text);
      brand.appendChild(svg);
    }
  }

  function applyLang() {
    if (window.HK_I18N && window.HK_I18N.apply) window.HK_I18N.apply(window.HK_I18N.getLang());
  }

  function hex(r, g, b) {
    function h(v) { v = Math.round(v); return (v < 16 ? "0" : "") + v.toString(16); }
    return "#" + h(r) + h(g) + h(b);
  }

  /* Zichtbaar deel van de foto bij object-fit: cover + object-position. */
  function visibleRect(img) {
    var nw = img.naturalWidth, nh = img.naturalHeight;
    var bw = img.clientWidth || nw, bh = img.clientHeight || nh;
    var scale = Math.max(bw / nw, bh / nh);
    var sw = Math.min(nw, bw / scale), sh = Math.min(nh, bh / scale);
    var pos = (getComputedStyle(img).objectPosition || "50% 50%").split(" ");
    function frac(v, dflt) {
      if (!v) return dflt;
      if (v.indexOf("%") > -1) return parseFloat(v) / 100;
      if (v === "left" || v === "top") return 0;
      if (v === "right" || v === "bottom") return 1;
      return dflt;
    }
    var px = frac(pos[0], 0.5), py = frac(pos[1], 0.5);
    return { x: (nw - sw) * px, y: (nh - sh) * py, w: sw, h: sh };
  }

  function sample(img, bleed) {
    try {
      var r = visibleRect(img);
      var c = document.createElement("canvas");
      c.width = 60; c.height = 6;
      var ctx = c.getContext("2d");
      /* Standaard: vlak boven de onderrand, waar de foto al uitfadet.
         data-hk-sample="bottom": de laatste strook van de foto zelf. */
      var fromBottom = bleed.getAttribute("data-hk-sample") === "bottom";
      var y0 = fromBottom ? 0.92 : 0.80;
      var yh = fromBottom ? 0.07 : 0.10;
      ctx.drawImage(img, r.x, r.y + r.h * y0, r.w, r.h * yh, 0, 0, 60, 6);
      var d = ctx.getImageData(0, 0, 60, 6).data;
      var cols = [];
      [[0, 20], [20, 40], [40, 60]].forEach(function (seg) {
        var R = 0, G = 0, B = 0, n = 0;
        for (var y = 0; y < 6; y++) for (var x = seg[0]; x < seg[1]; x++) {
          var k = (y * 60 + x) * 4; R += d[k]; G += d[k + 1]; B += d[k + 2]; n++;
        }
        cols.push(hex(R / n, G / n, B / n));
      });
      bleed.style.setProperty("--hk-c1", cols[0]);
      bleed.style.setProperty("--hk-c2", cols[1]);
      bleed.style.setProperty("--hk-c3", cols[2]);
      bleed.setAttribute("data-hk-sampled", "1");
    } catch (e) { /* fallback blijft staan */ }
  }

  function bleedColors() {
    var bleeds = document.querySelectorAll(".hk-hero-bleed");
    for (var i = 0; i < bleeds.length; i++) {
      (function (bleed) {
        var fb = (bleed.getAttribute("data-hk-fallback") || "").split(",");
        if (fb.length === 3) {
          bleed.style.setProperty("--hk-c1", fb[0].trim());
          bleed.style.setProperty("--hk-c2", fb[1].trim());
          bleed.style.setProperty("--hk-c3", fb[2].trim());
        }
        var banner = bleed.previousElementSibling;
        while (banner && !(banner.classList && banner.classList.contains("banner"))) banner = banner.previousElementSibling;
        var img = banner && banner.querySelector("img");
        if (!img) return;
        if (img.complete && img.naturalWidth) sample(img, bleed);
        else img.addEventListener("load", function () { sample(img, bleed); });
      })(bleeds[i]);
    }
  }

  function init() {
    addTagline();
    applyLang();
    bleedColors();
  }
  document.addEventListener("hk-lang", applyLang);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
