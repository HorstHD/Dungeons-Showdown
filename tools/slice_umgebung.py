"""Schneidet das Umgebungs-Blatt (Magenta-Hintergrund) in einzelne Teile.
Aufruf: python3 tools/slice_umgebung.py <blatt.png> <ausgabe-assets-ordner>
Die Reihenfolge entspricht dem Blatt von Chattie (4 Kacheln, 11 + 10 Deko-Teile, 4 Streifen)."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from keylib import *
src = sys.argv[1]; out = sys.argv[2]
rgb = np.array(Image.open(src).convert('RGB')); rgba = key_magenta(rgb); lab, objs = components(rgba[..., 3]); R = rows(objs)
NAMES = [
  ['kachel_wald', 'kachel_schlamm', 'kachel_lava', 'kachel_stein'],
  ['baum_gross', 'baum_klein', 'stumpf', 'farn', 'vulkan', 'lavafelsen', 'kristall', 'moosfelsen', 'schilf_a', 'mauer_moos', 'saeule_efeu_hoch'],
  ['saeule_rund', 'saeule_kaputt', 'mauer_ruine', 'saeule_efeu', 'knochenhuegel', 'schilf_b', 'mauer_niedrig', 'saeule_braun', 'felsen_blau', 'busch'],
  ['streifen_wald_schlamm'], ['streifen_wald_schlamm_lava'], ['streifen_schlamm_lava'], ['streifen_stein']]
DIRS = {'kachel': 'iso', 'streifen': 'streifen'}
assert [len(r) for r in R] == [len(n) for n in NAMES], [len(r) for r in R]
for r, names in zip(R, NAMES):
    for o, n in zip(r, names):
        d = 'iso' if n.startswith('kachel') else 'streifen' if n.startswith('streifen') else 'deko'
        os.makedirs(os.path.join(out, d), exist_ok=True)
        crop_obj(rgba, lab, o).save(os.path.join(out, d, n + '.png'))
        print(d, n, o['x1'] - o['x0'], o['y1'] - o['y0'])
