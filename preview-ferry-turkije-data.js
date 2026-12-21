/* Shared default data & storage helpers for Hello Kos Ferry Turkije preview + Beheer.
 * Pre-filled exclusively with real data from hellokos.nl (Sea Star & Apollon 2 active;
 * other listed hellokos.nl operators included as inactive drafts with empty prices).
 */
(function (global) {
  var STORAGE_KEY = "hk-preview-ferry-turkije-v1";

  var DEFAULT_DATA = {
    version: 1,
    operators: [
      {
        id: "op-makri",
        name: "Havenkantoor Kos-stad (Sea Star / Apollon 2)",
        officeHours: "Ma–Zo 08:00–20:00",
        locationName: "Haven Kos-stad (Douane & Ferry)",
        lat: 36.8966,
        lon: 27.2889,
        notes: "Betaling op het havenkantoor (contant of pin). Daarna ca. 7 min lopen naar de douane en opstaplocatie."
      },
      {
        id: "op-bodrum-sea-lines",
        name: "Bodrum Sea Lines",
        officeHours: "",
        locationName: "Haven Kos-stad (Douane & Ferry)",
        lat: 36.8966,
        lon: 27.2889,
        notes: ""
      },
      {
        id: "op-turkish-sea-lines",
        name: "Turkish Sea Lines",
        officeHours: "",
        locationName: "Haven Kos-stad (Douane & Ferry)",
        lat: 36.8966,
        lon: 27.2889,
        notes: ""
      },
      {
        id: "op-dentur",
        name: "Dentur Avrasya",
        officeHours: "",
        locationName: "Haven Kos-stad (Douane & Ferry)",
        lat: 36.8966,
        lon: 27.2889,
        notes: ""
      },
      {
        id: "op-exas",
        name: "EXAS-passagiersferry",
        officeHours: "",
        locationName: "Haven Kos-stad (Douane & Ferry)",
        lat: 36.8966,
        lon: 27.2889,
        notes: ""
      },
      {
        id: "op-sky-marine",
        name: "Sky Marine Ferries",
        officeHours: "",
        locationName: "Haven Kos-stad (Douane & Ferry)",
        lat: 36.8966,
        lon: 27.2889,
        notes: ""
      }
    ],
    boats: [
      {
        id: "ferry-sea-star",
        operatorId: "op-makri",
        active: true,
        name: "Sea Star",
        vesselType: {
          nl: "Snelle catamaran · 30 min · Centrum Bodrum",
          de: "Schnellkatamaran · 30 Min. · Zentrum Bodrum",
          en: "Fast catamaran · 30 min · Bodrum Centre",
          it: "Catamarano veloce · 30 min · Centro Bodrum",
          tr: "Hızlı katamaran · 30 dk · Bodrum Merkez",
          es: "Catamarán rápido · 30 min · Centro de Bodrum"
        },
        description: {
          nl: "Directe overtocht vanuit de haven van Kos-stad naar het centrum van Bodrum.",
          de: "Direkte Überfahrt vom Hafen Kos-Stadt ins Zentrum von Bodrum.",
          en: "Direct crossing from Kos Town harbour straight to Bodrum centre.",
          it: "Traversata diretta dal porto di Kos città al centro di Bodrum.",
          tr: "Kos limanından doğrudan Bodrum merkezine geçiş.",
          es: "Travesía directa desde el puerto de Kos ciudad al centro de Bodrum."
        },
        photo: "img/hk/ferry-sea-star.svg",
        crossingTime: "30 min",
        bodrumPort: "centrum",
        portTaxIncluded: true,
        prices: [
          { on: true, band: "adult", from: 16, to: 99, retour: 35, single: 30 },
          { on: true, band: "child", from: 6, to: 15, retour: 24, single: 19.5 },
          { on: true, band: "baby", from: 0, to: 5, retour: 10, single: 10 },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: true, departures: [{ dep: "09:30", ret: "16:00", meet: "08:35" }] },
          tue: { active: true, departures: [{ dep: "09:30", ret: "16:00", meet: "08:35" }] },
          wed: { active: true, departures: [{ dep: "09:30", ret: "16:00", meet: "08:35" }] },
          thu: { active: true, departures: [{ dep: "09:30", ret: "16:00", meet: "08:35" }] },
          fri: { active: true, departures: [{ dep: "09:30", ret: "16:00", meet: "08:35" }] },
          sat: { active: true, departures: [{ dep: "09:30", ret: "16:00", meet: "08:35" }] },
          sun: { active: true, departures: [{ dep: "09:30", ret: "16:00", meet: "08:35" }] }
        },
        extraDays: {
          active: true,
          days: ["tue", "wed", "sat"],
          dep: "10:30",
          ret: "17:30",
          meet: "09:35",
          note: {
            nl: "Extra afvaart op dinsdag, woensdag en zaterdag",
            de: "Zusätzliche Abfahrt am Dienstag, Mittwoch und Samstag",
            en: "Extra sailing on Tuesday, Wednesday and Saturday",
            it: "Corsa extra martedì, mercoledì e sabato",
            tr: "Salı, Çarşamba ve Cumartesi ek sefer",
            es: "Salida extra los martes, miércoles y sábados"
          }
        },
        bookingInfo: {
          nl: "Betaling op het havenkantoor in Kos-stad (ma–zo 08:00–20:00, contant of pin). Vanaf het kantoor is het ca. 7 minuten lopen naar de douane en opstaplocatie.",
          de: "Bezahlung im Hafenbüro in Kos-Stadt (Mo–So 08:00–20:00, bar oder Karte). Vom Büro ca. 7 Minuten Fußweg zu Zoll und Einstieg.",
          en: "Pay at the harbour office in Kos Town (Mon–Sun 08:00–20:00, cash or card). About a 7-minute walk to customs and boarding.",
          it: "Pagamento all'ufficio del porto di Kos città (lun–dom 08:00–20:00, contanti o carta). Circa 7 minuti a piedi fino alla dogana e all'imbarco.",
          tr: "Ödeme Kos liman ofisinde yapılır (Pzt–Paz 08:00–20:00, nakit veya kart). Gümrük ve biniş noktasına yaklaşık 7 dakika yürüyüş.",
          es: "Pago en la oficina del puerto de Kos ciudad (lun–dom 08:00–20:00, efectivo o tarjeta). Unos 7 minutos a pie hasta aduana y embarque."
        }
      },
      {
        id: "ferry-apollon-2",
        operatorId: "op-makri",
        active: true,
        name: "Apollon 2",
        vesselType: {
          nl: "Passagiersferry · 30 min · Centrum Bodrum",
          de: "Passagierfähre · 30 Min. · Zentrum Bodrum",
          en: "Passenger ferry · 30 min · Bodrum Centre",
          it: "Traghetto passeggeri · 30 min · Centro Bodrum",
          tr: "Yolcu feribotu · 30 dk · Bodrum Merkez",
          es: "Ferry de pasajeros · 30 min · Centro de Bodrum"
        },
        description: {
          nl: "Dagelijkse overtocht vanuit de haven van Kos-stad rechtstreeks naar het centrum van Bodrum.",
          de: "Tägliche Überfahrt vom Hafen Kos-Stadt direkt ins Zentrum von Bodrum.",
          en: "Daily crossing from Kos Town harbour straight to Bodrum centre.",
          it: "Traversata giornaliera dal porto di Kos città direttamente al centro di Bodrum.",
          tr: "Kos limanından her gün doğrudan Bodrum merkezine geçiş.",
          es: "Travesía diaria desde el puerto de Kos ciudad directamente al centro de Bodrum."
        },
        photo: "img/hk/ferry-apollon-2.svg",
        crossingTime: "30 min",
        bodrumPort: "centrum",
        portTaxIncluded: true,
        prices: [
          { on: true, band: "adult", from: 16, to: 99, retour: 35, single: 30 },
          { on: true, band: "child", from: 6, to: 15, retour: 24, single: 19.5 },
          { on: true, band: "baby", from: 0, to: 5, retour: 10, single: 10 },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: true, departures: [{ dep: "09:00", ret: "15:45", meet: "08:03" }] },
          tue: { active: true, departures: [{ dep: "09:00", ret: "15:45", meet: "08:03" }] },
          wed: { active: true, departures: [{ dep: "09:00", ret: "15:45", meet: "08:03" }] },
          thu: { active: true, departures: [{ dep: "09:00", ret: "15:45", meet: "08:03" }] },
          fri: { active: true, departures: [{ dep: "09:00", ret: "15:45", meet: "08:03" }] },
          sat: { active: true, departures: [{ dep: "09:00", ret: "15:45", meet: "08:03" }] },
          sun: { active: true, departures: [{ dep: "09:00", ret: "15:45", meet: "08:03" }] }
        },
        extraDays: {
          active: false,
          days: [],
          dep: "",
          ret: "",
          meet: "",
          note: { nl: "" }
        },
        bookingInfo: {
          nl: "Betaling op het havenkantoor in Kos-stad (ma–zo 08:00–20:00, contant of pin). Vanaf het kantoor is het ca. 7 minuten lopen naar de douane en opstaplocatie.",
          de: "Bezahlung im Hafenbüro in Kos-Stadt (Mo–So 08:00–20:00, bar oder Karte). Vom Büro ca. 7 Minuten Fußweg zu Zoll und Einstieg.",
          en: "Pay at the harbour office in Kos Town (Mon–Sun 08:00–20:00, cash or card). About a 7-minute walk to customs and boarding.",
          it: "Pagamento all'ufficio del porto di Kos città (lun–dom 08:00–20:00, contanti o carta). Circa 7 minuti a piedi fino alla dogana e all'imbarco.",
          tr: "Ödeme Kos liman ofisinde yapılır (Pzt–Paz 08:00–20:00, nakit veya kart). Gümrük ve biniş noktasına yaklaşık 7 dakika yürüyüş.",
          es: "Pago en la oficina del puerto de Kos ciudad (lun–dom 08:00–20:00, efectivo o tarjeta). Unos 7 minutos a pie hasta aduana y embarque."
        }
      },
      {
        id: "ferry-bodrum-sea-lines",
        operatorId: "op-bodrum-sea-lines",
        active: false,
        name: "Bodrum Sea Lines",
        vesselType: { nl: "Ferry Kos – Bodrum" },
        description: { nl: "" },
        photo: "img/hk/ferry-asim-kaptan.svg",
        crossingTime: "",
        bodrumPort: "",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] },
          tue: { active: false, departures: [] },
          wed: { active: false, departures: [] },
          thu: { active: false, departures: [] },
          fri: { active: false, departures: [] },
          sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "", meet: "", note: { nl: "" } },
        bookingInfo: { nl: "" }
      },
      {
        id: "ferry-turkish-sea-lines",
        operatorId: "op-turkish-sea-lines",
        active: false,
        name: "Turkish Sea Lines",
        vesselType: { nl: "Ferry Kos – Bodrum" },
        description: { nl: "" },
        photo: "img/hk/ferry-bodrum-express.svg",
        crossingTime: "",
        bodrumPort: "",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] },
          tue: { active: false, departures: [] },
          wed: { active: false, departures: [] },
          thu: { active: false, departures: [] },
          fri: { active: false, departures: [] },
          sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "", meet: "", note: { nl: "" } },
        bookingInfo: { nl: "" }
      },
      {
        id: "ferry-dentur-avrasya",
        operatorId: "op-dentur",
        active: false,
        name: "Dentur Avrasya",
        vesselType: { nl: "Ferry Kos – Bodrum" },
        description: { nl: "" },
        photo: "img/hk/ferry-yesil-marmaris.svg",
        crossingTime: "",
        bodrumPort: "",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] },
          tue: { active: false, departures: [] },
          wed: { active: false, departures: [] },
          thu: { active: false, departures: [] },
          fri: { active: false, departures: [] },
          sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "", meet: "", note: { nl: "" } },
        bookingInfo: { nl: "" }
      },
      {
        id: "ferry-exas",
        operatorId: "op-exas",
        active: false,
        name: "EXAS-passagiersferry",
        vesselType: { nl: "Ferry Kos – Bodrum" },
        description: { nl: "" },
        photo: "img/hk/exc-bodrum.jpg",
        crossingTime: "",
        bodrumPort: "",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] },
          tue: { active: false, departures: [] },
          wed: { active: false, departures: [] },
          thu: { active: false, departures: [] },
          fri: { active: false, departures: [] },
          sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "", meet: "", note: { nl: "" } },
        bookingInfo: { nl: "" }
      },
      {
        id: "ferry-sky-marine-rodon",
        operatorId: "op-sky-marine",
        active: false,
        name: "Rodon (Sky Marine Ferries)",
        vesselType: { nl: "Ferry Kos – Bodrum" },
        description: { nl: "" },
        photo: "img/hk/exc-bodrum.jpg",
        crossingTime: "",
        bodrumPort: "",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] },
          tue: { active: false, departures: [] },
          wed: { active: false, departures: [] },
          thu: { active: false, departures: [] },
          fri: { active: false, departures: [] },
          sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "", meet: "", note: { nl: "" } },
        bookingInfo: { nl: "" }
      }
    ]
  };

  var PHOTO_PRESETS = [
    { label: "Sea Star", src: "img/hk/ferry-sea-star.svg" },
    { label: "Apollon 2", src: "img/hk/ferry-apollon-2.svg" },
    { label: "Bodrum Express", src: "img/hk/ferry-bodrum-express.svg" },
    { label: "Asim Kaptan", src: "img/hk/ferry-asim-kaptan.svg" },
    { label: "Yesil Marmaris", src: "img/hk/ferry-yesil-marmaris.svg" },
    { label: "Bodrum algemeen", src: "img/hk/exc-bodrum.jpg" },
    { label: "Ferryhaven Kos", src: "img/hk/webcams-ferryhaven.jpg" }
  ];

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.operators) && Array.isArray(parsed.boats)) {
          return parsed;
        }
      }
    } catch (e) {}
    return clone(DEFAULT_DATA);
  }

  function saveData(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  function resetData() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    return clone(DEFAULT_DATA);
  }

  global.HK_FERRY_STORE = {
    KEY: STORAGE_KEY,
    DEFAULT_DATA: DEFAULT_DATA,
    PHOTO_PRESETS: PHOTO_PRESETS,
    load: loadData,
    save: saveData,
    reset: resetData,
    clone: clone
  };
})(window);
