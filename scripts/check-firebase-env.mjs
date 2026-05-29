import { existsSync, readFileSync } from "node:fs";

const mode = process.argv.includes("--emulator") ? "emulator" : "production";

function loadEnvFile(path) {
  if (!existsSync(path)) {
    return;
  }

  const lines = readFileSync(path, "utf8").split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }

    const [key, ...valueParts] = trimmed.split("=");
    const value = valueParts.join("=").replace(/^["']|["']$/g, "");

    process.env[key] ??= value;
  }
}

loadEnvFile(".env");
loadEnvFile(".env.local");

const requiredPublicVars = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID",
  "NEXT_PUBLIC_APP_URL",
];

const requiredEmulatorVars = [
  "NEXT_PUBLIC_USE_FIREBASE_EMULATOR",
  "NEXT_PUBLIC_FIREBASE_EMULATOR_HOST",
  "NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT",
  "NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT",
  "NEXT_PUBLIC_FIREBASE_STORAGE_EMULATOR_PORT",
];

function missing(names) {
  return names.filter((name) => !process.env[name]);
}

// 클라이언트 SDK + 보안 규칙 모델 — 서버 private key 불필요.
const required = mode === "emulator"
  ? [...requiredPublicVars, ...requiredEmulatorVars]
  : [...requiredPublicVars];

const missingVars = missing(required);

if (mode === "emulator" && process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== "true") {
  missingVars.push("NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true");
}

if (missingVars.length > 0) {
  console.error(`[env] ${mode} 환경 변수 누락:`);
  for (const name of missingVars) {
    console.error(`- ${name}`);
  }
  process.exit(1);
}

console.log(`[env] ${mode} Firebase 환경 변수 확인 완료`);
