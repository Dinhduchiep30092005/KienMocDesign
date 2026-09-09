import { z } from "zod";

import {
  BLOCK_SCHEMAS,
  type BlockSchema,
  type FieldSchema,
  type ValidationContext,
  validateBlock,
} from "./blockSchemas";
import type { BodyBlock } from "./types";

/**
 * Lớp kiểm tra phía máy chủ cho `body[]` của một trang.
 *
 * Trình sửa đã kiểm tra ngay khi gõ (`validateBlock`), nhưng đó là kiểm tra cho người dùng xem chứ
 * không phải hàng rào: `PUT /api/admin/pages/<slug>/draft` là một endpoint HTTP, ai có phiên đăng
 * nhập cũng gọi thẳng được với bất kỳ JSON nào. Mọi thứ ghi xuống `categories.json` phải đi qua
 * đây, và phải đi qua **trước** khi có một byte nào chạm đĩa — một `body[]` sai kiểu lọt xuống file
 * là một trang công khai trắng, không phải một thông báo lỗi.
 *
 * Hai tầng, cố ý tách rời:
 *
 * 1. **Kiểu dữ liệu — zod.** Mỗi `FieldSchema["type"]` ánh xạ 1-1 sang một kiểu zod (`zodForField`).
 *    Tầng này chỉ trả lời "giá trị này có đúng hình dạng để ghi xuống JSON không".
 * 2. **Ràng buộc — `validateBlock` của Task 03.** Bắt buộc, độ dài, khớp biểu thức, ảnh còn trong
 *    thư viện, `itemPicker` còn trỏ tới nội dung có thật.
 *
 * Tầng 2 **không** được chép lại thành luật zod. `blockSchemas.ts` là nơi duy nhất mô tả ràng buộc;
 * viết lại chúng ở đây bằng `.min()`/`.regex()` sẽ cho hai bản luật cùng tồn tại, và bản ở đây là
 * bản không ai nhớ sửa. `superRefine` gọi thẳng vào hàm cũ, nên sửa một ràng buộc ở Task 03 là sửa
 * cả phía máy chủ.
 *
 * File này không import `node:` gì cả — script kiểm tra ở `scripts/` nạp nó trực tiếp.
 */

/* ------------------------------------------------------------------ kiểu ↔ zod */

/**
 * Một kiểu field → một kiểu zod.
 *
 * Nghiêm ngặt hơn dữ liệu một chút ở đúng một chỗ: `number` với `emit: "string"` chỉ nhận chuỗi và
 * `emit: "number"` chỉ nhận số. Đó chính là điều `normalizeValue` bảo đảm ở phía trình sửa, và là
 * lý do `perPage` còn là `"12"` ở ListProject nhưng là `4` ở NewsList — nới lỏng ở đây sẽ khiến
 * một client tự viết đẩy được kiểu kia vào và làm trang lệch khỏi bản gốc.
 */
function zodForField(field: FieldSchema, frozen: readonly string[]): z.ZodType {
  switch (field.type) {
    case "text":
    case "richtext":
    case "image":
    case "link":
    // `select`: kiểu là chuỗi, còn "có nằm trong danh sách không" là ràng buộc của tầng 2, nơi câu
    // báo lỗi đã được viết bằng tiếng Việt cho người biên tập đọc.
    case "select":
      return z.string();

    case "switch":
      return z.boolean();

    case "number":
      // Chuỗi rỗng là "chưa nhập" ở cả hai kiểu emit — `emptyValue` sinh ra nó và CMS cũng có.
      return field.emit === "number" ? z.union([z.number(), z.literal("")]) : z.string();

    case "itemPicker":
      // Phần tử `nullable` vì dữ liệu CMS thật có chỗ như thế: `NewsFeature.items` của
      // `du-an/thiet-ke/nha-pho-long-bien` là `[…, null, …]`. `resolveItems` bỏ qua phần tử không
      // phải chuỗi mà không nói gì, nên trang vẫn hiện đúng — nhưng nếu tầng này từ chối hình dạng
      // đó thì trang **đang chạy** ấy vĩnh viễn không lưu lại được từ trình sửa. Cùng lý do khiến
      // `StrengthsSection.items[].slug` được khai `nullable`: tầng zod trả lời "có ghi xuống JSON
      // được không", không phải "có đẹp không". `validateBlock` vốn đã chấp nhận hình dạng này, nên
      // đây cũng là chỗ làm hai tầng thôi mâu thuẫn với nhau.
      return z.array(z.string().nullable());

    // Mỗi ảnh trong `images`/`slides` còn mang `childName: {__key}` của CMS gốc, nên khoá đó phải
    // được khai báo `frozen` ở block tương ứng — không thì nó bị từ chối ngay lần lưu đầu tiên.
    case "imageList":
      return z.array(
        z.strictObject({
          [field.itemKey]: z.string().nullable().optional(),
          ...frozenShape(frozen),
        }),
      );

    case "objectList": {
      const item = z.strictObject({ ...shapeOf(field.fields, frozen), ...frozenShape(frozen) });
      // `single` (nút bấm) là một đối tượng, và `null` là cách bản gốc nói "không có nút".
      return field.single ? z.union([item, z.null()]) : z.array(item);
    }
  }
}

/**
 * Mọi field đều `nullable().optional()`.
 *
 * Không phải nới lỏng cho dễ: đó là đúng hai cách bản gốc viết "chưa đặt". CMS bỏ hẳn khoá của prop
 * không dùng (`undefined`), nhưng với field con trong danh sách thì nó giữ khoá và điền `null` —
 * `StrengthsSection.items[].slug` và `TeamArchitect.teams[].backgroundImg` đang là `null` trên
 * trang thật lúc này. Bắt buộc kiểu chuỗi ở đây sẽ khoá luôn 5 trang đang chạy, và "sửa" dữ liệu
 * cho khớp schema là đúng thứ bản clone không được phép làm.
 *
 * "Bắt buộc" vì thế là ràng buộc của tầng 2 (`required` → "Không được để trống", và `isBlank` coi
 * `null` là trống), không phải của tầng kiểu.
 */
function shapeOf(fields: FieldSchema[], frozen: readonly string[]): Record<string, z.ZodType> {
  // `z.ZodRawShape` là readonly ở zod 4, nên dựng bằng một record thường rồi mới đưa vào `strictObject`.
  const shape: Record<string, z.ZodType> = {};
  for (const field of fields) shape[field.key] = zodForField(field, frozen).nullable().optional();
  return shape;
}

/**
 * Các khoá "đóng băng" của một block: có thật trong dữ liệu CMS, cố ý không có ô nhập nào.
 *
 * Giá trị để `unknown` — mục đích không phải kiểm nội dung mà là **cho phép đúng những cái tên
 * này**, để chúng đi qua nguyên vẹn còn tên khác thì không. Danh sách lấy từ `passthrough` của
 * schema, và `scripts/check-block-schemas.mjs` bảo đảm nó phủ hết dữ liệu thật: nó quét mọi khoá ở
 * mọi tầng của `categories.json` và báo lỗi khi gặp khoá nào không có trong `fields` lẫn
 * `passthrough`. Vì phép quét đó không phân biệt tầng, danh sách này cũng được chấp nhận ở mọi tầng
 * bên trong props của block — đúng bằng thứ mà phép quét bảo đảm.
 */
function frozenShape(keys: readonly string[]): Record<string, z.ZodType> {
  const shape: Record<string, z.ZodType> = {};
  for (const key of keys) shape[key] = z.unknown().optional();
  return shape;
}

/**
 * Schema `props` của một block: **danh sách khoá chốt cứng**, không nhận khoá lạ.
 *
 * Đây từng là `looseObject`, và đó là một lỗ hổng. `looseObject` giải đúng bài toán "giữ lại
 * `fontSizeTitle` và `childName`, những khoá CMS thật mà schema không mô tả", nhưng nó giải bằng
 * cách cho **mọi** khoá đi qua — kể cả `className` do một client tự viết gửi lên. Toàn bộ ràng buộc
 * pixel-perfect của bản clone dựa trên việc người biên tập chỉ đổi được nội dung chứ không đổi được
 * markup hay class; một `props` không giới hạn là đúng cái cửa đó, mở sẵn.
 *
 * Cách vá không làm mất gì: khoá CMS không có ô nhập được **khai báo tên** trong `passthrough` của
 * schema (`frozenShape`), nên chúng vẫn đi qua nguyên vẹn; mọi tên khác bị từ chối. Không phải
 * merge theo chỉ số với dữ liệu trên đĩa — merge kiểu đó cần ghép khối mới với khối cũ, và sau một
 * lần kéo-thả thì không còn phép ghép nào đúng.
 *
 * Từ chối chứ không lặng lẽ bỏ đi, đúng quy ước của mọi endpoint ghi khác trong `/admin`: khoá lạ
 * là dấu hiệu có gì đó sai ở phía gọi, và một câu báo lỗi nói rõ tên khoá thì tra được, còn dữ liệu
 * bị bỏ âm thầm thì không.
 */
const propsSchemas = new Map<string, z.ZodType>();

function propsSchemaFor(name: string, schema: BlockSchema): z.ZodType {
  const cached = propsSchemas.get(name);
  if (cached) return cached;

  const frozen = schema.passthrough ?? [];
  const built = z.strictObject({ ...shapeOf(schema.fields, frozen), ...frozenShape(frozen) });
  propsSchemas.set(name, built);
  return built;
}

/* ------------------------------------------------------------------ lỗi trả về */

/** Một lỗi, đã quy về đúng chỗ người biên tập phải sửa. */
export type BodyIssue = {
  /** Chỉ số khối trong `body[]`. */
  block: number;
  /** Tên block, để báo lỗi đọc được mà không phải tra ngược chỉ số. */
  blockName: string;
  /** Đường dẫn field trong `props` (`title`, `slides.0.name`), hoặc `null` nếu lỗi ở cả khối. */
  field: string | null;
  message: string;
};

const TYPE_NAMES: Record<string, string> = {
  string: "chuỗi",
  number: "số",
  boolean: "true/false",
  array: "danh sách",
  object: "đối tượng",
  null: "null",
};

/** Câu báo lỗi kiểu, viết bằng tiếng Việt thay vì để nguyên câu tiếng Anh của zod. */
function typeMessage(issue: z.core.$ZodIssue): string {
  if (issue.code === "invalid_type") {
    const expected = TYPE_NAMES[issue.expected] ?? issue.expected;
    return `Sai kiểu dữ liệu: cần ${expected}`;
  }
  if (issue.code === "invalid_union") return "Sai kiểu dữ liệu";
  if (issue.code === "unrecognized_keys") {
    return `Khoá không được phép: ${issue.keys.join(", ")}`;
  }
  return issue.message;
}

/** `["slides", 0, "name"]` → `"slides.0.name"`, đúng dạng khoá `FieldIssues` của Task 03 dùng. */
function joinPath(path: readonly PropertyKey[]): string | null {
  return path.length ? path.map(String).join(".") : null;
}

/* ------------------------------------------------------------------ schema của cả body */

/**
 * Vỏ của một khối. `strictObject`: `name` / `props` / `hidden` là toàn bộ những gì một khối được
 * mang. Khoá lạ ở tầng này không phải dữ liệu CMS cần giữ mà là dấu hiệu người gọi đang gửi thứ
 * endpoint chưa biết cách kiểm — cùng một luật với `unknownFields` ở các PATCH khác.
 */
const blockShell = z.strictObject({
  name: z.string().min(1),
  props: z.record(z.string(), z.unknown()).optional(),
  hidden: z.boolean().optional(),
});

/**
 * Schema cho cả `body[]` của một trang, gắn với một bối cảnh cụ thể (ảnh nào còn, mục nào còn).
 *
 * Dựng theo yêu cầu chứ không phải hằng số module: `context` đọc từ đĩa và đổi mỗi lần có người
 * upload ảnh hoặc xoá bài viết, nên một schema dựng sẵn sẽ kiểm theo trạng thái của lần khởi động.
 */
export function bodySchema(context: ValidationContext): z.ZodType<BodyBlock[]> {
  return z.array(
    blockShell.superRefine((block, ctx) => {
      const schema = BLOCK_SCHEMAS[block.name];
      if (!schema) {
        ctx.addIssue({
          code: "custom",
          path: ["name"],
          message: `Không có khối nào tên "${block.name}"`,
        });
        return;
      }

      const parsed = propsSchemaFor(block.name, schema).safeParse(block.props ?? {});
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          ctx.addIssue({ code: "custom", path: ["props", ...issue.path], message: typeMessage(issue) });
        }
        // Ràng buộc chạy trên giá trị sai kiểu chỉ sinh thêm lỗi ăn theo; một lỗi thật đọc dễ hơn.
        return;
      }

      const { errors } = validateBlock(block.name, parsed.data as Record<string, unknown>, context);
      for (const [path, message] of Object.entries(errors)) {
        ctx.addIssue({ code: "custom", path: ["props", ...path.split(".")], message });
      }
    }),
  ) as unknown as z.ZodType<BodyBlock[]>;
}

export type BodyParseResult =
  | { ok: true; body: BodyBlock[] }
  | { ok: false; issues: BodyIssue[] };

/**
 * Kiểm tra dữ liệu thô nhận từ trình sửa và trả về `body[]` đã sạch, hoặc danh sách lỗi.
 *
 * Giá trị trả về là thứ đi thẳng vào file: zod trả bản đã phân tích, nên khoá lạ ở tầng vỏ khối
 * không thể đi kèm. `props` thì giữ nguyên toàn bộ (xem `propsSchemaFor`).
 */
export function parseBody(raw: unknown, context: ValidationContext): BodyParseResult {
  const result = bodySchema(context).safeParse(raw);
  if (result.success) return { ok: true, body: result.data };

  const issues: BodyIssue[] = result.error.issues.map((issue) => {
    const [index, ...rest] = issue.path;
    const block = typeof index === "number" ? index : -1;
    // `rest` bắt đầu bằng "props" cho lỗi của field; bỏ nó đi để đường dẫn khớp với `FieldRenderer`.
    const inProps = rest[0] === "props";
    const blockName =
      block >= 0 && Array.isArray(raw)
        ? String((raw[block] as { name?: unknown })?.name ?? "?")
        : "?";

    return {
      block,
      blockName,
      field: joinPath(inProps ? rest.slice(1) : rest),
      message: block < 0 ? typeMessage(issue) : inProps ? issue.message : typeMessage(issue),
    };
  });

  return { ok: false, issues };
}

/** Một dòng lỗi đọc được, cho log và cho thông báo trả về HTTP. */
export function describeIssue(issue: BodyIssue): string {
  const where = issue.block >= 0 ? `Khối ${issue.block + 1} (${issue.blockName})` : "Dữ liệu gửi lên";
  return issue.field ? `${where} · ${issue.field}: ${issue.message}` : `${where}: ${issue.message}`;
}
