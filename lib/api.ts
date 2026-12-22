import { config } from "./config";

export interface SavedPhoto {
  id: string;
  /** QR에 담는 주소 */
  url: string;
  expiresAt: string;
}

export class ApiError extends Error {
  /** status가 없으면 서버에 닿지 못한 것이다. */
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export async function enterPin(pin: string): Promise<void> {
  await post("/api/session", JSON.stringify({ pin }), "application/json");
}

/** 잠깐 끊긴 연결은 몇 번 더 보내 보고, 다시 보내도 결과가 같은 거절은 바로 알린다. */
export async function uploadPhoto(
  jpeg: Blob,
  onRetry: (retry: number) => void,
): Promise<SavedPhoto> {
  const delays = config.upload.retryDelaySeconds;
  for (let retry = 0; ; retry += 1) {
    try {
      const response = await post("/api/photos", jpeg, "image/jpeg");
      return await response.json();
    } catch (error) {
      if (retry === delays.length || isRejection(error)) throw error;
      onRetry(retry + 1);
      await new Promise((done) => setTimeout(done, delays[retry] * 1000));
    }
  }
}

function isRejection(error: unknown) {
  return (
    error instanceof ApiError &&
    error.status !== undefined &&
    error.status < 500
  );
}

async function post(path: string, body: BodyInit, contentType: string) {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": contentType },
      body,
      signal: AbortSignal.timeout(config.upload.timeoutSeconds * 1000),
    });
  } catch {
    throw new ApiError("서버에 연결하지 못했어요. 와이파이를 확인해 주세요.");
  }
  if (response.ok) return response;

  const { error } = await response.json().catch(() => ({ error: null }));
  throw new ApiError(
    error ?? "서버에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요.",
    response.status,
  );
}
