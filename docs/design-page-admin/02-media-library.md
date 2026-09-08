# Task 02 — Thư viện Media + Upload

## Mục tiêu
Trang `/admin/media`: xem, upload, copy đường dẫn ảnh trong `public/files/` (121 ảnh, 93 MB hiện tại).

## Việc cần làm

### 1. Lưới hiển thị
- Grid thumbnail ảnh, lazy load (93 MB không nên load full 1 lần).
- Hiển thị: tên file, dung lượng, kích thước (width x height nếu đọc được).
- Ô tìm kiếm theo tên file.
- Click ảnh → modal xem full + nút "Copy URL" (copy `/files/...`).

### 2. Upload
- Kéo-thả hoặc chọn file (multi-upload).
- Giới hạn định dạng (jpg/png/webp) và dung lượng tối đa mỗi ảnh — đặt ngưỡng hợp lý (vd 5–10 MB) để tránh phình thư mục.
- Optional nhưng nên có: resize/convert sang webp khi upload để không kéo dung lượng repo lên quá nhanh.
- Tên file: tránh trùng (thêm hậu tố ngẫu nhiên/timestamp nếu trùng), tránh ký tự đặc biệt/khoảng trắng.

### 3. Xoá ảnh (cẩn trọng)
- Trước khi cho xoá thật: kiểm tra ảnh có đang được tham chiếu trong `categories.json`/`posts.json`/`contact.json` không.
- Nếu đang dùng → cảnh báo rõ "ảnh này đang dùng ở N chỗ", chặn xoá hoặc bắt xác nhận rất rõ ràng.
- Đây là bản rút gọn của "orphan reference check" sẽ làm đầy đủ hơn ở Task 07, nhưng chiều xoá ảnh nên chặn sớm từ đây vì hậu quả (ảnh vỡ trên trang thật) là ngay lập tức và dễ thấy nhất.

## Tiêu chí hoàn thành
- [ ] Upload 1 ảnh mới → xuất hiện trong lưới ngay, không cần reload thủ công server.
- [ ] Copy URL ảnh → dán vào field ảnh ở trang khác dùng được luôn.
- [ ] Thử xoá 1 ảnh đang được dùng trong `categories.json` → bị cảnh báo/chặn.
- [ ] Upload file quá dung lượng/định dạng sai → bị từ chối kèm thông báo rõ ràng.
