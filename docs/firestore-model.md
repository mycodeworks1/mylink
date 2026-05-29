# MyLink Firestore Data Model Plan

이 문서는 MyLink의 Firebase Authentication, Cloud Firestore, Firebase Storage 데이터 모델링 계획을 정의한다. 제품 요구사항은 `docs/prd.md`, 사용자 흐름은 `docs/user-scenarios.md`, 화면 구조는 `docs/wireframes.md`, 보안 원칙은 `docs/firebase-security.md`를 기준으로 한다.

## 1. 모델링 원칙

- 소유권 기준은 Firebase Auth `uid`다.
- 공개 프로필은 방문자가 보는 실제 퍼블릭 뷰어 화면이며, MyPage와 데이터 접근 권한을 분리한다.
- Firestore는 필드 단위 공개 필터링에 의존하지 않는다. 공개 가능한 데이터와 비공개 계정 데이터는 문서 또는 컬렉션 수준에서 분리한다.
- 공개 방문자는 인증 없이 공개 데이터만 읽을 수 있다.
- 생성, 수정, 삭제는 인증된 소유자 세션을 검증한 서버 처리(Admin SDK)만 수행한다. 클라이언트 Firestore 직접 쓰기는 허용하지 않는다.
- 클릭 수 증가는 클라이언트 직접 쓰기가 아니라 서버 리다이렉트/API 경로에서 검증 후 원자적으로 처리한다.
- Google Favicon API는 링크 URL의 정규화된 hostname에서 파생해 사용한다. 전체 URL, path, query, fragment는 favicon 요청에 포함하지 않는다.

## 2. 컬렉션 개요

```text
users/{uid}
nameClaims/{name}
handles/{username}
publicProfiles/{uid}
publicProfiles/{uid}/skills/{skillId}
publicProfiles/{uid}/links/{linkId}
publicProfiles/{uid}/projects/{projectId}
publicProfiles/{uid}/activities/{activityId}
users/{uid}/linkStats/{linkId}
users/{uid}/projectStats/{projectId}
users/{uid}/stats/summary
users/{uid}/clickEvents/{eventId}        (추후)
handleReservations/{username}           (선택)
```

### 2.1 `users/{uid}`

비공개 계정 및 소유자 메타데이터 문서다. 공개 읽기를 허용하지 않는다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `uid` | string | Firebase Auth uid |
| `email` | string | Google 계정 이메일, 공개 금지 |
| `provider` | string | `google` |
| `username` | string | 현재 공개 핸들 |
| `displayName` | string | Google 초기값 또는 사용자 입력값 |
| `photoURL` | string | Google 초기값 또는 Storage 공개 이미지 URL |
| `photoStoragePath` | string/null | 직접 업로드한 프로필 이미지 Storage path, 교체/삭제 정리용 |
| `isOnboarded` | boolean | 핸들 생성 완료 여부 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |
| `deletedAt` | timestamp/null | 탈퇴 처리 기록이 필요할 때 사용 |

### 2.2 `nameClaims/{name}`

핸들과 Google ID 후보가 공유하는 전역 예약 네임스페이스다. 사용자가 새 핸들을 만들거나 변경할 때, 같은 이름이 타인의 핸들이거나 Google ID 후보로 이미 예약되어 있으면 사용할 수 없다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `name` | string | 문서 ID와 동일한 정규화 이름 |
| `uid` | string/null | 활성 claim의 소유자 uid |
| `type` | string | `handle`, `google` |
| `status` | string | `active`, `reserved` |
| `reservedUntil` | timestamp/null | 보류 해제 예정 시각 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

규칙:

- `handle` claim은 `handles/{username}`과 함께 생성되어야 한다.
- `google` claim은 Google 이메일 로컬 파트를 핸들 규칙에 맞게 정규화한 값이다.
- 핸들 변경 시 기존 `handle` claim은 즉시 삭제하지 않고 `reserved`로 전환한다.
- 탈퇴 시 Google ID claim은 삭제하고, 기존 핸들 claim은 보류 상태로 전환한다.

### 2.3 `handles/{username}`

공개 URL `/{username}`을 `uid`로 해석하기 위한 전역 유일 인덱스다. 핸들 생성, 변경, 탈퇴 처리는 Admin SDK 또는 트랜잭션 기반 서버 처리로 제한한다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `username` | string | 문서 ID와 동일한 핸들 |
| `uid` | string/null | 활성 핸들의 소유자 uid |
| `status` | string | `active`, `reserved`, `blocked` |
| `reservedUntil` | timestamp/null | 보류 해제 예정 시각 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

규칙:

- `active` 핸들만 퍼블릭 뷰어 조회에 사용한다.
- 예약어(`api`, `admin`, `login`, `dashboard`, `mypage`, `r`, `_next` 등)는 `blocked`로 관리하거나 서버 검증에서 차단한다.
- 핸들 변경 또는 탈퇴 시 기존 핸들은 즉시 삭제하지 않고 `reserved`로 전환한다.

### 2.4 `publicProfiles/{uid}`

방문자가 보는 퍼블릭 뷰어의 프로필 루트 문서다. 이메일, 인증 정보, 통계 등 비공개 데이터는 포함하지 않는다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `uid` | string | 소유자 uid |
| `username` | string | 현재 공개 핸들 |
| `displayName` | string | 공개 이름 |
| `bio` | string | 소개글 |
| `photoURL` | string | 공개 프로필 이미지 URL |
| `isPublic` | boolean | 1차 출시 공개/비공개 전환용, MVP 기본값은 `true` |
| `ogTitle` | string | OG title 생성용 캐시 또는 파생값 |
| `ogDescription` | string | OG description 생성용 캐시 또는 파생값 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

### 2.5 `publicProfiles/{uid}/skills/{skillId}`

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `label` | string | 스킬명 |
| `category` | string/null | 1차 출시 분류용 |
| `sortOrder` | number | 1차 출시 정렬용, MVP 기본값 사용 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

### 2.6 `publicProfiles/{uid}/links/{linkId}`

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `title` | string | 링크 제목 |
| `url` | string | 이동 대상 URL, `http(s)`만 허용 |
| `urlHostname` | string | favicon과 표시용 정규화 hostname |
| `description` | string | 링크 설명 |
| `isActive` | boolean | 공개 노출 여부 |
| `sortOrder` | number | 1차 출시 정렬용, MVP 기본값 사용 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

링크 아이콘:

- 렌더링 시 `urlHostname`으로 Google Favicon API URL을 파생한다.
- 권장 URL 형식: `https://www.google.com/s2/favicons?domain={urlHostname}&sz=64`
- favicon URL은 Firestore에 저장하지 않는다. API 장애나 아이콘 없음은 기본 외부 링크 아이콘으로 대체한다.
- favicon 로딩은 클릭 수로 집계하지 않는다.

### 2.7 `publicProfiles/{uid}/projects/{projectId}`

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `source` | string | `github` |
| `githubRepoId` | string | GitHub repo id |
| `githubOwner` | string | GitHub owner |
| `githubRepoName` | string | GitHub repository name |
| `githubFullName` | string | `owner/repo` |
| `githubUrl` | string | 원본 repository URL |
| `githubDescription` | string/null | 가져온 설명 스냅샷 |
| `githubLanguage` | string/null | 가져온 primary language |
| `githubStars` | number | 가져온 stars |
| `githubForks` | number | 가져온 forks |
| `githubTopics` | string[] | 가져온 topics |
| `githubHomepage` | string/null | 가져온 homepage, 데모 URL 초깃값으로만 사용 |
| `title` | string | 사용자 편집 제목 |
| `summary` | string | 사용자 편집 요약 |
| `description` | string | 사용자 편집 설명 |
| `techStack` | string[] | 사용자 편집 기술 스택 |
| `demoUrl` | string/null | 사용자가 확인 후 저장한 데모/배포 URL |
| `isActive` | boolean | 공개 노출 여부 |
| `isFeatured` | boolean | 1차 출시 대표 프로젝트용, MVP 기본값 `false` |
| `sortOrder` | number | 1차 출시 정렬용, MVP 기본값 사용 |
| `importedAt` | timestamp | 최초 import 시각 |
| `lastSyncedAt` | timestamp/null | 자동 동기화 도입 전까지 null 가능 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

규칙:

- GitHub API 후보 전체를 저장하지 않고, 사용자가 선택한 repository만 프로젝트 문서로 저장한다.
- `githubOwner + githubRepoName` 또는 `githubRepoId` 기준으로 사용자별 중복 저장을 막는다.
- `githubHomepage`는 `demoUrl` 초깃값으로만 사용하고, 사용자가 확인해 저장해야 공개 프로필에 노출된다.
- 프로젝트 클릭 수는 `target=github|demo`을 구분해 이동 대상만 선택하고, 카운트는 소유자 전용 `projectStats` 문서의 단일 `clickCount`만 증가시킨다.

### 2.8 `publicProfiles/{uid}/activities/{activityId}`

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `title` | string | 활동/단체명 |
| `role` | string | 역할 |
| `startDate` | string/timestamp | 시작일 |
| `endDate` | string/timestamp/null | 종료일 |
| `description` | string | 설명 |
| `url` | string/null | 관련 URL |
| `urlHostname` | string/null | 관련 URL 표시용 hostname |
| `isActive` | boolean | 공개 노출 여부 |
| `sortOrder` | number | 1차 출시 정렬용, MVP 기본값 사용 |
| `createdAt` | timestamp | 생성 시각 |
| `updatedAt` | timestamp | 수정 시각 |

### 2.9 `users/{uid}/linkStats/{linkId}`

소유자 전용 링크 통계 문서다. 공개 읽기를 허용하지 않는다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `linkId` | string | 링크 문서 ID |
| `clickCount` | number | 서버에서만 증가하는 링크 클릭 수 |
| `updatedAt` | timestamp | 마지막 집계 시각 |

### 2.10 `users/{uid}/projectStats/{projectId}`

소유자 전용 프로젝트 통계 문서다. 공개 읽기를 허용하지 않는다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `projectId` | string | 프로젝트 문서 ID |
| `clickCount` | number | GitHub/데모 구분 없는 단일 프로젝트 클릭 수 |
| `updatedAt` | timestamp | 마지막 집계 시각 |

### 2.11 `users/{uid}/stats/summary`

1차 출시 통계 화면의 요약 문서다. 공개 읽기를 허용하지 않는다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `linkClickCount` | number | 전체 링크 클릭 수 |
| `projectClickCount` | number | 전체 프로젝트 클릭 수 |
| `totalClickCount` | number | 전체 클릭 수 |
| `updatedAt` | timestamp | 마지막 집계 시각 |

MVP에서는 `linkStats`와 `projectStats`의 집계 카운트만 필수다. 요약 문서는 1차 출시 통계 화면을 구현할 때 추가할 수 있다.

### 2.12 `users/{uid}/clickEvents/{eventId}` (추후)

MVP에서는 생성하지 않는다. 고급 통계가 필요해질 때 개인정보 최소 수집 원칙으로 검토한다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `targetType` | string | `link` 또는 `project` |
| `targetId` | string | 링크/프로젝트 ID |
| `projectTarget` | string/null | `github` 또는 `demo` |
| `clickedAt` | timestamp | 클릭 시각 |
| `referrer` | string/null | 필요 시 최소화해 저장 |

## 3. 퍼블릭 뷰어 조회 흐름

1. 방문자가 `/{username}`에 접근한다.
2. 서버는 `handles/{username}`을 조회한다.
3. `status != active`이거나 `uid`가 없으면 404를 반환한다.
4. 서버는 `publicProfiles/{uid}`를 조회한다.
5. `isPublic == false`이면 공개 데이터를 노출하지 않는다.
6. 서버는 활성 스킬, 링크, 프로젝트, 활동을 정렬 기준으로 조회한다.
7. 링크 favicon은 각 링크의 `urlHostname`에서 Google Favicon API URL을 파생해 표시한다.

## 4. MyPage 쓰기 흐름

- MyPage 접근은 Firebase Auth 인증과 서버 세션 쿠키가 필요하다.
- 서버 액션/API Route에서 세션 쿠키를 Admin SDK로 검증해 `uid`를 얻는다.
- 소유자 `uid`와 요청 대상 경로의 `uid`가 일치할 때만 생성/수정/삭제를 수행한다.
- 핸들 생성/변경은 `nameClaims/{name}`와 `handles/{username}` 전역 유일성을 함께 확인한다.
- 계정 탈퇴는 서버에서 `users/{uid}`, `publicProfiles/{uid}` 하위 문서, 통계, Storage 파일, Auth 사용자를 연쇄 삭제하고 기존 핸들을 90일 `reserved`로 전환한다.

## 5. 클릭 카운트 흐름

### 링크 클릭

1. 방문자가 공개 링크를 선택한다.
2. 브라우저는 `/r/{linkId}?profile={username}` 서버 리다이렉트 경로로 이동한다.
3. 서버는 `handles/{username}`으로 소유자 `uid`를 확정한 뒤 링크 문서, 부모 프로필 공개 상태, `isActive`, URL 유효성을 확인한다.
4. 유효하면 `users/{uid}/linkStats/{linkId}.clickCount`를 `FieldValue.increment(1)`로 증가시킨다.
5. 대상 URL로 리다이렉트한다.

### 프로젝트 클릭

1. 방문자가 프로젝트 카드의 GitHub 또는 Demo CTA를 선택한다.
2. 브라우저는 `/r/project-{projectId}?profile={username}&target=github|demo`로 이동한다.
3. 서버는 `handles/{username}`으로 소유자 `uid`를 확정한 뒤 프로젝트 문서, 부모 프로필 공개 상태, `isActive`, `target`, 대상 URL 유효성을 확인한다.
4. `target=demo`인데 `demoUrl`이 없으면 카운트를 증가시키지 않는다.
5. 유효하면 `users/{uid}/projectStats/{projectId}.clickCount`를 1 증가시키고 대상 URL로 리다이렉트한다.

## 6. 권장 인덱스

하위 컬렉션 쿼리를 기준으로 구현한다. 실제 Firestore index 파일은 구현 중 쿼리 형태가 확정되면 생성한다.

- `publicProfiles/{uid}/skills`: `sortOrder ASC`, `createdAt ASC`
- `publicProfiles/{uid}/links`: `isActive ASC`, `sortOrder ASC`, `createdAt ASC`
- `publicProfiles/{uid}/projects`: `isActive ASC`, `isFeatured DESC`, `sortOrder ASC`, `createdAt DESC`
- `publicProfiles/{uid}/activities`: `isActive ASC`, `sortOrder ASC`, `startDate DESC`
- `publicProfiles/{uid}/projects`: `githubRepoId ASC` 또는 `githubFullName ASC` 중복 확인용

## 7. Storage 계획

```text
users/{uid}/profile/avatar/{fileName}
```

- 업로드는 본인만 가능하다.
- 공개 프로필 이미지로 쓰는 파일만 공개 읽기 또는 signed/public URL 정책을 적용한다.
- 이미지 형식과 5MB 용량 제한은 Storage Rules와 클라이언트 업로드 검증에서 함께 적용한다.
- 직접 업로드한 이미지의 Storage path는 `users/{uid}.photoStoragePath`에 저장해 교체 시 이전 파일을 삭제한다.

## 8. 아직 구현 시 확정할 항목

- 공개 뷰어 데이터 읽기 경로는 서버(Admin SDK) 경유로 확정했다. Firestore Rules의 공개 읽기 정책은 방어선과 향후 확장 가능성으로 유지하되, 현재 화면은 서버 렌더링 결과를 사용한다.
- `publicProfiles/{uid}` 하위 컬렉션을 기본안으로 두되, 실제 쿼리/Rules 테스트에서 제약이 확인되면 top-level 컬렉션과 `userId` 필드 방식으로 전환할지 검증한다.
- `isPublic`은 MVP부터 저장한다. 공개/비공개 전환 UI는 별도 출시 범위로 둘 수 있다.
- `users/{uid}/stats/summary`를 MVP 클릭 카운트와 함께 유지할지, 1차 출시 통계 화면에서 추가할지 결정.
- Google Favicon API를 브라우저에서 직접 호출할지, 서버 프록시/캐시를 둘지 결정.
- Firestore/Storage Emulator Rules 테스트는 `tests/rules/*`와 `npm run test:rules`로 관리한다.
