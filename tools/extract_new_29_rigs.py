"""
Pipeline xử lý & tách tự động 29 Quái Vật Mới (m30..m58) + chuẩn hóa 29 Background Mới (bg_30..bg_58):
- Tách nền xanh #00FF00 + khử viền xanh (Green Despill) bảo toàn 100% màu xanh dương/cyan/vàng/tím/đỏ
- Lọc nhiễu nhãn chữ nhỏ (ví dụ rig_m40) & chuẩn hóa chiều quay sang TRÁI cho từng bộ phận theo flip_mask
- Xuất ảnh bảng kiểm tra trực quan (parts_check_1.jpg, parts_check_2.jpg) để kiểm định 100% từng mảnh!
"""

import glob
import json
import os
from collections import deque
from PIL import Image, ImageDraw

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BRAIN_DIR = r"C:\Users\ADMIN\.gemini\antigravity\brain\41e0043f-5013-4905-9a6d-fc9376ee1628"
SCRATCH_DIR = os.path.join(BRAIN_DIR, "scratch")
MONSTER_OUT = os.path.join(ROOT_DIR, "assets", "monsters")
BG_OUT = os.path.join(ROOT_DIR, "assets", "backgrounds")
os.makedirs(SCRATCH_DIR, exist_ok=True)
os.makedirs(MONSTER_OUT, exist_ok=True)
os.makedirs(BG_OUT, exist_ok=True)

# (num, lid, vn_name, arch, expected_parts, rig_prefix, bg_prefix, flip_mask)
NEW_MONSTER_SPECS = [
    (30, "o",  "Chiến Thần Sói A-nu-bít",     "fullarm_tail_6", 6, "test_m30_anubis_rig", "bg_30", (0,0,0,0,0,0)),
    (31, "oo", "Võ Sĩ Sa-mu-rai Rô-bốt",      "fullarm_5",      5, "rig_m31", "bg_31",             (1,1,1,1,1)),
    (32, "ow", "Khổng Lồ Tinh Thể Pha Lê",    "fullarm_5",      5, "rig_m32", "enchanted_crystal_cavern_bg", (1,1,1,1,1)),
    (33, "a",  "Cú Mèo Máy Đồng Hồ Vàng",     "winged_5",       5, "rig_m33", "bg_33",             (1,1,0,1,0)),
    (34, "aw", "Tôm Hùm Pháo Thủy Lôi",       "fullarm_tail_6", 6, "rig_m34", "bg_34",             (1,1,1,1,0,0)),
    (35, "aa", "Bọ Hung Thiết Giáp Vàng",     "fullarm_tail_6", 6, "rig_m35", "bg_35",             (1,1,1,1,1,0)),
    (36, "c",  "Sói Băng Bắc Cực Giáp Bạc",   "fullarm_tail_6", 6, "rig_m36", "bg_36",             (1,1,1,1,1,0)),
    (37, "e",  "Ong Bắp Cày Cơ Khí",          "winged_5",       5, "rig_m37", "bg_37",             (1,1,0,1,0)),
    (38, "ee", "Thần Đèn Vũ Trụ Ánh Sao",     "hover_5",        5, "rig_m38", "bg_38",             (1,1,1,1,1)),
    (39, "i",  "Thuyền Trưởng Bạch Tuộc Đỏ",  "fullarm_tail_6", 6, "rig_m39", "bg_39",             (1,1,1,1,1,0)),
    (40, "u",  "Sứa Điện Ngân Hà Tím",        "hover_5",        5, "rig_m40", "bg_40",             (1,1,1,1,0)),
    (41, "uw", "Khủng Long Ba Sừng Giáp Lửa", "fullarm_tail_6", 6, "rig_m41", "bg_41",             (0,0,0,0,0,0)),
    (42, "b",  "Gấu Trúc Võ Sư Giáp Vàng",    "fullarm_5",      5, "rig_m42", "bg_42",             (1,1,1,1,1)),
    (43, "d",  "Cá Đuối Điện Ngầm Cơ Khí",    "winged_5",       5, "rig_m43", "bg_43",             (0,0,0,0,0)),
    (44, "dd", "Rồng Băng Pha Lê Xanh",       "dragon_6",       6, "rig_m44", "bg_44",             (0,0,0,0,0,0)),
    (45, "m",  "Rô-bốt Mũi Khoan Lòng Đất",   "tank_5",         5, "rig_m45", "bg_45",             (1,1,1,0,0)),
    (46, "n",  "Quạ Đen Phù Thủy Lửa Tím",    "winged_5",       5, "rig_m46", "bg_46",             (1,1,0,1,0)),
    (47, "l",  "Voi Ma-Mút Băng Giá Cổ Đại",  "fullarm_5",      5, "rig_m47", "bg_47",             (0,0,0,0,0)),
    (48, "t",  "Tinh Tinh Rô-bốt Phản Lực",   "fullarm_pack_6", 6, "rig_m48", "bg_48",             (1,0,0,1,1,0)),
    (49, "h",  "Báo Đen Tia Chớp Tím",        "fullarm_tail_6", 6, "rig_m49", "bg_49",             (1,1,0,0,0,0)),
    (50, "v",  "Hà Mã Thiết Giáp Khổng Lồ",   "fullarm_5",      5, "rig_m50", "bg_50",             (1,1,1,1,1)),
    (51, "k",  "Đấu Sĩ La Mã Giáp Vàng",      "fullarm_cape_6", 6, "rig_m51", "bg_51",             (1,1,1,1,1,0)),
    (52, "g",  "Điểu Sư Sấm Sét Hoàng Kim",   "winged_5",       5, "rig_m52", "bg_52",             (0,0,0,0,0)),
    (53, "p",  "Kỳ Lân Lửa Đỏ Giáp Ngọc",     "fullarm_tail_6", 6, "rig_m53", "bg_53",             (1,1,1,1,1,1)),
    (54, "q",  "Mãng Xà Vương Giáp Vàng",     "hover_5",        5, "rig_m54", "bg_54",             (1,1,1,1,1)),
    (55, "r",  "Bạo Chúa Khủng Long Máy",     "fullarm_tail_6", 6, "rig_m55", "bg_55",             (1,1,1,1,1,0)),
    (56, "s",  "Kiếm Sĩ Bọ Ngựa Ánh Sao",     "fullarm_tail_6", 6, "rig_m56", "bg_56",             (0,0,0,0,0,0)),
    (57, "x",  "Người Khổng Lồ Đá Cổ Ngữ",    "fullarm_5",      5, "rig_m57", "bg_57",             (1,1,1,1,1)),
    (58, "y",  "Hoàng Đế Rồng Máy Vũ Trụ",    "dragon_6",       6, "rig_m58", "bg_58",             (0,1,0,0,0,0)),
]


def find_latest_file(prefix: str):
    candidates = []
    for ext in ("jpg", "jpeg", "png", "webp"):
        candidates.extend(glob.glob(os.path.join(BRAIN_DIR, f"{prefix}*.{ext}")))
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


def find_components(rgba: Image.Image, min_pixels: int = 800):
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
    sheet = Image.new("RGB", (920, len(rows_data) * row_h + 20), (241, 245, 249))
    draw = ImageDraw.Draw(sheet)
    for r_idx, (num, lid, arch, parts_imgs) in enumerate(rows_data):
        y0 = 10 + r_idx * row_h
        draw.line([(0, y0 + row_h - 2), (920, y0 + row_h - 2)], fill=(203, 213, 225), width=1)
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
            base_manifest = [m for m in existing if m.get("num", 0) <= 29]

    new_entries = []
    rig_done = 0
    bg_done = 0
    sheet_rows = []

    for (num, lid, vn_name, arch, expected_parts, rig_prefix, bg_prefix, flip_mask) in NEW_MONSTER_SPECS:
        # 1. Background
        bg_src = find_latest_file(bg_prefix) if bg_prefix != f"bg_{num}" else (find_latest_file(f"bg_{num}_") or find_latest_file(f"bg_{num}"))
        bg_dst = os.path.join(BG_OUT, f"bg_{num:02d}.jpg")
        if bg_src:
            im_bg = Image.open(bg_src).convert("RGB")
            if im_bg.size != (1280, 716):
                im_bg = im_bg.resize((1280, 716), Image.Resampling.LANCZOS)
            im_bg.save(bg_dst, "JPEG", quality=86, optimize=True)
            bg_done += 1

        # 2. Rig parts (min_pixels=1200 loại bỏ hoàn toàn mọi chấm/ký tự nhỏ như (1)..(5) trên rig_m40!)
        rig_src = find_latest_file(rig_prefix)
        if rig_src:
            rgba = remove_green_chroma(Image.open(rig_src))
            # Riêng rig_m40 cắt bỏ dải chữ nhãn nhỏ (1)..(5) ở sát mép dưới (y > 83% chiều cao) nếu có
            if num == 40:
                w0, h0 = rgba.size
                px0 = rgba.load()
                for yy in range(int(h0 * 0.80), h0):
                    for xx in range(w0):
                        r0, g0, b0, a0 = px0[xx, yy]
                        if a0 > 0 and r0 < 75 and g0 < 75 and b0 < 75:
                            px0[xx, yy] = (0, 0, 0, 0)

            comps = find_components(rgba, min_pixels=1100)
            if len(comps) > expected_parts:
                comps = merge_nearby_components(comps, expected_parts)
            selected = sorted(comps, key=lambda c: c["cx"])
            mdir = os.path.join(MONSTER_OUT, f"m{num:02d}")
            os.makedirs(mdir, exist_ok=True)
            part_meta = []
            saved_imgs = []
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
            rig_done += 1
            status = "OK" if len(part_meta) == expected_parts else f"WARN({len(part_meta)}!={expected_parts})"
            print(f"  [{status}] m{num:02d} ({lid}) {vn_name}: {[(p['w'], p['h']) for p in part_meta]}")
        else:
            print(f"  [MISSING] m{num:02d}")

    full_manifest = base_manifest + new_entries
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(full_manifest, f, ensure_ascii=False, indent=2)

    build_parts_sheet(sheet_rows[:15], os.path.join(SCRATCH_DIR, "parts_check_1.jpg"))
    build_parts_sheet(sheet_rows[15:], os.path.join(SCRATCH_DIR, "parts_check_2.jpg"))
    print(f"\nSummary: {rig_done}/29 new rigs extracted, {bg_done}/29 new backgrounds saved, manifest total={len(full_manifest)}")


if __name__ == "__main__":
    main()
