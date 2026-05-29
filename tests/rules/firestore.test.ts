import { readFileSync } from "node:fs";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const projectId = "mylink-rules-test";
let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: {
      rules: readFileSync("firestore.rules", "utf8"),
      host: "127.0.0.1",
      port: 8080,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "users/owner"), {
      uid: "owner",
      email: "owner@example.com",
      username: "owner",
      isOnboarded: true,
    });
    await setDoc(doc(db, "users/other"), {
      uid: "other",
      email: "other@example.com",
      username: "other",
      isOnboarded: true,
    });
    await setDoc(doc(db, "handles/owner"), { uid: "owner", status: "active" });
    await setDoc(doc(db, "nameClaims/owner"), {
      name: "owner",
      uid: "owner",
      type: "handle",
      status: "active",
    });
    await setDoc(doc(db, "nameClaims/owner-google"), {
      name: "owner-google",
      uid: "owner",
      type: "google",
      status: "active",
    });
    await setDoc(doc(db, "publicProfiles/owner"), {
      uid: "owner",
      username: "owner",
      displayName: "Owner",
      isPublic: true,
    });
    await setDoc(doc(db, "publicProfiles/owner/skills/skill-1"), {
      label: "Next.js",
      sortOrder: 1,
    });
    await setDoc(doc(db, "publicProfiles/owner/links/active-link"), {
      title: "GitHub",
      url: "https://github.com/owner",
      isActive: true,
      clickCount: 0,
    });
    await setDoc(doc(db, "publicProfiles/owner/links/inactive-link"), {
      title: "Draft",
      url: "https://example.com",
      isActive: false,
      clickCount: 0,
    });
    await setDoc(doc(db, "publicProfiles/owner/projects/project-1"), {
      title: "Project",
      githubUrl: "https://github.com/owner/project",
      isActive: true,
      clickCount: 0,
    });
    await setDoc(doc(db, "publicProfiles/owner/activities/activity-1"), {
      title: "Activity",
      isActive: true,
    });
    await setDoc(doc(db, "publicProfiles/private-owner"), {
      uid: "private-owner",
      username: "private-owner",
      displayName: "Private",
      isPublic: false,
    });
    await setDoc(doc(db, "publicProfiles/private-owner/links/link-1"), {
      title: "Private Link",
      url: "https://example.com",
      isActive: true,
      clickCount: 0,
    });
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe("Firestore security rules", () => {
  it("allows public reads only for public active profile data", async () => {
    const db = testEnv.unauthenticatedContext().firestore();

    await assertSucceeds(getDoc(doc(db, "handles/owner")));
    await assertSucceeds(getDoc(doc(db, "publicProfiles/owner")));
    await assertSucceeds(getDoc(doc(db, "publicProfiles/owner/skills/skill-1")));
    await assertSucceeds(getDoc(doc(db, "publicProfiles/owner/links/active-link")));
    await assertSucceeds(getDoc(doc(db, "publicProfiles/owner/projects/project-1")));
    await assertSucceeds(getDoc(doc(db, "publicProfiles/owner/activities/activity-1")));

    await assertFails(getDoc(doc(db, "users/owner")));
    await assertFails(getDoc(doc(db, "publicProfiles/owner/links/inactive-link")));
    await assertFails(getDoc(doc(db, "publicProfiles/private-owner")));
    await assertFails(getDoc(doc(db, "publicProfiles/private-owner/links/link-1")));
  });

  it("allows owners to read their account and inactive children, not others", async () => {
    const db = testEnv.authenticatedContext("owner").firestore();

    await assertSucceeds(getDoc(doc(db, "users/owner")));
    await assertSucceeds(getDoc(doc(db, "publicProfiles/owner/links/inactive-link")));

    await assertFails(getDoc(doc(db, "users/other")));
  });

  it("allows owners to write their own data and blocks writing others' data", async () => {
    const db = testEnv.authenticatedContext("owner").firestore();

    await assertSucceeds(
      setDoc(doc(db, "users/owner"), { displayName: "Changed" }, { merge: true }),
    );
    await assertSucceeds(
      updateDoc(doc(db, "publicProfiles/owner"), { bio: "Updated bio" }),
    );
    await assertSucceeds(
      setDoc(doc(db, "publicProfiles/owner/links/new-link"), {
        title: "New",
        url: "https://example.com",
        isActive: true,
        clickCount: 0,
      }),
    );
    await assertSucceeds(deleteDoc(doc(db, "publicProfiles/owner/links/active-link")));

    await assertFails(setDoc(doc(db, "users/other"), { displayName: "Hacked" }));
    await assertFails(
      setDoc(doc(db, "publicProfiles/private-owner"), { bio: "Hacked" }, { merge: true }),
    );
  });

  it("enforces handle uniqueness via create-only ownership", async () => {
    const ownerDb = testEnv.authenticatedContext("owner").firestore();
    await assertSucceeds(
      setDoc(doc(ownerDb, "nameClaims/brand-new"), {
        name: "brand-new",
        uid: "owner",
        type: "handle",
        status: "active",
      }),
    );
    await assertSucceeds(
      setDoc(doc(ownerDb, "handles/brand-new"), {
        username: "brand-new",
        uid: "owner",
        status: "active",
      }),
    );

    // 다른 사용자가 이미 존재하는 핸들이나 Google ID 후보를 가로채려는 시도는 차단
    const otherDb = testEnv.authenticatedContext("other").firestore();
    await assertFails(
      setDoc(doc(otherDb, "nameClaims/owner"), {
        name: "owner",
        uid: "other",
        type: "handle",
        status: "active",
      }),
    );
    await assertFails(
      setDoc(doc(otherDb, "nameClaims/owner-google"), {
        name: "owner-google",
        uid: "other",
        type: "handle",
        status: "active",
      }),
    );
    // 본인 uid가 아닌 핸들 생성도 차단
    await assertFails(
      setDoc(doc(otherDb, "handles/spoof"), { uid: "owner", status: "active" }),
    );
  });

  it("requires username writes to have an active handle claim", async () => {
    const db = testEnv.authenticatedContext("owner").firestore();

    await assertFails(
      updateDoc(doc(db, "publicProfiles/owner"), { username: "unclaimed" }),
    );

    const batch = writeBatch(db);
    batch.set(doc(db, "nameClaims/new-owner"), {
      name: "new-owner",
      uid: "owner",
      type: "handle",
      status: "active",
    });
    batch.set(doc(db, "handles/new-owner"), {
      username: "new-owner",
      uid: "owner",
      status: "active",
    });
    batch.update(doc(db, "users/owner"), { username: "new-owner" });
    batch.update(doc(db, "publicProfiles/owner"), { username: "new-owner" });

    await assertSucceeds(batch.commit());
  });

  it("allows anyone to increment clickCount only, not other fields", async () => {
    const db = testEnv.unauthenticatedContext().firestore();

    await assertSucceeds(
      updateDoc(doc(db, "publicProfiles/owner/links/active-link"), { clickCount: 1 }),
    );
    await assertFails(
      updateDoc(doc(db, "publicProfiles/owner/links/active-link"), { title: "Hacked" }),
    );
  });
});
