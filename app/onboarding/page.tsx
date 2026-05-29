"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";

import { AuthProvider, useAuth } from "@/components/auth-provider";
import { BrandLockup } from "@/components/brand-lockup";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createProfile, getOwnerStatus } from "@/lib/firebase/data-client";
import { cn } from "@/lib/utils";

function OnboardingContent() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace("/");
      return;
    }

    getOwnerStatus(user.uid).then((status) => {
      if (status.isOnboarded) {
        router.replace("/mypage");
      }
    });
  }, [user, loading, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!user) {
      return;
    }

    const username = String(new FormData(event.currentTarget).get("username") ?? "");
    setErrorMessage("");
    setIsPending(true);

    try {
      await createProfile(
        {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        },
        username,
      );
      router.push("/mypage");
      router.refresh();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "핸들 생성에 실패했습니다.",
      );
    } finally {
      setIsPending(false);
    }
  }

  if (loading || !user) {
    return (
      <main className="grid min-h-screen place-items-center px-4 py-6">
        <p className="text-muted-foreground">불러오는 중…</p>
      </main>
    );
  }

  const defaultUsername = user.displayName?.toLowerCase().replace(/\s+/g, "-") ?? "";

  return (
    <main className="grid min-h-screen place-items-center px-4 py-6">
      <form
        onSubmit={handleSubmit}
        className="grid w-[min(100%,520px)] gap-[18px] rounded-lg border bg-card p-5 shadow-sm"
      >
        <BrandLockup />

        <div>
          <p className="text-xs font-extrabold uppercase text-copper">Account setup</p>
          <h1 className="text-2xl font-bold leading-tight">공개 프로필 핸들을 정해주세요.</h1>
          <p className="text-muted-foreground">
            핸들이 완성되어야 계정 생성이 끝나고 공개 URL이 발행됩니다. 기존 핸들은 변경 후 바로
            재사용되지 않습니다.
          </p>
        </div>

        <label className="grid gap-2">
          <span className="text-sm font-bold text-muted-foreground">Username</span>
          <div className="flex items-center overflow-hidden rounded-lg border bg-card">
            <span className="pl-3 text-muted-foreground">mylink.app/</span>
            <Input
              name="username"
              defaultValue={defaultUsername}
              aria-label="username"
              className="border-0 shadow-none focus-visible:ring-0"
              minLength={3}
              maxLength={24}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              required
            />
          </div>
        </label>

        {errorMessage ? (
          <p className="rounded-lg border border-[#f0c4bd] bg-danger-soft p-3 text-sm text-[#873131]">
            {errorMessage}
          </p>
        ) : (
          <div className="rounded-lg border border-[#b6d7ce] bg-accent p-3 text-sm text-accent-strong">
            소문자, 숫자, 하이픈만 사용할 수 있습니다.
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className={cn(buttonVariants({ variant: "default", size: "lg" }), "w-full")}
        >
          {isPending ? "생성 중" : "계정 생성 완료"}
        </button>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}
        >
          로그인 화면으로 돌아가기
        </Link>
      </form>
    </main>
  );
}

export default function OnboardingPage() {
  return (
    <AuthProvider>
      <OnboardingContent />
    </AuthProvider>
  );
}
