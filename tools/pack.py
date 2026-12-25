"""Packt das GitHub-fertige Repository: dist/showdown-verlies-repo.zip (Ordner showdown-verlies/).
Vorher: node build.js"""
import os, shutil, zipfile, json, subprocess
d = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.join(d, 'dist', 'showdown-verlies')
shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
cp = lambda a, b=None: shutil.copy(os.path.join(d, a), os.path.join(out, b or a))
cp('dist/index.html', 'index.html'); cp('README.md'); cp('dist/GRAFIK_BRIEF.md', 'GRAFIK_BRIEF.md'); cp('build.js'); cp('template.html')
open(os.path.join(out, '.nojekyll'), 'w').write('')
for sub in ('src', 'tools'):
    os.makedirs(os.path.join(out, sub))
    for f in sorted(os.listdir(os.path.join(d, sub))):
        p = os.path.join(d, sub, f)
        if os.path.isfile(p) and not f.endswith('.pyc'): shutil.copy(p, os.path.join(out, sub, f))
os.makedirs(os.path.join(out, 'assets_src')); cp('assets_src/umgebung_sheet.png')
# Bilder: vorhandene Ordner kopieren
for sub in ('tiles', 'deko', 'streifen'):
    shutil.copytree(os.path.join(d, 'assets', sub), os.path.join(out, 'assets', sub))
# Für jeden Bildordner eine LIESMICH mit den erwarteten Dateinamen (so legt GitHub die Ordner an und man sieht die Namen)
names = json.loads(subprocess.check_output(['node', os.path.join(d, 'tools', 'listnames.js')]))
for folder, items in names.items():
    p = os.path.join(out, 'assets', folder); os.makedirs(p, exist_ok=True)
    have = set(os.listdir(p)); lines = []
    for fn, label, opt in items:
        if fn[:-5] + '.png' in have or fn in have: continue
        lines.append('%-26s %s%s' % (fn, label, '  (optional)' if opt else ''))
    if folder in ('tiles', 'deko'): continue
    open(os.path.join(p, 'LIESMICH.txt'), 'w', encoding='utf-8').write(
        'Hier kommen die Bilder für "%s" hinein. Jede Datei als .webp oder .png, genau mit diesem Namen (Groß- und Kleinschreibung beachten):\n\n%s\n\nDetails zu Größe und Motiv: GRAFIK_BRIEF.md im Hauptordner.\n' % (folder, '\n'.join(lines)))
open(os.path.join(out, 'ANLEITUNG_FUER_CHATTIE.txt'), 'w', encoding='utf-8').write("""Hallo Chattie, ich habe ein Spiel ("Showdown Verlies") gebaut, dem nur noch Grafiken fehlen.
Alles Wichtige steht in GRAFIK_BRIEF.md: Dateinamen, Größen, Stil und eine Beschreibung für jedes Bild.

So gehen wir vor:
1. Fang mit Varo an (Datei heroes/Varo): Ganzkörper-Chibi, schaut nach rechts, keine Waffe in den Händen,
   auf einfarbig pinkem Hintergrund (#FF00FF). Zeig mir das Bild. Wenn es passt, ist es unsere Stilreferenz.
2. Danach alle anderen Helden, dann Gegner, dann Bosse, dann Waffen, Portraits und den Rest.
   Du darfst mehrere Figuren auf einen Bogen setzen (gleicher Hintergrund, viel Abstand, Reihenfolge wie in der Tabelle,
   Zeile für Zeile). Ich zerschneide den Bogen danach selbst.
3. Immer nur das Motiv: keine Schrift, kein Rahmen, kein Boden, kein Schatten (nur die Portraits bekommen ein Namensschild).
4. Bleib bei exakt demselben Stil wie die schon vorhandenen Cards-Showdown-Figuren (ich hänge ein paar Beispiele an).
5. Die Bodenkacheln (tiles/*) und die Deko (deko/*) sind schon fertig, die musst du nicht machen.
""")
open(os.path.join(out, 'assets', 'LIESMICH.txt'), 'w', encoding='utf-8').write(
    'Alle Bilder des Spiels liegen hier. Schon drin: tiles/ (Böden), deko/ (Bäume, Säulen, Mauern), streifen/ (Übergänge).\n'
    'Neue Bilder in den passenden Unterordner legen, die Namen stehen in der LIESMICH.txt des jeweiligen Ordners und in ../GRAFIK_BRIEF.md.\n')
zp = os.path.join(d, 'dist', 'showdown-verlies-repo.zip')
if os.path.exists(zp): os.remove(zp)
n = 0
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for root, _, files in os.walk(out):
        for f in files:
            full = os.path.join(root, f); z.write(full, os.path.join('showdown-verlies', os.path.relpath(full, out))); n += 1
print('zip', os.path.getsize(zp) // 1024, 'KB,', n, 'Dateien')
