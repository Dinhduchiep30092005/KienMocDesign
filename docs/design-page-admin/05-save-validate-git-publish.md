# Task 05 — Lưu dữ liệu: Validate (zod) + Git auto-commit + Lưu nháp/Xuất bản

## Mục tiêu
Chốt luồng ghi dữ liệu thật xuống JSON: an toàn (không ghi dữ liệu sai kiểu làm vỡ trang thật), có lịch sử thật (không chỉ nói suông), và có khái niệm nháp trước khi xuất bản.

## Việc cần làm

### 1. Validate bằng zod trước khi ghi file
- Với mỗi block trong `blockSchemas.ts`, viết 1 zod schema tương ứng (map 1-1 field type ↔ zod type).
- API save gọi `schema.parse(data)` trước khi `fs.writeFile` — nếu fail, trả lỗi rõ ràng theo từng field, **không ghi file**.
- Test riêng: cố tình gửi `itemPicker` trỏ tới id không tồn tại (post đã xoá) → phải bị chặn ở bước này, không để lọt xuống `DynamicRenderer` ở trang thật.

### 2. Ghi file + Git auto-commit (khắc phục điểm sai ở bản kế hoạch gốc)
- Lưu ý quan trọng: `fs.writeFile` **không tự có lịch sử git** — nếu chỉ ghi đè file, lần deploy sau (rebuild từ repo) có thể ghi đè mất thay đổi của admin.
- Cách xử lý (chọn 1):
  - **Auto git commit**: sau mỗi lần save thành công, chạy `git add <file> && git commit -m "admin: update <slug>"` ngay trên server. Cân nhắc `git push` nếu muốn đồng bộ ngược lên remote.
  - **Tách data ra khỏi repo build**: mount thư mục data là volume riêng, không nằm trong source code được checkout mỗi lần deploy.
- Ghi log riêng (ai sửa, lúc nào, sửa gì) kể cả khi dùng cách A, để có thể tra cứu nhanh hơn là đọc git log thô.

### 3. Lưu nháp / Xuất bản
- Thêm field trạng thái cho mỗi trang: `draft` (nháp) hoặc `published` (đã xuất bản).
- "Lưu nháp": ghi vào file/khoá riêng (vd `categories.draft.json` hoặc field `draftBody` trong cùng record), **không** ảnh hưởng trang thật đang public.
- "Xuất bản": copy nháp → bản chính thức, trigger `revalidatePath`.
- Preview ở Task 04 luôn hiển thị bản nháp mới nhất (qua postMessage, không phụ thuộc file đã publish).

### 4. Rollback tối thiểu
- Cho phép xem lại 1-2 phiên bản gần nhất của 1 trang (đọc từ git log hoặc bản backup trước khi ghi đè) và khôi phục nếu cần — không cần UI đầy đủ như WP revisions, chỉ cần nút "Khôi phục bản trước" đơn giản.

## Tiêu chí hoàn thành
- [ ] Gửi dữ liệu sai kiểu (thiếu field bắt buộc, itemPicker trỏ id không tồn tại) → bị chặn, không ghi file, không ảnh hưởng trang thật.
- [ ] Sau khi save, kiểm tra `git log` trên server → thấy commit mới tương ứng.
- [ ] Deploy lại (rebuild) sau khi admin đã sửa → dữ liệu admin sửa không bị mất.
- [ ] Sửa và "Lưu nháp" → trang public không đổi, nhưng preview trong admin thấy thay đổi.
- [ ] "Xuất bản" → trang public cập nhật đúng nội dung nháp.
- [ ] Khôi phục 1 bản trước đó thành công cho ít nhất 1 trang test.
