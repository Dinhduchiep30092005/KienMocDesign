import Link from "next/link";

import { getFooter } from "@/lib/content-store";

import FooterEditor from "./FooterEditor";

/**
 * Sửa chân trang — nội dung dùng chung cho **mọi** trang.
 *
 * Nằm dưới `/admin/pages` chứ không phải `/admin/settings` là có lý do: chân trang là *nội dung
 * hiển thị*, cùng loại việc với sửa một trang, chỉ khác ở chỗ nó xuất hiện trên tất cả các trang.
 * `/admin/settings` giữ đúng vai của nó — thông tin liên hệ và mấy nút nổi, những thứ mang tính cấu
 * hình.
 *
 * Đoạn `footer` là một segment tĩnh nên nó thắng `[slug]` ở cùng tầng; không trang nào trong 17
 * trang mang slug `footer`, nên không có gì bị che khuất.
 *
 * Lưu ý về phạm vi: **không có bản nháp**. Một trang có nháp vì nội dung của nó chỉ ảnh hưởng tới
 * chính nó; chân trang thì đổi là đổi khắp site, và một cơ chế nháp ở đây sẽ cần trả lời câu "xem
 * trước bản nháp của chân trang trên trang nào" — câu hỏi không có đáp án tốt. Bấm Lưu là đăng
 * ngay, đúng như màn hình Cài đặt.
 */
export default async function FooterScreen() {
  const footer = await getFooter();

  return (
    <>
      <h1 className="adm-page-title">Chân trang</h1>
      <p className="adm-page-sub">
        <Link href="/admin/pages">← Về danh sách trang</Link>
      </p>

      <div className="adm-note">
        Nội dung ở đây hiện ở <strong>cuối mọi trang</strong> của website, nên một thay đổi nhỏ cũng
        thấy được ngay ở tất cả các trang. Không có bản nháp: bấm Lưu là đăng.
        <br />
        Dòng thông tin liên hệ (điện thoại, email, địa chỉ) không nằm ở đây mà ở{" "}
        <Link href="/admin/settings">Cài đặt</Link> — chúng dùng chung với nhiều chỗ khác trên site.
      </div>

      <FooterEditor initial={footer} />
    </>
  );
}
