import { DeveloperDirectory } from "@/components/developer-directory";
import { getDefaultPublicProfileBundle } from "@/lib/default-profile";
import {
  getPublicProfiles,
  getPublicProfileByUsername,
} from "@/lib/firebase/rest";
import { ownerUsername } from "@/lib/owner";

export default async function HomePage() {
  const profiles = await getPublicProfiles();
  const fallbackProfile =
    (await getPublicProfileByUsername(ownerUsername)) ??
    getDefaultPublicProfileBundle(ownerUsername);

  return <DeveloperDirectory profiles={profiles.length > 0 ? profiles : [fallbackProfile]} />;
}
