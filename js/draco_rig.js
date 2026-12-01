// Bộ Xương 2D Thuần Nhìn Ngang 90° Lắp Ráp 29 Trang Bị (DragonBones / Spine 2D Side-Profile Rig)
// Đã hiệu chỉnh giải phẫu & cắt khít 100% tất cả 24 mảnh giáp:
// - Món 1 (Giày): Cắt gọn ống chân trần nằm hoàn toàn bên trong cổ giày -> KHÔNG BAO GIỜ lộ gót/ngón chân trần ra ngoài giày!
// - Món 6-8 (Giáp Vai, Ống Tay, Găng Tay): Bù góc nghiêng gốc của sprite để thẳng trục xương cẳng tay, kích thước cân đối chuẩn giải phẫu!
// - Món 13/25 (Khiên Rồng): Tự động giữ phương thẳng đứng hướng về phía trước thay vì bị lật ngang theo góc gập khuỷu tay!
// - Món 29 (Mũ Vua Rồng Có Cánh Hoàng Kim): Thay thế mũ cấp thấp gọn gàng, uy nghi, không chồng 2 mũ lên nhau!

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
    im.src = `assets/draco_rig/${k}.png?v=clean29`;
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
    ctx.translate(x, y);
    if (opts.rot) ctx.rotate(opts.rot);
    if (opts.dim) ctx.filter = "brightness(0.76)";
    if (opts.glow && opts.blur > 0) {
      ctx.shadowColor = opts.glow;
      ctx.shadowBlur = opts.blur;
    }
    ctx.drawImage(img, -w * ax, -h * ay, w, h);
    ctx.restore();
  }

  // Lớp lót giáp cơ khí tối màu (Under-Suit) che kín các khớp nối khi đã mặc giáp
  function drawTechUnderLimb(ctx, x, y, w, h, isBack) {
    ctx.save();
    ctx.fillStyle = isBack ? "#0F172A" : "#1E293B";
    ctx.strokeStyle = "#090D16";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y, w, h, w * 0.45);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ================= VẼ XƯƠNG CHÂN 90° (KHÔNG BAO GIỜ LỘ BÀN CHÂN TRẦN KHI MẶC GIÀY!) =================
  function drawLegBone(ctx, isBack, hipX, hipY, hipAng, kneeAng, eq, animTime, stateMode) {
    const legOpts = {
      dim: isBack,
      glow: eq >= 20 ? "#FACC15" : null,
      blur: eq >= 20 ? 8 : 0
    };

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(hipAng);

    // 1. ĐÙI (Từ hông 0 -> gối 21)
    if (eq >= 3) {
      drawTechUnderLimb(ctx, 0, -2, 13, 24, isBack);
      drawPart(ctx, "thigh_armor", 0, 0, 16, 26, 0.5, 0.12, legOpts);
    } else {
      drawPart(ctx, "thigh", 0, 0, 14, 26, 0.5, 0.14, { dim: isBack });
    }

    // 2. KHỚP GỐI -> ỐNG CHÂN & BÀN CHÂN/GIÀY (Từ gối 0 -> đế chân 27)
    ctx.translate(0, 21);
    ctx.rotate(kneeAng);

    if (eq >= 2) {
      // Đã có Giáp Ống Chân + Giày: Bọc lót cơ khí gọn bên trong + shin_armor khớp hoàn toàn vào cổ giày!
      drawTechUnderLimb(ctx, 0, 0, 8.5, 18, isBack);
      drawPart(ctx, "shin_armor", 0, 0, 13.5, 23, 0.5, 0.10, legOpts);
    } else if (eq === 1) {
      // CHỈ MỚI MẶC GIÀY (eq === 1): Cắt (clip) phần ống chân trần ở y = 13 (nằm sâu trong ống giày),
      // XÓA SẠCH 100% cổ chân, gót chân & ngón chân trần nên KHÔNG BAO GIỜ bị lộ chân ra ngoài giày!
      ctx.save();
      ctx.beginPath();
      ctx.rect(-20, -4, 40, 17);
      ctx.clip();
      drawPart(ctx, "shin", 0, 0, 18, 29, 0.34, 0.10, { dim: isBack });
      ctx.restore();
    } else {
      // Cấp 0 tay không chân đất: vẽ trọn vẹn chân trần chạm đất tại y = 27
      drawPart(ctx, "shin", 0, 0, 18, 30, 0.34, 0.10, { dim: isBack });
    }

    // 3. MÓN 1: GIÀY CHIẾN BINH (Món 19 Lv2 có lửa phản lực dưới đế!)
    if (eq >= 1) {
      if (eq >= 19 && (stateMode === "run" || stateMode === "jump" || stateMode === "attack" || stateMode === "celebrate")) {
        ctx.save();
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.moveTo(-4, 26);
        ctx.lineTo(-15 - Math.sin(animTime * 30) * 5, 31);
        ctx.lineTo(2, 28);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // Giữ đế giày đặt phẳng tự nhiên trên mặt đường khi đứng thủ thế
      const totalLegAngle = hipAng + kneeAng;
      const bootFlatRot = stateMode === "idle" || stateMode === "defend" ? -totalLegAngle : 0;
      drawPart(ctx, "boot", 1, 17.5, 22, 21.5, 0.34, 0.54, {
        rot: bootFlatRot,
        dim: isBack,
        glow: eq >= 19 ? "#38BDF8" : null,
        blur: eq >= 19 ? 9 : 0
      });
    }

    ctx.restore();
  }

  // ================= VẼ XƯƠNG TAY 90° ( CHUẨN TRỤC GIẢI PHẪU KHI MẶC GIÁP VAI / ỐNG TAY / GĂNG TAY!) =================
  function drawArmBone(ctx, isBack, shX, shY, shAng, elAng, bodyTilt, eq, animTime, stateMode, extra = {}) {
    const armOpts = {
      dim: isBack,
      glow: eq >= 22 ? "#38BDF8" : null,
      blur: eq >= 22 ? 8 : 0
    };

    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(shAng);

    // 1. BẮP TAY TRÊN (Đặt tâm xoay đúng ổ khớp bả vai 0.46, 0.28 để che kín 100% hốc vai của Giáp Ngực ở mọi góc vung tay!)
    let elbowDist = 16.5;
    if (eq >= 6) {
      elbowDist = 15.2;
      if (eq >= 7) {
        drawTechUnderLimb(ctx, 0, -1, 9.5, 16.5, isBack);
      } else {
        drawPart(ctx, "arm_u", 0, -1, 11.5, 19.5, 0.50, 0.16, { dim: isBack });
      }
      drawPart(ctx, "shoulder", 0, 0, 17.5, 23, 0.46, 0.28, armOpts);
    } else {
      drawPart(ctx, "arm_u", 0, 0, 11.5, 21, 0.50, 0.16, { dim: isBack });
    }

    // 2. KHỚP KHUỶU -> CẲNG TAY & BÀN TAY/GĂNG TAY
    // Lưu ý: ảnh gốc bracer.png & gauntlet.png vẽ chéo xuống-phải ~20°, nên xoay bù +0.33 rad để thẳng tắp 100% với trục xương!
    ctx.translate(0, elbowDist);
    ctx.rotate(elAng);

    if (eq >= 8) {
      // Đã có đủ Giáp Ống Tay (7) + Găng Tay (8): Lồng cổ găng tay vào dưới ống tay, tỷ lệ thon gọn chuẩn chiến binh!
      drawTechUnderLimb(ctx, 0, -2, 9.5, 18, isBack);
      drawPart(ctx, "gauntlet", 0.5, 11.5, 13, 15.5, 0.44, 0.24, { ...armOpts, rot: 0.32 });
      drawPart(ctx, "bracer", 0, 0, 12.5, 17.5, 0.44, 0.12, { ...armOpts, rot: 0.34 });
    } else if (eq === 7) {
      // Mới có Giáp Ống Tay (7), chưa có Găng Tay (8): Cắt chỉ hiện nắm tay trần bên dưới ống giáp!
      ctx.save();
      ctx.beginPath();
      ctx.rect(-15, 12, 32, 16);
      ctx.clip();
      drawPart(ctx, "arm_l", 0, 0, 12.5, 22.5, 0.44, 0.12, { dim: isBack });
      ctx.restore();
      drawPart(ctx, "bracer", 0, 0, 12.5, 17.5, 0.44, 0.12, { ...armOpts, rot: 0.34 });
    } else {
      // Tay trần (eq < 7)
      drawPart(ctx, "arm_l", 0, 0, 12.5, 22.5, 0.44, 0.12, { dim: isBack });
    }

    const atkStyle = extra.attackStyle || "slash";
    const worldForearmAngle = bodyTilt + shAng + elAng;

    // 3. VŨ KHÍ TAY TRƯỚC (KIẾM NĂNG LƯỢNG HOẶC SÚNG LASER KHI BẮN!)
    if (!isBack) {
      if (stateMode === "attack" && atkStyle === "gun" && eq >= 11) {
        // Súng Laser gọn gàng chĩa thẳng từ nắm đấm về phía Quái Vật (không vẽ cả bao da đeo đùi lên tay!)
        ctx.save();
        ctx.translate(2, 19);
        ctx.rotate(-worldForearmAngle);
        ctx.fillStyle = "#1E293B";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(0, -6, 22, 9, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = eq >= 24 ? "#FACC15" : "#38BDF8";
        ctx.fillRect(5, -4, 16, 4);
        ctx.restore();
      } else if (eq >= 12) {
        const isLv3 = eq >= 26;
        const swordKey = isLv3 ? "sword_lv3" : "sword_lv1";
        const swordSize = eq >= 28 ? 58 : isLv3 ? 52 : 44;

        // Tính góc thanh kiếm theo không gian thế giới để kiếm luôn chĩa uy dũng về phía trước, KHÔNG cắt ngang mặt nhân vật!
        let targetWorldSwordRot = 0.18; // Mặc định chếch 35° về phía trước-trên (vì ảnh kiếm chéo -45° sẵn!)
        if (stateMode === "celebrate") {
          targetWorldSwordRot = -0.58; // Giơ thẳng thanh kiếm vút lên bầu trời ăn mừng!
        } else if (stateMode === "attack" && atkStyle === "slash") {
          const p = extra.attackProg !== undefined ? extra.attackProg : 0.5;
          targetWorldSwordRot = -0.95 + p * 2.15; // Vung từ đỉnh đầu chém mạnh xuống phía trước!
        } else if (stateMode === "run") {
          targetWorldSwordRot = 0.42;
        } else if (stateMode === "defend") {
          targetWorldSwordRot = -0.25;
        }

        ctx.save();
        ctx.translate(2, 18.5);
        ctx.rotate(targetWorldSwordRot - worldForearmAngle);
        drawPart(ctx, swordKey, 0, 0, swordSize, swordSize, 0.24, 0.76, {
          glow: eq >= 28 ? "#FACC15" : "#38BDF8",
          blur: eq >= 26 ? 12 : 5
        });
        ctx.restore();
      }
    }

    // 4. KHIÊN RỒNG TAY SAU (Giữ phương thẳng đứng hướng về phía trước, KHÔNG bị lật ngang theo khuỷu tay!)
    if (isBack && eq >= 13 && stateMode !== "defend" && !(stateMode === "attack" && atkStyle === "shield")) {
      const shH = eq >= 28 ? 40 : eq >= 25 ? 36 : 31;
      const shW = shH * 0.46;
      const targetShieldWorldRot = stateMode === "celebrate" ? -0.22 : 0.06;
      ctx.save();
      ctx.translate(2, 16);
      ctx.rotate(targetShieldWorldRot - worldForearmAngle);
      drawPart(ctx, "shield", 4, 0, shW, shH, 0.45, 0.5, {
        glow: eq >= 25 ? "#FACC15" : null,
        blur: eq >= 25 ? 10 : 0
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
      ctx.ellipse(1, 1.5, 22, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Món 29: Hào quang Vua Chữ Cái
    if (eq >= 29 && !extra.isGhost) {
      const aura = ctx.createRadialGradient(0, -54, 8, 0, -54, 76);
      aura.addColorStop(0, "rgba(255,255,255,0.70)");
      aura.addColorStop(0.5, "rgba(250,204,21,0.36)");
      aura.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -54, 76, 0, Math.PI * 2);
      ctx.fill();
    }

    // TÍNH GÓC KHỚP 60FPS CHUẨN LOGIC VÕ THUẬT & GIẢI PHẪU
    const t = animTime * 11.5;
    const atkProg = extra.attackProg !== undefined ? extra.attackProg : (animTime * 2) % 1;
    const atkStyle = extra.attackStyle || "slash";

    let hipY = -49;
    let bodyTilt = 0.06;
    let headBob = 0;
    let hipB = 0.08, kneeB = 0.05, hipF = -0.10, kneeF = 0.08;
    let armB = -0.45, elB = -0.65, armF = -0.25, elF = -0.75;

    if (stateMode === "idle") {
      // TƯ THẾ VÕ SĨ SẴN SÀNG CHIẾN ĐẤU: Hai bàn chân bám chặt mặt đường y=0, tay thủ gọn trước ngực (không che mặt!)
      const breathe = Math.sin(animTime * 4.6);
      hipY = -48 + breathe * 1.2;
      bodyTilt = 0.14 + breathe * 0.02;
      headBob = breathe * 0.8;
      hipF = -0.38; kneeF = 0.40;
      hipB = 0.18;  kneeB = 0.08;
      armB = -0.72 + breathe * 0.05; elB = -0.72;
      armF = -0.32 - breathe * 0.05; elF = -0.82;
    } else if (stateMode === "run") {
      const s = Math.sin(t);
      const lift = Math.abs(Math.cos(t));
      hipY = -51 - lift * 4.5;
      bodyTilt = 0.20;
      hipF = s * 0.72;
      kneeF = Math.max(0.08, -Math.cos(t) * 0.82 + 0.48);
      hipB = -s * 0.72;
      kneeB = Math.max(0.08, Math.cos(t) * 0.82 + 0.48);
      armF = -s * 0.68 - 0.12;
      elF = -0.78;
      armB = s * 0.68 - 0.12;
      elB = -0.75;
    } else if (stateMode === "jump") {
      hipY = -56;
      bodyTilt = 0.18;
      hipF = -0.72; kneeF = 1.15;
      hipB = 0.32;  kneeB = 0.85;
      armF = -1.25; elF = -0.45;
      armB = 0.45;  elB = -0.55;
    } else if (stateMode === "hurt") {
      hipY = -48;
      bodyTilt = -0.20;
      hipF = -0.30; kneeF = 0.45;
      hipB = 0.30;  kneeB = 0.35;
      armF = -0.55; elF = -0.90;
      armB = -0.85; elB = -0.65;
    } else if (stateMode === "defend") {
      // DỰNG KHIÊN RỒNG CHẶN ĐÒN BẠO KÍCH
      hipY = -47;
      bodyTilt = 0.16;
      hipF = -0.48; kneeF = 0.52;
      hipB = 0.30;  kneeB = 0.12;
      armF = -1.05; elF = -0.50;
      armB = -1.15; elB = -0.40;
    } else if (stateMode === "defeated") {
      // QUỲ GỤC KHI TRÚNG ĐÒN BẠO KÍCH
      hipY = -28;
      bodyTilt = -0.62;
      headBob = 4;
      hipF = 0.42; kneeF = 1.30;
      hipB = 0.78; kneeB = 1.15;
      armF = 0.48; elF = -0.38;
      armB = 0.78; elB = -0.30;
    } else if (stateMode === "celebrate") {
      const hop = Math.abs(Math.sin(animTime * 8)) * 12;
      hipY = -52 - hop;
      bodyTilt = -0.05;
      headBob = -1.5;
      hipF = -0.22 - hop * 0.015; kneeF = 0.24 + hop * 0.02;
      hipB = 0.20;  kneeB = 0.18 + hop * 0.02;
      armF = -2.82 + Math.sin(animTime * 12) * 0.12;
      elF = -0.08;
      armB = -2.42 - Math.sin(animTime * 12) * 0.12;
      elB = -0.15;
    } else if (stateMode === "attack") {
      const swingCurve = Math.sin(atkProg * Math.PI);
      hipY = -49;
      hipF = -0.42; kneeF = 0.48;
      hipB = 0.34;  kneeB = 0.22;

      if (atkStyle === "slash") {
        bodyTilt = 0.14 + swingCurve * 0.18;
        armF = -2.15 + atkProg * 1.95;
        elF = -0.22;
        armB = 0.28; elB = -0.62;
      } else if (atkStyle === "gun") {
        bodyTilt = 0.10 - swingCurve * 0.06;
        armF = -1.42 - swingCurve * 0.08;
        elF = -0.12;
        armB = -0.45; elB = -0.72;
      } else if (atkStyle === "energy") {
        bodyTilt = 0.24;
        armF = -1.42; elF = -0.08;
        armB = -1.28; elB = -0.12;
      } else {
        bodyTilt = 0.22;
        armB = -1.52 + swingCurve * 0.45;
        elB = -0.12;
        armF = 0.48; elF = -0.52;
      }
    }

    ctx.translate(0, hipY);

    // 1. LỚP SAU LƯNG: Áo choàng (17), Đôi Cánh Rồng (15/27), Jetpack (14)
    ctx.save();
    ctx.rotate(bodyTilt);
    if (eq >= 17) {
      const wave = Math.sin(animTime * 10) * 5;
      ctx.fillStyle = "#DC2626";
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-7, -36);
      ctx.quadraticCurveTo(-32, -14 + wave, -40, 18 + wave);
      ctx.lineTo(-15, 20 - wave * 0.5);
      ctx.quadraticCurveTo(-13, -6, -4, -34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    if (eq >= 15) {
      const wingFlap = Math.sin(animTime * (stateMode === "jump" || stateMode === "celebrate" ? 16 : 6.5)) * 0.20;
      const wSize = eq >= 27 ? 68 : 54;
      drawPart(ctx, "wing", -8, -28, wSize, wSize * 0.88, 0.88, 0.48, {
        rot: -0.14 + wingFlap,
        glow: eq >= 27 ? "#F97316" : null,
        blur: eq >= 27 ? 12 : 0
      });
    }
    if (eq >= 14) {
      drawPart(ctx, "jetpack", -13, -22, 26, 29, 0.5, 0.5);
      if (stateMode === "run" || stateMode === "jump" || stateMode === "attack" || stateMode === "celebrate") {
        ctx.fillStyle = "#38BDF8";
        ctx.beginPath();
        ctx.moveTo(-17, -7);
        ctx.lineTo(-22, 10 + Math.sin(animTime * 35) * 5);
        ctx.lineTo(-11, -7);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. CHÂN SAU
    drawLegBone(ctx, true, -2, 1, hipB, kneeB, eq, animTime, stateMode);

    // 3. TAY SAU + KHIÊN RỒNG
    const backShX = eq >= 5 ? 3.5 : 2.0;
    const frontShX = eq >= 5 ? -5.2 : -3.0;
    const frontShY = eq >= 5 ? -31.5 : -32.5;

    ctx.save();
    ctx.rotate(bodyTilt);
    drawArmBone(ctx, true, backShX, -32.5, armB, elB, bodyTilt, eq, animTime, stateMode, extra);
    ctx.restore();

    // 4. THÂN TRÊN 90° & GIÁP NGỰC (5/18/21)
    ctx.save();
    ctx.rotate(bodyTilt);
    if (eq >= 5) {
      // Cổ giáp lót gọn gàng (không thừa vệt đen sau lưng eo!)
      drawTechUnderLimb(ctx, 0, -41, 13, 24, false);
      drawPart(ctx, "chest", 1, -22, 31, 43, 0.48, 0.52, {
        glow: eq >= 21 ? "#FACC15" : eq >= 18 ? "#38BDF8" : null,
        blur: eq >= 21 ? 11 : eq >= 18 ? 8 : 0
      });
      // Đệm cầu vai giáp đỏ-vàng che kín mép trên hốc nách khi cánh tay giơ cao hết cỡ!
      if (eq >= 6) {
        ctx.fillStyle = "#991B1B";
        ctx.strokeStyle = "#0F172A";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(frontShX - 1, frontShY - 1, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      if (eq >= 18) {
        ctx.fillStyle = "rgba(56, 189, 248, 0.90)";
        ctx.beginPath();
        ctx.arc(10.5, -27, 3.8 + Math.sin(animTime * 12) * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      drawPart(ctx, "torso", 0, -20, 21, 45, 0.5, 0.52);
    }

    // Món 16: Pháo Vai Mini Plasma 90°
    if (eq >= 16) {
      drawPart(ctx, "cannon", -3, -39, 28, 18, 0.36, 0.62, {
        glow: stateMode === "attack" ? "#38BDF8" : null,
        blur: stateMode === "attack" ? 11 : 0
      });
    }

    // 5. ĐẦU TRỌC 90° + KÍNH RA-ĐA (9) + MŨ RỒNG (10..28) + MŨ VUA RỒNG CÓ CÁNH (29)
    ctx.save();
    ctx.translate(1, -39 + headBob);
    ctx.rotate(stateMode === "run" ? -0.08 : 0);

    if (eq < 10) {
      drawPart(ctx, "head", 0, 2, 26, 33, 0.44, 0.92);
      if (eq >= 9) {
        // Kính Ra-đa đã cắt sạch viền thừa -> ôm chuẩn sống mũi & vành tai!
        drawPart(ctx, "visor", 1, -13.5, 22, 8.2, 0.46, 0.5, { glow: "#38BDF8", blur: 5 });
      }
    } else if (eq < 29) {
      drawPart(ctx, "helmet", 1, 4, 33, 40, 0.48, 0.88, {
        glow: eq >= 23 ? "#FACC15" : null,
        blur: eq >= 23 ? 11 : 0
      });
    } else {
      // Món 29 Tối Thượng: Mũ Giáp Vua Rồng Có Cánh Hoàng Kim thay thế hoàn toàn mũ cũ!
      drawPart(ctx, "crown", 1, 4, 37, 40, 0.48, 0.88, { glow: "#FACC15", blur: 13 });
    }
    ctx.restore();
    ctx.restore(); // Kết thúc xoay thân trên

    // 6. PHẦN HÔNG & ĐAI LƯNG (4)
    ctx.save();
    ctx.fillStyle = eq >= 3 ? "#1E293B" : "#334155";
    ctx.strokeStyle = "#0F172A";
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.roundRect(-10.5, -8.5, 22, 16.5, 6.5);
    ctx.fill();
    ctx.stroke();
    if (eq >= 3) {
      ctx.fillStyle = "#B91C1C";
      ctx.beginPath();
      ctx.roundRect(-6.5, -5.5, 15.5, 10, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    if (eq >= 4) {
      drawPart(ctx, "belt", 0.5, -4.5, 24, 10.5, 0.5, 0.5, {
        glow: eq >= 21 ? "#FACC15" : null,
        blur: eq >= 21 ? 7 : 0
      });
    }

    // 7. CHÂN TRƯỚC
    drawLegBone(ctx, false, 1, 1, hipF, kneeF, eq, animTime, stateMode);

    // Món 11: Bao Súng Lục Đeo Đùi/Hông (nằm gọn bên ngoài đùi trước!)
    if (eq >= 11 && !(stateMode === "attack" && atkStyle === "gun")) {
      ctx.save();
      ctx.translate(1, 1);
      ctx.rotate(hipF * 0.75);
      drawPart(ctx, "pistol", 0, 7, 13.5, 19.5, 0.5, 0.45, {
        glow: eq >= 24 ? "#38BDF8" : null,
        blur: eq >= 24 ? 8 : 0
      });
      ctx.restore();
    }

    // 8. TAY TRƯỚC + VŨ KHÍ (Đặt khít chính tâm hốc vai frontShX, frontShY của Giáp Ngực!)
    ctx.save();
    ctx.rotate(bodyTilt);
    drawArmBone(ctx, false, frontShX, frontShY, armF, elF, bodyTilt, eq, animTime, stateMode, extra);
    ctx.restore();

    // 9. KHIÊN NĂNG LƯỢNG CHỮ CÁI KHỔNG LỒ DỰNG TRƯỚC MẶT KHI ĐỠ ĐÒN BẠO KÍCH ("defend")!
    if (stateMode === "defend" && !extra.isGhost) {
      ctx.save();
      const pulse = 1 + Math.sin(animTime * 22) * 0.06;
      ctx.translate(30, -18);
      ctx.scale(pulse, pulse);

      const sg = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
      sg.addColorStop(0, "rgba(254, 240, 138, 0.92)");
      sg.addColorStop(0.55, "rgba(56, 189, 248, 0.72)");
      sg.addColorStop(1, "rgba(37, 99, 235, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(4, 0, 26, 54, 0, 0, Math.PI * 2);
      ctx.fill();

      if (IMGS.shield) {
        ctx.drawImage(IMGS.shield, -16, -32, 32, 64);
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
      const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const dw = aspect >= 1 ? sz : sz * aspect;
      const dh = aspect >= 1 ? sz / aspect : sz;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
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
