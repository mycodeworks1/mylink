"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Project } from "@/lib/types";

import { useActionForm } from "./use-action-form";

interface ProjectCardProps {
  project: Project;
  saveAction: (formData: FormData) => Promise<void>;
  removeAction: (formData: FormData) => Promise<void>;
  moveAction: (formData: FormData) => Promise<void>;
}

export function ProjectCard({
  project,
  saveAction,
  removeAction,
  moveAction,
}: ProjectCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const save = useActionForm(saveAction, { onSuccess: () => setIsEditing(false) });
  const remove = useActionForm(removeAction, {
    confirmMessage: "이 프로젝트를 삭제할까요?",
  });

  const hasGithubStats = Boolean(project.githubLanguage);

  if (isEditing) {
    return (
      <Card className="p-4 border-primary">
        <form onSubmit={save.onSubmit} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="projectId" value={project.id} />
          
          <div className="flex gap-1.5 md:col-span-2 justify-end mb-2" aria-label="정렬">
            <Button type="button" variant="outline" size="sm" onClick={(e) => {
               e.preventDefault();
               const fd = new FormData();
               fd.append("collection", "projects");
               fd.append("itemId", project.id);
               fd.append("direction", "up");
               moveAction(fd);
            }}>
              위로 이동
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={(e) => {
               e.preventDefault();
               const fd = new FormData();
               fd.append("collection", "projects");
               fd.append("itemId", project.id);
               fd.append("direction", "down");
               moveAction(fd);
            }}>
              아래로 이동
            </Button>
          </div>

          <div className="grid gap-2">
            <Label htmlFor={`project-title-${project.id}`}>제목</Label>
            <Input
              id={`project-title-${project.id}`}
              name="title"
              defaultValue={project.title}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`project-tech-${project.id}`}>기술 스택</Label>
            <Input
              id={`project-tech-${project.id}`}
              name="techStack"
              defaultValue={project.techStack.join(", ")}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor={`project-summary-${project.id}`}>요약</Label>
            <Input
              id={`project-summary-${project.id}`}
              name="summary"
              defaultValue={project.summary}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor={`project-description-${project.id}`}>설명</Label>
            <Textarea
              id={`project-description-${project.id}`}
              name="description"
              defaultValue={project.description}
              rows={3}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor={`project-github-${project.id}`}>GitHub URL</Label>
            <Input
              id={`project-github-${project.id}`}
              name="githubUrl"
              type="url"
              defaultValue={project.githubUrl}
              placeholder="https://github.com/owner/repo"
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor={`project-demo-${project.id}`}>Demo URL</Label>
            <Input
              id={`project-demo-${project.id}`}
              name="demoUrl"
              type="url"
              defaultValue={project.demoUrl}
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={project.isActive}
              className="size-4 accent-primary"
            />
            공개 프로필에 노출
          </label>
          <label className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
            <input
              type="checkbox"
              name="isFeatured"
              defaultChecked={project.isFeatured}
              className="size-4 accent-primary"
            />
            대표 프로젝트
          </label>
          {save.message ? (
            <p className="text-sm text-destructive md:col-span-2">{save.message}</p>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-2 md:col-span-2 mt-4 pt-4 border-t">
            <div className="flex gap-2">
              <Button type="submit" variant="default" disabled={save.isPending}>
                {save.isPending ? "저장 중" : "저장"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsEditing(false)}
                disabled={save.isPending}
              >
                취소
              </Button>
            </div>
            <Button
              type="button"
              variant="destructive"
              disabled={remove.isPending}
              onClick={(e) => {
                 e.preventDefault();
                 const fd = new FormData();
                 fd.append("projectId", project.id);
                 removeAction(fd);
              }}
            >
              삭제
            </Button>
          </div>
        </form>
      </Card>
    );
  }

  return (
    <div 
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsEditing(true);
      }}
      role="button" 
      tabIndex={0} 
      onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') setIsEditing(true) }} 
      className="relative group flex h-full cursor-pointer flex-col overflow-hidden rounded-lg border-2 border-foreground/85 bg-card text-card-foreground shadow-[5px_5px_0_var(--foreground)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-primary hover:shadow-[6px_6px_0_var(--foreground)]"
    >
       <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none z-10">
          <span className="bg-background border px-3 py-1.5 rounded-full text-sm font-bold shadow-sm">편집하기</span>
       </div>
       {!project.isActive && (
         <div className="absolute top-2 right-2 z-20">
           <Badge variant="secondary">비공개</Badge>
         </div>
       )}
      <CardHeader className="gap-2.5 relative z-0 pointer-events-none">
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
      <CardContent className="grid gap-2.5 flex-1 relative z-0 pointer-events-none">
        {project.summary ? (
          <p className="font-extrabold text-accent-strong">{project.summary}</p>
        ) : null}
        {project.description ? (
          <p className="text-foreground line-clamp-3">{project.description}</p>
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
    </div>
  );
}
