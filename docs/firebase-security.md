# Firebase Security Draft

이 문서는 MyLink의 Firebase 보안 모델 초안이다. 실제 Firebase Rules 작성 전까지 Codex와 Claude가 공유하는 기준으로 사용한다.

## Core Principle

- Firebase Authentication의 `uid`를 사용자 데이터 소유권의 기준으로 삼는다.
- 개인 데이터는 인증된 사용자 본인만 생성, 수정, 삭제할 수 있어야 한다.
- 공개 프로필에 필요한 최소 데이터만 읽기 가능하게 설계한다.

## Expected Data Ownership

### Users

- 문서 ID는 가능하면 Firebase Auth `uid`와 일치시킨다.
- 본인만 자신의 프로필 문서를 수정할 수 있다.
- 공개 프로필에서 필요한 필드만 공개 읽기 대상으로 둔다.

### Links

- 각 링크 문서는 `userId` 필드를 가진다.
- `userId`는 Firebase Auth `uid`와 일치해야 한다.
- 링크 생성, 수정, 삭제는 `request.auth.uid == resource.data.userId` 또는 생성 데이터의 `userId`와 일치할 때만 허용한다.
- 공개 프로필에서는 `isActive == true`인 링크만 읽기 대상으로 둔다.

### Projects

- 각 프로젝트 문서는 `userId` 필드를 가진다.
- `userId`는 Firebase Auth `uid`와 일치해야 한다.
- 프로젝트 생성, 수정, 삭제는 `request.auth.uid == resource.data.userId` 또는 생성 데이터의 `userId`와 일치할 때만 허용한다.
- 공개 프로필에서는 `isActive == true`인 프로젝트 카드만 읽기 대상으로 둔다.
- 공개 읽기 대상 필드는 제목, 요약, 설명, 기술 스택, GitHub URL, 데모 URL, 정렬 순서, 대표 프로젝트 여부로 제한한다.
- 비활성 프로젝트와 프로젝트별 클릭 수는 본인만 읽을 수 있게 설계한다.
- GitHub API로 조회한 repository 후보는 사용자가 선택해 저장한 프로젝트 문서만 Firestore에 남긴다.
- GitHub 원본 식별자(`githubRepoId`, owner, repository name)는 중복 import 방지와 동기화 판단에 필요한 범위에서만 저장한다.

### Click Events and Counts

- 클릭 수는 무제한 클라이언트 쓰기를 허용하지 않는다.
- 공개 방문자 클릭은 로그인 없이 허용하되, Next.js 서버 액션 또는 API Route에서 대상 링크가 존재하고 공개 상태인지 확인한 뒤 증가시킨다.
- 프로젝트 카드의 GitHub URL 또는 데모 URL 클릭도 서버 액션 또는 API Route에서 공개 프로젝트 상태를 확인한 뒤 증가시킨다.
- 상세 클릭 이벤트를 저장할 경우 개인정보 수집 범위를 최소화한다.

### Profile Images

- Storage 경로는 사용자별로 분리한다.
- 예시: `users/{uid}/profile/avatar`
- 본인만 자신의 이미지 경로에 업로드, 수정, 삭제할 수 있다.
- 공개 읽기가 필요한 이미지만 제한적으로 공개한다.

## Open Questions

- 공개 프로필 URL을 `uid` 기반으로 할지, 별도 `username` 기반으로 할지 결정해야 한다.
- 클릭 이벤트를 집계 카운트만 저장할지, 이벤트 로그도 저장할지 결정해야 한다.
- Firebase Admin SDK를 사용할 서버 전용 기능 범위를 결정해야 한다.
- GitHub API를 비인증 공개 조회로 시작할지, GitHub OAuth를 추가할지 결정해야 한다. MVP는 공개 repository 조회를 우선한다.
