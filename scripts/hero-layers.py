#!/usr/bin/env python3
"""
Timelapse dell'hero: dalle due immagini (stanza vuota, stanza arredata) prepara
  - src/assets/hero/vuota.jpg    la stanza vuota, allineata alla finale (omografia)
  - src/assets/hero/guscio.jpg   la stanza vuota con la luce della finale (fusione di Poisson)
  - src/assets/hero/finale.jpg   la stanza arredata
  - src/assets/hero/livelli/*.png  un livello con trasparenza per ogni arredo
  - src/data/hero.json           posizioni dei livelli e tempi dell'animazione
Tutto nel "quadro" comune (spec.quadro), per togliere i bordi che l'allineamento lascia vuoti.

Le sagome partono dai poligoni di scripts/hero-spec.json e, se "gc": true, vengono rifinite con GrabCut.
Dove un arredo ne copre un altro ("on"), sotto viene ricostruito (inpainting): così i pezzi possono
arrivare uno dopo l'altro senza lasciare buchi.

Uso:  python3 scripts/hero-layers.py [--debug cartella]
Serve: python3, numpy, opencv-python-headless (pip install numpy opencv-python-headless)
"""
import json
import os
import sys

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPEC = json.load(open(os.path.join(ROOT, 'scripts', 'hero-spec.json'), encoding='utf-8'))
OUT_IMG = os.path.join(ROOT, 'src', 'assets', 'hero')
OUT_LAYERS = os.path.join(OUT_IMG, 'livelli')
OUT_DATA = os.path.join(ROOT, 'src', 'data', 'hero.json')
DEBUG = sys.argv[sys.argv.index('--debug') + 1] if '--debug' in sys.argv else None


def disk(r):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))


A8 = cv2.imread(os.path.join(ROOT, SPEC['sorgenti']['finale']))
src_vuota = cv2.imread(os.path.join(ROOT, SPEC['sorgenti']['vuota']))
H_IMG, W_IMG = A8.shape[:2]
HOM = np.array(SPEC['omografia'], np.float64)
B8 = cv2.warpPerspective(src_vuota, HOM, (W_IMG, H_IMG), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101)
els = SPEC['elementi']
order = {e['id']: i for i, e in enumerate(els)}
byid = {e['id']: e for e in els}


def polymask(poly):
    m = np.zeros((H_IMG, W_IMG), np.uint8)
    cv2.fillPoly(m, [np.int32(poly)], 255)
    return m


def grabcut(part, pm):
    """Sagoma rifinita dentro il poligono: fuori è sfondo certo, il nucleo eroso è primo piano certo."""
    x, y, bw, bh = cv2.boundingRect(np.int32(part['poly']))
    M = 40
    x0, y0, x1, y1 = max(0, x - M), max(0, y - M), min(W_IMG, x + bw + M), min(H_IMG, y + bh + M)
    pc = pm[y0:y1, x0:x1]
    gm = np.full(pc.shape, cv2.GC_BGD, np.uint8)
    gm[cv2.dilate(pc, disk(2)) > 0] = cv2.GC_PR_BGD
    gm[pc > 0] = cv2.GC_PR_FGD
    if part.get('sure', 0) > 0:
        gm[cv2.erode(pc, disk(part['sure'])) > 0] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65)), np.zeros((1, 65))
    cv2.grabCut(A8[y0:y1, x0:x1], gm, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    fgm = np.where((gm == cv2.GC_FGD) | (gm == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    fgm = cv2.morphologyEx(fgm, cv2.MORPH_CLOSE, disk(2))
    fgm = cv2.morphologyEx(fgm, cv2.MORPH_OPEN, disk(1))
    full = np.zeros_like(pm)
    full[y0:y1, x0:x1] = fgm
    full &= pm
    n, lab, st, _ = cv2.connectedComponentsWithStats(full)
    keep = np.zeros_like(full)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] >= 60:
            keep[lab == i] = 255
    return keep


def padded_clone(src, dst, mask):
    """seamlessClone sul posto, anche quando la maschera tocca i bordi dell'immagine."""
    PAD = 32
    sp = cv2.copyMakeBorder(src, PAD, PAD, PAD, PAD, cv2.BORDER_REFLECT_101)
    dp = cv2.copyMakeBorder(dst, PAD, PAD, PAD, PAD, cv2.BORDER_REFLECT_101)
    mr = cv2.copyMakeBorder(mask, PAD, PAD, PAD, PAD, cv2.BORDER_REFLECT_101)
    ring = np.ones_like(mr)
    ring[PAD:-PAD, PAD:-PAD] = 0
    # fuori dal bordo, dove la maschera continua, il contorno viene dalla sorgente
    dp[(ring > 0) & (mr > 0)] = sp[(ring > 0) & (mr > 0)]
    mp = cv2.copyMakeBorder(mask, PAD, PAD, PAD, PAD, cv2.BORDER_CONSTANT, value=0)
    x, y, bw, bh = cv2.boundingRect(mp)
    return cv2.seamlessClone(sp, dp, mp, (x + bw // 2, y + bh // 2), cv2.NORMAL_CLONE)[PAD:-PAD, PAD:-PAD]


def fill_trama(img, hole, rect, valid):
    """Riempie il buco: luce interpolata dal contorno (membrana di Poisson) + dettaglio della trama del campione."""
    x, y, w, h = rect
    t = img[y:y + h, x:x + w].astype(np.float32)
    detail = 0.75 * (t - cv2.GaussianBlur(t, (0, 0), 3))
    block = np.vstack([np.hstack([detail, detail[:, ::-1]]), np.hstack([detail[::-1], detail[::-1, ::-1]])])
    # il contorno conta solo dove c'è davvero la superficie (non le ombre o i pezzi vicini)
    med = np.median(img[(valid > 0) & (cv2.dilate(hole, disk(10)) > 0)], axis=0).astype(np.uint8)
    dst = img.copy()
    dst[(valid == 0) & (hole == 0)] = med
    flat = dst.copy()
    flat[hole > 0] = med
    base = padded_clone(flat, dst, hole).astype(np.float32)  # gradiente nullo: solo la luce del contorno
    bx, by, bw, bh = cv2.boundingRect(hole)
    reps = (bh // block.shape[0] + 1, bw // block.shape[1] + 1, 1)
    tex = np.zeros_like(base)
    tex[by:by + bh, bx:bx + bw] = np.tile(block, reps)[:bh, :bw]
    out = img.astype(np.float32)
    m = cv2.GaussianBlur((hole > 0).astype(np.float32), (0, 0), 1.5)[..., None]
    out = out * (1 - m) + (base + tex) * m
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


# 1. sagome visibili (unione delle parti di ogni elemento)
P, V = {}, {}
for e in els:
    pm_all = np.zeros((H_IMG, W_IMG), np.uint8)
    v_all = np.zeros((H_IMG, W_IMG), np.uint8)
    for part in e['parti']:
        pm = polymask(part['poly'])
        pm_all |= pm
        v_all |= grabcut(part, pm) if part.get('gc') else pm
    P[e['id']], V[e['id']] = pm_all, v_all

# 2. livelli: la foto finale dentro la sagoma, con ricostruito ciò che arriva dopo e ci sta sopra
children = {e['id']: [] for e in els}
for e in els:
    for p in e.get('on', []):
        if order[p] >= order[e['id']]:
            sys.exit(f"{e['id']} sta sopra {p}, quindi deve arrivare dopo")
        children[p].append(e['id'])

layers = {}
hard = {}
for e in els:
    i = e['id']
    occ = np.zeros((H_IMG, W_IMG), np.uint8)
    for c in children[i]:
        r = byid[c].get('ombra', 0)
        occ |= cv2.dilate(V[c], disk(r)) if r else V[c]
        for poly in byid[c].get('aura', []):  # anche l'ombra del pezzo che arriva dopo
            occ |= polymask(poly)
    occ &= cv2.dilate(P[i], disk(2))
    alpha = cv2.GaussianBlur((V[i] | occ).astype(np.float32) / 255, (0, 0), 0.9)
    if e.get('ombra'):  # l'ombra vicina viaggia con il pezzo
        ring = cv2.GaussianBlur(cv2.dilate(V[i], disk(e['ombra'])).astype(np.float32) / 255, (0, 0), e['ombra'] / 3)
        alpha = np.maximum(alpha, ring)
    others = np.zeros((H_IMG, W_IMG), np.uint8)
    for o in els:
        if o['id'] != i:
            others |= V[o['id']]
    free = cv2.GaussianBlur((cv2.dilate(others, disk(3)) == 0).astype(np.float32), (0, 0), 2)
    for poly in e.get('aura', []):  # ombre e luci che l'arredo porta con sé (mai sopra un altro arredo)
        alpha = np.maximum(alpha, cv2.GaussianBlur(polymask(poly).astype(np.float32) / 255, (0, 0), 9) * free)
    rgb = A8.copy()
    if occ.any():
        sotto = e.get('sotto', {})
        if sotto.get('tipo') == 'trama':
            rgb = fill_trama(A8, occ, sotto['campione'], cv2.erode(V[i] & ~occ, disk(4)))
        else:
            x, y, bw, bh = cv2.boundingRect(cv2.dilate(occ, disk(4)))
            M = 24
            x0, y0, x1, y1 = max(0, x - M), max(0, y - M), min(W_IMG, x + bw + M), min(H_IMG, y + bh + M)
            rgb[y0:y1, x0:x1] = cv2.inpaint(A8[y0:y1, x0:x1], cv2.dilate(occ, disk(3))[y0:y1, x0:x1], 9, cv2.INPAINT_TELEA)
    layers[i] = (rgb, alpha)
    hard[i] = (alpha > 0.02).astype(np.uint8) * 255

# 3. guscio: dove ci sono arredi, i gradienti della stanza vuota con i colori al contorno della finale
U = np.zeros((H_IMG, W_IMG), np.uint8)
for m in hard.values():
    U |= m
U = cv2.dilate(U, disk(4))
shell = padded_clone(B8, A8, U)

# 4. scrittura nel quadro comune
qx, qy, qw, qh = SPEC['quadro']
crop = lambda img: img[qy:qy + qh, qx:qx + qw]
os.makedirs(OUT_LAYERS, exist_ok=True)
jpg = [cv2.IMWRITE_JPEG_QUALITY, 94]
cv2.imwrite(os.path.join(OUT_IMG, 'vuota.jpg'), crop(B8), jpg)
cv2.imwrite(os.path.join(OUT_IMG, 'guscio.jpg'), crop(shell), jpg)
cv2.imwrite(os.path.join(OUT_IMG, 'finale.jpg'), crop(A8), jpg)
for f in os.listdir(OUT_LAYERS):
    if f.endswith('.png'):
        os.remove(os.path.join(OUT_LAYERS, f))

out = []
for e in els:
    i = e['id']
    rgb, alpha = layers[i]
    rgb, alpha = crop(rgb), crop(alpha)
    ys, xs = np.where(alpha > 0.01)
    if not len(xs):
        sys.exit(f'{i}: fuori dal quadro')
    x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
    rgba = np.dstack([rgb[y0:y1, x0:x1], np.clip(alpha[y0:y1, x0:x1] * 255 + 0.5, 0, 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(OUT_LAYERS, f'{i}.png'), rgba, [cv2.IMWRITE_PNG_COMPRESSION, 9])
    out.append({'id': i, 'x': x0, 'y': y0, 'w': x1 - x0, 'h': y1 - y0, **e['a']})

data = {
    'nota': 'Generato da scripts/hero-layers.py: non modificare a mano (modifica scripts/hero-spec.json).',
    'w': qw,
    'h': qh,
    'durata': SPEC['durata'],
    'luce': SPEC['luce'],
    'finale': SPEC['finale'],
    'livelli': out,
}
with open(OUT_DATA, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
    f.write('\n')

if DEBUG:
    os.makedirs(DEBUG, exist_ok=True)
    ov = A8.copy()
    rng = np.random.default_rng(3)
    for e in els:
        c = tuple(int(v) for v in rng.integers(60, 255, 3))
        cnts, _ = cv2.findContours(V[e['id']], cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        cv2.drawContours(ov, cnts, -1, c, 2)
    cv2.imwrite(os.path.join(DEBUG, 'sagome.jpg'), ov)
    cv2.imwrite(os.path.join(DEBUG, 'guscio-intero.jpg'), shell)

print(f'{len(out)} livelli, quadro {qw}×{qh} → src/assets/hero, src/data/hero.json')
