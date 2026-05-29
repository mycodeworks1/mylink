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
- 현재는 TypeScript + Tailwind CSS v4 + shadcn/ui 기반 화면에 Firebase Auth/Firestore 서버 연동 baseline이 붙어 있다.
- 공개 뷰어, 온보딩, MyPage 접근, 프로필 저장, 스킬 추가/삭제, 링크 CRUD, 프로젝트 GitHub import/CRUD, 활동 CRUD, 프로필 이미지 업로드, 클릭 리다이렉트 집계는 Firebase 계층을 통과한다.
- GitHub 공개 repository 후보 조회 API는 서버 PAT 기반이며 MyPage UI에 연결되어 있다.
- `AGENTS.md`에 공통 에이전트 지침이 있다.
- `todo.md`에 Mermaid 기반 구현 공정이 있다.
- `package.json`과 `package-lock.json`이 생성되어 있다.
- `docs/prd.md`, `docs/user-scenarios.md`, `docs/wireframes.md`에 PRD, 사용자 시나리오, 와이어프레임이 있다.
- `docs/firestore-model.md`에 Firebase/Firestore 데이터 모델링 계획이 있다.
- `docs/legacy-current-state.md`에 현재 TSX 화면 프로토타입의 legacy 스냅샷이 있다.

## Implemented Prototype Routes

- `/`: Firebase Authentication Google popup 로그인 및 서버 세션 생성
- `/onboarding`: 로그인 사용자 핸들 생성, `handles/{username}`/`publicProfiles/{uid}` 생성
- `/mypage`: 세션 기반 소유자 관리 화면, Firestore 데이터 조회, 프로필/스킬/링크/프로젝트/활동 관리, Storage 프로필 이미지 업로드
- `/{username}`: Firestore 공개 프로필 서버 렌더링
- `/r/{id}`: 링크/프로젝트 클릭 검증, 집계, 외부 URL 리다이렉트
- `/api/auth/session`: ID 토큰 검증, HTTP-only 세션 쿠키 발급/삭제
- `/api/github/repositories`: 로그인 사용자 전용 GitHub 공개 repository 후보 조회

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
- `firebase-admin` 추가
- Firebase client/Admin SDK 초기화 코드 추가
- Google 로그인 세션 API 추가
- Firestore 공개/비공개 데이터 조회 및 온보딩 생성 함수 추가
- MyPage 프로필 저장, 링크 추가/삭제 서버 액션 추가
- 클릭 리다이렉트 집계 서버 처리 추가
- Firestore/Storage Rules와 `firebase.json` 추가
- GitHub repository 후보 조회 API 추가
- GitHub import UI를 MyPage에 연결
- 프로젝트 카드 저장/수정/삭제 서버 액션 추가
- 링크 수정/활성 토글 서버 액션 추가
- 활동 생성/수정/삭제 서버 액션 추가
- 스킬 추가/삭제 서버 액션 추가
- Firebase Storage 프로필 이미지 업로드 컴포넌트 추가
- Firestore Rules를 클라이언트 직접 쓰기 차단, 서버 Admin SDK 쓰기 전용 모델로 축소
- 링크/프로젝트/활동 정렬 서버 액션 추가
- 프로필 이미지 교체 시 이전 Storage 파일 삭제 처리 추가
- 계정 탈퇴 시 Firestore 하위 문서, 통계, Storage prefix, Auth 사용자 삭제 및 핸들 90일 보류 처리 추가
- Firebase Rules Emulator 테스트 추가
- `npm run test:rules` 스크립트 추가
- Firebase runtime/env 점검 스크립트 추가: `npm run check:env`, `npm run check:env:emulator`
- Firebase 비파괴 연결 점검 스크립트 추가: `npm run smoke:firebase`, `npm run smoke:firebase:emulator`
- Emulator 실행/seed 스크립트 추가: `npm run emulators`, `npm run seed:emulator`
- Firebase Rules 배포 스크립트 추가: `npm run deploy:rules`
- `docs/firebase-runtime.md`에 실제 Firebase/Emulator 점검 절차 추가
- MyPage와 onboarding 오류 경계 추가
- GitHub import 저장 실패/성공 메시지 표시 추가
- `/r/{id}` 리다이렉트를 `profile={username}` 기반 owner-scoped 조회로 변경
- `npm run lint`, `npm run build`, `git diff --check` 통과 확인
- `npm run test:rules` 통과 확인

## Next Step

- Firebase 프로젝트 생성 및 환경 변수 확보
- 링크/프로젝트/활동 편집 UI를 접힘 패턴 또는 모달로 정돈
- Vercel 환경 변수 등록 및 배포 검증
- 운영 Firebase 프로젝트에서 Google Auth provider, Firestore, Storage Rules 배포 검증

## Known Risks

- Firebase 환경 변수가 없으면 로그인/서버 렌더링 Firebase 경로는 런타임에서 동작하지 않는다.
- MyPage 편집 UI는 기능 우선의 인라인 폼이며, 디자인 정돈이 더 필요하다.
- 실제 Firebase 프로젝트에서 계정 탈퇴, Storage 파일 삭제, GitHub import, 클릭 집계를 아직 end-to-end 검증하지 않았다.
- 로컬 Java는 17이며 `firebase-tools`는 Java 21 요구가 시작되는 15.x 대신 14.27.0으로 고정했다.
- `npm install --package-lock-only` 실행 중 일부 패키지의 Node 엔진 경고가 있었다. 현재 Node `24.14.1`에서 lint/build는 통과했지만, 해당 패키지는 `^24.15.0` 이상을 요구했다.
- `npm install firebase-admin` 후 `npm audit` 기준 취약점 알림이 남아 있다. 자동 force 수정은 breaking change 가능성이 있어 적용하지 않았다.
