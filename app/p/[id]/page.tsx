import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SaveButton } from "@/components/phone/save-button";
import { Wall } from "@/components/wall";
import { formatExpiry } from "@/lib/format-expiry";
import { parsePhotoId } from "@/lib/photo-id";
import { getStorage } from "@/lib/server/storage";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "내 사진 | 멋사대학 네컷" };

/** 기간이 끝난 사진은 proxy.ts가 먼저 걸러 410으로 답한다. */
export default async function PhotoPage({ params }: PageProps<"/p/[id]">) {
  const photo = parsePhotoId((await params).id);
  if (!photo) notFound();
  const storage = await getStorage();
  if (!(await storage.exists(photo.id))) notFound();

  const photoUrl = `/api/photos/${photo.id}`;
  return (
    <Wall>
      <main className={styles.page}>
        <img
          className={styles.strip}
          src={photoUrl}
          alt="사자와 함께 찍은 네컷 사진"
        />
        <div className={styles.bar}>
          <SaveButton photoUrl={photoUrl} />
          <p className={styles.expiry}>
            {formatExpiry(photo.expiresAt)}에 자동으로 삭제돼요
          </p>
        </div>
      </main>
    </Wall>
  );
}
