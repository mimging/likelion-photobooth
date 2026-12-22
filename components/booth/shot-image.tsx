import { type ComponentProps, useCallback } from "react";
import { releaseCanvas } from "@/lib/compose";

interface ShotImageProps extends ComponentProps<"canvas"> {
  shot: HTMLCanvasElement;
}

export function ShotImage({ shot, ...props }: ShotImageProps) {
  const draw = useCallback(
    (canvas: HTMLCanvasElement) => {
      canvas.width = shot.width;
      canvas.height = shot.height;
      canvas.getContext("2d")?.drawImage(shot, 0, 0);
      return () => releaseCanvas(canvas);
    },
    [shot],
  );
  return <canvas ref={draw} {...props} />;
}
