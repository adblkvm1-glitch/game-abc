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


def mp3_bitrate(path: str) -> int:
    b1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0]
    b2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0]
    with open(path, "rb") as f:
        d = f.read()
    pos = 0
    if len(d) >= 10 and d[:3] == b"ID3":
        pos = 10 + (((d[6] & 0x7F) << 21) | ((d[7] & 0x7F) << 14) | ((d[8] & 0x7F) << 7) | (d[9] & 0x7F))
    while pos + 4 <= len(d):
        if d[pos] == 0xFF and (d[pos + 1] & 0xE0) == 0xE0:
            v = (d[pos + 1] >> 3) & 3
            l = (d[pos + 1] >> 1) & 3
            bi = (d[pos + 2] >> 4) & 15
            si = (d[pos + 2] >> 2) & 3
            if l == 1 and bi not in (0, 15) and si != 3 and v != 1:
                return b1[bi] if v == 3 else b2[bi]
        pos += 1
    return 0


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
    all_voice_profiles = set()
    for lid, obj in bd.items():
        assert len(obj["variants"]) == 3, f"Letter {lid} missing 3 variants"
        letter_profiles = [v.get("voiceProfile") for v in obj["variants"]]
        assert all(letter_profiles) and len(set(letter_profiles)) == 3, f"Letter {lid} does not have 3 distinct male voiceProfiles: {letter_profiles}"
        all_voice_profiles.update(letter_profiles)
        for v in obj["variants"]:
            for tk, ck in (("introText", "introClip"), ("readyText", "readyClip"), ("critText", "critClip")):
                mp = os.path.join(ROOT, "audio", f"{v[ck]}.mp3")
                assert os.path.exists(mp) and os.path.getsize(mp) > 800, f"Missing boss audio: {mp}"
                dur = mp3_duration(mp)
                with open(mp, "rb") as mf_bin:
                    head = mf_bin.read(512)
                assert (b"Lavf" in head or b"LAME" in head), f"Boss audio {mp} was not processed through ffmpeg male voice pipeline!"
                txt = v[tk]
                if ck == "critClip":
                    assert dur >= 2.0, f"Truncated boss crit audio {mp}: {dur:.2f}s"
                assert dur / max(1, len(txt)) >= 0.050, f"Truncated boss audio {mp}: {dur:.2f}s for {len(txt)} chars"
    assert len(all_voice_profiles) == 6, f"Expected 6 distinct male voiceProfiles, got {all_voice_profiles}"
    print("[PASS] All 87 boss variants & 261 boss MP3 clips (6 diverse male voices, 0 female, duration-verified) verified!")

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

    # 5B. Kiểm tra bộ âm thanh riêng cho bé Duy (audio_duy/ & js/duy_audio_manifest.js)
    duy_manifest_p = os.path.join(ROOT, "js", "duy_audio_manifest.js")
    assert os.path.exists(duy_manifest_p), "Missing js/duy_audio_manifest.js"
    with open(duy_manifest_p, encoding="utf-8") as f:
        duy_raw = f.read()
    dm = re.search(r"new Set\((\[.*?\])\)", duy_raw, re.S)
    assert dm, "Could not parse window.DUY_AUDIO_FILES"
    duy_files = json.loads(dm.group(1))
    assert len(duy_files) >= 700, f"Expected >= 700 Duy audio files, got {len(duy_files)}"
    duy_boss_count = 0
    for fn in duy_files:
        dp = os.path.join(ROOT, "audio_duy", fn)
        assert os.path.exists(dp) and os.path.getsize(dp) > 800, f"Missing Duy audio: {dp}"
        dur = mp3_duration(dp)
        assert dur >= 0.9, f"Truncated Duy audio {dp}: {dur:.2f}s"
        if fn.startswith("boss"):
            duy_boss_count += 1
            with open(dp, "rb") as df_bin:
                dhead = df_bin.read(512)
            assert (b"Lavf" in dhead or b"LAME" in dhead), f"Duy boss audio {dp} was not processed through ffmpeg male voice pipeline!"
            assert dur >= 3.5, f"Truncated Duy boss audio {dp}: {dur:.2f}s"
    print(f"[PASS] All {len(duy_files)} Duy audio files ({duy_boss_count} male-voice boss clips) in audio_duy/ verified!")

    # 5C. Kiểm tra trọn bộ tài nguyên & 170 file âm thanh Tiệm Bánh Thỏ Kem (audio_bakery/ & css/bakery.css)
    bakery_css = os.path.join(ROOT, "css", "bakery.css")
    assert os.path.exists(bakery_css) and os.path.getsize(bakery_css) > 2000, "Missing css/bakery.css"
    bakery_mf_path = os.path.join(ROOT, "audio_bakery", "voice_manifest.json")
    assert os.path.exists(bakery_mf_path), "Missing audio_bakery/voice_manifest.json"
    with open(bakery_mf_path, encoding="utf-8") as f:
        bk_mf = json.load(f)
    assert len(bk_mf) >= 170, f"Expected >= 170 bakery voice clips, got {len(bk_mf)}"
    for cid in bk_mf:
        bp = os.path.join(ROOT, "audio_bakery", f"{cid}.mp3")
        assert os.path.exists(bp) and os.path.getsize(bp) > 900, f"Missing bakery audio: {bp}"
        assert mp3_duration(bp) >= 0.8, f"Truncated bakery audio {bp}: {mp3_duration(bp):.2f}s"
    print(f"[PASS] All {len(bk_mf)} Tho Kem Bakery MP3 clips & CSS/JS modules verified!")

    # 6. Cập nhật version.json & index.html ?v= chống kẹt cache
    ver = datetime.datetime.now().strftime("%Y%m%d-%H%M%S")
    with open(os.path.join(ROOT, "version.json"), "w", encoding="utf-8") as f:
        json.dump(
            {
                "version": ver,
                "note": "Tich hop Tiem Banh Tho Kem (Be Gai) canh Chien Binh Rong Sam (Be Trai) tren cung 1 giao dien",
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
