import { existsSync, readFileSync } from "node:fs";

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

const mode = process.argv.includes("--emulator") ? "emulator" : "production";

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

function requireEnv(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} 환경 변수가 없습니다.`);
  }

  return value;
}

loadEnvFile(".env");
loadEnvFile(".env.local");

if (mode === "emulator") {
  process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9099";
  process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8080";
  process.env.FIREBASE_STORAGE_EMULATOR_HOST ??= "127.0.0.1:9199";
}

const projectId =
  process.env.FIREBASE_ADMIN_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  (mode === "emulator" ? "mylink-local" : "");
const storageBucket =
  process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
  (projectId ? `${projectId}.appspot.com` : "");

if (!projectId) {
  throw new Error("Firebase project id가 없습니다.");
}

if (getApps().length === 0) {
  initializeApp({
    projectId,
    storageBucket,
    ...(mode === "emulator"
      ? {}
      : {
          credential: cert({
            projectId,
            clientEmail: requireEnv("FIREBASE_ADMIN_CLIENT_EMAIL"),
            privateKey: requireEnv("FIREBASE_ADMIN_PRIVATE_KEY").replace(/\\n/g, "\n"),
          }),
        }),
  });
}

const checks = [];

try {
  const result = await getAuth().listUsers(1);
  checks.push(`Auth OK (${result.users.length} user sample)`);
} catch (error) {
  checks.push(`Auth FAIL: ${error instanceof Error ? error.message : String(error)}`);
}

try {
  const collections = await getFirestore().listCollections();
  checks.push(`Firestore OK (${collections.length} root collections)`);
} catch (error) {
  checks.push(
    `Firestore FAIL: ${error instanceof Error ? error.message : String(error)}`,
  );
}

try {
  const [exists] = await getStorage().bucket().exists();
  checks.push(`Storage OK (bucket ${exists ? "exists" : "reachable"})`);
} catch (error) {
  checks.push(
    `Storage FAIL: ${error instanceof Error ? error.message : String(error)}`,
  );
}

const failed = checks.some((check) => check.includes("FAIL"));

for (const check of checks) {
  console.log(`[firebase:${mode}] ${check}`);
}

if (failed) {
  process.exit(1);
}
