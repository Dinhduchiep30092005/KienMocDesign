import "server-only";

/**
 * Shared request handling for the admin's PATCH endpoints.
 *
 * The rule these enforce is that an unknown field is an error, not something to ignore. Silently
 * dropping it would let a typo'd request report success while changing nothing, and would make a
 * future field appear writable before anyone has decided what validating it means.
 */
export type ParsedBody = { ok: true; body: Record<string, unknown> } | { ok: false; error: string };

export async function parseJsonObject(request: Request): Promise<ParsedBody> {
  let parsed: unknown;
  try {
    parsed = await request.json();
  } catch {
    return { ok: false, error: "Dữ liệu gửi lên không phải JSON hợp lệ" };
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { ok: false, error: "Dữ liệu gửi lên phải là một đối tượng JSON" };
  }
  return { ok: true, body: parsed as Record<string, unknown> };
}

/** Names present in the body that the endpoint does not accept. */
export function unknownFields(
  body: Record<string, unknown>,
  allowed: readonly string[],
): string[] {
  return Object.keys(body).filter((key) => !allowed.includes(key));
}

/** A trimmed, non-empty string, or null when the value is not usable. */
export function readText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
