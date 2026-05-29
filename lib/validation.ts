const reservedUsernames = new Set([
  "admin",
  "api",
  "auth",
  "dashboard",
  "login",
  "logout",
  "mypage",
  "onboarding",
  "r",
  "settings",
  "_next",
]);

export function normalizeUsername(value: string) {
  return value.trim().toLowerCase();
}

export function normalizeNameClaim(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-");
}

export function getGoogleIdClaim(email: string | null | undefined) {
  const localPart = String(email ?? "").split("@")[0] ?? "";
  const claim = normalizeNameClaim(localPart);

  return validateUsername(claim).ok ? claim : "";
}

export function validateUsername(value: string) {
  const username = normalizeUsername(value);

  if (username.length < 3 || username.length > 24) {
    return {
      ok: false as const,
      message: "핸들은 3자 이상 24자 이하로 입력하세요.",
    };
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(username)) {
    return {
      ok: false as const,
      message: "핸들은 소문자, 숫자, 하이픈만 사용할 수 있습니다.",
    };
  }

  if (reservedUsernames.has(username)) {
    return {
      ok: false as const,
      message: "예약된 핸들은 사용할 수 없습니다.",
    };
  }

  return { ok: true as const, username };
}

export function normalizeHttpUrl(value: string) {
  const trimmed = value.trim();

  if (!trimmed) {
    throw new Error("URL을 입력하세요.");
  }

  let url: URL;

  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("올바른 URL을 입력하세요. 예: https://example.com");
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("http 또는 https URL만 사용할 수 있습니다.");
  }

  return url.toString();
}
