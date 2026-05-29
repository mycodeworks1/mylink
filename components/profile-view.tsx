import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TrackedLink } from "@/components/tracked-link";
import { getFaviconUrl } from "@/lib/favicon";
import type {
  Activity,
  Link as ProfileLink,
  Project,
  PublicProfileBundle,
} from "@/lib/types";

interface SectionHeaderProps {
  kicker: string;
  title: string;
}

function SectionHeader({ kicker, title }: SectionHeaderProps) {
  return (
    <div className="grid gap-1">
      <p className="text-xs font-extrabold uppercase text-copper">{kicker}</p>
      <h2 className="text-xl font-bold">{title}</h2>
    </div>
  );
}

function SkillList({ skills }: { skills: string[] }) {
  return (
    <div className="flex flex-wrap gap-2" aria-label="기술 스택">
      {skills.map((skill) => (
        <Badge key={skill} variant="secondary" className="rounded-full">
          {skill}
        </Badge>
      ))}
    </div>
  );
}

interface ProjectCardProps {
  project: Project;
  ownerUid: string;
}

function ProjectCard({ project, ownerUid }: ProjectCardProps) {
  const hasGithubStats = Boolean(project.githubLanguage);

  return (
    <Card>
      <CardHeader className="gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {project.githubFullName ? (
            <span className="text-sm text-muted-foreground break-words">
              {project.githubFullName}
            </span>
          ) : (
            <span />
          )}
          {project.isFeatured ? (
            <Badge className="rounded-full border-transparent bg-accent text-accent-foreground">
              Featured
            </Badge>
          ) : null}
        </div>
        <CardTitle className="text-base font-semibold">{project.title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2.5">
        {project.summary ? (
          <p className="font-extrabold text-accent-strong">{project.summary}</p>
        ) : null}
        {project.description ? (
          <p className="text-foreground">{project.description}</p>
        ) : null}
        {hasGithubStats ? (
          <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
            <span>{project.githubLanguage}</span>
            <span>{project.githubStars ?? 0} stars</span>
            <span>{project.githubForks ?? 0} forks</span>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <Badge key={tech} variant="secondary" className="rounded-full">
              {tech}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 border-t-0 bg-transparent">
        {project.githubUrl ? (
          <TrackedLink
            ownerUid={ownerUid}
            kind="project"
            id={project.id}
            url={project.githubUrl}
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            GitHub
          </TrackedLink>
        ) : null}
        {project.demoUrl ? (
          <TrackedLink
            ownerUid={ownerUid}
            kind="project"
            id={project.id}
            url={project.demoUrl}
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Demo
          </TrackedLink>
        ) : null}
      </CardFooter>
    </Card>
  );
}

function ActivityItem({ activity }: { activity: Activity }) {
  return (
    <article className="grid gap-2.5 rounded-lg border-2 border-foreground/85 bg-card p-4 shadow-[4px_4px_0_var(--foreground)]">
      <div className="grid gap-1">
        <h3 className="text-base font-semibold">{activity.title}</h3>
        <p className="text-muted-foreground">
          {[activity.role, activity.period].filter(Boolean).join(" · ")}
        </p>
      </div>
      <p className="text-foreground">{activity.description}</p>
    </article>
  );
}

interface LinkItemProps {
  link: ProfileLink;
  ownerUid: string;
}

function LinkItem({ link, ownerUid }: LinkItemProps) {
  const faviconUrl = getFaviconUrl(link.urlHostname);

  return (
    <TrackedLink
      ownerUid={ownerUid}
      kind="link"
      id={link.id}
      url={link.url}
      className="grid min-h-[74px] grid-cols-[42px_minmax(0,1fr)_24px] items-center gap-3 rounded-lg border-2 border-foreground/85 bg-card p-3 shadow-[4px_4px_0_var(--foreground)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-primary hover:shadow-[5px_5px_0_var(--foreground)]"
    >
      <span
        className="grid size-10 place-items-center rounded-md border-2 border-foreground/70 bg-surface-muted"
        aria-hidden="true"
      >
        {faviconUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={faviconUrl} alt="" className="size-6" />
        ) : (
          <span>↗</span>
        )}
      </span>
      <span className="grid gap-0.5">
        <strong className="text-foreground">{link.title}</strong>
        <small className="truncate text-muted-foreground">{link.description}</small>
      </span>
      <span className="text-muted-foreground" aria-hidden="true">
        ↗
      </span>
    </TrackedLink>
  );
}

export function PublicProfileView({
  profile,
  skills,
  links,
  projects,
  activities,
}: PublicProfileBundle) {
  const activeProjects = projects.filter((project) => project.isActive);
  const activeActivities = activities.filter((activity) => activity.isActive);
  const activeLinks = links.filter((link) => link.isActive);
  const initial = profile.displayName.charAt(0);

  return (
    <main className="mx-auto grid w-[min(100%,1180px)] gap-7 px-4 pb-12 pt-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10 lg:px-8">
      <aside
        className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start"
        aria-label="프로필 요약"
      >
        <Avatar className="size-28">
          <AvatarImage
            src={profile.photoURL}
            alt={`${profile.displayName} 프로필 이미지`}
          />
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
        <div className="grid gap-1">
          <p className="text-xs font-extrabold uppercase text-copper">
            @{profile.username}
          </p>
          <h1 className="text-3xl font-bold">{profile.displayName}</h1>
          <p className="font-extrabold text-accent-strong">{profile.role}</p>
        </div>
        <p className="text-muted-foreground">{profile.bio}</p>
        <SkillList skills={skills} />
      </aside>

      <div className="grid gap-8">
        <section className="grid gap-3.5">
          <SectionHeader kicker="Projects" title="대표 프로젝트" />
          <div className="grid gap-3.5 md:grid-cols-2">
            {activeProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                ownerUid={profile.uid}
              />
            ))}
          </div>
        </section>

        <section className="grid gap-2.5">
          <SectionHeader kicker="Activities" title="활동" />
          <div className="grid gap-2.5">
            {activeActivities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        </section>

        <section className="grid gap-2.5">
          <SectionHeader kicker="Links" title="링크" />
          <div className="grid gap-2.5">
            {activeLinks.map((link) => (
              <LinkItem key={link.id} link={link} ownerUid={profile.uid} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
