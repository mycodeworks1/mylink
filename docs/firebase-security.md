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

### Click Events and Counts

- 클릭 수는 무제한 클라이언트 쓰기를 허용하지 않는다.
- 가능하면 Next.js 서버 액션 또는 API Route를 통해 검증 후 증가시킨다.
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
