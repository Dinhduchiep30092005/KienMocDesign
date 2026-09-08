# Task 00 — Chuyển content.ts sang runtime + Auth + Layout khung admin

## Mục tiêu
Bỏ import JSON tĩnh (build-time), chuyển sang đọc file runtime để sửa xong thấy ngay không cần build lại. Dựng khung layout `/admin` và chặn truy cập bằng auth đơn giản.

## Việc cần làm

### 1. Chuyển content.ts sang đọc runtime
- Thay `import categories from "./categories.json"` bằng hàm đọc file (`fs.readFile` phía server, hoặc route handler trả JSON) tại thời điểm request.
- Với các Server Component đang dùng trực tiếp, cache bằng `unstable_cache` hoặc tự cache trong bộ nhớ + `revalidatePath`/`revalidateTag` sau mỗi lần admin lưu.
- Đảm bảo không phá vỡ SSG hiện tại của các trang public — đo lại thời gian build/render trước và sau khi đổi.

### 2. Auth đơn giản (không multi-role)
- 1 tài khoản admin duy nhất, username/password (hoặc chỉ password) lưu dạng hash trong biến môi trường (`ADMIN_PASSWORD_HASH`).
- Trang `/admin/login`: form nhập mật khẩu → so hash → tạo session.
- Session: cookie `httpOnly`, `secure`, `sameSite=lax`, ký bằng secret (JWT hoặc token ngẫu nhiên lưu kèm thời gian hết hạn).
- Middleware Next.js chặn:
  - Mọi route `/admin/*` (trừ `/admin/login`) → redirect về login nếu không có session hợp lệ.
  - **Toàn bộ API route ghi dữ liệu** (`/api/admin/*`) — đây là phần hay bị bỏ sót, phải kiểm tra kỹ `matcher` trong `middleware.ts` để chắc chắn API cũng được bọc, không chỉ page.
- Nút đăng xuất: xoá cookie session.

### 3. Layout khung `/admin`
- Sidebar tối bên trái: Dashboard, Trang, Bài viết, Media, Menu, Cài đặt.
- Thanh trên: tên site, link "Xem trang thật", nút đăng xuất.
- Vùng nội dung chính: `{children}`.
- Responsive tối thiểu ở mức dùng được trên tablet (không cần tối ưu mobile).

## Tiêu chí hoàn thành
- [ ] Sửa 1 field test trong content runtime → thấy thay đổi trên trang thật mà không cần `next build`.
- [ ] Truy cập `/admin` khi chưa đăng nhập → redirect `/admin/login`.
- [ ] Gọi thẳng API `/api/admin/...` bằng curl không có cookie → trả về 401/403, không thực thi ghi file.
- [ ] Đăng nhập đúng mật khẩu → vào được `/admin`, thấy sidebar + layout.
- [ ] Đăng xuất → cookie bị xoá, quay lại `/admin` bị chặn.
