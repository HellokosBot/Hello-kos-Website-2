/* Lopende acties: active push messages that are running now. */
(function () {
  "use strict";
  var SUPA_URL = "https://wqmmnnuyejzocovrvzdd.supabase.co";
  var SUPA_KEY = "sb_publishable_VlQG6RaoLTTdLwSP2mYIZg_rIA3NNfn";
  var FIELDS = "id,status,title,message,i18n,header_mode,hero_url,media_type,media_url,visible_from,visible_until,created_at";
  var HERO_DEFAULT = "img/hk/home-hero.jpg";
  var FALLBACK = "img/hk/push-icon-192.png";
  var LANGS = ["nl", "de", "en", "it", "tr", "es"];
  var rows = [];
  var failed = false;

  function lang() {
    var code = "nl";
    try { code = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return LANGS.indexOf(code) >= 0 ? code : "nl";
  }
  function tx(key) {
    var pack = (window.HK_DICT && window.HK_DICT[lang()]) || {};
    var nl = (window.HK_DICT && window.HK_DICT.nl) || {};
    return pack[key] || nl[key] || "";
  }
  function textFor(row, field) {
    var code = lang();
    var base = row[field] || "";
    if (code === "nl") return base;
    var map = row.i18n || {};
    if (field === "title") return (typeof map[code] === "string" && map[code]) || base;
    var sub = map[field];
    return (sub && typeof sub[code] === "string" && sub[code]) || base;
  }
  function running(row) {
    if (!row || row.status !== "active") return false;
    var now = Date.now();
    if (row.visible_from && now < Date.parse(row.visible_from)) return false;
    if (row.visible_until && now >= Date.parse(row.visible_until)) return false;
    return true;
  }
  function safeUrl(raw) {
    var text = String(raw || "").trim();
    if (!text || /^blob:/i.test(text)) return "";
    if (!/^[a-z][a-z0-9+.-]*:/i.test(text)) text = "https://" + text;
    try {
      var u = new window.URL(text, location.href);
      if (u.protocol !== "http:" && u.protocol !== "https:") return "";
      return u.href;
    } catch (e) { return ""; }
  }
  /* Same hero as pushbericht.html: own header uses hero_url, default uses the site hero, none shows no photo. */
  function heroPhoto(row) {
    var mode = row.header_mode || (row.hero_url ? "own" : "default");
    if (mode === "own") return safeUrl(row.hero_url);
    if (mode === "default") return HERO_DEFAULT;
    return "";
  }
  function picture(row) {
    if (row.media_type === "photo") {
      var uploaded = safeUrl(row.media_url);
      if (uploaded) return uploaded;
    }
    return heroPhoto(row) || FALLBACK;
  }
  function chev() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "chev");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.4");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("d", "M9 6l6 6-6 6");
    svg.appendChild(path);
    return svg;
  }
  function render() {
    var list = document.getElementById("actList");
    var empty = document.getElementById("actEmpty");
    if (!list || !empty) return;
    list.textContent = "";
    if (failed) {
      empty.hidden = false;
      empty.textContent = tx("loadFail");
      return;
    }
    var live = rows.filter(running);
    empty.hidden = live.length > 0;
    empty.textContent = tx("empty");
    live.forEach(function (row) {
      var a = document.createElement("a");
      a.className = "row";
      a.href = "pushbericht.html?id=" + encodeURIComponent(row.id);
      var img = document.createElement("img");
      img.alt = "";
      img.src = picture(row);
      var txt = document.createElement("span");
      txt.className = "txt";
      var strong = document.createElement("strong");
      strong.textContent = textFor(row, "title") || tx("title");
      var em = document.createElement("em");
      em.textContent = textFor(row, "message") || "";
      txt.appendChild(strong);
      if (em.textContent) txt.appendChild(em);
      a.appendChild(img);
      a.appendChild(txt);
      a.appendChild(chev());
      list.appendChild(a);
    });
  }
  function load() {
    if (!window.supabase || !window.supabase.createClient) { failed = true; render(); return; }
    var client = window.supabase.createClient(SUPA_URL, SUPA_KEY);
    client.from("offers").select(FIELDS).eq("status", "active").order("created_at", { ascending: false }).then(function (res) {
      if (res.error) { failed = true; render(); return; }
      failed = false;
      rows = res.data || [];
      render();
    }).catch(function () { failed = true; render(); });
  }
  document.addEventListener("hk-lang", render);
  render();
  load();
})();
