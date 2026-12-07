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

  var THEME_KEY = "hk-theme";
  function applyTheme(mode) {
    var dark = mode === "dark";
    document.documentElement.classList.toggle("hk-dark", dark);
    try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (err) {}
    document.querySelectorAll("#themeMenu button").forEach(function (btn) {
      btn.classList.toggle("on", btn.getAttribute("data-theme") === (dark ? "dark" : "light"));
    });
  }
  try { applyTheme(localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"); } catch (err) {}
  var themeMenu = document.getElementById("themeMenu");
  var settings = document.getElementById("homeSettings");
  if (settings && themeMenu) {
    settings.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      themeMenu.hidden = !themeMenu.hidden;
    });
    themeMenu.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-theme]");
      if (!btn) return;
      applyTheme(btn.getAttribute("data-theme"));
      themeMenu.hidden = true;
    });
    document.addEventListener("click", function (e) {
      if (themeMenu.hidden) return;
      if (themeMenu.contains(e.target) || settings.contains(e.target)) return;
      themeMenu.hidden = true;
    });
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
