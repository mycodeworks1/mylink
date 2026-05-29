"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { deleteUser } from "firebase/auth";
import {
  deleteObject,
  getDownloadURL,
  listAll,
  ref,
  uploadBytes,
} from "firebase/storage";

import { getFirebaseClient } from "@/lib/firebase/client";
import { getHostname } from "@/lib/favicon";
import {
  getGoogleIdClaim,
  normalizeHttpUrl,
  validateUsername,
} from "@/lib/validation";

export interface ProfileUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

type SortableCollection = "links" | "projects" | "activities";
type SortDirection = "up" | "down";
type ClaimType = "handle" | "google";

function db() {
  return getFirebaseClient().db;
}

function nameClaimData(
  name: string,
  uid: string,
  type: ClaimType,
  now: ReturnType<typeof serverTimestamp>,
) {
  return {
    name,
    uid,
    type,
    status: "active",
    createdAt: now,
    updatedAt: now,
  };
}

async function assertNameNotClaimedByGoogle(username: string) {
  const claimSnap = await getDoc(doc(db(), "nameClaims", username));

  if (claimSnap.exists() && claimSnap.data().type === "google") {
    throw new Error("다른 사용자의 Google ID와 겹치는 핸들은 사용할 수 없습니다.");
  }
}

export async function getOwnerStatus(uid: string) {
  const snap = await getDoc(doc(db(), "users", uid));

  if (!snap.exists()) {
    return { exists: false, isOnboarded: false, username: "" };
  }

  const data = snap.data();
  return {
    exists: true,
    isOnboarded: Boolean(data.isOnboarded),
    username: String(data.username ?? ""),
  };
}

export async function createProfile(user: ProfileUser, rawUsername: string) {
  const result = validateUsername(rawUsername);

  if (!result.ok) {
    throw new Error(result.message);
  }

  const username = result.username;
  const googleIdClaim = getGoogleIdClaim(user.email);

  if (googleIdClaim && username === googleIdClaim) {
    throw new Error("Google ID와 같은 핸들은 사용할 수 없습니다.");
  }

  await assertNameNotClaimedByGoogle(username);

  const displayName = user.displayName || "MyLink User";
  const photoURL = user.photoURL ?? "";
  const now = serverTimestamp();
  const batch = writeBatch(db());

  // create-only 규칙으로 유일성 보장 — 이미 존재하면 commit 실패
  batch.set(
    doc(db(), "nameClaims", username),
    nameClaimData(username, user.uid, "handle", now),
  );
  if (googleIdClaim) {
    batch.set(
      doc(db(), "nameClaims", googleIdClaim),
      nameClaimData(googleIdClaim, user.uid, "google", now),
    );
  }
  batch.set(doc(db(), "handles", username), {
    username,
    uid: user.uid,
    status: "active",
    reservedUntil: null,
    createdAt: now,
    updatedAt: now,
  });
  batch.set(
    doc(db(), "users", user.uid),
    {
      uid: user.uid,
      email: user.email ?? "",
      provider: "google",
      username,
      displayName,
      photoURL,
      isOnboarded: true,
      createdAt: now,
      updatedAt: now,
    },
    { merge: true },
  );
  batch.set(
    doc(db(), "publicProfiles", user.uid),
    {
      uid: user.uid,
      username,
      displayName,
      role: "Developer",
      bio: "",
      photoURL,
      isPublic: true,
      location: "",
      createdAt: now,
      updatedAt: now,
    },
    { merge: true },
  );

  try {
    await batch.commit();
  } catch (error) {
    throw new Error(
      error instanceof Error && error.message.includes("permission")
        ? "이미 사용 중인 핸들이거나 Google ID와 겹칩니다."
        : "핸들 생성에 실패했습니다.",
    );
  }
}

export async function updateProfile(
  uid: string,
  values: {
    displayName: string;
    role: string;
    bio: string;
    location: string;
    username?: string;
  },
) {
  const displayName = values.displayName.trim();

  if (!displayName) {
    throw new Error("이름을 입력하세요.");
  }

  const userSnap = await getDoc(doc(db(), "users", uid));
  const currentUsername = String(userSnap.data()?.username ?? "");
  const email = String(userSnap.data()?.email ?? "");
  const usernameResult = validateUsername(values.username ?? currentUsername);

  if (!usernameResult.ok) {
    throw new Error(usernameResult.message);
  }

  const username = usernameResult.username;
  const googleIdClaim = getGoogleIdClaim(email);

  if (googleIdClaim && username === googleIdClaim) {
    throw new Error("Google ID와 같은 핸들은 사용할 수 없습니다.");
  }

  await assertNameNotClaimedByGoogle(username);

  const now = serverTimestamp();
  const batch = writeBatch(db());
  const currentHandleClaim =
    currentUsername && currentUsername !== username
      ? await getDoc(doc(db(), "nameClaims", currentUsername))
      : null;
  const usernameClaimSnap = await getDoc(doc(db(), "nameClaims", username));
  const googleClaimSnap = googleIdClaim
    ? await getDoc(doc(db(), "nameClaims", googleIdClaim))
    : null;

  if (usernameClaimSnap.exists() && usernameClaimSnap.data().uid !== uid) {
    throw new Error("이미 사용 중인 핸들입니다.");
  }

  if (googleClaimSnap?.exists() && googleClaimSnap.data().uid !== uid) {
    throw new Error("다른 사용자와 Google ID가 겹쳐 프로필을 저장할 수 없습니다.");
  }

  if (!usernameClaimSnap.exists()) {
    batch.set(
      doc(db(), "nameClaims", username),
      nameClaimData(username, uid, "handle", now),
    );
  }

  if (googleIdClaim && !googleClaimSnap?.exists()) {
    batch.set(
      doc(db(), "nameClaims", googleIdClaim),
      nameClaimData(googleIdClaim, uid, "google", now),
    );
  }

  if (currentUsername && currentUsername !== username) {
    batch.set(doc(db(), "handles", username), {
      username,
      uid,
      status: "active",
      reservedUntil: null,
      createdAt: now,
      updatedAt: now,
    });
    batch.set(
      doc(db(), "handles", currentUsername),
      {
        uid: null,
        status: "reserved",
        reservedUntil: Timestamp.fromDate(
          new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
        ),
        updatedAt: now,
      },
      { merge: true },
    );

    if (
      currentHandleClaim?.exists() &&
      currentHandleClaim.data().uid === uid &&
      currentUsername !== googleIdClaim
    ) {
      batch.set(
        doc(db(), "nameClaims", currentUsername),
        {
          uid: null,
          status: "reserved",
          reservedUntil: Timestamp.fromDate(
            new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
          ),
          updatedAt: now,
        },
        { merge: true },
      );
    }
  }

  batch.set(
    doc(db(), "users", uid),
    { username, displayName, updatedAt: now },
    { merge: true },
  );
  batch.set(
    doc(db(), "publicProfiles", uid),
    {
      username,
      displayName,
      role: values.role.trim(),
      bio: values.bio.trim(),
      location: values.location.trim(),
      updatedAt: now,
    },
    { merge: true },
  );

  try {
    await batch.commit();
  } catch {
    throw new Error("이미 사용 중인 핸들이거나 Google ID와 겹칩니다.");
  }
}

export async function uploadProfilePhoto(uid: string, file: File) {
  if (!file || file.size === 0) {
    throw new Error("업로드할 이미지를 선택하세요.");
  }

  if (!file.type.startsWith("image/")) {
    throw new Error("이미지 파일만 업로드할 수 있습니다.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("이미지는 5MB 이하로 업로드하세요.");
  }

  const { storage } = getFirebaseClient();
  const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "-") || "avatar";
  const storagePath = `users/${uid}/profile/avatar/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, storagePath);
  const uploadResult = await uploadBytes(storageRef, file, { contentType: file.type });
  const photoURL = await getDownloadURL(uploadResult.ref);

  const userSnap = await getDoc(doc(db(), "users", uid));
  const previousStoragePath = String(userSnap.data()?.photoStoragePath ?? "");
  const now = serverTimestamp();
  const batch = writeBatch(db());

  batch.set(
    doc(db(), "users", uid),
    { photoURL, photoStoragePath: storagePath, updatedAt: now },
    { merge: true },
  );
  batch.set(doc(db(), "publicProfiles", uid), { photoURL, updatedAt: now }, { merge: true });
  await batch.commit();

  if (previousStoragePath && previousStoragePath !== storagePath) {
    try {
      await deleteObject(ref(storage, previousStoragePath));
    } catch {
      // 이전 파일이 없거나 권한 문제는 무시 (현재 업로드는 성공)
    }
  }

  return photoURL;
}

export async function addSkill(uid: string, label: string) {
  const normalizedLabel = label.trim();

  if (!normalizedLabel) {
    throw new Error("스킬명을 입력하세요.");
  }

  const skillsRef = collection(db(), "publicProfiles", uid, "skills");
  const existing = await getDocs(skillsRef);
  const duplicate = existing.docs.some(
    (item) => String(item.data().label ?? "") === normalizedLabel,
  );

  if (duplicate) {
    throw new Error("이미 추가된 스킬입니다.");
  }

  await addDoc(skillsRef, {
    label: normalizedLabel,
    category: null,
    sortOrder: existing.size + 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function removeSkill(uid: string, label: string) {
  const skillsRef = collection(db(), "publicProfiles", uid, "skills");
  const snap = await getDocs(skillsRef);
  const target = snap.docs.find((item) => String(item.data().label ?? "") === label);

  if (target) {
    await deleteDoc(target.ref);
  }
}

export async function addLink(
  uid: string,
  values: { title: string; url: string; description: string },
) {
  const title = values.title.trim();

  if (!title) {
    throw new Error("링크 제목을 입력하세요.");
  }

  const url = normalizeHttpUrl(values.url);
  const linksRef = collection(db(), "publicProfiles", uid, "links");
  const existing = await getDocs(linksRef);

  await addDoc(linksRef, {
    title,
    url,
    urlHostname: getHostname(url),
    description: values.description.trim(),
    isActive: true,
    sortOrder: existing.size + 1,
    clickCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateLink(
  uid: string,
  linkId: string,
  values: { title: string; url: string; description: string; isActive: boolean },
) {
  const title = values.title.trim();

  if (!linkId) {
    throw new Error("수정할 링크가 없습니다.");
  }

  if (!title) {
    throw new Error("링크 제목을 입력하세요.");
  }

  const url = normalizeHttpUrl(values.url);

  await writeBatch(db())
    .set(
      doc(db(), "publicProfiles", uid, "links", linkId),
      {
        title,
        url,
        urlHostname: getHostname(url),
        description: values.description.trim(),
        isActive: values.isActive,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
    .commit();
}

export async function removeLink(uid: string, linkId: string) {
  await deleteDoc(doc(db(), "publicProfiles", uid, "links", linkId));
}

export async function addProject(
  uid: string,
  values: {
    title: string;
    summary: string;
    description: string;
    techStack: string[];
    githubUrl: string;
    demoUrl: string;
  },
) {
  const title = values.title.trim();

  if (!title) {
    throw new Error("프로젝트 제목을 입력하세요.");
  }

  const githubUrl = values.githubUrl.trim() ? normalizeHttpUrl(values.githubUrl) : "";
  const demoUrl = values.demoUrl.trim() ? normalizeHttpUrl(values.demoUrl) : "";
  const githubFullName = githubUrl
    ? githubUrl.replace(/^https?:\/\/github\.com\//, "").replace(/\/$/, "")
    : "";
  const projectsRef = collection(db(), "publicProfiles", uid, "projects");
  const existing = await getDocs(projectsRef);

  await addDoc(projectsRef, {
    title,
    summary: values.summary.trim(),
    description: values.description.trim(),
    techStack: values.techStack,
    githubUrl,
    githubFullName,
    demoUrl,
    isActive: true,
    isFeatured: existing.empty,
    sortOrder: existing.size + 1,
    clickCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateProject(
  uid: string,
  projectId: string,
  values: {
    title: string;
    summary: string;
    description: string;
    techStack: string[];
    githubUrl: string;
    demoUrl: string;
    isActive: boolean;
    isFeatured: boolean;
  },
) {
  const title = values.title.trim();

  if (!projectId) {
    throw new Error("수정할 프로젝트가 없습니다.");
  }

  if (!title) {
    throw new Error("프로젝트 제목을 입력하세요.");
  }

  const githubUrl = values.githubUrl.trim() ? normalizeHttpUrl(values.githubUrl) : "";
  const demoUrl = values.demoUrl.trim() ? normalizeHttpUrl(values.demoUrl) : "";

  await writeBatch(db())
    .set(
      doc(db(), "publicProfiles", uid, "projects", projectId),
      {
        title,
        summary: values.summary.trim(),
        description: values.description.trim(),
        techStack: values.techStack,
        githubUrl,
        githubFullName: githubUrl
          ? githubUrl.replace(/^https?:\/\/github\.com\//, "").replace(/\/$/, "")
          : "",
        demoUrl,
        isActive: values.isActive,
        isFeatured: values.isFeatured,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
    .commit();
}

export async function removeProject(uid: string, projectId: string) {
  await deleteDoc(doc(db(), "publicProfiles", uid, "projects", projectId));
}

export async function addActivity(
  uid: string,
  values: {
    title: string;
    role: string;
    period: string;
    description: string;
    url: string;
  },
) {
  const title = values.title.trim();

  if (!title) {
    throw new Error("활동 제목을 입력하세요.");
  }

  const url = values.url.trim() ? normalizeHttpUrl(values.url) : "";
  const activitiesRef = collection(db(), "publicProfiles", uid, "activities");
  const existing = await getDocs(activitiesRef);

  await addDoc(activitiesRef, {
    title,
    role: values.role.trim(),
    period: values.period.trim(),
    description: values.description.trim(),
    url,
    urlHostname: url ? getHostname(url) : "",
    isActive: true,
    sortOrder: existing.size + 1,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateActivity(
  uid: string,
  activityId: string,
  values: {
    title: string;
    role: string;
    period: string;
    description: string;
    url: string;
    isActive: boolean;
  },
) {
  const title = values.title.trim();

  if (!activityId) {
    throw new Error("수정할 활동이 없습니다.");
  }

  if (!title) {
    throw new Error("활동 제목을 입력하세요.");
  }

  const url = values.url.trim() ? normalizeHttpUrl(values.url) : "";

  await writeBatch(db())
    .set(
      doc(db(), "publicProfiles", uid, "activities", activityId),
      {
        title,
        role: values.role.trim(),
        period: values.period.trim(),
        description: values.description.trim(),
        url,
        urlHostname: url ? getHostname(url) : "",
        isActive: values.isActive,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )
    .commit();
}

export async function removeActivity(uid: string, activityId: string) {
  await deleteDoc(doc(db(), "publicProfiles", uid, "activities", activityId));
}

export async function moveItem(
  uid: string,
  sortable: SortableCollection,
  itemId: string,
  direction: SortDirection,
) {
  const collectionRef = collection(db(), "publicProfiles", uid, sortable);
  const snap = await getDocs(collectionRef);
  const items = snap.docs
    .map((item) => ({ id: item.id, sortOrder: Number(item.data().sortOrder ?? 0) }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id.localeCompare(b.id));
  const currentIndex = items.findIndex((item) => item.id === itemId);

  if (currentIndex < 0) {
    throw new Error("정렬할 항목을 찾을 수 없습니다.");
  }

  const target = items[direction === "up" ? currentIndex - 1 : currentIndex + 1];

  if (!target) {
    return;
  }

  const current = items[currentIndex];
  const now = serverTimestamp();
  const batch = writeBatch(db());

  batch.set(
    doc(collectionRef, current.id),
    { sortOrder: target.sortOrder, updatedAt: now },
    { merge: true },
  );
  batch.set(
    doc(collectionRef, target.id),
    { sortOrder: current.sortOrder, updatedAt: now },
    { merge: true },
  );

  await batch.commit();
}

// 방문자(미인증 포함) 클릭 집계 — clickCount만 +1 (규칙 isClickCountOnly 통과)
export async function incrementClick(
  ownerUid: string,
  kind: "link" | "project",
  id: string,
) {
  const sortable = kind === "project" ? "projects" : "links";

  await writeBatch(db())
    .update(doc(db(), "publicProfiles", ownerUid, sortable, id), {
      clickCount: increment(1),
    })
    .commit();
}

export async function deleteAccount(uid: string) {
  const { storage, auth } = getFirebaseClient();

  for (const sub of ["skills", "links", "projects", "activities"] as const) {
    const snap = await getDocs(collection(db(), "publicProfiles", uid, sub));
    await Promise.all(snap.docs.map((item) => deleteDoc(item.ref)));
  }

  const userSnap = await getDoc(doc(db(), "users", uid));
  const username = String(userSnap.data()?.username ?? "");
  const googleIdClaim = getGoogleIdClaim(String(userSnap.data()?.email ?? ""));
  const batch = writeBatch(db());
  const usernameClaimSnap = username
    ? await getDoc(doc(db(), "nameClaims", username))
    : null;
  const googleClaimSnap = googleIdClaim
    ? await getDoc(doc(db(), "nameClaims", googleIdClaim))
    : null;

  if (username) {
    batch.set(
      doc(db(), "handles", username),
      {
        uid: null,
        status: "reserved",
        reservedUntil: Timestamp.fromDate(
          new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
        ),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  if (usernameClaimSnap?.exists() && usernameClaimSnap.data().uid === uid) {
    batch.set(
      doc(db(), "nameClaims", username),
      {
        uid: null,
        status: "reserved",
        reservedUntil: Timestamp.fromDate(
          new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
        ),
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  if (googleClaimSnap?.exists() && googleClaimSnap.data().uid === uid) {
    batch.delete(doc(db(), "nameClaims", googleIdClaim));
  }

  batch.delete(doc(db(), "publicProfiles", uid));
  batch.delete(doc(db(), "users", uid));
  await batch.commit();

  try {
    const list = await listAll(ref(storage, `users/${uid}/profile/avatar`));
    await Promise.all(list.items.map((item) => deleteObject(item)));
  } catch {
    // Storage 항목이 없으면 무시
  }

  if (auth.currentUser) {
    await deleteUser(auth.currentUser);
  }
}
