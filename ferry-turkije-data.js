/* Shared default data & storage helpers for Hello Kos Ferry Turkije (excursie-bodrum.html) + Beheer.
 * Pre-filled from hellokos.nl: all 7 listed boats active; real prices & times for Sea Star & Apollon 2,
 * blank placeholders (no fabricated prices) for the other 5.
 */
(function (global) {
  var STORAGE_KEY = "hk-ferry-turkije-v1";
  var LEGACY_KEYS = ["hk-preview-ferry-turkije-v4"];

  var DEFAULT_DATA = {
    version: 4,
    operators: [
      { id: "op-makri", name: "Havenkantoor Kos-stad (Sea Star / Apollon 2)" },
      { id: "op-bodrum-sea-lines", name: "Bodrum Sea Lines" },
      { id: "op-turkish-sea-lines", name: "Turkish Sea Lines" },
      { id: "op-dentur", name: "Dentur Avrasya" },
      { id: "op-exas", name: "EXAS-passagiersferry" },
      { id: "op-sky-marine", name: "Sky Marine Ferries" }
    ],
    boats: [
      {
        id: "ferry-sea-star",
        operatorId: "op-makri",
        active: true,
        name: "Sea Star",
        crossingTime: "30 min",
        bodrumPort: "centrum",
        photo: "img/hk/ferry-sea-star.svg",
        portTaxIncluded: true,
        prices: [
          { on: true, band: "adult", from: 16, to: 99, retour: 35, single: 30, provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "child", from: 6, to: 15, retour: 24, single: 19.5, provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "baby", from: 0, to: 5, retour: 10, single: 10, provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" }
        ],
        schedule: {
          mon: { active: true, departures: [{ dep: "09:30", ret: "16:00", extra: false }] },
          tue: { active: true, departures: [{ dep: "09:30", ret: "16:00", extra: false }, { dep: "10:30", ret: "17:30", extra: true }] },
          wed: { active: true, departures: [{ dep: "09:30", ret: "16:00", extra: false }, { dep: "10:30", ret: "17:30", extra: true }] },
          thu: { active: true, departures: [{ dep: "09:30", ret: "16:00", extra: false }] },
          fri: { active: true, departures: [{ dep: "09:30", ret: "16:00", extra: false }] },
          sat: { active: true, departures: [{ dep: "09:30", ret: "16:00", extra: false }, { dep: "10:30", ret: "17:30", extra: true }] },
          sun: { active: true, departures: [{ dep: "09:30", ret: "16:00", extra: false }] }
        }
      },
      {
        id: "ferry-apollon-2",
        operatorId: "op-makri",
        active: true,
        name: "Apollon 2",
        crossingTime: "30 min",
        bodrumPort: "centrum",
        photo: "img/hk/ferry-apollon-2.svg",
        portTaxIncluded: true,
        prices: [
          { on: true, band: "adult", from: 16, to: 99, retour: 35, single: 30, provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "child", from: 6, to: 15, retour: 24, single: 19.5, provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "baby", from: 0, to: 5, retour: 10, single: 10, provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" }
        ],
        schedule: {
          mon: { active: true, departures: [{ dep: "09:00", ret: "15:45", extra: false }] },
          tue: { active: true, departures: [{ dep: "09:00", ret: "15:45", extra: false }] },
          wed: { active: true, departures: [{ dep: "09:00", ret: "15:45", extra: false }] },
          thu: { active: true, departures: [{ dep: "09:00", ret: "15:45", extra: false }] },
          fri: { active: true, departures: [{ dep: "09:00", ret: "15:45", extra: false }] },
          sat: { active: true, departures: [{ dep: "09:00", ret: "15:45", extra: false }] },
          sun: { active: true, departures: [{ dep: "09:00", ret: "15:45", extra: false }] }
        }
      },
      {
        id: "ferry-bodrum-sea-lines",
        operatorId: "op-bodrum-sea-lines",
        active: true,
        name: "Bodrum Sea Lines",
        crossingTime: "",
        bodrumPort: "",
        photo: "img/hk/ferry-asim-kaptan.svg",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        }
      },
      {
        id: "ferry-turkish-sea-lines",
        operatorId: "op-turkish-sea-lines",
        active: true,
        name: "Turkish Sea Lines",
        crossingTime: "",
        bodrumPort: "",
        photo: "img/hk/ferry-bodrum-express.svg",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        }
      },
      {
        id: "ferry-dentur-avrasya",
        operatorId: "op-dentur",
        active: true,
        name: "Dentur Avrasya",
        crossingTime: "",
        bodrumPort: "",
        photo: "img/hk/ferry-yesil-marmaris.svg",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        }
      },
      {
        id: "ferry-exas",
        operatorId: "op-exas",
        active: true,
        name: "EXAS-passagiersferry",
        crossingTime: "",
        bodrumPort: "",
        photo: "img/hk/exc-bodrum.jpg",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        }
      },
      {
        id: "ferry-sky-marine-rodon",
        operatorId: "op-sky-marine",
        active: true,
        name: "Rodon (Sky Marine Ferries)",
        crossingTime: "",
        bodrumPort: "",
        photo: "img/hk/exc-bodrum.jpg",
        portTaxIncluded: false,
        prices: [
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "", provType: "", provRetour: "", provSingle: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        }
      }
    ]
  };

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        for (var i = 0; i < LEGACY_KEYS.length; i++) {
          var legacy = localStorage.getItem(LEGACY_KEYS[i]);
          if (legacy) { raw = legacy; try { localStorage.setItem(STORAGE_KEY, legacy); } catch (e) {} break; }
        }
      }
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.operators) && Array.isArray(parsed.boats)) return parsed;
      }
    } catch (e) {}
    return clone(DEFAULT_DATA);
  }
  function saveData(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); return true; } catch (e) { return false; }
  }

  global.HK_FERRY_STORE = {
    KEY: STORAGE_KEY,
    DEFAULT_DATA: DEFAULT_DATA,
    load: loadData,
    save: saveData,
    clone: clone
  };
})(window);
