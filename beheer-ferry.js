/* Beheer: Turkije Ferry (Dagtrip Bodrum). Owner only.
   Needs window.HK_BEHEER (from beheer.html) and window.HK_FERRY_STORE (from ferry-turkije-data.js).
   Hooks used by beheer.html: HK_FERRY_BEHEER.route(hash), HK_FERRY_BEHEER.relang(). */
(function () {
  "use strict";
  var B = window.HK_BEHEER;
  if (!B || !window.HK_FERRY_STORE) return;

  var DAYS = [
    { key: "mon", label: "Maandag" }, { key: "tue", label: "Dinsdag" },
    { key: "wed", label: "Woensdag" }, { key: "thu", label: "Donderdag" },
    { key: "fri", label: "Vrijdag" }, { key: "sat", label: "Zaterdag" },
    { key: "sun", label: "Zondag" }
  ];
  var BAND_LABEL = { adult: "Volwassene", child: "Kind", baby: "Baby" };

  var data = window.HK_FERRY_STORE.load();
  var currentOpId = null;
  var currentBoatId = null;
  var editingOpId = null;
  var mounted = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function save() { window.HK_FERRY_STORE.save(data); }
  function flash(id, text) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.hidden = !text;
    if (text) setTimeout(function () { el.hidden = true; }, 2600);
  }
  function getBoat(id) { return data.boats.find(function (b) { return b.id === id; }) || null; }
  function getOp(id) { return data.operators.find(function (o) { return o.id === id; }) || null; }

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
      '<section class="panel ferry-beheer" id="view-ferry-folders" hidden>',
      '  <button class="btn-wide" type="button" id="fb-backHome">Terug naar Beheerpagina</button>',
      '  <h2>Turkije Ferry — Klanten</h2>',
      '  <div class="folders" id="fb-folderGrid"></div>',
      '  <p class="msg ok" id="fb-folderMsg" hidden></p>',
      '</section>',

      '<section class="panel ferry-beheer" id="view-ferry-boats" hidden>',
      '  <button class="linkish" type="button" id="fb-backFolders">← Terug naar klanten</button>',
      '  <div class="head-row">',
      '    <h2 id="fb-opHeading">Klant</h2>',
      '    <button class="btn-mini" type="button" id="fb-editOpBtn">Naam wijzigen</button>',
      '  </div>',
      '  <div class="folders" id="fb-boatGrid" style="margin-top:8px;"></div>',
      '  <p class="msg ok" id="fb-boatsMsg" hidden></p>',
      '</section>',

      '<section class="panel ferry-beheer" id="view-ferry-boat" hidden>',
      '  <button class="linkish" type="button" id="fb-backBoats">← Terug naar boten</button>',
      '  <h2 id="fb-boatHeading">Boot bewerken</h2>',
      '  <p class="msg ok" id="fb-boatMsg" hidden></p>',
      '  <form class="form" id="fb-boatForm" novalidate>',
      '    <label class="check"><input type="checkbox" id="fb-active"> Actief op de website</label>',
      '    <div class="photo-pick">',
      '      <img class="preview" id="fb-preview" alt="" hidden>',
      '      <button class="btn-wide" type="button" id="fb-pickPhoto">Foto kiezen of maken</button>',
      '      <input class="file-input" id="fb-file" type="file" accept="image/*,.heic,.heif">',
      '      <span class="hint">De geüploade foto wordt direct gebruikt op de swipe-kaart op de website.</span>',
      '    </div>',
      '    <label>Naam boot<input id="fb-name" type="text" required></label>',
      '    <label>Vaarduurtijd naar Bodrum<input id="fb-crossingTime" type="text" placeholder="Bijv. 25 min of 45 min"><span class="hint">Wordt getoond naast de naam van de boot.</span></label>',
      '    <div class="sub">',
      '      <h2 style="margin-top:0;">Aankomsthaven in Bodrum</h2>',
      '      <div class="choice-row">',
      '        <button type="button" class="choice-btn" id="fb-portCentrum">Centrum</button>',
      '        <button type="button" class="choice-btn" id="fb-portNieuw">Nieuwe haven</button>',
      '      </div>',
      '      <h3 style="margin-top:6px;">Havenbelasting (€5)</h3>',
      '      <span class="hint" style="margin-top:-6px;">Wordt linksboven op de foto getoond.</span>',
      '      <div class="choice-row">',
      '        <button type="button" class="choice-btn" id="fb-taxIncl">Inclusief €5 havenbelasting</button>',
      '        <button type="button" class="choice-btn" id="fb-taxExcl">Exclusief €5 havenbelasting</button>',
      '      </div>',
      '    </div>',
      '    <div class="sub">',
      '      <h2 style="margin-top:0;">Prijzen &amp; provisie</h2>',
      '      <span class="hint" style="margin-top:-6px;">Per leeftijdsgroep: retour + enkele reis, met eigen provisie (% of vast bedrag).</span>',
      '      <div id="fb-ageSlots" style="display:grid;gap:10px;"></div>',
      '      <div class="head-row" style="margin-top:10px;">',
      '        <h2>Vaardagen</h2>',
      '        <button type="button" class="btn-round" id="fb-btnRepeatH" title="Kopieer eerste ingevulde dag naar alle dagen">H</button>',
      '      </div>',
      '      <p class="hint" style="margin:0;">H = herhaal: zet de tijden van de eerste ingevulde dag bij alle dagen. Vink een dag aan om rechts een extra afvaart op dezelfde dag toe te voegen.</p>',
      '      <p class="local-msg ok" id="fb-sailMsg" hidden></p>',
      '      <div id="fb-sailDays" style="display:grid;gap:8px;"></div>',
      '    </div>',
      '    <button class="btn-wide save" type="submit">Opslaan</button>',
      '    <button class="btn-wide danger" type="button" id="fb-btnDeleteBoat">Boot verwijderen</button>',
      '  </form>',
      '</section>'
    ].join("\n");
    while (wrap.firstChild) main.appendChild(wrap.firstChild);

    var modal = document.createElement("div");
    modal.className = "fb-modal-bg";
    modal.id = "fb-opModal";
    modal.hidden = true;
    modal.innerHTML = [
      '<div class="fb-modal-box form">',
      '  <h2 style="margin:0;" id="fb-opModalTitle">Nieuwe klant</h2>',
      '  <label>Naam klant / rederij<input id="fb-opName" placeholder="Bijv. Havenkantoor Kos-stad"></label>',
      '  <div class="choice-row" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
      '    <button type="button" class="btn quiet" id="fb-opCancel" style="margin-top:0;">Annuleren</button>',
      '    <button type="button" class="btn-wide save" id="fb-opSave" style="min-height:44px;">Opslaan</button>',
      '  </div>',
      '</div>'
    ].join("\n");
    document.body.appendChild(modal);

    document.getElementById("fb-backHome").addEventListener("click", function () { B.go(""); });
    document.getElementById("fb-backFolders").addEventListener("click", function () { B.go("ferry-turkije"); });
    document.getElementById("fb-backBoats").addEventListener("click", function () {
      if (currentOpId) B.go("ferry-turkije/customer/" + currentOpId);
      else B.go("ferry-turkije");
    });
    document.getElementById("fb-boatForm").addEventListener("submit", function (e) {
      e.preventDefault();
      save();
      flash("fb-boatMsg", "Opgeslagen.");
    });
    document.getElementById("fb-editOpBtn").addEventListener("click", function () {
      var op = getOp(currentOpId);
      if (!op) return;
      editingOpId = op.id;
      document.getElementById("fb-opModalTitle").textContent = "Klant wijzigen";
      document.getElementById("fb-opName").value = op.name;
      document.getElementById("fb-opModal").hidden = false;
    });
    document.getElementById("fb-opCancel").addEventListener("click", function () {
      document.getElementById("fb-opModal").hidden = true;
    });
    document.getElementById("fb-opSave").addEventListener("click", function () {
      var name = document.getElementById("fb-opName").value.trim();
      if (!name) return;
      if (editingOpId) { var op = getOp(editingOpId); if (op) op.name = name; }
      else { data.operators.push({ id: "op-" + Date.now(), name: name }); }
      save();
      document.getElementById("fb-opModal").hidden = true;
      renderFolders();
      if (currentOpId) renderBoats();
    });
  }

  function renderFolders() {
    var grid = document.getElementById("fb-folderGrid");
    grid.innerHTML = "";
    data.operators.forEach(function (op) {
      var boats = data.boats.filter(function (b) { return b.operatorId === op.id; });
      var activeCount = boats.filter(function (b) { return b.active; }).length;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "folder";
      btn.innerHTML =
        '<span class="name">' + esc(op.name) + '</span>' +
        '<span class="count">' + boats.length + (boats.length === 1 ? ' boot' : ' boten') + ' (' + activeCount + ' actief)</span>';
      btn.addEventListener("click", function () {
        currentOpId = op.id;
        B.go("ferry-turkije/customer/" + op.id);
      });
      grid.appendChild(btn);
    });
    var add = document.createElement("button");
    add.type = "button";
    add.className = "folder add";
    add.textContent = "+ Nieuwe klant";
    add.addEventListener("click", function () {
      editingOpId = null;
      document.getElementById("fb-opModalTitle").textContent = "Nieuwe klant";
      document.getElementById("fb-opName").value = "";
      document.getElementById("fb-opModal").hidden = false;
    });
    grid.appendChild(add);
  }

  function renderBoats() {
    var op = getOp(currentOpId) || data.operators[0];
    if (!op) { B.go("ferry-turkije"); return; }
    currentOpId = op.id;
    document.getElementById("fb-opHeading").textContent = op.name;
    var grid = document.getElementById("fb-boatGrid");
    grid.innerHTML = "";
    var boats = data.boats.filter(function (b) { return b.operatorId === op.id; });
    boats.forEach(function (b) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bike";
      btn.innerHTML =
        '<span class="name">' + esc(b.name) + '</span>' +
        '<span class="meta">' + (b.crossingTime ? esc(b.crossingTime) + ' · ' : '') + (b.port === "centrum" ? "Centrum" : "Nieuwe haven") + '</span>' +
        '<span class="' + (b.active ? "on" : "off") + '">' + (b.active ? "Actief" : "Uit") + '</span>';
      btn.addEventListener("click", function () {
        currentBoatId = b.id;
        B.go("ferry-turkije/boat/" + b.id);
      });
      grid.appendChild(btn);
    });
    var add = document.createElement("button");
    add.type = "button";
    add.className = "bike add";
    add.textContent = "+ Boot toevoegen";
    add.addEventListener("click", function () {
      var nb = window.HK_FERRY_STORE.createEmptyBoat(op.id);
      data.boats.push(nb);
      save();
      currentBoatId = nb.id;
      B.go("ferry-turkije/boat/" + nb.id);
    });
    grid.appendChild(add);
  }

  function renderAgeSlots(boat) {
    var wrap = document.getElementById("fb-ageSlots");
    wrap.innerHTML = "";
    boat.prices.forEach(function (p, idx) {
      if (!p.provType) p.provType = "none";
      var slot = document.createElement("div");
      slot.className = "sub age-slot" + (p.active ? "" : " is-off");
      var isPct = p.provType === "percent";
      var sym = isPct ? "%" : "€";
      slot.innerHTML =
        '<label class="check"><input type="checkbox" class="p-act"' + (p.active ? " checked" : "") + '> ' + (BAND_LABEL[p.band] || ("Groep " + (idx + 1))) + '</label>' +
        '<div class="p-body"' + (p.active ? "" : " hidden") + ' style="display:grid;gap:8px;">' +
          '<label>Leeftijd<input type="text" class="p-age" value="' + esc(p.age) + '" placeholder="Bijv. 16+, 6–15, 0–5"></label>' +
          '<div class="age-row-2">' +
            '<label>Retour (€)<input type="number" step="0.5" min="0" class="p-ret" value="' + (p.retour == null ? "" : p.retour) + '" placeholder="—"></label>' +
            '<label>Enkele reis (€)<input type="number" step="0.5" min="0" class="p-sng" value="' + (p.single == null ? "" : p.single) + '" placeholder="—"></label>' +
          '</div>' +
          '<div class="exc-prov-block">' +
            '<label>Provisie' +
              '<select class="p-prov-type">' +
                '<option value="none"' + (p.provType === "none" ? " selected" : "") + '>Geen provisie</option>' +
                '<option value="percent"' + (p.provType === "percent" ? " selected" : "") + '>Percentage (%)</option>' +
                '<option value="fixed"' + (p.provType === "fixed" ? " selected" : "") + '>Vast bedrag (€)</option>' +
              '</select>' +
            '</label>' +
            '<div class="age-row-2 p-prov-vals"' + (p.provType === "none" ? " hidden" : "") + '>' +
              '<label>Provisie retour' +
                '<span class="in-prefix p-pref-ret' + (isPct ? " end" : "") + '"><span class="sym">' + sym + '</span><input type="number" step="0.5" min="0" class="p-prov-ret" value="' + (p.provRetour == null ? "" : p.provRetour) + '" placeholder="0"></span>' +
              '</label>' +
              '<label>Provisie enkele reis' +
                '<span class="in-prefix p-pref-sng' + (isPct ? " end" : "") + '"><span class="sym">' + sym + '</span><input type="number" step="0.5" min="0" class="p-prov-sng" value="' + (p.provSingle == null ? "" : p.provSingle) + '" placeholder="0"></span>' +
              '</label>' +
            '</div>' +
          '</div>' +
        '</div>';

      slot.querySelector(".p-act").addEventListener("change", function (e) {
        p.active = e.target.checked;
        slot.classList.toggle("is-off", !p.active);
        slot.querySelector(".p-body").hidden = !p.active;
        save();
      });
      slot.querySelector(".p-age").addEventListener("input", function (e) { p.age = e.target.value; save(); });
      slot.querySelector(".p-ret").addEventListener("input", function (e) { p.retour = e.target.value === "" ? null : Number(e.target.value); save(); });
      slot.querySelector(".p-sng").addEventListener("input", function (e) { p.single = e.target.value === "" ? null : Number(e.target.value); save(); });
      slot.querySelector(".p-prov-type").addEventListener("change", function (e) {
        p.provType = e.target.value;
        var showVals = p.provType !== "none";
        slot.querySelector(".p-prov-vals").hidden = !showVals;
        var pct = p.provType === "percent";
        slot.querySelectorAll(".p-pref-ret, .p-pref-sng").forEach(function (box) {
          box.classList.toggle("end", pct);
          box.querySelector(".sym").textContent = pct ? "%" : "€";
        });
        save();
      });
      slot.querySelector(".p-prov-ret").addEventListener("input", function (e) { p.provRetour = e.target.value === "" ? null : Number(e.target.value); save(); });
      slot.querySelector(".p-prov-sng").addEventListener("input", function (e) { p.provSingle = e.target.value === "" ? null : Number(e.target.value); save(); });
      wrap.appendChild(slot);
    });
  }

  function renderSailDays(boat) {
    var wrap = document.getElementById("fb-sailDays");
    wrap.innerHTML = "";
    DAYS.forEach(function (d) {
      if (!boat.schedule[d.key]) boat.schedule[d.key] = { active: false, departures: [{ dep: "", ret: "" }] };
      var sd = boat.schedule[d.key];
      if (!Array.isArray(sd.departures) || !sd.departures.length) sd.departures = [{ dep: "", ret: "" }];

      var box = document.createElement("div");
      box.className = "sail-day";
      box.dataset.day = d.key;

      var head = document.createElement("div");
      head.className = "sail-head";
      head.innerHTML =
        '<label class="check"><input type="checkbox" class="d-act"' + (sd.active ? " checked" : "") + '> ' + d.label + '</label>' +
        '<button type="button" class="btn-mini d-add-extra"' + (sd.active ? "" : " hidden") + '>+ Extra afvaart (zelfde dag)</button>';
      box.appendChild(head);

      var depList = document.createElement("div");
      depList.className = "d-deps";
      depList.hidden = !sd.active;
      depList.style.display = sd.active ? "grid" : "none";
      depList.style.gap = "8px";

      function buildDeps() {
        depList.innerHTML = "";
        sd.departures.forEach(function (dep, i) {
          var row = document.createElement("div");
          row.className = "dep-block" + (i > 0 ? " dep-extra-sub" : "");
          row.innerHTML =
            (i > 0
              ? '<div class="dep-sub-head">' +
                  '<span>' + d.label + ' — Afvaart ' + (i + 1) + ' (zelfde dag)</span>' +
                  '<div style="display:flex;align-items:center;gap:8px;">' +
                    '<label class="check" style="font-size:.78rem;"><input type="checkbox" class="d-extra-flag"' + (dep.extra !== false ? " checked" : "") + '> Extra afvaart</label>' +
                    '<button type="button" class="btn-mini danger d-del">Weg</button>' +
                  '</div>' +
                '</div>'
              : '') +
            '<div class="age-row-2">' +
              '<label>Vertrek Kos<input type="time" class="d-dep" value="' + esc(dep.dep) + '"></label>' +
              '<label>Terug uit Bodrum<input type="time" class="d-ret" value="' + esc(dep.ret) + '"></label>' +
            '</div>';
          row.querySelector(".d-dep").addEventListener("input", function (e) { dep.dep = e.target.value; save(); });
          row.querySelector(".d-ret").addEventListener("input", function (e) { dep.ret = e.target.value; save(); });
          var extraChk = row.querySelector(".d-extra-flag");
          if (extraChk) extraChk.addEventListener("change", function (e) { dep.extra = e.target.checked; save(); });
          var delBtn = row.querySelector(".d-del");
          if (delBtn) delBtn.addEventListener("click", function () { sd.departures.splice(i, 1); save(); buildDeps(); });
          depList.appendChild(row);
        });
      }
      buildDeps();

      head.querySelector(".d-act").addEventListener("change", function (e) {
        sd.active = e.target.checked;
        depList.hidden = !sd.active;
        depList.style.display = sd.active ? "grid" : "none";
        head.querySelector(".d-add-extra").hidden = !sd.active;
        save();
      });
      head.querySelector(".d-add-extra").addEventListener("click", function () {
        sd.departures.push({ dep: "", ret: "", extra: true });
        save();
        buildDeps();
      });

      box.appendChild(depList);
      wrap.appendChild(box);
    });

    document.getElementById("fb-btnRepeatH").onclick = function () {
      var src = null;
      for (var i = 0; i < DAYS.length; i++) {
        var sd = boat.schedule[DAYS[i].key];
        if (sd && sd.active && sd.departures[0] && (sd.departures[0].dep || sd.departures[0].ret)) {
          src = { dep: sd.departures[0].dep, ret: sd.departures[0].ret };
          break;
        }
      }
      if (!src) { flash("fb-sailMsg", "Vul eerst bij één aangevinkte dag een vertrek- en terugtijd in."); return; }
      DAYS.forEach(function (d) {
        var sd = boat.schedule[d.key];
        sd.active = true;
        if (!sd.departures.length) sd.departures.push({ dep: src.dep, ret: src.ret });
        else { sd.departures[0].dep = src.dep; sd.departures[0].ret = src.ret; }
      });
      save();
      renderSailDays(boat);
      flash("fb-sailMsg", "Tijden (" + src.dep + " – " + src.ret + ") gekopieerd naar alle 7 dagen.");
    };
  }

  function renderBoat(boat) {
    document.getElementById("fb-boatHeading").textContent = boat.name || "Boot bewerken";
    document.getElementById("fb-active").checked = !!boat.active;
    document.getElementById("fb-name").value = boat.name || "";
    document.getElementById("fb-crossingTime").value = boat.crossingTime || "";

    var prevImg = document.getElementById("fb-preview");
    var fileIn = document.getElementById("fb-file");
    function syncPhotoPreview() {
      if (boat.photo) { prevImg.src = boat.photo; prevImg.hidden = false; }
      else { prevImg.removeAttribute("src"); prevImg.hidden = true; }
    }
    syncPhotoPreview();
    document.getElementById("fb-pickPhoto").onclick = function () { fileIn.click(); };
    fileIn.onchange = function () {
      var f = fileIn.files && fileIn.files[0];
      if (!f) return;
      compressFileToDataUrl(f, function (dataUrl) {
        boat.photo = dataUrl;
        syncPhotoPreview();
        save();
        flash("fb-boatMsg", "Foto geüpload en opgeslagen.");
      });
      fileIn.value = "";
    };

    function syncChoices() {
      document.getElementById("fb-portCentrum").className = "choice-btn" + (boat.port === "centrum" ? " is-gold" : "");
      document.getElementById("fb-portNieuw").className = "choice-btn" + (boat.port === "nieuwe-haven" ? " is-gold" : "");
      document.getElementById("fb-taxIncl").className = "choice-btn" + (boat.portTax === "incl" ? " is-green" : "");
      document.getElementById("fb-taxExcl").className = "choice-btn" + (boat.portTax === "excl" ? " is-red" : "");
    }
    syncChoices();
    document.getElementById("fb-portCentrum").onclick = function () { boat.port = "centrum"; syncChoices(); save(); };
    document.getElementById("fb-portNieuw").onclick = function () { boat.port = "nieuwe-haven"; syncChoices(); save(); };
    document.getElementById("fb-taxIncl").onclick = function () { boat.portTax = "incl"; syncChoices(); save(); };
    document.getElementById("fb-taxExcl").onclick = function () { boat.portTax = "excl"; syncChoices(); save(); };

    renderAgeSlots(boat);
    renderSailDays(boat);

    document.getElementById("fb-active").onchange = function (e) { boat.active = e.target.checked; save(); };
    document.getElementById("fb-name").oninput = function (e) { boat.name = e.target.value; save(); };
    document.getElementById("fb-crossingTime").oninput = function (e) { boat.crossingTime = e.target.value.trim(); save(); };

    document.getElementById("fb-btnDeleteBoat").onclick = function () {
      if (data.boats.length <= 1) { flash("fb-boatMsg", "Minstens één boot nodig."); return; }
      data.boats = data.boats.filter(function (b) { return b.id !== boat.id; });
      save();
      B.go("ferry-turkije/customer/" + currentOpId);
    };
  }

  window.HK_FERRY_BEHEER = {
    route: function (hash) {
      if (hash === "ferry-turkije" || hash === "cat/excursies/tour/bodrum") {
        ensureDom();
        data = window.HK_FERRY_STORE.load();
        renderFolders();
        B.show("ferry-folders");
        return true;
      }
      var mCust = hash.match(/^ferry-turkije\/customer\/([^/]+)$/i);
      if (mCust) {
        ensureDom();
        data = window.HK_FERRY_STORE.load();
        currentOpId = decodeURIComponent(mCust[1]);
        renderBoats();
        B.show("ferry-boats");
        return true;
      }
      var mBoat = hash.match(/^ferry-turkije\/boat\/([^/]+)$/i);
      if (mBoat) {
        ensureDom();
        data = window.HK_FERRY_STORE.load();
        currentBoatId = decodeURIComponent(mBoat[1]);
        var boat = getBoat(currentBoatId);
        if (!boat) { B.go("ferry-turkije"); return true; }
        currentOpId = boat.operatorId;
        renderBoat(boat);
        B.show("ferry-boat");
        return true;
      }
      return false;
    },
    relang: function () { return false; }
  };
})();
