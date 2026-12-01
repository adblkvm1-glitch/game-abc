"""
Cập nhật 10 cặp câu thoại Quái Vật đang nhắc cứng tên món đồ thành "mảnh siêu giáp / kho báu trang bị"
để dù bé học theo thứ tự sư phạm hay học nhảy cóc bất kỳ chữ nào, Quái Vật KHÔNG BAO GIỜ nói lệch món đồ sắp rơi!
Sau đó tái tạo đúng các file MP3 đã thay đổi.
"""

import asyncio
import json
import os
import edge_tts

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
JS_PATH = os.path.join(ROOT_DIR, "js", "boss_dialogues.js")

with open(JS_PATH, encoding="utf-8") as f:
    raw = f.read()
bd = json.loads(raw.split("window.BOSS_DIALOGUES = ", 1)[1].rstrip(";\r\n "))

# Các câu cần đồng bộ để không lệch tên trang bị (intro / ready: (display_text, tts_text))
UPDATES = {
    "ow": {
        "intro": (
            "Gầm! Ta là Quái Thú Đá Dung Nham! Dũng bé nhỏ muốn giành mảnh siêu giáp ư? Học ngay chữ ơ đi rồi hãy nói chuyện!",
            "Gầm! Ta là Quái Thú Đá Dung Nham! Dũng bé nhỏ muốn giành mảnh siêu giáp ư? Học ngay chữ ơ đi rồi hãy nói chuyện!"
        )
    },
    "ee": {
        "intro": (
            "Ầm ầm! Ta là Quái Vật Điện Sét! Dũng muốn lấy kho báu trang bị ư? Học ngay chữ ê rồi đến đây tranh tài với ta!",
            "Ầm ầm! Ta là Quái Vật Điện Sét! Dũng muốn lấy kho báu trang bị ư? Học ngay chữ ê rồi đến đây tranh tài với ta!"
        )
    },
    "i": {
        "intro": (
            "Ha ha ha! Thuyền trưởng Hải Tặc ta đang giữ kho báu siêu giáp cực ngầu! Học được chữ i đi Dũng, rồi ta cho ngươi đấu!",
            "Ha ha ha! Thuyền trưởng Hải Tặc ta đang giữ kho báu siêu giáp cực ngầu! Học được chữ i đi Dũng, rồi ta cho ngươi đấu!"
        ),
        "ready": (
            "Trời đất ơi! Dũng hạ gục thử thách chữ i nhanh thế! Xông lên nào chiến binh, kho báu siêu giáp đang chờ ngươi!",
            "Trời đất ơi! Dũng hạ gục thử thách chữ i nhanh thế! Xông lên nào chiến binh, kho báu siêu giáp đang chờ ngươi!"
        )
    },
    "u": {
        "intro": (
            "Vù vù! Ta là Bạch Tuộc Vũ Trụ đến từ ngoài hành tinh! Dũng kia, ngươi có chinh phục nổi chữ u để giành trang bị siêu cấp không?",
            "Vù vù! Ta là Bạch Tuộc Vũ Trụ đến từ ngoài hành tinh! Dũng kia, ngươi có chinh phục nổi chữ u để giành trang bị siêu cấp không?"
        )
    },
    "uw": {
        "intro": (
            "Gào! Khủng Long Xương ta đang canh giữ báu vật chiến binh! Dũng muốn lấy trang bị thì phải học thuộc chữ ư ngay!",
            "Gào! Khủng Long Xương ta đang canh giữ báu vật chiến binh! Dũng muốn lấy trang bị thì phải học thuộc chữ ư ngay!"
        ),
        "ready": (
            "Gào! Dũng đã làm chủ được chữ ư rồi sao? Tiến tới đây hạ gục Khủng Long Xương ta và giành lấy trang bị đi!",
            "Gào! Dũng đã làm chủ được chữ ư rồi sao? Tiến tới đây hạ gục Khủng Long Xương ta và giành lấy trang bị đi!"
        )
    },
    "dd": {
        "intro": (
            "Khè khè! Rồng Lửa ta đang giữ trang bị Rồng cực ngầu! Dũng học được chữ đ thì ta mới cho đấu đấy!",
            "Khè khè! Rồng Lửa ta đang giữ trang bị Rồng cực ngầu! Dũng học được chữ đờ thì ta mới cho đấu đấy!"
        ),
        "ready": (
            "Ái chà! Dũng giải xong chữ đ rồi kìa! Nào chiến binh dũng cảm, tiến lên chiến đấu giành trang bị Rồng đi!",
            "Ái chà! Dũng giải xong chữ đờ rồi kìa! Nào chiến binh dũng cảm, tiến lên chiến đấu giành trang bị Rồng đi!"
        )
    },
    "t": {
        "intro": (
            "Ùm ùm! Khỉ Đột Giáp Tím ta đấm rung cả mặt đất! Dũng muốn nâng cấp siêu trang bị ư? Học ngay chữ t đi nào!",
            "Ùm ùm! Khỉ Đột Giáp Tím ta đấm rung cả mặt đất! Dũng muốn nâng cấp siêu trang bị ư? Học ngay chữ tờ đi nào!"
        )
    },
    "r": {
        "intro": (
            "Đùng đoàng! Rồng Sấm Xanh ta là hộ vệ của bầu trời! Tên Dũng kia, hãy học được chữ r để mở khóa siêu trang bị tối thượng!",
            "Đùng đoàng! Rồng Sấm Xanh ta là hộ vệ của bầu trời! Tên Dũng kia, hãy học được chữ rờ để mở khóa siêu trang bị tối thượng!"
        )
    },
    "s": {
        "intro": (
            "Gầm vang! Ta là Sư Tử Lửa Hoàng Kim! Dũng dũng cảm ơi, muốn nhận trang bị tối thượng, hãy vượt qua thử thách chữ s!",
            "Gầm vang! Ta là Sư Tử Lửa Hoàng Kim! Dũng dũng cảm ơi, muốn nhận trang bị tối thượng, hãy vượt qua thử thách chữ sờ!"
        )
    },
    "y": {
        "intro": (
            "Ta là Vua Rồng Thiên Hà! Dũng kia, muốn giành lấy siêu trang bị huyền thoại, ngươi phải chinh phục được chữ y!",
            "Ta là Vua Rồng Thiên Hà! Dũng kia, muốn giành lấy siêu trang bị huyền thoại, ngươi phải chinh phục được chữ i dài!"
        ),
        "ready": (
            "Ha ha ha! Dũng đã chinh phục được chữ y rồi sao? Hãy tiến lên quyết đấu một trận long trời lở đất với Vua Rồng ta!",
            "Ha ha ha! Dũng đã chinh phục được chữ i dài rồi sao? Hãy tiến lên quyết đấu một trận long trời lở đất với Vua Rồng ta!"
        )
    }
}


import urllib.parse
import urllib.request


def download_gtts_fallback(text: str, out_path: str):
    q = urllib.parse.quote(text)
    url = f"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q={q}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=12) as resp:
        data = resp.read()
        if len(data) > 500:
            with open(out_path, "wb") as f:
                f.write(data)
            return True
    return False


async def regen_clip(text: str, out_path: str):
    try:
        comm = edge_tts.Communicate(text, voice="vi-VN-NamMinhNeural")
        await asyncio.wait_for(comm.save(out_path), timeout=7.0)
        if os.path.exists(out_path) and os.path.getsize(out_path) > 1500:
            return True
    except Exception as e:
        print(f"Edge-TTS busy for {os.path.basename(out_path)}, using instant fallback...", flush=True)
    return download_gtts_fallback(text, out_path)


async def main():
    jobs = []
    for lid, changes in UPDATES.items():
        if "intro" in changes:
            disp, tts = changes["intro"]
            bd[lid]["introText"] = disp
            jobs.append((tts, os.path.join(AUDIO_DIR, f"boss_intro_{lid}.mp3")))
        if "ready" in changes:
            disp, tts = changes["ready"]
            bd[lid]["readyText"] = disp
            jobs.append((tts, os.path.join(AUDIO_DIR, f"boss_ready_{lid}.mp3")))

    with open(JS_PATH, "w", encoding="utf-8") as f:
        f.write("// Bộ 29 cặp câu thoại thách đấu & khiêu chiến độc nhất cho 29 con Quái Vật\nwindow.BOSS_DIALOGUES = " + json.dumps(bd, ensure_ascii=False, indent=2) + ";\n")

    ok = 0
    for txt, p in jobs:
        if await regen_clip(txt, p):
            ok += 1
    print(f"Synced {ok}/{len(jobs)} boss dialogue clips + updated js/boss_dialogues.js!", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
