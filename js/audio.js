// Bộ xử lý âm thanh chuẩn Miền Bắc + Hiệu ứng âm thanh vui nhộn + Lưu giọng thu âm Bố/Mẹ (IndexedDB)
// Đã tối ưu:
// 1. Mở khóa tức thì Web Audio ngay ở cú chạm đầu tiên trên iPad/iPhone (touchstart/touchend/pointerup/click) + nạp sẵn file âm thanh đầu game -> có tiếng ngay lập tức không cần bấm nút Loa!
// 2. Phát qua Web Audio API (GainNode + DynamicsCompressorNode) chống nhỏ tiếng / kẹt loa trong sau khi dùng Micro.
// 3. Chống đơ game tuyệt đối khi bé hoặc Bố/Mẹ nhấn phím Space / nút Loa liên tục trong lúc chuyển bước!

window.GAME_AUDIO = (function () {
  let audioCtx = null;
  let lastActionReplay = null;
  const parentVoiceCache = {}; // letterId -> ObjectURL

  // Thẻ <audio> dự phòng (TÁCH RIÊNG hoàn toàn với thẻ unlockEl để không bao giờ xung đột mute/src!)
  const voiceEl = new Audio();
  voiceEl.preload = "auto";
  voiceEl.playsInline = true;
  voiceEl.setAttribute("playsinline", "");
  voiceEl.setAttribute("webkit-playsinline", "");

  const SILENT_WAV = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
  const unlockEl = new Audio(SILENT_WAV);
  unlockEl.playsInline = true;
  unlockEl.setAttribute("playsinline", "");
  unlockEl.setAttribute("webkit-playsinline", "");

  let htmlAudioUnlocked = false;
  let webAudioUnlocked = false;
  let pendingWelcomeOnFirstTouch = false;
  let activePlayToken = 0;
  let activeSafetyTimer = null;
  let activeBufferSource = null;
  let activeHasCallback = false; // Đánh dấu đang phát câu chuyển bước/thoại Boss có callback quan trọng -> không cho replayLast() cắt ngang!
  let isPlaybackPending = false;
  let lastReplayTs = 0;

  const ASSET_VER = (() => {
    try {
      const sc = document.querySelector('script[src*="js/audio.js"]');
      const m = sc && sc.getAttribute("src") && sc.getAttribute("src").match(/[?&]v=([^&]+)/);
      return m ? m[1] : "";
    } catch (_) {
      return "";
    }
  })();

  function withAssetVer(url) {
    if (!ASSET_VER || !url || url.startsWith("blob:") || url.startsWith("data:") || url.includes("?v=")) {
      return url;
    }
    return `${url}?v=${encodeURIComponent(ASSET_VER)}`;
  }

  function resolveProfileAudioUrl(url) {
    if (
      window.GAME_PROFILE &&
      window.GAME_PROFILE.getActive().id === "duy" &&
      url &&
      url.startsWith("audio/")
    ) {
      const fname = url.slice(6).split("?")[0];
      if (window.DUY_AUDIO_FILES && window.DUY_AUDIO_FILES.has(fname)) {
        return `audio_duy/${fname}`;
      }
    }
    return url;
  }

  const rawArrayBufferCache = {}; // url -> Promise<ArrayBuffer> (nạp sẵn ngay khi mở trang, không cần đợi chạm!)
  const decodedBufferCache = {};  // url -> AudioBuffer

  const isIOSDevice =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafariBrowser =
    isIOSDevice ||
    /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);

  function setAudioBannerVisible(show) {
    try {
      const el = document.getElementById("audio-unlock-banner");
      if (el) el.classList.toggle("hidden", !show);
    } catch (_) {}
  }

  function decodeAudioSafe(ctx, arrayBuf) {
    return new Promise((resolve, reject) => {
      try {
        const p = ctx.decodeAudioData(
          arrayBuf,
          (decoded) => resolve(decoded),
          (err) => reject(err || new Error("decodeAudioData failed"))
        );
        if (p && typeof p.then === "function") {
          p.then(resolve, reject);
        }
      } catch (e) {
        reject(e);
      }
    });
  }

  // Nạp sẵn các file âm thanh mở đầu vào RAM ngay khi vừa vào web để trên iPad chạm phát kêu ngay (0ms trễ mạng!)
  function prefetchRawAudio(url) {
    if (!url || url.startsWith("blob:") || url.startsWith("data:")) return null;
    const verUrl = withAssetVer(resolveProfileAudioUrl(url));
    if (!rawArrayBufferCache[verUrl]) {
      rawArrayBufferCache[verUrl] = fetch(verUrl)
        .then((r) => {
          if (!r.ok) {
            delete rawArrayBufferCache[verUrl];
            return null;
          }
          return r.arrayBuffer();
        })
        .catch(() => {
          delete rawArrayBufferCache[verUrl];
          return null;
        });
    }
    return rawArrayBufferCache[verUrl];
  }

  [
    "audio/sys_welcome.mp3",
    "audio/sys_welcome_2.mp3",
    "audio/sys_welcome_3.mp3",
    "audio/sys_welcome_4.mp3",
    "audio/sys_welcome_5.mp3",
    "audio/story_draco.mp3",
    "audio/story_spider.mp3"
  ].forEach(prefetchRawAudio);

  function ensureCtx() {
    if (!audioCtx || audioCtx.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && (audioCtx.state === "suspended" || audioCtx.state === "interrupted")) {
      try { audioCtx.resume().catch(() => {}); } catch (_) {}
    }
    return audioCtx;
  }

  // Mở khóa ĐỒNG BỘ Web Audio + HTML5 Audio ngay trong cử chỉ chạm thực tế trên iPadOS/iOS/macOS Safari!
  // Đặc biệt lắng nghe cả `touchend`, `pointerup`, `click` vì WebKit yêu cầu các sự kiện này để kích hoạt AudioContext!
  function unlockAudioForIOS(ev) {
    try {
      if (navigator.audioSession && "type" in navigator.audioSession && navigator.audioSession.type !== "play-and-record") {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {}

    const ctx = ensureCtx();
    if (ctx && (ctx.state !== "running" || !webAudioUnlocked)) {
      try {
        const resPromise = ctx.resume();
        if (resPromise && typeof resPromise.then === "function") {
          resPromise
            .then(() => {
              if (ctx.state === "running") {
                webAudioUnlocked = true;
                setAudioBannerVisible(false);
              }
            })
            .catch(() => {});
        }
        const silentBuf = ctx.createBuffer(1, 1, 22050);
        const s = ctx.createBufferSource();
        s.buffer = silentBuf;
        s.connect(ctx.destination);
        s.start(0);
        if (ctx.state === "running") {
          webAudioUnlocked = true;
          setAudioBannerVisible(false);
        }
      } catch (_) {}
    }

    if (!htmlAudioUnlocked) {
      if (!isPlaybackPending) {
        try {
          const unlockToken = activePlayToken;
          voiceEl.muted = true;
          voiceEl.src = SILENT_WAV;
          const pv = voiceEl.play();
          if (pv && typeof pv.then === "function") {
            pv.then(() => {
              htmlAudioUnlocked = true;
              setAudioBannerVisible(false);
              if (unlockToken === activePlayToken && !isPlaybackPending) {
                voiceEl.pause();
                voiceEl.currentTime = 0;
                voiceEl.muted = false;
              }
            }).catch(() => {
              if (unlockToken === activePlayToken && !isPlaybackPending) {
                voiceEl.muted = false;
              }
            });
          }
        } catch (_) {}
      } else {
        try {
          unlockEl.volume = 0.01;
          const p = unlockEl.play();
          if (p && typeof p.then === "function") {
            p.then(() => {
              htmlAudioUnlocked = true;
              setAudioBannerVisible(false);
              unlockEl.pause();
              unlockEl.currentTime = 0;
            }).catch(() => {});
          }
        } catch (_) {}
      }
    }

    const bannerHit =
      ev && ev.target && ev.target.closest ? ev.target.closest("#audio-unlock-banner") : null;
    if (bannerHit && (ev.type === "touchend" || ev.type === "click")) {
      pendingWelcomeOnFirstTouch = false;
      setAudioBannerVisible(false);
      playWelcome();
      return;
    }

    // Nếu khi mới mở trang trên Safari lời chào bị chặn autoplay -> phát lời chào ngay ở cú chạm đầu tiên trên màn hình chọn tướng
    // (trừ khi bé chạm thẳng vào nút chọn tướng / nút chức năng thì nhường cho âm thanh của nút đó phát ngay!)
    if (pendingWelcomeOnFirstTouch && ev && (ev.type === "touchend" || ev.type === "click")) {
      pendingWelcomeOnFirstTouch = false;
      setAudioBannerVisible(false);
      const target = ev.target && ev.target.closest
        ? ev.target.closest("[data-play-hero], [data-review-hero], [data-hub-hero], [data-reset-hero], button")
        : null;
      const onHome = document.getElementById("screen-map") && document.getElementById("screen-map").classList.contains("active");
      if (onHome && !target) {
        playWelcome();
      }
    }
  }

  ["touchstart", "touchend", "pointerdown", "pointerup", "click", "keydown"].forEach((evt) => {
    window.addEventListener(evt, unlockAudioForIOS, { capture: true, passive: true });
  });

  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && audioCtx && audioCtx.state !== "running") {
        try {
          audioCtx.resume().catch(() => {});
        } catch (_) {}
      }
    });
  }

  // Khôi phục loa ngoài (Loudspeaker) trên iPadOS/iOS Safari ngay sau khi đóng Micro mà KHÔNG đóng AudioContext đã mở khóa!
  function resetOutputRoute() {
    if (activeBufferSource) {
      try {
        activeBufferSource.onended = null;
        activeBufferSource.stop();
        activeBufferSource.disconnect();
      } catch (_) {}
      activeBufferSource = null;
    }
    try {
      if (navigator.audioSession && "type" in navigator.audioSession) {
        navigator.audioSession.type = "auto";
        setTimeout(() => {
          try {
            if (navigator.audioSession) navigator.audioSession.type = "playback";
          } catch (_) {}
        }, 50);
      }
    } catch (_) {}
    if (audioCtx && audioCtx.state !== "running") {
      try {
        audioCtx.resume().catch(() => {});
      } catch (_) {}
    }
  }

  // ================= HIỆU ỨNG ÂM THANH VUI NHỘN (WEB AUDIO SYNTH) =================
  function playTone(freq, duration, type = "sine", vol = 0.18, delay = 0) {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    } catch (_) {}
  }

  function sfxPop() {
    playTone(520, 0.11, "triangle", 0.22, 0);
    playTone(760, 0.11, "sine", 0.18, 0.05);
  }

  function sfxStar(step = 1) {
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
    const f = scale[(step - 1) % scale.length];
    playTone(f, 0.18, "triangle", 0.24, 0);
    playTone(f * 1.5, 0.18, "sine", 0.14, 0.05);
  }

  function sfxWin() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 0.24, "triangle", 0.24, idx * 0.09);
    });
  }

  function sfxGentleNudge() {
    playTone(330, 0.18, "sine", 0.15, 0);
    playTone(293.66, 0.22, "sine", 0.14, 0.12);
  }

  function sfxJump() {
    const ctx = ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    } catch (_) {}
  }

  function sfxTimeFreeze() {
    [880, 659.25, 523.25].forEach((f, i) => {
      playTone(f, 0.16, "sine", 0.18, i * 0.06);
    });
  }

  function sfxAttack(tier = 1) {
    const base = 220 + tier * 55;
    playTone(base, 0.12, "sawtooth", 0.16, 0);
    playTone(base * 2, 0.26, "triangle", 0.24, 0.06);
    playTone(base * 3, 0.32, "sine", 0.22, 0.14);
  }

  function sfxPowerUp() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      playTone(f, 0.22, "triangle", 0.24, i * 0.07);
    });
  }

  function sfxCompanion(companionId) {
    if (companionId === "firetruck") {
      playTone(660, 0.2, "triangle", 0.18, 0);
      playTone(880, 0.2, "triangle", 0.18, 0.2);
    } else if (companionId === "dino") {
      playTone(196, 0.25, "sawtooth", 0.14, 0);
      playTone(261.6, 0.25, "triangle", 0.18, 0.16);
    } else {
      playTone(784, 0.12, "sine", 0.18, 0);
      playTone(1046, 0.16, "sine", 0.18, 0.12);
    }
  }

  // ================= LƯU TRỮ GIỌNG BỐ MẸ BẰNG INDEXEDDB =================
  function openVoiceDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("DungGameVoiceDB", 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("voices")) {
          db.createObjectStore("voices");
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadAllParentVoices() {
    try {
      const db = await openVoiceDB();
      const tx = db.transaction("voices", "readonly");
      const store = tx.objectStore("voices");
      const keysReq = store.getAllKeys();
      keysReq.onsuccess = () => {
        (keysReq.result || []).forEach((k) => {
          const getReq = store.get(k);
          getReq.onsuccess = () => {
            if (getReq.result instanceof Blob) {
              parentVoiceCache[k] = URL.createObjectURL(getReq.result);
            }
          };
        });
      };
    } catch (_) {}
  }

  async function saveParentVoice(letterId, blob) {
    const db = await openVoiceDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("voices", "readwrite");
      tx.objectStore("voices").put(blob, letterId);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    if (parentVoiceCache[letterId]) URL.revokeObjectURL(parentVoiceCache[letterId]);
    parentVoiceCache[letterId] = URL.createObjectURL(blob);
  }

  async function removeParentVoice(letterId) {
    const db = await openVoiceDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction("voices", "readwrite");
      tx.objectStore("voices").delete(letterId);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
    if (parentVoiceCache[letterId]) {
      URL.revokeObjectURL(parentVoiceCache[letterId]);
      delete parentVoiceCache[letterId];
    }
  }

  function hasParentVoice(letterId) {
    return Boolean(parentVoiceCache[letterId]);
  }

  // ================= PHÁT FILE ÂM THANH CHUẨN MIỀN BẮC =================
  function stopVoice() {
    activePlayToken += 1;
    activeHasCallback = false;
    isPlaybackPending = false;
    if (activeSafetyTimer) {
      clearTimeout(activeSafetyTimer);
      activeSafetyTimer = null;
    }
    if (activeBufferSource) {
      try {
        activeBufferSource.onended = null;
        activeBufferSource.stop();
        activeBufferSource.disconnect();
      } catch (_) {}
      activeBufferSource = null;
    }
    voiceEl.onloadedmetadata = null;
    voiceEl.onplaying = null;
    voiceEl.onended = null;
    voiceEl.onerror = null;
    try {
      voiceEl.pause();
      voiceEl.currentTime = 0;
    } catch (_) {}
    if (window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch (_) {}
    }
  }

  // Phát file âm thanh trực tiếp qua Web Audio API (AudioBufferSourceNode + Compressor + GainNode)
  async function playViaWebAudio(url, rate, myToken, finishCb) {
    const ctx = ensureCtx();
    if (!ctx) return false;

    // QUAN TRỌNG TRÊN iPAD: Gọi resume() + kích hoạt buffer câm ĐỒNG BỘ ngay đầu hàm (TRƯỚC await fetch)
    // để Safari ghi nhận cử chỉ chạm của người dùng 100%!
    try {
      if (navigator.audioSession && "type" in navigator.audioSession) {
        navigator.audioSession.type = "playback";
      }
      if (ctx.state !== "running") {
        ctx.resume().catch(() => {});
        const sb = ctx.createBuffer(1, 1, 22050);
        const ss = ctx.createBufferSource();
        ss.buffer = sb;
        ss.connect(ctx.destination);
        ss.start(0);
      }
    } catch (_) {}

    try {
      let buf = decodedBufferCache[url];
      if (!buf) {
        let rawArr = null;
        const pre = prefetchRawAudio(url);
        if (pre) {
          rawArr = await pre;
        } else {
          const resp = await fetch(url);
          if (!resp.ok) return false;
          rawArr = await resp.arrayBuffer();
        }
        if (!rawArr) return false;
        if (myToken !== activePlayToken) return true;

        // Sao chép bản sao ArrayBuffer trước khi decode để cache gốc không bị detached
        buf = await decodeAudioSafe(ctx, rawArr.slice(0));
        if (!url.startsWith("blob:")) {
          decodedBufferCache[url] = buf;
        }
      }
      if (myToken !== activePlayToken) return true;

      if (ctx.state !== "running") {
        try {
          await Promise.race([
            ctx.resume(),
            new Promise((r) => setTimeout(r, 500))
          ]);
        } catch (_) {}
      }
      // Nếu AudioContext vẫn đang bị trình duyệt khóa (ví dụ mới tải trang trên Safari chưa chạm màn hình) -> trả về false để xử lý ngay, KHÔNG treo!
      if (ctx.state !== "running") {
        return false;
      }
      webAudioUnlocked = true;
      pendingWelcomeOnFirstTouch = false;
      setAudioBannerVisible(false);

      const src = ctx.createBufferSource();
      src.buffer = buf;
      const playRate = rate || 1.0;
      src.playbackRate.value = playRate;

      // Đặt lại hẹn giờ an toàn khớp CHÍNH XÁC thời lượng thực của file MP3 (+ 1500ms dự phòng) -> KHÔNG BAO GIỜ ngắt sớm lời hướng dẫn dài 12-20s!
      const exactMs = Math.ceil((buf.duration / playRate) * 1000) + 1500;
      if (activeSafetyTimer) clearTimeout(activeSafetyTimer);
      activeSafetyTimer = setTimeout(finishCb, Math.max(3000, exactMs));

      const gainNode = ctx.createGain();
      gainNode.gain.value = isIOSDevice ? 2.15 : 1.15;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 12;
      comp.ratio.value = 10;
      comp.attack.value = 0.003;
      comp.release.value = 0.15;

      src.connect(gainNode);
      gainNode.connect(comp);
      comp.connect(ctx.destination);

      activeBufferSource = src;
      src.onended = () => {
        if (activeBufferSource === src) activeBufferSource = null;
        finishCb();
      };
      src.start(0);
      return true;
    } catch (_) {
      return false;
    }
  }

  function setVoicePitch(rate, preservePitch) {
    try {
      voiceEl.preservesPitch = preservePitch;
      if ("mozPreservesPitch" in voiceEl) voiceEl.mozPreservesPitch = preservePitch;
      if ("webkitPreservesPitch" in voiceEl) voiceEl.webkitPreservesPitch = preservePitch;
      voiceEl.playbackRate = rate;
    } catch (_) {}
  }

  function playUrl(url, fallbackText, onEnded, saveReplay = true) {
    stopVoice();
    try {
      if (navigator.audioSession && "type" in navigator.audioSession) {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {}
    const myToken = activePlayToken;
    activeHasCallback = Boolean(onEnded);
    isPlaybackPending = true;
    const playTargetUrl = withAssetVer(resolveProfileAudioUrl(url));

    if (saveReplay) {
      lastActionReplay = () => playUrl(url, fallbackText, null, false);
    }

    let done = false;
    const finish = () => {
      if (done || myToken !== activePlayToken) return;
      done = true;
      activeHasCallback = false;
      isPlaybackPending = false;
      if (activeSafetyTimer) {
        clearTimeout(activeSafetyTimer);
        activeSafetyTimer = null;
      }
      if (onEnded) onEnded();
    };

    const runFallback = () => {
      if (done || myToken !== activePlayToken) return;
      if (fallbackText && window.speechSynthesis) {
        try {
          const u = new SpeechSynthesisUtterance(fallbackText);
          u.lang = "vi-VN";
          u.rate = 0.9;
          u.onend = finish;
          u.onerror = finish;
          window.speechSynthesis.speak(u);
          return;
        } catch (_) {}
      }
      finish();
    };

    // Dự phòng mạng chậm ban đầu 26s (ngay khi giải mã xong file MP3 sẽ tự cập nhật khít theo buf.duration + 1.5s!)
    activeSafetyTimer = setTimeout(finish, 26000);

    playViaWebAudio(playTargetUrl, 1.0, myToken, finish).then((playedOk) => {
      if (playedOk || done || myToken !== activePlayToken) {
        return;
      }
      voiceEl.muted = false;
      setVoicePitch(1.0, true);
      voiceEl.onplaying = () => {
        if (myToken !== activePlayToken || done) return;
        if (Number.isFinite(voiceEl.duration) && voiceEl.duration > 0) {
          const remainMs = Math.ceil(Math.max(0, voiceEl.duration - voiceEl.currentTime) * 1000) + 2200;
          if (activeSafetyTimer) clearTimeout(activeSafetyTimer);
          activeSafetyTimer = setTimeout(finish, Math.max(3000, remainMs));
        }
      };
      voiceEl.onended = finish;
      voiceEl.onerror = runFallback;
      voiceEl.src = playTargetUrl;
      try { voiceEl.load(); } catch (_) {}

      const p = voiceEl.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          htmlAudioUnlocked = true;
          pendingWelcomeOnFirstTouch = false;
          setAudioBannerVisible(false);
        }).catch(() => {
          if (!webAudioUnlocked && !htmlAudioUnlocked) {
            setAudioBannerVisible(true);
            pendingWelcomeOnFirstTouch = true;
          }
          if (url.includes("sys_welcome")) {
            pendingWelcomeOnFirstTouch = true;
          }
          if (myToken === activePlayToken) finish();
        });
      }
    });
  }

  function playClip(clipKey, onEnded, saveReplay = true) {
    playUrl(`audio/${clipKey}.mp3`, "", onEnded, saveReplay);
  }

  // Phát giọng Quái Vật hùng hồn qua Web Audio API
  function playBossClip(clipKey, onEnded) {
    stopVoice();
    const myToken = activePlayToken;
    activeHasCallback = Boolean(onEnded);
    isPlaybackPending = true;
    const url = withAssetVer(resolveProfileAudioUrl(`audio/${clipKey}.mp3`));

    let done = false;
    const finish = () => {
      if (done || myToken !== activePlayToken) return;
      done = true;
      activeHasCallback = false;
      isPlaybackPending = false;
      if (activeSafetyTimer) {
        clearTimeout(activeSafetyTimer);
        activeSafetyTimer = null;
      }
      if (onEnded) onEnded();
    };

    activeSafetyTimer = setTimeout(finish, 26000);

    playViaWebAudio(url, 1.0, myToken, finish).then((playedOk) => {
      if (playedOk || done || myToken !== activePlayToken) {
        return;
      }
      voiceEl.muted = false;
      setVoicePitch(1.0, true);
      voiceEl.onplaying = () => {
        if (myToken !== activePlayToken || done) return;
        if (Number.isFinite(voiceEl.duration) && voiceEl.duration > 0) {
          const remainMs = Math.ceil(Math.max(0, voiceEl.duration - voiceEl.currentTime) * 1000) + 2200;
          if (activeSafetyTimer) clearTimeout(activeSafetyTimer);
          activeSafetyTimer = setTimeout(finish, Math.max(3000, remainMs));
        }
      };
      voiceEl.onended = finish;
      voiceEl.onerror = finish;
      voiceEl.src = url;
      try { voiceEl.load(); } catch (_) {}

      const p = voiceEl.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          htmlAudioUnlocked = true;
        }).catch(() => {
          if (myToken === activePlayToken) finish();
        });
      }
    });
  }

  const recentPoolChoices = {};
  function pickNonRepeating(poolKey, items) {
    if (!items || items.length === 0) return "";
    if (items.length === 1) return items[0];
    const history = recentPoolChoices[poolKey] || [];
    const maxRecent = Math.min(3, items.length - 1);
    const blocked = history.slice(-maxRecent);
    const candidates = items.filter((x) => !blocked.includes(x));
    const pool = candidates.length > 0 ? candidates : items;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    recentPoolChoices[poolKey] = [...blocked, chosen].slice(-maxRecent);
    return chosen;
  }

  function pickGuidanceClipUrl(poolKey, baseKey) {
    const suffix = pickNonRepeating(poolKey, ["", "_v2", "_v3"]);
    return `audio/${baseKey}${suffix}.mp3`;
  }

  function getChildName() {
    return window.GAME_PROFILE ? window.GAME_PROFILE.getChildName() : "Dũng";
  }

  function playDefendPrompt(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    const name = getChildName();
    playUrl(
      pickGuidanceClipUrl(`defend_${letterId}`, `defend_${letterId}`),
      letter ? `Hãy nhấn chữ ${letter.phonetic} đi ${name}!` : `Hãy nhấn đúng chữ cái đi ${name}!`,
      onEnded,
      false
    );
  }

  function playLetterIntro(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    if (parentVoiceCache[letterId]) {
      playUrl(parentVoiceCache[letterId], letter ? letter.word : "", onEnded, true);
      return;
    }
    playUrl(
      pickGuidanceClipUrl(`intro_${letterId}`, `${letterId}_intro`),
      letter ? `Chữ ${letter.phonetic}, ${letter.word}` : "",
      onEnded,
      true
    );
  }

  function playLetterShort(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    playUrl(`audio/${letterId}_short.mp3`, letter ? letter.phonetic : "", onEnded, false);
  }

  function playLetterFind(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    const name = getChildName();
    playUrl(
      pickGuidanceClipUrl(`find_${letterId}`, `${letterId}_find`),
      letter ? `${name} hãy chọn chữ ${letter.phonetic}` : "",
      onEnded,
      true
    );
  }

  function playLetterSpeak(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    const name = getChildName();
    playUrl(
      pickGuidanceClipUrl(`speak_${letterId}`, `${letterId}_speak`),
      letter ? `${name} đọc to chữ ${letter.phonetic}` : "",
      onEnded,
      true
    );
  }

  function playLetterTrace(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    const name = getChildName();
    playUrl(
      pickGuidanceClipUrl(`trace_${letterId}`, `${letterId}_trace`),
      letter ? `${name} viết chữ ${letter.phonetic}` : "",
      onEnded,
      true
    );
  }

  function playLetterWrong(clickedId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[clickedId];
    playUrl(`audio/${clickedId}_wrong.mp3`, letter ? `Tớ là chữ ${letter.phonetic}` : "", onEnded, false);
  }

  const PRAISE_POOL_24 = Array.from({ length: 24 }, (_, i) => `sys_praise_${i + 1}`);
  const VOICE_PRAISE_POOL = [
    "sys_praise_voice",
    ...Array.from({ length: 9 }, (_, i) => `sys_praise_voice_${i + 2}`)
  ];
  const TRACE_PRAISE_POOL = Array.from({ length: 10 }, (_, i) => `trace_praise_${i + 1}`);
  const DEFEND_OK_POOL = [
    "defend_block_ok",
    ...Array.from({ length: 6 }, (_, i) => `defend_block_ok_${i + 2}`)
  ];
  const DEFEND_FAIL_POOL = [
    "defend_fail",
    ...Array.from({ length: 4 }, (_, i) => `defend_fail_${i + 2}`)
  ];
  const WELCOME_POOL = [
    "sys_welcome",
    ...Array.from({ length: 4 }, (_, i) => `sys_welcome_${i + 2}`)
  ];

  function playRandomPraise(onEnded) {
    playClip(pickNonRepeating("praise", PRAISE_POOL_24), onEnded, false);
  }

  function playRandomVoicePraise(onEnded) {
    playClip(pickNonRepeating("voice_praise", VOICE_PRAISE_POOL), onEnded, false);
  }

  function playRandomTracePraise(onEnded) {
    playClip(pickNonRepeating("trace_praise", TRACE_PRAISE_POOL), onEnded, false);
  }

  function playRandomDefendOk(onEnded) {
    playClip(pickNonRepeating("defend_ok", DEFEND_OK_POOL), onEnded, false);
  }

  function playRandomDefendFail(onEnded) {
    playClip(pickNonRepeating("defend_fail", DEFEND_FAIL_POOL), onEnded, false);
  }

  function playRandomRetry(kind, onEnded) {
    const map = {
      trace_retry: ["trace_retry", "trace_retry_2", "trace_retry_3"],
      catch_retry: ["catch_retry", "catch_retry_2", "catch_retry_3"],
      speak_retry: ["speak_retry", "speak_retry_2", "speak_retry_3"]
    };
    const pool = map[kind] || [kind];
    playClip(pickNonRepeating(kind, pool), onEnded, false);
  }

  function replayLast() {
    // TUYỆT ĐỐI KHÔNG cắt ngang câu thoại chuyển bước / thoại Boss đang có callback chờ chuyển cảnh!
    if (activeHasCallback) return;
    const now = performance.now();
    if (now - lastReplayTs < 420) return;
    lastReplayTs = now;

    if (lastActionReplay) {
      lastActionReplay();
    } else {
      playClip(pickNonRepeating("welcome", WELCOME_POOL), null, false);
    }
  }

  function playWelcome(onEnded) {
    playClip(pickNonRepeating("welcome", WELCOME_POOL), onEnded, true);
  }

  function requestInitialWelcome() {
    pendingWelcomeOnFirstTouch = true;
    playWelcome();
  }

  loadAllParentVoices();

  return {
    sfxPop,
    sfxStar,
    sfxWin,
    sfxGentleNudge,
    sfxJump,
    sfxTimeFreeze,
    sfxAttack,
    sfxPowerUp,
    sfxCompanion,
    stopVoice,
    resetOutputRoute,
    unlockNow: unlockAudioForIOS,
    isAudioUnlocked: () => Boolean(webAudioUnlocked || htmlAudioUnlocked),
    isSafariBrowser: () => isSafariBrowser,
    prefetchRawAudio,
    playWelcome,
    requestInitialWelcome,
    isCallbackActive: () => activeHasCallback,
    isVoicePlaying: () => isPlaybackPending || Boolean(activeBufferSource) || (!voiceEl.paused && !voiceEl.ended),
    playClip,
    playBossClip,
    playDefendPrompt,
    playUrl,
    playLetterIntro,
    playLetterShort,
    playLetterFind,
    playLetterSpeak,
    playLetterTrace,
    playLetterWrong,
    playRandomPraise,
    playRandomVoicePraise,
    playRandomTracePraise,
    playRandomDefendOk,
    playRandomDefendFail,
    playRandomRetry,
    replayLast,
    saveParentVoice,
    removeParentVoice,
    hasParentVoice
  };
})();
