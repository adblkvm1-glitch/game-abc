"""
Sinh trọn bộ 58 file giọng Nam trầm hùng hồn (vi-VN-NamMinhNeural) cho 29 con Quái Vật:
- boss_intro_{letterId}.mp3 (29 câu thách đấu KHÁC NHAU hoàn toàn khi bé mới gặp từng con Quái Vật!)
- boss_ready_{letterId}.mp3 (29 câu công nhận & khiêu chiến KHÁC NHAU hoàn toàn ngay sau khi bé học xong chữ!)
Đồng thời xuất js/boss_dialogues.js để hiển thị Bong Bóng Thoại chuẩn từng từ trên đầu Quái Vật!
"""

import asyncio
import json
import os
import edge_tts

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AUDIO_DIR = os.path.join(ROOT_DIR, "audio")
JS_OUT = os.path.join(ROOT_DIR, "js", "boss_dialogues.js")
os.makedirs(AUDIO_DIR, exist_ok=True)

# 29 cặp câu thoại ĐỘC NHẤT cho 29 con Quái Vật (mỗi câu gắn đúng tên loài, chữ cái, âm chuẩn, kích thích bé Dũng chiến đấu!)
# (letterId, displayChar, ttsPhonetic, monsterName, introText_display, introText_tts, readyText_display, readyText_tts)
DIALOGUES_29 = [
    (
        "o", "o", "o", "Quái Vật Xác Ướp Tím",
        "Hừm! Tên Dũng kia, muốn đánh bại Xác Ướp ta, ngươi phải học được chữ o! Mau đến đây xem ngươi tài giỏi đến đâu!",
        "Hừm! Tên Dũng kia, muốn đánh bại Xác Ướp ta, ngươi phải học được chữ o! Mau đến đây xem ngươi tài giỏi đến đâu!",
        "Ha ha! Dũng đã học được chữ o rồi sao? Khá lắm! Hãy tiến đến và tiếp chiêu của Xác Ướp ta!",
        "Ha ha! Dũng đã học được chữ o rồi sao? Khá lắm! Hãy tiến đến và tiếp chiêu của Xác Ướp ta!"
    ),
    (
        "oo", "ô", "ô", "Rô-bốt Mắt Đỏ",
        "Đứng lại Dũng! Rô-bốt Mắt Đỏ ta đang giữ bí mật chữ ô! Nếu ngươi dám vượt qua thử thách chữ ô, ta sẽ đấu với ngươi!",
        "Đứng lại Dũng! Rô-bốt Mắt Đỏ ta đang giữ bí mật chữ ô! Nếu ngươi dám vượt qua thử thách chữ ô, ta sẽ đấu với ngươi!",
        "Ái chà! Ngươi chinh phục được chữ ô thật à? Nào Dũng, tiến lên đây đọ sức với Rô-bốt ta đi!",
        "Ái chà! Ngươi chinh phục được chữ ô thật à? Nào Dũng, tiến lên đây đọ sức với Rô-bốt ta đi!"
    ),
    (
        "ow", "ơ", "ơ", "Quái Thú Đá Dung Nham",
        "Gầm! Ta là Quái Thú Đá Dung Nham! Dũng bé nhỏ muốn lấy giáp đùi ư? Học ngay chữ ơ đi rồi hãy nói chuyện!",
        "Gầm! Ta là Quái Thú Đá Dung Nham! Dũng bé nhỏ muốn lấy giáp đùi ư? Học ngay chữ ơ đi rồi hãy nói chuyện!",
        "Ôi chao! Dũng thuộc làu chữ ơ nhanh thế sao? Nào, lao vào đây xem ngươi có đập vỡ được đá dung nham không!",
        "Ôi chao! Dũng thuộc làu chữ ơ nhanh thế sao? Nào, lao vào đây xem ngươi có đập vỡ được đá dung nham không!"
    ),
    (
        "a", "a", "a", "Dơi Bóng Đêm Ánh Tím",
        "Hí hí! Dũng ơi, muốn bước qua lãnh địa Dơi Bóng Đêm ta, ngươi phải giải mã được chữ a! Thử sức xem nào!",
        "Hí hí! Dũng ơi, muốn bước qua lãnh địa Dơi Bóng Đêm ta, ngươi phải giải mã được chữ a! Thử sức xem nào!",
        "Oa! Dũng vượt qua chữ a dễ như trở bàn tay luôn! Giỏi lắm, hãy tiến tới giao đấu với ta ngay!",
        "Oa! Dũng vượt qua chữ a dễ như trở bàn tay luôn! Giỏi lắm, hãy tiến tới giao đấu với ta ngay!"
    ),
    (
        "aw", "ă", "á", "Cua Khổng Lồ Đỏ Rực",
        "Cạch cạch! Đôi càng thép của Cua Khổng Lồ ta chỉ mở khi Dũng chinh phục được chữ ă! Ngươi có dám thử không?",
        "Cạch cạch! Đôi càng thép của Cua Khổng Lồ ta chỉ mở khi Dũng chinh phục được chữ á! Ngươi có dám thử không?",
        "Ha ha! Chữ ă không làm khó được chiến binh Dũng sao? Mau tiến vào đây nếm thử cú kẹp của ta!",
        "Ha ha! Chữ á không làm khó được chiến binh Dũng sao? Mau tiến vào đây nếm thử cú kẹp của ta!"
    ),
    (
        "aa", "â", "ớ", "Bọ Cạp Thép Sa Mạc",
        "Rắc rắc! Dũng kia, Bọ Cạp Thép ta thách ngươi học thuộc chữ â đấy! Vượt qua được thì ta sẽ cho ngươi đấu!",
        "Rắc rắc! Dũng kia, Bọ Cạp Thép ta thách ngươi học thuộc chữ ớ đấy! Vượt qua được thì ta sẽ cho ngươi đấu!",
        "Tuyệt vời! Dũng đã nắm chắc chữ â rồi à? Tiến lên đi chiến binh, cho ta xem sức mạnh của ngươi!",
        "Tuyệt vời! Dũng đã nắm chắc chữ ớ rồi à? Tiến lên đi chiến binh, cho ta xem sức mạnh của ngươi!"
    ),
    (
        "c", "c", "cờ", "Quái Vật Băng Giá",
        "Lạnh quá phải không Dũng? Muốn phá tan băng giá của ta, ngươi phải làm chủ được chữ c! Tiến lên học đi nào!",
        "Lạnh quá phải không Dũng? Muốn phá tan băng giá của ta, ngươi phải làm chủ được chữ cờ! Tiến lên học đi nào!",
        "Gừm! Dũng đã đánh thức sức mạnh chữ c rồi sao? Hãy xông lên đánh bại Quái Vật Băng Giá ta đi!",
        "Gừm! Dũng đã đánh thức sức mạnh chữ cờ rồi sao? Hãy xông lên đánh bại Quái Vật Băng Giá ta đi!"
    ),
    (
        "e", "e", "e", "Nhện Cơ Khí Đen Đỏ",
        "Xèo xèo! Nhện Cơ Khí ta đã khóa cổng bằng mật mã chữ e! Tên Dũng kia, ngươi có đủ thông minh để mở khóa không?",
        "Xèo xèo! Nhện Cơ Khí ta đã khóa cổng bằng mật mã chữ e! Tên Dũng kia, ngươi có đủ thông minh để mở khóa không?",
        "Bíp bíp! Cảnh báo! Dũng đã phá khóa chữ e rồi! Mau tiến đến và chiến đấu một trận ra trò đi!",
        "Bíp bíp! Cảnh báo! Dũng đã phá khóa chữ e rồi! Mau tiến đến và chiến đấu một trận ra trò đi!"
    ),
    (
        "ee", "ê", "ê", "Quái Vật Điện Sét Vàng",
        "Ầm ầm! Ta là Quái Vật Điện Sét! Dũng muốn lấy Kính Ra-đa ư? Học ngay chữ ê rồi đến đây tranh tài với ta!",
        "Ầm ầm! Ta là Quái Vật Điện Sét! Dũng muốn lấy Kính Ra-đa ư? Học ngay chữ ê rồi đến đây tranh tài với ta!",
        "Chà chà! Dũng thông minh thật đấy, xong ngay chữ ê rồi! Nào, tiến sát lại đây tiếp chiêu sấm sét của ta!",
        "Chà chà! Dũng thông minh thật đấy, xong ngay chữ ê rồi! Nào, tiến sát lại đây tiếp chiêu sấm sét của ta!"
    ),
    (
        "i", "i", "i", "Đầu Lâu Hải Tặc Sắt",
        "Ha ha ha! Thuyền trưởng Hải Tặc ta đang giữ chiếc Mũ Giáp Đầu Rồng! Học được chữ i đi Dũng, rồi ta cho ngươi đấu giành kho báu!",
        "Ha ha ha! Thuyền trưởng Hải Tặc ta đang giữ chiếc Mũ Giáp Đầu Rồng! Học được chữ i đi Dũng, rồi ta cho ngươi đấu giành kho báu!",
        "Trời đất ơi! Dũng hạ gục thử thách chữ i nhanh thế! Xông lên nào chiến binh, kho báu Mũ Rồng đang chờ ngươi!",
        "Trời đất ơi! Dũng hạ gục thử thách chữ i nhanh thế! Xông lên nào chiến binh, kho báu Mũ Rồng đang chờ ngươi!"
    ),
    (
        "u", "u", "u", "Bạch Tuộc Vũ Trụ Tím",
        "Vù vù! Ta đến từ ngoài hành tinh! Dũng kia, ngươi có chinh phục nổi chữ u để lấy Súng Lục Vũ Trụ không?",
        "Vù vù! Ta đến từ ngoài hành tinh! Dũng kia, ngươi có chinh phục nổi chữ u để lấy Súng Lục Vũ Trụ không?",
        "Không thể tin nổi! Dũng học xong chữ u rồi à? Mau tiến vào đây đấu với Bạch Tuộc Vũ Trụ ta!",
        "Không thể tin nổi! Dũng học xong chữ u rồi à? Mau tiến vào đây đấu với Bạch Tuộc Vũ Trụ ta!"
    ),
    (
        "uw", "ư", "ư", "Chiến Binh Xương Khủng Long",
        "Gào! Khủng Long Xương ta đang canh giữ thanh Kiếm Năng Lượng! Dũng muốn lấy kiếm thì phải học thuộc chữ ư ngay!",
        "Gào! Khủng Long Xương ta đang canh giữ thanh Kiếm Năng Lượng! Dũng muốn lấy kiếm thì phải học thuộc chữ ư ngay!",
        "Gào! Dũng đã làm chủ được chữ ư rồi sao? Tiến tới đây hạ gục ta và lấy thanh Kiếm Năng Lượng đi!",
        "Gào! Dũng đã làm chủ được chữ ư rồi sao? Tiến tới đây hạ gục ta và lấy thanh Kiếm Năng Lượng đi!"
    ),
    (
        "b", "b", "bờ", "Đấu Sĩ Bò Tót Sắt",
        "Phì phò! Đấu Sĩ Bò Tót ta chỉ đấu với người thuộc chữ b! Dũng kia, chứng minh bản lĩnh của ngươi đi nào!",
        "Phì phò! Đấu Sĩ Bò Tót ta chỉ đấu với người thuộc chữ bờ! Dũng kia, chứng minh bản lĩnh của ngươi đi nào!",
        "Quá đỉnh! Dũng chinh phục xong chữ b rồi! Nào, giơ kiếm tiến thẳng vào đây phân thắng bại với Bò Tót ta!",
        "Quá đỉnh! Dũng chinh phục xong chữ bờ rồi! Nào, giơ kiếm tiến thẳng vào đây phân thắng bại với Bò Tót ta!"
    ),
    (
        "d", "d", "dờ", "Cá Mập Cướp Biển Cơ Khí",
        "Hừm! Dũng dám xông vào sào huyệt Cá Mập Cơ Khí ta sao? Học xong chữ d đi, rồi xem ai mạnh hơn ai!",
        "Hừm! Dũng dám xông vào sào huyệt Cá Mập Cơ Khí ta sao? Học xong chữ dờ đi, rồi xem ai mạnh hơn ai!",
        "Ha ha! Chữ d quá dễ với Dũng đúng không? Hãy lao vào đây và tiếp chiêu của Cá Mập Cơ Khí ta!",
        "Ha ha! Chữ dờ quá dễ với Dũng đúng không? Hãy lao vào đây và tiếp chiêu của Cá Mập Cơ Khí ta!"
    ),
    (
        "dd", "đ", "đờ", "Rồng Lửa Nhí Tinh Nghịch",
        "Khè khè! Rồng Lửa ta đang giữ Đôi Cánh Rồng Cơ Khí cực ngầu! Dũng học được chữ đ thì ta mới cho đấu đấy!",
        "Khè khè! Rồng Lửa ta đang giữ Đôi Cánh Rồng Cơ Khí cực ngầu! Dũng học được chữ đờ thì ta mới cho đấu đấy!",
        "Ái chà! Dũng giải xong chữ đ rồi kìa! Nào chiến binh dũng cảm, tiến lên chiến đấu giành Đôi Cánh Rồng đi!",
        "Ái chà! Dũng giải xong chữ đờ rồi kìa! Nào chiến binh dũng cảm, tiến lên chiến đấu giành Đôi Cánh Rồng đi!"
    ),
    (
        "m", "m", "mờ", "Xe Tăng Rô-bốt Mắt Laze",
        "Rầm rầm! Xe Tăng Rô-bốt ta đã nạp đầy pháo la-ze! Tên Dũng kia, muốn vượt qua ta thì phải học được chữ m trước đã!",
        "Rầm rầm! Xe Tăng Rô-bốt ta đã nạp đầy pháo la-ze! Tên Dũng kia, muốn vượt qua ta thì phải học được chữ mờ trước đã!",
        "Báo động đỏ! Dũng đã vượt qua bài học chữ m! Hãy tiến đến và thử sức với Pháo Đài Xe Tăng ta đi!",
        "Báo động đỏ! Dũng đã vượt qua bài học chữ mờ! Hãy tiến đến và thử sức với Pháo Đài Xe Tăng ta đi!"
    ),
    (
        "n", "n", "nờ", "Pháp Sư Bóng Đêm Mũ Nhọn",
        "Úm ba la! Pháp Sư Bóng Đêm ta yểm phép chữ n lên con đường này! Dũng có đủ tài trí phá giải chữ n không?",
        "Úm ba la! Pháp Sư Bóng Đêm ta yểm phép chữ nờ lên con đường này! Dũng có đủ tài trí phá giải chữ nờ không?",
        "Ôi không! Dũng đã phá tan phép thuật chữ n rồi! Mau tiến lên đây đấu một trận công bằng với ta!",
        "Ôi không! Dũng đã phá tan phép thuật chữ nờ rồi! Mau tiến lên đây đấu một trận công bằng với ta!"
    ),
    (
        "l", "l", "lờ", "Gấu Giáp Sắt Bắc Cực",
        "Tên Dũng kia! Muốn đánh bại Gấu Giáp Sắt ta, ngươi phải học được chữ l! Mau đến đây, xem ngươi tài giỏi đến đâu!",
        "Tên Dũng kia! Muốn đánh bại Gấu Giáp Sắt ta, ngươi phải học được chữ lờ! Mau đến đây, xem ngươi tài giỏi đến đâu!",
        "Ha ha! Dũng đã học được chữ l rồi sao? Hãy tiến đến và tiếp chiêu của ta!",
        "Ha ha! Dũng đã học được chữ lờ rồi sao? Hãy tiến đến và tiếp chiêu của ta!"
    ),
    (
        "t", "t", "tờ", "Khỉ Đột Giáp Tím",
        "Ùm ùm! Khỉ Đột Giáp Tím ta đấm rung cả mặt đất! Dũng muốn nâng cấp Giày Tên Lửa ư? Học ngay chữ t đi nào!",
        "Ùm ùm! Khỉ Đột Giáp Tím ta đấm rung cả mặt đất! Dũng muốn nâng cấp Giày Tên Lửa ư? Học ngay chữ tờ đi nào!",
        "Khá lắm Dũng ơi! Chữ t đã nằm gọn trong tay ngươi! Hãy tiến vào đây so găng với Khỉ Đột ta!",
        "Khá lắm Dũng ơi! Chữ tờ đã nằm gọn trong tay ngươi! Hãy tiến vào đây so găng với Khỉ Đột ta!"
    ),
    (
        "h", "h", "hờ", "Hổ Máy Nanh Vàng",
        "Gừm! Hổ Máy Nanh Vàng ta nhanh như chớp! Dũng kia, nếu học xong chữ h, ta sẽ cho ngươi thấy tốc độ của ta!",
        "Gừm! Hổ Máy Nanh Vàng ta nhanh như chớp! Dũng kia, nếu học xong chữ hờ, ta sẽ cho ngươi thấy tốc độ của ta!",
        "Ồ! Dũng thuộc chữ h nhanh chẳng kém gì tia chớp! Mau rút vũ khí tiến lên chiến đấu với Hổ Máy ta đi!",
        "Ồ! Dũng thuộc chữ hờ nhanh chẳng kém gì tia chớp! Mau rút vũ khí tiến lên chiến đấu với Hổ Máy ta đi!"
    ),
    (
        "v", "v", "vờ", "Voi Chiến Giáp Đồng",
        "Rống! Voi Chiến Giáp Đồng ta cao lớn như ngọn núi! Dũng phải vượt qua thử thách chữ v mới đủ sức đấu với ta!",
        "Rống! Voi Chiến Giáp Đồng ta cao lớn như ngọn núi! Dũng phải vượt qua thử thách chữ vờ mới đủ sức đấu với ta!",
        "Hoan hô sức mạnh của Dũng! Ngươi đã chinh phục được chữ v! Tiến lên đây hạ gục Voi Chiến ta xem nào!",
        "Hoan hô sức mạnh của Dũng! Ngươi đã chinh phục được chữ vờ! Tiến lên đây hạ gục Voi Chiến ta xem nào!"
    ),
    (
        "k", "k", "ca", "Kỵ Sĩ Bóng Tối Giáp Đen",
        "Keng! Ta là Kỵ Sĩ Bóng Tối! Thanh kiếm đỏ này chỉ đấu với ai giải mã được chữ k! Dũng, ngươi sẵn sàng chưa?",
        "Keng! Ta là Kỵ Sĩ Bóng Tối! Thanh kiếm đỏ này chỉ đấu với ai giải mã được chữ ca! Dũng, ngươi sẵn sàng chưa?",
        "Rất có khí phách! Dũng đã học xong chữ k rồi! Nào, hãy bước lên và giao đấu kiếm thuật với ta!",
        "Rất có khí phách! Dũng đã học xong chữ ca rồi! Nào, hãy bước lên và giao đấu kiếm thuật với ta!"
    ),
    (
        "g", "g", "gờ", "Chim Ưng Thép Bão Tố",
        "Chí ché! Từ trên bầu trời bão tố, Chim Ưng Thép ta thách Dũng chinh phục được chữ g đấy! Cố lên xem nào!",
        "Chí ché! Từ trên bầu trời bão tố, Chim Ưng Thép ta thách Dũng chinh phục được chữ gờ đấy! Cố lên xem nào!",
        "Xuất sắc! Dũng đã nắm vững chữ g rồi sao? Mau tiến tới và đón nhận cơn bão tấn công của ta!",
        "Xuất sắc! Dũng đã nắm vững chữ gờ rồi sao? Mau tiến tới và đón nhận cơn bão tấn công của ta!"
    ),
    (
        "p", "p", "pờ", "Phượng Hoàng Lửa Bóng Đêm",
        "Vút! Phượng Hoàng Lửa ta mang ngọn lửa bí ẩn của chữ p! Dũng kia, hãy chứng tỏ tài năng học chữ p đi nào!",
        "Vút! Phượng Hoàng Lửa ta mang ngọn lửa bí ẩn của chữ pờ! Dũng kia, hãy chứng tỏ tài năng học chữ pờ đi nào!",
        "Chói lọi quá Dũng ơi! Ngươi vượt qua chữ p thật tuyệt vời! Tiến đến đây đọ lửa cùng Phượng Hoàng ta!",
        "Chói lọi quá Dũng ơi! Ngươi vượt qua chữ pờ thật tuyệt vời! Tiến đến đây đọ lửa cùng Phượng Hoàng ta!"
    ),
    (
        "q", "q", "cu", "Tê Giác Pháo Đài Thép",
        "Ầm! Mũi khoan của Tê Giác Thép ta xuyên thủng mọi thứ! Dũng muốn vượt qua thì phải học thuộc chữ q ngay lập tức!",
        "Ầm! Mũi khoan của Tê Giác Thép ta xuyên thủng mọi thứ! Dũng muốn vượt qua thì phải học thuộc chữ cu ngay lập tức!",
        "Ha ha! Chiến binh Dũng giỏi thật, xong ngay chữ q rồi! Xông lên đây húc nhau một trận với Tê Giác ta!",
        "Ha ha! Chiến binh Dũng giỏi thật, xong ngay chữ cu rồi! Xông lên đây húc nhau một trận với Tê Giác ta!"
    ),
    (
        "r", "r", "rờ", "Rồng Sấm Xanh Vũ Trụ",
        "Đùng đoàng! Rồng Sấm Xanh ta là hộ vệ của bầu trời! Tên Dũng kia, hãy học được chữ r để mở khóa Đại Kiếm Sấm Sét!",
        "Đùng đoàng! Rồng Sấm Xanh ta là hộ vệ của bầu trời! Tên Dũng kia, hãy học được chữ rờ để mở khóa Đại Kiếm Sấm Sét!",
        "Thật đáng nể! Dũng đã chinh phục chữ r rồi sao? Tiến lên chiến đấu nào, ta sẽ dốc toàn lực tiếp chiêu ngươi!",
        "Thật đáng nể! Dũng đã chinh phục chữ rờ rồi sao? Tiến lên chiến đấu nào, ta sẽ dốc toàn lực tiếp chiêu ngươi!"
    ),
    (
        "s", "s", "sờ", "Sư Tử Lửa Hoàng Kim",
        "Gầm vang! Ta là Sư Tử Lửa Hoàng Kim! Dũng dũng cảm ơi, muốn nhận Đôi Cánh Rồng Lửa tối thượng, hãy vượt qua chữ s!",
        "Gầm vang! Ta là Sư Tử Lửa Hoàng Kim! Dũng dũng cảm ơi, muốn nhận Đôi Cánh Rồng Lửa tối thượng, hãy vượt qua chữ sờ!",
        "Tuyệt đỉnh! Dũng đã thuộc làu chữ s rồi! Hãy tiến thẳng vào đây đối đầu với Vua Sư Tử Lửa ta!",
        "Tuyệt đỉnh! Dũng đã thuộc làu chữ sờ rồi! Hãy tiến thẳng vào đây đối đầu với Vua Sư Tử Lửa ta!"
    ),
    (
        "x", "x", "xờ", "Rô-bốt Đại Tướng Đỏ Đen",
        "Ta là Rô-bốt Đại Tướng! Chỉ còn hai cửa nữa thôi Dũng! Nếu ngươi chinh phục được chữ x, ta sẽ đích thân ra đấu!",
        "Ta là Rô-bốt Đại Tướng! Chỉ còn hai cửa nữa thôi Dũng! Nếu ngươi chinh phục được chữ xờ, ta sẽ đích thân ra đấu!",
        "Quả không hổ danh siêu anh hùng Dũng! Ngươi vượt qua chữ x rồi! Nào, tiến đến quyết đấu với Đại Tướng ta!",
        "Quả không hổ danh siêu anh hùng Dũng! Ngươi vượt qua chữ xờ rồi! Nào, tiến đến quyết đấu với Đại Tướng ta!"
    ),
    (
        "y", "y", "i dài", "Vua Rồng Thiên Hà",
        "Ta là Trùm Cuối Vua Rồng Thiên Hà! Dũng kia, muốn giành Vương Miện Vua Chữ Cái, ngươi phải chinh phục chữ y cuối cùng!",
        "Ta là Trùm Cuối Vua Rồng Thiên Hà! Dũng kia, muốn giành Vương Miện Vua Chữ Cái, ngươi phải chinh phục chữ i dài cuối cùng!",
        "Ha ha ha! Dũng đã chinh phục đủ hai mươi chín chữ cái với chữ y rồi sao? Hãy tiến lên trận chiến cuối cùng với ta!",
        "Ha ha ha! Dũng đã chinh phục đủ hai mươi chín chữ cái với chữ i dài rồi sao? Hãy tiến lên trận chiến cuối cùng với ta!"
    ),
]


async def gen_one(text: str, out_path: str):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1500:
        return True
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(text, voice="vi-VN-NamMinhNeural")
            await comm.save(out_path)
            if os.path.exists(out_path) and os.path.getsize(out_path) > 1500:
                await asyncio.sleep(0.35)
                return True
        except Exception as e:
            print(f"Retry {attempt + 1} for {os.path.basename(out_path)}: {e}", flush=True)
            await asyncio.sleep(1.5 * (attempt + 1))
    return False


async def main():
    test_f = os.path.join(AUDIO_DIR, "_test_boss.mp3")
    if os.path.exists(test_f):
        os.remove(test_f)

    js_map = {}
    jobs = []

    for (lid, ch, ph, mname, intro_disp, intro_tts, ready_disp, ready_tts) in DIALOGUES_29:
        js_map[lid] = {
            "monsterName": mname,
            "introText": intro_disp,
            "readyText": ready_disp,
            "introClip": f"boss_intro_{lid}",
            "readyClip": f"boss_ready_{lid}"
        }
        jobs.append((intro_tts, os.path.join(AUDIO_DIR, f"boss_intro_{lid}.mp3")))
        jobs.append((ready_tts, os.path.join(AUDIO_DIR, f"boss_ready_{lid}.mp3")))

    js_content = "// Bộ 29 cặp câu thoại thách đấu & khiêu chiến độc nhất cho 29 con Quái Vật\nwindow.BOSS_DIALOGUES = " + json.dumps(js_map, ensure_ascii=False, indent=2) + ";\n"
    with open(JS_OUT, "w", encoding="utf-8") as f:
        f.write(js_content)

    ok = 0
    for idx, (txt, out_p) in enumerate(jobs, 1):
        if await gen_one(txt, out_p):
            ok += 1
        if idx % 10 == 0 or idx == len(jobs):
            print(f"Progress: {ok}/{idx} boss clips ready", flush=True)
    print(f"Generated {ok}/{len(jobs)} epic NamMinh boss voice clips + js/boss_dialogues.js!", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
