/* Shared default data & storage helpers for Hello Kos Ferry Turkije preview + Beheer.
 * Pre-filled from hellokos.nl: all 7 listed boats active so visitors can swipe through them;
 * real prices & times for Sea Star and Apollon 2, blank placeholders (no fabricated prices) for the other 5.
 */
(function (global) {
  var STORAGE_KEY = "hk-preview-ferry-turkije-v3";

  var DEFAULT_DATA = {
    version: 3,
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
          { on: true, band: "adult", from: 16, to: 99, retour: 35, single: 30 },
          { on: true, band: "child", from: 6, to: 15, retour: 24, single: 19.5 },
          { on: true, band: "baby", from: 0, to: 5, retour: 10, single: 10 },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: true, departures: [{ dep: "09:30", ret: "16:00" }] },
          tue: { active: true, departures: [{ dep: "09:30", ret: "16:00" }] },
          wed: { active: true, departures: [{ dep: "09:30", ret: "16:00" }] },
          thu: { active: true, departures: [{ dep: "09:30", ret: "16:00" }] },
          fri: { active: true, departures: [{ dep: "09:30", ret: "16:00" }] },
          sat: { active: true, departures: [{ dep: "09:30", ret: "16:00" }] },
          sun: { active: true, departures: [{ dep: "09:30", ret: "16:00" }] }
        },
        extraDays: {
          active: true,
          days: ["tue", "wed", "sat"],
          dep: "10:30",
          ret: "17:30"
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
          { on: true, band: "adult", from: 16, to: 99, retour: 35, single: 30 },
          { on: true, band: "child", from: 6, to: 15, retour: 24, single: 19.5 },
          { on: true, band: "baby", from: 0, to: 5, retour: 10, single: 10 },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: true, departures: [{ dep: "09:00", ret: "15:45" }] },
          tue: { active: true, departures: [{ dep: "09:00", ret: "15:45" }] },
          wed: { active: true, departures: [{ dep: "09:00", ret: "15:45" }] },
          thu: { active: true, departures: [{ dep: "09:00", ret: "15:45" }] },
          fri: { active: true, departures: [{ dep: "09:00", ret: "15:45" }] },
          sat: { active: true, departures: [{ dep: "09:00", ret: "15:45" }] },
          sun: { active: true, departures: [{ dep: "09:00", ret: "15:45" }] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "" }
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
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "" }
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
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "" }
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
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "" }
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
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "" }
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
          { on: true, band: "adult", from: 12, to: 99, retour: "", single: "" },
          { on: true, band: "child", from: 0, to: 11, retour: "", single: "" },
          { on: false, band: "baby", from: "", to: "", retour: "", single: "" },
          { on: false, band: "child", from: "", to: "", retour: "", single: "" }
        ],
        schedule: {
          mon: { active: false, departures: [] }, tue: { active: false, departures: [] },
          wed: { active: false, departures: [] }, thu: { active: false, departures: [] },
          fri: { active: false, departures: [] }, sat: { active: false, departures: [] },
          sun: { active: false, departures: [] }
        },
        extraDays: { active: false, days: [], dep: "", ret: "" }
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

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function loadData() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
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
    PHOTO_PRESETS: PHOTO_PRESETS,
    load: loadData,
    save: saveData,
    clone: clone
  };
})(window);
