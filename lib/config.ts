export type CameraSide = "top" | "left" | "right";

interface FourcutConfig {
  frame: string;
  shotSeconds: number;
  shotHoldSeconds: number;
  retakes: number;
  reviewSeconds: number;
  qrSeconds: number;
  photosUntil: string;
  jpegQuality: number;
  cameraSide: CameraSide;
  boothSessionDays: number;
  upload: {
    maxBytes: number;
    retryDelaySeconds: number[];
    timeoutSeconds: number;
  };
}

/** 부스 운영 값은 모두 여기서 바꾼다. */
export const config: FourcutConfig = {
  /** public/frames 아래의 폴더 이름. 새 프레임은 폴더를 추가하고 이 값만 바꾼다. */
  frame: "likelion",

  /** 컷마다 주어지는 시간 */
  shotSeconds: 7,
  /** 찍힌 컷을 보여 주는 시간 */
  shotHoldSeconds: 1.5,
  /** 4컷이 끝난 뒤 전체를 다시 찍을 수 있는 횟수 */
  retakes: 1,
  /** 확인 화면에서 반응이 없으면 이대로 받기까지 */
  reviewSeconds: 20,
  /** QR 화면에서 첫 화면으로 돌아가기까지 */
  qrSeconds: 90,

  /**
   * 사진을 받을 수 있는 마지막 시각. 언제 찍은 사진이든 이때까지만 열리고, 지나면 부스도 열리지 않는다.
   * 다른 행사에 다시 쓸 때 바꾼다. Vercel Blob은 730일 뒤까지만 보관해 준다.
   */
  photosUntil: "2026-12-31T23:59:59+09:00",
  jpegQuality: 0.9,

  /** 아이패드를 가로로 놓았을 때 전면 카메라가 있는 쪽. 기기마다 PIN 화면에서 바꿀 수 있다. */
  cameraSide: "top",
  /** PIN을 한 번 입력하면 유지되는 기간 */
  boothSessionDays: 3,

  upload: {
    /** Vercel 함수가 받는 본문이 4.5MB까지라 여유를 둔다. */
    maxBytes: 4 * 1024 * 1024,
    /** 자동 재시도 전에 기다리는 시간. 개수가 곧 재시도 횟수다. */
    retryDelaySeconds: [1, 2, 4],
    timeoutSeconds: 20,
  },
};
