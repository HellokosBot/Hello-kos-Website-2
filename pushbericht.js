/* Public pushbericht page (WB-61 step 2).
   Normal use:  pushbericht.html?id=<uuid>   reads the pushbericht from Supabase (anon: only active ones).
   Preview use: pushbericht.html?preview=1   Beheer sends the form content with postMessage (same origin);
                the time window is ignored there. */
(function () {
  "use strict";
  var SUPA_URL = "https://wqmmnnuyejzocovrvzdd.supabase.co";
  var SUPA_KEY = "sb_publishable_VlQG6RaoLTTdLwSP2mYIZg_rIA3NNfn";
  var HERO_DEFAULT = "img/hk/home-hero.jpg";
  var TZ = "Europe/Athens";
  var FIELDS = "id,status,title,message,body,i18n,header_mode,hero_url,media_type,media_url,show_phone,phone,show_whatsapp,whatsapp,show_route,place_name,lat,lng,show_order,order_label,order_mode,order_whatsapp,order_url,visible_from,visible_until";

  var DICT = {
  "nl": {
    "loading": "Laden…",
    "loadFail": "De pagina kon niet worden geladen.",
    "loadFailSub": "Probeer het later nog eens.",
    "gone": "Helaas, deze actie is al voorbij.",
    "goneSub": "Volgende keer beter, er komen er nog veel meer!",
    "notFound": "Deze pagina is niet gevonden.",
    "notFoundSub": "Misschien is de actie al voorbij of bestaat de link niet meer. Kijk gerust op de homepage voor alles wat er op Kos te doen is.",
    "notYet": "Deze actie is nog niet begonnen.",
    "notYetSub": "Kom terug vanaf {when} (Griekse tijd).",
    "home": "Naar de homepage",
    "save": "Bewaren",
    "saved": "Bewaard",
    "call": "Bellen",
    "wa": "WhatsApp",
    "order": "Bestellen",
    "reserve": "Reserveren",
    "book": "Boeken",
    "gmaps": "Google Maps",
    "apple": "Apple Maps"
  },
  "de": {
    "loading": "Wird geladen…",
    "loadFail": "Die Seite konnte nicht geladen werden.",
    "loadFailSub": "Versuche es später noch einmal.",
    "gone": "Leider ist diese Aktion schon vorbei.",
    "goneSub": "Nächstes Mal klappt es besser – es kommen noch viele weitere!",
    "notFound": "Diese Seite wurde nicht gefunden.",
    "notFoundSub": "Vielleicht ist die Aktion schon vorbei oder der Link existiert nicht mehr. Schau gern auf der Startseite, was auf Kos alles los ist.",
    "notYet": "Diese Aktion hat noch nicht begonnen.",
    "notYetSub": "Komm ab {when} wieder (griechische Zeit).",
    "home": "Zur Startseite",
    "save": "Speichern",
    "saved": "Gespeichert",
    "call": "Anrufen",
    "wa": "WhatsApp",
    "order": "Bestellen",
    "reserve": "Reservieren",
    "book": "Buchen",
    "gmaps": "Google Maps",
    "apple": "Apple Maps"
  },
  "en": {
    "loading": "Loading…",
    "loadFail": "The page could not be loaded.",
    "loadFailSub": "Please try again later.",
    "gone": "Sorry, this deal is already over.",
    "goneSub": "Better luck next time, there are plenty more coming!",
    "notFound": "We couldn’t find this page.",
    "notFoundSub": "Maybe the deal is already over or the link no longer exists. Have a look at the homepage to see everything to do on Kos.",
    "notYet": "This deal hasn’t started yet.",
    "notYetSub": "Come back from {when} (Greek time).",
    "home": "To the homepage",
    "save": "Save",
    "saved": "Saved",
    "call": "Call",
    "wa": "WhatsApp",
    "order": "Order",
    "reserve": "Reserve",
    "book": "Book",
    "gmaps": "Google Maps",
    "apple": "Apple Maps"
  },
  "it": {
    "loading": "Caricamento…",
    "loadFail": "Impossibile caricare la pagina.",
    "loadFailSub": "Riprova più tardi.",
    "gone": "Purtroppo questa offerta è già finita.",
    "goneSub": "Andrà meglio la prossima volta, ne arriveranno molte altre!",
    "notFound": "Questa pagina non è stata trovata.",
    "notFoundSub": "Forse l’offerta è già finita o il link non esiste più. Dai un’occhiata alla home per tutto quello che c’è da fare a Kos.",
    "notYet": "Questa offerta non è ancora iniziata.",
    "notYetSub": "Torna dal {when} (ora greca).",
    "home": "Alla home",
    "save": "Salva",
    "saved": "Salvato",
    "call": "Chiama",
    "wa": "WhatsApp",
    "order": "Ordina",
    "reserve": "Prenota",
    "book": "Prenotazione",
    "gmaps": "Google Maps",
    "apple": "Apple Maps"
  },
  "tr": {
    "loading": "Yükleniyor…",
    "loadFail": "Sayfa yüklenemedi.",
    "loadFailSub": "Lütfen daha sonra tekrar dene.",
    "gone": "Maalesef bu kampanya sona erdi.",
    "goneSub": "Bir dahaki sefere daha iyi olur, daha çok kampanya gelecek!",
    "notFound": "Bu sayfa bulunamadı.",
    "notFoundSub": "Belki kampanya sona erdi ya da bağlantı artık yok. Kos’ta yapılacak her şey için ana sayfaya göz at.",
    "notYet": "Bu kampanya henüz başlamadı.",
    "notYetSub": "{when} tarihinden itibaren tekrar gel (Yunanistan saati).",
    "home": "Ana sayfaya",
    "save": "Kaydet",
    "saved": "Kaydedildi",
    "call": "Ara",
    "wa": "WhatsApp",
    "order": "Sipariş ver",
    "reserve": "Rezervasyon yap",
    "book": "Ayırt",
    "gmaps": "Google Maps",
    "apple": "Apple Maps"
  },
  "es": {
    "loading": "Cargando…",
    "loadFail": "No se pudo cargar la página.",
    "loadFailSub": "Inténtalo de nuevo más tarde.",
    "gone": "Lo sentimos, esta oferta ya ha terminado.",
    "goneSub": "¡La próxima vez habrá más suerte, vienen muchas más!",
    "notFound": "No hemos encontrado esta página.",
    "notFoundSub": "Quizá la oferta ya ha terminado o el enlace ya no existe. Echa un vistazo a la página de inicio para ver todo lo que hay que hacer en Kos.",
    "notYet": "Esta oferta todavía no ha empezado.",
    "notYetSub": "Vuelve a partir del {when} (hora de Grecia).",
    "home": "A la página de inicio",
    "save": "Guardar",
    "saved": "Guardado",
    "call": "Llamar",
    "wa": "WhatsApp",
    "order": "Pedir",
    "reserve": "Reservar",
    "book": "Reservar ahora",
    "gmaps": "Google Maps",
    "apple": "Apple Maps"
  }
};
  window.HK_DICT = window.HK_DICT || {};
  Object.keys(DICT).forEach(function (code) { window.HK_DICT[code] = Object.assign(window.HK_DICT[code] || {}, DICT[code]); });

  var params = new URLSearchParams(location.search);
  var preview = params.get("preview") === "1";
  var root = document.getElementById("pb");
  var view = { kind: "loading", row: null, when: "" };
  var forced = "";   // preview only: the language chosen in Beheer (the visitor's own choice is never touched)
  if (preview) document.body.classList.add("pb-preview");

  function lang() {
    if (preview && forced && DICT[forced]) return forced;
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return DICT[code] ? code : "nl";
  }
  function tx(key) { return DICT[lang()][key] || DICT.nl[key] || ""; }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function svg(path) {
    var holder = document.createElement("span");
    holder.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="' + path + '"/></svg>';
    return holder.firstChild;
  }
  var ICON = {
    call: "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1L6.6 10.8z",
    wa: "M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.88 1.21 3.08.15.2 2.09 3.2 5.06 4.48.7.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8a9.9 9.9 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.38A9.9 9.9 0 1 1 12.05 21.8zM12.05 2a11.9 11.9 0 0 0-10.2 17.98L0 24l4.15-1.09A11.9 11.9 0 1 0 12.05 2z",
    cart: "M7 18a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm10 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM1 2v2h2l3.6 7.6-1.35 2.45A2 2 0 0 0 7 17h12v-2H7.4a.25.25 0 0 1-.22-.37L8.1 13h7.45a2 2 0 0 0 1.75-1.03l3.58-6.49A1 1 0 0 0 20 4H5.2l-.94-2H1z",
    cal: "M16.53 11.06 15.47 10l-4.88 4.88-2.12-2.12-1.06 1.06L10.59 17l5.94-5.94zM19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z",
    pin: "M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z",
    home: "M12 3 2 12h3v8h5v-5h4v5h5v-8h3L12 3z"
  };

  // ---- text in the visitor's language: Dutch is the base, i18n has the other five (same shape as rental items)
  function textFor(row, field) {
    var code = lang();
    var base = row[field] || "";
    if (code === "nl") return base;
    var map = row.i18n || {};
    if (field === "title") return (typeof map[code] === "string" && map[code]) || base;
    var sub = map[field];
    return (sub && typeof sub[code] === "string" && sub[code]) || base;
  }
  function phoneParts(raw) {
    var text = String(raw || "").trim();
    var plus = /^\+/.test(text);
    var digits = text.replace(/\D/g, "");
    if (!plus && digits.indexOf("00") === 0) { digits = digits.slice(2); plus = true; }
    return { digits: digits, intl: plus && digits.length >= 6 };
  }
  function safeUrl(raw, extraProtocols) {
    var text = String(raw || "").trim();
    if (!text) return "";
    if (/^(blob:|data:image\/)/i.test(text) && extraProtocols) return text;
    if (!/^[a-z][a-z0-9+.-]*:/i.test(text)) text = "https://" + text;
    try {
      var u = new window.URL(text, location.href);
      if (u.protocol !== "http:" && u.protocol !== "https:") return "";
      return u.href;
    } catch (e) { return ""; }
  }
  function mediaUrl(raw) {
    var text = String(raw || "").trim();
    if (!text) return "";
    if (/^blob:/i.test(text)) return preview ? text : "";
    return safeUrl(text);
  }
  function whenText(iso) {
    try {
      var code = lang();
      return new Intl.DateTimeFormat(code === "nl" ? "nl-NL" : code, { timeZone: TZ, day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso));
    } catch (e) { return String(iso); }
  }

  // ---- state of a pushbericht: ok / notyet / gone / missing
  function stateOf(row, ignoreTimes) {
    if (!row) return { kind: "missing" };
    if (!ignoreTimes && row.status !== "active") return { kind: "missing" };
    if (!ignoreTimes) {
      var now = Date.now();
      if (row.visible_from && now < Date.parse(row.visible_from)) return { kind: "notyet", when: row.visible_from };
      if (row.visible_until && now >= Date.parse(row.visible_until)) return { kind: "gone" };
    }
    return { kind: "ok" };
  }

  function actionButton(cls, icon, label, href, external) {
    var a = el("a", "call-btn " + cls);
    a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
    var ico = el("span", "ico");
    ico.setAttribute("aria-hidden", "true");
    ico.appendChild(svg(ICON[icon]));
    var copy = el("span", "call-copy");
    copy.appendChild(el("span", "call-main", label));
    a.appendChild(ico);
    a.appendChild(copy);
    return a;
  }

  function setHeader(mode, hero, title) {
    var head = document.getElementById("pbHead");
    var img = document.getElementById("pbHero");
    var cap = document.getElementById("pbHeroTitle");
    var h = document.getElementById("pbHeroH");
    if (!head) return;
    var photo = (mode === "default") || (mode === "own" && hero);
    head.className = "banner " + (photo ? "banner-photo" : "banner-logo");
    if (img) {
      img.src = photo ? (mode === "own" ? hero : HERO_DEFAULT) : HERO_DEFAULT;
      img.hidden = !photo;
    }
    if (cap && h) {
      h.textContent = title || "";
      cap.hidden = !(photo && title);
    }
  }

  function messageView(emoji, titleKey, subKey, when) {
    setHeader("none", "", "");
    root.textContent = "";
    var box = el("section", "pb-gone");
    box.appendChild(el("div", "pb-emoji", emoji));
    box.appendChild(el("h1", "", tx(titleKey)));
    box.appendChild(el("p", "", tx(subKey).replace("{when}", when || "")));
    var home = actionButton("pb-home", "home", tx("home"), "index.html", false);
    box.appendChild(home);
    root.appendChild(box);
    document.title = tx(titleKey) + " – Hello Kos";
  }

  function pageView(row) {
    root.textContent = "";
    var title = textFor(row, "title");
    var mode = row.header_mode || (row.hero_url ? "own" : "default");
    var hero = mode === "own" ? mediaUrl(row.hero_url) : "";
    setHeader(mode, hero, title);
    if (!(mode === "default" || (mode === "own" && hero))) {
      root.appendChild(el("h1", "pb-title", title));
    }

    var url = mediaUrl(row.media_url);
    if (url && (row.media_type === "photo" || row.media_type === "video")) {
      var media = el("div", "pb-media");
      if (row.media_type === "photo") {
        var photo = document.createElement("img");
        photo.alt = "";
        photo.src = url;
        media.appendChild(photo);
      } else {
        var video = document.createElement("video");
        video.controls = true;
        video.muted = true;
        video.defaultMuted = true;
        video.setAttribute("muted", "");
        video.setAttribute("playsinline", "");
        video.playsInline = true;
        video.autoplay = true;
        video.preload = "metadata";
        video.src = url;
        media.appendChild(video);
        var started = video.play && video.play();
        if (started && started.catch) started.catch(function () {});
      }
      root.appendChild(media);
    }

    var body = String(textFor(row, "body") || "").trim();
    if (body) {
      var card = el("div", "pb-text");
      body.split(/\n\s*\n|\r\n\s*\r\n/).forEach(function (para) {
        var clean = para.trim();
        if (!clean) return;
        var p = el("p", "", clean);
        p.style.whiteSpace = "pre-line";
        card.appendChild(p);
      });
      root.appendChild(card);
    }

    // Buttons: only the ones that are switched on and filled in. The phone number itself is never shown.
    var actions = el("div", "pb-actions");
    if (row.show_order) {
      var kind = row.order_label === "reserve" ? "reserve" : (row.order_label === "book" ? "book" : "order");
      var label = tx(kind);
      var orderHref = "";
      if (row.order_mode === "link") orderHref = safeUrl(row.order_url);
      else { var op = phoneParts(row.order_whatsapp); if (op.digits) orderHref = "https://wa.me/" + op.digits; }
      if (orderHref) actions.appendChild(actionButton("pb-order" + (kind === "order" ? "" : " pb-book"), kind === "order" ? "cart" : "cal", label, orderHref, true));
    }
    if (row.show_phone) {
      var cp = phoneParts(row.phone);
      if (cp.digits) actions.appendChild(actionButton("pb-call", "call", tx("call"), "tel:" + (cp.intl ? "+" : "") + cp.digits, false));
    }
    if (row.show_whatsapp) {
      var wp = phoneParts(row.whatsapp);
      if (wp.digits) actions.appendChild(actionButton("pb-wa", "wa", tx("wa"), "https://wa.me/" + wp.digits, true));
    }
    if (actions.childElementCount) root.appendChild(actions);

    var lat = row.lat == null ? NaN : Number(row.lat), lng = row.lng == null ? NaN : Number(row.lng);
    if (row.show_route && isFinite(lat) && isFinite(lng)) {
      var name = String(row.place_name || "").trim();
      if (name) {
        var place = el("p", "pb-place");
        place.appendChild(svg(ICON.pin));
        place.lastChild.setAttribute("width", "16");
        place.appendChild(el("span", "", name));
        root.appendChild(place);
      }
      var rowEl = el("div", "map-row");
      function mapLink(href, label) {
        var a = el("a");
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener";
        var pin = svg(ICON.pin);
        pin.setAttribute("class", "pin");
        pin.setAttribute("width", "16");
        pin.setAttribute("height", "16");
        a.appendChild(pin);
        a.appendChild(el("span", "", label));
        return a;
      }
      rowEl.appendChild(mapLink("https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng, tx("gmaps")));
      rowEl.appendChild(mapLink("https://maps.apple.com/?ll=" + lat + "," + lng + (name ? "&q=" + encodeURIComponent(name) : ""), tx("apple")));
      root.appendChild(rowEl);
    }
    document.title = (title || "Hello Kos") + " – Hello Kos";
  }

  var SAVE_KEY = "hk-saved";
  function pageKey() {
    var id = params.get("id");
    if (id) return id;
    return location.pathname + location.search;
  }
  function readSaved() {
    try {
      var list = JSON.parse(localStorage.getItem(SAVE_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function isSaved() { return readSaved().indexOf(pageKey()) >= 0; }
  function toggleSaved() {
    var key = pageKey();
    var list = readSaved().filter(function (item) { return item !== key; });
    if (!isSaved()) list.push(key);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(list)); } catch (e) {}
    paintChrome();
  }
  function paintChrome() {
    var home = document.getElementById("pbHome");
    if (home) home.textContent = tx("home");
    var save = document.getElementById("pbSave");
    var label = document.getElementById("pbSaveText");
    var on = isSaved();
    if (label) label.textContent = tx(on ? "saved" : "save");
    if (save) {
      save.classList.toggle("on", on);
      save.setAttribute("aria-pressed", on ? "true" : "false");
      save.setAttribute("aria-label", tx(on ? "saved" : "save"));
    }
  }

  function render() {
    document.documentElement.lang = lang();
    paintChrome();
    if (view.kind === "loading") { setHeader("none", "", ""); root.textContent = ""; root.appendChild(el("p", "lead", tx("loading"))); return; }
    if (view.kind === "error") { messageView("⚠️", "loadFail", "loadFailSub"); return; }
    if (view.kind === "missing") { messageView("🔍", "notFound", "notFoundSub"); return; }
    if (view.kind === "notyet") { messageView("⏳", "notYet", "notYetSub", whenText(view.when)); return; }
    if (view.kind === "gone") { messageView("🕒", "gone", "goneSub"); return; }
    pageView(view.row);
  }
  function show(row, ignoreTimes) {
    var st = stateOf(row, ignoreTimes);
    view = { kind: st.kind, row: row, when: st.when || "" };
    render();
  }

  // ---- loading
  var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  function loadPublic() {
    var id = params.get("id") || "";
    if (!UUID.test(id)) { view = { kind: "missing" }; render(); return; }
    if (!window.supabase || !window.supabase.createClient) { view = { kind: "error" }; render(); return; }
    var client = window.supabase.createClient(SUPA_URL, SUPA_KEY);
    client.from("offers").select(FIELDS).eq("id", id).maybeSingle().then(function (res) {
      if (res.error) { view = { kind: "error" }; render(); return; }
      show(res.data || null, false);
    }).catch(function () { view = { kind: "error" }; render(); });
  }
  function startPreview() {
    window.addEventListener("message", function (event) {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      var msg = event.data;
      if (!msg || msg.hkPreview !== "data" || !msg.row) return;
      if (msg.lang && DICT[msg.lang]) forced = msg.lang;
      document.documentElement.lang = lang();
      show(msg.row, true);
    });
    try { window.parent.postMessage({ hkPreview: "ready" }, location.origin); } catch (e) {}
  }

  var saveBtn = document.getElementById("pbSave");
  if (saveBtn) saveBtn.addEventListener("click", toggleSaved);
  document.addEventListener("hk-lang", function () { render(); });
  render();
  if (preview) startPreview(); else loadPublic();
})();
