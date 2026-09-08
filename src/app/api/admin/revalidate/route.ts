import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

import { requireSession } from "@/lib/admin-auth";
import { invalidateContentCache } from "@/lib/content-store";

/**
 * Pushes a content edit out to the public site.
 *
 * Public routes are still statically prerendered, so editing a JSON file on disk does not by itself
 * change what visitors see — the built HTML is served until the path is revalidated. Every future
 * admin write (Task 05) ends by calling this, which is what makes "edit, see it live, no rebuild"
 * true without giving up static rendering.
 */
export async function POST(request: Request) {
  const denied = await requireSession();
  if (denied) return denied;

  let path: string | undefined;
  try {
    const body = (await request.json()) as { path?: unknown };
    if (typeof body.path === "string" && body.path.startsWith("/")) path = body.path;
  } catch {
    // An empty body means "revalidate everything", which is the default below.
  }

  invalidateContentCache();
  if (path) revalidatePath(path);
  else revalidatePath("/", "layout");

  return NextResponse.json({ ok: true, revalidated: path ?? "all" });
}
