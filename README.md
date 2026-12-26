# Dạ Sắc

Mod giao diện cho **Vạn Kiếp Tu Tiên (Myriad Fates: Path to Immortality)**. Chọn một trong ba bảng màu tối hoặc tự phối màu ngay trong game. Không thay đổi chỉ số, lối chơi hay tệp lưu nhân vật.

## Cài nhanh bằng link trên điện thoại và máy tính

Sao chép đường dẫn dưới đây, không cần mở link hay tải ZIP thủ công:

```text
https://raw.githubusercontent.com/longvuu/da-sac/main/da-sac
```

1. Trong game, mở **Cấu hình → Mods → Cài mod**.
2. Dán link vào ô **Dán link tới .zip / .js**, nhấn **Cài** và xác nhận **Cài Dạ Sắc**.
3. Bật **Dạ Sắc** rồi nhấn **Tải lại**. Nhấn tên mod để chọn giao diện.

Game tự tải cả gói từ link không đuôi. Để cập nhật, chọn **Kiểm bản mới** trong mục Mods. Không cài thêm bản ZIP hay thư mục nếu đã dùng link. Nếu đang dùng thư mục `mods/da_sac/` trên Windows, hãy dùng một cách cài duy nhất.

## Cài bằng tệp ZIP

**[Tải da_sac.zip bản mới nhất](https://github.com/longvuu/da-sac/releases/latest/download/da_sac.zip)** · [Các phiên bản](https://github.com/longvuu/da-sac/releases)

1. Tải `da_sac.zip` ở liên kết trên. Không cần giải nén.
2. Trong game, mở **Cấu hình → Mods → Cài mod → Chọn tệp .zip / .js**. Chọn `da_sac.zip` và xác nhận **Cài**.
3. Bật **Dạ Sắc** rồi nhấn **Tải lại**.
4. Vào lại **Cấu hình → Mods**, nhấn tên **Dạ Sắc** để mở **Tùy chọn**. Chọn giao diện và nhấn **Tải lại** khi đổi chế độ.

**Cài thủ công trên Windows:** thay cho bước 2, đặt `da_sac.zip` vào thư mục `mods` cạnh `MyriadFates.exe`, rồi mở lại game. Nếu dùng mã nguồn, đặt các tệp ở `mods/da_sac/` sao cho có `mods/da_sac/mod.yaml`. Không cài cùng lúc cả bản thư mục và bản ZIP.

**Cập nhật:** cài lại ZIP mới bằng cùng cách đã dùng. Với bản thư mục, thay thư mục `da_sac` cũ bằng bản mới. Không cần sửa `app.asar`.

## Chọn giao diện

| Giao diện | Màu sắc |
| --- | --- |
| Mặc Ngọc | Nền xanh ngọc tối, chữ trắng ngà. Mặc định khi bật mod. |
| Trăng Lam | Nền xanh đêm, điểm nhấn xanh nhạt. |
| Trầm Hương | Nền nâu ấm, điểm nhấn cam đào. |
| Tự phối | Tạo bảng màu tối riêng, bắt đầu từ Mặc Ngọc. |
| Giấy gốc | Trở về giao diện sáng của game, giữ lại bảng màu đã lưu. |

**Tăng tương phản** làm viền rõ hơn, bỏ độ trong của khung bản đồ và dùng màu chữ chính cho cả chữ phụ và chữ mờ. Tùy chọn này không áp dụng cho Giấy gốc.

## Bản đồ tối

**Bản đồ theo giao diện** bật sẵn. Nền đất, biển, núi rừng và tên địa danh đổi màu theo giao diện. Trong **Tự phối**, chỉnh **Nền**, **Thẻ và ô nhập** và **Chữ chính**, rồi nhấn **Lưu và áp dụng** để đổi màu bản đồ ngay. Ký hiệu nhân vật, sự kiện và địa điểm vẫn phân biệt bằng màu.

Muốn dùng giao diện tối nhưng giữ bản đồ sáng, tắt **Bản đồ theo giao diện** rồi nhấn **Tải lại**. Chọn **Giấy gốc** để khôi phục cả giao diện lẫn bản đồ gốc.

**Trên điện thoại:** tên địa danh được tăng tương phản. Nếu kéo hoặc thu phóng bản đồ bị chậm, hãy tắt **Bản đồ theo giao diện**. Bảng màu hỗ trợ cả màn hình dọc và ngang. Khi màn hình thấp, cuộn xuống cuối bảng để lưu.

## Tự phối màu trong game

1. Chọn **Tự phối · Màu của bạn** trong tùy chọn của Dạ Sắc và nhấn **Tải lại**.
2. Mở **Bảng màu Dạ Sắc** từ nút **Mod** trong lúc chơi hoặc từ mục **Dạ Sắc** trên màn hình Mods.
3. Nhấn ô màu để chọn hoặc nhập mã `#RRGGBB`, ví dụ `#A3C6FF`. Xem trước màu nền, thẻ, chữ, màu nhấn và các màu trạng thái ở đầu bảng. Tắt **Tăng tương phản** để chỉnh riêng chữ phụ và chữ mờ.
4. Nhấn **Lưu và áp dụng** để đổi màu ngay, không phải tải lại. Đóng bảng khi chưa lưu để hủy thay đổi. Muốn quay về Mặc Ngọc, nhấn **Đặt lại** rồi **Lưu và áp dụng**.

Nếu không lưu được, kiểm tra mã màu và độ tương phản: chữ chính và màu nhấn phải sáng hơn cả nền lẫn thẻ với tỷ lệ ít nhất **3:1**. Bảng màu được lưu riêng trên máy hoặc trình duyệt hiện tại, không nằm trong tệp lưu nhân vật.

## Tắt hoặc gỡ

Tắt **Dạ Sắc** trong **Cấu hình → Mods** rồi tải lại. Để gỡ, dùng **Gỡ** nếu cài trong game hoặc xóa đúng tệp ZIP/thư mục của mod nếu cài thủ công.

Mod chỉ đổi cách hiển thị, không thay dữ liệu bản đồ, vị trí địa danh hay luật di chuyển. Nếu màu hiển thị khác dự kiến, thử tắt các mod giao diện khác và tải lại.
