# Firebase Security Draft

이 문서는 MyLink의 Firebase 보안 모델 초안이다. 실제 Firebase Rules 작성 전까지 공유 기준으로 사용한다. 데이터 모델 세부 계획은 `docs/firestore-model.md`를 따른다.

## Core Principle

- Firebase Authentication의 `uid`를 사용자 데이터 소유권의 기준으로 삼는다.
- 개인 데이터는 인증된 사용자 본인 요청으로만 생성, 수정, 삭제되어야 하며, 실제 쓰기는 Next.js 서버 액션/API와 Admin SDK를 통해 처리한다.
- 공개 프로필에 필요한 최소 데이터만 읽기 가능하게 설계한다.
- Firestore 문서 일부 필드만 공개하는 방식에 의존하지 않는다. 비공개 계정 문서와 퍼블릭 뷰어 문서는 컬렉션 수준에서 분리한다.
- 클라이언트 직접 쓰기는 허용하지 않는다. 핸들 변경, 공개 프로필 편집, 링크/프로젝트/활동 CRUD, 클릭 수 증가, 계정 탈퇴 연쇄 삭제는 서버 API/Admin SDK에서 처리한다.

## Expected Data Ownership

### Users

- 경로: `users/{uid}`
- 문서 ID는 Firebase Auth `uid`와 일치시킨다.
- 이메일, provider, 온보딩 상태, 현재 username 등 비공개 계정 메타데이터를 둔다.
- 본인만 자신의 사용자 문서를 읽을 수 있다.
- 사용자 문서 생성/수정은 서버 API/Admin SDK에서만 처리한다.
- 공개 프로필 방문자는 `users/{uid}`를 읽을 수 없다.

### Handles

- 경로: `nameClaims/{name}`
- 핸들과 Google ID 후보가 공유하는 전역 예약 네임스페이스다.
- 핸들 생성/변경 시 `type=handle` claim과 `handles/{username}`이 함께 활성 상태여야 한다.
- Google 이메일 로컬 파트를 핸들 규칙에 맞게 정규화한 값은 `type=google` claim으로 예약한다.
- 타인의 `handle` 또는 `google` claim과 겹치는 핸들은 만들거나 변경할 수 없다.

### Handle Resolver

- 경로: `handles/{username}`
- 공개 URL `/{username}`을 `uid`로 해석하기 위한 전역 유일 인덱스다.
- `active`, `reserved`, `blocked` 상태를 둔다.
- 핸들 생성, 변경, 보류 전환은 서버 API/Admin SDK에서 처리한다.
- 계정 탈퇴 시 현재 핸들은 90일 `reserved` 상태로 전환한다.
- 클라이언트 직접 쓰기로 핸들 전역 유일성이나 보류 정책을 처리하지 않는다.

### Public Profiles

- 경로: `publicProfiles/{uid}`
- 방문자가 보는 실제 퍼블릭 뷰어의 루트 문서다.
- 이메일, 인증 정보, 통계, 비활성 항목은 포함하지 않는다.
- 공개 읽기는 `isPublic == true`인 문서와 해당 하위 공개 항목에만 허용한다.
- MVP에서 공개/비공개 UI를 열지 않더라도 `isPublic` 기본값을 `true`로 두거나 서버에서 공개 상태를 판정할 수 있어야 한다.

### Skills

- 경로: `publicProfiles/{uid}/skills/{skillId}`
- 소유자 요청으로 서버 API/Admin SDK만 생성, 수정, 삭제할 수 있다.
- 공개 프로필에서는 부모 `publicProfiles/{uid}`가 공개 상태일 때 읽을 수 있다.
- 스킬명, 카테고리, 정렬 순서 외의 비공개 데이터는 두지 않는다.

### Links

- 경로: `publicProfiles/{uid}/links/{linkId}`
- 링크 생성, 수정, 삭제는 인증된 세션의 `uid`를 서버에서 확인한 뒤 Admin SDK로 처리한다.
- 공개 프로필에서는 부모 프로필이 공개 상태이고 `isActive == true`인 링크만 읽기 대상으로 둔다.
- 링크 URL은 `http(s)`만 허용하고, favicon 표시는 `urlHostname`에서 파생한다.
- Google Favicon API 요청에는 전체 URL, path, query, fragment를 사용하지 않는다.
- 링크별 클릭 수는 링크 문서에 저장하지 않는다. 소유자 전용 `users/{uid}/linkStats/{linkId}` 문서에 저장하고, 공개 읽기를 허용하지 않는다.

### Projects

- 경로: `publicProfiles/{uid}/projects/{projectId}`
- 프로젝트 생성, 수정, 삭제는 인증된 세션의 `uid`를 서버에서 확인한 뒤 Admin SDK로 처리한다.
- 공개 프로필에서는 부모 프로필이 공개 상태이고 `isActive == true`인 프로젝트 카드만 읽기 대상으로 둔다.
- 프로젝트 문서는 Firestore 특성상 필드 단위로 공개를 제한할 수 없어 문서 전체가 공개 대상이 된다. github 스냅샷(stars·forks·topics·언어·설명 등)은 원래 공개된 GitHub 데이터이므로 함께 노출돼도 무방하며, 이메일·통계 등 비공개 데이터는 이 문서에 두지 않는다. 공개 읽기를 서버 경유로 처리해 응답 필드를 선택할지는 아래 Open Questions의 읽기 경로 결정에 따른다.
- 비활성 프로젝트와 프로젝트별 클릭 수는 본인만 읽을 수 있게 설계한다.
- 프로젝트별 클릭 수는 프로젝트 문서에 저장하지 않는다. 소유자 전용 `users/{uid}/projectStats/{projectId}` 문서에 저장하고, 공개 읽기를 허용하지 않는다.
- GitHub API로 조회한 repository 후보는 사용자가 선택해 저장한 프로젝트 문서만 Firestore에 남긴다.
- GitHub 원본 식별자(`githubRepoId`, owner, repository name)는 중복 import 방지와 동기화 판단에 필요한 범위에서만 저장한다.

### Activities

- 경로: `publicProfiles/{uid}/activities/{activityId}`
- 활동 생성, 수정, 삭제는 인증된 세션의 `uid`를 서버에서 확인한 뒤 Admin SDK로 처리한다.
- 공개 프로필에서는 부모 프로필이 공개 상태이고 `isActive == true`인 활동만 읽기 대상으로 둔다.
- 관련 URL은 `http(s)`만 허용한다.

### Click Events and Counts

- 클릭 수는 무제한 클라이언트 쓰기를 허용하지 않는다.
- 공개 방문자 클릭은 로그인 없이 허용하되, Next.js 서버 액션 또는 API Route에서 대상 링크/프로젝트, 부모 프로필 공개 상태, `isActive`, URL 유효성을 확인한 뒤 증가시킨다.
- 프로젝트 카드의 GitHub URL 또는 데모 URL 클릭은 `target`을 검증하고, 데모 URL이 없으면 증가시키지 않는다.
- MVP에서는 상세 클릭 이벤트 문서를 만들지 않고 소유자 전용 집계 카운트만 사용한다.
- 집계 카운트는 공개 문서가 아니라 `users/{uid}/linkStats`와 `users/{uid}/projectStats`에 저장한다.
- 상세 클릭 이벤트를 저장할 경우 개인정보 수집 범위를 최소화하고 1차 이후 별도 검토한다.

### Profile Images

- Storage 경로는 사용자별로 분리한다.
- 예시: `users/{uid}/profile/avatar`
- 본인만 자신의 이미지 경로에 업로드, 수정, 삭제할 수 있다.
- 공개 읽기가 필요한 이미지만 제한적으로 공개한다.
- 프로필 이미지 교체 시 서버가 이전 `photoStoragePath` 파일을 삭제하고, 계정 탈퇴 시 `users/{uid}/` prefix를 삭제한다.

## Open Questions

- 공개 뷰어 데이터 읽기 경로는 서버(Admin SDK) 경유로 결정했다. Firestore Rules의 공개 읽기는 방어선 및 향후 클라이언트 직접 조회 가능성을 위한 최소 정책으로 유지한다.
- Firebase Admin SDK는 세션 검증, 핸들 생성, 공개 뷰어 조회, 클릭 수 증가, GitHub import 후 저장, 계정 탈퇴 연쇄 삭제 같은 서버 전용 기능에 사용한다.
- Google Favicon API를 브라우저에서 직접 호출할지, 서버 프록시/캐시를 둘지 결정해야 한다.
- `isPublic` 필드는 MVP부터 저장한다. 공개/비공개 전환 UI는 1차 이후로 미룰 수 있지만, 서버 조회와 Rules 판단에는 필드를 사용한다.
