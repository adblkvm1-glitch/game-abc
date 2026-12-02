// Ứng dụng chính: HÀNH TRÌNH SIÊU ANH HÙNG 29 CHỮ CÁI – BÉ DŨNG
// - Đồ họa 2D chạy ngang kiểu Chrome Dino + 6 Siêu Anh Hùng sống động (Nhện, Hulk, Transformer, Giáp Sắt, Sấm Sét, Khủng Long Máy)
// - Xuất phát từ tay không (0/29) -> Gặp Quái thú / Chướng ngại vật / Rương trang bị -> NGƯNG ĐỌNG THỜI GIAN
// - Học xong 1 chữ cái (100% trực quan không cần biết đọc, nét chữ khổng lồ, phát âm rõ ràng) -> Tung chiêu / Mặc giáp mới!
// - Đầy đủ 29 chữ cái + Chế độ Săn Quái Ôn Bài + Nút Reset về tay không cho từng Siêu Anh Hùng!

(function () {
  const DATA = window.GAME_DATA;
  const PROFILE = window.GAME_PROFILE;
  const AUDIO = window.GAME_AUDIO;
  const SPEECH = window.GAME_SPEECH;
  const RENDERER = window.HERO_RENDERER;
  const RUNNER = window.RUNNER_ENGINE;

  function getStorageKey() {
    return PROFILE ? PROFILE.getActive().storageKey : "DUNG_SUPERHERO_ABC_V3";
  }
  function childName() {
    return PROFILE ? PROFILE.getChildName() : "Dũng";
  }
  let pendingAutoTimer = null;
  let homePreviewRaf = null;

  function clearAutoTimer() {
    if (pendingAutoTimer) {
      clearTimeout(pendingAutoTimer);
      pendingAutoTimer = null;
    }
  }

  function scheduleAutoAdvance(fn, delayMs = 600) {
    clearAutoTimer();
    pendingAutoTimer = setTimeout(() => {
      pendingAutoTimer = null;
      fn();
    }, delayMs);
  }

  // ================= TRẠNG THÁI LƯU TRỮ =================
  function createDefaultState() {
    const progress = {};
    DATA.LETTERS.forEach((l) => {
      progress[l.id] = {
        attempts: 0,
        firstTryHits: 0,
        mastered: false,
        confusedWith: {}
      };
    });

    const heroProgress = {};
    RENDERER.HERO_ROSTER.forEach((h) => {
      heroProgress[h.id] = {
        completed: [],
        reviewNeeded: []
      };
    });

    return {
      selectedHero: "spider",
      stars: 0,
      restMinutes: 12,
      progress,
      heroProgress
    };
  }

  let state = loadState();

  function loadState() {
    try {
      const raw = localStorage.getItem(getStorageKey());
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const def = createDefaultState();
      const mergedHeroes = { ...def.heroProgress };
      if (parsed.heroProgress) {
        RENDERER.HERO_ROSTER.forEach((h) => {
          if (parsed.heroProgress[h.id]) {
            mergedHeroes[h.id] = {
              completed: Array.isArray(parsed.heroProgress[h.id].completed) ? parsed.heroProgress[h.id].completed : [],
              reviewNeeded: Array.isArray(parsed.heroProgress[h.id].reviewNeeded) ? parsed.heroProgress[h.id].reviewNeeded : []
            };
          }
        });
      }
      return {
        ...def,
        ...parsed,
        progress: { ...def.progress, ...(parsed.progress || {}) },
        heroProgress: mergedHeroes
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(state));
    } catch (_) {}
    document.getElementById("total-stars").textContent = state.stars;
  }

  function applyActiveProfileUI() {
    const prof = PROFILE ? PROFILE.getActive() : { id: "dung", name: "Dũng", upperName: "DŨNG" };
    document.title = `Hành Trình Siêu Anh Hùng 29 Chữ Cái – Bé ${prof.name}`;
    document.querySelectorAll(".profile-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.profileId === prof.id);
    });
    const homeName = document.getElementById("home-child-name");
    if (homeName) homeName.textContent = prof.name;
    const restDesc = document.getElementById("rest-modal-desc");
    if (restDesc) {
      restDesc.textContent = `Hôm nay ${prof.name} đã chiến đấu và học chữ siêu giỏi! Con đứng dậy vươn vai, uống nước và mai phiêu lưu tiếp nhé!`;
    }
    const certName = document.getElementById("cert-child-name");
    if (certName) certName.textContent = `BÉ ${prof.upperName}`;
    const parentTitle = document.getElementById("parent-matrix-title");
    if (parentTitle) {
      parentTitle.textContent = `📊 Mức độ ghi nhớ 29 chữ cái (Bấm vào chữ để cho ${prof.name} luyện ngay):`;
    }
    const starsEl = document.getElementById("total-stars");
    if (starsEl) starsEl.textContent = state.stars;
  }

  function switchProfile(profileId) {
    if (!PROFILE) return;
    const currentId = PROFILE.getActive().id;
    if (currentId === profileId) {
      AUDIO.sfxPop();
      return;
    }
    clearAutoTimer();
    SPEECH.stopAll();
    AUDIO.stopVoice();
    PROFILE.setActive(profileId);
    state = loadState();
    activeSeconds = 0;
    restShown = false;
    ["modal-rest", "modal-parent", "modal-certificate", "modal-math-gate"].forEach((mid) => {
      const m = document.getElementById(mid);
      if (m) m.classList.add("hidden");
    });
    applyActiveProfileUI();
    AUDIO.sfxPop();
    switchScreen("screen-map");
    if (AUDIO.playWelcome) AUDIO.playWelcome();
  }

  function getHeroProg(heroId) {
    if (!state.heroProgress[heroId]) {
      state.heroProgress[heroId] = { completed: [], reviewNeeded: [] };
    }
    return state.heroProgress[heroId];
  }

  function recordResult(targetId, isFirstTry, wrongClickedId) {
    const p = state.progress[targetId];
    const hp = getHeroProg(session.heroId);
    if (wrongClickedId) {
      if (p) p.confusedWith[wrongClickedId] = (p.confusedWith[wrongClickedId] || 0) + 1;
      if (!hp.reviewNeeded.includes(targetId)) hp.reviewNeeded.push(targetId);
    } else {
      if (p) {
        p.attempts += 1;
        if (isFirstTry) {
          p.firstTryHits += 1;
          if (p.firstTryHits >= 2) p.mastered = true;
        }
      }
      if (isFirstTry && session.isReview) {
        hp.reviewNeeded = hp.reviewNeeded.filter((x) => x !== targetId);
      }
    }
    saveState();
  }

  function resetSingleHero(heroId) {
    const meta = RENDERER.HERO_ROSTER.find((h) => h.id === heroId);
    if (!confirm(`Bố/Mẹ muốn đặt lại ${meta ? meta.name : "nhân vật"} về Cấp 0 (tay không, 0/29 chữ) để bé ${childName()} chơi lại từ đầu?`)) {
      return false;
    }
    state.heroProgress[heroId] = { completed: [], reviewNeeded: [] };
    saveState();
    AUDIO.sfxPop();
    return true;
  }

  // ================= PHIÊN PHIÊU LƯU HIỆN TẠI =================
  let session = {
    heroId: "spider",
    isReview: false,
    queue: [...DATA.PEDAGOGICAL_29_ORDER],
    letterIdx: 0,
    encounterType: "monster",
    step: "game",       // game | trace | speak
    subStep: "build"    // build | catch
  };

  // Đồng hồ bảo vệ mắt
  let activeSeconds = 0;
  let restShown = false;
  setInterval(() => {
    if (restShown || Number(state.restMinutes) === 0) return;
    if (document.getElementById("screen-play").classList.contains("active")) {
      activeSeconds += 1;
      if (activeSeconds >= Number(state.restMinutes) * 60) {
        restShown = true;
        clearAutoTimer();
        SPEECH.stopAll();
        document.getElementById("modal-rest").classList.remove("hidden");
        AUDIO.playClip("sys_rest_time");
      }
    }
  }, 1000);

  // ================= PHÁO GIẤY CONFETTI =================
  const confettiCanvas = document.getElementById("confetti-canvas");
  const cCtx = confettiCanvas.getContext("2d");
  let particles = [];

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeConfetti);
  resizeConfetti();

  function burstConfetti(count = 45) {
    const colors = ["#EF4444", "#FACC15", "#22C55E", "#38BDF8", "#FB923C"];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: window.innerWidth * (0.35 + Math.random() * 0.3),
        y: window.innerHeight * 0.35,
        vx: (Math.random() - 0.5) * 14,
        vy: -Math.random() * 12 - 3,
        size: 7 + Math.random() * 6,
        color: colors[i % colors.length],
        life: 65 + Math.random() * 25
      });
    }
    if (particles.length === count) requestAnimationFrame(tickConfetti);
  }

  function tickConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter((p) => p.life > 0);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.36;
      p.life -= 1;
      cCtx.fillStyle = p.color;
      cCtx.fillRect(p.x, p.y, p.size, p.size * 0.65);
    });
    if (particles.length > 0) requestAnimationFrame(tickConfetti);
  }

  // ================= ĐIỀU HƯỚNG MÀN HÌNH =================
  function switchScreen(id) {
    clearAutoTimer();
    SPEECH.stopAll();
    AUDIO.stopVoice();
    if (homePreviewRaf) {
      cancelAnimationFrame(homePreviewRaf);
      homePreviewRaf = null;
    }
    if (id !== "screen-play") {
      RUNNER.stop();
    }
    if (id !== "screen-bakery" && window.BAKERY_ENGINE) {
      window.BAKERY_ENGINE.onLeaveBakery();
    }
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    if (id === "screen-map") renderHeroRosterScreen();
    if (id === "screen-week-hub") renderHeroHub(state.selectedHero);
  }

  // ================= MÀN 1: BẢNG CHỌN 6 SIÊU ANH HÙNG (CÓ LIVE 2D ANIMATION!) =================
  function renderHeroRosterScreen() {
    document.getElementById("total-stars").textContent = state.stars;
    const grid = document.getElementById("heroes-grid");
    grid.innerHTML = "";

    const previewItems = [];

    RENDERER.HERO_ROSTER.forEach((h) => {
      const hp = getHeroProg(h.id);
      const done = hp.completed.length;
      const tier = RENDERER.getTierFromCount(done);
      const pct = Math.round((done / 29) * 100);
      const isSelected = state.selectedHero === h.id;
      const tierStars = [0, 1, 2, 3, 4].map((i) => (i < tier ? "⚡" : "⚪")).join("");

      const nextGearDesc =
        h.id === "draco" && window.DRACO_RIG
          ? done === 0
            ? "0/29: Bé đầu trọc tay không • Diệt quái lắp 29 món!"
            : done < 29
            ? `Đã lắp ${done}/29 • Tiếp: ${window.DRACO_RIG.getGearInfo(done + 1).name}`
            : "29/29: Đủ bộ Giáp Rồng Sấm Tối Thượng! 👑"
          : h.tiers[tier];

      const card = document.createElement("div");
      card.className = `hero-select-card ${isSelected ? "active-hero" : ""}`;
      card.innerHTML = `
        <div class="hsc-top">
          <span class="hsc-badge" data-hub-hero="${h.id}" title="Xem bảng 29 chữ cái">
            ${h.id === "draco" ? `🛡️ ${done}/29 món` : `🔤 ${done}/29 chữ • ${tierStars}`}
          </span>
          <button class="wk-reset-mini" data-reset-hero="${h.id}" title="Reset nhân vật về Cấp 0 tay không">↺ Reset</button>
        </div>

        <div class="hsc-preview-wrap" data-play-hero="${h.id}">
          <canvas class="hero-preview-canvas" width="140" height="134" id="prev-${h.id}"></canvas>
          <div class="hsc-info">
            <div class="hsc-name" style="color:${h.themeColor};">${h.name}</div>
            <div class="hsc-tier-desc">${nextGearDesc}</div>
            <div class="wk-progress-wrap">
              <div class="wk-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
        </div>

        <div class="wk-btn-row">
          <button class="wk-btn learn" data-play-hero="${h.id}" title="Vào phiêu lưu ngay!">
            ▶️
          </button>
          <button class="wk-btn review" data-review-hero="${h.id}" title="Săn quái ôn bài">
            🔁 <small>Ôn bài</small>
          </button>
        </div>
      `;
      grid.appendChild(card);

      // Đặt Thẻ Tiệm Bánh Thỏ Kem (viền hồng dâu) nằm ngay cạnh thẻ Chiến Binh Rồng Sấm ở hàng đầu tiên!
      if (h.id === "draco" && window.BAKERY_ENGINE) {
        const bakeryCard = window.BAKERY_ENGINE.createFeaturedCardElement({
          onReset: () => renderHeroRosterScreen()
        });
        grid.appendChild(bakeryCard);
      }

      previewItems.push({ canvas: card.querySelector(`#prev-${h.id}`), heroId: h.id, tier, done });
    });

    // Diễn hoạt 2D sống động cho các Siêu Anh Hùng ngay ở Trang Chủ (hiển thị cả bóng hình Tối Thượng mờ phía sau để bé phấn đấu!)
    function animatePreviews(ts) {
      if (!document.getElementById("screen-map").classList.contains("active")) return;
      const t = ts / 1000;
      previewItems.forEach((item, idx) => {
        const pctx = item.canvas.getContext("2d");
        pctx.clearRect(0, 0, item.canvas.width, item.canvas.height);
        const showGhost = item.heroId === "draco" ? item.done < 29 : item.tier < 4;
        if (showGhost) {
          pctx.save();
          pctx.globalAlpha = 0.24;
          RENDERER.drawHero(pctx, item.heroId, 5, 98, 112, t + idx * 0.6, "idle", 0.88, { equippedCount: 29 });
          pctx.restore();
        }
        RENDERER.drawHero(pctx, item.heroId, item.tier, showGhost ? 48 : 70, 118, t + idx * 0.6, "idle", 1.04, {
          equippedCount: item.done
        });
      });
      homePreviewRaf = requestAnimationFrame(animatePreviews);
    }
    homePreviewRaf = requestAnimationFrame(animatePreviews);

    grid.querySelectorAll("[data-play-hero]").forEach((el) => {
      el.addEventListener("click", () => {
        AUDIO.sfxPop();
        startHeroAdventure(el.dataset.playHero, null, false);
      });
    });

    grid.querySelectorAll("[data-review-hero]").forEach((btn) => {
      btn.addEventListener("click", () => {
        AUDIO.sfxPop();
        startHeroAdventure(btn.dataset.reviewHero, null, true);
      });
    });

    grid.querySelectorAll("[data-hub-hero]").forEach((el) => {
      el.addEventListener("click", () => {
        AUDIO.sfxPop();
        state.selectedHero = el.dataset.hubHero;
        saveState();
        switchScreen("screen-week-hub");
      });
    });

    grid.querySelectorAll("[data-reset-hero]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (resetSingleHero(btn.dataset.resetHero)) {
          renderHeroRosterScreen();
        }
      });
    });
  }

  // ================= MÀN 2: BẢNG 29 CHỮ CÁI CỦA TỪNG SIÊU ANH HÙNG =================
  function renderHeroHub(heroId) {
    const hMeta = RENDERER.HERO_ROSTER.find((h) => h.id === heroId) || RENDERER.HERO_ROSTER[0];
    const hp = getHeroProg(heroId);
    const tier = RENDERER.getTierFromCount(hp.completed.length);

    document.getElementById("hub-week-title").textContent = `${hMeta.name} — ${hMeta.tiers[tier]}`;
    document.getElementById("hub-week-progress-text").textContent =
      `Đã hoàn thành: ${hp.completed.length} / 29 chữ cái`;

    const grid = document.getElementById("hub-29-grid");
    grid.innerHTML = "";

    DATA.PEDAGOGICAL_29_ORDER.forEach((lid, idx) => {
      const l = DATA.LETTER_MAP[lid];
      const isDone = hp.completed.includes(lid);
      const isRev = hp.reviewNeeded.includes(lid);
      const encType = RENDERER.getEncounterType(idx);
      const encIcon = encType === "equip" ? "⚡" : encType === "obstacle" ? "🚧" : "👾";

      const tile = document.createElement("div");
      tile.className = `hub-letter-tile ${isDone ? "done" : ""} ${isRev ? "needs-review" : ""}`;
      tile.innerHTML = `
        <div style="font-size:0.9rem;display:flex;justify-content:space-between;">
          <span>${encIcon}</span>
          <span>${isDone ? "✅" : isRev ? "🔁" : "⚪"}</span>
        </div>
        <div class="hub-tile-char">${l.lower}</div>
        <div style="font-size:1.6rem;">${l.emoji}</div>
      `;
      tile.addEventListener("click", () => {
        AUDIO.sfxPop();
        startHeroAdventure(heroId, lid, false);
      });
      grid.appendChild(tile);
    });
  }

  // ================= BẮT ĐẦU HÀNH TRÌNH CHẠY 2D + NGƯNG ĐỌNG THỜI GIAN =================
  // Hàm xáo trộn ngẫu nhiên chuẩn Fisher-Yates giúp mỗi lần chơi là một lộ trình chữ cái & quái thú mới mẻ!
  let lastPlayedLetterId = "";
  function shuffleList(arr, avoidFirstItem = "") {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    if (copy.length > 1 && avoidFirstItem && copy[0] === avoidFirstItem) {
      const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
      [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
    }
    return copy;
  }

  function startHeroAdventure(heroId, specificLetterId = null, isReview = false) {
    clearAutoTimer();
    state.selectedHero = heroId;
    saveState();
    const hp = getHeroProg(heroId);

    let queue = [];
    let startIdx = 0;

    if (isReview) {
      const pool = [];
      shuffleList(hp.reviewNeeded).forEach((id) => {
        if (!pool.includes(id)) pool.push(id);
      });
      shuffleList(hp.completed).forEach((id) => {
        if (!pool.includes(id)) pool.push(id);
      });
      if (pool.length < 6) {
        shuffleList(DATA.PEDAGOGICAL_29_ORDER).forEach((id) => {
          if (pool.length < 8 && !pool.includes(id)) pool.push(id);
        });
      }
      queue = pool.slice(0, 8);
      startIdx = 0;
    } else if (specificLetterId) {
      // Bắt đầu ngay tại chữ được chọn, sau đó nối tiếp ngẫu nhiên toàn bộ các chữ chưa học (và các chữ còn lại)!
      const unlearnedOthers = shuffleList(
        DATA.PEDAGOGICAL_29_ORDER.filter((id) => id !== specificLetterId && !hp.completed.includes(id))
      );
      const learnedOthers = shuffleList(
        DATA.PEDAGOGICAL_29_ORDER.filter((id) => id !== specificLetterId && hp.completed.includes(id))
      );
      queue = [specificLetterId, ...unlearnedOthers, ...learnedOthers];
      startIdx = 0;
    } else {
      // Lộ trình học NGẪU NHIÊN 100% các chữ chưa chinh phục để bé 4 tuổi chơi lại nhiều lần luôn hào hứng!
      const unlearned = shuffleList(DATA.PEDAGOGICAL_29_ORDER.filter((id) => !hp.completed.includes(id)), lastPlayedLetterId);
      if (unlearned.length > 0) {
        queue = unlearned;
      } else {
        // Nếu đã hoàn thành đủ 29/29 mà bé bấm chơi tiếp -> xáo trộn mới toàn bộ 29 chữ (không lặp chữ vừa chơi cuối)!
        queue = shuffleList(DATA.PEDAGOGICAL_29_ORDER, lastPlayedLetterId);
      }
      startIdx = 0;
    }

    session = {
      heroId,
      isReview,
      queue,
      letterIdx: startIdx,
      encounterType: "monster",
      currentBoss: null,
      step: "game",
      subStep: isReview && heroId !== "draco" ? "catch" : "build",
      maxUnlockedStepIdx: 0
    };

    switchScreen("screen-play");
    RUNNER.init(document.getElementById("runner-canvas"));

    const hMeta = RENDERER.HERO_ROSTER.find((h) => h.id === heroId) || RENDERER.HERO_ROSTER[0];
    if (isReview) {
      AUDIO.playClip("hero_review_start");
    } else if (hMeta.storyClip && hp.completed.length === 0 && !specificLetterId) {
      // Phát lời dẫn chuyện mở màn đầy hào hứng ở màn khởi đầu hành trình mới!
      AUDIO.playClip(hMeta.storyClip, null, false);
    }
    launchNextRunnerSegment();
  }

  function updatePlayHeaderUI() {
    const hMeta = RENDERER.HERO_ROSTER.find((h) => h.id === session.heroId) || RENDERER.HERO_ROSTER[0];
    const hp = getHeroProg(session.heroId);
    const done = hp.completed.length;
    const tier = RENDERER.getTierFromCount(done);

    document.getElementById("week-done-num").textContent = done;
    document.getElementById("current-stage-chip").textContent = session.isReview
      ? `🔁 Săn Quái Ôn Bài — ${hMeta.name}`
      : session.heroId === "draco"
      ? `🛡️ ${hMeta.name} (${done}/29 món)`
      : `${hMeta.name} (Cấp ${tier}/5)`;
    document.getElementById("journey-track-fill").style.width = `${Math.round((done / 29) * 100)}%`;
  }

  // Cho Siêu Anh Hùng chạy trên đường 2D tới chướng ngại / quái thú tiếp theo!
  function launchNextRunnerSegment() {
    clearAutoTimer();
    SPEECH.stopAll();
    document.getElementById("freeze-overlay").classList.add("hidden");
    document.getElementById("run-jump-hint").style.display = "block";
    updatePlayHeaderUI();

    const hp = getHeroProg(session.heroId);
    const tier = RENDERER.getTierFromCount(hp.completed.length);
    const letter = currentLetter();
    lastPlayedLetterId = letter.id;
    const globalIdx = DATA.PEDAGOGICAL_29_ORDER.indexOf(letter.id);

    // Với Chiến Binh Rồng Sấm (draco): MỖI CHỮ CÁI đều là 1 trận diệt Quái Vật để rơi ra 1 món trang bị lắp thẳng lên người!
    // Với các Siêu Nhân khác: tính nhịp Rương Trang Bị / Chướng Ngại theo số chữ đã chinh phục thực tế để thứ tự chữ ngẫu nhiên vẫn mượt!
    const progressSlot = hp.completed.length < 29 ? hp.completed.length : session.letterIdx;
    const encType =
      session.heroId === "draco"
        ? "monster"
        : session.isReview
        ? session.letterIdx % 3 === 1
          ? "obstacle"
          : "monster"
        : RENDERER.getEncounterType(progressSlot);

    session.encounterType = encType;
    session.step = "game";
    session.subStep = session.isReview && session.heroId !== "draco" ? "catch" : "build";
    session.maxUnlockedStepIdx = 0;

    // Chọn NGẪU NHIÊN Quái Vật (kèm Background, Lời Thoại & Chưởng Lực đồng bộ) cho màn chữ cái hiện tại!
    const bossDlg =
      window.pickRandomBossVariant
        ? window.pickRandomBossVariant(letter.id)
        : window.BOSS_DIALOGUES && window.BOSS_DIALOGUES[letter.id]
        ? window.BOSS_DIALOGUES[letter.id]
        : null;
    session.currentBoss = bossDlg;

    const monsterIdx =
      bossDlg && typeof bossDlg.monsterIdx === "number"
        ? bossDlg.monsterIdx
        : window.MONSTER_RIG && window.MONSTER_RIG.getMonsterIdxByLetterId
        ? window.MONSTER_RIG.getMonsterIdxByLetterId(letter.id)
        : globalIdx >= 0
        ? globalIdx
        : session.letterIdx;

    // Tạo danh sách 2 chữ cái nhiễu dễ nhầm cho bảng Khiên Chữ Cái 5 giây khi Quái Vật tung chưởng bạo kích!
    const critDistractors = [];
    const confPool = [...(letter.confusables || [])].sort(() => Math.random() - 0.5);
    for (const cid of confPool) {
      if (critDistractors.length < 2 && cid !== letter.id && DATA.LETTER_MAP[cid]) {
        critDistractors.push(DATA.LETTER_MAP[cid].lower);
      }
    }
    while (critDistractors.length < 2) {
      const r = DATA.LETTERS[Math.floor(Math.random() * DATA.LETTERS.length)];
      if (r.id !== letter.id && !critDistractors.includes(r.lower)) critDistractors.push(r.lower);
    }

    // Nạp sẵn file âm thanh của màn hiện tại (cả biến thể gốc & biến thể mới) vào RAM để iPad phát tức thì 0ms trễ!
    if (AUDIO.prefetchRawAudio) {
      [
        `audio/${letter.id}_intro.mp3`,
        `audio/${letter.id}_intro_v2.mp3`,
        `audio/${letter.id}_intro_v3.mp3`,
        `audio/${letter.id}_find.mp3`,
        `audio/${letter.id}_find_v2.mp3`,
        `audio/${letter.id}_find_v3.mp3`,
        `audio/${letter.id}_trace.mp3`,
        `audio/${letter.id}_trace_v2.mp3`,
        `audio/${letter.id}_trace_v3.mp3`,
        `audio/${letter.id}_speak.mp3`,
        `audio/${letter.id}_speak_v2.mp3`,
        `audio/${letter.id}_speak_v3.mp3`,
        `audio/defend_${letter.id}.mp3`,
        `audio/defend_${letter.id}_v2.mp3`,
        `audio/defend_${letter.id}_v3.mp3`,
        bossDlg && bossDlg.introClip ? `audio/${bossDlg.introClip}.mp3` : "",
        bossDlg && bossDlg.readyClip ? `audio/${bossDlg.readyClip}.mp3` : "",
        bossDlg && bossDlg.critClip ? `audio/${bossDlg.critClip}.mp3` : "",
        "audio/catch_retry.mp3",
        "audio/catch_retry_2.mp3",
        "audio/catch_retry_3.mp3",
        "audio/trace_retry.mp3",
        "audio/trace_retry_2.mp3",
        "audio/trace_retry_3.mp3",
        "audio/speak_retry.mp3",
        "audio/speak_retry_2.mp3",
        "audio/speak_retry_3.mp3",
        "audio/defend_block_ok.mp3",
        "audio/defend_fail.mp3"
      ]
        .filter(Boolean)
        .forEach((u) => AUDIO.prefetchRawAudio(u));
    }

    RUNNER.startRunToEncounter({
      heroId: session.heroId,
      tier,
      equippedCount: hp.completed.length,
      encounterType: encType,
      variantIdx: monsterIdx,
      letterId: letter.id,
      letterChar: letter.lower,
      letterUpper: letter.upper,
      critDistractors,
      bossName: bossDlg ? bossDlg.monsterName : RENDERER.VILLAIN_NAMES[monsterIdx % RENDERER.VILLAIN_NAMES.length],
      bossIntroText: bossDlg ? (PROFILE ? PROFILE.localizeText(bossDlg.introText) : bossDlg.introText) : "",
      bossReadyText: bossDlg ? (PROFILE ? PROFILE.localizeText(bossDlg.readyText) : bossDlg.readyText) : "",
      bossCritSkillName: bossDlg && bossDlg.critSkillName ? bossDlg.critSkillName : "Siêu Chưởng Hủy Diệt",
      bossCritText: bossDlg && bossDlg.critText ? bossDlg.critText : "Hãy tiếp chiêu Siêu Chưởng Hủy Diệt của ta đây!",
      bossCritColor: bossDlg && bossDlg.critColor ? bossDlg.critColor : "#EF4444",
      bossCritStyle: bossDlg && bossDlg.critStyle ? bossDlg.critStyle : "plasma",
      onBossIntroStart: bossDlg
        ? (doneCb) => {
            AUDIO.playBossClip(bossDlg.introClip, doneCb);
          }
        : null,
      onBossCritStart: bossDlg && bossDlg.critClip
        ? (doneCb) => {
            AUDIO.playBossClip(bossDlg.critClip, doneCb);
          }
        : null,
      onDefendPrompt: () => {
        if (AUDIO.playDefendPrompt) AUDIO.playDefendPrompt(letter.id);
      },
      onDefendBlockSuccess: () => {
        if (AUDIO.playRandomDefendOk) AUDIO.playRandomDefendOk();
        else AUDIO.playClip("defend_block_ok", null, false);
      },
      onCombatDefeat: () => {
        // Bé chọn sai chữ khi đỡ chưởng (hoặc hết 5s) -> Nhân vật bị hạ, nhắc bé và quay lại học chữ cái của màn này từ đầu!
        let reopened = false;
        const reopenNow = () => {
          if (reopened || !document.getElementById("screen-play").classList.contains("active")) return;
          reopened = true;
          clearAutoTimer();
          if (RUNNER.resetToFrozenLesson) RUNNER.resetToFrozenLesson();
          session.step = "game";
          session.subStep = "build";
          session.maxUnlockedStepIdx = 0;
          openTimeFreezeLessonWindow();
        };
        scheduleAutoAdvance(reopenNow, 22000);
        if (AUDIO.playRandomDefendFail) {
          AUDIO.playRandomDefendFail(() => {
            scheduleAutoAdvance(reopenNow, 380);
          });
        } else {
          AUDIO.playClip(
            "defend_fail",
            () => {
              scheduleAutoAdvance(reopenNow, 380);
            },
            false
          );
        }
      },
      onGrabBonusStar: () => {
        state.stars += 1;
        saveState();
      },
      onFreezeReady: () => {
        openTimeFreezeLessonWindow();
      }
    });
  }

  // Tạo câu thoại hiển thị trên bong bóng chiến đấu khớp với file âm thanh ra chưởng!
  function buildBattleQuoteText(heroId, letter, encType, variantIdx) {
    const snd = letter.lower;
    if (encType === "equip") {
      return `Hấp thụ tinh thể chữ "${snd.toUpperCase()}" — Biến hình nâng cấp siêu trang bị!`;
    }
    if (encType === "obstacle") {
      return `Kích hoạt siêu năng lượng chữ "${snd.toUpperCase()}" — Vút bay vượt chướng ngại vật!`;
    }
    const villain = RENDERER.VILLAIN_NAMES[variantIdx % RENDERER.VILLAIN_NAMES.length];
    const moveNames = {
      spider: `tuyệt chiêu lưới tơ chữ "${snd.toUpperCase()}"`,
      hulk: `cú đấm sấm sét chữ "${snd.toUpperCase()}"`,
      transformer: `đại pháo năng lượng chữ "${snd.toUpperCase()}"`,
      irontech: `tia lò phản ứng chữ "${snd.toUpperCase()}"`,
      ranger: `mũi thương ánh sáng chữ "${snd.toUpperCase()}"`,
      mecharex: `bão lửa hủy diệt chữ "${snd.toUpperCase()}"`
    };
    return `${villain} kia! Hãy nhận lấy ${moveNames[heroId] || "tuyệt chiêu"} của ta đây!`;
  }

  // ================= CỬA SỔ NGƯNG ĐỌNG THỜI GIAN: DẪN TÌNH HUỐNG + HỌC 1 CHỮ CÁI =================
  function currentLetter() {
    const id = session.queue[session.letterIdx] || "o";
    return DATA.LETTER_MAP[id];
  }

  function openTimeFreezeLessonWindow() {
    document.getElementById("run-jump-hint").style.display = "none";
    const overlay = document.getElementById("freeze-overlay");
    overlay.classList.remove("hidden");

    const letter = currentLetter();
    const globalIdx = Math.max(0, DATA.PEDAGOGICAL_29_ORDER.indexOf(letter.id));
    const badge = document.getElementById("freeze-encounter-badge");

    let sitClip = "";
    if (session.encounterType === "equip") {
      badge.textContent = "⚡ Mở Khoang Siêu Trang Bị Mới!";
      badge.style.background = "#FEF9C3";
      badge.style.borderColor = "#F59E0B";
      sitClip = `sit_equip_${globalIdx % 3}`;
    } else if (session.encounterType === "obstacle") {
      badge.textContent = "🚧 Vượt Chướng Ngại Nguy Hiểm!";
      badge.style.background = "#FFEDD5";
      badge.style.borderColor = "#FB923C";
      sitClip = `sit_obs_${globalIdx % 3}`;
    } else {
      const bossDlg = session.currentBoss || (window.BOSS_DIALOGUES && window.BOSS_DIALOGUES[letter.id] ? window.BOSS_DIALOGUES[letter.id] : null);
      const vName = bossDlg ? bossDlg.monsterName : RENDERER.VILLAIN_NAMES[globalIdx % RENDERER.VILLAIN_NAMES.length];
      if (session.heroId === "draco" && window.DRACO_RIG) {
        const hp = getHeroProg("draco");
        const nextNum = Math.min(29, hp.completed.length + 1);
        const gear = window.DRACO_RIG.getGearInfo(nextNum);
        badge.textContent = `👾 Diệt ${vName} → Lắp ${gear.name} (${gear.level})!`;
        badge.style.background = "#FEF9C3";
        badge.style.borderColor = "#EA580C";
      } else {
        badge.textContent = `👾 Đánh bại ${vName}!`;
        badge.style.background = "#EFF6FF";
        badge.style.borderColor = "#60A5FA";
      }
      sitClip = `sit_monster_${Math.floor(Math.random() * 18)}`;
    }

    // Với Quái Vật đã nói lời thách đấu hùng hồn trước đó -> vào thẳng giọng cô giáo đọc hướng dẫn chữ cái ngay!
    if (session.encounterType === "monster" && (session.currentBoss || (window.BOSS_DIALOGUES && window.BOSS_DIALOGUES[letter.id]))) {
      renderLessonStep(false);
    } else {
      renderLessonStep(true);
      AUDIO.playClip(
        sitClip,
        () => {
          if (!overlay.classList.contains("hidden") && session.step === "game") {
            if (session.subStep === "build") AUDIO.playLetterIntro(letter.id);
            else AUDIO.playLetterFind(letter.id);
          }
        },
        false
      );
    }
  }

  function renderLessonStep(skipInitialAudio = false) {
    clearAutoTimer();
    SPEECH.stopAll();

    document.querySelectorAll(".step-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.mode === session.step);
    });

    if (session.step === "game") {
      if (session.subStep === "build") renderGiantBuildGame(skipInitialAudio);
      else renderGiantCatchGame(skipInitialAudio);
    } else if (session.step === "trace") {
      renderGiantTraceGame();
    } else if (session.step === "speak") {
      renderClearSpeakGame();
    }
  }

  function advanceLessonStep() {
    clearAutoTimer();
    if (session.step === "game") {
      session.step = "trace";
      session.maxUnlockedStepIdx = Math.max(session.maxUnlockedStepIdx || 0, 1);
      renderLessonStep();
    } else if (session.step === "trace") {
      session.step = "speak";
      session.maxUnlockedStepIdx = Math.max(session.maxUnlockedStepIdx || 0, 2);
      renderLessonStep();
    } else {
      // BÉ VỪA HỌC XONG CHỮ CÁI NÀY -> PHÁ BĂNG THỜI GIAN & RA GIAO CHIẾN VỚI QUÁI VẬT!
      completeCurrentLetterAndUnfreeze();
    }
  }

  function completeCurrentLetterAndUnfreeze() {
    clearAutoTimer();
    SPEECH.stopAll();
    document.getElementById("freeze-overlay").classList.add("hidden");

    const letter = currentLetter();
    const hp = getHeroProg(session.heroId);
    const oldTier = RENDERER.getTierFromCount(hp.completed.length);
    const globalIdx = Math.max(0, DATA.PEDAGOGICAL_29_ORDER.indexOf(letter.id));
    const activeMonsterIdx =
      session.currentBoss && typeof session.currentBoss.monsterIdx === "number"
        ? session.currentBoss.monsterIdx
        : globalIdx;
    const quoteText = buildBattleQuoteText(session.heroId, letter, session.encounterType, activeMonsterIdx);

    const goNextStage = () => {
      if (!document.getElementById("screen-play").classList.contains("active")) return;
      if (!session.isReview && hp.completed.length >= 29) {
        showUltimateCertificateModal();
        return;
      }
      if (session.letterIdx < session.queue.length - 1) {
        session.letterIdx += 1;
        launchNextRunnerSegment();
      } else {
        switchScreen("screen-map");
      }
    };

    if (session.encounterType === "monster") {
      // CHỈ cộng tiến độ & rơi trang bị KHI ĐÁNH HẠ XONG QUÁI VẬT (để nếu trúng bạo kích thua trận thì bé học lại màn này chuẩn xác!)
      const previewCountAfterWin = hp.completed.includes(letter.id) ? hp.completed.length : hp.completed.length + 1;
      const previewTierAfterWin = RENDERER.getTierFromCount(previewCountAfterWin);
      const bossDlg = session.currentBoss || (window.BOSS_DIALOGUES && window.BOSS_DIALOGUES[letter.id] ? window.BOSS_DIALOGUES[letter.id] : null);

      RUNNER.resolveEncounter(
        previewTierAfterWin,
        quoteText,
        () => {
          goNextStage();
        },
        previewCountAfterWin,
        () => {
          // Khoảnh khắc Quái Vật gục ngã (0 HP) -> Chính thức mở khóa chữ cái, cộng sao & phát âm thanh rơi trang bị!
          if (!hp.completed.includes(letter.id)) {
            hp.completed.push(letter.id);
          }
          if (state.progress[letter.id]) {
            state.progress[letter.id].mastered = true;
          }
          state.stars += 3;
          saveState();
          updatePlayHeaderUI();

          let finisherClip = `cry_${session.heroId}_${letter.id}`;
          if (session.heroId === "draco") {
            const gearStep = Math.max(1, Math.min(29, hp.completed.length));
            finisherClip = `gear_drop_${gearStep}`;
          } else if (previewTierAfterWin > oldTier) {
            finisherClip = `equip_${letter.id}`;
          }

          burstConfetti(85);
          AUDIO.playClip(finisherClip, null, false);
        },
        bossDlg ? (PROFILE ? PROFILE.localizeText(bossDlg.readyText) : bossDlg.readyText) : "",
        bossDlg
          ? (doneCb) => {
              AUDIO.playBossClip(bossDlg.readyClip, doneCb);
            }
          : null
      );
      return;
    }

    // Với Chướng ngại vật / Rương ở các siêu nhân khác (không phải đánh Boss)
    if (!hp.completed.includes(letter.id)) {
      hp.completed.push(letter.id);
    }
    if (state.progress[letter.id]) {
      state.progress[letter.id].mastered = true;
    }
    state.stars += 3;
    saveState();
    updatePlayHeaderUI();

    const newTier = RENDERER.getTierFromCount(hp.completed.length);
    let finisherClip = `cry_${session.heroId}_${letter.id}`;
    if (session.encounterType === "equip" || newTier > oldTier) {
      finisherClip = `equip_${letter.id}`;
    } else if (session.encounterType === "obstacle") {
      finisherClip = `vault_${letter.id}`;
    }
    burstConfetti(newTier > oldTier ? 85 : 45);
    let animFinished = false;
    let voiceFinished = false;
    let transitioned = false;
    const safeProceed = () => {
      if (transitioned) return;
      transitioned = true;
      goNextStage();
    };
    const proceedWhenBothDone = () => {
      if (!animFinished || !voiceFinished) return;
      safeProceed();
    };

    // Bảo hiểm chống kẹt khẩn cấp 22s (không bao giờ cắt ngang giọng nói dài!)
    scheduleAutoAdvance(() => {
      voiceFinished = true;
      proceedWhenBothDone();
    }, 22000);

    AUDIO.playClip(
      finisherClip,
      () => {
        voiceFinished = true;
        proceedWhenBothDone();
      },
      false
    );

    RUNNER.resolveEncounter(
      newTier,
      quoteText,
      () => {
        animFinished = true;
        proceedWhenBothDone();
      },
      hp.completed.length
    );
  }

  // Tính khung viewBox tự động vừa khít 100% từng chữ cái (để chữ o, a, c... phóng to đầy trọn khung đen!)
  function computeAutoViewBox(letter, pad = 34) {
    let minX = 300, maxX = 0, minY = 340, maxY = 0;
    letter.parts.forEach((p) => {
      (p.stars || []).forEach(([x, y]) => {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      });
      // Quét thêm tọa độ thực trong chuỗi path SVG (M/L/Q/C/A) để không bao giờ bị cắt đường cong!
      const nums = (p.d || "").match(/-?\d+(\.\d+)?/g);
      if (nums && nums.length >= 2) {
        for (let i = 0; i < nums.length - 1; i += 2) {
          const x = parseFloat(nums[i]);
          const y = parseFloat(nums[i + 1]);
          if (x >= 10 && x <= 290 && y >= 10 && y <= 330) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    });
    if (minX >= maxX || minY >= maxY) return "0 0 300 340";
    const vbX = Math.max(0, Math.floor(minX - pad));
    const vbY = Math.max(0, Math.floor(minY - pad));
    const vbW = Math.min(300 - vbX, Math.ceil(maxX - minX + pad * 2));
    const vbH = Math.min(340 - vbY, Math.ceil(maxY - minY + pad * 2));
    return `${vbX} ${vbY} ${Math.max(80, vbW)} ${Math.max(80, vbH)}`;
  }

  // ================= BƯỚC 1A: LẮP MẢNH GHÉP HÌNH VẼ SVG + BÀN TAY 👆 =================
  function renderGiantBuildGame(skipInitialAudio = false) {
    const letter = currentLetter();
    const board = document.getElementById("game-board");
    const autoVB = computeAutoViewBox(letter, 36);
    let builtCount = 0;

    const fullOutlinePaths = letter.parts
      .map((p) => `<path d="${p.d}" fill="none" stroke="#E2E8F0" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`)
      .join("");

    function draw() {
      const allBuilt = builtCount >= letter.parts.length;
      const strokesSvg = letter.parts
        .map((part, i) => {
          if (i < builtCount) {
            return `<path d="${part.d}" class="stroke-built ${part.highlight ? "highlight-part" : ""}" />`;
          }
          return `<path d="${part.d}" data-part="${i}" class="stroke-ghost ${i === builtCount ? "next-part" : ""}" />`;
        })
        .join("");

      let svgFingerHtml = "";
      if (!allBuilt) {
        const activePart = letter.parts[builtCount];
        const midStar = activePart.stars[Math.floor(activePart.stars.length / 2)] || [150, 180];
        svgFingerHtml = `<text x="${midStar[0]}" y="${midStar[1] + 36}" text-anchor="middle" font-size="38" class="svg-finger-pointer">👆</text>`;
      }

      const visualPiecesHtml = letter.parts
        .map((part, i) => {
          const isDone = i < builtCount;
          const isNext = i === builtCount;
          return `
            <button class="visual-part-card ${isDone ? "done" : ""} ${isNext ? "ready-glow" : ""}" data-btn-p="${i}">
              <svg viewBox="${autoVB}">
                ${fullOutlinePaths}
                <path d="${part.d}" fill="none" stroke="${isDone ? "#16A34A" : "#EA580C"}" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              ${isNext ? `<span class="finger-guide">👆</span>` : ""}
              ${isDone ? `<span style="position:absolute;top:4px;right:6px;font-size:1.05rem;">✅</span>` : ""}
            </button>
          `;
        })
        .join("");

      board.innerHTML = `
        <div class="giant-shape-stage">
          <div class="giant-canvas-frame light-blueprint">
            <svg viewBox="${autoVB}" class="giant-interactive-svg" id="build-main-svg">
              <line x1="20" y1="45" x2="280" y2="45" class="guide-line"/>
              <line x1="20" y1="120" x2="280" y2="120" class="guide-line"/>
              <line x1="20" y1="240" x2="280" y2="240" class="guide-line" style="stroke:#CBD5E1;stroke-dasharray:none;"/>
              ${strokesSvg}
              ${svgFingerHtml}
            </svg>
          </div>

          <div class="minimal-side-card">
            <div class="minimal-word-box" id="box-word-audio">
              <div class="minimal-emoji">${letter.emoji}</div>
              <div class="minimal-letters">${letter.lower}<span class="upper">${letter.upper}</span></div>
              <div class="minimal-word">${letter.wordHtml}</div>
            </div>

            <div class="visual-parts-row">${visualPiecesHtml}</div>

            ${allBuilt ? `<button id="btn-to-catch" class="giant-next-arrow" style="display:none;">➡️<span class="finger-guide">👆</span></button>` : ""}
          </div>
        </div>
      `;

      let catchMoved = false;
      const goCatch = () => {
        if (catchMoved || session.step !== "game" || session.subStep !== "build") return;
        catchMoved = true;
        clearAutoTimer();
        session.subStep = "catch";
        renderLessonStep();
      };

      const snap = (idx) => {
        if (idx !== builtCount) return;
        builtCount += 1;
        AUDIO.sfxPop();
        draw();
        if (builtCount >= letter.parts.length) {
          AUDIO.sfxWin();
          // Đợi đọc HẾT TRỌN VẸN câu giới thiệu chữ cái (+ 380ms nghỉ nhịp tự nhiên) rồi mới chuyển sang bước Chọn 3 chữ!
          scheduleAutoAdvance(goCatch, 22000);
          AUDIO.playLetterIntro(letter.id, () => {
            const nb = document.getElementById("btn-to-catch");
            if (nb) nb.style.display = "inline-flex";
            if (session.step === "game" && session.subStep === "build") {
              scheduleAutoAdvance(goCatch, 380);
            }
          });
        } else {
          AUDIO.playLetterShort(letter.id);
        }
      };

      document.getElementById("box-word-audio").addEventListener("click", () => {
        if (builtCount >= letter.parts.length) return;
        AUDIO.playLetterIntro(letter.id);
      });
      document.getElementById("build-main-svg").addEventListener("click", () => {
        if (builtCount < letter.parts.length) snap(builtCount);
      });
      board.querySelectorAll("[data-btn-p]").forEach((b) => {
        b.addEventListener("click", () => snap(Number(b.dataset.btnP)));
      });
      const nextB = document.getElementById("btn-to-catch");
      if (nextB) {
        nextB.addEventListener("click", () => {
          AUDIO.sfxPop();
          goCatch();
        });
      }
    }

    draw();
    if (!skipInitialAudio) AUDIO.playLetterIntro(letter.id);
  }

  // ================= BƯỚC 1B: NGHE MỆNH LỆNH RÕ RÀNG & CHỌN BONG BÓNG CHỮ =================
  function renderGiantCatchGame(skipInitialAudio = false) {
    const target = currentLetter();
    const board = document.getElementById("game-board");
    let firstTry = true;
    let locked = false;

    const distractors = [];
    const conf = [...target.confusables].sort(() => Math.random() - 0.5);
    for (const cid of conf) {
      if (distractors.length < 2 && cid !== target.id) distractors.push(cid);
    }
    while (distractors.length < 2) {
      const r = DATA.LETTERS[Math.floor(Math.random() * DATA.LETTERS.length)].id;
      if (r !== target.id && !distractors.includes(r)) distractors.push(r);
    }
    const options = [target.id, ...distractors].sort(() => Math.random() - 0.5);

    board.innerHTML = `
      <div class="catch-arena">
        <button class="icon-prompt-pill" id="catch-replay">
          <span>🔊</span><span>👂</span>
        </button>

        <div class="bubbles-row">
          ${options
            .map((oid) => {
              const l = DATA.LETTER_MAP[oid];
              return `
              <button class="letter-bubble" data-oid="${oid}">
                <span>${l.lower}</span>
                <span id="sub-${oid}" style="font-size:1.8rem;"></span>
              </button>
            `;
            })
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("catch-replay").addEventListener("click", () => {
      if (locked) return;
      AUDIO.playLetterFind(target.id);
    });

    board.querySelectorAll(".letter-bubble").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (locked) return;
        if (document.activeElement && typeof document.activeElement.blur === "function") {
          document.activeElement.blur();
        }
        const oid = btn.dataset.oid;
        if (oid === target.id) {
          locked = true;
          btn.classList.add("correct-pop");
          document.getElementById(`sub-${oid}`).textContent = target.emoji;
          recordResult(target.id, firstTry, null);
          AUDIO.sfxWin();

          // Đợi câu khen phát HẾT TRỌN VẸN (+ 350ms nghỉ nhịp) rồi mới chuyển sang bước Tập Viết!
          let advanced = false;
          const proceedTrace = () => {
            if (advanced || session.step !== "game" || session.subStep !== "catch") return;
            advanced = true;
            advanceLessonStep();
          };
          scheduleAutoAdvance(proceedTrace, 18000);
          AUDIO.playRandomPraise(() => {
            scheduleAutoAdvance(proceedTrace, 350);
          });
        } else {
          locked = true;
          firstTry = false;
          const wrongL = DATA.LETTER_MAP[oid];
          recordResult(target.id, false, oid);
          AUDIO.sfxGentleNudge();
          btn.classList.add("wrong-wiggle");
          document.getElementById(`sub-${oid}`).textContent = wrongL.emoji;

          // Riêng Chiến Binh Rồng Sấm (draco): Đợi đọc HẾT câu nhắc catch_retry rồi mới quay lại phần nhận diện ban đầu (build)!
          if (session.heroId === "draco") {
            let rebuilt = false;
            const goRebuild = () => {
              if (rebuilt || session.heroId !== "draco" || session.step !== "game") return;
              rebuilt = true;
              clearAutoTimer();
              session.subStep = "build";
              renderLessonStep(false);
            };
            scheduleAutoAdvance(goRebuild, 20000);
            if (AUDIO.playRandomRetry) {
              AUDIO.playRandomRetry("catch_retry", () => {
                scheduleAutoAdvance(goRebuild, 380);
              });
            } else {
              AUDIO.playClip(
                "catch_retry",
                () => {
                  scheduleAutoAdvance(goRebuild, 380);
                },
                false
              );
            }
            return;
          }

          const rightBtn = board.querySelector(`[data-oid="${target.id}"]`);
          if (rightBtn) {
            rightBtn.classList.add("hint-target");
            if (!rightBtn.querySelector(".finger-guide")) {
              rightBtn.insertAdjacentHTML("beforeend", `<span class="finger-guide">👆</span>`);
            }
          }
          AUDIO.playLetterWrong(oid);
          setTimeout(() => {
            locked = false;
          }, 750);
        }
      });
    });

    if (!skipInitialAudio) AUDIO.playLetterFind(target.id);
  }

  // ================= BƯỚC 2 RIÊNG CHO CHIẾN BINH RỒNG SẤM: TẬP VIẾT NÉT CHỮ THẬT (CHỆCH > 20% BẮT VIẾT LẠI!) =================
  function renderRealStrokeWritingGame() {
    const letter = currentLetter();
    const board = document.getElementById("game-board");
    const autoVB = computeAutoViewBox(letter, 34);

    // Tách tất cả các nét đơn liên tục (M ...) theo đúng thứ tự viết chuẩn sách giáo khoa!
    const rawStrokes = [];
    letter.parts.forEach((p) => {
      const subPaths = String(p.d || "")
        .split(/(?=M\s)/)
        .map((s) => s.trim())
        .filter(Boolean);
      subPaths.forEach((sd) => rawStrokes.push(sd));
    });

    const CORRIDOR_RADIUS = 17.5; // Bán kính hành lang nét chữ (khớp 100% độ rộng vạch mẫu 35px!)
    let activeIdx = 0;
    let finishedAll = false;
    let isDrawing = false;
    let lockedFeedback = false;
    let userPts = [];
    let strokeTemplates = []; // [{ d, samples: [{x,y}], totalLen, isDot }]

    board.innerHTML = `
      <div class="giant-shape-stage">
        <div class="giant-canvas-frame">
          <svg viewBox="${autoVB}" class="giant-interactive-svg" id="real-write-svg" style="touch-action:none;cursor:crosshair;">
            <defs>
              <path id="hidden-measure-path" d=""/>
            </defs>
            <g id="write-bg-strokes"></g>
            <g id="write-done-strokes"></g>
            <g id="write-active-guide"></g>
            <polyline id="live-user-ink" fill="none" stroke="#38BDF8" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" points=""/>
            <g id="write-start-cue"></g>
          </svg>
        </div>

        <div class="minimal-side-card">
          <div class="minimal-word-box" id="trace-audio-box">
            <div class="minimal-emoji">${letter.emoji}</div>
            <div class="minimal-letters">${letter.lower}<span class="upper">${letter.upper}</span></div>
            <div class="minimal-word">${letter.wordHtml}</div>
          </div>

          <div id="write-status-pill" class="write-status-pill">
            ✍️ Giữ chuột/ngón tay kéo từ chấm <b>🟢 1</b> theo nét chữ!
          </div>

          <div class="trace-controls-row" style="display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;">
            <div id="trace-progress-dots" style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;"></div>
            <button id="btn-clear-stroke" class="sub-pill" type="button" title="Xóa viết lại nét này">↺ Viết lại</button>
          </div>
          <div id="trace-next-wrap"></div>
        </div>
      </div>
    `;

    const svgEl = document.getElementById("real-write-svg");
    const measurePath = document.getElementById("hidden-measure-path");
    const bgGroup = document.getElementById("write-bg-strokes");
    const doneGroup = document.getElementById("write-done-strokes");
    const activeGroup = document.getElementById("write-active-guide");
    const inkEl = document.getElementById("live-user-ink");
    const cueGroup = document.getElementById("write-start-cue");
    const statusPill = document.getElementById("write-status-pill");
    const progressDotsEl = document.getElementById("trace-progress-dots");
    const nextWrapEl = document.getElementById("trace-next-wrap");

    // Lấy mẫu dày đặc dọc từng nét SVG để đo chính xác % phần chiều dài bị vẽ chệch ra ngoài!
    strokeTemplates = rawStrokes.map((dStr) => {
      measurePath.setAttribute("d", dStr);
      const totalLen = Math.max(1, measurePath.getTotalLength());
      const count = Math.max(28, Math.ceil(totalLen / 3));
      const samples = [];
      let minX = 999, maxX = -999, minY = 999, maxY = -999;
      for (let i = 0; i <= count; i++) {
        const pt = measurePath.getPointAtLength((totalLen * i) / count);
        samples.push({ x: pt.x, y: pt.y });
        if (pt.x < minX) minX = pt.x;
        if (pt.x > maxX) maxX = pt.x;
        if (pt.y < minY) minY = pt.y;
        if (pt.y > maxY) maxY = pt.y;
      }
      const isDot = maxX - minX <= 26 && maxY - minY <= 26;
      return { d: dStr, samples, totalLen, isDot, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
    });

    bgGroup.innerHTML = strokeTemplates
      .map((st) => `<path d="${st.d}" fill="none" stroke="#334155" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/>`)
      .join("");

    function renderStrokeScene() {
      doneGroup.innerHTML = strokeTemplates
        .slice(0, activeIdx)
        .map((st) => `<path d="${st.d}" fill="none" stroke="#22C55E" stroke-width="31" stroke-linecap="round" stroke-linejoin="round"/>`)
        .join("");

      progressDotsEl.innerHTML = strokeTemplates
        .map((_, i) => `<span style="font-size:1.35rem;">${i < activeIdx ? "✅" : i === activeIdx ? "✍️" : "⚪"}</span>`)
        .join("");

      inkEl.setAttribute("points", "");
      inkEl.setAttribute("stroke", "#38BDF8");

      if (finishedAll || activeIdx >= strokeTemplates.length) {
        activeGroup.innerHTML = "";
        cueGroup.innerHTML = "";
        statusPill.className = "write-status-pill pass";
        statusPill.innerHTML = `🌟 Tuyệt vời! ${childName()} viết chữ <b>${letter.lower}</b> chuẩn đẹp quá!`;
        if (!document.getElementById("btn-after-trace")) {
          nextWrapEl.innerHTML = `<button id="btn-after-trace" class="giant-next-arrow" style="display:none;">➡️<span class="finger-guide">👆</span></button>`;
          document.getElementById("btn-after-trace").addEventListener("click", () => {
            AUDIO.sfxPop();
            advanceLessonStep();
          });
        }
        return;
      }

      const cur = strokeTemplates[activeIdx];
      activeGroup.innerHTML = `
        <path d="${cur.d}" fill="none" stroke="rgba(56, 189, 248, 0.30)" stroke-width="${CORRIDOR_RADIUS * 2}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${cur.d}" fill="none" stroke="#FACC15" stroke-width="4" stroke-dasharray="9 9" stroke-linecap="round" stroke-linejoin="round"/>
      `;

      const s0 = cur.samples[0];
      const sEnd = cur.samples[cur.samples.length - 1];
      const midIdx = Math.min(cur.samples.length - 2, Math.max(1, Math.floor(cur.samples.length * 0.28)));
      const pA = cur.samples[midIdx - 1];
      const pB = cur.samples[midIdx + 1] || cur.samples[midIdx];
      const angDeg = (Math.atan2(pB.y - pA.y, pB.x - pA.x) * 180) / Math.PI;

      if (cur.isDot) {
        cueGroup.innerHTML = `
          <circle cx="${cur.cx}" cy="${cur.cy}" r="16" fill="rgba(34,197,94,0.32)" stroke="#22C55E" stroke-width="3"/>
          <text x="${cur.cx}" y="${cur.cy + 34}" text-anchor="middle" font-size="26" class="svg-finger-pointer">👆</text>
        `;
        statusPill.className = "write-status-pill";
        statusPill.innerHTML = `✍️ Nét ${activeIdx + 1}/${strokeTemplates.length}: Chấm gọn dấu chấm tròn!`;
      } else {
        const endDist = Math.hypot(sEnd.x - s0.x, sEnd.y - s0.y);
        cueGroup.innerHTML = `
          <g transform="translate(${pB.x},${pB.y}) rotate(${angDeg})" style="pointer-events:none;">
            <polygon points="-8,-7 9,0 -8,7" fill="#FACC15"/>
          </g>
          ${endDist > 20 ? `<circle cx="${sEnd.x}" cy="${sEnd.y}" r="10" fill="#F59E0B" stroke="#FFF" stroke-width="2.5" style="pointer-events:none;"/>` : ""}
          <circle cx="${s0.x}" cy="${s0.y}" r="14" fill="#22C55E" stroke="#FFFFFF" stroke-width="3" style="pointer-events:none;"/>
          <text x="${s0.x}" y="${s0.y + 4.5}" text-anchor="middle" font-size="13" font-weight="900" fill="#FFFFFF" style="pointer-events:none;">${activeIdx + 1}</text>
        `;
        statusPill.className = "write-status-pill";
        statusPill.innerHTML = `✍️ Nét ${activeIdx + 1}/${strokeTemplates.length}: Đặt bút tại <b>🟢 ${activeIdx + 1}</b>, kéo từ từ trong vạch xanh!`;
      }
    }

    function clientToSvg(clientX, clientY) {
      const ctm = svgEl.getScreenCTM();
      if (!ctm) return null;
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const res = pt.matrixTransform(ctm.inverse());
      return { x: res.x, y: res.y };
    }

    function resampleUniform(pts, step = 3.5) {
      if (pts.length <= 1) return pts.slice();
      const out = [pts[0]];
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        let p1 = pts[i - 1];
        const p2 = pts[i];
        let seg = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        if (seg < 0.001) continue;
        while (acc + seg >= step) {
          const need = step - acc;
          const t = need / seg;
          const nx = p1.x + (p2.x - p1.x) * t;
          const ny = p1.y + (p2.y - p1.y) * t;
          out.push({ x: nx, y: ny });
          p1 = { x: nx, y: ny };
          seg -= need;
          acc = 0;
        }
        acc += seg;
      }
      out.push(pts[pts.length - 1]);
      return out;
    }

    function failCurrentStroke(msgHtml) {
      lockedFeedback = true;
      inkEl.setAttribute("stroke", "#EF4444");
      statusPill.className = "write-status-pill fail";
      statusPill.innerHTML = msgHtml;
      AUDIO.sfxGentleNudge();
      if (AUDIO.playRandomRetry) AUDIO.playRandomRetry("trace_retry");
      else AUDIO.playClip("trace_retry", null, false);
      setTimeout(() => {
        userPts = [];
        inkEl.setAttribute("points", "");
        inkEl.setAttribute("stroke", "#38BDF8");
        lockedFeedback = false;
      }, 750);
    }

    function evaluateFinishedStroke() {
      if (finishedAll || activeIdx >= strokeTemplates.length) return;
      const cur = strokeTemplates[activeIdx];
      if (userPts.length === 0) return;

      // Trường hợp dấu chấm tròn của chữ "i"
      if (cur.isDot) {
        const uniformDot = resampleUniform(userPts, 2.5);
        let outDot = 0;
        uniformDot.forEach((u) => {
          if (Math.hypot(u.x - cur.cx, u.y - cur.cy) > 20) outDot += 1;
        });
        const outRatioDot = outDot / Math.max(1, uniformDot.length);
        if (outRatioDot > 0.20) {
          failCurrentStroke(`⚠️ Chệch ${Math.round(outRatioDot * 100)}% ra ngoài dấu chấm! ${childName()} chấm lại thật chuẩn nhé!`);
          return;
        }
        passActiveStroke();
        return;
      }

      // Tính chiều dài đường vẽ thực tế của bé
      let drawnLen = 0;
      for (let i = 1; i < userPts.length; i++) {
        drawnLen += Math.hypot(userPts[i].x - userPts[i - 1].x, userPts[i].y - userPts[i - 1].y);
      }
      // Nếu bé chỉ chạm nhầm 1 chấm cực nhỏ (<10px) -> xóa nhẹ không tính
      if (drawnLen < 10) {
        userPts = [];
        inkEl.setAttribute("points", "");
        return;
      }

      const uniform = resampleUniform(userPts, 3.5);
      let outsideCount = 0;
      uniform.forEach((u) => {
        let minD = 9999;
        for (let j = 0; j < cur.samples.length; j++) {
          const d = Math.hypot(u.x - cur.samples[j].x, u.y - cur.samples[j].y);
          if (d < minD) minD = d;
        }
        if (minD > CORRIDOR_RADIUS) outsideCount += 1;
      });

      const outsideRatio = outsideCount / Math.max(1, uniform.length);

      // 1. Kiểm tra chệch > 20% nét chữ ra ngoài!
      if (outsideRatio > 0.20) {
        const pctOut = Math.min(100, Math.round(outsideRatio * 100));
        failCurrentStroke(`⚠️ Chệch <b>${pctOut}%</b> ra ngoài nét (quá 20%)! ${childName()} viết chậm & cẩn thận lại nhé!`);
        return;
      }

      // 2. Kiểm tra điểm đặt bút đúng đầu nét & độ phủ hết nét chữ (>= 78%) + chống tô đi tô lại loạn xạ
      const startDist = Math.hypot(uniform[0].x - cur.samples[0].x, uniform[0].y - cur.samples[0].y);
      let coveredSamples = 0;
      for (let j = 0; j < cur.samples.length; j++) {
        const s = cur.samples[j];
        let hit = false;
        for (let k = 0; k < uniform.length; k++) {
          if (Math.hypot(uniform[k].x - s.x, uniform[k].y - s.y) <= CORRIDOR_RADIUS + 2.5) {
            hit = true;
            break;
          }
        }
        if (hit) coveredSamples += 1;
      }
      const coverageRatio = coveredSamples / cur.samples.length;

      if (startDist > 30) {
        failCurrentStroke(`⚠️ ${childName()} đặt bút bắt đầu đúng tại chấm xanh <b>🟢 ${activeIdx + 1}</b> rồi kéo nhé!`);
        return;
      }
      if (coverageRatio < 0.78) {
        failCurrentStroke(`⚠️ ${childName()} mới viết được ${Math.round(coverageRatio * 100)}% nét! Hãy kéo liền mạch hết nét chữ nhé!`);
        return;
      }
      if (drawnLen > cur.totalLen * 1.75) {
        failCurrentStroke(`⚠️ Không tô loạn xạ nhiều vòng! ${childName()} kéo đúng 1 nét gọn gàng từ từ thôi nhé!`);
        return;
      }

      passActiveStroke();
    }

    function passActiveStroke() {
      userPts = [];
      AUDIO.sfxStar(activeIdx + 1);
      activeIdx += 1;
      if (activeIdx >= strokeTemplates.length) {
        finishedAll = true;
        renderStrokeScene();
        AUDIO.sfxWin();
        const goSpeak = () => {
          if (session.step === "trace") advanceLessonStep();
        };
        scheduleAutoAdvance(goSpeak, 22000);
        const playWriteDone = AUDIO.playRandomTracePraise
          ? (cb) => AUDIO.playRandomTracePraise(cb)
          : (cb) => AUDIO.playLetterIntro(letter.id, cb);
        playWriteDone(() => {
          const nb = document.getElementById("btn-after-trace");
          if (nb) nb.style.display = "inline-flex";
          if (session.step === "trace") {
            scheduleAutoAdvance(goSpeak, 420);
          }
        });
      } else {
        renderStrokeScene();
      }
    }

    svgEl.addEventListener("pointerdown", (ev) => {
      if (finishedAll || lockedFeedback) return;
      ev.preventDefault();
      try { svgEl.setPointerCapture(ev.pointerId); } catch (_) {}
      const p = clientToSvg(ev.clientX, ev.clientY);
      if (!p) return;
      isDrawing = true;
      userPts = [p];
      inkEl.setAttribute("stroke", "#38BDF8");
      inkEl.setAttribute("points", `${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    });

    svgEl.addEventListener("pointermove", (ev) => {
      if (!isDrawing || finishedAll || lockedFeedback) return;
      ev.preventDefault();
      const p = clientToSvg(ev.clientX, ev.clientY);
      if (!p) return;
      const prev = userPts[userPts.length - 1];
      if (!prev || Math.hypot(p.x - prev.x, p.y - prev.y) >= 1.8) {
        userPts.push(p);
        inkEl.setAttribute("points", userPts.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(" "));
      }
    });

    const finishPointer = (ev) => {
      if (!isDrawing) return;
      if (ev && ev.pointerId !== undefined) {
        try { svgEl.releasePointerCapture(ev.pointerId); } catch (_) {}
      }
      isDrawing = false;
      evaluateFinishedStroke();
    };
    svgEl.addEventListener("pointerup", finishPointer);
    svgEl.addEventListener("pointercancel", finishPointer);

    document.getElementById("btn-clear-stroke").addEventListener("click", () => {
      if (finishedAll || lockedFeedback) return;
      AUDIO.sfxPop();
      userPts = [];
      inkEl.setAttribute("points", "");
    });
    document.getElementById("trace-audio-box").addEventListener("click", () => {
      if (finishedAll) return;
      AUDIO.playLetterTrace(letter.id);
    });

    renderStrokeScene();
    AUDIO.playLetterTrace(letter.id);
  }

  // ================= BƯỚC 2: VẼ NĂNG LƯỢNG THEO NÉT CHỮ KHỔNG LỒ =================
  function renderGiantTraceGame() {
    if (session.heroId === "draco") {
      renderRealStrokeWritingGame();
      return;
    }
    const letter = currentLetter();
    const board = document.getElementById("game-board");
    const heroIconMap = {
      spider: "🕷️",
      hulk: "👊",
      transformer: "🤖",
      irontech: "🚀",
      ranger: "⚡",
      mecharex: "🦖"
    };
    const tracerIcon = heroIconMap[session.heroId] || "⚡";

    const waypoints = [];
    letter.parts.forEach((p) => {
      p.stars.forEach((pt) => waypoints.push({ x: pt[0], y: pt[1] }));
    });

    const autoVB = computeAutoViewBox(letter, 34);
    let currentWp = waypoints.length > 1 ? 1 : 0;
    let finished = false;
    let lastHitTime = 0;
    const allPathsD = letter.parts.map((p) => p.d).join(" ");

    // Tạo khung SVG cố định 1 lần duy nhất (không ghi đè board.innerHTML khi qua từng nốt
    // để thao tác kéo ngón tay liên tục trên iPad/điện thoại không bị ngắt sự kiện touchmove!)
    board.innerHTML = `
      <div class="giant-shape-stage">
        <div class="giant-canvas-frame">
          <svg viewBox="${autoVB}" class="giant-interactive-svg" id="race-svg" style="touch-action:none;">
            <path d="${allPathsD}" class="road-outer"/>
            <path d="${allPathsD}" class="road-dashed"/>
            <path d="${allPathsD}" class="road-lit" id="race-road-lit" style="display:none;"/>
            <g id="race-stars-layer"></g>
            <text id="race-racer" x="0" y="0" text-anchor="middle" font-size="42" style="pointer-events:none;">${tracerIcon}</text>
          </svg>
        </div>

        <div class="minimal-side-card">
          <div class="minimal-word-box" id="trace-audio-box">
            <div class="minimal-emoji">${letter.emoji}</div>
            <div class="minimal-letters">${letter.lower}<span class="upper">${letter.upper}</span></div>
            <div class="minimal-word">${letter.wordHtml}</div>
          </div>

          <div id="trace-progress-dots" style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center;"></div>
          <div id="trace-next-wrap"></div>
        </div>
      </div>
    `;

    const svgEl = document.getElementById("race-svg");
    const roadLitEl = document.getElementById("race-road-lit");
    const starsLayer = document.getElementById("race-stars-layer");
    const racerEl = document.getElementById("race-racer");
    const progressDotsEl = document.getElementById("trace-progress-dots");
    const nextWrapEl = document.getElementById("trace-next-wrap");

    function updateTrackView() {
      const racerIdx = finished ? waypoints.length - 1 : Math.max(0, currentWp - 1);
      const racerPos = waypoints[racerIdx];

      roadLitEl.style.display = finished ? "" : "none";
      racerEl.setAttribute("x", String(racerPos.x));
      racerEl.setAttribute("y", String(racerPos.y + 13));

      starsLayer.innerHTML = waypoints
        .map((pt, idx) => {
          if (idx < currentWp) {
            return `<circle cx="${pt.x}" cy="${pt.y}" r="10" fill="#4ADE80" stroke="#FFF" stroke-width="2.5"/>`;
          }
          const isTarget = idx === currentWp;
          return `
            <g class="star-node" data-wp="${idx}">
              <circle cx="${pt.x}" cy="${pt.y}" r="${isTarget ? 26 : 13}" fill="${isTarget ? "rgba(250,204,21,0.34)" : "transparent"}"/>
              <circle cx="${pt.x}" cy="${pt.y}" r="${isTarget ? 15 : 10}" fill="${isTarget ? "#FACC15" : "#475569"}" stroke="#FFF" stroke-width="2.5"/>
              <text x="${pt.x}" y="${pt.y + 4.5}" text-anchor="middle" font-size="${isTarget ? 14 : 11}" font-weight="900" fill="${isTarget ? "#0F172A" : "#FFFFFF"}" style="pointer-events:none;">${idx + 1}</text>
              ${isTarget ? `<text x="${pt.x}" y="${pt.y + 38}" text-anchor="middle" font-size="28" class="svg-finger-pointer">👆</text>` : ""}
            </g>
          `;
        })
        .join("");

      progressDotsEl.innerHTML = waypoints
        .map((_, i) => `<span style="font-size:1.45rem;">${i < currentWp ? "⚡" : "⚪"}</span>`)
        .join("");

      if (finished && !document.getElementById("btn-after-trace")) {
        nextWrapEl.innerHTML = `<button id="btn-after-trace" class="giant-next-arrow" style="display:none;">➡️<span class="finger-guide">👆</span></button>`;
        document.getElementById("btn-after-trace").addEventListener("click", () => {
          AUDIO.sfxPop();
          advanceLessonStep();
        });
      }
    }

    function hitWaypoint(idx) {
      const now = performance.now();
      if (finished || idx !== currentWp || now - lastHitTime < 120) return;
      lastHitTime = now;
      AUDIO.sfxStar(currentWp);
      currentWp += 1;
      if (currentWp >= waypoints.length) {
        finished = true;
        updateTrackView();
        AUDIO.sfxWin();
        const goSpeakStd = () => {
          if (session.step === "trace") advanceLessonStep();
        };
        scheduleAutoAdvance(goSpeakStd, 22000);
        const playTraceDone = AUDIO.playRandomTracePraise
          ? (cb) => AUDIO.playRandomTracePraise(cb)
          : (cb) => AUDIO.playLetterIntro(letter.id, cb);
        playTraceDone(() => {
          const nb = document.getElementById("btn-after-trace");
          if (nb) nb.style.display = "inline-flex";
          if (session.step === "trace") {
            scheduleAutoAdvance(goSpeakStd, 420);
          }
        });
      } else {
        updateTrackView();
      }
    }

    function checkPointerAt(clientX, clientY) {
      if (finished) return;
      const ctm = svgEl.getScreenCTM();
      if (!ctm) return;
      const pt = svgEl.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const svgPt = pt.matrixTransform(ctm.inverse());
      const targetPt = waypoints[currentWp];
      // Nới nhẹ bán kính chạm lên 30 để bé kéo tay trên iPad cực kỳ mượt mà
      if (Math.hypot(svgPt.x - targetPt.x, svgPt.y - targetPt.y) <= 30) {
        hitWaypoint(currentWp);
      }
    }

    document.getElementById("trace-audio-box").addEventListener("click", () => {
      if (finished) return;
      AUDIO.playLetterTrace(letter.id);
    });

    starsLayer.addEventListener("click", (ev) => {
      const node = ev.target.closest("[data-wp]");
      if (node) hitWaypoint(Number(node.dataset.wp));
    });

    svgEl.addEventListener("mousemove", (ev) => checkPointerAt(ev.clientX, ev.clientY));
    svgEl.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType !== "mouse") ev.preventDefault();
      checkPointerAt(ev.clientX, ev.clientY);
    });
    svgEl.addEventListener("pointermove", (ev) => {
      if (ev.pointerType === "mouse" || ev.buttons > 0 || ev.pressure > 0) {
        if (ev.pointerType !== "mouse") ev.preventDefault();
        checkPointerAt(ev.clientX, ev.clientY);
      }
    });
    svgEl.addEventListener(
      "touchstart",
      (ev) => {
        ev.preventDefault();
        if (ev.touches[0]) checkPointerAt(ev.touches[0].clientX, ev.touches[0].clientY);
      },
      { passive: false }
    );
    svgEl.addEventListener(
      "touchmove",
      (ev) => {
        ev.preventDefault();
        if (ev.touches[0]) checkPointerAt(ev.touches[0].clientX, ev.touches[0].clientY);
      },
      { passive: false }
    );

    updateTrackView();
    AUDIO.playLetterTrace(letter.id);
  }

  // ================= BƯỚC 3: HÔ TO KHẨU LỆNH CHỮ CÁI ĐỂ TUNG TUYỆT CHIÊU! =================
  function renderClearSpeakGame() {
    const letter = currentLetter();
    const board = document.getElementById("game-board");
    const isStrictDraco = session.heroId === "draco";
    const isSafari = Boolean(SPEECH && SPEECH.isSafariBrowser);
    let childVoiceUrl = null;
    let won = false;
    let parentConfirmArmed = false;

    board.innerHTML = `
      <div class="speak-arena">
        <div id="voice-cue-badge" class="voice-visual-cue" style="cursor:pointer;">
          <span>👂</span><span>🔊</span>
        </div>

        <div class="speak-focus-card" id="speak-card-replay">
          <div class="speak-huge-char">${letter.lower}</div>
          <div style="text-align:left;">
            <div class="speak-emoji-icon">${letter.emoji}</div>
            <div class="speak-word-text">${letter.wordHtml}</div>
          </div>
        </div>

        <div id="speak-verify-status" class="write-status-pill" style="${isStrictDraco || isSafari ? "" : "display:none;"}">
          🎤 Nghe mẫu rồi đọc to rõ chữ <b>"${letter.lower}"</b> (đọc: <b>${letter.phonetic}</b> — ${letter.word}) vào Micro nhé!
        </div>

        <div class="energy-meter-wrap">
          <div class="energy-meter-fill" id="voice-energy-bar"></div>
        </div>

        <div style="display:flex;align-items:center;gap:20px;justify-content:center;">
          <button id="btn-mic-start" class="mic-giant-btn">🎤</button>
          <button id="btn-replay-child" class="icon-prompt-pill" style="display:none;">😄🔊</button>
          <button id="btn-after-speak" class="giant-next-arrow" style="display:none;">⚡<span class="finger-guide">👆</span></button>
        </div>

        <button id="btn-manual-pass" class="text-link-btn">
          ${isStrictDraco ? "👨‍👩‍👦 Dành cho Bố/Mẹ xác nhận nếu môi trường ồn (Chạm 2 lần)" : "👍 Bố/Mẹ xác nhận bé đã đọc to (Tung chiêu ngay!)"}
        </button>
      </div>
    `;

    const cueBadge = document.getElementById("voice-cue-badge");
    const verifyStatus = document.getElementById("speak-verify-status");
    const energyBar = document.getElementById("voice-energy-bar");
    const micBtn = document.getElementById("btn-mic-start");
    const replayChildBtn = document.getElementById("btn-replay-child");
    const nextBtn = document.getElementById("btn-after-speak");
    const manualBtn = document.getElementById("btn-manual-pass");

    function promptTapMicReady() {
      if (won || session.step !== "speak") return;
      micBtn.classList.remove("listening");
      micBtn.classList.add("mic-ready-pulse");
      micBtn.innerHTML = `🎤<span class="finger-guide">👆</span>`;
      cueBadge.classList.remove("speak-now");
      cueBadge.innerHTML = `<span>👆</span><span>🎤</span>`;
      verifyStatus.style.display = "";
      verifyStatus.className = "write-status-pill";
      verifyStatus.innerHTML = `🎤 Bấm vào nút Micro màu đỏ rồi đọc to chữ <b>"${letter.lower}"</b> (<b>${letter.phonetic}</b>) nhé!`;
    }

    function startMicListening() {
      if (won) return;
      clearAutoTimer();
      AUDIO.stopVoice();
      cueBadge.classList.add("speak-now");
      cueBadge.innerHTML = `<span>🗣️</span><span>➜</span><span>🎤</span>`;
      micBtn.classList.remove("mic-ready-pulse");
      micBtn.innerHTML = "🎤";
      micBtn.classList.add("listening");
      if (isStrictDraco || isSafari) {
        verifyStatus.style.display = "";
        verifyStatus.className = "write-status-pill";
        verifyStatus.innerHTML = `🎙️ Đang nghe ${childName()} phát âm chữ <b>"${letter.lower}"</b>...`;
      }

      SPEECH.startVoiceMagic({
        letter,
        strictVerify: isStrictDraco,
        onEnergy: (pct) => {
          energyBar.style.width = pct + "%";
        },
        onTranscript: (txt) => {
          if (isStrictDraco && txt) {
            verifyStatus.style.display = "";
            verifyStatus.innerHTML = `🗣️ Nghe thấy: <b>"${txt}"</b>`;
          }
        },
        onModeFallback: () => {
          if (won || session.step !== "speak") return;
          verifyStatus.style.display = "";
          verifyStatus.className = "write-status-pill";
          verifyStatus.innerHTML = `🎙️ Micro đang lắng nghe trực tiếp! ${childName()} đọc to rõ chữ <b>"${letter.lower}"</b> nhé!`;
        },
        onSuccess: ({ childVoiceUrl: url, transcript }) => {
          won = true;
          micBtn.classList.remove("listening", "mic-ready-pulse");
          micBtn.textContent = "⚡";
          cueBadge.innerHTML = `<span>⚡</span><span>💥</span>`;
          energyBar.style.width = "100%";
          if (isStrictDraco || isSafari) {
            verifyStatus.style.display = "";
            verifyStatus.className = "write-status-pill pass";
            verifyStatus.innerHTML = `🌟 Chính xác! ${childName()} phát âm chuẩn chữ <b>"${letter.lower}"</b>${transcript ? ` ("${transcript}")` : ""}!`;
          }
          AUDIO.sfxWin();

          const finishSpeakNow = () => {
            if (session.step === "speak") advanceLessonStep();
          };
          scheduleAutoAdvance(finishSpeakNow, 24000);

          if (url) {
            childVoiceUrl = url;
            replayChildBtn.style.display = "inline-flex";
            const praiseFn = AUDIO.playRandomVoicePraise || ((cb) => AUDIO.playClip("sys_praise_voice", cb, false));
            praiseFn(() => {
              AUDIO.playUrl(
                childVoiceUrl,
                "",
                () => {
                  nextBtn.style.display = "inline-flex";
                  if (session.step === "speak") scheduleAutoAdvance(finishSpeakNow, 550);
                },
                false
              );
            });
          } else {
            const praiseFn = AUDIO.playRandomVoicePraise || ((cb) => AUDIO.playClip("sys_praise_voice", cb, false));
            praiseFn(() => {
              nextBtn.style.display = "inline-flex";
              if (session.step === "speak") scheduleAutoAdvance(finishSpeakNow, 450);
            });
          }
        },
        onMismatch: ({ transcript }) => {
          if (won || session.step !== "speak") return;
          micBtn.classList.remove("listening", "mic-ready-pulse");
          micBtn.innerHTML = "🎤";
          cueBadge.classList.remove("speak-now");
          energyBar.style.width = "0%";
          verifyStatus.style.display = "";
          verifyStatus.className = "write-status-pill fail";
          verifyStatus.innerHTML = transcript
            ? `⚠️ Nghe ra <b>"${transcript}"</b> — chưa đúng chữ <b>"${letter.lower}"</b> (đọc: <b>${letter.phonetic}</b>)! ${childName()} nghe lại rồi phát âm lại nhé!`
            : `⚠️ Chưa nghe rõ chữ <b>"${letter.lower}"</b> (đọc: <b>${letter.phonetic}</b>)! ${childName()} bấm nút Micro rồi đọc to lại nhé!`;

          let restarted = false;
          const restartSpeak = () => {
            if (restarted || won || session.step !== "speak") return;
            restarted = true;
            if (isSafari) {
              promptTapMicReady();
            } else {
              playModelThenListen();
            }
          };
          scheduleAutoAdvance(restartSpeak, 22000);
          AUDIO.sfxGentleNudge();
          if (AUDIO.playRandomRetry) {
            AUDIO.playRandomRetry("speak_retry", () => {
              scheduleAutoAdvance(restartSpeak, 380);
            });
          } else {
            AUDIO.playClip(
              "speak_retry",
              () => {
                scheduleAutoAdvance(restartSpeak, 380);
              },
              false
            );
          }
        },
        onError: () => {
          micBtn.classList.remove("listening", "mic-ready-pulse");
          micBtn.innerHTML = "🎤";
          verifyStatus.style.display = "";
          verifyStatus.className = "write-status-pill fail";
          verifyStatus.innerHTML = isSafari
            ? `⚠️ Chưa cấp quyền Micro! Trên Safari hãy bấm biểu tượng <b>AA / 🔒</b> trên thanh địa chỉ → <b>Cài đặt trang web</b> → Cho phép <b>Micro</b>, rồi bấm lại 🎤.`
            : `⚠️ Chưa bật quyền Micro! Hãy cấp quyền Micro để kiểm tra phát âm của ${childName()}.`;
        }
      });
    }

    function playModelThenListen() {
      if (won) return;
      clearAutoTimer();
      SPEECH.stopAll();
      micBtn.classList.remove("listening", "mic-ready-pulse");
      micBtn.innerHTML = "🎤";
      cueBadge.classList.remove("speak-now");
      cueBadge.innerHTML = `<span>👂</span><span>🔊</span>`;
      AUDIO.playLetterSpeak(letter.id, () => {
        if (!won && session.step === "speak") {
          if (isSafari) {
            // Trên Safari (iPhone/iPad/Mac): luôn chờ bé chạm nút Micro để trình duyệt cho phép bật Mic 100%!
            promptTapMicReady();
          } else {
            // Nghỉ nhịp 260ms sau khi câu mẫu đọc xong trọn vẹn âm cuối rồi mới mở Micro lắng nghe!
            scheduleAutoAdvance(() => {
              if (!won && session.step === "speak") startMicListening();
            }, 260);
          }
        }
      });
    }

    cueBadge.addEventListener("click", playModelThenListen);
    document.getElementById("speak-card-replay").addEventListener("click", playModelThenListen);
    micBtn.addEventListener("click", startMicListening);

    replayChildBtn.addEventListener("click", () => {
      clearAutoTimer();
      nextBtn.style.display = "inline-flex";
      if (childVoiceUrl) AUDIO.playUrl(childVoiceUrl, "", null, false);
    });

    manualBtn.addEventListener("click", () => {
      if (isStrictDraco && !parentConfirmArmed) {
        parentConfirmArmed = true;
        manualBtn.textContent = "✅ Bố/Mẹ chạm lần nữa để xác nhận bé đã phát âm đúng";
        return;
      }
      SPEECH.stopAll();
      won = true;
      energyBar.style.width = "100%";
      AUDIO.sfxWin();
      advanceLessonStep();
    });

    nextBtn.addEventListener("click", () => {
      clearAutoTimer();
      SPEECH.stopAll();
      AUDIO.sfxPop();
      advanceLessonStep();
    });

    scheduleAutoAdvance(() => {
      if (
        session.step === "speak" &&
        currentLetter().id === letter.id &&
        document.getElementById("screen-play").classList.contains("active")
      ) {
        playModelThenListen();
      }
    }, 90);
  }

  // ================= VINH DANH SIÊU ANH HÙNG TỐI THƯỢNG 29/29 =================
  function showUltimateCertificateModal() {
    burstConfetti(140);
    AUDIO.sfxPowerUp();
    AUDIO.playClip("hero_max_29");

    const modal = document.getElementById("modal-certificate");
    modal.classList.remove("hidden");
    const cCanvas = document.getElementById("cert-hero-canvas");
    if (cCanvas) {
      const pctx = cCanvas.getContext("2d");
      pctx.clearRect(0, 0, cCanvas.width, cCanvas.height);
      RENDERER.drawHero(pctx, session.heroId, 5, 100, 142, 2.5, "idle", 1.38);
    }
  }

  // ================= CÀI ĐẶT GÓC BỐ MẸ =================
  function openMathGate(onPass) {
    const a = 2 + Math.floor(Math.random() * 4);
    const b = 2 + Math.floor(Math.random() * 4);
    const ans = a + b;
    const modal = document.getElementById("modal-math-gate");
    document.getElementById("math-question-text").textContent = `${a} + ${b} = ?`;
    const wrap = document.getElementById("math-options");
    wrap.innerHTML = "";
    [ans, ans + 1, ans - 1]
      .sort(() => Math.random() - 0.5)
      .forEach((v) => {
        const btn = document.createElement("button");
        btn.className = "math-opt-btn";
        btn.textContent = v;
        btn.addEventListener("click", () => {
          if (v === ans) {
            modal.classList.add("hidden");
            onPass();
          } else {
            AUDIO.sfxGentleNudge();
          }
        });
        wrap.appendChild(btn);
      });
    modal.classList.remove("hidden");
  }

  let parentRec = null;
  let parentChunks = [];

  function openParentModal() {
    const modal = document.getElementById("modal-parent");
    modal.classList.remove("hidden");

    let mastered = 0, confused = 0;
    DATA.ALPHABET_ORDER.forEach((id) => {
      const p = state.progress[id];
      if (p.mastered) mastered++;
      if (Object.keys(p.confusedWith || {}).length > 0) confused++;
    });

    const maxHeroes = Object.values(state.heroProgress).filter((h) => h.completed.length >= 29).length;

    document.getElementById("parent-stats-row").innerHTML = `
      <div class="p-stat-box"><b style="color:#15803D">${mastered}/29</b>Chữ nắm vững</div>
      <div class="p-stat-box"><b style="color:#D97706">${confused}</b>Chữ từng nhầm</div>
      <div class="p-stat-box"><b style="color:#2563EB">${maxHeroes}/${RENDERER.HERO_ROSTER.length}</b>Siêu Anh Hùng Tối Thượng</div>
      <div class="p-stat-box"><b>${state.stars} ⭐</b>Sao tích lũy</div>
    `;

    const tSel = document.getElementById("select-timer");
    tSel.value = String(state.restMinutes);
    tSel.onchange = () => {
      state.restMinutes = Number(tSel.value);
      saveState();
    };

    const recSel = document.getElementById("select-record-letter");
    recSel.innerHTML = DATA.ALPHABET_ORDER.map((id) => {
      const l = DATA.LETTER_MAP[id];
      return `<option value="${id}">Chữ ${l.lower} (${l.phonetic} - ${l.word}) ${AUDIO.hasParentVoice(id) ? "🎙️" : ""}</option>`;
    }).join("");

    const matrix = document.getElementById("parent-letter-matrix");
    matrix.innerHTML = "";
    DATA.ALPHABET_ORDER.forEach((id) => {
      const l = DATA.LETTER_MAP[id];
      const p = state.progress[id];
      const confKeys = Object.keys(p.confusedWith || {});
      const cell = document.createElement("div");
      cell.className = `p-cell ${p.mastered ? "mastered" : confKeys.length > 0 ? "confused" : ""}`;
      cell.innerHTML = `
        <div style="font-size:1.6rem;font-weight:700;">${l.lower} <span style="font-size:0.95rem;color:#64748B;">${l.upper}</span></div>
        <div style="font-family:var(--font-ui);font-size:0.78rem;color:#475569;">
          ${confKeys.length > 0 ? "Nhầm: " + confKeys.map((k) => DATA.LETTER_MAP[k]?.lower).join(",") : p.mastered ? "Đã vững" : "Chưa vững"}
        </div>
      `;
      cell.addEventListener("click", () => {
        modal.classList.add("hidden");
        startHeroAdventure(state.selectedHero || "spider", id, false);
      });
      matrix.appendChild(cell);
    });
  }

  // ================= SỰ KIỆN NÚT BẤM & PHÍM SPACE =================
  function bindEvents() {
    document.querySelectorAll(".profile-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchProfile(btn.dataset.profileId);
      });
    });

    document.getElementById("btn-home").addEventListener("click", () => {
      AUDIO.sfxPop();
      switchScreen("screen-map");
    });

    window.addEventListener("bakery:return-home", () => {
      switchScreen("screen-map");
    });

    document.getElementById("btn-repeat").addEventListener("click", () => {
      AUDIO.sfxPop();
      AUDIO.replayLast();
    });

    document.getElementById("btn-freeze-audio").addEventListener("click", () => {
      AUDIO.sfxPop();
      AUDIO.replayLast();
    });

    // Xử lý phím Space an toàn tuyệt đối (capture: true):
    // - Chặn auto-repeat khi nhấn giữ hoặc bấm Space liên tục
    // - Bỏ focus trên nút bấm để Space không kích hoạt lại nút cũ gây đơ/xung đột
    // - Khi đang mở bài học thì chỉ phát lại âm thanh nếu không đang trong lúc chuyển bước!
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.code === "Space" && (!document.activeElement || document.activeElement.tagName !== "SELECT")) {
          e.preventDefault();
          if (document.activeElement && document.activeElement.tagName === "BUTTON") {
            document.activeElement.blur();
          }
          if (e.repeat) return;
          const freezeOpen = !document.getElementById("freeze-overlay").classList.contains("hidden");
          if (freezeOpen) {
            AUDIO.replayLast();
          }
        }
      },
      { capture: true }
    );

    document.getElementById("btn-hub-learn").addEventListener("click", () => startHeroAdventure(state.selectedHero, null, false));
    document.getElementById("btn-hub-review").addEventListener("click", () => startHeroAdventure(state.selectedHero, null, true));
    document.getElementById("btn-hub-reset").addEventListener("click", () => {
      if (resetSingleHero(state.selectedHero)) renderHeroHub(state.selectedHero);
    });

    document.getElementById("btn-open-hub").addEventListener("click", () => {
      state.selectedHero = session.heroId;
      switchScreen("screen-week-hub");
    });
    document.getElementById("btn-play-review-now").addEventListener("click", () => startHeroAdventure(session.heroId, null, true));
    document.getElementById("btn-play-reset-week").addEventListener("click", () => {
      if (resetSingleHero(session.heroId)) startHeroAdventure(session.heroId, null, false);
    });

    const stepOrder = ["game", "trace", "speak"];
    document.querySelectorAll(".step-tab").forEach((t) => {
      t.addEventListener("click", () => {
        if (AUDIO.isCallbackActive && AUDIO.isCallbackActive()) {
          return;
        }
        if (t.dataset.mode === session.step) {
          return;
        }
        const targetIdx = stepOrder.indexOf(t.dataset.mode);
        if (session.heroId === "draco" && targetIdx > (session.maxUnlockedStepIdx || 0)) {
          AUDIO.sfxGentleNudge();
          return;
        }
        AUDIO.sfxPop();
        session.step = t.dataset.mode;
        renderLessonStep();
      });
    });

    document.getElementById("btn-print-cert").addEventListener("click", () => window.print());
    document.getElementById("btn-close-cert").addEventListener("click", () => {
      document.getElementById("modal-certificate").classList.add("hidden");
      switchScreen("screen-map");
    });

    document.getElementById("btn-parent").addEventListener("click", () => openMathGate(openParentModal));
    document.getElementById("btn-close-math").addEventListener("click", () => {
      document.getElementById("modal-math-gate").classList.add("hidden");
    });
    document.getElementById("btn-close-parent").addEventListener("click", () => {
      document.getElementById("modal-parent").classList.add("hidden");
      renderHeroRosterScreen();
    });

    document.getElementById("btn-reset-all-progress").addEventListener("click", () => {
      if (confirm(`Đặt lại toàn bộ dữ liệu của cả ${RENDERER.HERO_ROSTER.length} Siêu Anh Hùng về ban đầu?`)) {
        state = createDefaultState();
        saveState();
        openParentModal();
      }
    });

    document.getElementById("btn-rest-replay-voice").addEventListener("click", () => AUDIO.playClip("sys_rest_time"));
    document.getElementById("btn-rest-extend").addEventListener("click", () => {
      openMathGate(() => {
        activeSeconds = Math.max(0, Number(state.restMinutes) * 60 - 300);
        restShown = false;
        document.getElementById("modal-rest").classList.add("hidden");
      });
    });

    const recBtn = document.getElementById("btn-record-parent");
    const recMsg = document.getElementById("record-status-msg");
    recBtn.addEventListener("click", async () => {
      const lid = document.getElementById("select-record-letter").value;
      const lObj = DATA.LETTER_MAP[lid];
      if (parentRec && parentRec.state === "recording") {
        parentRec.stop();
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
        });
        parentChunks = [];
        parentRec = new MediaRecorder(stream);
        parentRec.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) parentChunks.push(ev.data);
        };
        parentRec.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          if (SPEECH.restoreLoudSpeakerForIOS) SPEECH.restoreLoudSpeakerForIOS();
          recBtn.textContent = "⏺️ Bấm thu âm";
          if (parentChunks.length > 0) {
            const mime =
              parentRec.mimeType ||
              (window.MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("audio/mp4")
                ? "audio/mp4"
                : "audio/webm");
            const blob = new Blob(parentChunks, { type: mime });
            await AUDIO.saveParentVoice(lid, blob);
            recMsg.textContent = `✅ Đã lưu giọng Bố/Mẹ cho chữ "${lObj.lower}"!`;
            openParentModal();
            document.getElementById("select-record-letter").value = lid;
          }
        };
        parentRec.start();
        recBtn.textContent = "⏹️ Dừng lưu";
        recMsg.textContent = `🎙️ Đang thu âm chữ "${lObj.lower}"...`;
      } catch (_) {
        recMsg.textContent = "⚠️ Trình duyệt chưa cấp quyền Micro.";
      }
    });

    document.getElementById("btn-test-parent-voice").addEventListener("click", () => {
      AUDIO.playLetterIntro(document.getElementById("select-record-letter").value);
    });

    document.getElementById("btn-clear-parent-voice").addEventListener("click", async () => {
      const lid = document.getElementById("select-record-letter").value;
      await AUDIO.removeParentVoice(lid);
      recMsg.textContent = "↺ Đã khôi phục giọng chuẩn mặc định.";
      openParentModal();
      document.getElementById("select-record-letter").value = lid;
    });
  }

  // ================= TỰ ĐỘNG KIỂM TRA & CẬP NHẬT BẢN MỚI CHO NGƯỜI CHƠI (KHÔNG KẸT CACHE!) =================
  async function checkForWebUpdate() {
    try {
      const resp = await fetch(`version.json?t=${Date.now()}`, { cache: "no-store" });
      if (!resp.ok) return;
      const info = await resp.json();
      if (!info || !info.version) return;

      const VER_KEY = "game_abc_installed_ver";
      const prevVer = localStorage.getItem(VER_KEY);
      if (!prevVer) {
        localStorage.setItem(VER_KEY, info.version);
        return;
      }
      if (prevVer !== info.version) {
        localStorage.setItem(VER_KEY, info.version);
        // Hiện banner nhỏ rồi tự tải lại trang với ?v= mới để nhận toàn bộ cập nhật mà vẫn giữ nguyên tiến độ của bé!
        const banner = document.createElement("div");
        banner.textContent = `🚀 Có bản cập nhật mới cho ${childName()}! Đang tải lại...`;
        banner.style.cssText =
          "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:9999;background:#16A34A;color:#fff;padding:10px 22px;border-radius:999px;font-weight:800;font-size:1rem;box-shadow:0 8px 24px rgba(0,0,0,0.25);";
        document.body.appendChild(banner);
        setTimeout(async () => {
          try {
            if (window.GAME_PWA && window.GAME_PWA.prepareUpdate) {
              await window.GAME_PWA.prepareUpdate();
            }
          } catch (_) {}
          const baseUrl = window.location.origin + window.location.pathname;
          window.location.replace(`${baseUrl}?v=${encodeURIComponent(info.version)}`);
        }, 700);
      }
    } catch (_) {}
  }

  bindEvents();
  applyActiveProfileUI();
  renderHeroRosterScreen();
  if (AUDIO.requestInitialWelcome) AUDIO.requestInitialWelcome();
  checkForWebUpdate();
  // Tự động kiểm tra bản mới mỗi khi bé/bố mẹ mở lại tab trên iPad/điện thoại hoặc mỗi 5 phút
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkForWebUpdate();
  });
  setInterval(checkForWebUpdate, 5 * 60 * 1000);
})();
