import { getContactInfo } from "@/lib/content-store";
import { draftsFrom } from "@/lib/contact-schema";

import SettingsForm from "./SettingsForm";

/**
 * Màn hình Cài đặt.
 *
 * `draftsFrom` dựng đủ bốn dòng của form kể cả khi file chưa có mục nào tương ứng — dữ liệu thật
 * hiện chưa có địa chỉ bản đồ (khối bản đồ đang chạy bằng địa chỉ mặc định của bản gốc), và một ô
 * trống để điền thì hữu ích hơn là một màn hình không nhắc gì tới nó.
 */
export default async function AdminSettingsScreen() {
  return <SettingsForm initial={draftsFrom(await getContactInfo())} />;
}
