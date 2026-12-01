// Hệ Thống Xương 2D Cho Trọn Bộ 29 Quái Vật Thuần 2D Nhìn Ngang 90° (Quay Mặt Sang Trái)
// Tự động nạp từng mảnh khớp assets/monsters/m01..m29/p0..p5.png và diễn hoạt 60fps riêng biệt cho từng loài!

window.MONSTER_RIG = (function () {
  const MONSTERS_29 = [
    { num: 1,  lid: "o",  name: "Quái Vật Xác Ướp Tím",        arch: "biped_tail",  count: 6, scale: 1.02 },
    { num: 2,  lid: "oo", name: "Rô-bốt Mắt Đỏ",               arch: "biped_pack",  count: 6, scale: 1.05 },
    { num: 3,  lid: "ow", name: "Quái Thú Đá Dung Nham",       arch: "biped_heavy", count: 5, scale: 1.10 },
    { num: 4,  lid: "a",  name: "Dơi Bóng Đêm Ánh Tím",        arch: "winged_5",    count: 5, scale: 1.04 },
    { num: 5,  lid: "aw", name: "Cua Khổng Lồ Đỏ Rực",         arch: "crab_5",      count: 5, scale: 1.05 },
    { num: 6,  lid: "aa", name: "Bọ Cạp Thép Sa Mạc",          arch: "scorpion_5",  count: 5, scale: 1.08 },
    { num: 7,  lid: "c",  name: "Quái Vật Băng Giá",           arch: "biped_heavy", count: 5, scale: 1.10 },
    { num: 8,  lid: "e",  name: "Nhện Cơ Khí Đen Đỏ",          arch: "spider_5",    count: 5, scale: 1.05 },
    { num: 9,  lid: "ee", name: "Quái Vật Điện Sét Vàng",      arch: "biped_agile", count: 5, scale: 1.02 },
    { num: 10, lid: "i",  name: "Đầu Lâu Hải Tặc Sắt",         arch: "pirate_6",    count: 6, scale: 1.04 },
    { num: 11, lid: "u",  name: "Bạch Tuộc Vũ Trụ Tím",        arch: "octopus_5",   count: 5, scale: 1.05 },
    { num: 12, lid: "uw", name: "Chiến Binh Xương Khủng Long", arch: "dino_6",      count: 6, scale: 1.12 },
    { num: 13, lid: "b",  name: "Đấu Sĩ Bò Tót Sắt",           arch: "biped_tail",  count: 6, scale: 1.10 },
    { num: 14, lid: "d",  name: "Cá Mập Cướp Biển Cơ Khí",     arch: "biped_tail",  count: 6, scale: 1.08 },
    { num: 15, lid: "dd", name: "Rồng Lửa Nhí Tinh Nghịch",    arch: "dragon_6",    count: 6, scale: 1.10 },
    { num: 16, lid: "m",  name: "Xe Tăng Rô-bốt Mắt Laze",     arch: "tank_5",      count: 5, scale: 1.08 },
    { num: 17, lid: "n",  name: "Pháp Sư Bóng Đêm Mũ Nhọn",    arch: "wizard_5",    count: 5, scale: 1.04 },
    { num: 18, lid: "l",  name: "Gấu Giáp Sắt Bắc Cực",        arch: "biped_heavy", count: 5, scale: 1.12 },
    { num: 19, lid: "t",  name: "Khỉ Đột Giáp Tím",            arch: "biped_heavy", count: 5, scale: 1.14 },
    { num: 20, lid: "h",  name: "Hổ Máy Nanh Vàng",            arch: "biped_tail",  count: 6, scale: 1.08 },
    { num: 21, lid: "v",  name: "Voi Chiến Giáp Đồng",         arch: "elephant_6",  count: 6, scale: 1.18 },
    { num: 22, lid: "k",  name: "Kỵ Sĩ Bóng Tối Giáp Đen",     arch: "knight_6",    count: 6, scale: 1.10 },
    { num: 23, lid: "g",  name: "Chim Ưng Thép Bão Tố",        arch: "winged_5",    count: 5, scale: 1.10 },
    { num: 24, lid: "p",  name: "Phượng Hoàng Lửa Bóng Đêm",   arch: "winged_5",    count: 5, scale: 1.12 },
    { num: 25, lid: "q",  name: "Tê Giác Pháo Đài Thép",       arch: "rhino_5",     count: 5, scale: 1.16 },
    { num: 26, lid: "r",  name: "Rồng Sấm Xanh Vũ Trụ",        arch: "dragon_6",    count: 6, scale: 1.16 },
    { num: 27, lid: "s",  name: "Sư Tử Lửa Hoàng Kim",         arch: "biped_tail",  count: 6, scale: 1.12 },
    { num: 28, lid: "x",  name: "Rô-bốt Đại Tướng Đỏ Đen",     arch: "overlord_5",  count: 5, scale: 1.16 },
    { num: 29, lid: "y",  name: "Vua Rồng Thiên Hà",           arch: "dragon_6",    count: 6, scale: 1.24 }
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

  // Vẽ 1 mảnh ảnh giữ ĐÚNG tỷ lệ gốc (aspect ratio) theo chiều cao mục tiêu `targetH`
  function drawImgH(ctx, img, x, y, targetH, ax = 0.5, ay = 0.5, rot = 0, dim = false) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const w = targetH * aspect;
    const h = targetH;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (dim) ctx.filter = "brightness(0.76)";
    ctx.drawImage(img, -w * ax, -h * ay, w, h);
    ctx.restore();
  }

  // Vẽ 1 mảnh ảnh giữ ĐÚNG tỷ lệ gốc theo chiều rộng mục tiêu `targetW`
  function drawImgW(ctx, img, x, y, targetW, ax = 0.5, ay = 0.5, rot = 0, dim = false) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const aspect = img.naturalHeight / img.naturalWidth;
    const w = targetW;
    const h = targetW * aspect;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (dim) ctx.filter = "brightness(0.76)";
    ctx.drawImage(img, -w * ax, -h * ay, w, h);
    ctx.restore();
  }

  // ================= HÀM VẼ CHÍNH 29 QUÁI VẬT GẮN XƯƠNG 2D =================
  function drawMonster(ctx, monsterIdx, x, y, animTime, hitProgress = 0) {
    const { spec, imgs } = getParts(monsterIdx);
    const ready = imgs[0] && imgs[0].complete && imgs[0].naturalWidth > 0 && imgs[1] && imgs[1].complete;
    if (!ready) return false;

    const t = animTime;
    const breathe = Math.sin(t * 5.2);
    const stomp = Math.sin(t * 6.5);
    const swing = Math.sin(t * 5.8);

    ctx.save();
    ctx.translate(x, y);

    // Hiệu ứng bị chưởng chữ cái đánh trúng: rung giật, chớp đỏ, bốc cháy & tan biến!
    if (hitProgress > 0) {
      const shakeX = Math.sin(t * 75) * (1 - hitProgress) * 16;
      const flyY = -hitProgress * 45;
      ctx.translate(shakeX, flyY);
      ctx.rotate(hitProgress * 0.65);
      ctx.globalAlpha = Math.max(0, 1 - hitProgress * 1.15);
    }

    // Bóng đổ trên mặt đất
    ctx.fillStyle = "rgba(15, 23, 42, 0.24)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 42 * spec.scale, 8, 0, 0, Math.PI * 2);
    ctx.fill();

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
    const arch = spec.arch;
    const [p0, p1, p2, p3, p4, p5] = imgs;

    // ---------------- 1. NHÓM 2 CHÂN ĐỨNG (BIPED: Xác Ướp, Rô-bốt, Đá, Băng, Sét, Bò Tót, Cá Mập, Gấu, Khỉ Đột, Hổ, Sư Tử) ----------------
    if (arch === "biped_tail" || arch === "biped_pack" || arch === "biped_heavy" || arch === "biped_agile") {
      const isHeavy = arch === "biped_heavy";
      const hipY = -52 + breathe * 3;
      const legH = isHeavy ? 56 : 54;
      const torsoH = isHeavy ? 62 : 56;
      const headH = isHeavy ? 42 : 40;

      // Đuôi / Băng quấn / Balo phản lực phía sau lưng (p5)
      if (p5) {
        if (arch === "biped_pack") {
          drawImgH(ctx, p5, 24, hipY - 30, 52, 0.2, 0.5, breathe * 0.06, false);
        } else {
          drawImgW(ctx, p5, 16, hipY - 4, 54, 0.12, 0.5, Math.sin(t * 7) * 0.28, false);
        }
      }

      // Chân sau (tối hơn 24%)
      drawImgH(ctx, p4, -10, hipY + 4, legH, 0.5, 0.12, -stomp * 0.16, true);

      // Tay sau (tối hơn 24% - gập vung đe dọa)
      ctx.save();
      ctx.translate(-12, hipY - 40);
      ctx.rotate(-0.28 + swing * 0.22);
      drawImgH(ctx, p2, 0, 0, 32, 0.5, 0.18, 0, true);
      ctx.translate(0, 22);
      ctx.rotate(0.45 + swing * 0.2);
      drawImgH(ctx, p3, 0, 0, 38, 0.55, 0.18, 0, true);
      ctx.restore();

      // Thân chính (p1)
      drawImgH(ctx, p1, 0, hipY - 26, torsoH, 0.5, 0.52, breathe * 0.04, false);

      // Chân trước
      drawImgH(ctx, p4, 8, hipY + 4, legH, 0.5, 0.12, stomp * 0.16, false);

      // Đầu gật gừ gầm gừ (p0)
      drawImgH(ctx, p0, -10, hipY - torsoH + 4, headH, 0.58, 0.78, -0.06 + Math.sin(t * 6) * 0.14, false);

      // Tay trước (bắp tay p2 -> cẳng tay/vũ khí p3 vung mạnh!)
      ctx.save();
      ctx.translate(10, hipY - 38);
      ctx.rotate(0.18 - swing * 0.26);
      drawImgH(ctx, p2, 0, 0, 34, 0.5, 0.18, 0, false);
      ctx.translate(0, 23);
      ctx.rotate(0.42 + Math.sin(t * 7.5) * 0.28);
      drawImgH(ctx, p3, 0, 0, 42, 0.62, 0.22, 0, false);
      ctx.restore();
    }

    // ---------------- 2. NHÓM CÓ CÁNH BAY (Dơi #4, Chim Ưng #23, Phượng Hoàng #24) ----------------
    else if (arch === "winged_5") {
      const flyY = -88 + Math.sin(t * 5.5) * 12;
      const flap = Math.sin(t * 10.5) * 0.52;

      // Cánh sau (tối hơn)
      drawImgW(ctx, p2, 6, flyY - 12, 74, 0.14, 0.72, -0.25 - flap * 0.85, true);
      // Đuôi vẫy phía sau (p4)
      drawImgW(ctx, p4, 18, flyY + 12, 56, 0.15, 0.45, Math.sin(t * 7) * 0.22, false);
      // Chân sau & chân trước co duỗi trên không (p3)
      drawImgH(ctx, p3, -4, flyY + 18, 40, 0.5, 0.15, 0.2 + breathe * 0.12, true);
      drawImgH(ctx, p3, 8, flyY + 18, 40, 0.5, 0.15, -0.1 - breathe * 0.12, false);
      // Thân (p1)
      drawImgH(ctx, p1, 0, flyY, 54, 0.5, 0.5, breathe * 0.06, false);
      // Đầu mổ/gầm (p0)
      drawImgH(ctx, p0, -18, flyY - 22, 42, 0.62, 0.68, Math.sin(t * 6.5) * 0.15, false);
      // Cánh trước vỗ mạnh (p2)
      drawImgW(ctx, p2, 10, flyY - 8, 82, 0.14, 0.72, -0.1 + flap, false);
    }

    // ---------------- 3. NHÓM RỒNG 6 KHỚP (Rồng Lửa #15, Rồng Sấm #26, Trùm Cuối Vua Rồng #29) ----------------
    else if (arch === "dragon_6") {
      const hipY = -56 + breathe * 4;
      const flap = Math.sin(t * 8.5) * 0.36;

      // Cánh rồng sau (p2)
      drawImgW(ctx, p2, 6, hipY - 38, 84, 0.12, 0.72, -0.25 - flap * 0.75, true);
      // Đuôi rồng vẫy uốn lượn (p5)
      drawImgW(ctx, p5, 16, hipY - 2, 72, 0.14, 0.55, Math.sin(t * 6) * 0.24, false);
      // Chân rồng sau (p4)
      drawImgH(ctx, p4, -10, hipY + 4, 54, 0.5, 0.14, -stomp * 0.14, true);
      // Tay rồng sau (p3)
      drawImgH(ctx, p3, -14, hipY - 28, 44, 0.5, 0.18, 0.3 + swing * 0.2, true);
      // Thân rồng (p1)
      drawImgH(ctx, p1, 0, hipY - 24, 58, 0.5, 0.55, breathe * 0.05, false);
      // Chân rồng trước (p4)
      drawImgH(ctx, p4, 8, hipY + 4, 56, 0.5, 0.14, stomp * 0.14, false);
      // Đầu rồng gầm gừ (p0)
      drawImgH(ctx, p0, -22, hipY - 52, 48, 0.66, 0.65, Math.sin(t * 5.8) * 0.16, false);
      // Tay rồng trước vung vuốt (p3)
      drawImgH(ctx, p3, 4, hipY - 26, 46, 0.5, 0.18, 0.2 - swing * 0.28, false);
      // Cánh rồng trước vỗ uy lực (p2)
      drawImgW(ctx, p2, 12, hipY - 34, 92, 0.12, 0.72, -0.12 + flap, false);
    }

    // ---------------- 4. KHỦNG LONG XƯƠNG T-REX (#12) ----------------
    else if (arch === "dino_6") {
      const hipY = -58 + breathe * 4;
      // Đuôi xương dài vẫy (p5)
      drawImgW(ctx, p5, 22, hipY - 12, 82, 0.08, 0.45, Math.sin(t * 6.5) * 0.2, false);
      // Chân sau: đùi (p3) + cẳng chân (p4)
      drawImgH(ctx, p3, -4, hipY - 6, 30, 0.5, 0.2, -stomp * 0.16, true);
      drawImgH(ctx, p4, -6, hipY + 10, 48, 0.55, 0.14, stomp * 0.12, true);
      // Lồng sườn xương (p1)
      drawImgW(ctx, p1, -2, hipY - 22, 66, 0.5, 0.5, breathe * 0.05, false);
      // Tay nhỏ xíu vẫy (p2)
      drawImgH(ctx, p2, -20, hipY - 12, 34, 0.5, 0.15, Math.sin(t * 10) * 0.25, false);
      // Chân trước: đùi (p3) + cẳng chân (p4)
      drawImgH(ctx, p3, 10, hipY - 6, 32, 0.5, 0.2, stomp * 0.18, false);
      drawImgH(ctx, p4, 8, hipY + 10, 50, 0.55, 0.14, -stomp * 0.12, false);
      // Sọ khủng long gật đớp (p0)
      drawImgH(ctx, p0, -34, hipY - 38, 52, 0.72, 0.55, Math.sin(t * 7) * 0.18, false);
    }

    // ---------------- 5. CUA KHỔNG LỒ (#5) ----------------
    else if (arch === "crab_5") {
      const bodyY = -44 + Math.abs(Math.sin(t * 7)) * -5;
      // 3 chân cua bò lồm ngồm (p3 + p4)
      [-14, 4, 22].forEach((lx, i) => {
        const w = Math.sin(t * 10 + i * 2) * 0.25;
        drawImgH(ctx, p4, lx, bodyY + 10, 38, 0.35, 0.12, w, i === 0);
      });
      // Càng cua sau (p2)
      drawImgH(ctx, p2, -26, bodyY - 8, 54, 0.72, 0.55, -0.2 + Math.sin(t * 9) * 0.25, true);
      // Mai cua (p1)
      drawImgW(ctx, p1, 4, bodyY - 4, 72, 0.5, 0.55, breathe * 0.05, false);
      // Đầu cua mắt vàng (p0)
      drawImgW(ctx, p0, -24, bodyY - 6, 48, 0.6, 0.5, Math.sin(t * 6) * 0.1, false);
      // Càng cua trước khổng lồ kẹp cạch cạch! (p2)
      drawImgH(ctx, p2, -16, bodyY + 2, 62, 0.72, 0.55, 0.15 - Math.sin(t * 9) * 0.32, false);
    }

    // ---------------- 6. BỌ CẠP THÉP SA MẠC (#6) ----------------
    else if (arch === "scorpion_5") {
      const bodyY = -44 + breathe * 3;
      // Đuôi kim độc cong vút giơ lên đập xuống! (p4)
      drawImgH(ctx, p4, 22, bodyY - 26, 76, 0.45, 0.82, Math.sin(t * 6.5) * 0.24, false);
      // 3 cặp chân bọ cạp bước đều (p3)
      [-10, 8, 24].forEach((lx, i) => {
        drawImgH(ctx, p3, lx, bodyY + 4, 42, 0.25, 0.15, Math.sin(t * 10 + i * 2) * 0.2, i === 0);
      });
      // Thân đốt thép (p1)
      drawImgW(ctx, p1, 6, bodyY - 4, 72, 0.5, 0.5, 0, false);
      // Đầu bọ cạp (p0)
      drawImgW(ctx, p0, -30, bodyY - 4, 46, 0.65, 0.5, Math.sin(t * 5) * 0.1, false);
      // Càng kẹp thép vung mạnh phía trước (p2)
      drawImgH(ctx, p2, -24, bodyY + 4, 58, 0.75, 0.32, Math.sin(t * 8) * 0.25, false);
    }

    // ---------------- 7. NHỆN CƠ KHÍ ĐEN ĐỎ (#8) ----------------
    else if (arch === "spider_5") {
      const bodyY = -46 + breathe * 4;
      // 4 cặp chân nhện cơ khí bò siêu mượt (p2 + p3)
      [-18, -4, 12, 26].forEach((lx, i) => {
        const w = Math.sin(t * 11 + i * 1.6) * 0.22;
        drawImgH(ctx, p3, lx, bodyY + 4, 46, 0.35, 0.12, w, i % 2 === 0);
      });
      // Pháo laze lưng ngắm bắn (p4)
      drawImgW(ctx, p4, 4, bodyY - 26, 46, 0.5, 0.7, Math.sin(t * 5) * 0.12, false);
      // Bụng nhện (p1)
      drawImgW(ctx, p1, 14, bodyY - 4, 62, 0.5, 0.5, 0, false);
      // Đầu mắt đỏ (p0)
      drawImgW(ctx, p0, -24, bodyY, 48, 0.6, 0.5, Math.sin(t * 7) * 0.1, false);
    }

    // ---------------- 8. ĐẦU LÂU HẢI TẶC SẮT (#10) ----------------
    else if (arch === "pirate_6") {
      const hipY = -52 + Math.abs(stomp) * -4;
      // Chân gỗ sau (p5) & Chân bốt trước (p4)
      drawImgH(ctx, p5, -8, hipY + 4, 52, 0.5, 0.12, -stomp * 0.2, true);
      drawImgH(ctx, p4, 8, hipY + 4, 54, 0.5, 0.12, stomp * 0.2, false);
      // Áo hải tặc (p1)
      drawImgH(ctx, p1, 0, hipY - 26, 58, 0.5, 0.52, breathe * 0.04, false);
      // Đầu sọ mũ hải tặc (p0)
      drawImgH(ctx, p0, -6, hipY - 56, 44, 0.55, 0.78, Math.sin(t * 6) * 0.14, false);
      // Tay cầm đao vung chém! (p2 + p3)
      ctx.save();
      ctx.translate(8, hipY - 38);
      ctx.rotate(0.2 - swing * 0.32);
      drawImgH(ctx, p2, 0, 0, 34, 0.5, 0.18, 0, false);
      ctx.translate(-4, 22);
      ctx.rotate(Math.sin(t * 8) * 0.35);
      drawImgW(ctx, p3, 0, 0, 56, 0.72, 0.52, 0, false);
      ctx.restore();
    }

    // ---------------- 9. BẠCH TUỘC VŨ TRỤ TÍM (#11) ----------------
    else if (arch === "octopus_5") {
      const hoverY = -56 + Math.sin(t * 4.5) * 7;
      // Cụm xúc tu đáy uốn lượn (p4)
      drawImgW(ctx, p4, 0, hoverY + 34, 68, 0.5, 0.45, Math.sin(t * 6) * 0.08, false);
      // Xúc tu sau (p2)
      drawImgH(ctx, p2, 18, hoverY - 10, 44, 0.5, 0.18, -0.25 + swing * 0.25, true);
      // Giáp phi hành gia (p1)
      drawImgH(ctx, p1, 0, hoverY - 4, 50, 0.5, 0.5, breathe * 0.04, false);
      // Đầu bạch tuộc trong cầu kính (p0)
      drawImgH(ctx, p0, -2, hoverY - 46, 52, 0.5, 0.58, Math.sin(t * 4) * 0.08, false);
      // Xúc tu cầm súng tia cam chĩa về trước! (p3)
      drawImgW(ctx, p3, -24, hoverY - 8, 58, 0.72, 0.5, Math.sin(t * 8) * 0.18, false);
    }

    // ---------------- 10. XE TĂNG RÔ-BỐT MẮT LAZE (#16) ----------------
    else if (arch === "tank_5") {
      const rumble = Math.sin(t * 22) * 1.5;
      // Ống xả sau lưng (p4)
      drawImgH(ctx, p4, 34, -62 + rumble, 38, 0.3, 0.75, Math.sin(t * 14) * 0.08, false);
      // Bánh xích xe tăng (p3)
      drawImgW(ctx, p3, 2, -20, 82, 0.5, 0.55, 0, false);
      // Thân xe tăng (p1)
      drawImgH(ctx, p1, 2, -56 + rumble, 54, 0.5, 0.55, 0, false);
      // Tháp pháo mắt đỏ xoay nhẹ (p0)
      drawImgH(ctx, p0, -10, -86 + rumble, 38, 0.55, 0.65, Math.sin(t * 5) * 0.1, false);
      // Nòng pháo plasma giật nảy! (p2)
      const recoil = Math.max(0, Math.sin(t * 7)) * 7;
      drawImgW(ctx, p2, -28 + recoil, -54 + rumble, 64, 0.75, 0.5, 0, false);
    }

    // ---------------- 11. PHÁP SƯ BÓNG ĐÊM MŨ NHỌN (#17) ----------------
    else if (arch === "wizard_5") {
      const floatY = -54 + Math.sin(t * 4.5) * 6;
      // Giày mũi cong (p4)
      drawImgW(ctx, p4, 2, -16, 48, 0.5, 0.55, 0, false);
      // Áo choàng sao tím (p1)
      drawImgH(ctx, p1, 2, floatY + 4, 62, 0.5, 0.52, breathe * 0.04, false);
      // Đầu mũ nhọn mắt vàng (p0)
      drawImgH(ctx, p0, -4, floatY - 38, 52, 0.52, 0.68, Math.sin(t * 5) * 0.1, false);
      // Tay áo (p2) + Gậy phép phát sáng vẫy bùa (p3)
      ctx.save();
      ctx.translate(-6, floatY - 12);
      ctx.rotate(Math.sin(t * 6.5) * 0.22);
      drawImgH(ctx, p2, 12, 4, 34, 0.5, 0.2, 0, false);
      drawImgH(ctx, p3, -16, -2, 64, 0.5, 0.55, -0.15 + Math.sin(t * 8) * 0.18, false);
      ctx.restore();
    }

    // ---------------- 12. VOI CHIẾN GIÁP ĐỒNG (#21) ----------------
    else if (arch === "elephant_6") {
      const hipY = -54 + breathe * 3;
      // Chân sau & chân trước trụ thép (p5)
      drawImgH(ctx, p5, -14, hipY + 4, 56, 0.5, 0.12, -stomp * 0.14, true);
      drawImgH(ctx, p5, 12, hipY + 4, 58, 0.5, 0.12, stomp * 0.14, false);
      // Thân pháo đài đồng (p1)
      drawImgW(ctx, p1, 4, hipY - 24, 78, 0.5, 0.52, breathe * 0.03, false);
      // Đầu voi ngà vàng (p0) + Tai thép vẫy (p2)
      drawImgH(ctx, p0, -34, hipY - 26, 58, 0.62, 0.52, Math.sin(t * 5) * 0.12, false);
      drawImgH(ctx, p2, -10, hipY - 36, 36, 0.25, 0.45, Math.sin(t * 7) * 0.2, false);
      // Tay + Nắm đấm khổng lồ (p3 + p4)
      ctx.save();
      ctx.translate(12, hipY - 32);
      ctx.rotate(0.15 - swing * 0.24);
      drawImgH(ctx, p3, 0, 0, 34, 0.5, 0.18, 0, false);
      ctx.translate(0, 22);
      drawImgH(ctx, p4, 0, 0, 44, 0.55, 0.18, 0.35 + swing * 0.2, false);
      ctx.restore();
    }

    // ---------------- 13. KỴ SĨ BÓNG TỐI GIÁP ĐEN (#22) ----------------
    else if (arch === "knight_6") {
      const hipY = -54 + breathe * 3;
      // Áo choàng đỏ rách bay phần phật (p5)
      drawImgH(ctx, p5, 22, hipY - 12, 74, 0.2, 0.45, Math.sin(t * 8) * 0.12, false);
      // Chân sau & chân trước giáp đen (p4) — nâng khít lên giáp ngực không hở khe!
      drawImgH(ctx, p4, -9, hipY - 2, 58, 0.5, 0.12, -stomp * 0.16, true);
      drawImgH(ctx, p4, 7, hipY - 2, 58, 0.5, 0.12, stomp * 0.16, false);
      // Giáp ngực đen (p1)
      drawImgH(ctx, p1, 0, hipY - 22, 60, 0.5, 0.52, breathe * 0.04, false);
      // Mũ giáp sừng mắt đỏ (p0)
      drawImgH(ctx, p0, -8, hipY - 60, 44, 0.55, 0.75, Math.sin(t * 5.5) * 0.1, false);
      // Tay vai (p2) + Tay cầm đại kiếm đỏ vung chém! (p3)
      ctx.save();
      ctx.translate(6, hipY - 38);
      ctx.rotate(0.12 - swing * 0.28);
      drawImgH(ctx, p2, 0, 0, 34, 0.5, 0.18, 0, false);
      ctx.translate(-6, 22);
      drawImgW(ctx, p3, 0, 0, 74, 0.72, 0.42, Math.sin(t * 7) * 0.26, false);
      ctx.restore();
    }

    // ---------------- 14. TÊ GIÁC PHÁO ĐÀI THÉP (#25) ----------------
    else if (arch === "rhino_5") {
      const hipY = -54 + breathe * 3;
      // Chân sau & chân trước (p4)
      drawImgH(ctx, p4, -12, hipY + 4, 56, 0.5, 0.12, -stomp * 0.14, true);
      drawImgH(ctx, p4, 10, hipY + 4, 56, 0.5, 0.12, stomp * 0.14, false);
      // Tay sau (p2)
      drawImgH(ctx, p2, -12, hipY - 38, 56, 0.5, 0.16, -0.2 + swing * 0.2, true);
      // Thân sắt đồ sộ (p1)
      drawImgH(ctx, p1, 0, hipY - 26, 62, 0.5, 0.52, breathe * 0.04, false);
      // Đầu sừng khoan cam húc về trước (p0)
      drawImgH(ctx, p0, -24, hipY - 46, 48, 0.65, 0.55, Math.sin(t * 7) * 0.15, false);
      // Tay trước khổng lồ (p3)
      drawImgH(ctx, p3, 12, hipY - 36, 58, 0.5, 0.16, 0.18 - swing * 0.26, false);
    }

    // ---------------- 15. RÔ-BỐT ĐẠI TƯỚNG ĐỎ ĐEN (#28) ----------------
    else if (arch === "overlord_5") {
      const hipY = -58 + breathe * 4;
      // Đôi cánh đỏ đen sau lưng (p4)
      drawImgH(ctx, p4, 24, hipY - 40, 78, 0.25, 0.55, Math.sin(t * 7) * 0.18, false);
      // Chân phản lực sau & trước (p3)
      drawImgH(ctx, p3, -10, hipY + 4, 58, 0.5, 0.12, -stomp * 0.15, true);
      drawImgH(ctx, p3, 8, hipY + 4, 58, 0.5, 0.12, stomp * 0.15, false);
      // Thân gai vàng đen (p1)
      drawImgH(ctx, p1, 0, hipY - 30, 58, 0.5, 0.52, breathe * 0.04, false);
      // Đầu đại tướng mắt đỏ (p0)
      drawImgH(ctx, p0, -8, hipY - 62, 42, 0.55, 0.78, Math.sin(t * 5) * 0.1, false);
      // Tay vung đại kích plasma đỏ rực! (p2)
      drawImgH(ctx, p2, -10, hipY - 34, 88, 0.65, 0.45, Math.sin(t * 6.5) * 0.24, false);
    }

    // Hiệu ứng lửa cháy bùng khi bị đánh trúng!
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
