// Bộ xử lý âm thanh chuẩn Miền Bắc + Hiệu ứng âm thanh vui nhộn + Lưu giọng thu âm Bố/Mẹ (IndexedDB)

window.GAME_AUDIO = (function () {
  let audioCtx = null;
  let lastActionReplay = null;
  const parentVoiceCache = {}; // letterId -> ObjectURL

  // Kênh phát giọng nói dùng chung 1 thẻ <audio> duy nhất để vượt cơ chế chặn autoplay của iPad/iOS Safari!
  const voiceEl = new Audio();
  voiceEl.preload = "auto";
  voiceEl.playsInline = true;
  voiceEl.setAttribute("playsinline", "");
  voiceEl.setAttribute("webkit-playsinline", "");

  let voiceUnlocked = false;
  let activePlayToken = 0;
  let activeSafetyTimer = null;

  const SILENT_WAV = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

  function unlockAudioForIOS() {
    ensureCtx();
    if (voiceUnlocked) return;
    // Nếu đang có clip thật đang phát thì coi như đã mở khóa
    if (!voiceEl.paused && voiceEl.src && voiceEl.src !== SILENT_WAV) {
      voiceUnlocked = true;
      return;
    }
    const unlockToken = activePlayToken;
    try {
      voiceEl.muted = true;
      voiceEl.src = SILENT_WAV;
      const p = voiceEl.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          voiceUnlocked = true;
          if (activePlayToken === unlockToken) {
            voiceEl.pause();
            voiceEl.currentTime = 0;
            voiceEl.muted = false;
          }
        }).catch(() => {
          if (activePlayToken === unlockToken) {
            voiceEl.muted = false;
          }
        });
      } else {
        voiceEl.muted = false;
        voiceUnlocked = true;
      }
    } catch (_) {
      voiceEl.muted = false;
    }
  }

  // Mở khóa âm thanh ngay ở cú chạm/click đầu tiên trên iPad, iPhone, Laptop
  ["touchstart", "pointerdown", "click", "keydown"].forEach((evt) => {
    window.addEventListener(evt, unlockAudioForIOS, { capture: true, passive: true });
  });

  function ensureCtx() {
    if (!audioCtx || audioCtx.state === "closed") {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Khôi phục loa ngoài (Loudspeaker) trên iPadOS/iOS Safari ngay sau khi đóng Micro!
  function resetOutputRoute() {
    try {
      if (navigator.audioSession && "type" in navigator.audioSession) {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {}
    if (audioCtx) {
      try { audioCtx.close(); } catch (_) {}
      audioCtx = null;
    }
  }

  // ================= HIỆU ỨNG ÂM THANH VUI NHỘN (WEB AUDIO SYNTH) =================
  function playTone(freq, duration, type = "sine", vol = 0.18, delay = 0) {
    const ctx = ensureCtx();
    if (!ctx) return;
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
  }

  function sfxPop() {
    playTone(520, 0.11, "triangle", 0.22, 0);
    playTone(780, 0.13, "sine", 0.2, 0.05);
  }

  function sfxStar(stepIndex = 0) {
    const scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
    const f = scale[stepIndex % scale.length];
    playTone(f, 0.18, "triangle", 0.22, 0);
  }

  function sfxWin() {
    playTone(523.25, 0.14, "triangle", 0.2, 0);
    playTone(659.25, 0.14, "triangle", 0.2, 0.11);
    playTone(783.99, 0.16, "triangle", 0.22, 0.22);
    playTone(1046.5, 0.35, "sine", 0.25, 0.34);
  }

  function sfxGentleNudge() {
    // Âm gỗ ấm áp nhẹ nhàng, tuyệt đối không phát tiếng báo lỗi chói tai làm bé sợ sai
    playTone(330, 0.14, "sine", 0.16, 0);
    playTone(294, 0.16, "sine", 0.14, 0.1);
  }

  function sfxJump() {
    playTone(340, 0.08, "sine", 0.16, 0);
    playTone(540, 0.12, "triangle", 0.18, 0.05);
  }

  function sfxTimeFreeze() {
    playTone(720, 0.12, "sine", 0.18, 0);
    playTone(480, 0.16, "sine", 0.18, 0.08);
    playTone(310, 0.28, "triangle", 0.2, 0.16);
  }

  function sfxAttack(tier = 1) {
    playTone(220 + tier * 60, 0.12, "sawtooth", 0.16, 0);
    playTone(620 + tier * 80, 0.22, "triangle", 0.22, 0.06);
    playTone(150, 0.28, "sine", 0.24, 0.14);
  }

  function sfxPowerUp() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      playTone(f, 0.16, "triangle", 0.22, i * 0.08);
    });
  }

  function sfxCompanion(compId) {
    if (compId === "firetruck") {
      playTone(660, 0.16, "triangle", 0.16, 0);
      playTone(880, 0.18, "triangle", 0.16, 0.15);
    } else if (compId === "dino") {
      playTone(220, 0.18, "sawtooth", 0.1, 0);
      playTone(330, 0.2, "triangle", 0.16, 0.12);
    } else {
      playTone(740, 0.1, "sine", 0.16, 0);
      playTone(980, 0.12, "sine", 0.16, 0.09);
      playTone(1240, 0.16, "sine", 0.16, 0.18);
    }
  }

  // ================= INDEXED-DB LƯU GIỌNG BỐ/MẸ =================
  const DB_NAME = "DungAlphabetVoicesDB";
  const STORE_NAME = "parentVoices";

  function openVoiceDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadAllParentVoices() {
    try {
      const db = await openVoiceDB();
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const keysReq = store.getAllKeys();
      keysReq.onsuccess = () => {
        (keysReq.result || []).forEach((k) => {
          const getReq = store.get(k);
          getReq.onsuccess = () => {
            if (getReq.result instanceof Blob) {
              if (parentVoiceCache[k]) URL.revokeObjectURL(parentVoiceCache[k]);
              parentVoiceCache[k] = URL.createObjectURL(getReq.result);
            }
          };
        });
      };
    } catch (e) {
      console.warn("IndexedDB voice load skipped:", e);
    }
  }

  async function saveParentVoice(letterId, blob) {
    const db = await openVoiceDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put(blob, letterId);
      tx.oncomplete = () => {
        if (parentVoiceCache[letterId]) URL.revokeObjectURL(parentVoiceCache[letterId]);
        parentVoiceCache[letterId] = URL.createObjectURL(blob);
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    });
  }

  async function removeParentVoice(letterId) {
    const db = await openVoiceDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(letterId);
      tx.oncomplete = () => {
        if (parentVoiceCache[letterId]) {
          URL.revokeObjectURL(parentVoiceCache[letterId]);
          delete parentVoiceCache[letterId];
        }
        resolve();
      };
    });
  }

  function hasParentVoice(letterId) {
    return Boolean(parentVoiceCache[letterId]);
  }

  // ================= PHÁT FILE ÂM THANH CHUẨN MIỀN BẮC =================
  function stopVoice() {
    activePlayToken += 1;
    if (activeSafetyTimer) {
      clearTimeout(activeSafetyTimer);
      activeSafetyTimer = null;
    }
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
    if (saveReplay) {
      lastActionReplay = () => playUrl(url, fallbackText, null, false);
    }

    let done = false;
    const finish = () => {
      if (done || myToken !== activePlayToken) return;
      done = true;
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

    voiceEl.muted = false;
    setVoicePitch(1.0, true);
    voiceEl.onended = finish;
    voiceEl.onerror = runFallback;
    voiceEl.src = url;
    try { voiceEl.load(); } catch (_) {}

    const p = voiceEl.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        voiceUnlocked = true;
      }).catch(() => {
        if (myToken === activePlayToken) finish();
      });
    }
  }

  function playClip(clipKey, onEnded, saveReplay = true) {
    playUrl(`audio/${clipKey}.mp3`, "", onEnded, saveReplay);
  }

  // Phát giọng Quái Vật hùng hồn (trầm uy lực ~1 cung nhưng vẫn giữ độ tự nhiên diễn cảm!)
  function playBossClip(clipKey, onEnded) {
    stopVoice();
    const myToken = activePlayToken;
    const url = `audio/${clipKey}.mp3`;

    let done = false;
    const finish = () => {
      if (done || myToken !== activePlayToken) return;
      done = true;
      if (activeSafetyTimer) {
        clearTimeout(activeSafetyTimer);
        activeSafetyTimer = null;
      }
      if (onEnded) onEnded();
    };

    voiceEl.muted = false;
    setVoicePitch(0.93, false);
    voiceEl.onended = finish;
    voiceEl.onerror = finish;
    voiceEl.src = url;
    try { voiceEl.load(); } catch (_) {}

    // Dự phòng nếu mạng chậm hoặc treo audio quá 14 giây
    activeSafetyTimer = setTimeout(finish, 14000);

    const p = voiceEl.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        voiceUnlocked = true;
      }).catch(() => {
        if (myToken === activePlayToken) finish();
      });
    }
  }

  function playLetterIntro(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    if (parentVoiceCache[letterId]) {
      playUrl(parentVoiceCache[letterId], letter ? letter.word : "", onEnded, true);
      return;
    }
    playUrl(`audio/${letterId}_intro.mp3`, letter ? `Chữ ${letter.phonetic}, ${letter.word}` : "", onEnded, true);
  }

  function playLetterShort(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    playUrl(`audio/${letterId}_short.mp3`, letter ? letter.phonetic : "", onEnded, false);
  }

  function playLetterFind(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    playUrl(`audio/${letterId}_find.mp3`, letter ? `Dũng hãy chọn chữ ${letter.phonetic}` : "", onEnded, true);
  }

  function playLetterSpeak(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    playUrl(`audio/${letterId}_speak.mp3`, letter ? `Dũng đọc to chữ ${letter.phonetic}` : "", onEnded, true);
  }

  function playLetterTrace(letterId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[letterId];
    playUrl(`audio/${letterId}_trace.mp3`, letter ? `Dũng viết chữ ${letter.phonetic}` : "", onEnded, true);
  }

  function playLetterWrong(clickedId, onEnded) {
    const letter = window.GAME_DATA.LETTER_MAP[clickedId];
    playUrl(`audio/${clickedId}_wrong.mp3`, letter ? `Tớ là chữ ${letter.phonetic}` : "", onEnded, false);
  }

  function playRandomPraise(onEnded) {
    const idx = 1 + Math.floor(Math.random() * 4);
    playClip(`sys_praise_${idx}`, onEnded, false);
  }

  function replayLast() {
    if (lastActionReplay) {
      lastActionReplay();
    } else {
      playClip("sys_welcome", null, false);
    }
  }

  // Khởi tạo tải giọng bố mẹ nếu có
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
    playClip,
    playBossClip,
    playUrl,
    playLetterIntro,
    playLetterShort,
    playLetterFind,
    playLetterSpeak,
    playLetterTrace,
    playLetterWrong,
    playRandomPraise,
    replayLast,
    saveParentVoice,
    removeParentVoice,
    hasParentVoice
  };
})();
