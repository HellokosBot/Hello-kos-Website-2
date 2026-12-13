/* Water notices from data/deya-outages.json.
   The browser cannot read deyakos.gr itself (no CORS).
   A scheduled job refreshes that file from the official ΔΕΥΑΚ feed.
   The Greek text is shown in the chosen language (deya-greek.js); the Greek original stays available underneath. */
(function () {
  var LOCALES = { nl: "nl-NL", de: "de-DE", en: "en-GB", it: "it-IT", tr: "tr-TR", es: "es-ES" };
  var HOUR = 36 * 60 * 60 * 1000;
  var TEXT = {
    nl: {
      loading: "De meldingen van ΔΕΥΑΚ worden geladen…",
      fail: "De meldingen konden niet geladen worden. Probeer het later opnieuw.",
      none: "Geen lopende of komende melding in de laatste aankondigingen.",
      now: "Er is een melding die nu geldt.",
      open: "Er is een recente melding zonder eindtijd. Lees hieronder of het nog geldt.",
      soon: "Er is een komende melding. Nu staat er niets als lopend.",
      past: "Geen lopende of komende melding. De laatste aankondiging hieronder is al voorbij.",
      planned: "Werkzaamheden",
      fault: "Storing",
      announced: "Aankondiging",
      when: "Van {from} tot {to}",
      since: "Vanaf {from}",
      until: "Tot {to}",
      official: "Wat ΔΕΥΑΚ zegt (vertaald uit het Grieks)",
      orig: "Grieks origineel",
      xlate: "De tekst van ΔΕΥΑΚ is automatisch uit het Grieks vertaald naar de gekozen taal. Plaatsnamen staan in Latijnse letters.",
      checked: "Lijst opgehaald: {time}. Ongeveer elk uur ververst."
    },
    de: {
      loading: "Die Meldungen von ΔΕΥΑΚ werden geladen…",
      fail: "Die Meldungen konnten nicht geladen werden. Versuch es später noch einmal.",
      none: "Keine laufende oder kommende Meldung in den letzten Ankündigungen.",
      now: "Es gibt eine Meldung, die jetzt gilt.",
      open: "Es gibt eine aktuelle Meldung ohne Endzeit. Lies unten, ob sie noch gilt.",
      soon: "Es gibt eine kommende Meldung. Gerade läuft nichts.",
      past: "Keine laufende oder kommende Meldung. Die letzte Ankündigung unten ist schon vorbei.",
      planned: "Arbeiten",
      fault: "Störung",
      announced: "Ankündigung",
      when: "Von {from} bis {to}",
      since: "Ab {from}",
      until: "Bis {to}",
      official: "Was ΔΕΥΑΚ sagt (aus dem Griechischen übersetzt)",
      orig: "Griechisches Original",
      xlate: "Der Text von ΔΕΥΑΚ wird automatisch aus dem Griechischen in die gewählte Sprache übersetzt. Ortsnamen stehen in lateinischen Buchstaben.",
      checked: "Liste geholt: {time}. Wird etwa stündlich erneuert."
    },
    en: {
      loading: "Loading the ΔΕΥΑΚ notices…",
      fail: "The notices could not be loaded. Try again later.",
      none: "No current or upcoming notice in the latest announcements.",
      now: "There is a notice in force now.",
      open: "There is a recent notice with no end time. Read below whether it still applies.",
      soon: "There is an upcoming notice. Nothing is listed as happening right now.",
      past: "No current or upcoming notice. The latest announcement below is already over.",
      planned: "Works",
      fault: "Fault",
      announced: "Announcement",
      when: "From {from} until {to}",
      since: "From {from}",
      until: "Until {to}",
      official: "What ΔΕΥΑΚ says (translated from Greek)",
      orig: "Greek original",
      xlate: "The ΔΕΥΑΚ text is translated automatically from Greek into the chosen language. Place names are written in Latin letters.",
      checked: "List fetched: {time}. Refreshed about once an hour."
    },
    it: {
      loading: "Caricamento degli avvisi ΔΕΥΑΚ…",
      fail: "Gli avvisi non si sono caricati. Riprova più tardi.",
      none: "Nessun avviso in corso o in arrivo tra gli ultimi annunci.",
      now: "C’è un avviso che vale adesso.",
      open: "C’è un avviso recente senza ora di fine. Leggi sotto se vale ancora.",
      soon: "C’è un avviso in arrivo. Adesso non risulta nulla in corso.",
      past: "Nessun avviso in corso o in arrivo. L’ultimo annuncio sotto è già passato.",
      planned: "Lavori",
      fault: "Guasto",
      announced: "Annuncio",
      when: "Dal {from} al {to}",
      since: "Dal {from}",
      until: "Fino al {to}",
      official: "Cosa dice ΔΕΥΑΚ (tradotto dal greco)",
      orig: "Originale greco",
      xlate: "Il testo di ΔΕΥΑΚ è tradotto automaticamente dal greco nella lingua scelta. I nomi dei luoghi sono scritti in lettere latine.",
      checked: "Elenco scaricato: {time}. Si aggiorna circa ogni ora."
    },
    tr: {
      loading: "ΔΕΥΑΚ duyuruları yükleniyor…",
      fail: "Duyurular yüklenemedi. Daha sonra yeniden dene.",
      none: "Son duyurularda süren veya yaklaşan bir kayıt yok.",
      now: "Şu an geçerli bir duyuru var.",
      open: "Bitiş saati olmayan yeni bir duyuru var. Aşağıda hâlâ geçerli olup olmadığına bak.",
      soon: "Yaklaşan bir duyuru var. Şu an süren bir kayıt yok.",
      past: "Süren veya yaklaşan duyuru yok. Aşağıdaki son duyurunun süresi geçmiş.",
      planned: "Çalışma",
      fault: "Arıza",
      announced: "Duyuru",
      when: "{from} – {to}",
      since: "{from} itibaren",
      until: "{to} kadar",
      official: "ΔΕΥΑΚ ne diyor (Yunancadan çevrildi)",
      orig: "Yunanca orijinal",
      xlate: "ΔΕΥΑΚ metni Yunancadan seçilen dile otomatik olarak çevrilir. Yer adları Latin harfleriyle yazılır.",
      checked: "Liste alındı: {time}. Yaklaşık saatte bir yenilenir."
    },
    es: {
      loading: "Cargando los avisos de ΔΕΥΑΚ…",
      fail: "No se pudieron cargar los avisos. Prueba más tarde.",
      none: "Ningún aviso en curso o próximo entre los últimos anuncios.",
      now: "Hay un aviso que vale ahora.",
      open: "Hay un aviso reciente sin hora de fin. Lee abajo si sigue vigente.",
      soon: "Hay un aviso próximo. Ahora no figura nada en curso.",
      past: "Ningún aviso en curso o próximo. El último anuncio de abajo ya ha pasado.",
      planned: "Obras",
      fault: "Avería",
      announced: "Aviso",
      when: "Del {from} al {to}",
      since: "Desde el {from}",
      until: "Hasta el {to}",
      official: "Lo que dice ΔΕΥΑΚ (traducido del griego)",
      orig: "Original en griego",
      xlate: "El texto de ΔΕΥΑΚ se traduce automáticamente del griego al idioma elegido. Los nombres de lugares se escriben con letras latinas.",
      checked: "Lista descargada: {time}. Se actualiza más o menos cada hora."
    }
  };

  var data = null;

  function lang() {
    var value = "nl";
    try {
      if (window.HK_I18N && HK_I18N.getLang) value = HK_I18N.getLang();
      else value = localStorage.getItem("hk-lang") || "nl";
    } catch (e) {}
    return TEXT[value] ? value : "nl";
  }

  function t(key) {
    return TEXT[lang()][key] || TEXT.nl[key] || "";
  }

  function esc(value) {
    return String(value || "").replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function formatWhen(iso) {
    if (!iso) return "";
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleString(LOCALES[lang()] || "nl-NL", {
      timeZone: "Europe/Athens",
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function stateOf(row, now) {
    var from = row.from ? new Date(row.from).getTime() : NaN;
    var to = row.to ? new Date(row.to).getTime() : NaN;
    if (!isNaN(from) && !isNaN(to) && now >= from && now <= to) return "now";
    if (!isNaN(from) && isNaN(to) && now >= from) return "open";
    if (!isNaN(from) && now < from) return "soon";
    if (isNaN(from) && !isNaN(to) && now <= to) return "soon";
    return "past";
  }

  function recent(row, now) {
    var marks = [row.to, row.from, row.publishedAt].map(function (iso) {
      return iso ? new Date(iso).getTime() : NaN;
    }).filter(function (n) { return !isNaN(n); });
    if (!marks.length) return false;
    var latest = Math.max.apply(null, marks);
    return latest >= now - HOUR;
  }

  function translated(row) {
    if (window.HK_WATER) {
      try { return HK_WATER.translate(row.text, lang()).text; } catch (e) {}
    }
    return row.text;
  }

  function itemHtml(row, now) {
    var state = stateOf(row, now);
    var from = formatWhen(row.from);
    var to = formatWhen(row.to);
    var when = "";
    if (from && to) when = t("when").replace("{from}", from).replace("{to}", to);
    else if (from) when = t("since").replace("{from}", from);
    else if (to) when = t("until").replace("{to}", to);
    return '<article class="outage-item outage-' + (state === "open" ? "now" : state) + '">' +
      '<p class="outage-when">' + esc(t(row.kind || "announced")) + (when ? " · " + esc(when) : "") + "</p>" +
      '<p><strong>' + esc(t("official")) + ":</strong> " + esc(translated(row)) + "</p>" +
      '<details class="outage-orig"><summary>' + esc(t("orig")) + '</summary><p lang="el">' + esc(row.text) + "</p></details>" +
      "</article>";
  }

  function render() {
    var box = document.getElementById("waterSummary");
    var list = document.getElementById("waterList");
    var checked = document.getElementById("waterChecked");
    var xl = document.getElementById("waterXlate");
    if (!box || !list) return;
    if (xl) xl.textContent = t("xlate");
    if (!data) {
      box.textContent = t("loading");
      list.innerHTML = "";
      if (checked) checked.textContent = "";
      return;
    }
    if (data.error) {
      box.textContent = t("fail");
      list.innerHTML = "";
      return;
    }
    var now = Date.now();
    var rows = (data.notices || []).filter(function (row) { return recent(row, now); });
    var states = rows.map(function (row) { return stateOf(row, now); });
    var line = t("none");
    if (states.indexOf("now") >= 0) line = t("now");
    else if (states.indexOf("open") >= 0) line = t("open");
    else if (states.indexOf("soon") >= 0) line = t("soon");
    else if (rows.length) line = t("past");
    box.textContent = line;
    list.innerHTML = rows.map(function (row) { return itemHtml(row, now); }).join("");
    if (checked) checked.textContent = t("checked").replace("{time}", formatWhen(data.fetchedAt));
  }

  function load() {
    render();
    fetch("data/deya-outages.json", { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then(function (json) {
        data = json;
        render();
      })
      .catch(function () {
        data = { error: true };
        render();
      });
  }

  document.addEventListener("hk-lang", render);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load);
  else load();
})();
