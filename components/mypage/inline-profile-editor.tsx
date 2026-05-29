"use client";

import { useRef, useState, useTransition } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { PublicProfile } from "@/lib/types";

import { useActionForm } from "./use-action-form";

interface InlineProfileEditorProps {
  profile: PublicProfile;
  skills: string[];
  saveProfileAction: (formData: FormData) => Promise<void>;
  uploadPhotoAction: (formData: FormData) => Promise<void>;
  addSkillAction: (formData: FormData) => Promise<void>;
  removeSkillAction: (formData: FormData) => Promise<void>;
}

export function InlineProfileEditor({
  profile,
  skills,
  saveProfileAction,
  uploadPhotoAction,
  addSkillAction,
  removeSkillAction,
}: InlineProfileEditorProps) {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const saveProfile = useActionForm(saveProfileAction, { onSuccess: () => setIsEditingProfile(false) });
  
  const addSkill = useActionForm(addSkillAction);
  const removeSkill = useActionForm(removeSkillAction);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, startUpload] = useTransition();

  const initial = profile.displayName.charAt(0);

  function handlePhotoUpload(file: File | null) {
    if (!file || !file.type.startsWith("image/")) return;
    
    const formData = new FormData();
    formData.set("photo", file);
    
    startUpload(async () => {
      try {
        await uploadPhotoAction(formData);
      } catch {
        alert("이미지 업로드에 실패했습니다.");
      }
    });
  }

  return (
    <aside className="flex flex-col gap-4 lg:sticky lg:top-8 lg:self-start" aria-label="프로필 요약">
      <div className="relative w-fit">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={fileInputRef}
          onChange={(e) => handlePhotoUpload(e.target.files?.[0] ?? null)}
        />
        <Avatar 
          className={`size-28 relative group cursor-pointer ${isUploading ? "opacity-50" : ""}`}
          onClick={() => fileInputRef.current?.click()}
        >
          <AvatarImage src={profile.photoURL} alt="" />
          <AvatarFallback>{initial}</AvatarFallback>
          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-full text-white text-xs font-bold z-10">
            {isUploading ? "업로드 중..." : "사진 변경"}
          </div>
        </Avatar>
      </div>

      {isEditingProfile ? (
        <form onSubmit={saveProfile.onSubmit} className="grid gap-3 rounded-lg border-2 border-primary bg-card p-4 shadow-[5px_5px_0_var(--foreground)]">
          <div className="grid gap-2">
            <Input name="displayName" defaultValue={profile.displayName} placeholder="이름" required />
          </div>
          <div className="grid gap-2">
            <Input
              name="username"
              defaultValue={profile.username}
              placeholder="핸들"
              minLength={3}
              maxLength={24}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              required
            />
          </div>
          <div className="grid gap-2">
            <Input name="role" defaultValue={profile.role} placeholder="역할 (예: 프론트엔드 엔지니어)" />
          </div>
          <div className="grid gap-2">
            <Input name="location" defaultValue={profile.location} placeholder="지역 (예: 서울, 대한민국)" />
          </div>
          <div className="grid gap-2">
            <Textarea name="bio" defaultValue={profile.bio} placeholder="소개글" rows={3} />
          </div>
          {saveProfile.message && <p className="text-sm text-destructive">{saveProfile.message}</p>}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saveProfile.isPending}>저장</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditingProfile(false)}>취소</Button>
          </div>
        </form>
      ) : (
        <div 
          onClick={(e) => {
             e.preventDefault();
             e.stopPropagation();
             setIsEditingProfile(true);
          }} 
          className="group relative -mx-3 -my-2 cursor-pointer rounded-lg border-2 border-transparent p-3 transition-all hover:border-foreground/70 hover:bg-accent/70 hover:shadow-[4px_4px_0_var(--foreground)]"
        >
          <div className="grid gap-1 pointer-events-none">
            <p className="text-xs font-extrabold uppercase text-copper">@{profile.username}</p>
            <h1 className="text-3xl font-bold">{profile.displayName}</h1>
            <p className="font-extrabold text-accent-strong">{profile.role || "역할을 입력하세요"}</p>
          </div>
          <p className="text-muted-foreground mt-4 pointer-events-none whitespace-pre-wrap">
            {profile.bio || "소개를 입력하세요"}
          </p>
           <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <span className="bg-background border px-2 py-1 rounded text-xs font-bold shadow-sm">편집</span>
           </div>
        </div>
      )}

      <div className="grid gap-3 mt-4">
        <form onSubmit={addSkill.onSubmit} className="flex gap-2">
          <Input name="label" placeholder="스킬 태그 추가..." className="h-8 text-sm" required />
          <Button type="submit" variant="secondary" size="sm" disabled={addSkill.isPending}>추가</Button>
        </form>
        {addSkill.message && <p className="text-sm text-destructive">{addSkill.message}</p>}
        
        <div className="flex flex-wrap gap-2" aria-label="기술 스택">
          {skills.map((skill) => (
            <form key={skill} onSubmit={removeSkill.onSubmit}>
               <input type="hidden" name="label" value={skill} />
               <button type="submit" disabled={removeSkill.isPending}>
                 <Badge variant="secondary" className="rounded-full hover:bg-destructive hover:text-white transition-colors cursor-pointer">
                    {skill} ×
                 </Badge>
               </button>
            </form>
          ))}
        </div>
      </div>
    </aside>
  );
}
