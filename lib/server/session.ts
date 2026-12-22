import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { config } from "@/lib/config";
import { formatExpiry } from "@/lib/format-expiry";

const COOKIE_NAME = "fourcut_booth";
/** .env.example에 공개된 값이라 배포에 쓰면 누구나 쿠키를 위조할 수 있다. */
const EXAMPLE_SECRET = "local-only-secret-do-not-use-in-production";

/** 문제가 있으면 관리자가 고칠 수 있는 설명을, 없으면 null을 돌려준다. */
export function findSettingsProblem(): string | null {
  const { BOOTH_PIN = "", SESSION_SECRET = "", VERCEL } = process.env;
  if (!/^\d{4,12}$/.test(BOOTH_PIN)) {
    return "환경변수 BOOTH_PIN을 숫자 4~12자리로 설정해 주세요.";
  }
  if (SESSION_SECRET.length < 32) {
    return "환경변수 SESSION_SECRET을 32자 이상으로 설정해 주세요.";
  }
  if (VERCEL && SESSION_SECRET === EXAMPLE_SECRET) {
    return "SESSION_SECRET이 예시 값입니다. 새로 만든 값으로 바꿔 주세요.";
  }
  if (Date.parse(config.photosUntil) <= Date.now()) {
    return `사진을 받을 수 있는 기한(${formatExpiry(config.photosUntil)})이 지났어요. 부스를 다시 열려면 lib/config.ts의 photosUntil을 바꿔 주세요.`;
  }
  return null;
}

export function isCorrectPin(pin: string) {
  return isSame(pin, process.env.BOOTH_PIN ?? "");
}

export async function startBoothSession({ secure }: { secure: boolean }) {
  const maxAge = config.boothSessionDays * 86_400;
  const expiresAt = Math.floor(Date.now() / 1000) + maxAge;
  (await cookies()).set(COOKIE_NAME, `${expiresAt}.${sign(expiresAt)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    maxAge,
  });
}

export async function hasBoothSession(): Promise<boolean> {
  const cookie = (await cookies()).get(COOKIE_NAME);
  if (!cookie || findSettingsProblem()) return false;

  const [expiresAt = "", signature = ""] = cookie.value.split(".");
  return (
    isSame(signature, sign(Number(expiresAt))) &&
    Number(expiresAt) * 1000 > Date.now()
  );
}

/** PIN도 함께 서명해서, PIN을 바꾸면 전에 받은 쿠키는 쓸 수 없게 한다. */
function sign(expiresAt: number) {
  const { BOOTH_PIN = "", SESSION_SECRET = "" } = process.env;
  return createHmac("sha256", SESSION_SECRET)
    .update(`booth:${BOOTH_PIN}:${expiresAt}`)
    .digest("base64url");
}

function isSame(a: string, b: string) {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}
