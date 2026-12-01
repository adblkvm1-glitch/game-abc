"""
Sinh toàn bộ tài nguyên âm thanh & dữ liệu thoại mở rộng cho GAME_ABC:
1. 29 Quái Vật Mới (m30..m58):
   - audio/boss2_intro_{lid}.mp3 (29 câu thách đấu giọng Nam trầm NamMinhNeural)
   - audio/boss2_ready_{lid}.mp3 (29 câu công nhận & khiêu chiến)
   - audio/boss2_crit_{lid}.mp3  (29 câu hô tuyệt chiêu Chưởng lực đặc trưng)
   - Sửa lại boss_intro_x.mp3 của m28 để không phụ thuộc thứ tự màn cố định khi chơi ngẫu nhiên!
   - Xuất js/boss_dialogues.js hỗ trợ đa biến thể ngẫu nhiên (variants: [quái_cũ, quái_mới]) + tương thích ngược!
2. Bộ lời hướng dẫn & khen ngợi mới đa dạng cho bé Dũng 4 tuổi (Giọng Bắc chuẩn):
   - sys_praise_5..16.mp3 (12 câu khen ngợi mới -> tổng 16 câu!)
   - sys_praise_voice_2..6.mp3 (5 câu khen giọng đọc mới -> tổng 6 câu!)
   - trace_praise_1..6.mp3 (6 câu khen nét viết chữ đẹp!)
   - defend_block_ok_2..4.mp3, defend_fail_2..3.mp3, trace_retry_2.mp3, catch_retry_2.mp3, speak_retry_2.mp3
   - sys_welcome_2..3.mp3, sit_monster_6..11.mp3
   - 29 x 5 = 145 file hướng dẫn biến thể mới: {lid}_intro_v2, {lid}_find_v2, {lid}_trace_v2, {lid}_speak_v2, defend_{lid}_v2!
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

# 29 Quái Vật Mới (num 30..58, tương ứng 1-1 với thứ tự 29 màn của m01..m29)
# (num, lid, display_char, tts_phonetic, monster_name,
#  intro_disp, intro_tts, ready_disp, ready_tts,
#  crit_skill_disp, crit_skill_tts, crit_color, crit_style)
NEW_BOSSES_29 = [
    (
        30, "o", "o", "o", "Chiến Thần Sói A-nu-bít",
        "Gừm! Ta là Chiến Thần Sói A-nu-bít canh giữ đền cổ! Dũng muốn bước qua đêm trăng này thì phải học được chữ o trước đã!",
        "Gừm! Ta là Chiến Thần Sói A nu bít canh giữ đền cổ! Dũng muốn bước qua đêm trăng này thì phải học được chữ o trước đã!",
        "Khá lắm chiến binh Dũng! Ngươi đã giải được bí mật chữ o rồi! Tiến lên đây đọ kiếm với A-nu-bít ta!",
        "Khá lắm chiến binh Dũng! Ngươi đã giải được bí mật chữ o rồi! Tiến lên đây đọ kiếm với A nu bít ta!",
        "Lưỡi Liềm Cát Vàng Cổ Đại", "Lưỡi Liềm Cát Vàng Cổ Đại", "#F59E0B", "crescent_sand"
    ),
    (
        31, "oo", "ô", "ô", "Võ Sĩ Sa-mu-rai Rô-bốt",
        "Xoẹt! Võ Sĩ Sa-mu-rai Rô-bốt ta đang trấn giữ cầu hoa anh đào! Dũng kia, hãy học thuộc chữ ô nếu muốn so tài kiếm đạo!",
        "Xoẹt! Võ Sĩ Sa mu rai Rô bốt ta đang trấn giữ cầu hoa anh đào! Dũng kia, hãy học thuộc chữ ô nếu muốn so tài kiếm đạo!",
        "Tuyệt hảo! Dũng đã lĩnh hội được chữ ô nhanh như chớp! Nào, rút vũ khí tiến lên giao đấu với Sa-mu-rai ta!",
        "Tuyệt hảo! Dũng đã lĩnh hội được chữ ô nhanh như chớp! Nào, rút vũ khí tiến lên giao đấu với Sa mu rai ta!",
        "Nhát Kiếm Ánh Sáng Anh Đào", "Nhát Kiếm Ánh Sáng Anh Đào", "#EC4899", "katana_wave"
    ),
    (
        32, "ow", "ơ", "ơ", "Khổng Lồ Tinh Thể Pha Lê",
        "Ầm ầm! Ta là Khổng Lồ Tinh Thể Pha Lê trong hang sâu! Dũng muốn lấy kho báu siêu giáp ư? Chinh phục chữ ơ ngay đi nào!",
        "Ầm ầm! Ta là Khổng Lồ Tinh Thể Pha Lê trong hang sâu! Dũng muốn lấy kho báu siêu giáp ư? Chinh phục chữ ơ ngay đi nào!",
        "Ồ! Ánh sáng chữ ơ của Dũng làm lấp lánh cả hang pha lê rồi! Tiến vào đây thử sức với Khổng Lồ Pha Lê ta!",
        "Ồ! Ánh sáng chữ ơ của Dũng làm lấp lánh cả hang pha lê rồi! Tiến vào đây thử sức với Khổng Lồ Pha Lê ta!",
        "Mưa Tinh Thể Pha Lê Tím", "Mưa Tinh Thể Pha Lê Tím", "#A855F7", "crystal_prism"
    ),
    (
        33, "a", "a", "a", "Cú Mèo Máy Đồng Hồ Vàng",
        "Tích tắc! Cú Mèo Máy Đồng Hồ ta nhìn thấu bầu trời mây! Dũng thông minh ơi, ngươi có mở được khóa chữ a không nào?",
        "Tích tắc! Cú Mèo Máy Đồng Hồ ta nhìn thấu bầu trời mây! Dũng thông minh ơi, ngươi có mở được khóa chữ a không nào?",
        "Tích tắc! Giỏi thật đấy, Dũng đã mở tung khóa chữ a rồi! Hãy lao tới đấu với Cú Mèo Máy ta đi!",
        "Tích tắc! Giỏi thật đấy, Dũng đã mở tung khóa chữ a rồi! Hãy lao tới đấu với Cú Mèo Máy ta đi!",
        "Bánh Răng Xoáy Thời Gian", "Bánh Răng Xoáy Thời Gian", "#F59E0B", "gear_saw"
    ),
    (
        34, "aw", "ă", "á", "Tôm Hùm Pháo Thủy Lôi",
        "Ùng ục! Dưới đáy thành phố san hô, Tôm Hùm Thủy Lôi ta thách Dũng học thuộc chữ ă đấy! Ngươi sẵn sàng chưa?",
        "Ùng ục! Dưới đáy thành phố san hô, Tôm Hùm Thủy Lôi ta thách Dũng học thuộc chữ á đấy! Ngươi sẵn sàng chưa?",
        "Ha ha! Dũng chinh phục được chữ ă siêu quá nhỉ! Tiến lên đây xem ngươi có đỡ nổi pháo nước của Tôm Hùm ta không!",
        "Ha ha! Dũng chinh phục được chữ á siêu quá nhỉ! Tiến lên đây xem ngươi có đỡ nổi pháo nước của Tôm Hùm ta không!",
        "Xoáy Nước Thủy Lôi Đại Dương", "Xoáy Nước Thủy Lôi Đại Dương", "#0EA5E9", "water_vortex"
    ),
    (
        35, "aa", "â", "ớ", "Bọ Hung Thiết Giáp Vàng",
        "Vù vù! Bọ Hung Thiết Giáp Vàng ta canh giữ cung điện ốc đảo! Dũng muốn đi qua thì phải làm chủ được chữ â ngay!",
        "Vù vù! Bọ Hung Thiết Giáp Vàng ta canh giữ cung điện ốc đảo! Dũng muốn đi qua thì phải làm chủ được chữ ớ ngay!",
        "Đáng khen lắm Dũng! Ngươi đã nắm vững chữ â rồi! Nào, tiến lên đọ sức cùng chiếc sừng vàng của ta!",
        "Đáng khen lắm Dũng! Ngươi đã nắm vững chữ ớ rồi! Nào, tiến lên đọ sức cùng chiếc sừng vàng của ta!",
        "Quả Cầu Mặt Trời Sa Mạc", "Quả Cầu Mặt Trời Sa Mạc", "#FACC15", "solar_orb"
    ),
    (
        36, "c", "c", "cờ", "Sói Băng Bắc Cực Giáp Bạc",
        "Hú u u! Giữa đỉnh núi cực quang lạnh giá, Sói Băng Giáp Bạc ta chỉ nhường đường cho ai thuộc làu chữ c! Dũng thử xem!",
        "Hú u u! Giữa đỉnh núi cực quang lạnh giá, Sói Băng Giáp Bạc ta chỉ nhường đường cho ai thuộc làu chữ cờ! Dũng thử xem!",
        "Gừm! Ngọn lửa quyết tâm chữ c của Dũng làm ấm cả đỉnh băng rồi! Tiến tới đây quyết đấu với Sói Băng ta!",
        "Gừm! Ngọn lửa quyết tâm chữ cờ của Dũng làm ấm cả đỉnh băng rồi! Tiến tới đây quyết đấu với Sói Băng ta!",
        "Mũi Giáo Băng Tuyết Cực Quang", "Mũi Giáo Băng Tuyết Cực Quang", "#38BDF8", "ice_shard"
    ),
    (
        37, "e", "e", "e", "Ong Bắp Cày Cơ Khí",
        "Vo ve! Ong Bắp Cày Cơ Khí ta bay nhanh như tia chớp! Dũng kia, hãy giải mật mã chữ e trong trạm năng lượng này xem nào!",
        "Vo ve! Ong Bắp Cày Cơ Khí ta bay nhanh như tia chớp! Dũng kia, hãy giải mật mã chữ e trong trạm năng lượng này xem nào!",
        "Vo ve! Không ngờ Dũng giải xong chữ e nhanh đến thế! Hãy tiến lên đón mũi kim tia chớp của ta đây!",
        "Vo ve! Không ngờ Dũng giải xong chữ e nhanh đến thế! Hãy tiến lên đón mũi kim tia chớp của ta đây!",
        "Mũi Kim Tia Chớp Vàng", "Mũi Kim Tia Chớp Vàng", "#EAB308", "thunder_spear"
    ),
    (
        38, "ee", "ê", "ê", "Thần Đèn Vũ Trụ Ánh Sao",
        "Hô biến! Ta là Thần Đèn Vũ Trụ trên cung điện mây tím! Nếu Dũng học thuộc chữ ê, ta sẽ mở kho báu phép thuật cho đấu!",
        "Hô biến! Ta là Thần Đèn Vũ Trụ trên cung điện mây tím! Nếu Dũng học thuộc chữ ê, ta sẽ mở kho báu phép thuật cho đấu!",
        "Chà chà! Dũng thông minh tuyệt đỉnh, thuộc ngay chữ ê rồi! Hãy tiến lại đây so phép thuật với Thần Đèn ta!",
        "Chà chà! Dũng thông minh tuyệt đỉnh, thuộc ngay chữ ê rồi! Hãy tiến lại đây so phép thuật với Thần Đèn ta!",
        "Cơn Lốc Phép Thuật Ngàn Sao", "Cơn Lốc Phép Thuật Ngàn Sao", "#C084FC", "star_nova"
    ),
    (
        39, "i", "i", "i", "Thuyền Trưởng Bạch Tuộc Đỏ",
        "Ha ha! Thuyền Trưởng Bạch Tuộc ta giữ rương vàng nơi vịnh tàu đắm! Dũng học được chữ i thì bước lên boong tàu đấu với ta!",
        "Ha ha! Thuyền Trưởng Bạch Tuộc ta giữ rương vàng nơi vịnh tàu đắm! Dũng học được chữ i thì bước lên boong tàu đấu với ta!",
        "Ái chà chà! Chiến binh Dũng vượt qua chữ i gọn ơ! Xông lên nào, xem ngươi né mỏ neo của Bạch Tuộc ta thế nào!",
        "Ái chà chà! Chiến binh Dũng vượt qua chữ i gọn ơ! Xông lên nào, xem ngươi né mỏ neo của Bạch Tuộc ta thế nào!",
        "Mỏ Neo Sóng Thần Bão Biển", "Mỏ Neo Sóng Thần Bão Biển", "#0284C7", "water_vortex"
    ),
    (
        40, "u", "u", "u", "Sứa Điện Ngân Hà Tím",
        "Xẹt xẹt! Sứa Điện Ngân Hà ta lơ lửng ngoài vành đai sao Thổ! Dũng có đủ bản lĩnh chinh phục chữ u để lấy siêu trang bị không?",
        "Xẹt xẹt! Sứa Điện Ngân Hà ta lơ lửng ngoài vành đai sao Thổ! Dũng có đủ bản lĩnh chinh phục chữ u để lấy siêu trang bị không?",
        "Ồ! Dũng đã thắp sáng năng lượng chữ u rồi kìa! Mau tiến tới giao chiến với Sứa Điện Ngân Hà ta đi!",
        "Ồ! Dũng đã thắp sáng năng lượng chữ u rồi kìa! Mau tiến tới giao chiến với Sứa Điện Ngân Hà ta đi!",
        "Lưới Điện Sứa Ngân Hà", "Lưới Điện Sứa Ngân Hà", "#EC4899", "plasma"
    ),
    (
        41, "uw", "ư", "ư", "Khủng Long Ba Sừng Giáp Lửa",
        "Rầm! Khủng Long Ba Sừng Giáp Lửa ta đứng chắn hẻm núi lửa! Dũng muốn giành trang bị chiến binh thì học ngay chữ ư đi!",
        "Rầm! Khủng Long Ba Sừng Giáp Lửa ta đứng chắn hẻm núi lửa! Dũng muốn giành trang bị chiến binh thì học ngay chữ ư đi!",
        "Gầm vang! Dũng làm chủ chữ ư quá xuất sắc! Tiến thẳng lên đây đọ sức mạnh cùng Ba Sừng Giáp Lửa ta!",
        "Gầm vang! Dũng làm chủ chữ ư quá xuất sắc! Tiến thẳng lên đây đọ sức mạnh cùng Ba Sừng Giáp Lửa ta!",
        "Cú Húc Ba Sừng Dung Nham", "Cú Húc Ba Sừng Dung Nham", "#EA580C", "magma_fist"
    ),
    (
        42, "b", "b", "bờ", "Gấu Trúc Võ Sư Giáp Vàng",
        "Hây da! Gấu Trúc Võ Sư ta luyện võ trên đỉnh mây trắng! Dũng muốn qua võ đường thì phải thuộc làu chữ b nhé!",
        "Hây da! Gấu Trúc Võ Sư ta luyện võ trên đỉnh mây trắng! Dũng muốn qua võ đường thì phải thuộc làu chữ bờ nhé!",
        "Tuyệt kỹ lắm Dũng ơi! Ngươi đã nắm trọn chữ b rồi! Bước lên sàn đấu so côn pháp với Gấu Trúc Võ Sư ta nào!",
        "Tuyệt kỹ lắm Dũng ơi! Ngươi đã nắm trọn chữ bờ rồi! Bước lên sàn đấu so côn pháp với Gấu Trúc Võ Sư ta nào!",
        "Chưởng Phong Thái Cực Vàng", "Chưởng Phong Thái Cực Vàng", "#F59E0B", "sonic_rings"
    ),
    (
        43, "d", "d", "dờ", "Cá Đuối Điện Ngầm Cơ Khí",
        "Vút! Dưới rãnh sâu đại dương, Cá Đuối Cơ Khí ta lướt nhanh như tên bắn! Dũng học xong chữ d thì ra đây đua tài!",
        "Vút! Dưới rãnh sâu đại dương, Cá Đuối Cơ Khí ta lướt nhanh như tên bắn! Dũng học xong chữ dờ thì ra đây đua tài!",
        "Quá siêu! Dũng vượt qua thử thách chữ d dễ dàng thật! Tiến lên đón tia điện biển sâu của Cá Đuối ta!",
        "Quá siêu! Dũng vượt qua thử thách chữ dờ dễ dàng thật! Tiến lên đón tia điện biển sâu của Cá Đuối ta!",
        "Tia Phóng Điện Thủy Triều Xanh", "Tia Phóng Điện Thủy Triều Xanh", "#06B6D4", "thunder"
    ),
    (
        44, "dd", "đ", "đờ", "Rồng Băng Pha Lê Xanh",
        "Gào! Ta là Rồng Băng Pha Lê của cung điện tuyết trắng! Dũng dũng cảm hãy chinh phục chữ đ để mở khóa sức mạnh mới nhé!",
        "Gào! Ta là Rồng Băng Pha Lê của cung điện tuyết trắng! Dũng dũng cảm hãy chinh phục chữ đờ để mở khóa sức mạnh mới nhé!",
        "Lấp lánh quá! Dũng đã giải mã thành công chữ đ rồi! Hãy xông lên quyết đấu cùng Rồng Băng Pha Lê ta!",
        "Lấp lánh quá! Dũng đã giải mã thành công chữ đờ rồi! Hãy xông lên quyết đấu cùng Rồng Băng Pha Lê ta!",
        "Hơi Thở Rồng Băng Vĩnh Cửu", "Hơi Thở Rồng Băng Vĩnh Cửu", "#38BDF8", "ice_shard"
    ),
    (
        45, "m", "m", "mờ", "Rô-bốt Mũi Khoan Lòng Đất",
        "Rè rè! Rô-bốt Mũi Khoan ta đào xuyên hầm mỏ đá quý! Tên Dũng kia, muốn tiến qua đường hầm này thì phải học chữ m ngay!",
        "Rè rè! Rô bốt Mũi Khoan ta đào xuyên hầm mỏ đá quý! Tên Dũng kia, muốn tiến qua đường hầm này thì phải học chữ mờ ngay!",
        "Bíp bíp! Dũng đã chinh phục xong chữ m rồi sao? Tiến tới đây thử xem khiên của ngươi cứng bằng mũi khoan ta không!",
        "Bíp bíp! Dũng đã chinh phục xong chữ mờ rồi sao? Tiến tới đây thử xem khiên của ngươi cứng bằng mũi khoan ta không!",
        "Mũi Khoan Xuyên Thủng Lòng Đất", "Mũi Khoan Xuyên Thủng Lòng Đất", "#F97316", "lance"
    ),
    (
        46, "n", "n", "nờ", "Quạ Đen Phù Thủy Lửa Tím",
        "Quác quác! Trong khu rừng trăng tím, Quạ Phù Thủy ta đã giấu chìa khóa vào chữ n! Dũng có tìm ra được chữ n không?",
        "Quác quác! Trong khu rừng trăng tím, Quạ Phù Thủy ta đã giấu chìa khóa vào chữ nờ! Dũng có tìm ra được chữ nờ không?",
        "Ái chà! Phép thuật chữ n không làm khó được Dũng rồi! Mau tiến lên đấu phép với Quạ Phù Thủy ta!",
        "Ái chà! Phép thuật chữ nờ không làm khó được Dũng rồi! Mau tiến lên đấu phép với Quạ Phù Thủy ta!",
        "Lốc Xoáy Lông Vũ Bóng Đêm", "Lốc Xoáy Lông Vũ Bóng Đêm", "#8B5CF6", "vortex"
    ),
    (
        47, "l", "l", "lờ", "Voi Ma-Mút Băng Giá Cổ Đại",
        "Rống vang! Voi Ma-Mút Băng Giá ta bước đi rung chuyển cả thảo nguyên tuyết! Dũng hãy học thuộc chữ l trước khi đấu với ta!",
        "Rống vang! Voi Ma Mút Băng Giá ta bước đi rung chuyển cả thảo nguyên tuyết! Dũng hãy học thuộc chữ lờ trước khi đấu với ta!",
        "Mạnh mẽ lắm Dũng! Ngươi đã làm chủ được chữ l rồi! Tiến thẳng lên đây đọ sức với Voi Ma-Mút ta đi!",
        "Mạnh mẽ lắm Dũng! Ngươi đã làm chủ được chữ lờ rồi! Tiến thẳng lên đây đọ sức với Voi Ma Mút ta đi!",
        "Cơn Địa Chấn Ma-Mút Tuyết", "Cơn Địa Chấn Ma Mút Tuyết", "#0EA5E9", "meteor"
    ),
    (
        48, "t", "t", "tờ", "Tinh Tinh Rô-bốt Phản Lực",
        "Ùm ùm! Tinh Tinh Rô-bốt Phản Lực ta canh gác xưởng chế tạo khổng lồ! Dũng muốn nhận siêu trang bị thì học chữ t ngay nhé!",
        "Ùm ùm! Tinh Tinh Rô bốt Phản Lực ta canh gác xưởng chế tạo khổng lồ! Dũng muốn nhận siêu trang bị thì học chữ tờ ngay nhé!",
        "Quá dữ dội! Dũng vượt qua bài học chữ t nhanh thật đấy! Lao vào đây đọ nắm đấm phản lực với ta nào!",
        "Quá dữ dội! Dũng vượt qua bài học chữ tờ nhanh thật đấy! Lao vào đây đọ nắm đấm phản lực với ta nào!",
        "Cú Đấm Tên Lửa Chấn Động", "Cú Đấm Tên Lửa Chấn Động", "#F97316", "magma_fist"
    ),
    (
        49, "h", "h", "hờ", "Báo Đen Tia Chớp Tím",
        "Gừ! Trên nóc thành phố ánh tím, Báo Đen Tia Chớp ta thoắt ẩn thoắt hiện! Dũng học được chữ h thì hãy đuổi theo ta!",
        "Gừ! Trên nóc thành phố ánh tím, Báo Đen Tia Chớp ta thoắt ẩn thoắt hiện! Dũng học được chữ hờ thì hãy đuổi theo ta!",
        "Nhanh trí lắm Dũng ơi! Chữ h đã được ngươi chinh phục gọn gàng! Tiến lên đây so tốc độ với Báo Đen ta!",
        "Nhanh trí lắm Dũng ơi! Chữ hờ đã được ngươi chinh phục gọn gàng! Tiến lên đây so tốc độ với Báo Đen ta!",
        "Móng Vuốt Tia Chớp Tím", "Móng Vuốt Tia Chớp Tím", "#A855F7", "shadow_claw"
    ),
    (
        50, "v", "v", "vờ", "Hà Mã Thiết Giáp Khổng Lồ",
        "Ầm! Hà Mã Thiết Giáp ta trấn giữ pháo đài thác nước! Dũng kia, phải vượt qua thử thách chữ v mới mong thắng được ta!",
        "Ầm! Hà Mã Thiết Giáp ta trấn giữ pháo đài thác nước! Dũng kia, phải vượt qua thử thách chữ vờ mới mong thắng được ta!",
        "Hoan hô tinh thần dũng sĩ của Dũng! Chữ v đã hoàn thành! Nào, tiến lên phá lớp giáp đồng của Hà Mã ta xem!",
        "Hoan hô tinh thần dũng sĩ của Dũng! Chữ vờ đã hoàn thành! Nào, tiến lên phá lớp giáp đồng của Hà Mã ta xem!",
        "Sóng Âm Hà Mã Thiết Giáp", "Sóng Âm Hà Mã Thiết Giáp", "#0284C7", "sonic_rings"
    ),
    (
        51, "k", "k", "ca", "Đấu Sĩ La Mã Giáp Vàng",
        "Keng keng! Giữa đấu trường rực nắng, Đấu Sĩ La Mã ta giơ cao thanh kiếm lửa! Dũng hãy chinh phục chữ k để bước vào trận đấu!",
        "Keng keng! Giữa đấu trường rực nắng, Đấu Sĩ La Mã ta giơ cao thanh kiếm lửa! Dũng hãy chinh phục chữ ca để bước vào trận đấu!",
        "Khí phách anh hùng! Dũng đã học xong chữ k thật xuất sắc! Hãy tiến lên đấu trường phân tài cao thấp với ta!",
        "Khí phách anh hùng! Dũng đã học xong chữ ca thật xuất sắc! Hãy tiến lên đấu trường phân tài cao thấp với ta!",
        "Thanh Kiếm Ánh Lửa Đấu Trường", "Thanh Kiếm Ánh Lửa Đấu Trường", "#DC2626", "katana_wave"
    ),
    (
        52, "g", "g", "gờ", "Điểu Sư Sấm Sét Hoàng Kim",
        "Quác vang! Ta là Điểu Sư Sấm Sét canh giữ ngôi đền trên mây! Dũng muốn giành phần thưởng thì hãy làm chủ chữ g ngay!",
        "Quác vang! Ta là Điểu Sư Sấm Sét canh giữ ngôi đền trên mây! Dũng muốn giành phần thưởng thì hãy làm chủ chữ gờ ngay!",
        "Tuyệt vời ông mặt trời! Dũng đã nắm chắc chữ g rồi! Mau tiến tới đón cơn bão sấm sét của Điểu Sư ta!",
        "Tuyệt vời ông mặt trời! Dũng đã nắm chắc chữ gờ rồi! Mau tiến tới đón cơn bão sấm sét của Điểu Sư ta!",
        "Cơn Bão Lông Vũ Sấm Sét", "Cơn Bão Lông Vũ Sấm Sét", "#FACC15", "thunder_spear"
    ),
    (
        53, "p", "p", "pờ", "Kỳ Lân Lửa Đỏ Giáp Ngọc",
        "Hí vang! Kỳ Lân Lửa Đỏ ta tỏa sáng giữa cung điện đèn lồng! Dũng kia, hãy học thật giỏi chữ p để so tài cùng ta nhé!",
        "Hí vang! Kỳ Lân Lửa Đỏ ta tỏa sáng giữa cung điện đèn lồng! Dũng kia, hãy học thật giỏi chữ pờ để so tài cùng ta nhé!",
        "Rực rỡ quá Dũng ơi! Ngươi vượt qua chữ p nhanh tuyệt vời! Hãy tiến lên giao đấu với Kỳ Lân Lửa ta nào!",
        "Rực rỡ quá Dũng ơi! Ngươi vượt qua chữ pờ nhanh tuyệt vời! Hãy tiến lên giao đấu với Kỳ Lân Lửa ta nào!",
        "Hỏa Cầu Kỳ Lân Rực Cháy", "Hỏa Cầu Kỳ Lân Rực Cháy", "#EF4444", "solar_orb"
    ),
    (
        54, "q", "q", "cu", "Mãng Xà Vương Giáp Vàng",
        "Khè khè! Mãng Xà Vương Giáp Vàng ta ẩn mình nơi hẻm núi đá đỏ! Dũng muốn đi tiếp ư? Học ngay chữ q cho ta xem nào!",
        "Khè khè! Mãng Xà Vương Giáp Vàng ta ẩn mình nơi hẻm núi đá đỏ! Dũng muốn đi tiếp ư? Học ngay chữ cu cho ta xem nào!",
        "Ái chà! Chiến binh Dũng tinh mắt thật, xong ngay chữ q rồi! Tiến lên đây đỡ quyền trượng sấm của Mãng Xà ta!",
        "Ái chà! Chiến binh Dũng tinh mắt thật, xong ngay chữ cu rồi! Tiến lên đây đỡ quyền trượng sấm của Mãng Xà ta!",
        "Nanh Chớp Mãng Xà Vương", "Nanh Chớp Mãng Xà Vương", "#D946EF", "shadow_claw"
    ),
    (
        55, "r", "r", "rờ", "Bạo Chúa Khủng Long Máy",
        "Gào ầm! Ta là Bạo Chúa Khủng Long Máy trên đảo cơ khí! Dũng muốn mở khóa siêu vũ khí thì phải chinh phục chữ r ngay!",
        "Gào ầm! Ta là Bạo Chúa Khủng Long Máy trên đảo cơ khí! Dũng muốn mở khóa siêu vũ khí thì phải chinh phục chữ rờ ngay!",
        "Đáng gờm thật! Dũng đã thu phục được năng lượng chữ r! Hãy lao lên quyết đấu với Khủng Long Máy ta đi!",
        "Đáng gờm thật! Dũng đã thu phục được năng lượng chữ rờ! Hãy lao lên quyết đấu với Khủng Long Máy ta đi!",
        "Pháo Gầm Bạo Chúa Hủy Diệt", "Pháo Gầm Bạo Chúa Hủy Diệt", "#EF4444", "plasma"
    ),
    (
        56, "s", "s", "sờ", "Kiếm Sĩ Bọ Ngựa Ánh Sao",
        "Vút vút! Giữa rừng nấm phát sáng, Bọ Ngựa Ánh Sao ta vung đôi lưỡi hái! Dũng có dám vượt qua thử thách chữ s không?",
        "Vút vút! Giữa rừng nấm phát sáng, Bọ Ngựa Ánh Sao ta vung đôi lưỡi hái! Dũng có dám vượt qua thử thách chữ sờ không?",
        "Quá xuất sắc! Dũng đã thuộc làu chữ s rồi kìa! Nào, tiến thẳng vào đây đọ kiếm ánh sao với ta!",
        "Quá xuất sắc! Dũng đã thuộc làu chữ sờ rồi kìa! Nào, tiến thẳng vào đây đọ kiếm ánh sao với ta!",
        "Lưỡi Hái Ánh Sao Xuyên Không", "Lưỡi Hái Ánh Sao Xuyên Không", "#06B6D4", "katana_wave"
    ),
    (
        57, "x", "x", "xờ", "Người Khổng Lồ Đá Cổ Ngữ",
        "Ầm vang! Trên đảo bay cổ đại, Người Khổng Lồ Đá Cổ Ngữ ta đã thức giấc! Dũng hãy giải mã chữ x để chứng tỏ sức mạnh!",
        "Ầm vang! Trên đảo bay cổ đại, Người Khổng Lồ Đá Cổ Ngữ ta đã thức giấc! Dũng hãy giải mã chữ xờ để chứng tỏ sức mạnh!",
        "Thật phi thường! Dũng đã thắp sáng cổ ngữ chữ x rồi! Hãy tiến lên đọ búa thần cùng Người Khổng Lồ Đá ta!",
        "Thật phi thường! Dũng đã thắp sáng cổ ngữ chữ xờ rồi! Hãy tiến lên đọ búa thần cùng Người Khổng Lồ Đá ta!",
        "Thiên Thạch Cổ Ngữ Khổng Lồ", "Thiên Thạch Cổ Ngữ Khổng Lồ", "#38BDF8", "crystal_prism"
    ),
    (
        58, "y", "y", "i dài", "Hoàng Đế Rồng Máy Vũ Trụ",
        "Gầm vang vũ trụ! Ta là Hoàng Đế Rồng Máy canh giữ hố đen ngân hà! Dũng kia, hãy chinh phục chữ y để mở kho báu huyền thoại!",
        "Gầm vang vũ trụ! Ta là Hoàng Đế Rồng Máy canh giữ hố đen ngân hà! Dũng kia, hãy chinh phục chữ i dài để mở kho báu huyền thoại!",
        "Ha ha ha! Bái phục chiến binh Dũng! Ngươi đã làm chủ được chữ y rồi! Hãy tiến lên chiến đấu với Hoàng Đế Rồng Máy ta!",
        "Ha ha ha! Bái phục chiến binh Dũng! Ngươi đã làm chủ được chữ i dài rồi! Hãy tiến lên chiến đấu với Hoàng Đế Rồng Máy ta!",
        "Hố Đen Siêu Vũ Trụ Bùng Nổ", "Hố Đen Siêu Vũ Trụ Bùng Nổ", "#F43F5E", "galaxy"
    ),
]

# Các câu khen ngợi, khích lệ, hướng dẫn chung mới (Giọng Bắc ấm áp, hào hứng cho bé 4 tuổi)
EXTRA_SYSTEM_CLIPS = [
    ("sys_welcome_2", "Chào siêu anh hùng nhí Dũng! Hôm nay có rất nhiều quái thú mới bất ngờ đang chờ con khám phá đấy! Mình lên đường nhé!"),
    ("sys_welcome_3", "Hoan hô Dũng đã quay trở lại! Mỗi màn chơi hôm nay đều ẩn chứa thử thách chữ cái thú vị, con chọn siêu anh hùng nào!"),

    ("sys_praise_5",  "Quá siêu luôn Dũng ơi! Mắt con tinh như đại bàng vậy!"),
    ("sys_praise_6",  "Chuẩn trăm phần trăm! Siêu anh hùng nhí của cô giỏi quá!"),
    ("sys_praise_7",  "Oa, Dũng chọn nhanh như tia chớp! Tuyệt đỉnh luôn!"),
    ("sys_praise_8",  "Giỏi quá đi thôi! Quái vật sắp phải dè chừng Dũng rồi đấy!"),
    ("sys_praise_9",  "Hoan hô chiến binh Dũng! Con thông minh và nhớ chữ siêu giỏi!"),
    ("sys_praise_10", "Đỉnh của chóp luôn! Năng lượng chữ cái đang tràn đầy rồi!"),
    ("sys_praise_11", "Chính xác! Dũng xứng đáng là đội trưởng biệt đội siêu anh hùng!"),
    ("sys_praise_12", "Tuyệt cú mèo! Con nhận ra chữ cái nhanh quá trời luôn!"),
    ("sys_praise_13", "Hay lắm Dũng ơi! Thưởng thêm sức mạnh ánh sáng cho con nhé!"),
    ("sys_praise_14", "Rất xuất sắc! Cứ đà này lũ quái thú thua cuộc chắc luôn!"),
    ("sys_praise_15", "Mười điểm tròn trĩnh cho Dũng! Con tập trung giỏi lắm!"),
    ("sys_praise_16", "Quá cừ khôi! Siêu sức mạnh chữ cái đã sẵn sàng chiến đấu!"),

    ("sys_praise_voice_2", "Oa, giọng siêu anh hùng Dũng vang to và chuẩn quá! Mình nghe lại nhé!"),
    ("sys_praise_voice_3", "Khẩu lệnh chữ cái của Dũng quá uy lực! Nghe lại giọng con vừa hô nào!"),
    ("sys_praise_voice_4", "Tuyệt vời! Dũng phát âm tròn vành rõ chữ lắm! Cùng nghe lại nhé!"),
    ("sys_praise_voice_5", "Hoan hô! Tiếng đọc của Dũng làm quái vật rung rinh luôn! Nghe lại nhé!"),
    ("sys_praise_voice_6", "Giỏi lắm Dũng ơi! Con đọc to rõ như đội trưởng chỉ huy vậy! Nghe lại nào!"),

    ("trace_praise_1", "Nét chữ của Dũng đẹp và gọn gàng quá! Xuất sắc luôn!"),
    ("trace_praise_2", "Oa, tay Dũng khéo léo thật đấy! Con viết chữ chuẩn đẹp lắm!"),
    ("trace_praise_3", "Tuyệt vời! Năng lượng ánh sáng đã lấp đầy từng nét chữ rồi!"),
    ("trace_praise_4", "Hoan hô Dũng! Con điều khiển nét bút mượt mà quá đi thôi!"),
    ("trace_praise_5", "Chuẩn không cần chỉnh! Dũng nhớ cách viết chữ này siêu giỏi!"),
    ("trace_praise_6", "Giỏi quá Dũng ơi! Chữ cái phát sáng rực rỡ nhờ bàn tay khéo của con đấy!"),

    ("defend_block_ok_2", "Quá nhanh nhạy! Khiên thần chữ cái của Dũng đã đánh bật đòn bạo kích!"),
    ("defend_block_ok_3", "Hoan hô Dũng! Chưởng lực quái thú nổ tan tành trước khiên chữ cái rồi!"),
    ("defend_block_ok_4", "Phản xạ siêu đẳng! Dũng nhớ mặt chữ cực nhanh, tấn công tiếp nào!"),

    ("defend_fail_2", "Ái chà, chưởng lực bay nhanh quá! Không sao đâu, Dũng ôn lại chữ cái này một chút rồi ra đánh thắng nó nhé!"),
    ("defend_fail_3", "Suýt nữa thì đỡ kịp rồi! Dũng bình tĩnh nhìn kỹ lại chữ cái rồi quay ra phục thù ngay nhé!"),

    ("trace_retry_2", "Ối, bút trượt ra ngoài đường kẻ một chút rồi! Dũng đặt tay chậm rãi, kéo nhẹ nhàng trong vạch sáng nhé!"),
    ("catch_retry_2", "Ơ kìa, bạn chữ này khác mất rồi! Mình cùng ghép lại nét chữ để nhớ thật kỹ hình dáng nhé Dũng!"),
    ("speak_retry_2", "Micro chưa nghe rõ khẩu lệnh rồi! Dũng hít một hơi thật sâu, nghe cô đọc mẫu rồi hô thật to nhé!"),

    ("sit_monster_6",  "Cẩn thận Dũng ơi! Một quái thú khổng lồ mới toanh vừa nhảy ra chặn ngang đường chạy!"),
    ("sit_monster_7",  "Báo động! Thủ lĩnh quái vật bí ẩn đang tỏa sát khí phía trước, Dũng nạp chữ cái ngay nhé!"),
    ("sit_monster_8",  "Ái chà! Một chiến thần quái thú cực mạnh vừa xuất hiện thách đấu siêu anh hùng Dũng kìa!"),
    ("sit_monster_9",  "Mặt đất chấn động! Quái vật canh giữ vùng đất mới đang gầm vang, Dũng chuẩn bị nạp chiêu nhé!"),
    ("sit_monster_10", "Nhìn phía trước kìa Dũng! Kẻ địch mới đang vận năng lượng, mình học chữ để khắc chế nó nào!"),
    ("sit_monster_11", "Trận chiến bất ngờ! Một siêu quái thú lạ mặt đang cản lối, Dũng trổ tài học chữ ngay thôi!"),
]

# Bộ hướng dẫn học chữ biến thể 2 (_v2) cho cả 29 chữ cái — sinh động, giàu hình ảnh cho bé 4 tuổi!
# (lid, snd, word, memory_cue)
LETTERS_V2_SPEC = [
    ("o",  "o",   "con ong",      "tròn xoe như quả bóng nhỏ không mũ không râu"),
    ("oo", "ô",   "ô tô",         "tròn xoe và đội chiếc nón nhọn xinh xắn trên đầu"),
    ("ow", "ơ",   "lá cờ",        "tròn xoe có thêm chiếc râu nhỏ xinh bên phải"),
    ("a",  "a",   "ca nô",        "có cái bụng tròn bên trái ghép với chân thẳng bên phải"),
    ("aw", "á",   "mặt trăng",    "giống chữ a và có vầng trăng khuyết mỉm cười ở trên"),
    ("aa", "ớ",   "cần cẩu",      "giống chữ a nhưng đội chiếc mũ nhọn công trình trên đỉnh"),
    ("e",  "e",   "xe lu",        "kéo ngang từ giữa rồi uốn vòng tròn mềm mại"),
    ("ee", "ê",   "con ếch",      "giống chữ e và đội thêm chiếc mũ nhọn che mưa"),
    ("u",  "u",   "mũ cứu hỏa",   "giống chiếc cốc uống nước hở miệng ở phía trên"),
    ("uw", "ư",   "sư tử",        "giống chữ u nhưng mọc thêm cái râu móc bên phải"),
    ("i",  "i",   "viên bi",      "một nét thẳng ngắn có viên bi chấm tròn trên đầu"),
    ("t",  "tờ",  "tên lửa",      "thân tên lửa cao vút có cánh ngang ở phía trên"),
    ("c",  "cờ",  "con cua",      "cong tròn như chiếc càng cua mở ra bên phải"),
    ("b",  "bờ",  "quả bóng",     "cột thẳng cao bên trái và quả bóng tròn nằm bên phải"),
    ("d",  "dờ",  "dưa hấu",      "bụng dưa hấu tròn bên trái và cột cao bên phải, chữ đầu tên Dũng đấy"),
    ("dd", "đờ",  "xe đầu kéo",   "giống chữ dờ và có thêm thanh chắn ngang trên cột cao"),
    ("l",  "lờ",  "lính cứu hỏa", "cao thẳng tắp như chiếc thang vươn lên trời của lính cứu hỏa"),
    ("n",  "nờ",  "con nai",      "có đúng một nhịp cầu vòm tròn bắc qua sông"),
    ("m",  "mờ",  "máy xúc",      "rộng lớn với hai nhịp cầu vòm đứng cạnh nhau"),
    ("h",  "hờ",  "hà mã",        "giống chiếc ghế tựa có lưng cao ở bên trái"),
    ("k",  "ca",  "cái kéo",      "cột cao bên trái ghép với hai lưỡi kéo xiên sang phải"),
    ("p",  "pờ",  "đèn pin",      "chân dài cắm thẳng xuống dưới ở bên trái, bụng tròn bên phải"),
    ("q",  "quờ", "quả cam",      "bụng cam tròn bên trái, chân dài cắm thẳng xuống ở bên phải"),
    ("g",  "gờ",  "con gấu",      "đầu tròn ở trên và cái đuôi móc cong xuống dưới, chữ cuối tên Dũng"),
    ("y",  "i",   "chim yến",     "hai cánh chim chụm lại và chiếc đuôi dài thả xuống dưới"),
    ("s",  "sờ",  "ngôi sao",     "uốn lượn mềm mại như đường trượt siêu tốc"),
    ("x",  "xờ",  "xe cứu hỏa",   "hai thanh kiếm ánh sáng bắt chéo nhau ở chính giữa"),
    ("v",  "vờ",  "con voi",      "hai nét xiên thẳng chụm nhọn vào nhau như cái phễu"),
    ("r",  "rờ",  "rô bốt",       "chân thẳng ngắn có cánh tay rô bốt vươn nhẹ trên đỉnh"),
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
                timeout=9,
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
    # 1. Đọc dữ liệu BOSS_DIALOGUES hiện có (m01..m29)
    with open(JS_DIALOGUES, "r", encoding="utf-8") as f:
        raw = f.read()
    m = re.search(r"window\.BOSS_DIALOGUES\s*=\s*(\{.*?\})\s*;", raw, re.S)
    if not m:
        raise RuntimeError("Cannot parse window.BOSS_DIALOGUES")
    old_map = json.loads(m.group(1))

    # Nếu chạy lại script nhiều lần, lấy bản gốc variant 0 từ variants[0] nếu đã có
    base_v0 = {}
    for lid, val in old_map.items():
        if "variants" in val and isinstance(val["variants"], list) and len(val["variants"]) > 0:
            base_v0[lid] = dict(val["variants"][0])
        else:
            base_v0[lid] = {
                "monsterNum": None,
                "monsterName": val["monsterName"],
                "introText": val["introText"],
                "readyText": val["readyText"],
                "introClip": val["introClip"],
                "readyClip": val["readyClip"],
                "critSkillName": val.get("critSkillName", "Siêu Chưởng Hủy Diệt"),
                "critText": val.get("critText", ""),
                "critClip": val.get("critClip", f"boss_crit_{lid}"),
                "critColor": val.get("critColor", "#EF4444"),
                "critStyle": val.get("critStyle", "plasma"),
            }

    # Sửa câu intro của chữ "x" (m28) để không còn câu "Chỉ còn hai cửa nữa thôi" khi thứ tự màn ngẫu nhiên!
    x_fixed_intro = "Ta là Rô-bốt Đại Tướng canh giữ pháo đài thép! Nếu Dũng chinh phục được chữ x, ta sẽ đích thân ra đấu!"
    x_fixed_tts = "Ta là Rô bốt Đại Tướng canh giữ pháo đài thép! Nếu Dũng chinh phục được chữ xờ, ta sẽ đích thân ra đấu!"
    need_regen_x = base_v0["x"]["introText"] != x_fixed_intro
    base_v0["x"]["introText"] = x_fixed_intro

    boss_jobs = []
    if need_regen_x:
        boss_jobs.append((x_fixed_tts, os.path.join(AUDIO_DIR, "boss_intro_x.mp3"), True))

    combined_dialogues = {}
    for idx0, item in enumerate(NEW_BOSSES_29):
        (
            num, lid, ch, ph, mname,
            intro_disp, intro_tts, ready_disp, ready_tts,
            crit_disp, crit_tts, crit_color, crit_style
        ) = item

        v0 = dict(base_v0[lid])
        v0["monsterIdx"] = idx0          # 0..28 -> m01..m29 & bg_01..bg_29
        v0["monsterNum"] = idx0 + 1

        v1 = {
            "monsterIdx": idx0 + 29,     # 29..57 -> m30..m58 & bg_30..bg_58
            "monsterNum": num,
            "monsterName": mname,
            "introText": intro_disp,
            "readyText": ready_disp,
            "introClip": f"boss2_intro_{lid}",
            "readyClip": f"boss2_ready_{lid}",
            "critSkillName": crit_disp,
            "critText": f"Hãy tiếp chiêu {crit_disp} của ta đây!",
            "critClip": f"boss2_crit_{lid}",
            "critColor": crit_color,
            "critStyle": crit_style,
        }

        combined_dialogues[lid] = {
            **v0,
            "variants": [v0, v1],
        }

        boss_jobs.append((intro_tts, os.path.join(AUDIO_DIR, f"boss2_intro_{lid}.mp3"), False))
        boss_jobs.append((ready_tts, os.path.join(AUDIO_DIR, f"boss2_ready_{lid}.mp3"), False))
        boss_jobs.append((f"Hãy tiếp chiêu {crit_tts} của ta đây!", os.path.join(AUDIO_DIR, f"boss2_crit_{lid}.mp3"), False))

    print(f"Generating {len(boss_jobs)} epic male Boss TTS clips (m30..m58 + fixed x)...", flush=True)
    ok_b = 0
    with ThreadPoolExecutor(max_workers=4) as pool:
        for res in pool.map(gen_male_boss_tts, boss_jobs):
            if res:
                ok_b += 1
    print(f"Boss TTS done: {ok_b}/{len(boss_jobs)} succeeded!", flush=True)

    js_out = (
        "// Bộ 58 Quái Vật (29 màn × 2 biến thể Quái Vật, Thoại & Tuyệt Chiêu Bạo Kích ngẫu nhiên)\n"
        "window.BOSS_DIALOGUES = " + json.dumps(combined_dialogues, ensure_ascii=False, indent=2) + ";\n\n"
        "(function () {\n"
        "  const lastPickedByLetter = {};\n"
        "  window.pickRandomBossVariant = function (letterId) {\n"
        "    const entry = window.BOSS_DIALOGUES && window.BOSS_DIALOGUES[letterId];\n"
        "    if (!entry) return null;\n"
        "    const list = Array.isArray(entry.variants) && entry.variants.length > 0 ? entry.variants : [entry];\n"
        "    if (list.length === 1) return list[0];\n"
        "    const prev = lastPickedByLetter[letterId];\n"
        "    let pickIdx;\n"
        "    if (prev !== undefined && Math.random() < 0.75) {\n"
        "      const others = list.map((_, i) => i).filter((i) => i !== prev);\n"
        "      pickIdx = others[Math.floor(Math.random() * others.length)];\n"
        "    } else {\n"
        "      pickIdx = Math.floor(Math.random() * list.length);\n"
        "    }\n"
        "    lastPickedByLetter[letterId] = pickIdx;\n"
        "    return list[pickIdx];\n"
        "  };\n"
        "})();\n"
    )
    with open(JS_DIALOGUES, "w", encoding="utf-8") as f:
        f.write(js_out)
    print("Saved updated js/boss_dialogues.js with 58 boss variants & smart random selector!", flush=True)

    # 2. Sinh toàn bộ file hướng dẫn & khen ngợi mới (Google TTS chuẩn giọng Bắc)
    gtts_jobs = []
    for key, txt in EXTRA_SYSTEM_CLIPS:
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{key}.mp3"), txt))

    for lid, snd, word, cue in LETTERS_V2_SPEC:
        label_name = "i dài, phát âm là i" if lid == "y" else snd
        defend_ph = "i dài" if lid == "y" else ("cu" if lid == "q" else snd)

        intro_v2 = f"Siêu anh hùng Dũng nhìn kìa! Đây là chữ {label_name}, trong từ {word}. Chữ {snd} {cue} nhé!"
        find_v2  = f"Tinh mắt lên nào Dũng ơi! Con hãy chạm đúng vào chữ: {snd}! Chữ {label_name}, trong từ {word} nhé!"
        trace_v2 = f"Nạp năng lượng ánh sáng thôi! Dũng kéo tay thật khéo để viết chữ: {snd}! Chữ {label_name} nhé!"
        speak_v2 = f"Chuẩn bị tung chiêu nào! Dũng hô thật to chữ: {snd}! Chữ {label_name}, trong từ {word}. Nào, đọc to: {snd}!"
        defend_v2 = f"Dựng khiên nhanh Dũng ơi! Nhấn ngay vào chữ {defend_ph} để chặn đòn nào!"

        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_intro_v2.mp3"), intro_v2))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_find_v2.mp3"), find_v2))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_trace_v2.mp3"), trace_v2))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"{lid}_speak_v2.mp3"), speak_v2))
        gtts_jobs.append((os.path.join(AUDIO_DIR, f"defend_{lid}_v2.mp3"), defend_v2))

    print(f"Generating {len(gtts_jobs)} Northern-Vietnamese guidance & praise clips...", flush=True)
    ok_g = 0
    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(download_google_tts, txt, path, False) for (path, txt) in gtts_jobs]
        for f in as_completed(futs):
            if f.result():
                ok_g += 1
    print(f"Guidance & Praise clips done: {ok_g}/{len(gtts_jobs)} succeeded!", flush=True)


if __name__ == "__main__":
    main()
