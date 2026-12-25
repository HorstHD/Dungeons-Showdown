#!/usr/bin/env python3
"""Zerlegt einen Bogen mit mehreren Figuren in einzelne Bilder mit transparentem Hintergrund.

Aufruf:
  python3 tools/slice_sheet.py bogen.png assets/enemies --names krabbler,moos,dorn,...
  python3 tools/slice_sheet.py bogen.png zwischenablage            (ohne Namen: teil_01.png, teil_02.png, ...)

Der Hintergrund darf pink (#FF00FF), fast schwarz (auch mit Verlauf) oder schon transparent sein.
Die Reihenfolge ist: Zeile für Zeile von oben, in jeder Zeile von links nach rechts.
Optionen: --max 512 (größte Kantenlänge), --webp (statt PNG speichern), --min 1500 (kleinste Teilfläche in Pixeln)
"""
import sys, os, argparse
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from keylib import key_magenta, components, rows, crop_obj


def key_dark(rgb, thr=40):
    """Fast schwarzen Hintergrund (vom Rand aus) entfernen. Die dunkle Outline der Figur wird danach
    wieder ein Stück weit zurückgeholt, damit sie nicht mit dem Hintergrund verschwindet."""
    a = rgb.astype(int)
    border = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
    bg = np.median(border, axis=0)
    d = np.abs(a - bg).sum(axis=2)
    cand = d < thr
    lab, n = ndi.label(cand)
    edge_lab = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    gone = np.isin(lab, list(edge_lab)) if edge_lab else cand
    fg = ~gone
    fg = ndi.binary_opening(fg, iterations=1) | (fg & ndi.binary_dilation(ndi.binary_opening(fg, iterations=2), iterations=2))
    r = max(3, round(min(rgb.shape[:2]) / 120))
    dist = ndi.distance_transform_edt(~fg)
    alpha = np.clip((r + 0.5 - dist) / 1.5, 0, 1) * 255
    return np.dstack([rgb, alpha.astype(np.uint8)]), (fg * 255).astype(np.uint8)


def detect_and_key(im):
    if im.mode == 'RGBA' and (np.array(im)[..., 3] < 250).mean() > 0.05:
        a = np.array(im); return a, a[..., 3]
    rgb = np.array(im.convert('RGB'))
    c = np.array([rgb[0, 0], rgb[0, -1], rgb[-1, 0], rgb[-1, -1]]).astype(int)
    pink = all(p[0] > 150 and p[2] > 130 and p[1] < 140 for p in c)
    if pink:
        a = key_magenta(rgb); return a, a[..., 3]
    return key_dark(rgb)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('bogen'); ap.add_argument('ziel'); ap.add_argument('--names', default='')
    ap.add_argument('--max', type=int, default=512); ap.add_argument('--webp', action='store_true'); ap.add_argument('--min', type=int, default=1500)
    o = ap.parse_args()
    im = Image.open(o.bogen); rgba, core = detect_and_key(im)
    lab, objs = components(core, min_area=o.min, merge=max(5, im.height // 150))
    # Kleine Teile, die mitten in einer größeren Figur liegen (z. B. ein getrennter Fuß), gehören zu ihr
    objs.sort(key=lambda t: t['area'])
    for k, sm in enumerate(list(objs)):
        cx, cy = (sm['x0'] + sm['x1']) / 2, (sm['y0'] + sm['y1']) / 2
        for bg_ in objs:
            if bg_ is sm or bg_['area'] <= sm['area']: continue
            if bg_['x0'] - 10 <= cx <= bg_['x1'] + 10 and bg_['y0'] - 10 <= cy <= bg_['y1'] + 10:
                lab[lab == sm['label']] = bg_['label']; bg_['x0'] = min(bg_['x0'], sm['x0']); bg_['y0'] = min(bg_['y0'], sm['y0']); bg_['x1'] = max(bg_['x1'], sm['x1']); bg_['y1'] = max(bg_['y1'], sm['y1']); bg_['area'] += sm['area']
                objs.remove(sm); break
    # Jedes Pixel (auch der weiche Rand) gehört zur nächstgelegenen Figur
    near = ndi.distance_transform_edt(lab == 0, return_indices=True)[1]; owner = lab[near[0], near[1]]
    order = [p for r in rows(objs, gap=max(40, im.height // 12)) for p in r]
    names = [n.strip() for n in o.names.split(',') if n.strip()]
    if names and len(names) != len(order):
        print('ACHTUNG: %d Teile gefunden, aber %d Namen angegeben. Es werden nur so viele gespeichert, wie beides hat.' % (len(order), len(names)))
    os.makedirs(o.ziel, exist_ok=True)
    for i, ob in enumerate(order):
        if names and i >= len(names): break
        nm = names[i] if names else 'teil_%02d' % (i + 1)
        pad = max(3, round(min(im.size) / 120)) + 4
        x0, y0, x1, y1 = max(0, ob['x0'] - pad), max(0, ob['y0'] - pad), min(im.width, ob['x1'] + pad), min(im.height, ob['y1'] + pad)
        cr = rgba[y0:y1, x0:x1].copy(); cr[..., 3][owner[y0:y1, x0:x1] != ob['label']] = 0
        tile = Image.fromarray(cr); bb = tile.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); tile = tile.crop(bb)
        k = o.max / max(tile.size)
        if k < 1: tile = tile.resize((round(tile.width * k), round(tile.height * k)), Image.LANCZOS)
        # quadratisch auf transparenter Fläche, Füße bei 88 % der Höhe (so erwartet es das Spiel für Figuren)
        S = max(tile.size); S = round(S / 0.76)
        cv = Image.new('RGBA', (S, S), (0, 0, 0, 0)); cv.alpha_composite(tile, ((S - tile.width) // 2, round(S * 0.88) - tile.height))
        p = os.path.join(o.ziel, nm + ('.webp' if o.webp else '.png'))
        cv.save(p, quality=90) if o.webp else cv.save(p, optimize=True)
    print('%d Teile gefunden, gespeichert in %s' % (len(order), o.ziel))


if __name__ == '__main__':
    main()
