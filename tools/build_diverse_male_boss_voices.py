"""
Chuyển toàn bộ 261 file thoại Quái Vật (87 quái vật × 3 câu: intro, ready, crit)
sang 6 giọng Nam đa dạng, sắc nét, không dùng giọng nữ (tuyệt đối không fallback Google TTS nữ):
1. titan_deep      - Giọng Nam Trầm Hùng Khổng Lồ (Rồng, Gô-lem, Tê Giác, Gấu, Bò, Voi, Khủng Long...)
2. mystic_lord     - Giọng Nam Huyền Bí Uy Nghi (Pháp Sư, Xác Ướp, Thần Đèn, A-nu-bít, Nhân Sư, Quạ...)
3. mecha_cyber     - Giọng Nam Cơ Khí Công Nghệ (Rô-bốt, Xe Tăng, Xe Lu, Máy Xúc, Cần Cẩu, Tên Lửa...)
4. warrior_heroic  - Giọng Nam Trung Hào Hùng Dõng Dạc (Sa-mu-rai, Kỵ Sĩ, Đấu Sĩ, Sư Tử, Đại Bàng, Kỳ Lân...)
5. swift_fierce    - Giọng Nam Trẻ Nhanh Nhẹn Sắc Bén (Sói Lửa, Báo Đen, Cáo, Cá Mập, Cá Kiếm, Ong, Thỏ...)
6. gruff_trickster - Giọng Nam Tinh Nghịch Hài Hước Khàn Nhẹ (Hải Tặc, Cua, Tôm Hùm, Cánh Cụt, Chuột Túi, Dơi...)
"""

import asyncio
import json
import os
import re
import subprocess
import sys

import edge_tts

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(TOOLS_DIR)
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
JS_DIALOGUES = os.path.join(ROOT_DIR, "js", "boss_dialogues.js")

if TOOLS_DIR not in sys.path:
    sys.path.insert(0, TOOLS_DIR)

import repair_audio_clips

VOICE_PROFILES = {
    "titan_deep": {
        "label": "Giọng Nam Trầm Hùng Khổng Lồ",
        "pitch": "-20Hz",
        "rate": "-6%",
        "ffmpeg": "asetrate=24000*0.89,aresample=24000,atempo=1.1236,bass=g=4:f=130,equalizer=f=2800:t=q:w=1.2:g=2.5,aecho=0.8:0.88:26:0.16,acompressor=threshold=-16dB:ratio=3:attack=5:release=80",
        "keywords": ["rồng", "gô-lem", "khổng lồ", "tê giác", "gấu", "bò", "trâu", "voi", "ma-mút", "khỉ đột", "khủng long", "bạo chúa", "rùa", "hà mã"],
    },
    "mystic_lord": {
        "label": "Giọng Nam Huyền Bí Uy Nghi",
        "pitch": "-12Hz",
        "rate": "-4%",
        "ffmpeg": "asetrate=24000*0.94,aresample=24000,atempo=1.0638,equalizer=f=650:t=q:w=1.2:g=2.5,equalizer=f=2800:t=q:w=1.3:g=2,aecho=0.8:0.85:48|82:0.20|0.11,acompressor=threshold=-16dB:ratio=3:attack=5:release=80",
        "keywords": ["pháp sư", "xác ướp", "thần đèn", "a-nu-bít", "nhân sư", "quạ", "bạch tuộc", "sứa", "hỏa diệm", "thần hươu", "tinh thể", "băng giá", "điện sét"],
    },
    "mecha_cyber": {
        "label": "Giọng Nam Cơ Khí Công Nghệ",
        "pitch": "-8Hz",
        "rate": "+1%",
        "ffmpeg": "asetrate=24000*0.96,aresample=24000,atempo=1.0417,highpass=f=125,equalizer=f=1100:t=q:w=1.4:g=3.5,equalizer=f=3200:t=q:w=1.3:g=3.5,aecho=0.8:0.65:13:0.26,acompressor=threshold=-16dB:ratio=3.5:attack=4:release=70",
        "keywords": ["rô-bốt", "xe tăng", "chiến xa", "máy", "cơ khí", "phản lực", "nam châm", "cần cẩu", "công thức", "tên lửa", "mũi khoan", "pha lê đèn"],
    },
    "warrior_heroic": {
        "label": "Giọng Nam Trung Hào Hùng Dõng Dạc",
        "pitch": "-2Hz",
        "rate": "+0%",
        "ffmpeg": "bass=g=2.5:f=150,equalizer=f=2800:t=q:w=1.2:g=3,acompressor=threshold=-16dB:ratio=3:attack=5:release=80",
        "keywords": ["sa-mu-rai", "kỵ sĩ", "đấu sĩ", "hiệp sĩ", "sư tử", "chim ưng", "phượng hoàng", "kỳ lân", "hổ", "điểu sư", "thần điểu", "võ sư", "tướng quân", "hoàng đế"],
    },
    "swift_fierce": {
        "label": "Giọng Nam Trẻ Nhanh Nhẹn Sắc Bén",
        "pitch": "+5Hz",
        "rate": "+6%",
        "ffmpeg": "asetrate=24000*1.02,aresample=24000,atempo=0.9804,highpass=f=100,equalizer=f=2500:t=q:w=1.2:g=3.2,treble=g=2:f=4200,acompressor=threshold=-16dB:ratio=3:attack=5:release=80",
        "keywords": ["sói", "báo", "cáo", "cá mập", "cá kiếm", "ong", "thỏ", "bọ ngựa", "cá chuồn", "cá đuối"],
    },
    "gruff_trickster": {
        "label": "Giọng Nam Tinh Nghịch Hài Hước Khàn Nhẹ",
        "pitch": "+10Hz",
        "rate": "+4%",
        "ffmpeg": "asetrate=24000*0.92,aresample=24000,atempo=1.0870,equalizer=f=900:t=q:w=1.2:g=3,equalizer=f=2400:t=q:w=1.3:g=2.5,acompressor=threshold=-16dB:ratio=3:attack=5:release=80",
        "keywords": ["hải tặc", "cua", "tôm hùm", "cánh cụt", "chuột túi", "dơi", "bọ cạp", "bọ hung", "nhện", "mãng xà", "cú mèo", "nhí"],
    },
}

PROFILE_ORDER = list(VOICE_PROFILES.keys())


def score_profile(monster_name: str, profile_id: str) -> int:
    low = monster_name.lower()
    score = 0
    for kw in VOICE_PROFILES[profile_id]["keywords"]:
        if kw in low:
            score += 10
    return score


def assign_balanced_profiles(bd: dict) -> dict:
    """Gán 6 giọng Nam cho 87 quái vật: mỗi chữ cái (3 biến thể) luôn có 3 giọng KHÁC NHAU & cân bằng toàn cục."""
    counts = {pid: 0 for pid in PROFILE_ORDER}
    # Ưu tiên xếp các chữ có nhiều từ khóa đặc trưng trước
    letters = list(bd.keys())

    for lid in letters:
        variants = bd[lid]["variants"]
        used_in_letter = set()
        # Sắp xếp biến thể theo độ rõ nét của từ khóa để giữ giọng khớp nhất trước
        var_indices = sorted(
            range(len(variants)),
            key=lambda i: max(score_profile(variants[i]["monsterName"], p) for p in PROFILE_ORDER),
            reverse=True,
        )
        for vi in var_indices:
            mname = variants[vi]["monsterName"]
            candidates = [p for p in PROFILE_ORDER if p not in used_in_letter]
            # Chọn giọng có điểm khớp cao nhất, nếu hòa ưu tiên giọng đang có ít quái nhất
            best_p = max(
                candidates,
                key=lambda p: (score_profile(mname, p), -counts[p], -PROFILE_ORDER.index(p)),
            )
            variants[vi]["voiceProfile"] = best_p
            used_in_letter.add(best_p)
            counts[best_p] += 1
        bd[lid]["voiceProfile"] = variants[0]["voiceProfile"]

    return counts


def test_ffmpeg_filters():
    """Kiểm tra nhanh toàn bộ 6 filter ffmpeg trên âm thanh thử trước khi chạy 261 file."""
    for pid, spec in VOICE_PROFILES.items():
        cmd = [
            "ffmpeg", "-y", "-f", "lavfi", "-i", "sine=frequency=220:duration=0.25",
            "-af", spec["ffmpeg"], "-ar", "24000", "-ac", "1", "-b:a", "48k", "-f", "mp3", "nul"
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"FFmpeg filter error for {pid}: {res.stderr}")
    print("[PASS] All 6 ffmpeg male voice filters validated!", flush=True)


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


async def synthesize_one(sem: asyncio.Semaphore, fn: str, text: str, is_crit: bool, profile_id: str) -> tuple[str, bool, float, str]:
    out_path = os.path.join(AUDIO_DIR, fn)
    raw_path = f"{out_path}.raw.mp3"
    tmp_path = f"{out_path}.tmp.mp3"
    prof = VOICE_PROFILES[profile_id]
    min_dur = 2.0 if is_crit else 3.8
    min_ratio = 0.050

    async with sem:
        for attempt in range(6):
            try:
                comm = edge_tts.Communicate(
                    text,
                    voice="vi-VN-NamMinhNeural",
                    pitch=prof["pitch"],
                    rate=prof["rate"],
                )
                await asyncio.wait_for(comm.save(raw_path), timeout=40.0)
                if os.path.exists(raw_path) and os.path.getsize(raw_path) > 1200:
                    proc = await asyncio.to_thread(
                        subprocess.run,
                        [
                            "ffmpeg", "-y", "-i", raw_path,
                            "-af", prof["ffmpeg"],
                            "-ar", "24000", "-ac", "1", "-b:a", "48k",
                            tmp_path,
                        ],
                        capture_output=True,
                        timeout=30,
                    )
                    if proc.returncode == 0 and os.path.exists(tmp_path) and os.path.getsize(tmp_path) > 1200:
                        dur = repair_audio_clips.mp3_duration(tmp_path)
                        if dur >= min_dur and (dur / max(1, len(text))) >= min_ratio:
                            os.replace(tmp_path, out_path)
                            try:
                                os.remove(raw_path)
                            except OSError:
                                pass
                            return fn, True, dur, profile_id
            except Exception:
                pass

            for p in (raw_path, tmp_path):
                if os.path.exists(p):
                    try:
                        os.remove(p)
                    except OSError:
                        pass
            await asyncio.sleep(0.8 * (attempt + 1))

        return fn, False, 0.0, profile_id


async def main_async():
    test_ffmpeg_filters()

    with open(JS_DIALOGUES, "r", encoding="utf-8") as f:
        raw_js = f.read()
    m = re.search(r"^(//[^\n]*\n)?window\.BOSS_DIALOGUES\s*=\s*(\{.*?\});\s*(.*)$", raw_js, re.S)
    if not m:
        raise RuntimeError("Cannot parse js/boss_dialogues.js")
    bd = json.loads(m.group(2))
    footer = m.group(3)

    counts = assign_balanced_profiles(bd)
    print("Balanced 6 male voice distribution across 87 monsters:", counts, flush=True)

    # Lưu lại js/boss_dialogues.js kèm voiceProfile cho từng biến thể
    out_js = (
        "// Bộ 87 Quái Vật (29 màn × 3 biến thể Quái Vật, Background, Thoại, 6 Giọng Nam & Tuyệt Chiêu Bạo Kích ngẫu nhiên)\n"
        "window.BOSS_DIALOGUES = " + json.dumps(bd, ensure_ascii=False, indent=2) + ";\n\n" + footer
    )
    with open(JS_DIALOGUES, "w", encoding="utf-8") as f:
        f.write(out_js)

    # Ánh xạ clipKey -> voiceProfile
    clip_to_profile = {}
    for lid, obj in bd.items():
        for v in obj["variants"]:
            vp = v["voiceProfile"]
            clip_to_profile[f"{v['introClip']}.mp3"] = vp
            clip_to_profile[f"{v['readyClip']}.mp3"] = vp
            clip_to_profile[f"{v['critClip']}.mp3"] = vp

    boss_specs = repair_audio_clips.collect_all_boss_tts_specs()
    assert len(boss_specs) == 261, f"Expected 261 boss specs, got {len(boss_specs)}"

    print(f"Generating all {len(boss_specs)} male boss MP3s across 6 diverse male voices...", flush=True)
    sem = asyncio.Semaphore(5)
    tasks = [
        synthesize_one(sem, fn, txt, is_crit, clip_to_profile[fn])
        for fn, txt, is_crit in boss_specs
    ]

    ok = 0
    fails = []
    for coro in asyncio.as_completed(tasks):
        fn, success, dur, pid = await coro
        if success:
            ok += 1
            if ok % 30 == 0 or ok == len(boss_specs):
                print(f"  Progress: {ok}/{len(boss_specs)} (latest: {fn} -> {pid}, {dur:.2f}s)", flush=True)
        else:
            fails.append((fn, pid))
            print(f"  [FAIL] {fn} ({pid})", flush=True)

    if fails:
        raise RuntimeError(f"Failed {len(fails)} boss clips: {fails}")

    print(f"\n[SUCCESS] All {ok}/261 boss MP3 clips generated with 6 diverse male voices (0 female clips)!", flush=True)


if __name__ == "__main__":
    asyncio.run(main_async())
