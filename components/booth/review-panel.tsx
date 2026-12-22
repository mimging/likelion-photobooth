import { useState } from "react";
import button from "@/components/button.module.css";
import { config } from "@/lib/config";
import styles from "./result-screen.module.css";
import { useCountdown } from "./use-countdown";
import { useIsPortrait } from "./use-page-state";

interface ReviewPanelProps {
  retakesLeft: number;
  notice?: string;
  onAccept: () => void;
  onRetake: () => Promise<void>;
}

export function ReviewPanel({
  retakesLeft,
  notice,
  onAccept,
  onRetake,
}: ReviewPanelProps) {
  const canRetake = retakesLeft > 0;
  const [isRetaking, setIsRetaking] = useState(false);
  const isPortrait = useIsPortrait();
  const secondsLeft = useCountdown({
    seconds: config.reviewSeconds,
    paused: isPortrait || isRetaking,
    onEnd: onAccept,
  });

  async function retake() {
    setIsRetaking(true);
    await onRetake();
    setIsRetaking(false);
  }

  return (
    <>
      <h1 className={styles.title}>
        {canRetake ? "사진이 마음에 드나요?" : "네컷이 완성됐어요"}
      </h1>
      <p className={styles.copy}>
        {notice ??
          (canRetake
            ? `다시 찍기는 ${retakesLeft}번만 할 수 있어요. 네 컷을 모두 새로 찍어요.`
            : "이제 QR로 받을 수 있어요.")}
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className={button.primary}
          disabled={isRetaking}
          onClick={onAccept}
        >
          이대로 받기
        </button>
        {canRetake && (
          <button
            type="button"
            className={button.outline}
            disabled={isRetaking}
            onClick={retake}
          >
            다시 찍기
          </button>
        )}
      </div>
      <p className={styles.timer}>
        <strong>{secondsLeft}초</strong> 뒤에 이대로 저장해요
      </p>
    </>
  );
}
