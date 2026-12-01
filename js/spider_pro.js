// Bộ dựng hoạt họa 2D NGƯỜI NHỆN CHUẨN TRUYỆN TRANH MARVEL (Anatomical Comic-Book Vector Rig)
// Đặc tính chuẩn phim/game Spider-Man:
// - Tỷ lệ giải phẫu cơ bắp thon gọn, linh hoạt (đường cong Bezier, đổ bóng 3 sắc độ đỏ-xanh-viền sáng)
// - Vân lưới tơ nhện phủ mặt nạ, ngực, vai, ống tay, bốt; đôi mắt trắng xếch biểu cảm
// - Chuyển động đặc trưng:
//   * Idle: Tư thế ngồi xổm rình mồi kiểu Người Nhện (Spider-Crouch)
//   * Run: Chạy parkour đổ người 34°, đánh gối cao, bàn tay chĩa 2 ngón sẵn sàng bắn tơ + vệt bóng mờ tốc độ
//   * Jump: Nhào lộn 360° trên không (Acrobatic Spider-Flip)
//   * Swing: Đu dây tơ con lắc một tay giơ cao nắm tơ, chân co gập uyển chuyển
//   * Attack: Bật cao bắn tơ 2 tay (THWIP!) kèm tia Giác Quan Nhện quanh đầu -> Tiếp đất 3 điểm (3-Point Landing)!
//   * Tier 4-5: Bung 4 chân nhện cơ khí vàng Iron-Spider 3 đốt khớp phát sáng!

window.SPIDER_PRO = (function () {
  // Tự động nạp bộ Sprite PNG chất lượng cao (từ Google Flow sau khi lọc nền bằng tools/process_sprites.py)
  // Nếu chưa có ảnh PNG trong assets/spider/, game tự dùng bộ giải phẫu vector dự phòng!
  const SPRITES = {};
  const SPRITE_KEYS = ["run_0", "run_1", "run_2", "run_3", "idle", "jump", "swing", "attack", "iron"];

  SPRITE_KEYS.forEach((key) => {
    const img = new Image();
    img.onload = () => {
      SPRITES[key] = img;
    };
    img.src = `assets/spider/${key}.png`;
  });

  function getBestSprite(tier, stateMode, animTime) {
    if (tier >= 4 && SPRITES.iron && (stateMode === "idle" || stateMode === "attack" || stateMode === "land" || stateMode === "celebrate")) {
      return SPRITES.iron;
    }
    if (stateMode === "run" && SPRITES.run_0 && SPRITES.run_1 && SPRITES.run_2 && SPRITES.run_3) {
      const frameIdx = Math.floor(animTime * 11) % 4;
      return SPRITES[`run_${frameIdx}`];
    }
    if (stateMode === "attack" && SPRITES.attack) return SPRITES.attack;
    if ((stateMode === "swing" || stateMode === "celebrate") && SPRITES.swing) return SPRITES.swing;
    if (stateMode === "jump" && SPRITES.jump) return SPRITES.jump;
    if ((stateMode === "idle" || stateMode === "land" || stateMode === "hurt") && SPRITES.idle) return SPRITES.idle;
    if (SPRITES.run_0) return SPRITES.run_0;
    return null;
  }

  // Vẽ 1 đoạn cơ thể thuôn mượt giải phẫu (rộng ở gốc, thon ở khớp) có đổ bóng 2 lớp
  function drawTaperedMuscle(ctx, len, rStart, rEnd, baseColor, shadeColor, highlightColor) {
    ctx.beginPath();
    ctx.moveTo(-rStart, 0);
    ctx.quadraticCurveTo(-rStart * 1.15, len * 0.45, -rEnd, len);
    ctx.arc(0, len, rEnd, Math.PI, 0, true);
    ctx.quadraticCurveTo(rStart * 1.15, len * 0.45, rStart, 0);
    ctx.arc(0, 0, rStart, 0, Math.PI, true);
    ctx.closePath();

    ctx.fillStyle = baseColor;
    ctx.fill();

    // Lớp bóng đổ mặt sau tạo khối 3D truyện tranh
    ctx.save();
    ctx.clip();
    ctx.fillStyle = shadeColor;
    ctx.fillRect(-rStart * 1.4, -rStart, rStart * 1.15, len + rStart * 2.5);
    if (highlightColor) {
      ctx.fillStyle = highlightColor;
      ctx.fillRect(rStart * 0.35, -rStart, rStart * 0.45, len + rStart * 2.5);
    }
    ctx.restore();

    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  // Vẽ chân giải phẫu Người Nhện (Đùi xanh cơ bắp -> Gối -> Bắp chân đỏ có vân tơ -> Mũi giày linh hoạt)
  function drawSpiderLeg(ctx, hx, hy, hipAng, kneeAng, tier, isBack) {
    const blueBase = tier === 0 ? "#334155" : isBack ? "#1E3A8A" : "#1D4ED8";
    const blueShade = tier === 0 ? "#1E293B" : "#172554";
    const redBase = tier === 0 ? "#475569" : isBack ? "#B91C1C" : "#DC2626";
    const redShade = tier === 0 ? "#334155" : "#7F1D1D";
    const redHi = tier >= 2 && !isBack ? "rgba(254,202,202,0.45)" : null;

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(hipAng);

    // Đùi (20px)
    drawTaperedMuscle(ctx, 21, 7.2, 5.2, blueBase, blueShade, null);

    // Khớp gối -> Cẳng chân & Bốt đỏ (20px)
    ctx.translate(0, 21);
    ctx.rotate(kneeAng);
    drawTaperedMuscle(ctx, 20, 5.4, 3.8, redBase, redShade, redHi);

    // Vạch tơ ngang trên bốt đỏ (từ Tier >= 1)
    if (tier >= 1) {
      ctx.strokeStyle = "rgba(15,23,42,0.5)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-4.5, 6);
      ctx.lineTo(4.5, 6);
      ctx.moveTo(-4, 13);
      ctx.lineTo(4, 13);
      ctx.stroke();
    }

    // Bàn chân mũi nhọn linh hoạt
    ctx.translate(0, 20);
    ctx.rotate(-hipAng * 0.35 - kneeAng * 0.45);
    ctx.fillStyle = redBase;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(8, -2, 13, 3.5);
    ctx.quadraticCurveTo(13, 7, 7, 7);
    ctx.lineTo(-4.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // Vẽ cánh tay Người Nhện + bàn tay bắn tơ 2 ngón "THWIP!" đặc trưng
  function drawSpiderArm(ctx, sx, sy, shAng, elAng, tier, isBack, webHandPose) {
    const redBase = tier === 0 ? "#E2E8F0" : isBack ? "#B91C1C" : "#DC2626";
    const redShade = tier === 0 ? "#94A3B8" : "#7F1D1D";
    const blueBase = tier === 0 ? "#CBD5E1" : isBack ? "#1E3A8A" : "#1D4ED8";

    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(shAng);

    // Vai tròn cơ bắp
    ctx.fillStyle = redBase;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bắp tay trên (17px)
    drawTaperedMuscle(ctx, 17, 5.2, 4.2, tier >= 2 ? blueBase : redBase, redShade, null);

    // Khuỷu tay -> Cẳng tay đỏ (17px)
    ctx.translate(0, 17);
    ctx.rotate(elAng);
    drawTaperedMuscle(ctx, 17, 4.4, 3.4, redBase, redShade, !isBack ? "rgba(254,202,202,0.4)" : null);

    // Máy bắn tơ bạc-xanh ở cổ tay (Tier >= 3)
    if (tier >= 3) {
      ctx.fillStyle = "#38BDF8";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 1.6;
      ctx.fillRect(-4.5, 11, 9, 4);
      ctx.strokeRect(-4.5, 11, 9, 4);
    }

    // Bàn tay: Thế bắn tơ 2 ngón 🤟 đặc trưng của Người Nhện!
    ctx.translate(0, 17);
    ctx.fillStyle = tier === 0 ? "#FDE68A" : redBase;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 1.8;
    if (webHandPose) {
      // Lòng bàn tay + 2 ngón trỏ & út vươn dài bắn tơ
      ctx.beginPath();
      ctx.arc(0, 2, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, 4);
      ctx.lineTo(-5, 12);
      ctx.moveTo(2, 4);
      ctx.lineTo(6, 11);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 2.5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  // Vẽ 4 chân nhện cơ khí vàng Iron-Spider 3 đốt khớp phát sáng (Tier >= 4)
  function drawIronSpiderLegs(ctx, tier, animTime, isBackPass) {
    if (tier < 4) return;
    const configs = isBackPass
      ? [
          { p1: [-18, -32], p2: [-46, -54], p3: [-30, -82], phase: 0 },
          { p1: [-22, -14], p2: [-56, -26], p3: [-50, -52], phase: 1.5 }
        ]
      : [
          { p1: [14, -30], p2: [40, -56], p3: [30, -84], phase: 2.8 },
          { p1: [18, -12], p2: [50, -24], p3: [48, -48], phase: 4.1 }
        ];

    configs.forEach((c) => {
      const w = Math.sin(animTime * 6.5 + c.phase) * 5;
      const x1 = c.p1[0], y1 = c.p1[1] + w * 0.5;
      const x2 = c.p2[0], y2 = c.p2[1] + w;
      const x3 = c.p3[0], y3 = c.p3[1] + w * 1.3;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(-2, -16);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.stroke();

      ctx.strokeStyle = "#F59E0B";
      ctx.lineWidth = 4.5;
      ctx.stroke();

      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Khớp nối năng lượng xanh dương
      [
        [x1, y1],
        [x2, y2]
      ].forEach(([jx, jy]) => {
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.arc(jx, jy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    });
  }

  // Vẽ đầu & Mặt nạ Người Nhện siêu chi tiết (vân lưới tơ + đôi mắt trắng xếch có chiều sâu!)
  function drawSpiderHead(ctx, tier, isAttacking, animTime) {
    ctx.save();
    ctx.translate(4, -38);

    // Tia Giác Quan Nhện (Spider-Sense Tingle!) xung quanh đầu lúc chuẩn bị ra chưởng!
    if (isAttacking) {
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 2.4;
      [-2.3, -1.7, -1.1, -0.5].forEach((ang, i) => {
        const len = 12 + Math.sin(animTime * 28 + i) * 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * 18, Math.sin(ang) * 18);
        ctx.lineTo(Math.cos(ang) * (18 + len * 0.5) + 3, Math.sin(ang) * (18 + len * 0.5));
        ctx.lineTo(Math.cos(ang) * (18 + len), Math.sin(ang) * (18 + len));
        ctx.stroke();
      });
    }

    if (tier === 0) {
      // Cấp 0: Cậu bé Peter Nhện Nhí chưa đeo mặt nạ (tóc dựng sinh động, băng trán đỏ)
      ctx.fillStyle = "#FDE68A";
      ctx.strokeStyle = "#0F172A";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12.5, 14, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Tóc nâu đậm bồng bềnh
      ctx.fillStyle = "#451A03";
      ctx.beginPath();
      ctx.moveTo(-13, -2);
      ctx.quadraticCurveTo(-15, -18, 0, -17);
      ctx.quadraticCurveTo(15, -18, 14, -4);
      ctx.quadraticCurveTo(4, -10, -13, -2);
      ctx.fill();
      ctx.stroke();

      // Băng trán đỏ có dấu nhện nhỏ
      ctx.fillStyle = "#DC2626";
      ctx.fillRect(-12, -7, 24, 4.5);

      // Mắt nhìn thẳng tự tin
      ctx.fillStyle = "#0F172A";
      ctx.beginPath();
      ctx.arc(5, 0, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // TỪ CẤP 1 TRỞ LÊN: MẶT NẠ NGƯỜI NHỆN ĐỎ SẮC SẢO CHUẨN MARVEL!
    const grad = ctx.createRadialGradient(4, -5, 2, 0, 0, 16);
    grad.addColorStop(0, "#EF4444");
    grad.addColorStop(0.65, "#DC2626");
    grad.addColorStop(1, "#7F1D1D");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12.8, 14.8, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lưới tơ nhện mảnh phủ khắp mặt nạ (cắt gọn trong clip đầu)
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.42)";
    ctx.lineWidth = 1;
    // Các tia hướng tâm từ sống mũi (x=5, y=1)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(5, 1);
      ctx.lineTo(5 + Math.cos(a) * 24, 1 + Math.sin(a) * 24);
      ctx.stroke();
    }
    // Các vòng đồng tâm
    [7, 13].forEach((r) => {
      ctx.beginPath();
      ctx.arc(5, 1, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    // ĐÔI MẮT TRẮNG XẾCH VIỀN ĐEN DÀY ĐẶC TRƯNG (Nheo ngầu khi tấn công!)
    const squint = isAttacking ? 1.8 : 0;
    ctx.fillStyle = tier >= 5 ? "#E0F2FE" : "#FFFFFF";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.8;

    // Mắt trái (hơi khuất góc nghiêng 3/4)
    ctx.beginPath();
    ctx.moveTo(-4, 0 + squint);
    ctx.quadraticCurveTo(-1, -7 + squint, 3, -1);
    ctx.quadraticCurveTo(0, 4, -4, 0 + squint);
    ctx.fill();
    ctx.stroke();

    // Mắt phải lớn nổi bật
    ctx.beginPath();
    ctx.moveTo(5, -1);
    ctx.quadraticCurveTo(10, -9 + squint, 13.5, -2 + squint);
    ctx.quadraticCurveTo(11, 5, 5, -1);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  // Vẽ khung thân giải phẫu Người Nhện (ngực rộng chữ V, eo thon, logo Nhện sắc sảo)
  function drawSpiderTorso(ctx, tier) {
    const redGrad = ctx.createLinearGradient(-12, -30, 14, 0);
    redGrad.addColorStop(0, "#991B1B");
    redGrad.addColorStop(0.55, "#DC2626");
    redGrad.addColorStop(1, "#F87171");

    // Thân trên chữ V cơ bắp
    ctx.fillStyle = tier === 0 ? "#DC2626" : redGrad;
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-12, -31);
    ctx.quadraticCurveTo(2, -35, 13, -30);
    ctx.quadraticCurveTo(11, -14, 7, 0);
    ctx.lineTo(-8, 0);
    ctx.quadraticCurveTo(-12, -14, -12, -31);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mảng sườn xanh dương đậm đặc trưng bộ đồ Người Nhện (Tier >= 2)
    if (tier >= 2) {
      ctx.fillStyle = "#1D4ED8";
      ctx.beginPath();
      ctx.moveTo(-11, -24);
      ctx.lineTo(-4, -22);
      ctx.lineTo(-4, -4);
      ctx.lineTo(-8, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Đai hông đỏ hình chữ V
      ctx.fillStyle = "#DC2626";
      ctx.beginPath();
      ctx.moveTo(-9, -4);
      ctx.lineTo(8, -4);
      ctx.lineTo(1, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Vạch lưới tơ ngực
      ctx.strokeStyle = "rgba(15,23,42,0.38)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(2, -32);
      ctx.lineTo(2, -2);
      ctx.moveTo(-5, -24);
      ctx.lineTo(11, -24);
      ctx.moveTo(-4, -16);
      ctx.lineTo(10, -16);
      ctx.stroke();
    }

    // Logo Nhện Đen (hoặc Nhện Vàng Iron-Spider ở Tier >= 4)
    ctx.fillStyle = tier >= 4 ? "#FACC15" : "#0F172A";
    ctx.strokeStyle = tier >= 4 ? "#FACC15" : "#0F172A";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(4, -18, 2.8, 4.4, 0.1, 0, Math.PI * 2);
    ctx.fill();
    [-5, -2, 2, 5].forEach((dy) => {
      ctx.beginPath();
      ctx.moveTo(-3, -18 + dy * 0.9);
      ctx.lineTo(4, -18);
      ctx.lineTo(11, -18 + dy * 0.8);
      ctx.stroke();
    });
  }

  // ================= HÀM CHÍNH VẼ NGƯỜI NHỆN VỚI ĐỦ 6 TRẠNG THÁI HOẠT HỌA =================
  // stateMode: "idle" | "run" | "jump" | "swing" | "attack" | "land"
  function drawSpiderManPro(ctx, tier, x, y, animTime, stateMode = "run", scale = 1, extra = {}) {
    // Nếu đã có ảnh Sprite chuẩn từ Google Flow -> Vẽ Sprite sắc nét kèm hiệu ứng quán tính đu tơ, bóng mờ & hào quang!
    const customSprite = getBestSprite(tier, stateMode, animTime);
    if (customSprite) {
      if ((stateMode === "run" || stateMode === "swing") && !extra.isGhost) {
        for (let g = 2; g >= 1; g--) {
          ctx.save();
          ctx.globalAlpha = 0.16 / g;
          drawSpiderManPro(ctx, tier, x - g * 18, y, animTime - g * 0.045, stateMode, scale, { isGhost: true });
          ctx.restore();
        }
      }

      ctx.save();
      ctx.translate(x, y);
      ctx.scale(extra.facing === -1 ? -scale : scale, scale);

      if (!extra.isGhost && stateMode !== "swing" && stateMode !== "jump") {
        ctx.fillStyle = "rgba(15, 23, 42, 0.2)";
        ctx.beginPath();
        ctx.ellipse(0, 2, 28, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Hào quang sấm sét khi đạt Cấp 5 Tối Thượng
      if (tier >= 5 && !extra.isGhost) {
        const g = ctx.createRadialGradient(0, -50, 8, 0, -50, 74);
        g.addColorStop(0, "rgba(255,255,255,0.65)");
        g.addColorStop(0.55, "rgba(250,204,21,0.34)");
        g.addColorStop(1, "rgba(56,189,248,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, -50, 74, 0, Math.PI * 2);
        ctx.fill();
      }

      // Xác định kích thước chuẩn giải phẫu theo từng tư thế Flow (giữ chiều cao cơ thể thật đồng nhất!)
      let drawSize = 118;
      if (customSprite === SPRITES.iron) drawSize = 136;
      else if (stateMode === "swing") drawSize = 128;
      else if (stateMode === "attack") drawSize = 126;
      else if (stateMode === "idle" || stateMode === "land") drawSize = 98;
      else if (stateMode === "jump") drawSize = 92;

      // Xoay theo vật lý con lắc khi đu tơ hoặc nhào lộn 360° khi nhảy!
      if (stateMode === "swing") {
        ctx.translate(0, -drawSize * 0.52);
        ctx.rotate((extra.swingTilt || 0) * 0.65);
        ctx.translate(0, drawSize * 0.52);
      } else if (stateMode === "jump") {
        ctx.translate(0, -drawSize * 0.52);
        ctx.rotate(animTime * 7.5);
        ctx.translate(0, drawSize * 0.52);
      } else if (stateMode === "idle") {
        const breathe = 1 + Math.sin(animTime * 4) * 0.025;
        ctx.scale(1 / breathe, breathe);
      } else if (stateMode === "land") {
        // Nhún nhẹ khi tiếp đất 3 điểm siêu anh hùng
        ctx.scale(1.06, 0.94);
      }

      ctx.drawImage(customSprite, -drawSize / 2, -drawSize + 4, drawSize, drawSize);

      // Tia Giác Quan Nhện (Spider-Sense!) chớp vàng quanh đầu khi bắn tơ tấn công
      if (stateMode === "attack" && !extra.isGhost) {
        ctx.strokeStyle = "#FACC15";
        ctx.lineWidth = 2.4;
        const hx = -drawSize * 0.12;
        const hy = -drawSize * 0.84;
        [-2.35, -1.75, -1.15, -0.55].forEach((ang, i) => {
          const len = 11 + Math.sin(animTime * 28 + i) * 3.5;
          ctx.beginPath();
          ctx.moveTo(hx + Math.cos(ang) * 18, hy + Math.sin(ang) * 18);
          ctx.lineTo(hx + Math.cos(ang) * (18 + len * 0.5) + 3, hy + Math.sin(ang) * (18 + len * 0.5));
          ctx.lineTo(hx + Math.cos(ang) * (18 + len), hy + Math.sin(ang) * (18 + len));
          ctx.stroke();
        });
      }

      ctx.restore();
      return;
    }

    // Hiệu ứng BÓNG MỜ TỐC ĐỘ (Speed Afterimages) khi chạy nhanh hoặc đu tơ!
    if ((stateMode === "run" || stateMode === "swing") && !extra.isGhost) {
      for (let g = 2; g >= 1; g--) {
        ctx.save();
        ctx.globalAlpha = 0.14 / g;
        drawSpiderManPro(ctx, tier, x - g * 15, y, animTime - g * 0.045, stateMode, scale, { isGhost: true });
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    const t = animTime * 12; // Nhịp chạy nhanh linh hoạt kiểu parkour!

    // Bóng đổ dưới mặt đất (chỉ vẽ cho bản chính)
    if (!extra.isGhost && stateMode !== "swing" && stateMode !== "jump") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hào quang sấm sét xanh-vàng khi đạt Cấp 5 Tối Thượng
    if (tier >= 5 && !extra.isGhost) {
      ctx.save();
      const g = ctx.createRadialGradient(0, -44, 6, 0, -44, 66);
      g.addColorStop(0, "rgba(255,255,255,0.65)");
      g.addColorStop(0.55, "rgba(56,189,248,0.32)");
      g.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -44, 66, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Góc khớp & độ nghiêng chuẩn theo từng trạng thái điện ảnh!
    let hipY = -36;
    let bodyTilt = 0;
    let hipB = 0, kneeB = 0.2, hipF = 0, kneeF = 0.2;
    let armB = 0, elB = -0.6, armF = 0, elF = -0.6;
    let webHandF = false;
    let webHandB = false;

    if (stateMode === "idle") {
      // Tư thế ngồi xổm rình mồi đặc trưng của Người Nhện (Spider-Crouch)!
      const breathe = Math.sin(animTime * 4) * 2;
      hipY = -30 + breathe;
      bodyTilt = 0.34;
      hipB = 0.55; kneeB = 1.15;
      hipF = -0.72; kneeF = 1.15;
      armB = 0.35; elB = -0.9;
      armF = -0.55; elF = -0.55;
      webHandF = true;
    } else if (stateMode === "run") {
      // Chạy parkour đổ người 34°, đẩy gối cao, tay chĩa 2 ngón bắn tơ!
      const stride = Math.sin(t);
      const lift = Math.abs(Math.cos(t));
      hipY = -37 - lift * 7;
      bodyTilt = 0.48; // Đổ người về trước mạnh mẽ như Spider-Man chạy trên nóc nhà!
      hipF = stride * 0.92;
      kneeF = Math.max(0.18, -Math.cos(t) * 1.05 + 0.65);
      hipB = -stride * 0.92;
      kneeB = Math.max(0.18, Math.cos(t) * 1.05 + 0.65);

      armF = -stride * 0.9 - 0.35;
      elF = -1.05;
      armB = stride * 0.9 - 0.1;
      elB = -0.95;
      webHandF = true;
    } else if (stateMode === "jump") {
      // Nhào lộn 360° trên không (Acrobatic Spider-Flip!)
      hipY = -42;
      ctx.translate(0, hipY);
      ctx.rotate(animTime * 11);
      ctx.translate(0, -hipY);
      bodyTilt = 0.55;
      hipF = -1.1; kneeF = 1.6;
      hipB = -0.7; kneeB = 1.4;
      armF = -1.2; elF = -1.1;
      armB = 0.8; elB = -1.0;
    } else if (stateMode === "swing") {
      // Tư thế ĐU DÂY TƠ CON LẮC kinh điển!
      hipY = -44;
      bodyTilt = extra.swingTilt !== undefined ? extra.swingTilt : -0.25;
      hipF = -0.95; kneeF = 1.35;
      hipB = 0.35; kneeB = 0.95;
      armF = -2.75; elF = -0.15; // Tay phải vươn thẳng lên trời nắm sợi tơ!
      armB = 0.75; elB = -0.8;
      webHandB = true;
    } else if (stateMode === "attack") {
      // Tư thế BẬT NHẢY TRÊN KHÔNG BẮN TƠ 2 TAY (THWIP!!)
      hipY = -44;
      bodyTilt = 0.3;
      hipF = -0.95; kneeF = 1.35;
      hipB = 0.55; kneeB = 0.9;
      armF = -1.62; elF = -0.1; // Tay phải duỗi thẳng hướng về quái vật bắn tơ!
      armB = -1.38; elB = -0.25; // Tay trái cùng chĩa về trước bắn tơ kép!
      webHandF = true;
      webHandB = true;
    } else if (stateMode === "land") {
      // Tư thế TIẾP ĐẤT 3 ĐIỂM SIÊU ANH HÙNG (3-Point Superhero Landing!)
      hipY = -22;
      bodyTilt = 0.62;
      hipF = -1.1; kneeF = 1.55;
      hipB = 0.85; kneeB = 1.05;
      armF = -0.45; elF = -0.1; // Nắm đấm chạm mặt đất!
      armB = 1.15; elB = -0.6;
    }

    ctx.translate(0, hipY);

    // 1. Chân nhện Iron-Spider lớp sau (Tier >= 4)
    drawIronSpiderLegs(ctx, tier, animTime, true);

    // 2. Chân sau
    drawSpiderLeg(ctx, -4, 0, hipB, kneeB, tier, true);

    // 3. Thân trên nghiêng theo bodyTilt
    ctx.save();
    ctx.rotate(bodyTilt);
    drawSpiderArm(ctx, -7, -26, armB, elB, tier, true, webHandB);
    drawSpiderTorso(ctx, tier);
    drawSpiderHead(ctx, tier, stateMode === "attack", animTime);
    ctx.restore();

    // 4. Chân trước
    drawSpiderLeg(ctx, 4, 0, hipF, kneeF, tier, false);

    // 5. Tay trước (lớp trên cùng)
    ctx.save();
    ctx.rotate(bodyTilt);
    drawSpiderArm(ctx, 7, -26, armF, elF, tier, false, webHandF);
    ctx.restore();

    // 6. Chân nhện Iron-Spider lớp trước (Tier >= 4)
    drawIronSpiderLegs(ctx, tier, animTime, false);

    ctx.restore();
  }

  return {
    drawSpiderManPro
  };
})();
