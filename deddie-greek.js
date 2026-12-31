/* Greek -> visitor language for the DEDDIE planned-outage list.
   Known words and phrases are translated into the chosen language (nl, de, en, it, tr, es);
   names that are not in the table are written in Latin letters (ELOT 743 style)
   so visitors can read and say them. */
(function () {
  var LANGS = ["nl", "de", "en", "it", "tr", "es"];

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ς/g, "σ");
  }

  var PLACES = {
    "κω": "Kos", "κωσ": "Kos", "κεφαλοσ": "Kefalos", "καρδαμαινα": "Kardamena", "αντιμαχεια": "Antimachia",
    "πυλι": "Pyli", "μαστιχαρι": "Mastichari", "ζηπαρι": "Zipari", "τιγκακι": "Tigaki", "ψαλιδι": "Psalidi",
    "λαγουδι": "Lagoudi", "ασφενδιου": "Asfendiou", "αμανιου": "Amaniou", "πλατανι": "Platani", "ζια": "Zia",
    "μαρμαρι": "Marmari", "μεσσαρια": "Messaria", "λινοποτι": "Linopoti", "καμαρι": "Kamari", "θερμα": "Therma",
    "δικαιου": "Dikaio", "δικαιο": "Dikaio", "ηρακλεια": "Iraklia",
    "νισυροσ": "Nisyros", "νισυρου": "Nisyros", "τηλοσ": "Tilos", "τηλο": "Tilos", "τηλου": "Tilos",
    "ροδοσ": "Rhodes", "ροδου": "Rhodes", "καλυμνοσ": "Kalymnos", "καλυμνου": "Kalymnos", "καλυμνιων": "Kalymnos",
    "λεροσ": "Leros", "λερου": "Leros", "πατμοσ": "Patmos", "πατμου": "Patmos", "καρπαθοσ": "Karpathos",
    "καρπαθου": "Karpathos", "κασοσ": "Kasos", "κασου": "Kasos", "συμη": "Symi", "συμησ": "Symi",
    "αστυπαλαια": "Astypalaia", "αστυπαλαιασ": "Astypalaia", "χαλκη": "Halki", "χαλκησ": "Halki",
    "λειψοι": "Lipsi", "λειψων": "Lipsi", "αγαθονησι": "Agathonisi", "αγαθονησιου": "Agathonisi",
    "μεγιστη": "Kastellorizo", "μεγιστησ": "Kastellorizo", "ψεριμοσ": "Pserimos", "ψεριμου": "Pserimos",
    "τελενδοσ": "Telendos", "τελενδου": "Telendos", "λεβιθα": "Levitha",
    "δωδεκανησου": "Dodecanese", "δωδεκανησα": "Dodecanese"
  };

  /* Each value: [nl, de, en, it, tr, es] */
  var PHRASES = {
    "ολιγολεπτεσ διακοπεσ ηλεκτρικου ρευματοσ": ["korte stroomonderbrekingen", "kurze Stromunterbrechungen", "short power cuts", "brevi interruzioni di corrente", "kısa süreli elektrik kesintileri", "cortes de luz breves"],
    "ολιγολεπτη διακοπη ηλεκτρικου ρευματοσ": ["een korte stroomonderbreking", "eine kurze Stromunterbrechung", "short power cut", "una breve interruzione di corrente", "kısa süreli bir elektrik kesintisi", "un corte de luz breve"],
    "ολιγολεπτεσ διακοπεσ": ["korte onderbrekingen", "kurze Unterbrechungen", "short cuts", "brevi interruzioni", "kısa süreli kesintiler", "cortes breves"],
    "διακοπεσ ηλεκτρικου ρευματοσ": ["stroomonderbrekingen", "Stromunterbrechungen", "power cuts", "interruzioni di corrente", "elektrik kesintileri", "cortes de luz"],
    "διακοπη ηλεκτρικου ρευματοσ": ["een stroomonderbreking", "eine Stromunterbrechung", "a power cut", "un’interruzione di corrente", "bir elektrik kesintisi", "un corte de luz"],
    "διακοπη ρευματοσ": ["een stroomonderbreking", "eine Stromunterbrechung", "a power cut", "un’interruzione di corrente", "bir elektrik kesintisi", "un corte de luz"],
    "διακοπεσ ρευματοσ": ["stroomonderbrekingen", "Stromunterbrechungen", "power cuts", "interruzioni di corrente", "elektrik kesintileri", "cortes de luz"],
    "ηλεκτρικου ρευματοσ": ["elektriciteit", "Strom", "electric power", "corrente elettrica", "elektrik", "electricidad"],
    "σε ολο το νησι τησ": ["op het hele eiland", "auf der ganzen Insel", "on the whole island of", "in tutta l’isola di", "adasının tamamında", "en toda la isla de"],
    "σε ολο το νησι του": ["op het hele eiland", "auf der ganzen Insel", "on the whole island of", "in tutta l’isola di", "adasının tamamında", "en toda la isla de"],
    "σε ολο το νησι": ["op het hele eiland", "auf der ganzen Insel", "on the whole island", "in tutta l’isola", "adanın tamamında", "en toda la isla"],
    "στο νησι τησ": ["op het eiland", "auf der Insel", "on the island of", "nell’isola di", "adasında", "en la isla de"],
    "στο νησι του": ["op het eiland", "auf der Insel", "on the island of", "nell’isola di", "adasında", "en la isla de"],
    "στα νησια": ["op de eilanden", "auf den Inseln", "on the islands", "nelle isole", "adalarında", "en las islas"],
    "στην περιοχη": ["in het gebied", "im Gebiet", "in the area of", "nella zona di", "bölgesinde", "en la zona de"],
    "στη περιοχη": ["in het gebied", "im Gebiet", "in the area of", "nella zona di", "bölgesinde", "en la zona de"],
    "στισ περιοχεσ": ["in de gebieden", "in den Gebieten", "in the areas of", "nelle zone di", "bölgelerinde", "en las zonas de"],
    "στουσ οικισμουσ": ["in de nederzettingen", "in den Siedlungen", "in the settlements of", "negli insediamenti di", "yerleşimlerinde", "en los asentamientos de"],
    "πολη τησ κω": ["Kos-stad", "Kos-Stadt", "Kos town", "la città di Kos", "Kos şehri", "la ciudad de Kos"],
    "την ιδια μερα": ["op dezelfde dag", "am selben Tag", "the same day", "lo stesso giorno", "aynı gün", "el mismo día"],
    "τη ιδια μερα": ["op dezelfde dag", "am selben Tag", "the same day", "lo stesso giorno", "aynı gün", "el mismo día"],
    "θα πραγματοποιηθει": ["is er", "gibt es", "there will be", "ci sarà", "yapılacak", "habrá"],
    "κοινοτικο διαμερισμα": ["gemeentedistrict", "Gemeindebezirk", "community district", "distretto comunale", "belediye bölgesi", "distrito municipal"],
    "κοινοτικου διαμερισματοσ": ["gemeentedistrict", "Gemeindebezirk", "community district", "distretto comunale", "belediye bölgesi", "distrito municipal"],
    "μεσησ τασησ": ["middenspanning", "Mittelspannung", "medium voltage", "media tensione", "orta gerilim", "media tensión"],
    "χαμηλησ τασησ": ["laagspanning", "Niederspannung", "low voltage", "bassa tensione", "alçak gerilim", "baja tensión"],
    "ημερεσ δευτερα": ["maandag", "Montag", "Monday", "lunedì", "Pazartesi", "lunes"],
    "ημερεσ τριτη": ["dinsdag", "Dienstag", "Tuesday", "martedì", "Salı", "martes"],
    "ημερεσ τεταρτη": ["woensdag", "Mittwoch", "Wednesday", "mercoledì", "Çarşamba", "miércoles"],
    "ημερεσ πεμπτη": ["donderdag", "Donnerstag", "Thursday", "giovedì", "Perşembe", "jueves"],
    "ημερεσ παρασκευη": ["vrijdag", "Freitag", "Friday", "venerdì", "Cuma", "viernes"],
    "ημερεσ σαββατο": ["zaterdag", "Samstag", "Saturday", "sabato", "Cumartesi", "sábado"],
    "ημερεσ κυριακη": ["zondag", "Sonntag", "Sunday", "domenica", "Pazar", "domingo"],
    "ημερα δευτερα": ["(maandag)", "(Montag)", "(Monday)", "(lunedì)", "(Pazartesi)", "(lunes)"],
    "ημερα τριτη": ["(dinsdag)", "(Dienstag)", "(Tuesday)", "(martedì)", "(Salı)", "(martes)"],
    "ημερα τεταρτη": ["(woensdag)", "(Mittwoch)", "(Wednesday)", "(mercoledì)", "(Çarşamba)", "(miércoles)"],
    "ημερα πεμπτη": ["(donderdag)", "(Donnerstag)", "(Thursday)", "(giovedì)", "(Perşembe)", "(jueves)"],
    "ημερα παρασκευη": ["(vrijdag)", "(Freitag)", "(Friday)", "(venerdì)", "(Cuma)", "(viernes)"],
    "ημερα σαββατο": ["(zaterdag)", "(Samstag)", "(Saturday)", "(sabato)", "(Cumartesi)", "(sábado)"],
    "ημερα κυριακη": ["(zondag)", "(Sonntag)", "(Sunday)", "(domenica)", "(Pazar)", "(domingo)"]
  };

  var WORDS = {
    "ολιγολεπτεσ": ["korte onderbrekingen", "kurze Unterbrechungen", "short cuts", "brevi interruzioni", "kısa süreli kesintiler", "cortes breves"],
    "ολιγολεπτη": ["kort", "kurz", "short", "breve", "kısa", "breve"],
    "διακοπη": ["onderbreking", "Unterbrechung", "interruption", "interruzione", "kesinti", "interrupción"],
    "διακοπεσ": ["onderbrekingen", "Unterbrechungen", "interruptions", "interruzioni", "kesintiler", "interrupciones"],
    "περιοχη": ["gebied", "Gebiet", "area", "zona", "bölge", "zona"],
    "περιοχεσ": ["gebieden", "Gebiete", "areas", "zone", "bölgeler", "zonas"],
    "περιοχησ": ["gebied", "Gebiet", "area", "zona", "bölge", "zona"],
    "νησι": ["eiland", "Insel", "island", "isola", "ada", "isla"],
    "νησια": ["eilanden", "Inseln", "islands", "isole", "adalar", "islas"],
    "ολο": ["heel", "ganz", "whole", "tutta", "tüm", "toda"],
    "ολη": ["heel", "ganz", "whole", "tutta", "tüm", "toda"],
    "ολοκληρο": ["heel", "ganz", "whole", "tutta", "tüm", "toda"],
    "αντιστοιχα": ["respectievelijk", "jeweils", "respectively", "rispettivamente", "sırasıyla", "respectivamente"],
    "αντιστοιχο": ["overeenkomstig", "entsprechend", "corresponding", "corrispondente", "ilgili", "correspondiente"],
    "αντιστοιχη": ["overeenkomstig", "entsprechend", "corresponding", "corrispondente", "ilgili", "correspondiente"],
    "μερεσ": ["dagen", "Tage", "days", "giorni", "günler", "días"],
    "επισησ": ["ook", "außerdem", "also", "inoltre", "ayrıca", "también"],
    "ιδια": ["dezelfde", "selben", "same", "stesso", "aynı", "mismo"],
    "μερα": ["dag", "Tag", "day", "giorno", "gün", "día"],
    "ημερεσ": ["dagen", "Tage", "days", "giorni", "günler", "días"],
    "ημερων": ["dagen", "Tage", "days", "giorni", "gün", "días"],
    "ημερα": ["dag", "Tag", "day", "giorno", "gün", "día"],
    "απο": ["van", "von", "from", "dalle", "", "desde"],
    "εωσ": ["tot", "bis", "to", "alle", "ile", "hasta"],
    "μεχρι": ["tot", "bis", "until", "fino alle", "ile", "hasta"],
    "και": ["en", "und", "and", "e", "ve", "y"],
    "ή": ["of", "oder", "or", "o", "veya", "o"],
    "η": ["", "", "", "", "", ""], "ο": ["", "", "", "", "", ""], "το": ["", "", "", "", "", ""], "τα": ["", "", "", "", "", ""],
    "τη": ["", "", "", "", "", ""], "την": ["", "", "", "", "", ""], "τον": ["", "", "", "", "", ""], "του": ["", "", "", "", "", ""],
    "τησ": ["", "", "", "", "", ""], "των": ["", "", "", "", "", ""], "οι": ["", "", "", "", "", ""], "τουσ": ["", "", "", "", "", ""],
    "τισ": ["", "", "", "", "", ""],
    "σε": ["in", "in", "in", "in", "", "en"],
    "στο": ["in", "in", "in", "in", "", "en"],
    "στη": ["in", "in", "in", "in", "", "en"],
    "στην": ["in", "in", "in", "in", "", "en"],
    "στον": ["in", "in", "in", "in", "", "en"],
    "στα": ["in", "in", "in", "in", "", "en"],
    "στισ": ["in", "in", "in", "in", "", "en"],
    "στουσ": ["in", "in", "in", "in", "", "en"],
    "τμημα": ["deel", "Teil", "section", "parte", "bölüm", "parte"],
    "τμηματα": ["delen", "Teile", "sections", "parti", "bölümler", "partes"],
    "διαμερισμα": ["district", "Bezirk", "district", "distretto", "bölge", "distrito"],
    "εργασιεσ": ["werkzaamheden", "Arbeiten", "works", "lavori", "çalışmalar", "trabajos"],
    "εργα": ["werkzaamheden", "Arbeiten", "works", "lavori", "çalışmalar", "trabajos"],
    "συντηρηση": ["onderhoud", "Wartung", "maintenance", "manutenzione", "bakım", "mantenimiento"],
    "φωτοβολταικα": ["zonnepanelen", "Photovoltaik", "photovoltaic", "fotovoltaico", "fotovoltaik", "fotovoltaica"],
    "φωτοβολταικο": ["zonnepanelen", "Photovoltaik", "photovoltaic", "fotovoltaico", "fotovoltaik", "fotovoltaica"],
    "παρκο": ["park", "Park", "park", "parco", "park", "parque"],
    "βιομηχανικη": ["industrieel", "Industrie-", "industrial", "industriale", "sanayi", "industrial"],
    "ζωνη": ["zone", "Zone", "zone", "zona", "bölge", "zona"],
    "δικτυο": ["net", "Netz", "network", "rete", "şebeke", "red"],
    "γραμμη": ["lijn", "Leitung", "line", "linea", "hat", "línea"],
    "υποσταθμοσ": ["onderstation", "Umspannwerk", "substation", "sottostazione", "trafo merkezi", "subestación"],
    "θα": ["zal", "wird", "will", "", "", ""],
    "γινει": ["gebeuren", "stattfinden", "happen", "avvenire", "olacak", "ocurrir"],
    "ηλεκτρικου": ["elektrisch", "elektrisch", "electric", "elettrico", "elektrik", "eléctrico"],
    "ρευματοσ": ["stroom", "Strom", "power", "corrente", "elektrik", "luz"],
    "δευτερα": ["maandag", "Montag", "Monday", "lunedì", "Pazartesi", "lunes"],
    "τριτη": ["dinsdag", "Dienstag", "Tuesday", "martedì", "Salı", "martes"],
    "τεταρτη": ["woensdag", "Mittwoch", "Wednesday", "mercoledì", "Çarşamba", "miércoles"],
    "πεμπτη": ["donderdag", "Donnerstag", "Thursday", "giovedì", "Perşembe", "jueves"],
    "παρασκευη": ["vrijdag", "Freitag", "Friday", "venerdì", "Cuma", "viernes"],
    "σαββατο": ["zaterdag", "Samstag", "Saturday", "sabato", "Cumartesi", "sábado"],
    "κυριακη": ["zondag", "Sonntag", "Sunday", "domenica", "Pazar", "domingo"],
    "ανω": ["boven", "Ober-", "upper", "superiore", "yukarı", "alto"],
    "κατω": ["beneden", "Unter-", "lower", "inferiore", "aşağı", "bajo"],
    "νεα": ["nieuw", "neu", "new", "nuovo", "yeni", "nuevo"],
    "παλια": ["oud", "alt", "old", "vecchio", "eski", "viejo"],
    "οδοσ": ["straat", "Straße", "street", "via", "cadde", "calle"],
    "οδου": ["straat", "Straße", "street", "via", "cadde", "calle"],
    "κεντρο": ["centrum", "Zentrum", "centre", "centro", "merkez", "centro"],
    "πολη": ["stad", "Stadt", "town", "città", "şehir", "ciudad"],
    "πολησ": ["stad", "Stadt", "town", "città", "şehir", "ciudad"],
    "χωριο": ["dorp", "Dorf", "village", "paese", "köy", "pueblo"],
    "οικισμοσ": ["nederzetting", "Siedlung", "settlement", "insediamento", "yerleşim", "asentamiento"],
    "λιμανι": ["haven", "Hafen", "harbour", "porto", "liman", "puerto"],
    "ακτη": ["strand", "Strand", "beach", "spiaggia", "plaj", "playa"],
    "παραλια": ["strand", "Strand", "beach", "spiaggia", "plaj", "playa"],
    "αεροδρομιο": ["luchthaven", "Flughafen", "airport", "aeroporto", "havalimanı", "aeropuerto"],
    "αγ": ["Ag.", "Ag.", "Ag.", "Ag.", "Ag.", "Ag."],
    "αγιοσ": ["Agios", "Agios", "Agios", "Agios", "Agios", "Agios"],
    "αγια": ["Agia", "Agia", "Agia", "Agia", "Agia", "Agia"],
    "αγιου": ["Agiou", "Agiou", "Agiou", "Agiou", "Agiou", "Agiou"],
    "αγιασ": ["Agias", "Agias", "Agias", "Agias", "Agias", "Agias"]
  };

  /* "την 15 - 12" = on the 15th ; "στις 08:00" = at 08:00 */
  var ON_DATE = ["op", "am", "on", "il", "", "el"];
  var AT_TIME = ["om", "um", "at", "alle", "saat", "a las"];

  var PURPOSE = {
    "λειτουργια": ["Werking van het net", "Netzbetrieb", "Network operation", "Esercizio della rete", "Şebeke işletmesi", "Funcionamiento de la red"],
    "κατασκευεσ": ["Werkzaamheden aan het net", "Bauarbeiten", "Construction work", "Lavori di costruzione", "İnşaat çalışması", "Obras de construcción"],
    "συντηρηση": ["Onderhoud", "Wartung", "Maintenance", "Manutenzione", "Bakım", "Mantenimiento"],
    "επισκευη": ["Reparatie", "Reparatur", "Repair", "Riparazione", "Onarım", "Reparación"],
    "επισκευεσ": ["Reparaties", "Reparaturen", "Repairs", "Riparazioni", "Onarımlar", "Reparaciones"],
    "αντικατασταση": ["Vervanging", "Austausch", "Replacement", "Sostituzione", "Değişim", "Sustitución"],
    "νεεσ συνδεσεισ": ["Nieuwe aansluitingen", "Neue Anschlüsse", "New connections", "Nuovi allacciamenti", "Yeni bağlantılar", "Nuevas conexiones"]
  };

  var LAT = { "α": "a", "β": "v", "γ": "g", "δ": "d", "ε": "e", "ζ": "z", "η": "i", "θ": "th", "ι": "i", "κ": "k",
    "λ": "l", "μ": "m", "ν": "n", "ξ": "x", "ο": "o", "π": "p", "ρ": "r", "σ": "s", "τ": "t", "υ": "y", "φ": "f",
    "χ": "ch", "ψ": "ps", "ω": "o" };

  function translit(word) {
    var w = norm(word), out = "", i = 0, c, n;
    while (i < w.length) {
      c = w[i]; n = w[i + 1];
      var next2 = w[i + 2];
      var start = i === 0;
      if (c === "α" && n === "υ") { out += (!next2 || "κξπστφχψθ".indexOf(next2) >= 0) ? "af" : "av"; i += 2; continue; }
      if (c === "ε" && n === "υ") { out += (!next2 || "κξπστφχψθ".indexOf(next2) >= 0) ? "ef" : "ev"; i += 2; continue; }
      if (c === "ο" && n === "υ") { out += "ou"; i += 2; continue; }
      if (c === "γ" && n === "γ") { out += "ng"; i += 2; continue; }
      if (c === "γ" && n === "κ") { out += start ? "g" : "ng"; i += 2; continue; }
      if (c === "γ" && n === "ξ") { out += "nx"; i += 2; continue; }
      if (c === "γ" && n === "χ") { out += "nch"; i += 2; continue; }
      if (c === "μ" && n === "π") { out += start ? "b" : "mb"; i += 2; continue; }
      if (c === "ν" && n === "τ") { out += start ? "d" : "nd"; i += 2; continue; }
      if (c === "τ" && n === "σ") { out += "ts"; i += 2; continue; }
      if (c === "τ" && n === "ζ") { out += "tz"; i += 2; continue; }
      out += LAT[c] !== undefined ? LAT[c] : c;
      i += 1;
    }
    return out.charAt(0).toUpperCase() + out.slice(1);
  }

  var GREEK_RE = /([\u0370-\u03ff\u1f00-\u1fff]+)/;
  function isGreek(t) { return GREEK_RE.test(t); }

  function langIndex(lang) {
    var i = LANGS.indexOf(lang);
    return i >= 0 ? i : 2;
  }

  function pick(arr, li) { return arr ? arr[li] : null; }

  /* Notices naming several dates and the corresponding weekdays, in the same order. */
  var PAIR_DAYS = ["δευτερα", "τριτη", "τεταρτη", "πεμπτη", "παρασκευη", "σαββατο", "κυριακη"];
  var MONTH_NAMES = [
    ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"],
    ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
    ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
    ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"],
    ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
  ];

  function pairedNotice(text, li) {
    var n = norm(text).trim();
    var date = "(?:την|τη|τησ)\\s+\\d{1,2}\\s*[-/.]\\s*\\d{1,2}\\s*[-/.]\\s*\\d{4}";
    var days = "(?:" + PAIR_DAYS.join("|") + ")";
    var sepList = "\\s*(?:,\\s*(?:και\\s+)?|και\\s+)";
    var kinds = [
      "ολιγολεπτεσ διακοπεσ ηλεκτρικου ρευματοσ",
      "διακοπεσ ηλεκτρικου ρευματοσ",
      "διακοπεσ ρευματοσ",
      "ολιγολεπτεσ διακοπεσ"
    ];
    var re = new RegExp(
      "^(" + kinds.join("|") + ")\\s+" +
      "(" + date + "(?:" + sepList + date + ")+)\\s*,?\\s*" +
      "(?:(?:ημερεσ|μερεσ)\\s+)?(" + days + "(?:" + sepList + days + ")+)\\s*,?\\s*" +
      "αντιστοιχα\\s*,?\\s*" +
      "απο\\s+(\\d{1,2}:\\d{2})\\s+(?:εωσ|μεχρι)\\s+(\\d{1,2}:\\d{2})" +
      "\\s*,?\\s*(σε ολο το νησι τησ|σε ολο το νησι του|στο νησι τησ|στο νησι του)\\s+([\\u0370-\\u03ff\\u1f00-\\u1fff]+)\\s*\\.?$"
    );
    var m = re.exec(n);
    if (!m) return null;
    var place = PLACES[m[7]];
    if (!place) return null;
    var dates = m[2].match(/\d{1,2}\s*[-/.]\s*\d{1,2}\s*[-/.]\s*\d{4}/g) || [];
    var weekdays = m[3].match(new RegExp(days, "g")) || [];
    if (dates.length !== weekdays.length) return null;
    var valid = true;
    var formatted = dates.map(function (d, i) {
      var bits = d.split(/\s*[-/.]\s*/);
      var day = Number(bits[0]), month = Number(bits[1]), year = bits[2];
      if (day < 1 || day > 31 || month < 1 || month > 12) { valid = false; return ""; }
      var weekday = WORDS[weekdays[i]][li];
      var mon = MONTH_NAMES[li][month - 1];
      switch (LANGS[li]) {
        case "nl": return weekday + " " + day + " " + mon + " " + year;
        case "de": return weekday + ", " + day + ". " + mon + " " + year;
        case "en": return weekday + " " + day + " " + mon + " " + year;
        case "it": return weekday + " " + (day === 1 ? "1º" : day) + " " + mon + " " + year;
        case "tr": return day + " " + mon + " " + year + " " + weekday;
        case "es": return weekday + " " + day + " de " + mon + " de " + year;
      }
    });
    if (!valid) return null;
    var and = WORDS["και"][li];
    var joined = formatted.slice(0, -1).join(", ") + " " + and + " " + formatted[formatted.length - 1];
    if (li === 1) joined = formatted[0] + ", " + formatted.slice(1, -1).map(function (x) { return x + ", "; }).join("") + "und " + formatted[formatted.length - 1];
    var kind = PHRASES[m[1]][li];
    kind = li === 4 ? kind : kind.charAt(0).toUpperCase() + kind.slice(1);
    var start = m[4], end = m[5];
    var whole = m[6].indexOf("σε ολο") === 0;
    switch (LANGS[li]) {
      case "nl":
        return kind + " op " + joined + ", tussen " + start + " en " + end + ", " + (whole ? "op het hele eiland " : "op het eiland ") + place + ".";
      case "de":
        return kind + " am " + joined + ", jeweils zwischen " + start + " und " + end + " Uhr, " + (whole ? "auf der ganzen Insel " : "auf der Insel ") + place + ".";
      case "en":
        return kind + " on " + joined + ", between " + start + " and " + end + ", " + (whole ? "across the whole island of " : "on the island of ") + place + ".";
      case "it":
        return kind + " " + joined + ", dalle " + start + " alle " + end + ", " + (whole ? "in tutta l’isola di " : "nell’isola di ") + place + ".";
      case "tr":
        return joined + " günlerinde, saat " + start + " ile " + end + " arasında, " + place + (whole ? " adasının tamamında " : " adasında ") + kind + ".";
      case "es":
        return kind + " el " + formatted.slice(0, -1).join(", el ") + " y el " + formatted[formatted.length - 1] + ", entre las " + start + " y las " + end + ", " + (whole ? "en toda la isla de " : "en la isla de ") + place + ".";
    }
    return null;
  }

  /* Translate free text into the chosen language. */
  function translate(text, lang) {
    if (String(text || "").indexOf("\n") < 0) {
      var paired = pairedNotice(text, langIndex(lang));
      if (paired !== null) return paired;
    }
    var li = langIndex(lang);
    var parts = String(text || "").split(/([\u0370-\u03ff\u1f00-\u1fff]+)/);
    var words = [];
    for (var i = 1; i < parts.length; i += 2) words.push(i);
    var out = parts.slice();
    var skipDots = [];
    var k = 0;
    while (k < words.length) {
      var matched = false;
      for (var len = Math.min(5, words.length - k); len >= 1 && !matched; len--) {
        var ok = true, keys = [];
        for (var j = 0; j < len; j++) {
          keys.push(norm(parts[words[k + j]]));
          if (j > 0 && !/^\s+$/.test(parts[words[k + j] - 1])) { ok = false; break; }
        }
        if (!ok) continue;
        var key = keys.join(" ");
        var rep = null;
        if (len > 1) rep = PHRASES[key] ? pick(PHRASES[key], li) : null;
        if (rep === null && len === 1) {
          var single = keys[0];
          var nextPart = parts[words[k] + 1] || "";
          var lead = /^\s*\d/.test(nextPart);
          if (PLACES[single]) rep = PLACES[single];
          else if (PHRASES[single]) rep = pick(PHRASES[single], li);
          else if (lead && (single === "τη" || single === "την" || single === "τον")) rep = ON_DATE[li];
          else if (lead && single === "στισ") rep = AT_TIME[li];
          else if (WORDS[single] !== undefined) rep = pick(WORDS[single], li);
        }
        if (rep !== null) {
          out[words[k]] = rep;
          for (var m = 1; m < len; m++) out[words[k + m]] = "";
          if (rep === "Ag.") skipDots.push(words[k] + 1);
          k += len; matched = true;
        }
      }
      if (!matched) {
        out[words[k]] = translit(parts[words[k]]);
        k += 1;
      }
    }
    skipDots.forEach(function (ix) { if (out[ix] !== undefined) out[ix] = out[ix].replace(/^\./, " "); });
    var s = out.join("");
    s = s.replace(/[ \t]+/g, " ").replace(/ +([,.;:)])/g, "$1").replace(/\( +/g, "(").replace(/,\s*,/g, ",").trim();
    s = s.replace(/^[,.\s]+/, "");
    s = s.replace(/(^|[.!?]\s+|\n\s*)([a-zà-ÿ])/g, function (all, pre, ch) { return pre + ch.toUpperCase(); });
    return polish(s, LANGS[li]);
  }


  function turkishPost(s) {
    var P = "bölgelerinde|bölgesinde|adasında|adasının tamamında|adanın tamamında|yerleşimlerinde";
    return s.split("\n").map(function (line) {
      // lists: "bölgelerinde A, B ve C" -> "A, B ve C bölgelerinde"
      line = line.replace(new RegExp("\\b(bölgelerinde|yerleşimlerinde)\\s+(.+?)(?=,\\s*(?:" + P + ")\\b|;|\\.|$)", "g"),
        function (all, post, names) { return names.trim() + " " + post; });
      // single place: "bölgesinde Sykamini, Marmari" -> "Sykamini bölgesinde, Marmari"
      line = line.replace(new RegExp("\\b(bölgesinde|adasında|adasının tamamında|adanın tamamında)\\s+([^,;.]+)", "g"),
        function (all, post, name) { return name.trim() + " " + post; });
      line = line.replace(/(\d{1,2}:\d{2})\s+ile\s+(\d{1,2}:\d{2})(?!\s+arasında)/g, "$1 ile $2 arasında");
      return line;
    }).join("\n");
  }

  function polish(s, lang) {
    if (lang === "tr") s = turkishPost(s);
    if (lang === "de") {
      s = s.replace(/Außerdem am selben Tag gibt es/g, "Außerdem gibt es am selben Tag");
    }
    if (lang === "nl") s = s.replace(/Ook op dezelfde dag is er/g, "Ook is er op dezelfde dag");
    return s;
  }

  function translateName(text, lang) {
    return translate(text, lang);
  }

  function purpose(text, lang) {
    var key = norm(text);
    if (PURPOSE[key]) return PURPOSE[key][langIndex(lang)];
    return translate(text, lang);
  }

  window.HK_EL = { translate: translate, name: translateName, purpose: purpose, translit: translit, isGreek: isGreek };
})();
