import type { ReactNode } from "react";
import styles from "./wall.module.css";

/** 사진 대신 한마디만 보여 줄 때 쓰는 주황 화면 */
export function WallNotice({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={styles.wall}>
      <main className={styles.notice}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.copy}>{children}</div>
      </main>
    </div>
  );
}
