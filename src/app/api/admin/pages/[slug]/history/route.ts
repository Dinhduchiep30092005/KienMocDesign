import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { parseJsonObject, unknownFields } from "@/lib/admin-patch";
import { restoreAction } from "@/lib/page-actions";
import { readHistory } from "@/lib/page-store";
import { recentCommits } from "@/lib/git-commit";

import { actionResponse } from "../action-response";

/**
 * Các bản đã xuất bản trước đó của một trang.
 *
 * `GET` trả về **siêu dữ liệu, không kèm `body`**: một phiên bản là cả nội dung trang, và danh sách
 * 5 phiên bản sẽ nặng gấp năm lần trang chỉ để vẽ ra năm dòng ngày tháng. Nút "Khôi phục" gửi lại
 * chỉ số, còn nội dung thì máy chủ tự đọc từ file của nó.
 *
 * Kèm theo là vài commit gần nhất chạm vào `categories.json`, để màn hình admin trả lời được luôn
 * câu "lần lưu vừa rồi có vào git không" mà không ai phải mở terminal trên máy chủ.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

  const { slug } = await params;
  const history = await readHistory(slug);

  return NextResponse.json({
    versions: history.map((entry, index) => ({
      index,
      savedAt: entry.savedAt,
      by: entry.by,
      note: entry.note,
      blocks: entry.body.length,
    })),
    commits: await recentCommits("src/data/categories.json", 5),
  });
}

/** Khôi phục một phiên bản vào bản nháp. Xem `restoreAction` về việc vì sao không thẳng ra trang. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const denied = await requireSession();
  if (denied) return denied;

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

  const { slug } = await params;
  return actionResponse(await restoreAction(slug, index));
}
