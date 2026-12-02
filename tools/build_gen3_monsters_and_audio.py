"""
Sinh toàn bộ tài nguyên âm thanh & dữ liệu thoại Thế Hệ 3 (m59..m87) cho GAME_ABC:
1. 29 Quái Vật Mới Thế Hệ 3 (m59..m87 -> nâng tổng số lên 87 Quái Vật = 29 màn × 3 biến thể!):
   - audio/boss3_intro_{lid}.mp3 (29 câu thách đấu giọng Nam trầm NamMinhNeural)
   - audio/boss3_ready_{lid}.mp3 (29 câu công nhận & khiêu chiến)
   - audio/boss3_crit_{lid}.mp3  (29 câu hô tuyệt chiêu Chưởng lực đặc trưng mới)
   - Xuất js/boss_dialogues.js hỗ trợ 3 biến thể mỗi màn + bộ chia bài ngẫu nhiên không lặp (Persistent Shuffle-Bag)!
2. Bộ lời hướng dẫn (_v3) & khen ngợi mới đa dạng cho bé Dũng 4 tuổi (Giọng Bắc chuẩn):
   - 29 x 5 = 145 file hướng dẫn biến thể 3: {lid}_intro_v3, {lid}_find_v3, {lid}_trace_v3, {lid}_speak_v3, defend_{lid}_v3
   - sys_praise_17..24 (tổng 24 câu khen!), sys_praise_voice_7..10 (tổng 10 câu!), trace_praise_7..10 (tổng 10 câu!)
   - defend_block_ok_5..7, defend_fail_4..5, trace_retry_3, catch_retry_3, speak_retry_3
   - sys_welcome_4..5, sit_monster_12..17
"""

import json
import os
import re
import subprocess
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
JS_DIALOGUES = os.path.join(ROOT_DIR, "js", "boss_dialogues.js")
os.makedirs(AUDIO_DIR, exist_ok=True)

# 29 Quái Vật Thế Hệ 3 (num 59..87, tương ứng 1-1 với thứ tự 29 màn của m01..m29 & m30..m58)
# (num, lid, display_char, tts_phonetic, monster_name,
#  intro_disp, intro_tts, ready_disp, ready_tts,
#  crit_skill_disp, crit_skill_tts, crit_color, crit_style)
GEN3_BOSSES_29 = [
    (
        59, "o", "o", "o", "Tướng Quân Nhân Sư Máy Vàng",
        "Gầm vang! Ta là Tướng Quân Nhân Sư Máy Vàng canh giữ kim tự tháp pha lê! Dũng muốn đi qua thì hãy giải câu đố chữ o ngay!",
        "Gầm vang! Ta là Tướng Quân Nhân Sư Máy Vàng canh giữ kim tự tháp pha lê! Dũng muốn đi qua thì hãy giải câu đố chữ o ngay!",
        "Ái chà! Trí tuệ của Dũng sáng rực như mặt trời, giải xong chữ o rồi! Tiến lên đây đọ quyền trượng với Nhân Sư ta!",
        "Ái chà! Trí tuệ của Dũng sáng rực như mặt trời, giải xong chữ o rồi! Tiến lên đây đọ quyền trượng với Nhân Sư ta!",
        "Hào Quang Quyền Trượng Nhân Sư", "Hào Quang Quyền Trượng Nhân Sư", "#38BDF8", "ankh_beam"
    ),
    (
        60, "oo", "ô", "ô", "Siêu Rô-bốt Đua Công Thức Đỏ",
        "Vù vù! Siêu Rô-bốt Đua Công Thức Đỏ ta lao nhanh nhất đường đua ánh sáng! Dũng có học kịp chữ ô để đua tài với ta không?",
        "Vù vù! Siêu Rô bốt Đua Công Thức Đỏ ta lao nhanh nhất đường đua ánh sáng! Dũng có học kịp chữ ô để đua tài với ta không?",
        "Quá tốc độ! Dũng đã cán đích bài học chữ ô nhanh như tia chớp! Nào, tiến lên đón bánh xe lửa của ta!",
        "Quá tốc độ! Dũng đã cán đích bài học chữ ô nhanh như tia chớp! Nào, tiến lên đón bánh xe lửa của ta!",
        "Bánh Xe Lửa Siêu Tốc Độ", "Bánh Xe Lửa Siêu Tốc Độ", "#EF4444", "turbo_wheel"
    ),
    (
        61, "ow", "ơ", "ơ", "Thủ Lĩnh Gô-lem Nam Châm Điện",
        "Xẹt xẹt! Thủ Lĩnh Gô-lem Nam Châm ta hút mọi sắt thép vào trạm từ trường! Dũng muốn mở lối đi thì chinh phục chữ ơ xem nào!",
        "Xẹt xẹt! Thủ Lĩnh Gô lem Nam Châm ta hút mọi sắt thép vào trạm từ trường! Dũng muốn mở lối đi thì chinh phục chữ ơ xem nào!",
        "Ồ! Năng lượng chữ ơ của Dũng mạnh hơn cả siêu nam châm rồi! Hãy lao vào đây đọ sức với Gô-lem ta!",
        "Ồ! Năng lượng chữ ơ của Dũng mạnh hơn cả siêu nam châm rồi! Hãy lao vào đây đọ sức với Gô lem ta!",
        "Sóng Từ Trường Siêu Nam Châm", "Sóng Từ Trường Siêu Nam Châm", "#2563EB", "magnet_wave"
    ),
    (
        62, "a", "a", "a", "Thủy Quái Cá Chuồn Phản Lực",
        "Vút bay! Thủy Quái Cá Chuồn Phản Lực ta phóng vọt trên mặt biển xanh! Dũng kia, hãy học thuộc chữ a trước khi so tốc độ nhé!",
        "Vút bay! Thủy Quái Cá Chuồn Phản Lực ta phóng vọt trên mặt biển xanh! Dũng kia, hãy học thuộc chữ a trước khi so tốc độ nhé!",
        "Tuyệt cú mèo! Dũng đã nắm trọn chữ a nhanh như ca nô siêu tốc! Tiến lên đây đấu với Cá Chuồn Phản Lực ta!",
        "Tuyệt cú mèo! Dũng đã nắm trọn chữ a nhanh như ca nô siêu tốc! Tiến lên đây đấu với Cá Chuồn Phản Lực ta!",
        "Ngư Lôi Sóng Bạc Phản Lực", "Ngư Lôi Sóng Bạc Phản Lực", "#06B6D4", "torpedo_jet"
    ),
    (
        63, "aw", "ă", "á", "Thỏ Máy Ánh Trăng Giáp Bạc",
        "Boong boong! Trên căn cứ mặt trăng lấp lánh, Thỏ Máy Giáp Bạc ta thách Dũng học được chữ ă có vầng trăng khuyết đấy!",
        "Boong boong! Trên căn cứ mặt trăng lấp lánh, Thỏ Máy Giáp Bạc ta thách Dũng học được chữ á có vầng trăng khuyết đấy!",
        "Hoan hô Dũng! Ngươi thuộc chữ ă tỏa sáng cả cung trăng rồi! Tiến lên xem ngươi đỡ nổi búa trăng của ta không!",
        "Hoan hô Dũng! Ngươi thuộc chữ á tỏa sáng cả cung trăng rồi! Tiến lên xem ngươi đỡ nổi búa trăng của ta không!",
        "Búa Thần Trăng Khuyết Ngân Hà", "Búa Thần Trăng Khuyết Ngân Hà", "#FACC15", "crescent_sand"
    ),
    (
        64, "aa", "â", "ớ", "Rô-bốt Khổng Lồ Cần Cẩu Vàng",
        "Rầm rầm! Rô-bốt Cần Cẩu Vàng ta đang nâng cả tòa tháp khổng lồ! Dũng muốn qua đại công trường thì phải học giỏi chữ â ngay!",
        "Rầm rầm! Rô bốt Cần Cẩu Vàng ta đang nâng cả tòa tháp khổng lồ! Dũng muốn qua đại công trường thì phải học giỏi chữ ớ ngay!",
        "Cừ khôi lắm! Dũng đã xây xong nền móng chữ â vững chắc rồi! Nào, tiến tới đọ sức mạnh với Cần Cẩu Vàng ta!",
        "Cừ khôi lắm! Dũng đã xây xong nền móng chữ ớ vững chắc rồi! Nào, tiến tới đọ sức mạnh với Cần Cẩu Vàng ta!",
        "Quả Cầu Thép Công Trình Đại Lực", "Quả Cầu Thép Công Trình Đại Lực", "#F59E0B", "wrecking_ball"
    ),
    (
        65, "c", "c", "cờ", "Tướng Quân Cánh Cụt Đế Vương",
        "Lạch bạch! Đừng thấy Cánh Cụt Đế Vương ta đáng yêu mà xem thường! Dũng phải thuộc làu chữ c mới bước qua cảng băng này được!",
        "Lạch bạch! Đừng thấy Cánh Cụt Đế Vương ta đáng yêu mà xem thường! Dũng phải thuộc làu chữ cờ mới bước qua cảng băng này được!",
        "Chà chà! Chiến binh Dũng giỏi chữ c quá ta! Hãy tiến lên đây so tài cùng cây đinh ba băng giá của ta nào!",
        "Chà chà! Chiến binh Dũng giỏi chữ cờ quá ta! Hãy tiến lên đây so tài cùng cây đinh ba băng giá của ta nào!",
        "Đinh Ba Băng Sơn Nam Cực", "Đinh Ba Băng Sơn Nam Cực", "#0EA5E9", "ice_shard"
    ),
    (
        66, "e", "e", "e", "Chiến Xa Rô-bốt Xe Lu Thép",
        "Ình ình! Chiến Xa Rô-bốt Xe Lu ta cán phẳng mọi chướng ngại trên đại lộ! Dũng kia, mau chinh phục chữ e để mở đường tiến lên!",
        "Ình ình! Chiến Xa Rô bốt Xe Lu ta cán phẳng mọi chướng ngại trên đại lộ! Dũng kia, mau chinh phục chữ e để mở đường tiến lên!",
        "Khá khen cho Dũng! Ngươi vượt qua chữ e mượt như đường cao tốc! Tiến lên thử sức với con lăn thép của ta!",
        "Khá khen cho Dũng! Ngươi vượt qua chữ e mượt như đường cao tốc! Tiến lên thử sức với con lăn thép của ta!",
        "Con Lăn Thép Chấn Động Mặt Đường", "Con Lăn Thép Chấn Động Mặt Đường", "#F97316", "wrecking_ball"
    ),
    (
        67, "ee", "ê", "ê", "Võ Sĩ Cáo Chín Đuôi Lửa Tím",
        "Hú vang! Giữa ngôi đền ngàn đèn lồng đỏ, Cáo Chín Đuôi Lửa Tím ta thách Dũng giải được phép thuật của chữ ê đấy!",
        "Hú vang! Giữa ngôi đền ngàn đèn lồng đỏ, Cáo Chín Đuôi Lửa Tím ta thách Dũng giải được phép thuật của chữ ê đấy!",
        "Tuyệt diệu! Dũng không hề bị ảo ảnh làm khó, thuộc ngay chữ ê rồi! Tiến lên đây đấu quạt lửa với ta!",
        "Tuyệt diệu! Dũng không hề bị ảo ảnh làm khó, thuộc ngay chữ ê rồi! Tiến lên đây đấu quạt lửa với ta!",
        "Ngọn Lửa Hồ Ly Chín Đuôi", "Ngọn Lửa Hồ Ly Chín Đuôi", "#D946EF", "solar_orb"
    ),
    (
        68, "i", "i", "i", "Kỵ Sĩ Cá Ngựa Thiết Giáp Vàng",
        "Phi nước đại! Kỵ Sĩ Cá Ngựa Vàng ta canh giữ cung điện ngọc trai! Dũng hãy học thuộc chữ i có chấm tròn như viên ngọc nhé!",
        "Phi nước đại! Kỵ Sĩ Cá Ngựa Vàng ta canh giữ cung điện ngọc trai! Dũng hãy học thuộc chữ i có chấm tròn như viên ngọc nhé!",
        "Sáng lấp lánh! Dũng đã thắp sáng viên ngọc chữ i thành công rồi! Tiến lên đọ thương ngọc trai với Cá Ngựa ta!",
        "Sáng lấp lánh! Dũng đã thắp sáng viên ngọc chữ i thành công rồi! Tiến lên đọ thương ngọc trai với Cá Ngựa ta!",
        "Ngọc Trai Xoáy Nước Đại Dương", "Ngọc Trai Xoáy Nước Đại Dương", "#38BDF8", "pearl_bubble"
    ),
    (
        69, "u", "u", "u", "Chúa Tể Lửa Hỏa Diệm Sơn",
        "Bùng cháy! Chúa Tể Hỏa Diệm Sơn ta rực lửa giữa lò luyện thép! Dũng hãy đội mũ cứu hỏa chữ u và chinh phục thử thách ngay!",
        "Bùng cháy! Chúa Tể Hỏa Diệm Sơn ta rực lửa giữa lò luyện thép! Dũng hãy đội mũ cứu hỏa chữ u và chinh phục thử thách ngay!",
        "Dũng cảm lắm! Dũng đã nắm vững sức mạnh chữ u rồi! Hãy xông lên dập tắt cơn lốc lửa của ta xem nào!",
        "Dũng cảm lắm! Dũng đã nắm vững sức mạnh chữ u rồi! Hãy xông lên dập tắt cơn lốc lửa của ta xem nào!",
        "Cơn Lốc Lửa Hỏa Diệm Sơn", "Cơn Lốc Lửa Hỏa Diệm Sơn", "#EA580C", "solar_orb"
    ),
    (
        70, "uw", "ư", "ư", "Khủng Long Cánh Thép Sấm Sét",
        "Quác vang trời! Khủng Long Cánh Thép ta chao lượn trên đỉnh núi bay! Dũng muốn lấy siêu trang bị thì học thuộc chữ ư ngay nhé!",
        "Quác vang trời! Khủng Long Cánh Thép ta chao lượn trên đỉnh núi bay! Dũng muốn lấy siêu trang bị thì học thuộc chữ ư ngay nhé!",
        "Nhanh như chớp! Dũng đã chinh phục chữ ư quá xuất sắc! Hãy tiến lên đón luồng gió siêu âm của ta đây!",
        "Nhanh như chớp! Dũng đã chinh phục chữ ư quá xuất sắc! Hãy tiến lên đón luồng gió siêu âm của ta đây!",
        "Đôi Cánh Siêu Âm Xé Gió", "Đôi Cánh Siêu Âm Xé Gió", "#06B6D4", "katana_wave"
    ),
    (
        71, "b", "b", "bờ", "Võ Sĩ Chuột Túi Đấm Bốc Lửa",
        "Bật nhảy! Võ Sĩ Chuột Túi Đấm Bốc ta đang giữ đai vô địch đấu trường! Dũng hãy học thuộc chữ b để bước lên sàn đấu nào!",
        "Bật nhảy! Võ Sĩ Chuột Túi Đấm Bốc ta đang giữ đai vô địch đấu trường! Dũng hãy học thuộc chữ bờ để bước lên sàn đấu nào!",
        "Đỉnh thật đấy! Dũng đã làm chủ chữ b gọn gàng như nhà vô địch! Tiến lên so găng lửa với Chuột Túi ta!",
        "Đỉnh thật đấy! Dũng đã làm chủ chữ bờ gọn gàng như nhà vô địch! Tiến lên so găng lửa với Chuột Túi ta!",
        "Cú Đấm Găng Lửa Vô Địch", "Cú Đấm Găng Lửa Vô Địch", "#EF4444", "magma_fist"
    ),
    (
        72, "d", "d", "dờ", "Chiến Thần Cá Kiếm Giáp Bạc",
        "Vút sắc bén! Dưới thành phố vòm kính đại dương, Chiến Thần Cá Kiếm ta thách Dũng chinh phục chữ d, chữ đầu tên Dũng đấy!",
        "Vút sắc bén! Dưới thành phố vòm kính đại dương, Chiến Thần Cá Kiếm ta thách Dũng chinh phục chữ dờ, chữ đầu tên Dũng đấy!",
        "Xứng danh siêu anh hùng Dũng! Ngươi học chữ d quá nhanh! Nào, tiến lên đọ mũi kiếm ánh bạc với ta!",
        "Xứng danh siêu anh hùng Dũng! Ngươi học chữ dờ quá nhanh! Nào, tiến lên đọ mũi kiếm ánh bạc với ta!",
        "Mũi Kiếm Xuyên Sóng Đại Dương", "Mũi Kiếm Xuyên Sóng Đại Dương", "#38BDF8", "lance"
    ),
    (
        73, "dd", "đ", "đờ", "Rồng Vàng Ánh Sáng Mặt Trời",
        "Rống vang chín tầng mây! Ta là Rồng Vàng Mặt Trời tối cao! Dũng hãy chinh phục chữ đ để đánh thức nguồn năng lượng rực rỡ nhất!",
        "Rống vang chín tầng mây! Ta là Rồng Vàng Mặt Trời tối cao! Dũng hãy chinh phục chữ đờ để đánh thức nguồn năng lượng rực rỡ nhất!",
        "Hào quang chói lọi! Dũng đã lĩnh hội trọn vẹn chữ đ rồi! Hãy tiến lên so tài cao thấp cùng Rồng Vàng Mặt Trời ta!",
        "Hào quang chói lọi! Dũng đã lĩnh hội trọn vẹn chữ đờ rồi! Hãy tiến lên so tài cao thấp cùng Rồng Vàng Mặt Trời ta!",
        "Hào Quang Rồng Mặt Trời Rực Rỡ", "Hào Quang Rồng Mặt Trời Rực Rỡ", "#F59E0B", "solar_orb"
    ),
    (
        74, "m", "m", "mờ", "Siêu Rô-bốt Máy Xúc Khổng Lồ",
        "Rầm rập! Siêu Rô-bốt Máy Xúc ta đang đào mỏ tinh thể ngoài hành tinh! Dũng muốn nhận kho báu thì học thuộc chữ m ngay đi!",
        "Rầm rập! Siêu Rô bốt Máy Xúc ta đang đào mỏ tinh thể ngoài hành tinh! Dũng muốn nhận kho báu thì học thuộc chữ mờ ngay đi!",
        "Mạnh mẽ quá Dũng ơi! Chữ m trong từ máy xúc đã thuộc về ngươi! Tiến lên xem khiên ngươi đỡ nổi gầu xúc thép không!",
        "Mạnh mẽ quá Dũng ơi! Chữ mờ trong từ máy xúc đã thuộc về ngươi! Tiến lên xem khiên ngươi đỡ nổi gầu xúc thép không!",
        "Gầu Xúc Thiên Thạch Năng Lượng", "Gầu Xúc Thiên Thạch Năng Lượng", "#F97316", "meteor"
    ),
    (
        75, "n", "n", "nờ", "Thần Hươu Sừng Sao Pha Lê",
        "Lấp lánh! Nơi thung lũng thác bạc ánh sao, Thần Hươu Pha Lê ta chỉ mở đường cho ai thuộc làu chữ n! Dũng thử sức nhé!",
        "Lấp lánh! Nơi thung lũng thác bạc ánh sao, Thần Hươu Pha Lê ta chỉ mở đường cho ai thuộc làu chữ nờ! Dũng thử sức nhé!",
        "Tuyệt đẹp! Ánh sáng chữ n của Dũng đã thắp sáng cả rừng sao! Hãy tiến lên giao đấu cùng Thần Hươu ta nào!",
        "Tuyệt đẹp! Ánh sáng chữ nờ của Dũng đã thắp sáng cả rừng sao! Hãy tiến lên giao đấu cùng Thần Hươu ta nào!",
        "Mũi Thương Ánh Sao Ngân Hà", "Mũi Thương Ánh Sao Ngân Hà", "#60A5FA", "star_nova"
    ),
    (
        76, "l", "l", "lờ", "Tướng Quân Hải Mã Băng Tuyết",
        "Ồm ồm! Tướng Quân Hải Mã Băng Tuyết ta đứng sừng sững nơi vịnh chiến thuyền! Dũng hãy học giỏi chữ l trước khi bước tới đây!",
        "Ồm ồm! Tướng Quân Hải Mã Băng Tuyết ta đứng sừng sững nơi vịnh chiến thuyền! Dũng hãy học giỏi chữ lờ trước khi bước tới đây!",
        "Ha ha! Dũng khí phách lắm, thuộc ngay chữ l cao thẳng tắp rồi! Tiến lên đây đỡ rìu băng khổng lồ của ta!",
        "Ha ha! Dũng khí phách lắm, thuộc ngay chữ lờ cao thẳng tắp rồi! Tiến lên đây đỡ rìu băng khổng lồ của ta!",
        "Rìu Băng Tuyết Đại Hàn", "Rìu Băng Tuyết Đại Hàn", "#38BDF8", "ice_shard"
    ),
    (
        77, "t", "t", "tờ", "Tư Lệnh Rô-bốt Tên Lửa Vũ Trụ",
        "Ba, hai, một, phóng! Tư Lệnh Rô-bốt Tên Lửa ta canh giữ bệ phóng vũ trụ! Dũng hãy nạp mật mã chữ t để khởi động trận chiến!",
        "Ba, hai, một, phóng! Tư Lệnh Rô bốt Tên Lửa ta canh giữ bệ phóng vũ trụ! Dũng hãy nạp mật mã chữ tờ để khởi động trận chiến!",
        "Tên lửa đã nạp đầy chữ t! Dũng thông minh xuất sắc lắm! Tiến lên bệ phóng quyết đấu với Rô-bốt Tên Lửa ta!",
        "Tên lửa đã nạp đầy chữ tờ! Dũng thông minh xuất sắc lắm! Tiến lên bệ phóng quyết đấu với Rô bốt Tên Lửa ta!",
        "Tên Lửa Siêu Thanh Bùng Nổ", "Tên Lửa Siêu Thanh Bùng Nổ", "#EF4444", "torpedo_jet"
    ),
    (
        78, "h", "h", "hờ", "Sói Máy Lửa Đỏ Siêu Tốc",
        "Gừ gừ! Trên cây cầu ánh sáng đỏ rực, Sói Máy Lửa Đỏ ta lao nhanh như gió lốc! Dũng học được chữ h thì ra đây tranh tài!",
        "Gừ gừ! Trên cây cầu ánh sáng đỏ rực, Sói Máy Lửa Đỏ ta lao nhanh như gió lốc! Dũng học được chữ hờ thì ra đây tranh tài!",
        "Nhanh nhạy lắm chiến binh Dũng! Ngươi đã thu phục chữ h rồi! Xông lên đón bộ vuốt lửa thần tốc của ta đây!",
        "Nhanh nhạy lắm chiến binh Dũng! Ngươi đã thu phục chữ hờ rồi! Xông lên đón bộ vuốt lửa thần tốc của ta đây!",
        "Móng Vuốt Sói Lửa Thần Tốc", "Móng Vuốt Sói Lửa Thần Tốc", "#F97316", "shadow_claw"
    ),
    (
        79, "v", "v", "vờ", "Khổng Lồ Rùa Thép Pháo Đài",
        "Ầm ầm! Khổng Lồ Rùa Thép ta mang cả pháo đài trên lưng! Dũng muốn phá lớp giáp đồng kiên cố này thì phải học chữ v ngay!",
        "Ầm ầm! Khổng Lồ Rùa Thép ta mang cả pháo đài trên lưng! Dũng muốn phá lớp giáp đồng kiên cố này thì phải học chữ vờ ngay!",
        "Đáng nể thật! Chữ v sắc nhọn của Dũng đã làm rung chuyển pháo đài rồi! Tiến lên đọ búa chiến với Rùa Thép ta!",
        "Đáng nể thật! Chữ vờ sắc nhọn của Dũng đã làm rung chuyển pháo đài rồi! Tiến lên đọ búa chiến với Rùa Thép ta!",
        "Đại Pháo Mai Rùa Chấn Thiên", "Đại Pháo Mai Rùa Chấn Thiên", "#F59E0B", "meteor"
    ),
    (
        80, "k", "k", "ca", "Hiệp Sĩ Càng Kéo Thép Đỏ",
        "Xoẹt xoẹt! Trước cổng lâu đài rồng, Hiệp Sĩ Càng Kéo Thép Đỏ ta giơ cao song kiếm chữ k! Dũng hãy học thuộc chữ k để giao đấu!",
        "Xoẹt xoẹt! Trước cổng lâu đài rồng, Hiệp Sĩ Càng Kéo Thép Đỏ ta giơ cao song kiếm chữ ca! Dũng hãy học thuộc chữ ca để giao đấu!",
        "Tuyệt kỹ song kiếm! Dũng đã thuộc làu chữ k trong từ cái kéo rồi! Tiến lên cầu lâu đài so kiếm với ta nào!",
        "Tuyệt kỹ song kiếm! Dũng đã thuộc làu chữ ca trong từ cái kéo rồi! Tiến lên cầu lâu đài so kiếm với ta nào!",
        "Song Kiếm Càng Kéo Ánh Sáng", "Song Kiếm Càng Kéo Ánh Sáng", "#EC4899", "katana_wave"
    ),
    (
        81, "g", "g", "gờ", "Vua Gấu Lửa Giáp Hoàng Kim",
        "Gầm vang núi rừng! Ta là Vua Gấu Giáp Hoàng Kim! Dũng ơi, chữ g cũng là chữ cuối trong tên Dũng đấy, mau chinh phục ngay nào!",
        "Gầm vang núi rừng! Ta là Vua Gấu Giáp Hoàng Kim! Dũng ơi, chữ gờ cũng là chữ cuối trong tên Dũng đấy, mau chinh phục ngay nào!",
        "Ha ha! Không hổ danh chiến binh mang tên Dũng, thuộc chữ g cực nhanh! Tiến lên đọ búa mặt trời với Vua Gấu ta!",
        "Ha ha! Không hổ danh chiến binh mang tên Dũng, thuộc chữ gờ cực nhanh! Tiến lên đọ búa mặt trời với Vua Gấu ta!",
        "Búa Thần Vua Gấu Hoàng Kim", "Búa Thần Vua Gấu Hoàng Kim", "#F59E0B", "magma_fist"
    ),
    (
        82, "p", "p", "pờ", "Rô-bốt Pha Lê Đèn Chiếu Sáng",
        "Chiếu sáng! Trong hang đá quý sâu thẳm, Rô-bốt Đèn Chiếu Sáng ta thắp lên tia sáng chữ p! Dũng có giải mã được chữ p không?",
        "Chiếu sáng! Trong hang đá quý sâu thẳm, Rô bốt Đèn Chiếu Sáng ta thắp lên tia sáng chữ pờ! Dũng có giải mã được chữ pờ không?",
        "Sáng rực rỡ! Đèn pin trí tuệ chữ p của Dũng đã bật sáng trưng rồi! Mau tiến tới đấu tia sáng lăng kính với ta!",
        "Sáng rực rỡ! Đèn pin trí tuệ chữ pờ của Dũng đã bật sáng trưng rồi! Mau tiến tới đấu tia sáng lăng kính với ta!",
        "Chùm Tia Đèn Pha Lăng Kính", "Chùm Tia Đèn Pha Lăng Kính", "#FACC15", "crystal_prism"
    ),
    (
        83, "q", "q", "cu", "Chiến Thần Trâu Thiết Giáp Cam",
        "Húc tung! Chiến Thần Trâu Thiết Giáp Cam ta trấn giữ hẻm núi hoàng hôn! Dũng muốn mở đường đi tiếp thì học thuộc chữ q ngay!",
        "Húc tung! Chiến Thần Trâu Thiết Giáp Cam ta trấn giữ hẻm núi hoàng hôn! Dũng muốn mở đường đi tiếp thì học thuộc chữ cu ngay!",
        "Mạnh phi thường! Dũng đã chinh phục xong chữ q nhanh gọn lẹ! Hãy tiến lên đón chùy lửa cam của ta đây!",
        "Mạnh phi thường! Dũng đã chinh phục xong chữ cu nhanh gọn lẹ! Hãy tiến lên đón chùy lửa cam của ta đây!",
        "Quả Cầu Cam Năng Lượng Mặt Trời", "Quả Cầu Cam Năng Lượng Mặt Trời", "#FB923C", "solar_orb"
    ),
    (
        84, "r", "r", "rờ", "Siêu Rô-bốt Hiệp Sĩ Ngân Hà",
        "Kích hoạt! Trên trạm không gian quỹ đạo, Siêu Rô-bốt Hiệp Sĩ Ngân Hà ta thách Dũng làm chủ chữ r trong từ rô-bốt đấy!",
        "Kích hoạt! Trên trạm không gian quỹ đạo, Siêu Rô bốt Hiệp Sĩ Ngân Hà ta thách Dũng làm chủ chữ rờ trong từ rô bốt đấy!",
        "Quá siêu đẳng! Dũng đã đồng bộ năng lượng chữ r thành công! Rút kiếm ánh sáng tiến lên giao chiến cùng ta!",
        "Quá siêu đẳng! Dũng đã đồng bộ năng lượng chữ rờ thành công! Rút kiếm ánh sáng tiến lên giao chiến cùng ta!",
        "Thanh Kiếm Ánh Sáng Siêu Rô-bốt", "Thanh Kiếm Ánh Sáng Siêu Rô bốt", "#3B82F6", "katana_wave"
    ),
    (
        85, "s", "s", "sờ", "Pháp Sư Sao Băng Vũ Trụ",
        "Lấp lánh ngàn sao! Trên đài quan sát thiên văn, Pháp Sư Sao Băng ta giữ bí mật chữ s! Dũng hãy thắp sáng ngôi sao chữ s nào!",
        "Lấp lánh ngàn sao! Trên đài quan sát thiên văn, Pháp Sư Sao Băng ta giữ bí mật chữ sờ! Dũng hãy thắp sáng ngôi sao chữ sờ nào!",
        "Chói sáng tuyệt vời! Ngôi sao chữ s của Dũng đã bay vút lên trời cao! Tiến lại đây so phép thuật sao băng với ta!",
        "Chói sáng tuyệt vời! Ngôi sao chữ sờ của Dũng đã bay vút lên trời cao! Tiến lại đây so phép thuật sao băng với ta!",
        "Mưa Sao Băng Ngũ Sắc Vũ Trụ", "Mưa Sao Băng Ngũ Sắc Vũ Trụ", "#FACC15", "star_nova"
    ),
    (
        86, "x", "x", "xờ", "Chiến Thần Rô-bốt Vòi Rồng Đỏ",
        "Ò í e! Chiến Thần Rô-bốt Vòi Rồng Đỏ ta gác quảng trường cứu hộ tối tân! Dũng mê xe cứu hỏa ơi, học ngay chữ x để so tài nhé!",
        "Ò í e! Chiến Thần Rô bốt Vòi Rồng Đỏ ta gác quảng trường cứu hộ tối tân! Dũng mê xe cứu hỏa ơi, học ngay chữ xờ để so tài nhé!",
        "Hoan hô đội trưởng Dũng! Ngươi thuộc làu chữ x trong từ xe cứu hỏa rồi! Tiến lên thử đỡ vòi rồng siêu áp lực của ta!",
        "Hoan hô đội trưởng Dũng! Ngươi thuộc làu chữ xờ trong từ xe cứu hỏa rồi! Tiến lên thử đỡ vòi rồng siêu áp lực của ta!",
        "Vòi Rồng Siêu Áp Lực Sóng Thần", "Vòi Rồng Siêu Áp Lực Sóng Thần", "#0EA5E9", "water_vortex"
    ),
    (
        87, "y", "y", "i dài", "Thần Điểu Đại Bàng Vàng Ngân Hà",
        "Vỗ cánh thiên hà! Ta là Thần Điểu Đại Bàng Vàng trên thánh điện cầu vồng! Dũng hãy chinh phục chữ y để mở kho báu tối thượng!",
        "Vỗ cánh thiên hà! Ta là Thần Điểu Đại Bàng Vàng trên thánh điện cầu vồng! Dũng hãy chinh phục chữ i dài để mở kho báu tối thượng!",
        "Bái phục siêu anh hùng Dũng! Ngươi đã làm chủ chữ y rực sáng cả ngân hà! Hãy xông lên quyết đấu trận đỉnh cao với Thần Điểu ta!",
        "Bái phục siêu anh hùng Dũng! Ngươi đã làm chủ chữ i dài rực sáng cả ngân hà! Hãy xông lên quyết đấu trận đỉnh cao với Thần Điểu ta!",
        "Đôi Cánh Sao Chổi Tối Thượng", "Đôi Cánh Sao Chổi Tối Thượng", "#EC4899", "galaxy"
    ),
]

# Các câu khen ngợi, chào mừng, dẫn truyện & khích lệ mới (Giọng Bắc ấm áp, hào hứng cho bé 4 tuổi)
EXTRA_GEN3_SYSTEM_CLIPS = [
    ("sys_welcome_4", "Xin chào đội trưởng nhí Dũng! Thế giới chữ cái hôm nay lại xuất hiện thêm bao nhiêu siêu quái thú mới lạ, con sẵn sàng lên đường chưa nào!"),
    ("sys_welcome_5", "Oa, siêu anh hùng Dũng tới rồi! Chọn ngay nhân vật con yêu thích để khám phá vùng đất mới và săn siêu trang bị nhé!"),

    ("sys_praise_17", "Siêu phàm luôn Dũng ơi! Trí nhớ của con đỉnh thật đấy!"),
    ("sys_praise_18", "Hoan hô vang dội! Dũng chạm đúng chữ cái nhanh như ánh sáng!"),
    ("sys_praise_19", "Tuyệt vời ông mặt trời! Không chữ cái nào làm khó được Dũng cả!"),
    ("sys_praise_20", "Quá thông minh! Năng lượng chiến binh của Dũng tăng vọt lên rồi kìa!"),
    ("sys_praise_21", "Chuẩn xác từng li! Cô thưởng cho siêu anh hùng Dũng một tràng pháo tay thật lớn nhé!"),
    ("sys_praise_22", "Giỏi hết nước chấm luôn! Dũng nhìn một cái là nhận ra ngay!"),
    ("sys_praise_23", "Xuất sắc quá con ơi! Sức mạnh siêu giáp đang bừng sáng rực rỡ rồi!"),
    ("sys_praise_24", "Một trăm điểm bản lĩnh cho đội trưởng Dũng! Con làm tốt lắm!"),

    ("sys_praise_voice_7",  "Trời ơi, Dũng hô khẩu lệnh chữ cái dõng dạc như tướng quân vậy! Cùng nghe lại nhé!"),
    ("sys_praise_voice_8",  "Tuyệt đỉnh âm thanh! Giọng của Dũng trong trẻo và rõ ràng quá! Mình nghe lại nào!"),
    ("sys_praise_voice_9",  "Quá uy phong! Tiếng hô của Dũng nạp đầy một trăm phần trăm năng lượng rồi! Nghe lại nhé!"),
    ("sys_praise_voice_10", "Cô khen Dũng nhé, con phát âm chuẩn cực kỳ luôn! Nghe lại giọng siêu anh hùng của con nào!"),

    ("trace_praise_7",  "Đường bút sáng lấp lánh luôn! Đôi tay của Dũng càng ngày càng khéo léo!"),
    ("trace_praise_8",  "Tuyệt hảo! Từng nét chữ hiện lên tròn trịa và đẹp như in trong sách vậy!"),
    ("trace_praise_9",  "Oa, Dũng nối các ngôi sao ánh sáng mượt như tàu siêu tốc! Giỏi quá!"),
    ("trace_praise_10", "Hoan hô bàn tay vàng của Dũng! Chữ cái đã được nạp đầy siêu năng lượng rồi!"),

    ("defend_block_ok_5", "Đỉnh cao phản xạ! Khiên ánh sáng chữ cái của Dũng làm chưởng lực tan biến sạch trơn!"),
    ("defend_block_ok_6", "Vững như bàn thạch! Dũng chọn đúng chữ cái bảo vệ siêu anh hùng an toàn tuyệt đối!"),
    ("defend_block_ok_7", "Quá ngầu luôn Dũng ơi! Đỡ đòn chuẩn xác, giờ phản công cho quái thú biết tay nào!"),

    ("defend_fail_4", "Ối chà, đòn chưởng lực này hiểm quá! Đừng lo nhé Dũng, mình nạp lại năng lượng chữ cái rồi ra đánh thắng nó ngay!"),
    ("defend_fail_5", "Chưa kịp giơ khiên mất rồi! Dũng hít thở sâu, ôn lại mặt chữ thật chắc rồi quay ra chiến thắng nhé!"),

    ("trace_retry_3", "Nét bút hơi lệch khỏi đường ray ngôi sao rồi! Dũng đặt ngón tay vào chấm tròn đầu tiên và kéo từ từ thôi nhé!"),
    ("catch_retry_3", "Chữ đó là người bạn khác rồi Dũng ơi! Con nhìn kỹ lại các mảnh ghép để nhớ đúng chữ cái của màn này nhé!"),
    ("speak_retry_3", "Hình như Dũng đọc hơi nhỏ nên máy chưa thu kịp! Con lắng nghe lại một lần rồi đọc vang thật to nhé!"),

    ("sit_monster_12", "Chú ý phía trước Dũng ơi! Một thủ lĩnh quái thú hoàn toàn mới đang trấn giữ kho báu chữ cái kìa!"),
    ("sit_monster_13", "Còi báo động vang lên rồi! Quái vật khổng lồ của vùng đất bí ẩn vừa xuất hiện, Dũng sẵn sàng học chữ nhé!"),
    ("sit_monster_14", "Ồ, một chiến thần cơ khí mới toanh đang đứng chắn đường! Mình giải mã chữ cái để mở khóa sức mạnh nào Dũng!"),
    ("sit_monster_15", "Không gian rung chuyển! Đối thủ mới đầy uy lực đã lộ diện, siêu anh hùng Dũng nạp tuyệt chiêu chữ cái ngay nhé!"),
    ("sit_monster_16", "Thử thách mới hấp dẫn chưa kìa Dũng! Hãy chinh phục chữ cái này để bước vào trận thư hùng nảy lửa nhé!"),
    ("sit_monster_17", "Phát hiện quái vật canh cổng mới! Đội trưởng Dũng trổ tài tinh mắt học chữ để đánh bại nó nào!"),
]

# Bộ hướng dẫn học chữ biến thể 3 (_v3) cho cả 29 chữ cái — cách gợi nhớ mới mẻ, gần gũi cho bé 4 tuổi!
# (lid, snd, word, memory_cue_v3)
LETTERS_V3_SPEC = [
    ("o",  "o",   "con ong",      "tròn trịa như chiếc bánh xe lăn đều trên đường"),
    ("oo", "ô",   "ô tô",         "tròn xoe và đội chiếc mũ tam giác xinh ơi là xinh"),
    ("ow", "ơ",   "lá cờ",        "tròn xoe lại có thêm móc râu cong cong ở bên phải"),
    ("a",  "a",   "ca nô",        "vòng bụng tròn bên trái tựa lưng vào nét thẳng bên phải"),
    ("aw", "á",   "mặt trăng",    "có thân chữ a đội chiếc thuyền trăng cong ngửa trên đầu"),
    ("aa", "ớ",   "cần cẩu",      "có thân chữ a đội chiếc nón nhọn ngay ngắn ở phía trên"),
    ("e",  "e",   "xe lu",        "nét ngang nhỏ ở giữa rồi vòng cong mềm như con ốc sên"),
    ("ee", "ê",   "con ếch",      "giống hệt chữ e nhưng đội thêm mũ nhọn che nắng trên đầu"),
    ("u",  "u",   "mũ cứu hỏa",   "vòng cong ở dưới và hai thành thẳng hướng lên trời"),
    ("uw", "ư",   "sư tử",        "giống chữ u và gắn thêm chiếc râu nhỏ đầy uy lực bên phải"),
    ("i",  "i",   "viên bi",      "thân thẳng nhỏ nhắn đội một chấm tròn xinh như viên ngọc"),
    ("t",  "tờ",  "tên lửa",      "cột thẳng vươn cao có thanh ngang như đôi cánh tên lửa"),
    ("c",  "cờ",  "con cua",      "uốn cong nửa vòng tròn giống vầng trăng khuyết nhìn sang phải"),
    ("b",  "bờ",  "quả bóng",     "lưng cao thẳng bên trái ôm quả bóng tròn trịa bên phải"),
    ("d",  "dờ",  "dưa hấu",      "quả dưa tròn bên trái ghép sát cột cao bên phải, chữ đầu của tên Dũng"),
    ("dd", "đờ",  "xe đầu kéo",   "cột cao bên phải có vạch ngang trên đầu và bụng tròn bên trái"),
    ("l",  "lờ",  "lính cứu hỏa", "một nét sổ thẳng cao vút hiên ngang như tòa tháp"),
    ("n",  "nờ",  "con nai",      "nét thẳng ngắn ghép với một vòm cong giống cổng lâu đài"),
    ("m",  "mờ",  "máy xúc",      "có hai vòm cong đều nhau như hai ngọn đồi nhỏ nối tiếp"),
    ("h",  "hờ",  "hà mã",        "cột cao thẳng tắp bên trái nối với một vòm cầu bên phải"),
    ("k",  "ca",  "cái kéo",      "lưng thẳng cao kết hợp hai nét xiên mở ra như càng kéo"),
    ("p",  "pờ",  "đèn pin",      "nét thẳng kéo dài xuống dưới bên trái và vòng tròn ở trên bên phải"),
    ("q",  "cu",  "quả cam",      "vòng cam tròn bên trái đi cùng nét thẳng dài xuống dưới bên phải"),
    ("g",  "gờ",  "con gấu",      "vòng tròn xinh ở trên nối chiếc móc câu cong dưới đáy, chữ cuối tên Dũng"),
    ("y",  "i",   "chim yến",     "nét xiên ngắn gặp nét xiên dài tạo thành chiếc đuôi chim yến"),
    ("s",  "sờ",  "ngôi sao",     "cong trên rồi lượn dưới uyển chuyển như dòng suối nhỏ"),
    ("x",  "xờ",  "xe cứu hỏa",   "hai nét xiên chéo nhau chính giữa giống dấu nhân năng lượng"),
    ("v",  "vờ",  "con voi",      "hai nét thẳng xiên chụm mũi nhọn ở dưới đáy thật cân đối"),
    ("r",  "rờ",  "rô bốt",       "nét thẳng đứng có móc vươn nhẹ sang phải ở trên đầu"),
]


def download_google_tts(text: str, out_path: str, overwrite: bool = False) -> bool:
    if not overwrite and os.path.exists(out_path) and os.path.getsize(out_path) > 900:
        return True
    q = urllib.parse.quote(text)
    url = f"https://translate.googleapis.com/translate_tts?ie=UTF-8&q={q}&tl=vi&client=tw-ob"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=14) as resp:
                data = resp.read()
                if len(data) > 500:
                    with open(out_path, "wb") as f:
                        f.write(data)
                    return True
        except Exception:
            time.sleep(0.35 * (attempt + 1))
    return False


def gen_male_boss_tts(item) -> bool:
    text, out_path, overwrite = item
    if not overwrite and os.path.exists(out_path) and os.path.getsize(out_path) > 1400:
        return True
    for attempt in range(2):
        try:
            subprocess.run(
                [sys.executable, "-m", "edge_tts", "--voice", "vi-VN-NamMinhNeural", "--text", text, "--write-media", out_path],
                timeout=10,
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            if os.path.exists(out_path) and os.path.getsize(out_path) > 1400:
                return True
        except Exception:
            time.sleep(0.3 * (attempt + 1))
    return download_google_tts(text, out_path, overwrite=overwrite)


def main():
    with open(JS_DIALOGUES, "r", encoding="utf-8") as f:
        raw = f.read()
    m = re.search(r"window\.BOSS_DIALOGUES\s*=\s*(\{.*?\})\s*;", raw, re.S)
    if not m:
        raise RuntimeError("Cannot parse window.BOSS_DIALOGUES")
    existing_map = json.loads(m.group(1))

    boss_jobs = []
    combined_dialogues = {}

    for idx0, item in enumerate(GEN3_BOSSES_29):
        (
            num, lid, ch, ph, mname,
            intro_disp, intro_tts, ready_disp, ready_tts,
            crit_disp, crit_tts, crit_color, crit_style
        ) = item

        cur_entry = existing_map[lid]
        prev_variants = cur_entry.get("variants", [cur_entry])
        v0 = dict(prev_variants[0])
        v1 = dict(prev_variants[1])

        v2 = {
            "monsterIdx": idx0 + 58,     # 58..86 -> m59..m87 & bg_59..bg_87
            "monsterNum": num,
            "monsterName": mname,
            "introText": intro_disp,
            "readyText": ready_disp,
            "introClip": f"boss3_intro_{lid}",
            "readyClip": f"boss3_ready_{lid}",
            "critSkillName": crit_disp,
            "critText": f"Hãy tiếp chiêu {crit_disp} của ta đây!",
            "critClip": f"boss3_crit_{lid}",
            "critColor": crit_color,
            "critStyle": crit_style,
        }

        combined_dialogues[lid] = {
            **v0,
            "variants": [v0, v1, v2],
        }

        boss_jobs.append((intro_tts, os.path.join(AUDIO_DIR, f"boss3_intro_{lid}.mp3"), False))
        boss_jobs.append((ready_tts, os.path.join(AUDIO_DIR, f"boss3_ready_{lid}.mp3"), False))
        boss_jobs.append((f"Hãy tiếp chiêu {crit_tts} của ta đây!", os.path.join(AUDIO_DIR, f"boss3_crit_{lid}.mp3"), False))

    print(f"Generating {len(boss_jobs)} Gen-3 male Boss TTS clips (m59..m87)...", flush=True)
    ok_b = 0
    with ThreadPoolExecutor(max_workers=4) as pool:
        for res in pool.map(gen_male_boss_tts, boss_jobs):
            if res:
                ok_b += 1
    print(f"Gen-3 Boss TTS done: {ok_b}/{len(boss_jobs)} succeeded!", flush=True)

    # Bộ chia bài Shuffle-Bag lưu bền vững trong localStorage:
    # Đảm bảo 100% cả 3 quái vật ở mỗi màn lần lượt xuất hiện ngẫu nhiên, KHÔNG BAO GIỜ lặp lại con vừa gặp dù F5 hay đổi tướng!
    js_out = (
        "// Bộ 87 Quái Vật (29 màn × 3 biến thể Quái Vật, Background, Thoại & Tuyệt Chiêu Bạo Kích ngẫu nhiên)\n"
        "window.BOSS_DIALOGUES = " + json.dumps(combined_dialogues, ensure_ascii=False, indent=2) + ";\n\n"
        "(function () {\n"
        "  const BAG_STORAGE_KEY = \"DUNG_BOSS_SHUFFLE_BAG_V3\";\n"
        "  let stateBags = { bags: {}, last: {} };\n"
        "  try {\n"
        "    const raw = localStorage.getItem(BAG_STORAGE_KEY);\n"
        "    if (raw) {\n"
        "      const parsed = JSON.parse(raw);\n"
        "      if (parsed && typeof parsed === \"object\") {\n"
        "        stateBags.bags = parsed.bags || {};\n"
        "        stateBags.last = parsed.last || {};\n"
        "      }\n"
        "    }\n"
        "  } catch (_) {}\n\n"
        "  function saveBags() {\n"
        "    try {\n"
        "      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(stateBags));\n"
        "    } catch (_) {}\n"
        "  }\n\n"
        "  function shuffledIndices(n, avoidFirst) {\n"
        "    const arr = Array.from({ length: n }, (_, i) => i);\n"
        "    for (let i = arr.length - 1; i > 0; i--) {\n"
        "      const j = Math.floor(Math.random() * (i + 1));\n"
        "      [arr[i], arr[j]] = [arr[j], arr[i]];\n"
        "    }\n"
        "    if (n > 1 && avoidFirst !== undefined && arr[0] === avoidFirst) {\n"
        "      const swapIdx = 1 + Math.floor(Math.random() * (n - 1));\n"
        "      [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];\n"
        "    }\n"
        "    return arr;\n"
        "  }\n\n"
        "  window.pickRandomBossVariant = function (letterId) {\n"
        "    const entry = window.BOSS_DIALOGUES && window.BOSS_DIALOGUES[letterId];\n"
        "    if (!entry) return null;\n"
        "    const list = Array.isArray(entry.variants) && entry.variants.length > 0 ? entry.variants : [entry];\n"
        "    if (list.length === 1) return list[0];\n"
        "    let bag = Array.isArray(stateBags.bags[letterId]) ? stateBags.bags[letterId].filter((i) => i >= 0 && i < list.length) : [];\n"
        "    if (bag.length === 0) {\n"
        "      bag = shuffledIndices(list.length, stateBags.last[letterId]);\n"
        "    }\n"
        "    const pickIdx = bag.shift();\n"
        "    stateBags.bags[letterId] = bag;\n"
        "    stateBags.last[letterId] = pickIdx;\n"
        "    saveBags();\n"
        "    return list[pickIdx];\n"
        "  };\n"
        "})();\n"
    )
    with open(JS_DIALOGUES, "w", encoding="utf-8") as f:
        f.write(js_out)
    print("Saved updated js/boss_dialogues.js with 87 boss variants & non-repeating Shuffle-Bag!", flush=True)

    # 2. Sinh trọn bộ 145 file hướng dẫn _v3 & 32 file khen ngợi/dẫn chuyện mới (Google TTS chuẩn giọng Bắc)
    gtts_jobs = []
    for key, txt in EXTRA_GEN3_SYSTEM_CLIPS:
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{key}.mp3"), txt))

    for lid, snd, word, cue in LETTERS_V3_SPEC:
        label_name = "i dài, phát âm là i" if lid == "y" else snd
        defend_ph = "i dài" if lid == "y" else ("cu" if lid == "q" else snd)

        intro_v3 = f"Khám phá kho báu mới nào Dũng ơi! Trước mắt con là chữ {label_name}, có trong từ {word}. Chữ {snd} {cue} đấy nhé!"
        find_v3  = f"Bật mắt thần siêu anh hùng lên nào! Dũng hãy tìm và nhấn vào chữ: {snd}! Chữ {label_name}, trong từ {word} nhé!"
        trace_v3 = f"Cùng rèn vũ khí ánh sáng nào Dũng! Con đặt tay kéo mượt mà để viết chữ: {snd}! Chữ {label_name} nhé!"
        speak_v3 = f"Nạp tuyệt chiêu cuối cùng thôi! Dũng đọc vang thật to chữ: {snd}! Chữ {label_name}, trong từ {word}. Hô to nào: {snd}!"
        defend_v3 = f"Chưởng lực bay tới kìa Dũng! Bấm thật nhanh vào chữ {defend_ph} để bật khiên thần nhé!"

        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_intro_v3.mp3"), intro_v3))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_find_v3.mp3"), find_v3))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_trace_v3.mp3"), trace_v3))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_speak_v3.mp3"), speak_v3))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"defend_{lid}_v3.mp3"), defend_v3))

    print(f"Generating {len(gtts_jobs)} Gen-3 Northern-Vietnamese guidance (_v3) & praise clips...", flush=True)
    ok_g = 0
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(download_google_tts, txt, path, False) for (path, txt) in gtts_jobs]
        for f in as_completed(futs):
            if f.result():
                ok_g += 1
    print(f"Gen-3 Guidance & Praise clips done: {ok_g}/{len(gtts_jobs)} succeeded!", flush=True)


if __name__ == "__main__":
    main()
