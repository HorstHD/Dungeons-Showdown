# Grafik-Brief für „Showdown Verlies“

Das Spiel ist ein Top-down-Dungeon-Crawler (Roguelite) mit den Helden aus Cards Showdown. Alle Bilder sind optional: Fehlt eine Datei, zeichnet das Spiel die Figur selbst. Es reicht also, in Etappen zu liefern.

## So arbeitest du (für die Bild-KI)

1. Lege zuerst den Stil fest. Erzeuge Varo (heroes/Varo) so lange, bis er passt, und nimm dieses Bild danach als Stilreferenz für alle weiteren Bilder.
2. Pro Bild genau eine Datei mit dem unten genannten Namen. Wenn dir nur ein Format zur Verfügung steht: PNG ist in Ordnung, WebP ist besser (kleiner).
3. Ein Prompt besteht aus: STIL-BLOCK + Regel der Kategorie + Motiv-Zeile der Tabelle.
4. Der Hintergrund bei Figuren ist ein einziges flaches Pink (#FF00FF). Keine Verläufe, keine Schatten, kein Boden, keine Glanzlichter im Pink. Das Spiel schneidet das Pink beim Laden aus. Transparente PNG/WebP sind genauso gut.
5. Figuren schauen nach rechts. Das Spiel spiegelt sie selbst, wenn die Figur nach links läuft.
6. Bildgröße quadratisch wie angegeben (größer ist erlaubt, wird aber nur verkleinert gezeichnet). Keine Schrift im Bild, ausgenommen die Namensschilder der Portraits.
7. Mehrere Figuren auf einem Bogen sind erlaubt (gleicher einfarbiger Hintergrund oder transparent, viel Abstand dazwischen, Reihenfolge wie in der Tabelle, Zeile für Zeile). Der Bogen wird mit tools/slice_sheet.py in Einzelbilder zerlegt.
8. Schon vorhanden und nicht neu zu erzeugen: tiles/* (Bodenkacheln) und deko/* (Bäume, Säulen, Mauern, Felsen). Alle Zeilen mit dem Vermerk optional dürfen entfallen.

## STIL-BLOCK

Stil: farbenfroher Comic-Chibi-Look für ein Fantasy-Spiel, kompakte Figuren mit großem Kopf, dicke saubere dunkle Outline, weiche Cel-Shading-Schatten, kräftige gesättigte Farben, Lichtquelle oben links, leichte Draufsicht (3/4-Ansicht von schräg oben), Figur schaut nach RECHTS. Alle Bilder müssen im selben Stil aussehen.

## Die Dateien

Ordner: `assets/` neben der `index.html`. Beispiel: `assets/heroes/Varo.webp`.

### Helden (16)

**Regel:** Ganzkörper, mittig, Füße bei ca. 88 % der Bildhöhe, ringsum mindestens 6 % Rand, KEINE Waffe und nichts in den Händen (die Waffe kommt als eigenes Bild), kein Boden und kein Schatten. Hintergrund: einfarbig pink #FF00FF ohne Verlauf (oder transparent). Kein Pink an der Figur.

| Datei | Größe | Motiv |
|---|---|---|
| `heroes/Sylra.webp` | 512×512 | Sylra: Fernkämpferin, Element Luft, normale Chibi-Statur. Sehr helle Haut, Kleidung grün (#4fae8a), Akzente weiß (#eafff5), Haare hellgrün (#bff5e0), Kopfpartie: sehr lange glatte Haare bis zur Hüfte. Persönlichkeit: Windläuferin der Grotte. Rollt, zielt, trifft. |
| `heroes/Kael.webp` | 512×512 | Kael: Krieger, Element Feuer, normale Chibi-Statur. Helle Haut, Kleidung rot (#c0392b), Akzente orange (#ffb347), Haare orange (#ff7a33), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Glühender Klingenträger. Je schlimmer es steht, desto härter schlägt er zu. |
| `heroes/Brom.webp` | 512×512 | Brom: Tank, Element Erde, kräftig und breit gebaut. Helle Haut, Kleidung braun (#7a3b22), Akzente orange (#ff9a4a), Haare orange (#c96a2a), Kopfpartie: zwei helle Hörner am Kopf. Persönlichkeit: Schmiedezwerg mit schwerem Hammer. Langsam, aber unaufhaltsam. |
| `heroes/Nyx.webp` | 512×512 | Nyx: Assassine, Element Blitz, schlank und wendig. Helle Haut, Kleidung dunkelviolett (#3a2a5e), Akzente gelb (#ffdf3d), Haare dunkelviolett (#1c1330), Kopfpartie: Kapuze. Persönlichkeit: Schattenläuferin. Zerbrechlich, aber tödlich schnell. |
| `heroes/Nova.webp` | 512×512 | Nova: Frostmagierin, Element Eis, normale Chibi-Statur. Sehr helle Haut, Kleidung blau (#5aa7c8), Akzente weiß (#eafaff), Haare hellblau (#bfeaff), Kopfpartie: spitzer Zaubererhut mit breiter Krempe. Persönlichkeit: Hüterin der Frostkluft. Friert den Raum ein, bevor er sich bewegt. |
| `heroes/Root.webp` | 512×512 | Root: Druide, Element Erde, normale Chibi-Statur. Braune Haut, Kleidung dunkelgelbgrün (#4d6b2a), Akzente gelbgrün (#a8d65a), Haare gelbgrün (#6b8a3a), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Uralter Waldgeist. Lässt die Erde für sich kämpfen. |
| `heroes/Nero.webp` | 512×512 | Nero: Schattenmagier, Element Neutral, normale Chibi-Statur. Helle Haut, Kleidung dunkelviolett (#2a1f3f), Akzente violett (#a56bff), Haare schwarz (#150f22), Kopfpartie: Kapuze. Persönlichkeit: Sammelt Seelen. Gefallene Gegner und gefundene Karten nähren ihn. |
| `heroes/Jelly.webp` | 512×512 | Jelly: Gallertwesen, Element Neutral, normale Chibi-Statur. Helle Haut, Kleidung blau (#3da7d9), Akzente helltürkis (#d6f6ff), Haare blau (#5cc3e6), Kopfpartie: kurze Haare. Persönlichkeit: Formlos und neugierig. Wird, was es zuerst findet. |
| `heroes/Mael.webp` | 512×512 | Mael: Berserker, Element Feuer, kräftig und breit gebaut. Warme mittlere Haut, Kleidung rot (#9a3b1e), Akzente orange (#ffb347), Haare braun (#3a1f12), Kopfpartie: zwei helle Hörner am Kopf. Persönlichkeit: Axtschwinger mit kurzer Zündschnur. |
| `heroes/Merana.webp` | 512×512 | Merana: Gezeitenmagierin, Element Wasser, normale Chibi-Statur. Sehr helle Haut, Kleidung blau (#2b6fc8), Akzente hellblau (#9fd0ff), Haare blau (#3d9bff), Kopfpartie: Kapuze. Persönlichkeit: Gezeitenjägerin. Ihre Quallen kämpfen an ihrer Seite. |
| `heroes/Varo.webp` | 512×512 | Varo: Lanzenkämpfer, Element Luft, normale Chibi-Statur. Helle Haut, Kleidung türkis (#2f9e8f), Akzente hellgrün (#c9f5e6), Haare weiß (#e8f4f0), Kopfpartie: Stirnreif mit zwei kleinen Flügeln an den Seiten. Persönlichkeit: Windgestählter Speerkämpfer. Schnell, direkt, gnadenlos. |
| `heroes/Hedi.webp` | 512×512 | Hedi: Schleicherin, Element Luft, schlank und wendig. Sehr helle Haut, Kleidung grün (#3f8f6a), Akzente hellgrün (#c9f5e6), Haare dunkelgrün (#27402f), Kopfpartie: weiße Kapitänsmütze. Persönlichkeit: Huscht wie ein Luftzug durch jeden Raum. |
| `heroes/Raika.webp` | 512×512 | Raika: Sturmklinge, Element Blitz, normale Chibi-Statur. Helle Haut, Kleidung gelb (#c8a415), Akzente hellgelb (#fff39a), Haare dunkelblau (#2a2a3a), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Kämpft, als wäre jeder Schlag ein Gewitter. |
| `heroes/Koro.webp` | 512×512 | Koro: Faustkämpfer, Element Erde, kräftig und breit gebaut. Warme mittlere Haut, Kleidung braun (#6b5a3a), Akzente gelbgrün (#9bbf5a), Haare braun (#4a3a24), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Steinfaust aus der Wurzelgrotte. Hat einen Golem namens Muddy. |
| `heroes/Dealer.webp` | 512×512 | Dealer: Glücksspieler, Element Neutral, normale Chibi-Statur. Helle Haut, Kleidung violett (#6b2fa0), Akzente gelb (#ffd24a), Haare dunkelviolett (#1c1330), Kopfpartie: hoher Zylinder mit Band. Persönlichkeit: Kartenhai. Spielt mit Wahrscheinlichkeiten. |
| `heroes/Kenta.webp` | 512×512 | Kenta: Seebär, Element Wasser, kräftig und breit gebaut. Helle Haut, Kleidung blau (#264a8c), Akzente weiß (#f2f2f2), Haare dunkelgrau (#2a2a2a), Kopfpartie: weiße Kapitänsmütze. Persönlichkeit: Hafenbrecher mit Anker an der Kette. |

### Gegner (25)

**Regel:** Ganzkörper, mittig, Füße bei ca. 88 % der Bildhöhe, ringsum mindestens 6 % Rand, kein Boden, kein Schatten. Hintergrund: einfarbig pink #FF00FF ohne Verlauf (oder transparent). Kein Pink an der Figur. Blick nach rechts.

| Datei | Größe | Motiv |
|---|---|---|
| `enemies/krabbler.webp` | 384×384 | Wurzelkrabbler (Erde): käferartiges Wesen aus verholzten Wurzeln, sechs dünne Beine, zwei helle Augen. Größe: klein. Element Erde. |
| `enemies/moos.webp` | 384×384 | Moosbrocken (Erde): klobiger Golem aus bemoosten Felsbrocken, kleine glühende Augen. Größe: groß. Element Erde. |
| `enemies/dorn.webp` | 384×384 | Dornenschütze (Erde): schmaler Waldschütze mit Dornenbogen und Rankenumhang. Größe: mittel. Element Erde. |
| `enemies/spore.webp` | 384×384 | Sporenträger (Erde): laufender Pilz mit prall gefülltem Sporenhut, wirkt wie eine wandelnde Bombe. Größe: mittel. Element Erde. |
| `enemies/ranke.webp` | 384×384 | Rankenmagierin (Erde): Magierin aus Ranken und Blättern mit Stab, an dessen Spitze eine Blüte sitzt. Größe: mittel. Element Erde. |
| `enemies/tropf.webp` | 384×384 | Tropfling (Wasser): blauer Wassertropfen-Schleim mit zwei großen Augen. Größe: mittel. Element Wasser. |
| `enemies/tropfklein.webp` | 384×384 | Tropfen (Wasser): winziger blauer Wassertropfen mit Augen (kleine Version des Tropflings). Größe: klein. Element Wasser. |
| `enemies/krabbe.webp` | 384×384 | Krabbenschläger (Wasser): kräftige Krabbe mit zwei großen Scheren, blauer Panzer. Größe: groß. Element Wasser. |
| `enemies/qualle.webp` | 384×384 | Quallenschütze (Wasser): schwebende Qualle mit leuchtenden Tentakeln. Größe: mittel. Element Wasser. |
| `enemies/strudel.webp` | 384×384 | Strudelgeist (Wasser): Geist aus wirbelndem Wasser mit hellem Gesicht. Größe: mittel. Element Wasser. |
| `enemies/muschel.webp` | 384×384 | Muschelwächter (Wasser): große Muschel mit Perle als Auge, steht fest am Boden. Größe: mittel. Element Wasser. |
| `enemies/funken.webp` | 384×384 | Funkenkäfer (Blitz): gelber Käfer mit knisternden Blitzen auf dem Rücken. Größe: klein. Element Blitz. |
| `enemies/wolf.webp` | 384×384 | Frostwolf (Eis): Eiswolf mit Raureif im Fell und blauen Augen, springt los. Größe: mittel. Element Eis. |
| `enemies/golem.webp` | 384×384 | Eisgolem (Eis): massiver Golem aus Eisblöcken, breite Schultern, hellblaue Augen. Größe: groß. Element Eis. |
| `enemies/hexe.webp` | 384×384 | Schneehexe (Eis): Hexe im Frostumhang mit Eiskristall-Stab. Größe: mittel. Element Eis. |
| `enemies/eisschuetze.webp` | 384×384 | Eispfeil-Schütze (Eis): vermummter Schütze mit Eisbogen und Eispfeilen. Größe: mittel. Element Eis. |
| `enemies/wichtel.webp` | 384×384 | Eiswichtel (Eis): kleiner flinker Eiswichtel mit Zipfelmütze und spitzen Ohren. Größe: klein. Element Eis. |
| `enemies/spiegel.webp` | 384×384 | Kristallspiegel (Eis): schwebender Spiegelkristall in einem Rahmen aus Eis, beschwört Wichtel. Größe: groß. Element Eis. |
| `enemies/windgeist.webp` | 384×384 | Windgeist (Luft): heller durchscheinender Luftgeist mit Wirbelschwanz. Größe: mittel. Element Luft. |
| `enemies/imp.webp` | 384×384 | Glutimp (Feuer): kleiner roter Feuerteufel mit Hörnern und Flammenschwanz. Größe: klein. Element Feuer. |
| `enemies/lavabrocken.webp` | 384×384 | Lavabrocken (Feuer): Golem aus erkalteter Lava mit glühenden orangen Rissen. Größe: groß. Element Feuer. |
| `enemies/aschemagier.webp` | 384×384 | Aschemagier (Feuer): Magier in verkohlter Robe, hält einen Feuerball in der Hand. Größe: mittel. Element Feuer. |
| `enemies/schattenklinge.webp` | 384×384 | Schattenklinge (Neutral): dunkler Geist mit zwei Klingenarmen und violetten Augen. Größe: mittel. Element Neutral. |
| `enemies/verfallsschuetze.webp` | 384×384 | Verfallsschütze (Neutral): verfallener Schütze mit Bogen, violett-schwarzer Fluch umgibt ihn. Größe: mittel. Element Neutral. |
| `enemies/nerosch.webp` | 384×384 | Nero-Schatten (Neutral): kleinerer dunkler Schatten, Diener des Schattenkönigs, violette Augen. Größe: mittel. Element Neutral. |

### Bosse (9)

**Regel:** Ganzkörper, mittig, füllt das Bild zu etwa 90 %, kein Boden, kein Schatten. Hintergrund: einfarbig pink #FF00FF ohne Verlauf (oder transparent). Kein Pink am Boss. Blick nach rechts oder frontal.

| Datei | Größe | Motiv |
|---|---|---|
| `bosses/urwurzel.webp` | 512×512 | Urwurzel, das Herz der Grotte: uralter wandelnder Baumstumpf-Riese mit dicken Wurzelarmen, Blätterkranz um die Schultern, glühende grüne Augen, Mund wie ein dunkler Spalt. Element Erde. Sehr groß, füllt das Bild fast ganz aus. |
| `bosses/gallertkoenig.webp` | 512×512 | Der Gallertkönig: riesige blaue Gallertqualle mit goldener Krone, weiche Tentakel unten, zwei große dunkelblaue Augen. Element Wasser. Sehr groß, füllt das Bild fast ganz aus. |
| `bosses/boreas.webp` | 512×512 | Boreas, der Froststurm: schwebender Eiswirbel aus kreisenden Eisklingen um einen hellen Kern mit einem Auge. Element Eis. Sehr groß, füllt das Bild fast ganz aus. |
| `bosses/umbra.webp` | 512×512 | Umbra, die Schattenkönigin: Schattenkönig in schwarzer zerfransender Robe, goldene Krone, violett leuchtende Augen, schwebende Schattenkugeln. Element Neutral. Sehr groß, füllt das Bild fast ganz aus. |
| `bosses/urwurzel_2.webp` (optional) | 512×512 | Urwurzel, das Herz der Grotte, Phase 2: Wie Phase 1, aber wütender: mehr Glühen, Risse oder Schäden, aggressiver Ausdruck. |
| `bosses/gallertkoenig_2.webp` (optional) | 512×512 | Der Gallertkönig, Phase 2: Wie Phase 1, aber wütender: mehr Glühen, Risse oder Schäden, aggressiver Ausdruck. |
| `bosses/boreas_2.webp` (optional) | 512×512 | Boreas, der Froststurm, Phase 2: Wie Phase 1, aber wütender: mehr Glühen, Risse oder Schäden, aggressiver Ausdruck. |
| `bosses/umbra_2.webp` (optional) | 512×512 | Umbra, die Schattenkönigin, Phase 2: Wie Phase 1, aber wütender: mehr Glühen, Risse oder Schäden, aggressiver Ausdruck. |
| `bosses/umbra_3.webp` (optional) | 512×512 | Umbra, die Schattenkönigin, Phase 3: Wie Phase 1, aber in letzter Raserei: Krone brennt violett, Robe zerfetzt, Augen gleißend. |

### Waffen (9)

**Regel:** Nur die Waffe, waagerecht, Spitze nach rechts, Griff links bei ca. 20 % Breite, vertikal mittig, keine Hand. Hintergrund pink #FF00FF (oder transparent).

| Datei | Größe | Motiv |
|---|---|---|
| `weapons/sword.webp` | 512×256 | Schwert: gerades Langschwert, silberne Klinge mit leuchtender Mittelrille, goldene Parierstange, braunes Heft. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/bow.webp` | 512×256 | Bogen: geschwungener Holzbogen mit heller Sehne. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/staff.webp` | 512×256 | Stab: Holzstab mit leuchtender Kugel an der Spitze (Feuer). Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/snow.webp` | 512×256 | Eisstab: Holzstab mit großem hellem Eiskristall an der Spitze. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/hammer.webp` | 512×256 | Hammer: schwerer Schmiedehammer, Eisenkopf mit farbigem Band, Holzstiel. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/dagger.webp` | 512×256 | Dolch: schmaler dunkler Dolch mit violettem Griffband. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/orb.webp` | 512×256 | Blitzkugel: schwebende gelbe Energiekugel mit Blitzzeichen, ohne Griff. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/cards.webp` | 512×256 | Karten: Fächer aus drei Spielkarten, Rückseite dunkelviolett mit goldenem Muster. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |
| `weapons/anchor.webp` | 512×256 | Anker: großer silberblauer Schiffsanker mit Kette am Ring. Waagerecht, Spitze zeigt nach RECHTS, Griff etwa bei 20 % von links, vertikal mittig. |

### Portraits (16)

**Regel:** Brustbild, dunkler Hintergrund mit Element-Leuchten, Namensschild unten. Format JPG oder WebP, quadratisch, kein Pink.

| Datei | Größe | Motiv |
|---|---|---|
| `sel/Sylra.jpg` | 512×512 | Sylra Portrait: Sylra: Fernkämpferin, Element Luft, normale Chibi-Statur. Sehr helle Haut, Kleidung grün (#4fae8a), Akzente weiß (#eafff5), Haare hellgrün (#bff5e0), Kopfpartie: sehr lange glatte Haare bis zur Hüfte. Persönlichkeit: Windläuferin der Grotte. Rollt, zielt, trifft. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #9ff0c8 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „SYLRA“. |
| `sel/Kael.jpg` | 512×512 | Kael Portrait: Kael: Krieger, Element Feuer, normale Chibi-Statur. Helle Haut, Kleidung rot (#c0392b), Akzente orange (#ffb347), Haare orange (#ff7a33), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Glühender Klingenträger. Je schlimmer es steht, desto härter schlägt er zu. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #ff7a33 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „KAEL“. |
| `sel/Brom.jpg` | 512×512 | Brom Portrait: Brom: Tank, Element Erde, kräftig und breit gebaut. Helle Haut, Kleidung braun (#7a3b22), Akzente orange (#ff9a4a), Haare orange (#c96a2a), Kopfpartie: zwei helle Hörner am Kopf. Persönlichkeit: Schmiedezwerg mit schwerem Hammer. Langsam, aber unaufhaltsam. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #b98f55 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „BROM“. |
| `sel/Nyx.jpg` | 512×512 | Nyx Portrait: Nyx: Assassine, Element Blitz, schlank und wendig. Helle Haut, Kleidung dunkelviolett (#3a2a5e), Akzente gelb (#ffdf3d), Haare dunkelviolett (#1c1330), Kopfpartie: Kapuze. Persönlichkeit: Schattenläuferin. Zerbrechlich, aber tödlich schnell. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #ffdf3d hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „NYX“. |
| `sel/Nova.jpg` | 512×512 | Nova Portrait: Nova: Frostmagierin, Element Eis, normale Chibi-Statur. Sehr helle Haut, Kleidung blau (#5aa7c8), Akzente weiß (#eafaff), Haare hellblau (#bfeaff), Kopfpartie: spitzer Zaubererhut mit breiter Krempe. Persönlichkeit: Hüterin der Frostkluft. Friert den Raum ein, bevor er sich bewegt. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #9fe6ff hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „NOVA“. |
| `sel/Root.jpg` | 512×512 | Root Portrait: Root: Druide, Element Erde, normale Chibi-Statur. Braune Haut, Kleidung dunkelgelbgrün (#4d6b2a), Akzente gelbgrün (#a8d65a), Haare gelbgrün (#6b8a3a), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Uralter Waldgeist. Lässt die Erde für sich kämpfen. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #b98f55 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „ROOT“. |
| `sel/Nero.jpg` | 512×512 | Nero Portrait: Nero: Schattenmagier, Element Neutral, normale Chibi-Statur. Helle Haut, Kleidung dunkelviolett (#2a1f3f), Akzente violett (#a56bff), Haare schwarz (#150f22), Kopfpartie: Kapuze. Persönlichkeit: Sammelt Seelen. Gefallene Gegner und gefundene Karten nähren ihn. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #c7cde0 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „NERO“. |
| `sel/Jelly.jpg` | 512×512 | Jelly Portrait: Jelly: Gallertwesen, Element Neutral, normale Chibi-Statur. Helle Haut, Kleidung blau (#3da7d9), Akzente helltürkis (#d6f6ff), Haare blau (#5cc3e6), Kopfpartie: kurze Haare. Persönlichkeit: Formlos und neugierig. Wird, was es zuerst findet. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #c7cde0 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „JELLY“. |
| `sel/Mael.jpg` | 512×512 | Mael Portrait: Mael: Berserker, Element Feuer, kräftig und breit gebaut. Warme mittlere Haut, Kleidung rot (#9a3b1e), Akzente orange (#ffb347), Haare braun (#3a1f12), Kopfpartie: zwei helle Hörner am Kopf. Persönlichkeit: Axtschwinger mit kurzer Zündschnur. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #ff7a33 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „MAEL“. |
| `sel/Merana.jpg` | 512×512 | Merana Portrait: Merana: Gezeitenmagierin, Element Wasser, normale Chibi-Statur. Sehr helle Haut, Kleidung blau (#2b6fc8), Akzente hellblau (#9fd0ff), Haare blau (#3d9bff), Kopfpartie: Kapuze. Persönlichkeit: Gezeitenjägerin. Ihre Quallen kämpfen an ihrer Seite. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #3d9bff hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „MERANA“. |
| `sel/Varo.jpg` | 512×512 | Varo Portrait: Varo: Lanzenkämpfer, Element Luft, normale Chibi-Statur. Helle Haut, Kleidung türkis (#2f9e8f), Akzente hellgrün (#c9f5e6), Haare weiß (#e8f4f0), Kopfpartie: Stirnreif mit zwei kleinen Flügeln an den Seiten. Persönlichkeit: Windgestählter Speerkämpfer. Schnell, direkt, gnadenlos. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #9ff0c8 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „VARO“. |
| `sel/Hedi.jpg` | 512×512 | Hedi Portrait: Hedi: Schleicherin, Element Luft, schlank und wendig. Sehr helle Haut, Kleidung grün (#3f8f6a), Akzente hellgrün (#c9f5e6), Haare dunkelgrün (#27402f), Kopfpartie: weiße Kapitänsmütze. Persönlichkeit: Huscht wie ein Luftzug durch jeden Raum. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #9ff0c8 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „HEDI“. |
| `sel/Raika.jpg` | 512×512 | Raika Portrait: Raika: Sturmklinge, Element Blitz, normale Chibi-Statur. Helle Haut, Kleidung gelb (#c8a415), Akzente hellgelb (#fff39a), Haare dunkelblau (#2a2a3a), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Kämpft, als wäre jeder Schlag ein Gewitter. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #ffdf3d hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „RAIKA“. |
| `sel/Koro.jpg` | 512×512 | Koro Portrait: Koro: Faustkämpfer, Element Erde, kräftig und breit gebaut. Warme mittlere Haut, Kleidung braun (#6b5a3a), Akzente gelbgrün (#9bbf5a), Haare braun (#4a3a24), Kopfpartie: wilde Stachelfrisur. Persönlichkeit: Steinfaust aus der Wurzelgrotte. Hat einen Golem namens Muddy. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #b98f55 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „KORO“. |
| `sel/Dealer.jpg` | 512×512 | Dealer Portrait: Dealer: Glücksspieler, Element Neutral, normale Chibi-Statur. Helle Haut, Kleidung violett (#6b2fa0), Akzente gelb (#ffd24a), Haare dunkelviolett (#1c1330), Kopfpartie: hoher Zylinder mit Band. Persönlichkeit: Kartenhai. Spielt mit Wahrscheinlichkeiten. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #c7cde0 hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „DEALER“. |
| `sel/Kenta.jpg` | 512×512 | Kenta Portrait: Kenta: Seebär, Element Wasser, kräftig und breit gebaut. Helle Haut, Kleidung blau (#264a8c), Akzente weiß (#f2f2f2), Haare dunkelgrau (#2a2a2a), Kopfpartie: weiße Kapitänsmütze. Persönlichkeit: Hafenbrecher mit Anker an der Kette. Brustbild bis Hüfte, Blick leicht zur Seite, Leuchten in #3d9bff hinter der Figur, dunkler Hintergrund, unten ein Namensschild mit dem Namen „KENTA“. |

### Böden (12)

**Regel:** Nahtlos kachelbar (rechter Rand passt zum linken, oberer zum unteren), reine Draufsicht, keine Figuren, keine harte Beleuchtung, keine Beschriftung. Kein Pink.

| Datei | Größe | Motiv |
|---|---|---|
| `floor/grotte.webp` | 512×512 | Wurzelgrotte Boden: dunkler Waldboden aus Erdplatten mit Moos und Wurzeln, grün-braun. Nahtlos kachelbar, Draufsicht, ohne Figuren, eher dunkel und ruhig. |
| `floor/flut.webp` | 512×512 | Flutkeller Boden: nasse blaue Steinplatten mit dünnen Wasserfilmen. Nahtlos kachelbar, Draufsicht, ohne Figuren, eher dunkel und ruhig. |
| `floor/frost.webp` | 512×512 | Frostkluft Boden: hellblaue Eisplatten mit feinen Rissen und Raureif. Nahtlos kachelbar, Draufsicht, ohne Figuren, eher dunkel und ruhig. |
| `floor/glut.webp` | 512×512 | Aschenthron Boden: schwarzer Basalt mit dünnen glühenden Lavarissen. Nahtlos kachelbar, Draufsicht, ohne Figuren, eher dunkel und ruhig. |
| `tiles/wald.webp` (optional) | 512×512 | Kachel Wald: Moosiger Waldboden mit Gras und Erdflecken. Quadratisch, Draufsicht, nahtlos kachelbar (eine Kachel deckt in Spiel 256 Pixel Welt ab). |
| `tiles/schlamm.webp` (optional) | 512×512 | Kachel Schlamm: Nasser brauner Schlamm mit Pfützen. Quadratisch, Draufsicht, nahtlos kachelbar (eine Kachel deckt in Spiel 256 Pixel Welt ab). |
| `tiles/lava.webp` (optional) | 512×512 | Kachel Lava: Dunkle Basaltplatten mit glühenden Lavarissen. Quadratisch, Draufsicht, nahtlos kachelbar (eine Kachel deckt in Spiel 256 Pixel Welt ab). |
| `tiles/stein.webp` (optional) | 512×512 | Kachel Arena-Stein: Graue Steinplatten mit Moos in den Fugen. Quadratisch, Draufsicht, nahtlos kachelbar (eine Kachel deckt in Spiel 256 Pixel Welt ab). |
| `wall/grotte.webp` | 512×512 | Wurzelgrotte Wand: dunkles Wurzelgeflecht und braune Holzbalken. Nahtlos kachelbar, Draufsicht oder frontal, ohne Figuren, dunkler als der Boden. |
| `wall/flut.webp` | 512×512 | Flutkeller Wand: feuchtes blaues Mauerwerk mit Algen. Nahtlos kachelbar, Draufsicht oder frontal, ohne Figuren, dunkler als der Boden. |
| `wall/frost.webp` | 512×512 | Frostkluft Wand: blaue Eisquader mit Frost. Nahtlos kachelbar, Draufsicht oder frontal, ohne Figuren, dunkler als der Boden. |
| `wall/glut.webp` | 512×512 | Aschenthron Wand: dunkelrotes verkohltes Mauerwerk mit Glut. Nahtlos kachelbar, Draufsicht oder frontal, ohne Figuren, dunkler als der Boden. |

### Welt (30)

**Regel:** Mittig, kein Boden, kein Schatten, Hintergrund pink #FF00FF (oder transparent). NPCs schauen nach vorn.

| Datei | Größe | Motiv |
|---|---|---|
| `deko/baum_gross.webp` (optional) | 256×256 | Großer Baum: Großer Laubbaum. |
| `deko/baum_klein.webp` (optional) | 256×256 | Kleiner Baum: Kleiner Laubbaum. |
| `deko/stumpf.webp` (optional) | 256×256 | Baumstumpf: Baumstumpf. |
| `deko/farn.webp` (optional) | 256×256 | Farn: Farnbusch. |
| `deko/vulkan.webp` (optional) | 256×256 | Vulkan: Kleiner Vulkan mit Rauch. |
| `deko/lavafelsen.webp` (optional) | 256×256 | Lavafelsen: Basaltfelsen mit Lavarissen. |
| `deko/kristall.webp` (optional) | 256×256 | Kristall: Dunkler Kristall. |
| `deko/moosfelsen.webp` (optional) | 256×256 | Moosfelsen: Felsen mit Moos. |
| `deko/schilf_a.webp` (optional) | 256×256 | Schilf A: Rohrkolben. |
| `deko/schilf_b.webp` (optional) | 256×256 | Schilf B: Rohrkolben, größer. |
| `deko/mauer_moos.webp` (optional) | 256×256 | Mauer mit Moos: Kurzes Mauerstück. |
| `deko/mauer_ruine.webp` (optional) | 256×256 | Mauer-Ruine: Langes Mauerstück. |
| `deko/mauer_niedrig.webp` (optional) | 256×256 | Niedrige Mauer: Niedriges Mauerstück. |
| `deko/saeule_efeu_hoch.webp` (optional) | 256×256 | Efeu-Säule hoch: Hohe Säule mit Efeu. |
| `deko/saeule_efeu.webp` (optional) | 256×256 | Efeu-Säule: Säule mit Efeu. |
| `deko/saeule_rund.webp` (optional) | 256×256 | Runde Säule: Runde Säule. |
| `deko/saeule_kaputt.webp` (optional) | 256×256 | Kaputte Säule: Gebrochene Säule. |
| `deko/saeule_braun.webp` (optional) | 256×256 | Braune Säule: Säule aus braunem Stein. |
| `deko/knochenhuegel.webp` (optional) | 256×256 | Knochenhügel: Hügel mit Rippenknochen. |
| `deko/felsen_blau.webp` (optional) | 256×256 | Blauer Felsen: Blau-grüner Felsen. |
| `deko/busch.webp` (optional) | 256×256 | Busch: Grüner Busch. |
| `npc/shop.webp` | 512×512 | Händler: Händler mit Kapuzenmantel, schwerem Rucksack und Waren auf einem kleinen Tisch. Steht still, Blick nach vorn. |
| `npc/forge.webp` | 512×512 | Schmiede: Schmied mit Lederschürze an einem glühenden Amboss. Steht still, Blick nach vorn. |
| `npc/altar.webp` | 512×512 | Altar: steinerner Altar mit schwebenden violetten Runen (keine Person). Steht still, Blick nach vorn. |
| `npc/event.webp` | 512×512 | Schrein: kleiner geheimnisvoller Schrein mit grünlichem Leuchten (keine Person). Steht still, Blick nach vorn. |
| `npc/rest.webp` | 512×512 | Rastplatz: kleines Lagerfeuer mit Baumstamm und Schlafrolle (keine Person). Steht still, Blick nach vorn. |
| `obj/gold.webp` | 128×128 | Goldmünze: Goldmünze mit Prägung, leicht schräg, kräftiger Glanz. |
| `obj/heart.webp` | 128×128 | Herz: rotes Heilungs-Herz mit Glanzpunkt. |
| `allies/qualle.webp` (optional) | 256×256 | Qualle (Verbündete): schwebende freundliche Qualle in Merana-Blau, leuchtende Tentakel. |
| `allies/muddy.webp` (optional) | 256×256 | Muddy (Schlamm-Golem): kleiner stämmiger Schlamm-Golem mit freundlichen Augen, braun mit Wurzelhaaren. |

### Karten (62)

**Regel:** Ein einzelnes Symbolbild, mittig, leicht Draufsicht, Hintergrund pink #FF00FF (oder transparent), kein Text.

| Datei | Größe | Motiv |
|---|---|---|
| `specials/feuerball.webp` (optional) | 192×192 | Sonderkarte Feuerball (Feuer): Symbolbild für die Sonderkarte „Feuerball“, Element Feuer, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/heilquelle.webp` (optional) | 192×192 | Sonderkarte Heilquelle (Wasser): Symbolbild für die Sonderkarte „Heilquelle“, Element Wasser, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/schildwall.webp` (optional) | 192×192 | Sonderkarte Schildwall (Erde): Symbolbild für die Sonderkarte „Schildwall“, Element Erde, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/frost.webp` (optional) | 192×192 | Sonderkarte Frost (Eis): Symbolbild für die Sonderkarte „Frost“, Element Eis, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/druckwelle.webp` (optional) | 192×192 | Sonderkarte Druckwelle (Neutral): Symbolbild für die Sonderkarte „Druckwelle“, Element Neutral, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/stromstoss.webp` (optional) | 192×192 | Sonderkarte Stromstoß (Blitz): Symbolbild für die Sonderkarte „Stromstoß“, Element Blitz, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/barrikade.webp` (optional) | 192×192 | Sonderkarte Barrikade (Erde): Symbolbild für die Sonderkarte „Barrikade“, Element Erde, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/blutsauger.webp` (optional) | 192×192 | Sonderkarte Blutsauger (Neutral): Symbolbild für die Sonderkarte „Blutsauger“, Element Neutral, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/goettertempo.webp` (optional) | 192×192 | Sonderkarte Göttertempo (Blitz): Symbolbild für die Sonderkarte „Göttertempo“, Element Blitz, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/rasant.webp` (optional) | 192×192 | Sonderkarte Rasant (Feuer): Symbolbild für die Sonderkarte „Rasant“, Element Feuer, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/eiskette.webp` (optional) | 192×192 | Sonderkarte Eiskette (Eis): Symbolbild für die Sonderkarte „Eiskette“, Element Eis, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/strudel.webp` (optional) | 192×192 | Sonderkarte Strudel (Luft): Symbolbild für die Sonderkarte „Strudel“, Element Luft, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/luftstoss.webp` (optional) | 192×192 | Sonderkarte Luftstoß (Luft): Symbolbild für die Sonderkarte „Luftstoß“, Element Luft, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/wutentbrannt.webp` (optional) | 192×192 | Sonderkarte Wutentbrannt (Feuer): Symbolbild für die Sonderkarte „Wutentbrannt“, Element Feuer, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/erdbeben.webp` (optional) | 192×192 | Sonderkarte Erdbeben (Erde): Symbolbild für die Sonderkarte „Erdbeben“, Element Erde, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/schockdart.webp` (optional) | 192×192 | Sonderkarte Schockdart (Blitz): Symbolbild für die Sonderkarte „Schockdart“, Element Blitz, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/blizzard.webp` (optional) | 192×192 | Sonderkarte Blizzard (Eis): Symbolbild für die Sonderkarte „Blizzard“, Element Eis, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/waldstrafe.webp` (optional) | 192×192 | Sonderkarte Waldstrafe (Erde): Symbolbild für die Sonderkarte „Waldstrafe“, Element Erde, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/verfall.webp` (optional) | 192×192 | Sonderkarte Verfall (Neutral): Symbolbild für die Sonderkarte „Verfall“, Element Neutral, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/entladung.webp` (optional) | 192×192 | Sonderkarte Entladung (Neutral): Symbolbild für die Sonderkarte „Entladung“, Element Neutral, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/axtbeben.webp` (optional) | 192×192 | Sonderkarte Axtbeben (Feuer): Symbolbild für die Sonderkarte „Axtbeben“, Element Feuer, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/ruf.webp` (optional) | 192×192 | Sonderkarte Ruf des Meeres (Wasser): Symbolbild für die Sonderkarte „Ruf des Meeres“, Element Wasser, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/tornado.webp` (optional) | 192×192 | Sonderkarte Wachsender Tornado (Luft): Symbolbild für die Sonderkarte „Wachsender Tornado“, Element Luft, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/wind.webp` (optional) | 192×192 | Sonderkarte Eins mit dem Wind (Luft): Symbolbild für die Sonderkarte „Eins mit dem Wind“, Element Luft, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/blitzleiter.webp` (optional) | 192×192 | Sonderkarte Blitzleiter (Blitz): Symbolbild für die Sonderkarte „Blitzleiter“, Element Blitz, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/muddy.webp` (optional) | 192×192 | Sonderkarte Muddy (Erde): Symbolbild für die Sonderkarte „Muddy“, Element Erde, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/allin.webp` (optional) | 192×192 | Sonderkarte All-In (Neutral): Symbolbild für die Sonderkarte „All-In“, Element Neutral, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `specials/kiel.webp` (optional) | 192×192 | Sonderkarte Kiel holen (Wasser): Symbolbild für die Sonderkarte „Kiel holen“, Element Wasser, ein großes kräftiges Symbol, gut erkennbar auch klein. |
| `cards/klinge.webp` | 256×256 | Klinge (Feuer): Symbolbild für die Karte „Klinge“, Element Feuer, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/herz.webp` | 256×256 | Herz (Erde): Symbolbild für die Karte „Herz“, Element Erde, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/stiefel.webp` | 256×256 | Stiefel (Luft): Symbolbild für die Karte „Stiefel“, Element Luft, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/schild.webp` | 256×256 | Schild (Eis): Symbolbild für die Karte „Schild“, Element Eis, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/auge.webp` | 256×256 | Auge (Blitz): Symbolbild für die Karte „Auge“, Element Blitz, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/tempo.webp` | 256×256 | Tempo (Luft): Symbolbild für die Karte „Tempo“, Element Luft, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/hammer.webp` | 256×256 | Hammer (Erde): Symbolbild für die Karte „Hammer“, Element Erde, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/kette.webp` | 256×256 | Kette (Blitz): Symbolbild für die Karte „Kette“, Element Blitz, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/trank.webp` | 256×256 | Trank (Wasser): Symbolbild für die Karte „Trank“, Element Wasser, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/stoppuhr.webp` | 256×256 | Stoppuhr (Neutral): Symbolbild für die Karte „Stoppuhr“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/karten.webp` | 256×256 | Kartenglück (Neutral): Symbolbild für die Karte „Kartenglück“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/ring.webp` | 256×256 | Ring (Neutral): Symbolbild für die Karte „Ring“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/horn.webp` | 256×256 | Horn (Neutral): Symbolbild für die Karte „Horn“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/mensch.webp` | 256×256 | Gefährte (Neutral): Symbolbild für die Karte „Gefährte“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/netz.webp` | 256×256 | Netz (Neutral): Symbolbild für die Karte „Netz“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/totenkopf.webp` | 256×256 | Totenkopf (Neutral): Symbolbild für die Karte „Totenkopf“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/verfall.webp` | 256×256 | Verfall (Neutral): Symbolbild für die Karte „Verfall“, Element Neutral, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/flamme.webp` | 256×256 | Flamme (Feuer): Symbolbild für die Karte „Flamme“, Element Feuer, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/flammenspur.webp` | 256×256 | Flammenspur (Feuer): Symbolbild für die Karte „Flammenspur“, Element Feuer, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/welle.webp` | 256×256 | Welle (Wasser): Symbolbild für die Karte „Welle“, Element Wasser, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/gezeiten.webp` | 256×256 | Gezeiten (Wasser): Symbolbild für die Karte „Gezeiten“, Element Wasser, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/eispfeil.webp` | 256×256 | Eispfeil (Eis): Symbolbild für die Karte „Eispfeil“, Element Eis, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/eiskristall.webp` | 256×256 | Eiskristall (Eis): Symbolbild für die Karte „Eiskristall“, Element Eis, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/blitz.webp` | 256×256 | Blitz (Blitz): Symbolbild für die Karte „Blitz“, Element Blitz, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/funke.webp` | 256×256 | Funke (Blitz): Symbolbild für die Karte „Funke“, Element Blitz, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/entladung.webp` | 256×256 | Entladung (Blitz): Symbolbild für die Karte „Entladung“, Element Blitz, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/fels.webp` | 256×256 | Fels (Erde): Symbolbild für die Karte „Fels“, Element Erde, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/wurzel.webp` | 256×256 | Wurzel (Erde): Symbolbild für die Karte „Wurzel“, Element Erde, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/faecher.webp` | 256×256 | Fächer (Luft): Symbolbild für die Karte „Fächer“, Element Luft, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/tornado.webp` | 256×256 | Tornado (Luft): Symbolbild für die Karte „Tornado“, Element Luft, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/wirbel.webp` | 256×256 | Wirbel (Luft): Symbolbild für die Karte „Wirbel“, Element Luft, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/wald.webp` | 256×256 | Waldboden (Erde): Symbolbild für die Karte „Waldboden“, Element Erde, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/schlamm.webp` | 256×256 | Schlammfeld (Wasser): Symbolbild für die Karte „Schlammfeld“, Element Wasser, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |
| `cards/lava.webp` | 256×256 | Lavaboden (Feuer): Symbolbild für die Karte „Lavaboden“, Element Feuer, ein einzelner großer Gegenstand oder ein Symbol, kräftig und gut erkennbar, auch klein. |

## Reihenfolge

1. Helden (10), dann Gegner (25), dann Bosse (4).
2. Waffen (9) und Böden/Wände (8).
3. Welt-Objekte, Portraits und Karten.

## Prüfen

Spiel öffnen und `#grafik` an die Adresse hängen (zum Beispiel `index.html#grafik`) oder in den Optionen auf „Grafik-Check“ tippen. Dort steht für jede Datei, ob sie gefunden wurde, und wie sie im Spiel aussieht.

Wichtig bei lokaler Nutzung: Sauber freigestellt wird Pink nur, wenn die Seite über `http://` geladen wird (zum Beispiel GitHub Pages oder ein lokaler Server). Per Doppelklick auf die Datei (`file://`) sperrt der Browser das Auslesen der Bilder, dann wird Pink nur grob über einen Filter entfernt und es können pinke Ränder bleiben. Transparente PNG/WebP-Dateien sind in jedem Fall am sichersten.

Optional: Eine Datei `assets/manifest.json` mit der Liste der vorhandenen Dateien (`["heroes/Varo.webp", ...]`) beschleunigt das Laden. Ohne sie prüft das Spiel selbst, ob ein Bilderpaket vorhanden ist.
