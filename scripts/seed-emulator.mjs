import { existsSync, readFileSync } from "node:fs";

import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

function loadEnvFile(path) {
  if (!existsSync(path)) {
    return;
  }
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }
    const [key, ...valueParts] = trimmed.split("=");
    process.env[key] ??= valueParts.join("=").replace(/^["']|["']$/g, "");
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "mylink-366e7";

process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099";
process.env.FIREBASE_STORAGE_EMULATOR_HOST ??= "127.0.0.1:9199";

if (getApps().length === 0) {
  initializeApp({
    projectId,
    storageBucket:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || `${projectId}.appspot.com`,
  });
}

const db = getFirestore();
const auth = getAuth();
const uid = "demo-owner";
const username = "yoocheolmin";
const now = FieldValue.serverTimestamp();

const profileRef = db.collection("publicProfiles").doc(uid);

try {
  await auth.getUser(uid);
} catch {
  await auth.createUser({
    uid,
    email: "owner@example.com",
    displayName: "유철민",
    photoURL: "https://avatars.githubusercontent.com/u/9919?v=4",
  });
}

await db.collection("users").doc(uid).set(
  {
    uid,
    email: "owner@example.com",
    provider: "google",
    username,
    displayName: "유철민",
    photoURL: "https://avatars.githubusercontent.com/u/9919?v=4",
    isOnboarded: true,
    createdAt: now,
    updatedAt: now,
  },
  { merge: true },
);

await db.collection("handles").doc(username).set(
  {
    username,
    uid,
    status: "active",
    reservedUntil: null,
    createdAt: now,
    updatedAt: now,
  },
  { merge: true },
);

await profileRef.set(
  {
    uid,
    username,
    displayName: "유철민",
    role: "Frontend Engineer",
    bio: "제품의 문제를 구조화하고, 빠르게 검증 가능한 웹 경험으로 옮기는 개발자입니다.",
    photoURL: "https://avatars.githubusercontent.com/u/9919?v=4",
    isPublic: true,
    location: "Seoul, KR",
    createdAt: now,
    updatedAt: now,
  },
  { merge: true },
);

const skills = ["Next.js", "React", "TypeScript", "Firebase"];
await Promise.all(
  skills.map((label, index) =>
    profileRef.collection("skills").doc(`skill-${index + 1}`).set(
      {
        label,
        category: null,
        sortOrder: index + 1,
        createdAt: now,
        updatedAt: now,
      },
      { merge: true },
    ),
  ),
);

await profileRef.collection("links").doc("github").set(
  {
    title: "GitHub",
    url: "https://github.com/vercel/next.js",
    urlHostname: "github.com",
    description: "오픈소스 코드와 실험적인 Next.js 예제",
    isActive: true,
    sortOrder: 1,
    createdAt: now,
    updatedAt: now,
  },
  { merge: true },
);

await profileRef.collection("projects").doc("github-demo").set(
  {
    source: "github",
    githubRepoId: "demo",
    githubOwner: "vercel",
    githubRepoName: "next.js",
    githubFullName: "vercel/next.js",
    githubUrl: "https://github.com/vercel/next.js",
    githubDescription: "The React Framework",
    githubLanguage: "TypeScript",
    githubStars: 0,
    githubForks: 0,
    githubTopics: ["nextjs", "react"],
    githubHomepage: "https://nextjs.org",
    title: "Next.js Demo",
    summary: "Firebase 연동 검증용 프로젝트 카드",
    description: "로컬 Emulator seed 데이터로 공개 뷰어와 클릭 리다이렉트를 확인합니다.",
    techStack: ["Next.js", "Firebase"],
    demoUrl: "https://nextjs.org",
    isActive: true,
    isFeatured: true,
    sortOrder: 1,
    importedAt: now,
    lastSyncedAt: null,
    createdAt: now,
    updatedAt: now,
  },
  { merge: true },
);

await profileRef.collection("activities").doc("oss").set(
  {
    title: "Open Source Sprint",
    role: "Frontend Maintainer",
    period: "2025.03 - 현재",
    description: "문서 사이트의 접근성 개선과 컴포넌트 예제 정리를 담당했습니다.",
    url: "https://github.com",
    urlHostname: "github.com",
    isActive: true,
    sortOrder: 1,
    createdAt: now,
    updatedAt: now,
  },
  { merge: true },
);

console.log(`[seed] Firestore Emulator seeded: /${username}`);
