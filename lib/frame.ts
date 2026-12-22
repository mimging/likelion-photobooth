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
  /** 사진을 칸보다 사방으로 이만큼 크게 그려 테두리와의 틈을 없앤다. */
  bleed: number;
  /** 촬영 화면에서 칸 위아래로 보여 주는 여백. 더 넓히면 앞 칸 캐릭터의 발이 보인다. */
  preview: { top: number; bottom: number };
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
