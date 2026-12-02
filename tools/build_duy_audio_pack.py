"""
Sinh trọn bộ âm thanh gọi đúng tên bé "Duy" vào thư mục audio_duy/
và xuất danh sách file vào js/duy_audio_manifest.js:
- ~554 file hướng dẫn, khen ngợi, đỡ khiên, dẫn chuyện, rơi trang bị (Google TTS chuẩn giọng Bắc)
- 173 file thoại Quái Vật (edge_tts vi-VN-NamMinhNeural + ffmpeg theo đúng 6 giọng Nam của từng quái vật trong boss_dialogues.js)
- Tự động chỉnh các câu chữ theo tên riêng cho bé Duy: D - U - Y (bỏ "chữ cuối tên Dũng" ở chữ g, thêm "chữ cuối tên Duy" ở chữ y).
"""

import asyncio
import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

import edge_tts

TOOLS_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(TOOLS_DIR)
DUY_AUDIO_DIR = os.path.join(ROOT_DIR, "audio_duy")
JS_DIALOGUES = os.path.join(ROOT_DIR, "js", "boss_dialogues.js")
JS_MANIFEST = os.path.join(ROOT_DIR, "js", "duy_audio_manifest.js")
os.makedirs(DUY_AUDIO_DIR, exist_ok=True)

if TOOLS_DIR not in sys.path:
    sys.path.insert(0, TOOLS_DIR)

import build_audio
import build_combat_and_feedback_audio
import build_diverse_male_boss_voices
import build_gear_drop_audio
import build_gen3_monsters_and_audio
import build_new_monsters_and_guidance_audio
import build_story_audio
import repair_audio_clips


def replace_name(txt: str) -> str:
    t = re.sub(r"\bDũng(?!\s+(?:cảm|Cảm|sĩ|Sĩ|mãnh|Mãnh|khí|Khí))\b", "Duy", txt)
    t = re.sub(r"\bDŨNG\b", "DUY", t)
    return t


def download_google_tts_atomic(text: str, out_path: str, min_dur: float = 0.9) -> tuple[bool, float]:
    if os.path.exists(out_path) and os.path.getsize(out_path) > 900:
        d = repair_audio_clips.mp3_duration(out_path)
        if d >= min_dur:
            return True, d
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
                    dur = repair_audio_clips.mp3_duration(tmp_path)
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
        time.sleep(0.45 * (attempt + 1))
    return False, 0.0


def collect_duy_gtts_jobs() -> dict[str, str]:
    jobs = {}

    def maybe_add(fn: str, txt: str):
        rep = replace_name(txt)
        if rep != txt:
            jobs[fn] = rep

    for fn, txt, _ in build_audio.tasks:
        maybe_add(fn, txt)
    for fn, txt in build_story_audio.tasks:
        maybe_add(fn, txt)

    maybe_add(
        "story_draco.mp3",
        "Chào Dũng! Chiến Binh Nhí tay không đang xuất phát! Mỗi chữ cái diệt một quái vật để lắp đủ hai mươi chín món giáp Rồng Sấm nhé!",
    )
    for step, gear_vn in build_gear_drop_audio.GEAR_29_EXACT:
        maybe_add(f"gear_drop_{step}.mp3", f"Chiến thắng rồi Dũng ơi! Tuyệt quá, lắp ngay {gear_vn}!")

    for k, txt in build_combat_and_feedback_audio.FEEDBACK_CLIPS:
        maybe_add(f"{k}.mp3", txt)
    for lid, ph, _, _, _ in build_combat_and_feedback_audio.CRIT_SPECS_29:
        maybe_add(f"defend_{lid}.mp3", f"Hãy nhấn chữ {ph} đi Dũng!")

    for k, txt in build_new_monsters_and_guidance_audio.EXTRA_SYSTEM_CLIPS:
        maybe_add(f"{k}.mp3", txt)
    for lid, snd, word, cue in build_new_monsters_and_guidance_audio.LETTERS_V2_SPEC:
        label_name = "i dài, phát âm là i" if lid == "y" else snd
        defend_ph = "i dài" if lid == "y" else ("cu" if lid == "q" else snd)
        for fn, txt in [
            (f"{lid}_intro_v2.mp3", f"Siêu anh hùng Dũng nhìn kìa! Đây là chữ {label_name}, trong từ {word}. Chữ {snd} {cue} nhé!"),
            (f"{lid}_find_v2.mp3", f"Tinh mắt lên nào Dũng ơi! Con hãy chạm đúng vào chữ: {snd}! Chữ {label_name}, trong từ {word} nhé!"),
            (f"{lid}_trace_v2.mp3", f"Nạp năng lượng ánh sáng thôi! Dũng kéo tay thật khéo để viết chữ: {snd}! Chữ {label_name} nhé!"),
            (f"{lid}_speak_v2.mp3", f"Chuẩn bị tung chiêu nào! Dũng hô thật to chữ: {snd}! Chữ {label_name}, trong từ {word}. Nào, đọc to: {snd}!"),
            (f"defend_{lid}_v2.mp3", f"Dựng khiên nhanh Dũng ơi! Nhấn ngay vào chữ {defend_ph} để chặn đòn nào!"),
        ]:
            maybe_add(fn, txt)

    for k, txt in build_gen3_monsters_and_audio.EXTRA_GEN3_SYSTEM_CLIPS:
        maybe_add(f"{k}.mp3", txt)
    for lid, snd, word, cue in build_gen3_monsters_and_audio.LETTERS_V3_SPEC:
        label_name = "i dài, phát âm là i" if lid == "y" else snd
        defend_ph = "i dài" if lid == "y" else ("cu" if lid == "q" else snd)
        for fn, txt in [
            (f"{lid}_intro_v3.mp3", f"Khám phá kho báu mới nào Dũng ơi! Trước mắt con là chữ {label_name}, có trong từ {word}. Chữ {snd} {cue} đấy nhé!"),
            (f"{lid}_find_v3.mp3", f"Bật mắt thần siêu anh hùng lên nào! Dũng hãy tìm và nhấn vào chữ: {snd}! Chữ {label_name}, trong từ {word} nhé!"),
            (f"{lid}_trace_v3.mp3", f"Cùng rèn vũ khí ánh sáng nào Dũng! Con đặt tay kéo mượt mà để viết chữ: {snd}! Chữ {label_name} nhé!"),
            (f"{lid}_speak_v3.mp3", f"Nạp tuyệt chiêu cuối cùng thôi! Dũng đọc vang thật to chữ: {snd}! Chữ {label_name}, trong từ {word}. Hô to nào: {snd}!"),
            (f"defend_{lid}_v3.mp3", f"Chưởng lực bay tới kìa Dũng! Bấm thật nhanh vào chữ {defend_ph} để bật khiên thần nhé!"),
        ]:
            maybe_add(fn, txt)

    # Tùy biến riêng cho tên DUY (D - U - Y) & 2 file hero_* có gọi tên
    jobs["hero_review_start.mp3"] = "Chế độ săn quái ôn bài! Duy hãy đánh bại hết quái vật để nhớ thật lâu hai mươi chín chữ cái nhé!"
    jobs["hero_max_29.mp3"] = "Chúc mừng Siêu Anh Hùng tối thượng Duy đã chinh phục trọn vẹn hai mươi chín chữ cái Tiếng Việt và mở khóa toàn bộ siêu trang bị mạnh nhất!"

    jobs["g_intro_v2.mp3"] = "Siêu anh hùng Duy nhìn kìa! Đây là chữ gờ, trong từ con gấu. Chữ gờ đầu tròn ở trên và cái đuôi móc cong xuống dưới nhé!"
    jobs["g_intro_v3.mp3"] = "Khám phá kho báu mới nào Duy ơi! Trước mắt con là chữ gờ, có trong từ con gấu. Chữ gờ vòng tròn xinh ở trên nối chiếc móc câu cong dưới đáy đấy nhé!"

    jobs["y_intro.mp3"] = "Chữ i dài, phát âm là: i! Trong từ chim yến. Có cái đuôi dài kéo xuống, chữ cuối tên Duy!"
    jobs["y_intro_v2.mp3"] = "Siêu anh hùng Duy nhìn kìa! Đây là chữ i dài, phát âm là i, trong từ chim yến. Chữ i hai cánh chim chụm lại và chiếc đuôi dài thả xuống dưới, chữ cuối tên Duy nhé!"
    jobs["y_intro_v3.mp3"] = "Khám phá kho báu mới nào Duy ơi! Trước mắt con là chữ i dài, phát âm là i, có trong từ chim yến. Chữ i nét xiên ngắn gặp nét xiên dài tạo thành chiếc đuôi chim yến, chữ cuối tên Duy đấy nhé!"

    return jobs


async def synthesize_duy_boss_one(sem: asyncio.Semaphore, fn: str, text: str, profile_id: str) -> tuple[str, bool, float, str]:
    out_path = os.path.join(DUY_AUDIO_DIR, fn)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1200:
        with open(out_path, "rb") as f:
            head = f.read(512)
        dur = repair_audio_clips.mp3_duration(out_path)
        if (b"Lavf" in head or b"LAME" in head) and dur >= 3.5 and (dur / max(1, len(text))) >= 0.050:
            return fn, True, dur, profile_id

    raw_path = f"{out_path}.raw.mp3"
    tmp_path = f"{out_path}.tmp.mp3"
    prof = build_diverse_male_boss_voices.VOICE_PROFILES[profile_id]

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
                        if dur >= 3.5 and (dur / max(1, len(text))) >= 0.050:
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
    # 1. Sinh toàn bộ file hướng dẫn/khen/đỡ khiên/trang bị cho Duy
    gtts_jobs = collect_duy_gtts_jobs()
    print(f"=== Step 4A: Generating {len(gtts_jobs)} Duy guidance/praise/gear clips into audio_duy/ ===", flush=True)
    ok_g = 0
    fails_g = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = {
            pool.submit(download_google_tts_atomic, txt, os.path.join(DUY_AUDIO_DIR, fn), 0.9): fn
            for fn, txt in gtts_jobs.items()
        }
        for fut in as_completed(futs):
            fn = futs[fut]
            ok, dur = fut.result()
            if ok:
                ok_g += 1
                if ok_g % 100 == 0 or ok_g == len(gtts_jobs):
                    print(f"  GTTS progress: {ok_g}/{len(gtts_jobs)}", flush=True)
            else:
                fails_g.append(fn)
                print(f"  [FAIL] {fn}", flush=True)
    if fails_g:
        raise RuntimeError(f"Failed GTTS clips for Duy: {fails_g}")

    # 2. Sinh toàn bộ file thoại Boss có tên Duy (dùng đúng 6 giọng Nam từ js/boss_dialogues.js)
    with open(JS_DIALOGUES, "r", encoding="utf-8") as f:
        raw_js = f.read()
    m = re.search(r"window\.BOSS_DIALOGUES\s*=\s*(\{.*?\})\s*;", raw_js, re.S)
    bd = json.loads(m.group(1))
    clip_to_profile = {}
    for obj in bd.values():
        for v in obj["variants"]:
            vp = v["voiceProfile"]
            clip_to_profile[f"{v['introClip']}.mp3"] = vp
            clip_to_profile[f"{v['readyClip']}.mp3"] = vp
            clip_to_profile[f"{v['critClip']}.mp3"] = vp

    boss_jobs = []
    for fn, txt, is_crit in repair_audio_clips.collect_all_boss_tts_specs():
        rep = replace_name(txt)
        if rep != txt:
            boss_jobs.append((fn, rep, clip_to_profile[fn]))

    print(f"\n=== Step 4B: Generating {len(boss_jobs)} Duy male-voice Boss clips into audio_duy/ ===", flush=True)
    sem = asyncio.Semaphore(5)
    tasks = [synthesize_duy_boss_one(sem, fn, txt, pid) for fn, txt, pid in boss_jobs]
    ok_b = 0
    fails_b = []
    for coro in asyncio.as_completed(tasks):
        fn, ok, dur, pid = await coro
        if ok:
            ok_b += 1
            if ok_b % 30 == 0 or ok_b == len(boss_jobs):
                print(f"  Boss progress: {ok_b}/{len(boss_jobs)} (latest: {fn} -> {pid}, {dur:.2f}s)", flush=True)
        else:
            fails_b.append((fn, pid))
            print(f"  [FAIL] {fn} ({pid})", flush=True)
    if fails_b:
        raise RuntimeError(f"Failed Boss clips for Duy: {fails_b}")

    # 3. Xuất js/duy_audio_manifest.js
    all_duy_files = sorted(list(gtts_jobs.keys()) + [fn for fn, _, _ in boss_jobs])
    manifest_js = (
        "// Tự động sinh bởi tools/build_duy_audio_pack.py — Danh sách file âm thanh riêng cho bé Duy trong audio_duy/\n"
        f"window.DUY_AUDIO_FILES = new Set({json.dumps(all_duy_files, ensure_ascii=False, indent=2)});\n"
    )
    with open(JS_MANIFEST, "w", encoding="utf-8") as f:
        f.write(manifest_js)

    print(f"\n[SUCCESS] Generated {len(all_duy_files)} Duy audio files in audio_duy/ and wrote js/duy_audio_manifest.js!", flush=True)


if __name__ == "__main__":
    asyncio.run(main_async())
