# Handoff

Codex와 Claude가 작업을 이어받을 때 현재 상태를 빠르게 파악하기 위한 문서다.

## Current State

- 프로젝트명 가칭: MyLink / 마이링크
- 확정 스택: Next.js, Firebase, Vercel
- 제품 방향은 개발자 특화 프로필 허브다.
- 일반 링크뿐 아니라 프로젝트 포트폴리오 카드를 핵심 기능으로 포함한다.
- GitHub API로 공개 repository 후보를 가져오되, 사용자가 선택하고 편집한 프로젝트 카드만 공개한다.
- 방문자용 공개 프로필과 소유자용 MyPage를 분리한다.
- 방문자가 보는 실제 퍼블릭 뷰어 데이터는 `publicProfiles/{uid}` 및 하위 컬렉션으로 분리하는 계획이다.
- 링크 URL 입력 시 hostname 기반 Google Favicon API 아이콘 미리보기를 제공하고, 공개 링크 행에도 표시한다.
- 인증은 Firebase Authentication의 Google 소셜 로그인만 사용한다.
- 디자인 컴포넌트는 shadcn/ui를 최대한 활용하고 최종 화면에서 MyLink만의 변주를 적용한다.
- 현재는 패키지 설치와 제품/디자인 문서 템플릿 작성까지 완료했고, 앱 코드 구현 전 단계다.
- `AGENTS.md`에 공통 에이전트 지침이 있다.
- `todo.md`에 Mermaid 기반 구현 공정이 있다.
- `package.json`과 `package-lock.json`이 생성되어 있다.
- `docs/prd.md`, `docs/user-scenarios.md`, `docs/wireframes.md`에 PRD, 사용자 시나리오, 와이어프레임이 있다.
- `docs/firestore-model.md`에 Firebase/Firestore 데이터 모델링 계획이 있다.

## Last Completed

- `AGENTS.md` 생성 및 핵심 스택 반영
- `CLAUDE.md`를 `AGENTS.md` 참조 형태로 생성
- `todo.md`에 아키텍처, 기능 흐름, 추천 개발 순서, 초기 데이터 모델 작성
- 공통 하네싱 문서와 환경 변수 템플릿 추가
- Next.js, React, Firebase, Vercel CLI 패키지 설치
- `package.json`에 `dev`, `build`, `start` 스크립트 추가
- PRD, 사용자 시나리오, 와이어프레임 문서 추가
- Firebase/Firestore 데이터 모델링 계획 추가

## Next Step

- Firestore 모델에 맞춰 실제 컬렉션, Security Rules, Emulator 테스트 작성
- TypeScript 사용 여부 결정
- shadcn/ui 설치 및 테마 세부 구성
- Next.js App Router 기반 앱 구조 생성
- Firebase 프로젝트 생성 및 환경 변수 확보

## Known Risks

- Firebase Security Rules가 아직 실제 코드로 작성되지 않았다.
- Next.js 앱 엔트리 파일이 아직 없어 `npm run build`는 `pages` 또는 `app` 디렉터리 없음 오류로 실패한다.
- lint, typecheck, test 스크립트는 아직 구성되지 않았다.
- `npm audit` 기준 취약점이 남아 있으며, `--force` 수정은 breaking change를 유발할 수 있어 보류했다.
- Firestore 컬렉션 구조는 초안이며 구현 전 재검토가 필요하다.
