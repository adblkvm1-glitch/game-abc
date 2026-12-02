// Dữ liệu chuẩn 29 chữ cái Tiếng Việt theo Chương trình Giáo dục Mầm non & GDPT 2018 (Bộ GD&ĐT)
// Cá nhân hóa riêng cho 2 bé: Đội trưởng DŨNG & Đội trưởng DUY

window.GAME_PROFILE = (function () {
  const ACTIVE_KEY = "GAME_ABC_ACTIVE_PROFILE";
  const PROFILES = {
    dung: {
      id: "dung",
      name: "Dũng",
      upperName: "DŨNG",
      emoji: "🦸‍♂️",
      storageKey: "DUNG_SUPERHERO_ABC_V3",
      bagStorageKey: "DUNG_BOSS_SHUFFLE_BAG_V3",
      audioDir: "audio",
      nameLetters: ["d", "u", "n", "g"]
    },
    duy: {
      id: "duy",
      name: "Duy",
      upperName: "DUY",
      emoji: "🚀",
      storageKey: "DUY_SUPERHERO_ABC_V3",
      bagStorageKey: "DUY_BOSS_SHUFFLE_BAG_V3",
      audioDir: "audio_duy",
      nameLetters: ["d", "u", "y"]
    }
  };

  let activeId = "dung";
  try {
    const params = typeof window !== "undefined" && window.location ? new URLSearchParams(window.location.search) : null;
    const urlChild = params ? (params.get("child") || "").trim().toLowerCase() : "";
    if (urlChild && PROFILES[urlChild]) {
      activeId = urlChild;
      if (typeof localStorage !== "undefined") localStorage.setItem(ACTIVE_KEY, activeId);
    } else if (typeof localStorage !== "undefined") {
      const saved = (localStorage.getItem(ACTIVE_KEY) || "").trim().toLowerCase();
      if (saved && PROFILES[saved]) activeId = saved;
    }
  } catch (_) {}

  function getActive() {
    return PROFILES[activeId] || PROFILES.dung;
  }

  function setActive(id) {
    const key = String(id || "").trim().toLowerCase();
    if (!PROFILES[key]) return getActive();
    activeId = key;
    try {
      if (typeof localStorage !== "undefined") localStorage.setItem(ACTIVE_KEY, activeId);
    } catch (_) {}
    if (window.GAME_DATA) {
      window.GAME_DATA.CHILD_NAME = getActive().name;
    }
    return getActive();
  }

  function localizeText(text) {
    if (text === null || text === undefined) return "";
    const str = String(text);
    if (getActive().id !== "duy") return str;
    return str
      .replace(/\bDũng(?!\s+(?:cảm|Cảm|sĩ|Sĩ|mãnh|Mãnh|khí|Khí))\b/g, "Duy")
      .replace(/\bDŨNG\b/g, "DUY");
  }

  return {
    PROFILES,
    getActive,
    setActive,
    getChildName: () => getActive().name,
    getChildUpperName: () => getActive().upperName,
    getProfiles: () => [PROFILES.dung, PROFILES.duy],
    localizeText
  };
})();

window.GAME_DATA = (function () {
  // Ba bạn đồng hành theo đúng sở thích của Dũng
  const COMPANIONS = {
    firetruck: {
      id: "firetruck",
      name: "Xe Cứu Hỏa Tia Chớp",
      shortName: "Xe Cứu Hỏa",
      color: "#EF4444",
      accent: "#F59E0B",
      bgGradient: "linear-gradient(135deg, #FFFbeb 0%, #FEE2E2 100%)",
      actionVerb: "phun vòi rồng dập lửa",
      svg: `<svg viewBox="0 0 140 110" class="mascot-svg">
        <ellipse cx="70" cy="98" rx="54" ry="7" fill="rgba(0,0,0,0.12)"/>
        <!-- Thang cứu hỏa trên nóc -->
        <rect x="20" y="18" width="68" height="10" rx="4" fill="#FBBF24" stroke="#B45309" stroke-width="2.5"/>
        <line x1="32" y1="18" x2="32" y2="28" stroke="#B45309" stroke-width="2.5"/>
        <line x1="46" y1="18" x2="46" y2="28" stroke="#B45309" stroke-width="2.5"/>
        <line x1="60" y1="18" x2="60" y2="28" stroke="#B45309" stroke-width="2.5"/>
        <line x1="74" y1="18" x2="74" y2="28" stroke="#B45309" stroke-width="2.5"/>
        <!-- Đèn còi báo động -->
        <path d="M92 28 C92 16, 108 16, 108 28 Z" fill="#38BDF8" stroke="#0284C7" stroke-width="2.5"/>
        <circle cx="100" cy="22" r="3" fill="#FFF"/>
        <!-- Thân xe -->
        <rect x="16" y="32" width="72" height="52" rx="8" fill="#EF4444" stroke="#991B1B" stroke-width="3"/>
        <path d="M84 40 H114 C121 40, 126 46, 126 54 V84 H84 Z" fill="#DC2626" stroke="#991B1B" stroke-width="3" stroke-linejoin="round"/>
        <!-- Kính chắn gió có mắt cười -->
        <path d="M90 46 H114 C118 46, 120 50, 120 58 H90 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="2.5"/>
        <circle cx="101" cy="52" r="3.2" fill="#0F172A"/>
        <circle cx="112" cy="52" r="3.2" fill="#0F172A"/>
        <circle cx="102" cy="51" r="1.2" fill="#FFF"/>
        <circle cx="113" cy="51" r="1.2" fill="#FFF"/>
        <!-- Sọc trắng vàng cứu hỏa -->
        <rect x="18" y="62" width="106" height="9" fill="#FEF08A"/>
        <circle cx="48" cy="48" r="10" fill="#FFF" stroke="#991B1B" stroke-width="2"/>
        <path d="M48 42 V54 M42 48 H54" stroke="#EF4444" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Cản trước + miệng cười -->
        <rect x="118" y="74" width="12" height="8" rx="3" fill="#94A3B8" stroke="#475569" stroke-width="2"/>
        <path d="M101 67 Q108 73 115 67" fill="none" stroke="#FFF" stroke-width="2.8" stroke-linecap="round"/>
        <!-- Bánh xe -->
        <circle cx="40" cy="86" r="14" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <circle cx="40" cy="86" r="6" fill="#FBBF24"/>
        <circle cx="102" cy="86" r="14" fill="#1E293B" stroke="#0F172A" stroke-width="3"/>
        <circle cx="102" cy="86" r="6" fill="#FBBF24"/>
      </svg>`
    },
    dino: {
      id: "dino",
      name: "Khủng Long T-Rex Dũng Sĩ",
      shortName: "Khủng Long",
      color: "#16A34A",
      accent: "#F97316",
      bgGradient: "linear-gradient(135deg, #ECFDF5 0%, #FEF3C7 100%)",
      actionVerb: "gầm vang phá đá mở kho báu",
      svg: `<svg viewBox="0 0 140 110" class="mascot-svg">
        <ellipse cx="72" cy="99" rx="46" ry="7" fill="rgba(0,0,0,0.12)"/>
        <!-- Gai lưng cam -->
        <polygon points="44,20 34,28 45,33" fill="#F97316"/>
        <polygon points="37,35 26,43 39,48" fill="#F97316"/>
        <polygon points="34,52 23,60 36,64" fill="#F97316"/>
        <!-- Đuôi & Thân khủng long -->
        <path d="M20 76 Q34 72 42 58 Q42 30 66 20 Q98 14 112 30 Q120 42 108 52 H84 Q92 66 86 86 H48 Q34 90 20 76 Z" fill="#22C55E" stroke="#15803D" stroke-width="3" stroke-linejoin="round"/>
        <!-- Bụng vàng -->
        <path d="M68 54 Q84 62 80 84 H58 Q56 66 68 54 Z" fill="#FEF08A"/>
        <!-- Mắt to đáng yêu -->
        <circle cx="88" cy="31" r="8" fill="#FFF" stroke="#15803D" stroke-width="2"/>
        <circle cx="90" cy="31" r="4.2" fill="#0F172A"/>
        <circle cx="91.5" cy="29.5" r="1.5" fill="#FFF"/>
        <!-- Miệng cười & răng nhỏ -->
        <path d="M86 44 Q100 49 110 43" fill="none" stroke="#14532D" stroke-width="2.8" stroke-linecap="round"/>
        <polygon points="94,46 97,51 100,46" fill="#FFF"/>
        <polygon points="102,45 105,50 108,44" fill="#FFF"/>
        <!-- Khăn quàng Đội trưởng đỏ -->
        <path d="M55 50 Q72 56 86 50 L82 59 Q70 63 54 57 Z" fill="#EF4444"/>
        <!-- Tay nhỏ & Chân khỏe -->
        <path d="M82 62 Q94 62 94 68" fill="none" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
        <rect x="52" y="82" width="14" height="14" rx="5" fill="#16A34A" stroke="#15803D" stroke-width="2.5"/>
        <rect x="74" y="82" width="14" height="14" rx="5" fill="#16A34A" stroke="#15803D" stroke-width="2.5"/>
      </svg>`
    },
    robot: {
      id: "robot",
      name: "Rô-bốt Phi Hành Gia",
      shortName: "Rô-bốt Vũ Trụ",
      color: "#2563EB",
      accent: "#06B6D4",
      bgGradient: "linear-gradient(135deg, #EFF6FF 0%, #E0E7FF 100%)",
      actionVerb: "phóng tên lửa năng lượng",
      svg: `<svg viewBox="0 0 140 110" class="mascot-svg">
        <ellipse cx="70" cy="100" rx="42" ry="6" fill="rgba(0,0,0,0.12)"/>
        <!-- Ăng ten phát sáng -->
        <line x1="70" y1="22" x2="70" y2="10" stroke="#1D4ED8" stroke-width="4" stroke-linecap="round"/>
        <circle cx="70" cy="8" r="6" fill="#FBBF24" stroke="#B45309" stroke-width="2"/>
        <!-- Tai nghe vũ trụ -->
        <rect x="30" y="32" width="10" height="18" rx="4" fill="#F97316" stroke="#C2410C" stroke-width="2"/>
        <rect x="100" y="32" width="10" height="18" rx="4" fill="#F97316" stroke="#C2410C" stroke-width="2"/>
        <!-- Đầu Rô-bốt -->
        <rect x="38" y="20" width="64" height="40" rx="14" fill="#60A5FA" stroke="#1E40AF" stroke-width="3"/>
        <rect x="45" y="27" width="50" height="24" rx="8" fill="#0F172A"/>
        <!-- Mắt LED vui nhộn -->
        <circle cx="58" cy="38" r="5" fill="#38BDF8"/>
        <circle cx="82" cy="38" r="5" fill="#38BDF8"/>
        <path d="M63 45 Q70 50 77 45" fill="none" stroke="#4ADE80" stroke-width="2.8" stroke-linecap="round"/>
        <!-- Thân Rô-bốt + Ngôi sao năng lượng -->
        <rect x="44" y="62" width="52" height="28" rx="9" fill="#3B82F6" stroke="#1E40AF" stroke-width="3"/>
        <circle cx="70" cy="76" r="8" fill="#FEF08A" stroke="#CA8A04" stroke-width="2"/>
        <!-- Cánh tay & Chân phản lực -->
        <path d="M42 68 Q26 70 28 82" fill="none" stroke="#2563EB" stroke-width="7" stroke-linecap="round"/>
        <path d="M98 68 Q114 70 112 82" fill="none" stroke="#2563EB" stroke-width="7" stroke-linecap="round"/>
        <rect x="52" y="89" width="13" height="9" rx="3" fill="#1E3A8A"/>
        <rect x="75" y="89" width="13" height="9" rx="3" fill="#1E3A8A"/>
      </svg>`
    }
  };

  // Tọa độ khung vẽ chuẩn 300 x 340 cho tất cả 29 chữ in thường kiểu Sách Giáo Khoa:
  // - Đường kẻ ngang cơ sở (baseline): y = 240
  // - Đường kẻ đỉnh chữ thấp (x-height): y = 120 (cao 120px)
  // - Đường kẻ đỉnh chữ cao (ascender b,d,đ,h,k,l,t): y = 45
  // - Đường kẻ chân chữ thấp (descender g,p,q,y): y = 315
  // Mỗi phần trong `parts` là một mảnh lắp ráp ở Màn 1 VÀ đường ray ngôi sao ở Màn 4!
  const LETTERS = [
    // ================= NHÓM 1: o, ô, ơ =================
    {
      id: "o",
      lower: "o",
      upper: "O",
      phonetic: "o",
      word: "con ong",
      wordHtml: "c<span class='hl'>o</span>n <span class='hl'>o</span>ng",
      emoji: "🐝",
      themeBadge: "Xe Cứu Hỏa",
      tip: "Tròn xoe như bánh xe cứu hỏa, không đội mũ, không có râu",
      inDungName: false,
      confusables: ["oo", "ow", "a", "c"],
      speechAccept: ["o", "con ong", "ong", "bo", "to", "co", "ò", "ó", "ỏ", "õ", "ọ"],
      parts: [
        {
          name: "Vòng tròn khép kín",
          d: "M 150 120 C 202 120, 212 152, 212 180 C 212 208, 202 240, 150 240 C 98 240, 88 208, 88 180 C 88 152, 98 120, 150 120 Z",
          stars: [[150,120],[96,155],[96,205],[150,240],[204,205],[204,155]],
          highlight: true
        }
      ]
    },
    {
      id: "oo",
      lower: "ô",
      upper: "Ô",
      phonetic: "ô",
      word: "ô tô",
      wordHtml: "<span class='hl'>ô</span> t<span class='hl'>ô</span>",
      emoji: "🚗",
      themeBadge: "Xe Công Trình",
      tip: "Tròn xoe như chữ o và đội thêm chiếc mũ nhọn trên đầu",
      inDungName: false,
      confusables: ["o", "ow", "aa", "ee"],
      speechAccept: ["ô", "ô tô", "tô", "cô", "bô", "hô", "ồ", "ố", "ổ", "ỗ", "ộ"],
      parts: [
        {
          name: "Thân tròn chữ o",
          d: "M 150 120 C 202 120, 212 152, 212 180 C 212 208, 202 240, 150 240 C 98 240, 88 208, 88 180 C 88 152, 98 120, 150 120 Z",
          stars: [[150,120],[96,180],[150,240],[204,180]],
          highlight: false
        },
        {
          name: "Chiếc mũ nhọn",
          d: "M 118 96 L 150 64 L 182 96",
          stars: [[118,96],[150,64],[182,96]],
          highlight: true
        }
      ]
    },
    {
      id: "ow",
      lower: "ơ",
      upper: "Ơ",
      phonetic: "ơ",
      word: "lá cờ",
      wordHtml: "lá c<span class='hl'>ờ</span>",
      emoji: "🚩",
      themeBadge: "Trạm Chỉ Huy",
      tip: "Tròn xoe như chữ o và có thêm cái râu móc nhỏ bên phải",
      inDungName: false,
      confusables: ["o", "oo", "uw", "a"],
      speechAccept: ["ơ", "lá cờ", "cờ", "bơ", "mơ", "ờ", "ớ", "ở", "ỡ", "ợ"],
      parts: [
        {
          name: "Thân tròn chữ o",
          d: "M 145 120 C 197 120, 207 152, 207 180 C 207 208, 197 240, 145 240 C 93 240, 83 208, 83 180 C 83 152, 93 120, 145 120 Z",
          stars: [[145,120],[91,180],[145,240],[199,180]],
          highlight: false
        },
        {
          name: "Cái râu móc bên phải",
          d: "M 206 106 C 228 106, 228 134, 200 138",
          stars: [[206,106],[224,120],[202,137]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 2: a, ă, â =================
    {
      id: "a",
      lower: "a",
      upper: "A",
      phonetic: "a",
      word: "ca nô",
      wordHtml: "c<span class='hl'>a</span> nô",
      emoji: "🚤",
      themeBadge: "Tàu Cứu Hộ",
      tip: "Bụng tròn bên trái ghép với cái chân thẳng bên phải, không có mũ",
      inDungName: false,
      confusables: ["aw", "aa", "o", "d"],
      speechAccept: ["a", "ca nô", "ca", "ba", "ma", "ta", "à", "á", "ả", "ã", "ạ"],
      parts: [
        {
          name: "Bụng tròn bên trái",
          d: "M 188 145 C 175 122, 148 120, 132 120 C 92 120, 82 150, 82 180 C 82 212, 95 240, 134 240 C 156 240, 176 230, 188 212",
          stars: [[175,132],[90,158],[94,212],[152,236]],
          highlight: false
        },
        {
          name: "Chân móc bên phải",
          d: "M 190 120 L 190 232 C 190 240, 200 242, 212 240",
          stars: [[190,124],[190,180],[194,238]],
          highlight: true
        }
      ]
    },
    {
      id: "aw",
      lower: "ă",
      upper: "Ă",
      phonetic: "á",
      word: "mặt trăng",
      wordHtml: "m<span class='hl'>ặ</span>t tr<span class='hl'>ă</span>ng",
      emoji: "🌙",
      themeBadge: "Vũ Trụ Đêm",
      tip: "Giống chữ a và có vầng trăng khuyết ngửa mỉm cười trên đầu",
      inDungName: false,
      confusables: ["a", "aa", "oo", "ow"],
      speechAccept: ["á", "mặt trăng", "trăng", "ăn", "ắp", "lắc", "sắc"],
      parts: [
        {
          name: "Thân chữ a",
          d: "M 188 145 C 175 122, 148 120, 132 120 C 92 120, 82 150, 82 180 C 82 212, 95 240, 134 240 C 156 240, 176 230, 188 212 M 190 120 L 190 238",
          stars: [[135,122],[88,180],[140,238],[190,180]],
          highlight: false
        },
        {
          name: "Vầng trăng khuyết ngửa",
          d: "M 116 68 C 130 98, 166 98, 180 68",
          stars: [[116,68],[148,92],[180,68]],
          highlight: true
        }
      ]
    },
    {
      id: "aa",
      lower: "â",
      upper: "Â",
      phonetic: "ớ",
      word: "cần cẩu",
      wordHtml: "c<span class='hl'>ầ</span>n c<span class='hl'>ẩ</span>u",
      emoji: "🏗️",
      themeBadge: "Xe Cần Cẩu",
      tip: "Giống chữ a nhưng đội chiếc mũ nhọn công trình trên đầu",
      inDungName: false,
      confusables: ["a", "aw", "oo", "ee"],
      speechAccept: ["ớ", "cần cẩu", "cẩu", "gấu", "ấm", "mây", "cân"],
      parts: [
        {
          name: "Thân chữ a",
          d: "M 188 145 C 175 122, 148 120, 132 120 C 92 120, 82 150, 82 180 C 82 212, 95 240, 134 240 C 156 240, 176 230, 188 212 M 190 120 L 190 238",
          stars: [[135,122],[88,180],[140,238],[190,180]],
          highlight: false
        },
        {
          name: "Chiếc mũ nhọn",
          d: "M 116 94 L 148 62 L 180 94",
          stars: [[116,94],[148,62],[180,94]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 3: e, ê =================
    {
      id: "e",
      lower: "e",
      upper: "E",
      phonetic: "e",
      word: "xe lu",
      wordHtml: "x<span class='hl'>e</span> lu",
      emoji: "🚜",
      themeBadge: "Xe Công Trình",
      tip: "Nét ngang ở giữa rồi vòng cong tròn mở ra, không đội mũ",
      inDungName: false,
      confusables: ["ee", "c", "o", "a"],
      speechAccept: ["e", "xe lu", "xe", "me", "be", "khe", "è", "é", "ẻ", "ẽ", "ẹ"],
      parts: [
        {
          name: "Thanh ngang và vòng cong",
          d: "M 92 176 L 206 176 C 208 140, 184 120, 148 120 C 106 120, 88 148, 88 182 C 88 216, 110 240, 154 240 C 178 240, 194 232, 204 220",
          stars: [[96,176],[198,174],[150,122],[92,182],[152,238],[198,224]],
          highlight: true
        }
      ]
    },
    {
      id: "ee",
      lower: "ê",
      upper: "Ê",
      phonetic: "ê",
      word: "con ếch",
      wordHtml: "con <span class='hl'>ế</span>ch",
      emoji: "🐸",
      themeBadge: "Đầm Lầy Xanh",
      tip: "Giống hệt chữ e và đội thêm chiếc mũ nhọn trên đầu",
      inDungName: false,
      confusables: ["e", "oo", "aa", "c"],
      speechAccept: ["ê", "con ếch", "ếch", "bê", "lê", "kê", "ề", "ế", "ể", "ễ", "ệ"],
      parts: [
        {
          name: "Thân chữ e",
          d: "M 92 176 L 206 176 C 208 140, 184 120, 148 120 C 106 120, 88 148, 88 182 C 88 216, 110 240, 154 240 C 178 240, 194 232, 204 220",
          stars: [[100,176],[196,174],[148,122],[92,186],[160,238]],
          highlight: false
        },
        {
          name: "Chiếc mũ nhọn",
          d: "M 118 94 L 150 62 L 182 94",
          stars: [[118,94],[150,62],[182,94]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 4: u, ư =================
    {
      id: "u",
      lower: "u",
      upper: "U",
      phonetic: "u",
      word: "mũ cứu hỏa",
      wordHtml: "m<span class='hl'>ũ</span> c<span class='hl'>ứ</span>u hỏa",
      emoji: "⛑️",
      themeBadge: "Tên Đội Trưởng DŨNG",
      tip: "Giống cái cốc hở miệng ở trên, là chữ cái thứ hai trong tên DŨNG!",
      inDungName: true,
      confusables: ["uw", "n", "o", "v"],
      speechAccept: ["u", "mũ", "mũ cứu hỏa", "cứu hỏa", "dũng", "đu", "tu", "ù", "ú", "ủ", "ũ", "ụ"],
      parts: [
        {
          name: "Thân cốc chữ u",
          d: "M 96 120 L 96 196 C 96 226, 114 240, 144 240 C 172 240, 190 222, 192 196",
          stars: [[96,124],[96,196],[144,238],[188,204]],
          highlight: false
        },
        {
          name: "Cột móc bên phải",
          d: "M 194 120 L 194 240",
          stars: [[194,124],[194,180],[194,238]],
          highlight: true
        }
      ]
    },
    {
      id: "uw",
      lower: "ư",
      upper: "Ư",
      phonetic: "ư",
      word: "sư tử",
      wordHtml: "s<span class='hl'>ư</span> t<span class='hl'>ử</span>",
      emoji: "🦁",
      themeBadge: "Chúa Sơn Lâm",
      tip: "Giống chữ u nhưng mọc thêm cái râu móc nhỏ bên phải",
      inDungName: false,
      confusables: ["u", "ow", "n", "m"],
      speechAccept: ["ư", "sư tử", "sư", "tử", "thư", "từ", "ừ", "ứ", "ử", "ữ", "ự"],
      parts: [
        {
          name: "Thân chữ u",
          d: "M 92 120 L 92 196 C 92 226, 110 240, 140 240 C 168 240, 186 222, 188 196 M 190 120 L 190 240",
          stars: [[92,126],[96,208],[144,238],[190,126],[190,236]],
          highlight: false
        },
        {
          name: "Cái râu móc bên phải",
          d: "M 204 102 C 228 102, 226 132, 196 136",
          stars: [[204,102],[222,118],[198,135]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 5: i, t, c =================
    {
      id: "i",
      lower: "i",
      upper: "I",
      phonetic: "i",
      word: "viên bi",
      wordHtml: "viên b<span class='hl'>i</span>",
      emoji: "🔮",
      themeBadge: "Ngọc Năng Lượng",
      tip: "Một cột thẳng thấp có dấu chấm tròn nhỏ xinh trên đầu",
      inDungName: false,
      confusables: ["l", "t", "y", "u"],
      speechAccept: ["i", "i ngắn", "viên bi", "bi", "đi", "phi", "khỉ", "ì", "í", "ỉ", "ĩ", "ị"],
      parts: [
        {
          name: "Cột thẳng ngắn",
          d: "M 150 122 L 150 240",
          stars: [[150,126],[150,182],[150,238]],
          highlight: false
        },
        {
          name: "Dấu chấm tròn trên đầu",
          d: "M 150 76 m -10 0 a 10 10 0 1 0 20 0 a 10 10 0 1 0 -20 0",
          stars: [[150,76]],
          highlight: true
        }
      ]
    },
    {
      id: "t",
      lower: "t",
      upper: "T",
      phonetic: "tờ",
      word: "tên lửa",
      wordHtml: "<span class='hl'>t</span>ên lửa",
      emoji: "🚀",
      themeBadge: "Tên Lửa Vũ Trụ",
      tip: "Cột thẳng cao có thanh cánh ngang cắt ngang ở phía trên",
      inDungName: false,
      confusables: ["l", "i", "dd", "k"],
      speechAccept: ["tờ", "tơ", "tê", "tên lửa", "lửa", "tàu", "tô", "ta"],
      parts: [
        {
          name: "Thân tên lửa thẳng cao",
          d: "M 146 64 L 146 220 C 146 236, 158 242, 178 240",
          stars: [[146,68],[146,145],[148,226],[174,240]],
          highlight: false
        },
        {
          name: "Thanh cánh ngang",
          d: "M 106 122 L 190 122",
          stars: [[110,122],[148,122],[186,122]],
          highlight: true
        }
      ]
    },
    {
      id: "c",
      lower: "c",
      upper: "C",
      phonetic: "cờ",
      word: "con cua",
      wordHtml: "<span class='hl'>c</span>on <span class='hl'>c</span>ua",
      emoji: "🦀",
      themeBadge: "Đảo Khủng Long",
      tip: "Vòng cong tròn nhưng hở bên phải giống cái càng cua",
      inDungName: false,
      confusables: ["o", "e", "s", "a"],
      speechAccept: ["cờ", "cơ", "con cua", "cua", "cá", "cam", "cẩu"],
      parts: [
        {
          name: "Nét cong hở phải",
          d: "M 202 142 C 190 124, 172 120, 150 120 C 104 120, 88 150, 88 180 C 88 210, 104 240, 150 240 C 172 240, 190 236, 202 218",
          stars: [[198,140],[146,122],[92,180],[146,238],[198,220]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 6: b, d, đ (CẶP ĐỐI XỨNG QUAN TRỌNG NHẤT) =================
    {
      id: "b",
      lower: "b",
      upper: "B",
      phonetic: "bờ",
      word: "quả bóng",
      wordHtml: "quả <span class='hl'>b</span>óng",
      emoji: "⚽",
      themeBadge: "Đảo Khủng Long",
      tip: "Cột thẳng cao ở BÊN TRÁI, cái bụng tròn nằm ở BÊN PHẢI",
      inDungName: false,
      confusables: ["d", "dd", "p", "h"],
      speechAccept: ["bờ", "bơ", "bê", "quả bóng", "bóng", "ba", "bố", "bò"],
      parts: [
        {
          name: "Cột cao bên trái",
          d: "M 96 46 L 96 240",
          stars: [[96,50],[96,140],[96,236]],
          highlight: false
        },
        {
          name: "Bụng tròn BÊN PHẢI",
          d: "M 96 144 C 110 124, 132 120, 154 120 C 194 120, 210 148, 210 180 C 210 212, 194 240, 154 240 C 132 240, 110 234, 96 216",
          stars: [[112,132],[178,132],[208,180],[174,232],[110,224]],
          highlight: true
        }
      ]
    },
    {
      id: "d",
      lower: "d",
      upper: "D",
      phonetic: "dờ",
      word: "dưa hấu",
      wordHtml: "<span class='hl'>d</span>ưa hấu",
      emoji: "🍉",
      themeBadge: "Chữ đầu tên DŨNG",
      tip: "Bụng tròn ở BÊN TRÁI, cột cao bên phải — Chữ cái mở đầu tên DŨNG!",
      inDungName: true,
      confusables: ["b", "dd", "a", "q"],
      speechAccept: ["dờ", "giờ", "dơ", "dê", "dũng", "dưa hấu", "dưa", "da", "dế"],
      parts: [
        {
          name: "Bụng tròn BÊN TRÁI",
          d: "M 200 144 C 186 124, 164 120, 142 120 C 102 120, 86 148, 86 180 C 86 212, 102 240, 142 240 C 164 240, 186 234, 200 216",
          stars: [[182,132],[114,132],[88,180],[118,232],[184,224]],
          highlight: true
        },
        {
          name: "Cột cao bên phải",
          d: "M 200 46 L 200 240",
          stars: [[200,50],[200,140],[200,236]],
          highlight: false
        }
      ]
    },
    {
      id: "dd",
      lower: "đ",
      upper: "Đ",
      phonetic: "đờ",
      word: "xe đầu kéo",
      wordHtml: "xe <span class='hl'>đ</span>ầu kéo",
      emoji: "🚛",
      themeBadge: "Siêu Xe Đầu Kéo",
      tip: "Giống chữ d (bụng bên trái) và có thêm thanh gạch ngang trên cao",
      inDungName: false,
      confusables: ["d", "b", "t", "q"],
      speechAccept: ["đờ", "đơ", "đê", "xe đầu kéo", "đầu kéo", "đi", "đá", "đỏ"],
      parts: [
        {
          name: "Bụng trái và cột cao",
          d: "M 196 144 C 182 124, 160 120, 138 120 C 98 120, 82 148, 82 180 C 82 212, 98 240, 138 240 C 160 240, 182 234, 196 216 M 196 46 L 196 240",
          stars: [[138,122],[84,180],[140,238],[196,52],[196,236]],
          highlight: false
        },
        {
          name: "Thanh gạch ngang trên cột",
          d: "M 164 82 L 226 82",
          stars: [[166,82],[196,82],[224,82]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 7: l, n, m =================
    {
      id: "l",
      lower: "l",
      upper: "L",
      phonetic: "lờ",
      word: "lính cứu hỏa",
      wordHtml: "<span class='hl'>l</span>ính cứu hỏa",
      emoji: "👨‍🚒",
      themeBadge: "Đội Trưởng Cứu Hỏa",
      tip: "Một cột thẳng cao vút như cái thang cứu hỏa, chân hơi uốn nhẹ sang phải",
      inDungName: false,
      confusables: ["i", "t", "h", "k"],
      speechAccept: ["lờ", "lơ", "lính cứu hỏa", "lính", "lá", "lê", "lửa", "lu"],
      parts: [
        {
          name: "Thang thẳng cao vút",
          d: "M 146 46 L 146 224 C 146 238, 156 242, 172 240",
          stars: [[146,50],[146,115],[146,180],[152,236]],
          highlight: true
        }
      ]
    },
    {
      id: "n",
      lower: "n",
      upper: "N",
      phonetic: "nờ",
      word: "con nai",
      wordHtml: "con <span class='hl'>n</span>ai",
      emoji: "🦌",
      themeBadge: "Tên Đội Trưởng DŨNG",
      tip: "Có MỘT nhịp cầu vòm tròn, là chữ cái thứ ba trong tên DŨNG!",
      inDungName: true,
      confusables: ["m", "u", "h", "r"],
      speechAccept: ["nờ", "nơ", "con nai", "nai", "na", "nón", "nồi", "nơ"],
      parts: [
        {
          name: "Chân thẳng bên trái",
          d: "M 98 120 L 98 240",
          stars: [[98,124],[98,180],[98,238]],
          highlight: false
        },
        {
          name: "Một nhịp cầu vòm",
          d: "M 98 148 C 114 124, 138 120, 160 120 C 188 120, 200 138, 200 168 L 200 240",
          stars: [[118,130],[166,124],[200,168],[200,238]],
          highlight: true
        }
      ]
    },
    {
      id: "m",
      lower: "m",
      upper: "M",
      phonetic: "mờ",
      word: "máy xúc",
      wordHtml: "<span class='hl'>m</span>áy xúc",
      emoji: "🏗️",
      themeBadge: "Vua Công Trình",
      tip: "To rộng với HAI nhịp cầu vòm nối tiếp nhau",
      inDungName: false,
      confusables: ["n", "u", "uw", "h"],
      speechAccept: ["mờ", "mơ", "máy xúc", "máy", "mẹ", "mèo", "mũ", "ma"],
      parts: [
        {
          name: "Cầu vòm thứ nhất",
          d: "M 64 120 L 64 240 M 64 148 C 76 124, 96 120, 114 120 C 138 120, 148 138, 148 168 L 148 240",
          stars: [[64,126],[64,236],[112,124],[148,176],[148,236]],
          highlight: false
        },
        {
          name: "Cầu vòm thứ hai",
          d: "M 148 148 C 162 124, 182 120, 200 120 C 224 120, 234 138, 234 168 L 234 240",
          stars: [[172,126],[214,128],[234,176],[234,236]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 8: h, k =================
    {
      id: "h",
      lower: "h",
      upper: "H",
      phonetic: "hờ",
      word: "hà mã",
      wordHtml: "<span class='hl'>h</span>à mã",
      emoji: "🦛",
      themeBadge: "Đảo Khủng Long",
      tip: "Cột cao bên trái ghép với vòm tròn giống chiếc ghế tựa",
      inDungName: false,
      confusables: ["k", "n", "b", "l"],
      speechAccept: ["hờ", "hơ", "hà mã", "hà", "hoa", "hổ", "heo"],
      parts: [
        {
          name: "Lưng ghế cao bên trái",
          d: "M 98 46 L 98 240",
          stars: [[98,50],[98,140],[98,236]],
          highlight: false
        },
        {
          name: "Vòm ghế ngồi bên phải",
          d: "M 98 148 C 114 124, 138 120, 160 120 C 188 120, 200 138, 200 168 L 200 240",
          stars: [[120,130],[168,124],[200,172],[200,236]],
          highlight: true
        }
      ]
    },
    {
      id: "k",
      lower: "k",
      upper: "K",
      phonetic: "ca",
      word: "cái kéo",
      wordHtml: "cái <span class='hl'>k</span>éo",
      emoji: "✂️",
      themeBadge: "Dụng Cụ Kỹ Sư",
      tip: "Cột cao bên trái và hai nhánh xiên chụm vào như hai lưỡi kéo",
      inDungName: false,
      confusables: ["h", "x", "l", "t"],
      speechAccept: ["ca", "ka", "cờ", "cái kéo", "kéo", "kem", "kẹo", "kì"],
      parts: [
        {
          name: "Cột cao bên trái",
          d: "M 102 46 L 102 240",
          stars: [[102,50],[102,145],[102,236]],
          highlight: false
        },
        {
          name: "Hai lưỡi kéo xiên",
          d: "M 196 122 L 114 184 M 136 168 L 202 240",
          stars: [[194,124],[120,180],[165,200],[200,238]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 9: p, q (CẶP CHÂN DÀI CẮM XUỐNG) =================
    {
      id: "p",
      lower: "p",
      upper: "P",
      phonetic: "pờ",
      word: "đèn pin",
      wordHtml: "đèn <span class='hl'>p</span>in",
      emoji: "🔦",
      themeBadge: "Trạm Vũ Trụ",
      tip: "Chân thẳng dài cắm sâu xuống đất ở BÊN TRÁI, bụng tròn ở bên phải",
      inDungName: false,
      confusables: ["q", "b", "d", "g"],
      speechAccept: ["pờ", "pê", "bờ", "đèn pin", "pin", "pí po"],
      parts: [
        {
          name: "Chân dài cắm xuống BÊN TRÁI",
          d: "M 96 120 L 96 314",
          stars: [[96,124],[96,215],[96,310]],
          highlight: true
        },
        {
          name: "Bụng tròn bên phải",
          d: "M 96 144 C 110 124, 132 120, 154 120 C 194 120, 210 148, 210 180 C 210 212, 194 240, 154 240 C 132 240, 110 234, 96 216",
          stars: [[120,128],[188,138],[206,184],[164,236]],
          highlight: false
        }
      ]
    },
    {
      id: "q",
      lower: "q",
      upper: "Q",
      phonetic: "cu",
      word: "quả cam",
      wordHtml: "<span class='hl'>q</span>uả cam",
      emoji: "🍊",
      themeBadge: "Trạm Vũ Trụ",
      tip: "Bụng tròn bên trái, chân dài cắm xuống ở BÊN PHẢI (luôn rủ bạn u đi cùng!)",
      inDungName: false,
      confusables: ["p", "g", "d", "b"],
      speechAccept: ["cu", "cù", "cú", "củ", "cũ", "cụ", "ku", "qu", "q", "quy", "qui", "quả cam", "quả", "quạt", "quà"],
      parts: [
        {
          name: "Bụng tròn bên trái",
          d: "M 200 144 C 186 124, 164 120, 142 120 C 102 120, 86 148, 86 180 C 86 212, 102 240, 142 240 C 164 240, 186 234, 200 216",
          stars: [[174,128],[104,138],[88,184],[136,236]],
          highlight: false
        },
        {
          name: "Chân dài cắm xuống BÊN PHẢI",
          d: "M 200 120 L 200 314",
          stars: [[200,124],[200,215],[200,310]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 10: g, y =================
    {
      id: "g",
      lower: "g",
      upper: "G",
      phonetic: "gờ",
      word: "con gấu",
      wordHtml: "con <span class='hl'>g</span>ấu",
      emoji: "🐻",
      themeBadge: "Chữ cuối tên DŨNG",
      tip: "Đầu tròn bên trên, cái đuôi móc cong xuống dưới — Chữ cuối trong tên DŨNG!",
      inDungName: true,
      confusables: ["q", "y", "d", "a"],
      speechAccept: ["gờ", "gơ", "con gấu", "gấu", "gà", "gỗ", "gương", "dũng"],
      parts: [
        {
          name: "Đầu tròn bên trên",
          d: "M 198 144 C 184 124, 162 120, 140 120 C 100 120, 86 148, 86 178 C 86 208, 102 234, 140 234 C 162 234, 184 228, 198 210",
          stars: [[172,126],[96,154],[102,216],[172,226]],
          highlight: false
        },
        {
          name: "Đuôi móc cong xuống dưới",
          d: "M 198 120 L 198 262 C 198 302, 172 316, 138 316 C 116 316, 100 308, 92 296",
          stars: [[198,130],[198,255],[162,312],[98,300]],
          highlight: true
        }
      ]
    },
    {
      id: "y",
      lower: "y",
      upper: "Y",
      phonetic: "i (i dài)",
      word: "chim yến",
      wordHtml: "chim <span class='hl'>y</span>ến",
      emoji: "🐦",
      themeBadge: "Ngân Hà Đuôi Sao",
      tip: "Bạn i dài có hai nhánh trên và cái đuôi dài thả xuống dưới",
      inDungName: false,
      confusables: ["i", "v", "g", "x"],
      speechAccept: ["i", "i dài", "y", "chim yến", "yến", "yêu", "y tá"],
      parts: [
        {
          name: "Nhánh nghiêng bên trái",
          d: "M 92 120 L 148 236",
          stars: [[94,124],[120,178],[146,232]],
          highlight: false
        },
        {
          name: "Đuôi dài kéo xuống",
          d: "M 206 120 L 136 276 C 124 304, 108 314, 86 312",
          stars: [[204,124],[164,212],[128,292],[90,312]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 11: s, x =================
    {
      id: "s",
      lower: "s",
      upper: "S",
      phonetic: "sờ",
      word: "ngôi sao",
      wordHtml: "ngôi <span class='hl'>s</span>ao",
      emoji: "⭐",
      themeBadge: "Bầu Trời Vũ Trụ",
      tip: "Một nét uốn lượn cong mềm mại như đường trượt siêu tốc",
      inDungName: false,
      confusables: ["x", "c", "e", "r"],
      speechAccept: ["sờ", "xờ", "sơ", "ngôi sao", "sao", "sư tử", "sóc", "sông"],
      parts: [
        {
          name: "Đường lượn sóng chữ s",
          d: "M 194 140 C 182 122, 160 118, 138 120 C 106 122, 94 140, 98 158 C 104 178, 196 176, 200 206 C 204 228, 180 242, 144 242 C 118 242, 98 234, 90 220",
          stars: [[188,136],[128,124],[104,158],[188,194],[158,240],[94,222]],
          highlight: true
        }
      ]
    },
    {
      id: "x",
      lower: "x",
      upper: "X",
      phonetic: "xờ",
      word: "xe cứu hỏa",
      wordHtml: "<span class='hl'>x</span>e cứu hỏa",
      emoji: "🚒",
      themeBadge: "Siêu Xe Của Dũng",
      tip: "Hai thanh kiếm ánh sáng thẳng bắt chéo nhau ở chính giữa",
      inDungName: false,
      confusables: ["s", "k", "v", "y"],
      speechAccept: ["xờ", "sờ", "xơ", "xe cứu hỏa", "xe", "xúc", "xanh", "xu"],
      parts: [
        {
          name: "Thanh chéo thứ nhất",
          d: "M 96 122 L 204 238",
          stars: [[100,126],[150,180],[200,234]],
          highlight: false
        },
        {
          name: "Thanh chéo thứ hai",
          d: "M 204 122 L 96 238",
          stars: [[200,126],[150,180],[100,234]],
          highlight: true
        }
      ]
    },

    // ================= NHÓM 12: v, r =================
    {
      id: "v",
      lower: "v",
      upper: "V",
      phonetic: "vờ",
      word: "con voi",
      wordHtml: "con <span class='hl'>v</span>oi",
      emoji: "🐘",
      themeBadge: "Về Đích Chiến Thắng",
      tip: "Hai cánh tên lửa xiên thẳng chụm nhọn vào nhau ở đáy",
      inDungName: false,
      confusables: ["y", "u", "x", "r"],
      speechAccept: ["vờ", "vơ", "vê", "con voi", "voi", "vịt", "vàng", "vỗ"],
      parts: [
        {
          name: "Hai cánh chụm nhọn chữ v",
          d: "M 92 122 L 150 238 L 208 122",
          stars: [[96,128],[124,186],[150,236],[178,182],[204,128]],
          highlight: true
        }
      ]
    },
    {
      id: "r",
      lower: "r",
      upper: "R",
      phonetic: "rờ",
      word: "rô-bốt",
      wordHtml: "<span class='hl'>r</span>ô-bốt",
      emoji: "🤖",
      themeBadge: "Rô-bốt Chiến Thắng",
      tip: "Một chân thẳng ngắn và cánh tay rô-bốt vươn sang phải ở trên đỉnh",
      inDungName: false,
      confusables: ["n", "t", "i", "s"],
      speechAccept: ["rờ", "dờ", "giờ", "rơ", "rô bốt", "robot", "rùa", "rồng", "rái cá"],
      parts: [
        {
          name: "Chân thẳng bên trái",
          d: "M 118 120 L 118 240",
          stars: [[118,124],[118,182],[118,238]],
          highlight: false
        },
        {
          name: "Cánh tay vươn trên đỉnh",
          d: "M 118 152 C 132 124, 158 118, 192 124",
          stars: [[124,144],[154,122],[188,124]],
          highlight: true
        }
      ]
    }
  ];

  // Tra cứu nhanh theo id
  const LETTER_MAP = {};
  LETTERS.forEach((l) => {
    LETTER_MAP[l.id] = l;
  });

  // Lộ trình học chuẩn: Chặng Đặc Biệt "TÊN DŨNG" + 12 Chặng Bộ GD&ĐT chia vào 3 Thế Giới
  const STAGES = [
    {
      id: "stage_dung",
      num: "★",
      title: "Tên Đội Trưởng DŨNG",
      subtitle: "Chữ cái của riêng Dũng!",
      world: "firetruck",
      letters: ["d", "u", "n", "g"],
      isSpecialName: true
    },
    {
      id: "stage_1",
      num: "1",
      title: "Bánh Xe Tròn Xoe",
      subtitle: "Nhóm o – ô – ơ",
      world: "firetruck",
      letters: ["o", "oo", "ow"]
    },
    {
      id: "stage_2",
      num: "2",
      title: "Tàu & Cần Cẩu",
      subtitle: "Nhóm a – ă – â",
      world: "firetruck",
      letters: ["a", "aw", "aa"]
    },
    {
      id: "stage_3",
      num: "3",
      title: "Xe Lu Mở Đường",
      subtitle: "Nhóm e – ê",
      world: "firetruck",
      letters: ["e", "ee"]
    },
    {
      id: "stage_4",
      num: "4",
      title: "Mũ Cứu Hộ Dũng Cảm",
      subtitle: "Nhóm u – ư",
      world: "firetruck",
      letters: ["u", "uw"]
    },
    {
      id: "stage_5",
      num: "5",
      title: "Thung Lũng Tên Lửa",
      subtitle: "Nhóm i – t – c",
      world: "dino",
      letters: ["i", "t", "c"]
    },
    {
      id: "stage_6",
      num: "6",
      title: "Bộ Ba Đối Xứng",
      subtitle: "Nhóm b – d – đ",
      world: "dino",
      letters: ["b", "d", "dd"]
    },
    {
      id: "stage_7",
      num: "7",
      title: "Cầu Vòm Máy Xúc",
      subtitle: "Nhóm l – n – m",
      world: "dino",
      letters: ["l", "n", "m"]
    },
    {
      id: "stage_8",
      num: "8",
      title: "Đảo Rừng Khổng Lồ",
      subtitle: "Nhóm h – k",
      world: "dino",
      letters: ["h", "k"]
    },
    {
      id: "stage_9",
      num: "9",
      title: "Trạm Đèn Pin Vũ Trụ",
      subtitle: "Nhóm p – q",
      world: "robot",
      letters: ["p", "q"]
    },
    {
      id: "stage_10",
      num: "10",
      title: "Ngân Hà Đuôi Sao",
      subtitle: "Nhóm g – y",
      world: "robot",
      letters: ["g", "y"]
    },
    {
      id: "stage_11",
      num: "11",
      title: "Siêu Sao & Xe Cứu Hỏa",
      subtitle: "Nhóm s – x",
      world: "robot",
      letters: ["s", "x"]
    },
    {
      id: "stage_12",
      num: "12",
      title: "Căn Cứ Rô-bốt Chiến Thắng",
      subtitle: "Nhóm v – r",
      world: "robot",
      letters: ["v", "r"]
    }
  ];

  // Thứ tự bảng chữ cái chuẩn 29 chữ để hiển thị trong Gara Sưu Tập & Góc Phụ Huynh
  const ALPHABET_ORDER = [
    "a", "aw", "aa", "b", "c", "d", "dd", "e", "ee",
    "g", "h", "i", "k", "l", "m", "n", "o", "oo", "ow",
    "p", "q", "r", "s", "t", "u", "uw", "v", "x", "y"
  ];

  // Lộ trình học khoa học đủ 29 chữ cái (từ nét tròn dễ nhất -> nét thẳng -> cặp dễ nhầm -> về đích)
  // Áp dụng trọn bộ 29 chữ cho MỖI TUẦN (Tuần 1 -> Tuần 10)
  const PEDAGOGICAL_29_ORDER = [
    "o", "oo", "ow",
    "a", "aw", "aa",
    "e", "ee",
    "u", "uw",
    "i", "t", "c",
    "b", "d", "dd",
    "l", "n", "m",
    "h", "k",
    "p", "q",
    "g", "y",
    "s", "x",
    "v", "r"
  ];

  // ================= 10 PHIÊN BẢN TUẦN (MỖI TUẦN ĐỀU DẠY ĐỦ 29 CHỮ + ÔN BÀI RIÊNG) =================
  const WEEKS_DATA = [
    {
      week: 1,
      version: "Tuần 1",
      modeKey: "core",
      icon: "🛠️",
      color: "#16A34A",
      title: "Lắp Nét & Đường Đua",
      subtitle: "Học đủ 29 chữ qua lắp nét & lái xe",
      audioIntro: "sys_week_1"
    },
    {
      week: 2,
      version: "Tuần 2",
      modeKey: "firehose",
      icon: "🔥",
      color: "#EF4444",
      title: "Vòi Rồng Cứu Hỏa",
      subtitle: "Phun nước dập lửa chinh phục 29 chữ",
      audioIntro: "sys_week_2"
    },
    {
      week: 3,
      version: "Tuần 3",
      modeKey: "dinoegg",
      icon: "🥚",
      color: "#D97706",
      title: "Ấp Trứng Khủng Long",
      subtitle: "Gõ vỡ trứng thần kỳ học trọn 29 chữ",
      audioIntro: "sys_week_3"
    },
    {
      week: 4,
      version: "Tuần 4",
      modeKey: "flashlight",
      icon: "🔦",
      color: "#4F46E5",
      title: "Đèn Pin Tìm Chữ",
      subtitle: "Rọi đèn trong đêm khám phá đủ 29 chữ",
      audioIntro: "sys_week_4"
    },
    {
      week: 5,
      version: "Tuần 5",
      modeKey: "crane",
      icon: "🏗️",
      color: "#EA580C",
      title: "Cần Cẩu Tàu Hỏa",
      subtitle: "Gắp thùng hàng chữ cái xếp lên tàu",
      audioIntro: "sys_week_5"
    },
    {
      week: 6,
      version: "Tuần 6",
      modeKey: "space",
      icon: "☄️",
      color: "#2563EB",
      title: "Bắn Thiên Thạch",
      subtitle: "Phi thuyền la-de giải cứu đủ 29 chữ",
      audioIntro: "sys_week_6"
    },
    {
      week: 7,
      version: "Tuần 7",
      modeKey: "memory",
      icon: "🃏",
      color: "#9333EA",
      title: "Lật Thẻ Trí Nhớ",
      subtitle: "Ghép cặp chữ thường – chữ hoa – hình",
      audioIntro: "sys_week_7"
    },
    {
      week: 8,
      version: "Tuần 8",
      modeKey: "race2p",
      icon: "🏎️",
      color: "#E11D48",
      title: "Đua Xe Hai Làn",
      subtitle: "Đua tốc độ 29 chữ cùng Rô-bốt & Bố",
      audioIntro: "sys_week_8"
    },
    {
      week: 9,
      version: "Tuần 9",
      modeKey: "wordfill",
      icon: "🔍",
      color: "#0D9488",
      title: "Điền Chữ Vào Từ",
      subtitle: "Gắn đúng chữ còn thiếu cho đủ 29 từ",
      audioIntro: "sys_week_9"
    },
    {
      week: 10,
      version: "Tuần 10",
      modeKey: "boss10",
      icon: "👑",
      color: "#CA8A04",
      title: "Chinh Phục Trùm Cuối",
      subtitle: "Thử thách Hoa – Thường trọn bộ 29 chữ",
      audioIntro: "sys_week_10"
    }
  ];

  // Bộ sưu tập 10 Khủng Long Con mở khóa từ Trứng Bí Ẩn (Tuần 3+)
  const BABY_DINOS = [
    { id: "trex", name: "T-Rex Nhí Dũng Mãnh", emoji: "🦖", color: "#DCFCE7" },
    { id: "tricera", name: "Khủng Long Ba Sừng", emoji: "🦕", color: "#FEF3C7" },
    { id: "ptera", name: "Khủng Long Cánh Dơi", emoji: "🦅", color: "#E0F2FE" },
    { id: "stego", name: "Khủng Long Giáp Gai", emoji: "🐊", color: "#FCE7F3" },
    { id: "dragon", name: "Rồng Lửa Cổ Đại", emoji: "🐉", color: "#FFEDD5" },
    { id: "turtle", name: "Rùa Khổng Lồ Tiền Sử", emoji: "🐢", color: "#ECFCCB" },
    { id: "mammoth", name: "Voi Ma-mút Lông Xù", emoji: "🦣", color: "#F3E8FF" },
    { id: "shark", name: "Cá Mập Siêu Bạo Chúa", emoji: "🦈", color: "#DBEAFE" },
    { id: "phoenix", name: "Chim Thần Ánh Sáng", emoji: "🦚", color: "#FEF9C3" },
    { id: "kingdino", name: "Vua Khủng Long Vàng", emoji: "👑", color: "#FDE68A" }
  ];

  // Xưởng Độ Siêu Xe & Trang Bị Đội Trưởng Dũng (Dùng Sao 🌟 để đổi)
  const SHOP_ITEMS = [
    { id: "siren", name: "Còi Hụ Ánh Sáng Cầu Vồng", icon: "🚨", cost: 6, desc: "Gắn đèn còi lấp lánh cho đội cứu hộ" },
    { id: "hose", name: "Vòi Rồng Siêu Áp Lực", icon: "💦", cost: 10, desc: "Tăng sức mạnh tia nước dập lửa" },
    { id: "wings", name: "Đôi Cánh Tên Lửa", icon: "🚀", cost: 15, desc: "Bay vút qua mọi chướng ngại vật" },
    { id: "shield", name: "Khiên Năng Lượng Vũ Trụ", icon: "🛡️", cost: 20, desc: "Bảo vệ phi thuyền khỏi thiên thạch" },
    { id: "helmet", name: "Mũ Chỉ Huy Vàng Ròng", icon: "⛑️", cost: 25, desc: "Mũ danh dự của Đội trưởng Dũng" },
    { id: "bolt", name: "Động Cơ Tia Chớp", icon: "⚡", cost: 30, desc: "Tăng tốc đường đua chữ cái" },
    { id: "crown", name: "Vương Miện Vua Chữ Cái", icon: "👑", cost: 40, desc: "Biểu tượng siêu anh hùng nhí" },
    { id: "gem", name: "Ngọc Ngân Hà 29 Sao", icon: "💎", cost: 50, desc: "Kho báu tối thượng của biệt đội" }
  ];

  // Đầy đủ 29/29 câu đố Điền Chữ Cái Còn Thiếu Trong Từ (mỗi chữ trong 29 chữ đều có từ không vướng dấu thanh!)
  const WORD_PUZZLE_BY_ID = {
    o:  { targetId: "o",  prefix: "con ",  suffix: "ng",          emoji: "🐝", fullWord: "con ong" },
    oo: { targetId: "oo", prefix: "",      suffix: " tô",         emoji: "🚗", fullWord: "ô tô" },
    ow: { targetId: "ow", prefix: "quả b", suffix: "",            emoji: "🥑", fullWord: "quả bơ" },
    a:  { targetId: "a",  prefix: "c",     suffix: " nô",         emoji: "🚤", fullWord: "ca nô" },
    aw: { targetId: "aw", prefix: "kh",    suffix: "n mặt",       emoji: "🧣", fullWord: "khăn mặt" },
    aa: { targetId: "aa", prefix: "cái c", suffix: "n",           emoji: "⚖️", fullWord: "cái cân" },
    e:  { targetId: "e",  prefix: "x",     suffix: " lu",         emoji: "🚜", fullWord: "xe lu" },
    ee: { targetId: "ee", prefix: "quả l", suffix: "",            emoji: "🍐", fullWord: "quả lê" },
    u:  { targetId: "u",  prefix: "xe l",  suffix: "",            emoji: "🚜", fullWord: "xe lu" },
    uw: { targetId: "uw", prefix: "s",     suffix: " tử",         emoji: "🦁", fullWord: "sư tử" },
    i:  { targetId: "i",  prefix: "viên b",suffix: "",            emoji: "🔮", fullWord: "viên bi" },
    t:  { targetId: "t",  prefix: "",      suffix: "ên lửa",      emoji: "🚀", fullWord: "tên lửa" },
    c:  { targetId: "c",  prefix: "con ",  suffix: "ua",          emoji: "🦀", fullWord: "con cua" },
    b:  { targetId: "b",  prefix: "quả ",  suffix: "óng",         emoji: "⚽", fullWord: "quả bóng" },
    d:  { targetId: "d",  prefix: "",      suffix: "ưa hấu",      emoji: "🍉", fullWord: "dưa hấu" },
    dd: { targetId: "dd", prefix: "xe ",   suffix: "ầu kéo",      emoji: "🚛", fullWord: "xe đầu kéo" },
    l:  { targetId: "l",  prefix: "",      suffix: "ính cứu hỏa", emoji: "👨‍🚒", fullWord: "lính cứu hỏa" },
    n:  { targetId: "n",  prefix: "con ",  suffix: "ai",          emoji: "🦌", fullWord: "con nai" },
    m:  { targetId: "m",  prefix: "",      suffix: "áy xúc",      emoji: "🏗️", fullWord: "máy xúc" },
    h:  { targetId: "h",  prefix: "",      suffix: "à mã",        emoji: "🦛", fullWord: "hà mã" },
    k:  { targetId: "k",  prefix: "cái ",  suffix: "éo",          emoji: "✂️", fullWord: "cái kéo" },
    p:  { targetId: "p",  prefix: "đèn ",  suffix: "in",          emoji: "🔦", fullWord: "đèn pin" },
    q:  { targetId: "q",  prefix: "",      suffix: "uả cam",      emoji: "🍊", fullWord: "quả cam" },
    g:  { targetId: "g",  prefix: "con ",  suffix: "ấu",          emoji: "🐻", fullWord: "con gấu" },
    y:  { targetId: "y",  prefix: "",      suffix: " tá",         emoji: "🩺", fullWord: "y tá" },
    s:  { targetId: "s",  prefix: "ngôi ", suffix: "ao",          emoji: "⭐", fullWord: "ngôi sao" },
    x:  { targetId: "x",  prefix: "",      suffix: "e cứu hỏa",   emoji: "🚒", fullWord: "xe cứu hỏa" },
    v:  { targetId: "v",  prefix: "con ",  suffix: "oi",          emoji: "🐘", fullWord: "con voi" },
    r:  { targetId: "r",  prefix: "",      suffix: "ô-bốt",       emoji: "🤖", fullWord: "rô-bốt" }
  };
  const WORD_PUZZLES = Object.values(WORD_PUZZLE_BY_ID);

  return {
    CHILD_NAME: window.GAME_PROFILE ? window.GAME_PROFILE.getChildName() : "Dũng",
    COMPANIONS,
    LETTERS,
    LETTER_MAP,
    STAGES,
    ALPHABET_ORDER,
    PEDAGOGICAL_29_ORDER,
    WEEKS_DATA,
    BABY_DINOS,
    SHOP_ITEMS,
    WORD_PUZZLE_BY_ID,
    WORD_PUZZLES
  };
})();
