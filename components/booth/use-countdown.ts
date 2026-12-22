import { useEffect, useEffectEvent, useRef, useState } from "react";

interface CountdownOptions {
  seconds: number;
  /** 멈춘 동안에는 남은 시간이 줄지 않는다. */
  paused?: boolean;
  onEnd: () => void;
}

/** 화면에 나타난 순간부터 세고, 남은 초를 돌려준다. 처음부터 다시 세려면 key를 바꿔 새로 띄운다. */
export function useCountdown({ seconds, paused, onEnd }: CountdownOptions) {
  const msLeft = useRef(seconds * 1000);
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  const end = useEffectEvent(onEnd);

  useEffect(() => {
    if (paused || msLeft.current === 0) return;

    // 타이머가 늦게 울려도 밀리지 않도록 끝나는 시각을 기준으로 센다.
    const endsAt = Date.now() + msLeft.current;
    const updateMsLeft = () => {
      msLeft.current = Math.max(0, endsAt - Date.now());
    };
    const waitForNextSecond = () =>
      setTimeout(tick, msLeft.current % 1000 || 1000);
    const tick = () => {
      updateMsLeft();
      setSecondsLeft(Math.ceil(msLeft.current / 1000));
      if (msLeft.current === 0) end();
      else timer = waitForNextSecond();
    };

    let timer = waitForNextSecond();
    return () => {
      clearTimeout(timer);
      updateMsLeft();
    };
  }, [paused]);

  return secondsLeft;
}
