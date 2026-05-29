# Legacy Current State

이 문서는 컨텍스트를 비우거나 다른 작업자가 이어받을 때 현재까지 만든 MyLink 기획, 데이터 모델, 화면 프로토타입 상태를 빠르게 복원하기 위한 legacy 스냅샷이다.

## 1. 제품 방향

- MyLink는 개발자 특화 프로필 허브다.
- 단순 링크 모음이 아니라 프로필, 기술 스택, GitHub 기반 프로젝트 카드, 대외활동, 주요 링크를 한 공개 페이지에 정리한다.
- 방문자용 퍼블릭 뷰어와 소유자용 MyPage는 분리한다.
- 공개 프로필 URL은 `/{username}` 핸들 기반이다.
- 인증은 Firebase Authentication Google social login만 사용한다.
- 프로젝트는 GitHub 공개 repository 후보를 가져오되, 사용자가 선택하고 설명을 보강한 항목만 공개한다.
- 링크 URL 입력/표시 시 Google Favicon API를 hostname 기반으로 사용하며, favicon URL 자체는 저장하지 않는다.

## 2. 확정 기술 스택

- Next.js App Router
- TypeScript strict
- Tailwind CSS v4
- shadcn/ui `base-nova` 프리셋(Base UI primitives)
- Firebase Authentication, Firestore, Storage 계획
- Vercel 배포 계획
- npm

## 3. 디자인 원칙

- shadcn/ui 컴포넌트를 최대한 활용한다.
- 컴포넌트의 세부 radius, size, state, primitive 동작은 shadcn/ui 기본값을 우선한다.
- MyLink만의 변주는 테마 토큰, 정보 밀도, 레이아웃, 색상 조합 수준에서 적용한다.
- 현재 테마 토큰은 웜/세이지 계열이다.
  - primary: `#287566`
  - copper: `#a35e2a`
  - background: `#f7f5f1`

## 4. 현재 구현된 화면

현재 화면은 mock 기반 프로토타입에서 Firebase 연동형 관리 화면으로 전환 중이다.

- `/`: Firebase Authentication Google popup 로그인 및 서버 세션 생성
- `/onboarding`: 로그인 사용자 핸들 생성 온보딩
- `/mypage`: 소유자 전용 관리 화면, Firestore 데이터 조회, 프로필/스킬/링크/프로젝트/활동 관리, Storage 이미지 업로드
- `/{username}`: Firestore 공개 프로필 서버 렌더링
- `/r/{id}`: 링크/프로젝트 클릭 검증, 집계, 외부 URL 리다이렉트
- `/api/auth/session`: ID 토큰 검증 및 HTTP-only 세션 쿠키 발급/삭제
- `/api/github/repositories`: 서버 PAT 기반 GitHub 공개 repository 후보 조회
- `/_not-found`: 없는 핸들/비공개/삭제 상태용 404 화면

주요 파일:

- `app/layout.tsx`
- `app/page.tsx`
- `app/onboarding/page.tsx`
- `app/mypage/page.tsx`
- `app/mypage/actions.ts`
- `app/[username]/page.tsx`
- `app/r/[id]/page.tsx`
- `app/api/auth/session/route.ts`
- `app/api/github/repositories/route.ts`
- `app/not-found.tsx`
- `components/profile-view.tsx`
- `components/login-panel.tsx`
- `components/github-import-panel.tsx`
- `components/profile-photo-uploader.tsx`
- `components/brand-lockup.tsx`
- `components/ui/*`
- `app/globals.css`
- `lib/firebase/*`
- `firestore.rules`
- `storage.rules`
- `firebase.json`
- `tests/rules/*`

## 5. 데이터 모델 방향

상세 계획은 `docs/firestore-model.md`가 기준이다.

- 비공개 계정 데이터: `users/{uid}`
- 핸들 인덱스: `handles/{username}`
- 공개 뷰어 데이터: `publicProfiles/{uid}`
- 공개 하위 컬렉션:
  - `publicProfiles/{uid}/skills/{skillId}`
  - `publicProfiles/{uid}/links/{linkId}`
  - `publicProfiles/{uid}/projects/{projectId}`
  - `publicProfiles/{uid}/activities/{activityId}`
- 소유자 전용 통계:
  - `users/{uid}/linkStats/{linkId}`
  - `users/{uid}/projectStats/{projectId}`
  - `users/{uid}/stats/summary`

중요 원칙:

- Firestore field-level public filtering에 의존하지 않는다.
- 공개 문서에는 이메일, 인증 정보, 클릭 수 통계, 비활성 항목을 두지 않는다.
- 클릭 수는 공개 방문자 로그인 없이 서버 리다이렉트/API에서 대상 공개 상태와 URL 유효성을 검증한 뒤 증가시킨다.
- 프로젝트 클릭 수는 GitHub/Demo CTA를 구분하지 않는 단일 카운트다.

## 6. Mock 데이터 구조

- 공개 뷰어용 mock: `lib/mock-data.ts`
  - `publicProfile`
  - `skills`
  - `links`
  - `projects`
  - `activities`
- 소유자 전용 mock: `lib/owner-mock-data.ts`
  - `ownerAccount`
  - `ownerStats`
  - `githubCandidates`
- 타입: `lib/types.ts`
  - `PublicProfile`
  - `OwnerAccount`
  - `Link`
  - `Project`
  - `Activity`
  - `GithubCandidate`
  - `OwnerStats`

공개 화면은 `OwnerAccount.email` 같은 소유자 전용 필드를 참조하지 않도록 분리했다.

## 7. 현재 검증 상태

마지막 확인 기준:

- `npm run lint` 통과
- `npm run build` 통과
- `npm run test:rules` 통과
- `git diff --check` 통과
- 민감정보 스캔에서 실제 키/토큰은 발견되지 않음

참고:

- 샌드박스 환경에서는 Turbopack/PostCSS가 프로세스/포트 바인딩 제한으로 실패할 수 있다.
- 권한 상승 또는 일반 로컬 환경에서는 `npm run build`가 통과했다.
- `npm install --package-lock-only` 중 일부 패키지의 Node 엔진 경고가 있었다. 현재 Node `24.14.1`에서 lint/build는 통과했지만, 해당 패키지는 `^24.15.0` 이상을 요구했다.

## 8. 아직 남은 작업

- Firebase 프로젝트 생성 및 환경 변수 확보
- Firebase Emulator 기반 보안 테스트
- 핸들 변경과 기존 핸들 reserved 전환 구현
- 링크/프로젝트/활동 편집 UI 정돈
- 실제 Firebase 프로젝트에서 Storage 업로드, GitHub import, 클릭 집계, 계정 탈퇴 end-to-end 검증
- 배포 환경 변수와 Vercel 연결

## 9. 관련 문서

- `docs/prd.md`: 제품 요구사항
- `docs/user-scenarios.md`: 사용자 시나리오
- `docs/wireframes.md`: 화면 구조와 반응형 기준
- `docs/firestore-model.md`: Firebase/Firestore 데이터 모델링 계획
- `docs/firebase-security.md`: Firebase 보안 모델 초안
- `docs/firebase-runtime.md`: Firebase 실연동/Emulator 실행 절차
- `docs/decisions.md`: 결정 이력
- `todo.md`: 구현 흐름과 ERD 요약
- `handoff.md`: 다음 작업자용 인수인계
