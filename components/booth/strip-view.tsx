import type { CSSProperties, ReactNode } from "react";
import { photoRect, type Rect } from "@/lib/compose";
import type { Frame, FrameSpec } from "@/lib/frame";
import styles from "./strip-view.module.css";

/**
 * 완성본과 같은 좌표에 사진을 놓고 그 위에 프레임을 덮는다.
 * 바깥에서 CSS 변수 --u(프레임 1px을 화면에서 얼마로 보여 줄지)를 정하면 전체 크기가 따라간다.
 */
export function StripView({
  frame,
  children,
}: {
  frame: Frame;
  children: ReactNode;
}) {
  const { width, height, background } = frame.spec;
  return (
    <div
      className={styles.strip}
      style={{ ...toVariables({ x: 0, y: 0, width, height }), background }}
    >
      {children}
      <img className={styles.frame} src={frame.imageUrl} alt="" />
    </div>
  );
}

/** StripView 안에서 사진이 들어갈 자리. 완성본을 그릴 때와 같은 photoRect를 쓴다. */
export function photoPlace(spec: FrameSpec, index: number, className = "") {
  return {
    className: `${styles.item} ${className}`,
    style: toVariables(photoRect(spec.cells[index], spec.bleed)),
  };
}

/** 한 칸만 크게 보여 줄 때 StripView에서 잘라 낼 자리 */
export function cellPlace(spec: FrameSpec, index: number) {
  return toVariables(photoRect(spec.cells[index], -spec.bleed));
}

function toVariables({ x, y, width, height }: Rect) {
  return {
    "--x": x,
    "--y": y,
    "--width": width,
    "--height": height,
  } as CSSProperties;
}
