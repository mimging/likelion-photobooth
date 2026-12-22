import "server-only";

const WINDOW_MS = 10 * 60_000;
const MAX_FAILURES = 10;

const failures = new Map<string, { count: number; resetAt: number }>();

/**
 * PIN을 계속 찍어 보는 것을 늦춘다.
 * 서버 인스턴스마다 따로 세는 간단한 장치라서, 배포할 때는 PIN을 6자리 이상으로 정하는 것이 우선이다.
 */
export const pinAttempts = {
  isBlocked(client: string) {
    const entry = failures.get(client);
    if (!entry) return false;
    if (entry.resetAt <= Date.now()) {
      failures.delete(client);
      return false;
    }
    return entry.count >= MAX_FAILURES;
  },

  recordFailure(client: string) {
    const entry = failures.get(client);
    if (entry) entry.count += 1;
    else failures.set(client, { count: 1, resetAt: Date.now() + WINDOW_MS });
  },

  clear(client: string) {
    failures.delete(client);
  },
};
