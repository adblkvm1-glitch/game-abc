// Module "Còi Phép Thuật Giọng Nói" cho Màn 3:
// Kết hợp đo năng lượng sóng âm Micro thật + Phát lại giọng bé Dũng + Tối ưu chống kẹt loa trong trên iPad/iPhone Safari!

window.GAME_SPEECH = (function () {
  let activeStream = null;
  let audioCtx = null;
  let analyser = null;
  let rafId = null;
  let recognition = null;
  let recorder = null;
  let recordedChunks = [];
  let isRunning = false;

  const isIOSDevice =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  function setAudioSessionType(mode) {
    try {
      if (navigator.audioSession && "type" in navigator.audioSession) {
        navigator.audioSession.type = mode;
      }
    } catch (_) {}
  }

  function restoreLoudSpeakerForIOS() {
    // Đưa iPadOS / iOS Safari ra khỏi chế độ VoiceChat (loa trong nhỏ) về lại chế độ phát nhạc loa ngoài to rõ!
    setAudioSessionType("playback");
    if (window.GAME_AUDIO && window.GAME_AUDIO.resetOutputRoute) {
      window.GAME_AUDIO.resetOutputRoute();
    }
  }

  // Khởi tạo sẵn chế độ loa ngoài ngay khi mở trang trên iPad/iPhone
  setAudioSessionType("playback");

  function stopAll() {
    isRunning = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (recognition) {
      try { recognition.abort(); } catch (_) {}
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
    restoreLoudSpeakerForIOS();
  }

  async function startVoiceMagic({ letter, onEnergy, onTranscript, onSuccess, onError }) {
    stopAll();
    isRunning = true;
    recordedChunks = [];
    let energyProgress = 0;
    let speechMatched = false;
    let finished = false;

    function triggerWin(reasonText) {
      if (finished || !isRunning) return;
      finished = true;
      isRunning = false;

      if (rafId) cancelAnimationFrame(rafId);
      if (recognition) {
        try { recognition.abort(); } catch (_) {}
        recognition = null;
      }

      const finalizeWithBlob = (childVoiceUrl) => {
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
        // Chuyển ngay về playback + reset AudioContext trên iPad, chờ 360ms cho iOS nhả hẳn phần cứng mic về loa ngoài!
        restoreLoudSpeakerForIOS();
        setTimeout(() => {
          restoreLoudSpeakerForIOS();
          onSuccess({ reasonText, childVoiceUrl });
        }, isIOSDevice ? 380 : 140);
      };

      if (recorder && recorder.state === "recording") {
        recorder.onstop = () => {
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
          finalizeWithBlob(url);
        };
        try {
          recorder.stop();
        } catch (_) {
          finalizeWithBlob(null);
        }
      } else {
        finalizeWithBlob(null);
      }
    }

    try {
      // QUAN TRỌNG TRÊN iPad/iPhone:
      // Đặt echoCancellation: false giúp iOS KHÔNG kích hoạt AVAudioSessionModeVoiceChat (chế độ gọi thoại loa trong nhỏ xíu)!
      if (isIOSDevice) {
        setAudioSessionType("play-and-record");
      }
      const audioConstraints = isIOSDevice
        ? {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
          }
        : {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          };

      const stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
      if (!isRunning) {
        stream.getTracks().forEach((t) => t.stop());
        restoreLoudSpeakerForIOS();
        return;
      }
      activeStream = stream;

      // 1. Thu lại giọng nói của Dũng để phát lại khen thưởng (trên iPad tắt MediaRecorder song song nếu không cần? Không, vẫn thu ngon vì không bật VoiceChat!)
      if (window.MediaRecorder) {
        try {
          recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) recordedChunks.push(e.data);
          };
          recorder.start();
        } catch (_) {}
      }

      // 2. Đo sóng âm giọng nói thời gian thực
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
      if (audioCtx.state === "suspended") {
        try { await audioCtx.resume(); } catch (_) {}
      }
      const source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const dataArr = new Uint8Array(analyser.frequencyBinCount);

      function tickVolume() {
        if (!isRunning || finished) return;
        analyser.getByteFrequencyData(dataArr);
        let sum = 0;
        const bins = Math.min(60, dataArr.length);
        for (let i = 2; i < bins; i++) sum += dataArr[i];
        const avg = sum / (bins - 2);

        const threshold = isIOSDevice ? 20 : 26;
        if (avg > threshold) {
          const boost = Math.min(3.8, (avg - (threshold - 4)) / 12);
          energyProgress = Math.min(100, energyProgress + boost);
        } else {
          energyProgress = Math.max(0, energyProgress - 0.25);
        }

        if (onEnergy) onEnergy(Math.round(energyProgress), avg);

        if (energyProgress >= 100 || speechMatched) {
          triggerWin(speechMatched ? "Phát âm chuẩn xác!" : "Giọng đọc to khỏe tuyệt vời!");
          return;
        }
        rafId = requestAnimationFrame(tickVolume);
      }
      rafId = requestAnimationFrame(tickVolume);

      // 3. Nhận diện giọng nói Web Speech API: CHỈ chạy trên Desktop/Android (TRÁNH bật trên iOS/iPadOS vì webkitSpeechRecognition khóa cứng loa trong!)
      const SR = !isIOSDevice && (window.SpeechRecognition || window.webkitSpeechRecognition);
      if (SR) {
        try {
          recognition = new SR();
          recognition.lang = "vi-VN";
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.onresult = (event) => {
            let transcript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
              transcript += " " + event.results[i][0].transcript.toLowerCase().trim();
            }
            const clean = transcript.trim();
            if (clean && onTranscript) onTranscript(clean);
            if (letter && letter.speechAccept) {
              const hit = letter.speechAccept.some((kw) => clean.includes(kw.toLowerCase()));
              if (hit && energyProgress > 25) {
                speechMatched = true;
                energyProgress = 100;
                if (onEnergy) onEnergy(100, 80);
              }
            }
          };
          recognition.onerror = () => {};
          recognition.start();
        } catch (_) {}
      }
    } catch (err) {
      stopAll();
      if (onError) onError(err);
    }
  }

  return {
    startVoiceMagic,
    stopAll,
    restoreLoudSpeakerForIOS
  };
})();
