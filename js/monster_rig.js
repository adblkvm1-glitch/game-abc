// Hệ Thống Xương 2D Chuẩn Giải Phẫu Cho Trọn Bộ 29 Quái Vật Nhìn Ngang 90° (Quay Mặt Sang Trái)
// Đã hiệu chỉnh riêng từng khớp cổ, vai, khuỷu, hông, bàn chân chạm đất (y=0), cánh, đuôi & vũ khí cho cả 29 loài!
// Hỗ trợ 4 trạng thái hoạt họa logic: "idle" (thủ thế), "charge" (tụ chưởng bạo kích), "attack" (tung chiêu), "hurt" (trúng đòn).

window.MONSTER_RIG = (function () {
  const MONSTERS_29 = [
    { num: 1,  lid: "o",  name: "Quái Vật Xác Ướp Tím",        arch: "biped_2seg",  count: 6, scale: 1.04, backKind: "ribbon", headX: -8,  headY: -94, headAx: 0.58, headAy: 0.78 },
    { num: 2,  lid: "oo", name: "Rô-bốt Mắt Đỏ",               arch: "biped_2seg",  count: 6, scale: 1.06, backKind: "pack",   headX: -8,  headY: -95, headAx: 0.58, headAy: 0.78 },
    { num: 3,  lid: "ow", name: "Quái Thú Đá Dung Nham",       arch: "biped_2seg",  count: 5, scale: 1.10, heavy: true,        headX: -10, headY: -92, headAx: 0.66, headAy: 0.78 },
    { num: 4,  lid: "a",  name: "Dơi Bóng Đêm Ánh Tím",        arch: "bat_5",       count: 5, scale: 1.05 },
    { num: 5,  lid: "aw", name: "Cua Khổng Lồ Đỏ Rực",         arch: "crab_5",      count: 5, scale: 1.08 },
    { num: 6,  lid: "aa", name: "Bọ Cạp Thép Sa Mạc",          arch: "scorpion_5",  count: 5, scale: 1.08 },
    { num: 7,  lid: "c",  name: "Quái Vật Băng Giá",           arch: "biped_2seg",  count: 5, scale: 1.10, heavy: true,        headX: -10, headY: -94, headAx: 0.62, headAy: 0.78 },
    { num: 8,  lid: "e",  name: "Nhện Cơ Khí Đen Đỏ",          arch: "spider_5",    count: 5, scale: 1.08 },
    { num: 9,  lid: "ee", name: "Quái Vật Điện Sét Vàng",      arch: "biped_2seg",  count: 5, scale: 1.04,                     headX: -8,  headY: -94, headAx: 0.56, headAy: 0.78 },
    { num: 10, lid: "i",  name: "Đầu Lâu Hải Tặc Sắt",         arch: "pirate_6",    count: 6, scale: 1.06 },
    { num: 11, lid: "u",  name: "Bạch Tuộc Vũ Trụ Tím",        arch: "octopus_5",   count: 5, scale: 1.06 },
    { num: 12, lid: "uw", name: "Chiến Binh Xương Khủng Long", arch: "dino_6",      count: 6, scale: 1.12 },
    { num: 13, lid: "b",  name: "Đấu Sĩ Bò Tót Sắt",           arch: "minotaur_6",  count: 6, scale: 1.10 },
    { num: 14, lid: "d",  name: "Cá Mập Cướp Biển Cơ Khí",     arch: "biped_2seg",  count: 6, scale: 1.08, backKind: "shark",  headX: -14, headY: -88, headAx: 0.74, headAy: 0.60 },
    { num: 15, lid: "dd", name: "Rồng Lửa Nhí Tinh Nghịch",    arch: "dragon_15",   count: 6, scale: 1.10 },
    { num: 16, lid: "m",  name: "Xe Tăng Rô-bốt Mắt Laze",     arch: "tank_5",      count: 5, scale: 1.10 },
    { num: 17, lid: "n",  name: "Pháp Sư Bóng Đêm Mũ Nhọn",    arch: "wizard_5",    count: 5, scale: 1.06 },
    { num: 18, lid: "l",  name: "Gấu Giáp Sắt Bắc Cực",        arch: "biped_2seg",  count: 5, scale: 1.12, heavy: true,        headX: -12, headY: -92, headAx: 0.70, headAy: 0.66 },
    { num: 19, lid: "t",  name: "Khỉ Đột Giáp Tím",            arch: "biped_2seg",  count: 5, scale: 1.14, heavy: true,        headX: -14, headY: -90, headAx: 0.68, headAy: 0.68 },
    { num: 20, lid: "h",  name: "Hổ Máy Nanh Vàng",            arch: "biped_2seg",  count: 6, scale: 1.08, backKind: "top_tail", headX: -14, headY: -90, headAx: 0.72, headAy: 0.62 },
    { num: 21, lid: "v",  name: "Voi Chiến Giáp Đồng",         arch: "elephant_6",  count: 6, scale: 1.16 },
    { num: 22, lid: "k",  name: "Kỵ Sĩ Bóng Tối Giáp Đen",     arch: "knight_6",    count: 6, scale: 1.10 },
    { num: 23, lid: "g",  name: "Chim Ưng Thép Bão Tố",        arch: "eagle_5",     count: 5, scale: 1.10 },
    { num: 24, lid: "p",  name: "Phượng Hoàng Lửa Bóng Đêm",   arch: "phoenix_5",   count: 5, scale: 1.12 },
    { num: 25, lid: "q",  name: "Tê Giác Pháo Đài Thép",       arch: "fullarm_5",   count: 5, scale: 1.14, isRhino: true },
    { num: 26, lid: "r",  name: "Rồng Sấm Xanh Vũ Trụ",        arch: "dragon_26",   count: 6, scale: 1.14 },
    { num: 27, lid: "s",  name: "Sư Tử Lửa Hoàng Kim",         arch: "fullarm_5",   count: 6, scale: 1.12, isRhino: false },
    { num: 28, lid: "x",  name: "Rô-bốt Đại Tướng Đỏ Đen",     arch: "overlord_5",  count: 5, scale: 1.15 },
    { num: 29, lid: "y",  name: "Vua Rồng Thiên Hà",           arch: "dragon_29",   count: 6, scale: 1.22 }
  ];

  // Nạp lười (lazy-load + cache) từng bộ mảnh ảnh khi cần để khởi động trang cực nhanh!
  const CACHE = {};

  function getParts(index0) {
    const idx = ((index0 % 29) + 29) % 29;
    const spec = MONSTERS_29[idx];
    if (!CACHE[idx]) {
      const folder = `assets/monsters/m${String(spec.num).padStart(2, "0")}`;
      const arr = [];
      for (let i = 0; i < spec.count; i++) {
        const im = new Image();
        im.src = `${folder}/p${i}.png`;
        arr.push(im);
      }
      CACHE[idx] = arr;
    }
    return { spec, imgs: CACHE[idx] };
  }

  // Nạp sẵn 3 con đầu tiên để vào màn chơi lập tức thấy ngay!
  [0, 1, 2].forEach((i) => getParts(i));

  function drawImgH(ctx, img, x, y, targetH, ax = 0.5, ay = 0.5, rot = 0, dim = false, flipX = false) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const w = targetH * aspect;
    const h = targetH;
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);
    if (rot) ctx.rotate(rot);
    if (dim) ctx.filter = "brightness(0.74)";
    ctx.drawImage(img, -w * ax, -h * ay, w, h);
    ctx.restore();
  }

  function drawImgW(ctx, img, x, y, targetW, ax = 0.5, ay = 0.5, rot = 0, dim = false, flipX = false) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const aspect = img.naturalHeight / img.naturalWidth;
    const w = targetW;
    const h = targetW * aspect;
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);
    if (rot) ctx.rotate(rot);
    if (dim) ctx.filter = "brightness(0.74)";
    ctx.drawImage(img, -w * ax, -h * ay, w, h);
    ctx.restore();
  }

  // ================= HÀM VẼ CHÍNH 29 QUÁI VẬT GẮN XƯƠNG 2D CHUẨN GIẢI PHẪU =================
  // monsterState: "idle" | "charge" | "attack" | "hurt"
  function drawMonster(ctx, monsterIdx, x, y, animTime, hitProgress = 0, monsterState = "idle") {
    const { spec, imgs } = getParts(monsterIdx);
    const ready = imgs[0] && imgs[0].complete && imgs[0].naturalWidth > 0 && imgs[1] && imgs[1].complete;
    if (!ready) return false;

    const t = animTime;
    const isCharge = monsterState === "charge";
    const isAttack = monsterState === "attack";
    const isHurt = monsterState === "hurt";

    // Nhịp thở & độ vung chiêu mượt mà theo trạng thái (lưu ý nhân vật quay mặt sang TRÁI: +rot vung tay VỀ TRƯỚC!)
    const breathe = Math.sin(t * (isCharge ? 14 : 4.4));
    const swing = Math.sin(t * (isCharge ? 16 : 5.2));
    const bodyBob = isCharge ? Math.sin(t * 24) * 2.5 - 3 : breathe * 2.2;
    const bodyLean = isAttack ? -0.14 : isCharge ? 0.12 : isHurt ? 0.15 : breathe * 0.025;
    const armFwdBoost = isAttack ? 0.62 : isCharge ? -0.52 : isHurt ? -0.25 : 0;

    ctx.save();
    ctx.translate(x, y);

    // Hiệu ứng kết liễu vỡ tan (hitProgress > 0)
    if (hitProgress > 0) {
      const shakeX = Math.sin(t * 75) * (1 - hitProgress) * 16;
      const flyY = -hitProgress * 45;
      ctx.translate(shakeX + hitProgress * 28, flyY);
      ctx.rotate(hitProgress * 0.65);
      ctx.globalAlpha = Math.max(0, 1 - hitProgress * 1.15);
    } else if (isHurt) {
      ctx.translate(7, 0);
    }

    const arch = spec.arch;
    const isFlyer = arch === "bat_5" || arch === "eagle_5" || arch === "phoenix_5";
    const isHover = arch === "octopus_5";

    // Bóng đổ trên mặt đất (nhỏ lại khi quái bay cao)
    const shadowScale = isFlyer ? 0.78 : isHover ? 0.88 : 1.0;
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 40 * spec.scale * shadowScale, 7.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hào quang tụ chưởng bạo kích rực lửa quanh Quái Vật!
    if (isCharge && hitProgress === 0) {
      const pulseR = 78 + Math.sin(t * 18) * 12;
      const cg = ctx.createRadialGradient(0, -68, 10, 0, -68, pulseR);
      cg.addColorStop(0, "rgba(254, 240, 138, 0.72)");
      cg.addColorStop(0.55, "rgba(239, 68, 68, 0.38)");
      cg.addColorStop(1, "rgba(239, 68, 68, 0)");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, -68, pulseR, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hào quang đặc biệt cho Trùm Cuối #29 Vua Rồng Thiên Hà!
    if (spec.num === 29 && hitProgress === 0) {
      const aura = ctx.createRadialGradient(0, -76, 12, 0, -76, 95);
      aura.addColorStop(0, "rgba(232, 121, 249, 0.45)");
      aura.addColorStop(0.6, "rgba(250, 204, 21, 0.25)");
      aura.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, -76, 95, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.scale(spec.scale, spec.scale);
    const [p0, p1, p2, p3, p4, p5] = imgs;

    // Helper vẽ cánh tay 2 đốt (Bắp tay uImg -> Cẳng tay lImg) nối khít tại khuỷu tay!
    function drawTwoSegArm(sx, sy, uImg, uH, lImg, lH, shRot, elRot, dim, lowerByWidth = 0, lAx = 0.56, lAy = 0.16) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(shRot);
      drawImgH(ctx, uImg, 0, 0, uH, 0.45, 0.18, 0, dim);
      ctx.translate(2, uH * 0.68);
      ctx.rotate(elRot);
      if (lowerByWidth > 0) {
        drawImgW(ctx, lImg, 0, 0, lowerByWidth, lAx, lAy, 0, dim);
      } else {
        drawImgH(ctx, lImg, 0, 0, lH, lAx, lAy, 0, dim);
      }
      ctx.restore();
    }

    // ---------------- 1. NHÓM 2 CHÂN TAY 2 ĐỐT CHUẨN (m01, m02, m03, m07, m09, m14, m18, m19, m20) ----------------
    if (arch === "biped_2seg") {
      const isHeavy = !!spec.heavy;
      const legH = isHeavy ? 56 : 54;
      const hipY = -(legH * 0.86); // Bàn chân chạm chuẩn y = 0, KHÔNG lơ lửng!
      const torsoH = isHeavy ? 62 : 58;
      const headH = isHeavy ? 44 : 41;

      // Chân sau (bám chắc mặt đất)
      drawImgH(ctx, p4, -6, hipY, legH, 0.5, 0.14, isAttack ? -0.12 : 0.03, true);

      // Phụ kiện lưng / đuôi phía sau (p5)
      if (p5) {
        if (spec.backKind === "pack") {
          drawImgH(ctx, p5, 16, hipY - 30 + bodyBob, 50, 0.25, 0.58, bodyLean, false);
        } else if (spec.backKind === "ribbon") {
          drawImgW(ctx, p5, 10, hipY - 16 + bodyBob, 52, 0.08, 0.28, Math.sin(t * 6.5) * 0.18, false);
        } else if (spec.backKind === "shark") {
          drawImgW(ctx, p5, 12, hipY - 4 + bodyBob, 54, 0.08, 0.55, Math.sin(t * 6) * 0.2, false);
        } else if (spec.backKind === "top_tail") {
          drawImgW(ctx, p5, 12, hipY - 8 + bodyBob, 52, 0.10, 0.14, Math.sin(t * 6) * 0.22, false);
        }
      }

      // Tay sau (tối hơn, giơ thủ thế phía trước ngực)
      drawTwoSegArm(
        -8,
        hipY - 36 + bodyBob,
        p2,
        isHeavy ? 34 : 31,
        p3,
        isHeavy ? 40 : 36,
        0.22 + swing * 0.14 + armFwdBoost * 0.85,
        0.28 + swing * 0.12,
        true
      );

      // Thân chính (chồng khít lên hông 9px -> không bao giờ hở khe hông!)
      drawImgH(ctx, p1, 0, hipY - 23 + bodyBob, torsoH, 0.5, 0.54, bodyLean, false);

      // Chân trước (bám chắc mặt đất)
      drawImgH(ctx, p4, 6, hipY + 1, legH, 0.5, 0.14, isAttack ? 0.1 : -0.02, false);

      // Đầu gầm gừ (gắn sâu vào hõm cổ của thân!)
      drawImgH(
        ctx,
        p0,
        spec.headX || -10,
        (spec.headY || -92) + bodyBob,
        headH,
        spec.headAx || 0.6,
        spec.headAy || 0.76,
        bodyLean * 0.8 + Math.sin(t * 5.2) * 0.08,
        false
      );

      // Tay trước uy lực
      drawTwoSegArm(
        9,
        hipY - 35 + bodyBob,
        p2,
        isHeavy ? 36 : 33,
        p3,
        isHeavy ? 43 : 39,
        0.12 - swing * 0.18 + armFwdBoost,
        0.34 - swing * 0.14 + (isAttack ? 0.25 : 0),
        false
      );
    }

    // ---------------- 2. ĐẦU LÂU HẢI TẶC SẮT (#10: p5 là Chân Gỗ, p3 là Tay Cầm Đao!) ----------------
    else if (arch === "pirate_6") {
      const hipY = -46;
      // Chân gỗ sau (p5) & Chân bốt trước (p4) chạm chuẩn mặt đất y=0
      drawImgH(ctx, p5, -6, hipY, 52, 0.5, 0.12, 0.03, true);
      // Tay sau
      drawImgH(ctx, p2, -8, hipY - 35 + bodyBob, 34, 0.42, 0.14, 0.35 + swing * 0.15, true);
      // Áo khoác xương hải tặc (p1)
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 58, 0.5, 0.52, bodyLean, false);
      // Chân bốt trước (p4)
      drawImgH(ctx, p4, 6, hipY + 1, 53, 0.5, 0.12, -0.02, false);
      // Đầu lâu mũ hải tặc (p0)
      drawImgH(ctx, p0, -6, hipY - 48 + bodyBob, 44, 0.55, 0.78, Math.sin(t * 5.5) * 0.09, false);
      // Tay trước cầm Đao Hải Tặc giơ cao về phía trước chém! (p2 khuỷu -> p3 khớp khuỷu ở 0.76, 0.16!)
      drawTwoSegArm(
        6,
        hipY - 36 + bodyBob,
        p2,
        32,
        p3,
        0,
        0.48 - swing * 0.2 + armFwdBoost,
        0.58 - swing * 0.22 - (isAttack ? 0.65 : 0),
        false,
        56,
        0.76,
        0.16
      );
    }

    // ---------------- 3. ĐẤU SĨ BÒ TÓT SẮT (#13: p3 là Tay Cầm Búa Chiến, p5 là Đuôi Bò!) ----------------
    else if (arch === "minotaur_6") {
      const hipY = -47;
      // Đuôi bò (khớp cầu ở góc trên-trái 0.14, 0.16!)
      drawImgH(ctx, p5, 13, hipY - 6 + bodyBob, 52, 0.14, 0.16, Math.sin(t * 6.5) * 0.22, false);
      // Chân móng guốc sau & trước
      drawImgH(ctx, p4, -6, hipY, 55, 0.5, 0.14, 0.04, true);
      // Tay sau cơ bắp
      drawImgH(ctx, p2, -9, hipY - 36 + bodyBob, 36, 0.45, 0.18, 0.45 + swing * 0.14, true);
      // Thân giáp vai đỏ (p1)
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 60, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p4, 6, hipY + 1, 56, 0.5, 0.14, -0.02, false);
      // Đầu Bò Tót sừng nhọn (p0)
      drawImgH(ctx, p0, -14, hipY - 45 + bodyBob, 45, 0.74, 0.62, bodyLean + Math.sin(t * 5) * 0.09, false);
      // Tay trước giơ Búa Chiến ra trước ngực uy dũng (p3 khớp khuỷu tại 0.82, 0.18!)
      drawTwoSegArm(
        7,
        hipY - 36 + bodyBob,
        p2,
        33,
        p3,
        0,
        0.48 - swing * 0.2 + armFwdBoost,
        0.56 - swing * 0.2 - (isAttack ? 0.62 : 0),
        false,
        56,
        0.82,
        0.18
      );
    }

    // ---------------- 4. KỴ SĨ BÓNG TỐI GIÁP ĐEN (#22: p5 Áo Choàng Vai, p3 Đại Kiếm Đỏ!) ----------------
    else if (arch === "knight_6") {
      const hipY = -48;
      // Áo choàng đỏ rách treo từ VAI xuống lưng (khớp cổ áo tại 0.20, 0.10!)
      drawImgH(ctx, p5, 6, hipY - 44 + bodyBob, 78, 0.20, 0.10, -0.06 + Math.sin(t * 6.5) * 0.1, false);
      // Chân giáp đen sau
      drawImgH(ctx, p4, -6, hipY, 56, 0.5, 0.14, 0.03, true);
      // Tay sau
      drawImgH(ctx, p2, -8, hipY - 36 + bodyBob, 34, 0.48, 0.22, 0.35 + swing * 0.12, true);
      // Giáp ngực đen (p1)
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 60, 0.5, 0.54, bodyLean, false);
      // Chân giáp đen trước
      drawImgH(ctx, p4, 6, hipY + 1, 56, 0.5, 0.14, -0.02, false);
      // Mũ giáp sừng mắt đỏ (p0)
      drawImgH(ctx, p0, -6, hipY - 48 + bodyBob, 45, 0.55, 0.78, Math.sin(t * 5) * 0.08, false);
      // Vai giáp lớn (p2) + Cẳng tay giơ Đại Kiếm Đỏ chĩa thẳng về phía anh hùng! (p3 khớp khuỷu ở 0.84, 0.22!)
      drawTwoSegArm(
        7,
        hipY - 36 + bodyBob,
        p2,
        34,
        p3,
        0,
        0.38 - swing * 0.18 + armFwdBoost,
        0.52 - swing * 0.18 - (isAttack ? 0.65 : 0),
        false,
        68,
        0.84,
        0.22
      );
    }

    // ---------------- 5. NHÓM 2 TAY NGUYÊN KHỐI (#25 Tê Giác Thép & #27 Sư Tử Hoàng Kim) ----------------
    else if (arch === "fullarm_5") {
      const hipY = -47;
      // Đuôi lửa chữ U cho Sư Tử #27 (p5 khớp gốc tại 0.14, 0.24)
      if (p5) {
        drawImgH(ctx, p5, 12, hipY - 6 + bodyBob, 54, 0.14, 0.24, Math.sin(t * 6.5) * 0.18, false);
      }
      // Chân sau
      drawImgH(ctx, p4, -7, hipY, 55, 0.5, 0.14, 0.04, true);
      // Tay nguyên khối phía sau (p2 — KHÔNG nối p3 vào p2 để tránh tay dài gấp đôi!)
      const backRot = spec.isRhino ? 0.36 : 0.66;
      const frontRot = spec.isRhino ? 0.26 : 0.54;
      drawImgH(ctx, p2, -8, hipY - 36 + bodyBob, 50, 0.45, 0.16, backRot + swing * 0.18 + armFwdBoost * 0.85, true);
      // Thân chính (p1)
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 60, 0.5, 0.54, bodyLean, false);
      // Chân trước
      drawImgH(ctx, p4, 7, hipY + 1, 56, 0.5, 0.14, -0.02, false);
      // Đầu (Tê Giác sừng khoan hoặc Sư Tử bờm lửa)
      if (spec.isRhino) {
        drawImgH(ctx, p0, -16, hipY - 42 + bodyBob, 45, 0.78, 0.58, bodyLean + Math.sin(t * 5.5) * 0.1, false);
      } else {
        drawImgH(ctx, p0, -8, hipY - 46 + bodyBob, 46, 0.58, 0.68, bodyLean + Math.sin(t * 5.2) * 0.09, false);
      }
      // Tay nguyên khối phía trước giơ vuốt lửa thủ thế (p3)
      drawImgH(ctx, p3, 8, hipY - 35 + bodyBob, 52, 0.45, 0.16, frontRot - swing * 0.22 + armFwdBoost, false);
    }

    // ---------------- 6. VOI CHIẾN GIÁP ĐỒNG (#21: p2 là Tai Voi Giáp Đồng, p3+p4 là Tay, p5 là Chân!) ----------------
    else if (arch === "elephant_6") {
      const hipY = -47;
      // Chân trụ đồng sau & trước (p5)
      drawImgH(ctx, p5, -9, hipY, 55, 0.5, 0.14, 0.03, true);
      // Tay sau (p3 + p4 tối màu)
      drawTwoSegArm(-9, hipY - 34 + bodyBob, p3, 32, p4, 38, 0.25 + swing * 0.14 + armFwdBoost * 0.8, 0.28, true);
      // Thân pháo đài đồng (p1)
      drawImgW(ctx, p1, 3, hipY - 24 + bodyBob, 72, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p5, 9, hipY + 1, 56, 0.5, 0.14, -0.02, false);
      // Đầu Voi ngà vàng đặt đúng cổ cao (p0) + Tai Voi giáp đồng lớn vẫy phía sau thái dương (p2)!
      drawImgH(ctx, p0, -18, hipY - 40 + bodyBob, 54, 0.74, 0.48, bodyLean + Math.sin(t * 4.8) * 0.09, false);
      drawImgH(ctx, p2, -10, hipY - 44 + bodyBob, 44, 0.20, 0.26, Math.sin(t * 6.5) * 0.16, false);
      // Tay trước + Găng đấm đồng khổng lồ (p3 + p4)
      drawTwoSegArm(11, hipY - 33 + bodyBob, p3, 34, p4, 42, 0.14 - swing * 0.18 + armFwdBoost, 0.34 + (isAttack ? 0.24 : 0), false);
    }

    // ---------------- 7. RÔ-BỐT ĐẠI TƯỚNG ĐỎ ĐEN (#28: p4 Đôi Cánh Đỏ, p2 Tay Đại Kích!) ----------------
    else if (arch === "overlord_5") {
      const hipY = -49;
      // Cánh máy sau & trước xòe uy nghi từ lưng (khớp gắn cánh ở bên trái 0.14, 0.56!)
      drawImgH(ctx, p4, 8, hipY - 38 + bodyBob, 68, 0.14, 0.56, -0.18 - Math.sin(t * 6) * 0.12, true);
      drawImgH(ctx, p4, 14, hipY - 34 + bodyBob, 74, 0.14, 0.56, 0.04 + Math.sin(t * 6) * 0.14, false);
      // Chân phản lực sau & trước (p3)
      drawImgH(ctx, p3, -7, hipY, 57, 0.55, 0.14, 0.03, true);
      // Thân gai vàng đen (p1)
      drawImgH(ctx, p1, 0, hipY - 26 + bodyBob, 58, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p3, 7, hipY + 1, 57, 0.55, 0.14, -0.02, false);
      // Đầu Đại Tướng vương miện sừng (p0)
      drawImgH(ctx, p0, -5, hipY - 50 + bodyBob, 45, 0.56, 0.82, Math.sin(t * 5) * 0.08, false);
      // Tay cầm Đại Kích Plasma đỏ rực gắn đúng khớp vai (0.76, 0.36)!
      drawImgH(
        ctx,
        p2,
        6,
        hipY - 34 + bodyBob,
        82,
        0.76,
        0.36,
        -0.06 - swing * 0.18 - (isAttack ? 0.52 : isCharge ? -0.38 : 0),
        false
      );
    }

    // ---------------- 8. NHÓM QUÁI CÓ CÁNH BAY (#4 Dơi, #23 Chim Ưng, #24 Phượng Hoàng) ----------------
    else if (arch === "bat_5" || arch === "eagle_5" || arch === "phoenix_5") {
      const flyY = -82 + Math.sin(t * 5.6) * 9 + (isCharge ? -8 : 0);
      const flap = Math.sin(t * (isCharge ? 18 : 10.5)) * 0.48;
      const lungeX = isAttack ? -14 : 0;

      ctx.translate(lungeX, 0);

      // Cánh sau
      if (arch === "phoenix_5") {
        drawImgH(ctx, p2, 4, flyY - 10, 72, 0.14, 0.84, -0.28 - flap * 0.8, true);
      } else {
        drawImgW(ctx, p2, 4, flyY - 10, 74, 0.14, 0.76, -0.28 - flap * 0.8, true);
      }

      // Đuôi theo đúng gốc khớp của từng loài!
      if (arch === "bat_5") {
        drawImgW(ctx, p4, 14, flyY + 16, 50, 0.08, 0.55, Math.sin(t * 7) * 0.2, false);
      } else if (arch === "eagle_5") {
        drawImgW(ctx, p4, 15, flyY + 10, 52, 0.14, 0.22, Math.sin(t * 7) * 0.18, false);
      } else {
        // Phượng Hoàng #24: đuôi lửa xòe chéo kiêu hãnh ra sau từ gốc dưới-trái (0.20, 0.88)!
        drawImgH(ctx, p4, 12, flyY + 16, 66, 0.20, 0.88, 0.56 + Math.sin(t * 7) * 0.18, false);
      }

      // Đôi chân vuốt co trên không (p3)
      drawImgH(ctx, p3, -4, flyY + 16, 38, 0.58, 0.16, 0.24 + breathe * 0.1, true);
      drawImgH(ctx, p3, 7, flyY + 17, 39, 0.58, 0.16, 0.06 - breathe * 0.1 + (isAttack ? 0.45 : 0), false);

      // Thân chim/dơi (p1)
      drawImgH(ctx, p1, 0, flyY, 52, 0.5, 0.5, bodyLean, false);

      // Đầu (p0)
      if (arch === "phoenix_5") {
        drawImgH(ctx, p0, -10, flyY - 20, 48, 0.58, 0.82, Math.sin(t * 6) * 0.12, false);
      } else {
        drawImgH(ctx, p0, -15, flyY - 18, 43, 0.66, 0.72, Math.sin(t * 6) * 0.12, false);
      }

      // Cánh trước vỗ mạnh
      if (arch === "phoenix_5") {
        drawImgH(ctx, p2, 8, flyY - 6, 78, 0.14, 0.84, -0.08 + flap, false);
      } else {
        drawImgW(ctx, p2, 8, flyY - 6, 80, 0.14, 0.76, -0.08 + flap, false);
      }
    }

    // ---------------- 9. BỘ BA RỒNG 6 KHỚP (#15 Rồng Lửa, #26 Rồng Sấm, #29 Vua Rồng Thiên Hà) ----------------
    else if (arch === "dragon_15" || arch === "dragon_26" || arch === "dragon_29") {
      const hipY = -46;
      const flap = Math.sin(t * (isCharge ? 15 : 8.2)) * 0.34;

      // Cánh rồng sau (p2)
      if (arch === "dragon_29") {
        // Cánh Vua Rồng #29 dạng dọc 51x125 (khớp vai trên 0.55, 0.12) -> xoay -1.85 rad để xòe rộng lên bầu trời!
        drawImgH(ctx, p2, 4, hipY - 38 + bodyBob, 82, 0.55, 0.12, -2.02 - flap * 0.65, true);
      } else {
        drawImgW(ctx, p2, 4, hipY - 36 + bodyBob, 76, 0.12, 0.72, -0.25 - flap * 0.75, true);
      }

      // Đuôi rồng uốn lượn phía sau (p5)
      if (arch === "dragon_29") {
        drawImgH(ctx, p5, 11, hipY - 2 + bodyBob, 72, 0.28, 0.90, 0.62 + Math.sin(t * 5.8) * 0.18, false);
      } else if (arch === "dragon_26") {
        drawImgW(ctx, p5, 13, hipY - 6 + bodyBob, 66, 0.10, 0.36, Math.sin(t * 6) * 0.2, false);
      } else {
        drawImgW(ctx, p5, 14, hipY - 2 + bodyBob, 62, 0.12, 0.62, Math.sin(t * 6) * 0.22, false);
      }

      // Chân rồng sau (p4) chạm đất y=0
      drawImgH(ctx, p4, -7, hipY, 54, 0.56, 0.16, 0.04, true);
      // Tay vuốt sau (p3)
      drawImgH(ctx, p3, -9, hipY - 30 + bodyBob, 42, 0.58, 0.16, 0.32 + swing * 0.16 + armFwdBoost * 0.8, true);

      // Thân rồng (p1)
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 58, 0.5, 0.54, bodyLean, false);

      // Chân rồng trước (p4) chạm đất y=0
      drawImgH(ctx, p4, 7, hipY + 1, 55, 0.56, 0.16, -0.02, false);

      // Đầu rồng khạc lửa / sấm sét (p0)
      if (arch === "dragon_15") {
        drawImgH(ctx, p0, -14, hipY - 46 + bodyBob, 43, 0.80, 0.64, bodyLean + Math.sin(t * 5.8) * 0.12, false);
      } else if (arch === "dragon_26") {
        drawImgH(ctx, p0, -10, hipY - 48 + bodyBob, 46, 0.65, 0.80, bodyLean + Math.sin(t * 5.8) * 0.12, false);
      } else {
        drawImgH(ctx, p0, -7, hipY - 45 + bodyBob, 50, 0.68, 0.84, bodyLean + Math.sin(t * 5.8) * 0.12, false);
      }

      // Tay vuốt rồng trước (p3)
      drawImgH(ctx, p3, 5, hipY - 29 + bodyBob, 44, 0.58, 0.16, 0.24 - swing * 0.22 + armFwdBoost, false);

      // Cánh rồng trước vỗ uy lực (p2)
      if (arch === "dragon_29") {
        drawImgH(ctx, p2, 10, hipY - 34 + bodyBob, 88, 0.55, 0.12, -1.78 + flap, false);
      } else {
        drawImgW(ctx, p2, 9, hipY - 32 + bodyBob, 82, 0.12, 0.72, -0.10 + flap, false);
      }
    }

    // ---------------- 10. CUA KHỔNG LỒ ĐỎ RỰC (#5: p3 là Mai Cua Gai, p4 là Chân Cua 2 bên!) ----------------
    else if (arch === "crab_5") {
      const crabBob = Math.sin(t * 6.5) * 2 + (isCharge ? -3 : 0);
      // Chân cua bên trái (lật đối xứng) & bên phải chạm đúng mặt đất y=0!
      [-12, -22].forEach((lx, i) => {
        drawImgH(ctx, p4, lx, -26 + crabBob * 0.3, 44, 0.14, 0.36, Math.sin(t * 8 + i) * 0.08, true, true);
      });
      [4, 15, 25].forEach((lx, i) => {
        drawImgH(ctx, p4, lx, -26 + crabBob * 0.3, 45, 0.14, 0.36, Math.sin(t * 8 + i * 1.4) * 0.08, i === 0, false);
      });
      // Càng cua sau (p2)
      drawImgH(ctx, p2, -18, -42 + crabBob, 52, 0.76, 0.18, 0.25 + swing * 0.18 + armFwdBoost * 0.8, true);
      // Thân bụng dưới (p1) + Mai Cua Gai Đỏ Khổng Lồ trên lưng (p3)!
      drawImgW(ctx, p1, 0, -28 + crabBob, 64, 0.5, 0.55, 0, false);
      drawImgW(ctx, p3, 5, -42 + crabBob, 76, 0.5, 0.55, -0.12 + bodyLean, false);
      // Đầu cua mắt vàng (p0)
      drawImgW(ctx, p0, -22, -36 + crabBob, 50, 0.62, 0.52, Math.sin(t * 5.5) * 0.08, false);
      // Càng cua khổng lồ phía trước kẹp cạch cạch! (p2)
      drawImgH(ctx, p2, -6, -40 + crabBob, 58, 0.76, 0.18, 0.08 - swing * 0.24 + armFwdBoost, false);
    }

    // ---------------- 11. BỌ CẠP THÉP SA MẠC (#6: p4 Đuôi Kim Độc Cong Vút, p3 Chân Bọ Cạp!) ----------------
    else if (arch === "scorpion_5") {
      const scorpBob = bodyBob * 0.8;
      // Chân chống trước (lật trái) & 3 chân thép bên phải chạm chuẩn y=0!
      drawImgH(ctx, p3, -14, -25, 42, 0.14, 0.32, 0.05, true, true);
      [-2, 11, 23].forEach((lx, i) => {
        drawImgH(ctx, p3, lx, -25, 43, 0.14, 0.32, Math.sin(t * 8 + i * 1.5) * 0.08, i === 0, false);
      });
      // Đuôi kim độc cong vút gắn từ đuôi thân (gốc lõi xanh tại 0.22, 0.88)!
      drawImgH(
        ctx,
        p4,
        18,
        -32 + scorpBob,
        82,
        0.22,
        0.88,
        Math.sin(t * 5.8) * 0.14 + (isAttack ? -0.38 : isCharge ? 0.22 : 0),
        false
      );
      // Càng thép sau (p2)
      drawImgH(ctx, p2, -18, -38 + scorpBob, 52, 0.68, 0.14, 0.28 + swing * 0.16 + armFwdBoost * 0.8, true);
      // Thân đốt thép (p1) & Đầu bọ cạp mắt xanh (p0)
      drawImgW(ctx, p1, 4, -32 + scorpBob, 68, 0.5, 0.5, bodyLean * 0.5, false);
      drawImgW(ctx, p0, -26, -33 + scorpBob, 48, 0.65, 0.5, Math.sin(t * 5) * 0.08, false);
      // Càng thép trước vung kẹp! (p2)
      drawImgH(ctx, p2, -8, -36 + scorpBob, 56, 0.68, 0.14, 0.10 - swing * 0.22 + armFwdBoost, false);
    }

    // ---------------- 12. NHỆN CƠ KHÍ ĐEN ĐỎ (#8: Kết hợp cả Chân Trước p2 & Chân Sau p3!) ----------------
    else if (arch === "spider_5") {
      const spBob = bodyBob * 0.9;
      // 2 Chân nhện trước vươn sang trái (p2) & 2 Chân nhện sau chống sang phải (p3) chạm chuẩn y=0!
      drawImgW(ctx, p2, -18, -18 + spBob * 0.3, 48, 0.86, 0.68, -0.32 + Math.sin(t * 9) * 0.08, true);
      drawImgH(ctx, p3, 6, -26 + spBob * 0.3, 46, 0.15, 0.42, Math.sin(t * 9 + 1.5) * 0.08, true);
      // Bụng nhện lõi đỏ (p1) & Pháo Laze trên lưng (p4)
      drawImgW(ctx, p1, 15, -32 + spBob, 58, 0.5, 0.5, 0, false);
      drawImgW(ctx, p4, 4, -50 + spBob, 48, 0.52, 0.78, isAttack ? -0.08 : Math.sin(t * 4.5) * 0.08, false);
      // Đầu nhện mắt đỏ (p0)
      drawImgW(ctx, p0, -18, -29 + spBob, 48, 0.62, 0.52, Math.sin(t * 6) * 0.08, false);
      // Cặp chân tiền cảnh sắc nét
      drawImgW(ctx, p2, -10, -17 + spBob * 0.3, 50, 0.86, 0.68, -0.28 - Math.sin(t * 9) * 0.1 + (isAttack ? 0.25 : 0), false);
      drawImgH(ctx, p3, 18, -25 + spBob * 0.3, 47, 0.15, 0.42, -Math.sin(t * 9 + 1.5) * 0.08, false);
    }

    // ---------------- 13. BẠCH TUỘC VŨ TRỤ TÍM (#11: Khít cổ kính, xúc tu đáy & tay súng tia!) ----------------
    else if (arch === "octopus_5") {
      const hoverY = -58 + Math.sin(t * 4.5) * 6 + (isCharge ? -6 : 0);
      // Cụm xúc tu đáy lồng khít vào đáy giáp phi hành gia (p4)
      drawImgW(ctx, p4, 0, hoverY + 22, 66, 0.5, 0.34, Math.sin(t * 5.5) * 0.07, false);
      // Xúc tu sau vẫy (p2)
      drawImgH(ctx, p2, 16, hoverY - 8, 48, 0.28, 0.14, -0.18 + swing * 0.2, false);
      // Thân giáp phi hành gia (p1)
      drawImgH(ctx, p1, 0, hoverY - 2, 52, 0.5, 0.5, bodyLean, false);
      // Đầu bạch tuộc trong mũ cầu kính gắn khít cổ áo (p0)
      drawImgH(ctx, p0, -1, hoverY - 38, 50, 0.5, 0.66, Math.sin(t * 4) * 0.07, false);
      // Xúc tu cầm súng tia la-ze cam gắn đúng hốc vai trước (p3, gốc ở 0.88, 0.58)!
      drawImgW(
        ctx,
        p3,
        -12,
        hoverY - 4,
        58,
        0.88,
        0.58,
        Math.sin(t * 6.5) * 0.12 + (isAttack ? 0.18 : isCharge ? 0.32 : 0),
        false
      );
    }

    // ---------------- 14. CHIẾN BINH XƯƠNG KHỦNG LONG (#12: Khớp Đùi p3 -> Cẳng Chân p4 chuẩn T-Rex!) ----------------
    else if (arch === "dino_6") {
      const hipY = -58;
      // Đuôi xương sống dài (p5)
      drawImgW(ctx, p5, 20, hipY - 4 + bodyBob, 74, 0.08, 0.55, Math.sin(t * 6) * 0.16, false);

      // Chân khủng long sau (Đùi p3 -> Cẳng chân p4 chạm chuẩn y=0!)
      drawImgH(ctx, p3, 0, hipY + 2, 34, 0.80, 0.20, 0.05, true);
      drawImgH(ctx, p4, -12, -38, 46, 0.55, 0.12, 0, true);

      // Lồng xương sườn (p1)
      drawImgW(ctx, p1, -2, hipY - 8 + bodyBob, 64, 0.5, 0.5, -0.10 + bodyLean, false);

      // Chân khủng long trước (Đùi p3 -> Cẳng chân p4 chạm chuẩn y=0!)
      drawImgH(ctx, p3, 8, hipY + 3, 35, 0.80, 0.20, -0.04, false);
      drawImgH(ctx, p4, -4, -37, 46, 0.55, 0.12, 0, false);

      // Tay vuốt xương phía trước ngực (p2)
      drawImgH(ctx, p2, -16, hipY - 4 + bodyBob, 38, 0.42, 0.14, 0.18 - swing * 0.22 + armFwdBoost, false);

      // Hộp sọ Khủng Long T-Rex mắt lửa (p0)
      drawImgH(
        ctx,
        p0,
        -26,
        hipY - 24 + bodyBob,
        50,
        0.82,
        0.52,
        bodyLean + Math.sin(t * 6) * 0.12 + (isAttack ? -0.25 : 0),
        false
      );
    }

    // ---------------- 15. XE TĂNG RÔ-BỐT MẮT LAZE (#16: Thân ngồi khít lên bánh xích, ống xả gắn lưng!) ----------------
    else if (arch === "tank_5") {
      const rumble = Math.sin(t * 22) * 1.2;
      const recoil = isAttack ? 9 : Math.max(0, Math.sin(t * 6.5)) * 4;
      // Ống xả khói gắn sát lưng giáp (p4, mặt bích ở góc dưới-trái 0.16, 0.80!)
      drawImgH(ctx, p4, 24, -46 + rumble, 44, 0.16, 0.80, Math.sin(t * 12) * 0.06, false);
      // Bánh xích xe tăng bám chặt mặt đường y=0 (p3)
      drawImgW(ctx, p3, 2, -19, 84, 0.5, 0.56, 0, false);
      // Thân pháo đài xe tăng ngồi khít lên bánh xích (p1)
      drawImgH(ctx, p1, 2, -48 + rumble, 52, 0.5, 0.55, bodyLean * 0.5, false);
      // Tháp đầu mắt Laze đỏ (p0)
      drawImgH(ctx, p0, -6, -76 + rumble, 39, 0.55, 0.72, Math.sin(t * 4.5) * 0.08, false);
      // Nòng đại bác Plasma gắn khít ổ pháo trước (p2, gốc tại 0.86, 0.50)!
      drawImgW(ctx, p2, -12 + recoil, -50 + rumble, 62, 0.86, 0.50, isCharge ? 0.12 : 0, false);
    }

    // ---------------- 16. PHÁP SƯ BÓNG ĐÊM MŨ NHỌN (#17: Tay áo nối liền bàn tay giơ Trượng Phép ra trước!) ----------------
    else if (arch === "wizard_5") {
      const floatOff = Math.sin(t * 4.5) * 4 + (isCharge ? -6 : 0);
      // Đôi giày phép mũi cong chạm sát đất (p4)
      drawImgW(ctx, p4, 2, -14 + floatOff * 0.25, 48, 0.5, 0.58, 0, false);
      // Áo choàng sao tím (p1)
      drawImgH(ctx, p1, 4, -48 + floatOff, 64, 0.5, 0.52, bodyLean, false);
      // Đầu mũ phù thủy mắt sáng (p0)
      drawImgH(ctx, p0, -2, -82 + floatOff, 50, 0.52, 0.74, Math.sin(t * 4.8) * 0.09, false);
      // Cánh tay áo tím vươn ra trước (p2) nối liền bàn tay giơ Trượng Pha Lê (p3) không che mặt!
      ctx.save();
      ctx.translate(2, -60 + floatOff);
      ctx.rotate(0.72 - swing * 0.16 + armFwdBoost * 0.75);
      drawImgH(ctx, p2, 0, 0, 34, 0.42, 0.16, 0, false);
      ctx.translate(-6, 22);
      ctx.rotate(-0.82 + Math.sin(t * 6.5) * 0.12);
      drawImgH(ctx, p3, 0, 0, 68, 0.58, 0.55, 0, false);
      ctx.restore();
    }

    // Hiệu ứng chớp sáng khi vừa bị đánh trúng (hurt) hoặc bốc lửa khi kết liễu (hitProgress > 0)
    if (isHurt && hitProgress === 0) {
      ctx.fillStyle = "rgba(254, 240, 138, 0.55)";
      ctx.beginPath();
      ctx.arc(-8, -56, 36, 0, Math.PI * 2);
      ctx.fill();
    }
    if (hitProgress > 0.08) {
      ctx.fillStyle = "rgba(249, 115, 22, 0.8)";
      for (let i = 0; i < 6; i++) {
        const fx = Math.sin(t * 25 + i * 2) * 32;
        const fy = -22 - i * 16 - hitProgress * 30;
        ctx.beginPath();
        ctx.arc(fx, fy, 12 + (i % 3) * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    return true;
  }

  function getMonsterIdxByLetterId(letterId) {
    const idx = MONSTERS_29.findIndex((m) => m.lid === letterId);
    return idx >= 0 ? idx : 0;
  }

  return {
    MONSTERS_29,
    getMonsterIdxByLetterId,
    getMonsterName: (idx) => MONSTERS_29[((idx % 29) + 29) % 29].name,
    drawMonster
  };
})();
