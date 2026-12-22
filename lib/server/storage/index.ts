import "server-only";
import type { PhotoStorage } from "./types";

/**
 * 따로 정하지 않으면 Vercel에서는 Blob, 그 밖에서는 파일에 저장한다.
 * Vercel 함수의 디스크는 곧 사라지므로 Blob이 연결되지 않았더라도 파일로 대신하지 않는다.
 */
export async function getStorage(): Promise<PhotoStorage> {
  const kind =
    process.env.PHOTO_STORAGE || (process.env.VERCEL ? "vercel-blob" : "file");

  switch (kind) {
    case "file":
      return (await import("./file")).fileStorage;
    case "vercel-blob":
      return (await import("./vercel-blob")).vercelBlobStorage;
    default:
      throw new Error(
        `PHOTO_STORAGE는 file 또는 vercel-blob이어야 합니다: ${kind}`,
      );
  }
}
