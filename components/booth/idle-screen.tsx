import { useState } from "react";
import button from "@/components/button.module.css";
import { config } from "@/lib/config";
import { formatExpiry } from "@/lib/format-expiry";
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
          사자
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
          {isStarting ? "카메라 켜는 중" : "촬영하기"}
        </button>
        <p className={styles.privacy}>
          사진은 {formatExpiry(config.photosUntil)}까지만 받을 수 있어요.
          <br />
          QR 전달용으로만 저장되고, 기한이 지나면 삭제돼요.
        </p>
      </div>
      <img
        className={styles.frame}
        src={frameUrl(config.frame, "frame.png")}
        alt="네컷 사진 프레임"
      />
    </main>
  );
}
