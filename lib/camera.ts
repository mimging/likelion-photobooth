export type CameraProblem =
  "insecure" | "denied" | "missing" | "busy" | "unknown";

export class CameraError extends Error {
  constructor(readonly problem: CameraProblem) {
    super(`camera: ${problem}`);
  }
}

/** 이 시간 동안 새 화면이 들어오지 않으면 카메라가 끊긴 것으로 본다. */
const LOST_AFTER_MS = 3000;
/** 카메라를 막 켰을 때는 첫 화면이 늦을 수 있어 더 기다린다. */
const WARM_UP_MS = 5000;

export async function openCamera(): Promise<MediaStream> {
  // https나 localhost가 아니면 브라우저가 mediaDevices를 아예 주지 않는다.
  if (!navigator.mediaDevices?.getUserMedia) throw new CameraError("insecure");

  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: "user",
        width: { ideal: 1920 },
        height: { ideal: 1080 },
      },
    });
  } catch (error) {
    throw new CameraError(toProblem(error));
  }
}

export function closeCamera(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

export function isLive(stream: MediaStream | null) {
  return (
    stream?.getVideoTracks().some((track) => track.readyState === "live") ??
    false
  );
}

/**
 * 카메라가 끊기면 onLost를 한 번 부른다.
 * iPad는 다른 앱에 다녀온 뒤 이벤트 없이 화면만 멈추기도 해서, 새 화면이 계속 들어오는지도 함께 본다.
 */
export function watchCamera(
  video: HTMLVideoElement,
  stream: MediaStream,
  onLost: () => void,
): () => void {
  const tracks = stream.getVideoTracks();
  let lastFrameAt = performance.now() + WARM_UP_MS;
  let frameRequest = 0;

  const restartClock = () => {
    lastFrameAt = performance.now();
  };
  const onFrame = () => {
    restartClock();
    frameRequest = video.requestVideoFrameCallback(onFrame);
  };
  const stop = () => {
    clearInterval(timer);
    video.cancelVideoFrameCallback(frameRequest);
    tracks.forEach((track) => track.removeEventListener("ended", lose));
    document.removeEventListener("visibilitychange", restartClock);
  };
  const lose = () => {
    stop();
    onLost();
  };

  const timer = setInterval(() => {
    const isFrozen = performance.now() - lastFrameAt > LOST_AFTER_MS;
    if (isFrozen && !document.hidden) lose();
  }, 500);
  frameRequest = video.requestVideoFrameCallback(onFrame);
  tracks.forEach((track) => track.addEventListener("ended", lose));
  // 다른 앱에 다녀온 시간은 빼고 센다.
  document.addEventListener("visibilitychange", restartClock);
  return stop;
}

function toProblem(error: unknown): CameraProblem {
  switch (error instanceof DOMException ? error.name : "") {
    case "NotAllowedError":
    case "SecurityError":
      return "denied";
    case "NotFoundError":
    case "OverconstrainedError":
      return "missing";
    case "NotReadableError":
    case "AbortError":
      return "busy";
    default:
      return "unknown";
  }
}
