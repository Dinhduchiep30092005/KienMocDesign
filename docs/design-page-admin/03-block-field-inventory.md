# Task 03 · Bảng kiểm kê 18 block × field

Bảng này là output của bước 1 trong `03-block-schema-field-renderer.md`: lập kiểm kê **trước** khi
viết `blockSchemas.ts`, để không phát hiện thiếu field giữa chừng.

Nguồn đối chiếu, theo thứ tự ưu tiên:

1. `src/data/categories.json` — dữ liệu thật đang chạy trên 17 trang (cột "Thực tế" bên dưới đếm
   số block có mặt field đó / tổng số lần block được dùng).
2. `export type …Props` của từng file trong `src/components/site/sections/` — hợp đồng props đầy
   đủ, kể cả field CMS chưa dùng nhưng component vẫn nhận.
3. `docs/research/nutdesign-vn-5bc309da/source/vue/<Name>.js` — render function gốc, quyết định khi
   hai nguồn trên mâu thuẫn.

## Kiểu field dùng chung

Task yêu cầu ~8 kiểu; 8 kiểu đó là bắt buộc, cộng 2 kiểu phát sinh từ dữ liệu thật:

| Kiểu | Dùng cho | Ghi chú |
|---|---|---|
| `text` | tiêu đề, tên, nhãn nút | `multiline` cho đoạn text thuần dài |
| `richtext` | mọi field đổ ra `dangerouslySetInnerHTML` | soạn thảo HTML, chặn `<script>` |
| `image` | 1 ảnh `/files/…` | chọn từ thư viện Task 02, không gõ tay |
| `imageList` | mảng `[{backgroundImg}]` | chỉ `BaseImageSwiper.images` |
| `itemPicker` | mảng `["post-79", "cat-9"]` | chọn qua UI có thumbnail, sinh chuỗi id |
| `number` | perPage, height, maxWidth | giữ nguyên kiểu chuỗi/số như CMS gốc |
| `switch` | boolean (`dark`, `reverse`, …) | |
| `link` | slug nội bộ hoặc URL ngoài | đi qua `normalizedLink()` khi render |
| `select` | field chỉ nhận một tập giá trị cố định | `alignContent`, `imagePosition`, `positionTitle` |
| `objectList` | mảng đối tượng nhiều field | slides, teams, videos, items… |

Hai kiểu cuối là bắt buộc phải có: dữ liệu thật chứa 4 mảng đối tượng (`slides`, `teams`, `videos`,
`items`) mà `imageList` không mô tả nổi, và 3 field chỉ nhận tập giá trị cố định mà nếu để `text`
thì gõ sai một chữ là vỡ layout.

Mỗi kiểu có một hàm validate riêng trong `FIELD_VALIDATORS` (`src/lib/blockSchemas.ts`) — tách rời
chứ không gộp vào một `switch`, để Task 05 dựng zod schema theo từng kiểu một, mỗi entry ở đây ứng
với một `superRefine` bên đó. Phần "bắt buộc" nằm ngoài bảng vì giống nhau ở mọi kiểu.

Hai loại thông báo, khác nhau về hậu quả:

- **Lỗi** — sai cú pháp hoặc trỏ vào thứ không tồn tại. Task 05 sẽ chặn lưu.
- **Cảnh báo** — lưu được, nhưng trang sẽ trông khác bản gốc dự tính (số mục lẻ hàng trên lưới cố
  định). Chặn cứng sẽ cấm một thao tác hợp lệ; im lặng thì không ai hiểu vì sao trang lệch.

## Số slide tối thiểu lấy ở đâu ra

Bốn khối dùng Swiper ở chế độ chạy vòng (`loop`). Swiper **tự tắt loop trong im lặng** khi không đủ
slide — trang không lỗi, chỉ là slider chạy tới slide cuối rồi đứng. Điều kiện nằm ở
`node_modules/swiper/shared/swiper-core.mjs:1929`:

```
slides.length < slidesPerView + loopedSlides
```

với `slidesPerView` được làm tròn lên, cộng 1 nếu `centeredSlides` mà kết quả là số chẵn, và
`loopedSlides = centeredSlides ? max(slidesPerGroup, ceil(slidesPerView / 2)) : slidesPerGroup`.
Áp vào cấu hình thật của từng khối, lấy breakpoint ngặt nhất:

| Khối | Cấu hình ngặt nhất | Cần tối thiểu | Bản gốc dùng |
|---|---|---|---|
| `BaseImageSwiper` | 480px: `slidesPerView 1.3`, `centeredSlides` | **5** | 7 |
| `BaseCoverflowShowcase` | 1024px: `slidesPerView 1.8`, `centeredSlides` | **5** | 5 |
| `StrengthsSection` (dưới 600px) | `slidesPerView 1`, không centered | **2** | 3 |
| `VideoFeatureSlider` (dưới 1024px) | `slidesPerView 1`, không centered | **2** | 3 |

`BaseCoverflowShowcase` ship đúng 5 slide — vừa khít ngưỡng, và là bằng chứng công thức trên đúng.

Các lưới CSS cố định cho ra ràng buộc mềm hơn, dạng **cảnh báo** chứ không chặn: số mục lẻ hàng chỉ
làm hàng cuối hụt ô. `block-strengths` là `repeat(3, 1fr)`, lưới đội ngũ và lưới video là
`repeat(2, 1fr)` / `1fr 1fr`.

## Quy ước chung

- **Field lạ được giữ nguyên.** `childName: {__key: …}` (trong `images`/`slides`) và `fontSizeTitle`
  (IntroSection khai báo nhưng render function gốc không dùng) không có input, nhưng phải còn
  nguyên khi ghi lại — sửa một field khác không được làm mất chúng.
- **Kiểu dữ liệu giữ đúng như CMS.** `perPage` là `"12"` (chuỗi) ở `ListProject`/`ProjectSearch`
  nhưng là `4` (số) ở `NewsList`; schema ghi rõ `emit: "string" | "number"` để lưu lại không đổi kiểu.
- **`required` = nếu bỏ trống thì trang thật hỏng hoặc rơi về giá trị mặc định của component**, chứ
  không phải "CMS luôn gửi".

---

## 1. BannerImageBase — Ảnh banner + mô tả (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `backgroundImg` | image | ✓ | 1/1 | rỗng → `DEFAULT_NO_IMAGE` |
| `title` | text | | 1/1 | rỗng thì `<h2>` không render |
| `descriptionImage` | richtext | | 1/1 | giá trị `"<br>"` là cách CMS tắt hẳn khối mô tả |
| `alignContent` | select | | 1/1 | `left` \| `center` \| `right`, mặc định `left` |
| `maxWidth` | text | | 1/1 | kiểm theo mẫu kích thước CSS (`1200px`, `100%`, `none`) |
| `maxHeight` | text | | 1/1 | như trên, mặc định `none` |

## 2. BannerOverlay — Banner tiêu đề chồng ảnh (dùng 15×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `title` | text | ✓ | 15/15 | |
| `content` | richtext | | 15/15 | |
| `image` | image | ✓ | 15/15 | |
| `height` | number | | 1/15 | đơn vị `vh`, mặc định 100 |

## 3. BaseCoverflowShowcase — Slider coverflow (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `slides` | objectList | ✓ | 1/1 | **≥ 5 slide**, nếu không slider mất chế độ chạy vòng |
| `slides[].name` | text | ✓ | 5/5 | |
| `slides[].slug` | link | | 5/5 | |
| `slides[].backgroundImg` | image | ✓ | 5/5 | |
| `slides[].subtitle` | text | | 0/5 | component nhận, CMS chưa dùng |
| `buttons` | objectList | | 0/1 | `{name, slug}`, component nhận, CMS chưa dùng |

## 4. BaseImageSwiper — Băng ảnh chạy ngang (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `images` | imageList | ✓ | 1/1 | **≥ 5 ảnh** (xem mục ngưỡng Swiper); phần tử là `{backgroundImg}` |

## 5. ContactMapSection — Form liên hệ + bản đồ (dùng 14×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `titleForm` | text | ✓ | 14/14 | mapUrl lấy từ `contact.json`, không sửa ở đây |

## 6. ContactSection — Dải kêu gọi liên hệ (dùng 3×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `title` | text | ✓ | 3/3 | |
| `positionTitle` | select | | 1/3 | `left` \| `center` \| `right` → class `text-*` |
| `dark` | switch | | 2/3 | |
| `fullWidthButton` | switch | | 3/3 | |

## 7. ImageContentSection — Ảnh cạnh nội dung (dùng 8×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `image` | image | ✓ | 8/8 | |
| `title` | text | ✓ | 8/8 | |
| `content` | richtext | ✓ | 8/8 | |
| `imagePosition` | select | | 5/8 | `left` \| `right`, mặc định `left` |
| `reverse` | switch | | 4/8 | thêm `flex-wrap-reverse` |
| `contentCenter` | switch | | 8/8 | chia 6/6 thay vì 8/4 |

## 8. IntroSection — Khối giới thiệu giữa trang (dùng 8×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `title` | text | ✓ | 8/8 | |
| `content` | richtext | ✓ | 8/8 | |
| `maxWidth` | number | | 0/8 | px, mặc định 900; mobile luôn 100% |
| `button` | objectList (tối đa 1) | | 0/8 | `{name, slug}`; `null` = không có nút |
| `dark` | switch | | 1/8 | |
| `fontSizeTitle` | — | | 2/8 | **không render input**: component gốc không khai báo nên rơi vào `attrs` và bị bỏ qua; giữ nguyên giá trị |

## 9. ListProject — Lưới dự án có phân trang (dùng 6×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `projects` | itemPicker | ✓ | 6/6 | chuỗi `post-…`/`cat-…`, giữ đúng thứ tự |
| `perPage` | number | ✓ | 6/6 | lưu dạng chuỗi, ≥ 1 |

## 10. MapSection — Bản đồ nhúng (dùng 3×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `mapUrl` | text | | 1/3 | rỗng → `DEFAULT_MAP_URL`; kiểm theo mẫu `google.com/maps/embed?…` |
| `height` | number | | 1/3 | đơn vị `vh` |

## 11. NewsList — Danh sách tin tức (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `items` | itemPicker | ✓ | 1/1 | |
| `perPage` | number | ✓ | 1/1 | **lưu dạng số**, khác `ListProject` |

## 12. ProjectFilter — Thanh lọc dự án (dùng 6×)

Không có prop nào. Danh mục con lấy từ `categories.json` theo `parentId` của `du-an`. Cột phải hiện
thông báo "khối này không có thuộc tính".

## 13. ProjectSearch — Banner + ô tìm + lưới dự án (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `title` | text | ✓ | 1/1 | |
| `content` | richtext | | 1/1 | |
| `image` | image | ✓ | 1/1 | |
| `height` | number | | 1/1 | đơn vị `vh` |
| `projects` | itemPicker | ✓ | 1/1 | |
| `perPage` | number | ✓ | 1/1 | lưu dạng chuỗi |

## 14. SpaceSection — Khoảng trắng (dùng 7×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `height` | number | | 0/7 | px, mặc định 90 — cả 7 lần dùng đều để trống |

## 15. StrengthsSection — Lưới thế mạnh (dùng 4×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `title` | text | | 2/4 | |
| `backgroundImg` | image | ✓ | 4/4 | |
| `minHeight` | number | | 0/4 | **chỉ số mới có tác dụng**: component chỉ thêm `px` cho number, chuỗi bị bỏ qua (cố ý, đúng bản gốc) |
| `items` | objectList | ✓ | 4/4 | **≥ 2 mục** (swiper mobile); cảnh báo nếu không chia hết cho 3 |
| `items[].icon` | image | | 12/12 | ảnh `/assets/*.svg` của bản gốc |
| `items[].title` | text | ✓ | 12/12 | |
| `items[].content` | richtext | ✓ | 12/12 | render HTML ở nhánh swiper mobile, text thuần ở nhánh lưới |
| `items[].slug` | link | | 12/12 | dữ liệu thật đều `null` |

## 16. TeamArchitect — Đội ngũ kiến trúc sư (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `title` | text | ✓ | 1/1 | |
| `content` | richtext | | 1/1 | |
| `teams` | objectList | ✓ | 1/1 | ≥ 1 thành viên; cảnh báo nếu số lẻ (lưới 2 cột) |
| `teams[].name` | text | ✓ | 2/2 | |
| `teams[].subName` | text | | 2/2 | chức danh |
| `teams[].backgroundImg` | image | | 2/2 | dữ liệu thật `null` → dùng ảnh mặc định |
| `teams[].slug` | link | | 2/2 | `"#"` = không đi đâu |

## 17. VideoFeatureSlider — Slider video nổi bật (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `videoUrls` | objectList | ✓ | 1/1 | **≥ 2** (swiper mobile); cảnh báo nếu không chia hết cho 3 |
| `videoUrls[].url` | text | ✓ | 3/3 | kiểm theo mẫu `youtube.com/embed/…` — YouTube IFrame API chỉ nhận dạng này |
| `button` | objectList (tối đa 1) | | 1/1 | `{name, slug}` |

## 18. VideoList — Lưới video (dùng 1×)

| Field | Kiểu | Bắt buộc | Thực tế | Ràng buộc |
|---|---|---|---|---|
| `videos` | objectList | ✓ | 1/1 | 19 mục trong dữ liệu thật — lẻ hàng trên lưới 2 cột, nên có cảnh báo |
| `videos[].name` | text | ✓ | 19/19 | |
| `videos[].url` | text | ✓ | 19/19 | kiểm theo mẫu `youtube.com/embed/…` |
| `button` | objectList (tối đa 1) | | 1/1 | `{name, slug}` |

---

## Kết luận kiểm kê

- 18/18 block đã có schema; 3 block không cần form đầy đủ: `ProjectFilter` (không prop),
  `SpaceSection` và `MapSection` chỉ có prop tuỳ chọn.
- Không còn field nào trong `categories.json` chưa được schema mô tả. Kiểm chứng lại bất cứ lúc nào
  bằng `npm run check:blocks`: script duyệt toàn bộ `body[].props`, đối chiếu key với schema, **và
  chạy chính `validateBlock` lên toàn bộ nội dung thật**. Nội dung đang chạy trên trang là bằng
  chứng bản gốc chấp nhận nó, nên một lỗi ở đó gần như luôn có nghĩa là ràng buộc trong schema sai —
  đó chính là cách phát hiện "slider cần 3 slide" thực ra phải là 5.
- Hiện trạng: 0 lỗi, 1 cảnh báo (19 video của `/video` trên lưới 2 cột nên hàng cuối lẻ một ô).
- 4 field component nhận nhưng CMS chưa dùng (`slides[].subtitle`, `buttons`, `IntroSection.maxWidth`,
  `IntroSection.button`) vẫn có input, để thêm được nội dung mới mà không phải sửa code.
