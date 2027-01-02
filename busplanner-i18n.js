/* Translations for the live Hello Kos bus planner. */
(function () {
  "use strict";
  var LANGS = ["nl","de","en","it","tr","es"];
  var LOC = {nl:"nl-NL",de:"de-DE",en:"en-GB",it:"it-IT",tr:"tr-TR",es:"es-ES"};
  var DATA = {"exact": {"Businformatie": ["Businformationen", "Bus information", "Informazioni autobus", "Otobüs bilgileri", "Información de autobuses"], "Verplicht zwaaien bij de bushalte": ["An der Haltestelle unbedingt winken", "Always wave at the bus stop", "All'arrivo dell'autobus fai sempre segno", "Durakta mutlaka el sallayın", "Haz siempre señas en la parada"], "Bekijk filmpje & uitleg": ["Video & Erklärung ansehen", "Watch video & read guide", "Guarda video e istruzioni", "Videoyu ve açıklamayı izleyin", "Ver vídeo y explicación"], "Busverbinding zoeken": ["Busverbindung suchen", "Find a bus connection", "Cerca una coincidenza in autobus", "Otobüs bağlantısı ara", "Buscar conexión de autobús"], "Van": ["Von", "From", "Da", "Nereden", "Desde"], "Naar": ["Nach", "To", "A", "Nereye", "Hasta"], "Bijv. Hotel, adres of plaats": ["z. B. Hotel, Adresse oder Ort", "E.g. hotel, address or place", "Es. hotel, indirizzo o località", "Örn. otel, adres veya yer", "Ej. hotel, dirección o lugar"], "Wis vertrekpunt": ["Startpunkt löschen", "Clear starting point", "Cancella punto di partenza", "Başlangıç noktasını sil", "Borrar punto de partida"], "Mijn locatie": ["Mein Standort", "My location", "La mia posizione", "Konumum", "Mi ubicación"], "Kies vertrekpunt op de kaart": ["Startpunkt auf der Karte wählen", "Choose starting point on the map", "Scegli il punto di partenza sulla mappa", "Haritadan başlangıç noktası seçin", "Elegir punto de partida en el mapa"], "Kies op de kaart": ["Auf der Karte wählen", "Choose on the map", "Scegli sulla mappa", "Haritadan seçin", "Elegir en el mapa"], "Bijv. Kos-stad, Tigaki, Mastichari": ["z. B. Kos-Stadt, Tigaki, Mastichari", "E.g. Kos Town, Tigaki, Mastichari", "Es. Città di Kos, Tigaki, Mastichari", "Örn. Kos Şehri, Tigaki, Mastichari", "Ej. Ciudad de Kos, Tigaki, Mastichari"], "Wis bestemming": ["Ziel löschen", "Clear destination", "Cancella destinazione", "Varış noktasını sil", "Borrar destino"], "Kies bestemming op de kaart": ["Ziel auf der Karte wählen", "Choose destination on the map", "Scegli la destinazione sulla mappa", "Haritadan varış noktası seçin", "Elegir destino en el mapa"], "Datum": ["Datum", "Date", "Data", "Tarih", "Fecha"], "Tijd": ["Uhrzeit", "Time", "Ora", "Saat", "Hora"], "Tijd in 24-uursnotatie": ["Uhrzeit im 24-Stunden-Format", "Time in 24-hour format", "Ora nel formato 24 ore", "24 saat formatında saat", "Hora en formato de 24 horas"], "Tijd in 12-uursnotatie met AM en PM": ["Uhrzeit im 12-Stunden-Format mit AM und PM", "Time in 12-hour format with AM and PM", "Ora nel formato 12 ore con AM e PM", "AM ve PM ile 12 saat formatında saat", "Hora en formato de 12 horas con AM y PM"], "Uur, 00 tot 23": ["Stunde, 00 bis 23", "Hour, 00 to 23", "Ora, da 00 a 23", "Saat, 00 ile 23 arası", "Hora, de 00 a 23"], "Uur, 1 tot 12": ["Stunde, 1 bis 12", "Hour, 1 to 12", "Ora, da 1 a 12", "Saat, 1 ile 12 arası", "Hora, de 1 a 12"], "Minuten, 00 tot 55": ["Minuten, 00 bis 55", "Minutes, 00 to 55", "Minuti, da 00 a 55", "Dakika, 00 ile 55 arası", "Minutos, de 00 a 55"], "AM of PM": ["AM oder PM", "AM or PM", "AM o PM", "AM veya PM", "AM o PM"], "Wisselen tussen 24-uurs en AM/PM-tijdweergave": ["Zwischen 24-Stunden- und AM/PM-Anzeige wechseln", "Switch between 24-hour and AM/PM time", "Passa dal formato 24 ore al formato AM/PM", "24 saat ile AM/PM gösterimi arasında geçiş yapın", "Cambiar entre formato de 24 horas y AM/PM"], "24u": ["24 Std.", "24h", "24h", "24 sa.", "24 h"], "24-uurs tijdweergave": ["24-Stunden-Anzeige", "24-hour time", "Formato 24 ore", "24 saat gösterimi", "Formato de 24 horas"], "AM/PM-tijdweergave": ["AM/PM-Anzeige", "AM/PM time", "Formato AM/PM", "AM/PM gösterimi", "Formato AM/PM"], "Zoeken op vertrek- of aankomsttijd": ["Nach Abfahrts- oder Ankunftszeit suchen", "Search by departure or arrival time", "Cerca per orario di partenza o arrivo", "Kalkış veya varış saatine göre ara", "Buscar por hora de salida o llegada"], "Vertrek": ["Abfahrt", "Departure", "Partenza", "Kalkış", "Salida"], "Aankomst": ["Ankunft", "Arrival", "Arrivo", "Varış", "Llegada"], "Plan je reis": ["Reise planen", "Plan your trip", "Pianifica il viaggio", "Yolculuğunu planla", "Planifica tu viaje"], "Waar wil je naartoe?": ["Wo möchtest du hin?", "Where would you like to go?", "Dove vuoi andare?", "Nereye gitmek istiyorsun?", "¿Adónde quieres ir?"], "Wij helpen je de juiste bus te vinden.": ["Wir helfen dir, den richtigen Bus zu finden.", "We'll help you find the right bus.", "Ti aiutiamo a trovare l'autobus giusto.", "Doğru otobüsü bulmana yardımcı oluyoruz.", "Te ayudamos a encontrar el autobús adecuado."], "Terug naar zoeken": ["Zurück zur Suche", "Back to search", "Torna alla ricerca", "Aramaya dön", "Volver a la búsqueda"], "Wijzig": ["Ändern", "Edit", "Modifica", "Değiştir", "Cambiar"], "Home": ["Startseite", "Home", "Home", "Ana sayfa", "Inicio"], "Mijn account": ["Mein Konto", "My account", "Il mio account", "Hesabım", "Mi cuenta"], "Favorieten": ["Favoriten", "Favourites", "Preferiti", "Favoriler", "Favoritos"], "Instellingen": ["Einstellungen", "Settings", "Impostazioni", "Ayarlar", "Ajustes"], "Taal": ["Sprache", "Language", "Lingua", "Dil", "Idioma"], "Terug": ["Zurück", "Back", "Indietro", "Geri", "Volver"], "Vertrekpunt": ["Startpunkt", "Starting point", "Punto di partenza", "Başlangıç noktası", "Punto de partida"], "Bestemming": ["Ziel", "Destination", "Destinazione", "Varış noktası", "Destino"], "Typ je hotel, strand of plek": ["Hotel, Strand oder Ort eingeben", "Enter your hotel, beach or place", "Scrivi hotel, spiaggia o luogo", "Otel, plaj veya yer yazın", "Escribe tu hotel, playa o lugar"], "Wis zoekveld": ["Suchfeld löschen", "Clear search field", "Cancella ricerca", "Arama alanını temizle", "Borrar campo de búsqueda"], "Populaire plaatsen en plekken": ["Beliebte Orte und Sehenswürdigkeiten", "Popular towns and places", "Località e luoghi popolari", "Popüler yerler ve bölgeler", "Lugares y localidades populares"], "Sluiten": ["Schließen", "Close", "Chiudi", "Kapat", "Cerrar"], "Filmpje: zwaaien bij de bushalte": ["Video: Winken an der Bushaltestelle", "Video: waving at the bus stop", "Video: fare segno alla fermata", "Video: otobüs durağında el sallama", "Vídeo: hacer señas en la parada"], "Tip voorlezen": ["Tipp vorlesen", "Read tip aloud", "Leggi il consiglio ad alta voce", "İpucunu sesli oku", "Leer consejo en voz alta"], "Stop voorlezen": ["Vorlesen beenden", "Stop reading", "Interrompi lettura", "Okumayı durdur", "Detener lectura"], "Ook als je bij een normale bushalte staat, moet je altijd duidelijk je hand opsteken of zwaaien zodra de bus eraan komt. Doe je dat niet, dan rijdt de bus gewoon door.": ["Auch an einer normalen Bushaltestelle musst du immer deutlich die Hand heben oder winken, sobald der Bus kommt. Tust du das nicht, fährt der Bus einfach weiter.", "Even if you're at a regular bus stop, always raise your hand or wave clearly as the bus approaches. If you don't, the bus will simply drive past.", "Anche se ti trovi a una normale fermata, alza sempre bene la mano o fai segno non appena arriva l'autobus. Altrimenti l'autobus prosegue senza fermarsi.", "Normal bir otobüs durağında olsan bile otobüs yaklaşırken mutlaka elini açıkça kaldır veya el salla. Bunu yapmazsan otobüs durmadan geçer.", "Aunque estés en una parada normal, levanta siempre la mano o haz una seña clara cuando se acerque el autobús. Si no lo haces, el autobús seguirá de largo."], "Bushalte maar aan één kant?": ["Haltestelle nur auf einer Straßenseite?", "Bus stop on one side of the road only?", "Fermata solo da un lato della strada?", "Durak yolun yalnızca bir tarafında mı?", "¿Parada solo en un lado de la calle?"], "Niet overal staat een haltebord. Staat er aan de overkant wel een halte, ga er dan recht tegenover staan en zwaai wanneer de bus eraan komt.": ["Nicht überall gibt es ein Haltestellenschild. Befindet sich auf der anderen Straßenseite eine Haltestelle, stell dich genau gegenüber hin und winke, wenn der Bus kommt.", "There isn't a bus stop sign everywhere. If there's a stop on the other side of the road, stand directly opposite it and wave when the bus approaches.", "Non ovunque c'è un segnale di fermata. Se dall'altra parte della strada c'è una fermata, mettiti esattamente di fronte e fai segno quando arriva l'autobus.", "Her yerde durak tabelası bulunmuyor. Yolun karşısında bir durak varsa tam karşısında dur ve otobüs yaklaşırken el salla.", "No hay señal de parada en todas partes. Si hay una parada al otro lado de la calle, colócate justo enfrente y haz señas cuando llegue el autobús."], "Op Kos staat er niet overal een officieel haltebordje of bushokje. Bushaltes worden hier niet zo nauw genomen: je kunt ook gewoon op een veilige plek langs de route gaan staan en op tijd duidelijk zwaaien, dan stopt de bus ook voor je.": ["Auf Kos gibt es nicht überall ein offizielles Haltestellenschild oder Wartehäuschen. Hier nimmt man es mit den Haltestellen nicht so genau: Du kannst dich auch an einer sicheren Stelle entlang der Strecke hinstellen und rechtzeitig deutlich winken, dann hält der Bus auch für dich.", "There isn't an official bus stop sign or shelter everywhere on Kos. Bus stops are fairly flexible here: you can also stand in a safe place along the route and wave clearly in good time, and the bus will stop for you there too.", "A Kos non ci sono ovunque segnali ufficiali o pensiline. Qui le fermate sono abbastanza flessibili: puoi anche aspettare in un punto sicuro lungo il percorso e fare un segno ben visibile per tempo, e l'autobus si fermerà anche per te.", "İstanköy'de her yerde resmi durak tabelası veya otobüs kulübesi bulunmuyor. Burada duraklar oldukça esnektir: güzergâh boyunca güvenli bir yerde durup zamanında açıkça el sallarsan otobüs senin için de durur.", "En Kos no hay una señal oficial ni una marquesina en todas partes. Aquí las paradas son bastante flexibles: también puedes esperar en un lugar seguro a lo largo de la ruta y hacer una seña clara con tiempo, y el autobús también se detendrá para recogerte."], "Vandaag": ["Heute", "Today", "Oggi", "Bugün", "Hoy"], "Morgen": ["Morgen", "Tomorrow", "Domani", "Yarın", "Mañana"], "Populaire bestemmingen": ["Beliebte Ziele", "Popular destinations", "Destinazioni popolari", "Popüler destinasyonlar", "Destinos populares"], "Geen plek gevonden": ["Kein Ort gefunden", "No place found", "Nessun luogo trovato", "Yer bulunamadı", "No se encontró ningún lugar"], "Meer stranden, plekken en supermarkten": ["Weitere Strände, Orte und Supermärkte", "More beaches, places and supermarkets", "Altre spiagge, luoghi e supermercati", "Diğer plajlar, yerler ve marketler", "Más playas, lugares y supermercados"], "Hotel": ["Hotel", "Hotel", "Hotel", "Otel", "Hotel"], "Supermarkt": ["Supermarkt", "Supermarket", "Supermercato", "Market", "Supermercado"], "Strand": ["Strand", "Beach", "Spiaggia", "Plaj", "Playa"], "Bezienswaardigheid": ["Sehenswürdigkeit", "Sight", "Attrazione", "Gezilecek yer", "Lugar de interés"], "Winkel": ["Geschäft", "Shop", "Negozio", "Mağaza", "Tienda"], "Plek": ["Ort", "Place", "Luogo", "Yer", "Lugar"], "Bushalte": ["Bushaltestelle", "Bus stop", "Fermata", "Otobüs durağı", "Parada de autobús"], "Kies eerst waar je vertrekt en waar je naartoe wilt.": ["Wähle zuerst deinen Startpunkt und dein Ziel.", "First choose where you're starting from and where you want to go.", "Scegli prima da dove parti e dove vuoi andare.", "Önce nereden başlayacağını ve nereye gideceğini seç.", "Elige primero desde dónde sales y adónde quieres ir."], "per persoon": ["pro Person", "per person", "a persona", "kişi başı", "por persona"], "Te voet": ["Zu Fuß", "On foot", "A piedi", "Yürüyerek", "A pie"], "De Citybus Kardamena rijdt heen en terug tussen het centrum van Kardamena en Kardamena's Go Kart. Kies eerst Kardamena als bestemming.": ["Der Citybus Kardamena fährt zwischen dem Zentrum von Kardamena und Kardamena's Go Kart hin und her. Wähle zuerst Kardamena als Ziel.", "The Kardamena Citybus runs back and forth between the centre of Kardamena and Kardamena's Go Kart. First choose Kardamena as your destination.", "Il Citybus Kardamena fa la spola tra il centro di Kardamena e Kardamena's Go Kart. Scegli prima Kardamena come destinazione.", "Kardamena şehir içi otobüsü, Kardamena merkezi ile Kardamena's Go Kart arasında gidip gelir. Önce varış noktası olarak Kardamena'yı seç.", "El autobús urbano de Kardamena va y viene entre el centro de Kardamena y Kardamena's Go Kart. Elige primero Kardamena como destino."], "Deze route gaat naar een ander eiland.": ["Diese Route führt zu einer anderen Insel.", "This route goes to another island.", "Questo percorso porta a un'altra isola.", "Bu güzergâh başka bir adaya gidiyor.", "Esta ruta lleva a otra isla."], "Vertrek en bestemming liggen bij dezelfde halte.": ["Start und Ziel liegen an derselben Haltestelle.", "Your starting point and destination are at the same stop.", "Partenza e destinazione si trovano presso la stessa fermata.", "Başlangıç ve varış noktaları aynı durakta.", "El origen y el destino están en la misma parada."], "Op deze dag rijdt er geen bus op deze route. Kies een andere datum.": ["An diesem Tag fährt auf dieser Strecke kein Bus. Wähle ein anderes Datum.", "There are no buses on this route on this day. Choose another date.", "In questo giorno non ci sono autobus su questo percorso. Scegli un'altra data.", "Bu gün bu güzergâhta otobüs yok. Başka bir tarih seç.", "Este día no hay autobuses en esta ruta. Elige otra fecha."], "Op deze dag is er geen bruikbare busverbinding naar deze bestemming. Kies een andere datum.": ["An diesem Tag gibt es keine sinnvolle Busverbindung zu diesem Ziel. Wähle ein anderes Datum.", "There is no suitable bus connection to this destination on this day. Choose another date.", "In questo giorno non c'è un collegamento in autobus adatto per questa destinazione. Scegli un'altra data.", "Bu gün bu varış noktasına uygun bir otobüs bağlantısı yok. Başka bir tarih seç.", "Este día no hay una conexión de autobús adecuada a este destino. Elige otra fecha."], "Voor deze route is geen busverbinding gevonden.": ["Für diese Strecke wurde keine Busverbindung gefunden.", "No bus connection was found for this route.", "Non è stato trovato alcun collegamento in autobus per questo percorso.", "Bu güzergâh için otobüs bağlantısı bulunamadı.", "No se encontró ninguna conexión de autobús para esta ruta."], "De Citybus Kardamena rijdt heen en terug. De tijden zijn geschat.": ["Der Citybus Kardamena fährt hin und her. Die Zeiten sind geschätzt.", "The Kardamena Citybus runs back and forth. Times are estimates.", "Il Citybus Kardamena fa la spola. Gli orari sono indicativi.", "Kardamena şehir içi otobüsü gidip gelir. Saatler tahminidir.", "El autobús urbano de Kardamena va y viene. Los horarios son estimados."], "Minder lopen met Citybus Kardamena": ["Weniger zu Fuß mit dem Citybus Kardamena", "Walk less with the Kardamena Citybus", "Cammina meno con il Citybus Kardamena", "Kardamena şehir içi otobüsüyle daha az yürü", "Camina menos con el autobús urbano de Kardamena"], "Op dit tijdstip of traject rijdt er geen directe bus dichtbij — een taxi is dan vaak sneller en makkelijker.": ["Zu dieser Zeit oder auf dieser Strecke fährt in der Nähe kein direkter Bus – ein Taxi ist dann oft schneller und einfacher.", "There's no direct bus nearby at this time or for this journey — a taxi is often quicker and easier.", "A quest'ora o su questo percorso non c'è un autobus diretto nelle vicinanze: un taxi è spesso più veloce e comodo.", "Bu saatte veya bu güzergâhta yakında doğrudan otobüs yok — taksi genellikle daha hızlı ve kolaydır.", "A esta hora o en este trayecto no hay un autobús directo cerca: un taxi suele ser más rápido y cómodo."], "Bekijk taxi-informatie": ["Taxi-Informationen ansehen", "View taxi information", "Vedi informazioni sui taxi", "Taksi bilgilerini gör", "Ver información sobre taxis"], "Je busreis": ["Deine Busfahrt", "Your bus journey", "Il tuo viaggio in autobus", "Otobüs yolculuğun", "Tu viaje en autobús"], "Eerstvolgende beschikbare bus": ["Nächster verfügbarer Bus", "Next available bus", "Prossimo autobus disponibile", "Bir sonraki uygun otobüs", "Próximo autobús disponible"], "Gekozen bus": ["Ausgewählter Bus", "Selected bus", "Autobus scelto", "Seçilen otobüs", "Autobús seleccionado"], "Rechtstreeks": ["Direkt", "Direct", "Diretto", "Direkt", "Directo"], "Prijs:": ["Preis:", "Price:", "Prezzo:", "Fiyat:", "Precio:"], "Op deze dag is er geen busverbinding op deze route.": ["An diesem Tag gibt es auf dieser Strecke keine Busverbindung.", "There is no bus connection on this route on this day.", "In questo giorno non c'è alcun collegamento in autobus su questo percorso.", "Bu gün bu güzergâhta otobüs bağlantısı yok.", "Este día no hay conexión de autobús en esta ruta."], "Geen aansluiting naar je bestemming": ["Kein Anschluss zu deinem Ziel", "No connection to your destination", "Nessuna coincidenza per la tua destinazione", "Varış noktana bağlantı yok", "Sin conexión a tu destino"], "Doorgestreepte tijden: met deze bus is er die dag geen aansluiting naar je bestemming.": ["Durchgestrichene Zeiten: Mit diesem Bus gibt es an diesem Tag keinen Anschluss zu deinem Ziel.", "Crossed-out times: this bus has no connection to your destination on that day.", "Orari barrati: con questo autobus, in quel giorno, non c'è coincidenza per la tua destinazione.", "Üstü çizili saatler: bu otobüsle o gün varış noktana bağlantı yok.", "Horarios tachados: con este autobús no hay conexión a tu destino ese día."], "Met latere bussen is er die dag geen aansluiting meer naar je bestemming.": ["Mit späteren Bussen gibt es an diesem Tag keinen Anschluss mehr zu deinem Ziel.", "Later buses have no further connection to your destination on that day.", "Con gli autobus successivi non ci sono più coincidenze per la tua destinazione in quel giorno.", "Daha sonraki otobüslerle o gün varış noktana bağlantı kalmıyor.", "Con los autobuses posteriores ya no hay conexión a tu destino ese día."], "Je bestemming ligt bij de bushalte": ["Dein Ziel liegt an der Bushaltestelle", "Your destination is by the bus stop", "La tua destinazione si trova presso la fermata", "Varış noktan otobüs durağının yanında", "Tu destino está junto a la parada"], "Wacht op een veilige plek en zwaai naar de bus.": ["Warte an einer sicheren Stelle und winke dem Bus.", "Wait in a safe place and wave to the bus.", "Aspetta in un luogo sicuro e fai segno all'autobus.", "Güvenli bir yerde bekle ve otobüse el salla.", "Espera en un lugar seguro y haz señas al autobús."], "Vraag de chauffeur of je hier veilig kunt uitstappen.": ["Frag den Fahrer, ob du hier sicher aussteigen kannst.", "Ask the driver whether you can get off safely here.", "Chiedi all'autista se puoi scendere qui in sicurezza.", "Burada güvenli bir şekilde inip inemeyeceğini şoföre sor.", "Pregunta al conductor si puedes bajar aquí con seguridad."], "Halte": ["Haltestelle", "Stop", "Fermata", "Durak", "Parada"], "Lopen": ["Zu Fuß", "Walk", "A piedi", "Yürü", "A pie"], "Wachten": ["Warten", "Wait", "Attesa", "Bekleme", "Esperar"], "Overstap": ["Umstieg", "Change", "Cambio", "Aktarma", "Transbordo"], "Overstappen": ["Umsteigen", "Change", "Cambio", "Aktarma", "Transbordo"], "Locatie": ["Standort", "Location", "Posizione", "Konum", "Ubicación"], "Locatie wordt bepaald…": ["Standort wird ermittelt…", "Finding your location…", "Rilevamento della posizione…", "Konum belirleniyor…", "Obteniendo tu ubicación…"], "Locatie kon niet worden bepaald.": ["Standort konnte nicht ermittelt werden.", "Couldn't find your location.", "Impossibile rilevare la posizione.", "Konum belirlenemedi.", "No se pudo obtener tu ubicación."], "Locatie is niet beschikbaar op dit toestel.": ["Standort ist auf diesem Gerät nicht verfügbar.", "Location is not available on this device.", "La posizione non è disponibile su questo dispositivo.", "Bu cihazda konum kullanılamıyor.", "La ubicación no está disponible en este dispositivo."], "Je locatie ligt niet in de buurt van een bekende bushalte.": ["Dein Standort liegt nicht in der Nähe einer bekannten Bushaltestelle.", "Your location isn't near a known bus stop.", "La tua posizione non è vicina a una fermata conosciuta.", "Konumun bilinen bir otobüs durağına yakın değil.", "Tu ubicación no está cerca de ninguna parada conocida."]}, "places": {"Vliegveld": ["Flughafen", "Airport", "Aeroporto", "Havalimanı", "Aeropuerto"], "Luchthaven Kos": ["Flughafen Kos", "Kos Airport", "Aeroporto di Kos", "İstanköy Havalimanı", "Aeropuerto de Kos"], "Luchthaven": ["Flughafen", "Airport", "Aeroporto", "Havalimanı", "Aeropuerto"], "de luchthaven": ["Flughafen", "the airport", "l'aeroporto", "havalimanı", "el aeropuerto"], "Kos-stad": ["Kos-Stadt", "Kos Town", "Città di Kos", "Kos Şehri", "Ciudad de Kos"], "Kos-Stad": ["Kos-Stadt", "Kos Town", "Città di Kos", "Kos Şehri", "Ciudad de Kos"], "de KTEL-bus": ["den KTEL-Bus", "the KTEL bus", "l'autobus KTEL", "KTEL otobüsü", "el autobús KTEL"], "de volgende bus": ["den nächsten Bus", "the next bus", "il prossimo autobus", "bir sonraki otobüs", "el próximo autobús"], "je vertrekpunt": ["deinem Startpunkt", "your starting point", "il tuo punto di partenza", "başlangıç noktan", "tu punto de partida"], "je bestemming": ["deinem Ziel", "your destination", "la tua destinazione", "varış noktan", "tu destino"], "de bushalte": ["der Bushaltestelle", "the bus stop", "la fermata", "otobüs durağı", "la parada"], "de volgende halte": ["der nächsten Haltestelle", "the next stop", "la prossima fermata", "bir sonraki durak", "la próxima parada"], "de opstaphalte": ["der Einstiegshaltestelle", "the boarding stop", "la fermata di salita", "biniş durağı", "la parada de subida"], "de uitstaphalte": ["der Ausstiegshaltestelle", "the exit stop", "la fermata di discesa", "iniş durağı", "la parada de bajada"], "de aankomsthalte": ["der Ankunftshaltestelle", "the arrival stop", "la fermata di arrivo", "varış durağı", "la parada de llegada"], "de volgende opstaphalte": ["der nächsten Einstiegshaltestelle", "the next boarding stop", "la prossima fermata di salita", "bir sonraki biniş durağı", "la próxima parada de subida"], "Stranden van Mastichari": ["Strände von Mastichari", "Beaches of Mastichari", "Spiagge di Mastichari", "Mastichari plajları", "Playas de Mastichari"], "Stranden van Tigaki": ["Strände von Tigaki", "Beaches of Tigaki", "Spiagge di Tigaki", "Tigaki plajları", "Playas de Tigaki"], "Stranden van Marmari": ["Strände von Marmari", "Beaches of Marmari", "Spiagge di Marmari", "Marmari plajları", "Playas de Marmari"], "Naaktstrand Tigaki": ["FKK-Strand Tigaki", "Tigaki nudist beach", "Spiaggia nudista di Tigaki", "Tigaki çıplaklar plajı", "Playa nudista de Tigaki"], "Naaktstrand Kardamena": ["FKK-Strand Kardamena", "Kardamena nudist beach", "Spiaggia nudista di Kardamena", "Kardamena çıplaklar plajı", "Playa nudista de Kardamena"], "Agios Stefanos en Kastri": ["Agios Stefanos und Kastri", "Agios Stefanos and Kastri", "Agios Stefanos e Kastri", "Agios Stefanos ve Kastri", "Agios Stefanos y Kastri"], "Kasteel van Antimachia": ["Burg von Antimachia", "Castle of Antimachia", "Castello di Antimachia", "Antimachia Kalesi", "Castillo de Antimachia"], "De zoutmeren (Alykes, Tigaki)": ["Die Salzseen (Alykes, Tigaki)", "The salt lakes (Alykes, Tigaki)", "I laghi salati (Alykes, Tigaki)", "Tuz gölleri (Alykes, Tigaki)", "Los lagos salados (Alykes, Tigaki)"], "Boom van Hippocrates": ["Baum des Hippokrates", "Tree of Hippocrates", "Albero di Ippocrate", "Hipokrat Ağacı", "Árbol de Hipócrates"], "Kasteel Neratzia": ["Burg Neratzia", "Neratzia Castle", "Castello di Neratzia", "Neratzia Kalesi", "Castillo de Neratzia"], "Agora, oude markt": ["Agora, alter Markt", "Agora, ancient market", "Agorà, antico mercato", "Agora, antik pazar", "Ágora, mercado antiguo"], "Archeologisch museum (Kos-stad)": ["Archäologisches Museum (Kos-Stadt)", "Archaeological Museum (Kos Town)", "Museo archeologico (Città di Kos)", "Arkeoloji Müzesi (Kos Şehri)", "Museo arqueológico (Ciudad de Kos)"], "Oude stad (Kos-stad)": ["Altstadt (Kos-Stadt)", "Old town (Kos Town)", "Città vecchia (Città di Kos)", "Eski şehir (Kos Şehri)", "Casco antiguo (Ciudad de Kos)"], "Altaar van Dionysos": ["Altar des Dionysos", "Altar of Dionysus", "Altare di Dioniso", "Dionysos Sunağı", "Altar de Dioniso"], "Katholieke kerk (Kos-stad)": ["Katholische Kirche (Kos-Stadt)", "Catholic Church (Kos Town)", "Chiesa cattolica (Città di Kos)", "Katolik Kilisesi (Kos Şehri)", "Iglesia católica (Ciudad de Kos)"], "Hijsen van de vlag": ["Flaggenhissung", "Flag raising", "Alzabandiera", "Bayrak töreni", "Izado de la bandera"], "Palio Pyli, spookdorp": ["Palio Pyli, Geisterdorf", "Palio Pyli, ghost village", "Palio Pyli, villaggio fantasma", "Palio Pyli, hayalet köy", "Palio Pyli, pueblo fantasma"], "Kasteel Palio Pyli": ["Burg Palio Pyli", "Palio Pyli Castle", "Castello di Palio Pyli", "Palio Pyli Kalesi", "Castillo de Palio Pyli"], "Tuin van Hippocrates": ["Garten des Hippokrates", "Garden of Hippocrates", "Giardino di Ippocrate", "Hipokrat Bahçesi", "Jardín de Hipócrates"], "Molen Antimachia": ["Windmühle Antimachia", "Antimachia windmill", "Mulino a vento di Antimachia", "Antimachia yel değirmeni", "Molino de Antimachia"], "Rivier bij Agios Nektarios": ["Fluss bei Agios Nektarios", "River near Agios Nektarios", "Fiume presso Agios Nektarios", "Agios Nektarios yakınındaki nehir", "Río junto a Agios Nektarios"], "Kerk Agios Nektarios": ["Kirche Agios Nektarios", "Church of Agios Nektarios", "Chiesa di Agios Nektarios", "Agios Nektarios Kilisesi", "Iglesia de Agios Nektarios"], "Oude zuivelfabriek (Marmaroto)": ["Alte Molkerei (Marmaroto)", "Old dairy (Marmaroto)", "Vecchio caseificio (Marmaroto)", "Eski süt fabrikası (Marmaroto)", "Antigua lechería (Marmaroto)"], "Tigaki kustweg (tussen Victoria en Zorbas Beach)": ["Küstenstraße Tigaki (zwischen Victoria und Zorbas Beach)", "Tigaki coastal road (between Victoria and Zorbas Beach)", "Strada costiera di Tigaki (tra Victoria e Zorbas Beach)", "Tigaki sahil yolu (Victoria ile Zorbas Beach arası)", "Carretera costera de Tigaki (entre Victoria y Zorbas Beach)"], "KTEL-bushalte in het centrum": ["KTEL-Haltestelle im Zentrum", "KTEL bus stop in the centre", "fermata KTEL in centro", "merkezdeki KTEL durağı", "parada KTEL del centro"], "KTEL-bushalte bij de molen": ["KTEL-Haltestelle bei der Windmühle", "KTEL bus stop by the windmill", "fermata KTEL presso il mulino", "yel değirmeni yanındaki KTEL durağı", "parada KTEL junto al molino"], "KTEL-busstation": ["KTEL-Busbahnhof", "KTEL bus station", "autostazione KTEL", "KTEL otobüs terminali", "estación de autobuses KTEL"], "KTEL-eindhalte": ["KTEL-Endhaltestelle", "KTEL terminus", "capolinea KTEL", "KTEL son durağı", "final de línea KTEL"], "KTEL-bushalte": ["KTEL-Haltestelle", "KTEL bus stop", "fermata KTEL", "KTEL durağı", "parada KTEL"], "Citybus-halte centrum": ["Citybus-Haltestelle Zentrum", "Citybus stop in the centre", "fermata Citybus in centro", "merkez şehir içi otobüs durağı", "parada del autobús urbano en el centro"], "stadsbushalte": ["Stadtbushaltestelle", "city bus stop", "fermata urbana", "şehir içi otobüs durağı", "parada de autobús urbano"], "onofficiële halte": ["inoffizielle Haltestelle", "unofficial stop", "fermata non ufficiale", "resmî olmayan durak", "parada no oficial"], "pauwenbos": ["Pfauenwald", "peacock forest", "foresta dei pavoni", "tavus kuşu ormanı", "bosque de los pavos reales"], "Langs de busroute": ["Entlang der Busroute", "Along the bus route", "Lungo il percorso dell'autobus", "Otobüs güzergâhı boyunca", "A lo largo de la ruta del autobús"], "OpenStreetMap-bijdragers": ["OpenStreetMap-Mitwirkende", "OpenStreetMap contributors", "collaboratori di OpenStreetMap", "OpenStreetMap katkıda bulunanları", "colaboradores de OpenStreetMap"], "Kos-stad centrum": ["Zentrum von Kos-Stadt", "Kos Town centre", "Centro di Kos", "İstanköy şehir merkezi", "Centro de Kos"], "Kos-Stad centrum": ["Zentrum von Kos-Stadt", "Kos Town centre", "Centro di Kos", "İstanköy şehir merkezi", "Centro de Kos"], "Hoofdweg Kos–dorpen": ["Hauptstraße Kos–Dörfer", "main road Kos–villages", "strada principale Kos–villaggi", "Kos–köyler ana yolu", "carretera principal Kos–pueblos"], "Hoofdweg": ["Hauptstraße", "main road", "strada principale", "ana yol", "carretera principal"], "Rotonde Kos": ["Kreisverkehr Kos", "Kos roundabout", "Rotonda di Kos", "İstanköy döner kavşağı", "Rotonda de Kos"], "supermarkt": ["Supermarkt", "supermarket", "supermercato", "süpermarket", "supermercado"], "Witte trappen": ["Weiße Treppen", "White Steps", "Scalinate bianche", "Beyaz Basamaklar", "Escaleras blancas"], "Palmenlaan": ["Palmenallee", "Palm Avenue", "Viale delle Palme", "Palmiyeli Cadde", "Avenida de las Palmeras"], "Pauwenbos Plaka": ["Pfauenwald Plaka", "Plaka Peacock Forest", "Bosco dei pavoni di Plaka", "Plaka Tavus Kuşu Ormanı", "Bosque de los pavos reales de Plaka"], "Turks badhuis": ["Türkisches Bad", "Turkish baths", "Bagni turchi", "Türk hamamı", "Baños turcos"], "Gazi Hasan-moskee": ["Gazi-Hasan-Moschee", "Gazi Hasan Mosque", "Moschea di Gazi Hasan", "Gazi Hasan Camii", "Mezquita de Gazi Hasan"], "Defterdar-moskee": ["Defterdar-Moschee", "Defterdar Mosque", "Moschea di Defterdar", "Defterdar Camii", "Mezquita de Defterdar"], "Morouk-moskee": ["Morouk-Moschee", "Morouk Mosque", "Moschea di Morouk", "Morouk Camii", "Mezquita de Morouk"], "Moskee Platani": ["Moschee Platani", "Platani Mosque", "Moschea di Platani", "Platani Camii", "Mezquita de Platani"], "Kathedraal": ["Kathedrale", "Cathedral", "Cattedrale", "Katedral", "Catedral"], "Markthal": ["Markthalle", "Market Hall", "Mercato coperto", "Kapalı Pazar", "Mercado cubierto"], "Westelijke opgraving": ["Westliche Ausgrabungen", "Western Excavations", "Scavi occidentali", "Batı kazıları", "Excavaciones occidentales"], "Traditioneel huis": ["Traditionelles Haus", "Traditional House", "Casa tradizionale", "Geleneksel Ev", "Casa tradicional"], "Apotheek Kapioka": ["Apotheke Kapioka", "Kapioka Pharmacy", "Farmacia Kapioka", "Kapioka Eczanesi", "Farmacia Kapioka"], "Tankstation": ["Tankstelle", "Petrol station", "Stazione di servizio", "Benzin istasyonu", "Gasolinera"], "afslag Pyli": ["Abzweigung Pyli", "turn-off to Pyli", "deviazione per Pyli", "Pyli sapması", "desvío a Pyli"], "Eiland Kastri": ["Insel Kastri", "Kastri Island", "Isola di Kastri", "Kastri Adası", "Isla de Kastri"], "Groentemarkt": ["Gemüsemarkt", "Vegetable market", "Mercato ortofrutticolo", "Sebze pazarı", "Mercado de verduras"], "Tigaki kustweg": ["Küstenstraße Tigaki", "Tigaki coastal road", "Strada costiera di Tigaki", "Tigaki sahil yolu", "Carretera costera de Tigaki"], "Net voorbij uitgang 2 Kos": ["Kurz nach Ausfahrt 2 Kos", "Just past Kos exit 2", "Appena dopo l'uscita 2 di Kos", "İstanköy 2. çıkışın hemen ilerisi", "Justo después de la salida 2 de Kos"], "Bushokje": ["Bushäuschen", "Bus shelter", "Pensilina", "Otobüs durağı", "Marquesina"], "bushokje": ["Bushäuschen", "bus shelter", "pensilina", "otobüs durağı", "marquesina"], "Slotenmaker": ["Schlüsseldienst", "Locksmith", "Fabbro", "Çilingir", "Cerrajero"], "kartbaan": ["Kartbahn", "go-kart track", "pista di kart", "karting pisti", "pista de karts"], "Gemeentehuis": ["Rathaus", "Town Hall", "Municipio", "Belediye", "Ayuntamiento"], "Scheepswerf": ["Werft", "Shipyard", "Cantiere navale", "Tersane", "Astillero"], "Manege": ["Reiterhof", "Riding stables", "Maneggio", "Binicilik kulübü", "Escuela de equitación"], "Joodse begraafplaats": ["Jüdischer Friedhof", "Jewish Cemetery", "Cimitero ebraico", "Yahudi Mezarlığı", "Cementerio judío"], "Begraafplaats": ["Friedhof", "Cemetery", "Cimitero", "Mezarlık", "Cementerio"], "Bejaardentehuis": ["Seniorenheim", "Retirement home", "Casa di riposo", "Huzurevi", "Residencia de mayores"], "1e basisschool": ["1. Grundschule", "1st Primary School", "1ª scuola primaria", "1. İlkokul", "1.ª escuela primaria"], "2e basisschool": ["2. Grundschule", "2nd Primary School", "2ª scuola primaria", "2. İlkokul", "2.ª escuela primaria"], "5e basisschool": ["5. Grundschule", "5th Primary School", "5ª scuola primaria", "5. İlkokul", "5.ª escuela primaria"], "1e middelbare school": ["1. weiterführende Schule", "1st Secondary School", "1ª scuola secondaria", "1. Ortaokul", "1.ª escuela secundaria"], "Gevangenis": ["Gefängnis", "Prison", "Prigione", "Cezaevi", "Prisión"], "Sporthal": ["Sporthalle", "Sports hall", "Palazzetto dello sport", "Spor salonu", "Polideportivo"], "Nisyros Vulkaan": ["Vulkan Nisyros", "Nisyros Volcano", "Vulcano di Nisyros", "Nisyros Yanardağı", "Volcán de Nisyros"], "Aquaduct Linopotas": ["Aquädukt Linopotas", "Linopotas Aqueduct", "Acquedotto di Linopotas", "Linopotas Su Kemeri", "Acueducto de Linopotas"], "Waterval Platani": ["Wasserfall Platani", "Platani Waterfall", "Cascata di Platani", "Platani Şelalesi", "Cascada de Platani"], "Belastingpoort": ["Steuertor", "Tax Gate", "Porta delle tasse", "Vergi Kapısı", "Puerta de los impuestos"]}, "patterns": [{"re": "^Typ\\ een\\ naam\\ om\\ te\\ zoeken\\ uit\\ alle\\ (.+?)\\ hotels,\\ stranden,\\ supermarkten\\ en\\ andere\\ plekken\\ op\\ Kos$", "v": ["Gib einen Namen ein, um unter allen {0} Hotels, Stränden, Supermärkten und anderen Orten auf Kos zu suchen", "Type a name to search all {0} hotels, beaches, supermarkets and other places on Kos", "Scrivi un nome per cercare tra tutti i {0} hotel, spiagge, supermercati e altri luoghi di Kos", "İstanköy'deki {0} otel, plaj, market ve diğer yerler arasında aramak için bir ad yazın", "Escribe un nombre para buscar entre los {0} hoteles, playas, supermercados y otros lugares de Kos"]}, {"re": "^Zoekresultaten\\ \\((.+?)\\)$", "v": ["Suchergebnisse ({0})", "Search results ({0})", "Risultati di ricerca ({0})", "Arama sonuçları ({0})", "Resultados de búsqueda ({0})"]}, {"re": "^Wisselen\\ naar\\ (.+?)$", "v": ["Wechseln zu: {0}", "Switch to {0}", "Passa a: {0}", "Şuna geç: {0}", "Cambiar a: {0}"]}, {"re": "^(24u|AM/PM)\\. Wisselen naar (.+)$", "v": "@@switch@@"}, {"re": "^(.+?) · Aankomst uiterlijk (.+)$", "v": ["{t0} · {t1}", "{t0} · {t1}", "{t0} · {t1}", "{t0} · {t1}", "{t0} · {t1}"]}, {"re": "^Aankomst\\ uiterlijk\\ (.+?)$", "v": ["Ankunft spätestens {0}", "Arrive by {0}", "Arrivo entro le {0}", "En geç varış {0}", "Llegada antes de las {0}"]}, {"re": "^Aankomst\\ uiterlijk\\ (.+?),\\ inclusief\\ lopen\\.$", "v": ["Ankunft spätestens {0}, einschließlich Fußweg.", "Arrive by {0}, including walking.", "Arrivo entro le {0}, compreso il tragitto a piedi.", "En geç varış {0}, yürüme dahil.", "Llegada antes de las {0}, incluido el trayecto a pie."]}, {"re": "^Met\\ de\\ bus\\ ben\\ je\\ helaas\\ niet\\ uiterlijk\\ om\\ (.+?)\\ op\\ je\\ eindbestemming\\.\\ De\\ eerstvolgende\\ beschikbare\\ bus\\ vertrekt\\ om\\ (.+?)\\ en\\ je\\ komt\\ daarmee\\ om\\ (.+?)\\ aan\\.$", "v": ["Mit dem Bus erreichst du dein Ziel leider nicht bis {0}. Der nächste verfügbare Bus fährt um {1} ab und kommt um {2} an.", "Unfortunately, you can't reach your destination by bus by {0}. The next available bus leaves at {1} and arrives at {2}.", "Purtroppo non puoi raggiungere la destinazione in autobus entro le {0}. Il prossimo autobus disponibile parte alle {1} e arriva alle {2}.", "Maalesef otobüsle en geç {0} saatinde varış noktana ulaşamazsın. Bir sonraki uygun otobüs {1} saatinde kalkar ve {2} saatinde varır.", "Lamentablemente, no puedes llegar a tu destino en autobús antes de las {0}. El próximo autobús disponible sale a las {1} y llega a las {2}."]}, {"re": "^Bekijk\\ bus\\ van\\ (.+?)$", "v": ["Bus um {0} ansehen", "View bus at {0}", "Vedi autobus delle {0}", "{0} otobüsünü gör", "Ver autobús de las {0}"]}, {"re": "^Na\\ (.+?)\\ rijdt\\ er\\ die\\ dag\\ geen\\ bus\\ meer\\ op\\ deze\\ route\\.\\ De\\ laatste\\ bus\\ vertrekt\\ om\\ (.+?)\\.$", "v": ["Nach {0} fährt an diesem Tag kein Bus mehr auf dieser Strecke. Der letzte Bus fährt um {1} ab.", "After {0}, there are no more buses on this route that day. The last bus leaves at {1}.", "Dopo le {0} quel giorno non ci sono più autobus su questo percorso. L'ultimo autobus parte alle {1}.", "O gün {0} saatinden sonra bu güzergâhta otobüs yok. Son otobüs {1} saatinde kalkar.", "Después de las {0} ya no hay autobuses en esta ruta ese día. El último autobús sale a las {1}."]}, {"re": "^Vanaf\\ (.+?)\\ is\\ er\\ die\\ dag\\ geen\\ haalbare\\ busverbinding\\ meer\\ op\\ deze\\ route\\.\\ De\\ laatste\\ bus\\ vertrekt\\ om\\ (.+?)\\.$", "v": ["Ab {0} gibt es an diesem Tag keine nutzbare Busverbindung mehr auf dieser Strecke. Der letzte Bus fährt um {1} ab.", "From {0}, there is no longer a feasible bus connection on this route that day. The last bus leaves at {1}.", "Dalle {0} quel giorno non ci sono più collegamenti in autobus utilizzabili su questo percorso. L'ultimo autobus parte alle {1}.", "O gün {0} saatinden itibaren bu güzergâhta uygun otobüs bağlantısı yok. Son otobüs {1} saatinde kalkar.", "Desde las {0} ya no hay una conexión de autobús viable en esta ruta ese día. El último autobús sale a las {1}."]}, {"re": "^Vanaf\\ (.+?)\\ is\\ er\\ die\\ dag\\ geen\\ bus\\ meer\\ waarmee\\ je\\ je\\ bestemming\\ bereikt\\.\\ De\\ laatste\\ aansluitende\\ bus\\ vertrekt\\ om\\ (.+?)\\.$", "v": ["Ab {0} gibt es an diesem Tag keinen Bus mehr, mit dem du dein Ziel erreichst. Der letzte Anschlussbus fährt um {1} ab.", "From {0}, there are no more buses that day that will get you to your destination. The last connecting bus leaves at {1}.", "Dalle {0} quel giorno non ci sono più autobus per raggiungere la tua destinazione. L'ultimo autobus in coincidenza parte alle {1}.", "O gün {0} saatinden itibaren varış noktana giden başka otobüs yok. Son bağlantılı otobüs {1} saatinde kalkar.", "Desde las {0} ya no hay autobuses ese día para llegar a tu destino. El último autobús con conexión sale a las {1}."]}, {"re": "^Alle\\ vertrektijden\\ \\((.+?)\\)$", "v": ["Alle Abfahrtszeiten ({0})", "All departure times ({0})", "Tutti gli orari di partenza ({0})", "Tüm kalkış saatleri ({0})", "Todas las horas de salida ({0})"]}, {"re": "^Er\\ komt\\ geen\\ bus\\ uiterlijk\\ om\\ (.+?)\\ aan\\.\\ De\\ eerstvolgende\\ beschikbare\\ bus\\ vertrekt\\ om\\ (.+?);\\ je\\ komt\\ daarmee\\ om\\ (.+?)\\ aan\\.$", "v": ["Kein Bus kommt bis {0} an. Der nächste verfügbare Bus fährt um {1} ab und kommt um {2} an.", "No bus arrives by {0}. The next available bus leaves at {1} and arrives at {2}.", "Nessun autobus arriva entro le {0}. Il prossimo autobus disponibile parte alle {1} e arriva alle {2}.", "En geç {0} saatinde varan otobüs yok. Bir sonraki uygun otobüs {1} saatinde kalkar ve {2} saatinde varır.", "Ningún autobús llega antes de las {0}. El próximo autobús disponible sale a las {1} y llega a las {2}."]}, {"re": "^(.+?):\\ geen\\ aansluiting\\ naar\\ je\\ bestemming$", "v": ["{0}: kein Anschluss zu deinem Ziel", "{0}: no connection to your destination", "{0}: nessuna coincidenza per la tua destinazione", "{0}: varış noktana bağlantı yok", "{0}: sin conexión a tu destino"]}, {"re": "^Eerste\\ (.+?)\\ ·\\ Laatste\\ (.+?)$", "v": ["Erster {0} · Letzter {1}", "First {0} · Last {1}", "Primo {0} · Ultimo {1}", "İlk {0} · Son {1}", "Primero {0} · Último {1}"]}, {"re": "^(± )?(\\d+ uur(?: \\d+ min)?|\\d+ min) · (Rechtstreeks|\\d+× overstappen)$", "v": "@@meta@@"}, {"re": "^(\\d+ uur(?: \\d+ min)?|\\d+ min) lopen$", "v": ["{d0} zu Fuß", "{d0} walk", "{d0} a piedi", "{d0} yürüme", "{d0} a pie"]}, {"re": "^(\\d+)× overstappen$", "v": ["{0}× umsteigen", "{0} transfer", "{0} cambio", "{0} aktarma", "{0} transbordo"]}, {"re": "^(ca\\. |circa )?(€ ?[\\d.,]+(?: ?[–-] ?€? ?[\\d.,]+)?) p\\.p\\.$", "v": "@@fare@@"}, {"re": "^ca\\. (€ ?.+)$", "v": ["ca. {0}", "approx. {0}", "circa {0}", "yaklaşık {0}", "aprox. {0}"]}, {"re": "^(\\d+ uur(?: \\d+ min)?|\\d+ min) wachten op (.+)$", "v": ["{d0} warten auf {b1}", "Wait {d0} for {b1}", "Attendi {d0} per {b1}", "{b1} için {d0} bekle", "Esperar {d0} para {b1}"]}, {"re": "^(\\d+ uur(?: \\d+ min)?|\\d+ min) overstappen op (.+)$", "v": ["{d0} Umsteigezeit auf {b1}", "{d0} to change to {b1}", "{d0} per il cambio su {b1}", "{b1} aktarması için {d0}", "{d0} para transbordar a {b1}"]}, {"re": "^(Vanaf|Van) (.+) naar (.+)$", "v": ["Von {p1} nach {p2}", "From {p1} to {p2}", "Da {p1} a {p2}", "{p1} → {p2}", "Desde {p1} hasta {p2}"]}, {"re": "^(Instappen|Uitstappen): (.+)$", "v": "@@stop@@"}, {"re": "^Bestemming:\\ (.+?)$", "v": ["Ziel: {p0}", "Destination: {p0}", "Destinazione: {p0}", "Varış noktası: {p0}", "Destino: {p0}"]}, {"re": "^(.+) richting (.+)$", "v": ["{p0} Richtung {p1}", "{p0} towards {p1}", "{p0} direzione {p1}", "{p0} → {p1} yönü", "{p0} dirección {p1}"]}, {"re": "^Stap\\ uit\\ bij\\ (.+?)$", "v": ["Steig aus bei {p0}", "Get off at {p0}", "Scendi a {p0}", "{p0} noktasında in", "Baja en {p0}"]}, {"re": "^Stap\\ in\\ bij\\ (.+?)$", "v": ["Steig ein bei {p0}", "Get on at {p0}", "Sali a {p0}", "{p0} noktasında bin", "Sube en {p0}"]}, {"re": "^Locatie\\ van\\ halte\\ (.+?)\\ openen\\ in\\ (.+?)$", "v": ["Standort der Haltestelle {p0} in {m1} öffnen", "Open location of stop {p0} in {m1}", "Apri la posizione della fermata {p0} in {m1}", "{p0} durağının konumunu {m1} uygulamasında aç", "Abrir ubicación de la parada {p0} en {m1}"]}, {"re": "^Locatie\\ van\\ (.+?)\\ openen\\ in\\ (.+?)$", "v": ["Standort von {p0} in {m1} öffnen", "Open location of {p0} in {m1}", "Apri la posizione di {p0} in {m1}", "{p0} konumunu {m1} uygulamasında aç", "Abrir ubicación de {p0} en {m1}"]}, {"re": "^Looproute\\ voor\\ de\\ overstap\\ van\\ (.+?)\\ naar\\ (.+?)\\ openen\\ in\\ (.+?)$", "v": ["Fußweg zum Umsteigen von {p0} nach {p1} in {m2} öffnen", "Open walking route for the transfer from {p0} to {p1} in {m2}", "Apri in {m2} il percorso a piedi per il cambio da {p0} a {p1}", "{p0} noktasından {p1} noktasına aktarma yürüyüş yolunu {m2} uygulamasında aç", "Abrir en {m2} la ruta a pie del transbordo de {p0} a {p1}"]}, {"re": "^Looproute\\ naar\\ (.+?)\\ openen\\ in\\ (.+?)$", "v": ["Fußweg nach {p0} in {m1} öffnen", "Open walking route to {p0} in {m1}", "Apri il percorso a piedi verso {p0} in {m1}", "{p0} noktasına yürüyüş yolunu {m1} uygulamasında aç", "Abrir ruta a pie hasta {p0} en {m1}"]}, {"re": "^Busroute\\ van\\ (.+?)\\ naar\\ (.+?)\\ openen\\ in\\ (.+?)$", "v": ["Busroute von {p0} nach {p1} in {m2} öffnen", "Open bus route from {p0} to {p1} in {m2}", "Apri il percorso in autobus da {p0} a {p1} in {m2}", "{p0} noktasından {p1} noktasına otobüs yolunu {m2} uygulamasında aç", "Abrir ruta de autobús de {p0} a {p1} en {m2}"]}, {"re": "^Naar\\ (.+?)$", "v": ["Nach {p0}", "To {p0}", "Verso {p0}", "{p0} yönüne", "Hasta {p0}"]}, {"re": "^(Vandaag|Morgen|(?:ma|di|wo|do|vr|za|zo)\\.?,? \\d{1,2} [a-z]+\\.?)( · .+)?$", "v": "@@date@@"}, {"re": "^(Vertrek|Aankomst), uur, (.+) tot (.+)$", "v": "@@hour@@"}]};
  var MAP = new Map(Object.entries(DATA.exact));
  var PLACES = Object.entries(DATA.places).sort(function(a,b){return b[0].length-a[0].length;});
  var PATTERNS = DATA.patterns.map(function(p){return {re:new RegExp(p.re),v:p.v};});
  function lang() {
    var l="nl";
    try {l=localStorage.getItem("hk-lang")||"nl";}catch(e){}
    return LANGS.indexOf(l)>=0?l:"nl";
  }
  function pick(values){return values[LANGS.indexOf(lang())-1];}
  function duration(s) {
    var l=lang();
    if(l==="nl")return s;
    var m=/^(?:(\d+) uur)?(?: ?(\d+) min)?$/.exec(s);
    if(!m)return s;
    var h=m[1],n=m[2];
    var out=[];
    if(h!=null){
      out.push(h+({de:" Std.",en:"h",it:" h",tr:" sa.",es:" h"}[l]));
    }
    if(n!=null){
      out.push(n+({de:" Min.",en:h!=null?"m":" min",it:h!=null?" min":" min",tr:" dk.",es:" min"}[l]));
    }
    return out.join(" ");
  }
  function escapeRe(s){return Array.from(s,function(c){return "^$\\.*+?()[]{}|/".indexOf(c)>=0?"\\"+c:c;}).join("");}
  var placeCache=new Map();
  var placeRules=PLACES.map(function(e){return {re:new RegExp("(^|[^\\p{L}\\p{N}])"+escapeRe(e[0])+"(?=$|[^\\p{L}\\p{N}])","gu"),v:e[1]};});
  function place(s) {
    if(!s||lang()==="nl")return s;
    var ck=lang()+"|"+s;
    if(placeCache.has(ck))return placeCache.get(ck);
    var value=placeUncached(s);
    placeCache.set(ck,value);
    return value;
  }
  function placeUncached(s) {
    if(!s||lang()==="nl")return s;
    if(MAP.has(s)&&["Vliegveld","Mijn locatie","Bushalte","Strand","Hotel"].indexOf(s)>=0)return pick(MAP.get(s));
    var exact=PLACES.find(function(e){return e[0]===s;});
    if(exact)return pick(exact[1]);
    var l=lang(),m;
    if((m=/^([Bb])ushalte (.+)$/.exec(s))&&!/^\d/.test(m[2])){
      var n=place(m[2]);
      if(n.indexOf(",")>=0){
        var grouped={de:"Haltestelle "+n,en:"Bus stop: "+n,it:"fermata ("+n+")",tr:"Durak ("+n+")",es:"parada ("+n+")"}[l];
        return m[1]==="B"?grouped.charAt(0).toUpperCase()+grouped.slice(1):grouped;
      }
      var out={de:"Haltestelle "+n,en:n+" bus stop",it:"fermata "+n,tr:n+" durağı",es:"parada de "+n}[l];
      return m[1]==="B"?out.charAt(0).toUpperCase()+out.slice(1):out;
    }
    var r=s,saved=[];
    function keep(v){saved.push(v);return "\u0001"+(saved.length-1)+"\u0002";}
    placeRules.forEach(function(rule){r=r.replace(rule.re,function(_,a){return a+keep(pick(rule.v));});});
    var terms=[
      [/\b[Bb]ushalte (?=\d)/g,{de:"Haltestelle ",en:"Bus stop ",it:"Fermata ",tr:"Durak ",es:"Parada "}],
      [/[Bb]ushalte/g,{de:"Bushaltestelle",en:"bus stop",it:"fermata",tr:"otobüs durağı",es:"parada de autobús"}],
      [/eindpunt|eindhalte/g,{de:"Endhaltestelle",en:"terminus",it:"capolinea",tr:"son durak",es:"final de línea"}],
      [/\brichting\b/g,{de:"Richtung",en:"towards",it:"direzione",tr:"yön",es:"dirección"}],
      [/\bnaast\b/g,{de:"neben",en:"next to",it:"accanto a",tr:"yanındaki",es:"junto a"}],
      [/\bcentrum\b/g,{de:"Zentrum",en:"centre",it:"centro",tr:"merkez",es:"centro"}],
      [/\bhaven\b/g,{de:"Hafen",en:"harbour",it:"porto",tr:"liman",es:"puerto"}],
      [/\bstrand\b/g,{de:"Strand",en:"beach",it:"spiaggia",tr:"plajı",es:"playa"}],
      [/\bKruising\b/g,{de:"Kreuzung",en:"Junction",it:"Incrocio",tr:"Kavşak",es:"Cruce"}],
      [/\bbij Rotonde Kos\b/g,{de:"am Kreisverkehr Kos",en:"near Kos roundabout",it:"presso la rotonda di Kos",tr:"İstanköy döner kavşağı yanı",es:"junto a la rotonda de Kos"}]
    ];
    terms.forEach(function(t){r=r.replace(t[0],function(){return keep(t[1][l]);});});
    return r.replace(/\u0001(\d+)\u0002/g,function(_,i){return saved[Number(i)];});
  }
  function bus(s) {
    s=String(s).trim();
    if(lang()==="nl")return s;
    if(MAP.has(s))return pick(MAP.get(s));
    if(s==="Citybus Kardamena")return pick(["Citybus Kardamena","Kardamena Citybus","Citybus Kardamena","Kardamena şehir içi otobüsü","autobús urbano de Kardamena"]);
    return s;
  }
  function mapName(s){return s==="Apple Kaarten"?pick(["Apple Karten","Apple Maps","Mappe di Apple","Apple Haritalar","Mapas de Apple"]):s;}
  var NL_MONTHS=["jan","feb","mrt","apr","mei","jun","jul","aug","sep","okt","nov","dec"];
  function date(s) {
    if(MAP.has(s))return pick(MAP.get(s));
    var m=/^(?:ma|di|wo|do|vr|za|zo)\.?,? (\d{1,2}) ([a-z]+)\.?$/i.exec(s);
    if(!m)return s;
    var name=m[2].toLowerCase();
    var month=NL_MONTHS.findIndex(function(x){return name.indexOf(x)===0;});
    if(month<0&&name.indexOf("mar")===0)month=2;
    if(month<0)return s;
    var select=document.getElementById("dateSel");
    var candidates=select?Array.prototype.map.call(select.options,function(o){return o.value;}):[];
    for(var i=0;i<candidates.length;i++){
      var v=candidates[i];
      if(/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number(v.slice(5,7))===month+1&&Number(v.slice(8,10))===Number(m[1])){
        return new Intl.DateTimeFormat(LOC[lang()],{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(v+"T12:00:00Z"));
      }
    }
    return new Intl.DateTimeFormat(LOC[lang()],{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(new Date().getFullYear(),month,Number(m[1]))));
  }
  function transfer(s){
    var m=/^(\d+)× overstappen$/.exec(s);
    if(!m)return translate(s);
    var n=Number(m[1]),l=lang();
    if(l==="de")return n+"× umsteigen";
    if(l==="en")return n+(n===1?" transfer":" transfers");
    if(l==="it")return n+(n===1?" cambio":" cambi");
    if(l==="tr")return n+" aktarma";
    return n+(n===1?" transbordo":" transbordos");
  }

  function localCity(s) {
    var m=/^(Rijd eerst met de Citybus Kardamena|Ga verder met de Citybus Kardamena|Neem de Citybus Kardamena) van (.+?) naar (.+?)\. (.+) De Citybus rijdt steeds heen en terug\.$/.exec(s);
    if(!m)return null;
    var a=place(m[2]),b=place(m[3]),rest=m[4],l=lang();
    var type=m[1].indexOf("Rijd")===0?0:m[1].indexOf("Ga")===0?1:2;
    var intros={
      de:["Fahre zuerst mit dem Citybus Kardamena von ","Fahre weiter mit dem Citybus Kardamena von ","Nimm den Citybus Kardamena von "],
      en:["First take the Kardamena Citybus from ","Continue on the Kardamena Citybus from ","Take the Kardamena Citybus from "],
      it:["Prendi prima il Citybus Kardamena da ","Prosegui con il Citybus Kardamena da ","Prendi il Citybus Kardamena da "],
      tr:["Önce Kardamena şehir içi otobüsüne bin: ","Kardamena şehir içi otobüsüyle devam et: ","Kardamena şehir içi otobüsüne bin: "],
      es:["Toma primero el autobús urbano de Kardamena desde ","Continúa en el autobús urbano de Kardamena desde ","Toma el autobús urbano de Kardamena desde "]
    };
    var out=intros[l][type]+a+({de:" nach ",en:" to ",it:" a ",tr:" → ",es:" hasta "}[l])+b+". ";
    var f=/Het is (.+?) lopen naar de opstaphalte\./.exec(rest);
    if(f){
      var d=duration(f[1]);
      out+=pick(["Der Fußweg zur Einstiegshaltestelle dauert "+d+".","It's a "+d+" walk to the boarding stop.","La fermata di salita dista "+d+" a piedi.","Biniş durağına yürüyüş süresi "+d+".","La parada de subida está a "+d+" a pie."])+" ";
    }
    var e=/Vanaf de uitstaphalte is het nog (.+?) lopen naar je (volgende bushalte|bestemming)\./.exec(rest);
    if(e){
      var next=e[2]==="volgende bushalte",d2=duration(e[1]);
      out+=pick([
        "Von der Ausstiegshaltestelle sind es noch "+d2+" zu Fuß bis "+(next?"zur nächsten Bushaltestelle.":"zum Ziel."),
        "From the exit stop, it's another "+d2+" walk to your "+(next?"next bus stop.":"destination."),
        "Dalla fermata di discesa restano "+d2+" a piedi fino "+(next?"alla prossima fermata.":"alla destinazione."),
        "İniş durağından "+(next?"bir sonraki otobüs durağına ":"varış noktana ")+d2+" yürüyeceksin.",
        "Desde la parada de bajada quedan "+d2+" a pie hasta "+(next?"tu próxima parada.":"tu destino.")
      ]);
    }else if(rest.indexOf("Je zit dan bij je volgende bushalte.")>=0){
      out+=pick(["Dort bist du an deiner nächsten Bushaltestelle.","You'll then be at your next bus stop.","Sarai quindi alla tua prossima fermata.","Böylece bir sonraki otobüs durağında olacaksın.","Así estarás en tu próxima parada."]);
    }else if(rest.indexOf("Je stapt uit bij je bestemming.")>=0){
      out+=pick(["Du steigst an deinem Ziel aus.","You'll get off at your destination.","Scenderai a destinazione.","Varış noktasında ineceksin.","Bajarás en tu destino."]);
    }else return null;
    return out+" "+pick(["Der Citybus fährt ständig hin und her.","The Citybus runs back and forth continuously.","Il Citybus fa continuamente la spola.","Şehir içi otobüs sürekli gidip gelir.","El autobús urbano va y viene continuamente."]);
  }

  var depth=0;
  function translate(input) {
    if(input==null)return input;
    var raw=String(input);
    if(lang()==="nl")return raw;
    var s=raw.trim();
    if(!s)return raw;
    var result=lookup(s);
    if(result==null)return raw;
    var start=raw.length-raw.trimStart().length;
    return raw.slice(0,start)+result+raw.slice(start+s.length);
  }
  function lookup(s) {
    if(MAP.has(s))return pick(MAP.get(s));
    if(depth>8)return null;
    depth++;
    try {
      if(/^(Rijd eerst|Ga verder|Neem de) .*Citybus/.test(s)){
        var c=localCity(s);if(c)return c;
      }
      if(/^(\d+ uur(?: \d+ min)?|\d+ min)$/.test(s))return duration(s);
      if(/^\d+× overstappen$/.test(s))return transfer(s);
      for(var i=0;i<PATTERNS.length;i++){
        var p=PATTERNS[i],m=p.re.exec(s);
        if(!m)continue;
        var a=m.slice(1),v=p.v;
        if(v==="@@date@@"){
          var d=date(a[0]);
          if(!a[1])return d;
          var tail=a[1].slice(3),tt=lookup(tail);
          return d+" · "+(tt==null?tail:tt);
        }
        if(v==="@@meta@@")return (a[0]||"")+duration(a[1])+" · "+transfer(a[2]);
        if(v==="@@fare@@"){
          var amt=a[1];
          if(lang()==="en"||lang()==="tr")amt=amt.replace(/,/g,".");
          return (a[0]?pick(["ca. ","approx. ","circa ","yakl. ","aprox. "]):"")+amt+" "+pick(["p. P.","per person","a persona","/ kişi","por persona"]);
        }
        if(v==="@@stop@@"){
          var labels=a[0]==="Instappen"?["Einstieg","Board","Salita","Biniş","Subida"]:["Ausstieg","Get off","Discesa","İniş","Bajada"];
          return pick(labels)+": "+place(a[1]);
        }
        if(v==="@@switch@@")return (a[0]==="24u"?pick(MAP.get("24u")):a[0])+". "+translate("Wisselen naar "+a[1]);
        if(v==="@@hour@@")return translate(a[0])+", "+pick(["Stunde, ","hour, ","ora, ","saat, ","hora, "])+a[1]+pick([" bis "," to ","–","–"," a "])+a[2];
        var tpl=pick(v);
        return tpl.replace(/\{([bdpmt]?)(\d)\}/g,function(_,type,n){
          var x=a[Number(n)]||"";
          if(type==="d")return duration(x);
          if(type==="p")return place(x);
          if(type==="b")return bus(x);
          if(type==="m")return mapName(x);
          if(type==="t")return translate(x);
          if(x==="24-uurs tijdweergave"||x==="AM/PM-tijdweergave")return translate(x);
          return x;
        });
      }
      var p1=place(s);
      return p1!==s?p1:null;
    }finally{depth--;}
  }

  var textState=new WeakMap(),attrState=new WeakMap(),groupState=new WeakMap();
  var observer=null;
  function skip(el) {
    return !el||!!el.closest("script,style,svg,.lang-menu,#langBtn,.leaflet-control-zoom");
  }
  function composite(el) {
    return el.matches(".tl-stop-name,.tl-sub")&&el.childNodes.length>1&&
      Array.prototype.every.call(el.childNodes,function(n){return n.nodeType===3||(n.nodeType===1&&n.matches(".tl-nowrap"));});
  }
  function group(el) {
    var st=groupState.get(el);
    if(st&&el.textContent!==st.current)st=null;
    if(!st){
      st={original:Array.prototype.map.call(el.childNodes,function(n){return n.cloneNode(true);}),source:el.textContent,current:el.textContent};
      groupState.set(el,st);
    }
    var out=translate(st.source);
    if(out===st.current)return;
    el.textContent="";
    if(lang()==="nl"){
      st.original.forEach(function(n){el.appendChild(n.cloneNode(true));});
    }else{
      out.split(" ").forEach(function(part,i){
        if(i)el.appendChild(document.createTextNode(" "));
        if(part.indexOf("-")>0&&part.length<=19){
          var b=document.createElement("b");b.className="tl-nowrap";b.textContent=part;el.appendChild(b);
        }else el.appendChild(document.createTextNode(part));
      });
    }
    st.current=el.textContent;
  }
  function text(n) {
    var st=textState.get(n),cur=n.nodeValue;
    if(!st||cur!==st.current){st={source:cur,current:cur};textState.set(n,st);}
    var out=translate(st.source);
    if(n.parentElement&&n.parentElement.matches(".tl-step > .pill")){
      var short={de:{"Halte":"Haltestelle","Lopen":"Zu Fuß","Wachten":"Warten","Overstap":"Umstieg","Locatie":"Standort"},
        en:{"Halte":"Stop"},it:{"Wachten":"Attesa"},tr:{"Lopen":"Yürüme"},es:{}};
      var l=lang();
      if(short[l]&&short[l][st.source.trim()])out=short[l][st.source.trim()];
    }
    if(cur!==out)n.nodeValue=out;
    st.current=out;
  }
  function attrs(el) {
    var states=attrState.get(el);
    if(!states){states={};attrState.set(el,states);}
    ["placeholder","aria-label","title","alt"].forEach(function(k){
      if(!el.hasAttribute(k))return;
      var cur=el.getAttribute(k),st=states[k];
      if(!st||cur!==st.current){st={source:cur,current:cur};states[k]=st;}
      var out=translate(st.source);
      if(cur!==out)el.setAttribute(k,out);
      st.current=out;
    });
    if(el.matches("#fromInput,#toInput")){
      var cur=el.value,st=states.value;
      if(!st||cur!==st.current){st={source:cur,current:cur};states.value=st;}
      var out=st.source==="Mijn locatie"?translate(st.source):place(st.source);
      if(cur!==out)el.value=out;
      st.current=out;
    }
  }
  function walk(n) {
    if(n.nodeType===3){if(!skip(n.parentElement))text(n);return;}
    if(n.nodeType!==1||skip(n))return;
    attrs(n);
    var st=groupState.get(n);
    if((st&&n.textContent===st.current)||composite(n)){group(n);return;}
    if(st)groupState.delete(n);
    Array.prototype.forEach.call(n.childNodes,walk);
  }
  var TITLES={
    nl:"Businformatie Kos – busplanner en vertrektijden – Hello Kos",
    de:"Businformationen Kos – Busplaner und Abfahrtszeiten – Hello Kos",
    en:"Kos bus information – bus planner and departure times – Hello Kos",
    it:"Autobus a Kos – pianifica il viaggio e orari – Hello Kos",
    tr:"İstanköy otobüs bilgileri – planlayıcı ve kalkış saatleri – Hello Kos",
    es:"Autobuses en Kos – planificador y horarios de salida – Hello Kos"
  };
  var DESC={
    nl:"Plan je busreis op Kos met Hello Kos. Bekijk vertrektijden, overstappen, looptijden en prijzen en vind de bushaltes op de kaart.",
    de:"Plane deine Busfahrt auf Kos mit Hello Kos. Sieh dir Abfahrtszeiten, Umstiege, Fußwege und Preise an und finde die Bushaltestellen auf der Karte.",
    en:"Plan your bus journey on Kos with Hello Kos. Check departure times, transfers, walking times and fares, and find bus stops on the map.",
    it:"Pianifica il tuo viaggio in autobus a Kos con Hello Kos. Consulta orari, cambi, tempi a piedi e tariffe e trova le fermate sulla mappa.",
    tr:"Hello Kos ile İstanköy'deki otobüs yolculuğunu planla. Kalkış saatlerini, aktarmaları, yürüme sürelerini ve ücretleri gör, otobüs duraklarını haritada bul.",
    es:"Planifica tu viaje en autobús por Kos con Hello Kos. Consulta horarios, transbordos, tiempos a pie y tarifas, y encuentra las paradas en el mapa."
  };
  function run() {
    if(!document.body)return;
    if(observer)observer.disconnect();
    try{
      walk(document.body);
      var l=lang();
      if(document.title!==TITLES[l])document.title=TITLES[l];
      [["meta[name=description]",DESC[l]],['meta[property="og:title"]',TITLES[l]],['meta[property="og:description"]',DESC[l]],['meta[name="twitter:title"]',TITLES[l]],['meta[name="twitter:description"]',DESC[l]]].forEach(function(x){
        var el=document.querySelector(x[0]);
        if(el&&el.getAttribute("content")!==x[1])el.setAttribute("content",x[1]);
      });
    }finally{observe();}
  }
  var queued=false;
  function schedule(){
    if(queued)return;
    queued=true;
    Promise.resolve().then(function(){queued=false;run();});
  }
  function observe(){
    if(!document.body)return;
    if(!observer)observer=new MutationObserver(schedule);
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["placeholder","aria-label","title","alt"]});
  }
  window.HKBusTranslate={translate:translate,run:run,lang:lang,locale:function(){return LOC[lang()];}};
  document.addEventListener("hk-lang",function(){
    if(window.speechSynthesis)window.speechSynthesis.cancel();
    run();
  });
  window.addEventListener("storage",function(e){
    if(e.key==="hk-lang"&&window.HK_I18N)window.HK_I18N.apply(lang());
    run();
  });
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);
  else run();
})();
