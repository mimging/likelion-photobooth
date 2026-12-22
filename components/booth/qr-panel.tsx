import button from "@/components/button.module.css";
import type { SavedPhoto } from "@/lib/api";
import { config } from "@/lib/config";
import { formatExpiry } from "@/lib/format-expiry";
import { QrCode } from "./qr-code";
import styles from "./qr-panel.module.css";
import result from "./result-screen.module.css";
import { useCountdown } from "./use-countdown";
import { useIsPortrait } from "./use-page-state";

interface QrPanelProps {
  photo: SavedPhoto;
  onDone: () => void;
}

export function QrPanel({ photo, onDone }: QrPanelProps) {
  const isPortrait = useIsPortrait();
  const secondsLeft = useCountdown({
    seconds: config.qrSeconds,
    paused: isPortrait,
    onEnd: onDone,
  });

  return (
    <>
      <h1 className={result.title}>QR을 찍어 사진을 받으세요</h1>
      <p className={result.copy}>
        함께 찍은 사람 모두 이 QR로 받을 수 있어요.
        <br />
        {formatExpiry(photo.expiresAt)}까지 열려요.
      </p>
      <div className={styles.body}>
        <QrCode className={styles.qr} value={photo.url} />
        <div>
          <p className={result.timer}>
            <strong>{secondsLeft}초</strong> 뒤에
            <br />
            처음 화면으로 돌아가요
          </p>
          <button
            type="button"
            className={`${button.outline} ${styles.home}`}
            onClick={onDone}
          >
            처음으로
          </button>
        </div>
      </div>
    </>
  );
}
