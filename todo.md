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
    NextApp --> Dashboard[Private Dashboard]
    NextApp --> ApiLayer[Server Actions or API Routes]

    ApiLayer --> FirebaseAuth[Firebase Authentication]
    ApiLayer --> Firestore[Cloud Firestore]
    ApiLayer --> Storage[Firebase Storage]

    FirebaseAuth --> UserSession[Authenticated User Session]
    Firestore --> UserProfile[User Profile Data]
    Firestore --> UserLinks[User Link Data]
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
    SessionGuard --> Dashboard[Private link management dashboard]
    Dashboard --> LinkCreate[Create link]
    Dashboard --> LinkRead[Read links]
    Dashboard --> LinkUpdate[Update link]
    Dashboard --> LinkDelete[Delete link]

    LinkCRUD --> PublicLinks[Show links on profile page]
    PublicLinks --> ClickTracking[Track link clicks]
    ClickTracking --> ClickCount[Save click count in Firestore]

    PublicProfile --> ResponsiveUI[Responsive UI polish]
    PublicLinks --> ResponsiveUI
    ClickCount --> StatsView[Display basic statistics]

    ResponsiveUI --> Deploy[Deploy to Vercel]
    StatsView --> Deploy
```

## Tool Responsibilities

```mermaid
flowchart LR
    subgraph NextJS[Next.js]
        AppRouter[App routing]
        UI[Profile and dashboard UI]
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
    Step4 --> Step5[5. Build private dashboard]
    Step5 --> Step6[6. Implement profile editing]
    Step6 --> Step7[7. Implement profile image upload]
    Step7 --> Step8[8. Implement link CRUD]
    Step8 --> Step9[9. Build public profile page]
    Step9 --> Step10[10. Add click tracking]
    Step10 --> Step11[11. Add basic statistics view]
    Step11 --> Step12[12. Configure Vercel environment variables]
    Step12 --> Step13[13. Deploy preview and production]
```

## Initial Data Model Draft

```mermaid
erDiagram
    USERS {
        string uid PK
        string email
        string displayName
        string bio
        string photoURL
        datetime createdAt
        datetime updatedAt
    }

    LINKS {
        string id PK
        string userId FK
        string title
        string url
        string description
        number sortOrder
        number clickCount
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    CLICK_EVENTS {
        string id PK
        string userId FK
        string linkId FK
        datetime clickedAt
        string referrer
    }

    USERS ||--o{ LINKS : owns
    LINKS ||--o{ CLICK_EVENTS : receives
```

## Notes

- Firebase Authentication의 `uid`를 기준으로 사용자별 데이터를 분리한다.
- Firestore Security Rules에서 `request.auth.uid`와 문서의 `userId`가 일치하는지 검증한다.
- 공개 프로필 페이지는 읽기 전용으로 열고, 수정 기능은 로그인 후 대시보드에서만 제공한다.
- 클릭 수 카운트는 링크 이동 직전에 서버 액션 또는 API Route를 통해 증가시킨다.
- Vercel에는 Firebase 관련 환경 변수를 저장하고, Git push 기반 preview deployment를 활용한다.
