import os
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

# 1. DẪN CHUYỆN MỞ ĐẦU HÀNH TRÌNH CHO TỪNG SIÊU ANH HÙNG
HERO_STORIES = {
    "story_spider": "Thành phố đang bị lũ Zombie xâm chiếm! Cậu bé Nhện của Dũng hãy thu thập hai mươi chín chữ cái để rèn Chiến Giáp Nhện và giải cứu thành phố nhé!",
    "story_hulk": "Bầy Quái thú Đá đang phá phách khắp nơi! Khổng Lồ Xanh cần Dũng nạp hai mươi chín chữ cái để rèn Đại Búa Sấm Sét đánh bay lũ quái vật!",
    "story_transformer": "Quân đoàn Quái vật Vũ Trụ đang kéo tới! Rô-bốt Biến Hình cần hai mươi chín lõi chữ cái để lắp Đại Bác và Kiếm Ánh Sáng! Lên đường thôi!",
    "story_irontech": "Báo động khẩn cấp! Dũng hãy chinh phục hai mươi chín chữ cái để lắp từng mảnh Giáp Sắt Vàng Kim và Lò Phản Ứng siêu cấp chiến đấu nhé!",
    "story_ranger": "Bóng tối đang bao trùm! Chiến binh Sấm Sét cần hai mươi chín viên ngọc chữ cái để triệu hồi Áo Choàng Đỏ và Thương Ánh Sáng! Tiến lên nào!",
    "story_mecharex": "Đảo tiền sử gặp nguy hiểm! Chú Khủng Long của Dũng cần hai mươi chín chữ cái để khoác Bộ Giáp Titan và Pháo La-de hủy diệt! Xông lên nào!",
}

# 2. MÔ TẢ TÌNH HUỐNG KỊCH TÍNH KHI GẶP QUÁI THÚ / CHƯỚNG NGẠI / RƯƠNG TRANG BỊ
SITUATIONS = {
    "sit_monster_0": "Nguy rồi Dũng ơi! Quái vật Zombie Thây Ma Độc đang nhe nanh chặn ngay trước mặt!",
    "sit_monster_1": "Cẩn thận kìa! Rô-bốt Hủy Diệt Mắt Đỏ đang chĩa lưỡi cưa cản đường chúng ta!",
    "sit_monster_2": "Mặt đất rung chuyển! Quái thú Người Đá Dung Nham khổng lồ vừa trồi lên chặn lối!",
    "sit_monster_3": "Ái chà! Quái vật Xúc Tu Vũ Trụ đang phóng luồng điện tím cản bước anh hùng!",
    "sit_monster_4": "Nhìn lên trời kìa Dũng ơi! Ác quỷ Dơi Bóng Đêm đang sà xuống tấn công!",
    "sit_monster_5": "Trùm Rồng Xương Hắc Ám xuất hiện rồi! Dũng mau nạp chữ cái để tung đòn quyết định nhé!",
    "sit_obs_0": "Dừng lại! Phía trước là Cột Lưới Điện La-de Cao Thế cực kỳ nguy hiểm!",
    "sit_obs_1": "Nguy hiểm quá! Một bãi Tinh Thể Gai Thép nhọn hoắt đang chắn ngang đường chạy!",
    "sit_obs_2": "Nóng quá Dũng ơi! Trước mặt là Hố Dung Nham Lửa Đỏ đang sôi sùng sục!",
    "sit_equip_0": "Oa tuyệt quá! Một Khoang Chiến Giáp Thần Kỳ vừa từ bầu trời rơi xuống!",
    "sit_equip_1": "Nhìn kìa Dũng ơi! Rương Siêu Vũ Khí Bí Mật đang phát sáng rực rỡ phía trước!",
    "sit_equip_2": "May quá! Tinh Thể Nâng Cấp Sức Mạnh Mới đã xuất hiện rồi!",
}

LETTERS_PHONETIC = [
    ("o",  "o"),
    ("oo", "ô"),
    ("ow", "ơ"),
    ("a",  "a"),
    ("aw", "á"),
    ("aa", "ớ"),
    ("e",  "e"),
    ("ee", "ê"),
    ("u",  "u"),
    ("uw", "ư"),
    ("i",  "i"),
    ("t",  "tờ"),
    ("c",  "cờ"),
    ("b",  "bờ"),
    ("d",  "dờ"),
    ("dd", "đờ"),
    ("l",  "lờ"),
    ("n",  "nờ"),
    ("m",  "mờ"),
    ("h",  "hờ"),
    ("k",  "ca"),
    ("p",  "pờ"),
    ("q",  "quờ"),
    ("g",  "gờ"),
    ("y",  "i dài"),
    ("s",  "sờ"),
    ("x",  "xờ"),
    ("v",  "vờ"),
    ("r",  "rờ"),
]

VILLAIN_NAMES = [
    "Quái vật Zombie kia",
    "Rô-bốt Hủy Diệt kia",
    "Quái thú Dung Nham kia",
    "Quái vật Xúc Tu kia",
    "Ác quỷ Bóng Đêm kia",
    "Rồng Xương Hắc Ám kia",
]

# Câu thoại tung tuyệt chiêu ĐẶC TRƯNG TỪNG ANH HÙNG + LỒNG GHÉP TÊN CHỮ CÁI ĐA DẠNG!
HERO_ATTACK_TEMPLATES = {
    "spider": [
        "{villain}! Hãy nhận lấy tuyệt chiêu lưới tơ chữ {snd} của Siêu Nhân Nhện đây!",
        "{villain}! Xem cú phóng đạn tơ sấm sét chữ {snd} nổ tung của ta đây!",
        "{villain}! Bị trói chặt trong cơn lốc tơ nhện chữ {snd} này nhé!",
    ],
    "hulk": [
        "{villain}! Hãy đỡ cú đấm trời giáng chữ {snd} của Khổng Lồ Xanh đây!",
        "{villain}! Xem sóng chấn động Gamma chữ {snd} nghiền nát tất cả đây!",
        "{villain}! Nhận lấy siêu búa sấm sét chữ {snd} bùng nổ của ta đây!",
    ],
    "transformer": [
        "{villain}! Hãy nhận lấy đại pháo năng lượng chữ {snd} của Rô-bốt Biến Hình đây!",
        "{villain}! Xem đường kiếm lửa chữ {snd} chém tan bóng tối của ta đây!",
        "{villain}! Khai hỏa chùm tia la-de chữ {snd} siêu cấp tiêu diệt mục tiêu!",
    ],
    "irontech": [
        "{villain}! Nhận lấy chùm tia lò phản ứng chữ {snd} của Chiến Binh Giáp Sắt đây!",
        "{villain}! Phóng dàn tên lửa chữ {snd} đốt cháy quái vật ngay bây giờ!",
        "{villain}! Xem pháo năng lượng bàn tay chữ {snd} bùng nổ của ta đây!",
    ],
    "ranger": [
        "{villain}! Hãy nhận lấy mũi thương sấm sét chữ {snd} của Siêu Nhân Ánh Sáng đây!",
        "{villain}! Triệu hồi tia chớp ngân hà chữ {snd} quét sạch quái thú!",
        "{villain}! Xem tuyệt chiêu kiếm ánh sáng chữ {snd} vạn năng của ta đây!",
    ],
    "mecharex": [
        "{villain}! Hãy nhận lấy luồng bão lửa chữ {snd} của Khủng Long Chiến Giáp đây!",
        "{villain}! Khai hỏa đại bác la-de chữ {snd} thiêu rụi quái vật ngay!",
        "{villain}! Xem cú quất đuôi sấm sét chữ {snd} của Vua Khủng Long đây!",
    ],
}

tasks = []

for k, txt in HERO_STORIES.items():
    tasks.append((f"{k}.mp3", txt))

for k, txt in SITUATIONS.items():
    tasks.append((f"{k}.mp3", txt))

for idx, (lid, snd) in enumerate(LETTERS_PHONETIC):
    # Câu kêu gọi học chữ sau khi mô tả tình huống
    tasks.append((f"{lid}_mission.mp3", f"Dũng hãy hoàn thành bài học chữ {snd} để nạp siêu sức mạnh nhé!"))

    # Câu thoại vượt chướng ngại vật gắn liền chữ cái
    vault_templates = [
        f"Kích hoạt siêu năng lượng chữ {snd}! Nhảy vọt bay qua chướng ngại vật thôi!",
        f"Triệu hồi cầu ánh sáng chữ {snd}! Vút bay qua bẫy nguy hiểm siêu ngầu!",
        f"Bật động cơ phản lực chữ {snd}! Lướt qua chướng ngại vật an toàn tuyệt đối!",
    ]
    tasks.append((f"vault_{lid}.mp3", vault_templates[idx % len(vault_templates)]))

    # Câu thoại mở rương trang bị gắn liền chữ cái
    equip_templates = [
        f"Tuyệt vời! Hấp thụ tinh thể chữ {snd}, biến hình khoác siêu trang bị mới cực ngầu!",
        f"Chìa khóa chữ {snd} đã mở tung rương báu! Nâng cấp vũ khí siêu anh hùng thành công!",
    ]
    tasks.append((f"equip_{lid}.mp3", equip_templates[idx % len(equip_templates)]))

    # Câu thoại tung tuyệt chiêu riêng của cả 6 Siêu Anh Hùng × 29 Chữ Cái!
    villain = VILLAIN_NAMES[idx % len(VILLAIN_NAMES)]
    for hid, tmpl_list in HERO_ATTACK_TEMPLATES.items():
        tmpl = tmpl_list[idx % len(tmpl_list)]
        line = tmpl.format(villain=villain, snd=snd)
        tasks.append((f"cry_{hid}_{lid}.mp3", line))

def download_one(item):
    filename, text = item
    out_path = os.path.join(AUDIO_DIR, filename)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
        return filename, True, "cached"
    q = urllib.parse.quote(text)
    url = f"https://translate.googleapis.com/translate_tts?ie=UTF-8&q={q}&tl=vi&client=tw-ob"
    last_err = ""
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = resp.read()
                if len(data) > 500:
                    with open(out_path, "wb") as f:
                        f.write(data)
                    return filename, True, len(data)
        except Exception as e:
            last_err = str(e)
            time.sleep(0.35 * (attempt + 1))
    return filename, False, last_err

if __name__ == "__main__":
    print(f"Generating {len(tasks)} story & battle-cry clips...")
    ok = 0
    fails = []
    with ThreadPoolExecutor(max_workers=10) as pool:
        futs = [pool.submit(download_one, t) for t in tasks]
        for f in as_completed(futs):
            fn, success, info = f.result()
            if success:
                ok += 1
            else:
                fails.append((fn, info))
    print(f"Done: {ok}/{len(tasks)} succeeded.")
    if fails:
        print("Failures:", fails[:5])
        raise SystemExit(1)
