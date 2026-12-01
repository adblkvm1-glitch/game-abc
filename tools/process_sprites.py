"""
Pipeline xử lý Sprite Sheet từ Google Flow (chuẩn aldegad/sprite-gen & Ludo pivot align):
- Tự động xóa logo watermark góc phải dưới của Google Flow/Gemini
- Tách nền xanh lá (#00FF00) chống nhiễu JPEG + khử viền ám xanh (Green Despill) giữ nguyên mắt trắng & viền mực đen
- Tự động phân vùng 4 nhân vật theo mật độ cột dọc (Horizontal Connected Spans) -> không bao giờ cắt cụt tay/chân!
- Đồng bộ tỷ lệ (Shared Scale) cho 4 frame chạy & căn chuẩn chân (bottom-center pivot) / tâm xoay (center pivot cho jump)
"""

import os
import sys
from PIL import Image

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT_DIR, "assets", "spider")
os.makedirs(OUT_DIR, exist_ok=True)


def remove_chroma_bg(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size

    # Xóa sạch watermark hình ngôi sao ở góc phải dưới trên ảnh Flow/Gemini
    wm_x = int(w * 0.87)
    wm_y = int(h * 0.78)
    for y in range(wm_y, h):
        for x in range(wm_x, w):
            r, g, b, _ = px[x, y]
            # Vùng watermark toàn là màu xanh lá nhạt trên nền xanh lá
            if g > r + 15 and g > b + 15:
                px[x, y] = (0, 0, 0, 0)

    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            max_rb = r if r > b else b
            greenness = g - max_rb

            # Spider-Man & Iron Armor không chứa màu xanh lá -> lọc mạnh nền xanh & viền JPEG
            if greenness > 32 and g > 65:
                px[x, y] = (0, 0, 0, 0)
            elif greenness > 12 and g > 50:
                # Khử ám xanh (Green Despill) và làm mượt alpha biên
                new_g = min(g, max_rb)
                new_a = max(0, min(255, int(255 * (1.0 - (greenness - 12) / 22.0))))
                px[x, y] = (r, new_g, b, new_a)
            elif greenness > 4:
                # Khử nhẹ ám xanh còn sót trên viền mực đen
                px[x, y] = (r, min(g, max_rb), b, a)
    return rgba


def find_horizontal_spans(rgba: Image.Image, expected_count: int = 4):
    w, h = rgba.size
    px = rgba.load()

    # Đếm số pixel đục trên từng cột x
    col_has_ink = [False] * w
    for x in range(w):
        ink = 0
        for y in range(h):
            if px[x, y][3] > 60:
                ink += 1
                if ink >= 4:
                    col_has_ink[x] = True
                    break

    # Gom các cột liên tiếp thành cụm (cho phép khe hở tối đa 5px)
    spans = []
    in_span = False
    start = 0
    gap = 0
    for x in range(w):
        if col_has_ink[x]:
            if not in_span:
                start = x
                in_span = True
            gap = 0
        else:
            if in_span:
                gap += 1
                if gap > 5:
                    spans.append((start, x - gap))
                    in_span = False
    if in_span:
        spans.append((start, w - 1))

    # Lọc bỏ đốm nhiễu quá hẹp (< 30px)
    spans = [s for s in spans if (s[1] - s[0]) >= 30]

    # Nếu tìm được nhiều hơn expected_count, giữ expected_count cụm rộng nhất rồi sắp xếp trái -> phải
    if len(spans) > expected_count:
        spans = sorted(spans, key=lambda s: s[1] - s[0], reverse=True)[:expected_count]
        spans.sort(key=lambda s: s[0])

    # Dự phòng nếu 2 nhân vật dính nhẹ vào nhau
    if len(spans) != expected_count:
        cell_w = w / expected_count
        spans = [(int(i * cell_w), int((i + 1) * cell_w)) for i in range(expected_count)]

    return spans


def crop_tight(img: Image.Image) -> Image.Image:
    # Chỉ tính bbox dựa trên pixel alpha > 40 để tránh viền mờ làm lệch tâm
    w, h = img.size
    px = img.load()
    min_x, min_y, max_x, max_y = w, h, 0, 0
    found = False
    for y in range(h):
        for x in range(w):
            if px[x, y][3] > 40:
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y
                found = True
    if not found:
        return Image.new("RGBA", (64, 64), (0, 0, 0, 0))
    pad = 2
    return img.crop((max(0, min_x - pad), max(0, min_y - pad), min(w, max_x + 1 + pad), min(h, max_y + 1 + pad)))


def place_on_canvas(cropped: Image.Image, target_size=(256, 256), fixed_scale=None, center_y=False) -> Image.Image:
    cw, ch = cropped.size
    tw, th = target_size
    if fixed_scale is None:
        scale = min((tw - 16) / max(1, cw), (th - 16) / max(1, ch))
    else:
        scale = min(fixed_scale, (tw - 12) / max(1, cw), (th - 12) / max(1, ch))

    nw, nh = max(1, int(cw * scale)), max(1, int(ch * scale))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", target_size, (0, 0, 0, 0))
    ox = (tw - nw) // 2
    oy = (th - nh) // 2 if center_y else (th - nh - 4)
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def extract_connected_characters(rgba: Image.Image, expected_count: int = 4):
    """
    Tách từng nhân vật bằng Connected Components 2D (BFS) trên alpha > 40.
    Giải quyết triệt để trường hợp tay/chân của 2 frame cạnh nhau hơi chồng tọa độ x
    nhưng thực tế không chạm nhau!
    """
    from collections import deque

    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    components = []

    for y in range(h):
        row_off = y * w
        for x in range(w):
            idx = row_off + x
            if visited[idx] or px[x, y][3] <= 40:
                continue
            # BFS gom 1 cụm liên thông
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

                # Kiểm tra 8 hướng lân cận
                for ny in (cy - 1, cy, cy + 1):
                    if ny < 0 or ny >= h:
                        continue
                    nrow = ny * w
                    for nx in (cx - 1, cx, cx + 1):
                        if nx < 0 or nx >= w:
                            continue
                        nidx = nrow + nx
                        if not visited[nidx] and px[nx, ny][3] > 25:
                            visited[nidx] = 1
                            q.append((nx, ny))

            if len(pixels) >= 500:
                components.append((len(pixels), min_x, min_y, max_x, max_y, pixels))

    # Chọn đúng expected_count cụm nhân vật lớn nhất rồi sắp xếp theo vị trí từ trái sang phải
    components.sort(key=lambda c: c[0], reverse=True)
    top = components[:expected_count]
    top.sort(key=lambda c: (c[1] + c[3]) * 0.5)

    results = []
    for _, min_x, min_y, max_x, max_y, pixels in top:
        cw = max_x - min_x + 1
        ch = max_y - min_y + 1
        sub = Image.new("RGBA", (cw + 4, ch + 4), (0, 0, 0, 0))
        spx = sub.load()
        for (cx, cy) in pixels:
            spx[cx - min_x + 2, cy - min_y + 2] = px[cx, cy]
        results.append(sub)

    return results


def slice_horizontal_sheet(src_path: str, out_names: list, size=(256, 256), shared_scale=True, center_names=()):
    img = Image.open(src_path)
    clean = remove_chroma_bg(img)
    cropped_list = extract_connected_characters(clean, len(out_names))
    print(f"Extracted {len(cropped_list)} 2D components from {os.path.basename(src_path)}: {[c.size for c in cropped_list]}")

    fixed_scale = None
    if shared_scale:
        max_w = max(c.size[0] for c in cropped_list)
        max_h = max(c.size[1] for c in cropped_list)
        fixed_scale = min((size[0] - 16) / max(1, max_w), (size[1] - 16) / max(1, max_h))

    saved = []
    for name, cropped in zip(out_names, cropped_list):
        final_frame = place_on_canvas(
            cropped,
            target_size=size,
            fixed_scale=fixed_scale,
            center_y=(name in center_names),
        )
        out_path = os.path.join(OUT_DIR, f"{name}.png")
        final_frame.save(out_path)
        saved.append((out_path, cropped.size))
    return saved


def process_single(src_path: str, out_name: str, size=(280, 280)):
    img = Image.open(src_path)
    clean = remove_chroma_bg(img)
    cropped = crop_tight(clean)
    final_frame = place_on_canvas(cropped, target_size=size, fixed_scale=None, center_y=False)
    out_path = os.path.join(OUT_DIR, f"{out_name}.png")
    final_frame.save(out_path)
    return out_path, cropped.size


if __name__ == "__main__":
    if len(sys.argv) >= 3:
        cmd = sys.argv[1]
        if cmd == "run":
            print("Saved RUN:", slice_horizontal_sheet(sys.argv[2], ["run_0", "run_1", "run_2", "run_3"], shared_scale=True))
        elif cmd == "actions":
            # Với actions: idle (crouch), jump (tucked flip -> căn giữa tâm xoay), swing, attack
            print("Saved ACTIONS:", slice_horizontal_sheet(sys.argv[2], ["idle", "jump", "swing", "attack"], shared_scale=False, center_names=("jump",)))
        elif cmd == "single" and len(sys.argv) >= 4:
            print("Saved SINGLE:", process_single(sys.argv[3], sys.argv[2]))
    else:
        print("Usage: python tools/process_sprites.py [run|actions|single] ...")
