import type { ReactNode } from "react";
import styles from "./wall.module.css";

/** 프레임 바깥 테두리와 이어지는 주황 배경 */
export function Wall({ children }: { children: ReactNode }) {
  return <div className={styles.wall}>{children}</div>;
}

/** 사진 대신 한마디만 보여 줄 때 */
export function WallNotice({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <Wall>
      <main className={styles.notice}>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.copy}>{children}</div>
      </main>
    </Wall>
  );
}
