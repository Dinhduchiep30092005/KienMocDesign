# Task 04 — Danh sách block kéo-thả + Live Preview + Click-to-select trên giao diện

## Mục tiêu
Hoàn thiện cột trái (danh sách block) và cột giữa (preview) của trình sửa 3 cột, với preview cập nhật theo thời gian thực — không phải save xong mới thấy. Bổ sung click-to-select: bấm thẳng vào chữ/ảnh trong preview để nhảy tới đúng field cần sửa, cho cảm giác "sửa trực tiếp trên giao diện" giống Elementor mà không phải dựng page builder.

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

### 3. Click-to-select — bấm vào chữ/ảnh trong preview để sửa
Đây là phần thay thế nhu cầu "Elementor/Flatsome". Mục tiêu là **điều hướng nhanh tới field**, không phải cho sửa tự do layout/CSS — vẫn giữ nguyên ràng buộc pixel-perfect.

**a. Gắn data attribute ở chế độ preview**
- Khi render ở chế độ preview (`?preview=1`), mỗi phần tử ứng với 1 field trong `blockSchemas.ts` được bọc thêm:
  - `data-block-id` — id/index của block trong `body[]`.
  - `data-field-key` — key của field (vd `title`, `content`, `image`).
- **Chỉ gắn ở chế độ preview**, không xuất hiện trên trang public (tránh phình HTML, ảnh hưởng SEO như đã bàn).
- Cách gắn: bọc bằng wrapper trong suốt hoặc thêm attribute vào chính phần tử gốc — chọn cách nào **không thêm div lồng làm đổi layout**, vì đây là rủi ro trực tiếp với pixel-perfect. Nếu buộc phải thêm wrapper, dùng `display: contents` để không ảnh hưởng box model.

**b. Highlight khi hover**
- Hover lên phần tử có `data-field-key` trong preview → viền outline mảnh + tooltip nhỏ hiện tên field (vd "Tiêu đề").
- Dùng `outline` chứ không dùng `border` (border làm đổi kích thước, lệch layout).

**c. Click → chọn block + focus field**
- Click vào phần tử → iframe gửi `postMessage` **ngược về** trình sửa: `{ type: 'select-field', blockId, fieldKey }`.
- Trình sửa nhận message → tự động:
  - Chọn đúng block ở cột trái (highlight item tương ứng, scroll tới nếu ngoài tầm nhìn).
  - Load form của block đó ở cột phải.
  - Focus/scroll tới đúng input của `fieldKey` đó, highlight nhẹ trong ~1 giây để người dùng thấy rõ mình đang sửa cái gì.
- Với field ảnh: click vào ảnh trong preview → mở luôn modal chọn ảnh từ thư viện media (Task 02), không bắt người dùng đi vòng qua cột phải.

**d. Bảo mật postMessage (2 chiều)**
- Kiểm tra `event.origin` ở **cả hai đầu** (admin nhận từ iframe, và iframe nhận từ admin) — chỉ chấp nhận origin của chính site mình.
- Không `eval` hay render trực tiếp bất cứ nội dung nào từ message mà không qua validate — dữ liệu preview vẫn phải khớp cấu trúc `body[]` mong đợi.

**e. Giới hạn phạm vi (quan trọng)**
- Click-to-select **chỉ để chọn và điều hướng**, không cho sửa chữ trực tiếp trong iframe (không dùng `contentEditable`).
- Lý do: nội dung `richtext` cần đi qua validate/sanitize ở Task 05; cho gõ thẳng trong iframe sẽ mở đường để HTML rác lọt vào JSON và làm vỡ DOM trang thật.
- Mọi thao tác sửa vẫn diễn ra ở cột phải qua FieldRenderer — click chỉ giúp tới đó nhanh hơn.

### 4. Đồng bộ 3 cột
- Chọn block ở cột trái ↔ cột phải hiện đúng form ↔ preview scroll tới và highlight đúng vị trí block đó (chiều ngược lại của click-to-select).
- Hai chiều này dùng chung một `selectedBlockId` + `selectedFieldKey` trong state, tránh viết 2 luồng logic riêng dễ lệch nhau.

## Tiêu chí hoàn thành
- [ ] Kéo đổi thứ tự 2 block → preview cập nhật thứ tự ngay, không cần thao tác thêm.
- [ ] Sửa 1 field text → preview đổi nội dung trong < 1 giây, không thấy trang reload trắng.
- [ ] Thêm block mới từ bảng chọn có ảnh → xuất hiện đúng vị trí, đúng loại.
- [ ] Xoá block → có bước xác nhận, preview cập nhật đúng.
- [ ] Toggle 390px/1440px → preview đổi kích thước khung đúng, không vỡ layout.
- [ ] Hover lên chữ/ảnh trong preview → thấy outline + tên field, layout không bị xê dịch dù chỉ 1px.
- [ ] Click vào 1 đoạn chữ trong preview → cột trái chọn đúng block, cột phải focus đúng field tương ứng.
- [ ] Click vào 1 ảnh trong preview → mở modal thư viện media, chọn ảnh khác → preview đổi ngay.
- [ ] Xem trang public (không có `?preview=1`) → **không** có `data-block-id`/`data-field-key` nào trong HTML.
- [ ] So sánh trang public trước/sau khi thêm tính năng này → HTML và layout giống hệt, không phát sinh div thừa.