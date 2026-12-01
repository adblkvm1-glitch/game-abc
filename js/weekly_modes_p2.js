// Các Phiên Bản Trò Chơi Tuần 7 -> Tuần 10 (100% Biểu tượng hình ảnh trực quan + Bàn tay 👆 cho bé chưa biết đọc!)

window.WEEKLY_MODES_P2 = (function () {
  const DATA = window.GAME_DATA;
  const AUDIO = window.GAME_AUDIO;

  function makeOptions(targetId, count = 3) {
    const target = DATA.LETTER_MAP[targetId];
    const distractors = [];
    const conf = [...target.confusables].sort(() => Math.random() - 0.5);
    for (const cid of conf) {
      if (distractors.length < count - 1 && cid !== targetId) distractors.push(cid);
    }
    while (distractors.length < count - 1) {
      const r = DATA.LETTERS[Math.floor(Math.random() * DATA.LETTERS.length)].id;
      if (r !== targetId && !distractors.includes(r)) distractors.push(r);
    }
    return [targetId, ...distractors].sort(() => Math.random() - 0.5);
  }

  function showFingerOnRight(container, selector) {
    const el = container.querySelector(selector);
    if (el && !el.querySelector(".finger-guide")) {
      el.classList.add("hint-target");
      el.insertAdjacentHTML("beforeend", `<span class="finger-guide">👆</span>`);
    }
  }

  // =========================================================================
  // 🃏 TUẦN 7: LẬT THẺ TRÍ NHỚ (CHỈ DÙNG HÌNH & CHỮ CÁI TO RÕ, 0% CHỮ MÔ TẢ!)
  // =========================================================================
  function renderWeek7Memory(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    const chosen = makeOptions(targetId, 3);
    const deck = [];

    chosen.forEach((lid) => {
      const l = DATA.LETTER_MAP[lid];
      deck.push({ pairId: lid, display: l.lower, sub: "" });
      deck.push({ pairId: lid, display: l.upper, sub: l.emoji });
    });
    deck.sort(() => Math.random() - 0.5);

    let flipped = [];
    let matched = [];
    let busy = false;

    function draw() {
      const firstHiddenIdx = deck.findIndex((c) => !matched.includes(c.pairId));
      board.innerHTML = `
        <div class="catch-arena">
          <button class="icon-prompt-pill" id="mem-replay">
            <span>🔊</span><span>🃏✨</span>
          </button>

          <div class="memory-grid">
            ${deck
              .map((card, idx) => {
                const isM = matched.includes(card.pairId);
                const isR = isM || flipped.includes(idx);
                return `
                <button class="mem-card ${isR ? "revealed" : ""} ${isM ? "matched" : ""}" data-idx="${idx}" style="position:relative;">
                  ${isR ? `<span>${card.display}</span><small style="font-size:1.5rem;">${card.sub}</small>` : `<span>❓</span>`}
                  ${flipped.length === 0 && matched.length === 0 && idx === firstHiddenIdx ? `<span class="finger-guide">👆</span>` : ""}
                </button>
              `;
              })
              .join("")}
          </div>
        </div>
      `;

      document.getElementById("mem-replay").addEventListener("click", () => AUDIO.playLetterIntro(targetId));

      board.querySelectorAll(".mem-card").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.idx);
          const card = deck[idx];
          if (busy || flipped.includes(idx) || matched.includes(card.pairId)) return;

          AUDIO.sfxPop();
          AUDIO.playLetterShort(card.pairId);
          flipped.push(idx);
          draw();

          if (flipped.length === 2) {
            busy = true;
            const c1 = deck[flipped[0]];
            const c2 = deck[flipped[1]];
            if (c1.pairId === c2.pairId) {
              matched.push(c1.pairId);
              flipped = [];
              onRecordResult(c1.pairId, true, null);
              onAddStars(1);
              AUDIO.sfxWin();
              onBurstConfetti(30);
              draw();
              setTimeout(() => {
                busy = false;
                if (matched.length >= 3) onStepDone();
              }, 550);
            } else {
              setTimeout(() => {
                flipped = [];
                busy = false;
                draw();
              }, 800);
            }
          }
        });
      });
    }

    draw();
    AUDIO.playLetterIntro(targetId);
  }

  // =========================================================================
  // 🏎️ TUẦN 8: ĐUA XE HAI LÀN (TRỰC QUAN BẰNG HÌNH XE & CỜ ĐÍCH 🏁)
  // =========================================================================
  function renderWeek8Race2P(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    let vsDad = false;
    let dungSteps = 0;
    let rivalSteps = 0;
    const goal = 3;
    let options = makeOptions(targetId, 3);
    let over = false;

    function dadKey(e) {
      if (!vsDad || over) return;
      if (["Digit1", "Digit2", "Digit3", "Numpad1", "Numpad2", "Numpad3"].includes(e.code)) {
        const idx = Number(e.code.slice(-1)) - 1;
        if (options[idx] === targetId) {
          rivalSteps = Math.min(goal - 1, rivalSteps + 1);
          AUDIO.sfxPop();
          draw();
        }
      }
    }
    window.addEventListener("keydown", dadKey);

    function finish() {
      over = true;
      window.removeEventListener("keydown", dadKey);
      onAddStars(2);
      AUDIO.sfxWin();
      onBurstConfetti(45);
      AUDIO.playRandomPraise(() => onStepDone());
    }

    function draw() {
      options = makeOptions(targetId, 3);
      const dungPct = 6 + (dungSteps / goal) * 80;
      const rivalPct = 6 + (rivalSteps / goal) * 80;

      board.innerHTML = `
        <div class="catch-arena" style="gap:12px;">
          <div style="display:flex;gap:12px;align-items:center;">
            <button class="icon-prompt-pill" id="race-replay" style="margin-bottom:0;">
              <span>🔊</span><span>🏎️🏁</span>
            </button>
            <button id="toggle-vs-mode" class="sub-pill" title="Chế độ Bố chơi cùng Dũng (Bố bấm phím 1-2-3)">
              ${vsDad ? "👨‍👦 1-2-3" : "🤖 / 👨‍👦"}
            </button>
          </div>

          <div class="race2p-tracks">
            <div class="race-lane">
              <div class="lane-car" style="left:${rivalPct}%;">${vsDad ? "🚓" : "🤖"}</div>
            </div>
            <div class="race-lane" style="background:#475569;">
              <div class="lane-car" style="left:${dungPct}%;">🚒💨</div>
            </div>
          </div>

          <div class="bubbles-row">
            ${options
              .map(
                (oid, idx) => `
              <button class="letter-bubble" data-oid="${oid}">
                ${vsDad ? `<small style="font-family:var(--font-ui);font-size:0.85rem;color:#94A3B8;position:absolute;top:8px;left:14px;">${idx + 1}</small>` : ""}
                <span>${DATA.LETTER_MAP[oid].lower}</span>
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      `;

      document.getElementById("race-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));
      document.getElementById("toggle-vs-mode").addEventListener("click", () => {
        vsDad = !vsDad;
        draw();
      });

      board.querySelectorAll(".letter-bubble").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (over) return;
          const oid = btn.dataset.oid;
          if (oid === targetId) {
            dungSteps += 1;
            onRecordResult(targetId, true, null);
            AUDIO.sfxStar(dungSteps * 2);
            if (dungSteps >= goal) {
              draw();
              finish();
            } else {
              draw();
              AUDIO.playLetterShort(targetId);
            }
          } else {
            onRecordResult(targetId, false, oid);
            AUDIO.sfxGentleNudge();
            btn.classList.add("wrong-wiggle");
            showFingerOnRight(board, `[data-oid="${targetId}"]`);
            AUDIO.playLetterWrong(oid);
          }
        });
      });
    }

    draw();
    AUDIO.playLetterFind(targetId);
  }

  // =========================================================================
  // 🔍 TUẦN 9: GHÉP MẢNH CHỮ VÀO TỪ (CÓ BÓNG MỜ CHỮ GỢI Ý CHO BÉ CHƯA BIẾT ĐỌC!)
  // =========================================================================
  function renderWeek9WordFill(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    const puz = DATA.WORD_PUZZLE_BY_ID[targetId] || DATA.WORD_PUZZLES[0];
    const target = DATA.LETTER_MAP[targetId];
    const options = makeOptions(targetId, 3);
    let firstTry = true;
    let solved = false;

    // Hiển thị bóng mờ nhạt của chữ cái bị khuyết trong ô vàng để bé 4 tuổi chưa biết đọc vẫn đối chiếu hình dáng chữ được!
    board.innerHTML = `
      <div class="catch-arena">
        <button class="icon-prompt-pill" id="wf-replay">
          <span>🔊</span><span>🧩</span>
        </button>

        <div class="speak-focus-card" id="wf-card">
          <div style="font-size:5.8rem;">${puz.emoji}</div>
          <div style="font-family:var(--font-literacy);font-size:4.2rem;font-weight:700;color:#94A3B8;">
            ${puz.prefix}<span id="missing-slot" style="display:inline-block;min-width:78px;padding:0 12px;border:4px dashed #EA580C;border-radius:18px;background:#FFF;color:rgba(234,88,12,0.22);text-align:center;">${target.lower}</span>${puz.suffix}
          </div>
        </div>

        <div class="bubbles-row">
          ${options
            .map(
              (oid) => `
            <button class="letter-bubble" data-oid="${oid}">
              <span>${DATA.LETTER_MAP[oid].lower}</span>
            </button>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("wf-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));
    document.getElementById("wf-card").addEventListener("click", () => AUDIO.playLetterIntro(targetId));

    board.querySelectorAll(".letter-bubble").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (solved) return;
        const oid = btn.dataset.oid;
        if (oid === targetId) {
          solved = true;
          const slot = document.getElementById("missing-slot");
          slot.textContent = target.lower;
          slot.style.borderStyle = "solid";
          slot.style.borderColor = "#16A34A";
          slot.style.background = "#DCFCE7";
          slot.style.color = "#DC2626";

          onRecordResult(targetId, firstTry, null);
          onAddStars(2);
          AUDIO.sfxWin();
          onBurstConfetti(45);
          AUDIO.playLetterIntro(targetId, () => onStepDone());
        } else {
          firstTry = false;
          onRecordResult(targetId, false, oid);
          AUDIO.sfxGentleNudge();
          btn.classList.add("wrong-wiggle");
          showFingerOnRight(board, `[data-oid="${targetId}"]`);
          AUDIO.playLetterWrong(oid);
        }
      });
    });

    AUDIO.playLetterFind(targetId);
  }

  // =========================================================================
  // 👑 TUẦN 10: THỬ THÁCH CHỮ THƯỜNG & CHỮ IN HOA (HIỂN THỊ KHIÊN ❤️❤️ TRỰC QUAN)
  // =========================================================================
  function renderWeek10BossFinale(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    let step = 1;

    function renderShield() {
      let firstTry = true;
      let locked = false;
      const askUpper = step === 2;
      const options = makeOptions(targetId, 4);
      const shieldHearts = step === 1 ? "❤️❤️" : "❤️🖤";

      board.innerHTML = `
        <div class="catch-arena">
          <button class="icon-prompt-pill" id="boss-replay">
            <span>🔊</span><span>👾 ${shieldHearts}</span>
          </button>

          <div class="bubbles-row">
            ${options
              .map((oid) => {
                const l = DATA.LETTER_MAP[oid];
                return `
                <button class="letter-bubble" data-oid="${oid}">
                  <span>${askUpper ? l.upper : l.lower}</span>
                </button>
              `;
              })
              .join("")}
          </div>
        </div>
      `;

      document.getElementById("boss-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));

      board.querySelectorAll(".letter-bubble").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (locked) return;
          const oid = btn.dataset.oid;
          if (oid === targetId) {
            locked = true;
            btn.classList.add("correct-pop");
            onRecordResult(targetId, firstTry, null);
            onAddStars(2);
            AUDIO.sfxWin();
            onBurstConfetti(40);
            AUDIO.playRandomPraise(() => {
              if (step === 1) {
                step = 2;
                renderShield();
              } else {
                onStepDone();
              }
            });
          } else {
            firstTry = false;
            onRecordResult(targetId, false, oid);
            AUDIO.sfxGentleNudge();
            btn.classList.add("wrong-wiggle");
            showFingerOnRight(board, `[data-oid="${targetId}"]`);
            AUDIO.playLetterWrong(oid);
          }
        });
      });

      AUDIO.playLetterFind(targetId);
    }

    renderShield();
  }

  return {
    renderWeek7Memory,
    renderWeek8Race2P,
    renderWeek9WordFill,
    renderWeek10BossFinale
  };
})();
