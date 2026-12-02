"""
Công cụ sửa chữa & tái tạo âm thanh:
1. Tái tạo toàn bộ 22 file âm thanh của chữ "q" theo phát âm chuẩn tiếng Việt ("cu" thay cho "quờ").
2. Kiểm tra thời lượng thực của toàn bộ 261 file thoại Boss (boss_intro / boss_ready / boss_crit)
   và tái tạo mọi file bị cắt cụt (do timeout edge_tts trước đây) bằng edge_tts timeout 30s + fallback Google TTS.
"""

import asyncio
import os
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

import edge_tts

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(TOOLS_DIR)
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
if TOOLS_DIR not in sys.path:
    sys.path.insert(0, TOOLS_DIR)

import build_audio
import build_boss_dialogues
import build_combat_and_feedback_audio
import build_gen3_monsters_and_audio
import build_new_monsters_and_guidance_audio
import build_story_audio


def mp3_duration(path: str) -> float:
    """Tính thời lượng thực (giây) từ các frame header MPEG Layer 3."""
    if not os.path.exists(path):
        return 0.0
    with open(path, "rb") as f:
        data = f.read()
    pos = 0
    if len(data) >= 10 and data[:3] == b"ID3":
        sz = ((data[6] & 0x7F) << 21) | ((data[7] & 0x7F) << 14) | ((data[8] & 0x7F) << 7) | (data[9] & 0x7F)
        pos = 10 + sz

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


def download_google_tts_atomic(text: str, out_path: str, min_dur: float = 0.8) -> tuple[bool, float]:
    tmp_path = f"{out_path}.tmp"
    q = urllib.parse.quote(text)
    url = f"https://translate.googleapis.com/translate_tts?ie=UTF-8&q={q}&tl=vi&client=tw-ob"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = resp.read()
                if len(data) > 800:
                    with open(tmp_path, "wb") as f:
                        f.write(data)
                    dur = mp3_duration(tmp_path)
                    if dur >= min_dur:
                        os.replace(tmp_path, out_path)
                        return True, dur
        except Exception:
            pass
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass
        time.sleep(0.5 * (attempt + 1))
    return False, 0.0


def build_q_tasks() -> list[tuple[str, str]]:
    """Thu thập toàn bộ 22 câu thoại chữ 'q' đã chuẩn hóa sang 'cu'."""
    jobs = []

    # 6 file từ build_audio.py (q_short, q_intro, q_find, q_speak, q_trace, q_wrong)
    for fn, txt, _ in build_audio.tasks:
        if fn.startswith("q_"):
            jobs.append((fn, txt))

    # 4 file _v2 từ build_new_monsters_and_guidance_audio.py
    for lid, snd, word, cue in build_new_monsters_and_guidance_audio.LETTERS_V2_SPEC:
        if lid == "q":
            jobs.append(("q_intro_v2.mp3", f"Siêu anh hùng Dũng nhìn kìa! Đây là chữ {snd}, trong từ {word}. Chữ {snd} {cue} nhé!"))
            jobs.append(("q_find_v2.mp3", f"Tinh mắt lên nào Dũng ơi! Con hãy chạm đúng vào chữ: {snd}! Chữ {snd}, trong từ {word} nhé!"))
            jobs.append(("q_trace_v2.mp3", f"Nạp năng lượng ánh sáng thôi! Dũng kéo tay thật khéo để viết chữ: {snd}! Chữ {snd} nhé!"))
            jobs.append(("q_speak_v2.mp3", f"Chuẩn bị tung chiêu nào! Dũng hô thật to chữ: {snd}! Chữ {snd}, trong từ {word}. Nào, đọc to: {snd}!"))

    # 4 file _v3 từ build_gen3_monsters_and_audio.py
    for lid, snd, word, cue in build_gen3_monsters_and_audio.LETTERS_V3_SPEC:
        if lid == "q":
            jobs.append(("q_intro_v3.mp3", f"Khám phá kho báu mới nào Dũng ơi! Trước mắt con là chữ {snd}, có trong từ {word}. Chữ {snd} {cue} đấy nhé!"))
            jobs.append(("q_find_v3.mp3", f"Bật mắt thần siêu anh hùng lên nào! Dũng hãy tìm và nhấn vào chữ: {snd}! Chữ {snd}, trong từ {word} nhé!"))
            jobs.append(("q_trace_v3.mp3", f"Cùng rèn vũ khí ánh sáng nào Dũng! Con đặt tay kéo mượt mà để viết chữ: {snd}! Chữ {snd} nhé!"))
            jobs.append(("q_speak_v3.mp3", f"Nạp tuyệt chiêu cuối cùng thôi! Dũng đọc vang thật to chữ: {snd}! Chữ {snd}, trong từ {word}. Hô to nào: {snd}!"))

    # 8 file từ build_story_audio.py (q_mission, vault_q, equip_q, cry_*_q — trừ cry_draco_q đã dùng 'cu')
    for fn, txt in build_story_audio.tasks:
        if fn in (
            "q_mission.mp3",
            "vault_q.mp3",
            "equip_q.mp3",
            "cry_spider_q.mp3",
            "cry_hulk_q.mp3",
            "cry_transformer_q.mp3",
            "cry_irontech_q.mp3",
            "cry_ranger_q.mp3",
            "cry_mecharex_q.mp3",
        ):
            jobs.append((fn, txt))

    return jobs


def collect_all_boss_tts_specs() -> list[tuple[str, str, bool]]:
    """Trả về [(filename, tts_text, is_crit), ...] cho toàn bộ 261 file boss MP3."""
    specs = []

    # Gen 1 intro/ready (58)
    for lid, ch, ph, mname, intro_disp, intro_tts, ready_disp, ready_tts in build_boss_dialogues.DIALOGUES_29:
        if lid == "x":
            intro_tts = "Ta là Rô bốt Đại Tướng canh giữ pháo đài thép! Nếu Dũng chinh phục được chữ xờ, ta sẽ đích thân ra đấu!"
        specs.append((f"boss_intro_{lid}.mp3", intro_tts, False))
        specs.append((f"boss_ready_{lid}.mp3", ready_tts, False))

    # Gen 1 crit (29)
    for lid, _, skill_tts, _, _ in build_combat_and_feedback_audio.CRIT_SPECS_29:
        specs.append((f"boss_crit_{lid}.mp3", f"Hãy tiếp chiêu {skill_tts} của ta đây!", True))

    # Gen 2 intro/ready/crit (87)
    for _, lid, _, _, _, _, intro_tts, _, ready_tts, _, crit_tts, _, _ in build_new_monsters_and_guidance_audio.NEW_BOSSES_29:
        specs.append((f"boss2_intro_{lid}.mp3", intro_tts, False))
        specs.append((f"boss2_ready_{lid}.mp3", ready_tts, False))
        specs.append((f"boss2_crit_{lid}.mp3", f"Hãy tiếp chiêu {crit_tts} của ta đây!", True))

    # Gen 3 intro/ready/crit (87)
    for _, lid, _, _, _, _, intro_tts, _, ready_tts, _, crit_tts, _, _ in build_gen3_monsters_and_audio.GEN3_BOSSES_29:
        specs.append((f"boss3_intro_{lid}.mp3", intro_tts, False))
        specs.append((f"boss3_ready_{lid}.mp3", ready_tts, False))
        specs.append((f"boss3_crit_{lid}.mp3", f"Hãy tiếp chiêu {crit_tts} của ta đây!", True))

    return specs


def is_boss_clip_valid(path: str, text: str, is_crit: bool) -> tuple[bool, float]:
    dur = mp3_duration(path)
    if not os.path.exists(path) or os.path.getsize(path) <= 1000:
        return False, dur
    if is_crit and dur < 2.2:
        return False, dur
    if dur / max(1, len(text)) < 0.058:
        return False, dur
    return True, dur


async def gen_boss_clip_async(sem: asyncio.Semaphore, fn: str, text: str, is_crit: bool) -> tuple[str, bool, float, str]:
    out_path = os.path.join(AUDIO_DIR, fn)
    tmp_path = f"{out_path}.tmp"
    min_ratio = 0.058
    min_dur = 2.2 if is_crit else 4.0

    async with sem:
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, voice="vi-VN-NamMinhNeural")
                await asyncio.wait_for(comm.save(tmp_path), timeout=30.0)
                if os.path.exists(tmp_path) and os.path.getsize(tmp_path) > 1200:
                    dur = mp3_duration(tmp_path)
                    if dur >= min_dur and (dur / max(1, len(text))) >= min_ratio:
                        os.replace(tmp_path, out_path)
                        return fn, True, dur, "edge_tts"
            except Exception:
                pass
            if os.path.exists(tmp_path):
                try:
                    os.remove(tmp_path)
                except OSError:
                    pass
            await asyncio.sleep(0.6 * (attempt + 1))

        # Fallback Google TTS nếu edge_tts liên tục lỗi/cụt
        ok, dur = await asyncio.to_thread(download_google_tts_atomic, text, out_path, min_dur)
        if ok and (dur / max(1, len(text))) >= min_ratio:
            return fn, True, dur, "gtts_fallback"
        return fn, False, dur, "failed"


async def main_async():
    # 1. Tái tạo toàn bộ 22 file chữ 'q' thành phát âm 'cu'
    q_jobs = build_q_tasks()
    print(f"=== Step 2A: Regenerating {len(q_jobs)} letter-'q' clips with 'cu' pronunciation ===", flush=True)
    q_ok = 0
    q_fails = []
    with ThreadPoolExecutor(max_workers=6) as pool:
        futs = {
            pool.submit(download_google_tts_atomic, txt, os.path.join(AUDIO_DIR, fn), 0.9): fn
            for fn, txt in q_jobs
        }
        for fut in as_completed(futs):
            fn = futs[fut]
            ok, dur = fut.result()
            if ok:
                q_ok += 1
                print(f"  [OK] {fn:24s} ({dur:.2f}s)", flush=True)
            else:
                q_fails.append(fn)
                print(f"  [FAIL] {fn}", flush=True)

    # Kiểm tra thêm các file defend_q* và cry_draco_q đã có
    for extra in ("defend_q.mp3", "defend_q_v2.mp3", "defend_q_v3.mp3", "cry_draco_q.mp3"):
        p = os.path.join(AUDIO_DIR, extra)
        dur = mp3_duration(p)
        assert os.path.exists(p) and dur >= 1.5, f"Invalid {extra}: {dur:.2f}s"

    if q_fails:
        raise RuntimeError(f"Failed regenerating q clips: {q_fails}")

    # 2. Kiểm tra và sửa toàn bộ file Boss MP3 bị cắt cụt
    boss_specs = collect_all_boss_tts_specs()
    assert len(boss_specs) == 261, f"Expected 261 boss specs, got {len(boss_specs)}"
    broken = []
    for fn, txt, is_crit in boss_specs:
        p = os.path.join(AUDIO_DIR, fn)
        ok, dur = is_boss_clip_valid(p, txt, is_crit)
        if not ok:
            broken.append((fn, txt, is_crit, dur))

    print(f"\n=== Step 2B: Auditing 261 boss clips -> found {len(broken)} truncated/invalid clips ===", flush=True)
    if broken:
        sem = asyncio.Semaphore(3)
        tasks = [gen_boss_clip_async(sem, fn, txt, is_crit) for fn, txt, is_crit, _ in broken]
        results = await asyncio.gather(*tasks)
        b_fails = []
        for fn, ok, dur, src in results:
            if ok:
                print(f"  [REPAIRED] {fn:22s} -> {dur:.2f}s ({src})", flush=True)
            else:
                b_fails.append((fn, dur))
                print(f"  [FAIL]     {fn:22s} ({dur:.2f}s)", flush=True)
        if b_fails:
            raise RuntimeError(f"Failed repairing boss clips: {b_fails}")

    # 3. Kiểm tra lại 100% không còn file boss nào dưới ngưỡng
    still_bad = []
    for fn, txt, is_crit in boss_specs:
        ok, dur = is_boss_clip_valid(os.path.join(AUDIO_DIR, fn), txt, is_crit)
        if not ok:
            still_bad.append((fn, dur))
    assert not still_bad, f"Still invalid boss clips after repair: {still_bad}"
    print(f"\n[SUCCESS] All {len(q_jobs)} 'q' clips and all 261 boss clips verified complete!", flush=True)


if __name__ == "__main__":
    asyncio.run(main_async())
