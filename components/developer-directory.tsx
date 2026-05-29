import Link from "next/link";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { TopAuthAction } from "@/components/top-auth-action";
import type { PublicProfileBundle } from "@/lib/types";

interface DeveloperDirectoryProps {
  profiles: PublicProfileBundle[];
}

export function DeveloperDirectory({ profiles }: DeveloperDirectoryProps) {
  return (
    <main className="mx-auto grid min-h-screen w-[min(100%,960px)] content-start gap-7 px-4 py-16 md:px-6 md:py-20">
      <TopAuthAction />

      <header className="grid gap-2">
        <p className="text-xs font-extrabold uppercase text-copper">MyLink</p>
        <h1 className="text-3xl font-bold leading-tight">친구 개발자를 찾아보세요.</h1>
        <p className="max-w-[560px] text-muted-foreground">
          함께 작업하거나 참고할 수 있는 개발자 프로필을 모아둔 공간입니다.
        </p>
      </header>

      <section className="grid gap-3" aria-label="개발자 프로필 목록">
        {profiles.map(({ profile, skills, projects, links }) => {
          const initial = profile.displayName.charAt(0);

          return (
            <Link
              key={profile.username}
              href={`/${profile.username}`}
              className="block rounded-lg outline-none transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <Card className="transition hover:ring-primary">
                <CardContent className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
                  <Avatar className="size-16">
                    <AvatarImage
                      src={profile.photoURL}
                      alt={`${profile.displayName} 프로필 이미지`}
                    />
                    <AvatarFallback>{initial}</AvatarFallback>
                  </Avatar>

                  <div className="grid gap-2">
                    <div className="grid gap-1">
                      <p className="text-xs font-extrabold uppercase text-copper">
                        @{profile.username}
                      </p>
                      <h2 className="text-xl font-bold">{profile.displayName}</h2>
                      <p className="font-extrabold text-accent-strong">
                        {profile.role}
                      </p>
                    </div>
                    <p className="line-clamp-2 text-muted-foreground">{profile.bio}</p>
                    <div className="flex flex-wrap gap-2">
                      {skills.slice(0, 4).map((skill) => (
                        <Badge key={skill} variant="secondary" className="rounded-full">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm md:w-[148px] md:grid-cols-1">
                    <div className="rounded-md border-2 border-foreground/70 bg-surface-muted p-2 shadow-[2px_2px_0_var(--foreground)]">
                      <strong>{projects.length}</strong>
                      <p className="text-muted-foreground">Projects</p>
                    </div>
                    <div className="rounded-md border-2 border-foreground/70 bg-surface-muted p-2 shadow-[2px_2px_0_var(--foreground)]">
                      <strong>{links.length}</strong>
                      <p className="text-muted-foreground">Links</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}

        {profiles.length === 1 ? (
          <Card className="border-dashed bg-transparent">
            <CardContent>
              <div className="grid gap-1 text-sm text-muted-foreground">
                <p className="font-semibold text-foreground">다음 개발자 프로필</p>
                <p>친구 개발자 프로필을 추가하면 이 목록에 함께 표시됩니다.</p>
              </div>
            </CardContent>
          </Card>
        ) : null}
      </section>
    </main>
  );
}
