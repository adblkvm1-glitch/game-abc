import os
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
os.makedirs(AUDIO_DIR, exist_ok=True)

# Dọn các file test tạm
for fname in os.listdir(ROOT_DIR):
    if fname.startswith("test_") and fname.endswith(".mp3"):
        try:
            os.remove(os.path.join(ROOT_DIR, fname))
        except OSError:
            pass

SYSTEM_CLIPS = {
    "sys_welcome": "Chào Dũng! Hôm nay con chọn một phiên bản tuần để học hai mươi chín chữ cái nhé!",
    "sys_review_intro": "Phần ôn bài! Dũng lắng nghe kỹ chữ cái được nhắc đến rồi thực hiện nhé!",
    "sys_praise_1": "Đúng rồi! Dũng giỏi lắm!",
    "sys_praise_2": "Tuyệt vời! Chính xác luôn!",
    "sys_praise_3": "Hoan hô Dũng! Con nhớ chữ rất tốt!",
    "sys_praise_4": "Xuất sắc! Tiếp tục phát huy nhé!",
    "sys_praise_voice": "Giọng Dũng đọc to và rõ quá! Nghe lại giọng của con nhé!",
    "sys_stage_win": "Chúc mừng Dũng đã hoàn thành xuất sắc bài học!",
    "sys_rest_time": "Dũng ơi, hôm nay con học giỏi lắm rồi! Mình cho mắt nghỉ ngơi, ngày mai học tiếp nhé!",
    "sys_grad_win": "Chúc mừng Dũng đã hoàn thành trọn vẹn hai mươi chín chữ cái tiếng Việt!",
}

# (id, âm_chuẩn, từ_khóa, câu_mô_tả_ngắn, câu_nhắc_khi_bấm_nhầm)
LETTERS_SPEC = [
    ("o",  "o",      "con ong",       "Chữ o: o! Trong từ con ong. Chữ o tròn xoe!", "Đây là chữ o tròn xoe không đội mũ nhé!"),
    ("oo", "ô",      "ô tô",          "Chữ ô: ô! Trong từ ô tô. Chữ ô đội mũ nhọn trên đầu!", "Đây là chữ ô đội chiếc mũ nhọn nhé!"),
    ("ow", "ơ",      "lá cờ",         "Chữ ơ: ơ! Trong từ lá cờ. Chữ ơ có dấu móc bên phải!", "Đây là chữ ơ có dấu móc nhỏ bên phải nhé!"),
    ("a",  "a",      "ca nô",         "Chữ a: a! Trong từ ca nô. Bụng tròn bên trái và nét thẳng bên phải!", "Đây là chữ a không có dấu trên đầu nhé!"),
    ("aw", "á",      "mặt trăng",     "Chữ á: á! Trong từ mặt trăng. Có dấu á cong ngửa trên đầu!", "Đây là chữ á có dấu trăng khuyết trên đầu nhé!"),
    ("aa", "ớ",      "cần cẩu",       "Chữ ớ: ớ! Trong từ cần cẩu. Đội chiếc mũ nhọn trên đầu!", "Đây là chữ ớ đội mũ nhọn trên đầu nhé!"),
    ("e",  "e",      "xe lu",         "Chữ e: e! Trong từ xe lu. Nét ngang ở giữa uốn cong tròn!", "Đây là chữ e không đội mũ nhé!"),
    ("ee", "ê",      "con ếch",       "Chữ ê: ê! Trong từ con ếch. Giống chữ e và đội thêm mũ nhọn!", "Đây là chữ ê có đội mũ nhọn trên đầu nhé!"),
    ("u",  "u",      "mũ cứu hỏa",    "Chữ u: u! Trong từ mũ cứu hỏa, và có trong tên Dũng!", "Đây là chữ u không có dấu móc nhé!"),
    ("uw", "ư",      "sư tử",         "Chữ ư: ư! Trong từ sư tử. Giống chữ u và có thêm dấu móc bên phải!", "Đây là chữ ư có dấu móc nhỏ bên phải nhé!"),
    ("i",  "i",      "viên bi",       "Chữ i: i! Trong từ viên bi. Nét thẳng ngắn có dấu chấm trên đầu!", "Đây là chữ i ngắn có dấu chấm tròn trên đầu nhé!"),
    ("t",  "tờ",     "tên lửa",       "Chữ tờ: tờ! Trong từ tên lửa. Nét thẳng cao có gạch ngang!", "Đây là chữ tờ có nét gạch ngang ở trên nhé!"),
    ("c",  "cờ",     "con cua",       "Chữ cờ: cờ! Trong từ con cua. Nét cong tròn hở bên phải!", "Đây là chữ cờ nét cong hở bên phải nhé!"),
    ("b",  "bờ",     "quả bóng",      "Chữ bờ: bờ! Trong từ quả bóng. Cột cao bên trái, bụng tròn bên phải!", "Đây là chữ bờ có bụng tròn ở bên phải nhé!"),
    ("d",  "dờ",     "dưa hấu",       "Chữ dờ: dờ! Trong từ dưa hấu. Bụng tròn bên trái, chữ đầu tên Dũng!", "Đây là chữ dờ bụng bên trái, không có gạch ngang nhé!"),
    ("dd", "đờ",     "xe đầu kéo",    "Chữ đờ: đờ! Trong từ xe đầu kéo. Bụng bên trái và có nét gạch ngang!", "Đây là chữ đờ có thanh gạch ngang ở trên nhé!"),
    ("l",  "lờ",     "lính cứu hỏa",  "Chữ lờ: lờ! Trong từ lính cứu hỏa. Nét thẳng cao như cái thang!", "Đây là chữ lờ một nét thẳng cao nhé!"),
    ("n",  "nờ",     "con nai",       "Chữ nờ: nờ! Trong từ con nai. Có một nhịp cầu vòm!", "Đây là chữ nờ chỉ có một nhịp cầu vòm nhé!"),
    ("m",  "mờ",     "máy xúc",       "Chữ mờ: mờ! Trong từ máy xúc. Có hai nhịp cầu vòm liền nhau!", "Đây là chữ mờ có hai nhịp cầu vòm nhé!"),
    ("h",  "hờ",     "hà mã",         "Chữ hờ: hờ! Trong từ hà mã. Cột cao bên trái và một vòm tròn!", "Đây là chữ hờ có lưng cao như cái ghế nhé!"),
    ("k",  "ca",     "cái kéo",       "Chữ ca: ca! Trong từ cái kéo. Cột cao và hai nét xiên bên phải!", "Đây là chữ ca có hai nét xiên như cái kéo nhé!"),
    ("p",  "pờ",     "đèn pin",       "Chữ pờ: pờ! Trong từ đèn pin. Chân thẳng kéo xuống ở bên trái!", "Đây là chữ pờ có chân dài bên trái nhé!"),
    ("q",  "quờ",    "quả cam",       "Chữ quờ: quờ! Trong từ quả cam. Bụng bên trái, chân dài bên phải!", "Đây là chữ quờ có chân dài bên phải nhé!"),
    ("g",  "gờ",     "con gấu",       "Chữ gờ: gờ! Trong từ con gấu. Đầu tròn và đuôi cong móc xuống dưới!", "Đây là chữ gờ có đuôi móc cong xuống dưới nhé!"),
    ("y",  "i",      "chim yến",      "Chữ i dài, phát âm là: i! Trong từ chim yến. Có cái đuôi dài kéo xuống!", "Đây là chữ i dài có đuôi kéo xuống dưới nhé!"),
    ("s",  "sờ",     "ngôi sao",      "Chữ sờ: sờ! Trong từ ngôi sao. Một nét cong uốn lượn!", "Đây là chữ sờ một nét cong uốn lượn nhé!"),
    ("x",  "xờ",     "xe cứu hỏa",    "Chữ xờ: xờ! Trong từ xe cứu hỏa. Hai nét thẳng bắt chéo nhau!", "Đây là chữ xờ hai nét thẳng bắt chéo nhau nhé!"),
    ("v",  "vờ",     "con voi",       "Chữ vờ: vờ! Trong từ con voi. Hai nét xiên chụm nhọn ở dưới!", "Đây là chữ vờ hai nét xiên chụm nhọn nhé!"),
    ("r",  "rờ",     "rô bốt",        "Chữ rờ: rờ! Trong từ rô bốt. Cột thẳng ngắn có móc nhỏ ở đỉnh!", "Đây là chữ rờ có móc nhỏ ở trên đỉnh nhé!"),
]

# Danh sách (filename, text, force_overwrite)
tasks = []
for k, txt in SYSTEM_CLIPS.items():
    tasks.append((f"{k}.mp3", txt, True))

for lid, snd, word, intro_txt, wrong_txt in LETTERS_SPEC:
    label_name = "i dài, phát âm là i" if lid == "y" else snd
    short_txt = f"Chữ {label_name}!"
    find_txt = f"Dũng hãy chọn chữ: {snd}! Chữ {label_name}, trong từ {word}!"
    speak_txt = f"Dũng đọc to theo cô nhé: {snd}! Chữ {label_name}, trong từ {word}. Con đọc to: {snd}!"
    trace_txt = f"Dũng di chuột theo nét để viết chữ: {snd}! Chữ {label_name}!"

    tasks.append((f"{lid}_short.mp3", short_txt, True))
    tasks.append((f"{lid}_intro.mp3", intro_txt, True))
    tasks.append((f"{lid}_find.mp3",  find_txt,  True))
    tasks.append((f"{lid}_speak.mp3", speak_txt, True))
    tasks.append((f"{lid}_trace.mp3", trace_txt, True))
    tasks.append((f"{lid}_wrong.mp3", wrong_txt, True))

def download_one(item):
    filename, text, overwrite = item
    out_path = os.path.join(AUDIO_DIR, filename)
    if not overwrite and os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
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
            time.sleep(0.4 * (attempt + 1))
    return filename, False, last_err

if __name__ == "__main__":
    print(f"Generating {len(tasks)} ultra-clear Northern Vietnamese clips...")
    ok = 0
    fails = []
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(download_one, t) for t in tasks]
        for f in as_completed(futs):
            fn, success, info = f.result()
            if success:
                ok += 1
            else:
                fails.append((fn, info))
    print(f"Done: {ok}/{len(tasks)} succeeded.")
    if fails:
        print("Failures:", fails)
        raise SystemExit(1)
