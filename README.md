# 멋사대학 네컷

아이패드로 네 컷을 찍으면 사자 프레임에 합성하고, QR로 휴대폰에 전해 주는 포토부스입니다.

| 주소 | 여는 기기 | 하는 일 |
| --- | --- | --- |
| `/booth` | 아이패드 | PIN → 대기 → 4컷 촬영 → 확인 → 저장 → QR |
| `/p/사진ID` | 휴대폰 | 완성본 보기, 사진 저장 |

## 노트북에서 실행하기

Node.js 22 이상이 필요합니다. `node -v`로 확인하고, 없으면 [nodejs.org](https://nodejs.org)에서 LTS를 설치하세요.

이 폴더에서 명령 프롬프트(cmd)를 열고 한 줄씩 실행합니다.

```bat
npm install
copy .env.example .env.local
npm run build
npm start
```

Chrome에서 <http://localhost:3000/booth>를 열고 PIN `1234`를 입력합니다. 끌 때는 `Ctrl+C`를 누릅니다.

- **휴대폰으로 QR 열어 보기**: 노트북과 휴대폰을 같은 와이파이에 연결합니다. QR에는 노트북의 IP 주소가 자동으로 들어갑니다. Windows 방화벽이 물어보면 Node.js의 "개인 네트워크" 접속을 허용하세요. 학교나 카페 와이파이가 기기끼리의 접속을 막으면 휴대폰 핫스팟을 쓰면 됩니다.
- **카메라**: 브라우저는 `localhost`와 `https`에서만 카메라를 켜 줍니다. 아이패드로 `http://노트북IP:3000/booth`를 열면 화면은 나오지만 카메라는 켜지지 않습니다. 아이패드 촬영은 배포한 주소로 확인하세요. 부스 화면은 탭 하나에서만 엽니다. 두 탭이 카메라를 함께 쓰면 영상이 나오지 않을 수 있습니다.
- **찍은 사진**: `.data/photos` 폴더에 저장됩니다. 기간이 지난 사진은 다음 사진을 저장할 때 지워집니다.
- **코드를 고치면서 볼 때**: `npm run build`와 `npm start` 대신 `npm run dev`를 씁니다.

## 바꾸고 싶을 때

| 바꿀 것 | 위치 |
| --- | --- |
| 컷 시간, 다시 찍기 횟수, QR 화면 시간, 보관 기간 | `lib/config.ts` |
| 첫 화면의 예시 사진 | `public/frames/likelion/sample.jpg` (지금은 그림입니다. 실제로 찍은 완성본으로 바꾸세요) |
| 카메라 안내 문구 | `components/booth/messages.ts` |
| 카메라 위치(위, 왼쪽, 오른쪽) | `/booth?setup`을 열고 PIN 화면에서 선택 (아이패드마다 저장) |

새 프레임은 `public/frames/새이름` 폴더에 `frame.png`, `frame.json`, `sample.jpg`를 넣고 `lib/config.ts`의 `frame`을 `새이름`으로 바꾸면 됩니다. `frame.json`의 `cells`는 투명한 칸의 위치와 크기, `hint`는 컷이 시작될 때 보여 줄 문구입니다.

## Vercel에 배포하기

1. Vercel에서 이 GitHub 저장소를 Import합니다.
2. 프로젝트의 Storage에서 Blob 저장소를 **Private**으로 만들어 연결합니다. 지역을 고를 수 있으면 Seoul(icn1)을 고릅니다. 저장소 인증 정보는 Vercel이 넣어 줍니다.
3. Settings → Environment Variables에 두 값을 등록합니다. `.env.example`의 값은 누구나 볼 수 있는 예시이니 그대로 쓰지 마세요.
   - `BOOTH_PIN`: 숫자 6자리 이상
   - `SESSION_SECRET`: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`로 만든 값
4. 다시 배포(Redeploy)하고 **운영 도메인**(`프로젝트이름.vercel.app`)의 `/booth`를 엽니다. 배포마다 새로 생기는 긴 주소는 로그인을 요구할 수 있어서 부스에 쓰지 않습니다.

`BOOTH_PIN`을 바꾸고 다시 배포하면 전에 PIN을 입력한 기기도 다시 입력해야 합니다.

### 아이패드 준비

- iPadOS 16.4 이상이 필요합니다.
- Safari에서 부스 주소를 연 뒤 주소창 메뉴의 "웹사이트 설정"에서 카메라를 **허용**으로 바꿉니다. 그러지 않으면 시작할 때마다 물어볼 수 있습니다. 설정 앱에서 Safari 전체 설정만 바꾸면 적용되지 않습니다.
- 자동 잠금은 "안 함", 충전 케이블은 연결해 둡니다.
- 손쉬운 사용의 "사용법 유도"를 켜면 다른 앱으로 나가지 않습니다.

## 폴더 구조

```text
app/
  booth/              부스 화면
  p/[id]/             휴대폰 사진 화면
  p/expired/          기간이 끝난 사진 안내
  api/session/        PIN 확인
  api/photos/         사진 올리기, 보기, 내려받기
components/booth/     부스의 각 화면. booth-flow.tsx가 화면 순서를 정합니다.
lib/
  config.ts           운영 값
  camera.ts           카메라 켜기, 끊김 감지
  compose.ts          칸에 맞춰 자르기, 완성본 합성
  frame.ts            프레임 불러오기
  photo-id.ts         사진 ID와 만료 시각
  server/storage/     사진 저장소 (file.ts는 노트북용, vercel-blob.ts는 배포용)
proxy.ts              기간이 끝난 사진 주소에 410으로 응답
public/frames/        프레임 파일
```

저장소를 바꾸려면 `lib/server/storage/types.ts`의 세 함수(`save`, `exists`, `open`)를 구현해 `index.ts`에 등록하면 됩니다.

## 설계서와 다르게 한 것

| 설계서 | 지금 | 이유 |
| --- | --- | --- |
| `@vercel/blob` 2.9.0 | 3.0.1 | 2.9.0은 보안 취약점(높음)이 알려진 패키지를 함께 설치합니다. 3.0.1에는 없습니다. 대신 Node.js 22 이상이 필요합니다. |
| 사진을 내줄 때 저장소에 만료일을 물어봄 | 만료 시각을 사진 ID 끝에 붙임 | 파일이 지워진 뒤에도 "없는 사진"(404)이 아니라 "기간이 끝난 사진"(410)이라고 답할 수 있습니다. |
| `cameraSide`는 설정값 하나 | 설정값은 기본값이고, PIN 화면에서 기기마다 선택 | 카메라 위치가 아이패드 모델마다 달라서, 다시 배포하지 않고 현장에서 바꿀 수 있어야 합니다. |
| `video`에 `autoplay` | 코드에서 직접 재생 | `autoplay`를 쓰면 컷이 넘어갈 때마다 브라우저가 영상을 잠깐 멈춥니다. |
| 공유 창으로 저장 | iPhone만 공유 창, 나머지는 바로 내려받기 | iPhone 말고는 내려받는 쪽이 한 단계 짧습니다. |
| (없음) | PIN을 10번 틀리면 10분 동안 막고, PIN을 바꾸면 전에 입력한 기기도 다시 입력 | 숫자 PIN은 계속 찍어 보면 맞힐 수 있습니다. |

## 글꼴

`app/fonts/FourcutSans.woff2`는 [Pretendard](https://github.com/orioncactus/pretendard)에서 자주 쓰는 한글 2,350자만 남긴 파일입니다. 라이선스는 같은 폴더의 `OFL.txt`에 있습니다. 목록에 없는 글자는 기기의 기본 글꼴로 나옵니다.
