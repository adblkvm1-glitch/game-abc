// Bộ Đồ Họa Vector Kawaii Nhiều Lớp (Inline SVG) cho "Tiệm Bánh Ngọt Diệu Kỳ Của Thỏ Kem"
// Gồm:
// 1. <ThoKemCharacter />: 5 biểu cảm (idle, talking, cheering, hugging, sleepy) + 4 khe trang phục (hat, dress, bow, wand) + 4 đồ trang trí quầy
// 2. 3 Khách Thú Đáng Yêu: Mèo Bông, Gấu Dâu, Vịt Vàng (trạng thái đói gọi món & nhai bánh bắn tim hồng)
// 3. 29 Hình Minh Họa Từ Khóa Sạch (<VocabularyIcon />) nét dày to rõ + Chiếc Bánh Kem Tạo Hình sau khi ra lò
// 4. 4 Phụ Kiện Phép Thuật Chữ Tiếng Việt (Nón sô-cô-la ^, Trăng khuyết bơ ˘, Râu kem dâu ʼ, Thanh kẹo ngang –)

window.THO_KEM_RIG = (function () {
  const GUESTS = [
    { id: "meo_bong", name: "Mèo Bông", mainColor: "#FFE4EC", earInner: "#FB7185", cheek: "#FDA4AF" },
    { id: "gau_dau", name: "Gấu Dâu", mainColor: "#F9A8D4", earInner: "#EC4899", cheek: "#F43F5E" },
    { id: "vit_vang", name: "Vịt Vàng", mainColor: "#FDE047", earInner: "#FB923C", cheek: "#FCA5A5" }
  ];

  // ================= 1. PHỤ KIỆN TỦ ĐỒ & QUẦY BÁNH =================
  function renderHatLayer(hatId) {
    switch (hatId) {
      case "hat_crown":
        return `<g class="tk-hat-crown">
          <path d="M88 68 L96 40 L110 56 L120 34 L130 56 L144 40 L152 68 Z" fill="#FACC15" stroke="#B45309" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="120" cy="34" r="5" fill="#FB7185" stroke="#9D174D" stroke-width="2"/>
          <circle cx="96" cy="40" r="4" fill="#60A5FA"/>
          <circle cx="144" cy="40" r="4" fill="#60A5FA"/>
          <circle cx="120" cy="57" r="4.5" fill="#F43F5E"/>
        </g>`;
      case "hat_cat_ears":
        return `<g class="tk-hat-catears">
          <path d="M80 82 Q120 56 160 82" fill="none" stroke="#EC4899" stroke-width="6" stroke-linecap="round"/>
          <polygon points="82,78 90,50 106,68" fill="#F472B6" stroke="#9D174D" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="87,74 92,56 102,68" fill="#FFE4EC"/>
          <polygon points="158,78 150,50 134,68" fill="#F472B6" stroke="#9D174D" stroke-width="3" stroke-linejoin="round"/>
          <polygon points="153,74 148,56 138,68" fill="#FFE4EC"/>
        </g>`;
      case "hat_flower_wreath":
        return `<g class="tk-hat-wreath">
          <path d="M80 76 Q120 62 160 76" fill="none" stroke="#34D399" stroke-width="6" stroke-linecap="round"/>
          <circle cx="92" cy="72" r="9" fill="#F9A8D4" stroke="#BE185D" stroke-width="2.2"/>
          <circle cx="92" cy="72" r="3.5" fill="#FEF08A"/>
          <circle cx="120" cy="67" r="10" fill="#FB7185" stroke="#9D174D" stroke-width="2.2"/>
          <circle cx="120" cy="67" r="4" fill="#FEF08A"/>
          <circle cx="148" cy="72" r="9" fill="#C084FC" stroke="#6D28D9" stroke-width="2.2"/>
          <circle cx="148" cy="72" r="3.5" fill="#FEF08A"/>
        </g>`;
      case "hat_chef_pink":
      default:
        if (hatId === "hat_chef_pink") {
          return `<g class="tk-hat-chef">
            <path d="M88 68 C74 52, 86 32, 106 38 C114 26, 134 26, 140 38 C158 34, 166 54, 152 68 Z" fill="#FFE4EC" stroke="#BE185D" stroke-width="3.2"/>
            <rect x="88" y="62" width="64" height="12" rx="5" fill="#FB7185" stroke="#9D174D" stroke-width="2.8"/>
            <circle cx="120" cy="48" r="6" fill="#F43F5E"/>
            <path d="M117 41 L120 36 L123 41" stroke="#16A34A" stroke-width="2.5" fill="none"/>
          </g>`;
        }
        // Mũ đầu bếp trắng kem mặc định xinh xắn
        return `<g class="tk-hat-default">
          <path d="M92 68 C82 54, 92 38, 108 42 C116 32, 130 32, 136 42 C150 38, 158 54, 148 68 Z" fill="#FFFFFF" stroke="#F472B6" stroke-width="3"/>
          <rect x="92" y="63" width="56" height="9" rx="4" fill="#FFD6E0" stroke="#F472B6" stroke-width="2.5"/>
        </g>`;
    }
  }

  function renderDressLayer(dressId) {
    switch (dressId) {
      case "dress_strawberry":
        return `<g class="tk-dress">
          <path d="M88 158 L152 158 L174 234 Q120 248 66 234 Z" fill="#FB7185" stroke="#9D174D" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M68 228 Q86 242 104 228 Q120 242 136 228 Q154 242 172 228" fill="none" stroke="#FFF8E7" stroke-width="6" stroke-linecap="round"/>
          <path d="M98 160 Q120 176 142 160 L138 194 Q120 204 102 194 Z" fill="#FFF8E7" stroke="#F472B6" stroke-width="2.5"/>
          <circle cx="120" cy="180" r="8" fill="#F43F5E"/>
          <circle cx="96" cy="212" r="3" fill="#FFE4EC"/>
          <circle cx="144" cy="212" r="3" fill="#FFE4EC"/>
        </g>`;
      case "dress_lilac":
        return `<g class="tk-dress">
          <path d="M88 158 L152 158 L176 236 Q120 250 64 236 Z" fill="#C084FC" stroke="#6D28D9" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M84 196 Q120 212 156 196" fill="none" stroke="#FDE047" stroke-width="4"/>
          <path d="M66 230 Q94 246 120 230 Q146 246 174 230" fill="none" stroke="#F3E8FF" stroke-width="6" stroke-linecap="round"/>
          <polygon points="120,168 124,177 134,178 126,184 128,194 120,189 112,194 114,184 106,178 116,177" fill="#FDE047"/>
        </g>`;
      case "dress_mint":
        return `<g class="tk-dress">
          <path d="M88 158 L152 158 L172 234 Q120 246 68 234 Z" fill="#6EE7B7" stroke="#047857" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="102" cy="198" r="7" fill="#FFF8E7" stroke="#F472B6" stroke-width="2"/>
          <circle cx="120" cy="184" r="7" fill="#FFD6E0" stroke="#F472B6" stroke-width="2"/>
          <circle cx="138" cy="198" r="7" fill="#E8D7FF" stroke="#8B5CF6" stroke-width="2"/>
          <path d="M70 228 Q120 244 170 228" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
        </g>`;
      case "dress_rainbow":
        return `<g class="tk-dress">
          <path d="M88 158 L152 158 L178 236 Q120 250 62 236 Z" fill="#FFE4EC" stroke="#DB2777" stroke-width="3.5"/>
          <path d="M80 184 Q120 196 160 184" fill="none" stroke="#FB7185" stroke-width="7" stroke-linecap="round"/>
          <path d="M74 202 Q120 214 166 202" fill="none" stroke="#FACC15" stroke-width="7" stroke-linecap="round"/>
          <path d="M68 220 Q120 232 172 220" fill="none" stroke="#60A5FA" stroke-width="7" stroke-linecap="round"/>
        </g>`;
      default:
        // Tạp dề hồng kem bơ mặc định của Thỏ Kem
        return `<g class="tk-dress-default">
          <path d="M90 158 L150 158 L166 232 Q120 244 74 232 Z" fill="#FFD6E0" stroke="#EC4899" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M98 160 L142 160 L148 220 Q120 230 92 220 Z" fill="#FFF8E7" stroke="#F472B6" stroke-width="2.5"/>
          <path d="M114 188 C114 182, 120 182, 120 187 C120 182, 126 182, 126 188 C126 194, 120 198, 120 198 C120 198, 114 194, 114 188 Z" fill="#FB7185"/>
        </g>`;
    }
  }

  function renderBackWings(bowId) {
    if (bowId !== "bow_fairy_wings") return "";
    return `<g class="tk-fairy-wings">
      <path d="M92 174 C44 134, 34 192, 78 202 C48 214, 62 244, 94 216 Z" fill="#FBCFE8" fill-opacity="0.88" stroke="#EC4899" stroke-width="3"/>
      <path d="M148 174 C196 134, 206 192, 162 202 C192 214, 178 244, 146 216 Z" fill="#FBCFE8" fill-opacity="0.88" stroke="#EC4899" stroke-width="3"/>
    </g>`;
  }

  function renderFrontBow(bowId) {
    if (bowId === "bow_polka") {
      return `<g class="tk-bow-polka">
        <path d="M120 158 L98 146 L98 170 Z" fill="#F43F5E" stroke="#881337" stroke-width="2.5"/>
        <path d="M120 158 L142 146 L142 170 Z" fill="#F43F5E" stroke="#881337" stroke-width="2.5"/>
        <circle cx="105" cy="156" r="2.5" fill="#FFF"/>
        <circle cx="135" cy="156" r="2.5" fill="#FFF"/>
        <circle cx="120" cy="158" r="6" fill="#FFE4EC" stroke="#881337" stroke-width="2.5"/>
      </g>`;
    }
    if (bowId === "bow_heart_ribbon") {
      return `<g class="tk-bow-heart">
        <path d="M110 158 L100 178 M130 158 L140 178" stroke="#EC4899" stroke-width="5" stroke-linecap="round"/>
        <path d="M112 155 C112 148, 120 148, 120 154 C120 148, 128 148, 128 155 C128 162, 120 167, 120 167 C120 167, 112 162, 112 155 Z" fill="#F43F5E" stroke="#9D174D" stroke-width="2.2"/>
      </g>`;
    }
    return "";
  }

  function renderWandLayer(wandId) {
    if (!wandId) return "";
    if (wandId === "wand_star") {
      return `<g class="tk-wand" transform="translate(174, 152) rotate(16)">
        <line x1="0" y1="48" x2="0" y2="8" stroke="#F472B6" stroke-width="6" stroke-linecap="round"/>
        <polygon points="0,-10 5,-1 15,0 7,7 9,17 0,12 -9,17 -7,7 -15,0 -5,-1" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
      </g>`;
    }
    if (wandId === "wand_candy") {
      return `<g class="tk-wand" transform="translate(174, 152) rotate(16)">
        <line x1="0" y1="48" x2="0" y2="12" stroke="#FFF8E7" stroke-width="6" stroke-linecap="round"/>
        <circle cx="0" cy="4" r="13" fill="#FB7185" stroke="#9D174D" stroke-width="2.5"/>
        <path d="M-7 4 A7 7 0 0 1 7 4" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round"/>
      </g>`;
    }
    if (wandId === "wand_moon") {
      return `<g class="tk-wand" transform="translate(174, 152) rotate(16)">
        <line x1="0" y1="48" x2="0" y2="12" stroke="#C084FC" stroke-width="6" stroke-linecap="round"/>
        <path d="M6 -8 A13 13 0 1 0 6 16 A9 9 0 1 1 6 -8 Z" fill="#FDE047" stroke="#6D28D9" stroke-width="2.4"/>
      </g>`;
    }
    return "";
  }

  // ================= 2. NHÂN VẬT CHÍNH: THỎ KEM (5 TRẠNG THÁI) =================
  function renderThoKem(mood = "idle", equipped = {}, opts = {}) {
    const eq = equipped || {};
    const w = opts.width || 210;
    const h = Math.round(w * (280 / 240));
    const earLeftRot = mood === "sleepy" ? -24 : mood === "cheering" ? -12 : -6;
    const earRightRot = mood === "sleepy" ? 24 : mood === "cheering" ? 12 : 6;

    let eyesAndMouth = "";
    if (mood === "cheering") {
      eyesAndMouth = `
        <path d="M92 114 Q100 104 108 114" fill="none" stroke="#4A1D34" stroke-width="4" stroke-linecap="round"/>
        <path d="M132 114 Q140 104 148 114" fill="none" stroke="#4A1D34" stroke-width="4" stroke-linecap="round"/>
        <path d="M108 128 Q120 144 132 128 Z" fill="#FB7185" stroke="#4A1D34" stroke-width="3"/>
      `;
    } else if (mood === "sleepy") {
      eyesAndMouth = `
        <path d="M92 116 Q100 122 108 116" fill="none" stroke="#4A1D34" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M132 116 Q140 122 148 116" fill="none" stroke="#4A1D34" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="120" cy="133" r="6" fill="#FB7185" stroke="#4A1D34" stroke-width="2.8"/>
        <text x="166" y="76" font-size="22" font-weight="800" fill="#8B5CF6">Zzz</text>
      `;
    } else if (mood === "talking") {
      eyesAndMouth = `
        <circle cx="100" cy="114" r="7.5" fill="#3B0764"/>
        <circle cx="102.5" cy="111.5" r="2.6" fill="#FFF"/>
        <circle cx="140" cy="114" r="7.5" fill="#3B0764"/>
        <circle cx="142.5" cy="111.5" r="2.6" fill="#FFF"/>
        <ellipse class="tk-mouth-talk" cx="120" cy="133" rx="8" ry="7" fill="#FB7185" stroke="#4A1D34" stroke-width="2.8"/>
      `;
    } else {
      // idle hoặc hugging
      eyesAndMouth = `
        <g class="tk-eyes-blink">
          <circle cx="100" cy="114" r="7.5" fill="#3B0764"/>
          <circle cx="102.5" cy="111.5" r="2.6" fill="#FFF"/>
          <circle cx="140" cy="114" r="7.5" fill="#3B0764"/>
          <circle cx="142.5" cy="111.5" r="2.6" fill="#FFF"/>
        </g>
        <path d="M111 130 Q120 138 129 130" fill="none" stroke="#4A1D34" stroke-width="3.2" stroke-linecap="round"/>
      `;
    }

    let armsLayer = "";
    if (mood === "cheering") {
      armsLayer = `
        <ellipse cx="74" cy="156" rx="14" ry="22" transform="rotate(-36 74 156)" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>
        <ellipse cx="166" cy="156" rx="14" ry="22" transform="rotate(36 166 156)" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>
      `;
    } else if (mood === "hugging") {
      armsLayer = `
        <ellipse cx="94" cy="184" rx="18" ry="12" transform="rotate(20 94 184)" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>
        <ellipse cx="146" cy="184" rx="18" ry="12" transform="rotate(-20 146 184)" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>
        <path d="M108 176 C108 166, 120 166, 120 174 C120 166, 132 166, 132 176 C132 186, 120 194, 120 194 C120 194, 108 186, 108 176 Z" fill="#FB7185" stroke="#9D174D" stroke-width="2.5"/>
      `;
    } else {
      armsLayer = `
        <ellipse cx="76" cy="184" rx="13" ry="22" transform="rotate(18 76 184)" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>
        <ellipse class="tk-wave-arm" cx="164" cy="180" rx="13" ry="22" transform="rotate(-22 164 180)" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>
      `;
    }

    return `<svg class="tho-kem-svg tk-mood-${mood} ${opts.className || ""}" data-testid="tho-kem-character" data-mood="${mood}" viewBox="0 0 240 280" width="${w}" height="${h}">
      <ellipse cx="120" cy="262" rx="58" ry="10" fill="rgba(236, 72, 153, 0.14)"/>
      ${renderBackWings(eq.bow)}

      <!-- Đôi tai Thỏ Kem mềm mại -->
      <g class="tk-ear-left" transform="rotate(${earLeftRot} 98 76)">
        <ellipse cx="96" cy="40" rx="16" ry="38" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.5"/>
        <ellipse cx="96" cy="42" rx="8.5" ry="25" fill="#FFD6E0"/>
      </g>
      <g class="tk-ear-right" transform="rotate(${earRightRot} 142 76)">
        <ellipse cx="144" cy="40" rx="16" ry="38" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.5"/>
        <ellipse cx="144" cy="42" rx="8.5" ry="25" fill="#FFD6E0"/>
      </g>

      <!-- Chân nhỏ xinh -->
      <ellipse cx="100" cy="248" rx="16" ry="11" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>
      <ellipse cx="140" cy="248" rx="16" ry="11" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.2"/>

      <!-- Lớp Váy Áo -->
      ${renderDressLayer(eq.dress)}

      <!-- Đầu Thỏ Kem tròn bầu bĩnh -->
      <ellipse cx="120" cy="116" rx="50" ry="44" fill="#FFFDF9" stroke="#F472B6" stroke-width="3.6"/>
      <!-- Má hồng phấn -->
      <ellipse cx="84" cy="124" rx="10" ry="6" fill="#FBCFE8"/>
      <ellipse cx="156" cy="124" rx="10" ry="6" fill="#FBCFE8"/>
      <!-- Mũi hồng nhỏ -->
      <ellipse cx="120" cy="122" rx="4.5" ry="3.2" fill="#F472B6"/>

      ${eyesAndMouth}
      ${renderFrontBow(eq.bow)}
      ${armsLayer}
      ${renderWandLayer(eq.wand)}
      ${renderHatLayer(eq.hat)}
    </svg>`;
  }

  // ================= 3. BA KHÁCH HÀNG THÚ ĐÁNG YÊU =================
  function renderGuest(guestId = "meo_bong", mood = "hungry", opts = {}) {
    const g = GUESTS.find((x) => x.id === guestId) || GUESTS[0];
    const w = opts.width || 165;
    const h = Math.round(w * (210 / 180));

    let ears = "";
    let snout = "";
    if (g.id === "meo_bong") {
      ears = `
        <polygon points="48,68 56,28 82,52" fill="${g.mainColor}" stroke="#DB2777" stroke-width="3.4" stroke-linejoin="round"/>
        <polygon points="55,62 60,38 76,52" fill="${g.earInner}"/>
        <polygon points="132,68 124,28 98,52" fill="${g.mainColor}" stroke="#DB2777" stroke-width="3.4" stroke-linejoin="round"/>
        <polygon points="125,62 120,38 104,52" fill="${g.earInner}"/>
      `;
      snout = `
        <line x1="36" y1="98" x2="54" y2="100" stroke="#9D174D" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="36" y1="106" x2="54" y2="105" stroke="#9D174D" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="144" y1="98" x2="126" y2="100" stroke="#9D174D" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="144" y1="106" x2="126" y2="105" stroke="#9D174D" stroke-width="2.5" stroke-linecap="round"/>
      `;
    } else if (g.id === "gau_dau") {
      ears = `
        <circle cx="54" cy="48" r="18" fill="${g.mainColor}" stroke="#BE185D" stroke-width="3.4"/>
        <circle cx="54" cy="48" r="9" fill="${g.earInner}"/>
        <circle cx="126" cy="48" r="18" fill="${g.mainColor}" stroke="#BE185D" stroke-width="3.4"/>
        <circle cx="126" cy="48" r="9" fill="${g.earInner}"/>
      `;
      snout = `<ellipse cx="90" cy="104" rx="16" ry="12" fill="#FFF8E7"/>`;
    } else {
      // Vịt Vàng
      ears = `<path d="M84 38 Q90 22 98 36 Q106 26 100 42" fill="none" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>`;
      snout = `<ellipse cx="90" cy="102" rx="16" ry="8" fill="#FB923C" stroke="#9A3412" stroke-width="2.5"/>`;
    }

    const face =
      mood === "munching"
        ? `
          <path d="M66 86 Q73 78 80 86" fill="none" stroke="#3B0764" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M100 86 Q107 78 114 86" fill="none" stroke="#3B0764" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="90" cy="108" r="8" fill="#F43F5E"/>
          <path d="M36 42 C36 34, 46 34, 46 40 C46 34, 56 34, 56 42 C56 50, 46 56, 46 56 C46 56, 36 50, 36 42 Z" fill="#FB7185"/>
          <path d="M128 36 C128 28, 138 28, 138 34 C138 28, 148 28, 148 36 C148 44, 138 50, 138 50 C138 50, 128 44, 128 36 Z" fill="#F43F5E"/>
        `
        : `
          <circle cx="73" cy="86" r="6.8" fill="#3B0764"/>
          <circle cx="75" cy="84" r="2.3" fill="#FFF"/>
          <circle cx="107" cy="86" r="6.8" fill="#3B0764"/>
          <circle cx="109" cy="84" r="2.3" fill="#FFF"/>
          <path d="M82 108 Q90 116 98 108" fill="none" stroke="#881337" stroke-width="3" stroke-linecap="round"/>
        `;

    return `<svg class="bk-guest-svg bk-guest-${mood}" data-guest-id="${g.id}" viewBox="0 0 180 210" width="${w}" height="${h}">
      <ellipse cx="90" cy="196" rx="48" ry="8" fill="rgba(236, 72, 153, 0.14)"/>
      ${ears}
      <!-- Thân tròn mũm mĩm -->
      <ellipse cx="90" cy="154" rx="42" ry="38" fill="${g.mainColor}" stroke="#DB2777" stroke-width="3.4"/>
      <ellipse cx="90" cy="156" rx="26" ry="24" fill="#FFF8E7"/>
      <!-- Đầu -->
      <ellipse cx="90" cy="88" rx="46" ry="40" fill="${g.mainColor}" stroke="#DB2777" stroke-width="3.4"/>
      <ellipse cx="58" cy="96" rx="8" ry="5" fill="${g.cheek}"/>
      <ellipse cx="122" cy="96" rx="8" ry="5" fill="${g.cheek}"/>
      ${snout}
      ${face}
      <!-- Tay xoa bụng đói hoặc vỗ tay -->
      <ellipse cx="54" cy="152" rx="12" ry="18" transform="rotate(${mood === "munching" ? -32 : 24} 54 152)" fill="${g.mainColor}" stroke="#DB2777" stroke-width="3"/>
      <ellipse cx="126" cy="152" rx="12" ry="18" transform="rotate(${mood === "munching" ? 32 : -24} 126 152)" fill="${g.mainColor}" stroke="#DB2777" stroke-width="3"/>
    </svg>`;
  }

  // ================= 4. BỘ 29 HÌNH MINH HỌA TỪ KHÓA SẠCH (<VocabularyIcon />) =================
  const VOCAB_INNER_SVG = {
    // a - quả na
    a: `<circle cx="60" cy="66" r="34" fill="#86EFAC" stroke="#15803D" stroke-width="4"/>
        <path d="M40 54 Q50 46 60 54 Q70 46 80 54 M36 68 Q48 60 60 68 Q72 60 84 68 M42 82 Q52 74 60 82 Q68 74 78 82" fill="none" stroke="#15803D" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M60 32 L60 18 M60 24 Q76 16 78 28 Q66 32 60 24 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>`,
    // ă - mặt trăng
    aw: `<path d="M74 22 A38 38 0 1 0 92 86 A28 28 0 1 1 74 22 Z" fill="#FDE047" stroke="#CA8A04" stroke-width="4" stroke-linejoin="round"/>
         <circle cx="52" cy="58" r="3" fill="#CA8A04"/><path d="M50 68 Q56 73 62 68" fill="none" stroke="#CA8A04" stroke-width="3" stroke-linecap="round"/>`,
    // â - đám mây
    aa: `<path d="M32 82 C16 82, 14 60, 28 56 C30 36, 54 30, 66 44 C78 34, 98 42, 96 58 C108 62, 106 82, 90 82 Z" fill="#E0F2FE" stroke="#0284C7" stroke-width="4" stroke-linejoin="round"/>
         <circle cx="50" cy="62" r="3.2" fill="#0F172A"/><circle cx="72" cy="62" r="3.2" fill="#0F172A"/>
         <path d="M56 70 Q61 75 66 70" fill="none" stroke="#EC4899" stroke-width="3" stroke-linecap="round"/>`,
    // e - que kem
    e: `<rect x="53" y="76" width="14" height="28" rx="6" fill="#FCD34D" stroke="#B45309" stroke-width="3.5"/>
        <path d="M36 48 A24 24 0 0 1 84 48 L84 78 L36 78 Z" fill="#FB7185" stroke="#9D174D" stroke-width="4" stroke-linejoin="round"/>
        <path d="M36 48 A24 24 0 0 1 84 48 Q74 58 66 50 Q60 60 52 50 Q44 58 36 48 Z" fill="#FFF8E7" stroke="#9D174D" stroke-width="3"/>`,
    // ê - quả lê
    ee: `<path d="M60 26 C48 26, 46 44, 40 56 C30 72, 38 96, 60 96 C82 96, 90 72, 80 56 C74 44, 72 26, 60 26 Z" fill="#BEF264" stroke="#4D7C0F" stroke-width="4"/>
         <path d="M60 26 L62 14 M62 18 Q76 12 76 24 Z" fill="#4ADE80" stroke="#3F6212" stroke-width="3.2" stroke-linecap="round"/>`,
    // i - quả tim
    i: `<path d="M60 94 C60 94, 22 70, 22 44 C22 28, 38 22, 50 32 C56 37, 60 42, 60 42 C60 42, 64 37, 70 32 C82 22, 98 28, 98 44 C98 70, 60 94, 60 94 Z" fill="#FB7185" stroke="#BE185D" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="42" cy="42" r="5" fill="rgba(255,255,255,0.6)"/>`,
    // o - chùm nho
    o: `<path d="M60 28 L60 16 M60 22 Q74 14 76 26 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3.4" stroke-linecap="round"/>
        <circle cx="46" cy="44" r="12" fill="#C084FC" stroke="#6D28D9" stroke-width="3.4"/>
        <circle cx="60" cy="44" r="12" fill="#A855F7" stroke="#6D28D9" stroke-width="3.4"/>
        <circle cx="74" cy="44" r="12" fill="#C084FC" stroke="#6D28D9" stroke-width="3.4"/>
        <circle cx="52" cy="64" r="12" fill="#A855F7" stroke="#6D28D9" stroke-width="3.4"/>
        <circle cx="68" cy="64" r="12" fill="#C084FC" stroke="#6D28D9" stroke-width="3.4"/>
        <circle cx="60" cy="84" r="12" fill="#A855F7" stroke="#6D28D9" stroke-width="3.4"/>`,
    // ô - cái ô
    oo: `<path d="M60 22 L60 88 C60 96, 48 96, 48 88" fill="none" stroke="#9D174D" stroke-width="5" stroke-linecap="round"/>
         <path d="M20 58 C24 30, 96 30, 100 58 Q84 50 72 58 Q60 50 48 58 Q36 50 20 58 Z" fill="#60A5FA" stroke="#1D4ED8" stroke-width="4" stroke-linejoin="round"/>`,
    // ơ - quả mơ
    ow: `<circle cx="60" cy="64" r="30" fill="#FBBF24" stroke="#B45309" stroke-width="4"/>
         <path d="M60 36 Q72 62 60 92" fill="none" stroke="#D97706" stroke-width="3" stroke-linecap="round"/>
         <path d="M60 34 L62 20 M62 24 Q78 16 78 30 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3.4" stroke-linecap="round"/>`,
    // u - su su
    u: `<path d="M60 24 C46 24, 42 44, 36 58 C28 76, 40 96, 60 94 C80 96, 92 76, 84 58 C78 44, 74 24, 60 24 Z" fill="#86EFAC" stroke="#15803D" stroke-width="4"/>
        <path d="M48 76 Q60 84 72 76" fill="none" stroke="#15803D" stroke-width="3" stroke-linecap="round"/>`,
    // ư - sư tử
    uw: `<circle cx="60" cy="62" r="36" fill="#F97316" stroke="#9A3412" stroke-width="4" stroke-dasharray="12 4"/>
         <circle cx="42" cy="40" r="9" fill="#FDBA74" stroke="#9A3412" stroke-width="3"/>
         <circle cx="78" cy="40" r="9" fill="#FDBA74" stroke="#9A3412" stroke-width="3"/>
         <circle cx="60" cy="62" r="25" fill="#FDE047" stroke="#9A3412" stroke-width="3.4"/>
         <circle cx="52" cy="58" r="3.5" fill="#0F172A"/><circle cx="68" cy="58" r="3.5" fill="#0F172A"/>
         <polygon points="56,66 64,66 60,72" fill="#9A3412"/>`,
    // y - hoa ly
    y: `<path d="M60 98 L60 60" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/>
        <path d="M60 66 C34 58, 26 34, 44 26 C54 32, 58 48, 60 66 Z" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.5"/>
        <path d="M60 66 C86 58, 94 34, 76 26 C66 32, 62 48, 60 66 Z" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.5"/>
        <path d="M60 66 C46 42, 48 18, 60 16 C72 18, 74 42, 60 66 Z" fill="#FB7185" stroke="#BE185D" stroke-width="3.5"/>`,
    // b - búp bê
    b: `<circle cx="38" cy="46" r="10" fill="#92400E"/><circle cx="82" cy="46" r="10" fill="#92400E"/>
        <path d="M44 68 L76 68 L86 98 L34 98 Z" fill="#F472B6" stroke="#9D174D" stroke-width="3.6" stroke-linejoin="round"/>
        <circle cx="60" cy="48" r="20" fill="#FFEDD5" stroke="#9A3412" stroke-width="3.4"/>
        <path d="M40 44 Q60 28 80 44" fill="#92400E"/>
        <circle cx="53" cy="50" r="3" fill="#0F172A"/><circle cx="67" cy="50" r="3" fill="#0F172A"/>
        <path d="M55 58 Q60 62 65 58" fill="none" stroke="#E11D48" stroke-width="2.6" stroke-linecap="round"/>`,
    // c - quả cam
    c: `<circle cx="60" cy="64" r="32" fill="#FB923C" stroke="#C2410C" stroke-width="4"/>
        <circle cx="72" cy="52" r="3" fill="#FED7AA"/><circle cx="78" cy="62" r="2.5" fill="#FED7AA"/>
        <path d="M60 32 L60 18 M60 24 Q78 16 78 30 Q66 32 60 24 Z" fill="#22C55E" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>`,
    // d - quả dâu
    d: `<path d="M60 94 C36 86, 26 56, 36 40 C44 28, 76 28, 84 40 C94 56, 84 86, 60 94 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="4"/>
        <path d="M42 34 L60 42 L78 34 L66 24 L54 24 Z" fill="#22C55E" stroke="#15803D" stroke-width="3.2" stroke-linejoin="round"/>
        <circle cx="48" cy="56" r="2.5" fill="#FEF08A"/><circle cx="72" cy="56" r="2.5" fill="#FEF08A"/><circle cx="60" cy="68" r="2.5" fill="#FEF08A"/><circle cx="52" cy="78" r="2.5" fill="#FEF08A"/><circle cx="68" cy="78" r="2.5" fill="#FEF08A"/>`,
    // đ - đèn lồng
    dd: `<line x1="60" y1="14" x2="60" y2="28" stroke="#B45309" stroke-width="4"/>
         <ellipse cx="60" cy="58" rx="34" ry="28" fill="#FB7185" stroke="#9F1239" stroke-width="4"/>
         <ellipse cx="60" cy="58" rx="18" ry="28" fill="none" stroke="#FDE047" stroke-width="3"/>
         <rect x="46" y="26" width="28" height="8" rx="3" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
         <rect x="46" y="84" width="28" height="8" rx="3" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>
         <line x1="56" y1="92" x2="54" y2="106" stroke="#EF4444" stroke-width="3"/><line x1="64" y1="92" x2="66" y2="106" stroke="#EF4444" stroke-width="3"/>`,
    // g - gấu bông
    g: `<circle cx="38" cy="36" r="12" fill="#D97706" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="82" cy="36" r="12" fill="#D97776" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="82" cy="36" r="12" fill="#D97706" stroke="#78350F" stroke-width="3.5"/>
        <ellipse cx="60" cy="84" rx="26" ry="20" fill="#F59E0B" stroke="#78350F" stroke-width="3.5"/>
        <circle cx="60" cy="54" r="24" fill="#F59E0B" stroke="#78350F" stroke-width="3.5"/>
        <ellipse cx="60" cy="60" rx="11" ry="8" fill="#FEF3C7"/>
        <circle cx="51" cy="50" r="3.2" fill="#0F172A"/><circle cx="69" cy="50" r="3.2" fill="#0F172A"/>
        <circle cx="60" cy="58" r="3.5" fill="#78350F"/>`,
    // h - bông hoa
    h: `<line x1="60" y1="68" x2="60" y2="102" stroke="#16A34A" stroke-width="5" stroke-linecap="round"/>
        <circle cx="60" cy="32" r="14" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.2"/>
        <circle cx="82" cy="48" r="14" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.2"/>
        <circle cx="74" cy="72" r="14" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.2"/>
        <circle cx="46" cy="72" r="14" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.2"/>
        <circle cx="38" cy="48" r="14" fill="#F9A8D4" stroke="#BE185D" stroke-width="3.2"/>
        <circle cx="60" cy="52" r="14" fill="#FDE047" stroke="#CA8A04" stroke-width="3.4"/>`,
    // k - cái kẹo
    k: `<polygon points="20,44 38,58 20,76" fill="#C084FC" stroke="#6D28D9" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="100,44 82,58 100,76" fill="#C084FC" stroke="#6D28D9" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="60" cy="60" r="24" fill="#F472B6" stroke="#9D174D" stroke-width="4"/>
        <path d="M48 60 A12 12 0 0 1 72 60 A6 6 0 0 1 60 60" fill="none" stroke="#FFF8E7" stroke-width="4" stroke-linecap="round"/>`,
    // l - lâu đài
    l: `<rect x="30" y="54" width="60" height="44" rx="4" fill="#FFE4EC" stroke="#BE185D" stroke-width="3.6"/>
        <rect x="44" y="34" width="32" height="24" fill="#F3E8FF" stroke="#7E22CE" stroke-width="3.4"/>
        <polygon points="40,34 60,14 80,34" fill="#F472B6" stroke="#9D174D" stroke-width="3.4" stroke-linejoin="round"/>
        <polygon points="26,54 38,38 50,54" fill="#C084FC" stroke="#6D28D9" stroke-width="3.2" stroke-linejoin="round"/>
        <polygon points="70,54 82,38 94,54" fill="#C084FC" stroke="#6D28D9" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M50 98 L50 76 A10 10 0 0 1 70 76 L70 98 Z" fill="#FACC15" stroke="#B45309" stroke-width="3"/>`,
    // m - con mèo
    m: `<polygon points="32,54 38,24 60,42" fill="#FFD6E0" stroke="#BE185D" stroke-width="3.6" stroke-linejoin="round"/>
        <polygon points="88,54 82,24 60,42" fill="#FFD6E0" stroke="#BE185D" stroke-width="3.6" stroke-linejoin="round"/>
        <ellipse cx="60" cy="66" rx="32" ry="28" fill="#FFF8E7" stroke="#BE185D" stroke-width="3.8"/>
        <circle cx="48" cy="62" r="4" fill="#0F172A"/><circle cx="72" cy="62" r="4" fill="#0F172A"/>
        <polygon points="57,70 63,70 60,75" fill="#FB7185"/>
        <line x1="22" y1="68" x2="38" y2="70" stroke="#9D174D" stroke-width="3" stroke-linecap="round"/>
        <line x1="98" y1="68" x2="82" y2="70" stroke="#9D174D" stroke-width="3" stroke-linecap="round"/>`,
    // n - cái nơ
    n: `<path d="M60 60 L24 36 C18 52, 18 68, 24 84 Z" fill="#FB7185" stroke="#9F1239" stroke-width="4" stroke-linejoin="round"/>
        <path d="M60 60 L96 36 C102 52, 102 68, 96 84 Z" fill="#FB7185" stroke="#9F1239" stroke-width="4" stroke-linejoin="round"/>
        <path d="M52 68 L40 98 M68 68 L80 98" stroke="#F43F5E" stroke-width="7" stroke-linecap="round"/>
        <circle cx="60" cy="60" r="11" fill="#FFE4EC" stroke="#9F1239" stroke-width="3.6"/>`,
    // p - đèn pin
    p: `<polygon points="74,46 106,32 106,88 74,74" fill="#FEF08A" opacity="0.85"/>
        <rect x="22" y="48" width="44" height="24" rx="6" fill="#38BDF8" stroke="#0369A1" stroke-width="3.8"/>
        <rect x="64" y="42" width="14" height="36" rx="4" fill="#FACC15" stroke="#B45309" stroke-width="3.6"/>
        <circle cx="44" cy="60" r="5" fill="#F43F5E"/>`,
    // q - hộp quà
    q: `<rect x="28" y="48" width="64" height="48" rx="6" fill="#FFE4EC" stroke="#BE185D" stroke-width="3.8"/>
        <rect x="24" y="38" width="72" height="14" rx="4" fill="#FB7185" stroke="#9F1239" stroke-width="3.6"/>
        <rect x="54" y="38" width="12" height="58" fill="#FACC15" stroke="#B45309" stroke-width="2.8"/>
        <path d="M60 38 C44 20, 34 32, 54 38 C74 32, 76 20, 60 38 Z" fill="#F43F5E" stroke="#9F1239" stroke-width="3.2"/>`,
    // r - con rùa
    r: `<circle cx="92" cy="66" r="13" fill="#86EFAC" stroke="#15803D" stroke-width="3.5"/>
        <circle cx="96" cy="63" r="3" fill="#0F172A"/>
        <ellipse cx="42" cy="86" rx="8" ry="6" fill="#86EFAC" stroke="#15803D" stroke-width="3"/>
        <ellipse cx="72" cy="86" rx="8" ry="6" fill="#86EFAC" stroke="#15803D" stroke-width="3"/>
        <path d="M24 76 A32 28 0 0 1 84 76 Z" fill="#34D399" stroke="#047857" stroke-width="4"/>
        <polygon points="46,56 62,56 68,68 40,68" fill="#A7F3D0" stroke="#047857" stroke-width="2.5"/>`,
    // s - ngôi sao
    s: `<polygon points="60,18 71,44 99,46 77,64 84,92 60,77 36,92 43,64 21,46 49,44" fill="#FDE047" stroke="#CA8A04" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="52" cy="56" r="3.4" fill="#0F172A"/><circle cx="68" cy="56" r="3.4" fill="#0F172A"/>
        <path d="M55 65 Q60 70 65 65" fill="none" stroke="#B45309" stroke-width="3" stroke-linecap="round"/>`,
    // t - quả táo
    t: `<path d="M60 36 C44 26, 24 40, 26 64 C28 86, 46 96, 60 90 C74 96, 92 86, 94 64 C96 40, 76 26, 60 36 Z" fill="#EF4444" stroke="#991B1B" stroke-width="4"/>
        <path d="M60 36 L62 18 M62 24 Q78 16 78 30 Z" fill="#4ADE80" stroke="#15803D" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="42" cy="54" rx="5" ry="9" fill="rgba(255,255,255,0.45)"/>`,
    // v - vương miện
    v: `<path d="M22 84 L30 36 L50 58 L60 28 L70 58 L90 36 L98 84 Z" fill="#FACC15" stroke="#B45309" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="60" cy="28" r="6" fill="#FB7185" stroke="#9D174D" stroke-width="2.5"/>
        <circle cx="30" cy="36" r="5" fill="#60A5FA"/><circle cx="90" cy="36" r="5" fill="#60A5FA"/>
        <circle cx="60" cy="68" r="6" fill="#F43F5E"/>`,
    // x - kem xoài
    x: `<path d="M36 62 L84 62 L74 96 L46 96 Z" fill="#FBCFE8" stroke="#BE185D" stroke-width="3.6" stroke-linejoin="round"/>
        <circle cx="48" cy="54" r="16" fill="#FACC15" stroke="#CA8A04" stroke-width="3.4"/>
        <circle cx="72" cy="54" r="16" fill="#FBBF24" stroke="#CA8A04" stroke-width="3.4"/>
        <circle cx="60" cy="38" r="17" fill="#FDE047" stroke="#CA8A04" stroke-width="3.6"/>
        <rect x="66" y="20" width="8" height="22" rx="3" transform="rotate(24 66 20)" fill="#F97316"/>`
  };

  function renderVocabIcon(letterId, opts = {}) {
    const size = opts.size || 96;
    const inner = VOCAB_INNER_SVG[letterId] || VOCAB_INNER_SVG.a;
    return `<svg class="bk-vocab-icon ${opts.className || ""}" data-vocab-icon="${letterId}" viewBox="0 0 120 120" width="${size}" height="${size}">
      ${inner}
    </svg>`;
  }

  // Chiếc bánh kem tạo hình thơm ngon vừa ra khỏi Lò Nướng Phép Thuật
  function renderShapedCake(letterId, opts = {}) {
    const size = opts.size || 170;
    const inner = VOCAB_INNER_SVG[letterId] || VOCAB_INNER_SVG.a;
    return `<svg class="bk-shaped-cake-svg ${opts.className || ""}" data-cake-letter="${letterId}" viewBox="0 0 180 180" width="${size}" height="${size}">
      <!-- Đĩa sứ hồng -->
      <ellipse cx="90" cy="156" rx="74" ry="16" fill="#FFE4EC" stroke="#F472B6" stroke-width="3.5"/>
      <!-- Cốt bánh kem bơ -->
      <rect x="34" y="102" width="112" height="48" rx="16" fill="#FFF8E7" stroke="#F472B6" stroke-width="3.6"/>
      <!-- Lớp kem dâu chảy mềm -->
      <path d="M34 114 C34 96, 146 96, 146 114 Q134 128 122 114 Q108 128 94 114 Q78 128 64 114 Q48 128 34 114 Z" fill="#FB7185" stroke="#BE185D" stroke-width="3"/>
      <!-- Topper hình từ khóa đặt trên đỉnh bánh -->
      <g transform="translate(42, 10) scale(0.8)">
        ${inner}
      </g>
    </svg>`;
  }

  // Phụ kiện phép thuật (110x110px) cho Pha 2b: Đội nón ^, Trăng khuyết ˘, Râu kem ʼ, Thanh kẹo –
  function renderDiacriticTokenSVG(type, size = 110) {
    let shape = "";
    if (type === "circumflex") {
      shape = `<path d="M24 76 L55 34 L86 76" fill="none" stroke="#78350F" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
               <path d="M28 74 L55 38 L82 74" fill="none" stroke="#D97706" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (type === "breve") {
      shape = `<path d="M24 44 C38 80, 72 80, 86 44" fill="none" stroke="#F59E0B" stroke-width="15" stroke-linecap="round"/>
               <path d="M28 46 C40 76, 70 76, 82 46" fill="none" stroke="#FEF08A" stroke-width="6" stroke-linecap="round"/>`;
    } else if (type === "horn") {
      shape = `<path d="M44 30 C78 28, 82 68, 46 82" fill="none" stroke="#EC4899" stroke-width="15" stroke-linecap="round"/>
               <path d="M46 32 C74 30, 76 66, 48 78" fill="none" stroke="#FFD6E0" stroke-width="6" stroke-linecap="round"/>`;
    } else {
      shape = `<line x1="22" y1="56" x2="88" y2="56" stroke="#F43F5E" stroke-width="16" stroke-linecap="round"/>
               <line x1="28" y1="56" x2="82" y2="56" stroke="#FFE4EC" stroke-width="5" stroke-dasharray="8 8" stroke-linecap="round"/>`;
    }
    return `<svg class="bk-diacritic-token-svg" viewBox="0 0 110 110" width="${size}" height="${size}">
      <circle cx="55" cy="55" r="50" fill="#FFF8E7" stroke="#F472B6" stroke-width="4"/>
      ${shape}
    </svg>`;
  }

  // Đồ trang trí bày trên quầy tiệm bánh
  function renderCounterDecor(decorId, size = 76) {
    if (!decorId) return "";
    let art = "";
    if (decorId === "decor_star_lantern") {
      art = `<line x1="40" y1="6" x2="40" y2="20" stroke="#B45309" stroke-width="3"/>
             <polygon points="40,16 49,34 68,36 54,50 58,68 40,58 22,68 26,50 12,36 31,34" fill="#FDE047" stroke="#CA8A04" stroke-width="3" stroke-linejoin="round"/>`;
    } else if (decorId === "decor_sunflower") {
      art = `<rect x="28" y="48" width="24" height="24" rx="5" fill="#F9A8D4" stroke="#BE185D" stroke-width="2.8"/>
             <line x1="40" y1="32" x2="40" y2="50" stroke="#16A34A" stroke-width="4"/>
             <circle cx="40" cy="28" r="16" fill="#FACC15" stroke="#CA8A04" stroke-width="3" stroke-dasharray="8 3"/>
             <circle cx="40" cy="28" r="8" fill="#78350F"/>`;
    } else if (decorId === "decor_tea_set") {
      art = `<ellipse cx="40" cy="48" rx="22" ry="16" fill="#BAE6FD" stroke="#0284C7" stroke-width="3"/>
             <path d="M62 42 C72 42, 72 56, 60 54" fill="none" stroke="#0284C7" stroke-width="3.5"/>
             <path d="M18 44 L8 36" stroke="#0284C7" stroke-width="4" stroke-linecap="round"/>
             <ellipse cx="40" cy="32" rx="12" ry="5" fill="#F472B6"/>`;
    } else if (decorId === "decor_music_box") {
      art = `<rect x="20" y="48" width="40" height="22" rx="5" fill="#E8D7FF" stroke="#7E22CE" stroke-width="3"/>
             <circle cx="40" cy="32" r="14" fill="#FFD6E0" stroke="#EC4899" stroke-width="3"/>
             <polygon points="40,18 44,28 54,28 46,34 48,44 40,38 32,44 34,34 26,28 36,28" fill="#FACC15"/>`;
    }
    return `<svg class="bk-counter-decor" data-decor="${decorId}" viewBox="0 0 80 80" width="${size}" height="${size}">${art}</svg>`;
  }

  return {
    GUESTS,
     VOCAB_KEYS: Object.keys(VOCAB_INNER_SVG),
    renderThoKem,
    renderGuest,
    renderVocabIcon,
    renderShapedCake,
    renderDiacriticTokenSVG,
    renderCounterDecor
  };
})();
