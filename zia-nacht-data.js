/* Shared default data & storage helpers for Hello Kos Zia in de nacht (live).
 * Real data from hellokos.nl:
 * - Adris Nissia Travel (Touringcar, per persoon: Kos-stad €15, Lambi €15, Psalidi €18; ma/wo/vr 18:00-21:30)
 * - Prive Transfer Kos (3 transport options = 3 swipe cards under 1 partner, Heel Kos coverage:
 *   1-4 pers. €90 retour / €45 enkel, 5-8 pers. €130 / €65, 9-13 pers. €160 / €80; zelf tijden bepalen)
 */
(function (global) {
  var STORAGE_KEY = "hk-zia-nacht-v1";
  var LEGACY_KEY = "hk-preview-zia-nacht-v4";

  var DEFAULT_LOCATIONS = [
    { id: "kos-stad", name: "Kos-stad" },
    { id: "lambi", name: "Lambi" },
    { id: "psalidi", name: "Psalidi" },
    { id: "agios-fokas", name: "Agios Fokas" },
    { id: "tigaki", name: "Tigaki" },
    { id: "marmari", name: "Marmari" },
    { id: "mastichari", name: "Mastichari" },
    { id: "kardamena", name: "Kardamena" },
    { id: "kefalos", name: "Kefalos" }
  ];

  function makeEmptySchedule() {
    return {
      mon: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
      tue: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
      wed: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
      thu: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
      fri: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
      sat: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
      sun: { active: false, departures: [{ dep: "", ret: "", extra: false }] }
    };
  }

  function makeTownSlot(on, retour, single) {
    return {
      on: !!on,
      retour: retour === undefined ? "" : retour,
      single: single === undefined ? "" : single,
      provType: "",
      provRetour: "",
      provSingle: ""
    };
  }

  function makeAllPrice(retour, single) {
    return {
      retour: retour === undefined ? "" : retour,
      single: single === undefined ? "" : single,
      provType: "",
      provRetour: "",
      provSingle: ""
    };
  }

  function makeTownMapForAll(retour, single) {
    var map = {};
    DEFAULT_LOCATIONS.forEach(function (loc) {
      map[loc.id] = makeTownSlot(true, retour, single);
    });
    return map;
  }

  var DEFAULT_DATA = {
    version: 4,
    locations: DEFAULT_LOCATIONS.map(function (l) { return { id: l.id, name: l.name }; }),
    partners: [
      { id: "partner-adris", name: "Adris Nissia Travel" },
      { id: "partner-prive-transfer", name: "Privé Transfer Kos" }
    ],
    options: [
      {
        id: "zia-adris-bus",
        partnerId: "partner-adris",
        active: true,
        transportLabel: "Touringcar (groepsvervoer)",
        pickupMode: "fixed_point",
        photo: "img/hk/exc-zia-nacht.jpg",
        pricingMode: "per_person",
        groupSize: 1,
        hasSinglePrice: false,
        paymentNote: "office",
        depositAmount: "",
        coverageMode: "per_town",
        allPrice: makeAllPrice(15, ""),
        townPrices: {
          "kos-stad": makeTownSlot(true, 15, ""),
          "lambi": makeTownSlot(true, 15, ""),
          "psalidi": makeTownSlot(true, 18, ""),
          "agios-fokas": makeTownSlot(false, "", ""),
          "tigaki": makeTownSlot(false, "", ""),
          "marmari": makeTownSlot(false, "", ""),
          "mastichari": makeTownSlot(false, "", ""),
          "kardamena": makeTownSlot(false, "", ""),
          "kefalos": makeTownSlot(false, "", "")
        },
        timeMode: "fixed",
        schedule: {
          mon: { active: true, departures: [{ dep: "18:00", ret: "21:30", extra: false }] },
          tue: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
          wed: { active: true, departures: [{ dep: "18:00", ret: "21:30", extra: false }] },
          thu: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
          fri: { active: true, departures: [{ dep: "18:00", ret: "21:30", extra: false }] },
          sat: { active: false, departures: [{ dep: "", ret: "", extra: false }] },
          sun: { active: false, departures: [{ dep: "", ret: "", extra: false }] }
        },
        flexDays: { mon: true, tue: false, wed: true, thu: false, fri: true, sat: false, sun: false },
        flexNote: ""
      },
      {
        id: "zia-prive-4",
        partnerId: "partner-prive-transfer",
        active: true,
        transportLabel: "Privé auto (1–4 pers.)",
        pickupMode: "hotel",
        photo: "img/hk/sight-zia.jpg",
        pricingMode: "per_group",
        groupSize: 4,
        hasSinglePrice: true,
        paymentNote: "driver",
        depositAmount: "",
        coverageMode: "all",
        allPrice: makeAllPrice(90, 45),
        townPrices: makeTownMapForAll(90, 45),
        timeMode: "flexible",
        schedule: makeEmptySchedule(),
        flexDays: { mon: true, tue: true, wed: true, thu: true, fri: true, sat: true, sun: true },
        flexNote: ""
      },
      {
        id: "zia-prive-8",
        partnerId: "partner-prive-transfer",
        active: true,
        transportLabel: "Privé minibus (5–8 pers.)",
        pickupMode: "hotel",
        photo: "img/gids/sight-zia-01.jpg",
        pricingMode: "per_group",
        groupSize: 8,
        hasSinglePrice: true,
        paymentNote: "driver",
        depositAmount: "",
        coverageMode: "all",
        allPrice: makeAllPrice(130, 65),
        townPrices: makeTownMapForAll(130, 65),
        timeMode: "flexible",
        schedule: makeEmptySchedule(),
        flexDays: { mon: true, tue: true, wed: true, thu: true, fri: true, sat: true, sun: true },
        flexNote: ""
      },
      {
        id: "zia-prive-13",
        partnerId: "partner-prive-transfer",
        active: true,
        transportLabel: "Privé minibus (9–13 pers.)",
        pickupMode: "hotel",
        photo: "img/gids/sight-zia-02.jpg",
        pricingMode: "per_group",
        groupSize: 13,
        hasSinglePrice: true,
        paymentNote: "driver",
        depositAmount: "",
        coverageMode: "all",
        allPrice: makeAllPrice(160, 80),
        townPrices: makeTownMapForAll(160, 80),
        timeMode: "flexible",
        schedule: makeEmptySchedule(),
        flexDays: { mon: true, tue: true, wed: true, thu: true, fri: true, sat: true, sun: true },
        flexNote: ""
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureOptionIntegrity(opt, locations) {
    if (!opt.coverageMode) opt.coverageMode = "per_town";
    if (!opt.pickupMode) opt.pickupMode = "hotel";
    if (opt.childPricingEnabled === undefined) opt.childPricingEnabled = false;
    if (!Array.isArray(opt.childTiers)) opt.childTiers = [];
    opt.childTiers.forEach(function (ct) {
      if (!ct.all) ct.all = makeAllPrice("", "");
      if (!ct.towns) ct.towns = {};
    });
    if (!opt.allPrice || typeof opt.allPrice !== "object") {
      opt.allPrice = makeAllPrice("", "");
    }
    if (!opt.townPrices || typeof opt.townPrices !== "object") opt.townPrices = {};
    (locations || []).forEach(function (loc) {
      if (!opt.townPrices[loc.id]) {
        opt.townPrices[loc.id] = makeTownSlot(false, "", "");
      }
    });
    if (!opt.schedule) opt.schedule = makeEmptySchedule();
    ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].forEach(function (d) {
      if (!opt.schedule[d]) opt.schedule[d] = { active: false, departures: [{ dep: "", ret: "", extra: false }] };
      if (!Array.isArray(opt.schedule[d].departures) || !opt.schedule[d].departures.length) {
        opt.schedule[d].departures = [{ dep: "", ret: "", extra: false }];
      }
    });
    if (!opt.flexDays) {
      opt.flexDays = { mon: true, tue: true, wed: true, thu: true, fri: true, sat: true, sun: true };
    }
    if (!opt.pricingMode) opt.pricingMode = "per_person";
    if (!opt.groupSize || opt.groupSize < 1) opt.groupSize = opt.pricingMode === "per_group" ? 4 : 1;
    if (!opt.timeMode) opt.timeMode = "fixed";
    if (!opt.paymentNote) opt.paymentNote = "driver";
    if (opt.depositAmount === undefined || opt.depositAmount === null) opt.depositAmount = "";
  }

  function getPriceForLocation(opt, locId) {
    if (!opt || !opt.active) return null;
    if (opt.coverageMode === "all") {
      return opt.allPrice || makeAllPrice("", "");
    }
    var tp = opt.townPrices && opt.townPrices[locId];
    return (tp && tp.on) ? tp : null;
  }

  function getChildPrice(opt, tier, locId) {
    if (opt.coverageMode === "all") return tier.all || makeAllPrice("", "");
    if (!tier.towns) tier.towns = {};
    if (!tier.towns[locId]) tier.towns[locId] = makeAllPrice("", "");
    return tier.towns[locId];
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && (parsed.version === 4 || parsed.version === 1) && Array.isArray(parsed.options) && Array.isArray(parsed.partners) && Array.isArray(parsed.locations)) {
          parsed.options.forEach(function (o) { ensureOptionIntegrity(o, parsed.locations); });
          return parsed;
        }
      }
    } catch (e) {}
    return clone(DEFAULT_DATA);
  }

  function save(data) {
    try {
      data.version = 4;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false;
    }
  }

  global.HK_ZIA_STORE = {
    KEY: STORAGE_KEY,
    DEFAULT_DATA: DEFAULT_DATA,
    load: load,
    save: save,
    makeEmptySchedule: makeEmptySchedule,
    makeTownSlot: makeTownSlot,
    makeAllPrice: makeAllPrice,
    ensureOptionIntegrity: ensureOptionIntegrity,
    getPriceForLocation: getPriceForLocation,
    getChildPrice: getChildPrice
  };
})(window);
