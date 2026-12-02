"""
Tao bo tai nguyen PWA chuan cho GAME_ABC:
1. 4 icon PNG trong assets/icons/:
   - icon-192.png (192x192)
   - icon-512.png (512x512)
   - apple-touch-icon-180.png (180x180, nen vuong dac 100%, khong vien bo trong suot)
   - icon-maskable-512.png (512x512, nen vuong dac 100%, artwork nam trong safe-zone 80%)
2. Tai Google Fonts (Andika 400/700, Baloo 2 600/700/800) ve assets/fonts/*.woff2
   va tao css/fonts.css chay hoan toan local (khong phu thuoc internet khi choi offline).
"""

import asyncio
import base64
import json
import os
import re
import shutil
import socket
import subprocess
import tempfile
import urllib.request

import aiohttp
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS_DIR = os.path.join(ROOT, "assets", "icons")
FONTS_DIR = os.path.join(ROOT, "assets", "fonts")
FONTS_CSS_PATH = os.path.join(ROOT, "css", "fonts.css")

GOOGLE_FONTS_URL = (
    "https://fonts.googleapis.com/css2"
    "?family=Andika:wght@400;700"
    "&family=Baloo+2:wght@600;700;800"
    "&display=swap"
)
CHROME_UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
    "AppleWebKit/537.36 (KHTML, like Gecko) "
    "Chrome/131.0.0.0 Safari/537.36"
)


def find_browser() -> str:
    candidates = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    for name in ("chrome", "msedge", "chromium"):
        found = shutil.which(name)
        if found:
            return found
    raise RuntimeError("Khong tim thay Chrome hoac Edge de render SVG sang PNG!")


def get_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def build_svg_variants() -> dict[str, tuple[str, int, bool]]:
    """Tra ve mapping: ten_file -> (svg_markup, kich_thuoc_px, omit_bg)."""
    with open(os.path.join(ROOT, "assets", "app_icon.svg"), "r", encoding="utf-8") as f:
        base_svg = f.read()

    # Artwork noi tai trong app_icon.svg (nam trong viewBox 0 0 256 256)
    artwork_inner = """
  <polygon points="78,44 42,130 82,130 62,212 126,112 86,112" fill="#FACC15" stroke="#EA580C" stroke-width="6" stroke-linejoin="round"/>
  <ellipse cx="182" cy="196" rx="48" ry="12" fill="#FFE4EC" stroke="#EC4899" stroke-width="4"/>
  <rect x="144" y="142" width="76" height="48" rx="14" fill="#FFF8E7" stroke="#EC4899" stroke-width="5"/>
  <path d="M144 156 Q162 170 182 156 Q202 170 220 156 L220 148 Q182 132 144 148 Z" fill="#FB7185"/>
  <path d="M182 136 C166 130, 162 108, 170 98 C176 90, 188 90, 194 98 C202 108, 198 130, 182 136 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="4"/>
""".strip()

    def make_full_bleed_svg(scale: float) -> str:
        offset = 128.0 * (1.0 - scale)
        return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#DBEAFE"/>
      <stop offset="50%" stop-color="#FFF8E7"/>
      <stop offset="100%" stop-color="#FFD6E0"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="0" fill="url(#bg)"/>
  <g transform="translate({offset:.2f} {offset:.2f}) scale({scale:.4f})">
    {artwork_inner}
  </g>
</svg>"""

    return {
        "icon-192.png": (base_svg, 192, True),
        "icon-512.png": (base_svg, 512, True),
        "apple-touch-icon-180.png": (make_full_bleed_svg(0.86), 180, False),
        "icon-maskable-512.png": (make_full_bleed_svg(0.74), 512, False),
    }


async def render_icons_via_cdp():
    os.makedirs(ICONS_DIR, exist_ok=True)
    variants = build_svg_variants()

    browser_exe = find_browser()
    cdp_port = get_free_port()
    user_data_dir = tempfile.mkdtemp(prefix="pwa_icon_render_")

    proc = subprocess.Popen(
        [
            browser_exe,
            "--headless=new",
            f"--remote-debugging-port={cdp_port}",
            f"--user-data-dir={user_data_dir}",
            "--no-first-run",
            "--no-default-browser-check",
            "--disable-gpu",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        ws_url = None
        async with aiohttp.ClientSession() as session:
            for _ in range(40):
                try:
                    async with session.get(f"http://127.0.0.1:{cdp_port}/json/list") as resp:
                        pages = await resp.json()
                        for p in pages:
                            if p.get("type") == "page" and p.get("webSocketDebuggerUrl"):
                                ws_url = p["webSocketDebuggerUrl"]
                                break
                        if ws_url:
                            break
                except Exception:
                    pass
                await asyncio.sleep(0.2)

            if not ws_url:
                raise RuntimeError("Khong ket noi duoc CDP de render icon!")

            async with session.ws_connect(ws_url, max_msg_size=16 * 1024 * 1024) as ws:
                msg_id = 0

                async def cdp(method: str, params: dict | None = None) -> dict:
                    nonlocal msg_id
                    msg_id += 1
                    cid = msg_id
                    await ws.send_json({"id": cid, "method": method, "params": params or {}})
                    while True:
                        raw = await ws.receive_json()
                        if raw.get("id") == cid:
                            if "error" in raw:
                                raise RuntimeError(str(raw["error"]))
                            return raw.get("result", {})

                await cdp("Page.enable")
                await cdp("Runtime.enable")

                for filename, (svg_markup, size_px, omit_bg) in variants.items():
                    await cdp(
                        "Emulation.setDeviceMetricsOverride",
                        {
                            "width": size_px,
                            "height": size_px,
                            "deviceScaleFactor": 1,
                            "mobile": False,
                        },
                    )
                    if omit_bg:
                        await cdp(
                            "Emulation.setDefaultBackgroundColorOverride",
                            {"color": {"r": 0, "g": 0, "b": 0, "a": 0}},
                        )
                    else:
                        await cdp("Emulation.setDefaultBackgroundColorOverride", {})

                    html_doc = (
                        "<!DOCTYPE html><html><head><meta charset='utf-8'>"
                        "<style>html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden;background:transparent;}"
                        "svg{display:block;width:100vw;height:100vh;}</style>"
                        f"</head><body>{svg_markup}</body></html>"
                    )
                    data_url = "data:text/html;charset=utf-8," + urllib.parse.quote(html_doc)
                    await cdp("Page.navigate", {"url": data_url})
                    await asyncio.sleep(0.25)

                    shot = await cdp(
                        "Page.captureScreenshot",
                        {
                            "format": "png",
                            "fromSurface": True,
                            "omitBackground": omit_bg,
                        },
                    )
                    out_path = os.path.join(ICONS_DIR, filename)
                    with open(out_path, "wb") as f:
                        f.write(base64.b64decode(shot["data"]))

                    img = Image.open(out_path).convert("RGBA")
                    assert img.size == (size_px, size_px), f"{filename}: sai kich thuoc {img.size}"
                    if not omit_bg:
                        for cx, cy in ((0, 0), (size_px - 1, 0), (0, size_px - 1), (size_px - 1, size_px - 1)):
                            alpha = img.getpixel((cx, cy))[3]
                            assert alpha == 255, f"{filename}: goc ({cx},{cy}) co alpha={alpha}, can 255!"
                    print(f"[OK] Icon {filename}: {img.size[0]}x{img.size[1]} RGBA")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        shutil.rmtree(user_data_dir, ignore_errors=True)


def download_self_hosted_fonts() -> list[str]:
    os.makedirs(FONTS_DIR, exist_ok=True)
    req = urllib.request.Request(GOOGLE_FONTS_URL, headers={"User-Agent": CHROME_UA})
    with urllib.request.urlopen(req, timeout=20) as resp:
        raw_css = resp.read().decode("utf-8")

    pattern = re.compile(
        r"/\*\s*([a-z0-9-]+)\s*\*/\s*@font-face\s*\{([^}]+)\}",
        re.IGNORECASE | re.MULTILINE,
    )

    allowed_subsets = {"vietnamese", "latin-ext", "latin"}
    css_blocks: list[str] = [
        "/* Self-hosted Vietnamese fonts (Andika & Baloo 2) for offline PWA */",
        "",
    ]
    downloaded_rel_paths: list[str] = []
    seen_files: set[str] = set()

    for subset, body in pattern.findall(raw_css):
        subset_l = subset.strip().lower()
        if subset_l not in allowed_subsets:
            continue

        family_m = re.search(r"font-family:\s*'([^']+)'", body)
        weight_m = re.search(r"font-weight:\s*(\d+)", body)
        style_m = re.search(r"font-style:\s*([a-z]+)", body)
        url_m = re.search(r"url\((https://[^)]+\.woff2)\)", body)
        unicode_m = re.search(r"unicode-range:\s*([^;]+);", body)

        if not (family_m and weight_m and url_m):
            continue

        family = family_m.group(1)
        weight = weight_m.group(1)
        fstyle = style_m.group(1) if style_m else "normal"
        remote_url = url_m.group(1)
        unicode_range = unicode_m.group(1).strip() if unicode_m else ""

        slug = re.sub(r"[^a-z0-9]+", "", family.lower())
        filename = f"{slug}-{weight}-{subset_l}.woff2"
        local_path = os.path.join(FONTS_DIR, filename)

        if filename not in seen_files:
            font_req = urllib.request.Request(remote_url, headers={"User-Agent": CHROME_UA})
            with urllib.request.urlopen(font_req, timeout=20) as fresp:
                font_bytes = fresp.read()
            if len(font_bytes) < 500:
                raise RuntimeError(f"File font qua nho: {filename}")
            with open(local_path, "wb") as out_f:
                out_f.write(font_bytes)
            seen_files.add(filename)
            downloaded_rel_paths.append(f"./assets/fonts/{filename}")
            print(f"[OK] Font {filename}: {len(font_bytes)} bytes")

        block = [
            f"/* {subset_l} */",
            "@font-face {",
            f"  font-family: '{family}';",
            f"  font-style: {fstyle};",
            f"  font-weight: {weight};",
            "  font-display: swap;",
            f"  src: url('../assets/fonts/{filename}') format('woff2');",
        ]
        if unicode_range:
            block.append(f"  unicode-range: {unicode_range};")
        block.append("}")
        block.append("")
        css_blocks.extend(block)

    if not downloaded_rel_paths:
        raise RuntimeError("Khong tai duoc font nao tu Google Fonts!")

    with open(FONTS_CSS_PATH, "w", encoding="utf-8") as f:
        f.write("\n".join(css_blocks))

    print(f"[OK] Da ghi {FONTS_CSS_PATH} voi {len(downloaded_rel_paths)} file .woff2")
    return downloaded_rel_paths


async def main():
    await render_icons_via_cdp()
    font_paths = download_self_hosted_fonts()
    print("\n=== DANH SACH FONT CHO sw.js ===")
    print(json.dumps(font_paths, indent=2))


if __name__ == "__main__":
    import urllib.parse

    asyncio.run(main())
