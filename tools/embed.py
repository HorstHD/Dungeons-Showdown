# Wandelt Kacheln und Deko-Bilder in kleine WebP-Daten für die eingebettete Fassung (Artifact) um.
# Aufruf: python3 tools/embed.py <ausgabe.json>
import sys, os, json, base64, io
from PIL import Image
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
out = {}
def enc(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
for d, cap, q in (('tiles', 384, 70), ('deko', 256, 82)):
    p = os.path.join(root, d)
    if not os.path.isdir(p): continue
    for f in sorted(os.listdir(p)):
        if not f.lower().endswith('.png'): continue
        im = Image.open(os.path.join(p, f)).convert('RGBA' if d == 'deko' else 'RGB')
        m = max(im.size)
        if m > cap: k = cap / m; im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        out[d + '/' + f[:-4]] = enc(im, q)
json.dump(out, open(sys.argv[1], 'w'), separators=(',', ':'))
print('eingebettet:', len(out), 'Bilder,', round(sum(len(v) for v in out.values()) / 1024), 'KB')
