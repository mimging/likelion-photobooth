import { pinAttempts } from "@/lib/server/pin-attempts";
import { getRequestOrigin } from "@/lib/server/public-origin";
import { fail } from "@/lib/server/respond";
import {
  findSettingsProblem,
  isCorrectPin,
  startBoothSession,
} from "@/lib/server/session";

export async function POST(request: Request) {
  const problem = findSettingsProblem();
  if (problem) return fail(500, problem);

  const client =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (pinAttempts.isBlocked(client)) {
    return fail(429, "PIN을 여러 번 틀렸어요. 10분 뒤에 다시 입력해 주세요.");
  }

  const body: unknown = await request.json().catch(() => null);
  if (!isCorrectPin(readPin(body))) {
    pinAttempts.recordFailure(client);
    return fail(401, "PIN이 맞지 않아요.");
  }

  pinAttempts.clear(client);
  await startBoothSession({
    secure: getRequestOrigin(request).protocol === "https:",
  });
  return new Response(null, { status: 204 });
}

function readPin(body: unknown): string {
  if (typeof body !== "object" || body === null || !("pin" in body)) return "";
  return typeof body.pin === "string" ? body.pin : "";
}
