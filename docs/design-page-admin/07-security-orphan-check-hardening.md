# Task 07 — Bảo mật API + Kiểm tra tham chiếu mồ côi (orphan reference) + Rà soát trước go-live

## Mục tiêu
Rà soát lại các điểm rủi ro dễ bị bỏ sót khi build nhanh 6 task trước, trước khi đưa admin vào dùng thật.

## Việc cần làm

### 1. Rà soát bảo mật API (bổ sung/kiểm tra chéo với Task 00)
- Liệt kê toàn bộ route dưới `/api/admin/*` → xác nhận từng route đều nằm trong `matcher` của middleware, test bằng cách gọi trực tiếp (curl/Postman) không cookie cho từng route, không chỉ test qua UI.
- Rate limit cơ bản cho `/admin/login` (chặn brute-force mật khẩu) — vd giới hạn số lần thử sai trong 1 khoảng thời gian.
- Session hết hạn hợp lý (vd 7 ngày) + có thể revoke thủ công (đổi secret) nếu nghi lộ.

### 2. Orphan reference check (tham chiếu mồ côi)
- Viết 1 script/chức năng quét toàn bộ `categories.json` + `posts.json`:
  - Tìm mọi field kiểu `itemPicker` (chuỗi `"post-79"`, `"category-xx"`) → kiểm tra id đó còn tồn tại không.
  - Tìm mọi field ảnh (`image`, `imageList`) → kiểm tra file trong `public/files/` còn tồn tại không.
- Chạy được thủ công từ `/admin` (nút "Kiểm tra dữ liệu") lẫn tự động sau mỗi lần xoá post/ảnh (nối lại với Task 01/02 để cảnh báo sớm hơn thay vì để phát hiện sau).
- Hiển thị danh sách lỗi tìm được: trang nào, block nào, field nào, tham chiếu tới gì đã không còn tồn tại.

### 3. Rà soát trước go-live
- Kiểm tra lại toàn bộ 18 block đã có schema đầy đủ (đối chiếu bảng kiểm kê ở Task 03), không còn block nào bị bỏ sót.
- Test luồng đầy đủ 1 lần: sửa nội dung → nháp → preview → xuất bản → kiểm tra trang thật → git log có commit tương ứng.
- Backup toàn bộ `public/files/` + JSON hiện tại trước khi cho phép ghi đè lần đầu tiên qua admin (phòng trường hợp bug ở các task trước).
- Viết 1 trang README ngắn nội bộ: cách đăng nhập, cách khôi phục bản trước, cách chạy orphan check — để không phụ thuộc trí nhớ khi có sự cố.

## Tiêu chí hoàn thành
- [x] Gọi trực tiếp từng route `/api/admin/*` không cookie → tất cả đều bị chặn, không sót route nào.
      `npm run check:security` mục 1: 16 cặp (method, route) đều trả 401. Danh sách route **đọc từ
      cây thư mục lúc chạy**, không chép tay, nên route thêm sau này cũng tự động bị gõ cửa.
- [x] Thử đăng nhập sai liên tục → bị giới hạn sau N lần.
      `src/lib/login-rate-limit.ts`: 5 lần sai/IP → khoá 15 phút, trả 429 kèm `Retry-After`, và ghi
      một dòng `login-blocked` vào nhật ký. Kiểm ở mục 5 của `check:security`, gồm cả phép đối chứng
      rằng IP khác **không** bị khoá lây.
- [x] Chạy orphan check trên dữ liệu thật hiện tại → ra danh sách (nếu có) chính xác, không false positive.
      `npm run check:orphans`: 17 trang · 82 khối · 77 bài viết · 225 tham chiếu · 136 đường dẫn ảnh
      → 0 vấn đề. Script tự kiểm tra chính phép quét trên dữ liệu bịa ra, nếu không thì "0 vấn đề"
      không phân biệt được với "phép quét hỏng".
- [x] Xoá 1 post đang được itemPicker tham chiếu → được cảnh báo trước hoặc orphan check phát hiện ngay sau đó.
      Cả hai: đường ghi trả 422 (`check:e2e` mục 1), và phép quét chỉ đúng trang/khối/trường
      (`check:orphans`, phần tự kiểm tra). Xoá ảnh có `?force=1` thì thư viện hiện ngay danh sách
      những chỗ vừa gãy.
- [x] Có bản backup đầy đủ trước khi admin thật bắt đầu dùng để sửa dữ liệu production.
      `npm run backup` → `../kienmoc-backups/<dấu-thời-gian>/`, ngoài repo. Lần chạy đầu: 128 tệp,
      92,1 MB (7 tệp `src/data` + 121 ảnh).

Thêm ngoài danh sách trên, vì cùng một loại rủi ro:

- Cookie rác / sai chữ ký / hết hạn / sửa ruột giữ chữ ký cũ → đều 401; token ký bằng bí mật khác
  cũng 401 (tức là đổi `ADMIN_SESSION_SECRET` thu hồi được mọi phiên).
- `/preview/:path*` cũng bị chặn — nó nằm ngoài `/admin` nên là route dễ rơi khỏi `matcher` nhất.
- Mọi handler đều gọi `requireSession()` (kiểm tĩnh, mục 2), nên một lỗi đánh máy trong `matcher`
  không phải là thứ duy nhất đứng chắn.
- Sổ tay vận hành: `docs/admin-README.md`.
