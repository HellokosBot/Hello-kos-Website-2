/* Hello Kos web push (OneSignal Web SDK v16) — WB-61 step 3.
   ONE place for the site address: CONFIG below. When the site moves to www.hellokos.com,
   change liveOrigin to "https://www.hellokos.com" and basePath to "/" (and the Site URL in OneSignal).
   - Loaded on every page by hello-kos-i18n.js (and by beheer.html for the config only).
   - The OneSignal SDK is only loaded on the real site (liveOrigin + basePath), never on raw.githack or localhost.
   - Visitors open the Pushberichten panel with any element that has data-hk-push-open. */
(function () {
  "use strict";
  if (window.HK_PUSH) return;

  var CONFIG = {
    appId: "a3c979ff-ed99-493a-8e39-e8ae1de79fc9",
    liveOrigin: "https://hellokosbot.github.io",
    basePath: "/Hello-kos-Website-2/",
    workerDir: "push/onesignal/",
    workerFile: "OneSignalSDKWorker.js",
    supabaseUrl: "https://wqmmnnuyejzocovrvzdd.supabase.co",
    supabaseKey: "sb_publishable_VlQG6RaoLTTdLwSP2mYIZg_rIA3NNfn"
  };
  CONFIG.siteUrl = CONFIG.liveOrigin + CONFIG.basePath;
  CONFIG.iconUrl = CONFIG.siteUrl + "img/hk/push-icon-192.png";
  window.HK_PUSH_CONFIG = CONFIG;

  var SDK_URL = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
  // Nothing may wait forever: every step has its own limit (milliseconds).
  var LIMITS = { sdk: 15000, step: 20000, perm: 120000, net: 12000 };
  function withTimeout(promise, ms, code) {
    return new Promise(function (resolve, reject) {
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; reject(new Error(code || "timeout")); } }, ms);
      Promise.resolve(promise).then(function (v) { if (!done) { done = true; clearTimeout(timer); resolve(v); } },
        function (e) { if (!done) { done = true; clearTimeout(timer); reject(e); } });
    });
  }
  function warn(what, err) { try { console.warn("[hk-push] " + what, err && err.message ? err.message : err || ""); } catch (e) {} }
  var STORE = "hk-push";
  var LANGS = ["nl", "de", "en", "it", "tr", "es"];
  var T = {
 "nl": {
  "title": "Pushberichten",
  "menu": "Pushberichten",
  "bell": "Pushberichten",
  "teaser": "Ontvang als eerste de leukste deals",
  "turnOnShort": "Zet aan",
  "isOnShort": "Staat aan",
  "intro": "Krijg een melding op je telefoon of computer bij leuke acties, aanbiedingen en tips op Kos. Jij kiest waarover, en je kunt het altijd weer uitzetten.",
  "chooseH": "Waarover wil je een melding?",
  "all": "Alles",
  "on": "Meldingen aanzetten",
  "save": "Keuze opslaan",
  "off": "Meldingen uitzetten",
  "wait": "Even geduld…",
  "busy": "Bezig…",
  "isOn": "Meldingen staan aan op dit apparaat. Pas hieronder je keuze aan of zet ze uit.",
  "savedOn": "Gelukt! Je krijgt nu meldingen van Hello Kos.",
  "saved": "Je keuze is opgeslagen.",
  "offDone": "Meldingen staan uit. Je kunt ze hier altijd weer aanzetten.",
  "denied": "Pushberichten zijn geblokkeerd voor deze website. Zo zet je ze weer aan in Chrome: tik op het slotje naast het webadres, kies ‘Machtigingen’ (of ‘Site-instellingen’), zet ‘Meldingen’ op ‘Toestaan’ en kom daarna hier terug.",
  "notAllowed": "Je hebt geen toestemming gegeven. Tik nog een keer op ‘Meldingen aanzetten’ en kies ‘Toestaan’.",
  "unsupported": "Deze browser kan geen meldingen ontvangen. Probeer Chrome, Firefox, Edge of Safari.",
  "fail": "Dat lukte niet. Probeer het later nog eens.",
  "demo": "Dit is een testversie van de website. Meldingen aanzetten werkt alleen op de echte Hello Kos-website.",
  "iosH": "Zet Hello Kos op je beginscherm",
  "iosIntro": "Op een iPhone of iPad werken meldingen alleen als Hello Kos op je beginscherm staat. Zo doe je dat:",
  "ios1": "Tik in Safari op de deelknop (het vierkantje met het pijltje omhoog).",
  "ios2": "Kies ‘Zet op beginscherm’. Zie je het niet? Scroll dan naar beneden of tik op ‘Meer’.",
  "ios3": "Tik op ‘Voeg toe’.",
  "ios4": "Open Hello Kos via het nieuwe icoon op je beginscherm.",
  "ios5": "Tik daar op Pushberichten en zet ze aan.",
  "close": "Sluiten",
  "noCats": "De onderwerpen konden niet worden geladen. Je kunt wel ‘Alles’ kiezen.",
  "slow": "Dat duurt te lang. Controleer je internet en probeer het zo nog eens.",
  "sdkFail": "Pushberichten konden niet worden gestart. Controleer je internet en probeer het opnieuw.",
  "retry": "Opnieuw proberen",
  "welcomeT": "Welkom bij Hello Kos! ☀️",
  "welcomeB": "Gelukt! Je krijgt nu gratis de leukste deals, tips en evenementen tijdens je verblijf op Kos.",
  "installMenu": "Zet Hello Kos op je beginscherm",
  "installTeaser": "Zo heb je Hello Kos altijd met één tik bij de hand",
  "installOn": "Staat op je beginscherm",
  "installOnTeaser": "Je opent Hello Kos met één tik",
  "installH": "Zet Hello Kos op je beginscherm",
  "installIosIntro": "Zo zet je Hello Kos als app op je beginscherm. Daarna open je de site met één tik, als een gewone app.",
  "installAndIntro": "Zo zet je Hello Kos als app op je telefoon of computer. Daarna open je de site met één tik.",
  "and1": "Tik in je browser op het menu (de drie puntjes ⋮).",
  "and2": "Kies ‘App installeren’ of ‘Toevoegen aan startscherm’.",
  "and3": "Tik op ‘Installeren’ of ‘Toevoegen’.",
  "and4": "Open Hello Kos daarna via het nieuwe icoon op je beginscherm.",
  "iosNeedUpdate": "Je iPhone of iPad heeft een update nodig voor pushberichten. Ga naar Instellingen > Algemeen > Software-update en installeer de nieuwste versie. Daarna kun je pushberichten hier aanzetten.",
  "iosTooOld": "Op deze iPhone of iPad werken pushberichten helaas niet, omdat Apple dat pas vanaf iOS 16.4 toestaat. Heb je een update? Ga naar Instellingen > Algemeen > Software-update en installeer die eerst. Lukt dat niet, dan kun je Hello Kos wel gewoon op je beginscherm zetten. Ga naar Mijn account en tik op ‘Zet Hello Kos op je beginscherm’."
 },
 "de": {
  "title": "Push-Nachrichten",
  "menu": "Push-Nachrichten",
  "bell": "Push-Nachrichten",
  "teaser": "Erhalte als Erster die schönsten Angebote",
  "turnOnShort": "Einschalten",
  "isOnShort": "Ist an",
  "intro": "Erhalte eine Benachrichtigung auf deinem Handy oder Computer bei tollen Aktionen, Angeboten und Tipps auf Kos. Du wählst die Themen und kannst es jederzeit wieder ausschalten.",
  "chooseH": "Worüber möchtest du benachrichtigt werden?",
  "all": "Alles",
  "on": "Benachrichtigungen einschalten",
  "save": "Auswahl speichern",
  "off": "Benachrichtigungen ausschalten",
  "wait": "Einen Moment…",
  "busy": "Bitte warten…",
  "isOn": "Benachrichtigungen sind auf diesem Gerät eingeschaltet. Ändere unten deine Auswahl oder schalte sie aus.",
  "savedOn": "Geschafft! Du bekommst jetzt Benachrichtigungen von Hello Kos.",
  "saved": "Deine Auswahl wurde gespeichert.",
  "offDone": "Benachrichtigungen sind ausgeschaltet. Du kannst sie hier jederzeit wieder einschalten.",
  "denied": "Push-Nachrichten sind für diese Website blockiert. So schaltest du sie in Chrome wieder frei: Tippe auf das Schloss neben der Webadresse, wähle „Berechtigungen“ (oder „Website-Einstellungen“), stelle „Benachrichtigungen“ auf „Zulassen“ und komm danach hierher zurück.",
  "notAllowed": "Du hast keine Erlaubnis gegeben. Tippe noch einmal auf „Benachrichtigungen einschalten“ und wähle „Erlauben“.",
  "unsupported": "Dieser Browser kann keine Benachrichtigungen empfangen. Versuche Chrome, Firefox, Edge oder Safari.",
  "fail": "Das hat nicht geklappt. Bitte versuche es später noch einmal.",
  "demo": "Dies ist eine Testversion der Website. Benachrichtigungen funktionieren nur auf der echten Hello-Kos-Website.",
  "iosH": "Hello Kos zum Home-Bildschirm hinzufügen",
  "iosIntro": "Auf iPhone oder iPad funktionieren Benachrichtigungen nur, wenn Hello Kos auf deinem Home-Bildschirm ist. So geht's:",
  "ios1": "Tippe in Safari auf die Teilen-Taste (das Quadrat mit dem Pfeil nach oben).",
  "ios2": "Wähle „Zum Home-Bildschirm“. Nicht zu sehen? Scrolle nach unten oder tippe auf „Mehr“.",
  "ios3": "Tippe auf „Hinzufügen“.",
  "ios4": "Öffne Hello Kos über das neue Symbol auf deinem Home-Bildschirm.",
  "ios5": "Tippe dort auf Push-Nachrichten und schalte sie ein.",
  "close": "Schließen",
  "noCats": "Die Themen konnten nicht geladen werden. Du kannst aber „Alles“ wählen.",
  "slow": "Das dauert zu lange. Prüfe dein Internet und versuche es gleich noch einmal.",
  "sdkFail": "Push-Nachrichten konnten nicht gestartet werden. Prüfe dein Internet und versuche es erneut.",
  "retry": "Erneut versuchen",
  "welcomeT": "Willkommen bei Hello Kos! ☀️",
  "welcomeB": "Geschafft! Du bekommst jetzt kostenlos die schönsten Angebote, Tipps und Events während deines Aufenthalts auf Kos.",
  "installMenu": "Hello Kos zum Home-Bildschirm hinzufügen",
  "installTeaser": "So hast du Hello Kos immer mit einem Tipp parat",
  "installOn": "Ist auf dem Home-Bildschirm",
  "installOnTeaser": "Du öffnest Hello Kos mit einem Tipp",
  "installH": "Hello Kos zum Home-Bildschirm hinzufügen",
  "installIosIntro": "So legst du Hello Kos als App auf deinen Home-Bildschirm. Danach öffnest du die Seite mit einem Tipp, wie eine normale App.",
  "installAndIntro": "So legst du Hello Kos als App auf dein Handy oder deinen Computer. Danach öffnest du die Seite mit einem Tipp.",
  "and1": "Tippe in deinem Browser auf das Menü (die drei Punkte ⋮).",
  "and2": "Wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.",
  "and3": "Tippe auf „Installieren“ oder „Hinzufügen“.",
  "and4": "Öffne Hello Kos danach über das neue Symbol auf deinem Home-Bildschirm.",
  "iosNeedUpdate": "Dein iPhone oder iPad braucht ein Update für Push-Nachrichten. Gehe zu Einstellungen > Allgemein > Softwareupdate und installiere die neueste Version. Danach kannst du Push-Nachrichten hier einschalten.",
  "iosTooOld": "Auf diesem iPhone oder iPad funktionieren Push-Nachrichten leider nicht, weil Apple das erst ab iOS 16.4 erlaubt. Ist ein Update da? Gehe zu Einstellungen > Allgemein > Softwareupdate und installiere es zuerst. Klappt das nicht, kannst du Hello Kos trotzdem auf den Home-Bildschirm legen. Gehe zu Mein Konto und tippe auf „Hello Kos zum Home-Bildschirm hinzufügen“."
 },
 "en": {
  "title": "Push messages",
  "menu": "Push messages",
  "bell": "Push messages",
  "teaser": "Be the first to get the best deals",
  "turnOnShort": "Turn on",
  "isOnShort": "On",
  "intro": "Get a notification on your phone or computer for great deals, offers and tips on Kos. You choose the topics, and you can turn it off any time.",
  "chooseH": "What would you like to hear about?",
  "all": "Everything",
  "on": "Turn on notifications",
  "save": "Save my choice",
  "off": "Turn off notifications",
  "wait": "One moment…",
  "busy": "Working…",
  "isOn": "Notifications are on for this device. Change your choice below or turn them off.",
  "savedOn": "Done! You'll now get notifications from Hello Kos.",
  "saved": "Your choice has been saved.",
  "offDone": "Notifications are off. You can turn them back on here any time.",
  "denied": "Push messages are blocked for this website. To allow them again in Chrome: tap the padlock next to the web address, choose ‘Permissions’ (or ‘Site settings’), set ‘Notifications’ to ‘Allow’, then come back here.",
  "notAllowed": "You didn't give permission. Tap ‘Turn on notifications’ again and choose ‘Allow’.",
  "unsupported": "This browser can't receive notifications. Try Chrome, Firefox, Edge or Safari.",
  "fail": "That didn't work. Please try again later.",
  "demo": "This is a test version of the website. Turning on notifications only works on the real Hello Kos website.",
  "iosH": "Add Hello Kos to your Home Screen",
  "iosIntro": "On iPhone or iPad, notifications only work when Hello Kos is on your Home Screen. Here's how:",
  "ios1": "In Safari, tap the Share button (the square with the arrow pointing up).",
  "ios2": "Choose ‘Add to Home Screen’. Don't see it? Scroll down or tap ‘More’.",
  "ios3": "Tap ‘Add’.",
  "ios4": "Open Hello Kos from the new icon on your Home Screen.",
  "ios5": "Tap Push messages there and turn them on.",
  "close": "Close",
  "noCats": "The topics couldn't be loaded. You can still choose ‘Everything’.",
  "slow": "That is taking too long. Check your internet and try again in a moment.",
  "sdkFail": "Push messages could not be started. Check your internet and try again.",
  "retry": "Try again",
  "welcomeT": "Welcome to Hello Kos! ☀️",
  "welcomeB": "Done! You'll now get the nicest deals, tips and events for free during your stay on Kos.",
  "installMenu": "Add Hello Kos to your Home Screen",
  "installTeaser": "So Hello Kos is always one tap away",
  "installOn": "It's on your Home Screen",
  "installOnTeaser": "Open Hello Kos with one tap",
  "installH": "Add Hello Kos to your Home Screen",
  "installIosIntro": "Here's how to add Hello Kos to your Home Screen as an app. After that, you open the site with one tap, just like a regular app.",
  "installAndIntro": "Here's how to add Hello Kos as an app on your phone or computer. After that, you open the site with one tap.",
  "and1": "In your browser, tap the menu (the three dots ⋮).",
  "and2": "Choose ‘Install app’ or ‘Add to Home screen’.",
  "and3": "Tap ‘Install’ or ‘Add’.",
  "and4": "Then open Hello Kos from the new icon on your Home Screen.",
  "iosNeedUpdate": "Your iPhone or iPad needs an update for push messages. Go to Settings > General > Software Update and install the latest version. After that, you can turn on push messages here.",
  "iosTooOld": "Push messages unfortunately don’t work on this iPhone or iPad, because Apple only allows them from iOS 16.4. Is an update available? Go to Settings > General > Software Update and install it first. If that isn’t possible, you can still add Hello Kos to your Home Screen. Go to My account and tap ‘Add Hello Kos to your Home Screen’."
 },
 "it": {
  "title": "Notifiche push",
  "menu": "Notifiche push",
  "bell": "Notifiche push",
  "teaser": "Ricevi per primo le offerte più belle",
  "turnOnShort": "Attiva",
  "isOnShort": "Attivo",
  "intro": "Ricevi una notifica sul telefono o sul computer per belle promozioni, offerte e consigli su Kos. Scegli tu gli argomenti e puoi disattivarle quando vuoi.",
  "chooseH": "Su cosa vuoi ricevere notifiche?",
  "all": "Tutto",
  "on": "Attiva le notifiche",
  "save": "Salva la scelta",
  "off": "Disattiva le notifiche",
  "wait": "Un momento…",
  "busy": "Attendere…",
  "isOn": "Le notifiche sono attive su questo dispositivo. Modifica la tua scelta qui sotto o disattivale.",
  "savedOn": "Fatto! Ora riceverai le notifiche di Hello Kos.",
  "saved": "La tua scelta è stata salvata.",
  "offDone": "Le notifiche sono disattivate. Puoi riattivarle qui quando vuoi.",
  "denied": "Le notifiche push sono bloccate per questo sito. Per riattivarle in Chrome: tocca il lucchetto accanto all'indirizzo web, scegli ‘Autorizzazioni’ (o ‘Impostazioni sito’), imposta ‘Notifiche’ su ‘Consenti’ e poi torna qui.",
  "notAllowed": "Non hai dato il permesso. Tocca di nuovo ‘Attiva le notifiche’ e scegli ‘Consenti’.",
  "unsupported": "Questo browser non può ricevere notifiche. Prova Chrome, Firefox, Edge o Safari.",
  "fail": "Non è andata a buon fine. Riprova più tardi.",
  "demo": "Questa è una versione di prova del sito. Le notifiche funzionano solo sul vero sito Hello Kos.",
  "iosH": "Aggiungi Hello Kos alla schermata Home",
  "iosIntro": "Su iPhone o iPad le notifiche funzionano solo se Hello Kos è nella schermata Home. Ecco come fare:",
  "ios1": "In Safari tocca il pulsante Condividi (il quadrato con la freccia verso l'alto).",
  "ios2": "Scegli ‘Aggiungi alla schermata Home’. Non lo vedi? Scorri in basso o tocca ‘Altro’.",
  "ios3": "Tocca ‘Aggiungi’.",
  "ios4": "Apri Hello Kos dalla nuova icona nella schermata Home.",
  "ios5": "Lì tocca Notifiche push e attivale.",
  "close": "Chiudi",
  "noCats": "Non è stato possibile caricare gli argomenti. Puoi comunque scegliere ‘Tutto’.",
  "slow": "Ci sta mettendo troppo. Controlla la connessione e riprova tra poco.",
  "sdkFail": "Non è stato possibile avviare le notifiche push. Controlla la connessione e riprova.",
  "retry": "Riprova",
  "welcomeT": "Benvenuto su Hello Kos! ☀️",
  "welcomeB": "Fatto! Ora ricevi gratis le offerte più belle, consigli ed eventi durante il tuo soggiorno a Kos.",
  "installMenu": "Aggiungi Hello Kos alla schermata Home",
  "installTeaser": "Così hai Hello Kos sempre a portata di un tocco",
  "installOn": "È sulla schermata Home",
  "installOnTeaser": "Apri Hello Kos con un tocco",
  "installH": "Aggiungi Hello Kos alla schermata Home",
  "installIosIntro": "Ecco come aggiungere Hello Kos alla schermata Home come app. Poi apri il sito con un tocco, come un'app normale.",
  "installAndIntro": "Ecco come aggiungere Hello Kos come app sul telefono o sul computer. Poi apri il sito con un tocco.",
  "and1": "Nel browser tocca il menu (i tre puntini ⋮).",
  "and2": "Scegli “Installa app” o “Aggiungi a schermata Home”.",
  "and3": "Tocca “Installa” o “Aggiungi”.",
  "and4": "Poi apri Hello Kos dall'icona nuova sulla schermata Home.",
  "iosNeedUpdate": "Il tuo iPhone o iPad ha bisogno di un aggiornamento per le notifiche push. Vai su Impostazioni > Generali > Aggiornamento software e installa la versione più recente. Dopo potrai attivare le notifiche push qui.",
  "iosTooOld": "Su questo iPhone o iPad le notifiche push purtroppo non funzionano, perché Apple le consente solo da iOS 16.4. C’è un aggiornamento? Vai su Impostazioni > Generali > Aggiornamento software e installalo prima. Se non è possibile, puoi comunque aggiungere Hello Kos alla schermata Home. Vai su Il mio account e tocca “Aggiungi Hello Kos alla schermata Home”."
 },
 "tr": {
  "title": "Anlık bildirimler",
  "menu": "Anlık bildirimler",
  "bell": "Anlık bildirimler",
  "teaser": "En güzel fırsatları ilk sen al",
  "turnOnShort": "Aç",
  "isOnShort": "Açık",
  "intro": "Kos'taki güzel kampanyalar, fırsatlar ve ipuçları için telefonuna veya bilgisayarına bildirim al. Konuları sen seçersin ve istediğin zaman kapatabilirsin.",
  "chooseH": "Hangi konularda bildirim almak istersin?",
  "all": "Hepsi",
  "on": "Bildirimleri aç",
  "save": "Seçimi kaydet",
  "off": "Bildirimleri kapat",
  "wait": "Bir saniye…",
  "busy": "İşleniyor…",
  "isOn": "Bu cihazda bildirimler açık. Aşağıdan seçimini değiştir veya kapat.",
  "savedOn": "Tamam! Artık Hello Kos'tan bildirim alacaksın.",
  "saved": "Seçimin kaydedildi.",
  "offDone": "Bildirimler kapalı. Buradan istediğin zaman tekrar açabilirsin.",
  "denied": "Bu web sitesi için anlık bildirimler engellenmiş. Chrome'da tekrar açmak için: web adresinin yanındaki kilit simgesine dokun, ‘İzinler’i (veya ‘Site ayarları’nı) seç, ‘Bildirimler’i ‘İzin ver’ yap ve sonra buraya dön.",
  "notAllowed": "İzin vermedin. ‘Bildirimleri aç’a tekrar dokun ve ‘İzin ver’i seç.",
  "unsupported": "Bu tarayıcı bildirim alamıyor. Chrome, Firefox, Edge veya Safari'yi dene.",
  "fail": "Olmadı. Lütfen daha sonra tekrar dene.",
  "demo": "Bu, web sitesinin test sürümü. Bildirimler yalnızca gerçek Hello Kos web sitesinde çalışır.",
  "iosH": "Hello Kos'u Ana Ekrana ekle",
  "iosIntro": "iPhone veya iPad'de bildirimler yalnızca Hello Kos Ana Ekranındaysa çalışır. Şöyle yapılır:",
  "ios1": "Safari'de Paylaş düğmesine dokun (yukarı oklu kare).",
  "ios2": "‘Ana Ekrana Ekle’yi seç. Göremiyor musun? Aşağı kaydır veya ‘Daha Fazla’ya dokun.",
  "ios3": "‘Ekle’ye dokun.",
  "ios4": "Hello Kos'u Ana Ekrandaki yeni simgeden aç.",
  "ios5": "Orada Anlık bildirimler'e dokun ve aç.",
  "close": "Kapat",
  "noCats": "Konular yüklenemedi. Yine de ‘Hepsi’ni seçebilirsin.",
  "slow": "Bu çok uzun sürüyor. İnternetini kontrol et ve birazdan tekrar dene.",
  "sdkFail": "Anlık bildirimler başlatılamadı. İnternetini kontrol et ve tekrar dene.",
  "retry": "Tekrar dene",
  "welcomeT": "Hello Kos'a hoş geldin! ☀️",
  "welcomeB": "Tamam! Artık Kos'taki konaklaman boyunca en güzel fırsatları, ipuçlarını ve etkinlikleri ücretsiz alırsın.",
  "installMenu": "Hello Kos'u Ana Ekrana ekle",
  "installTeaser": "Böylece Hello Kos her zaman bir dokunuş uzağında",
  "installOn": "Ana Ekranında duruyor",
  "installOnTeaser": "Hello Kos'u bir dokunuşla açarsın",
  "installH": "Hello Kos'u Ana Ekrana ekle",
  "installIosIntro": "Hello Kos'u Ana Ekrana uygulama olarak şöyle eklersin. Sonra siteyi normal bir uygulama gibi tek dokunuşla açarsın.",
  "installAndIntro": "Hello Kos'u telefonuna veya bilgisayarına uygulama olarak şöyle eklersin. Sonra siteyi bir dokunuşla açarsın.",
  "and1": "Tarayıcıda menüye dokun (üç nokta ⋮).",
  "and2": "“Uygulamayı yükle” veya “Ana ekrana ekle”yi seç.",
  "and3": "“Yükle” veya “Ekle”ye dokun.",
  "and4": "Sonra Hello Kos'u Ana Ekrandaki yeni ikondan aç.",
  "iosNeedUpdate": "Anlık bildirimler için iPhone veya iPad'inin bir güncellemeye ihtiyacı var. Ayarlar > Genel > Yazılım Güncelleme'ye git ve en yeni sürümü yükle. Ondan sonra anlık bildirimleri burada açabilirsin.",
  "iosTooOld": "Bu iPhone veya iPad'de anlık bildirimler maalesef çalışmaz, çünkü Apple buna ancak iOS 16.4'ten itibaren izin verir. Bir güncelleme var mı? Önce Ayarlar > Genel > Yazılım Güncelleme'ye gidip yüklemeyi dene. Olmazsa Hello Kos'u yine de Ana Ekrana ekleyebilirsin. Hesabım'a git ve ‘Hello Kos'u Ana Ekrana ekle’ye dokun."
 },
 "es": {
  "title": "Notificaciones push",
  "menu": "Notificaciones push",
  "bell": "Notificaciones push",
  "teaser": "Recibe primero las ofertas más atractivas",
  "turnOnShort": "Activar",
  "isOnShort": "Activado",
  "intro": "Recibe una notificación en tu móvil u ordenador con promociones, ofertas y consejos en Kos. Tú eliges los temas y puedes desactivarlo cuando quieras.",
  "chooseH": "¿Sobre qué quieres recibir avisos?",
  "all": "Todo",
  "on": "Activar notificaciones",
  "save": "Guardar mi elección",
  "off": "Desactivar notificaciones",
  "wait": "Un momento…",
  "busy": "Procesando…",
  "isOn": "Las notificaciones están activadas en este dispositivo. Cambia tu elección abajo o desactívalas.",
  "savedOn": "¡Listo! Ahora recibirás notificaciones de Hello Kos.",
  "saved": "Tu elección se ha guardado.",
  "offDone": "Las notificaciones están desactivadas. Puedes volver a activarlas aquí cuando quieras.",
  "denied": "Las notificaciones push están bloqueadas para este sitio. Para permitirlas de nuevo en Chrome: toca el candado junto a la dirección web, elige ‘Permisos’ (o ‘Configuración del sitio’), pon ‘Notificaciones’ en ‘Permitir’ y vuelve aquí.",
  "notAllowed": "No diste permiso. Toca de nuevo ‘Activar notificaciones’ y elige ‘Permitir’.",
  "unsupported": "Este navegador no puede recibir notificaciones. Prueba Chrome, Firefox, Edge o Safari.",
  "fail": "No ha funcionado. Inténtalo más tarde.",
  "demo": "Esta es una versión de prueba del sitio. Las notificaciones solo funcionan en el sitio real de Hello Kos.",
  "iosH": "Añade Hello Kos a tu pantalla de inicio",
  "iosIntro": "En iPhone o iPad, las notificaciones solo funcionan si Hello Kos está en tu pantalla de inicio. Así se hace:",
  "ios1": "En Safari, toca el botón Compartir (el cuadrado con la flecha hacia arriba).",
  "ios2": "Elige ‘Añadir a pantalla de inicio’. ¿No lo ves? Desplázate hacia abajo o toca ‘Más’.",
  "ios3": "Toca ‘Añadir’.",
  "ios4": "Abre Hello Kos desde el nuevo icono de tu pantalla de inicio.",
  "ios5": "Allí toca Notificaciones push y actívalas.",
  "close": "Cerrar",
  "noCats": "No se pudieron cargar los temas. Aun así puedes elegir ‘Todo’.",
  "slow": "Esto tarda demasiado. Revisa tu conexión e inténtalo de nuevo en un momento.",
  "sdkFail": "No se pudieron iniciar las notificaciones push. Revisa tu conexión e inténtalo de nuevo.",
  "retry": "Intentar de nuevo",
  "welcomeT": "¡Bienvenido a Hello Kos! ☀️",
  "welcomeB": "¡Listo! Ahora recibes gratis las ofertas más atractivas, consejos y eventos durante tu estancia en Kos.",
  "installMenu": "Añade Hello Kos a tu pantalla de inicio",
  "installTeaser": "Así tienes Hello Kos siempre a un toque",
  "installOn": "Está en tu pantalla de inicio",
  "installOnTeaser": "Abre Hello Kos con un toque",
  "installH": "Añade Hello Kos a tu pantalla de inicio",
  "installIosIntro": "Así añades Hello Kos a tu pantalla de inicio como una app. Después abres el sitio con un toque, como una app normal.",
  "installAndIntro": "Así añades Hello Kos como una app en tu teléfono u ordenador. Después abres el sitio con un toque.",
  "and1": "En el navegador, toca el menú (los tres puntos ⋮).",
  "and2": "Elige “Instalar aplicación” o “Añadir a la pantalla de inicio”.",
  "and3": "Toca “Instalar” o “Añadir”.",
  "and4": "Luego abre Hello Kos desde el icono nuevo en tu pantalla de inicio.",
  "iosNeedUpdate": "Tu iPhone o iPad necesita una actualización para las notificaciones push. Ve a Ajustes > General > Actualización de software e instala la última versión. Después podrás activar las notificaciones push aquí.",
  "iosTooOld": "En este iPhone o iPad las notificaciones push no funcionan, porque Apple solo las permite a partir de iOS 16.4. ¿Hay una actualización? Ve a Ajustes > General > Actualización de software e instálala primero. Si no es posible, puedes poner Hello Kos en la pantalla de inicio igualmente. Ve a Mi cuenta y pulsa “Añade Hello Kos a tu pantalla de inicio”."
 }
};

  function page() { return (location.pathname.split("/").pop() || "index.html").toLowerCase(); }
  var isBeheer = page() === "beheer.html";
  function isLive() { return location.origin === CONFIG.liveOrigin && location.pathname.indexOf(CONFIG.basePath) === 0; }
  function lang() {
    var l = "nl";
    try { l = localStorage.getItem("hk-lang") || "nl"; } catch (e) {}
    return LANGS.indexOf(l) >= 0 ? l : "nl";
  }
  function tx(key) { return (T[lang()] && T[lang()][key]) || T.nl[key] || ""; }
  function readChoice() {
    try { var v = JSON.parse(localStorage.getItem(STORE) || "null"); return v && typeof v === "object" ? v : null; } catch (e) { return null; }
  }
  function writeChoice(v) { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch (e) {} }
  function isIOS() {
    var ua = navigator.userAgent || "";
    return /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  // Web push exists only from iOS 16.4 (also iPadOS). Parse "iPhone OS 15_7" / "CPU OS 16_2" / "Version/15.6".
  function iosVersion() {
    if (!isIOS()) return null;
    var ua = navigator.userAgent || "";
    var m = ua.match(/(?:iPhone[ _]OS|iPad[ _]OS|CPU OS|CPU iPhone OS)[ \/]?(\d+)[._](\d+)(?:[._](\d+))?/i);
    if (!m) m = ua.match(/Version\/(\d+)\.(\d+)(?:\.(\d+))?/);
    if (!m) return null;
    return { major: parseInt(m[1], 10), minor: parseInt(m[2], 10), patch: m[3] ? parseInt(m[3], 10) : 0 };
  }
  function iosPushOk() {
    var v = iosVersion();
    if (v) return v.major > 16 || (v.major === 16 && v.minor >= 4);
    return pushSupported();
  }
  function isStandalone() {
    return window.navigator.standalone === true ||
      (window.matchMedia && (window.matchMedia("(display-mode: standalone)").matches || window.matchMedia("(display-mode: fullscreen)").matches));
  }
  function pushSupported() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }

  // ---- home screen app (iPhone needs this for web push): manifest + icons, also on pages without them in the HTML
  function headTags() {
    var head = document.head;
    if (!head) return;
    function add(tag, attrs) {
      var el = document.createElement(tag);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      head.appendChild(el);
    }
    if (!document.querySelector('link[rel="manifest"]')) add("link", { rel: "manifest", href: "manifest.webmanifest" });
    if (!document.querySelector('link[rel="apple-touch-icon"]')) add("link", { rel: "apple-touch-icon", href: "img/hk/push-icon-180.png" });
    if (!document.querySelector('meta[name="apple-mobile-web-app-title"]')) add("meta", { name: "apple-mobile-web-app-title", content: "Hello Kos" });
    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) add("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
  }

  // ---- Supabase (plain fetch, no extra library)
  function rest(path, opts) {
    opts = opts || {};
    var headers = { apikey: CONFIG.supabaseKey, "Content-Type": "application/json" };
    return withTimeout(fetch(CONFIG.supabaseUrl + "/rest/v1/" + path, { method: opts.method || "GET", headers: headers, body: opts.body ? JSON.stringify(opts.body) : undefined })
      .then(function (res) {
        if (!res.ok) return res.text().then(function (t) { var e = new Error("http " + res.status); e.status = res.status; e.body = t; throw e; });
        return res.status === 204 ? null : res.json().catch(function () { return null; });
      }), LIMITS.net, "net_timeout");
  }
  var catsPromise = null;
  function loadCats() {
    if (!catsPromise) {
      catsPromise = rest("push_categories?select=id,names,sort_order&order=sort_order.asc").then(function (rows) {
        return (rows || []).filter(function (r) { return r && r.names && String(r.names.nl || "").trim(); });
      }).catch(function () { catsPromise = null; return null; });
    }
    return catsPromise;
  }
  function saveChoice(subscriptionId, choice, active) {
    return rest("rpc/push_subscribe", {
      method: "POST",
      body: { p_subscription_id: subscriptionId, p_all: !!choice.all, p_category_ids: choice.all ? [] : (choice.cats || []), p_language: lang(), p_active: !!active }
    });
  }

  // ---- OneSignal SDK (real site only)
  // The dashboard integration is "Typical Site": it ignores most init options (prompts, welcome notification) and looks for the
  // service worker at the site ROOT. serviceWorkerOverrideForTypical makes it use OUR worker folder instead. The dashboard's own
  // slidedown ("Subscribe / Later") is hidden below so the only prompt a visitor ever sees is the browser's, after our own button.
  var sdk = null, sdkPromise = null, rawInit = null, sdkState = "idle"; // idle | loading | ready | failed
  function hideOneSignalPrompts() {
    if (document.getElementById("hkp-hide-os")) return;
    var st = document.createElement("style");
    st.id = "hkp-hide-os";
    st.textContent = "#onesignal-slidedown-container,#onesignal-slidedown-dialog,#onesignal-popover-container,#onesignal-popover-dialog,#onesignal-bell-container{display:none!important;visibility:hidden!important}";
    (document.head || document.documentElement).appendChild(st);
  }
  function startInit() {
    if (rawInit) return rawInit;
    hideOneSignalPrompts();
    rawInit = new Promise(function (resolve, reject) {
      window.OneSignalDeferred = window.OneSignalDeferred || [];
      window.OneSignalDeferred.push(function (OneSignal) {
        var started;
        try {
          started = OneSignal.init({
            appId: CONFIG.appId,
            serviceWorkerOverrideForTypical: true,
            serviceWorkerPath: CONFIG.basePath.slice(1) + CONFIG.workerDir + CONFIG.workerFile,
            serviceWorkerParam: { scope: CONFIG.basePath + CONFIG.workerDir },
            autoResubscribe: true,
            notifyButton: { enable: false },
            welcomeNotification: { disable: true },
            promptOptions: { slidedown: { prompts: [{ type: "push", autoPrompt: false, text: { actionMessage: "", acceptButton: "OK", cancelButton: "x" } }] } }
          });
        } catch (e) { rawInit = null; reject(e); return; }
        Promise.resolve(started).then(function () {
          sdk = OneSignal;
          sdkState = "ready";
          try { hookSdk(OneSignal); } catch (e) { warn("hook", e); }
          resolve(OneSignal);
          renderPanel(); paintState();
        }, function (e) { rawInit = null; reject(e); });
      });
      if (!document.querySelector("script[data-hkp-sdk]") && !window.OneSignal) {
        var s = document.createElement("script");
        s.src = SDK_URL;
        s.defer = true;
        s.setAttribute("data-hkp-sdk", "");
        s.onerror = function () {
          if (s.parentNode) s.parentNode.removeChild(s);
          rawInit = null;
          reject(new Error("sdk_load"));
        };
        document.head.appendChild(s);
      }
    });
    return rawInit;
  }
  function loadSdk() {
    if (sdk) return Promise.resolve(sdk);
    if (!isLive() || !pushSupported()) return Promise.reject(new Error("not_available"));
    if (sdkPromise) return sdkPromise;
    sdkState = "loading";
    sdkPromise = withTimeout(startInit(), LIMITS.sdk, "sdk_timeout").then(function (o) {
      sdkState = "ready"; return o;
    }, function (e) {
      sdkState = "failed"; sdkPromise = null; warn("start failed", e); throw e;
    });
    return sdkPromise;
  }
  function hookSdk(OneSignal) {
    try { OneSignal.User.PushSubscription.addEventListener("change", function () { syncFromSdk(); renderPanel(); paintState(); }); } catch (e) {}
    try { OneSignal.Notifications.addEventListener("permissionChange", function () { renderPanel(); paintState(); }); } catch (e) {}
    syncFromSdk();
    paintState();
  }
  // Keep our list in step with the browser: new subscription id after a resubscribe, or notifications blocked later.
  function syncFromSdk() {
    if (!sdk) return;
    var choice = readChoice();
    if (!choice || !choice.on) return;
    var sub = sdk.User.PushSubscription;
    var id = sub && sub.id;
    if (!id) return;
    var on = !!sub.optedIn;
    if (choice.id === id && choice.lang === lang() && on) return;
    saveChoice(id, choice, on).then(function () {
      choice.id = id; choice.lang = lang();
      if (!on) choice.on = false;
      writeChoice(choice);
    }).catch(function () {});
  }
  function waitForId(timeoutMs) {
    return new Promise(function (resolve, reject) {
      var start = Date.now();
      (function check() {
        var sub = sdk && sdk.User && sdk.User.PushSubscription;
        if (sub && sub.id && sub.optedIn) return resolve(sub.id);
        if (Date.now() - start > timeoutMs) return reject(new Error("no_id"));
        setTimeout(check, 300);
      })();
    });
  }

  // ---- panel
  var panel = null, cats = null, catsFailed = false, msgKey = "", msgOk = true, busy = false, ui = null;
  function ensureCss() {
    if (document.querySelector('link[data-hkp-css]')) return;
    var l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "hk-push.css?v=4"; l.setAttribute("data-hkp-css", "");
    document.head.appendChild(l);
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function state() {
    if (!isLive()) return "demo";
    if (isIOS() && !iosPushOk()) {
      var v = iosVersion();
      if (v && v.major === 16) return "ios16";
      return "iosOld";
    }
    if (isIOS() && !isStandalone()) return "ios";
    if (!pushSupported()) return "unsupported";
    if (window.Notification && Notification.permission === "denied") return "denied";
    return "ok";
  }
  function subscribed() {
    var choice = readChoice();
    if (!choice || !choice.on) return false;
    if (sdk) return !!(sdk.User.PushSubscription.optedIn && sdk.Notifications.permission);
    return true;
  }
  function currentUi() {
    if (ui) return ui;
    var choice = readChoice() || {};
    ui = { all: choice.all !== false, cats: (choice.cats || []).slice() };
    if (!ui.all && !ui.cats.length) ui.all = true;
    return ui;
  }
  function say(key, ok) { msgKey = key; msgOk = ok !== false; renderPanel(); }

  function open() {
    ensureCss();
    var menu = document.getElementById("themeMenu");
    if (menu) menu.hidden = true;
    if (!panel) {
      panel = el("div", "hkp-overlay");
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.setAttribute("aria-labelledby", "hkpTitle");
      panel.addEventListener("click", function (e) { if (e.target === panel) close(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel && !panel.hidden) close(); });
      document.body.appendChild(panel);
    }
    ui = null; msgKey = ""; busy = false;
    panel.hidden = false;
    document.documentElement.classList.add("hkp-lock");
    renderPanel();
    loadCats().then(function (rows) { cats = rows || []; catsFailed = !rows; renderPanel(); });
    if (state() === "ok" && !sdk) retrySdk();
    var x = panel.querySelector(".hkp-x");
    if (x) x.focus();
  }
  function retrySdk() {
    if (sdk) { renderPanel(); return; }
    msgKey = "";
    var p = loadSdk();
    renderPanel();
    p.then(function () { renderPanel(); paintState(); }, function () { renderPanel(); });
  }
  function close() {
    if (!panel) return;
    panel.hidden = true;
    document.documentElement.classList.remove("hkp-lock");
  }

  function renderPanel() {
    if (!panel || panel.hidden) return;
    var st = state();
    panel.textContent = "";
    var sheet = el("div", "hkp-sheet");
    var x = el("button", "hkp-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", tx("close"));
    x.addEventListener("click", close);
    sheet.appendChild(x);
    var head = el("div", "hkp-head");
    var icon = document.createElement("img");
    icon.className = "hkp-icon"; icon.alt = ""; icon.src = "img/hk/push-icon-192.png";
    icon.onerror = function () { icon.hidden = true; };
    head.appendChild(icon);
    var h = el("h2", "", tx("title"));
    h.id = "hkpTitle";
    head.appendChild(h);
    sheet.appendChild(head);
    sheet.appendChild(el("p", "hkp-intro", tx("intro")));

    if (st === "ios") {
      sheet.appendChild(el("h3", "hkp-h3", tx("iosH")));
      sheet.appendChild(el("p", "hkp-note", tx("iosIntro")));
      var ol = el("ol", "hkp-steps");
      ["ios1", "ios2", "ios3", "ios4", "ios5"].forEach(function (k) { ol.appendChild(el("li", "", tx(k))); });
      sheet.appendChild(ol);
    } else if (st === "ios16") {
      sheet.appendChild(el("p", "hkp-msg", tx("iosNeedUpdate")));
    } else if (st === "iosOld") {
      sheet.appendChild(el("p", "hkp-msg", tx("iosTooOld")));
    } else if (st === "unsupported") {
      sheet.appendChild(el("p", "hkp-msg bad", tx("unsupported")));
    } else if (st === "denied") {
      sheet.appendChild(el("p", "hkp-msg bad", tx("denied")));
    } else {
      if (st === "demo") sheet.appendChild(el("p", "hkp-msg", tx("demo")));
      var on = st === "ok" && subscribed();
      if (on) sheet.appendChild(el("p", "hkp-msg ok", tx("isOn")));
      sheet.appendChild(el("h3", "hkp-h3", tx("chooseH")));
      sheet.appendChild(choices());
      var main = el("button", "hkp-main", busy ? tx("busy") : (on ? tx("save") : tx("on")));
      main.type = "button";
      var failed = st === "ok" && !sdk && !busy && sdkState === "failed";
      var loading = st === "ok" && !sdk && !busy && !failed;
      if (loading) main.textContent = tx("wait");
      if (failed) main.textContent = tx("retry");
      main.disabled = loading || (st !== "ok" && !failed) || busy;
      main.addEventListener("click", failed ? retrySdk : (on ? saveOnly : turnOn));
      if (failed) sheet.appendChild(el("p", "hkp-msg bad", tx("sdkFail")));
      sheet.appendChild(main);
      if (on) {
        var off = el("button", "hkp-off", tx("off"));
        off.type = "button";
        off.disabled = busy;
        off.addEventListener("click", turnOff);
        sheet.appendChild(off);
      }
    }
    if (msgKey) sheet.appendChild(el("p", "hkp-msg " + (msgOk ? "ok" : "bad"), tx(msgKey)));
    panel.appendChild(sheet);
  }

  function choices() {
    var u = currentUi();
    var box = el("div", "hkp-choices");
    function row(id, label, checked, onChange) {
      var lab = el("label", "hkp-check");
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = checked;
      cb.value = id;
      cb.addEventListener("change", function () { onChange(cb.checked); renderPanel(); });
      lab.appendChild(cb);
      lab.appendChild(el("span", "", label));
      box.appendChild(lab);
    }
    row("all", tx("all"), u.all, function (v) { u.all = v; if (v) u.cats = []; if (!v && !u.cats.length) u.all = true; });
    (cats || []).forEach(function (c) {
      var name = String((c.names && (c.names[lang()] || c.names.nl)) || "").trim();
      row(c.id, name, !u.all && u.cats.indexOf(c.id) >= 0, function (v) {
        if (v) { if (u.cats.indexOf(c.id) < 0) u.cats.push(c.id); u.all = false; }
        else { u.cats = u.cats.filter(function (x) { return x !== c.id; }); if (!u.cats.length) u.all = true; }
      });
    });
    if (catsFailed) box.appendChild(el("p", "hkp-note", tx("noCats")));
    return box;
  }

  // Local welcome notification, once, right after the first successful opt-in.
  // Shown by our already-registered OneSignal worker (no server, no API key). Click opens the homepage.
  var WELCOME_FLAG = "hk-push-welcome";
  function welcomeSeen() {
    try { return localStorage.getItem(WELCOME_FLAG) === "1"; } catch (e) { return true; }
  }
  function setWelcomeSeen(on) {
    try { if (on) localStorage.setItem(WELCOME_FLAG, "1"); else localStorage.removeItem(WELCOME_FLAG); } catch (e) {}
  }
  function welcomeReg() {
    if (!navigator.serviceWorker) return Promise.resolve(null);
    var scope = CONFIG.basePath + CONFIG.workerDir;
    function alive(reg) { return reg && (reg.active || reg.waiting || reg.installing) ? reg : null; }
    return navigator.serviceWorker.getRegistration(scope).then(function (reg) {
      if (alive(reg)) return reg;
      return navigator.serviceWorker.getRegistrations().then(function (list) {
        var i, hit = null;
        for (i = 0; i < (list || []).length; i++) {
          if (alive(list[i]) && (list[i].scope || "").indexOf("onesignal") >= 0) return list[i];
        }
        for (i = 0; i < (list || []).length; i++) {
          if (alive(list[i])) { hit = list[i]; break; }
        }
        return hit;
      });
    }).catch(function () { return null; });
  }
  function showWelcome() {
    if (welcomeSeen()) return;
    if (!window.Notification || Notification.permission !== "granted") return;
    setWelcomeSeen(true);
    var title = tx("welcomeT");
    var body = tx("welcomeB");
    var icon = CONFIG.iconUrl;
    var home = CONFIG.siteUrl;
    welcomeReg().then(function (reg) {
      if (!reg || !reg.showNotification) { setWelcomeSeen(false); return; }
      return reg.showNotification(title, {
        body: body,
        icon: icon,
        badge: icon,
        tag: "hk-welcome",
        renotify: false,
        data: { url: home, hk: "welcome" }
      });
    }).catch(function (err) { warn("welcome", err); });
  }

  // Called straight from the tap, so iPhone/Safari accept the permission request.
  // ONE prompt only: the browser's own permission box. Already allowed -> no prompt at all; blocked -> a clear explanation.
  function failKey(err) {
    var m = err && err.message;
    if (m === "denied") return window.Notification && Notification.permission === "denied" ? "denied" : "notAllowed";
    if (m === "perm_timeout") return "notAllowed";
    if (m === "optin_timeout" || m === "no_id" || m === "net_timeout") return "slow";
    return "fail";
  }
  function turnOn() {
    if (!sdk || busy) return;
    if (window.Notification && Notification.permission === "denied") { say("denied", false); return; }
    var u = currentUi();
    busy = true; msgKey = "";
    var asked;
    try {
      asked = sdk.Notifications.permission ? Promise.resolve() : withTimeout(sdk.Notifications.requestPermission(), LIMITS.perm, "perm_timeout");
    } catch (e) { asked = Promise.reject(e); }
    renderPanel();
    Promise.resolve(asked).then(function () {
      if (window.Notification && Notification.permission === "denied") throw new Error("denied");
      if (!sdk.Notifications.permission) throw new Error("denied");
      if (!sdk.User.PushSubscription.optedIn) return withTimeout(sdk.User.PushSubscription.optIn(), LIMITS.step, "optin_timeout");
    }).then(function () {
      return waitForId(LIMITS.step);
    }).then(function (id) {
      try { sdk.User.setLanguage(lang()); } catch (e) {}
      return saveChoice(id, u, true).then(function () {
        writeChoice({ on: true, all: u.all, cats: u.all ? [] : u.cats, id: id, lang: lang() });
      });
    }).then(function () {
      busy = false; paintState(); say("savedOn", true); showWelcome();
    }).catch(function (err) {
      busy = false; warn("turn on failed", err); paintState();
      say(failKey(err), false);
    });
  }
  function saveOnly() {
    if (!sdk || busy) return;
    var u = currentUi();
    var id = sdk.User.PushSubscription.id;
    if (!id) { turnOn(); return; }
    busy = true; msgKey = ""; renderPanel();
    saveChoice(id, u, true).then(function () {
      writeChoice({ on: true, all: u.all, cats: u.all ? [] : u.cats, id: id, lang: lang() });
      busy = false; paintState(); say("saved", true);
    }).catch(function (err) { busy = false; warn("save failed", err); say(failKey(err) === "slow" ? "slow" : "fail", false); });
  }
  function turnOff() {
    if (busy) return;
    var choice = readChoice() || {};
    busy = true; msgKey = ""; renderPanel();
    var id = (sdk && sdk.User.PushSubscription.id) || choice.id;
    try { if (sdk) sdk.User.PushSubscription.optOut(); } catch (e) {}
    var job = id ? saveChoice(id, { all: choice.all !== false, cats: choice.cats || [] }, false) : Promise.resolve();
    job.then(function () {
      choice.on = false; writeChoice(choice);
      busy = false; paintState(); say("offDone", true);
    }).catch(function () {
      choice.on = false; writeChoice(choice);
      busy = false; paintState(); say("offDone", true);
    });
  }

  // ---- texts on the page (bell button, menu item, account card) and language changes
  function paintState() {
    var on = subscribed();
    Array.prototype.forEach.call(document.querySelectorAll("[data-hkp-state]"), function (n) {
      n.textContent = tx(on ? "isOnShort" : "turnOnShort");
      if (on) n.classList.add("on");
      else n.classList.remove("on");
    });
  }
  function paintTexts() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-hkp-text]"), function (n) {
      var key = n.getAttribute("data-hkp-text");
      if (n.hasAttribute("data-hkp-aria")) n.setAttribute("aria-label", tx(key));
      else n.textContent = tx(key);
    });
    paintState();
    paintInstall();
  }
  var audioCtx = null;
  function playClick() {
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        if (!audioCtx) audioCtx = new Ctx();
        if (audioCtx.state === "suspended") audioCtx.resume();
        var t = audioCtx.currentTime;
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(980, t);
        osc.frequency.exponentialRampToValueAtTime(420, t + 0.045);
        gain.gain.setValueAtTime(0.05, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.055);
      }
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(10); } catch (e) {}
  }
  document.addEventListener("hk-lang", function () {
    paintTexts();
    renderPanel();
    var choice = readChoice();
    if (sdk && choice && choice.on) {
      try { sdk.User.setLanguage(lang()); } catch (e) {}
      syncFromSdk();
    }
  });
  var tapping = false;
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("[data-hk-push-open]");
    if (!t || tapping) return;
    e.preventDefault();
    e.stopPropagation();
    tapping = true;
    playClick();
    t.classList.add("hkp-pressed");
    setTimeout(function () {
      t.classList.remove("hkp-pressed");
      tapping = false;
      open();
    }, 140);
  }, true);


  // ---- Add to Home Screen (independent of push) ----
  var deferredPrompt = window.__hkDeferredInstall || null;
  var justInstalled = !!window.__hkJustInstalled;
  var installPanel = null;
  function isInstalled() {
    return isStandalone() || justInstalled || !!window.__hkJustInstalled;
  }
  function captureInstallEvent(e) {
    if (!e) return;
    try { e.preventDefault(); } catch (err) {}
    deferredPrompt = e;
    window.__hkDeferredInstall = e;
    paintInstall();
  }
  function markInstalled() {
    deferredPrompt = null;
    window.__hkDeferredInstall = null;
    justInstalled = true;
    window.__hkJustInstalled = true;
    paintInstall();
    closeInstall();
  }
  window.addEventListener("beforeinstallprompt", captureInstallEvent);
  window.addEventListener("appinstalled", markInstalled);
  document.addEventListener("hk-install-ready", function () {
    if (window.__hkDeferredInstall) deferredPrompt = window.__hkDeferredInstall;
    paintInstall();
  });
  document.addEventListener("hk-appinstalled", markInstalled);

  function paintInstall() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-hk-install-open]"), function (btn) {
      var on = isInstalled();
      var title = btn.querySelector("strong");
      var teaser = btn.querySelector("em");
      if (title) title.textContent = tx(on ? "installOn" : "installMenu");
      if (teaser) teaser.textContent = tx(on ? "installOnTeaser" : "installTeaser");
      if (on) btn.classList.add("is-on");
      else btn.classList.remove("is-on");
      btn.setAttribute("aria-disabled", on ? "true" : "false");
      var add = btn.querySelector(".hkp-install-add");
      var check = btn.querySelector(".hkp-install-check");
      if (add) add.hidden = !!on;
      if (check) check.hidden = !on;
    });
  }

  function closeInstall() {
    if (!installPanel) return;
    installPanel.hidden = true;
    document.documentElement.classList.remove("hkp-lock");
  }
  function openInstallSheet(kind) {
    ensureCss();
    var menu = document.getElementById("themeMenu");
    if (menu) menu.hidden = true;
    if (panel && !panel.hidden) close();
    if (!installPanel) {
      installPanel = el("div", "hkp-overlay");
      installPanel.setAttribute("role", "dialog");
      installPanel.setAttribute("aria-modal", "true");
      installPanel.setAttribute("aria-labelledby", "hkInstallTitle");
      installPanel.addEventListener("click", function (e) { if (e.target === installPanel) closeInstall(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && installPanel && !installPanel.hidden) closeInstall(); });
      document.body.appendChild(installPanel);
    }
    installPanel.hidden = false;
    document.documentElement.classList.add("hkp-lock");
    installPanel.textContent = "";
    var sheet = el("div", "hkp-sheet");
    var x = el("button", "hkp-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", tx("close"));
    x.addEventListener("click", closeInstall);
    sheet.appendChild(x);
    var head = el("div", "hkp-head");
    var icon = document.createElement("img");
    icon.className = "hkp-icon"; icon.alt = ""; icon.src = "img/hk/push-icon-192.png";
    icon.onerror = function () { icon.hidden = true; };
    head.appendChild(icon);
    var h = el("h2", "", tx("installH"));
    h.id = "hkInstallTitle";
    head.appendChild(h);
    sheet.appendChild(head);
    var ol = el("ol", "hkp-steps");
    if (kind === "ios") {
      sheet.appendChild(el("p", "hkp-note", tx("installIosIntro")));
      ["ios1", "ios2", "ios3", "ios4"].forEach(function (k) { ol.appendChild(el("li", "", tx(k))); });
    } else {
      sheet.appendChild(el("p", "hkp-note", tx("installAndIntro")));
      ["and1", "and2", "and3", "and4"].forEach(function (k) { ol.appendChild(el("li", "", tx(k))); });
    }
    sheet.appendChild(ol);
    installPanel.appendChild(sheet);
    var closeBtn = installPanel.querySelector(".hkp-x");
    if (closeBtn) closeBtn.focus();
  }

  function runNativeInstall(ev) {
    deferredPrompt = null;
    window.__hkDeferredInstall = null;
    try {
      ev.prompt();
    } catch (err) {
      warn("install prompt", err);
      openInstallSheet(isIOS() ? "ios" : "and");
      return;
    }
    if (ev.userChoice && ev.userChoice.then) {
      ev.userChoice.then(function (choice) {
        if (choice && choice.outcome === "accepted") markInstalled();
      }).catch(function () {});
    }
  }

  var installTapping = false;
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest && e.target.closest("[data-hk-install-open]");
    if (!t || installTapping) return;
    e.preventDefault();
    e.stopPropagation();
    playClick();
    t.classList.add("hkp-pressed");
    if (isInstalled()) {
      setTimeout(function () { t.classList.remove("hkp-pressed"); }, 140);
      return;
    }
    installTapping = true;
    var ev = deferredPrompt || window.__hkDeferredInstall;
    // prompt() must stay in the same user-gesture turn, so do not delay it.
    if (ev && ev.prompt) {
      setTimeout(function () { t.classList.remove("hkp-pressed"); installTapping = false; }, 140);
      runNativeInstall(ev);
      return;
    }
    setTimeout(function () {
      t.classList.remove("hkp-pressed");
      installTapping = false;
      openInstallSheet(isIOS() && !isStandalone() ? "ios" : "and");
    }, 140);
  }, true);

  window.HK_PUSH = { open: open, close: close, config: CONFIG, isLive: isLive };

  headTags();
  if (isBeheer) return;
  function boot() {
    paintTexts();
    var choice = readChoice();
    var wanted = page() === "index.html" || page() === "pushbericht.html" || (choice && choice.on) || isStandalone();
    if (!wanted || !isLive() || !pushSupported()) return;
    var go = function () { loadSdk().catch(function () {}); };
    if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 4000 });
    else setTimeout(go, 1500);
  }
  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);
})();
