import { config } from "@/lib/config";
import { createPhotoId } from "@/lib/photo-id";
import { getPublicOrigin } from "@/lib/server/public-origin";
import { fail } from "@/lib/server/respond";
import { hasBoothSession } from "@/lib/server/session";
import { getStorage } from "@/lib/server/storage";

export async function POST(request: Request) {
  if (!(await hasBoothSession())) {
    return fail(401, "부스 PIN을 입력한 기기만 사진을 올릴 수 있어요.");
  }
  if (request.headers.get("content-type") !== "image/jpeg") {
    return fail(415, "JPEG 사진만 올릴 수 있어요.");
  }

  const { maxBytes } = config.upload;
  if (Number(request.headers.get("content-length")) > maxBytes) {
    return fail(413, "사진이 너무 커요.");
  }
  const jpeg = new Uint8Array(await request.arrayBuffer());
  if (jpeg.byteLength > maxBytes) return fail(413, "사진이 너무 커요.");
  if (!isJpeg(jpeg)) return fail(415, "JPEG 사진만 올릴 수 있어요.");

  const { id, expiresAt } = createPhotoId(config.retentionDays);
  const storage = await getStorage();
  await storage.save(id, jpeg);

  return Response.json(
    {
      id,
      url: `${await getPublicOrigin(request)}/p/${id}`,
      expiresAt: expiresAt.toISOString(),
    },
    { status: 201 },
  );
}

/** 이름만 JPEG인 다른 파일을 걸러 낸다. */
function isJpeg(bytes: Uint8Array) {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
