# Showdown Verlies

Roguelite-Dungeon-Crawler im Browser, gebaut aus den Helden und Karten von **Cards Showdown**.
Vier Etagen, jede ein großes zufälliges Labyrinth aus Räumen. Den Bossraum muss man erst finden.
Läuft komplett im Browser, ohne Server und ohne Installation.

Zum Spielen braucht es nur zwei Dinge: die Datei **`index.html`** und den Ordner **`assets/`** daneben.
Alles andere in diesem Ordner ist Quellcode zum Weiterbauen.

---

## 1. Auf GitHub stellen (ohne Kommandozeile)

1. Auf github.com einloggen und oben rechts auf **+** und **New repository** klicken.
   Name zum Beispiel `showdown-verlies`, Sichtbarkeit **Public**, **Create repository**.
2. Auf der leeren Repository-Seite auf **uploading an existing file** klicken.
3. Dieses Paket entpacken. Dann den **Inhalt** des Ordners (nicht den Ordner selbst) ins Browserfenster ziehen:
   `index.html`, `README.md`, `assets`, `src`, `tools` und so weiter.
   Unten auf **Commit changes** klicken.
   Meckert GitHub wegen der Dateimenge (Grenze: 100 Dateien pro Upload), lädst du in zwei Runden hoch:
   erst `index.html` und `assets`, danach den Rest.
4. Im Repository auf **Settings**, links auf **Pages**.
   Bei **Build and deployment** unter **Source** die Option **Deploy from a branch** wählen,
   Branch **main**, Ordner **/ (root)**, **Save**.
5. Nach ein bis zwei Minuten steht oben auf der Pages-Seite die Adresse:
   `https://DEIN-NAME.github.io/showdown-verlies/`. Das ist dein Spiel.

Wichtig: Die Seite läuft über `https://`. Nur so kann das Spiel Bilder aus `assets/` laden und Pink sauber freistellen.
Ein Doppelklick auf `index.html` funktioniert auch, nutzt aber dann einen gröberen Ersatzfilter für Pink.

## 2. Wo kommt was hin

```
index.html            das fertige Spiel (wird von GitHub Pages ausgeliefert)
assets/               alle Bilder, das Spiel sucht sie hier nach festem Namen
  tiles/              Bodenkacheln: wald, schlamm, lava, stein (schon drin)
  deko/               Bäume, Säulen, Mauern, Felsen, Schilf (schon drin)
  streifen/           Übergangs-Streifen zwischen Böden (schon drin, noch ungenutzt)
  heroes/             16 Helden, zum Beispiel Varo.webp
  enemies/            25 Gegner, zum Beispiel krabbler.webp
  bosses/             4 Bosse plus Phase 2 und 3, zum Beispiel urwurzel.webp, urwurzel_2.webp
  weapons/            9 Waffen, zum Beispiel sword.webp
  sel/                16 Portraits für die Heldenauswahl
  floor/ wall/        eigene Boden- und Wandbilder pro Etage (ersetzen die Kacheln)
  npc/ obj/           Händler, Schmiede, Altar, Schrein, Münze, Herz
  cards/ specials/    Symbole für Karten und Sonderkarten
  allies/             Qualle und Muddy
GRAFIK_BRIEF.md       Liste aller Bilder mit Dateiname, Größe und Motiv (für die Bild-KI)
ANLEITUNG_FUER_CHATTIE.txt   Kurztext zum Einfügen bei Chattie
src/                  Quellcode des Spiels, aufgeteilt nach Thema
template.html         Seitenrahmen mit Styles
build.js              baut aus src/ und template.html die index.html
tools/                Hilfsprogramme (siehe unten)
assets_src/           Originalbogen mit Boden und Deko, aus dem die Kacheln geschnitten wurden
```

Dateinamen sind **groß- und kleinschreibungsempfindlich**: `Varo.webp` ist nicht `varo.webp`.
Erlaubt sind `.webp` und `.png`, bei den Portraits auch `.jpg`.

## 3. Bilder Stück für Stück nachliefern

1. Bild mit dem Namen aus `GRAFIK_BRIEF.md` in den passenden Unterordner von `assets/` legen.
   Auf GitHub: Ordner öffnen, **Add file**, **Upload files**, **Commit changes**. Ordner, die es noch nicht gibt,
   entstehen automatisch, wenn du beim Upload ein Bild in `assets/heroes/` ablegst (der Pfad steht oben neben dem Repository-Namen,
   dort `/` tippen legt neue Ordner an).
2. Nach ein bis zwei Minuten die Seite neu laden (Strg+F5).
3. Prüfen: im Spiel **Optionen**, **Grafik-Check**. Dort sieht man jedes Bild, gefunden oder fehlend.
   Mit **Neu suchen** sucht das Spiel fehlende Bilder noch einmal, ohne die Seite neu zu laden.

Was nicht da ist, zeichnet das Spiel selbst. Du musst also nichts auf einmal liefern und es gibt keinen Zwischenschritt.

Hintergründe werden beim Laden automatisch entfernt, wenn sie
**einfarbig pink (#FF00FF)**, **fast schwarz** (auch mit Verlauf) oder **schon transparent** sind.
Bildgröße darf größer sein als im Brief, das Spiel verkleinert selbst.

### Bögen mit mehreren Figuren zerlegen

Bild-KIs liefern oft einen Bogen mit 10 bis 15 Figuren. Das Werkzeug schneidet sie sauber aus und stellt sie frei
(Python 3 mit `pillow`, `numpy`, `scipy`):

```
python3 tools/slice_sheet.py bogen.png assets/enemies --names krabbler,moos,dorn,spore,ranke
```

Reihenfolge: Zeile für Zeile von oben, in jeder Zeile von links nach rechts.
Ohne `--names` heißen die Dateien `teil_01.png`, `teil_02.png` und so weiter. Mit `--webp` speichert es als WebP.

## 4. Steuerung

| Aktion | Standard |
|---|---|
| Bewegen | W A S D oder Pfeiltasten |
| Zielen, Angreifen | Maus, linke Taste halten |
| Rollen (unverwundbar) | Leertaste, Shift oder Rechtsklick |
| Sonderkarte 1, Heldenkraft, Sonderkarte 2 | Q, E, F (oder 1, 2, 3) |
| Heiltrank | R |
| Etagenkarte | M |
| Pause und Deck ansehen | Tab, P oder Esc |

**Tasten selbst belegen (nur PC):** *Optionen*, links *Tasten belegen*. Jede Aktion hat zwei Plätze.
Platz anklicken, neue Taste drücken. Esc bricht ab, Entf leert den Platz. Ist eine Taste schon vergeben, wandert sie zur neuen Aktion.
Jede Aktion behält mindestens eine Taste. *Auf Standard zurücksetzen* stellt alles wieder her.
Die Belegung wird im Browser gespeichert. Am Handy gibt es die Touch-Steuerung, dort braucht man das nicht.

## 5. Spielaufbau

* **4 Etagen**: Wurzelgrotte (Wald), Flutkeller (Schlamm), Frostkluft (Stein mit Frost), Aschenthron (Lava).
* Jede Etage hat 11 bis 14 Räume in verschiedenen Größen, mit Kampf, Elite, Händler, Schmiede, Altar, Schrein und Rastplatz.
* Der **Bossraum** ist eine Sackgasse und bleibt verborgen, bis du einen Nachbarraum betrittst. Eine **Etagenkarte** beim Händler zeigt alle Räume.
* Kampfräume sind verschlossen, bis alle Gegner besiegt sind. Besiegte Räume bleiben offen.
* Nach dem Boss öffnet sich ein Portal zur nächsten Etage. Nach Etage 4 ist der Run gewonnen.
* **Seelenschmiede** (Meta-Fortschritt) und **Hitze** 0 bis 4 für schwerere Läufe.
* Die Kamera ist nah am Spieler. Unter *Optionen* gibt es Nah, Normal und Weit.

## 6. Weiterbauen

Nur für Leute mit Node.js (ab Version 18):

```
node build.js                  # baut dist/index.html aus src/ und template.html
node tools/mapcheck.js         # prüft den Etagen-Generator (800 Etagen)
node tools/smoke.js            # ein kompletter Testlauf mit Fehlerkontrolle
node tools/keytest.js          # prüft die Tastenbelegung
node tools/sim.js seeds=3      # Balance-Simulation mit Bots (Ergebnis mit tools/report.js lesen)
node tools/shot.js /tmp/shots  # Screenshots von Raumtypen
python3 tools/slice_umgebung.py assets_src/umgebung_sheet.png assets_src/umgebung   # Originalbogen zerlegen
python3 tools/make_tiles.py    # daraus Bodenkacheln und Deko nach assets/ schreiben
```

`tools/` braucht für Tests Playwright (`npm i playwright`). Das Spiel selbst braucht nichts außer dem Browser.

Zum Veröffentlichen die neue `dist/index.html` als `index.html` ins Repository hochladen.
