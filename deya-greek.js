/* Greek -> visitor language for the water notices of ΔΕΥΑΚ (Kos).
   The notices follow a fixed pattern ("Σας ενημερώνουμε ότι ..., θα γίνει διακοπή υδροδότησης ... σήμερα ... από ... έως ...").
   They are read into parts (cause, place, day, time) and written out again in the chosen language
   (nl, de, en, it, tr, es). Place and street names are written in Latin letters (ELOT style)
   so visitors can read them. Anything the pattern does not know is passed on unchanged to HK_EL (deddie-greek.js). */
(function () {
  var LANGS = ["nl", "de", "en", "it", "tr", "es"];

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ");
  }
  function li(lang) { var i = LANGS.indexOf(lang); return i >= 0 ? i : 2; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  /* names -------------------------------------------------------------- */
  var NAMEWORDS = {
    "μεσσαριασ": "Messaria", "μεσσαρια": "Messaria", "παμφυλων": "Pamfylon", "πυλιου": "Pyli", "πυλι": "Pyli",
    "γεωργιου": "Georgios", "γεωργιοσ": "Georgios", "γεωργιο": "Georgios",
    "νεκταριοσ": "Nektarios", "νεκταριο": "Nektarios", "νεκταριου": "Nektarios",
    "φωκα": "Fokas", "φωκασ": "Fokas", "αγιασ": "Agia", "αγια": "Agia", "μαρινασ": "Marina", "μαρινα": "Marina",
    "αρτεμησιασ": "Artemisias", "αρτεμησια": "Artemisias", "μακρυγιαννη": "Makrygianni",
    "μαρμαρωτου": "Marmaroto", "μαρμαροτο": "Marmaroto", "καναρη": "Kanari",
    "γρηγοριου": "Grigoriou", "ηρακλη": "Iraklis", "ηρακλησ": "Iraklis",
    "πρινάρι": "Prinari", "πριναρι": "Prinari", "παραδεισι": "Paradisi", "αμπαβρησ": "Ampavris",
    "καλυβα": "Kalyva", "κω": "Kos", "αγ.": "Agios", "κ.": "K.", "ε΄": "E’", "ε'": "E’", "κεφαλοσ": "Kefalos",
    "καρδαμαινα": "Kardamena", "αντιμαχεια": "Antimachia", "μαστιχαρι": "Mastichari", "τιγκακι": "Tigaki",
    "ζηπαρι": "Zipari", "πλατανι": "Platani", "λαγουδι": "Lagoudi", "ψαλιδι": "Psalidi", "ασφενδιου": "Asfendiou",
    "λιμανι": "Harbour"
  };
  var ARTICLES = { "ο": 1, "η": 1, "το": 1, "τα": 1, "τον": 1, "την": 1, "τη": 1, "τισ": 1, "τουσ": 1, "του": 1, "τησ": 1, "των": 1, "οι": 1 };

  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function wordName(w) {
    if (NAMEWORDS[w] !== undefined) return NAMEWORDS[w];
    if (!/[\u0370-\u03ff]/.test(w)) return w;
    return window.HK_EL && HK_EL.translit ? HK_EL.translit(w) : w;
  }

  function nameOf(raw) {
    var q = /^(«)(.*)(»)$/.exec(raw.trim());
    var inner = q ? q[2] : raw;
    var ws = inner.trim().split(/\s+/).filter(Boolean);
    while (ws.length > 1 && ARTICLES[ws[0]]) ws.shift();
    while (ws.length > 1 && ws[ws.length - 1] === "κω") ws.pop();
    var out = ws.map(wordName).join(" ").replace(/\bAgios Georgios Pyli\b/, "Agios Georgios (Pyli)");
    return q ? "«" + out + "»" : out;
  }

  /* where ---------------------------------------------------------------- */
  var KEYS = [
    ["bigpart", /σε μεγαλο τμημα τησ πολησ/],
    ["allnear", /και σε ολεσ τισ παρακειμενεσ οδουσ και περιοχεσ/],
    ["andsurr", /και στη γυρω περιοχη/],
    ["areas_in", /στισ περιοχεσ/],
    ["area_in", /στη(?:ν)? περιοχη(?: τησ| του)?/],
    ["street_in", /στη(?:ν)? οδο|επι τησ οδου/],
    ["nearstreets", /τισ παρακειμενεσ οδουσ/],
    ["streets", /τισ οδουσ/],
    ["area", /την περιοχη(?: τησ| του)?/],
    ["street", /την οδο/],
    ["football", /(?:το )?ποδοσφαιρικο γηπεδο/],
    ["petrol", /(?:το )?βενζιναδικο/],
    ["from", /απο(?= )/],
    ["to", /εωσ(?= )/]
  ];
  KEYS.forEach(function (k) { k[1] = new RegExp(k[1].source, "y"); });

  /* [nl, de, en, it, tr, es] */
  var LEX = {
    area_in: ["in het gebied", "im Gebiet", "in the area of", "nella zona di", "", "en la zona de"],
    areas_in: ["in de gebieden", "in den Gebieten", "in the areas of", "nelle zone di", "", "en las zonas de"],
    area: ["het gebied", "das Gebiet", "the area of", "la zona di", "", "la zona de"],
    street_in: ["in de straat", "in der Straße", "on the street", "in via", "", "en la calle"],
    street: ["de straat", "die Straße", "the street", "via", "", "la calle"],
    streets: ["de straten", "die Straßen", "the streets", "le vie", "", "las calles"],
    nearstreets: ["de aangrenzende straten", "die angrenzenden Straßen", "the neighbouring streets", "le vie adiacenti", "bitişik sokaklar", "las calles colindantes"],
    bigpart: ["in een groot deel van de stad", "in einem großen Teil der Stadt", "in a large part of the town", "in una grande parte della città", "şehrin büyük bir bölümünde", "en una gran parte de la ciudad"],
    andsurr: ["en in de omgeving", "und in der Umgebung", "and in the surrounding area", "e nella zona circostante", "ve çevre bölgede", "y en la zona de alrededor"],
    allnear: ["en in alle aangrenzende straten en gebieden", "und in allen angrenzenden Straßen und Gebieten", "and in all neighbouring streets and areas", "e in tutte le vie e zone adiacenti", "ve bitişik tüm sokaklarda ve bölgelerde", "y en todas las calles y zonas colindantes"],
    football: ["het voetbalveld van", "dem Fußballplatz von", "the football ground of", "il campo da calcio di", "", "el campo de fútbol de"],
    petrol: ["het tankstation", "der Tankstelle", "the petrol station", "il distributore", "", "la gasolinera"],
    from: ["van", "von", "from", "da", "", "desde"],
    to: ["tot", "bis zu", "to", "fino a", "", "hasta"],
    and: ["en", "und", "and", "e", "ve", "y"]
  };
  /* Turkish: name first, then this word */
  var TR_SUFFIX = { area_in: "bölgesinde", areas_in: "bölgelerinde", area: "bölgesi", street_in: "sokağında", street: "sokağı", streets: "sokakları", football: "futbol sahası", petrol: "benzin istasyonu" };

  function tokenizeWhere(w) {
    var units = [], buf = "", pos = 0;
    function flush() {
      var t = buf.replace(/^[\s,]+|[\s,]+$/g, "");
      if (t) units.push({ names: t });
      buf = "";
    }
    while (pos < w.length) {
      var hit = null;
      if (pos === 0 || /[\s,]/.test(w.charAt(pos - 1))) {
        for (var i = 0; i < KEYS.length && !hit; i++) {
          KEYS[i][1].lastIndex = pos;
          var m = KEYS[i][1].exec(w);
          if (m) hit = { k: KEYS[i][0], len: m[0].length };
        }
      }
      if (hit) { flush(); units.push({ k: hit.k }); pos += hit.len; }
      else { buf += w.charAt(pos); pos += 1; }
    }
    flush();
    return units;
  }

  function nameList(str, i) {
    var parts = str.split(/\s*,\s*|\s+και\s+/).map(function (p) { return p.trim(); }).filter(function (p) { return p && p !== "και"; });
    var names = parts.map(nameOf);
    if (names.length < 2) return names.join("");
    var and = LEX.and[i];
    return names.slice(0, -1).join(", ") + " " + and + " " + names[names.length - 1];
  }

  function renderWhere(w, i) {
    var units = tokenizeWhere(w);
    if (!units.length) return "";
    if (i === 4) return renderWhereTr(units);
    var out = [], prevNames = false, prevKey = "";
    units.forEach(function (u) {
      if (u.names) { out.push(nameList(u.names, i)); prevNames = true; return; }
      var word = LEX[u.k][i];
      if (i === 1 && (u.k === "area" || u.k === "street") && prevKey && (prevKey === "from" || prevKey === "to")) word = u.k === "area" ? "dem Gebiet" : "der Straße";
      prevKey = u.k;
      if (prevNames && u.k !== "to" && u.k !== "from" && u.k !== "andsurr" && u.k !== "allnear" && out.length) out[out.length - 1] += ",";
      out.push(word);
      prevNames = u.k === "nearstreets";
      if (u.k === "bigpart") out[out.length - 1] += ",";
    });
    var s = out.join(" ").replace(/\s+,/g, ",").replace(/\s{2,}/g, " ").trim();
    if (i === 1) s = s.replace(/\bbis zu dem\b/g, "bis zum").replace(/\bbis zu der\b/g, "bis zur").replace(/\bvon dem\b/g, "vom");
    if (i === 3) s = s.replace(/\bda il\b/g, "dal").replace(/\bfino a il\b/g, "fino al").replace(/\bda la\b/g, "dalla").replace(/\bfino a la\b/g, "fino alla").replace(/\bda via\b/g, "da via");
    return s;
  }

  var TR_BARE = { area_in: "bölgesi", areas_in: "bölgeleri", area: "bölgesi", street_in: "sokağı", street: "sokağı", streets: "sokakları", football: "futbol sahası", petrol: "benzin istasyonu" };

  function renderWhereTr(units) {
    var out = [], k = 0, inRange = false, closeNext = false;
    var hasFrom = units.some(function (u) { return u.k === "from"; });
    while (k < units.length) {
      var u = units[k];
      if (u.names) { out.push(nameList(u.names, 4) + (closeNext ? " arasında" : "")); closeNext = false; k++; continue; }
      if (u.k === "from") { inRange = true; k++; continue; }
      if (u.k === "to") {
        if (inRange) { out.push("ile"); closeNext = true; inRange = false; }
        else out.push("son nokta:");
        k++; continue;
      }
      var suffix = (inRange || closeNext) ? TR_BARE[u.k] : TR_SUFFIX[u.k];
      if (suffix && units[k + 1] && units[k + 1].names) {
        out.push(nameList(units[k + 1].names, 4) + " " + suffix + (closeNext ? " arasında" : ""));
        closeNext = false;
        k += 2;
        if (u.k === "nearstreets") out[out.length - 1] += ",";
        continue;
      }
      out.push(LEX[u.k][4] + (u.k === "nearstreets" || u.k === "bigpart" ? "," : ""));
      k++;
    }
    return out.join(" ").replace(/\s+,/g, ",").replace(/\s{2,}/g, " ").trim();
  }

  /* when ----------------------------------------------------------------- */
  var MONTHS_GR = { "ιανουαριου": 1, "φεβρουαριου": 2, "μαρτιου": 3, "απριλιου": 4, "μαιου": 5, "ιουνιου": 6, "ιουλιου": 7,
    "αυγουστου": 8, "σεπτεμβριου": 9, "οκτωβριου": 10, "νοεμβριου": 11, "δεκεμβριου": 12 };
  var MONTHS = {
    nl: ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"],
    de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    it: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
    tr: ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
    es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
  };
  var WEEKDAYS = { /* Sunday first (Date.getUTCDay) */
    nl: ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"],
    de: ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"],
    en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    it: ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"],
    tr: ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"],
    es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"]
  };
  var DAYWORD = { nl: ["vandaag", "morgen"], de: ["heute", "morgen"], en: ["today", "tomorrow"], it: ["oggi", "domani"], tr: ["bugün", "yarın"], es: ["hoy", "mañana"] };

  function hour24(h, mark) {
    h = parseInt(h, 10);
    mark = (mark || "").replace(/[\s.]/g, "");
    if (mark.charAt(0) === "μ" && h < 12) h += 12;
    if (mark.charAt(0) === "π" && h === 12) h = 0;
    return h;
  }
  var TIME_RANGE = /απο\s+(?:τισ\s+)?(\d{1,2})[.:](\d{2})\s*(π\.?\s*μ\.?|μ\.?\s*μ\.?)?\s*(?:-|–|εωσ|μεχρι)\s*(?:τισ\s+)?(\d{1,2})[.:](\d{2})\s*(π\.?\s*μ\.?|μ\.?\s*μ\.?)?/;
  var TIME_FROM = /απο\s+(?:τισ\s+)?(\d{1,2})[.:](\d{2})\s*(π\.?\s*μ\.?|μ\.?\s*μ\.?)?/;
  var DATE_NUM = /(\d{1,2})\/(\d{1,2})\/(\d{4})/;
  var DATE_TXT = /(\d{1,2})\s+(ιανουαριου|φεβρουαριου|μαρτιου|απριλιου|μαιου|ιουνιου|ιουλιου|αυγουστου|σεπτεμβριου|οκτωβριου|νοεμβριου|δεκεμβριου)\s+(\d{4})/;
  var WEEKDAY_GR = /(δευτερα|τριτη|τεταρτη|πεμπτη|παρασκευη|σαββατο|κυριακη)/;

  /* Splits a text into the place part and the day/time part. */
  function splitWhen(rest) {
    var cut = rest.length, m;
    [/(?<![α-ω])σημερα(?![α-ω])/, /(?<![α-ω])αυριο(?![α-ω])/, WEEKDAY_GR, DATE_NUM, DATE_TXT, TIME_FROM].forEach(function (re) {
      m = re.exec(rest);
      if (m && m.index < cut) cut = m.index;
    });
    var where = rest.slice(0, cut).replace(/[\s,]+$/, "").trim();
    var whenText = rest.slice(cut);
    var when = { day: -1, date: null, t1: null, t2: null, open: false };
    if (/(?<![α-ω])σημερα(?![α-ω])/.test(whenText)) when.day = 0;
    else if (/(?<![α-ω])αυριο(?![α-ω])/.test(whenText)) when.day = 1;
    var d = DATE_NUM.exec(whenText);
    if (d) when.date = { d: +d[1], m: +d[2], y: +d[3] };
    else if ((d = DATE_TXT.exec(whenText))) when.date = { d: +d[1], m: MONTHS_GR[d[2]], y: +d[3] };
    var t = TIME_RANGE.exec(whenText);
    if (t) {
      when.t1 = pad(hour24(t[1], t[3])) + ":" + t[2];
      when.t2 = pad(hour24(t[4], t[6])) + ":" + t[5];
    } else if ((t = TIME_FROM.exec(whenText))) {
      when.t1 = pad(hour24(t[1], t[3])) + ":" + t[2];
      when.open = true;
    }
    return { where: where, when: when };
  }

  function dateStr(dt, lang) {
    if (!dt) return "";
    var i = li(lang), mon = MONTHS[LANGS[i]][dt.m - 1] || "";
    var wd = WEEKDAYS[LANGS[i]][new Date(Date.UTC(dt.y, dt.m - 1, dt.d)).getUTCDay()];
    var core = lang === "de" ? dt.d + ". " + mon + " " + dt.y : lang === "es" ? dt.d + " de " + mon + " de " + dt.y : dt.d + " " + mon + " " + dt.y;
    return wd + " " + core;
  }

  var ON = { nl: "op ", de: "am ", en: "on ", it: "", tr: "", es: "el " };
  function whenStr(w, lang, bare) {
    var l = LANGS[li(lang)];
    var ds = dateStr(w.date, l);
    if (!ds) return "";
    return (bare ? "" : ON[l]) + ds;
  }

  function timeStr(w, lang) {
    var l = LANGS[li(lang)];
    if (!w.t1) return "";
    if (w.t2) {
      return { nl: "van " + w.t1 + " tot " + w.t2, de: "von " + w.t1 + " bis " + w.t2 + " Uhr", en: "from " + w.t1 + " to " + w.t2,
        it: "dalle " + w.t1 + " alle " + w.t2, tr: w.t1 + " ile " + w.t2 + " arasında", es: "de " + w.t1 + " a " + w.t2 }[l];
    }
    return { nl: "vanaf " + w.t1, de: "ab " + w.t1 + " Uhr", en: "from " + w.t1 + " onwards", it: "dalle " + w.t1 + " in poi",
      tr: w.t1 + " saatinden itibaren", es: "desde las " + w.t1 }[l];
  }

  /* cause ---------------------------------------------------------------- */
  function cause(c, i) {
    var dmg = /βλαβ/.test(c.text) ? "fault" : "damage";
    var pipe = c.pipe, town = c.town, area = c.area, contractor = c.contractor;
    var A = area ? nameOf(area) : "";
    var l = LANGS[i];
    if (l === "nl") {
      var s = "Door " + (dmg === "fault" ? "een storing" : "schade") + " aan " + (pipe ? "de hoofdwaterleiding" : "het waterleidingnet");
      if (town) s += " van Kos-stad"; else if (A) s += " in het gebied " + A;
      if (contractor) s += ", veroorzaakt bij het schoonmaken van een beekbedding door een aannemer van de regio Egeïsche Zee,";
      return s;
    }
    if (l === "de") {
      var d = "Wegen " + (dmg === "fault" ? "einer Störung" : "eines Schadens") + " " + (pipe ? "an der Hauptwasserleitung" : "am Wassernetz");
      if (town) d += " der Stadt Kos"; else if (A) d += " im Gebiet " + A;
      if (contractor) d += ", der beim Säubern eines Bachbetts durch einen Auftragnehmer der Region Ägäis entstand,";
      return d;
    }
    if (l === "en") {
      var e = "Due to " + (dmg === "fault" ? "a fault in" : "damage to") + " " + (pipe ? "the main water pipe" : "the water network");
      if (town) e += " of Kos town"; else if (A) e += " in the area of " + A;
      if (contractor) e += ", caused while a contractor of the Aegean regional authority was clearing a stream bed";
      return e;
    }
    if (l === "it") {
      var t = "A causa di " + (dmg === "fault" ? "un guasto nella" : "un danno alla") + " " + (pipe ? "condotta idrica principale" : "rete idrica");
      if (town) t += " della città di Kos"; else if (A) t += " nella zona di " + A;
      if (contractor) t += ", causato mentre un’impresa dell’amministrazione regionale dell’Egeo puliva un letto di torrente";
      return t;
    }
    if (l === "tr") {
      var r = "";
      if (town) r = "Kos şehrinin "; else if (A) r = A + " bölgesinde ";
      r += (pipe ? "ana su borusunda" : "su şebekesinde");
      r += contractor ? " Ege bölge yönetiminin müteahhidinin dere yatağını temizlerken neden olduğu" : " oluşan";
      r += dmg === "fault" ? " arıza nedeniyle" : " hasar nedeniyle";
      return r;
    }
    var p = "Debido a " + (dmg === "fault" ? "una avería" : "un daño") + " en " + (pipe ? "la tubería principal de agua" : "la red de agua");
    if (town) p += " de la ciudad de Kos"; else if (A) p += " en la zona de " + A;
    if (contractor) p += ", causado mientras una empresa de la administración regional del Egeo limpiaba un cauce";
    return p;
  }

  function cutSentence(c, where, w, i) {
    var l = LANGS[i];
    var when = whenStr(w, l), time = timeStr(w, l);
    var tail = [when, time].filter(Boolean).join(", ");
    var wh = where ? where : "";
    var s;
    if (l === "nl") s = c + " wordt het water afgesloten " + wh + " " + tail;
    else if (l === "de") s = c + " wird die Wasserversorgung " + wh + " " + tail + " unterbrochen";
    else if (l === "en") s = c + ", the water supply will be cut " + wh + " " + tail;
    else if (l === "it") s = c + ", l’erogazione dell’acqua sarà interrotta " + wh + " " + tail;
    else if (l === "tr") s = c + ", " + tail + " " + wh + " su kesilecek";
    else s = c + ", se cortará el suministro de agua " + wh + " " + tail;
    return s.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",").trim() + ".";
  }

  var THANKS = ["Bedankt voor je begrip.", "Danke für dein Verständnis.", "Thank you for your understanding.", "Grazie per la comprensione.", "Anlayışın için teşekkürler.", "Gracias por tu comprensión."];
  var NO_ESTIMATE = [
    "Doordat de schade in de beekbedding zit, kan niet worden ingeschat wanneer het is hersteld.",
    "Weil der Schaden im Bachbett liegt, lässt sich nicht abschätzen, wann er behoben ist.",
    "Because the damage is inside the stream bed, it cannot be estimated when it will be repaired.",
    "Poiché il danno si trova nel letto del torrente, non si può stimare quando sarà riparato.",
    "Hasar dere yatağının içinde olduğu için onarımın ne zaman biteceği tahmin edilemiyor.",
    "Como la avería está dentro del cauce, no se puede estimar cuándo estará reparada."
  ];
  var PLANNED = {
    nl: function (when, street) { return when + ": geplande werkzaamheden aan het waterleidingnet van Kos-stad om de schade" + (street ? " in de straat " + street : "") + " te herstellen."; },
    de: function (when, street) { return when + ": geplante Arbeiten am Wassernetz der Stadt Kos, um den Schaden" + (street ? " in der Straße " + street : "") + " zu beheben."; },
    en: function (when, street) { return when + ": planned work on the water network of Kos town to repair damage" + (street ? " on the street " + street : "") + "."; },
    it: function (when, street) { return when + ": lavori programmati sulla rete idrica della città di Kos per riparare il danno" + (street ? " in via " + street : "") + "."; },
    tr: function (when, street) { return when + ": Kos şehrinin su şebekesinde" + (street ? " " + street + " sokağındaki" : "") + " hasarı onarmak için planlı çalışma yapılacak."; },
    es: function (when, street) { return when + ": obras programadas en la red de agua de la ciudad de Kos para reparar la avería" + (street ? " en la calle " + street : "") + "."; }
  };
  var CONCERNS = {
    nl: function (where, time) { return "De wateronderbreking betreft " + where + " en vindt plaats " + time + "."; },
    de: function (where, time) { return "Die Unterbrechung betrifft " + where + " und findet " + time + " statt."; },
    en: function (where, time) { return "The water cut concerns " + where + " and will take place " + time + "."; },
    it: function (where, time) { return "L’interruzione riguarda " + where + " e avverrà " + time + "."; },
    tr: function (where, time) { return "Kesinti şu yerleri kapsıyor: " + where + ". " + cap(time) + " yapılacak."; },
    es: function (where, time) { return "El corte afecta a " + where + " y se hará " + time + "."; }
  };

  /* main ----------------------------------------------------------------- */
  function sentencesOf(text) {
    var n = norm(text).replace(/\s+/g, " ").replace(/\s+([,.;:])/g, "$1").trim();
    var parts = n.split(/\s+(?=(?:σασ ενημερωνουμε|σασ ευχαριστουμε|λογω τησ θεσησ|η διακοπη υδροδοτησησ αφορα|ο προισταμενοσ|ο διευθυντησ))|\s+(?<!σασ )(?=ευχαριστουμε)/);
    var seen = {}, out = [];
    parts.forEach(function (p) {
      p = p.trim();
      if (!p || /^ο (προισταμενοσ|διευθυντησ)(?![α-ω])/.test(p)) return;
      if (seen[p]) return;
      seen[p] = 1; out.push(p);
    });
    return out;
  }

  function trSentence(sentence, i, state) {
    var s = sentence.replace(/[.\s]+$/, "");
    var m;
    if (/^(σασ )?ευχαριστουμε για την κατανοηση/.test(s)) return { text: THANKS[i], kind: "thanks" };
    if (/δεν μπορει να εκτιμηθει ο χρονοσ αποκαταστασησ/.test(s)) return { text: NO_ESTIMATE[i], kind: "noest" };
    if (/προγραμματισμενη επεμβαση/.test(s)) {
      var sp = splitWhen(s.replace(/^σασ ενημερωνουμε οτι\s*/, ""));
      var st = /οδο (.+?)$/.exec(s);
      var w0 = sp.when;
      var ws = whenStr(w0, LANGS[i], true);
      state.plannedWhen = w0;
      return { text: PLANNED[LANGS[i]](cap(ws || ""), st ? nameOf(st[1].replace(/[.,]+$/, "")) : ""), kind: "planned" };
    }
    if ((m = /^η διακοπη υδροδοτησησ αφορα (.*?)(?:,?\s*και θα γινει (.*))?$/.exec(s))) {
      var parts = splitWhen(m[1] + " " + (m[2] || ""));
      var wh = renderWhere(parts.where.replace(/^[\s,]+|[\s,]+$/g, ""), i);
      var tw = parts.when; if (!tw.t1 && state.plannedWhen) tw = state.plannedWhen;
      var tm = timeStr(parts.when, LANGS[i]);
      return { text: CONCERNS[LANGS[i]](wh, tm), kind: "concerns" };
    }
    m = /^(?:σασ ενημερωνουμε οτι\s*)?(.*?),?\s*θα (?:να )?γινει διακοπη υδροδοτησησ\s*(.*)$/.exec(s);
    if (m) {
      var c = { text: m[1], pipe: /κεντρικ\S* αγωγ/.test(m[1]), town: /τησ πολησ κω/.test(m[1]), contractor: /εργολαβο/.test(m[1]) };
      var am = /στην περιοχη (.+?)$/.exec(m[1]);
      if (!c.town && am) c.area = am[1];
      if (!/ζημι|βλαβ/.test(m[1])) return null;
      var sp2 = splitWhen(m[2]);
      var where = renderWhere(sp2.where, i);
      return { text: cutSentence(cause(c, i), where, sp2.when, i), kind: "cut" };
    }
    return null;
  }

  /* Returns { text, ok }: ok is false when no sentence could be read into parts and the plain word translation was used. */
  function translate(text, lang) {
    var i = li(lang);
    var sents = sentencesOf(text), state = {}, out = [], recognised = 0;
    sents.forEach(function (s) {
      var r = null;
      try { r = trSentence(s, i, state); } catch (e) { r = null; }
      if (r) { recognised++; out.push(r.text); }
      else out.push(window.HK_EL ? HK_EL.translate(s, LANGS[i]) : s);
    });
    var ok = recognised > 0;
    return { text: out.map(function (p) { return cap(p); }).join(" "), ok: ok };
  }

  window.HK_WATER = { translate: translate, nameOf: nameOf, norm: norm };
})();
