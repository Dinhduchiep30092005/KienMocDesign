# Task 03 — blockSchemas.ts + FieldRenderer (phần nặng nhất)

## Mục tiêu
Định nghĩa schema cho toàn bộ 18 block component, dựng 1 FieldRenderer dùng chung để sinh form từ schema — không cho sửa JSON thô, giữ đúng ràng buộc pixel-perfect.

## Việc cần làm

### 1. Lập bảng kiểm kê TRƯỚC khi viết code
- Liệt kê đủ 18 block × các field cần thiết (tên field, kiểu dữ liệu, bắt buộc/không).
- Đối chiếu với dữ liệu thật trong `categories.json` để không sót field nào đang được dùng trên trang thật.
- Output của bước này là 1 bảng/spreadsheet, review xong mới bắt đầu code `blockSchemas.ts` — tránh vừa code vừa phát hiện thiếu field giữa chừng.

### 2. Định nghĩa ~8 kiểu field dùng chung
- `text`, `richtext`, `image`, `imageList`, `itemPicker` (chọn post/category → sinh chuỗi `"post-79"`), `number`, `switch`, `link`.
- Mỗi kiểu field cần: component input tương ứng + hàm validate riêng (khớp với zod schema ở Task 05).
- `itemPicker`: UI chọn từ danh sách post/category có sẵn (search + thumbnail), không cho gõ tay chuỗi id.

### 3. `blockSchemas.ts`
- Mỗi block: `{ label, fields: [{key, label, type, ...ràng buộc riêng}] }`.
- Với field kiểu `imageList`/`itemPicker` cần thêm giới hạn (vd số lượng ảnh tối thiểu/tối đa nếu component gốc yêu cầu).

### 4. `FieldRenderer`
- Nhận 1 field schema + giá trị hiện tại + hàm `onChange` → render đúng input tương ứng.
- Xử lý chung: label, mô tả phụ (nếu có), thông báo lỗi validate ngay dưới field.
- Không render bất kỳ input tự do nào cho phép sửa class name/cấu trúc DOM.

### 5. UI cột "Thuộc tính block" (cột phải trong trình sửa 3 cột)
- Khi chọn 1 block ở cột trái → cột phải load đúng schema của block đó, render qua FieldRenderer.
- Thay đổi field → cập nhật state cục bộ ngay (chưa cần lưu, sẽ nối với live preview ở Task 04 và lưu ở Task 05).

## Tiêu chí hoàn thành
- [ ] Bảng kiểm kê 18 block × field được review, không còn field nào "phát hiện thiếu giữa chừng".
- [ ] Chọn bất kỳ block nào trong 18 block → cột phải hiện đúng form tương ứng, không lỗi.
- [ ] Sửa từng kiểu trong 8 kiểu field → giá trị cập nhật đúng vào state, có validate lỗi cơ bản (vd bắt buộc mà để trống).
- [ ] `itemPicker` chọn được post/category qua UI, không phải gõ tay id.
