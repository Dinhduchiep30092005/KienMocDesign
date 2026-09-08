# Task 06 — Menu (kéo-thả) + Cài đặt chung

## Mục tiêu
Hoàn thiện `/admin/menu` và `/admin/settings` — 2 trang nhỏ, độ ưu tiên thấp hơn block editor nhưng cần thiết để admin không phải sửa JSON tay cho 2 phần này.

## Việc cần làm

### 1. `/admin/menu`
- Kéo-thả để đổi `sortOrder` giữa các trang.
- Kéo-thả để đổi phân cấp cha/con (`parentId`) — cho phép kéo 1 item vào trong 1 item khác để biến thành menu con, kéo ra ngoài để thành menu gốc.
- Preview cây menu ngay trong trang (dạng danh sách thụt lề, không cần render menu thật).
- Validate: không cho tạo vòng lặp cha-con (item tự làm cha/con của chính nó qua nhiều cấp).

### 2. `/admin/settings`
- Form sửa `contact.json`: email, điện thoại, địa chỉ, link Google Maps.
- Validate định dạng cơ bản: email đúng format, số điện thoại chỉ số/dấu hợp lệ, link Maps phải là URL hợp lệ.
- Preview nhỏ (vd hiện thử footer/section liên hệ) nếu không tốn nhiều effort thêm; bỏ qua nếu không có sẵn component tái dùng được.

## Tiêu chí hoàn thành
- [ ] Kéo đổi thứ tự 2 mục menu → menu thật trên site đổi đúng thứ tự.
- [ ] Kéo 1 mục vào làm con của mục khác → menu thật hiện đúng dropdown/submenu.
- [ ] Cố tạo vòng lặp cha-con → bị chặn, có thông báo lỗi.
- [ ] Sửa email/điện thoại trong Settings → cập nhật đúng trên trang liên hệ thật.
- [ ] Nhập email sai định dạng → bị chặn trước khi lưu.
