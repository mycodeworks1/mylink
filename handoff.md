# Handoff

Codex와 Claude가 작업을 이어받을 때 현재 상태를 빠르게 파악하기 위한 문서다.

## Current State

- 프로젝트명 가칭: MyLink / 마이링크
- 확정 스택: Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui(base-nova / Base UI), Firebase, Vercel
- 제품 방향은 개발자 특화 프로필 허브다.
- 일반 링크뿐 아니라 프로젝트 포트폴리오 카드를 핵심 기능으로 포함한다.
- GitHub API로 공개 repository 후보를 가져오되, 사용자가 선택하고 편집한 프로젝트 카드만 공개한다.
- 방문자용 공개 프로필과 소유자용 MyPage를 분리한다.
- 방문자가 보는 실제 퍼블릭 뷰어 데이터는 `publicProfiles/{uid}` 및 하위 컬렉션으로 분리하는 계획이다.
- 링크 URL 입력 시 hostname 기반 Google Favicon API 아이콘 미리보기를 제공하고, 공개 링크 행에도 표시한다.
- 인증은 Firebase Authentication의 Google 소셜 로그인만 사용한다.
- 디자인 컴포넌트는 shadcn/ui를 최대한 활용한다. 세부 radius/size/state는 shadcn/ui 기본값을 우선하고, MyLink의 변주는 테마 토큰·정보 밀도·레이아웃·색상 조합 수준에서 적용한다.
- 현재는 TypeScript + Tailwind CSS v4 + shadcn/ui 기반 화면 프로토타입까지 구현되어 있다.
- Firebase/Auth/Firestore/Storage 실연동은 아직 없고, 화면은 mock 데이터로 동작한다.
- `AGENTS.md`에 공통 에이전트 지침이 있다.
- `todo.md`에 Mermaid 기반 구현 공정이 있다.
- `package.json`과 `package-lock.json`이 생성되어 있다.
- `docs/prd.md`, `docs/user-scenarios.md`, `docs/wireframes.md`에 PRD, 사용자 시나리오, 와이어프레임이 있다.
- `docs/firestore-model.md`에 Firebase/Firestore 데이터 모델링 계획이 있다.
- `docs/legacy-current-state.md`에 현재 TSX 화면 프로토타입의 legacy 스냅샷이 있다.

## Implemented Prototype Routes

- `/`: Google social login only 전제의 랜딩/로그인 화면
- `/onboarding`: 핸들 생성 온보딩 화면
- `/mypage`: 소유자 전용 관리 화면 mock
- `/{username}`: 방문자용 퍼블릭 뷰어 mock
- `/r/{id}`: 링크/프로젝트 클릭 리다이렉트 검증 상태 화면 mock

## Last Completed

- `AGENTS.md` 생성 및 핵심 스택 반영
- `CLAUDE.md`를 `AGENTS.md` 참조 형태로 생성
- `todo.md`에 아키텍처, 기능 흐름, 추천 개발 순서, 초기 데이터 모델 작성
- 공통 하네싱 문서와 환경 변수 템플릿 추가
- Next.js, React, Firebase, Vercel CLI 패키지 설치
- `package.json`에 `dev`, `build`, `start` 스크립트 추가
- PRD, 사용자 시나리오, 와이어프레임 문서 추가
- Firebase/Firestore 데이터 모델링 계획 추가
- TypeScript, Tailwind CSS v4, ESLint, shadcn/ui(base-nova) 기반 Next.js App Router 구조 추가
- shadcn/ui 컴포넌트(`Button`, `Card`, `Badge`, `Avatar`, `Input`, `Textarea`, `Label`) 기반 화면 프로토타입 작성
- 공개 mock 데이터와 소유자 mock 데이터를 `publicProfile`/`ownerAccount`로 분리
- `shadcn` CLI를 `devDependencies`로 이동
- `npm run lint`, `npm run build`, `git diff --check` 통과 확인

## Next Step

- Firebase 프로젝트 생성 및 환경 변수 확보
- Firebase SDK/Admin SDK 초기화 방식 결정
- Google social login 실제 연동
- 핸들 생성/예약어/중복 검증 서버 처리 구현
- Firestore 모델에 맞춰 실제 컬렉션 CRUD, Security Rules, Emulator 테스트 작성
- GitHub API 서버 PAT 기반 repository 후보 조회 구현
- 링크/프로젝트 클릭 카운트 서버 리다이렉트 구현
- Firebase Storage 프로필 이미지 업로드 정책 결정 및 구현

## Known Risks

- Firebase Security Rules가 아직 실제 코드로 작성되지 않았다.
- Firebase/Auth/Firestore/Storage 실연동이 없으므로 현재 화면은 mock 프로토타입이다.
- 클릭 리다이렉트 화면은 아직 실제 카운트를 증가시키지 않는다.
- GitHub API 후보 조회는 아직 mock 데이터다.
- 공개 뷰어 데이터 읽기 경로는 서버 Admin SDK 경유 vs 클라이언트 공개 Rules 직접 읽기 중 미정이다.
- Firebase Storage path structure, 이미지 업로드/공개 읽기 정책은 미정이다.
- `npm install --package-lock-only` 실행 중 일부 패키지의 Node 엔진 경고가 있었다. 현재 Node `24.14.1`에서 lint/build는 통과했지만, 해당 패키지는 `^24.15.0` 이상을 요구했다.
