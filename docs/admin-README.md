# Sổ tay vận hành `/admin`

Trang này để đọc **lúc đang có sự cố**, khi không ai còn nhớ tuần trước làm thế nào. Mỗi mục là một
câu hỏi thật, kèm câu trả lời đủ để làm ngay mà không phải mở mã nguồn.

Mọi lệnh chạy ở thư mục gốc của repo.

---

## Đăng nhập

Địa chỉ: `https://<tên miền>/admin`. Một tài khoản duy nhất, khai trong `.env.local`:

| Biến | Là gì |
|---|---|
| `ADMIN_USERNAME` | Tên đăng nhập. Chỉ là nhãn của tài khoản, không phải bí mật thứ hai. |
| `ADMIN_PASSWORD_HASH` | Mật khẩu đã băm bằng scrypt. Mật khẩu gốc không lưu ở đâu cả. |
| `ADMIN_SESSION_SECRET` | Khoá ký phiên đăng nhập, tối thiểu 32 ký tự. |

Sinh cả ba bằng một lệnh, rồi chép kết quả vào `.env.local` (và vào phần Environment của Render):

```bash
node scripts/admin-password.mjs "<tên đăng nhập>" "<mật khẩu>"
```

**Đăng nhập sai 5 lần liên tiếp thì IP đó bị khoá 15 phút.** Khoá tính theo IP nên người ở nơi khác
vẫn vào được, và mỗi lần khoá để lại một dòng `login-blocked` trong `src/data/admin-log.jsonl`. Nếu
chính mình bị khoá: đợi 15 phút, hoặc khởi động lại service trên Render (bộ đếm nằm trong bộ nhớ nên
mất theo tiến trình).

### Nghi mật khẩu bị lộ → thu hồi mọi phiên

Đổi `ADMIN_SESSION_SECRET` sang một chuỗi mới rồi deploy lại. Mọi cookie đang mở lập tức không còn
hợp lệ, kể cả của chính mình. Đổi luôn mật khẩu bằng lệnh ở trên. Phiên bình thường sống 7 ngày.

---

## Sửa nội dung một trang

1. `/admin/pages` → bấm tên trang.
2. Sửa ở cột phải; khung xem trước ở giữa cập nhật sau khoảng 0,3 giây.
3. **Lưu nháp** — chỉ ghi vào `src/data/drafts.json`, trang thật **không đổi**.
4. **Xuất bản** — chép bản nháp vào `categories.json` và làm mới trang công khai.

Mỗi lần lưu đều tự commit và push. Xem "Khi có băng đỏ" bên dưới nếu push hỏng.

### Quay lại bản trước ("Khôi phục")

Trong trình sửa có bảng **Lịch sử** với 5 bản đã xuất bản gần nhất. Bấm "Khôi phục" ở một bản:

- Nội dung đó vào **bản nháp**, không lên thẳng trang thật.
- Xem lại ở khung xem trước, rồi mới bấm **Xuất bản**.

Cố tình làm hai bước, vì một bản từ tuần trước có thể trỏ tới ảnh đã bị xoá trong khi đó.

Cần lùi xa hơn 5 bản thì phải dùng git:

```bash
git log --oneline -- src/data/categories.json     # tìm commit
git show <commit>:src/data/categories.json > /tmp/cu.json
```

rồi lấy phần `body` của trang cần khôi phục từ tệp đó.

---

## Sửa chân trang

`/admin/pages` → nút **Sửa chân trang**, hoặc vào thẳng `/admin/pages/footer`.

Chân trang hiện ở cuối **mọi** trang, nên sửa ở đây là sửa cho cả website cùng lúc. **Không có bản
nháp**: bấm Lưu là đăng ngay, giống màn hình Cài đặt.

Sửa được: tiêu đề bốn cột, dòng giờ mở cửa, nút Google Map (chữ và liên kết), danh sách mạng xã hội
(thêm/xoá/đổi thứ tự), các liên kết "Hỗ trợ khách hàng", đoạn giới thiệu đặt lịch, dòng đội ngũ,
dòng phụ trách, và dòng bản quyền.

Vài điều hay bị hỏi:

- **Số điện thoại, email, địa chỉ không nằm ở đây** mà ở `/admin/settings` — chúng dùng chung với
  nhiều chỗ khác trên site, nên chỉ có một nơi để sửa.
- **Biểu tượng mạng xã hội là danh sách chọn, không gõ tay được.** Giá trị của nó là tên lớp CSS;
  gõ sai một chữ thì icon không hiện mà cũng không báo lỗi. Danh sách chỉ gồm những biểu tượng mà
  bộ giao diện thật sự vẽ được — Telegram và Zalo không có trong đó.
- **Liên kết bản đồ ở đây khác bản đồ nhúng ở Cài đặt.** Cái này là địa chỉ chia sẻ của Google Maps
  cho nút bấm; cái kia là khung bản đồ nhúng trong trang.
- Hai dòng có biểu tượng ở cột cuối: dòng đội ngũ **có** liên kết, dòng phụ trách thì **không** —
  đúng như bản gốc, nên không có ô nhập đường dẫn cho dòng thứ hai.

---

## Viết bài blog

`/admin/posts` — bảng bài viết, có tab lọc **Tất cả · Đã xuất bản · Nháp · Đã lên lịch · Thùng rác**.

- **Viết bài mới** → nhập tiêu đề (slug tự sinh, sửa được), soạn nội dung, chọn danh mục, ảnh đại
  diện, rồi **Lưu nháp** hoặc **Xuất bản**.
- **Tự lưu** chạy mỗi 60 giây sau lần lưu đầu tiên. Mở lại bài mà có bản tự lưu mới hơn thì màn hình
  hỏi dùng bản nào. Lưu ý: bản tự lưu **không được commit**, nên nó chống mất bài vì đóng nhầm tab,
  không chống mất bài vì một lần deploy — việc đó là của nút Lưu.
- **Lên lịch**: chọn trạng thái "Đã lên lịch" rồi đặt ngày giờ. Tới giờ bài tự hiện trên trang thật,
  chậm nhất một phút, không cần thao tác gì thêm.
- **Xem trước** bài chưa xuất bản: `/preview/tin-tuc/<slug>` (cần đăng nhập). Trang công khai trả
  404 cho bài chưa xuất bản — đó là chủ đích.
- **Danh mục bài** ở `/admin/post-categories`, tách hẳn khỏi 17 trang trên thanh menu. Xoá một danh
  mục còn bài thì màn hình bắt chọn chuyển số bài đó đi đâu.

### Thùng rác

Nút "Thùng rác" **không xoá dữ liệu** — bài biến mất khỏi trang thật và khỏi sitemap ngay, nhưng vẫn
còn nguyên. Vào tab Thùng rác để **Khôi phục** (bài quay về trạng thái *nháp*, không tự lên lại
trang công khai) hoặc **Xoá vĩnh viễn**.

Xoá vĩnh viễn một bài đang được khối nào đó trỏ tới sẽ bị chặn kèm danh sách chỗ đang trỏ; muốn đi
tiếp phải xác nhận lần nữa.

### Dự án thì ở đâu?

`/admin/projects`. 73 thẻ dự án của `posts.json` trước đây nằm ở `/admin/posts`; đường dẫn đó nay
thuộc về blog. Dự án là **thẻ** dẫn tới thư viện ảnh, không có thân bài — khác hẳn bài blog.

### Nội dung dán vào được làm sạch, luôn luôn

Thân bài đi qua bộ lọc danh sách-cho-phép ở phía máy chủ trước khi chạm đĩa. Hệ quả thực tế:

- Dán từ Word/Google Docs thì `style`, `class`, rác `mso-` bị gỡ, chữ giữ nguyên.
- `<script>`, `onclick=`, `javascript:`, `<iframe>` tới máy chủ lạ đều bị chặn.
- `<h1>` bị gỡ — `h1` của trang là tiêu đề bài, hai `h1` là lỗi SEO.
- Ảnh chèn vào **bắt buộc** có mô tả (alt).

Nếu bài mất một định dạng nào đó sau khi lưu, gần như chắc chắn là thẻ đó không nằm trong danh sách
cho phép; màn soạn bài có báo lại tên thẻ đã bị gỡ.

---

## Kiểm tra dữ liệu (orphan check)

Tìm những chỗ nội dung còn trỏ tới thứ không còn tồn tại: bài viết đã xoá, ảnh đã xoá, tên khối lạ.
**Cả ba đều hỏng trong im lặng** — mục hoặc khối chỉ đơn giản biến mất khỏi trang, không có thông
báo lỗi nào, nên chỉ phép quét này nhìn thấy chúng.

- Trong admin: **Kiểm tra dữ liệu** ở thanh bên trái (`/admin/health`).
- Ngoài dòng lệnh, không cần máy chủ:

  ```bash
  npm run check:orphans
  ```

  Trả mã lỗi khác 0 khi có vấn đề, nên dùng được như cửa chắn trước khi deploy.

Sau khi xoá một ảnh đang được dùng (nút "Vẫn xoá"), thư viện hiện ngay danh sách những chỗ vừa gãy —
trang nào, khối thứ mấy, trường nào. Mở từng chỗ đó chọn ảnh khác, hoặc chép ảnh cũ trở lại
`public/files/`.

---

## Sao lưu

```bash
npm run backup
```

Chụp `src/data/` (JSON, bản nháp, lịch sử, nhật ký) và `public/files/` (thư viện ảnh) vào
`../kienmoc-backups/<dấu-thời-gian>/`, **ngoài repo** — để `git clean` hay `git checkout` không với
tới được. Đổi chỗ bằng biến `BACKUP_DIR`.

Chạy trước mỗi lần làm gì đó có thể sai: đợt sửa lớn, nâng cấp, dọn thư viện ảnh.

Khôi phục: dừng máy chủ, chép đè `src/data` và `public/files` về chỗ cũ, chạy `npm run check:orphans`
để chắc hai thư mục khớp nhau, rồi khởi động lại. Mỗi thư mục sao lưu có sẵn `README.txt` ghi commit
tương ứng lúc chụp.

> Vì sao vẫn cần sao lưu khi mọi thứ đã ở trong git: git giữ được `src/data`, nhưng một ảnh do admin
> tải lên rồi bị xoá bằng "Vẫn xoá" có thể chưa từng có mặt trong lịch sử git. Và nếu lỗi nằm ở
> chính tầng ghi thì commit "sửa" lại là commit chứa dữ liệu hỏng.

---

## Khi có băng đỏ "KHÔNG ĐỒNG BỘ ĐƯỢC"

Nghĩa là: **nội dung đã lưu đúng trên máy chủ, nhưng chưa lên được remote.** Hai chuyện khác nhau,
và đây là chuyện nghiêm trọng hơn — Render checkout lại từ remote ở mỗi lần deploy, nên thay đổi
chưa push sẽ **mất thật** ở lần deploy kế tiếp, không phải chỉ là chưa gọn gàng.

Việc cần làm ngay:

1. Chép lại nội dung vừa sửa (hoặc chụp màn hình) — đó là thứ đang có nguy cơ mất.
2. Xem log Render tìm dòng của `git push`, và xem `/admin` → nhật ký có dòng `sync-failed`.
3. Đừng deploy lại cho tới khi push được, vì deploy chính là thao tác làm mất dữ liệu.

Nguyên nhân hay gặp: repo trên máy chủ tụt lại sau khi có người push code (đã có
`git pull --rebase --autostash` trước mỗi lần push, nhưng rebase vẫn có thể xung đột), hoặc thông
tin đăng nhập git trên máy chủ hết hạn.

---

## Các phép kiểm tra tự động

| Lệnh | Cần máy chủ? | Kiểm gì |
|---|---|---|
| `npm run check:blocks` | không | Mọi khối trong dữ liệu thật đều có schema, và toàn bộ nội dung đang chạy vượt qua validate. |
| `npm run check:save` | không | 17 trang đi qua schema rồi trở ra không lệch một khoá nào. |
| `npm run check:orphans` | không | Không còn tham chiếu mồ côi; kèm phần tự kiểm tra chính phép quét. |
| `npm run check:blog` | không | Bộ làm sạch HTML trước 17 payload tấn công, luật slug, lên lịch, và dữ liệu blog trên đĩa. |
| `npm run check:security` | có (`npm run dev`) | Gõ cửa từng endpoint `/api/admin/*` không cookie, cookie giả, cookie hết hạn; thử khoá đăng nhập. |
| `npm run check:e2e` | có (`npm run dev`) | Chạy thật cả luồng: nháp → xem trước → xuất bản → khôi phục → menu → cài đặt. **Ghi dữ liệu thật và để lại commit thật**, chỉ chạy được với localhost. |

`check:security` để lại một dòng `login-blocked` trong nhật ký (đúng hành vi của máy chủ khi bị dò
mật khẩu); `check:e2e` để lại vài commit trong lịch sử nhưng trả nội dung về nguyên trạng từng byte.

---

## Những chỗ dễ hiểu nhầm

- **Lưu nháp không bao giờ đổi trang thật.** Trang công khai đọc `categories.json`, bản nháp nằm ở
  `drafts.json` — không phải chuyện phải nhớ kiểm tra, mà là chuyện không thể xảy ra.
- **Xoá bài viết ở màn hình Bài viết không dọn các trang đang trỏ tới nó.** Lưu lại trang đó sẽ bị
  chặn với lỗi 422, và `npm run check:orphans` chỉ ra đúng chỗ.
- **Ảnh trong `public/assets/` không nằm trong thư viện** và không xoá được qua admin — đó là ảnh
  của bộ khung giao diện gốc (icon khối thế mạnh, icon nút liên hệ nổi).
- **Trang xem trước `/preview/<slug>` cũng cần đăng nhập**, vì nó hiện nội dung chưa xuất bản.
- **Khối tin tức trên `/tin-tuc` để trống danh sách là cố ý**: để trống nghĩa là "tự động lấy bài
  blog mới nhất". Chọn tay chỉ khi cần ghim đúng vài bài.
- **Bản tự lưu không phải bản sao lưu.** Nó không được commit và không sống sót qua một lần deploy.
- **Sửa chân trang là sửa mọi trang cùng lúc**, và không có bước nháp để lùi lại.
