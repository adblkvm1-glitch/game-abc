"""
Sinh trọn bộ danh mục lời thoại chuẩn âm vị Tiếng Việt (voice_manifest.json)
và tạo toàn bộ file giọng đọc AI nữ ngọt ngào (.mp3) vào thư mục audio_bakery/
cho game "Tiệm Bánh Ngọt Diệu Kỳ Của Thỏ Kem" (mặc định xưng hô thân thương là "con").
"""

import json
import os
import shutil
import subprocess
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "audio_bakery")
MANIFEST_PATH = os.path.join(OUT_DIR, "voice_manifest.json")


def find_node() -> str:
    n = shutil.which("node")
    if n:
        return n
    for c in (r"C:\Program Files\nodejs\node.exe",):
        if os.path.exists(c):
            return c
    raise RuntimeError("Node.js not found")


def load_alphabet_from_js() -> list[dict]:
    node = find_node()
    code = """
    global.window = {};
    require('./js/bakery_data.js');
    console.log(JSON.stringify(window.BAKERY_DATA.ALPHABET_29));
    """
    proc = subprocess.run([node, "-e", code], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(proc.stdout.strip().splitlines()[-1])


def build_voice_manifest(alphabet: list[dict]) -> dict[str, dict]:
    clips: dict[str, dict] = {
        "bk_card_intro": {
            "text": "Chào con! Mình vào Tiệm Bánh Diệu Kỳ của Thỏ Kem làm bánh hai mươi chín chữ cái nhé!",
            "pitch": "+6Hz",
            "rate": "-4%"
        },
        "bk_welcome": {
            "text": "Chào mừng con đến Tiệm Bánh Diệu Kỳ của Thỏ Kem! Con chạm vào chiếc bánh dâu lớn để đón khách nhé!",
            "pitch": "+6Hz",
            "rate": "-4%"
        },
        "bk_trace_guide": {
            "text": "Con chạm hoặc kéo tay theo ngôi sao sáng để bắt kem thật xinh lên bánh nhé!",
            "pitch": "+6Hz",
            "rate": "-5%"
        },
        "bk_oven_baking": {
            "text": "Woa, bánh vào lò nướng phép thuật rồi!",
            "pitch": "+8Hz",
            "rate": "-2%"
        },
        "bk_gift_ready": {
            "text": "Tuyệt quá! Con làm được ba chiếc bánh thơm lừng rồi! Chạm mở hộp quà nơ hồng xem có gì bên trong nào!",
            "pitch": "+8Hz",
            "rate": "-3%"
        },
        "bk_wardrobe_welcome": {
            "text": "Góc thay đồ của Thỏ Kem đây rồi! Con chạm chọn váy xinh, vương miện và đồ trang trí tiệm bánh nhé!",
            "pitch": "+6Hz",
            "rate": "-4%"
        },
        "bk_wardrobe_equip": {
            "text": "Ôi lung linh quá! Thỏ Kem cảm ơn con nhiều nhé!",
            "pitch": "+8Hz",
            "rate": "-3%"
        },
        "bk_map_welcome": {
            "text": "Bản đồ năm Đảo Bánh Ngọt đây rồi! Con thích làm bánh chữ cái nào thì chạm ngay vào chữ đó nhé!",
            "pitch": "+6Hz",
            "rate": "-4%"
        },
        "bk_sleepy_prompt": {
            "text": "Thỏ Kem no bụng và mỏi mắt rồi, con chạm kéo chăn mây bông đắp cho Thỏ ngủ ngoan nhé!",
            "pitch": "+3Hz",
            "rate": "-10%"
        },
        "bk_sleepy_goodnight": {
            "text": "Cảm ơn con ngoan nhé! Con đứng dậy vươn vai, chớp mắt nghỉ ngơi một lát rồi mình lại làm bánh tiếp nha!",
            "pitch": "+2Hz",
            "rate": "-10%"
        },
        "bk_wake_up": {
            "text": "Thỏ Kem dậy khỏe re rồi! Mình cùng làm bánh thơm ngon tiếp thôi con ơi!",
            "pitch": "+7Hz",
            "rate": "-3%"
        }
    }

    guest_pitches = ["+10Hz", "+4Hz", "+8Hz"]

    for idx, item in enumerate(alphabet):
        lid = item["id"]
        spoken = "i dài, phát âm là i" if lid == "y" else item["spokenName"]
        short_ph = item["phonetic"]
        word = item["word"]
        gp = guest_pitches[idx % len(guest_pitches)]

        # Pha 1: Khách gọi món
        clips[f"order_{lid}"] = {
            "text": f"Con ơi, làm cho tớ bánh {word} nhé! Chữ {short_ph}, {word}!",
            "pitch": gp,
            "rate": "-5%"
        }
        # Pha 2a: Phát âm âm vị ngắn rõ khi bắt kem
        clips[f"phoneme_{lid}"] = {
            "text": f"Chữ {spoken}! {word}!",
            "pitch": "+6Hz",
            "rate": "-6%"
        }
        # Pha 2b: Phép thuật Đội nón - Gắn trăng - Thêm râu cho 7 chữ biến hình
        if item.get("diacritic"):
            d = item["diacritic"]
            base_ph = d["basePhonetic"]
            item_name = d["itemName"]
            clips[f"magic_ask_{lid}"] = {
                "text": f"Bạn chữ {base_ph} muốn có thêm {item_name} để biến hình đấy! Con chạm vào khay phép thuật nhé!",
                "pitch": "+7Hz",
                "rate": "-5%"
            }
            clips[f"magic_done_{lid}"] = {
                "text": f"Úm ba la! Từ chữ {base_ph} thành chữ {short_ph}! {short_ph}, {word}!",
                "pitch": "+8Hz",
                "rate": "-5%"
            }

        # Pha 3: Kệ lọ kẹo mứt & phản hồi Zero-Failure
        clips[f"jar_ask_{lid}"] = {
            "text": f"Con tìm lọ kẹo chữ {short_ph} để rắc lên bánh {word} nhé!",
            "pitch": "+6Hz",
            "rate": "-5%"
        }
        clips[f"jar_oops_{lid}"] = {
            "text": f"Hì hì, tớ là lọ chữ {short_ph}, {word} cơ!",
            "pitch": "+9Hz",
            "rate": "-4%"
        }

        # Pha 4: Đút bánh cho bạn thú
        clips[f"feed_thanks_{lid}"] = {
            "text": f"Nhoàm nhoàm! Bánh chữ {short_ph}, {word} ngon tuyệt, cảm ơn con nhé!",
            "pitch": gp,
            "rate": "-4%"
        }

    return clips


def download_tts_atomic(clip_id: str, spec: dict) -> str:
    out_file = os.path.join(OUT_DIR, f"{clip_id}.mp3")
    if os.path.exists(out_file) and os.path.getsize(out_file) > 900:
        return clip_id
    tmp_file = f"{out_file}.tmp"
    q = urllib.parse.quote(spec["text"])
    url = f"https://translate.googleapis.com/translate_tts?ie=UTF-8&q={q}&tl=vi&client=tw-ob"
    for attempt in range(5):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = resp.read()
                if len(data) > 900:
                    with open(tmp_file, "wb") as f:
                        f.write(data)
                    os.replace(tmp_file, out_file)
                    return clip_id
        except Exception as exc:
            if attempt == 4:
                raise RuntimeError(f"Failed generating {clip_id}: {exc}") from exc
        if os.path.exists(tmp_file):
            try:
                os.remove(tmp_file)
            except OSError:
                pass
        time.sleep(0.4 * (attempt + 1))
    raise RuntimeError(f"Failed generating {clip_id}")


def generate_all(manifest: dict[str, dict]) -> None:
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(download_tts_atomic, cid, spec) for cid, spec in manifest.items()]
        for f in as_completed(futs):
            f.result()


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    alphabet = load_alphabet_from_js()
    manifest = build_voice_manifest(alphabet)

    with open(MANIFEST_PATH, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    # Xuất thêm bản sao tại public/audio/voice_manifest.json đúng chuẩn tài liệu đặc tả
    pub_audio = os.path.join(ROOT, "public", "audio")
    os.makedirs(pub_audio, exist_ok=True)
    with open(os.path.join(pub_audio, "voice_manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"Generating {len(manifest)} Vietnamese voice clips into audio_bakery/ ...")
    generate_all(manifest)

    missing = [cid for cid in manifest if not os.path.exists(os.path.join(OUT_DIR, f"{cid}.mp3")) or os.path.getsize(os.path.join(OUT_DIR, f"{cid}.mp3")) < 900]
    assert not missing, f"Missing or invalid mp3 files: {missing}"
    print(f"[PASS] All {len(manifest)} mp3 clips + voice_manifest.json generated & verified!")


if __name__ == "__main__":
    main()
