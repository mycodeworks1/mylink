"use client";

import { Button } from "@/components/ui/button";

export default function MyPageError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-8">
      <section className="grid w-[min(100%,560px)] gap-4 rounded-lg border bg-card p-5">
        <p className="text-xs font-extrabold uppercase text-copper">
          MyPage error
        </p>
        <h1 className="text-2xl font-bold">작업을 처리하지 못했습니다.</h1>
        <p className="text-muted-foreground">
          {error.message || "요청 처리 중 오류가 발생했습니다."}
        </p>
        {error.digest ? (
          <p className="text-xs text-muted-foreground">digest: {error.digest}</p>
        ) : null}
        <Button type="button" onClick={reset}>
          다시 시도
        </Button>
      </section>
    </main>
  );
}
