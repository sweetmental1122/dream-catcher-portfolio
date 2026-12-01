"""
トップのフルスクリーン背景（文字・カードを消した、女性とPCだけの画像）を作ります。
  pip install "rembg[cpu]" opencv-python-headless
  python scripts/make-hero-bg.py
public/Webシステムサンプル画像.png → public/images/hero/hero-bg.webp

1. 見出し・アイコン・吹き出しの文字を消す（inpaint）
2. 背景（オフィス）をぼかし、女性は切り抜いてくっきり重ねる（肩まで全部見えるように）
3. 右側（モニター）はくっきりのまま。左右・下に余白を足して、文字を置く場所を作る
"""
import cv2, numpy as np
from PIL import Image
from rembg import remove, new_session

src = cv2.imdecode(np.fromfile("public/Webシステムサンプル画像.png", np.uint8), cv2.IMREAD_COLOR)
img = src[0:575].copy()                      # everything above the cards
H0, W0 = img.shape[:2]

# ── 1. text mask ──────────────────────────────────────────────
hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
white = (hsv[..., 2] > 228) & (hsv[..., 1] < 40)
vivid = (hsv[..., 1] > 110) & (hsv[..., 2] > 120)
mask = np.zeros((H0, W0), np.uint8)
left = np.zeros_like(mask); left[:, :735] = 1          # headline column
mask[(white | vivid) & (left > 0)] = 255
bubble = np.zeros_like(mask); bubble[25:210, 1150:1515] = 1   # speech bubble and arrow, top right
pink = (hsv[..., 0] > 135) & (hsv[..., 1] > 60) & (hsv[..., 2] > 150)
mask[((white | pink) & (bubble > 0))] = 255
mask = cv2.dilate(mask, np.ones((7, 7), np.uint8), iterations=2)
clean = cv2.inpaint(img, mask, 9, cv2.INPAINT_TELEA)
# laptop logo
clean[515:575, 1320:1400] = cv2.GaussianBlur(clean[515:575, 1320:1400], (0, 0), 9)

# ── 2. woman sharp over a blurred office ───────────────────────
sess = new_session("u2net_human_seg")
pm = np.array(remove(Image.fromarray(cv2.cvtColor(clean, cv2.COLOR_BGR2RGB)), session=sess, only_mask=True, post_process_mask=True))
n, lab, st, _ = cv2.connectedComponentsWithStats((pm > 100).astype(np.uint8), 8)
k = 1 + int(np.argmax(st[1:, 4]))
pm = np.where(lab == k, pm, 0)
pm = cv2.GaussianBlur(pm, (0, 0), 1.5).astype(np.float32) / 255
sharp_right = np.clip((np.arange(W0) - 1000) / 160, 0, 1)[None, :]   # monitors stay sharp
keep = np.maximum(pm, sharp_right)[..., None]
blurred = cv2.GaussianBlur(clean, (0, 0), 14)
img = (clean * keep + blurred * (1 - keep)).astype(np.uint8)

# ── 3. canvas: room on the left, the copy on the right, extra below ──
H = 900
s = H / H0
big = cv2.resize(img, (round(W0 * s), H), interpolation=cv2.INTER_LANCZOS4)
g = cv2.GaussianBlur(big, (0, 0), 1.2); big = cv2.addWeighted(big, 1.5, g, -0.5, 0)
crop_x = round(330 * s)                       # start a little left of her hair
big = big[:, crop_x:]
bw = big.shape[1]; PADL = 260; W = 2740
# fill around the photo: a soft colour field from its own edges (no stretched streaks)
H2 = H + 340
def field(part, w, h):
    small = cv2.resize(part, (3, 4), interpolation=cv2.INTER_AREA)
    return cv2.GaussianBlur(cv2.resize(small, (w, h), interpolation=cv2.INTER_CUBIC), (0, 0), 60)
canvas = np.zeros((H2, W, 3), np.uint8)
canvas[:] = field(cv2.copyMakeBorder(big, 0, 0, PADL, W - PADL - bw, cv2.BORDER_REPLICATE), W, H2)
navy = np.array([56, 22, 7], np.float32)          # BGR #071638, the hero's own colour
yfade = np.clip((np.arange(H2) - (H - 260)) / 420, 0, 1)[:, None, None]
canvas = (canvas * (1 - yfade) + navy * yfade).astype(np.uint8)
x = np.arange(W); y = np.arange(H2)
mx = np.clip((x - PADL) / 160, 0, 1) * np.clip((PADL + bw - x) / 380, 0, 1)
my = np.clip((H - y) / 180, 0, 1)
m = (my[:, None] * mx[None, :]).astype(np.float32)[..., None]
placed = np.zeros_like(canvas); placed[:H, PADL:PADL + bw] = big
canvas = (canvas * (1 - m) + placed * m).astype(np.uint8)
Image.fromarray(cv2.cvtColor(canvas, cv2.COLOR_BGR2RGB)).save("public/images/hero/hero-bg.webp", quality=84)
print("public/images/hero/hero-bg.webp", canvas.shape[1], "x", canvas.shape[0])

# ── 4. the framed photo for the left half of the hero (desktop): her and the code screen ──
photo = canvas[:H, 300:1560]
Image.fromarray(cv2.cvtColor(photo, cv2.COLOR_BGR2RGB)).save("public/images/hero/hero-photo.webp", quality=86)
print("public/images/hero/hero-photo.webp", photo.shape[1], "x", photo.shape[0])
