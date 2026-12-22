import { useEffect, useEffectEvent, useRef, useState } from "react";
import { watchCamera } from "@/lib/camera";
import { captureShot, composeStrip, releaseCanvas } from "@/lib/compose";
import { config } from "@/lib/config";
import type { Frame } from "@/lib/frame";
import { messages } from "./messages";
import { ShotImage } from "./shot-image";
import styles from "./shooting-screen.module.css";
import { cellPlace, photoPlace, StripView } from "./strip-view";
import { useCameraSide } from "./use-camera-side";
import { useCountdown } from "./use-countdown";
import { useIsHidden, useIsPortrait } from "./use-page-state";

/** 컷이 시작되고 이만큼은 사자가 어느 쪽에 있는지 먼저 알려 준다. */
const HINT_SECONDS = 2;

interface ShootingScreenProps {
  frame: Frame;
  stream: MediaStream;
  onComplete: (jpeg: Blob) => void;
  /** 촬영을 이어 갈 수 없을 때 */
  onStop: (reason: string) => void;
}

/** 지금 찍는 칸 하나를 화면 가득 보여 주고, 안내는 그 위에 겹쳐 놓는다. */
export function ShootingScreen({
  frame,
  stream,
  onComplete,
  onStop,
}: ShootingScreenProps) {
  const { spec } = frame;
  const [cameraSide] = useCameraSide();
  const [shots, setShots] = useState<HTMLCanvasElement[]>([]);
  const [isHolding, setIsHolding] = useState(false);
  const index = isHolding ? shots.length - 1 : shots.length;
  const isLast = index === spec.cells.length - 1;

  const videoRef = useCameraVideo(stream, () => onStop(messages.cameraLost));
  const [isPlaying, setIsPlaying] = useState(false);
  const isPortrait = useIsPortrait();
  const isHidden = useIsHidden();
  const isPaused = !isPlaying || isPortrait || isHidden;

  useReleaseOnLeave(shots);

  function shoot() {
    if (!videoRef.current) return;
    try {
      setShots([...shots, captureShot(videoRef.current, spec, index)]);
      setIsHolding(true);
    } catch {
      onStop(messages.composeFailed);
    }
  }

  async function goNext() {
    if (!isLast) {
      setIsHolding(false);
      return;
    }
    try {
      onComplete(await composeStrip(frame, shots, config.jpegQuality));
    } catch {
      onStop(messages.composeFailed);
    }
  }

  return (
    <main className={styles.screen} data-camera-side={cameraSide}>
      <div className={styles.view} style={cellPlace(spec, index)}>
        <div className={styles.film}>
          <StripView frame={frame}>
            <video
              ref={videoRef}
              {...photoPlace(spec, index, styles.video)}
              muted
              playsInline
              onPlaying={() => setIsPlaying(true)}
            />
            {shots.map((shot, i) => (
              <ShotImage key={i} shot={shot} {...photoPlace(spec, i)} />
            ))}
          </StripView>
        </div>
        {isHolding && <div className={styles.flash} />}
      </div>

      <div className={styles.cue}>
        {isHolding ? (
          <Snap
            caption={
              isLast
                ? "사진을 완성하고 있어요"
                : "좋아요! 다음 포즈를 준비해 주세요"
            }
            isPaused={isPaused}
            onEnd={goNext}
          />
        ) : (
          <Countdown
            key={index}
            hint={spec.cells[index].hint}
            isPaused={isPaused}
            onEnd={shoot}
          />
        )}
      </div>

      <p className={styles.count}>
        <strong>{index + 1}</strong> / {spec.cells.length}
      </p>
    </main>
  );
}

interface CueProps {
  isPaused: boolean;
  onEnd: () => void;
}

function Countdown({ hint, isPaused, onEnd }: CueProps & { hint: string }) {
  const seconds = config.shotSeconds;
  const secondsLeft = useCountdown({ seconds, paused: isPaused, onEnd });
  const isEarly = seconds - secondsLeft < HINT_SECONDS;
  return (
    <>
      <p key={secondsLeft} className={styles.number}>
        {secondsLeft}
      </p>
      <p className={styles.caption}>{isEarly ? hint : "카메라를 봐 주세요"}</p>
    </>
  );
}

function Snap({ caption, isPaused, onEnd }: CueProps & { caption: string }) {
  useCountdown({ seconds: config.shotHoldSeconds, paused: isPaused, onEnd });
  return (
    <>
      <p className={styles.snap}>찰칵!</p>
      <p className={styles.caption}>{caption}</p>
    </>
  );
}

function useCameraVideo(stream: MediaStream, onLost: () => void) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const lose = useEffectEvent(onLost);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // autoPlay를 쓰면 컷이 넘어가며 영상이 잠깐 가려질 때마다 브라우저가 멈춘다. 그래서 직접 틀고, 멈추면 다시 튼다.
    const play = () => {
      video.play().catch(() => {});
    };
    video.addEventListener("pause", play);
    video.srcObject = stream;
    play();

    const stopWatching = watchCamera(video, stream, () => lose());
    return () => {
      stopWatching();
      video.removeEventListener("pause", play);
      video.srcObject = null;
    };
  }, [stream]);

  return videoRef;
}

/** 촬영 화면을 벗어나면 원본 컷이 쓰던 메모리를 돌려준다. */
function useReleaseOnLeave(shots: HTMLCanvasElement[]) {
  const release = useEffectEvent(() => shots.forEach(releaseCanvas));
  useEffect(() => () => release(), []);
}
