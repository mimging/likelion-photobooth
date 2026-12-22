import styles from "./rotate-notice.module.css";

/** 세로로 들었을 때만 CSS로 나타나 화면 전체를 덮는다. */
export function RotateNotice() {
  return (
    <div className={styles.notice} role="alert">
      <div className={styles.device} />
      <p className={styles.text}>아이패드를 가로로 돌려 주세요</p>
    </div>
  );
}
