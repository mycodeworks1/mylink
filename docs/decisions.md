# Decisions

이 문서는 Codex와 Claude가 같은 맥락으로 작업할 수 있도록 기술 선택과 변경 이유를 기록한다.

## Confirmed

- App framework: Next.js
- Backend platform: Firebase
- Deployment: Vercel
- Package manager: npm
- Common agent guide: `AGENTS.md`
- Claude guide: `CLAUDE.md` only references `AGENTS.md`

## Pending

- Next.js App Router 사용 여부
- TypeScript 사용 여부
- 스타일링 방식
- Firebase Authentication provider
- Firestore collection structure
- Firebase Storage path structure
- Firebase Security Rules 세부 정책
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
