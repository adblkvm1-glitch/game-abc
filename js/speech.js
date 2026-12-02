// Module "Còi Phép Thuật Giọng Nói" & Kiểm Tra Phát Âm Tiếng Việt Chính Xác (Miễn Phí 100%):
// - Chế độ thường (5 siêu nhân khác): đo năng lượng sóng âm Micro + thu phát lại giọng bé vui nhộn.
// - Chế độ kiểm tra chính xác (strictVerify = true cho Chiến Binh Rồng Sấm):
//   * Dùng Web Speech API miễn phí (SpeechRecognition / webkitSpeechRecognition, lang="vi-VN", maxAlternatives=5)
//   * So khớp chuẩn từ vựng & âm vị Bắc Bộ cho từng chữ trong 29 chữ cái (tách từ độc lập, KHÔNG chấm đúng nhầm chữ khác!)
//   * Nếu bé phát âm sai hoặc chưa rõ -> trả về onMismatch để nhắc bé nghe mẫu và phát âm lại!
//   * Tự động ngắt sạch phiên thu & gọi restoreLoudSpeakerForIOS() để iPad luôn phát loa ngoài to rõ!

window.GAME_SPEECH = (function () {
  let activeStream = null;
  let audioCtx = null;
  let analyser = null;
  let rafId = null;
  let recognition = null;
  let recorder = null;
  let recordedChunks = [];
  let strictTimer = null;
  let deliverTimer = null;
  let finalWrongTimer = null;
  let speechSessionToken = 0;
  let isRunning = false;

  const isIOSDevice =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafariBrowser =
    isIOSDevice ||
    /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);

  // Bảng từ khóa âm vị & từ mẫu chuẩn xác riêng cho từng chữ trong 29 chữ cái Tiếng Việt (tránh nhận nhầm sang chữ cái khác!)
  const STRICT_SPEECH_MAP = {
    o:  { tokens: ["o", "ò", "ó", "ỏ", "õ", "ọ", "oo", "ong"], phrases: ["chữ o", "âm o", "con ong"] },
    oo: { tokens: ["ô", "ồ", "ố", "ổ", "ỗ", "ộ"], phrases: ["chữ ô", "âm ô", "ô tô", "cái ô"] },
    ow: { tokens: ["ơ", "ờ", "ớ", "ở", "ỡ", "ợ"], phrases: ["chữ ơ", "âm ơ", "lá cờ", "quả bơ"] },
    a:  { tokens: ["a", "à", "á", "ả", "ã", "ạ", "aa"], phrases: ["chữ a", "âm a", "ca nô"] },
    aw: { tokens: ["ă", "á", "ắ", "ằ", "ẳ", "ẵ", "ặ", "trăng", "ăn"], phrases: ["chữ á", "chữ ă", "mặt trăng"] },
    aa: { tokens: ["â", "ớ", "ấ", "ầ", "ẩ", "ẫ", "ậ", "cẩu", "gấu", "ấm"], phrases: ["chữ ớ", "chữ â", "cần cẩu"] },
    e:  { tokens: ["e", "è", "é", "ẻ", "ẽ", "ẹ"], phrases: ["chữ e", "âm e", "xe lu"] },
    ee: { tokens: ["ê", "ề", "ế", "ể", "ễ", "ệ", "ếch"], phrases: ["chữ ê", "âm ê", "con ếch"] },
    i:  { tokens: ["i", "ì", "í", "ỉ", "ĩ", "ị", "y", "bi"], phrases: ["chữ i", "i ngắn", "viên bi"] },
    u:  { tokens: ["u", "ù", "ú", "ủ", "ũ", "ụ"], phrases: ["chữ u", "âm u", "mũ cứu hỏa", "xe lu"] },
    uw: { tokens: ["ư", "ừ", "ứ", "ử", "ữ", "ự"], phrases: ["chữ ư", "âm ư", "sư tử"] },
    b:  { tokens: ["b", "bờ", "bơ", "bê", "bóng"], phrases: ["chữ b", "chữ bờ", "quả bóng"] },
    c:  { tokens: ["c", "cờ", "cơ", "cê", "kờ", "cua"], phrases: ["chữ c", "chữ cờ", "con cua"] },
    d:  { tokens: ["d", "dờ", "giờ", "dơ", "giơ", "dê", "dưa", "dũng", "duy"], phrases: ["chữ d", "chữ dờ", "dưa hấu"] },
    dd: { tokens: ["đ", "đờ", "đơ", "đê"], phrases: ["chữ đ", "chữ đờ", "đầu kéo", "xe đầu kéo"] },
    m:  { tokens: ["m", "mờ", "mơ"], phrases: ["chữ m", "chữ mờ", "em mờ", "máy xúc"] },
    n:  { tokens: ["n", "nờ", "nơ", "nai"], phrases: ["chữ n", "chữ nờ", "en nờ", "con nai"] },
    l:  { tokens: ["l", "lờ", "lơ", "lính"], phrases: ["chữ l", "chữ lờ", "e lờ", "lính cứu hỏa"] },
    t:  { tokens: ["t", "tờ", "tơ", "tê"], phrases: ["chữ t", "chữ tờ", "tên lửa"] },
    h:  { tokens: ["h", "hờ", "hơ", "hát"], phrases: ["chữ h", "chữ hờ", "hà mã"] },
    v:  { tokens: ["v", "vờ", "vơ", "vê", "voi"], phrases: ["chữ v", "chữ vờ", "con voi"] },
    k:  { tokens: ["k", "ca", "ka", "kéo"], phrases: ["chữ k", "chữ ca", "cái kéo"] },
    g:  { tokens: ["g", "gờ", "gơ", "ghờ", "gấu"], phrases: ["chữ g", "chữ gờ", "con gấu"] },
    p:  { tokens: ["p", "pờ", "pơ", "pê", "pin"], phrases: ["chữ p", "chữ pờ", "đèn pin"] },
    q:  { tokens: ["q", "cu", "cù", "cú", "củ", "cũ", "cụ", "ku", "qu", "quy", "qui"], phrases: ["chữ cu", "âm cu", "chữ quy", "quả cam"] },
    r:  { tokens: ["r", "rờ", "rơ", "robot"], phrases: ["chữ r", "chữ rờ", "e rờ", "rô bốt", "rô-bốt"] },
    s:  { tokens: ["s", "sờ", "xờ", "sơ", "xơ", "sao"], phrases: ["chữ s", "chữ sờ", "ét sờ", "ngôi sao"] },
    x:  { tokens: ["x", "xờ", "sờ", "xơ", "sơ", "xe"], phrases: ["chữ x", "chữ xờ", "ích xì", "xe cứu hỏa"] },
    y:  { tokens: ["y", "i", "ì", "í", "yến"], phrases: ["chữ y", "i dài", "y dài", "chim yến", "y tá"] }
  };

  function normalizeViText(raw) {
    return String(raw || "")
      .toLowerCase()
      .replace(/[.,!?;:"'()\[\]{}\-_/\\]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function isStrictPronunciationMatch(letter, candidateTexts) {
    if (!letter) return false;
    const rule = STRICT_SPEECH_MAP[letter.id] || {
      tokens: [letter.lower, letter.phonetic],
      phrases: [letter.word]
    };

    for (const raw of candidateTexts) {
      const norm = normalizeViText(raw);
      if (!norm) continue;
      // 1. Khớp cụm từ chuẩn (ví dụ: "chữ bờ", "con ong", "mặt trăng")
      if (rule.phrases.some((ph) => norm.includes(normalizeViText(ph)))) {
        return true;
      }
      // 2. Khớp chính xác từ đơn độc lập (tránh lỗi chữ "a" khớp nhầm từ "con gà" hay "ông bà"!)
      const words = norm.split(" ");
      if (words.length <= 3 && words.some((w) => rule.tokens.includes(w))) {
        return true;
      }
    }
    return false;
  }

  function setAudioSessionType(mode) {
    try {
      if (navigator.audioSession && "type" in navigator.audioSession) {
        navigator.audioSession.type = mode;
      }
    } catch (_) {}
  }

  function restoreLoudSpeakerForIOS() {
    setAudioSessionType("playback");
    if (window.GAME_AUDIO && window.GAME_AUDIO.resetOutputRoute) {
      window.GAME_AUDIO.resetOutputRoute();
    }
  }

  setAudioSessionType("playback");

  function stopAll() {
    const hadActiveMic = Boolean(isRunning || activeStream || recognition || recorder || audioCtx);
    speechSessionToken += 1;
    isRunning = false;
    if (strictTimer) {
      clearTimeout(strictTimer);
      strictTimer = null;
    }
    if (deliverTimer) {
      clearTimeout(deliverTimer);
      deliverTimer = null;
    }
    if (finalWrongTimer) {
      clearTimeout(finalWrongTimer);
      finalWrongTimer = null;
    }
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (recognition) {
      try {
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        recognition.abort();
      } catch (_) {}
      recognition = null;
    }
    if (recorder && recorder.state !== "inactive") {
      try { recorder.stop(); } catch (_) {}
    }
    recorder = null;
    if (activeStream) {
      activeStream.getTracks().forEach((t) => {
        try { t.enabled = false; t.stop(); } catch (_) {}
      });
      activeStream = null;
    }
    if (audioCtx) {
      try { audioCtx.close(); } catch (_) {}
      audioCtx = null;
    }
    // CHỈ reset đường xuất âm thanh khi thực sự vừa đóng phần cứng Micro (tránh ngắt tiếng hướng dẫn đang phát khi chuyển bước!)
    if (hadActiveMic) {
      restoreLoudSpeakerForIOS();
    }
  }

  async function startVoiceMagic({
    letter,
    strictVerify = false,
    onEnergy,
    onTranscript,
    onModeFallback,
    onSuccess,
    onMismatch,
    onError
  }) {
    stopAll();
    const mySpeechToken = ++speechSessionToken;
    isRunning = true;
    recordedChunks = [];
    let energyProgress = 0;
    let speechMatched = false;
    let finished = false;
    let heardCandidates = [];
    let lastDisplayTranscript = "";

    // Tạo & resume AudioContext ĐỒNG BỘ ngay trong cử chỉ chạm (trước mọi await) để Safari không khóa AnalyserNode!
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        audioCtx = new AC();
        if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
          audioCtx.resume().catch(() => {});
        }
        const sb = audioCtx.createBuffer(1, 1, 22050);
        const ss = audioCtx.createBufferSource();
        ss.buffer = sb;
        ss.connect(audioCtx.destination);
        ss.start(0);
      }
    } catch (_) {}

    function cleanupHardwareAndDeliver(cb) {
      if (strictTimer) {
        clearTimeout(strictTimer);
        strictTimer = null;
      }
      if (deliverTimer) {
        clearTimeout(deliverTimer);
        deliverTimer = null;
      }
      if (finalWrongTimer) {
        clearTimeout(finalWrongTimer);
        finalWrongTimer = null;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (recognition) {
        try {
          recognition.onresult = null;
          recognition.onerror = null;
          recognition.onend = null;
          recognition.abort();
        } catch (_) {}
        recognition = null;
      }
      if (activeStream) {
        activeStream.getTracks().forEach((t) => {
          try { t.enabled = false; t.stop(); } catch (_) {}
        });
        activeStream = null;
      }
      if (audioCtx) {
        try { audioCtx.close(); } catch (_) {}
        audioCtx = null;
      }
      restoreLoudSpeakerForIOS();
      deliverTimer = setTimeout(() => {
        deliverTimer = null;
        if (mySpeechToken !== speechSessionToken) return;
        restoreLoudSpeakerForIOS();
        cb();
      }, isIOSDevice ? 360 : 120);
    }

    function triggerWin(reasonText) {
      if (finished || !isRunning) return;
      finished = true;
      isRunning = false;

      if (recorder && recorder.state === "recording") {
        let delivered = false;
        const deliverRecorded = (url) => {
          if (delivered) return;
          delivered = true;
          cleanupHardwareAndDeliver(() => onSuccess({ reasonText, childVoiceUrl: url, transcript: lastDisplayTranscript }));
        };
        const recFallbackTimer = setTimeout(() => deliverRecorded(null), 400);
        recorder.onstop = () => {
          clearTimeout(recFallbackTimer);
          let url = null;
          if (recordedChunks.length > 0) {
            const mime =
              recorder.mimeType ||
              (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/mp4")
                ? "audio/mp4"
                : "audio/webm");
            const blob = new Blob(recordedChunks, { type: mime });
            url = URL.createObjectURL(blob);
          }
          deliverRecorded(url);
        };
        try {
          recorder.stop();
        } catch (_) {
          clearTimeout(recFallbackTimer);
          deliverRecorded(null);
        }
      } else {
        cleanupHardwareAndDeliver(() => onSuccess({ reasonText, childVoiceUrl: null, transcript: lastDisplayTranscript }));
      }
    }

    function triggerMismatch(reason) {
      if (finished || !isRunning) return;
      finished = true;
      isRunning = false;
      if (recorder && recorder.state === "recording") {
        try { recorder.stop(); } catch (_) {}
      }
      recorder = null;
      cleanupHardwareAndDeliver(() => {
        if (onMismatch) onMismatch({ transcript: lastDisplayTranscript, reason });
      });
    }

    // ================= CHẾ ĐỘ 2: ĐO SÓNG ÂM MICRO TRỰC TIẾP (DÙNG CHO 5 SIÊU NHÂN & FALLBACK MƯỢT TRÊN SAFARI) =================
    async function runAcousticMicScoring() {
      if (finished || !isRunning || mySpeechToken !== speechSessionToken) return;
      try {
        if (isIOSDevice || isSafariBrowser) {
          setAudioSessionType("play-and-record");
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("getUserMedia_unavailable");
        }
        const audioConstraints = isSafariBrowser
          ? true
          : { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

        const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
        if (!isRunning || finished || mySpeechToken !== speechSessionToken) {
          stream.getTracks().forEach((t) => {
            try { t.stop(); } catch (_) {}
          });
          restoreLoudSpeakerForIOS();
          return;
        }
        activeStream = stream;

        if (window.MediaRecorder) {
          try {
            recorder = new MediaRecorder(stream);
            recorder.ondataavailable = (e) => {
              if (e.data && e.data.size > 0) recordedChunks.push(e.data);
            };
            recorder.start();
          } catch (_) {
            recorder = null;
          }
        }

        const AC = window.AudioContext || window.webkitAudioContext;
        if (!audioCtx || audioCtx.state === "closed") {
          audioCtx = new AC();
        }
        if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
          try { await audioCtx.resume(); } catch (_) {}
        }
        const source = audioCtx.createMediaStreamSource(stream);
        analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.45;
        const silentSink = audioCtx.createGain();
        silentSink.gain.value = 0;
        source.connect(analyser);
        analyser.connect(silentSink);
        silentSink.connect(audioCtx.destination);

        const freqArr = new Uint8Array(analyser.frequencyBinCount);
        const timeArr = new Uint8Array(analyser.fftSize);

        let voicedFrames = 0;
        let noiseFrames = 0;

        function tickVolume() {
          if (!isRunning || finished || mySpeechToken !== speechSessionToken) return;
          analyser.getByteFrequencyData(freqArr);
          analyser.getByteTimeDomainData(timeArr);

          let voiceSum = 0;
          let highNoiseSum = 0;
          // Dải tần giọng nói trẻ em (~200Hz - 3200Hz) so với tiếng xì cao (>4000Hz)
          for (let i = 2; i < 36; i++) voiceSum += freqArr[i];
          for (let i = 52; i < 100; i++) highNoiseSum += freqArr[i];
          const voiceAvg = voiceSum / 34;
          const highAvg = highNoiseSum / 48;

          let sumSq = 0;
          for (let i = 0; i < timeArr.length; i++) {
            const norm = (timeArr[i] - 128) / 128;
            sumSq += norm * norm;
          }
          const rmsNorm = Math.sqrt(sumSq / timeArr.length) * 100;
          const voiceLevel = Math.max(voiceAvg, rmsNorm * 2.2);

          const threshold = isSafariBrowser ? 14 : 22;
          const isVoiceLike = !strictVerify || isSafariBrowser || voiceAvg > highAvg * 1.35 || rmsNorm * 2.2 > threshold;
          if (voiceLevel > threshold && isVoiceLike) {
            voicedFrames += 1;
            const boost = Math.min(4.2, (voiceLevel - (threshold - 4)) / 10);
            energyProgress = Math.min(100, energyProgress + boost);
          } else {
            if (strictVerify && !isSafariBrowser && highAvg > threshold) noiseFrames += 1;
            energyProgress = Math.max(0, energyProgress - 0.25);
          }

          if (onEnergy) onEnergy(Math.round(energyProgress), voiceLevel);

          if (strictVerify && !isSafariBrowser && noiseFrames > 28 && voicedFrames < 10) {
            triggerMismatch("noise_detected");
            return;
          }

          if (energyProgress >= 100 || speechMatched) {
            triggerWin(speechMatched ? "Phát âm chuẩn xác!" : "Giọng đọc to khỏe tuyệt vời!");
            return;
          }
          rafId = requestAnimationFrame(tickVolume);
        }
        rafId = requestAnimationFrame(tickVolume);

        if (strictVerify) {
          if (strictTimer) clearTimeout(strictTimer);
          strictTimer = setTimeout(() => {
            if (!finished && isRunning && mySpeechToken === speechSessionToken) {
              triggerMismatch("timeout");
            }
          }, isSafariBrowser ? 6500 : 5200);
        }
      } catch (err) {
        stopAll();
        if (onError) onError(err);
      }
    }

    // ================= CHẾ ĐỘ 1: KIỂM TRA PHÁT ÂM TIẾNG VIỆT CHÍNH XÁC (DÀNH CHO CHIẾN BINH RỒNG SẤM) =================
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (strictVerify && SR) {
      let fallbackTriggered = false;
      const srStartedAt = performance.now();
      let srHeardAnyResult = false;

      function fallbackToAcoustic(reason) {
        if (fallbackTriggered || finished || !isRunning || mySpeechToken !== speechSessionToken) return;
        fallbackTriggered = true;
        if (strictTimer) {
          clearTimeout(strictTimer);
          strictTimer = null;
        }
        if (finalWrongTimer) {
          clearTimeout(finalWrongTimer);
          finalWrongTimer = null;
        }
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (recognition) {
          try {
            recognition.onresult = null;
            recognition.onerror = null;
            recognition.onend = null;
            recognition.abort();
          } catch (_) {}
          recognition = null;
        }
        if (onModeFallback) {
          try { onModeFallback(reason); } catch (_) {}
        }
        runAcousticMicScoring();
      }

      try {
        // Trên mọi Safari (iPhone / iPad / macOS): KHÔNG mở getUserMedia song song với SpeechRecognition để tránh xung đột phần cứng Mic!
        if (!isSafariBrowser && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({
              audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
            });
            if (!isRunning || finished || fallbackTriggered) {
              stream.getTracks().forEach((t) => t.stop());
              return;
            }
            activeStream = stream;
            if (!audioCtx || audioCtx.state === "closed") {
              const AC = window.AudioContext || window.webkitAudioContext;
              audioCtx = new AC();
            }
            const src = audioCtx.createMediaStreamSource(stream);
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 256;
            src.connect(analyser);
            const arr = new Uint8Array(analyser.frequencyBinCount);
            const tickBar = () => {
              if (!isRunning || finished || fallbackTriggered) return;
              analyser.getByteFrequencyData(arr);
              let s = 0;
              for (let i = 2; i < 40; i++) s += arr[i];
              const avg = s / 38;
              const pct = Math.min(92, Math.round((avg / 55) * 100));
              if (onEnergy) onEnergy(pct, avg);
              rafId = requestAnimationFrame(tickBar);
            };
            rafId = requestAnimationFrame(tickBar);
          } catch (_) {}
        } else if (isSafariBrowser) {
          // Hiển thị sóng nhịp thở nhẹ trên thanh năng lượng khi Safari đang khởi động nhận diện giọng nói
          let fakeTick = 0;
          const tickSafari = () => {
            if (!isRunning || finished || fallbackTriggered) return;
            fakeTick += 0.12;
            if (onEnergy) onEnergy(25 + Math.round(Math.abs(Math.sin(fakeTick)) * 35), 35);
            rafId = requestAnimationFrame(tickSafari);
          };
          rafId = requestAnimationFrame(tickSafari);
        }

        recognition = new SR();
        recognition.lang = "vi-VN";
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 5;

        let gotFinalWrong = false;

        recognition.onresult = (event) => {
          if (finished || !isRunning || fallbackTriggered) return;
          heardCandidates = [];
          let hasFinal = false;

          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            if (res.isFinal) hasFinal = true;
            for (let a = 0; a < res.length; a++) {
              const txt = (res[a].transcript || "").trim();
              if (txt) heardCandidates.push(txt);
            }
          }

          if (heardCandidates.length > 0) {
            srHeardAnyResult = true;
            lastDisplayTranscript = heardCandidates[0];
            if (onTranscript) onTranscript(lastDisplayTranscript);
          }

          if (isStrictPronunciationMatch(letter, heardCandidates)) {
            speechMatched = true;
            if (onEnergy) onEnergy(100, 90);
            triggerWin(`${window.GAME_PROFILE ? window.GAME_PROFILE.getChildName() : "Dũng"} phát âm chuẩn xác!`);
            return;
          }

          if (hasFinal && heardCandidates.length > 0) {
            gotFinalWrong = true;
            if (finalWrongTimer) clearTimeout(finalWrongTimer);
            finalWrongTimer = setTimeout(() => {
              finalWrongTimer = null;
              if (mySpeechToken === speechSessionToken && !speechMatched && !finished && isRunning && !fallbackTriggered) {
                triggerMismatch("wrong_word");
              }
            }, 350);
          }
        };

        recognition.onerror = (ev) => {
          if (finished || !isRunning || fallbackTriggered) return;
          const code = ev && ev.error ? ev.error : "";
          const safariFallbackCodes = new Set([
            "service-not-allowed",
            "audio-capture",
            "network",
            "aborted",
            "language-not-supported"
          ]);
          if (safariFallbackCodes.has(code) || (isSafariBrowser && code === "not-allowed")) {
            // Trên Safari (nhất là PWA hoặc máy tắt Siri/Dictation), tự động chuyển sang đo sóng âm Micro trực tiếp!
            fallbackToAcoustic(code || "sr_error");
            return;
          }
          if (code === "not-allowed") {
            stopAll();
            if (onError) onError(ev);
            return;
          }
          // no-speech hoặc không nhận diện được -> nhắc bé phát âm to rõ lại!
          triggerMismatch(code || "no_speech");
        };

        recognition.onend = () => {
          if (finished || !isRunning || fallbackTriggered) return;
          if (speechMatched) {
            triggerWin(`${window.GAME_PROFILE ? window.GAME_PROFILE.getChildName() : "Dũng"} phát âm chuẩn xác!`);
          } else if (isSafariBrowser && !srHeardAnyResult && performance.now() - srStartedAt < 900) {
            // Safari PWA/WebKit thường kết thúc ngay sau <900ms khi SpeechRecognition không khả dụng -> fallback sang Micro trực tiếp!
            fallbackToAcoustic("instant_end");
          } else if (gotFinalWrong || heardCandidates.length > 0) {
            triggerMismatch("wrong_word");
          } else {
            triggerMismatch("timeout");
          }
        };

        recognition.start();

        strictTimer = setTimeout(() => {
          if (!finished && isRunning && !fallbackTriggered) {
            if (isStrictPronunciationMatch(letter, heardCandidates)) {
              triggerWin(`${window.GAME_PROFILE ? window.GAME_PROFILE.getChildName() : "Dũng"} phát âm chuẩn xác!`);
            } else {
              triggerMismatch("timeout");
            }
          }
        }, isSafariBrowser ? 6500 : 5200);
        return;
      } catch (err) {
        fallbackToAcoustic((err && err.name) || "sr_start_throw");
        return;
      }
    }

    await runAcousticMicScoring();
  }

  return {
    startVoiceMagic,
    stopAll,
    restoreLoudSpeakerForIOS,
    isStrictPronunciationMatch,
    isSafariBrowser,
    isIOSDevice
  };
})();
