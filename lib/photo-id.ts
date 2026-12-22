import { nanoid } from "nanoid";

const RANDOM_LENGTH = 21;
const PATTERN = /^[A-Za-z0-9_-]{21}[0-9a-z]{6,7}$/;

export interface PhotoId {
  id: string;
  expiresAt: Date;
}

/**
 * 추측할 수 없는 21자 뒤에 만료 시각(초, 36진수)을 붙인다.
 * 파일이 이미 지워진 뒤에도 "없는 사진"이 아니라 "기간이 끝난 사진"이라고 답할 수 있고,
 * 사진을 내줄 때마다 저장소에 만료일을 물어볼 필요가 없다.
 * 만료 시각을 고친 주소는 저장된 파일 이름과 달라지므로 열리지 않는다.
 */
export function createPhotoId(retentionDays: number): PhotoId {
  const expiresAt = Math.floor(Date.now() / 1000) + retentionDays * 86_400;
  return {
    id: nanoid(RANDOM_LENGTH) + expiresAt.toString(36),
    expiresAt: new Date(expiresAt * 1000),
  };
}

export function parsePhotoId(id: string): PhotoId | null {
  if (!PATTERN.test(id)) return null;
  const seconds = parseInt(id.slice(RANDOM_LENGTH), 36);
  return { id, expiresAt: new Date(seconds * 1000) };
}

export function isExpired({ expiresAt }: PhotoId) {
  return expiresAt.getTime() <= Date.now();
}
