// Bộ Xương 2D Thuần Nhìn Ngang 90° Lắp Ráp 29 Trang Bị (DragonBones / Spine 2D Side-Profile Rig)
// - Đã bỏ quần đùi xanh sáng: 0..2 mặc quần chiến binh đen tối giản; từ 3 trở đi chuyển thành giáp cơ khí kín hoàn toàn, KHÔNG lộ da đùi/chân!
// - Hỗ trợ đủ 6 trạng thái: "idle" | "run" | "jump" | "attack" (4 kiểu chiêu: slash/gun/energy/shield) | "hurt" | "celebrate" (giơ cao tay + vũ khí ăn mừng!)

window.DRACO_RIG = (function () {
  const ASSET_KEYS = [
    "head", "torso", "arm_u", "arm_l", "thigh", "shin",
    "boot", "shin_armor", "thigh_armor", "belt", "chest",
    "shoulder", "bracer", "gauntlet", "visor", "helmet",
    "pistol", "sword_lv1", "shield", "jetpack",
    "wing", "cannon", "sword_lv3", "crown"
  ];

  const IMGS = {};
  ASSET_KEYS.forEach((k) => {
    const im = new Image();
    im.onload = () => {
      IMGS[k] = im;
    };
    im.src = `assets/draco_rig/${k}.png?v=90deg2`;
  });

  // Lộ trình đúng 29 món trang bị cho 29 chữ cái (Lv1 -> Lv2 -> Lv3)
  const GEAR_29 = [
    { step: 1, name: "Giày Chiến Binh", level: "Lv1", img: "boot", slot: "Chân" },
    { step: 2, name: "Giáp Ống Chân", level: "Lv1", img: "shin_armor", slot: "Ống chân" },
    { step: 3, name: "Giáp Đùi Rồng", level: "Lv1", img: "thigh_armor", slot: "Đùi" },
    { step: 4, name: "Thắt Lưng Năng Lượng", level: "Lv1", img: "belt", slot: "Hông" },
    { step: 5, name: "Giáp Ngực Chiến Binh", level: "Lv1", img: "chest", slot: "Thân" },
    { step: 6, name: "Giáp Vai & Bắp Tay", level: "Lv1", img: "shoulder", slot: "Bắp tay" },
    { step: 7, name: "Giáp Ống Tay", level: "Lv1", img: "bracer", slot: "Ống tay" },
    { step: 8, name: "Găng Tay Siêu Lực", level: "Lv1", img: "gauntlet", slot: "Bàn tay" },
    { step: 9, name: "Kính Mắt Ra-đa", level: "Lv1", img: "visor", slot: "Mắt" },
    { step: 10, name: "Mũ Giáp Đầu Rồng", level: "Lv1", img: "helmet", slot: "Đầu" },
    { step: 11, name: "Súng Lục Đeo Hông", level: "Lv1", img: "pistol", slot: "Hông" },
    { step: 12, name: "Kiếm Năng Lượng", level: "Lv1", img: "sword_lv1", slot: "Tay phải" },
    { step: 13, name: "Khiên Rồng Bảo Vệ", level: "Lv1", img: "shield", slot: "Tay trái" },
    { step: 14, name: "Động Cơ Phản Lực", level: "Lv1", img: "jetpack", slot: "Lưng" },
    { step: 15, name: "Đôi Cánh Rồng Cơ Khí", level: "Lv1", img: "wing", slot: "Lưng" },
    { step: 16, name: "Pháo Vai Mini Plasma", level: "Lv1", img: "cannon", slot: "Vai" },
    { step: 17, name: "Áo Choàng Siêu Anh Hùng", level: "Lv1", img: "chest", slot: "Lưng" },
    { step: 18, name: "Lõi Năng Lượng Ngực", level: "Lv2", img: "chest", slot: "Ngực" },
    { step: 19, name: "Giày Tên Lửa Phản Lực", level: "Lv2", img: "boot", slot: "Chân" },
    { step: 20, name: "Giáp Chân Titan Vàng", level: "Lv2", img: "thigh_armor", slot: "Chân" },
    { step: 21, name: "Giáp Ngực Rồng Vàng", level: "Lv2", img: "chest", slot: "Thân" },
    { step: 22, name: "Găng Tay Sấm Sét", level: "Lv2", img: "gauntlet", slot: "Tay" },
    { step: 23, name: "Mũ Giáp Rồng Hoàng Kim", level: "Lv2", img: "helmet", slot: "Đầu" },
    { step: 24, name: "Súng Laser Siêu Tốc", level: "Lv2", img: "pistol", slot: "Hông" },
    { step: 25, name: "Khiên Rồng Bất Bại", level: "Lv2", img: "shield", slot: "Tay trái" },
    { step: 26, name: "Kiếm Sấm Sét Bùng Nổ", level: "Lv2", img: "sword_lv3", slot: "Tay phải" },
    { step: 27, name: "Đôi Cánh Rồng Lửa", level: "Lv3", img: "wing", slot: "Lưng" },
    { step: 28, name: "Đại Kiếm & Khiên Thần Thoại", level: "Lv3", img: "sword_lv3", slot: "Vũ khí" },
    { step: 29, name: "Vương Miện Vua Chữ Cái", level: "Lv3", img: "crown", slot: "Đỉnh đầu" }
  ];

  function getGearInfo(stepNumber) {
    const idx = Math.max(0, Math.min(GEAR_29.length - 1, stepNumber - 1));
    return GEAR_29[idx];
  }

  function getGearImage(imgKey) {
    return IMGS[imgKey] || null;
  }

  function drawPart(ctx, key, x, y, w, h, ax = 0.5, ay = 0.5, opts = {}) {
    const img = IMGS[key];
    if (!img) return;
    ctx.save();
    if (opts.dim) ctx.filter = "brightness(0.78)";
    if (opts.glow && opts.blur > 0) {
      ctx.shadowColor = opts.glow;
      ctx.shadowBlur = opts.blur;
    }
    ctx.drawImage(img, x - w * ax, y - h * ay, w, h);
    ctx.restore();
  }

  // Vẽ lớp lót giáp cơ khí tối màu (Under-Suit) để KHÔNG BAO GIỜ lộ da thịt khi đã lắp giáp!
  function drawTechUnderLimb(ctx, x, y, w, h, isBack) {
    ctx.save();
    ctx.fillStyle = isBack ? "#0F172A" : "#1E293B";
    ctx.strokeStyle = "#090D16";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y, w, h, w * 0.45);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Vẽ 1 chân thuần 2D nhìn ngang 90°:
  // - Khi eq >= 3: ẩn hoàn toàn đùi da trần -> bọc lót cơ khí đen + thigh_armor phủ kín 100%
  // - Khi eq >= 2: ẩn hoàn toàn cẳng chân da trần -> bọc lót cơ khí đen + shin_armor + boot liền khít!
  function drawLegBone(ctx, isBack, hipX, hipY, hipAng, kneeAng, eq, animTime, stateMode) {
    const legOpts = {
      dim: isBack,
      glow: eq >= 20 ? "#FACC15" : null,
      blur: eq >= 20 ? 9 : 0
    };

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(hipAng);

    if (eq >= 3) {
      // Đùi giáp kín hoàn toàn (KHÔNG vẽ đùi da trần!)
      drawTechUnderLimb(ctx, 0, -4, 15, 29, isBack);
      drawPart(ctx, "thigh_armor", 0, 11, 21, 30, 0.5, 0.48, legOpts);
    } else {
      // Chưa có giáp đùi -> vẽ đùi trần 90°
      drawPart(ctx, "thigh", 0, 0, 15, 29, 0.5, 0.16, { dim: isBack });
    }

    // Khớp gối
    ctx.translate(0, 22);
    ctx.rotate(kneeAng);

    if (eq >= 2) {
      // Đã có Giáp Ống Chân + Giày -> KHÔNG vẽ cẳng chân da trần nữa, liền mạch giáp từ gối xuống đế giày!
      drawTechUnderLimb(ctx, 0, -4, 13, 27, isBack);
      drawPart(ctx, "shin_armor", 0, 10, 18, 28, 0.48, 0.46, legOpts);
    } else {
      // Chưa có giáp ống chân -> vẽ chân trần
      drawPart(ctx, "shin", 1, 0, 22, 34, 0.34, 0.12, { dim: isBack });
    }

    // Món 1: Giày Chiến Binh 90° (Món 19 Lv2 phun lửa tên lửa dưới gót!)
    if (eq >= 1) {
      if (eq >= 19 && (stateMode === "run" || stateMode === "jump" || stateMode === "attack" || stateMode === "celebrate")) {
        ctx.save();
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.moveTo(-4, 29);
        ctx.lineTo(-16 - Math.sin(animTime * 30) * 5, 34);
        ctx.lineTo(2, 32);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Giữ đế giày song song mặt đất khi đứng tấn sẵn sàng chiến đấu!
      const bootFlatRot = stateMode === "idle" ? -(hipAng + kneeAng) * 0.85 : 0;
      ctx.save();
      ctx.translate(4, 22);
      ctx.rotate(bootFlatRot);
      drawPart(ctx, "boot", 0, 0, 26, 25, 0.36, 0.54, {
        dim: isBack,
        glow: eq >= 19 ? "#38BDF8" : null,
        blur: eq >= 19 ? 10 : 0
      });
      ctx.restore();
    }

    ctx.restore();
  }

  // Vẽ 1 tay thuần 2D nhìn ngang 90°:
  // - Ẩn da thịt từng đoạn ngay khi đã lắp Giáp Vai (6) / Giáp Ống Tay (7) / Găng Tay (8)
  function drawArmBone(ctx, isBack, shX, shY, shAng, elAng, eq, animTime, stateMode, extra = {}) {
    const armOpts = {
      dim: isBack,
      glow: eq >= 22 ? "#38BDF8" : null,
      blur: eq >= 22 ? 9 : 0
    };

    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(shAng);

    if (eq >= 6) {
      drawTechUnderLimb(ctx, 0, -3, 12, 23, isBack);
      drawPart(ctx, "shoulder", 0, 8, 19, 25, 0.5, 0.46, armOpts);
    } else {
      drawPart(ctx, "arm_u", 0, 0, 12, 24, 0.5, 0.16, { dim: isBack });
    }

    // Khớp khuỷu
    ctx.translate(0, 18);
    ctx.rotate(elAng);

    if (eq >= 7 && eq >= 8) {
      drawTechUnderLimb(ctx, 0, -3, 11, 22, isBack);
      drawPart(ctx, "bracer", 0, 7, 17, 21, 0.48, 0.46, armOpts);
      drawPart(ctx, "gauntlet", 2, 18, 19, 21, 0.46, 0.5, armOpts);
    } else {
      drawPart(ctx, "arm_l", 0, 0, 14, 26, 0.44, 0.14, { dim: isBack });
      if (eq >= 7) drawPart(ctx, "bracer", 0, 7, 16, 20, 0.48, 0.46, armOpts);
      if (eq >= 8) drawPart(ctx, "gauntlet", 2, 18, 18, 20, 0.46, 0.5, armOpts);
    }

    const atkStyle = extra.attackStyle || "slash";

    // Tay trước cầm VŨ KHÍ (Kiếm hoặc Súng khi dùng chiêu gun!)
    if (!isBack) {
      if (stateMode === "attack" && atkStyle === "gun" && eq >= 11) {
        // Rút súng laser cầm thẳng trên tay bắn về phía Quái Vật!
        ctx.save();
        ctx.translate(6, 20);
        ctx.rotate(1.45);
        drawPart(ctx, "pistol", 0, 0, 22, 26, 0.45, 0.55, { glow: "#38BDF8", blur: 10 });
        ctx.restore();
      } else if (eq >= 12) {
        const isLv3 = eq >= 26;
        const swordKey = isLv3 ? "sword_lv3" : "sword_lv1";
        const swordSize = eq >= 28 ? 64 : isLv3 ? 56 : 46;
        // Góc kiếm: ở tư thế sẵn sàng chiến đấu chĩa chếch uy lực về phía trước (không che mặt!), ăn mừng giơ vút lên trời!
        let swRot = 0.28;
        if (stateMode === "celebrate") swRot = -0.35;
        else if (stateMode === "attack" && atkStyle === "slash") swRot = 0.85;
        else if (stateMode === "run") swRot = 0.62;
        else if (stateMode === "idle") swRot = 0.24;

        ctx.save();
        ctx.translate(4, 21);
        ctx.rotate(swRot);
        drawPart(ctx, swordKey, 0, 0, swordSize, swordSize, 0.22, 0.8, {
          glow: eq >= 28 ? "#FACC15" : "#38BDF8",
          blur: eq >= 26 ? 13 : 6
        });
        ctx.restore();
      }
    }

    // Tay sau cầm Khiên Rồng (ẩn tạm khi đang quăng khiên Boomerang!)
    if (isBack && eq >= 13 && !(stateMode === "attack" && atkStyle === "shield")) {
      const shH = eq >= 28 ? 44 : eq >= 25 ? 38 : 32;
      const shW = shH * 0.56;
      ctx.save();
      ctx.translate(6, 17);
      ctx.rotate(-0.1);
      drawPart(ctx, "shield", 0, 0, shW, shH, 0.4, 0.5, {
        glow: eq >= 25 ? "#FACC15" : null,
        blur: eq >= 25 ? 11 : 0
      });
      ctx.restore();
    }

    ctx.restore();
  }

  // ================= HÀM VẼ CHÍNH BỘ XƯƠNG THUẦN 2D 90° =================
  function drawDracoKnight(ctx, equippedCount, x, y, animTime, stateMode = "run", scale = 1, extra = {}) {
    const eq = Math.max(0, Math.min(29, equippedCount || 0));
    if (!IMGS.head || !IMGS.torso) return;

    if (eq >= 14 && (stateMode === "run" || stateMode === "jump") && !extra.isGhost) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      drawDracoKnight(ctx, eq, x - 16, y, animTime - 0.05, stateMode, scale, { isGhost: true });
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y);
    if (extra.facing === -1) ctx.scale(-scale, scale);
    else ctx.scale(scale, scale);

    // Bóng đổ dưới chân
    if (!extra.isGhost && stateMode !== "jump") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Món 29: Hào quang Vua Chữ Cái
    if (eq >= 29 && !extra.isGhost) {
      const aura = ctx.createRadialGradient(0, -56, 8, 0, -56, 78);
      aura.addColorStop(0, "rgba(255,255,255,0.72)");
      aura.addColorStop(0.5, "rgba(250,204,21,0.38)");
      aura.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -56, 78, 0, Math.PI * 2);
      ctx.fill();
    }

    // TÍNH GÓC KHỚP 60FPS THEO TỪNG TRẠNG THÁI (idle / run / jump / attack 4 chiêu / hurt / celebrate)
    const t = animTime * 11.5;
    const atkProg = extra.attackProg !== undefined ? extra.attackProg : (animTime * 2) % 1;
    const atkStyle = extra.attackStyle || "slash";

    let hipY = -50;
    let bodyTilt = 0.05;
    let headBob = 0;
    let hipB = 0.06, kneeB = 0.04, hipF = -0.06, kneeF = 0.04;
    let armB = 0.18, elB = -0.35, armF = -0.18, elF = -0.4;

    if (stateMode === "idle") {
      // TƯ THẾ VÕ SĨ SẴN SÀNG CHIẾN ĐẤU: Hạ thấp trọng tâm, hai bàn chân bám song song chính xác tại y = 0!
      const breathe = Math.sin(animTime * 4.8);
      hipY = -52 + breathe * 2.0;
      bodyTilt = 0.22 + breathe * 0.025;
      headBob = breathe * 1.0;
      hipF = -0.52; kneeF = 0.52;
      hipB = 0.16;  kneeB = 0.06;
      armB = -0.92 + breathe * 0.06; elB = -1.05;
      armF = -0.52 - breathe * 0.06; elF = -1.18;
    } else if (stateMode === "run") {
      const s = Math.sin(t);
      const lift = Math.abs(Math.cos(t));
      hipY = -57 - lift * 5.5;
      bodyTilt = 0.22;
      hipF = s * 0.78;
      kneeF = Math.max(0.08, -Math.cos(t) * 0.92 + 0.52);
      hipB = -s * 0.78;
      kneeB = Math.max(0.08, Math.cos(t) * 0.92 + 0.52);
      armF = -s * 0.75 - 0.08;
      elF = -0.88;
      armB = s * 0.75 - 0.05;
      elB = -0.85;
    } else if (stateMode === "jump") {
      hipY = -62;
      bodyTilt = 0.2;
      hipF = -0.78; kneeF = 1.25;
      hipB = 0.35; kneeB = 0.9;
      armF = -1.35; elF = -0.5;
      armB = 0.65; elB = -0.6;
    } else if (stateMode === "hurt") {
      hipY = -54;
      bodyTilt = -0.22;
      hipF = -0.35; kneeF = 0.55;
      hipB = 0.35; kneeB = 0.45;
      armF = -0.65; elF = -1.1;
      armB = -1.1; elB = -0.7;
    } else if (stateMode === "defend") {
      // TƯ THẾ DỰNG KHIÊN RỒNG CHẶN CHƯỞNG LỰC BẠO KÍCH!
      hipY = -50;
      bodyTilt = 0.18;
      hipF = -0.62; kneeF = 0.62;
      hipB = 0.36; kneeB = 0.14;
      armF = -1.35; elF = -0.55;
      armB = -1.45; elB = -0.45;
    } else if (stateMode === "defeated") {
      // TƯ THẾ BỊ ĐÁNH HẠ QUỲ GỤC (KHI CHỌN SAI CHỮ HOẶC HẾT 5 GIÂY!)
      hipY = -28;
      bodyTilt = -0.68;
      headBob = 4;
      hipF = 0.45; kneeF = 1.35;
      hipB = 0.82; kneeB = 1.2;
      armF = 0.55; elF = -0.4;
      armB = 0.85; elB = -0.3;
    } else if (stateMode === "celebrate") {
      const hop = Math.abs(Math.sin(animTime * 8)) * 14;
      hipY = -58 - hop;
      bodyTilt = -0.06;
      headBob = -2;
      hipF = -0.25 - hop * 0.02; kneeF = 0.25 + hop * 0.03;
      hipB = 0.22; kneeB = 0.2 + hop * 0.02;
      armF = -2.72 + Math.sin(animTime * 12) * 0.16;
      elF = -0.15;
      armB = -2.35 - Math.sin(animTime * 12) * 0.16;
      elB = -0.2;
    } else if (stateMode === "attack") {
      const swingCurve = Math.sin(atkProg * Math.PI);
      hipY = -57;
      hipF = -0.45; kneeF = 0.55;
      hipB = 0.42; kneeB = 0.3;

      if (atkStyle === "slash") {
        // Kiểu 1: Chém Kiếm / Đấm Cận Chiến vòng cung cực mạnh!
        bodyTilt = 0.15 + swingCurve * 0.22;
        armF = -2.5 + atkProg * 2.2; // Vung từ trên cao chém xuống!
        elF = -0.18;
        armB = 0.35; elB = -0.65;
      } else if (atkStyle === "gun") {
        // Kiểu 2: Chĩa Súng Laser / Pháo Vai bắn thẳng!
        bodyTilt = 0.12 - swingCurve * 0.08;
        armF = -1.48 - swingCurve * 0.12;
        elF = -0.08;
        armB = -0.4; elB = -0.8;
      } else if (atkStyle === "energy") {
        // Kiểu 3: Tung 2 tay đẩy Chưởng Lực Chữ Cái!
        bodyTilt = 0.28;
        armF = -1.52; elF = -0.05;
        armB = -1.35; elB = -0.1;
      } else {
        // Kiểu 4: Ném Khiên Boomerang xoay tít về phía Quái Vật!
        bodyTilt = 0.25;
        armB = -1.65 + swingCurve * 0.5;
        elB = -0.1;
        armF = 0.65; elF = -0.5;
      }
    }

    ctx.translate(0, hipY);

    // 1. LỚP SAU LƯNG: Áo choàng (17), Đôi Cánh Rồng (15/27), Jetpack (14)
    ctx.save();
    ctx.rotate(bodyTilt);
    if (eq >= 17) {
      const wave = Math.sin(animTime * 10) * 6;
      ctx.fillStyle = "#DC2626";
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-7, -36);
      ctx.quadraticCurveTo(-34, -14 + wave, -42, 18 + wave);
      ctx.lineTo(-16, 20 - wave * 0.5);
      ctx.quadraticCurveTo(-14, -6, -4, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (eq >= 15) {
      const wingFlap = Math.sin(animTime * (stateMode === "jump" || stateMode === "celebrate" ? 16 : 6.5)) * 0.22;
      const wSize = eq >= 27 ? 72 : 56;
      ctx.save();
      ctx.translate(-9, -28);
      ctx.rotate(-0.14 + wingFlap);
      drawPart(ctx, "wing", 0, 0, wSize, wSize * 0.9, 0.88, 0.48, {
        glow: eq >= 27 ? "#F97316" : null,
        blur: eq >= 27 ? 13 : 0
      });
      ctx.restore();
    }
    if (eq >= 14) {
      drawPart(ctx, "jetpack", -14, -22, 28, 30, 0.5, 0.5);
      if (stateMode === "run" || stateMode === "jump" || stateMode === "attack" || stateMode === "celebrate") {
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.moveTo(-18, -7);
        ctx.lineTo(-24, 10 + Math.sin(animTime * 35) * 6);
        ctx.lineTo(-12, -7);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. CHÂN SAU
    drawLegBone(ctx, true, -2, 2, hipB, kneeB, eq, animTime, stateMode);

    // 3. TAY SAU + KHIÊN RỒNG
    ctx.save();
    ctx.rotate(bodyTilt);
    drawArmBone(ctx, true, 1, -33, armB, elB, eq, animTime, stateMode, extra);
    ctx.restore();

    // 4. THÂN TRÊN 90° & HÔNG (Bỏ hẳn quần đùi xanh sáng! Dùng quần chiến binh đen ở cấp 0-2, giáp hông cơ khí kín ở cấp 3+!)
    ctx.save();
    ctx.rotate(bodyTilt);
    if (eq >= 5) {
      // Đã có Giáp Ngực -> ẩn thân da trần, vẽ cổ trụ giáp tối màu + chest phủ kín!
      drawTechUnderLimb(ctx, 0, -40, 20, 42, false);
      drawPart(ctx, "chest", 1, -23, 33, 44, 0.48, 0.52, {
        glow: eq >= 21 ? "#FACC15" : eq >= 18 ? "#38BDF8" : null,
        blur: eq >= 21 ? 12 : eq >= 18 ? 9 : 0
      });
      if (eq >= 18) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.85)";
        ctx.beginPath();
        ctx.arc(11, -28, 4.2 + Math.sin(animTime * 12) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      drawPart(ctx, "torso", 0, -20, 22, 46, 0.5, 0.52);
    }

    // Món 16: Pháo Vai Mini Plasma 90°
    if (eq >= 16) {
      drawPart(ctx, "cannon", -4, -40, 30, 19, 0.35, 0.6, {
        glow: stateMode === "attack" ? "#38BDF8" : null,
        blur: stateMode === "attack" ? 12 : 0
      });
    }

    // 5. ĐẦU TRỌC 90° + KÍNH RA-ĐA (9) + MŨ GIÁP ĐẦU RỒNG (10/23) + VƯƠNG MIỆN (29)
    ctx.save();
    ctx.translate(1, -40 + headBob);
    ctx.rotate(stateMode === "run" ? -0.1 : 0);

    if (eq < 10) {
      drawPart(ctx, "head", 0, 2, 27, 34, 0.44, 0.92);
      if (eq >= 9) {
        drawPart(ctx, "visor", 6, -15, 22, 10, 0.45, 0.5, { glow: "#38BDF8", blur: 6 });
      }
    } else {
      drawPart(ctx, "helmet", 1, 4, 35, 42, 0.48, 0.88, {
        glow: eq >= 23 ? "#FACC15" : null,
        blur: eq >= 23 ? 12 : 0
      });
    }

    if (eq >= 29) {
      drawPart(ctx, "crown", 1, -26, 30, 26, 0.48, 0.72, { glow: "#FACC15", blur: 14 });
    }
    ctx.restore();
    ctx.restore(); // Kết thúc xoay thân trên

    // PHẦN HÔNG (THAY THẾ HOÀN TOÀN QUẦN ĐÙI XANH VÔ DUYÊN!):
    // - Cấp 0-2: Quần thể thao chiến binh màu than đen tối giản, gọn gàng
    // - Cấp 3+: Giáp hông cơ khí đen-đỏ-vàng đồng bộ 100% với bộ giáp Rồng!
    ctx.save();
    ctx.fillStyle = eq >= 3 ? "#1E293B" : "#334155";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-11, -9, 23, 18, 7);
    ctx.fill();
    ctx.stroke();
    if (eq >= 3) {
      // Mảnh giáp hông đỏ-vàng che khớp nối đùi cực ngầu!
      ctx.fillStyle = "#B91C1C";
      ctx.beginPath();
      ctx.roundRect(-7, -6, 17, 11, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Món 4: Thắt Lưng Rồng 90°
    if (eq >= 4) {
      drawPart(ctx, "belt", 1, -6, 28, 13, 0.5, 0.5, {
        glow: eq >= 21 ? "#FACC15" : null,
        blur: eq >= 21 ? 8 : 0
      });
    }

    // Món 11: Súng Lục Đeo Hông 90° (ẩn tạm khi đang rút súng bắn!)
    if (eq >= 11 && !(stateMode === "attack" && atkStyle === "gun")) {
      drawPart(ctx, "pistol", -2, 2, 16, 20, 0.5, 0.45, {
        glow: eq >= 24 ? "#38BDF8" : null,
        blur: eq >= 24 ? 10 : 0
      });
    }

    // 6. CHÂN TRƯỚC
    drawLegBone(ctx, false, 1, 2, hipF, kneeF, eq, animTime, stateMode);

    // 7. TAY TRƯỚC + VŨ KHÍ (Lớp trên cùng)
    ctx.save();
    ctx.rotate(bodyTilt);
    drawArmBone(ctx, false, -1, -33, armF, elF, eq, animTime, stateMode, extra);
    ctx.restore();

    // 8. KHIÊN NĂNG LƯỢNG CHỮ CÁI KHỔNG LỒ DỰNG TRƯỚC MẶT KHI ĐỠ ĐÒN BẠO KÍCH ("defend")!
    if (stateMode === "defend" && !extra.isGhost) {
      ctx.save();
      const pulse = 1 + Math.sin(animTime * 22) * 0.06;
      ctx.translate(30, -18);
      ctx.scale(pulse, pulse);

      // Vòm chắn năng lượng kim cương xanh-vàng rực sáng
      const sg = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
      sg.addColorStop(0, "rgba(254, 240, 138, 0.92)");
      sg.addColorStop(0.55, "rgba(56, 189, 248, 0.72)");
      sg.addColorStop(1, "rgba(37, 99, 235, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(4, 0, 26, 54, 0, 0, Math.PI * 2);
      ctx.fill();

      if (IMGS.shield) {
        ctx.drawImage(IMGS.shield, -18, -32, 36, 64);
      }
      ctx.strokeStyle = "#FEF08A";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(8, 0, 46, -Math.PI * 0.44, Math.PI * 0.44);
      ctx.stroke();

      if (extra.shieldChar) {
        ctx.font = "bold 26px Andika, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 4;
        ctx.strokeText(extra.shieldChar, 0, 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(extra.shieldChar, 0, 2);
      }
      ctx.restore();
    }

    // Sao choáng váng khi bị đánh hạ ("defeated")
    if (stateMode === "defeated" && !extra.isGhost) {
      ctx.save();
      ctx.font = "18px sans-serif";
      ctx.textAlign = "center";
      const ang = animTime * 7;
      ctx.fillText("💫", -14 + Math.cos(ang) * 12, -48 + Math.sin(ang) * 4);
      ctx.fillText("⭐", -14 - Math.cos(ang) * 12, -52 - Math.sin(ang) * 4);
      ctx.restore();
    }

    ctx.restore();
  }

  // Hiệu ứng món trang bị mới rơi từ Quái Vật bay thẳng vào người nhân vật lắp "CẠCH!"
  function drawEquipFlyIn(ctx, stepNumber, fromX, fromY, toX, toY, prog) {
    const info = getGearInfo(stepNumber);
    const img = IMGS[info.img];
    const t = Math.max(0, Math.min(1, prog));
    const cx = fromX + (toX - fromX) * t;
    const cy = fromY + (toY - fromY) * t - Math.sin(t * Math.PI) * 95;
    const sz = 68 * (1 + Math.sin(t * Math.PI) * 0.45);

    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, sz * 0.72);
    g.addColorStop(0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.5, "rgba(250,204,21,0.65)");
    g.addColorStop(1, "rgba(250,204,21,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, sz * 0.72, 0, Math.PI * 2);
    ctx.fill();

    if (img) {
      ctx.translate(cx, cy);
      ctx.rotate((1 - t) * Math.PI * 2);
      ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
    }
    ctx.restore();
  }

  return {
    GEAR_29,
    getGearInfo,
    getGearImage,
    drawDracoKnight,
    drawEquipFlyIn
  };
})();
