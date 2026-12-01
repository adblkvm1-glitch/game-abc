"""
Pipeline tách tự động toàn bộ 32 bảng ảnh Google Flow thuần 2D nhìn ngang 90°:
- 3 bảng Nhân Vật Chính -> assets/draco_rig/ (7 bộ phận cơ thể 90° + 10 mảnh giáp 90° + 8 vũ khí/cánh/vương miện 90°)
- 29 bảng Quái Vật -> assets/monsters/m01..m29/ (mỗi con 5-6 khớp xương riêng biệt p0..p5.png + manifest.json)
Bảo toàn 100% ánh sáng cyan/lửa/hồng, xóa sạch nền #00FF00 & watermark góc phải dưới!
"""

import json
import os
from collections import deque
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOAD_DIR = r"C:\Users\ADMIN\.gemini\antigravity\brain\d2a8348d-8fd3-4d53-95e5-98fbd8572dd8\.user_uploaded"
HERO_OUT = os.path.join(ROOT_DIR, "assets", "draco_rig")
MONSTER_OUT = os.path.join(ROOT_DIR, "assets", "monsters")
os.makedirs(HERO_OUT, exist_ok=True)
os.makedirs(MONSTER_OUT, exist_ok=True)

HERO_FILES = {
    "base": "media_1796113279329_dd11f690.jpg",
    "armor": "media_1796113282087_c23ae49c.jpg",
    "weapons": "media_1796113287545_b6934628.jpg",
}

# Ánh xạ chính xác 29 ảnh Quái Vật theo đúng thứ tự 29 chữ cái (01..29)
# (id_num, letter_id, vn_name, arch_type, expected_parts, filename, flip_h)
MONSTER_SPECS = [
    (1,  "o",  "Quái Vật Xác Ướp Tím",       "biped_tail",   6, "media_1796113580306_ba8b2c92.jpg", False),
    (2,  "oo", "Rô-bốt Mắt Đỏ",              "biped_pack",   6, "media_1796113601971_0d68d7a4.jpg", False),
    (3,  "ow", "Quái Thú Đá Dung Nham",      "biped_heavy",  5, "media_1796113701662_ec6db6f5.jpg", False),
    (4,  "a",  "Dơi Bóng Đêm Ánh Tím",       "winged_5",     5, "media_1796113736975_a9c811df.jpg", False),
    (5,  "aw", "Cua Khổng Lồ Đỏ Rực",        "crab_5",       5, "media_1796113810580_3d0a422a.jpg", False),
    (6,  "aa", "Bọ Cạp Thép Sa Mạc",         "scorpion_5",   5, "media_1796113894428_05ccc2c6.jpg", False),
    (7,  "c",  "Quái Vật Băng Giá",          "biped_heavy",  5, "media_1796113939820_64221377.jpg", False),
    (8,  "e",  "Nhện Cơ Khí Đen Đỏ",         "spider_5",     5, "media_1796114004457_461212a3.jpg", False),
    (9,  "ee", "Quái Vật Điện Sét Vàng",     "biped_agile",  5, "media_1796114015854_30e56d4a.jpg", False),
    (10, "i",  "Đầu Lâu Hải Tặc Sắt",        "pirate_6",     6, "media_1796114026841_4c3a90c5.jpg", False),
    (11, "u",  "Bạch Tuộc Vũ Trụ Tím",       "octopus_5",    5, "media_1796114045711_e806ea43.jpg", False),
    (12, "uw", "Chiến Binh Xương Khủng Long","dino_6",       6, "media_1796113583688_5a48a56a.jpg", False),
    (13, "b",  "Đấu Sĩ Bò Tót Sắt",          "biped_tail",   6, "media_1796113604907_3bb59790.jpg", False),
    (14, "d",  "Cá Mập Cướp Biển Cơ Khí",    "biped_tail",   6, "media_1796113704555_f30850e5.jpg", False),
    (15, "dd", "Rồng Lửa Nhí Tinh Nghịch",   "dragon_6",     6, "media_1796113739788_c2850a57.jpg", False),
    (16, "m",  "Xe Tăng Rô-bốt Mắt Laze",    "tank_5",       5, "media_1796113848954_096a3a89.jpg", False),
    (17, "n",  "Pháp Sư Bóng Đêm Mũ Nhọn",   "wizard_5",     5, "media_1796113897201_aafab636.jpg", False),
    (18, "l",  "Gấu Giáp Sắt Bắc Cực",       "biped_heavy",  5, "media_1796113942509_aaf9b744.jpg", False),
    (19, "t",  "Khỉ Đột Giáp Tím",           "biped_heavy",  5, "media_1796114008701_a41baf20.jpg", False),
    (20, "h",  "Hổ Máy Nanh Vàng",           "biped_tail",   6, "media_1796114018374_65fb2652.jpg", False),
    (21, "v",  "Voi Chiến Giáp Đồng",        "elephant_6",   6, "media_1796114023733_b4060625.jpg", False),
    (22, "k",  "Kỵ Sĩ Bóng Tối Giáp Đen",    "knight_6",     6, "media_1796114031926_3459af0d.jpg", False),
    (23, "g",  "Chim Ưng Thép Bão Tố",       "winged_5",     5, "media_1796113588245_bcdfc6d4.jpg", False),
    (24, "p",  "Phượng Hoàng Lửa Bóng Đêm",  "winged_5",     5, "media_1796113689960_95992860.jpg", False),
    (25, "q",  "Tê Giác Pháo Đài Thép",      "rhino_5",      5, "media_1796113791893_28e09879.jpg", False),
    (26, "r",  "Rồng Sấm Xanh Vũ Trụ",       "dragon_6",     6, "media_1796113862337_acd39652.jpg", False),
    (27, "s",  "Sư Tử Lửa Hoàng Kim",        "biped_tail",   6, "media_1796113920623_27a8a2cf.jpg", False),
    (28, "x",  "Rô-bốt Đại Tướng Đỏ Đen",    "overlord_5",   5, "media_1796113991216_b058bcf0.jpg", True),
    (29, "y",  "Vua Rồng Thiên Hà",          "dragon_6",     6, "media_1796114054024_75735f60.jpg", False),
]


def remove_green_chroma(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size

    # Xóa sạch watermark hình ngôi sao góc phải dưới
    wm_x, wm_y = int(w * 0.87), int(h * 0.78)
    for y in range(wm_y, h):
        for x in range(wm_x, w):
            r, g, b, _ = px[x, y]
            if g > r + 14 and g > b + 14:
                px[x, y] = (0, 0, 0, 0)

    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            max_rb = r if r > b else b
            greenness = g - max_rb
            if greenness > 34 and g > 68:
                px[x, y] = (0, 0, 0, 0)
            elif greenness > 13 and g > 50:
                new_g = min(g, max_rb)
                new_a = max(0, min(255, int(255 * (1.0 - (greenness - 13) / 23.0))))
                px[x, y] = (r, new_g, b, new_a)
            elif greenness > 5:
                px[x, y] = (r, min(g, max_rb), b, a)
    return rgba


def crop_tight(img: Image.Image, alpha_thresh: int = 25) -> Image.Image:
    w, h = img.size
    px = img.load()
    min_x, min_y, max_x, max_y = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            if px[x, y][3] > alpha_thresh:
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y
                found = True
    if not found:
        return Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    pad = 2
    return img.crop((max(0, min_x - pad), max(0, min_y - pad), min(w, max_x + 1 + pad), min(h, max_y + 1 + pad)))


def find_components(rgba: Image.Image, min_pixels: int = 300):
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    comps = []
    for y in range(h):
        row = y * w
        for x in range(w):
            idx = row + x
            if visited[idx] or px[x, y][3] <= 35:
                continue
            q = deque([(x, y)])
            visited[idx] = 1
            pixels = []
            min_x = max_x = x
            min_y = max_y = y
            while q:
                cx, cy = q.popleft()
                pixels.append((cx, cy))
                if cx < min_x: min_x = cx
                if cx > max_x: max_x = cx
                if cy < min_y: min_y = cy
                if cy > max_y: max_y = cy
                for ny in (cy - 1, cy, cy + 1):
                    if ny < 0 or ny >= h:
                        continue
                    nrow = ny * w
                    for nx in (cx - 1, cx, cx + 1):
                        if nx < 0 or nx >= w:
                            continue
                        nidx = nrow + nx
                        if not visited[nidx] and px[nx, ny][3] > 22:
                            visited[nidx] = 1
                            q.append((nx, ny))
            if len(pixels) >= min_pixels:
                comps.append({
                    "count": len(pixels),
                    "bbox": [min_x, min_y, max_x, max_y],
                    "cx": (min_x + max_x) / 2.0,
                    "cy": (min_y + max_y) / 2.0,
                    "pixels": pixels,
                })
    return comps


def merge_nearby_components(comps, target_count: int):
    """
    Nếu số cụm nhiều hơn target_count (ví dụ: ngọn lửa rời khỏi miệng Rồng #15, hoặc 2 chiếc giày rời nhau của Pháp Sư #17),
    gộp 2 cụm gần nhau nhất lại cho tới khi đúng target_count!
    """
    comps = list(comps)
    while len(comps) > target_count:
        best_pair = None
        best_dist = 1e18
        for i in range(len(comps)):
            for j in range(i + 1, len(comps)):
                b1 = comps[i]["bbox"]
                b2 = comps[j]["bbox"]
                # Khoảng cách cạnh giữa 2 bbox
                dx = max(0, max(b1[0] - b2[2], b2[0] - b1[2]))
                dy = max(0, max(b1[1] - b2[3], b2[1] - b1[3]))
                dist = (dx * dx + dy * dy) ** 0.5
                # Ưu tiên gộp cụm nhỏ vào cụm sát cạnh
                size_bias = min(comps[i]["count"], comps[j]["count"]) * 0.002
                score = dist + size_bias
                if score < best_dist:
                    best_dist = score
                    best_pair = (i, j)
        i, j = best_pair
        c1, c2 = comps[i], comps[j]
        merged_pixels = c1["pixels"] + c2["pixels"]
        nb = [
            min(c1["bbox"][0], c2["bbox"][0]),
            min(c1["bbox"][1], c2["bbox"][1]),
            max(c1["bbox"][2], c2["bbox"][2]),
            max(c1["bbox"][3], c2["bbox"][3]),
        ]
        comps[i] = {
            "count": len(merged_pixels),
            "bbox": nb,
            "cx": (nb[0] + nb[2]) / 2.0,
            "cy": (nb[1] + nb[3]) / 2.0,
            "pixels": merged_pixels,
        }
        comps.pop(j)
    return comps


def comp_to_image(rgba: Image.Image, comp, max_dim: int = 210, flip_h: bool = False) -> Image.Image:
    px = rgba.load()
    min_x, min_y, max_x, max_y = comp["bbox"]
    cw = max_x - min_x + 1
    ch = max_y - min_y + 1
    sub = Image.new("RGBA", (cw + 4, ch + 4), (0, 0, 0, 0))
    spx = sub.load()
    for (cx, cy) in comp["pixels"]:
        spx[cx - min_x + 2, cy - min_y + 2] = px[cx, cy]
    if flip_h:
        sub = sub.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    if max(sub.size) > max_dim:
        sc = max_dim / max(sub.size)
        sub = sub.resize((max(1, int(sub.size[0] * sc)), max(1, int(sub.size[1] * sc))), Image.Resampling.LANCZOS)
    return sub


def extract_hero_90():
    print("=== 1. Extracting 90-degree HERO BASE, ARMOR, WEAPONS ===")
    # 1A. Base body: 7 bộ phận xếp 1 hàng ngang từ trái -> phải
    base_rgba = remove_green_chroma(Image.open(os.path.join(UPLOAD_DIR, HERO_FILES["base"])))
    base_comps = find_components(base_rgba, min_pixels=500)
    base_comps = merge_nearby_components(base_comps, 7)
    base_comps.sort(key=lambda c: c["cx"])
    base_names = ["head", "torso", "shorts", "arm_u", "arm_l", "thigh", "shin"]
    for name, comp in zip(base_names, base_comps):
        im = comp_to_image(base_rgba, comp, max_dim=210)
        im.save(os.path.join(HERO_OUT, f"{name}.png"))
        print(f"  Hero base {name}: {im.size}")

    # 1B. Armor: 2 rows x 5 cols
    armor_rgba = remove_green_chroma(Image.open(os.path.join(UPLOAD_DIR, HERO_FILES["armor"])))
    w, h = armor_rgba.size
    armor_names = [
        "boot", "shin_armor", "thigh_armor", "belt", "chest",
        "shoulder", "bracer", "gauntlet", "visor", "helmet"
    ]
    idx = 0
    for r in range(2):
        for c in range(5):
            cell = crop_tight(armor_rgba.crop((int(c * w / 5), int(r * h / 2), int((c + 1) * w / 5), int((r + 1) * h / 2))))
            if max(cell.size) > 210:
                sc = 210 / max(cell.size)
                cell = cell.resize((max(1, int(cell.size[0] * sc)), max(1, int(cell.size[1] * sc))), Image.Resampling.LANCZOS)
            name = armor_names[idx]
            idx += 1
            cell.save(os.path.join(HERO_OUT, f"{name}.png"))
            # Đồng thời ghi đè cả tên rút gọn cũ (shin/thigh) tránh xung đột
            if name == "shin_armor":
                cell.save(os.path.join(HERO_OUT, "shin_eq.png"))
            elif name == "thigh_armor":
                cell.save(os.path.join(HERO_OUT, "thigh_eq.png"))
    print("  Hero 10 armor pieces saved!")

    # 1C. Weapons: 2 rows x 4 cols
    wp_rgba = remove_green_chroma(Image.open(os.path.join(UPLOAD_DIR, HERO_FILES["weapons"])))
    w, h = wp_rgba.size
    wp_names = ["pistol", "sword_lv1", "shield", "jetpack", "wing", "cannon", "sword_lv3", "crown"]
    idx = 0
    for r in range(2):
        for c in range(4):
            cell = crop_tight(wp_rgba.crop((int(c * w / 4), int(r * h / 2), int((c + 1) * w / 4), int((r + 1) * h / 2))))
            if max(cell.size) > 220:
                sc = 220 / max(cell.size)
                cell = cell.resize((max(1, int(cell.size[0] * sc)), max(1, int(cell.size[1] * sc))), Image.Resampling.LANCZOS)
            cell.save(os.path.join(HERO_OUT, f"{wp_names[idx]}.png"))
            idx += 1
    print("  Hero 8 weapon/wing pieces saved!")


def extract_all_29_monsters():
    print("\n=== 2. Extracting ALL 29 MONSTER 2D RIGS ===")
    manifest = []

    for (num, lid, vn_name, arch, expected_parts, fname, flip_h) in MONSTER_SPECS:
        src = os.path.join(UPLOAD_DIR, fname)
        rgba = remove_green_chroma(Image.open(src))
        w, h = rgba.size
        mdir = os.path.join(MONSTER_OUT, f"m{num:02d}")
        os.makedirs(mdir, exist_ok=True)

        comps = find_components(rgba, min_pixels=320)

        if num == 28:
            # #28 Rô-bốt Đại Tướng có 6 cụm (thừa 1 thân chính diện ở cột 2 dưới).
            # Chọn đúng 5 cụm thuần 2D nhìn ngang: head (trên-trái), torso_side (dưới-trái), arm_halberd (giữa), leg (phải-giữa), wing (phải)
            comps = merge_nearby_components(comps, 6)
            # Xác định cụm theo vị trí:
            head_c = min([c for c in comps if c["cx"] < w * 0.25], key=lambda c: c["cy"])
            torso_side_c = max([c for c in comps if c["cx"] < w * 0.25], key=lambda c: c["cy"])
            right_three = sorted([c for c in comps if c["cx"] > w * 0.36], key=lambda c: c["cx"])
            selected = [head_c, torso_side_c] + right_three[:3]
        else:
            comps = merge_nearby_components(comps, expected_parts)
            selected = sorted(comps, key=lambda c: c["cx"])

        part_meta = []
        for idx, comp in enumerate(selected):
            im = comp_to_image(rgba, comp, max_dim=200, flip_h=flip_h)
            out_p = os.path.join(mdir, f"p{idx}.png")
            im.save(out_p)
            part_meta.append({"file": f"assets/monsters/m{num:02d}/p{idx}.png", "w": im.size[0], "h": im.size[1]})

        manifest.append({
            "num": num,
            "letterId": lid,
            "name": vn_name,
            "arch": arch,
            "parts": part_meta,
        })
        print(f"  m{num:02d} ({lid}) {vn_name}: {len(part_meta)} parts -> {[ (p['w'], p['h']) for p in part_meta ]}")

    with open(os.path.join(MONSTER_OUT, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"\nDONE! Saved manifest.json with {len(manifest)} monsters!")


if __name__ == "__main__":
    extract_hero_90()
    extract_all_29_monsters()
