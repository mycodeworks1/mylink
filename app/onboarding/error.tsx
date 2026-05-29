"use client";

import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function OnboardingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <section className="grid w-[min(100%,520px)] gap-4 rounded-lg border bg-card p-5">
        <p className="text-xs font-extrabold uppercase text-copper">
          Onboarding error
        </p>
        <h1 className="text-2xl font-bold">핸들 생성에 실패했습니다.</h1>
        <p className="text-muted-foreground">
          {error.message || "요청 처리 중 오류가 발생했습니다."}
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reset}
            className={buttonVariants({ variant: "default" })}
          >
            다시 시도
          </button>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            로그인 화면
          </Link>
        </div>
      </section>
    </main>
  );
}
