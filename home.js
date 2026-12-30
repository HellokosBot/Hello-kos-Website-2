(function () {
  var slot = document.getElementById("searchSlot");
  var fab = document.getElementById("searchFab");
  var closeBtn = document.getElementById("searchClose");
  var input = document.getElementById("searchInput");
  function openSearch() {
    if (!slot || !input) return;
    slot.classList.add("open");
    if (fab) fab.setAttribute("aria-expanded", "true");
    input.focus();
  }
  function closeSearch() {
    if (!slot || !slot.classList.contains("open")) return;
    slot.classList.remove("open");
    if (fab) fab.setAttribute("aria-expanded", "false");
    if (input && input.value) {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
  if (fab) fab.addEventListener("click", function (e) {
    e.stopPropagation();
    if (slot.classList.contains("open")) input.focus();
    else openSearch();
  });
  if (closeBtn) closeBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    closeSearch();
  });
  document.addEventListener("click", function (e) {
    if (!slot || !slot.classList.contains("open")) return;
    if (slot.contains(e.target)) return;
    if (e.target.closest && e.target.closest("#searchResults, #searchEmpty, .search-hit")) return;
    closeSearch();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSearch();
  });

  var settings = document.getElementById("homeSettings");
  function render3DNav() {
    var btn = settings;
    if (!btn) return;
    btn.setAttribute("aria-label", "3D Hello Kos");
    btn.removeAttribute("aria-haspopup");
    btn.removeAttribute("aria-expanded");
    btn.removeAttribute("aria-controls");
    var icon = btn.querySelector("svg");
    if (!icon || !icon.hasAttribute("data-hk-3d")) {
      var holder = btn.children[0];
      if (holder) {
        holder.innerHTML = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path fill="currentColor" fill-opacity=".55" d="M12 2.5 21.2 7.3 12 12.2 2.8 7.3 12 2.5Z"/><path fill="currentColor" d="M2.8 9 11.1 13.4v9.1L2.8 17.7V9Z"/><path fill="currentColor" fill-opacity=".8" d="M21.2 9 12.9 13.4v9.1l8.3-4.8V9Z"/></svg>';
        holder.querySelector("svg").setAttribute("data-hk-3d", "");
      }
    }
    var label = btn.children[1];
    if (label) {
      label.setAttribute("data-i18n", "navSet");
      if (label.textContent !== "3D Hello Kos") label.textContent = "3D Hello Kos";
    }
    if (window.HK_DICT) {
      ["nl", "de", "en", "it", "tr", "es"].forEach(function (l) {
        if (window.HK_DICT[l]) window.HK_DICT[l].navSet = "3D Hello Kos";
      });
    }
  }
  function fit3DNav() {
    if (!settings || !settings.parentNode) return;
    var label = settings.children[1];
    if (!label) return;
    label.style.removeProperty("--hk-3d-font");
    label.style.whiteSpace = "";
    label.style.lineHeight = "";
    var available = settings.clientWidth - 4;
    if (available <= 0) return;
    var size = parseFloat(getComputedStyle(label).fontSize);
    var range = document.createRange();
    range.selectNodeContents(label);
    var width = range.getBoundingClientRect().width;
    if (width > available) {
      var fitted = Math.max(9.5, Math.floor(size * available / width * 10) / 10);
      label.style.setProperty("--hk-3d-font", fitted + "px");
      width = range.getBoundingClientRect().width;
      if (width > available) {
        label.style.whiteSpace = "normal";
        label.style.lineHeight = "1.1";
      }
    }
  }
  if (settings) {
    if (!document.getElementById("hk-3d-nav-style")) {
      var navStyle = document.createElement("style");
      navStyle.id = "hk-3d-nav-style";
      navStyle.textContent = ".dock #homeSettings{min-width:0}\n.dock #homeSettings > span:last-child{display:block;white-space:nowrap;text-align:center;letter-spacing:-.01em;font-size:var(--hk-3d-font,.68rem)}\n";
      document.head.appendChild(navStyle);
    }
    render3DNav();
    fit3DNav();
    settings.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var oldMenu = document.getElementById("themeMenu");
      if (oldMenu) oldMenu.hidden = true;
      window.location.href = "preview-3d-kos-explorer.html";
    });
    document.addEventListener("hk-lang", function () {
      render3DNav();
      fit3DNav();
    });
    if (window.MutationObserver && settings.children[1]) {
      new MutationObserver(function () {
        if (settings.children[1].textContent !== "3D Hello Kos") render3DNav();
      }).observe(settings.children[1], { childList: true, characterData: true, subtree: true });
    }
    window.addEventListener("resize", fit3DNav);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit3DNav);
  }

  var HINT_KEY = "hk-lang-hint-seen";
  var hint = document.getElementById("langHint");
  var langBtn = document.getElementById("langBtn");
  var hintTimer = null;
  function dismissHint() {
    try { localStorage.setItem(HINT_KEY, "1"); } catch (err) {}
    if (hint) hint.hidden = true;
    if (hintTimer) { clearTimeout(hintTimer); hintTimer = null; }
  }
  function showLangHint() {
    if (!hint) return;
    try { if (localStorage.getItem(HINT_KEY) === "1") return; } catch (err) { return; }
    hint.hidden = false;
    hintTimer = setTimeout(dismissHint, 5000);
  }
  if (hint) hint.addEventListener("click", dismissHint);
  if (langBtn) langBtn.addEventListener("click", dismissHint);

  var intro = document.getElementById("intro");
  var gate = document.getElementById("desktopGate");
  var introDone = false;
  function isDesktop() {
    return window.innerWidth >= 900 && !(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  }
  function maybeShowGate() {
    if (!gate || !isDesktop()) return;
    try { if (sessionStorage.getItem("hk-desktop-ok") === "1") return; } catch (err) {}
    gate.classList.add("show");
  }
  var gateContinue = document.getElementById("gateContinue");
  if (gateContinue) gateContinue.addEventListener("click", function () {
    try { sessionStorage.setItem("hk-desktop-ok", "1"); } catch (err) {}
    if (gate) gate.classList.remove("show");
  });
  function finishIntro() {
    if (introDone) return;
    introDone = true;
    try { sessionStorage.setItem("hk_intro_seen", "1"); } catch (err) {}
    if (intro) intro.classList.add("done");
    document.body.classList.remove("intro-lock");
    maybeShowGate();
    showLangHint();
  }
  if (!intro || document.documentElement.classList.contains("hk-skip-intro")) {
    document.body.classList.remove("intro-lock");
    maybeShowGate();
    showLangHint();
  } else {
    var introTimer = setTimeout(finishIntro, 3200);
    var skip = document.getElementById("introSkip");
    if (skip) skip.addEventListener("click", function () {
      clearTimeout(introTimer);
      finishIntro();
    });
    var flags = document.getElementById("introFlags");
    if (flags) flags.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lang]");
      if (!b) return;
      var pick = document.querySelector('#langMenu .lang-option[data-lang="' + b.getAttribute("data-lang") + '"]');
      if (pick) pick.click();
    });
    /* Beginschermfilmpje: tagline + Skip volgen de vlag die je hier aantikt (en de eerder gekozen taal). */
    var INTRO_TAGLINE = { nl: "Kos in je broekzak", de: "Kos in der Tasche", en: "Kos in your pocket", it: "Kos in tasca", tr: "Kos cebinde", es: "Kos en tu bolsillo" };
    var INTRO_SKIP = { nl: "Overslaan", de: "Überspringen", en: "Skip", it: "Salta", tr: "Geç", es: "Saltar" };
    var INTRO_LANGS = ["nl", "de", "en", "it", "tr", "es"];
    function introLang() {
      var l = null;
      try { l = localStorage.getItem("hk-lang"); } catch (err) {}
      return INTRO_LANGS.indexOf(l) >= 0 ? l : "en";
    }
    function applyIntroLang(l) {
      if (INTRO_LANGS.indexOf(l) < 0) l = "en";
      document.documentElement.setAttribute("data-hk-intro-lang", l);
      var tag = document.getElementById("introTagline");
      if (tag) tag.textContent = INTRO_TAGLINE[l];
      if (skip) skip.textContent = INTRO_SKIP[l];
    }
    applyIntroLang(introLang());
    document.addEventListener("hk-lang", function (e) {
      if (introDone) return;
      applyIntroLang(e && e.detail);
    });
    var url = "https://api.open-meteo.com/v1/forecast?latitude=36.89&longitude=27.29&current=temperature_2m&timezone=Europe%2FAthens";
    fetch(url).then(function (r) { return r.json(); }).then(function (data) {
      var el = document.getElementById("introTemp");
      if (el && data && data.current && typeof data.current.temperature_2m === "number") {
        el.textContent = Math.round(data.current.temperature_2m) + "°C";
      }
    }).catch(function () {});
  }
})();
