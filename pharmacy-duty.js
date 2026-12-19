/* Today's Kos pharmacy duty from data/pharmacy-duty.json.
   A scheduled job refreshes that file from the Dodecanese Pharmaceutical Association. */
(function () {
  var LOCALES = { nl: "nl-NL", de: "de-DE", en: "en-GB", it: "it-IT", tr: "tr-TR", es: "es-ES" };
  var TEXT = {
    nl: {
      loading: "De dienstlijst wordt geladen…",
      fail: "De dienstlijst kon niet geladen worden. Probeer het later opnieuw.",
      none: "Voor vandaag staat er geen dienstdoende apotheek in de laatste lijst.",
      checked: "Laatst ververst: {time}",
      day: "Dagdienst",
      night: "Nachtdienst",
      both: "Dag- & nachtdienst",
      areaKos: "Kos-stad",
      areaDikaio: "Dikaio (Zipari, Tigaki, Marmari, Pyli)",
      areaIrakleides: "Irakleides (Kardamena, Kefalos, Antimachia, Mastichari)",
      call: "Bellen"
    },
    de: {
      loading: "Die Dienstliste wird geladen…",
      fail: "Die Dienstliste konnte nicht geladen werden. Bitte später erneut versuchen.",
      none: "Für heute steht keine Notdienst-Apotheke in der letzten Liste.",
      checked: "Zuletzt aktualisiert: {time}",
      day: "Tagdienst",
      night: "Nachtdienst",
      both: "Tag- & Nachtdienst",
      areaKos: "Kos-Stadt",
      areaDikaio: "Dikaio (Zipari, Tigaki, Marmari, Pyli)",
      areaIrakleides: "Irakleides (Kardamena, Kefalos, Antimachia, Mastichari)",
      call: "Anrufen"
    },
    en: {
      loading: "Loading the duty list…",
      fail: "The duty list could not be loaded. Please try again later.",
      none: "No duty pharmacy for today is in the latest list.",
      checked: "Last updated: {time}",
      day: "Daytime duty",
      night: "Overnight duty",
      both: "Day & night duty",
      areaKos: "Kos Town",
      areaDikaio: "Dikaio (Zipari, Tigaki, Marmari, Pyli)",
      areaIrakleides: "Irakleides (Kardamena, Kefalos, Antimachia, Mastichari)",
      call: "Call"
    },
    it: {
      loading: "Caricamento dell’elenco di turno…",
      fail: "L’elenco di turno non è stato caricato. Riprova più tardi.",
      none: "Per oggi non risulta una farmacia di turno nell’ultimo elenco.",
      checked: "Ultimo aggiornamento: {time}",
      day: "Turno diurno",
      night: "Turno notturno",
      both: "Turno diurno e notturno",
      areaKos: "Città di Kos",
      areaDikaio: "Dikaio (Zipari, Tigaki, Marmari, Pyli)",
      areaIrakleides: "Irakleides (Kardamena, Kefalos, Antimachia, Mastichari)",
      call: "Chiama"
    },
    tr: {
      loading: "Nöbet listesi yükleniyor…",
      fail: "Nöbet listesi yüklenemedi. Lütfen daha sonra tekrar dene.",
      none: "Bugün için son listede nöbetçi eczane bulunmuyor.",
      checked: "Son güncelleme: {time}",
      day: "Gündüz nöbeti",
      night: "Gece nöbeti",
      both: "Gündüz ve gece nöbeti",
      areaKos: "Kos Merkez",
      areaDikaio: "Dikaio (Zipari, Tigaki, Marmari, Pyli)",
      areaIrakleides: "Irakleides (Kardamena, Kefalos, Antimachia, Mastichari)",
      call: "Ara"
    },
    es: {
      loading: "Cargando la lista de guardia…",
      fail: "No se pudo cargar la lista de guardia. Inténtalo más tarde.",
      none: "Para hoy no figura ninguna farmacia de guardia en la última lista.",
      checked: "Última actualización: {time}",
      day: "Guardia diurna",
      night: "Guardia nocturna",
      both: "Guardia diurna y nocturna",
      areaKos: "Ciudad de Kos",
      areaDikaio: "Dikaio (Zipari, Tigaki, Marmari, Pyli)",
      areaIrakleides: "Irakleides (Kardamena, Kefalos, Antimachia, Mastichari)",
      call: "Llamar"
    }
  };

  var PHONE_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1L6.6 10.8z"/></svg>';
  var data = null;

  function lang() {
    var v = "nl";
    try { v = localStorage.getItem("hk-lang") || document.documentElement.lang || "nl"; } catch (e) {}
    return TEXT[v] ? v : "nl";
  }
  function t(k) { return TEXT[lang()][k] || TEXT.nl[k] || ""; }
  function esc(s) {
    return String(s || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function athensDay(date) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Athens", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
  }
  function formatWhen(iso) {
    if (!iso) return "";
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleString(LOCALES[lang()] || "nl-NL", {
      timeZone: "Europe/Athens", weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit"
    });
  }
  function field(row, key) {
    var en = row[key + "En"];
    if (en != null && String(en).trim()) return en;
    return row[key] || "";
  }
  function dutyText(row) {
    if (row.duty === "night") return t("night");
    if (row.duty === "both") return t("both");
    if (row.duty === "day") return t("day");
    var raw = String(row.dutyLabel || row.dutyLabelEn || "").toLowerCase();
    if (raw.indexOf("διανυκτ") >= 0 && raw.indexOf("διημερ") >= 0) return t("both");
    if (raw.indexOf("διανυκτ") >= 0 || raw.indexOf("overnight") >= 0) return t("night");
    if (raw.indexOf("διημερ") >= 0 || raw.indexOf("daytime") >= 0) return t("day");
    return field(row, "dutyLabel");
  }
  function areaText(row) {
    var raw = String(row.areaEn || row.area || "").toLowerCase();
    if (raw.indexOf("dikai") >= 0 || raw.indexOf("δικαί") >= 0) return t("areaDikaio");
    if (raw.indexOf("irakleid") >= 0 || raw.indexOf("ηρακλειδ") >= 0) return t("areaIrakleides");
    if (raw === "kos" || raw === "κως") return t("areaKos");
    return field(row, "area");
  }
  function mapQuery(row) {
    var parts = [];
    function add(val) {
      var s = String(val || "").replace(/\s+/g, " ").trim();
      if (!s) return;
      if (parts.join(", ").toLowerCase().indexOf(s.toLowerCase()) >= 0) return;
      parts.push(s);
    }
    add(row.nameEn || row.name);
    add(row.addressEn || row.address);
    add("Kos");
    add("Greece");
    return parts.join(", ");
  }
  function phoneBtn(num) {
    var digits = String(num || "").replace(/\D/g, "");
    if (!digits) return "";
    var href = digits.length === 10 ? "tel:+30" + digits : "tel:" + digits;
    var disp = digits.length === 10 ? "+30 " + digits.slice(0, 4) + " " + digits.slice(4) : num;
    return '<a class="call-btn" href="' + esc(href) + '"><span class="ico">' + PHONE_SVG + '</span><span class="call-copy"><span class="call-main">' + esc(disp) + '</span><span class="call-sub">' + esc(t("call")) + "</span></span></a>";
  }
  function itemHtml(row) {
    var duty = dutyText(row);
    var area = areaText(row);
    var address = field(row, "address");
    var q = encodeURIComponent(mapQuery(row));
    var gUrl = "https://www.google.com/maps/search/?api=1&query=" + q;
    var aUrl = "https://maps.apple.com/?q=" + q;
    var phones = (row.phones || []).map(phoneBtn).filter(Boolean).join("");
    return '<article class="duty-item">' +
      '<div class="duty-top"><strong class="duty-name">' + esc(field(row, "name")) + "</strong>" +
      (duty ? '<span class="duty-pill">' + esc(duty) + "</span>" : "") + "</div>" +
      (area ? '<p class="duty-area">' + esc(area) + "</p>" : "") +
      (address ? '<p class="duty-addr">' + esc(address) + "</p>" : "") +
      '<div class="map-row">' +
        '<a class="map-btn" href="' + esc(gUrl) + '" target="_blank" rel="noopener"><img class="map-logo" src="img/icons/google-maps.png" alt="" width="24" height="24"><span>Google</span></a>' +
        '<a class="map-btn" href="' + esc(aUrl) + '" target="_blank" rel="noopener"><img class="map-logo" src="img/icons/apple-maps.png" alt="" width="24" height="24"><span>Apple</span></a>' +
      "</div>" +
      (phones ? '<div class="call-list">' + phones + "</div>" : "") +
      "</article>";
  }
  function render() {
    var status = document.getElementById("pharmacyStatus");
    var list = document.getElementById("pharmacyList");
    var checked = document.getElementById("pharmacyChecked");
    if (!status || !list) return;
    if (!data) {
      status.textContent = t("loading");
      list.innerHTML = "";
      if (checked) checked.textContent = "";
      return;
    }
    if (data.error) {
      status.textContent = t("fail");
      list.innerHTML = "";
      if (checked) checked.textContent = "";
      return;
    }
    var today = athensDay(new Date());
    var rows = (data.pharmacies || []).filter(function (row) { return row.date === today; });
    if (!rows.length) {
      status.textContent = t("none");
      list.innerHTML = "";
    } else {
      status.textContent = "";
      list.innerHTML = rows.map(itemHtml).join("");
    }
    if (checked) checked.textContent = t("checked").replace("{time}", formatWhen(data.fetchedAt));
  }
  function load() {
    render();
    var src = (window.HK_PHARMACY_FEED || "data/pharmacy-duty.json");
    fetch(src, { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(function (j) { data = j; render(); })
      .catch(function () { data = { error: true }; render(); });
  }
  document.addEventListener("hk-lang", render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load);
  else load();
})();
