import type { ReactNode } from "react";
import styles from "./result-screen.module.css";

/** 완성본은 왼쪽에 그대로 두고, 확인 → 저장 → QR로 넘어가면서 오른쪽만 바뀐다. */
export function ResultScreen({
  stripUrl,
  children,
}: {
  stripUrl: string;
  children: ReactNode;
}) {
  return (
    <main className={styles.screen}>
      <img
        className={styles.strip}
        src={stripUrl}
        alt="완성된 네컷 사진"
        decoding="sync"
      />
      <section>{children}</section>
    </main>
  );
}
