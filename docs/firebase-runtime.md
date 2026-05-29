# Firebase Runtime Setup

이 문서는 MyLink를 실제 Firebase 프로젝트 또는 로컬 Emulator에 연결해 점검하는 절차를 정리한다.

## 1. 실제 Firebase 프로젝트 연결

Firebase Console에서 다음을 준비한다.

- Authentication: Google provider 활성화
- Firestore Database 생성
- Storage bucket 생성
- Service Account private key 발급
- GitHub repository 조회용 서버 PAT 준비

`.env.example`을 기준으로 `.env.local`을 만든 뒤 값을 채운다.

필수 확인:

```bash
npm run check:env
npm run smoke:firebase
```

실제 런타임 점검:

```bash
npm run dev
```

점검할 흐름:

- `/`에서 Google 로그인
- `/onboarding`에서 핸들 생성
- `/mypage`에서 프로필, 스킬, 링크, 프로젝트, 활동 저장
- 프로필 이미지 업로드
- `/{username}` 공개 페이지 확인
- `/r/{id}` 클릭 리다이렉트와 카운트 증가 확인
- 계정 탈퇴 시 데이터 삭제와 핸들 `reserved` 전환 확인

## 2. Firebase Rules 배포

Rules 배포 전 반드시 Rules 테스트를 통과시킨다.

```bash
npm run test:rules
npm run deploy:rules
```

`deploy:rules`는 `firebase.json`에 정의된 `firestore.rules`, `storage.rules`만 배포한다.

## 3. Vercel 환경 변수

Vercel Project Settings에 다음 값을 등록한다.

```text
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_APP_URL
FIREBASE_ADMIN_PROJECT_ID
FIREBASE_ADMIN_CLIENT_EMAIL
FIREBASE_ADMIN_PRIVATE_KEY
GITHUB_TOKEN
```

운영 Vercel 환경에서는 Emulator 관련 변수는 설정하지 않는다.

배포 전 로컬에서 다음을 통과시킨다.

```bash
npm run check:env
npm run smoke:firebase
npm run lint
npm run build
npm run test:rules
```

## 4. 로컬 Emulator 연결

`.env.local`에 Emulator 값을 설정한다. Firebase client config 값은 Emulator에서도 SDK 초기화에 필요하므로 테스트 프로젝트 값을 넣거나 로컬용 dummy 값을 둔다.

```dotenv
NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true
NEXT_PUBLIC_FIREBASE_EMULATOR_HOST=127.0.0.1
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT=9099
NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT=8080
NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_PORT=9199
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
```

확인:

```bash
npm run check:env:emulator
```

Emulator 실행:

```bash
npm run emulators
```

다른 터미널에서 seed 데이터 입력:

```bash
npm run seed:emulator
npm run smoke:firebase:emulator
```

그 다음 `npm run dev`를 실행하고 `/yoocheolmin` 공개 페이지를 확인한다.

`smoke:*` 명령은 데이터를 쓰지 않고 Auth, Firestore, Storage 연결 가능 여부만 확인한다.

## 5. Rules 테스트

Firestore/Storage Rules는 Emulator 기반 테스트로 확인한다.

```bash
npm run test:rules
```

현재 테스트 범위:

- 공개 프로필/활성 공개 항목 읽기 허용
- 비공개 사용자 문서와 통계 공개 읽기 차단
- 비활성/비공개 공개 하위 데이터 읽기 차단
- 모든 클라이언트 Firestore 쓰기 차단
- 소유자 프로필 이미지 업로드 허용
- Storage 공개 읽기 허용
- 타인 업로드, 비이미지, 허용되지 않은 Storage path 차단

## 6. 로컬 주의사항

- 현재 `firebase-tools`는 Java 17 환경 호환을 위해 `14.27.0`으로 고정한다.
- `firebase-tools` 15.x는 Java 21 이상을 요구한다.
- Emulator 실행 후 생기는 `firestore-debug.log` 등은 `.gitignore`에 포함되어야 한다.
