# Decisions

이 문서는 Codex와 Claude가 같은 맥락으로 작업할 수 있도록 기술 선택과 변경 이유를 기록한다.

## Confirmed

- App framework: Next.js (App Router)
- Language: TypeScript
- Styling: Tailwind CSS v4
- Backend platform: Firebase
- Deployment: Vercel
- Package manager: npm
- Authentication provider: Firebase Authentication Google social login only
- UI components: shadcn/ui(base-nova / Base UI)를 최대한 활용하고, 세부 radius/size/state는 shadcn/ui 기본값 우선
- Public profile URL: `username` 핸들 기반 `/{username}`
- GitHub API access: 서버 PAT로 인증한 공개 repository 조회 (미인증 60req/시 의존 금지)
- Firestore model: `users/{uid}` 비공개 계정 문서와 `publicProfiles/{uid}` 퍼블릭 뷰어 문서/하위 컬렉션 분리
- Link favicon: Google Favicon API를 hostname 기반으로 사용하고 favicon URL은 저장하지 않음
- Server trust path: Firebase ID 토큰으로 세션 쿠키를 만들고, Next.js 서버 라우트/서버 액션에서 Admin SDK로 검증
- Public viewer read path: 서버 Admin SDK가 `handles/{username}`과 `publicProfiles/{uid}`를 조회해 렌더링
- Click count path: `/r/{id}` 서버 라우트가 공개 상태와 URL을 검증한 뒤 소유자 전용 통계 문서에 증가
- Firebase Rules: `firestore.rules`, `storage.rules`, `firebase.json`으로 기본 정책 관리
- Client Firestore writes: 허용하지 않음. 모든 Firestore 쓰기는 서버 세션 검증 후 Admin SDK로 처리
- Profile image upload: Firebase Storage `users/{uid}/profile/avatar/{fileName}`에 클라이언트 업로드 후 서버 액션으로 공개 `photoURL` 저장
- Rules testing: Firebase Emulator + `@firebase/rules-unit-testing` + Vitest
- Common agent guide: `AGENTS.md`
- Claude guide: `CLAUDE.md` only references `AGENTS.md`

## Pending

- OG/소셜 카드 이미지 생성 방식 (정적 vs 동적)
- Google Favicon API 호출 방식 (브라우저 직접 호출 vs 서버 프록시/캐시)
- 정렬 UI와 편집 UI 정돈
- CI 구성

## Decision Log

### 2026-05-28: Core stack

MyLink는 Vercel 배포와 Firebase 기반 인증/데이터 저장을 전제로 하므로 핵심 스택을 Next.js, Firebase, Vercel로 정한다.

### 2026-05-28: Shared agent harness

패키지 설치 전에도 적용 가능한 공통 장치로 `AGENTS.md`, `todo.md`, `.env.example`, `.gitignore`, `docs/firebase-security.md`, `docs/decisions.md`, `handoff.md`를 둔다.

### 2026-05-28: Initial packages

`npm`으로 `next`, `react`, `react-dom`, `firebase`를 런타임 의존성으로 설치하고, `vercel`을 개발 의존성으로 설치한다.
Next.js 실행을 위해 `package.json`에 `dev`, `build`, `start` 스크립트를 둔다.

설치된 버전:

- `next`: `16.2.6`
- `react`: `19.2.6`
- `react-dom`: `19.2.6`
- `firebase`: `12.13.0`
- `vercel`: `54.5.1`

`npm audit fix --force`는 Next.js와 Vercel CLI 버전을 breaking change 방향으로 바꿀 수 있으므로 적용하지 않는다.

### 2026-05-28: Developer-focused product direction

MyLink는 범용 개인 링크 허브가 아니라 개발자 특화 프로필 허브로 진행한다.
핵심 사용자 범위는 주니어/시니어 개발자, 프리랜서 개발자, 오픈소스 기여자, 취업·이직 준비 개발자로 좁힌다.

### 2026-05-28: Authentication provider

인증은 Firebase Authentication 기반 Google 소셜 로그인만 사용한다.
이메일/비밀번호 로그인과 다른 소셜 provider는 MVP 범위에서 제외한다.

### 2026-05-28: UI component direction

디자인 컴포넌트는 shadcn/ui를 최대한 활용한다.
컴포넌트의 세부 radius, size, state, primitive 동작은 shadcn/ui 기본값을 우선한다.
MyLink의 개발자 프로필 서비스 성격에 맞는 변주는 테마 토큰, 정보 밀도, 레이아웃, 색상 조합 수준에서 적용한다.

### 2026-05-28: GitHub project import direction

프로젝트 포트폴리오는 GitHub API로 공개 repository 후보를 가져오되, 전체 repository를 자동 공개하지 않는다.
사용자가 MyPage에서 공개할 repository를 선택하고, 제목, 요약, 설명, 기술 스택, 데모 URL, 공개 여부를 편집한 프로젝트 카드만 공개 프로필에 노출한다.
MVP에서는 GitHub 공개 repository 기반 프로젝트만 추가할 수 있으며, GitHub에 없는 프로젝트를 직접 입력해 추가하는 방식은 제공하지 않는다.
프로젝트 클릭 수는 GitHub 버튼과 데모 버튼을 분리하지 않고 단일 카운트로 관리한다.
MVP는 공개 repository 조회 기반으로 시작하며, GitHub OAuth와 private repository 연동은 추후 검토한다.

### 2026-05-28: Public profile URL handle

공개 프로필 URL은 `username` 핸들 기반 `/{username}`으로 한다.
공유 친화성이 `uid` 기반보다 높기 때문이며, 가입 직후 핸들 선택 온보딩 단계를 둔다.
핸들은 전역 유일해야 하고 예약어 차단·허용 문자 규칙·변경 정책이 필요하며, 핸들→`uid` 매핑 인덱스를 둔다.
핸들 변경 또는 계정 탈퇴 시 기존 핸들은 즉시 재사용 가능하게 해제하지 않고 90일 보류 기간을 둔다.

### 2026-05-28: GitHub API access via server PAT

GitHub repository 조회는 서버에서 GitHub PAT로 인증해 수행한다(시간당 5,000회).
미인증 호출은 시간당 60회/IP로 제한되어 서버 IP를 공유하는 운영 환경에서 즉시 한계에 도달하므로 의존하지 않는다.
토큰은 서버 전용 환경 변수로 관리한다.

### 2026-05-29: Firestore public/private data split

Firestore Rules는 문서 일부 필드만 공개하는 모델에 적합하지 않으므로 비공개 계정 데이터와 퍼블릭 뷰어 데이터를 분리한다.
비공개 계정 문서는 `users/{uid}`에 두고, 방문자가 보는 공개 데이터는 `publicProfiles/{uid}` 및 하위 컬렉션 `skills`, `links`, `projects`, `activities`에 둔다.
공개 URL `/{username}`은 `handles/{username}` 인덱스로 `uid`를 해석한 뒤 `publicProfiles/{uid}`를 조회한다.
세부 컬렉션과 필드는 `docs/firestore-model.md`를 기준으로 한다.

### 2026-05-29: Click event storage policy

MVP에서는 상세 클릭 이벤트 로그를 저장하지 않고 소유자 전용 `linkStats`/`projectStats` 집계 카운트만 사용한다.
링크 클릭과 프로젝트 클릭은 서버 리다이렉트/API 경로에서 대상 공개 상태와 URL 유효성을 검증한 뒤 `FieldValue.increment`로 처리한다.
프로젝트 클릭 수는 GitHub CTA와 데모 CTA를 구분하지 않는 단일 카운트로 유지한다.

### 2026-05-29: Link favicon display

링크 URL 입력 시 URL에서 hostname을 추출해 Google Favicon API 기반 아이콘 미리보기를 제공한다.
공개 프로필의 링크 행에도 같은 방식으로 favicon을 표시한다.
favicon URL은 Firestore에 저장하지 않고, 저장된 `urlHostname`에서 렌더링 시 파생한다.
전체 URL의 path, query, fragment는 favicon 요청에 사용하지 않으며, 실패 시 기본 외부 링크 아이콘으로 대체한다.

### 2026-05-29: Frontend scaffold (TypeScript + Tailwind + shadcn)

UI 스캐폴드를 순수 JavaScript 프로토타입에서 `create-next-app` 기반 TypeScript + Tailwind CSS v4 + shadcn/ui 정식 구성으로 재정렬한다.
App Router, TypeScript(strict), Tailwind v4, ESLint(eslint-config-next)를 확정한다.
shadcn은 `base-nova` 프리셋(Base UI primitives, Lucide 아이콘)으로 초기화하며, Base UI 컴포넌트는 서버 컴포넌트에서 직접 사용 가능함을 빌드로 확인했다(`"use client"` 불필요).
`shadcn` CLI는 런타임 의존성이 아니라 개발 도구이므로 `devDependencies`에 둔다.
프로토타입의 웜/세이지 팔레트(주 색 `#287566`, 코퍼 `#a35e2a`, 배경 `#f7f5f1`)를 shadcn 테마 토큰에 매핑해 컴포넌트 외형을 기존 디자인과 일치시킨다.
모든 데이터는 아직 `lib/mock-data.ts` 목업이며, Firebase 연동(인증·Firestore·Storage)과 클릭 집계 서버 경로는 다음 단계에서 구현한다.

### 2026-05-29: Firebase server integration baseline

`firebase-admin`을 추가하고 Next.js 서버 라우트/서버 액션에서 세션 쿠키 검증, Firestore 조회/쓰기, 클릭 카운트 증가를 처리하는 기준 구조를 만든다.
클라이언트는 Firebase Auth Google popup으로 ID 토큰을 얻고 `/api/auth/session`에 전달한다.
서버는 ID 토큰을 검증해 `mylink_session` HTTP-only 쿠키를 발급하고, 최초 로그인 시 `users/{uid}` 비공개 계정 문서를 seed한다.
온보딩은 `handles/{username}` 전역 인덱스와 `publicProfiles/{uid}` 공개 프로필을 트랜잭션으로 생성한다.
공개 뷰어 `/{username}`은 Admin SDK로 handle을 해석한 뒤 공개 프로필 및 하위 컬렉션을 서버에서 읽어 렌더링한다.
`/r/{id}`는 대상 문서의 공개 상태, 활성 여부, URL 유효성을 확인한 뒤 `users/{uid}/linkStats` 또는 `users/{uid}/projectStats`에 카운트를 증가시키고 대상 URL로 이동한다.
리다이렉트 URL은 `profile={username}`을 함께 전달하고, 서버는 `handles/{username}`으로 소유자 `uid`를 확정한 뒤 해당 사용자의 하위 컬렉션에서만 대상을 찾는다. 항목 ID만으로 collection group 전역 검색하지 않는다.

### 2026-05-29: MyPage Firebase CRUD baseline

MyPage의 주요 관리 흐름을 Firestore/Storage에 연결한다.
프로필 텍스트, 스킬, 링크, GitHub 기반 프로젝트, 활동은 서버 액션에서 세션 쿠키를 검증한 뒤 Admin SDK로 쓰고, 공개 뷰어는 같은 `publicProfiles/{uid}` 하위 컬렉션을 서버에서 읽는다.
GitHub repository 후보 조회는 `/api/github/repositories`에서 서버 전용 `GITHUB_TOKEN`으로 호출하고, 사용자가 선택한 repository만 프로젝트 문서로 저장한다.
프로필 이미지는 Firebase Storage의 `users/{uid}/profile/avatar/{fileName}` 경로에 업로드하고, 다운로드 URL만 `users/{uid}`와 `publicProfiles/{uid}`에 저장한다.
Firestore Rules는 클라이언트 직접 쓰기를 막고, 공개/소유자 읽기만 허용하는 방어선으로 둔다.

### 2026-05-29: Account deletion and ordering

링크, 프로젝트, 활동은 `sortOrder`를 기준으로 서버 액션에서 위/아래 이동을 처리한다.
계정 탈퇴는 서버에서 공개 프로필 하위 컬렉션, 소유자 통계, Storage `users/{uid}/` prefix, Firebase Auth 사용자를 삭제하고 현재 핸들은 90일 `reserved`로 전환한다.
프로필 이미지 교체 시 `users/{uid}.photoStoragePath`를 기준으로 이전 Storage 파일을 삭제한다.

### 2026-05-29: Firebase Rules tests

Firestore와 Storage Rules를 Firebase Emulator에서 검증하는 `npm run test:rules` 스크립트를 추가한다.
Firestore 테스트는 공개 프로필 읽기, 소유자 전용 사용자/통계 읽기, 비활성/비공개 데이터 차단, 모든 클라이언트 쓰기 차단을 검증한다.
Storage 테스트는 소유자 이미지 업로드, 공개 이미지 읽기, 타인 업로드/비이미지/허용되지 않은 경로 차단을 검증한다.
로컬 Java가 17이므로 Java 21을 요구하는 `firebase-tools` 15.x 대신 14.27.0으로 고정한다.
