import { WallNotice } from "@/components/wall";

export default function NotFound() {
  return (
    <WallNotice title="사진을 찾을 수 없어요">
      주소가 잘렸거나 이미 지워진 사진이에요. QR을 다시 찍어 보세요.
    </WallNotice>
  );
}
