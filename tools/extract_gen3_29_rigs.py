"""
Pipeline tách tự động & chuẩn hóa 29 Quái Vật Thế Hệ 3 (m59..m87):
- Tách nền #00FF00 + khử viền xanh (Green Despill) bảo toàn 100% chi tiết cyan/xanh dương/vàng/tím/đỏ
- Xử lý chính xác bố cục 2 hàng của rig_m79 và bố cục 7 mảnh (loại thân chính diện thừa) của rig_m80
- Chuẩn hóa chiều quay sang TRÁI cho từng bộ phận theo flip_mask đã kiểm tra từng mảnh
- Nối vào assets/monsters/manifest.json (tổng 87 Quái Vật = m01..m87)
- Xuất bảng kiểm định trực quan từng mảnh xương (parts_check_gen3_1.jpg, parts_check_gen3_2.jpg)!
"""

import glob
import json
import os
from collections import deque
from PIL import Image, ImageDraw

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRAIN_DIR = r"C:\Users\ADMIN\.gemini\antigravity\brain\692dc950-f286-4aa1-9eaf-cc47f87755e4"
SCRATCH_DIR = os.path.join(BRAIN_DIR, "scratch")
MONSTER_OUT = os.path.join(ROOT_DIR, "assets", "monsters")
BG_OUT = os.path.join(ROOT_DIR, "assets", "backgrounds")
os.makedirs(SCRATCH_DIR, exist_ok=True)
os.makedirs(MONSTER_OUT, exist_ok=True)
os.makedirs(BG_OUT, exist_ok=True)

# (num, lid, vn_name, arch, expected_parts, rig_prefix, flip_mask)
GEN3_MONSTER_SPECS = [
    (59, "o",  "Tướng Quân Nhân Sư Máy Vàng",     "neo_biped",  6, "rig_m59", (1, 1, 1, 1, 1, 0)),
    (60, "oo", "Siêu Rô-bốt Đua Công Thức Đỏ",    "neo_biped",  6, "rig_m60", (1, 1, 1, 1, 1, 1)),
    (61, "ow", "Thủ Lĩnh Gô-lem Nam Châm Điện",   "neo_biped",  5, "rig_m61", (1, 1, 1, 1, 1)),
    (62, "a",  "Thủy Quái Cá Chuồn Phản Lực",     "neo_winged", 5, "rig_m62", (0, 0, 0, 0, 0)),
    (63, "aw", "Thỏ Máy Ánh Trăng Giáp Bạc",      "neo_biped",  6, "rig_m63", (0, 0, 0, 1, 0, 0)),
    (64, "aa", "Rô-bốt Khổng Lồ Cần Cẩu Vàng",    "neo_biped",  5, "rig_m64", (1, 1, 1, 1, 1)),
    (65, "c",  "Tướng Quân Cánh Cụt Đế Vương",    "neo_biped",  6, "rig_m65", (1, 1, 1, 1, 1, 0)),
    (66, "e",  "Chiến Xa Rô-bốt Xe Lu Thép",      "tank_5",     5, "rig_m66", (1, 1, 1, 1, 1)),
    (67, "ee", "Võ Sĩ Cáo Chín Đuôi Lửa Tím",     "neo_biped",  6, "rig_m67", (0, 0, 0, 0, 0, 0)),
    (68, "i",  "Kỵ Sĩ Cá Ngựa Thiết Giáp Vàng",   "neo_cobra",  5, "rig_m68", (1, 1, 0, 0, 0)),
    (69, "u",  "Chúa Tể Lửa Hỏa Diệm Sơn",        "neo_hover",  5, "rig_m69", (1, 1, 1, 1, 0)),
    (70, "uw", "Khủng Long Cánh Thép Sấm Sét",    "neo_winged", 5, "rig_m70", (0, 0, 0, 0, 0)),
    (71, "b",  "Võ Sĩ Chuột Túi Đấm Bốc Lửa",     "neo_biped",  6, "rig_m71", (1, 1, 1, 1, 1, 0)),
    (72, "d",  "Chiến Thần Cá Kiếm Giáp Bạc",     "neo_biped",  6, "rig_m72", (0, 0, 0, 0, 0, 0)),
    (73, "dd", "Rồng Vàng Ánh Sáng Mặt Trời",     "neo_dragon", 6, "rig_m73", (0, 0, 0, 0, 0, 0)),
    (74, "m",  "Siêu Rô-bốt Máy Xúc Khổng Lồ",    "neo_biped",  5, "rig_m74", (1, 1, 1, 0, 1)),
    (75, "n",  "Thần Hươu Sừng Sao Pha Lê",       "neo_biped",  6, "rig_m75", (1, 0, 0, 0, 0, 0)),
    (76, "l",  "Tướng Quân Hải Mã Băng Tuyết",    "neo_biped",  6, "rig_m76", (1, 1, 1, 1, 1, 1)),
    (77, "t",  "Tư Lệnh Rô-bốt Tên Lửa Vũ Trụ",   "neo_biped",  6, "rig_m77", (1, 1, 1, 1, 1, 0)),
    (78, "h",  "Sói Máy Lửa Đỏ Siêu Tốc",         "neo_biped",  6, "rig_m78", (1, 1, 1, 1, 0, 0)),
    (79, "v",  "Khổng Lồ Rùa Thép Pháo Đài",      "neo_biped",  6, "rig_m79", (0, 0, 1, 0, 0, 0)),
    (80, "k",  "Hiệp Sĩ Càng Kéo Thép Đỏ",        "neo_biped",  6, "rig_m80", (0, 0, 0, 0, 0, 0)),
    (81, "g",  "Vua Gấu Lửa Giáp Hoàng Kim",      "neo_biped",  6, "rig_m81", (0, 0, 0, 0, 0, 0)),
    (82, "p",  "Rô-bốt Pha Lê Đèn Chiếu Sáng",    "neo_hover",  5, "rig_m82", (0, 0, 0, 0, 0)),
    (83, "q",  "Chiến Thần Trâu Thiết Giáp Cam",  "neo_biped",  6, "rig_m83", (0, 0, 0, 0, 0, 0)),
    (84, "r",  "Siêu Rô-bốt Hiệp Sĩ Ngân Hà",     "neo_biped",  6, "rig_m84", (1, 1, 1, 1, 1, 0)),
    (85, "s",  "Pháp Sư Sao Băng Vũ Trụ",         "neo_hover",  5, "rig_m85", (1, 1, 1, 1, 0)),
    (86, "x",  "Chiến Thần Rô-bốt Vòi Rồng Đỏ",   "neo_biped",  6, "rig_m86", (1, 1, 1, 1, 1, 0)),
    (87, "y",  "Thần Điểu Đại Bàng Vàng Ngân Hà", "neo_dragon", 6, "rig_m87", (0, 0, 0, 0, 0, 0)),
]


def find_latest_file(prefix: str):
    if not prefix:
        return None
    candidates = []
    for ext in ("jpg", "jpeg", "png", "webp"):
        candidates.extend(glob.glob(os.path.join(BRAIN_DIR, f"{prefix}_*.{ext}")))
        candidates.extend(glob.glob(os.path.join(BRAIN_DIR, f"{prefix}.{ext}")))
    if not candidates:
        return None
    candidates.sort(key=lambda p: os.path.getmtime(p), reverse=True)
    return candidates[0]


def remove_green_chroma(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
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


def find_components(rgba: Image.Image, min_pixels: int = 600):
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
    comps = list(comps)
    while len(comps) > target_count:
        best_pair = None
        best_dist = 1e18
        for i in range(len(comps)):
            for j in range(i + 1, len(comps)):
                b1 = comps[i]["bbox"]
                b2 = comps[j]["bbox"]
                dx = max(0, max(b1[0] - b2[2], b2[0] - b1[2]))
                dy = max(0, max(b1[1] - b2[3], b2[1] - b1[3]))
                dist = (dx * dx + dy * dy) ** 0.5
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


def comp_to_image(rgba: Image.Image, comp, max_dim: int = 200, flip_h: bool = False) -> Image.Image:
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


def build_parts_sheet(rows_data, out_file):
    row_h = 115
    col_w = 135
    sheet = Image.new("RGB", (930, len(rows_data) * row_h + 20), (241, 245, 249))
    draw = ImageDraw.Draw(sheet)
    for r_idx, (num, lid, arch, parts_imgs) in enumerate(rows_data):
        y0 = 10 + r_idx * row_h
        draw.line([(0, y0 + row_h - 2), (930, y0 + row_h - 2)], fill=(203, 213, 225), width=1)
        draw.text((8, y0 + 8), f"m{num:02d} ({lid})\n{arch}", fill=(15, 23, 42))
        for p_idx, pim in enumerate(parts_imgs):
            x0 = 115 + p_idx * col_w
            sc = min(96 / max(1, pim.width), 96 / max(1, pim.height))
            tw, th = max(1, int(pim.width * sc)), max(1, int(pim.height * sc))
            thumb = pim.resize((tw, th), Image.Resampling.LANCZOS)
            sheet.paste(thumb, (x0 + (110 - tw) // 2, y0 + 14 + (96 - th) // 2), thumb)
            draw.text((x0 + 4, y0 + 2), f"p{p_idx} ({pim.width}x{pim.height})", fill=(100, 116, 139))
    sheet.save(out_file, "JPEG", quality=88)


def main():
    manifest_path = os.path.join(MONSTER_OUT, "manifest.json")
    base_manifest = []
    if os.path.exists(manifest_path):
        with open(manifest_path, "r", encoding="utf-8") as f:
            existing = json.load(f)
            base_manifest = [m for m in existing if m.get("num", 0) <= 58]

    new_entries = []
    sheet_rows = []

    bg_done = 0
    for (num, lid, vn_name, arch, expected_parts, rig_prefix, flip_mask) in GEN3_MONSTER_SPECS:
        # Chuẩn hóa Background AI mới (bg_59.jpg .. bg_87.jpg) về đúng 1280x716
        bg_src = find_latest_file(f"bg_{num}")
        if bg_src:
            im_bg = Image.open(bg_src).convert("RGB")
            if im_bg.size != (1280, 716):
                im_bg = im_bg.resize((1280, 716), Image.Resampling.LANCZOS)
            im_bg.save(os.path.join(BG_OUT, f"bg_{num:02d}.jpg"), "JPEG", quality=88, optimize=True)
            bg_done += 1

        mdir = os.path.join(MONSTER_OUT, f"m{num:02d}")
        os.makedirs(mdir, exist_ok=True)
        part_meta = []
        saved_imgs = []

        if rig_prefix is None:
            # Đã dựng sẵn bộ xương vector Spine2D (m76 & m87)
            for idx in range(expected_parts):
                pfile = os.path.join(mdir, f"p{idx}.png")
                im = Image.open(pfile).convert("RGBA")
                saved_imgs.append(im)
                part_meta.append({"file": f"assets/monsters/m{num:02d}/p{idx}.png", "w": im.size[0], "h": im.size[1]})
        else:
            rig_src = find_latest_file(rig_prefix)
            if not rig_src:
                raise RuntimeError(f"Missing rig image for m{num:02d} ({rig_prefix})")
            rgba = remove_green_chroma(Image.open(rig_src))
            w0, h0 = rgba.size
            comps = find_components(rgba, min_pixels=450)

            if num == 79:
                # Bố cục 2 hàng: mai rùa lớn nhất bên phải (p5), hàng trên 3 mảnh (head, torso, back_arm), hàng dưới 2 mảnh (hammer_arm, leg)
                comps = merge_nearby_components(comps, 6)
                shell_c = max(comps, key=lambda c: c["cx"])
                rem = [c for c in comps if c is not shell_c]
                rem_by_y = sorted(rem, key=lambda c: c["cy"])
                top3 = sorted(rem_by_y[:3], key=lambda c: c["cx"])
                bot2 = sorted(rem_by_y[3:], key=lambda c: c["cx"])
                selected = top3 + bot2 + [shell_c]
            elif num == 80:
                # Có 7 mảnh (cột đầu bên trái có mũ trên + thân chính diện thừa ở dưới): bỏ thân chính diện thừa!
                comps = merge_nearby_components(comps, 7)
                left_two = sorted(comps, key=lambda c: c["cx"])[:2]
                head_c = min(left_two, key=lambda c: c["cy"])
                extra_front_torso = max(left_two, key=lambda c: c["cy"])
                right_five = sorted([c for c in comps if c is not head_c and c is not extra_front_torso], key=lambda c: c["cx"])
                selected = [head_c] + right_five[:5]
            else:
                if len(comps) > expected_parts:
                    comps = merge_nearby_components(comps, expected_parts)
                selected = sorted(comps, key=lambda c: c["cx"])

            for idx, comp in enumerate(selected):
                do_flip = bool(flip_mask[idx]) if idx < len(flip_mask) else False
                im = comp_to_image(rgba, comp, max_dim=200, flip_h=do_flip)
                out_p = os.path.join(mdir, f"p{idx}.png")
                im.save(out_p)
                saved_imgs.append(im)
                part_meta.append({"file": f"assets/monsters/m{num:02d}/p{idx}.png", "w": im.size[0], "h": im.size[1]})

        new_entries.append({
            "num": num,
            "letterId": lid,
            "name": vn_name,
            "arch": arch,
            "parts": part_meta,
        })
        sheet_rows.append((num, lid, arch, saved_imgs))
        status = "OK" if len(part_meta) == expected_parts else f"WARN({len(part_meta)}!={expected_parts})"
        print(f"  [{status}] m{num:02d} ({lid}) {vn_name}: {[(p['w'], p['h']) for p in part_meta]}")

    full_manifest = base_manifest + new_entries
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(full_manifest, f, ensure_ascii=False, indent=2)

    build_parts_sheet(sheet_rows[:15], os.path.join(SCRATCH_DIR, "parts_check_gen3_1.jpg"))
    build_parts_sheet(sheet_rows[15:], os.path.join(SCRATCH_DIR, "parts_check_gen3_2.jpg"))
    print(f"\nDONE: Extracted 29/29 AI rigs & {bg_done}/29 AI backgrounds! Manifest total = {len(full_manifest)} monsters!")


if __name__ == "__main__":
    main()
