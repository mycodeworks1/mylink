import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PublicProfileView } from "@/components/profile-view";
import { publicProfile } from "@/lib/mock-data";

interface PageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { username } = await params;

  if (username !== publicProfile.username) {
    return {
      title: "프로필을 찾을 수 없음 | MyLink",
    };
  }

  return {
    title: `${publicProfile.displayName} | MyLink`,
    description: publicProfile.bio,
    openGraph: {
      title: `${publicProfile.displayName} | MyLink`,
      description: publicProfile.bio,
      images: [publicProfile.photoURL],
    },
  };
}

export default async function PublicProfilePage({ params }: PageProps) {
  const { username } = await params;

  if (username !== publicProfile.username || !publicProfile.isPublic) {
    notFound();
  }

  return <PublicProfileView />;
}
