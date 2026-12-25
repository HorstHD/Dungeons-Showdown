"""Baut aus den isometrischen Kacheln (assets_src/umgebung/iso) quadratische, nahtlose Boden-Texturen
und kopiert Deko-Teile nach assets/. Aufruf: python3 tools/make_tiles.py"""
import os, shutil, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets_src', 'umgebung'); OUT = os.path.join(ROOT, 'assets')
# Ecken der Oberseite (Spitze oben T, rechts R, links L) in den ausgeschnittenen Kachelbildern
CORNERS = {'wald': ((178, 7), (346, 111), (7, 116)), 'schlamm': ((181, 7), (351, 109), (7, 114)),
           'lava': ((174, 7), (344, 111), (7, 120)), 'stein': ((174, 7), (346, 125), (7, 113))}
S = 512; INSET = 0.13

def unwarp(img, T, R, L):
    T, R, L = map(np.array, (T, R, L)); lo, hi = INSET, 1 - INSET
    p0 = T + lo * (R - T) + lo * (L - T); pu = (R - T) * (hi - lo) / S; pv = (L - T) * (hi - lo) / S
    M = np.array([[pu[0], pv[0], p0[0]], [pu[1], pv[1], p0[1]]], np.float32)
    return cv2.warpAffine(img, M, (S, S), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)

def blend1(a, axis, seed):
    """Macht eine Achse nahtlos: Rand wird mit dem um die halbe Breite verschobenen Bild (organische Flecken) ersetzt."""
    h, w = a.shape[:2]; n_ax = w if axis == 1 else h
    rolled = np.roll(a, n_ax // 2, axis); idx = np.arange(n_ax); t = np.minimum(idx, n_ax - 1 - idx) / (n_ax / 2)
    wgt = np.clip((t - 0.04) / 0.5, 0, 1); wgt = wgt * wgt * (3 - 2 * wgt)
    wgt = wgt[None, :] if axis == 1 else wgt[:, None]; wgt = np.broadcast_to(wgt, (h, w))
    rng = np.random.RandomState(seed); n = ndi.gaussian_filter(rng.rand(h, w), 8); n = (n - n.min()) / (n.max() - n.min()); n = np.clip((n - 0.5) * 2.4 + 0.5, 0, 1)
    hard = np.where((wgt > n)[..., None], a, rolled).astype(np.float32); soft = (a * wgt[..., None] + rolled * (1 - wgt[..., None])).astype(np.float32)
    return (hard * 0.8 + soft * 0.2).astype(np.uint8)
def seamless(a, seed=7):
    return blend1(blend1(a, 1, seed), 0, seed + 1)

os.makedirs(os.path.join(OUT, 'tiles'), exist_ok=True)
for name, (T, R, L) in CORNERS.items():
    im = np.array(Image.open(os.path.join(SRC, 'iso', 'kachel_%s.png' % name)).convert('RGBA'))
    rgb = cv2.cvtColor(im[..., :3], cv2.COLOR_RGB2BGR); sq = unwarp(rgb, T, R, L); sq = cv2.cvtColor(sq, cv2.COLOR_BGR2RGB)
    out = seamless(sq); Image.fromarray(out).save(os.path.join(OUT, 'tiles', name + '.png'), optimize=True)
    # Vorschau: 2x2 gekachelt
    prev = np.tile(out, (2, 2, 1)); Image.fromarray(prev).resize((512, 512)).save('/tmp/prev_%s.png' % name)
    print('Kachel', name)
for d in ('deko', 'streifen'):
    os.makedirs(os.path.join(OUT, d), exist_ok=True)
    for f in sorted(os.listdir(os.path.join(SRC, d))):
        dst = os.path.join(OUT, d, f); shutil.copy(os.path.join(SRC, d, f), dst)
        if d == 'deko':  # exakt auf die Umrisse zuschneiden, damit der Fußpunkt am unteren Bildrand liegt
            im = Image.open(dst).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); im.crop(bb).save(dst, optimize=True)
print('fertig')
