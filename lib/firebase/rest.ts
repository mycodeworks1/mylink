import { getHostname } from "@/lib/favicon";
import type {
  Activity,
  Link,
  Project,
  PublicProfile,
  PublicProfileBundle,
} from "@/lib/types";

// Firestore REST API + 공개 apiKey 로 공개 프로필을 읽는다 (Admin/서비스계정 키 불필요).
// 보안 규칙이 공개 읽기를 강제하므로, 비공개/비활성 데이터는 반환되지 않는다.

type RestValue =
  | { stringValue: string }
  | { integerValue: string }
  | { doubleValue: number }
  | { booleanValue: boolean }
  | { nullValue: null }
  | { timestampValue: string }
  | { arrayValue: { values?: RestValue[] } }
  | { mapValue: { fields?: Record<string, RestValue> } };

type RestFields = Record<string, RestValue>;

function projectId() {
  return process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "";
}

function apiKey() {
  return process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "";
}

function restBase() {
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true") {
    const host = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST ?? "127.0.0.1";
    const port = process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT ?? "8080";
    return `http://${host}:${port}/v1`;
  }

  return "https://firestore.googleapis.com/v1";
}

function documentsPath() {
  return `projects/${projectId()}/databases/(default)/documents`;
}

function withKey(url: string) {
  const key = apiKey();
  return key ? `${url}${url.includes("?") ? "&" : "?"}key=${key}` : url;
}

function parseValue(value: RestValue | undefined): unknown {
  if (!value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("nullValue" in value) return null;
  if ("timestampValue" in value) return value.timestampValue;
  if ("arrayValue" in value) return (value.arrayValue.values ?? []).map(parseValue);
  if ("mapValue" in value) return parseFields(value.mapValue.fields ?? {});
  return null;
}

function parseFields(fields: RestFields): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(fields)) {
    result[key] = parseValue(value);
  }
  return result;
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function asNumber(value: unknown, fallback = 0) {
  return typeof value === "number" ? value : fallback;
}

function asBoolean(value: unknown, fallback = false) {
  return typeof value === "boolean" ? value : fallback;
}

function asStringArray(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function publicUrlFor(username: string) {
  return `/${username}`;
}

async function fetchDocument(
  path: string,
): Promise<Record<string, unknown> | null> {
  const url = withKey(`${restBase()}/${documentsPath()}/${path}`);
  const response = await fetch(url, { cache: "no-store" });

  if (!response.ok) {
    return null;
  }

  const json = (await response.json()) as { fields?: RestFields };
  return parseFields(json.fields ?? {});
}

interface QueriedDoc {
  id: string;
  data: Record<string, unknown>;
}

async function runQuery(
  uid: string,
  collectionId: string,
  activeOnly: boolean,
): Promise<QueriedDoc[]> {
  const url = withKey(
    `${restBase()}/${documentsPath()}/publicProfiles/${uid}:runQuery`,
  );
  const structuredQuery: Record<string, unknown> = {
    from: [{ collectionId }],
  };

  if (activeOnly) {
    structuredQuery.where = {
      fieldFilter: {
        field: { fieldPath: "isActive" },
        op: "EQUAL",
        value: { booleanValue: true },
      },
    };
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery }),
    cache: "no-store",
  });

  if (!response.ok) {
    return [];
  }

  const rows = (await response.json()) as {
    document?: { name: string; fields?: RestFields };
  }[];

  return rows
    .filter((row) => row.document)
    .map((row) => ({
      id: row.document!.name.split("/").pop() ?? "",
      data: parseFields(row.document!.fields ?? {}),
    }));
}

function toProfile(uid: string, data: Record<string, unknown>): PublicProfile {
  const username = asString(data.username);
  return {
    uid,
    username,
    displayName: asString(data.displayName, "이름 없음"),
    role: asString(data.role, "Developer"),
    bio: asString(data.bio),
    photoURL: asString(data.photoURL),
    isPublic: asBoolean(data.isPublic, true),
    location: asString(data.location),
    publicUrl: publicUrlFor(username),
  };
}

function toLink({ id, data }: QueriedDoc): Link {
  const url = asString(data.url);
  return {
    id,
    title: asString(data.title, "Untitled"),
    url,
    description: asString(data.description),
    isActive: asBoolean(data.isActive, true),
    sortOrder: asNumber(data.sortOrder),
    urlHostname: asString(data.urlHostname) || getHostname(url),
    clickCount: asNumber(data.clickCount),
  };
}

function toProject({ id, data }: QueriedDoc): Project {
  return {
    id,
    title: asString(data.title, "Untitled"),
    summary: asString(data.summary),
    description: asString(data.description),
    techStack: asStringArray(data.techStack),
    githubUrl: asString(data.githubUrl),
    demoUrl: asString(data.demoUrl),
    isActive: asBoolean(data.isActive, true),
    isFeatured: asBoolean(data.isFeatured),
    sortOrder: asNumber(data.sortOrder),
    clickCount: asNumber(data.clickCount),
    githubFullName: asString(data.githubFullName),
    githubLanguage: asString(data.githubLanguage),
    githubStars: asNumber(data.githubStars),
    githubForks: asNumber(data.githubForks),
    githubTopics: asStringArray(data.githubTopics),
  };
}

function toActivity({ id, data }: QueriedDoc): Activity {
  return {
    id,
    title: asString(data.title, "Untitled"),
    role: asString(data.role),
    period: asString(data.period),
    description: asString(data.description),
    url: asString(data.url),
    isActive: asBoolean(data.isActive, true),
    sortOrder: asNumber(data.sortOrder),
  };
}

function sortByOrder<T extends { sortOrder?: number; id: string }>(items: T[]) {
  return items.sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id.localeCompare(b.id),
  );
}

async function getPublicProfileBundle(
  uid: string,
  profileData?: Record<string, unknown> | null,
): Promise<PublicProfileBundle | null> {
  if (!uid) {
    return null;
  }

  const data = profileData ?? (await fetchDocument(`publicProfiles/${uid}`));
  if (!data) {
    return null;
  }

  const profile = toProfile(uid, data);
  if (!profile.isPublic) {
    return null;
  }

  const [skillsDocs, linkDocs, projectDocs, activityDocs] = await Promise.all([
    runQuery(uid, "skills", false),
    runQuery(uid, "links", true),
    runQuery(uid, "projects", true),
    runQuery(uid, "activities", true),
  ]);

  const skills = skillsDocs
    .map((doc) => ({
      label: asString(doc.data.label),
      sortOrder: asNumber(doc.data.sortOrder),
      id: doc.id,
    }))
    .filter((skill) => skill.label)
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id))
    .map((skill) => skill.label);

  return {
    profile,
    skills,
    links: sortByOrder(linkDocs.map(toLink)),
    projects: sortByOrder(projectDocs.map(toProject)),
    activities: sortByOrder(activityDocs.map(toActivity)),
  };
}

export async function getPublicProfileByUsername(
  username: string,
): Promise<PublicProfileBundle | null> {
  const handle = await fetchDocument(`handles/${username}`);

  if (!handle || handle.status !== "active") {
    return null;
  }

  return getPublicProfileBundle(asString(handle.uid));
}

export async function getFirstPublicProfile(): Promise<PublicProfileBundle | null> {
  const profiles = await getPublicProfiles();
  return profiles[0] ?? null;
}

export async function getPublicProfiles(): Promise<PublicProfileBundle[]> {
  const url = withKey(`${restBase()}/${documentsPath()}:runQuery`);
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "publicProfiles" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "isPublic" },
            op: "EQUAL",
            value: { booleanValue: true },
          },
        },
      },
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    return [];
  }

  const rows = (await response.json()) as {
    document?: { name: string; fields?: RestFields };
  }[];
  const documents = rows
    .map((row) => row.document)
    .filter((document): document is { name: string; fields?: RestFields } =>
      Boolean(document),
    );

  if (documents.length === 0) {
    return [];
  }

  const bundles = await Promise.all(
    documents.map((document) =>
      getPublicProfileBundle(
        document.name.split("/").pop() ?? "",
        parseFields(document.fields ?? {}),
      ),
    ),
  );

  return bundles
    .filter((bundle): bundle is PublicProfileBundle => Boolean(bundle))
    .sort((a, b) => a.profile.username.localeCompare(b.profile.username));
}
