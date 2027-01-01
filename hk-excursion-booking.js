/* Excursion cards and booking buttons open the same booking dialog. */
(function () {
  "use strict";
  var notices = {
    nl: "Online reserveren en aanvragen is binnenkort beschikbaar.",
    de: "Online-Reservierung und Anfragen sind in Kürze verfügbar.",
    en: "Online booking and requests will be available soon.",
    it: "Prenotazioni e richieste online saranno disponibili a breve.",
    tr: "Online rezervasyon ve talepler yakında kullanıma sunulacak.",
    es: "Las reservas y solicitudes online estarán disponibles pronto."
  };
  var labels = {
    nl: ["Reserveren & informatie", "Sluiten"],
    de: ["Reservieren & Infos", "Schließen"],
    en: ["Book & info", "Close"],
    it: ["Prenota e info", "Chiudi"],
    tr: ["Rezervasyon ve bilgi", "Kapat"],
    es: ["Reservar e info", "Cerrar"]
  };
  function lang() {
    var l = (document.documentElement.lang || "nl").slice(0, 2).toLowerCase();
    return notices[l] ? l : "nl";
  }
  function bookingNotice() { return notices[lang()]; }
  window.HKExcursionBooking = { notice: bookingNotice };

  var swipeSelector = ".zia-card, .ferry-card, .eil-card";
  var cardSelector = swipeSelector + ", .ga-booking, .ga-bottom, #partyboot-prijs";
  var controls = 'a, button, input, select, textarea, label, summary, [contenteditable="true"], [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [data-info], [data-fee-btn], [data-fav-id], .card-fav-btn, .nf-info, .tax-badge, .hk-zoom';
  var gesture = null;

  function element(target) {
    if (!target) return null;
    return target.nodeType === 1 ? target : target.parentElement;
  }
  function closest(target, selector) {
    var el = element(target);
    return el && el.closest ? el.closest(selector) : null;
  }
  function begin(target, x, y, id) {
    var card = closest(target, cardSelector);
    gesture = { card: card, x: x, y: y, id: id, moved: false, scrollY: window.scrollY, scrollX: window.scrollX };
    if (card && card.matches(swipeSelector) && !closest(target, controls) && window.HKClickSound) {
      window.HKClickSound.unlock();
    }
  }
  function move(x, y) {
    if (!gesture) return;
    if (Math.hypot(x - gesture.x, y - gesture.y) > 10) gesture.moved = true;
  }
  var passive = { capture: true, passive: true };
  window.addEventListener("pointerdown", function (e) {
    if (gesture && e.isPrimary === false) { gesture.moved = true; return; }
    begin(e.target, e.clientX, e.clientY, e.pointerId);
  }, passive);
  window.addEventListener("pointermove", function (e) {
    if (gesture && (gesture.id == null || e.pointerId === gesture.id)) move(e.clientX, e.clientY);
  }, passive);
  window.addEventListener("pointerup", function (e) {
    if (gesture && (gesture.id == null || e.pointerId === gesture.id)) move(e.clientX, e.clientY);
  }, passive);
  window.addEventListener("pointercancel", function () {
    if (gesture) gesture.moved = true;
  }, passive);
  window.addEventListener("touchstart", function (e) {
    if (e.touches.length > 1) {
      if (gesture) gesture.moved = true;
    } else if (e.touches.length === 1 && (!gesture || gesture.ended)) {
      var t = e.touches[0];
      begin(e.target, t.clientX, t.clientY, null);
    }
  }, passive);
  window.addEventListener("touchmove", function (e) {
    if (e.touches.length > 1 && gesture) gesture.moved = true;
    else if (e.touches.length === 1) move(e.touches[0].clientX, e.touches[0].clientY);
  }, passive);
  window.addEventListener("touchend", function (e) {
    if (gesture) gesture.ended = true;
  }, passive);
  window.addEventListener("touchcancel", function () {
    if (gesture) { gesture.moved = true; gesture.ended = true; }
  }, passive);

  document.addEventListener("click", function (e) {
    var card = closest(e.target, cardSelector);
    if (!card || !document.contains(card)) return;
    if (closest(e.target, controls)) return;
    if (e.defaultPrevented || (e.button && e.button !== 0)) return;
    var book = card.querySelector('button[data-book], button.book-btn, button.ga-book, #partyBook');
    if (!book || book.disabled) return;
    if (card.matches(swipeSelector)) {
      if (!card.classList.contains("is-active") || card.style.opacity === "0") return;
    }
    if (e.detail !== 0 && gesture) {
      if (gesture.card !== card || gesture.moved) return;
      if (typeof e.clientX === "number") move(e.clientX, e.clientY);
      if (gesture.moved) return;
      if (Math.abs(window.scrollY - gesture.scrollY) > 10 || Math.abs(window.scrollX - gesture.scrollX) > 10) return;
    }
    var selection = window.getSelection && window.getSelection();
    if (e.detail !== 0 && selection && !selection.isCollapsed && selection.toString().trim()) return;
    book.click();
  });

  var css = document.createElement("style");
  css.textContent =
    ".zia-card.is-active.hk-tappable,.ferry-card.is-active.hk-tappable,.eil-card.is-active.hk-tappable{cursor:pointer}" +
    ".hk-booking-notice{padding:10px 12px;border:1px solid #c9b592;border-radius:10px;background:#faf5eb;color:#172f4d;line-height:1.48}" +
    ".eil-card .hk-eil-book{display:flex;width:100%;align-items:center;justify-content:center;margin-top:10px;padding:10px 14px;border:0;border-radius:13px;background:#12393b;color:#fff;font:inherit;font-weight:800;font-size:.92rem;box-shadow:0 3px 0 #092122;cursor:pointer}" +
    "#hk-eil-modal{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.48);display:flex;align-items:center;justify-content:center;padding:16px}" +
    "#hk-eil-modal[hidden]{display:none}" +
    "#hk-eil-modal .hk-eil-box{width:100%;max-width:340px;background:#fff;border:1.5px solid #c9b592;border-radius:18px;padding:16px;box-sizing:border-box}" +
    "#hk-eil-modal h3{margin:0 0 12px;font-size:1.02rem;color:#12393b}" +
    "#hk-eil-modal button{display:flex;width:100%;justify-content:center;padding:10px 14px;border:0;border-radius:13px;background:#12393b;color:#fff;font:inherit;font-weight:800;cursor:pointer}";
  document.head.appendChild(css);

  var threeIslands = /excursie-3-eilanden\.html$/.test(location.pathname);
  var legacyModal = null, legacyTrigger = null, legacyTitle = "";
  function closeLegacy() {
    if (!legacyModal || legacyModal.hidden) return;
    legacyModal.hidden = true;
    if (legacyTrigger && document.contains(legacyTrigger)) legacyTrigger.focus({ preventScroll: true });
  }
  function translate() {
    var l = lang();
    document.querySelectorAll("[data-hk-booking-notice]").forEach(function (el) {
      if (el.textContent !== notices[l]) el.textContent = notices[l];
    });
    if (threeIslands) {
      document.querySelectorAll(".eil-card").forEach(function (card) {
        var info = card.querySelector(".card-info");
        if (!info) return;
        var b = card.querySelector(".hk-eil-book");
        if (!b) {
          b = document.createElement("button");
          b.type = "button";
          b.className = "book-btn hk-eil-book";
          b.setAttribute("aria-haspopup", "dialog");
          info.appendChild(b);
          b.addEventListener("click", function (e) {
            e.stopPropagation();
            var title = card.querySelector(".card-title");
            legacyTitle = title ? title.textContent : "";
            legacyTrigger = b;
            legacyModal.querySelector("h3").textContent = legacyTitle;
            translate();
            legacyModal.hidden = false;
            legacyModal.querySelector("button").focus({ preventScroll: true });
          });
        }
        if (b.textContent !== labels[l][0]) b.textContent = labels[l][0];
      });
      if (legacyModal) {
        var close = legacyModal.querySelector("button");
        if (close.textContent !== labels[l][1]) close.textContent = labels[l][1];
      }
    }
    document.querySelectorAll(swipeSelector).forEach(function (card) {
      if (card.querySelector("button[data-book], button.book-btn")) card.classList.add("hk-tappable");
    });
  }
  function init() {
    ["bookModal", "ga-dialog"].forEach(function (id) {
      var modal = document.getElementById(id);
      if (!modal) return;
      var single = id === "ga-dialog";
      if (single) {
        var p = document.createElement("p");
        p.setAttribute("data-hk-booking-notice", "");
        p.className = "hk-booking-notice";
        var form = modal.querySelector("form");
        modal.insertBefore(p, form);
      } else {
        var msg = modal.querySelector("#bookMsg");
        if (msg && !/excursie-zia-(dag|nacht)\.html$/.test(location.pathname)) {
          if (!msg.hasAttribute("data-i18n")) msg.setAttribute("data-hk-booking-notice", "");
          msg.classList.add("hk-booking-notice");
        } else if (msg) {
          var note = document.createElement("p");
          // Keep the useful transfer details, with the shared notice immediately below.
          note.setAttribute("data-hk-booking-notice", "");
          note.className = "hk-booking-notice";
          msg.parentNode.insertBefore(note, msg.nextSibling);
        }
      }
    });
    if (threeIslands) {
      legacyModal = document.createElement("div");
      legacyModal.id = "hk-eil-modal";
      legacyModal.hidden = true;
      legacyModal.setAttribute("role", "dialog");
      legacyModal.setAttribute("aria-modal", "true");
      legacyModal.setAttribute("aria-labelledby", "hk-eil-title");
      legacyModal.innerHTML = '<div class="hk-eil-box"><h3 id="hk-eil-title"></h3><p class="hk-booking-notice" data-hk-booking-notice></p><button type="button" class="book-btn"></button></div>';
      document.body.appendChild(legacyModal);
      legacyModal.querySelector("button").addEventListener("click", closeLegacy);
      legacyModal.addEventListener("click", function (e) { if (e.target === legacyModal) closeLegacy(); });
      document.addEventListener("keydown", function (e) {
        if (legacyModal.hidden) return;
        if (e.key === "Escape") closeLegacy();
        if (e.key === "Tab") { e.preventDefault(); legacyModal.querySelector("button").focus(); }
      });
    }
    translate();
    var pending = false;
    new MutationObserver(function (records) {
      if (pending) return;
      var relevant = records.some(function (r) {
        if (r.type === "attributes" && r.target === document.documentElement) return true;
        if (r.type === "childList") {
          return Array.from(r.addedNodes).some(function (n) {
            return n.nodeType === 1 && (n.matches(swipeSelector) || n.querySelector(swipeSelector));
          });
        }
        return true;
      });
      if (!relevant) return;
      pending = true;
      requestAnimationFrame(function () { pending = false; translate(); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    document.addEventListener("hk-lang", function () { setTimeout(translate, 0); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
