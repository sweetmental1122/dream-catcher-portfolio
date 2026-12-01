"""
トップの写真（左半分の枠に入る画像）を作ります。
  pip install opencv-python-headless pillow
  python scripts/make-hero-photo.py
public/Collaborative Coding in a Modern Office.png → public/images/hero/hero-photo.webp

右上の手書きの文字を消し（inpaint）、ノートPCのロゴをぼかします。
"""
import cv2, numpy as np
from PIL import Image

src = cv2.imdecode(np.fromfile("public/Collaborative Coding in a Modern Office.png", np.uint8), cv2.IMREAD_COLOR)
H, W = src.shape[:2]
sx, sy = W / 1536, H / 1024

# handwritten line, smiley and pink stroke at the top right
x0, y0, x1, y1 = int(1150 * sx), int(30 * sy), int(1510 * sx), int(185 * sy)
hsv = cv2.cvtColor(src, cv2.COLOR_BGR2HSV)
white = (hsv[..., 2] > 200) & (hsv[..., 1] < 70)
pink = (hsv[..., 0] > 125) & (hsv[..., 1] > 50) & (hsv[..., 2] > 140)
mask = np.zeros((H, W), np.uint8)
area = np.zeros_like(mask); area[y0:y1, x0:x1] = 1
mask[(white | pink) & (area > 0)] = 255
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)
img = cv2.inpaint(src, mask, 11, cv2.INPAINT_TELEA)
# soften what is left of the strokes into the bokeh
reg = img[y0:y1, x0:x1]
img[y0:y1, x0:x1] = cv2.GaussianBlur(reg, (0, 0), 4)

# laptop logo
lx0, ly0, lx1, ly1 = int(915 * sx), int(625 * sy), int(990 * sx), int(730 * sy)
part = img[ly0:ly1, lx0:lx1]
gray = cv2.cvtColor(part, cv2.COLOR_BGR2GRAY)
lm = (gray < np.median(gray) - 18).astype(np.uint8) * 255
lm = cv2.dilate(lm, np.ones((5, 5), np.uint8), iterations=2)
img[ly0:ly1, lx0:lx1] = cv2.inpaint(part, lm, 9, cv2.INPAINT_TELEA)

Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)).save("public/images/hero/hero-photo.webp", quality=88)
print("public/images/hero/hero-photo.webp", W, "x", H)

# ── wide version for the full-screen desktop hero ─────────────────────────────
# A wide screen would blow the 3:2 photo up until she fills it. Put the photo on a
# larger canvas (room above, below and to the right, filled with its own blurred
# light fading to navy) so she shows at about two thirds of the screen height.
TOP, BOT, LEFT = int(H * 0.11), int(H * 0.15), 0
HC = H + TOP + BOT
WC = int(HC * 2.02)
RIGHT = WC - W - LEFT
# to the right: only the window side of the photo (no person), mirrored back and forth
win = img[:, int(W * 0.66):]
tiles = []
while sum(t.shape[1] for t in tiles) < RIGHT:
    tiles.append(win[:, ::-1] if len(tiles) % 2 == 0 else win)
row = np.concatenate([img] + tiles, axis=1)[:, :W + RIGHT]
field = cv2.copyMakeBorder(row, TOP, BOT, LEFT, 0, cv2.BORDER_REFLECT)
small = cv2.resize(field, (WC // 8, HC // 8), interpolation=cv2.INTER_AREA)
field = cv2.resize(cv2.GaussianBlur(small, (0, 0), 6), (WC, HC), interpolation=cv2.INTER_CUBIC).astype(np.float32)
navy = np.array((68, 30, 10), np.float32)
x = np.arange(WC)[None, :, None]; y = np.arange(HC)[:, None, None]
tn = np.clip((x - LEFT - W * 0.8) / (WC - LEFT - W * 0.8), 0, 1) * 0.7 + np.clip((y - (TOP + H * 0.85)) / (BOT + H * 0.15), 0, 1) * 0.8
tn = np.clip(tn, 0, 0.9)
canvas = field * (1 - tn) + navy * tn
# the photo, feathered into the field on its top, right and bottom edges
m = np.ones((H, W), np.float32)
ft, fr, fb = int(H * 0.12), int(W * 0.2), int(H * 0.2)
m[:ft] *= np.linspace(0, 1, ft)[:, None] ** 1.5
m[-fb:] *= np.linspace(1, 0, fb)[:, None] ** 1.5
m[:, -fr:] *= np.linspace(1, 0, fr)[None, :] ** 1.5
m = m[..., None]
canvas[TOP:TOP + H, LEFT:LEFT + W] = img * m + canvas[TOP:TOP + H, LEFT:LEFT + W] * (1 - m)
wide = canvas.astype(np.uint8)
Image.fromarray(cv2.cvtColor(wide, cv2.COLOR_BGR2RGB)).save("public/images/hero/hero-bg.webp", quality=86)
print("public/images/hero/hero-bg.webp", wide.shape[1], "x", wide.shape[0])
