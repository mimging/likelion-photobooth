export interface FrameCell {
  x: number;
  y: number;
  width: number;
  height: number;
  /** 컷이 시작될 때 보여 주는 한 줄. 캐릭터가 가리는 쪽을 알려 준다. */
  hint: string;
}

export interface FrameSpec {
  width: number;
  height: number;
  background: string;
  /**
   * 테두리와 칸의 경계가 어긋날 수 있는 폭.
   * 사진은 칸보다 이만큼 크게 그려 틈을 없애고, 촬영 화면은 이만큼 안쪽만 보여 줘 테두리가 비치지 않게 한다.
   */
  bleed: number;
  cells: FrameCell[];
}

export interface Frame {
  spec: FrameSpec;
  image: HTMLImageElement;
  imageUrl: string;
}

export const frameUrl = (name: string, file: string) =>
  `/frames/${name}/${file}`;

const loading = new Map<string, Promise<Frame>>();

/** 촬영 도중 네트워크가 끊겨도 되도록 프레임을 메모리에 한 번만 올려 둔다. 실패하면 다음에 다시 받는다. */
export function preloadFrame(name: string): Promise<Frame> {
  let frame = loading.get(name);
  if (!frame) {
    frame = loadFrame(name);
    frame.catch(() => loading.delete(name));
    loading.set(name, frame);
  }
  return frame;
}

async function loadFrame(name: string): Promise<Frame> {
  const imageUrl = frameUrl(name, "frame.png");
  const image = new Image();
  image.src = imageUrl;

  const [response] = await Promise.all([
    fetch(frameUrl(name, "frame.json")),
    image.decode(),
  ]);
  if (!response.ok) throw new Error(`frame.json: ${response.status}`);

  const spec: FrameSpec = await response.json();
  if (
    image.naturalWidth !== spec.width ||
    image.naturalHeight !== spec.height
  ) {
    throw new Error(
      `frame.png(${image.naturalWidth}×${image.naturalHeight})와 frame.json(${spec.width}×${spec.height})의 크기가 다릅니다.`,
    );
  }
  return { spec, image, imageUrl };
}
