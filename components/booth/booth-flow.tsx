import { useEffect, useState } from "react";
import { ApiError, type SavedPhoto, uploadPhoto } from "@/lib/api";
import { CameraError, closeCamera, isLive, openCamera } from "@/lib/camera";
import { config } from "@/lib/config";
import { type Frame, preloadFrame } from "@/lib/frame";
import { IdleScreen } from "./idle-screen";
import { cameraMessages, messages } from "./messages";
import { PinScreen } from "./pin-screen";
import { QrPanel } from "./qr-panel";
import { ResultScreen } from "./result-screen";
import { ReviewPanel } from "./review-panel";
import { FailedPanel, SavingPanel } from "./saving-panels";
import { ShootingScreen } from "./shooting-screen";

interface Shooting {
  frame: Frame;
  stream: MediaStream;
  retakesLeft: number;
}

/** 완성본. 저장이 끝날 때까지 이 기기의 메모리에만 있다. */
interface Strip {
  jpeg: Blob;
  url: string;
}

type Screen =
  | { name: "idle"; notice?: string }
  | ({ name: "shooting" } & Shooting)
  | ({ name: "review"; strip: Strip; notice?: string } & Shooting)
  | { name: "saving"; strip: Strip; retry: number }
  | { name: "failed"; strip: Strip; reason: string }
  | { name: "locked"; strip: Strip }
  | { name: "qr"; strip: Strip; photo: SavedPhoto };

export function BoothFlow() {
  const [screen, setScreen] = useState<Screen>({ name: "idle" });

  // 카메라와 완성본은 그것을 쓰는 화면에 있는 동안에만 살아 있다. 벗어나면 바로 끄고 지운다.
  const stream = "stream" in screen ? screen.stream : null;
  const strip = "strip" in screen ? screen.strip : null;
  useEffect(() => () => closeCamera(stream), [stream]);
  useEffect(() => {
    if (strip) return () => URL.revokeObjectURL(strip.url);
  }, [strip]);

  useEffect(() => {
    // 여기서 실패해도 시작하기를 누를 때 다시 받는다.
    preloadFrame(config.frame).catch(() => {});
  }, []);

  async function start() {
    try {
      const frame = await preloadFrame(config.frame);
      const stream = await openCamera();
      const retakesLeft = config.retakes;
      setScreen({ name: "shooting", frame, stream, retakesLeft });
    } catch (error) {
      setScreen({ name: "idle", notice: describeStartFailure(error) });
    }
  }

  async function retake(review: Screen & { name: "review" }) {
    const { frame, retakesLeft } = review;
    try {
      const stream = isLive(review.stream) ? review.stream : await openCamera();
      setScreen({
        name: "shooting",
        frame,
        stream,
        retakesLeft: retakesLeft - 1,
      });
    } catch {
      setScreen({ ...review, notice: messages.retakeFailed });
    }
  }

  async function save(strip: Strip) {
    const showSaving = (retry: number) =>
      setScreen({ name: "saving", strip, retry });

    showSaving(0);
    try {
      const photo = await uploadPhoto(strip.jpeg, showSaving);
      setScreen({ name: "qr", strip, photo });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setScreen({ name: "locked", strip });
      } else {
        const reason =
          error instanceof ApiError ? error.message : messages.unknown;
        setScreen({ name: "failed", strip, reason });
      }
    }
  }

  const goHome = (notice?: string) => setScreen({ name: "idle", notice });

  switch (screen.name) {
    case "idle":
      return <IdleScreen notice={screen.notice} onStart={start} />;

    case "shooting":
      return (
        <ShootingScreen
          frame={screen.frame}
          stream={screen.stream}
          onComplete={(jpeg) =>
            setScreen({
              ...screen,
              name: "review",
              strip: { jpeg, url: URL.createObjectURL(jpeg) },
            })
          }
          onStop={goHome}
        />
      );

    case "locked":
      return (
        <PinScreen
          title="PIN 다시 입력"
          description="찍은 사진은 그대로 있어요. PIN을 입력하면 이어서 저장해요."
          onUnlock={() => save(screen.strip)}
        />
      );

    default:
      return (
        <ResultScreen stripUrl={screen.strip.url}>
          {screen.name === "review" && (
            <ReviewPanel
              retakesLeft={screen.retakesLeft}
              notice={screen.notice}
              onAccept={() => save(screen.strip)}
              onRetake={() => retake(screen)}
            />
          )}
          {screen.name === "saving" && <SavingPanel retry={screen.retry} />}
          {screen.name === "failed" && (
            <FailedPanel
              reason={screen.reason}
              onRetry={() => save(screen.strip)}
              onDiscard={() => goHome()}
            />
          )}
          {screen.name === "qr" && (
            <QrPanel photo={screen.photo} onDone={() => goHome()} />
          )}
        </ResultScreen>
      );
  }
}

function describeStartFailure(error: unknown) {
  return error instanceof CameraError
    ? cameraMessages[error.problem]
    : messages.frameFailed;
}
