// Bộ Điều Phối Trạng Thái (State Machine) cho "Tiệm Bánh Ngọt Diệu Kỳ Của Thỏ Kem"
// Tích hợp trực tiếp trên cùng giao diện web GAME_ABC cạnh thẻ "Chiến Binh Rồng Sấm"

window.BAKERY_ENGINE = (function () {
  const STORAGE_KEY = "GAME_ABC_THO_KEM_V1";
  const BDATA = window.BAKERY_DATA;
  const RIG = window.THO_KEM_RIG;
  const BAUDIO = window.BAKERY_AUDIO;

  function createDefaultSave() {
    const letterCounts = {};
    BDATA.ALPHABET_29.forEach((l) => {
      letterCounts[l.id] = 0;
    });
    return {
      childName: "", // Mặc định trống -> gọi bé là "con" thân thương!
      sessionCakeLimit: 4, // Mặc định 4 bánh / phiên -> Thỏ Kem buồn ngủ
      showUppercasePair: false,
      totalCakesBaked: 0,
      completedLetters: [],
      letterCounts,
      unlockedItems: [],
      equipped: {
        hat: null,
        dress: null,
        bow: null,
        wand: null,
        decor: null
      }
    };
  }

  let save = loadSave();
  let runtime = {
    active: false,
    scene: "lobby", // lobby | order | trace | magic | jars | oven | feed | gift | wardrobe | map | sleepy | preview
    currentLetterId: "o",
    guestIdx: 0,
    cakesInSession: 0,
    isTalking: false,
    parentModalOpen: false,
    pendingTimer: null,
    holdTimer: null,
    traceState: null,
    jarOptions: [],
    newlyUnlockedItem: null,
    sleepyTuckedIn: false
  };

  function loadSave() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (!raw) return createDefaultSave();
      const parsed = JSON.parse(raw);
      const def = createDefaultSave();
      return {
        ...def,
        ...parsed,
        letterCounts: { ...def.letterCounts, ...(parsed.letterCounts || {}) },
        completedLetters: Array.isArray(parsed.completedLetters) ? parsed.completedLetters : [],
        unlockedItems: Array.isArray(parsed.unlockedItems) ? parsed.unlockedItems : [],
        equipped: { ...def.equipped, ...(parsed.equipped || {}) }
      };
    } catch (_) {
      return createDefaultSave();
    }
  }

  function persistSave() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
      }
    } catch (_) {}
  }

  function resetBakerySave() {
    save = createDefaultSave();
    runtime.cakesInSession = 0;
    persistSave();
  }

  function clearPendingTimer() {
    if (runtime.pendingTimer) {
      clearTimeout(runtime.pendingTimer);
      runtime.pendingTimer = null;
    }
  }

  function getCallName() {
    const n = String(save.childName || "").trim();
    return n ? n : "con";
  }

  function hasCustomName() {
    const n = String(save.childName || "").trim();
    return Boolean(n && n.toLowerCase() !== "con");
  }

  function speakBakery(clipId, textWithCon, onEnded, saveReplay = true) {
    const callName = getCallName();
    const finalText = hasCustomName()
      ? String(textWithCon || "").replace(/\bcon\b/gi, callName)
      : String(textWithCon || "");
    BAUDIO.playVoice(clipId, finalText, onEnded, {
      saveReplay,
      forceCustomTTS: hasCustomName()
    });
  }

  // Đồng bộ nhép miệng Thỏ Kem khi đang phát giọng đọc
  if (BAUDIO && BAUDIO.onTalkStateChange) {
    BAUDIO.onTalkStateChange((talking) => {
      runtime.isTalking = talking;
      const root = typeof document !== "undefined" ? document.getElementById("screen-bakery") : null;
      if (!root || !runtime.active) return;
      const tk = root.querySelector('[data-testid="tho-kem-character"]');
      if (!tk) return;
      if (runtime.scene === "sleepy") return;
      const mood = talking ? "talking" : runtime.scene === "gift" ? "hugging" : "idle";
      const wrap = tk.parentElement;
      if (wrap && wrap.dataset.tkDynamic === "1") {
        wrap.innerHTML = RIG.renderThoKem(mood, save.equipped, {
          width: Number(wrap.dataset.tkWidth) || 190
        });
      }
    });
  }

  // Chọn chữ cái tiếp theo tự nhiên theo Khay Tên Bé (nếu có) -> 5 Đảo Bánh Ngọt
  function pickNextLetterId() {
    const stages = BDATA.buildStagesForChild(save.childName);
    const orderedIds = [];
    stages.forEach((st) => {
      st.letterIds.forEach((id) => {
        if (!orderedIds.includes(id)) orderedIds.push(id);
      });
    });
    for (const id of orderedIds) {
      if (!save.completedLetters.includes(id)) return id;
    }
    return orderedIds[save.totalCakesBaked % orderedIds.length] || "o";
  }

  function getCurrentGuest() {
    return RIG.GUESTS[runtime.guestIdx % RIG.GUESTS.length];
  }

  // ================= DỰNG THẺ TRÊN MÀN HÌNH CHÍNH (CẠNH CHIẾN BINH RỒNG SẤM) =================
  function createFeaturedCardElement(callbacks = {}) {
    save = loadSave();
    const done = save.completedLetters.length;
    const unlocked = save.unlockedItems.length;
    const pct = Math.round((done / 29) * 100);

    const descText =
      done === 0
        ? "0/29: Bắt kem nét chữ, đội nón phép thuật & mở 18 váy xinh!"
        : done < 29
        ? `Đã làm ${done}/29 bánh chữ • Sưu tầm ${unlocked}/18 món tủ đồ!`
        : "29/29: Bếp Trưởng Công Chúa Thỏ Kem Tối Thượng! 👑";

    const card = document.createElement("div");
    card.className = "hero-select-card tho-kem-featured-card";
    card.setAttribute("data-testid", "tho-kem-featured-card");
    card.innerHTML = `
      <div class="hsc-top">
        <span class="hsc-badge" data-bakery-open="map" title="Mở Bản Đồ 5 Đảo Bánh 29 Chữ Cái">
          🧁 ${done}/29 bánh • 👗 ${unlocked}/18
        </span>
        <button class="wk-reset-mini" data-bakery-reset="1" title="Đặt lại Tiệm Bánh Thỏ Kem về ban đầu">↺ Reset</button>
      </div>

      <div class="hsc-preview-wrap" data-bakery-open="lobby">
        <div class="tho-kem-card-preview">
          ${RIG.renderThoKem("idle", save.equipped, { width: 108 })}
          <span class="tho-kem-card-mini-cake">🍓🎂</span>
        </div>
        <div class="hsc-info">
          <div class="hsc-name" style="color:#DB2777;">Tiệm Bánh Thỏ Kem</div>
          <div class="hsc-tier-desc">${descText}</div>
          <div class="wk-progress-wrap">
            <div class="wk-progress-fill" style="width:${pct}%"></div>
          </div>
        </div>
      </div>

      <div class="wk-btn-row">
        <button class="wk-btn bakery-play-btn" data-bakery-open="lobby" data-testid="btn-enter-tho-kem" title="Vào Tiệm Bánh Thỏ Kem!">
          ▶️
        </button>
        <button class="wk-btn bakery-wardrobe-btn" data-bakery-open="wardrobe" title="Góc Thay Váy Áo Thỏ Kem">
          👗 <small>Tủ đồ</small>
        </button>
      </div>
    `;

    card.querySelectorAll("[data-bakery-open]").forEach((el) => {
      el.addEventListener("pointerdown", () => {
        if (BAUDIO) BAUDIO.sfxBoing();
      });
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetScene = el.getAttribute("data-bakery-open") || "lobby";
        openBakery(targetScene);
      });
    });

    const resetBtn = card.querySelector("[data-bakery-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (confirm("Bố/Mẹ muốn đặt lại Tiệm Bánh Thỏ Kem (0/29 bánh, 0/18 váy áo) để con chơi lại từ đầu?")) {
          resetBakerySave();
          if (callbacks.onReset) callbacks.onReset();
        }
      });
    }

    return card;
  }

  // ================= ĐIỀU HƯỚNG VÀO / RỜI TIỆM BÁNH =================
  function openBakery(initialScene = "lobby", specificLetterId = null) {
    save = loadSave();
    clearPendingTimer();
    if (window.GAME_AUDIO && window.GAME_AUDIO.stopVoice) window.GAME_AUDIO.stopVoice();
    if (window.RUNNER_ENGINE && window.RUNNER_ENGINE.stop) window.RUNNER_ENGINE.stop();

    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    const bkScreen = document.getElementById("screen-bakery");
    if (bkScreen) bkScreen.classList.add("active");
    document.body.classList.add("bakery-mode-active");
    runtime.active = true;
    runtime.parentModalOpen = false;

    if (specificLetterId && BDATA.BY_ID[specificLetterId]) {
      runtime.currentLetterId = specificLetterId;
    }

    if (initialScene === "order") {
      startCustomerOrder(specificLetterId);
    } else if (initialScene === "wardrobe") {
      runtime.scene = "wardrobe";
      renderBakery();
      speakBakery("bk_wardrobe_welcome", "Góc thay đồ của Thỏ Kem đây rồi! Con chạm chọn váy xinh, vương miện và đồ trang trí tiệm bánh nhé!");
    } else if (initialScene === "map") {
      runtime.scene = "map";
      renderBakery();
      speakBakery("bk_map_welcome", "Bản đồ năm Đảo Bánh Ngọt đây rồi! Con thích làm bánh chữ cái nào thì chạm ngay vào chữ đó nhé!");
    } else if (initialScene === "preview") {
      runtime.scene = "preview";
      renderBakery();
    } else {
      runtime.scene = "lobby";
      renderBakery();
      speakBakery("bk_welcome", "Chào mừng con đến Tiệm Bánh Diệu Kỳ của Thỏ Kem! Con chạm vào chiếc bánh dâu lớn để đón khách nhé!");
    }
  }

  function onLeaveBakery() {
    clearPendingTimer();
    if (runtime.holdTimer) {
      clearTimeout(runtime.holdTimer);
      runtime.holdTimer = null;
    }
    runtime.active = false;
    runtime.parentModalOpen = false;
    const bkScreen = document.getElementById("screen-bakery");
    if (bkScreen) bkScreen.classList.remove("bk-sunset-mode");
    document.body.classList.remove("bakery-mode-active");
    if (BAUDIO) BAUDIO.stopAll();
  }

  function exitToMainHub() {
    onLeaveBakery();
    const mapScreen = document.getElementById("screen-map");
    document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
    if (mapScreen) mapScreen.classList.add("active");
    window.dispatchEvent(new CustomEvent("bakery:return-home"));
  }

  // ================= PHA 1: KHÁCH HÀNG THÚ GỌI MÓN (OrderScene) =================
  function startCustomerOrder(letterId = null) {
    clearPendingTimer();
    const limit = Number(save.sessionCakeLimit);
    if (limit > 0 && runtime.cakesInSession >= limit) {
      enterSleepyScene();
      return;
    }
    runtime.currentLetterId = letterId && BDATA.BY_ID[letterId] ? letterId : pickNextLetterId();
    runtime.scene = "order";
    renderBakery();

    const letter = BDATA.BY_ID[runtime.currentLetterId];
    speakBakery(
      `order_${letter.id}`,
      `Con ơi, làm cho tớ bánh ${letter.word} nhé! Chữ ${letter.phonetic}, ${letter.word}!`
    );
  }

  function enterSleepyScene() {
    clearPendingTimer();
    runtime.scene = "sleepy";
    runtime.sleepyTuckedIn = false;
    renderBakery();
    speakBakery(
      "bk_sleepy_prompt",
      "Thỏ Kem no bụng và mỏi mắt rồi, con chạm kéo chăn mây bông đắp cho Thỏ ngủ ngoan nhé!"
    );
  }

  // ================= PHA 2a: BÀN NHÀO BỘT & BẮT KEM THEO KHUÔN CHỮ (FrostingTrace) =================
  function buildStarBenchmarks(letter) {
    // Ánh xạ tuần tự từng ngôi sao vào (strokeIdx, progressRatio) để dải kem chạy mượt theo nét viết đúng
    const list = [];
    letter.baseStrokes.forEach((st, sIdx) => {
      const n = st.points.length;
      st.points.forEach((pt, pIdx) => {
        const ratio = n <= 1 ? 1 : (pIdx + 1) / n;
        list.push({
          x: pt[0],
          y: pt[1],
          strokeIdx: sIdx,
          ratio,
          isDot: Boolean(st.isDot)
        });
      });
    });
    return list;
  }

  function startFrostingTrace() {
    clearPendingTimer();
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    const benchmarks = buildStarBenchmarks(letter);
    runtime.traceState = {
      letterId: letter.id,
      benchmarks,
      nextStarIdx: 0,
      totalStars: benchmarks.length,
      isDragging: false,
      completed: false
    };
    runtime.scene = "trace";
    renderBakery();
    speakBakery(
      "bk_trace_guide",
      "Con chạm hoặc kéo tay theo ngôi sao sáng để bắt kem thật xinh lên bánh nhé!"
    );
  }

  function advanceTraceStar(root) {
    const ts = runtime.traceState;
    if (!ts || ts.completed || runtime.scene !== "trace") return;
    const stepDoneIdx = ts.nextStarIdx;
    ts.nextStarIdx += 1;
    BAUDIO.sfxFrostingChime(stepDoneIdx);

    if (ts.nextStarIdx >= ts.totalStars) {
      ts.completed = true;
      updateTraceDOM(root);
      const letter = BDATA.BY_ID[ts.letterId];
      // Nếu thuộc 7 chữ biến hình Tiếng Việt -> chuyển sang Pha 2b Đội Nón / Gắn Trăng / Thêm Râu!
      if (letter.diacritic) {
        const basePh = letter.diacritic.basePhonetic;
        speakBakery(`phoneme_${letter.diacritic.baseId}`, `Chữ ${basePh}!`, null, false);
        runtime.pendingTimer = setTimeout(() => {
          startDiacriticMagic();
        }, 750);
      } else {
        speakBakery(`phoneme_${letter.id}`, `Chữ ${letter.spokenName}! ${letter.word}!`, null, false);
        runtime.pendingTimer = setTimeout(() => {
          startCandyJarPick();
        }, 950);
      }
      return;
    }

    updateTraceDOM(root);
  }

  // ================= PHA 2b: PHÉP THUẬT ĐỘI NÓN – GẮN TRĂNG – THÊM RÂU (DiacriticHatMagic) =================
  function startDiacriticMagic() {
    clearPendingTimer();
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    if (!letter || !letter.diacritic) {
      startCandyJarPick();
      return;
    }
    runtime.magicDone = false;
    runtime.scene = "magic";
    renderBakery();

    const d = letter.diacritic;
    speakBakery(
      `magic_ask_${letter.id}`,
      `Bạn chữ ${d.basePhonetic} muốn có thêm ${d.itemName} để biến hình đấy! Con chạm vào khay phép thuật nhé!`
    );
  }

  function applyDiacriticMagic() {
    if (runtime.scene !== "magic" || runtime.magicDone) return;
    runtime.magicDone = true;
    BAUDIO.sfxMagicSparkle();
    renderBakery();

    const letter = BDATA.BY_ID[runtime.currentLetterId];
    const d = letter.diacritic;
    speakBakery(
      `magic_done_${letter.id}`,
      `Úm ba la! Từ chữ ${d.basePhonetic} thành chữ ${letter.phonetic}! ${letter.phonetic}, ${letter.word}!`,
      null,
      false
    );

    runtime.pendingTimer = setTimeout(() => {
      startCandyJarPick();
    }, 1350);
  }

  function renderMagicScene() {
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    const d = letter.diacritic;
    const isApplied = Boolean(runtime.magicDone);

    const bodyFrosting = letter.baseStrokes
      .map((st) =>
        st.isDot
          ? `<circle cx="${st.points[0][0]}" cy="${st.points[0][1]}" r="17" fill="${letter.frostingColor}" />`
          : `<path d="${st.d}" fill="none" stroke="${letter.frostingColor}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" />`
      )
      .join("");

    const diacriticStrokeColor =
      d.type === "circumflex" ? "#78350F" : d.type === "breve" ? "#F59E0B" : d.type === "horn" ? "#EC4899" : "#E11D48";

    const diacriticOnCookie = isApplied
      ? `<path class="bk-magic-snapped-mark" d="${d.d}" fill="none" stroke="${diacriticStrokeColor}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" />
         <circle cx="${d.anchor[0] - 42}" cy="${d.anchor[1] - 18}" r="7" fill="#FDE047" />
         <circle cx="${d.anchor[0] + 44}" cy="${d.anchor[1] - 14}" r="8" fill="#60A5FA" />
         <circle cx="${d.anchor[0]}" cy="${d.anchor[1] - 34}" r="9" fill="#F472B6" />`
      : `<path class="bk-diacritic-guide-slot" d="${d.d}" fill="none" stroke="#FFF8E7" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" opacity="0.82" />`;

    return `
      <div class="bk-kitchen-scene" data-testid="bakery-magic-scene">
        <!-- Cột trái: Thỏ Kem cầm đũa phép reo vui -->
        <div data-tk-dynamic="1" data-tk-width="168">
          ${RIG.renderThoKem(isApplied ? "cheering" : runtime.isTalking ? "talking" : "idle", save.equipped, { width: 168 })}
        </div>

        <!-- Giữa: Chiếc bánh quy chữ gốc chờ biến hình -->
        <div class="bk-cookie-board ${isApplied ? "magic-transformed" : ""}" data-testid="bk-magic-cookie">
          <svg class="bk-trace-svg" viewBox="0 0 300 340">
            ${bodyFrosting}
            ${diacriticOnCookie}
          </svg>
        </div>

        <!-- Cột phải: Khay phụ kiện phép thuật 126x126px (Chạm 1 lần hoặc Kéo thả lên bánh!) -->
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
          ${
            !isApplied
              ? `<button type="button" class="bk-magic-tray-btn" data-interactive="true" data-testid="bk-magic-diacritic-btn" aria-label="Gắn ${d.itemName}">
                  ${RIG.renderDiacriticTokenSVG(d.type, 110)}
                 </button>`
              : `<div style="background:#FFF8E7;border:4px solid #F472B6;border-radius:28px;padding:10px 18px;text-align:center;">
                  ${RIG.renderVocabIcon(letter.id, { size: 92 })}
                  <div class="bk-order-word-label" style="margin-top:4px;">${letter.wordHtml}</div>
                 </div>`
          }
        </div>
      </div>
    `;
  }

  function bindMagicEvents(root) {
    const magicBtn = root.querySelector('[data-testid="bk-magic-diacritic-btn"]');
    if (!magicBtn) return;

    // Hỗ trợ Tap-or-Drag: chạm ngay trên khay hoặc kéo thả sang bánh đều kích hoạt biến hình!
    let draggingMagic = false;
    magicBtn.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      draggingMagic = true;
      BAUDIO.sfxBoing();
    });
    magicBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      draggingMagic = false;
      applyDiacriticMagic();
    });

    const cookie = root.querySelector('[data-testid="bk-magic-cookie"]');
    if (cookie) {
      cookie.addEventListener("pointerup", () => {
        if (draggingMagic) {
          draggingMagic = false;
          applyDiacriticMagic();
        }
      });
      cookie.addEventListener("click", () => {
        if (!runtime.magicDone) applyDiacriticMagic();
      });
    }
  }

  // ================= PHA 3: KỆ 3 LỌ KẸO MỨT & LÒ NƯỚNG PHÉP THUẬT (CandyJarPick & Oven) =================
  function startCandyJarPick() {
    clearPendingTimer();
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    const priorCount = Number(save.letterCounts[letter.id] || 0);
    runtime.jarOptions = BDATA.generateDistractors(letter.id, priorCount);
    runtime.jarSolved = false;
    runtime.ovenDone = false;
    runtime.scene = "jars";
    renderBakery();

    speakBakery(
      `jar_ask_${letter.id}`,
      `Con tìm lọ kẹo chữ ${letter.phonetic} để rắc lên bánh ${letter.word} nhé!`
    );
  }

  function onPickCandyJar(clickedId, btnEl) {
    if (runtime.scene !== "jars" || runtime.jarSolved) return;
    const target = BDATA.BY_ID[runtime.currentLetterId];
    const clicked = BDATA.BY_ID[clickedId];
    if (!clicked) return;

    if (clicked.id !== target.id) {
      // Zero-Failure: lọ kẹo lắc lư cười khúc khích tự giới thiệu tên chữ của nó!
      BAUDIO.sfxSoftPop();
      if (btnEl) {
        btnEl.classList.remove("wiggle-giggle");
        void btnEl.offsetWidth;
        btnEl.classList.add("wiggle-giggle");
      }
      speakBakery(
        `jar_oops_${clicked.id}`,
        `Hì hì, tớ là lọ chữ ${clicked.phonetic}, ${clicked.word} cơ!`,
        null,
        false
      );
      return;
    }

    // Chạm đúng lọ đích -> Kẹo bay phủ bánh -> Đưa vào Lò Nướng Hồng Phép Thuật quay 1.8 giây!
    runtime.jarSolved = true;
    BAUDIO.sfxMagicSparkle();
    runtime.scene = "oven";
    runtime.ovenDone = false;
    renderBakery();
    speakBakery("bk_oven_baking", "Woa, bánh vào lò nướng phép thuật rồi!", null, false);

    runtime.pendingTimer = setTimeout(() => {
      runtime.ovenDone = true;
      BAUDIO.sfxOvenDing();
      renderBakery();
      runtime.pendingTimer = setTimeout(() => {
        startFeedCustomer();
      }, 850);
    }, 1750);
  }

  // ================= PHA 4: ĐÚT BÁNH CHO BẠN THÚ, HỘP QUÀ NƠ HỒNG & TỦ ĐỒ (Feed, Gift & Wardrobe) =================
  // Mở khóa 1 món mới không trùng lặp trong 18 món sưu tầm cho tới khi đủ trọn bộ 18/18
  function unlockNextWardrobeItem(targetSave = save) {
    const remaining = BDATA.WARDROBE_ITEMS.filter((it) => !targetSave.unlockedItems.includes(it.id));
    if (remaining.length === 0) return null;
    // Ưu tiên mở váy/vương miện ở những hộp quà đầu tiên để bé mặc lên người Thỏ Kem thấy rõ ngay!
    const dressFirst = remaining.find((it) => it.slot === "dress") || remaining[0];
    targetSave.unlockedItems.push(dressFirst.id);
    if (!targetSave.equipped[dressFirst.slot]) {
      targetSave.equipped[dressFirst.slot] = dressFirst.id;
    }
    return dressFirst;
  }

  function startFeedCustomer() {
    clearPendingTimer();
    runtime.fedDone = false;
    runtime.scene = "feed";
    renderBakery();
  }

  function completeFeedingCake() {
    if (runtime.scene !== "feed" || runtime.fedDone) return;
    runtime.fedDone = true;
    const letter = BDATA.BY_ID[runtime.currentLetterId];

    // Lưu tiến độ bền vững
    save.totalCakesBaked = Number(save.totalCakesBaked || 0) + 1;
    save.letterCounts[letter.id] = Number(save.letterCounts[letter.id] || 0) + 1;
    if (!save.completedLetters.includes(letter.id)) {
      save.completedLetters.push(letter.id);
    }
    runtime.cakesInSession += 1;
    persistSave();

    BAUDIO.sfxHappyMunch();
    renderBakery();

    speakBakery(
      `feed_thanks_${letter.id}`,
      `Nhoàm nhoàm! Bánh chữ ${letter.phonetic}, ${letter.word} ngon tuyệt, cảm ơn con nhé!`,
      null,
      false
    );

    const shouldOpenGift =
      save.totalCakesBaked % 3 === 0 && save.unlockedItems.length < BDATA.WARDROBE_ITEMS.length;

    runtime.pendingTimer = setTimeout(() => {
      runtime.guestIdx += 1;
      if (shouldOpenGift) {
        startGiftBoxScene();
      } else {
        advanceAfterCakeOrRest();
      }
    }, 1550);
  }

  function advanceAfterCakeOrRest() {
    const limit = Number(save.sessionCakeLimit);
    if (limit > 0 && runtime.cakesInSession >= limit) {
      enterSleepyScene();
    } else {
      startCustomerOrder();
    }
  }

  function startGiftBoxScene() {
    clearPendingTimer();
    runtime.giftOpened = false;
    runtime.newlyUnlockedItem = null;
    runtime.scene = "gift";
    renderBakery();
    speakBakery(
      "bk_gift_ready",
      "Tuyệt quá! Con làm được ba chiếc bánh thơm lừng rồi! Chạm mở hộp quà nơ hồng xem có gì bên trong nào!"
    );
  }

  function openPinkGiftBox() {
    if (runtime.scene !== "gift" || runtime.giftOpened) return;
    runtime.giftOpened = true;
    const item = unlockNextWardrobeItem(save);
    runtime.newlyUnlockedItem = item;
    persistSave();
    BAUDIO.sfxGiftFanfare();
    renderBakery();
    if (item) {
      speakBakery("bk_wardrobe_equip", `Oa, con nhận được ${item.name} xinh quá!`, null, false);
    }
  }

  function toggleEquipWardrobeItem(itemId) {
    const item = BDATA.WARDROBE_ITEMS.find((x) => x.id === itemId);
    if (!item || !save.unlockedItems.includes(item.id)) return;
    save.equipped[item.slot] = save.equipped[item.slot] === item.id ? null : item.id;
    persistSave();
    BAUDIO.sfxMagicSparkle();
    renderBakery();
    speakBakery("bk_wardrobe_equip", "Ôi lung linh quá! Thỏ Kem cảm ơn con nhiều nhé!", null, false);
  }

  function renderFeedScene() {
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    const guest = getCurrentGuest();
    const fed = Boolean(runtime.fedDone);

    return `
      <div class="bk-order-scene" data-testid="bakery-feed-scene">
        <!-- Khách thú há miệng chờ hoặc nhai bánh bắn tim hồng -->
        <div class="bk-guest-col" data-testid="bk-feed-guest-target">
          ${RIG.renderGuest(guest.id, fed ? "munching" : "hungry", { width: 176 })}
        </div>

        <!-- Chiếc bánh kem tạo hình thơm lừng: Chạm 1 lần hoặc kéo đút cho bạn thú! -->
        ${
          !fed
            ? `<button type="button" class="bk-feed-cake-btn" data-interactive="true" data-testid="bk-btn-feed-cake" aria-label="Đút bánh ${letter.word} cho ${guest.name}">
                 ${RIG.renderShapedCake(letter.id, { size: 152 })}
               </button>`
            : `<div style="background:#FFF8E7;border:4px solid #F472B6;border-radius:30px;padding:12px 22px;text-align:center;animation:bkPopIn 0.35s ease;">
                 <div style="font-size:2.4rem;">💖🧁💖</div>
                 <div class="bk-order-word-label">${letter.wordHtml}</div>
               </div>`
        }

        <div data-tk-dynamic="1" data-tk-width="168">
          ${RIG.renderThoKem(fed ? "cheering" : "idle", save.equipped, { width: 168 })}
        </div>
      </div>
    `;
  }

  function renderGiftScene() {
    const opened = Boolean(runtime.giftOpened);
    const item = runtime.newlyUnlockedItem;

    return `
      <div class="bk-order-scene" data-testid="bakery-gift-scene">
        <div data-tk-dynamic="1" data-tk-width="176">
          ${RIG.renderThoKem(opened ? "cheering" : "hugging", save.equipped, { width: 176 })}
        </div>

        ${
          !opened
            ? `<button type="button" class="bk-gift-box-btn" data-interactive="true" data-testid="bk-btn-gift-box" aria-label="Mở Hộp Quà Nơ Hồng">
                 🎁
               </button>`
            : `<div style="display:flex;flex-direction:column;align-items:center;gap:12px;background:#FFFFFF;border:5px solid #F472B6;border-radius:34px;padding:16px 24px;animation:bkPopIn 0.38s ease;">
                 <div style="font-size:3.4rem;">${item ? item.icon : "👑"}</div>
                 <div style="font-weight:800;font-size:1.3rem;color:#9D174D;">${item ? item.name : "Đủ trọn bộ 18 món!"}</div>
                 <div style="display:flex;gap:16px;">
                   <button type="button" class="bk-round-nav-btn" style="width:104px;height:92px;min-width:104px;min-height:92px;font-size:2.2rem;" data-interactive="true" data-testid="bk-btn-gift-wardrobe" aria-label="Vào tủ đồ mặc váy">
                     👗
                   </button>
                   <button type="button" class="bk-round-nav-btn mint-btn" style="width:104px;height:92px;min-width:104px;min-height:92px;font-size:2.2rem;" data-interactive="true" data-testid="bk-btn-gift-continue" aria-label="Làm bánh tiếp">
                     🧁
                   </button>
                 </div>
               </div>`
        }
      </div>
    `;
  }

  function renderWardrobeScene() {
    const itemsHtml = BDATA.WARDROBE_ITEMS.map((it) => {
      const isUnlocked = save.unlockedItems.includes(it.id);
      const isEquipped = save.equipped[it.slot] === it.id;
      return `
        <button type="button"
          class="bk-wardrobe-item-btn ${isEquipped ? "equipped" : ""} ${isUnlocked ? "" : "locked"}"
          ${isUnlocked ? `data-interactive="true" data-wardrobe-id="${it.id}" data-testid="bk-wardrobe-item-${it.id}"` : 'disabled tabindex="-1"'}
          title="${it.name}">
          <span>${isUnlocked ? it.icon : "🔒"}</span>
          <span style="font-size:0.72rem;font-weight:800;color:#831843;line-height:1.1;">${isEquipped ? "✅ Đang mặc" : isUnlocked ? "Chạm mặc" : "Quà bánh"}</span>
        </button>
      `;
    }).join("");

    return `
      <div class="bk-panel-scene" data-testid="bakery-wardrobe-scene">
        <!-- Bên trái: Búp bê Thỏ Kem thay đồ trực tiếp + Quầy bánh + Nút Làm Bánh Tiếp -->
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <div style="position:relative;">
            <div data-tk-dynamic="1" data-tk-width="174">
              ${RIG.renderThoKem("cheering", save.equipped, { width: 174 })}
            </div>
            <div style="position:absolute;right:-24px;bottom:8px;">
              ${RIG.renderCounterDecor(save.equipped.decor, 68)}
            </div>
          </div>
          <button type="button" class="bk-round-nav-btn mint-btn" style="width:108px;height:88px;min-width:108px;min-height:88px;font-size:2.2rem;" data-interactive="true" data-testid="bk-wardrobe-continue-btn" aria-label="Tiếp tục làm bánh">
            🧁
          </button>
        </div>

        <!-- Bên phải: Tủ 18 món đồ sưu tầm -->
        <div class="bk-wardrobe-grid" data-testid="bk-wardrobe-grid">
          ${itemsHtml}
        </div>
      </div>
    `;
  }

  function bindFeedGiftWardrobeEvents(root) {
    const feedBtn = root.querySelector('[data-testid="bk-btn-feed-cake"]');
    if (feedBtn) {
      let draggingCake = false;
      feedBtn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        draggingCake = true;
        BAUDIO.sfxBoing();
      });
      feedBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        draggingCake = false;
        completeFeedingCake();
      });
      const guestCol = root.querySelector('[data-testid="bk-feed-guest-target"]');
      if (guestCol) {
        guestCol.addEventListener("pointerup", () => {
          if (draggingCake) {
            draggingCake = false;
            completeFeedingCake();
          }
        });
      }
    }

    const giftBtn = root.querySelector('[data-testid="bk-btn-gift-box"]');
    if (giftBtn) {
      giftBtn.addEventListener("pointerdown", () => BAUDIO.sfxBoing());
      giftBtn.addEventListener("click", () => openPinkGiftBox());
    }

    const giftWardrobeBtn = root.querySelector('[data-testid="bk-btn-gift-wardrobe"]');
    if (giftWardrobeBtn) {
      giftWardrobeBtn.addEventListener("click", () => {
        runtime.scene = "wardrobe";
        renderBakery();
      });
    }

    const giftContBtn = root.querySelector('[data-testid="bk-btn-gift-continue"]');
    if (giftContBtn) {
      giftContBtn.addEventListener("click", () => advanceAfterCakeOrRest());
    }

    root.querySelectorAll("[data-wardrobe-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        toggleEquipWardrobeItem(btn.getAttribute("data-wardrobe-id"));
      });
    });

    const wardContBtn = root.querySelector('[data-testid="bk-wardrobe-continue-btn"]');
    if (wardContBtn) {
      wardContBtn.addEventListener("click", () => advanceAfterCakeOrRest());
    }
  }

  // ================= BƯỚC 9: BẢN ĐỒ 5 ĐẢO BÁNH, THỎ KEM BUỒN NGỦ & GÓC PHỤ HUYNH 3 GIÂY =================
  function renderMapScene() {
    const stages = BDATA.buildStagesForChild(save.childName);
    const nextSuggestedId = pickNextLetterId();
    let currentStageMarked = false;

    const islandsHtml = stages
      .map((st) => {
        const hasNext = !currentStageMarked && st.letterIds.includes(nextSuggestedId) && !save.completedLetters.includes(nextSuggestedId);
        if (hasNext) currentStageMarked = true;

        const lettersRow = st.letterIds
          .map((lid) => {
            const l = BDATA.BY_ID[lid];
            const isBaked = save.completedLetters.includes(lid);
            return `
              <button type="button"
                class="bk-map-letter-btn ${isBaked ? "baked-done" : ""}"
                data-interactive="true"
                data-map-letter="${lid}"
                data-testid="bk-map-letter-${lid}"
                aria-label="Làm bánh chữ ${l.lower} - ${l.word}">
                ${isBaked ? `<span class="bk-crown-badge">👑</span>` : ""}
                ${BDATA.renderPrimaryLetterSVG(lid, {
                  size: 62,
                  color: isBaked ? "#D97706" : "#9D174D",
                  strokeWidth: 28
                })}
              </button>
            `;
          })
          .join("");

        return `
          <div class="bk-island-card ${hasNext ? "current-island" : ""}" style="background:${st.bgTint};border-color:${st.accent};" data-island-id="${st.id}">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div style="font-weight:800;font-size:1.18rem;color:#831843;">
                ${st.icon} ${st.name} ${hasNext ? "🌈" : ""}
              </div>
              <span style="font-size:0.9rem;font-weight:800;color:#9D174D;">
                ${st.letterIds.filter((id) => save.completedLetters.includes(id)).length}/${st.letterIds.length} 🧁
              </span>
            </div>
            <div class="bk-island-letters">
              ${lettersRow}
            </div>
          </div>
        `;
      })
      .join("");

    return `
      <div class="bk-panel-scene" data-testid="bakery-map-scene">
        <div class="bk-islands-scroll">
          ${islandsHtml}
        </div>
      </div>
    `;
  }

  function tuckInSleepyBunny() {
    if (runtime.scene !== "sleepy" || runtime.sleepyTuckedIn) return;
    runtime.sleepyTuckedIn = true;
    renderBakery();
    speakBakery(
      "bk_sleepy_goodnight",
      "Cảm ơn con ngoan nhé! Con đứng dậy vươn vai, chớp mắt nghỉ ngơi một lát rồi mình lại làm bánh tiếp nha!",
      () => {
        if (runtime.active && runtime.scene === "sleepy" && runtime.sleepyTuckedIn) {
          BAUDIO.startLullaby();
        }
      },
      false
    );
  }

  function wakeUpBunnyNow() {
    BAUDIO.stopLullaby();
    runtime.cakesInSession = 0;
    runtime.sleepyTuckedIn = false;
    runtime.parentModalOpen = false;
    runtime.scene = "lobby";
    renderBakery();
    speakBakery("bk_wake_up", "Thỏ Kem dậy khỏe re rồi! Mình cùng làm bánh thơm ngon tiếp thôi con ơi!");
  }

  function renderSleepyScene() {
    const tucked = Boolean(runtime.sleepyTuckedIn);
    return `
      <div class="bk-order-scene" data-testid="bakery-sleepy-scene">
        <!-- Giường mây êm ái của Thỏ Kem -->
        <div style="position:relative;display:flex;flex-direction:column;align-items:center;" data-testid="bk-sleepy-bed">
          ${RIG.renderThoKem("sleepy", save.equipped, { width: 196 })}
          ${
            tucked
              ? `<div data-testid="bk-tucked-blanket" style="position:absolute;bottom:14px;width:196px;height:106px;border-radius:36px;background:linear-gradient(180deg,#FFF8E7 0%,#E8D7FF 100%);border:4px solid #A855F7;display:flex;align-items:center;justify-content:center;font-size:2.2rem;box-shadow:0 8px 20px rgba(126,34,206,0.22);">
                   ☁️🌙✨
                 </div>`
              : ""
          }
        </div>

        ${
          !tucked
            ? `<button type="button" class="bk-blanket-btn" data-interactive="true" data-testid="bk-btn-tuck-blanket" aria-label="Đắp chăn mây cho Thỏ Kem ngủ">
                 ☁️🛌
               </button>`
            : `<div style="background:rgba(255,255,255,0.88);border:4px solid #C084FC;border-radius:30px;padding:16px 24px;text-align:center;">
                 <div style="font-size:2.8rem;">🌙💤🎶</div>
               </div>`
        }
      </div>
    `;
  }

  function renderParentModalMarkup() {
    if (!runtime.parentModalOpen) return "";
    const curLimit = String(save.sessionCakeLimit);
    const matrixCells = BDATA.ALPHABET_29.map((l) => {
      const cnt = Number(save.letterCounts[l.id] || 0);
      const isDone = save.completedLetters.includes(l.id);
      return `
        <button type="button" class="bk-matrix-cell ${isDone ? "done" : ""}" data-parent-jump-letter="${l.id}" title="${l.word} (${cnt} lần)" style="cursor:pointer;">
          <div style="font-size:1.15rem;">${save.showUppercasePair ? `${l.upper}${l.lower}` : l.lower}</div>
          <div style="font-size:0.72rem;">${cnt > 0 ? `🧁×${cnt}` : "⚪"}</div>
        </button>
      `;
    }).join("");

    return `
      <div class="bk-parent-modal" data-testid="bk-parent-modal">
        <div class="bk-parent-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h2 style="color:#9D174D;font-size:1.35rem;">👨‍👩‍👧 Góc Cài Đặt Phụ Huynh — Tiệm Bánh Thỏ Kem</h2>
            <button type="button" data-testid="bk-btn-close-parent" style="min-width:80px;min-height:44px;border-radius:12px;border:2px solid #F472B6;background:#FFF8FA;font-weight:800;cursor:pointer;">Đóng ✕</button>
          </div>

          <div class="bk-parent-grid">
            <div class="bk-parent-field">
              <label for="bk-input-child-name"><b>🎀 Cách gọi / Tên của bé:</b></label>
              <input id="bk-input-child-name" data-testid="bk-input-child-name" type="text" maxlength="24" placeholder="Để trống = gọi là 'con'" value="${String(save.childName || "").replace(/"/g, "&quot;")}" />
              <small style="color:#64748B;">Nếu nhập tên (VD: Bảo An), game tự tạo Khay Bánh Tên Bé đầu tiên.</small>
            </div>

            <div class="bk-parent-field">
              <label for="bk-select-cake-limit"><b>⏰ Số bánh mỗi phiên chơi:</b></label>
              <select id="bk-select-cake-limit" data-testid="bk-select-cake-limit">
                <option value="3" ${curLimit === "3" ? "selected" : ""}>3 chiếc bánh / phiên</option>
                <option value="4" ${curLimit === "4" ? "selected" : ""}>4 chiếc bánh / phiên (Mặc định)</option>
                <option value="5" ${curLimit === "5" ? "selected" : ""}>5 chiếc bánh / phiên</option>
                <option value="0" ${curLimit === "0" ? "selected" : ""}>Không giới hạn</option>
              </select>
              <button type="button" data-testid="bk-btn-wake-bunny" style="margin-top:4px;padding:8px 12px;border-radius:10px;border:none;background:#10B981;color:#fff;font-weight:800;cursor:pointer;">
                ☀️ Đánh thức Thỏ Kem dậy ngay
              </button>
            </div>

            <div class="bk-parent-field">
              <label><b>🔤 Chế độ hiển thị chữ cái:</b></label>
              <label style="display:flex;align-items:center;gap:8px;cursor:pointer;margin-top:4px;font-weight:700;">
                <input id="bk-check-upper-pair" data-testid="bk-check-upper-pair" type="checkbox" ${save.showUppercasePair ? "checked" : ""} style="width:20px;height:20px;" />
                Hiển thị song song chữ Hoa – Thường (C c)
              </label>
              <div style="margin-top:8px;font-size:0.9rem;color:#831843;font-weight:700;">
                Đã hoàn thành: ${save.completedLetters.length}/29 chữ • Tủ đồ: ${save.unlockedItems.length}/18 món
              </div>
            </div>
          </div>

          <h3 style="font-size:1rem;color:#831843;margin-top:6px;">📊 Thống kê 29 chữ cái (Bấm vào chữ bất kỳ để cho con làm bánh chữ đó ngay):</h3>
          <div class="bk-parent-matrix">
            ${matrixCells}
          </div>
        </div>
      </div>
    `;
  }

  function bindMapSleepyParentEvents(root) {
    // 1. Nút Phụ huynh góc trên bên phải: PHẢI NHẤN GIỮ LIÊN TỤC ĐỦ 3 GIÂY (3000ms) mới mở khóa!
    const parentBtn = root.querySelector('[data-testid="bk-btn-parent"]');
    if (parentBtn) {
      const cancelHold = () => {
        parentBtn.classList.remove("holding");
        if (runtime.holdTimer) {
          clearTimeout(runtime.holdTimer);
          runtime.holdTimer = null;
        }
      };
      parentBtn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        cancelHold();
        parentBtn.classList.add("holding");
        runtime.holdTimer = setTimeout(() => {
          runtime.holdTimer = null;
          parentBtn.classList.remove("holding");
          BAUDIO.sfxMagicSparkle();
          runtime.parentModalOpen = true;
          renderBakery();
        }, 3000);
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach((evName) => {
        parentBtn.addEventListener(evName, cancelHold);
      });
    }

    // 2. Sự kiện trên Bản đồ 5 Đảo Bánh
    root.querySelectorAll("[data-map-letter]").forEach((btn) => {
      btn.addEventListener("pointerdown", () => BAUDIO.sfxBoing());
      btn.addEventListener("click", () => {
        const lid = btn.getAttribute("data-map-letter");
        startCustomerOrder(lid);
      });
    });

    // 3. Sự kiện chạm / kéo chăn bông đắp cho Thỏ Kem ngủ
    const blanketBtn = root.querySelector('[data-testid="bk-btn-tuck-blanket"]');
    if (blanketBtn) {
      let draggingBlanket = false;
      blanketBtn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        draggingBlanket = true;
        BAUDIO.sfxBoing();
      });
      blanketBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        draggingBlanket = false;
        tuckInSleepyBunny();
      });
      const bed = root.querySelector('[data-testid="bk-sleepy-bed"]');
      if (bed) {
        bed.addEventListener("pointerup", () => {
          if (draggingBlanket) {
            draggingBlanket = false;
            tuckInSleepyBunny();
          }
        });
      }
    }

    // 4. Sự kiện bên trong Modal Góc Phụ Huynh
    const closeParent = root.querySelector('[data-testid="bk-btn-close-parent"]');
    if (closeParent) {
      closeParent.addEventListener("click", () => {
        runtime.parentModalOpen = false;
        renderBakery();
      });
    }

    const nameInput = root.querySelector('[data-testid="bk-input-child-name"]');
    if (nameInput) {
      nameInput.addEventListener("change", () => {
        save.childName = nameInput.value.trim();
        persistSave();
      });
    }

    const limitSelect = root.querySelector('[data-testid="bk-select-cake-limit"]');
    if (limitSelect) {
      limitSelect.addEventListener("change", () => {
        save.sessionCakeLimit = Number(limitSelect.value);
        persistSave();
      });
    }

    const upperCheck = root.querySelector('[data-testid="bk-check-upper-pair"]');
    if (upperCheck) {
      upperCheck.addEventListener("change", () => {
        save.showUppercasePair = Boolean(upperCheck.checked);
        persistSave();
      });
    }

    const wakeBtn = root.querySelector('[data-testid="bk-btn-wake-bunny"]');
    if (wakeBtn) {
      wakeBtn.addEventListener("click", () => wakeUpBunnyNow());
    }

    root.querySelectorAll("[data-parent-jump-letter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lid = btn.getAttribute("data-parent-jump-letter");
        runtime.parentModalOpen = false;
        runtime.cakesInSession = 0;
        BAUDIO.stopLullaby();
        startCustomerOrder(lid);
      });
    });
  }

  function renderJarsScene() {
    const target = BDATA.BY_ID[runtime.currentLetterId];
    const jarsHtml = runtime.jarOptions
      .map((lid) => {
        const jLetter = BDATA.BY_ID[lid];
        const isCorrect = lid === target.id;
        return `
          <button type="button" class="bk-candy-jar-btn"
            data-interactive="true"
            data-jar-id="${lid}"
            data-testid="${isCorrect ? "bk-jar-correct" : `bk-jar-distractor-${lid}`}"
            aria-label="Lọ kẹo chữ ${jLetter.lower}">
            <span class="bk-candy-jar-lid" style="background:${jLetter.frostingColor};"></span>
            ${BDATA.renderPrimaryLetterSVG(lid, {
              size: 82,
              color: "#831843",
              strokeWidth: 28,
              showUpperPair: false
            })}
            ${save.showUppercasePair ? `<span style="font-size:1.05rem;font-weight:800;color:#9D174D;margin-top:-6px;">${jLetter.upper} ${jLetter.lower}</span>` : ""}
          </button>
        `;
      })
      .join("");

    return `
      <div class="bk-jars-oven-scene" data-testid="bakery-jars-scene">
        <!-- Cột trái: Món bánh đang chờ rắc kẹo -->
        <div style="display:flex;flex-direction:column;align-items:center;gap:6px;background:rgba(255,255,255,0.82);padding:12px 16px;border-radius:28px;border:3.5px solid #F9A8D4;">
          ${RIG.renderVocabIcon(target.id, { size: 88 })}
          <div class="bk-order-word-label" style="font-size:1.2rem;">${target.wordHtml}</div>
        </div>

        <!-- Giữa: Kệ 3 Lọ Kẹo Mứt (122x152px, cách nhau 38px) -->
        <div class="bk-jars-shelf" data-testid="bk-jars-shelf">
          ${jarsHtml}
        </div>
      </div>
    `;
  }

  function renderOvenScene() {
    const target = BDATA.BY_ID[runtime.currentLetterId];
    const isDone = Boolean(runtime.ovenDone);
    return `
      <div class="bk-jars-oven-scene" data-testid="bakery-oven-scene">
        <div data-tk-dynamic="1" data-tk-width="172">
          ${RIG.renderThoKem(isDone ? "cheering" : "idle", save.equipped, { width: 172 })}
        </div>

        <div class="bk-pink-oven ${isDone ? "oven-done" : "baking"}" data-testid="bk-pink-oven">
          <div style="display:flex;gap:10px;align-items:center;">
            <span style="width:16px;height:16px;border-radius:50%;background:${isDone ? "#4ADE80" : "#FDE047"};border:2px solid #831843;"></span>
            <span style="font-weight:800;color:#FFF8E7;font-size:1.15rem;">${isDone ? "✨ Ting! Chín rồi!" : "🔥 Đang nướng bánh..."}</span>
          </div>
          <div class="bk-oven-window">
            ${
              isDone
                ? RIG.renderShapedCake(target.id, { size: 138 })
                : BDATA.renderPrimaryLetterSVG(target.id, { size: 96, color: target.frostingColor })
            }
          </div>
          <div style="width:90px;height:10px;border-radius:999px;background:#831843;"></div>
        </div>
      </div>
    `;
  }

  function bindJarsEvents(root) {
    root.querySelectorAll(".bk-candy-jar-btn").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        btn.dataset.pointerHandled = "1";
        onPickCandyJar(btn.getAttribute("data-jar-id"), btn);
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (btn.dataset.pointerHandled === "1") {
          btn.dataset.pointerHandled = "";
          return;
        }
        onPickCandyJar(btn.getAttribute("data-jar-id"), btn);
      });
    });
  }

  function renderTraceScene() {
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    const ts = runtime.traceState || { benchmarks: buildStarBenchmarks(letter), nextStarIdx: 0, totalStars: 1 };

    const groovePaths = letter.baseStrokes
      .map((st) => {
        if (st.isDot) {
          return `<circle cx="${st.points[0][0]}" cy="${st.points[0][1]}" r="18" fill="rgba(146, 64, 14, 0.35)" />`;
        }
        return `<path d="${st.d}" fill="none" stroke="rgba(146, 64, 14, 0.34)" stroke-width="34" stroke-linecap="round" stroke-linejoin="round" />
                <path d="${st.d}" fill="none" stroke="#FFF8E7" stroke-opacity="0.55" stroke-width="8" stroke-dasharray="10 12" stroke-linecap="round" />`;
      })
      .join("");

    const frostingPaths = letter.baseStrokes
      .map((st, sIdx) => {
        if (st.isDot) {
          return `<circle class="bk-frosting-dot" data-stroke-idx="${sIdx}" cx="${st.points[0][0]}" cy="${st.points[0][1]}" r="17" fill="${letter.frostingColor}" stroke="#FFFFFF" stroke-width="4" opacity="0" />`;
        }
        return `<path class="bk-frosting-stroke" data-stroke-idx="${sIdx}" d="${st.d}" fill="none" stroke="${letter.frostingColor}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" />`;
      })
      .join("");

    const starsOverlay = ts.benchmarks
      .map((bm, idx) => {
        const leftPct = ((bm.x / 300) * 100).toFixed(2);
        const topPct = ((bm.y / 340) * 100).toFixed(2);
        const isCurrent = idx === ts.nextStarIdx && !ts.completed;
        const isDone = idx < ts.nextStarIdx || ts.completed;
        const cls = isDone ? "done-star" : isCurrent ? "active-star" : "pending-star";
        return `<button type="button" class="bk-star-hit ${cls}"
          style="left:${leftPct}%;top:${topPct}%;"
          data-star-idx="${idx}"
          ${isCurrent ? 'data-interactive="true" data-testid="bk-trace-star-active"' : 'tabindex="-1"'}>
          <span class="bk-star-visual">${isDone ? "🍓" : "⭐"}</span>
        </button>`;
      })
      .join("");

    return `
      <div class="bk-kitchen-scene" data-testid="bakery-trace-scene">
        <!-- Cột trái: Icon từ khóa nhắc nhớ & cặp chữ Hoa-Thường nếu bật -->
        <div class="bk-trace-vocab-card" style="display:flex;flex-direction:column;align-items:center;gap:8px;background:rgba(255,255,255,0.78);padding:12px 16px;border-radius:28px;border:3px solid #FBCFE8;">
          ${RIG.renderVocabIcon(letter.id, { size: 86 })}
          <div class="bk-order-word-label" style="font-size:1.25rem;">${letter.wordHtml}</div>
          ${save.showUppercasePair ? `<div style="font-weight:800;font-size:1.4rem;color:#9D174D;">${letter.upper} ${letter.lower}</div>` : ""}
        </div>

        <!-- Giữa: Chiếc bánh quy khổng lồ 340x340px bắt kem cảm ứng Tap-or-Drag -->
        <div class="bk-cookie-board" data-testid="bk-cookie-board">
          <svg class="bk-trace-svg" viewBox="0 0 300 340">
            ${groovePaths}
            <g class="bk-frosting-layer">${frostingPaths}</g>
            <g class="bk-sprinkles-layer"></g>
          </svg>
          <div class="bk-stars-layer" style="position:absolute;inset:10px;">
            ${starsOverlay}
          </div>
        </div>

        <!-- Cột phải: Thỏ Kem cổ vũ -->
        <div class="bk-trace-mascot-col" data-tk-dynamic="1" data-tk-width="168">
          ${RIG.renderThoKem(ts.completed ? "cheering" : runtime.isTalking ? "talking" : "idle", save.equipped, { width: 168 })}
        </div>
      </div>
    `;
  }

  // Dùng getTotalLength & getPointAtLength để phun kem + rắc hạt cốm nhiều màu chính xác dọc thân chữ!
  function updateTraceDOM(root) {
    if (!root) return;
    const ts = runtime.traceState;
    if (!ts) return;
    const letter = BDATA.BY_ID[ts.letterId];
    const board = root.querySelector('[data-testid="bk-cookie-board"]');
    if (!board) return;

    // Tính tiến độ lấp đầy của từng nét (0..1)
    const strokeProgress = letter.baseStrokes.map(() => 0);
    for (let i = 0; i < ts.nextStarIdx; i++) {
      const bm = ts.benchmarks[i];
      if (bm) {
        strokeProgress[bm.strokeIdx] = Math.max(strokeProgress[bm.strokeIdx], bm.ratio);
      }
    }

    const sprinkleColors = ["#FEF08A", "#60A5FA", "#34D399", "#FFFFFF", "#E879F9"];
    let sprinklesMarkup = "";

    board.querySelectorAll(".bk-frosting-stroke").forEach((pathEl) => {
      const sIdx = Number(pathEl.getAttribute("data-stroke-idx") || 0);
      const prog = strokeProgress[sIdx] || 0;
      let totalLen = 260;
      try {
        if (typeof pathEl.getTotalLength === "function") {
          totalLen = pathEl.getTotalLength();
        }
      } catch (_) {}
      pathEl.style.strokeDasharray = `${totalLen}`;
      pathEl.style.strokeDashoffset = `${Math.max(0, totalLen * (1 - prog))}`;

      if (prog > 0 && typeof pathEl.getPointAtLength === "function") {
        const count = Math.max(2, Math.floor((totalLen * prog) / 26));
        for (let k = 1; k <= count; k++) {
          const dist = (totalLen * prog * k) / (count + 1);
          const pt = pathEl.getPointAtLength(dist);
          const col = sprinkleColors[(sIdx * 7 + k) % sprinkleColors.length];
          const ang = ((k * 47 + sIdx * 31) % 180) - 90;
          sprinklesMarkup += `<rect x="${(pt.x - 4).toFixed(1)}" y="${(pt.y - 2).toFixed(1)}" width="8" height="4" rx="2" fill="${col}" transform="rotate(${ang} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)})" />`;
        }
      }
    });

    board.querySelectorAll(".bk-frosting-dot").forEach((dotEl) => {
      const sIdx = Number(dotEl.getAttribute("data-stroke-idx") || 0);
      dotEl.setAttribute("opacity", (strokeProgress[sIdx] || 0) > 0 ? "1" : "0");
    });

    const spLayer = board.querySelector(".bk-sprinkles-layer");
    if (spLayer) spLayer.innerHTML = sprinklesMarkup;

    board.querySelectorAll(".bk-star-hit").forEach((btn) => {
      const idx = Number(btn.getAttribute("data-star-idx"));
      const isDone = idx < ts.nextStarIdx || ts.completed;
      const isCurrent = idx === ts.nextStarIdx && !ts.completed;
      btn.classList.toggle("done-star", isDone);
      btn.classList.toggle("active-star", isCurrent);
      if (isCurrent) {
        btn.setAttribute("data-interactive", "true");
        btn.setAttribute("data-testid", "bk-trace-star-active");
      } else {
        btn.removeAttribute("data-interactive");
        btn.removeAttribute("data-testid");
      }
      const vis = btn.querySelector(".bk-star-visual");
      if (vis) vis.textContent = isDone ? "🍓" : "⭐";
    });
  }

  function bindTraceEvents(root) {
    const board = root.querySelector('[data-testid="bk-cookie-board"]');
    if (!board) return;
    updateTraceDOM(root);

    // 1. Hỗ trợ Chạm ngay tại onPointerDown (hoặc Click đơn) trực tiếp lên ngôi sao đang sáng
    board.querySelectorAll(".bk-star-hit").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        if (!runtime.traceState) return;
        runtime.traceState.isDragging = true;
        const idx = Number(btn.getAttribute("data-star-idx"));
        if (idx === runtime.traceState.nextStarIdx) {
          btn.dataset.justTapped = "1";
          advanceTraceStar(root);
        }
      });
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (btn.dataset.justTapped === "1") {
          btn.dataset.justTapped = "";
          return;
        }
        const idx = Number(btn.getAttribute("data-star-idx"));
        if (runtime.traceState && idx === runtime.traceState.nextStarIdx) {
          advanceTraceStar(root);
        }
      });
    });

    // 2. Hỗ trợ Kéo mượt ngón tay / chuột qua ngôi sao đang sáng trên mặt bánh
    const checkPointerNearActiveStar = (ev) => {
      const ts = runtime.traceState;
      if (!ts || ts.completed || !ts.isDragging) return;
      const svg = board.querySelector(".bk-trace-svg");
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const sx = ((ev.clientX - rect.left) / rect.width) * 300;
      const sy = ((ev.clientY - rect.top) / rect.height) * 340;
      const targetBm = ts.benchmarks[ts.nextStarIdx];
      if (!targetBm) return;
      if (Math.hypot(sx - targetBm.x, sy - targetBm.y) <= 52) {
        advanceTraceStar(root);
      }
    };

    board.addEventListener("pointerdown", (ev) => {
      if (!runtime.traceState) return;
      runtime.traceState.isDragging = true;
      checkPointerNearActiveStar(ev);
    });
    board.addEventListener("pointermove", checkPointerNearActiveStar);
    window.addEventListener(
      "pointerup",
      () => {
        if (runtime.traceState) runtime.traceState.isDragging = false;
      },
      { once: false }
    );
  }

  // ================= DỰNG GIAO DIỆN CHUNG & CÁC MÀN CHƠI =================
  function renderCommonCornerHUD() {
    const showBackToLobby = runtime.scene !== "lobby" && runtime.scene !== "preview";
    return `
      <button type="button" class="bk-corner-btn bk-btn-home" data-interactive="true" data-testid="bk-btn-home" aria-label="Về trang chọn game">
        ${showBackToLobby ? "🏪" : "🏠"}
      </button>
      <button type="button" class="bk-corner-btn bk-btn-speaker" data-interactive="true" data-testid="bk-btn-speaker" aria-label="Nghe đọc lại">
        🔊
      </button>
      <button type="button" class="bk-corner-btn bk-btn-parent-hold" data-interactive="true" data-testid="bk-btn-parent" aria-label="Cài đặt Phụ huynh (Nhấn giữ 3 giây)">
        <span class="bk-hold-ring"></span>
        ⚙️
      </button>
    `;
  }

  function renderLobbyScene() {
    const doneCount = save.completedLetters.length;
    const itemCount = save.unlockedItems.length;
    return `
      <div class="bk-lobby-scene" data-testid="bakery-lobby">
        <div class="bk-awning-top"></div>

        <!-- Cột trái: Thỏ Kem đứng quầy vẫy tay chào -->
        <div class="bk-lobby-mascot-col">
          <div data-tk-dynamic="1" data-tk-width="195">
            ${RIG.renderThoKem(runtime.isTalking ? "talking" : "idle", save.equipped, { width: 195 })}
          </div>
          <div class="bk-counter-table">
            <span>🧁</span><span>🍓</span><span>🍪</span>
          </div>
          <div class="bk-counter-decor-wrap">
            ${RIG.renderCounterDecor(save.equipped.decor, 76)}
          </div>
        </div>

        <!-- Giữa: Nút Chơi Ngay hình chiếc Bánh Dâu Khổng Lồ (164x164px) Zero-Text UI -->
        <button type="button" class="bk-giant-play-cake" data-interactive="true" data-testid="bk-btn-play-cake" aria-label="Làm bánh ngay">
          ${RIG.renderShapedCake("d", { size: 138 })}
        </button>

        <!-- Cột phải: Nút Tủ Đồ Váy Áo & Nút Bản Đồ Đảo Bánh Khinh Khí Cầu -->
        <div class="bk-lobby-side-navs">
          <button type="button" class="bk-round-nav-btn" data-interactive="true" data-testid="bk-btn-open-wardrobe" aria-label="Tủ váy áo Thỏ Kem">
            👗
            <span class="bk-nav-count-pill">✨ ${itemCount}/18</span>
          </button>
          <button type="button" class="bk-round-nav-btn mint-btn" data-interactive="true" data-testid="bk-btn-open-map" aria-label="Bản đồ 5 Đảo Bánh">
            🎈
            <span class="bk-nav-count-pill">👑 ${doneCount}/29</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderOrderScene() {
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    const guest = getCurrentGuest();
    return `
      <div class="bk-order-scene" data-testid="bakery-order-scene">
        <!-- Khách thú bước vào quầy xoa bụng gọi món -->
        <div class="bk-guest-col">
          ${RIG.renderGuest(guest.id, "hungry", { width: 162 })}
        </div>

        <!-- Bong bóng gọi món khổng lồ: Chạm 1 lần để sang bàn nhào bột bắt kem! -->
        <button type="button" class="bk-order-bubble" data-interactive="true" data-testid="bk-order-bubble" aria-label="Nhận đơn bánh ${letter.word}">
          <div class="bk-order-bubble-row">
            ${RIG.renderVocabIcon(letter.id, { size: 102 })}
            <div class="bk-order-letter-bounce">
              ${BDATA.renderPrimaryLetterSVG(letter.id, {
                size: 98,
                color: "#DB2777",
                showUpperPair: save.showUppercasePair
              })}
            </div>
          </div>
          <div class="bk-order-word-label">${letter.wordHtml}</div>
        </button>

        <!-- Thỏ Kem lắng nghe ở quầy -->
        <div data-tk-dynamic="1" data-tk-width="172">
          ${RIG.renderThoKem(runtime.isTalking ? "talking" : "cheering", save.equipped, { width: 172 })}
        </div>
      </div>
    `;
  }

  function renderArtPreviewGallery() {
    const guestsHtml = RIG.GUESTS.map((g) => `<div>${RIG.renderGuest(g.id, "hungry", { width: 110 })}${RIG.renderGuest(g.id, "munching", { width: 110 })}</div>`).join("");
    const iconsHtml = BDATA.ALPHABET_29.map(
      (l) => `<div style="background:#fff;border:2px solid #F9A8D4;border-radius:16px;padding:6px;text-align:center;">
        ${RIG.renderVocabIcon(l.id, { size: 74 })}
        <div style="font-weight:800;color:#9D174D;">${l.lower} — ${l.word}</div>
      </div>`
    ).join("");
    return `
      <div class="bk-islands-scroll" data-testid="bakery-art-preview" style="padding:14px 96px;">
        <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;background:#fff;padding:10px;border-radius:20px;">
          ${["idle", "talking", "cheering", "hugging", "sleepy"].map((m) => RIG.renderThoKem(m, { hat: "hat_crown", dress: "dress_strawberry", bow: "bow_fairy_wings", wand: "wand_star" }, { width: 115 })).join("")}
          ${guestsHtml}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px;">
          ${iconsHtml}
        </div>
      </div>
    `;
  }

  function renderBakery() {
    const root = document.getElementById("screen-bakery");
    if (!root) return;
    root.classList.toggle("bk-sunset-mode", runtime.scene === "sleepy");

    let bodyHtml = "";
    if (runtime.scene === "preview") {
      bodyHtml = renderArtPreviewGallery();
    } else if (runtime.scene === "order") {
      bodyHtml = renderOrderScene();
    } else if (runtime.scene === "trace") {
      bodyHtml = renderTraceScene();
    } else if (runtime.scene === "magic") {
      bodyHtml = renderMagicScene();
    } else if (runtime.scene === "jars") {
      bodyHtml = renderJarsScene();
    } else if (runtime.scene === "oven") {
      bodyHtml = renderOvenScene();
    } else if (runtime.scene === "feed") {
      bodyHtml = renderFeedScene();
    } else if (runtime.scene === "gift") {
      bodyHtml = renderGiftScene();
    } else if (runtime.scene === "wardrobe") {
      bodyHtml = renderWardrobeScene();
    } else if (runtime.scene === "map") {
      bodyHtml = renderMapScene();
    } else if (runtime.scene === "sleepy") {
      bodyHtml = renderSleepyScene();
    } else {
      bodyHtml = renderLobbyScene();
    }

    root.innerHTML = `
      <div class="bk-stage-shell" data-scene="${runtime.scene}">
        ${renderCommonCornerHUD()}
        ${bodyHtml}
        ${renderParentModalMarkup()}
      </div>
    `;

    bindBakeryEvents(root);
    bindMapSleepyParentEvents(root);
    if (runtime.scene === "trace") {
      bindTraceEvents(root);
    } else if (runtime.scene === "magic") {
      bindMagicEvents(root);
    } else if (runtime.scene === "jars") {
      bindJarsEvents(root);
    } else if (runtime.scene === "feed" || runtime.scene === "gift" || runtime.scene === "wardrobe") {
      bindFeedGiftWardrobeEvents(root);
    }
  }

  function bindBakeryEvents(root) {
    const homeBtn = root.querySelector('[data-testid="bk-btn-home"]');
    if (homeBtn) {
      homeBtn.addEventListener("pointerdown", () => BAUDIO.sfxBoing());
      homeBtn.addEventListener("click", () => {
        if (runtime.scene !== "lobby" && runtime.scene !== "preview") {
          clearPendingTimer();
          runtime.scene = "lobby";
          renderBakery();
        } else {
          exitToMainHub();
        }
      });
    }

    const speakerBtn = root.querySelector('[data-testid="bk-btn-speaker"]');
    if (speakerBtn) {
      speakerBtn.addEventListener("pointerdown", () => BAUDIO.sfxBoing());
      speakerBtn.addEventListener("click", () => {
        BAUDIO.replayLastVoice();
      });
    }

    const playCakeBtn = root.querySelector('[data-testid="bk-btn-play-cake"]');
    if (playCakeBtn) {
      playCakeBtn.addEventListener("pointerdown", () => BAUDIO.sfxBoing());
      playCakeBtn.addEventListener("click", () => {
        startCustomerOrder();
      });
    }

    const orderBubble = root.querySelector('[data-testid="bk-order-bubble"]');
    if (orderBubble) {
      orderBubble.addEventListener("pointerdown", () => {
        orderBubble.dataset.tapped = "1";
        BAUDIO.sfxMagicSparkle();
        startFrostingTrace();
      });
      orderBubble.addEventListener("click", () => {
        if (orderBubble.dataset.tapped === "1") {
          orderBubble.dataset.tapped = "";
          return;
        }
        BAUDIO.sfxMagicSparkle();
        startFrostingTrace();
      });
    }

    const wardrobeBtn = root.querySelector('[data-testid="bk-btn-open-wardrobe"]');
    if (wardrobeBtn) {
      wardrobeBtn.addEventListener("pointerdown", () => BAUDIO.sfxBoing());
      wardrobeBtn.addEventListener("click", () => {
        runtime.scene = "wardrobe";
        renderBakery();
      });
    }

    const mapBtn = root.querySelector('[data-testid="bk-btn-open-map"]');
    if (mapBtn) {
      mapBtn.addEventListener("pointerdown", () => BAUDIO.sfxBoing());
      mapBtn.addEventListener("click", () => {
        runtime.scene = "map";
        renderBakery();
      });
    }
  }

  // Hỗ trợ mở thẳng chế độ ?preview=art để kiểm tra nhân vật & 29 icon SVG
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("DOMContentLoaded", () => {
      try {
        const params = new URLSearchParams(window.location.search);
        if (params.get("preview") === "art" || params.get("preview") === "bakery-art") {
          setTimeout(() => openBakery("preview"), 60);
        }
      } catch (_) {}
    });
  }

  return {
    STORAGE_KEY,
    getSave: () => save,
    getRuntime: () => runtime,
    createFeaturedCardElement,
    openBakery,
    onLeaveBakery,
    startCustomerOrder,
    startFrostingTrace,
    unlockNextWardrobeItem,
    resetBakerySave
  };
})();
