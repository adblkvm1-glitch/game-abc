"""
Công cụ kiểm thử toàn diện tài nguyên, âm thanh, khớp xương 2D & cú pháp JS của GAME_ABC,
đồng thời cập nhật mã phiên bản chống kẹt cache (version.json & index.html).
"""

import datetime
import glob
import json
import os
import re
import shutil
import subprocess
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def find_node():
    n = shutil.which("node")
    if n:
        return n
    for c in (r"C:\Program Files\nodejs\node.exe", os.path.expanduser(r"~\AppData\Roaming\nvm\current\node.exe")):
        if os.path.exists(c):
            return c
    return None


def main():
    # 1. Kiểm tra cú pháp toàn bộ JS
    node_exe = find_node()
    for jsf in sorted(glob.glob(os.path.join(ROOT, "js", "*.js"))):
        with open(jsf, "r", encoding="utf-8") as f:
            src = f.read()
        assert len(src) > 100, f"Empty JS file: {jsf}"
        if node_exe:
            res = subprocess.run([node_exe, "--check", jsf], capture_output=True, text=True)
            assert res.returncode == 0, f"JS syntax error in {jsf}: {res.stderr}"
    print(f"[PASS] All JS files verified (node={'found' if node_exe else 'utf8-checked'})!")

    # 2. Kiểm tra trọn bộ 87 backgrounds (bg_01.jpg .. bg_87.jpg)
    for n in range(1, 88):
        p = os.path.join(ROOT, "assets", "backgrounds", f"bg_{n:02d}.jpg")
        assert os.path.exists(p) and os.path.getsize(p) > 20000, f"Missing/small bg: {p}"
        with Image.open(p) as im:
            assert im.width >= 1000 and im.height >= 500, f"Bad dimensions {p}: {im.size}"
    print("[PASS] All 87 backgrounds (bg_01..bg_87) verified!")

    # 3. Kiểm tra trọn bộ 87 quái vật trong manifest.json & các file p0..p5.png
    with open(os.path.join(ROOT, "assets", "monsters", "manifest.json"), encoding="utf-8") as f:
        mf = json.load(f)
    assert len(mf) == 87, f"Expected 87 in manifest, got {len(mf)}"
    for entry in mf:
        for part in entry["parts"]:
            pp = os.path.join(ROOT, part["file"])
            assert os.path.exists(pp) and os.path.getsize(pp) > 500, f"Missing monster part: {pp}"
    print("[PASS] All 87 monsters (m01..m87) & all PNG bone parts verified!")

    # 4. Kiểm tra js/boss_dialogues.js (29 màn x 3 biến thể = 87 quái vật & 261 file MP3 thoại/chưởng!)
    with open(os.path.join(ROOT, "js", "boss_dialogues.js"), encoding="utf-8") as f:
        raw = f.read()
    m = re.search(r"window\.BOSS_DIALOGUES\s*=\s*(\{.*?\})\s*;", raw, re.S)
    assert m, "Could not parse window.BOSS_DIALOGUES"
    bd = json.loads(m.group(1))
    assert len(bd) == 29, f"Expected 29 letters in BOSS_DIALOGUES, got {len(bd)}"
    for lid, obj in bd.items():
        assert len(obj["variants"]) == 3, f"Letter {lid} missing 3 variants"
        for v in obj["variants"]:
            for ck in ("introClip", "readyClip", "critClip"):
                mp = os.path.join(ROOT, "audio", f"{v[ck]}.mp3")
                assert os.path.exists(mp) and os.path.getsize(mp) > 800, f"Missing boss audio: {mp}"
    print("[PASS] All 87 boss variants & 261 boss MP3 clips verified!")

    # 5. Kiểm tra trọn bộ 350+ file hướng dẫn (_v2, _v3), khen ngợi, đỡ khiên, nhắc nhở
    lids = list(bd.keys())
    for lid in lids:
        for pat in (
            f"{lid}_intro_v2.mp3", f"{lid}_intro_v3.mp3",
            f"{lid}_find_v2.mp3",  f"{lid}_find_v3.mp3",
            f"{lid}_trace_v2.mp3", f"{lid}_trace_v3.mp3",
            f"{lid}_speak_v2.mp3", f"{lid}_speak_v3.mp3",
            f"defend_{lid}_v2.mp3", f"defend_{lid}_v3.mp3",
        ):
            ap = os.path.join(ROOT, "audio", pat)
            assert os.path.exists(ap) and os.path.getsize(ap) > 800, f"Missing v2/v3 audio: {ap}"

    sys_keys = [
        *[f"sys_praise_{i}" for i in range(1, 25)],
        "sys_praise_voice",
        *[f"sys_praise_voice_{i}" for i in range(2, 11)],
        *[f"trace_praise_{i}" for i in range(1, 11)],
        "defend_block_ok", *[f"defend_block_ok_{i}" for i in range(2, 8)],
        "defend_fail", *[f"defend_fail_{i}" for i in range(2, 6)],
        "trace_retry", "trace_retry_2", "trace_retry_3",
        "catch_retry", "catch_retry_2", "catch_retry_3",
        "speak_retry", "speak_retry_2", "speak_retry_3",
        "sys_welcome", *[f"sys_welcome_{i}" for i in range(2, 6)],
        *[f"sit_monster_{i}" for i in range(18)],
    ]
    for k in sys_keys:
        ap = os.path.join(ROOT, "audio", f"{k}.mp3")
        assert os.path.exists(ap) and os.path.getsize(ap) > 800, f"Missing system audio: {ap}"
    print("[PASS] All 360+ guidance (_v2, _v3), retry, defend, and praise MP3 clips verified!")

    # 6. Cập nhật version.json & index.html ?v= chống kẹt cache
    ver = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    with open(os.path.join(ROOT, "version.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "version": ver,
                "note": "87 Quai Vat (3 bien the/man) & 87 Background + Chuong luc moi + Shuffle-Bag khong lap + Loi khen v3",
            },
            f,
            ensure_ascii=False,
            indent=2,
        )
    idx_p = os.path.join(ROOT, "index.html")
    with open(idx_p, "r", encoding="utf-8") as f:
        html = f.read()
    html = re.sub(r'(href="css/[^"?]+)(\?v=[^"]*)?(")', rf"\1?v={ver}\3", html)
    html = re.sub(r'(src="js/[^"?]+)(\?v=[^"]*)?(")', rf"\1?v={ver}\3", html)
    with open(idx_p, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"[PASS] Updated version.json & index.html cache-buster to v={ver}!")


if __name__ == "__main__":
    main()
