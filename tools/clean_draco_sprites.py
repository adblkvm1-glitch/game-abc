"""
Làm sạch triệt để 24 file ảnh mảnh trang bị trong assets/draco_rig/*.png:
- Loại bỏ hoàn toàn các mẩu rác / nét thừa ở rìa ảnh (do cắt sát mảnh bên cạnh như shin_armor, thigh_armor, belt, gauntlet, visor)
  bằng thuật toán giữ lại cụm liên thông chính (Connected Components).
- Căn sát khung bao chuẩn (tight crop + 2px padding đều 4 phía) để tâm ảnh (0.5, 0.5) chính xác tuyệt đối 100%!
"""

import os
from collections import deque
from PIL import Image

RIG_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets", "draco_rig")


def keep_main_components(im: Image.Image) -> Image.Image:
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    comps = []

    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if visited[idx] or px[x, y][3] < 18:
                continue
            q = deque([(x, y)])
            visited[idx] = 1
            pts = []
            min_x = max_x = x
            min_y = max_y = y
            while q:
                cx, cy = q.popleft()
                pts.append((cx, cy))
                if cx < min_x: min_x = cx
                if cx > max_x: max_x = cx
                if cy < min_y: min_y = cy
                if cy > max_y: max_y = cy
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1),
                               (cx - 1, cy - 1), (cx + 1, cy - 1), (cx - 1, cy + 1), (cx + 1, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        nidx = ny * w + nx
                        if not visited[nidx] and px[nx, ny][3] >= 18:
                            visited[nidx] = 1
                            q.append((nx, ny))
            comps.append((len(pts), (min_x, min_y, max_x, max_y), pts))

    if not comps:
        return rgba

    comps.sort(key=lambda c: c[0], reverse=True)
    main_area = comps[0][0]
    main_box = comps[0][1]

    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    opx = out.load()

    for area, box, pts in comps:
        # Giữ cụm chính và các chi tiết phụ nằm sát cụm chính (<10px) có diện tích hợp lệ; xóa sạch rác ở rìa ảnh!
        bx0, by0, bx1, by1 = box
        mx0, my0, mx1, my1 = main_box
        dx = max(0, mx0 - bx1, bx0 - mx1)
        dy = max(0, my0 - by1, by0 - my1)
        dist = (dx * dx + dy * dy) ** 0.5
        if area == main_area or (dist <= 8 and area >= main_area * 0.02):
            for x, y in pts:
                opx[x, y] = px[x, y]

    bbox = out.getbbox()
    if not bbox:
        return rgba
    cropped = out.crop(bbox)
    cw, ch = cropped.size
    padded = Image.new("RGBA", (cw + 4, ch + 4), (0, 0, 0, 0))
    padded.paste(cropped, (2, 2))
    return padded


def main():
    cleaned = 0
    for fn in sorted(os.listdir(RIG_DIR)):
        if not fn.endswith(".png"):
            continue
        p = os.path.join(RIG_DIR, fn)
        im = Image.open(p)
        old_size = im.size
        res = keep_main_components(im)
        res.save(p)
        cleaned += 1
        print(f"{fn:16s}: {old_size} -> {res.size}")
    print(f"Cleaned {cleaned} sprites!")


if __name__ == "__main__":
    main()
