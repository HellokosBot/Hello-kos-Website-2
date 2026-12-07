/* Beheer: Pushberichten (push messages, tables are still called offers) and push categories. Owner only (WB-61).
   Needs window.HK_BEHEER (the bridge that beheer.html sets up). Texts: keys of, pc and offersH in HK_DICT.
   Hooks used by beheer.html: HK_OFFERS.route(hash), HK_OFFERS.relang(). Sending goes through the Supabase Edge Function send-push (OneSignal). */
(function () {
  "use strict";
  var B = window.HK_BEHEER;
  if (!B) return;

  var LANGS = ["nl", "de", "en", "it", "tr", "es"];
  var LANG_NAMES = { nl: "Nederlands", de: "Deutsch", en: "English", it: "Italiano", tr: "Türkçe", es: "Español" };
  var HERO_DEFAULT = "img/hk/home-hero.jpg";
  var STATUSES = ["draft", "active", "archived"];
  var STATUS_KEY = { draft: "ofDraft", active: "ofActive", archived: "ofArchived" };

  var DICT = {
  "nl": {
    "offersH": "Pushberichten",
    "ofIntro": "Maak hier pushberichten en bewaar ze. Oude pushberichten blijven staan, zodat je ze later opnieuw kunt gebruiken.",
    "ofAdd": "+ Pushbericht toevoegen",
    "ofCatsBtn": "Categorieën voor pushberichten",
    "ofBackList": "← Terug naar pushberichten",
    "ofShow": "Tonen",
    "ofAll": "Alle",
    "ofDraft": "Concept",
    "ofActive": "Actief",
    "ofArchived": "Gearchiveerd",
    "ofEmpty": "Er zijn nog geen pushberichten.",
    "ofMissing": "Let op: de database mist nog (een deel van) de tabellen voor pushberichten. Voer supabase/migration-014-aanbiedingen.sql uit. Tot die tijd kan niets bewaard worden.",
    "ofReuse": "Opnieuw gebruiken",
    "ofCopied": "Kopie gemaakt als concept. De tijden zijn leeggelaten. Pas hem aan en zet hem daarna op Actief.",
    "ofArchive": "Archiveren",
    "ofArchiveAsk": "Dit pushbericht archiveren? Het blijft bewaard en je kunt het later opnieuw gebruiken.",
    "ofArchivedMsg": "Gearchiveerd.",
    "ofNew": "Nieuw pushbericht",
    "ofNoTitle": "(zonder titel)",
    "ofStatus": "Status",
    "ofCatsH": "Categorieën",
    "ofCatsNone": "Er zijn nog geen categorieën met een naam. Geef ze eerst een naam bij Categorieën voor pushberichten.",
    "pfNotifH": "Tekst van de melding (wat mensen op hun telefoon zien)",
    "pfNotifHint": "Kort en duidelijk: dit staat in de melding op de telefoon. Tikt iemand erop, dan opent de pagina met de reclametekst.",
    "pfTitle": "Titel van de melding (maximaal 40 tekens)",
    "pfMessage": "Bericht in de melding (maximaal 120 tekens)",
    "pfPageH": "Tekst op de pagina (de reclametekst onder de foto)",
    "pfPageHint": "Dit is de tekst die iemand leest nadat hij op de melding heeft getikt.",
    "pfPageText": "Reclametekst",
    "phH": "Foto en filmpje",
    "phLogoBar": "Hello Kos-logo (staat altijd bovenaan)",
    "phHeaderH": "Foto bovenaan, onder het logo",
    "phHeaderDefault": "Standaardfoto van de homepage",
    "phHeaderOwn": "Eigen foto",
    "phHeaderNone": "Geen foto bovenaan",
    "phExtraH": "Extra foto of filmpje (niet verplicht)",
    "phExtraHint": "Komt onder de foto bovenaan. Een filmpje is mp4 of webm, maximaal 50 MB.",
    "phExtraNone": "Niets extra",
    "phExtraPhoto": "Foto",
    "phExtraVideo": "Filmpje",
    "phPickVideo": "Filmpje kiezen",
    "phVideoBad": "Kies een filmpje van het type mp4 of webm.",
    "phVideoBig": "Dit filmpje is te groot ({mb} MB). Het mag maximaal 50 MB zijn. Maak het korter of kleiner en probeer het opnieuw.",
    "pfUploading": "Bezig met opslaan… een filmpje uploaden kan even duren.",
    "btH": "Knoppen",
    "btHint": "Zet een knop aan om hem te tonen. Een knop die uit staat is niet zichtbaar.",
    "btRoute": "Route",
    "btOrder": "Bestellen, reserveren of boeken",
    "btOrderLabel": "Tekst op de knop",
    "btOrderOrder": "Bestellen",
    "btOrderReserve": "Reserveren",
    "btOrderHow": "Hoe verloopt het bestellen?",
    "btOrderWa": "Via WhatsApp",
    "btOrderLink": "Via een website of bestelpagina",
    "btOrderWaNum": "WhatsApp-nummer voor het bestellen",
    "btOrderUrl": "Link naar de website of bestelpagina",
    "btNeedFill": "Vul dit in of zet de knop uit.",
    "ofPhone": "Telefoonnummer",
    "ofWa": "WhatsApp-nummer",
    "ofPlace": "Naam van de plek (voor de route)",
    "ofCoords": "Coördinaten voor de route (Google)",
    "ofOpenLink": "Link openen",
    "ofBadPhone": "Dit is geen telefoonnummer.",
    "ofNeedTitle": "Vul een titel in.",
    "tmH": "Wanneer",
    "tmHint": "Alle tijden zijn Griekse tijd (Europa/Athene), tot op het uur. Buiten deze tijden ziet een bezoeker een vriendelijk bericht dat de actie nog niet begonnen of al voorbij is. Het automatisch versturen komt in een latere stap; de verzendtijd wordt hier alvast bewaard.",
    "tmFrom": "Zichtbaar vanaf",
    "tmUntil": "Zichtbaar tot",
    "tmSend": "Versturen op",
    "tmClear": "Wissen",
    "tmBad": "Zichtbaar tot moet later zijn dan zichtbaar vanaf.",
    "tmSendLate": "Het versturen moet vóór het einde van de zichtbaarheid liggen.",
    "ofSave": "Pushbericht opslaan",
    "ofSavedNoI18n": "Opgeslagen. De vertaling is niet gelukt; de Nederlandse tekst blijft staan.",
    "ofPhotoFail": "Opgeslagen, maar een foto of filmpje is niet gelukt. Probeer het nog een keer.",
    "ofSaveFail": "Opslaan lukt niet:",
    "ofSend": "Melding versturen",
    "ofSendLater": "Komt in een volgende stap. Dan kun je van hieruit dit pushbericht versturen.",
    "ofLastSent": "Laatst verstuurd:",
    "ofNeverSent": "Nog niet verstuurd.",
    "ofCreated": "Gemaakt op",
    "pcH": "Categorieën voor pushberichten",
    "pcIntro": "Dit zijn de keuzes die de toerist later bij pushberichten krijgt. Een categorie zonder Nederlandse naam is verborgen voor bezoekers. Lege talen worden bij opslaan automatisch vertaald.",
    "pcSlot": "Plek {n}",
    "pcVisible": "Zichtbaar",
    "pcHidden": "Verborgen (geen naam)",
    "pcUp": "Omhoog",
    "pcDown": "Omlaag",
    "pcAdd": "+ Categorie toevoegen",
    "pcSave": "Categorieën opslaan",
    "pcSavedNoI18n": "Opgeslagen. Niet alle vertalingen zijn gelukt; vul die zelf in.",
    "pvBtn": "Voorbeeld bekijken",
    "pvTitle": "Voorbeeld",
    "pvClose": "Sluiten",
    "pvHint": "Zo ziet het eruit met wat er nu in het formulier staat, ook als je nog niet hebt opgeslagen. De tijden tellen in het voorbeeld niet mee.",
    "pvLangH": "Taal van het voorbeeld",
    "pvNotifH": "Zo ziet de melding op de telefoon eruit",
    "pvPageH": "Zo ziet de pagina eruit",
    "pvNow": "nu",
    "pvNoTitle": "(nog geen titel)",
    "pvTrans": "Bezig met vertalen…",
    "pvTransFail": "De vertaling is niet gelukt; je ziet de Nederlandse tekst.",
    "pvNoteStatus": "Let op: de status is nu ‘{status}’. Bezoekers zien deze pagina pas als de status Actief is; tot dan zien ze ‘niet gevonden’.",
    "pvNoteNotYet": "Let op: bezoekers zien deze pagina nu nog niet. Hij is zichtbaar vanaf {when}. Tot dan zien ze ‘nog niet begonnen’.",
    "pvNoteGone": "Let op: de zichtbaarheid is al voorbij ({when}). Bezoekers zien nu ‘helaas, deze actie is al voorbij’.",
    "pvNoteMissing": "Deze knoppen staan aan maar zijn nog niet (goed) ingevuld, dus bezoekers zien ze niet: {list}.",
    "btOrderBook": "Boeken",
    "ofSending": "Bezig met versturen…",
    "ofSendInfo": "Je ziet eerst naar hoeveel mensen de melding gaat. Pas na jouw ‘OK’ wordt hij verstuurd.",
    "ofSendInfoLater": "Ingepland: de melding komt op {t} (tijd op Kos) aan. Je ziet eerst naar hoeveel mensen hij gaat.",
    "ofSendSaveFirst": "Sla eerst op. Daarna kun je de melding versturen.",
    "ofSendNeedActive": "Zet de status op ‘Actief’ en sla op om te kunnen versturen.",
    "ofSendNeedText": "Vul een titel en een korte melding in en sla op.",
    "ofSendExpired": "Dit pushbericht is verlopen (‘Zichtbaar tot’ is voorbij). Pas de datum aan en sla op.",
    "ofSendTooFar": "Het verzendmoment ligt meer dan 30 dagen vooruit. Kies een eerdere tijd en sla op.",
    "ofSendCounting": "Even tellen hoeveel mensen meldingen aan hebben…",
    "ofSendAsk": "Naar ongeveer {n} mensen versturen?",
    "ofSendAskLater": "De melding komt aan op {t} (tijd op Kos).",
    "ofSentOk": "Verstuurd! De melding gaat nu naar ongeveer {n} mensen.",
    "ofSentLater": "Ingepland! De melding gaat op {t} (tijd op Kos) naar ongeveer {n} mensen.",
    "ofSendNoOne": "Er heeft nog niemand meldingen aangezet voor dit onderwerp. Er is niets verstuurd.",
    "ofSendNotDeployed": "Versturen is nog niet geïnstalleerd: de functie ‘send-push’ staat nog niet in Supabase. Er is niets verstuurd.",
    "ofSendNoKey": "De OneSignal-sleutel ontbreekt nog in Supabase (geheim ONESIGNAL_REST_API_KEY). Er is niets verstuurd.",
    "ofSendNoMigration": "De meldingenlijst bestaat nog niet. Voer eerst migration-016 uit in Supabase.",
    "ofSendNotOwner": "Alleen de eigenaar mag meldingen versturen. Log opnieuw in en probeer het nog eens.",
    "ofSendFail": "Versturen is niet gelukt. Probeer het later nog eens."
  },
  "de": {
    "offersH": "Push-Nachrichten",
    "ofIntro": "Erstelle hier Push-Nachrichten und speichere sie. Alte Push-Nachrichten bleiben erhalten, damit du sie später erneut verwenden kannst.",
    "ofAdd": "+ Push-Nachricht hinzufügen",
    "ofCatsBtn": "Kategorien für Push-Nachrichten",
    "ofBackList": "← Zurück zu den Push-Nachrichten",
    "ofShow": "Anzeigen",
    "ofAll": "Alle",
    "ofDraft": "Entwurf",
    "ofActive": "Aktiv",
    "ofArchived": "Archiviert",
    "ofEmpty": "Es gibt noch keine Push-Nachrichten.",
    "ofMissing": "Achtung: In der Datenbank fehlen noch (einige) Tabellen für Push-Nachrichten. Führe supabase/migration-014-aanbiedingen.sql aus. Bis dahin kann nichts gespeichert werden.",
    "ofReuse": "Erneut verwenden",
    "ofCopied": "Kopie als Entwurf erstellt. Die Zeiten sind leer. Passe sie an und setze sie dann auf Aktiv.",
    "ofArchive": "Archivieren",
    "ofArchiveAsk": "Diese Push-Nachricht archivieren? Sie bleibt gespeichert und du kannst sie später erneut verwenden.",
    "ofArchivedMsg": "Archiviert.",
    "ofNew": "Neue Push-Nachricht",
    "ofNoTitle": "(ohne Titel)",
    "ofStatus": "Status",
    "ofCatsH": "Kategorien",
    "ofCatsNone": "Es gibt noch keine Kategorien mit Namen. Gib ihnen zuerst einen Namen unter Kategorien für Push-Nachrichten.",
    "pfNotifH": "Text der Mitteilung (was die Leute auf ihrem Handy sehen)",
    "pfNotifHint": "Kurz und klar: Das steht in der Mitteilung auf dem Handy. Wer darauf tippt, öffnet die Seite mit dem Werbetext.",
    "pfTitle": "Titel der Mitteilung (höchstens 40 Zeichen)",
    "pfMessage": "Nachricht in der Mitteilung (höchstens 120 Zeichen)",
    "pfPageH": "Text auf der Seite (der Werbetext unter dem Foto)",
    "pfPageHint": "Das ist der Text, den man liest, nachdem man auf die Mitteilung getippt hat.",
    "pfPageText": "Werbetext",
    "phH": "Foto und Video",
    "phLogoBar": "Hello-Kos-Logo (steht immer oben)",
    "phHeaderH": "Foto oben, unter dem Logo",
    "phHeaderDefault": "Standardfoto der Startseite",
    "phHeaderOwn": "Eigenes Foto",
    "phHeaderNone": "Kein Foto oben",
    "phExtraH": "Zusätzliches Foto oder Video (optional)",
    "phExtraHint": "Kommt unter das Foto oben. Ein Video ist mp4 oder webm, höchstens 50 MB.",
    "phExtraNone": "Nichts zusätzlich",
    "phExtraPhoto": "Foto",
    "phExtraVideo": "Video",
    "phPickVideo": "Video wählen",
    "phVideoBad": "Wähle ein Video vom Typ mp4 oder webm.",
    "phVideoBig": "Dieses Video ist zu groß ({mb} MB). Es darf höchstens 50 MB groß sein. Kürze oder verkleinere es und versuche es erneut.",
    "pfUploading": "Wird gespeichert… das Hochladen eines Videos kann etwas dauern.",
    "btH": "Schaltflächen",
    "btHint": "Schalte eine Schaltfläche ein, um sie zu zeigen. Eine ausgeschaltete Schaltfläche ist nicht sichtbar.",
    "btRoute": "Route",
    "btOrder": "Bestellen, reservieren oder buchen",
    "btOrderLabel": "Text auf der Schaltfläche",
    "btOrderOrder": "Bestellen",
    "btOrderReserve": "Reservieren",
    "btOrderHow": "Wie läuft die Bestellung ab?",
    "btOrderWa": "Über WhatsApp",
    "btOrderLink": "Über eine Website oder Bestellseite",
    "btOrderWaNum": "WhatsApp-Nummer für die Bestellung",
    "btOrderUrl": "Link zur Website oder Bestellseite",
    "btNeedFill": "Fülle das aus oder schalte die Schaltfläche aus.",
    "ofPhone": "Telefonnummer",
    "ofWa": "WhatsApp-Nummer",
    "ofPlace": "Name des Ortes (für die Route)",
    "ofCoords": "Koordinaten für die Route (Google)",
    "ofOpenLink": "Link öffnen",
    "ofBadPhone": "Das ist keine Telefonnummer.",
    "ofNeedTitle": "Gib einen Titel ein.",
    "tmH": "Wann",
    "tmHint": "Alle Zeiten sind griechische Zeit (Europa/Athen), auf die Stunde genau. Außerhalb dieser Zeiten sieht ein Besucher eine freundliche Nachricht, dass die Aktion noch nicht begonnen hat oder schon vorbei ist. Das automatische Senden kommt in einem späteren Schritt; die Sendezeit wird hier schon gespeichert.",
    "tmFrom": "Sichtbar ab",
    "tmUntil": "Sichtbar bis",
    "tmSend": "Senden am",
    "tmClear": "Löschen",
    "tmBad": "Sichtbar bis muss nach Sichtbar ab liegen.",
    "tmSendLate": "Das Senden muss vor dem Ende der Sichtbarkeit liegen.",
    "ofSave": "Push-Nachricht speichern",
    "ofSavedNoI18n": "Gespeichert. Die Übersetzung hat nicht geklappt; der niederländische Text bleibt stehen.",
    "ofPhotoFail": "Gespeichert, aber ein Foto oder Video hat nicht geklappt. Versuche es noch einmal.",
    "ofSaveFail": "Speichern klappt nicht:",
    "ofSend": "Benachrichtigung senden",
    "ofSendLater": "Kommt in einem späteren Schritt. Dann kannst du von hier aus diese Push-Nachricht senden.",
    "ofLastSent": "Zuletzt gesendet:",
    "ofNeverSent": "Noch nicht gesendet.",
    "ofCreated": "Erstellt am",
    "pcH": "Kategorien für Push-Nachrichten",
    "pcIntro": "Das sind die Auswahlmöglichkeiten, die Urlauber später bei den Push-Nachrichten bekommen. Eine Kategorie ohne niederländischen Namen ist für Besucher verborgen. Leere Sprachen werden beim Speichern automatisch übersetzt.",
    "pcSlot": "Platz {n}",
    "pcVisible": "Sichtbar",
    "pcHidden": "Verborgen (kein Name)",
    "pcUp": "Nach oben",
    "pcDown": "Nach unten",
    "pcAdd": "+ Kategorie hinzufügen",
    "pcSave": "Kategorien speichern",
    "pcSavedNoI18n": "Gespeichert. Nicht alle Übersetzungen haben geklappt; trage sie selbst ein.",
    "pvBtn": "Vorschau ansehen",
    "pvTitle": "Vorschau",
    "pvClose": "Schließen",
    "pvHint": "So sieht es mit dem aus, was gerade im Formular steht – auch wenn du noch nicht gespeichert hast. Die Zeiten zählen in der Vorschau nicht.",
    "pvLangH": "Sprache der Vorschau",
    "pvNotifH": "So sieht die Mitteilung auf dem Handy aus",
    "pvPageH": "So sieht die Seite aus",
    "pvNow": "jetzt",
    "pvNoTitle": "(noch kein Titel)",
    "pvTrans": "Wird übersetzt…",
    "pvTransFail": "Die Übersetzung hat nicht geklappt; du siehst den niederländischen Text.",
    "pvNoteStatus": "Achtung: Der Status ist gerade „{status}“. Besucher sehen diese Seite erst, wenn der Status Aktiv ist; bis dahin sehen sie „nicht gefunden“.",
    "pvNoteNotYet": "Achtung: Besucher sehen diese Seite jetzt noch nicht. Sie ist ab {when} sichtbar. Bis dahin sehen sie „noch nicht begonnen“.",
    "pvNoteGone": "Achtung: Die Sichtbarkeit ist schon vorbei ({when}). Besucher sehen jetzt „leider ist diese Aktion schon vorbei“.",
    "pvNoteMissing": "Diese Buttons sind eingeschaltet, aber noch nicht (richtig) ausgefüllt, darum sehen Besucher sie nicht: {list}.",
    "btOrderBook": "Buchen",
    "ofSending": "Wird gesendet…",
    "ofSendInfo": "Du siehst zuerst, an wie viele Personen die Benachrichtigung geht. Erst nach deinem ‚OK‘ wird sie gesendet.",
    "ofSendInfoLater": "Geplant: Die Benachrichtigung kommt am {t} (Zeit auf Kos) an. Du siehst zuerst, an wie viele Personen sie geht.",
    "ofSendSaveFirst": "Speichere zuerst. Danach kannst du die Benachrichtigung senden.",
    "ofSendNeedActive": "Setze den Status auf ‚Aktiv‘ und speichere, um senden zu können.",
    "ofSendNeedText": "Gib einen Titel und eine kurze Nachricht ein und speichere.",
    "ofSendExpired": "Diese Push-Nachricht ist abgelaufen (‚Sichtbar bis‘ ist vorbei). Ändere das Datum und speichere.",
    "ofSendTooFar": "Der Sendezeitpunkt liegt mehr als 30 Tage in der Zukunft. Wähle eine frühere Zeit und speichere.",
    "ofSendCounting": "Es wird gezählt, wie viele Personen Benachrichtigungen eingeschaltet haben…",
    "ofSendAsk": "An etwa {n} Personen senden?",
    "ofSendAskLater": "Die Benachrichtigung kommt am {t} (Zeit auf Kos) an.",
    "ofSentOk": "Gesendet! Die Benachrichtigung geht jetzt an etwa {n} Personen.",
    "ofSentLater": "Geplant! Die Benachrichtigung geht am {t} (Zeit auf Kos) an etwa {n} Personen.",
    "ofSendNoOne": "Noch niemand hat Benachrichtigungen für dieses Thema eingeschaltet. Es wurde nichts gesendet.",
    "ofSendNotDeployed": "Senden ist noch nicht eingerichtet: Die Funktion ‚send-push‘ fehlt noch in Supabase. Es wurde nichts gesendet.",
    "ofSendNoKey": "Der OneSignal-Schlüssel fehlt noch in Supabase (Secret ONESIGNAL_REST_API_KEY). Es wurde nichts gesendet.",
    "ofSendNoMigration": "Die Benachrichtigungsliste gibt es noch nicht. Führe zuerst migration-016 in Supabase aus.",
    "ofSendNotOwner": "Nur der Inhaber darf Benachrichtigungen senden. Melde dich neu an und versuche es noch einmal.",
    "ofSendFail": "Senden hat nicht geklappt. Bitte versuche es später noch einmal."
  },
  "en": {
    "offersH": "Push messages",
    "ofIntro": "Make push messages here and keep them. Old push messages stay saved so you can use them again later.",
    "ofAdd": "+ Add push message",
    "ofCatsBtn": "Categories for push messages",
    "ofBackList": "← Back to push messages",
    "ofShow": "Show",
    "ofAll": "All",
    "ofDraft": "Draft",
    "ofActive": "Active",
    "ofArchived": "Archived",
    "ofEmpty": "There are no push messages yet.",
    "ofMissing": "Note: the database is still missing (some of) the tables for push messages. Run supabase/migration-014-aanbiedingen.sql. Until then nothing can be saved.",
    "ofReuse": "Use again",
    "ofCopied": "Copy made as a draft. The times are left empty. Change it, then set it to Active.",
    "ofArchive": "Archive",
    "ofArchiveAsk": "Archive this push message? It stays saved and you can use it again later.",
    "ofArchivedMsg": "Archived.",
    "ofNew": "New push message",
    "ofNoTitle": "(no title)",
    "ofStatus": "Status",
    "ofCatsH": "Categories",
    "ofCatsNone": "There are no categories with a name yet. Give them a name first under Categories for push messages.",
    "pfNotifH": "Text of the notification (what people see on their phone)",
    "pfNotifHint": "Short and clear: this is in the notification on the phone. When someone taps it, the page with the promotional text opens.",
    "pfTitle": "Title of the notification (maximum 40 characters)",
    "pfMessage": "Message in the notification (maximum 120 characters)",
    "pfPageH": "Text on the page (the promotional text under the photo)",
    "pfPageHint": "This is the text people read after tapping the notification.",
    "pfPageText": "Promotional text",
    "phH": "Photo and video",
    "phLogoBar": "Hello Kos logo (always at the top)",
    "phHeaderH": "Photo at the top, under the logo",
    "phHeaderDefault": "Standard homepage photo",
    "phHeaderOwn": "Own photo",
    "phHeaderNone": "No photo at the top",
    "phExtraH": "Extra photo or video (optional)",
    "phExtraHint": "Comes under the photo at the top. A video is mp4 or webm, maximum 50 MB.",
    "phExtraNone": "Nothing extra",
    "phExtraPhoto": "Photo",
    "phExtraVideo": "Video",
    "phPickVideo": "Choose video",
    "phVideoBad": "Choose a video of type mp4 or webm.",
    "phVideoBig": "This video is too big ({mb} MB). It can be 50 MB at most. Make it shorter or smaller and try again.",
    "pfUploading": "Saving… uploading a video can take a while.",
    "btH": "Buttons",
    "btHint": "Switch a button on to show it. A button that is off is not visible.",
    "btRoute": "Route",
    "btOrder": "Order, reserve or book",
    "btOrderLabel": "Text on the button",
    "btOrderOrder": "Order",
    "btOrderReserve": "Reserve",
    "btOrderHow": "How does ordering work?",
    "btOrderWa": "Via WhatsApp",
    "btOrderLink": "Via a website or order page",
    "btOrderWaNum": "WhatsApp number for ordering",
    "btOrderUrl": "Link to the website or order page",
    "btNeedFill": "Fill this in or switch the button off.",
    "ofPhone": "Phone number",
    "ofWa": "WhatsApp number",
    "ofPlace": "Name of the place (for the route)",
    "ofCoords": "Coordinates for the route (Google)",
    "ofOpenLink": "Open link",
    "ofBadPhone": "This is not a phone number.",
    "ofNeedTitle": "Enter a title.",
    "tmH": "When",
    "tmHint": "All times are Greek time (Europe/Athens), to the hour. Outside these times a visitor sees a friendly message that the deal hasn’t started or is already over. Automatic sending comes in a later step; the send time is already saved here.",
    "tmFrom": "Visible from",
    "tmUntil": "Visible until",
    "tmSend": "Send on",
    "tmClear": "Clear",
    "tmBad": "Visible until must be later than visible from.",
    "tmSendLate": "Sending must be before the end of visibility.",
    "ofSave": "Save push message",
    "ofSavedNoI18n": "Saved. The translation did not work; the Dutch text stays.",
    "ofPhotoFail": "Saved, but a photo or video did not work. Try again.",
    "ofSaveFail": "Saving did not work:",
    "ofSend": "Send notification",
    "ofSendLater": "Coming in a later step. Then you can send this push message from here.",
    "ofLastSent": "Last sent:",
    "ofNeverSent": "Not sent yet.",
    "ofCreated": "Created on",
    "pcH": "Categories for push messages",
    "pcIntro": "These are the choices a tourist will get for push messages later. A category without a Dutch name is hidden from visitors. Empty languages are translated automatically when you save.",
    "pcSlot": "Slot {n}",
    "pcVisible": "Visible",
    "pcHidden": "Hidden (no name)",
    "pcUp": "Up",
    "pcDown": "Down",
    "pcAdd": "+ Add category",
    "pcSave": "Save categories",
    "pcSavedNoI18n": "Saved. Not all translations worked; fill those in yourself.",
    "pvBtn": "View preview",
    "pvTitle": "Preview",
    "pvClose": "Close",
    "pvHint": "This is how it looks with what is in the form right now, even if you haven’t saved yet. The times don’t count in the preview.",
    "pvLangH": "Preview language",
    "pvNotifH": "This is how the notification looks on the phone",
    "pvPageH": "This is how the page looks",
    "pvNow": "now",
    "pvNoTitle": "(no title yet)",
    "pvTrans": "Translating…",
    "pvTransFail": "The translation didn’t work; you are seeing the Dutch text.",
    "pvNoteStatus": "Note: the status is currently “{status}”. Visitors only see this page when the status is Active; until then they see “not found”.",
    "pvNoteNotYet": "Note: visitors can’t see this page yet. It becomes visible from {when}. Until then they see “not started yet”.",
    "pvNoteGone": "Note: the visibility is already over ({when}). Visitors now see “sorry, this deal is already over”.",
    "pvNoteMissing": "These buttons are switched on but not (properly) filled in yet, so visitors don’t see them: {list}.",
    "btOrderBook": "Book",
    "ofSending": "Sending…",
    "ofSendInfo": "You'll first see how many people the notification goes to. It's only sent after you press ‘OK’.",
    "ofSendInfoLater": "Scheduled: the notification arrives on {t} (Kos time). You'll first see how many people it goes to.",
    "ofSendSaveFirst": "Save first. Then you can send the notification.",
    "ofSendNeedActive": "Set the status to ‘Active’ and save to be able to send.",
    "ofSendNeedText": "Fill in a title and a short message and save.",
    "ofSendExpired": "This push message has expired (‘Visible until’ has passed). Change the date and save.",
    "ofSendTooFar": "The send time is more than 30 days ahead. Pick an earlier time and save.",
    "ofSendCounting": "Counting how many people have notifications on…",
    "ofSendAsk": "Send to about {n} people?",
    "ofSendAskLater": "The notification arrives on {t} (Kos time).",
    "ofSentOk": "Sent! The notification is now going to about {n} people.",
    "ofSentLater": "Scheduled! The notification goes to about {n} people on {t} (Kos time).",
    "ofSendNoOne": "Nobody has turned on notifications for this topic yet. Nothing was sent.",
    "ofSendNotDeployed": "Sending isn't set up yet: the ‘send-push’ function isn't in Supabase yet. Nothing was sent.",
    "ofSendNoKey": "The OneSignal key is still missing in Supabase (secret ONESIGNAL_REST_API_KEY). Nothing was sent.",
    "ofSendNoMigration": "The notification list doesn't exist yet. Run migration-016 in Supabase first.",
    "ofSendNotOwner": "Only the owner can send notifications. Sign in again and try once more.",
    "ofSendFail": "Sending didn't work. Please try again later."
  },
  "it": {
    "offersH": "Messaggi push",
    "ofIntro": "Crea qui i messaggi push e conservali. I vecchi messaggi push restano salvati, così puoi riutilizzarli in seguito.",
    "ofAdd": "+ Aggiungi messaggio push",
    "ofCatsBtn": "Categorie per i messaggi push",
    "ofBackList": "← Torna ai messaggi push",
    "ofShow": "Mostra",
    "ofAll": "Tutti",
    "ofDraft": "Bozza",
    "ofActive": "Attivo",
    "ofArchived": "Archiviato",
    "ofEmpty": "Non ci sono ancora messaggi push.",
    "ofMissing": "Attenzione: nel database mancano ancora (alcune) tabelle per i messaggi push. Esegui supabase/migration-014-aanbiedingen.sql. Fino ad allora non si può salvare nulla.",
    "ofReuse": "Riutilizza",
    "ofCopied": "Copia creata come bozza. Gli orari sono vuoti. Modificala e poi impostala su Attivo.",
    "ofArchive": "Archivia",
    "ofArchiveAsk": "Archiviare questo messaggio push? Resta salvato e potrai riutilizzarlo in seguito.",
    "ofArchivedMsg": "Archiviato.",
    "ofNew": "Nuovo messaggio push",
    "ofNoTitle": "(senza titolo)",
    "ofStatus": "Stato",
    "ofCatsH": "Categorie",
    "ofCatsNone": "Non ci sono ancora categorie con un nome. Dai prima un nome alle categorie in Categorie per i messaggi push.",
    "pfNotifH": "Testo della notifica (ciò che le persone vedono sul telefono)",
    "pfNotifHint": "Breve e chiaro: è il testo della notifica sul telefono. Chi la tocca apre la pagina con il testo promozionale.",
    "pfTitle": "Titolo della notifica (massimo 40 caratteri)",
    "pfMessage": "Messaggio nella notifica (massimo 120 caratteri)",
    "pfPageH": "Testo sulla pagina (il testo promozionale sotto la foto)",
    "pfPageHint": "È il testo che si legge dopo aver toccato la notifica.",
    "pfPageText": "Testo promozionale",
    "phH": "Foto e video",
    "phLogoBar": "Logo Hello Kos (sempre in alto)",
    "phHeaderH": "Foto in alto, sotto il logo",
    "phHeaderDefault": "Foto standard della home",
    "phHeaderOwn": "Foto propria",
    "phHeaderNone": "Nessuna foto in alto",
    "phExtraH": "Foto o video extra (facoltativo)",
    "phExtraHint": "Va sotto la foto in alto. Un video è mp4 o webm, massimo 50 MB.",
    "phExtraNone": "Niente di extra",
    "phExtraPhoto": "Foto",
    "phExtraVideo": "Video",
    "phPickVideo": "Scegli video",
    "phVideoBad": "Scegli un video di tipo mp4 o webm.",
    "phVideoBig": "Questo video è troppo grande ({mb} MB). Può essere al massimo di 50 MB. Accorcialo o riducilo e riprova.",
    "pfUploading": "Salvataggio in corso… il caricamento di un video può richiedere un po’.",
    "btH": "Pulsanti",
    "btHint": "Attiva un pulsante per mostrarlo. Un pulsante spento non è visibile.",
    "btRoute": "Percorso",
    "btOrder": "Ordina, prenota o fai una prenotazione",
    "btOrderLabel": "Testo sul pulsante",
    "btOrderOrder": "Ordina",
    "btOrderReserve": "Prenota",
    "btOrderHow": "Come funziona l’ordine?",
    "btOrderWa": "Tramite WhatsApp",
    "btOrderLink": "Tramite un sito web o una pagina d’ordine",
    "btOrderWaNum": "Numero WhatsApp per ordinare",
    "btOrderUrl": "Link al sito web o alla pagina d’ordine",
    "btNeedFill": "Compila questo campo o spegni il pulsante.",
    "ofPhone": "Numero di telefono",
    "ofWa": "Numero WhatsApp",
    "ofPlace": "Nome del luogo (per il percorso)",
    "ofCoords": "Coordinate per il percorso (Google)",
    "ofOpenLink": "Apri il link",
    "ofBadPhone": "Questo non è un numero di telefono.",
    "ofNeedTitle": "Inserisci un titolo.",
    "tmH": "Quando",
    "tmHint": "Tutti gli orari sono ora greca (Europa/Atene), all’ora esatta. Fuori da questi orari il visitatore vede un messaggio gentile che l’offerta non è ancora iniziata o è già finita. L’invio automatico arriva in un passaggio successivo; l’orario di invio viene già salvato qui.",
    "tmFrom": "Visibile dal",
    "tmUntil": "Visibile fino al",
    "tmSend": "Invia il",
    "tmClear": "Cancella",
    "tmBad": "“Visibile fino al” deve essere dopo “Visibile dal”.",
    "tmSendLate": "L’invio deve avvenire prima della fine della visibilità.",
    "ofSave": "Salva messaggio push",
    "ofSavedNoI18n": "Salvato. La traduzione non è riuscita; resta il testo olandese.",
    "ofPhotoFail": "Salvato, ma una foto o un video non è riuscito. Riprova.",
    "ofSaveFail": "Il salvataggio non è riuscito:",
    "ofSend": "Invia notifica",
    "ofSendLater": "Arriva in un passaggio successivo. Allora potrai inviare da qui questo messaggio push.",
    "ofLastSent": "Ultimo invio:",
    "ofNeverSent": "Non ancora inviato.",
    "ofCreated": "Creato il",
    "pcH": "Categorie per i messaggi push",
    "pcIntro": "Queste sono le scelte che il turista avrà in seguito per i messaggi push. Una categoria senza nome olandese è nascosta ai visitatori. Le lingue vuote vengono tradotte automaticamente al salvataggio.",
    "pcSlot": "Posto {n}",
    "pcVisible": "Visibile",
    "pcHidden": "Nascosta (senza nome)",
    "pcUp": "Su",
    "pcDown": "Giù",
    "pcAdd": "+ Aggiungi categoria",
    "pcSave": "Salva categorie",
    "pcSavedNoI18n": "Salvato. Non tutte le traduzioni sono riuscite; compilale tu.",
    "pvBtn": "Vedi anteprima",
    "pvTitle": "Anteprima",
    "pvClose": "Chiudi",
    "pvHint": "Ecco come appare con ciò che c’è ora nel modulo, anche se non hai ancora salvato. Gli orari non contano nell’anteprima.",
    "pvLangH": "Lingua dell’anteprima",
    "pvNotifH": "Così appare la notifica sul telefono",
    "pvPageH": "Così appare la pagina",
    "pvNow": "ora",
    "pvNoTitle": "(ancora nessun titolo)",
    "pvTrans": "Traduzione in corso…",
    "pvTransFail": "La traduzione non è riuscita; vedi il testo in olandese.",
    "pvNoteStatus": "Attenzione: lo stato è ora “{status}”. I visitatori vedono questa pagina solo quando lo stato è Attivo; fino ad allora vedono “non trovata”.",
    "pvNoteNotYet": "Attenzione: i visitatori non vedono ancora questa pagina. Sarà visibile dal {when}. Fino ad allora vedono “non ancora iniziata”.",
    "pvNoteGone": "Attenzione: la visibilità è già finita ({when}). I visitatori ora vedono “purtroppo questa offerta è già finita”.",
    "pvNoteMissing": "Questi pulsanti sono attivi ma non ancora compilati (bene), quindi i visitatori non li vedono: {list}.",
    "btOrderBook": "Prenotazione",
    "ofSending": "Invio in corso…",
    "ofSendInfo": "Prima vedi a quante persone arriva la notifica. Viene inviata solo dopo il tuo ‘OK’.",
    "ofSendInfoLater": "Programmata: la notifica arriva il {t} (ora di Kos). Prima vedi a quante persone arriva.",
    "ofSendSaveFirst": "Salva prima. Poi puoi inviare la notifica.",
    "ofSendNeedActive": "Imposta lo stato su ‘Attivo’ e salva per poter inviare.",
    "ofSendNeedText": "Inserisci un titolo e un breve messaggio e salva.",
    "ofSendExpired": "Questo messaggio push è scaduto (‘Visibile fino al’ è passato). Cambia la data e salva.",
    "ofSendTooFar": "L'invio è a più di 30 giorni da oggi. Scegli un orario prima e salva.",
    "ofSendCounting": "Sto contando quante persone hanno attivato le notifiche…",
    "ofSendAsk": "Inviare a circa {n} persone?",
    "ofSendAskLater": "La notifica arriva il {t} (ora di Kos).",
    "ofSentOk": "Inviata! La notifica sta arrivando a circa {n} persone.",
    "ofSentLater": "Programmata! La notifica arriva il {t} (ora di Kos) a circa {n} persone.",
    "ofSendNoOne": "Nessuno ha ancora attivato le notifiche per questo argomento. Non è stato inviato nulla.",
    "ofSendNotDeployed": "L'invio non è ancora installato: la funzione ‘send-push’ non è ancora in Supabase. Non è stato inviato nulla.",
    "ofSendNoKey": "Manca ancora la chiave OneSignal in Supabase (segreto ONESIGNAL_REST_API_KEY). Non è stato inviato nulla.",
    "ofSendNoMigration": "L'elenco delle notifiche non esiste ancora. Esegui prima migration-016 in Supabase.",
    "ofSendNotOwner": "Solo il proprietario può inviare notifiche. Accedi di nuovo e riprova.",
    "ofSendFail": "L'invio non è riuscito. Riprova più tardi."
  },
  "tr": {
    "offersH": "Push bildirimleri",
    "ofIntro": "Push bildirimlerini burada hazırla ve sakla. Eski push bildirimleri kayıtlı kalır, böylece sonra yeniden kullanabilirsin.",
    "ofAdd": "+ Push bildirimi ekle",
    "ofCatsBtn": "Push bildirimleri için kategoriler",
    "ofBackList": "← Push bildirimlerine dön",
    "ofShow": "Göster",
    "ofAll": "Tümü",
    "ofDraft": "Taslak",
    "ofActive": "Etkin",
    "ofArchived": "Arşivlendi",
    "ofEmpty": "Henüz push bildirimi yok.",
    "ofMissing": "Dikkat: veritabanında push bildirimleri için tabloların (bir kısmı) henüz yok. supabase/migration-014-aanbiedingen.sql dosyasını çalıştır. O zamana kadar hiçbir şey kaydedilemez.",
    "ofReuse": "Yeniden kullan",
    "ofCopied": "Kopya taslak olarak oluşturuldu. Saatler boş bırakıldı. Düzenle, sonra Etkin yap.",
    "ofArchive": "Arşivle",
    "ofArchiveAsk": "Bu push bildirimi arşivlensin mi? Kayıtlı kalır ve sonra yeniden kullanabilirsin.",
    "ofArchivedMsg": "Arşivlendi.",
    "ofNew": "Yeni push bildirimi",
    "ofNoTitle": "(başlıksız)",
    "ofStatus": "Durum",
    "ofCatsH": "Kategoriler",
    "ofCatsNone": "Henüz adı olan kategori yok. Önce Push bildirimleri için kategoriler bölümünde onlara ad ver.",
    "pfNotifH": "Bildirimin metni (insanların telefonda gördüğü)",
    "pfNotifHint": "Kısa ve net: telefondaki bildirimde bu yazar. Dokunan kişi için reklam metninin olduğu sayfa açılır.",
    "pfTitle": "Bildirimin başlığı (en fazla 40 karakter)",
    "pfMessage": "Bildirimdeki mesaj (en fazla 120 karakter)",
    "pfPageH": "Sayfadaki metin (fotoğrafın altındaki reklam metni)",
    "pfPageHint": "Bildirime dokunduktan sonra okunan metin budur.",
    "pfPageText": "Reklam metni",
    "phH": "Fotoğraf ve video",
    "phLogoBar": "Hello Kos logosu (her zaman en üstte)",
    "phHeaderH": "Üstteki fotoğraf, logonun altında",
    "phHeaderDefault": "Ana sayfanın standart fotoğrafı",
    "phHeaderOwn": "Kendi fotoğrafın",
    "phHeaderNone": "Üstte fotoğraf yok",
    "phExtraH": "Ek fotoğraf veya video (isteğe bağlı)",
    "phExtraHint": "Üstteki fotoğrafın altına gelir. Video mp4 veya webm olmalı, en fazla 50 MB.",
    "phExtraNone": "Ek bir şey yok",
    "phExtraPhoto": "Fotoğraf",
    "phExtraVideo": "Video",
    "phPickVideo": "Video seç",
    "phVideoBad": "mp4 veya webm türünde bir video seç.",
    "phVideoBig": "Bu video çok büyük ({mb} MB). En fazla 50 MB olabilir. Kısalt veya küçült ve yeniden dene.",
    "pfUploading": "Kaydediliyor… video yüklemek biraz sürebilir.",
    "btH": "Düğmeler",
    "btHint": "Göstermek için bir düğmeyi aç. Kapalı bir düğme görünmez.",
    "btRoute": "Yol tarifi",
    "btOrder": "Sipariş ver, rezervasyon yap veya ayırt",
    "btOrderLabel": "Düğmedeki yazı",
    "btOrderOrder": "Sipariş ver",
    "btOrderReserve": "Rezervasyon yap",
    "btOrderHow": "Sipariş nasıl yapılır?",
    "btOrderWa": "WhatsApp ile",
    "btOrderLink": "Bir web sitesi veya sipariş sayfası ile",
    "btOrderWaNum": "Sipariş için WhatsApp numarası",
    "btOrderUrl": "Web sitesi veya sipariş sayfasının bağlantısı",
    "btNeedFill": "Bunu doldur veya düğmeyi kapat.",
    "ofPhone": "Telefon numarası",
    "ofWa": "WhatsApp numarası",
    "ofPlace": "Yerin adı (yol tarifi için)",
    "ofCoords": "Yol tarifi için koordinatlar (Google)",
    "ofOpenLink": "Bağlantıyı aç",
    "ofBadPhone": "Bu bir telefon numarası değil.",
    "ofNeedTitle": "Bir başlık yaz.",
    "tmH": "Ne zaman",
    "tmHint": "Tüm saatler Yunanistan saatidir (Avrupa/Atina), saat başına kadar. Bu saatlerin dışında ziyaretçi, kampanyanın henüz başlamadığını ya da bittiğini söyleyen dostça bir mesaj görür. Otomatik gönderim sonraki bir adımda gelecek; gönderim saati burada şimdiden kaydedilir.",
    "tmFrom": "Şu tarihten itibaren görünür",
    "tmUntil": "Şu tarihe kadar görünür",
    "tmSend": "Gönderim zamanı",
    "tmClear": "Temizle",
    "tmBad": "Görünürlük bitişi, başlangıçtan sonra olmalı.",
    "tmSendLate": "Gönderim, görünürlüğün bitişinden önce olmalı.",
    "ofSave": "Push bildirimini kaydet",
    "ofSavedNoI18n": "Kaydedildi. Çeviri olmadı; Felemenkçe metin kalıyor.",
    "ofPhotoFail": "Kaydedildi, ama bir fotoğraf veya video olmadı. Yeniden dene.",
    "ofSaveFail": "Kaydetme olmadı:",
    "ofSend": "Bildirim gönder",
    "ofSendLater": "Sonraki bir adımda gelecek. O zaman bu push bildirimini buradan gönderebilirsin.",
    "ofLastSent": "Son gönderim:",
    "ofNeverSent": "Henüz gönderilmedi.",
    "ofCreated": "Oluşturulma tarihi",
    "pcH": "Push bildirimleri için kategoriler",
    "pcIntro": "Bunlar turistin ileride push bildirimleri için alacağı seçeneklerdir. Felemenkçe adı olmayan bir kategori ziyaretçilerden gizlenir. Boş diller kaydederken otomatik çevrilir.",
    "pcSlot": "Yer {n}",
    "pcVisible": "Görünür",
    "pcHidden": "Gizli (adı yok)",
    "pcUp": "Yukarı",
    "pcDown": "Aşağı",
    "pcAdd": "+ Kategori ekle",
    "pcSave": "Kategorileri kaydet",
    "pcSavedNoI18n": "Kaydedildi. Tüm çeviriler olmadı; onları kendin yaz.",
    "pvBtn": "Önizlemeyi gör",
    "pvTitle": "Önizleme",
    "pvClose": "Kapat",
    "pvHint": "Formda şu an yazanlarla böyle görünür; henüz kaydetmemiş olsan bile. Önizlemede saatler dikkate alınmaz.",
    "pvLangH": "Önizleme dili",
    "pvNotifH": "Bildirim telefonda böyle görünür",
    "pvPageH": "Sayfa böyle görünür",
    "pvNow": "şimdi",
    "pvNoTitle": "(henüz başlık yok)",
    "pvTrans": "Çevriliyor…",
    "pvTransFail": "Çeviri yapılamadı; Felemenkçe metni görüyorsun.",
    "pvNoteStatus": "Dikkat: durum şu an “{status}”. Ziyaretçiler bu sayfayı ancak durum Aktif olunca görür; o zamana kadar “bulunamadı” görürler.",
    "pvNoteNotYet": "Dikkat: ziyaretçiler bu sayfayı şu an göremez. {when} tarihinden itibaren görünür. O zamana kadar “henüz başlamadı” görürler.",
    "pvNoteGone": "Dikkat: görünürlük süresi bitti ({when}). Ziyaretçiler şu an “maalesef bu kampanya sona erdi” görür.",
    "pvNoteMissing": "Bu düğmeler açık ama henüz (doğru) doldurulmamış, bu yüzden ziyaretçiler görmez: {list}.",
    "btOrderBook": "Ayırt",
    "ofSending": "Gönderiliyor…",
    "ofSendInfo": "Önce bildirimin kaç kişiye gideceğini görürsün. Ancak ‘Tamam’a bastıktan sonra gönderilir.",
    "ofSendInfoLater": "Planlandı: bildirim {t} (Kos saati) tarihinde ulaşır. Önce kaç kişiye gideceğini görürsün.",
    "ofSendSaveFirst": "Önce kaydet. Sonra bildirimi gönderebilirsin.",
    "ofSendNeedActive": "Gönderebilmek için durumu ‘Aktif’ yap ve kaydet.",
    "ofSendNeedText": "Bir başlık ve kısa bir mesaj yaz ve kaydet.",
    "ofSendExpired": "Bu push mesajının süresi doldu (‘Şu tarihe kadar görünür’ geçti). Tarihi değiştir ve kaydet.",
    "ofSendTooFar": "Gönderim zamanı 30 günden daha ileride. Daha erken bir zaman seç ve kaydet.",
    "ofSendCounting": "Bildirimleri açık olan kişiler sayılıyor…",
    "ofSendAsk": "Yaklaşık {n} kişiye gönderilsin mi?",
    "ofSendAskLater": "Bildirim {t} (Kos saati) tarihinde ulaşır.",
    "ofSentOk": "Gönderildi! Bildirim şimdi yaklaşık {n} kişiye gidiyor.",
    "ofSentLater": "Planlandı! Bildirim {t} (Kos saati) tarihinde yaklaşık {n} kişiye gidecek.",
    "ofSendNoOne": "Bu konu için henüz kimse bildirimleri açmadı. Hiçbir şey gönderilmedi.",
    "ofSendNotDeployed": "Gönderme henüz kurulmadı: ‘send-push’ fonksiyonu henüz Supabase'de yok. Hiçbir şey gönderilmedi.",
    "ofSendNoKey": "OneSignal anahtarı Supabase'de hâlâ eksik (gizli ONESIGNAL_REST_API_KEY). Hiçbir şey gönderilmedi.",
    "ofSendNoMigration": "Bildirim listesi henüz yok. Önce Supabase'de migration-016'yı çalıştır.",
    "ofSendNotOwner": "Bildirimleri yalnızca sahip gönderebilir. Tekrar giriş yap ve yeniden dene.",
    "ofSendFail": "Gönderme başarısız oldu. Lütfen daha sonra tekrar dene."
  },
  "es": {
    "offersH": "Mensajes push",
    "ofIntro": "Crea aquí mensajes push y guárdalos. Los mensajes push antiguos se conservan para que puedas usarlos de nuevo más adelante.",
    "ofAdd": "+ Añadir mensaje push",
    "ofCatsBtn": "Categorías para mensajes push",
    "ofBackList": "← Volver a los mensajes push",
    "ofShow": "Mostrar",
    "ofAll": "Todos",
    "ofDraft": "Borrador",
    "ofActive": "Activo",
    "ofArchived": "Archivado",
    "ofEmpty": "Todavía no hay mensajes push.",
    "ofMissing": "Atención: a la base de datos aún le faltan (algunas) tablas de mensajes push. Ejecuta supabase/migration-014-aanbiedingen.sql. Hasta entonces no se puede guardar nada.",
    "ofReuse": "Usar de nuevo",
    "ofCopied": "Copia creada como borrador. Las horas se han dejado vacías. Modifícala y luego ponla en Activo.",
    "ofArchive": "Archivar",
    "ofArchiveAsk": "¿Archivar este mensaje push? Se conserva y podrás usarlo de nuevo más adelante.",
    "ofArchivedMsg": "Archivado.",
    "ofNew": "Nuevo mensaje push",
    "ofNoTitle": "(sin título)",
    "ofStatus": "Estado",
    "ofCatsH": "Categorías",
    "ofCatsNone": "Todavía no hay categorías con nombre. Ponles primero un nombre en Categorías para mensajes push.",
    "pfNotifH": "Texto de la notificación (lo que la gente ve en su teléfono)",
    "pfNotifHint": "Corto y claro: esto aparece en la notificación del teléfono. Quien la toca abre la página con el texto publicitario.",
    "pfTitle": "Título de la notificación (máximo 40 caracteres)",
    "pfMessage": "Mensaje en la notificación (máximo 120 caracteres)",
    "pfPageH": "Texto en la página (el texto publicitario bajo la foto)",
    "pfPageHint": "Es el texto que se lee después de tocar la notificación.",
    "pfPageText": "Texto publicitario",
    "phH": "Foto y vídeo",
    "phLogoBar": "Logotipo de Hello Kos (siempre arriba)",
    "phHeaderH": "Foto arriba, bajo el logotipo",
    "phHeaderDefault": "Foto estándar de la página de inicio",
    "phHeaderOwn": "Foto propia",
    "phHeaderNone": "Sin foto arriba",
    "phExtraH": "Foto o vídeo extra (opcional)",
    "phExtraHint": "Va debajo de la foto de arriba. Un vídeo es mp4 o webm, máximo 50 MB.",
    "phExtraNone": "Nada extra",
    "phExtraPhoto": "Foto",
    "phExtraVideo": "Vídeo",
    "phPickVideo": "Elegir vídeo",
    "phVideoBad": "Elige un vídeo de tipo mp4 o webm.",
    "phVideoBig": "Este vídeo es demasiado grande ({mb} MB). Puede ocupar como máximo 50 MB. Acórtalo o hazlo más pequeño e inténtalo de nuevo.",
    "pfUploading": "Guardando… subir un vídeo puede tardar un poco.",
    "btH": "Botones",
    "btHint": "Activa un botón para mostrarlo. Un botón desactivado no se ve.",
    "btRoute": "Ruta",
    "btOrder": "Pedir, reservar o reservar ahora",
    "btOrderLabel": "Texto del botón",
    "btOrderOrder": "Pedir",
    "btOrderReserve": "Reservar",
    "btOrderHow": "¿Cómo funciona el pedido?",
    "btOrderWa": "Por WhatsApp",
    "btOrderLink": "Por un sitio web o página de pedidos",
    "btOrderWaNum": "Número de WhatsApp para pedir",
    "btOrderUrl": "Enlace al sitio web o a la página de pedidos",
    "btNeedFill": "Rellena esto o desactiva el botón.",
    "ofPhone": "Número de teléfono",
    "ofWa": "Número de WhatsApp",
    "ofPlace": "Nombre del lugar (para la ruta)",
    "ofCoords": "Coordenadas para la ruta (Google)",
    "ofOpenLink": "Abrir enlace",
    "ofBadPhone": "Esto no es un número de teléfono.",
    "ofNeedTitle": "Escribe un título.",
    "tmH": "Cuándo",
    "tmHint": "Todas las horas son hora de Grecia (Europa/Atenas), en punto. Fuera de estas horas el visitante ve un mensaje amable de que la oferta aún no ha empezado o ya ha terminado. El envío automático llegará en un paso posterior; la hora de envío ya se guarda aquí.",
    "tmFrom": "Visible desde",
    "tmUntil": "Visible hasta",
    "tmSend": "Enviar el",
    "tmClear": "Borrar",
    "tmBad": "“Visible hasta” debe ser posterior a “Visible desde”.",
    "tmSendLate": "El envío debe ser antes del fin de la visibilidad.",
    "ofSave": "Guardar mensaje push",
    "ofSavedNoI18n": "Guardado. La traducción no ha funcionado; se queda el texto en neerlandés.",
    "ofPhotoFail": "Guardado, pero una foto o un vídeo no ha funcionado. Inténtalo otra vez.",
    "ofSaveFail": "No se ha podido guardar:",
    "ofSend": "Enviar notificación",
    "ofSendLater": "Llegará en un paso posterior. Entonces podrás enviar desde aquí este mensaje push.",
    "ofLastSent": "Último envío:",
    "ofNeverSent": "Aún no enviado.",
    "ofCreated": "Creado el",
    "pcH": "Categorías para mensajes push",
    "pcIntro": "Estas son las opciones que el turista tendrá más adelante para los mensajes push. Una categoría sin nombre en neerlandés queda oculta para los visitantes. Los idiomas vacíos se traducen automáticamente al guardar.",
    "pcSlot": "Lugar {n}",
    "pcVisible": "Visible",
    "pcHidden": "Oculta (sin nombre)",
    "pcUp": "Arriba",
    "pcDown": "Abajo",
    "pcAdd": "+ Añadir categoría",
    "pcSave": "Guardar categorías",
    "pcSavedNoI18n": "Guardado. No todas las traducciones han funcionado; rellénalas tú.",
    "pvBtn": "Ver vista previa",
    "pvTitle": "Vista previa",
    "pvClose": "Cerrar",
    "pvHint": "Así se ve con lo que hay ahora en el formulario, aunque todavía no hayas guardado. Las horas no cuentan en la vista previa.",
    "pvLangH": "Idioma de la vista previa",
    "pvNotifH": "Así se ve la notificación en el teléfono",
    "pvPageH": "Así se ve la página",
    "pvNow": "ahora",
    "pvNoTitle": "(aún sin título)",
    "pvTrans": "Traduciendo…",
    "pvTransFail": "La traducción no ha funcionado; ves el texto en neerlandés.",
    "pvNoteStatus": "Atención: el estado ahora es “{status}”. Los visitantes solo ven esta página cuando el estado es Activo; hasta entonces ven “no encontrada”.",
    "pvNoteNotYet": "Atención: los visitantes todavía no ven esta página. Será visible desde el {when}. Hasta entonces ven “todavía no ha empezado”.",
    "pvNoteGone": "Atención: la visibilidad ya ha terminado ({when}). Los visitantes ven ahora “lo sentimos, esta oferta ya ha terminado”.",
    "pvNoteMissing": "Estos botones están activados pero aún no (bien) rellenados, así que los visitantes no los ven: {list}.",
    "btOrderBook": "Reservar ahora",
    "ofSending": "Enviando…",
    "ofSendInfo": "Primero verás a cuántas personas llega la notificación. Solo se envía después de tu ‘Aceptar’.",
    "ofSendInfoLater": "Programada: la notificación llega el {t} (hora de Kos). Primero verás a cuántas personas llega.",
    "ofSendSaveFirst": "Guarda primero. Después podrás enviar la notificación.",
    "ofSendNeedActive": "Pon el estado en ‘Activo’ y guarda para poder enviar.",
    "ofSendNeedText": "Escribe un título y un mensaje corto y guarda.",
    "ofSendExpired": "Este mensaje push ha caducado (‘Visible hasta’ ya pasó). Cambia la fecha y guarda.",
    "ofSendTooFar": "El envío está a más de 30 días. Elige una hora anterior y guarda.",
    "ofSendCounting": "Contando cuántas personas tienen las notificaciones activadas…",
    "ofSendAsk": "¿Enviar a unas {n} personas?",
    "ofSendAskLater": "La notificación llega el {t} (hora de Kos).",
    "ofSentOk": "¡Enviada! La notificación va ahora a unas {n} personas.",
    "ofSentLater": "¡Programada! La notificación llega el {t} (hora de Kos) a unas {n} personas.",
    "ofSendNoOne": "Nadie ha activado todavía las notificaciones para este tema. No se ha enviado nada.",
    "ofSendNotDeployed": "El envío aún no está instalado: la función ‘send-push’ todavía no está en Supabase. No se ha enviado nada.",
    "ofSendNoKey": "Todavía falta la clave de OneSignal en Supabase (secreto ONESIGNAL_REST_API_KEY). No se ha enviado nada.",
    "ofSendNoMigration": "La lista de notificaciones aún no existe. Ejecuta primero migration-016 en Supabase.",
    "ofSendNotOwner": "Solo el propietario puede enviar notificaciones. Inicia sesión de nuevo e inténtalo otra vez.",
    "ofSendFail": "El envío no ha funcionado. Inténtalo más tarde."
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
  function sw(id, key) {
    return '<label class="sw-row"><span data-i18n="' + key + '"></span><span class="sw"><input type="checkbox" id="' + id + '" role="switch"><span class="slider"></span></span></label>';
  }
  function hourOptions() {
    var out = "";
    for (var h = 0; h < 24; h++) { var v = (h < 10 ? "0" : "") + h; out += '<option value="' + v + '">' + v + ':00</option>'; }
    return out;
  }
  function timeRow(prefix, key) {
    return '<div class="tm-row"><span class="tm-title" data-i18n="' + key + '"></span>' +
      '<div class="tm-fields"><input type="date" id="' + prefix + '-date" aria-label="Datum">' +
      '<select id="' + prefix + '-hour" aria-label="Uur">' + hourOptions() + '</select>' +
      '<button class="btn-mini" type="button" data-tm-clear="' + prefix + '"><span data-i18n="tmClear"></span></button></div></div>';
  }
  function build() {
    var main = document.querySelector("main.main");
    if (!main || $("view-offers")) return;
    var host = document.createElement("div");
    host.innerHTML =
      '<section class="panel" id="view-offers" hidden>' +
        '<button class="btn-wide" type="button" id="of-back"><span data-i18n="backBeheer">Terug naar beheerstartpagina</span></button>' +
        '<h2 data-i18n="offersH">Pushberichten</h2>' +
        '<p class="note" data-i18n="ofIntro"></p>' +
        '<p class="notice" id="of-missing" hidden data-i18n="ofMissing"></p>' +
        '<div class="of-toolbar">' +
          '<button class="btn-wide primary" type="button" id="of-add"><span data-i18n="ofAdd"></span></button>' +
          '<button class="btn-wide" type="button" id="of-cats"><span data-i18n="ofCatsBtn"></span></button>' +
        '</div>' +
        '<div class="form of-filter"><label><span data-i18n="ofShow">Tonen</span><select id="of-filter"></select></label></div>' +
        '<p class="msg" id="of-listmsg" hidden></p>' +
        '<ul class="list" id="of-list"></ul>' +
        '<p class="note" id="of-empty" hidden data-i18n="ofEmpty"></p>' +
      '</section>' +
      '<section class="panel" id="view-offer" hidden>' +
        '<p class="msg" id="of-msg" hidden></p>' +
        '<form class="form" id="of-form" novalidate>' +
          '<button class="btn-wide" type="button" id="of-back2"><span data-i18n="ofBackList"></span></button>' +
          '<p class="notice" id="of-form-missing" hidden data-i18n="ofMissing"></p>' +
          '<h2 id="of-heading"></h2>' +
          '<button class="btn-wide primary of-preview-btn" type="button" data-pv-open><span data-i18n="pvBtn"></span></button>' +
          // 1. what people see on their phone
          '<div class="card-block blue">' +
            '<h3 data-i18n="pfNotifH"></h3>' +
            '<p class="hint" data-i18n="pfNotifHint"></p>' +
            '<label><span data-i18n="pfTitle"></span><input id="of-title" maxlength="40" autocomplete="off"><span class="counter" id="of-title-n"></span></label>' +
            '<label><span data-i18n="pfMessage"></span><textarea id="of-message" maxlength="120" rows="3"></textarea><span class="counter" id="of-message-n"></span></label>' +
          '</div>' +
          // 2. the page
          '<div class="card-block gold">' +
            '<h3 data-i18n="pfPageH"></h3>' +
            '<p class="hint" data-i18n="pfPageHint"></p>' +
            '<label><span data-i18n="pfPageText"></span><textarea id="of-body" rows="7"></textarea></label>' +
          '</div>' +
          // 3. photos and video
          '<div class="card-block">' +
            '<h3 data-i18n="phH"></h3>' +
            '<div class="of-logobar"><img class="of-logo-real" src="img/hk/logo-header.svg" width="977" height="418" alt="Hello Kos"><span data-i18n="phLogoBar"></span></div>' +
            '<p class="of-sub" data-i18n="phHeaderH"></p>' +
            '<label class="check"><input type="radio" name="of-header" value="default"> <span data-i18n="phHeaderDefault"></span></label>' +
            '<label class="check"><input type="radio" name="of-header" value="own"> <span data-i18n="phHeaderOwn"></span></label>' +
            '<label class="check"><input type="radio" name="of-header" value="none"> <span data-i18n="phHeaderNone"></span></label>' +
            '<img class="of-hero-preview" id="of-hero-preview" alt="">' +
            '<button class="btn-wide" type="button" id="of-hero-pick" hidden><span data-i18n="pickPhoto"></span></button>' +
            '<input class="file-input" id="of-hero-file" type="file" accept="image/*,.heic,.heif">' +
            '<hr class="of-hr">' +
            '<p class="of-sub" data-i18n="phExtraH"></p>' +
            '<p class="hint" data-i18n="phExtraHint"></p>' +
            '<label class="check"><input type="radio" name="of-extra" value="none"> <span data-i18n="phExtraNone"></span></label>' +
            '<label class="check"><input type="radio" name="of-extra" value="photo"> <span data-i18n="phExtraPhoto"></span></label>' +
            '<label class="check"><input type="radio" name="of-extra" value="video"> <span data-i18n="phExtraVideo"></span></label>' +
            '<img class="of-hero-preview" id="of-extra-img" alt="" hidden>' +
            '<video class="of-hero-preview" id="of-extra-video" controls playsinline preload="metadata" hidden></video>' +
            '<button class="btn-wide" type="button" id="of-extra-pick" hidden><span id="of-extra-pick-t"></span></button>' +
            '<p class="local-msg" id="of-extra-msg" hidden></p>' +
            '<input class="file-input" id="of-extra-photo-file" type="file" accept="image/*,.heic,.heif">' +
            '<input class="file-input" id="of-extra-video-file" type="file" accept="video/mp4,video/webm,.mp4,.webm">' +
          '</div>' +
          // 4. buttons with switches
          '<div class="card-block gold">' +
            '<h3 data-i18n="btH"></h3>' +
            '<p class="hint" data-i18n="btHint"></p>' +
            '<div class="bt-card">' + sw("of-on-phone", "btnCall") +
              '<div class="bt-body" id="of-body-phone" hidden>' +
                '<label><span data-i18n="ofPhone"></span><input id="of-phone" type="text" inputmode="tel" data-i18n="phoneHint" placeholder="Vergeet de +30 niet"></label>' +
                '<div class="btn-logo-row"><button class="btn-logo call" type="button" id="of-call"></button></div>' +
              '</div></div>' +
            '<div class="bt-card">' + sw("of-on-wa", "btnWa") +
              '<div class="bt-body" id="of-body-wa" hidden>' +
                '<label><span data-i18n="ofWa"></span><input id="of-wa" type="text" inputmode="tel" data-i18n="phoneHint" placeholder="Vergeet de +30 niet"></label>' +
                '<div class="btn-logo-row"><button class="btn-logo wa" type="button" id="of-wa-open"></button></div>' +
              '</div></div>' +
            '<div class="bt-card">' + sw("of-on-route", "btRoute") +
              '<div class="bt-body" id="of-body-route" hidden>' +
                '<label><span data-i18n="ofPlace"></span><input id="of-place" maxlength="120" autocomplete="off"></label>' +
                '<label><span data-i18n="ofCoords"></span><span class="hint" data-i18n="coordsHint">Bijvoorbeeld 36.8932, 27.2877</span><input id="of-coords" inputmode="text" autocomplete="off"></label>' +
                '<div class="btn-logo-row"><button class="btn-logo gmaps" type="button" id="of-gmaps"></button><button class="btn-logo apple" type="button" id="of-apple"></button></div>' +
              '</div></div>' +
            '<div class="bt-card">' + sw("of-on-order", "btOrder") +
              '<div class="bt-body" id="of-body-order" hidden>' +
                '<p class="of-sub" data-i18n="btOrderLabel"></p>' +
                '<label class="check"><input type="radio" name="of-order-label" value="order"> <span data-i18n="btOrderOrder"></span></label>' +
                '<label class="check"><input type="radio" name="of-order-label" value="reserve"> <span data-i18n="btOrderReserve"></span></label>' +
                '<label class="check"><input type="radio" name="of-order-label" value="book"> <span data-i18n="btOrderBook"></span></label>' +
                '<p class="of-sub" data-i18n="btOrderHow"></p>' +
                '<label class="check"><input type="radio" name="of-order-mode" value="whatsapp"> <span data-i18n="btOrderWa"></span></label>' +
                '<label class="check"><input type="radio" name="of-order-mode" value="link"> <span data-i18n="btOrderLink"></span></label>' +
                '<div id="of-order-wa-box"><label><span data-i18n="btOrderWaNum"></span><input id="of-order-wa" type="text" inputmode="tel" data-i18n="phoneHint" placeholder="Vergeet de +30 niet"></label>' +
                  '<div class="btn-logo-row"><button class="btn-logo wa" type="button" id="of-order-wa-open"></button></div></div>' +
                '<div id="of-order-link-box"><div class="url-row"><label><span data-i18n="btOrderUrl"></span><input id="of-order-url" type="text" inputmode="url" autocapitalize="off" placeholder="https://"></label>' +
                  '<button class="btn-logo open" type="button" id="of-order-url-open"></button></div></div>' +
              '</div></div>' +
          '</div>' +
          // 5. times
          '<div class="card-block blue">' +
            '<h3 data-i18n="tmH"></h3>' +
            '<p class="hint" data-i18n="tmHint"></p>' +
            timeRow("tm-from", "tmFrom") + timeRow("tm-until", "tmUntil") + timeRow("tm-send", "tmSend") +
          '</div>' +
          // 6. status and categories
          '<div class="card-block">' +
            '<label><span data-i18n="ofStatus">Status</span><select id="of-status"></select></label>' +
            '<h3 data-i18n="ofCatsH"></h3>' +
            '<div class="of-checks" id="of-cats-box"></div>' +
            '<p class="note" id="of-cats-none" hidden data-i18n="ofCatsNone"></p>' +
            '<p class="of-hint-box" id="of-created" hidden></p>' +
          '</div>' +
          '<div class="card-block plain">' +
            '<button class="btn-wide of-send" type="button" id="of-send" disabled><span data-i18n="ofSend"></span></button>' +
            '<p class="of-hint-box" id="of-send-hint"></p>' +
            '<p class="msg" id="of-send-msg" hidden></p>' +
            '<p class="of-hint-box" id="of-sentinfo"></p>' +
          '</div>' +
          '<button class="btn-wide primary of-preview-btn" type="button" data-pv-open><span data-i18n="pvBtn"></span></button>' +
          '<button class="btn" type="submit" id="of-save" data-i18n="ofSave"></button>' +
          '<div class="of-actions">' +
            '<button class="btn-wide" type="button" id="of-reuse" hidden><span data-i18n="ofReuse"></span></button>' +
            '<button class="btn-wide danger" type="button" id="of-archive" hidden><span data-i18n="ofArchive"></span></button>' +
          '</div>' +
        '</form>' +
      '</section>' +
      '<section class="panel" id="view-pcats" hidden>' +
        '<button class="btn-wide" type="button" id="pc-back"><span data-i18n="ofBackList"></span></button>' +
        '<h2 data-i18n="pcH"></h2>' +
        '<p class="note" data-i18n="pcIntro"></p>' +
        '<p class="notice" id="pc-missing" hidden data-i18n="ofMissing"></p>' +
        '<p class="msg" id="pc-msg" hidden></p>' +
        '<div class="form" id="pc-list"></div>' +
        '<button class="btn-wide" type="button" id="pc-add"><span data-i18n="pcAdd"></span></button>' +
        '<button class="btn" type="button" id="pc-save" data-i18n="pcSave"></button>' +
      '</section>';
    while (host.firstChild) main.appendChild(host.firstChild);
    buildPreview();
    function logo(id, svg, key) {
      var b = $(id);
      b.innerHTML = icon(svg) + '<span data-i18n="' + key + '"></span>';
      b.querySelector("span").textContent = tx(key);
    }
    logo("of-call", "call", "btnCall");
    logo("of-wa-open", "wa", "btnWa");
    logo("of-gmaps", "gmaps", "openMaps");
    logo("of-apple", "apple", "openApple");
    logo("of-order-wa-open", "wa", "btnWa");
    logo("of-order-url-open", "open", "ofOpenLink");
    ["view-offers", "view-offer", "view-pcats", "pv"].forEach(function (id) {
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
  var dirty = false;
  var sending = false;
  var sendNote = null;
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

  // ------------------------------------------------------------------ times (Europe/Athens, to the hour)
  var TZ = "Europe/Athens";
  var tzFmt = null;
  function tzParts(ts) {
    if (!tzFmt) tzFmt = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    var out = {};
    tzFmt.formatToParts(new Date(ts)).forEach(function (p) { out[p.type] = p.value; });
    return out;
  }
  function tzOffset(ts) {
    var p = tzParts(ts);
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ts / 1000) * 1000;
  }
  // "2026-07-01" + "12" in Athens time -> ISO string in UTC. Empty date -> null.
  function athensToIso(dateStr, hour) {
    var m = String(dateStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    var guess = Date.UTC(+m[1], +m[2] - 1, +m[3], +hour, 0, 0);
    var ts = guess - tzOffset(guess);
    ts = guess - tzOffset(ts);
    return new Date(ts).toISOString();
  }
  function isoToAthens(iso) {
    var ms = Date.parse(iso);
    if (isNaN(ms)) return { date: "", hour: "09" };
    var p = tzParts(ms);
    return { date: p.year + "-" + p.month + "-" + p.day, hour: p.hour };
  }
  var TM = [["tm-from", "visible_from", "00"], ["tm-until", "visible_until", "23"], ["tm-send", "send_at", "09"]];
  function fillTimes(row) {
    TM.forEach(function (c) {
      var v = row && row[c[1]] ? isoToAthens(row[c[1]]) : { date: "", hour: c[2] };
      $(c[0] + "-date").value = v.date;
      $(c[0] + "-hour").value = v.hour;
    });
  }
  function fmtDateTime(iso) {
    if (!iso) return "";
    var v = isoToAthens(iso);
    var d = v.date.split("-");
    return d[2] + "-" + d[1] + "-" + d[0] + " " + v.hour + ":00";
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
      if (row.visible_until) metaParts.push(tx("tmUntil") + " " + fmtDateTime(row.visible_until));
      var names = offerCatNames(row.id);
      if (names.length) metaParts.push(names.join(", "));
      li.appendChild(el("span", "meta", metaParts.filter(Boolean).join(" · ")));
      var acts = el("div", "cb-actions");
      acts.appendChild(miniButton("ofReuse", "", function () { reuse(row); }));
      if (row.status !== "archived") acts.appendChild(miniButton("ofArchive", "danger", function () { archive(row.id, true); }));
      li.appendChild(acts);
      function open() { B.go("pushberichten/" + row.id); }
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
      else B.go("pushberichten");
    });
  }

  // "Opnieuw gebruiken": a copy as a new draft; the old pushbericht stays as it is.
  // The times (visible from/until, send time) and last_sent_at are left empty in the copy.
  function reuse(row) {
    var newId = uuid();
    var copy = {
      id: newId, supplier_id: row.supplier_id || null, status: "draft",
      title: row.title || "", message: row.message || null, body: row.body || null, i18n: row.i18n || null,
      header_mode: row.header_mode || "default", hero_url: row.hero_url || null,
      media_type: row.media_type || null, media_url: row.media_url || null,
      show_phone: !!row.show_phone, phone: row.phone || null,
      show_whatsapp: !!row.show_whatsapp, whatsapp: row.whatsapp || null,
      show_route: !!row.show_route, place_name: row.place_name || null,
      lat: row.lat == null ? null : row.lat, lng: row.lng == null ? null : row.lng,
      show_order: !!row.show_order, order_label: row.order_label || "order", order_mode: row.order_mode || "whatsapp",
      order_whatsapp: row.order_whatsapp || null, order_url: row.order_url || null,
      visible_from: null, visible_until: null, send_at: null,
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
      B.go("pushberichten/" + newId);
    }).catch(function (err) {
      var id = $("view-offers").hidden ? "of-msg" : "of-listmsg";
      say(id, "ofSaveFail", false, B.errText(err));
    });
  }


  // ------------------------------------------------------------------ pushbericht form
  var MAX_VIDEO = 52428800; // 50 MB, same as the storage bucket limit in migration-014
  function blankOffer() {
    return {
      id: uuid(), isNew: true, row: null, status: "draft", catIds: [], i18n: null,
      header: { mode: "default", url: "", blob: null, preview: "" },
      extra: { type: "none", url: "", blob: null, file: null, preview: "" }
    };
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
      if (!o.data) { B.go("pushberichten", { replace: true }); return; }
      var row = o.data;
      cur = {
        id: row.id, isNew: false, row: row, status: row.status,
        header: { mode: row.header_mode || (row.hero_url ? "own" : "default"), url: row.hero_url || "", blob: null, preview: "" },
        extra: { type: row.media_type || "none", url: row.media_url || "", blob: null, file: null, preview: "" },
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
  function setRadio(name, value) {
    Array.prototype.forEach.call(document.querySelectorAll('input[name="' + name + '"]'), function (r) { r.checked = r.value === value; });
  }
  function renderHeader() {
    var mode = cur.header.mode;
    setRadio("of-header", mode);
    $("of-hero-pick").hidden = mode !== "own";
    var img = $("of-hero-preview");
    img.hidden = mode === "none";
    if (mode === "own") img.src = cur.header.preview || cur.header.url || HERO_DEFAULT;
    else img.src = HERO_DEFAULT;
  }
  function renderExtra() {
    var type = cur.extra.type;
    setRadio("of-extra", type);
    var src = cur.extra.preview || cur.extra.url || "";
    var img = $("of-extra-img"), video = $("of-extra-video");
    img.hidden = !(type === "photo" && src);
    video.hidden = !(type === "video" && src);
    if (type === "photo" && src) img.src = src;
    if (type === "video" && src) { if (video.getAttribute("src") !== src) video.src = src; }
    else { video.removeAttribute("src"); try { video.load(); } catch (e) {} }
    $("of-extra-pick").hidden = type === "none";
    $("of-extra-pick-t").textContent = tx(type === "video" ? "phPickVideo" : "pickPhoto");
  }
  function renderBtnBodies() {
    [["of-on-phone", "of-body-phone"], ["of-on-wa", "of-body-wa"], ["of-on-route", "of-body-route"], ["of-on-order", "of-body-order"]].forEach(function (p) {
      $(p[1]).hidden = !$(p[0]).checked;
    });
    var mode = checkedValue("of-order-mode");
    $("of-order-wa-box").hidden = mode !== "whatsapp";
    $("of-order-link-box").hidden = mode !== "link";
  }
  function checkedValue(name) {
    var r = document.querySelector('input[name="' + name + '"]:checked');
    return r ? r.value : "";
  }
  function renderCounters() {
    $("of-title-n").textContent = $("of-title").value.length + "/40";
    $("of-message-n").textContent = $("of-message").value.length + "/120";
  }
  function renderSentInfo() {
    var row = cur && cur.row;
    $("of-sentinfo").textContent = row && row.last_sent_at ? tx("ofLastSent") + " " + fmtDateTime(row.last_sent_at) : tx("ofNeverSent");
    var made = $("of-created");
    if (row && row.created_at) { made.hidden = false; made.textContent = tx("ofCreated") + " " + fmtDate(row.created_at); }
    else made.hidden = true;
    $("of-heading").textContent = cur && cur.isNew ? tx("ofNew") : (trim(cur && cur.row && cur.row.title) || tx("ofNoTitle"));
  }
  function fillForm() {
    var row = cur.row || {};
    $("of-title").value = row.title || "";
    $("of-message").value = row.message || "";
    $("of-body").value = row.body || "";
    renderCounters();
    $("of-status").textContent = "";
    fillStatusOptions();
    $("of-status").value = cur.status || "draft";
    $("of-cats-box").textContent = "";
    renderCatChecks();
    renderHeader();
    renderExtra();
    localMsg("of-extra-msg", "", false);
    $("of-on-phone").checked = !!row.show_phone;
    $("of-on-wa").checked = !!row.show_whatsapp;
    $("of-on-route").checked = !!row.show_route;
    $("of-on-order").checked = !!row.show_order;
    $("of-phone").value = row.phone || "";
    $("of-wa").value = row.whatsapp || "";
    $("of-place").value = row.place_name || "";
    $("of-coords").value = row.lat != null && row.lng != null ? row.lat + ", " + row.lng : "";
    setRadio("of-order-label", row.order_label || "order");
    setRadio("of-order-mode", row.order_mode || "whatsapp");
    $("of-order-wa").value = row.order_whatsapp || "";
    $("of-order-url").value = row.order_url || "";
    renderBtnBodies();
    fillTimes(row);
    $("of-reuse").hidden = cur.isNew;
    $("of-archive").hidden = cur.isNew || cur.status === "archived";
    renderSentInfo();
    dirty = false;
    sendNote = null;
    renderSend();
    if (catsMissing) $("of-form-missing").hidden = false;
    if (flash) { say("of-msg", flash, true); flash = ""; }
  }

  // ------------------------------------------------------------------ sending (Supabase Edge Function "send-push" -> OneSignal)
  function sendBlock() {
    if (!cur || cur.isNew || !cur.row) return "ofSendSaveFirst";
    var row = cur.row;
    if (row.status !== "active") return "ofSendNeedActive";
    if (!trim(row.title) || !trim(row.message)) return "ofSendNeedText";
    if (row.visible_until && Date.parse(row.visible_until) <= Date.now()) return "ofSendExpired";
    return "";
  }
  function renderSend() {
    var btn = $("of-send");
    if (!btn) return;
    var block = sendBlock();
    btn.disabled = sending || !!block;
    btn.querySelector("span").textContent = sending ? tx("ofSending") : tx("ofSend");
    var hint = $("of-send-hint");
    var key = block || (dirty ? "ofSendSaveFirst" : (cur && cur.row && cur.row.send_at && Date.parse(cur.row.send_at) > Date.now() + 60000 ? "ofSendInfoLater" : "ofSendInfo"));
    hint.textContent = fill(tx(key), { t: cur && cur.row && cur.row.send_at ? fmtDateTime(cur.row.send_at) : "" });
    var node = $("of-send-msg");
    if (!sendNote) { node.hidden = true; node.textContent = ""; return; }
    node.hidden = false;
    node.className = "msg " + (sendNote.ok ? "ok" : "bad");
    node.textContent = (fill(tx(sendNote.key), sendNote.vars || {}) + (sendNote.detail ? " (" + sendNote.detail + ")" : "")).trim();
  }
  function fill(text, vars) {
    return String(text || "").replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? String(vars[k]) : m; });
  }
  function sendSay(key, ok, vars, detail) {
    sendNote = key ? { key: key, ok: ok, vars: vars || {}, detail: detail || "" } : null;
    renderSend();
    try { $("of-send-msg").scrollIntoView({ block: "nearest" }); } catch (e) {}
  }
  function siteUrl() {
    var c = window.HK_PUSH_CONFIG;
    return c && c.siteUrl ? c.siteUrl : "https://hellokosbot.github.io/Hello-kos-Website-2/";
  }
  function stop(code, detail) { var e = new Error(code); e.hkCode = code; e.hkDetail = detail || ""; return e; }
  // Turns a functions.invoke error into one of our codes. A function that is not deployed gives 404 or a network error.
  function fnError(err) {
    var name = (err && err.name) || "";
    var ctx = err && err.context;
    if (name === "FunctionsFetchError" || name === "FunctionsRelayError") return Promise.resolve({ code: "not_deployed" });
    if (ctx && typeof ctx.status === "number") {
      var status = ctx.status;
      var read = typeof ctx.clone === "function" ? ctx.clone().json() : (typeof ctx.json === "function" ? ctx.json() : Promise.reject());
      return Promise.resolve(read).then(function (body) {
        if (body && body.error) return { code: String(body.error), detail: body.detail || "" };
        return { code: status === 404 ? "not_deployed" : "http", detail: "HTTP " + status };
      }, function () {
        return { code: status === 404 ? "not_deployed" : "http", detail: "HTTP " + status };
      });
    }
    return Promise.resolve({ code: "unknown", detail: B.errText(err) });
  }
  var SEND_ERR = {
    not_deployed: "ofSendNotDeployed", no_key: "ofSendNoKey", not_owner: "ofSendNotOwner", no_migration: "ofSendNoMigration",
    no_table: "ofSendNoMigration", no_recipients: "ofSendNoOne", not_active: "ofSendNeedActive", no_text: "ofSendNeedText",
    expired: "ofSendExpired", too_far: "ofSendTooFar", no_offer: "ofSendFail", send_failed: "ofSendFail"
  };
  function sendPush() {
    if (sending || !cur) return;
    if (dirty) { sendSay("ofSendSaveFirst", false); return; }
    var block = sendBlock();
    if (block) { sendSay(block, false); return; }
    var state = cur;
    var row = state.row;
    var later = row.send_at && Date.parse(row.send_at) > Date.now() + 60000;
    sending = true;
    sendSay("ofSendCounting", true);
    client().rpc("push_audience_count", { p_offer_id: row.id }).then(function (res) {
      if (res.error) {
        if (/push_audience_count|push_subscribers|does not exist|schema cache|PGRST202/i.test(B.errText(res.error) + " " + (res.error.code || ""))) throw stop("no_migration");
        throw stop("unknown", B.errText(res.error));
      }
      var n = Number(res.data) || 0;
      if (!n) throw stop("no_recipients");
      var ask = fill(tx("ofSendAsk"), { n: n }) + (later ? "\n" + fill(tx("ofSendAskLater"), { t: fmtDateTime(row.send_at) }) : "");
      if (!window.confirm(ask)) throw stop("cancel");
      sendSay("ofSending", true);
      return client().functions.invoke("send-push", { body: { offer_id: row.id, site_url: siteUrl() } }).then(function (out) {
        if (out.error) return fnError(out.error).then(function (c) { throw stop(c.code, c.detail); });
        var d = out.data || {};
        if (typeof d === "string") { try { d = JSON.parse(d); } catch (e) { d = {}; } }
        if (!d.ok) throw stop(d.error || "unknown", d.detail || "");
        return d;
      });
    }).then(function (d) {
      sending = false;
      if (cur !== state) return;
      row.last_sent_at = d.last_sent_at || new Date().toISOString();
      offers.forEach(function (o) { if (o.id === row.id) o.last_sent_at = row.last_sent_at; });
      renderSentInfo();
      if (d.scheduled_for) sendSay("ofSentLater", true, { n: d.recipients, t: fmtDateTime(d.scheduled_for) });
      else sendSay("ofSentOk", true, { n: d.recipients });
      if (d.partial) sendNote.detail = String(d.partial).slice(0, 200), renderSend();
    }).catch(function (err) {
      sending = false;
      if (cur !== state) return;
      var code = (err && err.hkCode) || "unknown";
      if (code === "cancel") { sendSay("", true); return; }
      var key = SEND_ERR[code] || "ofSendFail";
      var detail = (err && err.hkDetail) || (code === "unknown" ? B.errText(err) : "");
      if (key !== "ofSendFail" && key !== "ofSendNoKey") detail = "";
      sendSay(key, false, {}, detail);
    });
  }

  function pickInto(fileInput, handler, msgId) {
    var file = fileInput.files && fileInput.files[0];
    fileInput.value = "";
    if (!file) return;
    B.resizePhoto(file).then(handler, function () { localMsg(msgId, "photoType", false); });
  }
  function localMsg(id, key, ok, detail) {
    var node = $(id);
    if (!node) return;
    if (!key) { node.hidden = true; node.textContent = ""; node.dataset.key = ""; return; }
    node.hidden = false;
    node.className = "local-msg " + (ok ? "ok" : "bad");
    node.textContent = tx(key).replace("{mb}", detail || "");
    node.dataset.key = key;
    node.dataset.detail = detail || "";
  }
  function uploadFile(path, file, contentType) {
    var bucket = client().storage.from("rental-photos");
    return bucket.upload(path, file, { contentType: contentType, upsert: false }).then(function (up) {
      if (up.error) throw up.error;
      return bucket.getPublicUrl(path).data.publicUrl;
    });
  }
  function uploadBlob(path, blob) { return uploadFile(path, B.jpegFile(blob, "photo.jpg"), "image/jpeg"); }

  function dateTimeValue(prefix, errors) {
    var date = $(prefix + "-date").value;
    if (!date) return null;
    return athensToIso(date, $(prefix + "-hour").value || "00");
  }

  function readForm() {
    var form = $("of-form");
    clearErrors(form);
    var problems = 0;
    function bad(input, text) { fieldError(input, text); problems += 1; }
    var title = trim($("of-title").value);
    if (!title) bad($("of-title"), tx("ofNeedTitle"));
    var show = {
      phone: $("of-on-phone").checked, wa: $("of-on-wa").checked, route: $("of-on-route").checked, order: $("of-on-order").checked
    };
    var phone = trim($("of-phone").value);
    if (show.phone) {
      if (!phone) bad($("of-phone"), tx("btNeedFill"));
      else if (!B.phoneParts(phone).digits) bad($("of-phone"), tx("ofBadPhone"));
    }
    function waCheck(input, on) {
      var raw = trim(input.value);
      if (!on) return;
      if (!raw) { bad(input, tx("btNeedFill")); return; }
      var parts = B.phoneParts(raw);
      if (!parts.digits) bad(input, tx("ofBadPhone"));
      else if (!parts.intl) bad(input, tx("needIntl"));
    }
    var wa = trim($("of-wa").value);
    waCheck($("of-wa"), show.wa);
    var coords = B.parseCoords($("of-coords").value);
    if (show.route) {
      if (coords.empty) bad($("of-coords"), tx("btNeedFill"));
      else if (coords.error) bad($("of-coords"), tx("badCoords"));
    }
    var orderMode = checkedValue("of-order-mode") || "whatsapp";
    var orderWa = trim($("of-order-wa").value);
    var orderUrlRaw = trim($("of-order-url").value);
    var orderUrl = orderUrlRaw ? B.cleanUrl(orderUrlRaw) : "";
    if (show.order) {
      if (orderMode === "whatsapp") waCheck($("of-order-wa"), true);
      else if (!orderUrlRaw) bad($("of-order-url"), tx("btNeedFill"));
      else if (!orderUrl) bad($("of-order-url"), tx("badUrl"));
    }
    var from = dateTimeValue("tm-from"), until = dateTimeValue("tm-until"), send = dateTimeValue("tm-send");
    if (from && until && Date.parse(until) <= Date.parse(from)) bad($("tm-until-date"), tx("tmBad"));
    if (send && until && Date.parse(send) >= Date.parse(until)) bad($("tm-send-date"), tx("tmSendLate"));
    // A video or photo is needed when the extra choice is on.
    if (problems) return null;
    return {
      title: title, message: trim($("of-message").value), body: trim($("of-body").value), status: $("of-status").value || "draft",
      show_phone: show.phone, phone: phone || null,
      show_whatsapp: show.wa, whatsapp: wa || null,
      show_route: show.route, place_name: trim($("of-place").value) || null,
      lat: coords.empty || coords.error ? null : coords.lat, lng: coords.empty || coords.error ? null : coords.lng,
      show_order: show.order, order_label: checkedValue("of-order-label") || "order", order_mode: orderMode,
      order_whatsapp: orderWa || null, order_url: orderUrl || (orderUrlRaw || null),
      visible_from: from, visible_until: until, send_at: send
    };
  }

  // The free translation service takes about 450 characters at a time, so a long page text is sent in pieces
  // (cut at sentence ends) and put back together, with the same line breaks.
  function translateLong(text) {
    if (text.length <= 440) return B.translate(text);
    var pieces = text.match(/[^.!?\n]+[.!?]*\s*|\n+/g) || [text];
    var chunks = [], now = "";
    function flush() { if (now.trim()) chunks.push(now); now = ""; }
    pieces.forEach(function (piece) {
      while (piece.length > 440) { flush(); chunks.push(piece.slice(0, 440)); piece = piece.slice(440); }
      if ((now + piece).length > 440) flush();
      now += piece;
    });
    flush();
    var results = [];
    return chunks.reduce(function (chain, chunk) {
      return chain.then(function () {
        return B.translate(chunk.trim()).then(function (res) { results.push(res || { map: null, failed: true }); });
      });
    }, Promise.resolve()).then(function () {
      var map = {}, failed = false;
      ["de", "en", "it", "tr", "es"].forEach(function (code) {
        var all = results.every(function (r) { return r.map && r.map[code]; });
        if (!all) { failed = true; return; }
        map[code] = results.map(function (r, i) {
          var tail = (chunks[i].match(/\s*$/) || [""])[0];
          return r.map[code] + (tail || (i < chunks.length - 1 ? " " : ""));
        }).join("").trim();
      });
      if (results.some(function (r) { return r.failed; })) failed = true;
      return Object.keys(map).length ? { map: map, failed: failed } : { map: null, failed: true };
    });
  }

  // Translate the Dutch title, message and page text. Only texts that changed are translated again.
  function buildI18n(data, old, oldI18n, warn) {
    oldI18n = oldI18n || {};
    var titleSame = oldI18n.de && trim(old.title) === data.title;
    var msgSame = !data.message || (oldI18n.message && trim(old.message) === data.message);
    var bodySame = !data.body || (oldI18n.body && trim(old.body) === data.body);
    if (titleSame && msgSame && bodySame) {
      var keep = Object.assign({}, oldI18n);
      if (!data.message) delete keep.message;
      if (!data.body) delete keep.body;
      return Promise.resolve(keep);
    }
    return Promise.all([
      titleSame ? Promise.resolve(null) : translateLong(data.title),
      !data.message || msgSame ? Promise.resolve(null) : translateLong(data.message),
      !data.body || bodySame ? Promise.resolve(null) : translateLong(data.body)
    ]).then(function (parts) {
      var map = {};
      if (titleSame) LANGS.forEach(function (code) { if (code !== "nl" && oldI18n[code]) map[code] = oldI18n[code]; });
      else if (parts[0] && parts[0].map) Object.assign(map, parts[0].map);
      if (!titleSame && (!parts[0] || parts[0].failed || !parts[0].map)) warn.i18n = true;
      if (data.message) {
        if (msgSame) map.message = oldI18n.message;
        else if (parts[1] && parts[1].map) map.message = parts[1].map;
        if (!msgSame && (!parts[1] || parts[1].failed)) warn.i18n = true;
      }
      if (data.body) {
        if (bodySame) map.body = oldI18n.body;
        else if (parts[2] && parts[2].map) map.body = parts[2].map;
        if (!bodySame && (!parts[2] || parts[2].failed)) warn.i18n = true;
      }
      return Object.keys(map).length ? map : null;
    });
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
    say("of-msg", state.extra.type === "video" && state.extra.file ? "pfUploading" : "saving", true);

    var headerJob = state.header.mode === "own"
      ? (state.header.blob
          ? uploadBlob("offers/" + state.id + "/header-" + uuid() + ".jpg", state.header.blob).catch(function () { warn.photo = true; return state.header.url || ""; })
          : Promise.resolve(state.header.url || ""))
      : Promise.resolve("");
    var extraJob;
    if (state.extra.type === "photo") {
      extraJob = state.extra.blob
        ? uploadBlob("offers/" + state.id + "/extra-" + uuid() + ".jpg", state.extra.blob).catch(function () { warn.photo = true; return state.extra.url || ""; })
        : Promise.resolve(state.extra.url || "");
    } else if (state.extra.type === "video") {
      var file = state.extra.file;
      extraJob = file
        ? uploadFile("offers/" + state.id + "/video-" + uuid() + (/webm/i.test(file.type || file.name) ? ".webm" : ".mp4"), file, /webm/i.test(file.type || file.name) ? "video/webm" : "video/mp4").catch(function () { warn.photo = true; return state.extra.url || ""; })
        : Promise.resolve(state.extra.url || "");
    } else extraJob = Promise.resolve("");

    var i18nJob = buildI18n(data, state.row || {}, state.i18n, warn);

    Promise.all([headerJob, extraJob, i18nJob]).then(function (done) {
      var body = {
        status: data.status, title: data.title, message: data.message || null, body: data.body || null, i18n: done[2],
        header_mode: state.header.mode, hero_url: state.header.mode === "own" ? (done[0] || null) : null,
        media_type: state.extra.type !== "none" && done[1] ? state.extra.type : null, media_url: state.extra.type !== "none" && done[1] ? done[1] : null,
        show_phone: data.show_phone, phone: data.phone,
        show_whatsapp: data.show_whatsapp, whatsapp: data.whatsapp,
        show_route: data.show_route, place_name: data.place_name, lat: data.lat, lng: data.lng,
        show_order: data.show_order, order_label: data.order_label, order_mode: data.order_mode, order_whatsapp: data.order_whatsapp, order_url: data.order_url,
        visible_from: data.visible_from, visible_until: data.visible_until, send_at: data.send_at,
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
      B.go("pushberichten/" + state.id, { replace: true });
    }).catch(function (err) {
      unlock();
      if (isMissingTable(err) || /column .* does not exist|schema cache/i.test(B.errText(err))) { $("of-form-missing").hidden = false; say("of-msg", "ofMissing", false); return; }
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
  function openWa(inputId) {
    var parts = B.phoneParts($(inputId).value);
    if (!parts.digits) { say("of-msg", "needPhone", false); return; }
    if (!parts.intl) { say("of-msg", "needIntl", false); return; }
    say("of-msg", "", false);
    B.openLink("https://wa.me/" + parts.digits, false);
  }

  // ------------------------------------------------------------------ preview (phone-sized, same code as pushbericht.html)
  var pv = { ready: false, lang: "nl", row: null, cache: null, run: 0, failed: false, translating: false, open: false, state: null };
  function buildPreview() {
    var box = document.createElement("div");
    box.id = "pv";
    box.className = "pv-overlay";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<div class="pv-panel">' +
        '<div class="pv-head"><strong data-i18n="pvTitle"></strong><button class="btn-mini" type="button" id="pv-close"><span data-i18n="pvClose"></span></button></div>' +
        '<div class="pv-scroll">' +
          '<p class="hint" data-i18n="pvHint"></p>' +
          '<p class="notice" id="pv-note" hidden></p>' +
          '<p class="hint" data-i18n="pvLangH"></p>' +
          '<div class="pv-langs" id="pv-langs"></div>' +
          '<p class="hint" id="pv-trans" hidden></p>' +
          '<h3 data-i18n="pvNotifH"></h3>' +
          '<div class="pv-notif" id="pv-notif"><span class="pv-appicon" aria-hidden="true"><img class="pv-sun" src="img/hk/push-icon-192.png" width="192" height="192" alt=""></span>' +
            '<div class="pv-ntext"><div class="pv-nhead"><span class="pv-napp">Hello Kos</span><span class="pv-nnow" id="pv-nnow"></span></div>' +
            '<div class="pv-ntitle" id="pv-ntitle"></div><div class="pv-nmsg" id="pv-nmsg"></div></div></div>' +
          '<h3 data-i18n="pvPageH"></h3>' +
          '<div class="pv-phone"><iframe id="pv-frame" title="Pushbericht"></iframe></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);
    var langs = box.querySelector("#pv-langs");
    LANGS.forEach(function (code) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pv-lang";
      b.setAttribute("data-pv-lang", code);
      b.textContent = code.toUpperCase();
      b.title = LANG_NAMES[code];
      b.addEventListener("click", function () { pvSetLang(code); });
      langs.appendChild(b);
    });
    box.querySelector("#pv-close").addEventListener("click", pvClose);
    box.addEventListener("click", function (event) { if (event.target === box) pvClose(); });
    document.addEventListener("keydown", function (event) { if (event.key === "Escape" && pv.open) pvClose(); });
    window.addEventListener("message", function (event) {
      var frame = $("pv-frame");
      if (event.origin !== window.location.origin || !frame || event.source !== frame.contentWindow) return;
      if (event.data && event.data.hkPreview === "ready") { pv.ready = true; pvPost(); }
    });
  }
  function pvText(code, row, field) {
    var base = row[field] || "";
    if (code === "nl") return base;
    var map = row.i18n || {};
    if (field === "title") return (typeof map[code] === "string" && map[code]) || base;
    var sub = map[field];
    return (sub && typeof sub[code] === "string" && sub[code]) || base;
  }
  function pvRow() {
    if (!cur) return null;
    var coords = B.parseCoords($("of-coords").value);
    var orderRaw = trim($("of-order-url").value);
    var hdr = cur.header, ex = cur.extra;
    var hero = hdr.mode === "own" ? (hdr.preview || hdr.url || "") : "";
    var extra = ex.type !== "none" ? (ex.preview || ex.url || "") : "";
    return {
      id: cur.id, status: $("of-status").value || "draft",
      title: trim($("of-title").value), message: trim($("of-message").value), body: trim($("of-body").value), i18n: null,
      header_mode: hdr.mode, hero_url: hero || null,
      media_type: extra ? ex.type : null, media_url: extra || null,
      show_phone: $("of-on-phone").checked, phone: trim($("of-phone").value),
      show_whatsapp: $("of-on-wa").checked, whatsapp: trim($("of-wa").value),
      show_route: $("of-on-route").checked, place_name: trim($("of-place").value),
      lat: coords.empty || coords.error ? null : coords.lat, lng: coords.empty || coords.error ? null : coords.lng,
      show_order: $("of-on-order").checked, order_label: checkedValue("of-order-label") || "order", order_mode: checkedValue("of-order-mode") || "whatsapp",
      order_whatsapp: trim($("of-order-wa").value), order_url: orderRaw ? (B.cleanUrl(orderRaw) || "") : "",
      visible_from: dateTimeValue("tm-from"), visible_until: dateTimeValue("tm-until")
    };
  }
  function pvSig(row) { return [row.title, row.message, row.body].join("\u0001"); }
  function pvMissing(row) {
    var out = [];
    if (row.show_phone && !B.phoneParts(row.phone).digits) out.push(tx("btnCall"));
    if (row.show_whatsapp && !B.phoneParts(row.whatsapp).digits) out.push(tx("btnWa"));
    if (row.show_route && (row.lat == null || row.lng == null)) out.push(tx("btRoute"));
    if (row.show_order) {
      var okOrder = row.order_mode === "link" ? !!row.order_url : !!B.phoneParts(row.order_whatsapp).digits;
      if (!okOrder) out.push(tx("btOrder"));
    }
    return out;
  }
  function pvWhen(iso) {
    try { return new Intl.DateTimeFormat(pv.lang === "nl" ? "nl-NL" : pv.lang, { timeZone: "Europe/Athens", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)); }
    catch (e) { return fmtDateTime(iso); }
  }
  function pvNotes() {
    var row = pv.row, box = $("pv-note");
    if (!row) { box.hidden = true; return; }
    var lines = [], now = Date.now();
    if (row.status !== "active") lines.push(tx("pvNoteStatus").replace("{status}", tx(STATUS_KEY[row.status] || "ofDraft").toLowerCase()));
    else if (row.visible_from && now < Date.parse(row.visible_from)) lines.push(tx("pvNoteNotYet").replace("{when}", pvWhen(row.visible_from)));
    else if (row.visible_until && now >= Date.parse(row.visible_until)) lines.push(tx("pvNoteGone").replace("{when}", pvWhen(row.visible_until)));
    var miss = pvMissing(row);
    if (miss.length) lines.push(tx("pvNoteMissing").replace("{list}", miss.join(", ")));
    box.textContent = "";
    lines.forEach(function (line) { var p = document.createElement("p"); p.textContent = line; box.appendChild(p); });
    box.hidden = !lines.length;
  }
  function pvNotif() {
    var row = pv.row || { title: "", message: "" };
    var title = pvText(pv.lang, row, "title"), message = pvText(pv.lang, row, "message");
    $("pv-ntitle").textContent = title || tx("pvNoTitle");
    $("pv-nmsg").textContent = message;
    $("pv-nmsg").hidden = !message;
    $("pv-nnow").textContent = tx("pvNow");
  }
  function pvLangButtons() {
    Array.prototype.forEach.call($("pv-langs").children, function (b) {
      var on = b.getAttribute("data-pv-lang") === pv.lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function pvTrans() {
    var node = $("pv-trans");
    node.hidden = !(pv.translating || pv.failed);
    node.textContent = pv.translating ? tx("pvTrans") : (pv.failed ? tx("pvTransFail") : "");
  }
  function pvPost() {
    if (!pv.open) return;
    pvNotif(); pvNotes(); pvLangButtons(); pvTrans();
    var frame = $("pv-frame");
    if (!pv.ready || !frame.contentWindow) return;
    frame.contentWindow.postMessage({ hkPreview: "data", row: pv.row, lang: pv.lang }, window.location.origin);
  }
  // Translate what is in the form right now (only when the visitor language is not Dutch). Unchanged texts reuse the saved translations.
  function pvEnsure() {
    var row = pv.row;
    if (!row || pv.lang === "nl" || !row.title) { pv.translating = false; pvPost(); return; }
    var sig = pvSig(row);
    if (pv.cache && pv.cache.sig === sig) { row.i18n = pv.cache.map; pv.failed = pv.cache.failed; pv.translating = false; pvPost(); return; }
    var state = cur, run = ++pv.run, warn = { photo: false, i18n: false };
    pv.translating = true; pv.failed = false;
    pvPost();
    buildI18n({ title: row.title, message: row.message, body: row.body }, state.row || {}, state.i18n, warn).then(function (map) {
      if (run !== pv.run || !pv.open || cur !== state) return;
      pv.cache = { sig: sig, map: map, failed: !!warn.i18n };
      row.i18n = map; pv.failed = !!warn.i18n; pv.translating = false;
      pvPost();
    }).catch(function () {
      if (run !== pv.run || !pv.open) return;
      pv.translating = false; pv.failed = true; pvPost();
    });
  }
  function pvSetLang(code) { pv.lang = code; pvEnsure(); }
  function pvOpen() {
    if (!cur) return;
    pv.row = pvRow();
    pv.lang = LANGS.indexOf(B.lang()) >= 0 ? B.lang() : "nl";
    pv.open = true; pv.ready = false; pv.failed = false; pv.translating = false; pv.run++;
    var sig = pvSig(pv.row);
    if (pv.cache && pv.cache.sig === sig) pv.row.i18n = pv.cache.map;
    $("pv").hidden = false;
    document.body.classList.add("pv-open");
    var frame = $("pv-frame");
    frame.src = "pushbericht.html?preview=1&t=" + Date.now();
    pvNotif(); pvNotes(); pvLangButtons(); pvTrans();
    pvEnsure();
    $("pv-close").focus();
  }
  function pvClose() {
    if (!pv.open) return;
    pv.open = false; pv.ready = false; pv.run++;
    $("pv").hidden = true;
    document.body.classList.remove("pv-open");
    var frame = $("pv-frame");
    frame.src = "about:blank";
  }
  function pvRefresh() {
    if (!$("pv")) return;
    Array.prototype.forEach.call($("pv").querySelectorAll("[data-i18n]"), function (node) {
      var value = tx(node.getAttribute("data-i18n"));
      if (value) node.textContent = value;
    });
    if (pv.open) { pvNotif(); pvNotes(); pvTrans(); }
  }

  function bind() {
    $("of-back").addEventListener("click", function () { B.go(""); });
    $("of-add").addEventListener("click", function () { B.go("pushberichten/new"); });
    $("of-cats").addEventListener("click", function () { B.go("pushberichten/categorieen"); });
    $("of-filter").addEventListener("change", function () { filter = $("of-filter").value; renderList(); });
    $("of-back2").addEventListener("click", function () { B.go("pushberichten"); });
    $("pc-back").addEventListener("click", function () { B.go("pushberichten"); });
    $("of-form").addEventListener("submit", saveOffer);
    function markDirty(e) {
      if (!cur || (e && e.target && e.target.closest && e.target.closest("#of-send"))) return;
      if (!dirty) { dirty = true; renderSend(); }
    }
    $("of-form").addEventListener("input", markDirty);
    $("of-form").addEventListener("change", markDirty);
    $("of-send").addEventListener("click", sendPush);
    $("of-reuse").addEventListener("click", function () { if (cur && cur.row) reuse(cur.row); });
    $("of-archive").addEventListener("click", function () { if (cur && !cur.isNew) archive(cur.id, false); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-pv-open]"), function (b) { b.addEventListener("click", pvOpen); });
    $("of-title").addEventListener("input", renderCounters);
    $("of-message").addEventListener("input", renderCounters);

    // Header photo: default / own / none.
    Array.prototype.forEach.call(document.querySelectorAll('input[name="of-header"]'), function (r) {
      r.addEventListener("change", function () { if (!cur || !r.checked) return; cur.header.mode = r.value; renderHeader(); });
    });
    $("of-hero-pick").addEventListener("click", function () { $("of-hero-file").click(); });
    $("of-hero-file").addEventListener("change", function () {
      if (!cur) return;
      var state = cur;
      pickInto($("of-hero-file"), function (blob) {
        if (cur !== state) return;
        state.header.blob = blob;
        state.header.preview = window.URL.createObjectURL(blob);
        renderHeader();
      }, "of-extra-msg");
    });

    // Extra media: nothing / photo / video (mp4 or webm, max 50 MB).
    Array.prototype.forEach.call(document.querySelectorAll('input[name="of-extra"]'), function (r) {
      r.addEventListener("change", function () {
        if (!cur || !r.checked) return;
        if (cur.extra.type !== r.value) cur.extra = { type: r.value, url: "", blob: null, file: null, preview: "" };
        localMsg("of-extra-msg", "", false);
        renderExtra();
      });
    });
    $("of-extra-pick").addEventListener("click", function () {
      localMsg("of-extra-msg", "", false);
      $(cur && cur.extra.type === "video" ? "of-extra-video-file" : "of-extra-photo-file").click();
    });
    $("of-extra-photo-file").addEventListener("change", function () {
      if (!cur) return;
      var state = cur;
      pickInto($("of-extra-photo-file"), function (blob) {
        if (cur !== state) return;
        state.extra.blob = blob;
        state.extra.preview = window.URL.createObjectURL(blob);
        renderExtra();
      }, "of-extra-msg");
    });
    $("of-extra-video-file").addEventListener("change", function () {
      var input = $("of-extra-video-file");
      var file = input.files && input.files[0];
      input.value = "";
      if (!cur || !file) return;
      var okType = /^video\/(mp4|webm)$/i.test(file.type || "") || /\.(mp4|webm)$/i.test(file.name || "");
      if (!okType) { localMsg("of-extra-msg", "phVideoBad", false); return; }
      if (file.size > MAX_VIDEO) { localMsg("of-extra-msg", "phVideoBig", false, String(Math.round(file.size / 1048576 * 10) / 10)); return; }
      localMsg("of-extra-msg", "", false);
      cur.extra.file = file;
      cur.extra.preview = window.URL.createObjectURL(file);
      renderExtra();
    });

    // Button switches.
    ["of-on-phone", "of-on-wa", "of-on-route", "of-on-order"].forEach(function (id) { $(id).addEventListener("change", renderBtnBodies); });
    Array.prototype.forEach.call(document.querySelectorAll('input[name="of-order-mode"]'), function (r) { r.addEventListener("change", renderBtnBodies); });
    $("of-call").addEventListener("click", function () {
      var parts = B.phoneParts($("of-phone").value);
      if (!parts.digits) { say("of-msg", "needPhone", false); return; }
      say("of-msg", "", false);
      B.openLink("tel:" + (parts.intl ? "+" : "") + parts.digits, true);
    });
    $("of-wa-open").addEventListener("click", function () { openWa("of-wa"); });
    $("of-order-wa-open").addEventListener("click", function () { openWa("of-order-wa"); });
    $("of-order-url-open").addEventListener("click", function () {
      var url = B.cleanUrl($("of-order-url").value);
      if (!url) { say("of-msg", "badUrl", false); return; }
      say("of-msg", "", false);
      B.openLink(url, false);
    });
    $("of-gmaps").addEventListener("click", function () { var u = mapUrl("google"); if (u) B.openLink(u, false); });
    $("of-apple").addEventListener("click", function () { var u = mapUrl("apple"); if (u) B.openLink(u, false); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-tm-clear]"), function (b) {
      b.addEventListener("click", function () { $(b.getAttribute("data-tm-clear") + "-date").value = ""; });
    });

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
    pvClose();
    if (hash.indexOf("pushberichten") !== 0) return false;
    if (!$("view-offers")) build();
    if (hash === "pushberichten/categorieen") { openCats(); return true; }
    var m = hash.match(/^pushberichten\/(new|[0-9a-f-]{36})$/i);
    if (m) { openOffer(m[1]); return true; }
    openList();
    return true;
  }
  // Language switch: re-draw in place so nothing typed gets lost. Returns true when one of the screens is open.
  function relang() {
    if (!$("view-offers")) return false;
    pvRefresh();
    if (!$("view-offers").hidden) { fillFilter(); renderList(); resay("of-listmsg"); return true; }
    if (!$("view-offer").hidden) {
      if (cur) {
        fillStatusOptions();
        renderCatChecks();
        renderSentInfo();
        renderSend();
        renderExtra();
        resay("of-msg");
        var em = $("of-extra-msg"); if (em && !em.hidden && em.dataset.key) localMsg("of-extra-msg", em.dataset.key, false, em.dataset.detail);
      }
      return true;
    }
    if (!$("view-pcats").hidden) { renderCats(); resay("pc-msg"); return true; }
    return false;
  }
  window.HK_OFFERS = { route: route, relang: relang };
  build();
})();
