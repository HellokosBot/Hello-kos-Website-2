(function () {
  var URL = "https://wqmmnnuyejzocovrvzdd.supabase.co";
  var KEY = "sb_publishable_VlQG6RaoLTTdLwSP2mYIZg_rIA3NNfn";
  var CATEGORY = (document.body && document.body.getAttribute("data-rent-category")) || "fietsen";
  var EXC_TYPE = (document.body && document.body.getAttribute("data-excursion-type")) || "";
  var items = [];
  var index = 0;
  var busy = false;
  var drag = null;
  var suppressClick = false;
  var audioCtx = null;
  var hintTimers = [];
  var hintOn = false;
  var hinted = false;
  var statusKey = "loading";
  var openId = null;
  var client = null;

  function lang() {
    var value = "nl";
    try { value = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return window.HK_DICT && window.HK_DICT[value] ? value : "nl";
  }
  function pack() { return window.HK_DICT[lang()]; }

  function moneyFixed(value) {
    var n = Number(value);
    if (!isFinite(n)) return pack().none;
    return "€ " + n.toLocaleString(lang() === "en" ? "en-GB" : lang(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money(value) {
    if (value == null || value === "") return pack().none;
    var n = Number(value);
    if (!isFinite(n)) return pack().none;
    return "€ " + n.toLocaleString(lang() === "en" ? "en-GB" : lang(), { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
  function text(value) { return value ? String(value) : pack().none; }
  function safeSrc(url) {
    if (!url || typeof url !== "string") return "";
    if (/^https:\/\//i.test(url)) return url;
    if (/^img\/[a-z0-9._/-]+$/i.test(url)) return url;
    return "";
  }
  function one(rel) {
    if (!rel) return null;
    return Array.isArray(rel) ? rel[0] : rel;
  }

  function showStatus(key) {
    statusKey = key || "";
    var el = document.getElementById("status");
    if (!statusKey) { el.hidden = true; el.textContent = ""; return; }
    el.hidden = false;
    el.textContent = pack()[statusKey] || "";
  }

  function setLabels() {
    var t = pack();
    document.title = t.title + " – Hello Kos";
    document.getElementById("deckPrev").setAttribute("aria-label", t.prev);
    document.getElementById("deckNext").setAttribute("aria-label", t.next);
    if (statusKey) showStatus(statusKey);
    var msg = document.getElementById("formMsg");
    if (msg.dataset.key) {
      msg.textContent = t[msg.dataset.key] || msg.textContent;
    }
  }

  function whoosh() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();
    var t = audioCtx.currentTime;
    var length = Math.floor(audioCtx.sampleRate * 0.22);
    var buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      var fade = 1 - i / length;
      data[i] = (Math.random() * 2 - 1) * fade * fade;
    }
    var source = audioCtx.createBufferSource();
    source.buffer = buffer;
    var filter = audioCtx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.6;
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(1600, t + 0.07);
    filter.frequency.exponentialRampToValueAtTime(280, t + 0.2);
    var gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.09, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    source.start(t);
    source.stop(t + 0.21);
  }

  function cards() { return Array.prototype.slice.call(document.querySelectorAll(".deck-card")); }

  function place() {
    var list = cards();
    var n = list.length;
    list.forEach(function (card, i) {
      var rel = (i - index + n) % n;
      card.style.transition = "none";
      card.style.zIndex = String(n - rel);
      card.style.pointerEvents = rel === 0 ? "auto" : "none";
      if (rel === 0) card.style.transform = "translate3d(0,0,0) rotate(0deg)";
      else if (rel === 1) card.style.transform = "translate3d(0,12px,0) scale(0.96) rotate(0deg)";
      else card.style.transform = "translate3d(0,18px,0) scale(0.92) rotate(0deg)";
    });
  }

  function stopHint() {
    hintTimers.forEach(function (id) { window.clearTimeout(id); });
    hintTimers = [];
    hintOn = false;
  }

  function playHint() {
    if (hinted) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    hinted = true;
    hintOn = true;
    function later(fn, ms) {
      hintTimers.push(window.setTimeout(function () {
        if (!hintOn || busy || drag) return;
        fn();
      }, ms));
    }
    function nudge(x, rot) {
      var list = cards();
      var card = list[index];
      if (!card) return;
      card.style.transition = "transform .38s ease";
      card.style.transform = "translate3d(" + x + "px,0,0) rotate(" + rot + "deg)";
    }
    later(function () { nudge(-46, -8); }, 700);
    later(function () { nudge(0, 0); }, 1180);
    later(function () { nudge(46, 8); }, 1660);
    later(function () { nudge(0, 0); hintOn = false; }, 2140);
  }

  function step(dir) {
    var list = cards();
    var n = list.length;
    if (!n || busy) return;
    stopHint();
    busy = true;
    whoosh();
    var card = list[index];
    card.style.transition = "transform .28s ease";
    card.style.transform = "translate3d(" + (dir * 120) + "%,0,0) rotate(" + (dir * 16) + "deg)";
    window.setTimeout(function () {
      index = (index + (dir < 0 ? 1 : n - 1)) % n;
      place();
      busy = false;
    }, 280);
  }

  function blank(value) { return value == null || value === ""; }
  function paysCash(item) {
    if (item.cash_payment === true || item.cash_payment === false) return item.cash_payment;
    var supplier = one(item.suppliers);
    if (supplier && (supplier.cash_payment === true || supplier.cash_payment === false)) return supplier.cash_payment;
    return false;
  }
  function svg(tag, attrs) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach(function (key) { el.setAttribute(key, attrs[key]); });
    return el;
  }
  function glyph(on) {
    var icon = svg("svg", { viewBox: "0 0 16 16", width: "14", height: "14", "aria-hidden": "true" });
    icon.appendChild(svg("path", on ? {
      d: "M3.2 8.2 L6.4 11.4 L12.8 4.4", fill: "none", stroke: "#16A34A",
      "stroke-width": "2.8", "stroke-linecap": "round", "stroke-linejoin": "round"
    } : {
      d: "M4.2 4.2 L11.8 11.8 M11.8 4.2 L4.2 11.8", fill: "none", stroke: "#DC2626",
      "stroke-width": "2.8", "stroke-linecap": "round"
    }));
    return icon;
  }
  function pip(on) {
    var wrap = document.createElement("span");
    wrap.className = "pip";
    var icon = glyph(on);
    icon.setAttribute("width", "12");
    icon.setAttribute("height", "12");
    wrap.appendChild(icon);
    return wrap;
  }
  function vanIcon() {
    var icon = svg("svg", { class: "van", viewBox: "0 0 24 16", width: "16", height: "12", "aria-hidden": "true" });
    icon.appendChild(svg("path", { fill: "#fff", d: "M1 2.2h11.2v8.2H1z" }));
    icon.appendChild(svg("path", { fill: "#fff", d: "M12.2 5.2h5l2.8 3.4V10.4h-7.8z" }));
    icon.appendChild(svg("circle", { cx: "5.2", cy: "12.4", r: "1.7", fill: "#fff" }));
    icon.appendChild(svg("circle", { cx: "16.6", cy: "12.4", r: "1.7", fill: "#fff" }));
    return icon;
  }
  function flag(kind, label, on) {
    var el = document.createElement("span");
    el.className = "flag " + kind;
    el.appendChild(pip(on));
    var word = document.createElement("span");
    word.textContent = label;
    el.appendChild(word);
    if (kind === "del") el.appendChild(vanIcon());
    return el;
  }
  function cleanTitle(value) {
    return String(value || "").replace(/\s*\(voorbeeld\)\s*/ig, " ").replace(/\s+/g, " ").trim();
  }
  function localTitle(item) {
    var map = item && item.description_i18n;
    var code = lang();
    if (map && typeof map === "object" && code !== "nl" && typeof map[code] === "string" && map[code]) return map[code];
    return item ? item.title : "";
  }
  function localBody(item) {
    var map = item && item.description_i18n;
    var code = lang();
    var body = map && map.body;
    if (body && typeof body === "object" && code !== "nl" && typeof body[code] === "string" && body[code]) return body[code];
    return item && item.description ? item.description : "";
  }
  function ageBand(fromAge) {
    var n = Number(fromAge);
    if (!isFinite(n) || n <= 4) return "baby";
    if (n <= 15) return "child";
    return "adult";
  }
  function isCar() { return CATEGORY === "autos"; }
  function audience(item) {
    var t = pack();
    if (isCar()) {
      if (item.gearbox === "automatic") return t.gearAuto;
      if (item.gearbox === "manual") return t.gearManual;
      return "";
    }
    if (item.bike_audience === "kind") return t.audKind;
    if (item.bike_audience === "volwassene") return t.audAdult;
    return "";
  }
  var PLACES = ["Kos-stad", "Lambi", "Psalidi", "Agios Fokas", "Platani", "Zipari", "Tigaki", "Marmari", "Pyli", "Zia", "Evangelistria", "Lagoudi", "Amaniou", "Asomatos", "Antimachia", "Mastichari", "Kardamena", "Kefalos", "Agios Stefanos", "Kamari", "Paradise", "Limnionas"];
  function dayCaption(n) {
    var packNow = pack();
    return n === 1 ? packNow.dayOne : packNow.dayMany.replace("{n}", String(n));
  }
  function dayPrices(item) {
    var map = {};
    var raw = item.day_prices || {};
    Object.keys(raw).forEach(function (key) {
      if (raw[key] != null && raw[key] !== "") map[String(key)] = Number(raw[key]);
    });
    function keep(key, value) { if (map[key] == null && value != null && value !== "") map[key] = Number(value); }
    keep("1", item.day_price);
    keep("2", item.price_2d);
    keep("3", item.price_3d);
    keep("7", item.price_7d);
    keep("14", item.price_14d);
    keep("21", item.price_21d);
    return map;
  }
  function firstDayPrice(item) {
    var map = dayPrices(item);
    return map["1"] == null || !isFinite(map["1"]) ? null : map["1"];
  }
  function placePrices(item) {
    var raw = item.delivery_prices || {};
    var list = [];
    PLACES.forEach(function (place) {
      if (Object.prototype.hasOwnProperty.call(raw, place)) list.push({ place: place, price: raw[place] });
    });
    Object.keys(raw).forEach(function (place) {
      if (PLACES.indexOf(place) === -1) list.push({ place: place, price: raw[place] });
    });
    return list;
  }
  function perDayMoney(value) { return money(value) + " " + pack().perDay; }
  function depositSpec(item) {
    if (item.deposit_required === false || (item.deposit_type == null && Number(item.deposit) === 0)) return { kind: "words", extra: pack().noDeposit };
    if (item.deposit_type === "percent" && item.deposit_value != null) {
      return { kind: "words", extra: pack().depositPct.replace("{n}", String(item.deposit_value)) };
    }
    if (item.deposit_type === "amount" && item.deposit_value != null) return { kind: "amount", extra: money(item.deposit_value) };
    if (blank(item.deposit)) return { kind: "cross" };
    if (Number(item.deposit) === 0) return { kind: "words", extra: pack().noDeposit };
    return { kind: "amount", extra: money(item.deposit) };
  }
  function seatSpec(item) {
    if (item.child_seat_available === false) return { kind: "cross" };
    var on = item.child_seat_available === true || item.child_seat_included === true;
    if (!on) return { kind: "cross" };
    if (item.child_seat_included === true || Number(item.child_seat_price) === 0) return { kind: "included" };
    if (!blank(item.child_seat_price)) return { kind: "amount", extra: perDayMoney(item.child_seat_price) };
    return { kind: "cross" };
  }
  function insuranceSpec(item) {
    if (item.all_risk_available === false) return { kind: "cross" };
    if (item.all_risk_included === true) return { kind: "included" };
    if (!blank(item.insurance_price)) {
      if (Number(item.insurance_price) === 0) return { kind: "included" };
      return { kind: "amount", extra: perDayMoney(item.insurance_price) };
    }
    return { kind: "cross" };
  }
  function deliveryMode(item) {
    if (item.delivery_mode) return item.delivery_mode;
    if (item.delivery_available !== true) return "";
    if (!blank(item.delivery_free_min_days) && Number(item.delivery_free_min_days) > 0) return "free_from";
    return "paid";
  }
  function deliveryAmounts(item) {
    var nums = [];
    (item._places || []).forEach(function (row) {
      var n = Number(row.price);
      if (row.price != null && row.price !== "" && isFinite(n) && n > 0) nums.push(n);
    });
    var single = Number(item.delivery_price);
    if (!nums.length && item.delivery_price != null && item.delivery_price !== "" && isFinite(single) && single > 0) nums.push(single);
    return nums;
  }
  function deliveryQuote(item) {
    var t = pack();
    var mode = deliveryMode(item);
    var nums = deliveryAmounts(item);
    var low = nums.length ? Math.min.apply(null, nums) : null;
    var varied = nums.length > 1 && Math.max.apply(null, nums) !== low;
    var plain = low == null ? "" : moneyFixed(low);
    if (mode === "always_free") return t.delFree;
    if (mode === "free_from") {
      var days = item.delivery_free_min_days || "";
      if (!plain) return t.delFromMin.replace("{n}", String(days));
      return t.delFromPrice.replace("{price}", plain).replace("{n}", String(days));
    }
    if (!plain) return "";
    return varied ? t.delFromAmount.replace("{price}", plain) : plain;
  }
  function euroRound(value) {
    var n = Math.round(Number(value));
    if (!isFinite(n)) return "";
    return "€" + String(n);
  }
  function excessFlag(item) {
    var t = pack();
    var amount = Number(item.excess_amount);
    if (item.excess_applies === true && item.excess_amount != null && item.excess_amount !== "" && isFinite(amount) && amount > 0) {
      return { on: true, text: (t.excessFlag || "").replace("{price}", euroRound(amount)) };
    }
    return { on: true, text: t.excessNone || "" };
  }
  function kmFlag(item) {
    var t = pack();
    if (item.km_unlimited === true) return { on: true, text: t.kmUnlimitedLine || "" };
    if (item.km_included != null && item.km_included !== "") {
      return { on: false, text: (t.kmLimitedLine || "").replace("{n}", String(item.km_included)) };
    }
    return null;
  }
  function addPhotoFlags(photo, item) {
    var t = pack();
    photo.appendChild(flag("all", t.allRisk, item.all_risk_included === true));
    photo.appendChild(flag("del", t.deliver, item.delivery_available === true));
    if (!isCar()) return;
    var ex = excessFlag(item);
    photo.appendChild(flag("all excess", ex.text, ex.on));
    var km = kmFlag(item);
    if (km) photo.appendChild(flag("del km", km.text, km.on));
  }
  function deliverySpec(item) {
    if (item.delivery_available !== true) return { kind: "cross" };
    var text = deliveryQuote(item);
    if (!text) return { kind: "yes" };
    return { kind: "words", extra: text };
  }
  function euroPlain(value) {
    var n = Number(value);
    if (!isFinite(n)) return "";
    if (Math.abs(n - Math.round(n)) < 0.001) return "€" + String(Math.round(n));
    var text = n.toLocaleString(lang() === "en" ? "en-GB" : lang(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return "€" + text;
  }
  function carDeliveryText(item) {
    var t = pack();
    var mode = deliveryMode(item);
    if (mode === "always_free") return t.delFree;
    if (mode === "free_from") {
      var n = Number(item.delivery_free_min_days) || 0;
      var day = n === 1 ? t.dayUnitOne : t.dayUnitMany;
      return (t.delFreeFrom || "").replace("{n}", String(n)).replace("{day}", day);
    }
    var nums = deliveryAmounts(item);
    if (!nums.length) return "";
    return euroPlain(Math.min.apply(null, nums));
  }
  function sideRow(col, label, spec, soft) {
    var t = pack();
    var lab = document.createElement("span");
    lab.className = "lbl" + (soft ? " soft" : "");
    lab.textContent = label;
    var val = document.createElement("span");
    val.className = "val";
    function valText(text) {
      var span = document.createElement("span");
      span.className = "val-text";
      span.textContent = text;
      val.appendChild(span);
    }
    if (spec.kind === "amount" || spec.kind === "words") valText(spec.extra);
    else if (spec.kind === "cross") val.appendChild(glyph(false));
    else if (spec.kind === "included") {
      val.appendChild(glyph(true));
      valText(t.included);
    } else if (spec.kind === "yes") val.appendChild(glyph(true));
    else if (spec.kind === "from") {
      val.appendChild(glyph(true));
      valText(t.delFromPublic.replace("{n}", String(spec.extra)));
    } else if (spec.kind === "mark") {
      val.appendChild(glyph(!!spec.on));
      valText(spec.extra);
    }
    col.appendChild(lab);
    col.appendChild(val);
  }
  function priceRow(col, label, value, bold) {
    if (blank(value)) return;
    var lab = document.createElement("span");
    lab.className = "lbl" + (bold ? " d1" : "");
    lab.textContent = label;
    var val = document.createElement("span");
    val.className = "val" + (bold ? " d1" : "");
    val.textContent = money(value);
    col.appendChild(lab);
    col.appendChild(val);
  }
  function fillFacts(box, item) {
    var t = pack();
    box.textContent = "";
    var prices = document.createElement("div");
    prices.className = "price-col";
    var map = dayPrices(item);
    [1, 2, 3, 4, 5, 6, 7, 14, 21].forEach(function (n) {
      if (map[String(n)] == null || !isFinite(map[String(n)])) return;
      priceRow(prices, dayCaption(n), map[String(n)], n === 1);
    });
    var priceBlock = document.createElement("section");
    priceBlock.className = "block prices";
    var priceHead = document.createElement("p");
    priceHead.className = "block-h";
    priceHead.textContent = t.pricesH;
    priceBlock.appendChild(priceHead);
    priceBlock.appendChild(prices);
    var side = document.createElement("div");
    side.className = "side-col";
    sideRow(side, t.deposit, depositSpec(item));
    sideRow(side, t.childSeat, seatSpec(item));
    if (!isCar()) sideRow(side, t.insurance, insuranceSpec(item));
    if (!isCar()) sideRow(side, t.deliver, deliverySpec(item));
    var extraBlock = document.createElement("section");
    extraBlock.className = "block extras";
    var extraHead = document.createElement("p");
    extraHead.className = "block-h";
    extraHead.textContent = t.extrasH;
    extraBlock.appendChild(extraHead);
    extraBlock.appendChild(side);
    if (isCar()) {
      var trip = document.createElement("p");
      trip.className = "car-line";
      var tripLabel = document.createElement("span");
      tripLabel.className = "soft";
      tripLabel.textContent = t.deliverBoth || "";
      trip.appendChild(tripLabel);
      if (item.delivery_available !== true) {
        trip.appendChild(document.createTextNode(" "));
        trip.appendChild(glyph(false));
      } else {
        var tripText = carDeliveryText(item);
        if (tripText) trip.appendChild(document.createTextNode(" " + tripText));
      }
      extraBlock.appendChild(trip);
      if (item.license_min_years) {
        var years = Number(item.license_min_years);
        var unit = years === 1 ? t.yearOne : t.yearMany;
        var lic = document.createElement("p");
        lic.className = "car-line";
        var licLabel = document.createElement("span");
        licLabel.className = "soft";
        licLabel.textContent = t.licenseMin || "";
        lic.appendChild(licLabel);
        lic.appendChild(document.createTextNode(" " + String(years) + " " + unit));
        extraBlock.appendChild(lic);
      }
    }
    box.appendChild(priceBlock);
    box.appendChild(extraBlock);
  }
  function fillFoot(box, item, showSupplier) {
    var t = pack();
    var supplier = one(item.suppliers);
    box.textContent = "";
    var cashOn = paysCash(item);
    var cash = document.createElement("p");
    cash.className = "cash";
    cash.appendChild(glyph(cashOn));
    cash.appendChild(document.createTextNode(" " + (cashOn ? t.cashYes : t.cashNo)));
    box.appendChild(cash);
    if (isCar() && t.waLine) {
      var wa = document.createElement("p");
      wa.className = "wa";
      wa.textContent = t.waLine;
      box.appendChild(wa);
    }
    if (!showSupplier) return;
    var by = document.createElement("p");
    by.className = "by";
    by.appendChild(document.createTextNode(t.supplier + ": " + ((supplier && supplier.name) || t.none)));
    box.appendChild(by);
  }

  function withSupplier(item) {
    var supplier = one(item.suppliers) || {};
    function pick(own, fallback) { return own == null ? fallback : own; }
    var copy = {};
    Object.keys(item).forEach(function (key) { copy[key] = item[key]; });
    copy.cash_payment = pick(item.cash_payment, supplier.cash_payment);
    copy._places = placePrices(item);
    return copy;
  }
  function byDayPrice(a, b) {
    var ap = firstDayPrice(a);
    var bp = firstDayPrice(b);
    if (ap == null && bp == null) return 0;
    if (ap == null) return 1;
    if (bp == null) return -1;
    return ap - bp;
  }

  function renderDeck() {
    var stage = document.getElementById("deckStage");
    var t = pack();
    stage.textContent = "";
    items.forEach(function (raw, i) {
      var item = withSupplier(raw);
      var card = document.createElement("article");
      card.className = "deck-card";
      card.tabIndex = 0;
      var photo = document.createElement("div");
      photo.className = "photo";
      var img = document.createElement("img");
      img.alt = "";
      img.src = safeSrc(item.photo_url);
      photo.appendChild(img);
      addPhotoFlags(photo, item);
      card.appendChild(photo);
      var info = document.createElement("div");
      info.className = "info";
      var title = document.createElement("strong");
      title.textContent = cleanTitle(localTitle(item)) || t.none;
      info.appendChild(title);
      var who = audience(item);
      if (who) {
        var aud = document.createElement("p");
        aud.className = "audience";
        aud.textContent = who;
        info.appendChild(aud);
      }
      if (isCar() && item.min_driver_age) {
        var age = document.createElement("p");
        age.className = "age-line";
        age.textContent = t.minAgeLine.replace("{n}", String(item.min_driver_age));
        info.appendChild(age);
      }
      var facts = document.createElement("div");
      facts.className = "facts";
      fillFacts(facts, item);
      info.appendChild(facts);
      var foot = document.createElement("div");
      foot.className = "foot";
      fillFoot(foot, item, true);
      info.appendChild(foot);
      card.appendChild(info);
      card.addEventListener("pointerdown", function (event) {
        if (busy || card !== cards()[index]) return;
        stopHint();
        drag = { x: event.clientX, dx: 0, id: event.pointerId };
        card.setPointerCapture(event.pointerId);
        card.style.transition = "none";
      });
      card.addEventListener("pointermove", function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        drag.dx = event.clientX - drag.x;
        var rot = Math.max(-18, Math.min(18, drag.dx / 14));
        card.style.transform = "translate3d(" + drag.dx + "px,0,0) rotate(" + rot + "deg)";
      });
      function end(event) {
        if (!drag || event.pointerId !== drag.id) return;
        var dx = drag.dx;
        drag = null;
        suppressClick = Math.abs(dx) > 12;
        if (Math.abs(dx) > 72) step(dx < 0 ? -1 : 1);
        else {
          card.style.transition = "transform .22s ease";
          card.style.transform = "translate3d(0,0,0) rotate(0deg)";
        }
      }
      card.addEventListener("pointerup", end);
      card.addEventListener("pointercancel", end);
      card.addEventListener("click", function () {
        if (suppressClick) { suppressClick = false; return; }
        openDetail(i);
      });
      stage.appendChild(card);
    });
    if (index >= items.length) index = 0;
    place();
  }

  function fillDetail(raw) {
    var item = withSupplier(raw);
    var t = pack();
    var supplier = one(raw.suppliers);
    var cond = one(raw.condition_templates);
    document.getElementById("detailPhoto").src = safeSrc(item.photo_url);
    var flagBox = document.getElementById("detailFlags");
    if (flagBox) {
      flagBox.textContent = "";
      addPhotoFlags(flagBox, item);
    }
    document.getElementById("detailTitle").textContent = cleanTitle(localTitle(item)) || t.none;
    var who = audience(item);
    if (isCar() && item.min_driver_age && t.minAgeLine) {
      var ageLine = t.minAgeLine.replace("{n}", String(item.min_driver_age));
      who = who ? who + " · " + ageLine : ageLine;
    }
    document.getElementById("detailSupplier").textContent = who;
    document.getElementById("dNo").textContent = text(item.item_no);
    document.getElementById("dSupplier").textContent = text(supplier && supplier.name);
    fillFacts(document.getElementById("dFacts"), item);
    var areas = document.getElementById("dAreas");
    areas.hidden = true;
    areas.textContent = "";
    fillFoot(document.getElementById("dFoot"), raw, false);
    document.getElementById("dCond").textContent = cond && cond.body ? ((cond.title ? cond.title + "\n\n" : "") + cond.body) : t.noConditions;
    document.getElementById("formMsg").hidden = true;
    document.getElementById("rentForm").hidden = false;
  }

  function openDetail(i) {
    var item = items[i];
    if (!item) return;
    openId = item.id;
    index = i;
    fillDetail(item);
    document.getElementById("deck").hidden = true;
    document.getElementById("rentOpen").hidden = true;
    document.getElementById("detail").hidden = false;
    document.getElementById("detail").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeDetail() {
    document.getElementById("detail").hidden = true;
    if (items.length) {
      document.getElementById("deck").hidden = false;
      document.getElementById("rentOpen").hidden = false;
      place();
    }
  }

  function showForm(key, ok) {
    var msg = document.getElementById("formMsg");
    msg.dataset.key = key;
    msg.hidden = false;
    msg.className = "form-msg " + (ok ? "ok" : "bad");
    msg.textContent = pack()[key] || "";
  }

  var EXC_DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  function ageIcon(kind) {
    var icon = svg("svg", { viewBox: "0 0 16 16", width: "16", height: "16", "aria-hidden": "true" });
    var headY = kind === "adult" ? "3.1" : kind === "child" ? "4.2" : "5.4";
    var headR = kind === "baby" ? "2.2" : "1.6";
    icon.appendChild(svg("circle", { cx: "8", cy: headY, r: headR, fill: "currentColor" }));
    var body = kind === "baby"
      ? "M3.4 12.4c.7-2.1 2.3-3.1 4.6-3.1s3.9 1 4.6 3.1"
      : kind === "child"
        ? "M8 6.4v3.1M5.3 8.2h5.4M8 9.5l-1.7 4.1M8 9.5l1.7 4.1"
        : "M8 5.1v4.4M4.4 7.4h7.2M8 9.5l-2.2 5M8 9.5l2.2 5";
    icon.appendChild(svg("path", { d: body, fill: "none", stroke: "currentColor", "stroke-width": "1.4", "stroke-linecap": "round", "stroke-linejoin": "round" }));
    return icon;
  }
  function excursionPriceWord(amount) {
    if (amount == null || amount === "" || Number(amount) === 0) return pack().freeWord || "";
    return money(amount);
  }
  function hhmm(value) {
    var match = /^(\d{1,2}):(\d{2})/.exec(String(value || ""));
    if (!match) return "";
    var hour = Number(match[1]);
    var minute = Number(match[2]);
    if (hour > 23 || minute > 59) return "";
    return (hour < 10 ? "0" : "") + hour + ":" + (minute < 10 ? "0" : "") + minute;
  }
  function minusMinutes(value, minutes) {
    var text = hhmm(value);
    if (!text) return "";
    var parts = text.split(":");
    var total = Number(parts[0]) * 60 + Number(parts[1]) - minutes;
    total = ((total % 1440) + 1440) % 1440;
    var hour = Math.floor(total / 60);
    var minute = total % 60;
    return (hour < 10 ? "0" : "") + hour + ":" + (minute < 10 ? "0" : "") + minute;
  }
  function excursionDays(exc) {
    var days = exc && exc.days && typeof exc.days === "object" ? exc.days : {};
    var rows = [];
    EXC_DAYS.forEach(function (key) {
      var day = days[key];
      if (!day) return;
      var dep = hhmm(day.dep);
      if (!dep) return;
      rows.push({
        dep: dep,
        arr: hhmm(day.arr),
        meet: hhmm(day.meet) || minusMinutes(dep, 45)
      });
    });
    return rows;
  }
  function compactValues(values, rangeOf) {
    var counts = {};
    var order = [];
    values.forEach(function (value) {
      if (!value) return;
      if (!counts[value]) {
        counts[value] = 0;
        order.push(value);
      }
      counts[value] += 1;
    });
    if (!order.length) return "";
    if (order.length === 1) return order[0];
    var best = 0;
    order.forEach(function (value) { if (counts[value] > best) best = counts[value]; });
    var leaders = order.filter(function (value) { return counts[value] === best; });
    if (leaders.length === 1) return leaders[0];
    if (order.length === 2) return order.slice().sort().join(" · ");
    return rangeOf();
  }
  function typeLabel(type) {
    var t = pack();
    if (type === "2-eilanden") return t.type2 || "";
    if (type === "special") return t.typeSpecial || "";
    if (type === "3-eilanden") return t.type3 || "";
    return "";
  }
  function renderExcursionDeck() {
    var stage = document.getElementById("deckStage");
    var t = pack();
    stage.textContent = "";
    items.forEach(function (item) {
      var card = document.createElement("article");
      card.className = "deck-card";
      var photo = document.createElement("div");
      photo.className = "photo";
      var img = document.createElement("img");
      img.alt = "";
      img.src = safeSrc(item.photo_url);
      photo.appendChild(img);
      var exc = item.excursion || {};
      var foodOn = exc.food === "restaurant" || exc.food === "bbq";
      var foodText = exc.food === "bbq" ? (t.foodBbqLine || "") : exc.food === "restaurant" ? (t.foodRestLine || "") : (t.foodOut || "");
      if (foodText) photo.appendChild(flag("all", foodText, foodOn));
      card.appendChild(photo);
      var info = document.createElement("div");
      info.className = "info";
      var kind = typeLabel(exc.type);
      var name = cleanTitle(localTitle(item));
      var title = document.createElement("strong");
      title.textContent = name || kind || t.none || "";
      info.appendChild(title);
      if (name && kind && name.toLowerCase() !== kind.toLowerCase()) {
        var kindLine = document.createElement("p");
        kindLine.className = "exc-type";
        kindLine.textContent = kind;
        info.appendChild(kindLine);
      }
      var body = localBody(item);
      if (body) {
        var desc = document.createElement("p");
        desc.className = "exc-desc";
        desc.textContent = body;
        info.appendChild(desc);
      }
      var prices = Array.isArray(exc.prices) ? exc.prices : [];
      var priced = [];
      prices.forEach(function (row) {
        if (!row || !row.on) return;
        priced.push(row);
      });
      // The first age group is always the adult, the last one the baby, the ones between are children.
      priced.sort(function (a, b) { return (Number(a.slot) || 0) - (Number(b.slot) || 0); });
      priced.forEach(function (row, rowIndex) {
        var band = rowIndex === 0 ? "adult" : rowIndex === priced.length - 1 ? "baby" : "child";
        var line = document.createElement("p");
        line.className = "exc-line";
        line.appendChild(ageIcon(band));
        var label = band === "baby" ? t.baby : band === "child" ? t.child : t.adult;
        var range = (row.from == null ? "" : String(row.from)) + "–" + (row.to == null ? "" : String(row.to));
        line.appendChild(document.createTextNode(" " + (label || "") + " " + range + " "));
        var amount = document.createElement("span");
        amount.textContent = excursionPriceWord(row.amount);
        if (band === "adult") amount.className = "exc-amount";
        line.appendChild(amount);
        if (band === "adult" && t.perPerson) line.appendChild(document.createTextNode(" " + t.perPerson));
        info.appendChild(line);
      });
      var sailRows = excursionDays(exc);
      if (sailRows.length) {
        var times = document.createElement("div");
        times.className = "exc-times";
        var head = document.createElement("p");
        head.className = "exc-times-h";
        head.textContent = t.sailTimes || "";
        times.appendChild(head);
        var schedule = document.createElement("p");
        schedule.textContent = compactValues(sailRows.map(function (row) {
          return row.arr ? row.dep + "–" + row.arr : row.dep;
        }), function () {
          var deps = sailRows.map(function (row) { return row.dep; }).sort();
          var arrs = sailRows.map(function (row) { return row.arr; }).filter(Boolean).sort();
          return deps[0] + "–" + (arrs.length ? arrs[arrs.length - 1] : deps[deps.length - 1]);
        });
        times.appendChild(schedule);
        var meet = document.createElement("p");
        var meetValue = compactValues(sailRows.map(function (row) { return row.meet; }), function () {
          var sorted = sailRows.map(function (row) { return row.meet; }).filter(Boolean).sort();
          return sorted[0] + "–" + sorted[sorted.length - 1];
        });
        meet.textContent = (t.meetLine || "").replace("{time}", meetValue);
        times.appendChild(meet);
        info.appendChild(times);
      }
      card.appendChild(info);
      card.addEventListener("pointerdown", function (event) {
        if (busy || card !== cards()[index]) return;
        stopHint();
        drag = { x: event.clientX, dx: 0, id: event.pointerId };
        card.setPointerCapture(event.pointerId);
        card.style.transition = "none";
      });
      card.addEventListener("pointermove", function (event) {
        if (!drag || event.pointerId !== drag.id) return;
        drag.dx = event.clientX - drag.x;
        var rot = Math.max(-18, Math.min(18, drag.dx / 14));
        card.style.transform = "translate3d(" + drag.dx + "px,0,0) rotate(" + rot + "deg)";
      });
      function end(event) {
        if (!drag || event.pointerId !== drag.id) return;
        var dx = drag.dx;
        drag = null;
        suppressClick = Math.abs(dx) > 12;
        if (Math.abs(dx) > 72) step(dx < 0 ? -1 : 1);
        else {
          card.style.transition = "transform .22s ease";
          card.style.transform = "translate3d(0,0,0) rotate(0deg)";
        }
      }
      card.addEventListener("pointerup", end);
      card.addEventListener("pointercancel", end);
      stage.appendChild(card);
    });
    if (index >= items.length) index = 0;
    place();
  }
  function bootExcursion() {
    function setExcLabels() {
      var t = pack();
      if (t.title) document.title = t.title + " – Hello Kos";
      var prev = document.getElementById("deckPrev");
      var next = document.getElementById("deckNext");
      if (prev) prev.setAttribute("aria-label", t.prev || "");
      if (next) next.setAttribute("aria-label", t.next || "");
      if (statusKey) showStatus(statusKey);
    }
    setExcLabels();
    document.getElementById("deckPrev").addEventListener("click", function () { step(-1); });
    document.getElementById("deckNext").addEventListener("click", function () { step(1); });
    document.addEventListener("hk-lang", function () {
      setExcLabels();
      if (items.length) renderExcursionDeck();
    });
    function failExc() {
      items = [];
      var deck = document.getElementById("deck");
      if (deck) deck.hidden = true;
      showStatus("unavailable");
    }
    if (!window.supabase || !window.supabase.createClient) { failExc(); return; }
    client = window.supabase.createClient(URL, KEY);
    showStatus("loading");
    var fields = "id,title,description,description_i18n,photo_url,excursion";
    function showExc(res) {
      if (res.error) { failExc(); return; }
      items = (res.data || []).filter(function (row) {
        return row && row.excursion;
      }).sort(function (a, b) {
        return cleanTitle(localTitle(a)).localeCompare(cleanTitle(localTitle(b)), lang());
      });
      index = 0;
      if (!items.length) {
        document.getElementById("deck").hidden = true;
        showStatus("empty");
        return;
      }
      showStatus("");
      document.getElementById("deck").hidden = false;
      renderExcursionDeck();
      setExcLabels();
      playHint();
    }
    client.from("rental_items").select(fields).eq("category", "excursies").eq("active", true).then(function (res) {
      if (res.error && /description_i18n/i.test(JSON.stringify(res.error))) {
        return client.from("rental_items").select(fields.replace(",description_i18n", "")).eq("category", "excursies").eq("active", true).then(showExc);
      }
      showExc(res);
    }).catch(failExc);
  }
  if (EXC_TYPE) {
    bootExcursion();
    return;
  }

  document.getElementById("deckPrev").addEventListener("click", function () { step(-1); });
  document.getElementById("deckNext").addEventListener("click", function () { step(1); });
  document.getElementById("rentOpen").addEventListener("click", function () { openDetail(index); });
  document.getElementById("detailBack").addEventListener("click", closeDetail);
  document.getElementById("rentForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var t = pack();
    var form = event.target;
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var from = form.from.value;
    var to = form.to.value;
    if (!name || !email || !from || !to) { showForm("required", false); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showForm("badEmail", false); return; }
    if (to < from) { showForm("badDates", false); return; }
    if (!client || !openId) { showForm("formError", false); return; }
    var btn = document.getElementById("sendBtn");
    btn.disabled = true;
    btn.textContent = t.sending;
    client.from("rental_requests").insert({
      rental_item_id: openId,
      visitor_name: name,
      visitor_email: email,
      date_from: from,
      date_to: to
    }).then(function (res) {
      btn.disabled = false;
      btn.textContent = pack().send;
      if (res.error) { showForm("formError", false); return; }
      form.reset();
      form.hidden = true;
      showForm("sent", true);
    }).catch(function () {
      btn.disabled = false;
      btn.textContent = pack().send;
      showForm("formError", false);
    });
  });

  document.addEventListener("hk-lang", function () {
    setLabels();
    if (items.length) renderDeck();
    if (!document.getElementById("detail").hidden && openId) {
      var current = items.filter(function (item) { return item.id === openId; })[0];
      if (current) fillDetail(current);
    }
  });

  function fail() {
    items = [];
    document.getElementById("deck").hidden = true;
    document.getElementById("rentOpen").hidden = true;
    showStatus("unavailable");
  }

  if (!window.supabase || !window.supabase.createClient) {
    fail();
  } else {
    client = window.supabase.createClient(URL, KEY);
    showStatus("loading");
    var itemFields = "id,item_no,title,description_i18n,photo_url,bike_audience,gearbox,min_driver_age,license_min_years,excess_applies,excess_amount,km_unlimited,km_included,day_price,price_2d,price_3d,price_7d,price_14d,price_21d,day_prices,all_risk_available,all_risk_included,insurance_price,delivery_available,delivery_price,delivery_free_min_days,delivery_prices,delivery_mode,deposit,deposit_required,deposit_type,deposit_value,child_seat_available,child_seat_price,child_seat_included,cash_payment,is_example,suppliers(name,cash_payment),condition_templates(title,body)";
    function showItems(res) {
      if (res.error) { fail(); return; }
      if (isCar()) {
        items = (res.data || []).slice().sort(byDayPrice);
        index = 0;
      } else {
        var kids = (res.data || []).filter(function (item) { return item.bike_audience === "kind"; }).sort(byDayPrice);
        var adults = (res.data || []).filter(function (item) { return item.bike_audience !== "kind"; }).sort(byDayPrice);
        items = kids.concat(adults);
        index = adults.length ? kids.length : 0;
      }
      if (!items.length) {
        document.getElementById("deck").hidden = true;
        document.getElementById("rentOpen").hidden = true;
        showStatus("empty");
        return;
      }
      showStatus("");
      document.getElementById("deck").hidden = false;
      document.getElementById("rentOpen").hidden = false;
      renderDeck();
      setLabels();
      playHint();
    }
    function loadItems(fields) {
      return client.from("rental_items").select(fields).eq("category", CATEGORY).eq("active", true);
    }
    loadItems(itemFields).then(function (res) {
      if (res.error && /description_i18n/i.test(JSON.stringify(res.error))) {
        return loadItems(itemFields.replace(",description_i18n", "")).then(showItems);
      }
      showItems(res);
    }).catch(fail);
  }
  setLabels();
})();
