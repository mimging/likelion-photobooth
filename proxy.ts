import { type NextRequest, NextResponse } from "next/server";
import { isExpired, parsePhotoId } from "@/lib/photo-id";

/** 페이지에서는 404 말고 다른 상태 코드를 정할 수 없어서, 기간이 끝난 사진은 여기서 410으로 답한다. */
export function proxy(request: NextRequest) {
  const photo = parsePhotoId(request.nextUrl.pathname.slice("/p/".length));
  if (photo && isExpired(photo)) {
    return NextResponse.rewrite(new URL("/p/expired", request.url), {
      status: 410,
    });
  }
}

export const config = { matcher: "/p/:id" };
