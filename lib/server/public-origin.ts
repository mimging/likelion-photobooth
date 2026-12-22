import "server-only";
import { createSocket } from "node:dgram";

/**
 * QR에 담을 주소의 앞부분. 휴대폰에서 열려야 하므로 아이패드 주소창의 주소와 다를 수 있다.
 * - Vercel의 배포별 주소는 로그인을 요구할 수 있어, 누구나 열 수 있는 운영 도메인을 쓴다.
 * - 노트북에서 localhost로 연 경우에는 같은 와이파이의 휴대폰이 찾아올 수 있는 IP로 바꾼다.
 */
export async function getPublicOrigin(request: Request): Promise<string> {
  const { PUBLIC_ORIGIN, VERCEL_ENV, VERCEL_PROJECT_PRODUCTION_URL } =
    process.env;
  if (PUBLIC_ORIGIN) return new URL(PUBLIC_ORIGIN).origin;
  if (VERCEL_ENV === "production" && VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${VERCEL_PROJECT_PRODUCTION_URL}`;
  }

  const origin = getRequestOrigin(request);
  if (["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)) {
    origin.hostname = (await findLanAddress()) ?? origin.hostname;
  }
  return origin.origin;
}

/** 프록시 뒤에서는 request.url이 내부 주소일 수 있어 헤더를 먼저 본다. */
export function getRequestOrigin(request: Request): URL {
  const { headers, url } = request;
  const { protocol, host } = new URL(url);
  const forwarded = headers.get("x-forwarded-proto")?.split(",")[0].trim();
  return new URL(
    `${forwarded ?? protocol.replace(":", "")}://${headers.get("host") ?? host}`,
  );
}

/**
 * 인터넷으로 나갈 때 쓰는 네트워크 카드의 주소. 가상 어댑터(WSL, VirtualBox)를 피할 수 있다.
 * UDP의 connect는 경로만 정하고 패킷은 보내지 않는다.
 */
function findLanAddress(): Promise<string | null> {
  return new Promise((resolve) => {
    const socket = createSocket("udp4");
    const finish = (address: string | null) => {
      socket.close();
      resolve(address);
    };
    socket.once("error", () => finish(null));
    socket.connect(53, "8.8.8.8", () => finish(socket.address().address));
  });
}
