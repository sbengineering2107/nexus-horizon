import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";

/**
 * Refresh every cached page now, after new project data is imported (the import command calls
 * this). Without it pages still refresh on their own within the hour. Needs REVALIDATE_SECRET.
 */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return new Response("Not found", { status: 404 });
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return new Response("Unauthorized", { status: 401 });
  }
  revalidatePath("/", "layout");
  return Response.json({ revalidated: true });
}
