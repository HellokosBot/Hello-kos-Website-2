/* Beheer: Aanbiedingen (offers) and push categories. Owner only (WB-61, step 1).
   Needs window.HK_BEHEER (the bridge that beheer.html sets up). Texts: keys of, pc and offersH in HK_DICT.
   Hooks used by beheer.html: HK_OFFERS.route(hash), HK_OFFERS.relang(). No public page and no push sending yet. */
(function () {
  "use strict";
  var B = window.HK_BEHEER;
  if (!B) return;

  var LANGS = ["nl", "de", "en", "it", "tr", "es"];
  var LANG_NAMES = { nl: "Nederlands", de: "Deutsch", en: "English", it: "Italiano", tr: "Türkçe", es: "Español" };
  var HERO_DEFAULT = "img/hk/home-hero.jpg";
  var MAX_PHOTOS = 6;
  var STATUSES = ["draft", "active", "archived"];
  var STATUS_KEY = { draft: "ofDraft", active: "ofActive", archived: "ofArchived" };

  var DICT = {
  "nl": {
    "offersH": "Aanbiedingen",
    "ofIntro": "Maak hier aanbiedingen en bewaar ze. Oude aanbiedingen blijven staan, zodat je ze later opnieuw kunt gebruiken.",
    "ofAdd": "+ Aanbieding toevoegen",
    "ofCatsBtn": "Categorieën voor meldingen",
    "ofBackList": "← Terug naar aanbiedingen",
    "ofShow": "Tonen",
    "ofAll": "Alle",
    "ofDraft": "Concept",
    "ofActive": "Actief",
    "ofArchived": "Gearchiveerd",
    "ofEmpty": "Er zijn nog geen aanbiedingen.",
    "ofMissing": "Let op: de database mist nog de tabellen voor aanbiedingen. Voer supabase/migration-014-aanbiedingen.sql uit. Tot die tijd kan niets bewaard worden.",
    "ofReuse": "Opnieuw gebruiken",
    "ofCopied": "Kopie gemaakt als concept. Pas hem aan en zet hem daarna op Actief.",
    "ofArchive": "Archiveren",
    "ofArchiveAsk": "Deze aanbieding archiveren? Hij blijft bewaard en je kunt hem later opnieuw gebruiken.",
    "ofArchivedMsg": "Gearchiveerd.",
    "ofNew": "Nieuwe aanbieding",
    "ofNoTitle": "(zonder titel)",
    "ofTitle": "Titel",
    "ofText": "Tekst",
    "ofStatus": "Status",
    "ofCatsH": "Categorieën",
    "ofCatsNone": "Er zijn nog geen categorieën met een naam. Geef ze eerst een naam bij Categorieën voor meldingen.",
    "ofPhotosH": "Foto’s",
    "ofPhotoAdd": "+ Foto toevoegen",
    "ofPhotoMax": "Maximaal 6 foto’s.",
    "ofHeroH": "Foto bovenaan",
    "ofHeroDefault": "Standaard: de foto van de homepage",
    "ofHeroOwn": "Eigen foto",
    "ofHeroHint": "Het Hello Kos-logo staat altijd bovenaan, ook bij een eigen foto.",
    "ofButtonsH": "Knoppen",
    "ofButtonsHint": "Een knop verschijnt alleen als je hem invult.",
    "ofPhone": "Telefoon (knop Bellen)",
    "ofReserve": "Link om te reserveren (knop Reserveren)",
    "ofWa": "WhatsApp-nummer",
    "ofPlace": "Naam van de plek (voor de route)",
    "ofCoords": "Coördinaten voor de route (Google)",
    "ofOpenLink": "Link openen",
    "ofBadPhone": "Dit is geen telefoonnummer.",
    "ofNeedTitle": "Vul een titel in.",
    "ofSave": "Aanbieding opslaan",
    "ofSavedNoI18n": "Opgeslagen. De vertaling is niet gelukt; de Nederlandse tekst blijft staan.",
    "ofPhotoFail": "Opgeslagen, maar een foto is niet gelukt. Probeer die foto nog een keer.",
    "ofSaveFail": "Opslaan lukt niet:",
    "ofSend": "Melding versturen",
    "ofSendLater": "Komt in een volgende stap. Dan kun je van hieruit deze aanbieding als melding versturen.",
    "ofLastSent": "Laatst verstuurd:",
    "ofNeverSent": "Nog niet verstuurd.",
    "ofCreated": "Gemaakt op",
    "pcH": "Categorieën voor meldingen",
    "pcIntro": "Dit zijn de keuzes die de toerist later bij meldingen krijgt. Een categorie zonder Nederlandse naam is verborgen voor bezoekers. Lege talen worden bij opslaan automatisch vertaald.",
    "pcSlot": "Plek {n}",
    "pcVisible": "Zichtbaar",
    "pcHidden": "Verborgen (geen naam)",
    "pcUp": "Omhoog",
    "pcDown": "Omlaag",
    "pcAdd": "+ Categorie toevoegen",
    "pcSave": "Categorieën opslaan",
    "pcSavedNoI18n": "Opgeslagen. Niet alle vertalingen zijn gelukt; vul die zelf in."
  },
  "de": {
    "offersH": "Angebote",
    "ofIntro": "Erstelle hier Angebote und speichere sie. Alte Angebote bleiben erhalten, damit du sie später erneut verwenden kannst.",
    "ofAdd": "+ Angebot hinzufügen",
    "ofCatsBtn": "Kategorien für Mitteilungen",
    "ofBackList": "← Zurück zu den Angeboten",
    "ofShow": "Anzeigen",
    "ofAll": "Alle",
    "ofDraft": "Entwurf",
    "ofActive": "Aktiv",
    "ofArchived": "Archiviert",
    "ofEmpty": "Es gibt noch keine Angebote.",
    "ofMissing": "Achtung: In der Datenbank fehlen noch die Tabellen für Angebote. Führe supabase/migration-014-aanbiedingen.sql aus. Bis dahin kann nichts gespeichert werden.",
    "ofReuse": "Erneut verwenden",
    "ofCopied": "Kopie als Entwurf erstellt. Passe sie an und setze sie dann auf Aktiv.",
    "ofArchive": "Archivieren",
    "ofArchiveAsk": "Dieses Angebot archivieren? Es bleibt gespeichert und du kannst es später erneut verwenden.",
    "ofArchivedMsg": "Archiviert.",
    "ofNew": "Neues Angebot",
    "ofNoTitle": "(ohne Titel)",
    "ofTitle": "Titel",
    "ofText": "Text",
    "ofStatus": "Status",
    "ofCatsH": "Kategorien",
    "ofCatsNone": "Es gibt noch keine Kategorien mit Namen. Gib ihnen zuerst einen Namen unter Kategorien für Mitteilungen.",
    "ofPhotosH": "Fotos",
    "ofPhotoAdd": "+ Foto hinzufügen",
    "ofPhotoMax": "Höchstens 6 Fotos.",
    "ofHeroH": "Foto oben",
    "ofHeroDefault": "Standard: das Foto der Startseite",
    "ofHeroOwn": "Eigenes Foto",
    "ofHeroHint": "Das Hello-Kos-Logo steht immer oben, auch bei einem eigenen Foto.",
    "ofButtonsH": "Schaltflächen",
    "ofButtonsHint": "Eine Schaltfläche erscheint nur, wenn du sie ausfüllst.",
    "ofPhone": "Telefon (Schaltfläche Anrufen)",
    "ofReserve": "Link zum Reservieren (Schaltfläche Reservieren)",
    "ofWa": "WhatsApp-Nummer",
    "ofPlace": "Name des Ortes (für die Route)",
    "ofCoords": "Koordinaten für die Route (Google)",
    "ofOpenLink": "Link öffnen",
    "ofBadPhone": "Das ist keine Telefonnummer.",
    "ofNeedTitle": "Gib einen Titel ein.",
    "ofSave": "Angebot speichern",
    "ofSavedNoI18n": "Gespeichert. Die Übersetzung hat nicht geklappt; der niederländische Text bleibt stehen.",
    "ofPhotoFail": "Gespeichert, aber ein Foto hat nicht geklappt. Versuche dieses Foto noch einmal.",
    "ofSaveFail": "Speichern klappt nicht:",
    "ofSend": "Mitteilung senden",
    "ofSendLater": "Kommt in einem späteren Schritt. Dann kannst du von hier aus dieses Angebot als Mitteilung senden.",
    "ofLastSent": "Zuletzt gesendet:",
    "ofNeverSent": "Noch nicht gesendet.",
    "ofCreated": "Erstellt am",
    "pcH": "Kategorien für Mitteilungen",
    "pcIntro": "Das sind die Auswahlmöglichkeiten, die Urlauber später bei den Mitteilungen bekommen. Eine Kategorie ohne niederländischen Namen ist für Besucher verborgen. Leere Sprachen werden beim Speichern automatisch übersetzt.",
    "pcSlot": "Platz {n}",
    "pcVisible": "Sichtbar",
    "pcHidden": "Verborgen (kein Name)",
    "pcUp": "Nach oben",
    "pcDown": "Nach unten",
    "pcAdd": "+ Kategorie hinzufügen",
    "pcSave": "Kategorien speichern",
    "pcSavedNoI18n": "Gespeichert. Nicht alle Übersetzungen haben geklappt; trage sie selbst ein."
  },
  "en": {
    "offersH": "Offers",
    "ofIntro": "Make offers here and keep them. Old offers stay saved so you can use them again later.",
    "ofAdd": "+ Add offer",
    "ofCatsBtn": "Categories for notifications",
    "ofBackList": "← Back to offers",
    "ofShow": "Show",
    "ofAll": "All",
    "ofDraft": "Draft",
    "ofActive": "Active",
    "ofArchived": "Archived",
    "ofEmpty": "There are no offers yet.",
    "ofMissing": "Note: the database does not have the tables for offers yet. Run supabase/migration-014-aanbiedingen.sql. Until then nothing can be saved.",
    "ofReuse": "Use again",
    "ofCopied": "Copy made as a draft. Change it, then set it to Active.",
    "ofArchive": "Archive",
    "ofArchiveAsk": "Archive this offer? It stays saved and you can use it again later.",
    "ofArchivedMsg": "Archived.",
    "ofNew": "New offer",
    "ofNoTitle": "(no title)",
    "ofTitle": "Title",
    "ofText": "Text",
    "ofStatus": "Status",
    "ofCatsH": "Categories",
    "ofCatsNone": "There are no categories with a name yet. Give them a name first under Categories for notifications.",
    "ofPhotosH": "Photos",
    "ofPhotoAdd": "+ Add photo",
    "ofPhotoMax": "Maximum 6 photos.",
    "ofHeroH": "Photo at the top",
    "ofHeroDefault": "Default: the homepage photo",
    "ofHeroOwn": "Own photo",
    "ofHeroHint": "The Hello Kos logo is always at the top, also with your own photo.",
    "ofButtonsH": "Buttons",
    "ofButtonsHint": "A button only appears if you fill it in.",
    "ofPhone": "Phone (Call button)",
    "ofReserve": "Link to reserve (Reserve button)",
    "ofWa": "WhatsApp number",
    "ofPlace": "Name of the place (for the route)",
    "ofCoords": "Coordinates for the route (Google)",
    "ofOpenLink": "Open link",
    "ofBadPhone": "This is not a phone number.",
    "ofNeedTitle": "Enter a title.",
    "ofSave": "Save offer",
    "ofSavedNoI18n": "Saved. The translation did not work; the Dutch text stays.",
    "ofPhotoFail": "Saved, but a photo did not work. Try that photo again.",
    "ofSaveFail": "Saving did not work:",
    "ofSend": "Send notification",
    "ofSendLater": "Coming in a later step. Then you can send this offer as a notification from here.",
    "ofLastSent": "Last sent:",
    "ofNeverSent": "Not sent yet.",
    "ofCreated": "Created on",
    "pcH": "Categories for notifications",
    "pcIntro": "These are the choices a tourist will get for notifications later. A category without a Dutch name is hidden from visitors. Empty languages are translated automatically when you save.",
    "pcSlot": "Slot {n}",
    "pcVisible": "Visible",
    "pcHidden": "Hidden (no name)",
    "pcUp": "Up",
    "pcDown": "Down",
    "pcAdd": "+ Add category",
    "pcSave": "Save categories",
    "pcSavedNoI18n": "Saved. Not all translations worked; fill those in yourself."
  },
  "it": {
    "offersH": "Offerte",
    "ofIntro": "Crea qui le offerte e conservale. Le vecchie offerte restano salvate, così puoi riutilizzarle in seguito.",
    "ofAdd": "+ Aggiungi offerta",
    "ofCatsBtn": "Categorie per le notifiche",
    "ofBackList": "← Torna alle offerte",
    "ofShow": "Mostra",
    "ofAll": "Tutte",
    "ofDraft": "Bozza",
    "ofActive": "Attiva",
    "ofArchived": "Archiviata",
    "ofEmpty": "Non ci sono ancora offerte.",
    "ofMissing": "Attenzione: nel database mancano ancora le tabelle per le offerte. Esegui supabase/migration-014-aanbiedingen.sql. Fino ad allora non si può salvare nulla.",
    "ofReuse": "Riutilizza",
    "ofCopied": "Copia creata come bozza. Modificala e poi impostala su Attiva.",
    "ofArchive": "Archivia",
    "ofArchiveAsk": "Archiviare questa offerta? Resta salvata e potrai riutilizzarla in seguito.",
    "ofArchivedMsg": "Archiviata.",
    "ofNew": "Nuova offerta",
    "ofNoTitle": "(senza titolo)",
    "ofTitle": "Titolo",
    "ofText": "Testo",
    "ofStatus": "Stato",
    "ofCatsH": "Categorie",
    "ofCatsNone": "Non ci sono ancora categorie con un nome. Dai prima un nome alle categorie in Categorie per le notifiche.",
    "ofPhotosH": "Foto",
    "ofPhotoAdd": "+ Aggiungi foto",
    "ofPhotoMax": "Massimo 6 foto.",
    "ofHeroH": "Foto in alto",
    "ofHeroDefault": "Predefinita: la foto della home",
    "ofHeroOwn": "Foto propria",
    "ofHeroHint": "Il logo Hello Kos è sempre in alto, anche con una foto propria.",
    "ofButtonsH": "Pulsanti",
    "ofButtonsHint": "Un pulsante compare solo se lo compili.",
    "ofPhone": "Telefono (pulsante Chiama)",
    "ofReserve": "Link per prenotare (pulsante Prenota)",
    "ofWa": "Numero WhatsApp",
    "ofPlace": "Nome del luogo (per il percorso)",
    "ofCoords": "Coordinate per il percorso (Google)",
    "ofOpenLink": "Apri il link",
    "ofBadPhone": "Questo non è un numero di telefono.",
    "ofNeedTitle": "Inserisci un titolo.",
    "ofSave": "Salva offerta",
    "ofSavedNoI18n": "Salvato. La traduzione non è riuscita; resta il testo olandese.",
    "ofPhotoFail": "Salvato, ma una foto non è riuscita. Riprova con quella foto.",
    "ofSaveFail": "Il salvataggio non è riuscito:",
    "ofSend": "Invia notifica",
    "ofSendLater": "Arriva in un passaggio successivo. Allora potrai inviare da qui questa offerta come notifica.",
    "ofLastSent": "Ultimo invio:",
    "ofNeverSent": "Non ancora inviata.",
    "ofCreated": "Creata il",
    "pcH": "Categorie per le notifiche",
    "pcIntro": "Queste sono le scelte che il turista avrà in seguito per le notifiche. Una categoria senza nome olandese è nascosta ai visitatori. Le lingue vuote vengono tradotte automaticamente al salvataggio.",
    "pcSlot": "Posto {n}",
    "pcVisible": "Visibile",
    "pcHidden": "Nascosta (senza nome)",
    "pcUp": "Su",
    "pcDown": "Giù",
    "pcAdd": "+ Aggiungi categoria",
    "pcSave": "Salva categorie",
    "pcSavedNoI18n": "Salvato. Non tutte le traduzioni sono riuscite; compilale tu."
  },
  "tr": {
    "offersH": "Teklifler",
    "ofIntro": "Teklifleri burada hazırla ve sakla. Eski teklifler kayıtlı kalır, böylece sonra yeniden kullanabilirsin.",
    "ofAdd": "+ Teklif ekle",
    "ofCatsBtn": "Bildirim kategorileri",
    "ofBackList": "← Tekliflere dön",
    "ofShow": "Göster",
    "ofAll": "Tümü",
    "ofDraft": "Taslak",
    "ofActive": "Etkin",
    "ofArchived": "Arşivlendi",
    "ofEmpty": "Henüz teklif yok.",
    "ofMissing": "Dikkat: veritabanında teklif tabloları henüz yok. supabase/migration-014-aanbiedingen.sql dosyasını çalıştır. O zamana kadar hiçbir şey kaydedilemez.",
    "ofReuse": "Yeniden kullan",
    "ofCopied": "Kopya taslak olarak oluşturuldu. Düzenle, sonra Etkin yap.",
    "ofArchive": "Arşivle",
    "ofArchiveAsk": "Bu teklif arşivlensin mi? Kayıtlı kalır ve sonra yeniden kullanabilirsin.",
    "ofArchivedMsg": "Arşivlendi.",
    "ofNew": "Yeni teklif",
    "ofNoTitle": "(başlıksız)",
    "ofTitle": "Başlık",
    "ofText": "Metin",
    "ofStatus": "Durum",
    "ofCatsH": "Kategoriler",
    "ofCatsNone": "Henüz adı olan kategori yok. Önce Bildirim kategorileri bölümünde onlara ad ver.",
    "ofPhotosH": "Fotoğraflar",
    "ofPhotoAdd": "+ Fotoğraf ekle",
    "ofPhotoMax": "En fazla 6 fotoğraf.",
    "ofHeroH": "Üstteki fotoğraf",
    "ofHeroDefault": "Varsayılan: ana sayfanın fotoğrafı",
    "ofHeroOwn": "Kendi fotoğrafın",
    "ofHeroHint": "Hello Kos logosu her zaman en üsttedir, kendi fotoğrafınla da.",
    "ofButtonsH": "Düğmeler",
    "ofButtonsHint": "Bir düğme yalnızca doldurursan görünür.",
    "ofPhone": "Telefon (Ara düğmesi)",
    "ofReserve": "Rezervasyon bağlantısı (Rezervasyon düğmesi)",
    "ofWa": "WhatsApp numarası",
    "ofPlace": "Yerin adı (yol tarifi için)",
    "ofCoords": "Yol tarifi için koordinatlar (Google)",
    "ofOpenLink": "Bağlantıyı aç",
    "ofBadPhone": "Bu bir telefon numarası değil.",
    "ofNeedTitle": "Bir başlık yaz.",
    "ofSave": "Teklifi kaydet",
    "ofSavedNoI18n": "Kaydedildi. Çeviri olmadı; Felemenkçe metin kalıyor.",
    "ofPhotoFail": "Kaydedildi, ama bir fotoğraf olmadı. O fotoğrafı yeniden dene.",
    "ofSaveFail": "Kaydetme olmadı:",
    "ofSend": "Bildirim gönder",
    "ofSendLater": "Sonraki bir adımda gelecek. O zaman bu teklifi buradan bildirim olarak gönderebilirsin.",
    "ofLastSent": "Son gönderim:",
    "ofNeverSent": "Henüz gönderilmedi.",
    "ofCreated": "Oluşturulma tarihi",
    "pcH": "Bildirim kategorileri",
    "pcIntro": "Bunlar turistin ileride bildirimler için alacağı seçeneklerdir. Felemenkçe adı olmayan bir kategori ziyaretçilerden gizlenir. Boş diller kaydederken otomatik çevrilir.",
    "pcSlot": "Yer {n}",
    "pcVisible": "Görünür",
    "pcHidden": "Gizli (adı yok)",
    "pcUp": "Yukarı",
    "pcDown": "Aşağı",
    "pcAdd": "+ Kategori ekle",
    "pcSave": "Kategorileri kaydet",
    "pcSavedNoI18n": "Kaydedildi. Tüm çeviriler olmadı; onları kendin yaz."
  },
  "es": {
    "offersH": "Ofertas",
    "ofIntro": "Crea aquí ofertas y guárdalas. Las ofertas antiguas se conservan para que puedas usarlas de nuevo más adelante.",
    "ofAdd": "+ Añadir oferta",
    "ofCatsBtn": "Categorías para notificaciones",
    "ofBackList": "← Volver a las ofertas",
    "ofShow": "Mostrar",
    "ofAll": "Todas",
    "ofDraft": "Borrador",
    "ofActive": "Activa",
    "ofArchived": "Archivada",
    "ofEmpty": "Todavía no hay ofertas.",
    "ofMissing": "Atención: a la base de datos aún le faltan las tablas de ofertas. Ejecuta supabase/migration-014-aanbiedingen.sql. Hasta entonces no se puede guardar nada.",
    "ofReuse": "Usar de nuevo",
    "ofCopied": "Copia creada como borrador. Modifícala y luego ponla en Activa.",
    "ofArchive": "Archivar",
    "ofArchiveAsk": "¿Archivar esta oferta? Se conserva y podrás usarla de nuevo más adelante.",
    "ofArchivedMsg": "Archivada.",
    "ofNew": "Nueva oferta",
    "ofNoTitle": "(sin título)",
    "ofTitle": "Título",
    "ofText": "Texto",
    "ofStatus": "Estado",
    "ofCatsH": "Categorías",
    "ofCatsNone": "Todavía no hay categorías con nombre. Ponles primero un nombre en Categorías para notificaciones.",
    "ofPhotosH": "Fotos",
    "ofPhotoAdd": "+ Añadir foto",
    "ofPhotoMax": "Máximo 6 fotos.",
    "ofHeroH": "Foto arriba",
    "ofHeroDefault": "Predeterminada: la foto de la página de inicio",
    "ofHeroOwn": "Foto propia",
    "ofHeroHint": "El logotipo de Hello Kos siempre está arriba, también con una foto propia.",
    "ofButtonsH": "Botones",
    "ofButtonsHint": "Un botón solo aparece si lo rellenas.",
    "ofPhone": "Teléfono (botón Llamar)",
    "ofReserve": "Enlace para reservar (botón Reservar)",
    "ofWa": "Número de WhatsApp",
    "ofPlace": "Nombre del lugar (para la ruta)",
    "ofCoords": "Coordenadas para la ruta (Google)",
    "ofOpenLink": "Abrir enlace",
    "ofBadPhone": "Esto no es un número de teléfono.",
    "ofNeedTitle": "Escribe un título.",
    "ofSave": "Guardar oferta",
    "ofSavedNoI18n": "Guardado. La traducción no ha funcionado; se queda el texto en neerlandés.",
    "ofPhotoFail": "Guardado, pero una foto no ha funcionado. Prueba esa foto otra vez.",
    "ofSaveFail": "No se ha podido guardar:",
    "ofSend": "Enviar notificación",
    "ofSendLater": "Llegará en un paso posterior. Entonces podrás enviar desde aquí esta oferta como notificación.",
    "ofLastSent": "Último envío:",
    "ofNeverSent": "Aún no enviada.",
    "ofCreated": "Creada el",
    "pcH": "Categorías para notificaciones",
    "pcIntro": "Estas son las opciones que el turista tendrá más adelante para las notificaciones. Una categoría sin nombre en neerlandés queda oculta para los visitantes. Los idiomas vacíos se traducen automáticamente al guardar.",
    "pcSlot": "Lugar {n}",
    "pcVisible": "Visible",
    "pcHidden": "Oculta (sin nombre)",
    "pcUp": "Arriba",
    "pcDown": "Abajo",
    "pcAdd": "+ Añadir categoría",
    "pcSave": "Guardar categorías",
    "pcSavedNoI18n": "Guardado. No todas las traducciones han funcionado; rellénalas tú."
  }
};
  Object.keys(DICT).forEach(function (code) {
    if (window.HK_DICT && window.HK_DICT[code]) Object.assign(window.HK_DICT[code], DICT[code]);
  });

  function t() { return B.t(); }
  function tx(key) { return t()[key] || (window.HK_DICT.nl && window.HK_DICT.nl[key]) || ""; }
  function client() { return B.client(); }
  function $(id) { return document.getElementById(id); }
  function icon(name) { return (window.HK_ADMIN_ICONS || {})[name] || ""; }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function i18nNode(tag, key, cls) {
    var node = el(tag, cls, tx(key));
    node.setAttribute("data-i18n", key);
    return node;
  }
  function miniButton(key, cls, handler) {
    var b = el("button", "btn-mini" + (cls ? " " + cls : ""));
    b.type = "button";
    b.appendChild(i18nNode("span", key));
    b.addEventListener("click", function (event) { event.stopPropagation(); handler(event); });
    return b;
  }
  function uuid() {
    try { if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID(); } catch (e) {}
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }
  function trim(value) { return String(value == null ? "" : value).trim(); }

  // A message line that stays translated when the language changes.
  function say(id, key, ok, detail) {
    var node = $(id);
    if (!node) return;
    if (!key && !detail) { node.hidden = true; node.textContent = ""; node.dataset.key = ""; node.dataset.detail = ""; return; }
    node.hidden = false;
    node.className = "msg " + (ok ? "ok" : "bad");
    node.textContent = ((key ? tx(key) : "") + (key && detail ? " " : "") + (detail || "")).trim();
    node.dataset.key = key || "";
    node.dataset.detail = detail || "";
    node.dataset.ok = ok ? "1" : "0";
    try { node.scrollIntoView({ block: "nearest" }); } catch (e) {}
  }
  function resay(id) {
    var node = $(id);
    if (node && !node.hidden && (node.dataset.key || node.dataset.detail)) say(id, node.dataset.key, node.dataset.ok === "1", node.dataset.detail);
  }
  function fieldError(input, text) {
    input.classList.add("bad-field");
    var note = el("span", "field-error", text);
    note.setAttribute("data-of-error", "1");
    if (input.parentNode) input.parentNode.appendChild(note);
  }
  function clearErrors(root) {
    Array.prototype.forEach.call(root.querySelectorAll(".bad-field"), function (n) { n.classList.remove("bad-field"); });
    Array.prototype.forEach.call(root.querySelectorAll("[data-of-error]"), function (n) { n.parentNode.removeChild(n); });
  }

  function catName(row) {
    var names = (row && row.names) || {};
    return trim(names[B.lang()]) || trim(names.nl);
  }
  function isNamed(row) { return !!trim(row && row.names && row.names.nl); }
  function fmtDate(value) {
    if (!value) return "";
    try {
      var code = B.lang();
      return new Date(value).toLocaleDateString(code === "nl" ? "nl-NL" : code, { day: "numeric", month: "short", year: "numeric" });
    } catch (e) { return String(value).slice(0, 10); }
  }
  function isMissingTable(err) { return !!err && B.isMissingTable(err); }

  // ------------------------------------------------------------------ DOM
  function build() {
    var main = document.querySelector("main.main");
    if (!main || $("view-offers")) return;
    var host = document.createElement("div");
    host.innerHTML =
      '<section class="panel" id="view-offers" hidden>' +
        '<button class="btn-wide" type="button" id="of-back"><span data-i18n="backBeheer">Terug naar beheerstartpagina</span></button>' +
        '<h2 data-i18n="offersH">Aanbiedingen</h2>' +
        '<p class="note" data-i18n="ofIntro"></p>' +
        '<p class="notice" id="of-missing" hidden data-i18n="ofMissing"></p>' +
        '<div class="of-toolbar">' +
          '<button class="btn-wide primary" type="button" id="of-add"><span data-i18n="ofAdd">+ Aanbieding toevoegen</span></button>' +
          '<button class="btn-wide" type="button" id="of-cats"><span data-i18n="ofCatsBtn">Categorieën voor meldingen</span></button>' +
        '</div>' +
        '<div class="form of-filter"><label><span data-i18n="ofShow">Tonen</span><select id="of-filter"></select></label></div>' +
        '<p class="msg" id="of-listmsg" hidden></p>' +
        '<ul class="list" id="of-list"></ul>' +
        '<p class="note" id="of-empty" hidden data-i18n="ofEmpty"></p>' +
      '</section>' +
      '<section class="panel" id="view-offer" hidden>' +
        '<p class="msg" id="of-msg" hidden></p>' +
        '<form class="form" id="of-form" novalidate>' +
          '<button class="btn-wide" type="button" id="of-back2"><span data-i18n="ofBackList">← Terug naar aanbiedingen</span></button>' +
          '<p class="notice" id="of-form-missing" hidden data-i18n="ofMissing"></p>' +
          '<h2 id="of-heading"></h2>' +
          '<div class="card-block">' +
            '<label><span data-i18n="ofTitle">Titel</span><input id="of-title" maxlength="120" autocomplete="off"></label>' +
            '<label><span data-i18n="ofText">Tekst</span><textarea id="of-body"></textarea></label>' +
            '<label><span data-i18n="ofStatus">Status</span><select id="of-status"></select></label>' +
            '<p class="of-hint-box" id="of-created" hidden></p>' +
          '</div>' +
          '<div class="card-block blue">' +
            '<h3 data-i18n="ofCatsH">Categorieën</h3>' +
            '<div class="of-checks" id="of-cats-box"></div>' +
            '<p class="note" id="of-cats-none" hidden data-i18n="ofCatsNone"></p>' +
          '</div>' +
          '<div class="card-block">' +
            '<h3 data-i18n="ofPhotosH">Foto’s</h3>' +
            '<div class="of-photos" id="of-photos"></div>' +
            '<button class="btn-wide" type="button" id="of-photo-add"><span data-i18n="ofPhotoAdd">+ Foto toevoegen</span></button>' +
            '<p class="hint" data-i18n="ofPhotoMax">Maximaal 6 foto’s.</p>' +
            '<p class="local-msg" id="of-photo-msg" hidden></p>' +
            '<input class="file-input" id="of-photo-file" type="file" accept="image/*,.heic,.heif">' +
          '</div>' +
          '<div class="card-block">' +
            '<h3 data-i18n="ofHeroH">Foto bovenaan</h3>' +
            '<img class="of-hero-preview" id="of-hero-preview" alt="">' +
            '<label class="check"><input type="radio" name="of-hero" value="default"> <span data-i18n="ofHeroDefault">Standaard: de foto van de homepage</span></label>' +
            '<label class="check"><input type="radio" name="of-hero" value="own"> <span data-i18n="ofHeroOwn">Eigen foto</span></label>' +
            '<button class="btn-wide" type="button" id="of-hero-pick" hidden><span data-i18n="pickPhoto">Foto kiezen</span></button>' +
            '<p class="hint" data-i18n="ofHeroHint"></p>' +
            '<input class="file-input" id="of-hero-file" type="file" accept="image/*,.heic,.heif">' +
          '</div>' +
          '<div class="card-block gold">' +
            '<h3 data-i18n="ofButtonsH">Knoppen</h3>' +
            '<p class="hint" data-i18n="ofButtonsHint"></p>' +
            '<label><span data-i18n="ofPhone">Telefoon</span><input id="of-phone" type="text" inputmode="tel" data-i18n="phoneHint" placeholder="Vergeet de +30 niet"></label>' +
            '<div class="btn-logo-row"><button class="btn-logo call" type="button" id="of-call"></button></div>' +
            '<div class="url-row"><label><span data-i18n="ofReserve">Link om te reserveren</span><input id="of-reserve" type="text" inputmode="url" autocapitalize="off" placeholder="https://"></label>' +
              '<button class="btn-logo open" type="button" id="of-reserve-open"></button></div>' +
            '<label><span data-i18n="ofWa">WhatsApp-nummer</span><input id="of-wa" type="text" inputmode="tel" data-i18n="phoneHint" placeholder="Vergeet de +30 niet"></label>' +
            '<div class="btn-logo-row"><button class="btn-logo wa" type="button" id="of-wa-open"></button></div>' +
            '<label><span data-i18n="ofPlace">Naam van de plek</span><input id="of-place" maxlength="120" autocomplete="off"></label>' +
            '<label><span data-i18n="ofCoords">Coördinaten voor de route (Google)</span><span class="hint" data-i18n="coordsHint">Bijvoorbeeld 36.8932, 27.2877</span><input id="of-coords" inputmode="text" autocomplete="off"></label>' +
            '<div class="btn-logo-row"><button class="btn-logo gmaps" type="button" id="of-gmaps"></button><button class="btn-logo apple" type="button" id="of-apple"></button></div>' +
          '</div>' +
          '<div class="card-block plain">' +
            '<button class="btn-wide of-send" type="button" id="of-send" disabled><span data-i18n="ofSend">Melding versturen</span></button>' +
            '<p class="of-hint-box" data-i18n="ofSendLater"></p>' +
            '<p class="of-hint-box" id="of-sentinfo"></p>' +
          '</div>' +
          '<button class="btn" type="submit" id="of-save" data-i18n="ofSave">Aanbieding opslaan</button>' +
          '<div class="of-actions">' +
            '<button class="btn-wide" type="button" id="of-reuse" hidden><span data-i18n="ofReuse">Opnieuw gebruiken</span></button>' +
            '<button class="btn-wide danger" type="button" id="of-archive" hidden><span data-i18n="ofArchive">Archiveren</span></button>' +
          '</div>' +
        '</form>' +
      '</section>' +
      '<section class="panel" id="view-pcats" hidden>' +
        '<button class="btn-wide" type="button" id="pc-back"><span data-i18n="ofBackList">← Terug naar aanbiedingen</span></button>' +
        '<h2 data-i18n="pcH">Categorieën voor meldingen</h2>' +
        '<p class="note" data-i18n="pcIntro"></p>' +
        '<p class="notice" id="pc-missing" hidden data-i18n="ofMissing"></p>' +
        '<p class="msg" id="pc-msg" hidden></p>' +
        '<div class="form" id="pc-list"></div>' +
        '<button class="btn-wide" type="button" id="pc-add"><span data-i18n="pcAdd">+ Categorie toevoegen</span></button>' +
        '<button class="btn" type="button" id="pc-save" data-i18n="pcSave">Categorieën opslaan</button>' +
      '</section>';
    while (host.firstChild) main.appendChild(host.firstChild);
    // Logo buttons (label + icon) are filled by script, like on the verhuurder form.
    function logo(id, svg, key) {
      var b = $(id);
      b.innerHTML = icon(svg) + '<span data-i18n="' + key + '"></span>';
      b.querySelector("span").textContent = tx(key);
    }
    logo("of-call", "call", "btnCall");
    logo("of-reserve-open", "open", "ofOpenLink");
    logo("of-wa-open", "wa", "btnWa");
    logo("of-gmaps", "gmaps", "openMaps");
    logo("of-apple", "apple", "openApple");
    ["view-offers", "view-offer", "view-pcats"].forEach(function (id) {
      Array.prototype.forEach.call($(id).querySelectorAll("[data-i18n]"), function (node) {
        var value = tx(node.getAttribute("data-i18n"));
        if (!value) return;
        if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") node.placeholder = value;
        else node.textContent = value;
      });
    });
    window.HK_ADMIN_UI.plainInputs($("of-form"));
    bind();
  }

  // ------------------------------------------------------------------ data
  var cats = [];
  var catsMissing = false;
  var offers = [];
  var links = [];
  var filter = "all";
  var cur = null;
  var flash = "";
  var token = 0;

  function loadCats() {
    return client().from("push_categories").select("*").order("sort_order").order("created_at").then(function (res) {
      if (res.error) {
        catsMissing = isMissingTable(res.error);
        if (!catsMissing) throw res.error;
        cats = [];
        return cats;
      }
      catsMissing = false;
      cats = res.data || [];
      return cats;
    });
  }

  // ------------------------------------------------------------------ list
  function fillFilter() {
    var sel = $("of-filter");
    sel.textContent = "";
    [["all", "ofAll"], ["draft", "ofDraft"], ["active", "ofActive"], ["archived", "ofArchived"]].forEach(function (pair) {
      var opt = el("option", "", tx(pair[1]));
      opt.value = pair[0];
      sel.appendChild(opt);
    });
    sel.value = filter;
  }
  function openList() {
    B.show("offers");
    fillFilter();
    say("of-listmsg", "", false);
    $("of-missing").hidden = true;
    var my = ++token;
    Promise.all([
      loadCats(),
      client().from("offers").select("*").order("created_at", { ascending: false }),
      client().from("offer_categories").select("offer_id, category_id")
    ]).then(function (all) {
      if (my !== token) return;
      var o = all[1], l = all[2];
      if (o.error && isMissingTable(o.error)) { offers = []; links = []; $("of-missing").hidden = false; renderList(); return; }
      if (o.error) throw o.error;
      offers = o.data || [];
      links = (l && !l.error && l.data) || [];
      $("of-missing").hidden = !catsMissing;
      renderList();
    }).catch(function (err) {
      if (my !== token) return;
      say("of-listmsg", "loadFail", false, B.errText(err));
    });
  }
  function offerCatNames(id) {
    var names = [];
    links.forEach(function (link) {
      if (link.offer_id !== id) return;
      cats.forEach(function (c) { if (c.id === link.category_id && isNamed(c)) names.push(catName(c)); });
    });
    return names;
  }
  function renderList() {
    var list = $("of-list");
    list.textContent = "";
    var shown = 0;
    offers.forEach(function (row) {
      if (filter !== "all" && row.status !== filter) return;
      shown += 1;
      var li = el("li", "row");
      li.tabIndex = 0;
      var top = el("div", "top");
      top.appendChild(el("span", "name", trim(row.title) || tx("ofNoTitle")));
      top.appendChild(el("span", row.status === "active" ? "on" : (row.status === "draft" ? "of-status-draft" : "off"), tx(STATUS_KEY[row.status] || "ofDraft")));
      li.appendChild(top);
      var metaParts = [fmtDate(row.created_at)];
      var names = offerCatNames(row.id);
      if (names.length) metaParts.push(names.join(", "));
      li.appendChild(el("span", "meta", metaParts.filter(Boolean).join(" · ")));
      var acts = el("div", "cb-actions");
      acts.appendChild(miniButton("ofReuse", "", function () { reuse(row); }));
      if (row.status !== "archived") acts.appendChild(miniButton("ofArchive", "danger", function () { archive(row.id, true); }));
      li.appendChild(acts);
      function open() { B.go("aanbiedingen/" + row.id); }
      li.addEventListener("click", open);
      li.addEventListener("keydown", function (event) { if (event.key === "Enter") open(); });
      list.appendChild(li);
    });
    $("of-empty").hidden = shown > 0 || !$("of-missing").hidden;
  }
  function archive(id, fromList) {
    if (!window.confirm(tx("ofArchiveAsk"))) return;
    client().from("offers").update({ status: "archived", updated_at: new Date().toISOString() }).eq("id", id).then(function (res) {
      if (res.error) { say(fromList ? "of-listmsg" : "of-msg", "ofSaveFail", false, B.errText(res.error)); return; }
      flash = "ofArchivedMsg";
      if (fromList) { openList(); say("of-listmsg", "ofArchivedMsg", true); }
      else B.go("aanbiedingen");
    });
  }

  // "Opnieuw gebruiken": a copy as a new draft; the old offer stays as it is.
  function reuse(row) {
    var newId = uuid();
    var copy = {
      id: newId, supplier_id: row.supplier_id || null, status: "draft",
      title: row.title || "", body: row.body || null, i18n: row.i18n || null,
      photos: row.photos || [], hero_url: row.hero_url || null,
      phone: row.phone || null, reserve_url: row.reserve_url || null, whatsapp: row.whatsapp || null,
      place_name: row.place_name || null, lat: row.lat == null ? null : row.lat, lng: row.lng == null ? null : row.lng,
      copied_from: row.id, last_sent_at: null
    };
    client().from("offers").insert(copy).then(function (res) {
      if (res.error) { throw res.error; }
      return client().from("offer_categories").select("category_id").eq("offer_id", row.id);
    }).then(function (res) {
      var ids = (res && !res.error && res.data) || [];
      if (!ids.length) return;
      return client().from("offer_categories").insert(ids.map(function (r) { return { offer_id: newId, category_id: r.category_id }; }));
    }).then(function () {
      flash = "ofCopied";
      B.go("aanbiedingen/" + newId);
    }).catch(function (err) {
      var id = $("view-offers").hidden ? "of-msg" : "of-listmsg";
      say(id, "ofSaveFail", false, B.errText(err));
    });
  }

  // ------------------------------------------------------------------ offer form
  function blankOffer() {
    return { id: uuid(), isNew: true, row: null, photos: [], hero: { mode: "default", url: "", blob: null, preview: "" }, catIds: [], i18n: null, status: "draft" };
  }
  function openOffer(id) {
    B.show("offer");
    say("of-msg", "", false);
    clearErrors($("of-form"));
    $("of-form-missing").hidden = true;
    var my = ++token;
    if (id === "new") { cur = blankOffer(); fillForm(); return; }
    cur = null;
    Promise.all([
      loadCats(),
      client().from("offers").select("*").eq("id", id).maybeSingle(),
      client().from("offer_categories").select("category_id").eq("offer_id", id)
    ]).then(function (all) {
      if (my !== token) return;
      var o = all[1];
      if (o.error && isMissingTable(o.error)) { cur = blankOffer(); fillForm(); $("of-form-missing").hidden = false; return; }
      if (o.error) throw o.error;
      if (!o.data) { B.go("aanbiedingen", { replace: true }); return; }
      var row = o.data;
      var photos = Array.isArray(row.photos) ? row.photos : [];
      cur = {
        id: row.id, isNew: false, row: row, status: row.status,
        photos: photos.map(function (url) { return { uid: uuid(), url: url, blob: null, preview: "" }; }),
        hero: { mode: row.hero_url ? "own" : "default", url: row.hero_url || "", blob: null, preview: "" },
        catIds: ((all[2] && !all[2].error && all[2].data) || []).map(function (r) { return r.category_id; }),
        i18n: row.i18n || null
      };
      fillForm();
    }).catch(function (err) {
      if (my !== token) return;
      B.show("offers");
      say("of-listmsg", "loadFail", false, B.errText(err));
    });
  }
  function fillStatusOptions() {
    var sel = $("of-status");
    var keep = sel.value || (cur && cur.status) || "draft";
    sel.textContent = "";
    STATUSES.forEach(function (s) {
      var opt = el("option", "", tx(STATUS_KEY[s]));
      opt.value = s;
      sel.appendChild(opt);
    });
    sel.value = keep;
  }
  function renderCatChecks() {
    var box = $("of-cats-box");
    var checked = {};
    Array.prototype.forEach.call(box.querySelectorAll("input[type=checkbox]"), function (cb) { if (cb.checked) checked[cb.value] = true; });
    var first = !box.childElementCount;
    box.textContent = "";
    var named = cats.filter(isNamed);
    named.forEach(function (c) {
      var label = el("label", "check");
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.value = c.id;
      cb.checked = first ? (cur.catIds.indexOf(c.id) >= 0) : !!checked[c.id];
      label.appendChild(cb);
      label.appendChild(el("span", "", " " + catName(c)));
      box.appendChild(label);
    });
    $("of-cats-none").hidden = named.length > 0;
  }
  function renderPhotos() {
    var box = $("of-photos");
    box.textContent = "";
    cur.photos.forEach(function (p) {
      var wrap = el("div", "of-photo");
      var img = document.createElement("img");
      img.alt = "";
      img.src = p.preview || p.url;
      wrap.appendChild(img);
      wrap.appendChild(miniButton("photoRemove", "danger", function () {
        cur.photos = cur.photos.filter(function (x) { return x !== p; });
        renderPhotos();
      }));
      box.appendChild(wrap);
    });
    $("of-photo-add").hidden = cur.photos.length >= MAX_PHOTOS;
  }
  function renderHero() {
    var own = cur.hero.mode === "own";
    Array.prototype.forEach.call(document.querySelectorAll('input[name="of-hero"]'), function (r) { r.checked = r.value === cur.hero.mode; });
    $("of-hero-pick").hidden = !own;
    $("of-hero-preview").src = own && (cur.hero.preview || cur.hero.url) ? (cur.hero.preview || cur.hero.url) : HERO_DEFAULT;
  }
  function renderSentInfo() {
    var row = cur && cur.row;
    $("of-sentinfo").textContent = row && row.last_sent_at ? tx("ofLastSent") + " " + fmtDate(row.last_sent_at) : tx("ofNeverSent");
    var made = $("of-created");
    if (row && row.created_at) { made.hidden = false; made.textContent = tx("ofCreated") + " " + fmtDate(row.created_at); }
    else made.hidden = true;
    $("of-heading").textContent = cur && cur.isNew ? tx("ofNew") : (trim(cur && cur.row && cur.row.title) || tx("ofNoTitle"));
  }
  function fillForm() {
    var row = cur.row || {};
    $("of-title").value = row.title || "";
    $("of-body").value = row.body || "";
    $("of-status").textContent = "";
    fillStatusOptions();
    $("of-status").value = cur.status || "draft";
    $("of-cats-box").textContent = "";
    renderCatChecks();
    renderPhotos();
    renderHero();
    $("of-phone").value = row.phone || "";
    $("of-reserve").value = row.reserve_url || "";
    $("of-wa").value = row.whatsapp || "";
    $("of-place").value = row.place_name || "";
    $("of-coords").value = row.lat != null && row.lng != null ? row.lat + ", " + row.lng : "";
    $("of-reuse").hidden = cur.isNew;
    $("of-archive").hidden = cur.isNew || cur.status === "archived";
    renderSentInfo();
    if (catsMissing) $("of-form-missing").hidden = false;
    if (flash) { say("of-msg", flash, true); flash = ""; }
  }

  function pickInto(fileInput, handler) {
    var file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    B.resizePhoto(file).then(handler, function () { localMsg("of-photo-msg", "photoType", false); });
  }
  function localMsg(id, key, ok) {
    var node = $(id);
    if (!node) return;
    if (!key) { node.hidden = true; node.textContent = ""; return; }
    node.hidden = false;
    node.className = "local-msg " + (ok ? "ok" : "bad");
    node.textContent = tx(key);
  }
  function uploadBlob(path, blob) {
    var jpeg = B.jpegFile(blob, "photo.jpg");
    var bucket = client().storage.from("rental-photos");
    return bucket.upload(path, jpeg, { contentType: "image/jpeg", upsert: false }).then(function (up) {
      if (up.error) throw up.error;
      return bucket.getPublicUrl(path).data.publicUrl;
    });
  }

  function readForm() {
    var form = $("of-form");
    clearErrors(form);
    var problems = 0;
    function bad(input, text) { fieldError(input, text); problems += 1; }
    var title = trim($("of-title").value);
    if (!title) bad($("of-title"), tx("ofNeedTitle"));
    var phone = trim($("of-phone").value);
    if (phone && !B.phoneParts(phone).digits) bad($("of-phone"), tx("ofBadPhone"));
    var wa = trim($("of-wa").value);
    if (wa) {
      var parts = B.phoneParts(wa);
      if (!parts.digits) bad($("of-wa"), tx("ofBadPhone"));
      else if (!parts.intl) bad($("of-wa"), tx("needIntl"));
    }
    var reserveRaw = trim($("of-reserve").value);
    var reserve = reserveRaw ? B.cleanUrl(reserveRaw) : "";
    if (reserveRaw && !reserve) bad($("of-reserve"), tx("badUrl"));
    var coords = B.parseCoords($("of-coords").value);
    if (coords.error) bad($("of-coords"), tx("badCoords"));
    if (problems) return null;
    return {
      title: title, body: trim($("of-body").value), status: $("of-status").value || "draft",
      phone: phone || null, reserve_url: reserve || null, whatsapp: wa || null,
      place_name: trim($("of-place").value) || null,
      lat: coords.empty ? null : coords.lat, lng: coords.empty ? null : coords.lng
    };
  }

  function saveOffer(event) {
    event.preventDefault();
    if (!cur) return;
    var data = readForm();
    if (!data) { var first = $("of-form").querySelector(".bad-field"); if (first) first.scrollIntoView({ block: "center" }); return; }
    var btn = $("of-save");
    btn.disabled = true;
    btn.textContent = tx("saving");
    var state = cur;
    var warn = { photo: false, i18n: false };
    function unlock() { btn.disabled = false; btn.textContent = tx("ofSave"); }
    say("of-msg", "saving", true);

    // Photos: new ones are uploaded to rental-photos under offers/<offer id>/.
    var photoJob = Promise.all(state.photos.map(function (p) {
      if (!p.blob) return Promise.resolve(p.url);
      return uploadBlob("offers/" + state.id + "/" + p.uid + ".jpg", p.blob).catch(function () { warn.photo = true; return ""; });
    })).then(function (urls) { return urls.filter(Boolean); });
    var heroJob = state.hero.mode === "own"
      ? (state.hero.blob ? uploadBlob("offers/" + state.id + "/hero-" + uuid() + ".jpg", state.hero.blob).catch(function () { warn.photo = true; return state.hero.url || ""; }) : Promise.resolve(state.hero.url || ""))
      : Promise.resolve("");

    // Languages: same approach as rental items. Only translate again when the Dutch text changed.
    var old = state.row || {};
    var oldI18n = state.i18n || null;
    var titleSame = oldI18n && trim(old.title) === data.title && oldI18n.de;
    var bodySame = !data.body || (oldI18n && oldI18n.body && trim(old.body) === data.body);
    var i18nJob;
    if (titleSame && bodySame) {
      var keep = Object.assign({}, oldI18n);
      if (!data.body) delete keep.body;
      i18nJob = Promise.resolve(keep);
    } else {
      i18nJob = Promise.all([B.translate(data.title), data.body ? B.translate(data.body) : Promise.resolve(null)]).then(function (parts) {
        var tr = parts[0] || { map: null, failed: true };
        var map = tr.map ? Object.assign({}, tr.map) : {};
        if (tr.failed || !tr.map) warn.i18n = true;
        if (data.body) {
          if (parts[1] && parts[1].map) map.body = parts[1].map;
          if (!parts[1] || parts[1].failed) warn.i18n = true;
        }
        return Object.keys(map).length ? map : null;
      });
    }

    Promise.all([photoJob, heroJob, i18nJob]).then(function (done) {
      var body = {
        status: data.status, title: data.title, body: data.body || null, i18n: done[2],
        photos: done[0], hero_url: done[1] || null,
        phone: data.phone, reserve_url: data.reserve_url, whatsapp: data.whatsapp,
        place_name: data.place_name, lat: data.lat, lng: data.lng,
        updated_at: new Date().toISOString()
      };
      var write = state.isNew
        ? client().from("offers").insert(Object.assign({ id: state.id }, body)).select("id").single()
        : client().from("offers").update(body).eq("id", state.id).select("id").maybeSingle();
      return write.then(function (res) {
        if (res.error) throw res.error;
        if (!res.data) throw new Error("no row");
        var chosen = [];
        Array.prototype.forEach.call($("of-cats-box").querySelectorAll("input[type=checkbox]"), function (cb) { if (cb.checked) chosen.push(cb.value); });
        // Links to categories that have no name right now (hidden slots) stay as they are.
        var shown = cats.filter(isNamed).map(function (c) { return c.id; });
        state.catIds.forEach(function (id) { if (shown.indexOf(id) < 0 && chosen.indexOf(id) < 0) chosen.push(id); });
        return client().from("offer_categories").delete().eq("offer_id", state.id).then(function (del) {
          if (del.error) throw del.error;
          if (!chosen.length) return;
          return client().from("offer_categories").insert(chosen.map(function (id) { return { offer_id: state.id, category_id: id }; })).then(function (ins) {
            if (ins.error) throw ins.error;
          });
        });
      });
    }).then(function () {
      unlock();
      flash = warn.photo ? "ofPhotoFail" : (warn.i18n ? "ofSavedNoI18n" : "saved");
      B.go("aanbiedingen/" + state.id, { replace: true });
    }).catch(function (err) {
      unlock();
      if (isMissingTable(err)) { $("of-form-missing").hidden = false; say("of-msg", "ofMissing", false); return; }
      say("of-msg", "ofSaveFail", false, B.errText(err));
    });
  }

  // ------------------------------------------------------------------ categories screen
  var pc = [];
  function openCats() {
    B.show("pcats");
    say("pc-msg", "", false);
    $("pc-missing").hidden = true;
    var my = ++token;
    loadCats().then(function (rows) {
      if (my !== token) return;
      $("pc-missing").hidden = !catsMissing;
      pc = rows.map(function (c) {
        return { id: c.id, isNew: false, names: Object.assign({}, c.names || {}), orig: Object.assign({}, c.names || {}) };
      });
      renderCats();
      if (flash) { say("pc-msg", flash, true); flash = ""; }
    }).catch(function (err) { say("pc-msg", "loadFail", false, B.errText(err)); });
  }
  function renderCats() {
    var box = $("pc-list");
    box.textContent = "";
    pc.forEach(function (row, i) {
      var card = el("div", "card-block pc-row");
      var head = el("div", "head-row");
      var title = el("h3", "", tx("pcSlot").replace("{n}", String(i + 1)));
      var tag = el("span", "tag");
      function paintTag() {
        var named = !!trim(row.names.nl);
        tag.textContent = named ? tx("pcVisible") : tx("pcHidden");
        tag.className = "tag" + (named ? " baby" : "");
      }
      paintTag();
      head.appendChild(title);
      head.appendChild(tag);
      card.appendChild(head);
      LANGS.forEach(function (code) {
        var label = el("label", "pc-lang");
        label.appendChild(el("span", "", LANG_NAMES[code]));
        var input = document.createElement("input");
        input.type = "text";
        input.maxLength = 80;
        input.autocomplete = "off";
        input.value = row.names[code] || "";
        input.addEventListener("input", function () { row.names[code] = input.value; if (code === "nl") paintTag(); });
        label.appendChild(input);
        card.appendChild(label);
      });
      var acts = el("div", "cb-actions");
      if (i > 0) acts.appendChild(miniButton("pcUp", "", function () { pc.splice(i - 1, 0, pc.splice(i, 1)[0]); renderCats(); }));
      if (i < pc.length - 1) acts.appendChild(miniButton("pcDown", "", function () { pc.splice(i + 1, 0, pc.splice(i, 1)[0]); renderCats(); }));
      card.appendChild(acts);
      box.appendChild(card);
    });
  }
  function saveCats() {
    var btn = $("pc-save");
    btn.disabled = true;
    say("pc-msg", "saving", true);
    var failed = false;
    var jobs = pc.map(function (row) {
      var nl = trim(row.names.nl);
      if (!nl) return Promise.resolve();
      var nlChanged = nl !== trim(row.orig.nl);
      var need = LANGS.filter(function (code) {
        if (code === "nl") return false;
        var now = trim(row.names[code]);
        return !now || (nlChanged && now === trim(row.orig[code]));
      });
      if (!need.length) return Promise.resolve();
      return B.translate(nl).then(function (res) {
        need.forEach(function (code) {
          if (res.map && res.map[code]) row.names[code] = res.map[code];
          else if (nlChanged && trim(row.names[code]) === trim(row.orig[code])) { if (!trim(row.names[code])) failed = true; }
          else if (!trim(row.names[code])) failed = true;
        });
      });
    });
    Promise.all(jobs).then(function () {
      var payload = pc.map(function (row, i) {
        var names = {};
        LANGS.forEach(function (code) { var v = trim(row.names[code]); if (v) names[code] = v; });
        return { id: row.id, names: names, sort_order: i + 1 };
      });
      return client().from("push_categories").upsert(payload);
    }).then(function (res) {
      btn.disabled = false;
      if (res.error) throw res.error;
      flash = failed ? "pcSavedNoI18n" : "saved";
      openCats();
    }).catch(function (err) {
      btn.disabled = false;
      if (isMissingTable(err)) { $("pc-missing").hidden = false; say("pc-msg", "ofMissing", false); return; }
      say("pc-msg", "ofSaveFail", false, B.errText(err));
    });
  }

  // ------------------------------------------------------------------ events
  function mapUrl(kind) {
    var coords = B.parseCoords($("of-coords").value);
    if (coords.error || coords.empty) { say("of-msg", "badCoords", false); return ""; }
    say("of-msg", "", false);
    if (kind === "google") return "https://www.google.com/maps?q=" + coords.lat + "," + coords.lng;
    var name = trim($("of-place").value);
    return "https://maps.apple.com/?ll=" + coords.lat + "," + coords.lng + (name ? "&q=" + encodeURIComponent(name) : "");
  }
  function bind() {
    $("of-back").addEventListener("click", function () { B.go(""); });
    $("of-add").addEventListener("click", function () { B.go("aanbiedingen/new"); });
    $("of-cats").addEventListener("click", function () { B.go("aanbiedingen/categorieen"); });
    $("of-filter").addEventListener("change", function () { filter = $("of-filter").value; renderList(); });
    $("of-back2").addEventListener("click", function () { B.go("aanbiedingen"); });
    $("pc-back").addEventListener("click", function () { B.go("aanbiedingen"); });
    $("of-form").addEventListener("submit", saveOffer);
    $("of-reuse").addEventListener("click", function () { if (cur && cur.row) reuse(cur.row); });
    $("of-archive").addEventListener("click", function () { if (cur && !cur.isNew) archive(cur.id, false); });
    $("of-photo-add").addEventListener("click", function () { localMsg("of-photo-msg", "", false); $("of-photo-file").click(); });
    $("of-photo-file").addEventListener("change", function () {
      if (!cur) return;
      if (cur.photos.length >= MAX_PHOTOS) { $("of-photo-file").value = ""; localMsg("of-photo-msg", "ofPhotoMax", false); return; }
      var state = cur;
      pickInto($("of-photo-file"), function (blob) {
        if (cur !== state || state.photos.length >= MAX_PHOTOS) return;
        state.photos.push({ uid: uuid(), url: "", blob: blob, preview: window.URL.createObjectURL(blob) });
        renderPhotos();
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="of-hero"]'), function (r) {
      r.addEventListener("change", function () { if (!cur || !r.checked) return; cur.hero.mode = r.value; renderHero(); });
    });
    $("of-hero-pick").addEventListener("click", function () { $("of-hero-file").click(); });
    $("of-hero-file").addEventListener("change", function () {
      if (!cur) return;
      var state = cur;
      pickInto($("of-hero-file"), function (blob) {
        if (cur !== state) return;
        state.hero.blob = blob;
        state.hero.preview = window.URL.createObjectURL(blob);
        renderHero();
      });
    });
    $("of-call").addEventListener("click", function () {
      var parts = B.phoneParts($("of-phone").value);
      if (!parts.digits) { say("of-msg", "needPhone", false); return; }
      say("of-msg", "", false);
      B.openLink("tel:" + (parts.intl ? "+" : "") + parts.digits, true);
    });
    $("of-wa-open").addEventListener("click", function () {
      var parts = B.phoneParts($("of-wa").value);
      if (!parts.digits) { say("of-msg", "needPhone", false); return; }
      if (!parts.intl) { say("of-msg", "needIntl", false); return; }
      say("of-msg", "", false);
      B.openLink("https://wa.me/" + parts.digits, false);
    });
    $("of-reserve-open").addEventListener("click", function () {
      var url = B.cleanUrl($("of-reserve").value);
      if (!url) { say("of-msg", "badUrl", false); return; }
      say("of-msg", "", false);
      B.openLink(url, false);
    });
    $("of-gmaps").addEventListener("click", function () { var u = mapUrl("google"); if (u) B.openLink(u, false); });
    $("of-apple").addEventListener("click", function () { var u = mapUrl("apple"); if (u) B.openLink(u, false); });
    $("pc-add").addEventListener("click", function () {
      pc.push({ id: uuid(), isNew: true, names: {}, orig: {} });
      renderCats();
      var inputs = $("pc-list").querySelectorAll("input");
      if (inputs.length >= LANGS.length) inputs[inputs.length - LANGS.length].focus();
    });
    $("pc-save").addEventListener("click", saveCats);
  }

  // ------------------------------------------------------------------ hooks for beheer.html
  function route(hash) {
    if (hash.indexOf("aanbiedingen") !== 0) return false;
    if (!$("view-offers")) build();
    if (hash === "aanbiedingen/categorieen") { openCats(); return true; }
    var m = hash.match(/^aanbiedingen\/(new|[0-9a-f-]{36})$/i);
    if (m) { openOffer(m[1]); return true; }
    openList();
    return true;
  }
  // Language switch: re-draw in place so nothing typed gets lost. Returns true when one of the screens is open.
  function relang() {
    if (!$("view-offers")) return false;
    if (!$("view-offers").hidden) { fillFilter(); renderList(); resay("of-listmsg"); return true; }
    if (!$("view-offer").hidden) {
      if (cur) {
        fillStatusOptions();
        renderCatChecks();
        renderSentInfo();
        resay("of-msg");
      }
      return true;
    }
    if (!$("view-pcats").hidden) { renderCats(); resay("pc-msg"); return true; }
    return false;
  }
  window.HK_OFFERS = { route: route, relang: relang };
  build();
})();
