# Task 01 — Danh sách Trang/Bài viết + sửa trường đơn giản

## Mục tiêu
Dựng 2 bảng quản lý cơ bản (giống `wp-admin/edit.php`) trước khi đụng tới trình sửa block phức tạp: `/admin/pages` và `/admin/posts`.

## Việc cần làm

### 1. `/admin/pages`
- Bảng liệt kê 17 trang từ `categories.json`: Tên, Slug, Hiện/Ẩn (`isDisplay`), Số block (đếm `body.length`), thứ tự (`sortOrder`).
- Hover row hiện action: Sửa (→ `/admin/pages/[slug]`), Xem (mở trang thật tab mới).
- Toggle nhanh Hiện/Ẩn ngay trên bảng (không cần vào trang sửa).
- Sắp xếp mặc định theo `sortOrder`.

### 2. `/admin/posts`
- Bảng 77 bài: Tên, Slug, Chuyên mục, Ảnh bìa (thumbnail nhỏ), ngày sửa gần nhất (nếu có).
- Bộ lọc theo chuyên mục (dropdown).
- Sửa nhanh (inline hoặc modal) cho: tên, slug, ảnh bìa — không đụng tới cấu trúc block của bài (bài viết ở đây coi như card đơn giản, không cần block editor).
- Validate slug: không trùng, không khoảng trắng/ký tự đặc biệt.

### 3. API ghi dữ liệu (dùng chung, tối giản trước, sẽ nối với Task 05)
- `PATCH /api/admin/pages/[slug]` — cập nhật field đơn giản (isDisplay, sortOrder, tên).
- `PATCH /api/admin/posts/[id]` — cập nhật tên/slug/ảnh bìa.
- Chưa cần validate zod đầy đủ ở bước này (sẽ hoàn thiện ở Task 05), nhưng phải chặn ghi đè field lạ ngoài whitelist.

## Tiêu chí hoàn thành
- [ ] Đổi `isDisplay` của 1 trang trên bảng → trang đó biến mất/xuất hiện trên menu thật.
- [ ] Đổi tên + slug 1 bài viết → cập nhật đúng, không làm hỏng các bài khác.
- [ ] Lọc bài viết theo chuyên mục ra đúng kết quả.
- [ ] Sửa field không có trong whitelist qua API trực tiếp (curl) → bị từ chối.
