// Module "Còi Phép Thuật Giọng Nói" cho Màn 3:
// Kết hợp đo năng lượng sóng âm Micro thật + Nhận diện tiếng Việt (Web Speech API) + Phát lại giọng bé Dũng!

window.GAME_SPEECH = (function () {
  let activeStream = null;
  let audioCtx = null;
  let analyser = null;
  let rafId = null;
  let recognition = null;
  let recorder = null;
  let recordedChunks = [];
  let isRunning = false;

  function restoreLoudSpeakerForIOS() {
    // Trên iPadOS / iOS Safari 17+, gọi getUserMedia sẽ chuyển máy sang chế độ gọi thoại (loa nhỏ).
    // Đưa AudioSession về lại "playback" giúp loa ngoài phát to rõ trở lại ngay sau khi tắt mic!
    try {
      if (navigator.audioSession && "type" in navigator.audioSession) {
        navigator.audioSession.type = "playback";
      }
    } catch (_) {}
  }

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
      activeStream.getTracks().forEach((t) => t.stop());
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
        try { recognition.stop(); } catch (_) {}
      }

      const finalizeWithBlob = (childVoiceUrl) => {
        if (activeStream) {
          activeStream.getTracks().forEach((t) => t.stop());
          activeStream = null;
        }
        if (audioCtx) {
          try { audioCtx.close(); } catch (_) {}
          audioCtx = null;
        }
        restoreLoudSpeakerForIOS();
        // Chờ 180ms để iPad kịp chuyển từ chế độ gọi thoại (loa nhỏ) về lại loa ngoài to rõ trước khi phát khen thưởng
        setTimeout(() => {
          onSuccess({ reasonText, childVoiceUrl });
        }, 180);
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
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      if (!isRunning) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      activeStream = stream;

      // 1. Thu lại giọng nói siêu đáng yêu của Dũng để phát lại khen thưởng
      if (window.MediaRecorder) {
        try {
          recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) recordedChunks.push(e.data);
          };
          recorder.start();
        } catch (_) {}
      }

      // 2. Đo sóng âm giọng nói thời gian thực (bé 4 tuổi cực thích nhìn thanh năng lượng vọt lên khi đọc to!)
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
        // Tập trung dải tần giọng nói trẻ em (150Hz - 3000Hz)
        let sum = 0;
        const bins = Math.min(60, dataArr.length);
        for (let i = 2; i < bins; i++) sum += dataArr[i];
        const avg = sum / (bins - 2);

        // Ngưỡng nói rõ vào mic Laptop
        if (avg > 26) {
          const boost = Math.min(3.4, (avg - 22) / 14);
          energyProgress = Math.min(100, energyProgress + boost);
        } else {
          // Tụt rất nhẹ để bé lấy hơi không bị mất công sức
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

      // 3. Nhận diện giọng nói Tiếng Việt song song (nếu trình duyệt hỗ trợ)
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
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
    stopAll
  };
})();
