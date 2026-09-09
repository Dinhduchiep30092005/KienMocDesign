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
- [x] Có file backup `posts.json` + `categories.json` trong git trước khi xoá.
      `src/data/backups/{posts,categories}.backup.20260909.json`.
- [x] Danh sách block tham chiếu tới post được liệt kê đầy đủ, không sót.
      8 khối / 8 trang / 225 tham chiếu, liệt kê bằng chính phép quét của Task 07 (`referencesTo`),
      không phải bằng một bộ duyệt viết riêng.
- [x] Sau khi xoá, orphan check trả về 0 lỗi.
- [x] Duyệt trang chủ + toàn bộ 17 trang trên trang thật → không trang nào vỡ layout hay lỗi console.

> **Quyết định khác bản kế hoạch: chỉ xoá 4 bài tin tức, giữ 73 dự án.**
>
> Kế hoạch viết "xoá 77 bài", nhưng dữ liệu thật cho thấy 73 trong số đó là **thẻ dự án** đang hiển
> thị trên 7 trang (`/du-an` 73 thẻ, `/chung-cu` 56, `/hinh-anh-thiet-ke` 47, `/du-an-thuc-te` 24,
> `/nha-pho` 13, `/duplex` 5, `/lien-ke` 4) — chỉ 4 bài là tin tức. Xoá hết sẽ làm trống gần như
> toàn bộ nội dung nhìn thấy được của bảy trang đó, đổi lấy không gì cả: hệ thống blog ở phần B–D
> là để viết **bài**, còn dự án là thẻ dẫn tới thư viện ảnh, không có thân bài để viết.
>
> Nên phần A chỉ xoá 4 bài tin tức. `posts.json` giữ nguyên 73 dự án và đổi chỗ quản trị sang
> `/admin/projects`; bài blog sống ở `src/data/blog-posts.json` với lược đồ riêng của phần B.
> Khối `NewsList` của `/tin-tuc` chuyển sang **chế độ tự động** — đúng lựa chọn thứ ba mà A3 đề
> xuất và gọi là bền hơn về lâu dài.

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

Phép thử tự động: `npm run check:blog` (không cần máy chủ) và mục 17–21 của `npm run check:e2e`
(chạy thật qua HTTP, ghi dữ liệu thật rồi trả về nguyên trạng từng byte).

- [x] Bài cũ đã xoá, orphan check 0 lỗi, không trang nào vỡ. *(4 bài tin tức — xem ghi chú ở phần A)*
- [x] Tạo bài mới → tiêu đề, slug tự sinh, nội dung có ảnh, danh mục + tag, ảnh đại diện → lưu nháp.
- [x] Bài `draft` không xuất hiện trên trang public, nhưng xem trước được từ admin.
      Trang công khai trả **404** chứ không phải `noindex`; xem trước ở `/preview/tin-tuc/<slug>`,
      dùng lại đúng hàng rào `proxy.ts` đã có.
- [x] Xuất bản → bài hiện đúng ở trang danh sách + trang chi tiết, sitemap có URL mới.
- [x] Lên lịch → tới giờ tự hiện mà không cần thao tác tay.
      `effectiveStatus` + `revalidate = 60` trên hai route của blog. Không dùng cron: trên Render
      đó là một dịch vụ tính tiền thêm và một dịch vụ nữa để hỏng.
- [x] Autosave: soạn bài, đóng tab đột ngột, mở lại → nội dung còn nguyên.
      Ghi vào ô `autosave` riêng nên **không bao giờ** đẩy câu viết dở ra trang thật; không commit,
      và giao diện nói thẳng cái giá đó (bản tự lưu không sống sót qua một lần deploy).
- [x] Dán từ Word → HTML sạch, không còn `style`/`class`/`mso-`.
- [x] Chèn `<script>alert(1)</script>` → bị sanitize. 17 payload tấn công trong `check:blog`, gồm
      `javascript:` mã hoá thực thể, `img onerror` không nháy, `iframe` tới máy chủ lạ, và mẹo
      `<scr<script>ipt>`.
- [x] Chuyển vào thùng rác → biến mất khỏi public (và khỏi sitemap), khôi phục lại nguyên vẹn.
      Khôi phục về **nháp**, không tự lên lại trang công khai.
- [x] Xoá vĩnh viễn 1 bài đang được `itemPicker` trỏ tới → cảnh báo trước (409 kèm danh sách chỗ
      đang trỏ tới, cần `?force=1` để đi tiếp). Tiền tố tham chiếu là `blog-<id>`, tách khỏi
      `post-<id>` vì hai không gian id chồng số nhau.
- [x] JSON-LD `Article` hợp lệ trên bài đã xuất bản.
- [x] Sửa nhanh đổi danh mục ngay trên bảng danh sách.

### Phần E — những thứ của WordPress **không** làm
Giữ đúng bản kế hoạch: không bình luận, không phân quyền nhiều tầng, không revisions đầy đủ (git đã
có), không custom field tự do, không trackback.
