import { readFileSync } from "node:fs";

import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import {
  getBytes,
  ref,
  uploadString,
} from "firebase/storage";
import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";

const projectId = "mylink-rules-test";
let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId,
    storage: {
      rules: readFileSync("storage.rules", "utf8"),
      host: "127.0.0.1",
      port: 9199,
    },
  });
});

beforeEach(async () => {
  await testEnv.clearStorage();
});

afterAll(async () => {
  await testEnv.cleanup();
});

describe("Storage security rules", () => {
  it("allows owners to upload profile images and allows public reads", async () => {
    const ownerStorage = testEnv.authenticatedContext("owner").storage();
    const avatarRef = ref(
      ownerStorage,
      "users/owner/profile/avatar/avatar.png",
    );

    await assertSucceeds(
      uploadString(avatarRef, "avatar", "raw", {
        contentType: "image/png",
      }),
    );

    const publicStorage = testEnv.unauthenticatedContext().storage();
    await assertSucceeds(
      getBytes(ref(publicStorage, "users/owner/profile/avatar/avatar.png")),
    );
  });

  it("denies uploads from other users, non-images, and unsupported paths", async () => {
    const otherStorage = testEnv.authenticatedContext("other").storage();
    const ownerStorage = testEnv.authenticatedContext("owner").storage();

    await assertFails(
      uploadString(
        ref(otherStorage, "users/owner/profile/avatar/avatar.png"),
        "avatar",
        "raw",
        { contentType: "image/png" },
      ),
    );
    await assertFails(
      uploadString(
        ref(ownerStorage, "users/owner/profile/avatar/avatar.txt"),
        "not image",
        "raw",
        { contentType: "text/plain" },
      ),
    );
    await assertFails(
      uploadString(
        ref(ownerStorage, "users/owner/private/file.png"),
        "avatar",
        "raw",
        { contentType: "image/png" },
      ),
    );
  });
});
