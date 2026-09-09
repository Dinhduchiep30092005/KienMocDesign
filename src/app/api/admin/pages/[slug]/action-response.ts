import { NextResponse } from "next/server";

import { describeIssue } from "@/lib/block-zod";
import type { ActionResult } from "@/lib/page-actions";

/**
 * Một hình dạng trả lời duy nhất cho cả bốn endpoint ghi của trình sửa khối.
 *
 * Lỗi kiểm tra trả **422**, không phải 400: yêu cầu đúng cú pháp, chỉ nội dung bên trong chưa hợp
 * lệ — và kèm theo `issues` để trình sửa chỉ thẳng vào khối và field sai thay vì chỉ hiện một câu
 * "lưu thất bại". `describeIssue` cho sẵn dạng một dòng, để lỗi vẫn đọc được cả khi gọi bằng
 * `curl` chứ không qua giao diện.
 *
 * Nằm cạnh các route thay vì trong `src/lib`: nó chỉ là cách gói `ActionResult` thành HTTP, và
 * Next bỏ qua mọi file không tên `route.ts` trong thư mục route.
 */
export function actionResponse(result: ActionResult) {
  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error,
        ...(result.issues
          ? { issues: result.issues, messages: result.issues.map(describeIssue) }
          : {}),
      },
      { status: result.status },
    );
  }

  return NextResponse.json({
    ok: true,
    body: result.body,
    draft: result.draft ?? null,
    summary: result.summary,
    commit: result.commit,
  });
}
