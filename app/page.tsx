import Link from "next/link";

import { BrandLockup } from "@/components/brand-lockup";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-9 px-4 py-8 md:grid-cols-[minmax(0,1fr)_minmax(280px,420px)] md:px-6 md:py-12">
      <section className="flex w-full max-w-[620px] flex-col gap-7 md:justify-self-end">
        <BrandLockup />
        <div className="grid gap-4">
          <p className="text-xs font-extrabold uppercase text-copper">
            Developer profile hub
          </p>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-bold leading-[1.04]">
            프로젝트와 링크를 하나의 개발자 프로필로 정리하세요.
          </h1>
          <p className="max-w-[560px] leading-relaxed text-muted-foreground">
            Google 로그인으로 시작하고, GitHub 프로젝트와 주요 링크를 선별해 방문자에게 읽기 좋은
            프로필로 보여줍니다.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/onboarding"
            className={cn(
              buttonVariants({ size: "lg" }),
              "bg-foreground text-background hover:bg-foreground/90",
            )}
          >
            <span className="grid size-6 place-items-center rounded-full bg-background text-sm text-foreground">
              G
            </span>
            Google로 계속하기
          </Link>
          <Link href="/yoocheolmin" className={buttonVariants({ variant: "outline", size: "lg" })}>
            공개 프로필 예시 보기
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          이메일/비밀번호 로그인은 제공하지 않습니다.
        </p>
      </section>

      <aside
        className="hidden w-full max-w-[420px] md:block md:justify-self-start"
        aria-label="프로필 미리보기"
      >
        <div className="rounded-lg border bg-card p-[18px] shadow-[0_10px_30px_rgba(35,43,39,0.08)]">
          <div className="mb-[26px] flex gap-1.5">
            <span className="size-[9px] rounded-full bg-border" />
            <span className="size-[9px] rounded-full bg-border" />
            <span className="size-[9px] rounded-full bg-border" />
          </div>
          <div className="mb-[18px] flex items-center gap-3.5">
            <div className="size-[58px] rounded-full bg-gradient-to-br from-primary to-copper" />
            <div>
              <strong>유철민</strong>
              <p className="text-sm text-muted-foreground">
                Frontend Engineer · Next.js · Firebase
              </p>
            </div>
          </div>
          <div className="mt-3 h-[118px] rounded-lg border bg-[#f8fbfa]" />
          <div className="mt-3 h-[72px] rounded-lg border bg-surface-muted" />
          <div className="mt-3 h-[72px] rounded-lg border bg-surface-muted" />
        </div>
      </aside>
    </main>
  );
}
