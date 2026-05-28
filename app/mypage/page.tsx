import type { Metadata } from "next";
import Link from "next/link";

import { BrandLockup } from "@/components/brand-lockup";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getFaviconUrl } from "@/lib/favicon";
import {
  githubCandidates,
  ownerAccount,
  ownerStats,
} from "@/lib/owner-mock-data";
import {
  activities,
  links,
  publicProfile,
  projects,
  skills,
} from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
}

function StatCard({ label, value }: StatCardProps) {
  return (
    <div className="grid gap-1 rounded-lg border bg-card p-3.5">
      <span className="text-xs font-extrabold text-muted-foreground">
        {label}
      </span>
      <strong className="text-xl font-bold">{value}</strong>
    </div>
  );
}

interface KickerProps {
  children: React.ReactNode;
}

function Kicker({ children }: KickerProps) {
  return (
    <p className="text-xs font-extrabold uppercase text-copper">{children}</p>
  );
}

interface StatusBadgeProps {
  children: React.ReactNode;
}

function StatusBadge({ children }: StatusBadgeProps) {
  return (
    <Badge className="rounded-full border-transparent bg-accent text-accent-foreground">
      {children}
    </Badge>
  );
}

const navItems: { href: string; label: string; active?: boolean }[] = [
  { href: "#home", label: "홈", active: true },
  { href: "#profile", label: "프로필" },
  { href: "#projects", label: "프로젝트" },
  { href: "#links", label: "링크" },
  { href: "#activities", label: "활동" },
  { href: "#account", label: "계정" },
];

export const metadata: Metadata = {
  title: "MyPage | MyLink",
};

export default function MyPage() {
  const initial = publicProfile.displayName.charAt(0);

  return (
    <main className="grid min-h-screen lg:grid-cols-[236px_minmax(0,1fr)]">
      <aside className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b bg-background/95 px-4 py-3 backdrop-blur lg:sticky lg:top-0 lg:h-screen lg:flex-col lg:items-stretch lg:justify-start lg:border-r lg:border-b-0 lg:py-[22px]">
        <BrandLockup />
        <nav
          className="flex gap-1.5 overflow-x-auto lg:grid lg:gap-1"
          aria-label="MyPage sections"
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-2.5 py-2 text-sm font-extrabold text-muted-foreground hover:bg-accent hover:text-accent-strong",
                item.active && "bg-accent text-accent-strong"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </aside>

      <section className="mx-auto grid w-[min(100%,1040px)] gap-6 px-4 pb-14 pt-5 lg:px-8 lg:pt-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="grid gap-1">
            <Kicker>Owner workspace</Kicker>
            <h1 className="text-3xl font-bold">MyPage</h1>
          </div>
          <Link
            href={publicProfile.publicUrl}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            공개 프로필 보기
          </Link>
        </header>

        <section
          id="home"
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-[18px] scroll-mt-[88px]"
        >
          <div className="flex items-center gap-3">
            <Avatar className="size-[58px]">
              <AvatarImage src={publicProfile.photoURL} alt="" />
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <div className="grid gap-1">
              <h2 className="text-xl font-bold">{publicProfile.displayName}</h2>
              <p className="text-muted-foreground">
                @{publicProfile.username} · {publicProfile.publicUrl}
              </p>
            </div>
          </div>
          <div className="grid w-full grid-cols-2 gap-2.5 md:w-auto md:grid-cols-5">
            <StatCard
              label="프로필 완성도"
              value={`${ownerStats.profileComplete}%`}
            />
            <StatCard label="스킬" value={ownerStats.skills} />
            <StatCard label="프로젝트" value={ownerStats.projects} />
            <StatCard label="링크" value={ownerStats.links} />
            <StatCard label="활동" value={ownerStats.activities} />
          </div>
        </section>

        <section id="profile" className="grid gap-3.5 scroll-mt-[88px]">
          <div className="grid gap-1">
            <Kicker>Profile</Kicker>
            <h2 className="text-xl font-bold">프로필 및 스킬</h2>
          </div>
          <div className="grid gap-3.5 md:grid-cols-[minmax(0,1.25fr)_minmax(260px,0.75fr)]">
            <div className="grid gap-3.5 rounded-lg border bg-card p-4">
              <div className="grid gap-2">
                <Label htmlFor="profile-name">이름</Label>
                <Input id="profile-name" defaultValue={publicProfile.displayName} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="profile-bio">소개글</Label>
                <Textarea id="profile-bio" defaultValue={publicProfile.bio} rows={5} />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="lg">저장</Button>
                <Button variant="outline">취소</Button>
              </div>
            </div>
            <div className="grid gap-3.5 rounded-lg border bg-card p-4">
              <div className="grid gap-2">
                <Label htmlFor="profile-skill">스킬 태그</Label>
                <Input id="profile-skill" defaultValue="Next.js" />
              </div>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="secondary"
                    className="rounded-full"
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="grid gap-3.5 scroll-mt-[88px]">
          <div className="flex items-center justify-between gap-4">
            <div className="grid gap-1">
              <Kicker>GitHub projects</Kicker>
              <h2 className="text-xl font-bold">프로젝트 관리</h2>
            </div>
            <Button size="lg">GitHub에서 가져오기</Button>
          </div>

          <div className="grid gap-3 rounded-lg border bg-card p-4">
            <div className="grid gap-2">
              <Label htmlFor="github-username">GitHub username</Label>
              <Input id="github-username" defaultValue="yoocheolmin" />
            </div>
            <div className="grid gap-2.5">
              {githubCandidates.map((repo) => (
                <article
                  key={repo.id}
                  className="grid items-center gap-3.5 rounded-lg border bg-card p-3.5 md:grid-cols-[minmax(0,1fr)_auto]"
                >
                  <div className="grid gap-1">
                    <strong className="text-foreground">{repo.fullName}</strong>
                    <p className="text-muted-foreground">{repo.description}</p>
                    <small className="text-muted-foreground">
                      {repo.language} · {repo.stars} stars ·{" "}
                      {repo.topics.join(", ")}
                    </small>
                  </div>
                  <StatusBadge>{repo.status}</StatusBadge>
                </article>
              ))}
            </div>
          </div>

          <div className="grid gap-2.5">
            {projects.map((project) => (
              <article
                key={project.id}
                className="grid items-center gap-3.5 rounded-lg border bg-card p-3.5 md:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div className="grid gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {project.githubFullName}
                    </span>
                    <StatusBadge>
                      {project.isActive ? "활성" : "비활성"}
                    </StatusBadge>
                  </div>
                  <h3 className="text-base font-semibold">{project.title}</h3>
                  <p className="text-muted-foreground">{project.summary}</p>
                </div>
                <div className="flex gap-1.5">
                  <Button variant="outline">수정</Button>
                  <Button variant="destructive">삭제</Button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="links" className="grid gap-3.5 scroll-mt-[88px]">
          <div className="flex items-center justify-between gap-4">
            <div className="grid gap-1">
              <Kicker>Links</Kicker>
              <h2 className="text-xl font-bold">링크 관리</h2>
            </div>
            <Button size="lg">링크 추가</Button>
          </div>
          <div className="grid gap-2.5">
            {links.map((link) => {
              const faviconUrl = getFaviconUrl(link.urlHostname);

              return (
                <article
                  key={link.id}
                  className="grid items-center gap-3.5 rounded-lg border bg-card p-3.5 md:grid-cols-[42px_minmax(0,1fr)_auto]"
                >
                  <span
                    className="grid size-10 place-items-center rounded-lg border bg-surface-muted"
                    aria-hidden="true"
                  >
                    {faviconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={faviconUrl} alt="" className="size-6" />
                    ) : (
                      <span>↗</span>
                    )}
                  </span>
                  <div className="grid gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {link.urlHostname}
                      </span>
                      <StatusBadge>
                        {link.isActive ? "활성" : "비활성"}
                      </StatusBadge>
                    </div>
                    <h3 className="text-base font-semibold">{link.title}</h3>
                    <p className="text-muted-foreground">{link.description}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button variant="outline">수정</Button>
                    <Button variant="destructive">삭제</Button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="activities" className="grid gap-3.5 scroll-mt-[88px]">
          <div className="flex items-center justify-between gap-4">
            <div className="grid gap-1">
              <Kicker>Activities</Kicker>
              <h2 className="text-xl font-bold">활동 관리</h2>
            </div>
            <Button size="lg">활동 추가</Button>
          </div>
          <div className="grid gap-2.5">
            {activities.map((activity) => (
              <article
                key={activity.id}
                className="grid items-center gap-3.5 rounded-lg border bg-card p-3.5 md:grid-cols-[minmax(0,1fr)_auto]"
              >
                <div className="grid gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {activity.period}
                    </span>
                    <StatusBadge>
                      {activity.isActive ? "활성" : "비활성"}
                    </StatusBadge>
                  </div>
                  <h3 className="text-base font-semibold">{activity.title}</h3>
                  <p className="text-muted-foreground">
                    {activity.role} · {activity.description}
                  </p>
                </div>
                <div className="flex gap-1.5">
                  <Button variant="outline">수정</Button>
                  <Button variant="destructive">삭제</Button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="account" className="grid gap-3.5 scroll-mt-[88px]">
          <div className="grid gap-1">
            <Kicker>Account</Kicker>
            <h2 className="text-xl font-bold">계정</h2>
          </div>
          <div className="grid gap-3.5 rounded-lg border bg-card p-4">
            <div className="grid gap-2">
              <Label htmlFor="account-email">Google 계정</Label>
              <Input id="account-email" defaultValue={ownerAccount.email} readOnly />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="account-handle">현재 핸들</Label>
              <Input
                id="account-handle"
                defaultValue={ownerAccount.username}
                readOnly
              />
            </div>
            <div className="rounded-lg border border-[#f0c4bd] bg-danger-soft p-3 text-sm text-[#873131]">
              계정 탈퇴는 사용자 문서, 공개 프로필, 링크, 프로젝트, 활동, 통계,
              Storage 이미지를 서버에서 연쇄 삭제해야 합니다.
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline">로그아웃</Button>
              <Button
                variant="destructive"
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                계정 탈퇴
              </Button>
            </div>
          </div>
        </section>
      </section>
    </main>
  );
}
