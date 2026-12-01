// Các Phiên Bản Trò Chơi Tuần 2 -> Tuần 6 (100% Biểu tượng hình ảnh trực quan + Bàn tay 👆 cho bé chưa biết đọc!)

window.WEEKLY_MODES_P1 = (function () {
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
      el.style.borderColor = "#22C55E";
      el.insertAdjacentHTML("beforeend", `<span class="finger-guide">👆</span>`);
    }
  }

  // =========================================================================
  // 🔥 TUẦN 2: VÒI RỒNG CỨU HỎA (KHÔNG DÙNG CHỮ MỆNH LỆNH, CHỈ DÙNG 🔊 + 🚒💦🔥)
  // =========================================================================
  function renderWeek2Firehose(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    let round = 1;
    const totalRounds = 2;

    function playRound() {
      let firstTry = true;
      let locked = false;
      const options = makeOptions(targetId, 4);

      board.innerHTML = `
        <div class="catch-arena">
          <button class="icon-prompt-pill" id="fh-replay">
            <span>🔊</span><span>🚒💦</span>
          </button>

          <div class="fire-building">
            ${options
              .map(
                (oid, idx) => `
              <div class="fire-window burning" data-oid="${oid}" data-widx="${idx}">
                <div style="font-size:1.8rem;position:absolute;top:8px;right:10px;" id="pet-${idx}">🔥</div>
                <div class="fire-char">${DATA.LETTER_MAP[oid].lower}</div>
              </div>
            `
              )
              .join("")}
          </div>

          <svg viewBox="0 0 920 88" style="width:100%;max-width:920px;height:82px;overflow:visible;">
            <path id="water-beam" d="" fill="none" stroke="#38BDF8" stroke-width="16" stroke-linecap="round" stroke-dasharray="18 10" opacity="0"/>
            <g transform="translate(415, 12)">
              <rect x="0" y="18" width="90" height="44" rx="10" fill="#EF4444" stroke="#991B1B" stroke-width="3"/>
              <text x="45" y="48" text-anchor="middle" font-size="26">🚒💦</text>
            </g>
          </svg>
        </div>
      `;

      document.getElementById("fh-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));

      board.querySelectorAll(".fire-window").forEach((winEl) => {
        winEl.addEventListener("click", () => {
          if (locked) return;
          const oid = winEl.dataset.oid;
          const widx = Number(winEl.dataset.widx);
          const targetX = 120 + widx * 225;
          const beam = document.getElementById("water-beam");
          beam.setAttribute("d", `M 460 18 Q 460 -45 ${targetX} -95`);
          beam.setAttribute("opacity", "1");

          if (oid === targetId) {
            locked = true;
            winEl.classList.remove("burning");
            winEl.classList.add("doused");
            document.getElementById(`pet-${widx}`).textContent = "🐶";
            onRecordResult(targetId, firstTry, null);
            onAddStars(1);
            AUDIO.sfxWin();
            onBurstConfetti(35);

            AUDIO.playRandomPraise(() => {
              if (round < totalRounds) {
                round += 1;
                playRound();
              } else {
                onStepDone();
              }
            });
          } else {
            locked = true;
            firstTry = false;
            onRecordResult(targetId, false, oid);
            AUDIO.sfxGentleNudge();
            winEl.classList.add("wrong-wiggle");
            showFingerOnRight(board, `[data-oid="${targetId}"]`);
            AUDIO.playLetterWrong(oid);
            setTimeout(() => {
              beam.setAttribute("opacity", "0");
              winEl.classList.remove("wrong-wiggle");
              locked = false;
            }, 750);
          }
        });
      });

      AUDIO.playLetterFind(targetId);
    }

    playRound();
  }

  // =========================================================================
  // 🥚 TUẦN 3: ẤP TRỨNG KHỦNG LONG (CÓ BÚA GÕ + BÀN TAY 👆 + TỰ CHUYỂN MÀN!)
  // =========================================================================
  function renderWeek3DinoEgg(ctx) {
    const { board, targetId, state, onSaveState, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    const target = DATA.LETTER_MAP[targetId];
    let firstTry = true;
    const options = makeOptions(targetId, 3);

    board.innerHTML = `
      <div class="catch-arena">
        <button class="icon-prompt-pill" id="egg-replay">
          <span>🔊</span><span>🦖🥚</span>
        </button>

        <div class="eggs-nest">
          ${options
            .map(
              (oid) => `
            <button class="dino-egg-btn" data-oid="${oid}">
              <span>${DATA.LETTER_MAP[oid].lower}</span>
            </button>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("egg-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));

    board.querySelectorAll(".dino-egg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const oid = btn.dataset.oid;
        if (oid !== targetId) {
          firstTry = false;
          onRecordResult(targetId, false, oid);
          AUDIO.sfxGentleNudge();
          btn.classList.add("wrong-wiggle");
          showFingerOnRight(board, `[data-oid="${targetId}"]`);
          AUDIO.playLetterWrong(oid);
          setTimeout(() => btn.classList.remove("wrong-wiggle"), 550);
          return;
        }

        onRecordResult(targetId, firstTry, null);
        AUDIO.sfxPop();
        crackBigEgg();
      });
    });

    function crackBigEgg() {
      let taps = 0;
      const needed = 3;
      let advanced = false;
      if (!state.hatchedDinos) state.hatchedDinos = [];
      const unhatched = DATA.BABY_DINOS.filter((d) => !state.hatchedDinos.includes(d.id));
      const baby = unhatched.length > 0 ? unhatched[0] : DATA.BABY_DINOS[Math.floor(Math.random() * DATA.BABY_DINOS.length)];

      function finishEgg() {
        if (advanced) return;
        advanced = true;
        onStepDone();
      }

      function drawCrack() {
        const dots = [0, 1, 2].map((i) => (i < taps ? "🟢" : "⚪")).join(" ");
        board.innerHTML = `
          <div class="catch-arena">
            <div style="font-size:1.8rem;">${dots}</div>
            <button class="dino-egg-btn" id="big-crack-egg" style="width:250px;height:295px;font-size:6.8rem;background:#DCFCE7;border-color:#16A34A;">
              <span style="font-size:1.8rem;position:absolute;top:18px;">${"⚡".repeat(taps)}🥚</span>
              <span style="margin-top:18px;">${target.lower}</span>
              <span class="finger-guide" style="font-size:2.8rem;">🔨👆</span>
            </button>
          </div>
        `;

        document.getElementById("big-crack-egg").addEventListener("click", () => {
          taps += 1;
          AUDIO.sfxStar(taps * 2);
          if (taps >= needed) {
            if (!state.hatchedDinos.includes(baby.id)) state.hatchedDinos.push(baby.id);
            onAddStars(2);
            onSaveState();
            onBurstConfetti(55);
            AUDIO.sfxWin();

            board.innerHTML = `
              <div class="catch-arena">
                <div style="font-size:6.4rem;">${baby.emoji}</div>
                <div style="font-family:var(--font-literacy);font-size:3.2rem;font-weight:700;color:#DC2626;">
                  ${target.lower} ${target.emoji}
                </div>
                <button id="btn-egg-done" class="giant-next-arrow">➡️<span class="finger-guide">👆</span></button>
              </div>
            `;
            document.getElementById("btn-egg-done").addEventListener("click", finishEgg);
            AUDIO.playLetterIntro(targetId, () => setTimeout(finishEgg, 550));
          } else {
            AUDIO.playLetterShort(targetId);
            drawCrack();
          }
        });
      }

      drawCrack();
    }

    AUDIO.playLetterFind(targetId);
  }

  // =========================================================================
  // 🔦 TUẦN 4: ĐÈN PIN TRONG ĐÊM (CON TRỎ CHUỘT LÀ CHIẾC ĐÈN PIN 🔦 THẬT!)
  // =========================================================================
  function renderWeek4Flashlight(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    let firstTry = true;
    let found = false;
    const options = makeOptions(targetId, 4);
    const spots = [
      { left: "12%", top: "16%" },
      { left: "68%", top: "14%" },
      { left: "20%", top: "56%" },
      { left: "64%", top: "54%" }
    ];

    board.innerHTML = `
      <div class="catch-arena" style="gap:10px;">
        <button class="icon-prompt-pill" id="fl-replay">
          <span>🔊</span><span>🔦👀</span>
        </button>

        <div class="night-cave" id="night-cave">
          ${options
            .map((oid, idx) => {
              const l = DATA.LETTER_MAP[oid];
              return `
              <button class="cave-hidden-item" data-oid="${oid}" style="left:${spots[idx].left};top:${spots[idx].top};">
                <span>${l.lower}</span>
              </button>
            `;
            })
            .join("")}
          <div class="flashlight-mask" id="fl-mask"></div>
          <div id="fl-cursor-icon" style="position:absolute;left:48%;top:48%;font-size:2.6rem;pointer-events:none;z-index:6;">🔦</div>
        </div>
      </div>
    `;

    const cave = document.getElementById("night-cave");
    const mask = document.getElementById("fl-mask");
    const flIcon = document.getElementById("fl-cursor-icon");

    function updateBeamPos(clientX, clientY) {
      if (found) return;
      const r = cave.getBoundingClientRect();
      const x = clientX - r.left;
      const y = clientY - r.top;
      flIcon.style.left = x + 6 + "px";
      flIcon.style.top = y + 6 + "px";
      mask.style.background = `radial-gradient(circle 155px at ${x}px ${y}px, rgba(255,253,190,0.04) 0%, rgba(15,23,42,0.58) 65%, rgba(2,6,23,0.97) 100%)`;
    }
    cave.addEventListener("mousemove", (e) => updateBeamPos(e.clientX, e.clientY));
    cave.addEventListener(
      "touchmove",
      (e) => {
        e.preventDefault();
        if (e.touches[0]) updateBeamPos(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: false }
    );
    cave.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches[0]) updateBeamPos(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );

    document.getElementById("fl-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));

    cave.querySelectorAll(".cave-hidden-item").forEach((item) => {
      item.addEventListener("click", () => {
        if (found) return;
        const oid = item.dataset.oid;
        if (oid === targetId) {
          found = true;
          mask.style.background = "transparent";
          flIcon.style.display = "none";
          item.style.background = "#DCFCE7";
          item.style.color = "#15803D";
          onRecordResult(targetId, firstTry, null);
          onAddStars(2);
          AUDIO.sfxWin();
          onBurstConfetti(45);
          AUDIO.playRandomPraise(() => onStepDone());
        } else {
          firstTry = false;
          onRecordResult(targetId, false, oid);
          AUDIO.sfxGentleNudge();
          item.classList.add("wrong-wiggle");
          showFingerOnRight(cave, `[data-oid="${targetId}"]`);
          AUDIO.playLetterWrong(oid);
          setTimeout(() => item.classList.remove("wrong-wiggle"), 500);
        }
      });
    });

    AUDIO.playLetterFind(targetId);
  }

  // =========================================================================
  // 🏗️ TUẦN 5: CẦN CẨU TÀU HỎA (100% HÌNH ẢNH TRỰC QUAN)
  // =========================================================================
  function renderWeek5Crane(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    let loaded = 0;
    const needed = 2;

    function renderTurn() {
      let firstTry = true;
      let busy = false;
      const options = makeOptions(targetId, 3);

      board.innerHTML = `
        <div class="crane-yard">
          <button class="icon-prompt-pill" id="crane-replay">
            <span>🔊</span><span>🏗️🚂</span>
          </button>

          <div style="width:100%;max-width:760px;height:50px;background:#FEF08A;border:3px solid #CA8A04;border-radius:14px;position:relative;display:flex;align-items:center;">
            <div id="crane-trolley" style="position:absolute;left:45%;font-size:2.2rem;transition:left 0.18s ease;">🏗️🧲</div>
          </div>

          <div class="train-cars-row">
            <span style="font-size:3rem;">🚂</span>
            ${[0, 1]
              .map((i) => `<div class="train-slot ${i < loaded ? "loaded" : ""}">${i < loaded ? DATA.LETTER_MAP[targetId].lower : ""}</div>`)
              .join("")}
          </div>

          <div style="display:flex;gap:36px;justify-content:center;">
            ${options
              .map(
                (oid, idx) => `
              <button class="crate-btn" data-oid="${oid}" data-cidx="${idx}" style="position:relative;">
                <div class="crate-inner">${DATA.LETTER_MAP[oid].lower}</div>
              </button>
            `
              )
              .join("")}
          </div>
        </div>
      `;

      const trolley = document.getElementById("crane-trolley");
      document.getElementById("crane-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));

      board.querySelectorAll(".crate-btn").forEach((btn) => {
        btn.addEventListener("mouseenter", () => {
          trolley.style.left = `${18 + Number(btn.dataset.cidx) * 31}%`;
        });
        btn.addEventListener("click", () => {
          if (busy) return;
          const oid = btn.dataset.oid;
          if (oid === targetId) {
            busy = true;
            loaded += 1;
            onRecordResult(targetId, firstTry, null);
            onAddStars(1);
            AUDIO.sfxWin();
            onBurstConfetti(35);
            AUDIO.playRandomPraise(() => {
              if (loaded < needed) renderTurn();
              else onStepDone();
            });
          } else {
            firstTry = false;
            onRecordResult(targetId, false, oid);
            AUDIO.sfxGentleNudge();
            btn.classList.add("wrong-wiggle");
            showFingerOnRight(board, `[data-oid="${targetId}"]`);
            AUDIO.playLetterWrong(oid);
            setTimeout(() => btn.classList.remove("wrong-wiggle"), 500);
          }
        });
      });

      AUDIO.playLetterFind(targetId);
    }

    renderTurn();
  }

  // =========================================================================
  // ☄️ TUẦN 6: BẮN THIÊN THẠCH (100% HÌNH ẢNH TRỰC QUAN)
  // =========================================================================
  function renderWeek6Space(ctx) {
    const { board, targetId, onRecordResult, onAddStars, onBurstConfetti, onStepDone } = ctx;
    let firstTry = true;
    let locked = false;
    const options = makeOptions(targetId, 4);
    const coords = [
      { left: "10%", top: "16%" },
      { left: "34%", top: "24%" },
      { left: "58%", top: "14%" },
      { left: "78%", top: "26%" }
    ];

    board.innerHTML = `
      <div class="catch-arena" style="gap:10px;">
        <button class="icon-prompt-pill" id="sp-replay">
          <span>🔊</span><span>🚀☄️</span>
        </button>

        <div class="space-arena" id="space-arena">
          <svg viewBox="0 0 980 430" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;">
            <line id="laser-line" x1="490" y1="380" x2="490" y2="380" stroke="#4ADE80" stroke-width="12" stroke-linecap="round" opacity="0"/>
          </svg>

          ${options
            .map(
              (oid, idx) => `
            <button class="meteor-btn" data-oid="${oid}" style="left:${coords[idx].left};top:${coords[idx].top};">
              ${DATA.LETTER_MAP[oid].lower}
            </button>
          `
            )
            .join("")}

          <div id="player-ship" style="position:absolute;bottom:12px;left:46%;font-size:3.4rem;pointer-events:none;">🚀</div>
        </div>
      </div>
    `;

    const arena = document.getElementById("space-arena");
    const ship = document.getElementById("player-ship");
    const laser = document.getElementById("laser-line");

    arena.addEventListener("mousemove", (e) => {
      const r = arena.getBoundingClientRect();
      const pct = Math.max(6, Math.min(88, ((e.clientX - r.left) / r.width) * 100));
      ship.style.left = pct + "%";
    });

    document.getElementById("sp-replay").addEventListener("click", () => AUDIO.playLetterFind(targetId));

    arena.querySelectorAll(".meteor-btn").forEach((mBtn) => {
      mBtn.addEventListener("click", (ev) => {
        if (locked) return;
        const r = arena.getBoundingClientRect();
        const tx = ((ev.clientX - r.left) / r.width) * 980;
        const ty = ((ev.clientY - r.top) / r.height) * 430;
        const shipX = (parseFloat(ship.style.left) / 100) * 980 + 28;
        laser.setAttribute("x1", shipX);
        laser.setAttribute("y1", 375);
        laser.setAttribute("x2", tx);
        laser.setAttribute("y2", ty);
        laser.setAttribute("opacity", "1");

        const oid = mBtn.dataset.oid;
        if (oid === targetId) {
          locked = true;
          mBtn.textContent = "💥";
          mBtn.style.background = "#16A34A";
          onRecordResult(targetId, firstTry, null);
          onAddStars(2);
          AUDIO.sfxWin();
          onBurstConfetti(45);
          AUDIO.playRandomPraise(() => onStepDone());
        } else {
          firstTry = false;
          onRecordResult(targetId, false, oid);
          AUDIO.sfxGentleNudge();
          mBtn.classList.add("wrong-wiggle");
          showFingerOnRight(arena, `[data-oid="${targetId}"]`);
          AUDIO.playLetterWrong(oid);
          setTimeout(() => {
            laser.setAttribute("opacity", "0");
            mBtn.classList.remove("wrong-wiggle");
          }, 450);
        }
      });
    });

    AUDIO.playLetterFind(targetId);
  }

  return {
    renderWeek2Firehose,
    renderWeek3DinoEgg,
    renderWeek4Flashlight,
    renderWeek5Crane,
    renderWeek6Space
  };
})();
