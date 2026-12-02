// Hệ thống Âm thanh Kép (AudioEngine) & 7 Hiệu Ứng Bếp Bánh Web Audio Synthesizer cho Tiệm Bánh Thỏ Kem
// - Lớp 1: Ưu tiên phát file giọng đọc AI Tiếng Việt chất lượng cao trong /audio_bakery/{id}.mp3 qua bộ khuếch đại iPad của window.GAME_AUDIO
// - Lớp 2: Tự động fallback sang window.speechSynthesis (lang='vi-VN', rate=0.9, pitch=1.15) nếu chưa có file mp3 hoặc khi Bố/Mẹ đặt tên riêng mới
// - Lớp 3: Web Audio API Synthesizer thuần tạo 7 hiệu ứng bếp bánh đáng yêu + hộp nhạc hát ru không cần file rời

window.BAKERY_AUDIO = (function () {
  let synthCtx = null;
  let talkStateListeners = [];
  let lastBakeryReplay = null;
  let lullabyTimer = null;

  function ensureSynthCtx() {
    if (!synthCtx || synthCtx.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) synthCtx = new AC();
    }
    if (synthCtx && (synthCtx.state === "suspended" || synthCtx.state === "interrupted")) {
      try {
        synthCtx.resume().catch(() => {});
      } catch (_) {}
    }
    return synthCtx;
  }

  // Mở khóa AudioContext ngay ở cú chạm đầu tiên của bé lên màn hình
  function unlockOnFirstGesture() {
    const ctx = ensureSynthCtx();
    if (ctx && ctx.state !== "running") {
      try {
        ctx.resume().catch(() => {});
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch (_) {}
    }
  }

  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    ["pointerdown", "touchstart", "touchend", "click"].forEach((evName) => {
      window.addEventListener(evName, unlockOnFirstGesture, { passive: true });
    });
  }

  function notifyTalking(isTalking) {
    talkStateListeners.forEach((fn) => {
      try {
        fn(Boolean(isTalking));
      } catch (_) {}
    });
  }

  function onTalkStateChange(listener) {
    if (typeof listener === "function") {
      talkStateListeners.push(listener);
    }
    return () => {
      talkStateListeners = talkStateListeners.filter((x) => x !== listener);
    };
  }

  function playTone(freq, startOffset, duration, type = "sine", peakGain = 0.16, slideToFreq = null) {
    const ctx = ensureSynthCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime + (startOffset || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + Math.min(0.025, duration * 0.25));
      gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch (_) {}
  }

  // 1. Tiếng bột nảy mềm mại (Boing)
  function sfxBoing() {
    const ctx = ensureSynthCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.11);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.24);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } catch (_) {}
  }

  // 2. Tiếng bắt kem lấp lánh tăng dần cao độ (Rising Chime)
  const PENTATONIC_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  function sfxFrostingChime(stepIndex = 0) {
    const idx = Math.max(0, Math.min(PENTATONIC_NOTES.length - 1, Number(stepIndex) || 0));
    const base = PENTATONIC_NOTES[idx];
    playTone(base, 0, 0.28, "triangle", 0.18);
    playTone(base * 2, 0.03, 0.22, "sine", 0.09);
  }

  // 3. Tiếng đội mũ / gắn trăng / thêm râu biến hình phép thuật (Magic Sparkle)
  function sfxMagicSparkle() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, i) => {
      playTone(f, i * 0.055, 0.32, "triangle", 0.15);
      playTone(f * 1.5, i * 0.055 + 0.02, 0.2, "sine", 0.07);
    });
  }

  // 4. Tiếng lò nướng bánh chín ấm áp (Warm Ding)
  function sfxOvenDing() {
    playTone(1046.5, 0, 0.85, "sine", 0.22);
    playTone(2093.0, 0.01, 0.55, "triangle", 0.1);
    playTone(1567.98, 0.08, 0.65, "sine", 0.1);
  }

  // 5. Tiếng bạn thú nhai bánh bắn tim hồng (Happy Munch)
  function sfxHappyMunch() {
    playTone(280, 0.0, 0.11, "sine", 0.18, 420);
    playTone(300, 0.16, 0.11, "sine", 0.18, 460);
    playTone(659.25, 0.34, 0.22, "triangle", 0.16);
    playTone(880.0, 0.44, 0.3, "triangle", 0.18);
  }

  // 6. Tiếng pháo giấy mở Hộp Quà Nơ Hồng (Fanfare)
  function sfxGiftFanfare() {
    const seq = [
      [523.25, 0.0, 0.16],
      [659.25, 0.12, 0.16],
      [783.99, 0.24, 0.18],
      [1046.5, 0.38, 0.5]
    ];
    seq.forEach(([f, t, d]) => {
      playTone(f, t, d, "triangle", 0.19);
      playTone(f * 0.5, t, d, "sine", 0.1);
    });
  }

  // 7. Tiếng chạm nhầm cười khúc khích nhẹ (Soft Pop — Zero Failure, không báo lỗi chói tai!)
  function sfxSoftPop() {
    playTone(390, 0.0, 0.1, "sine", 0.15, 510);
    playTone(460, 0.11, 0.12, "sine", 0.14, 580);
  }

  // Hộp nhạc hát ru dịu nhẹ khi đắp chăn cho Thỏ Kem ngủ
  function startLullaby() {
    stopLullaby();
    const melody = [659.25, 523.25, 587.33, 523.25, 659.25, 783.99, 659.25, 523.25];
    let step = 0;
    const tick = () => {
      const f = melody[step % melody.length];
      playTone(f, 0, 0.75, "sine", 0.07);
      playTone(f * 0.5, 0.02, 0.8, "triangle", 0.04);
      step += 1;
    };
    tick();
    lullabyTimer = setInterval(tick, 900);
  }

  function stopLullaby() {
    if (lullabyTimer) {
      clearInterval(lullabyTimer);
      lullabyTimer = null;
    }
  }

  function speakFallbackTTS(text, onEnded) {
    if (!text || typeof window === "undefined" || !window.speechSynthesis) {
      notifyTalking(false);
      if (onEnded) onEnded();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "vi-VN";
      u.rate = 0.9;
      u.pitch = 1.15;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        notifyTalking(false);
        if (onEnded) onEnded();
      };
      const safety = setTimeout(done, Math.max(3000, text.length * 120));
      u.onend = () => {
        clearTimeout(safety);
        done();
      };
      u.onerror = () => {
        clearTimeout(safety);
        done();
      };
      notifyTalking(true);
      window.speechSynthesis.speak(u);
    } catch (_) {
      notifyTalking(false);
      if (onEnded) onEnded();
    }
  }

  // Phát câu thoại chuẩn: ưu tiên /audio_bakery/{id}.mp3 -> tự động fallback SpeechSynthesis 'vi-VN'
  function playVoice(clipId, fallbackText, onEnded, opts = {}) {
    stopLullaby();
    const saveReplay = opts.saveReplay !== false;
    const forceCustomTTS = Boolean(opts.forceCustomTTS);

    if (saveReplay) {
      lastBakeryReplay = () => playVoice(clipId, fallbackText, null, { ...opts, saveReplay: false });
    }

    const doneCb = () => {
      notifyTalking(false);
      if (onEnded) onEnded();
    };

    if (forceCustomTTS || !clipId) {
      if (window.GAME_AUDIO && window.GAME_AUDIO.stopVoice) window.GAME_AUDIO.stopVoice();
      speakFallbackTTS(fallbackText, onEnded);
      return;
    }

    const mp3Url = `audio_bakery/${clipId}.mp3`;
    if (window.GAME_AUDIO && typeof window.GAME_AUDIO.playUrl === "function") {
      notifyTalking(true);
      window.GAME_AUDIO.playUrl(mp3Url, fallbackText || "", doneCb, saveReplay);
      return;
    }

    speakFallbackTTS(fallbackText, onEnded);
  }

  function replayLastVoice() {
    if (lastBakeryReplay) {
      lastBakeryReplay();
    } else if (window.GAME_AUDIO && window.GAME_AUDIO.replayLast) {
      window.GAME_AUDIO.replayLast();
    }
  }

  function stopAll() {
    stopLullaby();
    notifyTalking(false);
    if (window.GAME_AUDIO && window.GAME_AUDIO.stopVoice) {
      window.GAME_AUDIO.stopVoice();
    }
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
  }

  return {
    sfxBoing,
    sfxFrostingChime,
    sfxMagicSparkle,
    sfxOvenDing,
    sfxHappyMunch,
    sfxGiftFanfare,
    sfxSoftPop,
    startLullaby,
    stopLullaby,
    playVoice,
    replayLastVoice,
    stopAll,
    onTalkStateChange
  };
})();
