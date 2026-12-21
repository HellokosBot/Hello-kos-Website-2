/* Beheer: Zia in de nacht. Owner only.
   Needs window.HK_BEHEER (from beheer.html) and window.HK_ZIA_STORE (from zia-nacht-data.js).
   Hooks used by beheer.html: HK_ZIA_BEHEER.route(hash), HK_ZIA_BEHEER.relang(). */
(function () {
  "use strict";
  var B = window.HK_BEHEER;
  if (!B || !window.HK_ZIA_STORE) return;

  var DAYS = [
    { key: "mon", label: "Maandag" }, { key: "tue", label: "Dinsdag" },
    { key: "wed", label: "Woensdag" }, { key: "thu", label: "Donderdag" },
    { key: "fri", label: "Vrijdag" }, { key: "sat", label: "Zaterdag" },
    { key: "sun", label: "Zondag" }
  ];

  var data = window.HK_ZIA_STORE.load();
  var currentPartnerId = null;
  var currentOptionId = null;
  var editingPartnerId = null;
  var mounted = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function save() { window.HK_ZIA_STORE.save(data); }
  function flash(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.hidden = !text;
    if (text) setTimeout(function () { el.hidden = true; }, 2600);
  }
  function getPartner(id) { return data.partners.find(function (p) { return p.id === id; }) || null; }
  function getOption(id) { return data.options.find(function (o) { return o.id === id; }) || null; }
  function isFreeVal(x) { return x === "" || x === null || x === undefined || isNaN(Number(x)) || Number(x) === 0; }

  function compressFileToDataUrl(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var maxW = 900, w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
        if (w > maxW) { h = Math.round(h * maxW / w); w = maxW; }
        var canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d").drawImage(img, 0, 0, w, h);
        try { cb(canvas.toDataURL("image/jpeg", 0.82)); }
        catch (e) { cb(String(reader.result || "")); }
      };
      img.onerror = function () { cb(String(reader.result || "")); };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  }

  function ensureDom() {
    if (mounted) return;
    mounted = true;
    var main = document.querySelector("main.main");
    if (!main) return;
    var wrap = document.createElement("div");
    wrap.innerHTML = [
      '<section class="panel zia-beheer" id="view-zia-folders" hidden>',
      '  <button class="btn-wide" type="button" id="zb-backHome">Terug naar Beheerpagina</button>',
      '  <h2>Zia in de nacht · Klanten</h2>',
      '  <p class="hint" style="margin:-4px 0 8px;">Klantnamen zijn alleen voor jouw overzicht in Beheer (worden niet op de bezoekerspagina getoond).</p>',
      '  <div class="folders" id="zb-folderGrid"></div>',
      '  <p class="msg ok" id="zb-folderMsg" hidden></p>',
      '  <div class="sub" style="margin-top:16px;">',
      '    <div class="head-row"><h2 style="margin:0;">Opstapplaatsen op Kos</h2><button class="btn-mini" type="button" id="zb-addLocBtn">+ Plaats toevoegen</button></div>',
      '    <p class="hint" style="margin:0;">Bezoekers kiezen hun opstapplaats en zien direct de bijbehorende opties en prijzen.</p>',
      '    <div class="town-list" id="zb-townList"></div>',
      '  </div>',
      '</section>',

      '<section class="panel zia-beheer" id="view-zia-options" hidden>',
      '  <button class="linkish" type="button" id="zb-backFolders">← Terug naar klanten</button>',
      '  <div class="head-row"><h2 id="zb-optionsHeading">Klant</h2><button class="btn-mini" type="button" id="zb-editPartnerBtn">Klant wijzigen</button></div>',
      '  <p class="hint" style="margin:4px 0 0;">Elke vervoersoptie hieronder wordt een eigen swipe-kaart op de bezoekerspagina.</p>',
      '  <div class="folders" id="zb-optionGrid" style="margin-top:10px;"></div>',
      '</section>',

      '<section class="panel zia-beheer" id="view-zia-option" hidden>',
      '  <button class="linkish" type="button" id="zb-backOptions">← Terug naar vervoersopties</button>',
      '  <p class="msg ok" id="zb-optionMsg" hidden></p>',
      '  <form class="form" id="zb-optionForm" novalidate style="margin-top:8px;">',
      '    <button class="btn-wide save" type="submit">Opslaan</button>',
      '    <a class="btn-wide" href="excursie-zia-nacht.html">Bekijk bezoekerspagina</a>',
      '    <div class="card-block plain">',
      '      <div class="photo-pick">',
      '        <img class="preview" id="zb-preview" src="" alt="" hidden>',
      '        <button type="button" class="btn" id="zb-pickPhoto">Foto kiezen</button>',
      '        <input class="file-input" id="zb-file" type="file" accept="image/*,.heic,.heif">',
      '        <p class="local-msg ok" id="zb-photoMsg" hidden></p>',
      '      </div>',
      '      <label class="check-lg"><input type="checkbox" id="zb-active"> Zichtbaar op de website</label>',
      '      <label>Klant / aanbieder (intern)<select id="zb-partner"></select></label>',
      '      <label>Vervoersoptie (titel op swipe-kaart)<span class="hint">Bijv. Touringcar, Privé auto (1–4 pers.) of Privé minibus (5–8 pers.).</span><input id="zb-label" required></label>',
      '      <div>',
      '        <span style="font-size:.86rem;font-weight:700;display:block;margin-bottom:6px;">Ophalen</span>',
      '        <div class="choice-row">',
      '          <button type="button" class="choice-btn" id="zb-pickHotel">Ophalen bij hotel</button>',
      '          <button type="button" class="choice-btn" id="zb-pickFixed">Vaste opstapplaats in de buurt</button>',
      '          <button type="button" class="choice-btn span-2" id="zb-pickBoth">Hotel of vaste opstapplaats</button>',
      '        </div>',
      '      </div>',
      '      <div>',
      '        <span style="font-size:.86rem;font-weight:700;display:block;margin-bottom:6px;">Betaling</span>',
      '        <div class="choice-row">',
      '          <button type="button" class="choice-btn" id="zb-payOffice">Op kantoor</button>',
      '          <button type="button" class="choice-btn" id="zb-payDriver">Aan chauffeur</button>',
      '          <button type="button" class="choice-btn span-2" id="zb-payDeposit">Reserveringskosten (verplicht)</button>',
      '        </div>',
      '        <div id="zb-depositWrap" hidden style="margin-top:8px;">',
      '          <label>Bedrag reserveringskosten / aanbetaling (€)<span class="hint">Optioneel bedrag (bijv. 5).</span><span class="euro-wrap"><span class="sym">€</span><input type="number" step="0.5" min="0" id="zb-depositAmt" placeholder="5"></span></label>',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="card-block blue">',
      '      <h3>Tariefsoort</h3>',
      '      <div class="choice-row">',
      '        <button type="button" class="choice-btn" id="zb-modePerson">Per persoon</button>',
      '        <button type="button" class="choice-btn" id="zb-modeGroup">Per groep</button>',
      '      </div>',
      '      <div id="zb-groupWrap" hidden>',
      '        <label>Aantal personen per groep<input type="number" min="2" max="99" step="1" id="zb-groupSize" placeholder="4"></label>',
      '        <div class="quick-row">',
      '          <button type="button" class="quick-pill" data-zb-gsize="4">Per 4 pers.</button>',
      '          <button type="button" class="quick-pill" data-zb-gsize="8">Per 8 pers.</button>',
      '          <button type="button" class="quick-pill" data-zb-gsize="13">Per 13 pers.</button>',
      '        </div>',
      '      </div>',
      '      <label class="check" style="margin-top:4px;"><input type="checkbox" id="zb-hasSingle"> Ook enkele rit aanbieden</label>',
      '    </div>',
      '    <div class="sub">',
      '      <h2 style="margin-top:0;">Opstapplaatsen, prijzen &amp; provisie</h2>',
      '      <div class="choice-row">',
      '        <button type="button" class="choice-btn" id="zb-covAll">Heel Kos (overal)</button>',
      '        <button type="button" class="choice-btn" id="zb-covPerTown">Per opstapplaats</button>',
      '      </div>',
      '      <div id="zb-allPriceBlock" style="display:grid;gap:8px;margin-top:4px;"></div>',
      '      <div id="zb-perTownBlock" hidden style="display:grid;gap:8px;margin-top:4px;">',
      '        <div class="quick-row">',
      '          <button type="button" class="quick-pill" id="zb-allOn">Alles aan</button>',
      '          <button type="button" class="quick-pill" id="zb-allOff">Alles uit</button>',
      '          <button type="button" class="quick-pill" id="zb-copyTown">Kopieer prijs naar aangevinkte</button>',
      '        </div>',
      '        <p class="local-msg ok" id="zb-copyMsg" hidden></p>',
      '        <div id="zb-townSlots" style="display:grid;gap:10px;"></div>',
      '      </div>',
      '    </div>',
      '    <div class="sub" id="zb-childSection">',
      '      <h2 style="margin-top:0;">Kinderprijzen</h2>',
      '      <label class="check"><input type="checkbox" id="zb-childOn"> Kinderprijzen toevoegen (optioneel)</label>',
      '      <span class="hint" style="margin-top:-4px;">Leeg of 0 = Gratis. Vul je een bedrag in, dan kun je er provisie bij zetten.</span>',
      '      <div id="zb-childEditor" hidden style="display:grid;gap:10px;">',
      '        <div id="zb-childTiers" style="display:grid;gap:10px;"></div>',
      '        <button type="button" class="btn quiet" id="zb-addChild" style="margin-top:0;">+ Kinderleeftijd toevoegen</button>',
      '      </div>',
      '    </div>',
      '    <div class="sub">',
      '      <h2 style="margin-top:0;">Tijden &amp; dagen</h2>',
      '      <div class="choice-row">',
      '        <button type="button" class="choice-btn" id="zb-timeFixed">Vaste tijden</button>',
      '        <button type="button" class="choice-btn" id="zb-timeFlex">Zelf tijden bepalen</button>',
      '      </div>',
      '      <div id="zb-fixedBlock">',
      '        <div class="head-row" style="margin-top:8px;"><span style="font-weight:800;color:var(--gold);font-size:.92rem;">Dagen &amp; vertrektijden</span><button type="button" class="btn-round" id="zb-repeatH" title="Kopieer eerste ingevulde dag naar alle dagen">H</button></div>',
      '        <p class="hint" style="margin:4px 0 8px;">H = herhaal: zet de tijden van de eerste ingevulde dag bij alle dagen.</p>',
      '        <p class="local-msg ok" id="zb-sailMsg" hidden></p>',
      '        <div id="zb-sailDays" style="display:grid;gap:8px;"></div>',
      '      </div>',
      '      <div id="zb-flexBlock" hidden style="display:grid;gap:8px;margin-top:6px;">',
      '        <p class="hint" style="margin:0;">Bezoekers zien "Zelf tijden bepalen" op de swipe-kaart.</p>',
      '        <div class="flex-days-grid" id="zb-flexDays"></div>',
      '        <label>Korte toelichting (optioneel)<input id="zb-flexNote" placeholder="Bijv. Ophaal- en terugtijd naar keuze"></label>',
      '      </div>',
      '    </div>',
      '    <button class="btn-wide save" type="submit">Opslaan</button>',
      '    <button class="btn-wide danger" type="button" id="zb-deleteOpt">Vervoersoptie verwijderen</button>',
      '  </form>',
      '</section>',

      '<div class="zb-modal-bg" id="zb-partnerModal" hidden>',
      '  <div class="zb-modal-box form">',
      '    <h2 style="margin:0;" id="zb-partnerModalTitle">Nieuwe klant</h2>',
      '    <label>Naam klant / aanbieder<input id="zb-partnerName" placeholder="Bijv. Adris Nissia Travel"></label>',
      '    <div class="choice-row"><button type="button" class="btn quiet" id="zb-partnerCancel" style="margin-top:0;">Annuleren</button><button type="button" class="btn-wide save" id="zb-partnerSave" style="min-height:44px;">Opslaan</button></div>',
      '  </div>',
      '</div>',

      '<div class="zb-modal-bg" id="zb-locModal" hidden>',
      '  <div class="zb-modal-box form">',
      '    <h2 style="margin:0;">Opstapplaats toevoegen</h2>',
      '    <label>Plaatsnaam<input id="zb-locName" placeholder="Bijv. Pyli of Zipari"></label>',
      '    <div class="choice-row"><button type="button" class="btn quiet" id="zb-locCancel" style="margin-top:0;">Annuleren</button><button type="button" class="btn-wide save" id="zb-locSave" style="min-height:44px;">Toevoegen</button></div>',
      '  </div>',
      '</div>'
    ].join("");
    while (wrap.firstChild) main.appendChild(wrap.firstChild);

    document.getElementById("zb-backHome").addEventListener("click", function () { B.go(""); });
    document.getElementById("zb-backFolders").addEventListener("click", function () { B.go("zia-nacht"); });
    document.getElementById("zb-backOptions").addEventListener("click", function () {
      if (currentPartnerId) B.go("zia-nacht/customer/" + currentPartnerId);
      else B.go("zia-nacht");
    });
    document.getElementById("zb-optionForm").addEventListener("submit", function (e) {
      e.preventDefault();
      save();
      flash("zb-optionMsg", "Opgeslagen.");
    });
    document.getElementById("zb-editPartnerBtn").addEventListener("click", function () {
      var p = getPartner(currentPartnerId);
      if (!p) return;
      editingPartnerId = p.id;
      document.getElementById("zb-partnerModalTitle").textContent = "Klant wijzigen";
      document.getElementById("zb-partnerName").value = p.name;
      document.getElementById("zb-partnerModal").hidden = false;
    });
    document.getElementById("zb-partnerCancel").addEventListener("click", function () { document.getElementById("zb-partnerModal").hidden = true; });
    document.getElementById("zb-partnerSave").addEventListener("click", function () {
      var name = document.getElementById("zb-partnerName").value.trim();
      if (!name) return;
      if (editingPartnerId) { var p = getPartner(editingPartnerId); if (p) p.name = name; }
      else { data.partners.push({ id: "partner-" + Date.now(), name: name }); }
      save();
      document.getElementById("zb-partnerModal").hidden = true;
      renderFolders();
      if (currentPartnerId) renderOptions();
    });
    document.getElementById("zb-addLocBtn").addEventListener("click", function () {
      document.getElementById("zb-locName").value = "";
      document.getElementById("zb-locModal").hidden = false;
    });
    document.getElementById("zb-locCancel").addEventListener("click", function () { document.getElementById("zb-locModal").hidden = true; });
    document.getElementById("zb-locSave").addEventListener("click", function () {
      var name = document.getElementById("zb-locName").value.trim();
      if (!name) return;
      var id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || ("loc-" + Date.now());
      if (data.locations.some(function (l) { return l.id === id; })) id = id + "-" + Date.now();
      data.locations.push({ id: id, name: name });
      data.options.forEach(function (o) { window.HK_ZIA_STORE.ensureOptionIntegrity(o, data.locations); });
      save();
      document.getElementById("zb-locModal").hidden = true;
      renderTownList();
    });
  }

  function renderTownList() {
    var list = document.getElementById("zb-townList");
    if (!list) return;
    list.innerHTML = "";
    data.locations.forEach(function (loc) {
      var pill = document.createElement("span");
      pill.className = "town-pill";
      pill.innerHTML = '<span>' + esc(loc.name) + '</span>';
      if (data.locations.length > 1) {
        var del = document.createElement("button");
        del.type = "button";
        del.className = "town-del";
        del.title = "Verwijder " + loc.name;
        del.textContent = "×";
        del.addEventListener("click", function () {
          data.locations = data.locations.filter(function (l) { return l.id !== loc.id; });
          data.options.forEach(function (o) { if (o.townPrices) delete o.townPrices[loc.id]; });
          save();
          renderTownList();
        });
        pill.appendChild(del);
      }
      list.appendChild(pill);
    });
  }

  function renderFolders() {
    var grid = document.getElementById("zb-folderGrid");
    if (!grid) return;
    grid.innerHTML = "";
    data.partners.forEach(function (p) {
      var count = data.options.filter(function (o) { return o.partnerId === p.id; }).length;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "folder";
      btn.innerHTML = '<span>' + esc(p.name) + '</span><span class="count">' + count + (count === 1 ? ' vervoersoptie' : ' vervoersopties') + '</span>';
      btn.addEventListener("click", function () { B.go("zia-nacht/customer/" + encodeURIComponent(p.id)); });
      grid.appendChild(btn);
    });
    var add = document.createElement("button");
    add.type = "button";
    add.className = "folder add";
    add.textContent = "+ Nieuwe klant";
    add.addEventListener("click", function () {
      editingPartnerId = null;
      document.getElementById("zb-partnerModalTitle").textContent = "Nieuwe klant";
      document.getElementById("zb-partnerName").value = "";
      document.getElementById("zb-partnerModal").hidden = false;
    });
    grid.appendChild(add);
    renderTownList();
  }

  function renderOptions() {
    var p = getPartner(currentPartnerId);
    if (!p) { B.go("zia-nacht"); return; }
    document.getElementById("zb-optionsHeading").textContent = p.name;
    var grid = document.getElementById("zb-optionGrid");
    grid.innerHTML = "";
    data.options.filter(function (o) { return o.partnerId === currentPartnerId; }).forEach(function (o) {
      var unitTxt = o.pricingMode === "per_group" ? ("Per " + (o.groupSize || 4) + " pers.") : "Per persoon";
      var covTxt = o.coverageMode === "all" ? "Heel Kos" : "Per plek";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bike";
      btn.innerHTML = '<span>' + esc(o.transportLabel || "Vervoersoptie") + '</span>'
        + '<span class="meta">' + esc(unitTxt) + ' · ' + esc(covTxt) + ' · '
        + '<span class="' + (o.active ? 'on' : 'off') + '">' + (o.active ? 'Actief' : 'Uit') + '</span></span>';
      btn.addEventListener("click", function () { B.go("zia-nacht/option/" + encodeURIComponent(o.id)); });
      grid.appendChild(btn);
    });
    var add = document.createElement("button");
    add.type = "button";
    add.className = "bike add";
    add.textContent = "+ Extra vervoersoptie voor deze klant";
    add.addEventListener("click", function () {
      var id = "zia-opt-" + Date.now();
      var townPrices = {};
      data.locations.forEach(function (loc, idx) {
        townPrices[loc.id] = window.HK_ZIA_STORE.makeTownSlot(idx === 0, "", "");
      });
      data.options.push({
        id: id, partnerId: currentPartnerId, active: true,
        transportLabel: "Nieuwe vervoersoptie", photo: "",
        pricingMode: "per_person", groupSize: 4, hasSinglePrice: false,
        pickupMode: "hotel", paymentNote: "driver", depositAmount: "",
        coverageMode: "all", allPrice: window.HK_ZIA_STORE.makeAllPrice("", ""),
        townPrices: townPrices, childPricingEnabled: false, childTiers: [],
        timeMode: "fixed", schedule: window.HK_ZIA_STORE.makeEmptySchedule(),
        flexDays: { mon: true, tue: true, wed: true, thu: true, fri: true, sat: true, sun: true },
        flexNote: ""
      });
      save();
      B.go("zia-nacht/option/" + encodeURIComponent(id));
    });
    grid.appendChild(add);
  }

  function buildPriceAndProvControls(container, slot, titleLabel, hasSingle) {
    var isPct = slot.provType === "percent", sym = isPct ? "%" : "€";
    container.innerHTML =
      '<div class="age-row-2">'
      + '<label>Retour (€)<input type="number" step="0.5" min="0" class="t-ret" value="' + esc(slot.retour) + '" placeholder="15"></label>'
      + (hasSingle ? '<label>Enkele rit (€)<input type="number" step="0.5" min="0" class="t-sng" value="' + esc(slot.single) + '" placeholder="45"></label>' : '<div></div>')
      + '</div>'
      + '<div class="exc-prov-block">'
      + '<span class="exc-prov-title">Provisie Hello Kos (' + esc(titleLabel) + ')</span>'
      + '<select class="t-prov-type"><option value=""' + (!slot.provType ? ' selected' : '') + '>Geen provisie</option><option value="percent"' + (slot.provType === "percent" ? ' selected' : '') + '>Percentage (%)</option><option value="fixed"' + (slot.provType === "fixed" ? ' selected' : '') + '>Vast bedrag (€)</option></select>'
      + '<div class="age-row-2 t-prov-vals"' + (slot.provType ? '' : ' hidden') + '>'
      + '<label>Provisie retour<span class="euro-wrap' + (isPct ? ' end' : '') + '"><span class="sym">' + sym + '</span><input type="number" step="0.5" min="0" class="t-prov-ret" value="' + esc(slot.provRetour) + '" placeholder="0"></span></label>'
      + (hasSingle ? '<label>Provisie enkele rit<span class="euro-wrap' + (isPct ? ' end' : '') + '"><span class="sym">' + sym + '</span><input type="number" step="0.5" min="0" class="t-prov-sng" value="' + esc(slot.provSingle) + '" placeholder="0"></span></label>' : '<div></div>')
      + '</div></div>';
    var provVals = container.querySelector(".t-prov-vals");
    container.querySelector(".t-ret").addEventListener("input", function (e) { slot.retour = e.target.value === "" ? "" : Number(e.target.value); save(); });
    var s = container.querySelector(".t-sng");
    if (s) s.addEventListener("input", function (e) { slot.single = e.target.value === "" ? "" : Number(e.target.value); save(); });
    container.querySelector(".t-prov-type").addEventListener("change", function (e) {
      slot.provType = e.target.value; provVals.hidden = !slot.provType;
      var pct = slot.provType === "percent";
      container.querySelectorAll(".euro-wrap").forEach(function (w) { w.classList.toggle("end", pct); w.querySelector(".sym").textContent = pct ? "%" : "€"; });
      save();
    });
    container.querySelector(".t-prov-ret").addEventListener("input", function (e) { slot.provRetour = e.target.value === "" ? "" : Number(e.target.value); save(); });
    var ps = container.querySelector(".t-prov-sng");
    if (ps) ps.addEventListener("input", function (e) { slot.provSingle = e.target.value === "" ? "" : Number(e.target.value); save(); });
  }

  function buildChildPriceControls(container, slot, title, hasSingle) {
    var isPct = slot.provType === "percent", sym = isPct ? "%" : "€";
    container.className = "child-price";
    container.innerHTML =
      '<span class="hint" style="margin:0;font-weight:700;">' + esc(title) + '</span>'
      + '<div class="age-row-2">'
      + '<label>Retour (€)<input type="number" step="0.5" min="0" class="c-ret" value="' + esc(slot.retour) + '" placeholder="0 = Gratis"></label>'
      + (hasSingle ? '<label>Enkele rit (€)<input type="number" step="0.5" min="0" class="c-sng" value="' + esc(slot.single) + '" placeholder="0 = Gratis"></label>' : '<div></div>')
      + '</div>'
      + '<span class="free-pill">Gratis</span>'
      + '<div class="exc-prov-block">'
      + '<span class="exc-prov-title">Provisie kinderprijs</span>'
      + '<select class="c-prov-type"><option value=""' + (!slot.provType ? ' selected' : '') + '>Geen provisie</option><option value="percent"' + (slot.provType === "percent" ? ' selected' : '') + '>Percentage (%)</option><option value="fixed"' + (slot.provType === "fixed" ? ' selected' : '') + '>Vast bedrag (€)</option></select>'
      + '<div class="age-row-2 c-prov-vals"' + (slot.provType ? '' : ' hidden') + '>'
      + '<label>Provisie retour<span class="euro-wrap' + (isPct ? ' end' : '') + '"><span class="sym">' + sym + '</span><input type="number" step="0.5" min="0" class="c-prov-ret" value="' + esc(slot.provRetour) + '"></span></label>'
      + (hasSingle ? '<label>Provisie enkele rit<span class="euro-wrap' + (isPct ? ' end' : '') + '"><span class="sym">' + sym + '</span><input type="number" step="0.5" min="0" class="c-prov-sng" value="' + esc(slot.provSingle) + '"></span></label>' : '<div></div>')
      + '</div></div>';
    var pill = container.querySelector(".free-pill"), prov = container.querySelector(".exc-prov-block"), vals = container.querySelector(".c-prov-vals");
    function sync() {
      var free = isFreeVal(slot.retour) && (!hasSingle || isFreeVal(slot.single));
      pill.hidden = !free;
      prov.hidden = free;
    }
    sync();
    container.querySelector(".c-ret").addEventListener("input", function (e) { slot.retour = e.target.value === "" ? "" : Number(e.target.value); sync(); save(); });
    var s = container.querySelector(".c-sng");
    if (s) s.addEventListener("input", function (e) { slot.single = e.target.value === "" ? "" : Number(e.target.value); sync(); save(); });
    container.querySelector(".c-prov-type").addEventListener("change", function (e) {
      slot.provType = e.target.value; vals.hidden = !slot.provType;
      var pct = slot.provType === "percent";
      container.querySelectorAll(".euro-wrap").forEach(function (w) { w.classList.toggle("end", pct); w.querySelector(".sym").textContent = pct ? "%" : "€"; });
      save();
    });
    container.querySelector(".c-prov-ret").addEventListener("input", function (e) { slot.provRetour = e.target.value === "" ? "" : Number(e.target.value); save(); });
    var ps = container.querySelector(".c-prov-sng");
    if (ps) ps.addEventListener("input", function (e) { slot.provSingle = e.target.value === "" ? "" : Number(e.target.value); save(); });
  }

  function renderOption(opt) {
    window.HK_ZIA_STORE.ensureOptionIntegrity(opt, data.locations);
    var previewImg = document.getElementById("zb-preview");
    var fileInput = document.getElementById("zb-file");
    var pickBtn = document.getElementById("zb-pickPhoto");
    function syncPhoto() {
      if (opt.photo) { previewImg.src = opt.photo; previewImg.hidden = false; pickBtn.textContent = "Andere foto kiezen"; }
      else { previewImg.removeAttribute("src"); previewImg.hidden = true; pickBtn.textContent = "Foto kiezen"; }
    }
    syncPhoto();
    pickBtn.onclick = function () { fileInput.click(); };
    fileInput.onchange = function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      compressFileToDataUrl(file, function (url) { opt.photo = url; save(); syncPhoto(); flash("zb-photoMsg", "Foto toegevoegd."); });
      fileInput.value = "";
    };

    document.getElementById("zb-active").checked = !!opt.active;
    document.getElementById("zb-active").onchange = function (e) { opt.active = e.target.checked; save(); };

    var pSel = document.getElementById("zb-partner");
    pSel.innerHTML = data.partners.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.name) + '</option>'; }).join("");
    pSel.value = opt.partnerId;
    pSel.onchange = function (e) { opt.partnerId = e.target.value; currentPartnerId = opt.partnerId; save(); };

    document.getElementById("zb-label").value = opt.transportLabel || "";
    document.getElementById("zb-label").oninput = function (e) { opt.transportLabel = e.target.value; save(); };

    function syncPick() {
      document.getElementById("zb-pickHotel").className = "choice-btn" + (opt.pickupMode === "hotel" ? " is-gold" : "");
      document.getElementById("zb-pickFixed").className = "choice-btn" + (opt.pickupMode === "fixed_point" ? " is-gold" : "");
      document.getElementById("zb-pickBoth").className = "choice-btn span-2" + (opt.pickupMode === "both" ? " is-gold" : "");
    }
    syncPick();
    document.getElementById("zb-pickHotel").onclick = function () { opt.pickupMode = "hotel"; syncPick(); save(); };
    document.getElementById("zb-pickFixed").onclick = function () { opt.pickupMode = "fixed_point"; syncPick(); save(); };
    document.getElementById("zb-pickBoth").onclick = function () { opt.pickupMode = "both"; syncPick(); save(); };

    var depWrap = document.getElementById("zb-depositWrap"), depIn = document.getElementById("zb-depositAmt");
    function syncPay() {
      document.getElementById("zb-payOffice").className = "choice-btn" + (opt.paymentNote === "office" ? " is-gold" : "");
      document.getElementById("zb-payDriver").className = "choice-btn" + (opt.paymentNote === "driver" ? " is-gold" : "");
      document.getElementById("zb-payDeposit").className = "choice-btn span-2" + (opt.paymentNote === "deposit" ? " is-gold" : "");
      depWrap.hidden = opt.paymentNote !== "deposit";
      depIn.value = opt.depositAmount === undefined || opt.depositAmount === null ? "" : opt.depositAmount;
    }
    syncPay();
    document.getElementById("zb-payOffice").onclick = function () { opt.paymentNote = "office"; syncPay(); save(); };
    document.getElementById("zb-payDriver").onclick = function () { opt.paymentNote = "driver"; syncPay(); save(); };
    document.getElementById("zb-payDeposit").onclick = function () { opt.paymentNote = "deposit"; syncPay(); save(); };
    depIn.oninput = function (e) { opt.depositAmount = e.target.value === "" ? "" : Number(e.target.value); save(); };

    var grpWrap = document.getElementById("zb-groupWrap"), grpIn = document.getElementById("zb-groupSize");
    function syncMode() {
      var isGroup = opt.pricingMode === "per_group";
      document.getElementById("zb-modePerson").className = "choice-btn" + (!isGroup ? " is-gold" : "");
      document.getElementById("zb-modeGroup").className = "choice-btn" + (isGroup ? " is-gold" : "");
      grpWrap.hidden = !isGroup;
      grpIn.value = opt.groupSize || 4;
      document.querySelectorAll("[data-zb-gsize]").forEach(function (pill) {
        pill.classList.toggle("active", Number(pill.dataset.zbGsize) === Number(opt.groupSize));
      });
      renderChildSection();
    }

    function renderPricingBlocks() {
      var isAll = opt.coverageMode === "all";
      document.getElementById("zb-covAll").className = "choice-btn" + (isAll ? " is-green" : "");
      document.getElementById("zb-covPerTown").className = "choice-btn" + (!isAll ? " is-gold" : "");
      document.getElementById("zb-allPriceBlock").hidden = !isAll;
      document.getElementById("zb-allPriceBlock").style.display = isAll ? "grid" : "none";
      document.getElementById("zb-perTownBlock").hidden = isAll;
      document.getElementById("zb-perTownBlock").style.display = isAll ? "none" : "grid";

      var allWrap = document.getElementById("zb-allPriceBlock");
      allWrap.innerHTML = '<span class="hint" style="margin:0;">Eén tarief dat automatisch geldt voor alle opstapplaatsen op Kos.</span>';
      var allInner = document.createElement("div");
      allInner.style.display = "grid"; allInner.style.gap = "8px";
      buildPriceAndProvControls(allInner, opt.allPrice, "Heel Kos", opt.hasSinglePrice);
      allWrap.appendChild(allInner);

      var wrap = document.getElementById("zb-townSlots");
      wrap.innerHTML = "";
      data.locations.forEach(function (loc) {
        if (!opt.townPrices[loc.id]) opt.townPrices[loc.id] = window.HK_ZIA_STORE.makeTownSlot(false, "", "");
        var slot = opt.townPrices[loc.id];
        var div = document.createElement("div");
        div.className = "sub town-slot" + (slot.on ? "" : " is-off");
        var head = document.createElement("label");
        head.className = "check";
        head.innerHTML = '<input type="checkbox" class="t-on"' + (slot.on ? ' checked' : '') + '> Beschikbaar vanaf ' + esc(loc.name);
        div.appendChild(head);
        var body = document.createElement("div");
        body.style.display = slot.on ? "grid" : "none"; body.style.gap = "8px";
        buildPriceAndProvControls(body, slot, loc.name, opt.hasSinglePrice);
        div.appendChild(body);
        head.querySelector(".t-on").addEventListener("change", function (e) {
          slot.on = e.target.checked;
          div.classList.toggle("is-off", !slot.on);
          body.style.display = slot.on ? "grid" : "none";
          save(); renderChildSection();
        });
        wrap.appendChild(div);
      });
      renderChildSection();
    }

    function renderChildSection() {
      var sec = document.getElementById("zb-childSection");
      sec.hidden = opt.pricingMode !== "per_person";
      sec.style.display = opt.pricingMode !== "per_person" ? "none" : "grid";
      var cb = document.getElementById("zb-childOn");
      cb.checked = !!opt.childPricingEnabled;
      var ed = document.getElementById("zb-childEditor");
      ed.hidden = !opt.childPricingEnabled;
      ed.style.display = opt.childPricingEnabled ? "grid" : "none";
      var wrap = document.getElementById("zb-childTiers");
      wrap.innerHTML = "";
      opt.childTiers.forEach(function (ct, idx) {
        var box = document.createElement("div");
        box.className = "child-tier";
        box.innerHTML = '<div class="head-row"><span style="font-weight:800;color:var(--gold);">Kinderleeftijd ' + (idx + 1) + '</span><button type="button" class="linkish rm-ct">Verwijder</button></div>'
          + '<label>Leeftijd<input class="ct-label" value="' + esc(ct.label) + '" placeholder="bijv. t/m 4 jaar of 5–11 jaar"></label>';
        box.querySelector(".ct-label").addEventListener("input", function (e) { ct.label = e.target.value; save(); });
        box.querySelector(".rm-ct").addEventListener("click", function () { opt.childTiers.splice(idx, 1); save(); renderChildSection(); });
        if (opt.coverageMode === "all") {
          var c = document.createElement("div");
          buildChildPriceControls(c, ct.all, "Heel Kos", opt.hasSinglePrice);
          box.appendChild(c);
        } else {
          data.locations.forEach(function (loc) {
            var ts = opt.townPrices[loc.id];
            if (!ts || !ts.on) return;
            var c = document.createElement("div");
            buildChildPriceControls(c, window.HK_ZIA_STORE.getChildPrice(opt, ct, loc.id), loc.name, opt.hasSinglePrice);
            box.appendChild(c);
          });
        }
        wrap.appendChild(box);
      });
    }

    syncMode();
    document.getElementById("zb-modePerson").onclick = function () { opt.pricingMode = "per_person"; syncMode(); save(); };
    document.getElementById("zb-modeGroup").onclick = function () { opt.pricingMode = "per_group"; if (!opt.groupSize || opt.groupSize < 2) opt.groupSize = 4; syncMode(); save(); };
    grpIn.oninput = function (e) { opt.groupSize = Math.max(2, Number(e.target.value) || 4); syncMode(); save(); };
    document.querySelectorAll("[data-zb-gsize]").forEach(function (pill) {
      pill.onclick = function () { opt.groupSize = Number(pill.dataset.zbGsize); syncMode(); save(); };
    });

    var hs = document.getElementById("zb-hasSingle");
    hs.checked = !!opt.hasSinglePrice;
    hs.onchange = function (e) { opt.hasSinglePrice = e.target.checked; save(); renderPricingBlocks(); };

    renderPricingBlocks();
    document.getElementById("zb-covAll").onclick = function () { opt.coverageMode = "all"; save(); renderPricingBlocks(); };
    document.getElementById("zb-covPerTown").onclick = function () { opt.coverageMode = "per_town"; save(); renderPricingBlocks(); };
    document.getElementById("zb-allOn").onclick = function () {
      data.locations.forEach(function (loc) {
        if (!opt.townPrices[loc.id]) opt.townPrices[loc.id] = window.HK_ZIA_STORE.makeTownSlot(true, "", "");
        opt.townPrices[loc.id].on = true;
      });
      save(); renderPricingBlocks();
    };
    document.getElementById("zb-allOff").onclick = function () {
      data.locations.forEach(function (loc) { if (opt.townPrices[loc.id]) opt.townPrices[loc.id].on = false; });
      save(); renderPricingBlocks();
    };
    document.getElementById("zb-copyTown").onclick = function () {
      var src = null;
      for (var i = 0; i < data.locations.length; i++) {
        var s = opt.townPrices[data.locations[i].id];
        if (s && s.on && s.retour !== "" && s.retour !== null) { src = s; break; }
      }
      if (!src) { flash("zb-copyMsg", "Vul eerst bij één aangevinkte plaats een prijs in."); return; }
      data.locations.forEach(function (loc) {
        var s = opt.townPrices[loc.id];
        if (s && s.on) { s.retour = src.retour; s.single = src.single; s.provType = src.provType; s.provRetour = src.provRetour; s.provSingle = src.provSingle; }
      });
      save(); renderPricingBlocks();
      flash("zb-copyMsg", "Prijs gekopieerd naar alle aangevinkte plaatsen.");
    };

    document.getElementById("zb-childOn").onchange = function (e) {
      opt.childPricingEnabled = e.target.checked;
      if (opt.childPricingEnabled && !opt.childTiers.length) opt.childTiers.push({ id: "ct-" + Date.now(), label: "", all: window.HK_ZIA_STORE.makeAllPrice("", ""), towns: {} });
      save(); renderChildSection();
    };
    document.getElementById("zb-addChild").onclick = function () {
      opt.childTiers.push({ id: "ct-" + Date.now(), label: "", all: window.HK_ZIA_STORE.makeAllPrice("", ""), towns: {} });
      save(); renderChildSection();
    };

    function syncTime() {
      var isFlex = opt.timeMode === "flexible";
      document.getElementById("zb-timeFixed").className = "choice-btn" + (!isFlex ? " is-gold" : "");
      document.getElementById("zb-timeFlex").className = "choice-btn" + (isFlex ? " is-green" : "");
      document.getElementById("zb-fixedBlock").hidden = isFlex;
      document.getElementById("zb-flexBlock").hidden = !isFlex;
      document.getElementById("zb-flexBlock").style.display = isFlex ? "grid" : "none";
    }
    syncTime();
    document.getElementById("zb-timeFixed").onclick = function () { opt.timeMode = "fixed"; syncTime(); save(); };
    document.getElementById("zb-timeFlex").onclick = function () { opt.timeMode = "flexible"; syncTime(); save(); };

    function renderDays() {
      var wrap = document.getElementById("zb-sailDays");
      wrap.innerHTML = "";
      DAYS.forEach(function (d) {
        var dayObj = opt.schedule[d.key];
        var row = document.createElement("div");
        row.className = "sail-day";
        var head = document.createElement("div");
        head.className = "sail-day-head";
        head.innerHTML = '<label class="check"><input type="checkbox" class="d-on"' + (dayObj.active ? ' checked' : '') + '> ' + d.label + '</label>'
          + (dayObj.active ? '<button type="button" class="linkish d-add">+ Extra tijd</button>' : '');
        row.appendChild(head);
        head.querySelector(".d-on").addEventListener("change", function (e) {
          dayObj.active = e.target.checked;
          if (dayObj.active && !dayObj.departures.length) dayObj.departures = [{ dep: "18:00", ret: "21:30", extra: false }];
          save(); renderDays();
        });
        var addBtn = head.querySelector(".d-add");
        if (addBtn) addBtn.addEventListener("click", function () { dayObj.departures.push({ dep: "19:00", ret: "22:30", extra: true }); save(); renderDays(); });
        if (dayObj.active) {
          dayObj.departures.forEach(function (dep, idx) {
            var blk = document.createElement("div");
            blk.className = "dep-block" + (idx > 0 ? " same-day-extra" : "");
            blk.innerHTML = (idx > 0 ? '<div class="dep-sub-head"><span>Extra tijd (' + d.label + ')</span><button type="button" class="linkish rm-dep">Verwijder</button></div>' : '')
              + '<label>Ophaaltijd<input type="time" class="d-dep" value="' + esc(dep.dep) + '"></label>'
              + '<label>Terugtijd<input type="time" class="d-ret" value="' + esc(dep.ret) + '"></label>';
            blk.querySelector(".d-dep").addEventListener("input", function (e) { dep.dep = e.target.value; save(); });
            blk.querySelector(".d-ret").addEventListener("input", function (e) { dep.ret = e.target.value; save(); });
            var rm = blk.querySelector(".rm-dep");
            if (rm) rm.addEventListener("click", function () { dayObj.departures.splice(idx, 1); save(); renderDays(); });
            row.appendChild(blk);
          });
        }
        wrap.appendChild(row);
      });
    }
    renderDays();
    document.getElementById("zb-repeatH").onclick = function () {
      var src = null;
      for (var i = 0; i < DAYS.length; i++) {
        var o = opt.schedule[DAYS[i].key];
        if (o && o.active && o.departures[0] && (o.departures[0].dep || o.departures[0].ret)) { src = o.departures[0]; break; }
      }
      if (!src) { flash("zb-sailMsg", "Vul eerst op één dag tijden in."); return; }
      DAYS.forEach(function (d) { opt.schedule[d.key] = { active: true, departures: [{ dep: src.dep, ret: src.ret, extra: false }] }; });
      save(); renderDays();
      flash("zb-sailMsg", "Tijden naar alle dagen gekopieerd.");
    };

    var flexGrid = document.getElementById("zb-flexDays");
    flexGrid.innerHTML = "";
    DAYS.forEach(function (d) {
      var lbl = document.createElement("label");
      lbl.className = "check";
      lbl.innerHTML = '<input type="checkbox"' + (opt.flexDays[d.key] ? ' checked' : '') + '> ' + d.label;
      lbl.querySelector("input").addEventListener("change", function (e) { opt.flexDays[d.key] = e.target.checked; save(); });
      flexGrid.appendChild(lbl);
    });
    document.getElementById("zb-flexNote").value = opt.flexNote || "";
    document.getElementById("zb-flexNote").oninput = function (e) { opt.flexNote = e.target.value; save(); };

    document.getElementById("zb-deleteOpt").onclick = function () {
      if (data.options.length <= 1) { flash("zb-optionMsg", "Minstens één vervoersoptie nodig."); return; }
      data.options = data.options.filter(function (o) { return o.id !== opt.id; });
      save();
      B.go("zia-nacht/customer/" + encodeURIComponent(currentPartnerId));
    };
  }

  window.HK_ZIA_BEHEER = {
    route: function (hash) {
      if (hash === "zia-nacht" || hash === "cat/excursies/tour/zia-nacht") {
        ensureDom();
        data = window.HK_ZIA_STORE.load();
        renderFolders();
        B.show("zia-folders");
        return true;
      }
      var mCust = hash.match(/^zia-nacht\/customer\/([^/]+)$/i);
      if (mCust) {
        ensureDom();
        data = window.HK_ZIA_STORE.load();
        currentPartnerId = decodeURIComponent(mCust[1]);
        renderOptions();
        B.show("zia-options");
        return true;
      }
      var mOpt = hash.match(/^zia-nacht\/option\/([^/]+)$/i);
      if (mOpt) {
        ensureDom();
        data = window.HK_ZIA_STORE.load();
        currentOptionId = decodeURIComponent(mOpt[1]);
        var opt = getOption(currentOptionId);
        if (!opt) { B.go("zia-nacht"); return true; }
        currentPartnerId = opt.partnerId;
        renderOption(opt);
        B.show("zia-option");
        return true;
      }
      return false;
    },
    relang: function () { return false; }
  };
})();
