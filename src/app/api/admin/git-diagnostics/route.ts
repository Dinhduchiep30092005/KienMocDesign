import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { collectGitDiagnostics } from "@/lib/git-diagnostics";

/**
 * Chẩn đoán git, hỏi theo yêu cầu.
 *
 * Cùng dữ liệu mà `instrumentation.ts` in ra log lúc khởi động. Có endpoint này để sau khi đổi biến
 * môi trường hay thêm token trên Render, việc kiểm tra lại là một lần `curl` chứ không phải một lần
 * deploy — và những thứ đó là loại hay phải thử vài lần mới đúng.
 *
 * `GET` và chỉ đọc: nó không ghi, không commit, không push, không đổi config. Vẫn phải có phiên đăng
 * nhập, vì đầu ra kể ra remote, nhánh và danh tính của kho — không phải bí mật, nhưng cũng không
 * phải thứ để ngoài đường.
 *
 * Token trong URL remote đã được `maskSecrets` che trước khi rời khỏi `git-diagnostics.ts`, nên nó
 * không thể lọt ra qua đây cũng như không thể lọt vào log.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireSession();
  if (denied) return denied;

  return NextResponse.json(await collectGitDiagnostics());
}
