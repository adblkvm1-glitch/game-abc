"""
Kiểm thử Tự động E2E Headless (Chrome/Edge CDP + aiohttp) cho toàn bộ hệ thống GAME_ABC:
1. Kiểm tra Thẻ "Tiệm Bánh Thỏ Kem (viền hồng dâu)" nằm ngay cạnh "Chiến Binh Rồng Sấm" ở hàng đầu tiên.
2. Kiểm tra Bé Trai vào "Chiến Binh Rồng Sấm" chạy mượt 0 lỗi -> quay về Trang Chủ.
3. Kiểm tra Bé Gái vào "Tiệm Bánh Thỏ Kem" ở cả độ phân giải iPad (1024x768) và Mobile ngang (844x390):
   - 0 console.error, 0 uncaught exception, không tràn ngang khung hình.
   - Quét mọi phần tử [data-interactive="true"] đảm bảo width >= 80 && height >= 80, khoảng cách lọ kẹo >= 32px.
   - Kiểm tra khóa Phụ huynh: nhấn nhanh không mở, nhấn giữ đủ 3 giây mở thành công.
   - Giả lập chơi trọn vẹn 3 chiếc bánh (gồm chữ 'o', chữ đội nón 'ô', chữ có râu 'ơ') chỉ bằng click đơn:
     Gọi món -> Bắt kem từng ngôi sao -> Đội nón phép thuật -> Thử chạm lọ nhiễu Zero-Failure -> Chạm lọ đúng -> Lò nướng -> Đút bánh.
   - Mở Hộp Quà Nơ Hồng, mặc váy Dâu Tây cho Thỏ Kem, reload trang kiểm tra lưu bền vững localStorage.
   - Chạm đắp chăn mây khi Thỏ Kem buồn ngủ.
"""

import argparse
import asyncio
import base64
import http.server
import json
import os
import shutil
import socket
import subprocess
import tempfile
import threading
import time
import urllib.request
import aiohttp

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
    raise RuntimeError("Không tìm thấy Chrome hoặc Edge để chạy kiểm thử Headless!")


def get_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


class QuietStaticHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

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
                        args_txt = " ".join(str(a.get("value") or a.get("description") or "") for a in params.get("args", []))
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

    async def set_viewport(self, width: int, height: int):
        await self.send(
            "Emulation.setDeviceMetricsOverride",
            {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False},
        )
        await asyncio.sleep(0.15)

    async def wait_selector(self, selector: str, timeout: float = 6.0):
        deadline = time.monotonic() + timeout
        sel_json = json.dumps(selector)
        while time.monotonic() < deadline:
            ok = await self.eval_js(f"Boolean(document.querySelector({sel_json}))")
            if ok:
                return
            await asyncio.sleep(0.08)
        scene = await self.eval_js("document.querySelector('.bk-stage-shell')?.dataset?.scene || 'none'")
        raise AssertionError(f"Timeout waiting for selector {selector} (current scene={scene})")

    async def assert_all_interactive_hitboxes(self, context_label: str):
        report = await self.eval_js(
            """
            (() => {
              const bad = [];
              const els = Array.from(document.querySelectorAll('#screen-bakery [data-interactive="true"]'));
              for (const el of els) {
                const r = el.getBoundingClientRect();
                if (r.width < 79.5 || r.height < 79.5) {
                  bad.push({
                    testid: el.getAttribute('data-testid') || el.className,
                    w: Math.round(r.width * 10) / 10,
                    h: Math.round(r.height * 10) / 10
                  });
                }
              }
              const overflowX = document.documentElement.scrollWidth > window.innerWidth + 2;
              return { count: els.length, bad, overflowX, vw: window.innerWidth, vh: window.innerHeight };
            })()
            """
        )
        assert report["count"] > 0, f"[{context_label}] No [data-interactive='true'] elements found!"
        assert not report["overflowX"], f"[{context_label}] Horizontal overflow detected at {report['vw']}x{report['vh']}!"
        assert not report["bad"], f"[{context_label}] Hitbox < 80x80px found: {report['bad']}"

    async def click_selector(self, selector: str):
        await self.wait_selector(selector)
        sel_json = json.dumps(selector)
        await self.eval_js(
            f"""
            (() => {{
              const el = document.querySelector({sel_json});
              if (!el) throw new Error('Missing ' + {sel_json});
              el.click();
              return true;
            }})()
            """
        )

    async def screenshot(self, out_path: str):
        res = await self.send("Page.captureScreenshot", {"format": "png"})
        os.makedirs(os.path.dirname(out_path), exist_ok=True)
        with open(out_path, "wb") as f:
            f.write(base64.b64decode(res["data"]))

    async def close(self):
        self._reader_task.cancel()
        await self.ws.close()


async def run_e2e(base_url: str, debug_port: int, screenshots_dir: str | None):
    # Chờ CDP endpoint sẵn sàng
    ws_url = None
    for _ in range(50):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{debug_port}/json/list", timeout=1.5) as r:
                pages = json.loads(r.read().decode("utf-8"))
                for p in pages:
                    if p.get("type") == "page" and p.get("webSocketDebuggerUrl"):
                        ws_url = p["webSocketDebuggerUrl"]
                        break
                if ws_url:
                    break
        except Exception:
            await asyncio.sleep(0.15)
    assert ws_url, "Could not attach to Headless Browser CDP WebSocket!"

    async with aiohttp.ClientSession() as http_sess:
        async with http_sess.ws_connect(ws_url, max_msg_size=32 * 1024 * 1024) as ws:
            cdp = CDPSession(ws)
            await cdp.send("Page.enable")
            await cdp.send("Runtime.enable")

            # 1. Đặt độ phân giải iPad (1024x768) & mở Trang Chủ Chung
            await cdp.set_viewport(1024, 768)
            await cdp.send("Page.navigate", {"url": f"{base_url}/index.html"})
            await cdp.wait_selector('[data-testid="tho-kem-featured-card"]', timeout=8.0)
            await asyncio.sleep(0.35)

            if screenshots_dir:
                await cdp.screenshot(os.path.join(screenshots_dir, "01_home_rong_sam_and_tho_kem.png"))

            # Kiểm chứng Thẻ Tiệm Bánh Thỏ Kem nằm ngay cạnh Chiến Binh Rồng Sấm ở hàng đầu tiên!
            row_check = await cdp.eval_js(
                """
                (() => {
                  const cards = Array.from(document.querySelectorAll('#heroes-grid .hero-select-card'));
                  if (cards.length < 2) return { ok: false, reason: 'Less than 2 cards' };
                  const c0 = cards[0];
                  const c1 = cards[1];
                  const r0 = c0.getBoundingClientRect();
                  const r1 = c1.getBoundingClientRect();
                  return {
                    ok: c0.textContent.includes('Chiến Binh Rồng Sấm')
                        && c1.getAttribute('data-testid') === 'tho-kem-featured-card'
                        && Math.abs(r0.top - r1.top) < 6
                        && r1.left > r0.left,
                    c0Title: c0.querySelector('.hsc-name')?.textContent,
                    c1Title: c1.querySelector('.hsc-name')?.textContent,
                    topDiff: Math.abs(r0.top - r1.top)
                  };
                })()
                """
            )
            assert row_check["ok"], f"Row 1 side-by-side layout check failed: {row_check}"
            print("[PASS] E2E 1: Thẻ 'Tiệm Bánh Thỏ Kem' nằm ngay cạnh 'Chiến Binh Rồng Sấm' ở hàng đầu tiên!")

            # 2. Giả lập Bé Trai vào chơi Chiến Binh Rồng Sấm rồi quay ra Trang Chủ
            await cdp.click_selector('[data-play-hero="draco"]')
            await asyncio.sleep(0.3)
            boy_active = await cdp.eval_js("document.getElementById('screen-play').classList.contains('active')")
            assert boy_active, "Chiến Binh Rồng Sấm did not activate #screen-play!"
            await cdp.click_selector("#btn-home")
            await asyncio.sleep(0.2)
            print("[PASS] E2E 2: Game Bé Trai 'Chiến Binh Rồng Sấm' vận hành mượt 100% và quay về Trang Chủ tức thì!")

            # 3. Giả lập Bé Gái bấm vào Thẻ Tiệm Bánh Thỏ Kem -> Kiểm tra Hitbox ở cả iPad (1024x768) & Mobile ngang (844x390)
            await cdp.click_selector('[data-testid="btn-enter-tho-kem"]')
            await cdp.wait_selector('[data-testid="bakery-lobby"]')
            await cdp.assert_all_interactive_hitboxes("Lobby iPad 1024x768")

            await cdp.set_viewport(844, 390)
            await cdp.assert_all_interactive_hitboxes("Lobby Mobile 844x390")
            await cdp.set_viewport(1024, 768)
            if screenshots_dir:
                await cdp.screenshot(os.path.join(screenshots_dir, "02_bakery_lobby_zero_ui.png"))
            print("[PASS] E2E 3: Sảnh Tiệm Bánh Zero-UI đạt chuẩn Hitbox >= 80x80px ở cả iPad (1024x768) & Mobile ngang (844x390)!")

            # 4. Kiểm tra Khóa Phụ Huynh (ParentGate): nhấn nhanh KHÔNG mở, giữ đủ 3 giây MỞ THÀNH CÔNG!
            await cdp.eval_js(
                """
                (() => {
                  const b = document.querySelector('[data-testid="bk-btn-parent"]');
                  b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                  setTimeout(() => b.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })), 120);
                })()
                """
            )
            await asyncio.sleep(0.35)
            quick_opened = await cdp.eval_js("Boolean(document.querySelector('[data-testid=\"bk-parent-modal\"]'))")
            assert not quick_opened, "ParentGate should NOT unlock on quick tap!"

            await cdp.eval_js(
                "document.querySelector('[data-testid=\"bk-btn-parent\"]').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))"
            )
            await asyncio.sleep(3.15)
            await cdp.eval_js(
                "document.querySelector('[data-testid=\"bk-btn-parent\"]')?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }))"
            )
            await cdp.wait_selector('[data-testid="bk-parent-modal"]', timeout=2.0)
            # Đặt giới hạn 3 bánh/phiên để kiểm tra luôn cả Hộp Quà (mốc 3 bánh) & Đắp Chăn Ngủ sau bánh thứ 3!
            await cdp.eval_js(
                """
                (() => {
                  const sel = document.querySelector('[data-testid="bk-select-cake-limit"]');
                  sel.value = '3';
                  sel.dispatchEvent(new Event('change', { bubbles: true }));
                })()
                """
            )
            await cdp.click_selector('[data-testid="bk-btn-close-parent"]')
            await asyncio.sleep(0.15)
            print("[PASS] E2E 4: Cổng Phụ Huynh chặn nhấn nhanh và mở khóa chuẩn xác sau 3 giây nhấn giữ!")

            # 5. Chơi trọn vẹn 3 chiếc bánh liên tiếp chỉ bằng click đơn (o -> ô có đội nón ^ -> ơ có gắn râu ʼ)!
            await cdp.click_selector('[data-testid="bk-btn-play-cake"]')

            for cake_num in range(1, 4):
                await cdp.wait_selector('[data-testid="bk-order-bubble"]', timeout=5.0)
                cur_lid = await cdp.eval_js("window.BAKERY_ENGINE.getRuntime().currentLetterId")
                await cdp.assert_all_interactive_hitboxes(f"Order Cake#{cake_num} ({cur_lid})")
                await cdp.click_selector('[data-testid="bk-order-bubble"]')

                # Pha 2a: Bắt kem từng ngôi sao bằng click đơn
                await cdp.wait_selector('[data-testid="bakery-trace-scene"]', timeout=4.0)
                if cake_num == 1:
                    await cdp.set_viewport(844, 390)
                    await cdp.assert_all_interactive_hitboxes("Trace Mobile 844x390")
                    await cdp.set_viewport(1024, 768)
                    if screenshots_dir:
                        await cdp.screenshot(os.path.join(screenshots_dir, "03_frosting_trace.png"))

                for _ in range(12):
                    has_star = await cdp.eval_js("Boolean(document.querySelector('[data-testid=\"bk-trace-star-active\"]'))")
                    if not has_star:
                        break
                    await cdp.assert_all_interactive_hitboxes(f"Trace Star Cake#{cake_num}")
                    await cdp.click_selector('[data-testid="bk-trace-star-active"]')
                    await asyncio.sleep(0.08)

                # Nếu chữ có dấu biến hình (như 'ô' ở bánh 2, 'ơ' ở bánh 3) -> Pha 2b tự kích hoạt!
                has_diacritic = await cdp.eval_js("Boolean(window.BAKERY_DATA.BY_ID[window.BAKERY_ENGINE.getRuntime().currentLetterId].diacritic)")
                if has_diacritic:
                    await cdp.wait_selector('[data-testid="bk-magic-diacritic-btn"]', timeout=4.0)
                    await cdp.assert_all_interactive_hitboxes(f"Magic Diacritic ({cur_lid})")
                    if cake_num == 2 and screenshots_dir:
                        await cdp.screenshot(os.path.join(screenshots_dir, "04_diacritic_magic_hat_o.png"))
                    await cdp.click_selector('[data-testid="bk-magic-diacritic-btn"]')

                # Pha 3: Kệ 3 Lọ Kẹo Mứt (kiểm tra khoảng cách >= 32px + thử chạm lọ nhiễu Zero-Failure + chạm lọ đúng)
                await cdp.wait_selector('[data-testid="bk-jar-correct"]', timeout=5.0)
                await cdp.assert_all_interactive_hitboxes(f"CandyJars ({cur_lid})")
                jar_gap = await cdp.eval_js(
                    """
                    (() => {
                      const jars = Array.from(document.querySelectorAll('.bk-candy-jar-btn')).map(x => x.getBoundingClientRect());
                      return Math.min(jars[1].left - jars[0].right, jars[2].left - jars[1].right);
                    })()
                    """
                )
                assert jar_gap >= 32, f"Candy jars gap < 32px: {jar_gap}"
                if cake_num == 1:
                    if screenshots_dir:
                        await cdp.screenshot(os.path.join(screenshots_dir, "05_candy_jars.png"))
                    # Thử chạm 1 lọ nhiễu kiểm chứng Zero-Failure không treo/xóa tiến trình
                    await cdp.click_selector('.bk-candy-jar-btn:not([data-testid="bk-jar-correct"])')
                    await asyncio.sleep(0.15)

                await cdp.click_selector('[data-testid="bk-jar-correct"]')

                # Pha 4: Đợi Lò Nướng Hồng chín (1.75s) -> Chạm đút bánh cho khách thú!
                await cdp.wait_selector('[data-testid="bk-btn-feed-cake"]', timeout=6.0)
                await cdp.assert_all_interactive_hitboxes(f"FeedCustomer ({cur_lid})")
                await cdp.click_selector('[data-testid="bk-btn-feed-cake"]')

            print("[PASS] E2E 5: Hoàn thành mượt mà 3 chiếc bánh (gồm 'o', đội nón 'ô', thêm râu 'ơ') chỉ bằng thao tác click đơn!")

            # 6. Mở Hộp Quà Nơ Hồng -> Vào Tủ Đồ kiểm tra Váy Dâu Tây & Reload kiểm tra lưu bền vững
            await cdp.wait_selector('[data-testid="bk-btn-gift-box"]', timeout=5.0)
            await cdp.assert_all_interactive_hitboxes("GiftBox")
            await cdp.click_selector('[data-testid="bk-btn-gift-box"]')
            await cdp.wait_selector('[data-testid="bk-btn-gift-wardrobe"]', timeout=3.0)
            await cdp.click_selector('[data-testid="bk-btn-gift-wardrobe"]')
            await cdp.wait_selector('[data-testid="bakery-wardrobe-scene"]', timeout=3.0)
            await cdp.assert_all_interactive_hitboxes("WardrobeRoom")
            if screenshots_dir:
                await cdp.screenshot(os.path.join(screenshots_dir, "06_wardrobe_room.png"))

            equipped_dress = await cdp.eval_js("window.BAKERY_ENGINE.getSave().equipped.dress")
            assert equipped_dress == "dress_strawberry", f"Expected dress_strawberry equipped, got {equipped_dress}"

            # Bấm tiếp tục từ Tủ Đồ -> vì đã đủ 3 bánh (= sessionCakeLimit) -> Chuyển sang Thỏ Kem Buồn Ngủ!
            await cdp.click_selector('[data-testid="bk-wardrobe-continue-btn"]')
            await cdp.wait_selector('[data-testid="bk-btn-tuck-blanket"]', timeout=4.0)
            await cdp.assert_all_interactive_hitboxes("SleepyBunnyCue")
            await cdp.click_selector('[data-testid="bk-btn-tuck-blanket"]')
            await cdp.wait_selector('[data-testid="bk-tucked-blanket"]', timeout=3.0)
            if screenshots_dir:
                await cdp.screenshot(os.path.join(screenshots_dir, "07_sleepy_bunny_tucked.png"))
            print("[PASS] E2E 6: Mở Hộp Quà Nơ Hồng, mặc Váy Dâu Tây và đắp chăn mây cho Thỏ Kem ngủ thành công!")

            # 7. Reload trình duyệt kiểm chứng Thỏ Kem vẫn mặc đúng bộ váy Dâu Tây trên Thẻ Trang Chủ & trong Tiệm Bánh!
            await cdp.send("Page.reload")
            await cdp.wait_selector('[data-testid="tho-kem-featured-card"]', timeout=6.0)
            persisted_check = await cdp.eval_js(
                """
                (() => {
                  const s = window.BAKERY_ENGINE.getSave();
                  const cardHasDress = Boolean(document.querySelector('[data-testid="tho-kem-featured-card"] .tk-dress'));
                  return { dress: s.equipped.dress, done: s.completedLetters.length, cardHasDress };
                })()
                """
            )
            assert persisted_check["dress"] == "dress_strawberry" and persisted_check["done"] == 3 and persisted_check["cardHasDress"], (
                f"Reload persistence failed: {persisted_check}"
            )
            print("[PASS] E2E 7: Reload trang giữ nguyên tiến độ 3/29 bánh và bộ Váy Dâu Tây trên cả Thẻ Trang Chủ lẫn Tiệm Bánh!")

            assert not cdp.console_errors, f"Console errors detected: {cdp.console_errors}"
            assert not cdp.page_exceptions, f"Uncaught page exceptions: {cdp.page_exceptions}"
            print("[PASS] E2E 8: 0 console.error & 0 uncaught JS exception xuyên suốt toàn bộ phiên kiểm thử!")

            await cdp.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--screenshots-dir", default=None)
    args = parser.parse_args()

    http_port = get_free_port()
    debug_port = get_free_port()
    browser_exe = find_browser()
    tmp_profile = tempfile.mkdtemp(prefix="game_abc_e2e_")

    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", http_port), QuietStaticHandler)
    srv_thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    srv_thread.start()

    proc = subprocess.Popen(
        [
            browser_exe,
            "--headless=new",
            f"--remote-debugging-port={debug_port}",
            f"--user-data-dir={tmp_profile}",
            "--no-first-run",
            "--no-default-browser-check",
            "--mute-audio",
            "--autoplay-policy=no-user-gesture-required",
            "--window-size=1024,768",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        asyncio.run(run_e2e(f"http://127.0.0.1:{http_port}", debug_port, args.screenshots_dir))
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        httpd.shutdown()
        httpd.server_close()
        shutil.rmtree(tmp_profile, ignore_errors=True)


if __name__ == "__main__":
    main()
