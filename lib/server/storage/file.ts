import "server-only";
import {
  access,
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import { isExpired, parsePhotoId } from "@/lib/photo-id";
import type { PhotoStorage } from "./types";

const directory = path.join(process.cwd(), ".data", "photos");
const pathOf = (id: string) => path.join(directory, `${id}.jpg`);

/** 로컬 개발용. 계정 없이 .data/photos 폴더에 저장한다. */
export const fileStorage: PhotoStorage = {
  async save({ id }, jpeg) {
    await mkdir(directory, { recursive: true });
    await writeFile(pathOf(id), jpeg, { flag: "wx" });
    await removeExpired();
  },

  async exists(id) {
    return (await ignoreMissing(access(pathOf(id)).then(() => true))) ?? false;
  },

  async open(id) {
    const file = await ignoreMissing(readFile(pathOf(id)));
    return file && { body: new Uint8Array(file), size: file.byteLength };
  },
};

/** Blob의 자동 삭제를 대신한다. 사진 이름 규칙에 맞는 파일만 지운다. */
async function removeExpired() {
  for (const name of await readdir(directory)) {
    const photo = parsePhotoId(path.basename(name, ".jpg"));
    if (photo && isExpired(photo)) await rm(pathOf(photo.id), { force: true });
  }
}

async function ignoreMissing<T>(work: Promise<T>): Promise<T | null> {
  try {
    return await work;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
