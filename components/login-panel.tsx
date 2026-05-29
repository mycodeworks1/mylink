"use client";

import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { buttonVariants } from "@/components/ui/button";
import { getOwnerStatus } from "@/lib/firebase/data-client";
import { cn } from "@/lib/utils";

export function LoginButton({
  className,
  redirectOnLogin = true,
  intent = "login",
}: {
  className?: string;
  redirectOnLogin?: boolean;
  intent?: "login" | "signup";
}) {
  const { signInWithGoogle } = useAuth();
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleGoogleLogin() {
    setErrorMessage("");
    setIsPending(true);

    try {
      const user = await signInWithGoogle();
      if (redirectOnLogin) {
        const status = await getOwnerStatus(user.uid);
        window.location.assign(
          intent === "signup" || !status.isOnboarded ? "/onboarding" : "/mypage",
        );
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Google 로그인에 실패했습니다.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="grid gap-3">
      <button
        type="button"
        disabled={isPending}
        onClick={handleGoogleLogin}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), className)}
      >
        {isPending ? "처리 중" : intent === "signup" ? "회원가입" : "로그인"}
      </button>
      {errorMessage ? (
        <p className="max-w-[260px] rounded-lg border border-[#f0c4bd] bg-danger-soft p-3 text-sm text-[#873131]">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export function LoginPanel({ showProfileLink = true }: { showProfileLink?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      <LoginButton
        className="h-9 bg-foreground px-2.5 text-background hover:bg-foreground/90"
      />
      <LoginButton intent="signup" className="h-9 px-2.5" />
      {showProfileLink ? (
        <Link
          href="/"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          공개 프로필 보기
        </Link>
      ) : null}
    </div>
  );
}
