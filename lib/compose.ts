import type { Frame, FrameCell, FrameSpec } from "./frame";

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Size {
  x: number;
  y: number;
}

/**
 * 사진이 실제로 그려지는 자리. 칸보다 사방으로 bleed만큼 크다.
 * 촬영 화면과 완성본이 이 값을 함께 써야 사람과 사자의 위치가 어긋나지 않는다.
 */
export function photoRect(cell: FrameCell, bleed: number): Rect {
  return {
    x: cell.x - bleed,
    y: cell.y - bleed,
    width: cell.width + bleed * 2,
    height: cell.height + bleed * 2,
  };
}

/** 가운데를 기준으로 target 비율만큼 잘라 낼 자리. CSS의 object-fit: cover와 같다. */
export function centerCrop(source: Size, target: Size): Rect {
  const scale = Math.max(
    target.width / source.width,
    target.height / source.height,
  );
  const width = target.width / scale;
  const height = target.height / scale;
  return {
    x: (source.width - width) / 2,
    y: (source.height - height) / 2,
    width,
    height,
  };
}

/** 지금 카메라에 보이는 장면을 칸 크기로 자르고 거울처럼 뒤집어 담는다. */
export function captureShot(
  video: HTMLVideoElement,
  spec: FrameSpec,
  index: number,
): HTMLCanvasElement {
  const { width, height } = photoRect(spec.cells[index], spec.bleed);
  const crop = centerCrop(
    { width: video.videoWidth, height: video.videoHeight },
    { width, height },
  );

  const canvas = createCanvas(width, height);
  const context = getContext(canvas);
  context.translate(width, 0);
  context.scale(-1, 1);
  context.drawImage(
    video,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    width,
    height,
  );
  return canvas;
}

/** 배경 → 사진 → 프레임 순서로 그린다. 사자 발이 테두리를 덮어야 해서 프레임이 마지막이다. */
export async function composeStrip(
  { spec, image }: Frame,
  shots: HTMLCanvasElement[],
  quality: number,
): Promise<Blob> {
  const canvas = createCanvas(spec.width, spec.height);
  const context = getContext(canvas);

  context.fillStyle = spec.background;
  context.fillRect(0, 0, spec.width, spec.height);
  spec.cells.forEach((cell, index) => {
    const { x, y } = photoRect(cell, spec.bleed);
    context.drawImage(shots[index], x, y);
  });
  context.drawImage(image, 0, 0);

  try {
    return await toJpeg(canvas, quality);
  } finally {
    releaseCanvas(canvas);
  }
}

/** Safari는 화면에서 사라진 캔버스의 메모리를 늦게 돌려주므로 크기를 0으로 줄여 바로 비운다. */
export function releaseCanvas(canvas: HTMLCanvasElement) {
  canvas.width = 0;
  canvas.height = 0;
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function getContext(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("캔버스를 만들지 못했습니다.");
  context.imageSmoothingQuality = "high";
  return context;
}

function toJpeg(canvas: HTMLCanvasElement, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("JPEG를 만들지 못했습니다.")),
      "image/jpeg",
      quality,
    );
  });
}
