"""
Cuts the woman out of the Package images (料金カード・システム開発カード・実績カード用の切り抜き).

  pip install "rembg[cpu]" opencv-python-headless pymatting
  python scripts/cut-person.py            # all poses
  python scripts/cut-person.py ai bed     # only these

Each pose is segmented on its own region of the source image with BiRefNet
(portrait), which keeps single strands of hair soft instead of cutting them
with a hard edge. The colours along the edge are then re-estimated from her
side only (pymatting), so no background colour (a window, a blue screen)
fringes her hair. The bottom of the region is the waist cut: it sits on the
bottom of the banner. Nothing is faded at the sides, so no corner of her
goes missing; a region edge she touches is placed against the banner edge.
Output: scripts/person-cut/<pose>.png (transparent). Then: npm run banners
"""
import os, sys
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
from pymatting import estimate_foreground_ml

PKG = "public/Package"
OUT = os.environ.get("CUT_OUT", "scripts/person-cut")

# pose: (file, region [x0, y0, x1, y1] in source pixels — y1 is the waist cut)
POSES = {
    "ai":            ("AIのパッケージ.png", (595, 0, 1190, 462)),   # above the card in front of her elbow
    "ec":            ("ECサイトのパッケージ.png", (900, 60, 1374, 630)),
    "android":       ("アンドロイドのパッケージ.png", (570, 0, 1140, 595)),
    "sys1":          ("システムのパッケージ-１.png", (0, 60, 720, 632)),     # her and the laptop (above the desk)
    "sys1-solo":     ("システムのパッケージ-１.png", (0, 60, 372, 640)),     # her alone
    "sys2":          ("システムのパッケージ-２.png", (0, 236, 636, 676)),
    "call":          ("スマホアプリ開発まるごとサポート.png", (625, 30, 1170, 640)),
    "strategy":      ("ホームページのパッケージ１.png", (945, 0, 1671, 900)),
    "thinking":      ("ホームページのパッケージ２.png", (1060, 0, 1671, 560)),   # above the laptop and the flowers
    "floral":        ("ホームページのパッケージ３.png", (1060, 0, 1671, 555)),   # above the flowers, the mug and the laptop
    "blazer":        ("ランディングページのパッケージ１.png", (0, 0, 735, 941)),
    "cardigan":      ("ランディングページのパッケージ２.png", (836, 0, 1671, 640)),   # above the flowers   # her and the monitor
    "cardigan-solo": ("ランディングページのパッケージ２.png", (1215, 0, 1671, 600)),   # above the flowers
    "pinkjacket":    ("ワードプレスのパッケージ１-1.png", (972, 0, 1510, 540)),   # her and the laptop lid, above the cards
    "blueshirt":     ("ワードプレスのパッケージ１.png", (900, 0, 1671, 565)),   # her and the laptop lid, above the card and the plant
    "bed":           ("ワードプレスのパッケージ２.png", (500, 240, 1536, 845)),   # all of her, the laptop, the cat (above the blanket)
}
# things that belong to her scene but are not a person (the laptop / monitor she uses), source pixels
INCLUDE = {
    "ai": [[(995, 372), (1190, 352), (1190, 462), (980, 462)]],
    "pinkjacket": [[(978, 417), (1128, 414), (1142, 450), (1146, 540), (978, 540)]],    # the laptop lid in front of her
    "blueshirt": [[(905, 447), (1195, 450), (1215, 500), (1240, 565), (905, 565)]],
    "bed": [[(515, 648), (865, 652), (890, 700), (915, 845), (575, 845)]],
    "sys2": [[(400, 512), (629, 507), (619, 676), (378, 676)]],
    "cardigan": [
        [(840, 284), (1282, 294), (1290, 616), (840, 692)],
        [(1000, 640), (1130, 640), (1130, 688), (1236, 688), (1236, 776), (940, 776), (960, 728), (1000, 724)],
        [(1180, 700), (1360, 690), (1370, 776), (1180, 776)],
    ],
    "sys1": [[(446, 424), (712, 411), (673, 556), (662, 628), (600, 652), (560, 662), (230, 662), (232, 624), (300, 620), (399, 614), (401, 515)]],
}
# shapes to take out (another person, a badge, a card next to her), source pixels
EXCLUDE = {
    "sys1": [
        [(396, 60), (720, 60), (720, 411), (446, 424), (401, 515), (399, 560), (346, 562), (337, 500), (343, 440), (358, 382), (377, 330), (391, 282), (396, 200)],
        [(712, 395), (720, 395), (720, 600), (668, 600), (673, 556)],
        [(690, 540), (720, 540), (720, 662), (668, 662)],                                 # the card corner beside the laptop
    ],
    "sys2": [[(362, 236), (612, 236), (612, 448), (362, 448)], [(512, 400), (636, 400), (636, 502), (512, 502)]],
    "strategy": [[(1460 + int(175 * np.cos(t)), 242 + int(150 * np.sin(t))) for t in np.linspace(0, 2 * np.pi, 48)]],   # the round badge
    "android": [[(538 + int(68 * np.cos(t)), 522 + int(68 * np.sin(t))) for t in np.linspace(0, 2 * np.pi, 40)]],   # the round icon
}
# drop plant leaves (green) next to her
NO_GREEN = {"blueshirt": (1540, 420, 1671, 565), "call": (940, 520, 1170, 640)}   # where to look, source pixels
# paint out glowing light streaks drawn over her (magenta/violet, bright, saturated): region in source pixels
NO_GLOW = {"strategy": (1150, 480, 1671, 941), "blazer": (0, 700, 735, 941)}
# rectangles painted over from their surroundings first (a card over the laptop corner, logos), source pixels
INPAINT = {
    "sys1": [(566, 552, 690, 664), (536, 486, 582, 534)],
    "ai": [(1070, 440, 1130, 505)],
    "bed": [(688, 732, 768, 818)],     # the logo on the laptop
    "blueshirt": [(860, 415, 965, 472)],     # text over the corner of the laptop lid
    "pinkjacket": [(930, 395, 1062, 434), (930, 415, 985, 540)],
}

sess = None

def cut(key):
    global sess
    f, (x0, y0, x1, y1) = POSES[key]
    path = os.path.join(PKG, f)
    if not os.path.exists(path):
        print(key, "skipped (no source)"); return
    im = np.array(Image.open(path).convert("RGB"))
    H, W = im.shape[:2]
    x1, y1 = min(x1, W), min(y1, H)
    crop = im[y0:y1, x0:x1].copy()
    h, w = crop.shape[:2]
    for ix0, iy0, ix1, iy1 in INPAINT.get(key, []):
        m = np.zeros((h, w), np.uint8)
        m[max(0, iy0 - y0):iy1 - y0, max(0, ix0 - x0):ix1 - x0] = 255
        crop = cv2.inpaint(crop, m, 15, cv2.INPAINT_TELEA)
    if key in NO_GLOW:
        gx0, gy0, gx1, gy1 = NO_GLOW[key]
        hsv = cv2.cvtColor(crop, cv2.COLOR_RGB2HSV)
        area = np.zeros((h, w), bool); area[max(0, gy0 - y0):gy1 - y0, max(0, gx0 - x0):gx1 - x0] = True
        glow = area & (((hsv[..., 0] > 115) & (hsv[..., 0] < 175) & (hsv[..., 1] > 70) & (hsv[..., 2] > 150)) | ((hsv[..., 0] > 85) & (hsv[..., 0] < 115) & (hsv[..., 1] > 120) & (hsv[..., 2] > 200)))
        m = cv2.dilate(glow.astype(np.uint8) * 255, np.ones((5, 5), np.uint8), iterations=2)
        crop = cv2.inpaint(crop, m, 9, cv2.INPAINT_TELEA)
    sess = sess or new_session("birefnet-portrait")
    alpha = np.array(remove(Image.fromarray(crop), session=sess, only_mask=True, post_process_mask=False)).astype(np.float32)

    def poly_mask(poly):
        m = np.zeros((h, w), np.uint8)
        cv2.fillPoly(m, [np.array([(px - x0, py - y0) for px, py in poly], np.int32)], 255, lineType=cv2.LINE_AA)
        return m.astype(np.float32)
    for poly in EXCLUDE.get(key, []):
        alpha = np.minimum(alpha, 255 - poly_mask(poly))
    for poly in INCLUDE.get(key, []):
        alpha = np.maximum(alpha, poly_mask(poly))
    if key in NO_GREEN:
        hsv = cv2.cvtColor(crop, cv2.COLOR_RGB2HSV)
        gx0, gy0, gx1, gy1 = NO_GREEN[key]
        area = np.zeros((h, w), bool); area[max(0, gy0 - y0):gy1 - y0, max(0, gx0 - x0):gx1 - x0] = True
        green = (area & (hsv[..., 0] > 30) & (hsv[..., 0] < 90) & (hsv[..., 1] > 80)).astype(np.uint8)
        green = cv2.dilate(cv2.morphologyEx(green, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)), np.ones((7, 7), np.uint8))
        alpha[green > 0] = 0
    alpha[alpha < 12] = 0

    # keep her (the largest piece) and what touches it; drop icons, reflections, other bits
    solid = (alpha > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid, 8)
    if n > 1:
        big = st[1:, cv2.CC_STAT_AREA].max()
        keep = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= big * 0.04])
        near = cv2.dilate(keep.astype(np.uint8), np.ones((25, 25), np.uint8)) > 0   # her soft hair around the core
        alpha = np.where(near, alpha, 0)
    # fill small enclosed holes (a hand over a phone, gaps in the hair); a gap between arm and body stays
    solid = (alpha > 128).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - solid, 4)
    for i in range(1, n):
        x, y, bw, bh, area = st[i]
        if not (x == 0 or y == 0 or x + bw >= w or y + bh >= h) and area < solid.sum() * 0.01:
            alpha[lab == i] = 255

    # solid inside: sheer sleeves and pale fabric come out half see-through; keep only the outer
    # edge soft (single hairs stay fine because they are thinner than the erosion)
    body = (alpha > 40).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(1 - body, 4)
    for i in range(1, n):
        x, y, bw, bh, area = st[i]
        if not (x == 0 or y == 0 or x + bw >= w or y + bh >= h) and area < body.sum() * 0.01:
            body[lab == i] = 1
    core = cv2.erode(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    alpha = np.maximum(alpha, cv2.GaussianBlur(core.astype(np.float32) * 255, (0, 0), 2))

    # her own colours along the soft edge (no background colour in the hair)
    a = alpha / 255.0
    fg = estimate_foreground_ml(crop.astype(np.float64) / 255.0, a)
    rgb = np.clip(fg * 255, 0, 255).astype(np.uint8)
    rgba = np.dstack([rgb, alpha.astype(np.uint8)])
    ys, xs = np.where(rgba[..., 3] > 8)
    rgba = rgba[ys.min():, xs.min():xs.max() + 1]   # keep the bottom row: it is the waist cut
    Image.fromarray(rgba).save(f"{OUT}/{key}.png")
    print(key, rgba.shape[1], "x", rgba.shape[0], flush=True)

for k in sys.argv[1:] or POSES:
    cut(k)
