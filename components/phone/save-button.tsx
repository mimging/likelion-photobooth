"use client";

import {
  type MouseEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import button from "@/components/button.module.css";
import styles from "./save-button.module.css";

const FILE_NAME = "likelion-fourcut.jpg";

/**
 * 기본은 서버가 파일로 내려 주는 링크다. 자바스크립트가 막혔거나 카카오톡 같은 앱 안에서 열어도 동작한다.
 * iPhone은 내려받은 파일을 사진 앱이 아니라 '파일' 앱에 넣기 때문에, '이미지 저장'이 있는 공유 창을 띄운다.
 */
export function SaveButton({ photoUrl }: { photoUrl: string }) {
  const isIos = useIsIos();

  // 공유 창은 버튼을 누른 직후에만 띄울 수 있어서 사진을 미리 받아 둔다.
  const file = useRef<Promise<File> | null>(null);
  useEffect(() => {
    if (!isIos) return;
    file.current = fetchFile(photoUrl);
    file.current.catch(() => {});
  }, [isIos, photoUrl]);

  const [isPreparing, setIsPreparing] = useState(false);

  async function share(event: MouseEvent<HTMLAnchorElement>) {
    if (!file.current) return;
    event.preventDefault();
    const { href } = event.currentTarget;
    setIsPreparing(true);
    try {
      const files = [await file.current];
      await navigator.share({ files });
    } catch (error) {
      const isClosedByUser =
        error instanceof DOMException && error.name === "AbortError";
      if (!isClosedByUser) window.location.assign(href);
    } finally {
      setIsPreparing(false);
    }
  }

  return (
    <>
      <a
        className={`${button.ink} ${styles.save}`}
        href={`${photoUrl}?download=1`}
        onClick={share}
      >
        {isPreparing ? "사진 준비 중" : "사진 저장"}
      </a>
      <p className={styles.hint}>
        {isIos && (
          <>
            ‘이미지 저장’을 누르면 사진 앱에 들어가요.
            <br />
          </>
        )}
        저장이 안 되면 사진을 길게 눌러 주세요.
      </p>
    </>
  );
}

async function fetchFile(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`photo: ${response.status}`);
  return new File([await response.blob()], FILE_NAME, { type: "image/jpeg" });
}

function useIsIos() {
  return useSyncExternalStore(
    () => () => {},
    // 요즘 iPad의 Safari는 자신을 Mac이라고 알려서 터치 여부를 함께 본다.
    () =>
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Macintosh") &&
        navigator.maxTouchPoints > 1),
    () => false,
  );
}
