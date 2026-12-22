import { WallNotice } from "@/components/wall";
import { config } from "@/lib/config";
import { formatExpiry } from "@/lib/format-expiry";

/** proxy.ts가 기간이 끝난 사진의 주소에 410과 함께 보여 준다. */
export default function ExpiredPage() {
  return (
    <WallNotice title="보관 기간이 끝났어요">
      사진은 {formatExpiry(config.photosUntil)}까지만 받을 수 있었어요. 지워진
      사진은 다시 살릴 수 없어요.
    </WallNotice>
  );
}
