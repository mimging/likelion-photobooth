import { type FormEvent, useState } from "react";
import button from "@/components/button.module.css";
import { ApiError, enterPin } from "@/lib/api";
import { messages } from "./messages";
import styles from "./pin-screen.module.css";
import { cameraSides, useCameraSide } from "./use-camera-side";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

interface PinScreenProps {
  title: string;
  description?: string;
  onUnlock: () => void;
}

export function PinScreen({
  title,
  description = "운영진 PIN을 입력해 주세요.",
  onUnlock,
}: PinScreenProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [cameraSide, setCameraSide] = useCameraSide();

  async function submit(event: FormEvent) {
    event.preventDefault();
    setIsChecking(true);
    setError("");
    try {
      await enterPin(pin);
      onUnlock();
    } catch (error) {
      setError(error instanceof ApiError ? error.message : messages.unknown);
      setPin("");
      setIsChecking(false);
    }
  }

  const digitKey = (digit: string) => (
    <button
      key={digit}
      type="button"
      className={`${button.button} ${styles.key}`}
      onClick={() => setPin(pin + digit)}
    >
      {digit}
    </button>
  );

  return (
    <main>
      <form className={styles.screen} onSubmit={submit}>
        <div>
          <h1 className={styles.title}>{title}</h1>
          <p className={styles.copy}>{description}</p>
          {/* 화면 키패드를 쓰므로 아이패드 키보드는 띄우지 않는다. 노트북에서는 그대로 입력할 수 있다. */}
          <input
            className={styles.input}
            aria-label="PIN"
            inputMode="none"
            autoComplete="off"
            autoFocus
            value={pin}
            onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))}
          />
          <p className={styles.error} role="alert">
            {error}
          </p>
          <fieldset className={styles.sides}>
            <legend>가로로 놓았을 때 카메라 위치</legend>
            <div>
              {cameraSides.map(({ value, label }) => (
                <label key={value} className={styles.side}>
                  <input
                    type="radio"
                    name="camera-side"
                    checked={value === cameraSide}
                    onChange={() => setCameraSide(value)}
                  />
                  <span className={styles.device} data-camera-side={value} />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <div className={styles.keypad}>
          {DIGITS.map(digitKey)}
          <button
            type="button"
            className={`${button.button} ${styles.key} ${styles.erase}`}
            onClick={() => setPin(pin.slice(0, -1))}
          >
            지우기
          </button>
          {digitKey("0")}
          <button
            className={`${button.primary} ${styles.submit}`}
            disabled={isChecking || pin === ""}
          >
            확인
          </button>
        </div>
      </form>
    </main>
  );
}
