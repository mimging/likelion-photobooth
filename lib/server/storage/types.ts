import type { PhotoId } from "@/lib/photo-id";

export interface StoredPhoto {
  body: ReadableStream<Uint8Array> | Uint8Array<ArrayBuffer>;
  size: number;
}

/**
 * 완성본을 두는 곳. 새 저장소로 바꾸려면 이 세 가지만 구현하면 된다.
 * 만료 여부는 사진 ID로 판단하므로, 저장소는 기간이 지난 파일을 지우는 일만 맡는다.
 */
export interface PhotoStorage {
  save(photo: PhotoId, jpeg: Uint8Array<ArrayBuffer>): Promise<void>;
  exists(id: string): Promise<boolean>;
  /** 사진이 없으면 null */
  open(id: string): Promise<StoredPhoto | null>;
}
