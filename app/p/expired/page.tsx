import { WallNotice } from "@/components/wall";
import { config } from "@/lib/config";

/** proxy.ts가 기간이 끝난 사진의 주소에 410과 함께 보여 준다. */
export default function ExpiredPage() {
  return (
    <WallNotice title="보관 기간이 끝났어요">
      사진은 찍은 날부터 {config.retentionDays}일 동안만 보관하고 지워요. 지워진
      사진은 다시 살릴 수 없어요.
    </WallNotice>
  );
}
