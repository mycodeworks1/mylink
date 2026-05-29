import { DeveloperDirectory } from "@/components/developer-directory";
import { getDefaultPublicProfileBundle } from "@/lib/default-profile";
import { getPublicProfiles } from "@/lib/firebase/rest";

export default async function LoginPage() {
  const profiles = await getPublicProfiles();

  return (
    <DeveloperDirectory
      profiles={profiles.length > 0 ? profiles : [getDefaultPublicProfileBundle()]}
    />
  );
}
