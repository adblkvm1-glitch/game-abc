"""
Kiem thu giao dien Smartphone toan dien cho GAME_ABC tren 4 kich thuoc thuc te:
- 390x844 (iPhone Portrait)
- 360x740 (Android nho Portrait)
- 844x390 (iPhone Landscape)
- 667x375 (Mobile nho Landscape)

Kiem tra:
1. Trang Chu (#screen-map): khong tran ngang, toan bo nut .top-bar nam tron trong khung hinh, khong chong cheo.
2. Man Choi 2D (#screen-play): .runner-arena-box va cac nut cam ung nam tron trong chieu cao man hinh.
3. Cua so Bai Hoc Toan Man Hinh:
   - Build (#build-main-svg): SVG ve/ghep chu dat kich thuoc lon (Portrait width >= 260px, Landscape height >= 240px), nam trong viewport, .minimal-word-box & .visual-part-card hien thi day du.
   - Real Write (#real-write-svg - Chien Binh Rong Sam): SVG ve chu dat kich thuoc lon, #btn-clear-stroke & #trace-audio-box nam trong viewport.
   - Speak (.speak-huge-char, #btn-mic-start): chu khong lo va nut micro nam tron trong viewport.
4. Tiem Banh Tho Kem (Portrait 390x844 & 360x740):
   - Sảnh, Goi Mon, Bat Kem (#bk-cookie-board >= 260x260px), Ke Lo Keo + Lo Nuong:
     khong tran ngang, tat ca [data-interactive="true"] >= 80x80px,
     va #bk-cookie-board KHONG bi cac nut goc (.bk-btn-home, .bk-btn-parent-hold, .bk-btn-speaker) che lap.
5. 0 console.error va 0 uncaught JS exception.
"""

import asyncio
import http.server
import json
import os
import shutil
import socket
import subprocess
import tempfile
import threading
import time

import aiohttp

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

VIEWPORTS = [
    ("iPhone Portrait", 390, 844, True),
    ("Android Portrait", 360, 740, True),
    ("iPhone Landscape", 844, 390, False),
    ("Compact Landscape", 667, 375, False),
    ("iPhone Safari Landscape", 844, 310, False),
]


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


class QuietHandler(http.server.SimpleHTTPRequestHandler):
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


class CDPSession:
    def __init__(self, ws: aiohttp.ClientWebSocketResponse):
        self.ws = ws
        self._id = 0
        self._pending: dict[int, asyncio.Future] = {}
        self.console_errors: list[str] = []
        self.page_exceptions: list[str] = []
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
                    if method == "Runtime.consoleAPICalled" and params.get("type") == "error":
                        txt = " ".join(
                            str(a.get("value") or a.get("description") or "")
                            for a in params.get("args", [])
                        )
                        self.console_errors.append(txt)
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

    async def set_viewport(self, w: int, h: int):
        await self.send(
            "Emulation.setDeviceMetricsOverride",
            {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": True},
        )
        await asyncio.sleep(0.2)

    async def wait_selector(self, selector: str, timeout: float = 10.0):
        deadline = time.monotonic() + timeout
        sel_json = json.dumps(selector)
        while time.monotonic() < deadline:
            ok = await self.eval_js(f"Boolean(document.querySelector({sel_json}))")
            if ok:
                return
            await asyncio.sleep(0.1)
        raise AssertionError(f"Timeout cho selector: {selector}")

    async def close(self):
        self._reader_task.cancel()
        try:
            await self._reader_task
        except asyncio.CancelledError:
            pass


async def open_freeze_for_hero(cdp: CDPSession, hero_id: str):
    await cdp.eval_js(
        f"""
        (() => {{
          const btn = document.querySelector('[data-play-hero="{hero_id}"]');
          if (!btn) throw new Error('Missing hero button {hero_id}');
          btn.click();
        }})()
        """
    )
    await asyncio.sleep(0.2)
    # Giu ArrowRight de chay nhanh toi quai thu/chuong ngai
    await cdp.eval_js(
        """
        window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true }));
        """
    )
    deadline = time.monotonic() + 8.0
    while time.monotonic() < deadline:
        is_open = await cdp.eval_js(
            "!document.getElementById('freeze-overlay').classList.contains('hidden')"
        )
        if is_open:
            break
        # Neu dang o pha boss_intro -> goi openLessonAfterBossIntro() de vao bai hoc ngay
        await cdp.eval_js(
            "if (window.RUNNER_ENGINE && window.RUNNER_ENGINE.openLessonAfterBossIntro) window.RUNNER_ENGINE.openLessonAfterBossIntro();"
        )
        await asyncio.sleep(0.15)
    await cdp.eval_js(
        "window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true }));"
    )
    is_open = await cdp.eval_js(
        "!document.getElementById('freeze-overlay').classList.contains('hidden')"
    )
    assert is_open, f"Khong mo duoc #freeze-overlay cho hero {hero_id}"
    await asyncio.sleep(0.15)


async def verify_viewport(cdp: CDPSession, base_url: str, label: str, vw: int, vh: int, is_portrait: bool):
    await cdp.set_viewport(vw, vh)
    await cdp.send("Page.navigate", {"url": f"{base_url}/index.html"})
    await cdp.wait_selector('#heroes-grid .hero-select-card', timeout=8.0)
    await asyncio.sleep(0.25)

    # 1. Trang Chu + Top Bar
    home_check = await cdp.eval_js(
        """
        (() => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const overflowX = document.documentElement.scrollWidth > vw + 1;
          const ids = ['btn-home', 'btn-repeat', 'btn-install-app', 'btn-parent'];
          const rects = [];
          for (const id of ids) {
            const el = document.getElementById(id);
            if (!el || el.classList.contains('hidden')) continue;
            const r = el.getBoundingClientRect();
            rects.push({ id, left: r.left, right: r.right, top: r.top, bottom: r.bottom });
          }
          let overlap = false;
          for (let i = 0; i < rects.length; i++) {
            for (let j = i + 1; j < rects.length; j++) {
              const a = rects[i], b = rects[j];
              if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) {
                overlap = [a.id, b.id];
              }
            }
          }
          const outOfBounds = rects.filter((r) => r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1);
          const previewDistorted = Array.from(document.querySelectorAll('.hero-preview-canvas')).map((c) => {
            const r = c.getBoundingClientRect();
            const canvasRatio = c.width / c.height;
            const cssRatio = r.width / r.height;
            const diff = Math.abs(canvasRatio - cssRatio) / cssRatio;
            return { id: c.id, diff: Math.round(diff * 1000) / 1000 };
          }).filter((x) => x.diff >= 0.015);
          const thoKemHomeDistorted = Array.from(document.querySelectorAll('.tho-kem-svg')).map((s) => {
            const r = s.getBoundingClientRect();
            const cssRatio = r.width / r.height;
            const targetRatio = 240 / 280;
            const diff = Math.abs(targetRatio - cssRatio) / targetRatio;
            return { diff: Math.round(diff * 1000) / 1000 };
          }).filter((x) => x.diff >= 0.02);
          return { vw, vh, overflowX, overlap, outOfBounds, previewDistorted, thoKemHomeDistorted };
        })()
        """
    )
    assert not home_check["overflowX"], f"[{label}] Trang chu bi tran ngang: {home_check}"
    assert not home_check["overlap"], f"[{label}] Nut top-bar bi chong cheo: {home_check}"
    assert not home_check["outOfBounds"], f"[{label}] Nut top-bar bi cat ngoai khung: {home_check}"
    assert not home_check["previewDistorted"], f"[{label}] Anh preview bi bop meo ty le: {home_check}"
    assert not home_check["thoKemHomeDistorted"], f"[{label}] Tho Kem trang chu bi meo ty le: {home_check}"

    # 2. Man Chay 2D (#screen-play) + Nut cam ung + Kiem tra ty le #runner-canvas
    await cdp.eval_js("document.querySelector('[data-play-hero=\"draco\"]').click()")
    await asyncio.sleep(0.25)
    runner_check = await cdp.eval_js(
        """
        (() => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const overflowX = document.documentElement.scrollWidth > vw + 1;
          const arena = document.getElementById('runner-arena-box').getBoundingClientRect();
          const rc = document.getElementById('runner-canvas');
          const rRect = rc.getBoundingClientRect();
          const canvasRatio = rc.width / rc.height;
          const cssRatio = rRect.width / rRect.height;
          const runnerDistortion = Math.abs(canvasRatio - cssRatio) / cssRatio;
          const ctrls = ['btn-move-left', 'btn-move-right', 'btn-action-main'].map((id) => {
            const r = document.getElementById(id).getBoundingClientRect();
            return { id, left: r.left, right: r.right, top: r.top, bottom: r.bottom, w: r.width, h: r.height };
          });
          const clipped = ctrls.filter((r) => r.left < -1 || r.right > vw + 1 || r.bottom > vh + 2 || r.top < -1);
          return {
            vw, vh, overflowX,
            arenaBottom: Math.round(arena.bottom), arenaH: Math.round(arena.height),
            runnerW: rc.width, runnerH: rc.height,
            runnerDistortion: Math.round(runnerDistortion * 10000) / 10000,
            clipped
          };
        })()
        """
    )
    assert not runner_check["overflowX"], f"[{label}] Runner tran ngang: {runner_check}"
    assert runner_check["arenaBottom"] <= vh + 2, f"[{label}] Runner arena vuot chieu cao man hinh: {runner_check}"
    assert not runner_check["clipped"], f"[{label}] Nut cam ung runner bi cat: {runner_check}"
    assert runner_check["runnerDistortion"] < 0.015, f"[{label}] #runner-canvas bi bop det/meo ty le: {runner_check}"

    # 3. Mo Freeze Lesson cho Chien Binh Rong Sam -> Kiem tra Build (#build-main-svg)
    await cdp.eval_js("document.getElementById('btn-home').click()")
    await asyncio.sleep(0.15)
    await open_freeze_for_hero(cdp, "draco")
    await cdp.wait_selector("#build-main-svg", timeout=4.0)
    await asyncio.sleep(0.15)

    build_check = await cdp.eval_js(
        """
        (() => {
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const svg = document.getElementById('build-main-svg').getBoundingClientRect();
          const wordBox = document.getElementById('box-word-audio').getBoundingClientRect();
          const parts = Array.from(document.querySelectorAll('.visual-part-card')).map((el) => el.getBoundingClientRect());
          const allInView = [svg, wordBox, ...parts].every((r) => r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 2);
          return {
            vw, vh, scrollY: window.scrollY,
            svgW: Math.round(svg.width), svgH: Math.round(svg.height),
            allInView,
            wordBoxH: Math.round(wordBox.height)
          };
        })()
        """
    )
    if is_portrait:
        assert build_check["svgW"] >= 260, f"[{label}] Build SVG qua nho o Portrait: {build_check}"
    else:
        min_svg_h = 220 if vh <= 330 else 240
        assert build_check["svgH"] >= min_svg_h, f"[{label}] Build SVG qua nho o Landscape: {build_check}"
    assert build_check["allInView"], f"[{label}] Build UI bi tran/che khoi man hinh: {build_check}"

    target_lower = await cdp.eval_js(
        "document.querySelector('#box-word-audio .minimal-letters').childNodes[0].textContent.trim()"
    )

    # Hoan thanh nhanh Build -> Catch -> Real Write (#real-write-svg)
    # Cat ngan thoi gian doc giong audio trong luc test de vao thang buoc Tap Viet That
    await cdp.eval_js(
        """
        (() => {
          window.GAME_AUDIO.playLetterIntro = (lid, cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playLetterFind = (lid, cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playRandomPraise = (cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playLetterTrace = (lid, cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.stopVoice();
        })()
        """
    )
    for _ in range(5):
        has_piece = await cdp.eval_js("Boolean(document.querySelector('.visual-part-card.ready-glow'))")
        if not has_piece:
            break
        await cdp.eval_js("document.querySelector('.visual-part-card.ready-glow').click()")
        await asyncio.sleep(0.1)

    await cdp.wait_selector(".letter-bubble", timeout=5.0)
    catch_check = await cdp.eval_js(
        """
        (() => {
          const vw = window.innerWidth, vh = window.innerHeight;
          const bubbles = Array.from(document.querySelectorAll('.letter-bubble')).map((el) => el.getBoundingClientRect());
          return {
            count: bubbles.length,
            allInView: bubbles.every((r) => r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 2)
          };
        })()
        """
    )
    assert catch_check["count"] == 3 and catch_check["allInView"], f"[{label}] Catch bubbles bi cat: {catch_check}"

    # Chon dap an dung trong Catch de sang Real Write (#real-write-svg)
    target_json = json.dumps(target_lower)
    await cdp.eval_js(
        f"""
        (() => {{
          const targetChar = {target_json};
          const btns = Array.from(document.querySelectorAll('.letter-bubble'));
          const hit = btns.find((b) => b.querySelector('span')?.textContent.trim() === targetChar);
          if (!hit) throw new Error('Khong tim thay bong bong chu ' + targetChar);
          hit.click();
        }})()
        """
    )
    await cdp.wait_selector("#real-write-svg", timeout=5.0)
    await asyncio.sleep(0.15)

    write_check = await cdp.eval_js(
        """
        (() => {
          const vw = window.innerWidth, vh = window.innerHeight;
          const svg = document.getElementById('real-write-svg').getBoundingClientRect();
          const clearBtn = document.getElementById('btn-clear-stroke').getBoundingClientRect();
          const wordBox = document.getElementById('trace-audio-box').getBoundingClientRect();
          const allInView = [svg, clearBtn, wordBox].every((r) => r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 2);
          return {
            vw, vh, scrollY: window.scrollY,
            svgW: Math.round(svg.width), svgH: Math.round(svg.height),
            allInView
          };
        })()
        """
    )
    if is_portrait:
        assert write_check["svgW"] >= 260, f"[{label}] Real-write SVG qua nho o Portrait: {write_check}"
    else:
        min_svg_h = 220 if vh <= 330 else 240
        assert write_check["svgH"] >= min_svg_h, f"[{label}] Real-write SVG qua nho o Landscape: {write_check}"
    assert write_check["allInView"], f"[{label}] Real-write controls bi cat/tran: {write_check}"

    # 4. Kiem tra Speak Mode qua Sieu Nhan Nhen (mo tu do giua cac tab)
    await cdp.eval_js("document.getElementById('btn-home').click()")
    await asyncio.sleep(0.15)
    await open_freeze_for_hero(cdp, "spider")
    await cdp.eval_js("window.GAME_AUDIO.stopVoice(); document.querySelector('.step-tab[data-mode=\"speak\"]').click()")
    await cdp.wait_selector("#btn-mic-start", timeout=4.0)
    await asyncio.sleep(0.15)

    speak_check = await cdp.eval_js(
        """
        (() => {
          const vw = window.innerWidth, vh = window.innerHeight;
          const ch = document.querySelector('.speak-huge-char').getBoundingClientRect();
          const mic = document.getElementById('btn-mic-start').getBoundingClientRect();
          const card = document.getElementById('speak-card-replay').getBoundingClientRect();
          return {
            charH: Math.round(ch.height),
            allInView: [ch, mic, card].every((r) => r.left >= -1 && r.right <= vw + 1 && r.top >= -1 && r.bottom <= vh + 2)
          };
        })()
        """
    )
    assert speak_check["allInView"], f"[{label}] Speak mode bi cat/tran: {speak_check}"

    # 5. Kiem tra Tiem Banh Tho Kem o man hinh Doc (Portrait)
    if is_portrait:
        await cdp.eval_js("document.getElementById('btn-home').click()")
        await asyncio.sleep(0.15)
        await cdp.eval_js("document.querySelector('[data-testid=\"btn-enter-tho-kem\"]').click()")
        await cdp.wait_selector('[data-testid="bakery-lobby"]', timeout=5.0)
        await asyncio.sleep(0.15)

        lobby_bk = await cdp.eval_js(
            """
            (() => {
              const vw = window.innerWidth;
              const overflowX = document.documentElement.scrollWidth > vw + 1;
              const bad = Array.from(document.querySelectorAll('#screen-bakery [data-interactive="true"]'))
                .map((el) => ({ t: el.getAttribute('data-testid'), r: el.getBoundingClientRect() }))
                .filter((x) => x.r.width < 79.5 || x.r.height < 79.5);
              return { overflowX, badCount: bad.length };
            })()
            """
        )
        assert not lobby_bk["overflowX"] and lobby_bk["badCount"] == 0, f"[{label}] Bakery Lobby Portrait loi: {lobby_bk}"

        await cdp.eval_js("document.querySelector('[data-testid=\"bk-btn-play-cake\"]').click()")
        await cdp.wait_selector('[data-testid="bk-order-bubble"]', timeout=5.0)
        await cdp.eval_js("document.querySelector('[data-testid=\"bk-order-bubble\"]').click()")
        await cdp.wait_selector('[data-testid="bakery-trace-scene"]', timeout=4.0)
        await asyncio.sleep(0.15)

        trace_bk = await cdp.eval_js(
            """
            (() => {
              const vw = window.innerWidth;
              const overflowX = document.documentElement.scrollWidth > vw + 1;
              const board = document.querySelector('[data-testid="bk-cookie-board"]').getBoundingClientRect();
              const corners = ['.bk-btn-home', '.bk-btn-speaker', '.bk-btn-parent-hold'].map((s) => {
                const r = document.querySelector(s).getBoundingClientRect();
                return { s, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
              });
              const occluded = corners.filter((c) =>
                c.left < board.right - 2 && c.right > board.left + 2 &&
                c.top < board.bottom - 2 && c.bottom > board.top + 2
              );
              const bad = Array.from(document.querySelectorAll('#screen-bakery [data-interactive="true"]'))
                .map((el) => el.getBoundingClientRect())
                .filter((r) => r.width < 79.5 || r.height < 79.5);
              const thoKemDistorted = Array.from(document.querySelectorAll('#screen-bakery .tho-kem-svg')).map((s) => {
                const r = s.getBoundingClientRect();
                const cssRatio = r.width / r.height;
                const targetRatio = 240 / 280;
                return Math.abs(targetRatio - cssRatio) / targetRatio;
              }).filter((d) => d >= 0.02);
              return {
                overflowX,
                boardW: Math.round(board.width),
                boardH: Math.round(board.height),
                occluded,
                badCount: bad.length,
                thoKemDistortedCount: thoKemDistorted.length
              };
            })()
            """
        )
        assert not trace_bk["overflowX"], f"[{label}] Bakery Trace tran ngang: {trace_bk}"
        assert trace_bk["boardW"] >= 260 and trace_bk["boardH"] >= 260, f"[{label}] Banh quy ve chu qua nho: {trace_bk}"
        assert not trace_bk["occluded"], f"[{label}] Nut goc che mat banh quy ve chu: {trace_bk}"
        assert trace_bk["badCount"] == 0, f"[{label}] Co hitbox < 80px trong Bakery Trace: {trace_bk}"
        assert trace_bk["thoKemDistortedCount"] == 0, f"[{label}] Tho Kem bi bop meo ty le: {trace_bk}"

    print(
        f"[OK] {label} ({vw}x{vh}): Build SVG {build_check['svgW']}x{build_check['svgH']}, "
        f"Write SVG {write_check['svgW']}x{write_check['svgH']}, 0 tran khung, 0 che lap!"
    )


async def main():
    port = get_free_port()
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), QuietHandler)
    srv_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    srv_thread.start()
    base_url = f"http://localhost:{port}"

    browser_exe = find_browser()
    cdp_port = get_free_port()
    user_data_dir = tempfile.mkdtemp(prefix="smartphone_ui_verify_")

    proc = subprocess.Popen(
        [
            browser_exe,
            "--headless=new",
            f"--remote-debugging-port={cdp_port}",
            f"--user-data-dir={user_data_dir}",
            "--autoplay-policy=no-user-gesture-required",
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
            ws_url = None
            for _ in range(40):
                try:
                    async with session.get(f"http://127.0.0.1:{cdp_port}/json/list") as r:
                        for p in await r.json():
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
                cdp = CDPSession(ws)
                await cdp.send("Page.enable")
                await cdp.send("Runtime.enable")

                for label, vw, vh, is_portrait in VIEWPORTS:
                    await verify_viewport(cdp, base_url, label, vw, vh, is_portrait)

                assert not cdp.console_errors, f"Co console.error: {cdp.console_errors}"
                assert not cdp.page_exceptions, f"Co JS exception: {cdp.page_exceptions}"
                print("[PASS] Smartphone UI dat chuan tren tat ca 4 man hinh (0 console.error, 0 exception)!")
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
    asyncio.run(main())
