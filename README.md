# Đồng Tu · longvuu

Đồng Tu **3.6.16** cho **Vạn Kiếp Tu Tiên 0.3.7c** trên máy tính và điện thoại. Nhánh này dành cho người chơi. **Cập nhật cả client và host lên 3.6.16**, dùng cùng bản game. Giữ nguyên nhân vật, tài khoản và thế giới; host tự sao lưu trước khi chuyển từ game cũ. [Dạ Sắc độc lập ở nhánh main](https://github.com/longvuu/da-sac/tree/main).

Bản 3.6.16 cập nhật runtime và dữ liệu cho game 0.3.7c (build 2027-01-01T08:47:17Z-622842cf6). Giữ bản vá khôi phục chữ nhật ký, thông báo và nhiệm vụ sau khi nhận JSON từ host, tránh lỗi giao diện lúc vào phòng. Cần cập nhật cả mod người chơi và runtime máy chủ. Host sao lưu trước khi chuyển từ 0.3.7b hoặc các bản cũ hơn; giữ tài khoản, nhân vật, ngự linh và tiến độ.

Trợ lý săn tự động chờ game tính xong độ nguy hiểm trước khi chọn. Bí Thuật tính theo giới hạn đan: tối đa 3 loại, trong đó tối đa 2 loại cộng tỉ lệ. Nếu báo thiếu sự kiện, kiểm tra bản game và bật đủ mod nội dung như host trước khi vào lại. Không cần xóa kiếp.

Trong **Cấu hình → Mods → Cài mod**, dán đường dẫn dưới đây, xác nhận cài, bật Đồng Tu và tải lại game:

```text
https://raw.githubusercontent.com/longvuu/da-sac/dong-tu/dong_tu.zip
```

Chỉ cài một bản Đồng Tu. Nếu cài bằng thư mục cạnh game, hãy chuyển thư mục `dong_tu` ra khỏi `mods` trước khi dùng link. Không xóa dữ liệu lưu. Tắt mod thay bản đồ. Đã tích hợp Dạ Sắc, Dịch Tiên Bí Thuật và Linh Điền Quản Gia; tắt bản Bí Thuật riêng, các trợ lý Vạn Kiếp/Mèo riêng và các tiện ích trùng để không nạp hai lần.

Bản cài bằng link kiểm tra `dong-tu.json` khi mở game. Nếu có phiên bản mới tương thích, mod mở màn Mods khi rảnh và dùng chức năng nâng cấp của game. Tải lại game khi thuận tiện để dùng bản mới. Tắt trong **Mods → Đồng Tu → Tự cập nhật Đồng Tu từ GitHub**. Nếu không thể tự cài, mở dòng mod và chọn **Kiểm bản mới**. Máy chủ do chủ phòng cập nhật riêng.

Chọn **Vào Đồng Tu**, nhập địa chỉ và đăng ký hoặc đăng nhập. Dùng `wss://` khi kết nối qua Internet; chỉ dùng `IP:cổng` trực tiếp trên mạng tin cậy. Không lưu tài khoản trên máy dùng chung.

Trên điện thoại, mở [game web](https://van-kiep-tu-tien.vuhaiquan2k1.workers.dev/) cùng phiên bản, cài bằng link trên rồi chọn **Vào Đồng Tu**. Trang HTTPS cần máy chủ `wss://tên-miền:cổng` có chứng chỉ TLS hợp lệ. Client tự chọn WSS khi nhập địa chỉ không có giao thức trên trang HTTPS; `ws://` bị chặn với hướng dẫn cụ thể. Không thể dùng cổng WS thường: chỉ thêm `wss://` vào IP:cổng không bật được TLS trên host. Chủ phòng cần cấu hình TLS hoặc proxy WSS rồi cung cấp địa chỉ đúng; xem [hướng dẫn máy chủ](https://github.com/longvuu/dong-tu-elysiannode#kết-nối-điện-thoại-qua-wss). Không tắt bảo mật trình duyệt để kết nối. Rời server trên máy cũ trước khi đổi thiết bị. Nhân vật được tải từ máy chủ, không cần chép save.

**Dịch Tiên Bí Thuật** gộp hai bộ công cụ trong một bảng: **Tính toán và lộ trình** kế thừa Trợ lý Vạn Kiếp 8.97.0 của Kdarknessk, lấy từ [nguồn gói ModsPublic](https://github.com/kdarknessk1402/ModsPublic); **Tự động và tra cứu** kế thừa Trợ Lý Mèo 5.6.6 của Mèo Lão Tổ. Mở từ nút **Bí Thuật** trên thanh nhanh hoặc trong Đồng Tu. Chỉ có một công tắc **Dịch Tiên Bí Thuật** trong Mods → Đồng Tu; tải lại sau khi đổi. Đã bỏ Hub, bộ Trợ Lý VKTT 7.12.4 cũ và các nút trợ lý riêng.

Bí Thuật tra cứu và tính thử trên dữ liệu nhân vật; các chuỗi thao tác cần kết quả đồng bộ ngay không chạy khi kết nối Đồng Tu. **Tự mua bán** là luồng riêng trên máy chủ: tìm hàng mua rẻ và nơi bán có lời, đi tới tiệm, kiểm lại giá rồi mua/bán bằng luật của game. Không phải tự làm công hoặc phát tiền.

Trong **Nhân vật**, dùng Đạo lữ, Duyên Sự Lục và Tông vụ; Tông chủ hoặc Lão tổ có thể mở Kho Tông. Tắt bản rời Đa Duyên Đạo Lữ và Tông Môn Mở Rộng.

## PvP giao hữu trên bản đồ

Mở **PvP trên bản đồ** trong Đồng Tu, chọn đạo hữu cùng vị trí và gửi lời mời giao đấu. Trận chỉ bắt đầu khi bên kia đồng ý. Hai bên chọn hành động theo lượt; có thể nhận thua để kết thúc. Không thể đồng thời tự mua bán, giao dịch, trợ chiến hoặc sẵn sàng đồng tu.

Máy chủ dựng bản sao chiến đấu từ nhân vật đã lưu và xử lý kết quả; không lấy chỉ số tự gửi từ máy khách. Đây là giao hữu: không mất nhân vật, máu thật, vật phẩm hay linh thạch, không dùng vật phẩm tiêu hao. Dùng host và mod người chơi 3.6.16, cùng game 0.3.7c.

## Đổi ngoại hình

Bản công khai **không kèm mã hoặc tài nguyên Chân Dung**. Muốn đổi diện mạo, cài [Chân Dung / Quỷ Cốc Dị Dung của Julytus](https://github.com/Julytus/Myriad-Fates-Mod/tree/chan-dung-tao-hinh) riêng theo hướng dẫn của tác giả rồi tải lại game. Không cài hai bản Chân Dung cùng lúc.

Mở **Sửa Tạo hình** trong Đồng Tu (hoặc **K → Tạo hình**), chọn chân dung hoặc các mảnh tạo hình rồi bấm **Lưu cho kiếp này**. Khi đang ở Đồng Tu, đợi máy chủ xác nhận trước khi rời phòng hoặc đổi thiết bị; lựa chọn được lưu cùng nhân vật trên host. Chỉ thay ngoại hình, không đổi giới tính, tuổi, tư chất, chỉ số hay tiến độ tu luyện. Ảnh và khả năng hiển thị phụ thuộc gói Chân Dung đã cài trên từng thiết bị; Đồng Tu không phát hành lại kho ảnh của tác giả.

## Tự mua bán chênh lệch

Đăng nhập host 3.6.16 rồi mở **Đồng Tu → Tự mua bán**. Mặc định là **Kiếm tiền nhanh**: chỉ đặt mục tiêu lãi rồi bấm **Bắt đầu kiếm tiền**. Chế độ này chạy tối đa 5 chuyến, dùng tối đa 60% số dư mỗi chuyến, giữ lại 100 linh thạch khi mua và 15 năm thọ; vẫn cần có vốn và không bảo đảm tìm được chuyến lời. Chọn **Tùy chỉnh** để đặt đầy đủ phạm vi đi mua/bán, vốn được dùng, số linh thạch và thọ nguyên cần giữ, lãi tối thiểu, giới hạn hàng mỗi chuyến và số chuyến. Đổi qua lại hai chế độ không xóa các ô tùy chỉnh đang nhập. Máy chủ dò chuyến mua rẻ ở tiệm này, bán có lời ở tiệm khác theo giá và độ ngập chợ của game, tương tự Auto Buôn Bán của Trợ Lý VKTT 7.12.4.

Giá khi dò chỉ là ước tính. Máy chủ kiểm lại giá và hàng tồn khi tới tiệm; chỉ bán phần hàng auto vừa mua, không bán đồ cũ trong túi. Nếu bên mua từ chối hoặc giá xuống dưới vốn, giữ hàng và tìm nơi bán khác trong phạm vi. Đi đường vẫn tốn thời gian và chịu các biến cố của game; lợi nhuận hàng không bao gồm chi phí duy trì khi đi đường.

Gặp trận đánh, biến cố cần lựa chọn, thiếu vốn/chỗ túi/thọ nguyên, thao tác khác hoặc mất kết nối thì dừng. Không chạy offline, tự đánh quái hoặc tự quyết định sự kiện. Khi dừng sau khi mua, hàng chưa bán vẫn ở trong túi. Host cũ chỉ có tự làm công không hỗ trợ tính năng này; cần cập nhật host, không thể chỉ cập nhật mod người chơi.

## Giao diện và tiện ích

Bản 3.6.8 làm lại phân cấp màn Nhân vật: chân dung có khu vực riêng, tên và cảnh giới rõ hơn, nhóm chỉ số có nền nhẹ và khoảng cách dễ đọc. Túi đồ và Kinh lịch bỏ viền đá trắng chói; giữ hình nhân vật và trục cuộn. Bí Thuật, Đạo lữ, Duyên Sự Lục, Tông môn và Linh điền được chỉnh lại thẻ nội dung, điều khiển và bố cục màn nhỏ. Các chỉnh sửa giao diện này được giữ trong 3.6.16; lần nâng game lên 0.3.7c cần cập nhật cả host, không tạo lại dữ liệu. Giữ thiết kế bảng Đồng Tu/chat nền liền, ít khung nút và không lấy viền giấy sáng của bảng mod. Giữ bản sửa nền giấy trắng đi cùng chữ sáng khi dùng Chân Dung cài riêng. Các bảng và phần giấy của cuộn Nhân vật theo đúng bảng màu Dạ Sắc; trục cuộn giữ màu và vân gốc, không bị nhuộm đen. Giữ nguyên tranh, hình nhân vật và trục cuộn; khung con dùng viền mỏng theo bảng màu. Chọn **Giấy gốc** vẫn dùng giao diện sáng. Bản công khai chỉ thêm quy tắc phối màu, không kèm mã hoặc ảnh Chân Dung.

Nút **Chat** và **Bí Thuật** nằm trên thanh nhanh. Khi online, bảng Đồng Tu mở vào chat; đạo hữu và tu luyện nằm ở thẻ riêng. Kênh **Thế giới** và **Liên server** giữ nháp riêng khi đổi kênh, đóng/mở bảng hoặc kết nối lại trong phiên game. Nháp không được lưu qua tải lại trang. Có báo tin chưa đọc và nút **Đến mới nhất**; đang đọc tin cũ thì không tự kéo xuống cuối. Mỗi kênh giữ tối đa 80 tin trong phiên, tin nhắn tối đa 180 ký tự. Liên server cần chủ host nối kênh; không kết nối thì vẫn chat được trong Thế giới.

Chọn bảng màu trong **Mods → Đồng Tu → Dạ Sắc · Giao diện**. Các bảng màu tối dùng chữ và màu nhấn dịu hơn; cuộn Nhân vật, Tạo hình, khung Chân Dung, menu địa điểm và các tiện ích dùng nền tối, không phủ tối lên tranh hoặc chân dung. Chọn **Giấy gốc** để giữ giao diện sáng. Giữ đủ 352 tranh Đa Duyên Đạo Lữ; không thay tranh hoặc chân dung của tiện ích này.

## Ghi công

- **longvuu** — Đồng Tu và [Dạ Sắc](https://github.com/longvuu/da-sac).
- **Hải Quân** — [Vạn Kiếp Tu Tiên](https://vuhaiquan2001.itch.io/myriad-fates-path-to-immortality), API mod và gói ví dụ.
- **Minhndt3 · Kỹ Sư Claude** — Trợ Lý VKTT 7.12.4; tham khảo cơ chế Auto Buôn Bán mua rẻ, bán chênh lệch cho bản máy chủ Đồng Tu.
- **Thiên Huyên** — Linh Điền Quản Gia 1.1.0 và Đa Duyên Đạo Lữ 1.5.2 (gồm hình ảnh).
- **Kdarknessk** — [Trợ lý Vạn Kiếp 8.97.0 và nguồn gói ModsPublic](https://github.com/kdarknessk1402/ModsPublic). **huuhoang1325-beep** — ý tưởng Tool gốc được tác giả ghi công.
- **ChatGPT** — Tông Môn Mở Rộng 0.7.11, bản tích hợp 0.7.12.
- **Mèo Lão Tổ · Group Vạn Kiếp Tu Tiên** — [Hỗ Trợ Tân Thủ / Trợ Lý Mèo](https://github.com/anhluanqn1992-star/vktt-mod) 5.6.6.
- **Julytus** — [Chân Dung / Quỷ Cốc Dị Dung](https://github.com/Julytus/Myriad-Fates-Mod/tree/chan-dung-tao-hinh), cài riêng từ tác giả; tham khảo cách cập nhật qua màn Mods. Bản công khai không phân phối lại mã hoặc hình ảnh Chân Dung.
- Tham khảo trong các bản trước: **Nam Việt Modding** — Nam Việt Tu Tiên; **Thái Bình Dương · Diệt Thiên Đạo (kỹ năng 3D)** — Vạn Kiếp Họa Đồ Giám.

Đây không phải sản phẩm chính thức của nhà phát triển game. Quyền đối với từng tác phẩm thuộc về tác giả tương ứng. Danh sách ghi công không thay cho giấy phép phân phối lại.
