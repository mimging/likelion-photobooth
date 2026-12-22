const format = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** 예: 12월 31일 23:59 */
export function formatExpiry(expiresAt: Date | string) {
  return format.format(new Date(expiresAt));
}
