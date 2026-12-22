"use client";

import button from "@/components/button.module.css";
import { WallNotice } from "@/components/wall";

/** 예상하지 못한 오류가 나도 부스가 빈 화면으로 멈추지 않게 한다. */
export default function BoothError({ retry }: { retry: () => void }) {
  return (
    <WallNotice title="화면에 문제가 생겼어요">
      <button type="button" className={button.ink} onClick={retry}>
        처음으로
      </button>
    </WallNotice>
  );
}
