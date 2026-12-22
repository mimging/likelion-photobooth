import type { CameraProblem } from "@/lib/camera";

export const cameraMessages: Record<CameraProblem, string> = {
  insecure:
    "이 주소에서는 카메라를 켤 수 없어요. https로 시작하는 주소로 접속해 주세요.",
  denied:
    "카메라 사용이 막혀 있어요. 브라우저의 웹사이트 설정에서 카메라를 허용한 뒤 새로 고쳐 주세요.",
  missing: "카메라를 찾지 못했어요. 카메라가 연결되어 있는지 확인해 주세요.",
  busy: "다른 앱이 카메라를 쓰고 있어요. 그 앱을 닫고 다시 시작해 주세요.",
  unknown: "카메라를 켜지 못했어요. 다시 시작해 주세요.",
};

export const messages = {
  cameraLost: "촬영 중에 카메라가 끊겼어요. 처음부터 다시 시작해 주세요.",
  composeFailed: "사진을 완성하지 못했어요. 처음부터 다시 시작해 주세요.",
  frameFailed:
    "프레임을 불러오지 못했어요. 와이파이를 확인하고 다시 시작해 주세요.",
  retakeFailed: "카메라를 다시 켜지 못했어요. 지금 사진을 받아 주세요.",
  unknown: "알 수 없는 문제로 저장하지 못했어요. 다시 시도해 주세요.",
};
