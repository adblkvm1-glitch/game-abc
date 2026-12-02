# SPEC_THO_KEM.md — Đặc Tả Gốc "Tiệm Bánh Ngọt Diệu Kỳ Của Thỏ Kem" (Tích Hợp Chung GAME_ABC)

## 1. Kiến trúc Kỹ thuật & Tích hợp Cùng Hệ Thống Chiến Binh Rồng Sấm
- **Tech Stack đồng nhất 100% với `GAME_ABC`**: Vanilla HTML5 + CSS3 Pastel (`css/bakery.css`) + Vanilla JS Modules (`js/bakery_*.js`, `js/tho_kem_rig.js`) + Inline SVG (Kawaii Vector) + Web Audio API Synthesizer + Bộ giọng đọc AI Tiếng Việt `.mp3` offline (`audio_bakery/`).
- **Lý do dùng Inline SVG cho Tiệm Bánh Thỏ Kem**:
  1. Tính chính xác tọa độ đường dẫn (`getTotalLength`, `getPointAtLength`) khi bé chạm/kéo bắt kem theo nét chữ.
  2. Dựng nhân vật **Thỏ Kem** thay váy nhiều lớp (`hat`, `dress`, `bow`, `wand`, `decor`), 3 khách thú và 29 icon món đồ sắc nét trên mọi màn hình iPad/PC.
  3. Vẽ chuẩn chữ tiểu học Việt Nam: chữ **`a` in thường một tầng** và chữ **`g` in thường một bụng** bo tròn mềm mại.
  4. Cho phép kịch bản kiểm thử Headless kiểm tra tự động từng phần tử tương tác qua `[data-interactive="true"]` và `data-testid`.
- **Tích hợp Giao diện Chung Bé Trai & Bé Gái**:
  - Đặt **Thẻ Tiệm Bánh Thỏ Kem (viền hồng dâu)** nằm ngay cạnh thẻ **Chiến Binh Rồng Sấm** ở hàng đầu tiên trên màn hình chính `#heroes-grid` (`index.html`), chuyển đổi tức thì (`0ms`) không tải lại trang.
  - Đại từ xưng hô mặc định: gọi bé là **"con"** thân thương, ấm áp (*"Con ơi..."*, *"Con giỏi quá!"*); nếu phụ huynh nhập tên riêng trong Góc Bố Mẹ thì tự động cá nhân hóa Khay Bánh Tên Bé.

## 2. Quy tắc Chống Treo (Headless Guardrails)
- Không phụ thuộc `npm`/`node_modules`, không bao giờ chạy server treo terminal vô tận.
- Mọi bước từ `b01` đến `b10` đều chạy kiểm tra tự động (`node --check js/*.js` + kịch bản kiểm thử Python/Headless) đạt `exit code 0` 100% trước khi `git add -A && git commit`.

## 3. Quy tắc UX Trẻ 4 Tuổi Bắt Buộc
- Khóa toàn bộ hành vi trình duyệt gây nhầm lẫn trong Tiệm Bánh: `user-select: none`, `touch-action: none`, chặn `contextmenu`, chặn kéo trang nảy (`overscroll-behavior: none`).
- Mọi nút/vùng bé chạm vào đánh dấu `data-interactive="true"` bắt buộc có kích thước thực tế **`>= 80x80px`**, khoảng cách giữa các lọ kẹo **`>= 32px`**.
- Hỗ trợ song song **Tap-or-Drag Hybrid**: chạm đơn 1 lần cũng tự bay/vẽ mượt tới đích y như kéo–thả.
- **Zero-Failure**: Không có âm báo sai chói tai; chạm nhầm chỉ nảy nhẹ kèm tiếng cười khúc khích và giới thiệu chữ vừa chạm.

## 4. Quy tắc Ngữ Âm 29 Chữ Cái Sạch (Không Bẫy Phụ Âm Ghép & Dấu Thanh)
- Đúng **29 chữ cái tiếng Việt** (loại bỏ `f, j, w, z`).
- **12 nguyên âm** (`a, ă, â, e, ê, i, o, ô, ơ, u, ư, y`): tiếng chứa nguyên âm đích **tuyệt đối không mang dấu thanh** (sắc, huyền, hỏi, ngã, nặng):
  - `a` (quả na), `ă` (mặt trăng), `â` (đám mây), `e` (que kem), `ê` (quả lê), `i` (quả tim), `o` (chùm nho), `ô` (cái ô), `ơ` (quả mơ), `u` (su su), `ư` (sư tử), `y` (hoa ly).
- **17 phụ âm đơn**: không lấy từ ghép phụ âm (`ch, gh, gi, kh, ng, nh, ph, th, tr`) làm từ đại diện cho chữ đơn:
  - `b` (búp bê), `c` (quả cam), `d` (quả dâu), `đ` (đèn lồng), `g` (gấu bông), `h` (bông hoa), `k` (cái kẹo), `l` (lâu đài), `m` (con mèo), `n` (cái nơ), `p` (đèn pin), `q` (hộp quà), `r` (con rùa), `s` (ngôi sao), `t` (quả táo), `v` (vương miện), `x` (kem xoài).
- **7 công thức biến hình chữ tiếng Việt**:
  - `ă` = `a` + trăng khuyết `˘`
  - `â` = `a` + nón `^`
  - `ê` = `e` + nón `^`
  - `ô` = `o` + nón `^`
  - `ơ` = `o` + râu kem `ʼ`
  - `ư` = `u` + râu kem `ʼ`
  - `đ` = `d` + thanh kẹo ngang `-`
