import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PublicProfileView } from "@/components/profile-view";
import { TopAuthAction } from "@/components/top-auth-action";
import { buttonVariants } from "@/components/ui/button";
import { getDefaultPublicProfileBundle } from "@/lib/default-profile";
import { getPublicProfileByUsername } from "@/lib/firebase/rest";
import { ownerUsername } from "@/lib/owner";

interface PageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { username } = await params;
  const bundle =
    (await getPublicProfileByUsername(username)) ??
    (username === ownerUsername ? getDefaultPublicProfileBundle(username) : null);

  if (!bundle) {
    return {
      title: "프로필을 찾을 수 없음 | MyLink",
    };
  }

  return {
    title: `${bundle.profile.displayName} | MyLink`,
    description: bundle.profile.bio,
    openGraph: {
      title: `${bundle.profile.displayName} | MyLink`,
      description: bundle.profile.bio,
      images: bundle.profile.photoURL ? [bundle.profile.photoURL] : [],
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;
  const bundle =
    (await getPublicProfileByUsername(username)) ??
    (username === ownerUsername ? getDefaultPublicProfileBundle(username) : null);

  if (!bundle) {
    notFound();
  }

  return (
    <>
      <Link
        href="/"
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "fixed left-4 top-4 z-40 bg-background/90 shadow-sm backdrop-blur",
        })}
      >
        Home
      </Link>
      <PublicProfileView {...bundle} />
      <TopAuthAction ownerUid={bundle.profile.uid} />
    </>
  );
}
