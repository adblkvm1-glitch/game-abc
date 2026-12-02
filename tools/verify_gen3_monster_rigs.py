"""
Trình giả lập Canvas 2D khớp 100% với js/monster_rig.js để kiểm định trực quan phóng đại
toàn bộ 29 Quái Vật Thế Hệ 3 (m59..m87) ở cả 2 tư thế IDLE và ATTACK!
"""

import math
import os
from PIL import Image, ImageDraw, ImageEnhance

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRATCH_DIR = r"C:\Users\ADMIN\.gemini\antigravity\brain\692dc950-f286-4aa1-9eaf-cc47f87755e4\scratch"
MONSTER_DIR = os.path.join(ROOT_DIR, "assets", "monsters")

GEN3_SPECS = [
    # 59: Tướng Quân Nhân Sư Máy Vàng (o)
    {"num": 59, "lid": "o",  "name": "Tướng Quân Nhân Sư Máy Vàng",     "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -5, "headY": -86, "headH": 48, "headAx": 0.56, "headAy": 0.78,
     "shX": 6, "shY": -35, "fArmH": 66, "fAx": 0.78, "fAy": 0.36, "slashDown": True, "bAx": 0.64, "bAy": 0.16,
     "hipX": 4, "legAx": 0.60, "tailKind": "tail", "tailX": 8, "tailY": -4, "tailW": 54, "tailAx": 0.10, "tailAy": 0.22},

    # 60: Siêu Rô-bốt Đua Công Thức Đỏ (oo)
    {"num": 60, "lid": "oo", "name": "Siêu Rô-bốt Đua Công Thức Đỏ",    "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": True, "headX": -6, "headY": -86, "headH": 45, "headAx": 0.58, "headAy": 0.80,
     "shX": 7, "shY": -35, "fArmW": 58, "fAx": 0.80, "fAy": 0.24, "fBaseRot": -0.18, "atkGain": 0.34, "bAx": 0.58, "bAy": 0.18,
     "hipX": 4, "legAx": 0.56, "tailKind": "pack", "tailX": 13, "tailY": -32, "tailH": 54, "tailAx": 0.28, "tailAy": 0.50},

    # 61: Thủ Lĩnh Gô-lem Nam Châm Điện (ow)
    {"num": 61, "lid": "ow", "name": "Thủ Lĩnh Gô-lem Nam Châm Điện",   "arch": "neo_biped",  "count": 5, "scale": 1.12,
     "heavy": True, "headBehind": True, "headX": -6, "headY": -87, "headH": 45, "headAx": 0.58, "headAy": 0.82,
     "shX": 7, "shY": -35, "fArmW": 62, "fAx": 0.84, "fAy": 0.24, "fBaseRot": -0.20, "atkGain": 0.36, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.58},

    # 62: Thủy Quái Cá Chuồn Phản Lực (a)
    {"num": 62, "lid": "a",  "name": "Thủy Quái Cá Chuồn Phản Lực",     "arch": "neo_winged", "count": 5, "scale": 1.08,
     "headX": -12, "headY": -20, "headH": 40, "headAx": 0.68, "headAy": 0.72,
     "wingW": 78, "wingAx": 0.14, "wingAy": 0.86, "tailW": 54, "tailAx": 0.14, "tailAy": 0.50},

    # 63: Thỏ Máy Ánh Trăng Giáp Bạc (aw)
    {"num": 63, "lid": "aw", "name": "Thỏ Máy Ánh Trăng Giáp Bạc",      "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": True, "headX": -4, "headY": -85, "headH": 58, "headAx": 0.44, "headAy": 0.86,
     "shX": 9, "shY": -35, "fArmW": 58, "fAx": 0.82, "fAy": 0.22, "slashDown": True, "bAx": 0.58, "bAy": 0.16,
     "hipX": 4, "legAx": 0.62, "tailKind": "tail", "tailX": 11, "tailY": -12, "tailW": 48, "tailAx": 0.16, "tailAy": 0.52},

    # 64: Rô-bốt Khổng Lồ Cần Cẩu Vàng (aa)
    {"num": 64, "lid": "aa", "name": "Rô-bốt Khổng Lồ Cần Cẩu Vàng",    "arch": "neo_biped",  "count": 5, "scale": 1.12,
     "heavy": True, "headBehind": True, "headX": -6, "headY": -87, "headH": 46, "headAx": 0.58, "headAy": 0.82,
     "shX": 10, "shY": -34, "fArmW": 60, "fAx": 0.84, "fAy": 0.66, "slashDown": True, "bAx": 0.65, "bAy": 0.16,
     "hipX": 4, "legAx": 0.60},

    # 65: Tướng Quân Cánh Cụt Đế Vương (c)
    {"num": 65, "lid": "c",  "name": "Tướng Quân Cánh Cụt Đế Vương",    "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -5, "headY": -86, "headH": 47, "headAx": 0.58, "headAy": 0.82,
     "shX": 8, "shY": -35, "fArmW": 60, "fAx": 0.86, "fAy": 0.28, "fBaseRot": -0.18, "atkGain": 0.34, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.64, "tailKind": "cape", "tailX": 7, "tailY": -38, "tailW": 58, "tailAx": 0.18, "tailAy": 0.12},

    # 66: Chiến Xa Rô-bốt Xe Lu Thép (e)
    {"num": 66, "lid": "e",  "name": "Chiến Xa Rô-bốt Xe Lu Thép",      "arch": "tank_5",     "count": 5, "scale": 1.10},

    # 67: Võ Sĩ Cáo Chín Đuôi Lửa Tím (ee)
    {"num": 67, "lid": "ee", "name": "Võ Sĩ Cáo Chín Đuôi Lửa Tím",     "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -5, "headY": -86, "headH": 47, "headAx": 0.58, "headAy": 0.80,
     "shX": 7, "shY": -35, "fArmH": 60, "fAx": 0.76, "fAy": 0.16, "fBaseRot": 0.08, "atkGain": 0.58, "bAx": 0.58, "bAy": 0.15,
     "hipX": 4, "legAx": 0.56, "tailKind": "tail_up", "tailX": 9, "tailY": -2, "tailH": 60, "tailAx": 0.28, "tailAy": 0.86},

    # 68: Kỵ Sĩ Cá Ngựa Thiết Giáp Vàng (i)
    {"num": 68, "lid": "i",  "name": "Kỵ Sĩ Cá Ngựa Thiết Giáp Vàng",   "arch": "neo_cobra",  "count": 5, "scale": 1.10,
     "headX": -6, "headY": -83, "headH": 48, "headAx": 0.62, "headAy": 0.82,
     "shX": 8, "shY": -34, "fArmH": 58, "fAx": 0.76, "fAy": 0.16, "bAx": 0.58, "bAy": 0.16},

    # 69: Chúa Tể Lửa Hỏa Diệm Sơn (u)
    {"num": 69, "lid": "u",  "name": "Chúa Tể Lửa Hỏa Diệm Sơn",        "arch": "neo_hover",  "count": 5, "scale": 1.10,
     "headX": -5, "headY": -25, "headH": 47, "headAx": 0.48, "headAy": 0.84,
     "shX": 8, "shY": -13, "fArmW": 62, "fAx": 0.86, "fAy": 0.22, "fBaseRot": -0.18, "atkGain": 0.34, "bAx": 0.76, "bAy": 0.18, "baseH": 58},

    # 70: Khủng Long Cánh Thép Sấm Sét (uw)
    {"num": 70, "lid": "uw", "name": "Khủng Long Cánh Thép Sấm Sét",    "arch": "neo_winged", "count": 5, "scale": 1.10,
     "headX": -14, "headY": -21, "headH": 42, "headAx": 0.72, "headAy": 0.72,
     "wingW": 78, "wingAx": 0.14, "wingAy": 0.86, "tailW": 58, "tailAx": 0.10, "tailAy": 0.78},

    # 71: Võ Sĩ Chuột Túi Đấm Bốc Lửa (b)
    {"num": 71, "lid": "b",  "name": "Võ Sĩ Chuột Túi Đấm Bốc Lửa",     "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -5, "headY": -86, "headH": 50, "headAx": 0.56, "headAy": 0.84,
     "shX": 8, "shY": -35, "fArmW": 62, "fAx": 0.88, "fAy": 0.46, "fBaseRot": 0.34, "atkGain": -0.58, "bAx": 0.72, "bAy": 0.18,
     "hipX": 4, "legAx": 0.56, "tailKind": "tail", "tailX": 9, "tailY": -4, "tailW": 56, "tailAx": 0.10, "tailAy": 0.82},

    # 72: Chiến Thần Cá Kiếm Giáp Bạc (d)
    {"num": 72, "lid": "d",  "name": "Chiến Thần Cá Kiếm Giáp Bạc",     "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": True, "headX": -8, "headY": -84, "headH": 27, "headAx": 0.82, "headAy": 0.68,
     "shX": 8, "shY": -35, "fArmW": 62, "fAx": 0.80, "fAy": 0.18, "fBaseRot": 0.06, "atkGain": 0.28, "bAx": 0.58, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56, "tailKind": "tail", "tailX": 10, "tailY": -12, "tailW": 46, "tailAx": 0.12, "tailAy": 0.55},

    # 73: Rồng Vàng Ánh Sáng Mặt Trời (dd)
    {"num": 73, "lid": "dd", "name": "Rồng Vàng Ánh Sáng Mặt Trời",     "arch": "neo_dragon", "count": 6, "scale": 1.14,
     "headX": -7, "headY": -45, "headH": 48, "headAx": 0.62, "headAy": 0.82,
     "wingByH": True, "wingH": 84, "wingAx": 0.14, "wingAy": 0.84,
     "tailByH": True, "tailH": 66, "tailAx": 0.12, "tailAy": 0.72},

    # 74: Siêu Rô-bốt Máy Xúc Khổng Lồ (m)
    {"num": 74, "lid": "m",  "name": "Siêu Rô-bốt Máy Xúc Khổng Lồ",    "arch": "neo_biped",  "count": 5, "scale": 1.12,
     "heavy": True, "headBehind": True, "headX": -6, "headY": -87, "headH": 45, "headAx": 0.58, "headAy": 0.82,
     "shX": 10, "shY": -35, "fArmH": 62, "fAx": 0.82, "fAy": 0.14, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56},

    # 75: Thần Hươu Sừng Sao Pha Lê (n)
    {"num": 75, "lid": "n",  "name": "Thần Hươu Sừng Sao Pha Lê",       "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -5, "headY": -84, "headH": 56, "headAx": 0.56, "headAy": 0.88,
     "shX": 8, "shY": -35, "fArmW": 62, "fAx": 0.74, "fAy": 0.18, "fBaseRot": 0.06, "atkGain": 0.30, "bAx": 0.56, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56, "tailKind": "cape", "tailX": 7, "tailY": -38, "tailW": 58, "tailAx": 0.14, "tailAy": 0.14},

    # 76: Tướng Quân Hải Mã Băng Tuyết (l)
    {"num": 76, "lid": "l",  "name": "Tướng Quân Hải Mã Băng Tuyết",    "arch": "neo_biped",  "count": 6, "scale": 1.12,
     "heavy": True, "headBehind": False, "headX": -7, "headY": -86, "headH": 48, "headAx": 0.62, "headAy": 0.76,
     "shX": 7.5, "shY": -35, "fArmH": 64, "fAx": 0.82, "fAy": 0.28, "fBaseRot": 0.12, "slashDown": True, "bAx": 0.58, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56, "tailKind": "cape", "tailX": 9, "tailY": -40, "tailW": 44, "tailAx": 0.28, "tailAy": 0.10},

    # 77: Tư Lệnh Rô-bốt Tên Lửa Vũ Trụ (t)
    {"num": 77, "lid": "t",  "name": "Tư Lệnh Rô-bốt Tên Lửa Vũ Trụ",   "arch": "neo_biped",  "count": 6, "scale": 1.10,
     "headBehind": True, "headX": -5, "headY": -86, "headH": 44, "headAx": 0.56, "headAy": 0.80,
     "shX": 7, "shY": -35, "fArmW": 58, "fAx": 0.86, "fAy": 0.26, "fBaseRot": -0.18, "atkGain": 0.34, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56, "tailKind": "pack", "tailX": 14, "tailY": -34, "tailH": 58, "tailAx": 0.24, "tailAy": 0.55},

    # 78: Sói Máy Lửa Đỏ Siêu Tốc (h)
    {"num": 78, "lid": "h",  "name": "Sói Máy Lửa Đỏ Siêu Tốc",         "arch": "neo_biped",  "count": 6, "scale": 1.08,
     "headBehind": False, "headX": -9, "headY": -86, "headH": 45, "headAx": 0.66, "headAy": 0.78,
     "shX": 6, "shY": -35, "fArmW": 62, "fAx": 0.84, "fAy": 0.26, "fBaseRot": 0.28, "atkGain": -0.62, "bAx": 0.58, "bAy": 0.15,
     "hipX": 3, "legAx": 0.45, "tailKind": "tail_up", "tailX": 8, "tailY": -2, "tailH": 56, "tailAx": 0.26, "tailAy": 0.88},

    # 79: Khổng Lồ Rùa Thép Pháo Đài (v)
    {"num": 79, "lid": "v",  "name": "Khổng Lồ Rùa Thép Pháo Đài",      "arch": "neo_biped",  "count": 6, "scale": 1.14,
     "heavy": True, "headBehind": True, "headX": -7, "headY": -79, "headH": 37, "headAx": 0.74, "headAy": 0.68,
     "shX": 10, "shY": -34, "fArmW": 64, "fAx": 0.76, "fAy": 0.45, "slashDown": True, "bAx": 0.80, "bAy": 0.22,
     "hipX": 4, "legAx": 0.58, "tailKind": "pack", "tailX": 16, "tailY": -28, "tailH": 60, "tailAx": 0.25, "tailAy": 0.52},

    # 80: Hiệp Sĩ Càng Kéo Thép Đỏ (k)
    {"num": 80, "lid": "k",  "name": "Hiệp Sĩ Càng Kéo Thép Đỏ",        "arch": "neo_biped",  "count": 6, "scale": 1.10,
     "headBehind": True, "headX": -4, "headY": -87, "headH": 46, "headAx": 0.36, "headAy": 0.84,
     "shX": 7, "shY": -35, "fArmH": 66, "fAx": 0.76, "fAy": 0.14, "bAx": 0.58, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56, "tailKind": "cape", "tailX": 7, "tailY": -38, "tailW": 54, "tailAx": 0.16, "tailAy": 0.12},

    # 81: Vua Gấu Lửa Giáp Hoàng Kim (g)
    {"num": 81, "lid": "g",  "name": "Vua Gấu Lửa Giáp Hoàng Kim",      "arch": "neo_biped",  "count": 6, "scale": 1.14,
     "heavy": True, "headBehind": False, "headX": -8, "headY": -86, "headH": 48, "headAx": 0.64, "headAy": 0.78,
     "shX": 9, "shY": -35, "fArmH": 62, "fAx": 0.72, "fAy": 0.16, "bAx": 0.58, "bAy": 0.16,
     "hipX": 4, "legAx": 0.58, "tailKind": "cape", "tailX": 8, "tailY": -38, "tailW": 58, "tailAx": 0.16, "tailAy": 0.12},

    # 82: Rô-bốt Pha Lê Đèn Chiếu Sáng (p)
    {"num": 82, "lid": "p",  "name": "Rô-bốt Pha Lê Đèn Chiếu Sáng",    "arch": "neo_hover",  "count": 5, "scale": 1.08,
     "headX": -7, "headY": -23, "headH": 40, "headAx": 0.62, "headAy": 0.78,
     "shX": 7, "shY": -13, "fArmW": 60, "fAx": 0.82, "fAy": 0.24, "fBaseRot": -0.14, "atkGain": 0.28, "bAx": 0.58, "bAy": 0.16, "baseH": 56},

    # 83: Chiến Thần Trâu Thiết Giáp Cam (q)
    {"num": 83, "lid": "q",  "name": "Chiến Thần Trâu Thiết Giáp Cam",  "arch": "neo_biped",  "count": 6, "scale": 1.14,
     "heavy": True, "headBehind": False, "headX": -10, "headY": -85, "headH": 48, "headAx": 0.66, "headAy": 0.76,
     "shX": 9, "shY": -35, "fArmH": 62, "fAx": 0.74, "fAy": 0.16, "bAx": 0.60, "bAy": 0.16,
     "hipX": 4, "legAx": 0.58, "tailKind": "tail", "tailX": 10, "tailY": -6, "tailW": 54, "tailAx": 0.10, "tailAy": 0.22, "clipTorsoRight": 0.80},

    # 84: Siêu Rô-bốt Hiệp Sĩ Ngân Hà (r)
    {"num": 84, "lid": "r",  "name": "Siêu Rô-bốt Hiệp Sĩ Ngân Hà",     "arch": "neo_biped",  "count": 6, "scale": 1.12,
     "headBehind": False, "headX": -5, "headY": -87, "headH": 47, "headAx": 0.58, "headAy": 0.82,
     "shX": 7, "shY": -35, "fArmH": 68, "fAx": 0.80, "fAy": 0.55, "fBaseRot": -0.16, "slashDown": True, "bAx": 0.60, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56, "tailKind": "pack", "tailX": 13, "tailY": -34, "tailH": 56, "tailAx": 0.24, "tailAy": 0.55},

    # 85: Pháp Sư Sao Băng Vũ Trụ (s)
    {"num": 85, "lid": "s",  "name": "Pháp Sư Sao Băng Vũ Trụ",         "arch": "neo_hover",  "count": 5, "scale": 1.08,
     "headX": -4, "headY": -25, "headH": 47, "headAx": 0.56, "headAy": 0.84,
     "shX": 7, "shY": -13, "fArmH": 58, "fAx": 0.84, "fAy": 0.18, "slashDown": True, "bAx": 0.58, "bAy": 0.16, "baseH": 58},

    # 86: Chiến Thần Rô-bốt Vòi Rồng Đỏ (x)
    {"num": 86, "lid": "x",  "name": "Chiến Thần Rô-bốt Vòi Rồng Đỏ",   "arch": "neo_biped",  "count": 6, "scale": 1.14,
     "heavy": True, "headBehind": True, "headX": -5, "headY": -87, "headH": 44, "headAx": 0.56, "headAy": 0.82,
     "shX": 11, "shY": -34, "fArmW": 60, "fAx": 0.84, "fAy": 0.22, "fBaseRot": -0.16, "atkGain": 0.30, "bAx": 0.62, "bAy": 0.16,
     "hipX": 4, "legAx": 0.56, "tailKind": "pack", "tailX": 15, "tailY": -34, "tailH": 58, "tailAx": 0.28, "tailAy": 0.62},

    # 87: Thần Điểu Đại Bàng Vàng Ngân Hà (y)
    {"num": 87, "lid": "y",  "name": "Thần Điểu Đại Bàng Vàng Ngân Hà", "arch": "neo_dragon", "count": 6, "scale": 1.18,
     "headX": -8, "headY": -45, "headH": 48, "headAx": 0.58, "headAy": 0.80,
     "wingW": 84, "wingAx": 0.14, "wingAy": 0.86,
     "tailW": 66, "tailAx": 0.08, "tailAy": 0.16},
]


def blit_part(canvas: Image.Image, img: Image.Image, cx: float, cy: float, w: float, h: float,
              ax=0.5, ay=0.5, rot_rad=0.0, dim=False, scale=1.0, origin=(126, 192), clip_right_top=0.0):
    tw = max(1, int(round(w * scale)))
    th = max(1, int(round(h * scale)))
    part = img.resize((tw, th), Image.Resampling.LANCZOS).copy()
    if clip_right_top > 0:
        dr_c = ImageDraw.Draw(part)
        dr_c.rectangle([int(tw * clip_right_top), 0, tw, int(th * 0.52)], fill=(0, 0, 0, 0))
    if dim:
        rgb = ImageEnhance.Brightness(part.convert("RGB")).enhance(0.74)
        r, g, b = rgb.split()
        part = Image.merge("RGBA", (r, g, b, part.split()[3]))

    pad = max(tw, th) + 20
    big = Image.new("RGBA", (pad * 2, pad * 2), (0, 0, 0, 0))
    px = int(round(pad - tw * ax))
    py = int(round(pad - th * ay))
    big.paste(part, (px, py), part)
    if abs(rot_rad) > 1e-4:
        big = big.rotate(-math.degrees(rot_rad), resample=Image.Resampling.BICUBIC)
    canvas.alpha_composite(big, (int(round(origin[0] + cx * scale - pad)), int(round(origin[1] + cy * scale - pad))))


def draw_h(canvas, img, x, y, target_h, ax=0.5, ay=0.5, rot=0.0, dim=False, scale=1.0, origin=(126, 192), clip_rt=0.0):
    aspect = img.width / max(1, img.height)
    blit_part(canvas, img, x, y, target_h * aspect, target_h, ax, ay, rot, dim, scale, origin, clip_rt)


def draw_w(canvas, img, x, y, target_w, ax=0.5, ay=0.5, rot=0.0, dim=False, scale=1.0, origin=(126, 192)):
    aspect = img.height / max(1, img.width)
    blit_part(canvas, img, x, y, target_w, target_w * aspect, ax, ay, rot, dim, scale, origin)


def render_one(spec, state="idle"):
    cell = Image.new("RGBA", (245, 225), (248, 250, 252, 255))
    dr = ImageDraw.Draw(cell)
    gy = 192
    dr.line([(12, gy), (233, gy)], fill=(148, 163, 184, 255), width=2)
    origin = (126, gy)

    folder = os.path.join(MONSTER_DIR, f"m{spec['num']:02d}")
    imgs = [Image.open(os.path.join(folder, f"p{i}.png")).convert("RGBA") for i in range(spec["count"])]
    p0, p1, p2, p3, p4 = imgs[:5]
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

        draw_h(cell, p1, 0, hip_y - 23 + body_bob, torso_h, 0.5, 0.54, body_lean, False, sc, origin, spec.get("clipTorsoRight", 0.0))
        draw_h(cell, p4, spec.get("hipX", 4), hip_y + 1, leg_h, spec.get("legAx", 0.58), 0.14,
               0.08 if is_attack else -0.02, False, sc, origin)

        if not spec.get("headBehind"):
            draw_h(cell, p0, spec["headX"], spec["headY"] + body_bob, spec["headH"],
                   spec["headAx"], spec["headAy"], body_lean * 0.8, False, sc, origin)

        base_r = spec.get("fBaseRot", 0.14)
        atk_dir = spec["atkGain"] if "atkGain" in spec else (-0.82 if spec.get("slashDown") else 0.85)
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
            draw_h(cell, p5, 8, hip_y - 6 + body_bob, spec["tailH"], spec["tailAx"], spec["tailAy"], 0.08, False, sc, origin)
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
        atk_dir = spec["atkGain"] if "atkGain" in spec else (-0.75 if spec.get("slashDown") else 0.75)
        f_rot = base_r - swing * 0.14 + arm_boost * atk_dir
        if spec.get("fArmW"):
            draw_w(cell, p3, spec["shX"], hover_y + spec["shY"], spec["fArmW"], spec["fAx"], spec["fAy"], f_rot, False, sc, origin)
        else:
            draw_h(cell, p3, spec["shX"], hover_y + spec["shY"], spec.get("fArmH", 58), spec["fAx"], spec["fAy"], f_rot, False, sc, origin)

    elif arch == "neo_cobra":
        hip_y = -38
        draw_h(cell, p2, -7, hip_y - 34 + body_bob, 48, spec["bAx"], spec["bAy"], 0.30 + arm_boost * 0.7, True, sc, origin)
        draw_h(cell, p1, 0, hip_y - 22 + body_bob, 56, 0.5, 0.54, body_lean, False, sc, origin)
        draw_h(cell, p4, 3, 2, 55, 0.45, 0.96, 0.0, False, sc, origin)
        draw_h(cell, p0, spec["headX"], spec["headY"] + body_bob, spec["headH"], spec["headAx"], spec["headAy"], 0.04, False, sc, origin)
        draw_h(cell, p3, spec["shX"], hip_y + spec["shY"] + body_bob, spec["fArmH"], spec["fAx"], spec["fAy"],
               0.14 + arm_boost * 0.55, False, sc, origin)

    elif arch == "tank_5":
        recoil = -10 if is_attack else 0
        draw_h(cell, p4, 24, -46, 44, 0.16, 0.80, 0.04, False, sc, origin)
        draw_w(cell, p3, 2, -19, 84, 0.5, 0.56, 0.0, False, sc, origin)
        draw_h(cell, p1, 2, -48, 52, 0.5, 0.55, body_lean * 0.5, False, sc, origin)
        draw_h(cell, p0, -6, -76, 40, 0.55, 0.72, 0.04, False, sc, origin)
        draw_w(cell, p2, -12 + recoil, -50, 64, 0.86, 0.50, 0.0, False, sc, origin)

    dr.text((6, 5), f"m{spec['num']} ({spec['lid']}) [{state}]", fill=(15, 23, 42, 255))
    return cell.convert("RGB")


def make_grid(specs_slice, out_path):
    cols = 3
    rows = math.ceil(len(specs_slice) / cols)
    grid = Image.new("RGB", (cols * 494, rows * 229), (203, 213, 225))
    for i, sp in enumerate(specs_slice):
        r, c = i // cols, i % cols
        grid.paste(render_one(sp, "idle"), (c * 494 + 2, r * 229 + 2))
        grid.paste(render_one(sp, "attack"), (c * 494 + 249, r * 229 + 2))
    grid.save(out_path, "JPEG", quality=90)


if __name__ == "__main__":
    make_grid(GEN3_SPECS[:15], os.path.join(SCRATCH_DIR, "assembled_gen3_1.jpg"))
    make_grid(GEN3_SPECS[15:], os.path.join(SCRATCH_DIR, "assembled_gen3_2.jpg"))
    print("Re-rendered calibrated assembled_gen3_1.jpg & assembled_gen3_2.jpg!")
