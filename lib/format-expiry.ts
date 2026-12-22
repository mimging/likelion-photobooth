const format = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "numeric",
  hour12: true,
});

/** 예: 12월 29일 오후 3시 */
export function formatExpiry(expiresAt: Date | string) {
  return format.format(new Date(expiresAt));
}
