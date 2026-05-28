# Decisions

이 문서는 Codex와 Claude가 같은 맥락으로 작업할 수 있도록 기술 선택과 변경 이유를 기록한다.

## Confirmed

- App framework: Next.js
- Backend platform: Firebase
- Deployment: Vercel
- Package manager: npm
- Authentication provider: Firebase Authentication Google social login only
- UI components: shadcn/ui를 최대한 활용하고 최종 화면에서 MyLink만의 변주 적용
- Public profile URL: `username` 핸들 기반 `/{username}`
- GitHub API access: 서버 PAT로 인증한 공개 repository 조회 (미인증 60req/시 의존 금지)
- Common agent guide: `AGENTS.md`
- Claude guide: `CLAUDE.md` only references `AGENTS.md`

## Pending

- Next.js App Router 사용 여부
- TypeScript 사용 여부 (shadcn/ui 사용으로 TypeScript 전제가 유력)
- Firestore collection structure
- Firebase Storage path structure
- Firebase Security Rules 세부 정책
- 인증→서버 신뢰 경로 (ID 토큰 검증 vs 세션 쿠키)
- OG/소셜 카드 이미지 생성 방식 (정적 vs 동적)
- 핸들 변경 정책과 예약어 목록
- 테스트 도구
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
최종 화면에서는 shadcn/ui 기본 형태를 그대로 노출하기보다 MyLink의 개발자 프로필 서비스 성격에 맞게 색상, 밀도, 레이아웃, 상호작용에서 변주를 준다.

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
핸들 변경 또는 계정 탈퇴 시 기존 핸들은 즉시 재사용 가능하게 해제하지 않고 보류 기간을 둔다.

### 2026-05-28: GitHub API access via server PAT

GitHub repository 조회는 서버에서 GitHub PAT로 인증해 수행한다(시간당 5,000회).
미인증 호출은 시간당 60회/IP로 제한되어 서버 IP를 공유하는 운영 환경에서 즉시 한계에 도달하므로 의존하지 않는다.
토큰은 서버 전용 환경 변수로 관리한다.
