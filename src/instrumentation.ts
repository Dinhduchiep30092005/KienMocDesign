/**
 * Chạy một lần mỗi khi một tiến trình máy chủ Next khởi động.
 *
 * Ở đây có đúng một việc: in chẩn đoán git ra log. Lý do phải là lúc khởi động chứ không phải một
 * trang trong `/admin` — câu hỏi cần trả lời là "trên máy chủ production, git có dùng được không",
 * và câu trả lời phải xuất hiện trong log Render sau **một** lần deploy, không cần ai đăng nhập,
 * không cần ai bấm gì. Có thêm endpoint `/api/admin/git-diagnostics` để hỏi lại sau này (ví dụ sau
 * khi thêm token) mà không phải deploy thêm lần nữa.
 *
 * Nó chỉ đọc. Không có đường nào từ file này ghi ra đĩa hay ra mạng.
 *
 * `register` phải xong trước khi máy chủ nhận yêu cầu đầu tiên, nên nó không được phép hỏng: mọi lỗi
 * bị nuốt tại chỗ. Một chẩn đoán không chạy được thì cùng lắm là thiếu thông tin, còn một
 * `instrumentation` ném lỗi là cả site không lên.
 */
export async function register() {
  // `register` chạy ở cả runtime Node lẫn Edge; `child_process` chỉ có ở Node.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  try {
    const { collectGitDiagnostics, logGitDiagnostics } = await import("./lib/git-diagnostics");
    logGitDiagnostics(await collectGitDiagnostics());
  } catch (error) {
    console.log("[git-diag] không chạy được chẩn đoán:", (error as Error)?.message ?? error);
  }
}
