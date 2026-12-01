"""
Sinh 29 file giọng Bắc chuẩn (Google TTS tl=vi) khớp CHÍNH XÁC 100% với từng món trong DRACO_RIG.GEAR_29 (step 1..29):
audio/gear_drop_1.mp3 .. audio/gear_drop_29.mp3
Nhờ gọi theo số món thực tế vừa lắp (hp.completed.length), lời đọc KHÔNG BAO GIỜ bị lệch với món trang bị trên màn hình!
"""

import os
import time
import urllib.parse
import urllib.request

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

GEAR_29_EXACT = [
    (1,  "Giày Chiến Binh cấp một"),
    (2,  "Giáp Ống Chân cấp một"),
    (3,  "Giáp Đùi Rồng cấp một"),
    (4,  "Thắt Lưng Năng Lượng cấp một"),
    (5,  "Giáp Ngực Chiến Binh cấp một"),
    (6,  "Giáp Vai và Bắp Tay cấp một"),
    (7,  "Giáp Ống Tay cấp một"),
    (8,  "Găng Tay Siêu Lực cấp một"),
    (9,  "Kính Mắt Ra-đa cấp một"),
    (10, "Mũ Giáp Đầu Rồng cấp một"),
    (11, "Súng Lục Đeo Hông cấp một"),
    (12, "Kiếm Năng Lượng cấp một"),
    (13, "Khiên Rồng Bảo Vệ cấp một"),
    (14, "Động Cơ Phản Lực cấp một"),
    (15, "Đôi Cánh Rồng Cơ Khí cấp một"),
    (16, "Pháo Vai Mini Plasma cấp một"),
    (17, "Áo Choàng Siêu Anh Hùng cấp một"),
    (18, "Lõi Năng Lượng Ngực cấp hai"),
    (19, "Giày Tên Lửa Phản Lực cấp hai"),
    (20, "Giáp Chân Titan Vàng cấp hai"),
    (21, "Giáp Ngực Rồng Vàng cấp hai"),
    (22, "Găng Tay Sấm Sét cấp hai"),
    (23, "Mũ Giáp Rồng Hoàng Kim cấp hai"),
    (24, "Súng Laser Siêu Tốc cấp hai"),
    (25, "Khiên Rồng Bất Bại cấp hai"),
    (26, "Kiếm Sấm Sét Bùng Nổ cấp hai"),
    (27, "Đôi Cánh Rồng Lửa cấp ba"),
    (28, "Đại Kiếm và Khiên Thần Thoại cấp ba"),
    (29, "Vương Miện Vua Chữ Cái cấp ba"),
]


def download_tts(text: str, out_path: str):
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
            print("Retry:", e)
            time.sleep(0.5)
    return False


if __name__ == "__main__":
    ok = 0
    for step, gear_vn in GEAR_29_EXACT:
        text = f"Chiến thắng rồi Dũng ơi! Tuyệt quá, lắp ngay {gear_vn}!"
        out = os.path.join(AUDIO_DIR, f"gear_drop_{step}.mp3")
        if download_tts(text, out):
            ok += 1
        time.sleep(0.12)
    print(f"Generated {ok}/29 exact gear_drop voice clips!")
