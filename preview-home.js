(function () {
  var input = document.getElementById("searchInput");
  var extras = document.getElementById("previewExtras");
  var quick = document.getElementById("previewQuick");
  var asides = document.querySelectorAll(".preview-aside");
  function sync() {
    var q = input ? String(input.value || "").trim() : "";
    var hide = q.length >= 2;
    if (extras) extras.hidden = hide;
    if (quick) quick.hidden = hide;
    asides.forEach(function (el) { el.hidden = hide; });
  }
  if (input) input.addEventListener("input", sync);
  var go = document.getElementById("previewSearchGo");
  if (go && input) {
    go.addEventListener("click", function () {
      input.focus();
      input.dispatchEvent(new Event("input"));
    });
  }
  var settings = document.getElementById("previewSettings");
  if (settings) {
    settings.addEventListener("click", function (e) {
      e.preventDefault();
      var btn = document.getElementById("langBtn");
      if (btn) btn.click();
    });
  }
})();
