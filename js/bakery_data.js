// Dữ liệu Ngữ Âm Sạch 29 Chữ Cái Tiếng Việt, Khuôn Chữ Tiểu Học SVG ('a' 1 tầng, 'g' 1 bụng),
// Công Thức Biến Hình 7 Chữ Cái, 5 Đảo Bánh Ngọt & 18 Món Tủ Đồ cho "Tiệm Bánh Ngọt Diệu Kỳ Của Thỏ Kem"

window.BAKERY_DATA = (function () {
  // Khung tọa độ chuẩn cho <PrimaryLetterSVG />: viewBox="0 0 300 340"
  // - Đỉnh chữ cao (ascender b, d, đ, h, k, l, t): y = 48
  // - Đỉnh chữ thấp (x-height): y = 120
  // - Đường kẻ cơ sở (baseline): y = 240
  // - Chân chữ thấp (descender g, p, q, y): y = 314

  const BASE_STROKES = {
    o: [
      {
        d: "M 150 120 C 204 120, 214 152, 214 180 C 214 208, 204 240, 150 240 C 96 240, 86 208, 86 180 C 86 152, 96 120, 150 120 Z",
        points: [[150, 120], [94, 152], [94, 208], [150, 240], [206, 208], [206, 152]]
      }
    ],
    // Chữ 'a' in thường MỘT TẦNG chuẩn Tiểu học Việt Nam: bụng tròn khép kín + nét móc phải chạm dòng kẻ
    a: [
      {
        d: "M 192 146 C 176 120, 148 120, 134 120 C 92 120, 84 150, 84 180 C 84 210, 92 240, 136 240 C 166 240, 184 224, 192 204",
        points: [[190, 144], [136, 120], [86, 180], [136, 240], [190, 206]]
      },
      {
        d: "M 194 120 L 194 224 C 194 238, 204 242, 218 238",
        points: [[194, 122], [194, 180], [212, 238]]
      }
    ],
    e: [
      {
        d: "M 94 176 L 208 176 C 210 140, 186 120, 150 120 C 102 120, 88 150, 88 182 C 88 216, 108 240, 154 240 C 182 240, 198 232, 208 220",
        points: [[96, 176], [204, 174], [150, 120], [90, 182], [154, 240], [206, 222]]
      }
    ],
    i: [
      {
        d: "M 150 122 L 150 226 C 150 238, 158 242, 172 238",
        points: [[150, 124], [150, 178], [164, 238]]
      },
      {
        d: "M 150 82 A 9 9 0 1 1 149.9 82 Z",
        points: [[150, 82]],
        isDot: true
      }
    ],
    u: [
      {
        d: "M 96 122 L 96 198 C 96 228, 116 240, 144 240 C 172 240, 190 224, 196 202",
        points: [[96, 124], [96, 196], [144, 240], [194, 204]]
      },
      {
        d: "M 196 122 L 196 226 C 196 238, 204 242, 218 238",
        points: [[196, 124], [196, 182], [212, 238]]
      }
    ],
    y: [
      {
        d: "M 96 122 L 96 196 C 96 226, 116 240, 144 240 C 172 240, 190 224, 196 202",
        points: [[96, 124], [96, 196], [144, 240], [194, 204]]
      },
      {
        d: "M 196 122 L 196 282 C 196 306, 176 316, 150 316 C 130 316, 114 308, 108 294",
        points: [[196, 124], [196, 230], [186, 304], [120, 304]]
      }
    ],
    b: [
      {
        d: "M 98 48 L 98 240",
        points: [[98, 50], [98, 144], [98, 238]]
      },
      {
        d: "M 98 148 C 114 124, 138 120, 158 120 C 202 120, 214 150, 214 180 C 214 210, 202 240, 158 240 C 136 240, 114 232, 98 212",
        points: [[102, 146], [160, 120], [212, 180], [158, 240], [102, 212]]
      }
    ],
    c: [
      {
        d: "M 204 146 C 190 124, 170 120, 148 120 C 98 120, 86 152, 86 180 C 86 208, 98 240, 148 240 C 172 240, 192 232, 206 214",
        points: [[202, 144], [148, 120], [88, 180], [148, 240], [204, 216]]
      }
    ],
    d: [
      {
        d: "M 198 148 C 182 124, 160 120, 138 120 C 94 120, 84 150, 84 180 C 84 210, 94 240, 138 240 C 162 240, 184 230, 198 210",
        points: [[196, 146], [138, 120], [86, 180], [138, 240], [196, 212]]
      },
      {
        d: "M 200 48 L 200 226 C 200 238, 208 242, 222 238",
        points: [[200, 50], [200, 144], [214, 238]]
      }
    ],
    // Chữ 'g' in thường MỘT BỤNG chuẩn Tiểu học Việt Nam: 1 bụng tròn + nét khuyết/móc dưới mềm mại
    g: [
      {
        d: "M 196 146 C 180 122, 158 120, 136 120 C 92 120, 84 150, 84 180 C 84 210, 92 240, 136 240 C 162 240, 182 228, 196 208",
        points: [[194, 144], [136, 120], [86, 180], [136, 240], [194, 210]]
      },
      {
        d: "M 198 120 L 198 280 C 198 306, 176 316, 146 316 C 122 316, 106 306, 98 292",
        points: [[198, 122], [198, 224], [186, 304], [110, 302]]
      }
    ],
    h: [
      {
        d: "M 98 48 L 98 240",
        points: [[98, 50], [98, 144], [98, 238]]
      },
      {
        d: "M 98 156 C 114 128, 138 120, 160 120 C 188 120, 202 138, 202 168 L 202 226 C 202 238, 210 242, 220 238",
        points: [[102, 152], [160, 120], [202, 168], [210, 238]]
      }
    ],
    k: [
      {
        d: "M 102 48 L 102 240",
        points: [[102, 50], [102, 144], [102, 238]]
      },
      {
        d: "M 198 122 L 112 184 L 204 240",
        points: [[196, 124], [116, 184], [202, 238]]
      }
    ],
    l: [
      {
        d: "M 146 48 L 146 222 C 146 238, 158 242, 176 238",
        points: [[146, 50], [146, 138], [146, 220], [174, 238]]
      }
    ],
    m: [
      {
        d: "M 70 122 L 70 240",
        points: [[70, 124], [70, 238]]
      },
      {
        d: "M 70 154 C 82 128, 102 120, 120 120 C 142 120, 152 136, 152 164 L 152 240",
        points: [[74, 150], [120, 120], [152, 168], [152, 238]]
      },
      {
        d: "M 152 154 C 164 128, 184 120, 202 120 C 224 120, 234 136, 234 164 L 234 228 C 234 238, 240 242, 248 238",
        points: [[156, 150], [202, 120], [234, 168], [240, 238]]
      }
    ],
    n: [
      {
        d: "M 96 122 L 96 240",
        points: [[96, 124], [96, 238]]
      },
      {
        d: "M 96 156 C 112 128, 138 120, 160 120 C 188 120, 202 138, 202 168 L 202 226 C 202 238, 210 242, 220 238",
        points: [[100, 152], [160, 120], [202, 168], [212, 238]]
      }
    ],
    p: [
      {
        d: "M 98 122 L 98 314",
        points: [[98, 124], [98, 218], [98, 312]]
      },
      {
        d: "M 98 148 C 114 124, 138 120, 158 120 C 202 120, 214 150, 214 180 C 214 210, 202 240, 158 240 C 136 240, 114 232, 98 212",
        points: [[102, 146], [158, 120], [212, 180], [158, 240], [102, 212]]
      }
    ],
    q: [
      {
        d: "M 198 148 C 182 124, 160 120, 138 120 C 94 120, 84 150, 84 180 C 84 210, 94 240, 138 240 C 162 240, 184 230, 198 210",
        points: [[196, 146], [138, 120], [86, 180], [138, 240], [196, 212]]
      },
      {
        d: "M 200 122 L 200 314",
        points: [[200, 124], [200, 218], [200, 312]]
      }
    ],
    r: [
      {
        d: "M 114 122 L 114 240",
        points: [[114, 124], [114, 182], [114, 238]]
      },
      {
        d: "M 114 162 C 128 130, 152 120, 178 120 C 192 120, 202 124, 208 132",
        points: [[118, 158], [156, 124], [206, 130]]
      }
    ],
    s: [
      {
        d: "M 194 142 C 184 124, 166 120, 146 120 C 114 120, 96 134, 96 152 C 96 174, 126 176, 156 182 C 188 188, 204 198, 204 214 C 204 232, 182 242, 148 242 C 122 242, 102 234, 92 218",
        points: [[192, 140], [146, 120], [98, 152], [156, 182], [202, 214], [146, 242], [94, 220]]
      }
    ],
    t: [
      {
        d: "M 148 64 L 148 220 C 148 236, 160 242, 180 238",
        points: [[148, 66], [148, 146], [148, 220], [178, 238]]
      },
      {
        d: "M 108 124 L 190 124",
        points: [[110, 124], [188, 124]]
      }
    ],
    v: [
      {
        d: "M 92 122 L 150 240 L 208 122",
        points: [[94, 124], [122, 182], [150, 238], [178, 182], [206, 124]]
      }
    ],
    x: [
      {
        d: "M 96 122 L 204 240",
        points: [[98, 124], [150, 181], [202, 238]]
      },
      {
        d: "M 204 122 L 96 240",
        points: [[202, 124], [150, 181], [98, 238]]
      }
    ]
  };

  // Công thức biến hình cho 7 chữ cái đặc trưng Tiếng Việt
  const DIACRITIC_FORMULAS = {
    aw: {
      baseId: "a",
      baseChar: "a",
      basePhonetic: "a",
      type: "breve",
      symbol: "˘",
      itemName: "vầng trăng khuyết kẹo bơ",
      d: "M 114 74 C 126 100, 164 100, 176 74",
      anchor: [145, 86]
    },
    aa: {
      baseId: "a",
      baseChar: "a",
      basePhonetic: "a",
      type: "circumflex",
      symbol: "^",
      itemName: "chiếc nón sô-cô-la",
      d: "M 114 96 L 145 64 L 176 96",
      anchor: [145, 80]
    },
    ee: {
      baseId: "e",
      baseChar: "e",
      basePhonetic: "e",
      type: "circumflex",
      symbol: "^",
      itemName: "chiếc nón sô-cô-la",
      d: "M 118 96 L 150 64 L 182 96",
      anchor: [150, 80]
    },
    oo: {
      baseId: "o",
      baseChar: "o",
      basePhonetic: "o",
      type: "circumflex",
      symbol: "^",
      itemName: "chiếc nón sô-cô-la",
      d: "M 118 96 L 150 64 L 182 96",
      anchor: [150, 80]
    },
    ow: {
      baseId: "o",
      baseChar: "o",
      basePhonetic: "o",
      type: "horn",
      symbol: "ʼ",
      itemName: "chiếc râu kem dâu",
      d: "M 204 106 C 228 104, 232 132, 206 142",
      anchor: [216, 122]
    },
    uw: {
      baseId: "u",
      baseChar: "u",
      basePhonetic: "u",
      type: "horn",
      symbol: "ʼ",
      itemName: "chiếc râu kem dâu",
      d: "M 200 106 C 226 104, 228 132, 202 142",
      anchor: [214, 122]
    },
    dd: {
      baseId: "d",
      baseChar: "d",
      basePhonetic: "dờ",
      type: "bar",
      symbol: "–",
      itemName: "thanh kẹo ngang",
      d: "M 166 86 L 232 86",
      anchor: [199, 86]
    }
  };

  // Bảng 29 chữ cái Tiếng Việt sạch (12 nguyên âm không dấu thanh trên chữ đích + 17 phụ âm đơn không bẫy ghép chữ)
  const RAW_ALPHABET_29 = [
    // 12 Nguyên âm sạch
    { id: "a", lower: "a", upper: "A", phonetic: "a", spokenName: "a", word: "quả na", wordHtml: "quả n<span class='bk-hl'>a</span>", category: "vowel", frostingColor: "#FF8FAB" },
    { id: "aw", lower: "ă", upper: "Ă", phonetic: "á", spokenName: "á", word: "mặt trăng", wordHtml: "mặt tr<span class='bk-hl'>ă</span>ng", category: "vowel", frostingColor: "#FFB703" },
    { id: "aa", lower: "â", upper: "Â", phonetic: "ớ", spokenName: "ớ", word: "đám mây", wordHtml: "đám m<span class='bk-hl'>â</span>y", category: "vowel", frostingColor: "#A78BFA" },
    { id: "e", lower: "e", upper: "E", phonetic: "e", spokenName: "e", word: "que kem", wordHtml: "qu<span class='bk-hl'>e</span> k<span class='bk-hl'>e</span>m", category: "vowel", frostingColor: "#FB7185" },
    { id: "ee", lower: "ê", upper: "Ê", phonetic: "ê", spokenName: "ê", word: "quả lê", wordHtml: "quả l<span class='bk-hl'>ê</span>", category: "vowel", frostingColor: "#4ADE80" },
    { id: "i", lower: "i", upper: "I", phonetic: "i", spokenName: "i", word: "quả tim", wordHtml: "quả t<span class='bk-hl'>i</span>m", category: "vowel", frostingColor: "#F43F5E" },
    { id: "o", lower: "o", upper: "O", phonetic: "o", spokenName: "o", word: "chùm nho", wordHtml: "chùm nh<span class='bk-hl'>o</span>", category: "vowel", frostingColor: "#C084FC" },
    { id: "oo", lower: "ô", upper: "Ô", phonetic: "ô", spokenName: "ô", word: "cái ô", wordHtml: "cái <span class='bk-hl'>ô</span>", category: "vowel", frostingColor: "#60A5FA" },
    { id: "ow", lower: "ơ", upper: "Ơ", phonetic: "ơ", spokenName: "ơ", word: "quả mơ", wordHtml: "quả m<span class='bk-hl'>ơ</span>", category: "vowel", frostingColor: "#FBBF24" },
    { id: "u", lower: "u", upper: "U", phonetic: "u", spokenName: "u", word: "su su", wordHtml: "s<span class='bk-hl'>u</span> s<span class='bk-hl'>u</span>", category: "vowel", frostingColor: "#34D399" },
    { id: "uw", lower: "ư", upper: "Ư", phonetic: "ư", spokenName: "ư", word: "sư tử", wordHtml: "s<span class='bk-hl'>ư</span> tử", category: "vowel", frostingColor: "#FB923C" },
    { id: "y", lower: "y", upper: "Y", phonetic: "i", spokenName: "y dài", word: "hoa ly", wordHtml: "hoa l<span class='bk-hl'>y</span>", category: "vowel", frostingColor: "#F472B6" },

    // 17 Phụ âm đầu đơn sạch
    { id: "b", lower: "b", upper: "B", phonetic: "bờ", spokenName: "bờ", word: "búp bê", wordHtml: "<span class='bk-hl'>b</span>úp <span class='bk-hl'>b</span>ê", category: "consonant", frostingColor: "#F472B6" },
    { id: "c", lower: "c", upper: "C", phonetic: "cờ", spokenName: "cờ", word: "quả cam", wordHtml: "quả <span class='bk-hl'>c</span>am", category: "consonant", frostingColor: "#FB923C" },
    { id: "d", lower: "d", upper: "D", phonetic: "dờ", spokenName: "dờ", word: "quả dâu", wordHtml: "quả <span class='bk-hl'>d</span>âu", category: "consonant", frostingColor: "#FB7185" },
    { id: "dd", lower: "đ", upper: "Đ", phonetic: "đờ", spokenName: "đờ", word: "đèn lồng", wordHtml: "<span class='bk-hl'>đ</span>èn lồng", category: "consonant", frostingColor: "#F87171" },
    { id: "g", lower: "g", upper: "G", phonetic: "gờ", spokenName: "gờ", word: "gấu bông", wordHtml: "<span class='bk-hl'>g</span>ấu bông", category: "consonant", frostingColor: "#D97706" },
    { id: "h", lower: "h", upper: "H", phonetic: "hờ", spokenName: "hờ", word: "bông hoa", wordHtml: "bông <span class='bk-hl'>h</span>oa", category: "consonant", frostingColor: "#EC4899" },
    { id: "k", lower: "k", upper: "K", phonetic: "ca", spokenName: "ca", word: "cái kẹo", wordHtml: "cái <span class='bk-hl'>k</span>ẹo", category: "consonant", frostingColor: "#A855F7" },
    { id: "l", lower: "l", upper: "L", phonetic: "lờ", spokenName: "lờ", word: "lâu đài", wordHtml: "<span class='bk-hl'>l</span>âu đài", category: "consonant", frostingColor: "#818CF8" },
    { id: "m", lower: "m", upper: "M", phonetic: "mờ", spokenName: "mờ", word: "con mèo", wordHtml: "con <span class='bk-hl'>m</span>èo", category: "consonant", frostingColor: "#F472B6" },
    { id: "n", lower: "n", upper: "N", phonetic: "nờ", spokenName: "nờ", word: "cái nơ", wordHtml: "cái <span class='bk-hl'>n</span>ơ", category: "consonant", frostingColor: "#FB7185" },
    { id: "p", lower: "p", upper: "P", phonetic: "pờ", spokenName: "pờ", word: "đèn pin", wordHtml: "đèn <span class='bk-hl'>p</span>in", category: "consonant", frostingColor: "#38BDF8" },
    { id: "q", lower: "q", upper: "Q", phonetic: "cu", spokenName: "cu", word: "hộp quà", wordHtml: "hộp <span class='bk-hl'>q</span>uà", category: "consonant", frostingColor: "#F43F5E" },
    { id: "r", lower: "r", upper: "R", phonetic: "rờ", spokenName: "rờ", word: "con rùa", wordHtml: "con <span class='bk-hl'>r</span>ùa", category: "consonant", frostingColor: "#34D399" },
    { id: "s", lower: "s", upper: "S", phonetic: "sờ", spokenName: "sờ", word: "ngôi sao", wordHtml: "ngôi <span class='bk-hl'>s</span>ao", category: "consonant", frostingColor: "#FACC15" },
    { id: "t", lower: "t", upper: "T", phonetic: "tờ", spokenName: "tờ", word: "quả táo", wordHtml: "quả <span class='bk-hl'>t</span>áo", category: "consonant", frostingColor: "#EF4444" },
    { id: "v", lower: "v", upper: "V", phonetic: "vờ", spokenName: "vờ", word: "vương miện", wordHtml: "<span class='bk-hl'>v</span>ương miện", category: "consonant", frostingColor: "#FBBF24" },
    { id: "x", lower: "x", upper: "X", phonetic: "xờ", spokenName: "xờ", word: "kem xoài", wordHtml: "kem <span class='bk-hl'>x</span>oài", category: "consonant", frostingColor: "#F59E0B" }
  ];

  // Cặp chữ anh em dễ nhầm để luyện phân biệt tinh tế khi bé đã gặp >= 2 lần
  const SIBLING_CONFUSABLES = {
    o: ["oo", "ow", "c"],
    oo: ["o", "ow", "aa"],
    ow: ["o", "oo", "uw"],
    a: ["aw", "aa", "o"],
    aw: ["a", "aa", "oo"],
    aa: ["a", "aw", "ee"],
    e: ["ee", "c", "o"],
    ee: ["e", "aa", "oo"],
    i: ["t", "l", "y"],
    u: ["uw", "n", "y"],
    uw: ["u", "ow", "n"],
    y: ["i", "u", "g"],
    b: ["d", "dd", "p"],
    d: ["b", "dd", "q"],
    dd: ["d", "b", "t"],
    c: ["o", "e", "x"],
    g: ["q", "a", "y"],
    h: ["b", "n", "k"],
    k: ["h", "l", "x"],
    l: ["i", "t", "b"],
    m: ["n", "u", "h"],
    n: ["m", "u", "h"],
    p: ["b", "q", "d"],
    q: ["p", "g", "d"],
    r: ["n", "v", "s"],
    s: ["x", "c", "r"],
    t: ["i", "l", "dd"],
    v: ["u", "y", "x"],
    x: ["s", "k", "v"]
  };

  // Nhóm chữ khác hẳn hình dáng cho lần đầu bé làm quen
  const DISTINCT_CONTRASTS = {
    o: ["m", "t", "k"],
    oo: ["m", "l", "x"],
    ow: ["b", "k", "s"],
    a: ["l", "t", "m"],
    aw: ["h", "p", "s"],
    aa: ["b", "r", "x"],
    e: ["m", "t", "v"],
    ee: ["n", "k", "s"],
    i: ["o", "m", "c"],
    u: ["o", "t", "c"],
    uw: ["b", "c", "x"],
    y: ["o", "c", "m"],
    b: ["o", "m", "x"],
    c: ["m", "t", "l"],
    d: ["m", "s", "x"],
    dd: ["o", "m", "v"],
    g: ["t", "m", "x"],
    h: ["o", "c", "s"],
    k: ["o", "u", "c"],
    l: ["o", "m", "c"],
    m: ["o", "c", "t"],
    n: ["o", "c", "l"],
    p: ["o", "m", "x"],
    q: ["m", "t", "s"],
    r: ["o", "b", "g"],
    s: ["l", "m", "b"],
    t: ["o", "m", "c"],
    v: ["o", "b", "l"],
    x: ["o", "b", "l"]
  };

  const ALPHABET_29 = RAW_ALPHABET_29.map((item) => {
    const formula = DIACRITIC_FORMULAS[item.id] || null;
    const strokeKey = formula ? formula.baseId : item.id;
    const baseStrokes = BASE_STROKES[strokeKey];
    const guidePoints = [];
    baseStrokes.forEach((st) => {
      st.points.forEach((pt) => guidePoints.push([pt[0], pt[1]]));
    });
    return {
      ...item,
      diacritic: formula,
      baseStrokes,
      guidePoints,
      siblings: SIBLING_CONFUSABLES[item.id] || ["o", "m"],
      distinct: DISTINCT_CONTRASTS[item.id] || ["o", "m"]
    };
  });

  const BY_ID = {};
  const BY_CHAR = {};
  ALPHABET_29.forEach((l) => {
    BY_ID[l.id] = l;
    BY_CHAR[l.lower] = l;
  });

  // 5 Chặng Đảo Bánh Ngọt từ dễ đến khó (bao phủ trọn vẹn 29 chữ cái)
  const CANDY_ISLANDS = [
    {
      id: "island_1",
      order: 1,
      name: "Đảo Kem Tròn Xinh",
      icon: "🍦",
      bgTint: "#FFE4EC",
      accent: "#F472B6",
      letterIds: ["o", "oo", "ow", "a", "aw", "aa"]
    },
    {
      id: "island_2",
      order: 2,
      name: "Đảo Bánh Dâu Ngọt",
      icon: "🍓",
      bgTint: "#FFF8E7",
      accent: "#FB7185",
      letterIds: ["e", "ee", "i", "u", "uw", "c"]
    },
    {
      id: "island_3",
      order: 3,
      name: "Đảo Kẹo Bông Hồng",
      icon: "🍭",
      bgTint: "#C8F4DE",
      accent: "#10B981",
      letterIds: ["b", "d", "dd", "l", "h", "t"]
    },
    {
      id: "island_4",
      order: 4,
      name: "Đảo Sô-Cô-La Sữa",
      icon: "🧁",
      bgTint: "#E8D7FF",
      accent: "#8B5CF6",
      letterIds: ["m", "n", "g", "k", "p", "q"]
    },
    {
      id: "island_5",
      order: 5,
      name: "Đảo Cầu Vồng Pha Lê",
      icon: "🌈",
      bgTint: "#E0F2FE",
      accent: "#0EA5E9",
      letterIds: ["r", "s", "v", "x", "y"]
    }
  ];

  // Tách các chữ cái hợp lệ trong 29 chữ Tiếng Việt từ Tên của bé (giữ nguyên ă, â, ê, ô, ơ, ư, đ; chỉ bỏ 5 dấu thanh!)
  function extractVietnameseLettersFromName(childName) {
    const raw = String(childName || "").trim();
    if (!raw || raw.toLowerCase() === "con") return [];
    const strippedTones = raw
      .normalize("NFD")
      .replace(/[\u0300\u0301\u0303\u0309\u0323]/g, "")
      .normalize("NFC")
      .toLowerCase();

    const seen = new Set();
    const out = [];
    for (const ch of strippedTones) {
      if (BY_CHAR[ch] && !seen.has(BY_CHAR[ch].id)) {
        seen.add(BY_CHAR[ch].id);
        out.push(BY_CHAR[ch].id);
      }
    }
    return out;
  }

  function buildStagesForChild(childName) {
    const nameLetterIds = extractVietnameseLettersFromName(childName);
    const stages = [];
    if (nameLetterIds.length > 0) {
      stages.push({
        id: "stage_child_name",
        order: 0,
        isNameTray: true,
        name: `Khay Bánh Tên ${String(childName).trim()}`,
        icon: "👑",
        bgTint: "#FFD6E0",
        accent: "#EC4899",
        letterIds: nameLetterIds
      });
    }
    CANDY_ISLANDS.forEach((isl) => {
      stages.push({
        ...isl,
        isNameTray: false,
        letterIds: [...isl.letterIds]
      });
    });
    return stages;
  }

  // Bộ chọn 2 chữ nhiễu không bao giờ trùng nhau & không trùng chữ đích
  function generateDistractors(targetId, completedCountForLetter) {
    const target = BY_ID[targetId] || BY_ID.o;
    const useSiblings = Number(completedCountForLetter || 0) >= 2;
    const primaryPool = useSiblings ? target.siblings : target.distinct;
    const chosen = [];
    const used = new Set([target.id]);

    for (const cid of primaryPool) {
      if (BY_ID[cid] && !used.has(cid)) {
        used.add(cid);
        chosen.push(cid);
        if (chosen.length === 2) break;
      }
    }
    for (const l of ALPHABET_29) {
      if (chosen.length >= 2) break;
      if (!used.has(l.id)) {
        used.add(l.id);
        chosen.push(l.id);
      }
    }

    const trio = [target.id, chosen[0], chosen[1]];
    // Xáo trộn Fisher-Yates
    for (let i = trio.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = trio[i];
      trio[i] = trio[j];
      trio[j] = tmp;
    }
    return trio;
  }

  // 18 Món Tủ Đồ Váy Áo, Vương Miện, Đũa Phép & Đồ Trang Trí Tiệm Bánh Thỏ Kem
  const WARDROBE_ITEMS = [
    { id: "hat_crown", slot: "hat", name: "Vương Miện Công Chúa", color: "#FACC15", icon: "👑" },
    { id: "hat_cat_ears", slot: "hat", name: "Bờm Tai Mèo Hồng", color: "#F472B6", icon: "🐱" },
    { id: "hat_chef_pink", slot: "hat", name: "Mũ Bếp Trưởng Dâu Tây", color: "#FB7185", icon: "👩‍🍳" },
    { id: "hat_flower_wreath", slot: "hat", name: "Vòng Hoa Anh Đào", color: "#F9A8D4", icon: "🌸" },

    { id: "dress_strawberry", slot: "dress", name: "Váy Dâu Tây Kem Bơ", color: "#FB7185", icon: "🍓" },
    { id: "dress_lilac", slot: "dress", name: "Váy Công Chúa Khoai Môn", color: "#C084FC", icon: "👗" },
    { id: "dress_mint", slot: "dress", name: "Váy Bạc Hà Macaron", color: "#34D399", icon: "🍃" },
    { id: "dress_rainbow", slot: "dress", name: "Váy Xòe Cầu Vồng", color: "#60A5FA", icon: "🌈" },

    { id: "bow_polka", slot: "bow", name: "Nơ Chấm Bi Khổng Lồ", color: "#F43F5E", icon: "🎀" },
    { id: "bow_fairy_wings", slot: "bow", name: "Đôi Cánh Tiên Hồng", color: "#F9A8D4", icon: "🦋" },
    { id: "bow_heart_ribbon", slot: "bow", name: "Ruy-Băng Trái Tim", color: "#EC4899", icon: "💖" },

    { id: "wand_star", slot: "wand", name: "Đũa Phép Ngôi Sao", color: "#FBBF24", icon: "🪄" },
    { id: "wand_candy", slot: "wand", name: "Trượng Kẹo Xoắn Dâu", color: "#FB7185", icon: "🍭" },
    { id: "wand_moon", slot: "wand", name: "Đũa Phép Trăng Pha Lê", color: "#A78BFA", icon: "🌙" },

    { id: "decor_star_lantern", slot: "decor", name: "Đèn Lồng Ngôi Sao", color: "#FDE047", icon: "🏮" },
    { id: "decor_sunflower", slot: "decor", name: "Lọ Hoa Hướng Dương", color: "#F59E0B", icon: "🌻" },
    { id: "decor_tea_set", slot: "decor", name: "Bộ Ấm Trà Hoàng Gia", color: "#93C5FD", icon: "🫖" },
    { id: "decor_music_box", slot: "decor", name: "Hộp Nhạc Bánh Kem", color: "#E879F9", icon: "🎠" }
  ];

  // Hàm dựng <PrimaryLetterSVG /> chuẩn Tiểu học Việt Nam (chữ 'a' 1 tầng, 'g' 1 bụng)
  function renderPrimaryLetterSVG(letterId, opts = {}) {
    const letter = BY_ID[letterId] || BY_CHAR[letterId] || BY_ID.a;
    const width = opts.size || 140;
    const height = Math.round(width * (340 / 300));
    const strokeColor = opts.color || "#9D174D";
    const strokeWidth = opts.strokeWidth || 26;
    const showDiacritic = opts.showDiacritic !== false;
    const showGuides = Boolean(opts.showGuides);
    const showUpperPair = Boolean(opts.showUpperPair);

    const bodyMarkup = letter.baseStrokes
      .map((st) => {
        if (st.isDot) {
          return `<circle cx="${st.points[0][0]}" cy="${st.points[0][1]}" r="${Math.round(strokeWidth * 0.56)}" fill="${strokeColor}" />`;
        }
        return `<path d="${st.d}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`;
      })
      .join("");

    const diacriticMarkup =
      showDiacritic && letter.diacritic
        ? `<path class="bk-letter-diacritic" d="${letter.diacritic.d}" fill="none" stroke="${opts.diacriticColor || strokeColor}" stroke-width="${Math.round(strokeWidth * 0.86)}" stroke-linecap="round" stroke-linejoin="round" />`
        : "";

    const guidesMarkup = showGuides
      ? letter.guidePoints
          .map(
            (pt, idx) =>
              `<circle cx="${pt[0]}" cy="${pt[1]}" r="8" fill="#FFF8E7" stroke="#F472B6" stroke-width="3" data-guide-index="${idx}" />`
          )
          .join("")
      : "";

    const svgCore = `<svg class="primary-letter-svg ${opts.className || ""}" data-letter-id="${letter.id}" viewBox="0 0 300 340" width="${width}" height="${height}" aria-label="Chữ ${letter.lower}">
      ${opts.showLines ? `<line x1="28" y1="120" x2="272" y2="120" stroke="#FBCFE8" stroke-width="2" stroke-dasharray="6 6"/><line x1="28" y1="240" x2="272" y2="240" stroke="#F9A8D4" stroke-width="3"/>` : ""}
      ${bodyMarkup}
      ${diacriticMarkup}
      ${guidesMarkup}
    </svg>`;

    if (!showUpperPair) return svgCore;
    return `<span class="bk-upper-lower-pair" data-letter-pair="${letter.id}">
      <span class="bk-upper-glyph" style="color:${strokeColor};">${letter.upper}</span>
      ${svgCore}
    </span>`;
  }

  return {
    ALPHABET_29,
    BY_ID,
    BY_CHAR,
    DIACRITIC_FORMULAS,
    CANDY_ISLANDS,
    WARDROBE_ITEMS,
    extractVietnameseLettersFromName,
    buildStagesForChild,
    generateDistractors,
    renderPrimaryLetterSVG
  };
})();
