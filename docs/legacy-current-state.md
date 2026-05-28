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

현재 화면은 Firebase 실연동 전 mock 기반 프로토타입이다.

- `/`: Google social login only 전제의 로그인/진입 화면
- `/onboarding`: 핸들 생성 온보딩 화면
- `/mypage`: 소유자 전용 관리 화면 mock
- `/{username}`: 방문자용 퍼블릭 뷰어 mock
- `/r/{id}`: 링크/프로젝트 클릭 리다이렉트 검증 상태 화면 mock
- `/_not-found`: 없는 핸들/비공개/삭제 상태용 404 화면

주요 파일:

- `app/layout.tsx`
- `app/page.tsx`
- `app/onboarding/page.tsx`
- `app/mypage/page.tsx`
- `app/[username]/page.tsx`
- `app/r/[id]/page.tsx`
- `app/not-found.tsx`
- `components/profile-view.tsx`
- `components/brand-lockup.tsx`
- `components/ui/*`
- `app/globals.css`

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
- `git diff --check` 통과
- 민감정보 스캔에서 실제 키/토큰은 발견되지 않음

참고:

- 샌드박스 환경에서는 Turbopack/PostCSS가 프로세스/포트 바인딩 제한으로 실패할 수 있다.
- 권한 상승 또는 일반 로컬 환경에서는 `npm run build`가 통과했다.
- `npm install --package-lock-only` 중 일부 패키지의 Node 엔진 경고가 있었다. 현재 Node `24.14.1`에서 lint/build는 통과했지만, 해당 패키지는 `^24.15.0` 이상을 요구했다.

## 8. 아직 남은 작업

- Firebase 프로젝트 생성 및 환경 변수 확보
- Firebase client/Admin SDK 초기화
- Google social login 실제 구현
- 핸들 생성, 예약어, 중복 검증, 보류 정책 서버 처리
- Firestore CRUD 구현
- Firestore Security Rules 작성
- Firebase Emulator 기반 보안 테스트
- GitHub API 서버 PAT 기반 repository 후보 조회
- 프로젝트 선택 저장 및 사용자 편집값 반영
- 링크 CRUD와 favicon 미리보기 실제 입력 흐름
- 링크/프로젝트 클릭 카운트 서버 리다이렉트
- Firebase Storage 프로필 이미지 업로드
- 배포 환경 변수와 Vercel 연결

## 9. 관련 문서

- `docs/prd.md`: 제품 요구사항
- `docs/user-scenarios.md`: 사용자 시나리오
- `docs/wireframes.md`: 화면 구조와 반응형 기준
- `docs/firestore-model.md`: Firebase/Firestore 데이터 모델링 계획
- `docs/firebase-security.md`: Firebase 보안 모델 초안
- `docs/decisions.md`: 결정 이력
- `todo.md`: 구현 흐름과 ERD 요약
- `handoff.md`: 다음 작업자용 인수인계
