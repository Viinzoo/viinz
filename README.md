# Viinz Website (lokal)

Ordner: C:\projekt\viinz
- `index.html` = Hauptseite im Twizzy-Style (Blackletter-Chrom, Neon-Blau 0000ff). Im Browser per Doppelklick öffnen.
- `classic.html` = frühere Horror-Version (rot), falls du sie zurück willst.
- `yeat.html` = identisch mit index.html.
Die mp3 liegt im selben Ordner und läuft nach dem Klick auf "Betreten".
Schriften (Google Fonts) brauchen Internet.

Dateien: style.css (Basis), yeat.css (Twizzy-Look), script.js (Augen, Blut, Titel-Animation, Socials-Augen, Musik).


## Neu
- features.js: Boot-Intro, Maus-Cursor mit Spur, Augen-Pupillen, Beat-Puls
- beat-data.js: vorab berechnete Musikanalyse der mp3 (funktioniert auch per Doppelklick)
- lean.js: Becher und Lean-Fluss beim Scrollen
- favicon.svg: Logo
- bgfx.js: Hintergrund-Regen (Chrome-Hearts-Kreuze, Pillen, Zeichen), Cracks auf den Beat, Scroll-Dunkelheit
- extras.js: Uhr + Besuchszähler, Geheimnis (Kreuz unten links oder Konami-Code) mit Riesenauge; verewigte Nickname-Augen (localStorage) erscheinen auf der Hauptseite
- config.js: Adresse des gemeinsamen Augen-Speichers (Cloudflare Worker, Code in worker/worker.js)
