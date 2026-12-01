// Bộ dựng đồ họa 2D Skeletal Animation chi tiết cao & hiệu ứng Tuyệt Chiêu Chữ Cái sống động:
// - 6 Siêu Anh Hùng có khớp Đùi-Gối-Ống chân, Vai-Khuỷu-Cổ tay, chuyển động đặc trưng đúng phim/truyện:
//   * Siêu Nhân Nhện: Chạy khom parkour, nhảy lộn nhào, bắn tơ đu dây, 4 chân nhện máy Iron-Spider
//   * Khổng Lồ Xanh: Cơ bắp cuồn cuộn, bước dậm rung đất, găng đấu sĩ, đại búa sấm sét
//   * Rô-bốt Biến Hình: Khớp piston cơ khí, BIẾN HÌNH THÀNH XE ĐẦU KÉO khi lao ủi vượt chướng ngại!
//   * Chiến Binh Giáp Sắt: Bay lơ lửng bằng lửa phản lực dưới chân & tay, lò hồ quang phát sáng
//   * Siêu Nhân Sấm Sét: Áo choàng vải bay vật lý 6 điểm, thương sấm sét & cánh rồng vàng
//   * Khủng Long Chiến Giáp: Hàm răng khớp mở khạc lửa plasma, đuôi vẫy cân bằng, pháo la-de vai
// - 6 Quái Thú chi tiết: Zombie Thây Ma, Rô-bốt Mắt Đỏ, Người Đá Dung Nham, Quái Xúc Tu, Dơi Ác Quỷ, Rồng Xương!

window.HERO_RENDERER = (function () {
  const HERO_ROSTER = [
    {
      id: "draco",
      name: "Chiến Binh Rồng Sấm",
      themeColor: "#EA580C",
      secondaryColor: "#FACC15",
      beamColor: "#38BDF8",
      auraColor: "#FACC15",
      storyClip: "story_draco",
      isModular29: true,
      tiers: [
        "0/29: Bé Chiến Binh Tay Không",
        "Khởi Giáp: Lắp Giày & Giáp Chân",
        "Đủ Bộ Giáp Ngực, Tay & Mũ Rồng",
        "Vũ Trang: Súng, Kiếm, Khiên & Cánh",
        "Siêu Tiến Hóa Trang Bị Lv2",
        "29/29: Vua Chiến Binh Rồng Sấm Lv3!"
      ]
    },
    {
      id: "spider",
      name: "Siêu Nhân Nhện",
      themeColor: "#DC2626",
      secondaryColor: "#1D4ED8",
      beamColor: "#FFFFFF",
      auraColor: "#38BDF8",
      storyClip: "story_spider",
      tiers: [
        "Cấp 0: Nhện Nhí Tay Không",
        "Cấp 1: Mở Khóa Mặt Nạ Nhện",
        "Cấp 2: Chiến Giáp Lưới Tơ Đỏ Xanh",
        "Cấp 3: Máy Bắn Tơ Kép Cổ Tay",
        "Cấp 4: Bốn Chân Nhện Vàng Iron-Spider",
        "Cấp 5: Siêu Nhện Sấm Sét Vũ Trụ"
      ]
    },
    {
      id: "hulk",
      name: "Khổng Lồ Xanh",
      themeColor: "#16A34A",
      secondaryColor: "#7E22CE",
      beamColor: "#4ADE80",
      auraColor: "#86EFAC",
      storyClip: "story_hulk",
      tiers: [
        "Cấp 0: Khổng Lồ Nhí Tay Không",
        "Cấp 1: Cơ Bắp Khổng Lồ Cuồn Cuộn",
        "Cấp 2: Đôi Găng Thép Đấu Sĩ",
        "Cấp 3: Giáp Vai Đỏ & Mũ Chiến Binh",
        "Cấp 4: Đại Búa Sấm Sét Chấn Động",
        "Cấp 5: Vua Khổng Lồ Gamma Tối Thượng"
      ]
    },
    {
      id: "transformer",
      name: "Rô-bốt Biến Hình",
      themeColor: "#2563EB",
      secondaryColor: "#DC2626",
      beamColor: "#38BDF8",
      auraColor: "#FACC15",
      storyClip: "story_transformer",
      tiers: [
        "Cấp 0: Rô-bốt Trinh Sát Tay Không",
        "Cấp 1: Mũ Chỉ Huy Sừng Bạc & Mặt Nạ",
        "Cấp 2: Giáp Đầu Kéo & Ống Xả Kép",
        "Cấp 3: Đại Bác Năng Lượng Ion",
        "Cấp 4: Kiếm Năng Lượng Cam & Cánh Bay",
        "Cấp 5: Siêu Rô-bốt Matrix Tối Thượng"
      ]
    },
    {
      id: "irontech",
      name: "Chiến Binh Giáp Sắt",
      themeColor: "#DC2626",
      secondaryColor: "#F59E0B",
      beamColor: "#38BDF8",
      auraColor: "#FDE047",
      storyClip: "story_irontech",
      tiers: [
        "Cấp 0: Kỹ Sư Lò Phản Ứng Tay Không",
        "Cấp 1: Mũ Giáp Sắt Đỏ – Vàng Kim",
        "Cấp 2: Chiến Giáp Hồ Quang Phát Sáng",
        "Cấp 3: Động Cơ Bay Phản Lực & Pháo Tay",
        "Cấp 4: Bốn Cánh Phản Lực Nano",
        "Cấp 5: Giáp Thần Vô Cực Tối Thượng"
      ]
    },
    {
      id: "ranger",
      name: "Siêu Nhân Sấm Sét",
      themeColor: "#EF4444",
      secondaryColor: "#FACC15",
      beamColor: "#FDE047",
      auraColor: "#60A5FA",
      storyClip: "story_ranger",
      tiers: [
        "Cấp 0: Chiến Binh Nhí Tay Không",
        "Cấp 1: Mũ Kính Tia Chớp & Áo Choàng Đỏ",
        "Cấp 2: Giáp Ngực Sao Vàng & Đai Biến Hình",
        "Cấp 3: Khiên Bạc & Thương Sấm Sét",
        "Cấp 4: Giáp Vai Rồng Vàng & Cánh Thần",
        "Cấp 5: Siêu Nhân Ngân Hà Tối Thượng"
      ]
    },
    {
      id: "mecharex",
      name: "Khủng Long Chiến Giáp",
      themeColor: "#0D9488",
      secondaryColor: "#F97316",
      beamColor: "#2DD4BF",
      auraColor: "#FB923C",
      storyClip: "story_mecharex",
      tiers: [
        "Cấp 0: Khủng Long T-Rex Tự Nhiên",
        "Cấp 1: Mũ Giáp Thép & Hàm Răng Bạc",
        "Cấp 2: Giáp Ngực Titan & Gai Lưng Điện",
        "Cấp 3: Đại Bác La-de Kép Trên Vai",
        "Cấp 4: Cánh Rồng Tên Lửa Cơ Khí",
        "Cấp 5: Vua Khủng Long Máy Tối Thượng"
      ]
    }
  ];

  const VILLAIN_NAMES =
    window.MONSTER_RIG && (window.MONSTER_RIG.MONSTERS_ALL || window.MONSTER_RIG.MONSTERS_29)
      ? (window.MONSTER_RIG.MONSTERS_ALL || window.MONSTER_RIG.MONSTERS_29).map((m) => m.name)
      : [
          "Quái vật Zombie",
          "Rô-bốt Hủy Diệt",
          "Quái thú Dung Nham",
          "Quái vật Xúc Tu",
          "Ác quỷ Bóng Đêm",
          "Rồng Xương Hắc Ám"
        ];

  function getTierFromCount(doneCount) {
    if (doneCount >= 26) return 5;
    if (doneCount >= 19) return 4;
    if (doneCount >= 13) return 3;
    if (doneCount >= 7) return 2;
    if (doneCount >= 2) return 1;
    return 0;
  }

  function getEncounterType(idx) {
    const equipMilestones = [1, 6, 12, 18, 25, 28];
    if (equipMilestones.includes(idx)) return "equip";
    return idx % 4 === 3 ? "obstacle" : "monster";
  }

  // Hàm vẽ chi 2 đốt khớp thực (Đùi -> Đầu gối -> Cẳng chân -> Bàn chân / Vai -> Khuỷu -> Cẳng tay -> Nắm đấm)
  function drawArticulatedLeg(ctx, hipX, hipY, thighLen, shinLen, hipAngle, kneeBend, w1, w2, colThigh, colShin, colBoot, jetFlame = false, animTime = 0) {
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(hipAngle);

    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";

    // Đùi
    ctx.fillStyle = colThigh;
    ctx.beginPath();
    ctx.roundRect(-w1 / 2, 0, w1, thighLen + 4, w1 * 0.45);
    ctx.fill();
    ctx.stroke();

    // Khớp gối -> Cẳng chân
    ctx.translate(0, thighLen);
    ctx.rotate(kneeBend);
    ctx.fillStyle = colShin;
    ctx.beginPath();
    ctx.roundRect(-w2 / 2, -2, w2, shinLen + 3, w2 * 0.45);
    ctx.fill();
    ctx.stroke();

    // Bàn chân / Ủng chiến đấu hướng về phía trước
    ctx.translate(0, shinLen);
    ctx.rotate(-hipAngle * 0.4 - kneeBend * 0.5);
    ctx.fillStyle = colBoot;
    ctx.beginPath();
    ctx.moveTo(-w2 * 0.55, -3);
    ctx.lineTo(w2 * 1.25, 1);
    ctx.quadraticCurveTo(w2 * 1.45, 8, w2 * 0.9, 9);
    ctx.lineTo(-w2 * 0.6, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (jetFlame) {
      ctx.fillStyle = "#F97316";
      ctx.beginPath();
      ctx.moveTo(-4, 9);
      ctx.lineTo(2, 24 + Math.sin(animTime * 28) * 5);
      ctx.lineTo(9, 9);
      ctx.fill();
      ctx.fillStyle = "#38BDF8";
      ctx.beginPath();
      ctx.moveTo(-1, 9);
      ctx.lineTo(2, 17 + Math.cos(animTime * 28) * 3);
      ctx.lineTo(6, 9);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawArticulatedArm(ctx, shX, shY, upLen, foreLen, shAngle, elbowBend, w, colUp, colFore, colGlove, weaponFn) {
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(shAngle);

    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";

    // Bắp tay trên
    ctx.fillStyle = colUp;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -2, w, upLen + 4, w * 0.48);
    ctx.fill();
    ctx.stroke();

    // Khuỷu tay -> Cẳng tay (luôn gập về phía trước tự nhiên!)
    ctx.translate(0, upLen);
    ctx.rotate(elbowBend);
    ctx.fillStyle = colFore;
    ctx.beginPath();
    ctx.roundRect(-w * 0.46, -2, w * 0.92, foreLen + 2, w * 0.42);
    ctx.fill();
    ctx.stroke();

    // Nắm đấm / Bàn tay
    ctx.translate(0, foreLen);
    ctx.fillStyle = colGlove;
    ctx.beginPath();
    ctx.arc(1, 3, w * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (weaponFn) weaponFn(ctx);
    ctx.restore();
  }

  // ================= HÀM VẼ TỔNG ĐIỀU PHỐI 6 SIÊU ANH HÙNG =================
  function drawHero(ctx, heroId, tier, x, y, animTime, stateMode = "run", scale = 1, extra = {}) {
    if (heroId === "draco" && window.DRACO_RIG) {
      const eqCount = extra && extra.equippedCount !== undefined ? extra.equippedCount : Math.min(29, tier * 6);
      window.DRACO_RIG.drawDracoKnight(ctx, eqCount, x, y, animTime, stateMode, scale, extra);
      return;
    }
    if (heroId === "spider" && window.SPIDER_PRO) {
      window.SPIDER_PRO.drawSpiderManPro(ctx, tier, x, y, animTime, stateMode, scale, extra);
      return;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Chế độ ĐẶC BIỆT của Rô-bốt Biến Hình: Hóa thành SIÊU XE ĐẦU KÉO OPTIMUS khi lao ủi vượt chướng ngại!
    if (heroId === "transformer" && stateMode === "truck") {
      drawTransformerTruckMode(ctx, tier, animTime);
      ctx.restore();
      return;
    }

    // Iron-Tech từ Cấp 1 trở lên BAY LƠ LỬNG BẰNG ĐỘNG CƠ PHẢN LỰC!
    const isIronFlying = heroId === "irontech" && tier >= 1 && (stateMode === "run" || stateMode === "attack");
    const flyHover = isIronFlying ? -18 + Math.sin(animTime * 7) * 4 : 0;

    const t = animTime * 10.5;
    const isRun = stateMode === "run";
    const isJump = stateMode === "jump";
    const isAtk = stateMode === "attack";

    const bob = isIronFlying
      ? flyHover
      : isRun
      ? -Math.abs(Math.sin(t)) * 7
      : stateMode === "idle"
      ? Math.sin(animTime * 3.5) * 2.5
      : -6;

    // Bóng đổ co giãn theo độ cao nhảy/bay
    ctx.fillStyle = "rgba(15, 23, 42, 0.17)";
    ctx.beginPath();
    ctx.ellipse(0, 2, heroId === "hulk" ? 32 : 24, isIronFlying ? 4 : 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, bob);

    // Hào quang sấm sét rực rỡ khi đạt Cấp 5 Tối Thượng
    if (tier >= 5) {
      const meta = HERO_ROSTER.find((h) => h.id === heroId) || HERO_ROSTER[0];
      ctx.save();
      const grad = ctx.createRadialGradient(0, -52, 8, 0, -52, 74);
      grad.addColorStop(0, "rgba(255,255,255,0.75)");
      grad.addColorStop(0.55, meta.auraColor + "66");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -52, 74, 0, Math.PI * 2);
      ctx.fill();

      // Vòng sét vàng xoay quanh người
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 5; i++) {
        const a = animTime * 5.5 + i * 1.25;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 32, -52 + Math.sin(a) * 38);
        ctx.lineTo(Math.cos(a + 0.25) * 48, -52 + Math.sin(a + 0.25) * 48);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (heroId === "mecharex") {
      drawMechaRexDetailed(ctx, tier, t, animTime, stateMode);
      ctx.restore();
      return;
    }
    if (heroId === "hulk") {
      drawHulkDetailed(ctx, tier, t, animTime, stateMode, isRun, isJump, isAtk);
      ctx.restore();
      return;
    }
    if (heroId === "transformer") {
      drawTransformerDetailed(ctx, tier, t, animTime, stateMode, isRun, isJump, isAtk);
      ctx.restore();
      return;
    }

    drawAgileSuperheroDetailed(ctx, heroId, tier, t, animTime, stateMode, isRun, isJump, isAtk, isIronFlying);
    ctx.restore();
  }

  // ---------------- SIÊU NHÂN NHỆN / GIÁP SẮT / SẤM SÉT CHI TIẾT CAO ----------------
  function drawAgileSuperheroDetailed(ctx, heroId, tier, t, animTime, stateMode, isRun, isJump, isAtk, isIronFlying) {
    const pal = {
      spider:   { main: "#DC2626", sub: "#1D4ED8", boot: "#DC2626", belt: "#FACC15" },
      irontech: { main: "#DC2626", sub: "#F59E0B", boot: "#DC2626", belt: "#F59E0B" },
      ranger:   { main: "#EF4444", sub: "#F8FAFC", boot: "#EF4444", belt: "#FACC15" }
    }[heroId];

    // Độ nghiêng người về phía trước chuẩn động học (Spider-Man nghiêng parkour sâu, Iron Man nghiêng bay phản lực!)
    const bodyLean = isIronFlying ? 0.34 : isRun ? (heroId === "spider" ? 0.26 : 0.18) : isAtk ? 0.15 : 0;

    // 1. ÁO CHOÀNG VẬT LÝ SÓNG LƯỢN 6 ĐỐT (Siêu Nhân Sấm Sét Tier >= 1)
    if (heroId === "ranger" && tier >= 1) {
      ctx.save();
      ctx.fillStyle = "#B91C1C";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-4, -60);
      for (let i = 1; i <= 5; i++) {
        const cx = -10 - i * 9;
        const cy = -58 + i * 7 + Math.sin(animTime * 12 - i * 0.9) * (isRun ? 6 : 3);
        ctx.lineTo(cx, cy);
      }
      ctx.lineTo(-28, -22 + Math.cos(animTime * 10) * 4);
      ctx.lineTo(-4, -36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 2. CÁNH NHỆN IRON-SPIDER 3 ĐỐT KHỚP / CÁNH PHẢN LỰC NANO (Tier >= 4)
    if (tier >= 4) {
      if (heroId === "spider") {
        [
          [-22, -82, -46, -98, -32, -112],
          [-28, -60, -54, -68, -46, -84],
          [20, -80, 44, -96, 34, -110],
          [26, -58, 50, -64, 44, -80]
        ].forEach(([x1, y1, x2, y2, x3, y3], idx) => {
          const w = Math.sin(animTime * 7 + idx * 1.2) * 5;
          ctx.strokeStyle = "#0F172A";
          ctx.lineWidth = 6.8;
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(0, -52);
          ctx.lineTo(x1, y1 + w);
          ctx.lineTo(x2, y2 + w);
          ctx.lineTo(x3, y3 + w);
          ctx.stroke();

          ctx.strokeStyle = "#FACC15";
          ctx.lineWidth = 3.6;
          ctx.stroke();

          // Đốt khớp phát sáng xanh
          ctx.fillStyle = "#38BDF8";
          ctx.beginPath();
          ctx.arc(x1, y1 + w, 3, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        [-1, 1].forEach((dir) => {
          ctx.fillStyle = heroId === "irontech" ? "#F59E0B" : "#FEF08A";
          ctx.strokeStyle = "#0F172A";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(0, -52);
          ctx.lineTo(dir * 48, -86 + Math.sin(animTime * 9) * 5);
          ctx.lineTo(dir * 38, -50);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
      }
    }

    // Tính góc khớp hông & đầu gối mượt mà
    const hipBack = isIronFlying ? 0.38 : isRun ? -Math.sin(t) * 0.72 : isJump ? -0.55 : -0.08;
    const kneeBack = isIronFlying ? 0.15 : isRun ? Math.max(0.12, Math.cos(t) * 0.7 + 0.55) : isJump ? 1.1 : 0.08;
    const hipFront = isIronFlying ? 0.25 : isRun ? Math.sin(t) * 0.72 : isJump ? 0.65 : 0.1;
    const kneeFront = isIronFlying ? 0.2 : isRun ? Math.max(0.12, -Math.cos(t) * 0.7 + 0.55) : isJump ? 0.85 : 0.08;

    const colThigh = tier === 0 ? "#334155" : pal.sub;
    const colShin = tier === 0 ? "#475569" : pal.main;

    // 3. CHÂN SAU (Khớp Đùi - Gối - Ống Chân - Ủng)
    drawArticulatedLeg(ctx, -5, -28, 14, 14, hipBack, kneeBack, 11, 9.5, colThigh, colShin, pal.boot, isIronFlying, animTime);

    // 4. TAY SAU
    ctx.save();
    ctx.rotate(bodyLean);
    const armBackAng = isIronFlying ? 0.5 : isRun ? Math.sin(t) * 0.75 : 0.2;
    drawArticulatedArm(ctx, -8, -56, 13, 12, armBackAng, -0.65, 9.5, tier === 0 ? "#FDE68A" : pal.main, tier === 0 ? "#FDE68A" : pal.sub, pal.main);

    // 5. THÂN TRÊN CƠ BẮP CHỮ V CHI TIẾT
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.7;
    ctx.fillStyle = pal.main;
    ctx.beginPath();
    ctx.moveTo(-16, -60);
    ctx.lineTo(16, -60);
    ctx.lineTo(11, -27);
    ctx.lineTo(-11, -27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Đai lưng anh hùng (Tier >= 2)
    if (tier >= 2) {
      ctx.fillStyle = pal.belt;
      ctx.fillRect(-11.5, -32, 23, 5);
      ctx.strokeRect(-11.5, -32, 23, 5);
    }

    // Chi tiết ngực cực nét theo từng nhân vật
    if (heroId === "spider") {
      if (tier >= 2) {
        // Đường tơ nhện đan trên áo đỏ + mảng sườn xanh
        ctx.fillStyle = "#1D4ED8";
        ctx.fillRect(-13, -46, 5, 14);
        ctx.fillRect(8, -46, 5, 14);
        ctx.strokeStyle = "rgba(15,23,42,0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, -60, 10, 0.2, Math.PI - 0.2);
        ctx.arc(0, -60, 18, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
      // Biểu tượng Nhện Đen 8 chân sắc sảo
      ctx.fillStyle = "#0F172A";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(1, -46, 3.8, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      [-5, -2, 2, 5].forEach((dy) => {
        ctx.beginPath();
        ctx.moveTo(-8, -46 + dy * 0.9);
        ctx.lineTo(1, -46);
        ctx.lineTo(10, -46 + dy * 0.9);
        ctx.stroke();
      });
    } else if (heroId === "irontech") {
      if (tier >= 2) {
        // Giáp cơ ngực Vàng Kim
        ctx.fillStyle = "#F59E0B";
        ctx.fillRect(-12, -58, 8, 9);
        ctx.fillRect(4, -58, 8, 9);
      }
      // Lò Phản Ứng Hồ Quang phát sáng xanh rực
      ctx.fillStyle = "#E0F2FE";
      ctx.strokeStyle = "#38BDF8";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(2, -46, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (heroId === "ranger") {
      // Huy hiệu Tia Chớp Vàng giữa ngực + Giáp vai Rồng Vàng (Tier >= 3)
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.moveTo(3, -57);
      ctx.lineTo(-5, -45);
      ctx.lineTo(1, -45);
      ctx.lineTo(-3, -34);
      ctx.lineTo(8, -47);
      ctx.lineTo(2, -47);
      ctx.closePath();
      ctx.fill();
      if (tier >= 3) {
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2.2;
        ctx.fillRect(-20, -63, 12, 7);
        ctx.strokeRect(-20, -63, 12, 7);
        ctx.fillRect(8, -63, 12, 7);
        ctx.strokeRect(8, -63, 12, 7);
      }
    }
    ctx.restore();

    // 6. CHÂN TRƯỚC
    drawArticulatedLeg(ctx, 5, -28, 14, 14, hipFront, kneeFront, 11, 9.5, colThigh, colShin, pal.boot, isIronFlying, animTime + 1);

    // 7. ĐẦU CHI TIẾT SẮC SẢO & MẶT NẠ BIỂU CẢM
    ctx.save();
    ctx.rotate(bodyLean * 0.7);
    ctx.translate(2, -74);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.7;

    if (tier === 0) {
      ctx.fillStyle = "#FDE68A";
      ctx.beginPath();
      ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = heroId === "ranger" ? "#7C2D12" : "#0F172A";
      ctx.beginPath();
      ctx.moveTo(-16, -3);
      ctx.lineTo(-12, -19);
      ctx.lineTo(-3, -14);
      ctx.lineTo(4, -22);
      ctx.lineTo(11, -14);
      ctx.lineTo(17, -15);
      ctx.lineTo(15, -2);
      ctx.quadraticCurveTo(0, -8, -16, -3);
      ctx.fill();

      ctx.fillStyle = pal.main;
      ctx.fillRect(-15, -6, 30, 5);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(-3, 2, 2.4, 0, Math.PI * 2);
      ctx.arc(7, 2, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (heroId === "spider") {
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.arc(0, 0, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vân lưới tơ trên mặt nạ Nhện!
      ctx.strokeStyle = "rgba(15,23,42,0.35)";
      ctx.lineWidth = 1.1;
      [-0.7, 0, 0.7].forEach((a) => {
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16 - 6);
        ctx.stroke();
      });

      // Cặp mắt Nhện trắng viền đen dày kiểu Marvel cực thần thái!
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-11, -3);
      ctx.quadraticCurveTo(-5, -9, -1, 1);
      ctx.quadraticCurveTo(-8, 4, -11, -3);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(3, 1);
      ctx.quadraticCurveTo(8, -10, 15, -4);
      ctx.quadraticCurveTo(12, 5, 3, 1);
      ctx.fill();
      ctx.stroke();
    } else if (heroId === "irontech") {
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.roundRect(-15, -17, 31, 33, 11);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.moveTo(-10, -12);
      ctx.lineTo(12, -12);
      ctx.lineTo(14, 8);
      ctx.lineTo(6, 14);
      ctx.lineTo(-5, 14);
      ctx.lineTo(-11, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38BDF8";
      ctx.fillRect(-8, -3, 7, 3.8);
      ctx.fillRect(3, -3, 8, 3.8);
    } else {
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.arc(0, 0, 16.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.moveTo(-5, -12);
      ctx.lineTo(2, -25);
      ctx.lineTo(8, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.moveTo(-11, -4);
      ctx.lineTo(2, 1);
      ctx.lineTo(14, -4);
      ctx.lineTo(12, 5);
      ctx.lineTo(2, 7);
      ctx.lineTo(-9, 5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 8. TAY TRƯỚC + ĐỘNG TÁC BẮN TƠ / PHÁO TAY / THƯƠNG SẤM SÉT
    ctx.save();
    ctx.rotate(bodyLean);
    const armFrontAng = isAtk ? -1.42 : isIronFlying ? 0.45 : isRun ? -Math.sin(t) * 0.8 : -0.25;
    const elbowFront = isAtk ? -0.15 : -0.78;
    drawArticulatedArm(
      ctx,
      8,
      -55,
      13,
      13,
      armFrontAng,
      elbowFront,
      10,
      tier === 0 ? "#FDE68A" : pal.main,
      tier === 0 ? "#FDE68A" : pal.main,
      pal.main,
      (wctx) => {
        if (tier >= 3) {
          if (heroId === "spider") {
            wctx.fillStyle = "#38BDF8";
            wctx.fillRect(-6, -4, 12, 5);
          } else if (heroId === "irontech") {
            wctx.fillStyle = "#E0F2FE";
            wctx.beginPath();
            wctx.arc(1, 3, 6, 0, Math.PI * 2);
            wctx.fill();
          } else if (heroId === "ranger") {
            wctx.strokeStyle = "#FACC15";
            wctx.lineWidth = 4.5;
            wctx.beginPath();
            wctx.moveTo(0, -24);
            wctx.lineTo(0, 38);
            wctx.stroke();
          }
        }
      }
    );
    ctx.restore();
  }

  // ---------------- KHỔNG LỒ XANH HULK CƠ BẮP ĐỒ SỘ ----------------
  function drawHulkDetailed(ctx, tier, t, animTime, stateMode, isRun, isJump, isAtk) {
    const sc = tier >= 1 ? 1.24 : 1.02;
    ctx.scale(sc, sc);
    const lean = isRun ? 0.16 : isAtk ? 0.22 : 0;

    const hipB = isRun ? -Math.sin(t) * 0.6 : -0.1;
    const kneeB = isRun ? Math.max(0.15, Math.cos(t) * 0.55 + 0.45) : 0.12;
    const hipF = isRun ? Math.sin(t) * 0.6 : 0.12;
    const kneeF = isRun ? Math.max(0.15, -Math.cos(t) * 0.55 + 0.45) : 0.12;

    // Chân sau (Đùi quần tím rách + bắp chân xanh vạm vỡ)
    drawArticulatedLeg(ctx, -9, -28, 13, 13, hipB, kneeB, 15, 13, "#7E22CE", "#16A34A", "#15803D");

    // Tay sau khổng lồ
    ctx.save();
    ctx.rotate(lean);
    drawArticulatedArm(ctx, -18, -58, 15, 15, isRun ? Math.sin(t) * 0.65 : 0.2, -0.6, 14, "#16A34A", "#22C55E", tier >= 2 ? "#64748B" : "#22C55E");

    // Thân trên cơ ngực & cơ bụng 6 múi cuồn cuộn!
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8;
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.moveTo(-24, -64);
    ctx.quadraticCurveTo(0, -70, 24, -64);
    ctx.lineTo(17, -26);
    ctx.lineTo(-17, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Đường cơ ngực & 6 múi bụng rõ nét
    ctx.strokeStyle = "#15803D";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-17, -48);
    ctx.quadraticCurveTo(-8, -44, 0, -48);
    ctx.quadraticCurveTo(8, -44, 17, -48);
    ctx.moveTo(0, -58);
    ctx.lineTo(0, -30);
    ctx.moveTo(-9, -40);
    ctx.lineTo(9, -40);
    ctx.moveTo(-8, -34);
    ctx.lineTo(8, -34);
    ctx.stroke();

    // Giáp vai Đấu Sĩ Sakaar (Tier >= 3)
    if (tier >= 3) {
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.6;
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.arc(-22, -58, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#94A3B8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-19, -58);
      ctx.lineTo(16, -29);
      ctx.stroke();
    }
    ctx.restore();

    // Chân trước
    drawArticulatedLeg(ctx, 9, -28, 13, 13, hipF, kneeF, 15, 13, "#7E22CE", "#22C55E", "#16A34A");

    // Đầu Hulk dữ dội
    ctx.save();
    ctx.rotate(lean * 0.6);
    ctx.translate(2, -77);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8;
    ctx.fillStyle = "#22C55E";
    ctx.beginPath();
    ctx.roundRect(-15, -14, 30, 28, 8);
    ctx.fill();
    ctx.stroke();

    if (tier >= 3) {
      ctx.fillStyle = "#94A3B8";
      ctx.fillRect(-16, -18, 32, 10);
      ctx.strokeRect(-16, -18, 32, 10);
      ctx.fillStyle = "#EF4444";
      ctx.fillRect(-4, -29, 9, 12);
    } else {
      ctx.fillStyle = "#14532D";
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.lineTo(-10, -20);
      ctx.lineTo(0, -15);
      ctx.lineTo(10, -20);
      ctx.lineTo(16, -8);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = tier >= 5 ? "#FEF08A" : "#FFFFFF";
    ctx.fillRect(-10, -4, 7, 4);
    ctx.fillRect(3, -4, 8, 4);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-8, 5, 17, 5);
    ctx.strokeRect(-8, 5, 17, 5);
    ctx.restore();

    // Tay trước vung Đại Búa Sấm Sét (Tier >= 4)
    ctx.save();
    ctx.rotate(lean);
    const atkAng = isAtk ? -1.55 : isRun ? -Math.sin(t) * 0.7 : -0.3;
    drawArticulatedArm(
      ctx,
      18,
      -57,
      15,
      15,
      atkAng,
      isAtk ? -0.2 : -0.65,
      14.5,
      "#22C55E",
      "#22C55E",
      tier >= 2 ? "#64748B" : "#22C55E",
      (wctx) => {
        if (tier >= 4) {
          wctx.fillStyle = "#94A3B8";
          wctx.strokeStyle = "#0F172A";
          wctx.lineWidth = 2.6;
          wctx.fillRect(-3, 2, 6, 26);
          wctx.fillRect(-17, 22, 34, 17);
          wctx.strokeRect(-17, 22, 34, 17);
        }
      }
    );
    ctx.restore();
  }

  // ---------------- RÔ-BỐT BIẾN HÌNH OPTIMUS + CHẾ ĐỘ BIẾN HÌNH XE TẢI ĐẦU KÉO! ----------------
  function drawTransformerDetailed(ctx, tier, t, animTime, stateMode, isRun, isJump, isAtk) {
    const hipB = isRun ? -Math.sin(t) * 0.58 : -0.08;
    const kneeB = isRun ? Math.max(0.1, Math.cos(t) * 0.55 + 0.42) : 0.1;
    const hipF = isRun ? Math.sin(t) * 0.58 : 0.1;
    const kneeF = isRun ? Math.max(0.1, -Math.cos(t) * 0.55 + 0.42) : 0.1;

    if (tier >= 4) {
      [-1, 1].forEach((dir) => {
        ctx.fillStyle = "#38BDF8";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, -54);
        ctx.lineTo(dir * 50, -82);
        ctx.lineTo(dir * 36, -46);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    drawArticulatedLeg(ctx, -8, -29, 14, 15, hipB, kneeB, 13, 12, "#94A3B8", "#1D4ED8", "#1E3A8A");
    drawArticulatedArm(ctx, -20, -58, 14, 13, isRun ? Math.sin(t) * 0.6 : 0.15, -0.55, 11.5, "#DC2626", "#DC2626", "#1D4ED8");

    // Thân Đầu Kéo Đỏ + Kính Đôi + Lưới Tản Nhiệt Bạc
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8;
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(-19, -62, 38, 34);
    ctx.strokeRect(-19, -62, 38, 34);

    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(-15, -57, 12, 11);
    ctx.fillRect(3, -57, 12, 11);
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(-8, -42, 16, 12);

    if (tier >= 2) {
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(-25, -70, 6, 22);
      ctx.strokeRect(-25, -70, 6, 22);
      ctx.fillRect(19, -70, 6, 22);
      ctx.strokeRect(19, -70, 6, 22);
    }

    drawArticulatedLeg(ctx, 8, -29, 14, 15, hipF, kneeF, 13, 12, "#CBD5E1", "#2563EB", "#1D4ED8");

    // Đầu Chỉ Huy Optimus
    ctx.save();
    ctx.translate(0, -77);
    ctx.fillStyle = "#1D4ED8";
    ctx.beginPath();
    ctx.roundRect(-14, -14, 28, 27, 5);
    ctx.fill();
    ctx.stroke();

    if (tier >= 1) {
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(-17, -23, 5, 15);
      ctx.fillRect(12, -23, 5, 15);
    }
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(-10, 1, 20, 10);
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(-10, -6, 8, 4);
    ctx.fillRect(2, -6, 8, 4);
    ctx.restore();

    // Tay phải gắn Đại Bác Ion + Kiếm Năng Lượng Cam
    drawArticulatedArm(
      ctx,
      20,
      -58,
      14,
      13,
      isAtk ? -1.45 : isRun ? -Math.sin(t) * 0.6 : -0.2,
      -0.45,
      11.5,
      "#DC2626",
      "#DC2626",
      "#1D4ED8",
      (wctx) => {
        if (tier >= 3) {
          wctx.fillStyle = "#0F172A";
          wctx.fillRect(-7, -2, 14, 18);
        }
        if (tier >= 4) {
          wctx.fillStyle = "#FB923C";
          wctx.beginPath();
          wctx.moveTo(-5, 14);
          wctx.lineTo(0, 52);
          wctx.lineTo(5, 14);
          wctx.closePath();
          wctx.fill();
          wctx.stroke();
        }
      }
    );
  }

  // HÌNH THÁI BIẾN HÌNH XE ĐẦU KÉO OPTIMUS KHI VƯỢT CHƯỚNG NGẠI VẬT!
  function drawTransformerTruckMode(ctx, tier, animTime) {
    ctx.save();
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 3;

    // Ống xả khói bạc thẳng đứng
    ctx.fillStyle = "#E2E8F0";
    ctx.fillRect(-26, -68, 8, 42);
    ctx.strokeRect(-26, -68, 8, 42);

    // Khung gầm xanh dương + Đầu kéo đỏ
    ctx.fillStyle = "#1D4ED8";
    ctx.fillRect(-48, -28, 96, 16);
    ctx.strokeRect(-48, -28, 96, 16);

    ctx.fillStyle = "#DC2626";
    ctx.beginPath();
    ctx.roundRect(-20, -58, 64, 34, 6);
    ctx.fill();
    ctx.stroke();

    // Kính chắn gió & Đèn pha vàng rực
    ctx.fillStyle = "#38BDF8";
    ctx.fillRect(16, -52, 22, 14);
    ctx.fillStyle = "#FEF08A";
    ctx.fillRect(40, -34, 6, 8);

    // Lửa phản lực đuôi xe
    ctx.fillStyle = "#38BDF8";
    ctx.beginPath();
    ctx.moveTo(-48, -24);
    ctx.lineTo(-76 - Math.sin(animTime * 30) * 8, -19);
    ctx.lineTo(-48, -14);
    ctx.fill();

    // 3 Bánh xe tải quay tít!
    [-32, 0, 30].forEach((wx) => {
      ctx.save();
      ctx.translate(wx, -12);
      ctx.rotate(animTime * 22);
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    });

    ctx.restore();
  }

  // ---------------- KHỦNG LONG CHIẾN GIÁP HÀM MỞ KHẠC LỬA PLASMA ----------------
  function drawMechaRexDetailed(ctx, tier, t, animTime, stateMode) {
    const jawOpen = stateMode === "attack" ? 0.42 : Math.abs(Math.sin(animTime * 6)) * 0.12;
    const tailWag = Math.sin(animTime * 9) * 6;

    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8;
    ctx.lineJoin = "round";

    // Gai lưng phát sáng
    ctx.fillStyle = tier >= 2 ? "#38BDF8" : "#F97316";
    [[-26, -44], [-18, -62], [-8, -76]].forEach(([gx, gy]) => {
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 13, gy - 10);
      ctx.lineTo(gx - 1, gy + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    if (tier >= 4) {
      ctx.fillStyle = "#F97316";
      ctx.beginPath();
      ctx.moveTo(-8, -54);
      ctx.lineTo(-52, -86 + Math.sin(animTime * 9) * 6);
      ctx.lineTo(-34, -46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Chân sau khớp 2 đốt
    drawArticulatedLeg(ctx, -8, -26, 13, 13, -Math.sin(t) * 0.55, 0.35, 13, 11, "#0F766E", "#115E59", "#475569");

    // Thân & Đuôi vẫy mềm mại
    ctx.fillStyle = tier >= 2 ? "#0D9488" : "#16A34A";
    ctx.beginPath();
    ctx.moveTo(-48, -28 + tailWag);
    ctx.quadraticCurveTo(-20, -28, -14, -58);
    ctx.lineTo(12, -58);
    ctx.quadraticCurveTo(18, -36, 10, -18);
    ctx.lineTo(-22, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chân trước
    drawArticulatedLeg(ctx, 6, -26, 13, 13, Math.sin(t) * 0.55, 0.35, 13, 11, "#14B8A6", "#0D9488", "#334155");

    // Đầu trên & Hàm dưới có khớp mở khạc lửa!
    ctx.save();
    ctx.translate(4, -68);

    // Hàm dưới mở góc jawOpen
    ctx.save();
    ctx.rotate(jawOpen);
    ctx.fillStyle = tier >= 1 ? "#94A3B8" : "#15803D";
    ctx.beginPath();
    ctx.roundRect(0, 2, 26, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Sọ trên & Mũ Giáp Thép
    ctx.fillStyle = tier >= 2 ? "#0D9488" : "#16A34A";
    ctx.beginPath();
    ctx.roundRect(-12, -18, 40, 22, 8);
    ctx.fill();
    ctx.stroke();

    if (tier >= 1) {
      ctx.fillStyle = "#E2E8F0";
      ctx.fillRect(-10, -21, 34, 10);
      ctx.strokeRect(-10, -21, 34, 10);
    }

    // Răng nanh sắc
    ctx.fillStyle = "#FFFFFF";
    [8, 15, 22].forEach((rx) => {
      ctx.beginPath();
      ctx.moveTo(rx, 4);
      ctx.lineTo(rx + 3, 10);
      ctx.lineTo(rx + 6, 4);
      ctx.fill();
    });

    ctx.fillStyle = "#FEF08A";
    ctx.beginPath();
    ctx.arc(8, -9, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Pháo La-de Kép Trên Vai (Tier >= 3)
    if (tier >= 3) {
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(-6, -54, 28, 10);
      ctx.strokeRect(-6, -54, 28, 10);
      ctx.fillStyle = "#EF4444";
      ctx.fillRect(20, -53, 5, 8);
    }
  }

  // ================= 6 QUÁI THÚ ĐẶC TRƯNG SỐNG ĐỘNG & HIỆU ỨNG BỐC CHÁY TAN TÀNH =================
  function drawEncounterTarget(ctx, type, variantIdx, x, y, animTime, hitProgress = 0, monsterState = "idle") {
    ctx.save();
    ctx.translate(x, y);

    if (type === "equip") {
      if (hitProgress > 0.4) {
        ctx.globalAlpha = Math.max(0, 1 - (hitProgress - 0.4) * 1.6);
        ctx.scale(1 + hitProgress * 0.5, 1 + hitProgress * 0.5);
      }
      const floatY = Math.sin(animTime * 5) * 6;
      ctx.translate(0, floatY - 38);

      ctx.fillStyle = "rgba(250, 204, 21, 0.3)";
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#F59E0B";
      ctx.strokeStyle = "#78350F";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-30, -28, 60, 56, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(-30, -6, 60, 12);
      ctx.font = "30px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚡", 0, 10);
      ctx.restore();
      return;
    }

    if (type === "obstacle") {
      const kind = variantIdx % 3;
      if (kind === 0) {
        ctx.fillStyle = "#334155";
        ctx.fillRect(-16, -82, 32, 82);
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.arc(0, -86, 13 + Math.sin(animTime * 12) * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#FCA5A5";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(0, -80);
        ctx.lineTo(0, -8);
        ctx.stroke();
      } else if (kind === 1) {
        ctx.fillStyle = "#7E22CE";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 3;
        [[-24, -50], [0, -80], [24, -56]].forEach(([sx, sh]) => {
          ctx.beginPath();
          ctx.moveTo(sx - 14, 0);
          ctx.lineTo(sx, sh);
          ctx.lineTo(sx + 14, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
      } else {
        ctx.fillStyle = "#DC2626";
        ctx.beginPath();
        ctx.roundRect(-44, -16, 88, 20, 8);
        ctx.fill();
        ctx.fillStyle = "#FACC15";
        for (let i = -30; i <= 30; i += 18) {
          ctx.beginPath();
          ctx.moveTo(i - 9, -12);
          ctx.lineTo(i, -36 + Math.sin(animTime * 14 + i) * 6);
          ctx.lineTo(i + 9, -12);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    // --- 29 QUÁI VẬT THUẦN 2D GẮN XƯƠNG (MONSTER_RIG) ---
    if (window.MONSTER_RIG && window.MONSTER_RIG.drawMonster(ctx, variantIdx, 0, 0, animTime, hitProgress, monsterState)) {
      ctx.restore();
      return;
    }

    // Dự phòng vector nếu ảnh quái vật đang nạp
    if (hitProgress > 0) {
      // Bốc cháy rực lửa & rung lắc mạnh trước khi vỡ tan tành thành mưa chữ cái!
      const shake = Math.sin(hitProgress * 55) * 10;
      ctx.translate(shake + hitProgress * 55, -hitProgress * 28);
      ctx.rotate(hitProgress * 0.8);
      ctx.globalAlpha = Math.max(0, 1 - hitProgress * 1.05);
    }

    const vKind = variantIdx % 6;
    const bob = Math.sin(animTime * 6.5) * 3.5;
    ctx.translate(0, bob);
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8;
    ctx.lineJoin = "round";

    if (vKind === 0) {
      // 0: ZOMBIE THÂY MA ĐỘC (Áo rách tím, da xanh xám, tay vươn về trước, mắt phát sáng độc!)
      ctx.fillStyle = "#4B5563";
      ctx.fillRect(-16, -24, 12, 24);
      ctx.fillRect(4, -24, 12, 24);
      ctx.fillStyle = "#581C87";
      ctx.beginPath();
      ctx.roundRect(-22, -62, 44, 40, 8);
      ctx.fill();
      ctx.stroke();
      // Hai cánh tay Zombie vươn thẳng về phía anh hùng!
      ctx.fillStyle = "#84CC16";
      ctx.save();
      ctx.translate(-18, -54);
      ctx.rotate(Math.sin(animTime * 6) * 0.12);
      ctx.fillRect(-28, -5, 30, 10);
      ctx.strokeRect(-28, -5, 30, 10);
      ctx.restore();
      // Đầu Zombie xanh độc
      ctx.fillStyle = "#84CC16";
      ctx.beginPath();
      ctx.roundRect(-18, -90, 36, 30, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(-8, -76, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.arc(-8, -76, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.fillRect(-14, -68, 20, 6);
    } else if (vKind === 1) {
      // 1: RÔ-BỐT HỦY DIỆT MẮT ĐỎ (Thân thép đen, lưỡi cưa xoay tròn!)
      ctx.fillStyle = "#1E293B";
      ctx.fillRect(-20, -24, 14, 24);
      ctx.fillRect(6, -24, 14, 24);
      ctx.fillStyle = "#334155";
      ctx.beginPath();
      ctx.roundRect(-28, -74, 56, 52, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#EF4444";
      ctx.beginPath();
      ctx.arc(-8, -56, 9, 0, Math.PI * 2);
      ctx.fill();
      // Tay lưỡi cưa xoay
      ctx.save();
      ctx.translate(-36, -46);
      ctx.rotate(animTime * 15);
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(-12, -12, 24, 24);
      ctx.strokeRect(-12, -12, 24, 24);
      ctx.restore();
    } else if (vKind === 2) {
      // 2: QUÁI THÚ NGƯỜI ĐÁ DUNG NHAM
      ctx.fillStyle = "#44403C";
      ctx.beginPath();
      ctx.moveTo(-36, 0);
      ctx.lineTo(-40, -56);
      ctx.lineTo(-16, -88);
      ctx.lineTo(18, -86);
      ctx.lineTo(38, -52);
      ctx.lineTo(32, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mạch dung nham nóng chảy
      ctx.strokeStyle = "#F97316";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-18, -70);
      ctx.lineTo(0, -45);
      ctx.lineTo(16, -65);
      ctx.moveTo(0, -45);
      ctx.lineTo(-8, -18);
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(-20, -66, 10, 6);
      ctx.fillRect(2, -66, 10, 6);
    } else if (vKind === 3) {
      // 3: QUÁI VẬT XÚC TU VŨ TRỤ
      ctx.translate(0, -16);
      ctx.strokeStyle = "#0D9488";
      ctx.lineWidth = 6;
      [-20, -7, 7, 20].forEach((tx, i) => {
        ctx.beginPath();
        ctx.moveTo(tx, -20);
        ctx.quadraticCurveTo(tx - 10, 4 + Math.sin(animTime * 9 + i) * 8, tx + 6, 18);
        ctx.stroke();
      });
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.8;
      ctx.fillStyle = "#7C3AED";
      ctx.beginPath();
      ctx.arc(0, -42, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#FEF08A";
      ctx.beginPath();
      ctx.arc(-8, -44, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(-10, -44, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (vKind === 4) {
      // 4: ÁC QUỶ DƠI BÓNG ĐÊM BAY LƠ LỬNG
      ctx.translate(0, -28 + Math.sin(animTime * 10) * 8);
      const wingY = Math.sin(animTime * 16) * 18;
      ctx.fillStyle = "#312E81";
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.lineTo(dir * 48, -56 + wingY);
        ctx.lineTo(dir * 32, -18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = "#4338CA";
      ctx.beginPath();
      ctx.arc(0, -34, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#EF4444";
      ctx.fillRect(-12, -38, 8, 5);
      ctx.fillRect(2, -38, 8, 5);
    } else {
      // 5: RỒNG XƯƠNG HẮC ÁM
      ctx.fillStyle = "#1E1B4B";
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(-22, -68);
      ctx.lineTo(-38, -82);
      ctx.lineTo(-8, -92);
      ctx.lineTo(24, -84);
      ctx.lineTo(28, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#A855F7";
      ctx.beginPath();
      ctx.arc(-14, -76, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // NGỌN LỬA BỐC CHÁY QUANH QUÁI VẬT KHI TRÚNG CHƯỞNG CHỮ CÁI!
    if (hitProgress > 0.08) {
      ctx.fillStyle = "#F97316";
      for (let f = -26; f <= 26; f += 13) {
        ctx.beginPath();
        ctx.moveTo(f - 10, -8);
        ctx.lineTo(f, -58 - Math.sin(animTime * 30 + f) * 18);
        ctx.lineTo(f + 10, -8);
        ctx.fill();
      }
      ctx.fillStyle = "#FEF08A";
      for (let f = -18; f <= 18; f += 18) {
        ctx.beginPath();
        ctx.moveTo(f - 7, -8);
        ctx.lineTo(f, -42 - Math.cos(animTime * 30 + f) * 12);
        ctx.lineTo(f + 7, -8);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // ================= TUYỆT CHIÊU PHÓNG CHỮ CÁI KHỔNG LỒ ĐẶC TRƯNG TỪNG ANH HÙNG =================
  function drawLetterProjectileAttack(ctx, heroId, tier, letterChar, startX, startY, targetX, targetY, progress) {
    const heroMeta = HERO_ROSTER.find((h) => h.id === heroId) || HERO_ROSTER[0];
    const flyT = Math.min(1, progress * 2.1);
    const curX = startX + (targetX - startX) * flyT;
    const curY = startY + (targetY - startY) * flyT;

    ctx.save();

    if (heroId === "spider") {
      // Siêu Nhân Nhện: Bắn TƠ KÉP 2 TAY đàn hồi có gợn sóng ("THWIP!!") + Vòng Lưới Tơ xoay tít ôm trọn CHỮ CÁI KHỔNG LỒ!
      const midX = (startX + curX) * 0.5;
      const wave = Math.sin(progress * 35) * 10;

      // Dây tơ 1 (tay phải) & Dây tơ 2 (tay trái) đan xoắn
      ctx.strokeStyle = "#E0F2FE";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(startX, startY - 4);
      ctx.quadraticCurveTo(midX, startY - 18 + wave, curX, curY);
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(startX - 4, startY + 6);
      ctx.quadraticCurveTo(midX, startY + 18 - wave, curX, curY);
      ctx.stroke();

      // Hiệu ứng chữ truyện tranh "THWIP!" ngay tại cổ tay bắn tơ!
      if (progress < 0.32) {
        ctx.save();
        ctx.translate(startX + 18, startY - 26);
        ctx.rotate(-0.15);
        ctx.font = "900 18px 'Baloo 2', sans-serif";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 4;
        ctx.strokeText("THWIP!", 0, 0);
        ctx.fillStyle = "#FEF08A";
        ctx.fillText("THWIP!", 0, 0);
        ctx.restore();
      }

      ctx.translate(curX, curY);
      ctx.save();
      ctx.rotate(progress * 12);
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = tier >= 4 ? "#FACC15" : "#38BDF8";
      ctx.lineWidth = 3;
      for (let r = 16; r <= 44; r += 14) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 48, Math.sin(a) * 48);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Tia chưởng năng lượng dẫn đường + Quả cầu hào quang mang CHỮ CÁI KHỔNG LỒ!
      ctx.strokeStyle = heroMeta.auraColor;
      ctx.lineWidth = 22 + tier * 4;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = heroMeta.beamColor;
      ctx.lineWidth = 10 + tier * 3;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(curX, curY);
      ctx.stroke();

      ctx.translate(curX, curY);
      ctx.fillStyle = heroMeta.themeColor;
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // VẼ CHÍNH CHỮ CÁI VỪA HỌC PHÁT SÁNG RỰC RỠ BÊN TRONG ĐÒN CHƯỞNG!
    ctx.fillStyle = heroId === "spider" ? "#DC2626" : "#FFFFFF";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 4;
    ctx.font = "bold 52px Andika, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeText(letterChar, 0, 2);
    ctx.fillText(letterChar, 0, 2);

    ctx.restore();
  }

  return {
    HERO_ROSTER,
    VILLAIN_NAMES,
    getTierFromCount,
    getEncounterType,
    drawHero,
    drawEncounterTarget,
    drawLetterProjectileAttack
  };
})();
