"""
 Trình giả lập Canvas 2D chính xác 100% bằng Python/Pillow để lắp ráp & kiểm định phóng đại
 toàn bộ 29 Quái Vật Mới (m30..m58) ở cả 2 tư thế IDLE và ATTACK trước khi xuất sang js/monster_rig.js!
"""

import math
import os
from PIL import Image, ImageDraw, ImageEnhance

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH_DIR = r"C:\Users\ADMIN\.gemini\antigravity\brain\41e0043f-5013-4905-9a6d-fc9376ee1628\scratch"
MONSTER_DIR = os.path.join(ROOT_DIR, "assets", "monsters")

NEO_SPECS = [
    # 30: Chiến Thần Sói A-nu-bít (o)
    {"num": 30, "lid": "o",  "name": "Chiến Thần Sói A-nu-bít",     "arch": "neo_biped", "count": 6, "scale": 1.08,
     "headBehind": True, "headX": -7, "headY": -86, "headH": 48, "headAx": 0.64, "headAy": 0.78,
     "shX": 2, "shY": -36, "fArmH": 56, "fAx": 0.76, "fAy": 0.15, "bAx": 0.62, "bAy": 0.15,
     "hipX": 2, "legAx": 0.62, "tailKind": "tail", "tailX": 8, "tailY": -4, "tailW": 54, "tailAx": 0.12, "tailAy": 0.28},

    # 31: Võ Sĩ Sa-mu-rai Rô-bốt (oo)
    {"num": 31, "lid": "oo", "name": "Võ Sĩ Sa-mu-rai Rô-bốt",      "arch": "neo_biped", "count": 5, "scale": 1.08,
     "headBehind": True, "headX": -3, "headY": -87, "headH": 48, "headAx": 0.54, "headAy": 0.82,
     "shX": 6, "shY": -35, "fArmH": 66, "fAx": 0.74, "fAy": 0.36, "bAx": 0.62, "bAy": 0.16, "slashDown": True,
     "hipX": 3, "legAx": 0.56},

    # 32: Khổng Lồ Tinh Thể Pha Lê (ow)
    {"num": 32, "lid": "ow", "name": "Khổng Lồ Tinh Thể Pha Lê",    "arch": "neo_biped", "count": 5, "scale": 1.12,
     "heavy": True, "headBehind": False, "headX": -5, "headY": -86, "headH": 47, "headAx": 0.56, "headAy": 0.80,
     "shX": 12, "shY": -34, "fArmH": 62, "fAx": 0.76, "fAy": 0.16, "bAx": 0.56, "bAy": 0.16,
     "hipX": 5, "legAx": 0.58},

    # 33: Cú Mèo Máy Đồng Hồ Vàng (a)
    {"num": 33, "lid": "a",  "name": "Cú Mèo Máy Đồng Hồ Vàng",     "arch": "neo_winged", "count": 5, "scale": 1.08,
     "headX": -8, "headY": -22, "headH": 45, "headAx": 0.58, "headAy": 0.78,
     "wingW": 78, "wingAx": 0.16, "wingAy": 0.84, "tailW": 54, "tailAx": 0.14, "tailAy": 0.52},

    # 34: Tôm Hùm Pháo Thủy Lôi (aw)
    {"num": 34, "lid": "aw", "name": "Tôm Hùm Pháo Thủy Lôi",       "arch": "neo_biped", "count": 6, "scale": 1.08,
     "headBehind": True, "headX": -4, "headY": -83, "headH": 46, "headAx": 0.54, "headAy": 0.82,
     "shX": 11, "shY": -33, "fArmH": 58, "fAx": 0.65, "fAy": 0.16, "bAx": 0.65, "bAy": 0.15,
     "hipX": 4, "legAx": 0.60, "tailKind": "tail", "tailX": 10, "tailY": -4, "tailW": 54, "tailAx": 0.12, "tailAy": 0.50},

    # 35: Bọ Hung Thiết Giáp Vàng (aa)
    {"num": 35, "lid": "aa", "name": "Bọ Hung Thiết Giáp Vàng",     "arch": "neo_biped", "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -6, "headY": -85, "headH": 50, "headAx": 0.62, "headAy": 0.84,
     "shX": 12.5, "shY": -34, "fArmH": 68, "fAx": 0.76, "fAy": 0.40, "fBaseRot": -0.22, "slashDown": True, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.58, "tailKind": "cape", "tailX": 8, "tailY": -36, "tailW": 58, "tailAx": 0.12, "tailAy": 0.14},

    # 36: Sói Băng Bắc Cực Giáp Bạc (c)
    {"num": 36, "lid": "c",  "name": "Sói Băng Bắc Cực Giáp Bạc",   "arch": "neo_biped", "count": 6, "scale": 1.10,
     "headBehind": False, "headX": -9, "headY": -87, "headH": 46, "headAx": 0.62, "headAy": 0.76,
     "shX": 9.5, "shY": -35, "fArmH": 64, "fAx": 0.80, "fAy": 0.36, "fBaseRot": 0.12, "slashDown": True, "bAx": 0.74, "bAy": 0.16,
     "hipX": 4, "legAx": 0.60, "tailKind": "tail_up", "tailX": 9, "tailY": -2, "tailH": 56, "tailAx": 0.22, "tailAy": 0.86},

    # 37: Ong Bắp Cày Cơ Khí (e)
    {"num": 37, "lid": "e",  "name": "Ong Bắp Cày Cơ Khí",          "arch": "neo_winged", "count": 5, "scale": 1.08,
     "headX": -10, "headY": -22, "headH": 45, "headAx": 0.62, "headAy": 0.78,
     "wingW": 82, "wingAx": 0.12, "wingAy": 0.88, "tailW": 56, "tailAx": 0.12, "tailAy": 0.50},

    # 38: Thần Đèn Vũ Trụ Ánh Sao (ee)
    {"num": 38, "lid": "ee", "name": "Thần Đèn Vũ Trụ Ánh Sao",     "arch": "neo_hover", "count": 5, "scale": 1.08,
     "headX": -3, "headY": -23, "headH": 47, "headAx": 0.54, "headAy": 0.88,
     "shX": 4, "shY": -13, "fArmW": 54, "fAx": 0.80, "fAy": 0.32, "bAx": 0.62, "bAy": 0.16, "baseH": 56},

    # 39: Thuyền Trưởng Bạch Tuộc Đỏ (i)
    {"num": 39, "lid": "i",  "name": "Thuyền Trưởng Bạch Tuộc Đỏ",  "arch": "neo_biped", "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -4, "headY": -87, "headH": 48, "headAx": 0.55, "headAy": 0.80,
     "shX": 6, "shY": -35, "fArmW": 54, "fAx": 0.76, "fAy": 0.24, "bAx": 0.56, "bAy": 0.14,
     "hipX": 4, "legAx": 0.58, "tailKind": "tail", "tailX": 8, "tailY": -10, "tailW": 48, "tailAx": 0.22, "tailAy": 0.18},

    # 40: Sứa Điện Ngân Hà Tím (u)
    {"num": 40, "lid": "u",  "name": "Sứa Điện Ngân Hà Tím",        "arch": "neo_hover", "count": 5, "scale": 1.08,
     "headX": -3, "headY": -26, "headH": 44, "headAx": 0.54, "headAy": 0.80,
     "shX": 8.5, "shY": -13, "fArmH": 62, "fAx": 0.76, "fAy": 0.42, "fBaseRot": -0.18, "slashDown": True, "bAx": 0.52, "bAy": 0.14, "baseH": 58},

    # 41: Khủng Long Ba Sừng Giáp Lửa (uw)
    {"num": 41, "lid": "uw", "name": "Khủng Long Ba Sừng Giáp Lửa", "arch": "neo_biped", "count": 6, "scale": 1.12,
     "heavy": True, "headBehind": False, "headX": -12, "headY": -85, "headH": 48, "headAx": 0.66, "headAy": 0.68,
     "shX": 5, "shY": -34, "fArmH": 56, "fAx": 0.72, "fAy": 0.16, "bAx": 0.58, "bAy": 0.16,
     "hipX": 4, "legAx": 0.58, "tailKind": "tail", "tailX": 12, "tailY": -4, "tailW": 58, "tailAx": 0.14, "tailAy": 0.36},

    # 42: Gấu Trúc Võ Sư Giáp Vàng (b)
    {"num": 42, "lid": "b",  "name": "Gấu Trúc Võ Sư Giáp Vàng",    "arch": "neo_biped", "count": 5, "scale": 1.08,
     "headBehind": False, "headX": -6, "headY": -88, "headH": 43, "headAx": 0.54, "headAy": 0.78,
     "shX": 6, "shY": -34, "fArmH": 68, "fAx": 0.76, "fAy": 0.36, "fBaseRot": -0.22, "slashDown": True, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.60},

    # 43: Cá Đuối Điện Ngầm Cơ Khí (d)
    {"num": 43, "lid": "d",  "name": "Cá Đuối Điện Ngầm Cơ Khí",    "arch": "neo_winged", "count": 5, "scale": 1.08,
     "headX": -12, "headY": -21, "headH": 36, "headAx": 0.64, "headAy": 0.74,
     "wingW": 84, "wingAx": 0.12, "wingAy": 0.86, "tailW": 62, "tailAx": 0.08, "tailAy": 0.42},

    # 44: Rồng Băng Pha Lê Xanh (dd)
    {"num": 44, "lid": "dd", "name": "Rồng Băng Pha Lê Xanh",       "arch": "neo_dragon", "count": 6, "scale": 1.12,
     "headX": -9, "headY": -45, "headH": 46, "headAx": 0.66, "headAy": 0.78,
     "wingW": 82, "wingAx": 0.14, "wingAy": 0.84, "tailW": 64, "tailAx": 0.12, "tailAy": 0.32},

    # 45: Rô-bốt Mũi Khoan Lòng Đất (m)
    {"num": 45, "lid": "m",  "name": "Rô-bốt Mũi Khoan Lòng Đất",   "arch": "tank_5", "count": 5, "scale": 1.10},

    # 46: Quạ Đen Phù Thủy Lửa Tím (n)
    {"num": 46, "lid": "n",  "name": "Quạ Đen Phù Thủy Lửa Tím",    "arch": "neo_winged", "count": 5, "scale": 1.08,
     "headX": -6, "headY": -23, "headH": 47, "headAx": 0.58, "headAy": 0.80,
     "wingW": 76, "wingAx": 0.18, "wingAy": 0.86, "tailW": 56, "tailAx": 0.12, "tailAy": 0.52},

    # 47: Voi Ma-Mút Băng Giá Cổ Đại (l)
    {"num": 47, "lid": "l",  "name": "Voi Ma-Mút Băng Giá Cổ Đại",  "arch": "neo_biped", "count": 5, "scale": 1.14,
     "heavy": True, "headBehind": False, "headX": -12, "headY": -87, "headH": 52, "headAx": 0.68, "headAy": 0.62,
     "shX": 6, "shY": -36, "fArmH": 58, "fAx": 0.72, "fAy": 0.16, "bAx": 0.56, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56},

    # 48: Tinh Tinh Rô-bốt Phản Lực (t)
    {"num": 48, "lid": "t",  "name": "Tinh Tinh Rô-bốt Phản Lực",   "arch": "neo_biped", "count": 6, "scale": 1.12,
     "heavy": True, "headBehind": True, "headX": -8, "headY": -87, "headH": 45, "headAx": 0.58, "headAy": 0.78,
     "shX": 7.5, "shY": -34, "fArmH": 56, "fAx": 0.56, "fAy": 0.16, "bAx": 0.56, "bAy": 0.16,
     "hipX": 4, "legAx": 0.58, "tailKind": "pack", "tailX": 15, "tailY": -30, "tailH": 52, "tailAx": 0.32, "tailAy": 0.55},

    # 49: Báo Đen Tia Chớp Tím (h)
    {"num": 49, "lid": "h",  "name": "Báo Đen Tia Chớp Tím",        "arch": "neo_biped", "count": 6, "scale": 1.08,
     "headBehind": True, "headX": -9, "headY": -87, "headH": 42, "headAx": 0.66, "headAy": 0.72,
     "shX": 4, "shY": -35, "fArmH": 54, "fAx": 0.58, "fAy": 0.15, "bAx": 0.58, "bAy": 0.15,
     "hipX": 3, "legAx": 0.58, "tailKind": "tail", "tailX": 8, "tailY": -6, "tailW": 54, "tailAx": 0.10, "tailAy": 0.16},

    # 50: Hà Mã Thiết Giáp Khổng Lồ (v)
    {"num": 50, "lid": "v",  "name": "Hà Mã Thiết Giáp Khổng Lồ",   "arch": "neo_biped", "count": 5, "scale": 1.14,
     "heavy": True, "headBehind": False, "headX": -13, "headY": -86, "headH": 44, "headAx": 0.68, "headAy": 0.64,
     "shX": 7, "shY": -35, "fArmW": 60, "fAx": 0.80, "fAy": 0.38, "slashDown": True, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56},

    # 51: Đấu Sĩ La Mã Giáp Vàng (k)
    {"num": 51, "lid": "k",  "name": "Đấu Sĩ La Mã Giáp Vàng",      "arch": "neo_biped", "count": 6, "scale": 1.10,
     "headBehind": False, "headX": -4, "headY": -86, "headH": 48, "headAx": 0.54, "headAy": 0.84,
     "shX": 12, "shY": -35, "fArmH": 64, "fAx": 0.80, "fAy": 0.56, "fBaseRot": -0.18, "slashDown": True, "bAx": 0.64, "bAy": 0.18,
     "hipX": 4, "legAx": 0.56, "tailKind": "cape", "tailX": 6, "tailY": -40, "tailW": 58, "tailAx": 0.14, "tailAy": 0.12},

    # 52: Điểu Sư Sấm Sét Hoàng Kim (g)
    {"num": 52, "lid": "g",  "name": "Điểu Sư Sấm Sét Hoàng Kim",   "arch": "neo_winged", "count": 5, "scale": 1.10,
     "headX": -13, "headY": -18, "headH": 46, "headAx": 0.64, "headAy": 0.78,
     "wingW": 80, "wingAx": 0.18, "wingAy": 0.86, "tailW": 56, "tailAx": 0.08, "tailAy": 0.35},

    # 53: Kỳ Lân Lửa Đỏ Giáp Ngọc (p)
    {"num": 53, "lid": "p",  "name": "Kỳ Lân Lửa Đỏ Giáp Ngọc",     "arch": "neo_biped", "count": 6, "scale": 1.10,
     "headBehind": False, "headX": -5, "headY": -86, "headH": 48, "headAx": 0.58, "headAy": 0.82,
     "shX": 10.5, "shY": -35, "fArmH": 68, "fAx": 0.82, "fAy": 0.50, "fBaseRot": -0.18, "slashDown": True, "bAx": 0.60, "bAy": 0.16,
     "hipX": 4, "legAx": 0.58, "tailKind": "tail_up", "tailX": 8, "tailY": -4, "tailH": 52, "tailAx": 0.16, "tailAy": 0.82},

    # 54: Mãng Xà Vương Giáp Vàng (q)
    {"num": 54, "lid": "q",  "name": "Mãng Xà Vương Giáp Vàng",     "arch": "neo_cobra", "count": 5, "scale": 1.10,
     "headX": -4, "headY": -82, "headH": 46, "headAx": 0.54, "headAy": 0.82,
     "shX": 10, "shY": -34, "fArmH": 64, "fAx": 0.78, "fAy": 0.20, "bAx": 0.62, "bAy": 0.16},

    # 55: Bạo Chúa Khủng Long Máy (r)
    {"num": 55, "lid": "r",  "name": "Bạo Chúa Khủng Long Máy",     "arch": "neo_biped", "count": 6, "scale": 1.14,
     "heavy": True, "headBehind": False, "headX": -15, "headY": -85, "headH": 43, "headAx": 0.72, "headAy": 0.66,
     "shX": 6, "shY": -34, "fArmW": 58, "fAx": 0.82, "fAy": 0.28, "bAx": 0.70, "bAy": 0.16,
     "hipX": 4, "legAx": 0.62, "tailKind": "tail", "tailX": 12, "tailY": -4, "tailW": 64, "tailAx": 0.08, "tailAy": 0.50},

    # 56: Kiếm Sĩ Bọ Ngựa Ánh Sao (s)
    {"num": 56, "lid": "s",  "name": "Kiếm Sĩ Bọ Ngựa Ánh Sao",     "arch": "neo_biped", "count": 6, "scale": 1.10,
     "headBehind": False, "headX": -5, "headY": -86, "headH": 46, "headAx": 0.56, "headAy": 0.82,
     "shX": 8.5, "shY": -35, "fArmH": 58, "fAx": 0.62, "fAy": 0.15, "bAx": 0.62, "bAy": 0.15,
     "hipX": 3, "legAx": 0.58, "tailKind": "cape", "tailX": 7, "tailY": -36, "tailW": 56, "tailAx": 0.14, "tailAy": 0.14},

    # 57: Người Khổng Lồ Đá Cổ Ngữ (x)
    {"num": 57, "lid": "x",  "name": "Người Khổng Lồ Đá Cổ Ngữ",    "arch": "neo_biped", "count": 5, "scale": 1.15,
     "heavy": True, "headBehind": True, "headX": -5, "headY": -88, "headH": 46, "headAx": 0.56, "headAy": 0.80,
     "shX": 7, "shY": -36, "fArmH": 58, "fAx": 0.70, "fAy": 0.16, "bAx": 0.56, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56},

    # 58: Hoàng Đế Rồng Máy Vũ Trụ (y)
    {"num": 58, "lid": "y",  "name": "Hoàng Đế Rồng Máy Vũ Trụ",    "arch": "neo_dragon", "count": 6, "scale": 1.18,
     "headX": -7, "headY": -43, "headH": 48, "headAx": 0.62, "headAy": 0.80,
     "wingW": 62, "wingH": 86, "wingByH": True, "wingAx": 0.16, "wingAy": 0.86,
     "tailByH": True, "tailH": 68, "tailAx": 0.20, "tailAy": 0.14},
]


def blit_part(canvas: Image.Image, img: Image.Image, cx: float, cy: float, w: float, h: float,
              ax=0.5, ay=0.5, rot_rad=0.0, dim=False, scale=1.0, origin=(125, 195)):
    tw = max(1, int(round(w * scale)))
    th = max(1, int(round(h * scale)))
    part = img.resize((tw, th), Image.Resampling.LANCZOS)
    if dim:
        rgb = part.convert("RGB")
        rgb = ImageEnhance.Brightness(rgb).enhance(0.74)
        r, g, b = rgb.split()
        part = Image.merge("RGBA", (r, g, b, part.split()[3]))

    pad = max(tw, th) + 20
    big = Image.new("RGBA", (pad * 2, pad * 2), (0, 0, 0, 0))
    px = int(round(pad - tw * ax))
    py = int(round(pad - th * ay))
    big.paste(part, (px, py), part)
    if abs(rot_rad) > 1e-4:
        big = big.rotate(-math.degrees(rot_rad), resample=Image.Resampling.BICUBIC)

    dest_x = int(round(origin[0] + cx * scale - pad))
    dest_y = int(round(origin[1] + cy * scale - pad))
    canvas.alpha_composite(big, (dest_x, dest_y))


def draw_h(canvas, img, x, y, target_h, ax=0.5, ay=0.5, rot=0.0, dim=False, scale=1.0, origin=(125, 195)):
    aspect = img.width / max(1, img.height)
    blit_part(canvas, img, x, y, target_h * aspect, target_h, ax, ay, rot, dim, scale, origin)


def draw_w(canvas, img, x, y, target_w, ax=0.5, ay=0.5, rot=0.0, dim=False, scale=1.0, origin=(125, 195)):
    aspect = img.height / max(1, img.width)
    blit_part(canvas, img, x, y, target_w, target_w * aspect, ax, ay, rot, dim, scale, origin)


def render_one_monster(spec, state="idle"):
    cell = Image.new("RGBA", (245, 225), (248, 250, 252, 255))
    dr = ImageDraw.Draw(cell)
    gy = 192
    dr.line([(12, gy), (233, gy)], fill=(148, 163, 184, 255), width=2)
    ox = 126
    origin = (ox, gy)

    folder = os.path.join(MONSTER_DIR, f"m{spec['num']:02d}")
    imgs = [Image.open(os.path.join(folder, f"p{i}.png")).convert("RGBA") for i in range(spec["count"])]
    p0 = imgs[0]
    p1 = imgs[1]
    p2 = imgs[2]
    p3 = imgs[3]
    p4 = imgs[4]
    p5 = imgs[5] if len(imgs) > 5 else None

    t = 0.6
    is_attack = state == "attack"
    breathe = math.sin(t * 4.4)
    swing = math.sin(t * 5.2)
    body_bob = breathe * 2.0
    body_lean = -0.14 if is_attack else breathe * 0.02
    arm_boost = 0.62 if is_attack else 0.0
    sc = spec["scale"] * 1.15
    arch = spec["arch"]

    if arch == "neo_biped":
        heavy = bool(spec.get("heavy"))
        leg_h = 56 if heavy else 54
        hip_y = -(leg_h * 0.86)
        torso_h = 62 if heavy else 58

        if p5:
            tk = spec.get("tailKind", "tail")
            if tk == "pack":
                draw_h(cell, p5, spec.get("tailX", 14), hip_y + spec.get("tailY", -30) + body_bob,
                       spec.get("tailH", 50), spec.get("tailAx", 0.3), spec.get("tailAy", 0.55), body_lean, False, sc, origin)
            elif tk == "cape":
                draw_w(cell, p5, spec.get("tailX", 7), hip_y + spec.get("tailY", -38) + body_bob,
                       spec.get("tailW", 56), spec.get("tailAx", 0.14), spec.get("tailAy", 0.14), -0.05, False, sc, origin)
            elif tk == "tail_up":
                draw_h(cell, p5, spec.get("tailX", 8), hip_y + spec.get("tailY", -4) + body_bob,
                       spec.get("tailH", 54), spec.get("tailAx", 0.20), spec.get("tailAy", 0.84), 0.10, False, sc, origin)
            else:
                draw_w(cell, p5, spec.get("tailX", 9), hip_y + spec.get("tailY", -4) + body_bob,
                       spec.get("tailW", 54), spec.get("tailAx", 0.12), spec.get("tailAy", 0.35), 0.08, False, sc, origin)

        draw_h(cell, p4, -6, hip_y, leg_h, spec.get("legAx", 0.58), 0.14, -0.10 if is_attack else 0.03, True, sc, origin)
        draw_h(cell, p2, -7, hip_y - 35 + body_bob, 49, spec.get("bAx", 0.60), spec.get("bAy", 0.16),
               0.32 + swing * 0.14 + arm_boost * 0.75, True, sc, origin)

        if spec.get("headBehind"):
            draw_h(cell, p0, spec["headX"], spec["headY"] + body_bob, spec["headH"],
                   spec["headAx"], spec["headAy"], body_lean * 0.8, False, sc, origin)

        draw_h(cell, p1, 0, hip_y - 23 + body_bob, torso_h, 0.5, 0.54, body_lean, False, sc, origin)
        draw_h(cell, p4, spec.get("hipX", 4), hip_y + 1, leg_h, spec.get("legAx", 0.58), 0.14,
               0.08 if is_attack else -0.02, False, sc, origin)

        if not spec.get("headBehind"):
            draw_h(cell, p0, spec["headX"], spec["headY"] + body_bob, spec["headH"],
                   spec["headAx"], spec["headAy"], body_lean * 0.8, False, sc, origin)

        base_r = spec.get("fBaseRot", 0.14)
        atk_dir = -0.82 if spec.get("slashDown") else 0.85
        f_rot = base_r - swing * 0.14 + arm_boost * atk_dir
        if spec.get("fArmW"):
            draw_w(cell, p3, spec["shX"], hip_y + spec["shY"] + body_bob, spec["fArmW"],
                   spec["fAx"], spec["fAy"], f_rot, False, sc, origin)
        else:
            draw_h(cell, p3, spec["shX"], hip_y + spec["shY"] + body_bob, spec.get("fArmH", 58),
                   spec["fAx"], spec["fAy"], f_rot, False, sc, origin)

    elif arch == "neo_winged":
        fly_y = -74
        flap = 0.22
        lunge = -12 if is_attack else 0
        draw_w(cell, p2, lunge - 2, fly_y - 7, spec.get("wingW", 78), spec.get("wingAx", 0.15), spec.get("wingAy", 0.84),
               -0.30 - flap * 0.8, True, sc, origin)
        draw_w(cell, p4, lunge + 11, fly_y + 13, spec.get("tailW", 54), spec.get("tailAx", 0.12), spec.get("tailAy", 0.50),
               0.06, False, sc, origin)
        draw_h(cell, p3, lunge - 3, fly_y + 14, 42, 0.60, 0.15, 0.22, True, sc, origin)
        draw_h(cell, p1, lunge + 0, fly_y, 52, 0.5, 0.5, body_lean, False, sc, origin)
        draw_h(cell, p3, lunge + 6, fly_y + 15, 44, 0.60, 0.15, 0.40 if is_attack else 0.05, False, sc, origin)
        draw_h(cell, p0, lunge + spec["headX"], fly_y + spec["headY"], spec["headH"],
               spec["headAx"], spec["headAy"], 0.04, False, sc, origin)
        draw_w(cell, p2, lunge + 2, fly_y - 5, spec.get("wingW", 78) + 6, spec.get("wingAx", 0.15), spec.get("wingAy", 0.84),
               -0.06 + flap, False, sc, origin)

    elif arch == "neo_dragon":
        hip_y = -46
        flap = 0.20
        if spec.get("wingByH"):
            draw_h(cell, p2, 1, hip_y - 34 + body_bob, spec["wingH"] - 6, spec["wingAx"], spec["wingAy"], -0.28 - flap * 0.7, True, sc, origin)
            draw_h(cell, p2, 4, hip_y - 31 + body_bob, spec["wingH"], spec["wingAx"], spec["wingAy"], -0.05 + flap, False, sc, origin)
        else:
            draw_w(cell, p2, 1, hip_y - 35 + body_bob, spec["wingW"] - 6, spec["wingAx"], spec["wingAy"], -0.28 - flap * 0.7, True, sc, origin)
            draw_w(cell, p2, 4, hip_y - 32 + body_bob, spec["wingW"], spec["wingAx"], spec["wingAy"], -0.05 + flap, False, sc, origin)

        if spec.get("tailByH"):
            draw_h(cell, p5, 8, hip_y - 6 + body_bob, spec["tailH"], spec["tailAx"], spec["tailAy"], -0.15, False, sc, origin)
        else:
            draw_w(cell, p5, 7, hip_y - 4 + body_bob, spec["tailW"], spec["tailAx"], spec["tailAy"], 0.08, False, sc, origin)

        draw_h(cell, p4, -6, hip_y, 54, 0.58, 0.16, 0.04, True, sc, origin)
        draw_h(cell, p3, -7, hip_y - 34 + body_bob, 46, 0.58, 0.16, 0.34 + arm_boost * 0.8, True, sc, origin)
        draw_h(cell, p1, 0, hip_y - 24 + body_bob, 58, 0.5, 0.54, body_lean, False, sc, origin)
        draw_h(cell, p4, 5, hip_y + 1, 55, 0.58, 0.16, -0.02, False, sc, origin)
        draw_h(cell, p0, spec["headX"], hip_y + spec["headY"] + body_bob, spec["headH"],
               spec["headAx"], spec["headAy"], body_lean, False, sc, origin)
        draw_h(cell, p3, 5, hip_y - 35 + body_bob, 48, 0.58, 0.16, 0.18 + arm_boost, False, sc, origin)

    elif arch == "neo_hover":
        hover_y = -62
        draw_h(cell, p4, 0, hover_y + 20, spec.get("baseH", 56), 0.5, 0.14, 0.04, False, sc, origin)
        draw_h(cell, p2, -8, hover_y - 14, 46, spec.get("bAx", 0.58), spec.get("bAy", 0.15), 0.28 + arm_boost * 0.7, True, sc, origin)
        draw_h(cell, p1, 0, hover_y - 2, 52, 0.5, 0.52, body_lean, False, sc, origin)
        draw_h(cell, p0, spec["headX"], hover_y + spec["headY"], spec["headH"], spec["headAx"], spec["headAy"], 0.04, False, sc, origin)
        base_r = spec.get("fBaseRot", 0.12)
        atk_dir = -0.75 if spec.get("slashDown") else 0.75
        if spec.get("fArmW"):
            draw_w(cell, p3, spec["shX"], hover_y + spec["shY"], spec["fArmW"], spec["fAx"], spec["fAy"],
                   base_r + arm_boost * atk_dir, False, sc, origin)
        else:
            draw_h(cell, p3, spec["shX"], hover_y + spec["shY"], spec.get("fArmH", 58), spec["fAx"], spec["fAy"],
                   base_r + arm_boost * atk_dir, False, sc, origin)

    elif arch == "neo_cobra":
        hip_y = -38
        draw_h(cell, p2, -7, hip_y - 34 + body_bob, 48, spec["bAx"], spec["bAy"], 0.30 + arm_boost * 0.7, True, sc, origin)
        draw_h(cell, p1, 0, hip_y - 22 + body_bob, 56, 0.5, 0.54, body_lean, False, sc, origin)
        draw_h(cell, p4, 3, 2, 55, 0.45, 0.96, 0.0, False, sc, origin)
        draw_h(cell, p0, spec["headX"], spec["headY"] + body_bob, spec["headH"], spec["headAx"], spec["headAy"], 0.04, False, sc, origin)
        draw_h(cell, p3, spec["shX"], hip_y + spec["shY"] + body_bob, spec["fArmH"], spec["fAx"], spec["fAy"],
               0.14 + arm_boost * 0.8, False, sc, origin)

    elif arch == "tank_5":
        recoil = 9 if is_attack else 0
        draw_h(cell, p4, 24, -46, 44, 0.16, 0.80, 0.04, False, sc, origin)
        draw_w(cell, p3, 2, -19, 84, 0.5, 0.56, 0.0, False, sc, origin)
        draw_h(cell, p1, 2, -48, 52, 0.5, 0.55, body_lean * 0.5, False, sc, origin)
        draw_h(cell, p0, -6, -76, 40, 0.55, 0.72, 0.04, False, sc, origin)
        draw_w(cell, p2, -12 + recoil, -50, 64, 0.86, 0.50, 0.0, False, sc, origin)

    dr.text((6, 5), f"m{spec['num']} ({spec['lid']}) [{state}]", fill=(15, 23, 42, 255))
    return cell.convert("RGB")


def make_grid(specs_slice, out_path):
    cols_monsters = 3
    rows = math.ceil(len(specs_slice) / cols_monsters)
    grid = Image.new("RGB", (cols_monsters * 494, rows * 229), (203, 213, 225))
    for i, sp in enumerate(specs_slice):
        r = i // cols_monsters
        c = i % cols_monsters
        im_idle = render_one_monster(sp, "idle")
        im_atk = render_one_monster(sp, "attack")
        grid.paste(im_idle, (c * 494 + 2, r * 229 + 2))
        grid.paste(im_atk, (c * 494 + 249, r * 229 + 2))
    grid.save(out_path, "JPEG", quality=90)


if __name__ == "__main__":
    make_grid(NEO_SPECS[:15], os.path.join(SCRATCH_DIR, "assembled_check_1.jpg"))
    make_grid(NEO_SPECS[15:], os.path.join(SCRATCH_DIR, "assembled_check_2.jpg"))
    print("Re-rendered calibrated assembled_check_1.jpg and assembled_check_2.jpg!")
