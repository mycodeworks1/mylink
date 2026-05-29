"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Activity } from "@/lib/types";

import { ActivityPeriodPicker } from "./activity-period-picker";
import { useActionForm } from "./use-action-form";

interface ActivityCardProps {
  activity: Activity;
  saveAction: (formData: FormData) => Promise<void>;
  removeAction: (formData: FormData) => Promise<void>;
  moveAction: (formData: FormData) => Promise<void>;
}

export function ActivityCard({
  activity,
  saveAction,
  removeAction,
  moveAction,
}: ActivityCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const save = useActionForm(saveAction, { onSuccess: () => setIsEditing(false) });
  const remove = useActionForm(removeAction, {
    confirmMessage: "이 활동을 삭제할까요?",
  });

  if (isEditing) {
    return (
      <div className="grid gap-3.5 rounded-lg border-2 border-primary bg-card p-4 shadow-[5px_5px_0_var(--foreground)]">
        <form onSubmit={save.onSubmit} className="grid gap-3 md:grid-cols-2">
          <input type="hidden" name="activityId" value={activity.id} />
          
           <div className="flex gap-1.5 md:col-span-2 justify-end mb-2" aria-label="정렬">
            <Button type="button" variant="outline" size="sm" onClick={(e) => {
               e.preventDefault();
               const fd = new FormData();
               fd.append("collection", "activities");
               fd.append("itemId", activity.id);
               fd.append("direction", "up");
               moveAction(fd);
            }}>
              위로 이동
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={(e) => {
               e.preventDefault();
               const fd = new FormData();
               fd.append("collection", "activities");
               fd.append("itemId", activity.id);
               fd.append("direction", "down");
               moveAction(fd);
            }}>
              아래로 이동
            </Button>
          </div>

          <div className="grid gap-2">
            <Label htmlFor={`activity-title-${activity.id}`}>활동명</Label>
            <Input
              id={`activity-title-${activity.id}`}
              name="title"
              defaultValue={activity.title}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`activity-role-${activity.id}`}>역할</Label>
            <Input
              id={`activity-role-${activity.id}`}
              name="role"
              defaultValue={activity.role}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`activity-period-${activity.id}`}>기간</Label>
            <ActivityPeriodPicker
              id={`activity-period-${activity.id}`}
              name="period"
              defaultValue={activity.period}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor={`activity-url-${activity.id}`}>URL</Label>
            <Input
              id={`activity-url-${activity.id}`}
              name="url"
              type="url"
              defaultValue={activity.url}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor={`activity-description-${activity.id}`}>설명</Label>
            <Textarea
              id={`activity-description-${activity.id}`}
              name="description"
              defaultValue={activity.description}
              rows={3}
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={activity.isActive}
              className="size-4 accent-primary"
            />
            공개 프로필에 노출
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
                 fd.append("activityId", activity.id);
                 removeAction(fd);
              }}
            >
              삭제
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <article 
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsEditing(true);
      }}
      role="button" 
      tabIndex={0} 
      onKeyDown={(e) => { if(e.key === 'Enter' || e.key === ' ') setIsEditing(true) }} 
      className="relative group grid h-full cursor-pointer gap-2.5 rounded-lg border-2 border-foreground/85 bg-card p-4 shadow-[4px_4px_0_var(--foreground)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-primary hover:shadow-[5px_5px_0_var(--foreground)]"
    >
      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none rounded-lg z-10">
          <span className="bg-background border px-3 py-1.5 rounded-full text-sm font-bold shadow-sm">편집하기</span>
      </div>
      {!activity.isActive && (
         <div className="absolute top-2 right-2 z-20">
           <Badge variant="secondary">비공개</Badge>
         </div>
      )}
      <div className="grid gap-1 relative z-0 pointer-events-none">
        <h3 className="text-base font-semibold">{activity.title}</h3>
        <p className="text-muted-foreground">
          {[activity.role, activity.period].filter(Boolean).join(" · ")}
        </p>
      </div>
      <p className="text-foreground relative z-0 pointer-events-none">{activity.description}</p>
    </article>
  );
}
