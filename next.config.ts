import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // npm run dev로 켠 노트북에 같은 와이파이의 휴대폰이 접속할 수 있게 한다. 배포에는 영향이 없다.
  allowedDevOrigins: ["192.168.*.*", "172.*.*.*", "10.*.*.*"],
};

export default nextConfig;
