import { useSyncExternalStore } from "react";
import { type CameraSide, config } from "@/lib/config";

const STORAGE_KEY = "fourcut:camera-side";
const listeners = new Set<() => void>();

export const cameraSides: { value: CameraSide; label: string }[] = [
  { value: "left", label: "왼쪽" },
  { value: "top", label: "위쪽" },
  { value: "right", label: "오른쪽" },
];

/** 아이패드마다 카메라 위치가 달라서 기기에 저장한다. */
export function useCameraSide() {
  const side = useSyncExternalStore(
    subscribe,
    readSide,
    () => config.cameraSide,
  );
  return [side, saveSide] as const;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readSide(): CameraSide {
  const saved = localStorage.getItem(STORAGE_KEY);
  return (
    cameraSides.find(({ value }) => value === saved)?.value ?? config.cameraSide
  );
}

function saveSide(side: CameraSide) {
  localStorage.setItem(STORAGE_KEY, side);
  listeners.forEach((notify) => notify());
}
