# MyLink Todo and Implementation Flow

## Confirmed Stack

- Next.js: UI, routing, server-side logic, API endpoints
- Firebase: authentication, database, profile image storage, per-user data isolation
- Vercel: hosting, preview deployment, production deployment, environment variables

## Overall Architecture

```mermaid
flowchart TD
    User[User] --> Browser[Browser]
    Browser --> NextApp[Next.js App on Vercel]

    NextApp --> ProfilePage[Profile Page]
    NextApp --> Dashboard[Private MyPage]
    NextApp --> ApiLayer[Server Actions or API Routes]

    ApiLayer --> FirebaseAuth[Firebase Authentication]
    ApiLayer --> Firestore[Cloud Firestore]
    ApiLayer --> Storage[Firebase Storage]

    FirebaseAuth --> UserSession[Authenticated User Session]
    Firestore --> UserProfile[User Profile Data]
    Firestore --> UserLinks[User Link Data]
    Firestore --> UserProjects[User Project Portfolio Data]
    Firestore --> ClickStats[Click Count Data]
    Storage --> ProfileImage[Profile Images]

    Vercel[Vercel] --> NextApp
    GitHub[Git Repository] --> Vercel
```

## Feature Implementation Flow

```mermaid
flowchart TD
    Start[Start MyLink Implementation] --> Setup[Set up Next.js project]

    Setup --> FirebaseSetup[Connect Firebase project]
    FirebaseSetup --> Auth[Implement Firebase Authentication]
    FirebaseSetup --> FirestoreSchema[Design Firestore collections]
    FirebaseSetup --> StorageSetup[Configure Firebase Storage]

    Auth --> Signup[Sign up]
    Auth --> Login[Login]
    Auth --> SessionGuard[Protect private routes]

    FirestoreSchema --> ProfileCRUD[Profile data create and update]
    StorageSetup --> ImageUpload[Profile image upload]
    ProfileCRUD --> PublicProfile[Public responsive profile page]
    ImageUpload --> PublicProfile

    FirestoreSchema --> LinkCRUD[Link CRUD]
    FirestoreSchema --> ProjectCRUD[Project portfolio CRUD]
    ProjectCRUD --> GitHubImport[Fetch GitHub repository candidates]
    SessionGuard --> Dashboard[Private MyPage]
    Dashboard --> LinkCreate[Create link]
    Dashboard --> LinkRead[Read links]
    Dashboard --> LinkUpdate[Update link]
    Dashboard --> LinkDelete[Delete link]
    Dashboard --> ProjectCreate[Create project card]
    Dashboard --> ProjectImport[Select GitHub repositories]
    Dashboard --> ProjectRead[Read project cards]
    Dashboard --> ProjectUpdate[Update project card]
    Dashboard --> ProjectDelete[Delete project card]

    LinkCRUD --> PublicLinks[Show links on profile page]
    ProjectCRUD --> PublicProjects[Show project cards on profile page]
    PublicLinks --> ClickTracking[Track link clicks]
    PublicProjects --> ClickTracking
    ClickTracking --> ClickCount[Save click count in Firestore]

    PublicProfile --> ResponsiveUI[Responsive UI polish]
    PublicLinks --> ResponsiveUI
    PublicProjects --> ResponsiveUI
    ClickCount --> StatsView[Display basic statistics]

    ResponsiveUI --> Deploy[Deploy to Vercel]
    StatsView --> Deploy
```

## Tool Responsibilities

```mermaid
flowchart LR
    subgraph NextJS[Next.js]
        AppRouter[App routing]
        UI[Profile and MyPage UI]
        ServerLogic[Server Actions or API Routes]
        Responsive[Responsive layout]
    end

    subgraph Firebase[Firebase]
        AuthProvider[Authentication]
        DB[Cloud Firestore]
        FileStorage[Storage]
        Rules[Security Rules]
    end

    subgraph Vercel[Vercel]
        Hosting[Hosting]
        Env[Environment Variables]
        Preview[Preview Deployments]
        Production[Production Deployment]
    end

    UI --> AuthProvider
    ServerLogic --> DB
    ServerLogic --> FileStorage
    AuthProvider --> Rules
    DB --> Rules
    FileStorage --> Rules
    AppRouter --> Hosting
    Env --> ServerLogic
    Preview --> Production
```

## Suggested Build Order

```mermaid
flowchart TD
    Step1[1. Initialize Next.js project] --> Step2[2. Add Firebase client and admin configuration]
    Step2 --> Step3[3. Implement sign up and login]
    Step3 --> Step4[4. Define Firestore data model and security rules]
    Step4 --> Step5[5. Build private MyPage]
    Step5 --> Step6[6. Implement profile editing]
    Step6 --> Step7[7. Implement profile image upload]
    Step7 --> Step8[8. Implement link CRUD]
    Step8 --> Step9[9. Implement GitHub repository import and project portfolio CRUD]
    Step9 --> Step10[10. Build public profile page]
    Step10 --> Step11[11. Add link and project click tracking]
    Step11 --> Step12[12. Add basic statistics view]
    Step12 --> Step13[13. Configure Vercel environment variables]
    Step13 --> Step14[14. Deploy preview and production]
```

## Initial Data Model Draft

세부 계획은 `docs/firestore-model.md`를 기준으로 한다. 아래 ERD는 구현 흐름을 빠르게 이해하기 위한 요약이다.

```mermaid
erDiagram
    USERS {
        string uid PK
        string email
        string provider
        string username
        string displayName
        string photoURL
        boolean isOnboarded
        datetime createdAt
        datetime updatedAt
    }

    HANDLES {
        string username PK
        string uid FK
        string status
        datetime reservedUntil
        datetime createdAt
        datetime updatedAt
    }

    PUBLIC_PROFILES {
        string uid PK
        string username
        string displayName
        string bio
        string photoURL
        boolean isPublic
        string ogTitle
        string ogDescription
        datetime createdAt
        datetime updatedAt
    }

    SKILLS {
        string id PK
        string profileUid FK
        string label
        string category
        number sortOrder
        datetime createdAt
        datetime updatedAt
    }

    LINKS {
        string id PK
        string profileUid FK
        string title
        string url
        string urlHostname
        string description
        number sortOrder
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    PROJECTS {
        string id PK
        string profileUid FK
        string source
        string githubRepoId
        string githubOwner
        string githubRepoName
        string githubFullName
        string title
        string summary
        string description
        string[] techStack
        string githubUrl
        string demoUrl
        string githubDescription
        string githubLanguage
        number githubStars
        number githubForks
        string[] githubTopics
        string githubHomepage
        number sortOrder
        boolean isFeatured
        boolean isActive
        datetime importedAt
        datetime lastSyncedAt
        datetime createdAt
        datetime updatedAt
    }

    ACTIVITIES {
        string id PK
        string profileUid FK
        string title
        string role
        datetime startDate
        datetime endDate
        string description
        string url
        string urlHostname
        number sortOrder
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    LINK_STATS {
        string linkId PK
        string userId FK
        number clickCount
        datetime updatedAt
    }

    PROJECT_STATS {
        string projectId PK
        string userId FK
        number clickCount
        datetime updatedAt
    }

    CLICK_EVENTS {
        string id PK
        string userId FK
        string targetId
        string targetType
        string projectTarget
        datetime clickedAt
        string referrer
    }

    USERS ||--o| PUBLIC_PROFILES : publishes
    USERS ||--o{ HANDLES : reserves
    HANDLES }o--|| PUBLIC_PROFILES : resolves_to
    PUBLIC_PROFILES ||--o{ SKILLS : contains
    PUBLIC_PROFILES ||--o{ LINKS : contains
    PUBLIC_PROFILES ||--o{ PROJECTS : contains
    PUBLIC_PROFILES ||--o{ ACTIVITIES : contains
    USERS ||--o{ LINK_STATS : owns
    USERS ||--o{ PROJECT_STATS : owns
```

## Notes

- Firebase Authentication의 `uid`를 기준으로 사용자별 데이터를 분리한다.
- Firestore Security Rules에서 `request.auth.uid`와 경로의 `{uid}`가 일치하는지 검증한다.
- 비공개 계정 데이터는 `users/{uid}`, 방문자용 공개 데이터는 `publicProfiles/{uid}` 및 하위 컬렉션으로 분리한다.
- 공개 프로필 URL은 `handles/{username}`을 조회해 `uid`를 얻은 뒤 퍼블릭 뷰어 데이터를 읽는다.
- 공개 프로필 페이지는 방문자용 읽기 전용 화면으로 열고, 수정 기능은 로그인 후 MyPage에서만 제공한다.
- 링크 favicon은 `urlHostname`에서 Google Favicon API URL을 파생해 표시하고, favicon URL 자체는 저장하지 않는다.
- 프로젝트 포트폴리오 카드는 GitHub API로 공개 repository 후보를 가져오되, 사용자가 선택한 repository만 저장하고 공개한다.
- GitHub에서 가져온 정보는 기본값으로 사용하고, MyPage에서 프로젝트 제목, 요약, 설명, 기술 스택, 데모 URL, 공개 여부를 편집할 수 있게 한다.
- 프로젝트는 GitHub 공개 repository 기반으로만 추가하며, MVP에서는 GitHub에 없는 프로젝트를 직접 추가하지 않는다.
- MVP에서는 GitHub OAuth/private repository 연동 없이 공개 repository 조회 기반으로 시작한다.
- 클릭 수 카운트는 링크, 프로젝트 GitHub URL, 프로젝트 데모 URL 이동 직전에 서버 액션 또는 API Route를 통해 소유자 전용 통계 문서에 증가시킨다.
- `CLICK_EVENTS` 상세 이벤트 로그는 MVP에서 만들지 않고, 1차 이후 고급 통계가 필요할 때 재검토한다.
- Vercel에는 Firebase 관련 환경 변수를 저장하고, Git push 기반 preview deployment를 활용한다.
