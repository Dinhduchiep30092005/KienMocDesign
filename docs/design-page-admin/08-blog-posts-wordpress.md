# Task 08 — Reset dữ liệu bài viết + Hệ thống Blog đầy đủ (kiểu WordPress)

## Mục tiêu
Xoá 77 bài clone sẵn, thay `/admin/posts` từ "sửa card đơn giản" (Task 01) thành hệ thống viết blog hoàn chỉnh: tạo/sửa/xoá bài, soạn nội dung thân bài, danh mục, tag, ảnh đại diện, trạng thái nháp/xuất bản, và meta SEO.

> Task này **thay thế** phần posts ở Task 01. Phần `/admin/pages` ở Task 01 giữ nguyên không đổi.

---

## PHẦN A — Reset 77 bài an toàn (làm trước, không được bỏ qua)

### A1. Backup trước khi đụng vào gì
- Copy `posts.json` ra file backup có ngày (`posts.backup.YYYYMMDD.json`), commit vào git.
- Backup cả `categories.json` — vì bước sau sẽ phải sửa nó.
- Không xoá ảnh trong `public/files/` ở bước này, kể cả ảnh chỉ dùng cho 77 bài cũ. Xoá ảnh là hành động không hoàn tác được; để lại tới khi chắc chắn không cần.

### A2. Quét tham chiếu TRƯỚC khi xoá (bắt buộc)
- Chạy orphan check (logic ở Task 07) theo chiều ngược: quét toàn bộ `categories.json` tìm mọi field `itemPicker` đang trỏ tới `"post-*"`.
- Xuất danh sách: block nào, ở trang nào, đang trỏ tới bài nào.
- Đây là bước quan trọng nhất của phần A — 77 bài gần như chắc chắn đang được các section trên trang chủ/trang danh mục hiển thị. Xoá mà không xử lý thì các section đó vỡ hoặc trống rỗng trên trang thật.

### A3. Xử lý các block đang tham chiếu
Với mỗi block tìm được ở A2, chọn 1 trong 3 cách:
- Đổi sang trỏ tới bài mới (nếu đã có bài thay thế).
- Tạm ẩn block đó (`isDisplay: false`) cho tới khi có nội dung mới.
- Đổi block sang chế độ "tự động lấy N bài mới nhất theo danh mục" thay vì chỉ định cứng từng bài — cách này bền hơn về lâu dài, không phải sửa tay mỗi lần đổi bài.

### A4. Xoá dữ liệu
- Làm rỗng `posts.json` (giữ cấu trúc mảng rỗng, không xoá file).
- Chạy lại orphan check → phải ra 0 lỗi trước khi coi phần A là xong.
- Kiểm tra trang thật: trang chủ và các trang danh mục không có khoảng trắng lạ, không lỗi render.

### Tiêu chí hoàn thành phần A
- [ ] Có file backup `posts.json` + `categories.json` trong git trước khi xoá.
- [ ] Danh sách block tham chiếu tới post được liệt kê đầy đủ, không sót.
- [ ] Sau khi xoá, orphan check trả về 0 lỗi.
- [ ] Duyệt trang chủ + toàn bộ 17 trang trên trang thật → không trang nào vỡ layout hay lỗi console.

---

## PHẦN B — Cấu trúc dữ liệu bài viết mới

### B1. Schema một bài viết
Thiết kế lại record post, tối thiểu gồm:

| Nhóm | Trường | Ghi chú |
|---|---|---|
| Định danh | `id`, `slug` | slug không trùng, không dấu, không khoảng trắng |
| Nội dung | `title`, `excerpt` (mô tả ngắn), `content` | `content` là thân bài |
| Hiển thị | `thumbnail` (ảnh đại diện) | dùng cho card ở danh sách |
| Phân loại | `categoryIds[]`, `tags[]` | 1 bài có thể thuộc nhiều danh mục |
| Trạng thái | `status`: `draft` / `published` / `scheduled` | |
| Thời gian | `publishedAt`, `updatedAt`, `scheduledAt` | |
| SEO | `seoTitle`, `seoDescription`, `ogImage`, `canonical` | xem phần D |

### B2. Định dạng thân bài (`content`)
Dùng **rich text lưu dạng HTML đã sanitize**, không dùng block system của 18 section.
- Lý do: 18 section là các khối layout của trang marketing (swiper ảnh, intro section...), không phù hợp để viết bài dài. Blog cần dòng chảy văn bản liên tục — heading, đoạn văn, ảnh chèn giữa bài, list, quote, bảng.
- Sanitize bắt buộc khi lưu (whitelist thẻ: `h2`-`h4`, `p`, `strong`, `em`, `ul/ol/li`, `a`, `img`, `blockquote`, `table`, `figure`). Chặn `<script>`, inline event handler, `style` tự do.
- Whitelist này cũng là thứ giữ cho bài viết không phá theme — người viết không chèn được CSS làm vỡ giao diện.

### B3. Danh mục bài viết (taxonomy)
- Tách riêng khỏi `categories.json` của 17 trang, hoặc thêm cờ phân biệt rõ — **không trộn lẫn** danh mục trang với danh mục bài viết.
- Mỗi danh mục bài: `name`, `slug`, `description`.
- Trang `/admin/post-categories` để thêm/sửa/xoá danh mục.
- Xoá danh mục đang có bài → cảnh báo, hỏi chuyển bài sang danh mục nào.

---

## PHẦN C — Màn hình quản trị (giống WP)

### C1. `/admin/posts` — danh sách bài
- Bảng: ảnh đại diện (thumb nhỏ) · Tiêu đề · Danh mục · Tag · Trạng thái · Ngày đăng.
- Tab lọc nhanh phía trên: Tất cả | Đã xuất bản | Nháp | Đã lên lịch | Thùng rác — giống thanh lọc của WP.
- Tìm kiếm theo tiêu đề, lọc theo danh mục, sắp xếp theo ngày.
- Hover row hiện action: Sửa · Sửa nhanh · Thùng rác · Xem.
- **Sửa nhanh (quick edit)**: sửa tiêu đề, slug, danh mục, trạng thái ngay tại hàng, không cần mở trang riêng.
- Thao tác hàng loạt: chọn nhiều bài → đổi danh mục / đổi trạng thái / chuyển vào thùng rác.
- Phân trang khi số bài lớn (đừng render hết một lần).

### C2. Thùng rác (trash) — không xoá thẳng
- "Xoá" mặc định = chuyển vào thùng rác (`status: trashed`), không mất dữ liệu ngay.
- Trang thùng rác: Khôi phục / Xoá vĩnh viễn.
- Xoá vĩnh viễn mới chạy orphan check ngược (bài này có đang được block nào trỏ tới không) và cảnh báo nếu có.
- Đây là chỗ WP làm đúng và nên bắt chước — xoá nhầm bài viết là lỗi phổ biến và khó cứu.

### C3. `/admin/posts/new` và `/admin/posts/[id]` — màn soạn bài
Bố cục 2 cột giống WP editor:

```
┌────────────────────────────────┬──────────────────┐
│  Tiêu đề (input lớn)           │  Xuất bản        │
│  Slug (sửa được, gợi ý tự sinh)│  - Trạng thái    │
│                                │  - Ngày đăng     │
│  ┌──────────────────────────┐  │  - [Lưu nháp]    │
│  │                          │  │  - [Xem trước]   │
│  │   Trình soạn rich text   │  │  - [Xuất bản]    │
│  │                          │  ├──────────────────┤
│  └──────────────────────────┘  │  Danh mục ☑      │
│                                ├──────────────────┤
│  Mô tả ngắn (excerpt)          │  Tag             │
│                                ├──────────────────┤
│  ── Hộp SEO (phần D) ──        │  Ảnh đại diện    │
└────────────────────────────────┴──────────────────┘
```

**Trình soạn rich text cần có:**
- Heading (H2, H3, H4 — **không cho H1**, vì H1 dành cho tiêu đề bài, để 2 H1 là lỗi SEO).
- Đậm, nghiêng, gạch chân, link (có ô nhập, tự thêm `rel="nofollow"` tuỳ chọn cho link ngoài).
- Danh sách có thứ tự / không thứ tự, trích dẫn, đường kẻ ngang.
- **Chèn ảnh từ thư viện media** (Task 02) — mở modal chọn ảnh, chèn kèm alt text (bắt buộc nhập alt, vì ảnh thiếu alt là lỗi SEO/accessibility phổ biến nhất).
- Nhúng video (YouTube) qua URL.
- Dán từ Word/Google Docs → tự làm sạch định dạng rác (đây là nguồn HTML bẩn số 1 trong thực tế).
- Nút xem HTML thô (chỉ để kiểm tra khi cần, vẫn đi qua sanitize khi lưu).

**Tự lưu nháp (autosave):**
- Tự lưu nháp mỗi ~60 giây khi có thay đổi, để không mất bài khi đóng nhầm tab hoặc mất mạng.
- Hiện trạng thái nhỏ: "Đã lưu nháp lúc HH:MM".

**Lên lịch đăng (scheduled):**
- Chọn ngày giờ tương lai → `status: scheduled`.
- Cần cơ chế kiểm tra bài tới giờ đăng: cron job (Render có cron job riêng, tính phí thêm) hoặc kiểm tra ngay trong hàm đọc dữ liệu (bài `scheduled` có `scheduledAt` đã qua thì coi như `published`). Cách thứ hai đơn giản hơn, không tốn thêm chi phí — ưu tiên dùng.

### C4. Trang chi tiết bài viết (phía public)
- Route `/tin-tuc/[slug]` (hoặc theo cấu trúc URL của site gốc — kiểm tra site đang clone để giữ đúng, tránh đổi URL sau này làm mất điểm SEO đã có).
- Render `content` đã sanitize, kèm: tiêu đề, ngày đăng, danh mục, ảnh đại diện.
- Bài liên quan ở cuối (cùng danh mục, 3-4 bài).
- Trang danh sách theo danh mục + phân trang.

---

## PHẦN D — SEO cho bài viết (quan trọng, WP làm qua Yoast/RankMath)

Vì bạn đang ưu tiên SEO, phần này không nên để sau.

### D1. Hộp SEO trong màn soạn bài
- `seoTitle` — mặc định lấy theo tiêu đề bài, cho sửa riêng. Đếm ký tự, cảnh báo khi vượt ~60.
- `seoDescription` — đếm ký tự, cảnh báo khi vượt ~160.
- `ogImage` — mặc định lấy ảnh đại diện, cho chọn ảnh riêng.
- `canonical` — để trống thì tự dùng URL bài.
- Xem trước dạng kết quả Google (snippet preview) — giúp người viết thấy ngay bài mình hiện ra sao.

### D2. Xuất tự động ở phía public
- Thẻ meta title/description, Open Graph, Twitter Card cho từng bài.
- **JSON-LD `Article`**: headline, ảnh, ngày đăng, ngày cập nhật, tác giả (tên site).
- **Sitemap** `/sitemap.xml` tự cập nhật khi có bài mới xuất bản (chỉ gồm bài `published`, loại bỏ `draft`/`scheduled`/`trashed`).
- `robots.txt` chuẩn.
- Bài `draft`/`scheduled` phải có `noindex` nếu vô tình truy cập được bằng URL trực tiếp.

### D3. Kiểm tra nội dung khi soạn (nhẹ nhàng, không ép buộc)
- Cảnh báo (không chặn lưu) khi: thiếu mô tả ngắn, có ảnh thiếu alt, slug quá dài, tiêu đề trùng bài khác.
- Hiển thị dạng gợi ý, không chặn xuất bản — chặn cứng sẽ gây khó chịu khi cần đăng gấp.

---

## PHẦN E — Những thứ của WordPress KHÔNG làm
Giữ đúng tinh thần bản kế hoạch gốc:
- **Bình luận** — không có. Cần thì gắn dịch vụ ngoài sau, không tự xây (kéo theo spam, kiểm duyệt, bảo mật).
- **Phân quyền nhiều tầng** (Author/Editor/Contributor) — chỉ 1 admin, không cần.
- **Revisions đầy đủ như WP** — chỉ cần khôi phục 1-2 bản gần nhất qua git (đã có ở Task 05).
- **Custom field tự do, plugin, theme editor** — mở đường làm vỡ giao diện, không có giá trị ở đây.
- **Trackback/pingback** — lỗi thời, chỉ mang thêm spam.

---

## Tiêu chí hoàn thành (toàn Task 08)
- [ ] 77 bài cũ đã xoá, orphan check 0 lỗi, không trang nào vỡ.
- [ ] Tạo bài mới → nhập tiêu đề, slug tự sinh, soạn nội dung có ảnh, chọn danh mục + tag, chọn ảnh đại diện → lưu nháp thành công.
- [ ] Bài `draft` không xuất hiện trên trang public, nhưng xem trước được từ admin.
- [ ] Xuất bản → bài hiện đúng ở trang danh sách + trang chi tiết, sitemap có URL mới.
- [ ] Lên lịch 1 bài ở thời điểm 2 phút sau → tới giờ tự hiện trên public mà không cần thao tác tay.
- [ ] Autosave: soạn bài, đóng tab đột ngột, mở lại → nội dung còn nguyên.
- [ ] Dán 1 đoạn từ Word có định dạng rác → HTML lưu xuống sạch, không có `style`/`span` thừa.
- [ ] Thử chèn `<script>alert(1)</script>` vào nội dung → bị sanitize, không thực thi trên trang public.
- [ ] Chuyển 1 bài vào thùng rác → biến mất khỏi public, khôi phục lại được nguyên vẹn.
- [ ] Xoá vĩnh viễn 1 bài đang được block `itemPicker` trỏ tới → có cảnh báo trước.
- [ ] Kiểm tra bài đã xuất bản bằng công cụ test rich result → JSON-LD `Article` hợp lệ.
- [ ] Sửa nhanh (quick edit) đổi danh mục 1 bài ngay trên bảng danh sách → cập nhật đúng.
