"use client";

import { useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogPopup,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pencil, Trash2 } from "lucide-react";
import type { Link as LinkType } from "@/lib/types";

import { useActionForm } from "./use-action-form";

interface LinkCardProps {
  link: LinkType;
  faviconUrl: string;
  saveAction: (formData: FormData) => Promise<void>;
  removeAction: (formData: FormData) => Promise<void>;
}

export function LinkCard({
  link,
  faviconUrl,
  saveAction,
  removeAction,
}: LinkCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [isDeleting, startDelete] = useTransition();
  const save = useActionForm(saveAction, { onSuccess: () => setIsEditing(false) });

  function handleDelete() {
    const formData = new FormData();
    formData.set("linkId", link.id);
    setDeleteMessage("");

    startDelete(async () => {
      try {
        await removeAction(formData);
        setDeleteOpen(false);
      } catch (error) {
        setDeleteMessage(
          error instanceof Error ? error.message : "링크 삭제에 실패했습니다.",
        );
      }
    });
  }

  const deleteDialog = (
    <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
      <AlertDialogTrigger
        type="button"
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        aria-label={`${link.title} 삭제`}
        title="삭제"
      >
        <Trash2 />
      </AlertDialogTrigger>
      <AlertDialogPortal>
        <AlertDialogBackdrop />
        <AlertDialogPopup>
          <div className="grid gap-2">
            <AlertDialogTitle>링크를 삭제할까요?</AlertDialogTitle>
            <AlertDialogDescription>
              <span className="font-medium text-foreground">{link.title}</span> 링크가
              목록에서 삭제됩니다. 삭제한 링크는 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </div>
          {deleteMessage ? (
            <p className="text-sm text-destructive">{deleteMessage}</p>
          ) : null}
          <div className="flex justify-end gap-2">
            <AlertDialogClose disabled={isDeleting}>취소</AlertDialogClose>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? "삭제 중" : "삭제"}
            </Button>
          </div>
        </AlertDialogPopup>
      </AlertDialogPortal>
    </AlertDialog>
  );

  if (isEditing) {
    return (
      <div className="grid gap-3.5 rounded-lg border-2 border-primary bg-card p-4 shadow-[5px_5px_0_var(--foreground)]">
        <form
          onSubmit={save.onSubmit}
          className="grid gap-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]"
        >
          <input type="hidden" name="linkId" value={link.id} />

          <div className="grid gap-2">
            <label
              htmlFor={`link-title-${link.id}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              링크 제목
            </label>
            <Input
              id={`link-title-${link.id}`}
              name="title"
              defaultValue={link.title}
              aria-label="제목"
              required
            />
          </div>
          <div className="grid gap-2">
            <label
              htmlFor={`link-url-${link.id}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              URL
            </label>
            <Input
              id={`link-url-${link.id}`}
              name="url"
              type="url"
              defaultValue={link.url}
              aria-label="URL"
              required
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <label
              htmlFor={`link-description-${link.id}`}
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              설명
            </label>
            <Input
              id={`link-description-${link.id}`}
              name="description"
              defaultValue={link.description}
              aria-label="설명"
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-bold text-muted-foreground md:col-span-2">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={link.isActive}
              className="size-4 accent-primary"
            />
            공개 프로필에 노출
          </label>
          {save.message ? (
            <p className="text-sm text-destructive md:col-span-2">{save.message}</p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4 md:col-span-2">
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
            {deleteDialog}
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      className="relative grid min-h-[74px] grid-cols-[42px_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border-2 border-foreground/85 bg-card p-3 shadow-[4px_4px_0_var(--foreground)] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-primary hover:shadow-[5px_5px_0_var(--foreground)]"
    >
      {!link.isActive && (
        <div className="absolute right-[-8px] top-[-8px] z-20">
          <Badge variant="secondary">비공개</Badge>
        </div>
      )}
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
      <span className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-muted-foreground hover:text-foreground"
          onClick={() => setIsEditing(true)}
          aria-label={`${link.title} 편집`}
          title="편집"
        >
          <Pencil />
        </Button>
        {deleteDialog}
      </span>
    </div>
  );
}
