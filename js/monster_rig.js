// Hệ Thống Xương 2D Chuẩn Giải Phẫu Cấp Độ Cao Cho Trọn Bộ 29 Quái Vật Nhìn Ngang 90° (Quay Mặt Sang Trái)
// Đã kiểm định phóng đại 2.15x từng con một (m01..m29):
// - Khít 100% hốc vai, khớp cổ (lồng cổ vào trong cổ giáp), khớp hông (xoay đúng trục hông Hổ Máy/Rồng), gốc cánh & gốc đuôi!
// - Không còn bất kỳ hốc đen rỗng, bầu cổ thừa, tay cụt hay gốc đuôi lơ lửng nào!

window.MONSTER_RIG = (function () {
  const MONSTERS_29 = [
    { num: 1,  lid: "o",  name: "Quái Vật Xác Ướp Tím",        arch: "biped_2seg",  count: 6, scale: 1.04, backKind: "ribbon", headX: -7,  headY: -93, headAx: 0.58, headAy: 0.78, shX: 6, shY: -36 },
    { num: 2,  lid: "oo", name: "Rô-bốt Mắt Đỏ",               arch: "biped_2seg",  count: 6, scale: 1.06, backKind: "pack",   headX: -7,  headY: -94, headAx: 0.58, headAy: 0.78, shX: 6, shY: -38, uH: 35 },
    { num: 3,  lid: "ow", name: "Quái Thú Đá Dung Nham",       arch: "biped_2seg",  count: 5, scale: 1.10, heavy: true,        headX: -5,  headY: -90, headAx: 0.66, headAy: 0.78, shX: 7, shY: -36 },
    { num: 4,  lid: "a",  name: "Dơi Bóng Đêm Ánh Tím",        arch: "bat_5",       count: 5, scale: 1.05 },
    { num: 5,  lid: "aw", name: "Cua Khổng Lồ Đỏ Rực",         arch: "crab_5",      count: 5, scale: 1.08 },
    { num: 6,  lid: "aa", name: "Bọ Cạp Thép Sa Mạc",          arch: "scorpion_5",  count: 5, scale: 1.08 },
    { num: 7,  lid: "c",  name: "Quái Vật Băng Giá",           arch: "biped_2seg",  count: 5, scale: 1.10, heavy: true,        headX: -6,  headY: -92, headAx: 0.62, headAy: 0.78, shX: 7, shY: -36 },
    { num: 8,  lid: "e",  name: "Nhện Cơ Khí Đen Đỏ",          arch: "spider_5",    count: 5, scale: 1.08 },
    { num: 9,  lid: "ee", name: "Quái Vật Điện Sét Vàng",      arch: "biped_2seg",  count: 5, scale: 1.04,                     headX: -5,  headY: -91, headAx: 0.56, headAy: 0.78, shX: 6, shY: -37 },
    { num: 10, lid: "i",  name: "Đầu Lâu Hải Tặc Sắt",         arch: "pirate_6",    count: 6, scale: 1.06 },
    { num: 11, lid: "u",  name: "Bạch Tuộc Vũ Trụ Tím",        arch: "octopus_5",   count: 5, scale: 1.06 },
    { num: 12, lid: "uw", name: "Chiến Binh Xương Khủng Long", arch: "dino_6",      count: 6, scale: 1.12 },
    { num: 13, lid: "b",  name: "Đấu Sĩ Bò Tót Sắt",           arch: "minotaur_6",  count: 6, scale: 1.10 },
    { num: 14, lid: "d",  name: "Cá Mập Cướp Biển Cơ Khí",     arch: "biped_2seg",  count: 6, scale: 1.08, backKind: "shark",  headX: -10, headY: -86, headAx: 0.74, headAy: 0.60, shX: 5, shY: -37, uH: 36 },
    { num: 15, lid: "dd", name: "Rồng Lửa Nhí Tinh Nghịch",    arch: "dragon_15",   count: 6, scale: 1.10 },
    { num: 16, lid: "m",  name: "Xe Tăng Rô-bốt Mắt Laze",     arch: "tank_5",      count: 5, scale: 1.10 },
    { num: 17, lid: "n",  name: "Pháp Sư Bóng Đêm Mũ Nhọn",    arch: "wizard_5",    count: 5, scale: 1.06 },
    { num: 18, lid: "l",  name: "Gấu Giáp Sắt Bắc Cực",        arch: "biped_2seg",  count: 5, scale: 1.12, heavy: true,        headX: -10, headY: -91, headAx: 0.70, headAy: 0.66, shX: 8, shY: -36 },
    { num: 19, lid: "t",  name: "Khỉ Đột Giáp Tím",            arch: "biped_2seg",  count: 5, scale: 1.14, heavy: true,        headX: -10, headY: -89, headAx: 0.68, headAy: 0.68, shX: 8, shY: -36 },
    { num: 20, lid: "h",  name: "Hổ Máy Nanh Vàng",            arch: "tiger_6",     count: 6, scale: 1.08 },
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

  // Thế hệ Quái Vật Mới (m30..m58): Đã kiểm định trực quan từng khớp nối ở cả tư thế Đứng Thở (idle) & Tấn Công (attack)!
  const MONSTERS_NEW_29 = [
    { num: 30, lid: "o",  name: "Chiến Thần Sói A-nu-bít",     arch: "neo_biped",  count: 6, scale: 1.08, headBehind: true,  headX: -7,  headY: -86, headH: 48, headAx: 0.64, headAy: 0.78, shX: 2,    shY: -36, fArmH: 56, fAx: 0.76, fAy: 0.15, bAx: 0.62, bAy: 0.15, hipX: 2, legAx: 0.62, tailKind: "tail",    tailX: 8,  tailY: -4,  tailW: 54, tailAx: 0.12, tailAy: 0.28 },
    { num: 31, lid: "oo", name: "Võ Sĩ Sa-mu-rai Rô-bốt",      arch: "neo_biped",  count: 5, scale: 1.08, headBehind: true,  headX: -3,  headY: -87, headH: 48, headAx: 0.54, headAy: 0.82, shX: 6,    shY: -35, fArmH: 66, fAx: 0.74, fAy: 0.36, bAx: 0.62, bAy: 0.16, slashDown: true, hipX: 3, legAx: 0.56 },
    { num: 32, lid: "ow", name: "Khổng Lồ Tinh Thể Pha Lê",    arch: "neo_biped",  count: 5, scale: 1.12, heavy: true, headBehind: false, headX: -5, headY: -86, headH: 47, headAx: 0.56, headAy: 0.80, shX: 12, shY: -34, fArmH: 62, fAx: 0.76, fAy: 0.16, bAx: 0.56, bAy: 0.16, hipX: 5, legAx: 0.58, clipTorsoRight: 0.84 },
    { num: 33, lid: "a",  name: "Cú Mèo Máy Đồng Hồ Vàng",     arch: "neo_winged", count: 5, scale: 1.08, headX: -8,  headY: -22, headH: 45, headAx: 0.58, headAy: 0.78, wingW: 78, wingAx: 0.16, wingAy: 0.84, tailW: 54, tailAx: 0.14, tailAy: 0.52 },
    { num: 34, lid: "aw", name: "Tôm Hùm Pháo Thủy Lôi",       arch: "neo_biped",  count: 6, scale: 1.08, headBehind: true,  headX: -4,  headY: -83, headH: 46, headAx: 0.54, headAy: 0.82, shX: 11,   shY: -33, fArmH: 58, fAx: 0.65, fAy: 0.16, bAx: 0.65, bAy: 0.15, hipX: 4, legAx: 0.60, tailKind: "tail",    tailX: 10, tailY: -4,  tailW: 54, tailAx: 0.12, tailAy: 0.50, clipTorsoRight: 0.86 },
    { num: 35, lid: "aa", name: "Bọ Hung Thiết Giáp Vàng",     arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -6,  headY: -85, headH: 50, headAx: 0.62, headAy: 0.84, shX: 12.5, shY: -34, fArmH: 68, fAx: 0.76, fAy: 0.40, fBaseRot: -0.22, slashDown: true, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.58, tailKind: "cape", tailX: 8, tailY: -36, tailW: 58, tailAx: 0.12, tailAy: 0.14 },
    { num: 36, lid: "c",  name: "Sói Băng Bắc Cực Giáp Bạc",   arch: "neo_biped",  count: 6, scale: 1.10, headBehind: false, headX: -9,  headY: -87, headH: 46, headAx: 0.62, headAy: 0.76, shX: 9.5,  shY: -35, fArmH: 64, fAx: 0.80, fAy: 0.36, fBaseRot: 0.12,  slashDown: true, bAx: 0.74, bAy: 0.16, hipX: 4, legAx: 0.60, tailKind: "tail_up", tailX: 9, tailY: -2, tailH: 56, tailAx: 0.22, tailAy: 0.86 },
    { num: 37, lid: "e",  name: "Ong Bắp Cày Cơ Khí",          arch: "neo_winged", count: 5, scale: 1.08, headX: -10, headY: -22, headH: 45, headAx: 0.62, headAy: 0.78, wingW: 82, wingAx: 0.12, wingAy: 0.88, tailW: 56, tailAx: 0.12, tailAy: 0.50 },
    { num: 38, lid: "ee", name: "Thần Đèn Vũ Trụ Ánh Sao",     arch: "neo_hover",  count: 5, scale: 1.08, headX: -3,  headY: -23, headH: 47, headAx: 0.54, headAy: 0.88, shX: 4,    shY: -13, fArmW: 54, fAx: 0.80, fAy: 0.32, bAx: 0.62, bAy: 0.16, baseH: 56 },
    { num: 39, lid: "i",  name: "Thuyền Trưởng Bạch Tuộc Đỏ",  arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -4,  headY: -87, headH: 48, headAx: 0.55, headAy: 0.80, shX: 6,    shY: -35, fArmW: 54, fAx: 0.76, fAy: 0.24, bAx: 0.56, bAy: 0.14, hipX: 4, legAx: 0.58, tailKind: "tail",    tailX: 8,  tailY: -10, tailW: 48, tailAx: 0.22, tailAy: 0.18 },
    { num: 40, lid: "u",  name: "Sứa Điện Ngân Hà Tím",        arch: "neo_hover",  count: 5, scale: 1.08, headX: -3,  headY: -26, headH: 44, headAx: 0.54, headAy: 0.80, shX: 8.5,  shY: -13, fArmH: 62, fAx: 0.76, fAy: 0.42, fBaseRot: -0.18, slashDown: true, bAx: 0.52, bAy: 0.14, baseH: 58 },
    { num: 41, lid: "uw", name: "Khủng Long Ba Sừng Giáp Lửa", arch: "neo_biped",  count: 6, scale: 1.12, heavy: true, headBehind: false, headX: -12, headY: -85, headH: 48, headAx: 0.66, headAy: 0.68, shX: 5, shY: -34, fArmH: 56, fAx: 0.72, fAy: 0.16, bAx: 0.58, bAy: 0.16, hipX: 4, legAx: 0.58, tailKind: "tail", tailX: 12, tailY: -4, tailW: 58, tailAx: 0.14, tailAy: 0.36 },
    { num: 42, lid: "b",  name: "Gấu Trúc Võ Sư Giáp Vàng",    arch: "neo_biped",  count: 5, scale: 1.08, headBehind: false, headX: -6,  headY: -88, headH: 43, headAx: 0.54, headAy: 0.78, shX: 6,    shY: -34, fArmH: 68, fAx: 0.76, fAy: 0.36, fBaseRot: -0.22, slashDown: true, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.60 },
    { num: 43, lid: "d",  name: "Cá Đuối Điện Ngầm Cơ Khí",    arch: "neo_winged", count: 5, scale: 1.08, headX: -12, headY: -21, headH: 36, headAx: 0.64, headAy: 0.74, wingW: 84, wingAx: 0.12, wingAy: 0.86, tailW: 62, tailAx: 0.08, tailAy: 0.42 },
    { num: 44, lid: "dd", name: "Rồng Băng Pha Lê Xanh",       arch: "neo_dragon", count: 6, scale: 1.12, headX: -9,  headY: -45, headH: 46, headAx: 0.66, headAy: 0.78, wingW: 82, wingAx: 0.14, wingAy: 0.84, tailW: 64, tailAx: 0.12, tailAy: 0.32 },
    { num: 45, lid: "m",  name: "Rô-bốt Mũi Khoan Lòng Đất",   arch: "tank_5",     count: 5, scale: 1.10 },
    { num: 46, lid: "n",  name: "Quạ Đen Phù Thủy Lửa Tím",    arch: "neo_winged", count: 5, scale: 1.08, headX: -6,  headY: -23, headH: 47, headAx: 0.58, headAy: 0.80, wingW: 76, wingAx: 0.18, wingAy: 0.86, tailW: 56, tailAx: 0.12, tailAy: 0.52 },
    { num: 47, lid: "l",  name: "Voi Ma-Mút Băng Giá Cổ Đại",  arch: "neo_biped",  count: 5, scale: 1.14, heavy: true, headBehind: false, headX: -12, headY: -87, headH: 52, headAx: 0.68, headAy: 0.62, shX: 6, shY: -36, fArmH: 58, fAx: 0.72, fAy: 0.16, bAx: 0.56, bAy: 0.16, hipX: 4, legAx: 0.56 },
    { num: 48, lid: "t",  name: "Tinh Tinh Rô-bốt Phản Lực",   arch: "neo_biped",  count: 6, scale: 1.12, heavy: true, headBehind: true,  headX: -8,  headY: -87, headH: 45, headAx: 0.58, headAy: 0.78, shX: 7.5, shY: -34, fArmH: 56, fAx: 0.56, fAy: 0.16, bAx: 0.56, bAy: 0.16, hipX: 4, legAx: 0.58, tailKind: "pack", tailX: 15, tailY: -30, tailH: 52, tailAx: 0.32, tailAy: 0.55 },
    { num: 49, lid: "h",  name: "Báo Đen Tia Chớp Tím",        arch: "neo_biped",  count: 6, scale: 1.08, headBehind: true,  headX: -9,  headY: -87, headH: 42, headAx: 0.66, headAy: 0.72, shX: 4,    shY: -35, fArmH: 54, fAx: 0.58, fAy: 0.15, bAx: 0.58, bAy: 0.15, hipX: 3, legAx: 0.58, tailKind: "tail",    tailX: 8,  tailY: -6,  tailW: 54, tailAx: 0.10, tailAy: 0.16 },
    { num: 50, lid: "v",  name: "Hà Mã Thiết Giáp Khổng Lồ",   arch: "neo_biped",  count: 5, scale: 1.14, heavy: true, headBehind: false, headX: -13, headY: -86, headH: 44, headAx: 0.68, headAy: 0.64, shX: 7, shY: -35, fArmW: 60, fAx: 0.80, fAy: 0.38, slashDown: true, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.56 },
    { num: 51, lid: "k",  name: "Đấu Sĩ La Mã Giáp Vàng",      arch: "neo_biped",  count: 6, scale: 1.10, headBehind: false, headX: -4,  headY: -86, headH: 48, headAx: 0.54, headAy: 0.84, shX: 12,   shY: -35, fArmH: 64, fAx: 0.80, fAy: 0.56, fBaseRot: -0.18, slashDown: true, bAx: 0.64, bAy: 0.18, hipX: 4, legAx: 0.56, tailKind: "cape", tailX: 6, tailY: -40, tailW: 58, tailAx: 0.14, tailAy: 0.12 },
    { num: 52, lid: "g",  name: "Điểu Sư Sấm Sét Hoàng Kim",   arch: "neo_winged", count: 5, scale: 1.10, headX: -13, headY: -18, headH: 46, headAx: 0.64, headAy: 0.78, wingW: 80, wingAx: 0.18, wingAy: 0.86, tailW: 56, tailAx: 0.08, tailAy: 0.35 },
    { num: 53, lid: "p",  name: "Kỳ Lân Lửa Đỏ Giáp Ngọc",     arch: "neo_biped",  count: 6, scale: 1.10, headBehind: false, headX: -5,  headY: -86, headH: 48, headAx: 0.58, headAy: 0.82, shX: 10.5, shY: -35, fArmH: 68, fAx: 0.82, fAy: 0.50, fBaseRot: -0.18, slashDown: true, bAx: 0.60, bAy: 0.16, hipX: 4, legAx: 0.58, tailKind: "tail_up", tailX: 8, tailY: -4, tailH: 52, tailAx: 0.16, tailAy: 0.82 },
    { num: 54, lid: "q",  name: "Mãng Xà Vương Giáp Vàng",     arch: "neo_cobra",  count: 5, scale: 1.10, headX: -4,  headY: -82, headH: 46, headAx: 0.54, headAy: 0.82, shX: 10,   shY: -34, fArmH: 64, fAx: 0.78, fAy: 0.20, bAx: 0.62, bAy: 0.16 },
    { num: 55, lid: "r",  name: "Bạo Chúa Khủng Long Máy",     arch: "neo_biped",  count: 6, scale: 1.14, heavy: true, headBehind: false, headX: -15, headY: -85, headH: 43, headAx: 0.72, headAy: 0.66, shX: 6, shY: -34, fArmW: 58, fAx: 0.82, fAy: 0.28, bAx: 0.70, bAy: 0.16, hipX: 4, legAx: 0.62, tailKind: "tail", tailX: 12, tailY: -4, tailW: 64, tailAx: 0.08, tailAy: 0.50 },
    { num: 56, lid: "s",  name: "Kiếm Sĩ Bọ Ngựa Ánh Sao",     arch: "neo_biped",  count: 6, scale: 1.10, headBehind: false, headX: -5,  headY: -86, headH: 46, headAx: 0.56, headAy: 0.82, shX: 8.5,  shY: -35, fArmH: 58, fAx: 0.62, fAy: 0.15, bAx: 0.62, bAy: 0.15, hipX: 3, legAx: 0.58, tailKind: "cape",    tailX: 7,  tailY: -36, tailW: 56, tailAx: 0.14, tailAy: 0.14 },
    { num: 57, lid: "x",  name: "Người Khổng Lồ Đá Cổ Ngữ",    arch: "neo_biped",  count: 5, scale: 1.15, heavy: true, headBehind: true,  headX: -5,  headY: -88, headH: 46, headAx: 0.56, headAy: 0.80, shX: 7,   shY: -36, fArmH: 58, fAx: 0.70, fAy: 0.16, bAx: 0.56, bAy: 0.16, hipX: 4, legAx: 0.56 },
    { num: 58, lid: "y",  name: "Hoàng Đế Rồng Máy Vũ Trụ",    arch: "neo_dragon", count: 6, scale: 1.18, headX: -7,  headY: -43, headH: 48, headAx: 0.62, headAy: 0.80, wingH: 86, wingByH: true, wingAx: 0.16, wingAy: 0.86, tailByH: true, tailH: 68, tailAx: 0.20, tailAy: 0.14 }
  ];

  // Thế hệ Quái Vật Thứ 3 (m59..m87 -> Nâng tổng số lên 87 Quái Vật = 29 màn × 3 lựa chọn ngẫu nhiên!):
  // Đã cân chỉnh chính xác từng trục khớp cổ, hốc vai, hông, cánh, đuôi & góc vung vũ khí (atkGain / slashDown)!
  const MONSTERS_GEN3_29 = [
    { num: 59, lid: "o",  name: "Tướng Quân Nhân Sư Máy Vàng",     arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -5,  headY: -86, headH: 48, headAx: 0.56, headAy: 0.78, shX: 6,  shY: -35, fArmH: 66, fAx: 0.78, fAy: 0.36, slashDown: true, bAx: 0.64, bAy: 0.16, hipX: 4, legAx: 0.60, tailKind: "tail",    tailX: 8,  tailY: -4,  tailW: 54, tailAx: 0.10, tailAy: 0.22 },
    { num: 60, lid: "oo", name: "Siêu Rô-bốt Đua Công Thức Đỏ",    arch: "neo_biped",  count: 6, scale: 1.08, headBehind: true,  headX: -6,  headY: -86, headH: 45, headAx: 0.58, headAy: 0.80, shX: 7,  shY: -35, fArmW: 58, fAx: 0.80, fAy: 0.24, fBaseRot: -0.18, atkGain: 0.34, bAx: 0.58, bAy: 0.18, hipX: 4, legAx: 0.56, tailKind: "pack", tailX: 13, tailY: -32, tailH: 54, tailAx: 0.28, tailAy: 0.50 },
    { num: 61, lid: "ow", name: "Thủ Lĩnh Gô-lem Nam Châm Điện",   arch: "neo_biped",  count: 5, scale: 1.12, heavy: true, headBehind: true, headX: -6, headY: -87, headH: 45, headAx: 0.58, headAy: 0.82, shX: 7, shY: -35, fArmW: 62, fAx: 0.84, fAy: 0.24, fBaseRot: -0.20, atkGain: 0.36, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.58 },
    { num: 62, lid: "a",  name: "Thủy Quái Cá Chuồn Phản Lực",     arch: "neo_winged", count: 5, scale: 1.08, headX: -12, headY: -20, headH: 40, headAx: 0.68, headAy: 0.72, wingW: 78, wingAx: 0.14, wingAy: 0.86, tailW: 54, tailAx: 0.14, tailAy: 0.50 },
    { num: 63, lid: "aw", name: "Thỏ Máy Ánh Trăng Giáp Bạc",      arch: "neo_biped",  count: 6, scale: 1.08, headBehind: true,  headX: -4,  headY: -85, headH: 58, headAx: 0.44, headAy: 0.86, shX: 9,  shY: -35, fArmW: 58, fAx: 0.82, fAy: 0.22, slashDown: true, bAx: 0.58, bAy: 0.16, hipX: 4, legAx: 0.62, tailKind: "tail",    tailX: 11, tailY: -12, tailW: 48, tailAx: 0.16, tailAy: 0.52 },
    { num: 64, lid: "aa", name: "Rô-bốt Khổng Lồ Cần Cẩu Vàng",    arch: "neo_biped",  count: 5, scale: 1.12, heavy: true, headBehind: true, headX: -6, headY: -87, headH: 46, headAx: 0.58, headAy: 0.82, shX: 10, shY: -34, fArmW: 60, fAx: 0.84, fAy: 0.66, slashDown: true, bAx: 0.65, bAy: 0.16, hipX: 4, legAx: 0.60 },
    { num: 65, lid: "c",  name: "Tướng Quân Cánh Cụt Đế Vương",    arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -5,  headY: -86, headH: 47, headAx: 0.58, headAy: 0.82, shX: 8,  shY: -35, fArmW: 60, fAx: 0.86, fAy: 0.28, fBaseRot: -0.18, atkGain: 0.34, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.64, tailKind: "cape", tailX: 7, tailY: -38, tailW: 58, tailAx: 0.18, tailAy: 0.12 },
    { num: 66, lid: "e",  name: "Chiến Xa Rô-bốt Xe Lu Thép",      arch: "tank_5",     count: 5, scale: 1.10, ramForward: true },
    { num: 67, lid: "ee", name: "Võ Sĩ Cáo Chín Đuôi Lửa Tím",     arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -5,  headY: -86, headH: 47, headAx: 0.58, headAy: 0.80, shX: 7,  shY: -35, fArmH: 60, fAx: 0.76, fAy: 0.16, fBaseRot: 0.08, atkGain: 0.58, bAx: 0.58, bAy: 0.15, hipX: 4, legAx: 0.56, tailKind: "tail_up", tailX: 9, tailY: -2, tailH: 60, tailAx: 0.28, tailAy: 0.86 },
    { num: 68, lid: "i",  name: "Kỵ Sĩ Cá Ngựa Thiết Giáp Vàng",   arch: "neo_cobra",  count: 5, scale: 1.10, headX: -6,  headY: -83, headH: 48, headAx: 0.62, headAy: 0.82, shX: 8,  shY: -34, fArmH: 58, fAx: 0.76, fAy: 0.16, bAx: 0.58, bAy: 0.16 },
    { num: 69, lid: "u",  name: "Chúa Tể Lửa Hỏa Diệm Sơn",        arch: "neo_hover",  count: 5, scale: 1.10, headX: -5,  headY: -25, headH: 47, headAx: 0.48, headAy: 0.84, shX: 8,  shY: -13, fArmW: 62, fAx: 0.86, fAy: 0.22, fBaseRot: -0.18, atkGain: 0.34, bAx: 0.76, bAy: 0.18, baseH: 58 },
    { num: 70, lid: "uw", name: "Khủng Long Cánh Thép Sấm Sét",    arch: "neo_winged", count: 5, scale: 1.10, headX: -14, headY: -21, headH: 42, headAx: 0.72, headAy: 0.72, wingW: 78, wingAx: 0.14, wingAy: 0.86, tailW: 58, tailAx: 0.10, tailAy: 0.78 },
    { num: 71, lid: "b",  name: "Võ Sĩ Chuột Túi Đấm Bốc Lửa",     arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -5,  headY: -86, headH: 50, headAx: 0.56, headAy: 0.84, shX: 8,  shY: -35, fArmW: 62, fAx: 0.88, fAy: 0.46, fBaseRot: 0.34, atkGain: -0.58, bAx: 0.72, bAy: 0.18, hipX: 4, legAx: 0.56, tailKind: "tail", tailX: 9, tailY: -4, tailW: 56, tailAx: 0.10, tailAy: 0.82 },
    { num: 72, lid: "d",  name: "Chiến Thần Cá Kiếm Giáp Bạc",     arch: "neo_biped",  count: 6, scale: 1.08, headBehind: true,  headX: -8,  headY: -84, headH: 27, headAx: 0.82, headAy: 0.68, shX: 8,  shY: -35, fArmW: 62, fAx: 0.80, fAy: 0.18, fBaseRot: 0.06, atkGain: 0.28, bAx: 0.58, bAy: 0.16, hipX: 4, legAx: 0.56, tailKind: "tail", tailX: 10, tailY: -12, tailW: 46, tailAx: 0.12, tailAy: 0.55 },
    { num: 73, lid: "dd", name: "Rồng Vàng Ánh Sáng Mặt Trời",     arch: "neo_dragon", count: 6, scale: 1.14, headX: -7,  headY: -45, headH: 48, headAx: 0.62, headAy: 0.82, wingByH: true, wingH: 84, wingAx: 0.14, wingAy: 0.84, tailByH: true, tailH: 66, tailAx: 0.12, tailAy: 0.72 },
    { num: 74, lid: "m",  name: "Siêu Rô-bốt Máy Xúc Khổng Lồ",    arch: "neo_biped",  count: 5, scale: 1.12, heavy: true, headBehind: true, headX: -6, headY: -87, headH: 45, headAx: 0.58, headAy: 0.82, shX: 10, shY: -35, fArmH: 62, fAx: 0.82, fAy: 0.14, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.56 },
    { num: 75, lid: "n",  name: "Thần Hươu Sừng Sao Pha Lê",       arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -5,  headY: -84, headH: 56, headAx: 0.56, headAy: 0.88, shX: 8,  shY: -35, fArmW: 62, fAx: 0.74, fAy: 0.18, fBaseRot: 0.06, atkGain: 0.30, bAx: 0.56, bAy: 0.16, hipX: 4, legAx: 0.56, tailKind: "cape", tailX: 7, tailY: -38, tailW: 58, tailAx: 0.14, tailAy: 0.14 },
    { num: 76, lid: "l",  name: "Tướng Quân Hải Mã Băng Tuyết",    arch: "neo_biped",  count: 6, scale: 1.12, heavy: true, headBehind: false, headX: -7, headY: -86, headH: 48, headAx: 0.62, headAy: 0.76, shX: 7.5, shY: -35, fArmH: 64, fAx: 0.82, fAy: 0.28, fBaseRot: 0.12, slashDown: true, bAx: 0.58, bAy: 0.16, hipX: 4, legAx: 0.56, tailKind: "cape", tailX: 9, tailY: -40, tailW: 44, tailAx: 0.28, tailAy: 0.10 },
    { num: 77, lid: "t",  name: "Tư Lệnh Rô-bốt Tên Lửa Vũ Trụ",   arch: "neo_biped",  count: 6, scale: 1.10, headBehind: true,  headX: -5,  headY: -86, headH: 44, headAx: 0.56, headAy: 0.80, shX: 7,  shY: -35, fArmW: 58, fAx: 0.86, fAy: 0.26, fBaseRot: -0.18, atkGain: 0.34, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.56, tailKind: "pack", tailX: 14, tailY: -34, tailH: 58, tailAx: 0.24, tailAy: 0.55 },
    { num: 78, lid: "h",  name: "Sói Máy Lửa Đỏ Siêu Tốc",         arch: "neo_biped",  count: 6, scale: 1.08, headBehind: false, headX: -9,  headY: -86, headH: 45, headAx: 0.66, headAy: 0.78, shX: 6,  shY: -35, fArmW: 62, fAx: 0.84, fAy: 0.26, fBaseRot: 0.28, atkGain: -0.62, bAx: 0.58, bAy: 0.15, hipX: 3, legAx: 0.45, tailKind: "tail_up", tailX: 8, tailY: -2, tailH: 56, tailAx: 0.26, tailAy: 0.88 },
    { num: 79, lid: "v",  name: "Khổng Lồ Rùa Thép Pháo Đài",      arch: "neo_biped",  count: 6, scale: 1.14, heavy: true, headBehind: true, headX: -7, headY: -79, headH: 37, headAx: 0.74, headAy: 0.68, shX: 10, shY: -34, fArmW: 64, fAx: 0.76, fAy: 0.45, slashDown: true, bAx: 0.80, bAy: 0.22, hipX: 4, legAx: 0.58, tailKind: "pack", tailX: 16, tailY: -28, tailH: 60, tailAx: 0.25, tailAy: 0.52 },
    { num: 80, lid: "k",  name: "Hiệp Sĩ Càng Kéo Thép Đỏ",        arch: "neo_biped",  count: 6, scale: 1.10, headBehind: true,  headX: -4,  headY: -87, headH: 46, headAx: 0.36, headAy: 0.84, shX: 7,  shY: -35, fArmH: 66, fAx: 0.76, fAy: 0.14, bAx: 0.58, bAy: 0.16, hipX: 4, legAx: 0.56, tailKind: "cape",    tailX: 7,  tailY: -38, tailW: 54, tailAx: 0.16, tailAy: 0.12 },
    { num: 81, lid: "g",  name: "Vua Gấu Lửa Giáp Hoàng Kim",      arch: "neo_biped",  count: 6, scale: 1.14, heavy: true, headBehind: false, headX: -8, headY: -86, headH: 48, headAx: 0.64, headAy: 0.78, shX: 9, shY: -35, fArmH: 62, fAx: 0.72, fAy: 0.16, bAx: 0.58, bAy: 0.16, hipX: 4, legAx: 0.58, tailKind: "cape", tailX: 8, tailY: -38, tailW: 58, tailAx: 0.16, tailAy: 0.12 },
    { num: 82, lid: "p",  name: "Rô-bốt Pha Lê Đèn Chiếu Sáng",    arch: "neo_hover",  count: 5, scale: 1.08, headX: -7,  headY: -23, headH: 40, headAx: 0.62, headAy: 0.78, shX: 7,  shY: -13, fArmW: 60, fAx: 0.82, fAy: 0.24, fBaseRot: -0.14, atkGain: 0.28, bAx: 0.58, bAy: 0.16, baseH: 56 },
    { num: 83, lid: "q",  name: "Chiến Thần Trâu Thiết Giáp Cam",  arch: "neo_biped",  count: 6, scale: 1.14, heavy: true, headBehind: false, headX: -10, headY: -85, headH: 48, headAx: 0.66, headAy: 0.76, shX: 9, shY: -35, fArmH: 62, fAx: 0.74, fAy: 0.16, bAx: 0.60, bAy: 0.16, hipX: 4, legAx: 0.58, tailKind: "tail", tailX: 10, tailY: -6, tailW: 54, tailAx: 0.10, tailAy: 0.22, clipTorsoRight: 0.80 },
    { num: 84, lid: "r",  name: "Siêu Rô-bốt Hiệp Sĩ Ngân Hà",     arch: "neo_biped",  count: 6, scale: 1.12, headBehind: false, headX: -5,  headY: -87, headH: 47, headAx: 0.58, headAy: 0.82, shX: 7,  shY: -35, fArmH: 68, fAx: 0.80, fAy: 0.55, fBaseRot: -0.16, slashDown: true, bAx: 0.60, bAy: 0.16, hipX: 4, legAx: 0.56, tailKind: "pack", tailX: 13, tailY: -34, tailH: 56, tailAx: 0.24, tailAy: 0.55 },
    { num: 85, lid: "s",  name: "Pháp Sư Sao Băng Vũ Trụ",         arch: "neo_hover",  count: 5, scale: 1.08, headX: -4,  headY: -25, headH: 47, headAx: 0.56, headAy: 0.84, shX: 7,  shY: -13, fArmH: 58, fAx: 0.84, fAy: 0.18, slashDown: true, bAx: 0.58, bAy: 0.16, baseH: 58 },
    { num: 86, lid: "x",  name: "Chiến Thần Rô-bốt Vòi Rồng Đỏ",   arch: "neo_biped",  count: 6, scale: 1.14, heavy: true, headBehind: true, headX: -5, headY: -87, headH: 44, headAx: 0.56, headAy: 0.82, shX: 11, shY: -34, fArmW: 60, fAx: 0.84, fAy: 0.22, fBaseRot: -0.16, atkGain: 0.30, bAx: 0.62, bAy: 0.16, hipX: 4, legAx: 0.56, tailKind: "pack", tailX: 15, tailY: -34, tailH: 58, tailAx: 0.28, tailAy: 0.62 },
    { num: 87, lid: "y",  name: "Thần Điểu Đại Bàng Vàng Ngân Hà", arch: "neo_dragon", count: 6, scale: 1.18, headX: -8,  headY: -45, headH: 48, headAx: 0.58, headAy: 0.80, wingW: 84, wingAx: 0.14, wingAy: 0.86, tailW: 66, tailAx: 0.08, tailAy: 0.16 }
  ];

  const MONSTERS_ALL = [...MONSTERS_29, ...MONSTERS_NEW_29, ...MONSTERS_GEN3_29];

  const CACHE = {};

  function getParts(index0) {
    const total = MONSTERS_ALL.length;
    const idx = ((index0 % total) + total) % total;
    const spec = MONSTERS_ALL[idx];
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

  [0, 1, 2].forEach((i) => getParts(i));

  function drawImgH(ctx, img, x, y, targetH, ax = 0.5, ay = 0.5, rot = 0, dim = false, flipX = false, clipTopFrac = 0, clipRightTopFrac = 0) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const aspect = img.naturalWidth / img.naturalHeight;
    const w = targetH * aspect;
    const h = targetH;
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);
    if (rot) ctx.rotate(rot);
    if (clipTopFrac > 0) {
      ctx.beginPath();
      ctx.rect(-w * ax - 4, -h * ay + h * clipTopFrac, w + 8, h * (1 - clipTopFrac) + 8);
      ctx.clip();
    }
    if (clipRightTopFrac > 0) {
      // Cắt gọn vành ống hốc vai lồi thừa phía sau lưng trên (như Sư Tử Lửa #27) nhưng giữ nguyên 100% hông & giáp bụng dưới!
      ctx.beginPath();
      ctx.moveTo(-w * ax - 4, -h * ay - 4);
      ctx.lineTo(-w * ax + w * clipRightTopFrac, -h * ay - 4);
      ctx.lineTo(-w * ax + w * clipRightTopFrac, -h * ay + h * 0.52);
      ctx.lineTo(-w * ax + w + 4, -h * ay + h * 0.52);
      ctx.lineTo(-w * ax + w + 4, -h * ay + h + 4);
      ctx.lineTo(-w * ax - 4, -h * ay + h + 4);
      ctx.closePath();
      ctx.clip();
    }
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
  function drawMonster(ctx, monsterIdx, x, y, animTime, hitProgress = 0, monsterState = "idle") {
    const { spec, imgs } = getParts(monsterIdx);
    const ready = imgs[0] && imgs[0].complete && imgs[0].naturalWidth > 0 && imgs[1] && imgs[1].complete;
    if (!ready) return false;

    const t = animTime;
    const isCharge = monsterState === "charge";
    const isAttack = monsterState === "attack";
    const isHurt = monsterState === "hurt";

    const breathe = Math.sin(t * (isCharge ? 14 : 4.4));
    const swing = Math.sin(t * (isCharge ? 16 : 5.2));
    const bodyBob = isCharge ? Math.sin(t * 24) * 2.5 - 3 : breathe * 2.0;
    const bodyLean = isAttack ? -0.14 : isCharge ? 0.12 : isHurt ? 0.15 : breathe * 0.02;
    const armFwdBoost = isAttack ? 0.62 : isCharge ? -0.52 : isHurt ? -0.25 : 0;

    ctx.save();
    ctx.translate(x, y);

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
    const isFlyer = arch === "bat_5" || arch === "eagle_5" || arch === "phoenix_5" || arch === "neo_winged";
    const isHover = arch === "octopus_5" || arch === "neo_hover";

    const shadowScale = isFlyer ? 0.78 : isHover ? 0.88 : 1.0;
    ctx.fillStyle = "rgba(15, 23, 42, 0.25)";
    ctx.beginPath();
    ctx.ellipse(0, 2, 40 * spec.scale * shadowScale, 7.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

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

    if ((spec.num === 29 || spec.num === 58 || spec.num === 87) && hitProgress === 0) {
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

    function drawTwoSegArm(sx, sy, uImg, uH, lImg, lH, shRot, elRot, dim, lowerByWidth = 0, lAx = 0.56, lAy = 0.16, uAx = 0.46, uAy = 0.22) {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(shRot);
      drawImgH(ctx, uImg, 0, 0, uH, uAx, uAy, 0, dim);
      ctx.translate(2, uH * 0.65);
      ctx.rotate(elRot);
      if (lowerByWidth > 0) {
        drawImgW(ctx, lImg, 0, 0, lowerByWidth, lAx, lAy, 0, dim);
      } else {
        drawImgH(ctx, lImg, 0, 0, lH, lAx, lAy, 0, dim);
      }
      ctx.restore();
    }

    // ---------------- 1. NHÓM 2 CHÂN TAY 2 ĐỐT CHUẨN (m01, m02, m03, m07, m09, m14, m18, m19) ----------------
    if (arch === "biped_2seg") {
      const isHeavy = !!spec.heavy;
      const legH = isHeavy ? 56 : 54;
      const hipY = -(legH * 0.86);
      const torsoH = isHeavy ? 62 : 58;
      const headH = isHeavy ? 44 : 41;
      const frontU = spec.uH || (isHeavy ? 36 : 34);
      const frontShX = spec.shX !== undefined ? spec.shX : 7;
      const frontShY = spec.shY !== undefined ? spec.shY : -36;

      drawImgH(ctx, p4, -6, hipY, legH, 0.5, 0.14, isAttack ? -0.12 : 0.03, true);

      if (p5) {
        if (spec.backKind === "pack") {
          drawImgH(ctx, p5, 16, hipY - 30 + bodyBob, 50, 0.25, 0.58, bodyLean, false);
        } else if (spec.backKind === "ribbon") {
          drawImgW(ctx, p5, 10, hipY - 16 + bodyBob, 52, 0.08, 0.28, Math.sin(t * 6.5) * 0.18, false);
        } else if (spec.backKind === "shark") {
          drawImgW(ctx, p5, 11, hipY - 4 + bodyBob, 54, 0.08, 0.55, Math.sin(t * 6) * 0.2, false);
        }
      }

      drawTwoSegArm(
        -8,
        hipY - 36 + bodyBob,
        p2,
        isHeavy ? 34 : 32,
        p3,
        isHeavy ? 40 : 36,
        0.25 + swing * 0.14 + armFwdBoost * 0.85,
        0.28 + swing * 0.12,
        true
      );

      drawImgH(ctx, p1, 0, hipY - 23 + bodyBob, torsoH, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p4, 6, hipY + 1, legH, 0.5, 0.14, isAttack ? 0.1 : -0.02, false);

      drawImgH(
        ctx,
        p0,
        spec.headX || -8,
        (spec.headY || -91) + bodyBob,
        headH,
        spec.headAx || 0.6,
        spec.headAy || 0.76,
        bodyLean * 0.8 + Math.sin(t * 5.2) * 0.08,
        false
      );

      drawTwoSegArm(
        frontShX,
        hipY + frontShY + bodyBob,
        p2,
        frontU,
        p3,
        isHeavy ? 43 : 39,
        0.14 - swing * 0.16 + armFwdBoost,
        0.34 - swing * 0.14 + (isAttack ? 0.25 : 0),
        false
      );
    }

    // ---------------- 1B. HỔ MÁY NANH VÀNG (#20: Xoay thân nghiêng +0.52 rad để khớp hông nằm đúng trên đùi & che kín hốc vai!) ----------------
    else if (arch === "tiger_6") {
      const hipY = -47;
      // Đuôi hổ máy gắn từ xương cụt phía sau hông (p5)
      drawImgW(ctx, p5, 10, hipY - 4 + bodyBob, 52, 0.12, 0.14, Math.sin(t * 6) * 0.2, false);
      // Chân sau
      drawImgH(ctx, p4, -6, hipY, 54, 0.52, 0.15, 0.04, true);
      // Tay sau
      drawTwoSegArm(-8, hipY - 35 + bodyBob, p2, 33, p3, 37, 0.30 + swing * 0.14 + armFwdBoost * 0.85, 0.32, true);
      // Thân Hổ Máy xoay +0.52 rad đưa hốc hông tròn đen về đúng vị trí đùi (x = +6) thay vì lồi ra sau mông!
      drawImgH(ctx, p1, -2, hipY - 22 + bodyBob, 54, 0.5, 0.52, 0.52 + bodyLean, false);
      // Chân trước đè khít 100% lên hốc hông của thân!
      drawImgH(ctx, p4, 6.5, hipY + 1, 55, 0.52, 0.16, -0.02, false);
      // Đầu Hổ Máy nanh vàng khít cổ
      drawImgH(ctx, p0, -9, hipY - 43 + bodyBob, 42, 0.70, 0.64, bodyLean + Math.sin(t * 5) * 0.08, false);
      // Tay trước đặt chuẩn tâm hốc vai đen (x = 3, hipY - 34) che kín 100% hốc vai!
      drawTwoSegArm(
        3,
        hipY - 34 + bodyBob,
        p2,
        36,
        p3,
        39,
        0.18 - swing * 0.16 + armFwdBoost,
        0.34 - swing * 0.12 + (isAttack ? 0.25 : 0),
        false,
        0,
        0.56,
        0.16,
        0.48,
        0.24
      );
    }

    // ---------------- 2. ĐẦU LÂU HẢI TẶC SẮT (#10: Cẳng tay xương nối đúng đầu khuỷu tay áo đỏ!) ----------------
    else if (arch === "pirate_6") {
      const hipY = -45;
      drawImgH(ctx, p5, -6, hipY, 51, 0.5, 0.12, 0.03, true);
      drawImgH(ctx, p2, -8, hipY - 36 + bodyBob, 35, 0.50, 0.16, 0.36 + swing * 0.15, true);
      drawImgH(ctx, p1, 0, hipY - 23 + bodyBob, 58, 0.5, 0.52, bodyLean, false);
      drawImgH(ctx, p4, 6, hipY + 1, 52, 0.5, 0.12, -0.02, false);
      drawImgH(ctx, p0, -5, hipY - 45 + bodyBob, 44, 0.55, 0.80, Math.sin(t * 5.5) * 0.09, false);
      // Gắn bả vai áo đỏ tại cầu vai áo khoác (x = 7, hipY - 39) và nối khuỷu xương ở đúng mỏm xương cánh tay (y = 30)!
      ctx.save();
      ctx.translate(7, hipY - 39 + bodyBob);
      ctx.rotate(0.24 - swing * 0.16 + armFwdBoost);
      drawImgH(ctx, p2, 0, 0, 35, 0.50, 0.16, 0, false);
      ctx.translate(1.5, 30);
      ctx.rotate(0.42 - swing * 0.18 - (isAttack ? 0.65 : 0));
      drawImgW(ctx, p3, 0, 0, 55, 0.76, 0.12, 0, false);
      ctx.restore();
    }

    // ---------------- 3. ĐẤU SĨ BÒ TÓT SẮT (#13) ----------------
    else if (arch === "minotaur_6") {
      const hipY = -47;
      drawImgH(ctx, p5, 12, hipY - 6 + bodyBob, 52, 0.14, 0.16, Math.sin(t * 6.5) * 0.22, false);
      drawImgH(ctx, p4, -6, hipY, 55, 0.5, 0.14, 0.04, true);
      drawImgH(ctx, p2, -9, hipY - 36 + bodyBob, 36, 0.45, 0.18, 0.45 + swing * 0.14, true);
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 60, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p4, 6, hipY + 1, 56, 0.5, 0.14, -0.02, false);
      drawImgH(ctx, p0, -13, hipY - 45 + bodyBob, 45, 0.74, 0.62, bodyLean + Math.sin(t * 5) * 0.09, false);
      drawTwoSegArm(
        6,
        hipY - 37 + bodyBob,
        p2,
        34,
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

    // ---------------- 4. KỴ SĨ BÓNG TỐI GIÁP ĐEN (#22) ----------------
    else if (arch === "knight_6") {
      const hipY = -48;
      drawImgH(ctx, p5, 6, hipY - 44 + bodyBob, 78, 0.20, 0.10, -0.06 + Math.sin(t * 6.5) * 0.1, false);
      drawImgH(ctx, p4, -6, hipY, 56, 0.5, 0.14, 0.03, true);
      drawImgH(ctx, p2, -8, hipY - 36 + bodyBob, 34, 0.48, 0.22, 0.35 + swing * 0.12, true);
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 60, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p4, 6, hipY + 1, 56, 0.5, 0.14, -0.02, false);
      drawImgH(ctx, p0, -6, hipY - 47 + bodyBob, 45, 0.55, 0.78, Math.sin(t * 5) * 0.08, false);
      drawTwoSegArm(
        7,
        hipY - 36 + bodyBob,
        p2,
        35,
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

    // ---------------- 5. TÊ GIÁC THÉP (#25) & SƯ TỬ LỬA HOÀNG KIM (#27: Dùng tay giáp lửa p3 cho cả 2 tay & che kín hốc vai!) ----------------
    else if (arch === "fullarm_5") {
      const hipY = -47;
      // Đuôi lửa Sư Tử #27 giấu gốc vào sau hông (x = 7)
      if (p5) {
        drawImgH(ctx, p5, 7, hipY - 6 + bodyBob, 54, 0.14, 0.24, Math.sin(t * 6.5) * 0.18, false);
      }
      drawImgH(ctx, p4, -7, hipY, 55, 0.5, 0.14, 0.04, true);

      if (spec.isRhino) {
        // Tê Giác #25: p2 là tay sau có nắm đấm, p3 là tay trước
        drawImgH(ctx, p2, -8, hipY - 36 + bodyBob, 50, 0.45, 0.16, 0.36 + swing * 0.18 + armFwdBoost * 0.85, true);
        drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 60, 0.5, 0.54, bodyLean, false);
        drawImgH(ctx, p4, 7, hipY + 1, 56, 0.5, 0.14, -0.02, false);
        drawImgH(ctx, p0, -12, hipY - 41 + bodyBob, 45, 0.78, 0.58, bodyLean + Math.sin(t * 5.5) * 0.1, false);
        drawImgH(ctx, p3, 8, hipY - 36 + bodyBob, 52, 0.45, 0.16, 0.26 - swing * 0.22 + armFwdBoost, false);
      } else {
        // Sư Tử Lửa #27: p2 chỉ là bắp tay cụt không có bàn tay -> Dùng p3 (tay giáp lửa có nắm đấm hoàn chỉnh!) cho cả tay sau & tay trước!
        drawImgH(ctx, p3, -7, hipY - 36 + bodyBob, 52, 0.36, 0.15, 0.58 + swing * 0.16 + armFwdBoost * 0.85, true);
        drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 60, 0.5, 0.54, bodyLean, false, false, 0, 0.78);
        drawImgH(ctx, p4, 6, hipY + 1, 56, 0.5, 0.14, -0.02, false);
        drawImgH(ctx, p0, -7, hipY - 45 + bodyBob, 47, 0.58, 0.68, bodyLean + Math.sin(t * 5.2) * 0.09, false);
        // Đặt bả vai tròn vàng của p3 (0.36, 0.15) tại (7.5, hipY - 36.5) che kín 100% hốc vai của p1!
        drawImgH(ctx, p3, 7.5, hipY - 36.5 + bodyBob, 57, 0.36, 0.15, 0.36 - swing * 0.20 + armFwdBoost, false);
      }
    }

    // ---------------- 6. VOI CHIẾN GIÁP ĐỒNG (#21) ----------------
    else if (arch === "elephant_6") {
      const hipY = -47;
      drawImgH(ctx, p5, -9, hipY, 55, 0.5, 0.14, 0.03, true);
      drawTwoSegArm(-9, hipY - 34 + bodyBob, p3, 32, p4, 38, 0.25 + swing * 0.14 + armFwdBoost * 0.8, 0.28, true);
      drawImgW(ctx, p1, 3, hipY - 24 + bodyBob, 72, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p5, 9, hipY + 1, 56, 0.5, 0.14, -0.02, false);
      drawImgH(ctx, p0, -18, hipY - 40 + bodyBob, 54, 0.74, 0.48, bodyLean + Math.sin(t * 4.8) * 0.09, false);
      drawImgH(ctx, p2, -10, hipY - 44 + bodyBob, 44, 0.20, 0.26, Math.sin(t * 6.5) * 0.16, false);
      drawTwoSegArm(11, hipY - 33 + bodyBob, p3, 34, p4, 42, 0.14 - swing * 0.18 + armFwdBoost, 0.34 + (isAttack ? 0.24 : 0), false);
    }

    // ---------------- 7. RÔ-BỐT ĐẠI TƯỚNG ĐỎ ĐEN (#28: Giấu kín chốt cầu cổ & chốt cầu eo bên trong giáp!) ----------------
    else if (arch === "overlord_5") {
      const hipY = -48;
      drawImgH(ctx, p4, 8, hipY - 37 + bodyBob, 68, 0.14, 0.56, -0.18 - Math.sin(t * 6) * 0.12, true);
      drawImgH(ctx, p4, 14, hipY - 33 + bodyBob, 74, 0.14, 0.56, 0.04 + Math.sin(t * 6) * 0.14, false);
      drawImgH(ctx, p3, -6, hipY - 1, 57, 0.55, 0.14, 0.03, true);
      // Vẽ Đầu TRƯỚC Thân để chốt cầu xám dưới cổ lồng kín vào trong cổ giáp gai vàng!
      drawImgH(ctx, p0, -4, hipY - 43 + bodyBob, 45, 0.56, 0.84, Math.sin(t * 5) * 0.08, false);
      drawImgH(ctx, p1, 0, hipY - 22 + bodyBob, 58, 0.5, 0.54, bodyLean, false);
      // Chân trước che kín chốt cầu eo của thân!
      drawImgH(ctx, p3, 6, hipY, 58, 0.55, 0.16, -0.02, false);
      // Cầu vai tay cầm Đại Kích che kín hốc vai đen của thân!
      drawImgH(
        ctx,
        p2,
        6,
        hipY - 35 + bodyBob,
        82,
        0.76,
        0.36,
        -0.06 - swing * 0.18 - (isAttack ? 0.52 : isCharge ? -0.38 : 0),
        false
      );
    }

    // ---------------- 8. NHÓM QUÁI CÓ CÁNH BAY (#4 Dơi, #23 Chim Ưng, #24 Phượng Hoàng — Kín 100% hốc cánh, hốc đùi & bầu cổ!) ----------------
    else if (arch === "bat_5" || arch === "eagle_5" || arch === "phoenix_5") {
      const flyY = -75 + Math.sin(t * 5.6) * 8 + (isCharge ? -8 : 0);
      const flap = Math.sin(t * (isCharge ? 18 : 10.5)) * 0.42;
      const lungeX = isAttack ? -14 : 0;

      ctx.translate(lungeX, 0);

      // 1. Cánh sau
      if (arch === "phoenix_5") {
        drawImgH(ctx, p2, -1, flyY - 13, 74, 0.24, 0.88, -0.32 - flap * 0.8, true);
      } else if (arch === "eagle_5") {
        drawImgW(ctx, p2, -3, flyY - 5, 78, 0.12, 0.68, -0.30 - flap * 0.8, true);
      } else {
        drawImgW(ctx, p2, -3, flyY - 8, 76, 0.12, 0.78, -0.30 - flap * 0.8, true);
      }

      // 2. Đuôi (vẽ trước thân để khớp cầu gốc đuôi lồng kín hoàn toàn vào sau thân!)
      if (arch === "bat_5") {
        drawImgW(ctx, p4, 12, flyY + 16, 50, 0.08, 0.55, Math.sin(t * 7) * 0.2, false);
      } else if (arch === "eagle_5") {
        drawImgW(ctx, p4, 12, flyY + 11, 52, 0.14, 0.22, Math.sin(t * 7) * 0.18, false);
      } else {
        drawImgH(ctx, p4, 7, flyY + 18, 66, 0.14, 0.90, 0.52 + Math.sin(t * 7) * 0.18, false);
      }

      // 3. Chân sau
      drawImgH(ctx, p3, -3, flyY + 14, 41, 0.62, 0.15, 0.24 + breathe * 0.1, true);

      // 4. Riêng Phượng Hoàng #24: Vẽ Đầu TRƯỚC Thân để bầu cổ tròn tím giấu hoàn toàn sau lớp lông ngực lửa cam!
      if (arch === "phoenix_5") {
        drawImgH(ctx, p0, -5, flyY - 21, 48, 0.62, 0.80, Math.sin(t * 6) * 0.10, false);
      }

      // 5. Thân chim/dơi (p1)
      drawImgH(ctx, p1, 0, flyY, 52, 0.5, 0.5, bodyLean, false);

      // 6. Chân trước: Đặt khớp cầu đùi đè CHÍNH TÂM 100% lên hốc đùi tròn đen của Chim Ưng #23 & Phượng Hoàng #24!
      if (arch === "eagle_5") {
        drawImgH(ctx, p3, 7, flyY + 14.5, 46, 0.62, 0.14, 0.04 - breathe * 0.1 + (isAttack ? 0.45 : 0), false);
      } else if (arch === "phoenix_5") {
        drawImgH(ctx, p3, 3.5, flyY + 15, 44, 0.62, 0.18, 0.05 - breathe * 0.1 + (isAttack ? 0.45 : 0), false);
      } else {
        drawImgH(ctx, p3, 5, flyY + 15, 40, 0.58, 0.16, 0.06 - breathe * 0.1 + (isAttack ? 0.45 : 0), false);
      }

      // 7. Đầu Dơi #4 & Chim Ưng #23 (gắn khít cổ giáp)
      if (arch === "bat_5") {
        drawImgH(ctx, p0, -11, flyY - 21, 43, 0.64, 0.74, Math.sin(t * 6) * 0.12, false);
      } else if (arch === "eagle_5") {
        drawImgH(ctx, p0, -13, flyY - 17, 44, 0.70, 0.72, Math.sin(t * 6) * 0.12, false);
      }

      // 8. Cánh trước: Đặt tâm ổ trục tròn xám (0.14, 0.68) của Chim Ưng #23 đè kín 100% hốc vai đen (-4.5, flyY - 4.5)!
      if (arch === "phoenix_5") {
        drawImgH(ctx, p2, 1, flyY - 12, 80, 0.24, 0.88, -0.06 + flap, false);
      } else if (arch === "eagle_5") {
        drawImgW(ctx, p2, -4.5, flyY - 4.5, 92, 0.14, 0.68, -0.06 + flap, false);
      } else {
        drawImgW(ctx, p2, -1, flyY - 5, 80, 0.12, 0.78, -0.08 + flap, false);
      }
    }

    // ---------------- 9. BỘ BA RỒNG 6 KHỚP (#15 Rồng Lửa, #26 Rồng Sấm, #29 Vua Rồng — Cánh sau lưng, cổ liền mạch, đuôi chuẩn chiều!) ----------------
    else if (arch === "dragon_15" || arch === "dragon_26" || arch === "dragon_29") {
      const hipY = -46;
      const flap = Math.sin(t * (isCharge ? 15 : 8.2)) * 0.28;

      // 1. HAI CÁNH RỒNG (p2 — Đều gắn từ SAU LƯNG TRƯỚC p1, riêng #29 cắt gọn chốt rìa trái 0.22 để sải cánh rộng thiên hà không lồi mấu!)
      if (arch === "dragon_29") {
        const w29B = 84 * (p2.naturalWidth / Math.max(1, p2.naturalHeight));
        ctx.save();
        ctx.translate(1, hipY - 35 + bodyBob);
        ctx.rotate(-1.92 - flap * 0.65);
        ctx.beginPath();
        ctx.rect(-w29B * 0.52 + w29B * 0.23, -84 * 0.12 - 4, w29B * 0.82, 92);
        ctx.clip();
        ctx.filter = "brightness(0.74)";
        ctx.drawImage(p2, -w29B * 0.52, -84 * 0.12, w29B, 84);
        ctx.restore();

        ctx.save();
        ctx.translate(4, hipY - 32 + bodyBob);
        ctx.rotate(-1.66 + flap);
        const w29 = 90 * (p2.naturalWidth / Math.max(1, p2.naturalHeight));
        const h29 = 90;
        ctx.beginPath();
        ctx.rect(-w29 * 0.52 + w29 * 0.23, -h29 * 0.12 - 4, w29 * 0.82, h29 + 8);
        ctx.clip();
        ctx.drawImage(p2, -w29 * 0.52, -h29 * 0.12, w29, h29);
        ctx.restore();
      } else if (arch === "dragon_26") {
        drawImgW(ctx, p2, 2, hipY - 36 + bodyBob, 78, 0.12, 0.80, -0.28 - flap * 0.7, true);
        drawImgW(ctx, p2, 5, hipY - 33 + bodyBob, 86, 0.12, 0.80, -0.05 + flap, false);
      } else {
        drawImgW(ctx, p2, 1, hipY - 35 + bodyBob, 76, 0.12, 0.72, -0.28 - flap * 0.7, true);
        drawImgW(ctx, p2, 4, hipY - 32 + bodyBob, 82, 0.12, 0.72, -0.06 + flap, false);
      }

      // 2. ĐUÔI RỒNG (p5 — Vẽ TRƯỚC thân & chân để giấu kín 100% khớp cầu gốc đuôi vào sau hông/đùi!)
      if (arch === "dragon_29") {
        // Vua Rồng #29: Gốc đuôi dày nằm ở ĐÁY ảnh p5 (0.30, 0.93), chóp đuôi nhọn ở ĐỈNH ảnh -> xoay +0.86 rad vươn uy nghi ra sau!
        drawImgH(ctx, p5, 3, hipY + 2 + bodyBob, 76, 0.30, 0.93, 0.86 + Math.sin(t * 5.8) * 0.14, false);
      } else if (arch === "dragon_26") {
        drawImgW(ctx, p5, 2, hipY - 6 + bodyBob, 68, 0.14, 0.34, Math.sin(t * 6) * 0.16, false);
      } else {
        drawImgW(ctx, p5, 7, hipY - 2 + bodyBob, 62, 0.12, 0.62, Math.sin(t * 6) * 0.18, false);
      }

      // 3. Chân sau & Tay sau
      drawImgH(ctx, p4, -7, hipY, 54, 0.56, 0.16, 0.04, true);
      drawImgH(ctx, p3, -8, hipY - 34 + bodyBob, 45, 0.54, 0.15, 0.34 + swing * 0.16 + armFwdBoost * 0.8, true);

      // 4. Đầu Rồng Sấm #26 & Vua Rồng #29 vẽ TRƯỚC thân để bầu cổ tròn lồng kín vào trong cổ giáp vàng!
      if (arch === "dragon_26") {
        drawImgH(ctx, p0, -5, hipY - 46 + bodyBob, 48, 0.68, 0.80, bodyLean + Math.sin(t * 5.8) * 0.10, false);
      } else if (arch === "dragon_29") {
        drawImgH(ctx, p0, -4, hipY - 46 + bodyBob, 51, 0.68, 0.82, bodyLean + Math.sin(t * 5.8) * 0.10, false);
      }

      // 5. Thân rồng (p1 — Cắt bỏ mấu trụ cổ thừa phía trên cổ giáp vàng của #26 & #29 để không thò sau gáy!)
      if (arch === "dragon_15") {
        drawImgH(ctx, p1, -2, hipY - 24 + bodyBob, 56, 0.5, 0.54, 0.36 + bodyLean, false);
      } else if (arch === "dragon_26") {
        drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 59, 0.5, 0.54, bodyLean, false, false, 0.16);
      } else {
        drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 59, 0.5, 0.54, bodyLean, false, false, 0.12);
      }

      // 6. Chân trước
      drawImgH(ctx, p4, 6, hipY + 1, 55, 0.56, 0.16, -0.02, false);

      // 7. Đầu Rồng Lửa #15
      if (arch === "dragon_15") {
        drawImgH(ctx, p0, -11, hipY - 45 + bodyBob, 43, 0.80, 0.64, bodyLean + Math.sin(t * 5.8) * 0.12, false);
      }

      // 8. Tay vuốt trước đặt CHÍNH TÂM lên hốc vai của thân (chỉ 1 khớp vai gọn đẹp duy nhất!)
      if (arch === "dragon_15") {
        drawImgH(ctx, p3, -2, hipY - 33 + bodyBob, 45, 0.58, 0.16, 0.22 - swing * 0.20 + armFwdBoost, false);
      } else if (arch === "dragon_26") {
        drawImgH(ctx, p3, 7, hipY - 35 + bodyBob, 48, 0.54, 0.14, 0.22 - swing * 0.20 + armFwdBoost, false);
      } else {
        drawImgH(ctx, p3, 5.5, hipY - 36 + bodyBob, 50, 0.48, 0.13, 0.22 - swing * 0.20 + armFwdBoost, false);
      }
    }

    // ---------------- 10. CUA KHỔNG LỒ ĐỎ RỰC (#5: p1 đã là trọn bộ mai cua gai, không vẽ đè bắp càng p3 lên lưng!) ----------------
    else if (arch === "crab_5") {
      const crabBob = Math.sin(t * 6.5) * 2 + (isCharge ? -3 : 0);
      [-12, -22].forEach((lx, i) => {
        drawImgH(ctx, p4, lx, -26 + crabBob * 0.3, 44, 0.14, 0.36, Math.sin(t * 8 + i) * 0.08, true, true);
      });
      [4, 15, 25].forEach((lx, i) => {
        drawImgH(ctx, p4, lx, -26 + crabBob * 0.3, 45, 0.14, 0.36, Math.sin(t * 8 + i * 1.4) * 0.08, i === 0, false);
      });
      drawImgH(ctx, p2, -18, -42 + crabBob, 52, 0.76, 0.18, 0.25 + swing * 0.18 + armFwdBoost * 0.8, true);
      drawImgW(ctx, p1, 4, -33 + crabBob, 76, 0.5, 0.55, -0.04 + bodyLean, false);
      drawImgW(ctx, p0, -20, -35 + crabBob, 50, 0.62, 0.52, Math.sin(t * 5.5) * 0.08, false);
      drawImgH(ctx, p2, -6, -40 + crabBob, 58, 0.76, 0.18, 0.08 - swing * 0.24 + armFwdBoost, false);
    }

    // ---------------- 11. BỌ CẠP THÉP SA MẠC (#6) ----------------
    else if (arch === "scorpion_5") {
      const scorpBob = bodyBob * 0.8;
      drawImgH(ctx, p3, -14, -25, 42, 0.14, 0.32, 0.05, true, true);
      [-2, 11, 23].forEach((lx, i) => {
        drawImgH(ctx, p3, lx, -25, 43, 0.14, 0.32, Math.sin(t * 8 + i * 1.5) * 0.08, i === 0, false);
      });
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
      drawImgH(ctx, p2, -18, -38 + scorpBob, 52, 0.68, 0.14, 0.28 + swing * 0.16 + armFwdBoost * 0.8, true);
      drawImgW(ctx, p1, 4, -32 + scorpBob, 68, 0.5, 0.5, bodyLean * 0.5, false);
      drawImgW(ctx, p0, -26, -33 + scorpBob, 48, 0.65, 0.5, Math.sin(t * 5) * 0.08, false);
      drawImgH(ctx, p2, -8, -36 + scorpBob, 56, 0.68, 0.14, 0.10 - swing * 0.22 + armFwdBoost, false);
    }

    // ---------------- 12. NHỆN CƠ KHÍ ĐEN ĐỎ (#8) ----------------
    else if (arch === "spider_5") {
      const spBob = bodyBob * 0.9;
      drawImgW(ctx, p2, -18, -18 + spBob * 0.3, 48, 0.86, 0.68, -0.32 + Math.sin(t * 9) * 0.08, true);
      drawImgH(ctx, p3, 6, -26 + spBob * 0.3, 46, 0.15, 0.42, Math.sin(t * 9 + 1.5) * 0.08, true);
      drawImgW(ctx, p1, 15, -32 + spBob, 58, 0.5, 0.5, 0, false);
      drawImgW(ctx, p4, 4, -50 + spBob, 48, 0.52, 0.78, isAttack ? -0.08 : Math.sin(t * 4.5) * 0.08, false);
      drawImgW(ctx, p0, -18, -29 + spBob, 48, 0.62, 0.52, Math.sin(t * 6) * 0.08, false);
      drawImgW(ctx, p2, -10, -17 + spBob * 0.3, 50, 0.86, 0.68, -0.28 - Math.sin(t * 9) * 0.1 + (isAttack ? 0.25 : 0), false);
      drawImgH(ctx, p3, 18, -25 + spBob * 0.3, 47, 0.15, 0.42, -Math.sin(t * 9 + 1.5) * 0.08, false);
    }

    // ---------------- 13. BẠCH TUỘC VŨ TRỤ TÍM (#11: Gắn xúc tu p2 trực tiếp vào lỗ hốc tay bên phải của áo phi hành gia!) ----------------
    else if (arch === "octopus_5") {
      const hoverY = -58 + Math.sin(t * 4.5) * 6 + (isCharge ? -6 : 0);
      drawImgW(ctx, p4, 0, hoverY + 22, 66, 0.5, 0.34, Math.sin(t * 5.5) * 0.07, false);
      drawImgH(ctx, p1, 0, hoverY - 2, 52, 0.5, 0.5, bodyLean, false);
      drawImgH(ctx, p0, -1, hoverY - 38, 50, 0.5, 0.66, Math.sin(t * 4) * 0.07, false);
      // Vẽ xúc tu phải SAU giáp thân p1 tại (12, hoverY - 9) để che kín 100% lỗ hốc tay bên phải!
      drawImgH(ctx, p2, 12, hoverY - 9, 48, 0.25, 0.14, -0.14 + swing * 0.2, false);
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

    // ---------------- 14. CHIẾN BINH XƯƠNG KHỦNG LONG (#12: Đùi p3 lồng dưới khung chậu sườn p1!) ----------------
    else if (arch === "dino_6") {
      const hipY = -58;
      drawImgW(ctx, p5, 20, hipY - 4 + bodyBob, 74, 0.08, 0.55, Math.sin(t * 6) * 0.16, false);
      drawImgH(ctx, p3, 0, hipY + 2, 34, 0.80, 0.20, 0.05, true);
      drawImgH(ctx, p4, -12, -38, 46, 0.55, 0.12, 0, true);
      // Chân trước vẽ trước lồng sườn để mấu hông xanh xám lồng gọn bên dưới khung xương sườn!
      drawImgH(ctx, p3, 8, hipY + 3, 35, 0.80, 0.20, -0.04, false);
      drawImgH(ctx, p4, -4, -37, 46, 0.55, 0.12, 0, false);
      drawImgW(ctx, p1, 0, hipY - 8 + bodyBob, 64, 0.5, 0.5, -0.10 + bodyLean, false);
      drawImgH(ctx, p2, -16, hipY - 4 + bodyBob, 38, 0.42, 0.14, 0.18 - swing * 0.22 + armFwdBoost, false);
      drawImgH(
        ctx,
        p0,
        -25,
        hipY - 24 + bodyBob,
        50,
        0.82,
        0.52,
        bodyLean + Math.sin(t * 6) * 0.12 + (isAttack ? -0.25 : 0),
        false
      );
    }

    // ---------------- 15. XE TĂNG RÔ-BỐT MẮT LAZE (#16, #45, #66) ----------------
    else if (arch === "tank_5") {
      const rumble = Math.sin(t * 22) * 1.2;
      const recoil = spec.ramForward
        ? (isAttack ? -12 : -Math.max(0, Math.sin(t * 6.5)) * 4)
        : (isAttack ? 9 : Math.max(0, Math.sin(t * 6.5)) * 4);
      drawImgH(ctx, p4, 24, -46 + rumble, 44, 0.16, 0.80, Math.sin(t * 12) * 0.06, false);
      drawImgW(ctx, p3, 2, -19, 84, 0.5, 0.56, 0, false);
      drawImgH(ctx, p1, 2, -48 + rumble, 52, 0.5, 0.55, bodyLean * 0.5, false);
      drawImgH(ctx, p0, -6, -76 + rumble, 39, 0.55, 0.72, Math.sin(t * 4.5) * 0.08, false);
      drawImgW(ctx, p2, -12 + recoil, -50 + rumble, 62, 0.86, 0.50, isCharge ? 0.12 : 0, false);
    }

    // ---------------- 16. PHÁP SƯ BÓNG ĐÊM MŨ NHỌN (#17: Đặt vai tay áo p2 đúng tâm lỗ nách áo choàng x=9, y=-58!) ----------------
    else if (arch === "wizard_5") {
      const floatOff = Math.sin(t * 4.5) * 4 + (isCharge ? -6 : 0);
      drawImgW(ctx, p4, 2, -14 + floatOff * 0.25, 48, 0.5, 0.58, 0, false);
      // Vẽ Đầu TRƯỚC áo choàng và hạ thấp 4px để cổ đen lồng kín vào trong cổ áo viền vàng!
      drawImgH(ctx, p0, -2, -78 + floatOff, 50, 0.52, 0.76, Math.sin(t * 4.8) * 0.09, false);
      drawImgH(ctx, p1, 3, -48 + floatOff, 64, 0.5, 0.52, bodyLean, false);
      // Gắn bả vai tay áo tím p2 CHÍNH TÂM lỗ nách áo choàng (x = 9, y = -58) -> che kín 100% lỗ đen ở vai!
      ctx.save();
      ctx.translate(9, -58 + floatOff);
      ctx.rotate(0.62 - swing * 0.14 + armFwdBoost * 0.75);
      drawImgH(ctx, p2, 0, 0, 38, 0.45, 0.16, 0, false);
      ctx.translate(-7, 24);
      ctx.rotate(-0.74 + Math.sin(t * 6.5) * 0.12);
      drawImgH(ctx, p3, 0, 0, 68, 0.58, 0.55, 0, false);
      ctx.restore();
    }

    // ---------------- 17. THẾ HỆ QUÁI VẬT CHIẾN BINH 2 CHÂN MỚI (m30..m57: Tay liền khối cầm Vũ Khí / Càng / Đuôi / Áo Choàng / Phản Lực!) ----------------
    else if (arch === "neo_biped") {
      const isHeavy = !!spec.heavy;
      const legH = isHeavy ? 56 : 54;
      const hipY = -(legH * 0.86);
      const torsoH = isHeavy ? 62 : 58;

      // 1. Đuôi / Áo choàng cánh / Ba-lô phản lực phía sau lưng
      if (p5) {
        const tk = spec.tailKind || "tail";
        if (tk === "pack") {
          drawImgH(ctx, p5, spec.tailX || 14, hipY + (spec.tailY || -30) + bodyBob, spec.tailH || 50, spec.tailAx || 0.3, spec.tailAy || 0.55, bodyLean, false);
        } else if (tk === "cape") {
          drawImgW(ctx, p5, spec.tailX || 7, hipY + (spec.tailY || -38) + bodyBob, spec.tailW || 56, spec.tailAx || 0.14, spec.tailAy || 0.14, -0.05 + Math.sin(t * 6.5) * 0.12, false);
        } else if (tk === "tail_up") {
          drawImgH(ctx, p5, spec.tailX || 8, hipY + (spec.tailY || -4) + bodyBob, spec.tailH || 54, spec.tailAx || 0.20, spec.tailAy || 0.84, 0.10 + Math.sin(t * 6) * 0.16, false);
        } else {
          drawImgW(ctx, p5, spec.tailX || 9, hipY + (spec.tailY || -4) + bodyBob, spec.tailW || 54, spec.tailAx || 0.12, spec.tailAy || 0.35, 0.08 + Math.sin(t * 6) * 0.18, false);
        }
      }

      // 2. Chân sau & Tay sau
      drawImgH(ctx, p4, -6, hipY, legH, spec.legAx || 0.58, 0.14, isAttack ? -0.10 : 0.03, true);
      drawImgH(ctx, p2, -7, hipY - 35 + bodyBob, 49, spec.bAx || 0.60, spec.bAy || 0.16, 0.32 + swing * 0.14 + armFwdBoost * 0.75, true);

      // 3. Đầu lồng trước thân (nếu có bầu cổ tròn ở đáy)
      if (spec.headBehind) {
        drawImgH(ctx, p0, spec.headX, spec.headY + bodyBob, spec.headH || 46, spec.headAx || 0.58, spec.headAy || 0.80, bodyLean * 0.8 + Math.sin(t * 5.2) * 0.08, false);
      }

      // 4. Thân giáp & Chân trước
      drawImgH(ctx, p1, 0, hipY - 23 + bodyBob, torsoH, 0.5, 0.54, bodyLean, false, false, 0, spec.clipTorsoRight || 0);
      drawImgH(ctx, p4, spec.hipX !== undefined ? spec.hipX : 4, hipY + 1, legH, spec.legAx || 0.58, 0.14, isAttack ? 0.08 : -0.02, false);

      // 5. Đầu vẽ sau thân (nếu cổ phủ lên cổ giáp)
      if (!spec.headBehind) {
        drawImgH(ctx, p0, spec.headX, spec.headY + bodyBob, spec.headH || 46, spec.headAx || 0.58, spec.headAy || 0.80, bodyLean * 0.8 + Math.sin(t * 5.2) * 0.08, false);
      }

      // 6. Tay vũ khí trước (Hỗ trợ góc tấn công tùy chỉnh atkGain, vung chém slashDown & vung đấm/bắn chuẩn xác!)
      const baseR = spec.fBaseRot !== undefined ? spec.fBaseRot : 0.14;
      const atkDir = spec.atkGain !== undefined ? spec.atkGain : spec.slashDown ? -0.82 : 0.85;
      const fRot = baseR - swing * 0.15 + armFwdBoost * atkDir;
      if (spec.fArmW) {
        drawImgW(ctx, p3, spec.shX, hipY + spec.shY + bodyBob, spec.fArmW, spec.fAx || 0.78, spec.fAy || 0.30, fRot, false);
      } else {
        drawImgH(ctx, p3, spec.shX, hipY + spec.shY + bodyBob, spec.fArmH || 58, spec.fAx || 0.74, spec.fAy || 0.20, fRot, false);
      }
    }

    // ---------------- 18. THẾ HỆ QUÁI VẬT BAY VỖ CÁNH MỚI (m33 Cú Máy, m37 Ong Cơ Khí, m43 Cá Đuối, m46 Quạ Phù Thủy, m52 Điểu Sư) ----------------
    else if (arch === "neo_winged") {
      const flyY = -74 + Math.sin(t * 5.6) * 8 + (isCharge ? -8 : 0);
      const flap = Math.sin(t * (isCharge ? 18 : 10.2)) * 0.38;
      const lungeX = isAttack ? -14 : 0;

      ctx.translate(lungeX, 0);
      drawImgW(ctx, p2, -2, flyY - 7, spec.wingW || 78, spec.wingAx || 0.15, spec.wingAy || 0.84, -0.30 - flap * 0.8, true);
      drawImgW(ctx, p4, 11, flyY + 13, spec.tailW || 54, spec.tailAx || 0.12, spec.tailAy || 0.50, Math.sin(t * 7) * 0.18, false);
      drawImgH(ctx, p3, -3, flyY + 14, 42, 0.60, 0.15, 0.22 + breathe * 0.1, true);
      drawImgH(ctx, p1, 0, flyY, 52, 0.5, 0.5, bodyLean, false);
      drawImgH(ctx, p3, 6, flyY + 15, 44, 0.60, 0.15, 0.05 - breathe * 0.1 + (isAttack ? 0.42 : 0), false);
      drawImgH(ctx, p0, spec.headX, flyY + spec.headY, spec.headH || 45, spec.headAx || 0.60, spec.headAy || 0.78, Math.sin(t * 6) * 0.10, false);
      drawImgW(ctx, p2, 2, flyY - 5, (spec.wingW || 78) + 6, spec.wingAx || 0.15, spec.wingAy || 0.84, -0.06 + flap, false);
    }

    // ---------------- 19. THẾ HỆ RỒNG 6 KHỚP MỚI (m44 Rồng Băng Pha Lê & m58 Hoàng Đế Rồng Máy Vũ Trụ) ----------------
    else if (arch === "neo_dragon") {
      const hipY = -46;
      const flap = Math.sin(t * (isCharge ? 15 : 8.4)) * 0.28;

      if (spec.wingByH) {
        drawImgH(ctx, p2, 1, hipY - 34 + bodyBob, (spec.wingH || 86) - 6, spec.wingAx || 0.16, spec.wingAy || 0.86, -0.28 - flap * 0.7, true);
        drawImgH(ctx, p2, 4, hipY - 31 + bodyBob, spec.wingH || 86, spec.wingAx || 0.16, spec.wingAy || 0.86, -0.05 + flap, false);
      } else {
        drawImgW(ctx, p2, 1, hipY - 35 + bodyBob, (spec.wingW || 82) - 6, spec.wingAx || 0.14, spec.wingAy || 0.84, -0.28 - flap * 0.7, true);
        drawImgW(ctx, p2, 4, hipY - 32 + bodyBob, spec.wingW || 82, spec.wingAx || 0.14, spec.wingAy || 0.84, -0.05 + flap, false);
      }

      if (spec.tailByH) {
        const tailBase = spec.num === 58 ? -0.15 : 0.08;
        drawImgH(ctx, p5, 8, hipY - 6 + bodyBob, spec.tailH || 68, spec.tailAx || 0.20, spec.tailAy || 0.14, tailBase + Math.sin(t * 5.8) * 0.15, false);
      } else {
        drawImgW(ctx, p5, 7, hipY - 4 + bodyBob, spec.tailW || 64, spec.tailAx || 0.12, spec.tailAy || 0.32, 0.08 + Math.sin(t * 6) * 0.16, false);
      }

      drawImgH(ctx, p4, -6, hipY, 54, 0.58, 0.16, 0.04, true);
      drawImgH(ctx, p3, -7, hipY - 34 + bodyBob, 46, 0.58, 0.16, 0.34 + swing * 0.16 + armFwdBoost * 0.8, true);
      drawImgH(ctx, p1, 0, hipY - 24 + bodyBob, 58, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p4, 5, hipY + 1, 55, 0.58, 0.16, -0.02, false);
      drawImgH(ctx, p0, spec.headX, hipY + spec.headY + bodyBob, spec.headH || 47, spec.headAx || 0.64, spec.headAy || 0.80, bodyLean + Math.sin(t * 5.8) * 0.10, false);
      drawImgH(ctx, p3, 5, hipY - 35 + bodyBob, 48, 0.58, 0.16, 0.18 - swing * 0.20 + armFwdBoost, false);
    }

    // ---------------- 20. THẾ HỆ QUÁI LƠ LỬNG PHÉP THUẬT / NGÂN HÀ (m38 Thần Đèn Vũ Trụ & m40 Sứa Điện Ngân Hà) ----------------
    else if (arch === "neo_hover") {
      const hoverY = -62 + Math.sin(t * 4.8) * 6 + (isCharge ? -6 : 0);
      drawImgH(ctx, p4, 0, hoverY + 20, spec.baseH || 56, 0.5, 0.14, Math.sin(t * 6) * 0.09, false);
      drawImgH(ctx, p2, -8, hoverY - 14, 46, spec.bAx || 0.58, spec.bAy || 0.15, 0.28 + swing * 0.16 + armFwdBoost * 0.7, true);
      drawImgH(ctx, p1, 0, hoverY - 2, 52, 0.5, 0.52, bodyLean, false);
      drawImgH(ctx, p0, spec.headX, hoverY + spec.headY, spec.headH || 45, spec.headAx || 0.54, spec.headAy || 0.84, Math.sin(t * 4.5) * 0.08, false);
      const baseR = spec.fBaseRot !== undefined ? spec.fBaseRot : 0.12;
      const atkDir = spec.atkGain !== undefined ? spec.atkGain : spec.slashDown ? -0.75 : 0.75;
      const fRot = baseR - swing * 0.14 + armFwdBoost * atkDir;
      if (spec.fArmW) {
        drawImgW(ctx, p3, spec.shX, hoverY + spec.shY, spec.fArmW, spec.fAx || 0.80, spec.fAy || 0.32, fRot, false);
      } else {
        drawImgH(ctx, p3, spec.shX, hoverY + spec.shY, spec.fArmH || 58, spec.fAx || 0.76, spec.fAy || 0.42, fRot, false);
      }
    }

    // ---------------- 21. MÃNG XÀ VƯƠNG CUỘN ĐUÔI (m54) ----------------
    else if (arch === "neo_cobra") {
      const hipY = -38;
      const sway = Math.sin(t * 5.2) * 1.8;
      drawImgH(ctx, p2, -7 + sway, hipY - 34 + bodyBob, 48, spec.bAx || 0.62, spec.bAy || 0.16, 0.30 + swing * 0.15 + armFwdBoost * 0.7, true);
      drawImgH(ctx, p1, sway, hipY - 22 + bodyBob, 56, 0.5, 0.54, bodyLean, false);
      drawImgH(ctx, p4, 3, 2, 55, 0.45, 0.96, Math.sin(t * 4.5) * 0.03, false);
      drawImgH(ctx, p0, spec.headX + sway, spec.headY + bodyBob, spec.headH || 46, spec.headAx || 0.54, spec.headAy || 0.82, Math.sin(t * 5.5) * 0.09, false);
      drawImgH(ctx, p3, spec.shX + sway, hipY + spec.shY + bodyBob, spec.fArmH || 64, spec.fAx || 0.78, spec.fAy || 0.20, 0.14 - swing * 0.16 + armFwdBoost * 0.8, false);
    }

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

  function getMonsterIndicesByLetterId(letterId) {
    const out = [];
    MONSTERS_ALL.forEach((m, idx) => {
      if (m.lid === letterId) out.push(idx);
    });
    return out.length > 0 ? out : [0];
  }

  return {
    MONSTERS_29,
    MONSTERS_NEW_29,
    MONSTERS_GEN3_29,
    MONSTERS_ALL,
    getMonsterIdxByLetterId,
    getMonsterIndicesByLetterId,
    getMonsterName: (idx) => MONSTERS_ALL[((idx % MONSTERS_ALL.length) + MONSTERS_ALL.length) % MONSTERS_ALL.length].name,
    drawMonster
  };
})();
