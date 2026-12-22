import type { NextRequest } from "next/server";
import { isExpired, parsePhotoId } from "@/lib/photo-id";
import { fail } from "@/lib/server/respond";
import { getStorage } from "@/lib/server/storage";

const MAX_CACHE_SECONDS = 86_400;

export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/api/photos/[id]">,
) {
  const photo = parsePhotoId((await params).id);
  if (!photo) return fail(404, "사진을 찾을 수 없어요.");
  if (isExpired(photo)) return fail(410, "보관 기간이 끝나 삭제된 사진이에요.");

  const storage = await getStorage();
  const file = await storage.open(photo.id);
  if (!file) return fail(404, "사진을 찾을 수 없어요.");

  const secondsLeft = (photo.expiresAt.getTime() - Date.now()) / 1000;
  const maxAge = Math.floor(Math.min(MAX_CACHE_SECONDS, secondsLeft));
  const disposition = request.nextUrl.searchParams.has("download")
    ? "attachment"
    : "inline";

  return new Response(file.body, {
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(file.size),
      "Content-Disposition": `${disposition}; filename="likelion-fourcut-${photo.id.slice(0, 8)}.jpg"`,
      "Cache-Control": `private, max-age=${maxAge}`,
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, noimageindex",
    },
  });
}
