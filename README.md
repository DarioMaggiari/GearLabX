# GearLab X — sito statico

Aprire `index.html` per l'anteprima locale: usa la lingua del browser se italiana,
altrimenti apre `en.html` in inglese. Il selettore IT/EN rispetta la scelta esplicita
e riporta all'inizio della pagina. Il sito usa soltanto HTML, CSS,
JavaScript e file locali: non richiede build, dipendenze o servizi esterni.
Il carosello iniziale segue Gears, Beys, Decks, Events, META, Tuning, Live Launch
e Analytics. Ogni schermata resta visibile per 5 secondi; le due card descrittive
seguono la schermata corrente. Si controlla con frecce, indicatori, pausa o swipe;
con il movimento ridotto l'avanzamento automatico è disattivato.
Le card della sezione Funzioni mostrano tre o quattro schermate ciascuna. Aprendo
un'anteprima, frecce, tasti sinistra/destra e swipe scorrono solo le schermate
della card selezionata.
La sezione Percorso è nascosta; le sezioni visibili sono Funzioni, Guida rapida,
Video e Download, numerate da 01 a 04.

I testi riflettono `config/config-app.properties` e
`config/media-source.properties` al 17 dicembre 2026. Sono incluse le funzioni
attive: Gears e Compare, Beys, Decks, Events e grafico dei risultati, META
aggregato e aggiornabile, Tuning, Launch Lab, BP Cover ZIP e backup. Non sono
presentate le funzioni disabilitate (Training, Mini Games, Bey/Deck Map, filtro
Blade e lettura vocale degli RPM) né quelle interne per gli sviluppatori.
Quando i flag cambiano, verificare i testi prima di pubblicare il sito.

La configurazione del sito è in `site-config.js`, caricato prima di `app.js` da
entrambe le pagine e utilizzabile anche senza server. La sezione Download legge
`playStoreUrl`, `playStoreQrImage` e `appPrice` da quel file. `appPrice` è il
testo mostrato nel bollino prezzo in entrambe le lingue (per esempio `€ 2,99`);
se è vuoto compare un segnaposto localizzato. Quando la scheda Play è
disponibile, inserire l'URL esatto e aggiungere in `assets/` un'immagine QR che
codifichi lo stesso URL, poi impostarne il percorso in `site-config.js`.
Finché i valori sono vuoti, badge e QR restano segnaposto non cliccabili.
La sezione Video legge `youtubeChannelUrl` per il link al canale,
`youtubeLandscapeUrl` per il video promo e, per il tutorial, usa
`youtubeTutorialIT` nella pagina italiana e `youtubeTutorialEN` in quella
inglese. Accetta link HTTPS YouTube `watch`, `shorts`, `live`, `embed` e
`youtu.be`; se un link manca o non è valido, resta visibile il segnaposto.
Gli iframe vengono caricati solo quando i link sono configurati.
YouTube richiede un `Referer` per gli iframe: se il sito è aperto con `file://`,
le card mostrano un link diretto al video. Per verificare gli embed, aprire il
sito tramite un server HTTP locale o dopo la pubblicazione su HTTPS. I video
devono consentire l'incorporamento e non essere privati.
I badge localizzati provengono da `play.google.com/intl/en_us/badges/` e non
vanno alterati.

Le altre immagini in `assets/` provengono dall'icona e dalle schermate già raccolte
per la scheda Store in `doc/publishing_pstore/distribute/`. `privacy.html` è una
copia di `doc/publishing_pstore/index.html`: mantenerla sincronizzata quando
cambia la Privacy Policy. Se il sito sostituisce l'attuale pagina pubblica
della Privacy Policy, aggiornare in Play Console l'URL della policy affinché
punti a `privacy.html`.
