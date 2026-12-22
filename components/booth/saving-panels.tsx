import { useState } from "react";
import button from "@/components/button.module.css";
import { config } from "@/lib/config";
import result from "./result-screen.module.css";
import styles from "./saving-panels.module.css";

export function SavingPanel({ retry }: { retry: number }) {
  return (
    <>
      <div className={styles.cells} aria-hidden>
        <span />
        <span />
        <span />
        <span />
      </div>
      <h1 className={result.title}>사진을 저장하고 있어요</h1>
      <p className={result.copy} role="status">
        {retry > 0
          ? `연결이 불안정해서 다시 보내고 있어요 (${retry}/${config.upload.retryDelaySeconds.length})`
          : "곧 QR이 나와요"}
      </p>
    </>
  );
}

interface FailedPanelProps {
  reason: string;
  onRetry: () => void;
  onDiscard: () => void;
}

export function FailedPanel({ reason, onRetry, onDiscard }: FailedPanelProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  if (isConfirming) {
    return (
      <>
        <h1 className={result.title}>이 사진을 지울까요?</h1>
        <p className={result.copy}>아직 저장되지 않아서 되돌릴 수 없어요.</p>
        <div className={result.actions}>
          <button
            type="button"
            className={button.primary}
            onClick={() => setIsConfirming(false)}
          >
            지우지 않기
          </button>
          <button type="button" className={button.outline} onClick={onDiscard}>
            지우고 처음으로
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className={result.title}>아직 저장하지 못했어요</h1>
      <p className={result.copy} role="alert">
        사진은 이 화면에 그대로 있어요.
        <br />
        {reason}
      </p>
      <div className={result.actions}>
        <button type="button" className={button.primary} onClick={onRetry}>
          다시 시도
        </button>
        <button
          type="button"
          className={button.outline}
          onClick={() => setIsConfirming(true)}
        >
          처음으로
        </button>
      </div>
    </>
  );
}
