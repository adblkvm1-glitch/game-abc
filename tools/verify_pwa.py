"""
Kiem thu PWA toan dien cho GAME_ABC qua Headless Chrome/Edge + CDP:
1. Kiem tra manifest.json va tat ca 4 icon PNG/SVG tra ve HTTP 200.
2. Kiem tra css/fonts.css & tat ca file .woff2 local tra ve HTTP 200; KHONG gui bat ky request nao toi fonts.googleapis.com / fonts.gstatic.com.
3. Kiem tra Service Worker (sw.js) dang ky & chuyen sang trang thai activated.
4. Kiem tra cache game-abc-core-* chua cac tep cot loi va TUYET DOI KHONG cache version.json.
5. Kiem tra khong tran ngang man hinh o 1024x768 (iPad) va 844x390 (Mobile ngang).
6. Kiem tra mo/dong modal huong dan cai app (#btn-install-app -> #modal-pwa-install -> #btn-close-pwa-install).
7. Bat che do Offline qua CDP (Network.emulateNetworkConditions), reload trang, xac nhan game tai thanh cong tu Service Worker va render cac the #heroes-grid.
"""

import asyncio
import http.server
import json
import os
import re
import shutil
import socket
import subprocess
import tempfile
import threading
import time

import aiohttp
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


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
    raise RuntimeError("Khong tim thay Chrome hoac Edge!")


def get_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class QuietPWAHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".woff2": "font/woff2",
        ".webmanifest": "application/manifest+json",
        ".svg": "image/svg+xml",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, format, *args):
        pass


class PWACDPSession:
    def __init__(self, ws: aiohttp.ClientWebSocketResponse):
        self.ws = ws
        self._id = 0
        self._pending: dict[int, asyncio.Future] = {}
        self.console_errors: list[str] = []
        self.page_exceptions: list[str] = []
        self.requests: list[str] = []
        self._reader_task = asyncio.create_task(self._reader())

    async def _reader(self):
        async for msg in self.ws:
            if msg.type == aiohttp.WSMsgType.TEXT:
                data = json.loads(msg.data)
                if "id" in data and data["id"] in self._pending:
                    fut = self._pending.pop(data["id"])
                    if not fut.done():
                        if "error" in data:
                            fut.set_exception(RuntimeError(str(data["error"])))
                        else:
                            fut.set_result(data.get("result", {}))
                else:
                    method = data.get("method", "")
                    params = data.get("params", {})
                    if method == "Network.requestWillBeSent":
                        url = params.get("request", {}).get("url", "")
                        if url:
                            self.requests.append(url)
                    elif method == "Runtime.consoleAPICalled" and params.get("type") == "error":
                        args_txt = " ".join(
                            str(a.get("value") or a.get("description") or "")
                            for a in params.get("args", [])
                        )
                        self.console_errors.append(args_txt)
                    elif method == "Runtime.exceptionThrown":
                        self.page_exceptions.append(str(params.get("exceptionDetails", {})))

    async def send(self, method: str, params: dict | None = None) -> dict:
        self._id += 1
        cid = self._id
        fut = asyncio.get_running_loop().create_future()
        self._pending[cid] = fut
        await self.ws.send_json({"id": cid, "method": method, "params": params or {}})
        return await fut

    async def eval_js(self, expr: str):
        res = await self.send(
            "Runtime.evaluate",
            {"expression": expr, "returnByValue": True, "awaitPromise": True},
        )
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS eval exception: {res['exceptionDetails']}")
        return res.get("result", {}).get("value")

    async def close(self):
        self._reader_task.cancel()
        try:
            await self._reader_task
        except asyncio.CancelledError:
            pass


def verify_static_assets():
    expected_icons = {
        "icon-192.png": (192, 192, False),
        "icon-512.png": (512, 512, False),
        "apple-touch-icon-180.png": (180, 180, True),
        "icon-maskable-512.png": (512, 512, True),
    }
    for name, (w, h, must_opaque) in expected_icons.items():
        path = os.path.join(ROOT, "assets", "icons", name)
        assert os.path.exists(path), f"Thieu icon {path}"
        img = Image.open(path).convert("RGBA")
        assert img.size == (w, h), f"Icon {name} sai size: {img.size}"
        if must_opaque:
            for cx, cy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
                assert img.getpixel((cx, cy))[3] == 255, f"Icon {name} goc ({cx},{cy}) bi trong suot!"

    fonts_css = os.path.join(ROOT, "css", "fonts.css")
    assert os.path.exists(fonts_css), "Thieu css/fonts.css"
    with open(fonts_css, "r", encoding="utf-8") as f:
        css_txt = f.read()
    woff_refs = re.findall(r"url\(['\"]?\.\./assets/fonts/([^)'\"]+\.woff2)['\"]?\)", css_txt)
    assert len(woff_refs) >= 12, f"So luong font woff2 qua it: {len(woff_refs)}"
    for fname in set(woff_refs):
        fpath = os.path.join(ROOT, "assets", "fonts", fname)
        assert os.path.exists(fpath) and os.path.getsize(fpath) > 500, f"Thieu hoac hong font {fpath}"
    print(f"[OK] Static check: 4 icons PNG + {len(set(woff_refs))} font .woff2 hop le")


async def run_pwa_checks():
    verify_static_assets()

    port = get_free_port()
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), QuietPWAHandler)
    srv_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    srv_thread.start()
    base_url = f"http://localhost:{port}"

    browser_exe = find_browser()
    cdp_port = get_free_port()
    user_data_dir = tempfile.mkdtemp(prefix="pwa_verify_")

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
        async with aiohttp.ClientSession() as session:
            # 1. Kiem tra HTTP manifest, icons, fonts.css, woff2
            async with session.get(f"{base_url}/manifest.json") as r:
                assert r.status == 200, f"manifest.json HTTP {r.status}"
                manifest = await r.json(content_type=None)
            assert manifest.get("display") == "standalone"
            assert len(manifest.get("icons", [])) >= 4
            for icon in manifest["icons"]:
                async with session.get(f"{base_url}/{icon['src']}") as ir:
                    assert ir.status == 200, f"Icon {icon['src']} HTTP {ir.status}"

            async with session.get(f"{base_url}/css/fonts.css") as fr:
                assert fr.status == 200
                fcss = await fr.text()
            for fname in set(re.findall(r"assets/fonts/([^)'\"]+\.woff2)", fcss)):
                async with session.get(f"{base_url}/assets/fonts/{fname}") as wr:
                    assert wr.status == 200, f"Font {fname} HTTP {wr.status}"
            print("[OK] HTTP check: manifest.json, icons, css/fonts.css & .woff2 tra ve 200")

            # 2. Ket noi CDP
            ws_url = None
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
            assert ws_url, "Khong lay duoc ws_url CDP"

            async with session.ws_connect(ws_url, max_msg_size=16 * 1024 * 1024) as ws:
                cdp = PWACDPSession(ws)
                await cdp.send("Page.enable")
                await cdp.send("Runtime.enable")
                await cdp.send("Network.enable")

                await cdp.send("Page.navigate", {"url": f"{base_url}/index.html"})
                await asyncio.sleep(1.5)

                # Kiem tra khong goi ra Google Fonts ben ngoai
                external_font_reqs = [
                    u for u in cdp.requests if "fonts.googleapis.com" in u or "fonts.gstatic.com" in u
                ]
                assert not external_font_reqs, f"Van con request Google Fonts ben ngoai: {external_font_reqs}"
                print("[OK] Khong co bat ky ket noi nao toi fonts.googleapis.com / fonts.gstatic.com")

                # Cho Service Worker active
                sw_state = None
                for _ in range(40):
                    sw_state = await cdp.eval_js(
                        """
                        (async () => {
                          if (!('serviceWorker' in navigator)) return 'unsupported';
                          const reg = await navigator.serviceWorker.getRegistration('./');
                          if (!reg) return 'unregistered';
                          if (reg.active) return reg.active.state;
                          if (reg.installing) return reg.installing.state;
                          if (reg.waiting) return reg.waiting.state;
                          return 'pending';
                        })()
                        """
                    )
                    if sw_state == "activated":
                        break
                    await asyncio.sleep(0.2)
                assert sw_state == "activated", f"Service Worker chua activated: {sw_state}"
                print("[OK] Service Worker sw.js da dang ky & activated")

                # Kiem tra Cache Storage
                cache_info = await cdp.eval_js(
                    """
                    (async () => {
                      const names = await caches.keys();
                      const coreName = names.find((n) => n.startsWith('game-abc-core-'));
                      const allUrls = [];
                      for (const n of names) {
                        const c = await caches.open(n);
                        const reqs = await c.keys();
                        for (const r of reqs) allUrls.push(r.url);
                      }
                      const coreUrls = coreName
                        ? (await (await caches.open(coreName)).keys()).map((r) => r.url)
                        : [];
                      return { names, coreName, coreUrls, allUrls };
                    })()
                    """
                )
                assert cache_info["coreName"], f"Khong tim thay core cache: {cache_info['names']}"
                core_joined = "\n".join(cache_info["coreUrls"])
                for must_have in ("index.html", "manifest.json", "css/fonts.css", "js/pwa.js", "js/app.js"):
                    assert must_have in core_joined, f"Core cache thieu {must_have}"
                assert not any("version.json" in u for u in cache_info["allUrls"]), "version.json bi cache!"
                print(f"[OK] Cache Storage '{cache_info['coreName']}' day du ({len(cache_info['coreUrls'])} muc), khong cache version.json")

                # Kiem tra overflow o 1024x768 va 844x390
                for vw, vh in ((1024, 768), (844, 390)):
                    await cdp.send(
                        "Emulation.setDeviceMetricsOverride",
                        {"width": vw, "height": vh, "deviceScaleFactor": 1, "mobile": False},
                    )
                    await asyncio.sleep(0.2)
                    overflow = await cdp.eval_js(
                        "document.documentElement.scrollWidth > window.innerWidth"
                    )
                    assert not overflow, f"Tran ngang man hinh tai {vw}x{vh}!"
                print("[OK] Khong tran ngang man hinh o ca 1024x768 (iPad) va 844x390 (Mobile ngang)")

                # Kiem tra bam #btn-install-app -> mo modal -> dong modal
                await cdp.eval_js("document.getElementById('btn-install-app').click()")
                await asyncio.sleep(0.15)
                modal_open = await cdp.eval_js(
                    "!document.getElementById('modal-pwa-install').classList.contains('hidden')"
                )
                assert modal_open, "Modal huong dan cai app khong mo khi bam #btn-install-app"
                steps_count = await cdp.eval_js(
                    "document.querySelectorAll('#pwa-install-steps .pwa-step-item').length"
                )
                assert steps_count >= 2, f"Thieu buoc huong dan cai app: {steps_count}"
                await cdp.eval_js("document.getElementById('btn-close-pwa-install').click()")
                await asyncio.sleep(0.1)
                modal_closed = await cdp.eval_js(
                    "document.getElementById('modal-pwa-install').classList.contains('hidden')"
                )
                assert modal_closed, "Modal huong dan cai app khong dong"
                print("[OK] Nut #btn-install-app mo & dong modal huong dan thanh cong")

                # Kiem tra che do Offline hoan toan qua CDP
                cdp.console_errors.clear()
                cdp.page_exceptions.clear()
                await cdp.send(
                    "Network.emulateNetworkConditions",
                    {
                        "offline": True,
                        "latency": 0,
                        "downloadThroughput": -1,
                        "uploadThroughput": -1,
                    },
                )
                await cdp.send("Page.reload", {"ignoreCache": False})
                await asyncio.sleep(1.5)

                offline_cards = await cdp.eval_js(
                    "document.querySelectorAll('#heroes-grid .hero-select-card').length"
                )
                assert offline_cards and offline_cards >= 6, f"Offline reload render thieu the nhan vat: {offline_cards}"
                assert not cdp.page_exceptions, f"Co loi JS khi tai Offline: {cdp.page_exceptions}"
                print(f"[OK] Offline reload thanh cong 100%! Render {offline_cards} the nhan vat voi 0 exception")

                await cdp.close()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        httpd.shutdown()
        httpd.server_close()
        shutil.rmtree(user_data_dir, ignore_errors=True)


if __name__ == "__main__":
    asyncio.run(run_pwa_checks())
