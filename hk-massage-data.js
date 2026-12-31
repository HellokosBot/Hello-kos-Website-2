/* Enige bron voor behandelingen, duur, prijzen en beschikbaarheid van Massage.
   Gebruikt door excursie-massage.html en de Therma-tegel; ook te gebruiken door Beheer.
   Prijzen in euro per persoon, tenzij anders aangegeven. Hoteltoeslag: eenmalig per boeking.
   Dagelijks is voorlopig: de oorspronkelijke boekingspagina's noemden geen weekdagen. */
(function (global) {
  "use strict";
  var KEY = "hk-massage-v1";
  var DEFAULTS = {
  "valuta": "EUR",
  "afrodite": [
    {
      "id": "back-neck",
      "naam": "Back neck massage",
      "translations": {
        "nl": "Back neck massage",
        "de": "Rücken- und Nackenmassage",
        "en": "Back and neck massage",
        "it": "Massaggio schiena e collo",
        "tr": "Sırt ve boyun masajı",
        "es": "Masaje de espalda y cuello"
      },
      "duur": 35,
      "prijs": 35
    },
    {
      "id": "full-body",
      "naam": "Full body relax",
      "translations": {
        "nl": "Full body relax",
        "de": "Entspannende Ganzkörpermassage",
        "en": "Full body relaxation",
        "it": "Massaggio rilassante completo",
        "tr": "Tüm vücut rahatlama masajı",
        "es": "Masaje relajante corporal"
      },
      "duur": 40,
      "prijs": 40
    },
    {
      "id": "swedish",
      "naam": "Swedish massage",
      "translations": {
        "nl": "Swedish massage",
        "de": "Schwedische Massage",
        "en": "Swedish massage",
        "it": "Massaggio svedese",
        "tr": "İsveç masajı",
        "es": "Masaje sueco"
      },
      "duur": 45,
      "prijs": 45
    },
    {
      "id": "deep-tissue",
      "naam": "Deep tissue",
      "translations": {
        "nl": "Deep tissue",
        "de": "Tiefengewebsmassage",
        "en": "Deep tissue",
        "it": "Tessuti profondi",
        "tr": "Derin doku masajı",
        "es": "Tejido profundo"
      },
      "duur": 50,
      "prijs": 55
    },
    {
      "id": "thai",
      "naam": "Thai massage",
      "translations": {
        "nl": "Thai massage",
        "de": "Thailändische Massage",
        "en": "Thai massage",
        "it": "Massaggio thailandese",
        "tr": "Thai masajı",
        "es": "Masaje tailandés"
      },
      "duur": 60,
      "prijs": 65
    },
    {
      "id": "sport",
      "naam": "Sport massage",
      "translations": {
        "nl": "Sport massage",
        "de": "Sportmassage",
        "en": "Sports massage",
        "it": "Massaggio sportivo",
        "tr": "Spor masajı",
        "es": "Masaje deportivo"
      },
      "duur": 60,
      "prijs": 65
    },
    {
      "id": "aroma",
      "naam": "Aroma massage",
      "translations": {
        "nl": "Aroma massage",
        "de": "Aromamassage",
        "en": "Aroma massage",
        "it": "Aromamassaggio",
        "tr": "Aromaterapi masajı",
        "es": "Masaje aromático"
      },
      "duur": 50,
      "prijs": 50
    }
  ],
  "therma": [
    {
      "id": "therma-15",
      "duur": 15,
      "prijs": 15
    },
    {
      "id": "therma-20",
      "duur": 20,
      "prijs": 20
    },
    {
      "id": "therma-25",
      "duur": 25,
      "prijs": 25
    },
    {
      "id": "therma-30",
      "duur": 30,
      "prijs": 30
    },
    {
      "id": "therma-60",
      "duur": 60,
      "prijs": 60
    },
    {
      "id": "therma-none",
      "naam": "Geen massage",
      "translations": {
        "nl": "Geen massage",
        "de": "Keine Massage",
        "en": "No massage",
        "it": "Nessun massaggio",
        "tr": "Masaj yok",
        "es": "Sin masaje"
      },
      "duur": 0,
      "prijs": 0,
      "geenMassage": true
    }
  ],
  "hotelplaatsen": [
    {
      "id": "psalidi",
      "naam": "Psalidi",
      "toeslag": 5
    },
    {
      "id": "tigaki",
      "naam": "Tigaki",
      "toeslag": 5
    },
    {
      "id": "kos-stad",
      "naam": "Kos-stad",
      "translations": {
        "nl": "Kos-stad",
        "de": "Kos-Stadt",
        "en": "Kos Town",
        "it": "Kos città",
        "tr": "Kos Şehir",
        "es": "Kos ciudad"
      },
      "toeslag": 5
    },
    {
      "id": "lambi",
      "naam": "Lambi",
      "toeslag": 5
    }
  ],
  "locaties": [
    {
      "id": "salon",
      "naam": "Salon Kos-stad",
      "translations": {
        "nl": "Salon Kos-stad",
        "de": "Salon Kos-Stadt",
        "en": "Kos Town salon",
        "it": "Salone Kos città",
        "tr": "Kos Şehir salon",
        "es": "Salón Kos ciudad"
      },
      "behandelingen": "afrodite",
      "maxPersonen": 4,
      "toeslag": 0,
      "extras": [],
      "days": [
        "mon",
        "tue",
        "wed",
        "thu",
        "fri",
        "sat",
        "sun"
      ],
      "tijden": "10:00–19:00",
      "hoogtepunten": [
        {
          "nl": "Afrodite Massage in het centrum van Kos-stad",
          "de": "Afrodite Massage im Zentrum von Kos-Stadt",
          "en": "Afrodite Massage in the centre of Kos Town",
          "it": "Afrodite Massage nel centro di Kos città",
          "tr": "Kos Şehir merkezinde Afrodite Massage",
          "es": "Afrodite Massage en el centro de Kos ciudad"
        },
        {
          "nl": "Behandeling op locatie zonder extra kosten",
          "de": "Behandlung im Salon ohne zusätzliche Kosten",
          "en": "Treatment at the salon at no extra cost",
          "it": "Trattamento in salone senza costi aggiuntivi",
          "tr": "Salonda ek ücret olmadan bakım",
          "es": "Tratamiento en el salón sin coste adicional"
        }
      ]
    },
    {
      "id": "hotel",
      "naam": "In je hotel",
      "translations": {
        "nl": "In je hotel",
        "de": "Im Hotel",
        "en": "At your hotel",
        "it": "In hotel",
        "tr": "Otelinizde",
        "es": "En tu hotel"
      },
      "behandelingen": "afrodite",
      "maxPersonen": 4,
      "toeslag": 0,
      "extras": [],
      "days": [
        "mon",
        "tue",
        "wed",
        "thu",
        "fri",
        "sat",
        "sun"
      ],
      "tijden": "10:00–19:00",
      "hoogtepunten": [
        {
          "nl": "Professionele massage in je eigen hotelkamer",
          "de": "Professionelle Massage in Ihrem eigenen Hotelzimmer",
          "en": "Professional massage in your own hotel room",
          "it": "Massaggio professionale nella tua camera d'albergo",
          "tr": "Kendi otel odanızda profesyonel masaj",
          "es": "Masaje profesional en tu propia habitación de hotel"
        },
        {
          "nl": "Alleen mogelijk in: {places}",
          "de": "Nur möglich in: {places}",
          "en": "Only available in: {places}",
          "it": "Disponibile solo a: {places}",
          "tr": "Yalnızca şu bölgelerde: {places}",
          "es": "Disponible solo en: {places}"
        }
      ]
    },
    {
      "id": "therma",
      "naam": "Therma",
      "translations": {
        "nl": "Therma",
        "de": "Therma",
        "en": "Therma",
        "it": "Therma",
        "tr": "Therma",
        "es": "Therma"
      },
      "behandelingen": "therma",
      "maxPersonen": 2,
      "toeslag": 0,
      "extras": [
        {
          "id": "face-mask",
          "naam": "Face Mask",
          "translations": {
            "nl": "Face Mask",
            "de": "Gesichtsmaske",
            "en": "Face Mask",
            "it": "Maschera viso",
            "tr": "Yüz maskesi",
            "es": "Mascarilla facial"
          },
          "prijs": 5
        },
        {
          "id": "body-mask",
          "naam": "Body Mask",
          "translations": {
            "nl": "Body Mask",
            "de": "Körpermaske",
            "en": "Body Mask",
            "it": "Maschera corpo",
            "tr": "Vücut maskesi",
            "es": "Mascarilla corporal"
          },
          "prijs": 20
        }
      ],
      "days": [
        "mon",
        "tue",
        "wed",
        "thu",
        "fri",
        "sat",
        "sun"
      ],
      "tijden": "10:00–19:00",
      "hoogtepunten": [
        {
          "nl": "Massage bij Therma Beach, naast de warme bronnen",
          "de": "Massage am Therma Beach, neben den warmen Quellen",
          "en": "Massage at Therma Beach, next to the hot springs",
          "it": "Massaggio a Therma Beach, accanto alle sorgenti termali",
          "tr": "Therma Beach'te, sıcak su kaynaklarının yanında masaj",
          "es": "Masaje en Therma Beach, junto a las aguas termales"
        },
        {
          "nl": "Optioneel: Face Mask of Body Mask",
          "de": "Optional: Gesichtsmaske oder Körpermaske",
          "en": "Optional: Face Mask or Body Mask",
          "it": "Facoltativo: maschera viso o maschera corpo",
          "tr": "İsteğe bağlı: Yüz maskesi veya vücut maskesi",
          "es": "Opcional: mascarilla facial o corporal"
        }
      ]
    }
  ]
};
  var TEXT = {
  "nl": {
    "ms_salon": "Salon Kos-stad",
    "ms_hotel": "In je hotel",
    "ms_therma": "Therma",
    "ms_kos": "Kos-stad",
    "ms_back": "Back neck massage",
    "ms_full": "Full body relax",
    "ms_swedish": "Swedish massage",
    "ms_deep": "Deep tissue",
    "ms_thai": "Thai massage",
    "ms_sport": "Sport massage",
    "ms_aroma": "Aroma massage",
    "ms_none": "Geen massage",
    "ms_face": "Face Mask",
    "ms_body": "Body Mask",
    "ms_min": "{n} min",
    "ms_hour": "1 uur",
    "ms_hours": "{n} uur",
    "ms_pp": "p.p.",
    "ms_max": "(max. {n})",
    "ms_person1": "1 persoon",
    "ms_personN": "{n} personen",
    "ms_daily": "Dagelijks",
    "ms_day_mon": "Maandag",
    "ms_day_tue": "Dinsdag",
    "ms_day_wed": "Woensdag",
    "ms_day_thu": "Donderdag",
    "ms_day_fri": "Vrijdag",
    "ms_day_sat": "Zaterdag",
    "ms_day_sun": "Zondag",
    "ms_hSalon1": "Afrodite Massage in het centrum van Kos-stad",
    "ms_hSalon2": "Behandeling op locatie zonder extra kosten",
    "ms_hHotel1": "Professionele massage in je eigen hotelkamer",
    "ms_hHotel2": "Alleen mogelijk in: {places}",
    "ms_hTherma1": "Massage bij Therma Beach, naast de warme bronnen",
    "ms_hTherma2": "Optioneel: Face Mask of Body Mask"
  },
  "de": {
    "ms_salon": "Salon Kos-Stadt",
    "ms_hotel": "Im Hotel",
    "ms_therma": "Therma",
    "ms_kos": "Kos-Stadt",
    "ms_back": "Rücken- und Nackenmassage",
    "ms_full": "Entspannende Ganzkörpermassage",
    "ms_swedish": "Schwedische Massage",
    "ms_deep": "Tiefengewebsmassage",
    "ms_thai": "Thailändische Massage",
    "ms_sport": "Sportmassage",
    "ms_aroma": "Aromamassage",
    "ms_none": "Keine Massage",
    "ms_face": "Gesichtsmaske",
    "ms_body": "Körpermaske",
    "ms_min": "{n} Min.",
    "ms_hour": "1 Stunde",
    "ms_hours": "{n} Stunden",
    "ms_pp": "p. P.",
    "ms_max": "(max. {n})",
    "ms_person1": "1 Person",
    "ms_personN": "{n} Personen",
    "ms_daily": "Täglich",
    "ms_day_mon": "Montag",
    "ms_day_tue": "Dienstag",
    "ms_day_wed": "Mittwoch",
    "ms_day_thu": "Donnerstag",
    "ms_day_fri": "Freitag",
    "ms_day_sat": "Samstag",
    "ms_day_sun": "Sonntag",
    "ms_hSalon1": "Afrodite Massage im Zentrum von Kos-Stadt",
    "ms_hSalon2": "Behandlung im Salon ohne zusätzliche Kosten",
    "ms_hHotel1": "Professionelle Massage in Ihrem eigenen Hotelzimmer",
    "ms_hHotel2": "Nur möglich in: {places}",
    "ms_hTherma1": "Massage am Therma Beach, neben den warmen Quellen",
    "ms_hTherma2": "Optional: Gesichtsmaske oder Körpermaske"
  },
  "en": {
    "ms_salon": "Kos Town salon",
    "ms_hotel": "At your hotel",
    "ms_therma": "Therma",
    "ms_kos": "Kos Town",
    "ms_back": "Back and neck massage",
    "ms_full": "Full body relaxation",
    "ms_swedish": "Swedish massage",
    "ms_deep": "Deep tissue",
    "ms_thai": "Thai massage",
    "ms_sport": "Sports massage",
    "ms_aroma": "Aroma massage",
    "ms_none": "No massage",
    "ms_face": "Face Mask",
    "ms_body": "Body Mask",
    "ms_min": "{n} min",
    "ms_hour": "1 hour",
    "ms_hours": "{n} hours",
    "ms_pp": "pp",
    "ms_max": "(max. {n})",
    "ms_person1": "1 person",
    "ms_personN": "{n} people",
    "ms_daily": "Daily",
    "ms_day_mon": "Monday",
    "ms_day_tue": "Tuesday",
    "ms_day_wed": "Wednesday",
    "ms_day_thu": "Thursday",
    "ms_day_fri": "Friday",
    "ms_day_sat": "Saturday",
    "ms_day_sun": "Sunday",
    "ms_hSalon1": "Afrodite Massage in the centre of Kos Town",
    "ms_hSalon2": "Treatment at the salon at no extra cost",
    "ms_hHotel1": "Professional massage in your own hotel room",
    "ms_hHotel2": "Only available in: {places}",
    "ms_hTherma1": "Massage at Therma Beach, next to the hot springs",
    "ms_hTherma2": "Optional: Face Mask or Body Mask"
  },
  "it": {
    "ms_salon": "Salone Kos città",
    "ms_hotel": "In hotel",
    "ms_therma": "Therma",
    "ms_kos": "Kos città",
    "ms_back": "Massaggio schiena e collo",
    "ms_full": "Massaggio rilassante completo",
    "ms_swedish": "Massaggio svedese",
    "ms_deep": "Tessuti profondi",
    "ms_thai": "Massaggio thailandese",
    "ms_sport": "Massaggio sportivo",
    "ms_aroma": "Aromamassaggio",
    "ms_none": "Nessun massaggio",
    "ms_face": "Maschera viso",
    "ms_body": "Maschera corpo",
    "ms_min": "{n} min",
    "ms_hour": "1 ora",
    "ms_hours": "{n} ore",
    "ms_pp": "a persona",
    "ms_max": "(max. {n})",
    "ms_person1": "1 persona",
    "ms_personN": "{n} persone",
    "ms_daily": "Ogni giorno",
    "ms_day_mon": "Lunedì",
    "ms_day_tue": "Martedì",
    "ms_day_wed": "Mercoledì",
    "ms_day_thu": "Giovedì",
    "ms_day_fri": "Venerdì",
    "ms_day_sat": "Sabato",
    "ms_day_sun": "Domenica",
    "ms_hSalon1": "Afrodite Massage nel centro di Kos città",
    "ms_hSalon2": "Trattamento in salone senza costi aggiuntivi",
    "ms_hHotel1": "Massaggio professionale nella tua camera d'albergo",
    "ms_hHotel2": "Disponibile solo a: {places}",
    "ms_hTherma1": "Massaggio a Therma Beach, accanto alle sorgenti termali",
    "ms_hTherma2": "Facoltativo: maschera viso o maschera corpo"
  },
  "tr": {
    "ms_salon": "Kos Şehir salon",
    "ms_hotel": "Otelinizde",
    "ms_therma": "Therma",
    "ms_kos": "Kos Şehir",
    "ms_back": "Sırt ve boyun masajı",
    "ms_full": "Tüm vücut rahatlama masajı",
    "ms_swedish": "İsveç masajı",
    "ms_deep": "Derin doku masajı",
    "ms_thai": "Thai masajı",
    "ms_sport": "Spor masajı",
    "ms_aroma": "Aromaterapi masajı",
    "ms_none": "Masaj yok",
    "ms_face": "Yüz maskesi",
    "ms_body": "Vücut maskesi",
    "ms_min": "{n} dk",
    "ms_hour": "1 saat",
    "ms_hours": "{n} saat",
    "ms_pp": "kişi başı",
    "ms_max": "(en fazla {n})",
    "ms_person1": "1 kişi",
    "ms_personN": "{n} kişi",
    "ms_daily": "Her gün",
    "ms_day_mon": "Pazartesi",
    "ms_day_tue": "Salı",
    "ms_day_wed": "Çarşamba",
    "ms_day_thu": "Perşembe",
    "ms_day_fri": "Cuma",
    "ms_day_sat": "Cumartesi",
    "ms_day_sun": "Pazar",
    "ms_hSalon1": "Kos Şehir merkezinde Afrodite Massage",
    "ms_hSalon2": "Salonda ek ücret olmadan bakım",
    "ms_hHotel1": "Kendi otel odanızda profesyonel masaj",
    "ms_hHotel2": "Yalnızca şu bölgelerde: {places}",
    "ms_hTherma1": "Therma Beach'te, sıcak su kaynaklarının yanında masaj",
    "ms_hTherma2": "İsteğe bağlı: Yüz maskesi veya vücut maskesi"
  },
  "es": {
    "ms_salon": "Salón Kos ciudad",
    "ms_hotel": "En tu hotel",
    "ms_therma": "Therma",
    "ms_kos": "Kos ciudad",
    "ms_back": "Masaje de espalda y cuello",
    "ms_full": "Masaje relajante corporal",
    "ms_swedish": "Masaje sueco",
    "ms_deep": "Tejido profundo",
    "ms_thai": "Masaje tailandés",
    "ms_sport": "Masaje deportivo",
    "ms_aroma": "Masaje aromático",
    "ms_none": "Sin masaje",
    "ms_face": "Mascarilla facial",
    "ms_body": "Mascarilla corporal",
    "ms_min": "{n} min",
    "ms_hour": "1 hora",
    "ms_hours": "{n} horas",
    "ms_pp": "por persona",
    "ms_max": "(máx. {n})",
    "ms_person1": "1 persona",
    "ms_personN": "{n} personas",
    "ms_daily": "Todos los días",
    "ms_day_mon": "Lunes",
    "ms_day_tue": "Martes",
    "ms_day_wed": "Miércoles",
    "ms_day_thu": "Jueves",
    "ms_day_fri": "Viernes",
    "ms_day_sat": "Sábado",
    "ms_day_sun": "Domingo",
    "ms_hSalon1": "Afrodite Massage en el centro de Kos ciudad",
    "ms_hSalon2": "Tratamiento en el salón sin coste adicional",
    "ms_hHotel1": "Masaje profesional en tu propia habitación de hotel",
    "ms_hHotel2": "Disponible solo en: {places}",
    "ms_hTherma1": "Masaje en Therma Beach, junto a las aguas termales",
    "ms_hTherma2": "Opcional: mascarilla facial o corporal"
  }
};
  function copy(x) { return JSON.parse(JSON.stringify(x)); }
  var current = copy(DEFAULTS);
  function valid(x) {
    return x && Array.isArray(x.afrodite) && Array.isArray(x.therma) &&
      Array.isArray(x.hotelplaatsen) && Array.isArray(x.locaties) && x.locaties.length > 0;
  }
  function reload() {
    current = copy(DEFAULTS);
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (valid(saved)) current = saved;
    } catch (e) {}
    return current;
  }
  function notify() {
    try { document.dispatchEvent(new CustomEvent("hk-massage-data")); } catch (e) {}
  }
  function save(value) {
    if (!valid(value)) throw new Error("Ongeldige massagegegevens");
    localStorage.setItem(KEY, JSON.stringify(value));
    current = copy(value);
    notify();
  }
  function reset() { localStorage.removeItem(KEY); reload(); notify(); }
  function lang() {
    var l;
    try { l = document.documentElement.lang || localStorage.getItem("hk-lang") || "nl"; } catch(e) { l="nl"; }
    return TEXT[l] ? l : "nl";
  }
  function t(key, values) {
    var page = global.HK_PAGE && global.HK_PAGE[lang()];
    var value = page && page[key] != null ? page[key] : (TEXT[lang()][key] || TEXT.nl[key] || key);
    return String(value).replace(/\{(\w+)\}/g, function (m,k) { return values && values[k] != null ? values[k] : m; });
  }
  function name(item) {
    if (!item) return "";
    if (typeof item === "string") return item;
    var l=lang();
    if (item.translations && item.translations[l]) return item.translations[l];
    if (item[l] && typeof item[l] === "string") return item[l];
    if (item.nl && typeof item.nl === "string") return item.nl;
    return item.naam || "";
  }
  function duration(n) {
    n=Number(n)||0;
    if (!n) return "";
    if (n===60) return t("ms_hour");
    if (n>60 && n%60===0) return t("ms_hours",{n:n/60});
    return t("ms_min",{n:n});
  }
  function treatment(item, withDuration) {
    var n=name(item), d=duration(item.duur);
    if (n && item.duur) d=t("ms_min",{n:item.duur});
    if (!n) return d;
    return withDuration && d ? n+" "+d : n;
  }
  function euro(n) {
    n=Number(n)||0;
    return (current.valuta==="EUR" || !current.valuta ? "€" : current.valuta+" ") +
      (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", lang()==="en" ? "." : ","));
  }
  function availability(loc) {
    var ds=loc && Array.isArray(loc.days) ? loc.days : [];
    if (!ds.length) return "";
    var text=ds.length===7 ? t("ms_daily") : ds.map(function(d){return t("ms_day_"+d);}).join(" · ");
    return text+(loc.tijden ? " · "+loc.tijden : "");
  }
  reload();
  global.HK_MASSAGE_DATA=current;
  global.HK_MASSAGE_STORE={
    KEY:KEY,
    get:function(){return current;},
    save:function(value){save(value);global.HK_MASSAGE_DATA=current;},
    reset:function(){reset();global.HK_MASSAGE_DATA=current;},
    reload:function(){reload();global.HK_MASSAGE_DATA=current;},
    name:name,t:t,duration:duration,treatment:treatment,euro:euro,availability:availability,lang:lang
  };
  global.addEventListener("storage",function(e){
    if(e.key===KEY || e.key===null){global.HK_MASSAGE_STORE.reload();notify();}
  });
})(window);
