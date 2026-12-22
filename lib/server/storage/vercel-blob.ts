import "server-only";
import { BlobNotFoundError, get, head, put } from "@vercel/blob";
import type { PhotoStorage } from "./types";

const pathOf = (id: string) => `photos/${id}.jpg`;
const DAY_SECONDS = 86_400;

/** 배포용. Private으로 만든 Blob 저장소를 프로젝트에 연결하면 인증 정보는 Vercel이 넣어 준다. */
export const vercelBlobStorage: PhotoStorage = {
  async save({ id, expiresAt }, jpeg) {
    const secondsLeft = (expiresAt.getTime() - Date.now()) / 1000;
    await put(pathOf(id), Buffer.from(jpeg), {
      access: "private",
      contentType: "image/jpeg",
      // 하루 단위로만 정할 수 있어서, 기한보다 먼저 지워지지 않게 올림한다.
      ttlDays: Math.ceil(secondsLeft / DAY_SECONDS),
      // 기본값은 한 달이라, 파일이 지워진 뒤에도 CDN에 얼굴 사진이 남을 수 있다.
      cacheControlMaxAge: DAY_SECONDS,
    });
  },

  async exists(id) {
    try {
      await head(pathOf(id));
      return true;
    } catch (error) {
      if (error instanceof BlobNotFoundError) return false;
      throw error;
    }
  },

  async open(id) {
    const result = await get(pathOf(id), { access: "private" });
    if (result?.statusCode !== 200) return null;
    return { body: result.stream, size: result.blob.size };
  },
};
