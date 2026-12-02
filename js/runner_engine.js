// Engine 2D Hành Động & Chiến Đấu Chủ Động (Laptop + iPad/Smartphone):
// 1. Di chuyển chủ động: Bé dùng mũi tên Trái/Phải (hoặc chạm nửa Trái/Phải, nút ⬅️ ➡️) tiến đến Quái Vật!
// 2. Học xong chữ cái -> Bước vào CHIẾN ĐẤU CHỦ ĐỘNG:
//    - Bé tiến sát Quái Vật & nhấn Space / click chuột trái / chạm vào Quái Vật (hoặc nút ⚔️ ĐÁNH!) để tấn công!
//    - Luân phiên 4 kiểu chiêu: Chém Kiếm (slash) -> Bắn Súng (gun) -> Tung Chưởng Lực (energy) -> Quăng Khiên (shield)!
//    - Khóa thời gian chiêu cứng 0.5s/đòn; Quái Vật phản công đúng 0.5s mỗi khi bị đánh!
//    - Đủ 4-6 đòn -> Quái Vật vỡ vụn tan biến, Nhân vật giơ cao vũ khí ĂN MỪNG + Mưa 36 Chữ Cái kéo dài 5.8s để bé ghi nhớ sâu!

window.RUNNER_ENGINE = (function () {
  const RENDERER = window.HERO_RENDERER;
  const AUDIO = window.GAME_AUDIO;

  const ATTACK_DURATION = 0.5;      // Đúng 0.5 giây mỗi đòn tấn công (dù bấm liên tục vẫn khóa 0.5s!)
  const MONSTER_ATK_DURATION = 0.5; // Đúng 0.5 giây động tác phản công của Quái Vật (cho 5 siêu nhân thường)
  const CRIT_FLIGHT_DURATION = 8.0; // Đúng 8.0 giây chưởng lực bạo kích bay từ từ tới Chiến Binh Rồng Sấm (đủ nghe trọn vẹn hướng dẫn đỡ khiên!)
  const CRIT_BLOCK_DURATION = 1.15; // Thời gian dựng khiên chặn vỡ tan chưởng lực rồi đánh tiếp!
  const CELEBRATE_DURATION = 5.8;   // Kéo dài thời gian ăn mừng & chữ cái nổ để bé ghi nhớ lâu!
  const ATTACK_STYLES = ["slash", "gun", "energy", "shield"];

  // Tự động nạp lười trọn bộ 58 ảnh bối cảnh phù hợp từng Quái Vật (assets/backgrounds/bg_01.jpg .. bg_58.jpg)
  const BG_CACHE = {};
  function loadBgByNum(num) {
    if (!BG_CACHE[num]) {
      const im = new Image();
      im.src = `assets/backgrounds/bg_${String(num).padStart(2, "0")}.jpg`;
      BG_CACHE[num] = im;
    }
    return BG_CACHE[num];
  }
  function getStageBg(variantIdx) {
    const total = window.MONSTER_RIG && window.MONSTER_RIG.MONSTERS_ALL ? window.MONSTER_RIG.MONSTERS_ALL.length : 58;
    const num = ((variantIdx % total) + total) % total + 1;
    const img = loadBgByNum(num);
    if (img && img.complete && img.naturalWidth > 0) return img;
    // Dự phòng tức thì sang bối cảnh gốc cùng màn trong tích tắc đầu đang tải ảnh mới
    const fallbackNum = ((num - 1) % 29) + 1;
    const fb = loadBgByNum(fallbackNum);
    return fb && fb.complete && fb.naturalWidth > 0 ? fb : null;
  }

  let canvas = null;
  let ctx = null;
  let rafId = null;
  let lastTs = 0;

  let cfg = {
    heroId: "draco",
    tier: 0,
    equippedCount: 0,
    encounterType: "monster", // monster | obstacle | equip
    variantIdx: 0,
    letterId: "o",
    letterChar: "o",
    letterUpper: "O",
    critDistractors: ["ô", "ơ"],
    battleQuote: "",
    bossIntroText: "",
    bossReadyText: "",
    bossName: "",
    bossCritSkillName: "Siêu Chưởng Hủy Diệt",
    bossCritText: "Hãy tiếp chiêu Siêu Chưởng Hủy Diệt của ta đây!",
    bossCritColor: "#EF4444",
    bossCritStyle: "plasma",
    onBossIntroStart: null,
    onBossCritStart: null,
    onDefendPrompt: null,
    onDefendBlockSuccess: null,
    onCombatDefeat: null,
    onFreezeReady: null,
    onActionComplete: null,
    onGrabBonusStar: null,
    onVictoryMoment: null
  };

  let input = {
    left: false,
    right: false,
    canvasTouchDir: 0 // -1 trái, +1 phải, 0 nghỉ
  };

  let world = {
    phase: "idle", // running | boss_intro | freezing | frozen | boss_ready | combat | celebrating | resolving
    bossSpeechText: "",
    bossSpeechIsReady: false,
    animTime: 0,
    groundScroll: 0,
    bgParallaxX: 0,
    heroX: 190,
    heroFacing: 1,
    heroYOffset: 0,
    heroVy: 0,
    targetX: 880,
    freezePulse: 0,

    // Trạng thái chiến đấu chủ động
    monsterHp: 4,
    monsterMaxHp: 4,
    heroAtkTimer: 0,
    heroAtkStyle: "slash",
    heroAtkHitApplied: false,
    heroAtkCount: 0,
    autoApproachAttack: false,

    monsterHitFlash: 0,
    monsterCounterDelay: 0,
    monsterAtkTimer: 0,
    heroHurtTimer: 0,

    // Hệ thống 2-4 đòn CHƯỞNG LỰC BẠO KÍCH 5 GIÂY & KHIÊN CHỮ CÁI (dành cho Chiến Binh Rồng Sấm)
    critHpThresholds: [],
    critFlightElapsed: 0,
    critLaunchAnimTimer: 0,
    critBlockTimer: 0,
    critBlockStartProg: 0,
    critShatterSpawned: false,
    critDefeatTimer: 0,
    critSparks: [],

    // Màn ăn mừng / kết thúc
    celebrateTimer: 0,
    resolveProgress: 0,
    oldTierBeforeEquip: 0,
    oldEquippedBeforeDrop: 0,
    equipDropSnapped: false,
    screenShake: 0,
    explosionTriggered: false,

    // Hiệu ứng hạt chữ cái & mảnh vỡ
    letterParticles: [],
    shatterDebris: [],
    trailLetters: [],
    hitPopups: [],
    dust: [],
    clouds: [
      { x: 180, y: 68, w: 76 },
      { x: 540, y: 48, w: 98 },
      { x: 890, y: 82, w: 68 }
    ],
    skyline: [
      { x: 60, w: 74, h: 120 },
      { x: 250, w: 92, h: 160 },
      { x: 460, w: 66, h: 105 },
      { x: 650, w: 108, h: 175 },
      { x: 880, w: 80, h: 130 }
    ],
    bonusStar: { x: 520, yOffset: -96, collected: false }
  };

  function getMonsterMaxHp(variantIdx) {
    if (cfg.heroId === "draco") {
      // Riêng Chiến Binh Rồng Sấm: Quái vật có ngẫu nhiên từ 10 đến 15 máu!
      return 10 + Math.floor(Math.random() * 6);
    }
    const stageRank = ((variantIdx % 29) + 29) % 29;
    if (stageRank >= 20) return 6;
    if (stageRank >= 10) return 5;
    return 4;
  }

  // Chọn ngẫu nhiên từ 2 đến 4 mốc máu để Quái Vật tung chưởng lực bạo kích!
  function buildRandomCritThresholds(maxHp) {
    const count = 2 + Math.floor(Math.random() * 3); // 2, 3 hoặc 4 lần phản công bạo kích!
    const topHp = maxHp - 1;
    const botHp = 2;
    const span = Math.max(count, topHp - botHp + 1);
    const step = span / count;
    const list = [];
    for (let i = 0; i < count; i++) {
      const hi = Math.round(topHp - i * step);
      const lo = Math.max(botHp, Math.round(topHp - (i + 1) * step) + 1);
      const val = lo <= hi ? lo + Math.floor(Math.random() * (hi - lo + 1)) : hi;
      if (!list.includes(val) && val > 0 && val < maxHp) {
        list.push(val);
      }
    }
    return list.sort((a, b) => b - a);
  }

  function hideCritDefensePanel() {
    const panel = document.getElementById("crit-defense-panel");
    if (panel) panel.classList.add("hidden");
  }

  function showCritDefensePanel() {
    const panel = document.getElementById("crit-defense-panel");
    const titleEl = document.getElementById("crit-def-title");
    const optsEl = document.getElementById("crit-def-options");
    const fillEl = document.getElementById("crit-timer-fill");
    const replayBtn = document.getElementById("crit-def-replay");
    if (!panel || !optsEl) return;

    if (titleEl) {
      const childName = window.GAME_PROFILE ? window.GAME_PROFILE.getChildName() : "Dũng";
      titleEl.textContent = `🛡️ Hãy nhấn chữ "${cfg.letterChar}" đi ${childName}! (Đỡ ${cfg.bossCritSkillName}!)`;
    }
    if (fillEl) fillEl.style.width = "100%";

    const pool = [cfg.letterChar];
    (cfg.critDistractors || []).forEach((ch) => {
      if (pool.length < 3 && ch !== cfg.letterChar && !pool.includes(ch)) pool.push(ch);
    });
    ["o", "a", "e", "b"].forEach((ch) => {
      if (pool.length < 3 && ch !== cfg.letterChar && !pool.includes(ch)) pool.push(ch);
    });
    const shuffled = pool.sort(() => Math.random() - 0.5);

    optsEl.innerHTML = shuffled
      .map((ch) => `<button type="button" class="crit-letter-btn" data-crit-char="${ch}">${ch}</button>`)
      .join("");

    optsEl.querySelectorAll(".crit-letter-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        handleCritLetterChoice(btn.dataset.critChar);
      });
    });

    if (replayBtn) {
      replayBtn.onclick = (e) => {
        e.stopPropagation();
        if (cfg.onDefendPrompt) cfg.onDefendPrompt();
      };
    }

    panel.classList.remove("hidden");
    if (cfg.onDefendPrompt) cfg.onDefendPrompt();
  }

  function launchBossCritProjectile() {
    if (world.phase !== "boss_crit_shout") return;
    world.bossSpeechText = "";
    world.phase = "boss_crit_flying";
    world.critFlightElapsed = 0;
    world.critLaunchAnimTimer = 0.45;
    AUDIO.sfxAttack(4);
    showCritDefensePanel();
    updateHudUI();
  }

  function triggerBossCritCounter() {
    world.phase = "boss_crit_shout";
    world.heroAtkTimer = 0;
    world.autoApproachAttack = false;
    input.left = false;
    input.right = false;
    input.canvasTouchDir = 0;
    world.heroFacing = 1;
    world.heroYOffset = 0;
    world.heroVy = 0;
    // Giãn khoảng cách sân đấu rộng đẹp để chưởng lực bay từ từ trong 5.0 giây cực kỳ kịch tính!
    if (canvas) {
      world.heroX = Math.max(140, Math.min(world.heroX, Math.floor(canvas.width * 0.24)));
      world.targetX = Math.min(canvas.width - 140, Math.max(world.heroX + 360, Math.floor(canvas.width * 0.76)));
    }
    world.bossSpeechText = cfg.bossCritText || `Hãy tiếp chiêu ${cfg.bossCritSkillName} của ta đây!`;
    world.bossSpeechIsReady = false;
    world.cutsceneElapsed = 0;
    updateHudUI();

    if (cfg.onBossCritStart) {
      cfg.onBossCritStart(() => launchBossCritProjectile());
    } else {
      setTimeout(() => launchBossCritProjectile(), 1800);
    }
  }

  function getGroundY() {
    if (!canvas) return 340;
    return Math.floor(canvas.height * (canvas.height > canvas.width ? 0.76 : 0.82));
  }

  function triggerCritDefeat() {
    if (world.phase !== "boss_crit_flying") return;
    hideCritDefensePanel();
    world.phase = "boss_crit_defeat";
    world.critDefeatTimer = 0;
    world.screenShake = 18;
    AUDIO.sfxGentleNudge();
    const gy = getGroundY();
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 120 + Math.random() * 320;
      world.critSparks.push({
        x: world.heroX,
        y: gy - 64,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 80,
        r: 6 + Math.random() * 8,
        color: i % 2 === 0 ? cfg.bossCritColor : "#EF4444",
        life: 1.0
      });
    }
    updateHudUI();
    if (cfg.onCombatDefeat) cfg.onCombatDefeat();
  }

  function handleCritLetterChoice(chosenChar) {
    if (world.phase !== "boss_crit_flying") return;
    hideCritDefensePanel();
    if (chosenChar === cfg.letterChar) {
      // ĐÚNG CHỮ CÁI -> Dựng Khiên Rồng chặn vỡ tan chưởng lực bạo kích!
      world.phase = "boss_crit_blocked";
      world.critBlockTimer = 0;
      world.critBlockStartProg = Math.min(0.86, world.critFlightElapsed / CRIT_FLIGHT_DURATION);
      world.critShatterSpawned = false;
      AUDIO.sfxPowerUp();
      if (cfg.onDefendBlockSuccess) cfg.onDefendBlockSuccess();
      updateHudUI();
    } else {
      // CHỌN SAI CHỮ CÁI -> Nhân vật bị đánh hạ và quay lại học chữ cái của màn này!
      triggerCritDefeat();
    }
  }

  function updateHudUI() {
    const hintEl = document.getElementById("run-jump-hint");
    const hudEl = document.getElementById("runner-touch-hud");
    const actBtn = document.getElementById("btn-action-main");
    if (!hintEl || !hudEl || !actBtn) return;

    const showControls = world.phase === "running" || world.phase === "combat" || world.phase === "celebrating";
    hudEl.classList.toggle("hidden", !showControls);

    hintEl.classList.remove("combat-mode", "celebrate-mode");
    actBtn.classList.remove("combat-attack-btn", "next-stage-btn");

    const childName = window.GAME_PROFILE ? window.GAME_PROFILE.getChildName() : "Dũng";

    if (world.phase === "running") {
      hintEl.style.display = "block";
      hintEl.textContent = "⬅️ ➡️ Nhấn mũi tên hoặc chạm Trái/Phải để đi tới gặp Quái Vật!";
      actBtn.innerHTML = "⬆️";
    } else if (world.phase === "boss_intro") {
      hintEl.style.display = "block";
      hintEl.classList.add("combat-mode");
      hintEl.textContent = `👹 ${cfg.bossName || "Quái Vật"} đang thách đấu ${childName}!`;
    } else if (world.phase === "boss_ready") {
      hintEl.style.display = "block";
      hintEl.classList.add("celebrate-mode");
      hintEl.textContent = `🔥 ${cfg.bossName || "Quái Vật"} đang khiêu chiến — chuẩn bị tấn công!`;
    } else if (world.phase === "combat") {
      hintEl.style.display = "block";
      hintEl.classList.add("combat-mode");
      hintEl.textContent = `⚔️ Tiến tới & chạm Quái Vật / nhấn Space để đánh! (Máu Quái: ${world.monsterHp}/${world.monsterMaxHp})`;
      actBtn.classList.add("combat-attack-btn");
      actBtn.innerHTML = "⚔️ ĐÁNH!";
    } else if (world.phase === "boss_crit_shout") {
      hintEl.style.display = "block";
      hintEl.classList.add("combat-mode");
      hintEl.textContent = `⚡ CẨN THẬN! ${cfg.bossName} đang vận chưởng bạo kích "${cfg.bossCritSkillName}"!`;
    } else if (world.phase === "boss_crit_flying") {
      hintEl.style.display = "none";
    } else if (world.phase === "boss_crit_blocked") {
      hintEl.style.display = "block";
      hintEl.classList.add("celebrate-mode");
      hintEl.textContent = `🛡️ KHIÊN CHỮ "${cfg.letterChar.toUpperCase()}" ĐÃ CHẶN ĐỨNG ĐÒN BẠO KÍCH! Tiếp tục tấn công nào!`;
    } else if (world.phase === "boss_crit_defeat") {
      hintEl.style.display = "block";
      hintEl.classList.add("combat-mode");
      hintEl.textContent = `💥 Trúng chưởng mất rồi! ${childName} ôn lại chữ "${cfg.letterChar}" rồi ra phục thù nhé!`;
    } else if (world.phase === "celebrating") {
      hintEl.style.display = "block";
      hintEl.classList.add("celebrate-mode");
      hintEl.textContent = `🎉 CHIẾN THẮNG! Ghi nhớ chữ "${cfg.letterChar}" nhé ${childName}!`;
      if (canSkipCelebration()) {
        actBtn.classList.add("next-stage-btn");
        actBtn.innerHTML = "➡️ Đi tiếp";
      } else {
        actBtn.innerHTML = "🎉";
      }
    } else {
      hintEl.style.display = "none";
    }
  }

  function resize() {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const MIN_W = 680;
    const MIN_H = 420;
    const upscale = Math.max(1, MIN_W / rect.width, MIN_H / rect.height);
    const nextW = Math.round(rect.width * upscale);
    const nextH = Math.round(rect.height * upscale);
    if (canvas.width !== nextW || canvas.height !== nextH) {
      const prevW = canvas.width || nextW;
      canvas.width = nextW;
      canvas.height = nextH;
      if (prevW > 0 && world.phase !== "idle") {
        const ratioX = nextW / prevW;
        world.heroX = Math.max(80, Math.min(nextW - 80, world.heroX * ratioX));
        world.targetX = Math.max(120, Math.min(nextW - 80, world.targetX * ratioX));
      }
    }
  }

  function triggerJump() {
    if ((world.phase === "running" || world.phase === "combat") && world.heroYOffset >= 0) {
      world.heroVy = -540;
      AUDIO.sfxJump();
    }
  }

  function triggerHeroAttack(forceApproach = false) {
    if (world.phase !== "combat") return;
    // Khóa hồi chiêu cứng 0.5s: đang tung chiêu thì bỏ qua mọi cú bấm spam!
    if (world.heroAtkTimer > 0) return;

    const dist = world.targetX - world.heroX;
    // Nếu bé đứng khá xa (nhưng chạm thẳng Quái Vật / nhấn Space) -> tự động chạy tiến tới gần rồi tung chiêu!
    if (forceApproach && dist > 195) {
      world.autoApproachAttack = true;
      world.heroFacing = 1;
      return;
    }

    world.autoApproachAttack = false;
    world.heroFacing = world.targetX >= world.heroX ? 1 : -1;
    // Luân phiên 4 kiểu chiêu: Kiếm -> Súng -> Chưởng Lực -> Quăng Khiên!
    world.heroAtkStyle = ATTACK_STYLES[world.heroAtkCount % ATTACK_STYLES.length];
    world.heroAtkCount += 1;
    world.heroAtkTimer = ATTACK_DURATION;
    world.heroAtkHitApplied = false;
    AUDIO.sfxAttack(Math.max(1, cfg.tier));
  }

  function canSkipCelebration() {
    if (world.celebrateTimer < 2.0) return false;
    const voiceBusy = AUDIO.isVoicePlaying && AUDIO.isVoicePlaying();
    return !voiceBusy || world.celebrateTimer >= 4.8;
  }

  function finishCelebrationNow() {
    if (world.phase !== "celebrating") return;
    world.phase = "idle";
    world.heroYOffset = 0;
    world.screenShake = 0;
    updateHudUI();
    if (cfg.onActionComplete) cfg.onActionComplete();
  }

  function bindControlsOnce() {
    if (window.__RUNNER_CONTROLS_BOUND) return;
    window.__RUNNER_CONTROLS_BOUND = true;
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", () => setTimeout(resize, 120));
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", resize);
    }

    // 1. Bàn phím Laptop: Trái / Phải / Nhảy / Space đánh
    window.addEventListener("keydown", (e) => {
      if (!document.getElementById("screen-play").classList.contains("active")) return;
      const freezeEl = document.getElementById("freeze-overlay");
      if (freezeEl && !freezeEl.classList.contains("hidden")) return;
      if (
        world.phase === "frozen" ||
        world.phase === "freezing" ||
        world.phase === "boss_intro" ||
        world.phase === "boss_ready" ||
        world.phase === "boss_crit_shout" ||
        world.phase === "boss_crit_flying" ||
        world.phase === "boss_crit_blocked" ||
        world.phase === "boss_crit_defeat"
      ) {
        return;
      }

      if (e.code === "ArrowRight" || e.code === "KeyD") {
        e.preventDefault();
        input.right = true;
        world.autoApproachAttack = false;
      } else if (e.code === "ArrowLeft" || e.code === "KeyA") {
        e.preventDefault();
        input.left = true;
        world.autoApproachAttack = false;
      } else if (e.code === "ArrowUp" || e.code === "KeyW") {
        e.preventDefault();
        if (!e.repeat) triggerJump();
      } else if (e.code === "Space") {
        e.preventDefault();
        if (e.repeat) return;
        if (world.phase === "combat") triggerHeroAttack(true);
        else if (world.phase === "running") triggerJump();
        else if (world.phase === "celebrating" && canSkipCelebration()) finishCelebrationNow();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
      if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
    });

    window.addEventListener("blur", () => {
      input.left = false;
      input.right = false;
      input.canvasTouchDir = 0;
    });

    // 2. Bộ nút cảm ứng to rõ góc dưới (iPad / Smartphone / Chuột)
    const bindHoldBtn = (id, onDown, onUp) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        btn.classList.add("pressed");
        onDown();
      });
      const release = () => {
        btn.classList.remove("pressed");
        onUp();
      };
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointercancel", release);
      btn.addEventListener("pointerleave", release);
    };

    bindHoldBtn(
      "btn-move-left",
      () => {
        input.left = true;
        world.autoApproachAttack = false;
      },
      () => {
        input.left = false;
      }
    );
    bindHoldBtn(
      "btn-move-right",
      () => {
        input.right = true;
        world.autoApproachAttack = false;
      },
      () => {
        input.right = false;
      }
    );

    const actBtn = document.getElementById("btn-action-main");
    if (actBtn) {
      actBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (world.phase === "combat") triggerHeroAttack(true);
        else if (world.phase === "running") triggerJump();
        else if (world.phase === "celebrating" && canSkipCelebration()) finishCelebrationNow();
      });
    }
  }

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    resize();
    bindControlsOnce();

    if (window.ResizeObserver && canvas.parentElement && !canvas.parentElement.__runnerResizeObs) {
      const ro = new ResizeObserver(() => resize());
      ro.observe(canvas.parentElement);
      canvas.parentElement.__runnerResizeObs = ro;
    }

    if (!canvas.__touchBound) {
      canvas.__touchBound = true;
      canvas.addEventListener("pointerdown", (e) => {
        const rect = canvas.getBoundingClientRect();
        const px = ((e.clientX - rect.left) / rect.width) * canvas.width;

        if (world.phase === "combat") {
          // Chạm/click chuột trái vào Quái Vật (hoặc bất cứ chỗ nào bên phải nhân vật gần Quái Vật) -> Tiến tới & Tấn công!
          if (Math.abs(px - world.targetX) < 150 || px > world.heroX + 80) {
            triggerHeroAttack(true);
          } else if (px < world.heroX - 40) {
            input.canvasTouchDir = -1;
          }
        } else if (world.phase === "running") {
          // Chạm giữ nửa phải màn hình -> đi sang phải tới Quái Vật; nửa trái -> lùi lại!
          input.canvasTouchDir = px >= world.heroX ? 1 : -1;
        } else if (world.phase === "celebrating" && canSkipCelebration()) {
          finishCelebrationNow();
        }
      });

      const stopTouch = () => {
        input.canvasTouchDir = 0;
      };
      canvas.addEventListener("pointerup", stopTouch);
      canvas.addEventListener("pointercancel", stopTouch);
      canvas.addEventListener("pointerleave", stopTouch);
    }

    if (rafId) cancelAnimationFrame(rafId);
    lastTs = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    hideCritDefensePanel();
    input.left = false;
    input.right = false;
    input.canvasTouchDir = 0;
    world.phase = "idle";
    updateHudUI();
  }

  function startRunToEncounter(options) {
    cfg = { ...cfg, ...options };
    hideCritDefensePanel();
    resize();
    input.left = false;
    input.right = false;
    input.canvasTouchDir = 0;

    world.phase = "running";
    world.bgParallaxX = 0;
    world.heroX = Math.min(200, canvas.width * 0.2);
    world.heroFacing = 1;
    world.heroYOffset = 0;
    world.heroVy = 0;
    world.targetX = canvas.width - 140;
    world.freezePulse = 0;
    world.resolveProgress = 0;
    world.celebrateTimer = 0;
    world.heroAtkTimer = 0;
    world.monsterAtkTimer = 0;
    world.heroHurtTimer = 0;
    world.monsterHitFlash = 0;
    world.monsterCounterDelay = 0;
    world.autoApproachAttack = false;
    world.screenShake = 0;
    world.explosionTriggered = false;
    world.letterParticles = [];
    world.shatterDebris = [];
    world.trailLetters = [];
    world.hitPopups = [];
    world.dust = [];
    world.bonusStar = {
      x: Math.floor((world.heroX + world.targetX) * 0.52),
      yOffset: -102,
      collected: false
    };
    updateHudUI();
  }

  function spawnLetterExplosion(cx, groundY, count = 36) {
    const palette = ["#EF4444", "#F59E0B", "#10B981", "#2563EB", "#9333EA", "#EC4899"];
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.08 - Math.random() * Math.PI * 0.84;
      const spd = 210 + Math.random() * 440;
      world.letterParticles.push({
        x: cx + (Math.random() - 0.5) * 44,
        y: groundY - 58 + (Math.random() - 0.5) * 32,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 140,
        size: 30 + Math.random() * 26,
        color: palette[i % palette.length],
        rot: (Math.random() - 0.5) * 0.6,
        vrot: (Math.random() - 0.5) * 6,
        char: i % 4 === 0 ? cfg.letterUpper : cfg.letterChar
      });
    }
    for (let j = 0; j < 22; j++) {
      world.shatterDebris.push({
        x: cx,
        y: groundY - 52,
        vx: (Math.random() - 0.5) * 560,
        vy: -140 - Math.random() * 380,
        w: 10 + Math.random() * 14,
        color: j % 2 === 0 ? "#F97316" : "#475569",
        rot: Math.random() * 6,
        alpha: 1
      });
    }
  }

  // Đưa sân khấu về lại trạng thái Ngưng Đọng Đối Đầu ("frozen") khi bé quay lại ôn chữ sau khi trúng đòn bạo kích!
  function resetToFrozenLesson() {
    hideCritDefensePanel();
    world.bossSpeechText = "";
    world.critSparks = [];
    world.screenShake = 0;
    world.heroFacing = 1;
    world.heroYOffset = 0;
    world.heroVy = 0;
    world.phase = "frozen";
    updateHudUI();
  }

  // Mở bài học chữ cái sau khi Quái Vật nói xong lời thách đấu
  function openLessonAfterBossIntro() {
    if (world.phase !== "boss_intro") return;
    world.bossSpeechText = "";
    world.phase = "freezing";
    world.freezePulse = 0;
    AUDIO.sfxTimeFreeze();
    updateHudUI();
  }

  // Mở khóa pha CHIẾN ĐẤU CHỦ ĐỘNG sau khi Quái Vật nói xong câu công nhận & khiêu chiến!
  function beginCombatAfterBossReady() {
    if (world.phase !== "boss_ready") return;
    hideCritDefensePanel();
    world.bossSpeechText = "";
    world.phase = "combat";
    world.monsterMaxHp = getMonsterMaxHp(cfg.variantIdx);
    world.monsterHp = world.monsterMaxHp;
    world.critHpThresholds = cfg.heroId === "draco" ? buildRandomCritThresholds(world.monsterMaxHp) : [];
    world.critFlightElapsed = 0;
    world.critBlockTimer = 0;
    world.critDefeatTimer = 0;
    world.critSparks = [];
    world.heroAtkTimer = 0;
    world.heroAtkCount = 0;
    world.monsterAtkTimer = 0;
    world.monsterCounterDelay = 0;
    world.heroHurtTimer = 0;
    world.monsterHitFlash = 0;
    world.autoApproachAttack = false;
    world.targetX = Math.min(canvas.width - 140, Math.max(world.heroX + 260, canvas.width * 0.72));
    AUDIO.sfxPop();
    updateHudUI();
  }

  // Bắt đầu THOẠI KHIÊU CHIẾN (boss_ready) -> rồi vào CHIẾN ĐẤU CHỦ ĐỘNG (combat)
  function resolveEncounter(newTierAfterComplete, battleQuote, onDone, newEquippedCount = null, onVictoryMoment = null, readySpeechText = "", onBossReadyStart = null) {
    cfg.onActionComplete = onDone;
    cfg.onVictoryMoment = onVictoryMoment;
    cfg.battleQuote = battleQuote || "";
    world.oldTierBeforeEquip = cfg.tier;
    world.oldEquippedBeforeDrop = cfg.equippedCount || 0;
    world.equipDropSnapped = false;
    cfg.tier = newTierAfterComplete;
    if (newEquippedCount !== null) cfg.equippedCount = newEquippedCount;

    world.explosionTriggered = false;
    world.letterParticles = [];
    world.shatterDebris = [];
    world.trailLetters = [];
    world.hitPopups = [];

    if (cfg.encounterType === "monster") {
      if (readySpeechText && onBossReadyStart) {
        world.phase = "boss_ready";
        world.bossSpeechText = readySpeechText;
        world.bossSpeechIsReady = true;
        world.cutsceneElapsed = 0;
        world.heroFacing = 1;
        world.heroYOffset = 0;
        world.heroVy = 0;
        world.targetX = Math.min(canvas.width - 140, Math.max(world.heroX + 260, canvas.width * 0.72));
        updateHudUI();
        onBossReadyStart(() => beginCombatAfterBossReady());
      } else {
        world.phase = "boss_ready";
        beginCombatAfterBossReady();
      }
    } else {
      world.phase = "resolving";
      world.resolveProgress = 0;
      if (cfg.encounterType === "equip") AUDIO.sfxPowerUp();
      else AUDIO.sfxJump();
      updateHudUI();
    }
  }

  function loop(ts) {
    const rawDt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(rawDt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function update(dt) {
    if (!canvas) return;
    if (document.querySelector(".modal-overlay:not(.hidden)")) return;
    const stopDistance = Math.max(260, Math.floor(canvas.width * 0.28));
    const groundY = getGroundY();
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0) || input.canvasTouchDir;

    // 1. PHA DI CHUYỂN CHỦ ĐỘNG TỚI MỤC TIÊU
    if (world.phase === "running") {
      const speed = 340;
      world.animTime += dt;

      if (moveDir !== 0) {
        world.heroFacing = moveDir > 0 ? 1 : -1;
        const delta = moveDir * speed * dt;

        // Di chuyển tiến/lùi mượt mà (cuộn thế giới & kéo Quái Vật lại gần!)
        if (moveDir > 0) {
          world.groundScroll = (world.groundScroll + speed * dt) % 48;
          world.bgParallaxX -= speed * 0.16 * dt;
          world.targetX -= delta;
          if (!world.bonusStar.collected) world.bonusStar.x -= delta;
          world.clouds.forEach((c) => {
            c.x -= 35 * dt;
            if (c.x + c.w < 0) c.x = canvas.width + 40;
          });
          world.skyline.forEach((b) => {
            b.x -= 85 * dt;
            if (b.x + b.w < 0) b.x = canvas.width + 30;
          });
        } else {
          // Lùi lại (giới hạn không đẩy Quái Vật đi quá xa)
          const maxTarget = canvas.width - 110;
          if (world.targetX < maxTarget) {
            world.groundScroll = (world.groundScroll - speed * 0.8 * dt + 48) % 48;
            world.bgParallaxX += speed * 0.14 * dt;
            world.targetX = Math.min(maxTarget, world.targetX - delta * 0.8);
            if (!world.bonusStar.collected) world.bonusStar.x -= delta * 0.8;
          }
        }

        if (Math.random() < 0.35 && world.heroYOffset === 0) {
          world.dust.push({ x: world.heroX - world.heroFacing * 18, y: 0, r: 4 + Math.random() * 4, life: 1 });
        }
      }

      // Ăn ngôi sao thưởng
      if (!world.bonusStar.collected) {
        if (
          Math.abs(world.bonusStar.x - world.heroX) < 52 &&
          Math.abs(world.heroYOffset - world.bonusStar.yOffset) < 62
        ) {
          world.bonusStar.collected = true;
          AUDIO.sfxStar(4);
          if (cfg.onGrabBonusStar) cfg.onGrabBonusStar();
        }
      }

      // Trọng lực nhảy
      if (world.heroYOffset < 0 || world.heroVy < 0) {
        world.heroYOffset += world.heroVy * dt;
        world.heroVy += 1250 * dt;
        if (world.heroYOffset >= 0) {
          world.heroYOffset = 0;
          world.heroVy = 0;
        }
      }

      world.dust.forEach((d) => {
        d.x -= moveDir * 120 * dt;
        d.life -= dt * 2.4;
      });
      world.dust = world.dust.filter((d) => d.life > 0);

      // Khi bé đi tới gần Quái Vật -> Quái Vật nói lời thách đấu hùng hồn TRƯỚC, rồi mới mở bài học!
      if (world.targetX - world.heroX <= stopDistance) {
        input.left = false;
        input.right = false;
        input.canvasTouchDir = 0;
        world.heroFacing = 1;
        world.heroYOffset = 0;
        world.heroVy = 0;
        // Căn vị trí đối đầu thật đẹp trên sân khấu (nhìn cực rõ cả dưới cửa sổ bài học!)
        world.heroX = Math.max(150, Math.floor(canvas.width * 0.28));
        world.targetX = Math.min(canvas.width - 150, Math.floor(canvas.width * 0.72));

        if (cfg.encounterType === "monster" && cfg.bossIntroText && cfg.onBossIntroStart) {
          world.phase = "boss_intro";
          world.bossSpeechText = cfg.bossIntroText;
          world.bossSpeechIsReady = false;
          world.cutsceneElapsed = 0;
          updateHudUI();
          cfg.onBossIntroStart(() => openLessonAfterBossIntro());
        } else {
          world.phase = "freezing";
          world.freezePulse = 0;
          AUDIO.sfxTimeFreeze();
          updateHudUI();
        }
      }
    }

    // 1B. PHA QUÁI VẬT NÓI THOẠI THÁCH ĐẤU / KHIÊU CHIẾN (Đợi nói HẾT câu mới chuyển, bảo hiểm khẩn cấp 26s!)
    else if (world.phase === "boss_intro" || world.phase === "boss_ready") {
      world.animTime += dt * 1.05;
      world.cutsceneElapsed = (world.cutsceneElapsed || 0) + dt;
      if (world.phase === "boss_intro" && world.cutsceneElapsed >= 26.0) {
        openLessonAfterBossIntro();
      } else if (world.phase === "boss_ready" && world.cutsceneElapsed >= 26.0) {
        beginCombatAfterBossReady();
      }
    }

    // 2. PHA NGƯNG ĐỌNG & CẢNH CHỜ CHIẾN ĐẤU SỐNG ĐỘNG NGAY TRONG BÀI HỌC!
    else if (world.phase === "freezing") {
      world.freezePulse += dt * 3.8;
      world.animTime += dt * 0.9;
      if (world.freezePulse >= 1) {
        world.phase = "frozen";
        if (cfg.onFreezeReady) cfg.onFreezeReady();
      }
    } else if (world.phase === "frozen") {
      // Giữ chuyển động thở, vỗ cánh, gầm gừ sống động phía dưới bài học!
      world.animTime += dt * 0.92;
    }

    // 3. PHA CHIẾN ĐẤU CHỦ ĐỘNG (4-6 ĐÒN, COOLDOWN 0.5s, QUÁI PHẢN CÔNG 0.5s!)
    else if (world.phase === "combat") {
      world.animTime += dt;

      // Di chuyển nhân vật Trái/Phải tự do trên sân đấu!
      const combatSpeed = 340;
      const minX = 95;
      const maxX = Math.max(minX + 60, world.targetX - 115);

      if (world.autoApproachAttack && world.heroAtkTimer <= 0) {
        // Khi bé chạm vào Quái Vật từ xa -> tự tiến nhanh sát vào tầm đánh rồi tung chiêu!
        world.heroFacing = 1;
        world.heroX = Math.min(maxX, world.heroX + combatSpeed * 1.45 * dt);
        if (world.targetX - world.heroX <= 185 || world.heroX >= maxX - 4) {
          world.autoApproachAttack = false;
          triggerHeroAttack(false);
        }
      } else if (moveDir !== 0 && world.heroAtkTimer <= 0) {
        world.heroFacing = moveDir > 0 ? 1 : -1;
        world.heroX = Math.max(minX, Math.min(maxX, world.heroX + moveDir * combatSpeed * dt));
      }

      // Trọng lực nhảy
      if (world.heroYOffset < 0 || world.heroVy < 0) {
        world.heroYOffset += world.heroVy * dt;
        world.heroVy += 1250 * dt;
        if (world.heroYOffset >= 0) {
          world.heroYOffset = 0;
          world.heroVy = 0;
        }
      }

      // Đếm ngược đòn tấn công 0.5s của Nhân Vật Chính
      if (world.heroAtkTimer > 0) {
        world.heroAtkTimer = Math.max(0, world.heroAtkTimer - dt);
        const atkProg = 1 - world.heroAtkTimer / ATTACK_DURATION;

        // Đúng điểm chạm chiêu (~42% động tác) -> Trừ máu Quái Vật!
        if (!world.heroAtkHitApplied && atkProg >= 0.42) {
          world.heroAtkHitApplied = true;
          world.monsterHp = Math.max(0, world.monsterHp - 1);
          world.monsterHitFlash = 0.28;
          world.screenShake = 8;

          // Bắn 6 chữ cái nhỏ tung tóe mỗi cú đánh trúng!
          world.hitPopups.push({
            x: world.targetX - 10 + (Math.random() - 0.5) * 30,
            y: groundY - 95,
            vy: -95,
            life: 0.9,
            text: `${cfg.letterChar}!`
          });

          if (world.monsterHp <= 0) {
            // HẾT MÁU -> QUÁI VẬT VỠ VỤN TAN BIẾN & VÀO MÀN ĂN MỪNG KÉO DÀI 5.8 GIÂY!
            hideCritDefensePanel();
            world.phase = "celebrating";
            world.celebrateTimer = 0;
            world.explosionTriggered = true;
            world.screenShake = 12;
            AUDIO.sfxWin();
            spawnLetterExplosion(world.targetX, groundY, 38);
            updateHudUI();
            if (cfg.onVictoryMoment) cfg.onVictoryMoment();
            return;
          } else if (
            cfg.heroId === "draco" &&
            world.critHpThresholds.length > 0 &&
            world.monsterHp <= world.critHpThresholds[0]
          ) {
            // ĐẠT MỐC PHẢN CÔNG BẠO KÍCH CỦA QUÁI VẬT (2-4 LẦN NGẪU NHIÊN TRONG TRẬN!)
            while (world.critHpThresholds.length > 0 && world.critHpThresholds[0] >= world.monsterHp) {
              world.critHpThresholds.shift();
            }
            AUDIO.sfxPop();
            triggerBossCritCounter();
            return;
          } else {
            AUDIO.sfxPop();
            if (cfg.heroId !== "draco") {
              world.monsterCounterDelay = 0.16;
            }
            updateHudUI();
          }
        }
      }

      // Đếm ngược & thực hiện đòn PHẢN CÔNG 0.5s của Quái Vật!
      if (world.monsterCounterDelay > 0) {
        world.monsterCounterDelay = Math.max(0, world.monsterCounterDelay - dt);
        if (world.monsterCounterDelay === 0 && world.monsterHp > 0) {
          world.monsterAtkTimer = MONSTER_ATK_DURATION;
        }
      }

      if (world.monsterAtkTimer > 0) {
        world.monsterAtkTimer = Math.max(0, world.monsterAtkTimer - dt);
        const mProg = 1 - world.monsterAtkTimer / MONSTER_ATK_DURATION;
        if (mProg > 0.35 && mProg < 0.72) {
          world.heroHurtTimer = 0.18;
        }
      }

      if (world.monsterHitFlash > 0) world.monsterHitFlash = Math.max(0, world.monsterHitFlash - dt);
      if (world.heroHurtTimer > 0) world.heroHurtTimer = Math.max(0, world.heroHurtTimer - dt);
      if (world.screenShake > 0) world.screenShake = Math.max(0, world.screenShake - dt * 28);

      world.hitPopups.forEach((hp) => {
        hp.y += hp.vy * dt;
        hp.life -= dt;
      });
      world.hitPopups = world.hitPopups.filter((hp) => hp.life > 0);
    }

    // 3B. QUÁI VẬT HÔ TÊN TUYỆT CHIÊU & VẬN CHƯỞNG LỰC BẠO KÍCH!
    else if (world.phase === "boss_crit_shout") {
      world.animTime += dt * 1.2;
      world.cutsceneElapsed = (world.cutsceneElapsed || 0) + dt;
      if (world.monsterHitFlash > 0) world.monsterHitFlash = Math.max(0, world.monsterHitFlash - dt);
      if (world.screenShake > 0) world.screenShake = Math.max(0, world.screenShake - dt * 24);
      if (world.cutsceneElapsed >= 24.0) {
        launchBossCritProjectile();
      }
    }

    // 3C. CHƯỞNG LỰC BẠO KÍCH BAY TỪ TỪ TRONG ĐÚNG 5.0 GIÂY TỚI NHÂN VẬT CHÍNH + ĐẾM NGƯỢC BẢNG 3 CHỮ CÁI!
    else if (world.phase === "boss_crit_flying") {
      world.animTime += dt;
      if (world.critLaunchAnimTimer > 0) {
        world.critLaunchAnimTimer = Math.max(0, world.critLaunchAnimTimer - dt);
      }
      world.critFlightElapsed += dt;

      const fillEl = document.getElementById("crit-timer-fill");
      if (fillEl) {
        const remainPct = Math.max(0, 100 * (1 - world.critFlightElapsed / CRIT_FLIGHT_DURATION));
        fillEl.style.width = `${remainPct.toFixed(1)}%`;
      }

      if (world.critFlightElapsed >= CRIT_FLIGHT_DURATION) {
        triggerCritDefeat();
      }
    }

    // 3D. BÉ CHỌN ĐÚNG CHỮ CÁI -> DỰNG KHIÊN RỒNG CHẶN NỔ TAN CHƯỞNG LỰC RỒI ĐÁNH TIẾP!
    else if (world.phase === "boss_crit_blocked") {
      world.animTime += dt;
      world.critBlockTimer += dt;
      if (world.screenShake > 0) world.screenShake = Math.max(0, world.screenShake - dt * 26);

      if (!world.critShatterSpawned && world.critBlockTimer >= 0.30) {
        world.critShatterSpawned = true;
        world.screenShake = 11;
        AUDIO.sfxWin();
        const impactX = world.heroX + 56;
        const impactY = groundY - 68;
        for (let i = 0; i < 26; i++) {
          const ang = -Math.PI * 0.45 + Math.random() * Math.PI * 0.9;
          const spd = 140 + Math.random() * 340;
          world.critSparks.push({
            x: impactX,
            y: impactY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 60,
            r: 5 + Math.random() * 8,
            color: i % 3 === 0 ? "#FEF08A" : i % 3 === 1 ? "#38BDF8" : cfg.bossCritColor,
            life: 0.85
          });
        }
      }

      world.critSparks.forEach((sp) => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 380 * dt;
        sp.life -= dt * 1.25;
      });
      world.critSparks = world.critSparks.filter((sp) => sp.life > 0);

      if (world.critBlockTimer >= CRIT_BLOCK_DURATION) {
        world.phase = "combat";
        world.critSparks = [];
        updateHudUI();
      }
    }

    // 3E. BÉ CHỌN SAI HOẶC HẾT 5 GIÂY -> TRÚNG CHƯỞNG NGÃ GỤC, CHUẨN BỊ QUAY LẠI HỌC CHỮ MÀN NÀY!
    else if (world.phase === "boss_crit_defeat") {
      world.animTime += dt;
      world.critDefeatTimer += dt;
      if (world.screenShake > 0) world.screenShake = Math.max(0, world.screenShake - dt * 22);
      world.critSparks.forEach((sp) => {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 420 * dt;
        sp.life -= dt * 1.1;
      });
      world.critSparks = world.critSparks.filter((sp) => sp.life > 0);
    }

    // 4. PHA ĂN MỪNG CHIẾN THẮNG (5.8 GIÂY: GIƠ VŨ KHÍ + MƯA CHỮ CÁI + LẮP TRANG BỊ MỚI!)
    else if (world.phase === "celebrating") {
      world.animTime += dt * 1.15;
      world.celebrateTimer += dt;
      if (world.screenShake > 0) world.screenShake = Math.max(0, world.screenShake - dt * 22);

      // Lắp "CẠCH!" món trang bị mới ở giây thứ 1.35!
      if (
        cfg.heroId === "draco" &&
        cfg.equippedCount > world.oldEquippedBeforeDrop &&
        !world.equipDropSnapped &&
        world.celebrateTimer >= 1.35
      ) {
        world.equipDropSnapped = true;
        AUDIO.sfxPowerUp();
      }

      // Hiện nút "➡️ Đi tiếp" khi giọng đọc nhận trang bị đã xong (hoặc sau 4.8s)
      const actBtnEl = document.getElementById("btn-action-main");
      if (canSkipCelebration() && actBtnEl && !actBtnEl.classList.contains("next-stage-btn")) {
        updateHudUI();
      }

      // Cập nhật vật lý bay & nảy tưng tưng cho 38 chữ cái tồn tại lâu trên màn hình!
      world.letterParticles.forEach((lp) => {
        lp.x += lp.vx * dt;
        lp.y += lp.vy * dt;
        lp.vy += 420 * dt;
        lp.vx *= 0.992;
        lp.rot += lp.vrot * dt;
        if (lp.y > groundY - 14 && lp.vy > 0) {
          lp.y = groundY - 14;
          lp.vy = -lp.vy * 0.62;
          lp.vrot *= 0.82;
        }
        if (lp.x < 24 || lp.x > canvas.width - 24) lp.vx = -lp.vx * 0.8;
      });

      world.shatterDebris.forEach((sd) => {
        sd.x += sd.vx * dt;
        sd.y += sd.vy * dt;
        sd.vy += 720 * dt;
        sd.rot += 6 * dt;
        sd.alpha = Math.max(0, sd.alpha - dt * 0.65);
      });

      // Đợi cả hiệu ứng ăn mừng >= 5.8s LẪN giọng đọc nhận trang bị nói xong hoàn toàn mới tự chuyển màn!
      const voiceBusy = AUDIO.isVoicePlaying && AUDIO.isVoicePlaying();
      if (world.celebrateTimer >= CELEBRATE_DURATION && (!voiceBusy || world.celebrateTimer >= 12.5)) {
        finishCelebrationNow();
      }
    }

    // 5. PHA VƯỢT CHƯỚNG NGẠI / MỞ RƯƠNG (Cho các Siêu Nhân khác)
    else if (world.phase === "resolving") {
      world.animTime += dt * 1.35;
      world.resolveProgress += dt * 0.3;
      if (!world.explosionTriggered && world.resolveProgress >= 0.36) {
        world.explosionTriggered = true;
        AUDIO.sfxWin();
        spawnLetterExplosion(world.targetX, groundY, 32);
      }
      world.letterParticles.forEach((lp) => {
        lp.x += lp.vx * dt;
        lp.y += lp.vy * dt;
        lp.vy += 500 * dt;
        lp.rot += lp.vrot * dt;
        if (lp.y > groundY - 12 && lp.vy > 0) {
          lp.y = groundY - 12;
          lp.vy = -lp.vy * 0.58;
        }
      });
      if (world.resolveProgress >= 1) {
        world.phase = "idle";
        world.heroYOffset = 0;
        if (cfg.onActionComplete) cfg.onActionComplete();
      }
    }
  }

  // Vẽ 4 hiệu ứng chiêu thức riêng biệt trong pha chiến đấu (0.5s mỗi chiêu!)
  function drawCombatAttackFX(ctx, style, atkProg, hx, hy, mx, my) {
    const t = Math.max(0, Math.min(1, atkProg));
    ctx.save();

    if (style === "slash") {
      // Kiểu 1: Vệt Chém Vòng Cung Ánh Sáng + Chữ Cái Khổng Lồ!
      const sx = hx + 46 + t * Math.min(115, mx - hx - 40);
      const sy = hy - 58;
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 18 * (1 - t * 0.4);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(sx - 20, sy, 68, -1.2 + t * 0.6, 0.9 + t * 0.5);
      ctx.stroke();

      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 7;
      ctx.stroke();

      ctx.font = "bold 46px Andika, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 4;
      ctx.strokeText(cfg.letterChar, sx + 26, sy);
      ctx.fillStyle = "#FEF08A";
      ctx.fillText(cfg.letterChar, sx + 26, sy);
    } else if (style === "gun") {
      // Kiểu 2: Tia Đạn Laser Súng Lục / Pháo Vai siêu tốc kèm Chữ Cái!
      const startX = hx + 42;
      const startY = hy - 66;
      const curX = startX + (mx - startX) * Math.min(1, t * 1.7);
      const curY = startY + (my - startY) * Math.min(1, t * 1.7);

      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.fillStyle = "#FACC15";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3.5;
      ctx.font = "bold 42px Andika, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeText(cfg.letterChar, curX, curY - 12);
      ctx.fillText(cfg.letterChar, curX, curY - 12);
    } else if (style === "energy") {
      // Kiểu 3: Chưởng Lực Quả Cầu Chữ Cái Khổng Lồ (hoặc Tơ Kép nếu là Người Nhện!)
      RENDERER.drawLetterProjectileAttack(
        ctx,
        cfg.heroId,
        cfg.tier,
        cfg.letterChar,
        hx + 45,
        hy - 68,
        mx,
        my,
        Math.min(1, t * 1.35)
      );
    } else if (style === "shield") {
      // Kiểu 4: Quăng Khiên Boomerang xoay vù vù bay tới Quái Vật rồi vòng về tay!
      const arc = Math.sin(t * Math.PI); // 0 -> 1 (đập Quái Vật) -> 0 (quay về tay!)
      const sx = hx + 28 + (mx - hx - 20) * arc;
      const sy = hy - 62 - Math.sin(t * Math.PI) * 26;
      const shieldImg = window.DRACO_RIG ? window.DRACO_RIG.getGearImage("shield") : null;

      ctx.translate(sx, sy);
      ctx.rotate(t * Math.PI * 5);
      if (shieldImg) {
        ctx.drawImage(shieldImg, -22, -26, 44, 52);
      } else {
        ctx.fillStyle = "#DC2626";
        ctx.strokeStyle = "#FACC15";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.rotate(-t * Math.PI * 5);
      ctx.font = "bold 30px Andika, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3.5;
      ctx.strokeText(cfg.letterChar, 0, 2);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(cfg.letterChar, 0, 2);
    }

    ctx.restore();
  }

  // Vẽ Chưởng Lực Bạo Kích Khổng Lồ đặc trưng theo từng loài Quái Vật (58 quái vật × 16 kiểu đồ họa 60fps riêng biệt!)
  function drawBossCritProjectile(ctx, style, color, skillName, fromX, fromY, toX, toY, prog, animTime) {
    const p = Math.max(0, Math.min(1, prog));
    const cx = fromX + (toX - fromX) * p;
    const cy = fromY + (toY - fromY) * p + Math.sin(animTime * 9) * 5;
    const r = 38 + Math.sin(animTime * 14) * 4;

    ctx.save();

    // Đuôi sao chổi năng lượng kéo dài phía sau chưởng lực
    const tailLen = Math.min(165, Math.abs(cx - fromX));
    const tailGrad = ctx.createLinearGradient(cx, cy, cx + tailLen, cy);
    tailGrad.addColorStop(0, color);
    tailGrad.addColorStop(0.55, color + "66");
    tailGrad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.strokeStyle = tailGrad;
    ctx.lineWidth = style === "sonic_rings" || style === "sonic" ? 24 : 34;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + tailLen, cy);
    ctx.stroke();

    // Hạt năng lượng bay lấp lánh dọc theo đuôi chưởng lực
    for (let k = 0; k < 5; k++) {
      const kt = ((animTime * 3.2 + k * 0.2) % 1);
      const px = cx + kt * tailLen * 0.88;
      const py = cy + Math.sin(animTime * 14 + k * 2.1) * 16 * (1 - kt * 0.5);
      ctx.fillStyle = k % 2 === 0 ? "#FEF08A" : color;
      ctx.globalAlpha = 0.85 * (1 - kt);
      ctx.beginPath();
      ctx.arc(px, py, 4.5 - kt * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Vầng hào quang ngoài rực cháy
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, r * 1.7);
    glow.addColorStop(0, "#FFFFFF");
    glow.addColorStop(0.35, "#FEF08A");
    glow.addColorStop(0.7, color);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(cx, cy);

    if (style === "slash" || style === "katana_wave") {
      // Kiếm khí trăng khuyết kép sắc lẹm chém gió!
      ctx.rotate(Math.sin(animTime * 12) * 0.10);
      [1.28, 0.92].forEach((sc, idx) => {
        ctx.save();
        ctx.translate(idx * 10, 0);
        ctx.fillStyle = idx === 0 ? color : "#FFFFFF";
        ctx.strokeStyle = "#FEF08A";
        ctx.lineWidth = idx === 0 ? 4 : 2.5;
        ctx.beginPath();
        ctx.arc(8, 0, r * sc, Math.PI * 0.56, Math.PI * 1.44, false);
        ctx.quadraticCurveTo(-12, 0, 8 + Math.cos(Math.PI * 0.56) * r * sc, Math.sin(Math.PI * 0.56) * r * sc);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    } else if (style === "crescent_sand") {
      // Lưỡi liềm vàng Anubis xoay tròn giữa cơn bão cát sa mạc!
      ctx.rotate(-animTime * 9.5);
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 3);
        ctx.fillStyle = i === 0 ? "#FACC15" : color;
        ctx.strokeStyle = "#78350F";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(4, 0, r * 1.05, Math.PI * 0.65, Math.PI * 1.55, false);
        ctx.quadraticCurveTo(-6, -4, 4 + Math.cos(Math.PI * 0.65) * r * 1.05, Math.sin(Math.PI * 0.65) * r * 1.05);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === "lance") {
      // Mũi khoan cơ khí xoắn ốc xuyên phá kèm vòng xung kích!
      const wobble = Math.sin(animTime * 28) * 2;
      ctx.translate(0, wobble);
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r * 0.45, 0, 8, r * 0.85, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-r * 1.5, 0);
      ctx.lineTo(r * 0.9, -r * 0.72);
      ctx.lineTo(r * 0.58, 0);
      ctx.lineTo(r * 0.9, r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Rãnh xoắn mũi khoan
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3;
      for (let s = -2; s <= 1; s++) {
        const sx = s * 14 - ((animTime * 90) % 14);
        if (sx > -r * 1.1 && sx < r * 0.6) {
          ctx.beginPath();
          ctx.moveTo(sx, -12);
          ctx.lineTo(sx + 8, 12);
          ctx.stroke();
        }
      }
    } else if (style === "thunder" || style === "thunder_spear") {
      // Mũi thương sấm sét / Cầu lôi điện phóng tia hồ quang zíc-zắc!
      ctx.fillStyle = color;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3.5;
      if (style === "thunder_spear") {
        ctx.beginPath();
        ctx.moveTo(-r * 1.55, 0);
        ctx.lineTo(-r * 0.2, -r * 0.48);
        ctx.lineTo(-r * 0.35, -r * 0.16);
        ctx.lineTo(r * 1.1, -r * 0.26);
        ctx.lineTo(r * 0.55, 0);
        ctx.lineTo(r * 1.1, r * 0.26);
        ctx.lineTo(-r * 0.35, r * 0.16);
        ctx.lineTo(-r * 0.2, r * 0.48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Tia sét zíc-zắc phóng quanh lõi
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.2;
      for (let i = 0; i < 5; i++) {
        const a = animTime * 11 + i * 1.26;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.lineTo(Math.cos(a + 0.22) * (r * 0.72), Math.sin(a + 0.22) * (r * 0.72));
        ctx.lineTo(Math.cos(a - 0.12) * (r * 1.22), Math.sin(a - 0.12) * (r * 1.22));
        ctx.stroke();
      }
    } else if (style === "ice" || style === "ice_shard") {
      // Mũi giáo băng tuyết cực quang + Bông tuyết 6 cánh xoay quanh!
      if (style === "ice_shard") {
        ctx.fillStyle = "#E0F2FE";
        ctx.strokeStyle = "#0284C7";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-r * 1.5, 0);
        ctx.lineTo(-r * 0.15, -r * 0.62);
        ctx.lineTo(r * 0.95, 0);
        ctx.lineTo(-r * 0.15, r * 0.62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.save();
      ctx.rotate(animTime * 4.5);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -r * 0.96);
        ctx.moveTo(-7, -r * 0.62);
        ctx.lineTo(0, -r * 0.78);
        ctx.lineTo(7, -r * 0.62);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (style === "crystal_prism") {
      // Cụm tinh thể pha lê đa diện xoay lấp lánh!
      ctx.rotate(-animTime * 5.2);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2 + 0.3);
        ctx.fillStyle = i % 2 === 0 ? color : "#38BDF8";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.15);
        ctx.lineTo(r * 0.36, -r * 0.2);
        ctx.lineTo(0, r * 0.25);
        ctx.lineTo(-r * 0.36, -r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (style === "gear_saw") {
      // Bánh răng đồng hồ vàng xoay tít như lưỡi cưa cơ khí!
      ctx.rotate(-animTime * 10);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 3.5;
      const teeth = 10;
      ctx.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const rad = i % 2 === 0 ? r * 1.08 : r * 0.78;
        const a = (i * Math.PI) / teeth;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (style === "wave" || style === "water_vortex") {
      // Xoáy nước thủy lôi đại dương sủi bọt trắng xóa!
      ctx.rotate(-animTime * 8.5);
      for (let i = 0; i < 4; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2);
        ctx.strokeStyle = i % 2 === 0 ? "#E0F2FE" : color;
        ctx.lineWidth = 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(6, 0, r * 0.85, 0.2, Math.PI * 1.15);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === "fire" || style === "solar_orb") {
      // Quả cầu mặt trời / Hỏa cầu rực cháy với 8 lưỡi lửa bập bùng!
      ctx.rotate(-animTime * 6);
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        const fl = r * (1.05 + Math.sin(animTime * 20 + i) * 0.18);
        ctx.fillStyle = i % 2 === 0 ? "#EA580C" : "#FACC15";
        ctx.beginPath();
        ctx.moveTo(-10, -r * 0.4);
        ctx.quadraticCurveTo(0, -fl * 1.2, 10, -r * 0.4);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF9C3";
      ctx.beginPath();
      ctx.arc(-4, -3, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === "meteor" || style === "magma_fist") {
      // Thiên thạch dung nham / Cú đấm tên lửa nứt mạch lửa đỏ rực!
      ctx.rotate(style === "meteor" ? -animTime * 4.5 : Math.sin(animTime * 16) * 0.08);
      ctx.fillStyle = "#44403C";
      ctx.strokeStyle = color;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      const pts = 8;
      for (let i = 0; i < pts; i++) {
        const a = (i / pts) * Math.PI * 2;
        const rad = r * (i % 2 === 0 ? 0.98 : 0.82);
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mạch dung nham phát sáng
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -8);
      ctx.lineTo(0, 4);
      ctx.lineTo(r * 0.48, -12);
      ctx.moveTo(0, 4);
      ctx.lineTo(-6, r * 0.52);
      ctx.stroke();
    } else if (style === "shadow_claw") {
      // Ba vệt móng vuốt tia chớp tím xé toạc không gian!
      [-18, 0, 18].forEach((dy, idx) => {
        ctx.fillStyle = idx === 1 ? "#FEF08A" : color;
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-r * 1.35 + Math.abs(dy) * 0.4, dy);
        ctx.quadraticCurveTo(0, dy - 10, r * 0.95, dy - 3);
        ctx.quadraticCurveTo(0, dy + 4, -r * 1.35 + Math.abs(dy) * 0.4, dy);
        ctx.fill();
        ctx.stroke();
      });
    } else if (style === "sonic" || style === "sonic_rings") {
      // Vòng sóng siêu âm cộng hưởng lan tỏa phía trước!
      for (let i = 0; i < 3; i++) {
        const offX = -i * 18;
        const ry = r * (1.08 - i * 0.22) * (1 + Math.sin(animTime * 16 + i) * 0.08);
        ctx.strokeStyle = i === 0 ? "#FEF08A" : color;
        ctx.lineWidth = 5 - i;
        ctx.beginPath();
        ctx.ellipse(offX, 0, 11, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (style === "ankh_beam") {
      // Quyền trượng Hào Quang Nhân Sư Vàng – vòng mặt trời Ai Cập tỏa tia sáng lam ngọc!
      ctx.rotate(Math.sin(animTime * 10) * 0.12);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 + animTime * 3.2;
        ctx.strokeStyle = i % 2 === 0 ? "#FEF08A" : color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45);
        ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
        ctx.stroke();
      }
      ctx.strokeStyle = "#FACC15";
      ctx.fillStyle = color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(-6, 0, r * 0.56, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r * 0.02, 0);
      ctx.lineTo(r * 1.05, 0);
      ctx.moveTo(r * 0.36, -r * 0.45);
      ctx.lineTo(r * 0.36, r * 0.45);
      ctx.stroke();
    } else if (style === "turbo_wheel") {
      // Bánh Xe Lửa Siêu Tốc Độ Công Thức Đỏ xoáy rực lửa trên đường đua!
      for (let i = 0; i < 6; i++) {
        const fl = r * (0.95 + Math.sin(animTime * 24 + i) * 0.22);
        ctx.fillStyle = i % 2 === 0 ? "#EF4444" : "#FACC15";
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.85 + i * 9);
        ctx.lineTo(fl * 1.35, -r * 0.65 + i * 9);
        ctx.lineTo(8, -r * 0.45 + i * 9);
        ctx.fill();
      }
      ctx.save();
      ctx.rotate(-animTime * 16);
      ctx.fillStyle = "#1E293B";
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 3.5;
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52);
        ctx.stroke();
      }
      ctx.restore();
    } else if (style === "magnet_wave") {
      // Nam Châm Điện Chữ U phóng vòng sóng từ trường hồ quang xanh!
      for (let i = 0; i < 3; i++) {
        const pulse = ((animTime * 3.2 + i * 0.33) % 1);
        ctx.strokeStyle = i % 2 === 0 ? "#67E8F9" : "#FEF08A";
        ctx.lineWidth = 4.5 * (1 - pulse * 0.5);
        ctx.beginPath();
        ctx.arc(-r * 0.35 - pulse * 26, 0, r * (0.45 + pulse * 0.55), Math.PI * 0.62, Math.PI * 1.38);
        ctx.stroke();
      }
      ctx.lineWidth = 11;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#2563EB";
      ctx.beginPath();
      ctx.arc(4, 0, r * 0.52, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.stroke();
      ctx.fillStyle = "#EF4444";
      ctx.fillRect(-r * 0.58, -r * 0.68, r * 0.62, 13);
      ctx.fillRect(-r * 0.58, r * 0.52 - 11, r * 0.62, 13);
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(-r * 0.72, -r * 0.68, 9, 13);
      ctx.fillRect(-r * 0.72, r * 0.52 - 11, 9, 13);
    } else if (style === "torpedo_jet") {
      // Ngư Lôi / Tên Lửa Siêu Thanh phun lửa phản lực xanh-cam rực sáng!
      const bob = Math.sin(animTime * 22) * 2.5;
      ctx.translate(0, bob);
      ctx.fillStyle = "#F97316";
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -11);
      ctx.lineTo(r * (1.55 + Math.sin(animTime * 32) * 0.25), 0);
      ctx.lineTo(r * 0.72, 11);
      ctx.fill();
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -6);
      ctx.lineTo(r * 1.22, 0);
      ctx.lineTo(r * 0.72, 6);
      ctx.fill();

      ctx.fillStyle = "#F8FAFC";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-r * 1.35, 0);
      ctx.quadraticCurveTo(-r * 0.55, -r * 0.48, r * 0.75, -r * 0.36);
      ctx.lineTo(r * 0.75, r * 0.36);
      ctx.quadraticCurveTo(-r * 0.55, r * 0.48, -r * 1.35, 0);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-r * 1.35, 0);
      ctx.lineTo(-r * 0.72, -r * 0.30);
      ctx.lineTo(-r * 0.72, r * 0.30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (style === "wrecking_ball") {
      // Quả Cầu Thép Gai / Con Lăn Đại Lực kèm mắt xích công trình xoay mạnh!
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 5;
      for (let c = 1; c <= 3; c++) {
        ctx.beginPath();
        ctx.ellipse(r * 0.72 + c * 14, -c * 4, 8, 5, -0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.rotate(-animTime * 9);
      ctx.fillStyle = "#334155";
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.18) * r * 0.72, Math.sin(a - 0.18) * r * 0.72);
        ctx.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18);
        ctx.lineTo(Math.cos(a + 0.18) * r * 0.72, Math.sin(a + 0.18) * r * 0.72);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(-6, -6, r * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (style === "pearl_bubble") {
      // Ngọc Trai Đại Dương lấp lánh cầu vồng xoay quanh bởi bong bóng nước!
      const pg = ctx.createRadialGradient(-8, -8, 4, 0, 0, r * 0.88);
      pg.addColorStop(0, "#FFFFFF");
      pg.addColorStop(0.55, "#FBCFE8");
      pg.addColorStop(1, color);
      ctx.fillStyle = pg;
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = animTime * 5.5 + (i * Math.PI) / 3;
        const bx = Math.cos(a) * r * 1.12;
        const by = Math.sin(a) * r * 0.92;
        ctx.fillStyle = i % 2 === 0 ? "rgba(224, 242, 254, 0.92)" : "#F472B6";
        ctx.beginPath();
        ctx.arc(bx, by, 6 + (i % 2) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === "star_nova") {
      // Ngôi sao phép thuật 5 cánh xoay lấp lánh ngàn sao!
      ctx.rotate(-animTime * 6.5);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.48;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // galaxy / vortex / plasma: Hố đen xoáy ngân hà & cầu năng lượng đa quỹ đạo!
      ctx.rotate(-animTime * 7.5);
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 4.5;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.98, a, a + 0.82);
        ctx.stroke();
      }
      ctx.fillStyle = style === "galaxy" ? "#1E1B4B" : color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(-4, -4, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Tên tuyệt chiêu nhỏ bay ngay phía dưới quả cầu chưởng lực
    ctx.font = "800 15px 'Baloo 2', sans-serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4;
    ctx.strokeText(`☄️ ${skillName}`, cx, cy + r + 18);
    ctx.fillStyle = "#FEF08A";
    ctx.fillText(`☄️ ${skillName}`, cx, cy + r + 18);

    ctx.restore();
  }

  function render() {
    if (!ctx || !canvas) return;
    const W = canvas.width;
    const H = canvas.height;
    // Đặt chân nhân vật đứng chính giữa dải mặt đường phẳng của background!
    const groundY = getGroundY();
    // Tự động phóng to nhân vật tỷ lệ cân đối, không bóp dẹt trên mọi màn hình!
    const heroScale = Math.max(1.15, Math.min(2.4, (H * 0.44) / 124, (W * 0.30) / 110));
    const monsterScale = Math.max(1.05, Math.min(2.05, (H * 0.42) / 142, (W * 0.30) / 130));
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0) || input.canvasTouchDir;

    ctx.save();
    if (world.screenShake > 0) {
      ctx.translate((Math.random() - 0.5) * world.screenShake, (Math.random() - 0.5) * world.screenShake);
    }

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // 1. VẼ BỐI CẢNH PARALLAX MƯỢT THEO THỊ GIÁC XA-GẦN (Zoom dư 18% hai bên -> KHÔNG BAO GIỜ lộ khoảng trắng!)
    const stageBg = getStageBg(cfg.variantIdx);
    if (stageBg) {
      const bgScale = Math.max((W * 1.18) / stageBg.naturalWidth, H / stageBg.naturalHeight);
      const drawW = stageBg.naturalWidth * bgScale;
      const drawH = stageBg.naturalHeight * bgScale;
      const maxShift = Math.max(0, (drawW - W) * 0.5);
      world.bgParallaxX = Math.max(-maxShift, Math.min(maxShift, world.bgParallaxX));
      ctx.drawImage(stageBg, (W - drawW) / 2 + world.bgParallaxX, H - drawH, drawW, drawH);
      ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = "#F1F5F9";
      world.skyline.forEach((b) => {
        ctx.fillRect(b.x, groundY - b.h, b.w, b.h);
      });
      ctx.fillStyle = "#E2E8F0";
      world.clouds.forEach((c) => {
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.w, 16, 8);
        ctx.fill();
      });
    }

    // 2. MẶT ĐƯỜNG CHẠY 2D (chỉ vẽ vạch đường dự phòng khi chưa có ảnh background)
    if (!stageBg) {
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 3;
      for (let x = -world.groundScroll; x < W; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, groundY + 18);
        ctx.lineTo(x + 20, groundY + 18);
        ctx.stroke();
      }
    }

    world.dust.forEach((d) => {
      ctx.fillStyle = `rgba(148, 163, 184, ${d.life * 0.5})`;
      ctx.beginPath();
      ctx.arc(d.x, groundY - 4, d.r, 0, Math.PI * 2);
      ctx.fill();
    });

    if (!world.bonusStar.collected && world.phase === "running") {
      ctx.font = "30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⭐", world.bonusStar.x, groundY + world.bonusStar.yOffset);
    }

    // 3. TÍNH TRẠNG THÁI NHÂN VẬT CHÍNH
    let drawHeroX = world.heroX;
    let drawHeroY = groundY + world.heroYOffset;
    let heroState = "idle";
    let heroExtra = { facing: world.heroFacing };

    if (world.phase === "running") {
      if (world.heroYOffset < -5) heroState = "jump";
      else if (moveDir !== 0) heroState = "run";
      else heroState = "idle";
    } else if (world.phase === "freezing" || world.phase === "frozen") {
      heroState = "idle";
    } else if (world.phase === "combat") {
      if (world.heroAtkTimer > 0) {
        const atkProg = 1 - world.heroAtkTimer / ATTACK_DURATION;
        heroState = "attack";
        heroExtra.attackStyle = world.heroAtkStyle;
        heroExtra.attackProg = atkProg;
        // Lao nhẹ về phía trước khi chém kiếm / đấm cận chiến!
        if (world.heroAtkStyle === "slash") {
          drawHeroX += Math.sin(atkProg * Math.PI) * Math.min(70, Math.max(0, world.targetX - world.heroX - 95));
        }
      } else if (world.heroHurtTimer > 0) {
        heroState = "hurt";
        drawHeroX -= 10;
      } else if (world.heroYOffset < -5) {
        heroState = "jump";
      } else if (world.autoApproachAttack || moveDir !== 0) {
        heroState = "run";
      } else {
        heroState = "idle";
      }
    } else if (world.phase === "boss_crit_shout" || world.phase === "boss_crit_flying") {
      heroState = "idle";
      heroExtra.facing = 1;
    } else if (world.phase === "boss_crit_blocked") {
      heroState = "defend";
      heroExtra.facing = 1;
      heroExtra.shieldChar = cfg.letterChar;
    } else if (world.phase === "boss_crit_defeat") {
      heroState = "defeated";
      heroExtra.facing = 1;
    } else if (world.phase === "celebrating") {
      heroState = "celebrate";
      heroExtra.facing = 1;
    } else if (world.phase === "resolving") {
      const p = world.resolveProgress;
      if (cfg.encounterType === "obstacle") {
        drawHeroX = world.heroX + p * (world.targetX - world.heroX + 190);
        drawHeroY = groundY - Math.sin(p * Math.PI) * 150;
        heroState = cfg.heroId === "spider" && p < 0.78 ? "swing" : "jump";
      } else {
        drawHeroX = world.heroX + Math.min(1, p * 1.8) * (world.targetX - world.heroX - 30);
        heroState = "celebrate";
      }
    }

    // 4. VẼ QUÁI VẬT (CÙNG PHẢN ĐÒN, VẬN CHƯỞNG BẠO KÍCH, THANH MÁU 10-15 HP + VÒNG TÂM NGẮM!)
    let monsterDrawX = world.targetX;
    let monsterHitProg = 0;
    let monsterState = "idle";

    if (world.phase === "combat") {
      if (world.monsterAtkTimer > 0) {
        const mProg = 1 - world.monsterAtkTimer / MONSTER_ATK_DURATION;
        monsterDrawX -= Math.sin(mProg * Math.PI) * 65;
        monsterState = "attack";
      } else if (world.monsterHitFlash > 0) {
        monsterDrawX += Math.sin(world.animTime * 90) * 8;
        monsterState = "hurt";
      }
    } else if (world.phase === "boss_crit_shout") {
      monsterState = "charge";
    } else if (world.phase === "boss_crit_flying") {
      if (world.critLaunchAnimTimer > 0) {
        monsterState = "attack";
        monsterDrawX -= Math.sin((world.critLaunchAnimTimer / 0.45) * Math.PI) * 28;
      }
    } else if (world.phase === "celebrating") {
      // Vỡ tan dần trong 0.9 giây đầu của màn ăn mừng
      monsterHitProg = Math.min(1, world.celebrateTimer / 0.85);
    }

    if (world.phase !== "idle" && !(world.phase === "celebrating" && monsterHitProg >= 1)) {
      ctx.save();
      ctx.translate(monsterDrawX, groundY);
      ctx.scale(monsterScale, monsterScale);
      RENDERER.drawEncounterTarget(
        ctx,
        cfg.encounterType,
        cfg.variantIdx,
        0,
        0,
        world.animTime,
        monsterHitProg,
        monsterState
      );
      ctx.restore();

      // Hiệu ứng Chưởng lực phản công mang màu sắc đặc trưng của từng Quái Vật (trong 0.5s phản đòn!)
      if (world.phase === "combat" && world.monsterAtkTimer > 0) {
        const mProg = 1 - world.monsterAtkTimer / MONSTER_ATK_DURATION;
        const fx = monsterDrawX - 35 - (monsterDrawX - drawHeroX - 50) * mProg;
        const fy = groundY - 68;
        const cCol = cfg.bossCritColor || "#F97316";
        ctx.save();
        ctx.strokeStyle = cCol;
        ctx.lineWidth = 10 * (1 - mProg * 0.4);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(Math.min(monsterDrawX - 30, fx + 48), fy);
        ctx.stroke();

        ctx.fillStyle = cCol;
        ctx.beginPath();
        ctx.arc(fx, fy, 20 * (1 - mProg * 0.3), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#FEF08A";
        ctx.beginPath();
        ctx.arc(fx, fy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Huy hiệu chữ cái (khi đang đi tới) HOẶC Thanh Máu 4-6 đòn + Vòng ngắm chạm (khi đang chiến đấu!)
      const badgeTopY = Math.max(66, groundY - Math.round(176 * monsterScale));
      if (world.phase === "running" || world.phase === "freezing") {
        ctx.save();
        ctx.translate(world.targetX, badgeTopY);
        ctx.fillStyle = "#FEF08A";
        ctx.strokeStyle = "#EA580C";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#DC2626";
        ctx.font = "bold 30px Andika, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(cfg.letterChar, 0, 1);
        ctx.restore();
      } else if (
        world.phase === "combat" ||
        world.phase === "boss_crit_shout" ||
        world.phase === "boss_crit_flying" ||
        world.phase === "boss_crit_blocked"
      ) {
        ctx.save();
        if (world.monsterMaxHp >= 10) {
          // Thanh máu Boss 10-15 HP chia vạch siêu rõ cho Chiến Binh Rồng Sấm!
          const barW = 206;
          const bx = Math.max(16, Math.min(W - barW - 16, monsterDrawX - barW / 2));
          const by = badgeTopY - 16;
          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          ctx.strokeStyle = "#FACC15";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(bx, by, barW, 32, 16);
          ctx.fill();
          ctx.stroke();

          const innerW = barW - 14;
          const fillW = Math.max(0, (world.monsterHp / world.monsterMaxHp) * innerW);
          const hpGrad = ctx.createLinearGradient(bx + 7, 0, bx + 7 + innerW, 0);
          hpGrad.addColorStop(0, "#EF4444");
          hpGrad.addColorStop(1, "#F97316");
          ctx.fillStyle = hpGrad;
          ctx.beginPath();
          ctx.roundRect(bx + 7, by + 6, fillW, 20, 10);
          ctx.fill();

          ctx.font = "900 15px 'Baloo 2', sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.strokeStyle = "#0F172A";
          ctx.lineWidth = 3.5;
          ctx.strokeText(`❤️ ${world.monsterHp} / ${world.monsterMaxHp}`, bx + barW / 2, by + 16.5);
          ctx.fillStyle = "#FFFFFF";
          ctx.fillText(`❤️ ${world.monsterHp} / ${world.monsterMaxHp}`, bx + barW / 2, by + 16.5);
        } else {
          // Thanh máu 4-6 trái tim cho 5 Siêu Nhân còn lại
          const barW = world.monsterMaxHp * 24 + 14;
          const bx = monsterDrawX - barW / 2;
          const by = badgeTopY - 14;
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          ctx.strokeStyle = "#EF4444";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(bx, by, barW, 34, 17);
          ctx.fill();
          ctx.stroke();

          for (let i = 0; i < world.monsterMaxHp; i++) {
            ctx.font = "19px sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(i < world.monsterHp ? "❤️" : "🖤", bx + 19 + i * 24, by + 18);
          }
        }

        if (world.phase === "combat") {
          // Vòng tròn gợi ý "👆 Chạm đánh!" nhấp nháy quanh Quái Vật
          const pulse = 1 + Math.sin(world.animTime * 8) * 0.08;
          ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
          ctx.lineWidth = 3;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(monsterDrawX, groundY - 68 * monsterScale, 68 * monsterScale * pulse, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      }
    }

    // 5. VẼ SIÊU ANH HÙNG (Phóng to cao ~1/2 chiều cao khung hình!)
    const keepOldGear =
      world.phase === "boss_ready" ||
      world.phase === "combat" ||
      world.phase === "boss_crit_shout" ||
      world.phase === "boss_crit_flying" ||
      world.phase === "boss_crit_blocked" ||
      world.phase === "boss_crit_defeat" ||
      (world.phase === "celebrating" && world.celebrateTimer < 1.35);

    const displayTier = keepOldGear ? world.oldTierBeforeEquip : cfg.tier;
    const displayEq = cfg.heroId === "draco" && keepOldGear ? world.oldEquippedBeforeDrop : cfg.equippedCount || 0;

    RENDERER.drawHero(ctx, cfg.heroId, displayTier, drawHeroX, drawHeroY, world.animTime, heroState, heroScale, {
      ...heroExtra,
      equippedCount: displayEq
    });

    // 5B. BIỂU TƯỢNG ĐỐI ĐẦU "⚡ VS ⚡" TRONG CẢNH CHỜ CHIẾN ĐẤU PHÍA DƯỚI BÀI HỌC!
    if (world.phase === "frozen" && cfg.encounterType === "monster") {
      const midX = (drawHeroX + monsterDrawX) / 2;
      const midY = groundY - 78;
      const vsPulse = 1 + Math.sin(world.animTime * 6) * 0.08;
      ctx.save();
      ctx.translate(midX, midY);
      ctx.scale(vsPulse, vsPulse);
      ctx.font = "900 28px 'Baloo 2', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 6;
      ctx.strokeText("⚡ VS ⚡", 0, 0);
      ctx.fillStyle = "#EA580C";
      ctx.fillText("⚡ VS ⚡", 0, 0);
      ctx.restore();
    }

    // 5C. BONG BÓNG THOẠI HÙNG HỒN CỦA QUÁI VẬT (Nằm hẳn trên cao, không che đầu Quái Vật!)
    if ((world.phase === "boss_intro" || world.phase === "boss_ready" || world.phase === "boss_crit_shout") && world.bossSpeechText) {
      const bubbleAnchorY = Math.max(155, groundY - Math.round(172 * monsterScale) - 18);
      drawBossSpeechBubble(ctx, monsterDrawX, bubbleAnchorY, cfg.bossName || "Quái Vật", world.bossSpeechText, world.bossSpeechIsReady, W);
    }

    // 5D. CHƯỞNG LỰC BẠO KÍCH BAY 5 GIÂY & HIỆU ỨNG VA KHIÊN TAN BIẾN!
    if (world.phase === "boss_crit_flying") {
      const prog = Math.min(1, world.critFlightElapsed / CRIT_FLIGHT_DURATION);
      drawBossCritProjectile(
        ctx,
        cfg.bossCritStyle,
        cfg.bossCritColor,
        cfg.bossCritSkillName,
        monsterDrawX - 38,
        groundY - 74,
        drawHeroX + 24,
        drawHeroY - 66,
        prog,
        world.animTime
      );
    } else if (world.phase === "boss_crit_blocked" && !world.critShatterSpawned) {
      const hitShieldProg = Math.min(1, world.critBlockTimer / 0.30);
      const curProg = world.critBlockStartProg + (1 - world.critBlockStartProg) * hitShieldProg;
      drawBossCritProjectile(
        ctx,
        cfg.bossCritStyle,
        cfg.bossCritColor,
        cfg.bossCritSkillName,
        monsterDrawX - 38,
        groundY - 74,
        drawHeroX + 48 * heroScale * 0.7,
        drawHeroY - 66,
        curProg,
        world.animTime
      );
    }

    if (world.critSparks.length > 0) {
      world.critSparks.forEach((sp) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.life);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // Vòng năng lượng bảo vệ nhân vật khi Quái Vật phản đòn!
    if (world.phase === "combat" && world.heroHurtTimer > 0) {
      ctx.save();
      ctx.strokeStyle = "#38BDF8";
      ctx.fillStyle = "rgba(56, 189, 248, 0.22)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(drawHeroX, drawHeroY - 62, 64, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 6. VẼ CHIÊU THỨC CHIẾN ĐẤU (4 KIỂU CHIÊU LUÂN PHIÊN TRONG 0.5s!)
    if (world.phase === "combat" && world.heroAtkTimer > 0) {
      const atkProg = 1 - world.heroAtkTimer / ATTACK_DURATION;
      drawCombatAttackFX(ctx, world.heroAtkStyle, atkProg, drawHeroX, drawHeroY, monsterDrawX, groundY - 62);
    }

    // Popups chữ cái nhỏ mỗi đòn đánh trúng
    world.hitPopups.forEach((hp) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, hp.life);
      ctx.font = "bold 38px Andika, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 5;
      ctx.strokeText(hp.text, hp.x, hp.y);
      ctx.fillStyle = "#EA580C";
      ctx.fillText(hp.text, hp.x, hp.y);
      ctx.restore();
    });

    // 7. MÀN ĂN MỪNG KÉO DÀI 5.8s: CHỮ CÁI KHỔNG LỒ GIỮA TRỜI + MƯA 38 CHỮ CÁI + LẮP TRANG BỊ MỚI!
    if (world.phase === "celebrating" || world.phase === "resolving") {
      // Mảnh vỡ quái vật
      world.shatterDebris.forEach((sd) => {
        ctx.save();
        ctx.globalAlpha = sd.alpha;
        ctx.translate(sd.x, sd.y);
        ctx.rotate(sd.rot);
        ctx.fillStyle = sd.color;
        ctx.fillRect(-sd.w / 2, -sd.w / 2, sd.w, sd.w * 0.7);
        ctx.restore();
      });

      // MƯA 38 CHỮ CÁI BAY & NẢY TƯNG TƯNG TỒN TẠI LÂU TRÊN MÀN HÌNH!
      world.letterParticles.forEach((lp) => {
        ctx.save();
        ctx.translate(lp.x, lp.y);
        ctx.rotate(lp.rot);
        ctx.font = `bold ${Math.round(lp.size)}px Andika, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 5;
        ctx.strokeText(lp.char, 0, 0);
        ctx.fillStyle = lp.color;
        ctx.fillText(lp.char, 0, 0);
        ctx.restore();
      });

      if (world.phase === "celebrating") {
        // CHỮ CÁI KHỔNG LỒ PHÁT SÁNG CHÍNH GIỮA BẦU TRỜI ĐỂ BÉ NHỚ LÂU!
        const popScale = Math.min(1, world.celebrateTimer * 2.8) + Math.sin(world.animTime * 6) * 0.05;
        ctx.save();
        ctx.translate(W * 0.56, Math.max(125, H * 0.34));
        ctx.scale(popScale, popScale);
        const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 92);
        glow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
        glow.addColorStop(0.65, "rgba(251, 146, 60, 0.45)");
        glow.addColorStop(1, "rgba(251, 146, 60, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, 92, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = "#EA580C";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, 56, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = "bold 76px Andika, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#DC2626";
        ctx.fillText(cfg.letterChar, 0, 3);
        ctx.restore();

        // Món trang bị mới bay sang lắp "CẠCH!" lên Chiến Binh Rồng Sấm!
        if (cfg.heroId === "draco" && window.DRACO_RIG && cfg.equippedCount > world.oldEquippedBeforeDrop) {
          const newGear = window.DRACO_RIG.getGearInfo(cfg.equippedCount);
          if (world.celebrateTimer >= 0.45 && world.celebrateTimer < 1.35) {
            const flyProg = (world.celebrateTimer - 0.45) / 0.9;
            window.DRACO_RIG.drawEquipFlyIn(ctx, cfg.equippedCount, world.targetX, groundY - 64, drawHeroX, drawHeroY - 64, flyProg);
          } else if (world.celebrateTimer >= 1.35) {
            const flashAlpha = Math.max(0, 1 - (world.celebrateTimer - 1.35) / 0.9);
            if (flashAlpha > 0) {
              ctx.save();
              ctx.globalAlpha = flashAlpha * 0.78;
              const g = ctx.createLinearGradient(drawHeroX - 55, 0, drawHeroX + 55, 0);
              g.addColorStop(0, "rgba(250,204,21,0)");
              g.addColorStop(0.5, "#FEF08A");
              g.addColorStop(1, "rgba(250,204,21,0)");
              ctx.fillStyle = g;
              ctx.fillRect(drawHeroX - 55, 0, 110, groundY);
              ctx.restore();
            }

            // Biển tên trang bị mới lắp nổi bật!
            ctx.save();
            ctx.fillStyle = "#FEF9C3";
            ctx.strokeStyle = "#EA580C";
            ctx.lineWidth = 3.5;
            const label = `⚡ LẮP MỚI (${cfg.equippedCount}/29): ${newGear.name} (${newGear.level})!`;
            ctx.font = "900 18px 'Baloo 2', sans-serif";
            const tw = Math.min(W - 30, ctx.measureText(label).width + 34);
            const bx = Math.max(15, Math.min(W - tw - 15, drawHeroX - tw / 2 + 70));
            const by = Math.max(58, drawHeroY - 195);
            ctx.beginPath();
            ctx.roundRect(bx, by, tw, 40, 16);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#9A3412";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(label, bx + tw / 2, by + 21);
            ctx.restore();
          }
        }
      }
    }

    // 8. VÒNG SÓNG NGƯNG ĐỌNG THỜI GIAN
    if (world.phase === "freezing") {
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${1 - world.freezePulse})`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(drawHeroX + 20, drawHeroY - 45, world.freezePulse * 340, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  // Vẽ Bong Bóng Thoại Hùng Hồn trên đầu Quái Vật (tự xuống dòng rõ đẹp, đuôi trỏ vào Quái Vật!)
  function drawBossSpeechBubble(ctx, anchorX, anchorY, bossName, text, isReadyMode, canvasW) {
    ctx.save();
    const maxW = Math.min(540, canvasW - 60);
    ctx.font = "800 20px 'Baloo 2', sans-serif";

    const words = text.split(" ");
    const lines = [];
    let cur = "";
    words.forEach((w) => {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxW - 44 && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    });
    if (cur) lines.push(cur);

    const lineH = 28;
    const boxW = Math.min(maxW, Math.max(280, ...lines.map((l) => ctx.measureText(l).width + 48)));
    const boxH = 38 + lines.length * lineH + 14;
    const bx = Math.max(20, Math.min(canvasW - boxW - 20, anchorX - boxW * 0.68));
    const by = Math.max(58, anchorY - boxH);

    // Khung bong bóng rực rỡ uy lực
    ctx.fillStyle = isReadyMode ? "#FEF9C3" : "#FFF1F2";
    ctx.strokeStyle = isReadyMode ? "#EA580C" : "#DC2626";
    ctx.lineWidth = 4;
    ctx.shadowColor = "rgba(15, 23, 42, 0.2)";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 22);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.stroke();

    // Đuôi tam giác chỉ xuống Quái Vật
    const tailX = Math.max(bx + 30, Math.min(bx + boxW - 30, anchorX - 10));
    ctx.beginPath();
    ctx.moveTo(tailX - 14, by + boxH - 2);
    ctx.lineTo(tailX + 4, by + boxH + 18);
    ctx.lineTo(tailX + 16, by + boxH - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tên Quái Vật + Loa 🔊
    ctx.fillStyle = isReadyMode ? "#9A3412" : "#991B1B";
    ctx.font = "900 16px 'Baloo 2', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(`🔊 ${bossName}:`, bx + 20, by + 10);

    // Nội dung lời thách đấu / khiêu chiến
    ctx.fillStyle = "#0F172A";
    ctx.font = "800 20px 'Baloo 2', sans-serif";
    lines.forEach((line, idx) => {
      ctx.fillText(line, bx + 20, by + 36 + idx * lineH);
    });

    ctx.restore();
  }

  return {
    init,
    stop,
    startRunToEncounter,
    resolveEncounter,
    triggerJump,
    triggerHeroAttack,
    openLessonAfterBossIntro,
    beginCombatAfterBossReady,
    resetToFrozenLesson
  };
})();
