"use client";

import { useState } from "react";
import styles from "./booth.module.css";
import { BoothFlow } from "./booth-flow";
import { PinScreen } from "./pin-screen";
import { RotateNotice } from "./rotate-notice";

export function Booth({ isUnlocked }: { isUnlocked: boolean }) {
  const [isOpen, setIsOpen] = useState(isUnlocked);

  function open() {
    // ?setup으로 들어왔다면 지워서, 새로 고쳐도 PIN을 다시 묻지 않게 한다.
    window.history.replaceState(null, "", "/booth");
    setIsOpen(true);
  }

  return (
    <div className={styles.booth}>
      {isOpen ? <BoothFlow /> : <PinScreen title="부스 열기" onUnlock={open} />}
      <RotateNotice />
    </div>
  );
}
