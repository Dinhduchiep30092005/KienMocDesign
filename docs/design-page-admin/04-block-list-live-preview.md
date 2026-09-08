# Task 04 — Danh sách block kéo-thả + Live Preview qua postMessage

## Mục tiêu
Hoàn thiện cột trái (danh sách block) và cột giữa (preview) của trình sửa 3 cột, với preview cập nhật theo thời gian thực — không phải save xong mới thấy.

## Việc cần làm

### 1. Cột trái — danh sách block
- Kéo-thả đổi thứ tự block (dùng thư viện dnd có sẵn, vd `@dnd-kit`).
- Mỗi item có nút `⋮` mở menu: Nhân bản, Xoá, Ẩn/Hiện.
- Nút "+ Thêm block" mở bảng chọn dạng lưới có ảnh thumbnail minh hoạ từng trong 18 loại section (chọn bằng mắt, không đọc tên component).
- Xoá block cần xác nhận (không xoá nhầm 1 click).

### 2. Cột giữa — Preview
- iframe load trang thật, có toggle 390px (mobile) / 1440px (desktop).
- **Không** re-fetch trang sau mỗi lần sửa field. Thay vào đó:
  - Cha (trình sửa) gửi state `body[]` hiện tại vào iframe qua `window.postMessage`.
  - Trang preview (route riêng hoặc chính route thật với flag `?preview=1`) lắng nghe message, override data runtime để render tạm thời trong bộ nhớ trình duyệt, không ghi file.
- Debounce việc gửi postMessage khi gõ text/richtext (vd 300ms) để tránh render lại liên tục.
- Khi đổi thứ tự block ở cột trái → preview cập nhật ngay theo thứ tự mới.

### 3. Đồng bộ 3 cột
- Chọn block ở cột trái ↔ cột phải hiện đúng form ↔ preview scroll/highlight tới đúng vị trí block đó (nice-to-have, không bắt buộc ở bản đầu).

## Tiêu chí hoàn thành
- [ ] Kéo đổi thứ tự 2 block → preview cập nhật thứ tự ngay, không cần thao tác thêm.
- [ ] Sửa 1 field text → preview đổi nội dung trong < 1 giây, không thấy trang reload trắng.
- [ ] Thêm block mới từ bảng chọn có ảnh → xuất hiện đúng vị trí, đúng loại.
- [ ] Xoá block → có bước xác nhận, preview cập nhật đúng.
- [ ] Toggle 390px/1440px → preview đổi kích thước khung đúng, không vỡ layout.
