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

  // Chuyển từ Pha 1 sang Pha 2a (sẽ mở rộng chi tiết ở b05 -> b09)
  function startFrostingTrace() {
    clearPendingTimer();
    const letter = BDATA.BY_ID[runtime.currentLetterId];
    runtime.traceState = {
      letterId: letter.id,
      nextStarIdx: 0,
      totalStars: letter.guidePoints.length,
      completed: false
    };
    runtime.scene = "trace";
    renderBakery();
    speakBakery(
      "bk_trace_guide",
      "Con chạm hoặc kéo tay theo ngôi sao sáng để bắt kem thật xinh lên bánh nhé!"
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
    } else {
      bodyHtml = renderLobbyScene();
    }

    root.innerHTML = `
      <div class="bk-stage-shell" data-scene="${runtime.scene}">
        ${renderCommonCornerHUD()}
        ${bodyHtml}
      </div>
    `;

    bindBakeryEvents(root);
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
  if (typeof window !== "undefined") {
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
    resetBakerySave
  };
})();
