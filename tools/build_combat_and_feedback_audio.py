"""
Sinh trọn bộ âm thanh chiến đấu Bạo Kích & Nhắc Nhở Sư Phạm mới cho Chiến Binh Rồng Sấm:
1. 29 file Quái Vật hô chiêu bạo kích: audio/boss_crit_{lid}.mp3 ("Hãy tiếp chiêu [Tên chưởng lực] của ta đây!")
2. 29 file Người hướng dẫn gọi đỡ khiên: audio/defend_{lid}.mp3 ("Hãy nhấn chữ [X] đi Dũng!")
3. 5 file nhắc bé học cẩn thận & kết quả đỡ khiên:
   - audio/trace_retry.mp3
   - audio/catch_retry.mp3
   - audio/speak_retry.mp3
   - audio/defend_block_ok.mp3
   - audio/defend_fail.mp3
4. Cập nhật js/boss_dialogues.js bổ sung critSkillName, critText, critClip, critColor, critStyle cho cả 29 màn!
"""

import asyncio
import json
import os
import re
import time
import urllib.parse
import urllib.request
import edge_tts

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
JS_DIALOGUES = os.path.join(ROOT_DIR, "js", "boss_dialogues.js")
os.makedirs(AUDIO_DIR, exist_ok=True)

# (lid, tts_phonetic, crit_skill_name, crit_color, crit_style)
CRIT_SPECS_29 = [
    ("o",  "o",     "Lốc Xoáy Băng Quấn Cổ Đại",        "#A855F7", "vortex"),
    ("oo", "ô",     "Pháo Điện Từ Hủy Diệt",            "#EF4444", "plasma"),
    ("ow", "ơ",     "Thiên Thạch Dung Nham Nóng Chảy",  "#F97316", "meteor"),
    ("a",  "a",     "Sóng Siêu Âm Bóng Tối",            "#9333EA", "sonic"),
    ("aw", "á",     "Thủy Triều Càng Thép Đỏ",          "#DC2626", "wave"),
    ("aa", "ớ",     "Mũi Khoan Nọc Độc Sa Mạc",         "#F59E0B", "lance"),
    ("c",  "cờ",    "Bão Tuyết Băng Hà Vĩnh Cửu",       "#38BDF8", "ice"),
    ("e",  "e",     "Lưới La-de Điện Cao Thế",          "#EF4444", "plasma"),
    ("ee", "ê",     "Quả Cầu Lôi Điện Vạn Vôn",         "#FACC15", "thunder"),
    ("i",  "i",     "Nhát Chém Bão Biển Đen",           "#64748B", "slash"),
    ("u",  "u",     "Tia Xoáy Ngân Hà Tím",             "#C084FC", "vortex"),
    ("uw", "ư",     "Tiếng Gầm Hóa Thạch Cổ Đại",       "#F59E0B", "meteor"),
    ("b",  "bờ",    "Búa Thần Chấn Động Đại Địa",       "#D97706", "meteor"),
    ("d",  "dờ",    "Ngư Lôi Cá Mập Sóng Thần",         "#0284C7", "wave"),
    ("dd", "đờ",    "Cầu Lửa Hỏa Long Rực Cháy",        "#EA580C", "fire"),
    ("m",  "mờ",    "Đại Bác Pờ-lát-ma Xuyên Phá",      "#F97316", "plasma"),
    ("n",  "nờ",    "Tinh Cầu Phép Thuật Hắc Ám",       "#8B5CF6", "vortex"),
    ("l",  "lờ",    "Cú Táp Băng Sơn Nứt Đất",          "#0EA5E9", "ice"),
    ("t",  "tờ",    "Nắm Đấm Chấn Sóng Tím",            "#A855F7", "meteor"),
    ("h",  "hờ",    "Vuốt Sét Mãnh Hổ Vồ Mồi",          "#F59E0B", "slash"),
    ("v",  "vờ",    "Sóng Xung Kích Pháo Đài Đồng",     "#B45309", "sonic"),
    ("k",  "ca",    "Nguyệt Kiếm Hắc Ám Trảm",          "#DC2626", "slash"),
    ("g",  "gờ",    "Cuồng Phong Cánh Thép Bão Tố",     "#38BDF8", "vortex"),
    ("p",  "pờ",    "Lửa Thiêng Phượng Hoàng Tái Sinh", "#F97316", "fire"),
    ("q",  "cu",    "Mũi Khoan Thiết Giáp Húc Đổ",      "#EF4444", "lance"),
    ("r",  "rờ",    "Lôi Long Sấm Sét Vũ Trụ",          "#06B6D4", "thunder"),
    ("s",  "sờ",    "Mặt Trời Sư Tử Hoàng Kim",         "#EAB308", "fire"),
    ("x",  "xờ",    "Đại Kích Hủy Diệt Không Gian",     "#DC2626", "slash"),
    ("y",  "i dài", "Siêu Tân Tinh Thiên Hà Tối Thượng","#D946EF", "galaxy"),
]

FEEDBACK_CLIPS = [
    ("trace_retry",     "Dũng vẽ chệch ra ngoài nét chữ rồi! Con đặt bút từ từ, viết lại thật cẩn thận và chính xác nhé!"),
    ("catch_retry",     "Chưa đúng chữ rồi Dũng ơi! Mình cùng quay lại nhìn kỹ hình dáng chữ cái này từ đầu nhé!"),
    ("speak_retry",     "Dũng phát âm chưa đúng rồi! Con nghe kỹ cô đọc mẫu rồi phát âm to rõ lại nhé!"),
    ("defend_block_ok", "Tuyệt vời! Khiên chữ cái đã chặn đứng chưởng lực của quái vật!"),
    ("defend_fail",     "Ôi trúng chưởng mất rồi! Dũng ôn lại chữ cái của màn này rồi ra phục thù nhé!"),
]


def download_google_tts(text: str, out_path: str) -> bool:
    if os.path.exists(out_path) and os.path.getsize(out_path) > 800:
        return True
    q = urllib.parse.quote(text)
    url = f"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q={q}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    for _ in range(3):
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                data = resp.read()
                if len(data) > 500:
                    with open(out_path, "wb") as f:
                        f.write(data)
                    return True
        except Exception as e:
            print("Google TTS retry:", e)
            time.sleep(0.4)
    return False


async def gen_male_boss_tts(text: str, out_path: str) -> bool:
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1200:
        return True
    for _ in range(2):
        try:
            comm = edge_tts.Communicate(text, voice="vi-VN-NamMinhNeural")
            await asyncio.wait_for(comm.save(out_path), timeout=7.5)
            if os.path.exists(out_path) and os.path.getsize(out_path) > 1200:
                return True
        except Exception:
            await asyncio.sleep(0.35)
    # Fallback tức thì sang Google TTS (sẽ được Web Audio hạ pitch 0.93 thành giọng trầm uy lực!)
    return download_google_tts(text, out_path)


async def main():
    # 1. Sinh 5 file feedback sư phạm & kết quả đỡ khiên
    fb_ok = 0
    for key, txt in FEEDBACK_CLIPS:
        out = os.path.join(AUDIO_DIR, f"{key}.mp3")
        if download_google_tts(txt, out):
            fb_ok += 1
        time.sleep(0.08)
    print(f"Feedback clips: {fb_ok}/{len(FEEDBACK_CLIPS)}")

    # 2. Sinh 29 file "Hãy nhấn chữ [X] đi Dũng!"
    def_ok = 0
    for lid, tts_ph, _, _, _ in CRIT_SPECS_29:
        out = os.path.join(AUDIO_DIR, f"defend_{lid}.mp3")
        txt = f"Hãy nhấn chữ {tts_ph} đi Dũng!"
        if download_google_tts(txt, out):
            def_ok += 1
        time.sleep(0.08)
    print(f"Defend prompts: {def_ok}/29")

    # 3. Sinh 29 file Quái Vật hô chiêu bạo kích "Hãy tiếp chiêu [...] của ta đây!"
    crit_ok = 0
    for lid, _, skill_tts, _, _ in CRIT_SPECS_29:
        out = os.path.join(AUDIO_DIR, f"boss_crit_{lid}.mp3")
        txt = f"Hãy tiếp chiêu {skill_tts} của ta đây!"
        if await gen_male_boss_tts(txt, out):
            crit_ok += 1
        await asyncio.sleep(0.22)
    print(f"Boss crit shouts: {crit_ok}/29")

    # 4. Cập nhật js/boss_dialogues.js bổ sung dữ liệu chưởng bạo kích
    with open(JS_DIALOGUES, "r", encoding="utf-8") as f:
        raw = f.read()
    m = re.search(r"window\.BOSS_DIALOGUES\s*=\s*(\{.*\})\s*;?\s*$", raw, re.S)
    if not m:
        raise RuntimeError("Could not parse window.BOSS_DIALOGUES")
    data = json.loads(m.group(1))

    for lid, _, skill_raw, color, style in CRIT_SPECS_29:
        skill_display = skill_raw.replace("La-de", "Laze").replace("Pờ-lát-ma", "Plasma")
        entry = data.get(lid, {})
        entry["critSkillName"] = skill_display
        entry["critText"] = f"Hãy tiếp chiêu {skill_display} của ta đây!"
        entry["critClip"] = f"boss_crit_{lid}"
        entry["critColor"] = color
        entry["critStyle"] = style
        data[lid] = entry

    out_js = (
        "// Bộ 29 cặp câu thoại thách đấu, khiêu chiến & tuyệt chiêu bạo kích độc nhất cho 29 con Quái Vật\n"
        "window.BOSS_DIALOGUES = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n"
    )
    with open(JS_DIALOGUES, "w", encoding="utf-8") as f:
        f.write(out_js)
    print("Updated js/boss_dialogues.js successfully!")


if __name__ == "__main__":
    asyncio.run(main())
