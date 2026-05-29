"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { AuthProvider, useAuth } from "@/components/auth-provider";
import { ActivityCard } from "@/components/mypage/activity-card";
import { ActivityPeriodPicker } from "@/components/mypage/activity-period-picker";
import { AccountDangerZone } from "@/components/mypage/account-danger-zone";
import { CollapsibleForm } from "@/components/mypage/collapsible-form";
import { InlineProfileEditor } from "@/components/mypage/inline-profile-editor";
import { ProjectCard } from "@/components/mypage/project-card";
import { SortableLinkList } from "@/components/mypage/sortable-link-list";
import { useOwnerData } from "@/components/mypage/use-owner-data";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  addActivity,
  addLink,
  addProject,
  addSkill,
  moveItem,
  removeActivity,
  removeLink,
  removeProject,
  removeSkill,
  updateActivity,
  updateLink,
  updateProfile,
  updateProject,
  uploadProfilePhoto,
} from "@/lib/firebase/data-client";

function toStringArray(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function SectionHeader({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="grid gap-1">
      <p className="text-xs font-extrabold uppercase text-copper">{kicker}</p>
      <h2 className="text-xl font-bold">{title}</h2>
    </div>
  );
}

function MyPageContent() {
  const router = useRouter();
  const { user, loading, signOutUser } = useAuth();
  const owner = useOwnerData(user?.uid);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/");
      return;
    }
    if (!owner.loading && !owner.isOnboarded) {
      router.replace("/onboarding");
    }
  }, [loading, user, owner.loading, owner.isOnboarded, router]);

  if (loading || !user || owner.loading || !owner.profile || !owner.isOnboarded) {
    return (
      <main className="grid min-h-screen place-items-center px-4 py-8">
        <p className="text-muted-foreground">불러오는 중…</p>
      </main>
    );
  }

  const { profile, skills, links, projects, activities } = owner;
  const handleAddLink = (fd: FormData) =>
    addLink(user.uid, {
      title: String(fd.get("title") ?? ""),
      url: String(fd.get("url") ?? ""),
      description: String(fd.get("description") ?? ""),
    });

  const handleAddProject = (fd: FormData) =>
    addProject(user.uid, {
      title: String(fd.get("title") ?? ""),
      summary: String(fd.get("summary") ?? ""),
      description: String(fd.get("description") ?? ""),
      techStack: toStringArray(fd.get("techStack")),
      githubUrl: String(fd.get("githubUrl") ?? ""),
      demoUrl: String(fd.get("demoUrl") ?? ""),
    });

  const handleAddActivity = (fd: FormData) =>
    addActivity(user.uid, {
      title: String(fd.get("title") ?? ""),
      role: String(fd.get("role") ?? ""),
      period: String(fd.get("period") ?? ""),
      description: String(fd.get("description") ?? ""),
      url: String(fd.get("url") ?? ""),
    });

  const handleSaveLink = (fd: FormData) =>
    updateLink(user.uid, String(fd.get("linkId") ?? ""), {
      title: String(fd.get("title") ?? ""),
      url: String(fd.get("url") ?? ""),
      description: String(fd.get("description") ?? ""),
      isActive: fd.get("isActive") === "on",
    });
  const handleRemoveLink = (fd: FormData) =>
    removeLink(user.uid, String(fd.get("linkId") ?? ""));

  const handleSaveProject = (fd: FormData) =>
    updateProject(user.uid, String(fd.get("projectId") ?? ""), {
      title: String(fd.get("title") ?? ""),
      summary: String(fd.get("summary") ?? ""),
      description: String(fd.get("description") ?? ""),
      techStack: toStringArray(fd.get("techStack")),
      githubUrl: String(fd.get("githubUrl") ?? ""),
      demoUrl: String(fd.get("demoUrl") ?? ""),
      isActive: fd.get("isActive") === "on",
      isFeatured: fd.get("isFeatured") === "on",
    });
  const handleRemoveProject = (fd: FormData) =>
    removeProject(user.uid, String(fd.get("projectId") ?? ""));

  const handleSaveActivity = (fd: FormData) =>
    updateActivity(user.uid, String(fd.get("activityId") ?? ""), {
      title: String(fd.get("title") ?? ""),
      role: String(fd.get("role") ?? ""),
      period: String(fd.get("period") ?? ""),
      description: String(fd.get("description") ?? ""),
      url: String(fd.get("url") ?? ""),
      isActive: fd.get("isActive") === "on",
    });
  const handleRemoveActivity = (fd: FormData) =>
    removeActivity(user.uid, String(fd.get("activityId") ?? ""));

  const handleMove = (fd: FormData) =>
    moveItem(
      user.uid,
      String(fd.get("collection") ?? "") as "links" | "projects" | "activities",
      String(fd.get("itemId") ?? ""),
      String(fd.get("direction") ?? "") as "up" | "down",
    );

  return (
    <main className="mx-auto grid w-[min(100%,1180px)] gap-7 px-4 pb-12 pt-5 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-10 lg:px-8">
      {/* Settings / Actions Overlay Container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
         <Link
            href={`/${profile.username}`}
            className={buttonVariants({ variant: "default", size: "sm" })}
            target="_blank"
          >
            공개 프로필 보기
          </Link>
          <button
             onClick={() => { signOutUser(); router.push("/"); }}
             className={buttonVariants({ variant: "destructive", size: "sm" })}
          >
            로그아웃
          </button>
      </div>

      <InlineProfileEditor
        profile={profile}
        skills={skills}
        saveProfileAction={(fd) => updateProfile(user.uid, {
          username: String(fd.get("username") ?? ""),
          displayName: String(fd.get("displayName") ?? ""),
          role: String(fd.get("role") ?? ""),
          bio: String(fd.get("bio") ?? ""),
          location: String(fd.get("location") ?? ""),
        })}
        uploadPhotoAction={async (fd) => {
          const file = fd.get("photo");
          if (file instanceof File) await uploadProfilePhoto(user.uid, file);
        }}
        addSkillAction={(fd) => addSkill(user.uid, String(fd.get("label") ?? ""))}
        removeSkillAction={(fd) => removeSkill(user.uid, String(fd.get("label") ?? ""))}
      />

      <div className="grid gap-8">
        <section className="grid gap-3.5">
          <SectionHeader kicker="Projects" title="대표 프로젝트" />
          <div className="grid gap-3.5 md:grid-cols-2">
            {projects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                saveAction={handleSaveProject}
                removeAction={handleRemoveProject}
                moveAction={handleMove}
              />
            ))}
            <CollapsibleForm
              triggerLabel="프로젝트"
              submitLabel="프로젝트 저장"
              action={handleAddProject}
              formClassName="grid gap-3 md:grid-cols-2 md:col-span-2"
            >
              <div className="grid gap-2">
                <Label htmlFor="new-project-title">제목</Label>
                <Input id="new-project-title" name="title" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-project-tech">기술 스택</Label>
                <Input
                  id="new-project-tech"
                  name="techStack"
                  placeholder="Next.js, Firebase"
                />
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="new-project-summary">요약</Label>
                <Input id="new-project-summary" name="summary" />
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="new-project-description">설명</Label>
                <Textarea id="new-project-description" name="description" rows={3} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-project-github">GitHub URL</Label>
                <Input
                  id="new-project-github"
                  name="githubUrl"
                  type="url"
                  placeholder="https://github.com/owner/repo"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-project-demo">Demo URL</Label>
                <Input id="new-project-demo" name="demoUrl" type="url" />
              </div>
            </CollapsibleForm>
          </div>
        </section>

        <section className="grid gap-2.5">
          <SectionHeader kicker="Activities" title="활동" />
          <div className="grid gap-2.5">
            {activities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
                saveAction={handleSaveActivity}
                removeAction={handleRemoveActivity}
                moveAction={handleMove}
              />
            ))}
            <CollapsibleForm
              triggerLabel="활동"
              submitLabel="활동 저장"
              action={handleAddActivity}
              formClassName="grid gap-3 md:grid-cols-2"
            >
              <div className="grid gap-2">
                <Label htmlFor="new-activity-title">활동명</Label>
                <Input id="new-activity-title" name="title" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-activity-role">역할</Label>
                <Input id="new-activity-role" name="role" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-activity-period">기간</Label>
                <ActivityPeriodPicker
                  id="new-activity-period"
                  name="period"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-activity-url">URL</Label>
                <Input id="new-activity-url" name="url" type="url" />
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="new-activity-description">설명</Label>
                <Textarea id="new-activity-description" name="description" rows={3} />
              </div>
            </CollapsibleForm>
          </div>
        </section>

        <section className="grid gap-2.5">
          <SectionHeader kicker="Links" title="링크" />
          <div className="grid gap-2.5">
            <SortableLinkList
              initialLinks={links}
              uid={user.uid}
              saveAction={handleSaveLink}
              removeAction={handleRemoveLink}
            />
            <CollapsibleForm
              triggerLabel="링크"
              submitLabel="링크 저장"
              action={handleAddLink}
              formClassName="grid gap-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]"
            >
              <div className="grid gap-2">
                <Label htmlFor="new-link-title">링크 제목</Label>
                <Input id="new-link-title" name="title" placeholder="GitHub" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-link-url">URL</Label>
                <Input
                  id="new-link-url"
                  name="url"
                  type="url"
                  placeholder="https://github.com/username"
                  required
                />
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="new-link-description">설명</Label>
                <Input
                  id="new-link-description"
                  name="description"
                  placeholder="방문자에게 표시할 짧은 설명"
                />
              </div>
            </CollapsibleForm>
          </div>
        </section>

        <AccountDangerZone uid={user.uid} username={profile.username} />
      </div>
    </main>
  );
}

export default function MyPage() {
  return (
    <AuthProvider>
      <MyPageContent />
    </AuthProvider>
  );
}
