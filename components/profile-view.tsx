import Link from "next/link";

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
import { getFaviconUrl } from "@/lib/favicon";
import { activities, links, publicProfile, projects, skills } from "@/lib/mock-data";
import type { Activity, Link as ProfileLink, Project } from "@/lib/types";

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

function SkillList() {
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
}

function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Card>
      <CardHeader className="gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-muted-foreground break-words">
            {project.githubFullName}
          </span>
          {project.isFeatured ? (
            <Badge className="rounded-full border-transparent bg-accent text-accent-foreground">
              Featured
            </Badge>
          ) : null}
        </div>
        <CardTitle className="text-base font-semibold">
          {project.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-2.5">
        <p className="font-extrabold text-accent-strong">{project.summary}</p>
        <p className="text-foreground">{project.description}</p>
        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
          <span>{project.githubLanguage}</span>
          <span>{project.githubStars} stars</span>
          <span>{project.githubForks} forks</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.techStack.map((tech) => (
            <Badge key={tech} variant="secondary" className="rounded-full">
              {tech}
            </Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex flex-wrap gap-2 border-t-0 bg-transparent">
        <Link
          href={`/r/project-${project.id}?target=github`}
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          GitHub
        </Link>
        {project.demoUrl ? (
          <Link
            href={`/r/project-${project.id}?target=demo`}
            className={buttonVariants({ variant: "default", size: "lg" })}
          >
            Demo
          </Link>
        ) : null}
      </CardFooter>
    </Card>
  );
}

interface ActivityItemProps {
  activity: Activity;
}

function ActivityItem({ activity }: ActivityItemProps) {
  return (
    <article className="grid gap-2.5 rounded-lg border bg-card p-4">
      <div className="grid gap-1">
        <h3 className="text-base font-semibold">{activity.title}</h3>
        <p className="text-muted-foreground">
          {activity.role} · {activity.period}
        </p>
      </div>
      <p className="text-foreground">{activity.description}</p>
    </article>
  );
}

interface LinkItemProps {
  link: ProfileLink;
}

function LinkItem({ link }: LinkItemProps) {
  const faviconUrl = getFaviconUrl(link.urlHostname);

  return (
    <a
      href={`/r/${link.id}`}
      className="grid min-h-[74px] grid-cols-[42px_minmax(0,1fr)_24px] items-center gap-3 rounded-lg border bg-card p-3 transition hover:border-primary"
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
      <span className="grid gap-0.5">
        <strong className="text-foreground">{link.title}</strong>
        <small className="truncate text-muted-foreground">
          {link.description}
        </small>
      </span>
      <span className="text-muted-foreground" aria-hidden="true">
        ↗
      </span>
    </a>
  );
}

export function PublicProfileView() {
  const activeProjects = projects.filter((project) => project.isActive);
  const activeActivities = activities.filter((activity) => activity.isActive);
  const activeLinks = links.filter((link) => link.isActive);

  const initial = publicProfile.displayName.charAt(0);

  return (
    <main className="mx-auto grid w-[min(100%,1180px)] gap-7 px-4 pb-12 pt-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10 lg:px-8">
      <aside
        className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start"
        aria-label="프로필 요약"
      >
        <Avatar className="size-28">
          <AvatarImage
            src={publicProfile.photoURL}
            alt={`${publicProfile.displayName} 프로필 이미지`}
          />
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
        <div className="grid gap-1">
          <p className="text-xs font-extrabold uppercase text-copper">
            @{publicProfile.username}
          </p>
          <h1 className="text-3xl font-bold">{publicProfile.displayName}</h1>
          <p className="font-extrabold text-accent-strong">{publicProfile.role}</p>
        </div>
        <p className="text-muted-foreground">{publicProfile.bio}</p>
        <SkillList />
      </aside>

      <div className="grid gap-8">
        <section className="grid gap-3.5">
          <SectionHeader kicker="Projects" title="대표 프로젝트" />
          <div className="grid gap-3.5 md:grid-cols-2">
            {activeProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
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
              <LinkItem key={link.id} link={link} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
