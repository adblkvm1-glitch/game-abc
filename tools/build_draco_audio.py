"""
Sinh 30 file âm thanh giọng Bắc (Google TTS tl=vi) cho nhân vật Chiến Binh Rồng Sấm (29 món trang bị):
- story_draco.mp3: Lời dẫn chuyện mở màn (bé chiến binh đầu trọc tay không đi diệt quái lắp đủ 29 món giáp!)
- cry_draco_{id}.mp3 (29 file): Hô vang chữ cái vừa học tiêu diệt quái vật & lắp ngay món trang bị tương ứng!
"""

import os
import time
import urllib.parse
import urllib.request

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

ORDER_29 = [
    ("o", "o", "Giày Chiến Binh"),
    ("oo", "ô", "Giáp Ống Chân"),
    ("ow", "ơ", "Giáp Đùi Rồng"),
    ("a", "a", "Thắt Lưng Năng Lượng"),
    ("aw", "á", "Giáp Ngực Chiến Binh"),
    ("aa", "ớ", "Giáp Vai và Bắp Tay"),
    ("c", "cờ", "Giáp Ống Tay"),
    ("e", "e", "Găng Tay Siêu Lực"),
    ("ee", "ê", "Kính Mắt Ra-đa"),
    ("i", "i", "Mũ Giáp Đầu Rồng"),
    ("u", "u", "Súng Lục Đeo Hông"),
    ("uw", "ư", "Kiếm Năng Lượng"),
    ("b", "bờ", "Khiên Rồng Bảo Vệ"),
    ("d", "dờ", "Động Cơ Phản Lực"),
    ("dd", "đờ", "Đôi Cánh Rồng Cơ Khí"),
    ("m", "mờ", "Pháo Vai Mini"),
    ("n", "nờ", "Áo Choàng Siêu Anh Hùng"),
    ("l", "lờ", "Lõi Năng Lượng Ngực"),
    ("t", "tờ", "Giày Tên Lửa cấp hai"),
    ("h", "hờ", "Giáp Chân Titan cấp hai"),
    ("v", "vờ", "Giáp Ngực Rồng Vàng cấp hai"),
    ("k", "ca", "Găng Tay Sấm Sét cấp hai"),
    ("g", "gờ", "Mũ Giáp Hoàng Kim cấp hai"),
    ("p", "pờ", "Súng Laser cấp hai"),
    ("q", "cu", "Khiên Rồng Bất Bại cấp hai"),
    ("r", "rờ", "Kiếm Sấm Sét cấp hai"),
    ("s", "sờ", "Đôi Cánh Rồng Lửa cấp ba"),
    ("x", "xờ", "Đại Kiếm Thần Thoại cấp ba"),
    ("y", "i dài", "Vương Miện Vua Chữ Cái"),
]


def download_tts(text: str, out_path: str):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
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
            print("Retry:", e)
            time.sleep(0.6)
    return False


if __name__ == "__main__":
    ok = 0
    story = "Chào Dũng! Chiến Binh Nhí tay không đang xuất phát! Mỗi chữ cái diệt một quái vật để lắp đủ hai mươi chín món giáp Rồng Sấm nhé!"
    if download_tts(story, os.path.join(AUDIO_DIR, "story_draco.mp3")):
        ok += 1

    for idx, (lid, snd, gear) in enumerate(ORDER_29):
        text = f"Quái vật kia! Nhận lấy chiêu chữ {snd} của ta đây! Tuyệt quá, lắp ngay {gear}!"
        out = os.path.join(AUDIO_DIR, f"cry_draco_{lid}.mp3")
        if download_tts(text, out):
            ok += 1
        time.sleep(0.15)

    print(f"Generated {ok}/30 Draco Northern-Vietnamese audio clips!")
