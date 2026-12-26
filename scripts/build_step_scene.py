"""Build the living hero's data files from the two STEP landscapes.

Run from the repo root after changing either landscape:  python scripts/build_step_scene.py
Needs opencv-python, numpy and Pillow. Coordinates are in pixels of the 2022 x 778 artwork.

The pictures are stored as data URLs because WebGL may not read image files
from a page opened directly from disk.
"""
import base64, io, sys
import cv2, numpy as np
from PIL import Image

BACK = "Google STEP/zz_Backend/"
W, H = 2022, 778
load = lambda name: cv2.cvtColor(np.array(Image.open(BACK + name).convert("RGB")), cv2.COLOR_RGB2BGR)
day, night = load("step-sunrise.webp"), load("step-moonlight.webp")
blank = lambda: np.zeros((H, W), np.float32)
blur = lambda m, s: cv2.GaussianBlur(m, (0, 0), s)


def blob(m, x, y, rx, ry, value=1.0):
    layer = blank()
    cv2.ellipse(layer, (x, y), (rx, ry), 0, 0, 360, value, -1)
    np.maximum(m, layer, out=m)


def poly(points, value=1.0):
    layer = blank()
    cv2.fillPoly(layer, [np.array(points, np.int32)], value)
    return layer


gray_day = cv2.cvtColor(day, cv2.COLOR_BGR2GRAY)
gray_night = cv2.cvtColor(night, cv2.COLOR_BGR2GRAY)

# The hiker, cut out with GrabCut.
grab = np.full((H, W), cv2.GC_BGD, np.uint8)
grab[306:622, 1402:1522] = cv2.GC_PR_BGD
cv2.rectangle(grab, (1428, 355), (1502, 560), cv2.GC_PR_FGD, -1)
cv2.rectangle(grab, (1442, 372), (1488, 455), cv2.GC_FGD, -1)
cv2.ellipse(grab, (1462, 328), (13, 14), 0, 0, 360, cv2.GC_FGD, -1)
cv2.rectangle(grab, (1434, 480), (1450, 570), cv2.GC_FGD, -1)
cv2.rectangle(grab, (1476, 480), (1492, 570), cv2.GC_FGD, -1)
cv2.grabCut(day, grab, None, np.zeros((1, 65)), np.zeros((1, 65)), 6, cv2.GC_INIT_WITH_MASK)
hiker = np.isin(grab, (cv2.GC_FGD, cv2.GC_PR_FGD)).astype(np.float32)

# Sky: above the ridge line and not covered by dark foliage.
ridge = [(x + 622, y) for x, y in [
    (240, 215), (320, 198), (365, 188), (395, 183), (430, 195), (475, 175), (530, 195), (560, 183), (600, 163),
    (650, 148), (690, 122), (722, 99), (760, 122), (800, 134), (840, 163), (880, 184), (910, 200), (940, 199),
    (990, 226), (1030, 221), (1070, 238), (1100, 233), (1130, 215), (1180, 233), (1270, 232), (1400, 238)]]
sky = poly([(830, 0)] + [(830, 215)] + ridge + [(W, 0)])
foliage = cv2.dilate((gray_day < 95).astype(np.uint8), np.ones((3, 3))).astype(np.float32)
sky *= 1 - foliage
sky = blur(sky, 1.6)

# How much each place sways. Soft edges carry a little of the background along.
sway = blank()
right = foliage * poly([(1700, 0), (W, 0), (W, 420), (1780, 420), (1720, 230)])
reach = np.clip((1985 - np.arange(W, dtype=np.float32)) / 230, 0, 1)[None, :] ** .8
sway = np.maximum(sway, blur(cv2.dilate(right, np.ones((13, 13))), 7) * reach)
sprig = blank(); blob(sprig, 1945, 482, 50, 30); sway = np.maximum(sway, blur(sprig, 10) * .55)
hair = blank()
for x, y, r, v in [(1440, 350, 9, .35), (1428, 360, 11, .6), (1417, 372, 12, .95), (1410, 380, 11, 1.0)]:
    blob(hair, x, y, r + 4, r, v)
sway = np.maximum(sway, blur(hair, 4))
flowers = blank()
for x, y, rx, ry in [(1020, 640, 55, 55), (975, 730, 60, 40), (1050, 715, 45, 40), (1106, 675, 24, 40), (1285, 672, 28, 32),
                     (1310, 725, 24, 14), (1500, 705, 60, 38), (1575, 685, 24, 24), (1770, 612, 45, 30), (1740, 640, 45, 25), (1895, 605, 45, 24)]:
    blob(flowers, x, y, rx, ry)
sway = np.maximum(sway, blur(flowers, 13) * .8)
trees = blank()
for x, y, rx, ry, v in [(1047, 395, 30, 45, .5), (1142, 505, 24, 38, .45), (937, 320, 28, 40, .4), (1282, 555, 16, 26, .4),
                        (1244, 580, 14, 24, .35), (1828, 440, 22, 38, .45), (1925, 375, 26, 40, .45), (1675, 540, 15, 24, .35),
                        (1720, 532, 14, 24, .35), (890, 80, 60, 70, .3), (900, 190, 55, 50, .3)]:
    blob(trees, x, y, rx, ry, v)
sway = np.maximum(sway, blur(trees, 13))
trunk = poly([(1965, 0), (W, 0), (W, 620), (1925, 620)])
sway *= 1 - blur(trunk, 8) * .85

# Clouds and valley mist that may drift. Keep them away from ridges and people.
drift = blank()
for x, y, rx, ry in [(1010, 40, 105, 26), (1080, 62, 60, 16), (1130, 12, 60, 14), (1200, 105, 215, 30), (1000, 118, 110, 24),
                     (1360, 46, 60, 18), (1455, 44, 70, 14), (1590, 165, 110, 18), (1000, 150, 95, 18), (1850, 200, 70, 16)]:
    blob(drift, x, y, rx, ry)
drift = blur(drift, 12) * sky
mist = blank()
for x, y, rx, ry in [(1190, 305, 100, 18), (1290, 325, 90, 16), (1370, 332, 60, 13), (1100, 380, 80, 22), (1210, 415, 130, 20),
                     (1740, 330, 105, 20), (1650, 345, 60, 14), (1700, 455, 80, 16), (1580, 350, 60, 14)]:
    blob(mist, x, y, rx, ry)
drift = np.maximum(drift, blur(mist, 9))
drift *= 1 - blur(cv2.dilate(hiker, np.ones((9, 9))), 4)

# Distance along the trail, so light can travel up the path.
trail = np.zeros((H, W), np.float32)
off = lambda pts: [(x + 622, y + 378) for x, y in pts]
paths = [off([(612, 167), (640, 163), (655, 153), (690, 149), (716, 141), (700, 134), (704, 127), (735, 121), (749, 112), (735, 102), (700, 96), (671, 90), (666, 80), (636, 72)]),
         off([(690, 168), (735, 170), (755, 177), (810, 183)]), off([(1050, 101), (1000, 96), (960, 91), (900, 82)])]
for path in paths:
    pts = np.array(path, np.float32); seg = np.linalg.norm(np.diff(pts, axis=0), axis=1); total = seg.sum(); done = 0
    for a, b, length in zip(pts[:-1], pts[1:], seg):
        for s in np.linspace(0, 1, int(length) + 1):
            x, y = a + (b - a) * s
            cv2.circle(trail, (int(x), int(y)), 7, float(.12 + .88 * (done + s * length) / total), -1)
        done += length

# Painted stars, found as small bright spots, then the meteor and birds painted out.
top = cv2.morphologyEx(gray_night, cv2.MORPH_TOPHAT, np.ones((9, 9), np.uint8)).astype(np.float32)
stars = np.clip((top - 38) / 90, 0, 1) * (sky > .9)
stars[60:240, 1222:] *= (np.arange(1222, W) > 1700)[None, :]
stars[30:85, 1210:1325] = 0
stars[:, 1590:1720] = 0
stars[95:240, 900:1230] = 0
stars[190:] = 0
stars = blur(cv2.dilate(stars, np.ones((3, 3))), 1.2)


def paint_out(img, boxes, dark):
    mask = np.zeros((H, W), np.uint8)
    for x0, y0, x1, y1 in boxes:
        part = cv2.cvtColor(img[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.float32)
        base = cv2.medianBlur(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), 31)[y0:y1, x0:x1].astype(np.float32)
        mask[y0:y1, x0:x1] = ((base - part if dark else part - base) > 4).astype(np.uint8) * 255
    clean = cv2.inpaint(img, cv2.dilate(mask, np.ones((9, 9))), 7, cv2.INPAINT_TELEA)
    # Melt what is left of the shape into the sky around it.
    soft = blur(cv2.dilate(mask, np.ones((11, 11))).astype(np.float32) / 255, 4)[..., None]
    return (clean * (1 - soft) + cv2.GaussianBlur(clean, (0, 0), 11) * soft).astype(np.uint8)


birds = [(1448, 84, 1560, 140)]
day = paint_out(day, birds, True)
night = paint_out(paint_out(night, birds, True), [(1215, 28, 1325, 80)], False)

# Depth for the pointer parallax. The hiker and rocks also hide the mist behind them.
depth = np.full((H, W), .12, np.float32)
depth[sky > .5] = 0
depth = np.maximum(depth, poly([(600, 300), (930, 280), (1200, 330), (1420, 420), (W, 330), (W, H), (600, H)], .3))
depth = np.maximum(depth, poly([(0, 0), (900, 0), (960, 220), (1010, 330), (1110, 500), (1200, 580), (1200, H), (0, H)], .45))
rocks = off([(200, 400), (330, 340), (460, 350), (540, 308), (620, 315), (700, 240), (760, 228), (890, 228), (990, 200), (1070, 220),
             (1160, 240), (1200, 180), (1290, 152), (1340, 145), (1400, 140), (1400, 400)])
depth = blur(depth, 14)
depth = np.maximum(depth, blur(poly(rocks, .8), 5))
depth = np.maximum(depth, blur(np.maximum(right, trunk), 5) * .95)
depth = np.maximum(depth, blur(cv2.dilate(hiker, np.ones((3, 3))), 1.6) * .8)


def data_url(channels, scale, **save):
    if scale != 1:
        channels = cv2.resize(channels, (int(W * scale), int(H * scale)), interpolation=cv2.INTER_AREA)
    out = io.BytesIO()
    Image.fromarray(channels).save(out, "WEBP", method=6, **save)
    print(len(out.getvalue()) // 1024, "KB")
    return "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()


byte = lambda *m: np.dstack([np.clip(c * 255, 0, 255).astype(np.uint8) for c in m])
movement, light = byte(sway, drift, trail), byte(stars, depth, sky)
if len(sys.argv) > 1:  # A folder to save the maps in, for checking them by eye.
    for name, m in [("movement", movement), ("light", light)]:
        Image.fromarray(m).save(f"{sys.argv[1]}/{name}.png")
    Image.fromarray(cv2.cvtColor(np.vstack([day[:240, 850:], night[:240, 850:]]), cv2.COLOR_BGR2RGB)).save(f"{sys.argv[1]}/clean.png")
rgb = lambda img: cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
note = "/* Generated by scripts/build_step_scene.py. */\n(window.StepSceneData ||= {{}}).{} = {};\n"
for name, value in [("day", f'"{data_url(rgb(day), 1, quality=86)}"'), ("night", f'"{data_url(rgb(night), 1, quality=86)}"'),
                    ("maps", f'["{data_url(movement, .5, lossless=True)}", "{data_url(light, .5, lossless=True)}"]')]:
    open(f"{BACK}step-scene-{name}.js", "w", encoding="utf8", newline="").write(note.format(name, value))
