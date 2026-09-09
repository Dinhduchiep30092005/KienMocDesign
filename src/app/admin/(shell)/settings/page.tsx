import { draftsFrom } from "@/lib/contact-schema";
import { getContactInfo, getFloatingButtons } from "@/lib/content-store";
import { listMedia, listOriginalAssetImages } from "@/lib/media";

import SettingsForm from "./SettingsForm";

/**
 * Màn hình Cài đặt: thông tin liên hệ và các nút liên hệ nổi.
 *
 * `draftsFrom` dựng đủ bốn dòng liên hệ kể cả khi file chưa có mục tương ứng — dữ liệu thật hiện
 * chưa có địa chỉ bản đồ (khối bản đồ đang chạy bằng địa chỉ mặc định của bản gốc), và một ô trống
 * để điền thì hữu ích hơn là một màn hình không nhắc gì tới nó.
 *
 * Danh sách ảnh dùng làm icon gồm cả hai nguồn: thư viện `/files` (ảnh người biên tập tải lên) và
 * `/assets` của bản gốc — ba icon đang chạy nằm ở nguồn thứ hai, nên bỏ nó đi thì màn hình không
 * hiện nổi thứ đang có.
 */
export default async function AdminSettingsScreen() {
  const [contactInfo, buttons, media, assets] = await Promise.all([
    getContactInfo(),
    getFloatingButtons(),
    listMedia(),
    listOriginalAssetImages(),
  ]);

  return (
    <SettingsForm
      initialContact={draftsFrom(contactInfo)}
      initialButtons={buttons}
      mediaIcons={media.map((item) => item.url)}
      assetIcons={assets}
    />
  );
}
