"""
料金カードの背景：public/Package/<カテゴリ>/ の画像から、見出し・説明文・カード型の飾り
（チェックリスト、アイコンカード、吹き出し、手書きの添え書きなど）を取り除き、その部分を
周りの景色で描き直して（LaMa inpainting）、1600×900 の背景 scripts/scene/<slug>.png にします。
その上に scripts/add-card-text.mjs が、料金表の内容に合わせた見出しとカードを描きます（npm run banners で両方）。

  pip install simple-lama-inpainting "rembg[cpu]" opencv-python-headless
  python scripts/make-service-images.py            # all
  python scripts/make-service-images.py nextjs     # only these cards

Things that belong to the room stay as they are: posters and notes on the wall,
book spines, mugs, the big display she presents on, the TV.
The woman is found first (BiRefNet) and never painted over, even where a
rectangle below touches her hair or arm.
"""
import os, sys
import numpy as np, cv2
from PIL import Image
from rembg import remove, new_session
from simple_lama_inpainting import SimpleLama

PKG = "public/Package/"
OUT = "scripts/scene/"   # the clean scenes; scripts/add-card-text.mjs then adds the headline and cards

# image: (crop [x0, y0, x1, y1] or None, [rectangles to remove, source pixels])
IMAGES = {
    "AI/AI１.png": (None, [
        (80, 40, 400, 287), (47, 473, 313, 813),                 # handwriting, checklist (left)
        (707, 20, 1347, 427), (1347, 7, 1647, 220),              # headline + text, round badge
        (1120, 260, 1672, 513),                                  # floating icons, robot, globe
        (673, 507, 1613, 720), (687, 747, 1627, 907),            # cards, steps
    ]),
    "AI/AI２.png": (None, [
        (73, 53, 427, 333), (27, 360, 340, 773),
        (820, 7, 1373, 460), (1373, 40, 1653, 253),
        (1353, 300, 1653, 813), (1077, 413, 1353, 813), (1057, 413, 1080, 540),
    ]),
    "AI/AI３.png": (None, [
        (53, 25, 525, 493),
        (807, 127, 1200, 380), (1207, 140, 1627, 447), (1080, 413, 1273, 540),
        (887, 473, 1080, 700), (1333, 473, 1587, 607), (1067, 667, 1640, 840),
    ]),
    "AI/AI４.png": (None, [
        (40, 53, 533, 495), (840, 33, 1067, 293), (1133, 60, 1507, 533),
        (1233, 553, 1360, 700), (1313, 747, 1640, 893),
    ]),
    "APP/モバイル１.png": (None, [
        (67, 53, 520, 500), (60, 440, 390, 535, "force"), (787, 60, 993, 240), (970, 120, 1267, 653),
        (1293, 87, 1633, 587), (1240, 640, 1527, 800),
    ]),
    "APP/モバイル２.png": (None, [
        (40, 27, 507, 447), (60, 467, 413, 853), (853, 27, 1213, 200), (1387, 487, 1647, 727),
    ]),
    "APP/モバイル３.png": (None, [
        (27, 20, 347, 453), (33, 667, 327, 853),
        (733, 7, 1667, 707), (840, 713, 1453, 840), (1360, 813, 1660, 933),
    ]),
    "EC-Shopify/EC１.png": ((100, 0, 1599, 843), [   # the pink band along the bottom is cropped off
        (33, 20, 800, 460), (73, 467, 747, 660), (53, 667, 487, 820),
        (1120, 53, 1480, 260), (1480, 120, 1667, 313), (1360, 667, 1640, 827),
    ]),
    "EC-Shopify/EC２.png": (None, [
        (67, 27, 760, 493), (60, 513, 653, 687), (33, 713, 373, 873),
        (1120, 27, 1447, 200), (1447, 67, 1660, 273), (1413, 280, 1640, 513), (1533, 567, 1653, 653),
    ]),
    "EC-Shopify/EC３.png": (None, [
        (67, 27, 727, 460), (60, 480, 653, 653), (73, 687, 327, 880),
        (873, 87, 1120, 253), (1107, 207, 1373, 633), (1407, 113, 1667, 387),
    ]),
    "system/システム開発１.png": ((136, 0, 1535, 787), [   # the step bar along the bottom is cropped off
        (0, 7, 667, 420), (513, 0, 1187, 173), (1187, 7, 1672, 600), (960, 187, 1280, 440),
        (20, 413, 480, 600), (907, 567, 1333, 740, "force"), (1227, 707, 1672, 787),
    ]),
    "system/システム開発２.png": (None, [
        (40, 40, 533, 413), (53, 587, 460, 893), (1347, 740, 1647, 907),
    ]),
    "system/システム開発３.png": (None, []),   # no headline or cards
    "web/HP,LP.png": (None, [(53, 20, 747, 413), (53, 427, 700, 593), (80, 620, 480, 767)]),
    "web/Web制作.png": (None, [(53, 27, 747, 407), (53, 440, 713, 587), (40, 600, 493, 727), (1200, 460, 1672, 690)]),
    "web/WordPress制作.png": (None, [(60, 27, 747, 413), (53, 433, 707, 587), (53, 593, 493, 767)]),
}

# card: (image, crop) — a picture used by two cards is cropped closer to her on the second one
# (crop in source pixels, 16:9; None = the whole picture, or the picture's own crop above)
CARDS = {
    "wordpress": ("web/WordPress制作.png", None),
    "seo-lp": ("web/HP,LP.png", None),
    "shopify": ("EC-Shopify/EC１.png", None),
    "framer": ("web/Web制作.png", None),
    "vue-ai-site": ("EC-Shopify/EC３.png", None),
    "makeshop": ("EC-Shopify/EC２.png", None),
    "nextjs": ("system/システム開発１.png", None),
    "mobile-app": ("APP/モバイル１.png", None),
    "matching": ("APP/モバイル３.png", None),
    "salesforce-kintone": ("system/システム開発２.png", None),
    "desktop-app": ("APP/モバイル２.png", None),
    "rag-chatbot": ("AI/AI３.png", None),
    "llm-app": ("AI/AI４.png", None),
    "mail-bot": ("AI/AI２.png", None),
    "realestate-notify": ("system/システム開発３.png", None),
    "scraping": ("AI/AI２.png", (150, 120, 1250, 739)),
    "ai-consulting": ("AI/AI１.png", (0, 64, 1556, 939)),
    "security": ("system/システム開発２.png", (0, 0, 1250, 703)),
    "server-migration": ("system/システム開発１.png", (380, 110, 1420, 695)),
    "debug-review": ("web/Web制作.png", (0, 100, 1160, 753)),
    "devops": ("APP/モバイル２.png", (0, 0, 1140, 641)),
}

_seg = _lama = None

def her_alpha(img):
    """The woman (the biggest person in the picture) as a soft 0–255 mask."""
    global _seg
    _seg = _seg or new_session("birefnet-portrait")
    a = np.array(remove(Image.fromarray(img), session=_seg, only_mask=True, post_process_mask=False))
    solid = (a > 100).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(solid, 8)
    if n > 1:
        keep = (lab == 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
        a = np.where(cv2.dilate(keep, np.ones((25, 25), np.uint8)) > 0, a, 0)
    return a

def her_mask(alpha):
    return cv2.dilate((alpha > 100).astype(np.uint8), np.ones((7, 7), np.uint8)) > 0

def clean(name):
    global _lama
    crop, rects = IMAGES[name]
    img = np.array(Image.open(PKG + name).convert("RGB"))
    alpha = her_alpha(img)
    if not rects:
        out = img
    else:
        h, w = img.shape[:2]
        m = np.zeros((h, w), np.uint8)
        force = np.zeros((h, w), np.uint8)
        for r in rects:
            x0, y0, x1, y1 = r[:4]
            M = 14                                   # a margin: no stroke ends or shadows left behind
            m[max(0, y0 - M):min(h, y1 + M), max(0, x0 - M):min(w, x1 + M)] = 255
            if len(r) > 4:                           # "force": text written across her
                force[max(0, y0):min(h, y1), max(0, x0):min(w, x1)] = 255
        m[her_mask(alpha) & (force == 0)] = 0
        # LaMa fills large areas far better at half size (the hole is smaller than its view);
        # the fill is scaled back up and used only inside the mask
        _lama = _lama or SimpleLama()
        sw, sh = w // 2, h // 2
        small = cv2.resize(img, (sw, sh), interpolation=cv2.INTER_AREA)
        ms = (cv2.resize(m, (sw, sh), interpolation=cv2.INTER_AREA) > 0).astype(np.uint8) * 255
        ms = cv2.dilate(ms, np.ones((3, 3), np.uint8))
        fill = np.array(_lama(Image.fromarray(small), Image.fromarray(ms)))[:sh, :sw]
        fill = cv2.resize(fill, (w, h), interpolation=cv2.INTER_CUBIC).astype(np.float32)
        k = cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), 2)[..., None]
        out = (fill * k + img * (1 - k)).clip(0, 255).astype(np.uint8)
    return np.dstack([out, alpha])   # RGB + her mask (add-card-text.mjs puts her back on top)

os.makedirs(OUT, exist_ok=True)
only = sys.argv[1:]
cache = {}
for slug, (name, crop) in CARDS.items():
    if only and slug not in only:
        continue
    if name not in cache:
        cache[name] = clean(name)
    x0, y0, x1, y1 = crop or IMAGES[name][0] or (0, 0, *cache[name].shape[1::-1])
    part = cache[name][y0:y1, x0:x1]
    Image.fromarray(part[..., :3]).resize((1600, 900), Image.LANCZOS).save(OUT + slug + ".png")
    Image.fromarray(part[..., 3]).resize((1600, 900), Image.LANCZOS).save(OUT + slug + ".her.png")
    print("card", slug, name, crop or "", flush=True)
