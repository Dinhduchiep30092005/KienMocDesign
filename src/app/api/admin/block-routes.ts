import { NextResponse } from "next/server";

import { parseJsonObject, unknownFields } from "@/lib/admin-patch";
import { describeIssue } from "@/lib/block-zod";
import { recentCommits } from "@/lib/git-commit";
import { readHistory } from "@/lib/page-store";
import {
  discardAction,
  publishAction,
  restoreAction,
  saveDraftAction,
  type ActionResult,
  type ContentTarget,
} from "@/lib/page-actions";

/**
 * Một hình dạng trả lời duy nhất cho cả bốn endpoint ghi của trình sửa khối.
 *
 * Lỗi kiểm tra trả **422**, không phải 400: yêu cầu đúng cú pháp, chỉ nội dung bên trong chưa hợp
 * lệ — và kèm theo `issues` để trình sửa chỉ thẳng vào khối và field sai thay vì chỉ hiện một câu
 * "lưu thất bại". `describeIssue` cho sẵn dạng một dòng, để lỗi vẫn đọc được cả khi gọi bằng
 * `curl` chứ không qua giao diện.
 *
 * Nằm trong cây route thay vì trong `src/lib`: nó chỉ là cách gói `ActionResult` thành HTTP, và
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

/* ================================================================= xử lý HTTP dùng chung */

/**
 * Bốn thao tác ghi của trình sửa khối, đã gói thành handler HTTP.
 *
 * Trang danh mục (`/api/admin/pages/<slug>/…`) và trang chi tiết dự án
 * (`/api/admin/projects/<id>/…`) nhận **cùng** một hình dạng yêu cầu và trả về cùng một hình dạng
 * trả lời; thứ duy nhất khác nhau là `ContentTarget` dựng từ URL. Chép bốn handler ra lần thứ hai
 * là dựng một đường ghi thứ hai — và một đường ghi thứ hai là một chỗ để quên mất `pushHistory`
 * hoặc quên `revalidatePath` mà không ai thấy cho tới khi mất dữ liệu. Nên chúng nằm ở đây, một
 * bản duy nhất, còn hai nhánh route chỉ còn việc nói mình đang ghi vào đâu.
 */

/** `PUT …/draft` — lưu nội dung đang mở vào `drafts.json`. */
export async function handleSaveDraft(request: Request, target: ContentTarget) {
  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ["body"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }
  if (!("body" in parsed.body)) {
    return NextResponse.json({ error: "Thiếu trường body" }, { status: 400 });
  }

  return actionResponse(await saveDraftAction(target, parsed.body.body));
}

/** `DELETE …/draft` — bỏ bản nháp, quay về nội dung đang công khai. */
export async function handleDiscardDraft(target: ContentTarget) {
  return actionResponse(await discardAction(target));
}

/**
 * `POST …/publish` — xuất bản.
 *
 * Yêu cầu rỗng (`Content-Length: 0`) là hợp lệ và có nghĩa "xuất bản bản nháp đang lưu"; đó là cách
 * màn hình danh sách gọi, nơi không có nội dung nào trong tay để gửi lên.
 */
export async function handlePublish(request: Request, target: ContentTarget) {
  const raw = await request.text();
  if (raw.trim() === "") return actionResponse(await publishAction(target));

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không phải JSON hợp lệ" }, { status: 400 });
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return NextResponse.json({ error: "Dữ liệu gửi lên phải là một đối tượng JSON" }, { status: 400 });
  }

  const payload = parsed as Record<string, unknown>;
  const extra = unknownFields(payload, ["body"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  return actionResponse(await publishAction(target, "body" in payload ? payload.body : undefined));
}

/**
 * `GET …/history` — siêu dữ liệu các bản đã xuất bản trước đó, **không kèm `body`**.
 *
 * Một phiên bản là cả nội dung trang, nên trả kèm thân bài sẽ nặng gấp năm lần trang chỉ để vẽ năm
 * dòng ngày tháng. Nút "Khôi phục" gửi lại chỉ số, còn nội dung máy chủ tự đọc từ file của nó.
 */
export async function handleHistory(target: ContentTarget) {
  const history = await readHistory(target.key);
  return NextResponse.json({
    versions: history.map((entry, index) => ({
      index,
      savedAt: entry.savedAt,
      by: entry.by,
      note: entry.note,
      blocks: entry.body.length,
    })),
    // Commit gần nhất chạm đúng file nội dung của đích này, để màn hình admin trả lời được câu
    // "lần lưu vừa rồi có vào git không" mà không ai phải mở terminal trên máy chủ.
    commits: await recentCommits(target.contentPath, 5),
  });
}

/** `POST …/history` — khôi phục một phiên bản **vào bản nháp**, xem `restoreAction`. */
export async function handleRestore(request: Request, target: ContentTarget) {
  const parsed = await parseJsonObject(request);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const extra = unknownFields(parsed.body, ["index"]);
  if (extra.length) {
    return NextResponse.json(
      { error: `Không cho phép gửi trường: ${extra.join(", ")}` },
      { status: 400 },
    );
  }

  const index = parsed.body.index;
  if (typeof index !== "number" || !Number.isInteger(index) || index < 0) {
    return NextResponse.json({ error: "index phải là số nguyên không âm" }, { status: 400 });
  }

  return actionResponse(await restoreAction(target, index));
}
