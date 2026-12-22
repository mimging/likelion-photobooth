import QRCode from "qrcode";

/** QR 규격이 요구하는 둘레 여백(칸 수). 이보다 좁으면 인식이 안 되는 휴대폰이 있다. */
const QUIET_ZONE = 4;

export function QrCode({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const { size, data } = QRCode.create(value).modules;
  const side = size + QUIET_ZONE * 2;

  let path = "";
  data.forEach((isDark, index) => {
    if (isDark) path += `M${index % size} ${Math.floor(index / size)}h1v1h-1z`;
  });

  return (
    <svg
      className={className}
      viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${side} ${side}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="사진을 받는 QR 코드"
    >
      <path d={path} />
    </svg>
  );
}
