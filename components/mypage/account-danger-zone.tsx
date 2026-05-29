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
import { Button } from "@/components/ui/button";
import { deleteAccount } from "@/lib/firebase/data-client";

interface AccountDangerZoneProps {
  uid: string;
  username: string;
}

export function AccountDangerZone({ uid, username }: AccountDangerZoneProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    setMessage("");

    startTransition(async () => {
      try {
        await deleteAccount(uid);
        window.location.assign("/");
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "회원 탈퇴를 처리하지 못했습니다.",
        );
      }
    });
  }

  return (
    <section className="grid gap-3 rounded-lg border-2 border-destructive bg-danger-soft p-4 shadow-[5px_5px_0_var(--destructive)]">
      <div className="grid gap-1">
        <p className="text-xs font-extrabold uppercase text-[#873131]">
          Danger zone
        </p>
        <h2 className="text-lg font-bold text-[#873131]">회원 탈퇴</h2>
        <p className="text-sm text-[#873131]">
          탈퇴하면 공개 프로필, 링크, 프로젝트, 활동, 프로필 이미지가 삭제되고
          @{username} 핸들은 보류 상태로 전환됩니다.
        </p>
      </div>

      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          type="button"
          className="group/button inline-flex h-8 w-fit shrink-0 items-center justify-center rounded-md border-2 border-destructive bg-danger-soft px-2.5 text-sm font-extrabold text-destructive shadow-[2px_2px_0_var(--destructive)] transition-all outline-none hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-destructive/15 hover:shadow-[3px_3px_0_var(--destructive)] focus-visible:border-destructive/40 focus-visible:ring-3 focus-visible:ring-destructive/20 disabled:pointer-events-none disabled:opacity-50"
        >
          회원 탈퇴
        </AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogBackdrop />
          <AlertDialogPopup>
            <div className="grid gap-2">
              <AlertDialogTitle>정말 탈퇴할까요?</AlertDialogTitle>
              <AlertDialogDescription>
                @{username} 계정의 공개 프로필과 관리 데이터가 삭제됩니다. 이 작업은
                되돌릴 수 없습니다.
              </AlertDialogDescription>
            </div>
            {message ? (
              <p className="text-sm text-destructive">{message}</p>
            ) : null}
            <div className="flex justify-end gap-2">
              <AlertDialogClose disabled={isPending}>취소</AlertDialogClose>
              <Button
                type="button"
                variant="destructive"
                disabled={isPending}
                onClick={handleDelete}
              >
                {isPending ? "탈퇴 처리 중" : "탈퇴"}
              </Button>
            </div>
          </AlertDialogPopup>
        </AlertDialogPortal>
      </AlertDialog>
    </section>
  );
}
