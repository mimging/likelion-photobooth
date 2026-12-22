/** 화면에 그대로 보여 줄 수 있는 문장으로 실패를 알린다. */
export function fail(status: number, message: string) {
  return Response.json(
    { error: message },
    {
      status,
      headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    },
  );
}
