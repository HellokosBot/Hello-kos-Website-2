/* Herbruikbaar boekblok Zia in de nacht.
   Gebruik: <div data-hk-zia-nacht-tile></div> en dit script.
   Prijzen en dagen komen uit zia-nacht-data.js: dezelfde bron als de excursiepagina en Beheer. */

(function () {
var CSS = "body .znt-tile.znt-tile { position:relative; z-index:2; box-sizing:border-box; margin:14px 0 24px; padding:14px 15px; background:#fbf3dc; border:1px solid #c2bba9; border-left:5px solid #e6a825; border-radius:18px; color:#1b1b1b; box-shadow:0 2px 6px rgba(0,0,0,.06); text-align:left; font-family:Manrope,\"Segoe UI\",sans-serif; }\nbody .znt-tile.znt-tile dl, body .znt-tile.znt-tile dt, body .znt-tile.znt-tile dd { padding-left:0; padding-right:0; }\nbody .znt-tile.znt-tile .znt-prices { padding-left:11px; padding-right:11px; }\nbody .znt-tile.znt-tile [hidden] { display:none !important; }\n/* Zia in de nacht: boekblok onderaan de dorpspagina */\nbody .znt-tile.znt-tile { margin: 14px 0 24px; padding: 14px 15px; box-shadow: 0 2px 6px rgba(0,0,0,.06); }\nbody .znt-tile.znt-tile h2 { font-size: 1.2rem; line-height: 1.25; margin: 0 0 8px; font-weight: 800; color: #111; }\nbody .znt-tile.znt-tile .znt-choose { margin: 0 0 8px; font-size: .86rem; line-height: 1.35; font-weight: 700; color: #12393b; }\nbody .znt-tile.znt-tile .znt-places { display: grid; grid-template-columns: repeat(6,minmax(0,1fr)); gap: 6px; }\nbody .znt-tile.znt-tile .znt-place { min-width: 0; grid-column: span 3; min-height: 36px; padding: 4px 6px; border: 1px solid #c9b592; border-radius: 999px; background: #fff; color: #12393b; font: 700 .81rem/1.2 Manrope,\"Segoe UI\",sans-serif; cursor: pointer; white-space: nowrap; -webkit-tap-highlight-color: transparent; }\nbody .znt-tile.znt-tile .znt-place:nth-child(3), body .znt-tile.znt-tile .znt-place:nth-child(4), body .znt-tile.znt-tile .znt-place:nth-child(5) { grid-column: span 2; padding-left: 3px; padding-right: 3px; }\nbody .znt-tile.znt-tile .znt-place[aria-pressed=\"true\"] { background: #12393b; border-color: #12393b; color: #fff; }\nbody .znt-tile.znt-tile .znt-place:focus-visible, body .znt-tile.znt-tile .znt-book:focus-visible { outline: 3px solid #12393b; outline-offset: 2px; }\nbody .znt-tile.znt-tile .znt-prices { margin: 10px 0 0; padding: 1px 11px; background: #fff; border: 1px solid #e4d8c4; border-radius: 13px; }\nbody .znt-tile.znt-tile .znt-prices > div { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 7px 0; border-bottom: 1px solid #eee5d4; font-size: .88rem; line-height: 1.35; color: #1b1b1b; }\nbody .znt-tile.znt-tile .znt-prices > div:last-child { border-bottom: 0; }\nbody .znt-tile.znt-tile .znt-prices dt { min-width: 0; }\nbody .znt-tile.znt-tile .znt-ret { display: block; font-size: .76rem; font-weight: 500; color: #625a48; line-height: 1.3; }\nbody .znt-tile.znt-tile .znt-prices dd { margin: 0; font-weight: 800; white-space: nowrap; text-align: right; color: #111; }\nbody .znt-tile.znt-tile .znt-prices > div:first-child dd { font-size: 1.08rem; }\nbody .znt-tile.znt-tile .znt-prices > div dd.znt-na { font-size: .8rem; font-weight: 700; color: #514b3e; white-space: normal; max-width: 45%; }\nbody .znt-tile.znt-tile .znt-note { margin: 9px 2px 14px; font-size: .8rem; font-weight: 600; line-height: 1.45; color: #514b3e; }\nbody .znt-tile.znt-tile .znt-book { display: flex; align-items: center; justify-content: center; gap: 9px; width: 100%; min-height: 52px; margin: 0; padding: 12px 14px; box-sizing: border-box; border-radius: 14px; font-family: Manrope,\"Segoe UI\",sans-serif; font-size: 1rem; font-weight: 800; line-height: 1.3; text-align: center; text-decoration: none; background: #14686e; color: #fff; border: 1.5px solid #10575c; box-shadow: 0 3px 0 #104d50, 0 5px 10px rgba(0,0,0,.08); }\nbody .znt-tile.znt-tile .znt-book:active { transform: translateY(2px); box-shadow: 0 1px 0 #104d50; }\nbody .znt-tile.znt-tile .znt-book svg { width: 20px; height: 20px; flex: none; }\nbody .znt-tile.znt-tile p.znt-intro { margin: 0 0 14px; padding: 0; font-size: .95rem; line-height: 1.45; font-weight: 500; color: #1b1b1b; }";
var HTML = "<section class=\"znt-tile\" aria-labelledby=\"znt-title\">\n        <h2 id=\"znt-title\" data-znt-t=\"znt_title\">Avondtransfer naar Zia (retour)</h2>\n        <p class=\"znt-intro\" data-znt-t=\"znt_intro\">Zonder auto of parkeerstress naar Zia? Laat je bij je hotel ophalen en weer terugbrengen, en wandel in Zia op eigen tempo rond om te shoppen, de zonsondergang te kijken en ergens te eten.</p>\n        <p class=\"znt-choose\" id=\"znt-choose\" data-znt-t=\"znt_choose\">Kies je verblijfplaats</p>\n        <div class=\"znt-places\" role=\"group\" aria-labelledby=\"znt-choose\">\n            <button type=\"button\" class=\"znt-place\" data-znt-place=\"kos-stad,lambi\" aria-pressed=\"true\"><span data-znt-t=\"znt_kos\">Kos-stad &amp; Lambi</span></button>\n            <button type=\"button\" class=\"znt-place\" data-znt-place=\"psalidi\" aria-pressed=\"false\">Psalidi</button>\n            <button type=\"button\" class=\"znt-place\" data-znt-place=\"tigaki\" aria-pressed=\"false\">Tigaki</button>\n            <button type=\"button\" class=\"znt-place\" data-znt-place=\"marmari\" aria-pressed=\"false\">Marmari</button>\n            <button type=\"button\" class=\"znt-place\" data-znt-place=\"mastichari\" aria-pressed=\"false\">Mastichari</button>\n            <button type=\"button\" class=\"znt-place\" data-znt-place=\"kardamena\" aria-pressed=\"false\">Kardamena</button>\n            <button type=\"button\" class=\"znt-place\" data-znt-place=\"kefalos\" aria-pressed=\"false\">Kefalos</button>\n        </div>\n        <dl class=\"znt-prices\" aria-live=\"polite\">\n            <div data-znt-row=\"bus\"><dt><span data-znt-t=\"znt_bus\">Touringcar transfer per persoon</span><small class=\"znt-ret\" data-znt-t=\"znt_ret\">(retour)</small></dt><dd></dd></div>\n            <div data-znt-row=\"p1\"><dt><span data-znt-t=\"znt_p1\">Privé transfer 1–4 personen</span><small class=\"znt-ret\" data-znt-t=\"znt_ret\">(retour)</small></dt><dd></dd></div>\n            <div data-znt-row=\"p2\"><dt><span data-znt-t=\"znt_p2\">Privé transfer 5–8 personen</span><small class=\"znt-ret\" data-znt-t=\"znt_ret\">(retour)</small></dt><dd></dd></div>\n            <div data-znt-row=\"p3\"><dt><span data-znt-t=\"znt_p3\">Privé transfer 9–13 personen</span><small class=\"znt-ret\" data-znt-t=\"znt_ret\">(retour)</small></dt><dd></dd></div>\n        </dl>\n        <p class=\"znt-note\" id=\"znt-note\"></p>\n        <a class=\"znt-book\" href=\"excursie-zia-nacht.html\"><span data-znt-t=\"znt_book\">Boek Zia in de nacht</span><svg aria-hidden=\"true\" viewBox=\"0 0 24 24\" width=\"20\" height=\"20\"><path d=\"M5 12h14m-6-6 6 6-6 6\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg></a>\n      </section>";
var TEXT = {
  "nl": {
    "title": "Avondtransfer naar Zia (retour)",
    "intro": "Zonder auto of parkeerstress naar Zia? Laat je bij je hotel ophalen en weer terugbrengen, en wandel in Zia op eigen tempo rond om te shoppen, de zonsondergang te kijken en ergens te eten.",
    "choose": "Kies je verblijfplaats",
    "kos": "Kos-stad & Lambi",
    "bus": "Touringcar transfer per persoon",
    "p1": "Privé transfer 1–4 personen",
    "p2": "Privé transfer 5–8 personen",
    "p3": "Privé transfer 9–13 personen",
    "ret": "(retour)",
    "pp": "p.p.",
    "na": "Niet beschikbaar",
    "busNote": "Touringcar: {days}, vaste tijden {times}.",
    "privNote": "Privé transfer: je bepaalt zelf de tijd.",
    "noBus": "Vanuit {place} rijdt er geen touringcar; je kunt de privé transfer nemen.",
    "book": "Boek Zia in de nacht",
    "and_": "en"
  },
  "de": {
    "title": "Abendtransfer nach Zia (hin und zurück)",
    "intro": "Ohne Auto und Parkplatzsuche nach Zia? Lassen Sie sich an Ihrem Hotel abholen und zurückbringen, und schlendern Sie in Zia in Ihrem eigenen Tempo herum, um einzukaufen, den Sonnenuntergang anzusehen und etwas zu essen.",
    "choose": "Wählen Sie Ihren Aufenthaltsort",
    "kos": "Kos-Stadt & Lambi",
    "bus": "Reisebus-Transfer pro Person",
    "p1": "Privater Transfer 1–4 Personen",
    "p2": "Privater Transfer 5–8 Personen",
    "p3": "Privater Transfer 9–13 Personen",
    "ret": "(Hin- und Rückfahrt)",
    "pp": "p. P.",
    "na": "Nicht verfügbar",
    "busNote": "Reisebus: {days}, feste Zeiten {times}.",
    "privNote": "Privater Transfer: Sie bestimmen die Zeit selbst.",
    "noBus": "Ab {place} fährt kein Reisebus; Sie können den privaten Transfer nutzen.",
    "book": "Zia bei Nacht buchen",
    "and_": "und"
  },
  "en": {
    "title": "Evening transfer to Zia (return)",
    "intro": "Want to get to Zia without driving or looking for parking? Get picked up at your hotel and brought back, and explore Zia at your own pace to shop, watch the sunset and stop for something to eat.",
    "choose": "Choose where you're staying",
    "kos": "Kos Town & Lambi",
    "bus": "Coach transfer per person",
    "p1": "Private transfer 1–4 people",
    "p2": "Private transfer 5–8 people",
    "p3": "Private transfer 9–13 people",
    "ret": "(return)",
    "pp": "pp",
    "na": "Not available",
    "busNote": "Coach: {days}, fixed times {times}.",
    "privNote": "Private transfer: you choose your own time.",
    "noBus": "There is no coach from {place}; you can take the private transfer.",
    "book": "Book Zia at night",
    "and_": "and"
  },
  "it": {
    "title": "Transfer serale per Zia (andata e ritorno)",
    "intro": "Vuoi andare a Zia senza auto e senza cercare parcheggio? Prenota il transfer di andata e ritorno dal tuo hotel e gironzola per Zia con i tuoi tempi per fare shopping, guardare il tramonto e mangiare qualcosa.",
    "choose": "Scegli dove alloggi",
    "kos": "Kos città & Lambi",
    "bus": "Transfer in pullman a persona",
    "p1": "Transfer privato 1–4 persone",
    "p2": "Transfer privato 5–8 persone",
    "p3": "Transfer privato 9–13 persone",
    "ret": "(andata e ritorno)",
    "pp": "a persona",
    "na": "Non disponibile",
    "busNote": "Pullman: {days}, orari fissi {times}.",
    "privNote": "Transfer privato: scegli tu l'orario.",
    "noBus": "Da {place} non parte il pullman; puoi prendere il transfer privato.",
    "book": "Prenota Zia di sera",
    "and_": "e"
  },
  "tr": {
    "title": "Zia'ya akşam transferi (gidiş-dönüş)",
    "intro": "Araba kullanmadan ve park sorunu yaşamadan Zia'ya gitmek ister misin? Otelinden gidiş-dönüş transferi ayırt; Zia'da alışveriş yapmak, gün batımını izlemek ve yemek yemek için kendi hızında dolaş.",
    "choose": "Konakladığın yeri seç",
    "kos": "Kos Şehri & Lambi",
    "bus": "Kişi başı otobüs transferi",
    "p1": "Özel transfer 1–4 kişi",
    "p2": "Özel transfer 5–8 kişi",
    "p3": "Özel transfer 9–13 kişi",
    "ret": "(gidiş-dönüş)",
    "pp": "kişi başı",
    "na": "Mevcut değil",
    "busNote": "Otobüs: {days}, sabit saatler {times}.",
    "privNote": "Özel transfer: Saati kendin belirlersin.",
    "noBus": "{place} bölgesinden otobüs kalkmıyor; özel transferi kullanabilirsin.",
    "book": "Gece Zia'yı rezerve et",
    "and_": "ve"
  },
  "es": {
    "title": "Traslado de tarde a Zia (ida y vuelta)",
    "intro": "¿Quieres ir a Zia sin coche y sin buscar aparcamiento? Reserva el traslado de ida y vuelta desde tu hotel y pasea por Zia a tu ritmo para ir de compras, ver la puesta de sol y comer algo.",
    "choose": "Elige dónde te alojas",
    "kos": "Kos ciudad & Lambi",
    "bus": "Traslado en autocar por persona",
    "p1": "Traslado privado 1–4 personas",
    "p2": "Traslado privado 5–8 personas",
    "p3": "Traslado privado 9–13 personas",
    "ret": "(ida y vuelta)",
    "pp": "por persona",
    "na": "No disponible",
    "busNote": "Autocar: {days}, horarios fijos {times}.",
    "privNote": "Traslado privado: tú eliges la hora.",
    "noBus": "Desde {place} no sale el autocar; puedes tomar el traslado privado.",
    "book": "Reserva Zia de noche",
    "and_": "y"
  }
};

  var current = document.currentScript;
  var base = new URL("./", current && current.src ? current.src : location.href);
  var DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  if (window.__hkZiaTileLoaded) return;
  window.__hkZiaTileLoaded = true;

  function lang() {
    var l = document.documentElement.lang || "nl";
    if (!TEXT[l]) {
      try { l = localStorage.getItem("hk-lang") || "nl"; } catch (e) { l = "nl"; }
    }
    return TEXT[l] ? l : "nl";
  }
  function join(list, word) {
    if (list.length < 2) return list.join("");
    return list.slice(0, -1).join(", ") + " " + word + " " + list[list.length - 1];
  }
  function dayName(day, l) {
    // 5 januari 2026 was een maandag; alleen gebruikt om de weekdagen te vertalen.
    try { return new Date(2026, 0, 5 + DAYS.indexOf(day)).toLocaleDateString(l, { weekday: "long" }); }
    catch (e) { return day; }
  }

  function mount(host, index) {
    host.innerHTML = HTML.replace(/id="znt-/g, 'id="znt-' + index + '-').replace(/aria-labelledby="znt-/g, 'aria-labelledby="znt-' + index + '-');
    var tile = host.querySelector(".znt-tile");
    var store = window.HK_ZIA_STORE;
    var buttons = Array.prototype.slice.call(tile.querySelectorAll("[data-znt-place]"));
    var selected = 0;
    tile.querySelector(".znt-book").setAttribute("href", new URL("excursie-zia-nacht.html", base).href);

    function render() {
      var l = lang(), t = TEXT[l];
      tile.querySelectorAll("[data-znt-t]").forEach(function (el) {
        el.textContent = t[el.getAttribute("data-znt-t").replace("znt_", "")];
      });
      var data = store.load();
      var active = data.options.filter(function (o) { return o.active; });
      var bus = active.filter(function (o) { return o.pricingMode === "per_person"; })[0] || null;
      var priv = active.filter(function (o) { return o.pricingMode === "per_group"; });
      var options = { bus: bus, p1: priv[0], p2: priv[1], p3: priv[2] };
      var ids = buttons[selected].getAttribute("data-znt-place").split(",");
      buttons.forEach(function (b, i) { b.setAttribute("aria-pressed", i === selected ? "true" : "false"); });

      function prices(opt) {
        var out = [];
        if (!opt) return out;
        ids.forEach(function (id) {
          var pr = store.getPriceForLocation(opt, id);
          if (pr && pr.retour !== "" && pr.retour != null && out.indexOf(Number(pr.retour)) < 0) out.push(Number(pr.retour));
        });
        return out;
      }
      Object.keys(options).forEach(function (key) {
        var row = tile.querySelector('[data-znt-row="' + key + '"]');
        var dd = row.querySelector("dd");
        var list = prices(options[key]);
        row.hidden = !options[key];
        dd.classList.toggle("znt-na", !list.length);
        dd.textContent = list.length
          ? list.map(function (v) { return "€" + v; }).join(" / ") + (key === "bus" ? " " + t.pp : "")
          : t.na;
      });

      var parts = [];
      if (bus) {
        if (prices(bus).length) {
          var days = DAYS.filter(function (d) { return bus.schedule && bus.schedule[d] && bus.schedule[d].active; });
          var times = [];
          days.forEach(function (d) {
            (bus.schedule[d].departures || []).forEach(function (x) {
              var v = x.dep + (x.ret ? "–" + x.ret : "");
              if (x.dep && times.indexOf(v) < 0) times.push(v);
            });
          });
          var names = days.map(function (d) { return dayName(d, l); });
          parts.push(t.busNote.replace("{days}", join(names, t.and_)).replace("{times}", times.join(", ")));
        } else {
          parts.push(t.noBus.replace("{place}", buttons[selected].textContent.trim()));
        }
      }
      if (priv.length) parts.push(t.privNote);
      tile.querySelector(".znt-note").textContent = parts.join(" ");
    }
    buttons.forEach(function (b, i) { b.addEventListener("click", function () { selected = i; render(); }); });
    document.addEventListener("hk-lang", render);
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    window.addEventListener("storage", function (e) { if (e.key === store.KEY) render(); });
    window.addEventListener("pageshow", render);
    render();
  }

  function init() {
    var style = document.createElement("style");
    style.id = "hk-zia-nacht-tile-style";
    style.textContent = CSS;
    document.head.appendChild(style);
    document.querySelectorAll("[data-hk-zia-nacht-tile]").forEach(mount);
  }
  function load() {
    if (window.HK_ZIA_STORE) { init(); return; }
    var s = document.createElement("script");
    s.src = new URL("zia-nacht-data.js?v=1", base).href;
    s.onload = init;
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load);
  else load();

})();
