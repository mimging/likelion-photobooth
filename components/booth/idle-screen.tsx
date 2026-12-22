import { useState } from "react";
import button from "@/components/button.module.css";
import { config } from "@/lib/config";
import { frameUrl } from "@/lib/frame";
import styles from "./idle-screen.module.css";

interface IdleScreenProps {
  /** 카메라를 켜지 못했거나 촬영이 중단된 이유 */
  notice?: string;
  onStart: () => Promise<void>;
}

export function IdleScreen({ notice, onStart }: IdleScreenProps) {
  const [isStarting, setIsStarting] = useState(false);

  async function start() {
    setIsStarting(true);
    await onStart();
    setIsStarting(false);
  }

  return (
    <main className={styles.screen}>
      <div className={styles.intro}>
        <p className={styles.brand}>LIKELION</p>
        <h1 className={styles.title}>
          사자랑
          <br />
          네컷
        </h1>
        {notice ? (
          <p className={styles.notice} role="alert">
            {notice}
          </p>
        ) : (
          <p className={styles.copy}>
            {config.shotSeconds}초마다 한 컷씩, 네 번 찍어요.
            <br />
            완성된 사진은 QR로 바로 받아요.
          </p>
        )}
        <button
          type="button"
          className={`${button.ink} ${styles.start}`}
          disabled={isStarting}
          onClick={start}
        >
          {isStarting ? "카메라 켜는 중" : "시작하기"}
        </button>
        <p className={styles.privacy}>
          사진은 QR 전달용으로 저장되고 {config.retentionDays}일 뒤 삭제됩니다
        </p>
      </div>
      <img
        className={styles.sample}
        src={frameUrl(config.frame, "sample.jpg")}
        alt="사자와 함께 찍은 네컷 사진 예시"
      />
    </main>
  );
}
