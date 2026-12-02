"""
Kiem thu chuyen sau cho tinh nang Loa & Micro tren Safari (iPhone / iPad / macOS Safari) qua CDP:
1. Gia lap Safari autoplay bi chan khi moi vao trang -> #audio-unlock-banner hien ra -> cham vao banner mo khoa am thanh & an banner; goi resetOutputRoute() van giu AudioContext song de phat tiep.
2. Trong che do Noi (Speak) tren Safari: sau khi doc mau xong, KHONG tu dong goi SpeechRecognition.start() trong setTimeout; nut #btn-mic-start bat hieu ung nhap nhay .mic-ready-pulse cho be cham.
3. Khi webkitSpeechRecognition loi ('service-not-allowed') tren Safari: tu dong fallback sang do song am Micro truc tiep (getUserMedia), nhan song am 440Hz -> thanh nang luong dat 100% -> cham diem THANG (.pass)!
4. Khi webkitSpeechRecognition hoat dong & nhan dung chu cai: cham vao #btn-mic-start -> cham diem THANG ngay lap tuc!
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
IOS_SAFARI_UA = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"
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

    async def wait_selector(self, selector: str, timeout: float = 8.0):
        deadline = time.monotonic() + timeout
        sel_json = json.dumps(selector)
        while time.monotonic() < deadline:
            ok = await self.eval_js(f"Boolean(document.querySelector({sel_json}))")
            if ok:
                return
            await asyncio.sleep(0.08)
        raise AssertionError(f"Timeout cho selector: {selector}")

    async def close(self):
        self._reader_task.cancel()
        try:
            await self._reader_task
        except asyncio.CancelledError:
            pass


async def open_draco_speak(cdp: CDPSession):
    await cdp.eval_js("document.querySelector('[data-play-hero=\"draco\"]').click()")
    await asyncio.sleep(0.15)
    await cdp.eval_js(
        "window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true }));"
    )
    deadline = time.monotonic() + 8.0
    while time.monotonic() < deadline:
        is_open = await cdp.eval_js(
            "!document.getElementById('freeze-overlay').classList.contains('hidden')"
        )
        if is_open:
            break
        await cdp.eval_js(
            "if (window.RUNNER_ENGINE && window.RUNNER_ENGINE.openLessonAfterBossIntro) window.RUNNER_ENGINE.openLessonAfterBossIntro();"
        )
        await asyncio.sleep(0.12)
    await cdp.eval_js(
        "window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true }));"
    )
    await cdp.wait_selector("#build-main-svg", timeout=4.0)

    target_lower = await cdp.eval_js(
        "document.querySelector('#box-word-audio .minimal-letters').childNodes[0].textContent.trim()"
    )

    # Rut ngan callback phat am mau de di nhanh toi buoc Speak cua Chien Binh Rong Sam
    await cdp.eval_js(
        """
        (() => {
          window.GAME_AUDIO.playLetterIntro = (lid, cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playLetterFind = (lid, cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playRandomPraise = (cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playLetterTrace = (lid, cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playRandomTracePraise = (cb) => { if (cb) setTimeout(cb, 20); };
          window.GAME_AUDIO.playLetterSpeak = (lid, cb) => { if (cb) setTimeout(cb, 30); };
          window.GAME_AUDIO.playRandomVoicePraise = (cb) => { if (cb) setTimeout(cb, 30); };
          window.GAME_AUDIO.stopVoice();
        })()
        """
    )

    for _ in range(5):
        has_piece = await cdp.eval_js("Boolean(document.querySelector('.visual-part-card.ready-glow'))")
        if not has_piece:
            break
        await cdp.eval_js("document.querySelector('.visual-part-card.ready-glow').click()")
        await asyncio.sleep(0.08)

    await cdp.wait_selector(".letter-bubble", timeout=5.0)
    target_json = json.dumps(target_lower)
    await cdp.eval_js(
        f"""
        (() => {{
          const btns = Array.from(document.querySelectorAll('.letter-bubble'));
          const hit = btns.find((b) => b.querySelector('span')?.textContent.trim() === {target_json});
          if (!hit) throw new Error('Khong tim thay chu ' + {target_json});
          hit.click();
        }})()
        """
    )
    await cdp.wait_selector("#real-write-svg", timeout=5.0)

    # Bo qua nhanh net ve bang cach di qua tab Speak (khi da mo duoc Draco Trace, chuyen thang sang Speak bang manual helper hoac hoan thanh net?
    # O Draco, maxUnlockedStepIdx = 1; de mo Speak can hoan thanh net hoac click trace next -> ta goi truc tiep finish bang ve theo diem mau!)
    async def trace_one_stroke():
        await cdp.eval_js(
            """
            (() => {
              const svg = document.getElementById('real-write-svg');
              const path = document.querySelector('#write-active-guide path');
              if (!svg || !path) return;
              const ctm = svg.getScreenCTM();
              if (!ctm) return;
              const toClient = (pt) => {
                const sp = svg.createSVGPoint();
                sp.x = pt.x;
                sp.y = pt.y;
                const cp = sp.matrixTransform(ctm);
                return { x: cp.x, y: cp.y };
              };
              const len = path.getTotalLength();
              const steps = len < 8 ? 3 : 30;
              const p0 = toClient(path.getPointAtLength(0));
              svg.dispatchEvent(new PointerEvent('pointerdown', { clientX: p0.x, clientY: p0.y, pointerId: 1, bubbles: true }));
              for (let i = 1; i <= steps; i++) {
                const p = toClient(path.getPointAtLength((len * i) / steps));
                svg.dispatchEvent(new PointerEvent('pointermove', { clientX: p.x, clientY: p.y, pointerId: 1, bubbles: true }));
              }
              const pEnd = toClient(path.getPointAtLength(len));
              svg.dispatchEvent(new PointerEvent('pointerup', { clientX: pEnd.x, clientY: pEnd.y, pointerId: 1, bubbles: true }));
            })()
            """
        )

    await trace_one_stroke()
    deadline2 = time.monotonic() + 7.0
    while time.monotonic() < deadline2:
        in_speak = await cdp.eval_js("Boolean(document.getElementById('btn-mic-start'))")
        if in_speak:
            return target_lower
        has_more_stroke = await cdp.eval_js("Boolean(document.querySelector('#write-active-guide path'))")
        if has_more_stroke:
            await trace_one_stroke()
        await asyncio.sleep(0.15)
    raise AssertionError("Khong vao duoc man Speak sau khi to net!")


async def run_tests():
    port = get_free_port()
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), QuietHandler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base_url = f"http://localhost:{port}"

    browser_exe = find_browser()
    cdp_port = get_free_port()
    user_data_dir = tempfile.mkdtemp(prefix="safari_audio_verify_")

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
                await cdp.send("Emulation.setUserAgentOverride", {"userAgent": IOS_SAFARI_UA})
                await cdp.send(
                    "Emulation.setDeviceMetricsOverride",
                    {"width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": True},
                )

                # TEST 1: Mo trang voi autoplay bi chan (mac dinh Safari iOS truoc khi cham man hinh)
                test1_script = await cdp.send(
                    "Page.addScriptToEvaluateOnNewDocument",
                    {
                        "source": """
                        (() => {
                          // Gia lap Safari chan play() & AudioContext cho toi khi user cham man hinh lan dau
                          window.__unlockedByGesture = false;
                          const origPlay = HTMLMediaElement.prototype.play;
                          HTMLMediaElement.prototype.play = function() {
                            if (!window.__unlockedByGesture) {
                              return Promise.reject(new DOMException('NotAllowedError', 'NotAllowedError'));
                            }
                            return origPlay.apply(this, arguments);
                          };
                          const OrigAC = window.AudioContext || window.webkitAudioContext;
                          window.__createdAudioCtxCount = 0;
                          window.AudioContext = window.webkitAudioContext = function() {
                            window.__createdAudioCtxCount += 1;
                            const ctx = new OrigAC();
                            let unlocked = window.__unlockedByGesture;
                            Object.defineProperty(ctx, 'state', {
                              get() { return unlocked ? 'running' : 'suspended'; }
                            });
                            const origResume = ctx.resume.bind(ctx);
                            ctx.resume = function() {
                              if (!window.__unlockedByGesture) return Promise.resolve();
                              unlocked = true;
                              return origResume();
                            };
                            return ctx;
                          };
                        })();
                        """
                    },
                )

                await cdp.send("Page.navigate", {"url": f"{base_url}/index.html"})
                await cdp.wait_selector("#audio-unlock-banner", timeout=6.0)
                await asyncio.sleep(0.6)

                banner_visible = await cdp.eval_js(
                    "!document.getElementById('audio-unlock-banner').classList.contains('hidden')"
                )
                assert banner_visible, "Banner 'Chạm để bật âm thanh' KHONG hien khi Safari chan autoplay!"

                # Mo khoa bang cu chi cham len banner
                await cdp.eval_js(
                    """
                    (() => {
                      window.__unlockedByGesture = true;
                      const b = document.getElementById('audio-unlock-banner');
                      b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
                      b.dispatchEvent(new Event('touchend', { bubbles: true }));
                      b.click();
                    })()
                    """
                )
                await asyncio.sleep(0.25)
                unlocked_state = await cdp.eval_js(
                    """
                    (() => ({
                      bannerHidden: document.getElementById('audio-unlock-banner').classList.contains('hidden'),
                      unlocked: window.GAME_AUDIO.isAudioUnlocked(),
                      isSafari: window.GAME_AUDIO.isSafariBrowser()
                    }))()
                    """
                )
                assert unlocked_state["bannerHidden"] and unlocked_state["unlocked"], f"Mo khoa that bai: {unlocked_state}"
                assert unlocked_state["isSafari"], "Khong nhan dien duoc Safari!"

                # Kiem tra resetOutputRoute() KHONG dong AudioContext dang song
                before_cnt = await cdp.eval_js("window.__createdAudioCtxCount")
                await cdp.eval_js("window.GAME_AUDIO.resetOutputRoute(); window.GAME_AUDIO.playClip('sys_welcome');")
                await asyncio.sleep(0.15)
                after_cnt = await cdp.eval_js("window.__createdAudioCtxCount")
                assert after_cnt == before_cnt, f"resetOutputRoute() da tao AudioContext moi ({before_cnt} -> {after_cnt})!"
                print("[PASS] Test 1: Safari audio unlock banner, first-tap unlock & AudioContext reuse hoat dong chuan!")

                # Go bo mock autoplay lock cua Test 1 truoc khi sang Test 2, 3, 4
                await cdp.send(
                    "Page.removeScriptToEvaluateOnNewDocument",
                    {"identifier": test1_script["identifier"]},
                )

                # TEST 2 & 3: Safari Speak Mode (Khong tu dong bat mic bi chan + Fallback Micro truc tiep khi SpeechRecognition loi!)
                await cdp.send(
                    "Page.addScriptToEvaluateOnNewDocument",
                    {
                        "source": """
                        (() => {
                          window.__srStartCalls = 0;
                          window.__srMode = 'fail_service'; // 'fail_service' | 'match_ok'
                          window.__srMatchText = 'o';
                          window.webkitSpeechRecognition = window.SpeechRecognition = function() {
                            const rec = {
                              lang: 'vi-VN',
                              start() {
                                window.__srStartCalls += 1;
                                if (window.__srMode === 'fail_service') {
                                  setTimeout(() => {
                                    if (rec.onerror) rec.onerror({ error: 'service-not-allowed' });
                                  }, 30);
                                } else if (window.__srMode === 'match_ok') {
                                  setTimeout(() => {
                                    if (rec.onresult) {
                                      const resItem = [{ transcript: window.__srMatchText }];
                                      resItem.isFinal = true;
                                      rec.onresult({ results: [resItem] });
                                    }
                                  }, 40);
                                }
                              },
                              abort() {}
                            };
                            return rec;
                          };

                          // Mock getUserMedia tra ve stream song am 440Hz that tu AudioContext
                          if (!navigator.mediaDevices) navigator.mediaDevices = {};
                          navigator.mediaDevices.getUserMedia = async function() {
                            const AC = window.AudioContext || window.webkitAudioContext;
                            const gCtx = new AC();
                            await gCtx.resume().catch(() => {});
                            const osc = gCtx.createOscillator();
                            const gain = gCtx.createGain();
                            osc.frequency.value = 440;
                            gain.gain.value = 0.7;
                            const dest = gCtx.createMediaStreamDestination();
                            osc.connect(gain);
                            gain.connect(dest);
                            osc.start();
                            return dest.stream;
                          };
                        })();
                        """
                    },
                )

                await cdp.send("Page.navigate", {"url": f"{base_url}/index.html"})
                await cdp.wait_selector('[data-play-hero="draco"]', timeout=6.0)
                await asyncio.sleep(0.2)

                target_lower = await open_draco_speak(cdp)
                await asyncio.sleep(0.2)

                speak_ready = await cdp.eval_js(
                    """
                    (() => ({
                      srCalls: window.__srStartCalls,
                      hasPulse: document.getElementById('btn-mic-start').classList.contains('mic-ready-pulse'),
                      isSafariSpeech: window.GAME_SPEECH.isSafariBrowser
                    }))()
                    """
                )
                assert speak_ready["isSafariSpeech"], "GAME_SPEECH khong nhan dien Safari!"
                assert speak_ready["srCalls"] == 0, f"Safari KHONG duoc tu goi SpeechRecognition.start() truoc khi cham mic: {speak_ready}"
                assert speak_ready["hasPulse"], f"Nut Micro khong bat hieu ung nhap nhay moi cham tren Safari: {speak_ready}"
                print("[PASS] Test 2: Safari Speak Mode cho cham nut Micro (.mic-ready-pulse), khong bi loi auto-start!")

                # Cham nut Micro trong che do fail_service -> tu dong fallback sang song am Micro 440Hz -> THANG!
                await cdp.eval_js("document.getElementById('btn-mic-start').click()")
                deadline_win = time.monotonic() + 6.0
                won_fallback = False
                while time.monotonic() < deadline_win:
                    won_fallback = await cdp.eval_js(
                        "Boolean(document.getElementById('speak-verify-status')?.classList.contains('pass'))"
                    )
                    if won_fallback:
                        break
                    await asyncio.sleep(0.1)
                if not won_fallback:
                    diag = await cdp.eval_js(
                        """
                        (() => ({
                          statusClass: document.getElementById('speak-verify-status')?.className,
                          statusText: document.getElementById('speak-verify-status')?.textContent,
                          energyWidth: document.getElementById('voice-energy-bar')?.style?.width
                        }))()
                        """
                    )
                    raise AssertionError(f"Safari fallback sang do song am Micro khong cham diem thang duoc! diag={diag}")
                print("[PASS] Test 3: Khi webkitSpeechRecognition loi tren Safari, tu dong fallback Micro truc tiep va cham diem THANG!")

                # TEST 4: Khi webkitSpeechRecognition tra ve dung chu cai -> THANG ngay lap tuc!
                await cdp.eval_js("document.getElementById('btn-home').click()")
                await asyncio.sleep(0.15)
                target_lower2 = await open_draco_speak(cdp)
                await asyncio.sleep(0.2)
                await cdp.eval_js(
                    f"window.__srMode = 'match_ok'; window.__srMatchText = 'chữ ' + {json.dumps(target_lower2)};"
                )
                await cdp.eval_js("document.getElementById('btn-mic-start').click()")
                deadline_win2 = time.monotonic() + 4.0
                won_sr = False
                while time.monotonic() < deadline_win2:
                    won_sr = await cdp.eval_js(
                        "Boolean(document.getElementById('speak-verify-status')?.classList.contains('pass'))"
                    )
                    if won_sr:
                        break
                    await asyncio.sleep(0.08)
                assert won_sr, "Safari webkitSpeechRecognition tra ve dung chu nhung khong cham diem thang!"
                print(f"[PASS] Test 4: Safari webkitSpeechRecognition nhan dien dung chu '{target_lower2}' va cham diem THANG!")

                assert not cdp.console_errors, f"Co console.error: {cdp.console_errors}"
                assert not cdp.page_exceptions, f"Co JS exception: {cdp.page_exceptions}"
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
    asyncio.run(run_tests())
