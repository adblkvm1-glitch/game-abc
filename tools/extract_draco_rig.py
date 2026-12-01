"""
Tách tự động 3 bảng ảnh Google Flow thành bộ phận gắn xương 2D (assets/draco_rig/):
- Ảnh 1 (Base Body): đầu trọc, thân cởi trần, quần đùi xanh, bắp tay trái/phải, cẳng tay trái/phải, đùi trái/phải, bắp chân+bàn chân trái/phải
- Ảnh 2 (10 mảnh giáp): boot, shin, thigh, belt, chest, shoulder, bracer, gauntlet, visor, helmet
- Ảnh 3 (8 món vũ khí/cánh/vương miện): pistol, sword_lv1, shield, jetpack, wing, cannon, sword_lv3, crown
Bảo toàn 100% hiệu ứng ánh sáng xanh lam (cyan glow) nhờ lọc theo độ lệch greenness = G - max(R, B).
"""

import os
import sys
from collections import deque
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "assets", "draco_rig")
os.makedirs(OUT_DIR, exist_ok=True)


def remove_green_keep_cyan(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size

    # Xóa watermark ngôi sao góc phải dưới
    wm_x, wm_y = int(w * 0.88), int(h * 0.82)
    for y in range(wm_y, h):
        for x in range(wm_x, w):
            r, g, b, _ = px[x, y]
            if g > r + 15 and g > b + 15:
                px[x, y] = (0, 0, 0, 0)

    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            max_rb = r if r > b else b
            greenness = g - max_rb

            # Nền #00FF00 có greenness rất cao (~200-255), còn ánh sáng cyan (R=100,G=240,B=255) có greenness <= 0!
            if greenness > 36 and g > 70:
                px[x, y] = (0, 0, 0, 0)
            elif greenness > 14 and g > 55:
                new_g = min(g, max_rb)
                new_a = max(0, min(255, int(255 * (1.0 - (greenness - 14) / 24.0))))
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
    pad = 3
    return img.crop((max(0, min_x - pad), max(0, min_y - pad), min(w, max_x + 1 + pad), min(h, max_y + 1 + pad)))


def extract_components(rgba: Image.Image, min_pixels: int = 350):
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    comps = []

    for y in range(h):
        row_off = y * w
        for x in range(w):
            idx = row_off + x
            if visited[idx] or px[x, y][3] <= 30:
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
                        if not visited[nidx] and px[nx, ny][3] > 20:
                            visited[nidx] = 1
                            q.append((nx, ny))
            if len(pixels) >= min_pixels:
                comps.append({
                    "count": len(pixels),
                    "bbox": (min_x, min_y, max_x, max_y),
                    "cx": (min_x + max_x) / 2.0,
                    "cy": (min_y + max_y) / 2.0,
                    "pixels": pixels,
                })
    return comps


def save_component(rgba: Image.Image, comp, out_name: str, max_dim: int = 240):
    px = rgba.load()
    min_x, min_y, max_x, max_y = comp["bbox"]
    cw = max_x - min_x + 1
    ch = max_y - min_y + 1
    sub = Image.new("RGBA", (cw + 4, ch + 4), (0, 0, 0, 0))
    spx = sub.load()
    for (cx, cy) in comp["pixels"]:
        spx[cx - min_x + 2, cy - min_y + 2] = px[cx, cy]
    # Thu gọn kích thước vừa đủ nét cho web canvas
    if max(sub.size) > max_dim:
        scale = max_dim / max(sub.size)
        sub = sub.resize((max(1, int(sub.size[0] * scale)), max(1, int(sub.size[1] * scale))), Image.Resampling.LANCZOS)
    path = os.path.join(OUT_DIR, f"{out_name}.png")
    sub.save(path)
    return path, sub.size


def extract_grid_sheet(src_path: str, rows: int, cols: int, names: list):
    img = Image.open(src_path)
    clean = remove_green_keep_cyan(img)
    w, h = clean.size
    cell_w = w / cols
    cell_h = h / rows
    saved = []
    idx = 0
    for r in range(rows):
        for c in range(cols):
            name = names[idx]
            idx += 1
            box = (int(c * cell_w), int(r * cell_h), int((c + 1) * cell_w), int((r + 1) * cell_h))
            cell = crop_tight(clean.crop(box))
            if max(cell.size) > 220:
                sc = 220 / max(cell.size)
                cell = cell.resize((max(1, int(cell.size[0] * sc)), max(1, int(cell.size[1] * sc))), Image.Resampling.LANCZOS)
            out_path = os.path.join(OUT_DIR, f"{name}.png")
            cell.save(out_path)
            saved.append((name, cell.size))
    return saved


def extract_base_body(src_path: str):
    """
    Ảnh 1 (1024x1024) gồm các cụm:
    - Đầu + Thân trên (ở giữa trên) -> tách ngang cổ thành head.png & torso.png!
    - Quần đùi xanh (giữa thân) -> shorts.png
    - Bắp tay trái (trái trên), Cẳng tay trái (trái giữa) -> arm_u_back.png, arm_l_back.png
    - Bắp tay phải (phải trên), Cẳng tay phải (phải giữa) -> arm_u_front.png, arm_l_front.png
    - 2 Chân trần (dưới giữa) -> tách ngang khớp gối thành thigh_back, shin_back, thigh_front, shin_front!
    """
    img = Image.open(src_path)
    clean = remove_green_keep_cyan(img)
    w, h = clean.size
    comps = extract_components(clean, min_pixels=800)

    # In thông tin các cụm để định vị chính xác
    print(f"Base body components ({len(comps)}):")
    for i, c in enumerate(comps):
        print(f"  [{i}] count={c['count']} bbox={c['bbox']} center=({c['cx']:.0f},{c['cy']:.0f})")

    # 1. Đầu + Thân trên: cụm lớn nhất nằm ở phần trên (cy < h*0.45, cx gần giữa)
    head_torso = max([c for c in comps if c["cy"] < h * 0.45 and abs(c["cx"] - w * 0.5) < w * 0.2], key=lambda c: c["count"])
    # Tách ngang cổ: tìm hàng y hẹp nhất giữa y=22%..31% của ảnh gốc trong bbox head_torso
    ht_min_x, ht_min_y, ht_max_x, ht_max_y = head_torso["bbox"]
    px = clean.load()
    neck_y = int(ht_min_y + (ht_max_y - ht_min_y) * 0.50)
    min_width = 9999
    for y in range(int(ht_min_y + (ht_max_y - ht_min_y) * 0.42), int(ht_min_y + (ht_max_y - ht_min_y) * 0.58)):
        row_xs = [x for x in range(ht_min_x, ht_max_x + 1) if px[x, y][3] > 60]
        if row_xs:
            rw = row_xs[-1] - row_xs[0]
            if rw < min_width:
                min_width = rw
                neck_y = y
    print(f"  -> Auto neck split y={neck_y} (width={min_width})")

    # Xuất head.png (kèm 12px cổ dưới để khớp mượt khi gật đầu) và torso.png
    ht_img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ht_px = ht_img.load()
    for (cx, cy) in head_torso["pixels"]:
        ht_px[cx, cy] = px[cx, cy]

    head_crop = crop_tight(ht_img.crop((ht_min_x, ht_min_y, ht_max_x + 1, neck_y + 10)))
    torso_crop = crop_tight(ht_img.crop((ht_min_x, neck_y - 6, ht_max_x + 1, ht_max_y + 1)))
    for name, im in [("head", head_crop), ("torso", torso_crop)]:
        if max(im.size) > 220:
            sc = 220 / max(im.size)
            im = im.resize((max(1, int(im.size[0] * sc)), max(1, int(im.size[1] * sc))), Image.Resampling.LANCZOS)
        im.save(os.path.join(OUT_DIR, f"{name}.png"))

    # 2. Quần đùi xanh (shorts): nằm ở giữa (cy khoảng 48%..65%, cx gần giữa)
    shorts = min([c for c in comps if c is not head_torso and h * 0.45 < c["cy"] < h * 0.68 and abs(c["cx"] - w * 0.5) < w * 0.18], key=lambda c: abs(c["cx"] - w * 0.5))
    save_component(clean, shorts, "shorts", 200)

    # 3. Hai cánh tay bên trái (cx < w*0.38): trên là bắp tay, dưới là cẳng tay+nắm đấm
    left_arms = sorted([c for c in comps if c["cx"] < w * 0.38], key=lambda c: c["cy"])
    save_component(clean, left_arms[0], "arm_u_back", 180)
    save_component(clean, left_arms[1], "arm_l_back", 180)

    # 4. Hai cánh tay bên phải (cx > w*0.60, cy < h*0.64): trên là bắp tay, dưới là cẳng tay+nắm đấm
    right_arms = sorted([c for c in comps if c["cx"] > w * 0.60 and c["cy"] < h * 0.64], key=lambda c: c["cy"])
    save_component(clean, right_arms[0], "arm_u_front", 180)
    save_component(clean, right_arms[1], "arm_l_front", 180)

    # 5. Hai chân trần (cy > h*0.65, count > 5000): trái & phải -> tách thêm đùi (thigh) và cẳng chân+bàn chân (shin) tại khớp gối (44% chiều cao chân)
    legs = sorted([c for c in comps if c["cy"] > h * 0.65 and c["count"] > 5000], key=lambda c: c["cx"])
    for tag, leg in zip(["back", "front"], legs[:2]):
        lmin_x, lmin_y, lmax_x, lmax_y = leg["bbox"]
        knee_y = int(lmin_y + (lmax_y - lmin_y) * 0.42)
        leg_img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
        lpx = leg_img.load()
        for (cx, cy) in leg["pixels"]:
            lpx[cx, cy] = px[cx, cy]

        thigh = crop_tight(leg_img.crop((lmin_x, lmin_y, lmax_x + 1, knee_y + 10)))
        shin = crop_tight(leg_img.crop((lmin_x, knee_y - 10, lmax_x + 1, lmax_y + 1)))
        for part_name, im in [(f"thigh_{tag}", thigh), (f"shin_{tag}", shin)]:
            if max(im.size) > 200:
                sc = 200 / max(im.size)
                im = im.resize((max(1, int(im.size[0] * sc)), max(1, int(im.size[1] * sc))), Image.Resampling.LANCZOS)
            im.save(os.path.join(OUT_DIR, f"{part_name}.png"))

    print("Saved base body parts successfully!")


if __name__ == "__main__":
    base_img = sys.argv[1]
    armor_img = sys.argv[2]
    weapon_img = sys.argv[3]

    extract_base_body(base_img)
    print("Armor:", extract_grid_sheet(armor_img, 2, 5, [
        "boot", "shin", "thigh", "belt", "chest",
        "shoulder", "bracer", "gauntlet", "visor", "helmet"
    ]))
    print("Weapons:", extract_grid_sheet(weapon_img, 2, 4, [
        "pistol", "sword_lv1", "shield", "jetpack",
        "wing", "cannon", "sword_lv3", "crown"
    ]))
