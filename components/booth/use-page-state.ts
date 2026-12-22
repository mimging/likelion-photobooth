import { useSyncExternalStore } from "react";

const PORTRAIT = "(orientation: portrait)";

/** 세로로 들고 있는 동안에는 안내가 화면을 덮으므로 시간을 세지 않는다. */
export function useIsPortrait() {
  return useSyncExternalStore(
    (onChange) => {
      const query = matchMedia(PORTRAIT);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => matchMedia(PORTRAIT).matches,
    () => false,
  );
}

/** 다른 앱이나 탭으로 가려진 상태 */
export function useIsHidden() {
  return useSyncExternalStore(
    (onChange) => {
      document.addEventListener("visibilitychange", onChange);
      return () => document.removeEventListener("visibilitychange", onChange);
    },
    () => document.hidden,
    () => false,
  );
}
