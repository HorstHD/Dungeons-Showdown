"""Gemeinsame Helfer: Magenta/dunklen Hintergrund freistellen, Teile erkennen, zuschneiden."""
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

def key_magenta(rgb, thr=90):
    """Magenta (r,b hoch, g niedrig) -> transparent. Randpixel werden entfärbt (Outline ist dunkel)."""
    a = rgb.astype(int)
    m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    bg = m > thr
    # Nur Hintergrund, der mit dem Rand verbunden ist, bleibt Hintergrund
    lab, n = ndi.label(bg)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(border)) if border else bg
    fg = ~bg
    # Randsaum: Fremdfarbe (Mischung aus Outline und Magenta) abdunkeln und entsättigen
    edge = ndi.binary_dilation(bg, iterations=2) & fg
    mm = m > 28
    fix = edge & mm
    out = rgb.copy()
    out[fix] = (a[fix] * 0 + np.array([22, 16, 26])).astype(np.uint8)
    alpha = (fg * 255).astype(np.uint8)
    return np.dstack([out, alpha])

def components(alpha, min_area=500, merge=5):
    """Teile finden (benachbarte Pixel werden leicht zusammengezogen)."""
    solid = alpha > 0
    grown = ndi.binary_dilation(solid, iterations=merge)
    lab, n = ndi.label(grown)
    objs = []
    for i, sl in enumerate(ndi.find_objects(lab), 1):
        ys, xs = sl
        area = int(solid[sl][lab[sl] == i].sum())
        if area < min_area: continue
        objs.append(dict(x0=xs.start, y0=ys.start, x1=xs.stop, y1=ys.stop, area=area, label=i))
    return lab, objs

def rows(objs, gap=45):
    """Nach Zeilen gruppieren (Mittelpunkt y), innerhalb der Zeile von links nach rechts."""
    objs = sorted(objs, key=lambda o: (o['y0'] + o['y1']) / 2)
    out, cur = [], []
    for o in objs:
        cy = (o['y0'] + o['y1']) / 2
        if cur and cy - (cur[-1]['y0'] + cur[-1]['y1']) / 2 > gap: out.append(cur); cur = []
        cur.append(o)
    if cur: out.append(cur)
    return [sorted(r, key=lambda o: o['x0']) for r in out]

def crop_obj(rgba, lab, o, pad=2):
    h, w = rgba.shape[:2]
    x0, y0, x1, y1 = max(0, o['x0'] - pad), max(0, o['y0'] - pad), min(w, o['x1'] + pad), min(h, o['y1'] + pad)
    c = rgba[y0:y1, x0:x1].copy()
    # Pixel fremder Teile (anderes Label) ausblenden
    sub = lab[y0:y1, x0:x1]
    c[..., 3] = np.where((sub == o['label']) | (sub == 0) & (c[..., 3] > 0) & False, c[..., 3], np.where(sub == o['label'], c[..., 3], 0))
    return Image.fromarray(c)
