/* Greek -> English for the DEDDIE planned-outage list.
   Known words and phrases are translated; names that are not in the table are
   written in Latin letters (ELOT 743 style) so visitors can read and say them. */
(function () {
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
    "τελενδοσ": "Telendos", "τελενδου": "Telendos", "νισυροσ": "Nisyros", "λεβιθα": "Levitha",
    "δωδεκανησου": "Dodecanese", "δωδεκανησα": "Dodecanese"
  };

  var PHRASES = {
    "ολιγολεπτεσ διακοπεσ ηλεκτρικου ρευματοσ": "short power cuts",
    "ολιγολεπτη διακοπη ηλεκτρικου ρευματοσ": "short power cut",
    "ολιγολεπτεσ διακοπεσ": "short cuts",
    "διακοπεσ ηλεκτρικου ρευματοσ": "power cuts",
    "διακοπη ηλεκτρικου ρευματοσ": "a power cut",
    "διακοπη ρευματοσ": "a power cut",
    "διακοπεσ ρευματοσ": "power cuts",
    "ηλεκτρικου ρευματοσ": "electric power",
    "κω νισυρου και τηλο": "Kos, Nisyros and Tilos",
    "σε ολο το νησι τησ": "on the whole island of",
    "σε ολο το νησι του": "on the whole island of",
    "σε ολο το νησι": "on the whole island",
    "στο νησι τησ": "on the island of",
    "στο νησι του": "on the island of",
    "στα νησια": "on the islands",
    "στην περιοχη": "in the area of",
    "στη περιοχη": "in the area of",
    "στισ περιοχεσ": "in the areas of",
    "στουσ οικισμουσ": "in the settlements of",
    "πολη τησ κω": "Kos town",
    "την ιδια μερα": "the same day",
    "τη ιδια μερα": "the same day",
    "θα πραγματοποιηθει": "there will be",
    "κοινοτικο διαμερισμα": "community district",
    "κοινοτικου διαμερισματοσ": "community district",
    "μεσησ τασησ": "medium voltage",
    "χαμηλησ τασησ": "low voltage",
    "ημερα δευτερα": "(Monday)", "ημερα τριτη": "(Tuesday)", "ημερα τεταρτη": "(Wednesday)",
    "ημερα πεμπτη": "(Thursday)", "ημερα παρασκευη": "(Friday)", "ημερα σαββατο": "(Saturday)",
    "ημερα κυριακη": "(Sunday)"
  };

  var WORDS = {
    "ολιγολεπτεσ": "short cuts", "ολιγολεπτη": "short", "διακοπη": "interruption", "διακοπεσ": "interruptions",
    "περιοχη": "area", "περιοχεσ": "areas", "περιοχησ": "area", "νησι": "island", "νησια": "islands",
    "ολο": "whole", "ολη": "whole", "ολοκληρο": "whole", "επισησ": "also", "ιδια": "same", "μερα": "day", "ημερα": "day",
    "απο": "from", "εωσ": "to", "μεχρι": "until", "και": "and", "ή": "or", "η": "", "ο": "", "το": "", "τα": "", "τη": "",
    "την": "", "τον": "", "του": "", "τησ": "", "των": "", "οι": "", "τουσ": "", "τισ": "",
    "σε": "in", "στο": "in", "στη": "in", "στην": "in", "στον": "in", "στα": "in", "στισ": "in", "στουσ": "in",
    "τμημα": "section", "τμηματα": "sections", "διαμερισμα": "district", "εργασιεσ": "works", "εργα": "works",
    "συντηρηση": "maintenance", "φωτοβολταικα": "photovoltaic", "φωτοβολταικο": "photovoltaic", "παρκο": "park",
    "βιομηχανικη": "industrial", "ζωνη": "zone", "δικτυο": "network", "γραμμη": "line", "υποσταθμοσ": "substation",
    "θα": "will", "γινει": "happen", "ηλεκτρικου": "electric", "ρευματοσ": "power",
    "δευτερα": "Monday", "τριτη": "Tuesday", "τεταρτη": "Wednesday", "πεμπτη": "Thursday",
    "παρασκευη": "Friday", "σαββατο": "Saturday", "κυριακη": "Sunday",
    "ανω": "upper", "κατω": "lower", "νεα": "new", "παλια": "old", "οδοσ": "street", "οδου": "street",
    "κεντρο": "centre", "πολη": "town", "πολησ": "town", "χωριο": "village", "οικισμοσ": "settlement",
    "λιμανι": "harbour", "ακτη": "beach", "παραλια": "beach", "αεροδρομιο": "airport",
    "αγ": "Ag.", "αγιοσ": "Agios", "αγια": "Agia", "αγιου": "Agiou", "αγιασ": "Agias"
  };

  var PURPOSE = {
    "λειτουργια": "Network operation", "κατασκευεσ": "Construction work", "συντηρηση": "Maintenance",
    "επισκευη": "Repair", "επισκευεσ": "Repairs", "αντικατασταση": "Replacement", "νεεσ συνδεσεισ": "New connections"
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

  function placeOf(key, raw) {
    if (PLACES[key]) return PLACES[key];
    return null;
  }

  function maxPhrase() { return 5; }

  /* Translate free text into readable English. */
  function translate(text) {
    var parts = String(text || "").split(/([\u0370-\u03ff\u1f00-\u1fff]+)/);
    // parts: non-greek, greek, non-greek, greek ...
    var words = []; // indexes in parts that are greek
    for (var i = 1; i < parts.length; i += 2) words.push(i);
    var out = parts.slice();
    var skipDots = [];
    var k = 0;
    while (k < words.length) {
      var matched = false;
      for (var len = Math.min(5, words.length - k); len >= 1 && !matched; len--) {
        // phrase words must be separated by whitespace only
        var ok = true, keys = [];
        for (var j = 0; j < len; j++) {
          keys.push(norm(parts[words[k + j]]));
          if (j > 0 && !/^\s+$/.test(parts[words[k + j] - 1])) { ok = false; break; }
        }
        if (!ok) continue;
        var key = keys.join(" ");
        var rep = null;
        if (len > 1) rep = PHRASES[key] || null;
        if (rep === null && len === 1) {
          var single = keys[0];
          var nextPart = parts[words[k] + 1] || "";
          var lead = /^\s*\d/.test(nextPart);
          if (PLACES[single]) rep = PLACES[single];
          else if (PHRASES[single]) rep = PHRASES[single];
          else if (lead && (single === "τη" || single === "την" || single === "τον")) rep = "on";
          else if (lead && single === "στισ") rep = "at";
          else if (WORDS[single] !== undefined) rep = WORDS[single];
        }
        if (rep !== null) {
          out[words[k]] = rep;
          for (var m = 1; m < len; m++) out[words[k + m]] = "";
          if (rep === "Ag.") skipDots.push(words[k] + 1);
          // blank separators left by dropped words are cleaned later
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
    // sentence case: first letter of each sentence/line
    s = s.replace(/(^|[.!?]\s+|\n\s*)([a-z])/g, function (all, pre, ch) { return pre + ch.toUpperCase(); });
    return s;
  }

  function translateName(text) {
    var out = translate(text);
    return out;
  }

  function purpose(text) {
    var key = norm(text);
    if (PURPOSE[key]) return PURPOSE[key];
    var out = translate(text);
    return out;
  }

  window.HK_EL = { translate: translate, name: translateName, purpose: purpose, translit: translit, isGreek: isGreek };
})();
