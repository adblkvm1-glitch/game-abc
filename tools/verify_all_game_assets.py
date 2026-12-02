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


def mp3_duration(path: str) -> float:
    with open(path, "rb") as f:
        data = f.read()
    pos = 0
    if len(data) >= 10 and data[:3] == b"ID3":
        pos = 10 + (((data[6] & 0x7F) << 21) | ((data[7] & 0x7F) << 14) | ((data[8] & 0x7F) << 7) | (data[9] & 0x7F))
    b1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
    b2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
    s1 = [44100, 48000, 32000, 0]
    s2 = [22050, 24000, 16000, 0]
    s25 = [11025, 12000, 8000, 0]
    total = 0.0
    n = len(data)
    while pos + 4 <= n:
        if data[pos] == 0xFF and (data[pos + 1] & 0xE0) == 0xE0:
            ver = (data[pos + 1] >> 3) & 3
            layer = (data[pos + 1] >> 1) & 3
            br_i = (data[pos + 2] >> 4) & 15
            sr_i = (data[pos + 2] >> 2) & 3
            pad = (data[pos + 2] >> 1) & 1
            if layer == 1 and br_i not in (0, 15) and sr_i != 3 and ver != 1:
                br = (b1[br_i] if ver == 3 else b2[br_i]) * 1000
                sr = s1[sr_i] if ver == 3 else (s2[sr_i] if ver == 2 else s25[sr_i])
                spf = 1152 if ver == 3 else 576
                flen = int((spf / 8) * br / sr) + pad
                if flen >= 4:
                    total += spf / sr
                    pos += flen
                    continue
        pos += 1
    return total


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
            for tk, ck in (("introText", "introClip"), ("readyText", "readyClip"), ("critText", "critClip")):
                mp = os.path.join(ROOT, "audio", f"{v[ck]}.mp3")
                assert os.path.exists(mp) and os.path.getsize(mp) > 800, f"Missing boss audio: {mp}"
                dur = mp3_duration(mp)
                txt = v[tk]
                if ck == "critClip":
                    assert dur >= 2.2, f"Truncated boss crit audio {mp}: {dur:.2f}s"
                assert dur / max(1, len(txt)) >= 0.055, f"Truncated boss audio {mp}: {dur:.2f}s for {len(txt)} chars"
    print("[PASS] All 87 boss variants & 261 boss MP3 clips (with duration check) verified!")

    # 5. Kiểm tra trọn bộ 350+ file hướng dẫn (_v2, _v3), khen ngợi, đỡ khiên, nhắc nhở
    lids = list(bd.keys())
    for lid in lids:
        for pat in (
            f"{lid}_short.mp3", f"{lid}_intro.mp3", f"{lid}_find.mp3",
            f"{lid}_trace.mp3", f"{lid}_speak.mp3", f"{lid}_wrong.mp3",
            f"{lid}_intro_v2.mp3", f"{lid}_intro_v3.mp3",
            f"{lid}_find_v2.mp3",  f"{lid}_find_v3.mp3",
            f"{lid}_trace_v2.mp3", f"{lid}_trace_v3.mp3",
            f"{lid}_speak_v2.mp3", f"{lid}_speak_v3.mp3",
            f"defend_{lid}.mp3", f"defend_{lid}_v2.mp3", f"defend_{lid}_v3.mp3",
        ):
            ap = os.path.join(ROOT, "audio", pat)
            assert os.path.exists(ap) and os.path.getsize(ap) > 800, f"Missing guidance/defend audio: {ap}"
            assert mp3_duration(ap) >= 0.9, f"Truncated guidance/defend audio {ap}: {mp3_duration(ap):.2f}s"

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
        assert mp3_duration(ap) >= 0.9, f"Truncated system audio {ap}: {mp3_duration(ap):.2f}s"
    print("[PASS] All guidance (_v1/_v2/_v3), retry, defend, and praise MP3 clips verified!")

    # 6. Cập nhật version.json & index.html ?v= chống kẹt cache
    ver = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    with open(os.path.join(ROOT, "version.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "version": ver,
                "note": "Sua phat am chu q (cu), sua dut diem ngat loi thoai Boss & huong dan, chong cache MP3",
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
